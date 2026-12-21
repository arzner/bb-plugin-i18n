// @vitest-environment jsdom
/**
 * The names a person gave in the composer's mention menu (bb 0.52, `@` in
 * the prompt, #295), beyond a project's (#291, archive-mention-names.test.ts):
 *
 * - a section's row (SectionAdd), its hint "Section: <name>";
 * - a file's row (File) and a folder's (Folder) of the workspace or of the
 *   thread's storage, the parent path it trails with (bb's `Hv`, a
 *   `span[dir="rtl"]` between left-to-right marks), its hint "Folder:
 *   <path>" or "Thread storage: <path>";
 * - an attachment's row (Paperclip), its hint "Attachment: <name>";
 * - a thread's row (UserRound): its title, the project it trails with, its
 *   relation badge, its hint "<title> · <project> · <relation>".
 *
 * In every language of the registry the names are kept as written, the
 * hints translated around them, and bb's own words (the group headings,
 * the empty states, the relation) stay translated.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT } from "./dictionaries/index.js";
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
// bb 0.52.0's markup (composer plugin: `pO` the list, `of` a row)
// ---------------------------------------------------------------------------

const LRM = "\u200e";

/** bb's Icon: an `svg` with the icon's name. */
const icon = (name: string) =>
  `<svg aria-hidden="true" data-icon="${name}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground"></svg>`;

/** A row (`of`): the icon, the primary label, an optional trailing part and badge; its `title` bb's hint (`Wv`). */
const row = (id: string, iconName: string, primary: string, title: string, trailing = "", badge = "") =>
  `<button type="button" id="${id}" class="w-full scroll-mt-7 rounded px-2 py-1.5 text-left text-xs hover:bg-state-hover" title="${title}">` +
  `<div class="flex min-w-0 items-center gap-1.5">${icon(iconName)}${primary}${trailing}${badge}</div></button>`;

/** A string primary label. */
const label = (id: string, text: string) => `<span id="${id}-label" class="truncate text-foreground">${text}</span>`;

/** A path's parent (`dO`, bb's `Hv`): right-to-left so it cuts at the start, between left-to-right marks. */
const parentPath = (id: string, path: string) =>
  `<span id="${id}-path" dir="rtl" class="block w-min max-w-full truncate text-subtle-foreground [flex-shrink:9999]">${LRM}${path}${LRM}</span>`;

/** A thread's project (`uO`). */
const projectTrail = (id: string, name: string) =>
  `<span id="${id}-project" class="truncate text-subtle-foreground [flex-shrink:9999]">${name}</span>`;

/** A thread's relation badge (`lO` in `Vv`): one word, or the full and the short word for a narrow menu. */
const badge = (id: string, full: string, short = full) =>
  `<span class="ml-auto shrink-0"><span class="inline-flex items-center rounded border text-xs px-1.5 py-0 bg-secondary">` +
  `<span id="${id}-badge" class="min-w-0 truncate">` +
  (full === short
    ? full
    : `<span id="${id}-full" class="@max-[26rem]/mention-menu:hidden">${full}</span>` +
      `<span id="${id}-short" class="hidden @max-[26rem]/mention-menu:inline">${short}</span>`) +
  `</span></span></span>`;

/** A path's row: Folder for a directory, File for a file; the hint names its source and its path. */
const pathRow = (id: string, path: string, directory: boolean, storage = false) => {
  const at = path.lastIndexOf("/");
  const name = path.slice(at + 1);
  const parent = at === -1 ? "" : path.slice(0, at);
  return row(
    id,
    directory ? "Folder" : "File",
    label(id, name),
    `${storage ? "Thread storage" : "Folder"}: ${path}`,
    parent === "" ? "" : parentPath(id, parent),
  );
};

const sectionRow = (id: string, name: string) => row(id, "SectionAdd", label(id, name), `Section: ${name}`);
const attachmentRow = (id: string, name: string) => row(id, "Paperclip", label(id, name), `Attachment: ${name}`);

/** A thread's row (`fO`): ThreadTitleText, the project, the relation; the hint joins them with " · ". */
const threadRow = (id: string, title: string, project: string | null, relation: string | null, short = relation) =>
  row(
    id,
    "UserRound",
    `<span id="${id}-title" class="bb-thread-title text-foreground">${title}</span>`,
    [title, project, relation].filter((part) => part !== null).join(" \u00b7 "),
    project === null ? "" : projectTrail(id, project),
    relation === null ? "" : badge(id, relation, short!),
  );

/** A group of the menu (`qv`): bb's heading, then its rows. */
const group = (heading: string, rows: string[], id = "heading") =>
  `<div><div class="sticky top-0 z-10 bg-background text-xs text-muted-foreground flex items-center px-3 pb-1 pt-1.5">` +
  `<span class="flex min-w-0 items-center gap-1.5"><span id="${id}">${heading}</span>` +
  `<span role="status" class="flex invisible">${icon("Spinner")}</span></span></div>` +
  `<div class="flex flex-col gap-px px-1">${rows.join("")}</div></div>`;

/** The menu (`Yv`) in bb's typeahead popup above the prompt. */
const menu = (content: string) =>
  `<div data-promptbox-typeahead-menu="" role="dialog" aria-label="Suggestions" class="absolute -left-px -right-px z-20 bottom-full mb-2">` +
  `<div class="@container/mention-menu flex flex-col overflow-hidden rounded-md border"><div class="max-h-48 min-h-0 overflow-y-auto">` +
  `${content}</div></div></div>`;
const list = (...groups: string[]) => menu(`<div class="pb-1">${groups.join("")}</div>`);

/** The menu's notice (`ll`): "No matching mentions", "Type to search mentions". */
const notice = (text: string) =>
  menu(
    `<div class="text-xs flex h-11 items-center justify-between pl-3 pr-1 text-muted-foreground">` +
      `<div id="notice" class="flex min-w-0 items-center gap-2">${text}</div>` +
      `<button type="button" aria-label="Close suggestions">${icon("X")}</button></div>`,
  );

/** Names a person gave that read as bb's words. */
const LABEL_LIKE = ["Plan", "Today", "Personal", "Settings", "Docs"];

/** bb's relations of a thread to the one being written (`Kv`, `sO`). */
const RELATIONS: readonly (readonly [string, string])[] = [
  ["parent", "parent"],
  ["child thread", "child thread"],
  ["same parent", "same parent"],
  ["same environment", "same env"],
];

describe.each(REGISTRY)("names in the composer's mention menu in %s (#295)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` makes of one of bb's labels the usual way: an entry, a template, or its English. */
  const bbText = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** A relation in its badge: "parent" by its context entry (#302), the others by their entries. */
  const relationText = (english: string) =>
    CONTEXT[locale].find((entry) => entry.en === english && entry.value === "mention-relation")?.text ?? bbText(english);
  /** A hint "<prefix>: <name>" in `locale`: the template's words around the name as written. */
  const around = (prefix: string, name: string) => bbText(`${prefix}: Atlas`).replace("Atlas", name);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: user === undefined ? dictionary : dictionaryFor(locale, user),
      templates,
      nameHints: nameHintsFor(locale)!,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it("translates the words the names are checked against", () => {
    expect(LABEL_LIKE.filter((name) => bbText(name) !== name).length).toBeGreaterThan(2);
    for (const prefix of ["Section", "Attachment", "Folder", "Thread storage"]) {
      const hint = bbText(`${prefix}: Atlas`);
      expect(hint, prefix).not.toBe(`${prefix}: Atlas`);
      expect(hint.split("Atlas"), prefix).toHaveLength(2);
    }
  });

  describe("a section's row", () => {
    it.each(LABEL_LIKE)("keeps a section %j, its hint translated around it", (name) => {
      start(list(group("Sections", [sectionRow("row", name)])));
      expect(byId("row-label").textContent).toBe(name);
      expect(byId("row").getAttribute("title")).toBe(around("Section", name));
      expect(byId("heading").textContent).toBe(bbText("Sections"));
    });
  });

  describe("an attachment's row", () => {
    it.each(LABEL_LIKE)("keeps an attachment %j, its hint translated around it", (name) => {
      start(list(group("Attachments", [attachmentRow("row", name)])));
      expect(byId("row-label").textContent).toBe(name);
      expect(byId("row").getAttribute("title")).toBe(around("Attachment", name));
      expect(byId("heading").textContent).toBe(bbText("Attachments"));
    });
  });

  describe("a file's and a folder's row", () => {
    it.each(LABEL_LIKE)("keeps a file %j in a folder of the same name, the path in its hint", (name) => {
      start(list(group("Folder", [pathRow("file", `${name}/${name}`, false), pathRow("top", name, false)])));
      expect(byId("file-label").textContent).toBe(name);
      expect(byId("file-path").textContent).toBe(`${LRM}${name}${LRM}`);
      expect(byId("file").getAttribute("title")).toBe(around("Folder", `${name}/${name}`));
      expect(byId("top-label").textContent).toBe(name);
      expect(byId("top").getAttribute("title")).toBe(around("Folder", name));
      expect(byId("heading").textContent).toBe(bbText("Folder"));
    });

    it.each(LABEL_LIKE)("keeps a folder %j and its parents", (name) => {
      start(list(group("Folder", [pathRow("dir", `docs/${name}/${name}`, true)])));
      expect(byId("dir-label").textContent).toBe(name);
      expect(byId("dir-path").textContent).toBe(`${LRM}docs/${name}${LRM}`);
      expect(byId("dir").getAttribute("title")).toBe(around("Folder", `docs/${name}/${name}`));
    });

    it.each(LABEL_LIKE)("keeps a file %j of the thread's storage", (name) => {
      start(
        list(
          group("Thread storage", [pathRow("file", `${name}/${name}`, false, true), pathRow("dir", name, true, true)]),
        ),
      );
      expect(byId("file-label").textContent).toBe(name);
      expect(byId("file-path").textContent).toBe(`${LRM}${name}${LRM}`);
      expect(byId("file").getAttribute("title")).toBe(around("Thread storage", `${name}/${name}`));
      expect(byId("dir-label").textContent).toBe(name);
      expect(byId("dir").getAttribute("title")).toBe(around("Thread storage", name));
      expect(byId("heading").textContent).toBe(bbText("Thread storage"));
    });
  });

  describe("a thread's row", () => {
    it.each(LABEL_LIKE)("keeps the project %j a thread's row trails with", (name) => {
      start(list(group("Threads", [threadRow("row", name, name, null)])));
      expect(byId("row-title").textContent).toBe(name);
      expect(byId("row-project").textContent).toBe(name);
      // Names only: kept whole, as bb wrote it.
      expect(byId("row").getAttribute("title")).toBe(`${name} \u00b7 ${name}`);
      expect(byId("heading").textContent).toBe(bbText("Threads"));
    });

    it.each(RELATIONS)("translates the relation %j in the badge and the hint, the names as written", (full, short) => {
      start(
        list(group("Threads", [threadRow("row", "Plan", "Plan", full, short), threadRow("bare", "Settings", null, full, short)])),
      );
      expect(byId("row-title").textContent).toBe("Plan");
      expect(byId("row-project").textContent).toBe("Plan");
      expect(relationText(full)).not.toBe(full);
      expect(relationText(short)).not.toBe(short);
      if (full === short) {
        expect(byId("row-badge").textContent).toBe(relationText(full));
      } else {
        expect(byId("row-full").textContent).toBe(relationText(full));
        expect(byId("row-short").textContent).toBe(relationText(short));
      }
      expect(byId("row").getAttribute("title")).toBe(`Plan \u00b7 Plan \u00b7 ${relationText(full)}`);
      expect(byId("bare").getAttribute("title")).toBe(`Settings \u00b7 ${relationText(full)}`);
    });

    it("keeps a thread's title alone as written, also one that reads as a label", () => {
      start(list(group("Threads", [threadRow("row", "Settings", null, null)])));
      expect(byId("row-title").textContent).toBe("Settings");
      expect(byId("row").getAttribute("title")).toBe("Settings");
    });

    it("keeps a hint whole that does not end in what the row shows", () => {
      start(list(group("Threads", [threadRow("row", "Plan", "Plan", "child thread")])));
      byId("row").setAttribute("title", "Plan \u00b7 Docs \u00b7 child thread");
      return settle().then(() => {
        expect(byId("row").getAttribute("title")).toBe("Plan \u00b7 Docs \u00b7 child thread");
      });
    });

    it("keeps the hint whole once the badge is gone and the title is the whole hint", async () => {
      // bb keys a thread's row by the thread: the row stays, and React
      // leaves the hint alone when its English is the same.
      start(list(group("Threads", [threadRow("row", "Plan", null, "child thread")])));
      expect(byId("row").getAttribute("title")).toBe(`Plan \u00b7 ${bbText("child thread")}`);
      byId("row-title").textContent = "Plan \u00b7 child thread";
      byId("row").querySelector("span.ml-auto")!.remove();
      await settle();
      expect(byId("row-title").textContent).toBe("Plan \u00b7 child thread");
      expect(byId("row").getAttribute("title")).toBe("Plan \u00b7 child thread");
    });

    it("translates the relation once its badge comes after the hint", async () => {
      start(list(group("Threads", [threadRow("row", "Plan", "Docs", null)])));
      byId("row").setAttribute("title", "Plan \u00b7 Docs \u00b7 child thread");
      await settle();
      expect(byId("row").getAttribute("title")).toBe("Plan \u00b7 Docs \u00b7 child thread");
      byId("row").firstElementChild!.insertAdjacentHTML("beforeend", badge("row", "child thread"));
      await settle();
      expect(byId("row").getAttribute("title")).toBe(`Plan \u00b7 Docs \u00b7 ${bbText("child thread")}`);
    });

    it("lets the user's own entry for the whole hint win, not for a title alone (#191)", () => {
      const hint = "Plan \u00b7 Docs \u00b7 child thread";
      start(
        list(
          group("Threads", [
            threadRow("custom", "Plan", "Docs", "child thread"),
            threadRow("english", "Plan", "Docs", "same parent"),
            threadRow("bare", "Settings", null, null),
          ]),
        ),
        { [hint]: "My plan", "Plan \u00b7 Docs \u00b7 same parent": "Plan \u00b7 Docs \u00b7 same parent", Settings: "Mine" },
      );
      expect(byId("custom").getAttribute("title")).toBe("My plan");
      expect(byId("english").getAttribute("title")).toBe("Plan \u00b7 Docs \u00b7 same parent");
      expect(byId("bare-title").textContent).toBe("Settings");
      expect(byId("bare").getAttribute("title")).toBe("Settings");
    });

    it("reads the hint anew when bb changes the relation", async () => {
      start(list(group("Threads", [threadRow("row", "Plan", "Plan", "child thread")])));
      expect(byId("row").getAttribute("title")).toBe(`Plan \u00b7 Plan \u00b7 ${bbText("child thread")}`);
      byId("row-badge").textContent = "same parent";
      byId("row").setAttribute("title", "Plan \u00b7 Plan \u00b7 same parent");
      await settle();
      expect(byId("row-badge").textContent).toBe(bbText("same parent"));
      expect(byId("row").getAttribute("title")).toBe(`Plan \u00b7 Plan \u00b7 ${bbText("same parent")}`);
    });
  });

  it("translates the menu's notices", () => {
    for (const text of ["No matching mentions", "Type to search mentions"]) {
      start(notice(text));
      expect(bbText(text)).not.toBe(text);
      expect(byId("notice").textContent).toBe(bbText(text));
      translator!.stop();
    }
  });

  it("reads a row anew when bb renames its section", async () => {
    start(list(group("Sections", [sectionRow("row", "Atlas")])));
    byId("row-label").textContent = "Today";
    byId("row").setAttribute("title", "Section: Today");
    await settle();
    expect(byId("row-label").textContent).toBe("Today");
    expect(byId("row").getAttribute("title")).toBe(around("Section", "Today"));
  });

  it("reads a row anew when its icon turns into a name's in place", async () => {
    // bb 0.52 keys its rows by the suggestion's kind and id; a plugin's
    // item (Zap, its hint kept as written, #303) that turned into a
    // section's row is read again by the icon's `data-icon` alone. A name
    // that ends in another template's words ("{name} actions") reads
    // differently as a section's.
    const name = "QA section actions";
    const hint = `Section: ${name}`;
    expect(bbText(hint)).not.toBe(around("Section", name));
    start(list(group("Sections", [row("row", "Zap", label("row", name), hint)])));
    expect(byId("row-label").textContent).toBe(name);
    expect(byId("row").getAttribute("title")).toBe(hint);
    byId("row").querySelector("[data-icon]")!.setAttribute("data-icon", "SectionAdd");
    await settle();
    expect(byId("row-label").textContent).toBe(name);
    expect(byId("row").getAttribute("title")).toBe(around("Section", name));
    byId("row").querySelector("[data-icon]")!.setAttribute("data-icon", "Zap");
    await settle();
    expect(byId("row-label").textContent).toBe(name);
    expect(byId("row").getAttribute("title")).toBe(hint);
  });

  it("leaves the same shapes outside the mention menu to the usual reading", () => {
    start(`<div>${sectionRow("row", "Today")}${threadRow("thread", "Plan", "Today", null)}</div>`);
    expect(byId("row-label").textContent).toBe(bbText("Today"));
    expect(byId("thread-project").textContent).toBe(bbText("Today"));
  });
});

describe("which slots of the mention menu are a name (#291, #295, #303)", () => {
  const slots = () => ({
    label: byId("row-label").matches(USER_CONTENT_SELECTOR),
    path: document.getElementById("row-path")?.matches(USER_CONTENT_SELECTOR) ?? null,
  });

  it.each([
    ["a project", "Folder", true],
    ["a section", "SectionAdd", true],
    ["a file", "File", true],
    ["an attachment", "Paperclip", true],
    ["a plugin's item", "Zap", true],
    ["a plugin's item with an icon of its own", "Puzzle", true],
  ])("the label of %s (%s): %s", (_, iconName, kept) => {
    document.body.innerHTML = list(group("Group", [row("row", iconName, label("row", "Plan"), "Kind: Plan")]));
    expect(slots().label).toBe(kept);
  });

  it("a path's parent, a thread's project; not its badge", () => {
    document.body.innerHTML = list(
      group("Folder", [pathRow("row", "Plan/Plan", false)], "folder"),
      group("Threads", [threadRow("thread", "Plan", "Plan", "child thread")], "threads"),
    );
    expect(slots()).toEqual({ label: true, path: true });
    expect(byId("thread-project").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("thread-badge").matches(USER_CONTENT_SELECTOR)).toBe(false);
    // A group's heading is a candidate (a plugin's provider's label, #312);
    // the translator reads bb's own (composer-menus.test.ts).
    expect(byId("folder").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("threads").matches(USER_CONTENT_SELECTOR)).toBe(true);
  });

  it("a plugin item's trailing subtitle, as its label (#303)", () => {
    document.body.innerHTML = list(
      group("GitHub", [row("row", "Zap", label("row", "Plan"), "GitHub: Plan", projectTrail("row", "Docs"))]),
    );
    expect(byId("row-label").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("row-project").matches(USER_CONTENT_SELECTOR)).toBe(true);
  });
});
