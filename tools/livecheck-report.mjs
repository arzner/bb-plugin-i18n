#!/usr/bin/env node
/**
 * Pieces of the live check that need no browser: which languages there are,
 * which ports a run may use, the CI matrix, counting a language's screens,
 * report.json and report.md, and merging the reports of single-language runs
 * into one.
 *
 * Usage (CI):
 *   node tools/livecheck-report.mjs matrix
 *
 * prints two lines for $GITHUB_OUTPUT: `locales=de,ru,…` and
 * `matrix=["de","ru",…]`, the languages of the registry in src/dictionaries/,
 * so adding a language never needs a workflow edit.
 */
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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

/** The bb you work in. Nothing in the live check may talk to it. */
export const LIVE_PORT = 38886;

/**
 * The server port of the throwaway bb (`--port`; its host daemon gets the
 * next one) and the origin of `--base`. Refuses an invalid port and any
 * target that is the bb you work in.
 */
export function resolveTarget({ port: portValue, base: baseValue }) {
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1024 || port > 65534) {
    throw new Error(`invalid --port: ${portValue}`);
  }
  const base = baseValue ? new URL(baseValue).origin : undefined;
  const basePort = base
    ? Number(new URL(base).port || (new URL(base).protocol === "https:" ? 443 : 80))
    : port;
  if ([port, port + 1, basePort].includes(LIVE_PORT)) {
    throw new Error(`port ${LIVE_PORT} is the bb you work in; use a test instance`);
  }
  return { port, base };
}

/** Share of translated text nodes in percent; 0 when there is no text at all. */
export const coverage = (translated, english) => (100 * translated) / (translated + english || 1);

/** What tools/livecheck.mjs collects for one language before the report. */
export function newLocaleResult() {
  return { translated: 0, english: 0, left: new Map(), clipped: new Map(), placeholders: new Map(), screens: [] };
}

/** Adds clipped labels; the first screen a label was clipped on is the one reported. */
export function noteClipped(result, screen, clipped) {
  for (const item of clipped) {
    if (!result.clipped.has(item.text)) result.clipped.set(item.text, { ...item, screen });
  }
}

/**
 * Adds clipped placeholders (#336), apart from the clipped labels: the CI
 * gate does not count them yet. The first screen a placeholder was cut on
 * is the one reported.
 */
export function notePlaceholders(result, screen, placeholders = []) {
  for (const item of placeholders) {
    if (!result.placeholders.has(item.text)) result.placeholders.set(item.text, { ...item, screen });
  }
}

/**
 * Adds the scan of a screen (`{ translated, left, clipped, placeholders }`):
 * its counts, the English strings left with up to three screens each, its
 * clipped labels and its clipped placeholders.
 */
export function noteScan(result, screen, scanned) {
  result.translated += scanned.translated;
  result.english += scanned.left.length;
  for (const text of scanned.left) {
    const entry = result.left.get(text) ?? { count: 0, screens: [] };
    entry.count += 1;
    if (entry.screens.length < 3 && !entry.screens.includes(screen)) entry.screens.push(screen);
    result.left.set(text, entry);
  }
  noteClipped(result, screen, scanned.clipped);
  notePlaceholders(result, screen, scanned.placeholders);
  result.screens.push({ screen, translated: scanned.translated, english: scanned.left.length });
}

/** report.json entry of one language in one layout. */
function localeEntry(result) {
  const share = coverage(result.translated, result.english);
  return {
    coverage: Number(share.toFixed(1)),
    translatedNodes: result.translated,
    englishNodes: result.english,
    screens: result.screens,
    english: [...result.left]
      .sort((a, b) => b[1].count - a[1].count)
      .map(([text, entry]) => ({ text, ...entry })),
    clipped: [...result.clipped.values()],
    clippedPlaceholders: [...(result.placeholders?.values() ?? [])],
  };
}

const threadEntry = ({ id, provider, title, state }) => ({ id, provider, title, state });

/**
 * report.json: `results` maps each checked language to its `newLocaleResult`;
 * the run is complete when nothing landed in `problems`. A result with a
 * `compact` result (the phone layout, `phoneWidth` wide) adds the section
 * `compact: { width, locales }`, which tools/livecheck-gate.mjs reports as
 * `<code>@<width>`. Every layout lists its clipped labels (`clipped`:
 * `{ text, screen }` with `width` and `needed`, and `height`,
 * `neededHeight` and `widthCut` where the label's height cuts it,
 * livecheck-screens.mjs `clipSize`) and, apart from them, its clipped placeholders
 * (`clippedPlaceholders`, #336:
 * `{ text, english, screen }` with `width` and `needed` of an input or of
 * a textarea's line that does not wrap, or `rows` and `lines` of a
 * textarea), which the gate does not fail on yet.
 *
 * `dialogs` (`{ width, planned, threads, problems }`, given when the local
 * run with agent threads opened bb's dialogs and menus, see
 * tools/livecheck-dialogs.mjs) adds the section `dialogs: { width, planned,
 * threads, problems, locales }`, with the `dialogs` result of each language:
 * `planned` names the dialog screens of a language, `threads` the agent
 * threads only the dialogs use, `problems` what of them could not be
 * checked. All of it is kept apart from `locales`, `compact`, `problems` and
 * `complete`, so the coverage stays comparable with the baseline of main and
 * the gate never reads it; tools/livecheck.mjs still exits with 1 on a
 * dialog problem.
 */
export function buildReport({ bbApp, problems, routes, threadsPlanned, threads, results, phoneWidth, dialogs }) {
  const json = {
    bbApp,
    complete: problems.length === 0,
    problems,
    routes,
    threadsPlanned,
    threads: threads.map(threadEntry),
    locales: {},
  };
  if (dialogs) {
    json.dialogs = {
      width: dialogs.width ?? null,
      planned: [...(dialogs.planned ?? [])],
      threads: (dialogs.threads ?? []).map(threadEntry),
      problems: [...(dialogs.problems ?? [])],
      locales: {},
    };
  }
  for (const [code, result] of Object.entries(results)) {
    json.locales[code] = localeEntry(result);
    if (result.compact) {
      json.compact ??= { width: phoneWidth, locales: {} };
      json.compact.locales[code] = localeEntry(result.compact);
    }
    if (result.dialogs && json.dialogs) json.dialogs.locales[code] = localeEntry(result.dialogs);
  }
  return json;
}

/** Every layout of a report as [label, entry]: `ru`, then `ru@390`. */
function sections(report) {
  const list = [];
  for (const [code, data] of Object.entries(report.locales ?? {})) {
    list.push([code, data]);
    const phone = report.compact?.locales?.[code];
    if (phone) list.push([`${code}@${report.compact.width}`, phone]);
  }
  return list;
}

const share = (data) => coverage(data.translatedNodes, data.englishNodes);

/**
 * The room a clipped label has and needs: its width, and, cut by its
 * height (a line clamp, #382), its height; both where it is wider than its
 * box too.
 */
function clipRoom({ width, needed, height, neededHeight, widthCut }) {
  const wide = `${width}px, needs ${needed}px`;
  if (neededHeight === undefined) return wide;
  const tall = `${height}px high, needs ${neededHeight}px`;
  // A report of an older run has no `widthCut`: the widths tell.
  return (widthCut ?? needed > width + 1) ? `${wide}; ${tall}` : tall;
}

/** report.md (the summary for a pull request) from report.json. */
export function renderMarkdown(report) {
  const locales = sections(report);
  const lines = [`## Live check on bb ${report.bbApp}`, ""];
  const range = (entries) => {
    const counts = [...new Set(entries.map((data) => data.screens?.length ?? 0))].sort((a, b) => a - b);
    return counts.length > 1 ? `${counts[0]}–${counts.at(-1)}` : String(counts[0] ?? 0);
  };
  const desktop = range(Object.values(report.locales ?? {}));
  const screens = report.compact
    ? `${desktop} desktop and ${range(Object.values(report.compact.locales ?? {}))} phone ` +
      `(${report.compact.width}px)`
    : desktop;
  lines.push(
    `Checked ${screens} screens per language (${report.routes ?? "?"} routes planned, ` +
      `${report.threads?.length ?? 0} of ${report.threadsPlanned ?? 0} agent threads).`,
    "",
  );
  lines.push("| Language | Coverage of visible labels | English strings left | Clipped labels | Clipped placeholders |");
  lines.push("|---|---|---|---|---|");
  for (const [code, data] of locales) {
    lines.push(
      `| ${code} | ${share(data).toFixed(1)} % | ${data.english?.length ?? 0} | ${data.clipped?.length ?? 0} | ` +
        `${data.clippedPlaceholders?.length ?? 0} |`,
    );
  }
  if (report.problems?.length) {
    lines.push("", "### Not checked", "", "The numbers above are incomplete:", "");
    for (const item of report.problems) lines.push(`- ${item}`);
  }
  const details = (label, data) => {
    if (data.clipped?.length) {
      lines.push("", `### ${label}: clipped labels`, "");
      for (const item of data.clipped) lines.push(`- "${item.text}" on ${item.screen} (${clipRoom(item)})`);
    }
    if (data.clippedPlaceholders?.length) {
      lines.push("", `### ${label}: clipped placeholders (not in the CI gate yet)`, "");
      for (const item of data.clippedPlaceholders) {
        const room = item.lines === undefined
          ? `${item.width}px, needs ${item.needed}px`
          : `${item.rows} line${item.rows === 1 ? "" : "s"}, needs ${item.lines}`;
        lines.push(`- "${item.text}" (English "${item.english}") on ${item.screen} (${room})`);
      }
    }
    lines.push("", `<details><summary>${label}: most frequent English strings left</summary>`, "");
    for (const item of (data.english ?? []).slice(0, 40)) {
      lines.push(`- ${item.count}× ${item.text.slice(0, 100).replace(/[|<>]/g, " ")}`);
    }
    lines.push("", "</details>");
  };
  for (const [code, data] of locales) details(code, data);
  if (report.dialogs) {
    const dialogs = Object.entries(report.dialogs.locales ?? {});
    const { planned = [], threads = [], problems = [], width } = report.dialogs;
    const helpers = threads.length ? `, ${threads.length} agent thread(s) of their own` : "";
    lines.push(
      "",
      "## Dialogs (local run only)",
      "",
      `${planned.length} dialogs and menus per language${width ? ` at ${width}px` : ""}${helpers}, ` +
        "opened by the local run with agent threads. Counted apart: not in the coverage above and " +
        "never in the CI gate or the baseline of main.",
      "",
      "| Language | Dialogs checked | Coverage of dialog labels | English strings left | Clipped labels | Clipped placeholders |",
      "|---|---|---|---|---|---|",
    );
    for (const [code, data] of dialogs) {
      lines.push(
        `| ${code} | ${data.screens?.length ?? 0} of ${planned.length} | ${share(data).toFixed(1)} % | ` +
          `${data.english?.length ?? 0} | ${data.clipped?.length ?? 0} | ${data.clippedPlaceholders?.length ?? 0} |`,
      );
    }
    if (problems.length) {
      lines.push("", "### Dialog problems", "", "Dialogs not checked, or left open by the run:", "");
      for (const item of problems) lines.push(`- ${item}`);
    }
    for (const [code, data] of dialogs) details(`${code} dialogs`, data);
  }
  return lines.join("\n") + "\n";
}

/**
 * One report.json from the reports of single-language runs (the CI matrix).
 * `expected` lists the languages that must be there; a missing one is a
 * problem, so the merged report is incomplete and the gate fails. `broken`
 * lists `{ locale, error }` of reports that could not be read: a problem of
 * that language, while the others are still reported. The dialogs of a
 * local run (`dialogs`) are not merged: CI opens none, and the gate must not
 * count them.
 */
export function mergeReports(reports, expected = [], broken = []) {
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
  for (const { locale, error } of broken) {
    merged.problems.push(`${locale}: report.json unreadable (${error})`);
  }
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
    if (report.compact) {
      merged.compact ??= { width: report.compact.width, locales: {} };
      if (report.compact.width !== merged.compact.width) {
        merged.problems.push(`${tag}: phone checked at ${report.compact.width}px, not ${merged.compact.width}px`);
      }
      for (const [code, result] of Object.entries(report.compact.locales ?? {})) {
        if (!codes.includes(code)) {
          merged.problems.push(`${tag}: phone row ${code}@${merged.compact.width} without its language`);
          continue;
        }
        if (merged.compact.locales[code]) {
          merged.problems.push(`${code}@${merged.compact.width}: reported twice`);
          continue;
        }
        merged.compact.locales[code] = result;
      }
    }
  }
  for (const code of expected) {
    if (merged.locales[code] || broken.some(({ locale }) => locale === code)) continue;
    merged.problems.push(`${code}: no report (the live check of this language did not finish)`);
  }
  if (merged.problems.length) merged.complete = false;
  const order = [...expected, ...Object.keys(merged.locales).sort()];
  const ordered = (table) =>
    Object.fromEntries([...new Set(order)].filter((code) => table[code]).map((code) => [code, table[code]]));
  merged.locales = ordered(merged.locales);
  if (merged.compact) merged.compact.locales = ordered(merged.compact.locales);
  return merged;
}

function main() {
  const [command] = process.argv.slice(2);
  if (command !== "matrix") {
    console.error("usage: node tools/livecheck-report.mjs matrix");
    process.exit(2);
  }
  const locales = registryLocales();
  if (!locales.length) throw new Error("no dictionaries in src/dictionaries/");
  console.log(`locales=${locales.join(",")}`);
  console.log(`matrix=${JSON.stringify(locales)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
