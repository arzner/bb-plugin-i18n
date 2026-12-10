/**
 * Which language the interface is translated into.
 *
 * The user picks a preference: `auto` follows the browser language, `off`
 * keeps bb in English, and a language code forces that language. Only the
 * languages that have a dictionary can be resolved; anything else falls back
 * to English, because a half-filled dictionary of a language nobody asked for
 * is worse than the original.
 */

import { DICTIONARY_SIZES, type DictionaryLocale } from "./dictionaries/index.js";

export type Locale = DictionaryLocale;

/** Every language with a dictionary directory, in the order the UI lists them. */
const ALL_LOCALES: readonly Locale[] = ["ru", "de", "zh-CN", "ja", "uk", "es", "pt-BR", "ko", "zh-TW"];

/**
 * Languages offered to the user: only those whose dictionary has strings. A
 * language whose dictionary is still being written stays hidden, so a German
 * browser on `auto` gets English instead of an empty "translation".
 */
export const LOCALES: readonly Locale[] = ALL_LOCALES.filter(
  (code) => DICTIONARY_SIZES[code] > 0,
);

export type LanguagePreference = "auto" | "off" | Locale;

export const DEFAULT_PREFERENCE: LanguagePreference = "auto";

/** Native names: a user looks for their own language, not its English name. */
export const NATIVE_NAMES: Readonly<Record<Locale, string>> = {
  ru: "Русский",
  de: "Deutsch",
  "zh-CN": "简体中文",
  ja: "日本語",
  uk: "Українська",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  ko: "한국어",
  "zh-TW": "繁體中文",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function isPreference(value: unknown): value is LanguagePreference {
  return value === "auto" || value === "off" || isLocale(value);
}

/** `de-AT` → `de`, `ru_RU` → `ru`, `zh-CN` → `zh`. */
function primarySubtag(tag: string): string {
  return tag.trim().toLowerCase().split(/[-_]/)[0] ?? "";
}

/** Regions whose Chinese is written in Simplified characters. */
const SIMPLIFIED_REGIONS = new Set(["cn", "sg", "my"]);
/** Regions whose Chinese is written in Traditional characters. */
const TRADITIONAL_REGIONS = new Set(["tw", "hk", "mo"]);

/**
 * The script a Chinese browser tag asks for, or `null` when it is not Chinese
 * or leaves the script open. An explicit script wins (`zh-Hans-HK` is
 * Simplified, `zh-Hant-CN` Traditional); without one the region decides:
 * mainland China, Singapore and Malaysia write Simplified, Taiwan, Hong Kong
 * and Macau Traditional. A bare `zh` is Simplified, as browsers in mainland
 * China send it. Another region (`zh-US`) says nothing about the script.
 * Extensions (`zh-CN-u-nu-hanidec`) do not change the script.
 */
function chineseScript(subtags: readonly string[]): "hans" | "hant" | null {
  if (subtags[0] !== "zh") return null;
  let script: string | undefined;
  let region: string | undefined;
  for (const subtag of subtags.slice(1)) {
    if (subtag.length === 1) break; // extension or private use
    if (script === undefined && region === undefined && /^[a-z]{4}$/.test(subtag)) {
      script = subtag;
    } else if (region === undefined && /^(?:[a-z]{2}|\d{3})$/.test(subtag)) {
      region = subtag;
    }
  }
  if (script === "hans" || script === "hant") return script;
  if (script !== undefined) return null;
  if (region === undefined || SIMPLIFIED_REGIONS.has(region)) return "hans";
  return TRADITIONAL_REGIONS.has(region) ? "hant" : null;
}

/**
 * Whether a browser tag asks for Simplified Chinese (see `chineseScript`).
 * Traditional tags never get it: they get `zh-TW` or stay English rather than
 * get the wrong script.
 */
function asksSimplifiedChinese(subtags: readonly string[]): boolean {
  return chineseScript(subtags) === "hans";
}

/**
 * Whether a browser tag asks for Traditional Chinese: `zh-TW`, `zh-HK`,
 * `zh-MO` and any `zh-Hant` tag. Hong Kong and Macau get Taiwan's vocabulary
 * in the right script, as CLDR derives `zh-Hant-HK` from `zh-Hant`. A bare
 * `zh` stays Simplified.
 */
function asksTraditionalChinese(subtags: readonly string[]): boolean {
  return chineseScript(subtags) === "hant";
}

/**
 * Whether a browser tag asks for Brazilian Portuguese: `pt` with the region
 * `BR`, after an optional script (`pt-Latn-BR`); extensions do not matter
 * (`pt-BR-u-nu-latn`). A bare `pt` does not count: a European browser lists it
 * after `pt-PT`, and European and African Portuguese stay English rather than
 * get the Brazilian variant.
 */
function asksBrazilianPortuguese(subtags: readonly string[]): boolean {
  if (subtags[0] !== "pt") return false;
  let index = 1;
  if (/^[a-z]{4}$/.test(subtags[index] ?? "")) index += 1;
  return subtags[index] === "br";
}

/** Codes with a region decide by their own rule rather than by the tag's prefix. */
const SERVED_TAGS: Readonly<Record<string, (subtags: readonly string[]) => boolean>> = {
  "zh-CN": asksSimplifiedChinese,
  "zh-TW": asksTraditionalChinese,
  "pt-BR": asksBrazilianPortuguese,
};

/** Whether a browser language tag (`de-AT`, `zh_CN`) is served by `code`. */
function serves(code: Locale, tag: string): boolean {
  const normalized = tag.trim().toLowerCase().replace(/_/g, "-");
  const served = SERVED_TAGS[code];
  if (served !== undefined) return served(normalized.split("-"));
  if (!code.includes("-")) return primarySubtag(tag) === code;
  const own = code.toLowerCase();
  return normalized === own || normalized.startsWith(`${own}-`);
}

/**
 * Turns a preference into the language to translate into, or `null` for
 * English. `languages` is `navigator.languages` (most preferred first).
 */
export function resolveLocale(
  preference: LanguagePreference,
  languages: readonly string[],
  available: readonly Locale[] = LOCALES,
): Locale | null {
  if (preference === "off") return null;
  if (preference !== "auto") {
    return available.includes(preference) ? preference : null;
  }
  for (const tag of languages) {
    const primary = primarySubtag(tag);
    // English first in the list means the user reads bb as it is.
    if (primary === "en") return null;
    const match = available.find((code) => serves(code, tag));
    if (match !== undefined) return match;
  }
  return null;
}
