// @vitest-environment jsdom
/**
 * The follow-ups of #358 on bb 0.52.0's markup, in every language.
 *
 * - #378: a work summary's row of one piece (bb harness's rollup while its
 *   turn runs, `wp`: the ongoing indicator's label, or the latest step's
 *   own title) is read by exact entries only, never by a template; a
 *   closed step's summary keeps its templates.
 * - #379: the approval card of a tool call without a reason is titled by
 *   the tool's running label (thread-detail `Cm`); where the provider built
 *   it from the name of the tool the card's ask names ("Running
 *   mcp__notes"), it is bb's, read by the `tool-row` entry, in the card's
 *   `h3` (text and `title`) and in the prompt beside the card in a
 *   parent's panel of its child (`Fm`). A reason that reads so ("Running
 *   tests") stays the provider's.
 * - #385: a diagnostic event's row and a generic operation's row (told by
 *   their ids, as #380's warnings and errors) are read by exact entries and,
 *   in a diagnostic row, its own `notice-row` entries ("Unhandled <provider>
 *   event"), never a template; the host daemon's errors, ACP's errors and
 *   its warnings about an agent's launch and the workspace's MCP servers
 *   have `notice-row` entries of their row; an error's body (its detail, a
 *   protected `pre`) is read whole as its title is.
 * - #384: the prompt "Running <tool>" beside a waiting child's title
 *   without its card (the child threads card's list and its folded
 *   toggle, `mY`) is read by the `tool-row` entry once a card of the same
 *   child in its parent's panel showed it to be the tool's label.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT } from "./dictionaries/index.js";
import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { joinSummaryStatus } from "./summary-status.js";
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

const byId = (id: string) => document.getElementById(id)!;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup: the timeline's rows (thread-detail)
// ---------------------------------------------------------------------------

interface PieceOptions {
  /** The row runs: the piece shimmers (`Kr("shine")`). */
  readonly shimmer?: boolean;
  /** bb's tone of the row (`uL`): a closed step's summary, a warning. */
  readonly tone?: "default" | "summary" | "warning";
  /** The piece wraps (`SL`, a system row that does not unfold). */
  readonly wrap?: boolean;
}

const TONES = { default: "text-muted-foreground", summary: "text-subtle-foreground", warning: "text-foreground" } as const;

/** A piece of a row's title (`gL`). */
const piece = (id: string, text: string, { shimmer = false, tone = "default", wrap = false }: PieceOptions = {}) =>
  `<span id="${id}"${shimmer ? ' data-motion="shine"' : ""} class="${wrap ? "whitespace-pre-wrap" : "min-w-0 truncate whitespace-pre"} ${TONES[tone]}${shimmer ? " bb-motion-shine" : ""}">${escape(text)}</span>`;

/** bb's duration after a row's pieces (`yL`, case `duration`): empty in a running row's first second. */
const duration = (id: string, text: string) =>
  `<span id="${id}-duration" class="shrink-0 whitespace-pre text-muted-foreground tabular-nums">${text}</span>`;

/** bb's status after a system row's message (`yL`, case `status`, `Mf("error", null, { emphasis: true })`). */
const errorStatus = (id: string) =>
  `<span class="shrink-0 whitespace-pre text-subtle-foreground inline-flex items-baseline gap-1">` +
  `<span id="${id}-status" class="font-mono text-xs font-normal leading-none text-subtle-foreground ml-px opacity-75 text-destructive-text">error</span></span>`;

interface RowOptions extends PieceOptions {
  /** The row's id (`data-timeline-row-id`). */
  readonly rowId: string;
  /** The row's leading icon (`sI`), its glyph; none by default. */
  readonly icon?: string | null;
  /** The pieces after the first. */
  readonly more?: readonly string[];
  /** bb's decorations after the pieces, as markup, and what they add to the row's `title`. */
  readonly decorations?: readonly (readonly [string, string])[];
}

/**
 * A row of the timeline: its header (`kL` with `bL`), the icon and the
 * title, whose `title` is the row's pieces whole and its decorations
 * (`If`); `wrap`: a system row that does not unfold (`uI` with `SL`), its
 * title in two `block` spans.
 */
function row(id: string, text: string, { rowId, icon = null, more = [], decorations = [], ...first }: RowOptions) {
  const pieces = [piece(id, text, first), ...more.map((words, index) => piece(`${id}-${index + 1}`, words, { tone: first.tone }))];
  const hint = [text, ...more, ...decorations.map(([, added]) => added).filter((added) => added.length > 0)].join(" ");
  const iconMarkup = icon === null ? "" : `<svg data-icon="${icon}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>`;
  const titleClass = first.wrap
    ? "min-w-0 max-w-full text-sm leading-5 whitespace-pre-wrap [overflow-wrap:anywhere]"
    : "min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap";
  let title = `<span id="${id}-title" class="${titleClass}" title="${escape(hint)}">${pieces.join(" ")}${decorations.map(([markup]) => ` ${markup}`).join("")}</span>`;
  if (first.wrap) title = `<span class="block min-w-0 flex-1"><span class="block text-sm leading-5 line-clamp-2">${title}</span></span>`;
  const header = `<span class="inline-flex min-w-0 max-w-full items-center gap-1.5">${iconMarkup}${title}</span>`;
  return first.wrap
    ? `<div data-timeline-row-id="${rowId}" class="relative"><div class="w-full rounded-md text-muted-foreground"><div class="px-2"><span class="min-w-0 max-w-full">${header}</span></div></div></div>`
    : `<div data-timeline-row-id="${rowId}" class="relative"><div class="w-full rounded-md text-muted-foreground"><div class="group/timeline-row">` +
        `<button type="button" aria-expanded="false" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm group/toggle cursor-pointer px-2 flex w-full justify-start py-0 leading-5">` +
        `<span class="min-w-0 max-w-full">${header}</span></button></div></div></div>`;
}

/**
 * A system row unfolded with its detail (`kL` with its body: `QU`, the
 * detail in a `pre` in the card `aV`), after the row's header.
 */
function withDetail(markup: string, id: string, detail: string) {
  const body =
    `<div class="pb-1"><div class="relative isolate min-w-0 overflow-hidden rounded-lg border border-border bg-card">` +
    `<div class="min-w-0 overflow-y-auto overflow-x-auto max-h-60"><div aria-hidden="true" class="-mb-px h-px w-full"></div>` +
    `<div><pre id="${id}-detail" class="whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs leading-tight text-subtle-foreground opacity-70">${escape(detail)}</pre></div>` +
    `<div aria-hidden="true" class="h-px w-full"></div></div></div></div>`;
  const at = markup.lastIndexOf("</div></div></div>");
  return markup.slice(0, at) + body + markup.slice(at);
}

/** Row ids as bb 0.52 builds them (`Ld`, `op`, `parseErrorMessage`; a nested row after its parent's `:child:`). */
const BUNDLE = "thr_1:turn_1:work-summary:thr_1:command:call_1";
const WARNING = "thr_1:op:warning:12";
const DEPRECATION = "thr_1:op:deprecation:13";
const ERROR = "thr_1:error:14";
const NESTED_ERROR = "thr_1:tool:call_9:child:thr_2:error:3";
/** A diagnostic event's rows and a generic operation's (#385, `op`), and an interruption's, whose titles templates read. */
const UNHANDLED = "thr_1:op:provider-unhandled:15";
const ENVIRONMENT = "thr_1:op:provider-environment:16";
const OPERATION = "thr_1:op:operation:17";
const WATCHDOG = "thr_1:op:provider-turn-watchdog:18";
const INTERRUPTED = "thr_1:op:thread-interrupted:";
/** A row of no kind above, without an icon, whose title templates read. */
const OTHER = "thr_1:turn:turn_";

/** Agents' headings and descriptions, and providers' messages, that templates read as bb's labels. */
const AGENT_WORDS: readonly string[] = ["Open README.md in editor", "Waiting for PostgreSQL to be ready"];

// ---------------------------------------------------------------------------
// bb 0.52.0's markup: the cards (thread-detail)
// ---------------------------------------------------------------------------

/**
 * The card shell (`Uq`), unfolded, with its title (`h3` and the button that
 * folds it); `inline`: as a parent thread shows a child's card, the prompt
 * beside it standing for the title.
 */
function card(body: string, title?: string, inline = false) {
  if (inline) {
    return (
      `<section aria-label="Approval needed" data-testid="approval-banner" data-presentation="inline" class="flex min-h-0 flex-col">` +
      `<div class="-m-1 max-h-[40dvh] min-h-0 overflow-y-auto p-1"><div>${body}</div></div></section>`
    );
  }
  return (
    `<section aria-label="Approval needed" data-testid="approval-banner" data-expanded="" class="@container mb-2 flex">` +
    `<div class="flex min-h-9 shrink-0 items-center gap-2"><button type="button" aria-expanded="true" aria-label="Approval needed">` +
    `<span title="Approval needed">Approval needed</span></button></div>` +
    `<div class="min-h-0 overflow-y-auto px-3 pb-3 pt-2.5">` +
    (title === undefined
      ? ""
      : `<h3 class="min-w-0 text-xs font-medium text-foreground"><button type="button" id="title" ` +
        `class="block w-full cursor-pointer select-text text-left" title="${escape(title)}" aria-expanded="false">${escape(title)}</button></h3>`) +
    `<div class="mt-2">${body}</div></div></section>`
  );
}

/** The compact card's title: the `h3` itself (a child's card shown in its parent's composer). */
const compactTitle = (title: string) =>
  `<section aria-label="Approval needed" data-testid="approval-banner" class="@container mb-2 flex">` +
  `<h3 id="compact" class="min-w-0 text-xs font-medium text-foreground" title="${escape(title)}">${escape(title)}</h3>` +
  `<div class="mt-2">${toolAsk(null, "mcp__notes")}</div></section>`;

/**
 * A tool call's ask (`YJ`): its icon and the provider's headline, then
 * "Tool: " with the tool; without a headline, the tool in the headline's
 * place and no "Tool:" line.
 */
function toolAsk(headline: string | null, tool: string) {
  return (
    `<div class="min-w-0 max-w-full overflow-hidden rounded-lg border border-border bg-card px-3 py-2" data-testid="tool-use-ask">` +
    `<div class="flex min-w-0 items-center gap-2 text-xs text-foreground"><svg data-icon="Toolbox" data-icon-root="" class="size-3.5 shrink-0"></svg>` +
    `<span class="min-w-0 truncate font-mono">${escape(headline ?? tool)}</span></div>` +
    (headline === null ? "" : `<p class="mt-1 text-xs text-muted-foreground">Tool: <!---->${escape(tool)}</p>`) +
    `</div>`
  );
}

/**
 * A child thread's card in its parent (`_Y`): "<child's title>: <prompt>",
 * then the card in line.
 */
const childPanel = (prompt: string, inner: string) =>
  `<div class="px-3 pb-2 pt-2"><div class="flex min-w-0 items-start justify-between gap-2">` +
  `<p class="max-h-[calc(5lh+0.125rem)] min-w-0 flex-1 overflow-y-auto px-2.5 pt-0.5 text-xs text-foreground">` +
  `<a href="/threads/thr_child" class="underline underline-offset-2">Quartz</a>: <span id="prompt" class="text-muted-foreground">${escape(prompt)}</span></p>` +
  `</div><div class="mt-1.5">${inner}</div></div>`;

/** A ThreadTitle (`xn` with its tooltip): the title in its `title` too. */
const threadTitle = (title: string) => `<span class="bb-thread-title" title="${escape(title)}">${escape(title)}</span>`;

/** A waiting child's title and its prompt without the card (`mY`). */
const childQuestion = (id: string, title: string, prompt: string) =>
  `<span class="flex min-w-0 flex-1 items-baseline"><span class="min-w-0 max-w-[70%] shrink-0 truncate text-foreground">${threadTitle(title)}</span>` +
  `<span class="shrink-0 whitespace-pre text-foreground">: </span>` +
  `<span id="${id}" title="${escape(prompt)}" class="min-w-0 flex-1 truncate text-muted-foreground">${escape(prompt)}</span></span>`;

/** The child threads card's list (`pY`): a waiting child's row, its id on the row's button. */
const childList = (rows: readonly (readonly [string, string, string, string])[]) =>
  `<ul class="max-h-40 space-y-0.5 overflow-y-auto px-3 pt-1.5">` +
  rows
    .map(
      ([id, child, title, prompt]) =>
        `<li class="text-xs"><button type="button" data-child-question-row="${child}" class="flex w-full min-w-0 items-center gap-2 py-0.5 text-left text-foreground/90 underline-offset-2 hover:underline">` +
        `<svg data-icon="CircleQuestion" aria-label="Needs input" class="size-3.5 shrink-0 text-muted-foreground/75 no-underline"></svg>${childQuestion(id, title, prompt)}</button></li>`,
    )
    .join("") +
  `</ul>`;

/** The folded child threads card's toggle (`CY`) while a child waits: the child's title and its prompt. */
const childToggle = (title: string, prompt: string) =>
  `<button type="button" id="thread-prompt-banner-child-threads-toggle" aria-expanded="false" aria-controls="thread-prompt-banner-child-threads-body" ` +
  `aria-label="1 active child thread, needs input: ${escape(title)}: ${escape(prompt)}">` +
  `<span class="relative mr-1 inline-flex shrink-0"><svg data-icon="ChildThread" aria-hidden="true"></svg></span>` +
  `<span class="flex min-w-0 flex-1 text-left">${childQuestion("toggle", title, prompt)}</span></button>`;

/** The child threads card's body (`p3`), folded: bb keeps what it showed once unfolded, hidden. */
const childBody = (inner: string) =>
  `<section id="thread-prompt-banner-child-threads-body" role="region" aria-labelledby="thread-prompt-banner-child-threads-toggle" aria-hidden="true" inert="" ` +
  `class="grid overflow-hidden transition-[grid-template-rows,opacity,border-color] duration-200 ease-out pointer-events-none grid-rows-[0fr] opacity-0 border-t border-transparent">` +
  `<div class="overflow-hidden bg-popover">${inner}</div></section>`;

/** A child's panel (`_Y`) for the child `child`, titled `title`: its title's link, the prompt, the card. */
const panelOf = (child: string, title: string, prompt: string, inner: string) =>
  childPanel(prompt, inner).replace('<a href="/threads/thr_child" class="underline underline-offset-2">Quartz</a>', `<a href="/projects/proj_1/threads/${child}" class="underline underline-offset-2">${escape(title)}</a>`);

// ---------------------------------------------------------------------------

describe.each(REGISTRY)("the follow-ups of #358 in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;

  function start(markup: string, user: Readonly<Record<string, string>> | null = null) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: user === null ? dictionary : { ...dictionary, ...user },
      userEntries: user,
      templates,
      nameHints: hints,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  const exact = (english: string) => translateValue(dictionary, english, null);
  const titleOf = (id: string) => byId(`${id}-title`).getAttribute("title");

  /** A label of bb's that the language translates by its exact entry. */
  function bbWord(english: string): string {
    const output = exact(english);
    expect(output, english).not.toBeNull();
    return output!;
  }

  /** The `notice-row` entry that reads `english`, the provider's values `names` in it. */
  function notice(english: string, names: readonly string[]): string {
    const output = hints.translate("notice-row", english, names);
    expect(output, english).not.toBeNull();
    for (const name of names) expect(output, english).toContain(name);
    return output!;
  }

  /** The language's word for bb's status after a row (its context entry). */
  function errorWord(): string {
    const entry = CONTEXT[locale].find((found) => found.en === "error" && found.value === "timeline-row-status");
    expect(entry).toBeDefined();
    return entry!.text;
  }

  /** What a template of the language makes of an agent's words outside these rows. */
  function templated(english: string): string {
    const output = translateValue(dictionary, english, templates);
    expect(output, english).not.toBeNull();
    return output!;
  }

  describe("a work summary's row of one piece: bb harness's rollup (#378)", () => {
    it.each(AGENT_WORDS)("keeps the ongoing indicator's label %j as written, by no template, its title too", (heading) => {
      templated(heading);
      start(row("r", heading, { rowId: BUNDLE, shimmer: true }));
      expect(byId("r").textContent).toBe(heading);
      expect(titleOf("r")).toBe(heading);
    });

    it("translates bb's own words there: the indicator's, a bundle's verb alone, a plugin's form", () => {
      start(
        row("working", "Working...", { rowId: BUNDLE, shimmer: true }) +
          row("thinking", "Thinking\u2026", { rowId: `${BUNDLE}-2`, shimmer: true }) +
          row("verb", "Worked", { rowId: `${BUNDLE}-3` }) +
          row("form", "Asking a question", { rowId: `${BUNDLE}-4`, shimmer: true }),
      );
      expect(byId("working").textContent).toBe(bbWord("Working..."));
      expect(byId("thinking").textContent).toBe(bbWord("Thinking\u2026"));
      expect(byId("verb").textContent).toBe(bbWord("Worked"));
      expect(byId("form").textContent).toBe(bbWord("Asking a question"));
      expect(titleOf("form")).toBe(bbWord("Asking a question"));
    });

    it.each(AGENT_WORDS)("keeps the latest step's description %j while it runs, with bb's timer", (description) => {
      start(
        row("first", description, { rowId: BUNDLE, shimmer: true, decorations: [[duration("first", ""), ""]] }) +
          row("later", description, { rowId: `${BUNDLE}-2`, shimmer: true, decorations: [[duration("later", "3s"), ""]] }),
      );
      for (const id of ["first", "later"]) {
        expect(byId(id).textContent, id).toBe(description);
        expect(titleOf(id), id).toBe(description);
      }
      expect(byId("later-duration").textContent).toBe("3s");
    });

    it("leaves a tool's label built from its name English there: no icon tells a tool's row", () => {
      start(
        row("running", "Running mcp__notes", { rowId: BUNDLE, shimmer: true, decorations: [[duration("running", "2s"), ""]] }) +
          row("ran", "Ran mcp__notes", { rowId: `${BUNDLE}-2` }),
      );
      expect(byId("running").textContent).toBe("Running mcp__notes");
      expect(byId("ran").textContent).toBe("Ran mcp__notes");
      expect(titleOf("ran")).toBe("Ran mcp__notes");
    });

    it("reads a closed step's summary and a bundle of several pieces as before", () => {
      const summary = "Explored 3 files, ran 1 command";
      start(
        row("step", summary, { rowId: BUNDLE, tone: "summary" }) +
          row("lead", "Running", { rowId: `${BUNDLE}-2`, shimmer: true, more: ["npm test"] }),
      );
      expect(byId("step").textContent).toBe(templated(summary));
      expect(byId("lead").textContent).toBe(bbWord("Running"));
      expect(byId("lead-1").textContent).toBe("npm test");
    });

    it("reads a row nested in a work summary by its own id", () => {
      const nested = row("nested", "Waiting for PostgreSQL to be ready", { rowId: `${OTHER}4` });
      start(`<div data-timeline-row-id="${BUNDLE}"><div>${nested}</div></div>`);
      expect(byId("nested").textContent).toBe(templated("Waiting for PostgreSQL to be ready"));
    });

    it("gives back a translation of ours that bb moves into the row", async () => {
      const heading = "Waiting for PostgreSQL to be ready";
      start(`<span id="label">${heading}</span>` + row("r", "Working...", { rowId: BUNDLE, shimmer: true }));
      const label = byId("label").firstChild!;
      expect(label.textContent).toBe(templated(heading));
      byId("r").replaceChildren(label);
      byId("r-title").setAttribute("title", heading);
      await settle();
      expect(byId("r").textContent).toBe(heading);
      expect(titleOf("r")).toBe(heading);
    });
  });

  describe("a warning's row (#380)", () => {
    const shapes = [
      ["unfolding", false],
      ["without a detail", true],
    ] as const;

    it.each(shapes)("translates bb's own titles there, %s", (_, wrap) => {
      start(
        row("fallback", "Model fallback: claude-opus-4-1 \u2192 claude-sonnet-4-5", { rowId: WARNING, icon: "AlertTriangle", tone: "warning", wrap }) +
          row("deprecation", "Deprecation notice", { rowId: DEPRECATION, icon: "AlertTriangle", tone: "warning", wrap }) +
          row("config", "Configuration warning", { rowId: `${WARNING}1`, icon: "AlertTriangle", tone: "warning", wrap }) +
          row("warning", "Warning", { rowId: `${WARNING}2`, icon: "AlertTriangle", tone: "warning", wrap }),
      );
      const fallback = notice("Model fallback: claude-opus-4-1 \u2192 claude-sonnet-4-5", ["claude-opus-4-1", "claude-sonnet-4-5"]);
      expect(byId("fallback").textContent).toBe(fallback);
      expect(titleOf("fallback")).toBe(fallback);
      for (const [id, english] of [["deprecation", "Deprecation notice"], ["config", "Configuration warning"], ["warning", "Warning"]] as const) {
        expect(byId(id).textContent, id).toBe(bbWord(english));
        expect(titleOf(id), id).toBe(bbWord(english));
      }
    });

    it.each(shapes)("translates a provider plugin's sentences around a value, %s", (_, wrap) => {
      const at = (id: string, text: string, index: number) => row(id, text, { rowId: `${WARNING}${index}`, icon: "AlertTriangle", tone: "warning", wrap });
      start(
        at("denied", "mcp__notes__search was denied automatically", 1) +
          at("mcp", 'MCP server "notes" needs you to sign in again', 2) +
          at("shown", "notes.pdf was not shown to the model", 3) +
          at("picture", "A picture was not shown to the model", 4) +
          at("refused", "Model refused the request", 5),
      );
      expect(byId("denied").textContent).toBe(notice("mcp__notes__search was denied automatically", ["mcp__notes__search"]));
      expect(byId("mcp").textContent).toBe(notice('MCP server "notes" needs you to sign in again', ["notes"]));
      expect(byId("shown").textContent).toBe(notice("notes.pdf was not shown to the model", ["notes.pdf"]));
      expect(byId("picture").textContent).toBe(bbWord("A picture was not shown to the model"));
      expect(byId("refused").textContent).toBe(bbWord("Model refused the request"));
      expect(titleOf("mcp")).toBe(notice('MCP server "notes" needs you to sign in again', ["notes"]));
    });

    it.each(AGENT_WORDS)("keeps the provider's own summary %j as written, by no template", (summary) => {
      templated(summary);
      start(
        row("w", summary, { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }) +
          row("wrapped", summary, { rowId: DEPRECATION, icon: "AlertTriangle", tone: "warning", wrap: true }),
      );
      for (const id of ["w", "wrapped"]) {
        expect(byId(id).textContent, id).toBe(summary);
        expect(titleOf(id), id).toBe(summary);
      }
    });

    it("reads a warning by a warning's entry only, a file named like an error's sentence too", () => {
      const message = "Prompt blocked by a UserPromptSubmit hook: demo.png was not shown to the model";
      start(row("w", message, { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }) + row("r", "Reconnecting... 2/5", { rowId: DEPRECATION, icon: "AlertTriangle", tone: "warning" }));
      expect(byId("w").textContent).toBe(notice(message, ["Prompt blocked by a UserPromptSubmit hook: demo.png"]));
      expect(byId("r").textContent).toBe("Reconnecting... 2/5");
    });

    it("reads a warning's words of ours again where bb moves them out of the row, text and title", async () => {
      const message = "Model fallback: claude-opus-4-1 \u2192 claude-sonnet-4-5";
      start(row("w", message, { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }) + `<div id="other" data-timeline-row-id="${OTHER}9"></div>`);
      const fallback = notice(message, ["claude-opus-4-1", "claude-sonnet-4-5"]);
      expect(byId("w").textContent).toBe(fallback);
      expect(titleOf("w")).toBe(fallback);
      // bb renders the row anew in a row of no kind above, keeping the nodes.
      byId("other").append(byId("w").closest("[data-timeline-row-id]")!.firstElementChild!);
      await settle();
      const elsewhere = translateValue(dictionary, message, templates) ?? message;
      expect(byId("w").textContent).toBe(elsewhere);
      expect(titleOf("w")).toBe(elsewhere);
    });

    it("keeps a fallback whose models split more than one way", () => {
      const twice = "Model fallback: a \u2192 b \u2192 c";
      start(row("w", twice, { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }));
      expect(byId("w").textContent).toBe(twice);
    });
  });

  describe("an error's row (#380)", () => {
    it.each([ERROR, NESTED_ERROR])("translates bb's title and its status in the row's title (%s)", (rowId) => {
      start(
        row("rate", "Provider rate limit reached", { rowId, decorations: [[errorStatus("rate"), "(error)"]] }) +
          row("wrapped", "Command turn.submit failed", { rowId: `${rowId}0`, wrap: true, decorations: [[errorStatus("wrapped"), "(error)"]] }),
      );
      expect(byId("rate").textContent).toBe(bbWord("Provider rate limit reached"));
      expect(titleOf("rate")).toBe(joinSummaryStatus(bbWord("Provider rate limit reached"), errorWord()));
      expect(byId("wrapped").textContent).toBe(bbWord("Command turn.submit failed"));
      expect(titleOf("wrapped")).toBe(joinSummaryStatus(bbWord("Command turn.submit failed"), errorWord()));
    });

    it.each(AGENT_WORDS)("keeps the provider's message %j as written, by no template, its title whole", (message) => {
      templated(message);
      start(row("e", message, { rowId: ERROR, decorations: [[errorStatus("e"), "(error)"]] }));
      expect(byId("e").textContent).toBe(message);
      expect(titleOf("e")).toBe(`${message} (error)`);
    });

    it("translates a reconnect's progress around digits only, and bb's sentences around a provider's words", () => {
      start(
        row("reconnect", "Reconnecting... 2/5", { rowId: ERROR }) +
          row("odd", "Reconnecting... a/b", { rowId: `${ERROR}1` }) +
          row("hook", "Prompt blocked by a UserPromptSubmit hook: Not on Fridays", { rowId: `${ERROR}2`, decorations: [[errorStatus("hook"), "(error)"]] }) +
          row("command", "Command npm test failed", { rowId: `${ERROR}3`, decorations: [[errorStatus("command"), "(error)"]] }) +
          row("pi", "Pi run failed", { rowId: `${ERROR}4`, decorations: [[errorStatus("pi"), "(error)"]] }),
      );
      expect(byId("reconnect").textContent).toBe(notice("Reconnecting... 2/5", ["2", "5"]));
      expect(titleOf("reconnect")).toBe(notice("Reconnecting... 2/5", ["2", "5"]));
      expect(byId("odd").textContent).toBe("Reconnecting... a/b");
      const hook = notice("Prompt blocked by a UserPromptSubmit hook: Not on Fridays", ["Not on Fridays"]);
      expect(byId("hook").textContent).toBe(hook);
      expect(titleOf("hook")).toBe(joinSummaryStatus(hook, errorWord()));
      expect(byId("command").textContent).toBe("Command npm test failed");
      expect(byId("pi").textContent).toBe(bbWord("Pi run failed"));
    });

    it("gives back a translation of ours that bb moves into the row", async () => {
      const message = "Waiting for PostgreSQL to be ready";
      start(`<span id="label">${message}</span>` + row("e", "Provider error", { rowId: ERROR, decorations: [[errorStatus("e"), "(error)"]] }));
      const label = byId("label").firstChild!;
      expect(label.textContent).toBe(templated(message));
      byId("e").replaceChildren(label);
      byId("e-title").setAttribute("title", `${message} (error)`);
      await settle();
      expect(byId("e").textContent).toBe(message);
      expect(titleOf("e")).toBe(`${message} (error)`);
    });

    it("reads a hook's reason that holds another entry's words as the reason (the entry with the most words)", () => {
      const message = "Prompt blocked by a UserPromptSubmit hook: Bash was denied automatically";
      start(row("e", message, { rowId: ERROR, decorations: [[errorStatus("e"), "(error)"]] }));
      expect(byId("e").textContent).toBe(notice(message, ["Bash was denied automatically"]));
    });

    it("reads a reconnect's progress with bb's spaces as bb's", () => {
      start(row("e", "Reconnecting...  2/5", { rowId: ERROR }));
      expect(byId("e").textContent).toBe(notice("Reconnecting... 2/5", ["2", "5"]));
    });

    it.each([
      ["an error's", ERROR],
      ["a work summary's", BUNDLE],
    ])("translates a label of ours again that bb moves into %s row and back out", async (_, rowId) => {
      const message = "Waiting for PostgreSQL to be ready";
      start(
        row("op", message, { rowId: `${OTHER}6` }) +
          `<div id="notice" data-timeline-row-id="${rowId}"></div>` +
          `<div id="back" data-timeline-row-id="${OTHER}7"></div>`,
      );
      const content = () => byId("op").closest("[data-timeline-row-id]")!.firstElementChild!;
      expect(byId("op").textContent).toBe(templated(message));
      expect(titleOf("op")).toBe(templated(message));
      // bb renders the row anew in another row, keeping the nodes.
      byId("notice").append(content());
      await settle();
      expect(byId("op").textContent).toBe(message);
      expect(titleOf("op")).toBe(message);
      byId("back").append(content());
      await settle();
      expect(byId("op").textContent).toBe(templated(message));
      expect(titleOf("op")).toBe(templated(message));
    });

    it("reads a row of another operation as before", () => {
      const message = "Waiting for PostgreSQL to be ready";
      start(row("op", message, { rowId: `${INTERRUPTED}5`, icon: "AlertCircle" }));
      expect(byId("op").textContent).toBe(templated(message));
    });
  });

  /** The `tool-row` entry around the tool's name. */
  function toolLabel(english: string, name: string): string {
    const output = hints.translate("tool-row", english, name);
    expect(output, english).not.toBeNull();
    expect(output, english).toContain(name);
    return output!;
  }

  describe("the approval card of a tool call without a reason (#379)", () => {
    it.each([
      ["with the provider's headline", "Search the notes"],
      ["without one", null],
    ])("translates the tool's running label for the tool the ask names, %s", (_, headline) => {
      start(card(toolAsk(headline, "mcp__notes"), "Running mcp__notes"));
      const label = toolLabel("Running mcp__notes", "mcp__notes");
      expect(byId("title").textContent).toBe(label);
      expect(byId("title").getAttribute("title")).toBe(label);
    });

    it("translates the compact card's title, text and hint", () => {
      start(compactTitle("Running mcp__notes"));
      const label = toolLabel("Running mcp__notes", "mcp__notes");
      expect(byId("compact").textContent).toBe(label);
      expect(byId("compact").getAttribute("title")).toBe(label);
    });

    it.each(["Running tests", "Running mcp__other", "Running mcp__notes now", "Settings"])(
      "keeps the provider's reason %j, also where it reads like a tool's label",
      (reason) => {
        start(card(toolAsk("Search the notes", "mcp__notes"), reason) + card(toolAsk(null, "mcp__notes"), reason).replace('id="title"', 'id="bare"'));
        for (const id of ["title", "bare"]) {
          expect(byId(id).textContent, id).toBe(reason);
          expect(byId(id).getAttribute("title"), id).toBe(reason);
        }
      },
    );

    it("translates bb's own label of a tool by its exact entry, as before", () => {
      start(card(toolAsk("npm test", "command"), "Running command"));
      const label = translateValue(dictionary, "Running command", null);
      expect(label).not.toBeNull();
      expect(byId("title").textContent).toBe(label);
    });

    it("reads the tool's label by an exact entry where one knows it, the user's own too", () => {
      start(card(toolAsk(null, "mcp__notes"), "Running mcp__notes"), { "Running mcp__notes": "Mine" });
      expect(byId("title").textContent).toBe("Mine");
      expect(byId("title").getAttribute("title")).toBe("Mine");
    });

    it("reads the title again when bb names another tool in the same ask", async () => {
      start(card(toolAsk(null, "mcp__notes"), "Running mcp__notes") + childPanel("Running mcp__notes", card(toolAsk(null, "mcp__notes"), undefined, true)));
      const label = toolLabel("Running mcp__notes", "mcp__notes");
      expect(byId("title").textContent).toBe(label);
      expect(byId("prompt").textContent).toBe(label);
      for (const headline of document.querySelectorAll('[data-testid="tool-use-ask"] span.font-mono')) headline.firstChild!.textContent = "mcp__other";
      await settle();
      expect(byId("title").textContent).toBe("Running mcp__notes");
      expect(byId("title").getAttribute("title")).toBe("Running mcp__notes");
      expect(byId("prompt").textContent).toBe("Running mcp__notes");
    });

    it("reads the title again when bb puts another ask in the card", async () => {
      start(card(toolAsk(null, "mcp__notes"), "Running mcp__notes"));
      expect(byId("title").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
      const ask = document.querySelector('[data-testid="tool-use-ask"]')!;
      ask.insertAdjacentHTML("afterend", toolAsk("Search the notes", "mcp__other"));
      ask.remove();
      await settle();
      expect(byId("title").textContent).toBe("Running mcp__notes");
      expect(byId("title").getAttribute("title")).toBe("Running mcp__notes");
    });

    it("keeps the label English in a card of another kind", () => {
      start(card(`<div data-testid="command-preview"><pre>$ mcp__notes</pre></div>`, "Running mcp__notes"));
      expect(byId("title").textContent).toBe("Running mcp__notes");
    });
  });

  describe("the prompt beside a child's card in its parent (#379)", () => {
    it("translates the tool's running label for the tool the card asks for", () => {
      start(childPanel("Running mcp__notes", card(toolAsk("Search the notes", "mcp__notes"), undefined, true)));
      expect(byId("prompt").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
    });

    it.each(["Running tests", "Running mcp__other"])("keeps the provider's reason %j", (reason) => {
      start(childPanel(reason, card(toolAsk(null, "mcp__notes"), undefined, true)));
      expect(byId("prompt").textContent).toBe(reason);
    });

    it("reads the prompt again when bb adds the card after it", async () => {
      start(childPanel("Running mcp__notes", ""));
      expect(byId("prompt").textContent).toBe("Running mcp__notes");
      byId("prompt").closest("div.px-3")!.querySelector("div.mt-1\\.5")!.innerHTML = card(toolAsk(null, "mcp__notes"), undefined, true);
      await settle();
      expect(byId("prompt").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
    });
  });

  describe("a diagnostic event's row (#385)", () => {
    const shapes = [
      ["unfolding", false],
      ["without a detail", true],
    ] as const;

    it.each(shapes)("translates bb's titles there, the provider's name as written, %s", (_, wrap) => {
      start(
        row("unhandled", "Unhandled Claude Code event", { rowId: UNHANDLED, wrap }) +
          row("id", "Unhandled acp:opencode event", { rowId: `${UNHANDLED}1`, wrap }) +
          row("env", "Provider environment resolved", { rowId: ENVIRONMENT, wrap }),
      );
      const unhandled = notice("Unhandled Claude Code event", ["Claude Code"]);
      expect(byId("unhandled").textContent).toBe(unhandled);
      expect(titleOf("unhandled")).toBe(unhandled);
      expect(byId("id").textContent).toBe(notice("Unhandled acp:opencode event", ["acp:opencode"]));
      expect(byId("env").textContent).toBe(bbWord("Provider environment resolved"));
      expect(titleOf("env")).toBe(bbWord("Provider environment resolved"));
    });

    it.each(AGENT_WORDS)("keeps words of no entry %j as written, by no template", (words) => {
      templated(words);
      start(row("d", words, { rowId: UNHANDLED }) + row("e", words, { rowId: ENVIRONMENT, wrap: true }));
      for (const id of ["d", "e"]) {
        expect(byId(id).textContent, id).toBe(words);
        expect(titleOf(id), id).toBe(words);
      }
    });

    it("reads a diagnostic row by its own entries only, and its sentence nowhere else", () => {
      start(
        row("denied", "mcp__notes was denied automatically", { rowId: UNHANDLED }) +
          row("warning", "Unhandled Codex event", { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }) +
          row("error", "Unhandled Codex event", { rowId: ERROR, decorations: [[errorStatus("error"), "(error)"]] }),
      );
      expect(byId("denied").textContent).toBe("mcp__notes was denied automatically");
      expect(byId("warning").textContent).toBe("Unhandled Codex event");
      expect(byId("error").textContent).toBe("Unhandled Codex event");
    });
  });

  describe("a generic operation's row (#385)", () => {
    it("translates bb's titles there by their exact entries, with bb's status in the row's title", () => {
      start(
        row("missing", "Folders missing on this machine", { rowId: OPERATION, decorations: [[errorStatus("missing"), "(error)"]] }) +
          row("directory", "Environment directory update completed", { rowId: `${OPERATION}1` }) +
          row("cleared", "Context cleared", { rowId: `${OPERATION}2`, wrap: true }) +
          row("owner", "Ownership change completed", { rowId: `${OPERATION}3` }) +
          row("interrupted", "Operation interrupted", { rowId: `${OPERATION}4` }) +
          row("watchdog", "Provider turn stopped responding", { rowId: WATCHDOG, decorations: [[errorStatus("watchdog"), "(error)"]] }),
      );
      expect(byId("missing").textContent).toBe(bbWord("Folders missing on this machine"));
      expect(titleOf("missing")).toBe(joinSummaryStatus(bbWord("Folders missing on this machine"), errorWord()));
      for (const [id, english] of [
        ["directory", "Environment directory update completed"],
        ["cleared", "Context cleared"],
        ["owner", "Ownership change completed"],
        ["interrupted", "Operation interrupted"],
      ] as const) {
        expect(byId(id).textContent, id).toBe(bbWord(english));
        expect(titleOf(id), id).toBe(bbWord(english));
      }
      expect(titleOf("watchdog")).toBe(joinSummaryStatus(bbWord("Provider turn stopped responding"), errorWord()));
    });

    it.each(AGENT_WORDS)("keeps a title of no entry %j as written, by no template", (title) => {
      templated(title);
      start(
        row("op", title, { rowId: OPERATION, decorations: [[errorStatus("op"), "(error)"]] }) + row("wrapped", title, { rowId: WATCHDOG, wrap: true }),
      );
      expect(byId("op").textContent).toBe(title);
      expect(titleOf("op")).toBe(`${title} (error)`);
      expect(byId("wrapped").textContent).toBe(title);
    });

    it("reads no notice entry there", () => {
      start(row("op", 'Provider "codex" exited unexpectedly with code 1', { rowId: OPERATION }));
      expect(byId("op").textContent).toBe('Provider "codex" exited unexpectedly with code 1');
    });
  });

  describe("the host daemon's and ACP's errors (#385)", () => {
    it("translates the host daemon's sentences around the provider's values", () => {
      const at = (id: string, text: string, index: number) => row(id, text, { rowId: `${ERROR}${index}`, decorations: [[errorStatus(id), "(error)"]] });
      start(
        at("code", 'Provider "codex" exited unexpectedly with code 1', 1) +
          at("signal", 'Provider "codex" exited unexpectedly with signal SIGKILL', 2) +
          at("status", 'Provider "claude-code" exited unexpectedly with unknown status', 3) +
          at("start", "The provider failed to start the turn after its request timed out: Session closed", 4),
      );
      const code = notice('Provider "codex" exited unexpectedly with code 1', ["codex", "1"]);
      expect(byId("code").textContent).toBe(code);
      expect(titleOf("code")).toBe(joinSummaryStatus(code, errorWord()));
      expect(byId("signal").textContent).toBe(notice('Provider "codex" exited unexpectedly with signal SIGKILL', ["codex", "SIGKILL"]));
      expect(byId("status").textContent).toBe(notice('Provider "claude-code" exited unexpectedly with unknown status', ["claude-code"]));
      expect(byId("start").textContent).toBe(notice("The provider failed to start the turn after its request timed out: Session closed", ["Session closed"]));
    });

    it("translates ACP's sentences about an agent that exited, its command line and stderr as written", () => {
      const agent = "npx -y @zed-industries/claude-code-acp";
      const at = (id: string, text: string, index: number) => row(id, text, { rowId: `${ERROR}${index}`, decorations: [[errorStatus(id), "(error)"]] });
      start(
        at("bare", `ACP agent "${agent}" exited unexpectedly`, 1) +
          at("code", `ACP agent "${agent}" exited unexpectedly (code 1)`, 2) +
          at("stderr", `ACP agent "${agent}" exited unexpectedly: boom`, 3) +
          at("both", `ACP agent "${agent}" exited unexpectedly (code 2): boom`, 4),
      );
      expect(byId("bare").textContent).toBe(notice(`ACP agent "${agent}" exited unexpectedly`, [agent]));
      expect(byId("code").textContent).toBe(notice(`ACP agent "${agent}" exited unexpectedly (code 1)`, [agent, "1"]));
      expect(byId("stderr").textContent).toBe(notice(`ACP agent "${agent}" exited unexpectedly: boom`, [agent, "boom"]));
      expect(byId("both").textContent).toBe(notice(`ACP agent "${agent}" exited unexpectedly (code 2): boom`, [agent, "2", "boom"]));
    });

    it("keeps a message with more after bb's words, and an error's sentence in a warning's row", () => {
      start(
        row("more", 'Provider "codex" exited unexpectedly (code 1)\nstderr: boom', { rowId: ERROR, decorations: [[errorStatus("more"), "(error)"]] }) +
          row("warning", 'Provider "codex" exited unexpectedly with code 1', { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }),
      );
      expect(byId("more").textContent).toBe('Provider "codex" exited unexpectedly (code 1)\nstderr: boom');
      expect(byId("warning").textContent).toBe('Provider "codex" exited unexpectedly with code 1');
    });
  });

  describe("bb harness's and Claude Code's errors (#385)", () => {
    const at = (id: string, text: string, index: number) => row(id, text, { rowId: `${ERROR}${index}`, decorations: [[errorStatus(id), "(error)"]] });

    it("translates bb harness's sentences of a run that failed, the provider's values as written", () => {
      const cases = [
        ["model", "Model anthropic/claude-sonnet-4-5 is not available", ["anthropic/claude-sonnet-4-5"]],
        ["ended", "The run ended without an answer (error)", ["error"]],
        ["storage", "The agent's storage failed and could not be reopened: SQLITE_BUSY", ["SQLITE_BUSY"]],
        ["answering", "The host stopped while the model was answering, on attempt 2", ["2"]],
        ["deferred", "The host stopped while the deferred answer was fetched, on attempt 3", ["3"]],
        ["once", "The generation was interrupted once in its stream phase", ["stream"]],
        ["times", "The generation was interrupted 3 times in a row in its poll phase", ["3", "poll"]],
        ["stop", "Model response ended with stop reason max_tokens", ["max_tokens"]],
      ] as const;
      start(cases.map(([id, text], index) => at(id, text, index)).join("") + at("none", "No model is configured", 9) + at("nothing", "The conversation has nothing to answer", 10));
      for (const [id, text, names] of cases) expect(byId(id).textContent, id).toBe(notice(text, names));
      expect(byId("none").textContent).toBe(bbWord("No model is configured"));
      expect(byId("nothing").textContent).toBe(bbWord("The conversation has nothing to answer"));
    });

    it("translates Claude Code's results that failed and its API's retry, its counts digits only", () => {
      start(
        at("execution", "Claude Code failed during execution.", 1) +
          at("budget", "Claude Code exceeded the configured budget.", 2) +
          at("subtype", "Claude Code result failed: error_unknown", 3) +
          at("retry", "Claude Code API retry 1/3 after 1000ms: unknown", 4) +
          at("odd", "Claude Code API retry a/3 after 1000ms: unknown", 5),
      );
      expect(byId("execution").textContent).toBe(bbWord("Claude Code failed during execution."));
      expect(byId("budget").textContent).toBe(bbWord("Claude Code exceeded the configured budget."));
      expect(byId("subtype").textContent).toBe(notice("Claude Code result failed: error_unknown", ["error_unknown"]));
      expect(byId("retry").textContent).toBe(notice("Claude Code API retry 1/3 after 1000ms: unknown", ["1", "3", "1000", "unknown"]));
      expect(byId("odd").textContent).toBe("Claude Code API retry a/3 after 1000ms: unknown");
    });

    it("keeps a model without bb harness's provider before it, a value on two lines, and a count with a sign", () => {
      start(
        at("bare", "Model gpt-5 is not available", 1) +
          at("lines", "Model outage\ntrace is not available", 2) +
          at("sign", "Claude Code API retry -1/3 after -100ms: unknown", 3) +
          at("slashes", "Model openrouter/anthropic/claude is not available", 4),
      );
      expect(byId("bare").textContent).toBe("Model gpt-5 is not available");
      expect(byId("lines").textContent).toBe("Model outage\ntrace is not available");
      expect(byId("sign").textContent).toBe("Claude Code API retry -1/3 after -100ms: unknown");
      expect(byId("slashes").textContent).toBe(notice("Model openrouter/anthropic/claude is not available", ["openrouter/anthropic/claude"]));
    });

    it("reads an ACP agent's message nested in another's stderr as the outer one's stderr", () => {
      const nested = 'ACP agent "node" exited unexpectedly: ACP agent "wrapper" exited unexpectedly (code 2): err';
      const negative = 'ACP agent "node" exited unexpectedly (code -1)';
      start(at("nested", nested, 1) + at("negative", negative, 2));
      expect(byId("nested").textContent).toBe(notice(nested, ["node", 'ACP agent "wrapper" exited unexpectedly (code 2): err']));
      expect(byId("negative").textContent).toBe(notice(negative, ["node", "-1"]));
    });

    it("reads bb's status after a message that ends in a space, in the row's title", () => {
      const message = 'ACP agent "acp" exited unexpectedly (code 2): oops ';
      start(row("e", message, { rowId: ERROR, decorations: [[errorStatus("e"), "(error)"]] }));
      const translated = notice(message, ["acp", "2", "oops "]);
      expect(byId("e").textContent).toBe(translated);
      expect(titleOf("e")).toBe(joinSummaryStatus(translated, errorWord()));
    });

    it("reads a stderr of repeated marks, the opening one too, in one way, quickly", () => {
      const head = 'ACP agent "opencode" exited unexpectedly (code 1): ';
      const tail = 'x" exited unexpectedly (code oops): '.repeat(3200);
      const begun = performance.now();
      start(withDetail(at("long", "Provider error", 1), "long", `${head}${tail}`));
      expect(performance.now() - begun).toBeLessThan(2000);
      expect(byId("long-detail").textContent).toBe(notice(`${head}${tail}`, ["opencode", "1", tail]));
    });

    it("reads an exit code as digits only, and a long stderr of repeated marks in one way, quickly", () => {
      const agent = "opencode acp";
      const marks = `${"x): ".repeat(3000)}end`;
      const message = `ACP agent "${agent}" exited unexpectedly (code 1): foo (code 2)`;
      const long = `ACP agent "${agent}" exited unexpectedly (code 1): ${marks}`;
      const begun = performance.now();
      start(at("code", message, 1) + withDetail(at("long", "Provider error", 2), "long", long));
      expect(performance.now() - begun).toBeLessThan(2000);
      expect(byId("code").textContent).toBe(notice(message, [agent, "1", "foo (code 2)"]));
      expect(byId("long-detail").textContent).toBe(notice(long, [agent, "1", marks]));
    });
  });

  describe("ACP's warnings about an agent's launch and the workspace's MCP servers (#385)", () => {
    const at = (id: string, text: string, index: number) => row(id, text, { rowId: `${WARNING}${index}`, icon: "AlertTriangle", tone: "warning" });

    it("translates the launch warnings, the model and the level as written", () => {
      const variant = 'Model "gpt-5.1" has no xhigh reasoning variant; launching it at its default effort.';
      const level = "Reasoning level \"max\" is not supported by this ACP agent's launch flag; launching it at its default effort.";
      start(at("variant", variant, 1) + at("level", level, 2));
      expect(byId("variant").textContent).toBe(notice(variant, ["gpt-5.1", "xhigh"]));
      expect(titleOf("variant")).toBe(notice(variant, ["gpt-5.1", "xhigh"]));
      expect(byId("level").textContent).toBe(notice(level, ["max"]));
    });

    it("translates the workspace's MCP warnings, the folder, the file's error and the server as written", () => {
      const unreadable = "Cannot read /work/app/.mcp.json: EACCES: permission denied, open '/work/app/.mcp.json'";
      const windows = "Cannot read C:\\work\\app\\.mcp.json: EPERM: operation not permitted";
      const ignored = "Ignored /work/app/.mcp.json: Unexpected token } in JSON at position 5";
      const file = "/work/app/.mcp.json";
      const skipped = (reason: string) => `Skipped MCP server "notes" from ${file}: ${reason}`;
      start(
        at("unreadable", unreadable, 1) +
          at("windows", windows, 2) +
          at("ignored", ignored, 3) +
          at("reserved", skipped("name is reserved by bb"), 4) +
          at("unsupported", skipped("unsupported configuration"), 5) +
          at("http", skipped("the agent does not advertise http MCP support"), 6) +
          at("sse", skipped("the agent does not advertise sse MCP support"), 7) +
          at("variable", skipped("environment variable NOTES_TOKEN is not set"), 8),
      );
      expect(byId("unreadable").textContent).toBe(notice(unreadable, ["/work/app/", "EACCES: permission denied, open '/work/app/.mcp.json'"]));
      expect(byId("windows").textContent).toBe(notice(windows, ["C:\\work\\app\\", "EPERM: operation not permitted"]));
      expect(byId("ignored").textContent).toBe(notice(ignored, ["/work/app/", "Unexpected token } in JSON at position 5"]));
      for (const [id, reason] of [
        ["reserved", "name is reserved by bb"],
        ["unsupported", "unsupported configuration"],
        ["http", "the agent does not advertise http MCP support"],
        ["sse", "the agent does not advertise sse MCP support"],
      ] as const) {
        expect(byId(id).textContent, id).toBe(notice(skipped(reason), ["notes", file]));
      }
      expect(byId("variable").textContent).toBe(notice(skipped("environment variable NOTES_TOKEN is not set"), ["notes", file, "NOTES_TOKEN"]));
    });

    it("keeps a warning's sentence in an error's row, and an unknown transport", () => {
      const skipped = 'Skipped MCP server "notes" from /work/app/.mcp.json: name is reserved by bb';
      const stdio = 'Skipped MCP server "notes" from /work/app/.mcp.json: the agent does not advertise stdio MCP support';
      start(row("error", skipped, { rowId: ERROR, decorations: [[errorStatus("error"), "(error)"]] }) + at("stdio", stdio, 1));
      expect(byId("error").textContent).toBe(skipped);
      expect(byId("stdio").textContent).toBe(stdio);
    });
  });

  describe("an error's body (#385)", () => {
    const detailOf = (id: string) => byId(`${id}-detail`).textContent;
    const errorRow = (id: string, title: string, detail: string, rowId = ERROR) =>
      withDetail(row(id, title, { rowId, decorations: [[errorStatus(id), "(error)"]] }), id, detail);

    // A page per row (#372: all eleven on one page took up to 2 s on a busy
    // host). Each row: its id, title, bb's detail, the row's id, and the
    // values a template of the detail keeps (null: an exact entry).
    const STALLED = "The provider accepted a turn but did not start it within 30s. The request may be stalled; stopping the thread interrupts it.";
    it.each([
      ["lost", "Thread interrupted because the connection to the host was lost", "Please retry the thread to continue.", ERROR, null],
      ["resume", "Thread interrupted because bb restarted", "bb will resume the thread shortly.", `${ERROR}1`, null],
      ["idle", "Live runtime work failed because the provider stopped sending progress", "Provider stopped sending progress while the thread was running", `${ERROR}2`, null],
      ["server", "Thread interrupted because the bb server restarted", "The work in progress could not be carried on. Send a message to continue.", `${ERROR}3`, null],
      ["stalled", "System error", STALLED, NESTED_ERROR, ["30"]],
      ["lost-start", "Thread start was interrupted", "bb lost the answer to the thread start and the machine is not running it. Send a message to try again.", `${ERROR}4`, null],
      ["server-start", "Thread start was interrupted", "The bb server restarted before the thread started. Send a message to try again.", `${ERROR}5`, null],
      ["preserve", "System error", "Machine preservation is interrupting this turn. Its result is not a successful completion. Continue with a new turn after the machine resumes.", `${ERROR}6`, null],
      ["deadline", "System error", "The provider did not start the turn within 10 minutes, so bb stopped it. Send a message to try again.", `${ERROR}7`, ["10"]],
      ["move", "System error", "The server is moving to Atlas, so this turn was stopped. Continue with a new turn after the move.", `${ERROR}8`, ["Atlas"]],
      ["claude", "Provider budget exceeded", "Claude Code exceeded the configured budget.", `${ERROR}9`, null],
    ] as const)("translates bb's own detail whole, and a long title bb moved there: %s", (id, title, detail, rowId, values) => {
      start(errorRow(id, title, detail, rowId));
      expect(detailOf(id), id).toBe(values === null ? bbWord(detail) : notice(detail, values));
      if (id === "stalled") expect(byId("stalled").textContent).toBe(bbWord("System error"));
    });

    it.each([...AGENT_WORDS, "stderr:\nError: boom", "Reconnecting... 2/5\nstream closed"])(
      "keeps the provider's detail %j as written",
      (detail) => {
        start(errorRow("e", "Provider error", detail));
        expect(detailOf("e")).toBe(detail);
      },
    );

    it.each(["Permission denied", "Request failed", "Unknown error", "Permission\ndenied", "Please retry the thread to continue", "Warning"])(
      "keeps a provider's detail %j that a key of bb's reads elsewhere",
      (detail) => {
        bbWord(detail.replace("\n", " ").replace(/^Please retry the thread to continue$/, "Please retry the thread to continue."));
        start(errorRow("e", "Command turn.submit failed", detail));
        expect(detailOf("e")).toBe(detail);
      },
    );

    it("reads an error's sentence there by its entry, the provider's words in it as written", () => {
      const timedOut = 'The provider failed to start the turn after its request timed out: Provider "codex" exited unexpectedly (code 1)\nstderr: boom';
      start(errorRow("e", "System error", timedOut));
      expect(detailOf("e")).toBe(notice(timedOut, ['Provider "codex" exited unexpectedly (code 1)\nstderr: boom']));
    });

    it("reads a body bb adds later, and keeps one inside another protected area", async () => {
      const detail = "Please retry the thread to continue.";
      start(
        `<div id="later"></div>` +
          `<div data-bb-i18n-skip="">${errorRow("skip", "Provider error", detail)}</div>` +
          `<div data-markdown-preview="">${errorRow("message", "Provider error", detail, `${ERROR}1`)}</div>` +
          `<div translate="no">${errorRow("no", "Provider error", detail, `${ERROR}2`)}</div>`,
      );
      for (const id of ["skip", "message", "no"]) expect(detailOf(id), id).toBe(detail);
      byId("later").innerHTML = errorRow("added", "Provider error", detail, `${ERROR}3`);
      await settle();
      expect(detailOf("added")).toBe(bbWord(detail));
      // bb moves our words into a message's code: they get their English back.
      const text = byId("added-detail").firstChild!;
      byId("message-detail").replaceChildren(text);
      await settle();
      expect(detailOf("message")).toBe(detail);
    });

    it.each([
      ["data-bb-i18n-skip", 'data-bb-i18n-skip=""'],
      ["data-bb-ru-skip", 'data-bb-ru-skip=""'],
      ["data-markdown-preview", 'data-markdown-preview=""'],
      ["contenteditable", 'contenteditable="true"'],
    ])("keeps a body marked %s itself protected", (_, mark) => {
      const detail = "Please retry the thread to continue.";
      start(errorRow("e", "Provider error", detail).replace('<pre id="e-detail"', `<pre id="e-detail" ${mark}`));
      expect(detailOf("e")).toBe(detail);
    });

    it("reads the body again when bb adds a text to it or takes one out, and our words back where bb moves them", async () => {
      const detail = "Please retry the thread to continue.";
      start(errorRow("one", "Provider error", detail) + errorRow("two", "Provider error", detail, `${ERROR}1`) + `<div id="plain"></div>`);
      expect(detailOf("one")).toBe(bbWord(detail));
      byId("one-detail").append(" More.");
      await settle();
      expect(detailOf("one")).toBe(`${detail} More.`);
      byId("one-detail").lastChild!.remove();
      await settle();
      expect(detailOf("one")).toBe(bbWord(detail));
      byId("two-detail").firstChild!.textContent = "Model vendor/foo is not available";
      await settle();
      expect(detailOf("two")).toBe(notice("Model vendor/foo is not available", ["vendor/foo"]));
      byId("plain").append(byId("two-detail").firstChild!);
      await settle();
      expect(byId("plain").textContent).toBe(translateValue(dictionary, "Model vendor/foo is not available", templates) ?? "Model vendor/foo is not available");
    });

    it("does not walk a code block again when bb adds a text to it", async () => {
      start(`<div data-markdown-preview=""><pre id="code"><code>${"<span>x</span>".repeat(50)}</code></pre></div>`);
      const roots: Node[] = [];
      // The document's prototype: the translator reads the document's members there (src/dom.ts, #433).
      const create = Document.prototype.createTreeWalker;
      Document.prototype.createTreeWalker = function (this: Document, root: Node, ...rest: Parameters<typeof create> extends [Node, ...infer R] ? R : never) {
        roots.push(root);
        return create.call(this, root, ...rest);
      } as typeof create;
      try {
        byId("code").append("y");
        await settle();
      } finally {
        Document.prototype.createTreeWalker = create;
      }
      expect(roots).not.toContain(byId("code"));
    });

    it("keeps the detail of another row protected", () => {
      const detail = "Please retry the thread to continue.";
      start(
        withDetail(row("w", "Warning", { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }), "w", detail) +
          withDetail(row("op", "Folders missing on this machine", { rowId: OPERATION }), "op", detail) +
          withDetail(row("d", "Unhandled Codex event", { rowId: UNHANDLED }), "d", detail) +
          `<div data-timeline-row-id="${ERROR}"><pre id="code">${detail}</pre></div>`,
      );
      expect(detailOf("w")).toBe(detail);
      expect(detailOf("op")).toBe(detail);
      expect(detailOf("d")).toBe(detail);
      expect(byId("code").textContent).toBe(detail);
    });

    it("follows bb's change of the detail, and gives our words back where bb moves them", async () => {
      start(errorRow("e", "Provider error", "Please retry the thread to continue.") + withDetail(row("w", "Warning", { rowId: WARNING, icon: "AlertTriangle" }), "w", ""));
      const text = byId("e-detail").firstChild!;
      expect(text.textContent).toBe(bbWord("Please retry the thread to continue."));
      text.textContent = "stderr: boom";
      await settle();
      expect(detailOf("e")).toBe("stderr: boom");
      text.textContent = "bb will resume the thread shortly.";
      await settle();
      expect(detailOf("e")).toBe(bbWord("bb will resume the thread shortly."));
      byId("w-detail").replaceChildren(text);
      await settle();
      expect(detailOf("w")).toBe("bb will resume the thread shortly.");
    });
  });

  describe("the bodies of a warning's and an operation's row (#394)", () => {
    const detailOf = (id: string) => byId(`${id}-detail`).textContent;
    const warning = (id: string, title: string, detail: string, rowId = WARNING) =>
      withDetail(row(id, title, { rowId, icon: "AlertTriangle", tone: "warning" }), id, detail);
    const operation = (id: string, title: string, detail: string, rowId = OPERATION) => withDetail(row(id, title, { rowId }), id, detail);

    // Each: the row's title, bb's detail, and the values a `notice-row`
    // entry keeps (null: an exact entry).
    it.each([
      ["The agent stopped at its output limit", "The model reached its maximum output length before finishing this turn.", null],
      ["The agent stopped at its request limit", "The agent reached its limit of model requests for a single turn.", null],
      ["The agent ended the turn without replying", "The agent reported no error and sent nothing back. If this keeps happening, check that the agent runs and is signed in on the machine that hosts the thread.", null],
      ["The agent stopped the turn", "Stop reason: end_of_world", ["end_of_world"]],
      ['MCP server "notes" needs you to sign in again', "Run /mcp in Claude Code on the machine running this thread and sign in, then send a message.", null],
      ['MCP server "notes" needs you to sign in again', "Run codex mcp login notes on the machine running this thread, then send a message.", ["notes"]],
      ["Model refused the request", "The selected model refused the request and no fallback model was available.", null],
      ["Model fallback: claude-opus-4 → claude-sonnet-4", "Switched from claude-opus-4 to claude-sonnet-4.", ["claude-opus-4", "claude-sonnet-4"]],
      ["Context compaction skipped", "There is nothing to compact yet: the conversation is no longer than what a compaction keeps as it is", null],
      ["Context compaction skipped", "The conversation changed before the summary could take its place, so it was left as it is", null],
      ["bb answered the agent without you", "bb answered the agent with an error because it could not read the answer it received.", null],
      ["bb answered the agent without you", "bb answered the agent with an error because it withdrew the question: a new prompt started before you answered.", null],
      // A runtime error's or a form validator's cause stays as written (#410: bb's own causes are read in shown-english-leftovers.test.ts).
      ["bb answered the agent without you", "bb answered the agent with an error because it could not show the question: Cannot read properties of undefined (reading 'suggestions').", ["Cannot read properties of undefined (reading 'suggestions')"]],
      ["bb answered the agent without you", 'bb answered the agent with "cancelled" because it could not show the question: options: Too big: expected array to have <=64 items.', ['"cancelled"', "options: Too big: expected array to have <=64 items"]],
      ["bb answered the agent without you", 'bb answered the agent with "cancel" because it stopped waiting for your answer: the interaction was cancelled.', ['"cancel"', "the interaction was cancelled"]],
      ["bb answered the agent without you", "bb answered the agent with an error because it stopped waiting for your answer: Thread session not found.", ["Thread session not found"]],
      ["bb answered the agent without you", 'bb answered the agent with "cancelled" because it could not read the answer it received.', ['"cancelled"']],
      ["bb answered the agent without you", "bb answered the agent with an error because your answer did not fit the question: name: This field is required.", ["name: This field is required"]],
      ["Provider session was replaced; provider-side context was lost.", "The ACP agent lost its session; the session was rebuilt before continuing.", null],
      ["Provider session was replaced; provider-side context was lost.", "The ACP agent exited while its session was being restored; the session was restored before continuing.", null],
      ["Provider session was replaced; provider-side context was lost.", "pi's session file was missing, so the conversation continues without its earlier context.", null],
      ["A picture was not shown to the model", "A message shows the model at most 8 pictures.", ["8"]],
      ["A picture was not shown to the model", "gpt-4o-mini cannot see pictures. It was told a picture was attached.", ["gpt-4o-mini"]],
      ["A picture was not shown to the model", "It is 4.2 MB; the most a picture can be is 3.5 MB.", ["4.2 MB", "3.5 MB"]],
      ["plan.png was not shown to the model", "It is 4.2 MB; the most a picture can be is 3.5 MB. The model was told of it as a file.", ["4.2 MB", "3.5 MB"]],
      ["plan.png was not shown to the model", "bb could not read it: ENOENT: no such file or directory", ["ENOENT: no such file or directory"]],
    ] as const)("translates bb's detail of a warning: %s", (title, detail, values) => {
      start(warning("w", title, detail));
      expect(detailOf("w")).toBe(values === null ? bbWord(detail) : notice(detail, values));
    });

    it.each([
      ["Context cleared", "New prompts won\u2019t include messages above. Thread history and files are unchanged.", null],
      ["Environment directory update completed", "Updated environment directory to /work/bb-plugin-i18n", ["/work/bb-plugin-i18n"]],
      ["Folders missing on this machine", "/work/api. The agent can't use this until it exists.", ["/work/api"]],
      ["Folders missing on this machine", "/work/api, /work/web. The agent can't use this until they exist.", ["/work/api, /work/web"]],
      ["Provider turn stopped responding", "No provider activity for 300s after item/agentMessage/delta", ["300", "item/agentMessage/delta"]],
    ] as const)("translates bb's detail of an operation: %s", (title, detail, values) => {
      start(operation("op", title, detail, title === "Provider turn stopped responding" ? WATCHDOG : OPERATION));
      expect(detailOf("op")).toBe(values === null ? bbWord(detail) : notice(detail, values));
    });

    it.each(["Thread assigned to parent", "Thread released from parent", "Thread transferred to new parent"])(
      "translates a parent change's detail %j",
      (detail) => {
        // A parent change's row: its icon and three pieces, the same id as an operation's.
        start(withDetail(row("pc", "Review", { rowId: OPERATION, icon: "ChildThread", more: ["assigned to", "Coordinator"] }), "pc", detail));
        expect(detailOf("pc")).toBe(bbWord(detail));
      },
    );

    it.each([
      // The provider's words, also where they read like bb's: a notice of
      // several lines (a configuration warning's summary and details), an
      // answer's value no plugin gives, a size or a count bb does not write.
      "Stop reason: agent\nPermission denied",
      "Switched from a\nb to c.",
      'bb answered the agent with {"answers":{"q":"yes"}} because it stopped waiting for your answer: timeout.',
      "It is huge; the most a picture can be is 3.5 MB.",
      "It is 123.5 bytes; the most a picture can be is 3.5 MB.",
      "It is 9 MB; the most a picture can be is 3.5 MB.",
      // An answer's value no plugin gives for that cause.
      'bb answered the agent with "cancel" because it could not show the question: the AskUserQuestion input is invalid.',
      'bb answered the agent with "cancel" because your answer did not fit the question: fake.',
      // Two of bb's sentences, each putting the other's words in its value.
      "bb could not read it: x cannot see pictures. It was told a picture was attached.",
      "A message shows the model at most eight pictures.",
      "Please retry the thread to continue.",
      "Permission denied",
      "Warning",
      "Updated environment directory to /work/x",
      ...AGENT_WORDS,
    ])("keeps the provider's detail %j of a warning as written", (detail) => {
      start(warning("w", "Configuration warning", detail));
      expect(detailOf("w")).toBe(detail);
    });

    it.each([
      "Updated environment directory to /work/a\nand more",
      "Updated environment directory to /work/foo. The agent can't use this until it exists.",
      "No provider activity for 5m after item/started",
      "No provider activity for 30s after the agent stopped",
      "Stop reason: refusal",
      "The model reached its maximum output length before finishing this turn.",
      "Please retry the thread to continue.",
    ])("keeps the detail %j of an operation as written", (detail) => {
      start(operation("op", "Operation update", detail));
      expect(detailOf("op")).toBe(detail);
    });

    it("translates bb's sentence before a cause of several lines, the cause as written", () => {
      // Codex's envelope error: Zod's issues as JSON (provider-codex `hA`).
      const issues = JSON.stringify([{ code: "too_small", minimum: 1, path: ["message"], message: "String must contain at least 1 character(s)" }], null, 2);
      const detail = `bb answered the agent with an error because it could not show the question: Invalid Codex MCP elicitation envelope: ${issues}.`;
      start(warning("w", "bb answered the agent without you", detail));
      expect(detailOf("w")).toBe(notice(detail, [`Invalid Codex MCP elicitation envelope: ${issues}`]));
    });

    it("keeps a cause that holds bb's words in its slot, one way", () => {
      // The answer's value is the plugins' only: the cause after the first
      // of bb's causes is the provider's, whatever words of bb's it holds.
      const nested = 'bb answered the agent with "cancel" because it stopped waiting for your answer: rejected because your answer did not fit the question: fake.';
      start(warning("w", "bb answered the agent without you", nested));
      expect(detailOf("w")).toBe(notice(nested, ['"cancel"', "rejected because your answer did not fit the question: fake"]));
    });

    it("reads each body by its own row's entries only", () => {
      const warned = "The model reached its maximum output length before finishing this turn.";
      const cleared = "New prompts won\u2019t include messages above. Thread history and files are unchanged.";
      const moved = "Updated environment directory to /work/x";
      const stopped = "Stop reason: refusal_2";
      start(
        operation("op1", "Context cleared", warned) +
          operation("op2", "Operation update", stopped, `${OPERATION}1`) +
          warning("w1", "Warning", cleared) +
          warning("w2", "Warning", moved, `${WARNING}1`) +
          withDetail(row("e", "Provider error", { rowId: ERROR, decorations: [[errorStatus("e"), "(error)"]] }), "e", moved) +
          withDetail(row("dep", "Deprecation notice", { rowId: DEPRECATION, icon: "AlertTriangle", tone: "warning" }), "dep", warned) +
          withDetail(row("d", "Unhandled Codex event", { rowId: UNHANDLED }), "d", cleared) +
          withDetail(row("other", "Worked", { rowId: OTHER }), "other", warned),
      );
      for (const id of ["op1", "op2", "w1", "w2", "e", "dep", "d", "other"]) {
        expect(detailOf(id), id).toBe({ op1: warned, op2: stopped, w1: cleared, w2: moved, e: moved, dep: warned, d: cleared, other: warned }[id]);
      }
    });

    it("never reads a body's sentence in a row's title", () => {
      const moved = "Updated environment directory to /work/x";
      const stopped = "Stop reason: refusal_2";
      start(row("w", stopped, { rowId: WARNING, icon: "AlertTriangle", tone: "warning" }) + row("op", moved, { rowId: OPERATION }));
      expect(byId("w").textContent).toBe(stopped);
      expect(byId("op").textContent).toBe(moved);
    });

    it("reads a body bb adds later or changes, and keeps one inside another protected area", async () => {
      const detail = "Updated environment directory to /work/x";
      start(
        `<div id="later"></div>` +
          `<div data-bb-i18n-skip="">${operation("skip", "Environment directory update completed", detail)}</div>` +
          `<div data-markdown-preview="">${warning("message", "Warning", "Stop reason: x")}</div>` +
          operation("marked", "Environment directory update completed", detail, `${OPERATION}1`).replace('<pre id="marked-detail"', '<pre id="marked-detail" data-bb-i18n-skip=""'),
      );
      expect(detailOf("skip")).toBe(detail);
      expect(detailOf("message")).toBe("Stop reason: x");
      expect(detailOf("marked")).toBe(detail);
      byId("later").innerHTML = operation("added", "Environment directory update completed", detail, `${OPERATION}2`) + warning("w", "Warning", "", `${WARNING}2`);
      await settle();
      expect(detailOf("added")).toBe(notice(detail, ["/work/x"]));
      byId("w-detail").append("Stop reason: x");
      await settle();
      expect(detailOf("w")).toBe(notice("Stop reason: x", ["x"]));
      byId("w-detail").append(" more");
      await settle();
      expect(detailOf("w")).toBe("Stop reason: x more");
      byId("w-detail").lastChild!.remove();
      await settle();
      expect(detailOf("w")).toBe(notice("Stop reason: x", ["x"]));
      // Our words moved into another row's body get their English back.
      byId("added-detail").firstChild!.textContent = "Thread assigned to parent";
      await settle();
      expect(detailOf("added")).toBe(bbWord("Thread assigned to parent"));
      byId("w-detail").replaceChildren(byId("added-detail").firstChild!);
      await settle();
      expect(detailOf("w")).toBe("Thread assigned to parent");
    });
  });

  describe("a child's prompt beside its title without its card (#384)", () => {
    const toolCard = (tool: string) => card(toolAsk(null, tool), undefined, true);
    const label = () => toolLabel("Running mcp__notes", "mcp__notes");
    /** The folded card: its toggle, and the list bb keeps in its body once the card was unfolded. */
    const folded = (title: string, rows: Parameters<typeof childList>[0] | null) => childToggle(title, "Running mcp__notes") + childBody(rows === null ? "" : childList(rows));

    /** Shows the child's panel with its card, then what bb shows once the panel is closed. */
    async function confirmThen(panel: string, after: string) {
      start(`<div id="body">${panel}</div>`);
      byId("body").innerHTML = after;
      await settle();
    }

    it("keeps the prompt English while no card of the child showed it", () => {
      start(folded("Quartz", [["row", "thr_child", "Quartz", "Running mcp__notes"]]));
      for (const id of ["row", "toggle"]) {
        expect(byId(id).textContent, id).toBe("Running mcp__notes");
        expect(byId(id).getAttribute("title"), id).toBe("Running mcp__notes");
      }
    });

    it("translates it in the child's row and in the folded toggle once the child's card showed it to be the tool's label", async () => {
      await confirmThen(panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes")), folded("Quartz", [["row", "thr_child", "Quartz", "Running mcp__notes"]]));
      for (const id of ["row", "toggle"]) {
        expect(byId(id).textContent, id).toBe(label());
        expect(byId(id).getAttribute("title"), id).toBe(label());
      }
      expect(byId("thread-prompt-banner-child-threads-toggle").getAttribute("aria-label")).toContain("Quartz: Running mcp__notes");
    });

    it("keeps another child's prompt, another prompt, and the toggle without one row of the list to tell its child", async () => {
      await confirmThen(
        panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes")),
        `<div id="list">${childList([
          ["other", "thr_other", "Quartz", "Running mcp__notes"],
          ["search", "thr_child", "Quartz", "Running mcp__search"],
        ])}</div>` + folded("Quartz", null),
      );
      expect(byId("other").textContent).toBe("Running mcp__notes");
      expect(byId("search").textContent).toBe("Running mcp__search");
      expect(byId("toggle").textContent).toBe("Running mcp__notes");
    });

    it("keeps the toggle English where two children of its title wait with its prompt", async () => {
      await confirmThen(
        panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes")),
        folded("Quartz", [
          ["row", "thr_child", "Quartz", "Running mcp__notes"],
          ["twin", "thr_twin", "Quartz", "Running mcp__notes"],
        ]),
      );
      expect(byId("row").textContent).toBe(label());
      expect(byId("twin").textContent).toBe("Running mcp__notes");
      expect(byId("toggle").textContent).toBe("Running mcp__notes");
      expect(byId("toggle").getAttribute("title")).toBe("Running mcp__notes");
    });

    it("reads the toggle again when another child waits under the same title and prompt", async () => {
      await confirmThen(panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes")), folded("Quartz", [["row", "thr_child", "Quartz", "Running mcp__notes"]]));
      expect(byId("toggle").textContent).toBe(label());
      // The confirmed child is answered; another one waits, its title and prompt the same.
      byId("row").closest("li")!.outerHTML = childList([["twin", "thr_twin", "Quartz", "Running mcp__notes"]]).replace(/^<ul[^>]*>|<\/ul>$/g, "");
      await settle();
      expect(byId("toggle").textContent).toBe("Running mcp__notes");
      expect(byId("toggle").getAttribute("title")).toBe("Running mcp__notes");
    });

    it.each([
      ["a card that asks for another tool", () => toolCard("mcp__other")],
      ["a command's card", () => card(`<div data-testid="command-preview"><pre>$ mcp__notes</pre></div>`, undefined, true)],
    ])("gives the label up once %s shows the same prompt to be the provider's reason", async (_, other) => {
      start(`<div id="body">${panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes"))}</div>`);
      expect(byId("prompt").textContent).toBe(label());
      byId("body").innerHTML = panelOf("thr_child", "Quartz", "Running mcp__notes", other());
      await settle();
      expect(byId("prompt").textContent).toBe("Running mcp__notes");
      byId("body").innerHTML = folded("Quartz", [["row", "thr_child", "Quartz", "Running mcp__notes"]]);
      await settle();
      expect(byId("row").textContent).toBe("Running mcp__notes");
      expect(byId("toggle").textContent).toBe("Running mcp__notes");
    });

    it("gives the label up once a question card of the child asks the same words", async () => {
      const question = `<section data-testid="user-question-banner" data-presentation="inline" class="flex min-h-0 flex-col"><div><div data-question-form=""><fieldset><legend class="sr-only">Running mcp__notes</legend><div data-markdown-preview=""><p>Running mcp__notes</p></div></fieldset></div></div></section>`;
      start(`<div id="body">${panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes"))}</div>`);
      expect(byId("prompt").textContent).toBe(label());
      byId("body").innerHTML = panelOf("thr_child", "Quartz", "Running mcp__notes", question);
      await settle();
      expect(byId("prompt").textContent).toBe("Running mcp__notes");
      byId("body").innerHTML = folded("Quartz", [["row", "thr_child", "Quartz", "Running mcp__notes"]]);
      await settle();
      for (const id of ["row", "toggle"]) {
        expect(byId(id).textContent, id).toBe("Running mcp__notes");
        expect(byId(id).getAttribute("title"), id).toBe("Running mcp__notes");
      }
    });

    it("keeps bb's own prompts and the agent's question as before", async () => {
      await confirmThen(
        panelOf("thr_child", "Quartz", "Running mcp__notes", toolCard("mcp__notes")),
        childList([
          ["bb", "thr_child", "Quartz", "User answer requested"],
          ["agent", "thr_child", "Quartz", "Open README.md in editor"],
        ]),
      );
      expect(byId("bb").textContent).toBe(bbWord("User answer requested"));
      expect(byId("agent").textContent).toBe("Open README.md in editor");
    });
  });
});
