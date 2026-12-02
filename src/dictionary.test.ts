import { describe, expect, it } from "vitest";

import { DICTIONARIES, DICTIONARY_SIZES, PATTERNS } from "./dictionaries/index.js";
import { compilePatterns } from "./patterns.js";
import { MAX_STRING_LENGTH, normalizeKey, translateValue } from "./translate.js";

/**
 * Words that start a piece of a sentence rather than a standalone label. Such a
 * key means link text or the tail of a sentence split by a tag leaked into the
 * dictionary: an exact swap would give a half-English string in the wrong
 * grammatical case ("configured from его страницу настроек").
 */
const FRAGMENT_STARTERS = new Set([
  "its",
  "the",
  "on",
  "in",
  "of",
  "at",
  "from",
  "and",
  "or",
  "a",
  "an",
  "to",
  "for",
  "with",
  "by",
]);

for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
  describe(`dictionary ${locale}`, () => {
    it("matches its declared size", () => {
      expect(Object.keys(dictionary)).toHaveLength(
        DICTIONARY_SIZES[locale as keyof typeof DICTIONARY_SIZES],
      );
    });

    it("has normalized keys, otherwise they never match the DOM", () => {
      for (const key of Object.keys(dictionary)) {
        expect(key).toBe(normalizeKey(key));
      }
    });

    it("has no HTML entities in keys or values", () => {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(key).not.toMatch(/&[a-z]+;/);
        expect(value).not.toMatch(/&[a-z]+;/);
      }
    });

    it("has no sentence fragments starting in lowercase", () => {
      const offenders = Object.keys(dictionary).filter((key) => {
        const first = key.split(" ")[0] ?? "";
        return first === first.toLowerCase() && FRAGMENT_STARTERS.has(first);
      });
      expect(offenders).toEqual([]);
    });

    it("compiles every template", () => {
      const templates = PATTERNS[locale as keyof typeof PATTERNS];
      const matcher = compilePatterns(locale, templates);
      expect(matcher.size).toBeGreaterThanOrEqual(templates.length);
    });

    it("keeps templates out of the exact keys", () => {
      for (const key of Object.keys(dictionary)) {
        expect(key).not.toMatch(/\{(?:n|name)\d*\}/);
      }
    });

    it("translates the long settings descriptions over the length limit", () => {
      const long = Object.keys(dictionary).filter((key) => key.length > MAX_STRING_LENGTH);
      expect(long.length).toBeGreaterThan(0);
      for (const key of long) {
        expect(translateValue(dictionary, key)).toBe(dictionary[key]);
      }
    });

    it("never translates a string into itself", () => {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value).not.toBe(key);
        expect(value.trim()).not.toBe("");
      }
    });
  });
}

describe("Russian dictionary", () => {
  it("is the full one carried over from bb-plugin-ru", () => {
    expect(DICTIONARY_SIZES.ru).toBeGreaterThan(3000);
  });
});
