// @vitest-environment jsdom
/**
 * Names in bb 0.52's usage pickers, the usage notes, and the Account
 * Pooler's dialogs (#217, #219, #209), in bb's markup as a throwaway bb
 * renders it:
 *
 * - The usage panel's picker of a machine or a usage source (its button,
 *   "Usage machine: <name>", its menu, a phone's drawer "Usage source") and
 *   the panel's tab panel ("<machine> usage for all accounts", "<machine>
 *   <provider> usage"); Settings → Usage's picker ("Usage source"). A name
 *   stays as written, a hint is translated around it, and the same markup
 *   with another label is translated as before.
 * - The notes of the usage panel and Settings → Usage: the plugin's own
 *   messages, "<message> Showing last update.", and "<machine> is offline.
 *   …" with the machine's name kept.
 * - The Account Pooler's dialogs: the details dialog titled by the
 *   account's label alone, "Remove <label>?", "Sign in again to <label>";
 *   bb's own titles ("Sign in to Claude", "Set priority") translated.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import { translateValue } from "./translate.js";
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
const hint = (id: string, attribute = "aria-label") => byId(id).getAttribute(attribute);

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** bb's Icon: an `svg` named by `data-icon`. */
const icon = (name: string) => `<svg data-icon="${name}" data-icon-root="" class="size-3.5 shrink-0" aria-hidden="true"></svg>`;

/**
 * The usage panel's picker (provider-usage `gt`): the button, "Usage
 * machine: <name>" and the name in a span, or "Usage machine" and bb's
 * "Usage" while it shows none.
 */
const panelPicker = (machine: string | null) =>
  `<button type="button" id="picker" aria-label="${machine === null ? "Usage machine" : `Usage machine: ${escape(machine)}`}"` +
  ` aria-haspopup="menu" aria-expanded="false" data-state="closed" class="h-6 shrink overflow-hidden px-1.5 text-2xs">` +
  `<span id="picker-name" class="block min-w-0 flex-1 truncate">${machine === null ? "Usage" : escape(machine)}</span></button>`;

/** The header's tabs where the panel shows more than one provider: "All accounts", then a provider's tab. */
const providerTabs = (providers: readonly string[], selected: number | "all") =>
  `<div role="tablist" aria-label="Usage provider" class="flex min-w-0 shrink items-center gap-0.5 overflow-x-auto">` +
  `<button id="tab-all" type="button" role="tab" title="All accounts" aria-label="All accounts" aria-selected="${selected === "all"}"` +
  ` class="relative flex h-6 shrink-0 items-center justify-center rounded-md px-2"><span aria-hidden="true" class="text-2xs font-medium">All</span></button>` +
  providers
    .map(
      (name, index) =>
        `<button id="tab-${index}" type="button" role="tab" title="${escape(name)}" aria-label="${escape(name)}" aria-selected="${selected === index}"` +
        ` class="relative flex h-6 shrink-0 items-center justify-center rounded-md w-7">${icon("Bot")}</button>`,
    )
    .join("") +
  `</div>`;

/**
 * The usage panel (provider-usage `ft`): the header (bb's "Usage" or the
 * providers' tabs, the picker, reload, collapse), then the tab panel.
 */
const usagePanel = (machine: string | null, panelLabel: string, body = "", providers?: readonly string[], selected: number | "all" = "all") =>
  `<div class="flex min-h-0 flex-col"><div data-provider-usage-header="" class="flex h-9 min-w-0 shrink-0 items-center gap-1 px-1.5">` +
  (providers === undefined
    ? `<span id="panel-title" class="px-1.5 text-2xs font-medium text-sidebar-foreground">Usage</span>`
    : providerTabs(providers, selected)) +
  `<div class="flex min-w-0 flex-1 justify-end">${panelPicker(machine)}</div>` +
  `<button type="button" aria-label="Reload provider usage">${icon("RotateCcw")}</button>` +
  `<button type="button" aria-label="Collapse provider usage">${icon("ChevronDown")}</button></div>` +
  `<div id="panel" role="tabpanel" aria-label="${escape(panelLabel)}" class="min-h-0 overflow-y-auto p-2.5">${body}</div></div>`;

/** A location of a usage picker: a machine (Laptop) or a usage source (Layers). */
interface Location {
  readonly name: string;
  readonly source?: boolean;
}

/** An item of the usage panel's menu (`Ce`, menuitemradio): the location's icon, its name, the check. */
const panelItem = ({ name, source }: Location, index: number, checked: boolean, phone = false) =>
  `<${phone ? 'button type="button"' : "div"} id="item-${index}" role="menuitemradio"${phone ? "" : ` aria-label="${escape(name)}"`}` +
  ` aria-checked="${checked}" tabindex="-1" class="flex items-center gap-2">` +
  icon(source === true ? "Layers" : "Laptop") +
  `<span id="item-${index}-name" class="min-w-0 flex-1 truncate">${escape(name)}</span>${icon("Check")}</${phone ? "button" : "div"}>`;

/** An item of Settings → Usage's menu (`z`, menuitem): the icon, the name, the check on the selected one only. */
const settingsItem = ({ name, source }: Location, index: number, checked: boolean, phone = false) =>
  `<${phone ? 'button type="button"' : "div"} id="item-${index}" role="menuitem" tabindex="-1" class="flex items-center gap-2">` +
  icon(source === true ? "Layers" : "Laptop") +
  `<span id="item-${index}-name" class="min-w-0 flex-1 truncate">${escape(name)}</span>${checked ? icon("Check") : ""}</${phone ? "button" : "div"}>`;

/** A menu as Radix renders it on a desktop: a portal labelled by its button. */
const desktopMenu = (labelledBy: string, items: string) =>
  `<div data-radix-popper-content-wrapper=""><div role="menu" id="menu" aria-labelledby="${labelledBy}" aria-orientation="vertical"` +
  ` data-state="open" tabindex="-1" class="max-w-72">${items}</div></div>`;

/** The menu on a phone: bb's drawer, labelled by its heading (the menu's `mobileTitle`). */
const phoneMenu = (title: string, items: string) =>
  `<div data-bb-portaled-overlay="" aria-labelledby="sheet-heading" aria-modal="true" data-persistent-drawer-content="" data-state="open"` +
  ` role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<h2 id="sheet-heading" class="sr-only">${title}</h2><div>${items}</div></div>`;

/** Settings → Usage's picker (`Q`): "Usage source", the location's icon, its name, a chevron. */
const settingsPicker = (location: Location, label = "Usage source") =>
  `<button type="button" id="source-picker" aria-label="${label}" aria-haspopup="menu" aria-expanded="false" data-state="closed"` +
  ` class="max-w-48 gap-1.5">${icon(location.source === true ? "Layers" : "Laptop")}` +
  `<span id="source-name" class="min-w-0 truncate">${escape(location.name)}</span>${icon("ChevronDown")}</button>`;

/** An account of the panel with a note (`mt`): the name, then bb's paragraph. */
const panelNote = (note: string) =>
  `<section aria-label="Personal" class="col-span-full grid grid-cols-subgrid"><div class="col-span-full flex h-5 min-w-0 items-center gap-1.5">` +
  `<h3 title="Personal" class="min-w-0 flex-1 truncate text-2xs font-medium">Personal</h3></div>` +
  `<p id="note" class="col-span-full text-2xs text-subtle-foreground">${escape(note)}</p></section>`;

/** A notice of the panel or Settings → Usage (`ut`, `Pm`): the icon, the message. */
const notice = (message: string) =>
  `<div role="status" class="flex min-w-0 items-start gap-1.5 text-2xs text-subtle-foreground">${icon("CloudOff")}` +
  `<span id="notice" class="min-w-0 flex-1">${escape(message)}</span></div>`;

/** The Account Pooler's row of an account (bb 0.52 account-pool): its handle, its button with the label, its menu, its details. */
const accountRow = (label: string, id = "acc") =>
  `<div data-bb-plugin-root="" data-bb-plugin="account-pool"><div><div style="transform: none;">` +
  `<button type="button" id="${id}-reorder" aria-label="Reorder ${escape(label)}" role="button" aria-roledescription="sortable"><svg></svg></button>` +
  `<div><button type="button" id="${id}-open" aria-label="Open ${escape(label)}"><div><div><span id="${id}-label">${escape(label)}</span>` +
  `<span>someone@example.com</span><span>Max</span><span>Active</span></div><div><span><span></span>Ready</span></div></div>` +
  `<div><div><div>5H</div><div>—</div></div></div></button>` +
  `<button aria-label="${escape(label)} actions" type="button" id="${id}-menu" aria-haspopup="menu"><svg></svg></button>` +
  `<button type="button" id="${id}-details" aria-label="Open ${escape(label)} details"><svg></svg></button></div></div></div></div>`;

/** The facts of the details dialog (`dl`): "Email", "Kind", "Priority", "Last used". */
const accountFacts =
  `<dl class="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 border-t border-border pt-4 text-sm">` +
  `<dt class="text-muted-foreground">Email</dt><dd class="break-all">someone@example.com</dd>` +
  `<dt class="text-muted-foreground">Kind</dt><dd>OAuth · claude.ai</dd>` +
  `<dt id="fact-priority" class="text-muted-foreground">Priority</dt><dd>1</dd>` +
  `<dt class="text-muted-foreground">Last used</dt><dd>Never</dd></dl>`;

/**
 * A dialog of the Account Pooler (`kn` in bb's DialogContent): marked as the
 * plugin's, labelled by its title (an `h2`), the close button, the body.
 */
const accountDialog = (title: string, body: string, plugin = "account-pool") =>
  `<div role="dialog" id="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-description" data-state="open"` +
  ` data-bb-plugin="${plugin}" data-bb-plugin-root="" data-bb-portaled-overlay="" tabindex="-1" class="fixed grid max-h-[85vh] sm:max-w-xl">` +
  `<div class="flex flex-col flex-row items-start justify-between gap-4 space-y-0">` +
  `<h2 id="dialog-title" class="text-lg font-semibold leading-none tracking-tight">${escape(title)}</h2>` +
  `<button type="button" class="-mr-1 shrink-0">${icon("X")}<span id="dialog-close" class="sr-only">Close</span></button></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div>`;

/** The same dialog on a phone: bb's drawer, marked as the plugin's, the dialog's parts inside. */
const accountDrawer = (title: string, body: string) =>
  `<div data-bb-portaled-overlay="" data-bb-plugin="account-pool" data-bb-plugin-root="" aria-labelledby="dialog-title" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<div class="grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto px-4 pt-2 pb-4"><div class="flex flex-row items-start justify-between gap-4">` +
  `<h2 id="dialog-title" class="text-lg font-semibold">${escape(title)}</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div></div>`;

/** The body of the "Set priority" dialog: a field, no facts. */
const priorityBody = `<label for="priority">Priority</label><input id="priority" type="number" value="1">`;

/** Machine names and usage sources' labels a person may give: one reads like a key in every language, one like a section, odd spaces and marks. */
const NAMES = ["Server", "Main", "Settings", "QA section", "East  coast", "$& and $1"];

describe.each(REGISTRY)("usage pickers, usage notes and the Account Pooler's dialogs in %s (#217, #219, #209)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);
  const general = (english: string) => translateValue(dictionary, english, templates);
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const usual = (english: string) => general(english) ?? english;

  /** Starts a translator over `markup`, with the user's own entries `user`. */
  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: user === undefined ? dictionary : dictionaryFor(locale, user),
      templates,
      nameHints: hints,
      usagePanel: usagePanelFor(locale),
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  /** The hint `attribute` of `id` was translated by the `place`'s entry around `names`, each kept whole. */
  function expectPlaced(id: string, place: Parameters<typeof hints.translate>[0], english: string, names: string | readonly string[]) {
    const output = hint(id);
    expect(output, english).toBe(hints.translate(place, english, names));
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    for (const name of typeof names === "string" ? [names] : names) expect(output, english).toContain(name);
  }

  it("has the labels the places are tested with", () => {
    for (const key of ["Usage", "Usage machine", "Usage source", "Provider usage", "Priority", "Set priority", "Settings", "Close"]) {
      expect(general(key), key).not.toBeNull();
    }
    for (const title of ["Sign in to Claude", "Sign in to Codex"]) expect(general(title), title).not.toBeNull();
  });

  describe("the usage panel's picker (#217)", () => {
    it.each(NAMES)("keeps the machine %j on its button and translates the button's hint around it", (name) => {
      start(usagePanel(name, `${name} usage for all accounts`, "", ["Claude Code", "Codex"]));
      expect(byId("picker-name").textContent).toBe(name);
      expectPlaced("picker", "usage-machine", `Usage machine: ${name}`, name);
      expectPlaced("panel", "usage-machine", `${name} usage for all accounts`, name);
    });

    it("translates bb's own words while it shows no machine", () => {
      start(usagePanel(null, "Provider usage"));
      expect(byId("picker-name").textContent).toBe(usual("Usage"));
      expect(byId("picker-name").textContent).not.toBe("Usage");
      expect(hint("picker")).toBe(usual("Usage machine"));
      expect(hint("panel")).toBe(usual("Provider usage"));
      expect(byId("panel-title").textContent).toBe(usual("Usage"));
    });

    it("keeps a machine named like bb's word beside it", () => {
      start(usagePanel("Usage", "Usage usage for all accounts", "", ["Claude Code", "Codex"]));
      expect(byId("picker-name").textContent).toBe("Usage");
      expectPlaced("picker", "usage-machine", "Usage machine: Usage", "Usage");
      expectPlaced("panel", "usage-machine", "Usage usage for all accounts", "Usage");
    });

    it("translates the button's name where its hint names another machine", () => {
      start(usagePanel("Settings", "Provider usage").replace('aria-label="Usage machine: Settings"', 'aria-label="Usage machine: Main"'));
      expect(byId("picker-name").textContent).toBe(usual("Settings"));
      expect(hint("picker")).toBe("Usage machine: Main");
    });

    it.each(NAMES)("translates the tab panel's hint around the machine %j and the selected provider", (name) => {
      start(usagePanel(name, `${name} Codex usage`, "", ["Claude Code", "Codex"], 1));
      expectPlaced("panel", "usage-machine", `${name} Codex usage`, [name, "Codex"]);
      // A provider whose name reads like a key keeps it too.
      start(usagePanel(name, `${name} Settings usage`, "", ["Settings", "Codex"], 0));
      expectPlaced("panel", "usage-machine", `${name} Settings usage`, [name, "Settings"]);
    });

    it("reads the single provider from the hint where the header has no tabs", () => {
      start(usagePanel("Server", "Server Claude Code usage"));
      expectPlaced("panel", "usage-machine", "Server Claude Code usage", ["Server", "Claude Code"]);
      expect(byId("panel-title").textContent).toBe(usual("Usage"));
    });

    it("translates bb's \"Provider usage\" also beside a machine, one named \"Provider\" too", () => {
      start(usagePanel("Server", "Provider usage", "", ["Claude Code", "Codex"], "all"));
      expect(hint("panel")).toBe(usual("Provider usage"));
      start(usagePanel("Provider", "Provider usage"));
      expect(hint("panel")).toBe(usual("Provider usage"));
      expectPlaced("picker", "usage-machine", "Usage machine: Provider", "Provider");
    });

    it("leaves the tab panel's hint English where it names another machine or provider", () => {
      start(usagePanel("Server", "Main usage for all accounts", "", ["Claude Code", "Codex"], "all"));
      expect(hint("panel")).toBe("Main usage for all accounts");
      start(usagePanel("Server", "Server Claude Code usage", "", ["Claude Code", "Codex"], 1));
      expect(hint("panel")).toBe("Server Claude Code usage");
    });

    it.each(NAMES)("keeps the location %j in the menu's items, on a desktop and a phone", (name) => {
      const locations: Location[] = [{ name }, { name: "Main", source: true }];
      start(usagePanel(name, "Provider usage") + desktopMenu("picker", locations.map((location, index) => panelItem(location, index, index === 0)).join("")));
      for (const [index, location] of locations.entries()) {
        expect(byId(`item-${index}-name`).textContent).toBe(location.name);
        expect(hint(`item-${index}`)).toBe(location.name);
      }
      start(usagePanel(name, "Provider usage") + phoneMenu("Usage source", locations.map((location, index) => panelItem(location, index, index === 0, true)).join("")));
      for (const [index, location] of locations.entries()) expect(byId(`item-${index}-name`).textContent).toBe(location.name);
      expect(byId("sheet-heading").textContent).toBe(usual("Usage source"));
    });

    it("keeps the names in the menu while the button shows none", () => {
      start(usagePanel(null, "Provider usage") + desktopMenu("picker", panelItem({ name: "Settings" }, 0, false)));
      expect(byId("item-0-name").textContent).toBe("Settings");
      expect(hint("item-0")).toBe("Settings");
    });

    it("follows the button from bb's \"Usage\" to a machine's name", async () => {
      start(usagePanel(null, "Provider usage"));
      expect(byId("picker-name").textContent).toBe(usual("Usage"));
      // React writes the name into the same text and the hint into the same button.
      byId("picker").setAttribute("aria-label", "Usage machine: Settings");
      byId("picker-name").firstChild!.nodeValue = "Settings";
      byId("panel").setAttribute("aria-label", "Settings usage for all accounts");
      await settle();
      expect(byId("picker-name").textContent).toBe("Settings");
      expectPlaced("picker", "usage-machine", "Usage machine: Settings", "Settings");
      expectPlaced("panel", "usage-machine", "Settings usage for all accounts", "Settings");
      // And back.
      byId("picker").setAttribute("aria-label", "Usage machine");
      byId("picker-name").firstChild!.nodeValue = "Usage";
      await settle();
      expect(byId("picker-name").textContent).toBe(usual("Usage"));
    });

    it("takes the user's own entry for a whole hint, never for the name alone", () => {
      start(usagePanel("Settings", "Settings usage for all accounts", "", ["Claude Code", "Codex"]), {
        "Usage machine: Settings": "⟪Usage machine: Settings⟫",
        Settings: "⟪Settings⟫",
      });
      expect(hint("picker")).toBe("⟪Usage machine: Settings⟫");
      expect(byId("picker-name").textContent).toBe("Settings");
      expectPlaced("panel", "usage-machine", "Settings usage for all accounts", "Settings");
    });

    it("gives a machine named \"Usage\" its English back when only the button's hint changes", async () => {
      start(usagePanel(null, "Provider usage"));
      expect(byId("picker-name").textContent).toBe(usual("Usage"));
      // React leaves the text alone: the name reads as bb's word did.
      byId("picker").setAttribute("aria-label", "Usage machine: Usage");
      await settle();
      expect(byId("picker-name").textContent).toBe("Usage");
      expectPlaced("picker", "usage-machine", "Usage machine: Usage", "Usage");
    });

    it("keeps a menu opened later", async () => {
      start(usagePanel("Server", "Provider usage"));
      document.body.insertAdjacentHTML("beforeend", desktopMenu("picker", panelItem({ name: "Settings" }, 0, true)));
      await settle();
      expect(byId("item-0-name").textContent).toBe("Settings");
      expect(hint("item-0")).toBe("Settings");
    });
  });

  describe("Settings → Usage's picker (#217)", () => {
    it.each(NAMES)("keeps the location %j on its button and in its menu", (name) => {
      const locations: Location[] = [{ name }, { name: "Main", source: true }, { name: "Settings" }];
      start(settingsPicker(locations[0]!) + desktopMenu("source-picker", locations.map((location, index) => settingsItem(location, index, index === 0)).join("")));
      expect(byId("source-name").textContent).toBe(name);
      expect(hint("source-picker")).toBe(usual("Usage source"));
      for (const [index, location] of locations.entries()) expect(byId(`item-${index}-name`).textContent).toBe(location.name);
      start(settingsPicker({ name, source: true }) + phoneMenu("Usage source", locations.map((location, index) => settingsItem(location, index, index === 0, true)).join("")));
      expect(byId("source-name").textContent).toBe(name);
      for (const [index, location] of locations.entries()) expect(byId(`item-${index}-name`).textContent).toBe(location.name);
    });

    it("translates the same markup under another label", () => {
      start(settingsPicker({ name: "Settings" }, "Organize") + desktopMenu("source-picker", settingsItem({ name: "Settings" }, 0, true)));
      expect(byId("source-name").textContent).toBe(usual("Settings"));
      expect(byId("item-0-name").textContent).toBe(usual("Settings"));
      start(phoneMenu("Organize", settingsItem({ name: "Settings" }, 0, true, true)));
      expect(byId("item-0-name").textContent).toBe(usual("Settings"));
    });
  });

  describe("the usage notes (#219)", () => {
    it.each(["Usage could not be refreshed.", "Usage resources could not be listed."])("translates the plugin's %j, alone and with its note", (message) => {
      start(usagePanel("Server", "Provider usage", panelNote(message)));
      expect(byId("note").textContent).toBe(exact(message));
      expect(exact(message)).not.toBeNull();
      const stale = `${message} Showing last update.`;
      start(usagePanel("Server", "Provider usage", panelNote(stale)));
      expect(byId("note").textContent).toBe(exact(stale));
      expect(exact(stale)).not.toBeNull();
    });

    it("translates bb's message before \"Showing last update.\", and leaves a provider's own message English", () => {
      const collected = "Usage could not be collected. Showing last update.";
      start(usagePanel("Server", "Provider usage", panelNote(collected)));
      expect(byId("note").textContent).toBe(general(collected));
      expect(byId("note").textContent).not.toBe(collected);
      expect(byId("note").textContent).toContain(exact("Usage could not be collected.")!.replace(/[.。]$/u, ""));
      const own = "Codex quota endpoint returned 503. Showing last update.";
      start(usagePanel("Server", "Provider usage", panelNote(own)));
      expect(byId("note").textContent).toBe(own);
      // bb's own sentence keeps its entry.
      start(usagePanel("Server", "Provider usage", notice("Couldn’t refresh. Showing last update.")));
      expect(byId("notice").textContent).toBe(exact("Couldn’t refresh. Showing last update."));
    });

    it.each(NAMES)("translates the offline notes around the machine %j", (name) => {
      for (const english of [`${name} is offline. Showing last update.`, `${name} is offline. Usage will refresh when it reconnects.`]) {
        start(usagePanel(name, "Provider usage", notice(english)));
        const output = byId("notice").textContent;
        expect(output, english).toBe(general(english));
        expect(output, english).not.toBe(english);
        expect(output, english).toContain(name);
      }
    });

    it("keeps a machine named like a key in its offline note", () => {
      start(notice("Host is offline. Showing last update."));
      expect(byId("notice").textContent).toContain("Host");
      expect(byId("notice").textContent).not.toContain(exact("Host is offline.") ?? "Host is offline.");
    });
  });

  describe("the Account Pooler's dialogs (#209)", () => {
    it.each(["Settings", "QA section", "Server"])("keeps the label %j as the details dialog's title, and translates the dialog's words", (label) => {
      start(accountRow(label) + accountDialog(label, accountFacts));
      expect(byId("dialog-title").textContent).toBe(label);
      expect(byId("fact-priority").textContent).toBe(usual("Priority"));
      expect(byId("dialog-close").textContent).toBe(usual("Close"));
      start(accountRow(label) + accountDrawer(label, accountFacts));
      expect(byId("dialog-title").textContent).toBe(label);
      expect(byId("fact-priority").textContent).toBe(usual("Priority"));
    });

    it("keeps the title among several accounts, and in a dialog opened later", async () => {
      start(accountRow("Personal", "a1") + accountRow("Settings", "a2"));
      document.body.insertAdjacentHTML("beforeend", accountDialog("Settings", accountFacts));
      await settle();
      expect(byId("dialog-title").textContent).toBe("Settings");
      expect(byId("fact-priority").textContent).toBe(usual("Priority"));
    });

    it("translates a title that is no account's label, a dialog without the facts, and another plugin's dialog", () => {
      start(accountRow("Personal") + accountDialog("Settings", accountFacts));
      expect(byId("dialog-title").textContent).toBe(usual("Settings"));
      start(accountRow("Settings") + accountDialog("Settings", priorityBody));
      expect(byId("dialog-title").textContent).toBe(usual("Settings"));
      start(accountRow("Settings") + accountDialog("Settings", accountFacts, "acme"));
      expect(byId("dialog-title").textContent).toBe(usual("Settings"));
    });

    it.each(["Settings", "QA section", "project", "$& and $1"])("translates \"Remove …?\" and \"Sign in again to …\" around the label %j", (label) => {
      for (const english of [`Remove ${label}?`, `Sign in again to ${label}`]) {
        start(accountRow(label) + accountDialog(english, "<p>Body</p>"));
        expectPlacedText("dialog-title", english, label);
        // On a phone, a drawer labelled by its title, like a group's touch sheet.
        start(accountRow(label) + accountDrawer(english, "<p>Body</p>"));
        expectPlacedText("dialog-title", english, label);
      }
    });

    it("never gives the title an entry of the same words (\"Remove project?\")", () => {
      for (const dialog of [accountDialog, accountDrawer]) {
        start(accountRow("project") + dialog("Remove project?", "<p>Body</p>"));
        expect(byId("dialog-title").textContent).not.toBe(exact("Remove project?"));
        expectPlacedText("dialog-title", "Remove project?", "project");
      }
    });

    it("translates bb's own titles of the dialogs", () => {
      for (const title of ["Sign in to Claude", "Sign in to Codex", "Set priority"]) {
        for (const dialog of [accountDialog, accountDrawer]) {
          start(accountRow("Settings") + dialog(title, priorityBody));
          expect(byId("dialog-title").textContent, title).toBe(usual(title));
          expect(byId("dialog-title").textContent, title).not.toBe(title);
        }
      }
    });

    it("takes the user's own entry for a whole title, never for the label alone", () => {
      start(accountRow("Settings") + accountDialog("Remove Settings?", "<p>Body</p>"), { "Remove Settings?": "⟪Remove Settings?⟫" });
      expect(byId("dialog-title").textContent).toBe("⟪Remove Settings?⟫");
      start(accountRow("Settings") + accountDialog("Settings", accountFacts), { Settings: "⟪Settings⟫" });
      expect(byId("dialog-title").textContent).toBe("Settings");
      start(accountRow("Settings") + accountDialog("Remove Settings?", "<p>Body</p>"), { Settings: "⟪Settings⟫" });
      expectPlacedText("dialog-title", "Remove Settings?", "Settings");
    });

    it("goes the usual way where the title names no account on the page", () => {
      start(accountRow("Personal") + accountDialog("Remove project?", "<p>Body</p>"));
      expect(byId("dialog-title").textContent).toBe(usual("Remove project?"));
    });

    /** The text of `id` was translated by the `account` entry around `label`, kept whole. */
    function expectPlacedText(id: string, english: string, label: string) {
      const output = byId(id).textContent;
      expect(output, english).toBe(hints.translate("account", english, label));
      expect(output, english).not.toBe(english);
      expect(output, english).toContain(label);
    }
  });
});
