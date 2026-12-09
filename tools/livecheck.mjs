#!/usr/bin/env node
/**
 * Checks the translation on a real bb: coverage, clipped labels, screenshots.
 *
 * By default it starts a throwaway bb of the given version on its own port and
 * data directory, installs the plugin from this checkout, clicks through the
 * first-run guide (without importing any project), creates a demo project with
 * a few agent threads, and then, for every language, opens bb's routes and the
 * thread screens in a headless Chrome. It never touches the bb you work in.
 *
 * Usage:
 *   node tools/livecheck.mjs [options] [route…]
 *
 *   --locale <l,l>       languages to check (default: every dictionary)
 *   --bb-version <v>     bb-app version to run (default: dict/source/meta.json)
 *   --bb-app <dir>       use this unpacked bb-app package instead of npm
 *   --base <url>         use an already running TEST bb; nothing is started
 *   --port <n>           server port of the throwaway bb (default 39886; the
 *                        host daemon gets the next one)
 *   --out <dir>          report directory (default: livecheck-report)
 *   --no-threads         skip the agent threads (no provider login needed)
 *   --shots <dir>        also write marketplace screenshots to <dir>
 *   --keep               leave the throwaway bb running and keep its data
 *
 * Output in --out: report.md (summary for a pull request), report.json (every
 * English string left and every clipped label, with the screen it was on) and
 * <locale>/*.png screenshots.
 *
 * Exit code 0: every screen and scenario was checked. 1: something could not
 * be checked (a screen did not load, translation did not start, a thread
 * failed); the report is still written and lists the problems.
 *
 * Needs `playwright-core` (a dev dependency), Google Chrome (or CHROME_PATH),
 * npm for downloading bb-app, and for the threads: Claude Code and Codex
 * logged in for the current user. Agent threads run in a demo repository in a
 * temp directory. Chrome and the bb server need a real network stack, so run it
 * outside a command sandbox.
 */
import { execFileSync, spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    locale: { type: "string" },
    "bb-version": { type: "string" },
    "bb-app": { type: "string" },
    base: { type: "string" },
    port: { type: "string", default: "39886" },
    out: { type: "string", default: "livecheck-report" },
    "no-threads": { type: "boolean", default: false },
    shots: { type: "string" },
    keep: { type: "boolean", default: false },
  },
});

/** The bb you work in. Nothing here may talk to it. */
const LIVE_PORT = 38886;
const port = Number(values.port);
if (!Number.isInteger(port) || port < 1024 || port > 65534) {
  throw new Error(`invalid --port: ${values.port}`);
}
let base = values.base ? new URL(values.base).origin : undefined;
const basePort = base
  ? Number(new URL(base).port || (new URL(base).protocol === "https:" ? 443 : 80))
  : port;
if ([port, port + 1, basePort].includes(LIVE_PORT)) {
  throw new Error(`port ${LIVE_PORT} is the bb you work in; use a test instance`);
}

const { PROTECTED_SELECTOR, TRAILING_PUNCTUATION } = await import(
  pathToFileURL(join(root, "src", "translate.ts")).href
);

const locales = (
  values.locale?.split(",") ??
  readdirSync(join(root, "dict")).filter((name) => /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(name))
).map((code) => code.trim());

/**
 * A label translated by a template ("12 Projekte") is not a dictionary value,
 * so every plural form of every template becomes an anchored regex, with the
 * same number and name slots as src/patterns.ts.
 */
function templateSources(patterns) {
  return patterns.flatMap(({ text }) =>
    text.split("|").map(
      (form) =>
        "^" +
        form
          .trim()
          .split(/(\{[a-z][a-z0-9]*\})/)
          .map((part) =>
            /^\{n\d*\}$/.test(part)
              ? String.raw`[\d.,]+`
              : /^\{name\d*\}$/.test(part)
                ? String.raw`\S(?:.{0,62}\S)?`
                : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          )
          .join("") +
        "$",
    ),
  );
}

const dictionaries = {};
const templates = {};
for (const code of locales) {
  if (!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(code)) throw new Error(`invalid locale: ${code}`);
  const { default: dictionary, patterns = [] } = await import(
    pathToFileURL(join(root, "src", "dictionaries", `${code}.ts`)).href
  );
  dictionaries[code] = dictionary;
  templates[code] = templateSources(patterns);
}

const bbVersion =
  values["bb-version"] ??
  JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8")).bbApp;

/** bb's own routes plus catalogs; catalog text comes from the server. */
const ROUTES = positionals.length
  ? positionals
  : [
      "/",
      "/settings",
      "/settings/appearance",
      "/settings/keyboard",
      "/settings/files",
      "/settings/machines",
      "/settings/updates",
      "/settings/providers",
      "/settings/experiments",
      "/settings/archived",
      "/settings/usage",
      "/settings/marketplaces",
      "/settings/community",
      "/settings/plugins/i18n",
      "/settings/plugins/memory",
      "/settings/plugins/tasks",
      "/extensions/plugins",
      "/extensions/plugins?view=installed",
      "/extensions/skills",
      "/automations",
    ];

const THREADS = [
  {
    provider: "claude-code",
    title: "Edits and commands",
    args: ["--permission-mode", "accept-edits"],
    prompt:
      "In this repo: add a line 'Hello from the test.' to README.md, create notes.md " +
      "with three short bullet points, run `ls -la` and `git status`, then run " +
      "`curl -sI https://example.com` and summarize in two sentences.",
  },
  {
    provider: "codex",
    title: "Plan only",
    args: ["--plan"],
    prompt: "Plan how to add a CONTRIBUTING.md to this repo. Only propose the plan.",
  },
  {
    provider: "claude-code",
    title: "Question",
    args: [],
    prompt:
      "Ask me one multiple-choice question with your question tool: which color do I " +
      "prefer, red or blue. Then wait for my answer.",
  },
];

const log = (...parts) => console.log("[livecheck]", ...parts);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Everything that could not be checked; a non-empty list fails the run. */
const problems = [];
const problem = (text) => {
  problems.push(text);
  log(`problem: ${text}`);
};

// ---------------------------------------------------------------------------
// A throwaway bb
// ---------------------------------------------------------------------------

function findBbApp(version) {
  if (values["bb-app"]) return values["bb-app"];
  try {
    const global = join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "bb-app");
    if (JSON.parse(readFileSync(join(global, "package.json"), "utf8")).version === version) {
      return global;
    }
  } catch {}
  const cache = join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "bb-plugin-i18n");
  const dir = join(cache, `bb-app-${version}`);
  const pkg = join(dir, "node_modules", "bb-app");
  if (!existsSync(join(pkg, "package.json"))) {
    log(`installing bb-app@${version} into ${dir}`);
    mkdirSync(dir, { recursive: true });
    execFileSync(
      "npm",
      ["install", "--prefix", dir, `bb-app@${version}`, "--no-audit", "--no-fund", "--loglevel=error"],
      { stdio: "inherit" },
    );
  }
  return pkg;
}

let bb = null;
let work = null;

/**
 * Environment for every bb command: none of the BB_* variables of the thread
 * this may run in (BB_CLI would re-exec into the working bb's CLI, BB_THREAD_ID
 * and friends point at it), only the test instance.
 */
function testEnv() {
  const env = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (!key.startsWith("BB_")) env[key] = value;
  }
  env.BB_SERVER_URL = base;
  if (bb) {
    env.BB_DATA_DIR = bb.dataDir;
    env.BB_HOST_DAEMON_PORT = String(port + 1);
  }
  return env;
}

function bbCommand(args) {
  return bb
    ? [process.execPath, [join(bb.app, "dist", "bb.js"), ...args]]
    : ["bb", args];
}

function bbCli(args, options = {}) {
  const [command, argv] = bbCommand(args);
  return execFileSync(command, argv, { encoding: "utf8", env: testEnv(), ...options });
}
const bbJson = (args) => JSON.parse(bbCli([...args, "--json"]));

async function answers(url) {
  try {
    await fetch(url, { signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}

async function startBb() {
  base = `http://127.0.0.1:${port}`;
  if ((await answers(`${base}/`)) || (await answers(`http://127.0.0.1:${port + 1}/`))) {
    throw new Error(
      `port ${port} or ${port + 1} is in use (a bb left over from an earlier run?); ` +
        "stop it or pass another --port",
    );
  }
  const app = findBbApp(bbVersion);
  work = mkdtempSync(join(tmpdir(), "bb-livecheck-"));
  const dataDir = join(work, "data");
  mkdirSync(dataDir);
  const logPath = join(work, "bb.log");
  const logFile = openSync(logPath, "a");
  const child = spawn(
    process.execPath,
    [
      join(app, "dist", "bb-app.js"),
      "--data-dir", dataDir,
      "--server-port", String(port),
      "--host-daemon-port", String(port + 1),
      "--no-in-app-updates",
      "--bundled",
    ],
    { stdio: ["ignore", logFile, logFile], detached: true, env: testEnv() },
  );
  bb = { app, dataDir, pid: child.pid, exited: null };
  child.on("exit", (code) => {
    bb.exited = code ?? "signal";
  });
  child.unref();
  log(`bb ${bbVersion} starting on ${base} (data in ${dataDir})`);
  for (let second = 0; second < 120; second += 1) {
    if (bb.exited !== null) {
      const tail = readFileSync(logPath, "utf8").split("\n").slice(-15).join("\n");
      throw new Error(`bb exited during start (${bb.exited}):\n${tail}`);
    }
    if (await answers(`${base}/`)) return;
    await sleep(1000);
  }
  throw new Error(`bb did not answer on ${base} within 120s`);
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

let stopped = false;
async function stopBb() {
  if (!bb || stopped) return;
  stopped = true;
  try {
    execFileSync(process.execPath, [join(bb.app, "dist", "bb-app.js"), "stop", "--data-dir", bb.dataDir], {
      stdio: "ignore",
      timeout: 60000,
      env: testEnv(),
    });
  } catch {}
  // The launcher was started in its own process group: stop whatever is left.
  for (const signal of ["SIGTERM", "SIGKILL"]) {
    if (!alive(bb.pid)) break;
    try {
      process.kill(-bb.pid, signal);
    } catch {}
    for (let i = 0; i < 20 && alive(bb.pid); i += 1) await sleep(500);
  }
  if (alive(bb.pid)) {
    log(`bb (pid ${bb.pid}) did not stop; its data stays in ${work}`);
  } else if (!values.keep) {
    rmSync(work, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// First-run guide, demo project and threads
// ---------------------------------------------------------------------------

async function finishOnboarding(browser) {
  const context = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
  await context.addInitScript(() => localStorage.setItem("bb-plugin-i18n:language", "en"));
  const page = await context.newPage();
  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  for (let step = 0; step < 10; step += 1) {
    await page.waitForTimeout(3000);
    // Never import projects found on this machine into the test bb.
    if (await page.getByText(/^(Select all|Alle auswählen|Выбрать все)$/).count()) {
      const box = page.getByRole("checkbox").first();
      if (await box.isChecked().catch(() => false)) {
        await box.click().catch(() => {});
        await page.waitForTimeout(800);
      }
    }
    const button = page
      .getByRole("button", {
        name: /^(Continue|Next|Skip|Done|Finish|Start using bb|Get started|Later|Not now)/,
      })
      .last();
    if (!(await button.count())) break;
    log("first-run guide:", (await button.innerText()).trim());
    await button.click().catch(() => {});
  }
  await page.waitForTimeout(2000);
  if (await page.getByRole("button", { name: /^(Continue|Start using bb)/ }).count()) {
    problem("the first-run guide is still open; screens show it instead of bb");
  }
  await context.close();
}

function threadState(id) {
  try {
    const shown = bbJson(["thread", "show", id]);
    return shown.thread?.runtime?.displayStatus ?? shown.thread?.status ?? "unknown";
  } catch (error) {
    return `unreadable: ${String(error.stderr ?? error).slice(0, 120)}`;
  }
}

async function createThreads() {
  const demo = join(work ?? mkdtempSync(join(tmpdir(), "bb-livecheck-")), "demo");
  mkdirSync(demo, { recursive: true });
  const git = (...args) => execFileSync("git", args, { cwd: demo, stdio: "ignore" });
  git("init", "-q");
  writeFileSync(join(demo, "README.md"), "# Demo\n\nA tiny test project.\n");
  git("add", ".");
  git("-c", "commit.gpgsign=false", "-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-qm", "init");

  const machines = bbJson(["machine", "list"]);
  const machine = (machines.machines ?? machines.hosts ?? machines)[0].id;
  const project = bbJson(["project", "create", "--name", "demo", "--root", demo, "--machine", machine]).id;
  try {
    bbCli(["plugin", "enable", "ask-user-question"], { stdio: "ignore" });
  } catch {}

  const threads = [];
  for (const thread of THREADS) {
    try {
      const created = bbJson([
        "thread", "create", "--project", project, "--machine", machine,
        "--provider", thread.provider, "--title", thread.title, ...thread.args,
        "--prompt", thread.prompt,
      ]);
      threads.push({ id: created.id, ...thread });
      log(`thread ${created.id}: ${thread.provider} "${thread.title}"`);
    } catch (error) {
      problem(`thread "${thread.title}" (${thread.provider}) not created: ${String(error.stderr ?? error).slice(0, 200)}`);
    }
  }
  // A thread that asks a question stays active until the timeout: that is fine,
  // its screen is what we want to see. A failed thread is a problem.
  await Promise.all(
    threads.map(
      ({ id }) =>
        new Promise((resolve) => {
          const [command, argv] = bbCommand(["thread", "wait", id, "--timeout", "280s"]);
          const child = spawn(command, argv, { env: testEnv(), stdio: "ignore" });
          child.on("exit", resolve);
          child.on("error", resolve);
        }),
    ),
  );
  for (const thread of threads) {
    thread.state = threadState(thread.id);
    log(`thread ${thread.id}: ${thread.state}`);
    if (/error|fail|unreadable/i.test(thread.state)) {
      problem(`thread "${thread.title}" (${thread.provider}) ended as ${thread.state}`);
    }
  }
  return threads;
}

// ---------------------------------------------------------------------------
// Scanning a screen
// ---------------------------------------------------------------------------

/** Sets the language and gives the page what it needs to tell translated text. */
async function prepareContext(context, code) {
  await context.addInitScript((value) => localStorage.setItem("bb-plugin-i18n:language", value), code);
  await context.addInitScript(
    ({ list, punctuation, sources }) => {
      const set = new Set(list);
      const rule = new RegExp(punctuation);
      // After Chinese text the plugin carries the mark over full-width ("错误：").
      const wide = /^(.*?[^\s。：！？…])([。：！？…])$/;
      const patterns = sources.map((source) => new RegExp(source));
      // Same matching as the plugin: "Settings:" is "Settings" plus a mark,
      // "12 Projekte" comes from a template.
      window.__i18nTranslated = (text) => {
        if (set.has(text)) return true;
        const match = rule.exec(text);
        if (match && set.has(match[1])) return true;
        const wideMatch = wide.exec(text);
        if (wideMatch && set.has(wideMatch[1])) return true;
        return patterns.some((pattern) => pattern.test(text));
      };
    },
    {
      list: [...new Set(Object.values(dictionaries[code]))].filter(Boolean),
      punctuation: TRAILING_PUNCTUATION.source,
      sources: templates[code],
    },
  );
}

/** Waits until the translated node count stops changing; false if it never starts. */
async function settle(page) {
  const settled = await page
    .waitForFunction(
      () => {
        let count = 0;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (window.__i18nTranslated(node.data.trim())) count += 1;
        }
        const previous = window.__i18nPrevious ?? -1;
        window.__i18nPrevious = count;
        return previous === count && count > 0;
      },
      undefined,
      { timeout: 20000, polling: 700 },
    )
    .then(() => true)
    .catch(() => false);
  await page.waitForTimeout(800);
  return settled;
}

/** Counts translated and English text nodes and finds clipped translations. */
function scan(page) {
  return page.evaluate((protectedSelector) => {
    const left = [];
    let translated = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest(protectedSelector)) continue;
      if (!parent.offsetParent && parent.tagName !== "BODY") continue;
      const text = node.data.replace(/\s+/g, " ").trim();
      // Translations may be one character ("关", "是"); English needs two.
      if (window.__i18nTranslated(text)) {
        translated += 1;
        continue;
      }
      if (text.length < 2) continue;
      if (!/[A-Za-z]{2}/.test(text)) continue;
      if (/[/\\]/.test(text)) continue;
      if (/^[a-z0-9.+-]+$/.test(text)) continue;
      left.push(text);
    }
    const clipped = [];
    for (const element of document.querySelectorAll("body *")) {
      // Collapsed or visually hidden labels (a sidebar folded to icons) are not clipped.
      if (!element.offsetParent || element.clientWidth < 4) continue;
      if (element.closest(protectedSelector)) continue;
      const own = [...element.childNodes]
        .filter((child) => child.nodeType === 3)
        .map((child) => child.data.trim())
        .join(" ")
        .trim();
      if (!own || !window.__i18nTranslated(own)) continue;
      const style = getComputedStyle(element);
      const overflowX =
        element.scrollWidth > element.clientWidth + 1 &&
        (style.overflow !== "visible" || style.textOverflow === "ellipsis");
      const overflowY =
        element.scrollHeight > element.clientHeight + 1 &&
        !["visible", "auto", "scroll"].includes(style.overflowY);
      if (overflowX || overflowY) {
        clipped.push({ text: own, width: element.clientWidth, needed: element.scrollWidth });
      }
    }
    return { left, translated, clipped };
  }, PROTECTED_SELECTOR);
}

const slug = (route) => route.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "home";

async function checkLocale(browser, code, threads) {
  const dir = join(values.out, code);
  mkdirSync(dir, { recursive: true });
  const result = { translated: 0, english: 0, left: new Map(), clipped: new Map(), screens: [] };
  const note = (screen, scanned) => {
    result.translated += scanned.translated;
    result.english += scanned.left.length;
    for (const text of scanned.left) {
      const entry = result.left.get(text) ?? { count: 0, screens: [] };
      entry.count += 1;
      if (entry.screens.length < 3 && !entry.screens.includes(screen)) entry.screens.push(screen);
      result.left.set(text, entry);
    }
    for (const item of scanned.clipped) {
      if (!result.clipped.has(item.text)) result.clipped.set(item.text, { ...item, screen });
    }
    const share = (100 * scanned.translated) / (scanned.translated + scanned.left.length || 1);
    result.screens.push({ screen, translated: scanned.translated, english: scanned.left.length });
    log(`${code} ${screen.padEnd(48)} ${share.toFixed(0).padStart(3)}%  clipped ${scanned.clipped.length}`);
  };

  for (const [width, height, main] of [
    [1500, 1000, true],
    [1100, 800, false],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    await prepareContext(context, code);
    const page = await context.newPage();
    const visit = async (route, name) => {
      try {
        await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded", timeout: 25000 });
        if (!(await settle(page))) {
          problem(`${code} ${name}@${width}: no translated label appeared`);
          if (main) await page.screenshot({ path: join(dir, `${name}.png`) });
          return false;
        }
        if (main) await page.screenshot({ path: join(dir, `${name}.png`) });
        const scanned = await scan(page);
        if (main) note(name, scanned);
        else for (const item of scanned.clipped) {
          if (!result.clipped.has(item.text)) result.clipped.set(item.text, { ...item, screen: `${name}@${width}` });
        }
        return true;
      } catch (error) {
        problem(`${code} ${name}@${width}: ${String(error).split("\n")[0].slice(0, 120)}`);
        return false;
      }
    };
    for (const route of ROUTES) await visit(route, slug(route));
    if (main) {
      for (const { id } of threads) {
        if (!(await visit(`/threads/${id}`, `thread-${id}`))) continue;
        // Scroll to the end, then expand collapsed tool groups and look again.
        await page.mouse.move(700, 500);
        for (let i = 0; i < 10; i += 1) await page.mouse.wheel(0, 3000);
        const toggles = page.locator('button[aria-expanded="false"]');
        const count = Math.min(await toggles.count(), 12);
        for (let i = 0; i < count; i += 1) await toggles.nth(i).click({ timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(1500);
        await page.screenshot({ path: join(dir, `thread-${id}-expanded.png`) });
        note(`thread-${id}-expanded`, await scan(page));
      }
    }
    await context.close();
  }
  return result;
}

async function marketplaceShots(browser, threads) {
  mkdirSync(values.shots, { recursive: true });
  const shots = [
    { code: "ru", route: "/settings/plugins/i18n", file: "settings-plugin-ru.png" },
    { code: "de", route: "/settings/appearance", file: "settings-appearance-de.png" },
    ...threads.slice(0, 1).map(({ id }) => ({ code: "de", route: `/threads/${id}`, file: "thread-de.png" })),
  ].filter((shot) => dictionaries[shot.code]);
  for (const shot of shots) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await prepareContext(context, shot.code);
    const page = await context.newPage();
    await page.goto(`${base}${shot.route}`, { waitUntil: "domcontentloaded", timeout: 25000 });
    if (!(await settle(page))) problem(`marketplace screenshot ${shot.file}: no translated label appeared`);
    await page.screenshot({ path: join(values.shots, shot.file) });
    log(`marketplace screenshot ${shot.file}`);
    await context.close();
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function writeReport(results, threads) {
  const json = {
    bbApp: bbVersion,
    complete: problems.length === 0,
    problems,
    threads: threads.map(({ id, provider, title, state }) => ({ id, provider, title, state })),
    locales: {},
  };
  const lines = [`## Live check on bb ${bbVersion}`, ""];
  const screens = Object.values(results)[0]?.screens.length ?? 0;
  lines.push(
    `Checked ${screens} screens per language (${ROUTES.length} routes planned, ` +
      `${threads.length} of ${values["no-threads"] ? 0 : THREADS.length} agent threads).`,
    "",
  );
  lines.push("| Language | Coverage of visible labels | English strings left | Clipped labels |");
  lines.push("|---|---|---|---|");
  for (const [code, result] of Object.entries(results)) {
    const share = (100 * result.translated) / (result.translated + result.english || 1);
    lines.push(`| ${code} | ${share.toFixed(1)} % | ${result.left.size} | ${result.clipped.size} |`);
    json.locales[code] = {
      coverage: Number(share.toFixed(1)),
      translatedNodes: result.translated,
      englishNodes: result.english,
      screens: result.screens,
      english: [...result.left]
        .sort((a, b) => b[1].count - a[1].count)
        .map(([text, entry]) => ({ text, ...entry })),
      clipped: [...result.clipped.values()],
    };
  }
  if (problems.length) {
    lines.push("", "### Not checked", "", "The numbers above are incomplete:", "");
    for (const item of problems) lines.push(`- ${item}`);
  }
  for (const [code, data] of Object.entries(json.locales)) {
    if (data.clipped.length) {
      lines.push("", `### ${code}: clipped labels`, "");
      for (const item of data.clipped) {
        lines.push(`- "${item.text}" on ${item.screen} (${item.width}px, needs ${item.needed}px)`);
      }
    }
    lines.push("", `<details><summary>${code}: most frequent English strings left</summary>`, "");
    for (const item of data.english.slice(0, 40)) {
      lines.push(`- ${item.count}× ${item.text.slice(0, 100).replace(/[|<>]/g, " ")}`);
    }
    lines.push("", "</details>");
  }
  mkdirSync(values.out, { recursive: true });
  writeFileSync(join(values.out, "report.json"), JSON.stringify(json, null, 1));
  writeFileSync(join(values.out, "report.md"), lines.join("\n") + "\n");
  console.log("\n" + lines.slice(0, 6 + Object.keys(results).length).join("\n"));
  log(`report: ${join(values.out, "report.md")}`);
}

// ---------------------------------------------------------------------------

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => {
    stopBb().finally(() => process.exit(128 + (signal === "SIGINT" ? 2 : signal === "SIGTERM" ? 15 : 1)));
  });
}

let browser;
let failed = false;
const results = {};
let threads = [];
try {
  if (!base) {
    await startBb();
    bbCli(["plugin", "install", root, "--yes"], { stdio: "ignore" });
    const installed = bbJson(["plugin", "list"]);
    const list = installed.plugins ?? installed;
    if (!JSON.stringify(list).includes('"i18n"')) throw new Error("the plugin is not installed in the test bb");
    log("plugin installed from", root);
  }
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
  );
  if (bb) await finishOnboarding(browser);
  threads = values["no-threads"] ? [] : await createThreads();
  for (const code of locales) results[code] = await checkLocale(browser, code, threads);
  if (values.shots) await marketplaceShots(browser, threads);
} catch (error) {
  failed = true;
  problem(`aborted: ${String(error?.stack ?? error).split("\n").slice(0, 3).join(" ")}`);
} finally {
  await browser?.close().catch(() => {});
  writeReport(results, threads);
  if (!values.keep) await stopBb();
  else if (bb) log(`bb is still running on ${base}; stop it with: node ${join(bb.app, "dist", "bb-app.js")} stop --data-dir ${bb.dataDir}`);
}
process.exit(failed || problems.length ? 1 : 0);
