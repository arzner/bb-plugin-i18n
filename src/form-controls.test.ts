// @vitest-environment jsdom
/**
 * A form's controls named like its members hide them (#414): in a browser
 * `<form><input name="matches"></form>` makes `form.matches` the input, also
 * past the prototypes' members (HTMLFormElement's named properties are
 * [LegacyOverrideBuiltIns]). The translator reads every node it walks or
 * climbs by as the prototypes have it (src/dom.ts): such a form neither
 * stops a walk nor turns a climb into a cycle, and what it holds is read as
 * in a form whose controls hide nothing.
 *
 * jsdom has no named properties on forms: an own getter for each member,
 * that returns a control of the form, stands in. Not for the members
 * jsdom's selector engine (nwsapi) reads from the element itself
 * (`NWSAPI_READS`): with those hidden, jsdom's own `matches` misreads the
 * page, and with `parentElement` it climbs in a cycle itself. Chrome's test
 * covers every member (form-controls-chrome.test.ts).
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import * as dom from "./dom.js";
import { contextFor, dictionaryFor, patternsFor, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** What nwsapi reads from an element (jsdom 26): hidden, jsdom's own selectors misread the page. */
const NWSAPI_READS = new Set([
  "getAttribute",
  "hasAttribute",
  "getElementsByTagName",
  "getElementsByClassName",
  "localName",
  "previousElementSibling",
  "ownerDocument",
  "parentElement",
  "querySelectorAll",
]);

/** The members of an HTML form's prototypes but `constructor`. */
function formMembers(): string[] {
  const names = new Set<string>();
  for (let prototype: object | null = HTMLFormElement.prototype; prototype !== null; prototype = Object.getPrototypeOf(prototype)) {
    for (const name of Object.getOwnPropertyNames(prototype)) names.add(name);
  }
  names.delete("constructor");
  return [...names];
}

/**
 * A hidden control of `form` named after each of `names`, which hides that
 * member of the form as a browser's named properties do (an own getter of
 * the form that returns it), or, without `hiding`, named with a prefix:
 * the same controls, hiding nothing.
 */
function hide(form: Element, names: readonly string[], hiding = true): void {
  for (const name of names) {
    const control = document.createElement("input");
    control.type = "hidden";
    control.name = hiding ? name : `field-${name}`;
    Node.prototype.appendChild.call(form, control);
    if (hiding) Object.defineProperty(form, name, { configurable: true, get: () => control });
  }
}

/** Every member jsdom lets a form's control hide. */
const HIDDEN = formMembers().filter((name) => !NWSAPI_READS.has(name));

describe("dom.hidesMembers (#414)", () => {
  it("tells a form whose control hides a member from one whose controls hide none", () => {
    document.body.innerHTML = `<form id="hiding"><input name="email"></form><form id="plain"><input name="email"></form><div id="div"></div>`;
    const hiding = document.getElementById("hiding")!;
    const plain = document.getElementById("plain")!;
    hide(hiding, ["id"]);
    expect(dom.hidesMembers(hiding)).toBe(true);
    expect(dom.hidesMembers(plain)).toBe(false);
    // An element that is no HTML form has no named properties, also with an own property of that name.
    const div = document.getElementById("div")!;
    Object.defineProperty(div, "id", { configurable: true, get: () => div });
    expect(dom.hidesMembers(div)).toBe(false);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "form");
    Object.defineProperty(svg, "id", { configurable: true, get: () => svg });
    expect(dom.hidesMembers(svg)).toBe(false);
  });

  it("reads the names the form's controls and images give, not the form", () => {
    document.body.innerHTML = `<form id="form"><img id="image"><input id="field" name="email"></form><input id="outside" form="form">`;
    const form = document.getElementById("form")!;
    expect(dom.hidesMembers(form)).toBe(false);
    for (const [id, attribute, value] of [
      ["field", "name", "matches"],
      ["field", "id", "title"],
      ["image", "name", "children"],
      ["outside", "name", "reset"],
    ] as const) {
      const element = document.getElementById(id)!;
      const before = element.getAttribute(attribute);
      element.setAttribute(attribute, value);
      expect(dom.hidesMembers(form), `${id} ${attribute}="${value}"`).toBe(true);
      if (before === null) element.removeAttribute(attribute);
      else element.setAttribute(attribute, before);
    }
    expect(dom.hidesMembers(form)).toBe(false);
  });

  it("finds such a form on a node's page, also off the page, and none on a page without (`hidingFormOnPage`)", () => {
    document.body.innerHTML = `<main><section><form id="form"><p id="inside">a</p></form></section><p id="beside">b</p></main>`;
    const form = document.getElementById("form")!;
    const beside = document.getElementById("beside")!;
    expect(dom.hidingFormOnPage(beside)).toBe(false);
    hide(form, ["matches"]);
    for (const node of [form, beside, beside.firstChild!, document.getElementById("inside")!]) expect(dom.hidingFormOnPage(node)).toBe(true);
    const away = document.createElement("div");
    away.append(form);
    expect(dom.hidingFormOnPage(beside)).toBe(false);
    expect(dom.hidingFormOnPage(document.getElementById("inside") ?? away.querySelector("p")!)).toBe(true);
  });
});

describe.each(["de", "ru"] as const)("a form whose controls hide its members in %s (#414)", (locale) => {
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale))!;
  const label = "Settings";
  const other = "Archive";

  function make(): Translator {
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    return translator;
  }

  /** Lets the observer see the changes, then processes them. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
  }

  /** A page with forms around labels, names and places that keep bb's English; `hiding`: every form's controls hide its members. */
  const PAGE =
    `<main><form id="form"><p id="paragraph">${label}</p>${other}<button id="button" type="button" aria-label="${label}">${other}</button>` +
    `<input id="field" placeholder="${label}"><div class="bb-thread-title"><span id="name">${label}</span></div>` +
    `<label id="label">${label} <input type="checkbox"></label><div translate="no"><span id="kept">${label}</span></div>` +
    `<section><h2 id="heading">${label}</h2><ul><li id="item">${other}</li></ul></section></form>` +
    `<p id="after">${other}</p><div role="dialog"><form><h2 id="title">${label}</h2><button id="close">${other}</button></form></div></main>`;

  /** The page's texts and hints as the translator left them, without the stand-in controls. */
  function read(): string {
    const copy = document.body.cloneNode(true) as Element;
    for (const control of copy.querySelectorAll('input[type="hidden"]')) control.remove();
    return copy.innerHTML;
  }

  /** `PAGE` on start (or added after it: `added`), its forms' members hidden or not. */
  async function render(hiding: boolean, added: boolean): Promise<string> {
    const forms = () => [...document.querySelectorAll("form")];
    if (added) {
      document.body.innerHTML = "<main></main>";
      make().start();
      const holder = document.createElement("div");
      holder.innerHTML = PAGE;
      const main = holder.querySelector("main")!;
      for (const form of main.querySelectorAll("form")) hide(form, HIDDEN, hiding);
      document.querySelector("main")!.replaceWith(main);
      await settle();
    } else {
      document.body.innerHTML = PAGE;
      for (const form of forms()) hide(form, HIDDEN, hiding);
      make().start();
    }
    const page = read();
    translator!.stop();
    translator = null;
    document.body.innerHTML = "";
    return page;
  }

  it("reads the page as where the controls hide nothing, on start and as bb adds it", async () => {
    for (const added of [false, true]) {
      const plain = await render(false, added);
      expect(plain).toContain(`<p id="paragraph">${translated(label)}</p>`);
      expect(plain).toContain(`<span id="name">${label}</span>`);
      expect(plain).toContain(`<span id="kept">${label}</span>`);
      expect(await render(true, added), added ? "added" : "start").toBe(plain);
    }
  });

  it("goes on past such a form, and reads what bb changes in it", async () => {
    document.body.innerHTML = PAGE;
    for (const form of document.querySelectorAll("form")) hide(form, HIDDEN);
    make().start();
    const byId = (id: string) => document.getElementById(id)!;
    expect(byId("paragraph").textContent).toBe(translated(label));
    expect(byId("field").getAttribute("placeholder")).toBe(translated(label));
    expect(byId("button").getAttribute("aria-label")).toBe(translated(label));
    expect(byId("item").textContent).toBe(translated(other));
    expect(byId("after").textContent).toBe(translated(other));
    expect(byId("title").textContent).toBe(translated(label));
    // bb writes a text, a hint and a new element in the form.
    byId("item").textContent = label;
    byId("button").setAttribute("aria-label", other);
    const added = document.createElement("p");
    added.id = "added";
    added.textContent = other;
    Node.prototype.appendChild.call(byId("form"), added);
    await settle();
    expect(byId("item").textContent).toBe(translated(label));
    expect(byId("button").getAttribute("aria-label")).toBe(translated(other));
    expect(byId("added").textContent).toBe(translated(other));
  });

  it("reads the form's own hints by their words, whether or not its controls hide a member", async () => {
    document.body.innerHTML = `<main><form id="form" aria-label="${label}"><div><input id="field" name="email"></div><p id="text">${label}</p></form></main>`;
    const form = document.getElementById("form")!;
    hide(form, ["id"]);
    make().start();
    expect(dom.attribute(form, "aria-label")).toBe(translated(label));
    // bb writes the hint anew, and the control goes: the form hides nothing now.
    Element.prototype.setAttribute.call(form, "aria-label", other);
    await settle();
    expect(dom.attribute(form, "aria-label")).toBe(translated(other));
    form.querySelector('input[name="id"]')!.remove();
    delete (form as unknown as Record<string, unknown>).id;
    Element.prototype.setAttribute.call(form, "aria-label", label);
    await settle();
    expect(dom.attribute(form, "aria-label")).toBe(translated(label));
    expect(document.getElementById("text")!.textContent).toBe(translated(label));
    translator!.stop();
    expect(dom.attribute(form, "aria-label")).toBe(label);
  });

  it("reads bb's changes after one in such a form that code of bb's markup could not read", async () => {
    document.body.innerHTML = `<main><form id="form"><p id="removed">${label}</p><p id="kept">${label}</p></form><p id="after">${other}</p></main>`;
    const form = document.getElementById("form")!;
    hide(form, HIDDEN);
    make().start();
    document.getElementById("removed")!.remove();
    const added = document.createElement("p");
    added.id = "added";
    added.textContent = other;
    document.querySelector("main")!.append(added);
    document.getElementById("after")!.textContent = label;
    await settle();
    expect(document.getElementById("kept")!.textContent).toBe(translated(label));
    expect(document.getElementById("added")!.textContent).toBe(translated(other));
    expect(document.getElementById("after")!.textContent).toBe(translated(label));
  });

  it("ends a node's work where code of bb's markup is misled on a page with such a form, reports it and goes on; on another page an error stays one", () => {
    document.body.innerHTML = `<main><form id="form"><p id="inside">${label}</p></form><p id="outside">${other}</p><p id="last">${label}</p></main>`;
    hide(document.getElementById("form")!, ["matches"]);
    const proto = Translator.prototype as unknown as { usageNote: (element: Element | null) => boolean };
    const usageNote = proto.usageNote;
    // A read of bb's markup that takes the form's control for its member.
    vi.spyOn(proto, "usageNote").mockImplementation(function (this: unknown, element: Element | null) {
      if (element !== null && element.id === "inside") (element.parentElement as unknown as { matches: () => boolean }).matches();
      return usageNote.call(this, element);
    });
    const reported: unknown[] = [];
    // jsdom has no reportError: the translator's fallback throws in a timer.
    vi.stubGlobal("reportError", (error: unknown) => reported.push(error));
    make().start();
    expect(reported).toEqual([expect.any(TypeError)]);
    expect(document.getElementById("inside")!.textContent).toBe(label);
    expect(document.getElementById("outside")!.textContent).toBe(translated(other));
    expect(document.getElementById("last")!.textContent).toBe(translated(label));
    translator!.stop();
    // Off any such form the error is the translator's own.
    document.body.innerHTML = `<main><p id="outside">${other}</p></main>`;
    vi.spyOn(proto, "usageNote").mockImplementation(() => {
      throw new TypeError("a bug of the translator's");
    });
    expect(() => make().start()).toThrow("a bug of the translator's");
  });
});
