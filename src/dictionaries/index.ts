/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { ContextEntry } from "../context.js";
import type { PatternEntry } from "../patterns.js";
import type { RowEntry } from "../rows.js";
import type { SidebarHintEntry } from "../sidebar-hints.js";
import type { TitleEntry } from "../titles.js";
import de, {
  context as deContext,
  patterns as dePatterns,
  rows as deRows,
  sidebarHints as deSidebarHints,
  titles as deTitles,
} from "./de.js";
import es, {
  context as esContext,
  patterns as esPatterns,
  rows as esRows,
  sidebarHints as esSidebarHints,
  titles as esTitles,
} from "./es.js";
import ja, {
  context as jaContext,
  patterns as jaPatterns,
  rows as jaRows,
  sidebarHints as jaSidebarHints,
  titles as jaTitles,
} from "./ja.js";
import ko, {
  context as koContext,
  patterns as koPatterns,
  rows as koRows,
  sidebarHints as koSidebarHints,
  titles as koTitles,
} from "./ko.js";
import ptBR, {
  context as ptBRContext,
  patterns as ptBRPatterns,
  rows as ptBRRows,
  sidebarHints as ptBRSidebarHints,
  titles as ptBRTitles,
} from "./pt-BR.js";
import ru, {
  context as ruContext,
  patterns as ruPatterns,
  rows as ruRows,
  sidebarHints as ruSidebarHints,
  titles as ruTitles,
} from "./ru.js";
import uk, {
  context as ukContext,
  patterns as ukPatterns,
  rows as ukRows,
  sidebarHints as ukSidebarHints,
  titles as ukTitles,
} from "./uk.js";
import zhCN, {
  context as zhCNContext,
  patterns as zhCNPatterns,
  rows as zhCNRows,
  sidebarHints as zhCNSidebarHints,
  titles as zhCNTitles,
} from "./zh-CN.js";
import zhTW, {
  context as zhTWContext,
  patterns as zhTWPatterns,
  rows as zhTWRows,
  sidebarHints as zhTWSidebarHints,
  titles as zhTWTitles,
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
 * Hints of a sidebar row that hold the row's name, per language
 * (dict/<lang>/patterns.json, the entries with `sidebarRow`).
 */
export const SIDEBAR_HINTS: Readonly<Record<DictionaryLocale, readonly SidebarHintEntry[]>> = {
  de: deSidebarHints,
  es: esSidebarHints,
  ja: jaSidebarHints,
  ko: koSidebarHints,
  "pt-BR": ptBRSidebarHints,
  ru: ruSidebarHints,
  uk: ukSidebarHints,
  "zh-CN": zhCNSidebarHints,
  "zh-TW": zhTWSidebarHints,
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

/**
 * Window titles, each for the screen its path names, per language
 * (dict/<lang>/titles.json; empty without one).
 */
export const TITLES: Readonly<Record<DictionaryLocale, readonly TitleEntry[]>> = {
  de: deTitles,
  es: esTitles,
  ja: jaTitles,
  ko: koTitles,
  "pt-BR": ptBRTitles,
  ru: ruTitles,
  uk: ukTitles,
  "zh-CN": zhCNTitles,
  "zh-TW": zhTWTitles,
};

/**
 * Sentences bb builds from several text nodes, translated as one unit, per
 * language (dict/<lang>/rows.json; empty without one).
 */
export const ROWS: Readonly<Record<DictionaryLocale, readonly RowEntry[]>> = {
  de: deRows,
  es: esRows,
  ja: jaRows,
  ko: koRows,
  "pt-BR": ptBRRows,
  ru: ruRows,
  uk: ukRows,
  "zh-CN": zhCNRows,
  "zh-TW": zhTWRows,
};

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5952,
  es: 4308,
  ja: 4794,
  ko: 4351,
  "pt-BR": 4302,
  ru: 6086,
  uk: 4350,
  "zh-CN": 6017,
  "zh-TW": 4351,
};
