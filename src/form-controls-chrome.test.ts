/**
 * A form's controls named like its members, in Google Chrome (#414): there
 * a form's named properties are real ([LegacyOverrideBuiltIns]), for every
 * member, also those jsdom's selector engine reads itself
 * (form-controls.test.ts). The translator, bundled as the plugin bundles it
 * (esbuild), reads a page whose forms' controls hide every member of a form
 * as it reads the same page whose controls hide none: on start, as bb adds
 * it, as bb writes it anew; and the pages of the issue: the walk goes on,
 * no climb turns into a cycle. Without Chrome the tests are skipped, except
 * in CI.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The translator for a page: `window.__translator(locale)` starts one on the body. */
const ENTRY = `
import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, rowsFor, titlesFor } from "./src/engine.ts";
import { compilePluginNames } from "./src/plugin-names.ts";
import { Translator } from "./src/translator.ts";
window.__translator = (locale) => {
  const names = compilePluginNames([], undefined);
  const translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    approvalLabels: approvalLabelsFor(locale),
    nameHints: nameHintsFor(locale),
    context: contextFor(locale),
    titles: titlesFor(locale, undefined, names),
    rows: rowsFor(locale),
    pluginNames: names,
    userEntries: null,
    root: document.body,
    editorPlaceholders: [],
  });
  return translator;
};
`;

let browser: Browser | null = null;
let bundle = "";

beforeAll(async () => {
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  } catch (error) {
    if (process.env.CI) throw error;
    return;
  }
  const result = await build({
    stdin: { contents: ENTRY, resolveDir: root, loader: "ts", sourcefile: "form-controls-entry.ts" },
    bundle: true,
    write: false,
    format: "iife",
    logLevel: "silent",
  });
  bundle = result.outputFiles[0]!.text;
}, 60_000);

afterAll(async () => {
  await browser?.close();
});

/** What a run in the page gives back: the page without the stand-in controls, and what went wrong. */
interface Run {
  readonly page: string;
  readonly errors: readonly string[];
}

/**
 * Runs the translator in `locale` over `html` in a page of its own:
 * `scenario` "start" (the page is there first), "added" (bb adds it after
 * the start), "rewritten" (bb writes the main content anew with its
 * English after the start); every form's controls named after the members
 * of `names` ("every": every member of a form's prototypes, `[]`: none,
 * each name with a prefix).
 */
async function run(
  page: Page,
  html: string,
  locale: string,
  scenario: "start" | "added" | "rewritten",
  names: "every" | readonly string[],
): Promise<Run> {
  const errors: string[] = [];
  const listen = (error: Error) => errors.push(error.message);
  page.on("pageerror", listen);
  try {
    await page.evaluate(() => {
      document.body.innerHTML = "<main></main>";
    });
    const work = page.evaluate(
      async ([html, locale, scenario, names]) => {
        const all = new Set<string>();
        for (let prototype: object | null = HTMLFormElement.prototype; prototype !== null; prototype = Object.getPrototypeOf(prototype)) {
          for (const name of Object.getOwnPropertyNames(prototype)) all.add(name);
        }
        all.delete("constructor");
        const hidden = names === "every" ? [...all] : names;
        const append = Node.prototype.appendChild;
        /** `html` in `main`, each of its forms with a hidden control of each name (hiding it, or with a prefix). */
        const fill = (main: Element) => {
          main.innerHTML = html;
          for (const form of Element.prototype.querySelectorAll.call(main, "form")) {
            for (const name of all) {
              const control = document.createElement("input");
              control.type = "hidden";
              control.name = hidden.includes(name) ? name : `field-${name}`;
              append.call(form, control);
            }
          }
        };
        const main = document.querySelector("main")!;
        const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
        const translator = (window as unknown as { __translator: (locale: string) => { start(): void; flush(): void; stop(): void } }).__translator(locale);
        const thrown: string[] = [];
        try {
          if (scenario === "start") {
            fill(main);
            translator.start();
          } else {
            translator.start();
            fill(main);
            await settle();
            translator.flush();
            if (scenario === "rewritten") {
              // bb's English again over all of it, in one change.
              const english = document.createElement("main");
              fill(english);
              main.replaceWith(english);
              await settle();
              translator.flush();
            }
          }
        } catch (error) {
          thrown.push(String(error));
        }
        const copy = document.body.cloneNode(true) as Element;
        for (const control of copy.querySelectorAll('input[type="hidden"]')) control.remove();
        translator.stop();
        return { page: copy.innerHTML, errors: thrown };
      },
      [html, locale, scenario, names] as const,
    );
    // A climb in a cycle never ends: the page is closed.
    const timeout = new Promise<Run>((resolve) => setTimeout(() => resolve({ page: "", errors: ["no end in 20 s"] }), 20_000));
    const result = await Promise.race([work, timeout]);
    return { page: result.page, errors: [...result.errors, ...errors] };
  } finally {
    page.off("pageerror", listen);
  }
}

/** Runs `use` with a page of its own that has the translator's bundle. */
async function withPage(use: (page: Page) => Promise<void>): Promise<void> {
  const page = await browser!.newPage();
  try {
    await page.setContent("<!doctype html><html><body><main></main></body></html>");
    await page.addScriptTag({ content: bundle });
    await use(page);
  } finally {
    await page.close();
  }
}

const label = "Settings";
const other = "Archive";
const LABELS: Record<string, readonly [string, string]> = { de: ["Einstellungen", "Archivieren"], ru: ["Настройки", "В архив"] };

/** A page with forms around labels, names and places that keep bb's English. */
const PAGE =
  `<div><form id="form"><p>${label}</p>${other}<button type="button" aria-label="${label}">${other}</button>` +
  `<input placeholder="${label}" aria-label="Search"><div class="bb-thread-title"><span>${label}</span></div>` +
  `<label>${label} <input type="checkbox"></label><a href="#" aria-current="page">${label}</a>` +
  `<div translate="no"><span>${label}</span></div><section><h2 id="heading">${label}</h2><ul><li>${other}</li><li><span>${label}</span></li></ul></section></form>` +
  `<p>${other}</p><div role="dialog" aria-label="${label}"><form><h2>${label}</h2><button>${other}</button></form></div></div>`;

describe.each(["de", "ru"])("a form whose controls hide its members, in Chrome, in %s (#414)", (locale) => {
  const [settings, archive] = LABELS[locale]!;

  it("reads a page with such forms as where the controls hide nothing: on start, as bb adds it, as bb writes it anew", async (context) => {
    if (browser === null) context.skip();
    await withPage(async (page) => {
      for (const scenario of ["start", "added", "rewritten"] as const) {
        const plain = await run(page, PAGE, locale, scenario, []);
        expect(plain.errors, scenario).toEqual([]);
        expect(plain.page, scenario).toContain(`<p>${settings}</p>${archive}`);
        expect(plain.page, scenario).toContain(`<span>${label}</span></div><label>`);
        const hiding = await run(page, PAGE, locale, scenario, "every");
        expect(hiding.errors, scenario).toEqual([]);
        expect(hiding.page, scenario).toBe(plain.page);
      }
    });
  }, 60_000);

  // The pages of the issue: a control of each name that broke or misled the
  // walk there, and others, in a name a person gave (the second page).
  const NAMES = [
    "hasAttribute",
    "parentElement",
    "matches",
    "closest",
    "getAttribute",
    "querySelector",
    "querySelectorAll",
    "localName",
    "nodeType",
    "firstElementChild",
    "children",
    "id",
    "ownerDocument",
  ];
  const issue = (name: string) =>
    `<form><div class="bb-thread-title"><input name="${name}" placeholder="${label}"></div><input placeholder="${label}"><p>${label}</p></form><p>${other}</p>`;

  it("goes on past a form whose control is named like a member it reads, and reads what the form holds", async (context) => {
    if (browser === null) context.skip();
    await withPage(async (page) => {
      for (const name of NAMES) {
        for (const scenario of ["start", "added"] as const) {
          const result = await run(page, issue(name), locale, scenario, []);
          expect(result.errors, `${name} ${scenario}`).toEqual([]);
          expect(result.page, `${name} ${scenario}`).toBe(
            `<main><form><div class="bb-thread-title"><input name="${name}" placeholder="${label}"></div><input placeholder="${settings}"><p>${settings}</p></form><p>${archive}</p></main>`,
          );
        }
      }
    });
  }, 60_000);
});
