// @vitest-environment jsdom
/**
 * The hint "Project: <name>" of a person's project named like one of bb's
 * own choices, "No project" or "Personal" (#279): the `title` of the
 * project's display under a thread's composer and in an automation's
 * prompt, the `aria-label` of the composer's project button on the new
 * thread screen. In every language of the registry the name stays as
 * written there (the template "Project: {name}"), while bb's own "No
 * project" choice and its other choices keep the hint their entries give.
 * Settings → Archived threads' filter, where Personal is a choice of bb's
 * too: project-button.test.ts (#282).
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
const display = (label: string, value: string, id: string, leading = "") =>
  `<div data-option-display="" id="${id}" title="${label}: ${value}" class="inline-flex h-8 w-fit max-w-full min-w-0 items-center">` +
  `<span class="flex min-w-0 items-center gap-1.5">${leading}<span class="sr-only">${label}<!---->: </span>` +
  `<span id="${id}-full" class="min-w-0 truncate" data-promptbox-full-label="">${value}</span>` +
  `<span class="min-w-0 truncate" data-promptbox-compact-label="">${value}</span></span></div>`;

/** Under a thread's composer (thread-detail `cQ`): the project's display, then the environment's. */
const threadFooter = (project: string, id: string) =>
  `<div class="flex min-w-0 max-w-full items-center gap-2 pr-1.5">${display("Project", project, id, icon("Folder"))}` +
  `<div class="inline-flex h-6 w-fit max-w-full min-w-0 shrink items-center gap-1.5 px-1">${display("Environment", "Worktree", `${id}-env`)}</div></div>`;

/** The automations plugin's footer of an automation's prompt: the project's display, the environment's. */
const automationFooter = (project: string, id: string) =>
  `<div data-bb-plugin="automations"><div data-automation-prompt-footer="" class="flex min-h-6 min-w-0 items-center justify-between">` +
  `<div class="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">${display("Project", project, id, icon("Folder"))}` +
  `${display("Environment", "Project default", `${id}-env`, icon("Folder"))}</div></div></div>`;

/**
 * The composer's project button (root-compose `ic`): the icon, the full and
 * the compact label, the chevron; its `aria-label` "Project: <full label>".
 * A project of the list leads with Folder; bb's "No project" with
 * FolderMinus, "Agent chooses" with FolderSearch, "Work in a project" with
 * FolderPlus; while the projects load, Folder with `aria-busy`.
 */
const projectButton = (full: string, compact: string, lead: string, id: string, busy = false) =>
  `<button type="button" id="${id}" aria-label="Project: ${full}"${busy ? ' aria-busy="true" disabled=""' : ""} data-promptbox-project-control="" ` +
  `aria-haspopup="dialog" aria-expanded="false" data-state="closed" class="h-8 w-fit">` +
  `<span class="flex min-w-0 items-center gap-1.5">${icon(lead)}` +
  `<span class="min-w-0 truncate" data-promptbox-full-label="">${full}</span>` +
  `<span class="min-w-0 truncate" data-promptbox-compact-label="">${compact}</span></span>${icon("ChevronDown")}</button>`;

/** The new thread screen's footer (root-compose): the project button, the environment's, the permission mode. */
const newThreadFooter = (button: string) =>
  `<div data-app-composer="" data-app-composer-role="primary" data-promptbox-shell=""><div data-new-thread-footer="" class="mt-1 flex">` +
  `<div class="flex min-w-0 flex-1 items-center gap-1">${button}</div><div class="flex shrink-0 items-center gap-2"></div></div></div>`;

/** Settings → Archived threads: the same button, outlined, among the filters; Personal is one of its projects. */
const archivedFilters = (button: string) =>
  `<div class="flex flex-wrap items-center gap-2"><div class="relative min-w-56 flex-1"></div>${button}</div>`;

/** Names of a person's projects that read as bb's own choices. */
const CHOICE_LIKE = ["No project", "Personal"];

describe.each(REGISTRY)("a person's project named like bb's choice in its hint in %s (#279)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` makes of one of bb's hints the usual way: an entry, a template, or its English. */
  const bbHint = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The hint of a person's project `name`: the template's words around the name as written. */
  const nameHint = (name: string) => bbHint("Project: Atlas").replace("Atlas", name);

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

  it("translates the hint around a name and keeps the name", () => {
    expect(bbHint("Project: Atlas")).not.toBe("Project: Atlas");
    expect(bbHint("Project: Atlas").split("Atlas")).toHaveLength(2);
  });

  it.each(CHOICE_LIKE)("keeps a project named %j in its display's title under a thread's composer", (name) => {
    start(threadFooter(name, "project"));
    expect(byId("project").getAttribute("title")).toBe(nameHint(name));
    expect(byId("project-full").textContent).toBe(name);
    expect(byId("project-env").getAttribute("title")).toBe(bbHint("Environment: Worktree"));
  });

  it.each(CHOICE_LIKE)("keeps a project named %j in its display's title in an automation's prompt", (name) => {
    start(automationFooter(name, "auto"));
    expect(byId("auto").getAttribute("title")).toBe(nameHint(name));
    expect(byId("auto-full").textContent).toBe(name);
  });

  it.each(CHOICE_LIKE)("keeps a project named %j in the project button's hint on the new thread screen", (name) => {
    start(newThreadFooter(projectButton(name, name, "Folder", "button")));
    expect(byId("button").getAttribute("aria-label")).toBe(nameHint(name));
  });

  it("keeps the hints of bb's own choices in the project button", () => {
    start(
      newThreadFooter(projectButton("No project", "No project", "FolderMinus", "none")) +
        newThreadFooter(projectButton("Agent chooses", "Agent chooses", "FolderSearch", "agent")) +
        newThreadFooter(projectButton("Loading projects…", "Loading…", "Folder", "loading", true)) +
        archivedFilters(projectButton("Personal", "Personal", "Folder", "personal")) +
        archivedFilters(projectButton("All projects", "All projects", "Folder", "all")),
    );
    expect(byId("none").getAttribute("aria-label")).toBe(bbHint("Project: No project"));
    expect(byId("agent").getAttribute("aria-label")).toBe(bbHint("Project: Agent chooses"));
    expect(byId("loading").getAttribute("aria-label")).toBe(bbHint("Project: Loading projects…"));
    expect(byId("all").getAttribute("aria-label")).toBe(bbHint("Project: All projects"));
    // Settings → Archived threads' Personal with the menu closed and never
    // opened: bb's Personal or a person's project, kept as written (#282,
    // project-button.test.ts).
    expect(byId("personal").getAttribute("aria-label")).toBe(nameHint("Personal"));
  });

  it("reads the name anew when bb renames the project or the button turns to bb's choice", async () => {
    start(threadFooter("Atlas", "project") + newThreadFooter(projectButton("Atlas", "Atlas", "Folder", "button")));
    expect(byId("project").getAttribute("title")).toBe(nameHint("Atlas"));
    // bb renders the renamed project: the value, then the title.
    byId("project-full").textContent = "Personal";
    byId("project").setAttribute("title", "Project: Personal");
    byId("button").outerHTML = projectButton("No project", "No project", "Folder", "button");
    await settle();
    expect(byId("project").getAttribute("title")).toBe(nameHint("Personal"));
    expect(byId("button").getAttribute("aria-label")).toBe(nameHint("No project"));
    // The person picks bb's "No project": the icon and the hint change.
    byId("button").outerHTML = projectButton("No project", "No project", "FolderMinus", "button");
    await settle();
    expect(byId("button").getAttribute("aria-label")).toBe(bbHint("Project: No project"));
  });

  it("reads the hint anew when only the button's icon turns, the hint the same", async () => {
    // bb's Icon updates its `svg` in place: the person's project "No
    // project" and bb's "No project" differ in `data-icon` alone.
    start(newThreadFooter(projectButton("No project", "No project", "Folder", "button")));
    const svg = () => byId("button").querySelector("[data-icon]")!;
    expect(byId("button").getAttribute("aria-label")).toBe(nameHint("No project"));
    svg().setAttribute("data-icon", "FolderMinus");
    await settle();
    expect(byId("button").getAttribute("aria-label")).toBe(bbHint("Project: No project"));
    svg().setAttribute("data-icon", "Folder");
    await settle();
    expect(byId("button").getAttribute("aria-label")).toBe(nameHint("No project"));
    // An icon bb puts in place of the other.
    svg().outerHTML = icon("FolderMinus");
    await settle();
    expect(byId("button").getAttribute("aria-label")).toBe(bbHint("Project: No project"));
    svg().outerHTML = icon("Folder");
    await settle();
    expect(byId("button").getAttribute("aria-label")).toBe(nameHint("No project"));
  });
});

describe("the exact entries the name keeps out (#279)", () => {
  it("are bb's words for its own choices in some languages", () => {
    const withEntry = (english: string) =>
      REGISTRY.filter((locale) => {
        const templates = patternsFor(locale);
        const usual = translateValue(dictionaryFor(locale), english, templates);
        const name = english.slice("Project: ".length);
        return usual !== null && !usual.includes(name);
      });
    expect(withEntry("Project: Personal").length).toBeGreaterThan(0);
    expect(withEntry("Project: No project").length).toBeGreaterThan(0);
  });
});
