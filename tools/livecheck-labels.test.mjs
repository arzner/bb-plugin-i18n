// The clipped-label check of the live check against the plugin itself, in
// Google Chrome (#356): bb's English of a cut label is measured on a copy
// of the page's part around it, never in the page's own nodes, so the
// plugin forgets none of its translations. The translator is bundled as
// the plugin bundles it (esbuild). Without Chrome the tests are skipped,
// except in CI.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { beforeAll, describe, expect, it } from "vitest";

import { chromeForFile } from "../vitest.chrome.ts";

import { workSummaryRules } from "../src/patterns.ts";
import { CONTEXT, DICTIONARIES, NAME_HINTS, PATTERNS, ROWS } from "../src/dictionaries/index.ts";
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
import { PLACEHOLDER_FIELDS, pageInputs, pageScript, scanPage } from "./livecheck-screens.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The translator for a page: `window.__translator(locale)` starts one on the body. */
const ENTRY = `
import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, rowsFor } from "./src/engine.ts";
import { Translator } from "./src/translator.ts";
window.__translator = (locale) => {
  const translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    approvalLabels: approvalLabelsFor(locale),
    nameHints: nameHintsFor(locale),
    context: contextFor(locale),
    rows: rowsFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  return translator;
};
`;

/** What tools/livecheck.mjs gives the page of `locale`. */
const scriptFor = (locale) =>
  pageScript(
    pageInputs({
      dictionary: DICTIONARIES[locale],
      context: CONTEXT[locale],
      patterns: PATTERNS[locale],
      rows: ROWS[locale],
      nameHints: NAME_HINTS[locale],
      punctuation: TRAILING_PUNCTUATION.source,
      rules: workSummaryRules(locale),
      locale,
      engine: engineSource(root),
      protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
      dom: domSource(root),
    }),
  );

const SCAN = [USER_CONTENT_SELECTOR, TRANSLATE_NO.source, TRANSLATE_YES.source, null, null, PLACEHOLDER_FIELDS, ATTRIBUTE_PROTECTED_SELECTOR];

/** One line cut with an ellipsis (`truncate`). */
const TRUNCATE = "display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 14px sans-serif";

const chrome = chromeForFile();
let bundle = "";

beforeAll(async () => {
  if (chrome.browser === null) return;
  const result = await build({
    stdin: { contents: ENTRY, resolveDir: root, loader: "ts", sourcefile: "livecheck-labels-entry.ts" },
    bundle: true,
    write: false,
    format: "iife",
    logLevel: "silent",
  });
  bundle = result.outputFiles[0].text;
}, 60_000);

/** A page of bb's English in `locale` with the check's page script and the plugin started, settled. */
async function translated(page, html, locale) {
  await page.setContent(html);
  // The check's init script comes before the plugin, as on the throwaway bb.
  await page.addScriptTag({ content: scriptFor(locale) });
  await page.addScriptTag({ content: bundle });
  await page.evaluate((locale) => {
    window.__plugin = window.__translator(locale);
  }, locale);
  await settle(page);
}

/** The plugin's batch and the check's records, done. */
async function settle(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    window.__plugin.flush();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("scanPage measures bb's English of a cut label on a copy (#356)", () => {
  it("leaves the page and the plugin's translations as they were: «Todo» stays bb's «All»", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      // The thread list's filter: bb's "All" is «Todo» in Spanish, itself an
      // English key of bb's (the tasks plugin's status, «Pendiente»).
      await translated(
        page,
        `<!doctype html><html><body><main><div style="display: flex; width: 400px">` +
          `<span id="all" style="${TRUNCATE}; width: 10px">All</span><button id="save" type="button">Save</button>` +
          `</div></main></body></html>`,
        "es",
      );
      const before = await page.evaluate(() => ({
        all: document.getElementById("all").textContent,
        save: document.getElementById("save").textContent,
        stats: window.__plugin.stats(),
        recorded: window.__i18nOriginals.get(document.getElementById("all").firstChild)?.original,
      }));
      expect(before).toMatchObject({ all: "Todo", save: "Guardar", recorded: "All" });
      const html = await page.evaluate(() => document.body.innerHTML);

      // Cut with the translation and in English too: not reported, and measured.
      const { clipped } = await page.evaluate(scanPage, SCAN);
      expect(clipped).toEqual([]);
      await settle(page);

      const after = await page.evaluate(() => ({
        all: document.getElementById("all").textContent,
        save: document.getElementById("save").textContent,
        stats: window.__plugin.stats(),
        html: document.body.innerHTML,
        bodies: document.documentElement.querySelectorAll(":scope > body").length,
      }));
      // Nothing of the page changed, and the plugin still knows its «Todo».
      expect(after).toEqual({ all: "Todo", save: "Guardar", stats: before.stats, html, bodies: 1 });
      // The plugin still takes bb's writes as before.
      await page.evaluate(() => {
        document.getElementById("save").firstChild.data = "Cancel";
      });
      await settle(page);
      expect(await page.evaluate(() => document.getElementById("save").textContent)).toBe("Cancelar");
    } finally {
      await page.close();
    }
  });

  it("reports a translation cut where bb's English fits its twin, and not where it is cut too", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await translated(
        page,
        `<!doctype html><html><body><main>` +
          `<span id="fits" style="${TRUNCATE}; width: 60px">Archive</span>` +
          `<span id="cut" style="${TRUNCATE}; width: 20px">Archive</span>` +
          `</main></body></html>`,
        "de",
      );
      const { clipped } = await page.evaluate(scanPage, SCAN);
      expect(await page.evaluate(() => document.getElementById("fits").textContent)).toBe("Archivieren");
      expect(clipped).toEqual([{ text: "Archivieren", width: 60, needed: expect.any(Number) }]);
      expect(clipped[0].needed).toBeGreaterThan(60);
    } finally {
      await page.close();
    }
  });
});

describe("scanPage counts a queued retry's status the plugin translates part by part (#452, review of #458)", () => {
  /** A wait of the queue's folded header (src/queued-rows.test.ts `wait`, `header`), bb's retry icon, cut at `width`. */
  const folded = (status, width) =>
    `<header class="shrink-0"><div class="flex items-center gap-1"><span class="font-normal">Queue</span>` +
    `<span data-queued-message-wait="" style="display: flex; width: ${width}px; font: 14px sans-serif">` +
    `<svg data-icon="RotateCcw" data-icon-root="" class="size-3 shrink-0" aria-hidden="true"></svg>` +
    `<span id="status" class="min-w-0 truncate" style="${TRUNCATE}; min-width: 0">${status}</span></span></div></header>`;

  it.each([
    ["resuming at 5:30 PM · attempt 1"],
    ["held by Tasks · Waiting for a reviewer · resuming at 5:30 PM · attempt 1"],
  ])("in de: %j counts as translated, and its English is measured", async (english) => {
    if (chrome.browser === null) return;
    const page = await chrome.browser.newPage();
    try {
      await translated(page, `<!doctype html><html><body><main>${folded(english, 400)}</main></body></html>`, "de");
      const shown = await page.evaluate(() => document.getElementById("status").textContent);
      expect(shown).not.toBe(english);
      expect(await page.evaluate(() => window.__i18nOriginals.get(document.getElementById("status").firstChild)?.original)).toBe(english);
      const { translated: count, left } = await page.evaluate(scanPage, SCAN);
      expect(left).toEqual([]);
      expect(count).toBeGreaterThanOrEqual(1);
    } finally {
      await page.close();
    }
  });
});

describe("scanPage puts back the row pieces the plugin empties or writes as a value alone (#383, review of #458)", () => {
  it.each([
    // The bulk thread menu's header: bb's count and " selected" as two texts, the second emptied in Russian.
    ["ru", `<p id="label" style="${TRUNCATE}; width: 88px">2 threads<!-- --> selected</p>`, "2 threads selected"],
    // A finished file listing: the folder alone in the second piece in Japanese, the space between emptied.
    ["ja", `<p id="label" style="${TRUNCATE}; width: 82px"><span>Listed</span> <span>files in src</span></p>`, "Listed files in src"],
  ])("in %s: the copy's line is bb's whole English, cut too here, so the translation is no clip", async (locale, markup, english) => {
    // Without Chrome (outside CI) there is nothing to measure.
    if (chrome.browser === null) return;
    const page = await chrome.browser.newPage();
    try {
      await translated(page, `<!doctype html><html><body><main>${markup}</main></body></html>`, locale);
      const shown = await page.evaluate(() => document.getElementById("label").textContent);
      expect(shown).not.toBe(english);
      // What the copy shows of the line, and that bb's English is cut in it too.
      const seen = await page.evaluate(() => {
        const label = document.getElementById("label");
        const measured = window.__i18nInEnglish([label], {
          textOriginal: (node) => {
            const record = window.__i18nOriginals.get(node) ?? window.__i18nLayoutOriginals.get(node);
            return record && record.written === node.data ? record.original : undefined;
          },
          placeholderOriginal: () => undefined,
          measure: (twin) => ({ text: twin.textContent, cut: twin.scrollWidth > twin.clientWidth + 1 }),
          fields: "input[placeholder]",
        });
        return measured.get(label);
      });
      expect(seen).toEqual({ text: english, cut: true });
      const { clipped, nested } = await page.evaluate(scanPage, SCAN);
      expect([...clipped, ...nested]).toEqual([]);
    } finally {
      await page.close();
    }
  });
});

describe("scanPage measures a cut piece of a line with its translated siblings in English (#383)", () => {
  /** English → German, as the plugin would write them: a verb wider and one narrower than bb's. */
  const PAIRS = [
    ["Exploring", "Wird gerade sehr gründlich erkundet:"],
    ["3 files, 1 search", "3 Dateien, 1 Suche"],
    ["Ran a long verb phrase here", "Lief:"],
    ["1 command", "1 Befehl und noch ziemlich viel mehr Text danach"],
  ];
  const script = pageScript({
    list: PAIRS.map(([, text]) => text),
    punctuation: TRAILING_PUNCTUATION.source,
    sources: [],
    entries: PAIRS,
    protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
    dom: domSource(root),
  });
  /** A timeline group's header: bb's verb and the rest in sibling elements of one flex line, the rest cut. */
  const line = (id, verb, rest) =>
    `<div id="${id}-line" style="display: flex; font: 14px sans-serif; white-space: nowrap">` +
    `<span id="${id}-verb" style="flex: none">${verb}</span><span id="${id}" style="${TRUNCATE}; flex: 1 1 auto; min-width: 0">${rest}</span></div>`;
  /** The plugin's writes over bb's English, by `pairs`. */
  const write = (page, pairs) =>
    page.evaluate((pairs) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
      for (const node of nodes) {
        const pair = pairs.find(([english]) => english === node.data);
        if (pair) node.data = pair[1];
      }
    }, pairs);

  it("reports the rest where bb's English line fits, not where its English is cut beside bb's own verb", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        `<!doctype html><html><body><main>` +
          line("wide", "Exploring", "3 files, 1 search") +
          line("narrow", "Ran a long verb phrase here", "1 command") +
          `</main></body></html>`,
      );
      await page.addScriptTag({ content: script });
      // The lines' widths from the texts as this Chrome's font lays them out
      // (a width in px would test another font's line): the wide verb
      // leaves the rest 30 px, the narrow one gives it what bb's verb does
      // not; bb's English line fits the first and cuts the second.
      const widths = await page.evaluate((pairs) => {
        const span = document.createElement("span");
        span.style.cssText = "font: 14px sans-serif; white-space: nowrap; position: absolute";
        document.body.append(span);
        const width = (text) => {
          span.textContent = text;
          return span.getBoundingClientRect().width;
        };
        const sizes = Object.fromEntries(pairs.flatMap(([english, text]) => [[english, width(english)], [text, width(text)]]));
        span.remove();
        const wide = sizes["Wird gerade sehr gründlich erkundet:"] + 30;
        const narrow = sizes["Ran a long verb phrase here"] + 20;
        document.getElementById("wide-line").style.width = `${wide}px`;
        document.getElementById("narrow-line").style.width = `${narrow}px`;
        return { sizes, wide, narrow };
      }, PAIRS);
      const { sizes, wide, narrow } = widths;
      // What the test stands on: bb's English line fits the wide one, its rest does not fit the narrow one,
      // the translated rest is cut in both, and the narrow one leaves bb's English rest room in the translation.
      expect(sizes.Exploring + sizes["3 files, 1 search"] + 1).toBeLessThan(wide);
      expect(sizes["3 Dateien, 1 Suche"]).toBeGreaterThan(30);
      expect(sizes["1 command"]).toBeGreaterThan(20);
      expect(sizes["1 command"] + 1).toBeLessThan(narrow - sizes["Lief:"]);
      expect(sizes["1 Befehl und noch ziemlich viel mehr Text danach"]).toBeGreaterThan(narrow - sizes["Lief:"]);
      await write(page, PAIRS);
      await page.waitForTimeout(50);
      const { clipped } = await page.evaluate(scanPage, SCAN);
      // The wider verb takes the rest's room: in bb's English line both fit.
      // The narrower verb gives the rest room bb's verb does not: in bb's
      // English line the rest is cut too, so its translation is no clip.
      expect(clipped.map(({ text }) => text)).toEqual(["3 Dateien, 1 Suche"]);
    } finally {
      await page.close();
    }
  });

  it("takes no agent's words for a label of bb's, though its siblings get bb's English back (review of #458)", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      // An agent's words the plugin translated beside a label of bb's, in one line.
      const pairs = [
        ["Archive", "Archivieren"],
        ["Settings", "Einstellungen"],
      ];
      await page.setContent(
        `<!doctype html><html><body><main><div style="display: flex; width: 126px; font: 14px sans-serif; white-space: nowrap">` +
          `<span id="agent" style="${TRUNCATE}; flex: 1 1 auto; min-width: 0">Archive</span><span style="flex: none">Settings</span>` +
          `</div></main></body></html>`,
      );
      await page.addScriptTag({
        content: pageScript({
          list: pairs.map(([, text]) => text),
          punctuation: TRAILING_PUNCTUATION.source,
          sources: [],
          entries: pairs,
          protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
          dom: domSource(root),
        }),
      });
      await write(page, pairs);
      await page.evaluate(() => {
        window.__livecheckAgentText = new Set([document.getElementById("agent").firstChild]);
      });
      await page.waitForTimeout(50);
      const { clipped, nested, translated } = await page.evaluate(scanPage, SCAN);
      expect(await page.evaluate(() => document.getElementById("agent").scrollWidth > document.getElementById("agent").clientWidth)).toBe(true);
      expect({ clipped, nested, translated }).toEqual({ clipped: [], nested: [], translated: 1 });
    } finally {
      await page.close();
    }
  });
});

describe("a block the page renders keeps its English in the copy, though its content may be skipped (review of #458)", () => {
  it("measures a label in a block of `content-visibility: auto` in sight like any other", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    try {
      await page.setContent(
        `<!doctype html><html><body><main>` +
          `<div id="cut" style="${TRUNCATE}; width: 60px"><span style="display: inline-block; content-visibility: auto">` +
          // A hidden element and one of `display: contents` first tell nothing (review of #458).
          `<b hidden>x</b><i style="display: contents"></i>Archive</span></div>` +
          `</main></body></html>`,
      );
      const pairs = [["Archive", "Archivieren"]];
      await page.addScriptTag({
        content: pageScript({
          list: ["Archivieren"],
          punctuation: TRAILING_PUNCTUATION.source,
          sources: [],
          entries: pairs,
          protection: { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } },
          dom: domSource(root),
        }),
      });
      await page.evaluate(() => {
        document.querySelector("#cut span").lastChild.data = "Archivieren";
      });
      await page.waitForTimeout(100);
      const { nested } = await page.evaluate(scanPage, SCAN);
      expect(nested.map(({ text }) => text)).toEqual(["Archivieren"]);
    } finally {
      await page.close();
    }
  });
});

describe("the copy loads nothing the page did not (#367)", () => {
  /**
   * The page at http://livecheck.test/ with `main`, its requests in
   * `requests`; a logo (bb's provider logos are mask images in an inline
   * style) that must not be stored.
   */
  async function served(page, main, requests) {
    const logo = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>';
    await page.route("http://livecheck.test/**", (route) => {
      const url = route.request().url();
      requests.push(new URL(url).pathname);
      if (url.endsWith("/logo.svg")) return route.fulfill({ contentType: "image/svg+xml", headers: { "Cache-Control": "no-store" }, body: logo });
      return route.fulfill({ contentType: "text/html", body: `<!doctype html><html><body style="margin: 0">${main}</body></html>` });
    });
    await page.goto("http://livecheck.test/");
    await page.addScriptTag({ content: scriptFor("de") });
  }
  const LOGO =
    '<span data-provider-logo style="display: inline-block; width: 16px; height: 16px; background-color: currentColor; ' +
    'mask-image: url(&quot;/logo.svg&quot;)"></span>';

  it("does not load again a logo of an inline style the page loaded, even one not to be stored", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    const requests = [];
    try {
      await served(page, `<main><div style="display: flex; width: 200px">${LOGO}<span id="label" style="${TRUNCATE}; width: 60px">Archive</span></div></main>`, requests);
      await page.evaluate(() => {
        document.getElementById("label").firstChild.data = "Archivieren";
      });
      await page.waitForTimeout(300);
      expect(requests).toEqual(["/", "/logo.svg"]);
      // Measured on its twin, beside the logo's twin.
      const { clipped } = await page.evaluate(scanPage, SCAN);
      expect(clipped.map(({ text }) => text)).toEqual(["Archivieren"]);
      await page.waitForTimeout(300);
      expect(requests).toEqual(["/", "/logo.svg"]);
    } finally {
      await page.close();
    }
  });

  it("does not load a logo in a block the page skipped out of sight, though the copy's scroller is at its top", async (context) => {
    if (chrome.browser === null) context.skip();
    const page = await chrome.browser.newPage();
    const requests = [];
    try {
      // A plugin's details beside a scroller, scanned alone (a scope): the
      // scan reads nothing of the scroller.
      await served(
        page,
        `<main style="display: flex"><div id="scroller" style="height: 300px; width: 300px; overflow: auto"><div style="height: 3000px"></div><p>End</p></div>` +
          `<aside id="details"><span id="label" style="${TRUNCATE}; width: 60px">Archive</span></aside></main>`,
        requests,
      );
      await page.evaluate((logo) => {
        const scroller = document.getElementById("scroller");
        scroller.scrollTop = scroller.scrollHeight;
        // Older entries come in at the top, out of sight: the page does not
        // render them (bb's file diffs in a timeline).
        // An image beside the logo: the copy's empty box of it must not read its size there (review of #458).
        scroller.insertAdjacentHTML(
          "afterbegin",
          `<div style="content-visibility: auto; contain-intrinsic-size: auto 100px">${logo}<img width="15" height="20"></div>`,
        );
        scroller.scrollTop = scroller.scrollHeight;
        document.getElementById("label").firstChild.data = "Archivieren";
      }, LOGO);
      await page.waitForTimeout(300);
      expect(requests).toEqual(["/"]);
      const { clipped } = await page.evaluate(scanPage, [...SCAN.slice(0, 4), "#details", ...SCAN.slice(5)]);
      expect(clipped.map(({ text }) => text)).toEqual(["Archivieren"]);
      await page.waitForTimeout(300);
      expect(requests).toEqual(["/"]);
    } finally {
      await page.close();
    }
  });
});
