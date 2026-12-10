/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { PatternEntry } from "../patterns.js";
import de, { patterns as dePatterns } from "./de.js";
import es, { patterns as esPatterns } from "./es.js";
import ja, { patterns as jaPatterns } from "./ja.js";
import ptBR, { patterns as ptBRPatterns } from "./pt-BR.js";
import ru, { patterns as ruPatterns } from "./ru.js";
import uk, { patterns as ukPatterns } from "./uk.js";
import zhCN, { patterns as zhCNPatterns } from "./zh-CN.js";

export const DICTIONARIES = {
  de,
  es,
  ja,
  "pt-BR": ptBR,
  ru,
  uk,
  "zh-CN": zhCN,
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

/** Templates with numbers and names, per language (dict/<lang>/patterns.json). */
export const PATTERNS: Readonly<Record<DictionaryLocale, readonly PatternEntry[]>> = {
  de: dePatterns,
  es: esPatterns,
  ja: jaPatterns,
  "pt-BR": ptBRPatterns,
  ru: ruPatterns,
  uk: ukPatterns,
  "zh-CN": zhCNPatterns,
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5529,
  es: 3840,
  ja: 3881,
  "pt-BR": 3833,
  ru: 5656,
  uk: 3878,
  "zh-CN": 5587,
};
