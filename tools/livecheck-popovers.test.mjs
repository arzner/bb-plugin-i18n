// The popover pass of the live check (#132): what it opens and what it
// leaves closed, in Node, and its in-page functions in Google Chrome (skipped
// without Chrome, except in CI).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { chromeForFile } from "../vitest.chrome.ts";

import {
  ATTRIBUTE_PROTECTED_SELECTOR,
  PROTECTED_BESIDES_QUEUED_ROW,
  PROTECTED_SELECTOR,
  TRAILING_PUNCTUATION,
  TRANSLATE_NO,
  TRANSLATE_YES,
  USER_CONTENT_SELECTOR,
} from "../src/translate.ts";
import { domSource, engineSource, queuedSource } from "./livecheck-engine.mjs";
import {
  POPOVER_LIMITS,
  POPOVER_TRIGGERS,
  POPUPS,
  ITEM_MARK,
  POPUP_MARK,
  SEEN_MARK,
  STEP_MARK,
  SKIP_LABEL,
  TOAST_STEP,
  TOASTS,
  TRIGGER_MARK,
  clearMarks,
  clipboardStandIn,
  copiedLinkProblem,
  copiedTexts,
  englishByText,
  englishOf,
  findPopup,
  findToast,
  knownText,
  listTriggers,
  markPopups,
  markStepItem,
  planTriggers,
  popoverScreen,
  popupKind,
  popupOpen,
  quietTooltipCopy,
  recordLabels,
  sameDocument,
  sameTrigger,
  skipReason,
  skipTexts,
  submenuItems,
  titleTexts,
  triggerKey,
} from "./livecheck-popovers.mjs";
import { PLACEHOLDER_FIELDS, pageScript, scanPage } from "./livecheck-screens.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** A trigger as `listTriggers` lists it. */
const trigger = (fields = {}) => ({
  index: 0,
  tag: "button",
  role: null,
  haspopup: "menu",
  label: "More",
  aria: "More",
  text: null,
  title: null,
  textEnglish: null,
  href: null,
  submit: false,
  disabled: false,
  region: "main",
  signature: null,
  ...fields,
});

describe("the skip list", () => {
  it.each([
    "Delete thread",
    "Sign in to Claude",
    "Remove project",
    "Archive",
    "Install plugin",
    "Send now",
    "Open in VS Code",
    "Turn off notifications",
    "Revoke token",
    "Merge pull request",
    "Copy link",
    "Settings and uninstall",
  ])("leaves %j closed", (label) => {
    expect(SKIP_LABEL.test(label)).toBe(true);
  });

  it.each(["More", "Account selection", "How the agent calls tools", "Model", "Reasoning", "Thread actions", "Add account", "Theme", "Filter"])(
    "opens %j",
    (label) => {
      expect(SKIP_LABEL.test(label)).toBe(false);
    },
  );

  it("takes a language's translations of the labels on the list", () => {
    const texts = skipTexts({ "Delete thread": "Удалить тред", More: "Ещё", "Sign in": "Войти", Model: "" });
    expect([...texts].sort()).toEqual(["Войти", "Удалить тред"]);
  });
});

describe("a trigger's English", () => {
  const byText = englishByText({ More: "Ещё", "More actions": "Ещё", Model: "Модель" }, [["Model", "Модель ИИ"]]);

  it("reads the language's texts back to bb's English", () => {
    expect(byText.get("Ещё")).toEqual(["More", "More actions"]);
    expect(byText.get("Модель ИИ")).toEqual(["Model"]);
    // An entry that keeps its English is no translation to read back.
    expect(englishByText({ Codex: "Codex" }).size).toBe(0);
  });

  it("prefers its aria-label's English, then the English the plugin wrote over, then the entries, then what it shows", () => {
    // A picker's text is its value; its aria-label names it.
    expect(englishOf(trigger({ aria: "Модель", label: "Модель", textEnglish: "Opus 5.6 Medium" }), byText)).toEqual([
      "Model",
      "Модель",
      "Opus 5.6 Medium",
    ]);
    expect(englishOf(trigger({ aria: null, text: "Тема", label: "Тема", textEnglish: "Theme" }), byText)).toEqual(["Theme", "Тема"]);
    expect(englishOf(trigger({ aria: null, text: "Ещё", label: "Ещё" }), byText)).toEqual(["More", "More actions", "Ещё"]);
    expect(englishOf(trigger({ aria: "Acme", label: "Acme" }), byText)).toEqual(["Acme"]);
  });

  it("names its popover by the route's screen, the kind and that English, else by its number", () => {
    expect(popoverScreen("settings_appearance", "menu", "Theme: System")).toBe("settings_appearance~menu-theme_system");
    expect(popoverScreen("home", "titles")).toBe("home~titles");
    expect(popoverScreen("home", "menu", null, 3)).toBe("home~menu-3");
    expect(popoverScreen("home", "menu", "Модель", 2)).toBe("home~menu-2");
  });
});

describe("skipReason", () => {
  it("leaves closed what is disabled, leaves the page, submits a form or acts", () => {
    expect(skipReason(trigger({ disabled: true }), ["More"])).toBe("disabled");
    // A search field that is a combobox: a click only focuses it.
    expect(skipReason(trigger({ tag: "input", role: "combobox", haspopup: null }), ["Search settings"])).toBe("text field");
    expect(skipReason(trigger({ tag: "div", role: "combobox", haspopup: null, editable: true }), ["Prompt"])).toBe("text field");
    // bb's "Maximize pane": a click toggles it, its menu opens on a hover.
    expect(skipReason(trigger({ toggle: true }), ["Pane arrangement"])).toBe("toggle");
    expect(SKIP_LABEL.test("Maximize pane")).toBe(true);
    expect(skipReason(trigger({ item: true, role: "menuitem" }), ["Notifications"])).toBe("menu item");
    expect(skipReason(trigger({ reset: true }), ["Options"])).toBe("reset");
    // bb's English under a label the plugin wrote around a name, with a mark.
    expect(skipReason(trigger({ aria: "Установить плагин «X»", history: ["Install X"] }), englishOf(trigger({ aria: "Установить плагин «X»", history: ["Install X"] }), new Map()))).toBe("skip list");
    expect(skipReason(trigger({ aria: "Удалить тред…" }), englishOf(trigger({ aria: "Удалить тред…", history: ["Delete thread…"] }), new Map()))).toBe("skip list");
    expect(skipReason(trigger({ href: "/settings" }), ["More"])).toBe("link");
    expect(skipReason(trigger({ href: "" }), ["More"])).toBe("link");
    expect(skipReason(trigger({ submit: true }), ["More"])).toBe("submit");
    expect(skipReason(trigger(), ["Delete thread", "Удалить"])).toBe("skip list");
    expect(skipReason(trigger({ aria: "Удалить" }), ["Удалить"], new Set(["Удалить"]))).toBe("skip list");
    expect(skipReason(trigger(), ["More"])).toBeNull();
  });
});

describe("a text whose English the page recorded whole (#465)", () => {
  // zh-TW: the GitHub plugin's issue state "Open" and a row's "open" (its context entry) read 開啟, as does "Turn on".
  const dictionary = { Open: "開啟", "Turn on": "開啟", "Delete thread": "刪除對話" };
  const byText = englishByText(dictionary, [["open", "開啟"]]);
  const skipped = skipTexts(dictionary);
  /** The issue page's state select (a combobox), its text the plugin's 開啟 over bb's "Open". */
  const select = (fields = {}) =>
    trigger({ role: "combobox", haspopup: null, aria: null, text: "開啟", fullText: "開啟", label: "開啟", textEnglish: "Open", textKnown: true, ...fields });

  it("reads it by that English alone: zh-TW's 開啟 of the GitHub plugin's state is not its 開啟 of \"Turn on\"", () => {
    expect(skipped.has("開啟")).toBe(true);
    expect(englishOf(select(), byText)).toEqual(["Open", "開啟"]);
    expect(skipReason(select(), englishOf(select(), byText), skipped, byText)).toBeNull();
    // Without the entries that pair them, the English is not known: held to the skip list as before.
    expect(skipReason(select(), englishOf(select(), byText), skipped)).toBe("skip list");
    // The row's state menu: its aria-label the plugin's too, bb's English under it.
    const row = select({
      role: null,
      haspopup: "menu",
      aria: "變更議題 #12 的狀態，目前為開啟",
      label: "變更議題 #12 的狀態，目前為開啟",
      textEnglish: "open",
      history: ["Change issue #12 state, currently open"],
    });
    expect(skipReason(row, englishOf(row, byText), skipped, byText)).toBeNull();
  });

  it("knows the English only where an entry pairs it with the text, not a template's shape the page took (review of #467)", () => {
    // de: the page took "Auf die oberste Ebene verschieben" over "On studio-mac" for "On {name}".
    const de = { "Move to top level": "Auf die oberste Ebene verschieben" };
    const deText = englishByText(de);
    const moved = select({ text: "Auf die oberste Ebene verschieben", fullText: "Auf die oberste Ebene verschieben", label: "Auf die oberste Ebene verschieben", textEnglish: "On studio-mac" });
    expect(knownText(moved, deText)).toBe(false);
    expect(englishOf(moved, deText)).toContain("Move to top level");
    expect(skipReason(moved, englishOf(moved, deText), skipTexts(de), deText)).toBe("skip list");
    expect(knownText(select(), byText)).toBe(true);
    expect(knownText(select({ textKnown: false }), byText)).toBe(false);
  });

  it("keeps the skip list as strong: bb's English on it, a text not recorded whole, and the other labels as shown", () => {
    // The plugin's 開啟 over bb's "Turn on".
    const turnOn = select({ textEnglish: "Turn on" });
    expect(skipReason(turnOn, englishOf(turnOn, byText), skipped, byText)).toBe("skip list");
    // A text the page did not record whole: read back by the entries, as before.
    for (const unknown of [select({ textKnown: false }), select({ textKnown: false, textEnglish: null }), select({ textKnown: undefined })]) {
      expect(englishOf(unknown, byText)).toContain("Turn on");
      expect(skipReason(unknown, englishOf(unknown, byText), skipped, byText)).toBe("skip list");
    }
    // Its `title`, its `aria-label` and what `aria-labelledby` names keep their reading as shown.
    for (const fields of [{ title: "開啟" }, { aria: "開啟", label: "開啟" }, { named: "開啟", namedParts: ["開啟"] }]) {
      const other = select(fields);
      expect(skipReason(other, englishOf(other, byText), skipped, byText), JSON.stringify(fields)).toBe("skip list");
    }
    expect(englishOf(select({ title: "開啟" }), byText)).toContain("Turn on");
  });

  it("is not clicked once the English under the same text changed since it was listed (review round 3 of #467)", () => {
    // zh-TW: "Add folder" and "New folder" both read 新增資料夾; the same element, the same text, another English.
    const planned = select({ text: "新增資料夾", fullText: "新增資料夾", label: "新增資料夾", textEnglish: "Add folder", hit: "self" });
    expect(sameTrigger(planned, { ...planned })).toBe(true);
    expect(sameTrigger(planned, { ...planned, textEnglish: "New folder" })).toBe(false);
    expect(sameTrigger(planned, { ...planned, textKnown: false })).toBe(false);
  });
});

describe("planTriggers", () => {
  const byText = new Map();

  it("opens each trigger once per layout, on the first screen that has it", () => {
    const seen = new Set();
    const list = [
      trigger({ index: 0, region: "sidebar", aria: "New thread options", label: "New thread options" }),
      trigger({ index: 1, aria: "More", label: "More" }),
      // The same "More" of the next row of a list.
      trigger({ index: 2, aria: "More", label: "More" }),
      trigger({ index: 3, haspopup: "listbox", aria: "More", label: "More" }),
      trigger({ index: 4, region: "rail", aria: "More", label: "More" }),
    ];
    const first = planTriggers(list, { byText, seen, limit: 10 });
    expect(first.open.map(({ index }) => index)).toEqual([0, 1, 3, 4]);
    // The caller marks what it tried.
    for (const { key } of first.open) seen.add(key);
    // bb's frame and a list's rows on the next screen: opened already.
    const next = planTriggers([...list, trigger({ index: 5, aria: "Theme", label: "Theme" })], { byText, seen, limit: 10 });
    expect(next.open.map(({ index }) => index)).toEqual([5]);
    // Planned and never tried (the screen's pass ended early): tried on a later screen.
    const unseen = planTriggers(list, { byText, seen: new Set(), limit: 10 });
    expect(unseen.open.map(({ index }) => index)).toEqual([0, 1, 3, 4]);
    expect(triggerKey(list[0], ["New thread options"])).toBe("sidebar|menu|New thread options");
  });

  it("tells the GitHub plugin's look-alike menus apart by their place (#465)", () => {
    const list = [
      trigger({ index: 0, aria: null, text: "Edit", label: "Edit", place: "Assignees" }),
      trigger({ index: 1, aria: null, text: "Edit", label: "Edit", place: "Labels" }),
      trigger({ index: 2, aria: null, text: "⋮", label: "⋮", place: "Issues" }),
      // The next row's "⋮" of the same list: opened already.
      trigger({ index: 3, aria: null, text: "⋮", label: "⋮", place: "Issues" }),
    ];
    const seen = new Set();
    const first = planTriggers(list, { byText, seen, limit: 10 });
    expect(first.open.map(({ index }) => index)).toEqual([0, 1, 2]);
    for (const { key } of first.open) seen.add(key);
    // The pull requests' list, on its own screen.
    const pulls = [trigger({ index: 0, aria: null, text: "⋮", label: "⋮", place: "Pull requests" })];
    expect(planTriggers(pulls, { byText, seen, limit: 10 }).open.map(({ key }) => key)).toEqual(["main|menu|⋮|Pull requests"]);
    expect(triggerKey(list[1], ["Edit"])).toBe("main|menu|Edit|Labels");
    // Anywhere else no place: the key as before.
    expect(triggerKey(trigger({ place: null }), ["More"])).toBe("main|menu|More");
    // A label with the separator in it is not a label with a place (review of #467).
    const piped = trigger({ index: 4, aria: null, text: "Edit|Labels", label: "Edit|Labels", place: null });
    expect(triggerKey(piped, ["Edit|Labels"])).not.toBe(triggerKey(list[1], ["Edit"]));
    expect(triggerKey(trigger({ place: "Labels|x" }), ["Edit"])).not.toBe(triggerKey(trigger({ place: "Labels" }), ["Edit|x"]));
    expect(planTriggers([list[1], piped], { byText, seen: new Set(), limit: 10 }).open.map(({ index }) => index)).toEqual([1, 4]);
  });

  it("tells context menus apart by the kind of element, not by its label (a name)", () => {
    const seen = new Set();
    const rows = ["Release", "Fix login"].map((title, index) =>
      trigger({ index, haspopup: null, aria: null, text: title, label: title, region: "sidebar", signature: "div class data-sidebar-thread-id" }),
    );
    const footer = trigger({ index: 2, haspopup: null, aria: null, text: "Report a bug", label: "Report a bug", region: "sidebar", signature: "li class data-sidebar" });
    expect(planTriggers([...rows, footer], { byText, seen, limit: 10 }).open.map(({ index }) => index)).toEqual([0, 2]);
    expect(triggerKey(rows[1], ["Fix login"])).toBe("sidebar|context div class data-sidebar-thread-id|");
    // A control's own label still says when it acts.
    const voice = trigger({ index: 3, haspopup: null, aria: "Start voice input", label: "Start voice input", region: "main", signature: "button aria-label class" });
    expect(skipReason(voice, ["Start voice input"])).toBe("skip list");
  });

  it("hovers any trigger with a label, and none without", () => {
    const list = [trigger({ index: 0, aria: "Delete", label: "Delete" }), trigger({ index: 1, aria: null, label: "" })];
    const { open, skipped } = planTriggers(list, { byText, seen: new Set(), limit: 10, hover: true });
    expect(open.map(({ index }) => index)).toEqual([0]);
    expect(skipped).toEqual({ "no label": 1 });
  });

  it("counts what it leaves closed, and leaves a trigger past the limit for a later screen", () => {
    const seen = new Set();
    const list = [
      trigger({ index: 0, aria: "Delete", label: "Delete" }),
      trigger({ index: 1, href: "/x", aria: "Go", label: "Go" }),
      trigger({ index: 2, region: "sidebar", aria: "A", label: "A" }),
      trigger({ index: 3, region: "sidebar", aria: "B", label: "B" }),
    ];
    const left = new Set();
    const first = planTriggers(list, { byText, seen, left, limit: 1 });
    expect(first.open.map(({ index }) => index)).toEqual([2]);
    expect(first.skipped).toEqual({ "skip list": 1, link: 1, limit: 1 });
    for (const { key } of first.open) seen.add(key);
    const next = planTriggers(list, { byText, seen, left, limit: 1 });
    expect(next.open.map(({ index }) => index)).toEqual([3]);
    // What was left closed for what it is stays closed, counted once.
    expect(next.skipped).toEqual({});
  });

  it("opens the next trigger of a key when the first is disabled (review of #450)", () => {
    const list = [
      trigger({ index: 0, aria: "More", label: "More", disabled: true }),
      trigger({ index: 1, aria: "More", label: "More" }),
    ];
    const { open, skipped } = planTriggers(list, { byText, seen: new Set(), limit: 10 });
    expect(open.map(({ index }) => index)).toEqual([1]);
    expect(skipped).toEqual({ disabled: 1 });
  });

  it("keeps the limits of a sample below the full pass's", () => {
    for (const key of Object.keys(POPOVER_LIMITS.full)) {
      expect(POPOVER_LIMITS.sample[key]).toBeLessThanOrEqual(POPOVER_LIMITS.full[key]);
    }
  });
});

// ---------------------------------------------------------------------------
// In the page, in Chrome
// ---------------------------------------------------------------------------

const script = pageScript({
  list: ["Einstellungen", "Mehr", "Thema", "Hell", "Dunkel"],
  punctuation: TRAILING_PUNCTUATION.source,
  sources: [],
  entries: [
    ["Settings", "Einstellungen"],
    ["More", "Mehr"],
    ["Theme", "Thema"],
    ["Light", "Hell"],
    ["Dark", "Dunkel"],
  ],
  protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
  dom: domSource(root),
});

/**
 * A screen with triggers of every kind the pass meets: a menu that opens on
 * a click (and records it), a link and a submit button with `aria-haspopup`,
 * a disabled one, one hidden, one in the sidebar, and the title tooltips.
 */
const PAGE = `<!doctype html><html><body>
  <div data-sidebar="sidebar"><button id="side" aria-haspopup="menu" aria-label="Mehr">⋯</button></div>
  <main>
    <button id="theme" aria-haspopup="menu" aria-controls="theme-menu" title="Thema">Thema</button>
    <a href="/elsewhere" aria-haspopup="menu">Elsewhere</a>
    <form><button aria-haspopup="dialog">Submit it</button></form>
    <button aria-haspopup="menu" disabled>Off</button>
    <button aria-haspopup="menu" style="display: none">Hidden</button>
    <button aria-haspopup="false">Nothing</button>
    <span title="Settings">i</span><span title="Settings">i</span>
    <span class="bb-thread-title" title="Release notes">Release notes</span>
  </main>
  <div data-radix-popper-content-wrapper id="old"><div role="menu"><div role="menuitem">Old</div></div></div>
  <script>
    document.getElementById("theme").addEventListener("click", () => {
      const wrapper = document.createElement("div");
      wrapper.setAttribute("data-radix-popper-content-wrapper", "");
      wrapper.innerHTML = '<div role="menu" id="theme-menu" data-state="open"><div role="menuitem">Hell</div><div role="menuitem">Dark</div></div>';
      document.body.appendChild(wrapper);
    });
  </script>
</body></html>`;

// Chrome as every test file that needs one starts it (#454).
const chrome = chromeForFile();

async function withPage(run) {
  const page = await chrome.browser.newPage();
  try {
    await page.setContent(PAGE);
    await page.addScriptTag({ content: script });
    // The plugin wrote "Thema" over bb's "Theme" (as its records say).
    await page.evaluate(() => {
      const text = document.getElementById("theme").firstChild;
      window.__i18nOriginals.set(text, { original: "Theme", written: text.data });
    });
    return await run(page);
  } finally {
    await page.close();
  }
}

describe("the pass in the page", () => {
  it("lists the shown triggers with what tells them apart and what leaves them closed", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      const list = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK]);
      expect(list.map(({ label }) => label)).toEqual(["Mehr", "Thema", "Elsewhere", "Submit it", "Off"]);
      expect(list[0]).toMatchObject({ region: "sidebar", aria: "Mehr", haspopup: "menu", signature: null });
      expect(list[1]).toMatchObject({ region: "main", text: "Thema", textEnglish: "Theme", title: "Thema" });
      expect(list[2].href).toBe("/elsewhere");
      expect(list[3].submit).toBe(true);
      expect(list[4].disabled).toBe(true);
      // Each is marked by its index; a later call marks anew.
      expect(await page.locator(`[${TRIGGER_MARK}="1"]`).getAttribute("id")).toBe("theme");
      const scoped = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "form"]);
      expect(scoped.map(({ label }) => label)).toEqual(["Mehr", "Submit it"]);
      expect(await page.locator(`[${TRIGGER_MARK}]`).count()).toBe(2);
      const { open, skipped } = planTriggers(list, { byText: new Map(), seen: new Set(), limit: 10 });
      expect(open.map(({ english }) => english)).toEqual(["Mehr", "Theme"]);
      expect(skipped).toEqual({ link: 1, submit: 1, disabled: 1 });
    });
  });

  it("finds the popup the click opened, not one that was there, scores it alone and sees it go", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK]);
      const selector = `[${TRIGGER_MARK}="1"]`;
      await page.evaluate(markPopups, [POPUPS, SEEN_MARK]);
      expect(await page.evaluate(findPopup, [selector, POPUPS, SEEN_MARK, POPUP_MARK])).toBeNull();
      await page.locator(selector).click();
      expect(await page.evaluate(findPopup, [selector, POPUPS, SEEN_MARK, POPUP_MARK])).toBe("menu");
      expect(await page.locator(`[${POPUP_MARK}]`).count()).toBe(1);
      expect(await page.locator(`[${POPUP_MARK}] #theme-menu`).count()).toBe(1);
      expect(await page.evaluate(popupOpen, POPUP_MARK)).toBe(true);
      const scanned = await page.evaluate(scanPage, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        null,
        `[${POPUP_MARK}]`,
        PLACEHOLDER_FIELDS,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(scanned).toMatchObject({ translated: 1, left: ["Dark"] });
      // On its way out (Radix's fade), then gone.
      await page.evaluate(() => document.getElementById("theme-menu").setAttribute("data-state", "closed"));
      expect(await page.evaluate(popupOpen, POPUP_MARK)).toBe(false);
      await page.evaluate(() => document.getElementById("theme-menu").parentElement.remove());
      expect(await page.evaluate(popupOpen, POPUP_MARK)).toBe(false);
      await page.evaluate(clearMarks, [TRIGGER_MARK, SEEN_MARK, POPUP_MARK]);
      expect(await page.locator(`[${TRIGGER_MARK}], [${SEEN_MARK}], [${POPUP_MARK}]`).count()).toBe(0);
    });
  });

  it("leaves closed what would act: a button of a form elsewhere, a reset, a toggle, an open menu's item (review of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="extra"><form id="filters"></form>' +
            '<button form="filters" aria-haspopup="menu">Filter</button>' +
            '<form><button type="reset" aria-haspopup="menu">Options</button><button type="button" aria-haspopup="menu">Plain</button></form>' +
            '<button aria-haspopup="menu" aria-pressed="false">Maximize</button>' +
            '<div role="menu"><div role="menuitem" aria-haspopup="menu">Notifications</div></div>' +
            '<div role="combobox" contenteditable="true">Prompt</div></div>',
        );
      });
      const list = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#extra"]);
      const byLabel = Object.fromEntries(list.filter(({ region }) => region === "main").map((item) => [item.label, item]));
      expect(byLabel.Filter.submit).toBe(true);
      expect(byLabel.Options).toMatchObject({ reset: true, submit: false });
      expect(byLabel.Plain).toMatchObject({ reset: false, submit: false });
      expect(byLabel.Maximize.toggle).toBe(true);
      expect(byLabel.Notifications.item).toBe(true);
      expect(byLabel.Prompt.editable).toBe(true);
      const { open, skipped } = planTriggers(list, { byText: new Map(), seen: new Set(), limit: 20 });
      expect(open.filter(({ region }) => region === "main").map(({ label }) => label)).toEqual(["Plain"]);
      expect(skipped).toEqual({ submit: 1, reset: 1, toggle: 1, "menu item": 1, "text field": 1 });
    });
  });

  it("sees a trigger that changed since it was listed, and keeps bb's English of its label", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.addScriptTag({ content: `window.__livecheckLabels = (${recordLabels})();` });
      // The plugin writes its translation over bb's English.
      await page.evaluate(() => document.getElementById("side").setAttribute("aria-label", "Удалить тред…"));
      await page.waitForTimeout(50);
      const [side] = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK]);
      expect(side.history).toEqual(["Mehr"]);
      const [same] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, "0"]);
      expect(sameTrigger(side, same)).toBe(true);
      await page.evaluate(() => document.getElementById("side").setAttribute("aria-pressed", "true"));
      const [now] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, "0"]);
      expect(sameTrigger(side, now)).toBe(false);
      await page.evaluate(() => document.getElementById("side").remove());
      expect(await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, "0"])).toEqual([]);
      expect(sameTrigger(side, undefined)).toBe(false);
    });
  });

  it("finds a popup that was hidden before the click, and not a section the trigger names that was shown already", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<button id="unhide" aria-haspopup="dialog">Unhide</button><div role="dialog" id="hidden-dialog" hidden><p>Hell</p></div>' +
            '<button id="names" aria-haspopup="menu" aria-controls="section">Names</button><section id="section"><p>Hell</p></section>' +
            '<div role="dialog" id="first-closed"><button data-state="closed">Hell</button></div>',
        );
      });
      await page.evaluate(markPopups, [POPUPS, SEEN_MARK, "#unhide"]);
      await page.evaluate(() => document.getElementById("hidden-dialog").removeAttribute("hidden"));
      expect(await page.evaluate(findPopup, ["#unhide", POPUPS, SEEN_MARK, POPUP_MARK])).toBe("dialog");
      expect(await page.locator(`#hidden-dialog[${POPUP_MARK}]`).count()).toBe(1);
      await page.evaluate(clearMarks, [POPUP_MARK, SEEN_MARK]);
      await page.evaluate(markPopups, [POPUPS, SEEN_MARK, "#names"]);
      expect(await page.evaluate(findPopup, ["#names", POPUPS, SEEN_MARK, POPUP_MARK])).toBeNull();
      // A dialog whose first child is a closed control is open.
      await page.evaluate(clearMarks, [POPUP_MARK, SEEN_MARK]);
      await page.evaluate((mark) => document.getElementById("first-closed").setAttribute(mark, ""), POPUP_MARK);
      expect(await page.evaluate(popupOpen, POPUP_MARK)).toBe(true);
    });
  });

  it("leaves closed a trigger inside a control, one named by aria-labelledby, and one whose long text says it acts (review round 2 of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        const long = "x".repeat(90);
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="r2"><form><button><span aria-haspopup="menu">Filter</span></button></form>' +
            '<div role="menuitem"><span aria-haspopup="menu">Inner</span></div>' +
            '<span id="lbl">Delete thread</span><button type="button" aria-haspopup="menu" aria-labelledby="lbl">⋯</button>' +
            `<button type="button" aria-haspopup="menu" id="long">Delete ${long}</button></div>`,
        );
      });
      const list = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r2"]);
      const own = list.filter(({ region }) => region === "main");
      expect(own.map(({ inside }) => inside)).toEqual(["button", "div menuitem", null, null]);
      expect(own[2]).toMatchObject({ named: "Delete thread" });
      expect(own[3].text).toBeNull();
      expect(own[3].fullText).toMatch(/^Delete x+$/);
      const { open, skipped } = planTriggers(own, { byText: new Map(), seen: new Set(), limit: 10 });
      expect(open).toEqual([]);
      expect(skipped).toEqual({ "inside a control": 2, "skip list": 2 });
    });
  });

  it("sees a long text that changed, and a click that would land on something else (review round 2 of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          `<div id="r3"><button type="button" aria-haspopup="menu" id="sel">Select ${"y".repeat(90)}</button></div>`,
        );
      });
      const list = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r3"]);
      const planned = list.find(({ region, fullText }) => region === "main" && fullText?.startsWith("Select"));
      const again = () => page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, String(planned.index)]);
      expect(sameTrigger(planned, (await again())[0])).toBe(true);
      await page.evaluate(() => (document.getElementById("sel").textContent = `Delete ${"y".repeat(90)}`));
      const [changed] = await again();
      expect(sameTrigger(planned, changed)).toBe(false);
      expect(skipReason(changed, englishOf(changed, new Map()))).toBe("skip list");
      // Back as it was, but covered: the click would land elsewhere.
      await page.evaluate(() => {
        document.getElementById("sel").textContent = `Select ${"y".repeat(90)}`;
        const box = document.getElementById("sel").getBoundingClientRect();
        const cover = document.createElement("div");
        cover.style.cssText = `position: fixed; left: ${box.left}px; top: ${box.top}px; width: ${box.width}px; height: ${box.height}px; z-index: 9`;
        document.body.appendChild(cover);
      });
      const [covered] = await again();
      expect(covered.hit).toBe("covered");
      expect(sameTrigger(planned, covered)).toBe(false);
      // A right click on a row may land on a control inside it, not on a cover.
      expect(sameTrigger({ ...planned, signature: "div" }, { ...planned, hit: "a control inside" })).toBe(true);
      expect(sameTrigger(planned, { ...planned, hit: "a control inside" })).toBe(false);
      expect(sameTrigger({ ...planned, signature: "div" }, { ...planned, hit: "covered" })).toBe(false);
    });
  });

  it("leaves closed a trigger that acts by itself: a label, a summary, a switch, one checked (review round 3 of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="r4"><form><button id="send">Send</button></form><label for="send" aria-haspopup="menu">Options</label>' +
            '<details><summary aria-haspopup="menu">More</summary><p>x</p></details>' +
            '<button type="button" role="switch" aria-haspopup="menu" aria-checked="false">Sync</button>' +
            '<button type="button" aria-haspopup="menu" aria-checked="true">View</button></div>',
        );
      });
      const own = (await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r4"])).filter(({ region }) => region === "main");
      expect(own.map(({ acts }) => acts)).toEqual([true, true, true, true]);
      const { open, skipped } = planTriggers(own, { byText: new Map(), seen: new Set(), limit: 10 });
      expect(open).toEqual([]);
      expect(skipped).toEqual({ "acts on a click": 4 });
    });
  });

  it("leaves closed a native select, a role list with an item's role, and sees what opens on a hover (confirming round of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="r6"><select aria-haspopup="listbox" size="3"><option selected>First</option><option>Second</option></select>' +
            '<div role="menuitem button" aria-haspopup="menu" tabindex="0">Item</div>' +
            '<button type="button" aria-haspopup="menu" id="hovering">More</button>' +
            '<span id="p1">Удалить тред</span><span id="p2">Example</span><button type="button" aria-haspopup="menu" aria-labelledby="p1 p2">⋯</button></div>',
        );
        // A handler of the pointer coming on it, as React keeps it on the element.
        document.getElementById("hovering")["__reactProps$test"] = { onPointerEnter: () => {} };
      });
      const own = (await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r6"])).filter(({ region }) => region === "main");
      expect(own.map(({ tag }) => tag)).toEqual(["select", "div", "button", "button"]);
      expect(own[0].acts).toBe(true);
      expect(own[1].item).toBe(true);
      expect(own[2].hoverIntent).toBe(true);
      expect(own[3].namedParts).toEqual(["Удалить тред", "Example"]);
      const byText = englishByText({ "Delete thread": "Удалить тред" });
      const skipped = new Set(["Удалить тред"]);
      expect(skipReason(own[3], englishOf(own[3], byText), skipped)).toBe("skip list");
      const { open } = planTriggers(own, { byText, skipped, seen: new Set(), limit: 10 });
      // The one that opens on a hover is planned; the pass only hovers it.
      expect(open.map(({ tag, hoverIntent }) => `${tag} ${hoverIntent}`)).toEqual(["button true"]);
    });
  });

  it("lists the GitHub plugin's place of a trigger and whether the page recorded its text whole (#465)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        // bb 0.52's GitHub plugin: the list's tabs (Radix) and a row's actions; an issue's
        // aside, a heading beside each "Edit" (`Pe` → `h3`) and the state select (zh-TW).
        const menu = (text) => `<button type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed">${text}</button>`;
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="r465"><div data-bb-plugin-root="" data-bb-plugin="github"><div class="flex flex-col gap-3"><div class="flex items-center gap-2">' +
            '<div role="tablist"><button type="button" role="tab" aria-selected="true" data-state="active" id="tab">議題</button>' +
            '<button type="button" role="tab" aria-selected="false" data-state="inactive">拉取請求</button></div></div>' +
            `<div class="divide-y"><div><span class="ml-auto flex shrink-0 items-center"><button type="button">開始</button>${menu("⋮")}</span></div></div>` +
            '<div class="flex flex-col gap-5"><div class="flex flex-col gap-2"><h3>狀態</h3>' +
            '<button type="button" role="combobox" aria-expanded="false" id="state"><span><span class="size-2 rounded-full"></span><span id="state-text"> 開啟</span></span></button></div>' +
            `<div class="flex flex-col gap-1"><div class="flex items-center justify-between"><h3>Assignees</h3>${menu("Edit")}</div></div>` +
            `<div class="flex flex-col gap-1.5"><div class="flex items-center justify-between"><h3>Labels</h3>${menu("Edit")}</div></div>` +
            '<button type="button" role="combobox" aria-expanded="false" id="unrecorded"><span>開啟</span></button>' +
            `</div></div></div><div class="flex items-center justify-between"><h3>Assignees</h3>${menu("Edit")}</div></div>`,
        );
        // The plugin wrote over bb's English, as the page recorded it: the tab and the state's text.
        const tab = document.getElementById("tab").firstChild;
        window.__i18nOriginals.set(tab, { original: "Issues", written: tab.data });
        const state = document.getElementById("state-text").firstChild;
        window.__i18nOriginals.set(state, { original: " Open", written: state.data });
      });
      const own = (await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r465"])).filter(({ region }) => region === "main");
      expect(own.map(({ label, place }) => [label, place])).toEqual([
        ["⋮", "Issues"],
        ["開啟", "狀態"],
        ["Edit", "Assignees"],
        ["Edit", "Labels"],
        ["開啟", "Issues"],
        // Outside the GitHub plugin: no place.
        ["Edit", null],
      ]);
      expect(own.map(({ textKnown }) => textKnown)).toEqual([false, true, false, false, false, false]);
      expect(own[1].textEnglish).toBe("Open");
      const dictionary = { Open: "開啟", "Turn on": "開啟" };
      const { open, skipped } = planTriggers(own, { byText: englishByText(dictionary), skipped: skipTexts(dictionary), seen: new Set(), limit: 10 });
      // Both "Edit"s and the state select open; the 開啟 whose English the page does not know stays closed.
      expect(open.map(({ key }) => key)).toEqual([
        "main|menu|⋮|Issues",
        "main|combobox|Open|狀態",
        "main|menu|Edit|Assignees",
        "main|menu|Edit|Labels",
        "main|menu|Edit",
      ]);
      expect(skipped).toEqual({ "skip list": 1 });
    });
  });

  it("does not take a text for known whole beside another text, hidden or shown (review of #467)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        // de: the plugin's "Mehr" over "More" hidden before its "Speichern" over "Save", and the two shown.
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="r467" data-bb-plugin="github">' +
            '<button type="button" aria-haspopup="menu" id="hidden"><span hidden>Mehr</span>Speichern</button>' +
            '<button type="button" aria-haspopup="menu" id="both"><span>Mehr</span> <span>Speichern</span></button>' +
            '<button type="button" aria-haspopup="menu" id="one"><svg width="8" height="8"></svg><span>Speichern</span></button></div>',
        );
        const record = (node, original) => window.__i18nOriginals.set(node, { original, written: node.data });
        for (const id of ["hidden", "both"]) {
          const [more, save] = [...document.getElementById(id).querySelectorAll("span")].map((span) => span.firstChild);
          record(more, "More");
          record(save ?? document.getElementById(id).lastChild, "Save");
        }
        record(document.querySelector("#one span").firstChild, "Save");
      });
      const own = (await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r467"])).filter(({ region }) => region === "main");
      expect(own.map(({ fullText, textEnglish, textKnown }) => [fullText, textEnglish, textKnown])).toEqual([
        ["Speichern", "More Save", false],
        ["Mehr Speichern", "More Save", false],
        ["Speichern", "Save", true],
      ]);
      // "More Save" passes the skip list's English, but the hidden one's "Speichern", read back by the
      // entries, is "Save": closed, as before #465. Taken for known whole, it would open.
      const dictionary = { Save: "Speichern", More: "Mehr" };
      const byText = englishByText(dictionary);
      const skipped = skipTexts(dictionary);
      const reasons = own.map((each) => skipReason(each, englishOf(each, byText), skipped, byText));
      expect(reasons[0]).toBe("skip list");
      // Taken for known whole with an entry of "More Save" that reads "Speichern", it would open.
      const pairs = englishByText({ ...dictionary, "More Save": "Speichern" });
      const taken = { ...own[0], textKnown: true };
      expect(skipReason(taken, englishOf(taken, pairs), skipped, pairs)).toBeNull();
      // Two texts shown: read as before #465, as its English "More Save" would be.
      expect(reasons[1]).toBe(skipReason({ ...own[1], textKnown: undefined }, englishOf({ ...own[1], textKnown: undefined }, byText), skipped, byText));
      // One text, all it shows: by its English, "Save", on the skip list.
      expect(reasons[2]).toBe("skip list");
    });
  });

  it("knows no English the page took by a template's shape alone, through its own records (review of #467)", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent("<!doctype html><html><body><main></main></body></html>");
      // de: "On {name}" → "Auf {name}" pairs any "Auf …" with any "On …"; the dictionary's "Move to top level".
      const entries = [["Move to top level", "Auf die oberste Ebene verschieben"]];
      await page.addScriptTag({
        content: pageScript({ list: entries.map(([, text]) => text), punctuation: TRAILING_PUNCTUATION.source, sources: [], entries, templatePairs: [["^On (.+)$", "^Auf (.+)$"]], dom: domSource(root) }),
      });
      await page.evaluate(async () => {
        document.querySelector("main").insertAdjacentHTML("beforeend", '<button type="button" aria-haspopup="menu" id="moved">On studio-mac</button>');
        await new Promise((resolve) => setTimeout(resolve, 0));
        // bb reuses the node for another label.
        document.getElementById("moved").firstChild.data = "Auf die oberste Ebene verschieben";
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      const [moved] = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "main"]);
      // The page recorded "On studio-mac" under it, one text, all it shows.
      expect(moved).toMatchObject({ textEnglish: "On studio-mac", textKnown: true, fullText: "Auf die oberste Ebene verschieben" });
      const dictionary = Object.fromEntries(entries);
      const byText = englishByText(dictionary);
      expect(knownText(moved, byText)).toBe(false);
      expect(skipReason(moved, englishOf(moved, byText), skipTexts(dictionary), byText)).toBe("skip list");
      expect(planTriggers([moved], { byText, skipped: skipTexts(dictionary), seen: new Set(), limit: 10 }).open).toEqual([]);
    } finally {
      await page.close();
    }
  });

  it("reads a long translated text back through the dictionary for the skip list", () => {
    const long = "Установить Tailscale на машину этого сервера, чтобы открывать bb через ваш tailnet";
    const byText = englishByText({ "Install Tailscale on this server's machine to reach bb over your tailnet": long });
    const button = trigger({ aria: null, text: null, fullText: long, label: long.slice(0, 80) });
    expect(skipReason(button, englishOf(button, byText))).toBe("skip list");
    expect(skipReason(button, [], new Set([long]))).toBe("skip list");
  });

  it("reads what is at the very point a click will land, not at the middle it moved to (review round 3 of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="r5"><button type="button" aria-haspopup="menu" id="moving" style="position: fixed; left: 120px; top: 120px; width: 100px; height: 40px">Theme</button>' +
            '<button type="button" id="under" style="position: fixed; left: 120px; top: 120px; width: 100px; height: 40px; z-index: -1">Send</button>' +
            '<div role="combobox" aria-haspopup="listbox" id="wide" style="position: fixed; left: -100px; top: 300px; width: 300px; height: 40px">' +
            '<span style="position: absolute; left: 0; width: 150px">x</span><div role="option" style="position: absolute; left: 160px; top: 0; width: 140px; height: 40px">One</div></div></div>',
        );
      });
      const own = (await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, "#r5"])).filter(({ region }) => region === "main");
      const moving = own.find(({ text }) => text === "Theme");
      const [before] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, String(moving.index)]);
      expect(before).toMatchObject({ hit: "self", point: [170, 140] });
      // It moves away after the hover: at the point the pointer is, "Send" is left.
      await page.evaluate(() => (document.getElementById("moving").style.left = "300px"));
      const [after] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, String(moving.index), before.point]);
      expect(after.hit).toBe("covered");
      expect(sameTrigger(moving, after)).toBe(false);
      // Half outside the window: the middle of its visible part is an option inside it.
      const wide = own.find(({ role }) => role === "combobox");
      const [half] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, false, String(wide.index)]);
      expect(half.hit).toBe("a control inside");
      expect(sameTrigger(wide, half)).toBe(false);
    });
  });

  it("takes a menu kept mounted under inert for new once it shows (final review of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.head.insertAdjacentHTML("beforeend", "<style>[inert] { height: 0; overflow: hidden; }</style>");
        document.body.insertAdjacentHTML(
          "beforeend",
          '<button type="button" aria-haspopup="menu" id="late">Late</button>' +
            '<div data-radix-popper-content-wrapper id="mounted" inert><div role="menu"><div role="menuitem">Hell</div></div></div>',
        );
      });
      await page.evaluate(markPopups, [POPUPS, SEEN_MARK, "#late"]);
      expect(await page.locator(`#mounted[${SEEN_MARK}], #mounted [${SEEN_MARK}]`).count()).toBe(0);
      expect(await page.evaluate(findPopup, ["#late", POPUPS, SEEN_MARK, POPUP_MARK])).toBeNull();
      // The hover's timer takes inert away: now it is shown, and new.
      await page.evaluate(() => document.getElementById("mounted").removeAttribute("inert"));
      expect(await page.evaluate(findPopup, ["#late", POPUPS, SEEN_MARK, POPUP_MARK])).toBe("menu");
      expect(await page.evaluate(popupOpen, POPUP_MARK)).toBe(true);
      // Escape puts it back under inert: closed, no second Escape.
      await page.evaluate(() => document.getElementById("mounted").setAttribute("inert", ""));
      expect(await page.evaluate(popupOpen, POPUP_MARK)).toBe(false);
    });
  });

  it("finds a menu that opens inside a section shown before, and leaves a tooltip to the hover", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<button id="sec-trigger" aria-haspopup="menu" aria-controls="sec">Sec</button><section id="sec" role="dialog"><p>Hell</p></section>' +
            '<div data-radix-popper-content-wrapper id="tip"><div>Thema<span role="tooltip">Thema</span></div></div>',
        );
      });
      await page.evaluate(clearMarks, [SEEN_MARK]);
      // The tooltip shows after the marks were set (a hover), and a menu opens inside the section.
      await page.evaluate(() => document.getElementById("tip").remove());
      await page.evaluate(markPopups, [POPUPS, SEEN_MARK, "#sec-trigger"]);
      await page.evaluate(() => {
        document.body.insertAdjacentHTML("beforeend", '<div data-radix-popper-content-wrapper id="tip2"><div>Thema<span role="tooltip">Thema</span></div></div>');
        document.getElementById("sec").insertAdjacentHTML("beforeend", '<div role="menu" id="inner"><div role="menuitem">Hell</div></div>');
      });
      expect(await page.evaluate(findPopup, ["#sec-trigger", POPUPS, SEEN_MARK, POPUP_MARK])).toBe("menu");
      expect(await page.locator(`#inner[${POPUP_MARK}]`).count()).toBe(1);
    });
  });

  it("keeps the latest values of each label, and tells a fragment of the same page", async (context) => {
    expect(sameDocument("http://127.0.0.1:39886/screen#one", "http://127.0.0.1:39886/screen#two")).toBe(true);
    expect(sameDocument("http://127.0.0.1:39886/screen", "http://127.0.0.1:39886/screen#two")).toBe(true);
    expect(sameDocument("http://127.0.0.1:39886/screen#one", "http://127.0.0.1:39886/screen")).toBe(false);
    expect(sameDocument("http://127.0.0.1:39886/a", "http://127.0.0.1:39886/b#x")).toBe(false);
    expect(sameDocument("about:blank", "nonsense")).toBe(false);
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.addScriptTag({ content: `window.__livecheckLabels = (${recordLabels})();` });
      await page.evaluate(async () => {
        const side = document.getElementById("side");
        for (let i = 0; i < 10; i += 1) side.setAttribute("title", `t${i}`);
        side.setAttribute("aria-label", "Установить Example");
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      const [side] = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK]);
      // The title's latest eight values before its last (t0 dropped), and the aria-label's own.
      expect(side.history).toEqual(["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "Mehr"]);
    });
  });

  it("tells a phone's drawer of menu items or options for the menu or the select it is", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      for (const [inner, kind] of [
        ['<div role="menuitem">Hell</div>', "menu"],
        ['<div role="option">Hell</div>', "listbox"],
        ["<p>Hell</p>", "dialog"],
      ]) {
        await page.evaluate(markPopups, [POPUPS, SEEN_MARK]);
        await page.evaluate((html) => {
          const drawer = document.createElement("div");
          drawer.setAttribute("role", "dialog");
          drawer.setAttribute("data-persistent-drawer-content", "");
          drawer.setAttribute("data-state", "open");
          drawer.innerHTML = html;
          document.body.appendChild(drawer);
        }, inner);
        expect(await page.evaluate(findPopup, ["#theme", POPUPS, SEEN_MARK, POPUP_MARK])).toBe(kind);
        expect(await page.evaluate(popupKind, POPUP_MARK)).toBe(kind);
        await page.evaluate(clearMarks, [POPUP_MARK]);
      }
    });
  });

  it("leaves Radix's copy of a tooltip for screen readers out, not a tooltip that is itself the text", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div data-radix-popper-content-wrapper data-livecheck-popup><div data-state="delayed-open">Thema' +
            '<span role="tooltip" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0)">Thema</span></div></div>' +
            '<div data-radix-popper-content-wrapper data-other><div role="tooltip">Thema</div></div>',
        );
      });
      expect(await page.evaluate(quietTooltipCopy, POPUP_MARK)).toBe(1);
      expect(await page.locator(`[${POPUP_MARK}] [role="tooltip"]`).getAttribute("translate")).toBe("no");
      expect(await page.evaluate(quietTooltipCopy, "data-other")).toBe(0);
      const scanned = await page.evaluate(scanPage, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        null,
        `[${POPUP_MARK}]`,
        PLACEHOLDER_FIELDS,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(scanned.translated).toBe(1);
    });
  });

  it("lists the items of a menu that open a submenu, and what opens a context menu", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div data-livecheck-popup><div role="menu"><div role="menuitem">Pin</div>' +
            '<div role="menuitem" aria-haspopup="menu">Benachrichtigungen</div>' +
            '<div role="menuitem" aria-haspopup="menu" data-disabled>Move</div></div></div>',
        );
      });
      expect(await page.evaluate(submenuItems, [POPUP_MARK, ITEM_MARK])).toEqual([
        { index: 0, label: "Benachrichtigungen", textEnglish: null },
      ]);
      // No React on this page: nothing opens a context menu.
      expect(await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, true])).toEqual([]);
      // A component's props as React keeps them on its element.
      await page.evaluate(() => {
        const row = document.createElement("div");
        row.setAttribute("data-sidebar-thread-id", "thr_1");
        row.textContent = "Release";
        row["__reactProps$test"] = { onContextMenu: () => {} };
        document.querySelector('[data-sidebar="sidebar"]').appendChild(row);
      });
      expect(await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, true])).toMatchObject([
        { region: "sidebar", text: "Release", signature: "div data-sidebar-thread-id" },
      ]);
    });
  });

  it("reads the titles of a form whose fields cover its members, and of a closed trigger of Radix's (review of #450)", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<form translate="inherit"><input name="parentElement"><input name="closest"><input name="getAttribute">' +
            '<button type="button" title="Help">?</button></form><button type="button" data-state="closed" title="Theme">T</button>',
        );
      });
      const titles = await page.evaluate(titleTexts, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(titles.map(({ text }) => text)).toEqual(["Thema", "Settings", "Help", "Theme"]);
    });
  });

  it("counts a title the plugin translated in its place, by its engine of name hints (#452)", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        '<!doctype html><html><body><button id="install" title="Install Quill">+</button><button id="never" title="Plugin „Quill“ installieren">+</button></body></html>',
      );
      await page.addScriptTag({
        content: pageScript({
          list: [],
          punctuation: TRAILING_PUNCTUATION.source,
          sources: [],
          names: { engine: engineSource(root), entries: [{ en: "Install {name}", text: "Plugin „{name}“ installieren", place: "plugin" }] },
          protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
          dom: domSource(root),
        }),
      });
      // The plugin's write over bb's English; the other title was never bb's English.
      await page.evaluate(() => document.getElementById("install").setAttribute("title", "Plugin „Quill“ installieren"));
      await page.waitForTimeout(50);
      const titles = await page.evaluate(titleTexts, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(titles).toEqual([{ text: "Plugin „Quill“ installieren", translated: true, english: true }]);
      // Each text once, translated where any element shows the plugin's translation, whatever their order (review of #458).
      await page.evaluate(() => document.body.append(document.getElementById("install")));
      const reversed = await page.evaluate(titleTexts, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(reversed).toEqual(titles);
      await page.evaluate(() => document.getElementById("install").remove());
      const left = await page.evaluate(titleTexts, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(left).toEqual([{ text: "Plugin „Quill“ installieren", translated: false, english: true }]);
    } finally {
      await page.close();
    }
  });

  it("reads each title tooltip once, not a name a person gave", async (context) => {
    if (chrome.browser === null) context.skip();
    await withPage(async (page) => {
      const titles = await page.evaluate(titleTexts, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      expect(titles).toEqual([
        { text: "Thema", translated: true, english: true },
        { text: "Settings", translated: false, english: true },
      ]);
    });
  });
});

describe("the toast of the one action the check takes (#453)", () => {
  // bb 0.52's "Copy link" of a thread (its `copyLink` action): the clipboard's
  // writeText, else `document.execCommand("copy")`, then sonner's toast with
  // its title in `[data-title]`. Another toast (`#other`) may show at the
  // same time: it is not the step's.
  const COPY_PAGE = `<ol data-sonner-toaster><li data-sonner-toast data-type="success" data-mounted="true"><div data-content><div data-title>Thread-Link kopiert</div></div></li></ol>
    <button id="copy">Link kopieren</button><button id="other">Other</button><button id="late">Late</button>
    <script>
      const toast = (type, title) => {
        const element = document.createElement("li");
        element.setAttribute("data-sonner-toast", "");
        element.setAttribute("data-type", type);
        element.setAttribute("data-mounted", "false");
        element.innerHTML = '<div data-icon></div><div data-content><div data-title></div><div data-description>Details</div></div>';
        element.querySelector("[data-title]").textContent = title;
        document.querySelector("ol").append(element);
        setTimeout(() => element.setAttribute("data-mounted", "true"), 100);
      };
      // The test holds the copy's toast back until it lets it go (\`__holdCopyToast\`).
      let release = null;
      window.__releaseCopyToast = () => release?.();
      document.getElementById("copy").addEventListener("click", async () => {
        const link = location.origin + "/projects/p_1/threads/thr_1";
        let copied = false;
        try { await navigator.clipboard.writeText(link); copied = true; } catch {}
        if (!copied) copied = document.execCommand("copy");
        if (window.__holdCopyToast) await new Promise((resolve) => (release = resolve));
        setTimeout(() => toast(copied ? "success" : "error", copied ? "Thread-Link kopiert" : "Thread-Link nicht kopiert"), 150);
      });
      // Someone else's toast, right after the click.
      document.getElementById("other").addEventListener("click", () => toast("success", "Gespeichert"));
      // A copy of the page's own, later: the stand-in still records it.
      document.getElementById("late").addEventListener("click", () => navigator.clipboard.writeText("late"));
    </script>`;
  const COPIED = ["Thread-Link kopiert", "Thread link copied"];
  const FAILED = ["Thread-Link nicht kopiert", "Failed to copy thread link"];

  /** The page at an address of the loopback, served by the test: a secure context, which has `navigator.clipboard`. */
  const copyPage = async () => {
    const page = await chrome.browser.newPage();
    await page.route("http://127.0.0.1:39999/copy", (route) => route.fulfill({ contentType: "text/html", body: COPY_PAGE }));
    await page.goto("http://127.0.0.1:39999/copy");
    return page;
  };

  it("names bb's item and toasts", () => {
    expect(TOAST_STEP).toEqual({ item: "Copy link", toast: "Thread link copied", failed: "Failed to copy thread link" });
    expect(popoverScreen("thread-menu", "toast", TOAST_STEP.item)).toBe("thread-menu~toast-copy_link");
  });

  it("copies to the stand-in only, finds the step's toast by its title once it is mounted, and keeps the stand-in", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await copyPage();
    try {
      expect(await page.evaluate(() => window.isSecureContext && typeof navigator.clipboard?.writeText)).toBe("function");
      // What reaches the browser's own clipboard: nothing may.
      await page.evaluate(() => {
        window.__realCopies = 0;
        const real = Clipboard.prototype.writeText;
        Clipboard.prototype.writeText = function (...args) {
          window.__realCopies += 1;
          return real.apply(this, args);
        };
      });
      await page.evaluate(clipboardStandIn);
      await page.evaluate(markPopups, [TOASTS, SEEN_MARK]);
      const find = [TOASTS, SEEN_MARK, POPUP_MARK, COPIED, FAILED];
      // The old toast has the step's title, but was there before.
      expect(await page.evaluate(findToast, find)).toBeNull();
      await page.evaluate(() => (window.__holdCopyToast = true));
      await page.click("#copy");
      await page.click("#other");
      // Another toast shows first: not the step's, never marked.
      await page.waitForFunction(() => [...document.querySelectorAll("[data-sonner-toast]")].some((toast) => toast.textContent.startsWith("Gespeichert") && toast.dataset.mounted === "true"));
      expect(await page.evaluate(findToast, find)).toBeNull();
      await page.evaluate(() => window.__releaseCopyToast());
      const outcome = await page.waitForFunction(findToast, find, { timeout: 3000, polling: 50 }).then((handle) => handle.jsonValue());
      expect(outcome).toBe("copied");
      expect(await page.locator(`[${POPUP_MARK}]`).count()).toBe(1);
      expect(await page.locator(`[${POPUP_MARK}] [data-title]`).textContent()).toBe("Thread-Link kopiert");
      const copied = await page.evaluate(copiedTexts);
      expect(copied).toEqual({ copied: ["http://127.0.0.1:39999/projects/p_1/threads/thr_1"], origin: "http://127.0.0.1:39999" });
      expect(copiedLinkProblem(copied, "thr_1")).toBeNull();
      expect(await page.evaluate(() => window.__realCopies)).toBe(0);
      // The stand-in stays with the document: a late copy is recorded, not made.
      await page.click("#late");
      await page.waitForFunction(() => window.__livecheckCopied.length === 2);
      expect((await page.evaluate(copiedTexts)).copied[1]).toBe("late");
      expect(await page.evaluate(() => window.__realCopies)).toBe(0);
      // A new document has the page's own clipboard again.
      await page.reload();
      expect(await page.evaluate(() => [Object.hasOwn(navigator.clipboard, "writeText"), Object.hasOwn(document, "execCommand"), "__livecheckCopied" in window])).toEqual([false, false, false]);
    } finally {
      await page.close();
    }
  });

  it("records a copy by document.execCommand and says it failed, so bb shows its error", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await copyPage();
    try {
      await page.evaluate(clipboardStandIn);
      // A page without the clipboard's writeText: bb's next way is execCommand.
      await page.evaluate(() => Object.defineProperty(navigator.clipboard, "writeText", { configurable: true, value: async () => { throw new Error("denied"); } }));
      await page.evaluate(markPopups, [TOASTS, SEEN_MARK]);
      await page.click("#copy");
      const outcome = await page
        .waitForFunction(findToast, [TOASTS, SEEN_MARK, POPUP_MARK, COPIED, FAILED], { timeout: 3000, polling: 50 })
        .then((handle) => handle.jsonValue());
      expect(outcome).toBe("failed");
      const copied = await page.evaluate(copiedTexts);
      expect(copied.copied).toEqual(["(document.execCommand copy)"]);
      expect(copiedLinkProblem(copied, "thr_1")).toMatch(/not a link of the page's origin/);
      // Any other command goes to the page as before.
      expect(await page.evaluate(() => typeof document.execCommand("selectAll"))).toBe("boolean");
    } finally {
      await page.close();
    }
  });

  it("finds no toast whose title is not the step's", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await copyPage();
    try {
      await page.evaluate(markPopups, [TOASTS, SEEN_MARK]);
      await page.click("#other");
      await page.waitForTimeout(300);
      expect(await page.evaluate(findToast, [TOASTS, SEEN_MARK, POPUP_MARK, COPIED, FAILED])).toBeNull();
      expect(await page.locator(`[${POPUP_MARK}]`).count()).toBe(0);
    } finally {
      await page.close();
    }
  });

  it("marks the step's item only where it is the one item of its text whose English is \"Copy link\"", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(`<div role="menu"><div role="menuitem" id="split">Link kopieren</div><div role="menuitem" id="copy">Link kopieren</div><div role="menuitem" id="other">Archivieren</div></div>`);
      // What the page script records as the plugin translates (\`recordOriginals\`).
      const originals = (records) =>
        page.evaluate((records) => {
          window.__i18nOriginals = new WeakMap();
          for (const [id, original] of records) {
            const node = document.getElementById(id).firstChild;
            window.__i18nOriginals.set(node, { original, written: node.data });
          }
        }, records);
      const mark = (spellings = ["Link kopieren", "Copy link"]) => page.evaluate(markStepItem, ['[role="menu"] [role="menuitem"]', "Copy link", spellings, STEP_MARK]);
      const marked = () => page.locator(`[${STEP_MARK}]`).evaluateAll((items) => items.map(({ id }) => id));
      // A dictionary that gives "Open in split" the same words: nothing is clicked.
      await originals([["split", "Open in split"], ["copy", "Copy link"]]);
      expect(await mark()).toEqual({ matching: 2, verified: 1 });
      expect(await marked()).toEqual([]);
      // One item of that text, verified: marked.
      await page.evaluate(() => document.getElementById("split").remove());
      expect(await mark()).toEqual({ matching: 1, verified: 1 });
      expect(await marked()).toEqual(["copy"]);
      await page.locator(`[${STEP_MARK}]`).evaluateAll((items, name) => items.forEach((item) => item.removeAttribute(name)), STEP_MARK);
      // Its English is not known: not verified, not marked.
      await originals([]);
      expect(await mark()).toEqual({ matching: 1, verified: 0 });
      expect(await marked()).toEqual([]);
      // Its English is another action's: not marked.
      await originals([["copy", "Open in split"]]);
      expect(await mark()).toEqual({ matching: 1, verified: 0 });
      // Left in bb's English: that is its English.
      await page.evaluate(() => (document.getElementById("copy").firstChild.data = "Copy link"));
      await originals([]);
      expect(await mark()).toEqual({ matching: 1, verified: 1 });
      expect(await marked()).toEqual(["copy"]);
    } finally {
      await page.close();
    }
  });

  it("takes one link of the page's origin with the thread's id in its path, and nothing else", () => {
    const origin = "http://127.0.0.1:39886";
    const ok = (link) => copiedLinkProblem({ copied: [link], origin }, "thr_1");
    expect(ok(`${origin}/threads/thr_1`)).toBeNull();
    expect(ok(`${origin}/projects/p_1/threads/thr_1?messageSeq=3`)).toBeNull();
    expect(ok(`${origin}/threads/thr_12`)).toMatch(/not the thread's/);
    expect(ok(`${origin}/threads/xthr_1`)).toMatch(/not the thread's/);
    expect(ok(`${origin}/threads?id=thr_1`)).toMatch(/not the thread's/);
    expect(ok(`http://evil.example/threads/thr_1`)).toMatch(/not a link of the page's origin/);
    expect(ok("thr_1")).toMatch(/not a link of the page's origin/);
    expect(copiedLinkProblem({ copied: [], origin }, "thr_1")).toMatch(/^0 text\(s\)/);
    expect(copiedLinkProblem({ copied: [`${origin}/threads/thr_1`, `${origin}/threads/thr_1`], origin }, "thr_1")).toMatch(/^2 text\(s\)/);
  });
});
