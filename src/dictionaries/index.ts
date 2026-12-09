/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { PatternEntry } from "../patterns.js";
import de, { patterns as dePatterns } from "./de.js";
import ru, { patterns as ruPatterns } from "./ru.js";
import zhCN, { patterns as zhCNPatterns } from "./zh-CN.js";

export const DICTIONARIES = {
  de,
  ru,
  "zh-CN": zhCN,
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

/** Templates with numbers and names, per language (dict/<lang>/patterns.json). */
export const PATTERNS: Readonly<Record<DictionaryLocale, readonly PatternEntry[]>> = {
  de: dePatterns,
  ru: ruPatterns,
  "zh-CN": zhCNPatterns,
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5524,
  ru: 5651,
  "zh-CN": 5583,
};
