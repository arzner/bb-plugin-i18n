// @vitest-environment jsdom
/**
 * A label the plugin translated that bb moves into a protected area
 * (`data-bb-i18n-skip`, a message, code, an editor, …) gets its English
 * back, its hints too where hints are protected, and is translated again
 * when it moves out (#107). Inside the prompt editor no attribute is ever
 * written. For every language of the registry.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { TRANSLATABLE_ATTRIBUTES, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Two plain labels `locale`'s dictionary translates, without context entries. */
function plainLabels(locale: DictionaryLocale): [string, string] {
  const context = contextFor(locale);
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const keys: string[] = [];
  for (const key of Object.keys(DICTIONARIES[locale])) {
    if (!/^[A-Z][a-z]+(?: [a-z]+)?$/.test(key) || context?.has(key) === true) continue;
    if (translateValue(dictionary, key, templates) === null) continue;
    keys.push(key);
    if (keys.length === 2) return [keys[0]!, keys[1]!];
  }
  throw new Error(`no plain labels in ${locale}`);
}

/** The text and the hints of an element, to compare two of them. */
const shown = (element: Element) => ({
  text: element.textContent,
  ...Object.fromEntries(TRANSLATABLE_ATTRIBUTES.map((name) => [name, element.getAttribute(name)])),
});

/** Every protected area: text stays English in each, hints in most. */
const AREAS: readonly [string, string][] = [
  ["data-bb-i18n-skip", `<div data-bb-i18n-skip=""></div>`],
  ["data-bb-ru-skip", `<div data-bb-ru-skip=""></div>`],
  ["a message body (bb 0.39)", `<div data-markdown-preview=""></div>`],
  ["a message column", `<div data-message-column=""></div>`],
  ["a plugin's overview on its page (bb 0.52)", `<div data-plugin-overview=""></div>`],
  ["a diff", `<div data-timeline-file-diff=""></div>`],
  ["a queued message", `<div data-queued-message-row=""></div>`],
  ["a mention", `<span data-prompt-mention=""></span>`],
  ["pre", `<pre></pre>`],
  ["code", `<code></code>`],
  ["kbd", `<kbd></kbd>`],
  ["samp", `<samp></samp>`],
  ["an editable area", `<div contenteditable="true"></div>`],
  ["a CodeMirror editor", `<div class="cm-editor"></div>`],
  ["a Monaco editor", `<div class="monaco-editor"></div>`],
];

describe.each(REGISTRY)("a label moved into a protected area in %s", (locale) => {
  const [label, other] = plainLabels(locale);
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale));
  const l = escape(label);

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }
  const byId = (id: string) => document.getElementById(id)!;

  /** Lets the observer see the changes, then processes them. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
  }

  it("gets its English back in data-bb-i18n-skip and is translated again when it moves out", async () => {
    start(
      `<div id="skip" data-bb-i18n-skip=""></div>` +
        `<p id="home"><span id="moving" title="${l}" aria-label="${l}">${l}</span></p>` +
        `<span id="other">${escape(other)}</span>`,
    );
    const moving = byId("moving");
    expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label), "aria-label": translated(label) });

    byId("skip").append(moving);
    await settle();
    expect(shown(moving)).toMatchObject({ text: label, title: label, "aria-label": label });

    byId("home").append(moving);
    await settle();
    expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label), "aria-label": translated(label) });
    // Nothing else changed on the way.
    expect(byId("other").textContent).toBe(translated(other));
  });

  it.each(AREAS)("ends up in %s as bb's own label there would", async (_area, area) => {
    const host = `<div id="host">${area}</div>`;
    start(`${host}<p id="home"><span id="moving" title="${l}" aria-label="${l}">${l}</span></p>`);
    const into = byId("host").firstElementChild!;
    const moving = byId("moving");
    expect(moving.textContent).toBe(translated(label));

    into.append(moving);
    // bb renders a label of its own in the same place.
    const fresh = document.createElement("span");
    fresh.title = label;
    fresh.setAttribute("aria-label", label);
    fresh.textContent = label;
    into.append(fresh);
    await settle();
    expect(moving.textContent).toBe(label);
    expect(shown(moving)).toEqual(shown(fresh));

    byId("home").append(moving);
    await settle();
    expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label) });
  });

  it("gets its English back when bb moves the text node alone", async () => {
    start(`<code id="code"></code><button id="button">${l}</button>`);
    const text = byId("button").firstChild as Text;
    expect(text.data).toBe(translated(label));
    byId("code").append(text);
    await settle();
    expect(text.data).toBe(label);
  });

  it("gets its English back when the protected area around it comes with a new element", async () => {
    start(`<main id="main"></main><button id="button" title="${l}">${l}</button>`);
    const button = byId("button");
    expect(button.textContent).toBe(translated(label));
    // Built off the page, then added in one piece.
    const row = document.createElement("section");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    row.append(message);
    message.append(button);
    byId("main").append(row);
    await settle();
    expect(shown(button)).toMatchObject({ text: label, title: label });
  });

  it("gets its English back in an area marked afterwards once that area moves", async () => {
    start(`<div id="area"><span id="text" title="${l}">${l}</span></div><main id="main"></main>`);
    const area = byId("area");
    // The marker alone is not seen: attribute changes are not observed.
    area.setAttribute("data-bb-i18n-skip", "");
    await settle();
    expect(byId("text").textContent).toBe(translated(label));

    byId("main").append(area);
    await settle();
    expect(shown(byId("text"))).toMatchObject({ text: label, title: label });
  });

  it("puts a hint back on an element without text", async () => {
    start(`<div id="skip" data-bb-i18n-skip=""></div><p id="home"><button id="button" aria-label="${l}"></button></p>`);
    const button = byId("button");
    expect(button.getAttribute("aria-label")).toBe(translated(label));
    byId("skip").append(button);
    await settle();
    expect(button.getAttribute("aria-label")).toBe(label);
    byId("home").append(button);
    await settle();
    expect(button.getAttribute("aria-label")).toBe(translated(label));
  });

  it("forgets a label bb rewrote, so that its old translation typed later stays", async () => {
    start(`<div id="message" data-message-column=""></div><p><span id="moving">${l}</span></p>`);
    const text = byId("moving").firstChild as Text;
    expect(text.data).toBe(translated(label));
    // bb writes another label into the node, then moves it into a message.
    text.data = "Unknown label 42";
    byId("message").append(byId("moving"));
    await settle();
    expect(text.data).toBe("Unknown label 42");
    // The agent's answer reads like the old translation: it is the answer.
    text.data = translated(label)!;
    await settle();
    expect(text.data).toBe(translated(label));
  });

  it("leaves what bb wrote twice before a pass, even when it reads like the translation again", async () => {
    start(`<div id="message" data-message-column=""></div><p><span id="moving" title="${l}">${l}</span></p>`);
    const moving = byId("moving");
    const text = moving.firstChild as Text;
    byId("message").append(moving);
    // The message's own words, then words that read like our translation.
    text.data = "Draft";
    text.data = translated(label)!;
    moving.title = "Draft";
    moving.title = translated(label)!;
    await settle();
    expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label) });
  });

  it("leaves a label bb wrote over and later wrote our words into off the page", async () => {
    start(`<div id="message" data-message-column=""></div><p><span id="moving" title="${l}">${l}</span></p>`);
    const moving = byId("moving");
    const text = moving.firstChild as Text;
    text.data = "draft";
    moving.title = "draft";
    await settle();
    // Off the page bb's writes are not seen: the change before them is.
    moving.remove();
    await settle();
    text.data = translated(label)!;
    moving.title = translated(label)!;
    byId("message").append(moving);
    await settle();
    expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label) });
  });

  it("forgets, and stops counting, what bb wrote over outside a protected area", async () => {
    const instance = start(`<p><span id="label" title="${l}">${l}</span></p>`);
    expect(instance.stats()).toMatchObject({ textNodes: 1, attributes: 1 });
    const span = byId("label");
    (span.firstChild as Text).data = "Draft";
    (span.firstChild as Text).data = translated(label)!;
    span.title = "Draft";
    span.title = translated(label)!;
    await settle();
    expect(instance.stats()).toMatchObject({ textNodes: 0, attributes: 0 });
    instance.stop();
    translator = null;
    expect(shown(span)).toMatchObject({ text: translated(label), title: translated(label) });
  });

  it("takes in what a write of ours sets off on the page", async () => {
    // A custom element that answers our translation of its hint at once,
    // inside the plugin's own write: it adds a label and moves one of ours.
    const name = `x-probe-${locale.toLowerCase()}`;
    if (customElements.get(name) === undefined) {
      customElements.define(
        name,
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_attribute: string, _old: string | null, value: string | null) {
            if (value === null || value === this.dataset.english || this.dataset.done !== undefined) return;
            this.dataset.done = "";
            const added = document.createElement("button");
            added.id = "added";
            added.textContent = this.dataset.english!;
            document.getElementById("panel")!.append(added);
            document.getElementById("message")!.append(document.getElementById("moving")!);
          }
        },
      );
    }
    start(`<div id="panel"></div><div id="message" data-message-column=""></div><p><span id="moving">${l}</span></p>`);
    expect(byId("moving").textContent).toBe(translated(label));
    const probe = document.createElement(name);
    probe.dataset.english = label;
    probe.title = label;
    document.body.append(probe);
    await settle();
    expect(probe.title).toBe(translated(label));
    await settle();
    expect(byId("added").textContent).toBe(translated(label));
    expect(byId("moving").textContent).toBe(label);
  });

  /** Defines a custom element whose callback answers our translation of its `title`, once. */
  function probe(kind: string, answer: (element: HTMLElement) => void): string {
    const name = `x-${kind}-${locale.toLowerCase()}`;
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

  it("takes in what a write of ours sets off on the same element", async () => {
    const name = probe("self", (element) => {
      element.setAttribute("aria-label", element.dataset.english!);
      const ours = element.title;
      element.title = "Draft";
      element.title = ours;
    });
    start(`<div id="skip" data-bb-i18n-skip=""></div>`);
    const element = document.createElement(name);
    element.dataset.english = label;
    element.title = label;
    document.body.append(element);
    await settle();
    await settle();
    // The element's own aria-label is translated, its title is its own.
    expect(element.getAttribute("aria-label")).toBe(translated(label));
    byId("skip").append(element);
    await settle();
    expect(element.title).toBe(translated(label));
  });

  it("takes in what a write of ours sets off before the pass goes on", async () => {
    const name = probe("early", () => {
      const moving = document.getElementById("moving")!;
      const text = moving.firstChild as Text;
      document.getElementById("message")!.append(moving);
      text.data = "Draft";
      text.data = translated(label)!;
      moving.title = "Draft";
      moving.title = translated(label)!;
    });
    start(`<p><span id="moving" title="${l}">${l}</span></p>`);
    expect(byId("moving").textContent).toBe(translated(label));
    const element = document.createElement(name);
    element.dataset.english = label;
    element.title = label;
    const message = document.createElement("div");
    message.id = "message";
    message.setAttribute("data-message-column", "");
    // Both in one change: the message is looked at right after the element.
    document.body.append(element, message);
    await settle();
    await settle();
    expect(shown(byId("moving"))).toMatchObject({ text: translated(label), title: translated(label) });
  });

  it("writes no further hint of an element that a write of ours moved into the editor", async () => {
    const name = probe("editor", (element) => document.getElementById("paragraph")!.append(element));
    start(`<div id="editor" class="tiptap" contenteditable="true"><p id="paragraph"></p></div>`);
    const element = document.createElement(name);
    element.dataset.english = label;
    element.title = label;
    element.setAttribute("alt", label);
    document.body.append(element);
    await settle();
    await settle();
    expect(element.parentElement).toBe(byId("paragraph"));
    // The title was written before the move, the alt never.
    expect(element.title).toBe(translated(label));
    expect(element.getAttribute("alt")).toBe(label);
  });

  it("writes no further hint of an element that a write of ours moved into the editor in the first pass", () => {
    const name = probe("first", (element) => document.getElementById("paragraph")!.append(element));
    // No observer is up yet to tell of the move.
    start(
      `<div id="editor" class="tiptap" contenteditable="true"><p id="paragraph"></p></div>` +
        `<${name} id="element" data-english="${l}" title="${l}" alt="${l}"></${name}>`,
    );
    const element = byId("element");
    expect(element.parentElement).toBe(byId("paragraph"));
    expect(element.title).toBe(translated(label));
    expect(element.getAttribute("alt")).toBe(label);
  });

  it("takes in what a write of ours sets off in the first pass", async () => {
    const name = probe("rewrite", (element) => {
      document.getElementById("message")!.append(element);
      element.title = "Draft";
      element.title = translated(label)!;
    });
    const instance = start(
      `<div id="message" data-message-column=""></div>` + `<${name} id="element" data-english="${l}" title="${l}"></${name}>`,
    );
    const element = byId("element");
    expect(element.parentElement).toBe(byId("message"));
    // The callback wrote the title last: it is its own, then and later.
    expect(element.title).toBe(translated(label));
    await settle();
    expect(element.title).toBe(translated(label));
    expect(instance.stats().attributes).toBe(0);
    instance.stop();
    translator = null;
    expect(element.title).toBe(translated(label));
  });

  it("puts the English back when a write of ours makes its element mark itself", async () => {
    const name = probe("mark", (element) => element.setAttribute("data-bb-i18n-skip", ""));
    start("");
    const element = document.createElement(name);
    element.dataset.english = label;
    element.title = label;
    element.setAttribute("alt", label);
    document.body.append(element);
    await settle();
    // The marker is not observed: the English goes back in the same pass.
    expect(shown(element)).toMatchObject({ title: label, alt: label });
    expect(translator!.stats().attributes).toBe(0);
  });

  it("writes no further English back once putting one back moved the element into the editor", async () => {
    const name = `x-back-${locale.toLowerCase()}`;
    if (customElements.get(name) === undefined) {
      customElements.define(
        name,
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_attribute: string, old: string | null, value: string | null) {
            // Its English back after our translation: off into the editor.
            if (old !== null && old !== value && value === this.dataset.english) {
              document.getElementById("paragraph")!.append(this);
            }
          }
        },
      );
    }
    const instance = start(
      `<div id="editor" class="tiptap" contenteditable="true"><p id="paragraph"></p></div>` +
        `<div id="skip" data-bb-i18n-skip=""></div>` +
        `<${name} id="element" data-english="${l}" title="${l}" alt="${l}"></${name}>`,
    );
    const element = byId("element");
    expect(shown(element)).toMatchObject({ title: translated(label), alt: translated(label) });
    byId("skip").append(element);
    await settle();
    expect(element.parentElement).toBe(byId("paragraph"));
    // The title went back before the move, the alt stays ours and unwritten.
    expect(shown(element)).toMatchObject({ title: label, alt: translated(label) });
    instance.stop();
    translator = null;
    expect(element.getAttribute("alt")).toBe(translated(label));
  });

  it("forgets a label bb changed off the page once it sees it, wherever it lands", async () => {
    const instance = start(
      `<div id="editor" class="tiptap" contenteditable="false"><p id="paragraph"></p></div>` +
        `<div id="message" data-message-column=""></div><p><span id="moving">${l}</span></p>`,
    );
    const moving = byId("moving");
    const text = moving.firstChild as Text;
    moving.remove();
    await settle();
    text.data = other;
    byId("paragraph").append(moving);
    await settle();
    expect(text.data).toBe(other);
    expect(instance.stats().textNodes).toBe(0);
    moving.remove();
    await settle();
    text.data = translated(label)!;
    byId("message").append(moving);
    await settle();
    expect(text.data).toBe(translated(label));
  });

  it("takes what bb writes into a label as bb's, even our own words", async () => {
    // React reuses the node for a message and writes its text, which reads
    // like our translation; the marker on the parent is not seen.
    start(`<div id="host"><span id="moving" title="${l}">${l}</span></div>`);
    const moving = byId("moving");
    const text = moving.firstChild as Text;
    byId("host").setAttribute("data-message-column", "");
    text.data = translated(label)!;
    moving.title = translated(label)!;
    await settle();
    expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label) });
    expect(translator!.stats()).toMatchObject({ textNodes: 0, attributes: 0 });
  });

  it("forgets a hint bb removed off the page", async () => {
    start(`<div id="message" data-message-column=""></div><p id="home"><span id="moving" title="${l}">x</span></p>`);
    const moving = byId("moving");
    moving.remove();
    await settle();
    moving.removeAttribute("title");
    byId("home").append(moving);
    await settle();
    moving.remove();
    await settle();
    // bb's own title now, written off the page, that reads like ours.
    moving.title = translated(label)!;
    byId("message").append(moving);
    await settle();
    expect(moving.title).toBe(translated(label));
  });

  it("has nothing left to put back when translation is turned off", async () => {
    const instance = start(
      `<div id="skip" data-bb-i18n-skip=""></div><p><span id="moving" title="${l}">${l}</span></p>` +
        `<span id="outside">${l}</span>`,
    );
    byId("skip").append(byId("moving"));
    await settle();
    expect(instance.stats()).toMatchObject({ textNodes: 1, attributes: 0 });
    instance.stop();
    translator = null;
    expect(shown(byId("moving"))).toMatchObject({ text: label, title: label });
    expect(byId("outside").textContent).toBe(label);
  });

  describe.each([
    ["ProseMirror", `<div id="editor" class="ProseMirror" contenteditable="true"><p id="paragraph"></p></div>`],
    ["Tiptap", `<div id="editor" class="tiptap" contenteditable="true"><p id="paragraph"></p></div>`],
  ])("in the prompt editor (%s)", (_editor, editor) => {
    /**
     * The changes of hints inside the editor after `watch()`, and with
     * `text`, of text too (the editor's own hints are not inside).
     */
    function attributeWrites(text = false): { watch: () => void; count: () => number } {
      const seen: MutationRecord[] = [];
      const observer = new MutationObserver((records) => seen.push(...records));
      return {
        watch: () =>
          observer.observe(byId("editor"), {
            subtree: true,
            characterData: text,
            attributes: true,
            attributeFilter: [...TRANSLATABLE_ATTRIBUTES],
          }),
        count: () => {
          seen.push(...observer.takeRecords());
          return seen.filter((record) => record.target !== byId("editor")).length;
        },
      };
    }

    it("writes no attribute of a label moved inside, not even its English", async () => {
      start(`${editor}<p id="home"><span id="moving" title="${l}" aria-label="${l}">${l}</span></p>`);
      const moving = byId("moving");
      expect(moving.title).toBe(translated(label));
      const writes = attributeWrites();
      writes.watch();

      byId("paragraph").append(moving);
      await settle();
      expect(writes.count()).toBe(0);
      expect(moving.title).toBe(translated(label));
      expect(moving.getAttribute("aria-label")).toBe(translated(label));
      // Its text is in an editable area, which keeps bb's English.
      expect(moving.textContent).toBe(label);

      // Still ours when it leaves: translated where it lands, English on turn-off.
      byId("home").append(moving);
      await settle();
      expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label) });
      translator!.stop();
      translator = null;
      expect(shown(moving)).toMatchObject({ text: label, title: label, "aria-label": label });
    });

    it("writes no attribute inside when translation is turned off", async () => {
      const instance = start(`${editor}<p><span id="moving" title="${l}">${l}</span></p>`);
      const moving = byId("moving");
      byId("paragraph").append(moving);
      await settle();
      const writes = attributeWrites();
      writes.watch();
      instance.stop();
      translator = null;
      expect(writes.count()).toBe(0);
      expect(moving.title).toBe(translated(label));
    });

    it("puts the hint back once the label leaves the editor for a protected area", async () => {
      start(`${editor}<div id="skip" data-bb-i18n-skip=""></div><p><span id="moving" title="${l}">${l}</span></p>`);
      const moving = byId("moving");
      byId("paragraph").append(moving);
      await settle();
      expect(moving.title).toBe(translated(label));
      byId("skip").append(moving);
      await settle();
      expect(shown(moving)).toMatchObject({ text: label, title: label });
    });

    it("forgets a hint bb writes over inside the editor, even when it reads like ours again", async () => {
      start(`${editor}<div id="skip" data-bb-i18n-skip=""></div><p><span id="moving" title="${l}">${l}</span></p>`);
      const moving = byId("moving");
      byId("paragraph").append(moving);
      await settle();
      moving.title = "Other";
      await settle();
      moving.title = translated(label)!;
      await settle();
      byId("skip").append(moving);
      await settle();
      expect(moving.title).toBe(translated(label));
    });

    it("writes nothing into it while it is read-only, text included", async () => {
      start(
        editor.replace('contenteditable="true"', 'contenteditable="false"') +
          `<p><span id="moving" title="${l}">${l}</span></p>`,
      );
      const moving = byId("moving");
      const writes = attributeWrites(true);
      writes.watch();
      byId("paragraph").append(moving);
      const fresh = document.createElement("span");
      fresh.textContent = label;
      byId("paragraph").append(fresh);
      await settle();
      await settle();
      // Not editable, its text is no protected area: both stay as they came.
      expect(writes.count()).toBe(0);
      expect(shown(moving)).toMatchObject({ text: translated(label), title: translated(label) });
      expect(fresh.textContent).toBe(label);
    });

    it("writes nothing into it while it is read-only, also for a label bb changed off the page", async () => {
      start(
        editor.replace('contenteditable="true"', 'contenteditable="false"') +
          `<p><span id="moving" title="${l}">${l}</span></p>`,
      );
      const moving = byId("moving");
      moving.remove();
      await settle();
      // Off the page: bb's write is not seen, the text is another label now.
      (moving.firstChild as Text).data = other;
      const writes = attributeWrites(true);
      writes.watch();
      const fresh = document.createElement("span");
      fresh.textContent = other;
      byId("paragraph").append(moving, fresh);
      await settle();
      await settle();
      expect(writes.count()).toBe(0);
      expect(moving.textContent).toBe(other);
      expect(fresh.textContent).toBe(other);
    });

    it("still translates the editor's own hint", () => {
      start(editor.replace('contenteditable="true"', `contenteditable="true" aria-label="${l}"`));
      expect(byId("editor").getAttribute("aria-label")).toBe(translated(label));
    });
  });
});
