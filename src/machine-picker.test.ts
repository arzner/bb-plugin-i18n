// @vitest-environment jsdom
/**
 * The machine a terminal starts on (#183, #185): bb 0.52's
 * TerminalHostSelector in a new tab's "Start terminal" and in a file
 * preview's header. With one machine it shows the name as a plain value,
 * with several as the button of a menu whose items (a portal: a Radix menu
 * labelled by the button, on a phone a drawer labelled by its heading) are
 * the machines. Nothing but bb's label "Machine" tells these names from
 * labels: in every language of the registry a name that reads like a label
 * stays as written there, the `title` "Machine: <name>" is translated
 * around the name kept whole, and the same markup with another label (the
 * composer's model, a reasoning level) is translated as before.
 */
import { afterEach, describe, expect, it } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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

/** bb's OptionDisplay (`so`): the label for screen readers, then the value. */
const valueDisplay = (label: string, value: string, id: string) =>
  `<div data-option-display="" id="${id}-display" title="${label}: ${escape(value)}" class="inline-flex h-6 max-w-40 px-1.5 text-xs">` +
  `<span class="flex min-w-0 items-center gap-1"><span id="${id}-label" class="sr-only">${label}<!---->: </span>` +
  `<span id="${id}" class="min-w-0 truncate" data-promptbox-full-label="">${escape(value)}</span></span></div>`;

/** The button of bb's select menu (`Wu`): the picker's label as `aria-label`, the value in a span titled "<label>: <value>". */
const menuButton = (label: string, value: string, id: string) =>
  `<button type="button" id="${id}" aria-label="${label}" aria-haspopup="menu" aria-expanded="true" data-state="open"` +
  ` class="h-8 w-fit max-w-full min-w-0 items-center justify-start gap-1 px-1 text-xs">` +
  `<span id="${id}-title" class="contents" title="${label}: ${escape(value)}"><span id="${id}-name" class="min-w-0 truncate">${escape(value)}</span></span>` +
  `<svg aria-hidden="true"></svg></button>`;

/** An item of that menu (`z`): the option's label (also its `title`), and bb's reason when it is disabled. */
const menuItem = (label: string, id: string, reason: string | null = null, tag = "div") =>
  `<${tag} role="menuitem" tabindex="-1" ${reason === null ? "" : 'aria-disabled="true" data-disabled="" '}` +
  `class="flex items-start justify-between gap-3 whitespace-normal"><span class="flex min-w-0 flex-1 items-start gap-2">` +
  `<span class="min-w-0 flex-1"><span id="${id}" class="block whitespace-normal break-words font-medium" title="${escape(label)}">${escape(label)}</span>` +
  (reason === null ? "" : `<span id="${id}-reason" class="mt-0.5 block text-xs text-muted-foreground">${reason}</span>`) +
  `</span></span><svg aria-hidden="true"></svg></${tag}>`;

/** The menu as Radix renders it on a desktop: a portal labelled by its button, bb's label, the items. */
const desktopMenu = (labelledBy: string | null, label: string, items: string, id = "menu") =>
  `<div data-radix-popper-content-wrapper=""><div role="menu" id="${id}"${labelledBy === null ? "" : ` aria-labelledby="${labelledBy}"`}` +
  ` aria-orientation="vertical" data-state="open" tabindex="-1"><div id="${id}-label" class="px-2 py-1.5 text-xs">${label}</div>${items}</div></div>`;

/** The menu on a phone: bb's drawer, labelled by its heading (the picker's label), its items buttons. */
const phoneMenu = (label: string, items: string, id = "sheet") =>
  `<div data-bb-portaled-overlay="" aria-labelledby="${id}-heading" aria-modal="true" data-persistent-drawer-content="" data-state="open"` +
  ` role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<h2 id="${id}-heading" class="sr-only">${label}</h2><div><div id="${id}-label" class="px-2 py-1.5 text-xs">${label}</div>${items}</div></div>`;

/** A file preview's header (ThreadSecondaryPanelTabContent): the picker first among the header's controls. */
const filePreviewHeader = (picker: string) =>
  `<div class="flex min-w-0 items-center gap-2 border-b px-3"><div class="min-w-0 flex-1"><span id="fp-file">README.md</span></div>` +
  `<div class="ml-auto flex shrink-0 items-center gap-1">${picker}` +
  `<button type="button" id="fp-wrap" aria-label="Wrap lines"><svg aria-hidden="true"></svg></button>` +
  `<button type="button" id="fp-actions" aria-label="File actions" aria-haspopup="menu"><svg aria-hidden="true"></svg></button></div></div>`;

/** A new tab's "Start terminal" with the picker in its trailing slot. */
const newTab = (picker: string) =>
  `<div class="relative scroll-mt-7"><button type="button" id="file-search-result-start-terminal" title="Start terminal" ` +
  `data-panel-new-tab-item="" class="flex min-w-0 flex-1 items-center gap-1.5"><span><svg aria-hidden="true"></svg></span>` +
  `<span id="terminal-label" class="min-w-0 flex-1 truncate">Start terminal</span></button>` +
  `<div class="relative flex min-w-0 shrink-0 items-center">${picker}</div></div>`;

/**
 * A machine name that `locale` would translate as a label: "Server",
 * "Desktop", "Laptop" or "Keyboard" (machine-names.test.ts).
 */
function machineLike(locale: DictionaryLocale): string {
  const context = contextFor(locale);
  const found = ["Server", "Desktop", "Laptop", "Keyboard"].find(
    (key) => context?.has(key) !== true && translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null,
  );
  if (found === undefined) throw new Error(`no machine-like label in ${locale}`);
  return found;
}

/** Names a person may give a machine: sentences, a template's words, characters of a replacement pattern. */
const ODD_NAMES = ["Open the door", "Machine: Server", "Start terminal", "{name}", "$& and $1", "East  coast", "Loading… soon"];

describe.each(REGISTRY)("the machine a terminal starts on in %s (#183, #185)", (locale) => {
  const name = machineLike(locale);
  const other = ["Keyboard", "Laptop", "Desktop", "Server", "Settings"].find(
    (key) => key !== name && translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null,
  )!;
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The `title` "Machine: <name>" as the terminal's name hint gives it. */
  const machineTitle = (machine: string) => {
    const output = hints.translate("terminal", `Machine: ${machine}`, machine);
    expect(output, machine).not.toBeNull();
    expect(output).toContain(machine);
    return output!;
  };

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has the words of bb's label and bb's values to translate", () => {
    expect(bbLabel("Machine")).not.toBe("Machine");
    for (const value of ["Loading…", "No machines"]) {
      expect(translateValue(dictionary, `Machine: ${value}`, null), value).not.toBeNull();
    }
    expect(bbLabel(name)).not.toBe(name);
    expect(bbLabel(other)).not.toBe(other);
  });

  it(`keeps a machine named "${name}" in a file preview's header, and translates its title around the name`, () => {
    start(filePreviewHeader(valueDisplay("Machine", name, "fp")));
    expect(byId("fp").textContent).toBe(name);
    expect(byId("fp-display").getAttribute("title")).toBe(machineTitle(name));
    expect((byId("fp-label").firstChild as Text).data).toBe(bbLabel("Machine"));
    expect(byId("fp-actions").getAttribute("aria-label")).toBe(bbLabel("File actions"));
    expect(byId("fp-wrap").getAttribute("aria-label")).toBe(bbLabel("Wrap lines"));
  });

  it(`keeps machines named "${name}" and "${other}" on the menu's button and in its items, desktop and phone`, () => {
    const items = menuItem(name, "item-a") + menuItem(other, "item-b", "Offline");
    start(
      filePreviewHeader(menuButton("Machine", name, "fp")) +
        desktopMenu("fp", "Machine", items) +
        phoneMenu("Machine", menuItem(name, "phone-a", null, "button") + menuItem(other, "phone-b", "Offline", "button")),
    );
    expect(byId("fp-name").textContent).toBe(name);
    expect(byId("fp-title").getAttribute("title")).toBe(machineTitle(name));
    expect(byId("fp").getAttribute("aria-label")).toBe(bbLabel("Machine"));
    for (const [id, machine] of [
      ["item-a", name],
      ["item-b", other],
      ["phone-a", name],
      ["phone-b", other],
    ] as const) {
      expect(byId(id).textContent, id).toBe(machine);
      expect(byId(id).getAttribute("title"), id).toBe(machine);
    }
    // bb's labels in the menu.
    expect(byId("item-b-reason").textContent).toBe(bbLabel("Offline"));
    expect(byId("phone-b-reason").textContent).toBe(bbLabel("Offline"));
    expect(byId("menu-label").textContent).toBe(bbLabel("Machine"));
    expect(byId("sheet-heading").textContent).toBe(bbLabel("Machine"));
    expect(byId("sheet-label").textContent).toBe(bbLabel("Machine"));
  });

  it("keeps the names in a new tab's slot too, the plain value and the menu", () => {
    start(
      newTab(valueDisplay("Machine", name, "one")) + newTab(menuButton("Machine", other, "several")) + desktopMenu("several", "Machine", menuItem(name, "tab-item")),
    );
    expect(byId("one").textContent).toBe(name);
    expect(byId("one-display").getAttribute("title")).toBe(machineTitle(name));
    expect(byId("several-name").textContent).toBe(other);
    expect(byId("several-title").getAttribute("title")).toBe(machineTitle(other));
    expect(byId("tab-item").textContent).toBe(name);
    expect(byId("terminal-label").textContent).toBe(bbLabel("Start terminal"));
  });

  it.each(ODD_NAMES)("keeps a machine named %j whole, in the value, the button, the items and the title", (machine) => {
    start(
      filePreviewHeader(valueDisplay("Machine", machine, "fp")) +
        newTab(menuButton("Machine", machine, "several")) +
        desktopMenu("several", "Machine", menuItem(machine, "item")) +
        phoneMenu("Machine", menuItem(machine, "phone", "Offline", "button")),
    );
    for (const id of ["fp", "several-name", "item", "phone"]) expect(byId(id).textContent, id).toBe(machine);
    expect(byId("fp-display").getAttribute("title")).toBe(machineTitle(machine));
    expect(byId("several-title").getAttribute("title")).toBe(machineTitle(machine));
    expect(byId("item").getAttribute("title")).toBe(machine);
    expect(byId("phone-reason").textContent).toBe(bbLabel("Offline"));
  });

  it("translates the same markup with another label: the composer's model, a reasoning level, a menu bb does not label", () => {
    start(
      menuButton("Model", name, "model") +
        desktopMenu("model", "Model", menuItem(name, "model-item") + menuItem(other, "model-other", "Offline"), "model-menu") +
        phoneMenu("Reasoning", menuItem(name, "reasoning-item", null, "button"), "reasoning") +
        desktopMenu(null, "Machine", menuItem(name, "loose-item"), "loose") +
        desktopMenu("nowhere", "Machine", menuItem(name, "lost-item"), "lost") +
        valueDisplay("Environment", name, "env"),
    );
    for (const id of ["model-name", "model-item", "model-other", "reasoning-item", "loose-item", "lost-item", "env"]) {
      expect(byId(id).textContent, id).toBe(bbLabel(id === "model-other" ? other : name));
    }
    expect(byId("model-other-reason").textContent).toBe(bbLabel("Offline"));
  });

  it("reads the menu's label in English: the button's hint and the drawer's heading are translated first", async () => {
    start(filePreviewHeader(menuButton("Machine", name, "fp")) + `<div id="portal"></div>`);
    expect(byId("fp").getAttribute("aria-label")).toBe(bbLabel("Machine"));
    // The menu opens later, in a portal.
    byId("portal").innerHTML = desktopMenu("fp", "Machine", menuItem(name, "late-item")) + phoneMenu("Machine", menuItem(other, "late-phone", null, "button"));
    await settle();
    expect(byId("late-item").textContent).toBe(name);
    expect(byId("late-phone").textContent).toBe(other);
    expect(byId("sheet-heading").textContent).toBe(bbLabel("Machine"));
  });

  it("gives the names in a menu their English back when bb labels the menu after its items, and takes them when it unlabels it", async () => {
    start(
      `<div id="portal">${desktopMenu(null, "Machine", menuItem(name, "early-item"), "early")}</div>` +
        desktopMenu("later-button", "Machine", menuItem(other, "orphan-item"), "orphan") +
        `<div id="slot"></div>`,
    );
    expect(byId("early-item").textContent).toBe(bbLabel(name));
    expect(byId("orphan-item").textContent).toBe(bbLabel(other));
    // Radix sets the label; the button the other menu names comes later.
    byId("slot").innerHTML = filePreviewHeader(menuButton("Machine", name, "later-button"));
    byId("early").setAttribute("aria-labelledby", "later-button");
    await settle();
    for (const [id, machine] of [
      ["early-item", name],
      ["orphan-item", other],
    ] as const) {
      expect(byId(id).textContent, id).toBe(machine);
      expect(byId(id).getAttribute("title"), id).toBe(machine);
    }
    byId("early").removeAttribute("aria-labelledby");
    await settle();
    expect(byId("early-item").textContent).toBe(bbLabel(name));
  });

  it("reads the title again when the picker's name comes after it", async () => {
    start(filePreviewHeader(valueDisplay("Machine", name, "fp")));
    const value = byId("fp");
    value.textContent = "";
    await settle();
    expect(byId("fp-display").getAttribute("title")).toBe(`Machine: ${name}`);
    value.textContent = name;
    await settle();
    expect(byId("fp-display").getAttribute("title")).toBe(machineTitle(name));
  });

  it("takes a machine's name longer than a label", () => {
    const long = "m".repeat(1000);
    start(filePreviewHeader(valueDisplay("Machine", long, "fp")) + newTab(menuButton("Machine", long, "btn")));
    expect(byId("fp-display").getAttribute("title")).toBe(machineTitle(long));
    expect(byId("btn-title").getAttribute("title")).toBe(machineTitle(long));
  });

  it('translates bb\'s "Loading…" and "No machines" in the file preview\'s header and its title', () => {
    start(
      filePreviewHeader(valueDisplay("Machine", "Loading…", "loading")) +
        filePreviewHeader(valueDisplay("Machine", "No machines", "none")) +
        newTab(menuButton("Machine", "Loading…", "named")),
    );
    expect(byId("loading").textContent).toBe(bbLabel("Loading…"));
    expect(byId("none").textContent).toBe(bbLabel("No machines"));
    expect(byId("loading-display").getAttribute("title")).toBe(translateValue(dictionary, "Machine: Loading…", null));
    expect(byId("none-display").getAttribute("title")).toBe(translateValue(dictionary, "Machine: No machines", null));
    // The menu's button always names a machine.
    expect(byId("named-name").textContent).toBe("Loading…");
    expect(byId("named-title").getAttribute("title")).toBe(machineTitle("Loading…"));
  });

  it("leaves the title English when it names another machine than the picker shows", () => {
    start(
      filePreviewHeader(valueDisplay("Machine", name, "fp").replace(`title="Machine: ${name}"`, 'title="Machine: Atlas"')) +
        newTab(menuButton("Machine", name, "btn").replace(`title="Machine: ${name}"`, 'title="Machine: Atlas"')) +
        `<span id="loose" title="Machine: ${name}">x</span>`,
    );
    expect(byId("fp-display").getAttribute("title")).toBe("Machine: Atlas");
    expect(byId("btn-title").getAttribute("title")).toBe("Machine: Atlas");
    // Outside a picker the hint is no terminal's.
    expect(byId("loose").getAttribute("title")).toBe(translateValue(dictionary, `Machine: ${name}`, templates) ?? `Machine: ${name}`);
  });

  it("gives a translation of ours its English back when bb moves it into a machine's name", async () => {
    start(
      filePreviewHeader(menuButton("Machine", "Atlas", "fp")) +
        desktopMenu("fp", "Machine", menuItem("Atlas", "item")) +
        `<p><span id="loose">${escape(name)}</span><span id="loose2">${escape(name)}</span></p>`,
    );
    const loose = byId("loose").firstChild as Text;
    const loose2 = byId("loose2").firstChild as Text;
    expect(loose.data).toBe(bbLabel(name));
    byId("fp-name").replaceChildren(loose);
    byId("item").replaceChildren(loose2);
    await settle();
    expect(byId("fp-name").textContent).toBe(name);
    expect(byId("item").textContent).toBe(name);
  });

  it("collects no machine's name as missing", async () => {
    // One of bb's strings no language translates: a machine named so is a name.
    const machine = BB_STRINGS.find(
      (text) =>
        /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
        REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
    )!;
    const instance = start(
      filePreviewHeader(valueDisplay("Machine", machine, "fp")) +
        newTab(menuButton("Machine", machine, "btn")) +
        desktopMenu("btn", "Machine", menuItem(machine, "item")) +
        phoneMenu("Machine", menuItem(machine, "phone", null, "button")),
      { collectMissing: true },
    );
    await settle();
    expect(instance.missingStrings().filter(({ text }) => text.includes(machine))).toEqual([]);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(filePreviewHeader(valueDisplay("Machine", name, "fp")) + newTab(menuButton("Machine", other, "btn")));
    translator!.stop();
    translator = null;
    expect(byId("fp-display").getAttribute("title")).toBe(`Machine: ${name}`);
    expect(byId("btn-title").getAttribute("title")).toBe(`Machine: ${other}`);
    expect(byId("btn").getAttribute("aria-label")).toBe("Machine");
    expect(byId("fp-label").textContent).toBe("Machine: ");
  });
});

describe("the machine picker's places by markup alone", () => {
  it("marks none of them as a name: only the picker's label does, at runtime", () => {
    document.body.innerHTML =
      filePreviewHeader(valueDisplay("Machine", "Server", "fp")) + desktopMenu("fp", "Machine", menuItem("Server", "item"));
    expect(byId("fp").closest(USER_CONTENT_SELECTOR)).toBeNull();
    expect(byId("item").closest(USER_CONTENT_SELECTOR)).toBeNull();
  });
});
