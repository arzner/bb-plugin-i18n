// @vitest-environment jsdom
/**
 * Discovered names of third-party plugins on a DOM, for every language of
 * the registry: a name stays English where the label shows that plugin, and
 * the same text is translated everywhere else.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { compilePluginNames, MIN_DESCRIPTION_LENGTH, type PluginNameEntry } from "./plugin-names.js";
import { PLUGIN_UI_ATTRIBUTE, translateValue } from "./translate.js";
import { Translator } from "./translator.js";
import { withOverrides } from "./user-dictionary.js";

const ID = "third-party";
const DESCRIPTION = "Keeps a list of fonts for every thread you open.";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Plain labels `locale`'s dictionary translates, without context entries. */
function plainLabels(locale: DictionaryLocale): string[] {
  const context = contextFor(locale);
  // Built once: a copy of the whole dictionary per key took up to 50 s of the file's collection (#372).
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  return Object.keys(DICTIONARIES[locale]).filter(
    (key) => /^[A-Z][a-z]+(?: [a-z]+)?$/.test(key) && context?.has(key) !== true && translateValue(dictionary, key, templates) !== null,
  );
}

describe.each(REGISTRY)("plugin names in %s", (locale) => {
  const [name, around] = plainLabels(locale);
  if (name === undefined || around === undefined) throw new Error(`no plain labels in ${locale}`);
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale));
  const plugin = (descriptions: string[] = [DESCRIPTION]): PluginNameEntry => ({
    name,
    ids: [ID],
    descriptions,
  });

  function start(
    markup: string,
    names: PluginNameEntry[] = [plugin()],
    overrides?: Record<string, string>,
    options: Partial<ConstructorParameters<typeof Translator>[0]> = {},
  ): Translator {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: withOverrides(dictionaryFor(locale), overrides),
      templates: patternsFor(locale),
      context: contextFor(locale, overrides),
      pluginNames: compilePluginNames(names, overrides),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  const text = (id: string) => document.getElementById(id)?.textContent;
  const card = (label: string, description = DESCRIPTION) =>
    `<div><span><span><span id="name">${escape(label)}</span></span></span>` +
    `<p>${escape(description)}</p><button id="around">${escape(around)}</button></div>`;
  /**
   * Somewhere else in the page: bb nests a label far deeper than a few
   * levels, so its item never reaches a card.
   */
  const far = (inner: string) => `<aside>${"<div>".repeat(8)}${inner}${"</div>".repeat(8)}</aside>`;

  it("keeps the name English in a card with the plugin's description, and translates around it", () => {
    start(`<main>${card(name)}</main>${far(`<h2 id="elsewhere">${escape(name)}</h2>`)}`);
    expect(text("name")).toBe(name);
    expect(text("around")).toBe(translated(around));
    expect(text("elsewhere")).toBe(translated(name));
  });

  it("translates a heading of the same text over a grid of cards", () => {
    start(`<section><h2 id="heading">${escape(name)}</h2><div>${card(name)}</div></section>`);
    expect(text("heading")).toBe(translated(name));
    expect(text("name")).toBe(name);
  });

  it("never reads the plugin's own elements next to a label as the plugin's description", () => {
    // bb's settings search lists a setting of the same name; the plugin's
    // list below it shows the third-party plugin's description in English.
    start(
      `<section><div role="listbox"><button><span><span id="name">${escape(name)}</span></span></button></div>` +
        `<div ${PLUGIN_UI_ATTRIBUTE} data-bb-i18n-skip role="group"><button><span>${escape(DESCRIPTION)}</span></button></div></section>`,
    );
    expect(text("name")).toBe(translated(name));
  });

  it("translates the name in a card of another plugin", () => {
    start(card(name, "A different plugin with a description of its own."));
    expect(text("name")).toBe(translated(name));
  });

  it("translates the name without any discovered names", () => {
    start(card(name), []);
    expect(text("name")).toBe(translated(name));
  });

  it("keeps the name English in a link to the plugin's page, not in other links", () => {
    start(
      `<nav><a href="/settings/plugins/${ID}"><span id="name">${escape(name)}</span></a>` +
        `<a href="/settings/files"><span id="files">${escape(name)}</span></a>` +
        `<a href="https://example.com/plugins/${ID}"><span id="away">${escape(name)}</span></a></nav>`,
    );
    expect(text("name")).toBe(name);
    expect(text("files")).toBe(translated(name));
    expect(text("away")).toBe(translated(name));
  });

  it("keeps the breadcrumb and the pressed tab English on the plugin's page only", () => {
    const crumb = `<nav aria-label="Breadcrumb"><ol><li><span id="name" aria-current="page">${escape(name)}</span></li></ol></nav>`;
    const tab = (pressed: "aria-pressed" | "aria-selected") =>
      `<div role="${pressed === "aria-pressed" ? "toolbar" : "tablist"}"><button id="tab" ${pressed}="true"` +
      `${pressed === "aria-selected" ? ' role="tab"' : ""}><span id="tab-label" title="${escape(name)}">${escape(name)}</span></button></div>`;
    window.history.replaceState(null, "", `/plugins/${ID}`);
    start(
      crumb +
        far(tab("aria-pressed")) +
        far(`<button id="other" aria-pressed="false">${escape(name)}</button>`) +
        far(`<form><button id="filter" aria-pressed="true">${escape(name)}</button></form>`),
    );
    expect(text("name")).toBe(name);
    expect(text("tab")).toBe(name);
    expect(document.getElementById("tab-label")?.getAttribute("title")).toBe(name);
    // Labels of bb's own on the plugin's page are still bb's labels: a tab
    // not pressed, a pressed filter outside a toolbar.
    expect(text("other")).toBe(translated(name));
    expect(text("filter")).toBe(translated(name));
    translator!.stop();

    start(far(tab("aria-selected")));
    expect(text("tab")).toBe(name);
    translator!.stop();

    window.history.replaceState(null, "", "/plugins/another");
    start(crumb + far(tab("aria-pressed")));
    expect(text("name")).toBe(translated(name));
    expect(text("tab")).toBe(translated(name));
    expect(document.getElementById("tab-label")?.getAttribute("title")).toBe(translated(name));
  });

  it("keeps the breadcrumb English on the address bb gives a catalog entry whose id is taken", () => {
    window.history.replaceState(null, "", `/plugins/bb-community%2F${ID}`);
    start(
      `<nav aria-label="Breadcrumb"><span id="name" aria-current="page">${escape(name)}</span></nav>` +
        far(`<a href="/plugins/bb-community%2F${ID}"><span id="link">${escape(name)}</span></a>`),
      [{ ...plugin(), ids: [ID, `bb-community/${ID}`] }],
    );
    expect(text("name")).toBe(name);
    expect(text("link")).toBe(name);
  });

  it("keeps the name English in bb's row of the installed plugin, with no description", () => {
    const row = (id: string, rowId: string) =>
      `<div data-testid="plugin-row-${id}"><div><div><span id="${rowId}">${escape(name)}</span></div>` +
      `<p>Failed to start: exit code 1</p></div><button>Open</button></div>`;
    start(row(ID, "name") + row("another", "other"), [plugin([])]);
    expect(text("name")).toBe(name);
    expect(text("other")).toBe(translated(name));
  });

  it("keeps a hint and the text of one link alike, though both read the name", () => {
    start(
      `<a href="/plugins/${ID}"><div><span id="icon" title="${escape(name)}"></span>` +
        `<span id="name">${escape(name)}</span></div></a>`,
    );
    expect(text("name")).toBe(name);
    expect(document.getElementById("icon")?.getAttribute("title")).toBe(name);
  });

  it("lets a user entry for the name without its mark win, as it translates the name", () => {
    start(card(`${name}!`), [{ ...plugin(), name: `${name}!` }], { [name]: "Mine" });
    expect(text("name")).toBe("Mine!");
  });

  it("reads a description the dictionary translates as bb's English", () => {
    const description = Object.keys(DICTIONARIES[locale]).find(
      (key) => key.length >= MIN_DESCRIPTION_LENGTH && !/[{}]/.test(key) && translated(key) !== null,
    )!;
    start(card(name, description), [plugin([description])]);
    expect(document.querySelector("p")?.textContent).toBe(translated(description));
    expect(text("name")).toBe(name);
  });

  it("does not look further than a few levels above the name", () => {
    const deep = `${"<div>".repeat(9)}<span id="name">${escape(name)}</span>${"</div>".repeat(9)}`;
    start(`<section>${deep}<p>${escape(DESCRIPTION)}</p></section>`);
    expect(text("name")).toBe(translated(name));
  });

  it("reads a few hundred texts around the name, and keeps a description found within them", () => {
    // translate="no": the translator leaves the filler out of its
    // translation (it only walks it to restore), the plugin's names count
    // its texts (#372: 600 texts it reads for translation took up to 4.7 s
    // on a busy host).
    const filler = `<div translate="no">${"<i>x</i>".repeat(600)}</div>`;
    start(`<div><span id="name">${escape(name)}</span><div><p>${escape(DESCRIPTION)}</p>${filler}</div></div>`);
    expect(text("name")).toBe(name);
    translator!.stop();

    start(`<div><span id="name">${escape(name)}</span><div>${filler}<p>${escape(DESCRIPTION)}</p></div></div>`);
    expect(text("name")).toBe(translated(name));
  });

  it("treats hints alike", () => {
    start(
      `<div><span id="title" title="${escape(name)}">${escape(name)}</span><p>${escape(DESCRIPTION)}</p></div>` +
        far(`<button id="hint" title="${escape(name)}">x</button>`),
    );
    expect(text("title")).toBe(name);
    expect(document.getElementById("title")?.getAttribute("title")).toBe(name);
    expect(document.getElementById("hint")?.getAttribute("title")).toBe(translated(name));
  });

  it("lets a user entry win, as over dict/exclude.json", () => {
    start(card(name), [plugin()], { [name]: "Mine" });
    expect(text("name")).toBe("Mine");
  });

  it("does not collect a name it keeps English as missing", () => {
    const instance = start(card(name), [plugin()], undefined, { collectMissing: true });
    expect(text("name")).toBe(name);
    expect(instance.missingStrings().map(({ text }) => text)).not.toContain(name);
  });

  it("follows a label that bb moves into a card and out again", async () => {
    start(`<main>${card("placeholder")}</main>${far(`<h2 id="moving">${escape(name)}</h2>`)}`);
    const moving = document.getElementById("moving")!;
    const home = moving.parentElement!;
    expect(moving.textContent).toBe(translated(name));

    // Into the card: the label now shows the plugin.
    document.getElementById("name")!.replaceWith(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(name));

    // Out again: an ordinary label.
    home.append(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(translated(name)));
  });

  it("puts English back everywhere when translation stops", () => {
    const instance = start(`<main>${card(name)}</main>${far(`<h2 id="elsewhere">${escape(name)}</h2>`)}`);
    instance.stop();
    translator = null;
    expect(text("name")).toBe(name);
    expect(text("elsewhere")).toBe(name);
    expect(text("around")).toBe(around);
  });
});
