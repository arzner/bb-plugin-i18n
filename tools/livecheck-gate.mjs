#!/usr/bin/env node
/**
 * Decides whether a live check passes in CI and writes the pull request comment.
 *
 * Usage:
 *   node tools/livecheck-gate.mjs --report <dir> [--baseline <dir>] [--allow-drop]
 *                                 [--max-drop 2] [--comment <file>]
 *   node tools/livecheck-gate.mjs --reports <dir> --expect <l,l> --merged <dir> …
 *
 *   --report <dir>     output directory of tools/livecheck.mjs (report.json, report.md)
 *   --reports <dir>    instead of --report: a directory with one subdirectory per
 *                      single-language run (the CI matrix); their report.json
 *                      files are merged into one report
 *   --expect <l,l>     with --reports: languages that must have a report
 *   --merged <dir>     with --reports: write the merged report.json and report.md
 *                      here (the `livecheck` artifact, the baseline of later runs)
 *   --baseline <dir>   the same directory from the latest run on main; without it
 *                      the coverage is not compared
 *   --allow-drop       a coverage drop does not fail (pull request label
 *                      `coverage-drop-ok`)
 *   --max-drop <n>     largest allowed drop in percentage points (default 2)
 *   --comment <file>   write the pull request comment (Markdown) here
 *
 * Fails (exit code 1) when the report is missing, some screen could not be
 * checked, a label is clipped, or the coverage of a language dropped by more
 * than --max-drop points against the baseline. The phone layout
 * (`report.compact`) counts as a language of its own, `<code>@<width>`.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { mergeReports, renderMarkdown } from "./livecheck-report.mjs";

/** Marks the pull request comment so the workflow can update it instead of adding one. */
export const COMMENT_MARKER = "<!-- bb-plugin-i18n:livecheck -->";
const MAX_COMMENT = 65000;

/**
 * Every checked layout of a report, keyed `<code>` (desktop) and
 * `<code>@<width>` (phone layout, `report.compact`).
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
 * @param {object | null} baseline report.json of the latest run on main
 * @returns {{ failures: string[], notes: string[], rows: object[] }}
 */
export function evaluate(report, baseline, { maxDrop = 2, allowDrop = false } = {}) {
  const failures = [];
  const notes = [];
  const rows = [];
  if (!report) {
    return { failures: ["the live check wrote no report.json"], notes, rows };
  }
  if (!report.complete) {
    failures.push(
      `some screens could not be checked (${report.problems?.length ?? 0} problems, see "Not checked")`,
    );
  }
  if (!baseline) {
    notes.push("No report from `main` to compare with: coverage not compared.");
  } else if (baseline.bbApp !== report.bbApp) {
    notes.push(
      `\`main\` was checked on bb ${baseline.bbApp}, this pull request on bb ${report.bbApp}.`,
    );
  }
  const baseLayouts = layouts(baseline);
  const checked = layouts(report);
  for (const [code, data] of checked) {
    const before = baseLayouts.get(code)?.coverage;
    const delta = typeof before === "number" ? Number((data.coverage - before).toFixed(1)) : null;
    rows.push({ code, coverage: data.coverage, before, delta, clipped: data.clipped?.length ?? 0 });
    if (data.clipped?.length) {
      failures.push(`${code}: ${data.clipped.length} clipped label(s)`);
    }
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
  return { failures, notes, rows };
}

const signed = (value) => (value > 0 ? `+${value}` : String(value));

/** The pull request comment: verdict, comparison with main, then the full report.md. */
export function comment({ failures, notes, rows }, reportMarkdown, runUrl) {
  const lines = [COMMENT_MARKER, ""];
  lines.push(failures.length ? "### ❌ Live check failed" : "### ✅ Live check passed", "");
  for (const item of failures) lines.push(`- ${item}`);
  if (failures.length) lines.push("");
  if (rows.length) {
    lines.push("| Language | Coverage | On main | Change | Clipped |", "|---|---|---|---|---|");
    for (const row of rows) {
      lines.push(
        `| ${row.code} | ${row.coverage} % | ${typeof row.before === "number" ? `${row.before} %` : "–"} | ` +
          `${row.delta === null ? "–" : signed(row.delta)} | ${row.clipped} |`,
      );
    }
    lines.push("");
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
      "allow-drop": { type: "boolean", default: false },
      "max-drop": { type: "string", default: "2" },
      comment: { type: "string" },
    },
  });
  const maxDrop = Number(values["max-drop"]);
  if (!Number.isFinite(maxDrop) || maxDrop < 0) throw new Error(`invalid --max-drop: ${values["max-drop"]}`);
  const { report, markdown } = loadReport(values);
  const result = evaluate(report, readReport(values.baseline), {
    maxDrop,
    allowDrop: values["allow-drop"],
  });
  const runUrl = process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : undefined;
  const text = comment(result, markdown, runUrl);
  if (values.comment) writeFileSync(values.comment, text);
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, text, { flag: "a" });
  for (const item of result.notes) console.log(`note: ${item}`);
  for (const item of result.failures) console.log(`::error::${item}`);
  process.exit(result.failures.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
