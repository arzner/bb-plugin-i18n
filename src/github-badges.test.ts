// @vitest-environment jsdom
/**
 * The GitHub plugin's lowercase state badges (#221), in every language of
 * the registry, on bb 0.52's markup (builtin-plugins/github/dist/app.js):
 *
 * - A pull request's state in its header (`El`, the word from `Sl`) and in
 *   the list (`pl`): bb's Badge with a dot (an empty `span.rounded-full`)
 *   and "draft", "open", "merged" or "closed".
 * - An issue's state in the list (`bl`): the dot and the word in a menu
 *   button that changes the state.
 * - The review decision beside a pull request's state (`Pl`): "approved"
 *   (the other two, "changes requested" and "review required", are exact
 *   keys).
 * - A review's state in Activity and in Reviewers (`ds`): "approved",
 *   "commented", "dismissed" ("requested changes" and "review requested" are
 *   exact keys).
 *
 * The words are context entries with the condition `markup`; a lowercase
 * "open" anywhere else stays English (#212). The search suggestions of the
 * same plugin offer "open", "closed" and "merged" as `is:` and `state:`
 * values the query gets, and people, labels and repositories: they stay as
 * bb wrote them, also against a user's entry (`GITHUB_SUGGESTION_SELECTOR`).
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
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

/** The plugin's root as bb mounts it; `plugin` names another plugin for the negative cases. */
const root = (inner: string, plugin = "github") =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}" class="h-full">${inner}</div>`;

/** The state dot (`Te`, `El`): an empty span, the colour by kind and state (`dl`). */
const dot = (colour = "bg-green-500") => `<span class="size-2 shrink-0 rounded-full ${colour}"></span>`;

/** bb's Badge (`ge`, cva `Xs`) as tailwind-merge joins the plugin's classes. */
const BADGE = {
  state:
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground gap-1.5 font-normal",
  approved:
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent shadow-xs bg-green-600 text-white hover:bg-green-600",
  destructive:
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-destructive text-destructive-foreground shadow-xs",
  secondary:
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground",
  label:
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary font-normal text-muted-foreground",
} as const;

/** A state badge (`El`, `pl`): the dot, then the word as a text node of the badge. */
const stateBadge = (id: string, word: string, colour?: string) =>
  `<div id="${id}" class="${BADGE.state}">${dot(colour)}${word}</div>`;

/** The review decision (`Pl`). */
function decisionBadge(id: string, decision: "approved" | "changes requested" | "review required"): string {
  const classes =
    decision === "approved" ? BADGE.approved : decision === "changes requested" ? BADGE.destructive : BADGE.secondary;
  return `<div id="${id}" class="${classes}">${decision}</div>`;
}

/** A pull request's header line: its state, the review decision, the branches and the counts. */
const prHeader = (state: string, decision: string) =>
  `<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">${state}${decision}` +
  `<span class="font-mono">main ← feat/open</span><span><span class="text-green-600 dark:text-green-400">+12</span> <span class="text-red-600 dark:text-red-400">−3</span> · 2 files</span></div>`;

/** An issue's state in the list (`bl`): a Radix menu trigger with the dot, the word and a chevron. */
const issueState = (id: string, number: number, word: string) =>
  `<button type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed" aria-label="Change issue #${number} state, currently ${word}" aria-busy="false" class="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-7 gap-1.5 px-2 text-xs font-normal">` +
  `${dot(word === "open" ? "bg-green-500" : "bg-purple-500")}<span id="${id}">${word}</span>` +
  `<svg width="12" height="12" viewBox="0 0 24 24" class="shrink-0 opacity-50"><path d="m6 9 6 6 6-6"></path></svg></button>`;

/** The avatar (`ce`). */
const avatar = (login: string, size = "size-5") =>
  `<img src="https://github.com/${login}.png?size=64" alt="${login}" title="${login}" loading="lazy" class="${size} shrink-0 rounded-full bg-muted ">`;

/** A review in Activity: avatar, author, the state (`ds`), "· " and the time. */
const activityReview = (id: string, author: string, state: string) =>
  `<div class="rounded-lg border border-border bg-card p-3"><p class="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">` +
  `${avatar(author)}<span class="font-medium text-foreground">${author}</span>` +
  `<span id="${id}" class="font-medium text-muted-foreground">${state}</span>· 2 days ago</p></div>`;

/** A reviewer in the sidebar: avatar, login, the state (`ds`) at the end. */
const reviewer = (id: string, login: string, state: string) =>
  `<p class="flex items-center gap-2 text-sm text-foreground">${avatar(login)}<span class="min-w-0 truncate">${login}</span>` +
  `<span id="${id}" class="ml-auto shrink-0 text-xs text-muted-foreground">${state}</span></p>`;

/** A search suggestion (`fl`): a state value with its dot (`ml` → `Te`), inserted as `is:<value> `. */
const suggestion = (id: string, value: string, colour = "bg-green-500") =>
  `<button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-popover-foreground">` +
  `${dot(colour)}<span id="${id}" class="min-w-0 truncate font-medium">${value}</span></button>`;

/** A suggestion of a person (`assignee:`, `author:`): the avatar (`ml` → `ce`), the login. */
const personSuggestion = (id: string, login: string) =>
  `<button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-popover-foreground">` +
  `${avatar(login, "size-4").replace("<img ", `<img id="${id}-avatar" `)}<span id="${id}" class="min-w-0 truncate font-medium">${login}</span></button>`;

/** A suggestion without an icon (a qualifier, a label), with bb's hint beside it. */
const plainSuggestion = (id: string, value: string, hint?: string) =>
  `<button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-popover-foreground">` +
  `<span id="${id}" class="min-w-0 truncate font-medium">${value}</span>` +
  (hint === undefined ? "" : `<span id="${id}-hint" class="ml-auto shrink-0 pl-4 text-xs text-muted-foreground">${hint}</span>`) +
  `</button>`;

/** The suggestions list under the filter. */
const suggestions = (inner: string) =>
  `<div class="relative"><input placeholder="Filter — is:open assignee:@me label:bug, or plain text" value="is:">` +
  `<div class="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-border bg-popover py-1 shadow-md">${inner}</div></div>`;

/** An item's labels (`Qt`): secondary badges without a dot. */
const labelBadge = (id: string, name: string) =>
  `<span class="flex shrink-0 items-center gap-1"><div id="${id}" class="${BADGE.label}">${name}</div></span>`;

// ---------------------------------------------------------------------------

function start(locale: DictionaryLocale, markup: string, user?: Readonly<Record<string, string>>): void {
  document.body.innerHTML = `<main>${markup}</main>`;
  translator = new Translator({
    dictionary: dictionaryFor(locale, user),
    templates: patternsFor(locale),
    context: contextFor(locale, user),
    userEntries: user ?? null,
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
}

/** The shipped translation of `word` in the markup `shape`. */
function wordOf(locale: DictionaryLocale, shape: string, word: string): string {
  const entry = CONTEXT[locale].find((item) => item.condition === "markup" && item.value === shape && item.en === word);
  if (entry === undefined) throw new Error(`${locale}: no "${word}" for ${shape}`);
  return entry.text;
}

/** The badge's own text, without the dot. */
const textOf = (id: string) => byId(id).textContent;

const PR_STATES = ["draft", "open", "merged", "closed"] as const;
const ISSUE_STATES = ["open", "closed"] as const;
const REVIEW_STATES = ["approved", "commented", "dismissed"] as const;

describe.each(REGISTRY)("the GitHub plugin's state badges in %s (#221)", (locale) => {
  it("translates a pull request's state in its header and in the list, and the review decision", () => {
    start(
      locale,
      root(
        PR_STATES.map((state) => prHeader(stateBadge(`header-${state}`, state), decisionBadge(`decision-${state}`, "approved"))).join("") +
          prHeader(stateBadge("header-x", "open"), decisionBadge("decision-changes", "changes requested")) +
          prHeader(stateBadge("header-y", "open"), decisionBadge("decision-required", "review required")) +
          PR_STATES.map((state) => stateBadge(`list-${state}`, state, "bg-purple-500")).join(""),
      ),
    );
    for (const state of PR_STATES) {
      const word = wordOf(locale, "github-pr-state", state);
      expect(word).not.toBe(state);
      expect(textOf(`header-${state}`)).toBe(word);
      expect(textOf(`list-${state}`)).toBe(word);
      expect(textOf(`decision-${state}`)).toBe(wordOf(locale, "github-review-decision", "approved"));
    }
    // The other two decisions are exact keys: no badge stays English.
    expect(textOf("decision-changes")).toBe(dictionaryFor(locale)["changes requested"]);
    expect(textOf("decision-required")).toBe(dictionaryFor(locale)["review required"]);
    expect(textOf("decision-changes")).not.toBe("changes requested");
    expect(textOf("decision-required")).not.toBe("review required");
    // The branch names beside them are the user's.
    expect(document.querySelector(".font-mono")!.textContent).toBe("main ← feat/open");
  });

  it("translates an issue's state in the list, its menu button's word only", () => {
    start(locale, root(ISSUE_STATES.map((state, index) => issueState(`issue-${state}`, 12 + index, state)).join("")));
    for (const state of ISSUE_STATES) {
      const word = wordOf(locale, "github-issue-state", state);
      expect(word).not.toBe(state);
      expect(textOf(`issue-${state}`)).toBe(word);
    }
    // bb's busy mark stays.
    byId("issue-open").textContent = "…";
    return settle().then(() => expect(textOf("issue-open")).toBe("…"));
  });

  it("translates a review's state in Activity and in Reviewers", () => {
    start(
      locale,
      root(
        REVIEW_STATES.map((state) => activityReview(`activity-${state}`, "alice", state)).join("") +
          REVIEW_STATES.map((state) => reviewer(`reviewer-${state}`, "bob", state)).join("") +
          activityReview("activity-requested", "carol", "requested changes") +
          reviewer("reviewer-pending", "dave", "review requested"),
      ),
    );
    for (const state of REVIEW_STATES) {
      const word = wordOf(locale, "github-review-state", state);
      expect(word).not.toBe(state);
      expect(textOf(`activity-${state}`)).toBe(word);
      expect(textOf(`reviewer-${state}`)).toBe(word);
    }
    expect(textOf("activity-requested")).toBe(dictionaryFor(locale)["requested changes"]);
    expect(textOf("reviewer-pending")).toBe(dictionaryFor(locale)["review requested"]);
    // The people are the user's.
    expect([...document.querySelectorAll("span.font-medium.text-foreground")].map((span) => span.textContent)).toEqual([
      "alice",
      "alice",
      "alice",
      "carol",
    ]);
    expect([...document.querySelectorAll("span.truncate")].map((span) => span.textContent)).toEqual([
      "bob",
      "bob",
      "bob",
      "dave",
    ]);
  });

  it("keeps the search suggestions' state values as bb wrote them: the query gets them", () => {
    start(
      locale,
      root(
        suggestions(
          suggestion("suggest-open", "open") +
            suggestion("suggest-closed", "closed", "bg-red-500") +
            suggestion("suggest-merged", "merged", "bg-purple-500"),
        ),
      ),
    );
    expect(textOf("suggest-open")).toBe("open");
    expect(textOf("suggest-closed")).toBe("closed");
    expect(textOf("suggest-merged")).toBe("merged");
  });

  it("keeps every value the suggestions offer, a label or a person named like a key included", () => {
    start(
      locale,
      root(
        suggestions(
          plainSuggestion("suggest-is", "is:", "state — open, closed, merged") +
            plainSuggestion("suggest-label", "Settings") +
            plainSuggestion("suggest-done", "Done") +
            suggestion("suggest-me", "@me (alice)"),
        ),
      ) + root(suggestions(plainSuggestion("other-label", "Settings")), "gitlab"),
    );
    for (const [id, value] of [
      ["suggest-is", "is:"],
      ["suggest-label", "Settings"],
      ["suggest-done", "Done"],
      ["suggest-me", "@me (alice)"],
    ] as const) {
      expect(textOf(id), id).toBe(value);
    }
    // The same markup outside the GitHub plugin is a label like any other.
    expect(textOf("other-label")).toBe(dictionaryFor(locale)["Settings"]);
    expect(textOf("other-label")).not.toBe("Settings");
  });

  it("keeps a label the user named like a state, and a badge outside the GitHub plugin", () => {
    start(
      locale,
      root(labelBadge("label-open", "open") + labelBadge("label-approved", "approved") + labelBadge("label-merged", "merged")) +
        root(
          prHeader(stateBadge("other-state", "open"), decisionBadge("other-decision", "approved")) +
            issueState("other-issue", 3, "closed") +
            activityReview("other-activity", "alice", "commented"),
          "gitlab",
        ) +
        `<div>${stateBadge("bare-state", "merged")}</div>`,
    );
    for (const id of ["label-open", "label-approved", "label-merged"]) {
      expect(textOf(id)).toBe(id.slice("label-".length));
    }
    expect(textOf("other-state")).toBe("open");
    expect(textOf("other-decision")).toBe("approved");
    expect(textOf("other-issue")).toBe("closed");
    expect(textOf("other-activity")).toBe("commented");
    expect(textOf("bare-state")).toBe("merged");
  });

  it("translates a badge the plugin renders or changes later, and gives bb's words back on stop", async () => {
    start(locale, root(`<div id="host"></div>`));
    byId("host").innerHTML = prHeader(stateBadge("late-state", "open"), decisionBadge("late-decision", "approved"));
    await settle();
    expect(textOf("late-state")).toBe(wordOf(locale, "github-pr-state", "open"));
    expect(textOf("late-decision")).toBe(wordOf(locale, "github-review-decision", "approved"));

    // React writes the new state into the same text node.
    const word = [...byId("late-state").childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!;
    word.textContent = "merged";
    await settle();
    expect(textOf("late-state")).toBe(wordOf(locale, "github-pr-state", "merged"));

    translator!.stop();
    translator = null;
    expect(textOf("late-state")).toBe("merged");
    expect(textOf("late-decision")).toBe("approved");
  });

  it("keeps a login named like a key in an avatar's hints, the user's entries included", () => {
    for (const user of [undefined, { Settings: "[settings]" }]) {
      start(
        locale,
        root(
          suggestions(personSuggestion("person", "Settings")) +
            activityReview("activity", "Settings", "commented") +
            reviewer("reviewer", "Settings", "approved"),
        ),
        user,
      );
      expect(textOf("person")).toBe("Settings");
      const images = [...document.querySelectorAll("img")];
      expect(images).toHaveLength(3);
      for (const image of images) {
        expect(image.getAttribute("alt")).toBe("Settings");
        expect(image.getAttribute("title")).toBe("Settings");
      }
      translator!.stop();
      translator = null;
    }
  });

  it("applies the user's entry for a word to the badges, never to a suggestion's value", () => {
    start(
      locale,
      root(stateBadge("state", "open") + issueState("issue", 7, "open") + suggestions(suggestion("suggest", "open"))) +
        `<span id="elsewhere">open</span>`,
      { open: "[open]" },
    );
    // A user entry is an exact key: it applies wherever the word stands as a
    // label, like it wins over a shipped exact key (#212); a suggestion's
    // value is what the query gets (#238).
    expect(textOf("state")).toBe("[open]");
    expect(textOf("issue")).toBe("[open]");
    expect(textOf("elsewhere")).toBe("[open]");
    expect(textOf("suggest")).toBe("open");
  });
});
