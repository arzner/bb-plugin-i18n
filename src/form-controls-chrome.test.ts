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
          main.innerHTML = html.replace(/\{(\w+)\}/g, (_, name: string) => (names.length === 0 ? `field-${name}` : name));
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
        // The page's own controls, by the name they have in either case.
        for (const control of copy.querySelectorAll('input[name^="field-"]')) control.setAttribute("name", control.getAttribute("name")!.slice(6));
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

/** Members a row, bb's changes and a form's hints read (#432's review): each a control of every form of `ROWS`. */
const ROW_MEMBERS = ["closest", "contains", "nodeType", "matches", "querySelector", "querySelectorAll", "hasAttribute", "getAttribute", "id"];

/** Rows across and in forms, a form that is a dialog, a tooltip and a list of bb's (#432's review). */
const ROWS =
  `<div id="across"><span>New</span> <form id="f1">branch</form></div>` +
  `<form id="f2"><span id="first">New</span> <span>branch</span></form>` +
  `<form id="f3" role="dialog" aria-labelledby="t3"><h2 id="t3">Settings</h2><p id="a3">Archive</p></form>` +
  `<form id="f4" aria-label="Settings"><p id="p4">Settings</p><p>Archive</p></form>` +
  `<div><button id="b5" type="button">Settings</button><form id="f5" role="tooltip"><span>Archive</span></form></div>` +
  `<form id="f6"><span id="n6">New</span> <span>branch</span></form>` +
  `<form id="f8"><div><span>New</span> <span>branch</span></div><div><span>New</span> <span>branch</span></div></form>` +
  `<section id="s9"><div><span>New</span> <span>branch</span></div></section>` +
  `<div id="moving"><form id="f10"><span>New</span> <span>branch</span></form></div><div id="kept" translate="no"></div>` +
  // Round 4: a usage panel's header bb adds into a form, a question's tab,
  // a machine's row that is a form.
  `<form id="f12"><p id="p12">Settings</p></form>` +
  `<form id="f13" data-question-form><div data-question-tabs><button><span>Question 1</span></button></div></form>` +
  `<form id="f14" data-machine-row aria-label="Open Settings" title="Archive"></form>`;

/**
 * `ROWS` in `locale`, its forms' controls named after `ROW_MEMBERS`
 * (`hiding`) or with a prefix, then bb's changes one after another: the
 * page after the start and after each change, and the hint of the form
 * `f4` apart.
 */
async function changes(page: Page, locale: string, hiding: boolean): Promise<{ pages: string[]; hints: string[]; errors: string[] }> {
  const errors: string[] = [];
  const listen = (error: Error) => errors.push(error.message);
  page.on("pageerror", listen);
  try {
    return await page.evaluate(
      async ([html, locale, hiding, members]) => {
        const append = Node.prototype.appendChild;
        const control = (name: string) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = hiding ? name : `field-${name}`;
          return input;
        };
        const main = document.querySelector("main")!;
        main.innerHTML = html;
        for (const form of Element.prototype.querySelectorAll.call(main, "form")) for (const name of members) append.call(form, control(name));
        const translator = (window as unknown as { __translator: (locale: string) => { start(): void; flush(): void; stop(): void } }).__translator(locale);
        const pages: string[] = [];
        const hints: string[] = [];
        const thrown: string[] = [];
        /** The page without the controls; the hint of the form `f4` apart (`hint`). */
        const snapshot = () => {
          const copy = main.cloneNode(true) as Element;
          for (const input of copy.querySelectorAll('input[type="hidden"]')) input.remove();
          const f4 = copy.querySelector("#f4")!;
          hints.push(f4.getAttribute("aria-label")!);
          f4.removeAttribute("aria-label");
          pages.push(copy.innerHTML);
        };
        const byId = (id: string) => document.getElementById(id)!;
        const steps: (() => void)[] = [
          // A control comes into a form whose row reads across it.
          () => append.call(byId("f1"), control("closest")),
          // A structural change in a form: its first piece goes.
          () => byId("first").remove(),
          // A text in a form that is a dialog.
          () => (byId("a3").textContent = "Settings"),
          // A paragraph goes from a form with a hint of its own.
          () => byId("p4").remove(),
          // A button names a form as its tooltip.
          () => byId("b5").setAttribute("aria-describedby", "f5"),
          // bb writes a row's first piece anew.
          () => (byId("n6").firstChild!.textContent = "New"),
          // A control named like a member comes into the form with a hint, then goes.
          () => append.call(byId("f4"), control("title")),
          () => Element.prototype.querySelector.call(byId("f4"), 'input[name$="title"]')!.remove(),
          // A form that is a status comes in one piece with a label beside it; one more replaces it before the observer reads it.
          () => main.insertAdjacentHTML("beforeend", `<div id="s7"><form role="status"><input type="hidden" name="${hiding ? "closest" : "field-closest"}"></form><p>Archive</p></div>`),
          () => {
            main.insertAdjacentHTML("beforeend", `<div id="s11"><form role="listitem"><input type="hidden" name="${hiding ? "closest" : "field-closest"}"></form></div>`);
            byId("s11").innerHTML = "<p>Archive</p>";
          },
          // A line break in a form with two rows and in a section after it.
          () => {
            append.call(byId("f8"), document.createElement("br"));
            append.call(byId("s9"), document.createElement("br"));
          },
          // A form with a row moves under translate="no".
          () => append.call(byId("kept"), byId("f10")),
          // A usage panel's header comes into a form with a label after it.
          () => byId("f12").insertAdjacentHTML("beforeend", "<div data-provider-usage-header></div><p>Archive</p>"),
          // The form's controls are renamed (its past names stay), then bb
          // changes its label and adds an aside elsewhere in one batch.
          () => {
            for (const input of Element.prototype.querySelectorAll.call(byId("f12"), 'input[type="hidden"]')) {
              Element.prototype.setAttribute.call(input, "name", `ok-${Element.prototype.getAttribute.call(input, "name")}`);
            }
          },
          () => {
            byId("p12").textContent = "Archive";
            main.insertAdjacentHTML("beforeend", "<aside><p>Archive</p></aside>");
          },
        ];
        const settle = async () => {
          await new Promise((resolve) => setTimeout(resolve, 0));
          translator.flush();
        };
        try {
          translator.start();
          snapshot();
          for (const step of steps) {
            step();
            await settle();
            snapshot();
          }
        } catch (error) {
          thrown.push(String(error));
        }
        translator.stop();
        return { pages, hints, errors: thrown };
      },
      [ROWS, locale, hiding, ROW_MEMBERS] as const,
    ).then((result) => ({ pages: result.pages, hints: result.hints, errors: [...result.errors, ...errors] }));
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
  `<p>${other}</p><div role="dialog" aria-label="${label}"><form><h2>${label}</h2><button>${other}</button></form></div>` +
  // #432's review, round 3: two controls of one name (a list of them), a
  // form that is a dialog or an alert, a row's mention after a form, a
  // machine's name in an option that is a form. `{name}`: a control named
  // so where the controls hide members, with a prefix where they do not.
  `<section aria-label="${label}"><form role="alert"><input name="{parentElement}"><input name="{parentElement}"></form></section><p>${other}</p>` +
  `<form role="dialog" aria-labelledby="any"><input name="{getAttribute}"></form><div><h2 id="any">${other}</h2><p>${label}</p></div>` +
  `<form role="dialog"><h2>Checking Chrome…</h2><p>This only takes a moment.</p><input name="{querySelectorAll}"></form>` +
  `<div><form><input name="{parentElement}"><span>Sent to</span></form> <a data-prompt-mention="true" href="/t">Support</a></div>` +
  `<div role="listbox"><form role="option" data-value="machine:host_1" aria-label="${label}"><input name="{id}"></form></div></div>`;

/**
 * GitHub PR Status's joined labels (#404) on forms of the plugin's: a form
 * that is a row of a menu (its `title` a row's tooltip, read through
 * `dom.matches` and `dom.closest`), a form around the tooltip's states,
 * and the status icon beside them.
 */
const PR_PAGE =
  `<div data-bb-plugin-root="" data-bb-plugin="bb--github-pr-status" class="contents">` +
  `<form role="menuitem" title="#12 Fix&#10;feat \u2192 main&#10;Open, Checks failing"><span>#12</span></form>` +
  `<form aria-label="Pull request 12: Open, Checks failing"><div class="text-primary-foreground/75">Open, Checks failing</div></form>` +
  `<span role="img" aria-label="Pull request #12, open, checks failing" data-pull-request-badge="open"><span>#12</span></span></div>`;
/** The states of `PR_PAGE` in the language's words. */
const PR_STATES: Record<string, string> = { de: "Offen, Checks schlagen fehl", ru: "Открыт, Проверки не пройдены" };

describe("the form a page's own code reads (#432's review)", () => {
  it("is left as it was: the translator asks no form for a name, which the form would keep after its control is renamed", async (context) => {
    if (browser === null) context.skip();
    await withPage(async (page) => {
      const members = await page.evaluate(() => {
        const result: Record<string, string> = {};
        for (const name of ["requestSubmit", "reset", "submit", "action", "id", "matches", "closest", "querySelector", "hasAttribute", "contains", "parentElement"]) {
          const main = document.querySelector("main")!;
          main.innerHTML =
            `<div><form aria-label="Settings" title="Archive"><input name="${name}"><span>New</span> <span>branch</span><p>Settings</p></form>` +
            `<span>Settings</span></div>`;
          const translator = (window as unknown as { __translator: (locale: string) => { start(): void; flush(): void; stop(): void } }).__translator("de");
          translator.start();
          const form = main.querySelector("form")!;
          const control = main.querySelector("input")!;
          Element.prototype.setAttribute.call(control, "name", "renamed");
          // bb changes the form and around it, and the translator reads it again.
          Node.prototype.appendChild.call(form, document.createElement("br"));
          Node.prototype.appendChild.call(main.firstElementChild!, document.createElement("br"));
          translator.flush();
          translator.stop();
          const member: unknown = (form as unknown as Record<string, unknown>)[name];
          result[name] = member === control ? "the control" : typeof member;
        }
        return result;
      });
      expect(members).toEqual({
        requestSubmit: "function",
        reset: "function",
        submit: "function",
        action: "string",
        id: "string",
        matches: "function",
        closest: "function",
        querySelector: "function",
        hasAttribute: "function",
        contains: "function",
        parentElement: "object",
      });
    });
  }, 60_000);
});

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
        // A machine's name in a picker's option stays as written.
        expect(plain.page, scenario).toContain(`data-value="machine:host_1" aria-label="${label}"`);
        const hiding = await run(page, PAGE, locale, scenario, "every");
        expect(hiding.errors, scenario).toEqual([]);
        expect(hiding.page, scenario).toBe(plain.page);
      }
    });
  }, 60_000);

  it("reads GitHub PR Status's joined labels on and in such forms as where the controls hide nothing (#404)", async (context) => {
    if (browser === null) context.skip();
    await withPage(async (page) => {
      for (const scenario of ["start", "added", "rewritten"] as const) {
        const plain = await run(page, PR_PAGE, locale, scenario, []);
        expect(plain.errors, scenario).toEqual([]);
        // The menu's row reads line by line, the tooltip's states piece by piece.
        expect(plain.page, scenario).toContain(`title="#12 Fix\nfeat \u2192 main\n${PR_STATES[locale]}"`);
        expect(plain.page, scenario).toContain(`<div class="text-primary-foreground/75">${PR_STATES[locale]}</div>`);
        // A form is no link of the plugin's: its hint stays as written.
        expect(plain.page, scenario).toContain(`aria-label="Pull request 12: Open, Checks failing"`);
        expect(plain.page, scenario).not.toContain(`aria-label="Pull request #12, open, checks failing"`);
        const hiding = await run(page, PR_PAGE, locale, scenario, "every");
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

  it("reads bb's changes in and around such forms as where the controls hide nothing", async (context) => {
    if (browser === null) context.skip();
    await withPage(async (page) => {
      const plain = await changes(page, locale, false);
      expect(plain.errors).toEqual([]);
      // The rows read as rows: "New branch" in one row, also across a form.
      expect(plain.pages[0]).not.toContain("<span>New</span>");
      const hiding = await changes(page, locale, true);
      expect(hiding.errors).toEqual([]);
      expect(hiding.pages).toEqual(plain.pages);
      // The form's own hint, by its words alone where its controls hide a member.
      expect(new Set(plain.hints)).toEqual(new Set([settings]));
      expect(hiding.hints).toEqual(plain.hints);
    });
  }, 60_000);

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
