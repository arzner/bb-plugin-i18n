// @vitest-environment jsdom
/**
 * An agent's words outside the cards it waits on (#179), in every language
 * of the registry, in bb 0.52.0's markup (thread-detail): a question's row
 * in the timeline, the prompt beside a child thread's card in its parent,
 * the plan card's title, the headline and the tool of a tool call's ask,
 * and the short label in the answer field's hint. What the agent or its
 * provider wrote stays as written, bb's words around it are translated,
 * and a translation of ours that ends up there gets its English back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { isAgentRowPiece, isBbChildPrompt, isReasoningHeading, isValueToolLead } from "./agent-words.js";
import { DICTIONARIES } from "./dictionaries/index.js";
import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/**
 * A row of the timeline (`bL` in a row with its id): the title span, its
 * `title` the row's text, a span per piece with a space between them (the
 * question in the emphasized style).
 */
function timelineRow(id: string, pieces: readonly string[]) {
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(pieces.join(" "))}">` +
    pieces
      .map(
        (piece, index) =>
          (index > 0 ? " " : "") +
          `<span id="${id}-${index}" class="${index === 1 ? "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70" : "shrink-0 whitespace-pre"}">` +
          `${escape(piece)}</span>`,
      )
      .join("") +
    `</span></div></div>`
  );
}

/**
 * The card shell (`Uq`), unfolded, with its title (`h3` and the button that
 * folds it); `inline`: as a parent thread shows a child's card, the prompt
 * above it standing for the title.
 */
function card(testId: string, label: string, body: string, title?: string, inline = false) {
  if (inline) {
    return (
      `<section aria-label="${label}" data-testid="${testId}" data-presentation="inline" class="flex min-h-0 flex-col">` +
      `<div class="-m-1 max-h-[40dvh] min-h-0 overflow-y-auto p-1"><div>${body}</div></div></section>`
    );
  }
  return (
    `<section aria-label="${label}" data-testid="${testId}" data-expanded="" class="@container mb-2 flex">` +
    `<div class="flex min-h-9 shrink-0 items-center gap-2"><button type="button" aria-expanded="true" aria-label="${label}">` +
    `<span id="${testId}-label" title="${label}">${label}</span></button></div>` +
    `<div class="min-h-0 overflow-y-auto px-3 pb-3 pt-2.5">` +
    (title === undefined
      ? ""
      : `<h3 class="min-w-0 text-xs font-medium text-foreground"><button type="button" id="title" ` +
        `class="block w-full cursor-pointer select-text text-left" title="${escape(title)}" aria-expanded="false">${escape(title)}</button></h3>`) +
    `<div class="mt-2">${body}</div></div></section>`
  );
}

/** A tool call's ask (`YJ`): its icon and headline, "Tool: " with the tool. */
const toolAsk = (headline: string, tool: string) =>
  `<div class="min-w-0 max-w-full rounded-lg border px-3 py-2" data-testid="tool-use-ask">` +
  `<div class="flex min-w-0 items-center gap-2 text-xs"><svg aria-hidden="true"></svg>` +
  `<span id="headline" class="min-w-0 truncate font-mono">${escape(headline)}</span></div>` +
  `<p id="tool" class="mt-1 text-xs text-muted-foreground">Tool: <!---->${escape(tool)}</p></div>`;

/** The same without a headline: the tool's name in its place, no "Tool:" line. */
const bareToolAsk = (tool: string) =>
  `<div class="min-w-0 max-w-full rounded-lg border px-3 py-2" data-testid="tool-use-ask">` +
  `<div class="flex min-w-0 items-center gap-2 text-xs"><svg aria-hidden="true"></svg>` +
  `<span id="bare-headline" class="min-w-0 truncate font-mono">${escape(tool)}</span></div></div>`;

/** The detail lines of file changes or a permission (`qJ`). */
const detailList = (lines: readonly string[]) =>
  `<ul class="min-w-0 max-w-full text-xs rounded-lg border px-3 py-2">${lines.map((line) => `<li>${escape(line)}</li>`).join("")}</ul>`;

/** The command preview (`XJ`). */
const commandPreview = (command: string) =>
  `<div class="min-w-0 max-w-full overflow-hidden rounded-lg border" data-testid="command-preview">` +
  `<pre class="whitespace-pre px-3 py-2 font-mono text-xs">$ ${escape(command)}</pre></div>`;

/** A plan to approve (`zJ`): the plan, its file. */
const planBody = `<div data-testid="plan-review-request"><div data-markdown-preview=""><p>Refactor the parser.</p></div></div>`;

/** The question form, short: the question and one option. */
const questionBody = (prompt: string) =>
  `<div data-question-form=""><fieldset><legend class="sr-only">${escape(prompt)}</legend>` +
  `<div data-markdown-preview=""><p>${escape(prompt)}</p></div></fieldset></div>`;

/**
 * A child thread's card in its parent (`_Y`): "<child's title>: <prompt>",
 * the arrows between several, then the card in line.
 */
const childPanel = (prompt: string, inner: string) =>
  `<div class="px-3 pb-2 pt-2"><div class="flex min-w-0 items-start justify-between gap-2">` +
  `<p class="max-h-[calc(5lh+0.125rem)] min-w-0 flex-1 overflow-y-auto px-2.5 pt-0.5 text-xs text-foreground">` +
  `<a href="/threads/thr_child" class="underline underline-offset-2">Quartz</a>: <span id="prompt" class="text-muted-foreground">${escape(prompt)}</span></p>` +
  `<div class="-mr-1.5 flex shrink-0 items-center text-xs"><button type="button" aria-label="Previous question"></button>` +
  `<span class="whitespace-nowrap">1 of 2</span><button type="button" aria-label="Next question"></button></div></div>` +
  `<span aria-live="polite" class="sr-only">Question 1 of 2</span><div class="mt-1.5">${inner}</div></div>`;

/** The cards a child's prompt may stand beside, by kind. */
const CHILD_CARDS = {
  question: card("user-question-banner", "Question", questionBody("Settings"), undefined, true),
  tool: card("approval-banner", "Approval needed", toolAsk("npm test", "execute"), undefined, true),
  lines: card("approval-banner", "Approval needed", detailList(["Item: i1"]), undefined, true),
  command: card("approval-banner", "Approval needed", commandPreview("npm test"), undefined, true),
  empty: card("approval-banner", "Approval needed", "", undefined, true),
  plan: card("plan-review-banner", "Plan review", planBody, undefined, true),
  plugin: `<div data-testid="plugin-request-banner" data-request-kind="acme/pick"><div class="rounded-lg"><p>Pick one</p></div></div>`,
} as const;

// ---------------------------------------------------------------------------

describe("whose words a question's row holds (agent-words.ts)", () => {
  it.each([
    [["Waiting for answer", "Settings"], [false, true]],
    [["Delivering answer", "2 questions"], [false, true]],
    [["Waiting for answers to", "2 questions"], [false, false]],
    [["Delivering answers to", "Settings"], [false, false]],
    [["Answered", "Settings", "— Red, Blue"], [false, true, true]],
    [["Answered", "Settings"], [false, true]],
    [["Answered", "3 questions"], [false, false]],
    // One question that reads like bb's "2 questions", with its answer.
    [["Answered", "2 questions", "— Yes"], [false, true, true]],
    [["Answered", "Settings", "Cancel"], [false, true, false]],
    [["Asked", "Settings", "Interrupted"], [false, true, false]],
    [["Asked", "4 questions"], [false, false]],
    // bb's word exactly: another row, or a lead written otherwise.
    [["Explored", "Settings"], [false, false]],
    [["Waiting for answer ", "Settings"], [false, false]],
    [["Answered"], [false]],
  ])("%j", (pieces, expected) => {
    expect(pieces.map((_, index) => isAgentRowPiece(pieces, index))).toEqual(expected);
  });

  it("tells a timeline row of one piece by bb's few words there (#358)", () => {
    // A reasoning row: bb's while it runs without a heading, and once done.
    expect(isReasoningHeading("Thinking\u2026", "row")).toBe(false);
    expect(isReasoningHeading("Thought", "row")).toBe(false);
    expect(isReasoningHeading("Running tests", "row")).toBe(true);
    expect(isReasoningHeading("Thinking...", "row")).toBe(true);
    expect(isReasoningHeading("Working...", "row")).toBe(true);
    // The ongoing indicator: bb's while it thinks without a heading, or works.
    expect(isReasoningHeading("Thinking\u2026", "ongoing")).toBe(false);
    expect(isReasoningHeading("Working...", "ongoing")).toBe(false);
    expect(isReasoningHeading("Thought", "ongoing")).toBe(true);
    expect(isReasoningHeading(" ", "ongoing")).toBe(false);
  });

  it.each([
    ["Ran mcp__notes", true],
    ["Running spawn_agent", true],
    ["Read on Studio", true],
    ["Reading on Studio", true],
    // bb's other leads and its providers' own labels.
    ["Ran", false],
    ["Running", false],
    ["Ran tool", false],
    ["Running tool:", false],
    ["Running command", false],
    ["Ran command", false],
    ["Running in background:", false],
    ["Ran web search:", false],
    ["Read", false],
    ["Ran  tests", false],
    ["Explored mcp__notes", false],
  ])("tells the lead %j built from a tool's name (#358)", (lead, expected) => {
    expect(isValueToolLead(lead)).toBe(expected);
  });

  it.each([
    [["Ran mcp__notes", "Settings"], [false, true]],
    [["Running mcp__notes", "Search the notes"], [false, true]],
    [["Read on Studio", "README.md"], [false, true]],
    // bb's duration, an empty timer, and a provider's badge after a lead.
    [["Ran mcp__notes", "3s"], [false, false]],
    [["Running mcp__notes", ""], [false, false]],
  ])("the piece after a lead built from a tool's name: %j", (pieces, expected) => {
    expect(pieces.map((_, index) => isAgentRowPiece(pieces, index))).toEqual(expected);
  });

  it("tells bb's own prompt beside a child's card by the card's kind", () => {
    expect(isBbChildPrompt("User answer requested", "question")).toBe(true);
    expect(isBbChildPrompt("Plan ready for review", "question")).toBe(false);
    expect(isBbChildPrompt("Plan ready for review", "plan")).toBe(true);
    expect(isBbChildPrompt("Running command", "tool")).toBe(true);
    expect(isBbChildPrompt("Running command", "lines")).toBe(false);
    expect(isBbChildPrompt("File changes pending approval", "lines")).toBe(true);
    expect(isBbChildPrompt("Permission request", "empty")).toBe(true);
    // A command is the prompt when there is no reason: never bb's.
    expect(isBbChildPrompt("File changes pending approval", "command")).toBe(false);
    expect(isBbChildPrompt("Settings", "tool")).toBe(false);
  });
});

describe.each(REGISTRY)("an agent's words outside its cards in %s (#179)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has the labels the places are tested with", () => {
    // The agent's words below read like labels this language translates.
    for (const key of ["Settings", "Cancel", "Yes"]) expect(translateValue(dictionary, key), key).not.toBeNull();
    for (const key of [
      "Waiting for answer",
      "Answered",
      "Asked",
      "User answer requested",
      "Plan ready for review",
      "Ready to code?",
      "File changes pending approval",
      "Permission request",
      "Running command",
    ]) {
      expect(translateValue(dictionary, key), key).not.toBeNull();
    }
  });

  describe("a question's row in the timeline", () => {
    it("keeps the question and the answer, and translates bb's lead", () => {
      start(
        timelineRow("pending", ["Waiting for answer", "Settings"]) +
          timelineRow("resolving", ["Delivering answer", "Cancel"]) +
          timelineRow("several", ["Waiting for answers to", "2 questions"]) +
          timelineRow("answered", ["Answered", "Settings", "— Yes"]) +
          timelineRow("interrupted", ["Asked", "Cancel"]) +
          timelineRow("other", ["Explored", "Settings"]),
      );
      expect(byId("pending-0").textContent).toBe(bbLabel("Waiting for answer"));
      expect(byId("pending-0").textContent).not.toBe("Waiting for answer");
      expect(byId("pending-1").textContent).toBe("Settings");
      expect(byId("resolving-1").textContent).toBe("Cancel");
      expect(byId("several-1").textContent).toBe(bbLabel("2 questions"));
      expect(byId("answered-0").textContent).toBe(bbLabel("Answered"));
      expect(byId("answered-1").textContent).toBe("Settings");
      expect(byId("answered-2").textContent).toBe("— Yes");
      expect(byId("interrupted-0").textContent).toBe(bbLabel("Asked"));
      expect(byId("interrupted-1").textContent).toBe("Cancel");
      // Another row's piece is translated as before.
      expect(byId("other-1").textContent).toBe(bbLabel("Settings"));
    });

    it("reads the row's hint as the row shows it where the row shows a question, the question as written, which no template reads apart (#451)", () => {
      // "{name} thread limit" would take "Waiting for answer QA" for a name.
      start(timelineRow("pending", ["Waiting for answer", "QA thread limit"]) + timelineRow("answered", ["Answered", "Settings", "— Yes"]));
      const shown = (id: string) => byId(`${id}-0`).parentElement!.textContent!.replace(/\s+/g, " ").trim();
      expect(byId("pending-0").parentElement!.getAttribute("title")).toBe(shown("pending"));
      expect(byId("pending-0").parentElement!.getAttribute("title")).toMatch(/QA thread limit$/);
      expect(byId("pending-1").textContent).toBe("QA thread limit");
      expect(byId("answered-0").parentElement!.getAttribute("title")).toBe(shown("answered"));
      expect(byId("answered-0").parentElement!.getAttribute("title")).toMatch(/Settings — Yes$/);
    });

    it("gives a question its English back when bb writes a question's lead before it", async () => {
      start(timelineRow("row", ["Explored", "Settings"]));
      expect(byId("row-1").textContent).toBe(bbLabel("Settings"));
      (byId("row-0").firstChild as Text).data = "Waiting for answer";
      await settle();
      expect(byId("row-0").textContent).toBe(bbLabel("Waiting for answer"));
      expect(byId("row-1").textContent).toBe("Settings");
    });

    it("gives a label of ours its English back when bb moves it into the question's place", async () => {
      start(timelineRow("row", ["Answered", "Draft"]) + `<p><span id="loose">Cancel</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Cancel"));
      byId("row-1").replaceChildren(loose);
      await settle();
      expect(byId("row-1").textContent).toBe("Cancel");
    });

    it("follows the row from waiting to answered", async () => {
      start(timelineRow("row", ["Waiting for answer", "Settings"]));
      (byId("row-0").firstChild as Text).data = "Answered";
      const answer = document.createElement("span");
      answer.textContent = "— Cancel";
      byId("row-1").after(" ", answer);
      await settle();
      expect(byId("row-0").textContent).toBe(bbLabel("Answered"));
      expect(byId("row-1").textContent).toBe("Settings");
      expect(answer.textContent).toBe("— Cancel");
    });
  });

  describe("the prompt beside a child thread's card", () => {
    it.each([
      ["question", "Settings", true],
      ["question", "User answer requested", false],
      ["tool", "Settings", true],
      ["tool", "Running command", false],
      ["lines", "Settings", true],
      ["lines", "File changes pending approval", false],
      ["lines", "Permission request", false],
      ["command", "Settings", true],
      ["command", "File changes pending approval", true],
      ["empty", "Permission request", false],
      ["plan", "Settings", true],
      ["plan", "Plan ready for review", false],
      // A plugin's card: its own title, translated as before.
      ["plugin", "Settings", false],
    ] as const)("beside a %s card: %s", (kind, prompt, kept) => {
      start(childPanel(prompt, CHILD_CARDS[kind]));
      expect(byId("prompt").textContent).toBe(kept ? prompt : bbLabel(prompt));
    });

    it("keeps a question that reads like bb's prompt where the card beside it asks it", () => {
      const asked = card("user-question-banner", "Question", questionBody("User answer requested"), undefined, true);
      start(childPanel("User answer requested", asked));
      expect(byId("prompt").textContent).toBe("User answer requested");
    });

    it("reads the prompt again when bb shows another kind of card beside it", async () => {
      start(childPanel("Plan ready for review", CHILD_CARDS.question));
      const prompt = byId("prompt").firstChild as Text;
      expect(prompt.data).toBe("Plan ready for review");
      document.querySelector(".mt-1\\.5")!.innerHTML = CHILD_CARDS.plan;
      await settle();
      expect(prompt.data).toBe(bbLabel("Plan ready for review"));
      document.querySelector(".mt-1\\.5")!.innerHTML = CHILD_CARDS.question;
      await settle();
      expect(prompt.data).toBe("Plan ready for review");
    });

    it("gives the prompt its English back when bb shows the card after it", async () => {
      start(childPanel("Settings", ""));
      expect(byId("prompt").textContent).toBe(bbLabel("Settings"));
      document.querySelector(".mt-1\\.5")!.innerHTML = CHILD_CARDS.question;
      await settle();
      expect(byId("prompt").textContent).toBe("Settings");
    });

    it("gives a label of ours its English back when bb moves it into the prompt", async () => {
      start(childPanel("Draft", CHILD_CARDS.tool) + `<p><span id="loose">Cancel</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Cancel"));
      byId("prompt").replaceChildren(loose);
      await settle();
      expect(byId("prompt").textContent).toBe("Cancel");
    });
  });

  describe("the plan card's title", () => {
    it("keeps the provider's reason, text and hint, and translates bb's own title", () => {
      start(card("plan-review-banner", "Plan review", planBody, "Settings"));
      expect(byId("title").textContent).toBe("Settings");
      expect(byId("title").getAttribute("title")).toBe("Settings");
      expect(byId("plan-review-banner-label").textContent).toBe(bbLabel("Plan review"));
      translator!.stop();
      start(card("plan-review-banner", "Plan review", planBody, "Ready to code?"));
      expect(byId("title").textContent).toBe(bbLabel("Ready to code?"));
      expect(byId("title").getAttribute("title")).toBe(bbLabel("Ready to code?"));
    });

    it("gives a label of ours its English back when bb moves it into the title", async () => {
      start(card("plan-review-banner", "Plan review", planBody, "Ready to code?") + `<p><span id="loose">Settings</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Settings"));
      byId("title").replaceChildren(loose);
      await settle();
      expect(byId("title").textContent).toBe("Settings");
    });
  });

  describe("a tool call's ask", () => {
    it("keeps the headline and the tool, and translates bb's \"Tool:\"", () => {
      start(card("approval-banner", "Approval needed", toolAsk("Settings", "Cancel") + bareToolAsk("Settings"), "Running command"));
      expect(byId("headline").textContent).toBe("Settings");
      expect(byId("headline").closest(USER_CONTENT_SELECTOR)).not.toBeNull();
      expect(byId("bare-headline").textContent).toBe("Settings");
      const [tool, name] = [...byId("tool").childNodes].filter((node) => node.nodeType === Node.TEXT_NODE) as Text[];
      expect(name!.data).toBe("Cancel");
      const label = translateValue(dictionary, "Tool:");
      if (label !== null) expect(tool!.data).not.toBe("Tool: ");
      expect(byId("title").textContent).toBe(bbLabel("Running command"));
    });

    it("gives the tool its English back when bb writes \"Tool: \" before it", async () => {
      start(card("approval-banner", "Approval needed", `<div data-testid="tool-use-ask"><div><span class="font-mono">x</span></div><p id="tool">Settings</p></div>`, "Running command"));
      const name = byId("tool").firstChild as Text;
      expect(name.data).toBe(bbLabel("Settings"));
      byId("tool").prepend("Tool: ");
      await settle();
      expect(name.data).toBe("Settings");
    });
  });

  it("puts bb's English back when translation is turned off", () => {
    start(timelineRow("row", ["Waiting for answer", "Settings"]) + childPanel("User answer requested", CHILD_CARDS.question));
    translator!.stop();
    translator = null;
    expect(byId("row-0").textContent).toBe("Waiting for answer");
    expect(byId("prompt").textContent).toBe("User answer requested");
  });
});

describe("the short label in the answer field's hint", () => {
  // The languages give "{name} answer" as a name hint of the answer field
  // (#353, thread-places.test.ts); with a plain template that reads it, the
  // agent's short label stays as written too, also where "<label> answer"
  // is a label of bb's ("Submit answer"); bb's own "Question 2" is bb's.
  const templates = compilePatterns("ru", [
    { en: "{name} answer", text: "Ответ: {name}" },
    { en: "Question {n} answer", text: "Ответ на вопрос {n}" },
  ]);
  const field = (labels: readonly string[], at: number) =>
    `<section data-testid="user-question-banner"><div data-question-tabs="">` +
    labels.map((label, index) => `<div><button type="button" aria-pressed="${index === at}"><span>${label}</span></button></div>`).join("") +
    `</div><fieldset><textarea id="answer" aria-label="${labels[at]} answer" placeholder="Type your own answer…"></textarea></fieldset></section>`;

  function start(markup: string, collectMissing = false) {
    document.body.innerHTML = markup;
    translator = new Translator({ dictionary: DICTIONARIES.ru, templates, root: document.body, editorPlaceholders: [], collectMissing });
    translator.start();
    return translator;
  }

  it("translates the hint by a template that keeps the label whole", () => {
    start(field(["Settings", "Cancel"], 1));
    expect(byId("answer").getAttribute("aria-label")).toBe("Ответ: Cancel");
    expect(byId("answer").getAttribute("placeholder")).toBe(translateValue(DICTIONARIES.ru, "Type your own answer…"));
  });

  it('keeps "Submit" as written where "Submit answer" is a label of bb\'s, and does not collect it', () => {
    expect(translateValue(DICTIONARIES.ru, "Submit answer")).not.toBeNull();
    const instance = start(field(["Submit"], 0), true);
    expect(byId("answer").getAttribute("aria-label")).toBe("Ответ: Submit");
    expect(instance.missingStrings().map(({ text }) => text)).not.toContain("Submit answer");
  });

  it("translates bb's own short label as bb's, on its own question only", () => {
    // On the first question "Question 2" is the agent's, read whole: bb's
    // template "Question {n} answer" does not take it apart.
    start(field(["Settings", "Question 2"], 1) + field(["Question 2"], 0).replace('id="answer"', 'id="first"'));
    expect(byId("answer").getAttribute("aria-label")).toBe("Ответ на вопрос 2");
    expect(byId("first").getAttribute("aria-label")).toBe("Ответ: Question 2");
  });

  it("reads a hint of ours again when bb moves the field into a card whose short label it holds", async () => {
    start(field(["Submit"], 0) + `<div id="loose"><textarea id="moved" aria-label="Submit answer"></textarea></div>`);
    const moved = byId("moved");
    expect(moved.getAttribute("aria-label")).toBe(translateValue(DICTIONARIES.ru, "Submit answer"));
    byId("answer").replaceWith(moved);
    await settle();
    expect(moved.getAttribute("aria-label")).toBe("Ответ: Submit");
  });

  it("leaves the hint English where no template keeps the label", () => {
    document.body.innerHTML = field(["Submit"], 0);
    translator = new Translator({ dictionary: DICTIONARIES.ru, templates: null, root: document.body, editorPlaceholders: [] });
    translator.start();
    expect(byId("answer").getAttribute("aria-label")).toBe("Submit answer");
  });
});
