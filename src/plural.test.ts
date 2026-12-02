import { describe, expect, it } from "vitest";

import { plural, pluralize } from "./plural.js";

const RU = { one: "строка", few: "строки", many: "строк", other: "строки" };
const DE = { one: "Eintrag", other: "Einträge" };
const EN = { one: "string", other: "strings" };

describe("plural, Russian", () => {
  it("agrees with one", () => {
    for (const count of [1, 21, 101, 131]) expect(plural("ru", count, RU)).toBe("строка");
  });

  it("agrees with few", () => {
    for (const count of [2, 3, 4, 22, 104]) expect(plural("ru", count, RU)).toBe("строки");
  });

  it("agrees with many", () => {
    for (const count of [0, 5, 9, 10, 11, 14, 19, 25, 100, 111]) {
      expect(plural("ru", count, RU)).toBe("строк");
    }
  });
});

describe("plural, German and English", () => {
  it("uses one only for exactly one", () => {
    expect(plural("de", 1, DE)).toBe("Eintrag");
    expect(plural("en", 1, EN)).toBe("string");
    for (const count of [0, 2, 5, 21, 101]) {
      expect(plural("de", count, DE)).toBe("Einträge");
      expect(plural("en", count, EN)).toBe("strings");
    }
  });
});

describe("pluralize", () => {
  it("joins the number with the word", () => {
    const forms = { one: "подпись", few: "подписи", many: "подписей", other: "подписи" };
    expect(pluralize("ru", 1, forms)).toBe("1 подпись");
    expect(pluralize("ru", 2, forms)).toBe("2 подписи");
    expect(pluralize("ru", 21, forms)).toBe("21 подпись");
    expect(pluralize("ru", 58, forms)).toBe("58 подписей");
    expect(pluralize("de", 3, DE)).toBe("3 Einträge");
  });

  it("falls back to other when a form is missing", () => {
    expect(pluralize("ru", 5, { other: "x" })).toBe("5 x");
  });
});
