/**
 * What the translator of a language is built from: the shipped dictionary,
 * the plugin's own strings that bb renders, the user's entries on top, the
 * compiled templates and the context entries. Shared by the frontend (runtime.ts) and the
 * server's `bb i18n translate`, so both see one engine. Pure: no DOM.
 */

import { compileContext, type ContextRules } from "./context.js";
import { CONTEXT, DICTIONARIES, PATTERNS, type DictionaryLocale } from "./dictionaries/index.js";
import { messagesFor, SECTION_TITLE, sectionTitle } from "./messages.js";
import { compilePatterns, type PatternMatcher } from "./patterns.js";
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
 * form field of the user dictionary setting). They come from the message
 * catalog rather than from the bb dictionaries and win over them.
 */
export function pluginEntries(locale: DictionaryLocale): Readonly<Record<string, string>> {
  const en = messagesFor(null);
  const t = messagesFor(locale);
  return {
    [SECTION_TITLE]: sectionTitle(locale),
    [en.ownLabel]: t.ownLabel,
    [en.ownSettingDescription]: t.ownSettingDescription,
  };
}

const compiledPatterns = new Map<DictionaryLocale, PatternMatcher>();

/** A language's templates, compiled on first use and kept for later calls. */
export function patternsFor(locale: DictionaryLocale): PatternMatcher {
  let matcher = compiledPatterns.get(locale);
  if (matcher === undefined) {
    matcher = compilePatterns(locale, PATTERNS[locale]);
    compiledPatterns.set(locale, matcher);
  }
  return matcher;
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
