/**
 * The version line of the settings section, the React side of
 * `update-notice.ts`: bb's update check and bb's update job, inside this
 * section only.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  experimental_useExperiment,
  experimental_usePluginId,
  useBbNavigate,
  useSdk,
} from "@get-bb/plugin-sdk/app";
import { Button } from "../components/ui/button";
import type { Messages } from "./messages";
import {
  followUpdateJob,
  isActive,
  latestJob,
  outcomeOf,
  startUpdate,
  updateNotice,
  type UpdateEntry,
  type UpdateJob,
  type UpdateOutcome,
} from "./update-notice";

/**
 * The bb experiment under which Settings → Updates lists plugin updates. While
 * it is on, bb offers the update itself and the version line drops its button.
 */
export const PLUGIN_UPDATES_EXPERIMENT = "pluginUpdates";

/**
 * The SDK pieces the version line needs. Older bb versions (the plugin supports
 * bb from 0.39) lack some of them; there the line is left out and the rest of
 * the section works as before.
 */
export const HAS_UPDATE_API = [useSdk, experimental_usePluginId, experimental_useExperiment, useBbNavigate].every(
  (hook) => typeof hook === "function",
);

type UpdateState =
  | { kind: "idle" }
  | { kind: "confirm" }
  | { kind: "updating" }
  /** `restored`: the result of an earlier attempt, read from bb's job list. */
  | { kind: "failed"; error: string; restored: boolean }
  | { kind: "rolled-back"; detail?: string; restored: boolean }
  | { kind: "lost" };

/**
 * "Version 0.4.0 · 0.4.1 available · Update": bb's own update check and update
 * job, shown inside this section only (no toasts, no badges).
 */
export function VersionLine({ t }: { t: Messages }) {
  // The section re-renders every second; effects must not follow the SDK
  // object's identity, or each render would check and follow again.
  const sdk = useSdk();
  const api = useRef(sdk.plugins);
  api.current = sdk.plugins;
  const pluginId = experimental_usePluginId();
  const navigate = useBbNavigate();
  const bbListsPluginUpdates = experimental_useExperiment(PLUGIN_UPDATES_EXPERIMENT);
  const [entry, setEntry] = useState<UpdateEntry | undefined>(undefined);
  const [state, setState] = useState<UpdateState>({ kind: "idle" });
  // The button waits for bb's job list, so it never starts a second update
  // next to one that is already running.
  const [jobsRead, setJobsRead] = useState(false);
  const [revision, setRevision] = useState(0);
  // Aborted on unmount: once an update activates, bb swaps this frontend for
  // the new version's, and the new section takes over from bb's state.
  const mounted = useRef<AbortController | null>(null);
  const following = useRef<string | null>(null);

  const settle = useCallback((outcome: UpdateOutcome) => {
    switch (outcome.kind) {
      case "aborted":
        return;
      case "failed":
        setState({ kind: "failed", error: outcome.error, restored: false });
        break;
      case "rolled-back":
        setState({ kind: "rolled-back", detail: outcome.detail, restored: false });
        break;
      case "lost":
        setState({ kind: "lost" });
        break;
      default:
        setState({ kind: "idle" });
    }
    setRevision((value) => value + 1);
  }, []);

  const follow = useCallback(
    (job: UpdateJob) => {
      const signal = mounted.current?.signal;
      if (signal === undefined || signal.aborted || following.current === job.id) return;
      following.current = job.id;
      setState({ kind: "updating" });
      void followUpdateJob(api.current, job, signal).then((outcome) => {
        if (following.current === job.id) following.current = null;
        settle(outcome);
      });
    },
    [settle],
  );

  // The running update, or the result of the last one, survives a reload or a
  // page switch: bb keeps its jobs, the section reads them on mount.
  useEffect(() => {
    const controller = new AbortController();
    mounted.current = controller;
    const read = async () => {
      try {
        const jobs = await api.current.experimental_updateJobs.list({ signal: controller.signal });
        if (controller.signal.aborted) return;
        const job = latestJob(jobs, pluginId);
        if (job !== undefined && isActive(job)) {
          follow(job);
        } else if (job !== undefined) {
          const outcome = outcomeOf(job);
          if (outcome?.kind === "failed") setState({ kind: "failed", error: outcome.error, restored: true });
          if (outcome?.kind === "rolled-back") {
            setState({ kind: "rolled-back", detail: outcome.detail, restored: true });
          }
        }
      } catch {
        // No job list: the button still works, bb refuses a second update itself.
      }
      if (!controller.signal.aborted) setJobsRead(true);
    };
    void read();
    return () => {
      controller.abort();
      following.current = null;
    };
  }, [pluginId, follow]);

  // bb's saved answer first, so the line shows at once, then bb's fresh check.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const own = (results: readonly UpdateEntry[]) => {
      const found = results.find((result) => result.id === pluginId);
      if (!signal.aborted && found !== undefined) setEntry(found);
    };
    // Wrapped, so a bb without one of these calls rejects instead of throwing.
    Promise.resolve()
      .then(() => api.current.listUpdateResults({ signal }))
      .then(own)
      .catch(() => {})
      .then(() => (signal.aborted ? undefined : api.current.checkUpdates({ pluginId, signal })))
      .then((results) => (results === undefined ? undefined : own(results)))
      .catch(() => {});
    return () => controller.abort();
  }, [pluginId, revision]);

  const notice = updateNotice(entry, bbListsPluginUpdates);
  // An earlier attempt's failure only matters while that update is still offered.
  const showStatus =
    !("restored" in state) || !state.restored || notice?.kind === "available";

  const update = async (candidateVersion: string) => {
    setState({ kind: "updating" });
    const started = await startUpdate(api.current, pluginId, candidateVersion);
    if (mounted.current?.signal.aborted) return;
    if ("error" in started) settle({ kind: "failed", error: started.error });
    else follow(started.job);
  };

  const toUpdates =
    typeof navigate.experimental_toSettings === "function" ? (
      <button
        type="button"
        className="underline underline-offset-4 hover:text-foreground"
        onClick={() => navigate.experimental_toSettings({ section: "updates" })}
      >
        {t.updatesLink}
      </button>
    ) : null;
  const separator = <span className="whitespace-pre">{t.separator}</span>;

  return (
    <div className="space-y-1 text-muted-foreground">
      {notice === null ? null : (
        <p className="flex flex-wrap items-center gap-y-1">
          <span>{t.version(notice.installed)}</span>
          {notice.kind === "available" ? (
            <>
              {separator}
              <span>{t.updateAvailable(notice.available)}</span>
              {notice.canUpdate && state.kind !== "confirm" ? (
                <>
                  {separator}
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-2"
                    disabled={!jobsRead || state.kind === "updating"}
                    onClick={() => setState({ kind: "confirm" })}
                  >
                    {state.kind === "updating" ? t.updating : t.updateButton}
                  </Button>
                </>
              ) : null}
              {!notice.canUpdate && toUpdates !== null ? (
                <>
                  {separator}
                  {toUpdates}
                </>
              ) : null}
            </>
          ) : null}
          {notice.kind === "outsideRange" ? (
            <>
              {separator}
              <span>{t.updateOutsideRange(notice.available)}</span>
              {toUpdates === null ? null : (
                <>
                  {separator}
                  {toUpdates}
                </>
              )}
            </>
          ) : null}
        </p>
      )}
      {state.kind === "confirm" && notice?.kind === "available" && notice.canUpdate ? (
        <p className="flex flex-wrap items-center gap-2">
          <span>{t.confirmUpdate(notice.available)}</span>
          <Button
            size="sm"
            className="h-6 px-2"
            onClick={() => void update(notice.candidateVersion)}
          >
            {t.updateButton}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-6 px-2"
            onClick={() => setState({ kind: "idle" })}
          >
            {t.notNow}
          </Button>
        </p>
      ) : null}
      {showStatus && state.kind === "failed" ? (
        <p className="text-destructive">{t.updateFailed(state.error)}</p>
      ) : null}
      {showStatus && state.kind === "rolled-back" ? (
        <p>
          {t.updateRolledBack}
          {state.detail === undefined ? null : ` ${state.detail}`}
        </p>
      ) : null}
      {state.kind === "lost" ? <p>{t.updateLost}</p> : null}
    </div>
  );
}
