/**
 * Shared frontend state of the plugin.
 *
 * The content script and the React slots live in one bundle and one window, so
 * the settings section drives the same translator through this module, without
 * a round trip to the server.
 */

import { DICTIONARIES, DICTIONARY_SIZES, PATTERNS } from "./dictionaries/index.js";
import {
  DEFAULT_PREFERENCE,
  isPreference,
  resolveLocale,
  type LanguagePreference,
  type Locale,
} from "./locale.js";
import { SECTION_TITLE, sectionTitle } from "./messages.js";
import { compilePatterns, type PatternMatcher } from "./patterns.js";
import { Translator, type TranslatorStats } from "./translator.js";
import {
  overridesFor,
  parseUserDictionary,
  withOverrides,
  type ParsedUserDictionary,
} from "./user-dictionary.js";

const PREFERENCE_KEY = "bb-plugin-i18n:language";
/**
 * The last user dictionary text the server reported. The setting lives on the
 * server; this copy lets a new window translate with the user's entries from
 * the first pass instead of flashing the shipped ones until the server answers.
 */
const USER_DICTIONARY_KEY = "bb-plugin-i18n:user-dictionary";
const RPC_BASE = "/api/v1/plugins/i18n/rpc";

let mounted = false;
let translator: Translator | null = null;
let activeLocale: Locale | null = null;
let collecting = false;
const listeners = new Set<() => void>();
const compiledPatterns = new Map<Locale, PatternMatcher>();
let userDictionaryText = "";
/** Bumped by every save, so an older server answer cannot undo it. */
let userDictionarySaves = 0;
let userDictionary: ParsedUserDictionary = parseUserDictionary("");

/** A language's templates, compiled on first use and kept for later switches. */
export function patternsFor(locale: Locale): PatternMatcher {
  let matcher = compiledPatterns.get(locale);
  if (matcher === undefined) {
    matcher = compilePatterns(locale, PATTERNS[locale]);
    compiledPatterns.set(locale, matcher);
  }
  return matcher;
}

export { DICTIONARY_SIZES };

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
 * The bundled dictionary plus the title of the plugin's own settings section,
 * which comes from the message catalog rather than from the bb dictionaries,
 * with the user's own entries for `locale` on top.
 */
export function dictionaryFor(locale: Locale): Readonly<Record<string, string>> {
  return withOverrides(
    { ...DICTIONARIES[locale], [SECTION_TITLE]: sectionTitle(locale) },
    overridesFor(userDictionary.overrides, locale),
  );
}

/**
 * Puts the translator in line with the preference: reverts the old language
 * (if any) and applies the new one. Switching never needs a window reload.
 * `force` rebuilds the translator of the same language, for a dictionary that
 * changed under it.
 */
function apply(preference: LanguagePreference, force = false): void {
  const next = resolveLocale(preference, browserLanguages());
  if (!force && next === activeLocale && (next === null || translator !== null)) return;

  translator?.stop();
  translator = null;
  activeLocale = next;

  if (next !== null) {
    const locale = next;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      collectMissing: collecting,
      onMissing: (keys) => {
        void callRpc<{ accepted: number; collecting: boolean }>("reportMissing", {
          locale,
          strings: [...keys].slice(0, 200),
        }).then((result) => {
          if (result === null) return;
          // The server owns the collecting switch: turned off there, we stop.
          applyCollecting(result.collecting);
        });
      },
    });
    translator.start();
  }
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
  if (mounted && activeLocale !== null && !sameOverrides(previous, userDictionary, activeLocale)) {
    apply(getPreference(), true);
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

/**
 * Saves the user dictionary on the server and applies it at once. Resolves to
 * `null` when saved, or to the reason it was not.
 */
export async function saveUserDictionary(text: string): Promise<string | null> {
  const result = await callRpc<{ saved: boolean; error?: string }>("saveUserDictionary", {
    text,
  });
  if (result === null) return "no answer from the plugin server";
  if (!result.saved) return result.error ?? "not saved";
  userDictionarySaves += 1;
  applyUserDictionary(text.trim().length === 0 ? "" : text);
  return null;
}

/**
 * Reads the collecting switch and the user dictionary from the server. Runs on
 * mount and when the settings section opens, so a change made with
 * `bb plugin config i18n` shows up there without a reload.
 */
export async function refreshStatus(): Promise<void> {
  const saves = userDictionarySaves;
  const status = await callRpc<{
    collecting: boolean;
    missingCount: number;
    userDictionary?: string;
  }>("status", null);
  if (status === null) return;
  applyCollecting(status.collecting);
  if (typeof status.userDictionary === "string" && saves === userDictionarySaves) {
    applyUserDictionary(status.userDictionary);
  }
}

/** Creates the translator and applies the saved language right away. */
export function mount(): () => void {
  mounted = true;
  if (userDictionaryText.length === 0) {
    const cached = readCachedUserDictionary();
    userDictionaryText = cached;
    userDictionary = parseUserDictionary(cached);
  }

  void refreshStatus();

  apply(getPreference());
  notify();

  return () => {
    mounted = false;
    translator?.stop();
    translator = null;
    activeLocale = null;
    notify();
  };
}

/** Changes the language immediately, without reloading the window. */
export function setPreference(preference: LanguagePreference): void {
  persist(preference);
  if (mounted) apply(preference);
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

export function fetchMissing(locale: Locale, limit: number): Promise<MissingRow[]> {
  return callRpc<{ rows: MissingRow[] }>("listMissing", { locale, limit }).then(
    (result) => result?.rows ?? [],
  );
}

export function clearMissing(locale: Locale): Promise<number> {
  return callRpc<{ removed: number }>("clearMissing", { locale }).then(
    (result) => result?.removed ?? 0,
  );
}
