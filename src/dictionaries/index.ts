/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { PatternEntry } from "../patterns.js";
import de, { patterns as dePatterns } from "./de.js";
import ru, { patterns as ruPatterns } from "./ru.js";

export const DICTIONARIES = {
  de,
  ru,
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

/** Templates with numbers and names, per language (dict/<lang>/patterns.json). */
export const PATTERNS: Readonly<Record<DictionaryLocale, readonly PatternEntry[]>> = {
  de: dePatterns,
  ru: ruPatterns,
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5329,
  ru: 5456,
};
