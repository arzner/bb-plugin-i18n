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
  /** The release the user is asked about; a different one closes the question. */
  | { kind: "confirm"; candidateVersion: string; available: string }
  | { kind: "updating" }
  | { kind: "failed"; error: string }
  /**
   * `triedVersion`: bb's id of the release that was rolled back, if known.
   * `live`: this section saw the job settle (it started or followed it); the
   * result then stays even when bb cannot say what is available, and only
   * gives way to a different release. A rollback restored after a reload
   * shows only next to the release it tried.
   */
  | { kind: "rolled-back"; detail?: string; triedVersion?: string; live: boolean }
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
  const system = useRef(sdk.system);
  system.current = sdk.system;
  const pluginId = experimental_usePluginId();
  const navigate = useBbNavigate();
  const bbListsPluginUpdates = experimental_useExperiment(PLUGIN_UPDATES_EXPERIMENT);
  const [entry, setEntry] = useState<UpdateEntry | undefined>(undefined);
  const [state, setState] = useState<UpdateState>({ kind: "idle" });
  // The button waits for bb's job list, so it never starts a second update
  // next to one that is already running.
  const [jobsRead, setJobsRead] = useState(false);
  const [revision, setRevision] = useState(0);
  // The hook reads false while bb loads its config, so the button also waits
  // for bb's own answer that it does not list plugin updates.
  const [bbAnswered, setBbAnswered] = useState(false);
  // Aborted on unmount: once an update activates, bb swaps this frontend for
  // the new version's, and the new section takes over from bb's state.
  const mounted = useRef<AbortController | null>(null);
  const following = useRef<string | null>(null);

  const settle = useCallback((outcome: UpdateOutcome, confirmedVersion?: string) => {
    switch (outcome.kind) {
      case "aborted":
        return;
      case "failed":
        setState({ kind: "failed", error: outcome.error });
        break;
      case "rolled-back":
        setState({
          kind: "rolled-back",
          detail: outcome.detail,
          triedVersion: outcome.version ?? confirmedVersion,
          live: true,
        });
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
    (job: UpdateJob, confirmedVersion?: string) => {
      const signal = mounted.current?.signal;
      if (signal === undefined || signal.aborted || following.current === job.id) return;
      following.current = job.id;
      setState({ kind: "updating" });
      void followUpdateJob(api.current, job, signal).then((outcome) => {
        if (following.current === job.id) following.current = null;
        settle(outcome, confirmedVersion);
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
          // A failed job names no release, so only a rollback that names one
          // is restored.
          const outcome = outcomeOf(job);
          if (outcome?.kind === "rolled-back" && outcome.version !== undefined) {
            setState({
              kind: "rolled-back",
              detail: outcome.detail,
              triedVersion: outcome.version,
              live: false,
            });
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

  // Read again whenever the experiment changes, so turning it off elsewhere
  // brings the button back. Only an explicit false counts: once bb drops the
  // experiment (plugin updates listed by default), the button stays away.
  useEffect(() => {
    const controller = new AbortController();
    setBbAnswered(false);
    Promise.resolve()
      .then(() => system.current.config({ signal: controller.signal }))
      .then((config) => {
        if (!controller.signal.aborted) {
          setBbAnswered(config.experiments?.[PLUGIN_UPDATES_EXPERIMENT] === false);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [bbListsPluginUpdates]);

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

  const canNavigate = typeof navigate.experimental_toSettings === "function";
  // experimental_toSettings came with bb 0.51, the first bb this button was
  // checked against (it keeps the release the user confirmed, expectedVersion).
  const buttonAllowed = canNavigate && bbAnswered && !bbListsPluginUpdates;
  const notice = updateNotice(entry, buttonAllowed);
  const confirming =
    state.kind === "confirm" &&
    notice?.kind === "available" &&
    notice.canUpdate &&
    notice.candidateVersion === state.candidateVersion
      ? state
      : null;
  const offered = notice?.kind === "available" ? notice.candidateVersion : undefined;
  const showRollback =
    state.kind === "rolled-back" &&
    (state.live
      ? offered === undefined || (state.triedVersion !== undefined && offered === state.triedVersion)
      : offered !== undefined && offered === state.triedVersion);

  const update = async (candidateVersion: string) => {
    setState({ kind: "updating" });
    const started = await startUpdate(api.current, pluginId, candidateVersion);
    if (mounted.current?.signal.aborted) return;
    if ("error" in started) settle({ kind: "failed", error: started.error });
    else follow(started.job, candidateVersion);
  };

  const toUpdates = canNavigate ? (
    <button
      type="button"
      className="underline underline-offset-4 hover:text-foreground"
      onClick={() => navigate.experimental_toSettings({ section: "updates" })}
    >
      {t.updatesLink}
    </button>
  ) : (
    <span>{t.updatesLink}</span>
  );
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
              {notice.canUpdate && confirming === null ? (
                <>
                  {separator}
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-2"
                    disabled={!jobsRead || state.kind === "updating"}
                    onClick={() =>
                      setState({
                        kind: "confirm",
                        candidateVersion: notice.candidateVersion,
                        available: notice.available,
                      })
                    }
                  >
                    {state.kind === "updating" ? t.updating : t.updateButton}
                  </Button>
                </>
              ) : null}
              {!notice.canUpdate ? (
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
              {separator}
              {toUpdates}
            </>
          ) : null}
        </p>
      )}
      {confirming !== null ? (
        <p className="flex flex-wrap items-center gap-2">
          <span>{t.confirmUpdate(confirming.available)}</span>
          <Button
            size="sm"
            className="h-6 px-2"
            onClick={() => void update(confirming.candidateVersion)}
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
      {state.kind === "failed" ? (
        <p className="text-destructive">{t.updateFailed(state.error)}</p>
      ) : null}
      {showRollback && state.kind === "rolled-back" ? <p>{t.updateRolledBack(state.detail)}</p> : null}
      {state.kind === "lost" ? <p>{t.updateLost}</p> : null}
    </div>
  );
}
