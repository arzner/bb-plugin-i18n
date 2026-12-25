// @vitest-environment jsdom
/**
 * #391 on bb 0.52.0's markup, in every language: a third-party plugin's
 * description is its author's words. The dictionaries hold none (see
 * third-party-descriptions.test.ts); one that a language would still read
 * in part, by a template ("Sign in to {name}" reading "Sign in to bb with
 * your authentik account.") or by the entry of the text without its
 * trailing mark, is kept as written wherever bb shows it whole: the
 * catalog's card, an installed plugin's card, a row of "More from this
 * author", the plugin's page. The server sends those descriptions
 * (plugin-catalog.ts `translatableDescriptions`); bb's markup does not tell
 * a third-party card from a built-in one, the catalog does.
 *
 * bb's words on the card stay translated, and so does a description that a
 * dictionary holds whole: one of bb's own strings (a third-party copy of
 * bb's GitHub plugin's description) or this plugin's own. The same template
 * reading another text is translated as before.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { DICTIONARIES } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compilePluginNames, MIN_DESCRIPTION_LENGTH } from "./plugin-names.js";
import { resolveValue, translateValue } from "./translate.js";
import { Translator } from "./translator.js";
import { withOverrides } from "./user-dictionary.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** bb-community's authentik-login (December 2026). */
const ID = "authentik-login";
const NAME = "authentik Login";
const READ_IN_PART = "Sign in to bb with your authentik account.";
/** The same template over a text that is no description. */
const OTHER = "Sign in to GitHub";
/** A third-party copy of bb's GitHub plugin's description: bb's own string, every dictionary holds it whole. */
const BB_WORDS = "Browse GitHub issues and pull requests in BB, then send them to agents.";

// ---------------------------------------------------------------------------
// bb 0.52.0's markup (ToolsView): the catalog's card (`bo` with the resource
// card of plugin-ui), the installed plugins' card, the row of "More from this
// author" (`go` with resource-list's row), the plugin's page (`mo` with `po`,
// `p[data-plugin-summary]`).
// ---------------------------------------------------------------------------

/** A plugin's card in the catalog or among the installed plugins: the button over it, icon, name, description, footer. */
const card = (id: string, name: string, description: string, { open = `Open ${name} details`, results = "plugins-browse-results" } = {}) =>
  `<div id="${results}" data-resource-collection-scroll=""><div>` +
  `<div id="${id}"><button type="button" id="${id}-open" aria-label="${escape(open)}"></button>` +
  `<span><span><span><span aria-hidden="true" data-catalog-entry-icon-glyph=""><svg></svg></span></span></span>` +
  `<span><span><span><span id="${id}-name">${escape(name)}</span></span></span></span></span>` +
  `<span><span id="${id}-description">${escape(description)}</span></span>` +
  `<div><div><span><span><span role="img" aria-label="Acme Labs's GitHub avatar"><img alt=""></span>` +
  `<span><a href="/plugins?author=acme">Acme Labs</a></span></span></span></div></div></div></div></div>`;

/**
 * A row of "More from this author" beside a plugin's details (resource-list's
 * row in the section `Nt`): the button with the name, the description below.
 */
const authorRow = (id: string, name: string, description: string) =>
  `<section class="space-y-3" data-resource-detail-section="definition"><div><h2>More from this author</h2></div><div>` +
  `<div data-resource-row="true"><span><span><svg></svg></span></span><span>` +
  `<button type="button" id="${id}-open" aria-label="Open ${escape(name)} details"><span><span id="${id}-name">${escape(name)}</span></span></button>` +
  `<span id="${id}-description">${escape(description)}</span></span><span><span><svg></svg></span></span></div></div></section>`;

/** A plugin's page (`/plugins/<id>`): its overview section, the summary over bb's heading "Overview". */
const page = (description: string) =>
  `<section class="space-y-6" data-resource-detail-section="overview"><div class="max-w-prose space-y-4">` +
  `<p id="summary" class="text-sm leading-relaxed text-foreground" data-plugin-summary="">${escape(description)}</p>` +
  `<hr class="border-t border-border"><h2 id="heading" class="text-sm font-medium text-foreground">Overview</h2></div></section>`;

describe.each(REGISTRY)("a third-party plugin's description in %s (#391)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const translated = (english: string) => translateValue(dictionary, english, templates);
  // A description an entry without its trailing mark reads: a key of the
  // language's dictionary and a mark the dictionary does not have.
  const markKey = Object.keys(DICTIONARIES[locale]).find(
    (key) =>
      key.length >= MIN_DESCRIPTION_LENGTH &&
      /^[A-Z][a-z]+(?: [a-z]+){3,}$/.test(key) &&
      resolveValue(dictionary, `${key}!`, templates).via === "punctuation",
  );
  if (markKey === undefined) throw new Error(`no key of ${locale} to read with a trailing mark`);
  const READ_BY_MARK = `${markKey}!`;
  const DESCRIPTIONS = [READ_IN_PART, READ_BY_MARK, BB_WORDS];

  function start(markup: string, descriptions: readonly string[] = DESCRIPTIONS, overrides?: Record<string, string>): Translator {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: withOverrides(dictionary, overrides),
      templates,
      nameHints: nameHintsFor(locale),
      context: contextFor(locale, overrides),
      rows: rowsFor(locale, overrides),
      pluginNames: compilePluginNames([], overrides, descriptions),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }
  const text = (id: string) => document.getElementById(id)?.textContent;
  const hint = (id: string, attribute = "aria-label") => document.getElementById(id)?.getAttribute(attribute);

  it("is read in part by the language without the rule (the case it is for)", () => {
    expect(resolveValue(dictionary, READ_IN_PART, templates).via).toBe("template");
    expect(translated(READ_IN_PART)).not.toBeNull();
    expect(resolveValue(dictionary, READ_BY_MARK, templates).via).toBe("punctuation");
    expect(resolveValue(dictionary, BB_WORDS, templates).via).toBe("exact");
    start(card("card", NAME, READ_IN_PART), []);
    expect(text("card-description")).toBe(translated(READ_IN_PART));
  });

  it.each([
    ["the catalog's card", (description: string) => card("item", NAME, description)],
    [
      "an installed plugin's card",
      (description: string) => card("item", NAME, description, { open: `${NAME} plugin details`, results: "plugins-installed-results" }),
    ],
    ["a row of More from this author", (description: string) => authorRow("item", NAME, description)],
  ])("keeps the descriptions as written on %s, and translates bb's words beside them", (_place, markup) => {
    for (const description of [READ_IN_PART, READ_BY_MARK]) {
      start(markup(description));
      expect(text("item-description")).toBe(description);
      const open = hint("item-open");
      expect(open).not.toBeNull();
      expect(open).not.toMatch(/ details$/);
      translator?.stop();
    }
  });

  it("keeps the description as written on the plugin's page, under a translated heading", () => {
    window.history.replaceState(null, "", `/plugins/${ID}`);
    start(page(READ_IN_PART));
    expect(text("summary")).toBe(READ_IN_PART);
    expect(text("heading")).toBe(translated("Overview"));
  });

  it("translates a description a dictionary holds whole: one of bb's strings", () => {
    start(card("card", "GitHub AA", BB_WORDS) + authorRow("row", "GitHub AA", BB_WORDS));
    expect(text("card-description")).toBe(translated(BB_WORDS));
    expect(text("row-description")).toBe(translated(BB_WORDS));
  });

  it("translates the same template reading another text, and the same key with its own mark", () => {
    start(`<main><button id="other">${escape(OTHER)}</button><p id="key">${escape(markKey)}.</p></main>` + card("card", NAME, READ_IN_PART));
    expect(text("other")).toBe(translated(OTHER));
    expect(text("other")).not.toBe(OTHER);
    expect(text("key")).toBe(translated(`${markKey}.`));
    expect(text("card-description")).toBe(READ_IN_PART);
  });

  it("keeps a hint that is a description as written", () => {
    // bb 0.52.0 gives a description no hint; a plugin's own markup may.
    start(`<div><span id="hinted" title="${escape(READ_IN_PART)}">${escape(NAME)}</span><span id="other" title="${escape(OTHER)}"></span></div>`);
    expect(hint("hinted", "title")).toBe(READ_IN_PART);
    expect(hint("other", "title")).toBe(translated(OTHER));
  });

  it("keeps a short description as written too: a catalog description may be a few words", () => {
    // 15 and 14 characters, below the length that tells a plugin by its
    // description (`MIN_DESCRIPTION_LENGTH`); a template and the entry
    // without the mark read them in every language.
    const SHORT_TEMPLATE = "Sign in to ACME";
    const SHORT_MARK = "Open settings!";
    expect(SHORT_TEMPLATE.length).toBeLessThan(MIN_DESCRIPTION_LENGTH);
    expect(translated(SHORT_TEMPLATE)).not.toBeNull();
    expect(translated(SHORT_MARK)).not.toBeNull();
    start(
      card("template", NAME, SHORT_TEMPLATE) +
        card("mark", NAME, SHORT_MARK) +
        `<p data-plugin-summary id="summary" title="${escape(SHORT_TEMPLATE)}">${escape(SHORT_MARK)}</p>`,
      [SHORT_TEMPLATE, SHORT_MARK],
    );
    expect(text("template-description")).toBe(SHORT_TEMPLATE);
    expect(text("mark-description")).toBe(SHORT_MARK);
    expect(text("summary")).toBe(SHORT_MARK);
    expect(hint("summary", "title")).toBe(SHORT_TEMPLATE);
  });

  it("lets the user's own entry of the whole description win", () => {
    start(card("card", NAME, READ_IN_PART), DESCRIPTIONS, { [READ_IN_PART]: "Mine" });
    expect(text("card-description")).toBe("Mine");
  });

  it("follows bb writing another text into the same node, either way", async () => {
    start(card("card", NAME, OTHER));
    const node = document.getElementById("card-description")!.firstChild as Text;
    expect(node.data).toBe(translated(OTHER));
    node.data = READ_IN_PART;
    await vi.waitFor(() => expect(text("card-description")).toBe(READ_IN_PART));
    node.data = OTHER;
    await vi.waitFor(() => expect(text("card-description")).toBe(translated(OTHER)));
  });

  it("keeps a description on a card added later as written", async () => {
    start(`<main id="list"></main>`);
    document.getElementById("list")!.insertAdjacentHTML("beforeend", card("late", NAME, READ_IN_PART));
    await vi.waitFor(() => expect(hint("late-open")).not.toMatch(/ details$/));
    expect(text("late-description")).toBe(READ_IN_PART);
  });
});

describe("compilePluginNames with descriptions (#391)", () => {
  it("knows the descriptions it was given, normalized, however short, and no empty one", () => {
    const rules = compilePluginNames([], undefined, [`  ${READ_IN_PART.replace(" ", "\u00a0 ")}`, "Short one.", " "]);
    expect(rules?.describes(READ_IN_PART)).toBe(true);
    expect(rules?.describes("Short one.")).toBe(true);
    expect(rules?.describes("")).toBe(false);
    expect(rules?.size).toBe(0);
    expect(rules?.has(READ_IN_PART)).toBe(false);
  });

  it("is null without names or descriptions, so the translator takes no extra step", () => {
    expect(compilePluginNames([], undefined, [])).toBeNull();
  });
});
