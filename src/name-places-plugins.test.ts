// @vitest-environment jsdom
/**
 * The name hints #187 left English (#195), in bb 0.52's markup as a
 * throwaway bb renders it: a machine's checkout on a project's settings
 * page, a plugin's page header (its switch and its settings), the plugin
 * catalog's cards and an author's other plugins, the handle that reorders
 * a project, the Account Pooler's rows, the MCP gateway's rows, a skill's
 * page, the automations' rows and page, and a machine group's touch sheet.
 * In every language of the registry the hint is translated around the name
 * its place shows, the name kept byte for byte, and the same words anywhere
 * else stay as they were: another name, another page, no place.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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

/**
 * A project's settings page (bb 0.52 ProjectDetailSettingsView): a
 * machine's row, its name a link to its settings, and nested in it the row
 * of its checkout (the folder's name, the branch, the path, the menu
 * "<machine> checkout actions") and of an extra folder ("<path> actions").
 */
const checkoutRows = (
  machine: string,
  folder = "/srv/demo/Settings",
  hint = `${machine} checkout actions`,
  extra = "/srv/QA section",
) =>
  `<div role="list" aria-label="Machines"><div role="listitem"><div class="grid">` +
  `<div class="flex"><svg data-icon="machine:desktop:linux" data-icon-root="" aria-hidden="true"></svg></div>` +
  `<div class="min-w-0 break-words"><span class="font-medium"><a id="machine-link" href="/settings/machines/host_1">${escape(machine)}</a></span></div></div>` +
  `<div role="list"><div role="listitem"><div class="grid"><div class="flex"><svg aria-hidden="true"></svg></div>` +
  `<div class="min-w-0 break-words"><span id="checkout-name" class="text-foreground font-normal">${escape(folder.split("/").pop()!)}</span> ` +
  `<span class="inline-flex"><span>main</span></span></div>` +
  `<div class="min-w-0 col-start-2"><div><span class="block truncate font-mono">${escape(folder)}</span></div></div>` +
  `<div data-settings-control=""><button type="button" id="checkout-menu" aria-label="${escape(hint)}" aria-haspopup="menu"></button></div></div></div>` +
  `<div role="listitem"><div class="grid"><div class="flex"><svg aria-hidden="true"></svg></div>` +
  `<div class="min-w-0 break-words"><span id="folder-name" class="text-foreground font-normal">${escape(extra.split("/").pop()!)}</span></div>` +
  `<div class="min-w-0 col-start-2"><div><span class="block truncate font-mono">${escape(extra)}</span></div></div>` +
  `<div data-settings-control=""><button type="button" id="folder-menu" aria-label="${escape(extra)} actions" aria-haspopup="menu"></button></div>` +
  `</div></div></div></div></div>`;

/** A plugin page's header (bb 0.52 ToolsView): heading and tag; its settings, its switch and its menu. */
const pluginHeader = (heading: string, tag: string | null, label: string, enabled = true) =>
  `<div class="mx-auto w-full"><div class="flex min-w-0 items-start justify-between gap-4">` +
  `<div class="grid min-w-0 flex-1"><span class="flex justify-center"><span aria-hidden="true"><svg></svg></span></span>` +
  `<div class="flex min-w-0 flex-1 flex-wrap"><h1 id="plugin-heading" class="min-w-0 truncate">${escape(heading)}</h1>` +
  (tag === null ? "" : `<span class="min-w-0 truncate"><span class="inline-flex"><span class="truncate">${escape(tag)}</span></span></span>`) +
  `</div><div class="min-w-0 text-xs"><span>Acme Labs</span></div></div>` +
  `<div class="flex shrink-0 items-center gap-2 pt-0.5"><button type="button" id="plugin-settings" aria-label="${escape(label)} settings"></button>` +
  `<button type="button" id="plugin-switch" role="switch" aria-label="${enabled ? "Disable" : "Enable"} ${escape(label)}"></button>` +
  `<button type="button" id="plugin-menu" aria-label="${escape(label)} actions"></button></div></div>` +
  `<p>Notes for your threads, kept next to each project.</p></div>`;

const DESCRIPTION = "Notes for your threads, kept next to each project.";

/**
 * A plugin's card in the catalog (bb 0.52 ToolsView): the empty button over
 * it, the icon and the name (a tag after it), the description, the footer
 * with the author, the install state and, for an installed plugin, its
 * switch.
 */
const catalogCard = (name: string, tag: string | null, label: string, id = "card", results: string | null = "plugins-browse-results") =>
  (results === null ? "" : `<div id="${results}" data-resource-collection-scroll=""><div>`) +
  `<div id="${id}"><button type="button" id="${id}-open" aria-label="Open ${escape(label)} details"></button>` +
  `<span><span><span><span aria-hidden="true" data-catalog-entry-icon-glyph=""><svg></svg></span></span></span>` +
  `<span><span><span><span id="${id}-name">${escape(name)}</span>` +
  (tag === null ? "" : `<span><span>${escape(tag)}</span></span>`) +
  `</span></span></span></span><span><span>${DESCRIPTION}</span></span>` +
  `<div><div><span><span><span role="img" aria-label="Acme Labs's GitHub avatar"><img alt=""></span>` +
  `<span><a href="/plugins?author=acme">Acme Labs</a></span></span></span><span><span>` +
  `<button type="button" aria-disabled="true" aria-label="${escape(label)} installed — Built in"><span aria-hidden="true">Built in</span></button>` +
  `<button id="${id}-switch" aria-label="Disable ${escape(label)}" type="button" role="switch" aria-checked="true"></button>` +
  `</span></span></div></div></div>` +
  (results === null ? "" : "</div></div>");

/**
 * A row of an author's other plugins on a plugin's page (bb's resource list
 * in the section "More from this author"): its button with the name and a
 * tag. `section` null: the same row in a plugin's own list.
 */
const pluginRow = (name: string, tag: string | null, label: string, section: string | null = "More from this author") =>
  (section === null
    ? "<div>"
    : `<section class="space-y-3" data-resource-detail-section="definition"><div><h2>${escape(section)}</h2></div><div>`) +
  `<div data-resource-row="true"><span><span><svg></svg></span></span><span>` +
  `<button type="button" id="row-open" aria-label="Open ${escape(label)} details"><span><span id="row-name">${escape(name)}</span>` +
  (tag === null ? "" : `<span><span><span>${escape(tag)}</span></span></span>`) +
  `</span></button><span>${DESCRIPTION}</span></span><span><span><svg></svg></span></span></div>` +
  (section === null ? "</div>" : "</div></section>");

/** Settings → Projects: the handle that reorders a project, then the project's row (bb 0.52). */
const sortableProject = (name: string, id = "proj_1", handle = `Reorder ${name}`) =>
  `<div><button type="button" id="${id}-reorder" aria-label="${escape(handle)}" role="button" tabindex="0" aria-disabled="false"` +
  ` aria-roledescription="sortable" aria-describedby="DndDescribedBy-0"><svg></svg></button>` +
  `<div data-project-row="true"><a id="${id}-open" aria-label="Open ${escape(name)} settings" href="/settings/projects/${id}">` +
  `<div><div><svg aria-hidden="true"></svg><span id="${id}-name" class="truncate">${escape(name)}</span></div>` +
  `<div><div>No git remote</div></div></div></a>` +
  `<div><button type="button" id="${id}-menu" aria-label="${escape(name)} actions"></button></div></div></div>`;

/** The Account Pooler's row of an account (bb 0.52 account-pool): its handle, its button with the label, its menu, its details. */
const accountRow = (label: string, hints = label) =>
  `<div data-bb-plugin-root="" data-bb-plugin="account-pool"><div><div style="transform: none;">` +
  `<button type="button" id="acc-reorder" aria-label="Reorder ${escape(hints)}" role="button" aria-roledescription="sortable"><svg></svg></button>` +
  `<div><button type="button" id="acc-open" aria-label="Open ${escape(hints)}"><div><div><span id="acc-label">${escape(label)}</span>` +
  `<span>settings@example.com</span><span>Max</span><span>Active</span></div><div><span><span></span>Ready</span></div></div>` +
  `<div><div><div>5H</div><div>—</div></div></div></button>` +
  `<button aria-label="${escape(hints)} actions" type="button" id="acc-menu" aria-haspopup="menu"><svg></svg></button>` +
  `<button type="button" id="acc-details" aria-label="Open ${escape(hints)} details"><svg></svg></button></div></div></div></div>`;

/** The MCP gateway's row of a connection (bb 0.52 mcp-gateway): one button with the initial, the name, the address and the state. */
const connectionRow = (name: string, hint = `Open ${name}`) =>
  `<div data-bb-plugin-root="" data-bb-plugin="bb--mcp-gateway"><ul aria-label="Connections"><li>` +
  `<button type="button" id="conn-open" aria-label="${escape(hint)}" aria-describedby="mcp-row-status-conn_1 mcp-row-where-conn_1">` +
  `<span><span aria-hidden="true">${escape(name.slice(0, 1))}</span></span><span><span id="conn-name">${escape(name)}</span>` +
  `<span>mcp.example.com/mcp</span></span><span><span id="mcp-row-status-conn_1"><span aria-hidden="true"></span>Connected</span>` +
  `<span id="mcp-row-where-conn_1">All projects</span></span><svg></svg></button></li></ul></div>`;

/** The header of a resource's page in a plugin (bb 0.52's skills and automations): icon, heading, meta; the controls. */
const resourceHeader = (plugin: string, name: string, controls: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}"><div class="flex min-w-0 items-start justify-between gap-4">` +
  `<div class="flex min-w-0 flex-1 items-start gap-x-2"><span><svg></svg></span><div class="min-w-0 flex-1 space-y-2">` +
  `<div class="flex"><h1 id="page-heading" class="min-w-0 truncate">${escape(name)}</h1></div>` +
  `<div class="text-xs"><button type="button" aria-label="Copy skill path: /home/me/.claude/skills/x"><span>~/.claude/skills/x</span></button></div>` +
  `</div></div><div class="flex shrink-0 items-center gap-2 pt-0.5">${controls}</div></div></div>`;

const resourceMenu = (label: string) =>
  `<button type="button" id="page-menu" aria-label="${escape(label)} actions" aria-haspopup="menu" aria-expanded="false"></button>`;

/** The automations' list (bb 0.52 automations): a row, its button with the name, its switch and its menu. */
const automationRow = (name: string, enabled = true, hint = name, reason: string | null = null) =>
  `<div data-bb-plugin-root="" data-bb-plugin="automations"><div data-resource-row="true"><span><svg></svg></span>` +
  `<span><button type="button"><span><span id="auto-name">${escape(name)}</span></span></button>` +
  `<span><span><span role="img" aria-label="Project"></span><span title="QA section">QA section</span></span></span></span>` +
  `<span><span data-row-action="true">` +
  // A switch bb turned off with a reason sits in a focusable span that carries the reason (bb 0.52 LifecycleSwitch).
  (reason === null ? "" : `<span tabindex="0" id="auto-reason" aria-label="${enabled ? "Disable" : "Enable"} ${escape(hint)}. ${escape(reason)}">`) +
  `<button aria-label="${enabled ? "Disable" : "Enable"} ${escape(hint)}" type="button" id="auto-switch"` +
  ` role="switch" aria-checked="${enabled}"${reason === null ? "" : " disabled"}></button>${reason === null ? "" : "</span>"}</span>` +
  `<span data-row-action="true"><button type="button" id="auto-menu" aria-label="${escape(hint)} actions" aria-haspopup="menu"></button></span>` +
  `<span><svg></svg></span></span></div></div>`;

/**
 * The sidebar organized by machine with a machine's group (bb 0.52's
 * thread list), its menu button open, and the sheet it opens on a touch
 * screen: a drawer titled "<machine> actions" whose items name nothing.
 */
const machineSheet = (machine: string, open = true, title = `${machine} actions`) =>
  `<div data-sidebar="sidebar"><div data-sidebar-visibility-group="machine:host_1"><div data-sidebar-sticky-group="" data-sidebar-rename-row="">` +
  `<div role="button" data-sidebar="group-label"><span><span title="${escape(machine)}">${escape(machine)}</span>` +
  `<button type="button" aria-label="Collapse ${escape(machine)} section"></button></span><span data-sidebar-trailing-controls="">` +
  `<span data-sidebar-row-controls=""><button type="button" aria-label="New thread in ${escape(machine)}"></button>` +
  `<button type="button" id="group-menu" aria-label="${escape(machine)} actions" aria-expanded="${open}" aria-haspopup="menu"` +
  ` data-state="${open ? "open" : "closed"}"></button></span></span></div></div></div></div>` +
  `<div data-bb-portaled-overlay="" data-bb-plugin="thread-list" aria-labelledby="_r_1m_" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<h2 id="_r_1m_">${escape(title)}</h2><div><button type="button" role="menuitem">New section</button><hr>` +
  `<button type="button" role="menuitem">Organize</button><button type="button" role="menuitem">Rename</button></div></div>`;

/** Names a person may give: one reads like a key in every language, one like a section, one with odd spaces. */
const NAMES = ["studio-mac", "Settings", "QA section", "East  coast", "$& and $1"];

describe.each(REGISTRY)("the name hints #187 left English in %s (#195)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);
  const general = (english: string) => translateValue(dictionary, english, templates);
  const hint = (id: string) => document.getElementById(id)!.getAttribute("aria-label");

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    // bb renders a sheet's title as `{name} actions`: the name and its words in texts of their own.
    for (const title of document.querySelectorAll("[data-persistent-drawer-content] > h2")) {
      const text = title.firstChild as Text;
      if (text.data.endsWith(" actions")) text.splitText(text.data.length - " actions".length);
    }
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

  /** The hint was translated by its place's entry, around `name` kept whole. */
  function expectPlaced(id: string, place: Parameters<typeof hints.translate>[0], english: string, name: string, shown = name) {
    const output = hint(id);
    expect(output, english).toBe(hints.translate(place, english, name, shown));
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    expect(output, english).toContain(shown);
  }

  /** The hint went the usual way: what any label with its words gets, or English. */
  const expectUsual = (id: string, english: string) => expect(hint(id), english).toBe(general(english) ?? english);

  describe("a machine's checkout on a project's settings page", () => {
    it.each(NAMES)("translates the menu around the machine's name %j", (name) => {
      window.history.replaceState(null, "", "/settings/projects/proj_1");
      start(checkoutRows(name));
      expectPlaced("checkout-menu", "checkout", `${name} checkout actions`, name);
      expect(document.getElementById("machine-link")!.textContent).toBe(name);
      // The folder's row keeps its folder hint.
      expectPlaced("folder-menu", "folder", "/srv/QA section actions", "/srv/QA section");
    });

    it("keeps the folder's name above its path as written", () => {
      window.history.replaceState(null, "", "/settings/projects/proj_1");
      start(checkoutRows("studio"));
      expect(document.getElementById("checkout-name")!.textContent).toBe("Settings");
      expect(document.getElementById("folder-name")!.textContent).toBe("QA section");
      expect(document.getElementById("checkout-name")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
    });

    it("reads a checkout's row by its machine and a folder's by its path, also where one hint fits both", () => {
      window.history.replaceState(null, "", "/settings/projects/proj_1");
      // The machine "/srv/Studio": its checkout in "/srv/Studio checkout", an extra folder there too.
      start(checkoutRows("/srv/Studio", "/srv/Studio checkout", undefined, "/srv/Studio checkout"));
      expectPlaced("checkout-menu", "checkout", "/srv/Studio checkout actions", "/srv/Studio");
      expectPlaced("folder-menu", "folder", "/srv/Studio checkout actions", "/srv/Studio checkout");
      expect(hint("checkout-menu")).not.toBe(hint("folder-menu"));
    });

    it("leaves the menu English where it names another machine, and on another page", () => {
      window.history.replaceState(null, "", "/settings/projects/proj_1");
      start(checkoutRows("studio", "/srv/demo/Settings", "Settings checkout actions"));
      expectUsual("checkout-menu", "Settings checkout actions");
      expect(hint("checkout-menu")).not.toBe(hints.translate("checkout", "Settings checkout actions", "Settings"));
      window.history.replaceState(null, "", "/settings/machines/host_1");
      restart(checkoutRows("Settings"));
      expect(hint("checkout-menu")).not.toBe(hints.translate("checkout", "Settings checkout actions", "Settings"));
      expectUsual("checkout-menu", "Settings checkout actions");
    });
  });

  describe("a plugin's page header", () => {
    it.each(["Acme Notes", "Settings", "QA section"])("translates the switch and the settings around %j", (name) => {
      window.history.replaceState(null, "", "/plugins/acme-notes");
      const pluginNames = compilePluginNames([{ name, ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);
      start(pluginHeader(name, null, name), { pluginNames });
      expect(document.getElementById("plugin-heading")!.textContent).toBe(name);
      expectPlaced("plugin-switch", "plugin", `Disable ${name}`, name);
      expectPlaced("plugin-settings", "plugin", `${name} settings`, name);
      restart(pluginHeader(name, null, name, false), { pluginNames });
      expectPlaced("plugin-switch", "plugin", `Enable ${name}`, name);
    });

    it("writes a built-in plugin's name as its heading shows it, its tag too", () => {
      window.history.replaceState(null, "", "/plugins/automations");
      start(pluginHeader("Automations", null, "Automations"));
      const heading = document.getElementById("plugin-heading")!.textContent!;
      expectPlaced("plugin-switch", "plugin", "Disable Automations", "Automations", heading);
      window.history.replaceState(null, "", "/plugins/account-pool");
      restart(pluginHeader("Account Pooler", "Experimental", "Account Pooler [Experimental]"));
      const name = "Account Pooler [Experimental]";
      expectPlaced("plugin-settings", "plugin", `${name} settings`, name, exact(name) ?? name);
    });

    it("leaves the switch as it was off a plugin's page", () => {
      window.history.replaceState(null, "", "/settings/general");
      start(pluginHeader("Settings", null, "Settings"));
      expectUsual("plugin-switch", "Disable Settings");
      expectUsual("plugin-settings", "Settings settings");
    });
  });

  describe("the plugin catalog", () => {
    it.each(["Acme Notes", "Settings", "QA section"])("translates a card's button and switch around %j", (name) => {
      window.history.replaceState(null, "", "/plugins");
      const pluginNames = compilePluginNames([{ name, ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);
      start(catalogCard(name, null, name), { pluginNames });
      expect(document.getElementById("card-name")!.textContent).toBe(name);
      expectPlaced("card-open", "plugin", `Open ${name} details`, name);
      expectPlaced("card-switch", "plugin", `Disable ${name}`, name);
    });

    it("writes a built-in plugin's name and tag on its card as the card shows it", () => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard("Account Pooler", "Experimental", "Account Pooler [Experimental]"));
      const name = "Account Pooler [Experimental]";
      expectPlaced("card-open", "plugin", `Open ${name} details`, name, exact(name) ?? name);
      expectPlaced("card-switch", "plugin", `Disable ${name}`, name, exact(name) ?? name);
    });

    it.each(["Acme Notes", "Settings"])("translates the row of an author's plugin %j", (name) => {
      window.history.replaceState(null, "", "/plugins/agent-annotations");
      const pluginNames = compilePluginNames([{ name, ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);
      start(pluginRow(name, null, name), { pluginNames });
      expect(document.getElementById("row-name")!.textContent).toBe(name);
      expectPlaced("row-open", "plugin", `Open ${name} details`, name);
      // The same section in the pane of an installed plugin.
      window.history.replaceState(null, "", "/settings/plugins/agent-annotations");
      restart(pluginRow(name, null, name), { pluginNames });
      expectPlaced("row-open", "plugin", `Open ${name} details`, name);
      restart(pluginRow("Acme Notes", "Experimental", "Acme Notes [Experimental]"), { pluginNames });
      expectPlaced("row-open", "plugin", "Open Acme Notes [Experimental] details", "Acme Notes [Experimental]");
    });

    it("leaves the same rows as they were in a plugin's own list and under another heading", () => {
      const pluginNames = compilePluginNames([{ name: "Studio", ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);
      for (const path of ["/plugins/third-party-records/records", "/plugins/third-party-records", "/settings/plugins/third-party-records"]) {
        window.history.replaceState(null, "", path);
        restart(pluginRow("Studio", null, "Studio", null), { pluginNames });
        expectUsual("row-open", "Open Studio details");
        restart(pluginRow("Studio", null, "Studio", "Records"), { pluginNames });
        expectUsual("row-open", "Open Studio details");
      }
    });

    it("translates a card beside a plugin's details and among an author's plugins", () => {
      for (const [path, results] of [
        ["/plugins/i18n", "plugins-browse-results"],
        ["/plugins", "plugins-installed-results"],
        ["/plugins", "plugin-author-results"],
      ] as const) {
        window.history.replaceState(null, "", path);
        restart(catalogCard("Acme Notes", null, "Acme Notes", "card", results));
        expectPlaced("card-open", "plugin", "Open Acme Notes details", "Acme Notes");
        expectPlaced("card-switch", "plugin", "Disable Acme Notes", "Acme Notes");
      }
    });

    it("leaves the same markup as it was outside bb's lists of cards", () => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard("Acme Notes", null, "Acme Notes", "card", null));
      expectUsual("card-open", "Open Acme Notes details");
      expectUsual("card-switch", "Disable Acme Notes");
    });

    it("leaves a card's hints as they were when they name another plugin, and the same words outside a card", () => {
      window.history.replaceState(null, "", "/plugins");
      start(catalogCard("Acme Notes", null, "Settings"));
      expectUsual("card-open", "Open Settings details");
      expectUsual("card-switch", "Disable Settings");
      restart(`<div><button type="button" id="lone" aria-label="Open Settings details">More</button><span>Settings</span></div>`);
      expectUsual("lone", "Open Settings details");
    });
  });

  describe("the handle that reorders a project in Settings → Projects", () => {
    it.each(NAMES)("translates it around the project's name %j", (name) => {
      start(sortableProject(name));
      expectPlaced("proj_1-reorder", "project", `Reorder ${name}`, name);
      expectPlaced("proj_1-menu", "project", `${name} actions`, name);
      expect(document.getElementById("proj_1-name")!.textContent).toBe(name);
    });

    it("gives Personal's handle bb's name as its row shows it, and leaves a handle before another project's and without a row", () => {
      // Personal is bb's own project: its handle is a sortable row's (#208).
      start(sortableProject("Personal", "proj_personal"));
      const shown = document.getElementById("proj_personal-name")!.textContent!;
      expectPlaced("proj_personal-reorder", "sortable", "Reorder Personal", "Personal", shown);
      restart(sortableProject("Acme", "proj_1", "Reorder Settings"));
      expectUsual("proj_1-reorder", "Reorder Settings");
      restart(
        `<div><button type="button" id="lone" aria-label="Reorder Settings" aria-roledescription="sortable"></button><div>Settings</div></div>`,
      );
      expectUsual("lone", "Reorder Settings");
    });

    it("follows a renamed project: the handle reads the name its row shows now", async () => {
      const instance = start(sortableProject("studio"));
      document.getElementById("proj_1-reorder")!.setAttribute("aria-label", "Reorder lab");
      await Promise.resolve();
      instance.flush();
      expectUsual("proj_1-reorder", "Reorder lab");
      (document.getElementById("proj_1-name")!.firstChild as Text).data = "lab";
      await Promise.resolve();
      instance.flush();
      expectPlaced("proj_1-reorder", "project", "Reorder lab", "lab");
    });
  });

  describe("an account's row in the Account Pooler", () => {
    it.each(NAMES)("translates its hints around the label %j", (label) => {
      start(accountRow(label));
      expectPlaced("acc-reorder", "account", `Reorder ${label}`, label);
      expectPlaced("acc-open", "account", `Open ${label}`, label);
      expectPlaced("acc-menu", "account", `${label} actions`, label);
      expectPlaced("acc-details", "account", `Open ${label} details`, label);
      expect(document.getElementById("acc-label")!.textContent).toBe(label);
    });

    it("keeps the label as written and translates the row's own words", () => {
      start(accountRow("Settings"));
      expect(document.getElementById("acc-label")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
      expect(document.getElementById("acc-label")!.textContent).toBe("Settings");
      const ready = [...document.querySelectorAll("#acc-open span")].find((span) => span.textContent!.endsWith(exact("Ready") ?? "Ready"));
      expect(ready, "Ready").toBeDefined();
    });

    it("leaves its hints English where they name another account", () => {
      start(accountRow("QA section", "Settings"));
      for (const id of ["acc-reorder", "acc-open", "acc-menu", "acc-details"]) {
        expect(hint(id)).toBe(document.getElementById(id)!.getAttribute("aria-label"));
      }
      expect(hint("acc-open")).toBe("Open Settings");
      expect(hint("acc-menu")).toBe("Settings actions");
    });

    it("leaves the same hints as they were outside the Account Pooler", () => {
      start(accountRow("Settings").replace('data-bb-plugin="account-pool"', 'data-bb-plugin="acme"'));
      expectUsual("acc-open", "Open Settings");
      expectUsual("acc-menu", "Settings actions");
      expect(document.getElementById("acc-label")!.matches(USER_CONTENT_SELECTOR)).toBe(false);
    });
  });

  describe("an MCP connection's row", () => {
    it.each(NAMES)("translates its button around the name %j", (name) => {
      start(connectionRow(name));
      expectPlaced("conn-open", "connection", `Open ${name}`, name);
      expect(document.getElementById("conn-name")!.textContent).toBe(name);
      expect(document.getElementById("conn-name")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
    });

    it("leaves its button English where it names another connection, and as it was elsewhere", () => {
      start(connectionRow("QA section", "Open Settings"));
      expect(hint("conn-open")).toBe("Open Settings");
      restart(connectionRow("Settings").replace('data-bb-plugin="bb--mcp-gateway"', 'data-bb-plugin="acme"'));
      expectUsual("conn-open", "Open Settings");
      expect(document.getElementById("conn-name")!.matches(USER_CONTENT_SELECTOR)).toBe(false);
    });
  });

  describe("a skill's page", () => {
    it.each(NAMES)("translates the menu in its header around the name %j", (name) => {
      // Its own address, and a thread's while bb shows the page in a panel beside it.
      for (const path of ["/plugins/bb--skills/library/skill/skill_1", "/plugins/bb--skills/library/registry/acme/tools/docs", "/threads/thr_1"]) {
        window.history.replaceState(null, "", path);
        restart(resourceHeader("bb--skills", name, resourceMenu(name)));
        expectPlaced("page-menu", "skill", `${name} actions`, name);
        expect(document.getElementById("page-heading")!.textContent).toBe(name);
        expect(document.getElementById("page-heading")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
      }
    });

    it("leaves the menu English where it names another skill, and as it was outside the plugin", () => {
      window.history.replaceState(null, "", "/plugins/bb--skills/library/skill/skill_1");
      start(resourceHeader("bb--skills", "QA section", resourceMenu("Settings")));
      expect(hint("page-menu")).toBe("Settings actions");
      restart(resourceHeader("acme", "Settings", resourceMenu("Settings")));
      expectUsual("page-menu", "Settings actions");
      expect(document.getElementById("page-heading")!.matches(USER_CONTENT_SELECTOR)).toBe(false);
      expect(document.getElementById("page-heading")!.textContent).toBe(exact("Settings") ?? "Settings");
    });
  });

  describe("the automations", () => {
    it.each(NAMES)("translates a row's switch and menu around the name %j", (name) => {
      window.history.replaceState(null, "", "/plugins/automations/automations");
      start(automationRow(name));
      expectPlaced("auto-switch", "automation", `Disable ${name}`, name);
      expectPlaced("auto-menu", "automation", `${name} actions`, name);
      expect(document.getElementById("auto-name")!.textContent).toBe(name);
      expect(document.getElementById("auto-name")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
      restart(automationRow(name, false));
      expectPlaced("auto-switch", "automation", `Enable ${name}`, name);
    });

    it.each(NAMES)("translates the switch bb turned off with a reason around the name %j", (name) => {
      window.history.replaceState(null, "", "/plugins/automations/automations");
      start(automationRow(name, true, name, "This one-time automation already ran"));
      expectPlaced("auto-switch", "automation", `Disable ${name}`, name);
      expectPlaced("auto-menu", "automation", `${name} actions`, name);
    });

    it.each(NAMES)("translates the wrapper around that switch around the name %j and bb's reason (#208)", (name) => {
      window.history.replaceState(null, "", "/plugins/automations/automations");
      const reasonOf = (value: string) => general(value) ?? value;
      for (const reason of ["Already ran. Edit to reschedule.", "Missed its run time. Edit to reschedule."]) {
        for (const enabled of [true, false]) {
          restart(automationRow(name, enabled, name, reason));
          const english = `${enabled ? "Disable" : "Enable"} ${name}. ${reason}`;
          const output = hint("auto-reason");
          expect(output, english).toBe(hints.translate("automation", english, name, name, reasonOf));
          expect(output, english).toContain(name);
          expect(output, english).toContain(exact(reason));
          expect(output, english).not.toContain("reschedule");
          expectPlaced("auto-switch", "automation", `${enabled ? "Disable" : "Enable"} ${name}`, name);
        }
      }
      // A wrapper that names another automation keeps its hint.
      restart(automationRow("QA section", true, "Settings", "Already ran. Edit to reschedule."));
      expect(hint("auto-reason")).toBe("Disable Settings. Already ran. Edit to reschedule.");
      // A name with a dot of its own that the row does not show yet is no
      // name and a reason: only the wrapper holds a reason, the one after
      // its switch's hint.
      restart(automationRow("QA", true, "QA. Settings"));
      expect(hint("auto-switch")).toBe("Disable QA. Settings");
      restart(automationRow("QA", true, "QA. Settings", "Already ran. Edit to reschedule."));
      expect(hint("auto-reason")).toBe("Disable QA. Settings. Already ran. Edit to reschedule.");
    });

    it.each(NAMES)("translates the menu in an automation's header around the name %j, not the switch", (name) => {
      for (const path of [
        "/plugins/automations/automations/proj_1/auto_1",
        "/plugins/automations/automations/proj_1/auto_1/edit",
        "/threads/thr_1",
      ]) {
      window.history.replaceState(null, "", path);
      restart(
        resourceHeader(
          "automations",
          name,
          `<button aria-label="Pause automation" id="page-switch" type="button" role="switch" aria-checked="true"></button>` +
            resourceMenu(name),
        ),
      );
      expectPlaced("page-menu", "automation", `${name} actions`, name);
      expectUsual("page-switch", "Pause automation");
      expect(document.getElementById("page-heading")!.textContent).toBe(name);
      expect(document.getElementById("page-heading")!.matches(USER_CONTENT_SELECTOR)).toBe(true);
      }
    });

    it("leaves a row's hints English where they name another automation, and as they were elsewhere", () => {
      window.history.replaceState(null, "", "/plugins/automations/automations");
      start(automationRow("QA section", true, "Settings"));
      expect(hint("auto-switch")).toBe("Disable Settings");
      expect(hint("auto-menu")).toBe("Settings actions");
      restart(automationRow("Settings").replace('data-bb-plugin="automations"', 'data-bb-plugin="acme"'));
      expectUsual("auto-switch", "Disable Settings");
      expectUsual("auto-menu", "Settings actions");
      expect(document.getElementById("auto-name")!.matches(USER_CONTENT_SELECTOR)).toBe(false);
    });
  });

  describe("a machine group's touch sheet", () => {
    it.each(NAMES)("translates its title like the group's menu, around the machine's name %j", (name) => {
      start(machineSheet(name));
      const expected = hints.translate("group", `${name} actions`, name);
      expect(expected).not.toBeNull();
      expect(document.getElementById("_r_1m_")!.textContent).toBe(expected);
      expect(hint("group-menu")).toBe(expected);
    });

    it("leaves the title as bb's own words go while no machine's menu is open, or the open one names another", () => {
      start(machineSheet("Settings", false));
      const own = exact("Settings actions") ?? "Settings actions";
      expect(document.getElementById("_r_1m_")!.textContent).toBe(own);
      restart(machineSheet("QA section", true, "Settings actions"));
      expect(document.getElementById("_r_1m_")!.textContent).toBe(own);
    });
  });
  describe("a name and its hint changed in either order", () => {
    async function settle(instance: Translator) {
      await Promise.resolve();
      instance.flush();
    }
    const rename = (id: string, name: string) => ((document.getElementById(id)!.firstChild as Text).data = name);

    it("follows an account renamed after its hints, and before them", async () => {
      const instance = start(accountRow("studio"));
      for (const id of ["acc-open", "acc-menu"]) {
        const element = document.getElementById(id)!;
        element.setAttribute("aria-label", id === "acc-open" ? "Open lab" : "lab actions");
      }
      await settle(instance);
      expect(hint("acc-open")).toBe("Open lab");
      rename("acc-label", "lab");
      await settle(instance);
      expectPlaced("acc-open", "account", "Open lab", "lab");
      expectPlaced("acc-menu", "account", "lab actions", "lab");
      rename("acc-label", "Settings");
      await settle(instance);
      expect(hint("acc-open")).toBe("Open lab");
      document.getElementById("acc-open")!.setAttribute("aria-label", "Open Settings");
      await settle(instance);
      expectPlaced("acc-open", "account", "Open Settings", "Settings");
    });

    it("follows an MCP connection and an automation renamed after their hints", async () => {
      let instance = start(connectionRow("studio"));
      document.getElementById("conn-open")!.setAttribute("aria-label", "Open lab");
      await settle(instance);
      expect(hint("conn-open")).toBe("Open lab");
      rename("conn-name", "lab");
      await settle(instance);
      expectPlaced("conn-open", "connection", "Open lab", "lab");
      window.history.replaceState(null, "", "/plugins/automations/automations");
      instance = restart(automationRow("studio"));
      document.getElementById("auto-menu")!.setAttribute("aria-label", "lab actions");
      await settle(instance);
      expect(hint("auto-menu")).toBe("lab actions");
      rename("auto-name", "lab");
      await settle(instance);
      expectPlaced("auto-menu", "automation", "lab actions", "lab");
    });

    it("follows a skill renamed on its page after the menu", async () => {
      window.history.replaceState(null, "", "/plugins/bb--skills/library/skill/skill_1");
      const instance = start(resourceHeader("bb--skills", "studio", resourceMenu("studio")));
      document.getElementById("page-menu")!.setAttribute("aria-label", "lab actions");
      await settle(instance);
      expect(hint("page-menu")).toBe("lab actions");
      rename("page-heading", "lab");
      await settle(instance);
      expectPlaced("page-menu", "skill", "lab actions", "lab");
    });

    it("follows a plugin's card renamed before its hints, and after them", async () => {
      window.history.replaceState(null, "", "/plugins");
      let instance = start(catalogCard("Studio", null, "Studio"));
      expectPlaced("card-open", "plugin", "Open Studio details", "Studio");
      rename("card-name", "Lab");
      await settle(instance);
      expectUsual("card-open", "Open Studio details");
      expectUsual("card-switch", "Disable Studio");
      document.getElementById("card-open")!.setAttribute("aria-label", "Open Lab details");
      document.getElementById("card-switch")!.setAttribute("aria-label", "Disable Lab");
      await settle(instance);
      expectPlaced("card-open", "plugin", "Open Lab details", "Lab");
      expectPlaced("card-switch", "plugin", "Disable Lab", "Lab");
      instance = restart(catalogCard("Studio", null, "Studio"));
      document.getElementById("card-open")!.setAttribute("aria-label", "Open Lab details");
      await settle(instance);
      expectUsual("card-open", "Open Lab details");
      rename("card-name", "Lab");
      await settle(instance);
      expectPlaced("card-open", "plugin", "Open Lab details", "Lab");
    });

    it("reads an author's row again when its section's heading or its description changes", async () => {
      window.history.replaceState(null, "", "/plugins/agent-annotations");
      const pluginNames = compilePluginNames([{ name: "Settings", ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);
      let instance = start(pluginRow("Settings", null, "Settings"), { pluginNames });
      expectPlaced("row-open", "plugin", "Open Settings details", "Settings");
      (document.querySelector("section h2")!.firstChild as Text).data = "Records";
      await settle(instance);
      expectUsual("row-open", "Open Settings details");
      // A third-party plugin named like a label, told apart by its description once bb shows it.
      instance = restart(pluginRow("Settings", null, "Settings").replace(DESCRIPTION, "Loading"), { pluginNames });
      const description = document.querySelector("#row-open + span")!;
      (description.firstChild as Text).data = DESCRIPTION;
      await settle(instance);
      expect(document.getElementById("row-name")!.textContent).toBe("Settings");
      expectPlaced("row-open", "plugin", "Open Settings details", "Settings");
    });

    it("reads a card's name and hints again when its description tells a third-party plugin apart", async () => {
      window.history.replaceState(null, "", "/plugins");
      const pluginNames = compilePluginNames([{ name: "Settings", ids: ["acme-notes"], descriptions: [DESCRIPTION] }]);
      const instance = start(catalogCard("Settings", null, "Settings").replace(DESCRIPTION, "Loading"), { pluginNames });
      const description = document.querySelector("#card-name")!.closest("#card > span")!.nextElementSibling!.firstElementChild!;
      (description.firstChild as Text).data = DESCRIPTION;
      await settle(instance);
      expect(document.getElementById("card-name")!.textContent).toBe("Settings");
      expectPlaced("card-open", "plugin", "Open Settings details", "Settings");
    });

    it("titles a machine's touch sheet when bb puts its group's open menu button in after the sheet", async () => {
      const instance = start(machineSheet("Settings", false));
      const button = document.getElementById("group-menu")!;
      // bb renders the button anew, with its English hint.
      const open = button.cloneNode(true) as Element;
      open.setAttribute("aria-label", "Settings actions");
      open.setAttribute("aria-expanded", "true");
      button.replaceWith(open);
      await settle(instance);
      expect(document.getElementById("_r_1m_")!.textContent).toBe(hints.translate("group", "Settings actions", "Settings"));
    });

    it("titles a machine's touch sheet again when its group's name and menu change after the title", async () => {
      const instance = start(machineSheet("Settings"));
      const title = document.getElementById("_r_1m_")!;
      expect(title.textContent).toBe(hints.translate("group", "Settings actions", "Settings"));
      (title.firstChild as Text).data = "Lab";
      await settle(instance);
      expect(title.textContent).not.toBe(hints.translate("group", "Lab actions", "Lab"));
      const label = document.querySelector("[data-sidebar-visibility-group] span[title]")!;
      label.setAttribute("title", "Lab");
      (label.firstChild as Text).data = "Lab";
      document.getElementById("group-menu")!.setAttribute("aria-label", "Lab actions");
      await settle(instance);
      expect(title.textContent).toBe(hints.translate("group", "Lab actions", "Lab"));
    });

    it("titles a machine's touch sheet when bb adds the group with its menu open after the sheet", async () => {
      const markup = machineSheet("Settings");
      const sheetAt = markup.indexOf("<div data-bb-portaled-overlay");
      const instance = start(markup.slice(sheetAt));
      expect(document.getElementById("_r_1m_")!.textContent).toBe(exact("Settings actions") ?? "Settings actions");
      document.body.insertAdjacentHTML("afterbegin", markup.slice(0, sheetAt));
      await settle(instance);
      expect(document.getElementById("_r_1m_")!.textContent).toBe(hints.translate("group", "Settings actions", "Settings"));
    });

    it("titles a machine's touch sheet once its group's menu shows as open after it", async () => {
      const instance = start(machineSheet("Settings", false));
      const own = exact("Settings actions") ?? "Settings actions";
      expect(document.getElementById("_r_1m_")!.textContent).toBe(own);
      document.getElementById("group-menu")!.setAttribute("aria-expanded", "true");
      await settle(instance);
      expect(document.getElementById("_r_1m_")!.textContent).toBe(hints.translate("group", "Settings actions", "Settings"));
    });
  });
});
