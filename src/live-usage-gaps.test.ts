// @vitest-environment jsdom
/**
 * Labels found by collecting untranslated strings on a live bb (#131):
 * sidebar sections, thread rows, status labels and hints. Every language of
 * the registry translates each family, keeps the names in it as bb wrote
 * them, and names bb's own groups as its dictionary names them on screen.
 */
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor, nameHintsFor } from "./engine.js";
import type { NameHintRules } from "./name-hints.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

/**
 * Labels bb builds from a name, and the names in them. The usage panel's
 * "Usage machine: <machine>" and "<machine> usage for all accounts" are its
 * name hints now (#217, usage-pickers-pooler-dialogs.test.ts).
 */
const TEMPLATED: readonly (readonly [string, readonly string[]])[] = [
  ["Collapse Acme Clients section", ["Acme Clients"]],
  ["Expand Acme Clients section", ["Acme Clients"]],
  ["New thread in Acme Clients section", ["Acme Clients"]],
  ["Acme Clients section actions", ["Acme Clients"]],
  ["Collapse Fix the login bug threads", ["Fix the login bug"]],
  ["Expand Fix the login bug threads", ["Fix the login bug"]],
  ["Project: bb-plugin-i18n", ["bb-plugin-i18n"]],
  ["Environment: studio-mac", ["studio-mac"]],
  ["Environment: Modal Sandbox", ["Modal Sandbox"]],
  ["Nothing to update on studio-mac.", ["studio-mac"]],
  ["Nothing to update on all 3 machines.", ["3"]],
  ["Create a worktree from feat/live-usage-gaps", ["feat/live-usage-gaps"]],
  ["Ran Bash", ["Bash"]],
  ["Ran mcp__bb-bridge__bb_workflow_run", ["mcp__bb-bridge__bb_workflow_run"]],
  ["Steer current run (Enter), Ctrl + Enter to queue", ["Ctrl + Enter"]],
  ["Steer current run (Enter), ⌘ Enter to queue", ["⌘ Enter"]],
  ["Steer when ready (Enter), Ctrl + Enter to queue", ["Ctrl + Enter"]],
  ["Queue follow-up (Enter), Ctrl + Enter to steer", ["Ctrl + Enter"]],
];

/**
 * bb's own labels that a `{name}` template above would also match, cutting
 * them: each has its own template, with the English fragment that must not
 * be left over.
 */
const NOT_NAMES: readonly (readonly [string, string])[] = [
  ["Ran 2 commands", "commands"],
  ["Ran 1 command", "command"],
  ["Ran 3 tools", "tools"],
  ["Ran 2 plugin steps", "plugin step"],
  ["Nothing to update on 2 machines. 1 offline.", "machines"],
  ["Nothing to update on 1 machine. 2 offline.", " offline."],
  ["Create a worktree from main, and worktrees of api, web from their default branches", "default branches"],
];

/** bb's own groups in the sidebar, by the label the dictionary shows for them. */
const BUILT_IN_GROUPS = ["Threads", "Pinned", "Personal"] as const;

/** Whole labels: no name in them. */
const EXACT = [
  "Create a worktree from default",
  "Steer current run (Enter)",
  "Steer when ready (Enter)",
  "Queue follow-up (Enter)",
  "needs attention",
  "finished",
  "failed",
  "was interrupted",
  "assigned to you",
  "unassigned",
  "Home",
] as const;

describe.each(REGISTRY)("labels from live usage (#131) in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const translated = (english: string) => translateValue(dictionary, english, templates);
  /** The group's label as the sidebar shows it in this language. */
  const shown = (english: string) => translated(english) ?? english;

  it.each(TEMPLATED)("translates %j and keeps its names", (english, names) => {
    const output = translated(english);
    expect(output).not.toBeNull();
    expect(output).not.toBe(english);
    for (const name of names) expect(output).toContain(name);
  });

  it.each(NOT_NAMES)("translates %j as a whole, not as a name", (english, fragment) => {
    const output = translated(english);
    expect(output).not.toBeNull();
    expect(output).not.toContain(fragment);
  });

  it.each(BUILT_IN_GROUPS)("names bb's group %j in its labels as the sidebar shows it", (group) => {
    for (const english of [`Collapse ${group} section`, `Expand ${group} section`, `New thread in ${group}`, `${group} actions`]) {
      const output = translated(english);
      expect(output, english).not.toBeNull();
      expect(output, english).toContain(shown(group));
    }
  });

  it("names a built-in environment as the thread's header shows it", () => {
    for (const environment of ["Worktree", "Project checkout", "Personal folder"]) {
      const output = translated(`Environment: ${environment}`);
      expect(output, environment).not.toBeNull();
      expect(output, environment).toContain(shown(environment));
    }
    expect(translated("Project: Personal")).toContain(shown("Personal"));
  });

  it.each(EXACT)("translates %j", (english) => {
    const output = translated(english);
    expect(output).not.toBeNull();
    expect(output).not.toBe(english);
  });
});

/**
 * The header of a group in the sidebar, in the shape bb 0.52's thread-list
 * renders it: a section (`section`, with its id), a project, or one of bb's
 * own groups (no id), with a thread row inside.
 */
function groupHeader(kind: "section" | "project" | "builtin", name: string, id: string, threadTitle = "Today") {
  const labels =
    kind === "section"
      ? [`Collapse ${name} section`, `New thread in ${name} section`, `${name} section actions`]
      : [`Collapse ${name} section`, `New thread in ${name}`, `${name} actions`];
  const header =
    `<div data-sidebar-sticky-group="" data-sidebar-rename-row=""${kind === "section" ? ` data-sidebar-section-id="${id}"` : ""}>` +
    `<div data-sidebar="group-label"><span><span title="${name}">${name}</span>` +
    `<button type="button" id="${id}-toggle" data-sidebar-rename-anchor="" aria-expanded="true" aria-label="${labels[0]}"></button></span>` +
    `<span data-sidebar-trailing-controls=""><button type="button" id="${id}-new" aria-label="${labels[1]}"></button>` +
    `<button type="button" id="${id}-menu" data-sidebar-rename-anchor="" aria-haspopup="menu" aria-expanded="false" aria-label="${labels[2]}"></button></span></div>` +
    `<div class="mt-1"><div data-sidebar-rename-row="">` +
    `<a href="/threads/t1" data-sidebar-thread-id="t1" aria-label="Open ${threadTitle}"></a>` +
    `<span class="bb-thread-title" title="${threadTitle}"><span>${threadTitle}</span></span>` +
    `<button type="button" id="${id}-archive" aria-label="Archive"></button></div></div></div>`;
  return kind === "project"
    ? `<div data-sidebar-project-id="${id}">${header}</div>`
    : header;
}

describe.each(REGISTRY)("sidebar labels that hold a name a person gave, in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const exact = (english: string) => translateValue(dictionary, english, null);
  const byTemplate = (english: string) => templates.translate(english);
  const hints = nameHintsFor(locale)!;
  const label = (id: string) => document.getElementById(id)!.getAttribute("aria-label");

  function start(markup: string, nameHints: NameHintRules | null = hints) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it("translates bb's own group by its entry, even with a thread titled like it inside", () => {
    start(groupHeader("builtin", "Threads", "builtin", "Threads"));
    expect(label("builtin-toggle")).toBe(exact("Collapse Threads section"));
    expect(label("builtin-new")).toBe(exact("New thread in Threads"));
    expect(label("builtin-menu")).toBe(exact("Threads actions"));
    expect(label("builtin-archive")).toBe(exact("Archive"));
  });

  it("keeps a section named like bb's group in its labels, through the templates", () => {
    start(groupHeader("section", "Threads", "sec_1"));
    expect(label("sec_1-toggle")).toBe(byTemplate("Collapse Threads section"));
    expect(label("sec_1-toggle")).toContain("Threads");
    expect(label("sec_1-new")).toBe(byTemplate("New thread in Threads section"));
    expect(label("sec_1-menu")).toBe(byTemplate("Threads section actions"));
    expect(label("sec_1-archive")).toBe(exact("Archive"));
  });

  it("keeps a project named like bb's group in its labels", () => {
    start(groupHeader("project", "Pinned", "proj_3mctpjujc7"));
    expect(label("proj_3mctpjujc7-toggle")).toBe(byTemplate("Collapse Pinned section"));
    expect(label("proj_3mctpjujc7-toggle")).toContain("Pinned");
    // "New thread in <project>" and "<project> actions": the group's
    // sidebar hints, around the project's name, not bb's group.
    expect(label("proj_3mctpjujc7-new")).toBe(hints.translate("group", "New thread in Pinned", "Pinned"));
    expect(label("proj_3mctpjujc7-new")).toContain("Pinned");
    expect(label("proj_3mctpjujc7-new")).not.toBe(exact("New thread in Pinned"));
    expect(label("proj_3mctpjujc7-menu")).toBe(hints.translate("group", "Pinned actions", "Pinned"));
    expect(label("proj_3mctpjujc7-menu")).not.toBe(exact("Pinned actions"));
  });

  it("leaves a hint English where a template would cut the group's name", () => {
    // "QA section actions" of a project "QA section" also reads as the
    // actions of a section "QA". The group's sidebar hint splits it at the
    // project's whole name; without it the template's cut leaves English.
    start(groupHeader("project", "QA section", "proj_qa"));
    expect(byTemplate("QA section actions")).not.toBeNull();
    expect(label("proj_qa-menu")).toBe(hints.translate("group", "QA section actions", "QA section"));
    expect(label("proj_qa-menu")).toContain("QA section");
    expect(label("proj_qa-toggle")).toBe(byTemplate("Collapse QA section section"));
    translator!.stop();
    start(groupHeader("project", "QA section", "proj_qa"), null);
    expect(label("proj_qa-menu")).toBe("QA section actions");
  });

  it("keeps the name of a section nested in a project, whose header has no title", () => {
    start(
      `<div data-sidebar-project-id="proj_n"><div data-sidebar-sticky-group="" data-sidebar-section-id="sec_n">` +
        `<div data-sidebar-rename-row=""><button type="button" aria-hidden="true" tabindex="-1"></button>` +
        `<span><span class="min-w-0 truncate" id="nested-name">Threads</span>` +
        `<button type="button" id="nested-toggle" aria-label="Collapse Threads section"></button></span>` +
        `<span><button type="button" id="nested-menu" aria-label="Threads section actions"></button></span></div>` +
        `</div></div>`,
    );
    expect(document.getElementById("nested-name")!.textContent).toBe("Threads");
    expect(label("nested-toggle")).toBe(byTemplate("Collapse Threads section"));
    expect(label("nested-toggle")).toContain("Threads");
    expect(label("nested-menu")).toBe(byTemplate("Threads section actions"));
  });

  it.each(["Acme Clients", "Acme\u00a0Clients", "Acme  Clients"])("keeps a section's name %j in its labels as written (#141)", (name) => {
    start(groupHeader("section", name, "sec_s"));
    for (const [id, english] of [
      ["sec_s-toggle", `Collapse ${name} section`],
      ["sec_s-menu", `${name} section actions`],
    ] as const) {
      expect(label(id), english).toBe(translateValue(dictionary, english, templates));
      expect(label(id), english).toContain(name);
      expect(label(id), english).not.toBe(english);
    }
  });

  it("keeps a section named like a word of its hints, which stands there twice", () => {
    // "Collapse section section", "section section actions": no template
    // reads both places as the name; the one that reads either does.
    start(groupHeader("section", "section", "sec_w"));
    const entry = (english: string) => PATTERNS[locale].find((found) => found.en === english)!.text;
    expect(label("sec_w-toggle")).toBe(entry("Collapse {name} section").replace("{name}", "section"));
    expect(label("sec_w-menu")).toBe(entry("{name} section actions").replace("{name}", "section"));
  });

  it("translates a thread's own buttons whatever its title", () => {
    // A thread titled "Thread" in a section: "Thread actions" is the same
    // button in every thread's row.
    start(groupHeader("section", "Acme", "sec_t", "Thread").replace('aria-label="Archive"', 'aria-label="Thread actions"'));
    expect(label("sec_t-archive")).toBe(exact("Thread actions"));
  });

  it("translates the Personal project, which bb names itself, by its entries", () => {
    start(groupHeader("project", "Personal", "proj_personal"));
    expect(label("proj_personal-toggle")).toBe(exact("Collapse Personal section"));
    expect(label("proj_personal-menu")).toBe(exact("Personal actions"));
  });
});
