// The page's side of the live check's scan (`scanPage`, #361) in Google
// Chrome, which gives a form's named fields what jsdom does not: a field
// named like a member of the form covers it ([LegacyOverrideBuiltIns]).
// A scan whose scope is such a form, or a page that holds one, counts and
// measures it as it does a form whose fields cover nothing. Without Chrome
// the tests are skipped, except in CI.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  ATTRIBUTE_PROTECTED_SELECTOR,
  PROTECTED_BESIDES_QUEUED_ROW,
  PROTECTED_SELECTOR,
  TRAILING_PUNCTUATION,
  TRANSLATE_NO,
  TRANSLATE_YES,
  USER_CONTENT_SELECTOR,
} from "../src/translate.ts";
import { domSource, queuedSource } from "./livecheck-engine.mjs";
import { PLACEHOLDER_FIELDS, pageScript, scanPage } from "./livecheck-screens.mjs";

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

let browser = null;

beforeAll(async () => {
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  } catch (error) {
    if (process.env.CI) throw error;
  }
});

afterAll(async () => {
  await browser?.close();
});

/**
 * `scanPage` on `PAGE` with `scope`, the form's fields named after every
 * member of the form's prototypes (`hide`) or after none (each name with a
 * prefix): the same fields either way.
 */
async function scanned(scope, hide) {
  const page = await browser.newPage();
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
    if (browser === null) context.skip();
    const covered = await scanned("[data-scope]", true);
    expect(covered).toEqual(await scanned("[data-scope]", false));
    expect(covered).toMatchObject({ translated: 2, left: ["Settings"], clipped: [], placeholders: [] });
  });

  it("scans a page that holds one", async (context) => {
    if (browser === null) context.skip();
    const covered = await scanned(null, true);
    expect(covered).toEqual(await scanned(null, false));
    // A queued message's wait above the queue that is such a form too (src/queued-status.ts).
    expect(covered).toMatchObject({ translated: 4, left: ["Archive", "Settings"] });
  });
});

// ---------------------------------------------------------------------------
// Labels whose words sit in child elements (#72)
// ---------------------------------------------------------------------------

/** English → German of the page below, as the plugin would write them. */
const NESTED_PAIRS = [
  ["Plugins", "Erweiterungen der Oberfläche"],
  ["Short description.", "Eine sehr viel längere Beschreibung, die in zwei Zeilen dieser schmalen Karte nicht passt und abgeschnitten wird."],
  [
    "A long description that does not fit two lines of this narrow card either, so bb cuts it.",
    "Eine lange Beschreibung, die auch auf Englisch nicht in zwei Zeilen passt, so dass bb sie abschneidet.",
  ],
  ["Archive", "Archivieren und sofort auf allen Geräten ausblenden"],
  ["Settings", "Einstellungen"],
];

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
</main></body></html>`;

async function scanNested(scope = null, unclipped = null) {
  const page = await browser.newPage();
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
    if (browser === null) context.skip();
    const { clipped, nested, shown } = await scanNested();
    const texts = nested.map(({ text }) => text);
    // A clamped description and a truncated button with their words in a span.
    expect(texts).toContain(NESTED_PAIRS[1][1]);
    expect(texts).toContain(NESTED_PAIRS[3][1]);
    const clamp = nested.find(({ text }) => text === NESTED_PAIRS[1][1]);
    // Cut by its height: a line clamp.
    expect(clamp).toMatchObject({ width: 220, needed: 220, height: 40, widthCut: false });
    expect(clamp.neededHeight).toBeGreaterThan(40);
    const button = nested.find(({ text }) => text === NESTED_PAIRS[3][1]);
    expect(button.needed).toBeGreaterThan(button.width);
    // Not where the English is cut as well, not a list of four labels, not a person's name.
    expect(texts).not.toContain(NESTED_PAIRS[2][1]);
    expect(texts.some((text) => text.includes("Einstellungen"))).toBe(false);
    expect(nested).toHaveLength(2);
    // A label with a text of its own is measured by it, once: not again by what holds it.
    expect(clipped.map(({ text }) => text)).toEqual([NESTED_PAIRS[0][1]]);
    expect(shown).toContain(NESTED_PAIRS[1][1]);
    expect(shown).not.toContain("Short description.");
  });

  it("measures no label bb cuts by design through what holds it", async (context) => {
    if (browser === null) context.skip();
    // The span of the clamped description stands for a label of UNCLIPPED_SELECTOR.
    const { nested } = await scanNested(null, "#clamped > span");
    expect(nested.map(({ text }) => text)).toEqual([NESTED_PAIRS[3][1]]);
  });

  it("measures them inside a scope too", async (context) => {
    if (browser === null) context.skip();
    const { nested } = await scanNested("#button");
    expect(nested.map(({ text }) => text)).toEqual([NESTED_PAIRS[3][1]]);
  });
});
