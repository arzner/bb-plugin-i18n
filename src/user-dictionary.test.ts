// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DICTIONARIES } from "./dictionaries/index.js";
import { LOCALES, type Locale } from "./locale.js";
import { describeProblem, messagesFor } from "./messages.js";
import { patternsFor } from "./runtime.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";
import {
  overridesFor,
  parseUserDictionary,
  USER_DICTIONARY_MAX_LENGTH,
  withOverrides,
  type UserDictionaryProblem,
} from "./user-dictionary.js";

describe("parsing the user dictionary", () => {
  it("treats blank text as no dictionary, not as an error", () => {
    for (const text of ["", "  ", "\n\t"]) {
      expect(parseUserDictionary(text)).toEqual({ overrides: {}, problems: [] });
    }
  });

  it("reads entries per language code, keys normalized like labels, values trimmed", () => {
    const parsed = parseUserDictionary(
      JSON.stringify({
        ru: { "  New   thread ": " Новая ветка ", Settings: "Опции" },
        "zh-CN": { Settings: "设定" },
      }),
    );
    expect(parsed.problems).toEqual([]);
    expect(parsed.overrides).toEqual({
      ru: { "New thread": "Новая ветка", Settings: "Опции" },
      "zh-CN": { Settings: "设定" },
    });
  });

  it("accepts a language code that has no dictionary yet", () => {
    const parsed = parseUserDictionary(JSON.stringify({ fr: { Settings: "Paramètres" } }));
    expect(parsed.problems).toEqual([]);
    expect(overridesFor(parsed.overrides, "fr")).toEqual({ Settings: "Paramètres" });
  });

  it("drops a language with no entries", () => {
    expect(parseUserDictionary(`{"de": {}}`).overrides).toEqual({});
  });

  const cases: [string, string, UserDictionaryProblem[]][] = [
    ["broken JSON", `{"ru": {"Settings": "Опции",}}`, [{ kind: "syntax", detail: expect.any(String) as unknown as string }]],
    ["an array", `[["Settings", "Опции"]]`, [{ kind: "shape" }]],
    ["a string", `"Опции"`, [{ kind: "shape" }]],
    ["null", `null`, [{ kind: "shape" }]],
    ["flat pairs without a language", `{"Settings": {"x": "y"}}`, [{ kind: "locale", locale: "Settings" }]],
    ["a lowercase region", `{"zh-cn": {"Settings": "设定"}}`, [{ kind: "locale", locale: "zh-cn" }]],
    ["a language that is not an object", `{"ru": "Опции"}`, [{ kind: "shape", locale: "ru" }]],
    ["a language that is an array", `{"ru": ["Опции"]}`, [{ kind: "shape", locale: "ru" }]],
    ["an empty English text", `{"de": {"  ": "Leer"}}`, [{ kind: "key", locale: "de" }]],
    ["an empty translation", `{"de": {"Settings": ""}}`, [{ kind: "value", locale: "de", key: "Settings" }]],
    ["a blank translation", `{"de": {"Settings": "  "}}`, [{ kind: "value", locale: "de", key: "Settings" }]],
    ["a number as translation", `{"de": {"Settings": 1}}`, [{ kind: "value", locale: "de", key: "Settings" }]],
    ["null as translation", `{"de": {"Settings": null}}`, [{ kind: "value", locale: "de", key: "Settings" }]],
    [
      "keys that differ only in whitespace",
      `{"de": {"New thread": "A", "New  thread": "B"}}`,
      [{ kind: "duplicate", locale: "de", key: "New thread" }],
    ],
  ];

  it.each(cases)("reports %s and applies nothing", (_name, text, problems) => {
    const parsed = parseUserDictionary(text);
    expect(parsed.problems).toEqual(problems);
    expect(parsed.overrides).toEqual({});
  });

  it("applies nothing when one entry among good ones is wrong", () => {
    const parsed = parseUserDictionary(
      JSON.stringify({ ru: { Settings: "Опции" }, de: { Settings: 1 } }),
    );
    expect(parsed.problems).toHaveLength(1);
    expect(parsed.overrides).toEqual({});
  });

  it("refuses text over the limit before parsing it", () => {
    const text = JSON.stringify({ ru: { Settings: "x".repeat(USER_DICTIONARY_MAX_LENGTH) } });
    expect(parseUserDictionary(text).problems).toEqual([
      { kind: "tooLong", max: USER_DICTIONARY_MAX_LENGTH },
    ]);
  });

  it("keeps __proto__ and constructor as ordinary entries", () => {
    const parsed = parseUserDictionary(`{"ru": {"__proto__": "Прото", "constructor": "Конструктор"}}`);
    expect(parsed.problems).toEqual([]);
    const entries = overridesFor(parsed.overrides, "ru")!;
    expect(Object.getPrototypeOf(entries)).toBe(Object.prototype);
    expect(Object.keys(entries).sort()).toEqual(["__proto__", "constructor"]);
    const merged = withOverrides({}, entries);
    expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
    expect(translateValue(merged, "__proto__")).toBe("Прото");
    expect(translateValue(merged, "constructor")).toBe("Конструктор");
    expect(({} as Record<string, unknown>)["Прото"]).toBeUndefined();
  });

  it("refuses __proto__ as a language code", () => {
    expect(parseUserDictionary(`{"__proto__": {"Settings": "x"}}`).problems).toEqual([
      { kind: "locale", locale: "__proto__" },
    ]);
  });

  it("words every problem in every language of the settings section", () => {
    const problems: UserDictionaryProblem[] = [
      { kind: "syntax", detail: "Unexpected token" },
      { kind: "tooLong", max: USER_DICTIONARY_MAX_LENGTH },
      { kind: "shape" },
      { kind: "shape", locale: "ru" },
      { kind: "locale", locale: "xx-yy" },
      { kind: "key", locale: "ru" },
      { kind: "value", locale: "ru", key: "Settings" },
      { kind: "duplicate", locale: "ru", key: "Settings" },
    ];
    for (const locale of [null, ...LOCALES]) {
      const t = messagesFor(locale);
      for (const problem of problems) {
        const text = describeProblem(t, problem);
        expect(text.length).toBeGreaterThan(0);
        if ("locale" in problem && problem.locale !== undefined) expect(text).toContain(problem.locale);
        if ("key" in problem) expect(text).toContain(problem.key);
      }
    }
  });
});

/**
 * A key the shipped dictionary of `locale` translates on its own: a plain
 * label, its value non-empty and different from the key.
 */
function shippedKey(locale: Locale): string {
  const dictionary = DICTIONARIES[locale] as Readonly<Record<string, string>>;
  const key = Object.keys(dictionary).find(
    (candidate) =>
      /^[A-Z][a-z]+(?: [a-z]+)?$/.test(candidate) &&
      dictionary[candidate]!.length > 0 &&
      dictionary[candidate] !== candidate,
  );
  if (key === undefined) throw new Error(`no plain label in the ${locale} dictionary`);
  return key;
}

describe.each(LOCALES)("user entries in %s", (locale) => {
  const shipped = DICTIONARIES[locale] as Readonly<Record<string, string>>;
  const key = shippedKey(locale);
  let root: HTMLElement;
  let translator: Translator | null = null;

  beforeEach(() => {
    document.body.innerHTML = "";
    root = document.createElement("div");
    document.body.append(root);
  });

  afterEach(() => {
    translator?.stop();
    translator = null;
  });

  function start(entries: Record<string, string> | undefined): void {
    translator = new Translator({
      dictionary: withOverrides(shipped, entries),
      templates: patternsFor(locale),
      root,
      editorPlaceholders: [],
    });
    translator.start();
  }

  const text = (selector: string) => root.querySelector(selector)?.textContent;

  it("changes nothing without entries", () => {
    expect(withOverrides(shipped, undefined)).toBe(shipped);
  });

  it("win over the shipped translation", () => {
    root.innerHTML = `<button>${key}</button><span>${key}:</span>`;
    start({ [key]: "Mine" });
    expect(text("button")).toBe("Mine");
    expect(text("span")).toBe("Mine:");
  });

  it("add a label the dictionary lacks", () => {
    root.innerHTML = `<button>Zorblax widget</button>`;
    start({ "Zorblax widget": "Mine" });
    expect(text("button")).toBe("Mine");
  });

  it("keep English when the translation is the English text", () => {
    root.innerHTML = `<button>${key}</button><span>${key}:</span>`;
    start({ [key]: key });
    expect(text("button")).toBe(key);
    expect(text("span")).toBe(`${key}:`);
  });

  it("keep English over a template too", () => {
    root.innerHTML = `<span>5 projects</span>`;
    expect(patternsFor(locale).translate("5 projects")).not.toBeNull();
    start({ "5 projects": "5 projects" });
    expect(text("span")).toBe("5 projects");
  });

  it("match whole labels only", () => {
    root.innerHTML = `<p>Open ${key} now</p>`;
    start({ [key]: "Mine" });
    expect(text("p")).toBe(`Open ${key} now`);
  });

  it("stay out of protected subtrees", () => {
    root.innerHTML =
      `<div data-markdown-preview=""><p>${key}</p></div>` +
      `<code>${key}</code>` +
      `<div data-bb-i18n-skip=""><b>${key}</b></div>` +
      `<textarea>${key}</textarea>`;
    start({ [key]: "Mine" });
    expect(text("[data-markdown-preview] p")).toBe(key);
    expect(text("code")).toBe(key);
    expect(text("b")).toBe(key);
    expect(root.querySelector("textarea")!.value).toBe(key);
  });

  it("are written as text, never as markup", () => {
    const markup = `<img src=x onerror="window.__pwned=1"><b>bold</b>`;
    root.innerHTML = `<button>${key}</button><button aria-label="${key}">x</button>`;
    start({ [key]: markup });
    const [label, icon] = root.querySelectorAll("button");
    expect(label!.textContent).toBe(markup);
    expect(icon!.getAttribute("aria-label")).toBe(markup);
    expect(root.querySelector("img")).toBeNull();
    expect(root.querySelector("b")).toBeNull();
  });

  it("go back to English when translation stops", () => {
    root.innerHTML = `<button>${key}</button>`;
    start({ [key]: "Mine" });
    translator!.stop();
    translator = null;
    expect(text("button")).toBe(key);
  });
});
