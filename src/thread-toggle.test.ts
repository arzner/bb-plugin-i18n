// @vitest-environment jsdom
/**
 * Two buttons of bb 0.52 that can read the same (#154): the child threads
 * card's "Collapse {n} child threads" and the sidebar's toggle of a thread
 * with children, "Collapse <title> threads". A thread titled "3 child" gives
 * the toggle the card's words; the toggle keeps the title whole, the card
 * keeps its count, in every language of the registry.
 */
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CHILD_THREADS = "Collapse {n} child thread|Collapse {n} child threads";

/**
 * The toggle of a thread's row (bb 0.52 thread-list's `Ur`): the row's
 * folding button, beside the title, with `data-sidebar-rename-anchor`.
 */
const toggle = (title: string, collapsed: boolean, id: string) =>
  `<button type="button" id="${id}-toggle" data-sidebar-rename-anchor="" aria-expanded="${!collapsed}"` +
  ` aria-label="${collapsed ? "Expand" : "Collapse"} ${escape(title)} threads" class="relative z-10 inline-flex size-5">` +
  `<svg data-icon="ChevronRight" aria-hidden="true"></svg></button>`;

/** bb's ThreadTitle in a row. */
const threadTitle = (title: string, id: string) =>
  `<span id="${id}-title" class="bb-thread-title" title="${escape(title)}"><span class="truncate whitespace-pre">${escape(title)}</span></span>`;

/**
 * A thread's row in the sidebar as bb 0.52's thread-list renders it for a
 * thread with child threads: the link over the row, the title, the toggle,
 * and the row's menu (a Radix trigger: `aria-expanded`, no marker).
 */
const threadRow = (title: string, { collapsed = false, id = "t1" }: { collapsed?: boolean; id?: string } = {}) =>
  `<div data-sidebar-rename-row="" id="${id}-row">` +
  `<a id="${id}-link" href="/threads/${id}" draggable="false" data-sidebar-thread-shortcut-target=""` +
  ` data-sidebar-thread-id="${id}" data-sidebar-rename-anchor="" aria-label="Open ${escape(title)}" class="absolute inset-0"></a>` +
  `<span class="contents"><span id="${id}-name" class="pointer-events-none relative flex min-w-0 items-center self-stretch">` +
  threadTitle(title, id) +
  `</span>${toggle(title, collapsed, id)}</span>` +
  `<span data-sidebar-thread-trailing=""><button type="button" id="${id}-menu" aria-label="Thread actions"` +
  ` aria-haspopup="menu" aria-expanded="false" data-thread-actions-trigger=""></button></span></div>`;

/**
 * The child threads card of a thread (bb 0.52 thread-detail): its collapse
 * button at the bottom of the card's body, which it controls.
 */
const childThreadsCard = (count: number) =>
  `<section aria-label="Child threads"><button type="button" id="thread-prompt-banner-child-threads-toggle"` +
  ` aria-expanded="true" aria-controls="thread-prompt-banner-child-threads-body" aria-label="${count} active child threads"></button>` +
  `<div id="thread-prompt-banner-child-threads-body" role="region"><div></div>` +
  `<button type="button" id="card-collapse" aria-expanded="true" aria-controls="thread-prompt-banner-child-threads-body"` +
  ` aria-label="Collapse ${count} ${count === 1 ? "child thread" : "child threads"}" class="rounded-none">` +
  `<svg data-icon="ChevronUp" aria-hidden="true"></svg></button></div></section>`;

describe.each(REGISTRY)("the child threads card and a thread's sidebar toggle in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const label = (id: string) => document.getElementById(id)!.getAttribute("aria-label");
  /** The language's template for a sidebar row's hint, with `title` put in as written. */
  const named = (english: "Collapse {name} threads" | "Expand {name} threads", title: string) => {
    const entry = PATTERNS[locale].find((found) => found.en === english);
    if (entry === undefined) throw new Error(`${locale} has no "${english}"`);
    return entry.text.replace("{name}", () => title);
  };

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      nameHints: nameHintsFor(locale),
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  const settle = async () => {
    await Promise.resolve();
    translator!.flush();
  };

  it("reads a title of a number and a word as the card's count, without the sidebar", () => {
    // The ambiguity itself: the count template has more literal words.
    expect(templates.match("Collapse 3 child threads")?.template).toBe(CHILD_THREADS);
    expect(templates.match("Collapse 1 child threads")?.template).toBe(CHILD_THREADS);
  });

  it.each([1, 3, 12])("translates the card's button for %i child threads by its count", (count) => {
    start(childThreadsCard(count));
    const english = `Collapse ${count} ${count === 1 ? "child thread" : "child threads"}`;
    expect(label("card-collapse")).toBe(templates.translate(english));
    expect(templates.match(english)?.template).toBe(CHILD_THREADS);
    expect(label("card-collapse")).not.toBe(english);
  });

  it.each(["3 child", "1 child", "12 child", "3  child", "1,024 child"])("keeps the title %j whole in the sidebar's toggle", (title) => {
    start(threadRow(title) + threadRow(title, { collapsed: true, id: "t2" }));
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", title));
    expect(label("t1-toggle")).toContain(title);
    expect(label("t1-toggle")).not.toBe(translateValue(dictionary, `Collapse ${title} threads`, templates));
    expect(label("t2-toggle")).toBe(named("Expand {name} threads", title));
    // The row's other hints are as before: its link by the thread's name
    // hints, its menu by bb's entry.
    expect(label("t1-link")).toBe(nameHintsFor(locale)!.translate("thread", `Open ${title}`, title));
    expect(label("t1-menu")).toBe(translateValue(dictionary, "Thread actions"));
  });

  it("translates both on one page: the card by its count, the toggle by the title", () => {
    start(threadRow("3 child") + childThreadsCard(3));
    expect(label("card-collapse")).toBe(templates.translate("Collapse 3 child threads"));
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", "3 child"));
    expect(label("t1-toggle")).not.toBe(label("card-collapse"));
  });

  it.each(["Fix the login bug", "frontend", "Expand 1", "3", "3 child\u00a0x", "$&", "$1 child"])(
    "translates the toggle of a thread titled %j as before",
    (title) => {
      start(threadRow(title) + threadRow(title, { collapsed: true, id: "t2" }));
      expect(label("t1-toggle")).toBe(translateValue(dictionary, `Collapse ${title} threads`, templates));
      expect(label("t1-toggle")).toBe(named("Collapse {name} threads", title));
      expect(label("t2-toggle")).toBe(named("Expand {name} threads", title));
    },
  );

  it.each([
    ["threads", false],
    ["threads", true],
    ["Collapse", false],
    ["Expand", true],
    // Overlapping places: the title stands from the first word and from the second.
    ["Collapse Collapse", false],
    ["Expand Expand", true],
    ["threads threads", false],
  ] as const)("keeps a title %j that is also one of the hint's words (collapsed: %s)", (title, collapsed) => {
    start(threadRow(title, { collapsed }));
    const english = `${collapsed ? "Expand" : "Collapse"} ${title} threads`;
    expect(label("t1-toggle")).toBe(named(collapsed ? "Expand {name} threads" : "Collapse {name} threads", title));
    expect(label("t1-toggle")).not.toBe(english);
  });

  it("reads a thread's toggle by its title and a group's toggle by its name, in a section", () => {
    // A section's header (bb 0.52's thread-list) with a thread row inside:
    // the group's toggle and menu carry the same marker and `aria-expanded`.
    start(
      `<div data-sidebar-sticky-group="" data-sidebar-rename-row="" data-sidebar-section-id="sec_1">` +
        `<div data-sidebar="group-label"><span><span title="3 child">3 child</span>` +
        `<button type="button" id="sec-toggle" data-sidebar-rename-anchor="" aria-expanded="true" aria-label="Collapse 3 child section"></button></span>` +
        `<span><button type="button" id="sec-menu" data-sidebar-rename-anchor="" aria-haspopup="menu" aria-expanded="false"` +
        ` aria-label="3 child section actions"></button></span></div>` +
        `<div class="mt-1">${threadRow("3 child")}</div></div>`,
    );
    const entry = (english: string) => PATTERNS[locale].find((found) => found.en === english)!.text;
    expect(label("sec-toggle")).toBe(entry("Collapse {name} section").replace("{name}", "3 child"));
    expect(label("sec-menu")).toBe(entry("{name} section actions").replace("{name}", "3 child"));
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", "3 child"));
  });

  it("translates bb's own group by its entries, its toggle and menu included", () => {
    start(
      `<div data-sidebar-sticky-group="" data-sidebar-rename-row="">` +
        `<div data-sidebar="group-label"><span><span title="Threads">Threads</span>` +
        `<button type="button" id="own-toggle" data-sidebar-rename-anchor="" aria-expanded="true" aria-label="Collapse Threads section"></button></span>` +
        `<span><button type="button" id="own-menu" data-sidebar-rename-anchor="" aria-haspopup="menu" aria-expanded="false"` +
        ` aria-label="Threads actions"></button></span></div>` +
        `<div class="mt-1">${threadRow("Threads")}</div></div>`,
    );
    expect(label("own-toggle")).toBe(translateValue(dictionary, "Collapse Threads section"));
    expect(label("own-menu")).toBe(translateValue(dictionary, "Threads actions"));
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", "Threads"));
  });

  it.each(["3\u2028child", "3\nchild"])("leaves the toggle of a title on two lines (%j) English in both states", (title) => {
    // A `{name}` holds one line; no template puts such a title back, and
    // the card's count template does not read it either.
    start(threadRow(title) + threadRow(title, { collapsed: true, id: "t2" }));
    expect(label("t1-toggle")).toBe(`Collapse ${title} threads`);
    expect(label("t2-toggle")).toBe(`Expand ${title} threads`);
  });

  it("keeps the row's menu bb's in a thread titled like it", () => {
    start(threadRow("Thread"));
    expect(label("t1-menu")).toBe(translateValue(dictionary, "Thread actions"));
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", "Thread"));
  });

  it("reads the toggle again when bb renames the thread or folds it", async () => {
    start(threadRow("frontend"));
    const button = document.getElementById("t1-toggle")!;
    const title = document.getElementById("t1-title")!;
    // Renamed to "3 child": bb writes the title and the toggle's hint.
    title.setAttribute("title", "3 child");
    button.setAttribute("aria-label", "Collapse 3 child threads");
    await settle();
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", "3 child"));
    // Folded: bb writes the other hint.
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Expand 3 child threads");
    await settle();
    expect(label("t1-toggle")).toBe(named("Expand {name} threads", "3 child"));
    // Renamed again, to a plain title.
    title.setAttribute("title", "frontend");
    button.setAttribute("aria-label", "Expand frontend threads");
    await settle();
    expect(label("t1-toggle")).toBe(named("Expand {name} threads", "frontend"));
  });

  it("reads the toggle again when the title comes back after a rename", async () => {
    // While the title is being edited, bb shows an input in its place: the
    // row shows no title, and a hint bb writes then reads as it can (the
    // toggle is hidden meanwhile).
    start(threadRow("3 child", { collapsed: true }));
    const name = document.getElementById("t1-name")!;
    const button = document.getElementById("t1-toggle")!;
    name.innerHTML = `<input value="3 child">`;
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-label", "Collapse 3 child threads");
    await settle();
    expect(label("t1-toggle")).toBe(templates.translate("Collapse 3 child threads"));
    // The rename given up: the title returns, the hint stays as it is.
    name.innerHTML = threadTitle("3 child", "t1");
    await settle();
    expect(label("t1-toggle")).toBe(named("Collapse {name} threads", "3 child"));
  });

  it("gives the user's own entry for the whole hint its say (#191)", () => {
    start(threadRow("3 child"), { "Collapse 3 child threads": "Mine" });
    expect(label("t1-toggle")).toBe("Mine");
  });

  it("restores bb's English when the language is switched off", () => {
    start(threadRow("3 child") + childThreadsCard(3));
    translator!.stop();
    translator = null;
    expect(label("t1-toggle")).toBe("Collapse 3 child threads");
    expect(label("card-collapse")).toBe("Collapse 3 child threads");
  });
});
