/**
 * What the live check leaves in the home directory, and how it goes away
 * (#341): the sessions of its demo agent threads and the bb-app caches of
 * bb versions no checkout uses any more. Next to tools/livecheck-cleanup.mjs
 * (#200), which removes the run's own directory in the temp directory; its
 * rules are the bar here. Unreadable, unknown or ambiguous always means
 * keep.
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
 * Whose a session is, only the run knows, and only at its end. Before it
 * stops its bb, the run reads the events of each of its agent threads
 * (`threadSessions`): bb names the thread's provider session there
 * (`thread/identity`, `providerThreadId`: the transcript's or rollout's
 * uuid), and every turn someone asked for. A thread counts only when the
 * one turn in it is the run's own (`bb thread create --prompt`): one that a
 * person or anything else continued in bb, even during the run, does not.
 * The run then seals its MANIFEST (`sealRun`) right away,
 * `<XDG_CACHE_HOME, else ~/.cache>/bb-plugin-i18n/sessions/bb-livecheck-XXXXXX-<run>.json`:
 * where Claude Code's and Codex's sessions were, and for each session file
 * of those threads its path, size, mtime, device and inode, as they are
 * then. A session no manifest names is never touched: not one a person or
 * another agent started in a demo repository, not one of a run that was
 * killed (it seals nothing), nor one of a run from before the manifest.
 *
 * A sealed file goes only when all of these hold (`fileReason`), and only
 * while it is still the very file that was read (`removeFile`: moved aside
 * atomically, compared, then unlinked, or put back):
 * - it is exactly as sealed: nothing wrote to it after the run's check;
 * - it is where its CLI keeps that session, under the directory the run
 *   recorded, every directory on the way this user's and no link
 *   (`plainPath`, `ownDir`), itself a plain file of this user, read with
 *   O_NOFOLLOW, every line a JSON object;
 * - it holds that one session and nothing else (`claudeTranscriptReason`,
 *   `codexRolloutReason`): every working directory it records is the run's
 *   demo repository, every session id its own, and one prompt only (a
 *   Claude Code transcript also from one entry point: `claude --resume` by
 *   hand adds another; a Codex rollout has one `session_meta` and one turn);
 * - (Claude Code) no directory of the session is beside it (subagents, tool
 *   results: demo sessions have none).
 * A project directory goes only when nothing but an empty `memory/` is left
 * in it; a manifest once none of its files is left. The CLIs' shared files
 * stay as they are and keep entries of a removed session: Claude Code's
 * `session-env/<uuid>/` and `file-history/<uuid>/` (a few bytes each),
 * Codex's `session_index.jsonl`, its databases (`state_5.sqlite` has a row
 * per thread with the rollout's path) and its emptied day directories.
 *
 * When:
 * - at the end of a run, once its directory is gone (its processes
 *   stopped, nothing else used it): the files of its manifest
 *   (`removeRunSessions`). Not with --keep, nor while the directory stays;
 * - before a run, those of earlier runs' manifests (`sweepSessions`) once
 *   that run is gone (its pid and start time), its directory is gone by
 *   each of its names, nothing uses it (no process names it, works in it,
 *   or carries its RUN_ENV mark), and the manifest is unchanged for a day.
 *
 * The bb-app caches (`pruneBbApps`): `findBbApp` installs each bb version
 * into `<XDG_CACHE_HOME, else ~/.cache>/bb-plugin-i18n/bb-app-<version>`
 * and marks it as used, under a lock of its version (`withAppLock`, a file
 * of its own: one whose holder still runs, or that is not the check's, is
 * never taken over). A cache goes, under the same lock, moved aside first
 * and checked again there, only when it is an install of bb-app at its
 * version (its package.json says so, and the directory holds nothing npm
 * does not put there, all of this user's), its version is in no worktree's
 * dict/source/meta.json and is not the one this run checks, --bb-app is
 * not in it, no process uses it (also through a link), and nothing in it
 * was used or changed in the last day. When the worktrees cannot be
 * listed, all stay; `toolchain-*` and everything else in the cache always
 * do.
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
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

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
  startOf,
  tempRoots,
  usersOf,
} from "./livecheck-cleanup.mjs";

/** Claude Code's settings and sessions (CLAUDE_CONFIG_DIR moves them). */
export const claudeDir = (env = process.env, home = homedir()) => env.CLAUDE_CONFIG_DIR || join(home, ".claude");
/** Codex's (CODEX_HOME moves them). */
export const codexHome = (env = process.env, home = homedir()) => env.CODEX_HOME || join(home, ".codex");
/** The live check's cache: bb-app per version, bb's plugin build toolchain, the manifests. */
export const appCache = (env = process.env, home = homedir()) =>
  join(env.XDG_CACHE_HOME || join(home, ".cache"), "bb-plugin-i18n");
/** Where the runs' manifests are. */
export const manifestDir = (env = process.env, home = homedir()) => join(appCache(env, home), "sessions");

/** A bb version as the check takes one (tools/livecheck-docker.mjs too): never a path. */
export const BB_VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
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

/** The most of a session file that is read: a demo session's is some 200 KB. */
const SESSION_BYTES = 64 * 1024 * 1024;
/** The most a manifest or a package.json may hold. */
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

/**
 * Whether a Claude Code transcript entry is a prompt: a user's message that
 * is no tool's result, no note of the CLI (`isMeta`), and not the CLI's
 * "[Request interrupted by user…]" when a tool call is cancelled (a denied
 * approval).
 */
function isPrompt(entry) {
  if (entry.type !== "user" || entry.isMeta || entry.interruptedByCancel) return false;
  const content = entry.message?.content;
  if (typeof content === "string") return true;
  if (!Array.isArray(content)) return true;
  return content.some((part) => part?.type !== "tool_result");
}

/**
 * Why the Claude Code transcript `text` is not one of session `id` in the
 * demo repository `demo` alone, or null when it is: each entry with a
 * `cwd` records `demo` and at least one does; each with a `sessionId`
 * records `id` and at least one does; one prompt; all entries that say how
 * the CLI was started or which prompt they answer say the same.
 */
export function claudeTranscriptReason(text, id, demo) {
  const entries = entriesOf(text);
  if (!entries) return "a line is no JSON object";
  const cwds = new Set();
  const ids = new Set();
  const entrypoints = new Set();
  const promptIds = new Set();
  let prompts = 0;
  for (const entry of entries) {
    if (Object.hasOwn(entry, "cwd")) cwds.add(entry.cwd);
    if (Object.hasOwn(entry, "sessionId")) ids.add(entry.sessionId);
    if (Object.hasOwn(entry, "entrypoint")) entrypoints.add(entry.entrypoint);
    if (Object.hasOwn(entry, "promptId")) promptIds.add(entry.promptId);
    if (isPrompt(entry)) prompts += 1;
  }
  if (!cwds.size) return "it records no working directory";
  if (cwds.size > 1 || !cwds.has(demo)) return "it records another working directory";
  if (ids.size !== 1 || !ids.has(id)) return "it records another session, or none";
  if (entrypoints.size > 1) return "it was continued from another entry point";
  if (!prompts) return "it holds no prompt";
  if (prompts > 1 || promptIds.size > 1) return "it holds more than the run's prompt";
  return null;
}

/**
 * Why the Codex rollout `text` is not one of session `id` in a demo
 * repository of `demos` alone, or null when it is: its first line is its
 * one `session_meta`, of `id` and of no parent (no subagent, no fork); it
 * has one turn (`turn_context`); both record the same working directory,
 * one of `demos`.
 */
export function codexRolloutReason(text, id, demos) {
  const entries = entriesOf(text);
  if (!entries) return "a line is no JSON object";
  const metas = entries.filter((entry) => entry.type === "session_meta");
  const turns = entries.filter((entry) => entry.type === "turn_context");
  if (entries[0]?.type !== "session_meta" || metas.length !== 1 || metas[0].payload?.id !== id) {
    return "it is no rollout of its session alone";
  }
  const { parent_thread_id: parent, forked_from_id: forked } = metas[0].payload;
  if ((parent !== undefined && parent !== null) || (forked !== undefined && forked !== null)) {
    return "it is a subagent's or a fork";
  }
  if (turns.length !== 1) return "it holds more than the run's turn";
  const cwds = new Set([...metas, ...turns].map((entry) => entry.payload?.cwd));
  if (cwds.size !== 1 || !demos.includes([...cwds][0])) return "it records another working directory";
  return null;
}

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** A rollout as Codex names one: its time and its session. */
const ROLLOUT_NAME = /^rollout-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jsonl$/;

/**
 * What bb's events of the thread `thread` tell about it: `ids`, the
 * provider sessions its `thread/identity` events name, and `turns`, how
 * many of its events ask for a turn or bring in someone's input. Events of
 * another thread, or without one, count for neither.
 */
export function threadSessions(events, thread) {
  const ids = new Set();
  let turns = 0;
  for (const event of Array.isArray(events) ? events : []) {
    if (!event || typeof event !== "object" || event.threadId !== thread) continue;
    const id = event.data?.providerThreadId;
    if (event.type === "thread/identity" && typeof id === "string" && SESSION_ID.test(id)) ids.add(id);
    if (event.type === "client/turn/requested" || Array.isArray(event.data?.input)) turns += 1;
  }
  return { ids, turns };
}

const PROVIDERS = ["claude", "codex"];
const MANIFEST_NAME = new RegExp(`^${WORK_PREFIX}[A-Za-z0-9]{6}-[0-9a-f]{16}\\.json$`);

/** A run's manifest in `dir`: named for the run's directory and the run. */
export const manifestPath = (dir, manifest) => join(dir, `${basename(manifest.work)}-${manifest.run}.json`);

const plain = (path) => typeof path === "string" && isAbsolute(path) && resolve(path) === path;
const isoTime = (text) => typeof text === "string" && Number.isFinite(Date.parse(text));
/** Whether `path` is inside `root` (both plain). */
const inside = (path, root) => {
  const rel = relative(root, path);
  return Boolean(rel) && !rel.startsWith("..") && !isAbsolute(rel);
};

/**
 * Whether a sealed file's path is where its CLI keeps that session: a
 * Claude Code transcript `<projects>/<a demo repository's name>/<id>.jsonl`,
 * a Codex rollout `<sessions>/YYYY/MM/DD/rollout-<time>-<id>.jsonl`.
 */
function placed(file, manifest) {
  const root = manifest.roots?.[file.provider];
  if (!plain(root) || !plain(file.path) || !inside(file.path, root)) return false;
  const parts = relative(root, file.path).split(sep);
  if (file.provider === "claude") {
    return parts.length === 2 && manifest.demos.some((demo) => claudeProject(demo) === parts[0]) && parts[1] === `${file.id}.jsonl`;
  }
  return (
    parts.length === 4 &&
    /^\d{4}$/.test(parts[0]) &&
    /^\d{2}$/.test(parts[1]) &&
    /^\d{2}$/.test(parts[2]) &&
    ROLLOUT_NAME.exec(parts[3])?.[1] === file.id
  );
}

/**
 * Whether `manifest` is a sealed manifest of a run of the live check, of
 * the name `name` when given: its maker TOOL; a run's id; `work` a run's
 * directory in one of the temp directories `roots` (by either name),
 * spelled plainly; `demos` its demo repository by each of its names, the
 * first `<work>/demo`; the run's pid, start time and the time it started;
 * `roots` where Claude Code's and Codex's sessions were; `sealed` its time
 * and each file with its session, a path where that CLI keeps it, its
 * size, mtime, device and inode.
 */
export function validManifest(manifest, name, roots = tempRoots()) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest) || manifest.tool !== TOOL) return false;
  const { run, work, demos, pid, pidStart, started, sealed } = manifest;
  if (typeof run !== "string" || !/^[0-9a-f]{16}$/.test(run)) return false;
  if (!plain(work) || !madeBy(WORK_PREFIX, basename(work))) return false;
  const temps = new Set(roots.flatMap((root) => [resolve(root), realOr(resolve(root))]));
  if (!temps.has(dirname(work))) return false;
  if (name !== undefined && name !== `${basename(work)}-${run}.json`) return false;
  if (!Array.isArray(demos) || demos[0] !== join(work, "demo")) return false;
  const demoOf = (demo) => plain(demo) && basename(demo) === "demo" && basename(dirname(demo)) === basename(work) && temps.has(dirname(dirname(demo)));
  if (!demos.every(demoOf)) return false;
  if (!Number.isInteger(pid) || pid <= 0 || !(pidStart === null || typeof pidStart === "string")) return false;
  if (!isoTime(started) || !sealed || !isoTime(sealed.at) || Date.parse(sealed.at) < Date.parse(started)) return false;
  const providerRoots = manifest.roots;
  if (!providerRoots || typeof providerRoots !== "object") return false;
  if (!PROVIDERS.every((provider) => providerRoots[provider] === null || plain(providerRoots[provider]))) return false;
  if (!Array.isArray(sealed.files)) return false;
  const paths = new Set();
  for (const file of sealed.files) {
    if (!file || !PROVIDERS.includes(file.provider) || !SESSION_ID.test(file.id ?? "")) return false;
    if (!["size", "mtimeMs", "dev", "ino"].every((key) => Number.isFinite(file[key]))) return false;
    if (!placed(file, manifest) || paths.has(file.path)) return false;
    paths.add(file.path);
  }
  return true;
}

/** Whether a directory or file may be written by others than its owner: a manifest there proves nothing. */
const shared = (stat) => (stat.mode & 0o022) !== 0;

/**
 * Writes a sealed manifest into `dir` (made, without a link on its way, of
 * this user, written by no one else): to a file beside it first, then
 * linked into place, never over another. Returns its path; throws when it
 * cannot.
 */
export function writeManifest(dir, manifest, roots) {
  if (!validManifest(manifest, undefined, roots)) throw refusal("no valid manifest");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const root = plainPath(dir);
  const uid = process.getuid?.();
  if (shared(ownDir(root, uid))) throw refusal(`${root} may be written by others`);
  const path = manifestPath(root, manifest);
  const staged = `${path}.${process.pid}.${randomBytes(4).toString("hex")}`;
  writeFileSync(staged, `${JSON.stringify(manifest)}\n`, { mode: 0o600, flag: "wx" });
  try {
    linkSync(staged, path);
  } finally {
    unlinkSync(staged);
  }
  return path;
}

/**
 * The manifest at `path`: `{ manifest, stat }`; null when there is none;
 * false when what is there is no sealed manifest of the live check (a
 * link, a large file, one others may write, another file).
 */
export function readManifest(path, uid, roots) {
  let read;
  try {
    read = readOwn(path, uid, { limit: SMALL_BYTES });
  } catch (error) {
    return error?.code === "ENOENT" ? null : false;
  }
  if (shared(read.stat)) return false;
  let manifest;
  try {
    manifest = JSON.parse(read.text);
  } catch {
    return false;
  }
  return validManifest(manifest, basename(path), roots) ? { manifest, stat: read.stat } : false;
}

/** Where the CLIs keep their sessions now, each reached without a link (null: none, or not usable). */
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
 * The session files of `sessions` (`{ provider, id }`) in the CLIs'
 * directories `roots`, each `{ provider, id, path, stat }`: Claude Code's
 * `<id>.jsonl` in the project directory of a name of the demo repository,
 * Codex's rollouts named for the session in the days from `from` to `to`
 * (ms; two days either way, as Codex names a day by local time). Only
 * plain files of `uid`, through directories of `uid`; a session with more
 * than one file stays out (`problems`).
 */
function findFiles(sessions, demos, roots, { uid, from, to, problems }) {
  const found = new Map();
  const add = (provider, id, path) => {
    try {
      const stat = lstatSync(path);
      if (!stat.isFile() || stat.uid !== uid) {
        problems.push(`${path} is no plain file of this user`);
        return;
      }
      const key = `${provider} ${id}`;
      found.set(key, [...(found.get(key) ?? []), { provider, id, path, stat }]);
    } catch (error) {
      if (error?.code !== "ENOENT") problems.push(`${path}: ${why(error)}`);
    }
  };
  const dirsIn = (dir, pattern) => {
    let names = [];
    try {
      names = readdirSync(dir);
    } catch (error) {
      if (error?.code !== "ENOENT") problems.push(`${dir}: ${why(error)}`);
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
  for (const [key, list] of found) {
    if (list.length === 1) files.push(list[0]);
    else problems.push(`${list.length} files of the session ${key.split(" ")[1]}`);
  }
  return files;
}

/**
 * Why the sealed file `file` of `manifest` stays, or null when it may go,
 * with the stat of what was read (`{ reason, stat }`): see the module's
 * header.
 */
export function fileReason(file, manifest, uid) {
  const root = manifest.roots[file.provider];
  try {
    if (plainPath(root) !== root) return { reason: "its CLI's directory is not where it was" };
    ownDir(root, uid);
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
  if (!["size", "mtimeMs", "dev", "ino"].every((key) => file[key] === stat[key])) {
    return { reason: "changed after its run's check" };
  }
  if (file.provider === "claude") {
    if (present(join(dirname(file.path), file.id)) !== false) return { reason: "a directory of the session is beside it" };
    const demo = manifest.demos.find((name) => claudeProject(name) === basename(dirname(file.path)));
    return { reason: claudeTranscriptReason(text, file.id, demo), stat };
  }
  return { reason: codexRolloutReason(text, file.id, manifest.demos), stat };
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

/** "3 of Claude Code and 1 of Codex (1.2 MB)": what a list of session files is. */
export function describeSessions(files) {
  const count = (provider) => files.filter((file) => file.provider === provider).length;
  const bytes = files.reduce((sum, file) => sum + (file.size ?? file.stat?.size ?? 0), 0);
  const parts = [];
  if (count("claude")) parts.push(`${count("claude")} of Claude Code`);
  if (count("codex")) parts.push(`${count("codex")} of Codex`);
  return `${parts.join(" and ")} (${(bytes / 1e6).toFixed(1)} MB)`;
}

/** "2: changed after its run's check; 1: …": reasons by count. */
const reasons = (kept) => {
  const counts = new Map();
  for (const { reason } of kept) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return [...counts].map(([reason, n]) => `${n}: ${reason}`).join("; ");
};

/**
 * At the end of a run, before its bb stops: seals the run's manifest.
 * `run`: `{ work, demos, pid, pidStart, started }`; `threads`: each agent
 * thread's `{ provider, ids, turns }` (`threadSessions`), or `{ provider,
 * error }` when its events could not be read. Only the sessions of a
 * thread with the one turn the run asked for count, and of those only the
 * files that hold that session alone (`fileReason`, as they are now).
 * Returns `{ manifest, path, sealed, left }` (`manifest` null when nothing
 * was sealed); logs what stays and why. Never throws.
 */
export function sealRun(run, threads, options = {}) {
  const { env = process.env, now = Date.now(), log = () => {}, roots: temps = tempRoots() } = options;
  const result = { manifest: null, path: null, sealed: [], left: [] };
  try {
    const uid = process.getuid?.();
    if (uid === undefined) return result;
    const home = options.home ?? homedir();
    const sessions = [];
    for (const thread of threads) {
      if (thread.error) result.left.push({ reason: `its thread's events could not be read (${thread.error})` });
      else if (thread.turns !== 1) result.left.push({ reason: `its thread had ${thread.turns} turns, not the run's one` });
      else if (!thread.ids.size) result.left.push({ reason: "bb named no session of its thread" });
      else for (const id of thread.ids) sessions.push({ provider: thread.provider, id });
    }
    const problems = [];
    const roots = cliRoots(env, home, uid, problems);
    const files = findFiles(sessions, run.demos, roots, { uid, from: Date.parse(run.started) || now, to: now, problems });
    const manifest = {
      tool: TOOL,
      run: randomBytes(8).toString("hex"),
      work: run.work,
      demos: run.demos,
      pid: run.pid,
      pidStart: run.pidStart ?? null,
      started: run.started,
      roots,
      sealed: { at: new Date(now).toISOString(), files: [] },
    };
    for (const found of files) {
      const file = { provider: found.provider, id: found.id, path: found.path, ...pick(found.stat) };
      const { reason } = fileReason(file, manifest, uid);
      if (reason) result.left.push({ reason });
      else manifest.sealed.files.push(file);
    }
    const missing = sessions.length - files.length;
    if (missing > 0) result.left.push(...Array.from({ length: missing }, () => ({ reason: "not found where its CLI keeps it" })));
    if (problems.length) log(`agent sessions not looked at: ${[...new Set(problems)].join("; ")}`);
    if (result.left.length) log(`left ${result.left.length} agent session(s) of this run: ${reasons(result.left)}`);
    if (!manifest.sealed.files.length) return result;
    result.path = writeManifest(manifestDir(env, home), manifest, temps);
    result.manifest = manifest;
    result.sealed = manifest.sealed.files;
    return result;
  } catch (error) {
    log(`the agent sessions of this run not sealed, they stay: ${why(error)}`);
    return { manifest: null, path: null, sealed: [], left: result.left };
  }
}

const pick = ({ size, mtimeMs, dev, ino }) => ({ size, mtimeMs, dev, ino });

/**
 * Removes the sealed files of one manifest that may go (`fileReason`),
 * unless `dryRun`, and the manifest at `path` (as `stat` says it was read)
 * once none of its files is left. Returns `{ removed, kept, problems }`.
 */
function removeSealed(manifest, path, stat, { uid, dryRun }) {
  const removed = [];
  const kept = [];
  const problems = [];
  let left = 0;
  for (const file of manifest.sealed.files) {
    const there = present(file.path);
    if (there === false) continue;
    left += 1;
    if (there === null) {
      kept.push({ ...file, reason: "whether it is there cannot be told" });
      continue;
    }
    const { reason, stat: read } = fileReason(file, manifest, uid);
    if (reason) {
      kept.push({ ...file, reason });
      continue;
    }
    if (dryRun) {
      removed.push(file);
      continue;
    }
    try {
      removeFile(file.path, read);
      removed.push(file);
      left -= 1;
    } catch (error) {
      kept.push({ ...file, reason: `not removed: ${why(error)}` });
    }
  }
  if (!dryRun) {
    for (const project of new Set(removed.filter(({ provider }) => provider === "claude").map((file) => dirname(file.path)))) {
      tidyProject(project, uid);
    }
    if (!left) {
      try {
        removeFile(path, stat);
      } catch (error) {
        problems.push(`the manifest ${basename(path)} not removed: ${why(error)}`);
      }
    }
  }
  return { removed, kept, problems };
}

const nobody = () => ({ removed: [], kept: [] });

/**
 * At the end of a run whose directory is gone (its processes stopped,
 * nothing else used it): removes the files its manifest `sealed` (from
 * `sealRun`, at `path`) names, and then the manifest. Never throws;
 * returns `{ removed, kept }`.
 */
export function removeRunSessions(sealed, { log = () => {}, dryRun = false, roots = tempRoots() } = {}) {
  try {
    const uid = process.getuid?.();
    if (uid === undefined || !sealed?.path) return nobody();
    const read = readManifest(sealed.path, uid, roots);
    if (!read || read.manifest.run !== sealed.manifest?.run) {
      log("the agent sessions of this run stay: its manifest is not the one it sealed");
      return nobody();
    }
    const { manifest, stat } = read;
    if (manifest.demos.map(dirname).some((work) => present(work) !== false)) {
      log(`the agent sessions of ${manifest.work} stay: the directory is still there`);
      return nobody();
    }
    const { removed, kept, problems } = removeSealed(manifest, sealed.path, stat, { uid, dryRun });
    if (removed.length) log(`${dryRun ? "would remove" : "removed"} the agent sessions of this run: ${describeSessions(removed)}`);
    if (kept.length) log(`left ${kept.length} agent session(s) of this run: ${reasons(kept)}`);
    if (problems.length) log(problems.join("; "));
    return { removed, kept };
  } catch (error) {
    log(`the agent sessions of this run not cleaned up: ${why(error)}`);
    return nobody();
  }
}

/** A working directory as listed (`/proc/<pid>/cwd`), without the " (deleted)" of a removed one. */
const listedCwd = (cwd) => (typeof cwd === "string" && cwd.endsWith(" (deleted)") ? cwd.slice(0, -" (deleted)".length) : cwd);

/**
 * Before a run: removes the files that earlier runs' manifests seal, once
 * that run is gone (its pid with its start time), its directory is gone by
 * each of its names, no process uses it (in an argument, as its working
 * directory, removed or not, or by carrying its RUN_ENV mark), and the
 * manifest is unchanged for `staleMs`. When the processes cannot be
 * listed, none goes. A session no manifest names is never looked at. Never
 * throws; returns `{ removed, kept, waiting }`.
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
      roots = tempRoots(),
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
      const read = readManifest(path, uid, roots);
      if (!read) {
        if (read === false) problems.push(`${name} is no manifest of the live check`);
        continue;
      }
      const { manifest, stat } = read;
      const aliases = manifest.demos.map(dirname);
      const there = aliases.map(present);
      const reason = runs(manifest.pid, manifest.pidStart)
        ? "its run is still alive"
        : there.includes(true)
          ? "its run's directory is still there"
          : there.includes(null)
            ? "whether its run's directory is still there cannot be told"
            : !(now - stat.mtimeMs >= staleMs)
              ? `its run ended less than ${ago(staleMs)} ago`
              : null;
      if (reason) waiting.push({ reason });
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
        waiting.push({ reason: "the processes that might use its run's directory cannot be listed" });
        continue;
      }
      const users = usersOf(processesNow, aliases[0], aliases.slice(1));
      for (const [pid, marked] of marks) if (aliases.includes(marked) && !users.includes(pid)) users.push(pid);
      if (users.length) {
        waiting.push({ reason: `its run's directory is in use by pid ${users.join(", ")}` });
        continue;
      }
      const result = removeSealed(manifest, path, stat, { uid, dryRun });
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
const APP_DIR = new RegExp(`^bb-app-(${BB_VERSION.source.slice(1, -1)})$`);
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

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** The holder a lock file of `withAppLock` names; null when it names none this check wrote. */
function holderOf(path, uid) {
  try {
    const { text } = readOwn(path, uid, { limit: 4096 });
    const holder = JSON.parse(text);
    return holder?.tool === TOOL && Number.isInteger(holder.pid) && holder.pid > 0 && typeof holder.token === "string" ? holder : null;
  } catch {
    return null;
  }
}

/**
 * Runs `action` under the lock of `bb-app-<version>` in `root`: the file
 * `.bb-app-<version>.lock`, made exclusively, naming its holder. Waits
 * until `deadline` (ms since the epoch) while another holds it, then
 * throws (EHELD). A lock is taken over only when it names a holder of this
 * check whose process is gone (its pid with its start time), under a
 * second lock file, and only while it is still that one; anything else
 * there (a link, a directory, another file, a holder that cannot be told)
 * is never touched, and keeps the lock held.
 */
export async function withAppLock(root, version, deadline, action, { runs = runsNow } = {}) {
  if (typeof version !== "string" || !BB_VERSION.test(version)) throw refusal(`invalid bb version: ${version}`);
  const uid = process.getuid?.();
  const lock = join(root, `.bb-app-${version}.lock`);
  const takeover = `${lock}.takeover`;
  const token = randomBytes(8).toString("hex");
  const mine = `${JSON.stringify({ tool: TOOL, pid: process.pid, start: startOf(process.pid), token })}\n`;
  for (;;) {
    try {
      writeFileSync(lock, mine, { flag: "wx", mode: 0o600 });
      break;
    } catch (error) {
      if (error?.code !== "EEXIST") throw error;
    }
    const holder = holderOf(lock, uid);
    if (holder && !runs(holder.pid, holder.start ?? null)) {
      let taking = false;
      try {
        writeFileSync(takeover, mine, { flag: "wx", mode: 0o600 });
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
    if (holderOf(lock, uid)?.token === token) unlinkSync(lock);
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
  if (!listed) return { reason: "the processes that might use it cannot be listed" };
  const users = usersOf(listed, all[0], all.slice(1));
  if (users.length) return { reason: `in use by pid ${users.join(", ")}` };
  return { reason: null, bytes };
}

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
 * Removes the bb-app caches `bb-app-<version>` in `cache` that no checkout
 * uses any more (`appReason`): `keep` the versions of meta.json in the
 * worktrees and the one this run checks (null: unknown, all stay);
 * `keepPaths` what this run uses (--bb-app, by each name). Each under the
 * lock of its version (`withAppLock`; one another run holds stays), moved
 * aside and checked again there before it goes; with `dryRun` no lock is
 * taken and nothing moves. Never throws; returns `{ removed: [{ path,
 * version, bytes }], kept: [{ path, version, reason }] }`.
 */
export async function pruneBbApps(options = {}) {
  const result = { removed: [], kept: [] };
  const { log = () => {} } = options;
  try {
    const { keep, keepPaths = [], now = Date.now(), staleMs = STALE_MS, processes = listProcesses, dryRun = false, runs = runsNow } = options;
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
      log(`kept the bb-app caches: the worktrees of this repository cannot be listed, so which bb versions they check is unknown`);
      return result;
    }
    let listed = null;
    try {
      listed = processes();
    } catch {}
    if (listed) listed = withRealArgs(listed);
    const protect = [...new Set(keepPaths.flatMap((path) => [resolve(path), realOr(resolve(path))]))];
    const check = (path, version, names) => appReason(path, version, { uid, now, staleMs, listed, protect, names });
    for (const { name, path, version } of candidates) {
      let reason = null;
      let bytes = 0;
      let retired = null;
      try {
        if (dryRun) {
          ({ reason, bytes = 0 } = check(path, version));
        } else {
          // No wait: a lock another run holds means it is in use.
          await withAppLock(
            root,
            version,
            Date.now(),
            async () => {
              ({ reason, bytes = 0 } = check(path, version));
              if (reason) return;
              const aside = join(root, `.${name}.removing-${randomBytes(4).toString("hex")}`);
              renameSync(path, aside);
              // Once more where it is now: nothing changed it in between.
              const again = check(aside, version, [path, aside]);
              if (again.reason) {
                try {
                  renameSync(aside, path);
                } catch {}
                reason = `not removed: ${again.reason}`;
                return;
              }
              retired = aside;
            },
            { runs },
          );
        }
      } catch (error) {
        reason = error?.code === "EHELD" ? "another run holds its lock" : `not removed: ${why(error)}`;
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
 * Marks the cache `bb-app-<version>` that `path` (a bb-app package given
 * with --bb-app) is in as used, under its lock: a later run keeps it for a
 * day. False when `path` is not in the cache, or it cannot. Never throws.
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
