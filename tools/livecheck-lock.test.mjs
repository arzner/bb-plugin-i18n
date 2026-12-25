import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TOOL, holderOf, runs, startOf, tryLock, unlock, withFileLock } from "./livecheck-lock.mjs";

const posix = process.platform === "win32" ? describe.skip : describe;
const GONE_PID = 2 ** 30;
const TOKEN = "0123456789abcdef";

let work;
let lock;
beforeEach(() => {
  work = mkdtempSync(join(tmpdir(), "livecheck-lock-test-"));
  lock = join(work, ".x.lock");
});
afterEach(() => {
  vi.restoreAllMocks();
  chmodSync(work, 0o700);
  rmSync(work, { recursive: true, force: true });
});

/** A lock file of the check's at `path`. */
const plant = (path, holder = {}) => {
  const text = `${JSON.stringify({ tool: TOOL, pid: GONE_PID, start: null, token: TOKEN, ...holder })}\n`;
  writeFileSync(path, text);
  return text;
};

/** Date.now as a clock of the test's own, which only `advance` moves. */
const useClock = () => {
  const clock = {
    now: Date.now(),
    advance(ms) {
      clock.now += ms;
    },
  };
  vi.spyOn(Date, "now").mockImplementation(() => clock.now);
  return clock;
};

/** A `wait` that only counts its turns, ending the wait after `max` of them. */
const counted = (max = 1000) => {
  const waits = [];
  const wait = async (ms) => {
    waits.push(ms);
    if (waits.length >= max) throw Object.assign(new Error("stop"), { stop: true });
  };
  return { waits, wait };
};

posix("withFileLock", () => {
  it("holds a lock naming this tool, its host, pid and start while its action runs, and lets it go", async () => {
    const seen = await withFileLock(lock, Date.now(), async () => JSON.parse(readFileSync(lock, "utf8")));
    expect(seen).toMatchObject({ tool: TOOL, host: hostname(), pid: process.pid, start: startOf(process.pid) });
    expect(seen.token).toMatch(/^[0-9a-f]{16}$/);
    expect(existsSync(lock)).toBe(false);
  });

  it("waits 500 ms on every turn while the lock is held, and checks the deadline on every turn", async () => {
    symlinkSync(join(work, "nowhere"), lock);
    const { waits, wait } = counted(50);
    const turns = [];
    const running = () => {
      turns.push(true);
      return false;
    };
    // A deadline far away: only the waits end it here.
    await expect(withFileLock(lock, Date.now() + 60000, async () => "ran", { runs: running, wait })).rejects.toMatchObject({ stop: true });
    expect(waits).toEqual(Array(50).fill(500));
    expect(turns).toEqual([]);
    // A deadline that passes: each wait moves the clock 500 ms, so the
    // third turn finds it passed (a clock of the test's own).
    const passing = counted();
    const clock = useClock();
    await expect(
      withFileLock(lock, clock.now + 1000, async () => "ran", { wait: async (ms) => (passing.waits.push(ms), clock.advance(ms)) }),
    ).rejects.toMatchObject({ code: "EHELD", message: `${lock} is a link, not a lock of the live check: it stays; remove it by hand once nothing uses it` });
    expect(passing.waits).toEqual([500, 500]);
    expect(readdirSync(work)).toEqual([".x.lock"]);
  });

  it("never runs its action after the deadline, also when the lock comes free during the last wait", async () => {
    plant(lock, { pid: process.pid, start: startOf(process.pid) });
    let ran = false;
    const clock = useClock();
    const wait = async (ms) => {
      clock.advance(ms);
      rmSync(lock);
    };
    await expect(withFileLock(lock, clock.now + 10, async () => (ran = true), { wait })).rejects.toMatchObject({
      code: "EHELD",
      message: `${lock} was not free before the deadline`,
    });
    expect(ran).toBe(false);
  });

  it("tries once and takes a gone holder's lock over once even at the deadline", async () => {
    plant(lock);
    const { waits, wait } = counted();
    await expect(withFileLock(lock, Date.now(), async () => "ran", { wait })).resolves.toBe("ran");
    expect(waits).toEqual([]);
    expect(readdirSync(work)).toEqual([]);
  });

  it("never takes over a holder of another host, nor one whose start or token is not one it writes", async () => {
    for (const holder of [{ host: "elsewhere" }, { start: "unknown" }, { token: "" }, { token: "t" }, { host: "" }, { start: undefined }, { pid: 0 }, { tool: "another tool" }]) {
      const text = plant(lock, holder);
      await expect(withFileLock(lock, Date.now(), async () => "ran"), JSON.stringify(holder)).rejects.toMatchObject({ code: "EHELD" });
      expect(readFileSync(lock, "utf8")).toBe(text);
    }
    plant(lock, { host: "elsewhere" });
    await expect(withFileLock(lock, Date.now(), async () => "ran")).rejects.toThrow(`another run holds ${lock} (pid ${GONE_PID} on elsewhere)`);
    // The locks of 0.12.137 name no host: this host's.
    plant(lock, { start: "12345" });
    await expect(withFileLock(lock, Date.now(), async () => "ran")).resolves.toBe("ran");
  });

  it("leaves a takeover file there, and says so", async () => {
    plant(lock);
    const takeover = plant(`${lock}.takeover`);
    await expect(withFileLock(lock, Date.now(), async () => "ran")).rejects.toMatchObject({
      code: "EHELD",
      message: `${lock}.takeover is there (a takeover of ${lock} that did not finish): it stays; remove both by hand once no run of the live check runs`,
    });
    expect(readFileSync(`${lock}.takeover`, "utf8")).toBe(takeover);
    expect(readdirSync(work).sort()).toEqual([".x.lock", ".x.lock.takeover"]);
  });

  it.runIf(process.getuid?.() !== 0)("fails with the error, and removes nothing, where it cannot write its takeover", async () => {
    const text = plant(lock);
    chmodSync(work, 0o500);
    await expect(withFileLock(lock, Date.now(), async () => "ran")).rejects.toMatchObject({ code: "EACCES" });
    chmodSync(work, 0o700);
    expect(readdirSync(work)).toEqual([".x.lock"]);
    expect(readFileSync(lock, "utf8")).toBe(text);
  });
});

posix("holderOf, tryLock, unlock", () => {
  it("reads only a plain file of this user, not through a link", () => {
    mkdirSync(join(work, "dir"));
    plant(join(work, "real"));
    symlinkSync(join(work, "real"), lock);
    expect(holderOf(lock)).toBeNull();
    expect(holderOf(join(work, "dir"))).toBeNull();
    expect(holderOf(join(work, "real"))).toMatchObject({ token: TOKEN });
  });

  it("takes a lock only where nothing is, and lets go only its own", () => {
    symlinkSync(join(work, "nowhere"), lock);
    expect(tryLock(lock)).toBeNull();
    expect(existsSync(join(work, "nowhere"))).toBe(false);
    rmSync(lock);
    const token = tryLock(lock);
    expect(token).toMatch(/^[0-9a-f]{16}$/);
    unlock(lock, TOKEN);
    expect(existsSync(lock)).toBe(true);
    unlock(lock, token);
    expect(existsSync(lock)).toBe(false);
  });
});

describe("runs", () => {
  it("asks whether the pid exists where /proc does not show this process either (not mounted)", () => {
    const proc = join(work, "proc");
    mkdirSync(proc);
    expect(runs(process.pid, "1", { proc, platform: "linux" })).toBe(true);
    expect(runs(GONE_PID, null, { proc, platform: "linux" })).toBe(false);
    // A /proc that shows this process tells: a pid it does not show is gone.
    mkdirSync(join(proc, String(process.pid)));
    writeFileSync(join(proc, String(process.pid), "stat"), `${process.pid} (node) S 1 1 ${"0 ".repeat(15)}42 0\n`);
    expect(runs(1, null, { proc, platform: "linux" })).toBe(false);
  });
});
