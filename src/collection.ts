/**
 * What the untranslated-strings collection may store, per language
 * (collector.ts): bb's English strings (bb-strings.ts) and the templates,
 * less what the language translates already. Pure: no storage.
 */

import { Collector, NAME_LENGTH } from "./collector.js";
import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, PATTERNS } from "./dictionaries/index.js";
import { hasDictionary } from "./engine.js";
import { compilePatterns } from "./patterns.js";

let strings: ReadonlySet<string> | null = null;

/** bb's English strings as bb writes them: the snapshot. */
export function bbStrings(): ReadonlySet<string> {
  strings ??= new Set(BB_STRINGS);
  return strings;
}

/** The templates of `locale`'s patterns.json, as written. */
export function templatesOf(locale: string): ReadonlySet<string> {
  const texts = new Set<string>();
  if (!hasDictionary(locale)) return texts;
  for (const entry of PATTERNS[locale]) {
    for (const alternative of entry.en.split("|")) texts.add(alternative.trim());
  }
  return texts;
}

/**
 * The collection's view of `locale`: bb's strings and templates, less what
 * `dictionary` (the language's own by default; the window passes its own,
 * with the user's entries) and the language's templates translate. A code
 * without a dictionary keeps bb's strings and templates all the same.
 */
export function createCollector(locale: string, dictionary?: Readonly<Record<string, string>>): Collector {
  if (!hasDictionary(locale)) return new Collector({ strings: bbStrings(), dictionary });
  return new Collector({
    strings: bbStrings(),
    dictionary: dictionary ?? DICTIONARIES[locale],
    patterns: compilePatterns(locale, PATTERNS[locale], { maxNameLength: NAME_LENGTH }),
    translatedTemplates: templatesOf(locale),
  });
}

const collectors = new Map<string, Collector>();

/** `createCollector(locale)`, built once per code: the server's. */
export function collectorFor(locale: string): Collector {
  let collector = collectors.get(locale);
  if (collector === undefined) {
    collector = createCollector(locale);
    collectors.set(locale, collector);
  }
  return collector;
}
