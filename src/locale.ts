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
const ALL_LOCALES: readonly Locale[] = ["ru", "de"];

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
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function isPreference(value: unknown): value is LanguagePreference {
  return value === "auto" || value === "off" || isLocale(value);
}

/** `de-AT` → `de`, `ru_RU` → `ru`. */
function primarySubtag(tag: string): string {
  return tag.trim().toLowerCase().split(/[-_]/)[0] ?? "";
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
    const match = available.find((code) => code === primary);
    if (match !== undefined) return match;
  }
  return null;
}
