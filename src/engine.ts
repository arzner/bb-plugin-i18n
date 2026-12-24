/**
 * What the translator of a language is built from: the shipped dictionary,
 * the plugin's own strings that bb renders, the user's entries on top, the
 * compiled templates, the name hints, the context entries, the row
 * entries, the window title entries, the usage panel's entries and the
 * short times of the GitHub plugin's list. Shared by the frontend (runtime.ts) and the server's
 * `bb i18n translate`, so both see one engine. Pure: no DOM.
 */

import { compileApprovalLabels, type ApprovalLabels } from "./approval-card.js";
import { compileContext, type ContextRules } from "./context.js";
import { BB_STRINGS, EXCLUDED_FRAGMENTS } from "./dictionaries/bb-strings.js";
import {
  CONTEXT,
  DICTIONARIES,
  GITHUB_LIST_TIME,
  PATTERNS,
  ROWS,
  NAME_HINTS,
  TITLES,
  USAGE_WINDOW,
  type DictionaryLocale,
} from "./dictionaries/index.js";
import { messagesFor, SECTION_TITLE, sectionTitle } from "./messages.js";
import { compileNameHints, type NameHintRules } from "./name-hints.js";
import { compilePatterns, type PatternMatcher } from "./patterns.js";
import { pluginIdOfPath, type PluginNameRules } from "./plugin-names.js";
import { compileRows, type RowRules } from "./rows.js";
import { buildSettingsSearchIndex, type SettingsSearchIndex } from "./settings-search.js";
import { compileTitles, TITLE_PATTERN_OPTIONS, type TitleLabels, type TitleRules } from "./titles.js";
import { normalizeKey, resolveValue } from "./translate.js";
import {
  compileUsagePanel,
  USAGE_LEFT_TEXTS,
  USAGE_NAME_TEXTS,
  USAGE_RESET_NAMES,
  USAGE_RESET_TEMPLATES,
  USAGE_TEXT_PATTERN_OPTIONS,
  USAGE_USED_TEMPLATE,
  USAGE_WINDOW_NAMES,
  USAGE_WINDOW_TEMPLATES,
  type UsagePanelRules,
  type UsageText,
} from "./usage-panel.js";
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

let fragments: ReadonlySet<string> | null = null;

/** The fragments of sentences dict/exclude.json keeps English in every language, normalized like keys. */
export function excludedFragments(): ReadonlySet<string> {
  fragments ??= new Set(EXCLUDED_FRAGMENTS);
  return fragments;
}

const compiledPatterns = new Map<DictionaryLocale, PatternMatcher>();

/**
 * A language's templates, compiled on first use and kept for later calls.
 * bb's strings tell a template that starts with a `{label}` a bb label from
 * a person's name (patterns.ts); a fragment of dict/exclude.json is read
 * by none, as by no exact entry (#478).
 */
export function patternsFor(locale: DictionaryLocale): PatternMatcher {
  let matcher = compiledPatterns.get(locale);
  if (matcher === undefined) {
    matcher = compilePatterns(locale, PATTERNS[locale], {
      labels: bbStrings(),
      workSummaries: true,
      excluded: excludedFragments(),
    });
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

const compiledNameHints = new Map<DictionaryLocale, NameHintRules | null>();

/**
 * A language's name hints (the entries of dict/<lang>/patterns.json with
 * `place`), compiled on first use: templates that hold only in one place of
 * bb, around the name the place shows (name-hints.ts). `null` when the
 * language has none. The user's entries are not compiled into them: the
 * translator gives a user entry for a whole hint the say over these
 * entries, as over any label (`TranslatorOptions.userEntries`), while a
 * shipped exact entry has none over a hint with a name (translator.ts
 * `translateAttributes`).
 */
export function nameHintsFor(locale: DictionaryLocale): NameHintRules | null {
  if (!compiledNameHints.has(locale)) {
    compiledNameHints.set(locale, compileNameHints(NAME_HINTS[locale]));
  }
  return compiledNameHints.get(locale) ?? null;
}

/** Only `keys` of `dictionary`: the entries a part of a usage window's hint may take. */
function pick(dictionary: Readonly<Record<string, string>>, keys: readonly string[]): Record<string, string> {
  const picked: Record<string, string> = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) picked[key] = dictionary[key]!;
  }
  return picked;
}

/** The templates of `locale` whose English is one of `english`. */
function templatesOf(locale: DictionaryLocale, english: readonly string[]): PatternMatcher {
  return compilePatterns(
    locale,
    PATTERNS[locale].filter((entry) => english.includes(entry.en)),
  );
}

/**
 * A part of a usage window's hint as `resolution` gives it: the
 * translation, the English where an entry keeps it English on purpose, or
 * `null` without an entry.
 */
const usagePart = (english: string, resolution: { readonly output: string | null; readonly via?: unknown }): string | null =>
  resolution.output ?? (resolution.via === undefined ? null : english);

/**
 * A language's entries for a usage window of the sidebar's usage panel
 * (the entries of dict/<lang>/patterns.json with `"place":
 * "usage-window"`, usage-panel.ts), compiled: its texts by the place's own
 * entries for their span only, the parts of its hints each by the
 * dictionary's entry for that part and nothing else (a window's name by
 * bb's names and window templates, how much is used by "{n}% used", a
 * reset by bb's resets), the user's entries for `locale` (if any) on top,
 * as on Settings → Usage. A text or a whole hint the user's entries have
 * is theirs, a label like any other. `null` when the language has none:
 * the panel's hints stay English.
 */
export function usagePanelFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): UsagePanelRules | null {
  const entries = USAGE_WINDOW[locale];
  if (entries.length === 0) return null;
  const dictionary = dictionaryFor(locale, overrides);
  const textsOf = (forms: readonly string[]) => {
    const exact: Record<string, string> = {};
    const templates = entries.filter((entry) => {
      if (!forms.includes(entry.en)) return false;
      if (/\{(?:n|name)\d*\}/.test(entry.en)) return true;
      exact[entry.en] = entry.text;
      return false;
    });
    const matcher = compilePatterns(locale, templates, USAGE_TEXT_PATTERN_OPTIONS);
    return (english: string) => resolveValue(exact, english, matcher).output;
  };
  const texts: Record<UsageText, (english: string) => string | null> = {
    name: textsOf(USAGE_NAME_TEXTS),
    left: textsOf(USAGE_LEFT_TEXTS),
  };
  const user = overrides ?? {};
  // A part the user dictionary has is theirs, before any entry of ours
  // for it, a template's too: as on Settings → Usage, where the part is a
  // label of its own.
  const userPart = (english: string): string | undefined =>
    Object.prototype.hasOwnProperty.call(user, normalizeKey(english)) ? usagePart(english, resolveValue(user, english)) ?? english : undefined;
  const windowNames = pick(dictionary, USAGE_WINDOW_NAMES);
  const windowTemplates = templatesOf(locale, USAGE_WINDOW_TEMPLATES);
  const used = templatesOf(locale, [USAGE_USED_TEMPLATE]);
  const resetNames = pick(dictionary, USAGE_RESET_NAMES);
  const resetTemplates = templatesOf(locale, USAGE_RESET_TEMPLATES);
  const none: Readonly<Record<string, string>> = {};
  return compileUsagePanel(entries, {
    text: (slot, english) => texts[slot](english),
    window: (name) => userPart(name) ?? usagePart(name, resolveValue(windowNames, name, windowTemplates)),
    used: (usage) => userPart(usage) ?? usagePart(usage, resolveValue(none, usage, used)),
    reset: (reset) => userPart(reset) ?? usagePart(reset, resolveValue(resetNames, reset, resetTemplates)),
    userEntry: (english) => Object.prototype.hasOwnProperty.call(user, normalizeKey(english)),
  });
}

const compiledListTimes = new Map<DictionaryLocale, PatternMatcher | null>();

/**
 * A language's short times for the column "Updated" of the GitHub plugin's
 * list (the entries of dict/<lang>/patterns.json with `"place":
 * "github-list-time"`, github-list-time.ts), compiled on first use: the
 * short form of a time of bb's there ("12h ago" → Russian «12 ч»), or
 * `null` for any other text. A time the user's entries for `locale` have
 * is theirs, a label like any other: `null`, so the general lookup gives
 * the user's word. `null` when the language has none: that column shows
 * the general times.
 */
export function githubListTimeFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): ((english: string) => string | null) | null {
  let matcher = compiledListTimes.get(locale);
  if (matcher === undefined) {
    const entries = GITHUB_LIST_TIME[locale];
    matcher = entries.length === 0 ? null : compilePatterns(locale, entries);
    compiledListTimes.set(locale, matcher);
  }
  if (matcher === null) return null;
  const times = matcher;
  const user = overrides ?? {};
  const none: Readonly<Record<string, string>> = {};
  return (english) =>
    Object.prototype.hasOwnProperty.call(user, normalizeKey(english)) ? null : resolveValue(none, english, times).output;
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
 * user's entries they are compiled once and kept; a row with a piece the
 * user's entries for `locale` translate (the piece's label resolves to one
 * of them, also without its trailing mark) is read piece by piece, so the
 * user's word wins there while its fixed slots stay as bb wrote them
 * (rows.ts `RowMatch.pieceWise`). `null` when the language has none, so
 * the translator takes no extra step.
 */
export function rowsFor(
  locale: DictionaryLocale,
  overrides?: Readonly<Record<string, string>>,
): RowRules | null {
  // A row's `{list}` takes its items' translations from the templates.
  const list = (value: string) => patternsFor(locale).translateList(value);
  // A work summary's later concepts after a group header's last piece, by
  // the templates; "Updating plan", without a count, by its entry (#263).
  const tailOf = (dictionary: Readonly<Record<string, string>>) => (key: string) =>
    patternsFor(locale).summaryTail(key, (concept) => resolveValue(dictionary, concept).hit ?? null);
  if (overrides !== undefined && Object.keys(overrides).length > 0) {
    const dictionary = dictionaryFor(locale, overrides);
    return compileRows(locale, ROWS[locale], {
      overridden: overrides,
      resolve: (key) => resolveValue(dictionary, key).entry,
      list,
      summaryTail: tailOf(dictionary),
    });
  }
  if (!compiledRows.has(locale)) {
    compiledRows.set(locale, compileRows(locale, ROWS[locale], { list, summaryTail: tailOf(dictionaryFor(locale)) }));
  }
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
