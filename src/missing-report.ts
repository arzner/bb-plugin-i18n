/**
 * What the settings section hands on from the untranslated strings it
 * collected: dictionary entries to fill in, and a link that opens a
 * prefilled GitHub issue with the same entries.
 *
 * The issue is written in English whatever the interface language: it goes
 * to the repository, where everything but dictionary values is English.
 */
import type { Locale } from "./locale.js";

/**
 * How many strings the server keeps per language; "Copy as JSON" asks for up
 * to this many, so it always copies the whole collection.
 */
export const MAX_COLLECTED_PER_LOCALE = 5000;

/**
 * Longest new-issue link handed out. GitHub answers 414 a little above 8000
 * characters; the margin leaves room for browsers and proxies.
 */
export const MAX_ISSUE_URL_LENGTH = 6000;

/**
 * The strings as dictionary entries with an empty translation: the format of
 * the dictionary sources, ready to be filled in and merged. A string with a
 * placeholder ("Collapse {name} section") is a template and goes to
 * `dict/<locale>/patterns.json`, the rest to `core.json` (`isPattern`).
 */
export function missingTemplate(locale: Locale, texts: readonly string[]): string {
  return JSON.stringify(
    texts.map((en) => ({ en, [locale]: "" })),
    null,
    2,
  );
}

/** Whether a collected string is a template, for patterns.json. */
export function isPattern(text: string): boolean {
  return /\{[a-z][a-z0-9]*\}/.test(text);
}

export interface MissingReport {
  locale: Locale;
  /** Most frequent first. */
  texts: readonly string[];
  /** How many strings the collection holds for `locale`; at least `texts.length`. */
  total: number;
  /** `null` when this bb does not say. */
  bbVersion: string | null;
  pluginVersion: string;
}

export function issueTitle(locale: Locale): string {
  return `Untranslated strings (${locale})`;
}

/** A Markdown fence longer than any run of backticks in `text`. */
function fenceFor(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/g)].map((match) => match[0].length));
  return "`".repeat(Math.max(3, longest + 1));
}

/** The issue text with the first `included` strings of the report. */
export function issueBody(report: MissingReport, included: number): string {
  const { locale } = report;
  const texts = report.texts.slice(0, included);
  const left = Math.max(report.total, report.texts.length) - included;
  const lines = [
    `Strings the plugin collected that the \`${locale}\` dictionary does not translate yet, most frequent first.`,
    "",
    `- bb: ${report.bbVersion ?? "unknown"}`,
    `- Plugin: ${report.pluginVersion}`,
    `- Locale: ${locale}`,
  ];
  const block = (file: string, entries: readonly string[]) => {
    if (entries.length === 0) return;
    const template = missingTemplate(locale, entries);
    const fence = fenceFor(template);
    lines.push("", `For \`dict/${locale}/${file}\`:`, "", `${fence}json`, template, fence);
  };
  block("core.json", texts.filter((text) => !isPattern(text)));
  block("patterns.json", texts.filter(isPattern));
  if (left > 0) {
    lines.push(
      "",
      `${left} less frequent ${left === 1 ? "string is" : "strings are"} left out to keep this link short. ` +
        "The plugin's settings section copies the full list as JSON; paste it here.",
    );
  }
  return lines.join("\n");
}

function newIssueUrl(repositoryUrl: string, title: string, body: string): string {
  const query = new URLSearchParams({ title, body });
  // URLSearchParams writes spaces as "+"; GitHub reads both, "%20" is safer.
  return `${repositoryUrl}/issues/new?${query.toString().replace(/\+/g, "%20")}`;
}

/**
 * The prefilled new-issue link, with as many of the most frequent strings as
 * fit into `maxLength`; the body says how many are left out.
 */
export function issueUrl(
  repositoryUrl: string,
  report: MissingReport,
  maxLength = MAX_ISSUE_URL_LENGTH,
): { url: string; included: number } {
  const title = issueTitle(report.locale);
  const build = (included: number) => newIssueUrl(repositoryUrl, title, issueBody(report, included));

  const all = build(report.texts.length);
  if (all.length <= maxLength) return { url: all, included: report.texts.length };

  // A cut list carries a note, so it is searched for apart from the full one.
  // The length grows with every string: the largest count that fits is found
  // by bisection.
  let low = 0;
  let high = report.texts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (build(middle).length <= maxLength) low = middle;
    else high = middle - 1;
  }
  return { url: build(low), included: low };
}
