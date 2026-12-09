/**
 * The version line of the settings section: the installed version and, when
 * bb knows of one, an available update.
 *
 * Everything here comes from bb. The plugin never looks for releases itself:
 * it reads the result of bb's own update check (`plugins.listUpdateResults`,
 * refreshed by bb every six hours against the saved source and range) and
 * updates through bb's update job (`plugins.experimental_startUpdate`), with
 * bb's checks and rollback. A release outside the saved range is never offered
 * for a one-click update; the line only points to where bb offers it.
 */

/** The fields of bb's update check entry this line reads. */
export interface UpdateEntry {
  id: string;
  outcome: "current" | "update-available" | "incompatible" | "pinned" | "unavailable";
  installed: { version: string; label: string };
  candidate?: { version: string; label: string };
  rangeUpgrade?: { candidate: { label: string }; range: string };
}

export type UpdateNotice =
  /** Nothing to offer: just the installed version. */
  | { kind: "version"; installed: string }
  /** A release within the saved range. */
  | {
      kind: "available";
      installed: string;
      available: string;
      /** bb's identifier of the release, passed back as `expectedVersion`. */
      candidateVersion: string;
      /** False when bb lists plugin updates itself: then the line points there. */
      canUpdate: boolean;
    }
  /** Only a release outside the saved range: bb may call it breaking. */
  | { kind: "outsideRange"; installed: string; available: string; range: string };

/**
 * The line for the plugin's own entry. `bbListsPluginUpdates` is true when bb
 * shows plugin updates on Settings → Updates (today the `pluginUpdates`
 * experiment); the line then leaves updating to bb and drops its button.
 */
export function updateNotice(
  entry: UpdateEntry | undefined,
  bbListsPluginUpdates: boolean,
): UpdateNotice | null {
  if (entry === undefined) return null;
  const installed = entry.installed.label;
  if (entry.outcome === "update-available" && entry.candidate !== undefined) {
    return {
      kind: "available",
      installed,
      available: entry.candidate.label,
      candidateVersion: entry.candidate.version,
      canUpdate: !bbListsPluginUpdates,
    };
  }
  if (entry.rangeUpgrade !== undefined) {
    return {
      kind: "outsideRange",
      installed,
      available: entry.rangeUpgrade.candidate.label,
      range: entry.rangeUpgrade.range,
    };
  }
  return { kind: "version", installed };
}

/** The fields of bb's update job this line reads. */
export type UpdateJob =
  | { id: string; pluginId: string; state: "queued" | "running" }
  | {
      id: string;
      pluginId: string;
      state: "completed";
      result: { outcome: "current" | "updated" | "rolled-back"; detail?: string };
    }
  | { id: string; pluginId: string; state: "failed"; error: string };

/** The part of the SDK's `plugins` area the update uses. */
export interface UpdateApi {
  experimental_startUpdate(args: { pluginId: string; expectedVersion?: string }): Promise<UpdateJob>;
  experimental_updateJobs: {
    get(args: { jobId: string }): Promise<UpdateJob>;
  };
}

export type UpdateOutcome =
  | { kind: "updated" }
  | { kind: "current" }
  | { kind: "rolled-back"; detail?: string }
  | { kind: "failed"; error: string }
  /** The caller went away (its signal aborted) before the job finished. */
  | { kind: "aborted" };

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const timer = setTimeout(done, ms);
    function done() {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      resolve();
    }
    signal.addEventListener("abort", done, { once: true });
  });

function outcomeOf(job: UpdateJob): UpdateOutcome | null {
  if (job.state === "failed") return { kind: "failed", error: job.error };
  if (job.state !== "completed") return null;
  const { outcome, detail } = job.result;
  if (outcome === "rolled-back") return detail === undefined ? { kind: outcome } : { kind: outcome, detail };
  return { kind: outcome };
}

/**
 * Follows bb's update job `job` until it settles. When the update activates,
 * bb replaces this plugin's frontend: the section that started it unmounts and
 * the new version mounts in its place, so the caller aborts `signal` on unmount
 * and the new section reads the result from bb.
 */
export async function followUpdateJob(
  api: UpdateApi,
  job: UpdateJob,
  signal: AbortSignal,
  intervalMs = 1000,
): Promise<UpdateOutcome> {
  let current = job;
  for (;;) {
    const settled = outcomeOf(current);
    if (settled !== null) return settled;
    await sleep(intervalMs, signal);
    if (signal.aborted) return { kind: "aborted" };
    current = await api.experimental_updateJobs.get({ jobId: current.id });
  }
}

/** Starts bb's update of `pluginId` to `candidateVersion` and follows it. */
export async function runUpdate(
  api: UpdateApi,
  pluginId: string,
  candidateVersion: string,
  signal: AbortSignal,
  intervalMs = 1000,
): Promise<UpdateOutcome> {
  try {
    const job = await api.experimental_startUpdate({ pluginId, expectedVersion: candidateVersion });
    return await followUpdateJob(api, job, signal, intervalMs);
  } catch (error) {
    if (signal.aborted) return { kind: "aborted" };
    return { kind: "failed", error: error instanceof Error ? error.message : String(error) };
  }
}
