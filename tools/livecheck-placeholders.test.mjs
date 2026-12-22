// @vitest-environment jsdom
/**
 * The clipped-placeholder check of the live check (#336) against the
 * plugin itself: measuring bb's English layout must leave every node of the
 * page, and what the translator knows of them, as it was.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, patternsFor } from "../src/engine.ts";
import { Translator } from "../src/translator.ts";
import { PLACEHOLDER_FIELDS, englishLayoutBoxes, recordOriginals, translationMatcher } from "./livecheck-screens.mjs";

let translator = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

/** bb 0.52 bb-harness `Cr` in its section, with a label "All" in the row ("Todo" in Spanish, itself an English key). */
const FORM =
  `<div role="list" aria-label="Model providers" data-bb-plugin="bb--harness"><form id="form" class="space-y-2 pt-2">` +
  `<div id="row" class="flex max-w-md items-center gap-2"><span id="all">All</span>` +
  `<input id="key" type="password" autocomplete="off" placeholder="API key" aria-label="Anthropic API key" value="">` +
  `<button id="save" type="submit">Save</button><button type="button">Cancel</button></div>` +
  `<p>The key is kept sealed on this bb server and is not shown again.</p></form></div>`;

function start(locale) {
  document.body.innerHTML = `<main>${FORM}</main>`;
  const dictionary = dictionaryFor(locale);
  const isTranslation = translationMatcher({
    entries: [...Object.entries(dictionary), ...(contextFor(locale)?.entriesFor("API key") ?? []).map(({ en, text }) => [en, text])],
    punctuation: "^(.*?)([.:!?…])$",
    templatePairs: [],
  });
  // As in the page: the check's records come before the plugin.
  const texts = recordOriginals(isTranslation);
  const placeholders = recordOriginals(isTranslation, "placeholder");
  translator = new Translator({
    dictionary,
    templates: patternsFor(locale),
    context: contextFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  return { texts, placeholders };
}

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator.flush();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const byId = (id) => document.getElementById(id);
const page = () => ({
  html: document.body.innerHTML,
  all: byId("all").textContent,
  save: byId("save").textContent,
  key: byId("key").getAttribute("placeholder"),
});

describe("englishLayoutBoxes (#336)", () => {
  it("lays out a copy of the field's block with bb's English and leaves the page and the plugin as they were", async () => {
    const { texts, placeholders } = start("es");
    await settle();
    const before = page();
    expect(before).toMatchObject({ all: "Todo", save: "Guardar", key: "Clave" });
    const stats = translator.stats();
    expect(stats.textNodes).toBeGreaterThanOrEqual(3);
    expect(stats.attributes).toBeGreaterThanOrEqual(2);

    const seen = [];
    const boxes = englishLayoutBoxes([byId("key")], {
      textOriginal: (node) => {
        const record = texts.get(node);
        return record && record.written === node.data ? record.original : undefined;
      },
      placeholderOriginal: (field) => {
        const record = placeholders.get(field);
        return record && record.written === field.getAttribute("placeholder") ? record.original : undefined;
      },
      boxOf: (twin) => {
        // While it is measured: the copy has bb's English in the block's
        // place, and the block is hidden.
        seen.push({
          copy: twin.parentElement.textContent,
          placeholder: twin.getAttribute("placeholder"),
          next: twin.parentElement.previousElementSibling?.id,
          hidden: byId("row").style.display,
          id: twin.parentElement.id,
        });
        return { width: 110, height: 20, placeholderHeight: null };
      },
      fields: PLACEHOLDER_FIELDS,
    });
    expect(seen).toEqual([{ copy: "AllSaveCancel", placeholder: "API key", next: "row", hidden: "none", id: "row" }]);
    expect(boxes.get(byId("key"))).toEqual({ width: 110, height: 20, placeholderHeight: null });

    await settle();
    // Nothing of the page changed, and the plugin still knows its
    // translations: "Todo" is no English for it ("Pendiente").
    expect(page()).toEqual(before);
    expect(byId("row").getAttribute("style")).toBeNull();
    expect(translator.stats()).toEqual(stats);
    expect(placeholders.get(byId("key"))).toEqual({ original: "API key", written: "Clave" });
    // The plugin still takes bb's writes as before.
    byId("save").firstChild.data = "Cancel";
    await settle();
    expect(byId("save").textContent).toBe("Cancelar");
  });

  it("measures the block whose width does not come from its content, and never the body", () => {
    document.body.innerHTML =
      `<section id="outer"><div id="flex" style="display: flex"><span id="inline" style="display: inline-flex">` +
      `<input id="nested" placeholder="x"></span><button>Save</button></div></section><input id="loose" placeholder="y">`;
    const blocks = [];
    const options = {
      textOriginal: () => undefined,
      placeholderOriginal: () => undefined,
      boxOf: (twin) => {
        blocks.push(twin.closest("#flex, #outer, body > *")?.id ?? twin.parentElement.localName);
        return { width: 1, height: 1, placeholderHeight: null };
      },
      fields: PLACEHOLDER_FIELDS,
    };
    // The span is an inline box and a flex item; its flex row is a block of
    // its own in the section.
    const boxes = englishLayoutBoxes([byId("nested"), byId("loose")], options);
    expect(blocks).toEqual(["flex"]);
    expect([...boxes.keys()].map(({ id }) => id)).toEqual(["nested"]);
    expect(englishLayoutBoxes([], options).size).toBe(0);
    expect(document.querySelectorAll("#flex")).toHaveLength(1);
  });

  it("gives bb's English to every translated placeholder of the copy, also the fields that fit", async () => {
    document.body.innerHTML = `<main><div id="row"><input id="a" placeholder="API key"><input id="b" placeholder="API key"></div></main>`;
    const englishOf = new Map([
      [byId("a"), "API key"],
      [byId("b"), "API key"],
    ]);
    byId("a").setAttribute("placeholder", "API-Schlüssel");
    byId("b").setAttribute("placeholder", "API-Schlüssel");
    const copied = [];
    englishLayoutBoxes([byId("a")], {
      textOriginal: () => undefined,
      placeholderOriginal: (field) => englishOf.get(field),
      boxOf: (twin) => {
        copied.push(...[...twin.parentElement.children].map((field) => field.getAttribute("placeholder")));
        return { width: 1, height: 1, placeholderHeight: null };
      },
      fields: PLACEHOLDER_FIELDS,
    });
    expect(copied).toEqual(["API key", "API key"]);
    expect([byId("a"), byId("b")].map((field) => field.getAttribute("placeholder"))).toEqual(["API-Schlüssel", "API-Schlüssel"]);
  });
});

describe("recordOriginals of a placeholder whose context changes (#336)", () => {
  it("keeps the English when the plugin writes another translation of it", async () => {
    document.body.innerHTML = `<main><input id="key" placeholder="API key"></main>`;
    const isTranslation = (before, after) => before === "API key" && ["Clave", "Clave de API"].includes(after);
    const placeholders = recordOriginals(isTranslation, "placeholder");
    const field = byId("key");
    field.setAttribute("placeholder", "Clave");
    await new Promise((resolve) => setTimeout(resolve, 0));
    // Moved out of the form: the general entry.
    field.setAttribute("placeholder", "Clave de API");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(placeholders.get(field)).toEqual({ original: "API key", written: "Clave de API" });
    // bb writes something else: the record ends.
    field.setAttribute("placeholder", "Secret");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(placeholders.get(field)).toBeUndefined();
  });
});
