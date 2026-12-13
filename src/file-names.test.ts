// @vitest-environment jsdom
/**
 * Files' and folders' names where bb 0.52.0 shows them as texts of their own
 * (#204), in every language of the registry: the Info panel's changed files
 * and thread storage, the Diff tab's repository header, a new tab's file
 * search, the folder browser of a project on another machine and the card of
 * a file bb cannot preview. A file named like a label ("Settings",
 * "Changes", "Done") keeps its name; bb's labels beside it are translated;
 * a translation of ours that bb moves there gets its English back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { FILE_NAME_SELECTOR, translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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

/** bb's path component (workspace-route `za`, the Git plugin's `At`): the path between two left-to-right marks. */
const pathText = (path: string, id?: string) =>
  `<span${id === undefined ? "" : ` id="${id}"`} dir="rtl" class="block w-min max-w-full truncate">‎${escape(path)}‎</span>`;

/**
 * A section of the Info panel (plugin-frontend `uf`, the plugin SDK's
 * `experimental_InfoSection`): its header, then its list.
 */
const infoSection = (id: string, label: string, rows: string) =>
  `<section data-info-section="" class="min-w-0">` +
  `<div class="flex min-w-0 items-center"><button id="${id}-header" type="button" aria-expanded="true">${label}</button></div>` +
  `<div id="${id}-body"><ul class="flex flex-col">${rows}</ul></div></section>`;

/**
 * A row of a tree (the plugin SDK's `TreeRow`, plugin-frontend `Kd`, the
 * Git plugin's copy `ct`): the leading icon (an image labelled with
 * `leadingLabel` if one is given), then the name (a button when the row has
 * a target, else a span; both with the row's `title`), its context and its
 * actions.
 */
function treeRow(options: {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly leadingLabel?: string;
  readonly target?: boolean;
  readonly expanded?: boolean;
  readonly dimmed?: boolean;
  readonly context?: string;
  readonly actions?: readonly string[];
}) {
  const { id, name, title, leadingLabel, target = true, expanded, dimmed = false, context, actions = [] } = options;
  const leading = leadingLabel
    ? `<span role="img" aria-label="${escape(leadingLabel)}" id="${id}-status" class="flex size-5 shrink-0 items-center justify-center relative z-10" data-state="closed"><svg aria-hidden="true"></svg></span>`
    : `<span class="flex size-5 shrink-0 items-center justify-center"><svg aria-hidden="true"></svg></span>`;
  const text = dimmed ? `<span id="${id}-dimmed" class="text-subtle-foreground">${escape(name)}</span>` : escape(name);
  const nameElement = target
    ? `<button id="${id}" type="button" title="${escape(title)}"${expanded === undefined ? "" : ` aria-expanded="${expanded}"`} class="relative z-10 min-w-0 truncate text-left text-xs leading-5 text-foreground">${text}</button>`
    : `<span id="${id}" title="${escape(title)}" class="min-w-0 truncate text-xs leading-5 text-foreground">${text}</span>`;
  return (
    `<li class="group relative flex h-6 items-center gap-1.5" style="--tree-depth: 0">` +
    leading +
    `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2">` +
    nameElement +
    (context === undefined ? "" : pathText(context, `${id}-context`)) +
    actions
      .map((label, index) => `<button id="${id}-action-${index}" type="button" aria-label="${escape(label)}" data-state="closed"><svg aria-hidden="true"></svg></button>`)
      .join("") +
    `</span></li>`
  );
}

/** The Git plugin's changed file (`Pi`): its status as the labelled icon, its base name, its folder. */
const changedFile = (id: string, path: string, status = "Modified") => {
  const slash = path.lastIndexOf("/");
  return treeRow({
    id,
    name: path.slice(slash + 1),
    title: `${status} · ${path}`,
    leadingLabel: status,
    context: slash <= 0 ? undefined : `${path.slice(0, slash)}/`,
    actions: ["Open file in tab"],
  });
};

/** The thread storage's file (ThreadInfoEntries): "Open <path>". */
const storageFile = (id: string, path: string) =>
  treeRow({ id, name: path.slice(path.lastIndexOf("/") + 1), title: `Open ${path}`, actions: ["Open file in tab"] });

/** The thread storage's folder: its name dimmed, the path as the title; no target while searching. */
const storageFolder = (id: string, path: string, searching = false) =>
  treeRow({ id, name: path.slice(path.lastIndexOf("/") + 1), title: path, dimmed: true, target: !searching, expanded: searching ? undefined : false });

/** The thread storage's "N more" (plugin-frontend `of`). */
const moreRow = (id: string, label: string) =>
  `<li class="relative"><button id="${id}" type="button" aria-expanded="false"><span><svg aria-hidden="true"></svg></span>${label}</button></li>`;

/** The Diff tab's header of a repository (`jl`), when the diff spans several. */
const repoHeader = (id: string, name: string, files: string) =>
  `<div class="flex min-w-0 items-baseline gap-2 pt-2 pb-1.5" title="/home/me/${escape(name)}" data-repo-header="/home/me/${escape(name)}">` +
  `<span id="${id}" class="min-w-0 truncate text-xs font-semibold text-foreground">${escape(name)}</span>` +
  `<span id="${id}-count" class="shrink-0 text-xs text-muted-foreground">${files}</span></div>`;

/** A result of a new tab's file search (NewTabPage `ze`): a file of the folder or of the thread storage. */
const suggestion = (id: string, source: "workspace" | "thread-storage", path: string) => {
  const slash = path.lastIndexOf("/");
  return (
    `<button type="button" id="file-search-result-${source}-${encodeURIComponent(path)}" data-panel-new-tab-item="" role="option" aria-selected="false" title="${source === "workspace" ? "Folder" : "Thread storage"}: ${escape(path)}">` +
    `<div class="flex min-w-0 items-center gap-1.5"><svg aria-hidden="true"></svg>` +
    `<span id="${id}" class="truncate">${escape(path.slice(slash + 1))}</span>` +
    (slash <= 0 ? "" : pathText(path.slice(0, slash))) +
    `</div></button>`
  );
};

/** A path on the machine (`J`) or a recent file (`Y`, with bb's time and its "open"): the button's title is the path. */
const pathRow = (id: string, kind: "host" | "recent", path: string) =>
  `<button type="button" id="file-search-result-${kind === "host" ? "host" : "recent-workspace"}-${encodeURIComponent(path)}" data-panel-new-tab-item="" role="option" aria-selected="false" title="${escape(path)}">` +
  `<span class="flex shrink-0 items-center justify-center"><svg aria-hidden="true"></svg></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5"><span id="${id}" class="truncate text-foreground">${escape(path.slice(path.lastIndexOf("/") + 1))}</span></span>` +
  (kind === "recent"
    ? `<span class="ml-auto flex shrink-0 items-center justify-end"><span class="whitespace-nowrap text-muted-foreground text-xs">2h</span>` +
      `<span class="items-center gap-1 text-subtle-foreground text-xs hidden group-hover:flex" aria-hidden="true"><svg aria-hidden="true"></svg>open</span></span>`
    : "") +
  `</button>`;

/** One of bb's actions in the same list (`Be`). */
const actionRow = (id: string, label: string) =>
  `<button type="button" id="${id}" data-panel-new-tab-item="" role="option" aria-selected="false">` +
  `<span class="flex shrink-0 items-center justify-center"><svg aria-hidden="true"></svg></span>` +
  `<span id="${id}-label" class="min-w-0 flex-1 truncate text-foreground">${label}</span></button>`;

/** The folder browser of a project on another machine (RemotePathBrowser): virtualized rows. */
const browserFile = (id: string, name: string, index: number) =>
  `<li data-index="${index}" class="absolute left-0 flex w-full items-center gap-2 px-2 py-1 text-sm text-muted-foreground">` +
  `<svg aria-hidden="true"></svg><span id="${id}" class="min-w-0 truncate" title="${escape(name)}">${escape(name)}</span></li>`;
const browserFolder = (id: string, name: string, index: number) =>
  `<li data-index="${index}" class="absolute left-0 w-full"><button type="button" class="flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-sm">` +
  `<svg aria-hidden="true"></svg><span id="${id}" class="min-w-0 truncate" title="${escape(name)}">${escape(name)}</span><svg aria-hidden="true"></svg></button></li>`;

/** The card of a file bb cannot preview (FilePreview `Be`): its name, type and size, why, and the link that downloads it. */
const unsupportedFile = (name: string) =>
  `<div class="flex flex-col items-center gap-4 px-6 py-12 text-center">` +
  `<div class="flex size-12 items-center justify-center rounded-lg"><svg aria-hidden="true"></svg></div>` +
  `<div class="flex max-w-full min-w-0 flex-col gap-1"><p id="preview-name" class="truncate text-sm font-medium text-foreground">${escape(name)}</p>` +
  `<p class="text-xs text-muted-foreground">application/octet-stream · 1 KB</p></div>` +
  `<p id="preview-reason" class="text-sm text-muted-foreground">This file type can't be previewed.</p>` +
  `<a id="preview-download" href="/files/x" download="${escape(name)}"><svg aria-hidden="true"></svg>Download</a></div>`;

// ---------------------------------------------------------------------------

/** Names that read like labels: keys in every language. */
const NAMES = ["Settings", "Changes", "Done"];

describe.each(REGISTRY)("files' names in %s (#204)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has the labels the places are tested with", () => {
    for (const key of [
      ...NAMES,
      "Modified",
      "Added",
      "Open file in tab",
      "Uncommitted files",
      "Files changed",
      "Thread storage",
      "3 more",
      "2 files",
      "Start terminal",
      "Open browser",
      "This folder is empty.",
      "This file type can't be previewed.",
      "Download",
    ]) {
      expect(bbLabel(key), key).not.toBe(key);
    }
  });

  describe("the Info panel", () => {
    it("keeps a changed file's name and translates its status and bb's labels", () => {
      start(
        infoSection(
          "uncommitted",
          "Uncommitted files",
          NAMES.map((name, index) => changedFile(`f${index}`, index === 0 ? name : `docs/${name}`, index === 2 ? "Added" : "Modified")).join(""),
        ),
      );
      NAMES.forEach((name, index) => {
        expect(byId(`f${index}`).textContent, name).toBe(name);
        expect(byId(`f${index}`).matches(FILE_NAME_SELECTOR), name).toBe(true);
        expect(byId(`f${index}-action-0`).getAttribute("aria-label"), name).toBe(bbLabel("Open file in tab"));
      });
      expect(byId("f0").getAttribute("title")).toBe("Modified · Settings");
      expect(byId("f0-status").getAttribute("aria-label")).toBe(bbLabel("Modified"));
      expect(byId("f2-status").getAttribute("aria-label")).toBe(bbLabel("Added"));
      expect(byId("f1-context").textContent).toBe("‎docs/‎");
      expect(byId("uncommitted-header").textContent).toBe(bbLabel("Uncommitted files"));
    });

    it("keeps a thread storage's file and folder, also while searching, and translates bb's labels", () => {
      start(
        infoSection(
          "storage",
          "Thread storage",
          storageFile("file", "Settings") +
            storageFile("nested", "notes/Changes") +
            storageFolder("folder", "Done") +
            storageFolder("found", "notes/Settings", true) +
            moreRow("more", "3 more"),
        ),
      );
      expect(byId("file").textContent).toBe("Settings");
      expect(byId("file").getAttribute("title")).toBe("Open Settings");
      expect(byId("file-action-0").getAttribute("aria-label")).toBe(bbLabel("Open file in tab"));
      expect(byId("nested").textContent).toBe("Changes");
      expect(byId("folder").textContent).toBe("Done");
      expect(byId("folder").getAttribute("title")).toBe("Done");
      expect(byId("found").textContent).toBe("Settings");
      expect(byId("found").getAttribute("title")).toBe("notes/Settings");
      expect(byId("more").textContent).toBe(bbLabel("3 more"));
      expect(byId("storage-header").textContent).toBe(bbLabel("Thread storage"));
    });

    it("translates a tree row of another kind: a commit, a plugin's row, a row outside the Info panel", () => {
      start(
        infoSection(
          "commits",
          "Files changed",
          treeRow({ id: "commit", name: "Settings", title: "Settings", actions: ["Open file in tab"] }) +
            treeRow({ id: "plugin", name: "Done", title: "Open the list", target: false }) +
            treeRow({ id: "group", name: "Changes", title: "Changes", expanded: true }),
        ) + `<ul>${changedFile("loose", "Settings")}${storageFile("outside", "Done")}</ul>`,
      );
      expect(byId("commit").textContent).toBe(bbLabel("Settings"));
      expect(byId("plugin").textContent).toBe(bbLabel("Done"));
      expect(byId("group").textContent).toBe(bbLabel("Changes"));
      expect(byId("loose").textContent).toBe(bbLabel("Settings"));
      expect(byId("outside").textContent).toBe(bbLabel("Done"));
    });
  });

  it("keeps a repository's name above its files in the Diff tab, and translates its count", () => {
    start(repoHeader("repo", "Settings", "2 files") + `<div><span id="plain" class="min-w-0 truncate">Settings</span></div>`);
    expect(byId("repo").textContent).toBe("Settings");
    expect(byId("repo-count").textContent).toBe(bbLabel("2 files"));
    expect(byId("plain").textContent).toBe(bbLabel("Settings"));
  });

  describe("a new tab's file search", () => {
    it("keeps each result's name and a path's hint, and translates bb's actions", () => {
      start(
        `<div role="listbox">` +
          actionRow("file-search-result-open-browser", "Open browser") +
          actionRow("file-search-result-start-terminal", "Start terminal") +
          pathRow("host", "host", "/home/me/Settings") +
          suggestion("workspace", "workspace", "Settings") +
          suggestion("nested", "workspace", "docs/Changes") +
          suggestion("storage", "thread-storage", "Done") +
          pathRow("recent", "recent", "Settings") +
          `</div>`,
      );
      expect(byId("file-search-result-open-browser-label").textContent).toBe(bbLabel("Open browser"));
      expect(byId("file-search-result-start-terminal-label").textContent).toBe(bbLabel("Start terminal"));
      expect(byId("host").textContent).toBe("Settings");
      expect(byId("workspace").textContent).toBe("Settings");
      expect(byId("nested").textContent).toBe("Changes");
      expect(byId("storage").textContent).toBe("Done");
      expect(byId("recent").textContent).toBe("Settings");
      // The recent file's hint is its path, which reads like a key here.
      expect(byId("recent").closest("button")!.getAttribute("title")).toBe("Settings");
      expect(byId("host").closest("button")!.getAttribute("title")).toBe("/home/me/Settings");
    });

    it("translates a label of bb's in a button that is no result", () => {
      start(
        `<button type="button" id="other" title="Settings"><span class="flex"><span id="other-label" class="truncate text-foreground">Settings</span></span></button>`,
      );
      expect(byId("other-label").textContent).toBe(bbLabel("Settings"));
      expect(byId("other").getAttribute("title")).toBe(bbLabel("Settings"));
    });
  });

  it("keeps a file's and a folder's name in the folder browser, and translates a toast's label", () => {
    start(
      `<ul class="relative">${browserFolder("folder", "Settings", 0)}${browserFile("file", "Changes", 1)}</ul>` +
        `<p id="empty">This folder is empty.</p>` +
        `<ol><li data-sonner-toast="" data-index="0"><span id="toast" title="Settings">Settings</span></li></ol>`,
    );
    expect(byId("folder").textContent).toBe("Settings");
    expect(byId("folder").getAttribute("title")).toBe("Settings");
    expect(byId("file").textContent).toBe("Changes");
    expect(byId("empty").textContent).toBe(bbLabel("This folder is empty."));
    expect(byId("toast").textContent).toBe(bbLabel("Settings"));
  });

  it("keeps the name of a file bb cannot preview, and translates the card's labels", () => {
    start(unsupportedFile("Settings") + `<div><div><p id="other" class="font-medium">Settings</p></div></div>`);
    expect(byId("preview-name").textContent).toBe("Settings");
    expect(byId("preview-reason").textContent).toBe(bbLabel("This file type can't be previewed."));
    expect(byId("preview-download").textContent).toBe(bbLabel("Download"));
    expect(byId("other").textContent).toBe(bbLabel("Settings"));
  });

  it("leaves a path bb shows through its path component as it is", () => {
    start(`<div>${pathText("Settings", "path")}</div>`);
    expect(byId("path").textContent).toBe("‎Settings‎");
  });

  it("gives a translation of ours its English back when bb moves it into a file's name", async () => {
    start(infoSection("uncommitted", "Uncommitted files", changedFile("file", "notes.md")) + `<p><span id="loose">Settings</span></p>`);
    const loose = byId("loose").firstChild as Text;
    expect(loose.data).toBe(bbLabel("Settings"));
    byId("file").replaceChildren(loose);
    await settle();
    expect(byId("file").textContent).toBe("Settings");
  });

  it("collects none of the names as missing", () => {
    const instance = start(
      infoSection("uncommitted", "Uncommitted files", changedFile("file", "Release checklist")) +
        infoSection("storage", "Thread storage", storageFile("stored", "Meeting minutes")) +
        `<div role="listbox">${suggestion("found", "workspace", "Draft proposal")}</div>`,
      { collectMissing: true },
    );
    const missing = instance.missingStrings().map(({ text }) => text);
    for (const name of ["Release checklist", "Meeting minutes", "Draft proposal"]) expect(missing).not.toContain(name);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(infoSection("uncommitted", "Uncommitted files", changedFile("file", "Settings")) + pathRow("recent", "recent", "Done"));
    translator!.stop();
    translator = null;
    expect(byId("uncommitted-header").textContent).toBe("Uncommitted files");
    expect(byId("file-status").getAttribute("aria-label")).toBe("Modified");
    expect(byId("file").textContent).toBe("Settings");
    expect(byId("recent").closest("button")!.getAttribute("title")).toBe("Done");
  });
});

it("finds every file name of these places in bb's selector of names", () => {
  expect(USER_CONTENT_SELECTOR.includes(FILE_NAME_SELECTOR)).toBe(true);
});
