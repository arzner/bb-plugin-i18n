// @vitest-environment jsdom
/**
 * #434, on bb 0.52.0's markup in every language: GitHub PR Status's chip in
 * the composer's banner (`Qt` in the badge's link `Ss`) writes the pull
 * request's state after its number, "PR #" + <number> + " · Draft", three
 * texts of their own (React's text nodes for `["PR #", e.number, " · " +
 * label]`). The last one is read by the state's word (its context entry
 * of the plugin, else its exact entry), bb's " · " kept, the number as
 * written; bb writes no " · Open" there (`e.state !== "open"`).
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain } from "./explain.js";
import { PULL_REQUEST_PLUGIN } from "./pull-request-labels.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** The plugin's root, as bb wraps a slot (`div.contents`). */
const root = (inner: string, plugin = PULL_REQUEST_PLUGIN) => `<div data-bb-plugin-root="" data-bb-plugin="${plugin}" class="contents">${inner}</div>`;

/**
 * The badge's link in the composer's banner (`Ss`): its icon (`xo`), then
 * the chip (`Qt`), "PR #", the number and the state, React's three texts
 * (the comments split them as React's markup does).
 */
const link = (id: string, state: string | null, label = `Pull request 12: ${state ?? "Open"}`) =>
  `<a id="${id}" href="https://github.com/acme/app/pull/12" target="_blank" rel="noopener noreferrer" aria-label="${label}" class="flex items-center gap-1.5 text-xs text-muted-foreground no-underline min-w-13 overflow-hidden">` +
  `<span title="${state ?? "Open"}" class="flex h-5 shrink-0 cursor-pointer items-center gap-1 min-w-9"><svg data-icon="GitPullRequestArrow" aria-hidden="true"></svg></span>` +
  `<span id="${id}-chip" class="min-w-0 truncate">PR #<!-- -->12${state === null ? "" : `<!-- --> · ${state}`}</span></a>`;

/**
 * The one pull request's row of a thread's card (`Is` in the SDK's
 * `ThreadContextCardRow`): the status icon, then the label, `Qt` in a
 * span of its own; the row's `title` "<title> (<states>)".
 */
const cardRow = (id: string, state: string) =>
  `<div data-thread-context-card-row-frame="" class="flex h-6.5 w-full min-w-0 items-center rounded-md">` +
  `<button type="button" data-thread-context-card-row="" title="Fix login (${state})" class="flex h-full min-w-0 flex-1 items-center gap-2 px-2 text-left text-xs cursor-pointer text-foreground">` +
  `<span class="flex size-3.5 shrink-0 items-center justify-center text-muted-foreground"><svg></svg></span>` +
  `<span class="min-w-0 flex-1 truncate"><span class="flex min-w-0 items-center gap-1.5"><span id="${id}-chip" class="min-w-0 truncate">PR #<!-- -->12<!-- --> · ${state}</span></span></span></button></div>`;

/** The chip's texts, in order. */
const texts = (id: string) => [...byId(`${id}-chip`).childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => (node as Text).data);

describe.each(REGISTRY)("GitHub PR Status's chip in the composer in %s (#434)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const context = contextFor(locale);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale)!,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** A state as the plugin reads it: its context entry of the plugin, else its exact entry. */
  function word(english: string): string {
    const output = context?.entriesFor(english).find((entry) => entry.condition === "plugin" && entry.value === PULL_REQUEST_PLUGIN)?.text ?? dictionary[english];
    expect(output, english).toBeDefined();
    expect(output, english).not.toBe(english);
    return output!;
  }

  it.each(["Draft", "Merged", "Closed"])("reads the state %j after the number by its word, bb's \" · \" and the number kept", (state) => {
    start(root(link("pr", state)));
    expect(texts("pr")).toEqual(["PR #", "12", ` · ${word(state)}`]);
  });

  it.each(["Draft", "Merged", "Closed"])("reads the state %j in the one pull request's row of a thread's card", (state) => {
    start(root(cardRow("card", state)));
    expect(texts("card")).toEqual(["PR #", "12", ` · ${word(state)}`]);
  });

  it("reads the state where the user's own entry translates bb's \"PR #\"", () => {
    start(root(link("pr", "Draft")), { "PR #": "Запрос #" });
    expect(texts("pr")).toEqual(["Запрос #", "12", ` · ${word("Draft")}`]);
  });

  it("leaves the chip of an open pull request as it is, and a \" · Open\" bb never writes", () => {
    start(root(link("open", null) + link("odd", "Open")));
    expect(texts("open")).toEqual(["PR #", "12"]);
    expect(texts("odd")).toEqual(["PR #", "12", " · Open"]);
  });

  it("reads the state nowhere else: outside the plugin, in another plugin, without bb's \"PR #\", as a first text", () => {
    start(
      link("outside", "Draft") +
        root(link("other", "Draft"), "github") +
        root(`<a href="/x" aria-label="x"><span id="title-chip" class="min-w-0 truncate">Fix login<!-- --> · Draft</span></a>`) +
        root(`<a href="/x" aria-label="x"><span id="first-chip" class="min-w-0 truncate"> · Draft</span></a>`) +
        root(`<p><span id="plain-chip" class="min-w-0 truncate">PR #<!-- -->12<!-- --> · Draft</span></p>`),
    );
    expect(texts("outside")).toEqual(["PR #", "12", " · Draft"]);
    expect(texts("other")).toEqual(["PR #", "12", " · Draft"]);
    expect(texts("title")).toEqual(["Fix login", " · Draft"]);
    expect(texts("first")).toEqual([" · Draft"]);
    expect(texts("plain")).toEqual(["PR #", "12", " · Draft"]);
  });

  it("follows bb: a new state in place, the state gone, the chip moved out of the plugin", async () => {
    start(root(link("pr", "Draft")) + `<div id="away"></div>`);
    const state = byId("pr-chip").lastChild as Text;
    state.data = " · Merged";
    await settle();
    expect(texts("pr")).toEqual(["PR #", "12", ` · ${word("Merged")}`]);
    // bb moves the chip out of the plugin's root: bb's English again.
    byId("away").append(byId("pr"));
    await settle();
    expect(texts("pr")).toEqual(["PR #", "12", " · Merged"]);
  });

  it("lets the user's own entry for the state's text win", () => {
    start(root(link("pr", "Closed")), { "· Closed": "· done" });
    expect(texts("pr")).toEqual(["PR #", "12", " · done"]);
  });

  it("explains the chip's state as the page reads it (bb i18n translate)", () => {
    const reading = explain(locale, " · Merged").nameHints?.find((entry) => entry.place === "pull-request-label");
    expect(reading?.translation).toBe(` · ${word("Merged")}`);
    expect(explain(locale, " · Opened").nameHints ?? []).toEqual([]);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(root(link("pr", "Draft")));
    translator!.stop();
    translator = null;
    expect(texts("pr")).toEqual(["PR #", "12", " · Draft"]);
  });
});
