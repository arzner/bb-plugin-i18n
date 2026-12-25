/**
 * What the live check leaves in the home directory, and how some of it goes
 * away (#341): the sessions of its demo agent threads and the bb-app caches
 * of bb versions no checkout uses any more. Next to
 * tools/livecheck-cleanup.mjs (#200), which removes the run's own directory
 * in the temp directory; its rules are the bar here. A leftover is fine, a
 * wrong deletion is not: unreadable, unknown or ambiguous always means keep.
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
 * Only a run itself removes sessions, and only its own, at the end of a
 * normal run (`removeRunSessions`): before it stops its bb, it reads the
 * events of each agent thread it created (`threadSessions`), where bb names
 * the thread's provider session (`thread/identity`, `providerThreadId`: the
 * transcript's or rollout's uuid), and keeps those ids in memory. After its
 * bb has stopped and its directory is gone, it removes the file of each of
 * those ids, and nothing else. Nothing goes with --keep or --base, when the
 * run is interrupted or killed, or when it could not tell the session of
 * every agent thread; the run logs one line, and the sessions stay for
 * good: no later run looks at them. Neither does one at the sessions of runs
 * from before this, nor at anyone else's.
 *
 * A file of such an id goes only when all of these hold, and only while it
 * is still the very file that was read (`removeFile`: moved aside
 * atomically, compared, then unlinked, or put back):
 * - it is the one file of that id where its CLI keeps it: Claude Code's
 *   `<id>.jsonl` in the project directory of the run's demo repository,
 *   Codex's rollout named for the id in a day directory of the run's time;
 *   every directory on the way this user's and no link (`plainPath`,
 *   `ownDir`), itself a plain file of this user, read with O_NOFOLLOW, every
 *   line a JSON object;
 * - it is that session's: a Claude Code transcript records that session id
 *   and no other, and the demo repository as its one working directory, and
 *   no directory of the session is beside it (subagents, tool results: demo
 *   sessions have none); a Codex rollout begins with its one
 *   `session_meta`, of that id, of no parent (no subagent, no fork), in a
 *   demo repository of the run, and every turn is in that directory too.
 * A project directory goes only when nothing but an empty `memory/` is left
 * in it. The CLIs' shared files stay as they are and keep entries of a
 * removed session: Claude Code's `session-env/<uuid>/` and
 * `file-history/<uuid>/` (a few bytes each), Codex's `session_index.jsonl`,
 * its databases (`state_5.sqlite` has a row per thread with the rollout's
 * path) and its emptied day directories.
 *
 * Accepted limits: a person who continues one of the run's sessions while
 * the run goes on, in its throwaway bb or with the CLI (`claude --resume
 * <id>`, `codex resume <id>` in its demo repository), adds to that session,
 * and what they add goes with it at the run's end.
 *
 * The bb-app caches (`pruneBbApps`): `findBbApp` installs each bb version
 * into `<XDG_CACHE_HOME, else ~/.cache>/bb-plugin-i18n/bb-app-<x.y.z>` and
 * marks it as used, under a lock of its version (`withAppLock`). A cache
 * goes only when it is a directory of this user named exactly
 * `bb-app-<x.y.z>`, an install of bb-app at that version and nothing more
 * (its package.json says so; the directory holds only what npm puts there),
 * no lock of its version is there (a run installs or uses it; that one is
 * skipped, never taken over), its version is in no worktree's
 * dict/source/meta.json and is not the one this run checks, --bb-app is
 * not in it, no process uses it (also through a link), and nothing marked
 * or changed it for 7 days. It is moved aside under its lock first and
 * checked again there. When the worktrees or the processes cannot be
 * listed, all stay; a cache moved aside that did not go, `toolchain-*` and
 * everything else in the cache always do. Only the top of a cache is
 * checked against npm's shape: a file a person puts deeper into the check's
 * own cache (`node_modules/bb-app/…`) goes with it, an accepted limit.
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
  openSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmdirSync,
  rmSync,
  unlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

import { TOOL, ago, listProcesses, runs as runsNow, startOf, usersOf } from "./livecheck-cleanup.mjs";

/** Claude Code's settings and sessions (CLAUDE_CONFIG_DIR moves them). */
export const claudeDir = (env = process.env, home = homedir()) => env.CLAUDE_CONFIG_DIR || join(home, ".claude");
/** Codex's (CODEX_HOME moves them). */
export const codexHome = (env = process.env, home = homedir()) => env.CODEX_HOME || join(home, ".codex");
/** The live check's cache: bb-app per version, bb's plugin build toolchain. */
export const appCache = (env = process.env, home = homedir()) =>
  join(env.XDG_CACHE_HOME || join(home, ".cache"), "bb-plugin-i18n");

/**
 * A bb version as the check takes one, from --bb-version or meta.json
 * (tools/livecheck-docker.mjs too), before any path is made of it: x.y.z.
 */
export const BB_VERSION = /^\d+\.\d+\.\d+$/;
/** How long a bb-app cache nothing marked or changed stays anyway. */
export const APP_STALE_MS = 7 * 24 * 60 * 60 * 1000;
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
 * `path` normalized (no trailing separator, no "." or ".."), when it is
 * absolute and no part of it is a link: its real path is itself. Throws
 * otherwise (ENOENT when it is not there).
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

/** Whether the path is there (lstat); null when that cannot be told. */
function present(path) {
  try {
    lstatSync(path);
    return true;
  } catch (error) {
    return error?.code === "ENOENT" ? false : null;
  }
}

/** Whether `path` is inside `root` (both plain). */
const inside = (path, root) => {
  const rel = relative(root, path);
  return Boolean(rel) && !rel.startsWith("..") && !isAbsolute(rel);
};

/** The most of a session file that is read: a demo session's is some 200 KB. */
const SESSION_BYTES = 64 * 1024 * 1024;
/** The most a package.json or a lock file may hold. */
const SMALL_BYTES = 1024 * 1024;

/**
 * Reads a plain file of `uid` without following a link, up to `limit`
 * bytes: `{ text, stat }`. Throws when it is no such file, or larger.
 */
export function readOwn(path, uid, { limit = SESSION_BYTES } = {}) {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile()) throw refusal(`${path} is no plain file`);
    if (stat.uid !== uid) throw refusal(`${path} is another user's`);
    if (stat.size > limit) throw refusal(`${path} is larger than ${limit} bytes`);
    return { text: readFileSync(fd, "utf8"), stat };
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

/** A session id as both CLIs make them (Codex's may be UUIDv7). */
const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** A rollout's name as Codex makes it: `rollout-<local time>-<id>.jsonl`. */
const ROLLOUT_NAME = /^rollout-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jsonl$/;

/**
 * Why the Claude Code transcript `text` is not one of session `id` in the
 * demo repository `demo`, or null when it is: each entry with a
 * `sessionId` records `id` and at least one does; each with a `cwd`
 * records `demo` and at least one does.
 */
export function claudeTranscriptReason(text, id, demo) {
  const entries = entriesOf(text);
  if (!entries) return "a line is no JSON object";
  const ids = new Set();
  const cwds = new Set();
  for (const entry of entries) {
    if (Object.hasOwn(entry, "sessionId")) ids.add(entry.sessionId);
    if (Object.hasOwn(entry, "cwd")) cwds.add(entry.cwd);
  }
  if (ids.size !== 1 || !ids.has(id)) return "it records another session, or none";
  if (cwds.size !== 1 || !cwds.has(demo)) return "it records another working directory, or none";
  return null;
}

/**
 * Why the Codex rollout `text` is not one of session `id` in a demo
 * repository of `demos`, or null when it is: its first line is its one
 * `session_meta`, of `id`, of no parent (no subagent, no fork), with a
 * working directory of `demos`; each turn (`turn_context`) records that
 * directory too.
 */
export function codexRolloutReason(text, id, demos) {
  const entries = entriesOf(text);
  if (!entries) return "a line is no JSON object";
  const metas = entries.filter((entry) => entry.type === "session_meta");
  if (entries[0]?.type !== "session_meta" || metas.length !== 1 || metas[0].payload?.id !== id) {
    return "it is no rollout of its session alone";
  }
  const { parent_thread_id: parent, forked_from_id: forked, cwd } = metas[0].payload;
  if ((parent !== undefined && parent !== null) || (forked !== undefined && forked !== null)) {
    return "it is a subagent's or a fork";
  }
  const turns = entries.filter((entry) => entry.type === "turn_context");
  if (!demos.includes(cwd) || turns.some((entry) => entry.payload?.cwd !== cwd)) {
    return "it records another working directory";
  }
  return null;
}

/**
 * The provider sessions of bb thread `thread` that its events (`bb thread
 * log <id> --all --json`) name: each `thread/identity` of that thread with
 * a session id as `providerThreadId`.
 */
export function threadSessions(events, thread) {
  const ids = new Set();
  for (const event of Array.isArray(events) ? events : []) {
    if (event?.threadId !== thread || event.type !== "thread/identity") continue;
    const id = event.data?.providerThreadId;
    if (typeof id === "string" && SESSION_ID.test(id)) ids.add(id);
  }
  return ids;
}

/** Where the CLIs keep their sessions, each reached without a link (null: none, or not usable). */
function cliRoots(env, home, uid, problems) {
  const root = (provider, dir, sub) => {
    try {
      const top = plainPath(dir);
      ownDir(top, uid);
      ownDir(join(top, sub), uid);
      return join(top, sub);
    } catch (error) {
      if (error?.code !== "ENOENT") problems.push(`${provider}: ${why(error)}`);
      return null;
    }
  };
  return { claude: root("Claude Code", claudeDir(env, home), "projects"), codex: root("Codex", codexHome(env, home), "sessions") };
}

/**
 * The files of the sessions `sessions` (`{ provider, id }`) in the CLIs'
 * directories `roots`, each `{ provider, id, path }`: Claude Code's
 * `<id>.jsonl` in the project directory of a name of the demo repository,
 * Codex's rollouts named for the session in the days from `from` to `to`
 * (ms; two days either way, as Codex names a day by local time). Only
 * through directories of `uid`; a session with more than one file stays
 * out, and so does one with none (`left`).
 */
function findFiles(sessions, demos, roots, { uid, from, to, left, problems }) {
  const found = new Map(sessions.map(({ provider, id }) => [`${provider} ${id}`, []]));
  const add = (provider, id, path) => {
    if (present(path) !== false) found.get(`${provider} ${id}`)?.push(path);
  };
  const dirsIn = (dir, pattern) => {
    let names = [];
    try {
      names = readdirSync(dir);
    } catch (error) {
      problems.push(`${dir}: ${why(error)}`);
    }
    return names.filter((name) => {
      if (!pattern.test(name)) return false;
      try {
        ownDir(join(dir, name), uid);
        return true;
      } catch (error) {
        problems.push(`${join(dir, name)}: ${why(error)}`);
        return false;
      }
    });
  };
  const claude = sessions.filter(({ provider }) => provider === "claude");
  if (roots.claude && claude.length) {
    for (const name of new Set(demos.map(claudeProject))) {
      const project = join(roots.claude, name);
      try {
        ownDir(project, uid);
      } catch (error) {
        if (error?.code !== "ENOENT") problems.push(`${project}: ${why(error)}`);
        continue;
      }
      for (const { id } of claude) add("claude", id, join(project, `${id}.jsonl`));
    }
  }
  const codex = new Set(sessions.filter(({ provider }) => provider === "codex").map(({ id }) => id));
  if (roots.codex && codex.size) {
    for (const y of dirsIn(roots.codex, /^\d{4}$/)) {
      for (const m of dirsIn(join(roots.codex, y), /^\d{2}$/)) {
        for (const d of dirsIn(join(roots.codex, y, m), /^\d{2}$/)) {
          const day = Date.UTC(Number(y), Number(m) - 1, Number(d));
          if (day < from - 2 * DAY_MS || day > to + 2 * DAY_MS) continue;
          const dir = join(roots.codex, y, m, d);
          let names = [];
          try {
            names = readdirSync(dir);
          } catch (error) {
            problems.push(`${dir}: ${why(error)}`);
          }
          for (const name of names) {
            const id = ROLLOUT_NAME.exec(name)?.[1];
            if (id && codex.has(id)) add("codex", id, join(dir, name));
          }
        }
      }
    }
  }
  const files = [];
  for (const [key, paths] of found) {
    const [provider, id] = key.split(" ");
    if (paths.length === 1) files.push({ provider, id, path: paths[0] });
    else if (paths.length) left.push({ reason: `${paths.length} files of its session` });
    else if (roots[provider]) left.push({ reason: "not found where its CLI keeps it" });
  }
  return files;
}

/**
 * Why `file` (`{ provider, id, path }`, of a run with the demo
 * repositories `demos`) stays, or null when it may go, with the stat of
 * what was read (`{ reason, stat }`): see the module's header.
 */
function fileReason(file, demos, root, uid) {
  try {
    let dir = dirname(file.path);
    for (; dir !== root && inside(dir, root); dir = dirname(dir)) ownDir(dir, uid);
  } catch (error) {
    return { reason: `not looked at: ${why(error)}` };
  }
  let read;
  try {
    read = readOwn(file.path, uid);
  } catch (error) {
    return { reason: `not readable: ${why(error)}` };
  }
  const { text, stat } = read;
  if (file.provider === "claude") {
    if (present(join(dirname(file.path), file.id)) !== false) return { reason: "a directory of the session is beside it" };
    const demo = demos.find((name) => claudeProject(name) === basename(dirname(file.path)));
    return { reason: claudeTranscriptReason(text, file.id, demo), stat };
  }
  return { reason: codexRolloutReason(text, file.id, demos), stat };
}

/** Whether two stats are of the same file, unchanged. */
const sameFile = (a, b) => a.dev === b.dev && a.ino === b.ino && a.size === b.size && a.mtimeMs === b.mtimeMs;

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

/** "3 of Claude Code and 1 of Codex (1.2 MB)": what a list of session files is. */
export function describeSessions(files) {
  const count = (provider) => files.filter((file) => file.provider === provider).length;
  const bytes = files.reduce((sum, file) => sum + (file.size ?? 0), 0);
  const parts = [];
  if (count("claude")) parts.push(`${count("claude")} of Claude Code`);
  if (count("codex")) parts.push(`${count("codex")} of Codex`);
  return `${parts.join(" and ")} (${(bytes / 1e6).toFixed(1)} MB)`;
}

/** "2: not readable: EACCES; 1: …": reasons by count. */
const reasons = (kept) => {
  const counts = new Map();
  for (const { reason } of kept) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return [...counts].map(([reason, n]) => `${n}: ${reason}`).join("; ");
};

const nobody = () => ({ removed: [], kept: [] });

/**
 * At the end of a normal run, after its bb has stopped and its directory
 * was removed: removes the session files of its own agent threads. `run`:
 * `{ work, demos, started, threads }`, `threads` each agent thread the run
 * created, `{ provider: "claude" | "codex", ids }` with the session ids its
 * events named (`threadSessions`), or `{ provider, error }` when they could
 * not be read. `stay`: why nothing of this run goes (--keep, --base, an
 * interrupted run): then it only logs that. Nothing goes either when a
 * thread's sessions are not known, or the run's directory is there by any
 * of its names. Never throws; returns `{ removed, kept }`.
 */
export function removeRunSessions(run, options = {}) {
  const { env = process.env, now = Date.now(), log = () => {}, stay = null, dryRun = false } = options;
  try {
    const threads = run?.threads ?? [];
    if (!threads.length) return nobody();
    if (stay) {
      log(`the agent sessions of this run stay: ${stay}`);
      return nobody();
    }
    const unknown = threads.filter((thread) => thread.error || !thread.ids?.size);
    if (unknown.length) {
      const detail = unknown.map((thread) => (thread.error ? `its events could not be read (${thread.error})` : "bb named no session")).join("; ");
      log(`the agent sessions of this run stay: not every thread's session is known (${detail})`);
      return nobody();
    }
    if (run.demos.map(dirname).some((work) => present(work) !== false)) {
      log(`the agent sessions of this run stay: ${run.work} is still there`);
      return nobody();
    }
    const uid = process.getuid?.();
    if (uid === undefined) return nobody();
    const home = options.home ?? homedir();
    const problems = [];
    const kept = [];
    const roots = cliRoots(env, home, uid, problems);
    const sessions = threads.flatMap((thread) => [...thread.ids].map((id) => ({ provider: thread.provider, id })));
    const files = findFiles(sessions, run.demos, roots, { uid, from: Date.parse(run.started) || now, to: now, left: kept, problems });
    const removed = [];
    for (const file of files) {
      const { reason, stat } = fileReason(file, run.demos, roots[file.provider], uid);
      if (reason) {
        kept.push({ ...file, reason });
        continue;
      }
      if (dryRun) {
        removed.push({ ...file, size: stat.size });
        continue;
      }
      try {
        removeFile(file.path, stat);
        removed.push({ ...file, size: stat.size });
      } catch (error) {
        kept.push({ ...file, reason: `not removed: ${why(error)}` });
      }
    }
    if (!dryRun) {
      for (const project of new Set(removed.filter(({ provider }) => provider === "claude").map((file) => dirname(file.path)))) {
        tidyProject(project, uid);
      }
    }
    if (removed.length) log(`${dryRun ? "would remove" : "removed"} the agent sessions of this run: ${describeSessions(removed)}`);
    if (kept.length) log(`left ${kept.length} agent session(s) of this run: ${reasons(kept)}`);
    if (problems.length) log(`agent sessions not looked at: ${[...new Set(problems)].join("; ")}`);
    return { removed, kept };
  } catch (error) {
    log(`the agent sessions of this run not cleaned up: ${why(error)}`);
    return nobody();
  }
}

/** `bb-app-<x.y.z>` in the cache, as `findBbApp` installs it. */
const APP_DIR = /^bb-app-(\d+\.\d+\.\d+)$/;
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
 * when one cannot be read otherwise, or names no x.y.z version (then which
 * versions are in use is unknown).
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
      if (typeof bbApp !== "string" || !BB_VERSION.test(bbApp)) return null;
      versions.add(bbApp);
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

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const lockPath = (root, version) => join(root, `.bb-app-${version}.lock`);

/** The holder a lock file of the check names; null when it names none this check wrote. */
function holderOf(path, uid) {
  try {
    const { text } = readOwn(path, uid, { limit: 4096 });
    const holder = JSON.parse(text);
    return holder?.tool === TOOL && Number.isInteger(holder.pid) && holder.pid > 0 && typeof holder.token === "string" ? holder : null;
  } catch {
    return null;
  }
}

/** Takes the lock file of `version` in `root` if no one has it: its token, or null. */
function tryLock(root, version) {
  if (typeof version !== "string" || !BB_VERSION.test(version)) throw refusal(`invalid bb version: ${version}`);
  const token = randomBytes(8).toString("hex");
  try {
    writeFileSync(lockPath(root, version), `${JSON.stringify({ tool: TOOL, pid: process.pid, start: startOf(process.pid), token })}\n`, {
      flag: "wx",
      mode: 0o600,
    });
    return token;
  } catch (error) {
    if (error?.code === "EEXIST") return null;
    throw error;
  }
}

/** Lets the lock of `version` go, if it is still the one of `token`. */
function unlock(root, version, token) {
  const lock = lockPath(root, version);
  if (holderOf(lock, process.getuid?.())?.token === token) unlinkSync(lock);
}

/**
 * Runs `action` under the lock of `bb-app-<version>` in `root` when it
 * installs or marks that cache (`findBbApp`, `markAppUsed`): the file
 * `.bb-app-<version>.lock`, made exclusively, naming its holder. Waits
 * until `deadline` (ms since the epoch) while another holds it, then
 * throws (EHELD). One that names a holder of this check whose process is
 * gone (its pid with its start time) is taken over, under a second lock
 * file and only while it is still that one: an install that was killed.
 * Anything else there (a link, a directory, another file, a holder that
 * cannot be told) is never touched, and keeps the lock held. Removing a
 * cache never takes a lock over (`pruneBbApps`).
 */
export async function withAppLock(root, version, deadline, action, { runs = runsNow } = {}) {
  const uid = process.getuid?.();
  const lock = lockPath(root, version);
  const takeover = `${lock}.takeover`;
  let token;
  for (;;) {
    token = tryLock(root, version);
    if (token) break;
    const holder = holderOf(lock, uid);
    if (holder && !runs(holder.pid, holder.start ?? null)) {
      let taking = false;
      try {
        writeFileSync(takeover, `${process.pid}\n`, { flag: "wx", mode: 0o600 });
        taking = true;
        // Still the one found stale: then it goes, and the lock is taken anew.
        if (holderOf(lock, uid)?.token === holder.token) unlinkSync(lock);
      } catch {
      } finally {
        if (taking) unlinkSync(takeover);
      }
      if (taking) continue;
    }
    if (Date.now() >= deadline) throw refusal(`another run holds ${lock}`, "EHELD");
    await sleep(500);
  }
  try {
    return await action();
  } finally {
    unlock(root, version, token);
  }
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
 * when it may go: `{ reason, bytes }`. `names`: what it is known as (its
 * path where it was, and where it may be now).
 */
function appReason(path, version, { uid, now, staleMs, listed, protect, names = [path] }) {
  ownDir(path, uid);
  const entries = readdirSync(path, { withFileTypes: true });
  const shaped = entries.every((entry) => {
    const kind = APP_ENTRIES[entry.name];
    return kind === "dir" ? entry.isDirectory() : kind === "file" ? entry.isFile() : false;
  });
  if (!shaped) return { reason: "it holds what npm does not put there" };
  try {
    ownDir(join(path, "node_modules"), uid);
    ownDir(join(path, "node_modules", "bb-app"), uid);
    const pkg = JSON.parse(readOwn(join(path, "node_modules", "bb-app", "package.json"), uid, { limit: SMALL_BYTES }).text);
    if (pkg?.name !== "bb-app" || pkg.version !== version) return { reason: `it is no install of bb-app ${version}` };
  } catch {
    return { reason: `it is no install of bb-app ${version}` };
  }
  const all = [...new Set(names.flatMap((name) => [name, realOr(name)]))];
  if (protect.some((kept) => all.some((name) => kept === name || kept.startsWith(`${name}${sep}`)))) {
    return { reason: "this run uses it" };
  }
  const { bytes, newest } = treeStats(path, uid);
  if (!(now - newest >= staleMs)) return { reason: `used or changed ${ago(now - newest)} ago` };
  const users = usersOf(listed, all[0], all.slice(1));
  if (users.length) return { reason: `in use by pid ${users.join(", ")}` };
  return { reason: null, bytes };
}

/** A working directory as listed (`/proc/<pid>/cwd`), without the " (deleted)" of a removed one. */
const listedCwd = (cwd) => (typeof cwd === "string" && cwd.endsWith(" (deleted)") ? cwd.slice(0, -" (deleted)".length) : cwd);

/**
 * The processes as `usersOf` takes them, each argument that is a path (or
 * `--option=<path>`) also by its real path: a run with `--bb-app <a link
 * into the cache>` uses that cache.
 */
function withRealArgs(processes) {
  return processes.map((item) => {
    const extra = [];
    for (const arg of item.args) {
      const value = arg.startsWith("--") && arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : arg;
      if (!isAbsolute(value)) continue;
      const real = realOr(value);
      if (real !== value) extra.push(real);
    }
    return { ...item, cwd: listedCwd(item.cwd), args: [...item.args, ...extra] };
  });
}

/**
 * Removes the bb-app caches `bb-app-<x.y.z>` in `cache` that no checkout
 * uses any more (`appReason`): `keep` the versions of meta.json in the
 * worktrees and the one this run checks (null: unknown, all stay);
 * `keepPaths` what this run uses (--bb-app, by each name). One whose lock
 * is there is skipped; else it is moved aside under its lock, and checked
 * again there before it goes. With `dryRun` no lock is taken and nothing
 * moves. Never throws; returns `{ removed: [{ path, version, bytes }],
 * kept: [{ path, version, reason }] }`.
 */
export async function pruneBbApps(options = {}) {
  const result = { removed: [], kept: [] };
  const { log = () => {} } = options;
  try {
    const { keep, keepPaths = [], now = Date.now(), staleMs = APP_STALE_MS, processes = listProcesses, dryRun = false } = options;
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
    const candidates = [];
    for (const name of readdirSync(root)) {
      const version = APP_DIR.exec(name)?.[1];
      if (!version || keep?.has(version)) continue;
      try {
        ownDir(join(root, name), uid);
        candidates.push({ name, path: join(root, name), version });
      } catch {}
    }
    if (!candidates.length) return result;
    if (!keep) {
      log("kept the bb-app caches: the worktrees of this repository cannot be listed, so which bb versions they check is unknown");
      return result;
    }
    let listed = null;
    try {
      listed = processes();
    } catch {}
    if (!listed) {
      log("kept the bb-app caches: the processes that might use them cannot be listed");
      return result;
    }
    listed = withRealArgs(listed);
    const protect = [...new Set(keepPaths.flatMap((path) => [resolve(path), realOr(resolve(path))]))];
    const check = (path, version, names) => appReason(path, version, { uid, now, staleMs, listed, protect, names });
    for (const { name, path, version } of candidates) {
      let reason = null;
      let bytes = 0;
      let retired = null;
      let token = null;
      try {
        if (present(lockPath(root, version)) !== false) {
          reason = "a lock of its version is there";
        } else if (dryRun) {
          ({ reason, bytes = 0 } = check(path, version));
        } else if (!(token = tryLock(root, version))) {
          reason = "a lock of its version is there";
        } else {
          ({ reason, bytes = 0 } = check(path, version));
          if (!reason) {
            const aside = join(root, `.${name}.removing-${randomBytes(4).toString("hex")}`);
            renameSync(path, aside);
            // Once more where it is now: nothing changed it in between.
            const again = check(aside, version, [path, aside]);
            if (again.reason) {
              try {
                renameSync(aside, path);
              } catch {}
              reason = `not removed: ${again.reason}`;
            } else {
              retired = aside;
            }
          }
        }
      } catch (error) {
        reason = `not removed: ${why(error)}`;
      } finally {
        if (token) {
          try {
            unlock(root, version, token);
          } catch {}
        }
      }
      if (reason) {
        result.kept.push({ path, version, reason });
        continue;
      }
      if (retired) {
        try {
          rmSync(retired, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
        } catch {
          log(`the bb-app cache of bb ${version} moved aside to ${basename(retired)} but not removed`);
        }
      }
      result.removed.push({ path, version, bytes });
      log(
        `${dryRun ? "would remove" : "removed"} the bb-app cache of bb ${version} (${(bytes / 1e6).toFixed(0)} MB): no worktree checks it, nothing used it for ${ago(staleMs)}`,
      );
    }
    const left = result.kept.filter(({ reason }) => /^not removed|lock/.test(reason));
    if (left.length) log(`left ${left.length} bb-app cache(s): ${left.map(({ version, reason }) => `${version} (${reason})`).join(", ")}`);
    return result;
  } catch (error) {
    log(`bb-app caches not cleaned up: ${why(error)}`);
    return result;
  }
}

/**
 * Marks the cache `bb-app-<x.y.z>` that `path` (a bb-app package given with
 * --bb-app) is in as used, under its lock: a later run keeps it for 7
 * days. False when `path` is not in the cache, or it cannot. Never throws.
 */
export async function markAppUsed(path, { env = process.env, home, cache, deadline = Date.now() + 600000, runs = runsNow } = {}) {
  try {
    const root = plainPath(cache ?? appCache(env, home ?? homedir()));
    const real = realOr(resolve(path));
    const rel = relative(root, real);
    if (!rel || rel.startsWith("..") || isAbsolute(rel)) return false;
    const [name] = rel.split(sep);
    const version = APP_DIR.exec(name)?.[1];
    if (!version) return false;
    return await withAppLock(
      root,
      version,
      deadline,
      async () => {
        ownDir(join(root, name), process.getuid?.());
        const now = new Date();
        utimesSync(join(root, name), now, now);
        return true;
      },
      { runs },
    );
  } catch {
    return false;
  }
}
