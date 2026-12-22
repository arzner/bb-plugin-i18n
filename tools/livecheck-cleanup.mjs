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
 * A leftover goes only when all of these hold (`keepReason`, checked again
 * right before it goes):
 * - it is a directory of this user, not a link, named as mkdtemp names it,
 *   and made by the live check: its MARKER says so, or (a run from before
 *   the marker) it has the shape the check gives it (`madeByCheck`);
 * - nothing in it changed for a day (the directory, its entries and theirs);
 * - no process uses it: none names it or a path inside it in its arguments
 *   (bb gets its data directory as --data-dir, bb's workers paths inside
 *   it) or works inside it. Where the processes cannot be listed, or a
 *   marker or a time cannot be read, nothing goes;
 * - the run that made it is gone (the pids in its MARKER) and nothing
 *   answers at the address of its bb (the MARKER's `base`), so a bb kept
 *   with --keep, or the one --base pointed at, keeps its directory.
 *
 * At the end of a run only this run's own processes are stopped (`stopRun`):
 * those of its bb's process tree, as it was before the bb stopped, and those
 * whose environment carries RUN_ENV with this run's directory. Another
 * process in the directory (an editor, a shell) is never signalled; the
 * directory then stays for a later sweep.
 */
import { execFileSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";

import { LIVE_PORT } from "./livecheck-report.mjs";

/** The temp directory of a bare-host run. */
export const WORK_PREFIX = "bb-livecheck-";
/** The scratch directory of an image build (tools/livecheck-docker.mjs). */
export const BUILD_PREFIX = "livecheck-docker-";
/** The file in a run's directory that says which run made it. */
export const MARKER = "livecheck.json";
/** What a MARKER names as its maker: a file of that name made by anything else is no marker. */
export const TOOL = "bb-plugin-i18n live check";
/** Set in the throwaway bb's environment to its run's directory: its processes inherit it. */
export const RUN_ENV = "LIVECHECK_RUN";
/** How long a leftover stays untouched before it may go: a day. */
export const STALE_MS = 24 * 60 * 60 * 1000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Errors that only say the thing is gone (a process that ended, a file removed meanwhile). */
const gone = (error) => error?.code === "ENOENT" || error?.code === "ESRCH";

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

/** An argument for a shell command the log prints: quoted unless it is plain. */
export const shellQuote = (arg) => (/^[\w@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'`);

/** What may stand before and after a path inside a longer text (a command line, an option). */
const BEFORE = /[\s"'=:,;([{<|&]/;
const AFTER = /[/\s"',:;=)\]}>|&]/;

/**
 * Whether `text` names `dir` or a path inside it somewhere in it: not a
 * longer name that starts with it (`/tmp/bb-livecheck-abc123x`, `…+old`),
 * nor a path that ends with it (`/home/me/tmp/bb-livecheck-abc123`).
 */
export function mentions(text, dir) {
  for (let at = text.indexOf(dir); at !== -1; at = text.indexOf(dir, at + 1)) {
    const before = text[at - 1];
    const next = text[at + dir.length];
    if ((before === undefined || BEFORE.test(before)) && (next === undefined || AFTER.test(next))) return true;
  }
  return false;
}

/** Whether `path` is `dir` or inside it. */
const inside = (path, dir) => path === dir || path.startsWith(`${dir}/`);

/**
 * The paths an argument may name, normalized (`/./`, `..`): the argument
 * and what follows its first "=" (`--data-dir=…`), relative ones resolved
 * against the process's working directory `cwd` (none: only absolute ones).
 */
export function pathsIn(arg, cwd) {
  const parts = [arg];
  const equals = arg.indexOf("=");
  if (equals !== -1) parts.push(arg.slice(equals + 1));
  return parts
    .filter(Boolean)
    .map((part) => (isAbsolute(part) ? resolve(part) : cwd ? resolve(cwd, part) : null))
    .filter(Boolean);
}

/**
 * The pids of `processes` (as `listProcesses` gives them) that use `dir`
 * (or one of its other names, `aliases`): in an argument, or as their
 * working directory.
 */
export function usersOf(processes, dir, aliases = []) {
  const names = [...new Set([dir, ...aliases])];
  const uses = ({ args, cwd }) =>
    names.some(
      (name) =>
        (cwd ? inside(cwd, name) : false) ||
        args.some((arg) => mentions(arg, name) || pathsIn(arg, cwd).some((path) => inside(path, name))),
    );
  return processes.filter(uses).map(({ pid }) => pid);
}

/** `ps -o pid= -o ppid= -o pgid= -o args=` as processes, each command line as one argument. */
export function parsePs(output) {
  const processes = [];
  for (const line of output.split("\n")) {
    const match = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(line);
    if (match) {
      const [, pid, ppid, pgrp, args] = match;
      processes.push({ pid: Number(pid), ppid: Number(ppid), pgrp: Number(pgrp), start: null, args: [args], cwd: null });
    }
  }
  return processes;
}

/**
 * The fields of /proc/<pid>/stat this needs: parent, process group, start
 * time (clock ticks after boot: with the pid, which process it is) and
 * state. The command name in it may hold spaces and parentheses.
 */
export function parseStat(text) {
  const fields = text.slice(text.lastIndexOf(")") + 2).split(" ");
  return { state: fields[0], ppid: Number(fields[1]), pgrp: Number(fields[2]), start: fields[19] ?? null };
}

/** /proc/<pid>/stat of a process; null when it is gone or a zombie. */
export function procStat(pid, proc = "/proc") {
  try {
    const stat = parseStat(readFileSync(join(proc, String(pid), "stat"), "utf8"));
    return stat.state === "Z" ? null : stat;
  } catch {
    return null;
  }
}

/**
 * Every process but this one, as `{ pid, ppid, pgrp, start, args, cwd }`:
 * from /proc on Linux (`cwd` where it can be read), from `ps` elsewhere (no
 * `start` or `cwd`). Zombies are left out. Null when neither can list them.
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
      const stat = procStat(pid, proc);
      if (!stat) continue;
      let args = [];
      try {
        args = readFileSync(join(proc, name, "cmdline"), "utf8").split("\0").filter(Boolean);
      } catch (error) {
        if (gone(error)) continue;
      }
      let cwd = null;
      try {
        cwd = readlinkSync(join(proc, name, "cwd"));
      } catch {}
      processes.push({ pid, ppid: stat.ppid, pgrp: stat.pgrp, start: stat.start, args, cwd });
    }
    return processes;
  }
  try {
    const output = execFileSync("ps", ["-A", "-ww", "-o", "pid=", "-o", "ppid=", "-o", "pgid=", "-o", "args="], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return parsePs(output).filter(({ pid }) => pid !== process.pid);
  } catch {
    return null;
  }
}

/** The environment a process started with (Linux); null when it cannot be read. */
export function environOf(pid, proc = "/proc") {
  try {
    return readFileSync(join(proc, String(pid), "environ"), "utf8").split("\0");
  } catch {
    return null;
  }
}

/** Which process this is: its pid and start time, so a reused pid is another one. */
export const identity = ({ pid, start }) => `${pid}:${start ?? ""}`;

/**
 * The process tree of a bb started as group leader `leader`: its group and
 * every descendant of a member (bb's workers run in sessions of their own,
 * but stay children of its daemon), as identities.
 */
export function familyOf(processes, leader) {
  const children = new Map();
  for (const item of processes) {
    if (!children.has(item.ppid)) children.set(item.ppid, []);
    children.get(item.ppid).push(item);
  }
  const family = new Set();
  const queue = processes.filter(({ pid, pgrp }) => pid === leader || pgrp === leader);
  while (queue.length) {
    const item = queue.shift();
    const key = identity(item);
    if (family.has(key)) continue;
    family.add(key);
    queue.push(...(children.get(item.pid) ?? []));
  }
  return family;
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

/** Whether any process is left in the process group `pgid`, its leader gone or not. */
export function groupAlive(pgid) {
  if (!Number.isInteger(pgid) || pgid <= 1) return false;
  try {
    process.kill(-pgid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

/**
 * Writes the MARKER of a run's directory: `pid` (the run), `bbPid` (its
 * throwaway bb), `base` (the address of the bb its demo project belongs to),
 * with TOOL as its maker. False when it cannot be written.
 */
export function writeMarker(dir, marker) {
  try {
    writeFileSync(join(dir, MARKER), `${JSON.stringify({ tool: TOOL, ...marker })}\n`);
    return true;
  } catch {
    return false;
  }
}

/**
 * The MARKER of a directory; null when there is none, or what is there is
 * not one of TOOL's. Throws when it is there but cannot be read: then the
 * directory stays.
 */
export function readMarker(dir) {
  let text;
  try {
    text = readFileSync(join(dir, MARKER), "utf8");
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
  try {
    const marker = JSON.parse(text);
    return marker && typeof marker === "object" && !Array.isArray(marker) && marker.tool === TOOL ? marker : null;
  } catch {
    return null;
  }
}

const isDir = (path) => {
  try {
    return lstatSync(path).isDirectory();
  } catch (error) {
    if (gone(error)) return false;
    throw error;
  }
};
const isFile = (path) => {
  try {
    return lstatSync(path).isFile();
  } catch (error) {
    if (gone(error)) return false;
    throw error;
  }
};

/**
 * Whether a directory without a MARKER has the shape the live check gives
 * its own, so that a run from before the marker can go: a throwaway bb's
 * (`bb.log` and `data/`), the demo repository of a --base run (`demo/` with
 * its `.git`, and at most `outside/`), or an image build's scratch (nothing,
 * or its `image-id`). Anything else of that name is someone else's.
 */
export function madeByCheck(dir, prefix) {
  const entries = readdirSync(dir).filter((name) => name !== MARKER);
  if (prefix === WORK_PREFIX) {
    if (isFile(join(dir, "bb.log")) && isDir(join(dir, "data"))) return true;
    return (
      entries.includes("demo") &&
      entries.every((name) => name === "demo" || name === "outside") &&
      isDir(join(dir, "demo", ".git"))
    );
  }
  if (prefix === BUILD_PREFIX) return entries.every((name) => name === "image-id");
  return false;
}

/**
 * The latest change in `dir` (ms): its own, its entries' and theirs, `depth`
 * levels down. Links are not followed. Throws when something in it cannot
 * be read (only what was removed meanwhile is skipped).
 */
export function lastChange(dir, depth = 2) {
  let newest = lstatSync(dir).mtimeMs;
  if (depth <= 0) return newest;
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (!gone(error)) throw error;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    try {
      newest = Math.max(newest, entry.isDirectory() ? lastChange(path, depth - 1) : lstatSync(path).mtimeMs);
    } catch (error) {
      if (!gone(error)) throw error;
    }
  }
  return newest;
}

/**
 * Why a leftover stays, or null when it goes. `changed`: its latest change
 * (ms); `users`: the pids that use it (null: the processes could not be
 * listed); `runs`: the pids of its MARKER that are still alive; `answers`:
 * whether the address of its bb answers; `ours`: whether the live check made
 * it (false: someone else's directory of that name).
 */
export function keepReason(
  { changed, users, runs = [], answers = false, ours = true },
  { now = Date.now(), staleMs = STALE_MS } = {},
) {
  if (!ours) return "not made by the live check";
  const age = now - changed;
  if (!(age >= staleMs)) return `changed ${ago(age)} ago`;
  if (!Array.isArray(users)) return "the processes that might use it cannot be listed";
  if (users.length) return `in use by pid ${users.join(", ")}`;
  if (runs.length) return `its run is still alive (pid ${runs.join(", ")})`;
  if (answers) return "its bb still answers";
  return null;
}

/**
 * Whether something answers HTTP at `base` (any response, a redirect too:
 * it is never followed). Only http and https are asked; the bb you work in
 * never is: its address counts as answering, so what names it stays.
 */
export async function answers(base) {
  let url;
  try {
    url = new URL(base);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const port = Number(url.port || (url.protocol === "https:" ? 443 : 80));
  if (port === LIVE_PORT || port === LIVE_PORT + 1) return true;
  try {
    await fetch(url.origin, { redirect: "manual", signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}

/** The other name of `dir` when it is reached through a link (macOS's /var → /private/var). */
function realOf(dir) {
  try {
    return realpathSync(dir);
  } catch {
    return dir;
  }
}

/** Removes a directory and everything in it; retries while a process still writes into it. */
export function removeDir(dir) {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

/**
 * The directories `<prefix>XXXXXX` of this user in `roots` that changed
 * last at least `staleMs` ago, once each (a root reached through a link and
 * /tmp may be the same): `{ path, aliases, dev, ino, changed }`.
 */
function staleCandidates({ prefix, roots, now, staleMs, result, log }) {
  const uid = process.getuid?.();
  const found = new Map();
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
        const key = `${stat.dev}:${stat.ino}`;
        if (found.has(key)) {
          found.get(key).aliases.push(path);
          continue;
        }
        const changed = lastChange(path);
        found.set(key, { path, aliases: [realOf(path)], dev: stat.dev, ino: stat.ino, changed, stale: now - changed >= staleMs });
      } catch (error) {
        result.kept.push({ path, reason: `not readable: ${error?.code ?? error?.message ?? error}` });
        log(`left ${path} of an earlier run: not readable (${error?.code ?? error})`);
      }
    }
  }
  return [...found.values()].filter(({ stale }) => stale);
}

/**
 * Removes the leftovers of earlier runs: the directories `<prefix>XXXXXX` in
 * `roots` that `keepReason` lets go. Each is checked again right before it
 * goes (the same directory, still unchanged, still unused: a probe of its
 * bb's address may take a while). Never throws. Returns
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
  // `now` as it moves on during the sweep (a probe takes up to 2 s).
  const started = Date.now();
  const current = () => now + (Date.now() - started);
  const keep = (path, reason) => {
    result.kept.push({ path, reason });
    log(`left ${path} of an earlier run: ${reason}`);
  };
  for (const candidate of staleCandidates({ prefix, roots, now, staleMs, result, log })) {
    const { path, aliases } = candidate;
    try {
      const marker = readMarker(path);
      const facts = { changed: candidate.changed, users: [], ours: Boolean(marker) || madeByCheck(path, prefix) };
      facts.runs = [marker?.pid, marker?.bbPid].filter(alive);
      if (!keepReason(facts, { now, staleMs }) && typeof marker?.base === "string") {
        facts.answers = await probe(marker.base);
      }
      let reason = keepReason(facts, { now, staleMs });
      if (!reason) {
        // Right before it goes: the same directory, unchanged, and nothing uses it now.
        const stat = lstatSync(path);
        if (!stat.isDirectory() || stat.dev !== candidate.dev || stat.ino !== candidate.ino) {
          reason = "replaced meanwhile";
        } else {
          let listed = null;
          try {
            listed = processes();
          } catch {}
          reason = keepReason(
            {
              ...facts,
              changed: lastChange(path),
              users: listed ? usersOf(listed, path, aliases) : null,
              runs: [marker?.pid, marker?.bbPid].filter(alive),
            },
            { now: current(), staleMs },
          );
        }
      }
      if (reason) {
        keep(path, reason);
        continue;
      }
      removeDir(path);
      result.removed.push(path);
      log(`removed ${path}, a leftover of an earlier run (unchanged for ${ago(now - candidate.changed)})`);
    } catch (error) {
      keep(path, `not removed: ${error?.code ?? error?.message ?? error}`);
    }
  }
  return result;
}

/**
 * Stops what is left of this run once its bb was asked to stop: the
 * processes of `family` (its bb's tree before it stopped, `familyOf`) and
 * those whose environment names this run (RUN_ENV=`dir`). SIGTERM, then
 * SIGKILL, each only to the very process found (its start time). Resolves
 * with `{ left, foreign }`: the pids of this run still alive, and those of
 * other processes that use `dir` (never signalled); null when the
 * processes cannot be listed.
 */
export async function stopRun(
  dir,
  { family = new Set(), log = () => {}, wait = 5000, processes = listProcesses, environ = environOf, stat = procStat } = {},
) {
  const listed = processes();
  if (!listed) return null;
  const mark = `${RUN_ENV}=${dir}`;
  const ours = listed.filter((item) => family.has(identity(item)) || Boolean(environ(item.pid)?.includes(mark)));
  const own = new Set(ours.map(({ pid }) => pid));
  const foreign = usersOf(
    listed.filter(({ pid }) => !own.has(pid)),
    dir,
    [realOf(dir)],
  );
  const same = (item) => {
    if (item.start === null) return alive(item.pid);
    return stat(item.pid)?.start === item.start;
  };
  let left = ours.filter(same);
  if (left.length) log(`stopping ${left.length} process(es) of this run still running: pid ${left.map(({ pid }) => pid).join(", ")}`);
  for (const signal of ["SIGTERM", "SIGKILL"]) {
    if (!left.length) break;
    for (const item of left) {
      try {
        process.kill(item.pid, signal);
      } catch {}
    }
    for (let waited = 0; waited < wait && left.length; waited += 250) {
      await sleep(250);
      left = left.filter(same);
    }
  }
  return { left: left.map(({ pid }) => pid), foreign };
}
