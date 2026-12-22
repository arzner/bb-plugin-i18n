// @vitest-environment jsdom
/**
 * The clipped-placeholder check of the live check (#336) against the
 * plugin itself: measuring bb's English layout must leave every node of the
 * page, and what the translator knows of them, as it was.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, patternsFor } from "../src/engine.ts";
import { Translator } from "../src/translator.ts";
import { PLACEHOLDER_FIELDS, inEnglishLayout, recordOriginals, translationMatcher } from "./livecheck-screens.mjs";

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

describe("inEnglishLayout (#336)", () => {
  it("measures a twin in a copy of the field's root with bb's English and leaves the page and the plugin as they were", async () => {
    const { texts, placeholders } = start("es");
    await settle();
    const before = page();
    expect(before).toMatchObject({ all: "Todo", save: "Guardar", key: "Clave" });
    const stats = translator.stats();
    expect(stats.textNodes).toBeGreaterThanOrEqual(3);
    expect(stats.attributes).toBeGreaterThanOrEqual(2);

    const seen = [];
    const results = inEnglishLayout([byId("key")], {
      textOriginal: (node) => {
        const record = texts.get(node);
        return record && record.written === node.data ? record.original : undefined;
      },
      placeholderOriginal: (field) => {
        const record = placeholders.get(field);
        return record && record.written === field.getAttribute("placeholder") ? record.original : undefined;
      },
      measure: (twin) => {
        // While it is measured: the copy of the root (<main>) with bb's
        // English in a second body, in a box first in <html>; the page as
        // it was, its body still the last child of <html> and its only body.
        const copy = twin.closest("body > *");
        const second = copy.parentElement;
        seen.push({
          copy: copy.querySelector("#row").textContent,
          placeholder: twin.getAttribute("placeholder"),
          body: second !== document.body && second.localName === "body" && second.parentElement === document.documentElement.firstElementChild,
          box: second.parentElement.getAttribute("style").startsWith("display:block !important;position:absolute !important;"),
          pageBody: document.body.matches(":last-child") && document.body.matches(":only-of-type"),
          bodies: document.documentElement.querySelectorAll(":scope > body").length,
          page: byId("row").textContent,
          twin: twin !== byId("key") && twin.ownerDocument === document,
        });
        return "measured";
      },
      fields: PLACEHOLDER_FIELDS,
    });
    expect(seen).toEqual([
      { copy: "AllSaveCancel", placeholder: "API key", body: true, box: true, pageBody: true, bodies: 1, page: "TodoGuardarCancelar", twin: true },
    ]);
    expect(document.documentElement.firstElementChild).toBe(document.head);
    expect(results).toEqual(new Map([[byId("key"), "measured"]]));

    await settle();
    // Nothing of the page changed, and the plugin still knows its
    // translations: "Todo" is no English for it ("Pendiente").
    expect(page()).toEqual(before);
    expect(document.documentElement.querySelectorAll(":scope > body")).toHaveLength(1);
    expect(document.body.children).toHaveLength(1);
    expect(translator.stats()).toEqual(stats);
    expect(placeholders.get(byId("key"))).toEqual({ original: "API key", written: "Clave" });
    // The plugin still takes bb's writes as before.
    byId("save").firstChild.data = "Cancel";
    await settle();
    expect(byId("save").textContent).toBe("Cancelar");
  });

  /** What `measure` sees of each twin: its copy's root, the root's id and style, and the second body's attributes. */
  const copies = (ids, options = {}) => {
    const seen = [];
    const results = inEnglishLayout(
      ids.map((id) => byId(id)),
      {
        textOriginal: () => undefined,
        placeholderOriginal: () => undefined,
        measure: (twin) => {
          const copy = twin.closest("body > *");
          const body = copy.parentElement;
          seen.push({
            copy,
            root: copy.id,
            style: copy.getAttribute("style"),
            body: Object.fromEntries(body.getAttributeNames().map((name) => [name, body.getAttribute(name)])),
          });
          return twin.id;
        },
        fields: PLACEHOLDER_FIELDS,
        ...options,
      },
    );
    return { seen, measured: [...results.keys()].map(({ id }) => id) };
  };

  it("copies a field's root once for all of its fields, a field right in the body too, into a body like the page's", () => {
    document.body.innerHTML =
      `<div id="app"><div style="display: flex"><div><input id="a" placeholder="x"></div><button>Speichern</button></div>` +
      `<input id="b" placeholder="y"></div><div id="portal" style="position: fixed; left: 4px"><input id="c" placeholder="z"></div>` +
      `<input id="loose" placeholder="w">`;
    document.body.setAttribute("class", "dark antialiased");
    document.body.setAttribute("onload", "window.loaded = true");
    try {
      const { seen, measured } = copies(["a", "b", "c", "loose"]);
      expect(measured).toEqual(["a", "b", "c", "loose"]);
      expect(seen.map(({ root }) => root)).toEqual(["app", "app", "portal", "loose"]);
      // One copy for both fields of a root, none of them the page's.
      expect(seen[0].copy).toBe(seen[1].copy);
      expect(seen.every(({ copy }) => copy !== byId(copy.id))).toBe(true);
      expect(new Set(seen.map(({ copy }) => copy)).size).toBe(3);
      // The body's attributes and width, but no event handler; the roots as they are.
      expect(Object.keys(seen[0].body)).toEqual(["class", "style"]);
      expect(seen[0].body.class).toBe("dark antialiased");
      expect(seen[0].body.style).toMatch(/^width:\d+(\.\d+)?px !important;min-width:0 !important;max-width:none !important;.*box-sizing:border-box !important$/);
      expect(seen.map(({ style }) => style)).toEqual([null, null, "position: fixed; left: 4px", null]);
      expect(document.documentElement.querySelectorAll(":scope > body")).toHaveLength(1);
      expect(document.body.children).toHaveLength(3);
    } finally {
      document.body.removeAttribute("class");
      document.body.removeAttribute("onload");
    }
    // A body that lays its children out side by side: the root keeps its width.
    document.body.innerHTML = `<aside>Seite</aside><main id="main"><input id="field" placeholder="x"></main>`;
    document.body.style.display = "flex";
    try {
      expect(copies(["field"]).seen[0].style).toMatch(/^width:\d+(\.\d+)?px !important;min-width:0 !important;.*flex:none !important$/);
    } finally {
      document.body.removeAttribute("style");
    }
    expect(inEnglishLayout([], { textOriginal: () => undefined, placeholderOriginal: () => undefined, measure: () => null, fields: PLACEHOLDER_FIELDS }).size).toBe(0);
  });

  it("is the function the page gets, without this module", () => {
    document.body.innerHTML = `<main><div><input id="field" placeholder="Clave"><button id="button">Guardar</button></div></main>`;
    // In the page's global scope, as `pageScript` inlines it.
    const inPage = (0, eval)(`(${inEnglishLayout})`);
    const seen = [];
    inPage([byId("field")], {
      textOriginal: (node) => (node === byId("button").firstChild ? "Save" : undefined),
      placeholderOriginal: (field) => (field === byId("field") ? "API key" : undefined),
      measure: (twin) => seen.push([twin.getAttribute("placeholder"), twin.nextElementSibling.textContent]),
      fields: PLACEHOLDER_FIELDS,
    });
    expect(seen).toEqual([["API key", "Save"]]);
  });

  it("gives bb's English to every translated text and placeholder of the copy, also the fields that fit", () => {
    document.body.innerHTML = `<main><div id="row"><input id="a"><input id="b"><span id="label">Speichern</span></div></main>`;
    byId("a").setAttribute("placeholder", "API-Schlüssel");
    byId("b").setAttribute("placeholder", "API-Schlüssel");
    const englishOf = new Map([
      [byId("a"), "API key"],
      [byId("b"), "API key"],
      [byId("label").firstChild, "Save"],
    ]);
    const copied = [];
    inEnglishLayout([byId("a")], {
      textOriginal: (node) => englishOf.get(node),
      placeholderOriginal: (field) => englishOf.get(field),
      measure: (twin) => {
        const row = twin.parentElement;
        copied.push(...[...row.querySelectorAll("input")].map((field) => field.getAttribute("placeholder")), row.textContent);
      },
      fields: PLACEHOLDER_FIELDS,
    });
    expect(copied).toEqual(["API key", "API key", "Save"]);
    expect([byId("a"), byId("b")].map((field) => field.getAttribute("placeholder"))).toEqual(["API-Schlüssel", "API-Schlüssel"]);
    expect(byId("label").textContent).toBe("Speichern");
  });

  it("keeps the page's state out of the copy, loads nothing in it, and takes it away when measuring throws", () => {
    document.body.innerHTML =
      `<main id="main"><section style="display: flex"><form id="form"><input type="radio" name="choice" value="a">` +
      `<input id="b" type="radio" name="choice" value="b" checked><input type="checkbox" id="check" checked>` +
      `<input id="typed" value=""><input id="submit" type="submit"><textarea id="text"></textarea>` +
      `<select id="select"><option>a</option><option>bbbbbbbbbbbbbbbb</option></select>` +
      `<select id="none"><option>a</option><option>b</option></select>` +
      `<select id="multiple" multiple><option>a</option><option>b</option><option>c</option></select>` +
      `<input id="field" placeholder="x" autofocus></form><button>Speichern</button></section>` +
      `<img id="image" src="https://example.invalid/a.png" style="width: 20px"><iframe src="https://example.invalid/"></iframe>` +
      `<video src="https://example.invalid/a.mp4"></video><audio controls src="https://example.invalid/a.ogg"></audio>` +
      `<object data="https://example.invalid/a.pdf"></object><embed src="https://example.invalid/a.swf">` +
      `<input type="image" src="https://example.invalid/b.png"><link rel="stylesheet" href="https://example.invalid/a.css">` +
      `<style id="import">@import url("https://example.invalid/b.css");</style><style id="plain">.x { color: red }</style>` +
      `<script id="script" type="text/plain">window.ran = true</script>` +
      `<svg><use id="external" href="https://example.invalid/i.svg#a"></use><use id="local" href="#a"></use></svg>` +
      `<meta id="refresh" http-equiv="refresh" content="0"><base id="base" href="https://example.invalid/">` +
      `<details id="details" open ontoggle="window.toggled = true"><summary>s</summary></details>` +
      `<input id="outside" form="elsewhere" onfocus="window.focused = true"></main><form id="elsewhere"></form>`;
    const form = byId("form");
    // A form's named fields cover its DOM members in a browser
    // ([LegacyOverrideBuiltIns]); jsdom does not, so they are put on it
    // (not those jsdom's own selector matching reads).
    for (const name of ["remove", "after", "cloneNode", "setAttribute", "removeAttribute", "parentElement", "children", "contains", "shadowRoot", "replaceWith", "style", "offsetWidth", "getBoundingClientRect", "nodeType", "firstChild", "nextSibling", "attributes", "prefix", "namespaceURI"]) {
      const named = document.createElement("input");
      named.name = name;
      form.append(named);
      Object.defineProperty(form, name, { value: named, configurable: true });
    }
    byId("typed").value = "typed";
    byId("text").value = "written";
    byId("select").selectedIndex = 1;
    byId("none").selectedIndex = -1;
    byId("multiple").options[0].selected = true;
    byId("multiple").options[2].selected = true;
    byId("check").checked = false;
    const state = () => ({
      choice: new FormData(form).get("choice"),
      b: byId("b").checked,
      check: byId("check").checked,
      typed: byId("typed").value,
      text: byId("text").value,
      selects: ["select", "none"].map((id) => byId(id).selectedIndex),
      multiple: [...byId("multiple").options].map((option) => option.selected),
      html: document.body.innerHTML,
    });
    const before = state();
    expect(before).toMatchObject({ choice: "b", b: true, check: false, typed: "typed", text: "written", selects: [1, -1], multiple: [true, false, true] });
    const seen = [];
    const options = {
      textOriginal: () => undefined,
      placeholderOriginal: () => undefined,
      measure: (twin) => {
        const copy = twin.closest("body > *");
        const radios = [...copy.querySelectorAll('input[type="radio"]')];
        seen.push({
          page: state(),
          names: radios.map((radio) => radio.name),
          checked: radios.map((radio) => radio.checked),
          check: copy.querySelector("#check").checked,
          typed: copy.querySelector("#typed").value,
          submit: copy.querySelector("#submit").hasAttribute("value"),
          text: copy.querySelector("#text").value,
          selects: ["#select", "#none"].map((id) => copy.querySelector(id).selectedIndex),
          multiple: [...copy.querySelector("#multiple").options].map((option) => option.selected),
          autofocus: twin.hasAttribute("autofocus"),
          loading: copy.querySelectorAll("img, iframe, video, audio, object, embed, input[type=image], link[href]").length,
          stands: [...copy.querySelectorAll(":scope > span")].map((span) => span.style.width),
          styles: ["#import", "#plain"].map((id) => copy.querySelector(id).textContent),
          scripts: copy.querySelectorAll("script").length,
          templates: copy.querySelectorAll("template").length,
          uses: ["#external", "#local"].map((id) => copy.querySelector(id).getAttribute("href")),
          meta: copy.querySelector("#refresh").hasAttribute("http-equiv"),
          base: copy.querySelector("#base").hasAttribute("href"),
          handlers: ["#details", "#outside"].map((id) => copy.querySelector(id).getAttributeNames().filter((name) => name.startsWith("on"))),
          form: copy.querySelector("#outside").hasAttribute("form"),
        });
        return true;
      },
      fields: PLACEHOLDER_FIELDS,
    };
    expect([...inEnglishLayout([byId("field")], options).keys()].map(({ id }) => id)).toEqual(["field"]);
    expect(seen[0]).toMatchObject({
      checked: [false, true],
      check: false,
      typed: "typed",
      submit: false,
      text: "written",
      selects: [1, -1],
      multiple: [true, false, true],
      autofocus: false,
      loading: 0,
      // The page's own styles apply to the copy as they are.
      styles: ["", ""],
      scripts: 0,
      templates: 1,
      uses: [null, "#a"],
      meta: false,
      base: false,
      handlers: [[], []],
      form: false,
    });
    expect(seen[0].page).toEqual({ ...before, html: expect.any(String) });
    expect(seen[0].names).toHaveLength(2);
    expect(new Set(seen[0].names).size).toBe(1);
    expect(seen[0].names[0]).toMatch(/^choice \w+$/);
    expect(seen[0].stands).toHaveLength(7);
    expect(state()).toEqual(before);
    // The copy is gone when the measuring throws.
    expect(() =>
      inEnglishLayout([byId("field")], {
        ...options,
        measure: () => {
          throw new Error("measuring");
        },
      }),
    ).toThrow("measuring");
    expect(state()).toEqual(before);
  });

  it("copies no custom element, built-in it customizes or shadow root, and runs none of their code", () => {
    let made = 0;
    class Widget extends HTMLElement {
      constructor() {
        super();
        made += 1;
      }
    }
    customElements.define("i18n-widget", Widget);
    customElements.define("i18n-root", class extends Widget {});
    customElements.define(
      "i18n-button",
      class extends HTMLButtonElement {
        constructor() {
          super();
          made += 1;
        }
      },
      { extends: "button" },
    );
    document.body.innerHTML =
      `<main id="main"><i18n-widget id="widget"></i18n-widget><button is="i18n-button" id="custom">Save</button>` +
      `<div id="host"></div><input id="field" placeholder="x"><i18n-widget><input id="inside" placeholder="y"></i18n-widget></main>` +
      `<i18n-root id="root"><input id="rooted" placeholder="z"></i18n-root>`;
    byId("host").attachShadow({ mode: "open" }).innerHTML = "<b>shadow</b>";
    // A customized built-in made by script has no `is` attribute.
    const scripted = document.createElement("button", { is: "i18n-button" });
    expect(scripted.hasAttribute("is")).toBe(false);
    byId("main").append(scripted);
    const made0 = made;
    expect(made0).toBe(5);
    const kinds = [];
    const { measured } = copies(["field", "inside", "rooted"], {
      measure: (twin) => {
        const copy = twin.closest("body > *");
        kinds.push([...copy.children].map((child) => child.localName));
        return twin.id;
      },
    });
    // Only the field outside them; they are empty boxes in its copy.
    expect(measured).toEqual(["field"]);
    expect(kinds).toEqual([["span", "span", "span", "input", "span", "span"]]);
    expect(made).toBe(made0);
  });

  it("reads nothing of an element whose name is defined but whose upgrade failed, and copies none", () => {
    // An upgrade that failed before `super()` leaves the element plain; its
    // copy would upgrade when inserted.
    let made = 0;
    let failed = false;
    customElements.define(
      "i18n-failing",
      class extends HTMLElement {
        constructor() {
          if (!failed) {
            failed = true;
            throw new Error("not yet");
          }
          super();
          made += 1;
        }
      },
    );
    const errors = [];
    const onError = (event) => {
      errors.push(event.error?.message);
      event.preventDefault();
    };
    window.addEventListener("error", onError);
    try {
      document.body.innerHTML = `<main><i18n-failing id="failing"></i18n-failing><input id="field" placeholder="x"></main>`;
    } finally {
      window.removeEventListener("error", onError);
    }
    expect(Object.getPrototypeOf(byId("failing"))).toBe(HTMLElement.prototype);
    const kinds = [];
    const { measured } = copies(["field"], {
      measure: (twin) => {
        kinds.push([...twin.closest("body > *").children].map((child) => child.localName));
        return twin.id;
      },
    });
    expect(measured).toEqual(["field"]);
    expect(kinds).toEqual([["span", "input"]]);
    expect(made).toBe(0);
  });

  it("gives the copy's form no id, so the page's fields with `form` keep their form, and copies no SVG style's text", () => {
    document.body.innerHTML =
      `<main><form id="settings"><input id="field" placeholder="x"></form>` +
      `<svg><style id="svg-style">@import url("https://example.invalid/s.css"); rect { fill: red }</style></svg></main>` +
      `<input id="outside" form="settings" required>`;
    const form = byId("settings");
    expect(byId("outside").form).toBe(form);
    const seen = [];
    copies(["field"], {
      measure: (twin) => {
        const copy = twin.closest("body > *");
        seen.push({
          owner: byId("outside").form === form,
          elements: form.elements.length,
          id: copy.querySelector("form").hasAttribute("id"),
          style: copy.querySelector("svg style").textContent,
        });
        return twin.id;
      },
    });
    expect(seen).toEqual([{ owner: true, elements: 2, id: false, style: "" }]);
  });

  it("puts an empty box for a select's <selectedcontent>: picking an option in the copy clones nothing", () => {
    document.body.innerHTML = `<main id="main"><select id="select"><option>a</option><option><i>b</i></option></select><input id="field" placeholder="x"></main>`;
    // The HTML parser of jsdom keeps no <button> in a <select>: made by script.
    const button = document.createElement("button");
    const content = document.createElement("selectedcontent");
    content.append(Object.assign(document.createElement("i"), { textContent: "b" }));
    button.append(content);
    byId("select").prepend(button);
    byId("select").selectedIndex = 1;
    const seen = [];
    copies(["field"], {
      measure: (twin) => {
        const select = twin.closest("body > *").querySelector("select");
        seen.push({ content: select.querySelectorAll("selectedcontent").length, button: select.firstElementChild.innerHTML, index: select.selectedIndex });
        return twin.id;
      },
    });
    expect(seen).toEqual([{ content: 0, button: expect.stringMatching(/^<span style=".*"><\/span>$/), index: 1 }]);
  });

  it("measures no SVG or MathML element as a field and keeps a name no namespace allows", () => {
    // An <input> in an <svg> is an SVG element; `xml:widget` the HTML parser
    // makes, createElementNS throws on it.
    document.body.innerHTML =
      `<main><svg><input id="svg" placeholder="x"></input><textArea placeholder="y"></textArea></svg>` +
      `<math><input id="math" placeholder="z"></input></math><xml:widget id="widget">w</xml:widget>` +
      `<input id="field" placeholder="x"></main>`;
    expect(byId("svg").namespaceURI).toBe("http://www.w3.org/2000/svg");
    expect(byId("widget").localName).toBe("xml:widget");
    const kinds = [];
    const { measured } = copies(["field", "svg", "math"], {
      measure: (twin) => {
        kinds.push([...twin.closest("body > *").children].map((child) => child.localName));
        return twin.id;
      },
    });
    // The SVG and MathML ones have twins but nothing HTML of them is read.
    expect(measured).toEqual(["field"]);
    expect(kinds).toEqual([["svg", "math", "xml:widget", "input"]]);
  });

  it("makes no twin in a body with code of its own", () => {
    document.body.innerHTML = `<main><input id="field" placeholder="x"></main>`;
    const prototype = Object.getPrototypeOf(document.body);
    Object.setPrototypeOf(document.body, class extends HTMLBodyElement {}.prototype);
    try {
      expect(copies(["field"]).measured).toEqual([]);
    } finally {
      Object.setPrototypeOf(document.body, prototype);
    }
    expect(copies(["field"]).measured).toEqual(["field"]);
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
