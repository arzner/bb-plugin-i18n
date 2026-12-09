#!/usr/bin/env node
/**
 * Pieces of the live check that need no browser: which languages there are,
 * the CI matrix, report.md from report.json, and merging the reports of
 * single-language runs into one.
 *
 * Usage (CI):
 *   node tools/livecheck-report.mjs matrix
 *
 * prints two lines for $GITHUB_OUTPUT: `locales=de,ru,…` and
 * `matrix={"include":[{"locale":"de","fonts":""},…]}`, one entry per language
 * of the registry in src/dictionaries/. `fonts` names the Debian packages
 * Chrome needs to render that language (a CJK font for Chinese, Japanese,
 * Korean), so adding a language never needs a workflow edit.
 */
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** A language is a BCP 47 tag: `ru`, `zh-CN` (same rule as scripts/build-dictionary.mjs). */
export const LANG = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

/** The languages of the registry: every generated src/dictionaries/<lang>.ts. */
export function registryLocales(dir = join(root, "src", "dictionaries")) {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".ts"))
    .map((name) => name.slice(0, -3))
    .filter((name) => LANG.test(name))
    .sort();
}

/**
 * `--locale de,ru` → `["de", "ru"]`; no value → every known language.
 * Unknown or repeated languages are errors, not silent no-ops.
 */
export function selectLocales(value, known) {
  if (value === undefined) return [...known];
  const list = value.split(",").map((code) => code.trim()).filter(Boolean);
  if (!list.length) throw new Error("--locale: no language given");
  for (const code of list) {
    if (!known.includes(code)) {
      throw new Error(`--locale: unknown language "${code}" (known: ${known.join(", ")})`);
    }
  }
  const repeated = list.find((code, index) => list.indexOf(code) !== index);
  if (repeated) throw new Error(`--locale: "${repeated}" given twice`);
  return list;
}

/** Scripts the default fonts of an Ubuntu runner do not cover. */
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** Debian font packages needed to render a dictionary's values. */
export function fontPackages(values) {
  for (const value of values) if (CJK.test(value)) return ["fonts-noto-cjk"];
  return [];
}

/** One matrix entry per language: `{ locale, fonts }` (fonts space-separated). */
export function matrixEntries(dictionaries) {
  return Object.entries(dictionaries).map(([locale, dictionary]) => ({
    locale,
    fonts: fontPackages(Object.values(dictionary)).join(" "),
  }));
}

const share = (data) => (100 * data.translatedNodes) / (data.translatedNodes + data.englishNodes || 1);

/** report.md (the summary for a pull request) from report.json. */
export function renderMarkdown(report) {
  const locales = Object.entries(report.locales ?? {});
  const lines = [`## Live check on bb ${report.bbApp}`, ""];
  const counts = [...new Set(locales.map(([, data]) => data.screens?.length ?? 0))].sort((a, b) => a - b);
  const screens = counts.length > 1 ? `${counts[0]}–${counts.at(-1)}` : String(counts[0] ?? 0);
  lines.push(
    `Checked ${screens} screens per language (${report.routes ?? "?"} routes planned, ` +
      `${report.threads?.length ?? 0} of ${report.threadsPlanned ?? 0} agent threads).`,
    "",
  );
  lines.push("| Language | Coverage of visible labels | English strings left | Clipped labels |");
  lines.push("|---|---|---|---|");
  for (const [code, data] of locales) {
    lines.push(
      `| ${code} | ${share(data).toFixed(1)} % | ${data.english?.length ?? 0} | ${data.clipped?.length ?? 0} |`,
    );
  }
  if (report.problems?.length) {
    lines.push("", "### Not checked", "", "The numbers above are incomplete:", "");
    for (const item of report.problems) lines.push(`- ${item}`);
  }
  for (const [code, data] of locales) {
    if (data.clipped?.length) {
      lines.push("", `### ${code}: clipped labels`, "");
      for (const item of data.clipped) {
        lines.push(`- "${item.text}" on ${item.screen} (${item.width}px, needs ${item.needed}px)`);
      }
    }
    lines.push("", `<details><summary>${code}: most frequent English strings left</summary>`, "");
    for (const item of (data.english ?? []).slice(0, 40)) {
      lines.push(`- ${item.count}× ${item.text.slice(0, 100).replace(/[|<>]/g, " ")}`);
    }
    lines.push("", "</details>");
  }
  return lines.join("\n") + "\n";
}

/**
 * One report.json from the reports of single-language runs (the CI matrix).
 * `expected` lists the languages that must be there; a missing one is a
 * problem, so the merged report is incomplete and the gate fails.
 */
export function mergeReports(reports, expected = []) {
  const merged = {
    bbApp: reports[0]?.bbApp ?? "?",
    complete: true,
    problems: [],
    routes: 0,
    threadsPlanned: 0,
    threads: [],
    locales: {},
  };
  const seen = new Set();
  for (const report of reports) {
    const codes = Object.keys(report.locales ?? {});
    const tag = codes.join(", ") || "?";
    if (report.bbApp !== merged.bbApp) {
      merged.problems.push(`${tag}: checked on bb ${report.bbApp}, not ${merged.bbApp}`);
    }
    if (!report.complete) merged.complete = false;
    for (const item of report.problems ?? []) {
      merged.problems.push(codes.some((code) => item.startsWith(`${code} `)) ? item : `${tag}: ${item}`);
    }
    merged.routes = Math.max(merged.routes, report.routes ?? 0);
    merged.threadsPlanned = Math.max(merged.threadsPlanned, report.threadsPlanned ?? 0);
    for (const thread of report.threads ?? []) {
      if (!seen.has(thread.id)) merged.threads.push(thread);
      seen.add(thread.id);
    }
    for (const code of codes) {
      if (merged.locales[code]) merged.problems.push(`${code}: reported twice`);
      merged.locales[code] = report.locales[code];
    }
  }
  for (const code of expected) {
    if (!merged.locales[code]) merged.problems.push(`${code}: no report (the live check of this language did not finish)`);
  }
  if (merged.problems.length) merged.complete = false;
  const order = [...expected, ...Object.keys(merged.locales).sort()];
  merged.locales = Object.fromEntries(
    [...new Set(order)].filter((code) => merged.locales[code]).map((code) => [code, merged.locales[code]]),
  );
  return merged;
}

async function main() {
  const [command] = process.argv.slice(2);
  if (command !== "matrix") {
    console.error("usage: node tools/livecheck-report.mjs matrix");
    process.exit(2);
  }
  const locales = registryLocales();
  if (!locales.length) throw new Error("no dictionaries in src/dictionaries/");
  const dictionaries = {};
  for (const code of locales) {
    const module = await import(pathToFileURL(join(root, "src", "dictionaries", `${code}.ts`)).href);
    dictionaries[code] = module.default;
  }
  console.log(`locales=${locales.join(",")}`);
  console.log(`matrix=${JSON.stringify({ include: matrixEntries(dictionaries) })}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
