// @vitest-environment jsdom
/**
 * The hints around a runtime name that #195 left English (#208) and the
 * template literals of #162, in bb 0.52's markup: the install button of a
 * plugin's card in the catalog and its tooltip ("Install <plugin> — 41
 * installs"), the installed plugins' cards ("<plugin> plugin details"),
 * the banner of plugins that are not running ("View details for
 * <plugin>"), a skill's card in the registry ("View details for <skill>",
 * "Fork <skill> into a new bb skill" and its tooltip "Fork <skill>"), the
 * handles of the lists sorted by dragging ("Reorder <label>"), and the
 * templates around bb's labels and a person's key binding (the shortcut
 * recorder, the sort menus, a provider's update notice), and a plugin
 * marketplace's row ("Enable <marketplace>"). In every language
 * of the registry the hint is translated around the name as its place
 * shows it, bb's words in it in the language's words, a name a person or a
 * third-party plugin gave byte for byte; the same words anywhere else stay
 * as they were.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { LABEL_SEPARATOR } from "./patterns.js";
import { compilePluginNames } from "./plugin-names.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const DESCRIPTION = "Notes for your threads, kept next to each project.";

/** Radix's tooltip in its portal, open over the element whose `aria-describedby` is `id`. */
const tooltip = (text: string, id = "radix-_r_7_") =>
  `<div data-radix-popper-content-wrapper=""><div data-side="top" data-state="delayed-open" role="tooltip" id="${id}">` +
  `${escape(text)}</div></div>`;

/**
 * A plugin's card in the catalog (bb 0.52 ToolsView): the empty button over
 * it ("Open <plugin> details", among the installed plugins "<plugin> plugin
 * details"), the icon and the name, the description, and in the footer the
 * install button (`install`, its hint; the tooltip's trigger).
 */
const catalogCard = (
  name: string,
  install: string,
  { open = `Open ${name} details`, results = "plugins-browse-results" as string | null } = {},
) =>
  (results === null ? "" : `<div id="${results}" data-resource-collection-scroll=""><div>`) +
  `<div id="card"><button type="button" id="card-open" aria-label="${escape(open)}"></button>` +
  `<span><span><span><span aria-hidden="true" data-catalog-entry-icon-glyph=""><svg></svg></span></span></span>` +
  `<span><span><span><span id="card-name">${escape(name)}</span></span></span></span></span><span><span>${DESCRIPTION}</span></span>` +
  `<div><div><span><span><span role="img" aria-label="Acme Labs's GitHub avatar"><img alt=""></span>` +
  `<span><a href="/plugins?author=acme">Acme Labs</a></span></span></span><span><span>` +
  `<button type="button" id="card-install" aria-label="${escape(install)}" data-state="delayed-open" aria-describedby="radix-_r_7_">` +
  `<span aria-hidden="true"><svg></svg></span></button></span></span></div></div></div>` +
  (results === null ? "" : "</div></div>");

/**
 * The banner over the installed plugins that are not running (bb 0.52
 * ToolsView): its heading, a caption of bb's, and a row per plugin, the
 * name and the condition, then the button "View details for <plugin>".
 */
const notRunningBanner = (name: string, heading = "1 plugin isn’t running", hint = `View details for ${name}`) =>
  `<section class="rounded-lg border"><h2 class="text-sm font-medium">${escape(heading)}</h2><ul>` +
  `<li class="flex items-center gap-3"><div class="min-w-0 flex-1"><p id="banner-name" class="font-medium">${escape(name)}</p>` +
  `<p>Failed to start</p></div><button type="button" id="banner-open" aria-label="${escape(hint)}">View details</button></li></ul></section>`;

/**
 * A skill's card in the skills registry (bb 0.52's skills plugin, its
 * resource card): the empty button over it ("View details for <skill>"),
 * the title, and in the corner the button that forks the skill, its
 * tooltip shorter than its hint.
 */
const skillCard = (name: string, { plugin = "bb--skills", open = `View details for ${name}`, fork = `Fork ${name} into a new bb skill` } = {}) =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}"><div class="group relative grid">` +
  `<button type="button" id="skill-open" aria-label="${escape(open)}" class="absolute inset-0"></button>` +
  `<span class="pointer-events-none"><span id="skill-name" class="block truncate">${escape(name)}</span></span>` +
  `<span data-row-action="true"><button type="button" id="skill-fork" aria-label="${escape(fork)}" data-state="delayed-open"` +
  ` aria-describedby="radix-_r_7_"><svg></svg></button></span><span>Writes tests first.</span>` +
  `<span><span>by acme/tools</span></span><span><span><span aria-hidden="true">41</span></span></span></div></div>`;

const handle = (label: string, id = "handle", extra = "") =>
  `<button type="button" id="${id}" aria-label="${escape(label)}" role="button" tabindex="0" aria-disabled="false"` +
  ` aria-roledescription="sortable" aria-describedby="DndDescribedBy-0"${extra}><svg></svg></button>`;

/** The lists sorted by dragging in bb 0.52, each with a row whose label is `label` and whose handle says `hint`. */
const SORTABLE_LISTS: readonly (readonly [string, (label: string, hint?: string) => string])[] = [
  [
    "the sidebar's customize list (SidebarVisibilityCustomize)",
    (label, hint = `Reorder ${label}`) =>
      `<div role="list"><div role="listitem" data-sidebar-customize-item="threads">${handle(hint)}` +
      `<button type="button" data-sidebar-customize-launch=""><span><svg></svg></span>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate">${escape(label)}</span></button>` +
      `<label><input type="checkbox" aria-label="Show ${escape(label)} in sidebar"></label></div></div>`,
  ],
  [
    "the footer's more list (SidebarFooterCustomize)",
    (label, hint = `Reorder ${label}`) =>
      `<ul><li data-footer-more-item="servers">${handle(hint)}<svg></svg>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate px-1">${escape(label)}</span>` +
      `<span><button type="button" aria-label="Add ${escape(label)} to footer"></button></span></li></ul>`,
  ],
  [
    "Settings → Sidebar footer",
    (label, hint = `Reorder ${label}`) =>
      `<div data-footer-setting="settings">${handle(hint)}<svg></svg>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate text-sm">${escape(label)}</span>` +
      `<button type="button" role="switch" aria-checked="true" aria-label="Show ${escape(label)} in footer"></button></div>`,
  ],
  [
    "the new tab page's actions",
    (label, hint = `Reorder ${label}`) =>
      `<div><button type="button" data-panel-new-tab-item=""><span><svg></svg></span>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate text-foreground">${escape(label)}</span></button>` +
      `<kbd>⌘T</kbd>${handle(hint)}<span></span></div>`,
  ],
  [
    "the dialog that adds a machine (AddMachineDialog), the label deep in the row",
    (label, hint = `Reorder ${label}`) =>
      `<div class="items-start">${handle(hint)}<div><div><div><p id="row-label" class="text-sm text-foreground">${escape(label)}</p>` +
      `<p class="truncate text-xs">Run agents on this machine.</p></div></div></div></div>`,
  ],
  [
    "the providers in Settings (sortable-settings-rows)",
    (label, hint = `Reorder ${label}`) =>
      `<div>${handle(hint)}<span><svg></svg></span><span id="row-label" class="min-w-0 flex-1 truncate font-medium">${escape(label)}</span>` +
      `<span>Default</span><div><button type="button" aria-label="${escape(label)} actions"></button></div></div>`,
  ],
];

/** The footer's own icons in its customize mode (SidebarFooterCustomize): an icon, its label in a tooltip only. */
const footerIcon = (label: string, hint = `Reorder ${label}`) =>
  `<ul><li>${handle(hint, "handle", ' data-footer-icon="settings"')}` +
  `<button type="button" aria-label="Remove ${escape(label)} from footer"></button></li></ul>`;

/**
 * A plugin marketplace's row in Settings → Plugin marketplaces (bb 0.52
 * SettingsView): the display name, the id in monospace, the source and the
 * count; the switch, "Refresh" and "Remove" at its end.
 */
const marketplaceRow = (name: string, hint = name) =>
  `<ul class="space-y-2 pt-3"><li class="flex items-start gap-3 rounded-md border border-border p-3"><div class="min-w-0 flex-1 space-y-1">` +
  `<div id="mp-title" class="flex items-center gap-2 text-sm text-foreground">${escape(name)}` +
  `<span class="font-mono text-2xs text-subtle-foreground">acme-tools</span></div>` +
  `<p class="truncate font-mono text-2xs text-subtle-foreground">git:https://github.com/acme/tools</p>` +
  `<p class="text-2xs text-subtle-foreground">12 plugins · Refreshed 3h ago</p></div>` +
  `<div class="flex shrink-0 items-center gap-1.5">` +
  `<button type="button" role="switch" id="mp-switch" aria-checked="true" aria-label="Enable ${escape(hint)}"></button>` +
  `<button type="button" id="mp-refresh" aria-label="Refresh ${escape(hint)}">Refresh</button>` +
  `<button type="button" id="mp-remove" aria-label="Remove ${escape(hint)}">Remove</button></div></li></ul>`;

/** Names a person or a third-party plugin may give: one reads like a key in every language, one like a section. */
const NAMES = ["Acme Notes", "Settings", "QA section"];

describe.each(REGISTRY)("the hints around a runtime name in %s (#208, #162)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);
  const general = (english: string) => translateValue(dictionary, english, templates);
  const hint = (id: string) => document.getElementById(id)!.getAttribute("aria-label");
  /** bb's label as a template's `{label}` reads it: each piece by its key or template, else as written. */
  const label = (value: string) =>
    value
      .split(LABEL_SEPARATOR)
      .map((piece) => general(piece) ?? piece)
      .join(LABEL_SEPARATOR);
  const tip = () => document.querySelector('[role="tooltip"]')!.textContent;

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

  function restart(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    translator?.stop();
    translator = null;
    return start(markup, options);
  }

  /** `output` is the place's entry around `name`, shown as `shown`, bb's label in it in the language's words. */
  function expectPlacedText(
    output: string | null,
    place: Parameters<typeof hints.translate>[0],
    english: string,
    name: string,
    shown = name,
  ) {
    expect(output, english).toBe(hints.translate(place, english, name, shown, label));
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    expect(output, english).toContain(shown);
  }

  const expectPlaced = (id: string, place: Parameters<typeof hints.translate>[0], english: string, name: string, shown = name) =>
    expectPlacedText(hint(id), place, english, name, shown);

  /** The hint went the usual way: what any label with its words gets, or English. */
  const expectUsual = (id: string, english: string) => expect(hint(id), english).toBe(general(english) ?? english);

  const thirdParty = (name: string) => compilePluginNames([{ name, ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);

  describe("the install button of a plugin's card in the catalog", () => {
    const STATES = (name: string) => [
      `Install ${name} — 41 installs`,
      `Install ${name} — 1 install`,
      `Install ${name} — New`,
      `Install ${name}`,
      `${name} installed — Built in`,
      `${name} installed — 1,204 installs`,
      `${name} installed`,
      `Cancel installing ${name}`,
      `Cancelling ${name} install`,
    ];

    // A case per state (#372: every state in one case took up to 2.4 s on a busy host).
    for (const name of NAMES) {
      it.each(STATES(name))(`translates every state of it around ${JSON.stringify(name)}: %s`, (english) => {
        window.history.replaceState(null, "", "/plugins");
        start(catalogCard(name, english), { pluginNames: thirdParty(name) });
        expectPlaced("card-install", "plugin", english, name);
        expect(document.getElementById("card-name")!.textContent).toBe(name);
      });

      it(`writes bb's count or state in it around ${JSON.stringify(name)} in the language's words`, () => {
        window.history.replaceState(null, "", "/plugins");
        start(catalogCard(name, `Install ${name} — 41 installs`), { pluginNames: thirdParty(name) });
        const installs = general("41 installs");
        expect(installs, "41 installs").not.toBeNull();
        expect(hint("card-install")).toContain(installs);
        restart(catalogCard(name, `${name} installed — Built in`), { pluginNames: thirdParty(name) });
        expect(hint("card-install")).toContain(exact("Built in") ?? "Built in");
      });
    }

    it("keeps a third-party plugin's name that a built-in plugin shares, and writes the built-in one's as its card shows it", () => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard("Memory", "Install Memory — New"), { pluginNames: thirdParty("Memory") });
      expectPlaced("card-install", "plugin", "Install Memory — New", "Memory");
      expectPlaced("card-open", "plugin", "Open Memory details", "Memory");
      restart(catalogCard("Memory", "Memory installed — Built in"));
      const shown = exact("Memory") ?? "Memory";
      expectPlaced("card-install", "plugin", "Memory installed — Built in", "Memory", shown);
      expectPlaced("card-open", "plugin", "Open Memory details", "Memory", shown);
    });

    it("leaves it as it was where it names another plugin, outside bb's lists of cards, and in a label no entry gives", () => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard("Acme Notes", "Install Settings — New"));
      expectUsual("card-install", "Install Settings — New");
      restart(catalogCard("Acme Notes", "Install Acme Notes — New", { results: null }));
      expectUsual("card-install", "Install Acme Notes — New");
      // bb's tail is a label: a line break or a blank edge is none of bb's.
      restart(catalogCard("Acme Notes", "Install Acme Notes —  New"));
      expectUsual("card-install", "Install Acme Notes —  New");
    });

    it.each(NAMES)("translates its tooltip around %j, shorter than its hint, while installing too", (name) => {
      window.history.replaceState(null, "", "/plugins");
      for (const [button, text] of [
        [`Install ${name} — 41 installs`, `Install ${name}`],
        [`Cancel installing ${name}`, `Installing ${name}. Click to cancel.`],
        [`Cancelling ${name} install`, `Cancelling the ${name} install`],
      ] as const) {
        restart(catalogCard(name, button) + tooltip(text), { pluginNames: thirdParty(name) });
        expectPlacedText(tip(), "plugin", text, name);
        expectPlaced("card-install", "plugin", button, name);
      }
    });

    it("leaves a tooltip as it was where it names another plugin, and a tooltip without one", () => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard("Acme Notes", "Install Acme Notes — New") + tooltip("Install Settings"));
      expect(tip()).toBe(general("Install Settings") ?? "Install Settings");
      restart(catalogCard("Acme Notes", "Acme Notes installed — Built in") + tooltip("Included with BB"));
      expect(tip()).toBe(general("Included with BB") ?? "Included with BB");
    });
  });

  describe("the installed plugins' cards", () => {
    it.each(NAMES)("translates the button over a card around %j", (name) => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard(name, `${name} installed`, { open: `${name} plugin details`, results: "plugins-installed-results" }), {
        pluginNames: thirdParty(name),
      });
      expectPlaced("card-open", "plugin", `${name} plugin details`, name);
      expectPlaced("card-install", "plugin", `${name} installed`, name);
    });

    it("keeps a third-party \"Memory\" English and writes bb's own as its card shows it", () => {
      window.history.replaceState(null, "", "/plugins");
      const card = catalogCard("Memory", "Memory installed", { open: "Memory plugin details", results: "plugins-installed-results" });
      start(card, { pluginNames: thirdParty("Memory") });
      expectPlaced("card-open", "plugin", "Memory plugin details", "Memory");
      restart(card);
      expectPlaced("card-open", "plugin", "Memory plugin details", "Memory", exact("Memory") ?? "Memory");
    });

    it("leaves the same words as they were outside a card", () => {
      start(`<div><button type="button" id="lone" aria-label="Memory plugin details"></button><span>Memory</span></div>`);
      expectUsual("lone", "Memory plugin details");
      expect(hint("lone")).toBe("Memory plugin details");
    });
  });

  describe("the banner of plugins that are not running", () => {
    it.each(NAMES)("translates a row's button around %j", (name) => {
      window.history.replaceState(null, "", "/plugins");
      start(notRunningBanner(name), { pluginNames: thirdParty(name) });
      expectPlaced("banner-open", "plugin", `View details for ${name}`, name);
      restart(notRunningBanner(name, "3 plugins aren’t running"), { pluginNames: thirdParty(name) });
      expectPlaced("banner-open", "plugin", `View details for ${name}`, name);
      // bb 0.52 shows the banner in the installed plugins' list, above their cards.
      restart(`<div id="plugins-installed-results" data-resource-collection-scroll=""><div>${notRunningBanner(name)}</div></div>`, {
        pluginNames: thirdParty(name),
      });
      expectPlaced("banner-open", "plugin", `View details for ${name}`, name);
    });

    it("keeps a third-party plugin's name a built-in one shares, and writes bb's own as the row shows it", () => {
      window.history.replaceState(null, "", "/plugins");
      start(notRunningBanner("Memory"), { pluginNames: compilePluginNames([{ name: "Memory", ids: ["acme-memory"], descriptions: [] }]) });
      expectPlaced("banner-open", "plugin", "View details for Memory", "Memory");
      expect(document.getElementById("banner-name")!.textContent).toBe("Memory");
      restart(notRunningBanner("Memory"));
      expectPlaced("banner-open", "plugin", "View details for Memory", "Memory", exact("Memory") ?? "Memory");
    });

    it("leaves the button as it was under another heading, and where it names another plugin", () => {
      start(notRunningBanner("Settings", "Recent activity"));
      expectUsual("banner-open", "View details for Settings");
      restart(notRunningBanner("QA section", "1 plugin isn’t running", "View details for Settings"));
      expectUsual("banner-open", "View details for Settings");
    });
  });

  describe("a skill's card in the skills registry", () => {
    it.each(NAMES)("translates its buttons and the fork button's tooltip around %j", (name) => {
      window.history.replaceState(null, "", "/plugins/bb--skills/library/registry");
      start(skillCard(name) + tooltip(`Fork ${name}`));
      expectPlaced("skill-open", "skill", `View details for ${name}`, name);
      expectPlaced("skill-fork", "skill", `Fork ${name} into a new bb skill`, name);
      expectPlacedText(tip(), "skill", `Fork ${name}`, name);
      expect(document.getElementById("skill-name")!.textContent).toBe(name);
      expect(document.getElementById("skill-name")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
    });

    it("leaves its hints as they were where they name another skill, and the same markup outside the plugin", () => {
      start(skillCard("QA section", { open: "View details for Settings", fork: "Fork Settings into a new bb skill" }) + tooltip("Fork Settings"));
      expectUsual("skill-open", "View details for Settings");
      expect(tip()).toBe(general("Fork Settings") ?? "Fork Settings");
      restart(skillCard("Settings", { plugin: "acme" }) + tooltip("Fork Settings"));
      expectUsual("skill-open", "View details for Settings");
      expect(document.getElementById("skill-name")!.matches(USER_CONTENT_SELECTOR)).toBe(false);
      expect(tip()).toBe(general("Fork Settings") ?? "Fork Settings");
    });

    it("forks a skill on its page by the template, the name as written", () => {
      for (const name of NAMES) {
        const output = general(`Fork ${name} into a new bb skill`);
        expect(output, name).not.toBeNull();
        expect(output, name).toContain(name);
      }
    });
  });

  describe("a plugin marketplace's row", () => {
    it.each([...NAMES, "BB Community"])("translates its switch and buttons around %j", (name) => {
      window.history.replaceState(null, "", "/settings/marketplaces");
      start(marketplaceRow(name));
      expectPlaced("mp-switch", "marketplace", `Enable ${name}`, name);
      expectPlaced("mp-refresh", "marketplace", `Refresh ${name}`, name);
      expectPlaced("mp-remove", "marketplace", `Remove ${name}`, name);
    });

    it.each(NAMES)("keeps the display name %j in the row as its hints hold it, the badge beside it in the language's words", (name) => {
      const row = marketplaceRow(name).replace("acme-tools</span>", 'acme-tools</span><span id="mp-badge">Official</span>');
      window.history.replaceState(null, "", "/settings/marketplaces");
      start(row);
      expect(document.getElementById("mp-title")!.firstChild!.textContent).toBe(name);
      expect(document.getElementById("mp-badge")!.textContent).toBe(general("Official") ?? "Official");
      expectPlaced("mp-refresh", "marketplace", `Refresh ${name}`, name);
      // The same markup elsewhere is no marketplace's row.
      window.history.replaceState(null, "", "/settings/plugins");
      restart(row);
      expect(document.getElementById("mp-title")!.firstChild!.textContent).toBe(general(name) ?? name);
    });

    it("leaves them English where they name another marketplace, and as they were on another page", () => {
      window.history.replaceState(null, "", "/settings/marketplaces");
      start(marketplaceRow("QA section", "Settings"));
      for (const id of ["mp-switch", "mp-refresh", "mp-remove"]) {
        expect(hint(id)).toBe(document.getElementById(id)!.getAttribute("aria-label"));
      }
      expect(hint("mp-refresh")).toBe("Refresh Settings");
      window.history.replaceState(null, "", "/settings/plugins");
      restart(marketplaceRow("Settings"));
      expectUsual("mp-switch", "Enable Settings");
      expectUsual("mp-refresh", "Refresh Settings");
    });
  });

  describe.each(SORTABLE_LISTS)("the handle of a row in %s", (_list, row) => {
    it.each(["Settings", "Servers", "Provider usage", "QA section"])("translates it around the label %j as the row shows it", (name) => {
      start(row(name));
      const shown = document.getElementById("row-label")!.textContent!;
      expect(shown).toBe(general(name) ?? name);
      expectPlaced("handle", "sortable", `Reorder ${name}`, name, shown);
    });

    it("leaves it as it was where it names another row's label", () => {
      start(row("QA section", "Reorder Settings"));
      expectUsual("handle", "Reorder Settings");
    });

    it("keeps a label that the row keeps as written", () => {
      start(row("Settings").replace('id="row-label"', 'id="row-label" translate="no"'));
      expect(document.getElementById("row-label")!.textContent).toBe("Settings");
      expect(hint("handle")).toBe(hints.translate("sortable", "Reorder Settings", "Settings", "Settings", label));
    });
  });

  describe("the thread list's customize list (#208)", () => {
    /** A group's row there (bb 0.52 SidebarVisibilityCustomize), keyed by the group as the sidebar keys it. */
    const groupRow = (key: string, label: string) =>
      `<div role="list"><div role="listitem" data-sidebar-customize-item="${key}">${handle(`Reorder ${label}`)}` +
      `<button type="button" data-sidebar-customize-launch=""><span><svg></svg></span>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate">${escape(label)}</span></button>` +
      `<label><button type="button" role="checkbox" aria-label="Show ${escape(label)} in sidebar"></button></label></div></div>`;

    it.each(["section:sec_1", "project:proj_1", "machine:host_1"])("keeps the name of the group %s as written, in its row and its handle", (key) => {
      for (const name of ["Settings", "QA section", "Threads"]) {
        restart(groupRow(key, name));
        expect(document.getElementById("row-label")!.textContent, name).toBe(name);
        expectPlaced("handle", "sortable", `Reorder ${name}`, name);
      }
    });

    it("writes bb's own groups in the language's words, in the row and its handle", () => {
      for (const [key, name] of [
        ["threads", "Threads"],
        ["pinned", "Pinned"],
        ["project:proj_personal", "Personal"],
        ["machine:no-machine", "No machine"],
        ["machine:host_1", "Unknown machine"],
      ] as const) {
        restart(groupRow(key, name));
        const shown = general(name) ?? name;
        expect(document.getElementById("row-label")!.textContent, key).toBe(shown);
        expectPlaced("handle", "sortable", `Reorder ${name}`, name, shown);
      }
    });
  });

  describe("the footer's own icons in its customize mode", () => {
    it.each(["Settings", "Servers", "Report a bug"])("translates the handle around bb's label %j", (name) => {
      start(footerIcon(name));
      expectPlaced("handle", "sortable", `Reorder ${name}`, name, general(name) ?? name);
    });
  });

  it("leaves a handle without a row and a hint that is no handle's as they were", () => {
    start(`<div>${handle("Reorder Settings")}<div>Settings</div></div>`);
    expectUsual("handle", "Reorder Settings");
    restart(`<div><button type="button" id="handle" aria-label="Reorder Settings"></button><span>Settings</span></div>`);
    expectUsual("handle", "Reorder Settings");
  });

  describe("a name that bb writes after its hint (#208)", () => {
    async function settle(instance: Translator) {
      await Promise.resolve();
      instance.flush();
    }
    const rename = (id: string, name: string) => ((document.getElementById(id)!.firstChild as Text).data = name);

    it("reads a marketplace's row again when its name comes", async () => {
      window.history.replaceState(null, "", "/settings/marketplaces");
      const instance = start(marketplaceRow("Old Market", "New Market"));
      expect(hint("mp-refresh")).toBe("Refresh New Market");
      rename("mp-title", "New Market");
      await settle(instance);
      expectPlaced("mp-switch", "marketplace", "Enable New Market", "New Market");
      expectPlaced("mp-refresh", "marketplace", "Refresh New Market", "New Market");
    });

    it("keeps a marketplace's name as written once its id comes beside it", async () => {
      window.history.replaceState(null, "", "/settings/marketplaces");
      const instance = start(marketplaceRow("Settings").replace('<span class="font-mono text-2xs text-subtle-foreground">acme-tools</span>', ""));
      const title = document.getElementById("mp-title")!;
      expect(title.firstChild!.textContent).toBe(general("Settings") ?? "Settings");
      const id = document.createElement("span");
      id.className = "font-mono text-2xs text-subtle-foreground";
      id.textContent = "acme-tools";
      title.appendChild(id);
      await settle(instance);
      expect(title.firstChild!.textContent).toBe("Settings");
      expectPlaced("mp-refresh", "marketplace", "Refresh Settings", "Settings");
    });

    it("reads the banner's row again when the plugin's name comes", async () => {
      window.history.replaceState(null, "", "/plugins");
      const instance = start(
        `<div id="plugins-installed-results" data-resource-collection-scroll=""><div>` +
          `${notRunningBanner("Acme", "1 plugin isn’t running", "View details for Acme Notes")}</div></div>`,
      );
      expectUsual("banner-open", "View details for Acme Notes");
      rename("banner-name", "Acme Notes");
      await settle(instance);
      expectPlaced("banner-open", "plugin", "View details for Acme Notes", "Acme Notes");
    });

    it.each(SORTABLE_LISTS)("reads a handle again when its row's label comes, in %s", async (_list, row) => {
      const instance = start(row("QA section", "Reorder Settings"));
      expectUsual("handle", "Reorder Settings");
      rename("row-label", "Settings");
      await settle(instance);
      const shown = document.getElementById("row-label")!.textContent!;
      expect(shown).toBe(general("Settings") ?? "Settings");
      expectPlaced("handle", "sortable", "Reorder Settings", "Settings", shown);
    });
  });

  describe("the templates around bb's labels and a person's keys", () => {
    /** A shortcut's action, bb's label, with a translation of its own in every language and no exact key of these hints. */
    const ACTION = "Toggle sidebar";

    it("records a shortcut for bb's action around the keys as the person set them", () => {
      for (const keys of ["Ctrl + Alt + Shift + F12", "⌃ ⌥ ⇧ ⌘ D"]) {
        const output = general(`Record shortcut for ${ACTION}, current shortcut ${keys}`);
        expect(output, keys).not.toBeNull();
        expect(output, keys).toContain(keys);
        expect(output, keys).toContain(exact(ACTION));
      }
      const unassigned = general(`Record shortcut for ${ACTION}, current shortcut unassigned`);
      expect(unassigned).not.toBeNull();
      expect(unassigned).not.toContain("unassigned");
      expect(unassigned).toContain(exact(ACTION));
      const recording = general(`Recording shortcut for ${ACTION}. Press keys or Escape to cancel.`);
      expect(recording).not.toBeNull();
      expect(recording).toContain(exact(ACTION));
    });

    it("clears and resets a shortcut, an action of no key kept as written", () => {
      for (const english of ["Clear shortcut for Acme action", "Reset shortcut for Acme action"]) {
        const output = general(english);
        expect(output, english).not.toBeNull();
        expect(output, english).not.toBe(english);
        expect(output, english).toContain("Acme action");
      }
    });

    it("names a sort by bb's column and direction", () => {
      for (const [english, column] of [
        ["Sort: Name, ascending", "Name"],
        ["Sort: Installs, descending", "Installs"],
        ["Sort: Default", "Default"],
        ["Sort: Name · A–Z", "Name"],
      ] as const) {
        const output = general(english);
        expect(output, english).not.toBeNull();
        expect(output, english).toContain(exact(column) ?? column);
        expect(output, english).not.toMatch(/ascending|descending/);
      }
    });

    it("names a column alike in both directions of its sort", () => {
      for (const column of ["Plugin name", "Automation name", "Name"]) {
        const shown = exact(column) ?? column;
        for (const direction of ["ascending", "descending"]) {
          const english = `Sort: ${column}, ${direction}`;
          expect(general(english), english).toContain(shown);
        }
      }
    });

    it("tells a provider's update around its name as written", () => {
      for (const name of ["Acme CLI", "Settings"]) {
        const output = general(`${name} update available`);
        expect(output, name).not.toBeNull();
        expect(output, name).toContain(name);
      }
    });

    it("counts a plugin's installs", () => {
      for (const count of ["1 install", "41 installs", "1,204 installs"]) {
        expect(general(count), count).not.toBeNull();
        expect(general(count), count).not.toBe(count);
      }
    });
  });
});
