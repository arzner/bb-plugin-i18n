// @vitest-environment jsdom
/**
 * User and provider content bb 0.52.0 shows as texts of their own, in every
 * language of the registry:
 *
 * - an account's names (#203): in the sidebar's usage panel the account's
 *   name (a label a person gave it, its e-mail or the provider's name) with
 *   its `title`, the e-mail under it and the account's `aria-label`; on
 *   Settings → Usage the provider's name over a card and the account's label
 *   or e-mail under it;
 * - a commit's subject (#210): its row in the Info panel's "Commits", with
 *   its `title`, the commit chip of the notice "Commit created", with its
 *   `title` "<sha> · <subject>", and a commit in the Diff tab's picker
 *   (its button, its menu's item with the `title` "<sha> <subject>");
 * - a CSV file's cells in its preview (#211): body cells and the columns'
 *   headers, with their `title`.
 *
 * Values that read like labels ("Settings", "Done", "Status", "Personal")
 * stay as written; bb's own words in the same places are translated
 * (fallbacks, actions, the header bb writes for a column without one); a
 * translation of ours that bb moves there gets its English back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import {
  ACCOUNT_NAME_SELECTOR,
  COMMIT_SELECTOR,
  COMMIT_SUBJECT_SELECTOR,
  CSV_CELL_SELECTOR,
  translateValue,
  USAGE_PROVIDER_TAB_SELECTOR,
  USER_CONTENT_SELECTOR,
} from "./translate.js";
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
// bb 0.52.0's markup: the usage panel (`provider-usage/dist/app.js` `ft`, `mt`)

interface PanelAccount {
  readonly id: string;
  /** What bb shows as the account's name: `accountLabel ?? accountEmail ?? displayName`. */
  readonly name: string;
  /** The provider's name before it in the `aria-label`, where the panel shows the accounts of all providers. */
  readonly provider?: string;
  /** The account's e-mail, shown under the name when it differs. */
  readonly email?: string;
  readonly plan?: string;
  /** bb's text in place of the windows ("Loading usage…"). */
  readonly message?: string;
}

/** An account (`mt`): its header (the provider's icon, the name, the plan), the e-mail, then bb's text or a window. */
function panelAccount({ id, name, provider, email, plan, message }: PanelAccount): string {
  return (
    `<section id="${id}" aria-label="${escape(provider === undefined ? name : `${provider} ${name}`)}" class="col-span-full grid grid-cols-subgrid">` +
    `<div class="col-span-full flex h-5 min-w-0 items-center gap-1.5">` +
    (provider === undefined ? "" : `<span data-icon-root="" class="size-3 shrink-0"><svg></svg></span>`) +
    `<h3 id="${id}-name" title="${escape(name)}" class="min-w-0 flex-1 truncate text-2xs font-medium text-sidebar-foreground">${escape(name)}</h3>` +
    (plan === undefined
      ? ""
      : `<span id="${id}-plan" class="shrink-0 rounded-sm bg-sidebar-border/60 px-1 py-0.5 text-2xs leading-none text-subtle-foreground">${escape(plan)}</span>`) +
    `</div>` +
    (email === undefined || email === name
      ? ""
      : `<p id="${id}-email" title="${escape(email)}" class="col-span-full truncate text-2xs text-subtle-foreground">${escape(email)}</p>`) +
    (message === undefined
      ? `<button id="${id}-window" type="button" title="Weekly limit · Reset time not reported" aria-label="Weekly limit: 42% used. Reset time not reported" aria-expanded="false">` +
        `<span class="col-span-full grid h-5 grid-cols-subgrid items-center text-2xs"><span id="${id}-window-name" class="max-w-20 truncate text-subtle-foreground">7d</span>` +
        `<span class="h-1 min-w-0"><span class="block h-full rounded-full" style="width: 42%;"></span></span>` +
        `<span class="text-right tabular-nums">42<!---->%</span><span aria-hidden="true" class="min-w-9 text-right tabular-nums">—</span></span></button>`
      : `<p id="${id}-message" class="col-span-full text-2xs text-subtle-foreground">${escape(message)}</p>`) +
    `</section>`
  );
}

/**
 * The tab list of the panel's header where it shows more than one provider:
 * bb's "All accounts", then a tab per provider, its icon only (a plugin's
 * icon may hold a text: an `svg`'s `title`), named by the provider's
 * `displayName`; the second and the third with bb's warning of a window at
 * 95 % and 80 % in the `title`.
 */
function providerTabs(providers: readonly string[]): string {
  return (
    `<div role="tablist" aria-label="Usage provider" class="flex min-w-0 shrink items-center gap-0.5 overflow-x-auto">` +
    `<button id="tab-all" type="button" role="tab" title="All accounts" aria-label="All accounts" aria-selected="true" class="relative flex h-6 shrink-0 items-center justify-center rounded-md px-2">` +
    `<span aria-hidden="true" class="text-2xs font-medium">All</span></button>` +
    providers
      .map(
        (name, index) =>
          `<button id="tab-${index}" type="button" role="tab" title="${escape(providerTabTitle(name, index))}" aria-label="${escape(name)}" aria-selected="false" class="relative flex h-6 shrink-0 items-center justify-center rounded-md w-7">` +
          `<span data-icon-root="" class="size-3.5 opacity-60"><svg aria-hidden="true"><title>Acme logo</title></svg></span>` +
          `<span aria-hidden="true" data-provider-usage-tone="warning" class="absolute right-0.5 top-0.5 size-1.5 rounded-full"></span></button>`,
      )
      .join("") +
    `</div>`
  );
}

/** A provider tab's `title`: the provider's name, or bb's warning with it (`providerTabs`). */
function providerTabTitle(name: string, index: number): string {
  const percent = [null, 95, 80][index % 3];
  return percent === null ? name : `${name}: an account usage window is at least ${percent}% used.`;
}

/** The panel (`ft`): its header (bb's "Usage", or the providers' tabs), then the tab panel with the accounts. */
function usagePanel(accounts: string, providers?: readonly string[]): string {
  return (
    `<div class="flex min-h-0 flex-col"><div data-provider-usage-header="" class="flex h-9 min-w-0 shrink-0 items-center">` +
    (providers === undefined
      ? `<span id="panel-title" class="px-1.5 text-2xs font-medium text-sidebar-foreground">Usage</span>`
      : providerTabs(providers)) +
    `<button type="button" aria-label="Reload provider usage"></button></div>` +
    `<div id="panel" role="tabpanel" aria-label="Provider usage" class="min-h-0 overflow-y-auto p-2.5">` +
    `<div class="grid grid-cols-[max-content_minmax(0,1fr)_max-content_max-content] gap-x-3 gap-y-2">${accounts}</div>` +
    `</div></div>`
  );
}

// Settings → Usage (the `provider-usage` settings chunk `ee`, `Z`, `X`, `T`)

interface SettingsAccount {
  readonly id: string;
  /** The provider's name (`config.name`, the provider's `displayName`). */
  readonly provider: string;
  /** The account's label or e-mail, shown when it differs from the provider's name. */
  readonly account?: string;
  /** bb's note of a failed refresh. */
  readonly refreshError?: string;
  /** bb's text in place of the windows ("Loading usage…"). */
  readonly message?: string;
  readonly plan?: string;
}

/** An account's card (`X`): the provider's icon, its name, the account, bb's notes; the plan's badge at the end. */
function settingsAccount({ id, provider, account, refreshError, message, plan }: SettingsAccount): string {
  return (
    `<div class="py-3.5 first:pt-0 last:pb-0"><section aria-labelledby="${id}-name" class="space-y-3.5 py-3.5 first:pt-0 last:pb-0">` +
    `<div class="flex items-start justify-between gap-2"><div class="flex min-w-0 flex-1 items-start gap-2.5">` +
    `<span aria-hidden="true" class="mt-0.5 shrink-0"><svg></svg></span><div class="min-w-0 flex-1">` +
    `<h3 id="${id}-name" class="text-sm font-semibold text-foreground">${escape(provider)}</h3>` +
    (account === undefined || account === provider ? "" : `<p id="${id}-account" class="truncate text-xs text-muted-foreground">${escape(account)}</p>`) +
    (refreshError === undefined ? "" : `<p id="${id}-refresh" class="text-xs text-muted-foreground">${escape(refreshError)}</p>`) +
    (message === undefined
      ? ""
      : `<div${account === undefined ? "" : ` class="mt-1.5"`}><p id="${id}-message" class="text-xs text-muted-foreground">${escape(message)}</p></div>`) +
    `</div></div>` +
    (plan === undefined
      ? ""
      : `<span id="${id}-plan" class="shrink-0 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-2xs leading-none text-subtle-foreground">${escape(plan)}</span>`) +
    `</div></section></div>`
  );
}

/** The section of the usage limits (`ee`). */
function usageSettings(accounts: string): string {
  return (
    `<section class="@container/usage-settings space-y-3">` +
    `<div class="flex flex-row items-start justify-between gap-4"><div class="min-w-0"><div class="flex min-w-0 items-center gap-1.5">` +
    `<h2 id="settings-title" class="min-w-0 text-sm font-semibold text-foreground">Usage limits</h2></div>` +
    `<p class="mt-0.5 text-xs leading-snug">Your provider subscription usage.</p></div></div>` +
    `<div class="rounded-lg border border-border bg-card px-4 py-3.5"><div class="divide-y divide-border">${accounts}</div></div></section>`
  );
}

// The Git plugin (`git/dist/app.js` `Ri` → `ct`, `chunk-JDZ3KVBK.js` `ue`, `chunk-KEU2GQH3.js` `Ca`)

/** A section of the Info panel (the plugin SDK's `experimental_InfoSection`). */
const infoSection = (id: string, label: string, rows: string) =>
  `<section data-info-section="" class="min-w-0">` +
  `<div class="flex min-w-0 items-center"><button id="${id}-header" type="button" aria-expanded="true">${label}</button></div>` +
  `<div><div class="relative"><span class="pointer-events-none absolute top-3" aria-hidden="true"></span><ul class="flex flex-col">${rows}</ul></div></div></section>`;

/**
 * A commit's tree row (`ct` with the commit's dot as its leading icon): the
 * subject as the button's text and `title`, bb's actions "Open diff" and
 * "Copy commit SHA" (with "More actions" on a touch screen), the time.
 */
const commitRow = (id: string, subject: string, sha = "a1b2c3d") =>
  `<li class="group relative -mx-1 flex h-6 min-w-0 items-center gap-1.5 rounded px-1 transition-colors">` +
  `<span class="flex size-3 shrink-0 items-center justify-center"><span class="size-[7px] rounded-full border border-subtle-foreground/60 bg-background group-hover:border-subtle-foreground"></span></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2">` +
  `<button id="${id}" type="button" title="${escape(subject)}" class="min-w-0 cursor-pointer truncate text-left text-xs leading-5 text-foreground">${escape(subject)}</button>` +
  `<button id="${id}-diff" type="button" aria-label="Open diff" class="relative z-10 flex size-5 [@media(hover:none)]:hidden" data-state="closed"><svg aria-hidden="true"></svg></button>` +
  `<button id="${id}-copy" type="button" aria-label="Copy commit SHA" class="relative z-10 flex size-5 [@media(hover:none)]:hidden" data-state="closed"><svg aria-hidden="true"></svg></button>` +
  `</span>` +
  `<button id="${id}-more" type="button" aria-label="More actions" class="relative z-10 hidden [@media(hover:none)]:flex"><svg aria-hidden="true"></svg></button>` +
  `<time id="${id}-time" datetime="2026-12-13T10:00:00.000Z" title="${sha} · Alice · 12/13/2026, 10:00:00 AM" class="relative z-10 shrink-0 text-2xs text-subtle-foreground tabular-nums">2h</time>` +
  `</li>`;

/** A changed file's tree row (`Pi`), its leading icon an image labelled with the status. */
const fileRow = (id: string, name: string) =>
  `<li class="group relative -mx-1 flex h-6 min-w-0 items-center gap-1.5 rounded px-1">` +
  `<span role="img" aria-label="Modified" class="flex size-3 shrink-0 items-center justify-center relative z-10"><svg aria-hidden="true"></svg></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2"><button id="${id}" type="button" title="Modified · ${escape(name)}" class="min-w-0 truncate">${escape(name)}</button></span></li>`;

/** A tree row of another kind: an icon (no dot) leads it. */
const otherRow = (id: string, name: string) =>
  `<li class="group relative -mx-1 flex h-6 min-w-0 items-center gap-1.5 rounded px-1">` +
  `<span class="flex size-3 shrink-0 items-center justify-center"><svg aria-hidden="true"></svg></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2"><button id="${id}" type="button" title="${escape(name)}" class="min-w-0 truncate">${escape(name)}</button></span></li>`;

/** The commit chip (`ue`): "<sha> · <subject>", the `title` the same. */
const commitChip = (id: string, subject: string, sha = "a1b2c3d") =>
  `<span id="${id}" class="inline-flex min-w-0 max-w-full items-center gap-1 overflow-hidden whitespace-nowrap leading-5" title="${escape(`${sha} · ${subject}`)}">` +
  `<span id="${id}-sha" class="shrink-0 whitespace-pre font-mono text-foreground">${sha}</span>` +
  `<span class="shrink-0 whitespace-pre text-muted-foreground">·</span>` +
  `<span id="${id}-subject" class="min-w-0 truncate whitespace-pre text-muted-foreground">${escape(subject)}</span></span>`;

/** A toast of bb's (the app's toaster): its title, then its description. */
const toast = (id: string, title: string, description: string) =>
  `<ol><li data-sonner-toast="" data-index="0"><div class="min-w-0 flex-1">` +
  `<div class="flex min-w-0 items-center gap-2"><div class="min-w-0 w-full"><div id="${id}-title" data-testid="app-toast-title" class="line-clamp-4 whitespace-pre-wrap">${title}</div></div></div>` +
  `<div class="mt-0.5 flex min-w-0 flex-col items-start gap-2"><div class="min-w-0 w-full"><div data-testid="app-toast-description" class="line-clamp-4 whitespace-pre-wrap">${description}</div></div></div>` +
  `</div></li></ol>`;

/** The Diff tab's picker of what to show (`Ca`): a commit leads with its short sha, bb's choices have none. */
const pickerLabel = (id: string, label: string, sha?: string, title = false) =>
  `<span id="${id}" class="flex min-w-0 items-baseline gap-2"${title ? ` title="${escape(sha === undefined ? label : `${sha} ${label}`)}"` : ""}>` +
  (sha === undefined ? "" : `<span id="${id}-sha" class="shrink-0 font-mono text-muted-foreground">${sha}</span>`) +
  `<span id="${id}-label" class="truncate">${escape(label)}</span></span>`;

/** The picker's button, showing the chosen option. */
const pickerButton = (id: string, label: string, sha?: string) =>
  `<button id="${id}-button" type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed" class="inline-flex h-8 w-full min-w-0 justify-between gap-2 rounded-lg border">` +
  pickerLabel(id, label, sha) +
  `<svg data-icon="ChevronDown" aria-hidden="true"></svg></button>`;

/** The picker's menu: bb's choices, then the commits. */
const pickerMenu = (options: readonly (readonly [id: string, label: string, sha?: string])[]) =>
  `<div data-radix-popper-content-wrapper=""><div role="menu" data-state="open" class="z-50 min-w-28 overflow-hidden rounded-md border">` +
  options
    .map(
      ([id, label, sha]) =>
        `<div role="menuitem" tabindex="-1" class="relative flex cursor-default select-none items-center justify-between gap-2">${pickerLabel(id, label, sha, true)}<svg data-icon="Check" aria-hidden="true"></svg></div>`,
    )
    .join("") +
  `</div></div>`;

// A CSV file's preview (FilePreview `Me`, `Ne`)

/** A column's header (`Ne`): its label, or bb's "Column <n>" with an empty `title` when the file names none. */
const csvHeader = (id: string, label: string, index: number) =>
  `<th id="${id}" scope="col" class="sticky top-0 z-20 w-72 max-w-72 border-b border-r px-2 py-1 text-left font-medium text-foreground" title="${escape(label)}">` +
  `<span id="${id}-text" class="block max-w-full truncate">${escape(label || `Column ${index + 1}`)}</span></th>`;

/** A row of the table: bb's row number, then a cell per column. */
const csvRow = (id: string, index: number, cells: readonly string[]) =>
  `<tr id="${id}" data-index="${index}"><th id="${id}-number" scope="row" class="sticky left-0 z-10 w-12 min-w-12 border-b border-r px-2 py-1 text-right font-medium text-muted-foreground">${index + 2}</th>` +
  cells
    .map(
      (cell, column) =>
        `<td id="${id}-${column}" class="w-72 max-w-72 overflow-hidden border-b border-r border-border px-2 py-1 align-top text-foreground" title="${escape(cell)}">` +
        `<span id="${id}-${column}-text" class="block max-w-full truncate">${escape(cell)}</span></td>`,
    )
    .join("") +
  `</tr>`;

/** The preview (`Me`): the table (its header and rows, the spacer rows of the virtualized list), bb's note under it. */
const csvPreview = (name: string, header: readonly string[], rows: readonly (readonly string[])[], note?: string) =>
  `<div class="flex min-h-0 flex-auto flex-col bg-surface-raised px-4 py-4"><div class="persistent-scrollbar min-h-0 overflow-auto rounded-md border">` +
  `<table class="min-w-full table-fixed border-separate border-spacing-0 font-mono text-xs leading-5" aria-label="${escape(name)} CSV preview">` +
  `<colgroup><col class="w-12">${header.map(() => `<col class="w-72">`).join("")}</colgroup>` +
  `<thead><tr><th id="corner" scope="col" class="sticky left-0 top-0 z-30 w-12 min-w-12 px-2 py-1 text-right font-medium">#</th>` +
  header.map((label, index) => csvHeader(`h${index}`, label, index)).join("") +
  `</tr></thead><tbody>` +
  rows.map((cells, index) => csvRow(`r${index}`, index, cells)).join("") +
  `<tr aria-hidden="true" style="height: 28px;"><td colspan="${header.length + 1}" class="p-0"></td></tr>` +
  `</tbody></table></div>` +
  (note === undefined ? "" : `<p id="csv-note" class="mt-2 shrink-0 text-xs leading-5 text-muted-foreground">${escape(note)}</p>`) +
  `</div>`;

// ---------------------------------------------------------------------------

/** Values that read like labels: keys in every language ("Status" and "Personal" are in most). */
const KEYS = ["Settings", "Done", "Default", "Main"];

/** A translation of bb's note of a failed refresh, as a user entry would give it. */
const REFRESHED = "‹refreshed›";

/**
 * Of bb's strings, some that no language translates: the collection of
 * missing strings keeps them (`<span>` of `plain`), unless they are a name.
 */
const UNTRANSLATED = BB_STRINGS.filter(
  (text) =>
    /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
    REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
).slice(0, 9);

/** The names bb 0.52's agent providers register (`displayName`), which the panel shows for an account without a label or an e-mail. */
const PROVIDERS = ["Claude Code", "Codex", "Pi", "bb harness", "opencode", "Antigravity", "Grok Build", "Hermes Agent", "omp", "fx"];

describe.each(REGISTRY)("user and provider content in %s (#203, #210, #211)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      usagePanel: usagePanelFor(locale),
      nameHints: nameHintsFor(locale),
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
    for (const key of [...KEYS, "Priority", "Title", "Usage", "Usage limits", "Open diff", "Copy commit SHA", "More actions", "All accounts"]) {
      expect(bbLabel(key), key).not.toBe(key);
    }
  });

  it("has bb's strings no language translates, for the collection's checks", () => {
    expect(UNTRANSLATED).toHaveLength(9);
  });

  it("keeps a provider's name as it is: no dictionary translates one", () => {
    for (const name of PROVIDERS) expect(translateValue(dictionary, name, templates) ?? name, name).toBe(name);
  });

  describe("an account's names (#203)", () => {
    it("keeps an account's name in the usage panel, its hints and its e-mail, and translates bb's texts around them", () => {
      start(
        usagePanel(
          panelAccount({ id: "a0", name: "Personal", email: "someone@example.com", plan: "Max" }) +
            panelAccount({ id: "a1", name: "Settings", provider: "Codex", message: "Loading usage…" }) +
            panelAccount({ id: "a2", name: "Done", email: "Status", message: "Usage unavailable." }) +
            panelAccount({ id: "a3", name: "Claude Code", provider: "Claude Code", message: "Usage not reported." }) +
            panelAccount({ id: "a4", name: "Main", provider: "Claude Code", email: "Default" }),
        ),
      );
      for (const [id, name, label] of [
        ["a0", "Personal", "Personal"],
        ["a1", "Settings", "Codex Settings"],
        ["a2", "Done", "Done"],
        ["a3", "Claude Code", "Claude Code Claude Code"],
        ["a4", "Main", "Claude Code Main"],
      ] as const) {
        expect(byId(`${id}-name`).textContent, name).toBe(name);
        expect(byId(`${id}-name`).getAttribute("title"), name).toBe(name);
        expect(byId(`${id}-name`).matches(ACCOUNT_NAME_SELECTOR), name).toBe(true);
        expect(byId(id).getAttribute("aria-label"), name).toBe(label);
      }
      expect(byId("a0-email").textContent).toBe("someone@example.com");
      expect(byId("a2-email").textContent).toBe("Status");
      expect(byId("a2-email").getAttribute("title")).toBe("Status");
      expect(byId("a4-email").textContent).toBe("Default");
      expect(byId("a0-plan").textContent).toBe("Max");
      // bb's own words in the same account and panel.
      expect(byId("a1-message").textContent).toBe(bbLabel("Loading usage…"));
      expect(byId("a2-message").textContent).toBe(bbLabel("Usage unavailable."));
      expect(byId("a3-message").textContent).toBe(bbLabel("Usage not reported."));
      expect(byId("panel-title").textContent).toBe(bbLabel("Usage"));
      expect(byId("panel").getAttribute("aria-label")).toBe(bbLabel("Provider usage"));
      // The window's short name and hints are the panel's (#193), untouched by the name beside them.
      expect(byId("a0-window-name").textContent).not.toBe("7d");
      expect(byId("a0-window").getAttribute("title")).not.toBe("Weekly limit · Reset time not reported");
    });

    it("keeps a provider's name and the account on Settings → Usage, and translates bb's texts in the card", () => {
      start(
        usageSettings(
          settingsAccount({ id: "s0", provider: "Settings", account: "Main", plan: "Team" }) +
            settingsAccount({ id: "s1", provider: "Codex", account: "Done", message: "Loading usage…" }) +
            settingsAccount({ id: "s2", provider: "Status", refreshError: "Usage could not be refreshed.", message: "Usage unavailable." }) +
            settingsAccount({ id: "s3", provider: "Claude Code", message: "Not installed on this machine." }) +
            settingsAccount({ id: "s4", provider: "Default", account: "Personal" }),
        ),
        // bb's note of a failed refresh has no entry yet; one of the user's shows it is translated.
        { dictionary: dictionaryFor(locale, { "Usage could not be refreshed.": REFRESHED }) },
      );
      expect(byId("s0-name").textContent).toBe("Settings");
      expect(byId("s0-account").textContent).toBe("Main");
      expect(byId("s0-plan").textContent).toBe("Team");
      expect(byId("s1-name").textContent).toBe("Codex");
      expect(byId("s1-account").textContent).toBe("Done");
      expect(byId("s2-name").textContent).toBe("Status");
      expect(byId("s3-name").textContent).toBe("Claude Code");
      expect(byId("s4-name").textContent).toBe("Default");
      expect(byId("s4-account").textContent).toBe("Personal");
      for (const id of ["s0-name", "s0-account", "s2-name"]) expect(byId(id).matches(ACCOUNT_NAME_SELECTOR), id).toBe(true);
      // bb's note of a failed refresh right after the name, its texts in place of the windows.
      expect(byId("s2-refresh").matches(ACCOUNT_NAME_SELECTOR)).toBe(false);
      expect(byId("s2-refresh").textContent).toBe(REFRESHED);
      expect(byId("s1-message").textContent).toBe(bbLabel("Loading usage…"));
      expect(byId("s2-message").textContent).toBe(bbLabel("Usage unavailable."));
      expect(byId("s3-message").textContent).toBe(bbLabel("Not installed on this machine."));
      expect(byId("settings-title").textContent).toBe(bbLabel("Usage limits"));
    });

    it("translates the same words outside an account's header", () => {
      start(
        `<section aria-label="Personal"><div><h3 id="loose">Settings</h3></div><p id="loose-p" title="Done">Done</p></section>` +
          `<section aria-labelledby="x"><div><div><div><h3 id="other">Status</h3><p id="other-p" class="truncate">Personal</p></div></div></div></section>` +
          usagePanel(`<p id="panel-p" title="Done">Done</p>`),
      );
      expect(byId("loose").textContent).toBe(bbLabel("Settings"));
      expect(byId("loose-p").textContent).toBe(bbLabel("Done"));
      expect(byId("loose").closest("section")!.getAttribute("aria-label")).toBe(bbLabel("Personal"));
      expect(byId("other").textContent).toBe(bbLabel("Status"));
      expect(byId("other-p").textContent).toBe(bbLabel("Personal"));
      expect(byId("panel-p").textContent).toBe(bbLabel("Done"));
    });

    it("gives a translation of ours its English back when bb moves it into an account's name, and keeps the hint bb writes anew", async () => {
      start(usagePanel(panelAccount({ id: "a", name: "someone@example.com", message: "Loading usage…" })) + `<p><span id="loose">Personal</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Personal"));
      byId("a-name").replaceChildren(loose);
      byId("a").setAttribute("aria-label", "Personal");
      byId("a-name").setAttribute("title", "Personal");
      await settle();
      expect(byId("a-name").textContent).toBe("Personal");
      expect(byId("a-name").getAttribute("title")).toBe("Personal");
      expect(byId("a").getAttribute("aria-label")).toBe("Personal");
    });

    it("collects none of the names as missing", () => {
      const [name, email, provider, account, tab, plain] = UNTRANSLATED;
      const instance = start(
        usagePanel(panelAccount({ id: "a", name: name!, email: email! }), [tab!]) +
          usageSettings(settingsAccount({ id: "s", provider: provider!, account: account! })) +
          `<span>${plain}</span>`,
        { collectMissing: true },
      );
      const missing = instance.missingStrings().map(({ text }) => text);
      // The collector did run.
      expect(missing).toContain(plain);
      for (const text of [name, email, provider, account, tab]) expect(missing).not.toContain(text);
    });

    it("keeps a provider's name on its tab, its warning around the name too, and translates bb's tab of all accounts", () => {
      const names = ["Default", "Main", "Settings"];
      start(usagePanel(panelAccount({ id: "a", name: "Settings", provider: "Default" }), names));
      const hints = nameHintsFor(locale)!;
      for (const [index, name] of names.entries()) {
        expect(byId(`tab-${index}`).matches(USAGE_PROVIDER_TAB_SELECTOR)).toBe(true);
        expect(byId(`tab-${index}`).getAttribute("aria-label"), name).toBe(name);
        const title = providerTabTitle(name, index);
        if (title === name) {
          expect(byId(`tab-${index}`).getAttribute("title"), name).toBe(name);
          continue;
        }
        // bb's warning (#273, tier 2, part 4): the place `usage-tab` reads it around the name as written.
        const translated = hints.translate("usage-tab", title, name);
        expect(translated, title).not.toBeNull();
        expect(translated, title).not.toBe(title);
        expect(translated, title).toContain(name);
        expect(dictionary[name] === undefined || dictionary[name] === name || !translated!.includes(dictionary[name]!), title).toBe(true);
        expect(byId(`tab-${index}`).getAttribute("title"), name).toBe(translated);
      }
      expect(byId("tab-all").matches(USAGE_PROVIDER_TAB_SELECTOR)).toBe(false);
      expect(byId("tab-all").getAttribute("aria-label")).toBe(bbLabel("All accounts"));
      expect(byId("tab-all").getAttribute("title")).toBe(bbLabel("All accounts"));
      expect(byId("a").getAttribute("aria-label")).toBe("Default Settings");
    });
  });

  describe("a commit's subject (#210)", () => {
    it("keeps a commit's subject in the Info panel, and translates bb's actions and the section beside it", () => {
      start(infoSection("commits", "Commits", KEYS.map((subject, index) => commitRow(`c${index}`, subject)).join("") + fileRow("file", "Done")));
      KEYS.forEach((subject, index) => {
        expect(byId(`c${index}`).textContent, subject).toBe(subject);
        expect(byId(`c${index}`).getAttribute("title"), subject).toBe(subject);
        expect(byId(`c${index}`).matches(COMMIT_SUBJECT_SELECTOR), subject).toBe(true);
        expect(byId(`c${index}-diff`).getAttribute("aria-label"), subject).toBe(bbLabel("Open diff"));
        expect(byId(`c${index}-copy`).getAttribute("aria-label"), subject).toBe(bbLabel("Copy commit SHA"));
        expect(byId(`c${index}-more`).getAttribute("aria-label"), subject).toBe(bbLabel("More actions"));
      });
      // The time's hint holds the sha, the author and the date: nothing of it is bb's label.
      expect(byId("c0-time").getAttribute("title")).toBe("a1b2c3d · Alice · 12/13/2026, 10:00:00 AM");
      expect(byId("commits-header").textContent).toBe(bbLabel("Commits"));
      expect(byId("file").textContent).toBe("Done");
    });

    it("translates a tree row led by something else, and a dotted row outside the Info panel", () => {
      start(infoSection("other", "Commits", otherRow("plain", "Settings")) + `<ul>${commitRow("loose", "Done")}</ul>`);
      expect(byId("plain").textContent).toBe(bbLabel("Settings"));
      expect(byId("loose").textContent).toBe(bbLabel("Done"));
    });

    it("keeps the subject in the commit chip and its hint, and translates the notice's title", () => {
      start(toast("t0", "Commit created", commitChip("chip", "Settings")) + toast("t1", "Commit created", commitChip("long", "Status: Done", "0f9e8d7")));
      expect(byId("chip-subject").textContent).toBe("Settings");
      expect(byId("chip").getAttribute("title")).toBe("a1b2c3d · Settings");
      expect(byId("chip-subject").matches(COMMIT_SELECTOR)).toBe(true);
      expect(byId("long-subject").textContent).toBe("Status: Done");
      expect(byId("long").getAttribute("title")).toBe("0f9e8d7 · Status: Done");
      expect(byId("t0-title").textContent).toBe(bbLabel("Commit created"));
    });

    it("keeps a commit in the Diff tab's picker, its button and its menu's item with the hint, and translates bb's choices", () => {
      start(
        pickerButton("chosen", "Settings", "a1b2c3d") +
          pickerButton("all", "All changes") +
          pickerMenu([
            ["o0", "All changes"],
            ["o1", "Committed changes"],
            ["o2", "Uncommitted changes"],
            ["o3", "Done", "0f9e8d7c6"],
            ["o4", "Settings", "a1b2c3d"],
          ]),
      );
      expect(byId("chosen-label").textContent).toBe("Settings");
      expect(byId("chosen-label").matches(COMMIT_SELECTOR)).toBe(true);
      expect(byId("all-label").textContent).toBe(bbLabel("All changes"));
      for (const [id, label] of [["o0", "All changes"], ["o1", "Committed changes"], ["o2", "Uncommitted changes"]] as const) {
        expect(byId(`${id}-label`).textContent, label).toBe(bbLabel(label));
        expect(byId(id).getAttribute("title"), label).toBe(bbLabel(label));
      }
      expect(byId("o3-label").textContent).toBe("Done");
      expect(byId("o3").getAttribute("title")).toBe("0f9e8d7c6 Done");
      expect(byId("o4-label").textContent).toBe("Settings");
      expect(byId("o4").getAttribute("title")).toBe("a1b2c3d Settings");
    });

    it("keeps a short sha of four characters, git's least (`core.abbrev`), up to a whole SHA-256 one, and the subject after it", () => {
      const sha256 = "0123456789abcdef".repeat(4);
      start(
        pickerButton("four", "Settings", "face") +
          pickerMenu([
            ["o0", "Done", "a1b2"],
            ["o1", "Main", sha256],
          ]) +
          commitChip("chip", "Default", "deadbee") +
          `<span id="plain-face">face</span><span id="plain-dead">deadbee</span>`,
        { dictionary: dictionaryFor(locale, { face: "‹face›", deadbee: "‹deadbee›" }) },
      );
      expect(byId("plain-face").textContent).toBe("‹face›");
      expect(byId("plain-dead").textContent).toBe("‹deadbee›");
      expect(byId("four-sha").textContent).toBe("face");
      expect(byId("four-label").textContent).toBe("Settings");
      expect(byId("o0-label").textContent).toBe("Done");
      expect(byId("o0").getAttribute("title")).toBe("a1b2 Done");
      expect(byId("o1-label").textContent).toBe("Main");
      expect(byId("o1").getAttribute("title")).toBe(`${sha256} Main`);
      expect(byId("chip-sha").textContent).toBe("deadbee");
      expect(byId("chip-subject").textContent).toBe("Default");
    });

    it("keeps the chip's and the picker item's hints, which a user entry for the whole hint translates elsewhere", () => {
      start(
        commitChip("chip", "Settings") +
          pickerMenu([["o0", "Settings", "a1b2c3d"]]) +
          `<span id="plain-chip" title="a1b2c3d · Settings">a</span><span id="plain-item" title="a1b2c3d Settings">b</span>`,
        { dictionary: dictionaryFor(locale, { "a1b2c3d · Settings": "‹chip›", "a1b2c3d Settings": "‹item›" }) },
      );
      expect(byId("plain-chip").getAttribute("title")).toBe("‹chip›");
      expect(byId("plain-item").getAttribute("title")).toBe("‹item›");
      expect(byId("chip").getAttribute("title")).toBe("a1b2c3d · Settings");
      expect(byId("o0").getAttribute("title")).toBe("a1b2c3d Settings");
    });

    it("reads the picker's button again when a commit's sha comes or goes before the same label", async () => {
      // bb's choice translated in every language: by a user entry.
      start(pickerButton("pick", "All changes"), { dictionary: dictionaryFor(locale, { "All changes": "‹all›" }) });
      const label = byId("pick-label");
      expect(label.textContent).toBe("‹all›");
      // A commit titled "All changes" chosen after bb's "All changes": React
      // adds the sha and keeps the label's text.
      const sha = document.createElement("span");
      sha.className = "shrink-0 font-mono text-muted-foreground";
      sha.textContent = "a1b2c3d";
      label.before(sha);
      await settle();
      expect(label.textContent).toBe("All changes");
      // And back to bb's choice.
      sha.remove();
      await settle();
      expect(label.textContent).toBe("‹all›");
    });

    it("translates the chip's and the picker's shape where it does not lead with a short sha", () => {
      start(
        commitChip("short", "Done", "a1b") +
          pickerLabel("long", "Main", "0".repeat(65)) +
          commitChip("upper", "Settings", "A1B2C3D") +
          `<span id="plain" class="inline-flex" title="Settings"><span class="shrink-0 whitespace-pre font-mono">1</span><span class="shrink-0 whitespace-pre">·</span><span id="plain-subject" class="min-w-0 truncate whitespace-pre">Settings</span></span>` +
          pickerLabel("pick", "Done", "v2", true),
      );
      expect(byId("short-subject").textContent).toBe(bbLabel("Done"));
      expect(byId("long-label").textContent).toBe(bbLabel("Main"));
      expect(byId("upper-subject").textContent).toBe(bbLabel("Settings"));
      expect(byId("plain-subject").textContent).toBe(bbLabel("Settings"));
      expect(byId("plain").getAttribute("title")).toBe(bbLabel("Settings"));
      expect(byId("pick-label").textContent).toBe(bbLabel("Done"));
    });

    it("gives a translation of ours its English back when bb moves it into a subject", async () => {
      start(infoSection("commits", "Commits", commitRow("c", "Initial commit")) + commitChip("chip", "Initial commit") + `<p><span id="a">Settings</span><span id="b">Done</span></p>`);
      const first = byId("a").firstChild as Text;
      const second = byId("b").firstChild as Text;
      expect(first.data).toBe(bbLabel("Settings"));
      byId("c").replaceChildren(first);
      byId("chip-subject").replaceChildren(second);
      await settle();
      expect(byId("c").textContent).toBe("Settings");
      expect(byId("chip-subject").textContent).toBe("Done");
    });

    it("collects no subject as missing", () => {
      const [row, chip, item, plain] = UNTRANSLATED;
      const instance = start(
        infoSection("commits", "Commits", commitRow("c", row!)) + commitChip("chip", chip!) + pickerMenu([["o0", item!, "a1b2c3d"]]) + `<span>${plain}</span>`,
        { collectMissing: true },
      );
      const missing = instance.missingStrings().map(({ text }) => text);
      // The collector did run.
      expect(missing).toContain(plain);
      for (const text of [row, chip, item]) expect(missing.filter((found) => found.includes(text!)), text).toEqual([]);
    });
  });

  describe("a CSV file's cells (#211)", () => {
    it("keeps the cells and the columns' headers with their hints", () => {
      start(csvPreview("tasks.csv", ["Status", "Priority", "Settings"], [["Done", "Personal", "Settings"], ["Main", "", "Default"]]));
      for (const [index, label] of ["Status", "Priority", "Settings"].entries()) {
        expect(byId(`h${index}-text`).textContent, label).toBe(label);
        expect(byId(`h${index}`).getAttribute("title"), label).toBe(label);
        expect(byId(`h${index}-text`).matches(CSV_CELL_SELECTOR), label).toBe(true);
      }
      for (const [row, cells] of [["Done", "Personal", "Settings"], ["Main", "", "Default"]].entries()) {
        cells.forEach((cell, column) => {
          expect(byId(`r${row}-${column}-text`).textContent, cell).toBe(cell);
          expect(byId(`r${row}-${column}`).getAttribute("title"), cell).toBe(cell);
        });
      }
      expect(byId("corner").textContent).toBe("#");
      expect(byId("r0-number").textContent).toBe("2");
    });

    it("translates the header bb writes for a column the file leaves unnamed, and keeps one the file names so", () => {
      const ours = `${bbLabel("Settings")} 2`;
      start(csvPreview("tasks.csv", ["Column 2", ""], [["a", "b"]]), { dictionary: dictionaryFor(locale, { "Column 2": ours }) });
      // The file names its first column "Column 2" itself: a name there.
      expect(byId("h0-text").textContent).toBe("Column 2");
      // The second column has no name: bb's own "Column 2".
      expect(byId("h1-text").matches(CSV_CELL_SELECTOR)).toBe(false);
      expect(byId("h1-text").textContent).toBe(ours);
    });

    it("translates the same words in a table that is no CSV preview", () => {
      start(
        `<table><thead><tr><th id="th" scope="col" title="Status"><span id="th-text">Status</span></th></tr></thead>` +
          `<tbody><tr data-index="0"><td id="td" title="Done"><span id="td-text" class="truncate">Done</span></td></tr>` +
          `<tr><td id="loose" title="Settings"><span id="loose-text" class="block max-w-full truncate">Settings</span></td></tr></tbody></table>`,
      );
      expect(byId("th-text").textContent).toBe(bbLabel("Status"));
      expect(byId("td-text").textContent).toBe(bbLabel("Done"));
      expect(byId("td").getAttribute("title")).toBe(bbLabel("Done"));
      expect(byId("loose-text").textContent).toBe(bbLabel("Settings"));
    });

    it("keeps the cells of rows the virtualized list renders later, and gives a translation of ours its English back", async () => {
      start(csvPreview("tasks.csv", ["Name"], [["Personal"]]) + `<p><span id="loose">Settings</span></p>`);
      byId("r0").insertAdjacentHTML("afterend", csvRow("late", 7, ["Done"]));
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Settings"));
      byId("r0-0-text").replaceChildren(loose);
      await settle();
      expect(byId("late-0-text").textContent).toBe("Done");
      expect(byId("late-0").getAttribute("title")).toBe("Done");
      expect(byId("r0-0-text").textContent).toBe("Settings");
    });

    it("collects no cell as missing", () => {
      const [header, cell, plain] = UNTRANSLATED;
      const instance = start(csvPreview("tasks.csv", [header!], [[cell!]]) + `<span>${plain}</span>`, { collectMissing: true });
      const missing = instance.missingStrings().map(({ text }) => text);
      // The collector did run.
      expect(missing).toContain(plain);
      for (const text of [header, cell]) expect(missing).not.toContain(text);
    });
  });

  it("puts bb's English back when translation is turned off", () => {
    start(
      usagePanel(panelAccount({ id: "a", name: "Personal", message: "Loading usage…" })) +
        infoSection("commits", "Commits", commitRow("c", "Done")) +
        csvPreview("tasks.csv", ["Status"], [["Done"]]),
    );
    translator!.stop();
    translator = null;
    expect(byId("a-message").textContent).toBe("Loading usage…");
    expect(byId("a-name").textContent).toBe("Personal");
    expect(byId("commits-header").textContent).toBe("Commits");
    expect(byId("c-diff").getAttribute("aria-label")).toBe("Open diff");
    expect(byId("c").textContent).toBe("Done");
    expect(byId("h0-text").textContent).toBe("Status");
  });
});

it("finds every place of these in bb's selector of names", () => {
  for (const selector of [ACCOUNT_NAME_SELECTOR, COMMIT_SUBJECT_SELECTOR, COMMIT_SELECTOR, CSV_CELL_SELECTOR]) {
    expect(USER_CONTENT_SELECTOR.includes(selector)).toBe(true);
  }
});
