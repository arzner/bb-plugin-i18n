import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BUILD_PREFIX,
  MARKER,
  STALE_MS,
  WORK_PREFIX,
  ago,
  alive,
  answers,
  keepReason,
  lastChange,
  listProcesses,
  madeBy,
  mentions,
  parsePs,
  readMarker,
  stopUsers,
  sweep,
  tempRoots,
  usersOf,
  writeMarker,
} from "./livecheck-cleanup.mjs";
import { LIVE_PORT } from "./livecheck-report.mjs";

const NOW = Date.parse("2026-12-21T12:00:00Z");
const DAY = STALE_MS;
/** A pid no process has: above the kernel's limit. */
const GONE = 2 ** 30;

const scratch = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
  vi.restoreAllMocks();
});

/** A temp root of its own, removed after the test. */
function root() {
  const dir = mkdtempSync(join(tmpdir(), "livecheck-cleanup-test-"));
  scratch.push(dir);
  return dir;
}

/** Sets the time of `path` to `ms`. */
const touch = (path, ms) => utimesSync(path, new Date(ms), new Date(ms));

/** A leftover named as the check names it, its entries and itself last changed at `changed`. */
function leftover(parent, name, changed, { marker } = {}) {
  const dir = join(parent, name);
  mkdirSync(join(dir, "data"), { recursive: true });
  writeFileSync(join(dir, "bb.log"), "log\n");
  if (marker) writeMarker(dir, marker);
  for (const entry of ["data", "bb.log", ...(marker ? [MARKER] : [])]) touch(join(dir, entry), changed);
  touch(dir, changed);
  return dir;
}

/** A node process that idles with `args` until it is killed. */
const child = (args, options = {}) =>
  spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)", ...args], { stdio: "ignore", ...options });

describe("madeBy", () => {
  it("takes the names mkdtemp gives for the prefix, nothing else", () => {
    expect(madeBy(WORK_PREFIX, "bb-livecheck-AbC123")).toBe(true);
    expect(madeBy(BUILD_PREFIX, "livecheck-docker-x9Y8z7")).toBe(true);
    for (const name of [
      "bb-livecheck-abc12",
      "bb-livecheck-abc1234",
      "bb-livecheck-ab_12c",
      "bb-livecheck-",
      "bb-livecheck-reports",
      "xbb-livecheck-AbC123",
      "livecheck-docker-AbC123",
    ]) {
      expect(madeBy(WORK_PREFIX, name), name).toBe(false);
    }
  });
});

describe("tempRoots", () => {
  it("looks in the temp directory and in /tmp, once each", () => {
    expect(tempRoots("/tmp", "linux")).toEqual(["/tmp"]);
    expect(tempRoots("/tmp/claude-1000", "linux")).toEqual(["/tmp/claude-1000", "/tmp"]);
    expect(tempRoots("C:\\Temp", "win32")).toEqual(["C:\\Temp"]);
  });
});

describe("ago", () => {
  it("says minutes, hours or days", () => {
    expect(ago(3 * 60000)).toBe("3 min");
    expect(ago(5 * 3600000)).toBe("5 h");
    expect(ago(47 * 3600000)).toBe("47 h");
    expect(ago(3 * DAY)).toBe("3 days");
    expect(ago(-1)).toBe("0 min");
    expect(ago(Number.NaN)).toBe("0 min");
  });
});

describe("mentions", () => {
  const dir = "/tmp/bb-livecheck-AbC123";
  it("finds the directory itself and paths inside it", () => {
    expect(mentions(dir, dir)).toBe(true);
    expect(mentions(`${dir}/data`, dir)).toBe(true);
    expect(mentions(`--data-dir=${dir}/data`, dir)).toBe(true);
    expect(mentions(`node bb-app.js --data-dir ${dir}/data --server-port 39886`, dir)).toBe(true);
    expect(mentions(`"${dir}"`, dir)).toBe(true);
  });

  it("does not take a longer name that starts with it, or a path that ends with it", () => {
    expect(mentions(`${dir}x`, dir)).toBe(false);
    expect(mentions(`/home/me${dir}`, dir)).toBe(false);
    expect(mentions(`/private${dir}/data`, dir)).toBe(false);
    expect(mentions(`x${dir}`, dir)).toBe(false);
    expect(mentions(`${dir}.old`, dir)).toBe(false);
    expect(mentions(`${dir}-2/data`, dir)).toBe(false);
    expect(mentions("/tmp/bb-livecheck-other", dir)).toBe(false);
  });

  it("looks past a longer name for a later mention", () => {
    expect(mentions(`${dir}x ${dir}/bb.log`, dir)).toBe(true);
  });
});

describe("usersOf", () => {
  const dir = "/tmp/bb-livecheck-AbC123";
  const processes = [
    { pid: 10, args: ["node", "bb-app.js", "--data-dir", `${dir}/data`], cwd: "/" },
    { pid: 11, args: ["claude"], cwd: `${dir}/demo` },
    { pid: 12, args: ["bash"], cwd: dir },
    { pid: 13, args: ["bash"], cwd: `${dir}x` },
    { pid: 14, args: ["node", "other.js", "/tmp/bb-livecheck-ZZZ999"], cwd: null },
    { pid: 15, args: [`tail -f /private${dir}/bb.log`], cwd: null },
  ];

  it("lists the processes with the directory in an argument or as their working directory", () => {
    expect(usersOf(processes, dir)).toEqual([10, 11, 12]);
  });

  it("also by the directory's other names", () => {
    expect(usersOf(processes, dir, [`/private${dir}`])).toEqual([10, 11, 12, 15]);
  });

  it("finds nobody in an empty list", () => {
    expect(usersOf([], dir)).toEqual([]);
  });
});

describe("parsePs", () => {
  it("reads pid and command line", () => {
    expect(parsePs("    1 /sbin/init\n  4242 node bb-app.js --data-dir /tmp/x y\n\n")).toEqual([
      { pid: 1, args: ["/sbin/init"], cwd: null },
      { pid: 4242, args: ["node bb-app.js --data-dir /tmp/x y"], cwd: null },
    ]);
  });
});

describe("keepReason", () => {
  const old = { changed: NOW - 2 * DAY, users: [], runs: [], answers: false };
  const reason = (facts) => keepReason({ ...old, ...facts }, { now: NOW });

  it("lets an old directory go that nothing uses", () => {
    expect(reason({})).toBeNull();
    expect(keepReason({ changed: NOW - DAY, users: [] }, { now: NOW })).toBeNull();
  });

  it("keeps what changed within a day, or at an unknown time", () => {
    expect(reason({ changed: NOW - DAY + 1 })).toBe("changed 24 h ago");
    expect(reason({ changed: NOW - 60000 })).toBe("changed 1 min ago");
    expect(reason({ changed: NOW + 3600000 })).toMatch(/^changed /);
    expect(reason({ changed: Number.NaN })).toMatch(/^changed /);
  });

  it("keeps what a process uses, or might use when they cannot be listed", () => {
    expect(reason({ users: [4242, 4243] })).toBe("in use by pid 4242, 4243");
    expect(reason({ users: null })).toBe("the processes that might use it cannot be listed");
    expect(reason({ users: undefined })).toBe("the processes that might use it cannot be listed");
  });

  it("keeps a directory of a run that is still alive, or whose bb answers", () => {
    expect(reason({ runs: [77] })).toBe("its run is still alive (pid 77)");
    expect(reason({ answers: true })).toBe("its bb still answers");
  });

  it("takes another age", () => {
    expect(keepReason({ ...old, changed: NOW - 2 * 3600000 }, { now: NOW, staleMs: 3600000 })).toBeNull();
  });
});

describe("alive", () => {
  it("knows this process and no impossible pid", () => {
    expect(alive(process.pid)).toBe(true);
    for (const pid of [GONE, 0, -1, 1.5, Number.NaN, undefined, "1"]) expect(alive(pid), String(pid)).toBe(false);
  });
});

describe("markers", () => {
  it("round-trip, and anything but an object reads as none", () => {
    const dir = root();
    expect(readMarker(dir)).toBeNull();
    expect(writeMarker(dir, { pid: 1, bbPid: 2, base: "http://127.0.0.1:39886", started: "x" })).toBe(true);
    expect(writeMarker(join(dir, "missing"), { pid: 1 })).toBe(false);
    expect(readMarker(dir)).toEqual({ pid: 1, bbPid: 2, base: "http://127.0.0.1:39886", started: "x" });
    for (const text of ["[1]", "null", "4", "{"]) {
      writeFileSync(join(dir, MARKER), text);
      expect(readMarker(dir), text).toBeNull();
    }
  });
});

describe("lastChange", () => {
  it("is the latest time of the directory and two levels below it", () => {
    const dir = join(root(), "work");
    mkdirSync(join(dir, "data", "deep", "deeper"), { recursive: true });
    writeFileSync(join(dir, "bb.log"), "");
    writeFileSync(join(dir, "data", "db"), "");
    const base = NOW - 10 * DAY;
    for (const path of ["data/deep/deeper", "data/deep", "data/db", "data", "bb.log", ""]) touch(join(dir, path), base);
    expect(lastChange(dir)).toBe(base);
    touch(join(dir, "data", "db"), base + 5000);
    expect(lastChange(dir)).toBe(base + 5000);
    // Three levels down is not looked at.
    touch(join(dir, "data", "deep", "deeper"), base + 9000);
    expect(lastChange(dir)).toBe(base + 5000);
    expect(lastChange(dir, 0)).toBe(base);
  });

  it("does not follow a link", () => {
    const parent = root();
    const dir = join(parent, "work");
    const elsewhere = join(parent, "elsewhere");
    mkdirSync(dir);
    mkdirSync(join(elsewhere, "inner"), { recursive: true });
    symlinkSync(elsewhere, join(dir, "link"));
    // What the link points at changes later than anything in the directory.
    const later = Date.now() + 10 * DAY;
    touch(join(elsewhere, "inner"), later);
    touch(elsewhere, later);
    expect(lastChange(dir)).toBeLessThan(later);
  });
});

describe("answers", () => {
  it("never asks the bb you work in: its address counts as answering", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await answers(`http://127.0.0.1:${LIVE_PORT}`)).toBe(true);
    expect(await answers(`http://localhost:${LIVE_PORT + 1}/x`)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("is false for a wrong address and a closed port, true for a listening one", async () => {
    expect(await answers("not a url")).toBe(false);
    const server = createServer((_, response) => response.end("bb"));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    try {
      expect(await answers(`http://127.0.0.1:${port}`)).toBe(true);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
    expect(await answers(`http://127.0.0.1:${port}`)).toBe(false);
  });
});

describe("sweep", () => {
  const options = (roots, extra = {}) => ({
    prefix: WORK_PREFIX,
    roots,
    now: NOW,
    processes: () => [],
    probe: async () => false,
    ...extra,
  });

  it("removes the old leftovers that nothing uses, and only those", async () => {
    const temp = root();
    const stale = leftover(temp, "bb-livecheck-Old001", NOW - 3 * DAY);
    const gone = leftover(temp, "bb-livecheck-Old002", NOW - 2 * DAY, {
      marker: { pid: GONE, bbPid: GONE, base: "http://127.0.0.1:39886" },
    });
    const fresh = leftover(temp, "bb-livecheck-New001", NOW - 3600000);
    const other = leftover(temp, "bb-livecheck-my_dir", NOW - 3 * DAY);
    const build = leftover(temp, "livecheck-docker-Old003", NOW - 3 * DAY);
    const probe = vi.fn(async () => false);
    const log = vi.fn();
    const result = await sweep(options([temp], { probe, log }));
    expect(result.kept).toEqual([]);
    expect(result.removed.sort()).toEqual([stale, gone].sort());
    expect(existsSync(stale) || existsSync(gone)).toBe(false);
    for (const dir of [fresh, other, build]) expect(existsSync(dir), dir).toBe(true);
    // Only the leftover with a MARKER has an address to ask.
    expect(probe).toHaveBeenCalledTimes(1);
    expect(probe).toHaveBeenCalledWith("http://127.0.0.1:39886");
    expect(log).toHaveBeenCalledWith(`removed ${stale}, a leftover of an earlier run (unchanged for 3 days)`);
  });

  it("keeps what a process uses, a live run's and one whose bb answers", async () => {
    const temp = root();
    const busy = leftover(temp, "bb-livecheck-Busy01", NOW - 3 * DAY);
    const running = leftover(temp, "bb-livecheck-Live01", NOW - 3 * DAY, { marker: { pid: process.pid } });
    const kept = leftover(temp, "bb-livecheck-Kept01", NOW - 3 * DAY, {
      marker: { pid: GONE, bbPid: GONE, base: "http://127.0.0.1:39886" },
    });
    const processes = () => [{ pid: 4242, args: ["node", "bb-app.js", "--data-dir", `${busy}/data`], cwd: "/" }];
    const result = await sweep(options([temp], { processes, probe: async () => true }));
    expect(result.removed).toEqual([]);
    expect(result.kept).toEqual(
      expect.arrayContaining([
        { path: busy, reason: "in use by pid 4242" },
        { path: running, reason: `its run is still alive (pid ${process.pid})` },
        { path: kept, reason: "its bb still answers" },
      ]),
    );
    for (const dir of [busy, running, kept]) expect(existsSync(dir)).toBe(true);
  });

  it("removes nothing when the processes cannot be listed", async () => {
    const temp = root();
    const stale = leftover(temp, "bb-livecheck-Old001", NOW - 3 * DAY);
    for (const processes of [() => null, () => { throw new Error("no ps"); }]) {
      const result = await sweep(options([temp], { processes }));
      expect(result).toEqual({ removed: [], kept: [{ path: stale, reason: "the processes that might use it cannot be listed" }] });
    }
    expect(existsSync(stale)).toBe(true);
  });

  it("does not list processes when nothing is old enough", async () => {
    const temp = root();
    leftover(temp, "bb-livecheck-New001", NOW - 3600000);
    const processes = vi.fn(() => []);
    expect(await sweep(options([temp], { processes }))).toEqual({ removed: [], kept: [] });
    expect(processes).not.toHaveBeenCalled();
  });

  it("leaves links and files with such a name, and roots that do not exist", async () => {
    const temp = root();
    const target = leftover(temp, "target", NOW - 3 * DAY);
    symlinkSync(target, join(temp, "bb-livecheck-Link01"));
    writeFileSync(join(temp, "bb-livecheck-File01"), "");
    touch(join(temp, "bb-livecheck-File01"), NOW - 3 * DAY);
    const result = await sweep(options([temp, join(temp, "missing")]));
    expect(result).toEqual({ removed: [], kept: [] });
    expect(existsSync(join(target, "bb.log"))).toBe(true);
    expect(existsSync(join(temp, "bb-livecheck-File01"))).toBe(true);
  });

  it("finds each root's leftovers", async () => {
    const first = root();
    const second = root();
    const a = leftover(first, "bb-livecheck-Aaaaaa", NOW - 3 * DAY);
    const b = leftover(second, "bb-livecheck-Bbbbbb", NOW - 3 * DAY);
    expect((await sweep(options([first, second]))).removed).toEqual([a, b]);
    expect(existsSync(a) || existsSync(b)).toBe(false);
  });

  it("goes by the latest change inside, not by the directory's own time", async () => {
    const temp = root();
    const dir = leftover(temp, "bb-livecheck-Log001", NOW - 3 * DAY);
    // bb still writes its log.
    touch(join(dir, "bb.log"), NOW - 60000);
    expect(await sweep(options([temp]))).toEqual({ removed: [], kept: [] });
    expect(existsSync(dir)).toBe(true);
  });
});

describe("listProcesses and stopUsers", () => {
  const linux = existsSync("/proc/self/cmdline");

  it.runIf(linux)("lists a process with its arguments and working directory, not this one", async () => {
    const dir = root();
    const started = child([join(dir, "arg")], { cwd: dir });
    try {
      await new Promise((resolve) => started.once("spawn", resolve));
      const listed = listProcesses();
      const found = listed.find(({ pid }) => pid === started.pid);
      expect(found.args).toContain(join(dir, "arg"));
      expect(found.cwd).toBe(dir);
      expect(listed.some(({ pid }) => pid === process.pid)).toBe(false);
      // Without /proc it asks ps.
      const viaPs = listProcesses({ proc: join(dir, "no-proc") });
      expect(viaPs.find(({ pid }) => pid === started.pid)?.args[0]).toContain(join(dir, "arg"));
    } finally {
      started.kill("SIGKILL");
    }
  });

  it.runIf(linux)("stops what still uses the directory and resolves with what is left", async () => {
    const dir = root();
    const started = child([join(dir, "data")]);
    await new Promise((resolve) => started.once("spawn", resolve));
    const exited = new Promise((resolve) => started.once("exit", resolve));
    const log = vi.fn();
    expect(await stopUsers(dir, { log })).toEqual([]);
    expect(await exited).not.toBeUndefined();
    expect(log).toHaveBeenCalledWith(expect.stringContaining(`pid ${started.pid}`));
    expect(await stopUsers(dir)).toEqual([]);
  });

  it("resolves with null when the processes cannot be listed", async () => {
    expect(await stopUsers("/tmp/bb-livecheck-AbC123", { processes: () => null })).toBeNull();
  });
});
