import { describe, expect, it } from "vitest";
import { LOCALES } from "./locale.js";
import { messagesFor, SECTION_TITLE, sectionTitle } from "./messages.js";

describe("settings section title", () => {
  it("is just the English word in English", () => {
    expect(SECTION_TITLE).toBe("Language");
    expect(sectionTitle(null)).toBe("Language");
  });

  it("puts the language's own word before the English one", () => {
    expect(sectionTitle("ru")).toBe("Язык · Language");
    expect(sectionTitle("de")).toBe("Sprache · Language");
    expect(sectionTitle("zh-CN")).toBe("语言 · Language");
    expect(sectionTitle("ja")).toBe("言語 · Language");
    expect(sectionTitle("uk")).toBe("Мова · Language");
  });

  it("has a word of its own for every offered language", () => {
    for (const locale of LOCALES) {
      const word = messagesFor(locale).languageWord;
      expect(word).toBeTruthy();
      expect(word).not.toBe(SECTION_TITLE);
      expect(sectionTitle(locale)).toBe(`${word} · ${SECTION_TITLE}`);
    }
  });
});

describe("Chinese messages", () => {
  const zh = messagesFor("zh-CN");

  it("spaces Latin names and digits off Han text, as Chinese typesetting does", () => {
    expect(zh.autoResolvesTo("Deutsch")).toBe("自动：浏览器语言为 Deutsch。");
    expect(zh.autoResolvesTo("简体中文")).toBe("自动：浏览器语言为简体中文。");
    expect(zh.dictionarySize(5600)).toBe("词典共 5600 条字符串");
    expect(zh.colon + zh.dictionarySize(5600) + zh.comma).toBe("：词典共 5600 条字符串，");
    expect(zh.translatedNow(1, 2)).toBe("当前已翻译 1 个标签和 2 条提示");
  });
});

describe("Japanese messages", () => {
  const ja = messagesFor("ja");

  it("spaces other scripts off Japanese text and keeps counters attached", () => {
    expect(ja.autoResolvesTo("Deutsch")).toBe("自動：ブラウザーの言語は Deutsch です。");
    expect(ja.autoResolvesTo("Русский")).toBe("自動：ブラウザーの言語は Русский です。");
    expect(ja.autoResolvesTo("日本語")).toBe("自動：ブラウザーの言語は日本語です。");
    expect(ja.colon + ja.dictionarySize(3800) + ja.comma).toBe("：辞書の文字列：3800件、");
    expect(ja.translatedNow(1, 2)).toBe("現在の翻訳：ラベル1件、ヒント2件");
    expect(ja.cleared(4)).toBe("4件の文字列をクリアしました");
  });
});

describe("Ukrainian messages", () => {
  const uk = messagesFor("uk");

  it("agrees nouns with the count in all four plural categories", () => {
    expect(uk.dictionarySize(1)).toBe("у словнику 1 рядок");
    expect(uk.dictionarySize(3)).toBe("у словнику 3 рядки");
    expect(uk.dictionarySize(3900)).toBe("у словнику 3900 рядків");
    expect(uk.dictionarySize(1.5)).toBe("у словнику 1.5 рядка");
    expect(uk.translatedNow(21, 2)).toBe("зараз перекладено 21 підпис і 2 підказки");
    expect(uk.cleared(5)).toBe("Очищено: 5 рядків");
  });
});
