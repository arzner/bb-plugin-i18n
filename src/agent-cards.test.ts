// @vitest-environment jsdom
/**
 * The two cards of an agent that waits (#138, #170), in every language of
 * the registry, in bb 0.52.0's markup (thread-detail: the card shell, the
 * question form, the approval body):
 *
 * - the question card keeps what the agent wrote (the question for screen
 *   readers, the options with their descriptions, the tabs' short labels
 *   and their titles) and translates its own labels;
 * - the approval card keeps the provider's reason in its title (text and
 *   `title`) and translates bb's own titles; its detail lines are
 *   translated by their label, the value copied as bb wrote it;
 * - a translation of ours that ends up in such a place gets its English
 *   back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, PATTERNS } from "./dictionaries/index.js";
import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import { APPROVAL_TITLES, translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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
 * The card shell (thread-detail `Uq`), unfolded: the header with the
 * card's label and the fold button, then the title (`h3` with the button
 * that folds a long title), the body and the footer.
 */
function card(testId: string, label: string, body: string, options: { title?: string; titleId?: string; unfolded?: boolean; footer?: string } = {}) {
  const { title, titleId = "title", unfolded = false, footer = "" } = options;
  const hint = unfolded ? "Click to collapse" : title;
  return (
    `<section aria-label="${label}" data-testid="${testId}" data-expanded="" class="@container mb-2 flex">` +
    `<div class="flex min-h-9 shrink-0 items-center gap-2"><button type="button" id="${testId}-header" aria-controls="r1" ` +
    `aria-expanded="true" aria-label="${label}" class="flex min-h-7"><span class="flex min-w-0 flex-1 items-start gap-2">` +
    `<span class="flex h-[1lh] shrink-0 items-center text-xs"><span aria-hidden="true" class="size-2 rounded-full"></span></span>` +
    `<span id="${testId}-label" title="${label}" class="min-w-0 text-xs font-medium whitespace-normal">${label}</span></span></button>` +
    `<button type="button" id="${testId}-fold" aria-controls="r1" aria-expanded="true" aria-label="Hide details" class="flex size-7">` +
    `<svg aria-hidden="true"></svg></button></div>` +
    `<div id="r1" class="min-h-0 overflow-y-auto px-3 pb-3 pt-2.5">` +
    (title === undefined
      ? ""
      : `<h3 class="min-w-0 text-xs font-medium text-foreground"><button type="button" id="${titleId}" ` +
        `class="block w-full cursor-pointer select-text text-left leading-tight line-clamp-2" title="${hint}" ` +
        `aria-expanded="${unfolded}">${title}</button></h3>`) +
    `<div${title === undefined ? "" : ` class="mt-2"`}>${body}</div>` +
    (footer ? `<div class="mt-3 flex flex-wrap items-center gap-2">${footer}</div>` : "") +
    `</div></section>`
  );
}

/**
 * The same shell where a parent thread shows its child's card in line
 * (`data-presentation="inline"`): the title is the `h3` itself, with the
 * title as its `title` too.
 */
function inlineCard(testId: string, label: string, body: string, title?: string, footer = "") {
  return (
    `<section aria-label="${label}" data-testid="${testId}" data-presentation="inline" class="flex min-h-0 flex-col">` +
    `<div class="-m-1 max-h-[40dvh] min-h-0 overflow-y-auto p-1">` +
    (title === undefined ? "" : `<h3 id="title" title="${title}" class="min-w-0 truncate text-xs font-medium">${title}</h3>`) +
    `<div${title === undefined ? "" : ` class="mt-1"`}>${body}</div>` +
    (footer ? `<div class="mt-1.5 flex flex-wrap items-center gap-1.5">${footer}</div>` : "") +
    `</div></section>`
  );
}

interface Option {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
}

/**
 * An option of the question form (`_J`): the check mark, the label and the
 * description, the shortcut digit. The agent's options come in a `div`
 * each, bb's "Other…" without one.
 */
function option({ id, label, description }: Option, digit: number, compact: boolean, wrapped = true) {
  const text = compact
    ? `<span class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2"><span id="${id}" class="min-w-0 break-words text-xs">${label}</span>` +
      (description === undefined
        ? ""
        : `<span id="${id}-description" title="${description}" class="min-w-0 grow basis-24 truncate text-xs">${description}</span>`) +
      `</span>`
    : `<span class="min-w-0 flex-1"><span id="${id}" class="block text-xs text-foreground">${label}</span>` +
      (description === undefined
        ? ""
        : `<span id="${id}-description" class="mt-0.5 block text-xs leading-snug">${description}</span>`) +
      `</span>`;
  const button =
    `<button type="button" id="${id}-button" aria-pressed="false" aria-keyshortcuts="${digit}" class="flex w-full items-start gap-2.5">` +
    `<span class="flex size-4 shrink-0 items-center justify-center border rounded-full border-input"></span>${text}` +
    `<kbd aria-hidden="true" class="shrink-0 text-xs font-normal">${digit}</kbd></button>`;
  return wrapped ? `<div id="${id}-wrapper">${button}</div>` : button;
}

interface Question {
  readonly prompt: string;
  readonly shortLabel: string;
  readonly options: readonly Option[];
  readonly optional?: boolean;
}

/**
 * The question form (`OJ` > `SJ` > `xJ`, `bJ` for the tabs of several
 * questions): the question (hidden legend, and bb's MarkdownPreview), the
 * options, "Other…", the text field of "Other…", and the footer.
 */
function questionForm(questions: readonly Question[], compact = false, at = 0) {
  const current = questions[at]!;
  const tabs =
    questions.length < 2
      ? ""
      : `<div class="mb-2 flex shrink-0 items-center gap-2"><div class="relative min-w-0 flex-1">` +
        `<div aria-hidden="true" class="z-10 opacity-0"></div><div aria-hidden="true" class="z-10 opacity-0"></div>` +
        `<div data-question-tabs="" class="relative flex min-w-0 items-center gap-1 overflow-x-auto">` +
        questions
          .map(
            (question, index) =>
              `<div class="relative inline-flex h-7 shrink-0 items-center rounded-md"><button type="button" id="tab-${index}" ` +
              `aria-pressed="${index === at}" title="${question.prompt}" class="flex h-full min-w-0 items-center rounded-md px-2">` +
              `<span id="tab-${index}-label" class="truncate text-xs" style="max-width: 180px;">${question.shortLabel}</span></button></div>`,
          )
          .join("") +
        `</div></div><span id="counter" class="shrink-0 text-xs text-muted-foreground">${at + 1}<!----> of <!---->${questions.length}</span></div>`;
  const options = current.options.map((item, index) => option(item, index + 1, compact)).join("");
  const other = option({ id: "other", label: "Other…" }, current.options.length + 1, compact, false);
  return (
    `<div><div tabindex="-1" data-question-form="" class="-m-1 flex min-h-0 flex-col rounded-md p-1">` +
    tabs +
    `<div><fieldset class="min-w-0"><legend id="legend" class="sr-only">${current.prompt}</legend>` +
    `<div data-markdown-preview="" class="text-xs font-medium"><p id="prompt">${current.prompt}</p></div>` +
    (current.optional === true ? `<div id="optional" class="text-xs text-muted-foreground">Optional</div>` : "") +
    `<div id="options" class="space-y-0.5 mt-1">${options}${other}</div>` +
    `<textarea id="answer" aria-label="${current.shortLabel} answer" placeholder="Type your own answer…" rows="1"></textarea>` +
    `</fieldset></div>` +
    `<div class="flex shrink-0 items-center justify-between gap-2 ${compact ? "mt-1.5" : "mt-3"}">` +
    `<button type="button" id="card-cancel" aria-keyshortcuts="Escape">Cancel</button><div class="flex items-center gap-2">` +
    `<button type="button" id="submit">${compact ? "Submit" : "Submit answer"}</button></div></div></div></div>`
  );
}

/** The question card, unfolded; `compact`: shown in line in a parent thread. */
function questionCard(questions: readonly Question[], compact = false, at = 0) {
  const label = questions.length === 1 ? "Question" : `${questions.length} questions`;
  return compact
    ? inlineCard("user-question-banner", label, questionForm(questions, true, at))
    : card("user-question-banner", label, questionForm(questions, false, at));
}

/** The decisions under an approval: deny first. */
const DECISIONS =
  `<button type="button" id="deny" class="mr-auto">Deny</button>` +
  `<button type="button" id="session">Allow for session</button><button type="button" id="once">Allow once</button>`;

/** The detail lines of file changes or a permission (`qJ`). */
const detailList = (lines: readonly string[]) =>
  `<ul id="lines" class="min-w-0 max-w-full text-xs [overflow-wrap:anywhere] rounded-lg border px-3 py-2">` +
  lines.map((line, index) => `<li id="line-${index}">${escape(line)}</li>`).join("") +
  `</ul>`;

/** The command preview (`XJ`): the command, then its detail lines. */
const commandPreview = (command: string, lines: readonly string[]) =>
  `<div class="min-w-0 max-w-full overflow-hidden rounded-lg border" data-testid="command-preview">` +
  `<pre class="whitespace-pre px-3 py-2 font-mono text-xs">$ ${escape(command)}</pre>` +
  (lines.length === 0 ? "" : detailList(lines).replace('class="min-w-0', 'class="border-t px-3 py-2 min-w-0')) +
  `</div>`;

/** A tool call's ask (`YJ`): its icon and headline, "Tool: " with the tool, its detail. */
const toolAsk = (headline: string, tool: string) =>
  `<div class="min-w-0 max-w-full rounded-lg border px-3 py-2" data-testid="tool-use-ask">` +
  `<div class="flex min-w-0 items-center gap-2 text-xs"><svg aria-hidden="true"></svg>` +
  `<span id="headline" class="min-w-0 truncate font-mono">${escape(headline)}</span></div>` +
  `<p id="tool" class="mt-1 text-xs text-muted-foreground">Tool: <!---->${escape(tool)}</p></div>`;

/** The approval card around `body`, unfolded; `title`: the provider's reason, or bb's title. */
function approvalCard(title: string, body: string, unfolded = false) {
  return card("approval-banner", "Approval needed", body, { title: escape(title), unfolded, footer: DECISIONS });
}

// ---------------------------------------------------------------------------

describe.each(REGISTRY)("the cards of an agent that waits in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const context = contextFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  /** Translates `markup` in `locale`; `entries`: a user's own entries on top of the dictionary. */
  function start(markup: string, entries: Readonly<Record<string, string>> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: { ...dictionary, ...entries },
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context,
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  /** The translation of a detail line's label with `value` after it, or the line itself without one. */
  const detailLine = (label: string, value: string) => {
    const entry = PATTERNS[locale].find(({ en }) => en === `${label}: {name}`);
    return entry === undefined ? `${label}: ${value}` : entry.text.replace("{name}", () => value);
  };

  it("has the labels the cards are tested with", () => {
    // The agent's words below read like labels this language translates.
    for (const key of ["Red", "Yes", "Cancel", "Settings"]) expect(translateValue(dictionary, key), key).not.toBeNull();
    for (const key of ["Question", "Other…", "Submit answer", "Approval needed", "Deny", ...APPROVAL_TITLES]) {
      expect(translateValue(dictionary, key), key).not.toBeNull();
    }
  });

  describe("the question card (#138)", () => {
    const colors: Question = {
      prompt: "Settings",
      shortLabel: "Cancel",
      options: [
        { id: "red", label: "Red", description: "Cancel" },
        { id: "yes", label: "Yes", description: "Settings" },
        { id: "cancel", label: "Cancel" },
      ],
      optional: true,
    };

    it("keeps the agent's question and options, also where they read like labels, and translates its own", () => {
      start(questionCard([colors]));
      // The agent's words.
      expect(byId("legend").textContent).toBe("Settings");
      expect(byId("prompt").textContent).toBe("Settings");
      expect(byId("red").textContent).toBe("Red");
      expect(byId("red-description").textContent).toBe("Cancel");
      expect(byId("yes").textContent).toBe("Yes");
      expect(byId("yes-description").textContent).toBe("Settings");
      expect(byId("cancel").textContent).toBe("Cancel");
      // The card's own labels.
      const header = byId("user-question-banner-label");
      expect(header.textContent).toBe(bbLabel("Question"));
      expect(header.getAttribute("title")).toBe(bbLabel("Question"));
      expect(byId("user-question-banner-header").getAttribute("aria-label")).toBe(bbLabel("Question"));
      expect(document.querySelector("section")!.getAttribute("aria-label")).toBe(bbLabel("Question"));
      expect(byId("user-question-banner-fold").getAttribute("aria-label")).toBe(bbLabel("Hide details"));
      expect(byId("optional").textContent).toBe(bbLabel("Optional"));
      expect(byId("other").textContent).toBe(bbLabel("Other…"));
      expect(byId("other").textContent).not.toBe("Other…");
      expect(byId("cancel-button").closest(USER_CONTENT_SELECTOR)).not.toBeNull();
      expect(byId("other-button").closest(USER_CONTENT_SELECTOR)).toBeNull();
      expect(byId("answer").getAttribute("placeholder")).toBe(bbLabel("Type your own answer…"));
      expect(byId("card-cancel").textContent).toBe(bbLabel("Cancel"));
      expect(byId("card-cancel").textContent).not.toBe("Cancel");
      expect(byId("submit").textContent).toBe(bbLabel("Submit answer"));
    });

    it("keeps a description's hint in the compact card a parent thread shows", () => {
      start(questionCard([colors], true));
      expect(byId("red").textContent).toBe("Red");
      expect(byId("red-description").textContent).toBe("Cancel");
      expect(byId("red-description").getAttribute("title")).toBe("Cancel");
      expect(byId("yes-description").getAttribute("title")).toBe("Settings");
      expect(byId("other").textContent).toBe(bbLabel("Other…"));
      expect(byId("submit").textContent).toBe(bbLabel("Submit"));
    });

    it("keeps the tabs' short labels and their titles, and leaves the counter to bb's labels", () => {
      const size: Question = { prompt: "Red", shortLabel: "Settings", options: [{ id: "small", label: "Yes" }] };
      const named: Question = { prompt: "Cancel", shortLabel: "Question 3", options: [{ id: "large", label: "Cancel" }] };
      start(questionCard([colors, size, named]));
      expect(byId("tab-0-label").textContent).toBe("Cancel");
      expect(byId("tab-0").getAttribute("title")).toBe("Settings");
      expect(byId("tab-1-label").textContent).toBe("Settings");
      expect(byId("tab-1").getAttribute("title")).toBe("Red");
      // bb's own short label is bb's, translated by "Question {n}" (#180).
      expect(byId("tab-2-label").textContent).toBe(bbLabel("Question 3"));
      expect(byId("tab-2-label").textContent).not.toBe("Question 3");
      expect(byId("tab-2").getAttribute("title")).toBe("Cancel");
      // "1 of 3" is bb's, translated as one row (#180).
      expect(byId("counter").closest(USER_CONTENT_SELECTOR)).toBeNull();
      expect(byId("counter").textContent).not.toBe("1 of 3");
    });

    it("gives an option its English back when bb moves it into the card", async () => {
      start(questionCard([colors]) + `<div id="elsewhere">${option({ id: "late", label: "Red", description: "Settings" }, 4, true)}</div>`);
      expect(byId("late").textContent).toBe(bbLabel("Red"));
      expect(byId("late-description").getAttribute("title")).toBe(bbLabel("Settings"));

      byId("options").prepend(byId("late-wrapper"));
      await settle();
      expect(byId("late").textContent).toBe("Red");
      expect(byId("late-description").textContent).toBe("Settings");
      expect(byId("late-description").getAttribute("title")).toBe("Settings");
    });

    it("gives a label its English back when bb moves the text alone into the question or an option", async () => {
      start(questionCard([colors]) + `<span id="loose">Cancel</span><span id="loose2">Yes</span>`);
      const loose = byId("loose").firstChild as Text;
      const loose2 = byId("loose2").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Cancel"));

      byId("legend").replaceChildren(loose);
      byId("red").replaceChildren(loose2);
      await settle();
      expect(byId("legend").textContent).toBe("Cancel");
      expect(byId("red").textContent).toBe("Yes");
    });

    it("gives a tab's title its English back when bb moves the tab into the card", async () => {
      const second: Question = { prompt: "Red", shortLabel: "Yes", options: [{ id: "small", label: "Yes" }] };
      start(
        questionCard([colors, second]) +
          `<div id="elsewhere"><button type="button" id="late-tab" title="Settings"><span id="late-tab-label">Cancel</span></button></div>`,
      );
      expect(byId("late-tab").getAttribute("title")).toBe(bbLabel("Settings"));
      expect(byId("late-tab-label").textContent).toBe(bbLabel("Cancel"));

      document.querySelector("[data-question-tabs] > div")!.append(byId("late-tab"));
      await settle();
      expect(byId("late-tab").getAttribute("title")).toBe("Settings");
      expect(byId("late-tab-label").textContent).toBe("Cancel");

      // Out of the card again: bb's labels, translated anew.
      byId("elsewhere").append(byId("late-tab"));
      await settle();
      expect(byId("late-tab").getAttribute("title")).toBe(bbLabel("Settings"));
      expect(byId("late-tab-label").textContent).toBe(bbLabel("Cancel"));
    });

    it("leaves the agent's words and puts bb's English back when translation is turned off", () => {
      start(questionCard([colors]));
      translator!.stop();
      translator = null;
      expect(byId("red").textContent).toBe("Red");
      expect(byId("other").textContent).toBe("Other…");
      expect(byId("submit").textContent).toBe("Submit answer");
      expect(byId("user-question-banner-label").getAttribute("title")).toBe("Question");
    });
  });

  describe("the approval card's title (#170)", () => {
    const fileChange = detailList(["Item: dada84c79e-i19"]);

    it.each([
      ["a reason that reads like a template of bb's", "Action: verify access"],
      ["a reason that is a label of bb's", "Settings"],
      ["Claude Code's reason", "Path is outside allowed working directories"],
      ["a reason written like bb's title, but not as bb writes it", "Do you want to grant  this permission?"],
    ])("keeps %s, text and title", (_what, reason) => {
      start(approvalCard(reason, fileChange));
      expect(byId("title").textContent).toBe(reason);
      expect(byId("title").getAttribute("title")).toBe(reason);
      // bb's labels of the card.
      expect(byId("approval-banner-label").textContent).toBe(bbLabel("Approval needed"));
      expect(byId("deny").textContent).toBe(bbLabel("Deny"));
      expect(byId("once").textContent).toBe(bbLabel("Allow once"));
    });

    it.each([
      ["a command", "Do you want to make these changes?", commandPreview("npm test", [])],
      ["a command", "Do you want to grant this permission?", commandPreview("npm test", [])],
      ["a tool call", "Do you want to run this command?", toolAsk("npm test", "execute")],
      ["file changes", "Do you want to run this command?", fileChange],
    ])("keeps on %s a reason that reads like bb's title of another kind of card: %s", (_kind, reason, body) => {
      start(approvalCard(reason, body));
      expect(byId("title").textContent).toBe(reason);
      expect(byId("title").getAttribute("title")).toBe(reason);
    });

    it("translates any of bb's three titles on a card without a body", () => {
      for (const title of APPROVAL_TITLES) {
        start(approvalCard(title, ""));
        expect(byId("title").textContent).toBe(bbLabel(title));
        translator!.stop();
        translator = null;
      }
    });

    it("keeps the reason in the compact card, text and title", () => {
      start(inlineCard("approval-banner", "Approval needed", fileChange, "Action: verify access", DECISIONS));
      expect(byId("title").textContent).toBe("Action: verify access");
      expect(byId("title").getAttribute("title")).toBe("Action: verify access");
      expect(byId("deny").textContent).toBe(bbLabel("Deny"));
    });

    it.each([
      ["a command", "Do you want to run this command?", commandPreview("npm test", [])],
      ["file changes", "Do you want to make these changes?", fileChange],
      ["a permission", "Do you want to grant this permission?", detailList(["Permission: Network access"])],
    ])("translates bb's own title of %s, text and title, also in the compact card", (_what, title, body) => {
      start(approvalCard(title, body));
      expect(byId("title").textContent).toBe(bbLabel(title));
      expect(byId("title").getAttribute("title")).toBe(bbLabel(title));
      expect(byId("title").textContent).not.toBe(title);
      translator!.stop();
      start(inlineCard("approval-banner", "Approval needed", body, title, DECISIONS));
      expect(byId("title").textContent).toBe(bbLabel(title));
      expect(byId("title").getAttribute("title")).toBe(bbLabel(title));
    });

    it("translates bb's hint of the unfolded title and keeps the reason", () => {
      start(approvalCard("Action: verify access", fileChange, true));
      expect(byId("title").textContent).toBe("Action: verify access");
      expect(byId("title").getAttribute("title")).toBe(bbLabel("Click to collapse"));
    });

    it("follows the title as bb folds it and changes it", async () => {
      start(approvalCard("Do you want to make these changes?", fileChange));
      const title = byId("title");
      // Unfolded: bb's hint.
      title.setAttribute("aria-expanded", "true");
      title.setAttribute("title", "Click to collapse");
      await settle();
      expect(title.getAttribute("title")).toBe(bbLabel("Click to collapse"));
      // The provider's reason arrives in place of bb's title.
      title.setAttribute("aria-expanded", "false");
      title.setAttribute("title", "Settings");
      (title.firstChild as Text).data = "Settings";
      await settle();
      expect(title.textContent).toBe("Settings");
      expect(title.getAttribute("title")).toBe("Settings");
      // And bb's title again.
      title.setAttribute("title", "Do you want to make these changes?");
      (title.firstChild as Text).data = "Do you want to make these changes?";
      await settle();
      expect(title.textContent).toBe(bbLabel("Do you want to make these changes?"));
      expect(title.getAttribute("title")).toBe(bbLabel("Do you want to make these changes?"));
    });

    it("translates the label bb gives a running tool as a tool call's title, and nowhere else", () => {
      start(approvalCard("Running command", toolAsk("npm test", "execute")));
      expect(byId("title").textContent).toBe(bbLabel("Running command"));
      expect(byId("title").getAttribute("title")).toBe(bbLabel("Running command"));
      translator!.stop();
      start(approvalCard("Settings", toolAsk("npm test", "execute")));
      expect(byId("title").textContent).toBe("Settings");
      translator!.stop();
      // A command's reason that reads like a tool's label is the provider's.
      start(approvalCard("Running command", commandPreview("npm test", [])));
      expect(byId("title").textContent).toBe("Running command");
    });

    it("gives a translation of ours its English back when bb moves it into the title", async () => {
      start(
        approvalCard("Do you want to make these changes?", fileChange) +
          `<p id="elsewhere"><span id="loose">Settings</span></p>` +
          `<h3 id="other-card"><button type="button" id="moved" title="Settings" aria-expanded="false">Settings</button></h3>`,
      );
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Settings"));
      expect(byId("moved").getAttribute("title")).toBe(bbLabel("Settings"));

      byId("title").replaceChildren(loose);
      await settle();
      expect(byId("title").textContent).toBe("Settings");

      byId("title").closest("h3")!.replaceWith(byId("other-card"));
      await settle();
      expect(byId("moved").textContent).toBe("Settings");
      expect(byId("moved").getAttribute("title")).toBe("Settings");
    });

    it("puts bb's English back when translation is turned off", () => {
      start(approvalCard("Do you want to make these changes?", fileChange));
      translator!.stop();
      translator = null;
      expect(byId("title").textContent).toBe("Do you want to make these changes?");
      expect(byId("title").getAttribute("title")).toBe("Do you want to make these changes?");
    });
  });

  describe("the approval card's detail lines (#170)", () => {
    // Longer than any template's name (240 characters, #141).
    const longPath = `/home/someone/projects/${"very-long-folder-name/".repeat(11)}outside/approval.txt`;
    const lines = [
      "Item: dada84c79e-i19",
      `Write root: ${longPath}`,
      "Item: a  b   c",
      "Action: Read /tmp/Team section actions",
      "Action: Read /tmp/Settings",
      "Command: npm test",
      "Tool: Settings",
      "Session grant: Network access",
      "Session grant: Network access, Write 1 path",
      "Permission: Read 2 paths",
      "/home/someone/Settings",
      "Settings",
    ];

    function expected(): string[] {
      return [
        detailLine("Item", "dada84c79e-i19"),
        detailLine("Write root", longPath),
        detailLine("Item", "a  b   c"),
        detailLine("Action", "Read /tmp/Team section actions"),
        detailLine("Action", "Read /tmp/Settings"),
        detailLine("Command", "npm test"),
        detailLine("Tool", "Settings"),
        bbLabel("Session grant: Network access"),
        // Several permissions: one template has one plural slot (#136).
        "Session grant: Network access, Write 1 path",
        bbLabel("Permission: Read 2 paths"),
        // A command's folder (bb drops its "Cwd: "), and anything else: as bb wrote it.
        "/home/someone/Settings",
        "Settings",
      ];
    }

    it("translates each line by its label, the value exactly as bb wrote it", () => {
      start(approvalCard("Do you want to make these changes?", detailList(lines)));
      const shown = lines.map((_, index) => (byId(`line-${index}`).firstChild as Text).data);
      expect(shown).toEqual(expected());
      // Where the language has the label: translated, also past the length
      // of a template's name and with the spaces kept.
      if (PATTERNS[locale].some(({ en }) => en === "Write root: {name}")) {
        expect(shown[1]).not.toBe(lines[1]);
        expect(shown[1]!.endsWith(longPath)).toBe(true);
      }
      expect(shown[3]!.endsWith("Read /tmp/Team section actions")).toBe(true);
      // The generic matcher would have read the action as a section's actions.
      expect(translateValue(dictionary, lines[3]!, templates)).not.toBe(shown[3]);
    });

    it("translates the lines under a command the same way", () => {
      start(approvalCard("Do you want to run this command?", commandPreview("cat /tmp/x", lines)));
      const shown = lines.map((_, index) => (byId(`line-${index}`).firstChild as Text).data);
      expect(shown).toEqual(expected());
      expect(document.querySelector("pre")!.textContent).toBe("$ cat /tmp/x");
    });

    it("translates a line a template translated before bb moved it into the card by its label", async () => {
      start(approvalCard("Do you want to make these changes?", detailList([])) + `<ul id="elsewhere"><li id="moving">Action: Read /tmp/Team section actions</li></ul>`);
      const moving = byId("moving");
      const generic = translateValue(dictionary, "Action: Read /tmp/Team section actions", templates);
      expect(moving.textContent).toBe(generic ?? "Action: Read /tmp/Team section actions");

      byId("lines").append(moving);
      await settle();
      expect(moving.textContent).toBe(detailLine("Action", "Read /tmp/Team section actions"));
    });

    it("translates a line it translated in the card where bb moves it, and back", async () => {
      const raw = "Action: Read /tmp/Team section actions";
      start(approvalCard("Do you want to make these changes?", detailList([raw])) + `<ul id="elsewhere"></ul>`);
      const line = byId("line-0");
      expect(line.textContent).toBe(detailLine("Action", "Read /tmp/Team section actions"));

      byId("elsewhere").append(line);
      await settle();
      expect(line.textContent).toBe(translateValue(dictionary, raw, templates) ?? raw);

      byId("lines").append(line);
      await settle();
      expect(line.textContent).toBe(detailLine("Action", "Read /tmp/Team section actions"));
    });

    it("keeps a line a user's entry keeps English, and takes a user's translation of a whole line", () => {
      start(approvalCard("Do you want to make these changes?", detailList(["Action: List files", "Item: one"])), {
        "Action: List files": "Action: List files",
        "Item: one": "Item: ONE",
      });
      expect(byId("line-0").textContent).toBe("Action: List files");
      expect(byId("line-1").textContent).toBe("Item: ONE");
    });

    it("follows a line bb rewrites", async () => {
      start(approvalCard("Do you want to make these changes?", detailList(["Item: one"])));
      const line = byId("line-0").firstChild as Text;
      line.data = "Write root: /tmp/a  b";
      await settle();
      expect(line.data).toBe(detailLine("Write root", "/tmp/a  b"));
    });

    it("puts bb's English back when translation is turned off", () => {
      start(approvalCard("Do you want to make these changes?", detailList(lines)));
      translator!.stop();
      translator = null;
      expect(lines.map((_, index) => byId(`line-${index}`).textContent)).toEqual(lines);
    });
  });
});

describe("bb's own short label of a question's tab", () => {
  // With a template of "Question {n}" (every language ships one since
  // #180, see question-card-labels.test.ts; this one is made up), bb's
  // label is translated and the agent's short label is not.
  const templates = compilePatterns("ru", [{ en: "Question {n}", text: "Вопрос {n}" }]);
  const tabs = (labels: readonly string[]) =>
    `<section data-testid="user-question-banner"><div data-question-tabs="">` +
    labels
      .map((label, index) => `<div><button type="button" id="tab-${index}" title="Question ${index + 1}"><span id="label-${index}">${label}</span></button></div>`)
      .join("") +
    `</div></section>`;

  it("translates bb's label and keeps the agent's, titles included", async () => {
    document.body.innerHTML = tabs(["Question 1", "Question  2", "Question 2 of 3", "Settings", "Question 7", "Question 6"]);
    translator = new Translator({ dictionary: DICTIONARIES.ru, templates, root: document.body, editorPlaceholders: [] });
    translator.start();
    expect(byId("label-0").textContent).toBe("Вопрос 1");
    // Not bb's: written otherwise.
    expect(byId("label-1").textContent).toBe("Question  2");
    expect(byId("label-2").textContent).toBe("Question 2 of 3");
    // bb writes "Question 5" on the fifth tab: "Question 7" there is the agent's.
    expect(byId("label-4").textContent).toBe("Question 7");
    expect(byId("label-5").textContent).toBe("Вопрос 6");
    // The title is the question, the agent's words.
    expect(byId("tab-0").getAttribute("title")).toBe("Question 1");

    // The agent's label in place of bb's, and back.
    (byId("label-3").firstChild as Text).data = "Question 4";
    (byId("label-0").firstChild as Text).data = "Settings";
    await settle();
    expect(byId("label-0").textContent).toBe("Settings");
    expect(byId("label-3").textContent).toBe("Вопрос 4");
  });
});
