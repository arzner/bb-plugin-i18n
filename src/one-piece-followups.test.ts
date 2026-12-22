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

/** Row ids as bb 0.52 builds them (`Ld`, `op`, `parseErrorMessage`; a nested row after its parent's `:child:`). */
const BUNDLE = "thr_1:turn_1:work-summary:thr_1:command:call_1";
const WARNING = "thr_1:op:warning:12";
const DEPRECATION = "thr_1:op:deprecation:13";
const ERROR = "thr_1:error:14";
const NESTED_ERROR = "thr_1:tool:call_9:child:thr_2:error:3";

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
      const nested = row("nested", "Waiting for PostgreSQL to be ready", { rowId: "thr_1:op:operation:4" });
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
        row("op", message, { rowId: "thr_1:op:operation:6" }) +
          `<div id="notice" data-timeline-row-id="${rowId}"></div>` +
          `<div id="back" data-timeline-row-id="thr_1:op:operation:7"></div>`,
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
      start(row("op", message, { rowId: "thr_1:op:operation:5" }));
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
});
