/**
 * GENERATED FILE, do not edit by hand. Build: npm run dict
 */

import de from "./de.js";
import ru from "./ru.js";

export const DICTIONARIES = {
  de,
  ru,
} as const satisfies Record<string, Readonly<Record<string, string>>>;

export type DictionaryLocale = keyof typeof DICTIONARIES;

export const DICTIONARY_SIZES: Readonly<Record<DictionaryLocale, number>> = {
  de: 5304,
  ru: 5440,
};
