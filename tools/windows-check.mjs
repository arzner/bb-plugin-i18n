#!/usr/bin/env node
/**
 * The plugin on a bb of this machine's own OS, installed as a user installs
 * it (#482): made for a native Windows runner, and runs the same on Linux
 * and macOS, so that a Windows result can be compared with one of Linux.
 *
 * It starts a throwaway bb (bb-app's launcher, its own data directory and
 * port, the first-run guide marked done with BB_SKIP_ONBOARDING), installs
 * the plugin from `--source` (an entry of `bb plugin install`, normally
 * `git:<repository>@<ref>`) the way bb's CLI installs it: bb clones it,
 * downloads its own build toolchain and builds the plugin on this machine.
 * Then the plugin's CLI must answer (`bb i18n stats`, `bb i18n translate`).
 *
 * Usage:
 *   node tools/windows-check.mjs --bb-app <dir> --source <entry> [options]
 *
 *   --bb-app <dir>   the unpacked bb-app package to run
 *   --source <entry> what `bb plugin install` gets
 *   --out <dir>      results: summary.json, summary.md, bb.log, the
 *                    commands' output (default: windows-check)
 *   --work <dir>     the throwaway bb's directory (default: a new one in the
 *                    temp directory); its data directory is `data` in it
 *   --port <n>       its server port (default 39886; the host daemon gets
 *                    the next one); 38886 and 38887 are refused
 *
 * Exit code 0 when every step passed, 1 when one failed (summary.json says
 * which), 2 for a wrong option. The throwaway bb is stopped at the end;
 * a directory this run made goes with it, one given with --work stays.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { answers } from "./livecheck-cleanup.mjs";
import { LIVE_PORTS, cliEnv } from "./livecheck-report.mjs";

const { values } = parseArgs({
  options: {
    "bb-app": { type: "string" },
    source: { type: "string" },
    out: { type: "string", default: "windows-check" },
    work: { type: "string" },
    port: { type: "string", default: "39886" },
  },
});

const port = Number(values.port);
if (!values["bb-app"] || !values.source || !Number.isInteger(port) || port < 1024 || port > 65534) {
  console.error("usage: node tools/windows-check.mjs --bb-app <dir> --source <entry> [--out <dir>] [--work <dir>] [--port <n>]");
  process.exit(2);
}
if (LIVE_PORTS.includes(port) || LIVE_PORTS.includes(port + 1)) {
  console.error(`--port ${port}: ports ${LIVE_PORTS.join(" and ")} are the bb you work in's`);
  process.exit(2);
}

const app = resolve(values["bb-app"]);
const out = resolve(values.out);
mkdirSync(out, { recursive: true });
const madeWork = !values.work;
const work = values.work ? resolve(values.work) : mkdtempSync(join(tmpdir(), "bb-windows-check-"));
const dataDir = join(work, "data");
mkdirSync(dataDir, { recursive: true });
const base = `http://127.0.0.1:${port}`;

const started = Date.now();
const log = (...parts) => console.log(`[windows-check ${((Date.now() - started) / 1000).toFixed(0).padStart(4)}s]`, ...parts);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** The environment of the throwaway bb and of every bb command: none of this machine's bb, the test bb's address and data. */
const env = { ...cliEnv(process.env, { base, dataDir, daemonPort: port + 1 }), BB_SKIP_ONBOARDING: "1" };

/** Every step, in order: `{ name, ok, seconds, detail }`. */
const steps = [];
async function step(name, body) {
  const begun = Date.now();
  log(`${name}…`);
  try {
    const detail = (await body()) ?? "";
    steps.push({ name, ok: true, seconds: Math.round((Date.now() - begun) / 1000), detail });
    log(`${name}: ok${detail ? ` (${detail})` : ""}`);
    return true;
  } catch (error) {
    const detail = String(error?.message ?? error);
    steps.push({ name, ok: false, seconds: Math.round((Date.now() - begun) / 1000), detail });
    log(`${name}: FAILED: ${detail}`);
    return false;
  }
}

let commands = 0;
/** Runs bb's CLI against the throwaway bb; its output goes to `<out>/cmd-<n>.txt` too. Throws unless it exits 0. */
function bb(args, { timeout = 120000 } = {}) {
  const result = spawnSync(process.execPath, [join(app, "dist", "bb.js"), ...args], {
    env,
    encoding: "utf8",
    timeout,
    maxBuffer: 64 * 1024 * 1024,
  });
  commands += 1;
  writeFileSync(
    join(out, `cmd-${String(commands).padStart(2, "0")}.txt`),
    `$ bb ${args.join(" ")}\nexit: ${result.status ?? result.error?.code ?? result.signal}\n--- stdout\n${result.stdout ?? ""}\n--- stderr\n${result.stderr ?? ""}`,
  );
  if (result.error) throw new Error(`bb ${args.slice(0, 2).join(" ")}: ${result.error.code ?? result.error.message}`);
  if (result.status !== 0) {
    const said = `${result.stderr ?? ""}${result.stdout ?? ""}`.trim().split("\n").slice(-4).join(" | ");
    throw new Error(`bb ${args.slice(0, 2).join(" ")} exited ${result.status}: ${said}`);
  }
  return result.stdout;
}
const bbJson = (args, options) => JSON.parse(bb([...args, "--json"], options));

let child = null;
let exited = null;

async function startBb() {
  if ((await answers(base)) !== false || (await answers(`http://127.0.0.1:${port + 1}`)) !== false) {
    throw new Error(`port ${port} or ${port + 1} is in use`);
  }
  const logFile = openSync(join(out, "bb.log"), "a");
  child = spawn(
    process.execPath,
    [
      join(app, "dist", "bb-app.js"),
      "--data-dir", dataDir,
      "--server-port", String(port),
      "--host-daemon-port", String(port + 1),
      "--no-in-app-updates",
      "--bundled",
    ],
    // Its own process group off Windows, so that the end can stop all of it.
    { stdio: ["ignore", logFile, logFile], env, detached: process.platform !== "win32", windowsHide: true },
  );
  child.on("exit", (code, signal) => {
    exited = code ?? signal;
  });
  child.on("error", (error) => {
    exited ??= `not started: ${error.code ?? error.message}`;
  });
  for (let second = 0; second < 180; second += 1) {
    if (exited !== null) throw new Error(`bb exited during start (${exited}); see bb.log`);
    if ((await answers(base)) === true) return `${base}, data in ${dataDir}`;
    await sleep(1000);
  }
  throw new Error(`bb did not answer on ${base} within 180 s`);
}

async function stopBb() {
  if (!child) return;
  spawnSync(process.execPath, [join(app, "dist", "bb-app.js"), "stop", "--data-dir", dataDir], {
    env,
    stdio: "ignore",
    timeout: 60000,
  });
  for (let i = 0; i < 40 && exited === null; i += 1) await sleep(500);
  if (exited === null) {
    log("bb did not stop: killing its launcher");
    try {
      if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
      else process.kill(-child.pid, "SIGKILL");
    } catch {}
  }
}

/** The plugin's row of `bb plugin list --json`. */
function pluginRow() {
  const listed = bbJson(["plugin", "list"]);
  const rows = listed.plugins ?? listed;
  const row = Array.isArray(rows) ? rows.find((plugin) => plugin.id === "i18n") : null;
  if (!row) throw new Error("bb plugin list has no plugin i18n");
  return row;
}

/** Waits until the plugin runs (its CLI is registered once its server part is loaded). */
async function pluginRuns() {
  let last = "";
  for (let second = 0; second < 90; second += 1) {
    const row = pluginRow();
    last = JSON.stringify({ status: row.status, version: row.version, enabled: row.enabled, error: row.error ?? row.lastError });
    if (/fail|error/i.test(String(row.status ?? ""))) throw new Error(`plugin ${last}`);
    try {
      bb(["i18n", "stats", "--json"], { timeout: 30000 });
      return last;
    } catch {}
    await sleep(1000);
  }
  throw new Error(`the plugin's CLI did not answer within 90 s: ${last}`);
}

try {
  log(`node ${process.version} on ${process.platform} ${process.arch}; bb-app in ${app}`);
  log(`work directory ${work}`);
  const bbVersion = JSON.parse(readFileSync(join(app, "package.json"), "utf8")).version;
  if (await step("start bb", startBb)) {
    (await step("install the plugin", () => {
      bb(["plugin", "install", values.source, "--yes"], { timeout: 15 * 60000 });
      const row = pluginRow();
      return `version ${row.version}`;
    })) &&
      (await step("the plugin runs", pluginRuns)) &&
      (await step("its CLI answers", () => {
        const stats = bbJson(["i18n", "stats"]);
        if (typeof stats.missingCount !== "number") throw new Error(`bb i18n stats: ${JSON.stringify(stats)}`);
        const ru = bbJson(["i18n", "translate", "--locale", "ru", "Settings"]);
        const text = JSON.stringify(ru);
        if (!text.includes("Настройки")) throw new Error(`bb i18n translate --locale ru Settings: ${text.slice(0, 300)}`);
        return `stats ${JSON.stringify(stats)}`;
      }));
    await step("bb plugin source", () => JSON.stringify(bbJson(["plugin", "source", "i18n"])).slice(0, 400));
  }
  const summary = { platform: process.platform, arch: process.arch, node: process.version, bbApp: bbVersion, source: values.source, steps };
  writeFileSync(join(out, "summary.json"), JSON.stringify(summary, null, 1));
  writeFileSync(
    join(out, "summary.md"),
    [
      `### ${process.platform} ${process.arch}, node ${process.version}, bb-app ${bbVersion}`,
      "",
      `Source: \`${values.source}\``,
      "",
      "| Step | Result | Seconds | Detail |",
      "|---|---|---|---|",
      ...steps.map(({ name, ok, seconds, detail }) => `| ${name} | ${ok ? "ok" : "**failed**"} | ${seconds} | ${detail.replaceAll("|", "\\|").replaceAll("\n", " ").slice(0, 300)} |`),
      "",
    ].join("\n"),
  );
} finally {
  await stopBb();
  // The toolchain bb downloaded and its log stay with the results' logs.
  const logs = join(dataDir, "logs");
  if (existsSync(logs)) {
    try {
      for (const name of readdirSync(logs).filter((name) => name.endsWith(".log"))) writeFileSync(join(out, `data-log-${name}`), readFileSync(join(logs, name)));
    } catch {}
  }
  if (madeWork) {
    try {
      rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
    } catch (error) {
      log(`${work} stays: ${error.code ?? error.message}`);
    }
  }
}

process.exit(steps.length && steps.every(({ ok }) => ok) ? 0 : 1);
