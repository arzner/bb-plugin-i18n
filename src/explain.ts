/**
 * What the engine does with one exact string, and why: the backend of
 * `bb i18n translate`. It runs the frontend's own lookup (`resolveValue` on
 * the dictionary and templates the translator gets) and then names the
 * source of the entry that matched. Server only: it carries the key → file
 * map of every language.
 */

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { SOURCES } from "./dictionaries/sources.js";
import { dictionaryFor, hasDictionary, patternsFor, pluginEntries, REGISTRY } from "./engine.js";
import { resolveValue } from "./translate.js";

/**
 * Where a translation came from: the user dictionary, the plugin's own
 * strings, `dict/<lang>/core.json`, a batch in `dict/<lang>/src/`, or a
 * template in `dict/<lang>/patterns.json`.
 */
export type TranslationSource = "user" | "plugin" | "core" | "src" | "template";

export interface Explanation {
  readonly locale: string;
  readonly text: string;
  /** What bb shows instead of `text`; `null` when the text stays as it is. */
  readonly translation: string | null;
  /** Where the matching entry lives; `null` when there is no entry. */
  readonly source: TranslationSource | null;
  /**
   * The dictionary key that matched. It differs from the text when the text
   * has a trailing mark the key lacks ("Settings:" matches "Settings").
   */
  readonly key?: string;
  /** The template's English as written in patterns.json. */
  readonly template?: string;
  /** The file of the entry, relative to the repository. */
  readonly file?: string;
  /** The entry keeps the label English on purpose (value equals key). */
  readonly keptEnglish: boolean;
  /** Why nothing was looked up. */
  readonly reason?: "no-dictionary" | "blank" | "too-long";
}

const fileMaps = new Map<DictionaryLocale, ReadonlyMap<string, string>>();

/** UTF-16 code unit order, the order the build writes keys in. */
const byCodeUnits = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;

/** The `dict/<lang>/` file of every shipped key of `locale`. */
function fileMap(locale: DictionaryLocale): ReadonlyMap<string, string> {
  let map = fileMaps.get(locale);
  if (map === undefined) {
    const { files, index } = SOURCES[locale];
    const keys = Object.keys(DICTIONARIES[locale]).sort(byCodeUnits);
    const built = new Map<string, string>();
    // A mismatch means sources.ts is stale: name no file rather than a wrong one.
    if (keys.length === index.length) {
      keys.forEach((key, position) => {
        const file = files[index[position]!];
        if (file !== undefined) built.set(key, file);
      });
    }
    map = built;
    fileMaps.set(locale, map);
  }
  return map;
}

/** The `dict/<lang>/` file a shipped key comes from, relative to `dict/<lang>/`. */
export function shippedFile(locale: DictionaryLocale, key: string): string | undefined {
  return fileMap(locale).get(key);
}

const has = (entries: Readonly<Record<string, string>> | undefined, key: string): boolean =>
  entries !== undefined && Object.prototype.hasOwnProperty.call(entries, key);

/**
 * Explains what the translator of `locale` does with `text`, with the user's
 * entries for that language (`overrides`) on top, as the frontend applies
 * them. A language without a dictionary is "no entry", not an error.
 */
export function explain(
  locale: string,
  text: string,
  overrides?: Readonly<Record<string, string>>,
): Explanation {
  if (!hasDictionary(locale)) {
    return { locale, text, translation: null, source: null, keptEnglish: false, reason: "no-dictionary" };
  }
  const resolution = resolveValue(dictionaryFor(locale, overrides), text, patternsFor(locale));
  const base = { locale, text, translation: resolution.output };

  if (resolution.skipped !== undefined) {
    return { ...base, source: null, keptEnglish: false, reason: resolution.skipped };
  }
  if (resolution.via === undefined) return { ...base, source: null, keptEnglish: false };

  // An entry that maps a label to itself (or to nothing) keeps it English.
  const keptEnglish = resolution.output === null;

  if (resolution.via === "template") {
    return {
      ...base,
      source: "template",
      ...(resolution.template === undefined ? {} : { template: resolution.template }),
      file: `dict/${locale}/patterns.json`,
      keptEnglish,
    };
  }

  const key = resolution.entry!;
  if (has(overrides, key)) return { ...base, source: "user", key, keptEnglish };
  if (has(pluginEntries(locale), key)) {
    return { ...base, source: "plugin", key, file: "src/messages.ts", keptEnglish };
  }
  const file = shippedFile(locale, key);
  return {
    ...base,
    source: file === "core.json" ? "core" : "src",
    key,
    ...(file === undefined ? {} : { file: `dict/${locale}/${file}` }),
    keptEnglish,
  };
}

export interface FormatOptions {
  /** The locale is the active one, not one passed with `--locale`. */
  readonly active: boolean;
  /** The user dictionary has problems, so the frontend ignores all of it. */
  readonly userDictionaryIgnored: boolean;
}

const REGISTRY_LIST = REGISTRY.join(", ");

const REASONS: Readonly<Record<NonNullable<Explanation["reason"]>, (locale: string) => string>> = {
  "no-dictionary": (locale) =>
    locale === "en"
      ? "no entry: bb is shown in English"
      : `no entry: there is no dictionary for "${locale}" (languages: ${REGISTRY_LIST})`,
  blank: () => "no entry: the text is blank",
  "too-long": () => "no entry: the text is longer than any dictionary key",
};

function describeSource(explanation: Explanation): string {
  const where = explanation.file === undefined ? "" : ` (${explanation.file})`;
  const key = explanation.key === undefined ? "" : `, key ${JSON.stringify(explanation.key)}`;
  switch (explanation.source) {
    case "user":
      return `user dictionary${key} (setting userDictionary)`;
    case "plugin":
      return `the plugin's own strings${key}${where}`;
    case "template":
      return `template ${JSON.stringify(explanation.template ?? "")}${where}`;
    case "core":
    case "src":
      return `${explanation.source}${key}${where}`;
    default:
      return "none";
  }
}

/** The human-readable answer of `bb i18n translate`, one fact per line. */
export function formatExplanation(explanation: Explanation, options: FormatOptions): string {
  const lines = [
    `text:        ${explanation.text}`,
    `locale:      ${explanation.locale}${options.active ? " (active)" : ""}`,
  ];
  if (explanation.reason !== undefined) {
    lines.push(`translation: ${REASONS[explanation.reason](explanation.locale)}`);
  } else if (explanation.source === null) {
    lines.push("translation: no entry, bb shows the text unchanged");
  } else if (explanation.keptEnglish) {
    lines.push("translation: none, the entry keeps it English (value equals key)");
  } else {
    lines.push(`translation: ${explanation.translation ?? ""}`);
  }
  if (explanation.reason === undefined) lines.push(`source:      ${describeSource(explanation)}`);
  if (options.userDictionaryIgnored) {
    lines.push("note:        the user dictionary has problems and is ignored; see Settings > Language");
  }
  return `${lines.join("\n")}\n`;
}
