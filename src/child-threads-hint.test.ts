// @vitest-environment jsdom
/**
 * The toggle of the child threads card above a thread's composer (#270), in
 * bb 0.52.0's markup (thread-detail: the card's header button,
 * `uY.childThreads.toggle`): its `aria-label` "3 active child threads", or,
 * while a child waits for an answer and the card is folded, "3 active child
 * threads, needs input: <child's title>: <question>". bb's words are
 * translated; the title and the question stay exactly as written, at any
 * length and on any number of lines.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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

const COUNT = "{n} active child thread|{n} active child threads";
const WAITING = "{n} active child thread, needs input: {name}|{n} active child threads, needs input: {name}";
const TOGGLE = "thread-prompt-banner-child-threads-toggle";

const active = (count: number) => `${count} active ${count === 1 ? "child thread" : "child threads"}`;

/** What waits: the child's title and the question, as bb puts them in the hint (`${title}: ${question}`). */
interface Waiting {
  readonly title: string;
  readonly question: string;
}

/** The toggle's classes (`Po("active", …)`), as bb 0.52.0 renders them. */
const TOGGLE_CLASS =
  "bg-background/70 shadow-xs ring-1 ring-border/60 flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-none px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-background/80 group/disclosure";

/**
 * The child threads card (bb 0.52.0 thread-detail, read live): the header's
 * toggle, its icon (`hY`, with "Needs input" while a child waits), then
 * "Active child threads" or, while a child waits and the card is folded,
 * the child's title and question (`mY`), then the count (`yo`); the body
 * it controls, with the card's collapse button.
 */
function childThreadsCard(count: number, waiting: Waiting | null = null) {
  const hint = waiting === null ? active(count) : `${active(count)}, needs input: ${waiting.title}: ${waiting.question}`;
  const label =
    waiting === null
      ? `<span id="active" class="bb-motion-shine text-foreground min-w-0 flex-1 truncate text-left font-normal" data-motion="shine">Active child threads</span>`
      : `<span class="flex min-w-0 flex-1 text-left"><span class="flex min-w-0 flex-1 items-baseline">` +
        `<span class="min-w-0 max-w-[70%] shrink-0 truncate text-foreground"><span class="bb-thread-title" title="${escape(waiting.title)}">` +
        `<span class="truncate whitespace-pre">${escape(waiting.title)}</span></span></span>` +
        `<span class="shrink-0 whitespace-pre text-foreground">: </span>` +
        `<span id="question" title="${escape(waiting.question)}" class="min-w-0 flex-1 truncate text-muted-foreground">${escape(waiting.question)}</span></span></span>`;
  return (
    `<section aria-label="Child threads"><button type="button" id="${TOGGLE}" aria-expanded="${waiting === null}"` +
    ` aria-controls="thread-prompt-banner-child-threads-body" aria-label="${escape(hint)}" class="${TOGGLE_CLASS}">` +
    `<span class="relative mr-1 inline-flex shrink-0"><svg class="size-3.5 text-muted-foreground" aria-hidden="true" data-icon="ChildThread" data-icon-root=""></svg>` +
    `<span class="absolute -bottom-1.5 -right-1.5 inline-flex rounded-full bg-background"><svg class="size-3 text-foreground/80" aria-label="Needs input" data-icon="CircleQuestion" data-icon-root=""></svg></span></span>` +
    label +
    `<span class="ml-auto mr-px flex w-6 shrink-0 items-center justify-center"><span class="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-surface-recessed px-1 text-2xs leading-none tabular-nums text-subtle-foreground">${count}</span></span></button>` +
    `<div id="thread-prompt-banner-child-threads-body" role="region" aria-labelledby="${TOGGLE}"><div></div>` +
    `<button type="button" id="card-collapse" aria-expanded="true" aria-controls="thread-prompt-banner-child-threads-body"` +
    ` aria-label="Collapse ${active(count).replace(" active", "")}" class="rounded-none"></button></div></section>`
  );
}

describe.each(REGISTRY)("the child threads card's toggle (#270) in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hint = () => document.getElementById(TOGGLE)!.getAttribute("aria-label");
  /** The language's hint for `count` with `tail` (the title and the question) put in as written. */
  const waitingHint = (count: number, tail: string) => {
    const english = `${active(count)}, needs input: Q`;
    expect(templates.match(english)?.template).toBe(WAITING);
    const translated = templates.translate(english)!;
    expect(translated.endsWith("Q")).toBe(true);
    return `${translated.slice(0, -1)}${tail}`;
  };

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  const settle = async () => {
    await Promise.resolve();
    translator!.flush();
  };

  it.each([1, 2, 3, 5, 12, 21])("translates the count of %i active child threads", (count) => {
    start(childThreadsCard(count));
    expect(templates.match(active(count))?.template).toBe(COUNT);
    expect(hint()).toBe(templates.translate(active(count)));
    expect(hint()).not.toBe(active(count));
    expect(hint()).toContain(String(count));
    // The card's other labels as before.
    expect(document.getElementById("card-collapse")!.getAttribute("aria-label")).toBe(
      translateValue(dictionary, `Collapse ${active(count).replace(" active", "")}`, templates),
    );
    expect(document.getElementById("active")!.textContent).toBe(translateValue(dictionary, "Active child threads", templates));
  });

  it.each<[string, Waiting]>([
    ["a short one", { title: "Fix the login", question: "Run the migration?" }],
    ["a title with a colon", { title: "Release: 0.12", question: "Tag it now?" }],
    ["a question with bb's words", { title: "Cleanup", question: "Cancel" }],
    ["bb's own prompt as the question", { title: "Plan", question: "Plan ready for review" }],
    ["a question that reads like bb's hint", { title: "Nested", question: "2 active child threads, needs input: A: B" }],
    ["replacement patterns", { title: "$& and $1", question: "$' or $`?" }],
    ["a title of a number", { title: "3 child", question: "Proceed?" }],
    ["spaces kept", { title: "Two  spaces", question: "Keep\u00a0this?" }],
  ])("translates bb's words around %s, keeping the title and the question", (_, waiting) => {
    start(childThreadsCard(3, waiting));
    const tail = `${waiting.title}: ${waiting.question}`;
    expect(hint()).toBe(waitingHint(3, tail));
    expect(hint()!.endsWith(tail)).toBe(true);
    expect(hint()).not.toMatch(/^3 active/);
  });

  it("keeps a long question and one on several lines whole", () => {
    const long = { title: "Migrate the database", question: `${"Should I drop the old table first? ".repeat(20).trim()}` };
    start(childThreadsCard(1, long));
    expect(`${active(1)}, needs input: ${long.title}: ${long.question}`.length).toBeGreaterThan(600);
    expect(hint()).toBe(waitingHint(1, `${long.title}: ${long.question}`));

    translator!.stop();
    const lines = { title: "Deploy", question: "Which one?\n- staging\n- production" };
    start(childThreadsCard(2, lines));
    expect(hint()).toBe(waitingHint(2, `${lines.title}: ${lines.question}`));
    expect(hint()).toContain("\n- staging\n- production");
  });

  it("leaves the same hint English on any other element", () => {
    const long = `${active(3)}, needs input: Deploy: ${"Which one? ".repeat(40).trim()}`;
    const lines = `${active(3)}, needs input: Deploy: Which one?\nstaging`;
    start(`<button id="other" aria-label="${escape(long)}"></button><button id="lines" aria-label="${escape(lines)}"></button>`);
    expect(document.getElementById("other")!.getAttribute("aria-label")).toBe(long);
    expect(document.getElementById("lines")!.getAttribute("aria-label")).toBe(lines);
  });

  it("reads the hint again when bb writes it anew, and gives the English back on stop", async () => {
    const running = start(childThreadsCard(3, { title: "Fix the login", question: "Run the migration?" }));
    const toggle = document.getElementById(TOGGLE)!;
    expect(hint()).toBe(waitingHint(3, "Fix the login: Run the migration?"));
    // The child got its answer: bb writes the count alone.
    toggle.setAttribute("aria-label", active(2));
    await settle();
    expect(hint()).toBe(templates.translate(active(2)));
    // Another child waits.
    toggle.setAttribute("aria-label", `${active(2)}, needs input: Docs: Which page?`);
    await settle();
    expect(hint()).toBe(waitingHint(2, "Docs: Which page?"));
    running.stop();
    translator = null;
    expect(hint()).toBe(`${active(2)}, needs input: Docs: Which page?`);
  });

  it("lets the user's own entry for the whole hint win", () => {
    const english = `${active(3)}, needs input: Fix the login: Run the migration?`;
    start(childThreadsCard(3, { title: "Fix the login", question: "Run the migration?" }), { [english]: "Mine" });
    expect(hint()).toBe("Mine");
  });
});
