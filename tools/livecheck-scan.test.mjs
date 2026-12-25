// The page's side of the live check's scan (`scanPage`, #361) in Google
// Chrome, which gives a form's named fields what jsdom does not: a field
// named like a member of the form covers it ([LegacyOverrideBuiltIns]).
// A scan whose scope is such a form, or a page that holds one, counts and
// measures it as it does a form whose fields cover nothing. Without Chrome
// the tests are skipped, except in CI.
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
  COLUMN_GAP_PX,
  GITHUB_LIST_HEADER,
  PLACEHOLDER_FIELDS,
  USAGE_PANEL,
  catalogDescriptionClips,
  columnHeaderClips,
  countsAsEnglish,
  pageScript,
  recordTitles,
  scanPage,
  thirdPartyScript,
  titleRules,
  titleVerdict,
  usageInputs,
  usageNameInputs,
  usagePanelState,
} from "./livecheck-screens.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const script = pageScript({
  list: ["Einstellungen", "Archivieren"],
  punctuation: TRAILING_PUNCTUATION.source,
  sources: [],
  protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
  dom: domSource(root),
});

/**
 * A form of the page and its fields, a label of ours, one left English, a
 * name and a protected text; an SVG and a MathML element, which have no
 * `offsetParent`; a wait of the queue that is a form.
 */
const PAGE = `<!doctype html><html><body><main>
  <p>Archivieren</p><p>Archive</p>
  <svg width="20" height="20"><text x="0" y="15">Archive</text></svg><math><mi>x</mi></math>
  <form id="form" data-scope style="width: 400px">
    <p>Einstellungen</p><p>Settings</p><span translate="no">Files</span>
    <div data-bb-i18n-skip><p>Search</p></div>
    <button type="button">Archivieren</button>
  </form>
  <form data-queued-message-wait><span class="truncate">Archivieren</span></form>
</main></body></html>`;

const chrome = chromeForFile();

/**
 * `scanPage` on `PAGE` with `scope`, the form's fields named after every
 * member of the form's prototypes (`hide`) or after none (each name with a
 * prefix): the same fields either way.
 */
async function scanned(scope, hide) {
  const page = await chrome.browser.newPage();
  try {
    await page.setContent(PAGE);
    // As the check's init script would have it, before the page's own code.
    await page.addScriptTag({ content: script });
    await page.evaluate((hide) => {
      const forms = [...Element.prototype.querySelectorAll.call(document.body, "form")];
      const form = forms[0];
      const names = new Set();
      for (let prototype = Object.getPrototypeOf(form); prototype; prototype = Object.getPrototypeOf(prototype)) {
        for (const name of Object.getOwnPropertyNames(prototype)) names.add(name);
      }
      const append = Node.prototype.appendChild;
      for (const each of forms) {
        for (const name of names) {
          const field = document.createElement("input");
          field.type = "hidden";
          field.name = hide ? name : `field-${name}`;
          append.call(each, field);
        }
      }
      // The fields cover the form's members, or none of them.
      window.__covered = typeof form.querySelectorAll !== "function";
    }, hide);
    expect(await page.evaluate(() => window.__covered)).toBe(hide);
    return await page.evaluate(scanPage, [
      USER_CONTENT_SELECTOR,
      TRANSLATE_NO.source,
      TRANSLATE_YES.source,
      null,
      scope,
      PLACEHOLDER_FIELDS,
      ATTRIBUTE_PROTECTED_SELECTOR,
    ]);
  } finally {
    await page.close();
  }
}

describe("scanPage over a form whose named fields cover its members (#361)", () => {
  it("scans a scope that is such a form as one whose fields cover nothing", async (context) => {
    if (chrome.browser === null) context.skip();
    const covered = await scanned("[data-scope]", true);
    expect(covered).toEqual(await scanned("[data-scope]", false));
    expect(covered).toMatchObject({ translated: 2, left: ["Settings"], clipped: [], placeholders: [] });
  });

  it("scans a page that holds one", async (context) => {
    if (chrome.browser === null) context.skip();
    const covered = await scanned(null, true);
    expect(covered).toEqual(await scanned(null, false));
    // A queued message's wait above the queue that is such a form too (src/queued-status.ts).
    expect(covered).toMatchObject({ translated: 4, left: ["Archive", "Settings"] });
  });
});

// ---------------------------------------------------------------------------
// A skill's description in the skills registry, the author's (#391)
// ---------------------------------------------------------------------------

/** A registry card of bb 0.52.0's skills plugin (`dc` → `rn`): its description, then bb's byline. */
const registryCard = (description) =>
  `<div data-bb-plugin-root="" data-bb-plugin="bb--skills"><div class="group relative grid">` +
  `<button type="button" aria-label="View details for grill-me" class="absolute inset-0"></button>` +
  `<span class="pointer-events-none relative col-start-1 row-start-1"><span class="block truncate">grill-me</span></span>` +
  `<span data-row-action="true" class="relative col-start-2 row-start-1"><button type="button" aria-label="Fork grill-me into a new bb skill"></button></span>` +
  `<span class="pointer-events-none relative col-span-2 row-start-2 text-xs line-clamp-2">${description}</span>` +
  `<span class="pointer-events-none relative col-start-1 row-start-3"><span class="block min-w-0 truncate">Archive</span></span></div></div>`;

describe("scanPage: a skill's description in the skills registry is not scored (#391)", () => {
  it("leaves the description out of the count, as the plugin leaves it English; bb's words on the card count", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(`<!doctype html><html><body><main><p>Einstellungen</p>${registryCard("Settings")}</main></body></html>`);
      await page.addScriptTag({ content: script });
      const { translated, left } = await page.evaluate(scanPage, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        null,
        null,
        PLACEHOLDER_FIELDS,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      // The description reads like a key of bb's and is English: not English left.
      // The card's last line stands for bb's byline here: still scored.
      expect(translated).toBe(1);
      expect(left).toEqual(["Archive"]);
    } finally {
      await page.close();
    }
  });
});

// ---------------------------------------------------------------------------
// A third-party plugin's description, its author's (#391)
// ---------------------------------------------------------------------------

describe("scanPage: a third-party plugin's description is not scored (#391)", () => {
  it("leaves the descriptions out of both counts, wherever they show; bb's words beside them count", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        `<!doctype html><html><body><main><div id="plugins-browse-results"><div>` +
          `<span><span>authentik Login</span></span><span><span>Sign in to bb with your authentik account.</span></span>` +
          `<p>Einstellungen</p></div><p data-plugin-summary="">Calm, configurable sounds for AI turns and attention events.</p>` +
          `<p>Archive</p><p>Sign in to GitHub</p></div></main></body></html>`,
      );
      await page.addScriptTag({ content: script });
      const args = [USER_CONTENT_SELECTOR, TRANSLATE_NO.source, TRANSLATE_YES.source, null, null, PLACEHOLDER_FIELDS, ATTRIBUTE_PROTECTED_SELECTOR];
      const before = await page.evaluate(scanPage, args);
      expect(before.left).toContain("Sign in to bb with your authentik account.");
      await page.addScriptTag({
        content: thirdPartyScript(["Sign in to bb with your authentik account.", "Calm, configurable sounds for AI turns and attention events."]),
      });
      const { translated, left } = await page.evaluate(scanPage, args);
      expect(translated).toBe(1);
      expect(left).toEqual(["authentik Login", "Archive", "Sign in to GitHub"]);
    } finally {
      await page.close();
    }
  });
});

// ---------------------------------------------------------------------------
// The texts of a place, by the plugin's own engine (#452)
// ---------------------------------------------------------------------------

/** A place's entries, as src/dictionaries/de.ts has them. */
const PLACE_ENTRIES = [
  { en: "Install {name}", text: "Plugin „{name}“ installieren", place: "plugin" },
  { en: "Open in {name}", text: "In {name} öffnen", place: "menu-item" },
];

const placeScript = pageScript({
  list: ["Einstellungen"],
  punctuation: TRAILING_PUNCTUATION.source,
  sources: [],
  entries: [["Settings", "Einstellungen"]],
  names: { engine: engineSource(root), entries: PLACE_ENTRIES },
  protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
  dom: domSource(root),
});

describe("scanPage: the texts the plugin translates by their place (#452)", () => {
  it("counts what the plugin wrote over bb's English as translated, by its engine of name hints", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(`<!doctype html><html><body><main>
        <p id="install">Install Quill</p><p id="open">Open in Vim</p><p id="other">Open in Vim</p>
        <p id="never">Plugin „Quill“ installieren</p><p id="bb">Install Quill</p><p>Settings</p>
      </main></body></html>`);
      await page.addScriptTag({ content: placeScript });
      await page.evaluate(() => {
        const text = (id) => document.getElementById(id).firstChild;
        // The plugin's writes, in the places of their entries.
        text("install").data = "Plugin „Quill“ installieren";
        text("open").data = "In Vim öffnen";
        // Not the translation of this English (another name), and bb writing English over English.
        text("other").data = "In Emacs öffnen";
        text("bb").data = "Install Vim";
      });
      await page.waitForTimeout(50);
      const { translated, left } = await page.evaluate(scanPage, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        null,
        null,
        PLACEHOLDER_FIELDS,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      // Before #452 both places' texts were English left (their Latin names).
      expect(translated).toBe(2);
      expect(left).toEqual(["In Emacs öffnen", "Plugin „Quill“ installieren", "Install Vim", "Settings"]);
      // Their English is recorded, so the clipped-label check measures them.
      expect(
        await page.evaluate(() => window.__i18nOriginals.get(document.getElementById("install").firstChild)?.original),
      ).toBe("Install Quill");
    } finally {
      await page.close();
    }
  });
});

// ---------------------------------------------------------------------------
// Labels whose words sit in child elements (#72)
// ---------------------------------------------------------------------------

/** English → German of the page below, as the plugin would write them. */
const NESTED_PAIRS = [
  ["Plugins", "Erweiterungen der Oberfläche"],
  ["Short note.", "Eine Notiz, die in der übersetzten Fassung so lang ist, dass sie zwei Zeilen der Karte sprengt."],
  ["Short tip.", "Ein Hinweis, der in der übersetzten Fassung so lang ist, dass zwei Zeilen der Karte nicht reichen."],
  ["Hidden part", "Versteckter Teil"],
  ["Own words", "Eigene Worte, die übersetzt so lang sind, dass sie mit dem Rest zwei Zeilen der Karte überschreiten"],
  ["Heading", "Eine Überschrift, die übersetzt viel länger ist als die eine Zeile des äußeren Kastens"],
  ["Remove", "Diese Erweiterung von allen Geräten und aus allen Projekten entfernen"],
  ["New", "Neu"],
  ["An agent's words", "Die Worte eines Agenten, übersetzt und so lang, dass sie die Zeile sprengen"],
  ["A long label that bb cuts in English too", "Eine lange Beschriftung, die bb auch auf Englisch abschneidet"],
  ["Short description.", "Eine sehr viel längere Beschreibung, die in zwei Zeilen dieser schmalen Karte nicht passt und abgeschnitten wird."],
  [
    "A long description that does not fit two lines of this narrow card either, so bb cuts it.",
    "Eine lange Beschreibung, die auch auf Englisch nicht in zwei Zeilen passt, so dass bb sie abschneidet.",
  ],
  ["Archive", "Archivieren und sofort auf allen Geräten ausblenden"],
  ["Settings", "Einstellungen"],
];

/** The German of `english` in NESTED_PAIRS. */
const t = (english) => NESTED_PAIRS.find(([en]) => en === english)[1];

const nestedScript = pageScript({
  list: NESTED_PAIRS.map(([, text]) => text),
  punctuation: TRAILING_PUNCTUATION.source,
  sources: [],
  entries: NESTED_PAIRS,
  protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
  dom: domSource(root),
});

/** Two lines of a card's description, cut with an ellipsis (`line-clamp-2`). */
const CLAMP = "display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; width: 220px; font: 14px/20px sans-serif";
/** One line cut with an ellipsis (`truncate`). */
const TRUNCATE = "display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; width: 120px; font: 14px sans-serif";

const NESTED_PAGE = `<!doctype html><html><body><main>
  <p id="clamped" style="${CLAMP}"><span>Short description.</span></p>
  <p id="cut-in-english" style="${CLAMP}"><span>A long description that does not fit two lines of this narrow card either, so bb cuts it.</span></p>
  <button id="button" type="button" style="${TRUNCATE}"><span>Archive</span></button>
  <div id="own" style="${TRUNCATE}"><span id="inner" style="${TRUNCATE}; width: 80px">Plugins</span></div>
  <div id="list" style="overflow: hidden; height: 20px; width: 200px; font: 14px/20px sans-serif">
    <span>Settings</span> <span>Settings</span> <span>Settings</span> <span>Settings</span>
  </div>
  <p id="name" style="${CLAMP}"><span class="bb-thread-title">Short description.</span></p>
  <p id="hidden" style="${CLAMP}"><span>Short note.</span><span hidden>Hidden part</span><span style="display: none">x1</span><span style="display: none">x2</span><span style="display: none">x3</span></p>
  <p id="mixed" style="${CLAMP}">Own words <span>Archive</span></p>
  <p id="agent" style="${CLAMP}"><span>Short tip.</span> <span>Agent words</span></p>
  <div id="outer" style="overflow: hidden; height: 20px; width: 400px; font: 14px/20px sans-serif">Heading <div style="${TRUNCATE}; width: 120px"><span>Remove</span></div></div>
  <div id="agent-cut" style="${TRUNCATE}; width: 160px"><span>New</span> <span>An agent's words</span></div>
  <div id="siblings" style="${TRUNCATE}; width: 200px"><span style="display: inline-block; vertical-align: top; width: 40px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">A long label that bb cuts in English too</span> <span>Archive</span></div>
</main></body></html>`;

async function scanNested(scope = null, unclipped = null) {
  const page = await chrome.browser.newPage();
  try {
    await page.setContent(NESTED_PAGE);
    await page.addScriptTag({ content: nestedScript });
    // The plugin's writes: bb's English becomes the translation, which the
    // page script records with its English.
    await page.evaluate((pairs) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
      for (const node of nodes) {
        const pair = pairs.find(([english]) => english === node.data.trim());
        if (pair) node.data = pair[1];
      }
    }, NESTED_PAIRS);
    // What an agent wrote, which no count takes (`markAgentText`): one left English, one the plugin translated.
    await page.evaluate((agentWords) => {
      const span = [...document.querySelectorAll("#agent span")].find((element) => element.textContent === "Agent words");
      const translated = [...document.querySelectorAll("#agent-cut span")].find((element) => element.textContent === agentWords);
      window.__livecheckAgentText = new Set([span.firstChild, translated.firstChild]);
    }, t("An agent's words"));
    await page.waitForTimeout(50);
    const result = await page.evaluate(scanPage, [
      USER_CONTENT_SELECTOR,
      TRANSLATE_NO.source,
      TRANSLATE_YES.source,
      unclipped,
      scope,
      PLACEHOLDER_FIELDS,
      ATTRIBUTE_PROTECTED_SELECTOR,
    ]);
    // The translation is back in every node after the measuring.
    const shown = await page.evaluate(() => document.body.innerText);
    return { ...result, shown };
  } finally {
    await page.close();
  }
}

describe("scanPage: labels whose words sit in child elements (#72)", () => {
  it("measures the element that cuts them, where bb's English fits", async (context) => {
    if (chrome.browser === null) context.skip();
    const { clipped, nested, shown } = await scanNested();
    const texts = nested.map(({ text }) => text);
    // A clamped description and a truncated button with their words in a span.
    expect(texts).toContain(t("Short description."));
    expect(texts).toContain(t("Archive"));
    const clamp = nested.find(({ text }) => text === t("Short description."));
    // Cut by its height: a line clamp.
    expect(clamp).toMatchObject({ width: 220, needed: 220, height: 40, widthCut: false });
    expect(clamp.neededHeight).toBeGreaterThan(40);
    const button = nested.find(({ text }) => text === t("Archive"));
    expect(button.needed).toBeGreaterThan(button.width);
    // Not where the English is cut as well, not a list of four labels, not a person's name.
    expect(texts).not.toContain(t("A long description that does not fit two lines of this narrow card either, so bb cuts it."));
    expect(texts.some((text) => text.includes("Einstellungen"))).toBe(false);
    // Hidden texts and an agent's words are no part of a label, and count for nothing.
    expect(texts).toContain(t("Short note."));
    expect(texts).toContain(t("Short tip."));
    expect(texts.some((text) => text.includes("Versteckter") || text.includes("x1") || text.includes("Agent words"))).toBe(false);
    // A translation cut only by what holds it, beside a label measured by its own box.
    expect(texts).toContain(`${t("A long label that bb cuts in English too")} ${t("Archive")}`);
    // A label in a box of its own inside a container measured by its own text (and cut in English too).
    expect(texts).toContain(t("Remove"));
    // An agent's translated words stay as shown while the label's English is put back: "Neu" is not what cuts.
    expect(texts.some((text) => text.includes("Neu"))).toBe(false);
    expect(nested).toHaveLength(6);
    // A label with a text of its own is measured by it, once: not again by what holds it.
    // A parent with a text of its own is measured by it, its child's words included: once.
    expect(clipped.map(({ text }) => text)).toEqual([t("Plugins"), t("Own words")]);
    expect(texts.some((text) => text.includes(t("Own words")))).toBe(false);
    expect(shown).toContain(t("Short description."));
    expect(shown).not.toContain("Short description.");
  });

  it("measures no label bb cuts by design through what holds it", async (context) => {
    if (chrome.browser === null) context.skip();
    // The span of the clamped description stands for a label of UNCLIPPED_SELECTOR.
    const { nested } = await scanNested(null, "#clamped > span");
    const texts = nested.map(({ text }) => text);
    expect(texts).not.toContain(t("Short description."));
    expect(texts).toContain(t("Archive"));
    expect(texts).toHaveLength(5);
  });

  it("measures them inside a scope too", async (context) => {
    if (chrome.browser === null) context.skip();
    const { nested } = await scanNested("#button");
    expect(nested.map(({ text }) => text)).toEqual([t("Archive")]);
  });
});

// ---------------------------------------------------------------------------
// The texts of the usage panel's window buttons (#206)
// ---------------------------------------------------------------------------

describe("scanPage: the usage panel's window buttons, in their spans only (#206)", () => {
  it("counts their translations and measures their clipping, and nowhere else", async (context) => {
    if (chrome.browser === null) context.skip();
    const { usageWindow } = await import("../src/dictionaries/de.ts");
    const { USAGE_LEFT_TEXTS, USAGE_NAME_TEXTS } = await import("../src/usage-panel.ts");
    const { USAGE_WINDOW_LEFT_SELECTOR, USAGE_WINDOW_NAME_SELECTOR } = await import("../src/translate.ts");
    const usage = usageInputs(usageWindow, {
      name: { texts: USAGE_NAME_TEXTS, selector: USAGE_WINDOW_NAME_SELECTOR },
      left: { texts: USAGE_LEFT_TEXTS, selector: USAGE_WINDOW_LEFT_SELECTOR },
    });
    const script = pageScript({
      list: [],
      punctuation: TRAILING_PUNCTUATION.source,
      sources: [],
      usage,
      protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
      dom: domSource(root),
    });
    // bb 0.52's markup of a window's button (provider-usage `dt`), its short name in a narrow span.
    const button = (name, left) =>
      '<button type="button" title="Five-hour limit · Resets 5 PM" aria-label="Five-hour limit: 42% used. Resets 5 PM" aria-expanded="false">' +
      `<span style="display: grid; grid-template-columns: 22px 1fr auto auto; font: 12px sans-serif"><span style="overflow: hidden; white-space: nowrap; text-overflow: ellipsis">${name}</span><span>&nbsp;</span><span>42%</span><span aria-hidden="true">${left}</span></span></button>`;
    const html = `<!doctype html><html><body>
      <div data-provider-usage-header=""><span>Usage</span></div>
      <div role="tabpanel"><section aria-label="Claude Code"><div><h3>Claude Code</h3></div>${button("5h", "2h 33m")}${button("7d", "now")}</section></div>
      <p id="age" style="width: 22px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 12px sans-serif">5h</p><p id="elsewhere">5 Std.</p>
    </body></html>`;
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(html);
      await page.addScriptTag({ content: script });
      // The plugin's writes in the button's spans.
      await page.evaluate(() => {
        const spans = document.querySelectorAll('[role="tabpanel"] button > span > span');
        const write = (span, text) => (span.firstChild.data = text);
        write(spans[0], "5 Std.");
        write(spans[3], "2 Std. 33 Min.");
        write(spans[4], "7 Tg.");
        write(spans[7], "jetzt");
        // The same change outside the panel ("5h", a thread's age): not the plugin's usage text.
        write(document.getElementById("age"), "5 Std.");
      });
      await page.waitForTimeout(50);
      const result = await page.evaluate(scanPage, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        null,
        null,
        PLACEHOLDER_FIELDS,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      // "5 Std.", "2 Std. 33 Min.", "7 Tg.", "jetzt": translated; outside the panel "5 Std." is no usage text.
      expect(result.translated).toBe(4);
      // The account's name is not scored (ACCOUNT_NAME_SELECTOR); outside the panel "5 Std." is English twice.
      expect(result.left).toEqual(["Usage", "5 Std.", "5 Std."]);
      // The short names cut in their 22 px, where bb's English fits; the age outside has no English recorded.
      expect(result.clipped.map(({ text }) => text)).toEqual(["5 Std.", "7 Tg."]);
    } finally {
      await page.close();
    }
  });
});

// ---------------------------------------------------------------------------
// The name of a usage location in its pickers (#443)
// ---------------------------------------------------------------------------

describe("scanPage: a usage location's name in its pickers is not scored (#443)", () => {
  it("leaves out the name where bb's label of the picker says it is one, in English or the language's words", async (context) => {
    if (chrome.browser === null) context.skip();
    const { default: dictionary, nameHints } = await import("../src/dictionaries/ru.ts");
    const selectors = await import("../src/translate.ts");
    const usageNames = usageNameInputs({
      dictionary,
      nameHints,
      selectors: {
        button: selectors.USAGE_PICKER_BUTTON_NAME_SELECTOR,
        panel: selectors.USAGE_PANEL_PICKER_SELECTOR,
        source: selectors.USAGE_SOURCE_BUTTON_NAME_SELECTOR,
        item: selectors.USAGE_PICKER_ITEM_NAME_SELECTOR,
      },
    });
    expect(usageNames.machine).toContainEqual(["Машина для расхода: ", ""]);
    expect(usageNames.sources).toEqual(["Usage source", "Источник расхода"]);
    const script = pageScript({
      list: ["Расход", "Источник расхода", "Машина для расхода"],
      punctuation: TRAILING_PUNCTUATION.source,
      sources: [],
      usageNames,
      protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
      dom: domSource(root),
    });
    const icon = (name) => `<svg data-icon="${name}" aria-hidden="true" width="8" height="8"></svg>`;
    // bb 0.52's usage panel picker (provider-usage `gt`), Settings → Usage's (`Q`) and an item of its menu (`z`).
    const panel = (id, label, name) =>
      `<div data-provider-usage-header=""><div><button type="button" id="${id}" aria-label="${label}" aria-haspopup="menu">` +
      `<span class="block min-w-0 flex-1 truncate">${name}</span></button></div></div>`;
    const settings = (id, label, name, glyph = "Layers") =>
      `<button type="button" id="${id}" aria-label="${label}" aria-haspopup="menu">${icon(glyph)}<span class="min-w-0 truncate">${name}</span></button>`;
    const html = `<!doctype html><html><body>
      ${panel("p1", "Usage machine: Account Pooler", "Account Pooler")}
      ${panel("p2", "Машина для расхода: Studio Mac", "Studio Mac")}
      ${panel("p5", "Машина для расхода: Team  Mac", "Team  Mac")}
      ${panel("p6", "Машина для расхода: Team Box", "Team  Box")}
      ${panel("p3", "Машина для расхода", "Usage")}
      ${panel("p4", "Машина для расхода: other", "Account Pooler")}
      ${settings("s1", "Usage source", "Account Pooler")}
      ${settings("s2", "Источник расхода", "Personal Pool", "Laptop")}
      ${settings("s3", "Machine", "Settings", "Laptop")}
      <div role="menu" aria-labelledby="s2"><div role="menuitem">${icon("Laptop")}<span class="min-w-0 flex-1 truncate">Team Pool</span></div></div>
      <div role="menu" aria-labelledby="s3"><div role="menuitem">${icon("Laptop")}<span class="min-w-0 flex-1 truncate">Archive</span></div></div>
    </body></html>`;
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(html);
      await page.addScriptTag({ content: script });
      const result = await page.evaluate(scanPage, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        null,
        null,
        PLACEHOLDER_FIELDS,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      // bb's "Usage" beside a label without a name, a name the label does not
      // name (also by its spaces, as the plugin reads it), and a menu or a
      // button no usage label labels are scored.
      expect([...result.left].sort()).toEqual(["Account Pooler", "Archive", "Settings", "Team Box", "Usage"]);
    } finally {
      await page.close();
    }
  });
});

describe("usagePanelState: the usage panel once bb loaded it (#206)", () => {
  it("tells bb's loading and refreshing from the panel it loaded, with and without windows", async (context) => {
    if (chrome.browser === null) context.skip();
    const panel = (header, body) =>
      `<section id="usage-panel"><div data-provider-usage-header=""><span>Usage</span><div><button aria-haspopup="menu">bb</button></div>` +
      `<button type="button" aria-label="Reload provider usage"${header}>↻</button><button aria-label="Collapse provider usage">x</button></div>` +
      `<div role="tabpanel">${body}</div></section>`;
    const account = (inside) => `<section aria-label="Codex"><div><h3>Codex</h3></div>${inside}</section>`;
    const windowButton = '<button type="button" aria-expanded="false"><span><span>5 Std.</span></span></button>';
    const loading = ["Loading usage…", "Nutzung wird geladen…"];
    const states = {
      refreshing: panel(" disabled", account("<p>Run `codex` on the machine to sign in.</p>")),
      account: panel("", account("<p>Nutzung wird geladen…</p>")),
      skeleton: panel("", '<div role="status" aria-label="Nutzung wird geladen…"><div></div></div>'),
      signedOut: panel("", account("<p>Run `codex` on the machine to sign in.</p>")),
      windows: panel("", account(windowButton + windowButton)),
    };
    const page = await chrome.browser.newPage();
    try {
      const read = {};
      for (const [name, html] of Object.entries(states)) {
        await page.setContent(`<!doctype html><html><body>${html}</body></html>`);
        read[name] = await page.evaluate(usagePanelState, ["#usage-panel", loading, USAGE_PANEL.account, USAGE_PANEL.window]);
      }
      expect(read).toEqual({
        refreshing: { refreshing: true, loading: false, accounts: 1, windows: 0 },
        account: { refreshing: false, loading: true, accounts: 1, windows: 0 },
        skeleton: { refreshing: false, loading: true, accounts: 0, windows: 0 },
        signedOut: { refreshing: false, loading: false, accounts: 1, windows: 0 },
        windows: { refreshing: false, loading: false, accounts: 1, windows: 2 },
      });
      expect(await page.evaluate(usagePanelState, ["#none", loading, USAGE_PANEL.account, USAGE_PANEL.window])).toBeNull();
    } finally {
      await page.close();
    }
  });
});

describe("recordTitles: an address that changes while the title stays (#110)", () => {
  it("records bb's title at the new address before the plugin translates it there", async (context) => {
    if (chrome.browser === null) context.skip();
    const { DICTIONARIES, TITLES } = await import("../src/dictionaries/index.ts");
    const { compilePatterns } = await import("../src/patterns.ts");
    const { TITLE_PATTERN_OPTIONS, compileTitles } = await import("../src/titles.ts");
    const rules = titleRules({ locale: "de", titles: TITLES.de, dictionary: DICTIONARIES.de, compileTitles, compilePatterns, options: TITLE_PATTERN_OPTIONS });
    const page = await chrome.browser.newPage();
    try {
      await page.route("http://livecheck.test/**", (route) =>
        route.fulfill({ contentType: "text/html", body: "<!doctype html><html><head><title>bb</title></head><body></body></html>" }),
      );
      await page.addInitScript({ content: `window.__titles = (${recordTitles})();` });
      await page.goto("http://livecheck.test/settings/usage");
      const { history, now } = await page.evaluate(async () => {
        const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
        document.title = "Provider usage · Settings";
        await tick();
        // bb's router replaces the address; the title stays, then the plugin translates it there.
        history.replaceState(null, "", "/settings/plugins/bb--provider-usage");
        await tick();
        document.title = "Anbieter-Nutzung · Einstellungen";
        await tick();
        return { history: window.__titles.slice(), now: { title: document.title, pathname: location.pathname, search: location.search } };
      });
      expect(history.slice(-2)).toEqual([
        { title: "Provider usage · Settings", pathname: "/settings/plugins/bb--provider-usage", search: "" },
        { title: "Anbieter-Nutzung · Einstellungen", pathname: "/settings/plugins/bb--provider-usage", search: "" },
      ]);
      expect(titleVerdict(history, rules, countsAsEnglish, null, now)).toEqual({
        state: "translated",
        title: "Anbieter-Nutzung · Einstellungen",
        english: "Provider usage · Settings",
      });
    } finally {
      await page.close();
    }
  });
});

// ---------------------------------------------------------------------------
// Every description of the plugin catalog in a card of each width (#448)
// ---------------------------------------------------------------------------

describe("catalogDescriptionClips: every catalog description in a card of each width (#448)", () => {
  /** `count` characters of words, wrapped at their spaces. */
  const words = (count, letter) => `${`${letter.repeat(4)} `.repeat(Math.ceil(count / 5))}`.slice(0, count).trim();
  const descriptions = [
    { english: "Short one.", text: "Kurz." },
    // Cut at 200 px in the translation only.
    { english: words(40, "b"), text: words(70, "c") },
    // At 200 px cut in English too; fits at 300 px.
    { english: words(70, "d"), text: words(75, "e") },
    // Cut in both, at both widths.
    { english: words(110, "f"), text: words(120, "g") },
    // Left as it is by the plugin: not measured.
    { english: words(120, "h"), text: words(120, "h") },
    // Cut at both widths in the translation only: reported once.
    { english: words(40, "i"), text: words(110, "j") },
  ];
  // bb 0.52's plugin card (its row of the description, `line-clamp-2`, around a span of two lines at least), in monospace.
  // `hidden`: true for `display: none`, else a style that keeps the card laid out but unseen.
  const card = (width, text, hidden = false) =>
    `<div style="display: ${hidden === true ? "none" : "grid"}; ${typeof hidden === "string" ? hidden : ""}; grid-template-columns: minmax(0, 1fr) 0px; width: ${width}px; font: 12px/1.375 monospace">` +
    '<span style="grid-column: 1"><span>A plugin</span></span>' +
    '<span style="grid-column: span 2; grid-row-start: 2; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2">' +
    `<span style="display: block; min-height: 2lh">${text}</span></span></div>`;
  const script = pageScript({ list: [], punctuation: TRAILING_PUNCTUATION.source, sources: [] });

  it("reports the ones cut with the translation where bb's English fits, once each, and leaves the page as it was", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        `<!doctype html><html><body>${card(200, "Kurz.")}${card(200, descriptions[1].text)}${card(300, descriptions[5].english)}${card(500, "Kurz.", true)}<p>${words(300, "z")}</p></body></html>`,
      );
      await page.addScriptTag({ content: script });
      const before = await page.evaluate(() => document.body.innerHTML);
      const { widths, clipped } = await page.evaluate(catalogDescriptionClips, descriptions);
      expect(widths).toEqual([200, 300]);
      expect(clipped.map(({ text, english, width }) => ({ text, english, width }))).toEqual([
        { text: descriptions[1].text, english: descriptions[1].english, width: 200 },
        { text: descriptions[5].text, english: descriptions[5].english, width: 200 },
      ]);
      for (const item of clipped) expect(item.neededHeight).toBeGreaterThan(item.height);
      expect(await page.evaluate(() => document.body.innerHTML)).toBe(before);
    } finally {
      await page.close();
    }
  });

  it("measures at 300 px what fits at 200 px in English only there", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(`<!doctype html><html><body>${card(300, "Kurz.")}</body></html>`);
      await page.addScriptTag({ content: script });
      const { widths, clipped } = await page.evaluate(catalogDescriptionClips, descriptions);
      expect(widths).toEqual([300]);
      // "d" fits at 300 px in both; "j" is cut there in the translation only.
      expect(clipped.map(({ text }) => text)).toEqual([descriptions[5].text]);
    } finally {
      await page.close();
    }
  });

  it("measures no card bb keeps laid out but unseen (hidden or transparent)", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        `<!doctype html><html><body>${card(300, "Kurz.")}${card(160, "Kurz.", "visibility: hidden")}${card(180, "Kurz.", "opacity: 0")}</body></html>`,
      );
      await page.addScriptTag({ content: script });
      const { widths, clipped } = await page.evaluate(catalogDescriptionClips, descriptions);
      expect(widths).toEqual([300]);
      expect(clipped.map(({ text }) => text)).toEqual([descriptions[5].text]);
      // Only unseen cards: nothing to measure.
      await page.setContent(`<!doctype html><html><body>${card(160, "Kurz.", "visibility: hidden")}</body></html>`);
      await page.addScriptTag({ content: script });
      await expect(page.evaluate(catalogDescriptionClips, descriptions)).rejects.toThrow(/no plugin card with a catalog description/);
    } finally {
      await page.close();
    }
  });

  it("fails where the screen shows no card with a catalog description", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      // A description outside a clamp, and a card that is not shown.
      await page.setContent(`<!doctype html><html><body><p>Kurz.</p>${card(200, "Kurz.", true)}</body></html>`);
      await page.addScriptTag({ content: script });
      await expect(page.evaluate(catalogDescriptionClips, descriptions)).rejects.toThrow(/no plugin card with a catalog description/);
    } finally {
      await page.close();
    }
  });
});

// ---------------------------------------------------------------------------
// The GitHub plugin's column headers (#240, #255)
// ---------------------------------------------------------------------------

describe("columnHeaderClips: a column header that runs into the next one (#255)", () => {
  // bb 0.52's header row (`J`): cells of fixed widths, a word that is longer
  // runs over, neither clipped nor cut. Monospace 10 px: about 6 px a letter.
  const header = (cells, { gap = 12, hidden = false } = {}) =>
    `<div class="hidden items-center uppercase tracking-wider" style="display: ${hidden ? "none" : "flex"}; align-items: flex-start; gap: ${gap}px; width: 600px; font: 10px/1.2 monospace; text-transform: uppercase">` +
    cells.map(([text, width]) => `<span style="${width === null ? "flex: 1; min-width: 0" : `width: ${width}px; flex-shrink: 0`}">${text}</span>`).join("") +
    "</div>";
  const labels = [
    ["ID", ["Nr."]],
    ["Title", ["Titel"]],
    ["Assignee", ["Zugewiesener", "Zu Bearb Von"]],
    ["Status", ["Statuswertlang"]],
    ["Updated", ["Aktualisiert"]],
  ];

  it("names the row and the labels of the GitHub plugin's lists", () => {
    expect(GITHUB_LIST_HEADER.labels).toEqual(["ID", "Title", "Assignee", "Status", "Updated"]);
    expect(COLUMN_GAP_PX).toBe(6);
  });

  it("reports a label that runs into the next text or wraps where bb's English does not, and leaves the page as it was", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        '<!doctype html><html><body><div data-bb-plugin="github">' +
          // Runs into "Status"; "Status" runs into "Aktualisiert"; that one runs
          // over into the empty column after it, as bb's "Updated" may.
          header([["Nr.", 30], ["Titel", null], ["Zugewiesener", 50], ["Statuswertlang", 60], ["Aktualisiert", 40], ["", 60]]) +
          // Without a gap "ID" runs into the title in bb's English too.
          header([["Nr.", 10], ["Titel", null]], { gap: 0 }) +
          // Wraps to two lines in its cell; bb's English takes one.
          header([["ID", 30], ["Titel", null], ["Zu Bearb Von", 50], ["Status", 60]]) +
          // bb's narrow layout: the row is hidden, not measured.
          header([["Nr.", 30], ["Titel", null], ["Zugewiesener", 20]], { hidden: true }) +
          "</div>" +
          // Another plugin's row of the same look is not the GitHub plugin's.
          header([["Zugewiesener", 10], ["Titel", null]]) +
          "</body></html>",
      );
      const before = await page.evaluate(() => document.body.innerHTML);
      const { rows, shown, clipped } = await page.evaluate(columnHeaderClips, [GITHUB_LIST_HEADER.row, labels, COLUMN_GAP_PX]);
      expect([rows, shown]).toEqual([4, 3]);
      expect(clipped.map(({ text, english }) => [text, english])).toEqual([
        ["Zugewiesener", "Assignee"],
        ["Statuswertlang", "Status"],
        ["Zu Bearb Von", "Assignee"],
      ]);
      const [runs, , wraps] = clipped;
      // Its room: up to the next text less the gap; its text is wider.
      expect(runs.width).toBeGreaterThan(50);
      expect(runs.width).toBeLessThan(62);
      expect(runs.needed).toBeGreaterThan(runs.width);
      expect(runs.neededHeight).toBeUndefined();
      expect(wraps.neededHeight).toBeGreaterThan(wraps.height);
      // The report's shape of a label cut by its height only (#382).
      expect(wraps.widthCut).toBe(false);
      for (const item of clipped) for (const size of ["width", "needed"]) expect(Number.isInteger(item[size]) && item[size] >= 0, `${item.text} ${size}`).toBe(true);
      expect(await page.evaluate(() => document.body.innerHTML)).toBe(before);
    } finally {
      await page.close();
    }
  });

  it("finds no row where the plugin shows none", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent('<!doctype html><html><body><div data-bb-plugin="github"><p class="uppercase tracking-wider">Issues</p></div></body></html>');
      expect(await page.evaluate(columnHeaderClips, [GITHUB_LIST_HEADER.row, labels, COLUMN_GAP_PX])).toEqual({ rows: 0, shown: 0, clipped: [] });
    } finally {
      await page.close();
    }
  });
});
