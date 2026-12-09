/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { PatternEntry } from "../patterns.js";
import de, { patterns as dePatterns } from "./de.js";
import ja, { patterns as jaPatterns } from "./ja.js";
import ru, { patterns as ruPatterns } from "./ru.js";
import uk, { patterns as ukPatterns } from "./uk.js";
import zhCN, { patterns as zhCNPatterns } from "./zh-CN.js";

export const DICTIONARIES = {
  de,
  ja,
  ru,
  uk,
  "zh-CN": zhCN,
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

/** Templates with numbers and names, per language (dict/<lang>/patterns.json). */
export const PATTERNS: Readonly<Record<DictionaryLocale, readonly PatternEntry[]>> = {
  de: dePatterns,
  ja: jaPatterns,
  ru: ruPatterns,
  uk: ukPatterns,
  "zh-CN": zhCNPatterns,
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5527,
  ja: 3879,
  ru: 5654,
  uk: 3877,
  "zh-CN": 5585,
};
