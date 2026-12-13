/**
 * What the translator of a language is built from: the shipped dictionary,
 * the plugin's own strings that bb renders, the user's entries on top, the
 * compiled templates, the sidebar hints, the context entries, the row
 * entries and the window title entries. Shared by the frontend (runtime.ts) and the server's
 * `bb i18n translate`, so both see one engine. Pure: no DOM.
 */

import { compileApprovalLabels, type ApprovalLabels } from "./approval-card.js";
import { compileContext, type ContextRules } from "./context.js";
import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import {
  CONTEXT,
  DICTIONARIES,
  PATTERNS,
  ROWS,
  SIDEBAR_HINTS,
  TITLES,
  type DictionaryLocale,
} from "./dictionaries/index.js";
import { messagesFor, SECTION_TITLE, sectionTitle } from "./messages.js";
import { compilePatterns, type PatternMatcher } from "./patterns.js";
import { pluginIdOfPath, type PluginNameRules } from "./plugin-names.js";
import { compileRows, type RowRules } from "./rows.js";
import { buildSettingsSearchIndex, type SettingsSearchIndex } from "./settings-search.js";
import { compileSidebarHints, type SidebarHintRules } from "./sidebar-hints.js";
import { compileTitles, TITLE_PATTERN_OPTIONS, type TitleLabels, type TitleRules } from "./titles.js";
import { normalizeKey } from "./translate.js";
import { withOverrides } from "./user-dictionary.js";

/** Whether `code` has a dictionary (the language registry: dict/<code>/). */
export function hasDictionary(code: string): code is DictionaryLocale {
  return Object.prototype.hasOwnProperty.call(DICTIONARIES, code);
}

/** Every language with a dictionary, in code order. */
export const REGISTRY: readonly DictionaryLocale[] = (
  Object.keys(DICTIONARIES) as DictionaryLocale[]
).sort();

/**
 * The plugin's own strings that bb renders (the settings section title, bb's
 * form fields of the plugin's settings on its details page). They come from
 * the message catalog rather than from the bb dictionaries and win over them.
 */
export function pluginEntries(locale: DictionaryLocale): Readonly<Record<string, string>> {
  const en = messagesFor(null);
  const t = messagesFor(locale);
  return {
    [SECTION_TITLE]: sectionTitle(locale),
    [en.ownLabel]: t.ownLabel,
    [en.ownSettingDescription]: t.ownSettingDescription,
    [en.collectLabel]: t.collectLabel,
    [en.collectSettingDescription]: t.collectSettingDescription,
  };
}

let strings: ReadonlySet<string> | null = null;

/** bb's English strings as bb writes them: the snapshot. */
export function bbStrings(): ReadonlySet<string> {
  strings ??= new Set(BB_STRINGS);
  return strings;
}

const compiledPatterns = new Map<DictionaryLocale, PatternMatcher>();

/**
 * A language's templates, compiled on first use and kept for later calls.
 * bb's strings tell a template that starts with a `{label}` a bb label from
 * a person's name (patterns.ts).
 */
export function patternsFor(locale: DictionaryLocale): PatternMatcher {
  let matcher = compiledPatterns.get(locale);
  if (matcher === undefined) {
    matcher = compilePatterns(locale, PATTERNS[locale], { labels: bbStrings() });
    compiledPatterns.set(locale, matcher);
  }
  return matcher;
}

const compiledApprovalLabels = new Map<DictionaryLocale, ApprovalLabels>();

/**
 * The translations of the approval card's detail labels ("Item: {name}",
 * "Action: {name}") from a language's templates, read on first use and
 * kept (approval-card.ts).
 */
export function approvalLabelsFor(locale: DictionaryLocale): ApprovalLabels {
  let labels = compiledApprovalLabels.get(locale);
  if (labels === undefined) {
    labels = compileApprovalLabels(PATTERNS[locale]);
    compiledApprovalLabels.set(locale, labels);
  }
  return labels;
}

const compiledSidebarHints = new Map<DictionaryLocale, SidebarHintRules | null>();

/**
 * A language's sidebar hints (the entries of dict/<lang>/patterns.json with
 * `sidebarRow`), compiled on first use: templates that hold only in one row
 * of the sidebar, around the row's own name (sidebar-hints.ts). `null` when
 * the language has none. The user's entries do not change them: the row
 * link's label holds a thread's title, and in a group's header the guard of
 * the translator gives an exact entry no say over a label with the group's
 * name (translator.ts `translateAttributes`).
 */
export function sidebarHintsFor(locale: DictionaryLocale): SidebarHintRules | null {
  if (!compiledSidebarHints.has(locale)) {
    compiledSidebarHints.set(locale, compileSidebarHints(SIDEBAR_HINTS[locale]));
  }
  return compiledSidebarHints.get(locale) ?? null;
}

/**
 * The bundled dictionary plus the plugin's own strings, with the user's
 * entries for `locale` (if any) on top.
 */
export function dictionaryFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): Readonly<Record<string, string>> {
  return withOverrides({ ...DICTIONARIES[locale], ...pluginEntries(locale) }, overrides);
}

/**
 * A language's context entries (dict/<lang>/context.json), without those
 * whose key the user's entries for `locale` (if any) translate: a user entry
 * applies everywhere, like it wins over the shipped exact key. `null` when
 * none is left, so the translator takes no extra step.
 */
export function contextFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): ContextRules | null {
  return compileContext(CONTEXT[locale], overrides);
}

const compiledRows = new Map<DictionaryLocale, RowRules | null>();

/**
 * A language's row entries (dict/<lang>/rows.json), compiled. Without the
 * user's entries they are compiled once and kept; an entry with a piece the
 * user's entries for `locale` translate is left out, so the user's word wins
 * there. `null` when none is left, so the translator takes no extra step.
 */
export function rowsFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): RowRules | null {
  if (overrides !== undefined && Object.keys(overrides).length > 0) {
    return compileRows(locale, ROWS[locale], { overridden: overrides });
  }
  if (!compiledRows.has(locale)) compiledRows.set(locale, compileRows(locale, ROWS[locale]));
  return compiledRows.get(locale) ?? null;
}

/**
 * The reverse index of the settings search (settings-search.ts) for
 * `locale`: every translation the translator can show, the context entries'
 * included, with the user's entries for `locale` (if any) on top. A context
 * entry whose key the user translates is left out, as in `contextFor`.
 * Built on every call; the caller keeps it for as long as the dictionary
 * stays the same.
 */
export function settingsSearchIndexFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): SettingsSearchIndex {
  const entries: (readonly [string, string])[] = Object.entries(dictionaryFor(locale, overrides));
  for (const entry of CONTEXT[locale]) {
    if (overrides !== undefined && Object.prototype.hasOwnProperty.call(overrides, entry.en)) continue;
    entries.push([entry.en, entry.text]);
  }
  return buildSettingsSearchIndex(locale, entries);
}

/**
 * What a `{label}` of a window title is (titles.ts): one of bb's labels as
 * the page translates it, an exact key of `dictionary` (built on first
 * use). On a plugin's page (`/plugins/<id>`, `/settings/plugins/<id>`),
 * the name of the third-party plugin of that id (`pluginNames`) is no
 * label: the page keeps it English there (#49), and so does the title.
 * The user's entries win over a discovered name, as on the page
 * (`compilePluginNames` leaves their keys out).
 */
export function titleLabels(
  dictionary: () => Readonly<Record<string, string>>,
  pluginNames: PluginNameRules | null = null,
): TitleLabels {
  return (label, where) => {
    const key = normalizeKey(label);
    const entries = dictionary();
    if (!Object.prototype.hasOwnProperty.call(entries, key)) return null;
    const plugin = pluginNames?.get(key);
    if (plugin !== undefined) {
      const here = pluginIdOfPath(where.pathname);
      if (here !== null && plugin.ids.has(here)) return null;
    }
    return entries[key]!;
  };
}

/**
 * A language's window title entries (dict/<lang>/titles.json), with the
 * user's entries for `locale` (if any) on top of exact titles and in the
 * labels of a `{label}` (`titleLabels`, with the discovered third-party
 * plugin names). `null` when the language has none: the window title
 * stays English.
 */
export function titlesFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
  pluginNames?: PluginNameRules | null,
): TitleRules | null {
  let dictionary: Readonly<Record<string, string>> | null = null;
  return compileTitles(
    TITLES[locale],
    (entry) => compilePatterns(locale, [entry], TITLE_PATTERN_OPTIONS),
    overrides,
    titleLabels(() => (dictionary ??= dictionaryFor(locale, overrides)), pluginNames ?? null),
  );
}
