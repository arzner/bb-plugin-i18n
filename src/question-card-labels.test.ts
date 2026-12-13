// @vitest-environment jsdom
/**
 * The labels of a question card with several questions (#180), in every
 * language of the registry, in bb 0.52.0's markup (thread-detail):
 *
 * - "{n} questions", the card's label (`HJ`): the header's text and its
 *   `title`, the section's and the header button's `aria-label`; and the
 *   same piece after "Waiting for answers to" in the timeline (`hp`);
 * - "Question {n}", the short label bb gives the n-th question's tab when
 *   the agent gave none (`AJ`), and the screen readers' "Question 2": bb's
 *   label is translated, the agent's own short labels stay as written,
 *   also one that reads "Question 7";
 * - "{n} of {n}", the counter beside the tabs: three text nodes, one row
 *   entry (rows.json).
 */
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS, ROWS } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

interface Question {
  readonly prompt: string;
  readonly shortLabel: string;
}

/**
 * The question card (`Uq` around `OJ`), unfolded, with the tabs of several
 * questions (`bJ`): the tabs with their short labels and the question as
 * their `title`, the counter ("1 of 3": the position, " of " and the count
 * as three text nodes), the question, and the footer.
 */
function questionCard(questions: readonly Question[], at = 0) {
  const label = questions.length === 1 ? "Question" : `${questions.length} questions`;
  const tabs =
    `<div class="mb-2 flex shrink-0 items-center gap-2"><div class="relative min-w-0 flex-1">` +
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
  const current = questions[at]!;
  return (
    `<section aria-label="${label}" data-testid="user-question-banner" data-expanded="" class="@container mb-2 flex">` +
    `<div class="flex min-h-9 shrink-0 items-center gap-2"><button type="button" id="header" aria-controls="r1" ` +
    `aria-expanded="true" aria-label="${label}" class="flex min-h-7"><span class="flex min-w-0 flex-1 items-start gap-2">` +
    `<span id="label" title="${label}" class="min-w-0 text-xs font-medium whitespace-normal">${label}</span></span></button></div>` +
    `<div id="r1" class="min-h-0 overflow-y-auto px-3 pb-3 pt-2.5"><div><div tabindex="-1" data-question-form="" class="flex min-h-0 flex-col">` +
    tabs +
    `<div><fieldset class="min-w-0"><legend id="legend" class="sr-only">${current.prompt}</legend>` +
    `<div data-markdown-preview="" class="text-xs font-medium"><p id="prompt">${current.prompt}</p></div></fieldset></div>` +
    `<div class="mt-3 flex shrink-0 items-center justify-between gap-2"><button type="button" id="next">Next</button></div>` +
    `</div></div></div></section>`
  );
}

/**
 * A parent thread's panel of the questions its children wait on (`_Y`),
 * with several children: the child's title (a link) and bb's prompt, the
 * counter "1 of 3" (one text node) between "Previous question" and "Next
 * question", the screen readers' "Question 1 of 3", then the child's card.
 */
function childQuestions(title: string, at: number, total: number) {
  return (
    `<div class="px-3 pb-2 pt-2"><div class="flex min-w-0 items-start justify-between gap-2">` +
    `<p class="max-h-[calc(5lh+0.125rem)] min-w-0 flex-1 overflow-y-auto px-2.5 pt-0.5 text-xs text-foreground">` +
    `<a id="child-title" href="/threads/thr_child" class="underline underline-offset-2">${title}</a>: ` +
    `<span class="text-muted-foreground">User answer requested</span></p>` +
    `<div class="-mr-1.5 flex shrink-0 items-center text-xs">` +
    `<button type="button" id="previous" aria-label="Previous question"></button>` +
    `<span id="children-counter" class="whitespace-nowrap tabular-nums text-subtle-foreground">${at + 1} of ${total}</span>` +
    `<button type="button" id="next-child" aria-label="Next question"></button></div></div>` +
    `<span id="children-live" aria-live="polite" class="sr-only">Question ${at + 1} of ${total}</span>` +
    `<div class="mt-1.5"></div></div>`
  );
}

/**
 * A row of the timeline (`bL`): the title span, its `title` the row's text,
 * a span per piece with a space between them, the second in the
 * emphasized style.
 */
function timelineRow(id: string, pieces: readonly string[]) {
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${pieces.join(" ")}">` +
    pieces
      .map(
        (piece, index) =>
          (index > 0 ? " " : "") +
          `<span id="${id}-${index}" class="${index === 1 ? "min-w-0 truncate whitespace-pre font-medium" : "shrink-0 whitespace-pre"}">${piece}</span>`,
      )
      .join("") +
    `</span></div></div>`
  );
}

// ---------------------------------------------------------------------------

describe.each(REGISTRY)("a question card with several questions in %s (#180)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates);
  /** The translation of the template `en`. */
  const template = (en: string) => PATTERNS[locale].find((entry) => entry.en === en)!.text;
  /** The translation of the counter's " of " (slot B of the row entry). */
  const of = () => {
    const entry = ROWS[locale].find(({ en }) => en === "__BB_NODE_A__{n}__BB_NODE_B__of__BB_NODE_C__{n2}");
    expect(entry, "the counter's row entry").toBeDefined();
    return /__BB_NODE_B__(.*?)__BB_NODE_C__/.exec(entry!.text)![1]!.trim();
  };

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  it("has the templates, translated with the number kept", () => {
    const english = (en: string) => PATTERNS[locale].some((entry) => entry.en === en);
    expect(english("{n} question|{n} questions")).toBe(true);
    expect(english("Question {n}")).toBe(true);
    expect(english("Question {n} of {n2}")).toBe(true);
    expect(english("{n} of {n2}")).toBe(true);
    for (const count of [2, 3, 5, 11, 21, 22, 25, 100]) {
      const text = bbLabel(`${count} questions`);
      expect(text, `${count} questions`).not.toBeNull();
      expect(text, `${count} questions`).not.toBe(`${count} questions`);
      expect(text, `${count} questions`).toContain(String(count));
    }
    for (const position of [1, 2, 9, 10]) {
      const text = bbLabel(`Question ${position}`);
      expect(text, `Question ${position}`).not.toBe(`Question ${position}`);
      expect(text, `Question ${position}`).toContain(String(position));
    }
  });

  it("picks the plural form of the language's rules", () => {
    const forms = PATTERNS[locale].find(({ en }) => en === "{n} question|{n} questions")!.text.split("|");
    const categories = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
    const order = ["zero", "one", "two", "few", "many", "other"].filter((category) => categories.includes(category as Intl.LDMLPluralRule));
    const rules = new Intl.PluralRules(locale);
    for (const count of [2, 3, 4, 5, 11, 21, 22, 25]) {
      const form = forms[Math.min(order.indexOf(rules.select(count)), forms.length - 1)]!;
      expect(bbLabel(`${count} questions`), `${count}`).toBe(form.replace("{n}", String(count)));
    }
  });

  it("translates the card's label, its title and both aria-labels", () => {
    start(questionCard([
      { prompt: "Red", shortLabel: "Color" },
      { prompt: "Blue", shortLabel: "Size" },
      { prompt: "Green", shortLabel: "Shape" },
    ]));
    const label = bbLabel("3 questions")!;
    expect(byId("label").textContent).toBe(label);
    expect(byId("label").getAttribute("title")).toBe(label);
    expect(byId("header").getAttribute("aria-label")).toBe(label);
    expect(document.querySelector("section")!.getAttribute("aria-label")).toBe(label);
  });

  it("translates bb's own short label of a tab and keeps the agent's, titles included", () => {
    start(questionCard([
      { prompt: "Settings", shortLabel: "Question 1" },
      { prompt: "Red", shortLabel: "Settings" },
      { prompt: "Cancel", shortLabel: "Question 3" },
      { prompt: "Yes", shortLabel: "Question 7" },
      { prompt: "Blue", shortLabel: "Question  5" },
    ]));
    // bb writes "Question 1" on the first tab, "Question 3" on the third.
    expect(byId("tab-0-label").textContent).toBe(bbLabel("Question 1"));
    expect(byId("tab-2-label").textContent).toBe(bbLabel("Question 3"));
    // The agent's: a label of its own, "Question 7" on the fourth tab, a label bb never writes.
    expect(byId("tab-1-label").textContent).toBe("Settings");
    expect(byId("tab-3-label").textContent).toBe("Question 7");
    expect(byId("tab-4-label").textContent).toBe("Question  5");
    expect(byId("tab-3-label").closest(USER_CONTENT_SELECTOR)).not.toBeNull();
    // The title of a tab is the question.
    expect(byId("tab-0").getAttribute("title")).toBe("Settings");
    expect(byId("tab-2").getAttribute("title")).toBe("Cancel");
  });

  it("follows a tab whose label turns from bb's into the agent's and back", async () => {
    start(questionCard([
      { prompt: "Red", shortLabel: "Question 1" },
      { prompt: "Blue", shortLabel: "Size" },
    ]));
    const first = byId("tab-0-label").firstChild as Text;
    const second = byId("tab-1-label").firstChild as Text;
    first.data = "Question 2";
    second.data = "Question 2";
    await settle();
    expect(first.data).toBe("Question 2");
    expect(second.data).toBe(bbLabel("Question 2"));
    first.data = "Question 1";
    await settle();
    expect(first.data).toBe(bbLabel("Question 1"));
  });

  it("translates the counter beside the tabs as one row, and follows bb's position", async () => {
    const questions = [
      { prompt: "Red", shortLabel: "Color" },
      { prompt: "Blue", shortLabel: "Size" },
      { prompt: "Green", shortLabel: "Shape" },
    ];
    start(questionCard(questions));
    const counter = byId("counter");
    expect(counter.textContent).toBe(`1 ${of()} 3`);
    expect(counter.closest(USER_CONTENT_SELECTOR)).toBeNull();
    // Next: bb writes the new position into the first text node.
    (counter.firstChild as Text).data = "2";
    await settle();
    expect(counter.textContent).toBe(`2 ${of()} 3`);
    translator!.stop();
    translator = null;
    expect(counter.textContent).toBe("2 of 3");
  });

  it("translates the questions after the lead of a timeline row", () => {
    start(
      timelineRow("waiting", ["Waiting for answers to", "2 questions"]) +
        timelineRow("delivering", ["Delivering answers to", "3 questions"]),
    );
    expect(byId("waiting-0").textContent).toBe(bbLabel("Waiting for answers to"));
    expect(byId("waiting-1").textContent).toBe(bbLabel("2 questions"));
    expect(byId("delivering-0").textContent).toBe(bbLabel("Delivering answers to"));
    expect(byId("delivering-1").textContent).toBe(bbLabel("3 questions"));
    expect(byId("waiting-1").textContent).not.toBe("2 questions");
  });

  it("puts bb's English back when translation is turned off", () => {
    start(questionCard([
      { prompt: "Red", shortLabel: "Question 1" },
      { prompt: "Blue", shortLabel: "Size" },
    ]));
    translator!.stop();
    translator = null;
    expect(byId("label").textContent).toBe("2 questions");
    expect(byId("header").getAttribute("aria-label")).toBe("2 questions");
    expect(byId("tab-0-label").textContent).toBe("Question 1");
    expect(byId("counter").textContent).toBe("1 of 2");
  });

  it("translates a parent thread's counter of its waiting children and the screen readers' announcement", async () => {
    start(childQuestions("Fix the login page", 0, 3));
    expect(byId("children-counter").textContent).toBe(template("{n} of {n2}").replace("{n2}", "3").replace("{n}", "1"));
    expect(byId("children-live").textContent).toBe(
      template("Question {n} of {n2}").replace("{n2}", "3").replace("{n}", "1"),
    );
    expect(byId("previous").getAttribute("aria-label")).toBe(bbLabel("Previous question"));
    // Next: bb writes the counter and the announcement anew.
    byId("children-counter").textContent = "2 of 3";
    byId("children-live").textContent = "Question 2 of 3";
    await settle();
    expect(byId("children-counter").textContent).toBe(template("{n} of {n2}").replace("{n2}", "3").replace("{n}", "2"));
    expect(byId("children-live").textContent).toBe(
      template("Question {n} of {n2}").replace("{n2}", "3").replace("{n}", "2"),
    );
    // The child's title stays as written.
    expect(byId("child-title").textContent).toBe("Fix the login page");
    translator!.stop();
    translator = null;
    expect(byId("children-live").textContent).toBe("Question 2 of 3");
  });
});
