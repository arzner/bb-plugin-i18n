/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import type { ContextEntry } from "../context.js";
import type { ListTimeEntry } from "../github-list-time.js";
import type { NameHintEntry } from "../name-hints.js";
import type { PatternEntry } from "../patterns.js";
import type { RowEntry } from "../rows.js";
import type { TitleEntry } from "../titles.js";
import type { UsageWindowEntry } from "../usage-panel.js";
import de, {
  context as deContext,
  githubListTime as deGithubListTime,
  nameHints as deNameHints,
  patterns as dePatterns,
  rows as deRows,
  titles as deTitles,
  usageWindow as deUsageWindow,
} from "./de.js";
import es, {
  context as esContext,
  githubListTime as esGithubListTime,
  nameHints as esNameHints,
  patterns as esPatterns,
  rows as esRows,
  titles as esTitles,
  usageWindow as esUsageWindow,
} from "./es.js";
import ja, {
  context as jaContext,
  githubListTime as jaGithubListTime,
  nameHints as jaNameHints,
  patterns as jaPatterns,
  rows as jaRows,
  titles as jaTitles,
  usageWindow as jaUsageWindow,
} from "./ja.js";
import ko, {
  context as koContext,
  githubListTime as koGithubListTime,
  nameHints as koNameHints,
  patterns as koPatterns,
  rows as koRows,
  titles as koTitles,
  usageWindow as koUsageWindow,
} from "./ko.js";
import ptBR, {
  context as ptBRContext,
  githubListTime as ptBRGithubListTime,
  nameHints as ptBRNameHints,
  patterns as ptBRPatterns,
  rows as ptBRRows,
  titles as ptBRTitles,
  usageWindow as ptBRUsageWindow,
} from "./pt-BR.js";
import ru, {
  context as ruContext,
  githubListTime as ruGithubListTime,
  nameHints as ruNameHints,
  patterns as ruPatterns,
  rows as ruRows,
  titles as ruTitles,
  usageWindow as ruUsageWindow,
} from "./ru.js";
import uk, {
  context as ukContext,
  githubListTime as ukGithubListTime,
  nameHints as ukNameHints,
  patterns as ukPatterns,
  rows as ukRows,
  titles as ukTitles,
  usageWindow as ukUsageWindow,
} from "./uk.js";
import zhCN, {
  context as zhCNContext,
  githubListTime as zhCNGithubListTime,
  nameHints as zhCNNameHints,
  patterns as zhCNPatterns,
  rows as zhCNRows,
  titles as zhCNTitles,
  usageWindow as zhCNUsageWindow,
} from "./zh-CN.js";
import zhTW, {
  context as zhTWContext,
  githubListTime as zhTWGithubListTime,
  nameHints as zhTWNameHints,
  patterns as zhTWPatterns,
  rows as zhTWRows,
  titles as zhTWTitles,
  usageWindow as zhTWUsageWindow,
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
 * Hints that hold the name their place of bb shows, per language
 * (dict/<lang>/patterns.json, the entries with `place`).
 */
export const NAME_HINTS: Readonly<Record<DictionaryLocale, readonly NameHintEntry[]>> = {
  de: deNameHints,
  es: esNameHints,
  ja: jaNameHints,
  ko: koNameHints,
  "pt-BR": ptBRNameHints,
  ru: ruNameHints,
  uk: ukNameHints,
  "zh-CN": zhCNNameHints,
  "zh-TW": zhTWNameHints,
};

/**
 * The texts and hint frames of a usage window in the sidebar's usage
 * panel, per language (dict/<lang>/patterns.json, the entries with
 * `"place": "usage-window"`).
 */
export const USAGE_WINDOW: Readonly<Record<DictionaryLocale, readonly UsageWindowEntry[]>> = {
  de: deUsageWindow,
  es: esUsageWindow,
  ja: jaUsageWindow,
  ko: koUsageWindow,
  "pt-BR": ptBRUsageWindow,
  ru: ruUsageWindow,
  uk: ukUsageWindow,
  "zh-CN": zhCNUsageWindow,
  "zh-TW": zhTWUsageWindow,
};

/**
 * The short times of the column "Updated" in the GitHub plugin's list of
 * issues and pull requests, per language (dict/<lang>/patterns.json, the
 * entries with `"place": "github-list-time"`).
 */
export const GITHUB_LIST_TIME: Readonly<Record<DictionaryLocale, readonly ListTimeEntry[]>> = {
  de: deGithubListTime,
  es: esGithubListTime,
  ja: jaGithubListTime,
  ko: koGithubListTime,
  "pt-BR": ptBRGithubListTime,
  ru: ruGithubListTime,
  uk: ukGithubListTime,
  "zh-CN": zhCNGithubListTime,
  "zh-TW": zhTWGithubListTime,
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
  de: 6054,
  es: 4769,
  ja: 4882,
  ko: 4821,
  "pt-BR": 4769,
  ru: 6162,
  uk: 4813,
  "zh-CN": 6094,
  "zh-TW": 4821,
};
