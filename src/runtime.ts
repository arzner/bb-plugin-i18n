/**
 * Shared frontend state of the plugin.
 *
 * The content script and the React slots live in one bundle and one window, so
 * the settings section drives the same translator through this module, without
 * a round trip to the server.
 */

import { createCollector } from "./collection.js";
import { COLLECTION_FORMAT } from "./collector.js";
import { DICTIONARY_SIZES } from "./dictionaries/index.js";
import * as dom from "./dom.js";
import {
  approvalLabelsFor,
  contextFor,
  dictionaryFor as engineDictionaryFor,
  patternsFor,
  rowsFor,
  settingsSearchIndexFor,
  nameHintsFor,
  usagePanelFor,
  githubListTimeFor,
  titlesFor,
} from "./engine.js";
import {
  DEFAULT_PREFERENCE,
  isPreference,
  resolveLocale,
  type LanguagePreference,
  type Locale,
} from "./locale.js";
import { compilePluginNames, parsePluginDescriptions, parsePluginNames, type PluginNameEntry } from "./plugin-names.js";
import { SettingsSearch } from "./settings-search-ui.js";
import { Translator, type TranslatorStats } from "./translator.js";
import { overridesFor, parseUserDictionary, type ParsedUserDictionary } from "./user-dictionary.js";

const PREFERENCE_KEY = "bb-plugin-i18n:language";
/**
 * The last user dictionary text the server reported. The setting lives on the
 * server; this copy lets a new window translate with the user's entries from
 * the first pass instead of flashing the shipped ones until the server answers.
 */
const USER_DICTIONARY_KEY = "bb-plugin-i18n:user-dictionary";
const RPC_BASE = "/api/v1/plugins/i18n/rpc";
/**
 * The last third-party plugin names the server reported (plugin-names.ts),
 * so a new window keeps them English from the first pass.
 */
const PLUGIN_NAMES_KEY = "bb-plugin-i18n:plugin-names";
/** The same for the descriptions of third-party plugins kept as written (#391). */
const PLUGIN_DESCRIPTIONS_KEY = "bb-plugin-i18n:plugin-descriptions";

let mounted = false;
let translator: Translator | null = null;
let settingsSearch: SettingsSearch | null = null;
let activeLocale: Locale | null = null;
let collecting = false;
const listeners = new Set<() => void>();
let userDictionaryText = "";
/** Bumped by every save, so an older server answer cannot undo it. */
let userDictionarySaves = 0;
/** Status reads started, and the newest one applied: older answers are dropped. */
let statusReads = 0;
let statusApplied = 0;
/** Bumped by every switch of collecting from this window; older answers about it are dropped. */
let collectingWrites = 0;
/** Whether the server has reported the saved text yet (this module's lifetime). */
let userDictionaryLoaded = false;
let userDictionary: ParsedUserDictionary = parseUserDictionary("");
/** The discovered plugin names as JSON, to tell a change from a repeat. */
let pluginNamesText = "";
let pluginNames: readonly PluginNameEntry[] = [];
let pluginDescriptions: readonly string[] = [];
/** Plugin name reads started, and the newest one applied: older answers are dropped. */
let pluginNameReads = 0;
let pluginNamesApplied = 0;

export { DICTIONARY_SIZES, patternsFor };

export function getPreference(): LanguagePreference {
  try {
    const stored = window.localStorage.getItem(PREFERENCE_KEY);
    return isPreference(stored) ? stored : DEFAULT_PREFERENCE;
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

function persist(preference: LanguagePreference): void {
  try {
    window.localStorage.setItem(PREFERENCE_KEY, preference);
  } catch {
    // Private mode without localStorage: the choice just is not remembered.
  }
}

function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  if (navigator.languages.length > 0) return navigator.languages;
  return navigator.language ? [navigator.language] : [];
}

/** The language `auto` resolves to in this browser, or `null` for English. */
export function autoLocale(): Locale | null {
  return resolveLocale("auto", browserLanguages());
}

/** The language bb is translated into right now, or `null` for English. */
export function getActiveLocale(): Locale | null {
  return activeLocale;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(): void {
  for (const listener of listeners) listener();
}

/**
 * The server's answer about collecting arrives after the settings section has
 * rendered, so the change has to be announced; otherwise the page shows
 * "collecting is off" for the lifetime of the window.
 */
function applyCollecting(next: boolean): void {
  const changed = collecting !== next;
  collecting = next;
  translator?.setCollectMissing(next);
  if (changed) notify();
}

async function callRpc<T>(method: string, input: unknown): Promise<T | null> {
  try {
    const response = await fetch(`${RPC_BASE}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    const payload = (await response.json()) as
      | { ok: true; result: T }
      | { ok: false; error: unknown };
    return payload.ok ? payload.result : null;
  } catch {
    return null;
  }
}

/**
 * The bundled dictionary plus the plugin's own strings that bb renders, with
 * the user's own entries for `locale` on top (see engine.ts).
 */
export function dictionaryFor(locale: Locale): Readonly<Record<string, string>> {
  return engineDictionaryFor(locale, overridesFor(userDictionary.overrides, locale));
}

/**
 * Puts the translator in line with the preference: reverts the old language
 * (if any) and applies the new one. Switching never needs a window reload.
 */
function apply(preference: LanguagePreference): void {
  switchTo(resolveLocale(preference, browserLanguages()));
}

/**
 * Tells the server which language this window shows, so `bb i18n translate`
 * without `--locale` explains the language the user looks at. Sent when the
 * window loads with focus, on a switch and on focus: the window used last
 * wins, and a tab restored in the background does not.
 */
function reportLocale(): void {
  void callRpc<{ saved: boolean }>("reportLocale", { locale: activeLocale });
}

/** `force`: rebuild even when `next` is already active. */
/**
 * `keepSearch`: only the translator is rebuilt (the plugin names changed),
 * and the settings search, whose index does not use them, stays as it is
 * with its query, its list and its focus.
 */
function switchTo(next: Locale | null, force = false, keepSearch = false): void {
  if (!force && next === activeLocale && (next === null || translator !== null)) return;

  translator?.stop();
  translator = null;
  const keep = keepSearch && next !== null && next === activeLocale && settingsSearch !== null;
  if (!keep) stopSettingsSearch();
  activeLocale = next;

  if (next !== null) {
    const locale = next;
    const dictionary = dictionaryFor(locale);
    const overrides = overridesFor(userDictionary.overrides, locale);
    // One list for the page and the window title: a third-party plugin's
    // name stays English on its page and in the title of that page.
    const names = compilePluginNames(pluginNames, overrides, pluginDescriptions);
    translator = new Translator({
      dictionary,
      templates: patternsFor(locale),
      approvalLabels: approvalLabelsFor(locale),
      nameHints: nameHintsFor(locale),
      usagePanel: usagePanelFor(locale, overrides),
      githubListTime: githubListTimeFor(locale, overrides),
      context: contextFor(locale, overrides),
      titles: titlesFor(locale, overrides, names),
      rows: rowsFor(locale, overrides),
      pluginNames: names,
      userEntries: overrides ?? null,
      collectMissing: collecting,
      collector: () => createCollector(locale, dictionary),
      onMissing: (keys) => {
        const writes = collectingWrites;
        void callRpc<{ accepted: number; collecting: boolean }>("reportMissing", {
          locale,
          strings: [...keys].slice(0, 200),
          format: COLLECTION_FORMAT,
        }).then((result) => {
          if (result === null || writes !== collectingWrites) return;
          // The server owns the collecting switch: turned off there, we stop.
          applyCollecting(result.collecting);
        });
      },
    });
    translator.start();
    if (!keep) startSettingsSearch(locale, dictionary);
  }
}

/**
 * Settings search in the interface language (settings-search-ui.ts). Its
 * reverse index is built from the same dictionary as the translator, once
 * bb's settings search field gets focus (or at the first query), and kept
 * until the language or the user's entries change. A failure here leaves
 * bb's own search and the translation as they are.
 */
function startSettingsSearch(locale: Locale, dictionary: Readonly<Record<string, string>>): void {
  const overrides = overridesFor(userDictionary.overrides, locale);
  try {
    settingsSearch = new SettingsSearch({
      index: () => settingsSearchIndexFor(locale, overrides),
      dictionary,
    });
    settingsSearch.start();
  } catch (error) {
    settingsSearch = null;
    console.warn("[bb-plugin-i18n] settings search in the interface language is off:", error);
  }
}

function stopSettingsSearch(): void {
  try {
    settingsSearch?.stop();
  } catch {
    // Its listeners are gone with the window anyway.
  }
  settingsSearch = null;
}

function readCachedUserDictionary(): string {
  try {
    return window.localStorage.getItem(USER_DICTIONARY_KEY) ?? "";
  } catch {
    return "";
  }
}

function cacheUserDictionary(text: string): void {
  try {
    if (text.length === 0) window.localStorage.removeItem(USER_DICTIONARY_KEY);
    else window.localStorage.setItem(USER_DICTIONARY_KEY, text);
  } catch {
    // Without localStorage a new window waits for the server's answer.
  }
}

/** Same entries for `locale` in both parses: the translator can stay. */
function sameOverrides(
  left: ParsedUserDictionary,
  right: ParsedUserDictionary,
  locale: Locale,
): boolean {
  const a = overridesFor(left.overrides, locale) ?? {};
  const b = overridesFor(right.overrides, locale) ?? {};
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every(
    (key) => Object.prototype.hasOwnProperty.call(b, key) && a[key] === b[key],
  );
}

/**
 * Takes a new user dictionary text. When the active language's entries
 * change, the translator is rebuilt in place, the way a language switch
 * rebuilds it: the old labels are reverted, the new dictionary applied.
 */
function applyUserDictionary(text: string): void {
  if (text === userDictionaryText) return;
  const previous = userDictionary;
  userDictionaryText = text;
  userDictionary = parseUserDictionary(text);
  cacheUserDictionary(text);
  // The active language, not the stored preference: without localStorage the
  // preference reads "auto" and would switch the language under the user.
  if (mounted && activeLocale !== null && !sameOverrides(previous, userDictionary, activeLocale)) {
    switchTo(activeLocale, true);
  }
  notify();
}

/** The user dictionary's text as saved (or last reported by the server). */
export function getUserDictionaryText(): string {
  return userDictionaryText;
}

/** The parsed user dictionary the translator uses. */
export function getUserDictionary(): ParsedUserDictionary {
  return userDictionary;
}

/** Whether the server has reported the saved text yet; the editor waits for it. */
export function isUserDictionaryLoaded(): boolean {
  return userDictionaryLoaded;
}

export type SaveOutcome =
  | { ok: true }
  /** `conflict`: the saved text is no longer `base`; nothing was written. */
  | { ok: false; conflict: boolean; error: string };

/**
 * Saves the user dictionary on the server if the saved text is still `base`
 * (what the edit started from), and applies it at once.
 */
export async function saveUserDictionary(text: string, base: string): Promise<SaveOutcome> {
  const result = await callRpc<{ saved: boolean; conflict?: boolean; error?: string }>(
    "saveUserDictionary",
    { text, base },
  );
  if (result === null) return { ok: false, conflict: false, error: "no answer from the plugin server" };
  if (!result.saved) {
    const conflict = result.conflict === true;
    // Show what was saved elsewhere.
    if (conflict) void refreshStatus();
    return { ok: false, conflict, error: result.error ?? "not saved" };
  }
  userDictionarySaves += 1;
  userDictionaryLoaded = true;
  applyUserDictionary(text.trim().length === 0 ? "" : text);
  return { ok: true };
}

/**
 * Reads the collecting switch and the user dictionary from the server. Runs on
 * mount, when the window gets focus back and while the settings section is
 * open, so a change made in another window, in bb's own form field or with
 * `bb plugin config i18n` shows up without a reload. An answer older than one
 * already applied, or from before a save, is dropped.
 */
export async function refreshStatus(): Promise<void> {
  const saves = userDictionarySaves;
  const read = ++statusReads;
  const status = await callRpc<{
    collecting: boolean;
    missingCount: number;
    userDictionary?: string;
  }>("status", null);
  if (status === null || read < statusApplied) return;
  statusApplied = read;
  applyCollecting(status.collecting);
  if (typeof status.userDictionary === "string" && saves === userDictionarySaves) {
    const first = !userDictionaryLoaded;
    userDictionaryLoaded = true;
    applyUserDictionary(status.userDictionary);
    if (first) notify();
  }
}

function readCached(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function cacheList(key: string, text: string): void {
  try {
    if (text === "[]") window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, text);
  } catch {
    // Without localStorage a new window waits for the server's answer.
  }
}

/** A list from a JSON text (the cache, or the server's answer), checked by `parse`. */
function parseListText<T>(text: string, parse: (value: unknown) => T[]): readonly T[] {
  if (text.length === 0) return [];
  try {
    return parse(JSON.parse(text));
  } catch {
    return [];
  }
}

/**
 * Takes the server's lists of plugin names and descriptions. Lists that
 * differ rebuild the translator in place, like a change of the user
 * dictionary.
 */
function applyPluginNames(names: readonly PluginNameEntry[], descriptions: readonly string[]): void {
  const namesText = JSON.stringify(names);
  const descriptionsText = JSON.stringify(descriptions);
  if (namesText === pluginNamesText && descriptionsText === JSON.stringify(pluginDescriptions)) return;
  pluginNamesText = namesText;
  pluginNames = names;
  pluginDescriptions = descriptions;
  cacheList(PLUGIN_NAMES_KEY, namesText);
  cacheList(PLUGIN_DESCRIPTIONS_KEY, descriptionsText);
  if (mounted && activeLocale !== null) switchTo(activeLocale, true, true);
}

/**
 * Asks the server for the names of third-party plugins. Runs on mount, when
 * the window gets focus back, and when the server says the plugins changed
 * (app.tsx); an answer older than one already applied is dropped.
 */
export async function refreshPluginNames(): Promise<void> {
  const read = ++pluginNameReads;
  const result = await callRpc<{ names: unknown; descriptions?: unknown }>("pluginNames", null);
  if (result === null || read < pluginNamesApplied) return;
  pluginNamesApplied = read;
  applyPluginNames(parsePluginNames(result.names), parsePluginDescriptions(result.descriptions));
}

/** Another window or tab may have saved meanwhile. */
function onFocus(): void {
  if (dom.visibilityState(document) === "hidden") return;
  void refreshStatus();
  void refreshPluginNames();
  reportLocale();
}

/** Creates the translator and applies the saved language right away. */
export function mount(): () => void {
  mounted = true;
  if (userDictionaryText.length === 0) {
    const cached = readCachedUserDictionary();
    userDictionaryText = cached;
    userDictionary = parseUserDictionary(cached);
  }
  if (pluginNamesText.length === 0) {
    pluginNames = parseListText(readCached(PLUGIN_NAMES_KEY), parsePluginNames);
    pluginDescriptions = parseListText(readCached(PLUGIN_DESCRIPTIONS_KEY), parsePluginDescriptions);
    pluginNamesText = JSON.stringify(pluginNames);
  }

  void refreshStatus();
  void refreshPluginNames();
  window.addEventListener("focus", onFocus);
  dom.addEventListener(document, "visibilitychange", onFocus);

  apply(getPreference());
  if (dom.hasFocus(document)) reportLocale();
  notify();

  return () => {
    mounted = false;
    window.removeEventListener("focus", onFocus);
    dom.removeEventListener(document, "visibilitychange", onFocus);
    translator?.stop();
    translator = null;
    stopSettingsSearch();
    activeLocale = null;
    notify();
  };
}

/** Changes the language immediately, without reloading the window. */
export function setPreference(preference: LanguagePreference): void {
  persist(preference);
  if (mounted) {
    apply(preference);
    reportLocale();
  }
  notify();
}

export function stats(): TranslatorStats | null {
  return translator?.stats() ?? null;
}

export function isCollecting(): boolean {
  return collecting;
}

export interface MissingRow {
  locale: string;
  text: string;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

/**
 * The most frequent of `locale`'s collected strings, and how many there are;
 * `null` when the plugin server did not answer.
 */
export function fetchMissing(
  locale: Locale,
  limit: number,
): Promise<{ rows: MissingRow[]; total: number } | null> {
  return callRpc<{ rows: MissingRow[]; total?: number }>("listMissing", { locale, limit }).then(
    (result) => (result === null ? null : { rows: result.rows, total: result.total ?? result.rows.length }),
  );
}

/**
 * Turns collecting on or off (the setting `collectMissing`) and applies it
 * at once. Returns why it failed, or `null`.
 */
export async function setCollecting(next: boolean): Promise<string | null> {
  const result = await callRpc<{ saved: boolean; error?: string }>("setCollecting", { collecting: next });
  if (result === null) return "no answer from the plugin server";
  if (!result.saved) return result.error ?? "not saved";
  // Status reads and batch reports still under way may predate the write:
  // drop their answers about collecting.
  statusApplied = statusReads + 1;
  collectingWrites += 1;
  applyCollecting(next);
  return null;
}

/** How many strings were removed; `null` when the plugin server did not answer. */
export function clearMissing(locale: Locale): Promise<number | null> {
  return callRpc<{ removed: number }>("clearMissing", { locale }).then(
    (result) => result?.removed ?? null,
  );
}
