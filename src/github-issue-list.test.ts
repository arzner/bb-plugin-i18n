// @vitest-environment jsdom
/**
 * The GitHub plugin's filter and its list of issues (#235, #240), in every
 * language of the registry, on bb 0.52's markup
 * (builtin-plugins/github/dist/app.js):
 *
 * - The hints beside the search qualifiers under the filter (`Gs`, rendered
 *   by `fl`): "state — open, closed, merged", "assigned user, or @me",
 *   "opened by", "has label", "in repository", "missing — assignee, label".
 *   Context entries with the condition `markup: github-suggestion-hint`,
 *   so a label or a title of the same words keeps them. The qualifier
 *   beside each and the values a hint lists
 *   (`open`, `@me`, `assignee`, …) are what one types: the suggestion's
 *   value stays as written (`GITHUB_SUGGESTION_SELECTOR`, #238), and every
 *   translation of a hint keeps the values it lists in English.
 * - The `aria-label` of an issue's state button in the list (`bl`):
 *   "Change issue #<n> state, currently open|closed", a template per state
 *   whose state word agrees with the language's word for an issue.
 * - The toasts after a change of an issue's state (`po`): "#<n> closed",
 *   "#<n> reopened", runtime strings, one template each.
 * - The two choices of an issue's state, a dot and "Open" or "Closed": the
 *   menu of the list's state button (`bl`) and the select on an issue's page.
 *   Context entries with the condition `markup: github-issue-state-choice`,
 *   the issue's state words; "Open" elsewhere stays the action.
 * - The list's uppercase column header "Assignee" (#240): a context entry
 *   (`markup: github-list-header`) in the languages whose general word is
 *   wider than the column's 80 px (ru, uk, es, pt-BR); "Assignee"
 *   elsewhere, a label beside a label "Status" too, keeps the general word.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT, PATTERNS, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;
const textOf = (id: string) => byId(id).textContent;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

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

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** The plugin's root as bb mounts it, or a portaled overlay of it; `plugin` names another plugin. */
const root = (inner: string, plugin = "github") =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}" class="h-full">${inner}</div>`;

/** The state dot (`Te`). */
const dot = (colour = "bg-green-500") => `<span class="size-2 shrink-0 rounded-full ${colour}"></span>`;

/** The qualifiers and their hints (`Gs`), as bb 0.52 lists them. */
const QUALIFIERS = [
  ["is:", "state — open, closed, merged"],
  ["assignee:", "assigned user, or @me"],
  ["author:", "opened by"],
  ["label:", "has label"],
  ["repo:", "in repository"],
  ["no:", "missing — assignee, label"],
] as const;

const HINTS = QUALIFIERS.map(([, hint]) => hint);

/** The values each hint lists: what one types after its qualifier. */
const TYPED: Readonly<Record<string, readonly string[]>> = {
  "state — open, closed, merged": ["open", "closed", "merged"],
  "assigned user, or @me": ["@me"],
  "missing — assignee, label": ["assignee", "label"],
};

/** A suggestion without an icon (`fl`): the value, then bb's hint pushed right. */
const qualifier = (id: string, value: string, hint: string) =>
  `<button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-popover-foreground">` +
  `<span id="${id}" class="min-w-0 truncate font-medium">${value}</span>` +
  `<span id="${id}-hint" class="ml-auto shrink-0 pl-4 text-xs text-muted-foreground">${hint}</span></button>`;

/** A state suggestion after `is:` (`ml` → `Te`), no hint. */
const stateSuggestion = (id: string, value: string) =>
  `<button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-popover-foreground">` +
  `${dot()}<span id="${id}" class="min-w-0 truncate font-medium">${value}</span></button>`;

/** The filter and its suggestions. */
const filter = (inner: string) =>
  `<div class="relative"><input placeholder="Filter — is:open assignee:@me label:bug, or plain text" value="">` +
  `<div class="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-border bg-popover py-1 shadow-md">${inner}</div></div>`;

const qualifierList = () =>
  filter(QUALIFIERS.map(([value, hint], index) => qualifier(`q${index}`, value, hint)).join(""));

/** An issue's state button in the list (`bl`): a Radix menu trigger with the dot, the word and a chevron. */
const stateButton = (id: string, number: number, state: "open" | "closed") =>
  `<button id="${id}" type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed" aria-label="Change issue #${number} state, currently ${state}" aria-busy="false" class="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-7 gap-1.5 px-2 text-xs font-normal">` +
  `${dot(state === "open" ? "bg-green-500" : "bg-purple-500")}<span id="${id}-word">${state}</span>` +
  `<svg width="12" height="12" viewBox="0 0 24 24" class="shrink-0 opacity-50"><path d="m6 9 6 6 6-6"></path></svg></button>`;

/** The menu of the state button (`$e` > `ee`), Radix's items, portaled with the plugin's mark. */
const stateMenu = (ids: { open: string; closed: string }) =>
  `<div data-radix-popper-content-wrapper=""><div role="menu" aria-orientation="vertical" data-state="open" class="z-50 min-w-28 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md">` +
  `<div id="${ids.open}" role="menuitem" tabindex="-1" data-orientation="vertical" data-radix-collection-item="" class="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-[0.3125rem] text-xs outline-none">${dot()}Open</div>` +
  `<div id="${ids.closed}" role="menuitem" tabindex="-1" data-orientation="vertical" data-radix-collection-item="" class="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-[0.3125rem] text-xs outline-none">${dot("bg-purple-500")}Closed</div>` +
  `</div></div>`;

/** The same menu in the compact layout's drawer: buttons with the item's role. */
const compactStateMenu = (ids: { open: string; closed: string }) =>
  `<div role="dialog"><div class="flex flex-col gap-0.5 overflow-y-auto p-2">` +
  `<button id="${ids.open}" type="button" role="menuitem" class="relative flex w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-[0.3125rem] text-left text-xs outline-none">${dot()}Open</button>` +
  `<button id="${ids.closed}" type="button" role="menuitem" class="relative flex w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-[0.3125rem] text-left text-xs outline-none">${dot("bg-purple-500")}Closed</button>` +
  `</div></div>`;

/** The state's span of the select on an issue's page: the dot and the word after a space. */
const choice = (id: string, word: "Open" | "Closed") =>
  `<span id="${id}" class="flex items-center gap-2">${dot(word === "Open" ? "bg-green-500" : "bg-purple-500")} ${word}</span>`;

/** The select on an issue's page under "Status": its trigger shows the chosen state, its list both. */
const stateSelect = () =>
  `<aside class="flex w-full shrink-0 flex-col gap-5"><div class="flex flex-col gap-2">` +
  `<h3 class="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Status</h3>` +
  `<button type="button" role="combobox" aria-expanded="true" class="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border px-3 py-2 h-8 w-full text-sm">` +
  `<span style="pointer-events: none;">${choice("trigger", "Open")}</span><svg data-icon="ChevronDown"></svg></button></div>` +
  `<div class="flex flex-col gap-1"><h3 class="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Assignees</h3></div></aside>` +
  `<div role="listbox"><div role="option" aria-selected="true" data-state="checked" class="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none">` +
  `<span class="absolute right-2 flex size-3.5 items-center justify-center"></span><span>${choice("option-open", "Open")}</span></div>` +
  `<div role="option" aria-selected="false" data-state="unchecked" class="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none">` +
  `<span class="absolute right-2 flex size-3.5 items-center justify-center"></span><span>${choice("option-closed", "Closed")}</span></div></div>`;

/** The list's header (`hl`'s first row): uppercase column titles, each in a span of its column's width. */
const columnHeader = () =>
  `<div class="@container overflow-hidden rounded-lg border border-border bg-card">` +
  `<div class="hidden items-center gap-3 border-b border-border bg-muted/50 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground @[48rem]:flex">` +
  `<span id="col-id" class="shrink-0 @[48rem]:w-12">ID</span><span id="col-title" class="min-w-0 flex-1">Title</span>` +
  `<span id="col-assignee" class="shrink-0 @[48rem]:w-20">Assignee</span><span id="col-status" class="shrink-0 @[48rem]:w-24">Status</span>` +
  `<span id="col-updated" class="hidden w-14 shrink-0 text-right @[48rem]:block">Updated</span>` +
  `<span class="ml-auto flex shrink-0 items-center justify-end gap-1 @[48rem]:ml-0 @[48rem]:w-24"></span></div></div>`;

/** A toast of sonner's list as the plugin's `toast.success` shows it. */
const toast = (id: string, title: string) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster="">` +
  `<li data-sonner-toast="" data-type="success"><div data-icon=""><svg></svg></div>` +
  `<div data-content=""><div id="${id}" data-title="">${title}</div></div></li></ol></section>`;

/** An item's labels in the list (`Qt`): bb's Badges without a dot, side by side. */
const labels = (...names: readonly [string, string][]) =>
  `<span class="flex shrink-0 items-center gap-1">` +
  names
    .map(
      ([id, name]) =>
        `<div id="${id}" class="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary font-normal text-muted-foreground">${name}</div>`,
    )
    .join("") +
  `</span>`;

/** An item's title in the list (`hl`'s row). */
const title = (id: string, text: string) =>
  `<span id="${id}" class="min-w-0 flex-1 line-clamp-3 text-sm font-medium leading-snug text-foreground @[48rem]:line-clamp-1 @[48rem]:leading-normal">${text}</span>`;

// ---------------------------------------------------------------------------

/** The shipped translation of `word` in the markup `shape`. */
function wordOf(locale: DictionaryLocale, shape: string, word: string): string {
  const entry = CONTEXT[locale].find((item) => item.condition === "markup" && item.value === shape && item.en === word);
  if (entry === undefined) throw new Error(`${locale}: no "${word}" for ${shape}`);
  return entry.text;
}

/** The shipped translation of a template's English, its number filled in. */
function templateOf(locale: DictionaryLocale, en: string, n: number): string {
  const entry = PATTERNS[locale].find((item) => item.en === en);
  if (entry === undefined) throw new Error(`${locale}: no template "${en}"`);
  expect(entry.text, `${locale}: "${en}" has one form`).not.toContain("|");
  return entry.text.replace("{n}", String(n));
}

/** A word without the dot of its abbreviation („geschl.“ → „geschl“). */
const stem = (word: string) => word.replace(/\.$/, "");

/** Whether `text` holds `word` as a word of its own, not inside a longer one. */
const holdsWord = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}_@:])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}_])`, "u").test(text);

/** The languages whose general "Assignee" is wider than the column (#240). */
const SHORT_HEADER: readonly DictionaryLocale[] = ["ru", "uk", "es", "pt-BR"];

describe.each(REGISTRY)("the GitHub plugin's filter and issue list in %s (#235, #240)", (locale) => {
  it("translates the qualifiers' hints, the qualifiers stay as typed", () => {
    start(locale, root(qualifierList()));
    QUALIFIERS.forEach(([value, hint], index) => {
      expect(textOf(`q${index}`), value).toBe(value);
      const shipped = wordOf(locale, "github-suggestion-hint", hint);
      expect(shipped).not.toBe(hint);
      expect(textOf(`q${index}-hint`), hint).toBe(shipped);
    });
  });

  it("keeps the values a hint lists as one types them", () => {
    for (const [hint, values] of Object.entries(TYPED)) {
      const shipped = wordOf(locale, "github-suggestion-hint", hint);
      for (const value of values) {
        expect(holdsWord(shipped, value), `${hint} → ${shipped}: ${value}`).toBe(true);
      }
    }
  });

  it("translates a hint's words beside a suggestion only, never a label or a title of the same words", () => {
    const dictionary = dictionaryFor(locale);
    start(
      locale,
      root(
        labels(["label-by", "opened by"], ["label-repo", "in repository"], ["label-state", "state — open, closed, merged"]) +
          title("title-by", "opened by") +
          title("title-missing", "missing — assignee, label"),
      ) + `<p><span id="elsewhere">has label</span></p>`,
    );
    for (const hint of HINTS) expect(dictionary[hint], hint).toBeUndefined();
    expect(textOf("label-by")).toBe("opened by");
    expect(textOf("label-repo")).toBe("in repository");
    expect(textOf("label-state")).toBe("state — open, closed, merged");
    expect(textOf("title-by")).toBe("opened by");
    expect(textOf("title-missing")).toBe("missing — assignee, label");
    expect(textOf("elsewhere")).toBe("has label");
  });

  it("keeps the suggestions' values and the hints' typed words against the user's entries for them", () => {
    const user = { open: "[open]", closed: "[closed]", merged: "[merged]", "@me": "[me]", assignee: "[assignee]", label: "[label]", "is:": "[is]" };
    start(
      locale,
      root(qualifierList() + filter(stateSuggestion("s-open", "open") + stateSuggestion("s-closed", "closed") + stateSuggestion("s-merged", "merged"))),
      user,
    );
    for (const value of ["open", "closed", "merged"]) expect(textOf(`s-${value}`)).toBe(value);
    expect(textOf("q0")).toBe("is:");
    QUALIFIERS.forEach(([, hint], index) => {
      // A hint is an entry of its own: the user's word for one of its
      // values does not reach into it.
      expect(textOf(`q${index}-hint`), hint).toBe(wordOf(locale, "github-suggestion-hint", hint));
      expect(textOf(`q${index}-hint`)).not.toContain("[");
    });
  });

  it("gives a hint the user's entry for the whole hint", () => {
    start(locale, root(qualifierList()), { "opened by": "[opened by]" });
    expect(textOf("q2-hint")).toBe("[opened by]");
    expect(textOf("q2")).toBe("author:");
  });

  it("translates the state button's aria-label with the issue's number and state, and its change", async () => {
    start(locale, root(stateButton("a", 7, "open") + stateButton("b", 1234, "closed")));
    const open = templateOf(locale, "Change issue #{n} state, currently open", 7);
    const closed = templateOf(locale, "Change issue #{n} state, currently closed", 1234);
    expect(open).not.toBe("Change issue #7 state, currently open");
    expect(byId("a").getAttribute("aria-label")).toBe(open);
    expect(byId("b").getAttribute("aria-label")).toBe(closed);
    // The state word agrees with the issue, as on the button itself (whose
    // word may be the hint's abbreviated: German „geschl.“, #254).
    expect(open).toContain(stem(wordOf(locale, "github-issue-state", "open")));
    expect(closed).toContain(stem(wordOf(locale, "github-issue-state", "closed")));
    expect(textOf("a-word")).toBe(wordOf(locale, "github-issue-state", "open"));

    // React writes the new state after a change.
    byId("a").setAttribute("aria-label", "Change issue #7 state, currently closed");
    await settle();
    expect(byId("a").getAttribute("aria-label")).toBe(templateOf(locale, "Change issue #{n} state, currently closed", 7));

    translator!.stop();
    translator = null;
    expect(byId("a").getAttribute("aria-label")).toBe("Change issue #7 state, currently closed");
    expect(byId("b").getAttribute("aria-label")).toBe("Change issue #1234 state, currently closed");
  });

  it("translates the toasts after an issue's state changed", async () => {
    start(locale, `<div id="host"></div>`);
    byId("host").innerHTML = toast("closed", "#12 closed") + toast("reopened", "#3456 reopened");
    await settle();
    expect(textOf("closed")).toBe(templateOf(locale, "#{n} closed", 12));
    expect(textOf("reopened")).toBe(templateOf(locale, "#{n} reopened", 3456));
    expect(textOf("closed")).not.toBe("#12 closed");
    // Not a count: one form, whatever the number.
    byId("host").innerHTML = toast("one", "#1 closed") + toast("few", "#3 reopened");
    await settle();
    expect(textOf("one")).toBe(templateOf(locale, "#{n} closed", 1));
    expect(textOf("few")).toBe(templateOf(locale, "#{n} reopened", 3));
  });

  it("translates the choices of an issue's state as its state words, in the menu and in the select", () => {
    start(
      locale,
      root(stateButton("button", 5, "open")) +
        root(stateMenu({ open: "menu-open", closed: "menu-closed" })) +
        root(compactStateMenu({ open: "drawer-open", closed: "drawer-closed" })) +
        root(stateSelect()),
    );
    const open = wordOf(locale, "github-issue-state-choice", "Open");
    const closed = wordOf(locale, "github-issue-state-choice", "Closed");
    for (const id of ["menu-open", "drawer-open"]) expect(textOf(id), id).toBe(open);
    for (const id of ["menu-closed", "drawer-closed"]) expect(textOf(id), id).toBe(closed);
    // The select's span: the dot, a space, the word.
    expect(textOf("trigger")).toBe(` ${open}`);
    expect(textOf("option-open")).toBe(` ${open}`);
    expect(textOf("option-closed")).toBe(` ${closed}`);
    // They read as the button's state, capitalized: the same word as the
    // issue's state in the list (written out where the button abbreviates
    // it, #254), never the action "Open".
    expect(open.toLocaleLowerCase(locale)).toBe(wordOf(locale, "github-issue-state", "open").toLocaleLowerCase(locale));
    expect(closed.toLocaleLowerCase(locale).startsWith(stem(wordOf(locale, "github-issue-state", "closed")).toLocaleLowerCase(locale))).toBe(true);
    expect(closed.toLocaleLowerCase(locale).length).toBeGreaterThanOrEqual(stem(wordOf(locale, "github-issue-state", "closed")).length);
  });

  it("leaves \"Open\" and \"Closed\" elsewhere to their general entries", () => {
    const dictionary = dictionaryFor(locale);
    start(
      locale,
      root(
        `<div role="menu"><div id="plain" role="menuitem" class="relative flex items-center gap-2">Open</div></div>` +
          `<button id="button" type="button">Open</button><span id="badge" class="flex items-center gap-2">Closed</span>`,
      ) + root(stateMenu({ open: "other-open", closed: "other-closed" }), "gitlab"),
    );
    expect(textOf("plain")).toBe(dictionary.Open);
    expect(textOf("button")).toBe(dictionary.Open);
    expect(textOf("badge")).toBe(dictionary.Closed);
    expect(textOf("other-open")).toBe(dictionary.Open);
    expect(textOf("other-closed")).toBe(dictionary.Closed);
  });

  it("applies the user's entry for \"Open\" to the choices too", () => {
    start(locale, root(stateMenu({ open: "menu-open", closed: "menu-closed" })), { Open: "[Open]" });
    expect(textOf("menu-open")).toBe("[Open]");
    expect(textOf("menu-closed")).toBe(wordOf(locale, "github-issue-state-choice", "Closed"));
  });

  it("gives the list's column \"Assignee\" a word that fits, and keeps the general word elsewhere", () => {
    const dictionary = dictionaryFor(locale);
    start(
      locale,
      root(
        columnHeader() +
          stateSelect() +
          labels(["label-assignee", "Assignee"], ["label-status", "Status"]) +
          `<div class="flex items-center gap-3"><span id="pair-assignee">Assignee</span><span>Status</span></div>`,
      ) + `<p><span id="elsewhere">Assignee</span></p>`,
    );
    const header = CONTEXT[locale].find((entry) => entry.en === "Assignee");
    if (SHORT_HEADER.includes(locale)) {
      expect(header).toMatchObject({ condition: "markup", value: "github-list-header" });
      expect(header!.text).not.toBe(dictionary.Assignee);
      expect(header!.text.length).toBeLessThan(dictionary.Assignee!.length);
      expect(textOf("col-assignee")).toBe(header!.text);
    } else {
      expect(header).toBeUndefined();
      expect(textOf("col-assignee")).toBe(dictionary.Assignee);
    }
    expect(textOf("col-assignee")).not.toBe("Assignee");
    expect(textOf("elsewhere")).toBe(dictionary.Assignee);
    // "Assignee" beside "Status" outside the header row is not the column;
    // a label "Assignee" is a label someone gave, kept as written (#257).
    expect(textOf("pair-assignee")).toBe(dictionary.Assignee);
    expect(textOf("label-assignee")).toBe("Assignee");
    // The other columns and the issue page's headings keep their words.
    expect(textOf("col-status")).toBe(dictionary.Status ?? "Status");
    expect(textOf("col-updated")).toBe(dictionary.Updated ?? "Updated");
    expect(document.querySelectorAll("h3")[1]!.textContent).toBe(dictionary.Assignees);
  });

  it("gives the column the user's entry for \"Assignee\"", () => {
    start(locale, root(columnHeader()), { Assignee: "[Assignee]" });
    expect(textOf("col-assignee")).toBe("[Assignee]");
  });
});
