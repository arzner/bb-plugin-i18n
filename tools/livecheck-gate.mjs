#!/usr/bin/env node
/**
 * Decides whether a live check passes in CI and writes the pull request comment.
 *
 * Usage:
 *   node tools/livecheck-gate.mjs --report <dir> [--baseline <file>] [--allow-drop]
 *                                 [--max-drop 2] [--fail-on-placeholders] [--fail-on-nested]
 *                                 [--fail-on-popovers] [--comment <file>] [--summary <file>]
 *   node tools/livecheck-gate.mjs --reports <dir> --expect <l,l> --merged <dir> …
 *
 *   --report <dir>     output directory of tools/livecheck.mjs (report.json, report.md)
 *   --reports <dir>    instead of --report: a directory with one subdirectory per
 *                      single-language run (the CI matrix); their report.json
 *                      files are merged into one report
 *   --expect <l,l>     with --reports: languages that must have a report
 *   --merged <dir>     with --reports: write the merged report.json and report.md
 *                      here (the `livecheck` artifact)
 *   --baseline <file>  the coverage baseline of main: baseline.json from the
 *                      branch `livecheck-baseline` (see --summary); a directory
 *                      is read as a report directory. When the file
 *                      is missing or unreadable the coverage is not compared,
 *                      and the comment opens with a warning that says so;
 *                      without --baseline it is not compared either, quietly
 *   --summary <file>   when the verdict passes, write the coverage summary of
 *                      this run here (numbers only, the shape of --baseline);
 *                      CI publishes it from every green push to main
 *   --allow-drop       a coverage drop does not fail (pull request label
 *                      `coverage-drop-ok`)
 *   --max-drop <n>     largest allowed drop in percentage points (default 2)
 *   --fail-on-placeholders
 *                      a clipped placeholder fails like a clipped label
 *                      (not set in CI yet, #336)
 *   --fail-on-nested   a clipped label whose words sit in child elements
 *                      fails like any clipped label (#72; set in CI since #442)
 *   --fail-on-popovers a clipped label in a popover of the popover pass
 *                      fails like a clipped label on a screen (not set in CI
 *                      yet, #132)
 *   --comment <file>   write the pull request comment (Markdown) here
 *
 * Fails (exit code 1) when the report is missing, some screen could not be
 * checked, a label is clipped, or the coverage of a language dropped by more
 * than --max-drop points against the baseline. The phone layout
 * (`report.compact`) counts as a language of its own, `<code>@<width>`.
 * Clipped placeholders (`clippedPlaceholders`, #336) are a note of the
 * comment, not a failure, unless --fail-on-placeholders; so are clipped
 * labels in child elements (`clippedNested`, #72), unless --fail-on-nested.
 * Window titles left English (`titles`, #110) are a note too.
 *
 * The popover pass (`report.popovers`, #132) gets a table of its own in the
 * comment, compared with main where its baseline has the pass: it fails
 * nothing unless --fail-on-popovers (its clipped labels). The strings the
 * plugin's collector found during the walk (`report.collected`, #133) are
 * compared with main's baseline (`collected` of baseline.json) and the new
 * ones listed; they never fail the check. --summary writes both with the
 * coverage, so the next pull request compares with them.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { mergeReports, popoverLayouts, popoversOpened, renderMarkdown } from "./livecheck-report.mjs";

/** Marks the pull request comment so the workflow can update it instead of adding one. */
export const COMMENT_MARKER = "<!-- bb-plugin-i18n:livecheck -->";
const MAX_COMMENT = 65000;
/** The branch CI publishes the coverage baseline of main to (`baseline.json`). */
export const BASELINE_BRANCH = "livecheck-baseline";
/** Version of the baseline.json format; another one is refused, not misread. */
export const BASELINE_SCHEMA = 1;

/**
 * Every checked layout of a report, keyed `<code>` (desktop) and
 * `<code>@<width>` (phone layout, `report.compact`). Never the dialogs of a
 * local run (`report.dialogs`): they are counted apart, so neither the
 * verdict nor the baseline of main sees them.
 * @returns {Map<string, object>}
 */
export function layouts(report) {
  const result = new Map(Object.entries(report?.locales ?? {}));
  const compact = report?.compact;
  for (const [code, data] of Object.entries(compact?.locales ?? {})) {
    result.set(`${code}@${compact.width}`, data);
  }
  return result;
}

/**
 * @param {object | null} report  report.json of this run (null: missing)
 * @param {object | null} baseline coverage baseline of main (`summarize`), or
 *   a report.json; null: coverage not compared
 * @param {object} options
 * @param {string} [options.baselineProblem] why there is no baseline although
 *   one was expected: a warning, not a quiet note
 * @param {boolean} [options.failOnPlaceholders] a clipped placeholder fails
 *   the check; otherwise the layouts with one are listed in a note (#336)
 * @param {boolean} [options.failOnNested] a clipped label in child elements
 *   fails the check; otherwise the layouts with one are listed in a note (#72)
 * @param {boolean} [options.failOnPopovers] a clipped label in a popover of
 *   the popover pass fails the check; otherwise the popovers are a note and a
 *   table of their own (#132)
 * @returns {{ failures: string[], warnings: string[], notes: string[], rows: object[],
 *   popovers: object[], collected: object | null }}
 */
export function evaluate(
  report,
  baseline,
  {
    maxDrop = 2,
    allowDrop = false,
    baselineProblem,
    failOnPlaceholders = false,
    failOnNested = false,
    failOnPopovers = false,
  } = {},
) {
  const failures = [];
  const warnings = [];
  const notes = [];
  const rows = [];
  const popovers = [];
  const collected = null;
  if (!baseline && baselineProblem) {
    warnings.push(
      `**Coverage not compared:** ${baselineProblem} A coverage drop cannot fail this check. ` +
        `Every green push to \`main\` publishes the baseline (\`baseline.json\` on the branch ` +
        `\`${BASELINE_BRANCH}\`).`,
    );
  }
  if (!report) {
    return { failures: ["the live check wrote no report.json"], warnings, notes, rows, popovers, collected };
  }
  if (!report.complete) {
    failures.push(
      `some screens could not be checked (${report.problems?.length ?? 0} problems, see "Not checked")`,
    );
  }
  if (!baseline) {
    if (!baselineProblem) notes.push("No baseline from `main` given: coverage not compared.");
  } else {
    if (baseline.commit) {
      notes.push(`Coverage compared with \`main\` at ${String(baseline.commit).slice(0, 7)}.`);
    }
    if (baseline.bbApp !== report.bbApp) {
      notes.push(
        `\`main\` was checked on bb ${baseline.bbApp}, this pull request on bb ${report.bbApp}.`,
      );
    }
  }
  const baseLayouts = layouts(baseline);
  const checked = layouts(report);
  const placeholders = [];
  const nested = [];
  const titles = [];
  for (const [code, data] of checked) {
    // Distinct titles: one listed twice, covered on one screen and not on another, is one.
    const englishTitles = new Set((data.titles?.english ?? []).map(({ text }) => text)).size;
    if (englishTitles) titles.push(`${code} ${englishTitles}`);
    const before = baseLayouts.get(code)?.coverage;
    const delta = typeof before === "number" ? Number((data.coverage - before).toFixed(1)) : null;
    rows.push({ code, coverage: data.coverage, before, delta, clipped: data.clipped?.length ?? 0 });
    if (data.clipped?.length) {
      failures.push(`${code}: ${data.clipped.length} clipped label(s)`);
    }
    const inChildren = data.clippedNested?.length ?? 0;
    if (inChildren && failOnNested) failures.push(`${code}: ${inChildren} clipped label(s) in child elements`);
    else if (inChildren) nested.push(`${code} ${inChildren}`);
    const cut = data.clippedPlaceholders?.length ?? 0;
    if (cut && failOnPlaceholders) failures.push(`${code}: ${cut} clipped placeholder(s)`);
    else if (cut) placeholders.push(`${code} ${cut}`);
    if (delta !== null && delta < -maxDrop) {
      const text = `${code}: coverage dropped by ${-delta} points (${before} % → ${data.coverage} %)`;
      if (allowDrop) notes.push(`${text}; allowed by the \`coverage-drop-ok\` label.`);
      else failures.push(`${text}; more than ${maxDrop} points needs the \`coverage-drop-ok\` label`);
    }
  }
  // Every language needs its phone row, whatever main had.
  const width = report.compact?.width;
  for (const code of Object.keys(report.locales ?? {})) {
    if (!width) {
      failures.push(`${code}: the phone layout was not checked`);
    } else if (!report.compact.locales?.[code]) {
      failures.push(`${code}@${width}: not checked`);
    }
  }
  for (const code of baseLayouts.keys()) {
    if (!checked.has(code)) failures.push(`${code}: checked on main, missing here`);
  }
  if (titles.length) {
    notes.push(`Window titles left English (distinct titles), not counted by this check (#110): ${titles.join(", ")}; see report.md.`);
  }
  if (nested.length) {
    notes.push(`Clipped labels in child elements, not counted by this check yet (#72): ${nested.join(", ")}; see report.md.`);
  }
  if (placeholders.length) {
    notes.push(`Clipped placeholders, not counted by this check yet (#336): ${placeholders.join(", ")}; see report.md.`);
  }
  // The popover pass (#132): a table of its own, compared with main where
  // main's baseline has it; its clipped labels fail only when asked to.
  // An optional part of the baseline: rows the gate cannot read are left
  // out, the rest still compared; a pass of another mode is not compared.
  const sameMode =
    !report.popovers?.mixed &&
    !baseline?.popovers?.mixed &&
    (baseline?.popovers?.mode === undefined || baseline.popovers.mode === report.popovers?.mode);
  const basePopovers = new Map(sameMode ? popoverRows(baseline?.popovers) : []);
  for (const [code, data] of popoverLayouts(report.popovers)) {
    const before = basePopovers.get(code)?.coverage;
    const delta = typeof before === "number" ? Number((data.coverage - before).toFixed(1)) : null;
    const clipped = data.clipped?.length ?? 0;
    popovers.push({ code, opened: popoversOpened(data), coverage: data.coverage, before, delta, english: data.english?.length ?? 0, clipped });
    if (clipped && failOnPopovers) failures.push(`${code}: ${clipped} clipped label(s) in popovers`);
  }
  const cutInPopovers = popovers.filter(({ clipped }) => clipped).map(({ code, clipped }) => `${code} ${clipped}`);
  if (cutInPopovers.length && !failOnPopovers) {
    notes.push(`Clipped labels in popovers, not counted by this check yet (#132): ${cutInPopovers.join(", ")}; see report.md.`);
  }
  if (report.popovers?.problems?.length) {
    notes.push(`The popover pass had ${report.popovers.problems.length} problem(s), not counted by this check (#132); see report.md.`);
  }
  return { failures, warnings, notes, rows, popovers, popoversGated: failOnPopovers, collected: newlyCollected(report, baseline) };
}

/** A coverage the gate can compare: a number from 0 to 100. */
const isShare = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;

/**
 * The rows of a popover section (a report's or a baseline's, `popovers`) the
 * gate can compare, as [label, row]: each with a coverage it can read, the
 * phone's only with a width; none of a part it cannot read.
 */
export function popoverRows(popovers) {
  if (!isObject(popovers)) return [];
  const rows = [];
  for (const [code, data] of Object.entries(isObject(popovers.locales) ? popovers.locales : {})) {
    if (isObject(data) && isShare(data.coverage)) rows.push([code, data]);
  }
  const compact = popovers.compact;
  if (isObject(compact) && Number.isInteger(compact.width) && compact.width > 0 && isObject(compact.locales)) {
    for (const [code, data] of Object.entries(compact.locales)) {
      if (isObject(data) && isShare(data.coverage)) rows.push([`${code}@${compact.width}`, data]);
    }
  }
  return rows;
}

/**
 * The strings the plugin's collector found in this run (#133) that main's
 * baseline does not list, per language: `{ compared, locales: { <code>: {
 * total, fresh, onMain } }, missing }`, `fresh` the texts in the run's
 * order (the most frequent first). A language main's baseline has no
 * collection of (`onMain` false: main's run could not read it, or the
 * baseline predates the collection) is not compared: its `fresh` is empty,
 * not every string. `compared`: main's baseline has a collection of at
 * least one language. `missing`: the run's languages whose collection this
 * run could not read (a problem of `collected`), so that the comment does
 * not call them free of new strings. A part of the baseline the gate cannot
 * read (not texts) counts as none. Null when the run has no collection (a
 * run on a bb given with --base).
 */
export function newlyCollected(report, baseline) {
  if (!report?.collected) return null;
  const known = isObject(baseline?.collected) ? baseline.collected : null;
  // A list of texts, or nothing: one with anything else is no collection the gate can trust.
  const texts = (list) => (Array.isArray(list) && list.every((text) => typeof text === "string") ? list : null);
  // A baseline's texts per language (`summarize`), or a report.json's strings (a `livecheck` artifact).
  const textsOf = (code) => {
    if (!known) return null;
    if (isObject(known.locales)) {
      const strings = known.locales[code]?.strings;
      return Array.isArray(strings) ? texts(strings.map((item) => item?.text)) : null;
    }
    return texts(known[code]);
  };
  // Whether main's baseline has a collection at all, of any language.
  const languages = known ? (isObject(known.locales) ? Object.keys(known.locales) : Object.keys(known)) : [];
  const onMain = languages.some((code) => textsOf(code) !== null);
  const cutOnMain = new Set(Array.isArray(baseline?.collectedCut) ? baseline.collectedCut : []);
  const locales = {};
  for (const [code, data] of Object.entries(report.collected.locales ?? {})) {
    const before = textsOf(code);
    const seen = new Set(before ?? []);
    const strings = texts((data.strings ?? []).map((item) => item?.text)) ?? [];
    const fresh = before === null ? [] : strings.filter((text) => !seen.has(text));
    const total = data.total ?? strings.length;
    // A list cut at bb's limit (500) here or on main: a string past it on one side reads as new.
    const cut = total > strings.length || cutOnMain.has(code);
    locales[code] = { total, fresh, onMain: before !== null, cut };
  }
  const missing = Object.keys(report.locales ?? {}).filter((code) => !locales[code]);
  return { compared: onMain, locales, missing };
}

/** The numbers of one layout table of a report (`locales` or `compact.locales`). */
function layoutNumbers(table) {
  return Object.fromEntries(
    Object.entries(table ?? {}).map(([code, data]) => [
      code,
      {
        coverage: data.coverage,
        translatedNodes: data.translatedNodes,
        englishNodes: data.englishNodes,
        screens: data.screens?.length ?? 0,
        clipped: data.clipped?.length ?? 0,
      },
    ]),
  );
}

/**
 * The coverage baseline of a passing report: numbers only, per language and
 * per phone row, in the shape `evaluate` and `layouts` read. `commit`, `run`
 * and `date` say where it comes from.
 */
export function summarize(report, { commit = null, run = null, date = null } = {}) {
  const summary = {
    schema: BASELINE_SCHEMA,
    commit,
    run,
    date,
    bbApp: report.bbApp,
    locales: layoutNumbers(report.locales),
  };
  if (report.compact) {
    summary.compact = { width: report.compact.width, locales: layoutNumbers(report.compact.locales) };
  }
  // The popover pass (#132) and the plugin's collection (#133), for the
  // comparison of a pull request: optional parts of the same format, which
  // a gate without them never reads.
  if (report.popovers) {
    const numbers = (table) =>
      Object.fromEntries(
        Object.entries(layoutNumbers(table)).map(([code, data]) => [code, { ...data, opened: popoversOpened(table[code]) }]),
      );
    summary.popovers = {
      mode: report.popovers.mode ?? null,
      ...(report.popovers.mixed ? { mixed: true } : {}),
      locales: numbers(report.popovers.locales),
      compact: { width: report.popovers.compact?.width ?? report.compact?.width ?? null, locales: numbers(report.popovers.compact?.locales) },
    };
  }
  // Only the languages whose collection was read: one that was not is no
  // empty collection, and the next pull request does not compare with it.
  const collected = Object.entries(report.collected?.locales ?? {}).filter(([, data]) => Array.isArray(data?.strings));
  if (collected.length) {
    summary.collected = Object.fromEntries(collected.map(([code, data]) => [code, data.strings.map(({ text }) => text)]));
    // The languages whose list is cut at bb's limit: the next comparison says so.
    const cut = collected.filter(([, data]) => (data.total ?? 0) > data.strings.length).map(([code]) => code);
    if (cut.length) summary.collectedCut = cut;
  }
  return summary;
}

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

function checkTable(table, where) {
  if (!isObject(table)) throw new Error(`${where} is not an object`);
  for (const [code, data] of Object.entries(table)) {
    const value = data?.coverage;
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(`${where}.${code}.coverage is not a percentage`);
    }
  }
}

/**
 * Throws unless `data` is a baseline the gate can compare every row with:
 * the format version, a percentage for every language, and the phone layout
 * with exactly the same languages (the gate requires a phone row for each,
 * so a baseline without one would skip that row silently).
 */
export function checkBaseline(data) {
  if (!isObject(data)) throw new Error("not an object");
  if (data.schema !== BASELINE_SCHEMA) {
    throw new Error(`format ${JSON.stringify(data.schema)}, expected ${BASELINE_SCHEMA}`);
  }
  checkTable(data.locales, "locales");
  const codes = Object.keys(data.locales);
  if (!codes.length) throw new Error("no languages");
  if (!isObject(data.compact) || !Number.isInteger(data.compact.width) || data.compact.width <= 0) {
    throw new Error("compact.width is not a width");
  }
  checkTable(data.compact.locales, "compact.locales");
  const phone = Object.keys(data.compact.locales);
  const missing = codes.filter((code) => !phone.includes(code));
  const extra = phone.filter((code) => !codes.includes(code));
  if (missing.length) throw new Error(`no phone row for ${missing.join(", ")}`);
  if (extra.length) throw new Error(`phone row without its language: ${extra.join(", ")}`);
  return data;
}

/** baseline.json text → the baseline; throws on anything the gate could misread. */
export function parseBaseline(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`not JSON: ${String(error?.message ?? error).split("\n")[0].slice(0, 80)}`);
  }
  return checkBaseline(data);
}

/**
 * The baseline of --baseline: `{ baseline }`, or `{ problem }` with the
 * sentence the warning shows when it is missing or unreadable. A directory
 * is read as before baseline.json existed: its report.json (a `livecheck`
 * artifact), or its baseline.json when there is one.
 */
export function readBaseline(path) {
  if (existsSync(path) && statSync(path).isDirectory()) {
    if (!existsSync(join(path, "baseline.json"))) {
      try {
        const report = readReport(path);
        if (report) return { baseline: report, problem: undefined };
      } catch (error) {
        return { baseline: null, problem: unreadable(error) };
      }
    }
    path = join(path, "baseline.json");
  }
  if (!existsSync(path)) return { baseline: null, problem: "there is no coverage baseline from `main`." };
  try {
    return { baseline: parseBaseline(readFileSync(path, "utf8")), problem: undefined };
  } catch (error) {
    return { baseline: null, problem: unreadable(error) };
  }
}

function unreadable(error) {
  const reason = String(error?.message ?? error).split("\n")[0].slice(0, 120).replace(/`/g, "'");
  return `the coverage baseline from \`main\` is unreadable (${reason}).`;
}

const signed = (value) => (value > 0 ? `+${value}` : String(value));

/** How many new collected strings the comment lists per language (#133); report.json has them all. */
export const NEW_STRINGS_LISTED = 40;

/** The pull request comment: verdict, comparison with main, then the full report.md. */
export function comment({ failures, warnings = [], notes, rows, popovers = [], popoversGated = false, collected = null }, reportMarkdown, runUrl) {
  const lines = [COMMENT_MARKER, ""];
  lines.push(failures.length ? "### ❌ Live check failed" : "### ✅ Live check passed", "");
  for (const item of warnings) lines.push("> [!WARNING]", `> ${item}`, "");
  for (const item of failures) lines.push(`- ${item}`);
  if (failures.length) lines.push("");
  const before = (value) => (typeof value === "number" ? `${value} %` : "–");
  const change = (value) => (value === null || value === undefined ? "–" : signed(value));
  if (rows.length) {
    lines.push("| Language | Coverage | On main | Change | Clipped |", "|---|---|---|---|---|");
    for (const row of rows) {
      lines.push(`| ${row.code} | ${row.coverage} % | ${before(row.before)} | ${change(row.delta)} | ${row.clipped} |`);
    }
    lines.push("");
  }
  if (popovers.length) {
    lines.push(
      `Popover pass (#132)${popoversGated ? ": its clipped labels fail this check" : ", not counted by this check yet"}: menus, selects, popovers and tooltips, each scored inside the popover alone.`,
      "",
      "| Language | Popovers | Coverage | On main | Change | English left | Clipped |",
      "|---|---|---|---|---|---|---|",
    );
    for (const row of popovers) {
      lines.push(
        `| ${row.code} | ${row.opened} | ${row.coverage} % | ${before(row.before)} | ${change(row.delta)} | ${row.english} | ${row.clipped} |`,
      );
    }
    lines.push("");
  }
  if (collected) {
    const languages = Object.entries(collected.locales);
    const notOnMain = languages.filter(([, data]) => !data.onMain).map(([code]) => code);
    const missing = collected.missing ?? [];
    if (!collected.compared) {
      lines.push(
        `Untranslated strings the plugin collected (#133): ${languages.map(([code, data]) => `${code} ${data.total}`).join(", ") || "none"}; ` +
          "main's baseline has no collection yet, so nothing is compared (see report.md).",
        "",
      );
    } else if (languages.some(([, data]) => data.onMain)) {
      const fresh = languages.filter(([, data]) => data.fresh.length);
      const all = !notOnMain.length && !missing.length;
      lines.push(
        fresh.length
          ? `New untranslated strings against main, collected by the plugin during the walk (#133): ${fresh.map(([code, data]) => `${code} ${data.fresh.length}`).join(", ")}.`
          : `No untranslated string the plugin collected is new against main${all ? "" : " in the languages compared"} (#133).`,
        "",
      );
      if (notOnMain.length) lines.push(`Not compared, main's baseline has no collection of: ${notOnMain.join(", ")}.`, "");
      const cut = languages.filter(([, data]) => data.onMain && data.cut).map(([code]) => code);
      if (cut.length) {
        lines.push(`The collection of ${cut.join(", ")} was cut at its 500 most frequent strings here or on main: a string listed as new may be one past the cut.`, "");
      }
      for (const [code, data] of fresh) {
        lines.push(`<details><summary>${code}: ${data.fresh.length} new</summary>`, "");
        for (const text of data.fresh.slice(0, NEW_STRINGS_LISTED)) lines.push(`- ${text.slice(0, 100).replace(/\s+/g, " ").replace(/[|<>]/g, " ")}`);
        if (data.fresh.length > NEW_STRINGS_LISTED) lines.push(`- … and ${data.fresh.length - NEW_STRINGS_LISTED} more in report.json`);
        lines.push("", "</details>", "");
      }
    } else if (notOnMain.length) {
      // main collected other languages than this run read.
      lines.push(`Untranslated strings the plugin collected (#133): not compared, main's baseline has no collection of: ${notOnMain.join(", ")}.`, "");
    }
    if (missing.length) {
      lines.push(`> [!WARNING]`, `> The plugin's collection could not be read in ${missing.join(", ")}: see report.md (#133). It fails nothing.`, "");
    }
  }
  for (const item of notes) lines.push(`${item}`, "");
  if (runUrl) lines.push(`Screenshots and report.json: [workflow run](${runUrl}).`, "");
  if (reportMarkdown) {
    // GitHub rejects comments above 65536 characters.
    const room = MAX_COMMENT - lines.join("\n").length - 200;
    let body = reportMarkdown.trim();
    if (body.length > room) body = body.slice(0, Math.max(0, room)) + "\n\n… (cut; the full report is in the workflow run)";
    lines.push("<details><summary>report.md</summary>", "", body, "", "</details>");
  }
  return lines.join("\n") + "\n";
}

function readReport(dir) {
  const file = dir && join(dir, "report.json");
  return file && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

/**
 * report.json of every subdirectory of `dir` (artifact `livecheck-<lang>`).
 * A report that cannot be read is listed under `broken` with the language of
 * its directory, so it fails that language without hiding the others.
 */
export function readReports(dir) {
  const reports = [];
  const broken = [];
  if (!existsSync(dir)) return { reports, broken };
  const names = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  for (const name of names) {
    const locale = name.replace(/^livecheck-/, "");
    try {
      const report = readReport(join(dir, name));
      if (!report) throw new Error("missing");
      if (typeof report !== "object" || typeof report.locales !== "object" || !report.locales) {
        throw new Error("no locales");
      }
      reports.push(report);
    } catch (error) {
      broken.push({ locale, error: String(error?.message ?? error).split("\n")[0].slice(0, 120) });
    }
  }
  return { reports, broken };
}

/** The report to judge and its report.md: one run (--report) or the merged matrix (--reports). */
function loadReport(values) {
  if (!values.reports) {
    const markdownPath = join(values.report, "report.md");
    return {
      report: readReport(values.report),
      markdown: existsSync(markdownPath) ? readFileSync(markdownPath, "utf8") : "",
    };
  }
  const expected = (values.expect ?? "").split(",").map((code) => code.trim()).filter(Boolean);
  const { reports, broken } = readReports(values.reports);
  if (!reports.length && !broken.length && !expected.length) return { report: null, markdown: "" };
  const report = mergeReports(reports, expected, broken);
  const markdown = renderMarkdown(report);
  if (values.merged) {
    mkdirSync(values.merged, { recursive: true });
    writeFileSync(join(values.merged, "report.json"), JSON.stringify(report, null, 1));
    writeFileSync(join(values.merged, "report.md"), markdown);
  }
  return { report, markdown };
}

function main() {
  const { values } = parseArgs({
    options: {
      report: { type: "string", default: "livecheck-report" },
      reports: { type: "string" },
      expect: { type: "string" },
      merged: { type: "string" },
      baseline: { type: "string" },
      summary: { type: "string" },
      "allow-drop": { type: "boolean", default: false },
      "max-drop": { type: "string", default: "2" },
      "fail-on-placeholders": { type: "boolean", default: false },
      "fail-on-nested": { type: "boolean", default: false },
      "fail-on-popovers": { type: "boolean", default: false },
      comment: { type: "string" },
    },
  });
  const maxDrop = Number(values["max-drop"]);
  if (!Number.isFinite(maxDrop) || maxDrop < 0) throw new Error(`invalid --max-drop: ${values["max-drop"]}`);
  const { report, markdown } = loadReport(values);
  const { baseline, problem } = values.baseline ? readBaseline(values.baseline) : { baseline: null };
  const result = evaluate(report, baseline, {
    maxDrop,
    allowDrop: values["allow-drop"],
    baselineProblem: problem,
    failOnPlaceholders: values["fail-on-placeholders"],
    failOnNested: values["fail-on-nested"],
    failOnPopovers: values["fail-on-popovers"],
  });
  if (values.summary && report && !result.failures.length) {
    const summary = summarize(report, {
      commit: process.env.GITHUB_SHA || null,
      run: process.env.GITHUB_RUN_ID ? Number(process.env.GITHUB_RUN_ID) : null,
      date: new Date().toISOString(),
    });
    // The same check as reading it: a summary the next pull request would
    // refuse fails this run instead of becoming the baseline.
    try {
      checkBaseline(summary);
      writeFileSync(values.summary, JSON.stringify(summary, null, 1) + "\n");
    } catch (error) {
      result.failures.push(`the coverage summary is not a valid baseline (${error.message})`);
    }
  }
  const runUrl = process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : undefined;
  const text = comment(result, markdown, runUrl);
  if (values.comment) writeFileSync(values.comment, text);
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, text, { flag: "a" });
  for (const item of result.warnings) console.log(`::warning::${item}`);
  for (const item of result.notes) console.log(`note: ${item}`);
  for (const item of result.failures) console.log(`::error::${item}`);
  process.exit(result.failures.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
