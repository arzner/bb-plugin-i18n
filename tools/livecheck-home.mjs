/**
 * What the live check leaves in the home directory, and how it goes away
 * (#341): the sessions of its demo agent threads and the bb-app caches of
 * bb versions no checkout uses any more. Next to tools/livecheck-cleanup.mjs
 * (#200), which removes the run's own directory in the temp directory; its
 * rules are the bar here.
 *
 * With agent threads, Claude Code and Codex work in the run's demo
 * repository `<temp>/bb-livecheck-XXXXXX/demo` and keep their sessions in
 * the user's home directory, among the user's own:
 * - Claude Code: a transcript `<uuid>.jsonl` per session in a directory per
 *   working directory, `<CLAUDE_CONFIG_DIR, else ~/.claude>/projects/<the
 *   path, each character but a letter or a digit as "-">` (`claudeProject`);
 * - Codex: a rollout per session,
 *   `<CODEX_HOME, else ~/.codex>/sessions/YYYY/MM/DD/rollout-<time>-<uuid>.jsonl`.
 *
 * Whose a session is, only the run knows: bb names the provider session of
 * each of its threads (`providerThreadId`, the transcript's or rollout's
 * uuid) in the thread's events. The run writes the ids of its own agent
 * threads' sessions into its MANIFEST,
 * `<XDG_CACHE_HOME, else ~/.cache>/bb-plugin-i18n/sessions/bb-livecheck-XXXXXX.json`,
 * as soon as they run, touches it while it lives, and seals it when it ends
 * (`sealManifest`: the size, time and inode of each session file). A session
 * no manifest names is never touched: not one a person or another agent
 * started in a demo repository, nor one of a run from before the manifest.
 * A Codex subagent's rollout (a guardian's) counts as the run's too when
 * its `session_meta` names one of the run's sessions as its parent.
 *
 * A session file of a manifest goes only when all of these hold
 * (`sessionReason`), and each file only while it is still the very file
 * that was read (`removeFile`: moved aside atomically, compared, then
 * unlinked, or put back):
 * - nothing changed it after its run ended: it is as the seal says, or
 *   (a run that was killed, no seal) it changed last before the run was
 *   last seen alive (the manifest's time) and SLACK_MS;
 * - every working directory it records is that one demo repository of the
 *   run (Claude Code: each entry's `cwd`; Codex: `payload.cwd` of each
 *   `session_meta` and `turn_context`), every session id it records is its
 *   own, and a Claude Code transcript was written by one entry point only
 *   (a session resumed by hand adds another);
 * - it is a plain file of this user, and every line is a JSON object;
 * - a Claude Code session has no directory of its own beside it (subagents,
 *   tool results: demo sessions have none, so one that has one stays).
 * Every directory on the way must be reached without a link (`plainPath`,
 * `ownDir`), and files are opened with O_NOFOLLOW. A project directory goes
 * only when nothing but an empty `memory/` is left in it. The CLIs' shared
 * files stay as they are and keep entries of a removed session: Claude
 * Code's `session-env/<uuid>/` and `file-history/<uuid>/` (a few bytes
 * each), Codex's `session_index.jsonl`, its databases (`state_5.sqlite` has
 * a row per thread with the rollout's path) and its emptied day
 * directories.
 *
 * When:
 * - at the end of a run, once its directory is gone (its processes
 *   stopped, nothing else used it): the sessions of its manifest
 *   (`removeRunSessions`). Not with --keep, nor while the directory stays;
 * - before a run, those of earlier runs' manifests (`sweepSessions`) once
 *   that run is gone (its pid and start time), its directory is gone by
 *   each of its names, nothing uses it (no process names it, works in it,
 *   or carries its RUN_ENV mark), and the manifest is unchanged for a day.
 * A manifest goes once none of its sessions is left.
 *
 * The bb-app caches (`pruneBbApps`): `findBbApp` installs each bb version
 * into `<XDG_CACHE_HOME, else ~/.cache>/bb-plugin-i18n/bb-app-<version>`
 * under a lock of its version (`withLock` of tools/livecheck-toolchain.mjs)
 * and marks it as used there. A cache goes, under the same lock and moved
 * aside first, only when it is an install of bb-app at its version (its
 * package.json says so, and the directory holds nothing npm does not put
 * there, all of this user's), its version is in no worktree's
 * dict/source/meta.json and is not the one this run checks, --bb-app is
 * not in it, no process uses it, and nothing in it was used or changed in
 * the last day. When the worktrees cannot be listed, all stay;
 * `toolchain-*` and everything else in the cache always do.
 *
 * Every function here logs at most a few lines and never throws: a cleanup
 * that fails never fails the run.
 */
import { randomBytes } from "node:crypto";
import {
  closeSync,
  constants,
  fstatSync,
  linkSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  realpathSync,
  renameSync,
  rmdirSync,
  rmSync,
  unlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";

import {
  RUN_ENV,
  STALE_MS,
  TOOL,
  WORK_PREFIX,
  ago,
  environOf,
  listProcesses,
  madeBy,
  runs as runsNow,
  usersOf,
} from "./livecheck-cleanup.mjs";
import { withLock } from "./livecheck-toolchain.mjs";

/** Claude Code's settings and sessions (CLAUDE_CONFIG_DIR moves them). */
export const claudeDir = (env = process.env, home = homedir()) => env.CLAUDE_CONFIG_DIR || join(home, ".claude");
/** Codex's (CODEX_HOME moves them). */
export const codexHome = (env = process.env, home = homedir()) => env.CODEX_HOME || join(home, ".codex");
/** The live check's cache: bb-app per version, bb's plugin build toolchain, the manifests. */
export const appCache = (env = process.env, home = homedir()) =>
  join(env.XDG_CACHE_HOME || join(home, ".cache"), "bb-plugin-i18n");
/** Where the runs' manifests are. */
export const manifestDir = (env = process.env, home = homedir()) => join(appCache(env, home), "sessions");

/** How long after the run was last seen a killed run's session may still have changed. */
export const SLACK_MS = 5 * 60000;
/** How often a running run touches its manifest. */
export const HEARTBEAT_MS = 60000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The name of Claude Code's project directory for the working directory
 * `cwd`: each character but a letter or a digit as "-". (A name longer than
 * 200 characters Claude Code cuts and hashes; that one is not found here,
 * and its sessions stay.)
 */
export const claudeProject = (cwd) => cwd.replace(/[^A-Za-z0-9]/g, "-");

const realOr = (path) => {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
};

/**
 * The demo repository of the run's directory `work` by each of the
 * directory's names (a temp directory reached through a link: macOS's
 * /var is /private/var): what the agents may record. Asked while `work` is
 * there.
 */
export const demoDirs = (work) => [...new Set([work, realOr(work)])].map((dir) => join(dir, "demo"));

/** An error whose message says why something stays. */
const refusal = (message, code = "EKEEP") => Object.assign(new Error(message), { code });
/** What an error says, for a log line. */
const why = (error) => (error?.code === "EKEEP" ? error.message : (error?.code ?? error?.message ?? String(error)));

/**
 * `path` normalized (no trailing "/", no "/." or ".."), when it is absolute
 * and no part of it is a link: its real path is itself. Throws otherwise
 * (ENOENT when it is not there).
 */
export function plainPath(path) {
  if (typeof path !== "string" || !isAbsolute(path)) throw refusal(`${path} is no absolute path`);
  const normal = resolve(path);
  if (realpathSync(normal) !== normal) throw refusal(`${normal} is reached through a link`);
  return normal;
}

/** lstat of a directory of `uid`: no link, no other user's. */
function ownDir(path, uid) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) throw refusal(`${path} is a link`);
  if (!stat.isDirectory()) throw refusal(`${path} is no directory`);
  if (stat.uid !== uid) throw refusal(`${path} is another user's`);
  return stat;
}

const ownDirOrNull = (path, uid) => {
  try {
    return ownDir(path, uid);
  } catch {
    return null;
  }
};

/** Whether the path is there (lstat); null when that cannot be told. */
function present(path) {
  try {
    lstatSync(path);
    return true;
  } catch (error) {
    return error?.code === "ENOENT" ? false : null;
  }
}

/** The most of a session file that is read: a demo session's is some 200 KB. */
const SESSION_BYTES = 64 * 1024 * 1024;
/** The most of a rollout's first line that is read: Codex's `session_meta` is some 50 KB. */
const FIRST_LINE_BYTES = 1024 * 1024;
/** The most a manifest may hold. */
const MANIFEST_BYTES = 1024 * 1024;

/**
 * Reads a plain file of `uid` without following a link, up to `limit`
 * bytes: `{ text, stat, whole }`. `firstLine`: only up to the first line
 * break (`whole` false when there is none within `limit`). Throws when it
 * is no such file, or (not `firstLine`) larger than `limit`.
 */
export function readOwn(path, uid, { limit = SESSION_BYTES, firstLine = false } = {}) {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile()) throw refusal(`${path} is no plain file`);
    if (stat.uid !== uid) throw refusal(`${path} is another user's`);
    if (!firstLine) {
      if (stat.size > limit) throw refusal(`${path} is larger than ${limit} bytes`);
      return { text: readFileSync(fd, "utf8"), stat, whole: true };
    }
    const chunks = [];
    let length = 0;
    const buffer = Buffer.alloc(64 * 1024);
    while (length < limit) {
      const read = readSync(fd, buffer, 0, Math.min(buffer.length, limit - length), null);
      if (!read) break;
      const end = buffer.subarray(0, read).indexOf(10);
      if (end !== -1) {
        chunks.push(Buffer.from(buffer.subarray(0, end)));
        return { text: Buffer.concat(chunks).toString("utf8"), stat, whole: true };
      }
      chunks.push(Buffer.from(buffer.subarray(0, read)));
      length += read;
    }
    return { text: Buffer.concat(chunks).toString("utf8"), stat, whole: length < limit };
  } finally {
    closeSync(fd);
  }
}

/** The entries of a JSONL text, each a JSON object; null when a line is not one (cut short, or no JSONL). */
export function entriesOf(text) {
  const entries = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      return null;
    }
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    entries.push(entry);
  }
  return entries;
}

/**
 * Why the Claude Code transcript `text` is not one of session `id` in the
 * demo repository `demo` alone, or null when it is: each entry with a
 * `cwd` records `demo`, at least one does, each with a `sessionId` records
 * `id`, and all entries that say how the CLI was started say the same (a
 * session resumed by hand, `claude --resume`, adds another entry point).
 */
export function claudeTranscriptReason(text, id, demo) {
  const entries = entriesOf(text);
  if (!entries) return "a line is no JSON object";
  const cwds = new Set();
  const entrypoints = new Set();
  for (const entry of entries) {
    if (Object.hasOwn(entry, "cwd")) cwds.add(entry.cwd);
    if (Object.hasOwn(entry, "sessionId") && entry.sessionId !== id) return "it records another session";
    if (Object.hasOwn(entry, "entrypoint")) entrypoints.add(entry.entrypoint);
  }
  if (!cwds.size) return "it records no working directory";
  if (cwds.size > 1 || !cwds.has(demo)) return "it records another working directory";
  if (entrypoints.size > 1) return "it was continued from another entry point";
  return null;
}

/**
 * Why the Codex rollout `text` is not one of session `id` in a demo
 * repository of `demos` alone, or null when it is: its first line is its
 * `session_meta` of `id`, whose parent (if any) is one of the run's
 * sessions `ids`, and every `session_meta` and `turn_context` records the
 * same working directory, one of `demos`.
 */
export function codexRolloutReason(text, id, demos, ids) {
  const entries = entriesOf(text);
  if (!entries) return "a line is no JSON object";
  const [meta] = entries;
  if (meta?.type !== "session_meta" || meta.payload?.id !== id) return "it is no session_meta of its session";
  const parent = meta.payload.parent_thread_id;
  if (parent !== undefined && parent !== null && !ids.has(parent)) return "its parent is not one of the run's sessions";
  const cwds = new Set();
  for (const entry of entries) {
    if (entry.type === "session_meta" || entry.type === "turn_context") cwds.add(entry.payload?.cwd);
  }
  if (cwds.size !== 1 || !demos.includes([...cwds][0])) return "it records another working directory";
  return null;
}

/**
 * The provider sessions bb's events of the thread `thread` name
 * (`thread/identity` and others): their ids. An event of another thread
 * counts for none.
 */
export function sessionIdsOf(events, thread) {
  const ids = new Set();
  for (const event of Array.isArray(events) ? events : []) {
    if (thread !== undefined && event?.threadId !== undefined && event.threadId !== thread) continue;
    const id = event?.data?.providerThreadId;
    if (typeof id === "string" && SESSION_ID.test(id)) ids.add(id);
  }
  return ids;
}

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PROVIDERS = ["claude", "codex"];
const MANIFEST_NAME = new RegExp(`^${WORK_PREFIX}[A-Za-z0-9]{6}\\.json$`);

/** A run's manifest in `dir`: named for the run's directory. */
export const manifestPath = (dir, work) => join(dir, `${basename(work)}.json`);

/**
 * Whether `manifest` is a run's manifest of the live check, of the name
 * `name` when given: its maker TOOL; `work` a run's directory, spelled
 * plainly; `demos` its demo repository by each of its names, the first
 * `<work>/demo`; `sessions` provider sessions `{ provider, id }`; `sealed`
 * null or `{ at, files: [{ path, size, mtimeMs, dev, ino }] }`.
 */
export function validManifest(manifest, name) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest) || manifest.tool !== TOOL) return false;
  const { work, demos, sessions, sealed } = manifest;
  const plain = (path) => typeof path === "string" && isAbsolute(path) && resolve(path) === path;
  if (!plain(work) || !madeBy(WORK_PREFIX, basename(work))) return false;
  if (name !== undefined && name !== `${basename(work)}.json`) return false;
  if (!Array.isArray(demos) || demos[0] !== join(work, "demo")) return false;
  if (!demos.every((demo) => plain(demo) && basename(demo) === "demo" && basename(dirname(demo)) === basename(work))) return false;
  if (!Array.isArray(sessions)) return false;
  if (!sessions.every((item) => item && PROVIDERS.includes(item.provider) && SESSION_ID.test(item.id ?? ""))) return false;
  if (sealed === null || sealed === undefined) return true;
  return (
    Array.isArray(sealed.files) &&
    sealed.files.every(
      (file) => file && plain(file.path) && ["size", "mtimeMs", "dev", "ino"].every((key) => Number.isFinite(file[key])),
    )
  );
}

/**
 * Writes a run's manifest into `dir` (made, without a link on its way and
 * of this user): to a file beside it first, then into place. Returns its
 * path. Throws when it cannot be written, or a manifest of another run of
 * that name is there.
 */
export function writeManifest(dir, manifest) {
  if (!validManifest(manifest)) throw refusal("no valid manifest");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const root = plainPath(dir);
  const uid = process.getuid?.();
  ownDir(root, uid);
  const path = manifestPath(root, manifest.work);
  const there = readManifest(path, uid);
  if (there === false) throw refusal(`${path} is not a manifest of the live check`);
  if (there && there.manifest.work !== manifest.work) throw refusal(`${path} belongs to another run`);
  const staged = `${path}.${process.pid}.${randomBytes(4).toString("hex")}`;
  writeFileSync(staged, `${JSON.stringify(manifest)}\n`, { mode: 0o600, flag: "wx" });
  renameSync(staged, path);
  return path;
}

/**
 * The manifest at `path`: `{ manifest, stat }`; null when there is none;
 * false when what is there is no manifest of the live check (a link, a
 * large file, another file).
 */
export function readManifest(path, uid) {
  let read;
  try {
    read = readOwn(path, uid, { limit: MANIFEST_BYTES });
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    return false;
  }
  let manifest;
  try {
    manifest = JSON.parse(read.text);
  } catch {
    return false;
  }
  return validManifest(manifest, basename(path)) ? { manifest, stat: read.stat } : false;
}

/** Marks a running run's manifest as alive (its time). False when it cannot. */
export function touchManifest(path) {
  try {
    const now = new Date();
    utimesSync(path, now, now);
    return true;
  } catch {
    return false;
  }
}

/** Where the CLIs keep their sessions, each reached without a link: `{ projects, sessions, problems }`. */
function cliRoots(env, home, uid) {
  const problems = [];
  const root = (provider, dir, sub) => {
    try {
      const plain = plainPath(dir);
      ownDir(plain, uid);
      ownDir(join(plain, sub), uid);
      return join(plain, sub);
    } catch (error) {
      if (error?.code !== "ENOENT") problems.push(`${provider}: ${why(error)}`);
      return null;
    }
  };
  return {
    projects: root("Claude Code", claudeDir(env, home), "projects"),
    sessions: root("Codex", codexHome(env, home), "sessions"),
    problems,
  };
}

/**
 * The rollouts in `<sessions>/YYYY/MM/DD/` of the days from `from` to `to`
 * (ms) as `{ path, name, stat }`: plain files of `uid`, only
 * through directories of `uid` (no links). A directory that cannot be
 * read adds to `problems`.
 */
function rolloutsIn(sessions, uid, from, to, problems) {
  const found = [];
  const list = (dir) => {
    try {
      return readdirSync(dir);
    } catch (error) {
      if (error?.code !== "ENOENT") problems.push(`Codex: ${dir} not readable (${why(error)})`);
      return [];
    }
  };
  const dirs = (dir, pattern) => list(dir).filter((name) => pattern.test(name) && ownDirOrNull(join(dir, name), uid));
  for (const y of dirs(sessions, /^\d{4}$/)) {
    for (const m of dirs(join(sessions, y), /^\d{2}$/)) {
      for (const d of dirs(join(sessions, y, m), /^\d{2}$/)) {
        // Codex names the day by local time: two days either way.
        const day = Date.UTC(Number(y), Number(m) - 1, Number(d));
        if (day < from - 2 * DAY_MS || day > to + 2 * DAY_MS) continue;
        const dir = join(sessions, y, m, d);
        for (const name of list(dir)) {
          if (!/^rollout-.+\.jsonl$/.test(name)) continue;
          try {
            const stat = lstatSync(join(dir, name));
            if (stat.isFile() && stat.uid === uid) found.push({ path: join(dir, name), name, stat });
          } catch {}
        }
      }
    }
  }
  return found;
}

/** The `session_meta` payload of a rollout's first line; null when it has none. */
function metaOf(path, uid) {
  try {
    const head = readOwn(path, uid, { limit: FIRST_LINE_BYTES, firstLine: true });
    if (!head.whole) return null;
    const entry = JSON.parse(head.text);
    return entry?.type === "session_meta" && entry.payload && typeof entry.payload === "object" ? entry.payload : null;
  } catch {
    return null;
  }
}

/**
 * The files of a manifest's sessions: `{ files, problems }`, each file
 * `{ provider, id, path, stat, demo? }` (`demo`: the repository a Claude
 * Code transcript's directory is named for). Claude Code: `<uuid>.jsonl`
 * in the project directory of each name of the demo repository. Codex: the
 * rollouts named for a session, and those of a subagent whose
 * `session_meta` names one of them as its parent, in the demo repository
 * (from `from` to `to`, ms, the days around the run).
 */
export function sessionFiles(manifest, { env, home, uid, from, to }) {
  const { projects, sessions, problems } = cliRoots(env, home, uid);
  const files = [];
  const of = (provider) => new Set(manifest.sessions.filter((item) => item.provider === provider).map(({ id }) => id));
  const claude = of("claude");
  if (projects && claude.size) {
    for (const demo of [...new Set(manifest.demos)]) {
      const project = join(projects, claudeProject(demo));
      if (!ownDirOrNull(project, uid)) continue;
      for (const id of claude) {
        const path = join(project, `${id}.jsonl`);
        try {
          const stat = lstatSync(path);
          if (stat.isFile() && stat.uid === uid) files.push({ provider: "claude", id, path, stat, demo, project });
          else problems.push(`Claude Code: ${path} is no plain file of this user`);
        } catch (error) {
          if (error?.code !== "ENOENT") problems.push(`Claude Code: ${path} not readable (${why(error)})`);
        }
      }
    }
  }
  const codex = of("codex");
  if (sessions && codex.size) {
    const rollouts = rolloutsIn(sessions, uid, from, to, problems);
    const taken = new Set();
    const take = (rollout, id) => {
      taken.add(rollout.path);
      files.push({ provider: "codex", id, path: rollout.path, stat: rollout.stat });
    };
    for (const rollout of rollouts) {
      const id = [...codex].find((candidate) => rollout.name.endsWith(`-${candidate}.jsonl`));
      if (id) take(rollout, id);
    }
    // Their subagents (a guardian), and theirs: a fork is no subagent.
    const metas = new Map();
    for (let round = 0; round < 5; round += 1) {
      let more = false;
      for (const rollout of rollouts) {
        if (taken.has(rollout.path)) continue;
        if (!metas.has(rollout.path)) metas.set(rollout.path, metaOf(rollout.path, uid));
        const meta = metas.get(rollout.path);
        if (
          meta &&
          meta.source?.subagent &&
          codex.has(meta.parent_thread_id) &&
          SESSION_ID.test(meta.id ?? "") &&
          rollout.name.endsWith(`-${meta.id}.jsonl`) &&
          manifest.demos.includes(meta.cwd)
        ) {
          codex.add(meta.id);
          take(rollout, meta.id);
          more = true;
        }
      }
      if (!more) break;
    }
  }
  return { files, problems, codexIds: codex };
}

/**
 * Why a session file of `manifest` stays, or null when it may go; with the
 * stat of what was read (`{ reason, stat }`). `alive`: when the run was
 * last seen (ms; for a manifest without a seal). `codexIds`: the run's
 * Codex sessions, its children's included.
 */
export function sessionReason(file, manifest, { uid, alive, codexIds }) {
  let read;
  try {
    read = readOwn(file.path, uid);
  } catch (error) {
    return { reason: `not readable: ${why(error)}` };
  }
  const { text, stat } = read;
  if (stat.dev !== file.stat.dev || stat.ino !== file.stat.ino) return { reason: "replaced meanwhile" };
  if (manifest.sealed) {
    const seal = manifest.sealed.files.find(({ path }) => path === file.path);
    const same = seal && ["size", "mtimeMs", "dev", "ino"].every((key) => seal[key] === stat[key]);
    if (!same) return { reason: "changed after its run ended" };
  } else if (!(stat.mtimeMs <= alive + SLACK_MS)) {
    return { reason: "changed after its run was last seen" };
  }
  if (file.provider === "claude") {
    if (present(join(dirname(file.path), file.id)) !== false) return { reason: "a directory of the session is beside it" };
    const reason = claudeTranscriptReason(text, file.id, file.demo);
    return { reason, stat };
  }
  return { reason: codexRolloutReason(text, file.id, manifest.demos, codexIds), stat };
}

/** Whether two stats are of the same file, unchanged. */
const sameFile = (a, b) =>
  a.dev === b.dev && a.ino === b.ino && a.size === b.size && a.mtimeMs === b.mtimeMs && a.isFile?.() !== false;

/**
 * Removes the file `path` only while it is the one of `expected` (a stat),
 * unchanged: it is moved aside atomically first, compared there, and then
 * unlinked, or linked back to where it was (never over something that took
 * its place). Throws when it is not.
 */
export function removeFile(path, expected) {
  const staged = `${path}.livecheck-removing-${randomBytes(4).toString("hex")}`;
  renameSync(path, staged);
  let stat = null;
  try {
    stat = lstatSync(staged);
  } catch {}
  if (stat && stat.isFile() && sameFile(stat, expected)) {
    unlinkSync(staged);
    return;
  }
  try {
    linkSync(staged, path);
    unlinkSync(staged);
  } catch {
    // Something took its place meanwhile: the file stays under the name it was moved to.
    throw refusal(`${path} changed meanwhile; it is in ${basename(staged)} now`);
  }
  throw refusal(`${path} changed meanwhile`);
}

/** A Claude Code project directory with nothing but an empty `memory/` left: both go. */
function tidyProject(project, uid) {
  try {
    ownDir(project, uid);
    const entries = readdirSync(project);
    if (entries.length === 1 && entries[0] === "memory") {
      ownDir(join(project, "memory"), uid);
      rmdirSync(join(project, "memory"));
    } else if (entries.length) {
      return;
    }
    rmdirSync(project);
  } catch {}
}

/** "3 sessions of Claude Code and 1 of Codex (1.2 MB)": what a list of session files is. */
export function describeSessions(files) {
  const count = (provider) => files.filter((file) => file.provider === provider).length;
  const bytes = files.reduce((sum, file) => sum + (file.stat?.size ?? 0), 0);
  const parts = [];
  if (count("claude")) parts.push(`${count("claude")} of Claude Code`);
  if (count("codex")) parts.push(`${count("codex")} of Codex`);
  return `${parts.join(" and ")} (${(bytes / 1e6).toFixed(1)} MB)`;
}

/** "2: changed after its run ended; 1: …": reasons by count. */
const reasons = (kept) => {
  const counts = new Map();
  for (const { reason } of kept) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return [...counts].map(([reason, n]) => `${n}: ${reason}`).join("; ");
};

/**
 * Removes the session files of one manifest that may go (`sessionReason`),
 * unless `dryRun`, and the manifest at `path` once none of its sessions is
 * left. Returns `{ removed, kept, problems }`.
 */
function removeSessionsOf(manifest, path, { env, home, uid, alive, from, to, dryRun }) {
  const { files, problems, codexIds } = sessionFiles(manifest, { env, home, uid, from, to });
  const removed = [];
  const kept = [];
  for (const file of files) {
    const { reason, stat } = sessionReason(file, manifest, { uid, alive, codexIds });
    if (reason) {
      kept.push({ ...file, reason });
      continue;
    }
    if (dryRun) {
      removed.push({ ...file, stat });
      continue;
    }
    try {
      removeFile(file.path, stat);
      removed.push({ ...file, stat });
    } catch (error) {
      kept.push({ ...file, reason: `not removed: ${why(error)}` });
    }
  }
  if (!dryRun) {
    for (const project of new Set(removed.filter((file) => file.project).map((file) => file.project))) tidyProject(project, uid);
    if (!kept.length && !problems.length) {
      try {
        const now = readManifest(path, uid);
        if (now && now.manifest.work === manifest.work) unlinkSync(path);
      } catch {}
    }
  }
  return { removed, kept, problems };
}

/**
 * Seals a run's manifest when the run ends (its processes stopped, or kept
 * with --keep): the size, time and identity of each of its session files
 * now. A session that changes later stays (`sessionReason`). Returns the
 * sealed manifest; null when nothing could be sealed (logged).
 */
export function sealManifest(manifest, { env = process.env, home, now = Date.now(), log = () => {} } = {}) {
  try {
    const uid = process.getuid?.();
    if (uid === undefined || !validManifest(manifest)) return null;
    const homeDir = home ?? homedir();
    const from = Date.parse(manifest.started) || now;
    const { files } = sessionFiles(manifest, { env, home: homeDir, uid, from, to: now });
    const sealed = {
      ...manifest,
      sealed: {
        at: new Date(now).toISOString(),
        files: files.map(({ path, stat }) => ({ path, size: stat.size, mtimeMs: stat.mtimeMs, dev: stat.dev, ino: stat.ino })),
      },
    };
    writeManifest(manifestDir(env, homeDir), sealed);
    return sealed;
  } catch (error) {
    log(`the manifest of this run's agent sessions not sealed: ${why(error)}`);
    return null;
  }
}

const nobody = () => ({ removed: [], kept: [] });

/**
 * At the end of a run whose directory `work` is gone (its processes
 * stopped, nothing else used it): removes the sessions its sealed manifest
 * (`sealManifest`) names, and then the manifest. Never throws; returns
 * `{ removed, kept }`.
 */
export function removeRunSessions(manifest, { env = process.env, home, now = Date.now(), log = () => {}, dryRun = false } = {}) {
  try {
    const uid = process.getuid?.();
    if (uid === undefined || !validManifest(manifest)) return nobody();
    const homeDir = home ?? homedir();
    const aliases = manifest.demos.map(dirname);
    if (aliases.some((work) => present(work) !== false)) {
      log(`the agent sessions of ${manifest.work} stay: the directory is still there`);
      return nobody();
    }
    const path = manifestPath(plainPath(manifestDir(env, homeDir)), manifest.work);
    const from = Date.parse(manifest.started) || now;
    const { removed, kept, problems } = removeSessionsOf(manifest, path, { env, home: homeDir, uid, alive: now, from, to: now, dryRun });
    if (removed.length) log(`${dryRun ? "would remove" : "removed"} the agent sessions of this run: ${describeSessions(removed)}`);
    else if (manifest.sessions.length && !kept.length) log(`none of this run's ${manifest.sessions.length} agent session(s) found`);
    if (kept.length) log(`left ${kept.length} agent session(s) of this run: ${reasons(kept)}`);
    if (problems.length) log(`agent sessions not looked at: ${problems.join("; ")}`);
    return { removed, kept };
  } catch (error) {
    log(`the agent sessions of this run not cleaned up: ${why(error)}`);
    return nobody();
  }
}

/** A working directory as listed (`/proc/<pid>/cwd`), without the " (deleted)" of a removed one. */
const listedCwd = (cwd) => (typeof cwd === "string" && cwd.endsWith(" (deleted)") ? cwd.slice(0, -" (deleted)".length) : cwd);

/**
 * Before a run: removes the sessions that earlier runs' manifests name,
 * once that run is gone (its pid with its start time), its directory is
 * gone by each of its names, no process uses it (in an argument, as its
 * working directory, removed or not, or by carrying its RUN_ENV mark), and
 * the manifest is unchanged for `staleMs`. When the processes cannot be
 * listed, none goes. A session no manifest names is never looked at. Never
 * throws; returns `{ removed, kept }`.
 */
export function sweepSessions(options = {}) {
  try {
    const {
      env = process.env,
      now = Date.now(),
      staleMs = STALE_MS,
      processes = listProcesses,
      environ = environOf,
      runs = runsNow,
      log = () => {},
      dryRun = false,
    } = options;
    const uid = process.getuid?.();
    if (uid === undefined) return nobody();
    const home = options.home ?? homedir();
    let dir;
    try {
      dir = plainPath(manifestDir(env, home));
      ownDir(dir, uid);
    } catch (error) {
      if (error?.code !== "ENOENT") log(`agent sessions of earlier runs not looked at: ${why(error)}`);
      return nobody();
    }
    const problems = [];
    const waiting = [];
    const candidates = [];
    for (const name of readdirSync(dir).filter((entry) => MANIFEST_NAME.test(entry))) {
      const path = join(dir, name);
      const read = readManifest(path, uid);
      if (!read) {
        if (read === false) problems.push(`${name} is no manifest of the live check`);
        continue;
      }
      const { manifest, stat } = read;
      const aliases = manifest.demos.map(dirname);
      const there = aliases.map(present);
      const reason = runs(manifest.pid, manifest.pidStart ?? null)
        ? "its run is still alive"
        : there.includes(true)
          ? "its run's directory is still there"
          : there.includes(null)
            ? "whether its run's directory is still there cannot be told"
            : !(now - stat.mtimeMs >= staleMs)
              ? `its run was seen less than ${ago(staleMs)} ago`
              : null;
      if (reason) waiting.push({ path, reason, count: manifest.sessions.length });
      else candidates.push({ path, manifest, stat, aliases });
    }
    let listed = null;
    if (candidates.length) {
      try {
        listed = processes();
      } catch {}
    }
    const processesNow = listed?.map((item) => ({ ...item, cwd: listedCwd(item.cwd) }));
    const marks = new Map();
    for (const { pid } of processesNow ?? []) {
      const mark = environ(pid)?.find((entry) => entry.startsWith(`${RUN_ENV}=`));
      if (mark) marks.set(pid, mark.slice(RUN_ENV.length + 1));
    }
    const removed = [];
    const kept = [];
    for (const { path, manifest, stat, aliases } of candidates) {
      if (!processesNow) {
        waiting.push({ path, reason: "the processes that might use its run's directory cannot be listed", count: manifest.sessions.length });
        continue;
      }
      const users = usersOf(processesNow, aliases[0], aliases.slice(1));
      for (const [pid, marked] of marks) if (aliases.includes(marked) && !users.includes(pid)) users.push(pid);
      if (users.length) {
        waiting.push({ path, reason: `its run's directory is in use by pid ${users.join(", ")}`, count: manifest.sessions.length });
        continue;
      }
      const from = Date.parse(manifest.started) || stat.mtimeMs;
      const result = removeSessionsOf(manifest, path, { env, home, uid, alive: stat.mtimeMs, from, to: stat.mtimeMs, dryRun });
      removed.push(...result.removed);
      kept.push(...result.kept);
      problems.push(...result.problems);
    }
    if (removed.length) log(`${dryRun ? "would remove" : "removed"} the agent sessions of earlier runs: ${describeSessions(removed)}`);
    if (kept.length) log(`left ${kept.length} agent session(s) of earlier runs: ${reasons(kept)}`);
    if (waiting.length) log(`left the agent sessions of ${waiting.length} earlier run(s) for now: ${reasons(waiting)}`);
    if (problems.length) log(`agent sessions not looked at: ${[...new Set(problems)].join("; ")}`);
    return { removed, kept, waiting };
  } catch (error) {
    options.log?.(`no sweep of earlier runs' agent sessions: ${why(error)}`);
    return nobody();
  }
}

/** `bb-app-<version>` in the cache, as `findBbApp` installs it. */
const APP_DIR = /^bb-app-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
/** One that a removal cut short left, moved aside. */
const RETIRED = /^\.bb-app-\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?\.removing-[0-9a-f]{8}$/;
/** What `npm install --prefix` puts in such a directory, and what each is. */
const APP_ENTRIES = { node_modules: "dir", "package.json": "file", "package-lock.json": "file" };

/** The paths of `git worktree list --porcelain -z`. */
export function parseWorktrees(output) {
  return output
    .split("\0")
    .filter((field) => field.startsWith("worktree "))
    .map((field) => field.slice("worktree ".length));
}

/**
 * The bb versions of dict/source/meta.json (`bbApp`) in the checkouts
 * `paths`. One that is gone, or has no meta.json, counts for none; null
 * when one cannot be read otherwise (then which versions are in use is
 * unknown).
 */
export function metaVersions(paths, read = (path) => readFileSync(path, "utf8")) {
  const versions = new Set();
  for (const path of paths) {
    let text;
    try {
      text = read(join(path, "dict", "source", "meta.json"));
    } catch (error) {
      if (error?.code === "ENOENT" || error?.code === "ENOTDIR") continue;
      return null;
    }
    try {
      const { bbApp } = JSON.parse(text);
      if (typeof bbApp === "string") versions.add(bbApp);
    } catch {
      return null;
    }
  }
  return versions;
}

/**
 * The versions the worktrees `paths` (`git worktree list` of the checkout
 * `root`) are on, `metaVersions`; null unless `root` is one of them by its
 * real path (a copy without .git inside another repository sees that
 * repository's worktrees).
 */
export function worktreeVersions(root, paths, read) {
  const real = realOr(root);
  if (!paths.some((path) => realOr(path) === real)) return null;
  return metaVersions(paths, read);
}

/**
 * Everything below `dir` with lstat (links not followed): the bytes, and
 * the latest change of `dir` and anything in it (ms). Throws on another
 * user's entry, or one that is no file, directory or link.
 */
function treeStats(dir, uid) {
  let bytes = 0;
  let newest = lstatSync(dir).mtimeMs;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (stat.uid !== uid) throw refusal(`${path} is another user's`);
    if (stat.isDirectory()) {
      const inner = treeStats(path, uid);
      bytes += inner.bytes;
      newest = Math.max(newest, inner.newest);
    } else if (stat.isFile() || stat.isSymbolicLink()) {
      bytes += stat.size;
      newest = Math.max(newest, stat.mtimeMs);
    } else {
      throw refusal(`${path} is no file, directory or link`);
    }
  }
  return { bytes, newest };
}

/**
 * Why the cache `path` of bb-app `version` stays, or null (with its size)
 * when it may go: `{ reason, bytes }`.
 */
function appReason(path, version, { uid, now, staleMs, listed, protect }) {
  const stat = ownDir(path, uid);
  const entries = readdirSync(path, { withFileTypes: true });
  const shaped = entries.every((entry) => {
    const kind = APP_ENTRIES[entry.name];
    return kind === "dir" ? entry.isDirectory() : kind === "file" ? entry.isFile() : false;
  });
  if (!shaped) return { reason: "it holds what npm does not put there" };
  try {
    ownDir(join(path, "node_modules"), uid);
    ownDir(join(path, "node_modules", "bb-app"), uid);
    const pkg = JSON.parse(readOwn(join(path, "node_modules", "bb-app", "package.json"), uid, { limit: MANIFEST_BYTES }).text);
    if (pkg?.name !== "bb-app" || pkg.version !== version) return { reason: `it is no install of bb-app ${version}` };
  } catch {
    return { reason: `it is no install of bb-app ${version}` };
  }
  const names = [...new Set([path, realOr(path)])];
  if (protect.some((kept) => names.some((name) => kept === name || kept.startsWith(`${name}/`)))) {
    return { reason: "this run uses it" };
  }
  const { bytes, newest } = treeStats(path, uid);
  if (!(now - Math.max(newest, stat.mtimeMs) >= staleMs)) return { reason: `used or changed ${ago(now - newest)} ago` };
  if (!listed) return { reason: "the processes that might use it cannot be listed" };
  const users = usersOf(listed.map((item) => ({ ...item, cwd: listedCwd(item.cwd) })), names[0], names.slice(1));
  if (users.length) return { reason: `in use by pid ${users.join(", ")}` };
  return { reason: null, bytes, stat };
}

/**
 * Removes the bb-app caches `bb-app-<version>` in `cache` that no checkout
 * uses any more (`appReason`): `keep` the versions of meta.json in the
 * worktrees and the one this run checks (null: unknown, all stay);
 * `keepPaths` what this run uses (--bb-app, by each name). Each under the
 * lock of its version (`findBbApp` takes it too), checked again there and
 * moved aside before it goes; one whose lock another run holds stays.
 * Never throws; returns `{ removed: [{ path, version, bytes }], kept: [{
 * path, version, reason }] }`.
 */
export async function pruneBbApps(options = {}) {
  const result = { removed: [], kept: [] };
  const { log = () => {} } = options;
  try {
    const { keep, keepPaths = [], now = Date.now(), staleMs = STALE_MS, processes = listProcesses, dryRun = false } = options;
    const uid = process.getuid?.();
    if (uid === undefined) return result;
    let root;
    try {
      root = plainPath(options.cache ?? appCache(options.env ?? process.env, options.home ?? homedir()));
      ownDir(root, uid);
    } catch (error) {
      if (error?.code !== "ENOENT") log(`bb-app caches not looked at: ${why(error)}`);
      return result;
    }
    const names = readdirSync(root);
    // What a removal cut short left, moved aside: no run uses that any more.
    for (const name of names.filter((entry) => RETIRED.test(entry))) {
      if (!dryRun && ownDirOrNull(join(root, name), uid)) rmSync(join(root, name), { recursive: true, force: true });
    }
    const candidates = [];
    for (const name of names) {
      const version = APP_DIR.exec(name)?.[1];
      if (!version || keep?.has(version)) continue;
      if (ownDirOrNull(join(root, name), uid)) candidates.push({ name, path: join(root, name), version });
    }
    if (!candidates.length) return result;
    if (!keep) {
      log(`kept the bb-app caches: the worktrees of this repository cannot be listed, so which bb versions they check is unknown`);
      return result;
    }
    let listed = null;
    try {
      listed = processes();
    } catch {}
    const protect = [...new Set(keepPaths.flatMap((path) => [resolve(path), realOr(resolve(path))]))];
    for (const { name, path, version } of candidates) {
      let retired = null;
      let reason = null;
      let bytes = 0;
      try {
        // No wait: a lock another run holds means it is in use.
        await withLock(root, name, Date.now(), async () => {
          const checked = appReason(path, version, { uid, now, staleMs, listed, protect });
          reason = checked.reason;
          bytes = checked.bytes ?? 0;
          if (reason || dryRun) return;
          retired = join(root, `.${name}.removing-${randomBytes(4).toString("hex")}`);
          renameSync(path, retired);
        });
      } catch (error) {
        reason = /another run holds/.test(String(error?.message)) ? "another run holds its lock" : `not removed: ${why(error)}`;
      }
      if (reason) {
        result.kept.push({ path, version, reason });
        continue;
      }
      if (retired) {
        try {
          rmSync(retired, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
        } catch {}
      }
      result.removed.push({ path, version, bytes });
      log(`${dryRun ? "would remove" : "removed"} the bb-app cache of bb ${version} (${(bytes / 1e6).toFixed(0)} MB): no worktree checks it, nothing used it for a day`);
    }
    const left = result.kept.filter(({ reason }) => /^not removed|cannot|another run/.test(reason));
    if (left.length) log(`left ${left.length} bb-app cache(s): ${left.map(({ version, reason }) => `${version} (${reason})`).join(", ")}`);
    return result;
  } catch (error) {
    log(`bb-app caches not cleaned up: ${why(error)}`);
    return result;
  }
}

/**
 * Marks the cache `bb-app-<version>` that `path` (a bb-app package, given
 * with --bb-app or installed by `findBbApp`) is in as used, under its lock:
 * a later run keeps it for a day. Nothing when `path` is not in `cache`.
 */
export async function markAppUsed(path, { cache, deadline = Date.now() + 600000 } = {}) {
  try {
    const root = plainPath(cache);
    const real = realOr(resolve(path));
    const [name] = real.startsWith(`${root}/`) ? real.slice(root.length + 1).split("/") : [];
    if (!name || !APP_DIR.test(name)) return false;
    await withLock(root, name, deadline, async () => {
      const now = new Date();
      utimesSync(join(root, name), now, now);
    });
    return true;
  } catch {
    return false;
  }
}

export { withLock };
