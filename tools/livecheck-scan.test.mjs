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
