import { describe, expect, it } from "vitest";

import { DICTIONARIES, DICTIONARY_SIZES } from "./dictionaries/index.js";
import { isPreference, LOCALES, NATIVE_NAMES, resolveLocale, type Locale } from "./locale.js";

const BOTH: readonly Locale[] = ["ru", "de"];

describe("resolveLocale", () => {
  it("returns English for off, whatever the browser says", () => {
    expect(resolveLocale("off", ["ru-RU"], BOTH)).toBeNull();
  });

  it("forces the chosen language", () => {
    expect(resolveLocale("de", ["ru-RU", "en"], BOTH)).toBe("de");
    expect(resolveLocale("ru", [], BOTH)).toBe("ru");
  });

  it("follows the first supported browser language on auto", () => {
    expect(resolveLocale("auto", ["ru-RU", "en-US"], BOTH)).toBe("ru");
    expect(resolveLocale("auto", ["de-AT", "ru"], BOTH)).toBe("de");
    expect(resolveLocale("auto", ["fr-FR", "de-DE"], BOTH)).toBe("de");
    expect(resolveLocale("auto", ["ru_RU"], BOTH)).toBe("ru");
  });

  it("serves Simplified Chinese to Simplified tags only", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN"];
    for (const tag of ["zh-CN", "zh_CN", "zh", "zh-SG", "zh-Hans", "zh-Hans-CN", "zh-Hans-HK", "zh-CN-u-nu-hanidec"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("zh-CN");
    }
    for (const tag of ["zh-TW", "zh-HK", "zh-MO", "zh-Hant", "zh-Hant-TW", "zh-Hant-CN", "zh-TW-u-nu-hanidec"]) {
      expect(resolveLocale("auto", [tag, "de"], all), tag).toBe("de");
    }
    expect(resolveLocale("auto", ["zh-TW", "en"], all)).toBeNull();
  });

  it("serves Japanese by its primary subtag", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN", "ja"];
    for (const tag of ["ja", "ja-JP", "ja_JP", "JA-jp"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("ja");
    }
    expect(resolveLocale("auto", ["jv", "de"], all)).toBe("de");
  });

  it("serves Ukrainian by its primary subtag", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN", "ja", "uk"];
    for (const tag of ["uk", "uk-UA", "uk_UA", "UK-ua"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("uk");
    }
    expect(resolveLocale("auto", ["uk-UA", "ru-RU"], all)).toBe("uk");
    expect(resolveLocale("auto", ["ru-RU", "uk-UA"], all)).toBe("ru");
  });

  it("serves Spanish to every region by its primary subtag", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN", "ja", "uk", "es"];
    for (const tag of ["es", "es-ES", "es-MX", "es-419", "es_AR", "ES-us"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("es");
    }
    expect(resolveLocale("auto", ["es-419", "en-US"], all)).toBe("es");
    expect(resolveLocale("auto", ["en-US", "es-ES"], all)).toBeNull();
    expect(resolveLocale("auto", ["eu-ES"], all)).toBeNull();
  });

  it("serves Brazilian Portuguese to Brazilian tags only", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN", "ja", "uk", "es", "pt-BR"];
    for (const tag of ["pt-BR", "pt_BR", "PT-br", "pt-Latn-BR", "pt-BR-u-nu-latn"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("pt-BR");
    }
    for (const tag of ["pt", "pt-PT", "pt-AO", "pt-MZ", "pt-Latn-PT", "pt-u-rg-brzzzz"]) {
      expect(resolveLocale("auto", [tag, "de"], all), tag).toBe("de");
    }
    expect(resolveLocale("auto", ["pt-PT", "pt", "en"], all)).toBeNull();
    expect(resolveLocale("auto", ["pt-BR", "pt", "en-US"], all)).toBe("pt-BR");
    expect(resolveLocale("auto", ["en-US", "pt-BR"], all)).toBeNull();
  });

  it("serves Korean by its primary subtag", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN", "ja", "uk", "es", "pt-BR", "ko"];
    for (const tag of ["ko", "ko-KR", "ko_KR", "KO-kr", "ko-Kore-KR"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("ko");
    }
    expect(resolveLocale("auto", ["ko-KR", "ja-JP"], all)).toBe("ko");
    expect(resolveLocale("auto", ["en-US", "ko-KR"], all)).toBeNull();
    expect(resolveLocale("auto", ["kok", "de"], all)).toBe("de");
  });

  it("serves Traditional Chinese to Traditional tags only, and Simplified to the rest", () => {
    const all: readonly Locale[] = ["ru", "de", "zh-CN", "ja", "uk", "es", "pt-BR", "ko", "zh-TW"];
    for (const tag of ["zh-TW", "zh_TW", "zh-HK", "zh-MO", "zh-Hant", "zh-Hant-TW", "zh-Hant-HK", "zh-Hant-CN", "ZH-tw", "zh-TW-u-nu-hanidec"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("zh-TW");
    }
    for (const tag of ["zh", "zh-CN", "zh-SG", "zh-MY", "zh-Hans", "zh-Hans-TW", "zh-Hans-HK", "zh-CN-u-nu-hanidec"]) {
      expect(resolveLocale("auto", [tag], all), tag).toBe("zh-CN");
    }
    // A region that says nothing about the script, or another script, gets neither.
    for (const tag of ["zh-US", "zh-Latn", "zh-Latn-TW"]) {
      expect(resolveLocale("auto", [tag, "de"], all), tag).toBe("de");
    }
    expect(resolveLocale("auto", ["zh-TW", "zh-CN"], all)).toBe("zh-TW");
    expect(resolveLocale("auto", ["zh-CN", "zh-TW"], all)).toBe("zh-CN");
    expect(resolveLocale("auto", ["en-US", "zh-TW"], all)).toBeNull();
    // Without the Traditional dictionary a Traditional tag never falls back to Simplified.
    const simplifiedOnly = all.filter((code) => code !== "zh-TW");
    expect(resolveLocale("auto", ["zh-HK", "zh"], simplifiedOnly)).toBe("zh-CN");
    expect(resolveLocale("auto", ["zh-HK", "en"], simplifiedOnly)).toBeNull();
  });

  it("keeps English when English comes first", () => {
    expect(resolveLocale("auto", ["en-GB", "ru"], BOTH)).toBeNull();
  });

  it("keeps English when no language is supported", () => {
    expect(resolveLocale("auto", ["fr", "ja"], BOTH)).toBeNull();
    expect(resolveLocale("auto", [], BOTH)).toBeNull();
  });
});

describe("preferences", () => {
  it("accepts auto, off and supported languages only", () => {
    expect(isPreference("auto")).toBe(true);
    expect(isPreference("off")).toBe(true);
    for (const code of LOCALES) expect(isPreference(code)).toBe(true);
    expect(isPreference("fr")).toBe(false);
    expect(isPreference(null)).toBe(false);
  });

  it("offers exactly the languages whose dictionary has strings", () => {
    const filled = Object.keys(DICTIONARIES).filter(
      (code) => DICTIONARY_SIZES[code as Locale] > 0,
    );
    expect([...LOCALES].sort()).toEqual(filled.sort());
    for (const code of Object.keys(DICTIONARIES)) {
      expect(NATIVE_NAMES[code as Locale]).toBeTruthy();
    }
  });

  it("never resolves to a language that is not offered", () => {
    expect(resolveLocale("de", [], ["ru"])).toBeNull();
    expect(resolveLocale("auto", ["de-DE", "ru"], ["ru"])).toBe("ru");
  });
});
