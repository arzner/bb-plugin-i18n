#!/usr/bin/env node
/**
 * Windows against Linux (#482): the reports of tools/windows-check.mjs for
 * the same commit, languages and routes on both, side by side. What only
 * one OS shows is what the OS changes: an English string left, a clipped
 * label (Windows has other fonts, its CJK ones above all), a screen's
 * numbers, a value of the machine.
 *
 * Usage:
 *   node tools/windows-check-compare.mjs --reports <dir> [--out <file>]
 *
 *   --reports <dir>  the artifacts `screens-<OS>-<language>` of the
 *                    workflow, each the --out of tools/windows-check.mjs
 *   --out <file>     the comparison in Markdown (default: stdout)
 *
 * Exit code 0; 1 when a language has no report of both OSes.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

/** The labels of one list of a report's layout (`english`, `clipped`, …) as a set of their texts. */
const textsOf = (list = []) => new Set(list.map(({ text }) => text));
const only = (a, b) => [...a].filter((text) => !b.has(text)).sort();

/** The lists of a layout compared by text. */
export const LISTS = Object.freeze(["english", "clipped", "clippedNested", "clippedPlaceholders"]);

/**
 * One layout of one language on both OSes (`locales[code]` or
 * `compact.locales[code]` of report.json): the coverage of each, the
 * screens whose numbers differ, and per list (LISTS) the texts only one OS
 * has.
 */
export function compareLayout(linux, windows) {
  const screens = [];
  const byName = new Map((linux?.screens ?? []).map((screen) => [screen.screen, screen]));
  for (const screen of windows?.screens ?? []) {
    const other = byName.get(screen.screen);
    if (!other || other.translated !== screen.translated || other.english !== screen.english) {
      screens.push({ screen: screen.screen, linux: other ? { translated: other.translated, english: other.english } : null, windows: { translated: screen.translated, english: screen.english } });
    }
    byName.delete(screen.screen);
  }
  for (const other of byName.values()) screens.push({ screen: other.screen, linux: { translated: other.translated, english: other.english }, windows: null });
  const lists = {};
  for (const name of LISTS) {
    const a = textsOf(linux?.[name]);
    const b = textsOf(windows?.[name]);
    lists[name] = { linux: only(a, b), windows: only(b, a), both: [...a].filter((text) => b.has(text)).length };
  }
  return { coverage: { linux: linux?.coverage ?? null, windows: windows?.coverage ?? null }, screens, lists };
}

/** Both reports of one language: each layout (`desktop`, `phone`) and the problems of each run. */
export function compareReports(code, linux, windows) {
  return {
    code,
    desktop: compareLayout(linux.locales?.[code], windows.locales?.[code]),
    phone: compareLayout(linux.compact?.locales?.[code], windows.compact?.locales?.[code]),
    problems: { linux: linux.problems ?? [], windows: windows.problems ?? [] },
  };
}

const cell = (texts) => (texts.length ? texts.map((text) => `\`${text.replaceAll("`", "'").replaceAll("|", "\\|").slice(0, 80)}\``).join(", ") : "–");

/** The comparison of every language in Markdown; `values`: per language the Windows values check (values-<code>.json), when there is one. */
export function renderComparison(results, values = {}) {
  const lines = ["## Windows against Linux", "", "| Language | Layout | Coverage Linux | Coverage Windows | Screens that differ | Only on Windows | Only on Linux |", "|---|---|---|---|---|---|---|"];
  for (const result of results) {
    for (const layout of ["desktop", "phone"]) {
      const data = result[layout];
      const side = (os) =>
        LISTS.map((name) => (data.lists[name][os].length ? `${name}: ${cell(data.lists[name][os])}` : null))
          .filter(Boolean)
          .join("<br>") || "–";
      lines.push(
        `| ${result.code} | ${layout} | ${data.coverage.linux ?? "–"} | ${data.coverage.windows ?? "–"} | ${data.screens.map(({ screen }) => screen).join(", ") || "–"} | ${side("windows")} | ${side("linux")} |`,
      );
    }
  }
  const problems = results.flatMap(({ code, problems }) => [
    ...problems.windows.map((text) => `- ${code}, Windows: ${text}`),
    ...problems.linux.map((text) => `- ${code}, Linux: ${text}`),
  ]);
  if (problems.length) lines.push("", "Problems of the runs:", "", ...problems);
  const shown = Object.entries(values);
  if (shown.length) {
    lines.push("", "### The machine's values on Windows", "", "| Language | Paths shown | Kinds that differ from English |", "|---|---|---|");
    for (const [code, report] of shown) {
      const paths = [...new Set(report.routes.flatMap(({ en }) => en.path ?? []))];
      const differs = report.routes.filter(({ differs }) => Object.keys(differs).length).map(({ route, differs }) => `${route}: ${Object.keys(differs).join(", ")}`);
      lines.push(`| ${code} | ${cell(paths)} | ${differs.join("<br>") || "none"} |`);
    }
  }
  return `${lines.join("\n")}\n`;
}

const readJson = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { values } = parseArgs({ options: { reports: { type: "string" }, out: { type: "string" } } });
  if (!values.reports) {
    console.error("usage: node tools/windows-check-compare.mjs --reports <dir> [--out <file>]");
    process.exit(2);
  }
  const codes = [...new Set(readdirSync(values.reports).map((name) => /^screens-(?:Windows|Linux)-(.+)$/.exec(name)?.[1]).filter(Boolean))].sort();
  const results = [];
  const windowsValues = {};
  let missing = false;
  for (const code of codes) {
    const linux = readJson(join(values.reports, `screens-Linux-${code}`, "screens", "report.json"));
    const windows = readJson(join(values.reports, `screens-Windows-${code}`, "screens", "report.json"));
    if (!linux || !windows) {
      console.error(`${code}: no report of ${!linux ? "Linux" : "Windows"}`);
      missing = true;
      continue;
    }
    results.push(compareReports(code, linux, windows));
    const shown = readJson(join(values.reports, `screens-Windows-${code}`, "values", `values-${code}.json`));
    if (shown) windowsValues[code] = shown;
  }
  const markdown = renderComparison(results, windowsValues);
  if (values.out) writeFileSync(values.out, markdown);
  else process.stdout.write(markdown);
  process.exit(missing ? 1 : 0);
}
