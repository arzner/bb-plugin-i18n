// @vitest-environment jsdom
/**
 * The hints of the customize lists' rows beside their drag handles (#243)
 * and a provider's CLI notices in the compose area (#244), in bb 0.52's
 * markup:
 *
 * - "Show <label> in sidebar", the checkbox (in its `label`) of a row of the
 *   sidebar's customize lists (SidebarVisibilityCustomize, the thread
 *   list's groups); "Show <label> in footer", the switch of a row of
 *   Settings → Sidebar footer; "Add <label> to footer", the button (in its
 *   `span`) of a row of the footer's more list; "Remove <label> from
 *   footer", the button beside a footer icon in its customize mode. The
 *   label is the row's, as the row shows it: bb's own in the language's
 *   words, a person's (a section's, a project's) as written. These are name
 *   hints of the place `sortable`, like the row's handle ("Reorder
 *   <label>").
 * - "<provider> CLI not installed", "Install <provider> so bb can start
 *   <provider> sessions.", "<provider> update needed": templates, the
 *   provider's display name as written, the same name twice in the
 *   description.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { LABEL_SEPARATOR } from "./patterns.js";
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

/** dnd-kit's handle of a sortable row, as bb 0.52 renders it. */
const handle = (hint: string, extra = "") =>
  `<button type="button" id="handle" aria-label="${escape(hint)}" role="button" tabindex="0" aria-disabled="false"` +
  ` aria-roledescription="sortable" aria-describedby="DndDescribedBy-0"${extra}><svg></svg></button>`;

/** A row whose label is `label`, its handle saying `reorder` and its control `control`. */
type Row = (label: string, control: string, reorder?: string) => string;

/**
 * The customize lists of bb 0.52 with a control beside the handle: the
 * list, the English of the control's hint around a label, and the row.
 */
const LISTS: readonly (readonly [string, (label: string) => string, Row])[] = [
  [
    "the sidebar's customize list (SidebarVisibilityCustomize)",
    (label) => `Show ${label} in sidebar`,
    (label, control, reorder = `Reorder ${label}`) =>
      `<div role="list"><div role="listitem" data-sidebar-customize-item="threads">${handle(reorder)}` +
      `<button type="button" data-sidebar-customize-launch="threads"><span><svg></svg></span>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate">${escape(label)}</span></button>` +
      `<label for="cb" class="relative flex shrink-0 cursor-pointer items-center justify-center">` +
      `<button type="button" role="checkbox" aria-checked="true" data-state="checked" id="control" aria-label="${escape(control)}"></button>` +
      `</label></div></div>`,
  ],
  [
    "Settings → Sidebar footer (SettingsView)",
    (label) => `Show ${label} in footer`,
    (label, control, reorder = `Reorder ${label}`) =>
      `<div class="rounded-md border border-border"><div class="flex items-center gap-2 border-b" data-footer-setting="settings">` +
      `${handle(reorder)}<svg></svg><span id="row-label" class="min-w-0 flex-1 truncate text-sm">${escape(label)}</span>` +
      `<button type="button" role="switch" aria-checked="true" data-state="checked" id="control" aria-label="${escape(control)}"></button>` +
      `</div></div>`,
  ],
  [
    "the footer's more list (SidebarFooterCustomize)",
    (label) => `Add ${label} to footer`,
    (label, control, reorder = `Reorder ${label}`) =>
      `<ul><li data-footer-more-item="servers">${handle(reorder)}<svg></svg>` +
      `<span id="row-label" class="min-w-0 flex-1 truncate px-1">${escape(label)}</span>` +
      `<span class="relative flex size-6 shrink-0 items-center justify-center">` +
      `<button type="button" id="control" aria-label="${escape(control)}" data-footer-placement-toggle="servers"><svg></svg></button>` +
      `</span></li></ul>`,
  ],
];

/** A footer icon in the footer's customize mode (SidebarFooterCustomize): its label in a tooltip only. */
const footerIcon = (label: string, control = `Remove ${label} from footer`, reorder = `Reorder ${label}`) =>
  `<ul><li class="relative flex shrink-0">${handle(reorder, ' data-footer-icon="settings"')}` +
  `<button type="button" id="control" aria-label="${escape(control)}" data-footer-placement-toggle="settings"><svg></svg></button></li></ul>`;

/** A group's row in the thread list's customize list (the thread list plugin), keyed as the sidebar keys the group. */
const groupRow = (key: string, label: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="thread-list"><div role="list">` +
  `<div role="listitem" data-sidebar-customize-item="${key}">${handle(`Reorder ${label}`)}` +
  `<button type="button" data-sidebar-customize-launch="${key}"><span><svg></svg></span>` +
  `<span id="row-label" class="min-w-0 flex-1 truncate">${escape(label)}</span></button>` +
  `<label><button type="button" role="checkbox" aria-checked="true" id="control" aria-label="Show ${escape(label)} in sidebar"></button></label>` +
  `</div></div></div>`;

/**
 * A provider's notice in the compose area (bb 0.52 root-compose): a region
 * named by the title, the alert with its title and description, and the
 * action's button.
 */
const notice = (title: string, description: string) =>
  `<div id="notice" aria-label="${escape(title)}" class="@container overflow-hidden"><div role="alert">` +
  `<div class="flex min-w-0 flex-1 items-start gap-2"><svg aria-hidden="true"></svg><div class="min-w-0">` +
  `<p id="notice-title" class="text-xs font-medium text-foreground">${escape(title)}</p>` +
  `<p id="notice-description" class="mt-0.5 text-xs leading-snug text-subtle-foreground">${escape(description)}</p>` +
  `</div></div><div><button type="button">Install</button></div></div></div>`;

/** bb's labels of these rows (nav items, footer items) and names a person may give, one like a key, one like a section. */
const LABELS = ["Settings", "Servers", "Provider usage", "Mobile apps", "Report a bug", "QA section"];

/** Providers' display names, kept as written per the glossaries. */
const PROVIDERS = ["Claude Code", "Codex", "Pi", "OpenCode"];

describe.each(REGISTRY)("the customize lists' hints and the CLI notices in %s (#243, #244)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const general = (english: string) => translateValue(dictionary, english, templates);
  const hint = (id: string) => document.getElementById(id)!.getAttribute("aria-label");
  const text = (id: string) => document.getElementById(id)!.textContent;
  const label = (value: string) =>
    value
      .split(LABEL_SEPARATOR)
      .map((piece) => general(piece) ?? piece)
      .join(LABEL_SEPARATOR);

  function start(markup: string) {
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
    });
    translator.start();
    return translator;
  }

  /** The control's hint is the `sortable` entry around `name`, shown as `shown`. */
  function expectPlaced(english: string, name: string, shown: string) {
    const output = hint("control");
    expect(output, english).toBe(hints.translate("sortable", english, name, shown, label));
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    expect(output, english).toContain(shown);
  }

  describe.each(LISTS)("a row's control in %s", (_list, english, row) => {
    it.each(LABELS)("translates it around the label %j as the row shows it", (name) => {
      start(row(name, english(name)));
      const shown = text("row-label")!;
      expect(shown).toBe(general(name) ?? name);
      expectPlaced(english(name), name, shown);
      // The handle reads the same label.
      expect(hint("handle")).toBe(hints.translate("sortable", `Reorder ${name}`, name, shown, label));
    });

    it("leaves it as it was where it names another row's label, and where the row has no handle", () => {
      start(row("QA section", english("Settings")));
      expect(hint("control")).toBe(general(english("Settings")) ?? english("Settings"));
      start(row("Settings", english("Settings")).replace(/<button type="button" id="handle"[^]*?<\/button>/, ""));
      expect(hint("control")).toBe(general(english("Settings")) ?? english("Settings"));
    });

    it("keeps a label that the row keeps as written", () => {
      start(row("Settings", english("Settings")).replace('id="row-label"', 'id="row-label" translate="no"'));
      expect(text("row-label")).toBe("Settings");
      expectPlaced(english("Settings"), "Settings", "Settings");
    });

    it("reads the control again when its row's label comes", async () => {
      const instance = start(row("QA section", english("Settings"), "Reorder Settings"));
      expect(hint("control")).toBe(general(english("Settings")) ?? english("Settings"));
      (document.getElementById("row-label")!.firstChild as Text).data = "Settings";
      await Promise.resolve();
      instance.flush();
      const shown = text("row-label")!;
      expect(shown).toBe(general("Settings") ?? "Settings");
      expectPlaced(english("Settings"), "Settings", shown);
    });

    it("reads the control again when the handle comes to name the row's label last", async () => {
      const instance = start(row("Settings", english("Settings"), "Reorder Servers"));
      expect(hint("control")).toBe(general(english("Settings")) ?? english("Settings"));
      document.getElementById("handle")!.setAttribute("aria-label", "Reorder Settings");
      await Promise.resolve();
      instance.flush();
      await Promise.resolve();
      instance.flush();
      expectPlaced(english("Settings"), "Settings", text("row-label")!);
    });

    it("gives the control its usual reading back when a second handle comes into the row", async () => {
      const instance = start(row("Settings", english("Settings")));
      expectPlaced(english("Settings"), "Settings", text("row-label")!);
      const second = document.getElementById("handle")!.cloneNode(true) as Element;
      second.id = "handle-2";
      document.getElementById("handle")!.after(second);
      await Promise.resolve();
      instance.flush();
      expect(hint("control")).toBe(general(english("Settings")) ?? english("Settings"));
    });

    it("gives the control its usual reading back when bb removes the row's handle", async () => {
      const instance = start(row("Settings", english("Settings")));
      expectPlaced(english("Settings"), "Settings", text("row-label")!);
      document.getElementById("handle")!.remove();
      await Promise.resolve();
      instance.flush();
      expect(hint("control")).toBe(general(english("Settings")) ?? english("Settings"));
    });
  });

  describe("a footer icon in the footer's customize mode", () => {
    it.each(["Settings", "Servers", "Provider usage", "Report a bug", "Mobile apps"])(
      "translates \"Remove … from footer\" around bb's label %j",
      (name) => {
        start(footerIcon(name));
        expectPlaced(`Remove ${name} from footer`, name, general(name) ?? name);
      },
    );

    it("leaves it as it was where it names another icon's label", () => {
      start(footerIcon("Servers", "Remove Settings from footer"));
      expect(hint("control")).toBe(general("Remove Settings from footer") ?? "Remove Settings from footer");
    });
  });

  describe("the thread list's customize list", () => {
    it.each(["section:sec_1", "project:proj_1", "machine:host_1"])(
      "keeps the name of the group %s as written in \"Show … in sidebar\"",
      (key) => {
        for (const name of ["Settings", "QA section", "Threads"]) {
          start(groupRow(key, name));
          expect(text("row-label"), name).toBe(name);
          expectPlaced(`Show ${name} in sidebar`, name, name);
        }
      },
    );

    it("writes bb's own groups in the language's words", () => {
      for (const [key, name] of [
        ["threads", "Threads"],
        ["pinned", "Pinned"],
        ["project:proj_personal", "Personal"],
      ] as const) {
        start(groupRow(key, name));
        const shown = general(name) ?? name;
        expect(text("row-label"), key).toBe(shown);
        expectPlaced(`Show ${name} in sidebar`, name, shown);
      }
    });
  });

  it("has no exact key for these hints, which would rename a person's or a plugin's row of the same name", () => {
    for (const name of LABELS) {
      for (const english of [
        `Show ${name} in sidebar`,
        `Show ${name} in footer`,
        `Add ${name} to footer`,
        `Remove ${name} from footer`,
      ]) {
        expect(translateValue(dictionary, english, null), english).toBeNull();
      }
    }
  });

  describe("a provider's CLI notice in the compose area", () => {
    it.each(PROVIDERS)("translates the notices of %s, its name as written", (provider) => {
      const notices = [
        [`${provider} CLI not installed`, `Install ${provider} so bb can start ${provider} sessions.`],
        [`${provider} update needed`, "0.30.1; required 0.40.0+"],
      ] as const;
      for (const [title, description] of notices) {
        start(notice(title, description));
        const translated = general(title);
        expect(translated, title).not.toBeNull();
        expect(translated, title).toContain(provider);
        expect(text("notice-title")).toBe(translated);
        expect(hint("notice")).toBe(translated);
      }
      const description = `Install ${provider} so bb can start ${provider} sessions.`;
      start(notice(notices[0][0], description));
      const translated = general(description);
      expect(translated, description).not.toBeNull();
      expect(translated!.split(provider).length - 1, translated!).toBe(2);
      expect(text("notice-description")).toBe(translated);
    });

    it("leaves the description English where it names two different providers", () => {
      const description = "Install Pi so bb can start Codex sessions.";
      expect(general(description)).toBeNull();
      start(notice("Pi CLI not installed", description));
      expect(text("notice-description")).toBe(description);
    });
  });
});
