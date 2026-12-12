// @vitest-environment jsdom
/**
 * Machine names (#152, #153): a machine named like a label ("Server",
 * "Desktop") keeps its name in every place bb 0.52.0 shows it, in every
 * language of the registry, while bb's labels around it are translated;
 * bb's own "Unknown machine" and "No machine" stay labels; the server-move
 * warning is one translated sentence with the names as fixed slots.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, ROWS, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { NAME, NAME_SENTENCE_PIECES, NAME_SENTENCES, sentenceNames } from "./name-sentences.js";
import { decodeRow, splitMarkers } from "./rows.js";
import { normalizeKey, translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The machine's icon as bb 0.52.0 renders it. */
const ICON =
  `<svg data-icon="machine:desktop:linux" data-icon-root="" data-machine-kind="desktop" ` +
  `data-machine-os="linux" aria-hidden="true"></svg>`;

/** bb's MachineLabel: the icon, then the name. */
const machineLabel = (name: string, id: string) =>
  `<span class="inline-flex min-w-0 items-center gap-1.5">${ICON}<span id="${id}" class="min-w-0 truncate">${name}</span></span>`;

/** Settings → Machines: a machine's row, its tag and its status. */
const machineRow = (name: string, label: string) =>
  `<div data-machine-row=""><a aria-label="Open ${name}" href="/settings/machines/host_1"><div>` +
  `<div class="flex">${machineLabel(name, "row-name")}<span id="row-tag">${label}</span></div>` +
  `<div><span id="row-status">${label}</span></div></div></a>` +
  `<div><button type="button" aria-label="${name} actions"></button></div></div>`;

/**
 * The composer: the machine picker's button (with a machine, and bb's
 * "Machine" without one), a machine's group in its list with the status dot,
 * and a machine as an option ("machine:<id>", "this machine" beside it).
 */
const composer = (name: string, label: string) =>
  `<button type="button" aria-label="Machine" data-promptbox-shrinkable-control="">` +
  `<span class="flex">${machineLabel(name, "picker-name")}</span><svg></svg></button>` +
  `<button type="button" aria-label="Machine" data-promptbox-shrinkable-control="">` +
  `<span class="flex"><span id="picker-empty" class="min-w-0 truncate">${label}</span></span></button>` +
  `<div cmdk-group=""><div cmdk-group-heading="" aria-hidden="true"><span class="flex items-center gap-1.5">` +
  `<span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-success"></span>` +
  `<span id="heading-name" class="min-w-0 truncate">${name}</span><span id="heading-tag">${label}</span></span></div>` +
  `<div cmdk-group-items=""><div cmdk-item="" role="option" data-value="machine:host_1" aria-label="${name}" id="option">` +
  `<span data-machine-target-content="" class="flex items-center"><span aria-hidden="true" class="size-1.5 rounded-full"></span>` +
  `<span data-machine-target-icon="">${ICON}</span><span id="target-name" class="min-w-0 truncate text-xs">${name}</span></span>` +
  `<span id="option-tag">${label}</span></div>` +
  `<div cmdk-item="" role="option" data-value="provider:any:worktree" aria-label="${label}" id="provider-option">` +
  `<span id="provider-label">${label}</span></div></div></div>` +
  // The machine under a thread's composer.
  `<div class="flex">${machineLabel(name, "chip-name")}</div>`;

/**
 * A provider under a machine in the picker, set in line with the machine
 * above it: bb gives it the machine's markup ("data-machine-target-content"),
 * but its label and description are bb's words.
 */
const providerTarget = (label: string, description: string) =>
  `<div cmdk-item="" role="option" data-value="provider:host_1:worktree">` +
  `<span data-machine-target-content="" class="flex"><span aria-hidden="true" data-machine-status-spacer=""></span>` +
  `<span data-machine-target-icon=""><svg></svg></span><span class="flex min-w-0 flex-col">` +
  `<span id="provider-target-label">${label}</span><span id="provider-target-description">${description}</span>` +
  `</span></span></div>`;

/**
 * The picker with one machine that is not this one: bb writes the machine's
 * name straight into the group's heading, its providers below.
 */
const remoteGroup = (name: string, label: string) =>
  `<div cmdk-group=""><div cmdk-group-heading="" aria-hidden="true" id="remote-heading">${name}</div>` +
  `<div cmdk-group-items="" role="group"><div cmdk-item="" role="option" data-value="provider:host_1:worktree">` +
  `<span id="remote-provider">${label}</span></div></div></div>`;

/** The same when bb cannot use that machine: one disabled option with the reason. */
const unavailableGroup = (name: string, reason: string) =>
  `<div cmdk-group=""><div cmdk-group-heading="" aria-hidden="true" id="unavailable-heading">${name}</div>` +
  `<div cmdk-group-items="" role="group"><div cmdk-item="" role="option" data-value="host-unavailable" aria-disabled="true">` +
  `<span id="unavailable-reason">${reason}</span></div></div></div>`;

/** The header of a machine's group in the sidebar organized by machine, and a row in it. */
const machineGroup = (key: string, name: string, label: string) =>
  `<div data-sidebar-visibility-group="machine:${key}"><div data-sidebar-sticky-group="" data-sidebar-rename-row="">` +
  `<div role="button" data-sidebar="group-label" data-sidebar-sticky-tier="label"><span>` +
  `<span id="group-${key}" title="${name}">${name}</span>` +
  `<button type="button" id="collapse-${key}" aria-label="Collapse ${name} section"></button>` +
  `<button type="button" id="actions-${key}" aria-label="${name} actions"></button></span></div></div>` +
  `<div><div data-sidebar-rename-row=""><span id="row-${key}">${label}</span></div></div></div>`;

/**
 * A machine's settings page and a project's: the breadcrumbs, a project's
 * folders by machine, bb's "Open machine" after a machine is added.
 */
const machinePage = (name: string, label: string) =>
  `<nav aria-label="Breadcrumb"><ol><li><a href="/settings" id="crumb-settings">${label}</a></li>` +
  `<li><svg></svg><a href="/settings/machines" id="crumb-machines">${label}</a></li>` +
  `<li><svg></svg><span aria-current="page" id="crumb-name">${name}</span></li></ol></nav>` +
  `<nav aria-label="Breadcrumb"><ol><li><a href="/settings">${label}</a></li>` +
  `<li><svg></svg><a href="/settings/projects">${label}</a></li>` +
  `<li><svg></svg><span aria-current="page" id="crumb-project">${label}</span></li></ol></nav>` +
  `<div class="grid"><div class="flex justify-center">${ICON}</div><div class="min-w-0 break-words">` +
  `<span class="text-foreground font-medium"><a href="/settings/machines/host_1" class="hover:underline" id="folder-machine">${name}</a></span>` +
  `</div></div>` +
  `<div class="flex"><span role="status">${label}</span><a href="/settings/machines/host_1" id="open-machine">${label}<svg></svg></a></div>`;

/** A thread's Info panel: the machine's row; the thread's machine status. */
const threadMachine = (name: string, label: string) =>
  `<dl><div><dt><span class="flex items-center gap-1.5">${ICON}<span id="info-label" class="min-w-0 truncate">${label}</span></span></dt>` +
  `<dd><span class="flex min-w-0 items-center gap-1" title="${name} (connected)">` +
  `<span id="info-name" class="min-w-0 truncate">${name}</span><span id="info-offline">${label}</span></span></dd></div></dl>` +
  `<div role="status" class="flex">${ICON}<span id="status" class="min-w-0 truncate">${label}</span></div>` +
  `<button type="button" class="flex">${ICON}<span id="status-button" class="min-w-0 truncate">${label}</span><svg></svg></button>`;

/** Settings → Updates: a machine's row, its name a button when the row opens. */
const updatesRow = (name: string, label: string) =>
  `<div data-updates-machine="host_1"><div class="grid"><span class="flex min-w-0 items-start gap-3">` +
  `<span class="flex h-5 w-6">${ICON}</span><span class="flex flex-wrap">` +
  `<button type="button" id="updates-name">${name}</button><span data-machine-tag="" id="updates-tag">${label}</span></span></span>` +
  `<span class="relative"><span id="updates-state">${label}</span></span></div></div>`;

/** An element whose text nodes are `pieces`, one node each, as React renders a JSX array. */
function sentence(pieces: readonly string[], tag = "p"): HTMLElement {
  const element = document.createElement(tag);
  element.append(...pieces);
  return element;
}

describe("the machine name selector", () => {
  const swap = (markup: string, id: string) => markup.replace(`id="${id}"`, 'id="x"');
  it.each([
    ["a machine's row", swap(machineRow("Server", "Online"), "row-name"), true],
    ["a tag in a machine's row", swap(machineRow("Server", "Online"), "row-tag"), false],
    ["the status in a machine's row", swap(machineRow("Server", "Online"), "row-status"), false],
    ["the machine picker's button", swap(composer("Server", "Machine"), "picker-name"), true],
    ['"Machine" in the picker\'s button', swap(composer("Server", "Machine"), "picker-empty"), false],
    ["a machine's group heading", swap(composer("Server", "this machine"), "heading-name"), true],
    ['"this machine" in the heading', swap(composer("Server", "this machine"), "heading-tag"), false],
    ["a machine in the picker", swap(composer("Server", "this machine"), "target-name"), true],
    ["a tag beside it", swap(composer("Server", "this machine"), "option-tag"), false],
    ["a provider in the picker", swap(composer("Server", "Worktree"), "provider-label"), false],
    ["a provider in line with a machine", swap(providerTarget("Server", "Ready"), "provider-target-label"), false],
    ["its description", swap(providerTarget("Worktree", "Server"), "provider-target-description"), false],
    ["a provider of the one machine", swap(remoteGroup("Server", "Worktree"), "remote-provider"), false],
    ["the machine under the composer", swap(composer("Server", "Machine"), "chip-name"), true],
    ["a machine's group", machineGroup("host_1", "Server", "Draft").replace('id="group-host_1"', 'id="x"'), true],
    ["a button in its header", machineGroup("host_1", "Server", "Draft").replace('id="actions-host_1"', 'id="x"'), false],
    ["a label in its thread row", machineGroup("host_1", "Server", "Draft").replace('id="row-host_1"', 'id="x"'), false],
    ['bb\'s "No machine"', machineGroup("no-machine", "No machine", "Draft").replace('id="group-no-machine"', 'id="x"'), false],
    ["a machine's breadcrumb", swap(machinePage("Server", "Machines"), "crumb-name"), true],
    ['"Machines" in the breadcrumb', swap(machinePage("Server", "Machines"), "crumb-machines"), false],
    // A project's name (#176): Settings › Projects › name.
    ["a project's breadcrumb", swap(machinePage("Server", "Projects"), "crumb-project"), true],
    ["a link holding a machine's name", swap(machinePage("Server", "Open machine"), "folder-machine"), true],
    ['"Open machine"', swap(machinePage("Server", "Open machine"), "open-machine"), false],
    ["the machine in the Info panel", swap(threadMachine("Server", "Machine"), "info-name"), true],
    ['"Machine" in the Info panel', swap(threadMachine("Server", "Machine"), "info-label"), false],
    ['"(offline)" in the Info panel', swap(threadMachine("Server", "(offline)"), "info-offline"), false],
    ["the machine's status", swap(threadMachine("Server", "Machine is paused"), "status"), false],
    ["the machine's status button", swap(threadMachine("Server", "Machine is paused"), "status-button"), false],
    ["a machine on the updates page", swap(updatesRow("Server", "this machine"), "updates-name"), true],
    ["its tag", swap(updatesRow("Server", "this machine"), "updates-tag"), false],
    ["its state", swap(updatesRow("Server", "Up to date"), "updates-state"), false],
  ])("%s", (_case, markup, kept) => {
    document.body.innerHTML = markup;
    expect(document.getElementById("x")!.closest(USER_CONTENT_SELECTOR) !== null).toBe(kept);
  });
});

describe("bb's sentences around a name (name-sentences.ts)", () => {
  it("lists every word of bb's that bb writes (dict/source/bb-app.jsonl)", () => {
    // The snapshot itself: BB_STRINGS leaves out the fragments of
    // dict/exclude.json, and some words here are such fragments.
    // A path, not a URL: under jsdom `URL` is jsdom's, which node:fs does not take.
    const snapshot = join(dirname(fileURLToPath(import.meta.url)), "..", "dict", "source", "bb-app.jsonl");
    const strings = new Set(
      readFileSync(snapshot, "utf8")
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line) => normalizeKey((JSON.parse(line) as { en: string }).en)),
    );
    for (const words of NAME_SENTENCES) {
      expect(words.filter((word) => word === NAME).length, words.join("|")).toBeGreaterThan(0);
      for (const word of words) {
        // Every word of bb's, also one longer than a string the plugin
        // translates; "?" and "." alone are no string of bb's.
        if (word === NAME || !/\p{L}/u.test(word)) continue;
        expect(strings.has(normalizeKey(word)), word).toBe(true);
      }
    }
  });

  it("finds the names only in a whole sentence, read as bb writes it", () => {
    expect(sentenceNames(["Remove ", "Server", "?"])).toEqual([false, true, false]);
    expect(sentenceNames(["Remove ", "Remove ", "?"])).toEqual([false, true, false]);
    expect(sentenceNames(["Set up ", "Docs", " on ", "Server"])).toEqual([false, true, false, true]);
    expect(sentenceNames(["Remove", "Server", "?"])).toBeNull();
    expect(sentenceNames(["Remove ", "Server"])).toBeNull();
    expect(sentenceNames(["Remove ", "Server", "?", "!"])).toBeNull();
    expect(sentenceNames(["Server", "Remove ", "?"])).toBeNull();
    expect(sentenceNames(["Server"])).toBeNull();
    // A machine named "Move the server to" that just paired, and the server
    // moving to a machine named "connected": the spaces tell them apart.
    expect(sentenceNames(["Move the server to", " connected"])).toEqual([true, false]);
    expect(sentenceNames(["Move the server to ", "connected"])).toEqual([false, true]);
    expect(Math.max(...NAME_SENTENCES.map((words) => words.length))).toBe(NAME_SENTENCE_PIECES);
  });
});

/**
 * A machine name that `locale` would translate as a label: "Server",
 * "Desktop" (the names of issue #152) or another machine word.
 */
function machineLike(locale: DictionaryLocale): string {
  const context = contextFor(locale);
  const found = ["Server", "Desktop", "Laptop", "Keyboard"].find(
    (key) => context?.has(key) !== true && translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null,
  );
  if (found === undefined) throw new Error(`no machine-like label in ${locale}`);
  return found;
}

describe.each(REGISTRY)("machine names in %s", (locale) => {
  const name = machineLike(locale);
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale));
  const n = escape(name);

  function start(markup = "", options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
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

  it(`keeps a machine named "${name}" wherever bb shows it, and translates the same word as bb's label beside it`, () => {
    start(
      machineRow(n, n) +
        composer(n, n) +
        machineGroup("host_1", n, n) +
        machinePage(n, n) +
        threadMachine(n, n) +
        updatesRow(n, n) +
        providerTarget(n, n) +
        remoteGroup(n, n) +
        unavailableGroup(n, n),
    );
    for (const id of [
      "row-name",
      "picker-name",
      "heading-name",
      "target-name",
      "chip-name",
      "group-host_1",
      "crumb-name",
      "crumb-project",
      "folder-machine",
      "info-name",
      "updates-name",
      "remote-heading",
      "unavailable-heading",
    ]) {
      expect(byId(id).textContent, id).toBe(name);
    }
    expect(byId("group-host_1").getAttribute("title")).toBe(name);
    expect(byId("option").getAttribute("aria-label")).toBe(name);
    for (const id of [
      "row-tag",
      "row-status",
      "picker-empty",
      "heading-tag",
      "option-tag",
      "provider-label",
      "row-host_1",
      "crumb-settings",
      "crumb-machines",
      "open-machine",
      "info-label",
      "info-offline",
      "status",
      "status-button",
      "updates-tag",
      "updates-state",
      "provider-target-label",
      "provider-target-description",
      "remote-provider",
      "unavailable-reason",
    ]) {
      expect(byId(id).textContent, id).toBe(translated(name));
    }
    expect(byId("provider-option").getAttribute("aria-label")).toBe(translated(name));
  });

  it('translates bb\'s own "Unknown machine" and "No machine" groups, and keeps a machine named like them elsewhere', () => {
    start(
      machineGroup("host_gone", "Unknown machine", "Unknown machine") +
        machineGroup("no-machine", "No machine", "No machine") +
        machineRow("Unknown machine", "Online") +
        machineGroup("host_spaced", "Unknown  machine", "Draft"),
    );
    for (const [id, english] of [
      ["group-host_gone", "Unknown machine"],
      ["row-host_gone", "Unknown machine"],
      ["group-no-machine", "No machine"],
      ["row-no-machine", "No machine"],
    ] as const) {
      expect(translated(english), english).not.toBeNull();
      expect(byId(id).textContent, id).toBe(translated(english));
    }
    expect(byId("group-host_gone").getAttribute("title")).toBe(translated("Unknown machine"));
    expect(byId("group-no-machine").getAttribute("title")).toBe(translated("No machine"));
    // Only the sidebar group is bb's word; a machine's row shows a name.
    expect(byId("row-name").textContent).toBe("Unknown machine");
    // bb's word exactly: a machine named with two spaces is a name.
    expect(byId("group-host_spaced").textContent).toBe("Unknown  machine");
    expect(byId("group-host_spaced").getAttribute("title")).toBe("Unknown  machine");
  });

  it("keeps a machine's group that bb names later, and translates it again when bb loses the machine", async () => {
    const instance = start(machineGroup("host_1", "Unknown machine", "Draft"));
    const label = byId("group-host_1");
    const text = label.firstChild as Text;
    expect(text.data).toBe(translated("Unknown machine"));
    text.data = name;
    label.setAttribute("title", name);
    await Promise.resolve();
    instance.flush();
    expect(text.data).toBe(name);
    expect(label.getAttribute("title")).toBe(name);
    text.data = "Unknown machine";
    label.setAttribute("title", "Unknown machine");
    await Promise.resolve();
    instance.flush();
    expect(text.data).toBe(translated("Unknown machine"));
    expect(label.getAttribute("title")).toBe(translated("Unknown machine"));
  });

  it("translates a hint of a machine's group or row only by a template that keeps the name whole", () => {
    // A machine named like bb's own group: the entry for bb's "Collapse
    // Threads section" or "Threads actions" must not read its name as bb's
    // group; a name with two spaces keeps both.
    start(
      machineGroup("host_1", "Threads", "Draft") +
        machineGroup("host_2", n, "Draft") +
        machineGroup("host_3", "East  coast", "Draft") +
        machineRow("Threads", "Online"),
    );
    const row = document.querySelector("[data-machine-row]")!;
    for (const [hint, machine] of [
      [byId("collapse-host_1"), "Threads"],
      [byId("actions-host_1"), "Threads"],
      [byId("collapse-host_2"), name],
      [byId("actions-host_2"), name],
      [byId("collapse-host_3"), "East  coast"],
      [byId("actions-host_3"), "East  coast"],
      [row.querySelector("a")!, "Threads"],
      [row.querySelector("button")!, "Threads"],
    ] as const) {
      expect(hint.getAttribute("aria-label"), hint.outerHTML).toContain(machine);
    }
    // The hint is still translated where a template keeps the name.
    expect(translated("Threads actions")).not.toBeNull();
  });

  it(`keeps "${name}" in each of bb's sentences around a machine's name, and translates bb's words there`, async () => {
    const instance = start();
    const elements = NAME_SENTENCES.map((words) => {
      const element = sentence(words.map((word) => (word === NAME ? name : word)));
      document.body.append(element);
      return element;
    });
    await Promise.resolve();
    instance.flush();
    elements.forEach((element, at) => {
      const words = NAME_SENTENCES[at]!;
      const nodes = [...element.childNodes] as Text[];
      words.forEach((word, index) => {
        if (word === NAME) expect(nodes[index]!.data, words.join(" ")).toBe(name);
      });
    });
    // bb's words beside the name are still translated: "Remove <name>?".
    const remove = elements[NAME_SENTENCES.findIndex((words) => words[0] === "Remove ")]!;
    expect(translated("Remove")).not.toBeNull();
    expect(remove.firstChild!.textContent!.trim()).not.toBe("Remove");
    expect(remove.childNodes[1]!.textContent).toBe(name);
  });

  it("keeps a name that bb puts into a sentence later", async () => {
    const instance = start(`<span id="marker">${n}</span>`);
    const element = sentence(["Move the server to ", "Draft"], "h2");
    document.body.append(element);
    instance.flush();
    (element.lastChild as Text).data = name;
    await Promise.resolve();
    instance.flush();
    expect(element.lastChild!.textContent).toBe(name);
    expect(byId("marker").textContent).toBe(translated(name));
  });

  it("gives a translated word back its name when bb writes a sentence around it", async () => {
    const instance = start();
    const element = sentence([name], "h2");
    document.body.append(element);
    await Promise.resolve();
    instance.flush();
    const piece = element.firstChild as Text;
    expect(piece.data).toBe(translated(name));
    element.prepend("Remove ");
    element.append("?");
    await Promise.resolve();
    instance.flush();
    expect(piece.data).toBe(name);
    expect(element.firstChild!.textContent!.trim()).not.toBe("Remove");
  });

  it('keeps a machine named "Move the server to" that just paired', async () => {
    const instance = start();
    const element = sentence(["Move the server to", " connected"], "h2");
    document.body.append(element);
    await Promise.resolve();
    instance.flush();
    expect(element.firstChild!.textContent).toBe("Move the server to");
  });

  it("gives a hint of ours back its name when bb makes the element a machine's option", async () => {
    const instance = start(`<div cmdk-item="" role="option" data-value="provider:any:worktree" aria-label="${n}" id="reused"></div>`);
    const option = byId("reused");
    expect(option.getAttribute("aria-label")).toBe(translated(name));
    option.setAttribute("data-value", "machine:host_1");
    option.remove();
    document.body.append(option);
    await Promise.resolve();
    instance.flush();
    expect(option.getAttribute("aria-label")).toBe(name);
  });

  it("collects no machine's name as missing", async () => {
    // Two of bb's strings no language translates: the collection keeps them,
    // unless one is a machine's name.
    const [machine, plain] = BB_STRINGS.filter(
      (text) =>
        /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
        REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
    );
    const instance = start(
      machineLabel(machine!, "name") + machineGroup("host_1", machine!, "Draft") + `<span>${plain}</span>`,
      { collectMissing: true },
    );
    document.body.append(sentence(["Remove ", machine!, "?"], "h2"));
    await Promise.resolve();
    instance.flush();
    const missing = instance.missingStrings().map(({ text }) => text);
    // The collector did run.
    expect(missing).toContain(plain);
    expect(missing.filter((text) => text.includes(machine!))).toEqual([]);
  });
});

describe.each(REGISTRY)("the server-move warning in %s (#153)", (locale) => {
  const english = [
    "This permanently deletes the database, settings and plugin data",
    " ",
    "",
    " kept when the server moved to ",
    "",
    ". The server on ",
    "",
    " is not affected.",
  ];
  const entry = ROWS[locale].find(({ en }) => en.startsWith("__BB_NODE_A__This permanently deletes"))!;

  function warning(machine: string, host: string) {
    const pieces = [...english];
    pieces[2] = machine;
    pieces[4] = host;
    pieces[6] = host;
    const element = sentence(pieces);
    element.setAttribute("data-slot", "dialog-description");
    document.body.append(element);
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return [...element.childNodes] as Text[];
  }

  /** The sentence the entry writes for these names, without whitespace. */
  function expected(machine: string, host: string): string {
    const texts = decodeRow(entry.text, splitMarkers(entry.en)!)!;
    const names = [machine, host, host];
    return texts
      .map((text, index) => (index % 2 === 1 ? names[(index - 1) / 2] : text))
      .join("")
      .replace(/\s+/g, "");
  }

  it.each([
    ["Desktop", "ПК"],
    ["ПК", "Desktop"],
    ["Server", "Server"],
    [machineLikeOrServer(locale), "Keyboard"],
  ])("reads as one sentence with %s and %s kept as they are", (machine, host) => {
    const nodes = warning(machine, host);
    expect(nodes[2]!.data).toBe(machine);
    expect(nodes[4]!.data).toBe(host);
    expect(nodes[6]!.data).toBe(host);
    expect(nodes[0]!.data).not.toBe(english[0]);
    expect(nodes[7]!.data.trim()).not.toBe(english[7]!.trim());
    expect(document.body.textContent!.replace(/\s+/g, "")).toBe(expected(machine, host));
  });

  it("holds when the machine is renamed, and keeps the new name", async () => {
    const nodes = warning("Desktop", "ПК");
    const before = nodes[0]!.data;
    nodes[2]!.data = "Laptop";
    await Promise.resolve();
    translator!.flush();
    expect(nodes[2]!.data).toBe("Laptop");
    expect(nodes[0]!.data).toBe(before);
    expect(document.body.textContent!.replace(/\s+/g, "")).toBe(expected("Laptop", "ПК"));
  });
});

function machineLikeOrServer(locale: DictionaryLocale): string {
  try {
    return machineLike(locale);
  } catch {
    return "Server";
  }
}
