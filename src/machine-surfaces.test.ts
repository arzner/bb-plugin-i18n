// @vitest-environment jsdom
/**
 * Machine names where bb 0.52.0 renders them without a marker of their own
 * (#176), in every language of the registry: the concurrency limit's rows
 * and their field's hint, the machine a new tab's terminal starts on, the
 * machine menu of the dialog that adds a project's folder, the worktree
 * plugin's rows of a project's machines (and, since #183, of its projects
 * and folders), bb's MachineLabel with a machine
 * provider's logo; and a project's name in the last crumb of its settings
 * page. A name that reads like a label stays as written, bb's labels beside
 * it are translated, and a translation of ours that bb moves there gets its
 * English back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, PATTERNS, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, UNCOLLECTED_SELECTOR, USER_CONTENT_SELECTOR } from "./translate.js";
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

/**
 * A machine provider's logo (plugin-frontend `Fg`): an `aria-hidden` span
 * around the logo's mask; the same span leads an agent's or an environment's
 * label.
 */
const LOGO =
  `<span aria-hidden="true" class="inline-flex size-6 min-h-max min-w-max shrink-0 items-center justify-center size-3.5">` +
  `<span data-provider-logo="/logo.svg" class="inline-block size-full shrink-0 bg-current"></span></span>`;

/** bb's MachineLabel (`Bg`) of a machine a provider made: its logo, then the name. */
const logoLabel = (name: string, id: string) =>
  `<span class="inline-flex min-w-0 items-center gap-1.5">${LOGO}<span id="${id}" class="min-w-0 truncate">${name}</span></span>`;

/** A settings row of a plugin (`V`/`ft`): its title, its meta, its control. */
function settingsRow(title: string, ids: { title: string; meta?: string }, options: { meta?: string; control?: string; nested?: string; depth?: number } = {}) {
  const { meta, control, nested, depth = 0 } = options;
  return (
    `<div role="listitem" class="text-sm ${depth > 0 ? "py-1" : "py-2.5 first:pt-0 last:pb-0"}">` +
    `<div class="grid items-center gap-x-3"><div class="min-w-0 break-words">` +
    `<span id="${ids.title}" class="text-foreground ${depth > 0 ? "font-normal" : "font-medium"}">${title}</span>` +
    (meta === undefined
      ? ""
      : `<span class="text-xs text-subtle-foreground"><span aria-hidden="true" class="ml-1.5 pr-0.5">·</span> ` +
        `<span id="${ids.meta}" class="whitespace-nowrap">${meta}</span></span>`) +
    `</div>` +
    (control === undefined ? "" : `<div data-settings-control="" class="flex items-center gap-2">${control}</div>`) +
    `</div>` +
    (nested === undefined ? "" : `<div role="list" class="mt-1 border-l border-border ml-1.5 pl-3.5">${nested}</div>`) +
    `</div>`
  );
}

/**
 * Settings → Plugins → Concurrency limit (`concurrency-limit` app): the
 * overall row in a section without a heading, then "Host limits" with a row
 * per machine (its name, bb's meta, the field "<name> thread limit").
 */
const concurrencyPage = (name: string, meta: string, overall = "Overall limit") =>
  `<div data-bb-plugin-root="" data-bb-plugin="concurrency-limit" data-bb-plugin-scope-concurrency-limit="" class="contents">` +
  `<div class="w-full space-y-5"><div class="rounded-lg border border-border bg-card px-4 py-3.5">` +
  `<div role="list" class="@container/settings-list divide-y divide-border">` +
  settingsRow(overall, { title: "overall-title" }, {
    control: `<input id="overall-input" aria-label="Overall thread limit" class="w-28" inputmode="numeric" placeholder="Unlimited" type="number">`,
  }) +
  `</div></div>` +
  `<div class="space-y-3"><div class="space-y-1"><h3 id="hosts-heading" class="text-xs font-medium text-foreground">Host limits</h3>` +
  `<p class="text-xs leading-snug">Auto allows one thread per available processor.</p></div>` +
  `<div class="rounded-lg border border-border bg-card px-4 py-3.5"><div role="list" aria-label="Host limits" class="@container/settings-list divide-y">` +
  settingsRow(name, { title: "host-name", meta: "host-meta" }, {
    meta,
    control: `<input id="host-input" aria-label="${name} thread limit" class="w-28" inputmode="numeric" placeholder="Auto (4)" type="number">`,
  }) +
  `</div></div></div></div></div>`;

/**
 * The new tab's "Start terminal" (NewTabPage `W`) with the machine it
 * starts on in its trailing slot (TerminalHostSelector): one machine (or
 * bb's "Loading…" and "No machines") as a plain value, several as the
 * button of a menu.
 */
function terminalAction(value: string, several = false) {
  const trailing = several
    ? `<button type="button" aria-label="Machine" aria-haspopup="menu" class="h-8 w-fit">` +
      `<span class="contents" title="Machine: ${value}"><span id="terminal-host" class="min-w-0 truncate">${value}</span></span>` +
      `<svg aria-hidden="true"></svg></button>`
    : `<div data-option-display="" title="Machine: ${value}" class="inline-flex h-6 max-w-40"><span class="flex min-w-0 items-center">` +
      `<span class="sr-only">Machine<!---->: </span><span id="terminal-host" class="min-w-0 truncate" data-promptbox-full-label="">${value}</span>` +
      `</span></div>`;
  return (
    `<div class="relative scroll-mt-7"><button type="button" id="file-search-result-start-terminal" title="Start terminal" ` +
    `data-panel-new-tab-item="" class="flex min-w-0 flex-1 items-center gap-1.5"><span><svg aria-hidden="true"></svg></span>` +
    `<span id="terminal-label" class="min-w-0 flex-1 truncate text-foreground">Start terminal</span></button>` +
    `<span class="shortcut">⌃T</span><button type="button" aria-label="Reorder" class="relative cursor-grab"></button>` +
    `<div class="relative flex min-w-0 shrink-0 items-center">${trailing}</div></div>`
  );
}

/**
 * The dialog that adds a folder to a project (ProjectPathDialog): the
 * machine menu's button first in its form (the status dot and the name, or
 * bb's "Select a machine" alone), and the menu's items (dot, name, bb's
 * "Offline"). Beside it the favicon colors' menu, a swatch before each
 * color's label.
 */
const pathDialog = (name: string, label: string) =>
  `<div role="dialog"><form class="min-w-0 space-y-4">` +
  `<button type="button" aria-label="Machine" aria-haspopup="menu" class="w-full justify-between">` +
  `<span class="flex min-w-0 items-center gap-2"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-success"></span>` +
  `<span id="path-machine" class="min-w-0 truncate">${name}</span></span><svg aria-hidden="true"></svg></button>` +
  `<button type="button" aria-label="Machine" aria-haspopup="menu" class="w-full justify-between">` +
  `<span class="flex min-w-0 items-center gap-2"><span id="path-empty" class="min-w-0 truncate">${label}</span></span><svg aria-hidden="true"></svg></button>` +
  `</form></div>` +
  `<div role="menu"><div role="menuitem" class="flex items-center gap-2"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full"></span>` +
  `<span id="menu-machine" class="min-w-0 flex-1 truncate">${name}</span><span id="menu-offline" class="shrink-0 text-xs">${label}</span>` +
  `<svg aria-hidden="true"></svg></div></div>` +
  `<div role="menu"><div role="menuitem" id="swatch-item"><span aria-hidden="true" class="size-4 shrink-0" style="background-color: red;"></span>` +
  `${label}<svg aria-hidden="true"></svg></div></div>`;

/**
 * Settings → Plugins → Worktree (`environment-git-worktree` app): a
 * project's row with a row per machine of its checkouts (its name, bb's
 * meta, its own count), and the folder rows under a machine.
 */
const worktreePage = (project: string, host: string, label: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="environment-git-worktree" class="contents"><div class="w-full space-y-2">` +
  `<div class="rounded-lg border px-4 py-3.5"><div role="list" aria-label="Warm worktrees" class="@container/settings-list">` +
  settingsRow(project, { title: "wt-project" }, {
    control: `<button type="button" role="combobox" aria-label="${project} warm worktrees"><span>2</span></button>`,
    nested: settingsRow(host, { title: "wt-host", meta: "wt-meta" }, {
      depth: 1,
      meta: label,
      control: `<button type="button" role="combobox" aria-label="${project} warm worktrees on ${host}"><span>Project (2)</span></button>`,
      nested:
        `<div role="listitem" id="wt-folders" class="pt-1.5 pb-0.5 text-xs font-medium">Folder worktrees</div>` +
        `<div role="listitem" class="text-sm py-1"><div class="grid items-center gap-x-3"><div class="flex justify-center">` +
        `<button type="button" role="checkbox" aria-checked="true"></button></div><div class="min-w-0 break-words">` +
        `<span id="wt-folder" class="text-foreground font-normal">${label}</span></div>` +
        `<div class="min-w-0 col-start-2"><div class="mt-0.5 text-xs">/home/someone/${label}</div></div></div></div>`,
    }),
  }) +
  `</div></div></div></div>`;

/**
 * bb's MachineLabel with a provider's logo where bb shows a machine: its
 * row in Settings → Machines, the composer's machine button (beside the
 * environment button, which holds a provider's logo too), a machine in the
 * composer's list of machines, the machine under a thread's composer (after
 * the project), and the Info panel (with the environment's row).
 */
const logoPlaces = (name: string, label: string) =>
  `<div data-machine-row=""><a aria-label="Open ${name}" href="/settings/machines/host_1"><div class="min-w-0 flex-1 space-y-1">` +
  `<div class="flex min-w-0 items-center gap-1.5">${logoLabel(name, "logo-row")}<span id="logo-row-tag">${label}</span></div>` +
  `<div class="flex"><span class="inline-flex min-w-0 items-center gap-1.5"><span aria-hidden="true" class="size-1.5 rounded-full"></span>` +
  `<span id="logo-row-status" class="min-w-0 truncate">${label}</span></span></div></div></a></div>` +
  `<button type="button" aria-label="Machine" data-promptbox-shrinkable-control=""><span class="flex min-w-0 items-center gap-1">` +
  `${logoLabel(name, "logo-picker")}</span><svg aria-hidden="true"></svg></button>` +
  `<button type="button" aria-label="Environment" data-promptbox-shrinkable-control=""><span class="flex min-w-0 items-center gap-1">` +
  `${LOGO}<span id="env-full" class="min-w-0 truncate" data-promptbox-full-label="">${label}</span>` +
  `<span id="env-compact" class="min-w-0 truncate" data-promptbox-compact-label="">${label}</span></span><svg aria-hidden="true"></svg></button>` +
  `<div cmdk-item="" role="option" data-value="host_1" class="flex items-center justify-between gap-3">` +
  `<span class="flex min-w-0 flex-1 items-center gap-1.5"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-success"></span>` +
  `${logoLabel(name, "logo-option")}<span id="logo-option-tag">${label}</span></span><svg aria-hidden="true"></svg></div>` +
  `<div class="flex min-w-0 max-w-full items-center gap-2 pr-1.5">` +
  `<div data-option-display="" title="Project: Atlas" class="inline-flex"><span class="flex"><svg aria-hidden="true"></svg>` +
  `<span class="sr-only">Project<!---->: </span><span class="min-w-0 truncate" data-promptbox-full-label="">Atlas</span></span></div>` +
  `${logoLabel(name, "logo-chip")}` +
  `<div data-option-display="" title="Environment: ${label}" class="inline-flex"><span class="flex"><span class="sr-only">Environment<!---->: </span>` +
  `<span id="logo-chip-env" class="min-w-0 truncate" data-promptbox-full-label="">${label}</span></span></div></div>` +
  `<dl><div><dt><span class="flex items-center gap-1.5">${LOGO}<span id="logo-info-label" class="min-w-0 truncate">${label}</span></span></dt>` +
  `<dd><span class="flex min-w-0 items-center gap-1" title="${name} (connected)"><span id="logo-info" class="min-w-0 truncate">${name}</span></span></dd></div>` +
  `<div><dt><span class="flex items-center gap-1.5">${LOGO}<span class="min-w-0 truncate">Environment</span></span></dt>` +
  `<dd><span class="flex min-w-0 items-center gap-1"><span id="env-info" title="${label}" class="min-w-0 truncate">${label}</span></span></dd></div></dl>`;

/**
 * A plugin's own icon (index `d5`): an `aria-hidden` span with
 * `data-icon-root`, empty when the icon is an image (its mask), around the
 * plugin's component otherwise. bb's own icons are `svg`.
 */
const PLUGIN_ICON = `<span aria-hidden="true" class="inline-block size-6 shrink-0" data-icon="plugin:x" data-icon-root="" data-plugin-icon-asset="/icon.svg"></span>`;
const PLUGIN_COMPONENT_ICON = `<span aria-hidden="true" class="inline-flex size-6 shrink-0" data-icon="plugin:y" data-icon-root=""><svg></svg></span>`;

/**
 * The places of `logoPlaces` and `pathDialog` led by a plugin's icon in
 * place of a provider's logo or a machine's status dot: a plugin's menu
 * item, a row of a plugin's in the Info panel, a plugin's control in the
 * composer and its chip after the project.
 */
const pluginIconPlaces = (label: string) =>
  `<div role="menu"><div role="menuitem" class="flex items-center gap-2">${PLUGIN_ICON}` +
  `<span id="plugin-item" class="min-w-0 flex-1 truncate">${label}</span></div></div>` +
  `<dl><div><dt><span class="flex items-center gap-1.5">${PLUGIN_COMPONENT_ICON}<span class="min-w-0 truncate">${label}</span></span></dt>` +
  `<dd><span class="flex min-w-0 items-center gap-1" title="${label}"><span id="plugin-info" class="min-w-0 truncate">${label}</span></span></dd></div></dl>` +
  `<button type="button" data-promptbox-shrinkable-control=""><span class="flex min-w-0 items-center gap-1">` +
  `<span class="inline-flex min-w-0 items-center gap-1.5">${PLUGIN_COMPONENT_ICON}<span id="plugin-control" class="min-w-0 truncate">${label}</span></span>` +
  `</span></button>` +
  `<div class="flex min-w-0 max-w-full items-center gap-2 pr-1.5">` +
  `<div data-option-display="" title="Project: Atlas" class="inline-flex"><span class="flex"><svg aria-hidden="true"></svg>` +
  `<span class="min-w-0 truncate" data-promptbox-full-label="">Atlas</span></span></div>` +
  `<span class="inline-flex min-w-0 items-center gap-1.5">${PLUGIN_ICON}<span id="plugin-chip" class="min-w-0 truncate">${label}</span></span></div>`;

/** A project's settings page: Settings › Projects › name (SettingsPageTitlePublisher). */
const projectCrumbs = (name: string, label: string) =>
  `<nav aria-label="Breadcrumb"><ol><li><a href="/settings" id="crumb-settings">${label}</a></li>` +
  `<li><svg></svg><a href="/settings/projects" id="crumb-projects">${label}</a></li>` +
  `<li><svg></svg><span aria-current="page" id="crumb-project">${name}</span></li></ol></nav>` +
  // Before the project's name is known, the crumbs end at "Projects".
  `<nav aria-label="Breadcrumb"><ol><li><a href="/settings">Settings</a></li>` +
  `<li><svg></svg><span aria-current="page" id="crumb-loading">${label}</span></li></ol></nav>`;

// ---------------------------------------------------------------------------

describe("the places of a machine's or a project's name without a marker (#176)", () => {
  const swap = (markup: string, id: string) => markup.replace(`id="${id}"`, 'id="x"');
  it.each([
    ["a machine's row of the concurrency limit", swap(concurrencyPage("Server", "Offline"), "host-name"), true],
    ["its meta", swap(concurrencyPage("Server", "Offline"), "host-meta"), false],
    ["the overall row", swap(concurrencyPage("Server", "Offline"), "overall-title"), false],
    ['"Host limits"', swap(concurrencyPage("Server", "Offline"), "hosts-heading"), false],
    ["the terminal's machine", swap(terminalAction("Server"), "terminal-host"), true],
    ["the terminal's machine among several", swap(terminalAction("Server", true), "terminal-host"), true],
    ['"Start terminal"', swap(terminalAction("Server"), "terminal-label"), false],
    ["the folder dialog's machine", swap(pathDialog("Server", "Offline"), "path-machine"), true],
    ['"Select a machine"', swap(pathDialog("Server", "Select a machine"), "path-empty"), false],
    ["a machine in its menu", swap(pathDialog("Server", "Offline"), "menu-machine"), true],
    ['"Offline" in its menu', swap(pathDialog("Server", "Offline"), "menu-offline"), false],
    ["a favicon color", swap(pathDialog("Server", "Blue"), "swatch-item"), false],
    ["a machine of a project's warm worktrees", swap(worktreePage("Atlas", "Server", "1 ready"), "wt-host"), true],
    ["its meta", swap(worktreePage("Atlas", "Server", "1 ready"), "wt-meta"), false],
    ["the project's row", swap(worktreePage("Atlas", "Server", "1 ready"), "wt-project"), true],
    ['"Folder worktrees"', swap(worktreePage("Atlas", "Server", "1 ready"), "wt-folders"), false],
    ["a folder's row", swap(worktreePage("Atlas", "Server", "Docs"), "wt-folder"), true],
    ["a machine's row with a logo", swap(logoPlaces("Server", "Online"), "logo-row"), true],
    ["its tag", swap(logoPlaces("Server", "this machine"), "logo-row-tag"), false],
    ["its status", swap(logoPlaces("Server", "Online"), "logo-row-status"), false],
    ["the machine button with a logo", swap(logoPlaces("Server", "Worktree"), "logo-picker"), true],
    ["the environment button", swap(logoPlaces("Server", "Worktree"), "env-full"), false],
    ["its compact label", swap(logoPlaces("Server", "Worktree"), "env-compact"), false],
    ["a machine with a logo in the composer's list", swap(logoPlaces("Server", "this machine"), "logo-option"), true],
    ['"this machine" beside it', swap(logoPlaces("Server", "this machine"), "logo-option-tag"), false],
    ["the machine with a logo under the composer", swap(logoPlaces("Server", "Worktree"), "logo-chip"), true],
    ["the environment under the composer", swap(logoPlaces("Server", "Worktree"), "logo-chip-env"), false],
    ["the machine with a logo in the Info panel", swap(logoPlaces("Server", "Machine"), "logo-info"), true],
    [
      "the machine with a logo in the Info panel, unavailable",
      swap(logoPlaces("Server", "Machine"), "logo-info").replace("Server (connected)", "Server (unavailable)"),
      true,
    ],
    ["a plugin's menu item led by its icon", swap(pluginIconPlaces("Settings"), "plugin-item"), false],
    ["a plugin's row in the Info panel", swap(pluginIconPlaces("Settings"), "plugin-info"), false],
    ["a plugin's control in the composer", swap(pluginIconPlaces("Settings"), "plugin-control"), false],
    ["a plugin's chip after the project", swap(pluginIconPlaces("Settings"), "plugin-chip"), false],
    ['"Machine" in the Info panel', swap(logoPlaces("Server", "Machine"), "logo-info-label"), false],
    ["the environment in the Info panel", swap(logoPlaces("Server", "Worktree"), "env-info"), false],
    ["a project's crumb", swap(projectCrumbs("Settings", "Projects"), "crumb-project"), true],
    ['"Projects" in the crumbs', swap(projectCrumbs("Settings", "Projects"), "crumb-projects"), false],
    ['"Projects" as the last crumb', swap(projectCrumbs("Settings", "Projects"), "crumb-loading"), false],
  ])("%s", (_case, markup, kept) => {
    document.body.innerHTML = markup;
    expect(document.getElementById("x")!.closest(USER_CONTENT_SELECTOR) !== null).toBe(kept);
  });

  it("collects nothing of the terminal's slot, whose hints read \"Machine: <name>\"", () => {
    document.body.innerHTML = terminalAction("Server");
    expect(document.querySelector("[data-option-display]")!.closest(UNCOLLECTED_SELECTOR)).not.toBeNull();
    expect(byId("terminal-label").closest(UNCOLLECTED_SELECTOR)).toBeNull();
  });
});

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

describe.each(REGISTRY)("machine names without a marker in %s (#176)", (locale) => {
  const name = machineLike(locale);
  const n = escape(name);
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The translation of a template with `name` in its place. */
  const template = (en: string, value: string) => {
    const entry = PATTERNS[locale].find((candidate) => candidate.en === en);
    expect(entry, en).toBeDefined();
    return entry!.text.replace("{name}", () => value);
  };

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it(`keeps a machine named "${name}" in each place, and translates the same word as bb's label beside it`, () => {
    start(
      concurrencyPage(n, n) +
        terminalAction(n) +
        pathDialog(n, n) +
        worktreePage("Atlas", n, n) +
        logoPlaces(n, n) +
        projectCrumbs(n, n),
    );
    for (const id of [
      "host-name",
      "terminal-host",
      "path-machine",
      "menu-machine",
      "wt-host",
      "wt-folder",
      "logo-row",
      "logo-picker",
      "logo-option",
      "logo-chip",
      "logo-info",
      "crumb-project",
    ]) {
      expect(byId(id).textContent, id).toBe(name);
    }
    for (const id of [
      "host-meta",
      "path-empty",
      "menu-offline",
      "wt-meta",
      "logo-row-tag",
      "logo-row-status",
      "env-full",
      "env-compact",
      "logo-option-tag",
      "logo-chip-env",
      "logo-info-label",
      "env-info",
      "crumb-settings",
      "crumb-projects",
      "crumb-loading",
    ]) {
      expect(byId(id).textContent, id).toBe(bbLabel(name));
    }
    expect(byId("swatch-item").textContent).toBe(bbLabel(name));
    // bb's labels around them.
    expect(byId("hosts-heading").textContent).toBe(bbLabel("Host limits"));
    expect(byId("overall-input").getAttribute("aria-label")).toBe(bbLabel("Overall thread limit"));
    expect(byId("terminal-label").textContent).toBe(bbLabel("Start terminal"));
    expect(byId("wt-folders").textContent).toBe(bbLabel("Folder worktrees"));
  });

  it("translates the hint of a machine's limit by the template, the name as bb wrote it", () => {
    start(concurrencyPage(n, "Offline"));
    expect(byId("host-input").getAttribute("aria-label")).toBe(template("{name} thread limit", name));
    expect(byId("host-input").getAttribute("aria-label")).not.toBe(`${name} thread limit`);
    // The placeholder is bb's alone.
    expect(byId("host-input").getAttribute("placeholder")).toBe(bbLabel("Auto (4)"));
    expect(byId("overall-input").getAttribute("placeholder")).toBe(bbLabel("Unlimited"));
  });

  it('reads a machine named "Overall" in its limit\'s hint as a name, not as bb\'s "Overall thread limit"', () => {
    expect(translateValue(dictionary, "Overall thread limit")).not.toBeNull();
    start(concurrencyPage("Overall", "Offline") + concurrencyPage("East  coast", "Offline").replace(/id="host-/g, 'id="spaced-'));
    expect(byId("host-input").getAttribute("aria-label")).toBe(template("{name} thread limit", "Overall"));
    // A name's inner spaces are kept.
    expect(byId("spaced-input").getAttribute("aria-label")).toBe(template("{name} thread limit", "East  coast"));
  });

  // Each language's templates that end in a name ("Open workspace in
  // {name}", "Move the server to {name}") would read the name's start as
  // their own words and the rest with bb's "thread limit" as the name: a
  // machine named so, a page each (#372: all 77 a language on one page,
  // since #273, part 2, took up to 8 s on a busy host).
  const templateNames = PATTERNS[locale]
    .map((entry) => entry.en.split("|")[0]!)
    .filter((en) => /^[A-Z][A-Za-z ]+ \{name\}$/.test(en))
    .map((en) => en.replace("{name}", "QA"));

  it("has templates that end in a name, for the machines named like them", () => {
    expect(templateNames.length).toBeGreaterThan(0);
  });

  for (const machine of templateNames) {
    it(`reads a machine's name in its limit's hint as one value, also where another template reads part of it: ${machine}`, () => {
      start(concurrencyPage(machine, "Offline"));
      expect(byId("host-input").getAttribute("aria-label"), machine).toBe(template("{name} thread limit", machine));
    });
  }

  it('translates bb\'s "Loading…" and "No machines" in the terminal\'s slot, and keeps a machine named so elsewhere', () => {
    start(
      terminalAction("Loading…") +
        terminalAction("No machines").replace('id="terminal-host"', 'id="terminal-none"') +
        pathDialog("No machines", "Offline"),
    );
    expect(byId("terminal-host").textContent).toBe(bbLabel("Loading…"));
    expect(byId("terminal-none").textContent).toBe(bbLabel("No machines"));
    expect(byId("path-machine").textContent).toBe("No machines");
  });

  it('keeps a machine named "No machines" on the button of the terminal\'s machine menu, which always names a machine', () => {
    start(terminalAction("No machines", true) + terminalAction("Loading…", true).replace('id="terminal-host"', 'id="terminal-loading"'));
    expect(byId("terminal-host").textContent).toBe("No machines");
    expect(byId("terminal-loading").textContent).toBe("Loading…");
  });

  it("gives a translation of ours its English back when bb moves it into a machine's place", async () => {
    start(concurrencyPage("Draft", "Offline") + pathDialog("Draft", "Offline") + `<p id="elsewhere"><span id="loose">${n}</span><span id="loose2">${n}</span></p>`);
    const loose = byId("loose").firstChild as Text;
    const loose2 = byId("loose2").firstChild as Text;
    expect(loose.data).toBe(bbLabel(name));
    byId("host-name").replaceChildren(loose);
    byId("menu-machine").replaceChildren(loose2);
    await settle();
    expect(byId("host-name").textContent).toBe(name);
    expect(byId("menu-machine").textContent).toBe(name);
  });

  it("keeps a name whose row bb marks as a machine's later", async () => {
    // The worktree plugin shows a project's machines once it has checkouts
    // on several: the row that held a folder's name becomes a machine's.
    start(worktreePage("Atlas", "Docs", "1 ready") + `<div id="spare">${settingsRow(n, { title: "late" }, { depth: 1, control: "<button></button>" })}</div>`);
    expect(byId("late").textContent).toBe(bbLabel(name));
    const list = byId("wt-host").closest('[role="list"]')!;
    list.append(byId("late").closest('[role="listitem"]')!);
    await settle();
    expect(byId("late").textContent).toBe(name);
  });

  it("collects no machine's name as missing", async () => {
    // One of bb's strings no language translates: a machine named so is a name.
    const machine = BB_STRINGS.find(
      (text) =>
        /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
        REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
    )!;
    const plain = BB_STRINGS.find(
      (text) =>
        text !== machine &&
        /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
        REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
    )!;
    const instance = start(
      concurrencyPage(machine, "Offline") + terminalAction(machine) + pathDialog(machine, "Offline") + logoPlaces(machine, "Online") + `<span>${plain}</span>`,
      { collectMissing: true },
    );
    await settle();
    const missing = instance.missingStrings().map(({ text }) => text);
    expect(missing).toContain(plain);
    expect(missing.filter((text) => text.includes(machine))).toEqual([]);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(concurrencyPage(n, n) + projectCrumbs(n, n));
    translator!.stop();
    translator = null;
    expect(byId("host-input").getAttribute("aria-label")).toBe(`${name} thread limit`);
    expect(byId("host-meta").textContent).toBe(name);
    expect(byId("crumb-projects").textContent).toBe(name);
  });
});
