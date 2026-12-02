/**
 * Plural forms through `Intl.PluralRules`, so every language uses its own
 * rules: Russian has one/few/many, German and English have one/other.
 *
 * The plugin's own interface has to be grammatical, otherwise it would be odd
 * to demand quality from the translation.
 */

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

const rulesCache = new Map<string, Intl.PluralRules>();

function rulesFor(locale: string): Intl.PluralRules {
  let rules = rulesCache.get(locale);
  if (rules === undefined) {
    rules = new Intl.PluralRules(locale);
    rulesCache.set(locale, rules);
  }
  return rules;
}

/** The word form that agrees with `count`: «1 строка», «2 строки», «5 строк». */
export function plural(locale: string, count: number, forms: PluralForms): string {
  return forms[rulesFor(locale).select(count)] ?? forms.other;
}

/** The number together with the agreeing word. */
export function pluralize(locale: string, count: number, forms: PluralForms): string {
  return `${count} ${plural(locale, count, forms)}`;
}
