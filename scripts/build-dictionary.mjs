#!/usr/bin/env node
/**
 * Builds one dictionary module per language from dict/<lang>/.
 *
 * Layout of a language directory:
 *
 *   dict/<lang>/src/*.json   batches of strings extracted from bb sources
 *   dict/<lang>/core.json    hand-checked values; they override the batches
 *   dict/<lang>/patterns.json  templates with numbers and names (optional)
 *   dict/<lang>/context.json   translations that depend on where bb shows a
 *                              label (optional)
 *   dict/<lang>/titles.json    window titles, each for the screen it names
 *                              (optional)
 *   dict/<lang>/rows.json      sentences bb builds from several text nodes,
 *                              translated as one unit (optional)
 *   dict/<lang>/GLOSSARY.md  fixed terminology for that language
 *
 * Every entry is `{ "en": "<English UI string>", "<lang>": "<translation>" }`.
 * An empty translation means "keep English on purpose" and is not emitted.
 *
 * Templates use placeholders: `{n}` for a number, `{name}` for a short name,
 * `{label}` for bb's own labels joined with " · " (each piece translated),
 * `{message}` for a server's or provider's message (translated whole or kept),
 * `{list}` for a comma-separated list of counts, each item matched and
 * declined by the language's own count template ("Explored 2 files, 1 search"),
 * `|` between English alternatives and between plural forms of the
 * translation, e.g. `{"en": "{n} project|{n} projects",
 * "ru": "{n} проект|{n} проекта|{n} проектов"}`. They live in patterns.json
 * only; a placeholder in any other file is an error, so a template never ends
 * up as an exact key that can never match. The format is checked here and
 * compiled by src/patterns.ts (the dictionary tests compile every template).
 * A template with a `place` field ("thread", "group", "machine", …) is a
 * name hint (src/name-hints.ts): it is not compiled with the others and
 * holds only in that place of bb, around the name the place shows. One
 * with `"place": "usage-window"` holds only on a usage window of the
 * sidebar's usage panel (src/usage-panel.ts): a text its button shows
 * ("{n}h", "now"; exact ones too), or the frame of its hints
 * ("{label} · {label2}"). One with `"place": "github-list-time"` gives a
 * time of bb's ("{n}h ago") a shorter form in the column "Updated" of the
 * GitHub plugin's list only (src/github-list-time.ts). Any other field of a
 * template is an error.
 *
 * Context entries carry one condition each, `ancestorAriaLabel`,
 * `siblingText`, `settingsSection`, `timelineRow`, `siblingIcon`,
 * `markup` or `plugin`, e.g.
 * `{"en": "New", "ru": "Новые",
 * "ancestorAriaLabel": "New messages"}`; see src/context.ts. An unknown
 * field, an empty translation, a placeholder, no or two conditions, a key of
 * dict/exclude.json, and the same key with the same condition twice fail the
 * build.
 *
 * Window title entries name the screen they are for with a route pattern,
 * e.g. `{"en": "Settings", "ru": "Настройки", "path": "/settings/*"}`; see
 * src/titles.ts. An unknown field, an empty translation, a malformed
 * template, a path that matches a thread's or a project's screen, and the
 * same title for the same path twice fail the build.
 *
 * Row entries name the pieces of a row with markers, `__BB_NODE_A__` for a
 * piece bb writes, `__BB_FIXED_B__` for a value it keeps, e.g.
 * `{"en": "__BB_NODE_A__Waiting for approval __BB_NODE_B__to run __BB_FIXED_C__",
 * "ru": "__BB_NODE_A__Ожидание одобрения __BB_NODE_B__на запуск __BB_FIXED_C__"}`;
 * see src/rows.ts. Markers out of order, missing, doubled or of another kind
 * in the translation, a filled fixed slot, an unknown field and the same
 * English twice fail the build.
 *
 * dict/exclude.json is shared by all languages: it lists English fragments of
 * sentences that bb splits with a link or inline code. Translating such a piece
 * on its own gives a half-English sentence, so it stays English everywhere.
 *
 * Output: src/dictionaries/<lang>.ts, src/dictionaries/index.ts,
 * src/dictionaries/sources.ts (the file each key comes from),
 * src/dictionaries/bb-strings.ts (bb's English strings, for the
 * untranslated-strings collection, and the labels of a running tool, for
 * the approval card), and a
 * review sheet per language for native speakers in l10n/<lang>/ (see
 * scripts/review-sheet.mjs). Run with `npm run dict`. The output is committed:
 * a Git install of the plugin only runs `bb plugin build`, and a reviewer reads
 * the sheets on GitHub.
 *
 * It also checks bb's label templates (dict/source/bb-templates.jsonl,
 * tools/snapshot.mjs): it warns about one that no language's template
 * covers and dict/source/templates-excluded.json does not exclude, and
 * fails on a malformed exclusion list.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { parseContextEntries } from "../src/context.ts";
import { compilePatterns } from "../src/patterns.ts";
import { literalsOf, parseRowEntries } from "../src/rows.ts";
import { checkNameHintEntry, compileNameHints, holdsNoName } from "../src/name-hints.ts";
import { checkUsageWindowEntry, USAGE_TEXT_PATTERN_OPTIONS, USAGE_WINDOW_PLACE } from "../src/usage-panel.ts";
import { checkListTimeEntry, GITHUB_LIST_TIME_PLACE } from "../src/github-list-time.ts";
import { parseTitleEntries, TITLE_PATTERN_OPTIONS } from "../src/titles.ts";
import { MAX_STRING_LENGTH, translateValue } from "../src/translate.ts";
import { collectRows, renderReviewSheet, renderSheetIndex } from "./review-sheet.mjs";
import {
  checkTemplates,
  EXCLUSIONS_FILE,
  languageShapes,
  readExclusions,
  readJsonl,
  templateReport,
} from "../tools/snapshot.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dictDir = join(root, "dict");
const outDir = join(root, "src", "dictionaries");
const sheetDir = join(root, "l10n");

/**
 * A language directory name is a BCP 47 tag: a lowercase primary subtag,
 * optionally with a region (`zh-CN`) when the language needs one.
 */
const LANG = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

/** `zh-CN` → `zhCN`: the import binding of a language in index.ts. */
const binding = (lang) => lang.replace(/-/g, "");
/** The object key of a language in index.ts: `ru`, `"zh-CN"`. */
const property = (lang) => (binding(lang) === lang ? lang : JSON.stringify(lang));

/**
 * Strings were extracted from JSX, so they carry HTML entities
 * (`Couldn&apos;t`), while the DOM holds the decoded text. Without this step
 * such keys would never match.
 */
const ENTITIES = {
  "&apos;": "'",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&quot;": '"',
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
};

function decodeEntities(value) {
  return value.replace(
    /&(?:apos|rsquo|lsquo|quot|ldquo|rdquo|nbsp|mdash|ndash|hellip|amp|lt|gt);/g,
    (match) => ENTITIES[match],
  );
}

function normalizeKey(value) {
  return decodeEntities(value).replace(/\s+/g, " ").trim();
}

function readEntries(path, lang) {
  const parsed = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(parsed)) {
    throw new Error(`${path}: expected a JSON array`);
  }
  return parsed.map((entry, index) => {
    if (typeof entry?.en !== "string" || typeof entry?.[lang] !== "string") {
      throw new Error(`${path}[${index}]: needs string fields "en" and "${lang}"`);
    }
    return { en: normalizeKey(entry.en), text: decodeEntities(entry[lang]).trim() };
  });
}

/** Same syntax as src/patterns.ts. */
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
const KNOWN_PLACEHOLDER = /^(?:n|name|label|message|list)\d*$/;

function placeholders(value) {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]);
}

/**
 * dict/<lang>/patterns.json, checked: the templates, the name hints
 * (entries with `place`, src/name-hints.ts), the usage window's entries
 * (`"place": "usage-window"`, src/usage-panel.ts) and the short times of the
 * GitHub plugin's list (`"place": "github-list-time"`,
 * src/github-list-time.ts), which never join the templates.
 */
function readPatterns(path, lang) {
  if (!existsSync(path)) return { templates: [], nameHints: [], usageWindow: [], listTimes: [] };
  const source = relative(root, path).split(sep).join("/");
  const raw = JSON.parse(readFileSync(path, "utf8"));
  const entries = readEntries(path, lang);
  const fields = new Set(["en", lang, "place"]);
  const templates = [];
  const nameHints = [];
  const usageWindow = [];
  const listTimes = [];
  entries.forEach(({ en, text }, index) => {
    // A typo in "place" would turn a hint of one place into a template
    // for every label of that shape.
    for (const field of Object.keys(raw[index])) {
      if (!fields.has(field)) {
        throw new Error(`${source}[${index}]: unknown field "${field}" (fields: en, ${lang}, place)`);
      }
    }
    // The usage window's entries may be exact ("now"): they hold on its
    // button only, never as a key anywhere else.
    if (raw[index].place === USAGE_WINDOW_PLACE) {
      usageWindow.push(checkUsageWindowEntry({ en, text }, `${source}[${index}]`));
      return;
    }
    // A short time holds in the list's column only, never as a template
    // for every time of that shape.
    if (raw[index].place === GITHUB_LIST_TIME_PLACE) {
      listTimes.push(checkListTimeEntry({ en, text }, `${source}[${index}]`));
      return;
    }
    const names = placeholders(en);
    // bb's own causes of an answer without the person hold in a warning's
    // sentence only (#410), never as a key.
    if (names.length === 0 && !holdsNoName(raw[index].place, en)) {
      throw new Error(`${path}: "${en}" has no placeholder; put it in core.json`);
    }
    for (const name of names) {
      if (!KNOWN_PLACEHOLDER.test(name)) {
        throw new Error(`${path}: "${en}" uses {${name}}; use {n…}, {name…}, {label…}, {message…} or {list…}`);
      }
    }
    for (const name of placeholders(text)) {
      if (!names.includes(name)) {
        throw new Error(`${path}: "${en}": translation uses {${name}}, English lacks it`);
      }
    }
    if (Object.hasOwn(raw[index], "place")) {
      nameHints.push(
        checkNameHintEntry({ en, text, place: raw[index].place }, `${source}[${index}]`),
      );
    } else if (en.length > 0) {
      templates.push({ en, text });
    }
  });
  try {
    compileNameHints(nameHints);
  } catch (error) {
    throw new Error(`${source}: ${error.message}`);
  }
  const seen = new Set();
  for (const { en } of usageWindow) {
    if (seen.has(en)) throw new Error(`${source}: "${en}" is listed twice for place ${USAGE_WINDOW_PLACE}`);
    seen.add(en);
  }
  try {
    compilePatterns(
      lang,
      usageWindow.filter(({ en }) => placeholders(en).length > 0 && !/\{label/.test(en)),
      USAGE_TEXT_PATTERN_OPTIONS,
    );
  } catch (error) {
    throw new Error(`${source} (place ${USAGE_WINDOW_PLACE}): ${error.message}`);
  }
  const listed = new Set();
  for (const { en } of listTimes) {
    if (listed.has(en)) throw new Error(`${source}: "${en}" is listed twice for place ${GITHUB_LIST_TIME_PLACE}`);
    listed.add(en);
  }
  try {
    compilePatterns(lang, listTimes);
  } catch (error) {
    throw new Error(`${source} (place ${GITHUB_LIST_TIME_PLACE}): ${error.message}`);
  }
  return { templates, nameHints, usageWindow, listTimes };
}

/** dict/<lang>/context.json, checked; `[]` when the language has none. */
function readContext(path, lang) {
  if (!existsSync(path)) return [];
  return parseContextEntries(JSON.parse(readFileSync(path, "utf8")), {
    lang,
    source: relative(root, path).split(sep).join("/"),
    normalize: normalizeKey,
    clean: (value) => decodeEntities(value).trim(),
    excluded,
  });
}

/** dict/<lang>/rows.json, checked; `[]` when the language has none. */
function readRows(path, lang) {
  if (!existsSync(path)) return [];
  return parseRowEntries(JSON.parse(readFileSync(path, "utf8")), {
    lang,
    source: relative(root, path).split(sep).join("/"),
    normalize: normalizeKey,
    clean: (value) => decodeEntities(value).trim(),
  });
}

/**
 * dict/<lang>/titles.json, checked, every template compiled; `[]` when the
 * language has none.
 */
function readTitles(path, lang) {
  if (!existsSync(path)) return [];
  const source = relative(root, path).split(sep).join("/");
  const entries = parseTitleEntries(JSON.parse(readFileSync(path, "utf8")), {
    lang,
    source,
    normalize: normalizeKey,
    clean: (value) => decodeEntities(value).trim(),
  });
  for (const { en, text } of entries) {
    if (placeholders(en).length === 0) continue;
    try {
      compilePatterns(lang, [{ en, text }], TITLE_PATTERN_OPTIONS);
    } catch (error) {
      throw new Error(`${source}: ${error.message}`);
    }
  }
  return entries;
}

/**
 * Where bb shows each string, from the snapshot of its strings
 * (dict/source/bb-app.jsonl): for the "Where in bb" column of the sheets.
 */
function readContexts() {
  const contexts = new Map();
  const lines = readFileSync(join(dictDir, "source", "bb-app.jsonl"), "utf8").split("\n");
  for (const line of lines) {
    if (line.trim().length === 0) continue;
    const { en, where = [], as = [] } = JSON.parse(line);
    const key = normalizeKey(en);
    const context = contexts.get(key) ?? { where: [], as: [] };
    context.where.push(...where);
    context.as.push(...as);
    contexts.set(key, context);
  }
  return contexts;
}

const contexts = readContexts();

/**
 * The texts of the lines bb splits into pieces (dict/source/bb-lines.jsonl,
 * tools/split-lines.mjs): bb writes each as a JSX child of its own, so
 * it is bb's text even where the extractor's filters keep it out of
 * bb-app.jsonl, as the lone "." after the link "global settings" (#469).
 */
function readLinePieces() {
  const pieces = new Set();
  const path = join(dictDir, "source", "bb-lines.jsonl");
  if (!existsSync(path)) return pieces;
  const walk = (children) => {
    for (const child of children) {
      if (typeof child === "string") {
        const key = normalizeKey(child);
        if (key !== "") pieces.add(key);
      } else if (Array.isArray(child.children)) walk(child.children);
    }
  };
  for (const line of readFileSync(path, "utf8").split("\n")) {
    if (line.trim().length > 0) walk(JSON.parse(line).children);
  }
  return pieces;
}

const linePieces = readLinePieces();
/** Whether bb writes `text`: a string of its snapshot or a piece of one of its split lines. */
const isBbText = (text) => contexts.has(text) || linePieces.has(text);
const bbVersion = JSON.parse(readFileSync(join(dictDir, "source", "meta.json"), "utf8")).bbApp;

const excluded = new Set(
  JSON.parse(readFileSync(join(dictDir, "exclude.json"), "utf8")).map((entry) =>
    normalizeKey(entry.en),
  ),
);

const languages = readdirSync(dictDir)
  .filter((name) => LANG.test(name) && statSync(join(dictDir, name)).isDirectory())
  .sort();

if (languages.length === 0) throw new Error("dict/: no language directories");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
rmSync(sheetDir, { recursive: true, force: true });

const sizes = {};
const keySources = {};
const sheets = [];

for (const lang of languages) {
  const langDir = join(dictDir, lang);
  const batchDir = join(langDir, "src");
  const sources = existsSync(batchDir)
    ? readdirSync(batchDir)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .map((name) => join(batchDir, name))
    : [];
  const core = join(langDir, "core.json");
  if (!existsSync(core)) throw new Error(`${langDir}: core.json is missing`);

  const files = [...sources, core].map((source) => {
    const entries = readEntries(source, lang);
    for (const { en } of entries) {
      const stray = placeholders(en).find((name) => KNOWN_PLACEHOLDER.test(name));
      if (stray !== undefined) {
        throw new Error(`${source}: "${en}" has {${stray}}; templates go to patterns.json`);
      }
    }
    return { file: relative(langDir, source).split(sep).join("/"), entries };
  });
  const rows = collectRows(files, excluded);
  const count = (status) => rows.filter((row) => row.status === status).length;
  const merged = new Map(
    rows.filter((row) => row.status === "translated").map((row) => [row.en, row.text]),
  );

  const keys = [...merged.keys()].sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  );
  const fileOf = new Map(rows.map((row) => [row.en, row.file]));
  const fileNames = files.map(({ file }) => file);
  keySources[lang] = {
    files: fileNames,
    index: keys.map((key) => fileNames.indexOf(fileOf.get(key))),
  };
  const body = keys
    .map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(merged.get(key))},`)
    .join("\n");

  const { templates: allTemplates, nameHints, usageWindow, listTimes } = readPatterns(join(langDir, "patterns.json"), lang);
  const templates = allTemplates.filter(({ text }) => text.length > 0);
  const templateBody = templates
    .map(({ en, text }) => `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)} },`)
    .join("\n");
  const nameHintBody = nameHints
    .map(
      ({ en, text, place }) =>
        `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)}, place: ${JSON.stringify(place)} },`,
    )
    .join("\n");
  const usageWindowBody = usageWindow
    .map(({ en, text }) => `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)} },`)
    .join("\n");
  const listTimeBody = listTimes
    .map(({ en, text }) => `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)} },`)
    .join("\n");

  const contextEntries = readContext(join(langDir, "context.json"), lang);
  // bb may rename what a condition looks for; the entry then never holds and
  // the general translation shows. Strings seen only at runtime are missing
  // from the snapshot too, so this warns instead of failing.
  for (const { en, condition, value } of contextEntries) {
    // A timeline row's part ("lead"), an icon's name and a plugin's id are no
    // text of bb's.
    // Nor is a shape of bb's markup, and its words are values bb's helpers
    // return (`label: "draft"`, `APPROVED: "approved"`), lowercase single
    // words the extractor does not keep: docs/RELEASE.md says where to read
    // them in bb's bundles.
    if (condition === "markup") continue;
    for (const text of condition === "timelineRow" || condition === "siblingIcon" || condition === "plugin" ? [en] : [en, value]) {
      if (!isBbText(text)) {
        console.warn(
          `warning: dict/${lang}/context.json: "${en}" (${condition} ${JSON.stringify(value)}): ` +
            `"${text}" is not in the strings of bb ${bbVersion}; check that bb still shows it`,
        );
      }
    }
  }
  const titleEntries = readTitles(join(langDir, "titles.json"), lang);
  const titleBody = titleEntries
    .map(
      ({ en, text, path, query, note }) =>
        `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)}, path: ${JSON.stringify(path)}` +
        `${query === undefined ? "" : `, query: ${JSON.stringify(query)}`}` +
        `${note === undefined ? "" : `, note: ${JSON.stringify(note)}`} },`,
    )
    .join("\n");

  const contextBody = contextEntries
    .map(
      ({ en, text, condition, value, note }) =>
        `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)}, ` +
        `condition: ${JSON.stringify(condition)}, value: ${JSON.stringify(value)}` +
        `${note === undefined ? "" : `, note: ${JSON.stringify(note)}`} },`,
    )
    .join("\n");

  const rowEntries = readRows(join(langDir, "rows.json"), lang);
  // A piece bb no longer writes makes the row never match; strings seen only
  // at runtime are missing from the snapshot too, so this warns. Lowercase
  // pieces ("to run") are often arguments of a helper, which the extractor
  // does not keep, so only capitalized ones are checked.
  // Once per piece: several entries share a verb ("Explored", "Searched").
  const unknownPieces = new Set();
  for (const entry of rowEntries) {
    for (const text of literalsOf(entry)) {
      if (/^[A-Z]/.test(text) && !isBbText(text) && !unknownPieces.has(text)) {
        unknownPieces.add(text);
        console.warn(
          `warning: dict/${lang}/rows.json: "${text}" is not in the strings of bb ${bbVersion}; ` +
            "check that bb still shows it",
        );
      }
    }
  }
  const rowBody = rowEntries
    .map(
      ({ en, text, note, trailingSibling }) =>
        `  { en: ${JSON.stringify(en)}, text: ${JSON.stringify(text)}` +
        `${note === undefined ? "" : `, note: ${JSON.stringify(note)}`}` +
        `${trailingSibling === true ? ", trailingSibling: true" : ""} },`,
    )
    .join("\n");

  writeFileSync(
    join(outDir, `${lang}.ts`),
    `/**
 * GENERATED FILE, do not edit by hand.
 * Source: dict/${lang}/src/*.json + dict/${lang}/core.json
 * + dict/${lang}/patterns.json + dict/${lang}/context.json
 * + dict/${lang}/titles.json + dict/${lang}/rows.json, build: npm run dict
 */

import type { ContextEntry } from "../context.js";
import type { ListTimeEntry } from "../github-list-time.js";
import type { NameHintEntry } from "../name-hints.js";
import type { PatternEntry } from "../patterns.js";
import type { RowEntry } from "../rows.js";
import type { TitleEntry } from "../titles.js";
import type { UsageWindowEntry } from "../usage-panel.js";

const dictionary: Readonly<Record<string, string>> = {
${body}
};

export default dictionary;

export const patterns: readonly PatternEntry[] = [
${templateBody}
];

export const nameHints: readonly NameHintEntry[] = [${nameHintBody.length > 0 ? `\n${nameHintBody}\n` : ""}];

export const usageWindow: readonly UsageWindowEntry[] = [${usageWindowBody.length > 0 ? `\n${usageWindowBody}\n` : ""}];

export const githubListTime: readonly ListTimeEntry[] = [${listTimeBody.length > 0 ? `\n${listTimeBody}\n` : ""}];

export const context: readonly ContextEntry[] = [${contextBody.length > 0 ? `\n${contextBody}\n` : ""}];

export const titles: readonly TitleEntry[] = [${titleBody.length > 0 ? `\n${titleBody}\n` : ""}];

export const rows: readonly RowEntry[] = [${rowBody.length > 0 ? `\n${rowBody}\n` : ""}];
`,
    "utf8",
  );

  const shipped = Object.fromEntries(merged);
  const matcher = compilePatterns(lang, templates, { excluded });
  const sheet = renderReviewSheet({
    lang,
    rows,
    templates: allTemplates,
    nameHints,
    usageWindow,
    listTimes,
    context: contextEntries,
    titles: titleEntries,
    rowEntries,
    contexts,
    bbVersion,
    hasGlossary: existsSync(join(langDir, "GLOSSARY.md")),
    // The runtime itself: what bb shows for a key without its own translation.
    translate: (en) => translateValue(shipped, en, matcher),
  });
  mkdirSync(join(sheetDir, lang), { recursive: true });
  for (const { path, content } of sheet) {
    writeFileSync(join(sheetDir, lang, path), content, "utf8");
  }

  sizes[lang] = keys.length;
  sheets.push({ lang, rows: rows.length, translated: keys.length });
  console.log(
    `${lang}: ${keys.length} strings and ${templates.length} templates ` +
      `${nameHints.length > 0 ? `and ${nameHints.length} name ${nameHints.length === 1 ? "hint" : "hints"} ` : ""}` +
      `${usageWindow.length > 0 ? `and ${usageWindow.length} usage window ${usageWindow.length === 1 ? "entry" : "entries"} ` : ""}` +
      `${listTimes.length > 0 ? `and ${listTimes.length} GitHub list ${listTimes.length === 1 ? "time" : "times"} ` : ""}` +
      `from ${sources.length + 1} files ` +
      `${contextEntries.length > 0 ? `and ${contextEntries.length} context ${contextEntries.length === 1 ? "entry" : "entries"} ` : ""}` +
      `${titleEntries.length > 0 ? `and ${titleEntries.length} window ${titleEntries.length === 1 ? "title" : "titles"} ` : ""}` +
      `${rowEntries.length > 0 ? `and ${rowEntries.length} ${rowEntries.length === 1 ? "row" : "rows"} ` : ""}` +
      `(no translation: ${count("empty")}, same as English: ${count("same")}, ` +
      `excluded fragments: ${count("excluded")}); review sheet: ${sheet.length} files`,
  );
}

writeFileSync(
  join(sheetDir, "README.md"),
  renderSheetIndex(sheets),
  "utf8",
);

const imports = languages
  .map(
    (lang) =>
      `import ${binding(lang)}, {\n  context as ${binding(lang)}Context,\n  githubListTime as ${binding(lang)}GithubListTime,\n  nameHints as ${binding(lang)}NameHints,\n  patterns as ${binding(lang)}Patterns,\n  rows as ${binding(lang)}Rows,\n  titles as ${binding(lang)}Titles,\n  usageWindow as ${binding(lang)}UsageWindow,\n} from "./${lang}.js";`,
  )
  .join("\n");

writeFileSync(
  join(outDir, "index.ts"),
  `/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { ContextEntry } from "../context.js";
import type { ListTimeEntry } from "../github-list-time.js";
import type { NameHintEntry } from "../name-hints.js";
import type { PatternEntry } from "../patterns.js";
import type { RowEntry } from "../rows.js";
import type { TitleEntry } from "../titles.js";
import type { UsageWindowEntry } from "../usage-panel.js";
${imports}

export const DICTIONARIES = {
${languages
  .map((lang) => (binding(lang) === lang ? `  ${lang},` : `  ${property(lang)}: ${binding(lang)},`))
  .join("\n")}
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

/** Templates with numbers and names, per language (dict/<lang>/patterns.json). */
export const PATTERNS: Readonly<Record<DictionaryLocale, readonly PatternEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}Patterns,`).join("\n")}
};

/**
 * Hints that hold the name their place of bb shows, per language
 * (dict/<lang>/patterns.json, the entries with \`place\`).
 */
export const NAME_HINTS: Readonly<Record<DictionaryLocale, readonly NameHintEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}NameHints,`).join("\n")}
};

/**
 * The texts and hint frames of a usage window in the sidebar's usage
 * panel, per language (dict/<lang>/patterns.json, the entries with
 * \`"place": "usage-window"\`).
 */
export const USAGE_WINDOW: Readonly<Record<DictionaryLocale, readonly UsageWindowEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}UsageWindow,`).join("\n")}
};

/**
 * The short times of the column "Updated" in the GitHub plugin's list of
 * issues and pull requests, per language (dict/<lang>/patterns.json, the
 * entries with \`"place": "github-list-time"\`).
 */
export const GITHUB_LIST_TIME: Readonly<Record<DictionaryLocale, readonly ListTimeEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}GithubListTime,`).join("\n")}
};

/**
 * Translations that depend on where bb shows a label, per language
 * (dict/<lang>/context.json; empty without one).
 */
export const CONTEXT: Readonly<Record<DictionaryLocale, readonly ContextEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}Context,`).join("\n")}
};

/**
 * Window titles, each for the screen its path names, per language
 * (dict/<lang>/titles.json; empty without one).
 */
export const TITLES: Readonly<Record<DictionaryLocale, readonly TitleEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}Titles,`).join("\n")}
};

/**
 * Sentences bb builds from several text nodes, translated as one unit, per
 * language (dict/<lang>/rows.json; empty without one).
 */
export const ROWS: Readonly<Record<DictionaryLocale, readonly RowEntry[]>> = {
${languages.map((lang) => `  ${property(lang)}: ${binding(lang)}Rows,`).join("\n")}
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
${languages.map((lang) => `  ${property(lang)}: ${sizes[lang]},`).join("\n")}
};
`,
  "utf8",
);

/** 40 numbers to a line: the file stays readable in a diff. */
const indexLines = (index) => {
  const lines = [];
  for (let start = 0; start < index.length; start += 40) {
    lines.push(`      ${index.slice(start, start + 40).join(", ")},`);
  }
  return lines.join("\n");
};

writeFileSync(
  join(outDir, "sources.ts"),
  `/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 *
 * The file of dict/<lang>/ each shipped key comes from, for
 * \`bb i18n translate\`. \`index[i]\` is the position in \`files\` of the
 * i-th key of the language's dictionary, keys in UTF-16 code unit order (the
 * order the dictionary files list them in). Only the server imports this.
 */

import type { DictionaryLocale } from "./index.js";

export interface KeySources {
  readonly files: readonly string[];
  readonly index: readonly number[];
}

export const SOURCES: Readonly<Record<DictionaryLocale, KeySources>> = {
${languages
  .map(
    (lang) => `  ${property(lang)}: {
    files: [
${keySources[lang].files.map((file) => `      ${JSON.stringify(file)},`).join("\n")}
    ],
    index: [
${indexLines(keySources[lang].index)}
    ],
  },`,
  )
  .join("\n")}
};
`,
  "utf8",
);

// bb's strings, for the untranslated-strings collection (src/collection.ts):
// it stores a string only if it is one of bb's, or one of bb's templates.
// The snapshot as bb writes it, as long as a collected string may be,
// without the fragments dict/exclude.json keeps English everywhere (never
// missing). The strings of dict/source/not-ui.json stay: one collected has
// reached the window after all, which is worth knowing.
const snapshot = readFileSync(join(dictDir, "source", "bb-app.jsonl"), "utf8")
  .split("\n")
  .filter((line) => line.trim().length > 0)
  .map((line) => JSON.parse(line));
const byCodePoint = (left, right) => (left < right ? -1 : left > right ? 1 : 0);
const bbStrings = [
  ...new Set(
    snapshot
      .map((entry) => normalizeKey(entry.en))
      .filter(
        (en) => en.length > 0 && en.length <= MAX_STRING_LENGTH && !excluded.has(en),
      ),
  ),
].sort(byCodePoint);
// The labels bb's providers give a tool call while it runs ("Running
// command"): a tool's `presentation.label.pending`, built on bb's server or
// host. The approval card of a tool call shows it as its title when the
// provider gives no reason (src/approval-card.ts).
const TOOL_LABEL_SOURCE = /^plugin:[^/]+\/(?:host|server)$/;
/** The snapshot's strings used as a tool's `presentation.label.<state>` on bb's server or host. */
const toolLabelsAs = (state) =>
  [
    ...new Set(
      snapshot
        .filter(
          (entry) =>
            entry.as?.includes(state) === true &&
            entry.where?.some((where) => TOOL_LABEL_SOURCE.test(where)) === true,
        )
        .map((entry) => entry.en),
    ),
  ].sort(byCodePoint);
const toolLabels = toolLabelsAs("pending");
// And once it has run ("Ran command"): `presentation.label.completed`. A
// timeline row leads with either, then shows what the tool worked on as
// the provider wrote it (src/agent-words.ts).
const toolDoneLabels = toolLabelsAs("completed");

writeFileSync(
  join(outDir, "bb-strings.ts"),
  `/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 *
 * bb ${bbVersion}'s English strings as bb writes them
 * (dict/source/bb-app.jsonl, up to MAX_STRING_LENGTH), without the
 * fragments of dict/exclude.json: what the untranslated-strings collection
 * keeps as it is (src/collector.ts).
 */

export const BB_STRINGS: readonly string[] = [
${bbStrings.map((en) => `  ${JSON.stringify(en)},`).join("\n")}
];

/**
 * The labels bb's providers give a tool call while it runs ("Running
 * command"), exactly as bb writes them: the snapshot's strings used as a
 * tool's \`presentation.label.pending\` on bb's server or host.
 */
export const BB_TOOL_LABELS: readonly string[] = [
${toolLabels.map((en) => `  ${JSON.stringify(en)},`).join("\n")}
];

/**
 * The labels bb's providers give a tool call once it has run ("Ran
 * command"), exactly as bb writes them: the snapshot's strings used as a
 * tool's \`presentation.label.completed\` on bb's server or host.
 */
export const BB_TOOL_DONE_LABELS: readonly string[] = [
${toolDoneLabels.map((en) => `  ${JSON.stringify(en)},`).join("\n")}
];

/**
 * The fragments of sentences that dict/exclude.json keeps English in every
 * language, normalized like keys: no template reads one, as no exact entry
 * does (src/engine.ts, #478).
 */
export const EXCLUDED_FRAGMENTS: readonly string[] = [
${[...excluded].sort(byCodePoint).map((en) => `  ${JSON.stringify(en)},`).join("\n")}
];
`,
  "utf8",
);

// bb's label templates (dict/source/bb-templates.jsonl, #198): the ones that
// no language's template covers and dict/source/templates-excluded.json does
// not exclude, as a warning. A malformed exclusion list fails the build.
const bbTemplates = readJsonl(join(dictDir, "source", "bb-templates.jsonl"));
const templateExclusions = readExclusions(join(root, EXCLUSIONS_FILE));
// meta.json counts the templates of a snapshot that has them: the file
// must be there and whole, or the check would pass on nothing.
const templateCount = JSON.parse(readFileSync(join(dictDir, "source", "meta.json"), "utf8")).templates;
if (templateCount !== undefined && bbTemplates?.length !== templateCount) {
  throw new Error(
    `dict/source/bb-templates.jsonl: meta.json counts ${templateCount} templates of bb ${bbVersion}, ` +
      `the file has ${bbTemplates === null ? "none (it is missing)" : bbTemplates.length}; run npm run strings -- --write`,
  );
}
if (bbTemplates !== null) {
  const [summary, ...warnings] = templateReport(
    checkTemplates(bbTemplates, languageShapes(dictDir), templateExclusions),
    bbVersion,
  );
  console.log(summary);
  for (const line of warnings) console.warn(line);
}
