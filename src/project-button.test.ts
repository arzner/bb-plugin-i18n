// @vitest-environment jsdom
/**
 * The composer's project button (bb 0.52 root-compose `ic`): the project's
 * name it shows (#282) and the hint "Project: <choice>" of bb's own choices
 * (#283), in every language of the registry.
 *
 * - On the new thread screen a label after bb's Folder icon is always a
 *   person's project (the list there holds no Personal): its full and
 *   compact label stay as written, also for a project named like one of
 *   bb's labels ("Plan", "Personal").
 * - In Settings → Archived threads' project filter Personal and "All
 *   projects" are bb's own choices led by Folder too: the open menu tells
 *   them from a person's project of the same name (`aria-current`,
 *   `data-value`); without it a name is kept as written, but "All
 *   projects", where the filter starts.
 * - bb's own choices ("No project", "Agent chooses", "Work in a project",
 *   "Loading projects…", "All projects", Personal) get a hint that agrees
 *   with the label the button shows.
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
const icon = (name: string) => `<svg aria-hidden="true" data-icon="${name}" data-icon-root="" class="size-3.5 shrink-0"></svg>`;

/** The id of the project button's menu (Radix Popover's content id, the trigger's `aria-controls`). */
const MENU_ID = "radix-_r_7_";

/**
 * The composer's project button (root-compose `ic`): the icon, the full and
 * the compact label, the chevron; its `aria-label` "Project: <full label>".
 * A project of the list and "All projects" lead with Folder; bb's "No
 * project" with FolderMinus, "Agent chooses" with FolderSearch, "Work in a
 * project" with FolderPlus; while the projects load, Folder with
 * `aria-busy`. The Radix trigger's `aria-controls` names its menu while
 * it is open; bb's `span.contents` holds the icon and the labels.
 */
const projectButton = (full: string, compact: string, lead: string, busy = false, open = false) =>
  `<button type="button" id="button" aria-label="Project: ${full}"${busy ? ' aria-busy="true" disabled=""' : ""} data-promptbox-project-control="" ` +
  `aria-haspopup="dialog" aria-expanded="${open}"${open ? ` aria-controls="${MENU_ID}"` : ""} data-state="${open ? "open" : "closed"}" class="h-8 w-fit">` +
  `<span class="contents">${icon(lead)}` +
  `<span id="full" class="min-w-0 truncate" data-promptbox-full-label="">${full}</span>` +
  `<span id="compact" class="min-w-0 truncate" data-promptbox-compact-label="">${compact}</span></span>${icon("ChevronDown")}</button>`;

/** The new thread screen's footer (root-compose): the project button first. */
const newThreadFooter = (button: string) =>
  `<div data-app-composer="" data-app-composer-role="primary" data-promptbox-shell=""><div data-new-thread-footer="" class="mt-1 flex">` +
  `<div class="flex min-w-0 flex-1 items-center gap-1">${button}</div><div class="flex shrink-0 items-center gap-2"></div></div></div>`;

/** Settings → Archived threads: the same button, outlined, among the filters. */
const archivedFilters = (button: string) =>
  `<section class="space-y-5"><div class="flex flex-wrap items-center gap-2"><div class="relative min-w-56 flex-1"></div>${button}</div></section>`;

/** An item of the open menu (cmdk): its value, its label; `aria-current` on the selected one. */
interface Item {
  value: string;
  label: string;
}

/** bb's filter items: "All projects" ("all"), Personal, then the person's projects. */
const ALL: Item = { value: "all", label: "All projects" };
const PERSONAL: Item = { value: "proj_personal", label: "Personal" };
const PLAN: Item = { value: "proj_plan", label: "Plan" };
/** A person's project named like bb's Personal. */
const NAMED_PERSONAL: Item = { value: "proj_named", label: "Personal" };

/**
 * The open menu of the button (Radix Popover content in a portal, cmdk
 * inside): the projects' group, then bb's "All projects". On a phone a
 * drawer instead, without an id the button names, that stays in the page
 * once closed.
 */
const menu = (items: readonly Item[], current: string, phone = false) => {
  const row = ({ value, label }: Item) =>
    `<div cmdk-item="" role="option" id="item-${value}" data-value="${value}"${value === current ? ' aria-current="true"' : ""} ` +
    `aria-disabled="false" aria-selected="false" data-disabled="false" data-selected="false">` +
    `${icon("Folder")}<span class="min-w-0 flex-1 truncate">${label}</span>${icon("Check")}</div>`;
  const projects = items.filter((item) => item.value !== "all");
  const all = items.find((item) => item.value === "all");
  return (
    (phone
      ? `<div><div role="dialog" id="drawer" data-persistent-drawer-content="" data-bb-portaled-overlay="" aria-modal="true" aria-labelledby="drawer-title" data-state="open" aria-hidden="false" tabindex="-1"><div aria-label="Project">`
      : `<div data-radix-popper-content-wrapper=""><div role="dialog" id="${MENU_ID}" aria-label="Project" data-state="open" tabindex="-1" data-bb-portaled-overlay=""><div>`) +
    `<div cmdk-root=""><div cmdk-list="" role="listbox"><div cmdk-list-sizer="">` +
    `<div cmdk-group="" role="presentation" data-value="Project"><div cmdk-group-heading="" aria-hidden="true">Project</div>` +
    `<div cmdk-group-items="" role="group">${projects.map(row).join("")}</div></div>` +
    (all === undefined ? "" : `<div cmdk-group="" role="presentation"><div cmdk-group-items="" role="group">${row(all)}</div></div>`) +
    `</div></div></div></div></div></div>`
  );
};

/** Names of a person's projects that read as bb's labels. */
const NAMES = ["Plan", "Personal", "No project", "All projects", "Agent chooses", "Docs"];

/** bb's own choices on the new thread screen: label, compact label, icon, loading. */
const NEW_THREAD_CHOICES: readonly (readonly [string, string, string, boolean])[] = [
  ["No project", "No project", "FolderMinus", false],
  ["Agent chooses", "Agent chooses", "FolderSearch", false],
  ["Work in a project", "No project", "FolderPlus", false],
  ["Loading projects…", "Loading…", "Folder", true],
];

describe.each(REGISTRY)("the composer's project button in %s (#282, #283)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` makes of one of bb's labels or hints the usual way. */
  const bb = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The hint around `shown`: the template's words around it as written. */
  const hintOf = (shown: string) => bb("Project: Atlas").replace("Atlas", shown);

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

  const shown = () => [byId("full").textContent, byId("compact").textContent, byId("button").getAttribute("aria-label")];

  describe("on the new thread screen", () => {
    it.each(NAMES)("keeps a person's project named %j as written", (name) => {
      start(newThreadFooter(projectButton(name, name, "Folder")));
      expect(shown()).toEqual([name, name, hintOf(name)]);
    });

    it.each(NEW_THREAD_CHOICES)("translates bb's %j and its hint the same way", (full, compact, lead, busy) => {
      start(newThreadFooter(projectButton(full, compact, lead, busy)));
      expect(bb(full)).not.toBe(full);
      expect(shown()).toEqual([bb(full), bb(compact), hintOf(bb(full))]);
    });

    it("reads the name anew when the person picks a project after bb's choice and back", async () => {
      start(newThreadFooter(projectButton("Agent chooses", "Agent chooses", "FolderSearch")));
      expect(shown()).toEqual([bb("Agent chooses"), bb("Agent chooses"), hintOf(bb("Agent chooses"))]);
      // bb renders the person's choice in place: icon, labels, hint.
      byId("button").querySelector("[data-icon]")!.setAttribute("data-icon", "Folder");
      byId("full").textContent = "Plan";
      byId("compact").textContent = "Plan";
      byId("button").setAttribute("aria-label", "Project: Plan");
      await settle();
      expect(shown()).toEqual(["Plan", "Plan", hintOf("Plan")]);
      byId("button").querySelector("[data-icon]")!.setAttribute("data-icon", "FolderMinus");
      byId("full").textContent = "No project";
      byId("compact").textContent = "No project";
      byId("button").setAttribute("aria-label", "Project: No project");
      await settle();
      expect(shown()).toEqual([bb("No project"), bb("No project"), hintOf(bb("No project"))]);
    });

    it("keeps the name once the projects are loaded", async () => {
      start(newThreadFooter(projectButton("Loading projects…", "Loading…", "Folder", true)));
      expect(shown()).toEqual([bb("Loading projects…"), bb("Loading…"), hintOf(bb("Loading projects…"))]);
      byId("button").outerHTML = projectButton("Plan", "Plan", "Folder");
      await settle();
      expect(shown()).toEqual(["Plan", "Plan", hintOf("Plan")]);
    });
  });

  describe("in Settings → Archived threads", () => {
    it("translates the filter's start, All projects, and its hint", () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      expect(bb("All projects")).not.toBe("All projects");
      expect(shown()).toEqual([bb("All projects"), bb("All projects"), hintOf(bb("All projects"))]);
    });

    it.each(["Plan", "Personal"])("keeps %j as written while the menu never told whose it is", (name) => {
      start(archivedFilters(projectButton(name, name, "Folder")));
      expect(shown()).toEqual([name, name, hintOf(name)]);
    });

    /** Radix closes the menu: the button loses `aria-controls`; the menu, closing, stays a moment. */
    const close = () => {
      byId("button").setAttribute("aria-expanded", "false");
      byId("button").setAttribute("data-state", "closed");
      byId("button").removeAttribute("aria-controls");
      if (document.getElementById(MENU_ID) !== null) byId(MENU_ID).setAttribute("data-state", "closed");
    };
    /** The closing animation ends: Radix takes the menu away. */
    const menuGone = () => byId(MENU_ID).parentElement!.remove();
    /** bb shows another selection: the labels and the hint. */
    const show = (label: string) => {
      byId("full").textContent = label;
      byId("compact").textContent = label;
      byId("button").setAttribute("aria-label", `Project: ${label}`);
    };
    /** The person picks `item` in the open menu: bb moves `aria-current` and shows it, and the menu closes, all at once. */
    const pick = (from: Item, item: Item) => {
      byId(`item-${from.value}`).removeAttribute("aria-current");
      byId(`item-${item.value}`).setAttribute("aria-current", "true");
      // React writes a label only where it reads otherwise.
      if (item.label !== from.label) show(item.label);
      close();
    };
    /** The person opens the menu again. */
    const open = (items: readonly Item[], current: Item) => {
      document.body.insertAdjacentHTML("beforeend", menu(items, current.value));
      byId("button").setAttribute("aria-controls", MENU_ID);
      byId("button").setAttribute("data-state", "open");
      byId("button").setAttribute("aria-expanded", "true");
    };

    it("translates bb's Personal while the open menu selects it, and after the menu closes", async () => {
      start(archivedFilters(projectButton("Personal", "Personal", "Folder", false, true)) + menu([PERSONAL, PLAN, ALL], PERSONAL.value));
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      expect(shown()[2]).toBe(bb("Project: Personal"));
      close();
      await settle();
      menuGone();
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
    });

    it("keeps a person's project named Personal that the open menu selects, also after it closes", async () => {
      start(
        archivedFilters(projectButton("Personal", "Personal", "Folder", false, true)) +
          menu([PERSONAL, NAMED_PERSONAL, PLAN, ALL], NAMED_PERSONAL.value),
      );
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
      close();
      await settle();
      menuGone();
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("keeps a person's project named All projects that the open menu selects", () => {
      const named: Item = { value: "proj_all", label: "All projects" };
      start(archivedFilters(projectButton("All projects", "All projects", "Folder", false, true)) + menu([PERSONAL, named, ALL], named.value));
      expect(shown()).toEqual(["All projects", "All projects", hintOf("All projects")]);
    });

    it("notes the pick a write of ours sets off in the middle of the first walk, before the menu goes (#402)", () => {
      // An element at the end of the compact label answers our translation
      // of its hint: the person's pick of a project named like bb's "All
      // projects" shows, and the menu closes. Only the look at the empty
      // element after it, still in that walk, reads the closing menu.
      const named: Item = { value: "proj_named", label: "All projects" };
      const pickOnWrite = `x-pick-on-write-${locale.toLowerCase()}`;
      if (customElements.get(pickOnWrite) === undefined) {
        customElements.define(
          pickOnWrite,
          class extends HTMLElement {
            static observedAttributes = ["title"];
            attributeChangedCallback(_attribute: string, _old: string | null, value: string | null) {
              if (value === null || value === "Settings" || this.dataset.done !== undefined) return;
              this.dataset.done = "";
              this.classList.add("bb-thread-title");
              pick(ALL, named);
            }
          },
        );
      }
      start(
        archivedFilters(
          projectButton("All projects", `All projects<${pickOnWrite} title="Settings"></${pickOnWrite}><i></i>`, "Folder", false, true),
        ) + menu([named, ALL], ALL.value),
      );
      expect(document.querySelector(pickOnWrite)!.hasAttribute("data-done")).toBe(true);
      menuGone();
      translator!.flush();
      expect(shown()).toEqual(["All projects", "All projects", hintOf("All projects")]);
    });

    it.each([
      ["bb's Personal", PERSONAL, true],
      ["a person's project named Personal", NAMED_PERSONAL, false],
    ] as const)("reads %s that the person picks from the menu as it closes", async (_, item, byBb) => {
      // bb 0.52: the menu opened on the filter's start; the pick shows the
      // project and closes the menu in one go, the closing menu with the
      // new selection.
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      open([PERSONAL, NAMED_PERSONAL, PLAN, ALL], ALL);
      await settle();
      expect(shown()).toEqual([bb("All projects"), bb("All projects"), hintOf(bb("All projects"))]);
      pick(ALL, item);
      await settle();
      const expected = byBb ? bb("Personal") : "Personal";
      expect(shown()).toEqual([expected, expected, hintOf(expected)]);
      menuGone();
      await settle();
      expect(shown()).toEqual([expected, expected, hintOf(expected)]);
    });

    /** A pick that shows in the same go as the menu goes (a menu without a closing animation). */
    const pickUnseen = async (items: readonly Item[], from: Item, item: Item) => {
      open(items, from);
      await settle();
      close();
      menuGone();
      if (item.label !== from.label) show(item.label);
      await settle();
    };

    it("reads the label shown when the menu is gone before the pick shows", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      // Only bb's Personal goes by that name in the menu.
      await pickUnseen([PERSONAL, PLAN, ALL], ALL, PERSONAL);
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      await pickUnseen([PERSONAL, PLAN, ALL], PERSONAL, PLAN);
      expect(shown()).toEqual(["Plan", "Plan", hintOf("Plan")]);
    });

    it("keeps the name when two projects go by it and the menu went before telling which", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      await pickUnseen([PERSONAL, NAMED_PERSONAL, ALL], ALL, NAMED_PERSONAL);
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("forgets bb's Personal when the menu went before telling the person picked the project of the same name", async () => {
      start(archivedFilters(projectButton("Personal", "Personal", "Folder", false, true)) + menu([PERSONAL, NAMED_PERSONAL, ALL], PERSONAL.value));
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      close();
      menuGone();
      await settle();
      // The label reads the same in English; which one is picked is not known.
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("forgets bb's Personal when the menu opened, picked the namesake and went, all between two readings", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      open([PERSONAL, NAMED_PERSONAL, ALL], ALL);
      await settle();
      pick(ALL, PERSONAL);
      await settle();
      menuGone();
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      // Opened, the namesake picked, the menu gone: no reading between.
      open([PERSONAL, NAMED_PERSONAL, ALL], PERSONAL);
      pick(PERSONAL, NAMED_PERSONAL);
      menuGone();
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("reads the first project when the selected one is gone and the menu shows no selection", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      open([PERSONAL, PLAN, ALL], ALL);
      await settle();
      pick(ALL, PLAN);
      await settle();
      menuGone();
      await settle();
      expect(shown()).toEqual(["Plan", "Plan", hintOf("Plan")]);
      // Plan is deleted: bb shows the list's first project, bb's Personal.
      show("Personal");
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
      open([PERSONAL, ALL], { value: "proj_gone", label: "" });
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
    });

    it("keeps the selection while a search in the menu hides it", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      open([PERSONAL, NAMED_PERSONAL, PLAN, ALL], ALL);
      await settle();
      pick(ALL, NAMED_PERSONAL);
      await settle();
      menuGone();
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
      // Reopened with a search that shows only Plan.
      open([PLAN], NAMED_PERSONAL);
      byId(MENU_ID).querySelector("[cmdk-root]")!.insertAdjacentHTML("afterbegin", '<input cmdk-input="" id="search" aria-label="Search projects">');
      (byId("search") as HTMLInputElement).value = "pl";
      byId("button").setAttribute("aria-expanded", "false");
      byId("button").setAttribute("aria-expanded", "true");
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("keeps a person's project picked before when it is renamed like bb's Personal", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      open([PERSONAL, PLAN, ALL], ALL);
      await settle();
      pick(ALL, PLAN);
      await settle();
      menuGone();
      await settle();
      expect(shown()).toEqual(["Plan", "Plan", hintOf("Plan")]);
      // Renamed elsewhere: bb shows the new name, the menu closed.
      show("Personal");
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("reads the selection anew when it moves between two projects of one name", async () => {
      start(
        archivedFilters(projectButton("Personal", "Personal", "Folder", false, true)) +
          menu([PERSONAL, NAMED_PERSONAL, ALL], NAMED_PERSONAL.value),
      );
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
      // The person picks bb's Personal: the label reads the same in
      // English, only the closing menu tells.
      pick(NAMED_PERSONAL, PERSONAL);
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      menuGone();
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      // And back to the person's project.
      open([PERSONAL, NAMED_PERSONAL, ALL], PERSONAL);
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      pick(PERSONAL, NAMED_PERSONAL);
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
      menuGone();
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
    });

    it("reads a phone's drawer, which stays in the page once closed", async () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder")));
      const tap = (from: Item, item: Item) => {
        byId(`item-${from.value}`).removeAttribute("aria-current");
        byId(`item-${item.value}`).setAttribute("aria-current", "true");
        if (item.label !== from.label) show(item.label);
        byId("button").setAttribute("aria-expanded", "false");
        byId("drawer").setAttribute("data-state", "closed");
        byId("drawer").setAttribute("aria-hidden", "true");
      };
      const reopen = () => {
        byId("button").setAttribute("aria-expanded", "true");
        byId("drawer").setAttribute("data-state", "open");
        byId("drawer").setAttribute("aria-hidden", "false");
      };
      document.body.insertAdjacentHTML("beforeend", menu([PERSONAL, NAMED_PERSONAL, PLAN, ALL], ALL.value, true));
      byId("button").setAttribute("aria-expanded", "true");
      await settle();
      tap(ALL, PERSONAL);
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
      reopen();
      await settle();
      tap(PERSONAL, NAMED_PERSONAL);
      await settle();
      expect(shown()).toEqual(["Personal", "Personal", hintOf("Personal")]);
      reopen();
      await settle();
      tap(NAMED_PERSONAL, PERSONAL);
      await settle();
      expect(shown()).toEqual([bb("Personal"), bb("Personal"), hintOf(bb("Personal"))]);
    });

    it("translates the menu's own items as before and keeps the person's projects there", () => {
      start(archivedFilters(projectButton("All projects", "All projects", "Folder", false, true)) + menu([PERSONAL, NAMED_PERSONAL, PLAN, ALL], ALL.value));
      const label = (value: string) => byId(`item-${value}`).textContent;
      expect(label(PERSONAL.value)).toBe(bb("Personal"));
      expect(label(NAMED_PERSONAL.value)).toBe("Personal");
      expect(label(PLAN.value)).toBe("Plan");
      expect(label(ALL.value)).toBe(bb("All projects"));
    });
  });
});

describe("bb's own choices in the project button's hint (#283)", () => {
  // es writes Personal as English does: no entry of its own for the label.
  it.each(REGISTRY)("have an entry in %s that agrees with the label shown", (locale) => {
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    const prefix = (translateValue(dictionary, "Project: Atlas", templates) ?? "").replace("Atlas", "");
    for (const choice of ["No project", "Personal", "All projects", "Agent chooses", "Loading projects…", "Work in a project"]) {
      expect(dictionary[`Project: ${choice}`], choice).toBe(prefix + (dictionary[choice] ?? choice));
    }
  });
});

describe("the filter's selection across translators (#282)", () => {
  it("stays a person's project when the language changes with the button on the page", async () => {
    const make = (locale: (typeof REGISTRY)[number]) =>
      new Translator({
        dictionary: dictionaryFor(locale),
        templates: patternsFor(locale),
        nameHints: nameHintsFor(locale)!,
        context: contextFor(locale),
        rows: rowsFor(locale),
        root: document.body,
        editorPlaceholders: [],
      });
    const named: Item = { value: "proj_all", label: "All projects" };
    document.body.innerHTML =
      archivedFilters(projectButton("All projects", "All projects", "Folder", false, true)) + menu([PERSONAL, named, ALL], named.value);
    translator = make("ru");
    translator.start();
    expect(byId("full").textContent).toBe("All projects");
    byId("button").setAttribute("aria-expanded", "false");
    byId("button").removeAttribute("aria-controls");
    byId(MENU_ID).setAttribute("data-state", "closed");
    await settle();
    byId(MENU_ID).parentElement!.remove();
    await settle();
    expect(byId("full").textContent).toBe("All projects");
    // Another language: the plugin starts a new translator on the same page.
    translator.stop();
    translator = make("de");
    translator.start();
    expect(byId("full").textContent).toBe("All projects");
    expect(byId("button").getAttribute("aria-label")).toBe("Projekt: All projects");
  });
});
