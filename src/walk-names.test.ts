// @vitest-environment jsdom
/**
 * What a walk of the translator knows of names (#402): a text or a hint the
 * walk reaches is not asked again whether an ancestor is a name a person
 * gave (`USER_CONTENT_SELECTOR`, `inPersonsName`); a node translated outside
 * a walk (a text bb changes in place, a text bb adds) still is, and a change
 * of the page in the middle of a walk (a custom element's answer to a hint
 * of ours) makes the walk ask again.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { contextFor, dictionaryFor, patternsFor, rowsFor } from "./engine.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

const byId = (id: string) => document.getElementById(id)!;

/** A sidebar thread row as the thread-list plugin of bb 0.51 renders it. */
const sidebarRow = (title: string, id: string) =>
  `<div data-sidebar-rename-row=""><span>` +
  `<a href="/threads/${id}" data-sidebar-thread-id="${id}"></a>` +
  `<span><span id="${id}" class="bb-thread-title" title="${title}">` +
  `<span id="${id}-text" class="truncate whitespace-pre">${title}</span></span></span></span></div>`;

describe.each(["de", "ru"] as const)("what a walk knows of names in %s (#402)", (locale) => {
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale))!;
  const label = "Settings";
  const other = "Archive";

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  /** Lets the observer see the changes, then processes them. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
  }

  it("reads both labels the test uses", () => {
    expect(translated(label)).not.toBe(label);
    expect(translated(other)).not.toBe(other);
  });

  it("keeps every name and translates every label in a long list, deep in the page", () => {
    const rows = Array.from(
      { length: 40 },
      (_, index) =>
        `<li><div><span><span id="label-${index}" title="${label}">${label}</span></span></div>${sidebarRow(label, `t${index}`)}</li>`,
    ).join("");
    start(`<main><section><div><ul>${rows}</ul></div></section></main>`);
    for (let index = 0; index < 40; index += 1) {
      expect(byId(`label-${index}`).textContent).toBe(translated(label));
      expect(byId(`label-${index}`).title).toBe(translated(label));
      expect(byId(`t${index}`).textContent).toBe(label);
      expect(byId(`t${index}`).title).toBe(label);
    }
  });

  /** How often `start` on `markup` asks the selectors of names, and the page's elements and deepest ancestors. */
  function askedOn(markup: string) {
    document.body.innerHTML = markup;
    const all = [...document.body.querySelectorAll("*")];
    const depth = Math.max(...all.map((element) => {
      let count = 0;
      for (let current: Element | null = element; current !== null; current = current.parentElement) count += 1;
      return count;
    }));
    const matches = vi.spyOn(Element.prototype, "matches");
    start(markup);
    const asked = matches.mock.calls.filter(([selector]) => selector === USER_CONTENT_SELECTOR).length;
    matches.mockRestore();
    return { asked, elements: all.length, depth };
  }

  it("asks the selectors of names once per element of a walk, not once per ancestor of every text", () => {
    const rows = (hint: boolean) =>
      Array.from(
        { length: 30 },
        (_, index) =>
          `<li><div><span><span><span id="label-${index}"${hint ? ` title="${label}"` : ""}>${label}</span></span></span></div></li>`,
      ).join("");
    const page = (hint: boolean) => `<main><section><div><div><ul>${rows(hint)}</ul></div></div></section></main>`;
    // The walk asks each element it takes in once, its root each of its
    // ancestors; a text asks nothing more. Before #402 every text and every
    // element asked each of its ancestors (here 30 texts, 151 elements,
    // eight ancestors and more each).
    const texts = askedOn(page(false));
    expect(byId("label-29").textContent).toBe(translated(label));
    expect(texts.asked).toBeLessThanOrEqual(texts.elements + texts.depth);
    translator!.stop();
    translator = null;
    // A hint the walk writes asks again, as before: a custom element may
    // answer the write (below).
    const hints = askedOn(page(true));
    expect(byId("label-29").title).toBe(translated(label));
    expect(hints.asked).toBeLessThanOrEqual(hints.elements + hints.depth + 30 * hints.depth);
  });

  it("keeps a text bb changes in place in a name, and translates one bb changes in a label", async () => {
    start(sidebarRow(label, "t1") + `<p><span id="plain">${other}</span></p>`);
    expect(byId("t1").textContent).toBe(label);
    expect(byId("plain").textContent).toBe(translated(other));
    (byId("t1-text").firstChild as Text).data = other;
    (byId("plain").firstChild as Text).data = label;
    await settle();
    expect(byId("t1").textContent).toBe(other);
    expect(byId("plain").textContent).toBe(translated(label));
  });

  it("keeps a text bb adds to a name, and translates one bb adds beside it", async () => {
    start(sidebarRow(label, "t1") + `<p id="beside"></p>`);
    byId("t1-text").append(document.createTextNode(` ${other}`));
    byId("beside").append(document.createTextNode(other));
    await settle();
    expect(byId("t1").textContent).toBe(`${label} ${other}`);
    expect(byId("beside").textContent).toBe(translated(other));
  });

  it("keeps what bb adds inside a name, and the name inside what bb adds", async () => {
    start(sidebarRow(label, "t1") + `<div id="list"></div>`);
    const inside = document.createElement("span");
    inside.innerHTML = `<b id="inside" title="${other}">${other}</b>`;
    byId("t1-text").append(inside);
    const added = document.createElement("div");
    added.innerHTML = `<span id="added" title="${other}">${other}</span>` + sidebarRow(other, "t2");
    byId("list").append(added);
    await settle();
    expect(byId("inside").textContent).toBe(other);
    expect(byId("inside").title).toBe(other);
    expect(byId("added").textContent).toBe(translated(other));
    expect(byId("added").title).toBe(translated(other));
    expect(byId("t2").textContent).toBe(other);
    expect(byId("t2").title).toBe(other);
  });

  it("gives a label and a hint of ours that bb moves into a name their English back", async () => {
    start(sidebarRow(label, "t1") + `<p><span id="moving" title="${other}">${other}</span></p>`);
    expect(byId("moving").textContent).toBe(translated(other));
    expect(byId("moving").title).toBe(translated(other));
    byId("t1-text").append(byId("moving"));
    await settle();
    expect(byId("moving").textContent).toBe(other);
    expect(byId("moving").title).toBe(other);
  });

  it("forgets a hint of ours that bb removed, on an element with no hint left", async () => {
    start(`<p><span id="hinted" title="${label}">${other}</span></p>`);
    expect(byId("hinted").title).toBe(translated(label));
    byId("hinted").removeAttribute("title");
    await settle();
    // bb writes the hint anew with the words that were ours: they are bb's now.
    byId("hinted").title = translated(label);
    await settle();
    translator!.stop();
    translator = null;
    expect(byId("hinted").title).toBe(translated(label));
  });

  /** A custom element whose callback answers our translation of its `title` once with `answer`. */
  function probe(kind: string, answer: (element: HTMLElement) => void): string {
    const name = `x-walk-${kind}-${locale.toLowerCase()}`;
    if (customElements.get(name) === undefined) {
      customElements.define(
        name,
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_attribute: string, _old: string | null, value: string | null) {
            if (value === null || value === this.dataset.english || this.dataset.done !== undefined) return;
            this.dataset.done = "";
            answer(this);
          }
        },
      );
    }
    return name;
  }

  it("asks again after a write of ours turns an ancestor into a name in the middle of a walk", () => {
    // The answer changes a class, which the observer does not report: only
    // the write itself tells the walk that the page changed.
    const name = probe("class", (element) => element.closest("#host")!.classList.add("bb-thread-title"));
    start(
      `<div><div id="host"><${name} id="probe" data-english="${label}" title="${label}"></${name}>` +
        `<span id="after" title="${other}">${other}</span><p><b id="deeper">${other}</b></p></div>` +
        `<span id="outside">${other}</span></div>`,
    );
    expect(byId("host").classList.contains("bb-thread-title")).toBe(true);
    // The probe's hint went back once its host was a name; what follows in
    // the host stays as bb wrote it, what follows outside is translated.
    expect(byId("probe").title).toBe(label);
    expect(byId("after").textContent).toBe(other);
    expect(byId("after").title).toBe(other);
    expect(byId("deeper").textContent).toBe(other);
    expect(byId("outside").textContent).toBe(translated(other));
  });

  it("asks again after a write of ours sets off a move into a name in the middle of a walk", () => {
    const name = probe("move", () => byId("name-text").append(byId("moved")));
    start(
      `<div><${name} id="probe" data-english="${label}" title="${label}"></${name}>` +
        `<p><span id="moved" title="${other}">${other}</span></p></div>` +
        sidebarRow(label, "t1").replace(`id="t1-text"`, `id="name-text"`),
    );
    expect(byId("probe").title).toBe(translated(label));
    expect(byId("moved").textContent).toBe(other);
    expect(byId("moved").title).toBe(other);
  });
});
