// @vitest-environment jsdom
/**
 * Two small labels of bb 0.52 in every language of the registry:
 *
 * - The hover hint "open" of a recent file in a new tab's file search and
 *   of a recent page in a browser tab (`launcherRow` `h`: an arrow icon,
 *   `ArrowUpRight`, and the word, in place of the time; #212). A context
 *   entry next to that icon translates it; a lowercase "open" anywhere else
 *   (the GitHub plugin's state badge, a search qualifier) stays as bb wrote
 *   it.
 * - "Open file" and "Show full diff" in the Git plugin's Diff tab, which bb
 *   writes through its path component between two left-to-right marks
 *   (`Mg` with a `displayName`, #215): translated inside the marks while the
 *   last part of the button's `title`, the path, is no file called like the
 *   label; a path in the same component stays as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { PATH_COMPONENT_LABELS, PATH_MARK, pathComponentLabel } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const byId = (id: string) => document.getElementById(id)!;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** bb's icon: an `svg` whose root carries the icon's name. */
const icon = (name: string, extra = "") => `<svg data-icon="${name}" data-icon-root="" aria-hidden="true"${extra}></svg>`;

/**
 * The time and the hover hint at the end of a launcher row (`launcherRow`
 * `h`): the time, hidden while the row is hovered or active, and the hint,
 * shown instead.
 */
const hint = (id: string) =>
  `<span class="ml-auto flex shrink-0 items-center justify-end">` +
  `<span class="whitespace-nowrap text-muted-foreground group-hover:hidden">2m</span>` +
  `<span id="${id}" class="items-center gap-1 text-subtle-foreground hidden group-hover:flex" aria-hidden="true">` +
  `${icon("ArrowUpRight", ' class="size-3"')}open</span></span>`;

/** A recent file in a new tab's file search (NewTabPage), its name and folder, then the hint. */
const recentFile = (id: string, name: string, folder: string) =>
  `<button type="button" id="file-search-result-recent-${id}" title="${escape(`${folder}/${name}`)}" class="group flex w-full min-w-0 items-center gap-1.5">` +
  `<span class="flex shrink-0 items-center justify-center">${icon("File")}</span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5"><span id="${id}-name" class="truncate text-foreground">${escape(name)}</span>` +
  `<span dir="rtl" class="block w-min max-w-full truncate text-muted-foreground">${PATH_MARK}${escape(folder)}${PATH_MARK}</span></span>` +
  hint(`${id}-hint`) +
  `</button>`;

/** A recent page in a browser tab's start page (BrowserTabDeck): its title and address, then the hint. */
const recentPage = (id: string) =>
  `<button type="button" title="https://example.com/docs" class="group flex w-full min-w-0 items-center gap-1.5">` +
  `<span class="flex shrink-0 items-center justify-center">${icon("Globe")}</span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5"><span class="truncate text-foreground">Docs</span>` +
  `<span class="truncate font-mono text-muted-foreground">example.com/docs</span></span>` +
  hint(`${id}-hint`) +
  `</button>`;

/** The GitHub plugin's state badge (`El`): a colored dot and the state, lowercase. */
const stateBadge = (id: string, state: string) =>
  `<div class="inline-flex items-center rounded-md border gap-1.5 font-normal"><span class="size-2 shrink-0 rounded-full bg-green-500"></span><span id="${id}">${state}</span></div>`;

/**
 * The Git plugin's path component on a button (`Mg` with `onClick`): the
 * path as the button's `title`, the label or the path between two
 * left-to-right marks in a `span[dir="rtl"]`.
 */
const pathButton = (id: string, path: string, shown: string) =>
  `<button type="button" id="${id}-button" class="min-w-0 text-left text-xs leading-5 inline-flex items-center gap-1 underline-offset-2 hover:underline text-xs underline underline-offset-4" title="${escape(path)}">` +
  `<span id="${id}" dir="rtl" class="block w-min max-w-full truncate">${PATH_MARK}${escape(shown)}${PATH_MARK}</span></button>`;

/** The Diff tab's notice with its link (`Ul`, `Ws` of the Git plugin's shared chunk). */
const notice = (id: string, sentence: string, path: string, label: string) =>
  `<div class="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-xs text-muted-foreground"><span>${escape(sentence)}</span>${pathButton(id, path, label)}</div>`;

const marked = (text: string) => `${PATH_MARK}${text}${PATH_MARK}`;

// ---------------------------------------------------------------------------

describe("pathComponentLabel", () => {
  it("reads bb's labels between the marks where the path is no file named like them", () => {
    expect(pathComponentLabel(marked("Open file"), "src/big.ts")).toBe("Open file");
    expect(pathComponentLabel(marked("Show full diff"), "C:\\repo\\big.ts")).toBe("Show full diff");
    // A folder of that name holds the file; the file is no label.
    expect(pathComponentLabel(marked("Open file"), "Open file/test.bin")).toBe("Open file");
    expect(pathComponentLabel(marked("Show full diff"), "docs/Show full diff/notes.md")).toBe("Show full diff");
    expect(PATH_COMPONENT_LABELS).toEqual(["Open file", "Show full diff"]);
  });

  it.each([
    ["a file named like the label", marked("Open file"), "Open file"],
    ["such a file in a folder", marked("Open file"), "docs/Open file"],
    ["a folder named like the label, as a path of its own", marked("Show full diff"), "docs/Show full diff/"],
    ["a Windows path", marked("Open file"), "C:\\repo\\Open file"],
    ["another key between the marks", marked("Settings"), "docs/Settings"],
    ["the label without marks", "Open file", "src/big.ts"],
    ["the label with one mark", `${PATH_MARK}Open file`, "src/big.ts"],
    ["the label with spaces inside the marks", marked(" Open file "), "src/big.ts"],
    ["the marks alone", marked(""), "src/big.ts"],
  ])("is null for %s", (_name, text, path) => {
    expect(pathComponentLabel(text, path)).toBeNull();
  });
});

describe.each(REGISTRY)("bb's small labels in %s (#212, #215)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const context = contextFor(locale);
  const openEntry = context?.entriesFor("open").find((entry) => entry.condition === "siblingIcon");

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      context,
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  describe("the hover hint \"open\" (#212)", () => {
    it("has an entry next to bb's arrow icon, and no general one", () => {
      expect(openEntry).toMatchObject({ en: "open", value: "ArrowUpRight" });
      expect(openEntry!.text).not.toBe("open");
      expect(dictionary.open).toBeUndefined();
    });

    it("translates the hint of a recent file and of a recent page, and keeps the file's name", () => {
      start(recentFile("f", "Settings", "docs") + recentPage("p"));
      expect(byId("f-hint").textContent).toBe(openEntry!.text);
      expect(byId("p-hint").textContent).toBe(openEntry!.text);
      expect(byId("f-name").textContent).toBe("Settings");
      expect(byId("file-search-result-recent-f").getAttribute("title")).toBe("docs/Settings");
    });

    it("keeps a lowercase \"open\" anywhere else", () => {
      start(
        stateBadge("badge", "open") +
          `<span id="arrow">${icon("ArrowUp")}open</span>` +
          `<span id="plain">open</span>` +
          `<span id="text">ArrowUpRight</span><span id="beside">open</span>` +
          // The Tasks plugin's dispatch target: the arrow, then the linked
          // project's name in a span of its own (a project named "open").
          `<button type="button" aria-label="Edit dispatch target">${icon("ArrowUpRight", ' class="size-3.5 shrink-0"')}` +
          `<span id="project" class="truncate" title="proj_1">open</span></button>`,
      );
      for (const id of ["badge", "arrow", "plain", "beside", "project"]) expect(byId(id).textContent, id).toBe("open");
    });

    it("gives the hint its English back when bb moves it away from the icon, and translates it beside the icon again", async () => {
      start(recentFile("f", "Notes", "docs") + `<p id="away"></p>`);
      const word = byId("f-hint").lastChild as Text;
      expect(word.data).toBe(openEntry!.text);
      byId("away").append(word);
      await settle();
      expect(byId("away").textContent).toBe("open");
      byId("f-hint").append(word);
      await settle();
      expect(byId("f-hint").textContent).toBe(openEntry!.text);
    });

    it("puts bb's English back when translation is turned off", () => {
      start(recentFile("f", "Notes", "docs"));
      translator!.stop();
      translator = null;
      expect(byId("f-hint").textContent).toBe("open");
    });

    it("lets the user's own entry for \"open\" win", () => {
      start(recentFile("f", "Notes", "docs") + stateBadge("badge", "open"), {
        dictionary: dictionaryFor(locale, { open: "OPEN!" }),
        context: contextFor(locale, { open: "OPEN!" }),
      });
      expect(byId("f-hint").textContent).toBe("OPEN!");
      expect(byId("badge").textContent).toBe("OPEN!");
    });
  });

  describe("\"Open file\" and \"Show full diff\" in bb's path component (#215)", () => {
    const label = (english: string) => {
      const translation = dictionary[english];
      expect(translation, english).toBeTruthy();
      expect(translation, english).not.toBe(english);
      return translation!;
    };

    it("translates bb's labels inside the marks and keeps the path in the button's hint", () => {
      start(
        notice("large", "Too large to display (", "src/big.ts", "Open file") +
          notice("binary", "No renderable diff for this file.", "assets/logo.bin", "Open file") +
          notice("truncated", "This diff was truncated for display.", "src/app.ts", "Show full diff"),
      );
      expect(byId("large").textContent).toBe(marked(label("Open file")));
      expect(byId("binary").textContent).toBe(marked(label("Open file")));
      expect(byId("truncated").textContent).toBe(marked(label("Show full diff")));
      expect(byId("large-button").getAttribute("title")).toBe("src/big.ts");
      expect(byId("truncated-button").getAttribute("title")).toBe("src/app.ts");
    });

    it("translates the label of a file in a folder named like it", () => {
      start(
        notice("binary", "No renderable diff for this file.", "Open file/test.bin", "Open file") +
          notice("deep", "This diff was truncated for display.", "a/Show full diff/b/app.ts", "Show full diff"),
      );
      expect(byId("binary").textContent).toBe(marked(label("Open file")));
      expect(byId("deep").textContent).toBe(marked(label("Show full diff")));
    });

    it("lets an entry for the text as bb wrote it, marks included, win: a user's translation, or English kept", () => {
      start(pathButton("own", "src/big.ts", "Open file") + pathButton("kept", "src/app.ts", "Show full diff"), {
        dictionary: dictionaryFor(locale, { [marked("Open file")]: "Inspect", [marked("Show full diff")]: marked("Show full diff") }),
      });
      expect(byId("own").textContent).toBe("Inspect");
      expect(byId("kept").textContent).toBe(marked("Show full diff"));
    });

    it("keeps a file named like a label, and every path the component shows", () => {
      start(
        pathButton("root", "Open file", "Open file") +
          pathButton("nested", "docs/Open file", "Open file") +
          pathButton("folder", "docs/Show full diff/", "Show full diff") +
          pathButton("windows", "C:\\repo\\Open file", "Open file") +
          pathButton("settings", "Settings", "Settings") +
          pathButton("path", "docs/Settings", "docs/Settings") +
          // The component without a button (a diff header): its `title` is the path too.
          `<span id="header" dir="rtl" class="block w-min max-w-full truncate" title="src/big.ts">${marked("Open file")}</span>`,
      );
      expect(byId("root").textContent).toBe(marked("Open file"));
      expect(byId("nested").textContent).toBe(marked("Open file"));
      expect(byId("folder").textContent).toBe(marked("Show full diff"));
      expect(byId("windows").textContent).toBe(marked("Open file"));
      expect(byId("settings").textContent).toBe(marked("Settings"));
      expect(byId("path").textContent).toBe(marked("docs/Settings"));
      expect(byId("header").textContent).toBe(marked("Open file"));
      for (const id of ["root", "settings", "path"]) {
        expect(byId(`${id}-button`).getAttribute("title"), id).toBe(byId(id).textContent!.slice(1, -1));
      }
    });

    it("reads only the component's own shape: one span, one text, in the button", () => {
      start(
        `<button id="two" title="src/big.ts"><span dir="rtl">${marked("Open file")}</span><span>x</span></button>` +
          `<button id="split" title="src/big.ts"><span dir="rtl">${PATH_MARK}Open file<b></b>${PATH_MARK}</span></button>` +
          `<button id="ltr" title="src/big.ts"><span>${marked("Open file")}</span></button>`,
      );
      expect(byId("two").firstElementChild!.textContent).toBe(marked("Open file"));
      expect(byId("split").firstElementChild!.textContent).toBe(`${PATH_MARK}Open file${PATH_MARK}`);
      expect(byId("ltr").textContent).toBe(marked("Open file"));
    });

    it("gives a label its English back when bb moves it into a file named like it", async () => {
      start(pathButton("link", "src/big.ts", "Open file") + pathButton("file", "Open file", "Open file"));
      const text = byId("link").firstChild as Text;
      expect(text.data).toBe(marked(label("Open file")));
      byId("file").replaceChildren(text);
      await settle();
      expect(byId("file").textContent).toBe(marked("Open file"));
    });

    it("puts bb's English back when translation is turned off, and collects no label as missing", () => {
      const instance = start(pathButton("link", "src/big.ts", "Show full diff") + pathButton("path", "docs/Notes", "docs/Notes"), {
        collectMissing: true,
      });
      const missing = instance.missingStrings().map(({ text }) => text);
      expect(missing.filter((text) => text.includes(PATH_MARK))).toEqual([]);
      translator!.stop();
      translator = null;
      expect(byId("link").textContent).toBe(marked("Show full diff"));
    });
  });
});
