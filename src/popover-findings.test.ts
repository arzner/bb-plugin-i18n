// @vitest-environment jsdom
/**
 * What the live check's popover pass found English on bb 0.52.0 (#451), on
 * bb's markup in every language:
 *
 * - the tooltip over the button of a thread's header that opens its folder
 *   in an app ("Open in <app>", the place `open-in`), the app's name as
 *   written;
 * - the title of the drawer a menu opens in on a phone ("<plugin> actions"
 *   on a plugin's page, "<machine> actions" in Settings → Machines): it
 *   says what the menu's button says.
 *
 * The same words anywhere else stay as they were.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compilePluginNames } from "./plugin-names.js";
import { joinSummaryStatus } from "./summary-status.js";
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

const byId = (id: string) => document.getElementById(id)!;
const hint = (id: string) => byId(id).getAttribute("aria-label");

/** Radix's tooltip in its portal, while open: its trigger names it in `aria-describedby`. */
const tooltip = (text: string, id = "radix-_r_9_") =>
  `<div data-radix-popper-content-wrapper=""><div data-side="bottom" data-state="delayed-open" id="tip-content">` +
  `<span id="tip-text">${escape(text)}</span><span role="tooltip" id="${id}" class="sr-only">${escape(text)}</span></div></div>`;

/**
 * A thread's header (bb 0.52 thread-detail `I$` in `see`): the split button
 * that opens the thread's folder in an app, its main button with the app's
 * icon and its tooltip open, the button of its menu wrapped for its own
 * tooltip.
 */
const openIn = (app: string, tip = `Open in ${app}`, split = true) =>
  `<span class="inline-flex items-center gap-1.5"><div class="inline-flex items-center">` +
  `<button type="button" id="open-in" class="h-7 rounded-md border px-2 text-xs rounded-r-none border-r-0 pr-1 focus-visible:z-10"` +
  ` aria-label="${escape(`Open folder in ${app}`)}" data-state="delayed-open" aria-describedby="radix-_r_9_">` +
  `<span class="inline-flex shrink-0"><img alt="" src="data:image/png;base64,AA" class="size-4"></span></button>` +
  (split
    ? `<span class="inline-flex"><button type="button" class="h-7 rounded-md border rounded-l-none border-l-0 px-1 focus-visible:z-10"` +
      ` aria-label="Choose another app to open folder" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-icon="ChevronDown"></svg></button></span>`
    : "") +
  `</div></span>` +
  tooltip(tip);

/** A drawer a menu opens in on a phone (index `vL` → `FI`): its title for screen readers names it. */
const drawer = (title: string) =>
  `<div aria-labelledby="_r_2k_" aria-modal="true" data-bb-portaled-overlay="" data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1">` +
  `<div data-persistent-drawer-handle=""><div></div></div><h2 id="_r_2k_" class="sr-only">${escape(title)}</h2>` +
  `<div class="flex flex-col gap-0.5 overflow-y-auto p-2"><div role="menuitem" tabindex="-1"><svg data-icon="Trash2"></svg><span class="min-w-0 truncate">Uninstall</span></div></div></div>`;

/** A plugin page's header (bb 0.52 ToolsView): heading; its settings, its switch and its menu, open. */
const pluginHeader = (heading: string, open = true) =>
  `<div class="mx-auto w-full"><div class="flex min-w-0 items-start justify-between gap-4">` +
  `<div class="grid min-w-0 flex-1"><span class="flex justify-center"><span aria-hidden="true"><svg></svg></span></span>` +
  `<div class="flex min-w-0 flex-1 flex-wrap"><h1 id="plugin-heading" class="min-w-0 truncate">${escape(heading)}</h1></div>` +
  `<div class="min-w-0 text-xs"><span>Acme Labs</span></div></div>` +
  `<div class="flex shrink-0 items-center gap-2 pt-0.5"><button type="button" id="plugin-settings" aria-label="${escape(heading)} settings"></button>` +
  `<button type="button" id="plugin-switch" role="switch" aria-label="Disable ${escape(heading)}"></button>` +
  `<button type="button" id="plugin-menu" aria-label="${escape(heading)} actions" aria-haspopup="menu" aria-expanded="${open}" data-state="${open ? "open" : "closed"}"></button></div></div>` +
  `<p>Notes for your threads, kept next to each project.</p></div>`;

/** Settings → Machines: a machine's row (MachineSettingsView), its menu open. */
const machineRow = (name: string) =>
  `<div data-machine-row=""><a aria-label="Open ${escape(name)}" href="/settings/machines/host_1"><div><div class="flex">` +
  `<span class="inline-flex min-w-0 items-center gap-1.5"><svg data-icon="machine:desktop:linux" data-icon-root="" aria-hidden="true"></svg>` +
  `<span class="min-w-0 truncate">${escape(name)}</span></span></div><div><span>Online</span></div></div></a>` +
  `<div><button type="button" id="machine-menu" aria-label="${escape(name)} actions" aria-haspopup="menu" aria-expanded="true" data-state="open"></button></div></div>`;

/** A recent thread on a phone's home screen (root-compose `Ll` in `Rl`'s section): its line under the title. */
const recentThread = (title: string, line: string) =>
  `<section data-root-compose-mobile-recents="" aria-labelledby="root-compose-mobile-recents" class="md:hidden">` +
  `<div class="sticky top-0"><h2 id="root-compose-mobile-recents">Recent</h2></div><div class="flex select-none items-center gap-2.5 rounded-md pr-2">` +
  `<a href="/projects/p/threads/t" id="recent" aria-label="${escape(`Open ${title}`)}" class="flex min-w-0 flex-1 items-center gap-2.5">` +
  `<span class="min-w-0 flex-1 space-y-0.5"><span class="flex min-w-0 items-center gap-1.5"><span class="bb-thread-title font-medium">${escape(title)}</span></span>` +
  `<span id="line" class="flex min-w-0 items-center gap-1.5 leading-4 text-muted-foreground" title="${escape(line)}"><span id="line-text" class="min-w-0 truncate">${escape(line)}</span></span></span></a></div></section>`;

/** bb's tooltip of the thread header's buttons (thread-detail `F$` → `O`): its content itself is the `role="tooltip"`. */
const headerTooltip = (text: string, id = "radix-_r_9_") =>
  `<div data-radix-popper-content-wrapper=""><div data-side="bottom" data-align="center" data-state="delayed-open" role="tooltip" id="${id}" data-bb-portaled-overlay="" class="z-50 rounded-md bg-primary px-3 py-1.5 text-xs">` +
  `<span id="tip-text" hidden></span>${escape(text)}</div></div>`;

/** A piece of a timeline row (thread-detail `gL`), as a throwaway bb 0.52.0 renders it. */
const PLAIN = "shrink-0 whitespace-pre text-muted-foreground";
const EMPHASIZED = "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70";

/**
 * A row of a thread's timeline (`bL`): its title span, whose `title` is the
 * row's plain text (`If`: the pieces' English, bb's duration after them),
 * the pieces with bb's space between them, then bb's duration.
 */
const timelineRow = (id: string, title: string, pieces: readonly (readonly [string, boolean])[], duration: string | null = null) =>
  `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
  `<span id="${id}" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(title)}">` +
  pieces.map(([text, em], index) => `<span id="${id}-${index}" class="${em ? EMPHASIZED : PLAIN}">${escape(text)}</span>`).join(" ") +
  (duration === null ? "" : ` <span class="shrink-0 whitespace-pre text-muted-foreground tabular-nums">${duration}</span>`) +
  `</span></div></div>`;

/** Names that read like bb's words or a template's: a key, a section, another label of bb's. */
const NAMES = ["TextMate", "Settings", "Terminal", "editor (⌘ O)", "QA section", "Open folder"];

describe.each(REGISTRY)("what the popover pass found in %s (#451)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    translator?.stop();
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
  }

  describe("the tooltip of a thread header's open-in button", () => {
    it.each(NAMES)("names the app %j as written", (app) => {
      start(openIn(app));
      const expected = hints.translate("open-in", `Open in ${app}`, app);
      expect(expected).not.toBeNull();
      expect(byId("tip-text").textContent).toBe(expected);
      expect(byId("tip-text").textContent).toContain(app);
      // The button's own hint keeps its template.
      expect(hint("open-in")).toBe(translateValue(dictionary, `Open folder in ${app}`, templates) ?? `Open folder in ${app}`);
    });

    it("reads bb's tooltip whose content is the tooltip itself", () => {
      start(openIn("TextMate", "", true).replace(/<div data-radix-popper-content-wrapper[\s\S]*$/, "") + headerTooltip("Open in TextMate"));
      expect(document.querySelector('[role="tooltip"]')!.textContent).toBe(hints.translate("open-in", "Open in TextMate", "TextMate"));
    });

    it("leaves the same words over a button of another kind, and elsewhere", () => {
      start(openIn("TextMate", "Open in TextMate", false) + `<p id="free">Open in TextMate</p>`);
      expect(byId("tip-text").textContent).toBe("Open in TextMate");
      expect(byId("free").textContent).toBe("Open in TextMate");
    });
  });

  describe("the `title` of a timeline row", () => {
    const shown = (id: string) => byId(id).textContent!.replace(/\s+/g, " ").trim();
    const title = (id: string) => byId(id).getAttribute("title");

    it("says what the row shows, the agent's command, tool and path as written", () => {
      start(
        timelineRow("git", "Ran git status", [["Ran", false], ["git status", true]]) +
          timelineRow("wait", "Waiting for permission to use SandboxNetworkAccess", [["Waiting for permission", false], ["to use", false], ["SandboxNetworkAccess", true]]) +
          timelineRow("curl", "Ran curl -sI https://example.com (2m)", [["Ran", false], ["curl -sI https://example.com", true]], "2m") +
          timelineRow("ask", "Waiting for answer Which colour: red or blue?", [["Waiting for answer", false], ["Which colour: red or blue?", true]]),
      );
      for (const [id, words] of [["git", "git status"], ["wait", "SandboxNetworkAccess"], ["ask", "Which colour: red or blue?"]] as const) {
        expect(title(id), id).toBe(shown(id));
        expect(title(id), id).toContain(words);
      }
      expect(title("git")).not.toBe("Ran git status");
      // bb's duration after the pieces, in the language's parentheses.
      expect(title("curl")).toBe(joinSummaryStatus(`${byId("curl-0").textContent} curl -sI https://example.com`, "2m"));
    });

    it("keeps the path bb shows short whole, as bb puts it in the title", () => {
      start(timelineRow("read", "Read file /tmp/demo/README.md", [["Read file", false], ["README.md", true]]));
      const lead = byId("read-0").textContent!;
      expect(lead).not.toBe("Read file");
      expect(title("read")).toBe(`${lead} /tmp/demo/README.md`);
    });

    it("stays English while the row does, and with words of its own", () => {
      start(
        timelineRow("free", "Bake the cake", [["Bake", false], ["the cake", true]]) +
          timelineRow("other", "Ran git status --short", [["Ran", false], ["git status", true]]),
      );
      expect(title("free")).toBe("Bake the cake");
      expect(title("other")).toBe("Ran git status --short");
    });

    it("leaves a title with a piece longer than a reading takes as it is", () => {
      const question = `${"Which colour do you like best? ".repeat(140)}Red or blue?`;
      const english = `Answered ${question} — Yes`;
      start(timelineRow("long", english, [["Answered", false], [question, true], ["— Yes", true]]));
      expect(title("long")).toBe(english);
    });

    it("keeps an agent's piece whole, its blanks too", () => {
      start(timelineRow("blank", "Ran echo hi  ", [["Ran", false], ["echo hi  ", true]]));
      expect(title("blank")).toBe(`${byId("blank-0").textContent} echo hi  `);
    });

    it("gives the title its English back on revert, and a flush after it reads nothing", () => {
      // bb's summary: its whole title has an entry, which a flush would read again.
      start(timelineRow("sum", "Ran 2 commands", [["Ran", false], ["2 commands", true]]));
      expect(title("sum")).not.toBe("Ran 2 commands");
      translator!.revert();
      translator!.flush();
      expect(title("sum")).toBe("Ran 2 commands");
      expect(byId("sum-0").textContent).toBe("Ran");
    });

    it("reads the title again when bb changes a piece after its title", async () => {
      start(timelineRow("git", "Ran git status", [["Ran", false], ["git status", true]]));
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator!.flush();
      };
      byId("git").setAttribute("title", "Ran git diff");
      await settle();
      byId("git-1").textContent = "git diff";
      await settle();
      expect(title("git")).toBe(shown("git"));
      expect(title("git")).toContain("git diff");
    });

    it("follows the row when bb changes a piece", async () => {
      start(timelineRow("git", "Ran git status", [["Ran", false], ["git status", true]]));
      byId("git-1").textContent = "git diff";
      byId("git").setAttribute("title", "Ran git diff");
      await new Promise((resolve) => setTimeout(resolve, 0));
      translator!.flush();
      expect(title("git")).toBe(shown("git"));
      expect(title("git")).toContain("git diff");
      translator!.stop();
      translator = null;
      expect(title("git")).toBe("Ran git diff");
    });
  });

  describe("a recent thread's line on a phone", () => {
    it.each(["just now", "11m ago", "3h ago", "Yesterday", "2d ago", "3w ago"])("reads bb's time %j after the names as written", (time) => {
      for (const names of ["QA section · fix/login", "Settings", "bb · 5m ago · main"]) {
        const line = `${names} · ${time}`;
        start(recentThread("Fix the login", line));
        const shown = translateValue(dictionary, time, templates);
        expect(shown, time).not.toBeNull();
        expect(byId("line-text").textContent, line).toBe(`${names} · ${shown}`);
        expect(byId("line").getAttribute("title"), line).toBe(`${names} · ${shown}`);
      }
    });

    it("leaves a browser's date, a line of names alone, and the same line elsewhere", () => {
      start(recentThread("Fix", "QA · main · Dec 3") + `<p id="free">QA · main · 11m ago</p>`);
      expect(byId("line-text").textContent).toBe("QA · main · Dec 3");
      expect(byId("free").textContent).toBe("QA · main · 11m ago");
      start(recentThread("Fix", "QA · main"));
      expect(byId("line-text").textContent).toBe("QA · main");
      expect(byId("line").getAttribute("title")).toBe("QA · main");
    });
  });

  describe("the title of a menu's drawer on a phone", () => {
    it.each(["Acme Notes", "Settings", "QA section"])("says what the menu's button of the plugin %j says", (name) => {
      window.history.replaceState(null, "", "/plugins/acme-notes");
      const pluginNames = compilePluginNames([{ name, ids: ["acme-notes"], descriptions: ["Notes for your threads, kept next to each project."] }]);
      start(pluginHeader(name) + drawer(`${name} actions`), { pluginNames });
      const button = hint("plugin-menu");
      expect(button).toBe(hints.translate("plugin", `${name} actions`, name));
      expect(byId("_r_2k_").textContent).toBe(button);
    });

    it.each(["studio-mac", "Settings", "QA section"])("says what the menu's button of the machine %j says", (name) => {
      start(machineRow(name) + drawer(`${name} actions`));
      const button = hint("machine-menu");
      expect(button).toBe(hints.translate("machine", `${name} actions`, name));
      expect(byId("_r_2k_").textContent).toBe(button);
    });

    it("stays English where the button does, with no open button or two, and for another button's words", () => {
      // A menu's button no place reads: its hint, and the drawer's title, stay English.
      start(`<button type="button" id="free-menu" aria-label="Acme actions" aria-haspopup="menu" aria-expanded="true"></button>` + drawer("Acme actions"));
      expect(hint("free-menu")).toBe("Acme actions");
      expect(byId("_r_2k_").textContent).toBe("Acme actions");
      // Two open menus' buttons, or none: no telling which opened it.
      start(machineRow("studio-mac") + machineRow("studio-mac").replace("machine-menu", "machine-menu-2") + drawer("studio-mac actions"));
      expect(byId("_r_2k_").textContent).toBe("studio-mac actions");
      start(machineRow("studio-mac").replace('aria-expanded="true"', 'aria-expanded="false"') + drawer("studio-mac actions"));
      expect(byId("_r_2k_").textContent).toBe("studio-mac actions");
      // A title that is not the open button's hint.
      start(machineRow("studio-mac") + drawer("studio-pc actions"));
      expect(byId("_r_2k_").textContent).toBe("studio-pc actions");
    });

    it("says what the button says for a machine named like a group of bb's", () => {
      for (const name of ["Pinned", "Threads", "Personal"]) {
        start(machineRow(name) + drawer(`${name} actions`));
        expect(byId("_r_2k_").textContent, name).toBe(hint("machine-menu"));
        expect(byId("_r_2k_").textContent, name).toContain(name);
      }
    });

    it("stays English for a machine named like a group of bb's whose button stays English", () => {
      start(`<div translate="no">${machineRow("Pinned")}</div>` + drawer("Pinned actions"));
      expect(hint("machine-menu")).toBe("Pinned actions");
      expect(byId("_r_2k_").textContent).toBe("Pinned actions");
    });

    it("reads the title again when the open buttons change", async () => {
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator!.flush();
      };
      // An open button bb adds after the drawer.
      start(drawer("studio-mac actions"));
      expect(byId("_r_2k_").textContent).toBe("studio-mac actions");
      document.body.insertAdjacentHTML("beforeend", machineRow("studio-mac"));
      await settle();
      expect(byId("_r_2k_").textContent).toBe(hint("machine-menu"));
      // Two open buttons, then one closes.
      start(machineRow("studio-mac") + machineRow("studio-mac").replace("machine-menu", "machine-menu-2") + drawer("studio-mac actions"));
      expect(byId("_r_2k_").textContent).toBe("studio-mac actions");
      byId("machine-menu-2").setAttribute("aria-expanded", "false");
      await settle();
      expect(byId("_r_2k_").textContent).toBe(hint("machine-menu"));
      // The button's hint names a machine before its row shows that name.
      start(machineRow("studio-mac") + drawer("studio-pc actions"));
      byId("machine-menu").setAttribute("aria-label", "studio-pc actions");
      await settle();
      expect(byId("_r_2k_").textContent).toBe("studio-pc actions");
      document.querySelector("[data-machine-row] span.min-w-0.truncate")!.textContent = "studio-pc";
      await settle();
      expect(hint("machine-menu")).toBe(hints.translate("machine", "studio-pc actions", "studio-pc"));
      expect(byId("_r_2k_").textContent).toBe(hint("machine-menu"));
    });

    it("reads the button first where the drawer comes before it, and when the menu opens later", async () => {
      start(drawer("studio-mac actions") + machineRow("studio-mac"));
      expect(byId("_r_2k_").textContent).toBe(hint("machine-menu"));
      start(machineRow("studio-mac").replace('aria-expanded="true"', 'aria-expanded="false"') + drawer("studio-mac actions"));
      expect(byId("_r_2k_").textContent).toBe("studio-mac actions");
      byId("machine-menu").setAttribute("aria-expanded", "true");
      await new Promise((resolve) => setTimeout(resolve, 0));
      translator!.flush();
      expect(byId("_r_2k_").textContent).toBe(hint("machine-menu"));
    });

    it("gives the title its English back on revert, and a flush after it reads nothing", () => {
      start(machineRow("studio-mac") + drawer("studio-mac actions"));
      expect(byId("_r_2k_").textContent).not.toBe("studio-mac actions");
      translator!.revert();
      translator!.flush();
      expect(hint("machine-menu")).toBe("studio-mac actions");
      expect(byId("_r_2k_").textContent).toBe("studio-mac actions");
    });

    it("looks for a drawer once a batch of bb's changes", async () => {
      start(`<div id="list"></div>`);
      // The document's prototype: the translator reads the document's members there (src/dom.ts, #433).
      const original = Document.prototype.querySelector;
      let looks = 0;
      Document.prototype.querySelector = function (this: Document, selector: string) {
        if (selector.includes("data-persistent-drawer-content")) looks += 1;
        return original.call(this, selector);
      } as typeof original;
      try {
        const list = byId("list");
        for (let index = 0; index < 100; index += 1) list.appendChild(document.createElement("span"));
        for (let index = 0; index < 50; index += 1) list.firstChild!.remove();
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator!.flush();
      } finally {
        Document.prototype.querySelector = original;
      }
      expect(looks).toBeLessThanOrEqual(1);
    });

    it("keeps bb's own titles of a drawer by their exact entry", () => {
      start(machineRow("studio-mac") + drawer("More footer actions"));
      expect(byId("_r_2k_").textContent).toBe(translateValue(dictionary, "More footer actions") ?? "More footer actions");
    });
  });
});
