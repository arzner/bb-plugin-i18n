// @vitest-environment jsdom
/**
 * A person's queued message and an agent's or a script's words where bb
 * 0.52.0 shows them outside a protected area (#353): the `title` of a
 * queued message's cell in its row, the queue while its list loads, and the
 * background work's card above the composer. They stay as written, text and
 * hints, in every language; bb's own words around them are translated.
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

/**
 * Sentences a person or an agent may write that read like one of bb's
 * labels around a word or a name (the reviews of #349): each is read by a
 * template of every language, so only the place keeps it as written.
 */
const CAUGHT: readonly string[] = [
  "The preview didn't load.",
  "Open README.md in editor",
  "Waiting for PostgreSQL to be ready",
  "On Monday we ship it",
  "Ran the migrations",
];

/**
 * More of them, read by no template of a language today (the labels of
 * #353 hold in their places only, "Running {name}" waits for #358); kept as
 * written all the same.
 */
const SENTENCES: readonly string[] = [
  ...CAUGHT,
  "Running tests",
  "Open in VS Code and fix the import",
  "Switch to the main branch",
  "Tomorrow we ship it",
  "The VPN got disconnected",
  "Close the database connection",
  "From now on use pnpm",
  "Collapse the two migrations",
  "Give me a short answer",
  "Settings",
];

/** The row of the `index`-th queued message (QueuedMessagesList `Ut`, `Nt`), its cell as bb writes it. */
function queuedRow(index: number, cell: string): string {
  const n = index + 1;
  return (
    `<li data-queued-message-row="" data-queued-message-id="qm_${n}" class="group/dispatch-row relative border-b border-border/35 px-2.5 py-0.5 last:border-b-0">` +
    `<div class="flex items-center gap-1.5">` +
    `<button type="button" id="reorder-${n}" class="-ml-2 flex h-7 w-5 shrink-0 touch-none items-center justify-center rounded-md px-0.5 text-muted-foreground cursor-grab active:cursor-grabbing" aria-label="Reorder queued message ${n}" aria-roledescription="sortable"><svg data-icon="DragDropVertical" aria-hidden="true"></svg></button>` +
    `<div class="min-w-0 flex-1 py-1"><div class="flex min-w-0 items-center gap-1">${cell}</div></div>` +
    `<div data-queued-message-actions="" class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 items-center gap-0.5 rounded-md opacity-0 transition-opacity md:flex max-md:hidden">` +
    `<button type="button" id="send-${n}" aria-label="Send queued message ${n} now"><svg data-icon="Sent" aria-hidden="true"></svg></button>` +
    `<button type="button" id="edit-${n}" aria-label="Edit queued message ${n}"><svg data-icon="Edit" aria-hidden="true"></svg></button>` +
    `<button type="button" id="delete-${n}" aria-label="Delete queued message ${n}"><svg data-icon="Trash2" aria-hidden="true"></svg></button>` +
    `</div>` +
    `<button type="button" id="actions-${n}" aria-label="Queued message ${n} actions" aria-expanded="false"><svg data-icon="MoreHorizontal" aria-hidden="true"></svg></button>` +
    `</div></li>`
  );
}

/** A message's cell (`Nt`): its `title` and its text the message as typed. */
const messageCell = (id: string, message: string) =>
  `<div id="${id}" class="min-w-0 flex-1 overflow-hidden text-foreground" title="${escape(message)}"><span class="block truncate text-sm leading-5">${escape(message)}</span></div>`;

/** A system notice's cell (`Mt`): bb's icon, the notice's text, the same as its `title`. */
const noticeCell = (id: string, notice: string) =>
  `<div id="${id}" data-queued-message-system-notice="" class="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-foreground" title="${escape(notice)}">` +
  `<svg data-icon="ChildThread" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg><span class="block truncate text-sm leading-5">${escape(notice)}</span></div>`;

/** A retry's cell (`At`): bb's sentence in a span with its `title`, none on the cell. */
const retryCell = (id: string, sentence: string) =>
  `<div class="min-w-0 flex-1 overflow-hidden text-foreground"><span id="${id}" class="block truncate text-sm leading-5" title="${escape(sentence)}">${escape(sentence)}</span></div>`;

/** The queue while its list loads (thread-detail `eQ` in `QZ`): bb's card, its header, a row per message. */
const loadingQueue = (messages: readonly string[]) =>
  `<section aria-label="Queued messages" class="relative z-10 flex min-h-0 flex-col overflow-hidden rounded-xl bg-surface-raised-solid shadow-lift mb-0 pb-4" style="height: 120px;">` +
  `<header class="shrink-0"><div class="flex items-center gap-1 cursor-default hover:bg-transparent border-b border-border/35"><span id="queue" class="font-normal">Queue</span><span class="tabular-nums">${messages.length}</span></div></header>` +
  `<div class="min-h-0 flex-1 overflow-hidden py-1" aria-busy="true">` +
  messages.map((message, index) => `<div class="flex items-center px-3.5 text-xs" style="height: 33px;"><span id="loading-${index}" class="truncate">${escape(message)}</span></div>`).join("") +
  `</div></section>`;

/** bb's timer and Stop button after a background task (`aZ`, `iZ`). */
const stop = (id: string, kind: string, description: string) =>
  `<span class="flex shrink-0 items-center gap-1 whitespace-nowrap text-subtle-foreground"><span class="tabular-nums">12s</span><span aria-hidden="true">·</span>` +
  `<button type="button" id="${id}" class="relative cursor-pointer rounded-sm text-muted-foreground underline decoration-transparent underline-offset-2" aria-label="Stop ${kind}: ${escape(description)}">Stop</button></span>`;

/** The card of one background command in its single row (`cZ` without a toggle, `rZ`). */
const singleTask = (description: string) =>
  `<section aria-label="Background commands" class="overflow-hidden" style="min-height: 32px;"><div class="bb-motion-shine flex items-center rounded-none p-0">` +
  `<div id="single" class="flex min-h-8 w-full min-w-0 cursor-default items-center gap-1.5 rounded-none px-3 py-1.5 text-xs text-foreground" aria-label="Background command: ${escape(description)}">` +
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center size-3.5" data-motion="shine"><svg data-icon="Terminal" aria-hidden="true"></svg></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 text-left"><span id="single-lead" class="shrink-0 whitespace-nowrap text-foreground">Running background command:</span>` +
  `<span id="single-description" class="bb-motion-shine text-foreground min-w-0 truncate" data-motion="shine" title="${escape(description)}">${escape(description)}</span></span>` +
  stop("single-stop", "background command", description) +
  `</div></div></section>`;

/**
 * The card of background scripts with its toggle (`cZ`): collapsed with one
 * task, the toggle shows its description beside the count; expanded, its
 * list shows each task, a script's call and its last notice (`$X`).
 */
const scriptCard = (description: string, call: string, notice: string, expanded: boolean) =>
  `<section aria-label="Background scripts" class="overflow-hidden" style="min-height: 32px;"><div class="bb-motion-shine flex items-center rounded-none p-0">` +
  `<button type="button" id="thread-background-commands-card-toggle" aria-expanded="${expanded}" aria-controls="thread-background-commands-card-body" ` +
  `aria-label="${expanded ? "Running 1 background script" : `Running 1 background script: ${escape(description)}`}" class="flex min-h-8 w-full items-center gap-1.5 px-3 py-1.5 text-xs">` +
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center size-3.5" data-motion="shine"><svg data-icon="Code" aria-hidden="true"></svg></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 text-left"><span id="toggle-count" class="min-w-0 truncate font-medium${expanded ? "" : " shrink-0"}">Running 1 background script</span>` +
  (expanded
    ? ""
    : `<span aria-hidden="true" class="text-foreground">·</span><span id="toggle-description" class="min-w-0 truncate text-foreground" title="${escape(description)}">${escape(description)}</span>`) +
  `</span><svg data-icon="ChevronDown" aria-hidden="true"></svg></button>` +
  (expanded ? "" : `<span class="shrink-0 pr-3 text-xs">${stop("toggle-stop", "background script", description)}</span>`) +
  `</div>` +
  `<section id="thread-background-commands-card-body" role="region" aria-labelledby="thread-background-commands-card-toggle" aria-hidden="${!expanded}" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="flex flex-col gap-0.5 py-1"><div class="flex min-w-0 flex-col">` +
  `<div class="flex min-w-0 gap-1.5 px-3 py-0.5 text-xs items-center"><span class="flex h-[1lh] shrink-0 items-center"><svg data-icon="Code" class="size-3.5 text-muted-foreground/60" aria-hidden="true"></svg></span>` +
  `<span id="list-description" class="min-w-0 flex-1 text-muted-foreground truncate" title="${escape(description)}">${escape(description)}</span>` +
  (expanded ? stop("list-stop", "background script", description) : "") +
  `</div>` +
  (expanded
    ? `<div id="doing" class="ml-5 flex min-w-0 flex-col gap-0.5 pb-1 pr-3 text-xs text-muted-foreground" aria-label="What ${escape(description)} is doing">` +
      `<div class="flex min-w-0 items-baseline gap-1.5"><span id="waiting-lead" class="shrink-0 text-subtle-foreground">Waiting for</span><span id="call" class="min-w-0 truncate font-mono text-2xs" title="${escape(call)}">${escape(call)}</span></div>` +
      `<div class="flex min-w-0 items-baseline gap-1.5"><span id="said-lead" class="shrink-0 text-subtle-foreground">Said</span><span id="notice" class="min-w-0 line-clamp-2 break-words">${escape(notice)}</span></div>` +
      `<pre aria-label="Output of ${escape(description)}" class="max-h-24 font-mono text-2xs">ok</pre></div>`
    : "") +
  `</div></div>` +
  `<div class="px-1 pb-1"><button type="button" id="collapse" aria-expanded="true" aria-controls="thread-background-commands-card-body" aria-label="Collapse background scripts"><svg data-icon="ChevronUp" aria-hidden="true"></svg></button></div>` +
  `</div></section></section>`;

/** The card of background agents, expanded: a row with the agent's model (`eZ`). */
const agentCard = (description: string) =>
  `<section aria-label="Background agents" class="overflow-hidden"><div class="flex items-center rounded-none p-0">` +
  `<button type="button" id="thread-background-commands-card-toggle" aria-expanded="true" aria-controls="thread-background-commands-card-body" aria-label="Running 2 background agents">` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 text-left"><span class="min-w-0 truncate font-medium">Running 2 background agents</span></span></button></div>` +
  `<section id="thread-background-commands-card-body" role="region" aria-labelledby="thread-background-commands-card-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="flex flex-col gap-0.5 py-1"><div class="flex min-w-0 flex-col">` +
  `<div class="flex min-w-0 gap-1.5 px-3 py-0.5 text-xs items-center"><span class="flex h-[1lh] shrink-0 items-center"><svg data-icon="UserRoundPlus" aria-hidden="true"></svg></span>` +
  `<span id="agent-description" class="min-w-0 flex-1 text-muted-foreground truncate" title="${escape(description)}">${escape(description)}</span>` +
  `<span id="agent-model" class="shrink-0 whitespace-nowrap font-mono text-2xs text-subtle-foreground" title="Model: sonnet">sonnet</span>` +
  stop("agent-stop", "background agent", description) +
  `</div></div></div></div></section></section>`;

describe.each(REGISTRY)("a person's or an agent's words in the queue and the background card in %s (#353)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const translate = (english: string) => translateValue(dictionary, english, templates);
  const byId = (id: string) => document.getElementById(id)!;

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** bb's label `english` shows as the language's words. */
  function expectLabel(element: Element, english: string, attribute?: string) {
    const expected = translate(english);
    expect(expected, english).not.toBeNull();
    expect(attribute === undefined ? element.textContent : element.getAttribute(attribute), english).toBe(expected);
  }

  it("reads each sentence by a template, so only its place keeps it", () => {
    for (const sentence of CAUGHT) expect(translate(sentence), sentence).not.toBeNull();
  });

  it.each(SENTENCES)("keeps a queued message %j in its row's cell and while the queue loads", (message) => {
    start(
      `<ul>${queuedRow(0, messageCell("cell", message))}${queuedRow(1, retryCell("retry", "Retry failed turn from Dec 5 5:30 PM"))}</ul>` +
        loadingQueue([message, "Resume after bb restarted"]),
    );
    expect(byId("cell").getAttribute("title")).toBe(message);
    expect(byId("cell").textContent).toBe(message);
    expect(byId("loading-0").textContent).toBe(message);
    // bb's words around it: the row's buttons, a retry's hint, the card's header.
    for (const [id, english] of [
      ["reorder-1", "Reorder queued message 1"],
      ["send-1", "Send queued message 1 now"],
      ["edit-1", "Edit queued message 1"],
      ["delete-1", "Delete queued message 1"],
      ["actions-1", "Queued message 1 actions"],
      ["delete-2", "Delete queued message 2"],
    ] as const) {
      expectLabel(byId(id), english, "aria-label");
    }
    expectLabel(byId("retry"), "Retry failed turn from Dec 5 5:30 PM", "title");
    expectLabel(byId("queue"), "Queue");
  });

  it("keeps a system notice's hint as its row shows it", () => {
    start(`<ul>${queuedRow(0, noticeCell("notice", "Open README.md in editor finished"))}</ul>`);
    expect(byId("notice").getAttribute("title")).toBe("Open README.md in editor finished");
    expect(byId("notice").textContent).toBe("Open README.md in editor finished");
    expectLabel(byId("delete-1"), "Delete queued message 1", "aria-label");
  });

  it.each(SENTENCES)("keeps a background command's description %j in the card's single row", (description) => {
    start(singleTask(description));
    const shown = byId("single-description");
    expect(shown.textContent).toBe(description);
    expect(shown.getAttribute("title")).toBe(description);
    expectLabel(byId("single-lead"), "Running background command:");
    expectLabel(byId("single-stop"), "Stop");
    expect(byId("single-stop").getAttribute("aria-label")).toContain(description);
    expect(byId("single").getAttribute("aria-label")).toContain(description);
  });

  it.each(SENTENCES)("keeps a background script's description %j, its call and its notice in the card", (words) => {
    start(scriptCard(words, words, words, false));
    for (const id of ["toggle-description", "list-description"]) {
      expect(byId(id).textContent, id).toBe(words);
      expect(byId(id).getAttribute("title"), id).toBe(words);
    }
    expectLabel(byId("toggle-count"), "Running 1 background script");
    expect(byId("toggle-stop").getAttribute("aria-label")).toContain(words);
    translator!.stop();
    translator = null;

    start(scriptCard(words, words, words, true));
    expect(byId("list-description").textContent).toBe(words);
    expect(byId("list-description").getAttribute("title")).toBe(words);
    expect(byId("call").textContent).toBe(words);
    expect(byId("call").getAttribute("title")).toBe(words);
    expect(byId("notice").textContent).toBe(words);
    expectLabel(byId("waiting-lead"), "Waiting for");
    expectLabel(byId("said-lead"), "Said");
    expectLabel(byId("collapse"), "Collapse background scripts", "aria-label");
    expect(byId("doing").getAttribute("aria-label")).toContain(words);
  });

  it("keeps a background agent's description and translates its model's hint", () => {
    start(agentCard("Running tests"));
    expect(byId("agent-description").textContent).toBe("Running tests");
    expect(byId("agent-description").getAttribute("title")).toBe("Running tests");
    expect(byId("agent-model").textContent).toBe("sonnet");
    expectLabel(byId("agent-model"), "Model: sonnet", "title");
    expect(byId("agent-stop").getAttribute("aria-label")).toContain("Running tests");
  });

  it("gives a description bb writes over a translated label its English back", async () => {
    // A row of the card shows a label of bb's first, then the agent's words in the same span.
    start(singleTask("Settings"));
    const shown = byId("single-description");
    expect(shown.textContent).toBe("Settings");
    const outside = document.createElement("span");
    outside.id = "outside";
    outside.title = "Open README.md in editor";
    outside.textContent = "Open README.md in editor";
    document.body.append(outside);
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
    expect(outside.textContent).toBe(translate("Open README.md in editor"));
    // bb moves it into the card's row: the agent's words again.
    outside.className = "bb-motion-shine text-foreground min-w-0 truncate";
    shown.replaceWith(outside);
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
    expect(outside.textContent).toBe("Open README.md in editor");
    expect(outside.getAttribute("title")).toBe("Open README.md in editor");
  });
});
