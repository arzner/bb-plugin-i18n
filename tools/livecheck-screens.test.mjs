import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import { TRAILING_PUNCTUATION } from "../src/translate.ts";
import { DATA_LINE_LABELS } from "../src/approval-card.ts";
import { PATTERNS, ROWS } from "../src/dictionaries/index.ts";
import { patternsFor } from "../src/engine.ts";
import {
  APPROVAL_DATA_LABELS,
  DEFAULT_ROUTES,
  EXPERIMENTS,
  FULL_DESCRIPTION,
  OPEN_MENUS,
  ROUTE_STEPS,
  cssString,
  exactText,
  menuItems,
  readSelect,
  routeSteps,
  spellingsOf,
  approvalLineEntries,
  countsAsEnglish,
  LAYOUTS,
  OVERLAYS,
  PLUGIN_DETAILS,
  PHONE_HEADER_SELECTOR,
  UNCLIPPED_SELECTOR,
  unclippedIn,
  PHONE_WIDTH,
  coveringOverlay,
  isClipped,
  overlaysFor,
  pageScript,
  recordOriginals,
  listSources,
  rowSlotEntries,
  templatePairSources,
  translationMatcher,
  screenRoutes,
  slug,
  templateSources,
  translatedMatcher,
} from "./livecheck-screens.mjs";

describe("screenRoutes", () => {
  it("checks every default route when none is given", () => {
    const routes = screenRoutes([]);
    expect(routes).toEqual(DEFAULT_ROUTES);
    expect(routes).toHaveLength(25);
    expect(routes).toContain("/settings/plugins/i18n");
  });

  it("checks the settings of the experiments the throwaway bb turns on (#328)", () => {
    expect(DEFAULT_ROUTES).toContain("/settings/plugins/account-pool");
    expect(DEFAULT_ROUTES).toContain("/settings/plugins/bb--harness");
    expect(EXPERIMENTS).toEqual({
      experiments: ["bbHarness", "mcpGateway"],
      plugins: ["account-pool", "workflows", "agent-annotations"],
    });
  });

  it("checks the pages of the plugins it turns on, with their Capabilities (#363)", () => {
    for (const route of ["/plugins/workflows", "/plugins/agent-annotations", "/plugins/bb--mcp-gateway"]) {
      expect(DEFAULT_ROUTES).toContain(route);
      expect(ROUTE_STEPS[route].screen, route).toBe(PLUGIN_DETAILS);
      expect(ROUTE_STEPS[route].shows, route).toContain("Capabilities");
    }
    // Agent Annotations' mention provider: its row's label, beside "Mentions with @".
    expect(ROUTE_STEPS["/plugins/agent-annotations"].shows).toEqual(["Capabilities", "Skill this plugin adds to your agents", "Browser annotations"]);
    expect(ROUTE_STEPS["/plugins/workflows"].shows).toContain("Run and inspect durable BB workflows");
    expect(ROUTE_STEPS["/plugins/workflows"].expand).toBe(FULL_DESCRIPTION);
    expect(ROUTE_STEPS["/plugins/bb--mcp-gateway"].expand).toBe(FULL_DESCRIPTION);
    expect(EXPERIMENTS.plugins).toEqual(expect.arrayContaining(["workflows", "agent-annotations"]));
    expect(EXPERIMENTS.experiments).toContain("mcpGateway");
  });

  it("checks only the routes given, in their order", () => {
    expect(screenRoutes(["/automations", "/"])).toEqual(["/automations", "/"]);
  });

  it("gives every default route its own screen name", () => {
    const names = DEFAULT_ROUTES.map(slug);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("slug", () => {
  it("names a screen after its route", () => {
    expect(slug("/")).toBe("home");
    expect(slug("/settings/appearance")).toBe("settings_appearance");
    expect(slug("/extensions/plugins?view=installed")).toBe("extensions_plugins_view_installed");
    expect(slug("/threads/thr_ab12")).toBe("threads_thr_ab12");
  });
});

describe("templateSources", () => {
  const regexes = (text) => templateSources([{ en: "?", text }]).map((source) => new RegExp(source));

  it("turns every plural form into an anchored regex", () => {
    const [one, many] = regexes("{n} Projekt|{n} Projekte");
    expect(one.test("1 Projekt")).toBe(true);
    expect(many.test("1.234 Projekte")).toBe(true);
    expect(many.test("12 Projekte mehr")).toBe(false);
    expect(one.test("x Projekt")).toBe(false);
  });

  it("lets a name slot take a name of up to 240 characters, as src/patterns.ts", () => {
    const [regex] = regexes("Auf {name}");
    expect(regex.test("Auf my-laptop")).toBe(true);
    expect(regex.test(`Auf ${"x".repeat(80)}`)).toBe(true);
    expect(regex.test(`Auf ${"x".repeat(240)}`)).toBe(true);
    expect(regex.test(`Auf ${"x".repeat(241)}`)).toBe(false);
    expect(regex.test("Auf  ")).toBe(false);
  });

  it("lets a label slot take a translated label of any length", () => {
    const [regex] = regexes("{label} · gekoppelt {label2}");
    expect(regex.test("Offline · zuletzt online vor 3 Std. · macOS · gekoppelt vor 2 Min.")).toBe(true);
    expect(regex.test(`${"x".repeat(80)} · gekoppelt gestern`)).toBe(true);
    expect(regex.test(" · gekoppelt gestern")).toBe(false);
  });

  it("escapes the text around the slots", () => {
    const [regex] = regexes("{n2} (von {n}) Dateien?");
    expect(regex.test("2 (von 3) Dateien?")).toBe(true);
    expect(regex.test("2 xvon 3) Dateien")).toBe(false);
  });
});

describe("translatedMatcher", () => {
  const translated = translatedMatcher({
    list: ["Einstellungen", "设置", "关"],
    punctuation: TRAILING_PUNCTUATION.source,
    sources: templateSources([{ en: "{n} project|{n} projects", text: "{n} Projekt|{n} Projekte" }]),
  });

  it("knows dictionary values, with a trailing mark too", () => {
    expect(translated("Einstellungen")).toBe(true);
    expect(translated("Einstellungen:")).toBe(true);
    expect(translated("Einstellungen...")).toBe(true);
    expect(translated("设置：")).toBe(true);
    expect(translated("关")).toBe(true);
  });

  it("knows template output", () => {
    expect(translated("12 Projekte")).toBe(true);
  });

  it("does not take English or partial text for a translation", () => {
    expect(translated("Settings")).toBe(false);
    expect(translated("Einstellungen öffnen")).toBe(false);
    expect(translated("")).toBe(false);
  });
});

describe("countsAsEnglish", () => {
  it("counts words", () => {
    expect(countsAsEnglish("Settings")).toBe(true);
    expect(countsAsEnglish("Open in editor")).toBe(true);
    expect(countsAsEnglish("OK")).toBe(true);
  });

  it("skips single characters, numbers, paths and lowercase tokens", () => {
    for (const text of ["a", "", "12:40", "—", "/home/user", "C:\\dev", "v0.51.0", "claude-code", "gpt-5"]) {
      expect(countsAsEnglish(text), text).toBe(false);
    }
  });
});

describe("isClipped", () => {
  const box = (extra) => ({
    clientWidth: 100,
    scrollWidth: 100,
    clientHeight: 20,
    scrollHeight: 20,
    overflowX: "hidden",
    textOverflow: "clip",
    overflowY: "hidden",
    ...extra,
  });

  it("passes a label that fits, give or take a pixel of rounding", () => {
    expect(isClipped(box())).toBe(false);
    expect(isClipped(box({ scrollWidth: 101, scrollHeight: 21 }))).toBe(false);
  });

  it("finds a label cut on the right", () => {
    expect(isClipped(box({ scrollWidth: 102 }))).toBe(true);
    expect(isClipped(box({ scrollWidth: 140, overflowX: "visible", textOverflow: "ellipsis" }))).toBe(true);
  });

  it("does not count wider content that stays visible", () => {
    expect(isClipped(box({ scrollWidth: 140, overflowX: "visible" }))).toBe(false);
  });

  it("does not count a label the user can scroll sideways", () => {
    for (const overflowX of ["auto", "scroll"]) {
      expect(isClipped(box({ scrollWidth: 140, overflowX })), overflowX).toBe(false);
    }
    expect(isClipped(box({ scrollWidth: 140, overflowX: "clip" }))).toBe(true);
  });

  it("finds a label cut at the bottom unless it shows or scrolls", () => {
    expect(isClipped(box({ scrollHeight: 40 }))).toBe(true);
    for (const overflowY of ["visible", "auto", "scroll"]) {
      expect(isClipped(box({ scrollHeight: 40, overflowY })), overflowY).toBe(false);
    }
  });
});

describe("layouts", () => {
  it("checks desktop, a narrow desktop for clipping, and a touch phone", () => {
    expect(LAYOUTS.map(({ kind }) => kind)).toEqual(["full", "clip", "phone"]);
    expect(LAYOUTS[2]).toMatchObject({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
    expect(PHONE_WIDTH).toBe(390);
  });
});

describe("translationMatcher", () => {
  const isTranslation = translationMatcher({
    entries: [["Settings", "Einstellungen"], ["Error", "错误"], ["New", "Новое"], ["New", "Новые"]],
    punctuation: TRAILING_PUNCTUATION.source,
    templatePairs: templatePairSources([{ en: "{n} thread|{n} threads", text: "{n} Thread|{n} Threads" }]),
  });

  it("accepts what the plugin writes", () => {
    expect(isTranslation("Settings", "Einstellungen")).toBe(true);
    expect(isTranslation("Settings:", "Einstellungen:")).toBe(true);
    expect(isTranslation("Error:", "错误：")).toBe(true);
    expect(isTranslation("1 thread", "1 Thread")).toBe(true);
    expect(isTranslation("12 threads", "12 Threads")).toBe(true);
  });

  it("accepts every translation of a key that has context entries", () => {
    expect(isTranslation("New", "Новое")).toBe(true);
    expect(isTranslation("New", "Новые")).toBe(true);
    expect(isTranslation("New:", "Новые:")).toBe(true);
    expect(isTranslation("New", "Новая")).toBe(false);
  });

  it("rejects other text that only looks like a translation", () => {
    expect(isTranslation("Settings:", "Einstellungen?")).toBe(false);
    expect(isTranslation("1 thread", "999 Threads")).toBe(false);
    expect(isTranslation("Git", "Einstellungen")).toBe(false);
  });
});

describe("rowSlotEntries", () => {
  const rows = [
    {
      en: "__BB_NODE_A__Waiting for approval__BB_NODE_B__to run__BB_FIXED_C__",
      text: "__BB_NODE_A__Ожидание одобрения __BB_NODE_B__на запуск __BB_FIXED_C__",
    },
    {
      en: "__BB_NODE_A__Its__BB_NODE_B__{n} child thread__BB_NODE_C__will be deleted too.|__BB_NODE_A__Its__BB_NODE_B__{n} child threads__BB_NODE_C__will be deleted too.",
      text: "__BB_NODE_A__该对话的__BB_NODE_B__{n} 个子对话__BB_NODE_C__也将被删除。",
    },
    {
      en: "__BB_NODE_A__Waiting for approval__BB_NODE_B__to use__BB_FIXED_C__",
      text: "__BB_NODE_A__使用の承認を待っています：__BB_NODE_B____BB_FIXED_C__",
    },
    {
      en: "__BB_NODE_A__Listed__BB_NODE_B__files in {name}",
      text: "__BB_NODE_A__ファイル一覧を取得しました：__BB_NODE_B__{name}",
    },
  ];
  const slots = rowSlotEntries(rows);

  it("pairs each translated slot with its English, one per spelling and form", () => {
    expect(slots).toContainEqual({ en: "Waiting for approval", text: "Ожидание одобрения" });
    expect(slots).toContainEqual({ en: "to run", text: "на запуск" });
    expect(slots).toContainEqual({ en: "{n} child thread", text: "{n} 个子对话" });
    expect(slots).toContainEqual({ en: "{n} child threads", text: "{n} 个子对话" });
    expect(slots.filter(({ en }) => en === "Its")).toEqual([{ en: "Its", text: "该对话的" }]);
  });

  it("leaves out fixed and empty slots, and slots of placeholders alone", () => {
    expect(slots.some(({ en, text }) => en === "" || text === "")).toBe(false);
    expect(slots.some(({ en }) => en === "to use")).toBe(false);
    expect(slots).toContainEqual({ en: "Listed", text: "ファイル一覧を取得しました：" });
    expect(slots.some(({ en }) => en === "files in {name}")).toBe(false);
    const isTranslated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(slots) });
    expect(isTranslated("Settings")).toBe(false);
  });

  it("makes a row piece count as translated in the page and in the clipping check", () => {
    const isTranslated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(slots) });
    expect(isTranslated("на запуск")).toBe(true);
    expect(isTranslated("3 个子对话")).toBe(true);
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources(slots),
    });
    expect(isTranslation("to run", "на запуск")).toBe(true);
    expect(isTranslation("3 child threads", "3 个子对话")).toBe(true);
    expect(isTranslation("to run", "на изменение")).toBe(false);
  });
});

describe("rowSlotEntries of search rows (#113)", () => {
  const rows = [
    { en: "__BB_NODE_A__Searched __BB_NODE_B__for {name}", text: "__BB_NODE_A__Выполнен поиск __BB_NODE_B__«{name}»" },
    {
      en: "__BB_NODE_A__Searched __BB_NODE_B__for {name} in {name2}",
      text: "__BB_NODE_A__検索しました：__BB_NODE_B__{name2} 内の「{name}」",
    },
  ];
  const slots = rowSlotEntries(rows);

  it("counts a value in the language's quotes as translated", () => {
    expect(slots).toContainEqual({ en: "for {name}", text: "«{name}»" });
    const isTranslated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(slots) });
    expect(isTranslated("«useState»")).toBe(true);
    expect(isTranslated("useState")).toBe(false);
  });

  it("accepts a translation that puts the numbers of two values in another order", () => {
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources(slots),
    });
    expect(isTranslation("for TODO42 in lib/v2", "lib/v2 内の「TODO42」")).toBe(true);
    expect(isTranslation("for TODO42 in lib/v2", "lib/v3 内の「TODO42」")).toBe(false);
  });
});

describe("list slots (#122)", () => {
  const patterns = [
    { en: "{n} file|{n} files", text: "{n} Datei|{n} Dateien" },
    { en: "{n} search|{n} searches", text: "{n} Suche|{n} Suchen" },
    { en: "Step {n}", text: "Schritt {n}" },
    { en: "Explored {list}", text: "Erkundet: {list}" },
  ];
  const rows = [{ en: "__BB_NODE_A__Explored __BB_NODE_B__{list}", text: "__BB_NODE_A__Erkundet: __BB_NODE_B__{list}" }];
  const entries = [...patterns, ...rowSlotEntries(rows)];
  const isTranslated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(entries) });

  it("count a list of translated counts as translated, alone and in a template", () => {
    expect(rowSlotEntries(rows)).toContainEqual({ en: "{list}", text: "{list}" });
    expect(isTranslated("2 Dateien, 1 Suche")).toBe(true);
    expect(isTranslated("Erkundet: 1 Datei, 2 Suchen, 3 Dateien")).toBe(true);
    expect(isTranslated("Erkundet: 1 Datei")).toBe(true);
  });

  it("take no English counts, no other text and no count without a count template", () => {
    expect(isTranslated("2 files, 1 search")).toBe(false);
    expect(isTranslated("Erkundet: 2 files")).toBe(false);
    expect(isTranslated("Settings")).toBe(false);
    expect(isTranslated("Schritt 3, 1 Suche")).toBe(false);
  });

  it("join Chinese and Japanese counts with 、", () => {
    const ja = [
      { en: "{n} file|{n} files", text: "{n}個のファイル" },
      { en: "{n} search|{n} searches", text: "{n}回の検索" },
      { en: "Explored {list}", text: "探索しました：{list}" },
    ];
    const translated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(ja) });
    expect(translated("探索しました：2個のファイル、1回の検索")).toBe(true);
    // The plugin joins an item that ends in kana or Han with 、 only (#260 review).
    expect(translated("探索しました：2個のファイル, 1回の検索")).toBe(false);
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources(ja),
    });
    expect(isTranslation("Explored 2 files, 1 search", "探索しました：2個のファイル、1回の検索")).toBe(true);
    expect(isTranslation("Explored 2 files, 1 search", "探索しました：2個のファイル, 1回の検索")).toBe(false);
    // An item that ends in Latin text takes ", " in Japanese too.
    const mixed = [...ja, { en: "{n} pull request|{n} pull requests", text: "{n}件の PR" }];
    const both = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(mixed) });
    expect(both("探索しました：2件の PR, 1回の検索")).toBe(true);
    expect(both("探索しました：2件の PR、1回の検索")).toBe(false);
  });

  it("let the clipping check put the English list back", () => {
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources(entries),
    });
    expect(isTranslation("2 files, 1 search", "2 Dateien, 1 Suche")).toBe(true);
    expect(isTranslation("Explored 2 files, 1 search", "Erkundet: 2 Dateien, 1 Suche")).toBe(true);
    expect(isTranslation("Explored 2 files, 1 search", "Erkundet: 2 Dateien, 3 Suchen")).toBe(false);
    expect(isTranslation("Explored 2 files, ran 1 command", "Erkundet: 2 Dateien, 1 Suche")).toBe(false);
    // The plugin joins German counts with a comma only; bb, English ones too.
    expect(isTranslation("Explored 2 files, 1 search", "Erkundet: 2 Dateien、1 Suche")).toBe(false);
    expect(isTranslation("Explored 2 files、1 search", "Erkundet: 2 Dateien, 1 Suche")).toBe(false);
  });

  it("take their items from the language's count templates, as the plugin, not from other entries", () => {
    const rowSlots = rowSlotEntries([
      {
        en: "__BB_NODE_A__Its __BB_NODE_B__{n} child thread __BB_NODE_C__will be deleted too.",
        text: "__BB_NODE_A__Seine __BB_NODE_B__{n} Unter-Thread __BB_NODE_C__wird ebenfalls gelöscht.",
      },
    ]);
    const all = [...patterns, { en: "{n}m ago|{n} min ago", text: "vor {n} Min." }];
    const lists = listSources(all);
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources([...all, ...rowSlots], lists),
    });
    // "{n} child thread" is a row's slot, no template: no item of a list.
    expect(isTranslation("Explored 2 files, 1 child thread", "Erkundet: 2 Dateien, 1 Unter-Thread")).toBe(false);
    // "{n} min ago" is a count template, "{n}m ago" a spelling that is none.
    expect(isTranslation("Explored 2 files, 1 min ago", "Erkundet: 2 Dateien, vor 1 Min.")).toBe(true);
    expect(isTranslation("Explored 2 files, 1m ago", "Erkundet: 2 Dateien, vor 1 Min.")).toBe(false);
  });
});

describe("list slots of the shipped dictionaries (#122)", () => {
  it.each(Object.keys(PATTERNS))("count what the plugin writes for a mixed header as translated in %s", (locale) => {
    const patterns = PATTERNS[locale];
    const slots = rowSlotEntries(ROWS[locale]);
    const lists = listSources(patterns);
    const isTranslated = translatedMatcher({
      list: [],
      punctuation: TRAILING_PUNCTUATION.source,
      sources: templateSources([...patterns, ...slots], lists.text),
    });
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources([...patterns, ...slots], lists),
    });
    const matcher = patternsFor(locale);
    for (const english of ["Explored 2 files, 1 search", "Exploring 1 file, 2 searches, 5 lists"]) {
      const header = matcher.translate(english);
      expect(header, english).not.toBeNull();
      expect(isTranslated(header), header).toBe(true);
      expect(isTranslation(english, header), header).toBe(true);
      const counts = english.replace(/^\S+ /, "");
      const piece = matcher.translateList(counts);
      expect(isTranslated(piece), piece).toBe(true);
      expect(isTranslation(counts, piece), piece).toBe(true);
    }
  });
});

describe("approvalLineEntries", () => {
  const patterns = [
    { en: "Action: {name}", text: "Действие: {name}" },
    { en: "Item: {name}", text: " Элемент: {name} " },
    { en: "Tool: {name}", text: "Инструмент" },
    { en: "{name} section actions", text: "Действия раздела {name}" },
  ];

  it("knows the labels the plugin translates by themselves", () => {
    expect(APPROVAL_DATA_LABELS).toEqual(DATA_LINE_LABELS);
  });

  it("turns each data line's template into one whose value takes any length", () => {
    expect(approvalLineEntries(patterns)).toEqual([
      { en: "Action: {label}", text: "Действие: {label}" },
      { en: "Item: {label}", text: "Элемент: {label}" },
    ]);
  });

  it("counts a line with a long value as translated, and knows its English", () => {
    // Longer than any template's name, 240 characters since #141.
    const value = `Read /home/someone/${"a-folder-with-a-long-name/".repeat(10)}notes.txt`;
    expect(value.length).toBeGreaterThan(240);
    const entries = [...patterns.slice(0, 1), ...approvalLineEntries(patterns)];
    const translated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(entries) });
    expect(translated(`Действие: ${value}`)).toBe(true);
    expect(translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(patterns.slice(0, 1)) })(`Действие: ${value}`)).toBe(false);
    const isTranslation = translationMatcher({ entries: [], punctuation: TRAILING_PUNCTUATION.source, templatePairs: templatePairSources(entries) });
    expect(isTranslation(`Action: ${value}`, `Действие: ${value}`)).toBe(true);
  });
});

describe("recordOriginals", () => {
  it("does nothing outside a page", () => {
    expect(recordOriginals(() => true)).toBeInstanceOf(WeakMap);
  });
});

describe("pageScript", () => {
  it("installs the same functions in a page without Node or this module", () => {
    const window = {};
    runInNewContext(
      pageScript({
        list: ["Einstellungen"],
        punctuation: TRAILING_PUNCTUATION.source,
        sources: templateSources([{ en: "{n} project|{n} projects", text: "{n} Projekt|{n} Projekte" }]),
      }),
      { window },
    );
    expect(window.__i18nTranslated("Einstellungen:")).toBe(true);
    expect(window.__i18nTranslated("3 Projekte")).toBe(true);
    expect(window.__i18nTranslated("Settings")).toBe(false);
    expect(window.__i18nEnglish("Settings")).toBe(true);
    expect(window.__i18nEnglish("v1.2.3")).toBe(false);
    const box = { clientWidth: 50, scrollWidth: 80, clientHeight: 20, scrollHeight: 20, overflowX: "hidden" };
    expect(window.__i18nClipped({ ...box, textOverflow: "clip", overflowY: "hidden" })).toBe(true);
    expect(window.__i18nTranslation("Settings", "Einstellungen")).toBe(false);
    expect(typeof window.__i18nOriginals.get).toBe("function");
  });

  it("installs the translation check with the dictionary pairs", () => {
    const window = {};
    runInNewContext(
      pageScript({
        list: ["Einstellungen"],
        punctuation: TRAILING_PUNCTUATION.source,
        sources: [],
        entries: [["Settings", "Einstellungen"]],
        templatePairs: [],
      }),
      { window, WeakMap },
    );
    expect(window.__i18nTranslation("Settings:", "Einstellungen:")).toBe(true);
    expect(window.__i18nTranslation("Settings", "Einstellung")).toBe(false);
  });

  it("keeps quotes, backslashes and line separators in dictionary values intact", () => {
    const window = {};
    const tricky = ['Sag "Hallo"', "C:\\Pfad", "a\u2028b", "</script>"];
    runInNewContext(pageScript({ list: tricky, punctuation: "^$", sources: [] }), { window });
    for (const text of tricky) expect(window.__i18nTranslated(text), text).toBe(true);
  });
});

describe("coveringOverlay", () => {
  // jsdom has no layout (its window is 1024×768): an element is rendered
  // unless inside [data-hidden], at the top left unless it gives data-left.
  function page(html) {
    const { document } = new JSDOM(`<!doctype html><body>${html}</body>`).window;
    for (const element of document.querySelectorAll("*")) {
      const left = Number(element.closest("[data-left]")?.dataset.left ?? 0);
      element.getClientRects = () => (element.closest("[data-hidden]") ? [] : [{ width: 10, height: 10 }]);
      element.getBoundingClientRect = () => ({ left, top: 0, right: left + 300, bottom: 600, width: 300, height: 600 });
    }
    return document;
  }

  // The stepper of bb 0.51's first-run guide, as the plugin leaves it in German.
  const guide = `
    <header><nav aria-label="Einrichtungsschritte">
      <button type="button" aria-label="Agent">1</button>
      <button type="button" aria-current="step" aria-label="Projekte">2</button>
      <button type="button" disabled aria-label="Plugins">3</button>
    </nav></header>
    <h1>Projekte hinzufügen</h1>`;
  const dialog = `<div role="dialog" aria-labelledby="t"><h2 id="t">Neue Version verfügbar</h2></div>`;
  const app = `<nav><button aria-current="page">Einstellungen</button></nav><main>Einstellungen</main>`;

  it("finds the first-run guide on every screen, in any language, with its step", () => {
    expect(coveringOverlay(overlaysFor(false), page(guide))).toBe("the first-run guide (Projekte)");
    expect(coveringOverlay(overlaysFor(true), page(guide + dialog))).toBe("the first-run guide (Projekte)");
  });

  it("finds a dialog only on a route that was just opened", () => {
    expect(coveringOverlay(overlaysFor(true), page(app + dialog))).toBe("a dialog (Neue Version verfügbar)");
    expect(coveringOverlay(overlaysFor(true), page(app + '<div role="alertdialog"></div>'))).toBe("a dialog");
    // The drawer and the thread menu are dialogs the check opens itself.
    expect(coveringOverlay(overlaysFor(false), page(app + dialog))).toBeNull();
  });

  it("leaves the app alone, and overlays that are not rendered", () => {
    expect(coveringOverlay(overlaysFor(true), page(app))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(`${app}<div data-hidden>${guide}${dialog}</div>`))).toBeNull();
  });

  it("leaves dialogs alone that are hidden by style", () => {
    const hidden = (style) => `<div role="dialog" aria-label="Versteckt" style="${style}"><p>Einstellungen</p></div>`;
    expect(coveringOverlay(overlaysFor(true), page(app + hidden("visibility: hidden")))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + hidden("opacity: 0")))).toBeNull();
    // Chrome's own test, where there is one.
    const document = page(app + hidden(""));
    document.querySelector('[role="dialog"]').checkVisibility = () => false;
    expect(coveringOverlay(overlaysFor(true), document)).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + hidden("opacity: 0.5")))).toBe("a dialog (Versteckt)");
  });

  it("finds the guide by its root when the stepper is not there", () => {
    const root = '<div data-testid="onboarding"><h1>Projekte hinzufügen</h1></div>';
    expect(coveringOverlay(overlaysFor(false), page(root))).toBe("the first-run guide (Projekte hinzufügen)");
    expect(coveringOverlay(overlaysFor(false), page(`<div data-testid="onboarding">${guide}</div>`))).toBe(
      "the first-run guide (Projekte)",
    );
  });

  it("leaves the phone's closed sidebar drawer alone: inert, closed, beside the screen", () => {
    const drawer = (attributes) =>
      `<div role="dialog" aria-modal="true" aria-label="Seitenleiste" data-sidebar="panel" ${attributes}>` +
      '<div data-sidebar="sidebar">Einstellungen</div></div>';
    expect(coveringOverlay(overlaysFor(true), page(app + drawer('inert data-state="closed"')))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + drawer('data-state="closed"')))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + drawer("inert")))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + drawer('data-left="-300"')))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + drawer('data-left="1024"')))).toBeNull();
    expect(coveringOverlay(overlaysFor(true), page(app + drawer('data-state="open"')))).toBe("a dialog (Seitenleiste)");
  });

  it("leaves the route's screen alone when it is a dialog or inside one (#363)", () => {
    // bb 0.52's phone layout opens a plugin's details as a shelf over the catalog.
    const shelf = '<div role="dialog" aria-modal="true" aria-labelledby="h" data-testid="secondary-panel-shelf" data-state="full"><h2 id="h">Plugin-Details</h2></div>';
    expect(coveringOverlay(overlaysFor(true), page(app + shelf))).toBe("a dialog (Plugin-Details)");
    expect(coveringOverlay(overlaysFor(true, PLUGIN_DETAILS), page(app + shelf))).toBeNull();
    // A dialog that holds the screen is the screen too.
    const holder = `<div role="dialog" aria-label="Halter"><div id="thread-detail-secondary-panel">Fähigkeiten</div></div>`;
    expect(coveringOverlay(overlaysFor(true, PLUGIN_DETAILS), page(app + holder))).toBeNull();
    // Any other dialog still covers it, also one on top of the shelf.
    expect(coveringOverlay(overlaysFor(true, PLUGIN_DETAILS), page(app + shelf + dialog))).toBe("a dialog (Neue Version verfügbar)");
    // And the first-run guide covers every screen.
    expect(coveringOverlay(overlaysFor(true, PLUGIN_DETAILS), page(guide + shelf))).toBe("the first-run guide (Projekte)");
    expect(overlaysFor(true, PLUGIN_DETAILS).filter(({ except }) => except).map(({ name }) => name)).toEqual(["a dialog"]);
    expect(overlaysFor(false, PLUGIN_DETAILS).some(({ except }) => except)).toBe(false);
    // In the page too, from the function's source.
    const inPage = runInNewContext(`(${coveringOverlay})`, { document: page(app + shelf) });
    expect(inPage(overlaysFor(true, PLUGIN_DETAILS))).toBeNull();
  });

  it("keeps the guide checked on every screen and runs in the page without this module", () => {
    expect(OVERLAYS.filter(({ always }) => always).map(({ name }) => name)).toEqual([
      "the first-run guide",
      "the first-run guide",
    ]);
    const document = page(guide);
    // page.evaluate gets the function's source and runs it in the page.
    const inPage = runInNewContext(`(${coveringOverlay})`, { document });
    expect(inPage(overlaysFor(false))).toBe("the first-run guide (Projekte)");
  });
});

describe("ROUTE_STEPS (#328)", () => {
  const steps = Object.entries(ROUTE_STEPS);
  const named = steps.flatMap(([route, { selects = [], panels = [] }]) =>
    [...selects, ...panels].map(({ name }) => `${slug(route)}-${name}`),
  );

  it("are steps of default routes, and a route without any has none", () => {
    for (const [route] of steps) expect(DEFAULT_ROUTES).toContain(route);
    expect(routeSteps("/settings/plugins/account-pool")).toBe(ROUTE_STEPS["/settings/plugins/account-pool"]);
    expect(routeSteps("/settings/appearance")).toBeNull();
  });

  it("name every screen of their own once, apart from the routes and the phone screens", () => {
    expect(named).toEqual([
      "settings_plugins_account_pool-selection",
      "settings_plugins_bb_harness-tools",
      "settings_plugins_bb_harness-key",
    ]);
    const screens = new Set([...DEFAULT_ROUTES.map(slug), "drawer", "thread-menu"]);
    for (const name of named) expect(screens.has(name)).toBe(false);
  });

  it("give every select and panel the labels and selectors they need", () => {
    const { document } = new JSDOM("<!doctype html><body></body>").window;
    for (const [, { screen, expand, selects = [], panels = [] }] of steps) {
      if (screen) expect(() => document.querySelectorAll(screen)).not.toThrow();
      if (expand) expect(() => document.querySelectorAll(expand)).not.toThrow();
      for (const { label, name } of selects) {
        expect(label).toMatch(/^[A-Z]/);
        expect(name).toMatch(/^[a-z]+$/);
      }
      for (const { open, close, within, panel, name } of panels) {
        expect(open).toMatch(/^[A-Z]/);
        expect(close).toMatch(/^[A-Z]/);
        expect(name).toMatch(/^[a-z]+$/);
        expect(() => document.querySelectorAll(`${within}, ${panel}`)).not.toThrow();
      }
    }
  });

  it("look for bb's English labels", () => {
    const snapshot = new Set(
      readFileSync(new URL("../dict/source/bb-app.jsonl", import.meta.url), "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line).en),
    );
    for (const [, { shows = [], seeded = [], selects = [], panels = [] }] of steps) {
      const labels = [...shows, ...seeded, ...selects.map(({ label }) => label), ...panels.flatMap(({ open, close }) => [open, close])];
      for (const label of labels) expect(snapshot.has(label), label).toBe(true);
    }
    expect(ROUTE_STEPS["/settings/plugins/account-pool"].shows).toEqual(["Quota switch threshold"]);
    expect(ROUTE_STEPS["/settings/plugins/account-pool"].seeded).toEqual(["Rotate"]);
  });

  it("expand the Advanced section of Account Pooler, not its menus or an open section", () => {
    const { document } = new JSDOM(`<!doctype html><body>
      <div data-bb-plugin="account-pool">
        <button id="selection" aria-label="Account selection" aria-haspopup="menu" aria-expanded="false">Stay until limit</button>
        <button id="advanced" aria-expanded="false" data-state="closed">Advanced</button>
        <button id="open" aria-expanded="true" data-state="open">Open already</button>
        <button id="add" aria-haspopup="menu" aria-expanded="false">Add account</button>
      </div>
      <button id="elsewhere" aria-expanded="false">Projects</button>
    </body>`).window;
    const { expand } = ROUTE_STEPS["/settings/plugins/account-pool"];
    expect([...document.querySelectorAll(expand)].map(({ id }) => id)).toEqual(["advanced"]);
  });
});

describe("PLUGIN_DETAILS and FULL_DESCRIPTION (#363)", () => {
  // A plugin's page as bb 0.52 renders it: the catalog, and its details in
  // the secondary panel (desktop) or the shelf (phone).
  const details = (root) => `
    <main><button id="catalog" aria-expanded="false" aria-controls="c">Kategorie</button></main>
    ${root}
      <button id="actions" aria-label="Workflows actions" aria-haspopup="menu" aria-expanded="false"></button>
      <button id="full" aria-expanded="false" aria-controls="d1">Show full description</button>
      <button id="less" aria-expanded="true" aria-controls="d2">Show less</button>
    </div>`;

  it("find the details in either layout, and only their collapsed descriptions", () => {
    for (const root of ['<div id="thread-detail-secondary-panel">', '<div role="dialog" data-testid="secondary-panel-shelf">']) {
      const { document } = new JSDOM(`<!doctype html><body>${details(root)}</body>`).window;
      expect(document.querySelectorAll(PLUGIN_DETAILS)).toHaveLength(1);
      expect([...document.querySelectorAll(FULL_DESCRIPTION)].map(({ id }) => id)).toEqual(["full"]);
    }
  });
});

describe("UNCLIPPED_SELECTOR (#363)", () => {
  // A plugin's details in either layout, and the catalog beside them.
  const page = (root) =>
    new JSDOM(`<!doctype html><body>
      <main>
        <div data-tab-pill=""><span id="catalog-tab" class="truncate" title="Plugins">Plugins</span></div>
        <a id="view-all" href="/extensions/plugins?shelf=category%3Atasks-and-workflows">Alle anzeigen</a>
      </main>
      ${root}
        <div data-tab-pill=""><button id="close" aria-label="Schließen"></button><span id="tab" class="truncate" title="Fluxos de trabalho">Fluxos de trabalho</span></div>
        <span class="flex min-w-0 items-center gap-2"><span id="publisher" class="min-w-0 truncate">BB Official</span>
          <span class="flex min-w-0 shrink-[100] items-center gap-1">
            <a id="category" href="/extensions/plugins?shelf=category%3Atasks-and-workflows" class="min-w-0 truncate">Aufgaben &amp; Workflows</a></span></span>
        <a id="other" href="/extensions/plugins?shelf=new">Neu</a>
      </div>
      <div data-testid="app-page-header-content-row"><span id="crumb">Plugins</span></div>
    </body>`).window.document;
  const ids = ["catalog-tab", "view-all", "close", "tab", "category", "publisher", "other", "crumb"];

  it("leaves the details' tab title and category link to bb's ellipsis, nothing else", () => {
    for (const root of ['<div id="thread-detail-secondary-panel">', '<div role="dialog" data-testid="secondary-panel-shelf">']) {
      const document = page(root);
      const off = (selector) => ids.filter((id) => document.getElementById(id).closest(selector));
      expect(off(UNCLIPPED_SELECTOR)).toEqual(["tab", "category"]);
      expect(off(unclippedIn(false))).toEqual(["tab", "category"]);
      expect(off(unclippedIn(true))).toEqual(["tab", "category", "crumb"]);
    }
    expect(unclippedIn(true)).toContain(PHONE_HEADER_SELECTOR);
  });
});

describe("OPEN_MENUS", () => {
  const { document } = new JSDOM(`<!doctype html><body>
    <div role="dialog" id="sidebar" data-sidebar="panel" data-state="closed" inert data-vaul-drawer-direction="left">
      <div role="menu" id="sidebar-menu" data-state="closed"></div>
    </div>
    <div role="menu" id="closing" data-state="closed"><div role="menuitem" id="gone">Gone</div></div>
    <div role="menu" id="menu" data-state="open">
      <div role="menuitem" id="stay"><span><span>Bis zum Limit</span><span>Das aktuelle Konto nutzen …</span></span></div>
      <div role="menuitem" id="first">Zurück zum ersten</div>
    </div>
    <div role="dialog" id="drawer" data-persistent-drawer-content data-state="open">
      <h2>Menü</h2><button role="menuitem" id="spread">Last verteilen</button>
    </div>
  </body>`).window;

  it("finds an open menu and the phone's menu drawer, not a closed one or the sidebar drawer", () => {
    expect([...document.querySelectorAll(OPEN_MENUS.join(", "))].map(({ id }) => id)).toEqual(["menu", "drawer"]);
  });

  it("finds the options of the open ones only", () => {
    expect([...document.querySelectorAll(menuItems(OPEN_MENUS))].map(({ id }) => id)).toEqual(["stay", "first", "spread"]);
  });
});

describe("readSelect", () => {
  const { document } = new JSDOM(`<!doctype html><body>
    <button data-livecheck-trigger aria-haspopup="menu"><span class="truncate">
      Bis zum   Limit</span><svg></svg></button>
    <div role="menu" data-state="open">
      <div role="menuitem"><span><span>Bis zum Limit</span><span>Das aktuelle Konto nutzen …</span></span></div>
      <div role="menuitem"> <span><span>Zurück zum ersten</span><span>Immer beim obersten …</span></span></div>
      <div role="menuitem">Code mode only</div>
    </div>
  </body>`).window;

  it("reads the trigger's label and each option's title, spaces squeezed", () => {
    expect(readSelect(["[data-livecheck-trigger]", '[role="menu"] [role="menuitem"]'], document)).toEqual({
      current: "Bis zum Limit",
      titles: ["Bis zum Limit", "Zurück zum ersten", "Code mode only"],
    });
  });

  it("reads only the trigger without an option selector, and nothing without a trigger", () => {
    expect(readSelect(["[data-livecheck-trigger]", null], document)).toEqual({ current: "Bis zum Limit", titles: [] });
    expect(readSelect(["[data-missing]", null], document)).toEqual({ current: null, titles: [] });
  });

  it("runs in the page as its own source", () => {
    const window = new JSDOM(document.documentElement.outerHTML).window;
    const result = runInNewContext(`(${readSelect})(["[data-livecheck-trigger]", null])`, {
      document: window.document,
    });
    expect(result.current).toBe("Bis zum Limit");
  });
});

describe("spellingsOf and exactText", () => {
  it("know a label by its translation, its context translations and its English, once each", () => {
    const dictionary = { Cancel: "Abbrechen", Save: "Save" };
    const context = [
      ["Cancel", "Verwerfen"],
      ["Cancel", "Abbrechen"],
      ["Close", "Schließen"],
    ];
    expect(spellingsOf("Cancel", dictionary, context)).toEqual(["Abbrechen", "Verwerfen", "Cancel"]);
    expect(spellingsOf("Save", dictionary)).toEqual(["Save"]);
    expect(spellingsOf("Use an API key", dictionary, context)).toEqual(["Use an API key"]);
  });

  it("match a whole label only, with the spaces around it, and escape what a regex would read", () => {
    const pattern = exactText(["Abbrechen", "Cancel (1)"]);
    expect(pattern.test(" Abbrechen ")).toBe(true);
    expect(pattern.test("Cancel (1)")).toBe(true);
    expect(pattern.test("Cancel 1")).toBe(false);
    expect(pattern.test("Abbrechen und schließen")).toBe(false);
  });

  it("quote a label for an attribute selector", () => {
    const { document } = new JSDOM('<!doctype html><body><button aria-label=\'Say "hi" \\ bye\'></button></body>').window;
    expect(document.querySelectorAll(`[aria-label="${cssString('Say "hi" \\ bye')}"]`)).toHaveLength(1);
  });
});
