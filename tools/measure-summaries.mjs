/**
 * Widths of bb's work summaries on a phone (#396, #470, #471).
 *
 * bb 0.52 sums up an agent's work by concept (thread-detail `Pd`, `Od`,
 * `kd`, `Ad`): "Explored 2 files, 1 search, ran 1 command". This script
 * builds such summaries of one, two and three concepts, closed and running,
 * translates them with the plugin's own engine in every language, and
 * measures them in Chrome with bb's CSS and bb's fonts at 15 px (bb's touch
 * layout raises `--text-sm` to 0.9375rem) against the 326 px a phone's row
 * leaves the title at 390 px. Each summary is measured as one text, as a
 * closed step's header shows it; a group's header of two pieces (bb's
 * `gap-1` between them, the rest in `font-medium` while it runs) takes a few
 * pixels more.
 *
 * bb's CSS loads Inter from `/assets/`. Over `file://` that fails and Chrome
 * falls back to a system font, which is narrower for Latin and Cyrillic
 * (#471): so the page stands at a made-up origin whose `/assets/` are bb's,
 * and every face is loaded before measuring. The widths then match the
 * bare-host live check to the pixel.
 *
 * The report weighs each summary by how often it is likely seen (`WEIGHTS`):
 * exploring, editing and commands with small counts count most, a summary
 * bb never shows nothing. It prints,
 * per language and over the summaries that fit in English, the weighted
 * share of those cut in the translation, of two concepts and of three apart
 * (three nearly fill the row in English), the plain count, the count of
 * the "common" set (two concepts of exploring, editing, creating, commands,
 * tools and subagents, closed, counts 1 to 5: #471's 342), and the single
 * concepts cut.
 *
 * Usage:
 *   node tools/measure-summaries.mjs [--bb-app <dir>] [--out <file>]
 *        [--base <file>] [--lang ru,de] [--list <lang>] [--limit <n>]
 *
 *   --bb-app <dir>  an unpacked bb-app package (default: bb-app of the
 *                   version in dict/source/meta.json, fetched with npm pack)
 *   --out <file>    write the summaries, translations and widths as JSON
 *   --base <file>   an earlier --out (another branch's dictionaries) to
 *                   compare with: before → after, newly cut, fixed
 *   --lang <list>   languages to report (default: all)
 *   --list <lang>   list that language's cut summaries, most frequent first
 *   --limit <n>     how many to list (default 40)
 *   --concepts <n>  list only summaries of that many concepts
 *   --measured <f>  report an earlier --out again instead of measuring
 *   --text <lang>   only measure the texts given after the options in that
 *                   language (`--text ru -- "Изучено: 1 файл"`)
 *
 * Needs `playwright-core` (a dev dependency) and Google Chrome (or
 * CHROME_PATH). It reads no bb that runs and starts none.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { build } from "esbuild";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The room of a work summary's title in a phone's row at 390 px. */
export const ROOM = 326;

/** bb's plural (thread-detail `Qu`). */
const counted = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * bb 0.52's concepts, closed and running (`Od`, `kd`); two of one `group`
 * are never in one summary (exploration is one concept, so are file changes).
 */
export const KINDS = {
  explore: { group: "explore", closed: (n) => `explored ${counted(n, "file")}`, running: (n) => `exploring ${counted(n, "file")}` },
  exploreS: { group: "explore", closed: (n) => `explored ${counted(n, "file")}, 1 search`, running: (n) => `exploring ${counted(n, "file")}, 1 search` },
  edit: { group: "files", closed: (n) => `edited ${counted(n, "file")}`, running: (n) => `editing ${counted(n, "file")}` },
  create: { group: "files", closed: (n) => `created ${counted(n, "file")}`, running: (n) => `creating ${counted(n, "file")}` },
  cmd: { group: "cmd", closed: (n) => `ran ${counted(n, "command")}`, running: (n) => `running ${counted(n, "command")}` },
  tool: { group: "tool", closed: (n) => `ran ${counted(n, "tool")}`, running: (n) => `running ${counted(n, "tool")}` },
  sub: { group: "sub", closed: (n) => `ran ${counted(n, "subagent")}`, running: (n) => `running ${counted(n, "subagent")}` },
  ext: { group: "ext", closed: (n) => `ran ${counted(n, "plugin step")}`, running: (n) => `running ${counted(n, "plugin step")}` },
  web: { group: "web", closed: (n) => `researched ${counted(n, "search query", "search queries")}`, running: (n) => `researching ${counted(n, "search query", "search queries")}` },
  view: { group: "view", closed: (n) => `viewed ${counted(n, "image")}`, running: (n) => `viewing ${counted(n, "image")}` },
  gen: { group: "gen", closed: (n) => `generated ${counted(n, "image")}`, running: (n) => `generating ${counted(n, "image")}` },
  plan: { group: "plan", closed: (n) => `updated plan ${counted(n, "time")}`, running: () => `updating plan` },
  // Alone only: a concept's longest lists, every count the same.
  exploreAll: {
    group: "explore",
    single: true,
    closed: (n) => `explored ${counted(n, "file")}, ${counted(n, "search", "searches")}, ${counted(n, "list")}`,
    running: (n) => `exploring ${counted(n, "file")}, ${counted(n, "search", "searches")}, ${counted(n, "list")}`,
  },
  webAll: {
    group: "web",
    single: true,
    closed: (n) => `researched ${counted(n, "search query", "search queries")}, ${counted(n, "web page")}`,
    running: (n) => `researching ${counted(n, "search query", "search queries")}, ${counted(n, "web page")}`,
  },
};

/**
 * How often a summary is likely seen, relative: the product of its concepts'
 * weights, its counts' weights and its state's. An estimate of an agent's
 * usual turn (it explores, edits and runs commands; a tool, a subagent or a
 * web search is rarer, an image or a plugin step rarer still; small counts
 * are the rule), not a measurement: it only orders the work.
 *
 * bb 0.52 shows a summary of several concepts in progress nowhere (#470):
 * a running group gathers one kind of work, and the rollup of a running turn
 * shows its latest step instead. Those summaries are measured and listed, as
 * the dictionaries write them, but weigh nothing (`severalRunning`).
 */
export const WEIGHTS = {
  kinds: {
    explore: 6, exploreS: 4, exploreAll: 1, edit: 5, create: 2, cmd: 6, tool: 2, sub: 1, ext: 0.3, web: 1, webAll: 0.5,
    view: 0.5, gen: 0.2, plan: 1,
  },
  counts: { 1: 8, 2: 4, 3: 3, 5: 2, 12: 1 },
  states: { closed: 1, running: 0.5, severalRunning: 0 },
};

/** The concepts of #471's common set: 342 summaries of two of them, closed, counts 1–5. */
const COMMON = new Set(["explore", "exploreS", "edit", "create", "cmd", "tool", "sub"]);

/** Every summary measured: `{ en, state, kinds, counts, weight, common }`. */
export function summaries() {
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const keys = Object.keys(KINDS).filter((k) => !KINDS[k].single);
  const out = [];
  const add = (state, kinds, counts) => {
    const en = cap(kinds.map((k, i) => KINDS[k][state](counts[i])).join(", "));
    const weight =
      WEIGHTS.states[state === "running" && kinds.length > 1 ? "severalRunning" : state] * kinds.reduce((w, k, i) => w * WEIGHTS.kinds[k] * WEIGHTS.counts[counts[i]], 1);
    const common =
      state === "closed" && kinds.length === 2 && kinds.every((k) => COMMON.has(k)) && counts.every((n) => n <= 5);
    out.push({ en, state, kinds, counts, weight, common });
  };
  for (const state of ["closed", "running"]) {
    for (const a of Object.keys(KINDS).filter((k) => KINDS[k].single)) for (const n of [1, 2, 5, 12]) add(state, [a], [n]);
    for (const a of keys) {
      for (const n of [1, 2, 5, 12]) add(state, [a], [n]);
      for (const b of keys) {
        if (KINDS[a].group === KINDS[b].group) continue;
        for (const n1 of [1, 2, 5, 12]) for (const n2 of [1, 2, 5, 12]) add(state, [a, b], [n1, n2]);
        for (const c of keys) {
          if (KINDS[c].group === KINDS[a].group || KINDS[c].group === KINDS[b].group) continue;
          for (const n of [1, 3, 12]) add(state, [a, b, c], [n, n, n]);
        }
      }
    }
  }
  // "Updating plan" has no count: one summary for all of them.
  const seen = new Map();
  for (const item of out) {
    const earlier = seen.get(item.en);
    if (earlier) earlier.weight += item.weight;
    else seen.set(item.en, item);
  }
  return [...seen.values()];
}

/** `{ [locale]: { [en]: translation | null } }` by the engine of this checkout. */
async function translateAll(items) {
  const work = mkdtempSync(join(tmpdir(), "bb-measure-"));
  try {
    const file = join(work, "engine.mjs");
    await build({
      stdin: {
        contents:
          'export { dictionaryFor, patternsFor, REGISTRY } from "./src/engine.js";\n' +
          'export { translateValue } from "./src/translate.js";\n',
        resolveDir: root,
        loader: "ts",
      },
      bundle: true,
      platform: "node",
      format: "esm",
      outfile: file,
      logLevel: "error",
    });
    const { dictionaryFor, patternsFor, REGISTRY, translateValue } = await import(pathToFileURL(file).href);
    const result = {};
    for (const locale of REGISTRY) {
      const dictionary = dictionaryFor(locale);
      const patterns = patternsFor(locale);
      result[locale] = {};
      for (const { en } of items) result[locale][en] = translateValue(dictionary, en, patterns);
    }
    return result;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

/** An unpacked bb-app package: `{ dir, cleanup }`. */
function bbApp(dir) {
  if (dir) return { dir, cleanup: () => {} };
  const { bbApp: version } = JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8"));
  const work = mkdtempSync(join(tmpdir(), "bb-app-"));
  const cleanup = () => rmSync(work, { recursive: true, force: true });
  try {
    const packed = execFileSync("npm", ["pack", `bb-app@${version}`, "--silent", "--pack-destination", work], {
      encoding: "utf8",
    })
      .trim()
      .split("\n")
      .pop();
    execFileSync("tar", ["-xzf", join(work, packed), "-C", work]);
    return { dir: join(work, "package"), cleanup };
  } catch (error) {
    cleanup();
    throw error;
  }
}

/** Chrome with a phone's page of bb's CSS and fonts: `{ browser, page }`. */
async function openPage(appDir) {
  const dist = join(appDir, "app", "dist");
  const index = readFileSync(join(dist, "index.html"), "utf8");
  const css = [...index.matchAll(/href="(\/assets\/index-[^"]+\.css)"/g)].map((m) => m[1]);
  if (css.length === 0) throw new Error(`no bb stylesheet in ${join(dist, "index.html")}`);
  const browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
  );
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
    await page.route("http://bb.invalid/**", async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/page.html") {
        const links = css.map((href) => `<link rel="stylesheet" href="${href}">`).join("");
        return route.fulfill({
          contentType: "text/html",
          body: `<html><head>${links}<style>:root{--text-sm:.9375rem}</style></head><body><span id="m" class="text-sm leading-5 whitespace-pre">Ag</span></body></html>`,
        });
      }
      const file = join(dist, path);
      if (!file.startsWith(dist) || !existsSync(file)) return route.abort();
      const type = path.endsWith(".css") ? "text/css" : path.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
      return route.fulfill({ contentType: type, body: readFileSync(file) });
    });
    await page.goto("http://bb.invalid/page.html", { waitUntil: "load" });
    const faces = await page.evaluate(async () => {
      await Promise.all([...document.fonts].map((face) => face.load().catch(() => null)));
      await document.fonts.ready;
      return [...document.fonts].map((face) => `${face.family} ${face.status}`);
    });
    if (faces.length === 0 || faces.some((face) => !face.endsWith(" loaded"))) throw new Error(`bb's fonts did not load: ${faces.join(", ")}`);
    return { browser, page };
  } catch (error) {
    await browser.close();
    throw error;
  }
}

/** `{ font, en: { [en]: px }, tr: { [locale]: { [en]: px | null } } }`. */
async function measure(appDir, items, result) {
  const { browser, page } = await openPage(appDir);
  try {
    return await page.evaluate(
      ({ items, result }) => {
        const m = document.getElementById("m");
        const width = (text, lang) => {
          if (text === null) return null;
          document.documentElement.lang = lang;
          m.textContent = text;
          return m.getBoundingClientRect().width;
        };
        const out = { font: `${getComputedStyle(m).fontFamily} ${getComputedStyle(m).fontSize}`, en: {}, tr: {} };
        for (const { en } of items) out.en[en] = width(en, "en");
        for (const locale in result) {
          out.tr[locale] = {};
          for (const { en } of items) out.tr[locale][en] = width(result[locale][en], locale);
        }
        return out;
      },
      { items, result },
    );
  } finally {
    await browser.close();
  }
}

/** Widths of some texts in one language, for trying wordings: `[[text, px]]`. */
async function measureTexts(appDir, lang, texts) {
  const { browser, page } = await openPage(appDir);
  try {
    return await page.evaluate(
      ({ lang, texts }) => {
        const m = document.getElementById("m");
        document.documentElement.lang = lang;
        return texts.map((text) => {
          m.textContent = text;
          return [text, m.getBoundingClientRect().width];
        });
      },
      { lang, texts },
    );
  } finally {
    await browser.close();
  }
}

/** Cut in the translation: wider than the row. An English one (no translation) counts as English. */
const cutIn = (run, locale, en) => {
  const w = run.widths.tr[locale]?.[en];
  return (w ?? run.widths.en[en]) > ROOM;
};

/** The report's numbers of one run in one language, over the summaries that fit in English. */
export function tally(run, locale, base = null) {
  const fits = run.items.filter((item) => run.widths.en[item.en] <= ROOM);
  const cut = fits.filter((item) => cutIn(run, locale, item.en));
  const share = (size) => {
    const sum = (list) => list.filter((item) => item.kinds.length === size).reduce((s, item) => s + item.weight, 0);
    return sum(cut) / sum(fits);
  };
  const numbers = {
    two: share(2),
    three: share(3),
    cut: cut.length,
    of: fits.length,
    common: cut.filter((item) => item.common).length,
    commonOf: fits.filter((item) => item.common).length,
    single: cut.filter((item) => item.kinds.length === 1).length,
  };
  if (base) {
    // Only summaries the base measured in this language compare.
    const comparable = (item) => base.widths.en[item.en] !== undefined && base.widths.tr[locale]?.[item.en] !== undefined;
    const before = (item) => cutIn(base, locale, item.en);
    numbers.newly = cut.filter((item) => comparable(item) && !before(item));
    numbers.newlySingle = numbers.newly.filter((item) => item.kinds.length === 1);
    numbers.fixed = fits.filter((item) => comparable(item) && before(item) && !cutIn(run, locale, item.en)).length;
  }
  return numbers;
}

const percent = (x) => `${(100 * x).toFixed(1)} %`;

function report(run, base, locales) {
  console.log(`${run.items.length} summaries; English fits in ${run.items.filter((i) => run.widths.en[i.en] <= ROOM).length} at ${ROOM} px (${run.widths.font})`);
  if (base) {
    console.log("| | two concepts, weighted | three, weighted | cut | common two-concept (closed, 1–5) | single concepts | newly cut | fixed |");
    console.log("|---|---|---|---|---|---|---|---|");
  } else {
    console.log("| | two concepts, weighted | three, weighted | cut | common two-concept (closed, 1–5) | single concepts |");
    console.log("|---|---|---|---|---|---|");
  }
  for (const locale of locales) {
    const now = tally(run, locale, base);
    if (!base) {
      console.log(`| ${locale} | ${percent(now.two)} | ${percent(now.three)} | ${now.cut} of ${now.of} | ${now.common} of ${now.commonOf} | ${now.single} |`);
      continue;
    }
    const was = tally(base, locale);
    console.log(
      `| ${locale} | ${percent(was.two)} → ${percent(now.two)} | ${percent(was.three)} → ${percent(now.three)} | ${was.cut} → ${now.cut} | ${was.common} → ${now.common} | ${was.single} → ${now.single} | ${now.newly.length} (single ${now.newlySingle.length}) | ${now.fixed} |`,
    );
  }
}

function list(run, base, locale, limit, size) {
  const fits = run.items.filter(
    (item) => run.widths.en[item.en] <= ROOM && cutIn(run, locale, item.en) && (!size || item.kinds.length === size),
  );
  fits.sort((a, b) => b.weight - a.weight);
  console.log(`\n${locale}: ${fits.length} cut, most frequent first (weight, English px, ${base ? "before → " : ""}px)`);
  for (const item of fits.slice(0, limit)) {
    const was = base?.widths.tr[locale]?.[item.en];
    const w = run.widths.tr[locale][item.en] ?? run.widths.en[item.en];
    const before = base ? `${was === undefined || was === null ? "–" : Math.round(was)} → ` : "";
    console.log(
      `${item.weight.toFixed(1).padStart(6)} ${String(Math.round(run.widths.en[item.en])).padStart(4)} ${before}${Math.round(w)}  ${item.en} | ${run.result[locale][item.en] ?? "(English)"}`,
    );
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      "bb-app": { type: "string" },
      out: { type: "string" },
      base: { type: "string" },
      lang: { type: "string" },
      list: { type: "string" },
      limit: { type: "string", default: "40" },
      concepts: { type: "string" },
      measured: { type: "string" },
      text: { type: "string" },
    },
    allowPositionals: true,
  });
  if (values.text) {
    const app = bbApp(values["bb-app"]);
    try {
      for (const [text, width] of await measureTexts(app.dir, values.text, positionals)) {
        console.log(`${width.toFixed(1).padStart(6)} ${width > ROOM ? "cut" : "   "}  ${text}`);
      }
    } finally {
      app.cleanup();
    }
    return;
  }
  let run;
  if (values.measured) run = JSON.parse(readFileSync(values.measured, "utf8"));
  else {
    const items = summaries();
    const result = await translateAll(items);
    const app = bbApp(values["bb-app"]);
    try {
      run = { items, result, widths: await measure(app.dir, items, result) };
    } finally {
      app.cleanup();
    }
  }
  if (values.out) writeFileSync(values.out, JSON.stringify(run));
  const base = values.base ? JSON.parse(readFileSync(values.base, "utf8")) : null;
  const locales = values.lang ? values.lang.split(",") : Object.keys(run.result);
  report(run, base, locales);
  if (values.list) list(run, base, values.list, Number(values.limit), Number(values.concepts ?? 0));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
