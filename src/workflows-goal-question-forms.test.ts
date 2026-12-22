// @vitest-environment jsdom
/**
 * #359 on bb 0.52.0's markup, in every language: a person's or an agent's
 * words that bb shows outside a protected area, kept as written, bb's
 * words around them translated:
 *
 * - a workflow's name in its card above the composer (thread-detail `BX`,
 *   `zX`, `VX`; the workflows plugin's banner `Pr`, `Mt`), in the plugin's
 *   panel of a run (`Or`) and its tab, and read whole in the hints that
 *   hold it ("Workflow: <name>", "Collapse workflow <name>");
 * - Codex's goal (provider-codex `Gi` in plugin-frontend's card `n6`);
 * - the question forms of ask-user-question, Codex and Pi (`[data-question-form]`
 *   in bb's shell `Uq` of a plugin's request, `jJ`), their shell's title,
 *   and a Pi extension's request that is no choice;
 * - a panel tab's context menu, "<label> tab actions" (ThreadSecondaryPanel
 *   `vt`), read with the tab's label whole as its close button does.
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

/** Names and words that read like bb's labels, or like a template's start or end (the reviews of #349, #353). */
const WORDS: readonly string[] = [
  "Settings",
  "Open README.md in editor",
  "Running tests",
  "Waiting for PostgreSQL to be ready",
  "The preview didn't load.",
  "disconnected",
  "README (empty)",
  "Workflow run",
];

/** Workflows' names as the plugin takes them (kebab-case, workflows `Da`) that are keys of the dictionaries. */
const WORKFLOW_NAMES: readonly string[] = ["failed", "warm", "built-in", "search", "all", "workflows", ...WORDS];

/** A stand-in name no entry reads: a hint's template with it, the stand-in replaced, is the hint with a name kept whole. */
const STAND_IN = "Zqxjv";

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** bb's icon (`Jn` with an icon around shared-ui's `Icon`, a built-in icon an `svg` of its own): the motion span, the icon. */
const icon = (name: string) =>
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center size-3.5" data-motion="shine">` +
  `<svg data-icon="${name}" data-icon-root="" class="size-full" aria-hidden="true" viewBox="0 0 24 24"></svg></span>`;

/**
 * The row of a workflow's toggle (thread-detail `zX`, the plugin's `Mt`):
 * the icon, the name, the agents (one text in `zX`, `RX`; four in `Mt`,
 * `[n, "/", s, " agents"]`), the time, the progress.
 */
const workflowRow = (name: string, agents: string, split = false) =>
  icon("Workflow") +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5 text-left">` +
  `<span id="wf-name" class="min-w-0 truncate font-medium text-foreground" title="${escape(name)}">${escape(name)}</span>` +
  `<span id="wf-agents" class="shrink-0 text-2xs tabular-nums text-subtle-foreground">${split ? agents.replace(/^(\d+)\/(\d+)( agents)$/, "$1<!---->/<!---->$2<!---->$3") : agents}</span>` +
  `<span class="shrink-0 text-2xs tabular-nums text-subtle-foreground"><span>3m</span></span></span>` +
  `<div class="flex gap-1 w-16 shrink-0" role="presentation" aria-hidden="true"><span class="h-[3px] min-w-1 flex-1 rounded-full"></span></div>`;

/** The fold button at the end of a card's body (plugin-frontend `m3`, `n3`). */
const fold = (body: string, label: string, id: string) =>
  `<div class="px-1 pb-1"><button type="button" id="${id}" aria-expanded="true" aria-controls="${body}" aria-label="${escape(label)}" class="flex min-h-6 w-full">` +
  `<svg data-icon="ChevronUp" aria-hidden="true"></svg></button></div>`;

/** A workflow's card above the composer (thread-detail `BX` in `Da`), unfolded. */
const composerWorkflow = (name: string) =>
  `<section aria-label="Workflow" class="overflow-hidden" style="min-height: 32px;">` +
  `<button type="button" id="wf-toggle" aria-expanded="true" aria-controls="wf-body" aria-label="${escape(`Workflow: ${name}`)}" class="flex min-h-8 w-full">` +
  workflowRow(name, "2/5 agents") +
  `<svg data-icon="ChevronDown" aria-hidden="true"></svg></button>` +
  `<section id="wf-body" role="region" aria-labelledby="wf-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="relative isolate min-w-0" data-detail-scroll="base"><div data-detail-scroll-area="base" class="px-2.5 py-2">` +
  `<div class="flex flex-col gap-1.5"><div><span class="text-xs font-medium">Phase one</span></div></div></div></div>` +
  fold("wf-body", `Collapse workflow ${name}`, "wf-fold") +
  `</div></section></section>`;

/** Two workflows above the composer, folded into a stack (thread-detail `VX`). */
const workflowStack = (name: string) =>
  `<div><section aria-label="Workflows" class="overflow-hidden" style="min-height: 32px;">` +
  `<button type="button" id="wf-stack" aria-expanded="false" aria-label="2 workflows running. Show all" class="flex min-h-8 w-full">` +
  workflowRow(name, "0/3 agents") +
  `<span class="shrink-0 text-2xs">2</span></button></section></div>`;

/** The workflows plugin's card above the composer (`Pr`): the group of its toggle and its panel button, the body. */
const pluginWorkflow = (name: string) =>
  `<section aria-label="Workflow" class="overflow-hidden rounded-lg border" style="min-height: 32px;">` +
  `<div id="wf-group" role="group" aria-label="${escape(`Workflow controls: ${name}`)}" class="flex w-full items-stretch">` +
  `<button type="button" id="wf-toggle" aria-expanded="false" aria-controls="wf-body" aria-label="${escape(`Workflow: ${name}`)}" class="flex min-h-8">` +
  workflowRow(name, "2/5 agents", true) +
  `<svg data-icon="ChevronDown" aria-hidden="true"></svg></button>` +
  `<button type="button" id="wf-open" aria-label="${escape(`Open workflow ${name} in side panel`)}" class="flex size-8"><svg data-icon="ArrowRight" aria-hidden="true"></svg></button></div>` +
  `<section id="wf-body" role="region" aria-labelledby="wf-toggle" aria-hidden="true" inert="" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="flex flex-col"></div>` +
  fold("wf-body", `Collapse workflow ${name}`, "wf-fold") +
  `</div></section></section>`;

/** The workflows plugin's panel of a run (`Or`): the name, the description, bb's headings. */
const workflowPanel = (name: string, description: string) =>
  `<div class="h-full min-h-0 flex-1 bg-border"><div class="flex h-full min-h-0 flex-col bg-border">` +
  `<div data-detail-scroll-area="workflow-panel" class="min-h-0 flex-1 overflow-y-auto p-4">` +
  `<div class="flex items-start gap-2"><div class="min-w-0 flex-1">` +
  `<h2 id="panel-name" class="truncate text-sm font-medium text-foreground">${escape(name)}</h2>` +
  `<p id="panel-description" class="mt-1 text-xs leading-relaxed text-muted-foreground">${escape(description)}</p></div></div>` +
  `<div class="my-4 h-px bg-border-seam"></div><h3 id="panel-phases" class="mb-2 text-xs font-medium text-muted-foreground">Phases</h3>` +
  `<h3 id="panel-details" class="mb-2 text-xs font-medium text-muted-foreground">Run details</h3></div></div></div>`;

/**
 * A tab of a thread's panel (tab-pill `b`, thread-and-compose `Ch`): a
 * file's preview, bb's own tab (its icon at the panel's size, `GF`), the
 * workflows plugin's tab of a run (`plugin-panel`, the plugin's icon at the
 * panel's size) or the plugin's page (`plugin-detail`, its icon at
 * `size-3.5`); in the compact strip (`rt`) the label is the select button's
 * `aria-label` too.
 */
const panelTab = (
  label: string,
  kind: "file" | "bb" | "workflow" | "workflows-page",
  trigger: "open" | "closed" | null = null,
  compact = false,
) => {
  const visual = { file: "File", bb: "Terminal", workflow: "Workflow", "workflows-page": "Workflow" }[kind];
  // A panel tab's icon (`GF`) and the plugin's page's (`WA` with `size-3.5`), bb's built-in icons as `svg`.
  const size = kind === "workflows-page" ? "shrink-0 size-3.5" : "size-3.5 shrink-0 max-md:pointer-coarse:size-5";
  const tab =
    `<div data-tab-pill="" class="group/tab-pill relative inline-flex h-7 shrink-0 items-center rounded-md">` +
    `<button type="button" id="tab-select"${compact ? ` aria-label="${escape(label)}"` : ""} aria-pressed="true" class="flex h-full min-w-0 items-center rounded-md pl-1.5 pr-2${kind === "file" ? " max-md:pointer-coarse:pl-3.5" : ""}${compact ? " px-2" : ""}">` +
    `<span class="inline-flex size-4 shrink-0 items-center justify-center mr-1.5"><svg data-icon="${visual}" data-icon-root="" class="${size}" aria-hidden="true"></svg></span>` +
    `<span id="tab-label" class="truncate max-w-[160px]"${compact ? "" : ` title="${escape(label)}"`}>${escape(label)}</span></button>` +
    `<button type="button" id="tab-close" aria-label="${escape(`Close ${label}`)}" data-tab-pill-close="true" class="pointer-events-none absolute left-1 top-1/2 z-10">` +
    `<span class="inline-flex size-full items-center justify-center rounded-sm"><svg data-icon="X" aria-hidden="true"></svg></span></button></div>`;
  return trigger === null
    ? tab
    : `<div data-secondary-panel-tab-content="" class="flex w-max items-center gap-1"><div class="shrink-0" data-state="${trigger}">${tab}</div></div>`;
};

/** A panel tab's context menu (Radix, a portal of its own, `vt`). */
const tabActions = (label: string) =>
  `<div data-radix-popper-content-wrapper=""><div id="tab-menu" role="menu" aria-orientation="vertical" data-state="open" aria-label="${escape(`${label} tab actions`)}" tabindex="-1">` +
  `<div role="menuitem" id="close-tab" tabindex="-1">Close tab</div><div role="separator"></div>` +
  `<div role="menuitem" tabindex="-1" aria-disabled="true">Close other tabs</div>` +
  `<div role="menuitem" tabindex="-1" aria-disabled="true">Close tabs to the right</div></div></div>`;

/** Codex's goal above the composer (provider-codex `Gi` in plugin-frontend's card `n6`), unfolded. */
const goalCard = (objective: string) =>
  `<section aria-label="Goal" class="overflow-hidden" style="min-height: 32px;">` +
  `<div role="group" aria-label="Goal controls" class="flex w-full items-stretch">` +
  `<button type="button" id="goal-toggle" aria-expanded="true" aria-controls="goal-body" aria-label="Goal" class="flex min-h-8 min-w-0 flex-1">` +
  icon("Target") +
  `<span id="goal-title" class="bb-motion-shine min-w-0 flex-1 truncate text-left" data-motion="shine">Active</span>` +
  `<svg data-icon="ChevronDown" aria-hidden="true"></svg></button>` +
  `<button type="button" id="goal-dismiss" aria-label="Clear active Goal" class="flex size-8"><svg data-icon="X" aria-hidden="true"></svg></button></div>` +
  `<section id="goal-body" role="region" aria-labelledby="goal-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="space-y-2 px-3 pb-2.5 pt-2">` +
  `<p id="goal-objective" class="whitespace-pre-wrap text-xs leading-relaxed text-foreground/90">${escape(objective.trim().length > 0 ? objective : "No goal objective.")}</p>` +
  `<div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">` +
  `<span class="inline-flex items-center gap-1.5"><svg data-icon="Zap" aria-hidden="true"></svg>12k tokens</span>` +
  `<span class="inline-flex items-center gap-1.5 tabular-nums"><svg data-icon="Clock" aria-hidden="true"></svg>3m</span></div></div>` +
  fold("goal-body", "Collapse Active", "goal-fold") +
  `</div></section></section>`;

interface Question {
  readonly prompt: string;
  readonly shortLabel: string;
  readonly options: readonly { readonly label: string; readonly description?: string }[];
}

/**
 * A plugin's question form (ask-user-question `Nt`, Codex's and Pi's copies
 * of it): the tabs of several questions, the fieldset with the question
 * (the SDK's Markdown), the options, bb's "Other…" and the answer field,
 * the footer.
 */
function questionForm(questions: readonly Question[], at = 0, typed = true) {
  const tabs =
    questions.length < 2
      ? ""
      : `<div class="mb-2 flex shrink-0 items-center gap-2"><div class="relative min-w-0 flex-1">` +
        `<div data-question-tabs="" class="relative flex min-w-0 items-center gap-1 overflow-x-auto">` +
        questions
          .map(
            (question, index) =>
              `<div class="relative inline-flex h-7 shrink-0 items-center rounded-md"><button type="button" id="tab-${index}" aria-pressed="${index === at}" ` +
              `title="${escape(question.prompt)}" class="flex h-full min-w-0 items-center rounded-md px-2">` +
              `<span id="tab-${index}-label" class="truncate text-xs" style="max-width: 180px;">${escape(question.shortLabel)}</span></button></div>`,
          )
          .join("") +
        `</div></div><span class="shrink-0 text-xs text-muted-foreground">${at + 1}<!----> of <!---->${questions.length}</span></div>`;
  const question = questions[at]!;
  const options = question.options
    .map(
      (option, index) =>
        `<div><button type="button" id="option-${index}" aria-pressed="false" class="flex w-full items-start gap-2.5 rounded-md px-2.5 py-1.5 text-left">` +
        `<span class="flex size-4 shrink-0 items-center justify-center border rounded-full border-input"></span>` +
        `<span class="min-w-0 flex-1"><span id="option-${index}-label" class="block text-xs text-foreground">${escape(option.label)}</span>` +
        (option.description === undefined
          ? ""
          : `<span id="option-${index}-description" class="mt-0.5 block text-xs leading-snug text-muted-foreground">${escape(option.description)}</span>`) +
        `</span><kbd aria-hidden="true" class="shrink-0 text-xs font-normal text-subtle-foreground">${index + 1}</kbd></button></div>`,
    )
    .join("");
  return (
    `<div tabindex="-1" data-question-form="" class="-m-1 flex min-h-0 flex-col rounded-md p-1 text-xs text-muted-foreground">` +
    tabs +
    `<div><fieldset class="min-w-0"><legend id="legend" class="sr-only">${escape(question.prompt)}</legend>` +
    `<div data-markdown-preview="" class="text-xs font-medium text-foreground"><p id="prompt">${escape(question.prompt)}</p></div>` +
    `<div class="space-y-0.5 mt-1">${options}` +
    `<button type="button" id="other" aria-pressed="true" class="flex w-full items-start gap-2.5"><span class="flex size-4"></span>` +
    `<span class="min-w-0 flex-1"><span class="block text-xs text-foreground">Other…</span></span></button></div>` +
    (typed
      ? `<textarea id="answer" aria-label="${escape(`${question.shortLabel} answer`)}" rows="1" autocomplete="off" placeholder="Type your own answer…" class="mt-2 block w-full"></textarea>`
      : "") +
    `</fieldset></div>` +
    `<div class="flex shrink-0 items-center justify-between gap-2 mt-3"><button type="button" id="cancel" class="h-7">Cancel</button>` +
    `<div class="flex items-center gap-2"><button type="button" id="submit" class="h-7">Submit answer</button></div></div></div>`
  );
}

/**
 * bb's shell of a plugin's request (thread-detail `IJ`, `jJ` in `Uq`),
 * unfolded: the header with the request's title and "Hide details", then
 * bb's line about who asks and the plugin's form in its root.
 */
function requestShell(kind: string, title: string, form: string) {
  const [plugin] = kind.split("/");
  return (
    `<div data-testid="plugin-request-banner" data-request-kind="${kind}">` +
    `<section id="shell" aria-label="${escape(title)}" data-testid="plugin-interaction-shell" data-expanded="" class="@container mb-2 flex min-h-0 min-w-0 max-w-full flex-col overflow-hidden rounded-lg border">` +
    `<div class="flex min-h-9 shrink-0 items-center gap-2 pl-3 pr-1.5 border-b border-border-hairline py-1.5">` +
    `<button type="button" id="shell-toggle" aria-controls="shell-body" aria-expanded="true" aria-label="${escape(title)}" class="flex min-h-7 min-w-0 flex-1 items-center rounded-md text-left">` +
    `<span class="flex min-w-0 flex-1 items-start gap-2"><span class="flex h-[1lh] shrink-0 items-center text-xs"><span aria-hidden="true" class="size-2 shrink-0 rounded-full"></span></span>` +
    `<span id="shell-title" title="${escape(title)}" class="min-w-0 text-xs font-medium text-foreground whitespace-normal">` +
    title
      .split(/([/\\])/)
      .map((piece) => escape(piece) + (piece === "/" || piece === "\\" ? "<wbr>" : ""))
      .join("") +
    `</span></span></button>` +
    `<button type="button" id="shell-details" aria-controls="shell-body" aria-expanded="true" aria-label="Hide details" class="flex size-7 shrink-0"><svg data-icon="ChevronDown" aria-hidden="true"></svg></button></div>` +
    `<div id="shell-body" class="min-h-0 overflow-y-auto px-3 pb-3 pt-2.5"><div>` +
    `<p class="mb-4 text-xs text-muted-foreground">Requested by Ask User Question</p>` +
    `<div data-bb-plugin-root="" data-bb-plugin="${plugin}"><fieldset class="min-w-0">${form}</fieldset></div>` +
    `</div></div></section></div>`
  );
}

/** A Pi extension's request that is no choice (provider-pi `po`): its title, its message, its field, bb's buttons. */
const piRequest = (title: string, message: string, placeholder: string) =>
  `<form class="flex flex-col gap-3 text-xs text-muted-foreground"><p id="pi-title" class="text-sm text-foreground">${escape(title)}</p>` +
  `<p id="pi-message" class="text-sm text-foreground">${escape(message)}</p>` +
  `<input id="pi-input" type="text" class="w-full rounded-md border" placeholder="${escape(placeholder)}" value="">` +
  `<div class="flex items-center justify-between gap-2"><button type="button" id="pi-cancel" class="h-7">Cancel</button><button type="submit" id="pi-submit" class="h-7">Submit</button></div></form>`;

// ---------------------------------------------------------------------------

describe.each(REGISTRY)("workflows, Codex's goal and plugins' question forms in %s (#359)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** bb's hint around `name`, as its template gives it with the name kept whole (English without one). */
  const aroundName = (english: (name: string) => string, name: string) => bbLabel(english(STAND_IN)).split(STAND_IN).join(name);
  const byId = (id: string) => document.getElementById(id)!;

  function start(markup: string) {
    translator?.stop();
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

  describe("a workflow's name", () => {
    it.each(WORKFLOW_NAMES)("keeps %j in the card above the composer, the hints around it whole", (name) => {
      start(composerWorkflow(name));
      expect(byId("wf-name").textContent).toBe(name);
      expect(byId("wf-name").getAttribute("title")).toBe(name);
      expect(byId("wf-toggle").getAttribute("aria-label")).toBe(aroundName((value) => `Workflow: ${value}`, name));
      expect(byId("wf-fold").getAttribute("aria-label")).toBe(aroundName((value) => `Collapse workflow ${value}`, name));
      // bb's words around it.
      expect(byId("wf-agents").textContent).toBe(bbLabel("2/5 agents"));
    });

    it.each(WORKFLOW_NAMES)("keeps %j in a stack of workflows and in the workflows plugin's card", (name) => {
      start(workflowStack(name));
      expect(byId("wf-name").textContent).toBe(name);
      expect(byId("wf-stack").getAttribute("aria-label")).toBe(bbLabel("2 workflows running. Show all"));
      start(pluginWorkflow(name));
      expect(byId("wf-name").textContent).toBe(name);
      expect(byId("wf-name").getAttribute("title")).toBe(name);
      expect(byId("wf-toggle").getAttribute("aria-label")).toBe(aroundName((value) => `Workflow: ${value}`, name));
      expect(byId("wf-group").getAttribute("aria-label")).toBe(aroundName((value) => `Workflow controls: ${value}`, name));
      expect(byId("wf-open").getAttribute("aria-label")).toBe(aroundName((value) => `Open workflow ${value} in side panel`, name));
      expect(byId("wf-fold").getAttribute("aria-label")).toBe(aroundName((value) => `Collapse workflow ${value}`, name));
      // The plugin's count of agents in four texts is read by no entry yet, as before (#366).
      expect(byId("wf-agents").textContent).toBe("2/5 agents");
    });

    it("translates the hints of a workflow's card in a language that has their templates", () => {
      start(composerWorkflow("Nightly release"));
      if (translateValue(dictionary, "Workflow: Nightly release", templates) !== null) {
        expect(byId("wf-toggle").getAttribute("aria-label")).not.toBe("Workflow: Nightly release");
        expect(byId("wf-toggle").getAttribute("aria-label")).toContain("Nightly release");
      }
    });

    it.each(WORKFLOW_NAMES)("keeps %j in the plugin's panel of a run and its tab", (name) => {
      start(workflowPanel(name, name) + panelTab(name, "workflow"));
      expect(byId("panel-name").textContent).toBe(name);
      expect(byId("panel-description").textContent).toBe(name);
      expect(byId("panel-phases").textContent).toBe(bbLabel("Phases"));
      expect(byId("panel-details").textContent).toBe(bbLabel("Run details"));
      expect(byId("tab-label").textContent).toBe(name === "Workflow run" ? bbLabel("Workflow run") : name);
      expect(byId("tab-label").getAttribute("title")).toBe(name === "Workflow run" ? bbLabel("Workflow run") : name);
      const shown = byId("tab-label").textContent!;
      expect(byId("tab-close").getAttribute("aria-label")).toBe(hints.translate("panel-tab", `Close ${name}`, name, shown));
      // In the compact strip the select button names the tab too.
      start(panelTab(name, "workflow", null, true));
      expect(byId("tab-label").textContent).toBe(shown);
      expect(byId("tab-select").getAttribute("aria-label")).toBe(shown);
    });

    it("translates the workflows plugin's own page in a tab, and the hints around its label", () => {
      start(panelTab("Workflows", "workflows-page", "open") + tabActions("Workflows"));
      const shown = bbLabel("Workflows");
      expect(byId("tab-label").textContent).toBe(shown);
      expect(byId("tab-label").getAttribute("title")).toBe(shown);
      expect(byId("tab-close").getAttribute("aria-label")).toBe(hints.translate("panel-tab", "Close Workflows", "Workflows", shown));
      expect(byId("tab-menu").getAttribute("aria-label")).toBe(hints.translate("panel-tab", "Workflows tab actions", "Workflows", shown));
      start(panelTab("Workflows", "workflows-page", null, true));
      expect(byId("tab-select").getAttribute("aria-label")).toBe(shown);
    });

    it("tells a run's tab by an icon a theme draws as a span too", () => {
      start(panelTab("failed", "workflow").replace(/<svg data-icon="Workflow"([^>]*)><\/svg>/, '<span data-icon="Workflow"$1><svg></svg></span>'));
      expect(byId("tab-label").textContent).toBe("failed");
    });
  });

  describe("Codex's goal", () => {
    it.each(WORDS)("keeps the objective %j", (objective) => {
      start(goalCard(objective));
      expect(byId("goal-objective").textContent).toBe(objective);
      // bb's words around it.
      expect(byId("goal-toggle").getAttribute("aria-label")).toBe(bbLabel("Goal"));
      expect(byId("goal-title").textContent).toBe(bbLabel("Active"));
      expect(byId("goal-dismiss").getAttribute("aria-label")).toBe(bbLabel("Clear active Goal"));
    });

    it("translates bb's words for a goal without an objective", () => {
      start(goalCard(""));
      expect(byId("goal-objective").textContent).toBe(bbLabel("No goal objective."));
    });
  });

  describe("a plugin's question form", () => {
    const KINDS = ["ask-user-question/ask-user-question", "provider-codex/async-question", "provider-pi/extension-ui"] as const;

    it.each(KINDS.flatMap((kind) => WORDS.map((words) => [kind, words] as const)))(
      "keeps the agent's words in %s's form: %j",
      (kind, words) => {
        const question = { prompt: words, shortLabel: words, options: [{ label: words, description: words }, { label: "Yes" }] };
        start(requestShell(kind, words, questionForm([question])));
        // The shell's title: its section, its toggle, the span in it.
        expect(byId("shell").getAttribute("aria-label")).toBe(words);
        expect(byId("shell-toggle").getAttribute("aria-label")).toBe(words);
        expect(byId("shell-title").textContent).toBe(words);
        expect(byId("shell-title").getAttribute("title")).toBe(words);
        // The question, the options, the short label in the answer field.
        expect(byId("legend").textContent).toBe(words);
        expect(byId("prompt").textContent).toBe(words);
        expect(byId("option-0-label").textContent).toBe(words);
        expect(byId("option-0-description").textContent).toBe(words);
        expect(byId("option-1-label").textContent).toBe("Yes");
        const expected = hints.translate("answer-field", `${words} answer`, words);
        expect(expected).not.toBeNull();
        expect(byId("answer").getAttribute("aria-label")).toBe(expected);
        // bb's words around them.
        expect(byId("shell-details").getAttribute("aria-label")).toBe(bbLabel("Hide details"));
        expect(byId("answer").getAttribute("placeholder")).toBe(bbLabel("Type your own answer…"));
        expect(byId("other").textContent).toBe(bbLabel("Other…"));
        expect(byId("cancel").textContent).toBe(bbLabel("Cancel"));
        expect(byId("submit").textContent).toBe(bbLabel("Submit answer"));
      },
    );

    it.each(KINDS.slice(0, 2))("translates %s's own title of several questions and keeps the agent's short labels", (kind) => {
      const questions = [
        { prompt: "Which database?", shortLabel: "Settings", options: [{ label: "Postgres" }] },
        { prompt: "Which region?", shortLabel: "Question 2", options: [{ label: "Europe" }] },
        { prompt: "Ship now?", shortLabel: "Question 7", options: [{ label: "Later" }] },
      ];
      start(requestShell(kind, "3 questions", questionForm(questions, 1)));
      expect(byId("shell").getAttribute("aria-label")).toBe(bbLabel("3 questions"));
      expect(byId("shell-toggle").getAttribute("aria-label")).toBe(bbLabel("3 questions"));
      expect(byId("shell-title").textContent).toBe(bbLabel("3 questions"));
      expect(byId("tab-0-label").textContent).toBe("Settings");
      expect(byId("tab-0").getAttribute("title")).toBe("Which database?");
      expect(byId("tab-2-label").textContent).toBe("Question 7");
      // Codex's own label of the second question on the second tab; ask-user-question's is the agent's header.
      if (kind === "provider-codex/async-question") {
        expect(byId("tab-1-label").textContent).toBe(bbLabel("Question 2"));
        expect(byId("answer").getAttribute("aria-label")).toBe(bbLabel("Question 2 answer"));
      } else {
        expect(byId("tab-1-label").textContent).toBe("Question 2");
        expect(byId("answer").getAttribute("aria-label")).toBe(hints.translate("answer-field", "Question 2 answer", "Question 2"));
      }
    });

    it("tells Codex's own short labels from the same words an agent gave ask-user-question", () => {
      const questions = (labels: readonly string[]) =>
        labels.map((shortLabel, index) => ({ prompt: `Question text ${index}`, shortLabel, options: [{ label: "A" }] }));
      // Codex labels every question "Question <n>": its own label, translated.
      start(requestShell("provider-codex/async-question", "2 questions", questionForm(questions(["Question 1", "Question 2"]), 1)));
      expect(byId("tab-1-label").textContent).toBe(bbLabel("Question 2"));
      expect(byId("answer").getAttribute("aria-label")).toBe(bbLabel("Question 2 answer"));
      start(requestShell("provider-codex/async-question", "Which one?", questionForm(questions(["Question 1"]))));
      expect(byId("answer").getAttribute("aria-label")).toBe(bbLabel("Question 1 answer"));
      // ask-user-question's short label is the agent's header, whatever it reads.
      start(requestShell("ask-user-question/ask-user-question", "2 questions", questionForm(questions(["Question 1", "Question 2"]), 1)));
      expect(byId("tab-0-label").textContent).toBe("Question 1");
      expect(byId("tab-1-label").textContent).toBe("Question 2");
      expect(byId("answer").getAttribute("aria-label")).toBe(hints.translate("answer-field", "Question 2 answer", "Question 2"));
      start(requestShell("ask-user-question/ask-user-question", "Question 1", questionForm(questions(["Question 1"]))));
      expect(byId("shell-title").textContent).toBe("Question 1");
      expect(byId("answer").getAttribute("aria-label")).toBe(hints.translate("answer-field", "Question 1 answer", "Question 1"));
    });

    it("reads the title again when the form comes after its shell", async () => {
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator!.flush();
      };
      const loading = `<div id="loading" class="space-y-3" aria-busy="true" aria-label="Loading the Ask User Question form" data-testid="plugin-interaction-loading"></div>`;
      const surfaces = () => [
        byId("shell").getAttribute("aria-label"),
        byId("shell-toggle").getAttribute("aria-label"),
        byId("shell-title").textContent,
        byId("shell-title").getAttribute("title"),
      ];
      const one = [{ prompt: "Pick a size", shortLabel: "2 questions", options: [{ label: "S" }] }];
      const two = [
        { prompt: "Pick a size", shortLabel: "Size", options: [{ label: "S" }] },
        { prompt: "Pick a color", shortLabel: "Color", options: [{ label: "Red" }] },
      ];
      for (const [questions, title] of [
        [one, "2 questions"],
        [two, bbLabel("2 questions")],
      ] as const) {
        // While the plugin's bundle loads, "2 questions" is taken for the plugin's own.
        start(requestShell("ask-user-question/ask-user-question", "2 questions", loading));
        expect(surfaces()).toEqual(Array(4).fill(bbLabel("2 questions")));
        const root = byId("loading").parentElement!;
        root.innerHTML = `<fieldset class="min-w-0">${questionForm(questions)}</fieldset>`;
        await settle();
        expect(surfaces()).toEqual(Array(4).fill(title));
      }
    });

    it("keeps one question's short label that reads like the plugin's title, and a Pi extension's title", () => {
      const one = [{ prompt: "Pick a size", shortLabel: "1 questions", options: [{ label: "S" }] }];
      start(requestShell("ask-user-question/ask-user-question", "1 questions", questionForm(one)));
      expect(byId("shell-title").textContent).toBe("1 questions");
      start(requestShell("provider-pi/extension-ui", "2 questions", questionForm(one)));
      expect(byId("shell").getAttribute("aria-label")).toBe("2 questions");
      expect(byId("shell-title").textContent).toBe("2 questions");
    });

    it("keeps a title with slashes whole, its pieces between bb's line breaks", () => {
      const one = [{ prompt: "Pick a path", shortLabel: "Path", options: [{ label: "src" }] }];
      start(requestShell("ask-user-question/ask-user-question", "Settings/Open README.md in editor", questionForm(one)));
      expect(byId("shell-title").textContent).toBe("Settings/Open README.md in editor");
      expect(byId("shell-title").querySelectorAll("wbr")).toHaveLength(1);
    });

    it.each(WORDS)("keeps a Pi extension's request %j that is no choice", (words) => {
      start(requestShell("provider-pi/extension-ui", words, piRequest(words, words, words)));
      expect(byId("shell-title").textContent).toBe(words);
      expect(byId("pi-title").textContent).toBe(words);
      expect(byId("pi-message").textContent).toBe(words);
      expect(byId("pi-input").getAttribute("placeholder")).toBe(words);
      expect(byId("pi-cancel").textContent).toBe(bbLabel("Cancel"));
      expect(byId("pi-submit").textContent).toBe(bbLabel("Submit"));
    });

    it.each(["Settings", "Open README.md in editor", "3 questions"])(
      "keeps the title %j beside a child's question form in its parent, but the plugin's count",
      (title) => {
        const questions = ["Size", "Color", "Shape"]
          .slice(0, title === "3 questions" ? 3 : 1)
          .map((shortLabel) => ({ prompt: `Pick a ${shortLabel}`, shortLabel, options: [{ label: "S" }] }));
        const card = requestShell("ask-user-question/ask-user-question", title, questionForm(questions)).replace(
          'data-testid="plugin-interaction-shell" data-expanded=""',
          'data-testid="plugin-interaction-shell" data-presentation="inline"',
        );
        start(
          `<div class="px-3 pb-2 pt-2"><div class="flex min-w-0 items-start justify-between gap-2">` +
            `<p class="max-h-[calc(5lh+0.125rem)] min-w-0 flex-1 overflow-y-auto px-2.5 pt-0.5 text-xs text-foreground">` +
            `<a href="/threads/thr_child" class="underline underline-offset-2">Quartz</a>: <span id="child-prompt" class="text-muted-foreground">${escape(title)}</span></p></div>` +
            `<div class="mt-1.5">${card}</div></div>`,
        );
        expect(byId("child-prompt").textContent).toBe(title === "3 questions" ? bbLabel(title) : title);
      },
    );

    it("reads the title beside a child's form again when the form comes later, and keeps another plugin's translated", async () => {
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator!.flush();
      };
      const one = [{ prompt: "Pick a size", shortLabel: "Size", options: [{ label: "S" }] }];
      const inline = (kind: string, title: string) =>
        requestShell(kind, title, questionForm(one)).replace(
          'data-testid="plugin-interaction-shell" data-expanded=""',
          'data-testid="plugin-interaction-shell" data-presentation="inline"',
        );
      const panel = (title: string) =>
        `<div class="px-3 pb-2 pt-2"><div class="flex min-w-0 items-start justify-between gap-2">` +
        `<p class="max-h-[calc(5lh+0.125rem)] min-w-0 flex-1 overflow-y-auto px-2.5 pt-0.5 text-xs text-foreground">` +
        `<a href="/threads/thr_child" class="underline underline-offset-2">Quartz</a>: <span id="child-prompt" class="text-muted-foreground">${escape(title)}</span></p></div>` +
        `<div id="box" class="mt-1.5"></div></div>`;
      start(panel("Settings"));
      expect(byId("child-prompt").textContent).toBe(bbLabel("Settings"));
      byId("box").innerHTML = inline("ask-user-question/ask-user-question", "Settings");
      await settle();
      expect(byId("child-prompt").textContent).toBe("Settings");
      // Another plugin's request: its title is the plugin's label.
      byId("box").innerHTML = inline("acme/pick", "Settings");
      await settle();
      expect(byId("child-prompt").textContent).toBe(bbLabel("Settings"));
    });

    it("keeps translating another plugin's request and its form's own labels", () => {
      // A plugin's form that asks no agent's question: its title is the plugin's label.
      start(requestShell("acme/pick", "Settings", `<p id="acme">Settings</p>`));
      expect(byId("shell").getAttribute("aria-label")).toBe(bbLabel("Settings"));
      expect(byId("shell-title").textContent).toBe(bbLabel("Settings"));
      expect(byId("acme").textContent).toBe(bbLabel("Settings"));
    });
  });

  describe("a panel tab's context menu", () => {
    const TAB_NAMES = ["Open workspace in QA", "README (empty)", "search", "Previous tab actions", ...WORDS];

    it.each(TAB_NAMES)("reads the file's tab %j whole", (name) => {
      start(panelTab(name, "file", "open") + tabActions(name));
      const expected = hints.translate("panel-tab", `${name} tab actions`, name);
      expect(expected).not.toBeNull();
      expect(expected).toContain(name);
      expect(byId("tab-menu").getAttribute("aria-label")).toBe(expected);
      // bb's items.
      expect(byId("close-tab").textContent).toBe(bbLabel("Close tab"));
    });

    it("reads bb's own tab as the tab shows it, and a workflow's tab as written", () => {
      start(panelTab("Terminal", "bb", "open") + tabActions("Terminal"));
      const shown = bbLabel("Terminal");
      expect(byId("tab-label").textContent).toBe(shown);
      expect(byId("tab-menu").getAttribute("aria-label")).toBe(hints.translate("panel-tab", "Terminal tab actions", "Terminal", shown));
      start(panelTab("Settings", "workflow", "open") + tabActions("Settings"));
      expect(byId("tab-menu").getAttribute("aria-label")).toBe(hints.translate("panel-tab", "Settings tab actions", "Settings"));
    });

    it("leaves the hint English without its open tab, and reads no such hint elsewhere", () => {
      // The menu of another tab (the trigger closed), of a tab not on the page, or no tab at all.
      for (const name of ["Notes", "Open workspace in QA"]) {
        start(panelTab(name, "file", "closed") + tabActions(name));
        expect(byId("tab-menu").getAttribute("aria-label")).toBe(`${name} tab actions`);
        start(panelTab("Other", "file", "open") + tabActions(name));
        expect(byId("tab-menu").getAttribute("aria-label")).toBe(`${name} tab actions`);
        start(tabActions(name));
        expect(byId("tab-menu").getAttribute("aria-label")).toBe(`${name} tab actions`);
      }
      // The same words on anything else: no template reads them by shape.
      start(`<button id="loose" type="button" aria-label="Notes tab actions"></button>`);
      expect(byId("loose").getAttribute("aria-label")).toBe("Notes tab actions");
      expect(translateValue(dictionary, "Notes tab actions", templates)).toBeNull();
    });
  });
});
