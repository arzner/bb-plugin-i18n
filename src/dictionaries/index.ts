/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { ContextEntry } from "../context.js";
import type { PatternEntry } from "../patterns.js";
import de, {
  context as deContext,
  patterns as dePatterns,
} from "./de.js";
import es, {
  context as esContext,
  patterns as esPatterns,
} from "./es.js";
import ja, {
  context as jaContext,
  patterns as jaPatterns,
} from "./ja.js";
import ko, {
  context as koContext,
  patterns as koPatterns,
} from "./ko.js";
import ptBR, {
  context as ptBRContext,
  patterns as ptBRPatterns,
} from "./pt-BR.js";
import ru, {
  context as ruContext,
  patterns as ruPatterns,
} from "./ru.js";
import uk, {
  context as ukContext,
  patterns as ukPatterns,
} from "./uk.js";
import zhCN, {
  context as zhCNContext,
  patterns as zhCNPatterns,
} from "./zh-CN.js";
import zhTW, {
  context as zhTWContext,
  patterns as zhTWPatterns,
} from "./zh-TW.js";

export const DICTIONARIES = {
  de,
  es,
  ja,
  ko,
  "pt-BR": ptBR,
  ru,
  uk,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

/** Templates with numbers and names, per language (dict/<lang>/patterns.json). */
export const PATTERNS: Readonly<Record<DictionaryLocale, readonly PatternEntry[]>> = {
  de: dePatterns,
  es: esPatterns,
  ja: jaPatterns,
  ko: koPatterns,
  "pt-BR": ptBRPatterns,
  ru: ruPatterns,
  uk: ukPatterns,
  "zh-CN": zhCNPatterns,
  "zh-TW": zhTWPatterns,
};

/**
 * Translations that depend on where bb shows a label, per language
 * (dict/<lang>/context.json; empty without one).
 */
export const CONTEXT: Readonly<Record<DictionaryLocale, readonly ContextEntry[]>> = {
  de: deContext,
  es: esContext,
  ja: jaContext,
  ko: koContext,
  "pt-BR": ptBRContext,
  ru: ruContext,
  uk: ukContext,
  "zh-CN": zhCNContext,
  "zh-TW": zhTWContext,
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5531,
  es: 3842,
  ja: 3883,
  ko: 3882,
  "pt-BR": 3834,
  ru: 5658,
  uk: 3880,
  "zh-CN": 5589,
  "zh-TW": 3882,
};
