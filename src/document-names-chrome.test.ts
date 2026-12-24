/**
 * A page's named elements that hide the document's members, in Google
 * Chrome (#433): Document's named properties are [LegacyOverrideBuiltIns],
 * so `<img name="createTreeWalker">` makes `document.createTreeWalker` the
 * image, `<form name="body">` makes `document.body` the form. The
 * translator, bundled as the plugin bundles it (esbuild), reads its
 * document through src/dom.ts: a page with an image named after every
 * member of the document's prototypes reads, translates its window title
 * and puts its stylesheets in place as the same page whose images are
 * named otherwise; on start, as bb adds it, as bb writes it anew, and when
 * the translator stops. The translator is made as the plugin makes it: its
 * root the document's body, its editor placeholders bb's. Without Chrome
 * the tests are skipped, except in CI.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import type { Page } from "playwright-core";
import { beforeAll, describe, expect, it } from "vitest";

import { chromeForFile } from "../vitest.chrome.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The translator for a page: `window.__translator(locale)` makes one as src/runtime.ts does, on the document's body. */
const ENTRY = `
import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, rowsFor, titlesFor } from "./src/engine.ts";
import { compilePluginNames } from "./src/plugin-names.ts";
import { Translator } from "./src/translator.ts";
window.__translator = (locale) => {
  const names = compilePluginNames([], undefined);
  return new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    approvalLabels: approvalLabelsFor(locale),
    nameHints: nameHintsFor(locale),
    context: contextFor(locale),
    titles: titlesFor(locale, undefined, names),
    rows: rowsFor(locale),
    pluginNames: names,
    userEntries: null,
  });
};
`;

const chrome = chromeForFile();
let bundle = "";

beforeAll(async () => {
  if (chrome.browser === null) return;
  const result = await build({
    stdin: { contents: ENTRY, resolveDir: root, loader: "ts", sourcefile: "document-names-entry.ts" },
    bundle: true,
    write: false,
    format: "iife",
    logLevel: "silent",
  });
  bundle = result.outputFiles[0]!.text;
}, 60_000);

/** The address the page is served at: a settings page, whose window title the plugin translates. */
const ADDRESS = "http://bb.test/settings/general";

/**
 * A page of bb's labels: a paragraph, a button with a hint, and the dialog
 * that removes a plugin marketplace, whose title the plugin translates
 * only with the description its `aria-describedby` names, found by its id
 * (`getElementById`). The dialog names no description at first (its
 * title stays English); the run names it later, and the title, found by
 * its id again, is translated then. `{name}` stands for a form's name: the
 * name of a document's member where the names hide them, with a prefix
 * where they do not.
 */
const PAGE =
  `<p>Settings</p><button type="button" aria-label="Settings">Archive</button>` +
  `<div role="dialog" aria-labelledby="dialog-title" aria-describedby="other-text"><h2 id="dialog-title">Remove Acme?</h2>` +
  `<p id="dialog-text">Its catalog and cached icons are deleted. Plugins installed from it keep running as direct installs and keep checking for updates from their recorded source.</p></div>` +
  `<form name="{createTreeWalker}"><p>Archive</p></form><form name="{getElementById}"><span>Settings</span></form>` +
  `<form name="{querySelectorAll}"></form><form name="{defaultView}"></form><form name="{body}"></form><form name="{title}"></form>`;

/** The plugin's stylesheets in the head: its layout's and its editor placeholders'. */
interface Styles {
  readonly layout: number;
  readonly placeholders: number;
}

/** What a run gives back: the page's main part before the dialog names its description and after; the window title and the plugin's stylesheets after the work and after the stop. */
interface Run {
  readonly before: string;
  readonly main: string;
  readonly title: string;
  readonly styles: Styles;
  readonly stoppedTitle: string;
  readonly stoppedStyles: Styles;
  readonly errors: readonly string[];
}

/**
 * Runs the translator in `locale` over `PAGE`: `scenario` "start" (the
 * page is there first), "added" (bb adds it after the start), "rewritten"
 * (bb writes the main part anew with its English after the start). The
 * document holds an image named after each member of its prototypes
 * (`hiding`), or after each with a prefix. On "start" the translator is
 * made on the page as it is, as the plugin makes it when it loads.
 */
async function run(page: Page, locale: string, scenario: "start" | "added" | "rewritten", hiding: boolean): Promise<Run> {
  const errors: string[] = [];
  const listen = (error: Error) => errors.push(error.message);
  page.on("pageerror", listen);
  try {
    await page.goto(ADDRESS);
    await page.addScriptTag({ content: bundle });
    const result = await page.evaluate(
      async ([html, locale, scenario, hiding]) => {
        // The page's own reads, from the prototypes: its names hide the document's members.
        const get = (prototype: object, name: string) => Object.getOwnPropertyDescriptor(prototype, name)!.get!;
        const body = get(Document.prototype, "body").call(document) as HTMLElement;
        const head = get(Document.prototype, "head").call(document) as HTMLElement;
        const title = () => get(Document.prototype, "title").call(document) as string;
        const create = (name: string) => Document.prototype.createElement.call(document, name);
        const query = (element: Element, selector: string) => Element.prototype.querySelector.call(element, selector)!;
        const queryAll = (element: Element, selector: string) => Element.prototype.querySelectorAll.call(element, selector);
        const names = new Set<string>();
        for (let prototype: object | null = Object.getPrototypeOf(document) as object; prototype !== null; prototype = Object.getPrototypeOf(prototype)) {
          for (const name of Object.getOwnPropertyNames(prototype)) names.add(name);
        }
        names.delete("constructor");
        const named = (name: string) => (hiding ? name : `field-${name}`);
        // An image named after each member, in a box of their own.
        const images = create("div");
        images.setAttribute("id", "images");
        for (const name of names) {
          const image = create("img");
          image.setAttribute("name", named(name));
          Node.prototype.appendChild.call(images, image);
        }
        const fill = (main: Element) => {
          main.innerHTML = html.replace(/\{(\w+)\}/g, (_, name: string) => named(name));
        };
        const main = query(body, "main");
        const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
        type Made = { start(): void; flush(): void; stop(): void };
        const make = () => (window as unknown as { __translator: (locale: string) => Made }).__translator(locale);
        const thrown: string[] = [];
        const styles = () => ({
          layout: queryAll(head, "style[data-bb-i18n-layout]").length,
          placeholders: queryAll(head, "style[data-bb-i18n-placeholders]").length,
        });
        let translator: Made | null = null;
        let after = { before: "", main: "", title: "", styles: { layout: 0, placeholders: 0 } };
        try {
          if (scenario === "start") {
            Node.prototype.appendChild.call(body, images);
            fill(main);
            translator = make();
            translator.start();
          } else {
            translator = make();
            translator.start();
            Node.prototype.appendChild.call(body, images);
            fill(main);
            await settle();
            translator.flush();
            if (scenario === "rewritten") {
              const english = create("main");
              fill(english);
              Element.prototype.replaceWith.call(main, english);
              await settle();
              translator.flush();
            }
          }
          const before = query(body, "main").innerHTML;
          // bb names the dialog's description: the title, found by its id, is read again.
          Element.prototype.setAttribute.call(query(body, '[role="dialog"]'), "aria-describedby", "dialog-text");
          await settle();
          translator.flush();
          after = { before, main: query(body, "main").innerHTML, title: title(), styles: styles() };
        } catch (error) {
          thrown.push(String(error));
        }
        try {
          translator?.stop();
        } catch (error) {
          thrown.push(String(error));
        }
        return { ...after, stoppedTitle: title(), stoppedStyles: styles(), errors: thrown };
      },
      [PAGE, locale, scenario, hiding] as const,
    );
    return { ...result, errors: [...result.errors, ...errors] };
  } finally {
    page.off("pageerror", listen);
  }
}

/** Runs `use` with a page of its own, served at `ADDRESS`. */
async function withPage(use: (page: Page) => Promise<void>): Promise<void> {
  const page = await chrome.browser!.newPage();
  try {
    await page.route("http://bb.test/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<!doctype html><html><head><title>Settings</title></head><body><main></main></body></html>" }),
    );
    await use(page);
  } finally {
    await page.close();
  }
}

const WORDS: Record<string, { readonly settings: string; readonly archive: string; readonly remove: string }> = {
  de: { settings: "Einstellungen", archive: "Archivieren", remove: "Marktplatz „Acme“ entfernen?" },
  ru: { settings: "Настройки", archive: "В архив", remove: "Убрать маркетплейс «Acme»?" },
};

describe.each(["de", "ru"])("a page whose named elements hide the document's members, in Chrome, in %s (#433)", (locale) => {
  const { settings, archive, remove } = WORDS[locale]!;

  it.for(["start", "added", "rewritten"] as const)(
    "is read, its title translated and its stylesheets put in place as where the names hide nothing: %s",
    { timeout: 60_000 },
    async (scenario, context) => {
      if (chrome.browser === null) context.skip();
      await withPage(async (page) => {
        const plain = await run(page, locale, scenario, false);
        expect(plain.errors).toEqual([]);
        expect(plain.main).toContain(`<p>${settings}</p><button type="button" aria-label="${settings}">${archive}</button>`);
        expect(plain.before).toContain(`<h2 id="dialog-title">Remove Acme?</h2>`);
        expect(plain.main).toContain(`<h2 id="dialog-title">${remove}</h2>`);
        expect(plain.main).not.toContain("Its catalog");
        expect(plain.main).toContain(`<p>${archive}</p></form>`);
        expect(plain.title).toBe(settings);
        expect(plain.styles).toEqual({ layout: 1, placeholders: 1 });
        expect([plain.stoppedTitle, plain.stoppedStyles]).toEqual(["Settings", { layout: 0, placeholders: 0 }]);
        const hiding = await run(page, locale, scenario, true);
        expect(hiding.errors).toEqual([]);
        expect(hiding.before.replaceAll('name="', 'name="field-')).toBe(plain.before);
        expect(hiding.main.replaceAll('name="', 'name="field-')).toBe(plain.main);
        expect(hiding.title).toBe(plain.title);
        expect(hiding.styles).toEqual(plain.styles);
        expect([hiding.stoppedTitle, hiding.stoppedStyles]).toEqual(["Settings", { layout: 0, placeholders: 0 }]);
      });
    },
  );
});
