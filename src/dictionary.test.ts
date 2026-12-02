import { describe, expect, it } from "vitest";

import { DICTIONARIES, DICTIONARY_SIZES } from "./dictionaries/index.js";
import { normalizeKey } from "./translate.js";

/**
 * Слова, с которых начинается кусок предложения, а не самостоятельная подпись.
 * Такой ключ означает, что в словарь просочился текст ссылки или хвост фразы,
 * разрезанной тегом: точная подмена даст полуанглийскую строку в неверном
 * падеже («configured from его страницу настроек»).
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
