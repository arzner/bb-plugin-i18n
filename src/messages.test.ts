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
