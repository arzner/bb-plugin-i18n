/**
 * The live check's lock files, and how it tells whether a process still
 * runs (#341, #487).
 *
 * A lock is a file made exclusively (`wx`: never through a link, never
 * over anything there) that names its holder: this tool (TOOL), its host,
 * its pid with the pid's start time, and a token. `withFileLock` waits for
 * it until a deadline, checks that deadline at the start of every turn
 * after the first and waits at the end of every turn: it never spins. It
 * takes a lock over only from a holder of this tool on this host whose
 * process is gone (pid and start time; where /proc does not show this
 * process either, whether the pid exists), under a second lock file of the
 * same kind (`<lock>.takeover`) and only while the lock is still that
 * holder's. Anything else at the lock's path (a link, a directory, another
 * file, a holder that cannot be told, a takeover file left behind) is
 * never removed and keeps the lock held: the wait ends with an error that
 * names it. A lock file, the takeover's too, is removed only by its holder
 * or by the takeover of a gone holder, each after reading its token there.
 *
 * Used for the bb-app caches (`withAppLock` in tools/livecheck-home.mjs)
 * and the toolchains (`withLock` in tools/livecheck-toolchain.mjs).
 *
 * Node's built-in modules only: the Docker image runs the toolchain script
 * before the plugin's dependencies are installed.
 */
import { randomBytes } from "node:crypto";
import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { join } from "node:path";

/** What the live check's own files (markers, locks) name as their maker. */
export const TOOL = "bb-plugin-i18n live check";

/** Errors that only say the thing is gone (a process that ended, a file removed meanwhile). */
const gone = (error) => error?.code === "ENOENT" || error?.code === "ESRCH";

/**
 * The fields of /proc/<pid>/stat this needs: parent, process group, start
 * time (clock ticks after boot: with the pid, which process it is) and
 * state. The command name in it may hold spaces and parentheses.
 */
export function parseStat(text) {
  const fields = text.slice(text.lastIndexOf(")") + 2).split(" ");
  return { state: fields[0], ppid: Number(fields[1]), pgrp: Number(fields[2]), start: fields[19] ?? null };
}

/**
 * /proc/<pid>/stat of a process; null when it is gone or a zombie. Throws
 * when it is there but cannot be read: whether it runs is then unknown.
 */
export function procStat(pid, proc = "/proc") {
  let text;
  try {
    text = readFileSync(join(proc, String(pid), "stat"), "utf8");
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
  const stat = parseStat(text);
  return stat.state === "Z" ? null : stat;
}

/** The start time of a process (/proc), so that a reused pid is told apart; null when unknown. */
export function startOf(pid, proc = "/proc") {
  try {
    return procStat(pid, proc)?.start ?? null;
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
 * Whether the process `pid` still runs: not a zombie, and (when `start` is
 * known) not another process with its pid. Where /proc cannot tell (not
 * Linux, or a /proc that does not show this process either: not mounted,
 * or another pid namespace's), whether the pid exists; where it cannot be
 * read, it counts as running.
 */
export function runs(pid, start = null, { proc = "/proc", platform = process.platform } = {}) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  if (platform !== "linux") return alive(pid);
  let stat;
  try {
    stat = procStat(pid, proc);
  } catch {
    return true;
  }
  if (!stat && !shown(pid, proc) && !shown(process.pid, proc)) return alive(pid);
  return Boolean(stat) && (start === null || start === undefined || stat.start === String(start));
}

/** Whether /proc has an entry of `pid` (a zombie's too). */
function shown(pid, proc) {
  try {
    lstatSync(join(proc, String(pid)));
    return true;
  } catch {
    return false;
  }
}

/** A holder is at most this long. */
const HOLDER_BYTES = 4096;
/** A token as `tryLock` writes it. */
const TOKEN = /^[0-9a-f]{16}$/;

/**
 * The holder a lock file names: `{ tool, host, pid, start, token }`, null
 * when the path is no plain file of this user (a link is not followed), or
 * its text names no holder of this tool as `tryLock` writes one (a start
 * time of digits or null, a token of 16 hex digits, a host name or none:
 * the locks of 0.12.137 have none).
 */
export function holderOf(path) {
  let fd;
  try {
    fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  } catch {
    return null;
  }
  try {
    const stat = fstatSync(fd);
    const uid = process.getuid?.();
    if (!stat.isFile() || (uid !== undefined && stat.uid !== uid) || stat.size > HOLDER_BYTES) return null;
    const holder = JSON.parse(readFileSync(fd, "utf8"));
    const told =
      holder?.tool === TOOL &&
      Number.isInteger(holder.pid) &&
      holder.pid > 0 &&
      (holder.start === null || (typeof holder.start === "string" && /^\d+$/.test(holder.start))) &&
      (holder.host === undefined || (typeof holder.host === "string" && holder.host !== "")) &&
      typeof holder.token === "string" &&
      TOKEN.test(holder.token);
    return told ? holder : null;
  } catch {
    return null;
  } finally {
    closeSync(fd);
  }
}

/** What is at `path`, for a message: null when nothing is. */
function kindOf(path) {
  let stat;
  try {
    stat = lstatSync(path);
  } catch {
    return null;
  }
  if (stat.isSymbolicLink()) return "a link";
  if (stat.isDirectory()) return "a directory";
  if (stat.isFile()) return "a file";
  return "something else";
}

/** Takes the lock file `lock` if nothing is there: its token, or null. */
export function tryLock(lock) {
  const token = randomBytes(8).toString("hex");
  const holder = { tool: TOOL, host: hostname(), pid: process.pid, start: startOf(process.pid), token };
  try {
    writeFileSync(lock, `${JSON.stringify(holder)}\n`, { flag: "wx", mode: 0o600 });
    return token;
  } catch (error) {
    if (error?.code === "EEXIST") return null;
    throw error;
  }
}

/**
 * Lets the lock `lock` go, if it is still the one of `token`. (Between the
 * check and the unlink only a process that removes the lock it read could
 * put another there: no holder of this check does, but its own.)
 */
export function unlock(lock, token) {
  if (holderOf(lock)?.token === token) unlinkSync(lock);
}

/** Whether `holder`'s process is gone: one of another host is never taken for gone. */
const goneHolder = (holder, running) =>
  (holder.host === undefined || holder.host === hostname()) && !running(holder.pid, holder.start ?? null);

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Why `lock` is held, for the error at the deadline. */
function heldBy(lock, takeover, running, failed) {
  const holder = holderOf(lock);
  if (holder && goneHolder(holder, running)) {
    if (kindOf(takeover)) {
      return `${takeover} is there (a takeover of ${lock} that did not finish): it stays; remove both by hand once no run of the live check runs`;
    }
    if (failed?.token === holder.token) {
      return `the run that held ${lock} (pid ${holder.pid}) is gone, but its lock could not be taken over (${failed.reason})`;
    }
  }
  if (holder) return `another run holds ${lock} (pid ${holder.pid}${holder.host && holder.host !== hostname() ? ` on ${holder.host}` : ""})`;
  const kind = kindOf(lock);
  if (!kind) return `${lock} was not free before the deadline`;
  return `${lock} is ${kind}, not a lock of the live check: it stays; remove it by hand once nothing uses it`;
}

/**
 * Takes over `lock` from `holder`, whose process is gone, under the lock
 * `takeover`: true when the stale lock was removed. `failed(reason)` hears
 * why the one found stale (`holder`) could not be removed.
 */
function takeOver(lock, takeover, holder, failed) {
  const mine = tryLock(takeover);
  if (!mine) return false;
  try {
    // Still the one found stale: then it goes.
    if (holderOf(lock)?.token !== holder.token) return false;
    unlinkSync(lock);
    return true;
  } catch (error) {
    failed(error?.code ?? error?.message ?? String(error));
    return false;
  } finally {
    try {
      unlock(takeover, mine);
    } catch {}
  }
}

/**
 * Runs `action` holding the lock file `lock` (see above). Waits until
 * `deadline` (ms since the epoch), then throws an error with code EHELD
 * that says what holds it; the lock is tried once even at the deadline,
 * and a stale one taken over once. Every turn checks the deadline first
 * and waits (`wait`, 500 ms) at its end: none comes round without either.
 * `runs`: whether a holder's process runs (pid, start); `wait`: how a turn
 * waits (ms), which may throw to call the wait off.
 */
export async function withFileLock(lock, deadline, action, { runs: running = runs, wait = pause } = {}) {
  const takeover = `${lock}.takeover`;
  let failed = null;
  const held = () => Object.assign(new Error(heldBy(lock, takeover, running, failed)), { code: "EHELD" });
  let token = null;
  for (let turn = 0; ; turn += 1) {
    if (turn > 0 && Date.now() >= deadline) throw held();
    token = tryLock(lock);
    if (token) break;
    const holder = holderOf(lock);
    if (holder && goneHolder(holder, running) && takeOver(lock, takeover, holder, (reason) => (failed = { token: holder.token, reason }))) {
      token = tryLock(lock);
      if (token) break;
    }
    if (Date.now() >= deadline) throw held();
    await wait(500);
  }
  try {
    return await action();
  } finally {
    unlock(lock, token);
  }
}
