/**
 * Review sheets: every string of a language's dictionary as Markdown tables a
 * native speaker can read on GitHub without opening JSON. Pure functions;
 * scripts/build-dictionary.mjs reads the files and writes the output to
 * l10n/<lang>/ on every `npm run dict`.
 *
 * A sheet is a directory: README.md with the legend, the counts, the page
 * index and the templates, and pages of at most PAGE_SIZE strings. GitHub
 * renders a Markdown file only up to about 512 KB, and a whole dictionary is
 * larger than that.
 */

import { describeCondition } from "../src/context.ts";
import { describeSlots } from "../src/rows.ts";
import { describeNameHint } from "../src/name-hints.ts";

/** Strings per page: about 170 KB of Markdown, a third of GitHub's limit. */
export const PAGE_SIZE = 1000;

/**
 * What became of a dictionary key's own entry:
 * - `translated`: the translation bb shows;
 * - `excluded`: a piece of a sentence bb splits (dict/exclude.json), a
 *   translation is never used;
 * - `empty`: every file leaves it empty, English is kept on purpose;
 * - `same`: the translation equals the English text.
 * A key without a translated entry can still be translated at runtime through
 * another entry ("Checkout:" through "Checkout") or a template; the sheet
 * shows that separately (`translate` of renderReviewSheet).
 * @typedef {"translated" | "excluded" | "empty" | "same"} Status
 */

/**
 * @typedef {{ en: string, text: string, file: string, status: Status }} Row
 * @typedef {{ where: string[], as: string[] }} Context
 * @typedef {import("../src/context.ts").ContextEntry} ContextEntry
 * @typedef {import("../src/titles.ts").TitleEntry} TitleEntry
 * @typedef {import("../src/rows.ts").RowEntry} RowEntry
 * @typedef {import("../src/name-hints.ts").NameHintEntry} NameHintEntry
 */

/**
 * Merges the dictionary files of a language, in order: a later file wins, so
 * core.json goes last. A key gets the last translation that is usable
 * (non-empty, not the English text, not excluded); a key without one keeps
 * the last entry that mentions it, with the reason it is not translated.
 *
 * @param {{ file: string, entries: { en: string, text: string }[] }[]} files
 * @param {ReadonlySet<string>} excluded
 * @returns {Row[]} one row per key, in order of first appearance
 */
export function collectRows(files, excluded) {
  /** @type {Map<string, Row>} keeps the order of first appearance */
  const rows = new Map();
  for (const { file, entries } of files) {
    for (const { en, text } of entries) {
      if (en.length === 0) continue;
      const status = statusOf(en, text, excluded);
      if (status === "translated" || rows.get(en)?.status !== "translated") {
        rows.set(en, { en, text, file, status });
      }
    }
  }
  return [...rows.values()];
}

/**
 * @param {string} en
 * @param {string} text
 * @param {ReadonlySet<string>} [excluded]
 * @returns {Status}
 */
export function statusOf(en, text, excluded = new Set()) {
  if (excluded.has(en)) return "excluded";
  if (text.length === 0) return "empty";
  if (text === en) return "same";
  return "translated";
}

/**
 * Case-insensitive order that does not depend on the ICU version, so the
 * committed sheets come out byte-identical on every machine.
 */
export function compareKeys(left, right) {
  const a = left.toLowerCase();
  const b = right.toLowerCase();
  if (a !== b) return a < b ? -1 : 1;
  return left < right ? -1 : left > right ? 1 : 0;
}

/**
 * GitHub turns `$…$` into math and `:name:` into an emoji even when the
 * Markdown is escaped; only code keeps them literal.
 */
const GITHUB_REWRITES = /\$|:[a-z0-9_+-]+:/i;

/** A code span for a table cell: a fence longer than any backtick run inside. */
function codeSpan(value) {
  const longest = Math.max(0, ...(value.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longest + 1);
  const body = value.replace(/\r?\n/g, " ").replace(/\|/g, "\\|");
  const pad = body.startsWith("`") || body.endsWith("`") ? " " : "";
  return `${fence}${pad}${body}${pad}${fence}`;
}

/**
 * Text for a GitHub Markdown table cell that renders as the string bb shows:
 * characters with a meaning in Markdown are escaped, and a string GitHub would
 * rewrite anyway (math, emoji) becomes code.
 */
export function escapeCell(value) {
  if (GITHUB_REWRITES.test(value)) return codeSpan(value);
  return value
    .replace(/[\\`*_[\]<>|~&]/g, (char) => `\\${char}`)
    .replace(/\r?\n/g, "<br>");
}

/** A string in a cell; placeholders stand out as code: `{n}`, `{name2}`. */
function cell(value) {
  if (GITHUB_REWRITES.test(value)) return codeSpan(value);
  return escapeCell(value).replace(/\{((?:n|name)\d*)\}/g, "`{$1}`");
}

const LIST_LIMIT = 3;

function shortList(items) {
  const unique = [...new Set(items)];
  const shown = unique.slice(0, LIST_LIMIT).join(", ");
  return unique.length > LIST_LIMIT ? `${shown} +${unique.length - LIST_LIMIT}` : shown;
}

/**
 * Where bb shows a string, from the snapshot: the parts of bb that contain
 * it (`plugin:github/app` → `plugin github`) and, in parentheses, the kind of
 * text (`label`, `title`, `placeholder`; JSX children → `text`).
 *
 * @param {Context | undefined} context
 */
export function describeWhere(context) {
  if (context === undefined) return "";
  const parts = shortList(
    context.where.map((where) =>
      where.startsWith("plugin:") ? `plugin ${where.slice(7).split("/")[0]}` : where,
    ),
  );
  const kinds = shortList(context.as.map((kind) => (kind === "children" ? "text" : kind)));
  return kinds.length > 0 ? `${parts} (${kinds})` : parts;
}

/** CLDR order of plural categories, as in src/patterns.ts. */
const CLDR_ORDER = ["zero", "one", "two", "few", "many", "other"];

/**
 * The plural categories of a language in CLDR order, each with numbers that
 * select it: whole numbers up to 1000 first, then a large or a decimal
 * number for a category that has none of them.
 *
 * @returns {{ category: string, examples: string[] }[]}
 */
export function pluralExamples(lang) {
  const rules = new Intl.PluralRules(lang);
  const used = new Set(rules.resolvedOptions().pluralCategories);
  return CLDR_ORDER.filter((category) => used.has(category)).map((category) => {
    const examples = [];
    for (let n = 0; n <= 1000 && examples.length < LIST_LIMIT; n += 1) {
      if (rules.select(n) === category) examples.push(String(n));
    }
    // French "many" is a million; some categories only take decimals.
    const rest = [10_000, 100_000, 1_000_000, 0.5, 1.5, 2.5, 10.5];
    for (const n of rest) {
      if (examples.length > 0) break;
      if (rules.select(n) === category) examples.push(String(n));
    }
    return { category, examples };
  });
}

/**
 * The translation of a template: one line per plural form, each led by the
 * numbers it is used for. A form covers its category; the last form also
 * covers the categories without a form of their own.
 */
export function renderForms(lang, text) {
  const forms = text.split("|").map((form) => form.trim());
  if (forms.length === 1) return cell(forms[0]);
  const categories = pluralExamples(lang);
  return forms
    .map((form, index) => {
      const covered =
        index === forms.length - 1 ? categories.slice(index) : categories.slice(index, index + 1);
      const numbers = covered.flatMap(({ examples }) => examples);
      // More forms than the language has categories fails the dictionary
      // tests; the sheet still shows the form.
      return numbers.length > 0 ? `**${numbers.join(", ")}:** ${cell(form)}` : cell(form);
    })
    .join("<br>");
}

const NOTES = {
  excluded: "not used: sentence fragment",
  empty: "kept in English on purpose",
  same: "same as English",
};

const DERIVED = "shown through a related entry or a template";

/**
 * The cell of a row's translation. A key without a translation of its own
 * names the reason in italics, and shows what bb displays instead when
 * another entry or a template still translates it.
 *
 * @param {Row} row
 * @param {string | null} shown what bb shows for the English text
 */
function translationCell(row, shown) {
  if (row.status === "translated") return cell(row.text);
  const note = `*${NOTES[row.status]}*`;
  if (shown !== null) return `${cell(shown)}<br>${note}; *${DERIVED}*`;
  if (row.status === "excluded" && row.text.length > 0) return `${cell(row.text)}<br>${note}`;
  return note;
}

/**
 * The cell of a context entry's translation, marked with its condition: the
 * translation applies only there.
 *
 * @param {ContextEntry} entry
 */
function contextCell(entry) {
  const where = escapeCell(describeCondition(entry));
  if (entry.text === entry.en) return `*kept in English ${where}*`;
  return `${cell(entry.text)}<br>*only ${where}*`;
}

/** The cell of a template's translation: its plural forms, or why it has none. */
function templateCell(lang, { text }) {
  return text.length === 0 ? `*${NOTES.empty}*` : renderForms(lang, text);
}

const GENERATED = (lang) =>
  `<!-- GENERATED FILE, do not edit by hand. Source: dict/${lang}/, build: npm run dict -->`;

function excerpt(value) {
  const chars = [...value];
  return chars.length > 40 ? `${chars.slice(0, 40).join("").trimEnd()}…` : value;
}

function pageName(index, count) {
  return `strings-${String(index + 1).padStart(Math.max(2, String(count).length), "0")}.md`;
}

const COUNTED = [
  ["translated", "translated"],
  ["empty", "kept in English on purpose"],
  ["same", "same as English"],
  ["excluded", "not used: sentence fragment"],
];

/**
 * The review sheet of one language.
 *
 * @param {object} options
 * @param {string} options.lang language code, e.g. `zh-CN`
 * @param {Row[]} options.rows dictionary keys (collectRows)
 * @param {{ en: string, text: string }[]} options.templates patterns.json, in file order
 * @param {readonly NameHintEntry[]} [options.nameHints] the entries of
 *   patterns.json with `place`, in file order
 * @param {readonly { en: string, text: string }[]} [options.usageWindow] the
 *   entries of patterns.json with `"place": "usage-window"`, in file order
 * @param {readonly { en: string, text: string }[]} [options.listTimes] the
 *   entries of patterns.json with `"place": "github-list-time"`, in file order
 * @param {readonly ContextEntry[]} [options.context] context.json, in file order
 * @param {readonly TitleEntry[]} [options.titles] titles.json, in file order
 * @param {readonly RowEntry[]} [options.rowEntries] rows.json, in file order
 * @param {ReadonlyMap<string, Context>} options.contexts snapshot context per English key
 * @param {string} options.bbVersion bb version of the snapshot
 * @param {boolean} options.hasGlossary whether dict/<lang>/GLOSSARY.md exists
 * @param {(en: string) => string | null} [options.translate] what bb shows for
 *   an English text, through every entry and template of the language (the
 *   runtime's translateValue); asked for keys without a translation of their own
 * @param {number} [options.pageSize]
 * @returns {{ path: string, content: string }[]} files relative to l10n/<lang>/
 */
export function renderReviewSheet({
  lang,
  rows,
  templates,
  nameHints = [],
  usageWindow = [],
  listTimes = [],
  context = [],
  titles = [],
  rowEntries = [],
  contexts,
  bbVersion,
  hasGlossary,
  translate = () => null,
  pageSize = PAGE_SIZE,
}) {
  // A context entry is a row of its own, right after the key's general row
  // (the sort is stable).
  const sorted = [
    ...rows.map((row) => ({ row })),
    ...context.map((entry) => ({ entry })),
  ].sort((left, right) => compareKeys((left.row ?? left.entry).en, (right.row ?? right.entry).en));
  const shown = new Map(
    rows.filter((row) => row.status !== "translated").map((row) => [row.en, translate(row.en)]),
  );
  const pages = [];
  // A page holds `pageSize` strings of the dictionary; a context entry stays
  // on the page of its key and does not move the page breaks.
  let rowsOnPage = 0;
  for (const item of sorted) {
    if (pages.length === 0 || (item.row !== undefined && rowsOnPage === pageSize)) {
      pages.push([]);
      rowsOnPage = 0;
    }
    pages[pages.length - 1].push(item);
    if (item.row !== undefined) rowsOnPage += 1;
  }

  const files = pages.map((page, index) => {
    const name = pageName(index, pages.length);
    const nav = [
      "[Index](README.md)",
      index > 0 ? `[← Page ${index}](${pageName(index - 1, pages.length)})` : "",
      index < pages.length - 1 ? `[Page ${index + 2} →](${pageName(index + 1, pages.length)})` : "",
    ]
      .filter((link) => link.length > 0)
      .join(" · ");
    const lines = page.map(({ row, entry }) =>
      row !== undefined
        ? `| ${cell(row.en)} | ${translationCell(row, shown.get(row.en) ?? null)} | ` +
          `${escapeCell(describeWhere(contexts.get(row.en)))} | \`${row.file}\` |`
        : `| ${cell(entry.en)} | ${contextCell(entry)} | ` +
          `${escapeCell(entry.note ?? describeWhere(contexts.get(entry.en)))} | \`context.json\` |`,
    );
    return {
      path: name,
      content: `${GENERATED(lang)}

# ${lang} review sheet: page ${index + 1} of ${pages.length}

${nav}

| English | Translation | Where in bb | File |
|---|---|---|---|
${lines.join("\n")}

${nav}
`,
    };
  });

  const counts = COUNTED.map(([status, label]) => {
    const count = rows.filter((row) => row.status === status).length;
    return `| ${label} | ${count} |`;
  });
  const derived = [...shown.values()].filter((value) => value !== null).length;

  const keyOf = ({ row, entry }) => (row ?? entry).en;
  const index = pages.map(
    (page, number) =>
      `| [${number + 1}](${pageName(number, pages.length)}) | ${escapeCell(excerpt(keyOf(page[0])))} | ` +
      `${escapeCell(excerpt(keyOf(page[page.length - 1])))} |`,
  );

  const plural = pluralExamples(lang);
  const templateRows = templates.map((template) => {
    const english = template.en
      .split("|")
      .map((alternative) => cell(alternative.trim()))
      .join("<br>");
    return `| ${english} | ${templateCell(lang, template)} |`;
  });

  const nameHintRows = nameHints.map(
    (entry) =>
      `| ${cell(entry.en)} | ${escapeCell(describeNameHint(entry.place, entry.en))} | ${cell(entry.text)} |`,
  );
  const nameHintCount =
    nameHints.length > 0 ? `\n| hints with the name their place shows | ${nameHints.length} |` : "";
  const nameHintSection =
    nameHints.length > 0
      ? `

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(\`dict/${lang}/patterns.json\`, the entries with \`place\`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
\`{name}\` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
${nameHintRows.join("\n")}`
      : "";

  const usageWindowRows = usageWindow.map(
    (entry) => `| ${cell(entry.en).replace(/\{(label\d*)\}/g, "`{$1}`")} | ${cell(entry.text).replace(/\{(label\d*)\}/g, "`{$1}`")} |`,
  );
  const usageWindowCount =
    usageWindow.length > 0 ? `\n| texts and hints of the sidebar's usage panel | ${usageWindow.length} |` : "";
  const usageWindowSection =
    usageWindow.length > 0
      ? `

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(\`dict/${lang}/patterns.json\`, the entries with
\`"place": "usage-window"\`). They hold on a window's button only, never
anywhere else: its short name ("5h", "7d · Opus": \`{name}\` is a model's
name and stays as written), the time left until the reset ("2h 33m",
"now"), and how its hints read: \`{label} · {label2}\` is the tooltip (the
window, then the reset), \`{label}: {label2}. {label3}\` what screen readers
announce (the window, how much is used, the reset). Each \`{label}\` is a
part translated by its own entry ("Weekly limit", "{n}% used", "Resets in
{n} hr"); punctuation is the language's.

| English | Translation |
|---|---|
${usageWindowRows.join("\n")}`
      : "";

  const listTimeRows = listTimes.map((entry) => `| ${cell(entry.en)} | ${cell(entry.text)} |`);
  const listTimeCount =
    listTimes.length > 0 ? `\n| short times of the GitHub plugin's list | ${listTimes.length} |` : "";
  const listTimeSection =
    listTimes.length > 0
      ? `

## The GitHub plugin's list: column "Updated"

The time in the column "Updated" of the GitHub plugin's list of issues and
pull requests (\`dict/${lang}/patterns.json\`, the entries with
\`"place": "github-list-time"\`). The column is 56 px wide, too narrow for
the general times above ("12h ago"), which would wrap to two lines; these
shorter forms hold in that column only, under its header "Updated". Every
other time keeps the general templates.

| English | Translation |
|---|---|
${listTimeRows.join("\n")}`
      : "";

  const glossary = hasGlossary
    ? `\n\nTerms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/${lang}/GLOSSARY.md). A term that is wrong there is
wrong everywhere, so it is the best place to start.`
    : "";

  const contextRows = context.map(
    (entry) =>
      `| ${cell(entry.en)} | ${escapeCell(describeCondition(entry))} | ` +
      `${entry.text === entry.en ? `*${NOTES.empty}*` : cell(entry.text)} | ` +
      `${escapeCell(entry.note ?? "")} |`,
  );
  const contextLegend =
    context.length > 0
      ? `

  A string that needs another translation in one place of bb has a second
  row right after it, with the file \`context.json\`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).`
      : "";
  const contextCount = context.length > 0 ? `\n| context-dependent translations | ${context.length} |` : "";
  const contextSection =
    context.length > 0
      ? `

## Context-dependent translations

Strings translated differently in one place of bb
(\`dict/${lang}/context.json\`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
${contextRows.join("\n")}`
      : "";

  // The address with its query condition: `?shelf` absent, `?view=x`.
  const screenOf = ({ path, query }) =>
    query === undefined
      ? path
      : `${path} ${Object.entries(query)
          .map(([name, value]) => (value === null ? `!${name}` : `${name}=${value}`))
          .join(" ")}`;
  const titleRows = titles.map(
    (entry) =>
      `| ${cell(entry.en)} | ${codeSpan(screenOf(entry))} | ` +
      `${entry.text === entry.en ? `*${NOTES.same}*` : cell(entry.text)} | ${escapeCell(entry.note ?? "")} |`,
  );
  const titleCount = titles.length > 0 ? `\n| window titles | ${titles.length} |` : "";
  const titleSection =
    titles.length > 0
      ? `

## Window titles

The title of bb's window or browser tab (\`dict/${lang}/titles.json\`). An
entry holds on one screen of bb, named by its address (\`:pluginId\` stands
for any one part, \`*\` for anything below; \`!shelf\` means without the
search parameter \`shelf\`, \`view=installed\` with that value). \`{name}\`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
${titleRows.join("\n")}`
      : "";
  const rowRows = rowEntries.map((entry) => {
    const english = entry.en
      .split("|")
      .map((alternative) => cell(describeSlots(alternative)))
      .join("<br>");
    const translation = renderForms(
      lang,
      entry.text
        .split("|")
        .map((form) => describeSlots(form))
        .join("|"),
    );
    return `| ${english} | ${translation} | ${escapeCell(entry.note ?? "")} |`;
  });
  const rowCount = rowEntries.length > 0 ? `\n| sentences translated as one unit | ${rowEntries.length} |` : "";
  const rowSection =
    rowEntries.length > 0
      ? `

## Sentences translated as one unit

Sentences bb builds from several pieces (\`dict/${lang}/rows.json\`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; \`[…]\` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
${rowRows.join("\n")}`
      : "";

  const pluralNote =
    plural.length > 1
      ? `Lines of the translation are its plural forms
(${plural.map(({ category }) => category).join(", ")} in ${lang}), each led by
examples of the numbers it is used for.`
      : `${lang} has no plural forms: a translation is a single line.`;

  const readme = `${GENERATED(lang)}

# ${lang} review sheet

Every string of the ${lang} dictionary next to its English original, for a
review by a native speaker.${glossary}

Found a wrong or clumsy translation? Comment on the language's native review
issue, or open an issue in this repository. Quote the English text of the row
and say what it should be. Nobody needs to edit these files: they are
generated from the dictionary files named in the column File by
\`npm run dict\`.

## How to read a row

- **English**: the text bb shows in English.
- **Translation**: what the plugin shows instead. In italics when the string
  has no translation of its own:
  - *not used: sentence fragment*: bb splits the sentence with a link or a
    piece of code, and a piece translated alone would read wrong, so the
    whole sentence stays English (\`dict/exclude.json\`);
  - *kept in English on purpose*: the string stays English, usually because
    its meaning is unclear without context;
  - *same as English*: the translation is the English text (a name, a term
    that is not translated).

  Such a string can still be translated through a related entry ("Checkout:"
  through "Checkout") or a template; then the row shows that text and says
  *${DERIVED}*.
- **Where in bb**: the parts of bb ${bbVersion} that contain the string, from
  the string snapshot \`dict/source/bb-app.jsonl\`: a part of the app
  (\`SettingsView\`, \`thread-detail\`, \`index\` for the main bundle) or
  \`plugin <name>\` for a built-in plugin; in parentheses the kind of text
  (\`label\`, \`title\`, \`placeholder\`, \`text\`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under \`dict/${lang}/\` the translation comes
  from. \`core.json\` overrides the files in \`src/\`.${contextLegend}

## Counts

| Strings | Count |
|---|---|
${counts.join("\n")}
| no translation of its own, but ${DERIVED} | ${derived} |
| templates | ${templates.length} |${nameHintCount}${usageWindowCount}${listTimeCount}${contextCount}${rowCount}${titleCount}

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
${index.join("\n")}

## Templates

Labels that bb builds with a number or a name (\`dict/${lang}/patterns.json\`).
\`{n}\`, \`{n2}\`, … stand for a number, \`{name}\`, \`{name2}\`, … for a name
(a project, a machine, a plugin), \`{label}\`, \`{label2}\`, … for bb's own
labels, translated on their own ("Online", "2m ago"), \`{message}\`,
\`{message2}\`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, \`{list}\` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. ${pluralNote}

| English | Translation |
|---|---|
${templateRows.join("\n")}${nameHintSection}${usageWindowSection}${listTimeSection}${contextSection}${rowSection}${titleSection}
`;

  return [{ path: "README.md", content: readme }, ...files];
}

/**
 * l10n/README.md: the list of sheets.
 *
 * @param {{ lang: string, rows: number, translated: number }[]} sheets
 *   rows: strings on the sheet; translated: of these, with a translation
 */
export function renderSheetIndex(sheets) {
  return `<!-- GENERATED FILE, do not edit by hand. Build: npm run dict -->

# Review sheets

One sheet per language: every string of its dictionary next to the English
original, for a review by a native speaker. Generated by \`npm run dict\`.

| Language | Strings on the sheet | Translated |
|---|---|---|
${sheets
  .map(({ lang, rows, translated }) => `| [${lang}](${lang}/README.md) | ${rows} | ${translated} |`)
  .join("\n")}
`;
}
