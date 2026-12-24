/**
 * src/settings-search-ui.ts loaded without a DOM (Node.js, no
 * `@vitest-environment`), at work in a page made after it loaded, jsdom's
 * here: a chosen hit reaches bb's field by an `input` event of the field's
 * window, which jsdom takes, not by Node.js's own `Event`, which it refuses
 * (#468).
 */
import { createRequire } from "node:module";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dictionaryFor, REGISTRY, settingsSearchIndexFor } from "./engine.js";
import { isLabelKey } from "./settings-search.js";
import { FIELD_LABEL, SETTINGS_SEARCH_ATTRIBUTE, SettingsSearch } from "./settings-search-ui.js";

/** jsdom (no types of its own here): a page and its window. */
const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
  JSDOM: new (html: string) => { window: Window & typeof globalThis };
};

const locale = REGISTRY[0]!;

/** A label of `locale` its own translation finds first. */
function label(): string {
  const index = settingsSearchIndexFor(locale);
  for (const [key, value] of Object.entries(dictionaryFor(locale))) {
    if (!isLabelKey(key) || key.length > 24) continue;
    if (index.search(value)[0]?.key === key) return value;
  }
  throw new Error(`no label for ${locale}`);
}

let search: SettingsSearch | null = null;

afterEach(() => {
  search?.stop();
  search = null;
  vi.restoreAllMocks();
});

describe("settings search in a page made after the module loaded (#468)", () => {
  it("has Node.js's Event beside it, not the page's (the case it must not use)", () => {
    expect(typeof globalThis.Event).toBe("function");
    expect(typeof (globalThis as { document?: unknown }).document).toBe("undefined");
  });

  it("hands a clicked hit to bb's field by the page's input event, and keeps working", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { window } = new JSDOM(`<!doctype html><body>
      <section aria-label="Settings" data-testid="settings-sidebar-body">
        <div data-sidebar-header-slot=""><label><input type="text" role="combobox" aria-label="${FIELD_LABEL}" aria-expanded="false"></label></div>
        <div data-body=""></div>
      </section></body>`);
    const { document } = window;
    const field = document.querySelector("input")!;
    const body = document.querySelector("[data-body]")!;
    // bb's search, which finds nothing for the language's words, and
    // what reaches it.
    const queries: string[] = [];
    document.querySelector("section")!.addEventListener("input", () => {
      queries.push(field.value);
      body.innerHTML = field.value.length === 0 ? "" : `<p role="status">No settings found</p>`;
    });
    const type = (text: string) => {
      field.value = text;
      field.dispatchEvent(new window.Event("input", { bubbles: true }));
    };
    search = new SettingsSearch({ index: () => settingsSearchIndexFor(locale), dictionary: dictionaryFor(locale), doc: document });
    search.start();
    const value = label();
    type(value);
    search.flush();
    const [hit] = search.listed();
    const row = document.querySelector(`[${SETTINGS_SEARCH_ATTRIBUTE}] button[data-index]`);
    expect(hit).toBeDefined();
    expect(row).not.toBeNull();
    row!.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    expect(field.value).toBe(hit!.query);
    expect(queries).toEqual([value, hit!.query]);
    expect(search.isBroken()).toBe(false);
    expect(warn).not.toHaveBeenCalled();
    // The search goes on with the next query.
    type(`${value} `);
    search.flush();
    expect(search.listed().length).toBeGreaterThan(0);
    expect(document.querySelector(`[${SETTINGS_SEARCH_ATTRIBUTE}]`)).not.toBeNull();
  });
});
