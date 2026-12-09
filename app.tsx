/**
 * Frontend of the plugin.
 *
 * The content script mounts the translator into the app shell; the settings
 * section picks the language and shows the untranslated strings. React and the
 * SDK come from bb itself; `bb plugin build` bundles this file into dist/app.js.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  definePluginApp,
  experimental_useExperiment,
  experimental_usePluginId,
  useBbNavigate,
  useSdk,
} from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LOCALES, NATIVE_NAMES, type LanguagePreference } from "./src/locale";
import { messagesFor, SECTION_TITLE, type Messages } from "./src/messages";
import {
  autoLocale,
  clearMissing,
  DICTIONARY_SIZES,
  fetchMissing,
  getActiveLocale,
  getPreference,
  isCollecting,
  mount,
  setPreference,
  stats,
  subscribe,
  type MissingRow,
} from "./src/runtime";
import {
  followUpdateJob,
  runUpdate,
  updateNotice,
  type UpdateEntry,
  type UpdateJob,
  type UpdateOutcome,
} from "./src/update-notice";

/**
 * Re-renders when the language changes, and once a second so the counters of
 * translated labels keep up with the interface.
 */
function useTranslatorState(): void {
  const [, setRevision] = useState(0);
  useEffect(() => {
    const bump = () => setRevision((value) => value + 1);
    const unsubscribe = subscribe(bump);
    const timer = setInterval(bump, 1000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);
}

/**
 * The bb experiment under which Settings → Updates lists plugin updates. While
 * it is on, bb offers the update itself and the version line drops its button.
 */
const PLUGIN_UPDATES_EXPERIMENT = "pluginUpdates";

type UpdateState =
  | { kind: "idle" }
  | { kind: "updating" }
  | { kind: "failed"; error: string }
  | { kind: "rolled-back" };

const isActive = (job: UpdateJob) => job.state === "queued" || job.state === "running";

/**
 * "Version 0.4.0 · 0.4.1 available · Update": bb's own update check and update
 * job, shown inside this section only (no toasts, no badges).
 */
function VersionLine({ t }: { t: Messages }) {
  const sdk = useSdk();
  const pluginId = experimental_usePluginId();
  const navigate = useBbNavigate();
  const bbListsPluginUpdates = experimental_useExperiment(PLUGIN_UPDATES_EXPERIMENT);
  const [entry, setEntry] = useState<UpdateEntry | undefined>(undefined);
  const [state, setState] = useState<UpdateState>({ kind: "idle" });
  const [revision, setRevision] = useState(0);
  // Aborted on unmount: once an update activates, bb swaps this frontend for
  // the new version's, and the new section takes over from bb's state.
  const mounted = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    mounted.current = controller;
    return () => controller.abort();
  }, []);

  const settle = useCallback((outcome: UpdateOutcome) => {
    if (outcome.kind === "aborted") return;
    if (outcome.kind === "failed") setState({ kind: "failed", error: outcome.error });
    else if (outcome.kind === "rolled-back") setState({ kind: "rolled-back" });
    else setState({ kind: "idle" });
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    // bb's saved answer of its own periodic check: no request leaves bb here.
    sdk.plugins.listUpdateResults({ signal: controller.signal }).then(
      (results) => setEntry(results.find((result) => result.id === pluginId)),
      () => setEntry(undefined),
    );
    return () => controller.abort();
  }, [sdk, pluginId, revision]);

  // An update that is still running (started before a reload or a page
  // switch) is followed again instead of offering a second one.
  useEffect(() => {
    const controller = new AbortController();
    sdk.plugins.experimental_updateJobs.list({ signal: controller.signal }).then(
      (jobs) => {
        const running = jobs.find((job) => job.pluginId === pluginId && isActive(job));
        const signal = mounted.current?.signal;
        if (running === undefined || signal === undefined || controller.signal.aborted) return;
        setState({ kind: "updating" });
        followUpdateJob(sdk.plugins, running, signal).then(settle, (error: unknown) =>
          settle({ kind: "failed", error: String(error) }),
        );
      },
      () => {},
    );
    return () => controller.abort();
  }, [sdk, pluginId, settle]);

  const notice = updateNotice(entry, bbListsPluginUpdates);
  if (notice === null) return null;

  const update = (candidateVersion: string) => {
    const signal = mounted.current?.signal;
    if (signal === undefined) return;
    setState({ kind: "updating" });
    void runUpdate(sdk.plugins, pluginId, candidateVersion, signal).then(settle);
  };

  return (
    <div className="space-y-1 text-muted-foreground">
      <p className="flex flex-wrap items-center gap-y-1">
        <span>{t.version(notice.installed)}</span>
        {notice.kind === "available" ? (
          <>
            <span className="whitespace-pre">{t.separator}</span>
            <span>{t.updateAvailable(notice.available)}</span>
            <span className="whitespace-pre">{t.separator}</span>
            {notice.canUpdate ? (
              <Button
                size="sm"
                variant="outline"
                className="h-6 px-2"
                disabled={state.kind === "updating"}
                onClick={() => update(notice.candidateVersion)}
              >
                {state.kind === "updating" ? t.updating : t.updateButton}
              </Button>
            ) : (
              <button
                type="button"
                className="underline underline-offset-4 hover:text-foreground"
                onClick={() => navigate.experimental_toSettings({ section: "updates" })}
              >
                {t.updatesLink}
              </button>
            )}
          </>
        ) : null}
        {notice.kind === "outsideRange" ? (
          <>
            <span className="whitespace-pre">{t.separator}</span>
            <span>{t.updateOutsideRange(notice.available)}</span>
          </>
        ) : null}
      </p>
      {notice.kind === "outsideRange" ? (
        <p>
          {t.reviewOutsideRange}
          {t.codeGap}
          <span className="font-mono text-xs">
            {`bb plugin update ${pluginId} --range '${notice.range}'`}
          </span>
        </p>
      ) : null}
      {state.kind === "failed" ? <p className="text-destructive">{t.updateFailed(state.error)}</p> : null}
      {state.kind === "rolled-back" ? <p>{t.updateRolledBack}</p> : null}
    </div>
  );
}

const PREFERENCES: readonly LanguagePreference[] = ["auto", ...LOCALES, "off"];

function SettingsSection() {
  useTranslatorState();
  const preference = getPreference();
  const active = getActiveLocale();
  const detected = autoLocale();
  const t = messagesFor(active);
  const current = stats();
  const collecting = isCollecting();
  const [rows, setRows] = useState<MissingRow[] | null>(null);

  // Rows belong to one language; a switch makes them stale.
  useEffect(() => setRows(null), [active]);

  const label = (option: LanguagePreference): string =>
    option === "auto" ? t.auto : option === "off" ? t.off : NATIVE_NAMES[option];

  const choose = (option: LanguagePreference) => {
    setPreference(option);
    const now = getActiveLocale();
    toast.success(
      now === null
        ? messagesFor(null).translationOff
        : messagesFor(now).languageSet(NATIVE_NAMES[now]),
    );
  };

  const loadMissing = useCallback(() => {
    if (active === null) return;
    void fetchMissing(active, 50).then(setRows);
  }, [active]);

  return (
    // The section is already in the right language; the translator stays out.
    <div className="space-y-4 text-sm" data-bb-i18n-skip="">
      <div className="space-y-2">
        <div className="font-medium">{t.languageLabel}</div>
        <div className="flex flex-wrap items-center gap-2">
          {PREFERENCES.map((option) => (
            <Button
              key={option}
              size="sm"
              variant={preference === option ? "default" : "outline"}
              onClick={() => choose(option)}
            >
              {label(option)}
            </Button>
          ))}
        </div>
        {preference === "auto" ? (
          <p className="text-muted-foreground">
            {detected === null ? t.autoFallsBack : t.autoResolvesTo(NATIVE_NAMES[detected])}
          </p>
        ) : null}
      </div>

      {active === null ? null : (
        <p className="text-muted-foreground">
          {NATIVE_NAMES[active]}
          {t.colon}
          {t.dictionarySize(DICTIONARY_SIZES[active])}
          {current === null ? "" : `${t.comma}${t.translatedNow(current.textNodes, current.attributes)}`}
        </p>
      )}

      <p className="text-muted-foreground">{t.scopeNote}</p>

      <VersionLine t={t} />

      {active === null ? null : (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={loadMissing}>
              {t.missingButton}
            </Button>
            {rows !== null && rows.length > 0 ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void clearMissing(active).then((removed) => {
                    setRows([]);
                    toast.success(t.cleared(removed));
                  });
                }}
              >
                {t.clearButton}
              </Button>
            ) : null}
          </div>
          {collecting ? null : (
            <p className="text-muted-foreground">
              {t.collectingOff}
              {t.codeGap}
              <span className="font-mono text-xs">
                bb plugin config i18n set collectMissing true
              </span>
            </p>
          )}
          {rows === null ? null : rows.length === 0 ? (
            <p className="text-muted-foreground">{t.nothingCollected}</p>
          ) : (
            <ul className="space-y-1">
              {rows.map((row) => (
                <li key={row.text} className="flex gap-2">
                  <span className="w-10 shrink-0 text-right text-muted-foreground">
                    {row.count}
                  </span>
                  <span className="font-mono text-xs">{row.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default definePluginApp((app) => {
  app.contentScripts.register({
    id: "translate",
    mount: () => mount(),
  });

  app.slots.settingsSection({
    id: "i18n",
    title: SECTION_TITLE,
    description: "Translation of bb's interface labels. Switches in place, without reloading the window.",
    component: SettingsSection,
  });
});
