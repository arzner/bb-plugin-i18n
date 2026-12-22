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

  /**
   * The id of the block `englishLayoutBoxes` copies for each of `ids`, with
   * the texts of `translated` (id → English) as the plugin's translations.
   */
  const copied = (ids, translated = {}) => {
    const englishOf = new Map(Object.entries(translated).map(([id, english]) => [byId(id).firstChild, english]));
    const blocks = [];
    const boxes = englishLayoutBoxes(
      ids.map((id) => byId(id)),
      {
        textOriginal: (node) => englishOf.get(node),
        placeholderOriginal: () => undefined,
        boxOf: (twin) => {
          // The copy follows the block it stands in for, which is hidden.
          let copy = twin;
          while (copy.previousElementSibling?.style.display !== "none") copy = copy.parentElement;
          blocks.push(copy.previousElementSibling.id);
          return { width: 1, height: 1, placeholderHeight: null };
        },
        fields: PLACEHOLDER_FIELDS,
      },
    );
    return { blocks, measured: [...boxes.keys()].map(({ id }) => id) };
  };

  it("copies the field's parent where nothing beside it is translated", () => {
    document.body.innerHTML =
      `<main><div id="flex" style="display: flex"><div id="wrapper" style="flex: 1"><div id="inner">` +
      `<input id="field" placeholder="x"></div></div><button id="button">Save</button></div></main>`;
    expect(copied(["field"])).toEqual({ blocks: ["inner"], measured: ["field"] });
  });

  it("grows the block to a flex row whose translated button takes the room of a flex item above the field", () => {
    // bb's English "Save" beside the field's wrapper, translated "Speichern":
    // the wrapper is as wide as the row leaves it, so the row is copied.
    document.body.innerHTML =
      `<main><div id="flex" style="display: flex"><div id="wrapper" style="flex: 1"><div id="inner">` +
      `<input id="field" placeholder="x"></div></div><button id="button">Speichern</button></div></main>`;
    expect(copied(["field"], { button: "Save" })).toEqual({ blocks: ["flex"], measured: ["field"] });
    // Through a grid, a box without one of its own and a table cell as well.
    document.body.innerHTML =
      `<main><div id="grid" style="display: grid"><div id="cell"><div id="inner"><input id="field" placeholder="x"></div></div>` +
      `<span id="button">Speichern</span></div></main>`;
    expect(copied(["field"], { button: "Save" }).blocks).toEqual(["grid"]);
    // A box without one of its own: its children are the flex row's items.
    document.body.innerHTML =
      `<main><div id="row" style="display: flex"><div id="contents" style="display: contents"><div id="cell">` +
      `<div id="inner"><input id="field" placeholder="x"></div></div></div><span id="button">Speichern</span></div></main>`;
    expect(copied(["field"], { button: "Save" }).blocks).toEqual(["row"]);
    document.body.innerHTML =
      `<main><div id="row" style="display: flex"><div id="contents" style="display: contents"><div id="cell">` +
      `<div id="inner"><input id="field" placeholder="x"></div></div><span id="button">Speichern</span></div></div></main>`;
    expect(copied(["field"], { button: "Save" }).blocks).toEqual(["contents"]);
    // A table's columns are as wide as all of its rows need.
    const table = (head) =>
      `<main><table id="table">${head}<tbody id="body"><tr id="row"><td id="cell"><div id="inner"><input id="field" placeholder="x"></div></td>` +
      `<td id="button">Speichern</td></tr></tbody></table></main>`;
    document.body.innerHTML = table("");
    expect(copied(["field"], { button: "Save" }).blocks).toEqual(["row"]);
    document.body.innerHTML = table(`<thead><tr><th id="head">Schlüssel</th><th>x</th></tr></thead>`);
    expect(copied(["field"], { button: "Save", head: "Key" }).blocks).toEqual(["table"]);
  });

  it("grows the block to a box sized by what is in it, and never to the body", () => {
    document.body.innerHTML =
      `<main><div id="pop" style="position: absolute"><span id="title">Speichern</span><div id="inner">` +
      `<input id="field" placeholder="x"></div></div></main>`;
    expect(copied(["field"], { title: "Save" }).blocks).toEqual(["pop"]);
    // A field right in the body, or one whose block would have to be the
    // body (a flex body with a translated side), has no copy.
    document.body.innerHTML = `<input id="loose" placeholder="y">`;
    expect(copied(["loose"])).toEqual({ blocks: [], measured: [] });
    document.body.innerHTML = `<div id="side">Speichern</div><div id="pane"><input id="field" placeholder="x"></div>`;
    document.body.style.display = "flex";
    try {
      expect(copied(["field"], { side: "Save" })).toEqual({ blocks: [], measured: [] });
      expect(copied(["field"])).toEqual({ blocks: ["pane"], measured: ["field"] });
    } finally {
      document.body.removeAttribute("style");
    }
    expect(englishLayoutBoxes([], { textOriginal: () => undefined, placeholderOriginal: () => undefined, boxOf: () => null, fields: PLACEHOLDER_FIELDS }).size).toBe(0);
  });

  it("keeps the page's state out of the copy and puts it back, even on a form whose fields cover its methods", () => {
    document.body.innerHTML =
      `<main><form id="form"><input type="radio" name="choice" value="a"><input id="b" type="radio" name="choice" value="b" checked>` +
      `<input type="checkbox" id="check" checked><input id="typed" value=""><textarea id="text"></textarea>` +
      `<select id="select"><option>a</option><option>bbbbbbbbbbbbbbbb</option></select>` +
      `<iframe id="frame" src="about:blank" style="width: 120px"></iframe><video id="video"></video>` +
      `<input id="field" placeholder="x" autofocus></form><form id="styled" style="color: red"><input id="other" placeholder="y"></form></main>`;
    const form = byId("form");
    // A form's named fields cover its DOM methods in a browser
    // ([LegacyOverrideBuiltIns]); jsdom does not, so they are put on it
    // (not those jsdom's own computed style reads: `getAttribute`, `matches`).
    for (const name of ["remove", "after", "cloneNode", "setAttribute", "removeAttribute", "parentElement", "children", "style"]) {
      const named = document.createElement("input");
      named.name = name;
      form.append(named);
      Object.defineProperty(form, name, { value: named, configurable: true });
    }
    byId("typed").value = "typed";
    byId("text").value = "written";
    byId("select").selectedIndex = 1;
    byId("check").checked = false;
    const state = () => ({
      choice: new FormData(form).get("choice"),
      b: byId("b").checked,
      check: byId("check").checked,
      typed: byId("typed").value,
      text: byId("text").value,
      select: byId("select").selectedIndex,
      forms: document.querySelectorAll("form").length,
      styles: [form, byId("styled")].map((element) => Element.prototype.getAttribute.call(element, "style")),
    });
    const before = state();
    expect(before).toMatchObject({ choice: "b", b: true, check: false, typed: "typed", text: "written", select: 1, forms: 2, styles: [null, "color: red"] });
    const seen = [];
    const options = {
      textOriginal: () => undefined,
      placeholderOriginal: () => undefined,
      boxOf: (twin) => {
        const copy = twin.form ?? twin.parentElement;
        seen.push({
          page: state().choice,
          names: [...copy.querySelectorAll('input[type="radio"]')].map((radio) => radio.name),
          checked: [...copy.querySelectorAll('input[type="radio"]')].map((radio) => radio.checked),
          check: copy.querySelector("#check")?.checked,
          typed: copy.querySelector("#typed")?.value,
          text: copy.querySelector("#text")?.value,
          select: copy.querySelector("#select")?.selectedIndex,
          autofocus: twin.hasAttribute("autofocus"),
          embedded: copy.querySelectorAll("iframe, video").length,
          stands: [...copy.querySelectorAll("span")].map((span) => span.style.width),
        });
        return { width: 1, height: 1, placeholderHeight: null };
      },
      fields: PLACEHOLDER_FIELDS,
    };
    expect([...englishLayoutBoxes([byId("field"), byId("other")], options).keys()].map(({ id }) => id)).toEqual(["field", "other"]);
    expect(seen[0]).toMatchObject({
      page: "b",
      checked: [false, true],
      check: false,
      typed: "typed",
      text: "written",
      select: 1,
      autofocus: false,
      embedded: 0,
    });
    expect(seen[0].names.every((name) => name !== "choice")).toBe(true);
    expect(seen[0].stands).toHaveLength(2);
    expect(state()).toEqual(before);
    // The block is shown again and the copy gone when the measuring throws.
    expect(() => englishLayoutBoxes([byId("other")], { ...options, boxOf: () => { throw new Error("measuring"); } })).toThrow("measuring");
    expect(state()).toEqual(before);
  });

  it("leaves a block with an element of a custom element definition alone", () => {
    let made = 0;
    customElements.define(
      "i18n-widget",
      class extends HTMLElement {
        constructor() {
          super();
          made += 1;
        }
      },
    );
    document.body.innerHTML = `<main><div id="block"><i18n-widget></i18n-widget><input id="field" placeholder="x"></div></main>`;
    expect(made).toBe(1);
    expect(copied(["field"])).toEqual({ blocks: [], measured: [] });
    expect(made).toBe(1);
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
