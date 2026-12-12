// @vitest-environment jsdom
/**
 * Names a person gave (USER_CONTENT_SELECTOR): a thread titled like a label
 * keeps its title, in every language of the registry, in the shapes bb 0.51
 * renders, on later renders, and when a translated label moves into one.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor, sidebarHintsFor } from "./engine.js";
import { compileRows } from "./rows.js";
import { translateValue, UNCOLLECTED_SELECTOR, USER_CONTENT_SELECTOR } from "./translate.js";
import { keptAsWritten, Translator } from "./translator.js";
import { withOverrides } from "./user-dictionary.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * A title that `locale` would translate as a label: "Question" (the title of
 * issue #106) where the dictionary has it, else the first plain label.
 */
function titleLike(locale: DictionaryLocale): [string, string] {
  const context = contextFor(locale);
  const translates = (key: string) =>
    context?.has(key) !== true && translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null;
  const keys = Object.keys(DICTIONARIES[locale]).filter((key) => /^[A-Z][a-z]+(?: [a-z]+)?$/.test(key) && translates(key));
  const first = translates("Question") ? "Question" : keys[0];
  const other = keys.find((key) => key !== first);
  if (first === undefined || other === undefined) throw new Error(`no plain labels in ${locale}`);
  return [first, other];
}

/** A sidebar thread row as the thread-list plugin of bb 0.51 renders it. */
const sidebarRow = (title: string, id = "row") =>
  `<div data-sidebar-rename-row=""><span>` +
  `<a id="${id}-link" href="/threads/t1" data-sidebar-thread-id="t1" aria-label="Open ${title}"></a>` +
  `<span><span id="${id}" class="bb-thread-title" title="${title}">` +
  `<span class="truncate whitespace-pre">${title}</span></span></span></span></div>`;

/**
 * The header of a group in the sidebar as the thread-list plugin of bb 0.51
 * renders it: a section (`section`), a project (`project`), or one of bb's
 * own groups ("Pinned", "Threads": no id), with a thread row below.
 */
function groupHeader(kind: "section" | "project" | "builtin", name: string, id = "x", rowLabel = "") {
  const header =
    `<div data-sidebar-sticky-group="" data-sidebar-rename-row=""${kind === "section" ? ` data-sidebar-section-id="${id}"` : ""}>` +
    `<div role="button" data-sidebar="group-label" data-sidebar-sticky-tier="label"><span>` +
    `<span id="name" title="${name}">${name}</span>` +
    `<button type="button" data-sidebar-rename-anchor="" aria-label="Collapse ${name} section"></button>` +
    `<button type="button" id="actions" aria-label="${name} section actions"></button></span></div>` +
    `<div><div data-sidebar-rename-row=""><span id="row-label">${rowLabel}</span></div></div></div>`;
  return kind === "project"
    ? `<div data-sidebar-sticky-project-item="" data-sidebar-project-id="${id}">${header}</div>`
    : header;
}

/** The composer's project picker: two projects, Personal, and bb's own options. */
const projectPicker = (name: string, label: string) =>
  `<div role="group">` +
  `<div cmdk-item="" role="option" data-value="proj_chp7xr9hpm"><svg></svg><span id="project">${name}</span><svg></svg></div>` +
  `<div cmdk-item="" role="option" data-value="proj_personal"><svg></svg><span id="personal">${label}</span></div>` +
  `<div cmdk-item="" role="option" data-value="no-project"><svg></svg><span id="no-project">${label}</span></div>` +
  `</div>`;

/** The branch under the composer: a copy button for a branch, a span for "detached HEAD" and the like. */
const branchChips = (branch: string, label: string) =>
  `<button type="button" data-promptbox-hide-branch-compact=""><svg></svg><span id="branch">${branch}</span></button>` +
  `<span data-promptbox-hide-branch-compact="" title="${label}"><svg></svg><span id="checkout">${label}</span></span>`;

/** The branch picker of a new thread's workspace: an action, an existing branch, a worktree. */
const branchPicker = (branch: string, label: string) =>
  `<button type="button" data-branch-picker-row="" data-value="intent:new" id="picker-action">` +
  `<svg></svg><span>${label}</span></button>` +
  `<button type="button" data-branch-picker-row="" data-value="branch:${branch}" id="picker-branch" title="${branch}">` +
  `<svg></svg><span class="min-w-0 flex-1 truncate">${branch}</span><svg></svg></button>` +
  `<button type="button" data-branch-picker-row="" data-value="worktree:/w/1" id="picker-worktree" title="/w/1">` +
  `<span>/w/1</span><span>${label}</span></button>`;

/** The archived thread's title as bb 0.51 shows it in a notification's description. */
const archivedTitle = (title: string, id: string) =>
  `<span class="flex min-w-0 items-baseline gap-1"><button type="button" id="${id}" title="${title}">` +
  `<span class="bb-thread-title"><span class="truncate whitespace-pre">${title}</span></span></button></span>`;

/**
 * The "Thread archived" notification (bb's own toast in sonner) and its entry
 * in the notification center, each with the archived thread's title.
 */
const archiveToast = (title: string, label: string) =>
  `<li data-sonner-toast="" class="bb-app-toast"><div><div class="flex min-w-0 items-start gap-3">` +
  `<div class="min-w-0 flex-1"><div><div class="min-w-0 w-full">` +
  `<div data-testid="app-toast-title" id="toast-heading">${label}</div></div></div>` +
  `<div><div class="min-w-0 w-full"><div data-testid="app-toast-description">${archivedTitle(title, "toast-title")}</div></div>` +
  `<div class="flex flex-wrap gap-2"><button type="button" id="toast-undo">${label}</button></div></div></div>` +
  `<button type="button" aria-label="Dismiss notification"></button></div></div></li>` +
  `<li data-testid="notification-row"><div class="min-w-0 flex-1">` +
  `<div id="center-heading">${label}</div><div>${archivedTitle(title, "center-title")}</div><div>2m ago</div></div>` +
  `<div><button type="button" id="center-dismiss" aria-label="${label}"></button></div></li>`;

describe("the user content selector", () => {
  it.each([
    ["a thread title", `<span class="bb-thread-title" id="x"></span>`, true],
    ["inside a thread title", `<span class="bb-thread-title"><span><b id="x"></b></span></span>`, true],
    ["a title element of a dialog", `<h2 id="x" class="title"></h2>`, false],
    ["an element beside a thread title", `<div><span class="bb-thread-title"></span><b id="x"></b></div>`, false],
    ["a section's name", groupHeader("section", "Today", "sec_1").replace('id="name"', 'id="x"'), true],
    ["a button in a section's header", groupHeader("section", "Today", "sec_1").replace('id="actions"', 'id="x"'), false],
    ["a label in a section's thread row", groupHeader("section", "Today", "sec_1").replace('id="row-label"', 'id="x"'), false],
    ["the name of bb's own group", groupHeader("builtin", "Pinned").replace('id="name"', 'id="x"'), false],
    ["a project's name", groupHeader("project", "Docs", "proj_3mctpjujc7").replace('id="name"', 'id="x"'), true],
    ["the name of the Personal project", groupHeader("project", "Personal", "proj_personal").replace('id="name"', 'id="x"'), false],
    ["a project in the picker", projectPicker("Docs", "No project").replace('id="project"', 'id="x"'), true],
    ["Personal in the picker", projectPicker("Docs", "Personal").replace('id="personal"', 'id="x"'), false],
    ["bb's own option in the picker", projectPicker("Docs", "No project").replace('id="no-project"', 'id="x"'), false],
    ["a branch under the composer", branchChips("Main", "detached HEAD").replace('id="branch"', 'id="x"'), true],
    ['"detached HEAD" under the composer', branchChips("Main", "detached HEAD").replace('id="checkout"', 'id="x"'), false],
    // Its hint holds the title, and only the thread's sidebar hints
    // translate it, around that title (sidebar-hints.ts).
    ["the link over a thread's row", sidebarRow("Today").replace('id="row-link"', 'id="x"'), false],
    ["the title in the archive notification", archiveToast("Today", "Undo").replace('id="toast-title"', 'id="x"'), true],
    ["the archive notification's heading", archiveToast("Today", "Undo").replace('id="toast-heading"', 'id="x"'), false],
    ["the archive notification's button", archiveToast("Today", "Undo").replace('id="toast-undo"', 'id="x"'), false],
    ["the title in the notification center", archiveToast("Today", "Undo").replace('id="center-title"', 'id="x"'), true],
    ["the notification center's heading", archiveToast("Today", "Undo").replace('id="center-heading"', 'id="x"'), false],
    ["the notification center's button", archiveToast("Today", "Undo").replace('id="center-dismiss"', 'id="x"'), false],
    ["a branch in the branch picker", branchPicker("main", "New branch").replace('id="picker-branch"', 'id="x"'), true],
    ["an action in the branch picker", branchPicker("main", "New branch").replace('id="picker-action"', 'id="x"'), false],
    ["a worktree in the branch picker", branchPicker("main", "New branch").replace('id="picker-worktree"', 'id="x"'), false],
  ])("%s", (_case, markup, kept) => {
    document.body.innerHTML = markup;
    const element = document.getElementById("x")!;
    expect(element.closest(USER_CONTENT_SELECTOR) !== null).toBe(kept);
    expect(keptAsWritten(element)).toBe(kept);
  });

  it("leaves the link over a thread's row out of the collection", () => {
    document.body.innerHTML = sidebarRow("Today");
    expect(document.getElementById("row-link")!.matches(UNCOLLECTED_SELECTOR)).toBe(true);
  });

  it("is not turned back on by translate=\"yes\" inside or around", () => {
    document.body.innerHTML =
      `<div translate="yes"><span class="bb-thread-title"><span translate="yes"><b id="x"></b></span></span></div>`;
    expect(keptAsWritten(document.getElementById("x"))).toBe(true);
  });

  it("keeps nothing for no element", () => {
    expect(keptAsWritten(null)).toBe(false);
  });
});

describe.each(REGISTRY)("names a person gave in %s", (locale) => {
  const [label, other] = titleLike(locale);
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale));
  const l = escape(label);

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }
  const byId = (id: string) => document.getElementById(id)!;

  it(`keeps a thread titled "${label}" in the sidebar, with its hint, and translates the label beside it`, () => {
    start(sidebarRow(l) + `<span id="outside" title="${l}">${l}</span>`);
    expect(byId("row").textContent).toBe(label);
    expect(byId("row").getAttribute("title")).toBe(label);
    expect(byId("outside").textContent).toBe(translated(label));
    expect(byId("outside").getAttribute("title")).toBe(translated(label));
  });

  it("keeps the title in the thread header and the command palette", () => {
    start(
      `<p><span id="header" class="bb-thread-title"><span class="truncate whitespace-pre">${l}</span></span></p>` +
        `<div role="option"><span id="palette" class="bb-thread-title [&_span]:whitespace-nowrap">` +
        `<span class="truncate whitespace-pre">${l.slice(0, 1)}<mark>${l.slice(1)}</mark></span></span></div>`,
    );
    expect(byId("header").textContent).toBe(label);
    expect(byId("palette").textContent).toBe(label);
  });

  it(`keeps a section, a project and a branch named "${label}", and translates bb's labels around them`, () => {
    start(
      groupHeader("section", l, "sec_1", l).replace('id="name"', 'id="section"').replace('id="row-label"', 'id="section-row"') +
        groupHeader("builtin", l, "x", l).replace('id="name"', 'id="builtin"').replace('id="row-label"', 'id="builtin-row"') +
        groupHeader("project", l, "proj_3mctpjujc7").replace('id="name"', 'id="project-header"') +
        groupHeader("project", l, "proj_personal").replace('id="name"', 'id="personal-header"') +
        projectPicker(l, l) +
        branchChips(l, l),
    );
    for (const id of ["section", "project-header", "project", "branch"]) {
      expect(byId(id).textContent, id).toBe(label);
    }
    expect(byId("section").getAttribute("title")).toBe(label);
    expect(byId("project-header").getAttribute("title")).toBe(label);
    for (const id of ["section-row", "builtin", "builtin-row", "personal-header", "personal", "no-project", "checkout"]) {
      expect(byId(id).textContent, id).toBe(translated(label));
    }
    expect(byId("builtin").getAttribute("title")).toBe(translated(label));
  });

  it(`keeps "${label}" in the archive notification and the branch picker, and translates bb's labels there`, () => {
    start(archiveToast(l, l) + branchPicker(l, l));
    for (const id of ["toast-title", "center-title", "picker-branch"]) {
      expect(byId(id).textContent, id).toBe(label);
      expect(byId(id).getAttribute("title"), id).toBe(label);
    }
    for (const id of ["toast-heading", "toast-undo", "center-heading", "picker-action"]) {
      expect(byId(id).textContent, id).toBe(translated(label));
    }
    expect(byId("center-dismiss").getAttribute("aria-label")).toBe(translated(label));
    expect(byId("picker-worktree").textContent).toBe(`/w/1${translated(label)}`);
  });

  it("keeps the title in the row link's \"Open …\", even with an entry for the whole label", () => {
    const hints = sidebarHintsFor(locale);
    start(sidebarRow(l), {
      dictionary: withOverrides(dictionaryFor(locale), { [`Open ${label}`]: "Mine" }),
      sidebarHints: hints,
    });
    expect(byId("row-link").getAttribute("aria-label")).toBe(hints!.translate("thread", `Open ${label}`, label));
    expect(byId("row-link").getAttribute("aria-label")).toContain(label);
    // Without the thread's sidebar hints, nothing translates it.
    translator!.stop();
    start(sidebarRow(l), { dictionary: withOverrides(dictionaryFor(locale), { [`Open ${label}`]: "Mine" }) });
    expect(byId("row-link").getAttribute("aria-label")).toBe(`Open ${label}`);
  });

  it("keeps a name typed later that reads like our old translation of the node", async () => {
    const instance = start(`<span id="host" class="bb-thread-title"></span><span id="label">${l}</span>`);
    const text = byId("label").firstChild as Text;
    expect(text.data).toBe(translated(label));
    // bb reuses the node for a title, then the thread is renamed to what
    // our translation once read. Each step is one pass: the observer has
    // queued the change before the pass runs.
    text.data = "Draft";
    byId("host").append(text);
    await Promise.resolve();
    instance.flush();
    text.data = translated(label)!;
    await Promise.resolve();
    instance.flush();
    expect(text.data).toBe(translated(label));
  });

  it("keeps a title bb renders or renames later", async () => {
    const instance = start(`<div id="list"></div><span id="marker">${escape(other)}</span>`);
    expect(byId("marker").textContent).toBe(translated(other));
    byId("list").insertAdjacentHTML("beforeend", sidebarRow(l, "later"));
    const renamed = document.createElement("span");
    renamed.className = "bb-thread-title";
    renamed.textContent = "Draft";
    byId("list").append(renamed);
    instance.flush();
    renamed.firstChild!.nodeValue = label;
    instance.flush();
    // A label rendered in the same pass is translated: the pass did run.
    const probe = document.createElement("span");
    probe.textContent = other;
    byId("list").append(probe);
    await vi.waitFor(() => expect(probe.textContent).toBe(translated(other)));
    expect(byId("later").textContent).toBe(label);
    expect(byId("later").getAttribute("title")).toBe(label);
    expect(renamed.textContent).toBe(label);
  });

  it("puts the English back into a label of ours that moves into a title, and translates it when it moves out", async () => {
    start(
      `<span id="host" class="bb-thread-title"></span><p id="home"><span id="moving" title="${l}">${l}</span></p>` +
        `<span id="marker">${escape(other)}</span>`,
    );
    const moving = byId("moving");
    expect(moving.textContent).toBe(translated(label));
    expect(moving.getAttribute("title")).toBe(translated(label));

    byId("host").append(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(label));
    expect(moving.getAttribute("title")).toBe(label);

    byId("home").append(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(translated(label)));
    expect(moving.getAttribute("title")).toBe(translated(label));
  });

  it("puts the English back into a translated text node that bb moves into a title", async () => {
    start(`<span id="host" class="bb-thread-title"></span><span id="label">${l}</span>`);
    const text = byId("label").firstChild as Text;
    expect(text.data).toBe(translated(label));
    byId("host").append(text);
    await vi.waitFor(() => expect(text.data).toBe(label));
  });

  it("keeps the user's own entries out", () => {
    start(sidebarRow(l) + `<span id="outside">${l}</span>`, {
      dictionary: withOverrides(dictionaryFor(locale), { [label]: "Mine" }),
    });
    expect(byId("row").textContent).toBe(label);
    expect(byId("outside").textContent).toBe("Mine");
  });

  it("does not collect a title as missing, alone or in the row link's \"Open …\"", () => {
    // Two of bb's strings no language translates: the collection keeps them,
    // unless one is a thread's title.
    const [title, plain] = BB_STRINGS.filter(
      (text) =>
        /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
        REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
    );
    const instance = start(sidebarRow(title!) + `<span>${plain}</span>`, { collectMissing: true });
    const missing = instance.missingStrings().map(({ text }) => text);
    // The collector did run.
    expect(missing).toContain(plain);
    expect(missing.filter((text) => text.includes(title!))).toEqual([]);
  });

  it("puts nothing back on stop, since no title changed", () => {
    const instance = start(sidebarRow(l) + `<span id="outside">${l}</span>`);
    instance.stop();
    translator = null;
    expect(byId("row").textContent).toBe(label);
    expect(byId("outside").textContent).toBe(label);
  });
});

describe("a thread title in a row (rows.json)", () => {
  const A = "__BB_NODE_A__";
  const B = "__BB_NODE_B__";
  const FC = "__BB_FIXED_C__";
  const rows = compileRows(
    "ru",
    [{ en: `${A}Waiting for approval ${B}to use ${FC}`, text: `${A}Ожидание одобрения ${B}на использование ${FC}` }],
    { onInvalid: (error) => { throw error; } },
  );
  const dictionary = { "Waiting for approval": "Ожидание одобрения (отдельно)", Question: "Вопрос", Read: "Читать" };

  function start() {
    translator = new Translator({ dictionary, rows, root: document.body, editorPlaceholders: [] });
    translator.start();
    return translator;
  }
  /** A row of spans with " " between them; `title` marks the piece that is a thread title. */
  function row(segments: readonly string[], title: number): HTMLElement {
    const element = document.createElement("span");
    segments.forEach((segment, index) => {
      if (index > 0) element.append(" ");
      const span = document.createElement("span");
      if (index === title) span.className = "bb-thread-title";
      span.textContent = segment;
      element.append(span);
    });
    document.body.append(element);
    return element;
  }

  it("keeps a title as the row's fixed piece, and the row translated", () => {
    const element = row(["Waiting for approval", "to use", "Read"], 2);
    start();
    expect(element.textContent).toBe("Ожидание одобрения на использование Read");
  });

  it("writes the row once: the pass that meets the title after the row leaves it standing", () => {
    const element = row(["Waiting for approval", "to use", "Read"], 2);
    const writes = new MutationObserver(() => {});
    writes.observe(element, { characterData: true, subtree: true });
    start();
    const records = writes.takeRecords();
    writes.disconnect();
    // One write per translated piece, none taken back and written again.
    expect(records.map((record) => (record.target as Text).data)).toEqual(["Ожидание одобрения", "на использование"]);
  });

  it("leaves the row standing when the title in it is renamed", async () => {
    const element = row(["Waiting for approval", "to use", "Read"], 2);
    const instance = start();
    const title = element.children[2]!.firstChild as Text;
    const records: MutationRecord[] = [];
    const writes = new MutationObserver((batch) => records.push(...batch));
    writes.observe(element, { characterData: true, subtree: true });
    title.data = "Review";
    // The translator's observer queues the rename; the pass then runs.
    await Promise.resolve();
    instance.flush();
    records.push(...writes.takeRecords());
    writes.disconnect();
    // bb's rename and nothing of ours.
    expect(records.map((record) => record.target)).toEqual([title]);
    expect(element.textContent).toBe("Ожидание одобрения на использование Review");
  });

  it("never puts a translated slot into a title", () => {
    const element = row(["Waiting for approval", "to use", "Read"], 1);
    start();
    expect(element.children[1]!.textContent).toBe("to use");
    expect(element.textContent).not.toContain("на использование");
  });

  it("gives a title its English back when a row's translated piece turns into one", async () => {
    const element = row(["Waiting for approval", "to use", "Read"], -1);
    start();
    expect(element.textContent).toBe("Ожидание одобрения на использование Read");
    // bb renders the same span again as a title: the row's slot goes back.
    const host = document.createElement("span");
    host.className = "bb-thread-title";
    element.insertBefore(host, element.children[1]!);
    host.append(element.children[2]!);
    await vi.waitFor(() => expect(host.textContent).toBe("to use"));
    expect(element.textContent).not.toContain("на использование");
  });
});
