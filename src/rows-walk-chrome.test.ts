/**
 * A row bb changes off the page and puts back behind a custom element that
 * removes itself, or the element around it, when the plugin writes its
 * hint (#251), in Google Chrome, where the observer no longer sees a node
 * bb took off the page once the plugin read its changes. The walk through
 * what bb put back stops at that element; the element it was taken out of
 * is walked again in the next flush. Each case reads as a first render of
 * the final page, in every language, with the user's word for a piece and
 * without it, and the plugin writes nothing after. On main's engine every
 * space case kept the old row, and the mention put back beside the element
 * left "Sent to Bob" English in 9 of the 18 combinations. The same cases
 * run in jsdom in `rows-dictionary.test.ts`. Without Chrome the tests are
 * skipped, except in CI.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { REGISTRY } from "./engine.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** `window.__translator(locale, user)`: a translator of the rows' tests on the body, not started. */
const ENTRY = `
import { dictionaryFor, patternsFor, rowsFor } from "./src/engine.ts";
import { Translator } from "./src/translator.ts";
window.__translator = (locale, user) =>
  new Translator({
    dictionary: dictionaryFor(locale, user),
    templates: patternsFor(locale),
    rows: rowsFor(locale, user),
    root: document.body,
    editorPlaceholders: [],
    userEntries: user ?? null,
  });
`;

let browser: Browser | null = null;
/** One page for every case: the bundle is read once (all nine dictionaries). */
let page: Page | null = null;

beforeAll(async () => {
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  } catch (error) {
    if (process.env.CI) throw error;
    return;
  }
  const result = await build({
    stdin: { contents: ENTRY, resolveDir: root, loader: "ts", sourcefile: "rows-walk-entry.ts" },
    bundle: true,
    write: false,
    format: "iife",
    logLevel: "silent",
  });
  page = await browser.newPage();
  await page.setContent("<!doctype html><html><body></body></html>");
  await page.addScriptTag({ content: result.outputFiles[0]!.text });
}, 60_000);

afterAll(async () => {
  await browser?.close();
});

const SPACE =
  `<span id="row"><span>Waiting for approval</span><span data-message-column="" id="changed"> </span>` +
  `<span>to run</span> <span>Settings</span></span>`;
const MENTION = `<span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span id="changed"></span></a></span>`;

/**
 * Where the element that goes when the plugin writes its hint is: first in
 * the block (`self`), in an element of its own there that it removes
 * (`around`), or put back with the block in a new element (`beside`).
 */
type Place = "self" | "around" | "beside";

/** A case: its row, the element's place, bb's text off the page, and bb's text once the block is back. */
const CASES: readonly (readonly [string, string, Place, string, string | null])[] = [
  ["a word written between its pieces off the page, the element first in the block", SPACE, "self", "Alice", null],
  ["a word written between its pieces off the page, the element around the callback's first in the block", SPACE, "around", "Alice", null],
  ["a word written between its pieces off the page, the element put back beside the block", SPACE, "beside", "Alice", null],
  ["its mention filled off the page and changed once it is back, the element first in the block", MENTION, "self", "Alice", "Bob"],
  ["its mention filled off the page and changed once it is back, the element around the callback's first in the block", MENTION, "around", "Alice", "Bob"],
  ["its mention filled off the page and changed once it is back, the element put back beside the block", MENTION, "beside", "Alice", "Bob"],
];

const USERS: readonly (Readonly<Record<string, string>> | null)[] = [null, { Open: "[open]", "Waiting for approval": "[waiting]", "Sent to": "[sent]" }];

/** The case in `locale` with the user's entries `user`: the page's texts after bb's changes, a first render's, and what the plugin wrote after. */
async function run(
  locale: string,
  user: Readonly<Record<string, string>> | null,
  [row, place, offPage, after]: readonly [string, Place, string, string | null],
): Promise<{ late: string[]; first: string[]; writes: number; left: number }> {
  return await page!.evaluate(
    async ([row, place, offPage, after, locale, user]) => {
      type Running = { start(): void; flush(): void; stop(): void };
      const translatorOf = (window as unknown as { __translator: (locale: string, user: unknown) => Running }).__translator;
      const make = (locale: string, user: unknown) => translatorOf(locale, user ?? undefined);
      for (const [name, around] of [["x-vanish", false], ["x-vanish-around", true]] as const) {
        if (customElements.get(name) !== undefined) continue;
        customElements.define(
          name,
          class extends HTMLElement {
            static observedAttributes = ["title"];
            attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
              if (value === "Settings" || !this.isConnected) return;
              if (around) this.parentElement?.remove();
              else this.remove();
            }
          },
        );
      }
      const shown = () => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found: string[] = [];
        for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) found.push(node.textContent ?? "");
        return found;
      };
      /** The page, the block inside the element bb put it back in (`within`); the text bb changes. */
      const build = (within = false) => {
        const block = `<div id="box">${row}</div>`;
        document.body.innerHTML = `<main>${within ? `<div>${block}</div>` : block}</main>`;
        const changed = document.getElementById("changed")!;
        if (changed.firstChild === null) changed.append("");
        return changed.firstChild as Text;
      };
      /** bb puts the block back into `host` with the element that goes. */
      const putBack = (host: Element, box: Element) => {
        const element = document.createElement(place === "around" ? "x-vanish-around" : "x-vanish");
        element.setAttribute("title", "Settings");
        if (place === "beside") {
          const block = document.createElement("div");
          block.append(element, box);
          host.append(block);
          return;
        }
        if (place === "self") {
          box.prepend(element);
        } else {
          const around = document.createElement("span");
          around.append(element);
          box.prepend(around);
        }
        host.append(box);
      };
      const text = build();
      const translator = make(locale, user);
      translator.start();
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator.flush();
      };
      const box = document.getElementById("box")!;
      const host = box.parentElement!;
      box.remove();
      await settle();
      text.data = offPage;
      putBack(host, box);
      await settle();
      if (after !== null) text.data = after;
      for (let flush = 0; flush < 3; flush += 1) await settle();
      const late = shown();
      const records: MutationRecord[] = [];
      const watch = new MutationObserver((batch) => records.push(...batch));
      watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
      for (let flush = 0; flush < 2; flush += 1) await settle();
      records.push(...watch.takeRecords());
      watch.disconnect();
      const left = document.querySelectorAll("x-vanish, x-vanish-around").length;
      translator.stop();
      build(place === "beside").data = after ?? offPage;
      const first = make(locale, user);
      first.start();
      const firstShown = shown();
      first.stop();
      return { late, first: firstShown, writes: records.length, left };
    },
    [row, place, offPage, after, locale, user] as const,
  );
}

describe.each(REGISTRY)("a row bb changes off the page and puts back behind an element that removes itself, in Chrome, in %s (#251)", (locale) => {
  it.for(CASES)("reads as a first render with %s", async ([, row, place, offPage, after], context) => {
    if (browser === null) context.skip();
    for (const user of USERS) {
      const result = await run(locale, user, [row, place, offPage, after]);
      const label = user === null ? "without user entries" : "with the user's word for a piece";
      expect(result.left, label).toBe(0);
      expect(result.writes, label).toBe(0);
      expect(result.late, label).toEqual(result.first);
    }
  });
});
