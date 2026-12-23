import { describe, expect, it } from "vitest";

import {
  CONDITIONS,
  compileContext,
  describeCondition,
  MAX_CONTEXT_KEY_LENGTH,
  parseContextEntries,
  type ContextEntry,
  type ContextMarkup,
  type ContextProbe,
} from "./context.js";
import { MAX_STRING_LENGTH } from "./translate.js";

const parse = (entries: unknown, excluded?: ReadonlySet<string>) =>
  parseContextEntries(entries, { lang: "ru", source: "dict/ru/context.json", excluded });

function probe(
  parts: Partial<{
    labels: string[];
    siblings: string[];
    section: string | null;
    row: "lead" | null;
    icons: string[];
    markup: ContextMarkup | null;
    plugin: string | null;
  }>,
): ContextProbe {
  return {
    ancestorAriaLabels: () => parts.labels ?? [],
    siblingTexts: () => parts.siblings ?? [],
    settingsSection: () => parts.section ?? null,
    timelineRowPart: () => parts.row ?? null,
    siblingIcons: () => parts.icons ?? [],
    inMarkup: (markup) => parts.markup === markup,
    plugin: () => parts.plugin ?? null,
  };
}

describe("parseContextEntries", () => {
  it("reads the seven conditions and an optional note", () => {
    expect(
      parse([
        { en: "New", ru: "Новые", ancestorAriaLabel: "New messages", note: " the unread divider " },
        { en: " Clean ", ru: " Без конфликтов ", siblingText: "Mergeability" },
        { en: "Default", ru: "По умолчанию", settingsSection: "  Providers " },
        { en: "Read", ru: "Прочитано", timelineRow: " lead " },
        { en: "open", ru: "открыть", siblingIcon: " ArrowUpRight " },
        { en: "merged", ru: "влит", markup: " github-pr-state " },
        { en: "Image", ru: "Образ", plugin: " environment-modal-sandbox " },
      ]),
    ).toEqual([
      { en: "New", text: "Новые", condition: "ancestorAriaLabel", value: "New messages", note: "the unread divider" },
      { en: "Clean", text: "Без конфликтов", condition: "siblingText", value: "Mergeability" },
      { en: "Default", text: "По умолчанию", condition: "settingsSection", value: "Providers" },
      { en: "Read", text: "Прочитано", condition: "timelineRow", value: "lead" },
      { en: "open", text: "открыть", condition: "siblingIcon", value: "ArrowUpRight" },
      { en: "merged", text: "влит", condition: "markup", value: "github-pr-state" },
      { en: "Image", text: "Образ", condition: "plugin", value: "environment-modal-sandbox" },
    ]);
  });

  it("allows the same key under different conditions", () => {
    const entries = parse([
      { en: "New", ru: "Новые", ancestorAriaLabel: "New messages" },
      { en: "New", ru: "Новый", siblingText: "Plugin" },
      { en: "New", ru: "Новое", ancestorAriaLabel: "Image diff" },
    ]);
    expect(entries).toHaveLength(3);
  });

  it("keeps a translation equal to the English text: English in that place", () => {
    expect(parse([{ en: "Code", ru: "Code", siblingText: "View" }])[0]).toMatchObject({ text: "Code" });
  });

  it.each([
    ["not an array", { en: "New" }, /expected a JSON array/],
    ["not an object", ["New"], /\[0\]: expected an object/],
    ["an unknown field", [{ en: "New", ru: "Новые", ancestorAriaLabel: "x", comment: "y" }], /unknown field "comment"/],
    ["a typo in a condition", [{ en: "New", ru: "Новые", ancestorArialabel: "x" }], /unknown field "ancestorArialabel"/],
    ["another language's field", [{ en: "New", de: "Neu", ancestorAriaLabel: "x" }], /unknown field "de"/],
    ["no translation field", [{ en: "New", ancestorAriaLabel: "x" }], /needs string fields "en" and "ru"/],
    ["an empty translation", [{ en: "New", ru: " ", ancestorAriaLabel: "x" }], /has no translation/],
    ["an empty key", [{ en: " ", ru: "Новые", ancestorAriaLabel: "x" }], /"en" is empty/],
    ["no condition", [{ en: "New", ru: "Новые" }], /exactly one condition .* has 0/],
    [
      "two conditions",
      [{ en: "New", ru: "Новые", ancestorAriaLabel: "x", siblingText: "y" }],
      /exactly one condition .* has 2/,
    ],
    ["an empty condition", [{ en: "New", ru: "Новые", siblingText: "  " }], /siblingText must be a non-empty string/],
    ["a condition that is not text", [{ en: "New", ru: "Новые", settingsSection: 3 }], /settingsSection must be/],
    ["a placeholder", [{ en: "{n} new", ru: "{n} новых", siblingText: "x" }], /templates go to patterns.json/],
    [
      "a placeholder in the translation",
      [{ en: "New", ru: "{name} новых", siblingText: "x" }],
      /the translation has a placeholder/,
    ],
    [
      "a placeholder in the condition",
      [{ en: "New", ru: "Новые", ancestorAriaLabel: "{n} new messages" }],
      /ancestorAriaLabel has a placeholder/,
    ],
    [
      "a {list} in the translation (#122)",
      [{ en: "Explored", ru: "Исследовано: {list}", timelineRow: "lead" }],
      /the translation has a placeholder/,
    ],
    [
      "a {label} in the translation",
      [{ en: "New", ru: "{label} новых", siblingText: "x" }],
      /the translation has a placeholder/,
    ],
    ["a note that is not text", [{ en: "New", ru: "Новые", siblingText: "x", note: 1 }], /"note" must be a string/],
    [
      "a part of a timeline row that is not one",
      [{ en: "Read", ru: "Прочитано", timelineRow: "Read src/app.ts" }],
      /timelineRow must be one of lead, not "Read src\/app.ts"/,
    ],
    ["a part of a timeline row in another case", [{ en: "Read", ru: "Прочитано", timelineRow: "Lead" }], /timelineRow must be one of lead/],
    [
      "an icon's name with a space",
      [{ en: "open", ru: "открыть", siblingIcon: "Arrow Up Right" }],
      /siblingIcon is an icon's name \(data-icon\) without spaces, not "Arrow Up Right"/,
    ],
    [
      "a shape of bb's markup that is not one",
      [{ en: "open", ru: "открыт", markup: "github-badge" }],
      /markup must be one of github-pr-state, github-issue-state, github-review-decision, github-review-state, github-issue-state-choice, github-suggestion-hint, github-list-header, timeline-row-status, mention-relation, account-active, workflow-run-time, queued-sender, not "github-badge"/,
    ],
    [
      "a plugin's id with a space (#407)",
      [{ en: "Image", ru: "Образ", plugin: "Modal sandbox" }],
      /plugin is a plugin's id \(data-bb-plugin\) without spaces, not "Modal sandbox"/,
    ],
    ["a shape of bb's markup in another case", [{ en: "open", ru: "открыт", markup: "GitHub-PR-State" }], /markup must be one of/],
    [
      "a key too long to be a label",
      [{ en: "x".repeat(MAX_CONTEXT_KEY_LENGTH + 1), ru: "y", siblingText: "x" }],
      /longer than 240/,
    ],
  ])("fails on %s", (_name, entries, message) => {
    expect(() => parse(entries)).toThrow(message);
  });

  it("fails on the same key and condition twice, whatever the translations", () => {
    expect(() =>
      parse([
        { en: "New", ru: "Новые", ancestorAriaLabel: "New messages" },
        { en: " New ", ru: "Новое", ancestorAriaLabel: "New  messages" },
      ]),
    ).toThrow(/dict\/ru\/context.json\[1\]: "New" with ancestorAriaLabel "New messages" is listed twice/);
  });

  it("normalizes with the build's own functions", () => {
    const [entry] = parseContextEntries([{ en: "Don&apos;t", ru: "Не&nbsp;надо", siblingText: "x" }], {
      lang: "ru",
      source: "context.json",
      normalize: (value) => value.replace("&apos;", "'").trim(),
      clean: (value) => value.replace("&nbsp;", " ").trim(),
    });
    expect(entry).toMatchObject({ en: "Don't", text: "Не надо" });
  });

  it("fails on a key that dict/exclude.json keeps English", () => {
    expect(() => parse([{ en: "and", ru: "и", siblingText: "x" }], new Set(["and"]))).toThrow(
      /\[0\]: "and" is a sentence fragment in dict\/exclude.json/,
    );
    expect(parse([{ en: "And", ru: "И", siblingText: "x" }], new Set(["and"]))).toHaveLength(1);
  });

  it("uses the translator's length limit", () => {
    expect(MAX_CONTEXT_KEY_LENGTH).toBe(MAX_STRING_LENGTH);
  });
});

describe("compileContext", () => {
  const entries: ContextEntry[] = [
    { en: "New", text: "Новые", condition: "ancestorAriaLabel", value: "New messages" },
    { en: "New", text: "Новый", condition: "siblingText", value: "Plugin" },
    { en: "Default", text: "По умолчанию", condition: "settingsSection", value: "Providers" },
    { en: "Read", text: "Прочитано", condition: "timelineRow", value: "lead" },
    { en: "open", text: "открыть", condition: "siblingIcon", value: "ArrowUpRight" },
    { en: "open", text: "открыт", condition: "markup", value: "github-pr-state" },
    { en: "open", text: "открыта", condition: "markup", value: "github-issue-state" },
    { en: "Image", text: "Образ", condition: "plugin", value: "environment-modal-sandbox" },
  ];

  it("is null without entries", () => {
    expect(compileContext([])).toBeNull();
  });

  it("resolves the first entry whose condition holds", () => {
    const rules = compileContext(entries)!;
    expect(rules.size).toBe(8);
    expect(rules.has("New")).toBe(true);
    expect(rules.has("Settings")).toBe(false);
    expect(rules.resolve("New", probe({ labels: ["Thread", "New messages"] }))).toBe("Новые");
    expect(rules.resolve("New", probe({ siblings: ["Plugin"] }))).toBe("Новый");
    expect(rules.resolve("New", probe({ labels: ["New messages"], siblings: ["Plugin"] }))).toBe("Новые");
    expect(rules.resolve("Default", probe({ section: "Providers" }))).toBe("По умолчанию");
    expect(rules.resolve("Read", probe({ row: "lead" }))).toBe("Прочитано");
    expect(rules.resolve("open", probe({ icons: ["Clock", "ArrowUpRight"] }))).toBe("открыть");
    expect(rules.resolve("open", probe({ markup: "github-pr-state" }))).toBe("открыт");
    expect(rules.resolve("open", probe({ markup: "github-issue-state" }))).toBe("открыта");
    expect(rules.resolve("Image", probe({ plugin: "environment-modal-sandbox" }))).toBe("Образ");
  });

  it("answers nothing where no condition holds", () => {
    const rules = compileContext(entries)!;
    expect(rules.resolve("New", probe({ labels: ["New message"], siblings: ["Plugins"] }))).toBeUndefined();
    expect(rules.resolve("Default", probe({ section: "Appearance" }))).toBeUndefined();
    expect(rules.resolve("Settings", probe({ section: "Providers" }))).toBeUndefined();
    expect(rules.resolve("Read", probe({ labels: ["Timeline"], siblings: ["src/app.ts"] }))).toBeUndefined();
    expect(rules.resolve("Read", probe({ row: null }))).toBeUndefined();
    // Another icon, an icon's name as a sibling's text, another case.
    expect(rules.resolve("open", probe({ icons: ["ArrowUp"], siblings: ["ArrowUpRight"] }))).toBeUndefined();
    expect(rules.resolve("open", probe({ icons: ["arrowupright"] }))).toBeUndefined();
    expect(rules.resolve("Open", probe({ icons: ["ArrowUpRight"] }))).toBeUndefined();
    // Another shape, a shape's name as a sibling's text, another case.
    expect(rules.resolve("open", probe({ markup: "github-review-state" }))).toBeUndefined();
    expect(rules.resolve("open", probe({ siblings: ["github-pr-state"] }))).toBeUndefined();
    expect(rules.resolve("Open", probe({ markup: "github-pr-state" }))).toBeUndefined();
    // Another plugin, no plugin, the plugin's id as a sibling's text (#407).
    expect(rules.resolve("Image", probe({ plugin: "bb--skills" }))).toBeUndefined();
    expect(rules.resolve("Image", probe({}))).toBeUndefined();
    expect(rules.resolve("Image", probe({ siblings: ["environment-modal-sandbox"] }))).toBeUndefined();
  });

  it("reads the DOM only as far as an entry needs", () => {
    let asked = 0;
    const counting: ContextProbe = {
      *ancestorAriaLabels() {
        asked += 1;
        yield "New messages";
        throw new Error("read past the match");
      },
      siblingTexts: () => {
        throw new Error("not needed");
      },
      settingsSection: () => {
        throw new Error("not needed");
      },
      timelineRowPart: () => {
        throw new Error("not needed");
      },
      siblingIcons: () => {
        throw new Error("not needed");
      },
      inMarkup: () => {
        throw new Error("not needed");
      },
      plugin: () => {
        throw new Error("not needed");
      },
    };
    expect(compileContext(entries)!.resolve("New", counting)).toBe("Новые");
    expect(asked).toBe(1);
  });

  it("drops the keys of the user's own entries: they apply everywhere", () => {
    const rules = compileContext(entries, { New: "Новинка" })!;
    expect(rules.has("New")).toBe(false);
    expect(rules.has("Default")).toBe(true);
    expect(compileContext(entries, { New: "Новинка", Default: "Обычно", Read: "Читать", open: "открыть", Image: "Изображение" })).toBeNull();
    // The user's "open" means every "open", the GitHub plugin's badges too.
    expect(compileContext(entries, { open: "открыть" })!.has("open")).toBe(false);
  });

  it("does not take a user entry named like an object property for one", () => {
    expect(compileContext(entries, {})!.size).toBe(8);
    expect(compileContext([{ ...entries[0]!, en: "constructor" }], {})!.has("constructor")).toBe(true);
  });
});

describe("describeCondition", () => {
  it("names every condition in words", () => {
    expect(CONDITIONS.map((condition) => describeCondition({ condition, value: "X" }))).toEqual([
      'inside an element with aria-label "X"',
      'next to "X"',
      'in the settings section "X"',
      "as the X of a timeline row",
      'next to the icon "X"',
      'as the word of bb\'s markup "X"',
      'in the plugin "X"',
    ]);
    expect(describeCondition({ condition: "timelineRow", value: "lead" })).toBe("as the lead of a timeline row");
  });
});
