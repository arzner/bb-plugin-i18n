// @vitest-environment jsdom
/**
 * Names a person gave (USER_CONTENT_SELECTOR): a thread titled like a label
 * keeps its title, in every language of the registry, in the shapes bb 0.51
 * renders, on later renders, and when a translated label moves into one.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compileRows } from "./rows.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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
  ])("%s", (_case, markup, kept) => {
    document.body.innerHTML = markup;
    const element = document.getElementById("x")!;
    expect(element.closest(USER_CONTENT_SELECTOR) !== null).toBe(kept);
    expect(keptAsWritten(element)).toBe(kept);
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

  it("does not collect a title as missing", () => {
    const instance = start(sidebarRow("Zzyzx Quarble Frobnicator"), { collectMissing: true });
    // The row link's "Open …" is bb's label around the title, not the title.
    expect(instance.missingStrings().map(({ text }) => text)).not.toContain("Zzyzx Quarble Frobnicator");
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
