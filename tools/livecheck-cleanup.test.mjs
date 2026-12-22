import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BUILD_PREFIX,
  MARKER,
  RUN_ENV,
  STALE_MS,
  TOOL,
  WORK_PREFIX,
  ago,
  alive,
  answers,
  familyOf,
  groupAlive,
  identity,
  keepReason,
  lastChange,
  listProcesses,
  madeBy,
  madeByCheck,
  mentions,
  parsePs,
  parseStat,
  pathsIn,
  procStat,
  readMarker,
  shellQuote,
  stopRun,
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
const linux = existsSync("/proc/self/stat");
/** Root reads what chmod 000 hides from everyone else. */
const root0 = process.getuid?.() === 0;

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
const spawned = (process_) => new Promise((resolve) => process_.once("spawn", resolve));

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

  it("takes a path inside an option or a socket address, not one that goes on after a +", () => {
    expect(mentions(`UNIX-LISTEN:${dir}/sock,fork`, dir)).toBe(true);
    expect(mentions(`(${dir})`, dir)).toBe(true);
    expect(mentions(`${dir}+backup/file`, dir)).toBe(false);
  });
});

describe("pathsIn", () => {
  it("normalizes absolute paths and an option's value", () => {
    expect(pathsIn("/tmp/./bb-livecheck-AbC123/../bb-livecheck-AbC123/bb.log", null)).toEqual(["/tmp/bb-livecheck-AbC123/bb.log"]);
    expect(pathsIn("--data-dir=/tmp/x/./data", null)).toEqual(["/tmp/x/data"]);
    expect(pathsIn("--data-dir=data", "/tmp/x")).toEqual(["/tmp/x/--data-dir=data", "/tmp/x/data"]);
  });

  it("resolves relative ones against the working directory, and has none without it", () => {
    expect(pathsIn("bb-livecheck-AbC123/bb.log", "/tmp")).toEqual(["/tmp/bb-livecheck-AbC123/bb.log"]);
    expect(pathsIn("../bb.log", "/tmp/bb-livecheck-AbC123/demo")).toEqual(["/tmp/bb-livecheck-AbC123/bb.log"]);
    expect(pathsIn("bb-livecheck-AbC123/bb.log", null)).toEqual([]);
    expect(pathsIn("", "/tmp")).toEqual([]);
  });
});

describe("shellQuote", () => {
  it("leaves plain words and quotes the rest for a shell", () => {
    expect(shellQuote("/tmp/bb-livecheck-AbC123")).toBe("/tmp/bb-livecheck-AbC123");
    expect(shellQuote("/tmp/release copy/bb-livecheck-AbC123")).toBe("'/tmp/release copy/bb-livecheck-AbC123'");
    expect(shellQuote("it's")).toBe("'it'\\''s'");
    expect(shellQuote("$(rm -rf ~)")).toBe("'$(rm -rf ~)'");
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
    { pid: 16, args: ["tail", "-f", "bb-livecheck-AbC123/bb.log"], cwd: "/tmp" },
    { pid: 17, args: ["cat", "/tmp/./bb-livecheck-AbC123/bb.log"], cwd: "/" },
    { pid: 18, args: ["cat", `${dir}+backup/file`], cwd: "/" },
    { pid: 19, args: ["tail", "-f", "bb-livecheck-AbC123/bb.log"], cwd: "/home" },
  ];

  it("lists the processes with the directory in an argument or as their working directory", () => {
    expect(usersOf(processes, dir)).toEqual([10, 11, 12, 16, 17]);
  });

  it("also by the directory's other names", () => {
    expect(usersOf(processes, dir, [`/private${dir}`])).toEqual([10, 11, 12, 15, 16, 17]);
  });

  it("finds nobody in an empty list", () => {
    expect(usersOf([], dir)).toEqual([]);
  });
});

describe("parsePs", () => {
  it("reads pid, parent, group and command line", () => {
    expect(parsePs("    1     0     1 /sbin/init\n 4242  4000  4242 node bb-app.js --data-dir /tmp/x y\n\n")).toEqual([
      { pid: 1, ppid: 0, pgrp: 1, start: null, args: ["/sbin/init"], cwd: null },
      { pid: 4242, ppid: 4000, pgrp: 4242, start: null, args: ["node bb-app.js --data-dir /tmp/x y"], cwd: null },
    ]);
  });
});

describe("parseStat and procStat", () => {
  it("reads state, parent, group and start time past a name with spaces and parentheses", () => {
    const fields = Array.from({ length: 50 }, (_, i) => String(i + 3));
    fields[0] = "S";
    fields[1] = "77";
    fields[2] = "4242";
    fields[19] = "123456";
    expect(parseStat(`4243 (node (a) b) ${fields.join(" ")}`)).toEqual({ state: "S", ppid: 77, pgrp: 4242, start: "123456" });
  });

  it.runIf(linux)("knows a live process and not a gone one", () => {
    expect(procStat(process.pid)).toMatchObject({ ppid: process.ppid });
    expect(procStat(GONE)).toBeNull();
  });
});

describe("familyOf", () => {
  it("takes the leader's group and every descendant of a member, also in other sessions", () => {
    const list = [
      { pid: 100, ppid: 1, pgrp: 100, start: "a" }, // the launcher
      { pid: 101, ppid: 100, pgrp: 100, start: "b" }, // the server
      { pid: 102, ppid: 100, pgrp: 100, start: "c" }, // the daemon
      { pid: 200, ppid: 102, pgrp: 200, start: "d" }, // a worker in a session of its own
      { pid: 201, ppid: 200, pgrp: 200, start: "e" }, // an agent under it
      { pid: 103, ppid: 1, pgrp: 100, start: "f" }, // a member whose launcher died
      { pid: 300, ppid: 1, pgrp: 300, start: "g" }, // something else
      { pid: 301, ppid: 300, pgrp: 300, start: "h" },
    ];
    expect([...familyOf(list, 100)].sort()).toEqual(["100:a", "101:b", "102:c", "103:f", "200:d", "201:e"]);
    expect(identity({ pid: 5, start: null })).toBe("5:");
    expect(familyOf([], 100).size).toBe(0);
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

describe("groupAlive", () => {
  it("is true while a process of the group lives, and never for pid 0 or 1", async () => {
    const leader = child([], { detached: true });
    await spawned(leader);
    const exited = new Promise((resolve) => leader.once("exit", resolve));
    expect(groupAlive(leader.pid)).toBe(true);
    leader.kill("SIGKILL");
    await exited;
    expect(groupAlive(leader.pid)).toBe(false);
    for (const pgid of [0, 1, -5, GONE, Number.NaN]) expect(groupAlive(pgid), String(pgid)).toBe(false);
  });
});

describe("markers", () => {
  it("round-trip with the tool as their maker; anything else reads as none", () => {
    const dir = root();
    expect(readMarker(dir)).toBeNull();
    expect(writeMarker(dir, { pid: 1, bbPid: 2, base: "http://127.0.0.1:39886", started: "x" })).toBe(true);
    expect(writeMarker(join(dir, "missing"), { pid: 1 })).toBe(false);
    expect(readMarker(dir)).toEqual({ tool: TOOL, pid: 1, bbPid: 2, base: "http://127.0.0.1:39886", started: "x" });
    for (const text of ["[1]", "null", "4", "{", JSON.stringify({ pid: 1 }), JSON.stringify({ tool: "other", pid: 1 })]) {
      writeFileSync(join(dir, MARKER), text);
      expect(readMarker(dir), text).toBeNull();
    }
  });

  it.skipIf(root0)("throws when a marker is there but cannot be read", () => {
    const dir = root();
    writeMarker(dir, { pid: 1 });
    chmodSync(join(dir, MARKER), 0);
    expect(() => readMarker(dir)).toThrow(/EACCES/);
  });
});

describe("madeByCheck", () => {
  const make = (entries) => {
    const dir = join(root(), "bb-livecheck-AbC123");
    mkdirSync(dir);
    for (const entry of entries) {
      if (entry.endsWith("/")) mkdirSync(join(dir, entry), { recursive: true });
      else writeFileSync(join(dir, entry), "");
    }
    return dir;
  };

  it("knows a throwaway bb's directory and a --base run's demo repository", () => {
    expect(madeByCheck(make(["bb.log", "data/"]), WORK_PREFIX)).toBe(true);
    expect(madeByCheck(make(["bb.log", "data/", "demo/", MARKER]), WORK_PREFIX)).toBe(true);
    expect(madeByCheck(make(["demo/.git/"]), WORK_PREFIX)).toBe(true);
    expect(madeByCheck(make(["demo/.git/", "outside/"]), WORK_PREFIX)).toBe(true);
  });

  it("takes nothing else under such a name", () => {
    for (const entries of [[], ["notes.txt"], ["bb.log"], ["data/"], ["data/", "bb.log/"], ["demo/"], ["demo/.git/", "notes.txt"]]) {
      expect(madeByCheck(make(entries), WORK_PREFIX), entries.join(",")).toBe(false);
    }
  });

  it("knows an image build's scratch: nothing, or its image ID", () => {
    expect(madeByCheck(make([]), BUILD_PREFIX)).toBe(true);
    expect(madeByCheck(make(["image-id", MARKER]), BUILD_PREFIX)).toBe(true);
    expect(madeByCheck(make(["image-id", "other"]), BUILD_PREFIX)).toBe(false);
    expect(madeByCheck(make([]), "other-")).toBe(false);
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

  it.skipIf(root0)("throws when a directory in it cannot be read", () => {
    const dir = join(root(), "work");
    mkdirSync(join(dir, "data", "locked"), { recursive: true });
    chmodSync(join(dir, "data"), 0);
    try {
      expect(() => lastChange(dir)).toThrow(/EACCES/);
    } finally {
      chmodSync(join(dir, "data"), 0o755);
    }
  });
});

describe("answers", () => {
  it("never asks the bb you work in: its address counts as answering", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await answers(`http://127.0.0.1:${LIVE_PORT}`)).toBe(true);
    expect(await answers(`http://localhost:${LIVE_PORT + 1}/x`)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks only http and https", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    for (const base of [`blob:http://localhost:${LIVE_PORT}/id`, "file:///tmp/x", "ftp://127.0.0.1:39886"]) {
      expect(await answers(base), base).toBe(false);
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("takes a redirect as an answer and never follows it", async () => {
    let followed = 0;
    const target = createServer((_, response) => {
      followed += 1;
      response.end("target");
    });
    await new Promise((resolve) => target.listen(0, "127.0.0.1", resolve));
    const redirect = createServer((_, response) => {
      response.writeHead(302, { location: `http://127.0.0.1:${target.address().port}/` });
      response.end();
    });
    await new Promise((resolve) => redirect.listen(0, "127.0.0.1", resolve));
    try {
      expect(await answers(`http://127.0.0.1:${redirect.address().port}`)).toBe(true);
      expect(followed).toBe(0);
    } finally {
      await new Promise((resolve) => redirect.close(resolve));
      await new Promise((resolve) => target.close(resolve));
    }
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
    // Someone's own files under a name mkdtemp could give.
    const foreign = join(temp, "bb-livecheck-backup");
    mkdirSync(foreign);
    writeFileSync(join(foreign, "notes.txt"), "mine");
    touch(join(foreign, "notes.txt"), NOW - 3 * DAY);
    touch(foreign, NOW - 3 * DAY);
    // A --base run's demo repository from before the marker.
    const demo = join(temp, "bb-livecheck-Demo01");
    mkdirSync(join(demo, "demo", ".git"), { recursive: true });
    for (const path of ["demo/.git", "demo", ""]) touch(join(demo, path), NOW - 3 * DAY);
    const probe = vi.fn(async () => false);
    const log = vi.fn();
    const result = await sweep(options([temp], { probe, log }));
    expect(result.kept).toEqual([{ path: foreign, reason: "not made by the live check" }]);
    expect(result.removed.sort()).toEqual([stale, gone, demo].sort());
    expect(existsSync(stale) || existsSync(gone) || existsSync(demo)).toBe(false);
    for (const dir of [fresh, other, build, foreign]) expect(existsSync(dir), dir).toBe(true);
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

  it("looks again right before it removes: a directory used or replaced meanwhile stays", async () => {
    const temp = root();
    const marker = { pid: GONE, bbPid: GONE, base: "http://127.0.0.1:39886" };
    const busy = leftover(temp, "bb-livecheck-Busy02", NOW - 3 * DAY, { marker });
    const swapped = leftover(temp, "bb-livecheck-Swap01", NOW - 3 * DAY, { marker });
    const listed = [{ pid: 1, args: ["init"], cwd: "/" }];
    let replaced = false;
    // While the address is asked, a process starts in one and the other is replaced.
    const probe = async () => {
      if (listed.length === 1) listed.push({ pid: 4343, args: ["bash"], cwd: busy });
      if (!replaced) {
        replaced = true;
        renameSync(swapped, `${swapped}.old`);
        scratch.push(`${swapped}.old`);
        leftover(temp, "bb-livecheck-Swap01", NOW - 3 * DAY, { marker });
      }
      return false;
    };
    const result = await sweep(options([temp], { probe, processes: () => listed }));
    expect(result.removed).toEqual([]);
    expect(result.kept).toEqual(
      expect.arrayContaining([
        { path: busy, reason: "in use by pid 4343" },
        { path: swapped, reason: "replaced meanwhile" },
      ]),
    );
  });

  it("sees a directory reached through a linked root once", async () => {
    const temp = root();
    const real = join(temp, "real");
    mkdirSync(real);
    symlinkSync(real, join(temp, "link"));
    const dir = leftover(real, "bb-livecheck-Once01", NOW - 3 * DAY);
    const result = await sweep(options([join(temp, "link"), real]));
    expect(result).toEqual({ removed: [join(temp, "link", "bb-livecheck-Once01")], kept: [] });
    expect(existsSync(dir)).toBe(false);
  });

  it.skipIf(root0)("keeps a leftover whose marker or contents cannot be read", async () => {
    const temp = root();
    const locked = leftover(temp, "bb-livecheck-Lock01", NOW - 3 * DAY, { marker: { pid: GONE } });
    chmodSync(join(locked, MARKER), 0);
    const result = await sweep(options([temp]));
    expect(result).toEqual({ removed: [], kept: [{ path: locked, reason: "not removed: EACCES" }] });
    expect(existsSync(locked)).toBe(true);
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

describe("listProcesses and stopRun", () => {

  it.runIf(linux)("lists a process with its arguments and working directory, not this one", async () => {
    const dir = root();
    const started = child([join(dir, "arg")], { cwd: dir });
    try {
      await spawned(started);
      const listed = listProcesses();
      const found = listed.find(({ pid }) => pid === started.pid);
      expect(found.args).toContain(join(dir, "arg"));
      expect(found.cwd).toBe(dir);
      expect(found).toMatchObject({ ppid: process.pid, start: procStat(started.pid).start });
      expect(listed.some(({ pid }) => pid === process.pid)).toBe(false);
      // Without /proc it asks ps.
      const viaPs = listProcesses({ proc: join(dir, "no-proc") });
      expect(viaPs.find(({ pid }) => pid === started.pid)?.args[0]).toContain(join(dir, "arg"));
    } finally {
      started.kill("SIGKILL");
    }
  });

  it.runIf(linux)("stops this run's processes, by environment or family, and never another one", async () => {
    const dir = root();
    const ours = child([], { env: { ...process.env, [RUN_ENV]: dir } });
    const kin = child([]);
    // An editor or a shell of someone in the directory: it uses it, it is not this run's.
    const stranger = child([join(dir, "notes.txt")], { cwd: dir });
    await Promise.all([ours, kin, stranger].map(spawned));
    const exits = [ours, kin].map((process_) => new Promise((resolve) => process_.once("exit", resolve)));
    try {
      const family = new Set([identity({ pid: kin.pid, start: procStat(kin.pid).start })]);
      const log = vi.fn();
      const result = await stopRun(dir, { family, log });
      await Promise.all(exits);
      expect(result).toEqual({ left: [], foreign: [stranger.pid] });
      expect(alive(stranger.pid)).toBe(true);
      expect(log).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`^stopping 2 process\\(es\\) of this run`)));
    } finally {
      for (const process_ of [ours, kin, stranger]) process_.kill("SIGKILL");
    }
  });

  it.runIf(linux)("does not take a reused pid for this run's process", async () => {
    const dir = root();
    const other = child([join(dir, "data")]);
    await spawned(other);
    try {
      // The family knew this pid with another start time: another process.
      const family = new Set([identity({ pid: other.pid, start: "1" })]);
      expect(await stopRun(dir, { family })).toEqual({ left: [], foreign: [other.pid] });
      expect(alive(other.pid)).toBe(true);
    } finally {
      other.kill("SIGKILL");
    }
  });

  it("signals only the processes it found, and says what did not stop", async () => {
    const listed = [{ pid: GONE, ppid: 1, pgrp: GONE, start: "9", args: [], cwd: null }];
    const kill = vi.spyOn(process, "kill").mockImplementation(() => true);
    const result = await stopRun("/tmp/bb-livecheck-AbC123", {
      family: new Set([`${GONE}:9`]),
      processes: () => listed,
      environ: () => null,
      stat: () => ({ start: "9" }),
      wait: 300,
    });
    expect(result).toEqual({ left: [GONE], foreign: [] });
    expect(kill.mock.calls).toEqual([
      [GONE, "SIGTERM"],
      [GONE, "SIGKILL"],
    ]);
  });

  it("resolves with null when the processes cannot be listed", async () => {
    expect(await stopRun("/tmp/bb-livecheck-AbC123", { processes: () => null })).toBeNull();
  });
});
