/**
 * What the live check leaves outside the repository, and how it goes away
 * (#200).
 *
 * A bare-host run of tools/livecheck.mjs makes a temp directory
 * `bb-livecheck-XXXXXX` for the throwaway bb (its data, its log, the demo
 * repository of the agent threads: some 60 MB) and removes it at the end of
 * the run, also after a failure or a signal, unless --keep. A run that is
 * killed (SIGKILL, out of memory) cannot, so every run first sweeps the
 * leftovers of earlier ones (`sweep`). The image build of
 * `npm run livecheck:docker` and of the smoke does the same for its scratch
 * directory, `livecheck-docker-XXXXXX`; nothing else of a container run stays
 * on the host but its report and the image.
 *
 * A leftover goes only when all of these hold (`keepReason`):
 * - it is a directory of this user, not a link, named as mkdtemp names it;
 * - nothing in it changed for a day (the directory, its entries and theirs);
 * - no process uses it: none has it in its arguments (bb gets its data
 *   directory as --data-dir, bb's workers paths inside it) or works inside
 *   it. Where the processes cannot be listed, nothing goes;
 * - the run that made it is gone (the pids in its MARKER) and nothing
 *   answers at the address of its bb (the MARKER's `base`), so a bb kept
 *   with --keep, or the one --base pointed at, keeps its directory.
 */
import { execFileSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { LIVE_PORT } from "./livecheck-report.mjs";

/** The temp directory of a bare-host run. */
export const WORK_PREFIX = "bb-livecheck-";
/** The scratch directory of an image build (tools/livecheck-docker.mjs). */
export const BUILD_PREFIX = "livecheck-docker-";
/** The file in a run's directory that says which run made it. */
export const MARKER = "livecheck.json";
/** How long a leftover stays untouched before it may go: a day. */
export const STALE_MS = 24 * 60 * 60 * 1000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Whether `name` is one mkdtemp(prefix) gives: the prefix and six letters or digits. */
export const madeBy = (prefix, name) =>
  name.startsWith(prefix) && /^[A-Za-z0-9]{6}$/.test(name.slice(prefix.length));

/**
 * Where those directories are: this process's temp directory, and /tmp,
 * where a run with another TMPDIR (a command sandbox's) left its own.
 */
export function tempRoots(tmp = tmpdir(), platform = process.platform) {
  return [...new Set([tmp, ...(platform === "win32" ? [] : ["/tmp"])])];
}

/** "3 min", "5 h", "2 days": how long ago, for the log. */
export function ago(ms) {
  if (!(ms >= 0)) return "0 min";
  const hours = ms / 3600000;
  if (hours < 1) return `${Math.round(ms / 60000)} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${Math.round(hours / 24)} days`;
}

const NAME_CHAR = /[A-Za-z0-9._-]/;

/**
 * Whether `text` names `dir` or a path inside it: not a longer name that
 * starts with it (`/tmp/bb-livecheck-abc123x`), nor a path that ends with it
 * (`/home/me/tmp/bb-livecheck-abc123`).
 */
export function mentions(text, dir) {
  for (let at = text.indexOf(dir); at !== -1; at = text.indexOf(dir, at + 1)) {
    const before = text[at - 1];
    const next = text[at + dir.length];
    if ((before === undefined || !NAME_CHAR.test(before)) && (next === undefined || !NAME_CHAR.test(next))) return true;
  }
  return false;
}

/** Whether `path` is `dir` or inside it. */
const inside = (path, dir) => path === dir || path.startsWith(`${dir}/`);

/**
 * The pids of `processes` (as `listProcesses` gives them) that use `dir`
 * (or one of its other names, `aliases`): in an argument or as their working
 * directory.
 */
export function usersOf(processes, dir, aliases = []) {
  const names = [...new Set([dir, ...aliases])];
  return processes
    .filter(
      ({ args, cwd }) =>
        names.some((name) => args.some((arg) => mentions(arg, name)) || (cwd ? inside(cwd, name) : false)),
    )
    .map(({ pid }) => pid);
}

/** `ps -o pid= -o args=` as processes, each with its command line as one argument. */
export function parsePs(output) {
  const processes = [];
  for (const line of output.split("\n")) {
    const match = /^\s*(\d+)\s+(.*)$/.exec(line);
    if (match) processes.push({ pid: Number(match[1]), args: [match[2]], cwd: null });
  }
  return processes;
}

/**
 * Every process but this one, as `{ pid, args, cwd }`: from /proc on Linux
 * (`cwd` where it can be read), from `ps` elsewhere (no `cwd`). Null when
 * neither can list them.
 */
export function listProcesses({ proc = "/proc" } = {}) {
  let names = [];
  try {
    names = readdirSync(proc).filter((name) => /^\d+$/.test(name));
  } catch {}
  if (names.length) {
    const processes = [];
    for (const name of names) {
      const pid = Number(name);
      if (pid === process.pid) continue;
      let args;
      try {
        args = readFileSync(join(proc, name, "cmdline"), "utf8").split("\0").filter(Boolean);
      } catch {
        continue; // gone meanwhile
      }
      let cwd = null;
      try {
        cwd = readlinkSync(join(proc, name, "cwd"));
      } catch {}
      processes.push({ pid, args, cwd });
    }
    return processes;
  }
  try {
    const output = execFileSync("ps", ["-A", "-ww", "-o", "pid=", "-o", "args="], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return parsePs(output).filter(({ pid }) => pid !== process.pid);
  } catch {
    return null;
  }
}

/** Whether a process with this pid exists (one of another user counts too). */
export function alive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

/**
 * Writes the MARKER of a run's directory: `pid` (the run), `bbPid` (its
 * throwaway bb), `base` (the address of the bb its demo project belongs to).
 * False when it cannot be written: the directory then stays by its age and
 * its processes only, which is no reason to stop the run.
 */
export function writeMarker(dir, marker) {
  try {
    writeFileSync(join(dir, MARKER), `${JSON.stringify(marker)}\n`);
    return true;
  } catch {
    return false;
  }
}

/** The MARKER of a directory; null when there is none or it is not an object. */
export function readMarker(dir) {
  try {
    const marker = JSON.parse(readFileSync(join(dir, MARKER), "utf8"));
    return marker && typeof marker === "object" && !Array.isArray(marker) ? marker : null;
  } catch {
    return null;
  }
}

/**
 * The latest change in `dir` (ms): its own, its entries' and theirs, `depth`
 * levels down. Links are not followed.
 */
export function lastChange(dir, depth = 2) {
  let newest = lstatSync(dir).mtimeMs;
  if (depth <= 0) return newest;
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {}
  for (const entry of entries) {
    const path = join(dir, entry.name);
    try {
      newest = Math.max(newest, entry.isDirectory() ? lastChange(path, depth - 1) : lstatSync(path).mtimeMs);
    } catch {}
  }
  return newest;
}

/**
 * Why a leftover stays, or null when it goes. `changed`: its latest change
 * (ms); `users`: the pids that use it (null: the processes could not be
 * listed); `runs`: the pids of its MARKER that are still alive; `answers`:
 * whether the address of its bb answers.
 */
export function keepReason({ changed, users, runs = [], answers = false }, { now = Date.now(), staleMs = STALE_MS } = {}) {
  const age = now - changed;
  if (!(age >= staleMs)) return `changed ${ago(age)} ago`;
  if (!Array.isArray(users)) return "the processes that might use it cannot be listed";
  if (users.length) return `in use by pid ${users.join(", ")}`;
  if (runs.length) return `its run is still alive (pid ${runs.join(", ")})`;
  if (answers) return "its bb still answers";
  return null;
}

/**
 * Whether something answers HTTP at `base`. The bb you work in is never
 * asked: its address counts as answering, so what names it stays.
 */
export async function answers(base) {
  let url;
  try {
    url = new URL(base);
  } catch {
    return false;
  }
  const port = Number(url.port || (url.protocol === "https:" ? 443 : 80));
  if (port === LIVE_PORT || port === LIVE_PORT + 1) return true;
  try {
    await fetch(url.origin, { signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}

/** The other name of `dir` when it is reached through a link (macOS's /var → /private/var). */
function aliasesOf(dir) {
  try {
    const real = realpathSync(dir);
    return real === dir ? [] : [real];
  } catch {
    return [];
  }
}

/** Removes a directory and everything in it; retries while a process still writes into it. */
export function removeDir(dir) {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

/**
 * Removes the leftovers of earlier runs: the directories `<prefix>XXXXXX` in
 * `roots` that `keepReason` lets go. Never throws. Returns
 * `{ removed: [path], kept: [{ path, reason }] }`; `kept` lists only those
 * old enough to go that stayed.
 */
export async function sweep({
  prefix,
  roots = tempRoots(),
  now = Date.now(),
  staleMs = STALE_MS,
  log = () => {},
  processes = listProcesses,
  probe = answers,
} = {}) {
  const result = { removed: [], kept: [] };
  const uid = process.getuid?.();
  const stale = [];
  for (const root of roots) {
    let entries;
    try {
      entries = readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || !madeBy(prefix, entry.name)) continue;
      const path = join(root, entry.name);
      try {
        const stat = lstatSync(path);
        if (!stat.isDirectory() || (uid !== undefined && stat.uid !== uid)) continue;
        const changed = lastChange(path);
        if (now - changed >= staleMs) stale.push({ path, changed });
      } catch {}
    }
  }
  if (!stale.length) return result;
  let listed = null;
  try {
    listed = processes();
  } catch {}
  for (const { path, changed } of stale) {
    try {
      const marker = readMarker(path);
      const facts = {
        changed,
        users: listed ? usersOf(listed, path, aliasesOf(path)) : null,
        runs: [marker?.pid, marker?.bbPid].filter(alive),
      };
      if (!keepReason(facts, { now, staleMs }) && typeof marker?.base === "string") {
        facts.answers = await probe(marker.base);
      }
      const reason = keepReason(facts, { now, staleMs });
      if (reason) {
        result.kept.push({ path, reason });
        log(`left ${path} of an earlier run: ${reason}`);
        continue;
      }
      removeDir(path);
      result.removed.push(path);
      log(`removed ${path}, a leftover of an earlier run (unchanged for ${ago(now - changed)})`);
    } catch (error) {
      const reason = `not removed: ${error?.code ?? error?.message ?? error}`;
      result.kept.push({ path, reason });
      log(`left ${path} of an earlier run: ${reason}`);
    }
  }
  return result;
}

/**
 * Stops what still uses this run's own directory once its bb is stopped:
 * bb's workers run in sessions of their own, so stopping bb's process group
 * misses them. SIGTERM, then SIGKILL. Resolves with the pids that still use
 * it, null when the processes cannot be listed.
 */
export async function stopUsers(dir, { log = () => {}, wait = 5000, processes = listProcesses } = {}) {
  const aliases = aliasesOf(dir);
  const users = () => {
    const listed = processes();
    return listed ? usersOf(listed, dir, aliases) : null;
  };
  let pids = users();
  if (!pids?.length) return pids;
  log(`stopping ${pids.length} process(es) of this run that still use ${dir}: pid ${pids.join(", ")}`);
  for (const signal of ["SIGTERM", "SIGKILL"]) {
    for (const pid of pids) {
      try {
        process.kill(pid, signal);
      } catch {}
    }
    for (let waited = 0; waited < wait && pids?.length; waited += 250) {
      await sleep(250);
      pids = users();
    }
    if (!pids?.length) break;
  }
  return pids;
}
