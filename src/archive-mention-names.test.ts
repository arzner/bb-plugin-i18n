// @vitest-environment jsdom
/**
 * A person's project's name where bb 0.52 shows it without a mark of its
 * own, and the count beside it:
 *
 * - Settings → Archived threads, the header of a project's group (#288):
 *   bb's Folder icon, an `h3` with the project's name, the count of its
 *   archived threads (#289, three text nodes: the number, a space, "thread"
 *   or "threads"). bb links a thread of Personal as `/threads/<id>` and a
 *   thread of another project as `/projects/<id>/threads/<id>`.
 * - The composer's mention menu (`@`, #291): a project's row is a button
 *   whose `title` is "Project: <name>", led by bb's Folder icon, its label
 *   the name. A folder of the workspace has the same icon; the other kinds
 *   other icons.
 *
 * In every language of the registry a person's project keeps its name
 * there (and in the hint around it), while bb's own words stay translated.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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

/** bb's Icon: an `svg` with the icon's name. */
const icon = (name: string) => `<svg aria-hidden="true" data-icon="${name}" data-icon-root="" class="size-3.5"></svg>`;

/** A thread's link in an archived group: to `/threads/<id>` for Personal, `/projects/<project>/threads/<id>` otherwise. */
const archivedThread = (project: string | null, thread: string) =>
  `<div class="flex min-h-14 items-center gap-3 px-4 py-2.5">` +
  `<a class="min-w-0 flex-1" href="${project === null ? "" : `/projects/${project}`}/threads/${thread}">` +
  `<span class="flex min-w-0 items-center gap-2 text-sm"><span class="bb-thread-title truncate" title="Fix ${thread}">Fix ${thread}</span></span></a>` +
  `<button type="button">Unarchive</button></div>`;

/**
 * A project's group in Settings → Archived threads (SettingsView `xl`): the
 * header with bb's Folder icon, the name and the count (filled by
 * `splitCount`, three text nodes), then its threads.
 */
const archivedGroup = (id: string, name: string, project: string | null, threads = 1) =>
  `<section class="space-y-2"><div class="flex items-center gap-2 px-0.5 text-xs font-medium text-muted-foreground">` +
  `${icon("Folder")}<h3 id="${id}" class="min-w-0 flex-1 truncate">${name}</h3><span id="${id}-count"></span></div>` +
  `<div class="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">` +
  Array.from({ length: threads }, (_, index) => archivedThread(project, `thr_${id}${index}`)).join("") +
  `</div></section>`;

const archivedPage = (...groups: string[]) => `<div class="space-y-6">${groups.join("")}</div>`;

/** bb's count in a group's header: `{n}`, `" "`, `"thread"` or `"threads"`, three text nodes of one span. */
function splitCount(id: string, count: number): void {
  const span = byId(`${id}-count`);
  span.replaceChildren(
    document.createTextNode(String(count)),
    document.createTextNode(" "),
    document.createTextNode(count === 1 ? "thread" : "threads"),
  );
}

/** A suggestion of the mention menu (composer `of`): the icon, the label, an optional trailing part; its `title` bb's hint. */
const mentionRow = (id: string, iconName: string, label: string, title: string, trailing = "") =>
  `<button type="button" id="${id}" class="w-full scroll-mt-7 rounded px-2 py-1.5 text-left text-xs hover:bg-state-hover" title="${title}">` +
  `<div class="flex min-w-0 items-center gap-1.5">${icon(iconName)}` +
  `<span id="${id}-label" class="truncate text-foreground">${label}</span>${trailing}</div></button>`;

const projectRow = (id: string, name: string) => mentionRow(id, "Folder", name, `Project: ${name}`);

/** A group of the menu: bb's heading ("Projects", "Folder", …), then its rows. */
const mentionGroup = (heading: string, rows: string[], id = "heading") =>
  `<div><div class="sticky top-0 z-10 bg-background text-xs text-muted-foreground flex items-center px-3 pb-1 pt-1.5">` +
  `<span class="flex min-w-0 items-center gap-1.5"><span id="${id}">${heading}</span>` +
  `<span role="status" class="flex invisible">${icon("Spinner")}</span></span></div>` +
  `<div class="flex flex-col gap-px px-1">${rows.join("")}</div></div>`;

/** The menu (composer `Yv`) in bb's typeahead popup above the prompt. */
const mentionMenu = (...groups: string[]) =>
  `<div data-promptbox-typeahead-menu="" role="dialog" aria-label="Suggestions" class="absolute -left-px -right-px z-20 bottom-full mb-2">` +
  `<div class="@container/mention-menu flex flex-col overflow-hidden rounded-md border"><div class="max-h-48 min-h-0 overflow-y-auto">` +
  `<div class="pb-1">${groups.join("")}</div></div></div></div>`;

/**
 * The menu's virtualized list (composer `gO`): each row in an absolutely
 * placed slot. bb 0.52 uses it for the commands (`/`) only, its project rows
 * come from `pO`; kept to show the selector does not hang on the list's
 * wrapper.
 */
const virtualMentionMenu = (rows: string[]) =>
  mentionMenu(
    `<div><div class="flex flex-col gap-px px-1"><div class="relative [overflow-anchor:none]">` +
      rows.map((row, index) => `<div class="absolute inset-x-1 flex" style="top:${index * 29}px">${row}</div>`).join("") +
      `</div></div></div>`,
  );

/** Names of a person's projects that read as bb's words. */
const LABEL_LIKE = ["Plan", "Personal", "No project", "Agent chooses", "All projects", "Docs"];

describe.each(REGISTRY)("project names in Settings → Archived threads and the mention menu in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` makes of one of bb's labels the usual way: an entry, a template, or its English. */
  const bbText = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The hint of a person's project `name`: the template's words around the name as written. */
  const nameHint = (name: string) => bbText("Project: Atlas").replace("Atlas", name);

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

  it("translates the words the names are checked against", () => {
    for (const label of ["Unknown project", "Projects"]) expect(bbText(label), label).not.toBe(label);
    expect(LABEL_LIKE.filter((label) => bbText(label) !== label).length).toBeGreaterThan(2);
    expect(bbText("Project: Atlas").split("Atlas")).toHaveLength(2);
  });

  describe("Settings → Archived threads (#288, #289)", () => {
    it.each(LABEL_LIKE)("keeps a person's project %j in its group's header", (name) => {
      start(archivedPage(archivedGroup("group", name, "proj_a1")));
      expect(byId("group").textContent).toBe(name);
    });

    it("translates bb's Personal and bb's Unknown project in a group's header", () => {
      start(
        archivedPage(
          archivedGroup("personal", "Personal", null),
          archivedGroup("unknown", "Unknown project", "proj_gone"),
          archivedGroup("unknown-personal", "Unknown project", null),
        ),
      );
      expect(byId("personal").textContent).toBe(bbText("Personal"));
      expect(byId("unknown").textContent).toBe(bbText("Unknown project"));
      expect(byId("unknown-personal").textContent).toBe(bbText("Unknown project"));
    });

    it("keeps a person's project and Personal apart side by side", () => {
      start(archivedPage(archivedGroup("mine", "Personal", "proj_mine"), archivedGroup("bb", "Personal", null)));
      expect(byId("mine").textContent).toBe("Personal");
      expect(byId("bb").textContent).toBe(bbText("Personal"));
    });

    it("reads the header anew when bb's projects load after its threads", async () => {
      // Before the projects load bb names every group "Unknown project".
      start(archivedPage(archivedGroup("group", "Unknown project", "proj_a1"), archivedGroup("personal", "Unknown project", null)));
      expect(byId("group").textContent).toBe(bbText("Unknown project"));
      byId("group").firstChild!.textContent = "Plan";
      byId("personal").firstChild!.textContent = "Personal";
      await settle();
      expect(byId("group").textContent).toBe("Plan");
      expect(byId("personal").textContent).toBe(bbText("Personal"));
    });

    it.each([1, 2, 3, 4, 5, 11, 12, 21, 22, 25, 101])("translates the count of %i archived threads", async (count) => {
      start(archivedPage(archivedGroup("group", "Plan", "proj_a1"), archivedGroup("personal", "Personal", null)));
      splitCount("group", count);
      splitCount("personal", count);
      await settle();
      const english = `${count} ${count === 1 ? "thread" : "threads"}`;
      expect(bbText(english)).not.toBe(english);
      expect(byId("group-count").textContent).toBe(bbText(english));
      expect(byId("personal-count").textContent).toBe(bbText(english));
      expect(byId("group").textContent).toBe("Plan");
    });

    it("translates the count when bb changes it in place", async () => {
      start(archivedPage(archivedGroup("group", "Plan", "proj_a1", 2)));
      splitCount("group", 2);
      await settle();
      expect(byId("group-count").textContent).toBe(bbText("2 threads"));
      // A thread is unarchived: bb writes the new number and word.
      const [number, , word] = byId("group-count").childNodes;
      number!.textContent = "1";
      word!.textContent = "thread";
      await settle();
      expect(byId("group-count").textContent).toBe(bbText("1 thread"));
    });
  });

  describe("the composer's mention menu (#291)", () => {
    it.each(LABEL_LIKE)("keeps a person's project %j in its row and its hint", (name) => {
      start(mentionMenu(mentionGroup("Projects", [projectRow("row", name)])));
      expect(byId("row-label").textContent).toBe(name);
      expect(byId("row").getAttribute("title")).toBe(nameHint(name));
      expect(byId("heading").textContent).toBe(bbText("Projects"));
    });

    it("keeps the rows in the menu's virtualized layout too", () => {
      start(virtualMentionMenu([projectRow("plan", "Plan"), projectRow("personal", "Personal")]));
      expect(byId("plan-label").textContent).toBe("Plan");
      expect(byId("plan").getAttribute("title")).toBe(nameHint("Plan"));
      expect(byId("personal-label").textContent).toBe("Personal");
      expect(byId("personal").getAttribute("title")).toBe(nameHint("Personal"));
    });

    it("keeps a workspace folder's name, its hint read as before", () => {
      // The parent path (bb's `Hv`): right-to-left, between left-to-right marks.
      const trailing = `<span dir="rtl" class="block w-min max-w-full truncate text-subtle-foreground [flex-shrink:9999]">\u200edocs\u200e</span>`;
      start(mentionMenu(mentionGroup("Folder", [mentionRow("folder", "Folder", "Plan", "Folder: docs/Plan", trailing)])));
      expect(byId("folder-label").textContent).toBe("Plan");
      expect(byId("folder").getAttribute("title")).toBe(bbText("Folder: docs/Plan"));
    });

    it("reads a row anew when bb renames its project", async () => {
      start(mentionMenu(mentionGroup("Projects", [projectRow("row", "Atlas")])));
      byId("row-label").textContent = "Personal";
      byId("row").setAttribute("title", "Project: Personal");
      await settle();
      expect(byId("row-label").textContent).toBe("Personal");
      expect(byId("row").getAttribute("title")).toBe(nameHint("Personal"));
    });

    it("reads a row anew when its icon turns in place, the icon alone", async () => {
      // bb 0.52 keys its rows by the suggestion's kind and id, so this does
      // not happen there; should a later bb reuse a row, a command's row
      // (its hint the command's name) that turns into a project's of the
      // same label is read again by the icon's `data-icon` alone, before
      // any change of its hint, and back.
      start(mentionMenu(mentionGroup("Commands", [mentionRow("row", "Terminal", "Plan", "Plan")])));
      expect(byId("row-label").textContent).toBe(bbText("Plan"));
      byId("row").querySelector("[data-icon]")!.setAttribute("data-icon", "Folder");
      await settle();
      expect(byId("row-label").textContent).toBe("Plan");
      byId("row").setAttribute("title", "Project: Plan");
      await settle();
      expect(byId("row-label").textContent).toBe("Plan");
      expect(byId("row").getAttribute("title")).toBe(nameHint("Plan"));
      byId("row").setAttribute("title", "Plan");
      await settle();
      expect(byId("row-label").textContent).toBe("Plan");
      byId("row").querySelector("[data-icon]")!.setAttribute("data-icon", "Terminal");
      await settle();
      expect(byId("row-label").textContent).toBe(bbText("Plan"));
    });

    it("leaves the same shape outside the mention menu to the usual reading", () => {
      start(`<div>${projectRow("row", "Plan")}</div>`);
      expect(byId("row-label").textContent).toBe(bbText("Plan"));
    });
  });
});

describe("which labels of the mention menu are a name (#291, #295, #303)", () => {
  it.each([
    ["a project", "Folder", "Project: Plan", true],
    ["a workspace folder", "Folder", "Folder: Plan", true],
    ["a section", "SectionAdd", "Section: Plan", true],
    ["a file", "File", "Folder: Plan", true],
    ["an attachment", "Paperclip", "Attachment: Plan", true],
    // A candidate: the translator keeps it where the hint is bb's
    // "<provider>: <label>" (mention-menu-plugins.test.ts).
    ["a plugin's item", "Zap", "Tasks: Plan", true],
  ])("%s (%s, %j) is %s", (_, iconName, title, kept) => {
    document.body.innerHTML = mentionMenu(mentionGroup("Group", [mentionRow("row", iconName, "Plan", title)]));
    expect(byId("row-label").matches(USER_CONTENT_SELECTOR)).toBe(kept);
  });

  it("an archived group's header is a name only when its threads lead into a project", () => {
    document.body.innerHTML = archivedPage(archivedGroup("mine", "Plan", "proj_a1"), archivedGroup("bb", "Personal", null));
    expect(byId("mine").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("bb").matches(USER_CONTENT_SELECTOR)).toBe(false);
  });
});
