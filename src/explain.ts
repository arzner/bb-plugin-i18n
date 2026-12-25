/**
 * What the engine does with one exact string, and why: the backend of
 * `bb i18n translate`. It runs the frontend's own lookup (`resolveValue` on
 * the dictionary and templates the translator gets) and then names the
 * source of the entry that matched. Server only: it carries the key → file
 * map of every language.
 */

import { describeCondition, type ConditionKind } from "./context.js";
import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { SOURCES } from "./dictionaries/sources.js";
import {
  contextFor,
  dictionaryFor,
  hasDictionary,
  patternsFor,
  pluginEntries,
  REGISTRY,
  nameHintsFor,
  usagePanelFor,
  githubListTimeFor,
} from "./engine.js";
import { compilePluginNames, type PluginNameEntry } from "./plugin-names.js";
import {
  ADJACENT_NAMES,
  describeNameHint,
  describePlace,
  isLabelPlace,
  labelRows,
  namesIn,
  readingsIn,
  readLabel,
  readNotice,
  THREAD_INDICATOR_LABELS,
  translateNotice,
  type NamePlace,
} from "./name-hints.js";
import { LABEL_SEPARATOR } from "./patterns.js";
import {
  PULL_REQUEST_HEADS,
  PULL_REQUEST_LABEL_SHAPES,
  PULL_REQUEST_PLACE,
  PULL_REQUEST_PLUGIN,
  pullRequestReadingsOf,
  translatePullRequestLabel,
} from "./pull-request-labels.js";
import { resolveValue, TRAILING_PUNCTUATION } from "./translate.js";
import { ANY_ROW, readUpdateAction, readUpdateHint, translateUpdateHint, UPDATE_ACTION_PLACE, UPDATE_HINT_SHAPE } from "./update-hints.js";
import { longUsageNames, usageHintReadings, type UsageHint, type UsageText } from "./usage-panel.js";

/**
 * Where a translation came from: the user dictionary, the plugin's own
 * strings, `dict/<lang>/core.json`, a batch in `dict/<lang>/src/`, or a
 * template in `dict/<lang>/patterns.json`.
 */
export type TranslationSource = "user" | "plugin" | "core" | "src" | "template";

/**
 * A context entry (dict/<lang>/context.json) that gives the text another
 * translation where its condition holds.
 */
export interface ContextExplanation {
  /** What bb shows there; `null` when the entry keeps the label English. */
  readonly translation: string | null;
  /** The entry keeps the label English in that place. */
  readonly keptEnglish: boolean;
  /** The entry's key ("New" for the text "New:"). */
  readonly key: string;
  readonly condition: ConditionKind;
  /** The English the condition compares with. */
  readonly value: string;
  /** The file of the entry, relative to the repository. */
  readonly file: string;
}

/**
 * A name hint (dict/<lang>/patterns.json, `place`) that would translate the
 * text in its place of bb, if the place showed the name that the entry's
 * words leave for `{name}` (and the names for `{name2}`, … of a hint with
 * several).
 */
export interface NameHintExplanation {
  /** What bb shows there. */
  readonly translation: string;
  readonly place: NamePlace;
  /** The name the place must show: the thread's title, the group's name. */
  readonly name: string;
  /** Every name the place must show, in the order of `{name}`, `{name2}`, …, for a hint with several. */
  readonly names?: readonly string[];
  /** The entry's English as written in patterns.json. */
  readonly template: string;
  /** The file of the entry, relative to the repository. */
  readonly file: string;
  /**
   * A joined label of GitHub PR Status read piece by piece (#404,
   * pull-request-labels.ts): its shape in words. `name` and `names` are
   * then what it keeps as written, `template` its head entry, if any.
   */
  readonly pieces?: string;
  /**
   * How many more readings of the same entry the text has that translate
   * and the list leaves out (`READINGS_LISTED`), on the last one listed:
   * where two names stand side by side, each place of the space between
   * them is one.
   */
  readonly moreReadings?: number;
}

/** How many readings of one entry `bb i18n translate` lists where two names stand side by side. */
export const READINGS_LISTED = 8;

/**
 * How a window's button in the sidebar's usage panel would show the text
 * (dict/<lang>/patterns.json, place "usage-window"): as its short name, its
 * time left, its tooltip (`title`) or its `aria-label`.
 */
export interface UsagePanelExplanation {
  /** What bb shows there. */
  readonly translation: string;
  readonly where: UsageText | UsageHint;
  /**
   * For a hint: the window's name it holds in this reading (the page
   * reads a hint with the button's other hint, which says where the name
   * ends). For a short name: the window's name bb shortens to it.
   */
  readonly window?: string;
  /** The file of the place's entries, relative to the repository. */
  readonly file: string;
}

export interface Explanation {
  readonly locale: string;
  readonly text: string;
  /** What bb shows instead of `text`; `null` when the text stays as it is. */
  readonly translation: string | null;
  /** Where the matching entry lives; `null` when there is no entry. */
  readonly source: TranslationSource | null;
  /**
   * The dictionary key that matched. It differs from the text when the text
   * has a trailing mark the key lacks ("Settings:" matches "Settings").
   */
  readonly key?: string;
  /** The template's English as written in patterns.json. */
  readonly template?: string;
  /** The file of the entry, relative to the repository. */
  readonly file?: string;
  /** The entry keeps the label English on purpose (value equals key). */
  readonly keptEnglish: boolean;
  /** Why nothing was looked up. */
  readonly reason?: "no-dictionary" | "blank" | "too-long";
  /**
   * Context entries that translate the text differently in some places of
   * bb; `translation` is what it shows everywhere else. Absent when there
   * are none, and when the user dictionary has the key: a user entry applies
   * everywhere.
   */
  readonly context?: readonly ContextExplanation[];
  /**
   * The text is the name of third-party plugins (src/plugin-names.ts): it
   * stays English where bb shows it as one of theirs, `translation` is what
   * it shows elsewhere. Absent when nothing would translate the text, and
   * when the user dictionary has it.
   */
  readonly pluginName?: { readonly ids: readonly string[] };
  /**
   * The text is the description of a third-party plugin that a template or
   * the entry without its trailing mark would read in part: bb shows it as
   * written (`translation` is null), wherever it is a whole text or hint
   * (#391, src/plugin-names.ts). Absent otherwise.
   */
  readonly pluginDescription?: true;
  /**
   * Name hints that translate the text in their place of bb, where the
   * place shows the name they leave for `{name}`; anywhere else they never
   * match. Absent when there are none, and when the user dictionary has the
   * text: a user entry applies everywhere, there too.
   */
  readonly nameHints?: readonly NameHintExplanation[];
  /**
   * What a window's button in the sidebar's usage panel shows for the text,
   * as its text or one of its hints; anywhere else these entries never
   * match. Absent when there is nothing.
   */
  readonly usagePanel?: readonly UsagePanelExplanation[];
  /**
   * What the column "Updated" of the GitHub plugin's list shows for the
   * text, a time of bb's, in the language's short form there (#254,
   * github-list-time.ts); anywhere else these entries never match. Absent
   * when there is none, and when the user dictionary has the text.
   */
  readonly githubListTime?: { readonly translation: string; readonly file: string };
}

const fileMaps = new Map<DictionaryLocale, ReadonlyMap<string, string>>();

/** UTF-16 code unit order, the order the build writes keys in. */
const byCodeUnits = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;

/** The `dict/<lang>/` file of every shipped key of `locale`. */
function fileMap(locale: DictionaryLocale): ReadonlyMap<string, string> {
  let map = fileMaps.get(locale);
  if (map === undefined) {
    const { files, index } = SOURCES[locale];
    const keys = Object.keys(DICTIONARIES[locale]).sort(byCodeUnits);
    const built = new Map<string, string>();
    // A mismatch means sources.ts is stale: name no file rather than a wrong one.
    if (keys.length === index.length) {
      keys.forEach((key, position) => {
        const file = files[index[position]!];
        if (file !== undefined) built.set(key, file);
      });
    }
    map = built;
    fileMaps.set(locale, map);
  }
  return map;
}

/** The `dict/<lang>/` file a shipped key comes from, relative to `dict/<lang>/`. */
export function shippedFile(locale: DictionaryLocale, key: string): string | undefined {
  return fileMap(locale).get(key);
}

const has = (entries: Readonly<Record<string, string>> | undefined, key: string): boolean =>
  entries !== undefined && Object.prototype.hasOwnProperty.call(entries, key);

/**
 * Explains what the translator of `locale` does with `text`, with the user's
 * entries for that language (`overrides`) on top, as the frontend applies
 * them, and the discovered names of third-party plugins (`pluginNames`)
 * and their descriptions kept as written (`pluginDescriptions`). A
 * language without a dictionary is "no entry", not an error.
 */
export function explain(
  locale: string,
  text: string,
  overrides?: Readonly<Record<string, string>>,
  pluginNames: readonly PluginNameEntry[] = [],
  pluginDescriptions: readonly string[] = [],
): Explanation {
  if (!hasDictionary(locale)) {
    return {
      locale,
      text,
      translation: null,
      source: null,
      keptEnglish: false,
      reason: "no-dictionary",
    };
  }
  const dictionary = dictionaryFor(locale, overrides);
  const templates = patternsFor(locale);
  const names = compilePluginNames(pluginNames, overrides, pluginDescriptions);
  const read = resolveValue(dictionary, text, templates);
  // A third-party plugin's description that a template or the entry without
  // its mark would read stays as written (the translator's `keptThirdParty`).
  const described =
    read.output !== null &&
    (read.via === "template" || read.via === "punctuation") &&
    names?.userEntry(read.entry) === false &&
    names.describes(read.key);
  const resolution = described ? { ...read, output: null } : read;
  // A plugin's page shows a built-in plugin's name in the language's words,
  // a third-party plugin's as written (the translator's `shownPluginName`).
  // The CLI has no page: a name a third-party plugin shares with a built-in
  // one reads as the third-party plugin's, as the `plugin name:` line says.
  const shownPlugin = (name: string): string => {
    const found = resolveValue(dictionary, name);
    if (found.output === null) return name;
    return names?.userEntry(found.entry) === false && names.has(found.key) ? name : found.output;
  };
  // A name hint is compared with its entry at any length, also beyond the
  // longest key (a folder's long path). A user entry for the text is the
  // user's everywhere, in the places of the name hints too (#191).
  const userEntry = resolution.entry !== undefined && has(overrides, resolution.entry);
  // bb's label in a hint (`{label}`: " — 41 installs" after a plugin's
  // name) and a sortable row's label read in the language's words, piece by
  // piece as a template's `{label}`; the CLI has no row to tell a label a
  // person gave from bb's.
  const label = (value: string): string =>
    value
      .split(LABEL_SEPARATOR)
      .map((piece) => resolveValue(dictionary, piece, templates).output ?? piece)
      .join(LABEL_SEPARATOR);
  // The same, `null` where a piece is none of bb's strings.
  const known = (value: string): string | null => {
    const pieces = value.split(LABEL_SEPARATOR).map((piece) => resolveValue(dictionary, piece, templates).output);
    return pieces.every((piece) => piece !== null && piece !== undefined) ? pieces.join(LABEL_SEPARATOR) : null;
  };
  // A warning's or an error's message reads by its exact entry first (#380).
  const exact = resolveValue(dictionary, text, null).via !== undefined;
  // A plugin bb bundles in a table place's label (#375): its exact entry,
  // as its row on the Plugins page shows it (the translator's
  // `bundledPluginName`), also where a third-party plugin shares its name.
  const bundled = (name: string): string => resolveValue(dictionary, name).output ?? name;
  // GitHub PR Status's joined labels (#404): bb's words as the plugin reads
  // them, by their context entry of the plugin ("Open" is the state there)
  // or their exact entry.
  const contextRules = contextFor(locale, overrides);
  const pullRequestWord = (english: string): string | null =>
    resolveValue(dictionary, english, null, (key) =>
      contextRules?.entriesFor(key).find((entry) => entry.condition === "plugin" && entry.value === PULL_REQUEST_PLUGIN)?.text,
    ).output;
  // Settings → Updates' hints (#437): bb's words by their exact entries.
  const updateWord = (english: string): string | null => resolveValue(dictionary, english, null).output ?? null;
  const nameHints = userEntry ? [] : nameHintsOf(locale, text, shownPlugin, label, known, exact, bundled, pullRequestWord, updateWord);
  const usagePanel = usagePanelOf(locale, text, overrides);
  const listTime = githubListTimeFor(locale, overrides)?.(text) ?? null;
  const githubListTime = listTime === null ? {} : { githubListTime: { translation: listTime, file: `dict/${locale}/patterns.json` } };
  if (resolution.skipped !== undefined) {
    return {
      locale,
      text,
      translation: resolution.output,
      source: null,
      keptEnglish: false,
      reason: resolution.skipped,
      ...(nameHints.length > 0 ? { nameHints } : {}),
      ...(usagePanel.length > 0 ? { usagePanel } : {}),
      ...githubListTime,
    };
  }
  const context = contextEntriesOf(locale, text, resolution.key, dictionary, overrides);
  const plugin = names?.userEntry(resolution.entry) === false ? names.get(resolution.key) : undefined;
  const translated = resolution.output !== null || context.some((entry) => entry.translation !== null);
  const base = {
    locale,
    text,
    translation: resolution.output,
    ...(context.length > 0 ? { context } : {}),
    ...(nameHints.length > 0 ? { nameHints } : {}),
    ...(usagePanel.length > 0 ? { usagePanel } : {}),
    ...githubListTime,
    // The ids as bb names the plugins; "<marketplace>/<id>" is only an address.
    ...(plugin !== undefined && translated
      ? { pluginName: { ids: [...plugin.ids].filter((id) => !id.includes("/")).sort() } }
      : {}),
    ...(described ? { pluginDescription: true as const } : {}),
  };
  if (resolution.via === undefined) return { ...base, source: null, keptEnglish: false };

  // An entry that maps a label to itself (or to nothing) keeps it English;
  // a kept description (`pluginDescription`) has a translation, held back.
  const keptEnglish = read.output === null;

  if (resolution.via === "template") {
    return {
      ...base,
      source: "template",
      ...(resolution.template === undefined ? {} : { template: resolution.template }),
      file: `dict/${locale}/patterns.json`,
      keptEnglish,
    };
  }

  const key = resolution.entry!;
  if (has(overrides, key)) return { ...base, source: "user", key, keptEnglish };
  if (has(pluginEntries(locale), key)) {
    return { ...base, source: "plugin", key, file: "src/messages.ts", keptEnglish };
  }
  const file = shippedFile(locale, key);
  return {
    ...base,
    source: file === "core.json" ? "core" : "src",
    key,
    ...(file === undefined ? {} : { file: `dict/${locale}/${file}` }),
    keptEnglish,
  };
}

/**
 * The context entries that would translate `text`: those of its key, and of
 * the key without a trailing mark unless the exact key comes first. Each is
 * run through the engine's own lookup, as if its condition held.
 */
function contextEntriesOf(
  locale: DictionaryLocale,
  text: string,
  key: string,
  dictionary: Readonly<Record<string, string>>,
  overrides: Readonly<Record<string, string>> | undefined,
): ContextExplanation[] {
  const rules = contextFor(locale, overrides);
  if (rules === null) return [];
  const punctuation = TRAILING_PUNCTUATION.exec(key);
  const keys = punctuation === null ? [key] : [key, punctuation[1]!];
  const found: ContextExplanation[] = [];
  for (const candidate of keys) {
    for (const entry of rules.entriesFor(candidate)) {
      const resolution = resolveValue(dictionary, text, patternsFor(locale), (asked) =>
        asked === entry.en ? entry.text : undefined,
      );
      if (resolution.via !== "context") continue;
      found.push({
        translation: resolution.output,
        keptEnglish: resolution.output === null,
        key: entry.en,
        condition: entry.condition,
        value: entry.value,
        file: `dict/${locale}/context.json`,
      });
    }
  }
  return found;
}

/** The `thread` place's entry of a phone's recent thread with a row's status (translator.ts `PHONE_RECENT_THREAD`). */
const RECENT_THREAD_STATUS = "Open {name} — {label}";

/**
 * The name hints that would translate `text`: each entry whose words stand
 * around a name in it, with that name. In bb an entry holds when its place
 * shows that name (name-hints.ts compares the hint with the entry's English
 * around it), so the same text with the same name is translated here as
 * there; `shownPlugin` gives a plugin's name as its page shows it,
 * `label` bb's label in the language's words, `known` the same where bb's
 * strings give every piece of it (else `null`). A warning's or an error's
 * message (`notice-row`, #380) is read as the timeline reads it
 * (`readNotice`): one reading of the entry with the most words of its own,
 * bb's own cause in it in the language's words (#410, `translateNotice`),
 * and none where an exact entry (`exact`) reads the message whole.
 */
function nameHintsOf(
  locale: DictionaryLocale,
  text: string,
  shownPlugin: (name: string) => string,
  label: (value: string) => string,
  known: (value: string) => string | null,
  exact: boolean,
  bundled: (name: string) => string = (name) => name,
  pullRequestWord: (english: string) => string | null = () => null,
  updateWord: (english: string) => string | null = () => null,
): NameHintExplanation[] {
  const rules = nameHintsFor(locale);
  if (rules === null) return [];
  const found: NameHintExplanation[] = [];
  // GitHub PR Status's joined labels (#404), by the page's reader; the CLI
  // has no element, so every kind whose words the text has is listed.
  for (const { kind, kept } of pullRequestReadingsOf(text)) {
    const translation = translatePullRequestLabel(kind, text, {
      word: pullRequestWord,
      hint: (place, english, name, value) => rules.translate(place as NamePlace, english, name, name, value),
    });
    if (translation === null) continue;
    found.push({
      translation,
      place: PULL_REQUEST_PLACE,
      name: kept[0] ?? "",
      ...(kept.length > 1 ? { names: kept } : {}),
      template: kind === "badge" || kind === "link" ? PULL_REQUEST_HEADS[kind] : "",
      file: `dict/${locale}/patterns.json`,
      pieces: PULL_REQUEST_LABEL_SHAPES[kind],
    });
  }
  // Settings → Updates' action hints (#437), by the page's reader: the
  // state and bb's actions by their entries, the names read from the hint
  // (the CLI has no row to tell the machine).
  const update = readUpdateHint(text);
  if (update !== null) {
    const translation = translateUpdateHint(
      text,
      { word: updateWord, hint: (english, names) => rules.translate(UPDATE_ACTION_PLACE as NamePlace, english, names) },
      ANY_ROW,
    );
    if (translation !== null) {
      const action = updateWord(update.action) === null ? readUpdateAction(update.action, ANY_ROW) : null;
      found.push({
        translation,
        place: UPDATE_ACTION_PLACE as NamePlace,
        name: action?.names[0] ?? "",
        ...(action !== null && action.names.length > 1 ? { names: action.names } : {}),
        template: action?.shape ?? "",
        file: `dict/${locale}/patterns.json`,
        pieces: UPDATE_HINT_SHAPE,
      });
    }
  }
  const notice = exact ? null : readNotice(rules.entries(), text);
  const noticeTranslation = notice === null ? null : translateNotice(rules, rules.entries(), notice);
  if (notice !== null && noticeTranslation !== null) {
    found.push({
      translation: noticeTranslation,
      place: "notice-row",
      name: notice.names[0]!,
      ...(notice.names.length > 1 ? { names: notice.names } : {}),
      template: notice.en,
      file: `dict/${locale}/patterns.json`,
    });
  }
  for (const entry of rules.entries()) {
    if (entry.place === "notice-row" || entry.place === PULL_REQUEST_PLACE || entry.place === UPDATE_ACTION_PLACE) continue;
    // A label of a table place (#375) is read as the translator reads it:
    // the value by the entry's words, one way and of the row's kind
    // (`readLabel`), so "Currently investigating" is no version.
    if (isLabelPlace(entry.place)) {
      // bb's own values of a row read their exact entry (`own`); another
      // row of the place may still read them (a third-party "Composer").
      const row = labelRows(entry.place).find((candidate) => {
        const reading = readLabel(candidate, text);
        if (reading?.shape !== entry.en) return false;
        return !(exact && candidate.own !== undefined && reading.names.every((name) => candidate.own!.includes(name)));
      });
      const names = row === undefined ? null : readLabel(row, text)!.names;
      const shown = names === null ? null : row!.shown !== undefined ? names.map(bundled) : names;
      const translation = names === null ? null : rules.translate(entry.place, text, names, shown!);
      if (names !== null && translation !== null) {
        found.push({
          translation,
          place: entry.place,
          name: names[0]!,
          ...(names.length > 1 ? { names } : {}),
          template: entry.en,
          file: `dict/${locale}/patterns.json`,
        });
      }
      continue;
    }
    const shownOf = (names: readonly string[]) =>
      entry.place === "plugin" ? names.map(shownPlugin) : entry.place === "sortable" ? names.map(label) : names;
    // Where bb's label follows a name, the label's words tell where the
    // name ends: the first reading whose label bb's strings give whole,
    // piece by piece ("Disable QA. Already ran. Edit to reschedule.": the
    // automation "QA" and bb's reason), else the longest name.
    if (!ADJACENT_NAMES.has(entry.place) && entry.en.includes("{label}")) {
      // A skill's badge holds the providers bb names as its `{label}`, kept
      // as written as on the page (#245).
      // A phone's recent thread holds a row's status after " — ": bb's own
      // in the language's words, a plugin's as written (#375, part 3).
      const asWritten =
        entry.place === "skill"
          ? (value: string) => value
          : entry.place === "thread" && entry.en === RECENT_THREAD_STATUS
            ? (value: string) => (THREAD_INDICATOR_LABELS.has(value) ? label(value) : value)
            : null;
      // bb's words for the plugin a skill comes with hold no bracket; the
      // provider's name after them may ("Tools (Codex (Beta) plugin)").
      const fits = (reading: readonly string[]) => entry.place !== "skill" || reading.slice(1).every((name) => !/[()]/.test(name));
      const names =
        readingsIn(entry.en, text).find(
          (reading) => fits(reading) && rules.translate(entry.place, text, reading, shownOf(reading), asWritten ?? known) !== null,
        ) ?? [namesIn(entry.en, text)].find((reading) => reading !== null && fits(reading)) ?? null;
      const translation = names === null ? null : rules.translate(entry.place, text, names, shownOf(names), asWritten ?? label);
      if (names !== null && translation !== null) {
        found.push({
          translation,
          place: entry.place,
          name: names[0]!,
          ...(names.length > 1 ? { names } : {}),
          template: entry.en,
          file: `dict/${locale}/patterns.json`,
        });
      }
      continue;
    }
    // Where two names stand side by side, only the page tells where one
    // ends: every reading counts ("Server Claude Code usage").
    const readings = ADJACENT_NAMES.has(entry.place)
      ? readingsIn(entry.en, text)
      : [namesIn(entry.en, text)].filter((names) => names !== null);
    // Each place of the space between two names is a reading: a long text
    // has many, so the first that translate are listed and the rest that
    // do counted.
    const listed = found.length;
    let more = 0;
    for (const names of readings) {
      // Past the list only the count is wanted: a reading of the entry's
      // own words translates where no name is blank (`translate`), and
      // building each translation of a long text would take long.
      if (found.length - listed === READINGS_LISTED) {
        if (names.every((name) => name.trim().length > 0)) more += 1;
        continue;
      }
      const translation = rules.translate(entry.place, text, names, shownOf(names), label);
      if (translation === null) continue;
      found.push({
        translation,
        place: entry.place,
        name: names[0]!,
        ...(names.length > 1 ? { names } : {}),
        template: entry.en,
        file: `dict/${locale}/patterns.json`,
      });
    }
    if (more > 0) found[found.length - 1] = { ...found[found.length - 1]!, moreReadings: more };
  }
  return found;
}

/**
 * What a window's button in the sidebar's usage panel shows for `text`: as
 * its short name, its time left, its tooltip and its aria-label, each as
 * the translator would write it there (usage-panel.ts). Without the page
 * a hint's other hint is unknown: each reading of the hint whose parts are
 * bb's is listed with the window's name it holds, and a short name with
 * each window's name bb shortens to it.
 */
function usagePanelOf(
  locale: DictionaryLocale,
  text: string,
  overrides: Readonly<Record<string, string>> | undefined,
): UsagePanelExplanation[] {
  const rules = usagePanelFor(locale, overrides);
  if (rules === null) return [];
  const file = `dict/${locale}/patterns.json`;
  const found: UsagePanelExplanation[] = [];
  for (const window of longUsageNames(text)) {
    const translation = rules.text("name", text, window);
    if (translation !== null) found.push({ translation, where: "name", window, file });
  }
  const left = rules.text("left", text, null);
  if (left !== null) found.push({ translation: left, where: "left", file });
  // A whole hint the user dictionary has is theirs, a label like any other.
  if (rules.hint("title", text, null) === undefined) return found;
  for (const where of ["title", "aria-label"] as const) {
    for (const reading of usageHintReadings(where, text)) {
      const translation = rules.compose(where, reading);
      if (translation !== null) found.push({ translation, where, window: reading.window, file });
    }
  }
  return found;
}

const USAGE_PANEL_PLACES: Readonly<Record<UsagePanelExplanation["where"], string>> = {
  name: "as a window's short name",
  left: "as the time left of a window",
  title: "as the tooltip of a window's button",
  "aria-label": "as the aria-label of a window's button",
};

export interface FormatOptions {
  /** The locale is the active one, not one passed with `--locale`. */
  readonly active: boolean;
  /** The user dictionary has problems, so the frontend ignores all of it. */
  readonly userDictionaryIgnored: boolean;
}

const REGISTRY_LIST = REGISTRY.join(", ");

const REASONS: Readonly<Record<NonNullable<Explanation["reason"]>, (locale: string) => string>> = {
  "no-dictionary": (locale) =>
    locale === "en"
      ? "no entry: bb is shown in English"
      : `no entry: there is no dictionary for "${locale}" (languages: ${REGISTRY_LIST})`,
  blank: () => "no entry: the text is blank",
  "too-long": () => "no entry: the text is longer than any dictionary key",
};

function describeSource(explanation: Explanation): string {
  const where = explanation.file === undefined ? "" : ` (${explanation.file})`;
  const key = explanation.key === undefined ? "" : `, key ${JSON.stringify(explanation.key)}`;
  switch (explanation.source) {
    case "user":
      return `user dictionary${key} (setting userDictionary)`;
    case "plugin":
      return `the plugin's own strings${key}${where}`;
    case "template":
      return `template ${JSON.stringify(explanation.template ?? "")}${where}`;
    case "core":
    case "src":
      return `${explanation.source}${key}${where}`;
    default:
      return "none";
  }
}

/** The human-readable answer of `bb i18n translate`, one fact per line. */
export function formatExplanation(explanation: Explanation, options: FormatOptions): string {
  const lines = [
    `text:        ${explanation.text}`,
    `locale:      ${explanation.locale}${options.active ? " (active)" : ""}`,
  ];
  if (explanation.reason !== undefined) {
    lines.push(`translation: ${REASONS[explanation.reason](explanation.locale)}`);
  } else if (
    explanation.source === null &&
    (explanation.context !== undefined ||
      explanation.nameHints !== undefined ||
      explanation.usagePanel !== undefined ||
      explanation.githubListTime !== undefined)
  ) {
    const places = [
      explanation.context && "context",
      explanation.nameHints && "name hint",
      explanation.usagePanel && "usage panel",
      explanation.githubListTime && "GitHub list",
    ]
      .filter(Boolean)
      .join(" and ");
    lines.push(`translation: no entry outside the places under ${places}, bb shows the text unchanged`);
  } else if (explanation.source === null) {
    lines.push("translation: no entry, bb shows the text unchanged");
  } else if (explanation.pluginDescription === true) {
    lines.push("translation: none, a third-party plugin's description reads as written");
  } else if (explanation.keptEnglish) {
    lines.push("translation: none, the entry keeps it English (value equals key)");
  } else {
    lines.push(`translation: ${explanation.translation ?? ""}`);
  }
  if (explanation.reason === undefined) lines.push(`source:      ${describeSource(explanation)}`);
  explanation.context?.forEach((entry, index) => {
    const label = index === 0 ? "context:     " : "             ";
    const shown = entry.keptEnglish ? "kept English" : (entry.translation ?? "");
    lines.push(
      `${label}${shown}, ${describeCondition(entry)}, key ${JSON.stringify(entry.key)} (${entry.file})`,
    );
  });
  explanation.nameHints?.forEach((entry, index) => {
    const label = index === 0 ? "name hint:   " : "             ";
    if (entry.pieces !== undefined) {
      const kept = (entry.names ?? (entry.name === "" ? [] : [entry.name])).map((name) => JSON.stringify(name)).join(" and ");
      lines.push(
        `${label}${entry.translation}, in ${describePlace(entry.place)}: ${entry.pieces}, read piece by piece` +
          (kept.length > 0 ? `, ${kept} as written` : "") +
          (entry.template.length > 0 ? `, head ${JSON.stringify(entry.template)}` : "") +
          ` (${entry.file}, context.json)`,
      );
      return;
    }
    lines.push(
      `${label}${entry.translation}, in ${describeNameHint(entry.place, entry.template)} when it shows ` +
        `${(entry.names ?? [entry.name]).map((name) => JSON.stringify(name)).join(" and ")}, ` +
        `template ${JSON.stringify(entry.template)} (${entry.file})`,
    );
    if (entry.moreReadings !== undefined) {
      lines.push(
        `             and ${entry.moreReadings} more readings of the template, one per place of the space between the names, not listed`,
      );
    }
  });
  explanation.usagePanel?.forEach((entry, index) => {
    const label = index === 0 ? "usage panel: " : "             ";
    const window = entry.window === undefined ? "" : ` when its window is ${JSON.stringify(entry.window)}`;
    lines.push(`${label}${entry.translation}, ${USAGE_PANEL_PLACES[entry.where]} in the sidebar's usage panel${window} (${entry.file})`);
  });
  if (explanation.githubListTime !== undefined) {
    lines.push(
      `GitHub list: ${explanation.githubListTime.translation}, as the time in the column "Updated" of the GitHub plugin's list ` +
        `of issues and pull requests (${explanation.githubListTime.file})`,
    );
  }
  if (explanation.pluginName !== undefined) {
    const ids = explanation.pluginName.ids.join(", ");
    lines.push(
      `plugin name: stays English where bb shows it as the name of the plugin ${ids} (cards, plugin lists, its pages, its install dialog and notices)`,
    );
  }
  if (explanation.pluginDescription === true) {
    lines.push("plugin description: a third-party plugin's description, shown as its author wrote it");
  }
  if (options.userDictionaryIgnored) {
    lines.push("note:        the user dictionary has problems and is ignored; see Settings > Language");
  }
  return `${lines.join("\n")}\n`;
}
