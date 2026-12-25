#!/usr/bin/env node
/**
 * The plugin on a bb of this machine's own OS, installed as a user installs
 * it (#482): made for a native Windows runner, and runs the same on Linux
 * and macOS, so that a Windows result can be compared with one of Linux.
 *
 * It starts a throwaway bb (bb-app's launcher, a data directory of its own,
 * its own ports, the first-run guide marked done by BB_SKIP_ONBOARDING) and
 * installs the plugin from `--source` (an entry of `bb plugin install`,
 * normally `git:<repository>@<ref>`) the way bb's CLI installs it: bb
 * clones it, downloads its own build toolchain and builds the plugin on
 * this machine. The plugin must run and its CLI answer (`bb i18n stats`,
 * `bb i18n translate`). Then, as asked:
 *
 * - `--update-range <range>`: the update of a running plugin (files in
 *   use on Windows): `bb plugin update i18n --range <range>` must install
 *   another version, which runs and answers in its turn. The source should
 *   then be an older release (`git:<repository>@semver:<version>`).
 * - `--values`: the values a screen shows that come from the machine
 *   (paths, the machine's name, shells, keys; tools/windows-check-values.mjs)
 *   on the screens that show them (VALUE_ROUTES), in `--locale` and in
 *   English: a path or the machine's name that differs fails the step. A
 *   project whose folder has bb's words in its path ("Settings",
 *   "General", "Notes") is made first, so that a path or a folder's name
 *   the plugin translated would show.
 * - `--screens`: tools/livecheck.mjs on the throwaway bb (`--base`,
 *   without agent threads) for `--locale`, its report in `<out>/screens`.
 *   The experiments and plugins of its screens are turned on first
 *   (EXPERIMENTS of tools/livecheck-screens.mjs), as its own throwaway bb
 *   has them.
 *
 * Usage:
 *   node tools/windows-check.mjs --bb-app <dir> --source <entry> [options] [route…]
 *
 *   --bb-app <dir>          the unpacked bb-app package to run
 *   --source <entry>        what `bb plugin install` gets
 *   --out <dir>             results: summary.json, summary.md, bb.log, each
 *                           command's output (default: windows-check)
 *   --work <dir>            the throwaway bb's directory (default: a new one
 *                           in the temp directory); its data is `data` in it
 *   --port <n>              its server port (default 39886; the host daemon
 *                           gets the next one); 38886 and 38887 are refused
 *   --update-range <range>  also update the plugin, see above
 *   --locale <code>         the language of --values and --screens
 *   --values                the machine's values, see above
 *   --screens               the live check's screens, see above; routes
 *                           after the options go to it (default: all)
 *   --popovers <mode>       the live check's popover pass (default: off)
 *
 * Exit code 0 when every step passed, 1 when one failed (summary.json says
 * which), 2 for a wrong option. The throwaway bb is stopped at the end; a
 * directory this run made goes with it, one given with --work stays.
 *
 * Needs the network (bb clones the plugin and downloads its toolchain);
 * --values and --screens need playwright-core (npm ci) and Google Chrome.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { hostname, tmpdir, userInfo } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { answers } from "./livecheck-cleanup.mjs";
import { LIVE_PORTS, browserArgs, cliEnv } from "./livecheck-report.mjs";
import { EXPERIMENTS } from "./livecheck-screens.mjs";
import { STRICT_KINDS, compareValues, valuesOf } from "./windows-check-values.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "bb-app": { type: "string" },
    source: { type: "string" },
    out: { type: "string", default: "windows-check" },
    work: { type: "string" },
    port: { type: "string", default: "39886" },
    "update-range": { type: "string" },
    locale: { type: "string" },
    values: { type: "boolean", default: false },
    screens: { type: "boolean", default: false },
    popovers: { type: "string", default: "off" },
  },
});

const port = Number(values.port);
const usage =
  "usage: node tools/windows-check.mjs --bb-app <dir> --source <entry> [--out <dir>] [--work <dir>] [--port <n>]\n" +
  "       [--update-range <range>] [--locale <code> (--values | --screens) [--popovers <mode>]] [route…]";
if (!values["bb-app"] || !values.source || !Number.isInteger(port) || port < 1024 || port > 65534) {
  console.error(usage);
  process.exit(2);
}
if ((values.values || values.screens) !== Boolean(values.locale)) {
  console.error(`--values and --screens go with --locale\n${usage}`);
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

/** Runs another program of the check (git); throws unless it exits 0. */
function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.error || result.status !== 0) {
    throw new Error(`${command} ${args[0]}: ${result.error?.code ?? `exit ${result.status}`} ${(result.stderr ?? "").trim().slice(0, 200)}`);
  }
  return result.stdout;
}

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

/** Waits until the plugin runs: its CLI is there once its server part is loaded. */
async function pluginRuns() {
  let last = "";
  for (let second = 0; second < 90; second += 1) {
    const row = pluginRow();
    last = JSON.stringify({ status: row.status, version: row.version, enabled: row.enabled, detail: row.statusDetail });
    if (/fail|error/i.test(String(row.status ?? ""))) throw new Error(`plugin ${last}`);
    if (row.status === "running") {
      try {
        bb(["i18n", "stats", "--json"], { timeout: 30000 });
        return last;
      } catch {}
    }
    await sleep(1000);
  }
  throw new Error(`the plugin's CLI did not answer within 90 s: ${last}`);
}

/** The plugin's CLI: its stats and one translation. */
function cliAnswers() {
  const stats = bbJson(["i18n", "stats"]);
  if (typeof stats.missingCount !== "number") throw new Error(`bb i18n stats: ${JSON.stringify(stats)}`);
  const ru = JSON.stringify(bbJson(["i18n", "translate", "--locale", "ru", "Settings"]));
  if (!ru.includes("Настройки")) throw new Error(`bb i18n translate --locale ru Settings: ${ru.slice(0, 300)}`);
  return `stats ${JSON.stringify(stats)}`;
}

/** The directories of installed plugins in the data directory, for the update (what stays of the old version). */
const pluginDirs = () => {
  try {
    return readdirSync(join(dataDir, "plugins")).sort();
  } catch {
    return [];
  }
};

async function update(range) {
  const before = pluginRow();
  const dirs = pluginDirs();
  let outdated = "";
  try {
    outdated = JSON.stringify(bbJson(["plugin", "outdated"])).slice(0, 300);
  } catch (error) {
    outdated = `bb plugin outdated failed: ${error.message}`;
  }
  bb(["plugin", "update", "i18n", "--range", range, "--yes"], { timeout: 15 * 60000 });
  const after = pluginRow();
  if (after.version === before.version) throw new Error(`still version ${after.version} after the update (outdated: ${outdated})`);
  const now = pluginDirs();
  return (
    `${before.version} → ${after.version}; root ${before.rootDir === after.rootDir ? "unchanged" : `${before.rootDir} → ${after.rootDir}`}` +
    `${before.rootDir !== after.rootDir && before.rootDir ? `, the old one ${existsSync(before.rootDir) ? "stays" : "is gone"}` : ""}; ` +
    `plugins/: ${dirs.join(" ")} → ${now.join(" ")}; outdated before: ${outdated}`
  );
}

/** What the screens need, as tools/livecheck.mjs gives its own throwaway bb (without the pool token: --base picks nothing). */
function turnOnScreens() {
  for (const key of EXPERIMENTS.experiments) bb(["settings", "experiment", key, "true"]);
  for (const id of EXPERIMENTS.plugins) bb(["plugin", "enable", id]);
  return `experiments ${EXPERIMENTS.experiments.join(", ")}; plugins ${EXPERIMENTS.plugins.join(", ")}`;
}

/** The machine's id and name as bb lists it. */
function machine() {
  const listed = bbJson(["machine", "list"]);
  const rows = listed.machines ?? listed.hosts ?? listed;
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row?.id) throw new Error(`bb machine list: ${JSON.stringify(listed).slice(0, 200)}`);
  return { id: row.id, name: row.name ?? row.displayName ?? null };
}

/** The project folder's name: one of bb's words no screen of VALUE_ROUTES shows elsewhere. */
const FOLDER = "Notes";

/**
 * A project in a folder whose path has bb's words in it (#482): a path the
 * plugin translated in part would show on its screens.
 */
function wordyProject(host) {
  // bb shows the folder's name as a label of its own ("Notes"), and the
  // whole path under it.
  const folder = join(work, "repos", "Settings", "General", FOLDER);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "README.md"), "# Demo\n");
  const git = (...args) => run("git", args, { cwd: folder });
  git("init", "-q");
  git("add", ".");
  git("-c", "commit.gpgsign=false", "-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-qm", "init");
  const created = bbJson(["project", "create", "--name", "demo", "--root", folder, "--machine", host.id]);
  const id = created.id ?? created.project?.id;
  if (!id) throw new Error(`bb project create: ${JSON.stringify(created).slice(0, 200)}`);
  // A thread row for the live check's phone menu, as its own throwaway bb
  // makes one (`placeholderThread`): an explicit model of a provider that
  // is not there creates it, and it fails at once.
  bbJson([
    "thread", "create", "--project", id, "--machine", host.id,
    "--provider", "pi", "--model", "livecheck-placeholder", "--title", "Menu thread",
    "--prompt", "Reply with OK.",
  ]);
  return { id, folder };
}

/** The screens that show the machine's values: its machine, its project's folder, the plugin's source, keys. */
const valueRoutes = (host, project) => [
  "/",
  "/settings/machines",
  `/settings/machines/${host.id}`,
  "/settings/files",
  "/settings/keyboard",
  `/settings/projects/${project.id}`,
  `/projects/${project.id}`,
  "/settings/plugins/i18n",
  "/extensions/plugins?view=installed",
  "/automations",
];

/** A screen's texts: its text nodes, the attributes the plugin translates, and its `<kbd>` keys. */
function readScreen() {
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (parent && !parent.closest("script, style, noscript")) texts.push(node.data);
  }
  for (const element of document.body.querySelectorAll("[title], [aria-label], [placeholder]")) {
    for (const name of ["title", "aria-label", "placeholder"]) {
      const value = element.getAttribute(name);
      if (value) texts.push(value);
    }
  }
  const keys = [...document.body.querySelectorAll("kbd")].map((element) => element.textContent ?? "");
  return { texts, keys, lang: document.documentElement.lang };
}

/** Waits until the screen's text stops changing (at most 20 s). */
async function settle(page) {
  let last = "";
  let same = 0;
  for (let i = 0; i < 30 && same < 3; i += 1) {
    await page.waitForTimeout(700);
    const now = await page.evaluate(() => `${document.body.innerText.length}:${document.body.querySelectorAll("*").length}`);
    same = now === last ? same + 1 : 0;
    last = now;
  }
}

async function checkValues(code, host, project) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: browserArgs(),
  });
  const literals = { machine: [...new Set([hostname(), host.name].filter(Boolean))], user: [userInfo().username] };
  const dir = join(out, "values");
  mkdirSync(dir, { recursive: true });
  const report = { locale: code, literals, folder: project.folder, routes: [] };
  const failures = [];
  try {
    const shown = {};
    for (const language of ["en", code]) {
      const context = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
      await context.addInitScript((value) => localStorage.setItem("bb-plugin-i18n:language", value), language);
      const page = await context.newPage();
      for (const route of valueRoutes(host, project)) {
        await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.locator('[data-sidebar="sidebar"]').first().waitFor({ state: "visible", timeout: 30000 }).catch(() => {});
        await settle(page);
        const screen = await page.evaluate(readScreen);
        const name = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
        await page.screenshot({ path: join(dir, `${language}-${name}.png`) }).catch(() => {});
        (shown[route] ??= {})[language] = valuesOf(screen.texts, { literals, exact: { folder: [FOLDER] }, keys: screen.keys });
      }
      await context.close();
    }
    for (const [route, { en, [code]: translated }] of Object.entries(shown)) {
      const differs = compareValues(en, translated);
      report.routes.push({ route, en, [code]: translated, differs });
      for (const kind of STRICT_KINDS) {
        if (differs[kind]) failures.push(`${route}: ${kind} ${JSON.stringify(differs[kind])}`);
      }
    }
  } finally {
    await browser.close().catch(() => {});
    writeFileSync(join(dir, `values-${code}.json`), JSON.stringify(report, null, 1));
  }
  if (failures.length) throw new Error(failures.join("; "));
  const paths = new Set(report.routes.flatMap(({ en }) => en.path ?? []));
  const differing = report.routes.filter(({ differs }) => Object.keys(differs).length).map(({ route, differs }) => `${route} ${Object.keys(differs).join("+")}`);
  return `${paths.size} path(s) shown, all as in English${differing.length ? `; other kinds differ: ${differing.join(", ")}` : ""}`;
}

function screens(code) {
  const args = [
    join(root, "tools", "livecheck.mjs"),
    "--base", base,
    "--no-threads",
    "--popovers", values.popovers,
    "--locale", code,
    "--out", join(out, "screens"),
    ...positionals,
  ];
  const result = spawnSync(process.execPath, args, { stdio: "inherit", env: process.env, timeout: 40 * 60000 });
  if (result.status !== 0) throw new Error(`tools/livecheck.mjs exited ${result.status ?? result.error?.code ?? result.signal}`);
  const report = JSON.parse(readFileSync(join(out, "screens", "report.json"), "utf8"));
  return JSON.stringify(report.locales?.[code] ? { coverage: report.locales[code].coverage, clipped: report.locales[code].clipped?.length } : Object.keys(report)).slice(0, 300);
}

try {
  log(`node ${process.version} on ${process.platform} ${process.arch}; bb-app in ${app}`);
  log(`work directory ${work}`);
  const bbVersion = JSON.parse(readFileSync(join(app, "package.json"), "utf8")).version;
  const installed =
    (await step("start bb", startBb)) &&
    (await step("install the plugin", () => {
      bb(["plugin", "install", values.source, "--yes"], { timeout: 15 * 60000 });
      return `version ${pluginRow().version}`;
    })) &&
    (await step("the plugin runs", pluginRuns)) &&
    (await step("its CLI answers", cliAnswers));
  if (installed) {
    await step("bb plugin source", () => JSON.stringify(bbJson(["plugin", "source", "i18n"])).slice(0, 400));
    if (values["update-range"]) {
      (await step("update the running plugin", () => update(values["update-range"]))) &&
        (await step("the updated plugin runs", pluginRuns)) &&
        (await step("its CLI answers after the update", cliAnswers));
    }
    if (values.values || values.screens) {
      let host = null;
      let project = null;
      const ready =
        (await step("turn on the screens' experiments and plugins", turnOnScreens)) &&
        (await step("a project in a folder named by bb's words", () => {
          host = machine();
          project = wordyProject(host);
          return `${project.folder} on machine ${host.name ?? host.id}`;
        }));
      if (ready && values.values) await step(`the machine's values in ${values.locale}`, () => checkValues(values.locale, host, project));
      if (ready && values.screens) await step(`the live check's screens in ${values.locale}`, () => screens(values.locale));
    }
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
      ...steps.map(({ name, ok, seconds, detail }) => `| ${name} | ${ok ? "ok" : "**failed**"} | ${seconds} | ${detail.replaceAll("|", "\\|").replaceAll("\n", " ").slice(0, 400)} |`),
      "",
    ].join("\n"),
  );
} finally {
  await stopBb();
  // bb's own logs go with the results.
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
