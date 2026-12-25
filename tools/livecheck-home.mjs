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
 * - Claude Code: a directory per working directory,
 *   `<CLAUDE_CONFIG_DIR, else ~/.claude>/projects/<the path, each character
 *   but a letter or a digit as "-">` (`claudeProject`), with a transcript
 *   `<uuid>.jsonl` per session (each entry with a `cwd` records the working
 *   directory), a `<uuid>/` beside it for its subagents and tool results,
 *   and `memory/`;
 * - Codex: a rollout per session,
 *   `<CODEX_HOME, else ~/.codex>/sessions/YYYY/MM/DD/rollout-<time>-<uuid>.jsonl`;
 *   its first line, the session's `session_meta`, and the `turn_context` of
 *   each turn record its working directory (`payload.cwd`).
 * Only those are removed. The CLIs' shared files stay as they are, and
 * keep entries of a removed session: Claude Code's `session-env/<uuid>/`
 * and `file-history/<uuid>/` (a few bytes each), Codex's
 * `session_index.jsonl` and its databases (`state_5.sqlite` has a row per
 * thread with the rollout's path), and Codex's emptied day directories.
 *
 * A session is the live check's when every working directory it records is
 * one and the same demo repository of a run (`workOfDemo`), whatever else
 * its text names: a worker's or a reviewer's session that only mentions
 * such a path stays. The directory name alone tells nothing (`/tmp/a-b`
 * and `/tmp/a/b` get the same one). Whatever cannot be read, or reads
 * otherwise (a line that is no JSON object, a session that records no
 * working directory or another one, an entry Claude Code does not make, a
 * link, a file of another user), keeps it. Nothing is followed through a
 * link: every directory on the way is looked at with lstat, every file is
 * opened with O_NOFOLLOW, and each goes only while it is still the very
 * file that was read (`removeChecked`). Directories go only when empty, so
 * what appeared meanwhile stays.
 *
 * When:
 * - at the end of a run, once its directory is gone (its processes
 *   stopped, nothing else used it): the sessions of exactly its demo
 *   repository (`removeRunSessions`). Not with --keep, nor while the
 *   directory stays;
 * - before a run, after the sweep of the temp directory: those of earlier
 *   runs (`sweepSessions`), once their run's directory is gone (a run that
 *   lives, or was kept with --keep, still has it), nothing uses it (no
 *   process names it, works in it, or carries its RUN_ENV mark), and the
 *   session is unchanged for a day.
 *
 * The bb-app caches (`pruneBbApps`): `findBbApp` installs each bb version
 * into `<XDG_CACHE_HOME, else ~/.cache>/bb-plugin-i18n/bb-app-<version>`
 * and marks it as used on each run. A cache goes unless its version is in
 * dict/source/meta.json of a worktree of this repository (a release thread
 * on the next bb has its own) or is the one this run checks, the run uses
 * it (--bb-app), a process uses it, it was used or changed in the last day,
 * or it holds what npm does not put there. When the worktrees cannot be
 * listed, all stay. `toolchain-*` and everything else in the cache stay.
 *
 * Every function here logs at most a line or two and never throws: a
 * cleanup that fails never fails the run.
 */
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  realpathSync,
  rmdirSync,
  rmSync,
  unlinkSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";

import {
  RUN_ENV,
  STALE_MS,
  WORK_PREFIX,
  ago,
  environOf,
  lastChange,
  listProcesses,
  madeBy,
  tempRoots,
  usersOf,
} from "./livecheck-cleanup.mjs";

/** Claude Code's settings and sessions (CLAUDE_CONFIG_DIR moves them). */
export const claudeDir = (env = process.env, home = homedir()) => env.CLAUDE_CONFIG_DIR || join(home, ".claude");
/** Codex's (CODEX_HOME moves them). */
export const codexHome = (env = process.env, home = homedir()) => env.CODEX_HOME || join(home, ".codex");
/** The live check's cache: bb-app per version, bb's plugin build toolchain. */
export const appCache = (env = process.env, home = homedir()) =>
  join(env.XDG_CACHE_HOME || join(home, ".cache"), "bb-plugin-i18n");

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

/**
 * The run's directory `<root>/bb-livecheck-XXXXXX` whose demo repository
 * `cwd` is, exactly (`<root>/bb-livecheck-XXXXXX/demo`, `root` one of
 * `roots`); null for any other path, a directory inside the demo
 * repository or one spelled otherwise (`/./`, `..`, a trailing "/") too.
 */
export function workOfDemo(cwd, roots) {
  if (typeof cwd !== "string" || !isAbsolute(cwd)) return null;
  const work = dirname(cwd);
  if (cwd !== join(work, "demo") || !madeBy(WORK_PREFIX, basename(work))) return null;
  return roots.includes(dirname(work)) ? work : null;
}

/**
 * The working directories a session's transcript records, as a Set; null
 * when a line is no JSON object (cut short, or no transcript): then it tells
 * nothing. Claude Code (`provider` "claude"): the `cwd` of each entry that
 * has one. Codex ("codex"): `payload.cwd` of each `session_meta` and
 * `turn_context`, and the first line must be the `session_meta`. What else
 * the text names (a command's directory, a message) does not count.
 */
export function recordedCwds(text, provider) {
  const cwds = new Set();
  let first = true;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      return null;
    }
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    if (provider === "claude") {
      if (Object.hasOwn(entry, "cwd")) cwds.add(entry.cwd);
    } else {
      if (first && entry.type !== "session_meta") return null;
      if (entry.type === "session_meta" || entry.type === "turn_context") cwds.add(entry.payload?.cwd);
    }
    first = false;
  }
  return cwds;
}

/**
 * The run's directory a session belongs to (`match`: a working directory to
 * its run's directory, or null): every working directory in `cwds` maps to
 * the same one. Null when there is none, or one maps to none or another.
 */
export function sessionWork(cwds, match) {
  if (!cwds?.size) return null;
  const works = new Set([...cwds].map((cwd) => match(cwd) ?? null));
  return works.size === 1 ? [...works][0] : null;
}

/** An error whose code says why something stays. */
const refusal = (message, code = "EKEEP") => Object.assign(new Error(message), { code });

/** What `removeChecked` compares: a file's size and time, a directory's identity only. */
const itemOf = (path, stat) => ({
  path,
  file: stat.isFile(),
  dev: stat.dev,
  ino: stat.ino,
  size: stat.size,
  mtimeMs: stat.mtimeMs,
});

/** lstat of a directory of `uid` on the way: no link, no other user's. */
function ownDir(path, uid) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) throw refusal(`${path} is a link`);
  if (!stat.isDirectory()) throw refusal(`${path} is no directory`);
  if (stat.uid !== uid) throw refusal(`${path} is another user's`);
  return stat;
}

/** The most of a transcript that is read: a demo session's is some 200 KB. */
const SESSION_BYTES = 64 * 1024 * 1024;
/** The most of a rollout's first line that is read: Codex's `session_meta` is some 50 KB. */
const FIRST_LINE_BYTES = 1024 * 1024;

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

/**
 * Everything below the directory `dir` (not `dir` itself), deepest first:
 * only directories and plain files of `uid`. Throws on anything else (a
 * link, a socket, another user's file) and on a tree deeper than `depth`.
 */
function treeOf(dir, uid, depth = 6) {
  if (depth < 0) throw refusal(`${dir} goes too deep`);
  const items = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (stat.uid !== uid) throw refusal(`${path} is another user's`);
    if (stat.isDirectory()) items.push(...treeOf(path, uid, depth - 1), itemOf(path, stat));
    else if (stat.isFile()) items.push(itemOf(path, stat));
    else throw refusal(`${path} is no plain file or directory`);
  }
  return items;
}

/**
 * Removes what was checked (`items`, in order: a directory after what was in
 * it), each only while it is still what was checked (a file: the same one,
 * its size and time unchanged); a directory only when empty, so that
 * anything that appeared meanwhile stays. What is gone already is skipped.
 * Throws at the first that is not as checked: the rest stays.
 */
export function removeChecked(items) {
  for (const item of items) {
    let stat;
    try {
      stat = lstatSync(item.path);
    } catch (error) {
      if (error?.code === "ENOENT") continue;
      throw error;
    }
    const same =
      stat.dev === item.dev &&
      stat.ino === item.ino &&
      (item.file ? stat.isFile() && stat.size === item.size && stat.mtimeMs === item.mtimeMs : stat.isDirectory());
    if (!same) throw refusal(`${item.path} changed meanwhile`);
    if (item.file) unlinkSync(item.path);
    else rmdirSync(item.path);
  }
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
/** A Claude Code transcript, and the directory of its subagents and tool results. */
const CLAUDE_SESSION = new RegExp(`^${UUID}\\.jsonl$`);
const CLAUDE_SIDECAR = new RegExp(`^${UUID}$`);

/**
 * Claude Code's project directory `dir` as a session of the live check:
 * `{ work, items, changed, bytes, count }` (`items` for `removeChecked`:
 * what is beside the transcripts first, the transcripts, the directory
 * last, so that one cut short still shows whose it is), or `{ reason }`
 * when it stays. Every transcript must record working directories that map
 * to one and the same run (`match`), whose demo repository's name is
 * `dir`'s; beside them only `memory/` and a `<uuid>/` of a transcript,
 * plain files and directories of `uid` all through.
 */
export function claudeSessionOf(dir, match, uid) {
  try {
    const stat = ownDir(dir, uid);
    const entries = readdirSync(dir);
    const transcripts = entries.filter((name) => CLAUDE_SESSION.test(name));
    if (!transcripts.length) return { reason: "no transcript in it tells its working directory" };
    const items = [];
    for (const name of entries) {
      if (CLAUDE_SESSION.test(name)) continue;
      const known = name === "memory" || (CLAUDE_SIDECAR.test(name) && transcripts.includes(`${name}.jsonl`));
      if (!known) return { reason: "it holds an entry Claude Code's sessions do not make" };
      const path = join(dir, name);
      const inner = ownDir(path, uid);
      items.push(...treeOf(path, uid), itemOf(path, inner));
    }
    let work = null;
    for (const name of transcripts) {
      const { text, stat: file } = readOwn(join(dir, name), uid);
      const cwds = recordedCwds(text, "claude");
      const owner = sessionWork(cwds, match);
      if (!owner) return { reason: "a transcript in it records no working directory, or another one" };
      if (work !== null && owner !== work) return { reason: "its transcripts belong to two runs" };
      if (![...cwds].every((cwd) => claudeProject(cwd) === basename(dir))) {
        return { reason: "its name is not its transcripts' working directory" };
      }
      work = owner;
      items.push(itemOf(join(dir, name), file));
    }
    items.push(itemOf(dir, stat));
    const files = items.filter(({ file }) => file);
    return {
      work,
      items,
      changed: Math.max(...items.map(({ mtimeMs }) => mtimeMs)),
      bytes: files.reduce((sum, { size }) => sum + size, 0),
      count: transcripts.length,
    };
  } catch (error) {
    return { reason: `not readable: ${error?.code === "EKEEP" ? error.message : (error?.code ?? error?.message ?? error)}` };
  }
}

/**
 * A Codex rollout as a session of the live check: null when its first line
 * records no run's demo repository (`match`): not the check's, not even a
 * candidate. Otherwise `{ work, items, changed, bytes, count }`, or
 * `{ work, reason }` when it stays: every `session_meta` and `turn_context`
 * of the whole file must record that same repository, and the file must be
 * the plain file of `uid` that was found (`found`: its lstat).
 */
export function codexSessionOf(path, found, match, uid) {
  let head;
  try {
    head = readOwn(path, uid, { limit: FIRST_LINE_BYTES, firstLine: true });
  } catch {
    return null;
  }
  let meta;
  try {
    meta = head.whole ? JSON.parse(head.text) : null;
  } catch {
    return null;
  }
  const work = meta?.type === "session_meta" ? (match(meta.payload?.cwd) ?? null) : null;
  if (!work) return null;
  try {
    const { text, stat } = readOwn(path, uid);
    if (stat.dev !== found.dev || stat.ino !== found.ino) return { work, reason: "replaced meanwhile" };
    if (sessionWork(recordedCwds(text, "codex"), match) !== work) {
      return { work, reason: "it records another working directory too" };
    }
    return { work, items: [itemOf(path, stat)], changed: stat.mtimeMs, bytes: stat.size, count: 1 };
  } catch (error) {
    return { work, reason: `not readable: ${error?.code === "EKEEP" ? error.message : (error?.code ?? error?.message ?? error)}` };
  }
}

/**
 * The rollouts in `<sessions>/YYYY/MM/DD/` as `{ path, stat }`, only through
 * directories of `uid` (no links), and only of the days `day(y, m, d)`
 * takes. A directory that cannot be read is skipped: what is in it stays.
 */
function rolloutsIn(sessions, uid, day) {
  const found = [];
  const below = (dir, pattern) => {
    try {
      return readdirSync(dir).filter((name) => pattern.test(name) && ownDirOrNull(join(dir, name), uid));
    } catch {
      return [];
    }
  };
  for (const y of below(sessions, /^\d{4}$/)) {
    for (const m of below(join(sessions, y), /^\d{2}$/)) {
      for (const d of below(join(sessions, y, m), /^\d{2}$/)) {
        if (!day(Number(y), Number(m), Number(d))) continue;
        const dir = join(sessions, y, m, d);
        let names = [];
        try {
          names = readdirSync(dir);
        } catch {}
        for (const name of names) {
          if (!/^rollout-.+\.jsonl$/.test(name)) continue;
          try {
            const stat = lstatSync(join(dir, name));
            if (stat.isFile() && stat.uid === uid) found.push({ path: join(dir, name), stat });
          } catch {}
        }
      }
    }
  }
  return found;
}

const ownDirOrNull = (path, uid) => {
  try {
    return ownDir(path, uid);
  } catch {
    return null;
  }
};

/**
 * The live check's sessions in the CLIs' directories: `{ found, kept,
 * problems }`. `found`: `{ provider, path, work, items, changed, bytes,
 * count }`; `kept`: `{ provider, path, work, reason }` of candidates that
 * did not pass; `problems`: what could not be looked at (a CLI's directory
 * that is a link, say). `claudeNames(name)`: which project directories to
 * look at; `day(y, m, d)`: which of Codex's days; `match`: a working
 * directory to its run's directory, or null.
 */
export function findSessions({ env = process.env, home = homedir(), uid, match, claudeNames, day }) {
  const result = { found: [], kept: [], problems: [] };
  const claude = claudeDir(env, home);
  const codex = codexHome(env, home);
  for (const [provider, dir] of [
    ["Claude Code", claude],
    ["Codex", codex],
  ]) {
    if (!isAbsolute(dir)) {
      result.problems.push(`${provider}: ${dir} is no absolute path`);
      continue;
    }
    const top = join(dir, provider === "Codex" ? "sessions" : "projects");
    try {
      ownDir(dir, uid);
      ownDir(top, uid);
    } catch (error) {
      if (error?.code !== "ENOENT") result.problems.push(`${provider}: ${error?.code === "EKEEP" ? error.message : (error?.code ?? error)}`);
      continue;
    }
    if (provider === "Claude Code") {
      let names = [];
      try {
        names = readdirSync(top).filter(claudeNames);
      } catch (error) {
        result.problems.push(`${provider}: ${top} not readable (${error?.code ?? error})`);
      }
      for (const name of names) {
        const path = join(top, name);
        const session = claudeSessionOf(path, match, uid);
        if (session.reason) result.kept.push({ provider, path, work: null, reason: session.reason });
        else result.found.push({ provider, path, ...session });
      }
    } else {
      for (const { path, stat } of rolloutsIn(top, uid, day)) {
        const session = codexSessionOf(path, stat, match, uid);
        if (!session) continue;
        if (session.reason) result.kept.push({ provider, path, ...session });
        else result.found.push({ provider, path, ...session });
      }
    }
  }
  return result;
}

/** "3 sessions of Claude Code and 1 of Codex (1.2 MB)": what a list of sessions is. */
export function describeSessions(sessions) {
  const count = (provider) => sessions.filter((item) => item.provider === provider).reduce((sum, item) => sum + item.count, 0);
  const bytes = sessions.reduce((sum, item) => sum + item.bytes, 0);
  const parts = [];
  if (count("Claude Code")) parts.push(`${count("Claude Code")} of Claude Code`);
  if (count("Codex")) parts.push(`${count("Codex")} of Codex`);
  return `${parts.join(" and ")} (${(bytes / 1e6).toFixed(1)} MB)`;
}

/** "2 its run's directory is still there, 1 changed 3 h ago": reasons by count. */
const reasons = (kept) => {
  const counts = new Map();
  for (const { reason } of kept) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return [...counts].map(([reason, n]) => `${n}: ${reason}`).join("; ");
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

/**
 * Removes `found` (as `findSessions` gives them) one by one, unless
 * `dryRun`; what fails stays and is listed in `kept`. Resolves the result
 * into `{ removed, kept }`.
 */
function removeAll(found, kept, dryRun) {
  const removed = [];
  for (const session of found) {
    if (dryRun) {
      removed.push(session);
      continue;
    }
    try {
      removeChecked(session.items);
      removed.push(session);
    } catch (error) {
      kept.push({ ...session, reason: `not removed: ${error?.code === "EKEEP" ? error.message : (error?.code ?? error?.message ?? error)}` });
    }
  }
  return removed;
}

const nobody = () => ({ removed: [], kept: [] });

/**
 * At the end of a run whose directory `work` is gone (its processes
 * stopped, nothing else used it): removes the sessions its agents left of
 * its demo repository (`demos`, `demoDirs` of `work` while it was there).
 * Codex's days from `since` (the run's start) on, a day of slack for the
 * time zone. `expect`: whether agents ran, so that finding none is worth a
 * line. Never throws; returns `{ removed, kept }`.
 */
export function removeRunSessions(
  work,
  demos,
  { env = process.env, home = homedir(), since = Date.now(), now = Date.now(), log = () => {}, dryRun = false, expect = false } = {},
) {
  try {
    const uid = process.getuid?.();
    if (uid === undefined) return nobody();
    if (present(work) !== false) {
      log(`the agent sessions of ${work} stay: the directory is still there`);
      return nobody();
    }
    const names = new Set(demos.map(claudeProject));
    const first = since - 2 * STALE_MS;
    const last = now + 2 * STALE_MS;
    const { found, kept, problems } = findSessions({
      env,
      home,
      uid,
      match: (cwd) => (demos.includes(cwd) ? work : null),
      claudeNames: (name) => names.has(name),
      day: (y, m, d) => Date.UTC(y, m - 1, d) >= first && Date.UTC(y, m - 1, d) <= last,
    });
    const removed = removeAll(found, kept, dryRun);
    if (removed.length) log(`${dryRun ? "would remove" : "removed"} the agent sessions of this run: ${describeSessions(removed)}`);
    else if (expect && !kept.length) log(`no agent sessions of this run found`);
    if (kept.length) log(`left ${kept.length} agent session(s) of this run: ${reasons(kept)}`);
    if (problems.length) log(`agent sessions not looked at: ${problems.join("; ")}`);
    return { removed, kept };
  } catch (error) {
    log(`the agent sessions of this run not cleaned up: ${error?.message ?? error}`);
    return nobody();
  }
}

/** A working directory as listed (`/proc/<pid>/cwd`), without the " (deleted)" of a removed one. */
const listedCwd = (cwd) => (typeof cwd === "string" && cwd.endsWith(" (deleted)") ? cwd.slice(0, -" (deleted)".length) : cwd);

/**
 * Before a run: removes the sessions that earlier runs' demo agents left
 * (`findSessions`), of demo repositories in the temp directories `roots`
 * (and their other names). One goes only when its run's directory is gone,
 * no process uses that directory (in an argument, as its working directory
 * even when removed, or by carrying its RUN_ENV mark), and the session is
 * unchanged for `staleMs`. When the processes cannot be listed, none goes.
 * Never throws; returns `{ removed, kept }`.
 */
export function sweepSessions({
  roots = tempRoots(),
  env = process.env,
  home = homedir(),
  now = Date.now(),
  staleMs = STALE_MS,
  processes = listProcesses,
  environ = environOf,
  log = () => {},
  dryRun = false,
} = {}) {
  try {
    const uid = process.getuid?.();
    if (uid === undefined) return nobody();
    const names = [...new Set(roots.flatMap((root) => [resolve(root), realOr(resolve(root))]))];
    const prefixes = names.map((root) => `${claudeProject(join(root, WORK_PREFIX))}`);
    const { found, kept, problems } = findSessions({
      env,
      home,
      uid,
      match: (cwd) => workOfDemo(cwd, names),
      claudeNames: (name) =>
        name.endsWith("-demo") &&
        prefixes.some((prefix) => name.startsWith(prefix) && /^[A-Za-z0-9]{6}$/.test(name.slice(prefix.length, -"-demo".length))),
      day: () => true,
    });
    let listed = null;
    if (found.length) {
      try {
        listed = processes();
      } catch {}
    }
    // Each process's working directory as it was, and the run it carries the mark of.
    const processesNow = listed?.map((item) => ({ ...item, cwd: listedCwd(item.cwd) }));
    const marks = new Map();
    for (const { pid } of processesNow ?? []) {
      const mark = environ(pid)?.find((entry) => entry.startsWith(`${RUN_ENV}=`));
      if (mark) marks.set(pid, mark.slice(RUN_ENV.length + 1));
    }
    const usersByWork = new Map();
    const usersOfWork = (work) => {
      if (!usersByWork.has(work)) {
        const users = usersOf(processesNow, work);
        for (const [pid, marked] of marks) if (marked === work && !users.includes(pid)) users.push(pid);
        usersByWork.set(work, users);
      }
      return usersByWork.get(work);
    };
    const going = [];
    for (const session of found) {
      const { work } = session;
      const there = present(work);
      let reason = null;
      if (there === true) reason = "its run's directory is still there";
      else if (there === null) reason = "whether its run's directory is still there cannot be told";
      else if (!processesNow) reason = "the processes that might use its run's directory cannot be listed";
      else if (usersOfWork(work).length) reason = `its run's directory is in use by pid ${usersOfWork(work).join(", ")}`;
      else if (!(now - session.changed >= staleMs)) reason = `changed less than ${ago(staleMs)} ago`;
      if (reason) kept.push({ ...session, reason });
      else going.push(session);
    }
    const removed = removeAll(going, kept, dryRun);
    if (removed.length) log(`${dryRun ? "would remove" : "removed"} the agent sessions of earlier runs: ${describeSessions(removed)}`);
    if (kept.length) log(`left ${kept.length} agent session(s) of earlier runs: ${reasons(kept)}`);
    if (problems.length) log(`agent sessions not looked at: ${problems.join("; ")}`);
    return { removed, kept };
  } catch (error) {
    log(`no sweep of earlier runs' agent sessions: ${error?.message ?? error}`);
    return nobody();
  }
}

/** `bb-app-<version>` in the cache, as `findBbApp` installs it. */
const APP_DIR = /^bb-app-(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]+)?)$/;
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

/** The size of what is below `dir`, links not followed. */
function sizeOf(dir) {
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) bytes += sizeOf(path);
    else bytes += lstatSync(path).size;
  }
  return bytes;
}

/**
 * Removes the bb-app caches `bb-app-<version>` in `cache` that no checkout
 * uses any more. One stays when its version is in `keep` (the versions of
 * meta.json in the worktrees and the one this run checks), a path of
 * `keepPaths` (--bb-app) is in it, a process uses it, it was used or
 * changed in the last `staleMs` (`findBbApp` marks it used), or it holds
 * what npm does not put there. `keep` null (the worktrees cannot be
 * listed): all stay. Everything else in `cache` stays. Never throws;
 * returns `{ removed: [{ path, version, bytes }], kept: [{ path, version,
 * reason }] }`.
 */
export function pruneBbApps({
  cache = appCache(),
  keep,
  keepPaths = [],
  now = Date.now(),
  staleMs = STALE_MS,
  processes = listProcesses,
  log = () => {},
  dryRun = false,
} = {}) {
  const result = { removed: [], kept: [] };
  try {
    const uid = process.getuid?.();
    if (uid === undefined) return result;
    try {
      ownDir(cache, uid);
    } catch (error) {
      if (error?.code !== "ENOENT") log(`bb-app caches not looked at: ${error?.code === "EKEEP" ? error.message : (error?.code ?? error)}`);
      return result;
    }
    const candidates = [];
    for (const name of readdirSync(cache)) {
      const version = APP_DIR.exec(name)?.[1];
      if (!version || keep?.has(version)) continue;
      const path = join(cache, name);
      if (ownDirOrNull(path, uid)) candidates.push({ path, version });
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
    for (const { path, version } of candidates) {
      let reason = null;
      try {
        const entries = readdirSync(path, { withFileTypes: true });
        const shaped = entries.every((entry) => {
          const kind = APP_ENTRIES[entry.name];
          return kind === "dir" ? entry.isDirectory() : kind === "file" ? entry.isFile() : false;
        });
        const changed = lastChange(path, 1);
        const names = [...new Set([path, realOr(path)])];
        const users = listed ? usersOf(listed.map((item) => ({ ...item, cwd: listedCwd(item.cwd) })), path, names) : null;
        if (!shaped) reason = "it holds what npm does not put there";
        else if (keepPaths.some((kept) => names.some((name) => kept === name || kept.startsWith(`${name}/`)))) {
          reason = "this run uses it";
        }
        else if (!(now - changed >= staleMs)) reason = `used or changed ${ago(now - changed)} ago`;
        else if (!users) reason = "the processes that might use it cannot be listed";
        else if (users.length) reason = `in use by pid ${users.join(", ")}`;
        if (!reason) {
          const bytes = sizeOf(path);
          if (!dryRun) {
            // Still the same directory, untouched since it was looked at.
            if (lastChange(path, 1) !== changed) throw refusal(`${path} changed meanwhile`);
            rmSync(path, { recursive: true, maxRetries: 3, retryDelay: 200 });
          }
          result.removed.push({ path, version, bytes });
          log(`${dryRun ? "would remove" : "removed"} the bb-app cache of bb ${version} (${(bytes / 1e6).toFixed(0)} MB): no worktree checks it, nothing used it for a day`);
          continue;
        }
      } catch (error) {
        reason = `not removed: ${error?.code === "EKEEP" ? error.message : (error?.code ?? error?.message ?? error)}`;
      }
      result.kept.push({ path, version, reason });
    }
    const left = result.kept.filter(({ reason }) => reason.startsWith("not removed") || reason.includes("cannot"));
    if (left.length) log(`left ${left.length} bb-app cache(s): ${left.map(({ version, reason }) => `${version} (${reason})`).join(", ")}`);
    return result;
  } catch (error) {
    log(`bb-app caches not cleaned up: ${error?.message ?? error}`);
    return result;
  }
}
