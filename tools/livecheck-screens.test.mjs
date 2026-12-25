import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import { PROTECTED_BESIDES_QUEUED_ROW, PROTECTED_SELECTOR, TRAILING_PUNCTUATION, translateValue } from "../src/translate.ts";
import { queuedArea } from "../src/queued-status.ts";
import { DATA_LINE_LABELS } from "../src/approval-card.ts";
import { CONTEXT, DICTIONARIES, GITHUB_LIST_TIME, NAME_HINTS, PATTERNS, ROWS } from "../src/dictionaries/index.ts";
import { dictionaryFor, githubListTimeFor, nameHintsFor, patternsFor, rowsFor } from "../src/engine.ts";
import * as patternsModule from "../src/patterns.ts";
import * as rowsModule from "../src/rows.ts";
import * as namesModule from "../src/name-hints.ts";
import * as queuedModule from "../src/queued-status.ts";
import * as statusModule from "../src/summary-status.ts";
import { thirdPartyDescriptions } from "../src/plugin-names.ts";
import { engineSource, queuedSource } from "./livecheck-engine.mjs";
import { GITHUB_ROUTES } from "./livecheck-github.mjs";
import {
  APPROVAL_DATA_LABELS,
  DEFAULT_ROUTES,
  EXPERIMENTS,
  FULL_DESCRIPTION,
  GITHUB_LIST_HEADER,
  OPEN_MENUS,
  ROUTE_STEPS,
  cssString,
  exactText,
  menuItems,
  readSelect,
  routeSteps,
  spellingsOf,
  strayDescriptions,
  thirdPartyScript,
  thirdPartyTexts,
  OWN_PLUGIN_ID,
  approvalLineEntries,
  countsAsEnglish,
  LAYOUTS,
  OVERLAYS,
  PLUGIN_DETAILS,
  PHONE_HEADER_SELECTOR,
  UNCLIPPED_SELECTOR,
  unclippedIn,
  PHONE_WIDTH,
  PLACEHOLDER_FIELDS,
  clippedPlaceholder,
  inEnglishLayout,
  placeholderBox,
  coveringOverlay,
  clipSize,
  isClipped,
  overlaysFor,
  pageInputs,
  pageScript,
  recordOriginals,
  listSources,
  rowSlotEntries,
  rowLayoutEntries,
  layoutMatcher,
  recordLayoutOriginals,
  nameHintMatcher,
  summaryMatcher,
  summarySources,
  templatePairSources,
  translationMatcher,
  screenRoutes,
  checksQueue,
  queuedStatusClips,
  catalogDescriptions,
  QUEUE_SCREEN_STEPS,
  QUEUE_STATUSES,
  QUEUE_SCREENS,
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

describe("clipSize (#382)", () => {
  const box = (extra) => ({
    clientWidth: 461,
    scrollWidth: 461,
    clientHeight: 40,
    scrollHeight: 40,
    overflowX: "hidden",
    textOverflow: "clip",
    overflowY: "hidden",
    ...extra,
  });

  it("gives a label cut on the right its widths", () => {
    expect(clipSize(box({ clientWidth: 40, scrollWidth: 80 }), isClipped)).toEqual({ width: 40, needed: 80 });
    // Taller content it shows is no cut.
    expect(clipSize(box({ clientWidth: 40, scrollWidth: 80, scrollHeight: 60, overflowY: "visible" }), isClipped)).toEqual({
      width: 40,
      needed: 80,
    });
  });

  it("gives a label a line clamp cuts its heights too: its widths are the same", () => {
    // A skills.sh description two lines high whose German needs three.
    expect(clipSize(box({ scrollHeight: 60 }), isClipped)).toEqual({
      width: 461,
      needed: 461,
      height: 40,
      neededHeight: 60,
      widthCut: false,
    });
    expect(clipSize(box({ scrollHeight: 41 }), isClipped)).toEqual({ width: 461, needed: 461 });
  });

  it("gives a label cut both ways all four", () => {
    expect(clipSize(box({ clientWidth: 40, scrollWidth: 80, scrollHeight: 60 }), isClipped)).toEqual({
      width: 40,
      needed: 80,
      height: 40,
      neededHeight: 60,
      widthCut: true,
    });
  });

  it("tells a label its height cuts that scrolls sideways from one cut both ways", () => {
    // overflow-x: auto shows the rest of a wide text; only its height cuts it.
    expect(clipSize(box({ clientWidth: 82, scrollWidth: 88, clientHeight: 20, scrollHeight: 40, overflowX: "auto" }), isClipped)).toEqual({
      width: 82,
      needed: 88,
      height: 20,
      neededHeight: 40,
      widthCut: false,
    });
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

describe("rowLayoutEntries and layoutMatcher (#383, review of #458)", () => {
  it("are the row pieces the plugin empties or writes as a value alone, which count for nothing", () => {
    const ru = rowLayoutEntries(ROWS.ru);
    const ja = rowLayoutEntries(ROWS.ja);
    expect(ru).toContainEqual({ en: "selected", text: "" });
    expect(ja).toContainEqual({ en: "files in {name}", text: "{name}" });
    // None of them is a slot that tells a translation.
    for (const [locale, layout] of [["ru", ru], ["ja", ja]]) {
      const counted = new Set(rowSlotEntries(ROWS[locale]).map(({ en, text }) => JSON.stringify([en, text])));
      expect(layout.filter(({ en, text }) => counted.has(JSON.stringify([en, text])))).toEqual([]);
    }
  });

  it("pairs a piece only with the slot's translation of the same values", () => {
    const isPiece = layoutMatcher([
      { en: "selected", text: "" },
      { en: "files in {name}", text: "{name}" },
      { en: "{n} files", text: "{n}" },
    ]);
    expect(isPiece("selected", "")).toBe(true);
    expect(isPiece("files in src", "src")).toBe(true);
    expect(isPiece("files in src", "lib")).toBe(false);
    expect(isPiece("3 files", "3")).toBe(true);
    expect(isPiece("3 files", "4")).toBe(false);
    // A count grouped as the browser writes it (the squeezed no-break space, an apostrophe).
    expect(isPiece("1 000 files", "1 000")).toBe(true);
    expect(isPiece("1’000 files", "1’000")).toBe(true);
    expect(isPiece("Settings", "")).toBe(false);
  });

  it("are recorded for the copy apart from the translations, beside a translation of the same write only", async () => {
    const { document } = new JSDOM(
      "<!doctype html><body><p><span>Listed</span> <span>files in src</span> <span>later</span></p><div>Archive<span> found</span></div></body>",
    ).window;
    const record = runInNewContext(`(${recordLayoutOriginals})`, { document, MutationObserver: document.defaultView.MutationObserver, WeakMap });
    const isTranslation = (before, after) =>
      (before === "Listed" && after === "ファイル一覧を取得しました：") || (before === "Archive" && after === "Archivieren");
    const layout = record(layoutMatcher([{ en: "files in {name}", text: "{name}" }, { en: "found", text: "" }]), isTranslation);
    const [lead, space, rest, , other] = document.querySelector("p").childNodes;
    const later = other.firstChild;
    // The plugin's write of the row: its pieces at once.
    lead.firstChild.data = "ファイル一覧を取得しました：";
    rest.firstChild.data = "src";
    space.data = "";
    later.data = "sooner";
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(layout.get(rest.firstChild)).toEqual({ original: "files in src", written: "src" });
    expect(layout.get(space)).toEqual({ original: " ", written: "" });
    expect(layout.get(later)).toBeUndefined();
    // bb empties a text of its own after the plugin translated the one beside it (review of #458).
    const archive = document.querySelector("div").firstChild;
    const found = document.querySelector("div span").firstChild;
    archive.data = "Archivieren";
    await new Promise((resolve) => setTimeout(resolve, 0));
    found.data = "";
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(layout.get(found)).toBeUndefined();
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
      { en: "Explored {list}", text: "探索：{list}" },
    ];
    const translated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(ja) });
    expect(translated("探索：2個のファイル、1回の検索")).toBe(true);
    // The plugin joins an item that ends in kana or Han with 、 only (#260 review).
    expect(translated("探索：2個のファイル, 1回の検索")).toBe(false);
    const isTranslation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources(ja),
    });
    expect(isTranslation("Explored 2 files, 1 search", "探索：2個のファイル、1回の検索")).toBe(true);
    expect(isTranslation("Explored 2 files, 1 search", "探索：2個のファイル, 1回の検索")).toBe(false);
    // An item that ends in Latin text takes ", " in Japanese too.
    const mixed = [...ja, { en: "{n} pull request|{n} pull requests", text: "{n}件の PR" }];
    const both = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: templateSources(mixed) });
    expect(both("探索：2件の PR, 1回の検索")).toBe(true);
    expect(both("探索：2件の PR、1回の検索")).toBe(false);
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

const { compilePatterns, workSummaryRules } = patternsModule;
/** The engine as the page has it: src/patterns.ts, src/rows.ts, src/name-hints.ts and src/queued-status.ts (tools/livecheck-engine.mjs). */
const ENGINE = { patterns: patternsModule, rows: rowsModule, names: namesModule, queued: queuedModule, status: statusModule };
const ENGINE_SOURCE = engineSource(fileURLToPath(new URL("..", import.meta.url)));

describe("engineSource (#280)", () => {
  it("is the plugin's engine, runnable in the page", () => {
    const engine = runInNewContext(`(${ENGINE_SOURCE})()`, {});
    expect(Object.keys(engine.patterns)).toEqual(expect.arrayContaining(Object.keys(patternsModule)));
    expect(Object.keys(engine.rows)).toEqual(expect.arrayContaining(Object.keys(rowsModule)));
    // A row's hint with bb's tail (#464): the module the translator reads it with.
    expect(Object.keys(engine.status)).toEqual(expect.arrayContaining(Object.keys(statusModule)));
    expect(engine.status.rowHintTail("Read file (3s, error)", "Read file")).toEqual({ duration: "3s", status: "error" });
    const templates = [
      { en: "{n} file|{n} files", text: "{n} Datei|{n} Dateien" },
      { en: "{list}", text: "{list}" },
      { en: "Explored {list}", text: "Erkundet: {list}" },
      { en: "Ran {n} command|Ran {n} commands", text: "Ausgeführt: {n} Befehl|Ausgeführt: {n} Befehle" },
    ];
    const english = "Explored 2 files, ran 1 command";
    const inPage = engine.patterns.compilePatterns("de", templates, { workSummaries: true });
    expect(inPage.match(english)?.text).toBe("Erkundet: 2 Dateien; ausgeführt: 1 Befehl");
    expect(inPage.match(english)?.text).toBe(compilePatterns("de", templates, { workSummaries: true }).match(english)?.text);
  });

  it("keeps the modules strict, as they are", () => {
    const engine = runInNewContext(`(${ENGINE_SOURCE})()`, {});
    // A strict function's caller cannot be read.
    expect(() => engine.patterns.compilePatterns.caller).toThrow(/strict mode/);
    expect(() => engine.rows.compileRows.caller).toThrow(/strict mode/);
  });
});

describe("queuedSource and the page's protected areas (#352)", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const wait = (id, status, { failed = false, icon = "TimeSchedule" } = {}) =>
    `<span data-queued-message-wait=""${failed ? ' data-queued-message-failed=""' : ""}><svg data-icon="${icon}"></svg>` +
    `<span id="${id}" class="min-w-0 truncate">${status}</span><span id="${id}-countdown" class="shrink-0 tabular-nums">· in 5m</span></span>`;
  const cell = (id, text) => `<div id="${id}" class="min-w-0 flex-1 overflow-hidden text-foreground" title="${text}"><span class="truncate">${text}</span></div>`;
  const retry = (id, text) => `<div class="min-w-0 flex-1 overflow-hidden text-foreground"><span id="${id}" class="truncate" title="${text}">${text}</span></div>`;
  const row = (inner, attributes = "") => `<li data-queued-message-row=""${attributes}>${inner}</li>`;
  const markup =
    `<header>${wait("header-wait", "Geplant")}</header><ul>` +
    row(cell("cell", "Deploy") + wait("wait", "Geplant") + `<span id="from" class="shrink-0">From</span>`) +
    row(cell("cell-2", "Deploy") + wait("failed", "ssh exited 1", { failed: true, icon: "AlertCircle" })) +
    row(retry("retry", "Fortsetzen") + wait("retry-wait", "attempt 1", { icon: "RotateCcw" })) +
    row(retry("retry-2", "Fortsetzen") + wait("superseded", "Nicht gesendet", { icon: "AlertCircle" })) +
    row(cell("cell-3", "Deploy") + wait("skipped", "Geplant"), ' data-bb-i18n-skip=""') +
    row(cell("cell-4", "Deploy") + `<div data-queued-message-processing=""><span id="sending" class="min-w-0 truncate">Wird gesendet…</span></div>`) +
    `</ul><pre id="code">npm test</pre><p id="label">Einstellungen</p>`;

  it("tells a protected area in the page as the plugin does", () => {
    const { window } = new JSDOM(`<!doctype html><body>${markup}</body>`);
    const { document, MutationObserver } = window;
    const areas = { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW };
    const protection = { source: queuedSource(root), areas };
    const script = pageScript({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: [], protection });
    runInNewContext(script, { window, document, MutationObserver, WeakMap });
    const elements = [...document.body.querySelectorAll("*")];
    expect(elements.length).toBeGreaterThan(30);
    for (const element of elements) {
      expect(window.__i18nProtected(element), element.outerHTML).toBe(queuedArea(element, areas));
    }
    const at = (id) => window.__i18nProtected(document.getElementById(id));
    // bb's words in a row are scored and measured, the rest of the row
    // not: the countdown and a retry's status by their place (#390), and a
    // "From" outside a sender's line is none (#389).
    expect(["wait", "sending", "retry", "superseded", "header-wait", "label", "wait-countdown", "retry-wait"].map(at)).toEqual([
      false, false, false, false, false, false, false, false,
    ]);
    expect(["cell", "from", "failed", "skipped", "code"].map(at)).toEqual([true, true, true, true, true]);
  });

  it("is none without the plugin's module", () => {
    const window = {};
    runInNewContext(pageScript({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: [] }), { window, WeakMap });
    expect(window.__i18nProtected).toBeNull();
  });

  it("is a module without imports, as the page needs: src/dom.ts, its one import, inlined", () => {
    expect(queuedSource(root)).not.toMatch(/\brequire\(/);
    expect(queuedSource(root)).toContain("exports.hidesMembers = hidesMembers;");
    const queued = runInNewContext(queuedSource(root), {});
    expect(Object.keys(queued)).toEqual(expect.arrayContaining(["queuedArea", "queuedStatus", "QUEUED_STATUS_SELECTOR"]));
  });
});

describe("summarySources and summaryMatcher (#280)", () => {
  const patterns = [
    { en: "{n} file|{n} files", text: "{n} Datei|{n} Dateien" },
    { en: "{n} search|{n} searches", text: "{n} Suche|{n} Suchen" },
    { en: "{n} command|{n} commands", text: "{n} Befehl|{n} Befehle" },
    { en: "{n} image|{n} images", text: "{n} Bild|{n} Bilder" },
    { en: "{n} project|{n} projects", text: "{n} Projekt|{n} Projekte" },
    // More words than a summary's count has (`SUMMARY_COUNT`).
    { en: "{n} active child thread|{n} active child threads", text: "{n} aktiver Unterthread|{n} aktive Unterthreads" },
    { en: "{list}", text: "{list}" },
    { en: "Explored {list}", text: "Erkundet: {list}" },
    { en: "Exploring {list}", text: "Wird erkundet: {list}" },
    { en: "Edited {n} file|Edited {n} files", text: "Bearbeitet: {n} Datei|Bearbeitet: {n} Dateien" },
    { en: "Ran {n} command|Ran {n} commands", text: "Ausgeführt: {n} Befehl|Ausgeführt: {n} Befehle" },
    { en: "Running {n} command|Running {n} commands", text: "Läuft: {n} Befehl|Läuft: {n} Befehle" },
    { en: "Ran {n} tool|Ran {n} tools", text: "Ausgeführt: {n} Tool|Ausgeführt: {n} Tools" },
    { en: "Running {n} tool|Running {n} tools", text: "Läuft: {n} Tool|Läuft: {n} Tools" },
    { en: "Viewed {n} image|Viewed {n} images", text: "Angesehen: {n} Bild|Angesehen: {n} Bilder" },
    { en: "Updated plan {n} time|Updated plan {n} times", text: "Plan {n}-mal aktualisiert" },
    // No part of a summary: a name, an approval group's header (bb's `Sd`)
    // after a rest, a spelling the plugin never reads with bb's capital again.
    { en: "Ran {name}", text: "Ausgeführt: {name}" },
    { en: "Denied {list}", text: "Abgelehnt: {list}" },
    { en: "used {n} min ago", text: "verwendet vor {n} Min." },
  ];
  const rows = [
    {
      en: "__BB_NODE_A__Updated__BB_NODE_B__plan {n} time|__BB_NODE_A__Updated__BB_NODE_B__plan {n} times",
      text: "__BB_NODE_A__Plan __BB_NODE_B__{n}-mal aktualisiert",
    },
    { en: "__BB_NODE_A__Updating__BB_NODE_B__plan", text: "__BB_NODE_A__Plan __BB_NODE_B__wird aktualisiert" },
    // Its last slot holds a name: it takes no later concepts (rows.ts `takesTail`).
    { en: "__BB_NODE_A__Ran__BB_NODE_B__{n} command in {name}", text: "__BB_NODE_A__Ausgeführt: __BB_NODE_B__{n} Befehl in {name}" },
  ];
  const dictionary = { "Updating plan": "Plan wird aktualisiert" };
  const sources = summarySources({ patterns, rows, dictionary, rules: workSummaryRules("de") });
  const isTranslated = translatedMatcher({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources });
  const reads = { locale: "de", templates: patterns, rows, labels: dictionary };
  // With every template's pair too, "Ran {name}" among them, as the page has them.
  const isTranslation = translationMatcher({
    entries: [],
    punctuation: TRAILING_PUNCTUATION.source,
    templatePairs: templatePairSources(patterns),
    summary: summaryMatcher(ENGINE, reads),
  });
  /** The engine on the same templates: what the plugin writes for a summary, or null. */
  const engine = compilePatterns("de", patterns, { workSummaries: true });
  const plugin = (english) => engine.match(english, (label) => dictionary[label] ?? null)?.text ?? null;

  it("counts a summary of several concepts as one node and as a group header's rest as translated", () => {
    expect(isTranslated("Erkundet: 3 Dateien, 1 Suche; bearbeitet: 2 Dateien; ausgeführt: 1 Befehl")).toBe(true);
    expect(isTranslated("Plan 2-mal aktualisiert; ausgeführt: 1 Befehl")).toBe(true);
    // "Updating plan", without a count, by its entry; a German noun keeps its capital.
    expect(isTranslated("Ausgeführt: 1 Befehl; Plan wird aktualisiert")).toBe(true);
    expect(isTranslated("Plan wird aktualisiert; erkundet: 1 Datei")).toBe(true);
    // The rest after bb's verb: counts by a count template, a lone {list} or a row's last slot.
    expect(isTranslated("2 Befehle; erkundet: 1 Datei")).toBe(true);
    expect(isTranslated("3 Dateien, 1 Suche; bearbeitet: 2 Dateien; ausgeführt: 1 Befehl")).toBe(true);
    expect(isTranslated("2-mal aktualisiert; ausgeführt: 1 Befehl")).toBe(true);
    expect(isTranslated("wird aktualisiert; erkundet: 1 Datei")).toBe(true);
  });

  it("takes no English, half-translated or otherwise joined summary for a translation", () => {
    expect(isTranslated("Explored 3 files, 1 search, edited 2 files")).toBe(false);
    expect(isTranslated("Erkundet: 3 Dateien, 1 Suche; edited 2 files")).toBe(false);
    // German joins concepts with "; ", the verb of a later one lowercased.
    expect(isTranslated("Erkundet: 3 Dateien, bearbeitet: 2 Dateien")).toBe(false);
    expect(isTranslated("Erkundet: 3 Dateien; Bearbeitet: 2 Dateien")).toBe(false);
    // One concept alone is a template's, no summary of several.
    expect(isTranslated("Erkundet: 3 Dateien")).toBe(false);
    // Only templates of counts read a concept; an approval group joins none.
    expect(isTranslated("Ausgeführt: npm test; bearbeitet: 2 Dateien")).toBe(false);
    expect(isTranslated("Erkundet: 1 Datei; ausgeführt: npm test")).toBe(false);
    expect(isTranslated("Abgelehnt: 1 Befehl; ausgeführt: 1 Befehl")).toBe(false);
    // A row's last slot with a name takes no later concepts.
    expect(isTranslated("2 Befehl in src; erkundet: 1 Datei")).toBe(false);
  });

  it("takes only what the engine writes: bb's verbs after a rest, bb's counts, digits (#376 review)", () => {
    for (const [english, translation] of [
      // After a rest only bb's verbs go on (`BB_CONCEPT`).
      ["1 file, denied 2 commands", "1 Datei; abgelehnt: 2 Befehle"],
      // A later concept is read with bb's capital again: "Used" has no template.
      ["Explored 1 file, used 2 min ago", "Erkundet: 1 Datei; verwendet vor 2 Min."],
      // A first part counts what bb counts (`BB_COUNT`).
      ["1 project, running 2 commands", "1 Projekt; läuft: 2 Befehle"],
      ["Explored 1 project, ran 2 commands", "Erkundet: 1 Projekt; ausgeführt: 2 Befehle"],
    ]) {
      expect(plugin(english), english).toBeNull();
      expect(isTranslated(translation), translation).toBe(false);
      expect(isTranslation(english, translation), translation).toBe(false);
    }
    // A later concept's count has one or two words (`SUMMARY_COUNT`): no
    // summary, which "Ran {name}" reads.
    const english = "Ran 1 command, explored 2 active child threads";
    expect(plugin(english)).toBe("Ausgeführt: 1 command, explored 2 active child threads");
    expect(isTranslated("Ausgeführt: 1 Befehl; erkundet: 2 aktive Unterthreads")).toBe(false);
    expect(summaryMatcher(ENGINE, reads)(english, "Ausgeführt: 1 Befehl; erkundet: 2 aktive Unterthreads")).toBeNull();
    // A summary's counts are digits.
    expect(isTranslated("Erkundet: 3,5 Dateien; ausgeführt: 1 Befehl")).toBe(false);
  });

  it("takes for a summary's translation what the engine writes for that English, nothing else", () => {
    for (const english of [
      "Explored 3 files, 1 search, edited 2 files, ran 1 command",
      "3 files, 1 search, edited 2 files",
      "Ran 1 command, updating plan",
      "Updating plan, exploring 1 file",
      "Exploring 1 file, running 1 command, updating plan",
    ]) {
      expect(isTranslation(english, plugin(english)), english).toBe(true);
    }
    // A row's slot reads a rest's first part ("Updated" + "plan 2 times").
    expect(isTranslation("plan 2 times, ran 1 command", "2-mal aktualisiert; ausgeführt: 1 Befehl")).toBe(true);
    expect(isTranslation("plan, explored 1 file", "wird aktualisiert; erkundet: 1 Datei")).toBe(true);
    for (const [english, translation] of [
      // Another summary with the same numbers (#376 review).
      ["Explored 3 files, edited 2 files", "Ausgeführt: 3 Befehle; angesehen: 2 Bilder"],
      ["Explored 3 files, edited 2 files", "Erkundet: 2 Dateien; bearbeitet: 3 Dateien"],
      ["Exploring 1 file, running 1 command, updating plan", "Wird erkundet: 1 Datei; läuft: 1 Befehl"],
      ["3 files, edited 2 files", "3 Befehle; angesehen: 2 Bilder"],
      ["Running 1 command, updating plan", "Ausgeführt: 1 Befehl; Plan wird aktualisiert"],
      // A list's items with their numbers swapped, in a first part, a rest
      // and a later concept; another noun; a wrong plural (#376 review).
      ["Explored 3 files, 1 search, edited 2 files", "Erkundet: 1 Datei, 3 Suchen; bearbeitet: 2 Dateien"],
      ["3 files, 1 search, edited 2 files", "1 Datei, 3 Suchen; bearbeitet: 2 Dateien"],
      ["Ran 1 command, explored 3 files, 1 search", "Ausgeführt: 1 Befehl; erkundet: 1 Datei, 3 Suchen"],
      ["2 commands, explored 1 file", "2 Bilder; erkundet: 1 Datei"],
      ["Ran 2 commands, explored 1 file", "Ausgeführt: 2 Befehl; erkundet: 1 Datei"],
      // A summary is read so or not at all: "Ran {name}" does not read it.
      ["Ran 2 commands, explored 1 file", "Ausgeführt: 2 Befehle; bearbeitet: 1 Datei"],
      // A whole summary is no group header's rest, nor the other way round.
      ["Explored 3 files, edited 2 files", "3 Dateien; bearbeitet: 2 Dateien"],
      ["3 files, edited 2 files", "Erkundet: 3 Dateien; bearbeitet: 2 Dateien"],
      // A row's last slot with a name takes no later concepts.
      ["2 commands in src, explored 1 file", "2 Befehl in src; erkundet: 1 Datei"],
    ]) {
      expect(isTranslation(english, translation), translation).toBe(false);
    }
  });

  it("lets an exact entry of a summary's English win over the templates, as the plugin does (#376 review)", () => {
    const english = "Editing 4 files, deleting 1 file";
    const entry = "Bearbeitet 4 Dateien, löscht 1 Datei";
    const templates = [
      { en: "Editing {n} file|Editing {n} files", text: "Wird bearbeitet: {n} Datei|Wird bearbeitet: {n} Dateien" },
      { en: "Deleting {n} file|Deleting {n} files", text: "Wird gelöscht: {n} Datei|Wird gelöscht: {n} Dateien" },
    ];
    const byTemplates = compilePatterns("de", templates, { workSummaries: true }).match(english)?.text;
    expect(byTemplates).toBe("Wird bearbeitet: 4 Dateien; wird gelöscht: 1 Datei");
    const withEntry = translationMatcher({
      entries: [[english, entry]],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: templatePairSources(templates),
      summary: summaryMatcher(ENGINE, { locale: "de", templates, exact: [english] }),
    });
    expect(withEntry(english, entry)).toBe(true);
    expect(withEntry(english, byTemplates)).toBe(false);
    // Without the entry the templates' summary is the plugin's.
    expect(summaryMatcher(ENGINE, { locale: "de", templates })(english, byTemplates)).toBe(true);
  });

  it("names the words of neighbouring concepts once, as the engine does (#470)", () => {
    for (const [english, translation] of [
      ["Ran 1 command, ran 2 tools", "Ausgeführt: 1 Befehl, 2 Tools"],
      ["Explored 1 file, ran 1 command, ran 2 tools", "Erkundet: 1 Datei; ausgeführt: 1 Befehl, 2 Tools"],
      ["Ran 2 tools, ran 1 command, edited 1 file", "Ausgeführt: 2 Tools, 1 Befehl; bearbeitet: 1 Datei"],
      ["Running 1 command, running 1 tool, updating plan", "Läuft: 1 Befehl, 1 Tool; Plan wird aktualisiert"],
      // The rest of a group's header: its first concept's words are bb's verb's piece.
      ["1 file, ran 1 command, ran 2 tools", "1 Datei; ausgeführt: 1 Befehl, 2 Tools"],
      ["2 commands, ran 1 tool", "2 Befehle; ausgeführt: 1 Tool"],
    ]) {
      expect(plugin(english), english).toBe(translation);
      expect(isTranslated(translation), translation).toBe(true);
      expect(isTranslation(english, translation), translation).toBe(true);
    }
    // The words twice is no longer what the plugin writes, so the pairing
    // rejects it; coverage still reads it, each concept a part of its own,
    // as it reads a wrong plural: a translation, not a right one.
    expect(isTranslation("Ran 1 command, ran 2 tools", "Ausgeführt: 1 Befehl; ausgeführt: 2 Tools")).toBe(false);
    expect(isTranslated("Ausgeführt: 1 Befehl; ausgeführt: 2 Tools")).toBe(true);
    // An item after a Latin letter takes ", ", never 、 (#472 review); the
    // counts of other words or without their words are no item of the list.
    expect(isTranslated("Ausgeführt: 1 Befehl、2 Tools")).toBe(false);
    expect(isTranslated("Erkundet: 1 Datei; ausgeführt: 1 Befehl、2 Tools")).toBe(false);
    expect(isTranslated("Ausgeführt: 1 Befehl, 2 Tools、1 Befehl")).toBe(false);
    expect(isTranslated("Ausgeführt: 1 Befehl, 2 Bilder")).toBe(false);
    expect(isTranslated("Ausgeführt: 1 Befehl; 2 Tools")).toBe(false);
    expect(isTranslated("Ausgeführt: 1 Befehl, ausgeführt: 2 Tools")).toBe(false);
    expect(isTranslated("Läuft: 1 Befehl, 2 Tools; erkundet: 1 Datei, 1 Tool")).toBe(false);
  });

  it("counts any plural form as translated: coverage, not the pairing, tells wrong forms (#376 review)", () => {
    expect(isTranslated("Erkundet: 2 Datei; bearbeitet: 3 Datei")).toBe(true);
    expect(isTranslation("Explored 2 files, edited 3 files", "Erkundet: 2 Datei; bearbeitet: 3 Datei")).toBe(false);
    expect(isTranslation("Explored 2 files, edited 3 files", "Erkundet: 2 Dateien; bearbeitet: 3 Dateien")).toBe(true);
  });

  it("leaves every text that is no summary to the templates", () => {
    const summary = summaryMatcher(ENGINE, reads);
    expect(summary("Explored 3 files", "Erkundet: 3 Dateien")).toBeNull();
    expect(summary("Ran npm test, explored 1 file", "Ausgeführt: npm test, explored 1 file")).toBeNull();
    expect(isTranslation("Explored 3 files", "Erkundet: 3 Dateien")).toBe(true);
    expect(isTranslation("Ran npm test, then", "Ausgeführt: npm test, then")).toBe(true);
  });

  it("joins as the language joins: Japanese concepts with 、, as the items of a list", () => {
    const ja = {
      locale: "ja",
      templates: [
        { en: "{n} file|{n} files", text: "{n}個のファイル" },
        { en: "{n} search|{n} searches", text: "{n}回の検索" },
        { en: "{list}", text: "{list}" },
        { en: "Explored {list}", text: "探索：{list}" },
        { en: "Edited {n} file|Edited {n} files", text: "編集：{n}個のファイル" },
      ],
    };
    const translated = translatedMatcher({
      list: [],
      punctuation: TRAILING_PUNCTUATION.source,
      sources: summarySources({ patterns: ja.templates, rules: workSummaryRules("ja") }),
    });
    expect(translated("探索：3個のファイル、1回の検索、編集：2個のファイル")).toBe(true);
    expect(translated("3個のファイル、1回の検索、編集：2個のファイル")).toBe(true);
    expect(translated("探索：3個のファイル、1回の検索; 編集：2個のファイル")).toBe(false);
    // Concepts with the same words before their counts: the words once
    // (#470), the next item after 、 as after Han or kana, never ", ".
    expect(translated("編集：3個のファイル、2個のファイル")).toBe(true);
    expect(translated("探索：1回の検索、編集：3個のファイル、2個のファイル")).toBe(true);
    expect(translated("編集：3個のファイル, 2個のファイル")).toBe(false);
    expect(translated("編集：3個のファイル、2個のファイル, 1個のファイル")).toBe(false);
    const translation = translationMatcher({
      entries: [],
      punctuation: TRAILING_PUNCTUATION.source,
      templatePairs: [],
      summary: summaryMatcher(ENGINE, ja),
    });
    const english = "Explored 3 files, 1 search, edited 2 files";
    expect(translation(english, "探索：3個のファイル、1回の検索、編集：2個のファイル")).toBe(true);
    expect(translation(english, "探索：2個のファイル、1回の検索、編集：3個のファイル")).toBe(false);
  });

  it("gives nothing for a language without templates of counts", () => {
    expect(summarySources({ patterns: [], rules: workSummaryRules("de") })).toEqual([]);
    const summary = summaryMatcher(ENGINE, { locale: "de", templates: [] });
    expect(summary("Explored 3 files, ran 1 command", "Erkundet: 3 Dateien; ausgeführt: 1 Befehl")).toBe(false);
  });

  it("lets the page record a summary's English for the clipping check, and only its own", async () => {
    const { window } = new JSDOM(
      '<!doctype html><body><span id="step">Explored 3 files, 1 search, edited 2 files</span><span id="rest">2 commands, explored 1 file</span></body>',
    );
    const { document, MutationObserver } = window;
    const script = pageScript({
      list: [],
      punctuation: TRAILING_PUNCTUATION.source,
      sources,
      summary: { engine: ENGINE_SOURCE, ...reads },
    });
    runInNewContext(script, { window, document, MutationObserver, WeakMap });
    const delivered = () => new Promise((resolve) => setTimeout(resolve, 0));
    const step = document.getElementById("step").firstChild;
    const rest = document.getElementById("rest").firstChild;
    step.data = "Erkundet: 3 Dateien, 1 Suche; bearbeitet: 2 Dateien";
    rest.data = "2 Befehle; erkundet: 1 Datei";
    await delivered();
    expect(window.__i18nTranslated(step.data)).toBe(true);
    expect(window.__i18nOriginals.get(step)).toEqual({ original: "Explored 3 files, 1 search, edited 2 files", written: step.data });
    expect(window.__i18nOriginals.get(rest)).toEqual({ original: "2 commands, explored 1 file", written: rest.data });
    // Another summary's translation with the same numbers is not this English's.
    step.data = "Erkundet: 3 Dateien, 1 Suche; angesehen: 2 Bilder";
    await delivered();
    expect(window.__i18nOriginals.get(step)).toBeUndefined();
  });

  it("installs no summary reader without the engine", () => {
    const inputs = pageInputs({ dictionary, patterns, rows, punctuation: TRAILING_PUNCTUATION.source, rules: workSummaryRules("de") });
    expect(inputs.summary).toBeNull();
    const window = {};
    runInNewContext(pageScript(inputs), { window, WeakMap });
    expect(window.__i18nSummary).toBeNull();
    expect(window.__i18nTranslated("Erkundet: 3 Dateien; ausgeführt: 1 Befehl")).toBe(true);
  });
});

describe("the GitHub plugin's short list times in pageInputs (#254, #255)", () => {
  const locales = Object.keys(GITHUB_LIST_TIME).filter((locale) => GITHUB_LIST_TIME[locale].length > 0);

  it("has languages with short times to check", () => {
    expect(locales.length).toBeGreaterThan(0);
  });

  it.each(locales)("counts the column's short time the plugin writes as translated in %s, and only with them", (locale) => {
    const base = {
      dictionary: DICTIONARIES[locale],
      context: CONTEXT[locale],
      patterns: PATTERNS[locale],
      rows: ROWS[locale],
      punctuation: TRAILING_PUNCTUATION.source,
      rules: workSummaryRules(locale),
      locale,
    };
    const short = githubListTimeFor(locale);
    for (const english of ["12h ago", "5m ago", "3d ago"]) {
      const written = short(english);
      expect(written, english).not.toBeNull();
      const inputs = pageInputs({ ...base, githubListTime: GITHUB_LIST_TIME[locale] });
      expect(translatedMatcher(inputs)(written), written).toBe(true);
      expect(translationMatcher(inputs)(english, written), written).toBe(true);
      // Without them, a short time is the language's only where a general time reads the same.
      const general = translateValue(dictionaryFor(locale), english, patternsFor(locale));
      if (general !== written) expect(translationMatcher(pageInputs(base))(english, written), written).toBe(false);
    }
  });
});

describe("summaries of the shipped dictionaries (#280)", () => {
  /** Summaries of several concepts as bb 0.52 builds them (thread-detail `Od`, `kd`, `Ad`); see src/work-summaries.test.ts. */
  const SUMMARIES = [
    "Explored 3 files, 1 search, edited 2 files, ran 1 command",
    "Ran 2 commands, explored 1 file",
    "Edited 1 file, ran 3 commands, explored 2 files, 1 search, 4 lists",
    "Renamed 2 files, ran 1 command",
    "Deleted 1 file, explored 2 files",
    "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images",
    "Updated plan 2 times, ran 1 command",
    "Ran 1 subagent, ran 2 tools, ran 1 plugin step",
    "Ran 1 plugin step, edited 2 files",
    "Exploring 2 files, running 1 command",
    "Running 1 command, updating plan",
    "Deleting 2 files, exploring 1 file",
    "Researching 1 search query, viewing 2 images, generating 1 image",
    "Running 2 subagents, running 1 tool, running 1 plugin step",
    "Updating plan, exploring 1 file",
  ];
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();

  describe.each(Object.keys(PATTERNS))("in %s", (locale) => {
    // What tools/livecheck.mjs gives the page.
    const inputs = pageInputs({
      dictionary: DICTIONARIES[locale],
      context: CONTEXT[locale],
      patterns: PATTERNS[locale],
      rows: ROWS[locale],
      punctuation: TRAILING_PUNCTUATION.source,
      rules: workSummaryRules(locale),
      locale,
      engine: ENGINE_SOURCE,
    });
    const isTranslated = translatedMatcher(inputs);
    const isTranslation = translationMatcher({ ...inputs, summary: summaryMatcher(ENGINE, inputs.summary) });
    // What the plugin writes, by the translator's own dictionary, templates and rows.
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    const rows = rowsFor(locale);
    /** What the plugin writes: a closed step's summary, and a group header's rest (`Fd`, by the first concept's row or as a label). */
    const step = (summary) => translateValue(dictionary, summary, templates);
    const restOf = (summary) => summary.slice(summary.indexOf(" ") + 1);
    const restPiece = (summary) => {
      const rest = restOf(summary);
      const pieces = [{ text: summary.slice(0, summary.indexOf(" ")), locked: false }, { text: rest, locked: false }];
      const row = rows?.match(pieces, 1) ?? null;
      return row === null ? translateValue(dictionary, rest, templates) : squeeze(row.texts[1]);
    };

    it("counts what the plugin writes for a summary as a translation of its English", () => {
      for (const summary of SUMMARIES) {
        const one = step(summary);
        expect(one, summary).not.toBeNull();
        expect(isTranslated(one), one).toBe(true);
        expect(isTranslation(summary, one), one).toBe(true);
        const piece = restPiece(summary);
        expect(piece, summary).not.toBeNull();
        expect(piece, summary).not.toBe(restOf(summary));
        expect(isTranslated(piece), piece).toBe(true);
        expect(isTranslation(restOf(summary), piece), piece).toBe(true);
      }
    });

    it("reads a list's next item in a summary only after the separator the plugin writes there (#472 review)", () => {
      // Only the summaries' own regexes: "Ran {name}" reads any text after its words.
      const isSummary = translatedMatcher({
        list: [],
        punctuation: TRAILING_PUNCTUATION.source,
        sources: summarySources({
          patterns: PATTERNS[locale],
          rows: ROWS[locale],
          dictionary: DICTIONARIES[locale],
          rules: workSummaryRules(locale),
        }),
      });
      for (const summary of ["Ran 1 command, ran 2 tools", "Running 2 commands, running 1 subagent", "Explored 1 file, ran 1 command, ran 2 tools"]) {
        const one = step(summary);
        expect(isSummary(one), one).toBe(true);
        const swapped = one.includes("、") ? one.replace(/、(?=\d)(?!.*、\d)/u, ", ") : one.replace(/, (?=\d)(?!.*, \d)/u, "、");
        if (swapped !== one) expect(isSummary(swapped), swapped).toBe(false);
      }
    });

    it("takes no other summary's translation with the same numbers for it (#376 review)", () => {
      for (const [english, other] of [
        ["Explored 3 files, edited 2 files", "Ran 3 commands, viewed 2 images"],
        ["Explored 3 files, edited 2 files", "Explored 2 files, edited 3 files"],
        ["Explored 3 files, 1 search, edited 2 files", "Explored 1 file, 3 searches, edited 2 files"],
        ["Exploring 1 file, running 1 command, updating plan", "Exploring 1 file, running 1 command"],
        ["Ran 2 commands, explored 1 file", "Ran 2 commands, edited 1 file"],
        ["Ran 2 commands, explored 1 file", "Ran 2 tools, explored 1 file"],
      ]) {
        expect(isTranslation(english, step(other)), step(other)).toBe(false);
        // Where the first concept's noun is its verb's piece («Команды:» +
        // «2; изучено: 1 файл», #471), the rest reads the same for commands
        // and tools: the verb's piece tells them apart.
        if (restPiece(english) === restPiece(other)) continue;
        expect(isTranslation(restOf(english), restPiece(other)), restPiece(other)).toBe(false);
      }
    });

    it("takes an exact entry of a summary's English, not the templates' summary instead (#376 review)", () => {
      for (const [english, entry] of Object.entries(DICTIONARIES[locale])) {
        if (!entry || !templates.isLongSummary(english)) continue;
        expect(isTranslation(english, entry), english).toBe(true);
        const byTemplates = templates.match(english)?.text;
        if (byTemplates && byTemplates !== entry) expect(isTranslation(english, byTemplates), byTemplates).toBe(false);
      }
    });

    it("is what the page script installs", () => {
      const window = {};
      runInNewContext(pageScript(inputs), { window, WeakMap });
      const summary = SUMMARIES[0];
      expect(window.__i18nTranslated(step(summary))).toBe(true);
      expect(window.__i18nTranslation(summary, step(summary))).toBe(true);
      expect(window.__i18nTranslation(restOf(summary), restPiece(summary))).toBe(true);
      expect(window.__i18nTranslation(summary, step("Explored 3 files, 1 search, edited 1 file, ran 2 commands"))).toBe(false);
    });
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
    expect(recordOriginals(() => true, "placeholder")).toBeInstanceOf(WeakMap);
  });

  /** The function as the page runs it, in a jsdom page with `html`. */
  const inPage = (html) => {
    const { window } = new JSDOM(`<!doctype html><body>${html}</body>`);
    const { document, MutationObserver } = window;
    return { document, record: runInNewContext(`(${recordOriginals})`, { document, MutationObserver, WeakMap }) };
  };
  const delivered = () => new Promise((resolve) => setTimeout(resolve, 0));
  const isTranslation = (before, after) => before === "API key" && after === "Ключ API";

  it("records the English of a placeholder the plugin translated while the field shows it (#336)", async () => {
    const { document, record } = inPage('<input id="key" placeholder="API key"><p id="text">API key</p>');
    const placeholders = record(isTranslation, "placeholder");
    const texts = record(isTranslation);
    const input = document.getElementById("key");
    const text = document.getElementById("text").firstChild;
    input.setAttribute("placeholder", "Ключ API");
    text.data = "Ключ API";
    await delivered();
    const key = { original: "API key", written: "Ключ API" };
    expect(placeholders.get(input)).toEqual(key);
    expect(texts.get(text)).toEqual(key);
    // Each one records its own kind only.
    expect(placeholders.get(text)).toBeUndefined();
    expect(texts.get(input)).toBeUndefined();
    // bb writes its English again and the plugin its translation: still the same.
    input.setAttribute("placeholder", "API key");
    input.setAttribute("placeholder", "Ключ API");
    await delivered();
    expect(placeholders.get(input)).toEqual(key);
    // bb writes another placeholder: the record ends.
    input.setAttribute("placeholder", "Secret");
    await delivered();
    expect(placeholders.get(input)).toBeUndefined();
    input.setAttribute("placeholder", "API key");
    input.setAttribute("placeholder", "Ключ API");
    await delivered();
    expect(placeholders.get(input)).toEqual(key);
    input.removeAttribute("placeholder");
    await delivered();
    expect(placeholders.get(input)).toBeUndefined();
  });

  it("does not take another attribute for the placeholder", async () => {
    const { document, record } = inPage('<input id="key" aria-label="API key" placeholder="x">');
    const placeholders = record(isTranslation, "placeholder");
    const input = document.getElementById("key");
    input.setAttribute("aria-label", "Ключ API");
    await delivered();
    expect(placeholders.get(input)).toBeUndefined();
  });
});

describe("placeholderBox (#336)", () => {
  /** A field in jsdom: its layout from `layout`, `::placeholder` from `pseudo` (null: none). */
  const field = (html, layout, pseudo = null) => {
    const { window } = new JSDOM(`<!doctype html><body>${html}</body>`);
    const element = window.document.body.firstElementChild;
    // On the prototype, as placeholderBox reads it (a jsdom of its own).
    for (const [name, value] of Object.entries(layout)) {
      Object.defineProperty(window.HTMLElement.prototype, name, { get: () => value, configurable: true });
    }
    const own = window.getComputedStyle.bind(window);
    window.getComputedStyle = (target, pseudoElement) => (pseudoElement ? pseudo : own(target));
    return element;
  };

  it("takes Chrome's box of ::placeholder: spin buttons and a clear button leave it less", () => {
    const element = field('<input type="number" placeholder="Anzahl" style="padding: 0 12px; border: 0">', { offsetWidth: 120, offsetHeight: 36 }, {
      width: "77px",
      height: "15px",
    });
    expect(placeholderBox(element)).toEqual({ width: 77, height: 36, placeholderHeight: null });
  });

  it("falls back to the content box from offsetWidth, without borders and padding", () => {
    // Chrome's clientWidth of an input leaves the padding out already.
    const style = "padding: 2px 12px; border: 1px solid; box-sizing: border-box";
    expect(placeholderBox(field(`<input placeholder="x" style="${style}">`, { offsetWidth: 84, offsetHeight: 36 }))).toEqual({
      width: 58,
      height: 30,
      placeholderHeight: null,
    });
    expect(placeholderBox(field(`<input placeholder="x" style="${style}">`, { offsetWidth: 84, offsetHeight: 36 }, { width: "auto" }))).toMatchObject({
      width: 58,
    });
  });

  it("gives a textarea's placeholder its height as Chrome wraps it", () => {
    const element = field('<textarea placeholder="x" style="padding: 4px 8px; border: 0"></textarea>', { offsetWidth: 200, offsetHeight: 32 }, {
      width: "182px",
      height: "72px",
    });
    expect(placeholderBox(element)).toEqual({ width: 182, height: 24, placeholderHeight: 72 });
  });
});

describe("clippedPlaceholder (#336)", () => {
  /**
   * A field in jsdom (no layout, no canvas), every character `perChar` px
   * wide, a CJK one twice as wide. `pseudo`: the computed style of its
   * ::placeholder, by default the field's.
   */
  const field = (html, { pseudo = null } = {}) => {
    const { window } = new JSDOM(`<!doctype html><body>${html}</body>`);
    const element = window.document.body.firstElementChild;
    const own = window.getComputedStyle.bind(window);
    window.getComputedStyle = (target, pseudoElement) => (pseudoElement ? (pseudo ?? own(target)) : own(target));
    return element;
  };
  const perChar = 8;
  const measure = (text) => [...text].reduce((sum, char) => sum + (/[\u3000-\u9fff]/.test(char) ? 2 : 1) * perChar, 0);
  const input = (placeholder) => field(`<input type="password" placeholder="${placeholder}">`);
  const box = (width, height = 20, placeholderHeight = null) => ({ width, height, placeholderHeight });

  it("passes a placeholder that fits its box, give or take a pixel", () => {
    // 8 characters, 64px.
    expect(clippedPlaceholder(input("Ключ API"), box(64), "API key", measure)).toBeNull();
    expect(clippedPlaceholder(input("Ключ API"), box(63), "API key", measure)).toBeNull();
  });

  it("finds a translation cut where the English fits, with the widths", () => {
    expect(clippedPlaceholder(input("API-Schlüssel"), box(58.4), "API key", measure)).toEqual({ width: 58, needed: 104 });
  });

  it("measures the English in the field's own box, and without it only the translation", () => {
    // Translated buttons beside it leave 43px: the English (56px) does not fit there either.
    const field = input("API-Schlüssel");
    expect(clippedPlaceholder(field, box(43), "API key", measure)).toBeNull();
    expect(clippedPlaceholder(field, box(60), "API key", measure)).toEqual({ width: 60, needed: 104 });
    // Without the English, only the translation counts.
    expect(clippedPlaceholder(field, box(43), null, measure)).toEqual({ width: 43, needed: 104 });
    expect(clippedPlaceholder(input("Ключ"), box(43), null, measure)).toBeNull();
  });

  it("measures with the font of ::placeholder and its text-transform", () => {
    const seen = [];
    const fonts = (text, style) => {
      seen.push(style.fontSize);
      return measure(text);
    };
    const element = field('<input placeholder="Ключ" style="font-size: 16px">', {
      pseudo: { fontSize: "12px", textTransform: "uppercase" },
    });
    expect(clippedPlaceholder(element, box(100), "Key", fonts)).toBeNull();
    expect(new Set(seen)).toEqual(new Set(["12px"]));
    const shown = [];
    const upper = field('<input placeholder="Ключ" style="text-transform: uppercase">');
    clippedPlaceholder(upper, box(10), "key", (text) => (shown.push(text), 100));
    expect(shown).toEqual(["КЛЮЧ", "KEY"]);
  });

  /** A textarea with lines of 20px, as Chrome styles one (`overflow-wrap: break-word`). */
  const textarea = (placeholder, style = "") =>
    field(`<textarea placeholder="${placeholder}" style="line-height: 20px; overflow-wrap: break-word; ${style}"></textarea>`);

  it("takes a textarea's lines from Chrome's box of its placeholder", () => {
    const element = textarea("Escribe tu propia respuesta…");
    expect(clippedPlaceholder(element, box(221, 20, 20), "Type your own answer…", measure)).toBeNull();
    // Chrome wraps the last word (221.07px in 221px): two lines in one row.
    // The English (21 characters, 168px) fits the row on the canvas.
    expect(clippedPlaceholder(element, box(221, 20, 40), "Type your own answer…", measure)).toEqual({ rows: 1, lines: 2 });
    expect(clippedPlaceholder(element, box(221, 20, 40), null, measure)).toEqual({ rows: 1, lines: 2 });
    // The English takes two lines too: bb's own.
    expect(clippedPlaceholder(element, box(221, 20, 40), "Type your own answer here, please", measure)).toBeNull();
  });

  /** A textarea's box of 80px (10 characters) and `rows` lines, without Chrome's lines. */
  const rows = (count) => box(80, 20 * count);

  it("wraps a textarea's placeholder on the canvas without them, at spaces, as soon as a line is too wide", () => {
    // "Ваш ответ на вопрос" wraps as "Ваш ответ " / "на вопрос": 2 lines.
    expect(clippedPlaceholder(textarea("Ваш ответ на вопрос"), rows(2), "Answer", measure)).toBeNull();
    expect(clippedPlaceholder(textarea("Ваш ответ на вопрос"), rows(1), "Answer", measure)).toEqual({ rows: 1, lines: 2 });
    // The English needs two lines as well: bb's own.
    expect(clippedPlaceholder(textarea("Ваш ответ на вопрос"), rows(1), "Type your answer", measure)).toBeNull();
    // A line a hair wider than the box wraps.
    expect(clippedPlaceholder(textarea("Antwortxyz"), box(79.9, 20), "Answer", measure)).toEqual({ rows: 1, lines: 2 });
  });

  it("breaks a word wider than the box, text without spaces too, and keeps the line breaks", () => {
    // 23 characters: 10 + 10 + 3.
    expect(clippedPlaceholder(textarea("Antwortmöglichkeitentext"), rows(2), "Answer", measure)).toEqual({ rows: 2, lines: 3 });
    // Eight Han characters of 16px: 5 + 3.
    expect(clippedPlaceholder(textarea("輸入您自己的答案"), rows(1), "Answer", measure)).toEqual({ rows: 1, lines: 2 });
    // The next word goes on after the last piece of a broken one ("lichkeit a").
    expect(clippedPlaceholder(textarea("Antwortmöglichkeit a"), rows(2), "Answer", measure)).toBeNull();
    expect(clippedPlaceholder(textarea("Antwortmöglichkeit ab"), rows(2), "Answer", measure)).toEqual({ rows: 2, lines: 3 });
    expect(clippedPlaceholder(textarea("Antwort\nund mehr"), rows(1), "Answer", measure)).toEqual({ rows: 1, lines: 2 });
  });

  it("lays a textarea's placeholder out as its white-space says", () => {
    // 90px rows of 20px; "Schreib deine Antwort" is 21 characters (168px) on one line.
    for (const space of ["pre", "nowrap"]) {
      const element = field(`<textarea placeholder="Schreib deine Antwort" style="line-height: 20px; white-space: ${space}"></textarea>`);
      // Chrome's placeholder box: one line, as tall as the row.
      expect(clippedPlaceholder(element, box(90, 20, 20), "Your answer", measure), space).toEqual({ width: 90, needed: 168 });
      // The English (88px) fits the width.
      expect(clippedPlaceholder(element, box(90, 20, 20), null, measure)).toEqual({ width: 90, needed: 168 });
      // Too wide as well: bb's own.
      expect(clippedPlaceholder(element, box(90, 20, 20), "Your own answer", measure)).toBeNull();
      expect(clippedPlaceholder(element, box(170, 20, 20), "Your answer", measure)).toBeNull();
    }
    // The ::placeholder's white-space, not the field's.
    const pseudo = field('<textarea placeholder="Schreib deine Antwort" style="line-height: 20px"></textarea>', {
      pseudo: { fontSize: "16px", whiteSpace: "nowrap", textTransform: "none" },
    });
    expect(clippedPlaceholder(pseudo, box(90, 20, 20), "Your answer", measure)).toEqual({ width: 90, needed: 168 });
    const wrapping = field('<textarea placeholder="Schreib deine Antwort" style="line-height: 20px"></textarea>', {
      pseudo: { fontSize: "16px", whiteSpace: "pre-wrap", textTransform: "none" },
    });
    expect(clippedPlaceholder(wrapping, box(90, 40, 40), "Your answer", measure)).toBeNull();
    // `pre` keeps a line break and the spaces; `nowrap` makes them one space.
    const lines = (space) => {
      const element = field(`<textarea style="line-height: 20px; white-space: ${space}"></textarea>`);
      element.setAttribute("placeholder", "Zeile   eins\nZeile zwei");
      return element;
    };
    expect(clippedPlaceholder(lines("pre"), box(200, 20), "Line", measure)).toEqual({ rows: 1, lines: 2 });
    expect(clippedPlaceholder(lines("pre"), box(200, 40), "Line", measure)).toBeNull();
    // "Zeile   eins": 12 characters, 96px.
    expect(clippedPlaceholder(lines("pre"), box(96, 40), "Line", measure)).toBeNull();
    expect(clippedPlaceholder(lines("pre"), box(90, 40), "Line", measure)).toEqual({ width: 90, needed: 96 });
    // "Zeile eins Zeile zwei": 21 characters, 168px.
    expect(clippedPlaceholder(lines("nowrap"), box(200, 20), "Line", measure)).toBeNull();
    expect(clippedPlaceholder(lines("nowrap"), box(150, 20), "Line", measure)).toEqual({ width: 150, needed: 168 });
  });

  it("lets a word stick out where it may not break, and takes the placeholder's line height", () => {
    // "Schlüssel" (72px) in 40px with `overflow-wrap: normal`: one line, too wide.
    const normal = textarea("Schlüssel", "overflow-wrap: normal");
    expect(clippedPlaceholder(normal, box(40, 20, 20), "Key", measure)).toEqual({ width: 40, needed: 72 });
    // The English wraps to two lines in the one row, or sticks out too: bb's own.
    expect(clippedPlaceholder(normal, box(40, 20, 20), "Keys and", measure)).toBeNull();
    expect(clippedPlaceholder(normal, box(40, 20, 20), "Longword", measure)).toBeNull();
    // `word-break: break-all` breaks it as `overflow-wrap: break-word` does.
    expect(clippedPlaceholder(textarea("Schlüssel", "overflow-wrap: normal; word-break: break-all"), box(40, 20), "Key", measure)).toEqual({ rows: 1, lines: 2 });
    // Lines of 30px in the placeholder of a field with lines of 20px: 90px are 3 lines.
    const tall = field('<textarea placeholder="x" style="line-height: 20px"></textarea>', {
      pseudo: { fontSize: "16px", lineHeight: "30px", textTransform: "none" },
    });
    expect(clippedPlaceholder(tall, box(80, 30, 90), null, measure)).toEqual({ rows: 1, lines: 3 });
  });

  it("keeps a no-break space where it collapses white space, and gives a kept tab its tab-size", () => {
    const element = (space, placeholder) => {
      const textarea = field(`<textarea style="line-height: 20px; white-space: ${space}; tab-size: 4"></textarea>`);
      textarea.setAttribute("placeholder", placeholder);
      return textarea;
    };
    // "a\u00a0\u00a0b" stays 4 characters (32px); "a  b" collapses to 3 (24px).
    expect(clippedPlaceholder(element("nowrap", "a\u00a0\u00a0b"), box(30, 20, 20), null, measure)).toEqual({ width: 30, needed: 32 });
    expect(clippedPlaceholder(element("nowrap", "a  b"), box(30, 20, 20), null, measure)).toBeNull();
    // "a\tb": a tab of 4 spaces, 6 characters (48px).
    expect(clippedPlaceholder(element("pre", "a\tb"), box(40, 20, 20), null, measure)).toEqual({ width: 40, needed: 48 });
  });

  it("takes 1.2 times the font size for a normal line height", () => {
    const element = field('<textarea placeholder="Zwei Zeilen" style="font-size: 10px"></textarea>');
    // 12px lines: 12px hold one row, 24px two.
    expect(clippedPlaceholder(element, box(80, 12), "Two", measure)).toEqual({ rows: 1, lines: 2 });
    expect(clippedPlaceholder(element, box(80, 24), "Two", measure)).toBeNull();
  });

  it("is measured on a canvas in the page, without this module", () => {
    const element = input("Ключ API");
    const view = element.ownerDocument.defaultView;
    const fonts = [];
    const context = {
      set font(value) {
        fonts.push(value);
      },
      measureText: (text) => ({ width: measure(text) }),
    };
    // On the prototype, as clippedPlaceholder calls it (a jsdom of its own).
    const create = view.Document.prototype.createElement;
    view.Document.prototype.createElement = function (name) {
      return name === "canvas" ? { getContext: () => context } : create.call(this, name);
    };
    view.getComputedStyle = ((own) => (target, pseudoElement) =>
      pseudoElement ? null : Object.assign(own(target), { fontFamily: "Inter", fontWeight: "400", fontStyle: "normal" }))(
      view.getComputedStyle,
    );
    const inPage = runInNewContext(`(${clippedPlaceholder})`, {});
    expect(inPage(element, box(26), "Key")).toEqual({ width: 26, needed: 64 });
    expect(inPage(element, box(26))).toEqual({ width: 26, needed: 64 });
    expect(fonts[0]).toBe("normal 400  Inter");
    expect(context.letterSpacing).toBe("0px");
    expect(PLACEHOLDER_FIELDS).toBe("input[placeholder], textarea[placeholder]");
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
    expect(window.__i18nClipSize({ ...box, textOverflow: "clip", overflowY: "hidden" })).toEqual({ width: 50, needed: 80 });
    expect(window.__i18nClipSize({ ...box, scrollWidth: 50, scrollHeight: 40, textOverflow: "clip", overflowY: "hidden" })).toEqual({
      width: 50,
      needed: 50,
      height: 20,
      neededHeight: 40,
      widthCut: false,
    });
    expect(window.__i18nTranslation("Settings", "Einstellungen")).toBe(false);
    expect(typeof window.__i18nOriginals.get).toBe("function");
    expect(typeof window.__i18nPlaceholderOriginals.get).toBe("function");
    expect(window.__i18nClippedPlaceholder.toString()).toBe(clippedPlaceholder.toString());
    expect(window.__i18nPlaceholderBox.toString()).toBe(placeholderBox.toString());
    expect(window.__i18nInEnglish.toString()).toBe(inEnglishLayout.toString());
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
  const named = steps.flatMap(([route, { selects = [], panels = [], fields = [] }]) =>
    [...selects, ...panels, ...fields].map(({ name }) => `${slug(route)}-${name}`),
  );

  it("are steps of default routes or the GitHub plugin's (#255), and a route without any has none", () => {
    for (const [route] of steps) expect([...DEFAULT_ROUTES, ...GITHUB_ROUTES]).toContain(route);
    expect(routeSteps("/settings/plugins/account-pool")).toBe(ROUTE_STEPS["/settings/plugins/account-pool"]);
    expect(routeSteps("/settings/appearance")).toBeNull();
  });

  it("name every screen of their own once, apart from the routes and the phone screens", () => {
    expect(named).toEqual([
      "settings_plugins_account_pool-selection",
      "settings_plugins_bb_harness-tools",
      "settings_plugins_bb_harness-key",
      "plugins_github_github-suggestions",
    ]);
    const screens = new Set([...DEFAULT_ROUTES.map(slug), ...GITHUB_ROUTES.map(slug), "drawer", "thread-menu"]);
    for (const name of named) expect(screens.has(name)).toBe(false);
  });

  it("give every select, panel and field the labels and selectors they need", () => {
    const { document } = new JSDOM("<!doctype html><body></body>").window;
    for (const [, { screen, expand, selects = [], panels = [], fields = [], columns = null }] of steps) {
      if (screen) expect(() => document.querySelectorAll(screen)).not.toThrow();
      if (columns) {
        expect(() => document.querySelectorAll(columns.row)).not.toThrow();
        for (const label of columns.labels) expect(label).toMatch(/^[A-Z]/);
      }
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
      for (const { field, popup, name } of fields) {
        expect(name).toMatch(/^[a-z]+$/);
        expect(() => document.querySelectorAll(`${field}, ${popup}`)).not.toThrow();
      }
    }
  });

  it("measure the column headers of the GitHub plugin's two lists, not its issue's page (#255)", () => {
    expect(GITHUB_ROUTES.filter((route) => ROUTE_STEPS[route]?.columns === GITHUB_LIST_HEADER)).toEqual(GITHUB_ROUTES.slice(0, 2));
    // bb 0.52's header row (`J`) and the plugin's other uppercase texts.
    const { document } = new JSDOM(`<!doctype html><body>
      <div data-bb-plugin="github">
        <h3 class="text-[11px] font-medium uppercase tracking-wider">Assignees</h3>
        <div class="@container"><div id="row" class="hidden items-center gap-3 text-[11px] font-medium uppercase tracking-wider @[48rem]:flex">
          <span>ID</span><span>Title</span><span>Assignee</span><span>Status</span><span>Updated</span><span></span>
        </div></div>
      </div>
      <div class="uppercase tracking-wider" id="elsewhere"><span>Status</span></div>
    </body>`).window;
    expect([...document.querySelectorAll(GITHUB_LIST_HEADER.row)].map(({ id }) => id)).toEqual(["row"]);
  });

  it("focus the GitHub plugin's query field and score its suggestions only (#255)", () => {
    // bb 0.52 `fl`: the field, its "Clear filter" button, the suggestions
    // under it; the list's search box of another plugin is not its own.
    const { document } = new JSDOM(`<!doctype html><body>
      <div data-bb-plugin="github">
        <div class="relative">
          <input id="query" value="is:open " placeholder="Filter" spellcheck="false" autocomplete="off" class="flex h-9 w-full">
          <button id="clear" aria-label="Clear filter" class="absolute right-2 top-1/2">x</button>
          <div id="suggestions" class="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-border bg-popover py-1 shadow-md">
            <button><span class="min-w-0 truncate font-medium">is:</span><span class="ml-auto shrink-0 pl-4 text-xs text-muted-foreground">state</span></button>
          </div>
        </div>
        <div class="relative"><div id="badge" class="absolute top-full">1</div></div>
      </div>
      <div class="relative"><input id="elsewhere" autocomplete="off"><div class="top-full bg-popover" id="other"></div></div>
    </body>`).window;
    const [{ field, popup, name }] = ROUTE_STEPS[GITHUB_ROUTES[0]].fields;
    expect(name).toBe("suggestions");
    expect([...document.querySelectorAll(field)].map(({ id }) => id)).toEqual(["query"]);
    expect([...document.querySelectorAll(popup)].map(({ id }) => id)).toEqual(["suggestions"]);
    expect(ROUTE_STEPS[GITHUB_ROUTES[1]].fields).toBeUndefined();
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

describe("a queued message's row on the page of the shipped dictionaries (#389, #390)", () => {
  describe.each(Object.keys(PATTERNS))("in %s", (locale) => {
    // What tools/livecheck.mjs gives the page: every place's entries, read by the plugin's engine.
    const inputs = pageInputs({
      dictionary: DICTIONARIES[locale],
      context: CONTEXT[locale],
      patterns: PATTERNS[locale],
      rows: ROWS[locale],
      nameHints: NAME_HINTS[locale],
      punctuation: TRAILING_PUNCTUATION.source,
      rules: workSummaryRules(locale),
      locale,
      engine: ENGINE_SOURCE,
    });
    const isTranslated = translatedMatcher(inputs);
    const isTranslation = translationMatcher({ ...inputs, summary: summaryMatcher(ENGINE, inputs.summary), placed: nameHintMatcher(ENGINE, inputs.names) });
    const hints = nameHintsFor(locale);

    it.each([
      ["queued-wait", "in 5m", ["5"]],
      ["queued-wait", "in 12h", ["12"]],
      ["queued-wait", "attempt 2", ["2"]],
      ["queued-notice", "Review translations finished", ["Review translations"]],
      ["queued-notice", "Delivered Bash result", ["Bash"]],
    ])("counts what the plugin writes for %s %j as its translation", (place, english, names) => {
      const written = hints.translate(place, english, names);
      expect(written, english).not.toBeNull();
      expect(isTranslation(english, written), written).toBe(true);
      // Not another countdown's.
      expect(isTranslation("in 7m", written)).toBe(false);
    });

    it("counts the sender's From as a translation by its context entry", () => {
      const lead = CONTEXT[locale].find((entry) => entry.en === "From" && entry.value === "queued-sender").text;
      expect(isTranslated(lead), lead).toBe(true);
      expect(isTranslation("From", lead), lead).toBe(true);
    });
  });
});

describe("nameHintMatcher: the texts of a place on the page of the shipped dictionaries (#452)", () => {
  /** Names a place's hint may hold, none of them a word of an entry, as many as its slots; others for a hint of other names. */
  const namesFor = (count, other = false) =>
    Array.from({ length: count }, (_, index) => (other ? `Velvet Anchor ${index + 9}` : `Quill Ledger ${index + 2}`));
  /** bb's own label after a name, translated piece by piece (translator.ts `labelValue`). */
  const LABEL = "Built in · 41 installs";
  const slots = (en) => new Set([...en.matchAll(/\{(name\d*)\}/g)].map((match) => match[1])).size;
  /** `en` with `names` in its slots and `label` in its `{label}`. */
  const fill = (en, names, label = LABEL) =>
    en.replace(/\{(name\d*|label)\}/g, (_, slot) => (slot === "label" ? label : names[slot === "name" ? 0 : Number(slot.slice(4)) - 1]));
  /** What `locale`'s page has, as tools/livecheck.mjs gives it. */
  const pageOf = (locale) => {
    const inputs = pageInputs({
      dictionary: DICTIONARIES[locale],
      context: CONTEXT[locale],
      patterns: PATTERNS[locale],
      rows: ROWS[locale],
      nameHints: NAME_HINTS[locale],
      punctuation: TRAILING_PUNCTUATION.source,
      rules: workSummaryRules(locale),
      locale,
      engine: ENGINE_SOURCE,
    });
    const names = nameHintMatcher(ENGINE, inputs.names);
    // The dictionary's own translation of a text, as translationMatcher gives it: no context entry's.
    const own = new Map(inputs.entries.slice(0, inputs.own));
    return {
      inputs,
      isTranslation: translationMatcher({ ...inputs, summary: summaryMatcher(ENGINE, inputs.summary), placed: names }),
      placed: names((english) => own.get(english)),
    };
  };

  describe.each(Object.keys(PATTERNS))("in %s", (locale) => {
    const { inputs, isTranslation, placed } = pageOf(locale);
    const hints = nameHintsFor(locale);
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    const labelValue = (value) =>
      value
        .split(" · ")
        .map((piece) => translateValue(dictionary, piece, templates) ?? piece)
        .join(" · ");
    const places = [...new Set(NAME_HINTS[locale].map(({ place }) => place))];
    // Read by code of their own (`TEXT_NAMES`), with values of their shapes: tested below.
    const byEntries = places.filter((place) => place === "queued-notice" || !namesModule.TEXT_NAMES.has(place));

    it("has every place of the language", () => {
      expect(places.length).toBeGreaterThan(60);
      expect(places).toEqual(expect.arrayContaining(["plugin", "skill", "queued-notice", "queued-wait", "menu-item"]));
    });

    it.each(byEntries)("pairs what the plugin writes in the place %s with bb's English, and only with it", (place) => {
      const entries = NAME_HINTS[locale].filter((entry) => entry.place === place);
      let written = 0;
      let kept = 0;
      for (const { en, text } of entries) {
        // An entry that keeps bb's words: the plugin writes nothing over them.
        if (text === en) {
          kept += 1;
          continue;
        }
        const own = namesFor(slots(en));
        const english = fill(en, own);
        // As the translator writes it there: the names and the label as bb wrote them.
        const output = hints.translate(place, english, own, own);
        if (output === null || output === english) {
          // Only where another entry of the place reads the same hint too
          // ("Install {name}" before "Install {name} — {label}").
          expect(
            entries.some((other) => other.en !== en && namesModule.readingsIn(other.en, english).length > 0),
            `${english}: no other entry reads it`,
          ).toBe(true);
          continue;
        }
        written += 1;
        expect(placed(english, output), `${english} → ${output}`).toBe(true);
        expect(isTranslation(english, output), `${english} → ${output}`).toBe(true);
        // The same words around other names are another hint's translation.
        expect(placed(fill(en, namesFor(own.length, true), "Other note"), output), `${en} → ${output}`).toBe(en.includes("{") ? false : true);
      }
      expect(written + kept).toBeGreaterThan(0);
    });

    it("leaves a text no entry's English reads to the other pairs", () => {
      expect(placed("Settings", DICTIONARIES[locale].Settings)).toBeNull();
    });

    it("pairs a retry's status the plugin translates part by part, and a countdown with bb's dot (review of #458)", () => {
      const words = (hint, names) => hints.translate("queued-wait", hint, names);
      for (const [english, restarted] of [
        ["resuming at 5:30 PM · attempt 1", true],
        ["retrying at Tomorrow 17:30 · attempt 3", false],
        ["The model is overloaded · retrying at 5:30 PM · attempt 2", false],
        ["held by Review Bot · waiting for CI · resuming at 5:30 PM · attempt 2", true],
      ]) {
        const status = queuedModule.readRetryStatus(english, restarted);
        const output = status === null ? null : queuedModule.translateRetryStatus(status, words);
        expect(output, english).not.toBeNull();
        expect(placed(english, output), `${english} → ${output}`).toBe(true);
        // Another attempt's is not its translation.
        expect(placed(english.replace(/attempt \d$/, "attempt 7"), output), output).toBe(false);
      }
      // Not the plugin's: bb's words of no attempt, an attempt left English.
      const attempt = words("attempt 2", "2");
      expect(placed("attempt soon", attempt.replace("2", "soon"))).not.toBe(true);
      const resuming = queuedModule.translateRetryStatus(queuedModule.readRetryStatus("resuming at 5:30 PM · attempt 1", true), words);
      expect(placed("resuming at 5:30 PM · attempt 1", resuming.replace(words("attempt 1", "1"), "attempt 1"))).not.toBe(true);
      const countdown = queuedModule.translateCountdown("· in 5m", words);
      expect(placed("· in 5m", countdown), countdown).toBe(true);
      expect(placed("· in 7m", countdown), countdown).toBe(false);
    });

    it("pairs a warning's or an error's row as the plugin reads it, and only so (review of #458)", () => {
      for (const english of ["Reconnecting... 2/5", "Claude Code API retry 1/5 after 250ms: Timeout"]) {
        const reading = namesModule.readNotice(NAME_HINTS[locale], english, "error");
        if (reading === null) continue;
        const output = namesModule.translateNotice(hints, NAME_HINTS[locale], reading);
        expect(placed(english, output), output).toBe(true);
        expect(placed(english.replace("1/5", "3/5").replace("2/5", "3/5"), output), output).not.toBe(true);
      }
      // Not a reconnect's progress: the plugin leaves it as bb wrote it.
      const entry = NAME_HINTS[locale].find(({ en, place }) => place === "notice-row" && en === namesModule.RECONNECT_ENTRY);
      if (entry) expect(placed("Reconnecting... a/b", entry.text.replace("{name}", "a").replace("{name2}", "b"))).not.toBe(true);
    });

    it("pairs a label of a place piece by piece as the plugin translates it there", () => {
      const english = "Install Modal Sandbox [Experimental] — Built in · 41 installs";
      const name = "Modal Sandbox [Experimental]";
      const output = hints.translate("plugin", english, name, DICTIONARIES[locale][name], labelValue);
      if (output === null) return;
      expect(placed(english, output), output).toBe(true);
    });

    it("is what the page script installs", () => {
      const window = {};
      runInNewContext(pageScript(inputs), { window, WeakMap });
      const english = "Install Modal Sandbox [Experimental]";
      const output = hints.translate("plugin", english, "Modal Sandbox [Experimental]", DICTIONARIES[locale]["Modal Sandbox [Experimental]"]);
      expect(output).not.toBeNull();
      expect(window.__i18nTranslation(english, output)).toBe(true);
      expect(window.__i18nTranslation("Install Modal Sandbox [Beta]", output)).toBe(false);
      // A row's title with bb's status (#464): the hook's entry, the status by its context entry.
      const hook = "Prompt blocked by a UserPromptSubmit hook: Not on Fridays";
      const reading = namesModule.readNotice(NAME_HINTS[locale], hook, "error");
      const message = reading === null ? null : namesModule.translateNotice(hints, NAME_HINTS[locale], reading);
      const word = CONTEXT[locale].find((entry) => entry.en === "error" && entry.value === "timeline-row-status").text;
      expect(message).not.toBeNull();
      const title = statusModule.joinSummaryStatus(message, word);
      const timed = statusModule.joinSummaryStatus(message, statusModule.joinRowStatus("3s", word));
      expect(window.__i18nTranslation(`${hook} (error)`, title, null, "title")).toBe(true);
      expect(window.__i18nTranslation(`${hook} (3s, error)`, timed, null, "title")).toBe(true);
      // In a `title` only: not a text's or a placeholder's (review of #467),
      // where the language has a word of its own (es keeps bb's "error": the
      // hook's entry reads the whole text, its message up to the end).
      if (word !== "error") {
        expect(window.__i18nTranslation(`${hook} (3s, error)`, timed)).not.toBe(true);
        expect(window.__i18nTranslation(`${hook} (3s, error)`, timed, null, "placeholder")).not.toBe(true);
      }
    });
  });

  it("takes a name in the language's words only where the plugin shows it so, by its exact entry (review of #458)", () => {
    const { placed, isTranslation } = pageOf("de");
    // A plugin page's table: "View all" shows bb's label in the language's words, its screenshots and update keep the name.
    expect(placed("View all Settings", "Alle anzeigen: Einstellungen")).toBe(true);
    expect(placed("Settings screenshots", "Settings: Screenshots")).toBe(true);
    expect(placed("Settings screenshots", "Einstellungen: Screenshots")).toBe(false);
    expect(isTranslation("Settings screenshots", "Einstellungen: Screenshots")).toBe(false);
    expect(placed("Update Settings to 1.4.0", "Einstellungen auf 1.4.0 aktualisieren")).toBe(false);
    // A built-in plugin's install dialog: its name by its exact entry, never another name or a template's.
    expect(placed("Install Ran Bash?", "Plugin „Ran Bash“ installieren?")).toBe(true);
    expect(placed("Install Ran Bash?", "Plugin „Zsh ausgeführt“ installieren?")).toBe(false);
    expect(placed("Install 2 projects?", "Plugin „2 Projekte“ installieren?")).toBe(false);
    // A context entry holds in its place only ("open" beside bb's arrow): no name takes it (review of #458).
    expect(placed("Install open?", "Plugin „open“ installieren?")).toBe(true);
    expect(placed("Install open?", "Plugin „öffnen“ installieren?")).toBe(false);
    // A card shows bb's label by an entry or a template, as the plugin's engine writes it.
    expect(placed("Collapse 2 projects", "„2 Projekte“ einklappen")).toBe(true);
    expect(placed("Collapse 2 projects", "„3 Projekte“ einklappen")).toBe(false);
    // A skill's badge keeps its providers as bb wrote them.
    expect(placed("Quill is shared by Settings", "Skill „Quill“ wird von Settings geteilt")).toBe(true);
    expect(placed("Quill is shared by Settings", "Skill „Quill“ wird von Einstellungen geteilt")).toBe(false);
    // A built-in plugin's name on its card: the name as the language writes it.
    expect(placed("Install Modal Sandbox [Experimental]", "Plugin „Modal Sandbox [Experimentell]“ installieren")).toBe(true);
    // A menu's editor and an attachment's file keep their names as bb wrote them.
    expect(placed("Open in Settings", "In Settings öffnen")).toBe(true);
    expect(placed("Open in Settings", "In Einstellungen öffnen")).toBe(false);
    expect(placed("Browsers · 3 KB", "Browser · 3 KB")).toBe(false);
    expect(isTranslation("Browsers · 3 KB", "Browser · 3 KB")).toBe(false);
  });

  it("reads a hint of two names side by side however many words the second holds", () => {
    const { placed } = pageOf("de");
    const provider = Array.from({ length: 40 }, (_, index) => `w${index}`).join(" ");
    const output = nameHintsFor("de").translate("usage-machine", `Home ${provider} usage`, ["Home", provider]);
    expect(output).toBe(`Nutzung von ${provider} auf Home`);
    expect(placed(`Home ${provider} usage`, output)).toBe(true);
  });

  it("pairs a translation with two slots side by side, never reading it back", () => {
    // Valid entries: the translation joins two names, or a name and a label, without a word between.
    const placed = nameHintMatcher(ENGINE, {
      entries: [
        { en: "{name} {name2} usage", text: "使用量：{name}{name2}", place: "usage-machine" },
        { en: "Open {name} — {label}", text: "開く：{name}{label}", place: "thread" },
      ],
    })(() => undefined);
    expect(placed("Home Codex usage", "使用量：HomeCodex")).toBe(true);
    expect(placed("Home Codex usage", "使用量：HomeClaude")).toBe(false);
    expect(placed("Open Quill — Orbit", "開く：QuillOrbit")).toBe(true);
  });

  it("keeps the verdicts of two pairs apart whatever their texts hold", () => {
    const { placed } = pageOf("de");
    expect(placed("Open in A\u0000B", "In A\u0000B öffnen")).toBe(true);
    expect(placed("Open in A", "B\u0000In A\u0000B öffnen")).toBe(false);
  });

  // The texts of #452, as the popover pass found them.
  it.each([
    ["ru", "Install Modal Sandbox [Experimental]", "Установить плагин «Modal Sandbox [Эксперимент]»"],
    ["de", "Install Modal Sandbox [Experimental]", "Plugin „Modal Sandbox [Experimentell]“ installieren"],
    ["ja", "Install Modal Sandbox [Experimental]", "プラグイン「Modal Sandbox [試験運用]」をインストール"],
    ["ru", "Fork find-skills", "Форкнуть «find-skills»"],
    ["de", "Fork find-skills", "„find-skills“ forken"],
    ["ja", "Fork find-skills", "「find-skills」をフォーク"],
    ["de", "Open in Vim", "In Vim öffnen"],
    ["ja", "Open in Vim", "Vim で開く"],
  ])("pairs %s %j with %j", (locale, english, text) => {
    const inputs = pageInputs({
      dictionary: DICTIONARIES[locale],
      context: CONTEXT[locale],
      patterns: PATTERNS[locale],
      rows: ROWS[locale],
      nameHints: NAME_HINTS[locale],
      punctuation: TRAILING_PUNCTUATION.source,
      rules: workSummaryRules(locale),
      locale,
      engine: ENGINE_SOURCE,
    });
    const isTranslation = translationMatcher({ ...inputs, summary: summaryMatcher(ENGINE, inputs.summary), placed: nameHintMatcher(ENGINE, inputs.names) });
    expect(isTranslation(english, text)).toBe(true);
    // Without the plugin's engine of name hints, as before #452: neither a template's pair nor an entry.
    expect(translationMatcher({ ...inputs, summary: summaryMatcher(ENGINE, inputs.summary) })(english, text)).toBe(false);
  });
});

describe("the queue's screens (#393)", () => {
  it("are asked for beside the routes, or come with every default route", () => {
    expect(checksQueue([])).toBe(true);
    expect(checksQueue(["/settings"])).toBe(false);
    expect(checksQueue([QUEUE_SCREENS])).toBe(true);
    expect(screenRoutes([QUEUE_SCREENS, "/settings"])).toEqual(["/settings"]);
    expect(screenRoutes([QUEUE_SCREENS])).toEqual([]);
    expect(screenRoutes([])).not.toContain(QUEUE_SCREENS);
  });

  it("measure each of bb's statuses in a copy of the first row's line, beside the countdown where bb shows one", () => {
    const { window } = new JSDOM(
      `<!doctype html><body><ul><li data-queued-message-row=""><div><div class="min-w-0 flex-1">` +
        `<div data-queued-message-metadata="" class="flex"><span data-queued-message-wait=""><svg data-icon="TimeSchedule"></svg>` +
        `<span id="status" class="min-w-0 truncate">Geplant für 5:30 PM</span><span id="countdown" class="shrink-0 tabular-nums">· in 1 Std.</span></span></div>` +
        `</div></div></li></ul></body>`,
    );
    const { document } = window;
    // No layout in jsdom: a status clips past 20 characters, 12 beside the countdown.
    const seen = [];
    window.__i18nClipped = (box) => box.scrollWidth > box.clientWidth;
    window.__i18nClipSize = (box) => ({ width: box.clientWidth, needed: box.scrollWidth });
    for (const name of ["clientWidth", "scrollWidth"]) {
      Object.defineProperty(window.HTMLElement.prototype, name, {
        configurable: true,
        get() {
          if (!this.classList.contains("truncate")) return 0;
          const countdown = this.parentElement.querySelector(".tabular-nums");
          const beside = countdown !== null && countdown.style.display !== "none";
          seen.push([this.textContent, beside]);
          return name === "clientWidth" ? (beside ? 12 : 20) : this.textContent.length;
        },
      });
    }
    window.getComputedStyle = () => ({ overflowX: "hidden", textOverflow: "ellipsis", overflowY: "visible" });
    const statuses = [
      { english: "Scheduled for 5:30", text: "Geplant 5:30", countdown: true },
      { english: "Scheduled for 5:30 PM", text: "Geplant für 5:30 PM", countdown: true },
      { english: "Waiting for turn", text: "Warte auf den Start der Runde", countdown: false },
      { english: "Sending when the thread stops", text: "Versand beim Stopp des Threads", countdown: false },
    ];
    const clipped = runInNewContext(`(${queuedStatusClips})(statuses, document)`, { statuses, document, window, getComputedStyle: window.getComputedStyle });
    // Clipped where the English fits; not where it is cut itself.
    expect(clipped).toEqual([{ text: "Warte auf den Start der Runde", english: "Waiting for turn", width: 20, needed: 29 }]);
    expect(seen.some(([text, beside]) => text === "Geplant 5:30" && beside)).toBe(true);
    expect(seen.some(([text, beside]) => text === "Warte auf den Start der Runde" && !beside)).toBe(true);
    // The row stays as it was, and the copy is gone.
    expect(document.getElementById("status").textContent).toBe("Geplant für 5:30 PM");
    expect(document.getElementById("countdown").style.display).toBe("");
    expect(document.querySelectorAll("[data-queued-message-metadata]")).toHaveLength(1);
    // Nothing to measure is an error, not a pass.
    const empty = new JSDOM("<p></p>").window;
    expect(() => runInNewContext(`(${queuedStatusClips})([], document)`, { document: empty.document, window: empty })).toThrow(/no queued row/);
    const bare = new JSDOM(
      `<ul><li data-queued-message-row=""><div data-queued-message-metadata=""><span data-queued-message-wait=""><span class="truncate">Geplant</span></span></div></li></ul>`,
    ).window;
    expect(() =>
      runInNewContext(`(${queuedStatusClips})(statuses, document)`, { statuses, document: bare.document, window: bare }),
    ).toThrow(/no countdown/);
  });

  it("measure bb's English beside bb's English countdown", () => {
    const { window } = new JSDOM(
      `<!doctype html><body><ul><li data-queued-message-row=""><div><div class="min-w-0 flex-1">` +
        `<div data-queued-message-metadata=""><span data-queued-message-wait=""><span class="min-w-0 truncate">Отправка: 5:30 PM</span>` +
        `<span class="shrink-0 tabular-nums">· <!---->через 1 ч</span></span></div></div></div></li></ul></body>`,
    );
    const { document } = window;
    const real = document.querySelector(".tabular-nums").lastChild;
    const originals = new WeakMap([[real, { original: "in 1h", written: "через 1 ч" }]]);
    // The status's room: 30 characters less the countdown's.
    const widths = [];
    for (const name of ["clientWidth", "scrollWidth"]) {
      Object.defineProperty(window.HTMLElement.prototype, name, {
        configurable: true,
        get() {
          if (!this.classList.contains("truncate")) return 0;
          const countdown = this.parentElement.querySelector(".tabular-nums");
          if (name === "scrollWidth") return this.textContent.length;
          widths.push(countdown.textContent);
          return 30 - countdown.textContent.length;
        },
      });
    }
    window.__i18nClipped = (box) => box.scrollWidth > box.clientWidth;
    window.__i18nClipSize = (box) => ({ width: box.clientWidth, needed: box.scrollWidth });
    window.getComputedStyle = () => ({ overflowX: "hidden", textOverflow: "ellipsis", overflowY: "visible" });
    const statuses = [{ english: "Scheduled for 5:30 PM", text: "Запланировано на 5:30 PM", countdown: true }];
    const clipped = runInNewContext(`(${queuedStatusClips})(statuses, document, originals)`, {
      statuses,
      document,
      originals,
      window,
      getComputedStyle: window.getComputedStyle,
    });
    // Beside "· in 1h" (7) the English (21) fits 23; the translation (24) does not fit 19 beside "· через 1 ч".
    expect(widths).toContain("· in 1h");
    expect(widths).toContain("· через 1 ч");
    expect(clipped).toEqual([{ text: "Запланировано на 5:30 PM", english: "Scheduled for 5:30 PM", width: 19, needed: 24 }]);
    expect(real.data).toBe("через 1 ч");
  });

  it("measure every wait status of bb's, scheduled ones beside the countdown", () => {
    expect(QUEUE_STATUSES.filter(({ countdown }) => countdown).map(({ english }) => english)).toEqual([
      "Scheduled for 5:30 PM",
      "Scheduled for Tomorrow 5:30 PM",
    ]);
    expect(QUEUE_STATUSES).toHaveLength(12);
    expect(QUEUE_SCREEN_STEPS.folded.scope).toBe("header[data-queued-messages-mode]");
    expect(QUEUE_SCREEN_STEPS.open.scope).toBe("[data-queued-message-row]");
  });
});

describe("catalogDescriptions (#448)", () => {
  it("takes the descriptions of bb's marketplace entries, each once", () => {
    const records = [
      { en: "B plugin does b.", where: ["marketplace", "plugin:b"], as: ["description", "manifest.description"] },
      { en: "A plugin does a.", where: ["marketplace"], as: ["description"] },
      { en: "A plugin does a.", where: ["marketplace"], as: ["description"] },
      { en: "A Plugin", where: ["marketplace"], as: ["displayName"] },
      { en: "A plugin's own words.", where: ["plugin:a/app"], as: ["description"] },
    ];
    expect(catalogDescriptions(records)).toEqual(["A plugin does a.", "B plugin does b."]);
  });

  it("finds every catalog description of the snapshot", () => {
    const records = readFileSync(new URL("../dict/source/bb-app.jsonl", import.meta.url), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
    const found = catalogDescriptions(records);
    expect(found.length).toBeGreaterThanOrEqual(70);
    expect(found).toContain("Browse agent skills from skills.sh and manage the skills available to your agents in bb.");
    expect(found).toContain("Plan and track work in BB, delegate tasks to agents, and keep task context connected to worker threads.");
  });

  it("is measured on the catalog's screens", () => {
    expect(ROUTE_STEPS["/extensions/plugins"].descriptions).toBe(true);
    // The catalog's cards, not their placeholders (#482).
    expect(ROUTE_STEPS["/extensions/plugins"].shows).toEqual(["BB Official"]);
    expect(ROUTE_STEPS["/extensions/plugins?view=installed"].descriptions).toBe(true);
  });
});

describe("third-party plugins' descriptions on the check's bb (#391)", () => {
  const READ_IN_PART = "Sign in to bb with your authentik account.";
  const OWN = "Use bb in Russian, German and more: menus, settings and dialogs.";
  const catalog = {
    results: [
      { pluginId: "authentik-login", displayName: "authentik Login", description: READ_IN_PART, marketplace: "bb-community" },
      { pluginId: OWN_PLUGIN_ID, displayName: "Interface Language", description: OWN, marketplace: "bb-community" },
      { pluginId: "docs", displayName: "Docs", description: "Collaborate with agents on Markdown docs.", marketplace: "bb-official" },
      { id: "legacy", displayName: "Legacy", description: "Keeps a list of fonts for every thread you open.", marketplace: "bb-community" },
    ],
  };
  const installed = {
    plugins: [
      { id: OWN_PLUGIN_ID, name: "Interface Language", description: OWN, provenance: "direct" },
      { id: "tasks", name: "Tasks", description: "Plan and track work in BB.", provenance: "builtin" },
      { id: "local", name: "Local", description: "Shows the weather of every machine in the sidebar.", provenance: "direct" },
    ],
  };

  it("are the third parties' as the plugin reads them, the plugin's own left out", () => {
    expect(thirdPartyTexts(installed, catalog, thirdPartyDescriptions)).toEqual([
      "Keeps a list of fonts for every thread you open.",
      "Shows the weather of every machine in the sidebar.",
      READ_IN_PART,
    ]);
  });

  it("leave out one of bb's strings, so bb's own label of those words still counts", () => {
    const codex = { results: [{ pluginId: "codex-login", displayName: "Codex Login", description: "Sign in to Codex", marketplace: "bb-community" }] };
    expect(thirdPartyTexts([], codex, thirdPartyDescriptions)).toEqual(["Sign in to Codex"]);
    expect(thirdPartyTexts([], codex, thirdPartyDescriptions, new Set(["Sign in to Codex"]))).toEqual([]);
  });

  it("read bare lists too, and nothing from what holds none", () => {
    expect(thirdPartyTexts(installed.plugins, catalog.results, thirdPartyDescriptions)).toHaveLength(3);
    expect(thirdPartyTexts(null, { error: "down" }, thirdPartyDescriptions)).toEqual([]);
  });

  it("go to the page as a set", () => {
    const window = {};
    runInNewContext(thirdPartyScript([READ_IN_PART]), { window, Set });
    expect([...window.__livecheckThirdParty]).toEqual([READ_IN_PART]);
  });

  it("find a dictionary entry that came back, not one of bb's own strings", () => {
    const bbWords = "Browse GitHub issues and pull requests in BB, then send them to agents.";
    const dictionaries = {
      ru: { [READ_IN_PART]: "Войти в bb с аккаунтом authentik.", [bbWords]: "Просматривай issues…", Settings: "Настройки" },
      de: { Settings: "Einstellungen" },
    };
    expect(strayDescriptions(dictionaries, [READ_IN_PART, bbWords], new Set([bbWords]))).toEqual([{ code: "ru", text: READ_IN_PART }]);
  });

  it("find none in the shipped dictionaries for the descriptions #391 removed", () => {
    const removed = [
      "Calm, configurable sounds for AI turns and attention events.",
      "Run CLIProxyAPI as a persistent macOS or Linux service with OAuth accounts, providers, usage, and agent wiring.",
    ];
    expect(strayDescriptions(DICTIONARIES, removed, new Set())).toEqual([]);
  });
});
