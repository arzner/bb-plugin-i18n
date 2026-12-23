import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import { evaluate, readReports } from "./livecheck-gate.mjs";
import {
  BAD_PORTS,
  LIVE_PORT,
  LIVE_PORTS,
  browserArgs,
  buildReport,
  cliEnv,
  commandFailure,
  coverage,
  guardEnv,
  guardedPorts,
  mergeReports,
  newLocaleResult,
  newPopoverResult,
  noteClipped,
  notePlaceholders,
  noteScan,
  noteTitle,
  pageUrl,
  portOf,
  registryLocales,
  renderMarkdown,
  resolveTarget,
  selectLocales,
} from "./livecheck-report.mjs";

const { GUARD_ENV } = createRequire(import.meta.url)("./livecheck-netguard.cjs");
/** NODE_OPTIONS' preload of the guard, as guardEnv writes it. */
const preload = `--require=${JSON.stringify(fileURLToPath(new URL("./livecheck-netguard.cjs", import.meta.url)))}`;

const entry = (locale = {}) => ({
  coverage: 90,
  translatedNodes: 90,
  englishNodes: 10,
  screens: Array.from({ length: 20 }, (_, i) => ({ screen: `s${i}`, translated: 1, english: 0 })),
  english: [{ text: "Hello", count: 3, screens: ["home"] }],
  clipped: [],
  clippedPlaceholders: [],
  ...locale,
});

/** A single-language report as tools/livecheck.mjs writes it: desktop and phone. */
const one = (code, extra = {}, locale = {}, phone = {}) => ({
  bbApp: "0.51.0",
  complete: true,
  problems: [],
  routes: 20,
  threadsPlanned: 0,
  threads: [],
  locales: { [code]: entry(locale) },
  compact: { width: 390, locales: { [code]: entry(phone) } },
  ...extra,
});

describe("registryLocales", () => {
  let dir;
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  it("lists the generated dictionaries, not index.ts or other files", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-registry-"));
    for (const name of ["index.ts", "ru.ts", "zh-CN.ts", "de.ts", "notes.md", "pt-BR.ts"]) {
      writeFileSync(join(dir, name), "");
    }
    expect(registryLocales(dir)).toEqual(["de", "pt-BR", "ru", "zh-CN"]);
  });

  it("finds the languages of this repository", () => {
    expect(registryLocales()).toEqual(expect.arrayContaining(["de", "ru", "zh-CN"]));
  });
});

describe("selectLocales", () => {
  const known = ["de", "ru", "zh-CN"];

  it("defaults to every language", () => {
    expect(selectLocales(undefined, known)).toEqual(known);
  });

  it("takes a comma-separated list in the given order", () => {
    expect(selectLocales("zh-CN, de", known)).toEqual(["zh-CN", "de"]);
  });

  it("rejects an unknown language", () => {
    expect(() => selectLocales("fr", known)).toThrow(/unknown language "fr".*de, ru, zh-CN/);
  });

  it("rejects an empty or repeated list", () => {
    expect(() => selectLocales("", known)).toThrow(/no language/);
    expect(() => selectLocales("ru,ru", known)).toThrow(/twice/);
  });
});

describe("resolveTarget", () => {
  it("takes the default port and no base; the CLI's host daemon is the throwaway bb's", () => {
    expect(resolveTarget({ port: "39886" })).toEqual({ port: 39886, base: undefined, daemonPort: 39887 });
  });

  it("keeps only the origin of --base, and gives the CLI the port after it as its host daemon's", () => {
    expect(resolveTarget({ port: "39886", base: "http://127.0.0.1:40000/settings?x=1" })).toEqual({
      port: 39886,
      base: "http://127.0.0.1:40000",
      daemonPort: 40001,
    });
    expect(resolveTarget({ port: "39886", base: "https://test.example" }).daemonPort).toBe(444);
  });

  it("refuses a port that is not one, or one a user process may not take", () => {
    for (const port of ["abc", "39886.5", "80", "65535", ""]) {
      expect(() => resolveTarget({ port }), port).toThrow(/invalid --port/);
    }
  });

  it("refuses a --base that is no http or https address, or leaves no port for its host daemon", () => {
    for (const base of ["not an address", "file:///tmp/x", "ftp://127.0.0.1:40000/", "ws://127.0.0.1:40000/"]) {
      expect(() => resolveTarget({ port: "39886", base }), base).toThrow(/invalid --base/);
    }
    expect(() => resolveTarget({ port: "39886", base: "http://127.0.0.1:65535" })).toThrow(/no port for its host daemon/);
  });

  it("refuses an empty --base rather than start a bb of its own, and a --base at port 0", () => {
    expect(() => resolveTarget({ port: "39886", base: "" })).toThrow("invalid --base: no address given");
    expect(() => resolveTarget({ port: "39886", base: "http://localhost:0" })).toThrow(
      "invalid --base: http://localhost:0 has no port a server can listen on",
    );
  });

  it("refuses a port that fetch and browsers refuse to use, for --port, its next port and --base", () => {
    expect(() => resolveTarget({ port: "6000" })).toThrow("--port is port 6000, one that fetch and browsers refuse to use; take another");
    expect(() => resolveTarget({ port: "5999" })).toThrow(/^the host daemon of --port is port 6000, one that fetch and browsers refuse/);
    expect(() => resolveTarget({ port: "39886", base: "http://127.0.0.1:10080/" })).toThrow(/^--base is port 10080, one that fetch/);
    expect(() => resolveTarget({ port: "39886", base: "http://127.0.0.1:10079/" })).toThrow(
      /^the host daemon of --base is port 10080, one that fetch/,
    );
    // An address without a port: http's and https's are no bad ports.
    expect(resolveTarget({ port: "39886", base: "http://test.example" }).daemonPort).toBe(81);
  });

  it("knows the ports Node's fetch refuses to use", async () => {
    for (const port of BAD_PORTS) {
      const error = await fetch(`http://127.0.0.1:${port}/`).then(
        () => null,
        (failure) => failure,
      );
      expect(error?.cause?.message, String(port)).toBe("bad port");
    }
  });

  it("refuses the server and the host daemon of the bb you work in, for --port, its next port and --base (#346)", () => {
    expect(LIVE_PORTS).toEqual([38886, 38887]);
    expect(LIVE_PORT).toBe(38886);
    // --port itself, and the throwaway bb's host daemon on the next one.
    expect(() => resolveTarget({ port: "38886" })).toThrow(/--port is port 38886, the bb you work in/);
    expect(() => resolveTarget({ port: "38887" })).toThrow(/--port is port 38887, the bb you work in/);
    expect(() => resolveTarget({ port: "38885" })).toThrow(/host daemon of --port is port 38886/);
    // --base at either port, by any name of the address.
    for (const host of ["127.0.0.1", "localhost", "[::1]", "0.0.0.0", "bb.test"]) {
      for (const port of [38886, 38887]) {
        expect(() => resolveTarget({ port: "39886", base: `http://${host}:${port}/` }), `${host}:${port}`).toThrow(
          new RegExp(`--base is port ${port}, the bb you work in`),
        );
      }
    }
    // The CLI's host daemon of a --base at 38885 would be the working bb's server.
    expect(() => resolveTarget({ port: "39886", base: "http://127.0.0.1:38885" })).toThrow(
      /host daemon of --base is port 38886/,
    );
    // Next to it, but none of its ports.
    expect(resolveTarget({ port: "38888" }).daemonPort).toBe(38889);
    expect(resolveTarget({ port: "39886", base: "http://127.0.0.1:38888" }).daemonPort).toBe(38889);
  });

  it("checks --base alone for a tool that starts no bb of its own (tools/repo-images.mjs, #424)", () => {
    expect(resolveTarget({ base: "http://127.0.0.1:40000/settings" })).toEqual({
      port: null,
      base: "http://127.0.0.1:40000",
      daemonPort: 40001,
    });
    for (const port of [38886, 38887]) {
      expect(() => resolveTarget({ base: `http://localhost:${port}` })).toThrow(new RegExp(`^--base is port ${port}, the bb you work in`));
    }
    expect(() => resolveTarget({ base: "http://127.0.0.1:38885" })).toThrow(/^the host daemon of --base is port 38886/);
    expect(() => resolveTarget({ base: "" })).toThrow("invalid --base: no address given");
    expect(() => resolveTarget({ base: "file:///tmp" })).toThrow(/no http or https address/);
    // Neither: no run.
    expect(() => resolveTarget({})).toThrow("invalid --port: undefined");
  });
});

describe("cliEnv (#346)", () => {
  // The environment of a thread of the bb you work in, with the user's own bb config.
  const user = {
    HOME: "/home/someone",
    PATH: "/usr/bin",
    BB_CLI: "/home/someone/.bb/app-versions/0.52.0/node_modules/bb-app/host-daemon/dist/bb",
    BB_DATA_DIR: "/home/someone/.bb",
    BB_SERVER_URL: "http://127.0.0.1:38886",
    BB_HOST_DAEMON_PORT: "38887",
    BB_THREAD_ID: "thr_abc",
    BB_PROJECT_ID: "proj_abc",
  };

  it("gives a --base run's CLI the test bb, a data directory of the run's own and the host daemon after --base", () => {
    const { base, daemonPort } = resolveTarget({ port: "39886", base: "http://127.0.0.1:40000/" });
    const dataDir = "/tmp/bb-livecheck-Abc123/cli";
    const env = cliEnv(user, { base, dataDir, daemonPort });
    expect(env).toEqual({
      HOME: "/home/someone",
      PATH: "/usr/bin",
      BB_SERVER_URL: "http://127.0.0.1:40000",
      BB_DATA_DIR: dataDir,
      BB_HOST_DAEMON_PORT: "40001",
      [GUARD_ENV]: "38886,38887",
      NODE_OPTIONS: preload,
    });
  });

  it("loads the guard into every Node process it starts, after NODE_OPTIONS of its own, keeping it off LIVE_PORTS and `guarded`", () => {
    const { base, daemonPort } = resolveTarget({ port: "39886", base: "http://127.0.0.1:40000/" });
    const env = cliEnv(
      { ...user, NODE_OPTIONS: "--max-old-space-size=4096", [GUARD_ENV]: "1234" },
      { base, dataDir: "/tmp/bb-livecheck-Abc123/cli", daemonPort, guarded: [38887, 39894] },
    );
    expect(env[GUARD_ENV]).toBe("38886,38887,39894");
    expect(env.NODE_OPTIONS).toBe(`--max-old-space-size=4096 ${preload}`);
  });

  it("guards a Node process of the run that is no bb command the same way, its BB_* untouched (guardEnv)", () => {
    const env = guardEnv({ PATH: "/usr/bin", BB_DATA_DIR: "/kept" }, [39894]);
    expect(env).toEqual({ PATH: "/usr/bin", BB_DATA_DIR: "/kept", [GUARD_ENV]: "38886,38887,39894", NODE_OPTIONS: preload });
    expect(guardEnv({}).LIVECHECK_GUARDED_PORTS).toBe("38886,38887");
  });

  it("names no data directory of the user's, and neither port of the bb you work in", () => {
    const { base, daemonPort } = resolveTarget({ port: "39886", base: "http://localhost:40000" });
    const env = cliEnv({ ...user, BB_DATA_DIR: undefined }, { base, dataDir: "/tmp/bb-livecheck-Abc123/cli", daemonPort });
    // Only the guard names them: as the ports to keep off.
    const values = Object.entries(env)
      .filter(([key]) => key !== GUARD_ENV)
      .map(([, value]) => value)
      .join("\n");
    expect(values).not.toMatch(/\/home\/someone\/\.bb/);
    expect(values).not.toMatch(/3888[67]/);
    expect(Object.keys(env).filter((key) => key.startsWith("BB_")).sort()).toEqual([
      "BB_DATA_DIR",
      "BB_HOST_DAEMON_PORT",
      "BB_SERVER_URL",
    ]);
  });

  it("gives the throwaway bb's CLI its data directory and host daemon", () => {
    const { port, daemonPort } = resolveTarget({ port: "39886" });
    const env = cliEnv(user, { base: `http://127.0.0.1:${port}`, dataDir: "/tmp/bb-livecheck-Abc123/data", daemonPort });
    expect([env.BB_SERVER_URL, env.BB_DATA_DIR, env.BB_HOST_DAEMON_PORT]).toEqual([
      "http://127.0.0.1:39886",
      "/tmp/bb-livecheck-Abc123/data",
      "39887",
    ]);
  });

  it("refuses a command without a data directory of the run's own, or one that would reach the bb you work in", () => {
    const base = "http://127.0.0.1:40000";
    expect(() => cliEnv(user, { base, dataDir: null, daemonPort: 40001 })).toThrow(/data directory of the run's own/);
    expect(() => cliEnv(user, { base, dataDir: "/tmp/x", daemonPort: undefined })).toThrow(/host daemon port/);
    expect(() => cliEnv(user, { base: undefined, dataDir: "/tmp/x", daemonPort: 40001 })).toThrow(/test bb's address/);
    expect(() => cliEnv(user, { base: "http://127.0.0.1:38886", dataDir: "/tmp/x", daemonPort: 40001 })).toThrow(/never goes/);
    expect(() => cliEnv(user, { base, dataDir: "/tmp/x", daemonPort: 38887 })).toThrow(/never goes/);
  });
});

describe("pageUrl (#346)", () => {
  const base = "http://127.0.0.1:39886";

  it("opens a route on base", () => {
    expect(pageUrl(base, "/settings/appearance")).toBe("http://127.0.0.1:39886/settings/appearance");
    expect(pageUrl(base, "/")).toBe("http://127.0.0.1:39886/");
    expect(pageUrl("https://test.example", "/threads/thr_1?x=1")).toBe("https://test.example/threads/thr_1?x=1");
  });

  it("refuses a route that leads off base", () => {
    expect(() => pageUrl(base, "@127.0.0.1:38886/")).toThrow(/leads to http:\/\/127\.0\.0\.1:38886, not/);
    expect(() => pageUrl(base, "@localhost/")).toThrow(/leads to http:\/\/localhost/);
    expect(() => pageUrl(base, ":38886/")).toThrow(/no address on/);
    expect(() => pageUrl(base, ".example.com/")).toThrow(/no address on/);
  });
});

describe("the browser's guard (#346)", () => {
  it("keeps the browser off both ports of the bb you work in, without a proxy", () => {
    expect(guardedPorts()).toEqual([38886, 38887]);
    expect(browserArgs()).toEqual([
      "--no-proxy-server",
      "--host-resolver-rules=MAP *:38886 ~NOTFOUND, MAP *:38887 ~NOTFOUND",
    ]);
  });

  it("adds the ports of LIVECHECK_BLOCK_PORTS, never takes one away", () => {
    expect(guardedPorts("39894, 39895,38886")).toEqual([38886, 38887, 39894, 39895]);
    expect(guardedPorts("")).toEqual([38886, 38887]);
    for (const value of ["abc", "0", "65536", "39894.5", "-1", "0x10"]) {
      expect(() => guardedPorts(value), value).toThrow(/LIVECHECK_BLOCK_PORTS/);
    }
    expect(browserArgs(guardedPorts("39894"))[1]).toBe(
      "--host-resolver-rules=MAP *:38886 ~NOTFOUND, MAP *:38887 ~NOTFOUND, MAP *:39894 ~NOTFOUND",
    );
  });

  it("refuses to launch without a port to keep it off", () => {
    expect(() => browserArgs([])).toThrow(/no ports/);
    expect(() => browserArgs([70000])).toThrow(/no ports/);
  });

  it("reads the port of an address as the browser does", () => {
    expect(portOf("http://127.0.0.1:38886/x")).toBe(38886);
    expect(portOf("http://localhost/")).toBe(80);
    expect(portOf("https://test.example/")).toBe(443);
    expect(portOf("wss://test.example/socket")).toBe(443);
    expect(portOf("ws://[::1]:38887/socket")).toBe(38887);
  });
});

describe("commandFailure (#347)", () => {
  // What bb 0.52's CLI wrote when the plugin's frontend did not build.
  const esbuild = [
    'Error: install failed: frontend bundle build for "i18n" failed: The package "@esbuild/linux-x64" could not be found, and is needed by esbuild.',
    "",
    "If you are installing esbuild with npm, make sure that you don't specify the",
    '"--no-optional" or "--omit=optional" flags. The "optionalDependencies" feature',
    'of "package.json" is used by esbuild to install the correct binary executable',
    "for your current platform.",
    "",
  ].join("\n");

  it("says how the command ended and the last lines of its stderr, in one line", () => {
    const text = commandFailure("bb plugin install", { status: 1, signal: null, stderr: esbuild });
    expect(text).toMatch(/^bb plugin install failed \(exit code 1\): Error: install failed: frontend bundle build/);
    expect(text).toContain('is needed by esbuild. | If you are installing esbuild');
    expect(text).toMatch(/for your current platform\.$/);
    expect(text).not.toContain("\n");
  });

  it("keeps the end of a long stderr, and says so", () => {
    const stderr = Array.from({ length: 40 }, (_, i) => `line ${i} ${"x".repeat(150)}`).join("\n");
    const text = commandFailure("bb thread create", { status: 2, stderr });
    expect(text).toMatch(/^bb thread create failed \(exit code 2\): …/);
    expect(text).toMatch(/line 39 x+$/);
    expect(text).not.toContain("line 33");
    expect(text.length).toBeLessThan(560);
  });

  it("says how it ended when it wrote nothing", () => {
    expect(commandFailure("git", { status: null, signal: "SIGKILL", stderr: "" })).toBe("git failed (killed by SIGKILL)");
    expect(commandFailure("bb machine list", { status: 3 })).toBe("bb machine list failed (exit code 3)");
  });
});

describe("coverage", () => {
  it("is the share of translated text nodes in percent", () => {
    expect(coverage(90, 10)).toBe(90);
    expect(coverage(1, 2)).toBeCloseTo(33.333, 3);
    expect(coverage(5, 0)).toBe(100);
  });

  it("is 0 for a screen without text, not NaN", () => {
    expect(coverage(0, 0)).toBe(0);
  });
});

describe("collecting a language", () => {
  const scanned = (translated, left, clipped = []) => ({ translated, left, clipped });

  it("adds up the screens and counts every English string where it was seen", () => {
    const result = newLocaleResult();
    noteScan(result, "home", scanned(10, ["Hello", "World", "Hello"]));
    noteScan(result, "settings", scanned(20, ["Hello"]));
    expect(result).toMatchObject({ translated: 30, english: 4 });
    expect(result.screens).toEqual([
      { screen: "home", translated: 10, english: 3 },
      { screen: "settings", translated: 20, english: 1 },
    ]);
    expect(result.left.get("Hello")).toEqual({ count: 3, screens: ["home", "settings"] });
    expect(result.left.get("World")).toEqual({ count: 1, screens: ["home"] });
  });

  it("names at most three screens of an English string", () => {
    const result = newLocaleResult();
    for (const screen of ["a", "b", "c", "d"]) noteScan(result, screen, scanned(1, ["Hello"]));
    expect(result.left.get("Hello")).toEqual({ count: 4, screens: ["a", "b", "c"] });
  });

  it("keeps the first screen a label was clipped on", () => {
    const result = newLocaleResult();
    const label = { text: "Einstellungen", width: 40, needed: 80 };
    noteScan(result, "settings", scanned(1, [], [label]));
    noteClipped(result, "settings@1100", [{ ...label, width: 30 }, { text: "Ordner", width: 20, needed: 30 }]);
    expect([...result.clipped.values()]).toEqual([
      { text: "Einstellungen", width: 40, needed: 80, screen: "settings" },
      { text: "Ordner", width: 20, needed: 30, screen: "settings@1100" },
    ]);
    // Clipped labels of the narrow window are not a screen of their own.
    expect(result.screens).toHaveLength(1);
  });

  it("keeps clipped placeholders apart from clipped labels, each on its first screen (#336)", () => {
    const result = newLocaleResult();
    const key = { text: "Ключ API", english: "API key", width: 34, needed: 73 };
    noteScan(result, "settings_plugins_bb_harness-key@390", { ...scanned(3, []), placeholders: [key] });
    notePlaceholders(result, "settings_plugins_bb_harness-key@1100", [
      { ...key, width: 30 },
      { text: "Заметка", english: "Note", rows: 1, lines: 2 },
    ]);
    // A scan without placeholders, as the trigger of a menu gives.
    noteScan(result, "home", scanned(1, []));
    notePlaceholders(result, "home@1100", undefined);
    expect([...result.placeholders.values()]).toEqual([
      { ...key, screen: "settings_plugins_bb_harness-key@390" },
      { text: "Заметка", english: "Note", rows: 1, lines: 2, screen: "settings_plugins_bb_harness-key@1100" },
    ]);
    expect(result.clipped.size).toBe(0);
  });
});

describe("buildReport", () => {
  it("says whether the throwaway bb's plugin build toolchain was seeded, and whether bb downloaded one (#425)", () => {
    const base = { bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: {} };
    expect(buildReport(base).toolchain).toBeUndefined();
    const seeded = { seeded: true, name: "toolchain-0.28.2-4.3.0-4.3.0-4.3.0", from: "/cache/x", target: "/data/plugins/x" };
    expect(buildReport({ ...base, toolchain: seeded }).toolchain).toEqual({ seeded: true, name: seeded.name });
    expect(buildReport({ ...base, toolchain: { ...seeded, downloaded: false } }).toolchain).toEqual({
      seeded: true,
      name: seeded.name,
      downloaded: false,
    });
    expect(buildReport({ ...base, toolchain: { seeded: false, code: "unchecked-bb", reason: "no seed", downloaded: true } }).toolchain).toEqual({
      seeded: false,
      code: "unchecked-bb",
      reason: "no seed",
      downloaded: true,
    });
  });

  const collected = () => {
    const result = newLocaleResult();
    noteScan(result, "home", { translated: 9, left: ["Hello", "World", "World"], clipped: [] });
    noteClipped(result, "home@1100", [{ text: "Start", width: 10, needed: 20 }]);
    return result;
  };

  const phone = () => {
    const result = newLocaleResult();
    noteScan(result, "home@390", { translated: 4, left: ["Hello"], clipped: [] });
    return result;
  };

  it("writes the report the gate and report.md read", () => {
    const report = buildReport({
      bbApp: "0.51.0",
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [{ id: "thr_1", provider: "codex", title: "Plan only", state: "idle", args: ["--plan"], prompt: "x" }],
      results: { de: { ...collected(), compact: phone() } },
      phoneWidth: 390,
    });
    expect(report).toEqual({
      bbApp: "0.51.0",
      complete: true,
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [{ id: "thr_1", provider: "codex", title: "Plan only", state: "idle" }],
      locales: {
        de: {
          coverage: 75,
          translatedNodes: 9,
          englishNodes: 3,
          screens: [{ screen: "home", translated: 9, english: 3 }],
          english: [
            { text: "World", count: 2, screens: ["home"] },
            { text: "Hello", count: 1, screens: ["home"] },
          ],
          clipped: [{ text: "Start", width: 10, needed: 20, screen: "home@1100" }],
          clippedNested: [],
          clippedPlaceholders: [],
          titles: { checked: 0, translated: 0, english: [] },
        },
      },
      compact: {
        width: 390,
        locales: {
          de: {
            coverage: 80,
            translatedNodes: 4,
            englishNodes: 1,
            screens: [{ screen: "home@390", translated: 4, english: 1 }],
            english: [{ text: "Hello", count: 1, screens: ["home@390"] }],
            clipped: [],
            clippedNested: [],
            clippedPlaceholders: [],
            titles: { checked: 0, translated: 0, english: [] },
          },
        },
      },
    });
    expect(JSON.parse(JSON.stringify(report))).toEqual(report);
    expect(renderMarkdown(report)).toContain("| de | 75.0 % | 2 | 1 | 0 |");
    expect(renderMarkdown(report)).toContain("| de@390 | 80.0 % | 1 | 0 | 0 |");
    expect(evaluate(report, null).failures).toEqual(["de: 1 clipped label(s)"]);
  });

  it("lists the clipped placeholders of every layout apart (#336)", () => {
    const result = newLocaleResult();
    noteScan(result, "home", { translated: 2, left: [], clipped: [] });
    const phoneResult = newLocaleResult();
    const key = { text: "API-Schlüssel", english: "API key", width: 19, needed: 105 };
    noteScan(phoneResult, "settings_plugins_bb_harness-key@390", { translated: 4, left: [], clipped: [], placeholders: [key] });
    const report = buildReport({
      bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: { ...result, compact: phoneResult } }, phoneWidth: 390,
    });
    expect(report.locales.de.clippedPlaceholders).toEqual([]);
    expect(report.compact.locales.de.clippedPlaceholders).toEqual([{ ...key, screen: "settings_plugins_bb_harness-key@390" }]);
    expect(report.compact.locales.de.clipped).toEqual([]);
    expect(evaluate(report, null).failures).toEqual([]);
    expect(mergeReports([report]).compact.locales.de.clippedPlaceholders).toEqual(report.compact.locales.de.clippedPlaceholders);
  });

  it("has no phone section when no language has a phone result", () => {
    const report = buildReport({ bbApp: "x", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: collected() } });
    expect(report.compact).toBeUndefined();
    expect(evaluate(report, null).failures).toContain("de: the phone layout was not checked");
  });

  it("rounds the coverage to one decimal", () => {
    const result = newLocaleResult();
    noteScan(result, "home", { translated: 2, left: ["Hello"], clipped: [] });
    const report = buildReport({ bbApp: "x", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: result } });
    expect(report.locales.de.coverage).toBe(66.7);
  });

  it("keeps the dialogs of a local run in a section of their own", () => {
    const dialogs = newLocaleResult();
    noteScan(dialogs, "thread-delete", { translated: 3, left: ["Its"], clipped: [{ text: "Löschen", width: 30, needed: 50 }] });
    const plain = { ...collected(), compact: phone() };
    const report = buildReport({
      bbApp: "0.51.0",
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [],
      results: { de: { ...plain, dialogs } },
      phoneWidth: 390,
      dialogs: {
        width: 1500,
        planned: ["thread-delete", "approval"],
        threads: [{ id: "thr_2", provider: "claude-code", title: "Approval", state: "active", prompt: "x" }],
        problems: [],
      },
    });
    const without = buildReport({
      bbApp: "0.51.0", problems: [], routes: 1, threadsPlanned: 3, threads: [], results: { de: plain }, phoneWidth: 390,
    });
    expect(without.dialogs).toBeUndefined();
    expect(report.locales).toEqual(without.locales);
    expect(report.compact).toEqual(without.compact);
    expect(report.complete).toBe(true);
    expect(report.dialogs).toEqual({
      width: 1500,
      planned: ["thread-delete", "approval"],
      threads: [{ id: "thr_2", provider: "claude-code", title: "Approval", state: "active" }],
      problems: [],
      locales: {
        de: {
          coverage: 75,
          translatedNodes: 3,
          englishNodes: 1,
          screens: [{ screen: "thread-delete", translated: 3, english: 1 }],
          english: [{ text: "Its", count: 1, screens: ["thread-delete"] }],
          clipped: [{ text: "Löschen", width: 30, needed: 50, screen: "thread-delete" }],
          clippedNested: [],
          clippedPlaceholders: [],
          titles: { checked: 0, translated: 0, english: [] },
        },
      },
    });
    const text = renderMarkdown(report);
    expect(text).toContain("## Dialogs (local run only)");
    expect(text).toContain("2 dialogs and menus per language at 1500px, 1 agent thread(s) of their own");
    expect(text).toContain("| de | 1 of 2 | 75.0 % | 1 | 1 | 0 | 0 |");
    expect(text).toContain('### de dialogs: clipped labels\n\n- "Löschen" on thread-delete (30px, needs 50px)');
    expect(text).toContain("<details><summary>de dialogs: most frequent English strings left</summary>\n\n- 1× Its");
    // The main table comes first and is the same with or without dialogs.
    expect(text.startsWith(renderMarkdown(without).split("\n<details>")[0])).toBe(true);
    expect(renderMarkdown(without)).not.toContain("Dialogs");
    expect(text).not.toContain("Not checked");
    // The gate never sees them: the same verdict as without the dialogs.
    expect(evaluate(report, null)).toEqual(evaluate(without, null));
  });

  it("lists the dialogs that could not be checked in their section, apart from the screens", () => {
    const report = buildReport({
      bbApp: "0.51.0",
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [],
      results: { de: { ...collected(), compact: phone() } },
      phoneWidth: 390,
      dialogs: { width: 1500, planned: ["dialog-approval"], threads: [], problems: ["dialogs: not prepared: boom"] },
    });
    // The screens were all checked: the gate judges them alone.
    expect(report.complete).toBe(true);
    expect(report.problems).toEqual([]);
    expect(evaluate(report, null).failures).toEqual(["de: 1 clipped label(s)"]);
    expect(report.dialogs).toMatchObject({ problems: ["dialogs: not prepared: boom"], locales: {} });
    const text = renderMarkdown(report);
    expect(text).not.toContain("### Not checked");
    expect(text).toContain("### Dialog problems\n\nDialogs not checked, or left open by the run:\n\n- dialogs: not prepared: boom");
  });

  it("is incomplete with a problem, also when no language was checked", () => {
    const report = buildReport({
      bbApp: "0.51.0",
      problems: ["aborted: Error: port 39886 or 39887 is in use"],
      routes: 20,
      threadsPlanned: 0,
      threads: [],
      results: {},
    });
    expect(report).toMatchObject({ complete: false, locales: {} });
    expect(renderMarkdown(report)).toContain("### Not checked\n\nThe numbers above are incomplete:\n\n- aborted:");
    expect(evaluate(report, null).failures.join(" ")).toMatch(/could not be checked \(1 problems/);
  });
});

describe("mergeReports", () => {
  it("merges single-language reports in the expected order", () => {
    const merged = mergeReports([one("ru"), one("de"), one("zh-CN")], ["de", "ru", "zh-CN"]);
    expect(merged.complete).toBe(true);
    expect(merged.problems).toEqual([]);
    expect(Object.keys(merged.locales)).toEqual(["de", "ru", "zh-CN"]);
    expect(merged).toMatchObject({ bbApp: "0.51.0", routes: 20, threadsPlanned: 0 });
    expect(merged.compact.width).toBe(390);
    expect(Object.keys(merged.compact.locales)).toEqual(["de", "ru", "zh-CN"]);
  });

  it("gates the phone row of every language after merging", () => {
    const merged = mergeReports(
      [one("de", {}, {}, { clipped: [{ text: "Einstellungen", screen: "settings@390", width: 40, needed: 80 }] }), one("ru")],
      ["de", "ru"],
    );
    expect(evaluate(merged, null).failures).toEqual(["de@390: 1 clipped label(s)"]);
    const noPhone = one("ru");
    delete noPhone.compact;
    expect(evaluate(mergeReports([one("de"), noPhone], ["de", "ru"]), null).failures).toEqual(["ru@390: not checked"]);
  });

  it("flags phone layouts of different widths", () => {
    const merged = mergeReports([one("de"), one("ru", { compact: { width: 375, locales: { ru: entry() } } })]);
    expect(merged.problems).toEqual(["ru: phone checked at 375px, not 390px"]);
  });

  it("does not let one job's phone row replace another's", () => {
    const clipped = [{ text: "Einstellungen", screens: ["home@390"] }];
    const stray = one("ru", { compact: { width: 390, locales: { ru: entry(), de: entry() } } });
    const merged = mergeReports([one("de", {}, {}, { clipped }), stray]);
    expect(merged.compact.locales.de.clipped).toEqual(clipped);
    expect(merged.problems).toEqual(["ru: phone row de@390 without its language"]);
    expect(evaluate(merged, null).failures.length).toBeGreaterThan(0);
  });

  it("does not let another job's phone row stand in for a missing one", () => {
    const de = one("de");
    delete de.compact;
    const stray = one("ru", { compact: { width: 390, locales: { ru: entry(), de: entry() } } });
    const merged = mergeReports([de, stray]);
    expect(merged.compact.locales.de).toBeUndefined();
    expect(evaluate(merged, null).failures.join(" ")).toMatch(/de@390: not checked/);
  });

  it("flags a language reported twice on the phone", () => {
    const merged = mergeReports([one("de"), one("de")]);
    expect(merged.problems).toEqual(["de: reported twice", "de@390: reported twice"]);
  });

  it("marks a missing language as a problem", () => {
    const merged = mergeReports([one("de")], ["de", "ru"]);
    expect(merged.complete).toBe(false);
    expect(merged.problems).toEqual(["ru: no report (the live check of this language did not finish)"]);
    expect(evaluate(merged, null).failures.join(" ")).toMatch(/could not be checked/);
  });

  it("keeps the problems of a language and says which language they belong to", () => {
    const merged = mergeReports(
      [
        one("de"),
        one("ru", { complete: false, problems: ["ru settings@1500: no translated label appeared", "aborted: boom"] }),
      ],
      ["de", "ru"],
    );
    expect(merged.complete).toBe(false);
    expect(merged.problems).toEqual(["ru settings@1500: no translated label appeared", "ru: aborted: boom"]);
  });

  it("fails an unreadable report and keeps the other languages", () => {
    const merged = mergeReports([one("de")], ["de", "ru"], [{ locale: "ru", error: "Unexpected end of JSON input" }]);
    expect(merged.complete).toBe(false);
    expect(merged.problems).toEqual(["ru: report.json unreadable (Unexpected end of JSON input)"]);
    expect(Object.keys(merged.locales)).toEqual(["de"]);
  });

  it("reports every expected language when no report arrived", () => {
    const merged = mergeReports([], ["de", "ru"]);
    expect(merged.complete).toBe(false);
    expect(merged.problems).toHaveLength(2);
  });

  it("flags reports from different bb versions", () => {
    const merged = mergeReports([one("de"), one("ru", { bbApp: "0.50.1" })]);
    expect(merged.problems).toEqual(["ru: checked on bb 0.50.1, not 0.51.0"]);
    expect(merged.complete).toBe(false);
  });

  it("leaves the dialogs of a local run out of the merged report", () => {
    const dialogs = { width: 1500, planned: ["thread-delete"], threads: [], locales: { de: entry({ coverage: 10 }) } };
    const merged = mergeReports([one("de", { dialogs }), one("ru")], ["de", "ru"]);
    expect(merged.dialogs).toBeUndefined();
    expect(merged).toEqual(mergeReports([one("de"), one("ru")], ["de", "ru"]));
  });

  it("keeps the coverage comparison per language", () => {
    const merged = mergeReports([one("de", {}, { coverage: 80 }), one("ru")], ["de", "ru"]);
    const baseline = mergeReports([one("de", {}, { coverage: 85 }), one("ru")]);
    const result = evaluate(merged, baseline);
    expect(result.failures).toEqual([
      "de: coverage dropped by 5 points (85 % → 80 %); more than 2 points needs the `coverage-drop-ok` label",
    ]);
    expect(evaluate(merged, baseline, { allowDrop: true }).failures).toEqual([]);
  });
});

describe("renderMarkdown", () => {
  it("renders the summary table, clipped labels and English left", () => {
    const merged = mergeReports(
      [one("de", {}, { clipped: [{ text: "Einstellungen", screen: "settings", width: 40, needed: 80 }] }), one("ru")],
      ["de", "ru"],
    );
    const text = renderMarkdown(merged);
    expect(text).toContain("## Live check on bb 0.51.0");
    expect(text).toContain(
      "Checked 20 desktop and 20 phone (390px) screens per language (20 routes planned, 0 of 0 agent threads).",
    );
    expect(text).toContain(
      "| Language | Coverage of visible labels | English strings left | Clipped labels | Clipped in child elements | Clipped placeholders | Window titles translated |",
    );
    expect(text).toContain("| de | 90.0 % | 1 | 1 | 0 | 0 | – |\n| de@390 | 90.0 % | 1 | 0 | 0 | 0 | – |\n| ru | 90.0 % | 1 | 0 | 0 | 0 | – |");
    expect(text).toContain('- "Einstellungen" on settings (40px, needs 80px)');
    expect(text).toContain("- 3× Hello");
    expect(text).not.toContain("Not checked");
  });

  it("says a clipped label's heights where its height cuts it (#382)", () => {
    const clipped = [
      { text: "Einstellungen", screen: "settings", width: 40, needed: 80 },
      { text: "Den Nutzer unerbittlich ausfragen.", screen: "extensions_skills", width: 461, needed: 461, height: 40, neededHeight: 60, widthCut: false },
      { text: "Ordner", screen: "home", width: 20, needed: 30, height: 16, neededHeight: 32, widthCut: true },
      // Wider than its box, which scrolls sideways: only its height cuts it.
      { text: "Pfad", screen: "home", width: 82, needed: 88, height: 20, neededHeight: 40, widthCut: false },
      // A report of an older run, without `widthCut`.
      { text: "Alt", screen: "home", width: 20, needed: 30, height: 16, neededHeight: 32 },
    ];
    const text = renderMarkdown(mergeReports([one("de", {}, { clipped }), one("ru")], ["de", "ru"]));
    expect(text).toContain(
      "### de: clipped labels\n\n" +
        '- "Einstellungen" on settings (40px, needs 80px)\n' +
        '- "Den Nutzer unerbittlich ausfragen." on extensions_skills (40px high, needs 60px)\n' +
        '- "Ordner" on home (20px, needs 30px; 16px high, needs 32px)\n' +
        '- "Pfad" on home (20px high, needs 40px)\n' +
        '- "Alt" on home (20px, needs 30px; 16px high, needs 32px)\n',
    );
  });

  it("lists clipped placeholders in a section of their own, inputs and textareas (#336)", () => {
    const clippedPlaceholders = [
      { text: "Ключ API", english: "API key", screen: "settings_plugins_bb_harness-key@390", width: 34, needed: 73 },
      { text: "Ваш ответ…", english: "Type your own answer…", screen: "home@390", rows: 1, lines: 2 },
      { text: "Заметки", english: "Notes", screen: "home@390", rows: 2, lines: 3 },
    ];
    const text = renderMarkdown(mergeReports([one("ru", {}, {}, { clippedPlaceholders })], ["ru"]));
    expect(text).toContain("| ru | 90.0 % | 1 | 0 | 0 | 0 | – |\n| ru@390 | 90.0 % | 1 | 0 | 0 | 3 | – |");
    expect(text).toContain(
      "### ru@390: clipped placeholders (not in the CI gate yet)\n\n" +
        '- "Ключ API" (English "API key") on settings_plugins_bb_harness-key@390 (34px, needs 73px)\n' +
        '- "Ваш ответ…" (English "Type your own answer…") on home@390 (1 line, needs 2)\n' +
        '- "Заметки" (English "Notes") on home@390 (2 lines, needs 3)\n',
    );
    expect(text).not.toContain("### ru@390: clipped labels");
    expect(text).not.toContain("### ru: clipped placeholders");
  });

  it("lists clipped labels in child elements in a section of their own (#72), and noteScan collects them", () => {
    const clippedNested = [
      { text: "Das Eingabefeld von bb: das Prompt-Feld mit Rich Text.", screen: "extensions_plugins", width: 300, needed: 300, height: 40, neededHeight: 60, widthCut: false },
    ];
    const text = renderMarkdown(mergeReports([one("de", {}, { clippedNested })], ["de"]));
    expect(text).toContain("| de | 90.0 % | 1 | 0 | 1 | 0 | – |\n| de@390 | 90.0 % | 1 | 0 | 0 | 0 | – |");
    expect(text).toContain(
      "### de: clipped labels in child elements\n\n" +
        '- "Das Eingabefeld von bb: das Prompt-Feld mit Rich Text." on extensions_plugins (40px high, needs 60px)\n',
    );
    expect(text).not.toContain("### de: clipped labels\n");
    const result = newLocaleResult();
    const label = { text: "Beschreibung", width: 100, needed: 100, height: 20, neededHeight: 40, widthCut: false };
    noteScan(result, "extensions_plugins", { translated: 1, left: [], clipped: [], nested: [label], placeholders: [] });
    noteScan(result, "extensions_plugins@1100", { translated: 1, left: [], clipped: [], nested: [label], placeholders: [] });
    const built = buildReport({ bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: result } });
    expect(built.locales.de.clippedNested).toEqual([{ ...label, screen: "extensions_plugins" }]);
    expect(built.locales.de.clipped).toEqual([]);
  });

  it("counts the window titles apart from the labels, and lists those left English (#110)", () => {
    const result = newLocaleResult();
    noteScan(result, "settings_appearance", { translated: 5, left: [], clipped: [] });
    noteTitle(result, "settings_appearance", { state: "translated", title: "Darstellung · Einstellungen", english: "Appearance · Settings" });
    noteTitle(result, "extensions_skills", { state: "english", title: "Browse · Skills", covered: false });
    noteTitle(result, "extensions_skills-x", { state: "english", title: "Browse · Skills", covered: false });
    noteTitle(result, "settings_keyboard", { state: "english", title: "Keyboard · Settings", covered: true });
    // Neither a thread's title nor one without English counts.
    noteTitle(result, "thread-thr_1", { state: "thread", title: "Plan only", english: "Plan only" });
    noteTitle(result, "home", { state: "kept", title: "bb" });
    noteTitle(result, "blank", null);
    const report = buildReport({ bbApp: "0.52.0", problems: [], routes: 3, threadsPlanned: 0, threads: [], results: { de: result } });
    expect(report.locales.de.titles).toEqual({
      checked: 4,
      translated: 1,
      english: [
        { text: "Browse · Skills", screens: ["extensions_skills", "extensions_skills-x"], covered: false },
        { text: "Keyboard · Settings", screens: ["settings_keyboard"], covered: true },
      ],
    });
    // The labels' coverage is the screens' alone.
    expect(report.locales.de).toMatchObject({ coverage: 100, translatedNodes: 5, englishNodes: 0 });
    const text = renderMarkdown(report);
    expect(text).toContain("| de | 100.0 % | 0 | 0 | 0 | 0 | 1 of 4 |");
    expect(text).toContain(
      "### de: window titles left English\n\n" +
        '- "Browse · Skills" on extensions_skills, extensions_skills-x (no entry)\n' +
        '- "Keyboard · Settings" on settings_keyboard (an entry holds, not translated)\n',
    );
    expect(evaluate(report, null).notes).toContain(
      "Window titles left English (distinct titles), not counted by this check (#110): de 2; see report.md.",
    );
    // The same title covered on one screen and not on another (a screen bb moved) is listed twice.
    const moved = newLocaleResult();
    noteTitle(moved, "settings_appearance", { state: "english", title: "Appearance · Settings", covered: true });
    noteTitle(moved, "appearance", { state: "english", title: "Appearance · Settings", covered: false });
    const both = buildReport({ bbApp: "0.52.0", problems: [], routes: 2, threadsPlanned: 0, threads: [], results: { de: moved } });
    expect(both.locales.de.titles.english).toEqual([
      { text: "Appearance · Settings", screens: ["settings_appearance"], covered: true },
      { text: "Appearance · Settings", screens: ["appearance"], covered: false },
    ]);
    expect(evaluate(both, null).notes).toContain(
      "Window titles left English (distinct titles), not counted by this check (#110): de 1; see report.md.",
    );
    expect(evaluate(report, null).failures).toEqual(["de: the phone layout was not checked"]);
  });

  it("shows a range when languages checked a different number of screens", () => {
    const merged = mergeReports([one("de"), one("ru", {}, { screens: [] })]);
    expect(renderMarkdown(merged)).toContain("Checked 0–20 desktop and 20 phone (390px) screens per language");
    const desktopOnly = one("de");
    delete desktopOnly.compact;
    expect(renderMarkdown(mergeReports([desktopOnly]))).toContain("Checked 20 screens per language");
  });

  it("lists what could not be checked", () => {
    const text = renderMarkdown(mergeReports([one("de")], ["de", "ru"]));
    expect(text).toContain("### Not checked");
    expect(text).toContain("- ru: no report");
  });
});

describe("gate with --reports", () => {
  let dir;
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  it("reads each artifact on its own and names the language of a broken one", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-gate-"));
    const write = (name, text) => {
      mkdirSync(join(dir, name), { recursive: true });
      if (text !== undefined) writeFileSync(join(dir, name, "report.json"), text);
    };
    write("livecheck-de", JSON.stringify(one("de")));
    write("livecheck-ru", '{"bbApp": "0.51');
    write("livecheck-zh-CN");
    write("livecheck-ja", "[]");
    const { reports, broken } = readReports(dir);
    expect(reports.map((report) => Object.keys(report.locales))).toEqual([["de"]]);
    expect(broken.map(({ locale }) => locale)).toEqual(["ja", "ru", "zh-CN"]);
  });

  it("merges the matrix reports and writes the merged report", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-gate-"));
    for (const code of ["de", "ru"]) {
      mkdirSync(join(dir, "reports", `livecheck-${code}`), { recursive: true });
      writeFileSync(join(dir, "reports", `livecheck-${code}`, "report.json"), JSON.stringify(one(code)));
    }
    const gate = join(import.meta.dirname, "livecheck-gate.mjs");
    const env = { ...process.env, GITHUB_RUN_ID: "", GITHUB_STEP_SUMMARY: "" };
    execFileSync(process.execPath, [
      gate, "--reports", join(dir, "reports"), "--expect", "de,ru",
      "--merged", join(dir, "merged"), "--comment", join(dir, "comment.md"),
    ], { env });
    const merged = JSON.parse(readFileSync(join(dir, "merged", "report.json"), "utf8"));
    expect(Object.keys(merged.locales)).toEqual(["de", "ru"]);
    const comment = readFileSync(join(dir, "comment.md"), "utf8");
    expect(comment).toContain("✅ Live check passed");
    expect(comment).toContain("| de | 90.0 % | 1 | 0 |");

    writeFileSync(join(dir, "reports", "livecheck-ru", "report.json"), "{");
    let status = 0;
    try {
      execFileSync(process.execPath, [
        gate, "--reports", join(dir, "reports"), "--expect", "de,ru,zh-CN",
        "--comment", join(dir, "failed.md"),
      ], { env, stdio: "ignore" });
    } catch (error) {
      status = error.status;
    }
    expect(status).toBe(1);
    const failed = readFileSync(join(dir, "failed.md"), "utf8");
    expect(failed).toContain("❌ Live check failed");
    expect(failed).toContain("| de | 90 % |");
    expect(failed).toContain("- ru: report.json unreadable");
    expect(failed).toContain("- zh-CN: no report");
  });
});

// ---------------------------------------------------------------------------
// The popover pass (#132) and the plugin's collection (#133)
// ---------------------------------------------------------------------------

describe("the popover pass and the plugin's collection in the report", () => {
  const popovers = (screen, scanned, extra = {}) => {
    const result = newPopoverResult();
    noteScan(result, screen, { clipped: [], nested: [], placeholders: [], ...scanned });
    result.opened.menu = 1;
    Object.assign(result, extra);
    return result;
  };
  const results = () => {
    const desktop = newLocaleResult();
    noteScan(desktop, "home", { translated: 9, left: ["Hello"], clipped: [] });
    const phone = newLocaleResult();
    noteScan(phone, "home@390", { translated: 4, left: [], clipped: [] });
    return {
      ru: {
        ...desktop,
        compact: phone,
        popovers: {
          ...popovers("home~menu-theme", { translated: 3, left: ["Nord"], clipped: [{ text: "Тёмная", width: 40, needed: 60 }] }, {
            skipped: { "skip list": 2 },
            unopened: { "opened nothing": 1 },
            notOpened: [{ label: "Search", screen: "settings", why: "opened nothing" }],
            seconds: 12.4,
          }),
          compact: popovers("home~dialog-model@390", { translated: 2, left: [] }),
        },
      },
    };
  };
  const meta = { mode: "full", limits: { perScreen: 12, perLayout: 150, hover: 4, context: 2, submenus: 2 }, problems: ["ru home~menu-x@1500: the popup did not close"] };
  const collected = { problems: [], locales: { ru: { total: 2, strings: [{ text: "Codex", count: 3, extra: 1 }, { text: "Merge base", count: 1 }] } } };

  it("keeps the popovers and the collection apart from the screens", () => {
    const base = { bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], phoneWidth: 390 };
    const plain = buildReport({ ...base, results: results() });
    const report = buildReport({ ...base, results: results(), popovers: meta, collected });
    // The screens' numbers, the gate's, are the same with and without them.
    expect(report.locales).toEqual(plain.locales);
    expect(report.compact).toEqual(plain.compact);
    expect(report.complete).toBe(true);
    expect(plain.popovers).toBeUndefined();
    expect(report.popovers).toMatchObject({
      mode: "full",
      problems: meta.problems,
      locales: { ru: { coverage: 75, translatedNodes: 3, englishNodes: 1, opened: { menu: 1 }, skipped: { "skip list": 2 }, unopened: { "opened nothing": 1 }, seconds: 12 } },
      compact: { width: 390, locales: { ru: { coverage: 100, opened: { menu: 1 } } } },
    });
    expect(report.popovers.locales.ru.titles).toBeUndefined();
    expect(report.popovers.locales.ru.clipped).toEqual([{ text: "Тёмная", width: 40, needed: 60, screen: "home~menu-theme" }]);
    expect(report.collected).toEqual({ problems: [], locales: { ru: { total: 2, strings: [{ text: "Codex", count: 3 }, { text: "Merge base", count: 1 }] } } });
  });

  it("renders them in sections of their own", () => {
    const report = buildReport({ bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], phoneWidth: 390, results: results(), popovers: meta, collected });
    const text = renderMarkdown(report);
    expect(text).toContain("## Popovers (not in the CI gate yet)");
    expect(text).toContain("| ru | 1 | 75.0 % | 1 | 1 | 0 | 0 | 2 | 1 | 12 s |\n| ru@390 | 1 | 100.0 % | 0 | 0 | 0 | 0 | 0 | 0 | 0 s |");
    expect(text).toContain("### Popover problems");
    expect(text).toContain('- "Тёмная" on home~menu-theme (40px, needs 60px)');
    expect(text).toContain("- 1× Nord (home~menu-theme)");
    expect(text).toContain('ru popovers: scored 1 menu; left closed 2 skip list; nothing to score 1 opened nothing; of those "Search" on settings (opened nothing).');
    expect(text).toContain("## Untranslated strings the plugin collected (not in the CI gate)");
    expect(text).toContain("| ru | 2 |");
    expect(text).toContain("- 3× Codex");
    // Neither section moves the screens' table.
    expect(text.indexOf("## Popovers")).toBeGreaterThan(text.indexOf("| ru@390 | "));
  });

  it("merges them from the language jobs, each job's own rows", () => {
    const base = { bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], phoneWidth: 390 };
    const ru = buildReport({ ...base, results: results(), popovers: meta, collected });
    const de = JSON.parse(JSON.stringify(ru).replaceAll('"ru"', '"de"').replaceAll("ru home", "de home"));
    // A stray row of another language in a job's report is not taken.
    de.popovers.locales.ru = { coverage: 1 };
    const merged = mergeReports([ru, de], ["de", "ru"]);
    expect(Object.keys(merged.popovers.locales)).toEqual(["de", "ru"]);
    expect(merged.popovers.locales.ru.coverage).toBe(75);
    expect(Object.keys(merged.popovers.compact.locales)).toEqual(["de", "ru"]);
    expect(merged.popovers.problems).toEqual(["ru home~menu-x@1500: the popup did not close", "de home~menu-x@1500: the popup did not close"]);
    expect(Object.keys(merged.collected.locales)).toEqual(["de", "ru"]);
    expect(merged.complete).toBe(true);
    expect(mergeReports([one("ru")], ["ru"]).popovers).toBeUndefined();
  });

  it("names a job whose pass has another mode or phone width (review of #450)", () => {
    const base = { bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], phoneWidth: 390 };
    const ru = buildReport({ ...base, results: results(), popovers: meta, collected });
    const de = JSON.parse(JSON.stringify(ru).replaceAll('"ru"', '"de"').replaceAll("ru home", "de home"));
    de.popovers.mode = "sample";
    de.popovers.compact.width = 375;
    const merged = mergeReports([ru, de], ["de", "ru"]);
    expect(merged.popovers).toMatchObject({ mode: "full", mixed: true });
    expect(merged.popovers.problems).toEqual(["ru home~menu-x@1500: the popup did not close", "de: popover pass sample@375, not full@390", "de home~menu-x@1500: the popup did not close"]);
    // A third job like the first is no problem.
    const es = JSON.parse(JSON.stringify(ru).replaceAll('"ru"', '"es"').replaceAll("ru home", "es home"));
    expect(mergeReports([ru, de, es], ["de", "es", "ru"]).popovers.problems.filter((item) => item.includes("popover pass"))).toEqual([
      "de: popover pass sample@375, not full@390",
    ]);
  });
});
