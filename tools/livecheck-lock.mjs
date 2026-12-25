/**
 * The live check's lock files, and how it tells whether a process still
 * runs (#341, #487).
 *
 * A lock is a file made exclusively (`wx`: never through a link, never
 * over anything there) that names its holder: this tool (TOOL), its pid
 * with the pid's start time, and a token. `withFileLock` waits for it until
 * a deadline and checks that deadline on every turn: it never spins. It
 * takes a lock over only from a holder of this tool whose process is gone
 * (pid and start time), under a second lock file (`<lock>.takeover`) and
 * only while the lock is still that holder's. Anything else at the lock's
 * path (a link, a directory, another file, a holder that cannot be told, a
 * takeover file left behind) is never removed and keeps the lock held:
 * the wait ends with an error that names it. Only its own holder lets a
 * lock go.
 *
 * Used for the bb-app caches (`withAppLock` in tools/livecheck-home.mjs)
 * and the toolchains (`withLock` in tools/livecheck-toolchain.mjs).
 *
 * Node's built-in modules only: the Docker image runs the toolchain script
 * before the plugin's dependencies are installed.
 */
import { randomBytes } from "node:crypto";
import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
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
 * Linux), whether the pid exists; where it cannot be read, it counts as
 * running.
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
  return Boolean(stat) && (start === null || start === undefined || stat.start === String(start));
}

/** A holder is at most this long. */
const HOLDER_BYTES = 4096;

/**
 * The holder a lock file names: `{ tool, pid, start, token }`, null when
 * the path is no plain file of this user (a link is not followed), or its
 * text names no holder of this tool.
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
    return holder?.tool === TOOL && Number.isInteger(holder.pid) && holder.pid > 0 && typeof holder.token === "string" ? holder : null;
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
  try {
    writeFileSync(lock, `${JSON.stringify({ tool: TOOL, pid: process.pid, start: startOf(process.pid), token })}\n`, {
      flag: "wx",
      mode: 0o600,
    });
    return token;
  } catch (error) {
    if (error?.code === "EEXIST") return null;
    throw error;
  }
}

/** Lets the lock `lock` go, if it is still the one of `token`. */
export function unlock(lock, token) {
  if (holderOf(lock)?.token === token) unlinkSync(lock);
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Why `lock` is held, for the error at the deadline. */
function heldBy(lock, holder, stale, takeover) {
  if (stale && kindOf(takeover)) {
    return `${takeover} is there (a takeover of ${lock} that did not finish): it stays; remove both by hand once no run of the live check runs`;
  }
  if (holder) return `another run holds ${lock} (pid ${holder.pid})`;
  const kind = kindOf(lock);
  if (!kind) return `${lock} could not be taken`;
  return `${lock} is ${kind}, not a lock of the live check: it stays; remove it by hand once nothing uses it`;
}

/**
 * Runs `action` holding the lock file `lock` (see above). Waits until
 * `deadline` (ms since the epoch), then throws an error with code EHELD
 * that says what holds it. `runs`: whether a holder's process runs (pid,
 * start); `wait`: how a turn waits (ms), which may throw to call the wait
 * off.
 */
export async function withFileLock(lock, deadline, action, { runs: running = runs, wait = pause } = {}) {
  const takeover = `${lock}.takeover`;
  let token;
  for (;;) {
    token = tryLock(lock);
    if (token) break;
    const holder = holderOf(lock);
    const stale = Boolean(holder) && !running(holder.pid, holder.start ?? null);
    if (stale) {
      let taking = false;
      let removed = false;
      try {
        writeFileSync(takeover, `${process.pid}\n`, { flag: "wx", mode: 0o600 });
        taking = true;
        // Still the one found stale: then it goes, and the lock is taken anew.
        if (holderOf(lock)?.token === holder.token) {
          unlinkSync(lock);
          removed = true;
        }
      } catch {
      } finally {
        if (taking) {
          try {
            unlinkSync(takeover);
          } catch {}
        }
      }
      // Another run took it over in between: wait for it as for any holder.
      if (removed) continue;
    }
    if (Date.now() >= deadline) {
      throw Object.assign(new Error(heldBy(lock, holder, stale, takeover)), { code: "EHELD" });
    }
    await wait(500);
  }
  try {
    return await action();
  } finally {
    unlock(lock, token);
  }
}
