// @vitest-environment jsdom
/**
 * Name hints outside the sidebar's rows (#187): a machine's and a project's
 * row in the settings and the header of their settings pages, a folder's
 * row on a project's page, the header of a plugin's page, and the tooltip
 * of a group's new-thread button. In every language of the registry the
 * hint is translated around the name its place shows, the name kept byte
 * for byte (a plugin's as its page shows it), and the same words anywhere
 * else stay English: another place, no name shown, another page.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compilePluginNames } from "./plugin-names.js";
import { translateValue } from "./translate.js";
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

const ICON = `<svg data-icon="machine:desktop:linux" data-icon-root="" aria-hidden="true"></svg>`;

/** Settings → Machines: a machine's row (bb 0.52), its MachineLabel, its menu. */
const machineRow = (name: string) =>
  `<div data-machine-row=""><a id="m-open" aria-label="Open ${escape(name)}" href="/settings/machines/host_1"><div>` +
  `<div class="flex"><span class="inline-flex">${ICON}<span id="m-name" class="truncate">${escape(name)}</span></span>` +
  `<span>This machine</span></div><div><span>Online</span></div></div></a>` +
  `<div><button type="button" id="m-menu" aria-label="${escape(name)} actions"></button></div></div>`;

/** Settings → Projects: a project's row (bb 0.52), its icon and name, its menu. */
const projectRow = (name: string, id = "proj_1") =>
  `<div data-project-row="true"><a id="${id}-open" aria-label="Open ${escape(name)} settings" href="/settings/projects/${id}">` +
  `<div><div><svg aria-hidden="true"></svg><span id="${id}-name" class="truncate">${escape(name)}</span></div>` +
  `<div><div>No git remote</div><div><span>1 machine</span><span>3 threads</span></div></div></div></a>` +
  `<div><button type="button" id="${id}-menu" aria-label="${escape(name)} actions"></button></div></div>`;

/** A settings page's header: Settings › Machines (or Projects) › name, and the page's menu. */
const pageHeader = (section: "machines" | "projects", name: string) =>
  `<header><div data-testid="app-page-header-content-row"><div><div><div><nav aria-label="Breadcrumb"><ol>` +
  `<li><a href="/settings">Settings</a></li>` +
  `<li><svg aria-hidden="true"></svg><a href="/settings/${section}">${section === "machines" ? "Machines" : "Projects"}</a></li>` +
  `<li><svg aria-hidden="true"></svg><span id="crumb" aria-current="page">${escape(name)}</span></li></ol></nav></div></div></div>` +
  `<div><div data-testid="page-header-actions"><button type="button" id="page-menu" aria-label="${escape(name)} actions">` +
  `</button></div></div></div></header>`;

/**
 * A project's settings page: a machine's checkout of the project and an
 * extra folder, each a row with its name, its path and its menu.
 */
const folderRows = (path: string, machine = "studio") =>
  `<div role="list" aria-label="Machines"><div role="listitem"><div role="list">` +
  `<div role="listitem"><div><div><svg aria-hidden="true"></svg></div><div><span>demo</span> <span><span>main</span></span></div>` +
  `<div><div><span class="block truncate font-mono">/srv/demo</span></div></div>` +
  `<div data-settings-control=""><button type="button" id="checkout-menu" aria-label="${escape(machine)} checkout actions"></button></div></div></div>` +
  `<div role="listitem"><div><div><svg aria-hidden="true"></svg></div><div><span>${escape(path.split("/").pop()!)}</span></div>` +
  `<div><div><span class="block truncate font-mono">${escape(path)}</span></div></div>` +
  `<div data-settings-control=""><button type="button" id="folder-menu" aria-label="${escape(path)} actions"></button></div></div></div>` +
  `</div></div></div>`;

/** The header of a plugin's page (bb 0.52's ToolsView): icon, heading, tag, author; then its controls. */
const pluginHeader = (heading: string, tag: string | null, label: string) =>
  `<div class="mx-auto w-full space-y-6 max-w-5xl"><div class="flex min-w-0 items-start justify-between gap-4">` +
  `<div class="grid min-w-0 flex-1"><span class="flex justify-center"><span aria-hidden="true"><svg></svg></span></span>` +
  `<div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1"><h1 id="plugin-heading" class="min-w-0 truncate">${escape(heading)}</h1>` +
  (tag === null ? "" : `<span class="min-w-0 truncate"><span class="inline-flex"><span class="truncate">${escape(tag)}</span></span></span>`) +
  `</div><div class="min-w-0 text-xs"><span>Acme Labs</span></div></div>` +
  `<div class="flex shrink-0 items-center gap-2 pt-0.5"><button type="button" role="switch" aria-label="Disable ${escape(label)}"></button>` +
  `<button type="button" id="plugin-menu" aria-label="${escape(label)} actions"></button></div></div>` +
  `<p>Notes for your threads, kept next to each project.</p></div>`;

/** A project's group header in the sidebar and the tooltip of its new-thread button, open. */
const groupWithTooltip = (name: string, tooltip = `New thread in ${name}`, describedBy = "radix-_r_1i_") =>
  `<div data-sidebar-project-id="proj_1"><div data-sidebar-sticky-group="" data-sidebar-rename-row="">` +
  `<div role="button" data-sidebar="group-label"><span><span title="${escape(name)}">${escape(name)}</span>` +
  `<button type="button" aria-label="Collapse ${escape(name)} section"></button></span>` +
  `<span data-sidebar-row-controls=""><button type="button" id="g-new" aria-label="New thread in ${escape(name)}"` +
  ` data-state="delayed-open" aria-describedby="${describedBy}"></button>` +
  `<button type="button" id="g-menu" aria-label="${escape(name)} actions"></button></span></div></div></div>` +
  `<div data-radix-popper-content-wrapper=""><div data-side="bottom" data-state="delayed-open" role="tooltip" id="radix-_r_1i_"` +
  ` data-bb-plugin="thread-list">${escape(tooltip)}</div></div>`;

/**
 * The sheet of a project group's actions on a touch screen (bb 0.52's
 * thread list, a drawer in a portal): its title and its menu's label are
 * "<name> actions", its first item links to the project's settings.
 */
const groupSheet = (name: string, id = "proj_1") =>
  `<div data-bb-portaled-overlay="" data-bb-plugin="thread-list" aria-hidden="false" aria-labelledby="_r_1v_" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<h2 id="_r_1v_">${escape(name)} actions</h2><div id="sheet-menu" aria-label="${escape(name)} actions">` +
  `<a href="/settings/projects/${id}" role="menuitem"><svg aria-hidden="true"></svg>Project settings</a>` +
  `<button type="button" role="menuitem"><svg aria-hidden="true"></svg>Rename</button><hr>` +
  `<button type="button" role="menuitem"><svg aria-hidden="true"></svg>Remove</button></div></div>`;

/** The name in a project group's header in the sidebar (translator.ts's `PROJECT_GROUP_NAME`). */
const PROJECT_GROUP_NAME_FOR_TEST =
  '[data-sidebar-project-id] > [data-sidebar-sticky-group] > [data-sidebar="group-label"] span[title]';

/** A sidebar group's touch sheet (translator.ts's `GROUP_SHEET`). */
const GROUP_SHEET_FOR_TEST = '[data-persistent-drawer-content][role="dialog"][aria-labelledby]';

/** Names a person may give: one reads like a key in every language, one like a section, one with odd spaces. */
const NAMES = ["studio-mac", "Settings", "QA section", "Threads", "East  coast", "$& and $1"];

describe.each(REGISTRY)("name hints outside the sidebar in %s (#187)", (locale) => {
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

  /** The hint was translated by its place's entry, around `name` kept whole. */
  function expectPlaced(id: string, place: Parameters<typeof hints.translate>[0], english: string, name: string, shown = name) {
    const output = hint(id);
    expect(output, english).toBe(hints.translate(place, english, name, shown));
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    expect(output, english).toContain(shown);
  }

  it.each(NAMES)("translates a machine's row in Settings → Machines around its name %j", (name) => {
    start(machineRow(name));
    expectPlaced("m-open", "machine", `Open ${name}`, name);
    expectPlaced("m-menu", "machine", `${name} actions`, name);
    expect(document.getElementById("m-name")!.textContent).toBe(name);
    // Not the thread's or the group's entry of the same English.
    expect(hint("m-open")).not.toBe(hints.translate("thread", `Open ${name}`, name));
    expect(hint("m-menu")).not.toBe(hints.translate("group", `${name} actions`, name));
  });

  it.each(NAMES)("translates a project's row in Settings → Projects around its name %j, kept as written", (name) => {
    start(projectRow(name));
    expectPlaced("proj_1-open", "project", `Open ${name} settings`, name);
    expectPlaced("proj_1-menu", "project", `${name} actions`, name);
    expect(document.getElementById("proj_1-name")!.textContent).toBe(name);
  });

  it("leaves Personal's row to bb's own entries", () => {
    start(projectRow("Personal", "proj_personal"));
    expect(hint("proj_personal-menu")).toBe(exact("Personal actions") ?? "Personal actions");
    expect(hint("proj_personal-open")).toBe(general("Open Personal settings") ?? "Open Personal settings");
    expect(hint("proj_personal-menu")).not.toBe(hints.translate("project", "Personal actions", "Personal"));
  });

  it.each([
    ["machines", "machine"],
    ["projects", "project"],
  ] as const)("translates the menu of a %s settings page around the last crumb", (section, place) => {
    for (const name of NAMES) {
      start(pageHeader(section, name));
      expectPlaced("page-menu", place, `${name} actions`, name);
      expect(document.getElementById("crumb")!.textContent).toBe(name);
      translator!.stop();
      translator = null;
    }
  });

  it("leaves a page's menu English when the crumb shows another name or the page is no machine's or project's", () => {
    start(
      pageHeader("projects", "demo").replace('aria-label="demo actions"', 'aria-label="Acme actions"') +
        pageHeader("machines", "Acme")
          .replace('href="/settings/machines"', 'href="/settings/plugins"')
          .replace('id="page-menu"', 'id="other-menu"')
          .replace('id="crumb"', 'id="other-crumb"'),
    );
    expect(hint("page-menu")).toBe("Acme actions");
    expect(hint("other-menu")).toBe("Acme actions");
  });

  it.each(["/srv/demo/extra folder", "/home/me/Settings", "C:\\Users\\me\\QA section", "/tmp/East  coast"])(
    "translates a folder's menu on a project's page around its path %j",
    (path) => {
      window.history.replaceState(null, "", "/settings/projects/proj_1");
      start(folderRows(path));
      expectPlaced("folder-menu", "folder", `${path} actions`, path);
      // The machine's checkout row: "<machine> checkout actions" is no folder's hint.
      expect(hint("checkout-menu")).toBe(general("studio checkout actions") ?? "studio checkout actions");
    },
  );

  it("leaves a folder's menu English on another page or without one path in its row", () => {
    window.history.replaceState(null, "", "/settings/machines/host_1");
    start(folderRows("/srv/extra"));
    expect(hint("folder-menu")).toBe("/srv/extra actions");
    translator!.stop();
    window.history.replaceState(null, "", "/settings/projects/proj_1");
    start(folderRows("/srv/extra").replace('<span class="block truncate font-mono">/srv/extra</span>', "<span>/srv/extra</span>"));
    expect(hint("folder-menu")).toBe("/srv/extra actions");
  });

  it.each(["Acme Notes", "Settings", "QA section"])(
    "translates a third-party plugin's menu around the name its page shows, %j",
    (name) => {
      window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
      const pluginNames = compilePluginNames([
        { name, ids: ["acme-notes"], descriptions: ["Notes for your threads, kept next to each project."] },
      ]);
      start(pluginHeader(name, null, name), { pluginNames });
      const shown = document.getElementById("plugin-heading")!.textContent!;
      expect(shown).toBe(name);
      expectPlaced("plugin-menu", "plugin", `${name} actions`, name, shown);
    },
  );

  it("translates a built-in plugin's name in its menu as its heading shows it, with its tag", () => {
    window.history.replaceState(null, "", "/extensions/plugins/account-pool");
    start(pluginHeader("Account Pooler", "Experimental", "Account Pooler [Experimental]"));
    const name = "Account Pooler [Experimental]";
    expectPlaced("plugin-menu", "plugin", `${name} actions`, name, exact(name) ?? name);
    translator!.stop();
    window.history.replaceState(null, "", "/extensions/plugins/automations");
    start(pluginHeader("Automations", null, "Automations"));
    const heading = document.getElementById("plugin-heading")!.textContent!;
    expect(heading).toBe(exact("Automations") ?? "Automations");
    expectPlaced("plugin-menu", "plugin", "Automations actions", "Automations", heading);
  });

  it("leaves a plugin header's menu English off a plugin's page", () => {
    window.history.replaceState(null, "", "/settings/general");
    start(pluginHeader("Acme Notes", null, "Acme Notes"));
    expect(hint("plugin-menu")).toBe("Acme Notes actions");
  });

  it.each(["Acme Clients", "Settings", "QA section"])(
    "translates the tooltip of a group's new-thread button like the button, for %j",
    (name) => {
      start(groupWithTooltip(name));
      const tooltip = document.querySelector('[role="tooltip"]')!;
      expect(tooltip.textContent).toBe(hint("g-new"));
      expect(tooltip.textContent).toBe(hints.translate("group", `New thread in ${name}`, name));
      translator!.stop();
      translator = null;
      expect(tooltip.textContent).toBe(`New thread in ${name}`);
    },
  );

  it("leaves a tooltip English that repeats no trigger's hint, or that no trigger names", () => {
    start(groupWithTooltip("Acme", "New thread in Acme Clients"));
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("New thread in Acme Clients");
    translator!.stop();
    start(groupWithTooltip("Acme", "New thread in Acme", "radix-other"));
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("New thread in Acme");
  });

  it("translates a tooltip that opens after its trigger was translated", async () => {
    const instance = start(groupWithTooltip("Acme").replace(/<div data-radix-popper-content-wrapper.*$/, ""));
    expect(hint("g-new")).toBe(hints.translate("group", "New thread in Acme", "Acme"));
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div data-radix-popper-content-wrapper=""><div role="tooltip" id="radix-_r_1i_" data-state="delayed-open">New thread in Acme</div></div>`,
    );
    await Promise.resolve();
    instance.flush();
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe(hint("g-new"));
  });

  it("translates a tooltip that was open before its trigger named it", async () => {
    const instance = start(groupWithTooltip("Acme").replace(' aria-describedby="radix-_r_1i_"', ""));
    const tooltip = document.querySelector('[role="tooltip"]')!;
    expect(tooltip.textContent).toBe("New thread in Acme");
    document.getElementById("g-new")!.setAttribute("aria-describedby", "radix-_r_1i_");
    await Promise.resolve();
    instance.flush();
    expect(tooltip.textContent).toBe(hint("g-new"));
    expect(tooltip.textContent).toBe(hints.translate("group", "New thread in Acme", "Acme"));
  });

  it("keeps a tooltip English whose trigger keeps its hint English", () => {
    start(groupWithTooltip("Acme").replace('id="g-new"', 'id="g-new" translate="no"'));
    expect(hint("g-new")).toBe("New thread in Acme");
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("New thread in Acme");
  });

  it("gives a tooltip's translated text its English back where bb moves it", async () => {
    const instance = start(groupWithTooltip("Acme") + `<main><p id="moved"></p></main>`);
    const tooltip = document.querySelector('[role="tooltip"]')!;
    const text = tooltip.firstChild!;
    expect(text.textContent).toBe(hints.translate("group", "New thread in Acme", "Acme"));
    document.getElementById("moved")!.appendChild(text);
    await Promise.resolve();
    instance.flush();
    expect(text.textContent).toBe(general("New thread in Acme") ?? "New thread in Acme");
  });

  it("translates a page's menu when its crumb shows the name after the menu came", async () => {
    const instance = start(pageHeader("projects", "demo").replace('aria-current="page">demo<', 'aria-current="page"><'));
    expect(hint("page-menu")).toBe("demo actions");
    document.getElementById("crumb")!.textContent = "demo";
    await Promise.resolve();
    instance.flush();
    expectPlaced("page-menu", "project", "demo actions", "demo");
  });

  it("follows a renamed machine in its row: the menu reads the name its row shows now", async () => {
    const instance = start(machineRow("studio"));
    expectPlaced("m-menu", "machine", "studio actions", "studio");
    // bb renames the label first; the hints follow with the next render.
    (document.getElementById("m-name")!.firstChild as Text).data = "lab";
    await Promise.resolve();
    instance.flush();
    expect(hint("m-menu")).toBe("studio actions");
    document.getElementById("m-menu")!.setAttribute("aria-label", "lab actions");
    await Promise.resolve();
    instance.flush();
    expectPlaced("m-menu", "machine", "lab actions", "lab");
  });

  it("translates a plugin's menu when its heading comes after the menu", async () => {
    window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
    const instance = start(pluginHeader("", null, "Acme Notes"));
    expect(hint("plugin-menu")).toBe("Acme Notes actions");
    document.getElementById("plugin-heading")!.textContent = "Acme Notes";
    await Promise.resolve();
    instance.flush();
    expectPlaced("plugin-menu", "plugin", "Acme Notes actions", "Acme Notes");
  });

  it("translates a folder's menu around a path longer than any label", () => {
    const path = `/srv/${"deep/".repeat(45)}extra`;
    expect(path.length).toBeGreaterThan(200);
    window.history.replaceState(null, "", "/settings/projects/proj_1");
    start(folderRows(path));
    expectPlaced("folder-menu", "folder", `${path} actions`, path);
  });

  it.each(["Acme Notes [experimental]", "Acme Notes[experimental]", "Acme Notes [ experimental ]", "Acme Notes [EXPERIMENTAL]"])(
    "translates a plugin's menu that spells its tag as %j, as bb reads it",
    (name) => {
      window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
      const pluginNames = compilePluginNames([
        { name: "Acme Notes", ids: ["acme-notes"], descriptions: ["Notes for your threads, kept next to each project."] },
      ]);
      start(pluginHeader("Acme Notes", "Experimental", name), { pluginNames });
      expectPlaced("plugin-menu", "plugin", `${name} actions`, name);
    },
  );

  it("leaves a plugin's menu English whose tag is not the page's", () => {
    window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
    const pluginNames = compilePluginNames([
      { name: "Acme Notes", ids: ["acme-notes"], descriptions: ["Notes for your threads, kept next to each project."] },
    ]);
    start(pluginHeader("Acme Notes", "Experimental", "Acme Notes [beta]"), { pluginNames });
    expect(hint("plugin-menu")).toBe("Acme Notes [beta] actions");
    translator!.stop();
    start(pluginHeader("Acme Notes", "beta", "Acme Notes [Beta]"), { pluginNames });
    expect(hint("plugin-menu")).toBe("Acme Notes [Beta] actions");
  });

  it.each(NAMES)("translates the tooltip of %j that opened before its button named it, the name kept whole", async (name) => {
    const instance = start(groupWithTooltip(name).replace(' aria-describedby="radix-_r_1i_"', ""));
    const tooltip = document.querySelector('[role="tooltip"]')!;
    document.getElementById("g-new")!.setAttribute("aria-describedby", "radix-_r_1i_");
    await Promise.resolve();
    instance.flush();
    expect(tooltip.textContent).toBe(hint("g-new"));
    expect(tooltip.textContent).toBe(hints.translate("group", `New thread in ${name}`, name));
    // The button no longer names it: the tooltip reads as any text again.
    document.getElementById("g-new")!.removeAttribute("aria-describedby");
    await Promise.resolve();
    instance.flush();
    expect(tooltip.textContent).toBe(general(`New thread in ${name}`) ?? `New thread in ${name}`);
  });

  it.each(NAMES)("keeps the tooltip of %j English while its button keeps its hint English", async (name) => {
    const instance = start(
      groupWithTooltip(name).replace('id="g-new"', 'id="g-new" translate="no"').replace(' aria-describedby="radix-_r_1i_"', ""),
    );
    document.getElementById("g-new")!.setAttribute("aria-describedby", "radix-_r_1i_");
    await Promise.resolve();
    instance.flush();
    expect(hint("g-new")).toBe(`New thread in ${name}`);
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe(`New thread in ${name}`);
  });

  it("translates an open touch sheet when its group comes into the sidebar after it", async () => {
    const instance = start(`<nav id="sidebar"></nav>` + groupSheet("Acme"));
    expect(document.getElementById("_r_1v_")!.textContent).toBe("Acme actions");
    document
      .getElementById("sidebar")!
      .insertAdjacentHTML("beforeend", groupWithTooltip("Acme").replace(/<div data-radix-popper-content-wrapper.*$/, ""));
    await Promise.resolve();
    instance.flush();
    const expected = hints.translate("group", "Acme actions", "Acme");
    expect(document.getElementById("_r_1v_")!.textContent).toBe(expected);
    expect(hint("sheet-menu")).toBe(expected);
  });

  it("translates a plugin's menu when the part with its heading comes after the menu", async () => {
    window.history.replaceState(null, "", "/extensions/plugins/account-pool");
    const markup = pluginHeader("Account Pooler", "Experimental", "Account Pooler [Experimental]");
    const part = /<div class="flex min-w-0 flex-1 flex-wrap[^]*?<\/span><\/span><\/span><\/div>/.exec(markup)![0];
    const instance = start(markup.replace(part, ""));
    const name = "Account Pooler [Experimental]";
    expect(hint("plugin-menu")).toBe(`${name} actions`);
    document.querySelector("span.flex.justify-center")!.insertAdjacentHTML("afterend", part);
    await Promise.resolve();
    instance.flush();
    expectPlaced("plugin-menu", "plugin", `${name} actions`, name, exact(name) ?? name);
  });

  it("reads the hints of a folder's row once for a batch of changes in it", async () => {
    window.history.replaceState(null, "", "/settings/projects/proj_1");
    const instance = start(folderRows("/srv/extra") + `<div role="listitem" id="busy"></div>`);
    const busy = document.getElementById("busy")!;
    for (let index = 0; index < 120; index += 1) busy.append(document.createElement("span"));
    await Promise.resolve();
    instance.flush();
    const spy = vi.spyOn(Element.prototype, "querySelectorAll");
    for (const span of busy.children) span.textContent = "changed";
    await Promise.resolve();
    const reads = spy.mock.calls.filter(([selector]) => selector === "[data-settings-control] [aria-label]").length;
    spy.mockRestore();
    instance.flush();
    expect(reads).toBe(1);
  });

  it.each(NAMES)("translates the tooltip of %j open before bb put its linked button in", async (name) => {
    const markup = groupWithTooltip(name);
    const tooltip = markup.slice(markup.indexOf("<div data-radix-popper-content-wrapper"));
    const instance = start(`<nav id="sidebar"></nav>${tooltip}`);
    document.getElementById("sidebar")!.insertAdjacentHTML("beforeend", markup.slice(0, markup.indexOf(tooltip)));
    await Promise.resolve();
    instance.flush();
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe(hint("g-new"));
    expect(hint("g-new")).toBe(hints.translate("group", `New thread in ${name}`, name));
  });

  it.each(NAMES)("gives the tooltip of %j its English back when bb moves its button under translate=\"no\"", async (name) => {
    const instance = start(groupWithTooltip(name) + `<div id="off" translate="no"></div>`);
    const tooltip = document.querySelector('[role="tooltip"]')!;
    expect(tooltip.textContent).toBe(hints.translate("group", `New thread in ${name}`, name));
    document.getElementById("off")!.append(document.getElementById("g-new")!);
    await Promise.resolve();
    instance.flush();
    expect(hint("g-new")).toBe(`New thread in ${name}`);
    expect(tooltip.textContent).toBe(`New thread in ${name}`);
  });

  it("follows a touch sheet whose project link comes after it opened, and its group leaving the sidebar", async () => {
    const group = groupWithTooltip("Acme").replace(/<div data-radix-popper-content-wrapper.*$/, "");
    const sheet = groupSheet("Acme");
    const link = /<a href="\/settings\/projects\/proj_1" role="menuitem">.*?<\/a>/.exec(sheet)![0];
    const instance = start(`<nav id="sidebar">${group}</nav>` + sheet.replace(link, ""));
    const title = document.getElementById("_r_1v_")!;
    expect(title.textContent).toBe("Acme actions");
    document.getElementById("sheet-menu")!.insertAdjacentHTML("afterbegin", link);
    await Promise.resolve();
    instance.flush();
    const expected = hints.translate("group", "Acme actions", "Acme");
    expect(title.textContent).toBe(expected);
    expect(hint("sheet-menu")).toBe(expected);
    document.getElementById("sidebar")!.replaceChildren();
    await Promise.resolve();
    instance.flush();
    expect(title.textContent).toBe("Acme actions");
    expect(hint("sheet-menu")).toBe("Acme actions");
  });

  it("gives a plugin's menu its English back when bb removes the heading", async () => {
    window.history.replaceState(null, "", "/extensions/plugins/automations");
    const instance = start(pluginHeader("Automations", null, "Automations"));
    expect(hint("plugin-menu")).not.toBe("Automations actions");
    document.getElementById("plugin-heading")!.remove();
    await Promise.resolve();
    instance.flush();
    expect(hint("plugin-menu")).toBe("Automations actions");
  });

  it.each([
    ["a space after the tag", "Acme Notes [Beta] "],
    ["many spaces before the tag", `Acme Notes${" ".repeat(64)}[Beta]`],
  ])("translates a plugin's menu with %s, as bb reads the name", (_, label) => {
    window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
    start(pluginHeader("Acme Notes", "Beta", label));
    expectPlaced("plugin-menu", "plugin", `${label} actions`, label);
  });

  it("translates a plugin's menu around a heading longer than any label", () => {
    const name = `Acme ${"Notes ".repeat(40)}Pro`;
    expect(name.length).toBeGreaterThan(200);
    window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
    start(pluginHeader(name, null, name));
    expectPlaced("plugin-menu", "plugin", `${name} actions`, name);
  });

  it("looks for no new places under a text bb changes, however often", async () => {
    window.history.replaceState(null, "", "/extensions/plugins/acme-notes");
    const instance = start(pluginHeader("Acme Notes", null, "Acme Notes") + `<main><div data-markdown-preview=""><p id="live">a</p></div></main>`);
    const text = document.getElementById("live")!.firstChild as Text;
    const spy = vi.spyOn(Element.prototype, "querySelector");
    for (let index = 0; index < 120; index += 1) text.data = `streamed ${index}`;
    await Promise.resolve();
    const searches = spy.mock.calls.filter(([selector]) => selector === "h1" || selector === PROJECT_GROUP_NAME_FOR_TEST).length;
    spy.mockRestore();
    instance.flush();
    expect(searches).toBe(0);
  });

  it.each(["Pinned", "Threads", "More footer"])("translates the touch sheet of bb's group %j as one text, like its menu", (name) => {
    const sheet = groupSheet(name).replace(/<a href="\/settings\/projects\/proj_1" role="menuitem">.*?<\/a>/, "");
    start(sheet);
    const title = document.getElementById("_r_1v_")!;
    const expected = general(`${name} actions`) ?? `${name} actions`;
    expect(title.textContent).toBe(expected);
    expect(hint("sheet-menu")).toBe(expected);
    translator!.stop();
    translator = null;
    expect(title.textContent).toBe(`${name} actions`);
  });

  it.each(["tooltip first", "button first"])(
    "keeps a tooltip English whose button bb moves under translate=\"no\" in the same batch (%s)",
    async (order) => {
      const markup = groupWithTooltip("QA section");
      const tooltip = markup.slice(markup.indexOf("<div data-radix-popper-content-wrapper"));
      const instance = start(markup.slice(0, markup.indexOf(tooltip)) + `<div id="off" translate="no"></div>`);
      const move = () => document.getElementById("off")!.append(document.getElementById("g-new")!);
      const open = () => document.body.insertAdjacentHTML("beforeend", tooltip);
      if (order === "tooltip first") {
        open();
        move();
      } else {
        move();
        open();
      }
      await Promise.resolve();
      instance.flush();
      expect(hint("g-new")).toBe("New thread in QA section");
      expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("New thread in QA section");
    },
  );

  it("gives an open touch sheet its English back when bb removes its group's header", async () => {
    const group = groupWithTooltip("Acme").replace(/<div data-radix-popper-content-wrapper.*$/, "");
    const instance = start(group + groupSheet("Acme"));
    const title = document.getElementById("_r_1v_")!;
    expect(title.textContent).toBe(hints.translate("group", "Acme actions", "Acme"));
    document.querySelector("[data-sidebar-sticky-group]")!.remove();
    await Promise.resolve();
    instance.flush();
    expect(title.textContent).toBe("Acme actions");
    expect(hint("sheet-menu")).toBe("Acme actions");
  });

  it("gives a plugin's menu with a second hint its English back when bb removes the heading", async () => {
    window.history.replaceState(null, "", "/extensions/plugins/automations");
    const instance = start(pluginHeader("Automations", null, "Automations").replace('id="plugin-menu"', 'id="plugin-menu" title="Open settings"'));
    expect(hint("plugin-menu")).not.toBe("Automations actions");
    document.getElementById("plugin-heading")!.parentElement!.remove();
    await Promise.resolve();
    instance.flush();
    expect(hint("plugin-menu")).toBe("Automations actions");
  });

  it("reads only the row bb changed among many project rows", async () => {
    // Ten rows: 40 took up to 2.2 s on a busy host (#372).
    const instance = start(Array.from({ length: 10 }, (_, index) => projectRow(`project ${index}`, `proj_${index}`)).join(""));
    const counter = document.querySelector("#proj_7-open span")!.parentElement!.nextElementSibling!.querySelector("span")!;
    const spy = vi.spyOn(Element.prototype, "querySelectorAll");
    counter.textContent = "2 machines";
    await Promise.resolve();
    const reads = spy.mock.calls.filter(([selector]) => selector === "[aria-label]").length;
    spy.mockRestore();
    instance.flush();
    expect(reads).toBe(1);
    expectPlaced("proj_7-menu", "project", "project 7 actions", "project 7");
  });

  it.each(NAMES)("keeps the name %j whole in a touch sheet's title that names no project", (name) => {
    start(groupSheet(name).replace(/<a href="\/settings\/projects\/proj_1" role="menuitem">.*?<\/a>/, ""));
    // bb's own groups are exact keys; any other title stays as bb wrote it.
    expect(document.getElementById("_r_1v_")!.textContent).toBe(exact(`${name} actions`) ?? `${name} actions`);
  });

  it("looks for no open touch sheet when bb removes a thread's row from a project group", async () => {
    const group = groupWithTooltip("Acme")
      .replace(/<div data-radix-popper-content-wrapper.*$/, "")
      .replace(/<\/div>$/, `<a id="thread-row" href="/t"><span class="bb-thread-title" title="Fix">Fix</span></a></div>`);
    const instance = start(group);
    const spy = vi.spyOn(Document.prototype, "querySelectorAll");
    document.getElementById("thread-row")!.remove();
    await Promise.resolve();
    const searches = spy.mock.calls.filter(([selector]) => selector === GROUP_SHEET_FOR_TEST).length;
    spy.mockRestore();
    instance.flush();
    expect(searches).toBe(0);
  });

  it.each(NAMES)("translates the touch sheet of the project group %j like the group's menu", (name) => {
    start(groupWithTooltip(name).replace(/<div data-radix-popper-content-wrapper.*$/, "") + groupSheet(name));
    const title = document.getElementById("_r_1v_")!;
    const expected = hints.translate("group", `${name} actions`, name);
    expect(expected).not.toBeNull();
    expect(title.textContent).toBe(expected);
    expect(hint("sheet-menu")).toBe(expected);
    expect(hint("g-menu")).toBe(expected);
    translator!.stop();
    translator = null;
    expect(title.textContent).toBe(`${name} actions`);
    expect(hint("sheet-menu")).toBe(`${name} actions`);
  });

  it("leaves a touch sheet English without its group in the sidebar, for another name, or for Personal", () => {
    start(groupSheet("Acme"));
    expect(document.getElementById("_r_1v_")!.textContent).toBe("Acme actions");
    expect(hint("sheet-menu")).toBe("Acme actions");
    translator!.stop();
    start(groupWithTooltip("Acme Clients").replace(/<div data-radix-popper-content-wrapper.*$/, "") + groupSheet("Acme"));
    expect(document.getElementById("_r_1v_")!.textContent).toBe("Acme actions");
    expect(hint("sheet-menu")).toBe("Acme actions");
    translator!.stop();
    start(
      groupWithTooltip("Personal").replace(/<div data-radix-popper-content-wrapper.*$/, "").replace('"proj_1"', '"proj_personal"') +
        groupSheet("Personal", "proj_personal"),
    );
    expect(document.getElementById("_r_1v_")!.textContent).toBe(general("Personal actions") ?? "Personal actions");
    expect(hint("sheet-menu")).toBe(general("Personal actions") ?? "Personal actions");
  });

  it("gives the same words nothing where no place shows the name", () => {
    start(
      `<main><button type="button" id="plain-open" aria-label="Open Acme"></button>` +
        `<button type="button" id="plain-settings" aria-label="Open Acme settings"></button>` +
        `<button type="button" id="plain-menu" aria-label="Acme actions"></button>` +
        `<div data-testid="page-header-actions"><button type="button" id="header-menu" aria-label="Acme actions"></button></div></main>` +
        // A project's row that shows no name.
        `<div data-project-row="true"><a id="bare-open" aria-label="Open Acme settings" href="/settings/projects/proj_2"></a>` +
        `<div><button type="button" id="bare-menu" aria-label="Acme actions"></button></div></div>`,
    );
    expect(hint("plain-open")).toBe("Open Acme");
    expect(hint("plain-settings")).toBe("Open Acme settings");
    expect(hint("plain-menu")).toBe("Acme actions");
    expect(hint("header-menu")).toBe("Acme actions");
    expect(hint("bare-open")).toBe("Open Acme settings");
    expect(hint("bare-menu")).toBe("Acme actions");
  });

  it("puts every hint back on stop", () => {
    start(machineRow("studio") + projectRow("demo"));
    translator!.stop();
    translator = null;
    expect(hint("m-open")).toBe("Open studio");
    expect(hint("m-menu")).toBe("studio actions");
    expect(hint("proj_1-open")).toBe("Open demo settings");
    expect(hint("proj_1-menu")).toBe("demo actions");
  });
});
