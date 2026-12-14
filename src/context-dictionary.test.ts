// @vitest-environment jsdom
/**
 * The shipped context entries of every language of the registry, on a DOM:
 * each entry holds in the place its condition names and nowhere else, and a
 * language without dict/<lang>/context.json gets no context step at all.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { CONDITIONS, type ContextEntry } from "./context.js";
import { CONTEXT, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { normalizeKey, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Markup in which `entry`'s condition holds for the label with id "label". */
function placeOf(entry: ContextEntry): string {
  const label = `<span id="label">${escape(entry.en)}</span>`;
  switch (entry.condition) {
    case "ancestorAriaLabel":
      return `<div aria-label="${escape(entry.value)}"><div>${label}</div></div>`;
    case "siblingText":
      return `<div><span>${escape(entry.value)}</span>${label}</div>`;
    case "settingsSection":
      return `<section data-settings-anchor="${escape(entry.value)}"><h2>${escape(entry.value)}</h2><div>${label}</div></section>`;
    case "timelineRow":
      // bb 0.52's timeline row (thread-detail `bL`): a span with the row's
      // text as its `title`, a span per piece, the lead first.
      return `<div data-timeline-row-id="row-1"><span title="${escape(entry.en)} src/app.ts">${label} <span>src/app.ts</span></span></div>`;
    case "siblingIcon":
      // bb's icon (`data-icon` on its root) and the label's text beside it
      // in the same element, as in bb 0.52's hover hint of a recent file
      // (launcherRow `h`); a label in an element of its own is no neighbour.
      return `<span id="label" aria-hidden="true"><svg data-icon="${escape(entry.value)}" data-icon-root=""></svg>${escape(entry.en)}</span>`;
  }
}

function render(locale: DictionaryLocale, markup: string): string {
  document.body.innerHTML = `<main>${markup}</main>`;
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    context: contextFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  const text = document.getElementById("label")!.textContent!;
  translator.stop();
  translator = null;
  return text;
}

// A path, not a URL: under jsdom `URL` is jsdom's, which node:fs does not take.
const file = (locale: string) =>
  join(dirname(fileURLToPath(import.meta.url)), "..", "dict", locale, "context.json");

describe.each(REGISTRY)("context entries of %s", (locale) => {
  const entries = CONTEXT[locale];

  it("are dict/<lang>/context.json as the build reads it, or none without the file", () => {
    if (!existsSync(file(locale))) {
      expect(entries).toEqual([]);
      expect(contextFor(locale)).toBeNull();
      return;
    }
    // The build decodes HTML entities, so compare what does not depend on it:
    // one entry per item of the file, with the same keys and conditions.
    const raw = JSON.parse(readFileSync(file(locale), "utf8")) as Record<string, unknown>[];
    expect(entries).toHaveLength(raw.length);
    expect(entries.map((entry) => entry.condition)).toEqual(
      raw.map((item) => CONDITIONS.find((condition) => condition in item)),
    );
  });

  it("have normalized keys and values, without HTML entities", () => {
    for (const entry of entries) {
      expect(entry.en).toBe(normalizeKey(entry.en));
      expect(entry.value).toBe(normalizeKey(entry.value));
      expect(`${entry.en} ${entry.text} ${entry.value}`).not.toMatch(/&[a-z]+;/);
    }
  });

  it("each translate their label where the condition holds", () => {
    for (const entry of entries) {
      const expected = entry.text === entry.en ? entry.en : entry.text;
      expect(render(locale, placeOf(entry)), `${entry.en} ${entry.condition}`).toBe(expected);
    }
  });

  it("leave the label to the general entry elsewhere", () => {
    for (const entry of entries) {
      const general = translateValue(dictionaryFor(locale), entry.en, patternsFor(locale)) ?? entry.en;
      expect(render(locale, `<p><span id="label">${escape(entry.en)}</span></p>`), entry.en).toBe(general);
    }
  });
});
