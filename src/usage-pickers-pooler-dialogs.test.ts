// @vitest-environment jsdom
/**
 * Names in bb 0.52's usage pickers, the usage notes, and the Account
 * Pooler's dialogs (#217, #219, #209), in bb's markup as a throwaway bb
 * renders it:
 *
 * - The usage panel's picker of a machine or a usage source (its button,
 *   "Usage machine: <name>", its menu, a phone's drawer "Usage source") and
 *   the panel's tab panel ("<machine> usage for all accounts", "<machine>
 *   <provider> usage"), in bb 0.43's panel too; Settings → Usage's picker
 *   ("Usage source"). A name stays as written, a hint is translated around
 *   it, and the same markup with another label is translated as before.
 * - The notes of the usage panel and Settings → Usage: the plugin's own
 *   messages, bb's "<message> Showing last update." by exact entries (a
 *   provider's own message stays English), and "<machine> is offline. …"
 *   with the machine's name kept.
 * - The Account Pooler's dialogs: the details dialog titled by the
 *   account's label alone (told by its facts, whenever they come),
 *   "Remove <label>?", "Sign in again to <label>" (the label read from the
 *   title); bb's own titles ("Sign in to Claude", "Set priority")
 *   translated.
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

/**
 * bb 0.43's usage panel: the providers' `w-8` tabs, the picker right in the
 * header with the name a span deeper, and the tab panel always "<machine>
 * <provider> usage".
 */
const usagePanel043 = (machine: string, providers: readonly string[], selected: number, body = "") =>
  `<div class="flex min-h-0 flex-col"><div data-provider-usage-header="" class="flex h-9 min-w-0 shrink-0 items-center gap-1 px-1.5">` +
  `<div role="tablist" aria-label="Usage provider" class="flex min-w-0 flex-1 items-center gap-0.5">` +
  providers
    .map(
      (name, index) =>
        `<button id="tab-${index}" type="button" role="tab" aria-label="${escape(name)}" aria-selected="${selected === index}"` +
        ` class="relative flex h-6 shrink-0 items-center justify-center rounded-md w-8">${icon("Bot")}</button>`,
    )
    .join("") +
  `</div><button type="button" id="picker" aria-label="Usage machine: ${escape(machine)}" aria-haspopup="menu" aria-expanded="false"` +
  ` data-state="closed" class="h-6 max-w-32 px-1.5 text-2xs"><span class="flex min-w-0 items-center gap-1">` +
  `<span id="picker-name" class="min-w-0 truncate">${escape(machine)}</span></span></button>` +
  `<button type="button" aria-label="Reload provider usage">${icon("RotateCcw")}</button></div>` +
  `<div id="panel" role="tabpanel" aria-label="${escape(`${machine} ${providers[selected]!} usage`)}" class="min-h-0 overflow-y-auto p-2.5">${body}</div></div>`;

/**
 * An item of bb 0.43's menu of the usage panel: the machine's status dot,
 * its name, bb's "Offline" for a machine that is, the check; on a phone a
 * button in the drawer "Usage machine".
 */
const panelItem043 = (name: string, index: number, checked: boolean, offline = false, phone = false) =>
  `<${phone ? 'button type="button"' : "div"} id="item-${index}" role="menuitemradio" aria-label="${escape(name)}" aria-checked="${checked}"` +
  ` tabindex="-1" class="flex items-center justify-between gap-3"><span class="flex min-w-0 flex-1 items-center gap-1.5">` +
  `<span aria-hidden="true" class="size-1.5 shrink-0 rounded-full ${offline ? "border border-muted-foreground" : "bg-success"}"></span>` +
  `<span id="item-${index}-name" class="min-w-0 truncate">${escape(name)}</span>` +
  (offline ? `<span id="item-${index}-offline" class="shrink-0 text-muted-foreground">Offline</span>` : "") +
  `</span>${icon("Check")}</${phone ? "button" : "div"}>`;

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

/** A notice of the panel (`ut`): the icon, the message; put it in the panel's tab panel. */
const notice = (message: string) =>
  `<div role="status" class="flex min-w-0 items-start gap-1.5 text-2xs text-subtle-foreground">${icon("CloudOff")}` +
  `<span id="notice" class="min-w-0 flex-1">${escape(message)}</span></div>`;

/** An account's card on Settings → Usage with its note under the heading. */
const settingsAccountNote = (note: string) =>
  `<section class="@container/usage-settings space-y-3"><section aria-labelledby="account-heading" class="py-3"><div class="min-w-0">` +
  `<h3 id="account-heading" class="text-sm font-semibold text-foreground">Personal</h3>` +
  `<p id="note" class="text-xs text-muted-foreground">${escape(note)}</p></div></section></section>`;

/**
 * An account's card on Settings → Usage (`X`) with its state beside the
 * heading (`T`: a paragraph in the `div` after the heading), or with its
 * windows under it (`div.pl-6`: a window's name, its use, its reset line).
 */
const settingsAccountState = (state: { readonly text: string } | { readonly reset: string }) =>
  `<section class="@container/usage-settings space-y-3"><section aria-labelledby="account-heading" class="space-y-3.5 py-3.5">` +
  `<div class="flex items-start justify-between gap-2"><div class="flex min-w-0 flex-1 items-start gap-2.5">` +
  `<span aria-hidden="true" class="mt-0.5 shrink-0"><svg></svg></span><div class="min-w-0 flex-1">` +
  `<h3 id="account-heading" class="text-sm font-semibold text-foreground">Claude Code</h3>` +
  ("text" in state ? `<div><p id="state" class="text-xs text-muted-foreground">${escape(state.text)}</p></div>` : "") +
  `</div></div></div>` +
  ("reset" in state
    ? `<div class="pl-6"><div class="space-y-3.5"><div class="space-y-1"><div class="flex items-baseline justify-between gap-2">` +
      `<span class="text-xs text-foreground">5h</span><span class="text-xs tabular-nums text-muted-foreground">40% used</span></div>` +
      `<div class="h-1.5 w-full overflow-hidden rounded-full bg-muted"><div class="h-full rounded-full"></div></div>` +
      `<p id="reset" class="text-xs text-muted-foreground">${escape(state.reset)}</p></div></div></div>`
    : "") +
  `</section></section>`;

/** Settings → Usage's section with its notice (`Pm`): the `Info` icon, the message. */
const settingsNotice = (message: string) =>
  `<section class="@container/usage-settings space-y-3"><div class="rounded-lg border border-border bg-card px-4 py-3.5">` +
  `<div role="status" class="flex min-w-0 items-start text-xs text-muted-foreground gap-2 rounded-md bg-muted/60 px-2.5 py-2">` +
  `${icon("Info")}<span id="notice" class="min-w-0 flex-1">${escape(message)}</span></div></div></section>`;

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

  /** A word with an entry while the word with "!" has none: "Failed!" reads as "Failed" as a label. */
  const markedWord = () =>
    ["Failed", "Error", "Offline", "Unavailable"].find(
      (each) => dictionary[each] !== undefined && dictionary[`${each}!`] === undefined && exact(each) !== null,
    )!;

  /**
   * Shows `markup` with its usage panel's header taken out: the returned
   * call puts the header back before the tab panel, as bb may render it
   * after the panel.
   */
  async function headerLater(markup: string, user?: Readonly<Record<string, string>>) {
    start('<div id="host"></div>', user);
    const holder = document.createElement("template");
    holder.innerHTML = markup;
    const header = holder.content.querySelector("[data-provider-usage-header]")!;
    header.remove();
    byId("host").append(holder.content);
    await settle();
    return async () => {
      byId("panel").before(header);
      await settle();
    };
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

    it("leaves the tab panel's hint English where it names another machine", () => {
      start(usagePanel("Server", "Main usage for all accounts", "", ["Claude Code", "Codex"], "all"));
      expect(hint("panel")).toBe("Main usage for all accounts");
      start(usagePanel("Server", "Main Codex usage", "", ["Claude Code", "Codex"], 1));
      expect(hint("panel")).toBe("Main Codex usage");
    });

    it("reads the provider from the hint itself, whichever tab the header shows selected", () => {
      start(usagePanel("Server", "Server Claude Code usage", "", ["Claude Code", "Codex"], 1));
      expectPlaced("panel", "usage-machine", "Server Claude Code usage", ["Server", "Claude Code"]);
    });

    it("gives the tab panel's hint its English back when the header goes", async () => {
      start(usagePanel("Server", "Server usage for all accounts", "", ["Claude Code", "Codex"]));
      expectPlaced("panel", "usage-machine", "Server usage for all accounts", "Server");
      document.querySelector("[data-provider-usage-header]")!.remove();
      await settle();
      expect(hint("panel")).toBe("Server usage for all accounts");
    });

    it("translates the tab panel's hint when the header comes after the panel", async () => {
      const holder = document.createElement("div");
      holder.innerHTML = usagePanel("Server", "Server usage for all accounts", "", ["Claude Code", "Codex"]);
      const header = holder.querySelector("[data-provider-usage-header]")!;
      header.remove();
      start(holder.innerHTML);
      expect(hint("panel")).toBe("Server usage for all accounts");
      byId("panel").before(header);
      await settle();
      expect(byId("picker-name").textContent).toBe("Server");
      expectPlaced("panel", "usage-machine", "Server usage for all accounts", "Server");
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

    it.each(NAMES)("keeps the machine %j in bb 0.43's panel, and translates its hints around it", (name) => {
      start(usagePanel043(name, ["Claude Code", "Codex"], 1));
      expect(byId("picker-name").textContent).toBe(name);
      expectPlaced("picker", "usage-machine", `Usage machine: ${name}`, name);
      expectPlaced("panel", "usage-machine", `${name} Codex usage`, [name, "Codex"]);
    });

    it("follows the names in the same hint, one change of the header at a time, and a header bb renders anew", async () => {
      start(usagePanel("East", "East Coast Codex usage", "", ["Coast Codex", "Codex"], 0));
      expectPlaced("panel", "usage-machine", "East Coast Codex usage", ["East", "Coast Codex"]);
      byId("picker").setAttribute("aria-label", "Usage machine: East Coast");
      await settle();
      byId("picker-name").firstChild!.nodeValue = "East Coast";
      await settle();
      byId("tab-0").setAttribute("aria-selected", "false");
      byId("tab-1").setAttribute("aria-selected", "true");
      await settle();
      expectPlaced("panel", "usage-machine", "East Coast Codex usage", ["East Coast", "Codex"]);
      // The button's own hint, written before the name it shows.
      expectPlaced("picker", "usage-machine", "Usage machine: East Coast", "East Coast");
      // The whole header replaced: "East" again.
      const holder = document.createElement("div");
      holder.innerHTML = usagePanel("East", "", "", ["Coast Codex", "Codex"], 0);
      document.querySelector("[data-provider-usage-header]")!.replaceWith(holder.querySelector("[data-provider-usage-header]")!);
      await settle();
      expectPlaced("panel", "usage-machine", "East Coast Codex usage", ["East", "Coast Codex"]);
    });

    it("reads the tab panel's hint again where it reads the same for another machine and provider", async () => {
      // "East Coast Codex usage": the machine "East" and the provider "Coast Codex" …
      start(usagePanel("East", "East Coast Codex usage", "", ["Coast Codex", "Codex"], 0));
      expectPlaced("panel", "usage-machine", "East Coast Codex usage", ["East", "Coast Codex"]);
      // … then "East Coast" and "Codex": React leaves the hint as it was.
      byId("picker").setAttribute("aria-label", "Usage machine: East Coast");
      byId("picker-name").firstChild!.nodeValue = "East Coast";
      byId("tab-0").setAttribute("aria-selected", "false");
      byId("tab-1").setAttribute("aria-selected", "true");
      await settle();
      // (Korean keeps the English order, so both pairs read the same there.)
      expectPlaced("panel", "usage-machine", "East Coast Codex usage", ["East Coast", "Codex"]);
    });

    it.each(NAMES)("keeps the machine %j in bb 0.43's menu, on a desktop and a phone, and translates bb's \"Offline\"", (name) => {
      const names = [name, "Settings"];
      const items = (phone: boolean) => names.map((each, index) => panelItem043(each, index, index === 0, index === 1, phone)).join("");
      start(usagePanel043(name, ["Claude Code", "Codex"], 0) + desktopMenu("picker", items(false)));
      for (const [index, each] of names.entries()) {
        expect(byId(`item-${index}-name`).textContent).toBe(each);
        expect(hint(`item-${index}`)).toBe(each);
      }
      expect(byId("item-1-offline").textContent).toBe(usual("Offline"));
      start(usagePanel043(name, ["Claude Code", "Codex"], 0) + phoneMenu("Usage machine", items(true)));
      for (const [index, each] of names.entries()) expect(byId(`item-${index}-name`).textContent).toBe(each);
      expect(byId("sheet-heading").textContent).toBe(usual("Usage machine"));
    });

    it("translates bb 0.43's menu items under another label", () => {
      start(phoneMenu("Organize", panelItem043("Settings", 0, true, false, true)));
      expect(byId("item-0-name").textContent).toBe(usual("Settings"));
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

    it.each([
      "Usage could not be collected.",
      "Claude Code could not read this account's plan usage.",
      "Claude Code is signed in with an API key, a cloud provider or a `claude setup-token` token, which cannot read plan usage.",
      "Codex is authenticated with an API key, which has no subscription usage limits.",
    ])("translates bb's %j before \"Showing last update.\" by its own entry", (message) => {
      const stale = `${message} Showing last update.`;
      expect(exact(stale)).not.toBeNull();
      start(usagePanel("Server", "Provider usage", panelNote(stale)));
      expect(byId("note").textContent).toBe(exact(stale));
      expect(byId("note").textContent).not.toBe(stale);
    });

    it("leaves a provider's own message English before \"Showing last update.\", behind bb's \"Error ·\" too", () => {
      for (const own of [
        "Codex quota endpoint returned 503. Showing last update.",
        "Error · Codex quota endpoint returned 503. Showing last update.",
        "Error · Usage could not be collected. Showing last update.",
      ]) {
        start(usagePanel("Server", "Provider usage", panelNote(own)));
        expect(byId("note").textContent, own).toBe(own);
      }
      // bb's own sentence keeps its entry.
      start(usagePanel("Server", "Provider usage", notice("Couldn’t refresh. Showing last update.")));
      expect(byId("notice").textContent).toBe(exact("Couldn’t refresh. Showing last update."));
    });

    it.each(NAMES)("translates the offline notices around the machine %j, in the panel and on Settings → Usage", (name) => {
      for (const english of [`${name} is offline. Showing last update.`, `${name} is offline. Usage will refresh when it reconnects.`]) {
        for (const markup of [usagePanel(name, "Provider usage", notice(english)), settingsNotice(english)]) {
          start(markup);
          const output = byId("notice").textContent;
          expect(output, english).toBe(hints.translate("usage-machine", english, name));
          expect(output, english).not.toBe(english);
          expect(output, english).toContain(name);
        }
      }
    });

    it("keeps a machine named like a key in its offline notice", () => {
      start(usagePanel("Host", "Provider usage", notice("Host is offline. Showing last update.")));
      expect(byId("notice").textContent).toContain("Host");
      expect(byId("notice").textContent).not.toContain(exact("Host is offline.") ?? "Host is offline.");
    });

    it("reads an account's note by exact entries only, in the panel and on Settings → Usage", () => {
      const notes = [
        (note: string) => usagePanel("Server", "Provider usage", panelNote(note)),
        settingsAccountNote,
        (note: string) => settingsAccountState({ text: note }).replace('id="state"', 'id="note"'),
      ];
      for (const markup of notes) {
        // A provider's message that starts like a template ("On {name}").
        for (const own of ["On this machine the quota endpoint is offline. Showing last update.", "On this machine the quota endpoint is offline."]) {
          start(markup(own));
          expect(byId("note").textContent, own).toBe(own);
        }
        // bb's messages, and the whole note with "Showing last update.".
        for (const english of ["Usage not reported.", "Usage could not be refreshed. Showing last update."]) {
          start(markup(english));
          expect(byId("note").textContent, english).toBe(exact(english));
          expect(exact(english), english).not.toBeNull();
        }
      }
      // The user's own entry for the whole note.
      start(settingsAccountNote("On this machine the quota endpoint is offline."), { "On this machine the quota endpoint is offline.": "⟪note⟫" });
      expect(byId("note").textContent).toBe("⟪note⟫");
      start(settingsAccountState({ text: "On this machine the quota endpoint is offline." }), { "On this machine the quota endpoint is offline.": "⟪note⟫" });
      expect(byId("state").textContent).toBe("⟪note⟫");
    });

    it("reads a note without the entry of its words before the last mark", () => {
      // A word with an entry, the word with "!" none: elsewhere a label reads as the word does.
      const note = `${markedWord()}!`;
      expect(general(note)).not.toBeNull();
      for (const markup of [(text: string) => usagePanel("Server", "Provider usage", panelNote(text)), settingsAccountNote]) {
        start(markup(note));
        expect(byId("note").textContent).toBe(note);
      }
      start(settingsAccountState({ text: note }));
      expect(byId("state").textContent).toBe(note);
    });

    it("translates the reset line of an account's window on Settings → Usage as a label", () => {
      const reset = "Resets in 2 hr 33 min";
      expect(general(reset)).not.toBeNull();
      start(settingsAccountState({ reset }));
      expect(byId("reset").textContent).toBe(general(reset));
    });

    it("reads the notes of a panel whose header bb renders after them", async () => {
      const own = "On this machine the quota endpoint is offline.";
      let render = await headerLater(usagePanel("Server", "Provider usage", panelNote(own)));
      expect(byId("note").textContent).toBe(own);
      await render();
      expect(byId("note").textContent).toBe(own);
      // bb 0.43: the name and bb's sentence in two texts under a provider's heading.
      const english = "Settings is offline. Usage will refresh when it reconnects.";
      render = await headerLater(usagePanel043("Settings", ["Claude Code"], 0, `<div class="mt-2.5"><p id="notice" class="text-xs text-muted-foreground"></p></div>`));
      byId("notice").append("Settings", " is offline. Usage will refresh when it reconnects.");
      await settle();
      await render();
      expect(byId("notice").textContent).toBe(english);
      // bb 0.43: the sentence right in the tab panel.
      render = await headerLater(usagePanel043("Settings", ["Claude Code"], 0, `<p id="notice" class="text-xs text-muted-foreground">${english}</p>`));
      expect(byId("notice").textContent).toBe(english);
      await render();
      expect(byId("notice").textContent).toBe(hints.translate("usage-machine", english, "Settings"));
    });

    it("reads bb 0.43's offline notice with the machine its picker shows", async () => {
      const english = "Settings is offline. Usage will refresh when it reconnects.";
      // No provider: the sentence right in the tab panel, one text.
      start(usagePanel043("Settings", ["Claude Code"], 0, `<p id="notice" class="text-xs text-muted-foreground">${english}</p>`));
      expect(byId("notice").textContent).toBe(hints.translate("usage-machine", english, "Settings"));
      expect(byId("notice").textContent).not.toBe(english);
      expect(byId("notice").textContent).toContain("Settings");
      // Another machine than the picker shows: English.
      start(usagePanel043("Server", ["Claude Code"], 0, `<p id="notice" class="text-xs text-muted-foreground">${english}</p>`));
      expect(byId("notice").textContent).toBe(english);
      // Under a provider's heading: the name and the sentence in two texts, both kept.
      start(usagePanel043("Settings", ["Claude Code"], 0, `<div class="mt-2.5"><p id="notice" class="text-xs text-muted-foreground"></p></div>`));
      byId("notice").append("Settings", " is offline. Usage will refresh when it reconnects.");
      await settle();
      expect(byId("notice").textContent).toBe(english);
    });

    it("leaves a provider's error in bb 0.43's panel English, also one that reads like a notice", () => {
      // Under a provider's heading the error is one text; bb 0.43 writes no "Showing last update.".
      const errors = [
        "Settings is offline. Usage will refresh when it reconnects.",
        "Settings is offline. Showing last update.",
        "On this machine the quota endpoint is offline.",
      ];
      for (const error of errors) {
        start(usagePanel043("Settings", ["Claude Code"], 0, `<div class="mt-2.5"><p id="notice" class="text-xs text-muted-foreground">${error}</p></div>`));
        expect(byId("notice").textContent, error).toBe(error);
      }
      for (const error of errors.slice(1)) {
        start(usagePanel043("Settings", ["Claude Code"], 0, `<p id="notice" class="text-xs text-muted-foreground">${error}</p>`));
        expect(byId("notice").textContent, error).toBe(error);
      }
      // bb's own words there still translate.
      const own = "No providers report usage limits on this machine.";
      expect(exact(own)).not.toBeNull();
      start(usagePanel043("Settings", ["Claude Code"], 0, `<p id="notice" class="text-xs text-muted-foreground">${own}</p>`));
      expect(byId("notice").textContent).toBe(exact(own));
    });

    it("takes the user's own entry for bb 0.43's notice, also one without its last mark", async () => {
      const english = "Settings is offline. Usage will refresh when it reconnects.";
      const user = { "Settings is offline. Usage will refresh when it reconnects": "⟪offline⟫" };
      const mine = translateValue(dictionaryFor(locale, user), english, null);
      expect(mine).toContain("⟪offline⟫");
      const markup = usagePanel043("Settings", ["Claude Code"], 0, `<p id="notice" class="text-xs text-muted-foreground">${english}</p>`);
      start(markup, user);
      expect(byId("notice").textContent).toBe(mine);
      const render = await headerLater(markup, user);
      expect(byId("notice").textContent).toBe(mine);
      await render();
      expect(byId("notice").textContent).toBe(mine);
    });

    it("reads a note afresh once bb moves it out of the usage views", async () => {
      // Read as a label while no header tells the panel, given back as a note, then a label again.
      const note = `${markedWord()}!`;
      const render = await headerLater(usagePanel043("Server", ["Claude Code"], 0, `<p id="note" class="text-xs text-muted-foreground">${note}</p>`));
      expect(byId("note").textContent).toBe(general(note));
      expect(general(note)).not.toBe(note);
      await render();
      expect(byId("note").textContent).toBe(note);
      document.body.append(byId("note"));
      await settle();
      expect(byId("note").textContent).toBe(general(note));
    });

    it("leaves a provider's message that reads like a notice English, and the same words outside the usage views", () => {
      for (const own of ["API endpoint is offline. Showing last update.", "Server is offline. Usage will refresh when it reconnects."]) {
        // An account's note: the provider's message with bb's "Showing last update." after it.
        start(usagePanel("Server", "Provider usage", panelNote(own)));
        expect(byId("note").textContent, own).toBe(own);
        // A status line elsewhere.
        start(notice(own));
        expect(byId("notice").textContent, own).toBe(own);
      }
    });

    it("takes the user's own entry for a whole notice", () => {
      const english = "Settings is offline. Showing last update.";
      start(usagePanel("Settings", "Provider usage", notice(english)), { [english]: "⟪offline⟫" });
      expect(byId("notice").textContent).toBe("⟪offline⟫");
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

    it("keeps the title by the dialog's facts alone, whatever rows the page shows", () => {
      // Opened from a row the list no longer shows, or with no list at all.
      start(accountRow("Personal") + accountDialog("Settings", accountFacts));
      expect(byId("dialog-title").textContent).toBe("Settings");
      start(accountDrawer("QA section", accountFacts));
      expect(byId("dialog-title").textContent).toBe("QA section");
    });

    it("translates a title in a dialog without the facts, and in another plugin's dialog", () => {
      start(accountRow("Settings") + accountDialog("Settings", priorityBody));
      expect(byId("dialog-title").textContent).toBe(usual("Settings"));
      start(accountRow("Settings") + accountDialog("Settings", accountFacts, "acme"));
      expect(byId("dialog-title").textContent).toBe(usual("Settings"));
    });

    it("gives the title its English back when the facts come after it, and translates it again when they go", async () => {
      start(accountDialog("Settings", ""));
      expect(byId("dialog-title").textContent).toBe(usual("Settings"));
      const body = byId("dialog").lastElementChild!;
      body.insertAdjacentHTML("beforeend", accountFacts);
      await settle();
      expect(byId("dialog-title").textContent).toBe("Settings");
      expect(byId("fact-priority").textContent).toBe(usual("Priority"));
      body.innerHTML = priorityBody;
      await settle();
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

    it("reads the label from the title itself, whatever rows the page shows", () => {
      start(accountRow("Personal") + accountDialog("Remove project?", "<p>Body</p>"));
      expectPlacedText("dialog-title", "Remove project?", "project");
      start(accountDrawer("Sign in again to QA section", "<p>Body</p>"));
      expectPlacedText("dialog-title", "Sign in again to QA section", "QA section");
    });

    it("goes the usual way for the same words outside the plugin's dialogs", () => {
      start(accountRow("project") + accountDialog("Remove project?", "<p>Body</p>", "acme"));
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
