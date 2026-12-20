// @vitest-environment jsdom
/**
 * A project's name in bb's OptionDisplay of the project (#262): under a
 * thread's composer and in the footer of an automation's prompt (bb 0.52). A project
 * named "Plan", "Build", "Edits" or "Docs" reads like one of bb's labels;
 * in every language of the registry it stays as written there, in the
 * full and the compact value, while the display's `title` is translated
 * around it ("Project: {name}") and bb's words beside it stay translated:
 * the label for screen readers, the environment's display, the permission
 * mode's compact label ("Edits"), Plan Mode's ("Plan").
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, UNCOLLECTED_SELECTOR, USER_CONTENT_SELECTOR } from "./translate.js";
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

/** bb's Icon: an `svg` with the icon's name. */
const icon = (name: string) => `<svg aria-hidden="true" data-icon="${name}" data-icon-root="" class="size-4 shrink-0"></svg>`;

/**
 * bb's OptionDisplay (`so`): the leading icon, the label for screen
 * readers, the value and the compact value; its `title` "<label>: <value>".
 */
const display = (label: string, value: string, compact: string | null, id: string, leading = "") =>
  `<div data-option-display="" id="${id}" title="${label}: ${value}" class="inline-flex h-8 w-fit max-w-full min-w-0 items-center">` +
  `<span class="flex min-w-0 items-center gap-1.5">${leading}<span id="${id}-sr" class="sr-only">${label}<!---->: </span>` +
  `<span id="${id}-full" class="min-w-0 truncate" data-promptbox-full-label="">${value}</span>` +
  (compact === null ? "" : `<span id="${id}-compact" class="min-w-0 truncate" data-promptbox-compact-label="">${compact}</span>`) +
  `</span></div>`;

/**
 * Under a thread's composer (thread-detail `cQ`): the project's display
 * led by the Folder icon, the environment's (no icon of its own) in a div
 * with the environment's icon, the branch.
 */
const threadFooter = (project: string | null, environment: string) =>
  `<div class="flex min-w-0 max-w-full items-center gap-2 pr-1.5">` +
  (project === null ? "" : display("Project", project, project, "project", icon("Folder"))) +
  `<div class="inline-flex h-6 w-fit max-w-full min-w-0 shrink items-center gap-1.5 px-1">` +
  display("Environment", environment, environment, "env") +
  `</div><button type="button" data-promptbox-hide-branch-compact=""><svg data-icon="GitBranch"></svg><span class="truncate">main</span></button></div>`;

/** The composer's thread footer with no environment yet: the project's display alone. */
const threadFooterAlone = (project: string) =>
  `<div class="flex min-w-0 max-w-full items-center gap-2 pr-1.5">${display("Project", project, project, "alone", icon("Folder"))}</div>`;

/**
 * The composer's permission mode (`Wu` labelled "Permission mode"): the
 * mode's label and its compact label in a span titled with both.
 */
const modeButton = (full: string, compact: string, id: string) =>
  `<button type="button" aria-label="Permission mode" class="h-8 w-fit"><span class="contents" title="Permission mode: ${full}">` +
  `${icon("ListTodo")}<span id="${id}-full" class="min-w-0 truncate" data-promptbox-full-label="">${full}</span>` +
  `<span id="${id}-compact" class="min-w-0 truncate" data-promptbox-compact-label="">${compact}</span></span>` +
  `<svg data-icon="ChevronDown"></svg></button>`;

/**
 * The automations plugin's footer of an automation's prompt: the
 * project's display (not for Personal), then the environment's, led by
 * Folder for the project's default environment; the permission mode.
 */
const automationFooter = (project: string | null, environment: string, compact: string, id: string) =>
  `<div data-bb-plugin="automations"><div data-automation-prompt-footer="" class="flex min-h-6 min-w-0 items-center justify-between">` +
  `<div class="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">` +
  (project === null ? "" : display("Project", project, project, `${id}-project`, icon("Folder"))) +
  display("Environment", environment, compact, `${id}-env`, icon("Folder")) +
  `</div>${modeButton("Accept edits", "Edits", `${id}-mode`)}</div></div>`;

/** Names of projects that read like bb's labels. */
const LABEL_LIKE = ["Plan", "Build", "Edits", "Docs"];

describe.each(REGISTRY)("a project's name in the composer's project display in %s (#262)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  const names = LABEL_LIKE.filter((name) => bbLabel(name) !== name);

  function start(markup: string) {
    document.body.innerHTML = markup;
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
  }

  it("has names that read like its labels, and bb's words to translate", () => {
    expect(names.length).toBeGreaterThan(0);
    for (const english of ["Project", "Edits", "Default"]) {
      expect(bbLabel(english), english).not.toBe(english);
    }
    expect(bbLabel("Project: Atlas")).not.toBe("Project: Atlas");
    expect(bbLabel("Project: Atlas")).toContain("Atlas");
  });

  it.each(LABEL_LIKE)("keeps a project named %j under a thread's composer, beside bb's modes", (name) => {
    start(threadFooter(name, "Worktree") + modeButton("Accept edits", "Edits", "edits") + modeButton("Plan Mode", "Plan", "plan"));
    expect(byId("project-full").textContent).toBe(name);
    expect(byId("project-compact").textContent).toBe(name);
    // The title is translated around the name; the label for screen readers is bb's.
    expect(byId("project").getAttribute("title")).toBe(bbLabel(`Project: ${name}`));
    expect(byId("project").getAttribute("title")).toContain(name);
    expect((byId("project-sr").firstChild as Text).data).toBe(bbLabel("Project"));
    // bb's words beside it.
    expect(byId("env-full").textContent).toBe(bbLabel("Worktree"));
    expect(byId("env-compact").textContent).toBe(bbLabel("Worktree"));
    expect(byId("edits-full").textContent).toBe(bbLabel("Accept edits"));
    expect(byId("edits-compact").textContent).toBe(bbLabel("Edits"));
    expect(byId("plan-compact").textContent).toBe(bbLabel("Plan"));
  });

  it("keeps the project's name when its display is alone under the composer", () => {
    start(threadFooterAlone(names[0]!));
    expect(byId("alone-full").textContent).toBe(names[0]);
    expect(byId("alone-compact").textContent).toBe(names[0]);
  });

  it("gives the name its English back when bb renames the project to a label, and keeps a later display", async () => {
    start(threadFooter("Atlas", "Worktree") + `<div id="later"></div>`);
    byId("project-full").textContent = names[0]!;
    byId("project-compact").textContent = names[0]!;
    byId("later").innerHTML = automationFooter(names[0]!, "Project default", "Default", "late");
    await settle();
    expect(byId("project-full").textContent).toBe(names[0]);
    expect(byId("project-compact").textContent).toBe(names[0]);
    expect(byId("late-project-full").textContent).toBe(names[0]);
    expect(byId("late-project-compact").textContent).toBe(names[0]);
    expect(byId("late-env-compact").textContent).toBe(bbLabel("Default"));
  });

  it.each(LABEL_LIKE)("keeps a project named %j in the footer of an automation's prompt, and translates its environment", (name) => {
    start(automationFooter(name, "Project default", "Default", "auto") + automationFooter(null, "Personal folder", "Default", "personal"));
    expect(byId("auto-project-full").textContent).toBe(name);
    expect(byId("auto-project-compact").textContent).toBe(name);
    expect(byId("auto-project").getAttribute("title")).toBe(bbLabel(`Project: ${name}`));
    expect(byId("auto-env-full").textContent).toBe(bbLabel("Project default"));
    expect(byId("auto-env-compact").textContent).toBe(bbLabel("Default"));
    expect(byId("auto-mode-compact").textContent).toBe(bbLabel("Edits"));
    // With the project Personal, the environment's display (led by Folder) comes alone.
    expect(byId("personal-env-full").textContent).toBe(bbLabel("Personal folder"));
    expect(byId("personal-env-compact").textContent).toBe(bbLabel("Default"));
  });
});

describe("the places of the project display (#262)", () => {
  it.each([
    ["the project's value", threadFooter("Plan", "Worktree"), "project-full", true],
    ["the project's compact value", threadFooter("Plan", "Worktree"), "project-compact", true],
    ["the project's label for screen readers", threadFooter("Plan", "Worktree"), "project-sr", false],
    ["the project's display itself (its title)", threadFooter("Plan", "Worktree"), "project", false],
    ["the environment's value", threadFooter("Plan", "Worktree"), "env-full", false],
    ["the environment's compact value", threadFooter(null, "Worktree"), "env-compact", false],
    ["the project alone", threadFooterAlone("Plan"), "alone-compact", true],
    ["an automation's project", automationFooter("Plan", "Project default", "Default", "a"), "a-project-compact", true],
    ["an automation's environment led by Folder", automationFooter("Plan", "Project default", "Default", "a"), "a-env-compact", false],
    ["an automation's environment alone", automationFooter(null, "Personal folder", "Default", "a"), "a-env-full", false],
    ["the permission mode's compact label", modeButton("Accept edits", "Edits", "m"), "m-compact", false],
  ])("%s", (_case, markup, id, kept) => {
    document.body.innerHTML = markup;
    expect(byId(id).closest(USER_CONTENT_SELECTOR) !== null, id).toBe(kept);
    if (kept) expect(byId(id).closest(UNCOLLECTED_SELECTOR)).not.toBeNull();
  });
});
