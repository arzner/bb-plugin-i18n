// @vitest-environment jsdom
/**
 * #353 on bb 0.52.0's markup, in every language:
 *
 * - the labels around one name that bb writes in one place, translated by
 *   that place's name hints only, the name whole as the place shows it: a
 *   panel tab's close button, a card's fold button, a queued message's
 *   sender, a question's answer field, the notice of a disconnected
 *   machine, an item of a menu or a palette that names an app or a server;
 * - the descriptions of background tasks and the title of a message's
 *   sender in the outline, read whole in the hints that hold them;
 * - a person's or an agent's words in the thread's outline, the to-do
 *   list, the plan, a question's history and a child's question, kept;
 * - the developer plugins' own labels, which no template reads (#350).
 */
import { afterEach, describe, expect, it } from "vitest";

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

/** Sentences a person or an agent may write that read like bb's labels (queue-background-content.test.ts). */
const CAUGHT: readonly string[] = [
  "The preview didn't load.",
  "Open README.md in editor",
  "Waiting for PostgreSQL to be ready",
  "On Monday we ship it",
  "Ran the migrations",
];
const SENTENCES: readonly string[] = [...CAUGHT, "Running tests", "Switch to the main branch", "The VPN got disconnected", "Settings"];

/** Names that read like bb's words: a label, another template's end or start (the reviews of #349). */
const NAMES: readonly string[] = [
  "disconnected",
  "README (empty)",
  "search",
  "draft image preview",
  "Previous tab actions",
  "Settings",
  "Running tests",
  "Open README.md in editor",
];

/**
 * A tab of a thread's panel (tab-pill `b` with its close button `x`): a
 * file's preview in the full strip (`max-md:pointer-coarse:pl-3.5`, a name
 * kept as written) or one of bb's own tabs.
 */
const panelTab = (label: string, file: boolean) =>
  `<div data-tab-pill="" class="group/tab-pill relative inline-flex h-7 shrink-0 items-center rounded-md">` +
  `<button type="button" aria-pressed="true" class="flex h-full min-w-0 items-center rounded-md pl-1.5 pr-2${file ? " max-md:pointer-coarse:pl-3.5" : ""}">` +
  `<span class="inline-flex size-4 shrink-0 items-center justify-center mr-1.5"><svg data-icon="${file ? "File" : "Terminal"}" aria-hidden="true"></svg></span>` +
  `<span id="tab-label" class="truncate max-w-[160px]" title="${escape(label)}">${escape(label)}</span></button>` +
  `<button type="button" id="tab-close" aria-label="Close ${escape(label)}" data-tab-pill-close="true" class="pointer-events-none absolute left-1 top-1/2 z-10">` +
  `<span class="inline-flex size-full items-center justify-center rounded-sm"><svg data-icon="X" aria-hidden="true"></svg></span></button></div>`;

/** A plugin's card that folds (plugin-frontend `n6`, `m3`, `n3`): its toggle with the title, its body, the fold button. */
const pluginCard = (title: string) =>
  `<section aria-label="${escape(title)}" class="overflow-hidden" style="min-height: 32px;">` +
  `<div role="group" aria-label="${escape(title)} controls" class="flex w-full items-stretch rounded-none px-0 py-0">` +
  `<button type="button" id="card-toggle" aria-expanded="true" aria-controls="card-body" aria-label="${escape(title)}" class="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-1.5">` +
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center size-3.5" data-motion="shine"><svg data-icon="ListTodo" aria-hidden="true"></svg></span>` +
  `<span id="card-title" class="bb-motion-shine min-w-0 flex-1 truncate text-left" data-motion="shine">${escape(title)}</span>` +
  `<svg data-icon="ChevronDown" aria-hidden="true"></svg></button></div>` +
  `<section id="card-body" role="region" aria-labelledby="card-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="px-3 pb-2.5 pt-2"><p class="text-xs">Body</p></div>` +
  `<div class="px-1 pb-1"><button type="button" id="card-fold" aria-expanded="true" aria-controls="card-body" aria-label="Collapse ${escape(title)}"><svg data-icon="ChevronUp" aria-hidden="true"></svg></button></div>` +
  `</div></section></section>`;

/** The agent's to-do list (thread-detail `PX`): bb's toggle with the count, the items, the fold button. */
const todoCard = (item: string) =>
  `<section aria-label="To-do list" class="overflow-hidden" style="min-height: 32px;"><div class="flex items-center">` +
  `<button type="button" id="thread-todo-card-toggle" aria-expanded="true" aria-controls="thread-todo-card-body" aria-label="To-do list: 0 of 1 item complete">` +
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center size-3.5"><svg data-icon="ListTodo" aria-hidden="true"></svg></span>` +
  `<span id="todo-count" class="bb-motion-shine min-w-0 flex-1 truncate text-left" data-motion="shine">0/1 complete</span><svg data-icon="ChevronDown" aria-hidden="true"></svg></button></div>` +
  `<section id="thread-todo-card-body" role="region" aria-labelledby="thread-todo-card-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><ul class="flex flex-col gap-1 px-3 py-2"><li class="flex min-w-0 items-center gap-2 text-xs"><span class="inline-flex size-3.5"><svg data-icon="Circle" aria-hidden="true"></svg></span>` +
  `<span id="todo-item" class="min-w-0 flex-1 truncate" title="${escape(item)}">${escape(item)}</span></li></ul>` +
  `<div class="px-1 pb-1"><button type="button" id="todo-fold" aria-expanded="true" aria-controls="thread-todo-card-body" aria-label="Collapse to-do list"><svg data-icon="ChevronUp" aria-hidden="true"></svg></button></div>` +
  `</div></section></section>`;

/** A plan's steps and explanation in the timeline (thread-detail `ZV`, `QV`). */
const planSteps = (explanation: string, step: string) =>
  `<div class="space-y-2"><p id="plan-explanation" class="text-xs text-muted-foreground">${escape(explanation)}</p>` +
  `<ul class="space-y-1" data-testid="plan-steps-body"><li class="flex min-w-0 items-center gap-2 text-xs" data-plan-step-status="active"><svg data-icon="Square" aria-hidden="true"></svg>` +
  `<span id="plan-step" class="bb-motion-shine min-w-0 flex-1 truncate" data-motion="shine" title="${escape(step)}">${escape(step)}</span></li></ul></div>`;

/** Plan mode's card with the person's prompt (thread-detail `LX` in plugin-frontend's card). */
const planCard = (prompt: string) =>
  pluginCard("Plan").replace(
    `<p class="text-xs">Body</p>`,
    `<p id="plan-prompt" class="whitespace-pre-wrap text-xs leading-relaxed text-foreground/90" title="${escape(prompt)}">${escape(prompt.length === 0 ? "No prompt text." : prompt)}</p>`,
  );

/** An answered question's history (thread-detail `uV`, `dV`): the question, the options picked, the text typed; bb's "No answer". */
const questionHistory = (question: string, picked: string, typed: string) =>
  `<div class="space-y-3 text-xs leading-snug"><div><div id="qh-question" class="text-subtle-foreground">${escape(question)}</div>` +
  `<div class="mt-0.5 text-foreground"><div id="qh-picked">${escape(picked)}</div><div id="qh-typed" class="whitespace-pre-wrap">${escape(typed)}</div></div></div>` +
  `<div><div class="text-subtle-foreground">Second question</div><div id="qh-none" class="mt-0.5 text-subtle-foreground">No answer</div></div></div>`;

/** The thread's outline (ThreadOutline): a message's preview, and one an agent's thread sent, with its title. */
const outline = (message: string, sender: string) =>
  `<div data-thread-toc="true" class="flex flex-col"><div class="flex items-center gap-1 pb-1">` +
  `<button type="button" id="toc-agent" aria-pressed="false">Agent messages</button><button type="button" aria-pressed="true">Your messages</button></div>` +
  `<ul class="flex flex-col"><li><button type="button" class="flex w-full cursor-pointer rounded-md px-2 py-1.5 text-left"><span class="text-xs leading-snug text-muted-foreground">` +
  `<span id="toc-preview" class="line-clamp-2">${escape(message)}</span></span></button></li>` +
  `<li><button type="button" class="flex w-full cursor-pointer rounded-md px-2 py-1.5 text-left"><span class="text-xs leading-snug text-muted-foreground"><span class="flex min-w-0 items-start gap-1">` +
  `<span id="toc-sender" class="prompt-mention-pill inline-flex max-w-32 shrink-0" title="Thread: ${escape(sender)}"><svg data-icon="ChildThread" class="size-3 shrink-0" aria-hidden="true"></svg>` +
  `<span id="toc-sender-name" class="truncate">${escape(sender)}</span></span><span id="toc-sent" class="line-clamp-2 min-w-0">${escape(message)}</span></span></span></button></li></ul></div>`;

/** The child threads card's toggle while a child waits for an answer (thread-detail `mY`): its title, then its prompt. */
const childQuestion = (title: string, prompt: string) =>
  `<button type="button" id="child-toggle" aria-expanded="false" aria-label="1 active child thread, needs input: ${escape(title)}: ${escape(prompt)}">` +
  `<span class="flex min-w-0 flex-1 text-left"><span class="flex min-w-0 flex-1 items-baseline"><span class="min-w-0 max-w-[70%] shrink-0 truncate text-foreground">` +
  `<span class="bb-thread-title truncate" title="${escape(title)}">${escape(title)}</span></span><span class="shrink-0 whitespace-pre text-foreground">: </span>` +
  `<span id="child-prompt" title="${escape(prompt)}" class="min-w-0 flex-1 truncate text-muted-foreground">${escape(prompt)}</span></span></span></button>`;

/** A queued message's row with its sender (QueuedMessagesList `Ut`): a thread's mention, or bb's "Agent". */
const queuedSender = (sender: string, mention: boolean) =>
  `<ul><li data-queued-message-row="" class="group/dispatch-row relative"><div class="flex items-center gap-1.5"><div class="min-w-0 flex-1 py-1 py-1.5">` +
  `<div class="flex min-w-0 items-center gap-1"><div class="min-w-0 flex-1 overflow-hidden text-foreground" title="Ship it"><span>Ship it</span></div></div>` +
  `<div data-queued-message-metadata="" class="mt-0.5 flex min-w-0 items-center gap-1 text-2xs text-subtle-foreground">` +
  `<span id="sender" data-queued-message-sender="" class="inline-flex min-w-0 items-center gap-1" title="From ${escape(sender)}"><span class="shrink-0">From</span>` +
  (mention
    ? `<span class="flex min-w-0 [&amp;>.prompt-mention-pill]:text-2xs"><span class="prompt-mention-pill inline-flex" data-prompt-mention="true"><svg data-icon="ChildThread" aria-hidden="true"></svg><span>${escape(sender)}</span></span></span>`
    : `<span class="min-w-0 truncate">${escape(sender)}</span>`) +
  `</span></div></div></div></li></ul>`;

/** The notice at the end of a thread's timeline while its machine is disconnected (thread-detail `yG`, `m$`). */
const hostNotice = (text: string) =>
  `<div class="flex min-w-0 flex-col gap-1"><div id="notice" class="px-2 text-sm text-muted-foreground mt-4 text-destructive">${escape(text)}</div></div>`;

/** A file's open menu (Radix, a portal), the command palette's options (CommandPaletteBody). */
const openMenu = (items: readonly string[]) =>
  `<div role="menu">${items.map((item, index) => `<div role="menuitem" id="item-${index}" tabindex="-1"><svg data-icon="Code" aria-hidden="true"></svg>${escape(item)}</div>`).join("")}</div>`;
const paletteOption = (title: string) =>
  `<div role="listbox"><div id="option" role="option" aria-selected="false" data-palette-action-kind="terminal" class="flex min-h-8 w-full"><span class="min-w-0 truncate">${escape(title)}</span></div></div>`;

describe.each(REGISTRY)("names in their places and words kept on a thread's screen in %s (#353)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translate = (english: string) => translateValue(dictionary, english, templates);
  const byId = (id: string) => document.getElementById(id)!;

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }
  function restart(markup: string) {
    translator?.stop();
    translator = null;
    start(markup);
  }

  /** The place's entry around `name` kept whole, shown as `shown`. */
  function expectPlaced(output: string | null, place: Parameters<typeof hints.translate>[0], english: string, name: string, shown = name) {
    const expected = hints.translate(place, english, name, shown);
    expect(expected, english).not.toBeNull();
    expect(output, english).toBe(expected);
    expect(output, english).toContain(shown);
  }

  it.each(NAMES)("closes a file's tab %j by its name, whole", (name) => {
    start(panelTab(name, true));
    expect(byId("tab-label").textContent).toBe(name);
    expectPlaced(byId("tab-close").getAttribute("aria-label"), "panel-tab", `Close ${name}`, name);
  });

  it("closes bb's own tab by its label as the tab shows it", () => {
    start(panelTab("Terminal", false));
    const shown = translate("Terminal") ?? "Terminal";
    expect(byId("tab-label").textContent).toBe(shown);
    expectPlaced(byId("tab-close").getAttribute("aria-label"), "panel-tab", "Close Terminal", "Terminal", shown);
  });

  it.each(NAMES)("folds a plugin's card titled %j by its title as the toggle shows it", (title) => {
    start(pluginCard(title));
    const shown = byId("card-title").textContent!;
    expectPlaced(byId("card-fold").getAttribute("aria-label"), "card", `Collapse ${title}`, title, shown);
  });

  it("folds bb's own cards by their exact entries, and Plan mode's card by its title", () => {
    start(todoCard("Write the tests"));
    expect(byId("todo-fold").getAttribute("aria-label")).toBe(dictionary["Collapse to-do list"]);
    restart(planCard(""));
    expectPlaced(byId("card-fold").getAttribute("aria-label"), "card", "Collapse Plan", "Plan", translate("Plan") ?? "Plan");
    expect(byId("plan-prompt").textContent).toBe(translate("No prompt text."));
  });

  it.each(NAMES)("names a queued message's sender thread %j whole", (sender) => {
    start(queuedSender(sender, true));
    expectPlaced(byId("sender").getAttribute("title"), "queued-sender", `From ${sender}`, sender);
  });

  it("names bb's own sender in the language's words", () => {
    start(queuedSender("Agent", false));
    expectPlaced(byId("sender").getAttribute("title"), "queued-sender", "From Agent", "Agent", dictionary.Agent);
  });

  it.each(["Submit", ...NAMES])("answers the agent's question %j by its short label, whole", (label) => {
    const field = (labels: readonly string[], at: number, id: string) =>
      `<section data-testid="user-question-banner"><div data-question-tabs="">` +
      labels.map((tab, index) => `<div><button type="button" aria-pressed="${index === at}"><span>${escape(tab)}</span></button></div>`).join("") +
      `</div><fieldset><textarea id="${id}" aria-label="${escape(labels[at]!)} answer"></textarea></fieldset></section>`;
    start(field([label], 0, "agent") + field([label, "Question 2"], 1, "bb"));
    expectPlaced(byId("agent").getAttribute("aria-label"), "answer-field", `${label} answer`, label);
    // bb's own short label of the second question keeps its template.
    expect(byId("bb").getAttribute("aria-label")).toBe(translate("Question 2 answer"));
  });

  it.each(NAMES)("tells that the machine %j disconnected, its name whole", (machine) => {
    start(hostNotice(`${machine} disconnected`));
    expectPlaced(byId("notice").textContent, "host-notice", `${machine} disconnected`, machine);
  });

  it("keeps bb's own notice of a thread without a machine to its exact entry", () => {
    start(hostNotice("Host disconnected"));
    expect(byId("notice").textContent).toBe(dictionary["Host disconnected"]);
  });

  it("reads an app's, a viewer's and a server's name in a menu's item and a palette's option", () => {
    start(openMenu(["Open in VS Code", "Open with Markdown preview", "Open with built-in preview", "Open in Settings"]));
    expectPlaced(byId("item-0").textContent, "menu-item", "Open in VS Code", "VS Code");
    expectPlaced(byId("item-1").textContent, "menu-item", "Open with Markdown preview", "Markdown preview");
    expect(byId("item-2").textContent).toBe(dictionary["Open with built-in preview"]);
    expectPlaced(byId("item-3").textContent, "menu-item", "Open in Settings", "Settings");
    restart(paletteOption("Switch to studio-mac disconnected"));
    expectPlaced(byId("option").textContent, "menu-item", "Switch to studio-mac disconnected", "studio-mac disconnected");
  });

  it("names a machine whose name reads like bb's label in its notice, and none in another plugin's picker", () => {
    start(hostNotice("Terminal disconnected") + hostNotice("Provider stream disconnected").replace('id="notice"', 'id="notice-2"'));
    expectPlaced(byId("notice").textContent, "host-notice", "Terminal disconnected", "Terminal");
    expectPlaced(byId("notice-2").textContent, "host-notice", "Provider stream disconnected", "Provider stream");
    // The Tasks plugin's picker of threads is a list of options too, its labels threads' titles.
    restart(
      `<div role="listbox"><div id="picked" role="option" aria-selected="false"><span class="truncate">Switch to the main branch</span></div></div>` +
        openMenu(["Switch to staging"]),
    );
    expect(byId("picked").textContent).toBe("Switch to the main branch");
    expect(byId("item-0").textContent).toBe("Switch to staging");
  });

  it("reads a viewer's name of any length whole", () => {
    // bb takes a file opener's title as its plugin gives it, of any length.
    const viewer = `${"Markdown ".repeat(24)}preview (empty)`;
    expect(`Open with ${viewer}`.length).toBeGreaterThan(220);
    start(openMenu([`Open with ${viewer}`]));
    expectPlaced(byId("item-0").textContent, "menu-item", `Open with ${viewer}`, viewer);
  });

  it("keeps a template of bb's own label that starts like the place's", () => {
    start(openMenu(["Open in editor (⌘ E)"]));
    expect(byId("item-0").textContent).toBe(translate("Open in editor (⌘ E)"));
  });

  it("reads a menu's label for where bb moves it", async () => {
    const settle = async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      translator!.flush();
    };
    start(openMenu(["Open in README (empty)"]) + `<p id="loose">Open in README (empty)</p>` + openMenu(["Open in Zed"]).replace(/item-0/g, "other"));
    const placed = hints.translate("menu-item", "Open in README (empty)", "README (empty)");
    expect(byId("item-0").textContent).toBe(placed);
    // Outside a menu the same words are no app's: read like any label.
    const loose = translate("Open in README (empty)") ?? "Open in README (empty)";
    expect(byId("loose").textContent).toBe(loose);
    // bb moves the item's text into another item: still the app's name, whole.
    const text = byId("item-0").firstChild!.nextSibling as Text;
    byId("other").replaceChildren(text);
    await settle();
    expect(byId("other").textContent).toBe(placed);
    // And a label read outside that bb moves into an item.
    const outside = byId("loose").firstChild as Text;
    byId("item-0").append(outside);
    await settle();
    expect(byId("item-0").textContent).toBe(placed);
    // Back out of the menu it is an ordinary label again.
    byId("loose").append(outside);
    await settle();
    expect(byId("loose").textContent).toBe(loose);
  });

  it("reads none of these labels where the same words are no such place", () => {
    // An agent's description of a command, a person's note: no template reads them by shape.
    for (const english of [
      "Close the database connection",
      "Collapse the two migrations",
      "From now on use pnpm",
      "Give me a short answer",
      "The VPN got disconnected",
      "Open in VS Code and fix the import",
      "Open with care",
      "Switch to the main branch",
      "Running tests",
      "Tomorrow we ship it",
    ]) {
      expect(translate(english), english).toBeNull();
    }
    start(`<p><span id="free">Switch to the main branch</span></p>${hostNotice("disconnected").replace('id="notice" class="', 'id="other" class="text-xs ')}`);
    expect(byId("free").textContent).toBe("Switch to the main branch");
  });

  it.each(SENTENCES)("keeps %j in the outline, the to-do list, the plan and a question's history", (words) => {
    start(outline(words, words) + todoCard(words) + planSteps(words, words) + questionHistory(words, words, words));
    for (const id of ["toc-preview", "toc-sent", "toc-sender-name", "todo-item", "plan-step", "plan-explanation", "qh-question", "qh-picked", "qh-typed"]) {
      expect(byId(id).textContent, id).toBe(words);
    }
    for (const id of ["todo-item", "plan-step"]) expect(byId(id).getAttribute("title"), id).toBe(words);
    // bb's words around them.
    expect(byId("toc-agent").textContent).toBe(translate("Agent messages"));
    expect(byId("todo-count").textContent).toBe(translate("0/1 complete"));
    expect(byId("qh-none").textContent).toBe(translate("No answer"));
    restart(planCard(words));
    expect(byId("plan-prompt").textContent).toBe(words);
    expect(byId("plan-prompt").getAttribute("title")).toBe(words);
  });

  it("translates bb's own words in the outline's preview of a message without text", () => {
    for (const fallback of ["Message", "Image attachment", "File attachment", "3 attachments"]) {
      restart(outline(fallback, "Fix the login page"));
      expect(byId("toc-preview").textContent, fallback).toBe(translate(fallback) ?? fallback);
      expect(translate(fallback), fallback).not.toBeNull();
    }
  });

  it.each(NAMES)("reads the outline's sender thread %j whole in its hint", (sender) => {
    start(outline("Ship it", sender));
    const output = byId("toc-sender").getAttribute("title")!;
    expect(output).toContain(sender);
    expect(output).toBe((translate("Thread: Zebra") ?? "Thread: Zebra").replace("Zebra", sender));
  });

  it.each(SENTENCES)("keeps a child's question %j beside its title", (prompt) => {
    start(childQuestion("Fix the login page", prompt));
    expect(byId("child-prompt").textContent).toBe(prompt);
    expect(byId("child-prompt").getAttribute("title")).toBe(prompt);
  });

  it("translates bb's own prompt of a child's card without a question", () => {
    start(childQuestion("Fix the login page", "User answer requested"));
    expect(byId("child-prompt").textContent).toBe(dictionary["User answer requested"]);
    expect(byId("child-prompt").getAttribute("title")).toBe(dictionary["User answer requested"]);
  });

  it.each([
    "src/app.ts has no changes to expand",
    "draft image preview",
    "Open README.md in editor",
    "Previous tab actions",
  ])("reads a background task's description %j whole in the card's hints", (description) => {
    const stop = (kind: string) =>
      `<span class="flex shrink-0 items-center gap-1 whitespace-nowrap text-subtle-foreground"><span class="tabular-nums">3s</span><span aria-hidden="true">·</span>` +
      `<button type="button" id="stop-${kind.replace(/ /g, "-")}" aria-label="Stop ${kind}: ${escape(description)}">Stop</button></span>`;
    start(
      `<section aria-label="Background commands"><div class="flex items-center rounded-none p-0">` +
        `<div id="row" class="flex min-h-8 w-full min-w-0 cursor-default items-center gap-1.5" aria-label="Background command: ${escape(description)}">` +
        `<span class="flex min-w-0 flex-1 items-center gap-1 text-left"><span class="shrink-0 whitespace-nowrap">Running background command:</span>` +
        `<span class="min-w-0 truncate" title="${escape(description)}">${escape(description)}</span></span>${stop("background command")}</div></div></section>` +
        `<section aria-label="Background scripts"><div class="flex items-center rounded-none p-0">` +
        `<button type="button" id="thread-background-commands-card-toggle" aria-expanded="false" aria-controls="thread-background-commands-card-body" aria-label="Running 2 background scripts: ${escape(description)}">` +
        `<span class="flex min-w-0 flex-1 items-center gap-1 text-left"><span class="min-w-0 truncate font-medium shrink-0">Running 2 background scripts</span><span aria-hidden="true">·</span>` +
        `<span class="min-w-0 truncate" title="${escape(description)}">${escape(description)}</span></span></button>` +
        `<span class="shrink-0 pr-3 text-xs">${stop("background script")}</span></div></section>`,
    );
    for (const [id, english] of [
      ["row", `Background command: ${description}`],
      ["stop-background-command", `Stop background command: ${description}`],
      ["thread-background-commands-card-toggle", `Running 2 background scripts: ${description}`],
      ["stop-background-script", `Stop background script: ${description}`],
    ] as const) {
      const expected = translate(english.replace(description, "Zebra"))!;
      expect(expected, english).not.toBeNull();
      expect(byId(id).getAttribute("aria-label"), english).toBe(expected.replace("Zebra", description));
    }
  });

  it("keeps a developer plugin's own labels English and translates a label it shares with bb", async () => {
    // "Ran tests" outside reads "Ran {name}"; inside a developer plugin no template reads it.
    expect(translate("Ran tests")).not.toBeNull();
    start(
      `<div data-bb-plugin="plugin-api-docs"><h3 id="docs-title" title="Running &amp; reacting">Running &amp; reacting</h3>` +
        `<button type="button" id="docs-close" title="Close annotation">x</button><span id="docs-ran">Ran tests</span><button type="button" id="docs-submit">Submit</button>` +
        `<div role="listbox"><div id="docs-option" role="option" data-palette-action-kind="terminal"><span class="truncate">Switch to staging</span></div></div>` +
        `<p id="docs-row"><span>Searched</span> <span id="docs-query">for README</span></p></div>` +
        `<div data-bb-plugin="theme-preview"><button type="button" id="preview-close" aria-label="Close navigation preview">x</button>` +
        `<button type="button" id="preview-close-right" aria-label="Close right panel preview">x</button></div>` +
        `<p id="outside"><span id="moving" title="Ran tests">Ran tests</span></p>`,
    );
    expect(byId("docs-title").textContent).toBe("Running & reacting");
    expect(byId("docs-title").getAttribute("title")).toBe("Running & reacting");
    expect(byId("docs-close").getAttribute("title")).toBe("Close annotation");
    expect(byId("docs-ran").textContent).toBe("Ran tests");
    expect(byId("docs-submit").textContent).toBe(dictionary.Submit);
    expect(byId("docs-option").textContent).toBe("Switch to staging");
    expect(byId("docs-query").textContent).toBe("for README");
    expect(byId("preview-close").getAttribute("aria-label")).toBe("Close navigation preview");
    expect(byId("preview-close-right").getAttribute("aria-label")).toBe("Close right panel preview");
    // A label translated outside that bb moves into a developer plugin's page is read there anew.
    const moving = byId("moving");
    expect(moving.textContent).toBe(translate("Ran tests"));
    document.querySelector('[data-bb-plugin="plugin-api-docs"]')!.append(moving);
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
    expect(moving.textContent).toBe("Ran tests");
    expect(moving.getAttribute("title")).toBe("Ran tests");
  });

  it("takes a row of ours apart that bb moves into a developer plugin's page", async () => {
    start(`<div id="docs" data-bb-plugin="plugin-api-docs"></div><p id="row"><span>Searched</span> <span id="query">for README</span></p>`);
    const translated = byId("query").textContent;
    // The row reads outside the plugin (rows.json: "Searched" + "for {name}").
    expect(translated).not.toBe("for README");
    byId("docs").append(byId("row"));
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
    expect(byId("query").textContent).toBe("for README");
  });

  it("protects what the reviews of #349 found and keeps it read by a template elsewhere", () => {
    for (const sentence of CAUGHT) expect(translate(sentence), sentence).not.toBeNull();
  });
});
