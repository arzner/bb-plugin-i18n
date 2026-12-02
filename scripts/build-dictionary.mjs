#!/usr/bin/env node
/**
 * Builds one dictionary module per language from dict/<lang>/.
 *
 * Layout of a language directory:
 *
 *   dict/<lang>/src/*.json   batches of strings extracted from bb sources
 *   dict/<lang>/core.json    hand-checked values; they override the batches
 *   dict/<lang>/GLOSSARY.md  fixed terminology for that language
 *
 * Every entry is `{ "en": "<English UI string>", "<lang>": "<translation>" }`.
 * An empty translation means "keep English on purpose" and is not emitted.
 *
 * dict/exclude.json is shared by all languages: it lists English fragments of
 * sentences that bb splits with a link or inline code. Translating such a piece
 * on its own gives a half-English sentence, so it stays English everywhere.
 *
 * Output: src/dictionaries/<lang>.ts and src/dictionaries/index.ts.
 * Run with `npm run dict`. The output is committed, because a Git install of
 * the plugin only runs `bb plugin build`.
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
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dictDir = join(root, "dict");
const outDir = join(root, "src", "dictionaries");

/** A language directory name is a lowercase BCP 47 primary subtag. */
const LANG = /^[a-z]{2,3}$/;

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

const sizes = {};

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

  const merged = new Map();
  let skippedEmpty = 0;
  let skippedIdentical = 0;
  let skippedExcluded = 0;

  for (const source of [...sources, core]) {
    for (const { en, text } of readEntries(source, lang)) {
      if (en.length === 0) continue;
      if (text.length === 0) {
        skippedEmpty += 1;
        continue;
      }
      if (text === en) {
        skippedIdentical += 1;
        continue;
      }
      if (excluded.has(en)) {
        skippedExcluded += 1;
        continue;
      }
      merged.set(en, text);
    }
  }

  const keys = [...merged.keys()].sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  );
  const body = keys
    .map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(merged.get(key))},`)
    .join("\n");

  writeFileSync(
    join(outDir, `${lang}.ts`),
    `/**
 * GENERATED FILE, do not edit by hand.
 * Source: dict/${lang}/src/*.json + dict/${lang}/core.json, build: npm run dict
 */

const dictionary: Readonly<Record<string, string>> = {
${body}
};

export default dictionary;
`,
    "utf8",
  );

  sizes[lang] = keys.length;
  console.log(
    `${lang}: ${keys.length} strings from ${sources.length + 1} files ` +
      `(no translation: ${skippedEmpty}, same as English: ${skippedIdentical}, ` +
      `excluded fragments: ${skippedExcluded})`,
  );
}

const imports = languages
  .map((lang) => `import ${lang} from "./${lang}.js";`)
  .join("\n");

writeFileSync(
  join(outDir, "index.ts"),
  `/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

${imports}

export const DICTIONARIES = {
${languages.map((lang) => `  ${lang},`).join("\n")}
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
${languages.map((lang) => `  ${lang}: ${sizes[lang]},`).join("\n")}
};
`,
  "utf8",
);
