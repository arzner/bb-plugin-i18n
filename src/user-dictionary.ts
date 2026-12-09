/**
 * The user dictionary: the user's own translations, kept in the plugin setting
 * `userDictionary` as JSON keyed by language code:
 *
 *   { "ru": { "Settings": "Опции", "Worktree": "Worktree" }, "de": { … } }
 *
 * An entry wins over the shipped dictionary of its language. A value equal to
 * its key keeps that label English on purpose (the shipped dictionaries say
 * the same with an empty string; a JSON setting does not rely on one).
 *
 * The text is user input, so it is parsed defensively: any problem makes the
 * whole text inert (the shipped dictionaries apply as if it were empty) and is
 * reported in the settings section. Nothing here knows the language registry:
 * a code without a dictionary is valid and simply waits for one.
 *
 * Pure: no DOM, no React, so the server validates with the same rules.
 */

import { normalizeKey } from "./translate.js";

/** The longest text the setting takes, in UTF-16 code units. */
export const USER_DICTIONARY_MAX_LENGTH = 65_536;

/** A language code as the plugin writes them: `ru`, `de`, `zh-CN`. */
export const LOCALE_CODE = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

export type UserDictionaryProblem =
  /** `JSON.parse` failed; `detail` is the engine's own (English) message. */
  | { kind: "syntax"; detail: string }
  | { kind: "tooLong"; max: number }
  /** Not an object, or a language's value is not an object (`locale` set). */
  | { kind: "shape"; locale?: string }
  | { kind: "locale"; locale: string }
  /** An English text that is empty once whitespace is collapsed. */
  | { kind: "key"; locale: string }
  /** A translation that is not a string or is blank. */
  | { kind: "value"; locale: string; key: string }
  /** Two keys that differ only in whitespace. */
  | { kind: "duplicate"; locale: string; key: string };

export type Overrides = Readonly<Record<string, Readonly<Record<string, string>>>>;

export interface ParsedUserDictionary {
  /** Entries per language code; empty whenever `problems` is not. */
  readonly overrides: Overrides;
  readonly problems: readonly UserDictionaryProblem[];
}

const EMPTY: ParsedUserDictionary = { overrides: {}, problems: [] };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Parses the setting's text. Keys are normalized the way the translator
 * normalizes labels (trimmed, inner whitespace collapsed), values are trimmed.
 * Blank text is no dictionary at all, not an error.
 */
export function parseUserDictionary(text: string): ParsedUserDictionary {
  if (text.length > USER_DICTIONARY_MAX_LENGTH) {
    return { overrides: {}, problems: [{ kind: "tooLong", max: USER_DICTIONARY_MAX_LENGTH }] };
  }
  if (text.trim().length === 0) return EMPTY;

  let root: unknown;
  try {
    root = JSON.parse(text);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { overrides: {}, problems: [{ kind: "syntax", detail }] };
  }
  if (!isPlainObject(root)) return { overrides: {}, problems: [{ kind: "shape" }] };

  const problems: UserDictionaryProblem[] = [];
  // Maps and Object.fromEntries: a key "__proto__" stays an ordinary entry.
  const overrides = new Map<string, Readonly<Record<string, string>>>();

  for (const [locale, entries] of Object.entries(root)) {
    if (!LOCALE_CODE.test(locale)) {
      problems.push({ kind: "locale", locale });
      continue;
    }
    if (!isPlainObject(entries)) {
      problems.push({ kind: "shape", locale });
      continue;
    }
    const pairs = new Map<string, string>();
    for (const [rawKey, rawValue] of Object.entries(entries)) {
      const key = normalizeKey(rawKey);
      if (key.length === 0) {
        problems.push({ kind: "key", locale });
        continue;
      }
      if (typeof rawValue !== "string" || rawValue.trim().length === 0) {
        problems.push({ kind: "value", locale, key });
        continue;
      }
      if (pairs.has(key)) {
        problems.push({ kind: "duplicate", locale, key });
        continue;
      }
      pairs.set(key, rawValue.trim());
    }
    if (pairs.size > 0) overrides.set(locale, Object.fromEntries(pairs));
  }

  if (problems.length > 0) return { overrides: {}, problems };
  return { overrides: Object.fromEntries(overrides), problems: [] };
}

/**
 * A language's dictionary with the user's entries on top. Spread, not
 * `Object.assign`: a key "__proto__" is copied as an entry and never becomes
 * the prototype.
 */
export function withOverrides(
  dictionary: Readonly<Record<string, string>>,
  entries: Readonly<Record<string, string>> | undefined,
): Readonly<Record<string, string>> {
  if (entries === undefined) return dictionary;
  return { ...dictionary, ...entries };
}

/** The user's entries for one language, if any. */
export function overridesFor(
  overrides: Overrides,
  locale: string,
): Readonly<Record<string, string>> | undefined {
  return Object.prototype.hasOwnProperty.call(overrides, locale) ? overrides[locale] : undefined;
}
