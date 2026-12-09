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

/** Strings per page: about 170 KB of Markdown, a third of GitHub's limit. */
export const PAGE_SIZE = 1000;

/**
 * What became of a dictionary key:
 * - `translated`: the translation bb shows;
 * - `empty`: every file leaves it empty, English is kept on purpose;
 * - `same`: the translation equals the English text;
 * - `excluded`: a piece of a sentence bb splits (dict/exclude.json), the
 *   translation is not used.
 * @typedef {"translated" | "empty" | "same" | "excluded"} Status
 */

/**
 * @typedef {{ en: string, text: string, file: string, status: Status }} Row
 * @typedef {{ where: string[], as: string[] }} Context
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
  /** @type {Map<string, Row>} */
  const translated = new Map();
  /** @type {Map<string, Row>} */
  const other = new Map();
  /** @type {string[]} */
  const order = [];
  for (const { file, entries } of files) {
    for (const { en, text } of entries) {
      if (en.length === 0) continue;
      if (!translated.has(en) && !other.has(en)) order.push(en);
      const status = statusOf(en, text, excluded);
      if (status === "translated") {
        translated.set(en, { en, text, file, status });
      } else {
        other.set(en, { en, text, file, status });
      }
    }
  }
  return order.map((en) => translated.get(en) ?? /** @type {Row} */ (other.get(en)));
}

/**
 * @param {string} en
 * @param {string} text
 * @param {ReadonlySet<string>} [excluded]
 * @returns {Status}
 */
export function statusOf(en, text, excluded = new Set()) {
  if (text.length === 0) return "empty";
  if (text === en) return "same";
  if (excluded.has(en)) return "excluded";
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
 * Text for a GitHub Markdown table cell: characters with a meaning in
 * Markdown (or GitHub's `$…$` math) are escaped, so the cell shows the
 * string exactly as bb does.
 */
export function escapeCell(value) {
  return value
    .replace(/[\\`*_[\]<>|~$&]/g, (char) => `\\${char}`)
    .replace(/\r?\n/g, "<br>");
}

/** Placeholders stand out as code: `{n}`, `{name2}`. */
function markPlaceholders(escaped) {
  return escaped.replace(/\{((?:n|name)\d*)\}/g, "`{$1}`");
}

/** A string in a cell, placeholders marked. */
function cell(value) {
  return markPlaceholders(escapeCell(value));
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

/** The cell of a row's translation, with its status spelled out. */
function translationCell(lang, row, template) {
  switch (row.status) {
    case "empty":
      return "*kept in English on purpose*";
    case "same":
      return "*same as English*";
    case "excluded":
      return `${cell(row.text)}<br>*not used: sentence fragment*`;
    default:
      return template ? renderForms(lang, row.text) : cell(row.text);
  }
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
 * @param {ReadonlyMap<string, Context>} options.contexts snapshot context per English key
 * @param {string} options.bbVersion bb version of the snapshot
 * @param {boolean} options.hasGlossary whether dict/<lang>/GLOSSARY.md exists
 * @param {number} [options.pageSize]
 * @returns {{ path: string, content: string }[]} files relative to l10n/<lang>/
 */
export function renderReviewSheet({
  lang,
  rows,
  templates,
  contexts,
  bbVersion,
  hasGlossary,
  pageSize = PAGE_SIZE,
}) {
  const sorted = [...rows].sort((left, right) => compareKeys(left.en, right.en));
  const pages = [];
  for (let start = 0; start < sorted.length; start += pageSize) {
    pages.push(sorted.slice(start, start + pageSize));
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
    const lines = page.map(
      (row) =>
        `| ${cell(row.en)} | ${translationCell(lang, row, false)} | ` +
        `${escapeCell(describeWhere(contexts.get(row.en)))} | \`${row.file}\` |`,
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

  const index = pages.map(
    (page, number) =>
      `| [${number + 1}](${pageName(number, pages.length)}) | ${escapeCell(excerpt(page[0].en))} | ` +
      `${escapeCell(excerpt(page[page.length - 1].en))} |`,
  );

  const plural = pluralExamples(lang);
  const templateRows = templates.map((template) => {
    const row = { ...template, file: "patterns.json", status: statusOf(template.en, template.text) };
    const english = template.en
      .split("|")
      .map((alternative) => cell(alternative.trim()))
      .join("<br>");
    return `| ${english} | ${translationCell(lang, row, true)} |`;
  });

  const glossary = hasGlossary
    ? `\n\nTerms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/${lang}/GLOSSARY.md). A term that is wrong there is
wrong everywhere, so it is the best place to start.`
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
- **Translation**: what the plugin shows instead. In italics when nothing is
  shown instead:
  - *kept in English on purpose*: the string stays English, usually because
    its meaning is unclear without context;
  - *same as English*: the translation is the English text (a name, a term
    that is not translated);
  - *not used: sentence fragment*: bb splits the sentence with a link or a
    piece of code, and a piece translated alone would read wrong, so the
    whole sentence stays English (\`dict/exclude.json\`).
- **Where in bb**: the parts of bb ${bbVersion} that contain the string, from
  the string snapshot \`dict/source/bb-app.jsonl\`: a part of the app
  (\`SettingsView\`, \`thread-detail\`, \`index\` for the main bundle) or
  \`plugin <name>\` for a built-in plugin; in parentheses the kind of text
  (\`label\`, \`title\`, \`placeholder\`, \`text\`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under \`dict/${lang}/\` the translation comes
  from. \`core.json\` overrides the files in \`src/\`.

## Counts

| Strings | Count |
|---|---|
${counts.join("\n")}
| templates | ${templates.length} |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
${index.join("\n")}

## Templates

Labels that bb builds with a number or a name (\`dict/${lang}/patterns.json\`).
\`{n}\`, \`{n2}\`, … stand for a number, \`{name}\`, \`{name2}\`, … for a name
(a project, a machine, a plugin). Lines of the English column are spellings
of the same label. ${pluralNote}

| English | Translation |
|---|---|
${templateRows.join("\n")}
`;

  return [{ path: "README.md", content: readme }, ...files];
}

/**
 * l10n/README.md: the list of sheets.
 *
 * @param {{ lang: string, strings: number }[]} sheets
 */
export function renderSheetIndex(sheets) {
  return `<!-- GENERATED FILE, do not edit by hand. Build: npm run dict -->

# Review sheets

One sheet per language: every string of its dictionary next to the English
original, for a review by a native speaker. Generated by \`npm run dict\`.

| Language | Strings |
|---|---|
${sheets.map(({ lang, strings }) => `| [${lang}](${lang}/README.md) | ${strings} |`).join("\n")}
`;
}
