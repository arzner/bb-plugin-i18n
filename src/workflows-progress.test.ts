// @vitest-environment jsdom
/**
 * #364 and #366 on bb 0.52.0's markup, in every language:
 *
 * - a workflow's progress (thread-detail `HV` in `qV`: the card above the
 *   composer `BX`, a timeline row's details `aH`; the workflows plugin's
 *   copy `se`: its card above the composer `_r`, its panel of a run `Or`):
 *   each phase's title, each agent's label with its `title` and a failed
 *   agent's error, the run's error, and the run's summary where bb has no
 *   progress of it, kept as written; bb's words around them translated
 *   ("not started", the plugin's own "Other work");
 * - the plugin's count of agents: four text nodes in its card (`Mt`), one
 *   text with " · " before the time and "elapsed" or "total" in its panel
 *   (`Or`), read as rows.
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
 * Phase titles, agents' labels and errors that read like bb's labels or
 * templates: the live finding of #365 ("Settings"), a template's shape
 * ("2 files", "Open README.md in editor"), the plugin's own "Other work" and
 * bb's "not started".
 */
const WORDS: readonly string[] = ["Settings", "Running tests", "Open README.md in editor", "2 files", "Failed", "not started", "Other work"];

/** Lets the observer see bb's changes, then processes them. */
async function settle(tr: Translator): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  tr.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

type AgentState = "running" | "done" | "failed" | "queued";

interface Agent {
  readonly id: string;
  readonly label: string;
  readonly state: AgentState;
  readonly error?: string;
  /** The agent has a thread to open (`actionable`): its row is a button where the progress opens agents. */
  readonly actionable?: boolean;
}

interface Group {
  /** A phase's title, `null` for the agents of no phase. */
  readonly title: string | null;
  readonly id?: string;
  /** The phase's count as bb writes it ("2/5", "not started"). */
  readonly count?: string;
  readonly agents: readonly Agent[];
}

/** bb's motion icon (`ln`, the plugin's `O`) of an agent's state. */
const stateIcon = (state: AgentState) =>
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center" data-motion="spin">` +
  `<svg data-icon="${{ running: "Spinner", done: "Check", failed: "X", queued: "Circle" }[state]}" class="size-3.5 shrink-0" aria-hidden="true"></svg></span>`;

/**
 * An agent's row (thread-detail `OV`, the plugin's `bt`): its state, its
 * label with its `title`, a failed agent's error after "— " (two texts,
 * written by `splitErrors`), its metadata and its time. A button where the
 * progress opens an agent's thread (`opens`: the plugin's panel `Or` and
 * its card in a message `Er`) and the agent has one, a `div` elsewhere
 * (thread-detail's `qV`, the plugin's card `_r`). In a phase that folds
 * (`promptStack`) the label takes the state's classes: an active agent's
 * are `font-medium`.
 */
function agentRow(agent: Agent, promptStack: boolean, opens: boolean): string {
  const button = opens && agent.actionable === true;
  const labelClass = promptStack
    ? {
        running: "font-medium text-foreground min-w-0 truncate text-xs no-underline",
        done: "text-subtle-foreground decoration-subtle-foreground/70 min-w-0 truncate text-xs no-underline",
        failed: "text-destructive-text min-w-0 truncate text-xs no-underline",
        queued: "text-muted-foreground min-w-0 truncate text-xs no-underline",
      }[agent.state]
    : `min-w-0 truncate text-xs ${agent.state === "running" ? "text-foreground" : "text-muted-foreground"}`;
  const rowClass = promptStack
    ? `rounded-md px-2 py-0.5 flex min-h-7 w-full min-w-0 items-center gap-2 text-left text-xs${button ? " cursor-pointer hover:bg-state-hover" : ""}`
    : `flex min-w-0 items-center gap-2 px-2 py-0.5 text-left${button ? " w-full cursor-pointer rounded hover:bg-state-hover" : ""}`;
  const tag = button ? "button" : "div";
  return (
    `<${tag}${button ? ' type="button"' : ""} class="${rowClass}">` +
    stateIcon(agent.state) +
    `<span id="${agent.id}" class="${labelClass}" title="${escape(agent.label)}">${escape(agent.label)}</span>` +
    (agent.state === "failed" && agent.error !== undefined
      ? `<span id="${agent.id}-error" class="min-w-0 truncate text-xs text-destructive/80">— ${escape(agent.error)}</span>`
      : "") +
    `<span class="ml-auto flex shrink-0 items-baseline gap-2">` +
    `<span id="${agent.id}-meta" class="whitespace-nowrap font-mono text-2xs text-subtle-foreground/80" title="claude-code · opus · 12k tok">claude-code · opus · 12k tok</span>` +
    `<span class="min-w-9 whitespace-nowrap text-right text-xs tabular-nums text-subtle-foreground">1m05s</span></span></${tag}>`
  );
}

/** bb writes a failed agent's error as two texts, `["— ", error]`. */
function splitErrors(): void {
  for (const error of document.querySelectorAll('span[class~="text-destructive/80"]')) {
    setTexts(error, ["— ", error.textContent!.slice(2)]);
  }
}

const countSpan = (group: Group, extra: string) =>
  `<span id="${group.id}-count" class="text-xs tabular-nums ${extra}">${escape(group.count ?? "not started")}</span>`;

/** A group whose phases fold (thread-detail `LV`, the plugin's `ir`). */
function foldingGroup(group: Group, opens: boolean): string {
  const rows = group.agents.map((agent) => agentRow(agent, true, opens)).join("");
  if (group.title === null) return `<div class="flex min-w-0 flex-col">${rows}</div>`;
  const title = `<span id="${group.id}" class="text-subtle-foreground decoration-subtle-foreground/70 text-xs font-medium no-underline">${escape(group.title)}</span>`;
  if (group.agents.length === 0) {
    return (
      `<div class="flex items-center gap-1.5 rounded-md px-2 py-0.5 opacity-60"><span class="size-3 shrink-0" aria-hidden="true"></span>` +
      title +
      countSpan(group, "text-subtle-foreground") +
      `</div>`
    );
  }
  return (
    `<div><button type="button" aria-expanded="true" class="flex w-full items-center gap-1.5 text-left transition-colors hover:bg-state-hover rounded-md px-2 py-0.5">` +
    `<svg data-icon="ChevronDown" class="size-3 shrink-0 text-subtle-foreground" aria-hidden="true"></svg>` +
    title +
    countSpan(group, "text-subtle-foreground") +
    `</button><div class="mt-1 flex min-w-0 flex-col">${rows}</div></div>`
  );
}

/** A group whose phases do not fold (thread-detail `IV`, the plugin's `sr`). */
function plainGroup(group: Group, opens: boolean): string {
  const rows = group.agents.map((agent) => agentRow(agent, false, opens)).join("");
  if (group.title === null) return `<div>${rows}</div>`;
  return (
    `<div><div class="flex items-center gap-2 px-2 py-0.5">` +
    `<span id="${group.id}" class="text-xs font-medium text-foreground">${escape(group.title)}</span>` +
    countSpan(group, "text-subtle-foreground") +
    `</div>${rows}</div>`
  );
}

/**
 * The column of a run's progress (`HV`, the plugin's `se`): its groups, then
 * the run's error; `opens` where it opens an agent's thread (`onAgentActivate`).
 */
function progress(groups: readonly Group[], folding: boolean, error?: string, opens = false): string {
  return (
    `<div class="flex flex-col ${folding ? "gap-1.5" : "gap-1 py-1"}">` +
    groups.map((group) => (folding ? foldingGroup : plainGroup)(group, opens)).join("") +
    (error === undefined ? "" : `<div id="run-error" class="px-2 py-0.5 text-xs text-destructive/80">${escape(error)}</div>`) +
    `</div>`
  );
}

/** thread-detail's scroll area (`aV`): its sentinels and the content wrapper around `content`. */
const scrollArea = (size: string, content: string) =>
  `<div class="relative isolate min-w-0" data-detail-scroll="${size}"><div data-detail-scroll-area="${size}" class="min-w-0 overflow-y-auto overflow-x-auto max-h-[288px]">` +
  `<div aria-hidden="true" class="-mb-px h-px w-full"></div><div>${content}</div><div aria-hidden="true" class="h-px w-full"></div></div></div>`;

/** bb's `Workflow` icon (`Ho`) before a workflow's name. */
const workflowIcon =
  `<span data-icon-root="" class="inline-flex size-6 shrink-0 items-center justify-center size-3.5" data-motion="shine">` +
  `<svg data-icon="Workflow" data-icon-root="" class="size-full" aria-hidden="true" viewBox="0 0 24 24"></svg></span>`;

/** The fold button at the end of a card's body (plugin-frontend `m3`). */
const fold = (body: string, label: string) =>
  `<div class="px-1 pb-1"><button type="button" id="wf-fold" aria-expanded="true" aria-controls="${body}" aria-label="${escape(label)}" class="flex min-h-6 w-full">` +
  `<svg data-icon="ChevronUp" aria-hidden="true"></svg></button></div>`;

/**
 * thread-detail's card of a workflow above the composer (`BX` in `Da`),
 * unfolded: its toggle (`zX`), then its body (`qV` with phases that fold,
 * or the run's summary where it has no progress).
 */
const composerCard = (name: string, body: { readonly progress: string } | { readonly summary: string }) =>
  `<section aria-label="Workflow" class="overflow-hidden" style="min-height: 32px;">` +
  `<button type="button" id="wf-toggle" aria-expanded="true" aria-controls="wf-body" aria-label="${escape(`Workflow: ${name}`)}" class="flex min-h-8 w-full">` +
  workflowIcon +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5 text-left">` +
  `<span id="wf-name" class="min-w-0 truncate font-medium text-foreground" title="${escape(name)}">${escape(name)}</span>` +
  // The count of agents (`RX`) only with a progress: without one bb writes no span.
  ("progress" in body ? `<span id="wf-agents" class="shrink-0 text-2xs tabular-nums text-subtle-foreground">2/5 agents</span>` : "") +
  `<span class="shrink-0 text-2xs tabular-nums text-subtle-foreground"><span>3m</span></span></span></button>` +
  `<section id="wf-body" role="region" aria-labelledby="wf-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover">` +
  ("progress" in body
    ? scrollArea("base", body.progress)
    : `<div id="wf-summary" class="px-2 py-1 text-xs text-muted-foreground">${escape(body.summary)}</div>`) +
  fold("wf-body", `Collapse workflow ${name}`) +
  `</div></section></section>`;

/**
 * A workflow's row in a thread's timeline, unfolded (`GW`): the row, its
 * details (`aH`: the presentation's detail, then `qV` with phases that do
 * not fold in a `delegation` scroll area, or the run's summary).
 */
const timelineRow = (body: { readonly progress: string } | { readonly summary: string }) =>
  `<div data-timeline-row-id="row-1"><div class="flex flex-col"><button type="button" class="flex w-full"><span title="Ran workflow">Ran workflow</span></button>` +
  `<div class="space-y-2"><div data-markdown-preview=""><p>Release checks</p></div>` +
  ("progress" in body
    ? scrollArea("delegation", body.progress)
    : `<div id="row-summary" class="px-2 py-1 text-xs text-muted-foreground">${escape(body.summary)}</div>`) +
  `</div></div></div>`;

/**
 * The workflows plugin's card above the composer (`Pr`), unfolded: the
 * group of its toggle (`Mt`, the count of agents in four texts) and its
 * panel button, the body (`_r`: the progress straight in its scroll area).
 */
const pluginCard = (name: string, groups: readonly Group[]) =>
  `<section aria-label="Workflow" class="overflow-hidden rounded-lg border" style="min-height: 32px;">` +
  `<div id="wf-group" role="group" aria-label="${escape(`Workflow controls: ${name}`)}" class="flex w-full items-stretch">` +
  `<button type="button" id="wf-toggle" aria-expanded="true" aria-controls="wf-body" aria-label="${escape(`Workflow: ${name}`)}" class="flex min-h-8">` +
  workflowIcon +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5 text-left">` +
  `<span id="wf-name" class="min-w-0 truncate font-medium text-foreground" title="${escape(name)}">${escape(name)}</span>` +
  `<span id="wf-agents" class="shrink-0 text-2xs tabular-nums text-subtle-foreground"></span>` +
  `<span class="shrink-0 text-2xs tabular-nums text-subtle-foreground">3m</span></span>` +
  `<div class="flex gap-1 w-16 shrink-0" role="presentation" aria-hidden="true"></div>` +
  `<span class="ml-auto mr-px flex w-6 shrink-0 items-center justify-center"></span></button>` +
  `<button type="button" id="wf-open" aria-label="${escape(`Open workflow ${name} in side panel`)}" class="flex size-8"><svg data-icon="ArrowRight" aria-hidden="true"></svg></button></div>` +
  `<section id="wf-body" role="region" aria-labelledby="wf-toggle" aria-hidden="false" class="grid overflow-hidden">` +
  `<div class="overflow-hidden bg-popover"><div class="relative isolate min-w-0" data-detail-scroll="base">` +
  `<div data-detail-scroll-area="base" class="max-h-[288px] min-w-0 overflow-x-auto overflow-y-auto px-2.5 py-2">` +
  `<div aria-hidden="true" class="-mb-px h-px w-full"></div>${progress(groups, true)}<div aria-hidden="true" class="h-px w-full"></div></div></div>` +
  fold("wf-body", `Collapse workflow ${name}`) +
  `</div></section></section>`;

/**
 * The workflows plugin's panel of a run (`Or`): the name, the description,
 * the line of its count, time and id (one span of texts), "Phases" and the
 * progress, "Run details".
 */
const pluginPanel = (groups: readonly Group[], error?: string) =>
  `<div class="h-full min-h-0 flex-1 bg-border"><div class="flex h-full min-h-0 flex-col bg-border">` +
  `<div data-detail-scroll-area="workflow-panel" class="min-h-0 flex-1 overflow-y-auto p-4">` +
  `<div class="flex items-start gap-2"><div class="min-w-0 flex-1">` +
  `<h2 class="truncate text-sm font-medium text-foreground">release-checks</h2>` +
  `<p class="mt-1 text-xs leading-relaxed text-muted-foreground">Checks before a release</p></div></div>` +
  `<div class="mt-2 flex items-center gap-2 text-2xs tabular-nums text-subtle-foreground"><span id="panel-line"></span>` +
  `<span class="ml-auto font-mono">a1b2c3d4</span></div>` +
  `<div class="my-4 h-px bg-border-seam"></div><h3 id="panel-phases" class="mb-2 text-xs font-medium text-muted-foreground">Phases</h3>` +
  `<div class="-mx-2">${progress(groups, true, error, true)}</div>` +
  `<div class="my-4 h-px bg-border-seam"></div><h3 class="mb-2 text-xs font-medium text-muted-foreground">Run details</h3></div></div></div>`;

/** Writes `pieces` into `element` as separate text nodes, as React renders an array of children. */
function setTexts(element: Element, pieces: readonly string[]): Text[] {
  const texts = pieces.map((piece) => document.createTextNode(piece));
  element.replaceChildren(...texts);
  return texts;
}

/** Phases with the words of a workflow's author and its agents in every place bb shows them. */
function groupsWith(words: string): Group[] {
  return [
    {
      title: words,
      id: "phase-1",
      count: "1/2",
      agents: [
        { id: "agent-1", label: words, state: "done", actionable: true },
        { id: "agent-2", label: words, state: "failed", error: words, actionable: true },
      ],
    },
    { title: words, id: "phase-2", count: "0/1", agents: [{ id: "agent-3", label: words, state: "running" }] },
    { title: words, id: "phase-3", agents: [] },
    { title: null, agents: [{ id: "agent-4", label: words, state: "running" }] },
  ];
}

/** The words of `groupsWith` in the page, all as `words`. */
function expectKept(words: string, ids: readonly string[] = ["phase-1", "phase-2", "phase-3"]) {
  for (const id of ids) expect(document.getElementById(id)!.textContent).toBe(words);
  for (const id of ["agent-1", "agent-2", "agent-3", "agent-4"]) {
    expect(document.getElementById(id)!.textContent).toBe(words);
    expect(document.getElementById(id)!.getAttribute("title")).toBe(words);
  }
  expect([...document.getElementById("agent-2-error")!.childNodes].map((node) => node.textContent)).toEqual(["— ", words]);
}

/**
 * The panel's line of a run (`Or`) in each language, as the rows give it:
 * with the count of agents and without, while the run runs ("elapsed"),
 * once it is over ("total"), before it starts ("Not started").
 */
const PANEL_LINES: Record<string, { elapsed: string; one: string; total: string; notStarted: string; alone: string; aloneTotal: string }> = {
  de: {
    elapsed: "2/5 Agents · 1m 34s vergangen",
    one: "0/1 Agent · 4s vergangen",
    total: "5/5 Agents · 3m insgesamt",
    notStarted: "0/2 Agents · Nicht gestartet",
    alone: "12s vergangen",
    aloneTotal: "2s insgesamt",
  },
  es: {
    elapsed: "2/5 agentes · 1m 34s de ejecución",
    one: "0/1 agente · 4s de ejecución",
    total: "5/5 agentes · 3m en total",
    notStarted: "0/2 agentes · Sin empezar",
    alone: "12s de ejecución",
    aloneTotal: "2s en total",
  },
  ja: {
    elapsed: "エージェント 2/5 · 1m 34s 経過",
    one: "エージェント 0/1 · 4s 経過",
    total: "エージェント 5/5 · 合計 3m",
    notStarted: "エージェント 0/2 · 未開始",
    alone: "12s 経過",
    aloneTotal: "2s （合計）",
  },
  ko: {
    elapsed: "에이전트 2/5 · 1m 34s 경과",
    one: "에이전트 0/1 · 4s 경과",
    total: "에이전트 5/5 · 3m 소요",
    notStarted: "에이전트 0/2 · 시작되지 않음",
    alone: "12s 경과",
    aloneTotal: "2s 소요",
  },
  "pt-BR": {
    elapsed: "2/5 agentes · 1m 34s de execução",
    one: "0/1 agente · 4s de execução",
    total: "5/5 agentes · 3m no total",
    notStarted: "0/2 agentes · Não iniciado",
    alone: "12s de execução",
    aloneTotal: "2s no total",
  },
  ru: {
    elapsed: "Агенты: 2/5 · 1m 34s с запуска",
    one: "Агенты: 0/1 · 4s с запуска",
    total: "Агенты: 5/5 · 3m всего",
    notStarted: "Агенты: 0/2 · Не начато",
    alone: "12s с запуска",
    aloneTotal: "2s всего",
  },
  uk: {
    elapsed: "Агенти: 2/5 · 1m 34s від запуску",
    one: "Агенти: 0/1 · 4s від запуску",
    total: "Агенти: 5/5 · 3m загалом",
    notStarted: "Агенти: 0/2 · Не почато",
    alone: "12s від запуску",
    aloneTotal: "2s загалом",
  },
  "zh-CN": {
    elapsed: "2/5 个智能体 · 已运行 1m 34s",
    one: "0/1 个智能体 · 已运行 4s",
    total: "5/5 个智能体 · 共用时 3m",
    notStarted: "0/2 个智能体 · 未开始",
    alone: "12s （已运行）",
    aloneTotal: "2s （共用时）",
  },
  "zh-TW": {
    elapsed: "2/5 個代理程式 · 已執行 1m 34s",
    one: "0/1 個代理程式 · 已執行 4s",
    total: "5/5 個代理程式 · 共耗時 3m",
    notStarted: "0/2 個代理程式 · 未開始",
    alone: "12s （已執行）",
    aloneTotal: "2s （共耗時）",
  },
};

// ---------------------------------------------------------------------------

describe.each(REGISTRY)("a workflow's progress and its count of agents in %s (#364, #366)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  const byId = (id: string) => document.getElementById(id)!;

  function start(markup: string, build?: () => void): Translator {
    translator?.stop();
    document.body.innerHTML = markup;
    splitErrors();
    build?.();
    translator = new Translator({
      dictionary,
      templates,
      nameHints: nameHintsFor(locale)!,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  it("has a translation for bb's own words of the progress", () => {
    for (const english of ["not started", "Other work", "Workflow controls: release-checks", "Open workflow release-checks in side panel"]) {
      expect(translateValue(dictionary, english, templates), english).not.toBeNull();
    }
  });

  describe("the words of a workflow's author and its agents (#364)", () => {
    it.each(WORDS)("keeps %j in thread-detail's card above the composer", (words) => {
      start(composerCard("release-checks", { progress: progress(groupsWith(words), true, words) }));
      expectKept(words);
      expect(byId("run-error").textContent).toBe(words);
      // bb's words around them.
      expect(byId("phase-1-count").textContent).toBe("1/2");
      expect(byId("phase-3-count").textContent).toBe(bbLabel("not started"));
      expect(byId("agent-1-meta").textContent).toBe("claude-code · opus · 12k tok");
      expect(byId("wf-agents").textContent).toBe(bbLabel("2/5 agents"));
    });

    it.each(WORDS)("keeps %j in a timeline row's details", (words) => {
      start(timelineRow({ progress: progress(groupsWith(words), false, words) }));
      expectKept(words);
      expect(byId("run-error").textContent).toBe(words);
      expect(byId("phase-3-count").textContent).toBe(bbLabel("not started"));
    });

    // A phase named so before the last is the author's, even "Other work".
    const pluginGroups = (words: string): Group[] => [...groupsWith(words), { title: "Integration", id: "phase-last", count: "0/1", agents: [] }];

    // One start per case: a case stays small under host load (#301).
    it.each(WORDS)("keeps %j in the workflows plugin's card above the composer", (words) => {
      start(pluginCard("release-checks", pluginGroups(words)));
      expectKept(words);
      expect(byId("phase-3-count").textContent).toBe(bbLabel("not started"));
    });

    it.each(WORDS)("keeps %j in the workflows plugin's panel of a run", (words) => {
      start(pluginPanel(pluginGroups(words), words));
      expectKept(words);
      expect(byId("run-error").textContent).toBe(words);
      expect(byId("panel-phases").textContent).toBe(bbLabel("Phases"));
    });

    it.each(WORDS)("keeps the run's summary %j where bb has no progress to show", (words) => {
      start(composerCard("release-checks", { summary: words }));
      expect(document.getElementById("wf-agents")).toBeNull();
      expect(byId("wf-summary").textContent).toBe(words);
      expect(byId("wf-toggle").getAttribute("aria-label")).toBe(bbLabel("Workflow: release-checks"));
      // A timeline row's details: small fixtures, one more start.
      start(timelineRow({ summary: words }));
      expect(byId("row-summary").textContent).toBe(words);
    });

    it("keeps a phase \"Settings\" in the plugin's panel (#364's live finding)", () => {
      start(pluginPanel([{ title: "Settings", id: "phase-1", count: "0/1", agents: [{ id: "agent-1", label: "Running tests", state: "running" }] }]));
      expect(byId("phase-1").textContent).toBe("Settings");
      expect(byId("agent-1").textContent).toBe("Running tests");
    });

    const otherWork: Group[] = [
      { title: "Build", id: "phase-1", count: "1/1", agents: [{ id: "agent-1", label: "Other work", state: "done" }] },
      { title: "Other work", id: "phase-2", count: "0/1", agents: [{ id: "agent-2", label: "Other work", state: "running" }] },
      // A call whose phase the run does not list: the agents of no phase, after it.
      { title: null, agents: [{ id: "agent-3", label: "Other work", state: "queued" }] },
    ];

    it.each(["card", "panel"] as const)("translates the plugin's own \"Other work\", its last phase with agents, in its %s", (place) => {
      start(place === "card" ? pluginCard("release-checks", otherWork) : pluginPanel(otherWork));
      expect(byId("phase-2").textContent).toBe(bbLabel("Other work"));
      for (const id of ["agent-1", "agent-2", "agent-3"]) expect(byId(id).textContent).toBe("Other work");
    });

    it("keeps a last phase \"Other work\" without agents: the plugin adds its own only for calls of no phase", () => {
      start(pluginPanel([{ title: "Build", id: "phase-1", count: "1/1", agents: [{ id: "agent-1", label: "Build", state: "done" }] }, { title: "Other work", id: "phase-2", agents: [] }]));
      expect(byId("phase-2").textContent).toBe("Other work");
    });

    it.each(["card", "timeline"] as const)("keeps \"Other work\" in thread-detail's progress, a provider's workflow, in its %s", (place) => {
      start(place === "card" ? composerCard("release-checks", { progress: progress(otherWork, true) }) : timelineRow({ progress: progress(otherWork, false) }));
      expect(byId("phase-2").textContent).toBe("Other work");
    });

    it.each(["card", "panel"] as const)("gives the author's \"Other work\" its English back when bb adds a phase after it, in the plugin's %s", async (place) => {
      const groups: Group[] = [
        { title: "Build", id: "phase-1", count: "1/1", agents: [{ id: "agent-1", label: "Build", state: "done" }] },
        { title: "Other work", id: "phase-2", count: "0/1", agents: [{ id: "agent-2", label: "Clean up", state: "running" }] },
      ];
      {
        const tr = start(place === "card" ? pluginCard("release-checks", groups) : pluginPanel(groups));
        // The last phase with agents reads as the plugin's.
        expect(byId("phase-2").textContent).toBe(bbLabel("Other work"));
        // The workflow starts a phase of its own after it (`phase("Review")`).
        const root = byId("phase-2").closest('[class~="flex-col"][class~="gap-1.5"]')!;
        root.insertAdjacentHTML("beforeend", foldingGroup({ title: "Review", id: "phase-3", agents: [] }, false));
        await settle(tr);
        expect(byId("phase-2").textContent).toBe("Other work");
        expect(byId("phase-3").textContent).toBe("Review");
      }
    });

    it("gives a label of ours its English back when bb renders it as a phase's title", async () => {
      const tr = start(`<div id="outside"><span id="moved">Settings</span></div>` + pluginPanel([{ title: "Build", id: "phase-1", count: "0/1", agents: [] }]));
      expect(byId("moved").textContent).toBe(bbLabel("Settings"));
      byId("phase-1").replaceWith(Object.assign(byId("moved"), { className: "text-xs font-medium no-underline" }));
      await settle(tr);
      expect(byId("moved").textContent).toBe("Settings");
    });
  });

  describe("the plugin's count of agents (#366)", () => {
    it("reads the card's four texts as one count, as thread-detail's one text", async () => {
      let pieces: Text[] = [];
      const tr = start(pluginCard("release-checks", groupsWith("Running tests")), () => {
        pieces = setTexts(byId("wf-agents"), ["2", "/", "5", " agents"]);
      });
      expect(byId("wf-agents").textContent!.trim()).toBe(bbLabel("2/5 agents"));
      expect(byId("wf-agents").textContent).not.toContain("agents");
      // bb counts one more agent done.
      pieces[0]!.data = "3";
      await settle(tr);
      expect(byId("wf-agents").textContent!.trim()).toBe(bbLabel("3/5 agents"));
      // One agent: the plural of one where the language has it.
      setTexts(byId("wf-agents"), ["0", "/", "1", " agents"]);
      await settle(tr);
      expect(byId("wf-agents").textContent!.trim()).toBe(bbLabel("0/1 agents"));
    });

    it("reads the panel's line with its count, time and \"elapsed\" or \"total\"", async () => {
      const lines = PANEL_LINES[locale]!;
      const line = () => byId("panel-line").textContent;
      let pieces: Text[] = [];
      const tr = start(pluginPanel(groupsWith("Running tests")), () => {
        pieces = setTexts(byId("panel-line"), ["2/5 agents · ", "1m 34s", " ", "elapsed"]);
      });
      expect(line()).toBe(lines.elapsed);
      // The time ticks: the row keeps its words around bb's new time.
      pieces[1]!.data = "1m 35s";
      await settle(tr);
      expect(line()).toBe(lines.elapsed.replace("1m 34s", "1m 35s"));
      for (const [texts, expected] of [
        [["0/1 agents · ", "4s", " ", "elapsed"], lines.one],
        [["5/5 agents · ", "3m", " ", "total"], lines.total],
        [["0/2 agents · ", "Not started"], lines.notStarted],
        [["12s", " ", "elapsed"], lines.alone],
        [["2s", " ", "total"], lines.aloneTotal],
        [["Not started"], bbLabel("Not started")],
      ] as const) {
        setTexts(byId("panel-line"), texts);
        await settle(tr);
        expect(line(), texts.join("")).toBe(expected);
      }
    });

    it("reads \"elapsed\" and \"total\" after a value only on the panel's line (a GitHub login \"@elapsed\")", () => {
      // bb-account's card of the account (`Fo`): "@", the login, " on GitHub".
      start(`<div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold">Ada</p><p id="login" class="truncate text-xs text-muted-foreground"></p></div>`, () => {
        setTexts(byId("login"), ["@", "elapsed", " on GitHub"]);
      });
      expect([...byId("login").childNodes].slice(0, 2).map((node) => node.textContent)).toEqual(["@", "elapsed"]);
      start(`<p id="login" class="truncate text-xs text-muted-foreground"></p>`, () => setTexts(byId("login"), ["@", "total"]));
      expect(byId("login").textContent).toBe("@total");
    });

    it("leaves the count in a message's card of a run as written (`Er`, a message's)", () => {
      start(`<div data-markdown-preview=""><section aria-label="Workflow"><button type="button"><span id="msg-agents"></span></button></section></div>`, () => {
        setTexts(byId("msg-agents"), ["2", "/", "5", " agents"]);
      });
      expect(byId("msg-agents").textContent).toBe("2/5 agents");
    });
  });

  it("translates the hints of the plugin's card around the workflow's name", () => {
    start(pluginCard("release-checks", groupsWith("Running tests")));
    expect(byId("wf-group").getAttribute("aria-label")).toBe(bbLabel("Workflow controls: release-checks"));
    expect(byId("wf-group").getAttribute("aria-label")).toContain("release-checks");
    expect(byId("wf-open").getAttribute("aria-label")).toBe(bbLabel("Open workflow release-checks in side panel"));
    expect(byId("wf-open").getAttribute("aria-label")).not.toBe("Open workflow release-checks in side panel");
  });
});
