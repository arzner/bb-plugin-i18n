// @vitest-environment jsdom
/**
 * The Account Pooler's own words in the usage views and its details
 * dialog, and bb 0.43's two sentences of the usage panel (#229, #231,
 * #234), in bb's markup:
 *
 * - The Account Pooler's messages about an account's usage (bb 0.52
 *   `account-pool/dist/server.js`, `registerUsageSource`): the account's
 *   state (`usage.message`) in the usage panel's note and on Settings →
 *   Usage, and after a failed refresh of an account whose last windows bb
 *   still shows, the refresh error with "Showing last update." after it;
 *   read by exact entries of the whole note, the rate-limiting one by an
 *   entry per provider, as bb names only two.
 * - The details dialog's "Last used": the relative time with " · <machine>"
 *   after it, the time translated by its own entries, the rest as bb wrote
 *   it, only in the `dd` after the `dt` "Last used" of the plugin's dialog.
 * - bb 0.43's "Loading provider usage…" and "No machines are enrolled.",
 *   paragraphs right in the panel's tab panel, by exact entries.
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

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb's markup
// ---------------------------------------------------------------------------

/** bb's Icon: an `svg` named by `data-icon`. */
const icon = (name: string) => `<svg data-icon="${name}" data-icon-root="" class="size-3.5 shrink-0" aria-hidden="true"></svg>`;

/** bb 0.52's usage panel (provider-usage `ft`) showing the machine "Server", its tab panel holding `body`. */
const usagePanel = (body: string) =>
  `<div class="flex min-h-0 flex-col"><div data-provider-usage-header="" class="flex h-9 min-w-0 shrink-0 items-center gap-1 px-1.5">` +
  `<span class="px-1.5 text-2xs font-medium text-sidebar-foreground">Usage</span>` +
  `<div class="flex min-w-0 flex-1 justify-end"><button type="button" aria-label="Usage machine: Server" aria-haspopup="menu"` +
  ` aria-expanded="false" data-state="closed" class="h-6 shrink overflow-hidden px-1.5 text-2xs">` +
  `<span class="block min-w-0 flex-1 truncate">Server</span></button></div>` +
  `<button type="button" aria-label="Reload provider usage">${icon("RotateCcw")}</button></div>` +
  `<div id="panel" role="tabpanel" aria-label="Server usage for all accounts" class="min-h-0 overflow-y-auto p-2.5">${body}</div></div>`;

/**
 * An account of the panel (`mt`) whose usage is an error: its name, then
 * the message in a paragraph across the grid (`x`, the account's state).
 */
const panelAccount = (label: string, message: string) =>
  `<section aria-label="${escape(label)}" class="col-span-full grid grid-cols-subgrid"><div class="col-span-full flex h-5 min-w-0 items-center gap-1.5">` +
  `<h3 title="${escape(label)}" class="min-w-0 flex-1 truncate text-2xs font-medium">${escape(label)}</h3></div>` +
  `<p id="note" class="col-span-full text-2xs text-subtle-foreground">${escape(message)}</p></section>`;

/**
 * An account's card on Settings → Usage (`X`) whose usage is an error: the
 * provider's heading, the account's label under it, and the message (`T`)
 * in the `div` after them.
 */
const settingsAccount = (label: string, message: string) =>
  `<section class="@container/usage-settings space-y-3"><section aria-labelledby="account-heading" class="space-y-3.5 py-3.5">` +
  `<div class="flex items-start justify-between gap-2"><div class="flex min-w-0 flex-1 items-start gap-2.5">` +
  `<span aria-hidden="true" class="mt-0.5 shrink-0"><svg></svg></span><div class="min-w-0 flex-1">` +
  `<h3 id="account-heading" class="text-sm font-semibold text-foreground">Claude Code</h3>` +
  `<p class="truncate text-xs text-muted-foreground">${escape(label)}</p>` +
  `<div class="mt-1.5"><p id="state" class="text-xs text-muted-foreground">${escape(message)}</p></div>` +
  `</div></div></div></section></section>`;

/**
 * An account of the panel (`mt`) after a failed refresh while bb still
 * shows its last windows: the server keeps the last good answer and turns
 * the new answer's message into `refreshError`, which the panel writes
 * with " Showing last update." after it (`_m`), then the windows.
 */
const panelStaleAccount = (label: string, note: string) =>
  `<section aria-label="${escape(label)}" class="col-span-full grid grid-cols-subgrid"><div class="col-span-full flex h-5 min-w-0 items-center gap-1.5">` +
  `<h3 title="${escape(label)}" class="min-w-0 flex-1 truncate text-2xs font-medium">${escape(label)}</h3></div>` +
  `<p id="note" class="col-span-full text-2xs text-subtle-foreground">${escape(note)}</p>` +
  `<button type="button" title="Weekly limit · Resets in 2 hr" aria-label="Weekly limit: 42% used. Resets in 2 hr" class="col-span-full grid grid-cols-subgrid">` +
  `<span>7d</span><span>42%</span><span>2h</span></button></section>`;

/**
 * The same on Settings → Usage (`X`): the note (`W`) under the account's
 * label, the windows in the `div.pl-6` below.
 */
const settingsStaleAccount = (label: string, note: string) =>
  `<section class="@container/usage-settings space-y-3"><section aria-labelledby="account-heading" class="space-y-3.5 py-3.5">` +
  `<div class="flex items-start justify-between gap-2"><div class="flex min-w-0 flex-1 items-start gap-2.5">` +
  `<span aria-hidden="true" class="mt-0.5 shrink-0"><svg></svg></span><div class="min-w-0 flex-1">` +
  `<h3 id="account-heading" class="text-sm font-semibold text-foreground">Codex</h3>` +
  `<p class="truncate text-xs text-muted-foreground">${escape(label)}</p>` +
  `<p id="state" class="text-xs text-muted-foreground">${escape(note)}</p></div></div></div>` +
  `<div class="pl-6"><div class="space-y-3.5"><div class="space-y-1"><div class="flex items-baseline justify-between gap-2">` +
  `<span class="text-xs text-foreground">Weekly limit</span><span class="text-xs tabular-nums text-muted-foreground">42% used</span></div>` +
  `<p class="text-xs text-muted-foreground">Resets in 2 hr</p></div></div></div></section></section>`;

/**
 * bb 0.43's usage panel before it has a machine (`l === null`): no tabs,
 * the picker "Usage machine" showing bb's "No machines", the tab panel
 * "Provider usage" with bb's paragraph right in it.
 */
const usagePanel043Empty = (paragraph: string) =>
  `<div><div data-provider-usage-header="" class="flex min-w-0 items-center gap-1 border-b border-sidebar-border px-1.5">` +
  `<div class="min-w-0 flex-1"></div><button type="button" id="picker" aria-label="Usage machine" aria-haspopup="menu" aria-expanded="false"` +
  ` data-state="closed" disabled="" class="h-7 max-w-32 px-1"><span class="flex min-w-0 items-center gap-1">` +
  `<span id="picker-name" class="min-w-0 truncate">No machines</span></span></button>` +
  `<button type="button" aria-label="Reload provider usage">${icon("RotateCcw")}</button>` +
  `<button type="button" aria-label="Collapse provider usage">${icon("ChevronDown")}</button></div>` +
  `<div id="panel" role="tabpanel" aria-label="Provider usage" class="p-2.5">` +
  `<p id="paragraph" class="text-xs text-muted-foreground">${escape(paragraph)}</p></div></div>`;

/**
 * The facts of the Account Pooler's details dialog (bb 0.52 `account-pool`,
 * the `dl`): "Email", "Kind", "Priority", "Last used" (`lastUsed`, one
 * text), "Usage refreshed" (`refreshed`).
 */
const accountFacts = (lastUsed: string, refreshed = "Never") =>
  `<dl id="facts" class="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 border-t border-border pt-4 text-sm">` +
  `<dt class="text-muted-foreground">Email</dt><dd class="break-all">someone@example.com</dd>` +
  `<dt class="text-muted-foreground">Kind</dt><dd>OAuth · claude.ai</dd>` +
  `<dt class="text-muted-foreground">Priority</dt><dd>1</dd>` +
  `<dt id="last-used-term" class="text-muted-foreground">Last used</dt><dd id="last-used">${escape(lastUsed)}</dd>` +
  `<dt class="text-muted-foreground">Usage refreshed</dt><dd id="refreshed">${escape(refreshed)}</dd></dl>`;

/** A dialog of the Account Pooler (`kn`): marked as the plugin's, labelled by its title, the body. */
const accountDialog = (title: string, body: string, plugin = "account-pool") =>
  `<div role="dialog" id="dialog" aria-labelledby="dialog-title" data-state="open" data-bb-plugin="${plugin}" data-bb-plugin-root=""` +
  ` data-bb-portaled-overlay="" tabindex="-1" class="fixed grid max-h-[85vh] sm:max-w-xl">` +
  `<div class="flex flex-col flex-row items-start justify-between gap-4 space-y-0">` +
  `<h2 id="dialog-title" class="text-lg font-semibold leading-none tracking-tight">${escape(title)}</h2></div>` +
  `<div id="dialog-body" class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div>`;

/** The same dialog on a phone: bb's drawer, marked as the plugin's. */
const accountDrawer = (title: string, body: string) =>
  `<div data-bb-portaled-overlay="" data-bb-plugin="account-pool" data-bb-plugin-root="" aria-labelledby="dialog-title" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<div class="grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto px-4 pt-2 pb-4"><div class="flex flex-row items-start justify-between gap-4">` +
  `<h2 id="dialog-title" class="text-lg font-semibold">${escape(title)}</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div></div>`;

/** The Account Pooler's messages about an account's usage (bb 0.52), each the whole note. */
const POOL_MESSAGES = [
  "Usage could not be collected for this account. Try refreshing usage.",
  "Anthropic is rate-limiting usage checks for this account.",
  "OpenAI is rate-limiting usage checks for this account.",
  "Couldn’t check usage for this account.",
  "Usage has not been observed for this account.",
];

/** bb 0.43's sentences of the panel's tab panel without a machine. */
const PANEL_043_SENTENCES = ["Loading provider usage…", "No machines are enrolled."];

/** The relative times the Account Pooler writes (`zn`), one of each form. */
const TIMES = ["just now", "5 min ago", "3h ago", "2d ago"];

/** Machines' names: like keys, like a section, odd spaces and marks, bb's separator, a time. */
const MACHINES = ["Server", "Settings", "QA section", "East  coast", "$& and $1", "Lab · East", "Settings · Server", "3h ago"];

describe.each(REGISTRY)("the Account Pooler's usage messages, its \"Last used\" and bb 0.43's panel sentences in %s (#229, #231, #234)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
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
      nameHints: nameHintsFor(locale),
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

  /** What the "Last used" value `english`, a time and " · <rest>", shows: the time translated, the rest as written. */
  const lastUsed = (english: string) => {
    const time = TIMES.find((each) => english.startsWith(`${each} · `)) ?? /^\d+[hd] ago(?= · )|^\d+ min ago(?= · )/.exec(english)?.[0];
    return `${general(time!)}${english.slice(time!.length)}`;
  };

  describe("the Account Pooler's messages about an account's usage (#229)", () => {
    it.each(POOL_MESSAGES)("has an entry of its own for %j", (message) => {
      expect(exact(message)).not.toBeNull();
      expect(exact(message)).not.toBe(message);
    });

    it.each(POOL_MESSAGES)("translates %j as an account's note in the usage panel and on Settings → Usage", (message) => {
      for (const label of ["Personal", "Settings"]) {
        start(usagePanel(panelAccount(label, message)));
        expect(byId("note").textContent, label).toBe(exact(message));
        start(settingsAccount(label, message));
        expect(byId("state").textContent, label).toBe(exact(message));
      }
    });

    it("reads the rate-limiting message by its provider's entry only", () => {
      // bb names two providers there; a provider bb does not write, or the
      // words without the provider, stay English in a note.
      for (const own of ["Google is rate-limiting usage checks for this account.", "is rate-limiting usage checks for this account."]) {
        start(usagePanel(panelAccount("Personal", own)));
        expect(byId("note").textContent, own).toBe(own);
        start(settingsAccount("Personal", own));
        expect(byId("state").textContent, own).toBe(own);
      }
      expect(exact("Anthropic is rate-limiting usage checks for this account.")).toContain("Anthropic");
      expect(exact("OpenAI is rate-limiting usage checks for this account.")).toContain("OpenAI");
    });

    it.each(POOL_MESSAGES)("translates %j with \"Showing last update.\" after a failed refresh, by an entry of the whole note", (message) => {
      // A good answer first, then the message: the server keeps the windows
      // and makes the message the refresh error, which bb writes with
      // "Showing last update." after it while it shows windows.
      const stale = `${message} Showing last update.`;
      expect(exact(stale)).not.toBeNull();
      expect(exact(stale)).not.toBe(stale);
      for (const label of ["Personal", "Settings"]) {
        start(usagePanel(panelStaleAccount(label, stale)));
        expect(byId("note").textContent, label).toBe(exact(stale));
        start(settingsStaleAccount(label, stale));
        expect(byId("state").textContent, label).toBe(exact(stale));
      }
      // Without windows bb writes the refresh error alone.
      start(usagePanel(panelStaleAccount("Personal", message)));
      expect(byId("note").textContent).toBe(exact(message));
    });

    it("follows the note from the message alone to the message after a failed refresh", async () => {
      const message = POOL_MESSAGES[2]!;
      start(usagePanel(panelStaleAccount("Personal", message)));
      expect(byId("note").textContent).toBe(exact(message));
      byId("note").firstChild!.textContent = `${message} Showing last update.`;
      await settle();
      expect(byId("note").textContent).toBe(exact(`${message} Showing last update.`));
    });

    it("leaves another provider's rate-limiting note English after a failed refresh too", () => {
      const own = "Google is rate-limiting usage checks for this account. Showing last update.";
      start(usagePanel(panelStaleAccount("Personal", own)));
      expect(byId("note").textContent).toBe(own);
      start(settingsStaleAccount("Personal", own));
      expect(byId("state").textContent).toBe(own);
    });

    it("takes the user's own entry for a whole message", () => {
      const message = POOL_MESSAGES[1]!;
      start(usagePanel(panelAccount("Personal", message)), { [message]: "⟪rate⟫" });
      expect(byId("note").textContent).toBe("⟪rate⟫");
    });

    it("follows a message bb writes anew into the same note", async () => {
      start(usagePanel(panelAccount("Personal", POOL_MESSAGES[4]!)));
      expect(byId("note").textContent).toBe(exact(POOL_MESSAGES[4]!));
      byId("note").firstChild!.textContent = POOL_MESSAGES[3]!;
      await settle();
      expect(byId("note").textContent).toBe(exact(POOL_MESSAGES[3]!));
    });
  });

  describe("bb 0.43's sentences of the usage panel without a machine (#234)", () => {
    it.each(PANEL_043_SENTENCES)("translates %j right in the tab panel by its entry", (sentence) => {
      expect(exact(sentence)).not.toBeNull();
      start(usagePanel043Empty(sentence));
      expect(byId("paragraph").textContent).toBe(exact(sentence));
      expect(byId("paragraph").textContent).not.toBe(sentence);
      // bb's words around it as before.
      expect(byId("picker-name").textContent).toBe(usual("No machines"));
      expect(byId("panel").getAttribute("aria-label")).toBe(usual("Provider usage"));
    });

    it("follows the panel from loading to no machines", async () => {
      start(usagePanel043Empty(PANEL_043_SENTENCES[0]!));
      byId("paragraph").firstChild!.textContent = PANEL_043_SENTENCES[1]!;
      await settle();
      expect(byId("paragraph").textContent).toBe(exact(PANEL_043_SENTENCES[1]!));
    });

    it("leaves a load error in the same paragraph English", () => {
      const error = "Usage machines could not be loaded: 502.";
      start(usagePanel043Empty(error));
      expect(byId("paragraph").textContent).toBe(error);
    });
  });

  describe("the details dialog's \"Last used\" (#231)", () => {
    it("has the entries the value is read with", () => {
      for (const time of TIMES) expect(general(time), time).not.toBeNull();
      expect(general("Never")).not.toBeNull();
    });

    it.each(MACHINES)("translates the time before the machine %j and keeps the machine as written", (machine) => {
      for (const time of TIMES) {
        const english = `${time} · ${machine}`;
        for (const dialog of [accountDialog, accountDrawer]) {
          start(dialog("Personal", accountFacts(english)));
          const output = byId("last-used").textContent;
          expect(output, english).toBe(`${general(time)} · ${machine}`);
          expect(output, english).not.toBe(english);
          expect(output!.endsWith(` · ${machine}`), english).toBe(true);
          // bb's words of the dialog as before.
          expect(byId("last-used-term").textContent, english).toBe(usual("Last used"));
        }
      }
    });

    it("translates the time alone, bb's \"Never\" and the other facts as labels", () => {
      for (const time of TIMES) {
        start(accountDialog("Personal", accountFacts(time, time)));
        expect(byId("last-used").textContent, time).toBe(general(time));
        expect(byId("refreshed").textContent, time).toBe(general(time));
      }
      start(accountDialog("Personal", accountFacts("Never")));
      expect(byId("last-used").textContent).toBe(usual("Never"));
      expect(byId("last-used").textContent).not.toBe("Never");
      expect(byId("refreshed").textContent).toBe(usual("Never"));
    });

    it("leaves the same value the usual way outside the fact \"Last used\" of the plugin's dialog", () => {
      const english = "3h ago · Settings";
      // Another fact of the same dialog.
      start(accountDialog("Personal", accountFacts("Never", english)));
      expect(byId("refreshed").textContent).toBe(usual(english));
      // Another plugin's dialog.
      start(accountDialog("Personal", accountFacts(english), "acme"));
      expect(byId("last-used").textContent).toBe(usual(english));
      // No dialog at all.
      start(accountFacts(english));
      expect(byId("last-used").textContent).toBe(usual(english));
      // The value split into two texts.
      start(accountDialog("Personal", accountFacts("")));
      byId("last-used").append("3h ago", " · Settings");
      translator!.flush();
      expect(byId("last-used").textContent).toBe(`${usual("3h ago")}${usual(" · Settings")}`);
    });

    it("leaves a time bb does not write English with the machine", () => {
      for (const english of ["3 hours ago · Server", "Yesterday · Server", "3h ago · ", "3h ago ·Server"]) {
        start(accountDialog("Personal", accountFacts(english)));
        expect(byId("last-used").textContent, english).toBe(english === "3h ago · " ? `${general("3h ago")} · ` : usual(english));
      }
    });

    it("follows the value bb writes anew, and facts that come after the dialog", async () => {
      start(accountDialog("Personal", accountFacts("Never")));
      const text = byId("last-used").firstChild!;
      text.textContent = "3h ago · Settings";
      await settle();
      expect(byId("last-used").textContent).toBe(lastUsed("3h ago · Settings"));
      text.textContent = "4h ago · Server";
      await settle();
      expect(byId("last-used").textContent).toBe(lastUsed("4h ago · Server"));
      text.textContent = "Never";
      await settle();
      expect(byId("last-used").textContent).toBe(usual("Never"));
      // The facts rendered after the dialog's title.
      start(accountDialog("Personal", ""));
      byId("dialog-body").insertAdjacentHTML("beforeend", accountFacts("2d ago · QA section"));
      await settle();
      expect(byId("last-used").textContent).toBe(lastUsed("2d ago · QA section"));
    });

    it.each(["QA section actions", "Server thread limit"])(
      "reads a value translated elsewhere again when the same node moves into \"Last used\", and back (%j)",
      async (machine) => {
        // Outside the dialog a template reads the whole value ("{name} section actions").
        const english = `3h ago · ${machine}`;
        expect(general(english), english).not.toBeNull();
        start(`<div id="outside">${accountFacts(english)}</div>${accountDialog("Personal", "")}`);
        const value = byId("last-used").firstChild!;
        expect(byId("last-used").textContent).toBe(general(english));
        // The same `dl`, its `dd` and text node, moved into the dialog.
        byId("dialog-body").append(byId("facts"));
        await settle();
        expect(byId("last-used").firstChild).toBe(value);
        expect(byId("last-used").textContent).toBe(lastUsed(english));
        expect(byId("last-used").textContent!.endsWith(` · ${machine}`)).toBe(true);
        // And out again: read as a label there.
        byId("outside").append(byId("facts"));
        await settle();
        expect(byId("last-used").firstChild).toBe(value);
        expect(byId("last-used").textContent).toBe(general(english));
      },
    );

    it("takes the user's own entry for the whole value or the time, never for the machine", () => {
      start(accountDialog("Personal", accountFacts("3h ago · Settings")), { "3h ago · Settings": "⟪whole⟫" });
      expect(byId("last-used").textContent).toBe("⟪whole⟫");
      start(accountDialog("Personal", accountFacts("3h ago · Settings")), { "3h ago": "⟪time⟫" });
      expect(byId("last-used").textContent).toBe("⟪time⟫ · Settings");
      start(accountDialog("Personal", accountFacts("3h ago · Settings")), { Settings: "⟪machine⟫" });
      expect(byId("last-used").textContent).toBe(`${general("3h ago")} · Settings`);
    });

    it("puts bb's English back when translation is turned off", () => {
      start(accountDialog("Personal", accountFacts("3h ago · Settings")));
      expect(byId("last-used").textContent).not.toBe("3h ago · Settings");
      translator!.stop();
      translator = null;
      expect(byId("last-used").textContent).toBe("3h ago · Settings");
    });
  });
});
