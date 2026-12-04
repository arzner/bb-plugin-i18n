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
