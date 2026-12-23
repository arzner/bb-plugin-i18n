// @vitest-environment jsdom
/**
 * #404, on bb 0.52.0's markup in every language: GitHub PR Status's labels
 * that join a pull request's number, title or branches with bb's words of
 * its state by ", " or line breaks, read piece by piece on the plugin's
 * elements bb writes them on (pull-request-labels.ts): the status icon's
 * `aria-label` (`Gs`), the badge's and the info row's link (`Ss`, `Ds`),
 * the icon in the badge (`xo`), the rows' `title` (`Ce`), the one pull
 * request's card row (`Is`), the tooltip's states (`Gs`). The number, the
 * title, the branches and the worktree stay as written; a label with a
 * piece that is none of bb's stays English whole; "Open" there is the
 * state, not the action.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain, formatExplanation } from "./explain.js";
import { joinListItems } from "./patterns.js";
import { LAYOUT_CSS, LAYOUT_STYLE_ATTRIBUTE, PULL_REQUEST_INFO_LINK_SELECTOR, PULL_REQUEST_INFO_ROW_SELECTOR } from "./layout-style.js";
import {
  PULL_REQUEST_PLACE_ENTRIES,
  PULL_REQUEST_PLUGIN,
  PULL_REQUEST_WORDS,
  readCardTitle,
  readPullRequestStates,
} from "./pull-request-labels.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "&#10;");

const byId = (id: string) => document.getElementById(id)!;

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** The plugin's root, as bb wraps a slot (`div.contents`) or portals a tooltip or a menu (`Z()`). */
const root = (inner: string, portaled = false) =>
  portaled
    ? `<div data-radix-popper-content-wrapper=""><div data-side="top" data-bb-portaled-overlay="" data-bb-plugin-root="" data-bb-plugin="${PULL_REQUEST_PLUGIN}" class="z-50 max-w-72">${inner}</div></div>`
    : `<div data-bb-plugin-root="" data-bb-plugin="${PULL_REQUEST_PLUGIN}" class="contents">${inner}</div>`;

/** The status icon in a thread's row (`Gs`), its state as bb names it in `data-pull-request-badge`. */
const badge = (id: string, label: string, state = /, (open|draft|merged|closed)\b/.exec(label)?.[1] ?? "open") =>
  `<span role="img" id="${id}" aria-label="${escape(label)}" data-pull-request-badge="${state}" class="flex shrink-0 items-center gap-1 text-xs leading-3.5 tabular-nums">` +
  `<span class="text-success-foreground">#<!-- -->12</span></span>`;

/** Its tooltip (`Gs`, portaled): the title, then the states and the checks' counts, two texts. */
const tooltip = (id: string, states: string, checks: string | null) =>
  root(
    `<div class="truncate">#<!-- -->12<!-- --> <!-- -->Fix login</div>` +
      `<div id="${id}" class="text-primary-foreground/75">${escape(states)}${checks === null ? "" : `<!-- -->${escape(checks)}`}</div>`,
    true,
  );

/** The badge's link in the composer (`Ss`), with its icon (`xo`) first. */
const link = (id: string, label: string, icon: string) =>
  `<a id="${id}" href="https://github.com/acme/app/pull/12" target="_blank" rel="noopener noreferrer" aria-label="${escape(label)}" class="flex items-center gap-1.5 text-xs text-muted-foreground no-underline">` +
  `<span id="${id}-icon" title="${escape(icon)}" class="flex h-5 shrink-0 cursor-pointer items-center gap-1 min-w-9"><svg data-icon="GitPullRequestArrow" aria-hidden="true"></svg></span>` +
  `<span class="min-w-0 truncate">PR #<!-- -->12</span></a>`;

/** The thread's info row (`Ds` in the SDK's `DetailRow`): the link, bb's icon first, the number, the state's pill. */
const infoRow = (id: string, label: string, state: string) =>
  `<div class="flex min-w-0 gap-3 items-center py-0.5"><dt class="text-muted-foreground">Pull request</dt><dd class="min-w-0 flex-1">` +
  `<span id="${id}-row" class="flex h-5 max-w-full min-w-0 items-center gap-2"><a id="${id}" href="https://github.com/acme/app/pull/12" aria-label="${escape(label)}" class="flex min-w-0 items-center gap-2 overflow-hidden text-xs text-foreground">` +
  `<svg data-icon="GithubFavicon" data-icon-root="" aria-hidden="true" class="size-4 shrink-0"></svg><span class="shrink-0 text-muted-foreground">#<!-- -->12</span>` +
  `<span class="inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-1.5 text-muted-foreground"><svg data-icon="GitPullRequestArrow"></svg><span id="${id}-pill">${escape(state)}</span></span></a></span></dd></div>`;

/** A row of a thread's card (the SDK's `ThreadContextCardRow`: `Is`, `Ls`). */
const cardRow = (id: string, title: string) =>
  `<div data-thread-context-card-row-frame="" class="flex h-6.5 w-full min-w-0 items-center rounded-md">` +
  `<button type="button" id="${id}" data-thread-context-card-row="" title="${escape(title)}" class="flex h-full min-w-0 flex-1 items-center gap-2 px-2 text-left text-xs">` +
  `<span class="min-w-0 flex-1 truncate">PR #<!-- -->12</span></button></div>`;

/** A pull request's item in a thread's menu (`Ns`) and its link in the info section (`qs`). */
const menuItem = (id: string, title: string) => root(`<div role="menuitem" id="${id}" tabindex="-1" title="${escape(title)}" class="flex w-80 max-w-full items-center gap-2 text-xs">#12</div>`, true);
const sectionLink = (id: string, title: string) =>
  `<li class="list-none"><a id="${id}" href="https://github.com/acme/app/pull/12" target="_blank" rel="noopener noreferrer" title="${escape(title)}" class="flex min-w-0 items-center gap-2 rounded py-1 text-xs text-foreground no-underline">#12</a></li>`;

describe("the pieces of GitHub PR Status's joined labels (#404)", () => {
  it("reads bb's combinations one way, each piece of bb's", () => {
    expect(readPullRequestStates("Open, Conflicts with main, auto-merge on", false)).toEqual([
      { word: "Open" },
      { shape: "Conflicts with {name}", place: "pull-request-status", english: "Conflicts with main", name: "main" },
      { word: "auto-merge on" },
    ]);
    expect(readPullRequestStates("open, behind release/1.2, checks failing", true)).toEqual([
      { word: "open" },
      { shape: "behind {name}", place: "pull-request-label", english: "behind release/1.2", name: "release/1.2" },
      { word: "checks failing" },
    ]);
    expect(readPullRequestStates("open, checks failing", true)).toEqual([{ word: "open" }, { word: "checks failing" }]);
    expect(readPullRequestStates("Merged", false)).toEqual([{ word: "Merged" }]);
    for (const value of ["Open, Checks exploded", "Opened, Checks failing", "Open, Conflicts with two words", "Open, auto-merge on, Checks failing", "open, Checks failing", "Open, Checks failing, Checks running, auto-merge on"]) {
      expect(readPullRequestStates(value, false), value).toBeNull();
    }
    expect(readPullRequestStates("Open, checks failing", true)).toBeNull();
  });

  it("reads a card's title only where one bracket splits it from bb's states", () => {
    expect(readCardTitle("Fix login (Open, Checks failing)")).toEqual({ title: "Fix login", states: "Open, Checks failing" });
    expect(readCardTitle("Fix (Draft) (Open, Checks passing)")).toEqual({ title: "Fix (Draft)", states: "Open, Checks passing" });
    expect(readCardTitle("Fix (Open, Behind feat(x))")).toEqual({ title: "Fix", states: "Open, Behind feat(x)" });
    expect(readCardTitle("Fix (Merged)")).toEqual({ title: "Fix", states: "Merged" });
    expect(readCardTitle("Fix (later)")).toBeNull();
    // A branch holds no space, so only the last bracket that reads splits it.
    expect(readCardTitle("Fix (Open, Behind x (Merged)")).toEqual({ title: "Fix (Open, Behind x", states: "Merged" });
    // "(Merged" is a branch's name too: two splits read, no one way.
    expect(readCardTitle("Fix (Open, Behind (Merged)")).toBeNull();
  });
});

describe.each(REGISTRY)("GitHub PR Status's joined labels in %s (#404)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const context = contextFor(locale);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      nameHints: hints,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** One of bb's words of the plugin, as it reads there: its context entry of the plugin, else its exact entry. */
  function word(english: string): string {
    const output = context?.entriesFor(english).find((entry) => entry.condition === "plugin" && entry.value === PULL_REQUEST_PLUGIN)?.text ?? dictionary[english];
    expect(output, english).toBeDefined();
    return output!;
  }
  /** An attention label around a branch, by its place's entry. */
  function branch(place: "pull-request-status" | "pull-request-label", english: string, name: string): string {
    const output = hints.translate(place, english, name);
    expect(output, english).not.toBeNull();
    expect(output, english).toContain(name);
    return output!;
  }
  /** A label of a head of the place, around the number, its states given. */
  function head(english: string, number: string, states: string): string {
    const output = hints.translate("pull-request-label", english, number, number, () => states);
    expect(output, english).not.toBeNull();
    expect(output, english).toContain(number);
    return output!;
  }
  /** `O` in the language's words: pieces given as bb's words or [english, name] of a branch's. */
  const states = (...pieces: readonly (string | readonly [string, string])[]) =>
    joinListItems(pieces.map((piece) => (typeof piece === "string" ? word(piece) : branch("pull-request-status", piece[0], piece[1]))));
  const badgeStates = (...pieces: readonly (string | readonly [string, string])[]) =>
    joinListItems(pieces.map((piece) => (typeof piece === "string" ? word(piece) : branch("pull-request-label", piece[0], piece[1]))));

  it("translates every word and head the joined labels hold", () => {
    for (const english of PULL_REQUEST_WORDS) {
      expect(word(english), english).not.toBe(english);
    }
    const given = new Set(hints.entries().filter((entry) => entry.place === "pull-request-label").map((entry) => entry.en));
    for (const english of PULL_REQUEST_PLACE_ENTRIES) expect(given.has(english), english).toBe(true);
  });

  it("names a state as the GitHub plugin's badge names it, \"Open\" with a capital where the language has one", () => {
    // The GitHub plugin's state badge (`markup: github-pr-state`) is the state, not the action.
    const badgeWord = (english: string) => context?.entriesFor(english).find((entry) => entry.condition === "markup" && entry.value === "github-pr-state")?.text;
    for (const state of ["open", "draft", "merged", "closed"]) {
      const expected = badgeWord(state);
      expect(expected, state).toBeDefined();
      expect(word(state), state).toBe(expected);
    }
    const open = badgeWord("open")!;
    expect(word("Open")).toBe(open.charAt(0).toUpperCase() + open.slice(1));
    if (locale === "ru") expect(word("Open")).toBe("Открыт");
  });

  it("keeps the action \"Open on GitHub\" of the plugin's menu the action", () => {
    expect(dictionary["Open on GitHub"]).toBeDefined();
    start(root(`<div role="menuitem" id="github"><svg data-icon="ExternalLink"></svg>Open on GitHub</div>`, true));
    expect(byId("github").textContent).toBe(dictionary["Open on GitHub"]);
  });

  it("reads the status icon's screen-reader label: the number and the branch as written, bb's pieces translated", () => {
    const cases: readonly (readonly [string, string])[] = [
      ["Pull request #12, open, checks failing", badgeStates("open", "checks failing")],
      ["Pull request #12, open, conflicts with main, checks running", badgeStates("open", ["conflicts with main", "main"], "checks running")],
      ["Pull request #12, open, behind release/1.2, checks passing", badgeStates("open", ["behind release/1.2", "release/1.2"], "checks passing")],
      ["Pull request #12, open, changes requested, checks passing", badgeStates("open", "changes requested", "checks passing")],
      ["Pull request #12, open, blocked by rules", badgeStates("open", "blocked by rules")],
      ["Pull request #12, draft, checks passing", badgeStates("draft", "checks passing")],
      ["Pull request #12, merged", badgeStates("merged")],
      ["Pull request #12, closed", badgeStates("closed")],
    ];
    start(root(cases.map(([english], index) => badge(`badge-${index}`, english)).join("")));
    cases.forEach(([english, translated], index) => {
      const shown = byId(`badge-${index}`).getAttribute("aria-label");
      expect(shown, english).toBe(head(english, "12", translated));
      expect(shown, english).toContain("12");
      expect(shown, english).not.toBe(english);
    });
    expect(byId("badge-1").getAttribute("aria-label")).toContain("main");
    expect(byId("badge-2").getAttribute("aria-label")).toContain("release/1.2");
  });

  it("reads the badge's link and its icon, and the info row's link and its state's pill", () => {
    start(
      root(
        link("ss", "Pull request 12: Open, Conflicts with main, auto-merge on", "Open, Conflicts with main, auto-merge on") +
          link("draft", "Pull request 12: Draft, Checks failing", "Draft, Checks failing") +
          infoRow("ds", "Pull request 12: Open, Review required", "Open") +
          infoRow("merged", "Pull request 12: Merged", "Merged"),
      ),
    );
    const open = states("Open", ["Conflicts with main", "main"], "auto-merge on");
    expect(byId("ss").getAttribute("aria-label")).toBe(head("Pull request 12: Open, Conflicts with main, auto-merge on", "12", open));
    expect(byId("ss-icon").getAttribute("title")).toBe(open);
    expect(byId("ss-icon").getAttribute("title")).toContain("main");
    expect(byId("draft").getAttribute("aria-label")).toBe(head("Pull request 12: Draft, Checks failing", "12", states("Draft", "Checks failing")));
    expect(byId("draft-icon").getAttribute("title")).toBe(states("Draft", "Checks failing"));
    expect(byId("ds").getAttribute("aria-label")).toBe(head("Pull request 12: Open, Review required", "12", states("Open", "Review required")));
    expect(byId("merged").getAttribute("aria-label")).toBe(head("Pull request 12: Merged", "12", states("Merged")));
    // The pill shows the state alone: the state, not the action.
    expect(byId("ds-pill").textContent).toBe(word("Open"));
    expect(byId("merged-pill").textContent).toBe(word("Merged"));
    // The info row and its link wrap where a longer state leaves no room (layout-style.ts).
    expect(byId("ds-row").matches(PULL_REQUEST_INFO_ROW_SELECTOR)).toBe(true);
    expect(byId("ds").matches(PULL_REQUEST_INFO_LINK_SELECTOR)).toBe(true);
    expect(byId("ss").matches(PULL_REQUEST_INFO_LINK_SELECTOR)).toBe(false);
    expect(LAYOUT_CSS).toContain(`${PULL_REQUEST_INFO_ROW_SELECTOR}, ${PULL_REQUEST_INFO_LINK_SELECTOR} { height: auto; flex-wrap: wrap;`);
    expect(document.querySelector(`style[${LAYOUT_STYLE_ATTRIBUTE}]`)?.textContent).toBe(LAYOUT_CSS);
  });

  it("reads the tooltip's states before the checks' counts, a lone state as the state", () => {
    start(
      tooltip("both", "Open, Checks failing", " \u00b7 3 passed, 1 failed") +
        tooltip("alone", "Open, Behind main", null) +
        tooltip("lone", "Open", " \u00b7 3 passed") +
        tooltip("merged", "Merged", null),
    );
    const both = byId("both");
    expect(both.firstChild!.textContent).toBe(states("Open", "Checks failing"));
    expect(both.textContent!.endsWith(translateValue(dictionary, " \u00b7 3 passed, 1 failed", templates)!.trimStart())).toBe(true);
    expect(byId("alone").textContent).toBe(states("Open", ["Behind main", "main"]));
    // bb writes a lone "Open" for no open pull request (`z` is never null then); kept safe all the same.
    expect(byId("lone").firstChild!.textContent).toBe(word("Open"));
    expect(byId("merged").textContent).toBe(word("Merged"));
  });

  it("reads a row's tooltip line by line: the title and the branches as written, the worktree's tag too", () => {
    const rows: readonly (readonly [string, string])[] = [
      ["#12 Fix login, logout\nfeat/login \u2192 main\nWorktree swift-otter\nOpen, Checks failing", states("Open", "Checks failing")],
      ["#13 Open, Checks failing\nfix/a \u2192 main\nDraft, Checks passing", states("Draft", "Checks passing")],
      ["#14 Pull request 5: Open\nfix/b \u2192 release/1.2\nWorktree Settings\nOpen, Behind release/1.2, auto-merge on", states("Open", ["Behind release/1.2", "release/1.2"], "auto-merge on")],
      ["#15 Done\nfix/c \u2192 main\nMerged", states("Merged")],
    ];
    start(
      menuItem("menu-0", rows[0]![0]) +
        root(cardRow("card-1", rows[1]![0]) + sectionLink("link-2", rows[2]![0]) + sectionLink("link-3", rows[3]![0])),
    );
    const ids = ["menu-0", "card-1", "link-2", "link-3"];
    rows.forEach(([english, translatedStates], index) => {
      const lines = english.split("\n");
      const shown = byId(ids[index]!).getAttribute("title")!.split("\n");
      expect(shown.length, english).toBe(lines.length);
      // The title and the branches as written, never split at ", ".
      expect(shown[0], english).toBe(lines[0]);
      expect(shown[1], english).toBe(lines[1]);
      if (lines.length === 4) {
        const tag = lines[2]!.slice("Worktree ".length);
        expect(shown[2], english).toBe(hints.translate("pull-request-label", lines[2]!, tag));
        expect(shown[2], english).toContain(tag);
      }
      expect(shown[shown.length - 1], english).toBe(translatedStates);
    });
  });

  it("reads the one pull request's card row: the title as written, bb's states in its brackets", () => {
    const cards: readonly (readonly [string, string, string | null])[] = [
      ["Open, Checks failing (Open, Checks failing)", "Open, Checks failing", states("Open", "Checks failing")],
      ["Fix (Draft) (Draft, Checks passing)", "Fix (Draft)", states("Draft", "Checks passing")],
      ["Project: SDK (Open, Conflicts with feat(x))", "Project: SDK", states("Open", ["Conflicts with feat(x)", "feat(x)"])],
      ["Fix login (Merged)", "Fix login", states("Merged")],
      // An unclosed bracket of the title's: the states are only the last.
      ["Fix (Open, Behind x (Merged)", "Fix (Open, Behind x", states("Merged")],
      // "(Merged" may be the base branch: two ways, as written.
      ["Fix (Open, Behind (Merged)", "", null],
      // A piece that is none of bb's: as written.
      ["Fix (Open, Checks exploded)", "", null],
    ];
    start(root(cards.map(([english], index) => cardRow(`card-${index}`, english)).join("")));
    cards.forEach(([english, title, translated], index) => {
      const shown = byId(`card-${index}`).getAttribute("title");
      expect(shown, english).toBe(translated === null ? english : `${title} (${translated})`);
    });
  });

  it("reads none of these labels outside the plugin, on another of its elements, or inside another plugin within it", () => {
    const words = "Open, Checks failing";
    start(
      badge("outside-badge", "Pull request #12, open, checks failing") +
        link("outside-link", "Pull request 12: Open, Checks failing", words) +
        `<div class="text-primary-foreground/75" id="outside-tip">${words}</div>` +
        cardRow("outside-card", "Fix (Open, Checks failing)") +
        root(
          `<p id="inside-p">${words}</p><span id="inside-span" aria-label="Pull request 12: Open, Checks failing"></span>` +
            `<p id="inside-title" title="${escape("#12 Fix\nfeat \u2192 main\nOpen, Checks failing")}">PR</p>` +
            `<div data-bb-plugin-root="" data-bb-plugin="acme" class="contents">${badge("nested", "Pull request #12, open, checks failing")}</div>`,
        ),
    );
    expect(byId("outside-badge").getAttribute("aria-label")).toBe("Pull request #12, open, checks failing");
    expect(byId("outside-link").getAttribute("aria-label")).toBe("Pull request 12: Open, Checks failing");
    expect(byId("outside-link-icon").getAttribute("title")).toBe(words);
    expect(byId("outside-tip").textContent).toBe(words);
    expect(byId("outside-card").getAttribute("title")).toBe("Fix (Open, Checks failing)");
    expect(byId("inside-p").textContent).toBe(words);
    expect(byId("inside-span").getAttribute("aria-label")).toBe("Pull request 12: Open, Checks failing");
    // A row's shape on an element that is none of bb's rows.
    expect(byId("inside-title").getAttribute("title")).toBe("#12 Fix\nfeat \u2192 main\nOpen, Checks failing");
    expect(byId("nested").getAttribute("aria-label")).toBe("Pull request #12, open, checks failing");
  });

  it("reads past a form whose controls hide its members, and reads no such form's hints (dom.ts, #432)", () => {
    start(
      root(
        `<form id="form" title="${escape("#12 Fix\nfeat \u2192 main\nOpen, Checks failing")}" aria-label="Pull request 12: Open, Checks failing">` +
          `<input name="matches"><input name="closest"><input name="getAttribute"><input name="parentElement"><input name="firstChild">` +
          `<div class="text-primary-foreground/75" id="form-tip">Open, Checks failing</div></form>`,
      ),
    );
    expect(byId("form").getAttribute("aria-label")).toBe("Pull request 12: Open, Checks failing");
    expect(byId("form").getAttribute("title")).toBe("#12 Fix\nfeat \u2192 main\nOpen, Checks failing");
    // The tooltip's line inside it is still the plugin's.
    expect(byId("form-tip").textContent).toBe(states("Open", "Checks failing"));
  });

  it("leaves a label whole where a piece is none of bb's", () => {
    const labels = ["Pull request #12, open, checks exploded", "Pull request 12: Open, Checks exploded", "Pull request 12: Opened, Checks failing", "Pull request #bogus, open"];
    start(root(labels.map((english, index) => badge(`b-${index}`, english) + link(`l-${index}`, english, english)).join("")));
    labels.forEach((english, index) => {
      expect(byId(`b-${index}`).getAttribute("aria-label"), english).toBe(english);
      expect(byId(`l-${index}`).getAttribute("aria-label"), english).toBe(english);
    });
  });

  it("follows bb: a new state in place, a label moved out of the plugin and back", async () => {
    start(root(badge("badge", "Pull request #12, open, checks running")) + `<div id="away"></div>`);
    expect(byId("badge").getAttribute("aria-label")).toBe(head("Pull request #12, open, checks running", "12", badgeStates("open", "checks running")));
    byId("badge").setAttribute("aria-label", "Pull request #12, merged");
    await settle();
    expect(byId("badge").getAttribute("aria-label")).toBe(head("Pull request #12, merged", "12", badgeStates("merged")));
    const element = byId("badge");
    const plugin = element.parentElement!;
    byId("away").append(element);
    await settle();
    expect(element.getAttribute("aria-label")).toBe("Pull request #12, merged");
    plugin.append(element);
    await settle();
    expect(element.getAttribute("aria-label")).toBe(head("Pull request #12, merged", "12", badgeStates("merged")));
  });

  it("lets the user's own entry for the whole label win", () => {
    start(root(badge("badge", "Pull request #12, open, checks failing") + cardRow("card", "Fix (Merged)")), {
      "Pull request #12, open, checks failing": "PR 12 is red",
      "Fix (Merged)": "Fix, merged",
    });
    expect(byId("badge").getAttribute("aria-label")).toBe("PR 12 is red");
    expect(byId("card").getAttribute("title")).toBe("Fix, merged");
  });

  it("explains a joined label as the page reads it (bb i18n translate)", () => {
    const english = "Pull request #12, open, conflicts with main, checks running";
    const result = explain(locale, english);
    const reading = result.nameHints?.find((entry) => entry.place === "pull-request-label");
    expect(reading?.translation).toBe(head(english, "12", badgeStates("open", ["conflicts with main", "main"], "checks running")));
    expect(reading?.name).toBe("12");
    // The base branch is kept as written too.
    expect(reading?.names).toEqual(["12", "main"]);
    expect(formatExplanation(result, { active: false, userDictionaryIgnored: false })).toContain("read piece by piece");
    // No reading of a piece that is none of bb's, nor of a head without a number.
    expect(explain(locale, "Pull request 12: Opened, Checks failing").nameHints ?? []).toEqual([]);
    expect(explain(locale, "Pull request #bogus, open").nameHints ?? []).toEqual([]);
    // The states alone, "Open" the state.
    expect(explain(locale, "Open, Checks failing").nameHints?.[0]?.translation).toBe(states("Open", "Checks failing"));
    // The user's own entry is theirs everywhere.
    expect(explain(locale, english, { [english]: "Mine" }).nameHints).toBeUndefined();
  });
});
