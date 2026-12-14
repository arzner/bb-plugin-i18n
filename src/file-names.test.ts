// @vitest-environment jsdom
/**
 * Files' and folders' names where bb 0.52.0 shows them as texts of their own
 * (#204), in every language of the registry: the Info panel's changed files
 * and thread storage, the Diff tab's repository header, a new tab's file
 * search, the folder browser of a project on another machine (its list and
 * the path above it), the card of a file bb cannot preview, a file
 * preview's tab, the path in the hint of bb's path component, and the
 * Monaco editor's file list (#225). A file
 * named like a label ("Settings", "Changes", "Done") keeps its name; bb's
 * labels beside it are translated; a translation of ours that bb moves
 * there gets its English back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { FILE_NAME_SELECTOR, MONACO_FILE_ROW_SELECTOR, translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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

/** One of bb's icons (`data-icon` its name). */
const icon = (name: string) => `<svg data-icon="${name}" data-icon-root="" aria-hidden="true"></svg>`;

/**
 * The bar above the folder browser's list (RemotePathBrowser): "Go to
 * parent folder" (`ArrowUp`), the path's folders, a button each after a
 * chevron (the first one a menu of the machine's drives where it has
 * several), "New folder" (`FolderPlus`) and "Edit path" (`Edit`).
 */
function pathBar(id: string, folders: readonly string[], options: { readonly drives?: boolean; readonly edit?: boolean } = {}) {
  const { drives = false, edit = true } = options;
  const button = (label: string, iconName: string) =>
    `<button type="button" class="inline-flex items-center justify-center size-7 shrink-0" aria-label="${label}">${icon(iconName)}</button>`;
  const crumbs = folders
    .map((folder, index) => {
      const chevron = index > 0 ? icon("ChevronRight") : "";
      const crumb =
        index === 0 && drives
          ? `<button type="button" id="${id}-${index}" aria-haspopup="menu" aria-expanded="false" data-state="closed" class="flex items-center gap-0.5 rounded px-1 py-0.5">${escape(folder)}${icon("ChevronDown")}</button>`
          : `<button type="button" id="${id}-${index}" class="rounded px-1 py-0.5${index === folders.length - 1 ? " font-medium text-foreground" : ""}">${escape(folder)}</button>`;
      return `<span class="flex items-center">${chevron}${crumb}</span>`;
    })
    .join("");
  return (
    `<div id="${id}" class="flex items-center gap-1 border-b px-1.5 py-1">` +
    button("Go to parent folder", "ArrowUp") +
    `<div class="flex min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap text-xs text-muted-foreground">${crumbs}</div>` +
    button("New folder", "FolderPlus") +
    (edit ? button("Edit path", "Edit") : "") +
    `</div>`
  );
}

/**
 * A tab of the panel beside a thread (`tab-pill`): the select button with
 * the tab's icon, its label (`title` the label, a file of a folder's
 * followed by its workspace and source) and its status, and the close
 * button. The full strip (ThreadSecondaryPanel `bt`) widens the select
 * button's gap for a touch's close button only for a file preview; the
 * compact strip does so for every tab and adds a gap of its own, here
 * without bb's class merging, which drops the first gap there.
 */
function tabPill(id: string, label: string, options: { readonly preview: boolean; readonly compact?: boolean; readonly status?: string }) {
  const { preview, compact = false, status } = options;
  const gaps = compact
    ? "pl-1.5 pr-2 max-md:pointer-coarse:pl-3.5 px-2 max-md:pointer-coarse:pl-9"
    : `pl-1.5 pr-2${preview ? " max-md:pointer-coarse:pl-3.5" : ""}`;
  const title = status === undefined ? label : `${label} (${status})`;
  return (
    `<div data-tab-pill="" class="group/tab-pill relative inline-flex h-7 shrink-0 items-center rounded-md">` +
    `<button type="button" aria-pressed="false" class="flex h-full min-w-0 items-center rounded-md ${gaps}">` +
    `<span class="inline-flex size-4 shrink-0 items-center justify-center mr-1.5">${icon("File")}</span>` +
    `<span id="${id}" class="truncate ${compact ? "max-w-full" : "max-w-[160px]"}" title="${escape(title)}">${escape(label)}</span>` +
    (status === undefined || compact ? "" : `<span class="ml-1 shrink-0 text-muted-foreground">(${escape(status)})</span>`) +
    `</button>` +
    `<button type="button" aria-label="Close ${escape(label)}" data-tab-pill-close="true" class="absolute left-1 top-1/2">` +
    `<span class="inline-flex size-full items-center justify-center rounded-sm">${icon("X")}</span></button></div>`
  );
}

/**
 * A path in a diff's header (the Git plugin's `Mg`, TimelineFileDiffBlock):
 * bb's path component, `title` the path, in a button where the path opens
 * the file (its text then the path, or bb's label, "Open file").
 */
const diffPath = (id: string, path: string, label?: string) =>
  `<button type="button" id="${id}" class="min-w-0 text-left text-xs leading-5 inline-flex items-center gap-1" title="${escape(path)}">` +
  `${pathText(label ?? path)}</button>`;
/** A renamed file's old path in a diff's header: the path component itself with a `title`. */
const oldPath = (id: string, path: string) =>
  `<span id="${id}" dir="rtl" class="block w-min max-w-full truncate min-w-0 font-mono text-xs leading-5" title="${escape(path)}">‎${escape(path)}‎</span>`;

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
/**
 * The Monaco editor's file list (builtin-plugins/monaco-editor `It`): a row
 * per file or folder, a button with the path as its `title`, a chevron for
 * a folder, the name in a `span.truncate`; an open folder's rows follow it.
 * Above the list bb's filter and its "Hide files" button.
 */
function monacoRow(id: string, path: string, level: number, folder?: { readonly open: boolean }): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const chevron =
    folder === undefined
      ? ""
      : `<svg viewBox="0 0 24 24" fill="none" class="size-3 transition-transform${folder.open ? " rotate-90" : ""}" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>`;
  return (
    `<button type="button" id="${id}" title="${escape(path)}"${folder === undefined ? "" : ` aria-expanded="${folder.open}"`} style="padding-left: ${8 + level * 12}px;" class="flex h-6 w-full cursor-pointer items-center gap-1 pr-2 text-left text-sm hover:bg-state-hover text-foreground">` +
    `<span class="flex size-3 shrink-0 items-center justify-center text-subtle-foreground">${chevron}</span><span id="${id}-name" class="truncate">${escape(name)}</span></button>`
  );
}

const monacoList = (rows: string, plugin = "monaco-editor") =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}" class="h-full"><div class="flex shrink-0 flex-col bg-surface-recessed">` +
  `<div class="flex h-9 shrink-0 items-center gap-1.5 bg-surface-raised px-4"><input id="filter" type="text" placeholder="Filter files…" aria-label="Filter files" spellcheck="false">` +
  `<button type="button" id="hide" title="Hide files" aria-label="Hide files" class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md"><svg viewBox="0 0 24 24" class="size-3.5" aria-hidden="true"></svg></button></div>` +
  `<div class="min-h-0 flex-1 overflow-y-auto pb-1">${rows}</div></div></div>`;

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
      "Go to parent folder",
      "New folder",
      "Edit path",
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

  it("keeps a folder's name in the folder browser's path, and translates the bar's buttons", () => {
    start(pathBar("bar", ["/", "Settings", "Done"]) + pathBar("drives", ["C:", "Changes"], { drives: true }));
    expect(byId("bar-0").textContent).toBe("/");
    expect(byId("bar-1").textContent).toBe("Settings");
    expect(byId("bar-2").textContent).toBe("Done");
    expect(byId("drives-0").textContent).toBe("C:");
    expect(byId("drives-1").textContent).toBe("Changes");
    expect(byId("bar-1").matches(FILE_NAME_SELECTOR)).toBe(true);
    for (const label of ["Go to parent folder", "New folder", "Edit path"]) {
      const button = byId("bar").querySelector(`button[aria-label="${bbLabel(label)}"]`);
      expect(button, label).not.toBeNull();
    }
  });

  it("translates a label of bb's in a bar without both of the folder browser's buttons", () => {
    start(
      pathBar("noedit", ["/", "Settings"], { edit: false }) +
        `<div class="flex items-center gap-1"><button type="button" aria-label="Edit">${icon("Edit")}</button>` +
        `<div><span><button type="button" id="other">Done</button></span></div></div>`,
    );
    expect(byId("noedit-1").textContent).toBe(bbLabel("Settings"));
    expect(byId("other").textContent).toBe(bbLabel("Done"));
  });

  it("keeps the name of a file preview's tab and its hint, and translates another tab's label", () => {
    start(
      `<div>` +
        tabPill("preview", "Settings", { preview: true }) +
        tabPill("workspace", "Done", { preview: true, status: "main" }) +
        tabPill("panel", "Changes", { preview: false }) +
        tabPill("compact", "Settings", { preview: true, compact: true }) +
        `</div>`,
    );
    expect(byId("preview").textContent).toBe("Settings");
    expect(byId("preview").getAttribute("title")).toBe("Settings");
    expect(byId("workspace").textContent).toBe("Done");
    expect(byId("workspace").getAttribute("title")).toBe("Done (main)");
    expect(byId("panel").textContent).toBe(bbLabel("Changes"));
    expect(byId("panel").getAttribute("title")).toBe(bbLabel("Changes"));
    // The compact strip gives every tab the same classes: a gap (#204).
    expect(byId("compact").textContent).toBe(bbLabel("Settings"));
  });

  it("keeps the path in the hint of bb's path component, and translates a hint without one", () => {
    start(
      `<div>` +
        diffPath("file", "Settings") +
        diffPath("open", "Done", "Open file") +
        oldPath("old", "Changes") +
        `<button type="button" id="plain" title="Settings"><span dir="rtl">Settings</span></button>` +
        `<span id="loose" dir="rtl" title="Done">Done</span>` +
        `</div>`,
    );
    expect(byId("file").getAttribute("title")).toBe("Settings");
    expect(byId("file").textContent).toBe("‎Settings‎");
    expect(byId("open").getAttribute("title")).toBe("Done");
    expect(byId("old").getAttribute("title")).toBe("Changes");
    expect(byId("old").textContent).toBe("‎Changes‎");
    expect(byId("plain").getAttribute("title")).toBe(bbLabel("Settings"));
    expect(byId("loose").getAttribute("title")).toBe(bbLabel("Done"));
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

  describe("the Monaco editor's file list (#225)", () => {
    /** The live check's folder "dialogs" (`EDITOR_FILES`) with files named like bb's labels next to its own. */
    const tree = (plugin?: string) =>
      monacoList(
        `<div>${monacoRow("dialogs", "dialogs", 0, { open: true })}` +
          `<div>${monacoRow("settings", "dialogs/Settings", 1)}</div><div>${monacoRow("open", "dialogs/Open", 1)}</div>` +
          NAMES.map((name, index) => `<div>${monacoRow(`name${index}`, `dialogs/${name}`, 1)}</div>`).join("") +
          `</div><div>${monacoRow("closed", "Changes", 0, { open: false })}</div><div>${monacoRow("real", "edit-me.txt", 0)}</div>`,
        plugin,
      );

    it("keeps the names of files and folders and their paths, and translates bb's labels above them", () => {
      start(tree());
      for (const [id, name] of [
        ["dialogs", "dialogs"],
        ["settings", "Settings"],
        ["open", "Open"],
        ["name0", "Settings"],
        ["name1", "Changes"],
        ["name2", "Done"],
        ["closed", "Changes"],
        ["real", "edit-me.txt"],
      ] as const) {
        expect(byId(`${id}-name`).textContent, id).toBe(name);
      }
      expect(byId("open").getAttribute("title")).toBe("dialogs/Open");
      expect(byId("closed").getAttribute("title")).toBe("Changes");
      expect(byId("filter").getAttribute("placeholder")).toBe(bbLabel("Filter files…"));
      expect(byId("filter").getAttribute("aria-label")).toBe(bbLabel("Filter files"));
      expect(byId("hide").getAttribute("title")).toBe(bbLabel("Hide files"));
      expect(byId("hide").getAttribute("aria-label")).toBe(bbLabel("Hide files"));
      for (const label of ["Filter files…", "Filter files", "Hide files"]) expect(bbLabel(label), label).not.toBe(label);
    });

    it("keeps a name the user's entries translate, also a name bb renders later", async () => {
      const user = { Open: "[open]", Settings: "[settings]" };
      start(tree() + `<span id="elsewhere">Open</span>`, {
        dictionary: dictionaryFor(locale, user),
        context: contextFor(locale, user),
        rows: rowsFor(locale, user),
        userEntries: user,
      });
      expect(byId("open-name").textContent).toBe("Open");
      expect(byId("settings-name").textContent).toBe("Settings");
      expect(byId("elsewhere").textContent).toBe("[open]");

      // Opening the folder "Changes" renders its rows.
      byId("closed").parentElement!.insertAdjacentHTML("beforeend", `<div>${monacoRow("late", "Changes/Open", 1)}</div>`);
      await settle();
      expect(byId("late-name").textContent).toBe("Open");
    });

    it("translates the same markup outside the Monaco editor's plugin like any label", () => {
      start(tree("other-plugin"));
      expect(byId("settings-name").textContent).toBe(bbLabel("Settings"));
      expect(byId("settings-name").textContent).not.toBe("Settings");
    });

    it("gives bb's names back when translation is turned off", () => {
      start(tree());
      translator!.stop();
      translator = null;
      expect(byId("settings-name").textContent).toBe("Settings");
      expect(byId("filter").getAttribute("placeholder")).toBe("Filter files…");
      expect(byId("hide").getAttribute("title")).toBe("Hide files");
    });

    it("finds only the list's rows by its selector", () => {
      start(tree());
      expect([...document.querySelectorAll(MONACO_FILE_ROW_SELECTOR)].map((row) => row.id)).toEqual([
        "dialogs",
        "settings",
        "open",
        "name0",
        "name1",
        "name2",
        "closed",
        "real",
      ]);
    });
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
