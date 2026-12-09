/**
 * The version line of the settings section: the installed version and, when
 * bb knows of one, an available update.
 *
 * Everything here comes from bb. The plugin never looks for releases itself:
 * it asks bb (`plugins.checkUpdates`, the same source, saved range and engine
 * checks as bb's own six-hourly check) and updates through bb's update job
 * (`plugins.experimental_startUpdate`), with bb's checks and rollback. A
 * release outside the saved range is never offered here; the line only points
 * to Settings → Updates.
 */

/** The fields of bb's update check entry this line reads. */
export interface UpdateEntry {
  id: string;
  outcome: "current" | "update-available" | "incompatible" | "pinned" | "unavailable";
  installed: { version: string; label: string };
  candidate?: { version: string; label: string };
  rangeUpgrade?: { candidate: { label: string } };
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
      /** False: the line points to Settings → Updates instead of a button. */
      canUpdate: boolean;
    }
  /** Only a release outside the saved range: bb may call it breaking. */
  | { kind: "outsideRange"; installed: string; available: string };

/**
 * The line for the plugin's own entry. `buttonAllowed` is false when bb lists
 * plugin updates itself on Settings → Updates (today the `pluginUpdates`
 * experiment), while that is not known yet, or on a bb whose update contract
 * the button was not checked against; the line then points to Settings →
 * Updates instead. An entry without version labels (bb before 0.49) shows
 * nothing rather than a raw commit id.
 */
export function updateNotice(
  entry: UpdateEntry | undefined,
  buttonAllowed: boolean,
): UpdateNotice | null {
  if (entry === undefined || typeof entry.installed?.label !== "string") return null;
  const installed = entry.installed.label;
  const candidate = entry.candidate;
  if (entry.outcome === "update-available" && typeof candidate?.label === "string") {
    return {
      kind: "available",
      installed,
      available: candidate.label,
      candidateVersion: candidate.version,
      canUpdate: buttonAllowed,
    };
  }
  const outside = entry.rangeUpgrade?.candidate;
  if (typeof outside?.label === "string") {
    return { kind: "outsideRange", installed, available: outside.label };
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
      result: {
        outcome: "current" | "updated" | "rolled-back";
        detail?: string;
        to?: { version: string; label: string };
      };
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
  /** `version`: bb's id of the release that was tried, when bb names it. */
  | { kind: "rolled-back"; detail?: string; version?: string }
  /** bb's job failed, or bb refused to start it. */
  | { kind: "failed"; error: string }
  /** bb stopped answering about the job; it may still be running. */
  | { kind: "lost" }
  /** The caller went away (its signal aborted) before the job finished. */
  | { kind: "aborted" };

export const isActive = (job: UpdateJob): boolean =>
  job.state === "queued" || job.state === "running";

/** The outcome of a settled job, null while it runs. */
export function outcomeOf(job: UpdateJob): UpdateOutcome | null {
  if (job.state === "failed") return { kind: "failed", error: job.error };
  if (job.state !== "completed") return null;
  const { outcome, detail, to } = job.result;
  if (outcome === "rolled-back") {
    return {
      kind: outcome,
      ...(detail === undefined ? {} : { detail }),
      ...(to === undefined ? {} : { version: to.version }),
    };
  }
  return { kind: outcome };
}

/**
 * The plugin's job to show when the section mounts: one still running (to
 * follow), or else the most recent one bb still lists (bb lists them oldest
 * first).
 */
export function latestJob(jobs: readonly UpdateJob[], pluginId: string): UpdateJob | undefined {
  const own = jobs.filter((job) => job.pluginId === pluginId);
  return own.find(isActive) ?? own.at(-1);
}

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

/** Consecutive failed reads of a job before the line gives up following it. */
export const MAX_READ_ERRORS = 10;

/**
 * Follows bb's update job `job` until it settles. When the update activates,
 * bb replaces this plugin's frontend: the section that started it unmounts and
 * the new version mounts in its place, so the caller aborts `signal` on unmount
 * and the new section reads the result from bb. A failed read is not a failed
 * update: the job is read again, and only after `MAX_READ_ERRORS` failures in
 * a row the outcome is `lost`.
 */
export async function followUpdateJob(
  api: UpdateApi,
  job: UpdateJob,
  signal: AbortSignal,
  intervalMs = 1000,
): Promise<UpdateOutcome> {
  let current = job;
  let errors = 0;
  for (;;) {
    const settled = outcomeOf(current);
    if (settled !== null) return settled;
    await sleep(intervalMs, signal);
    if (signal.aborted) return { kind: "aborted" };
    try {
      current = await api.experimental_updateJobs.get({ jobId: current.id });
      errors = 0;
    } catch {
      errors += 1;
      if (errors >= MAX_READ_ERRORS && !signal.aborted) return { kind: "lost" };
    }
    // The read cannot be cancelled: drop whatever it brought once the caller left.
    if (signal.aborted) return { kind: "aborted" };
  }
}

/**
 * Asks bb to update `pluginId` to the release the user saw (`candidateVersion`,
 * so bb refuses if the release changed since). Resolves to bb's job, or to the
 * reason bb refused to start one.
 */
export async function startUpdate(
  api: UpdateApi,
  pluginId: string,
  candidateVersion: string,
): Promise<{ job: UpdateJob } | { error: string }> {
  try {
    return { job: await api.experimental_startUpdate({ pluginId, expectedVersion: candidateVersion }) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
