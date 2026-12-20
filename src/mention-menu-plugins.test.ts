// @vitest-environment jsdom
/**
 * The composer's mention menu (bb 0.52, `@` in the prompt), beyond the
 * names of bb's own kinds (#291, #295; mention-menu-names.test.ts):
 *
 * - a thread's relation badge (#302): bb's words from `Kv` and `sO`,
 *   "parent", "child thread", "same parent", "same environment" and the
 *   short "same env" of a narrow menu, all translated, in the badge and in
 *   the row's hint "<title> · <project> · <relation>"; "parent" by a
 *   context entry of the badge's markup (`mention-relation`), so a lone
 *   "parent" elsewhere keeps its reading;
 * - a plugin's mention provider's item (#303, `kind: "plugin"`): its label
 *   and its subtitle are the provider's content, kept as written whatever
 *   its icon, and its hint "<provider>: <label>" stays as bb wrote it;
 *   decided by bb's markup (the row's slots) and bb's hint, never by the
 *   label's text. A command's row in the `/` menu, the same row with the
 *   command's name or description as its hint, keeps the usual reading.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;
const DOT = " \u00b7 ";

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup (composer plugin: `pO` and `gO` the lists, `of` a row)
// ---------------------------------------------------------------------------

/** bb's Icon: an `svg` with the icon's name (`d5`). */
const icon = (name: string) =>
  `<svg aria-hidden="true" data-icon="${name}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground"></svg>`;

/** A plugin's icon from its compact icon asset (`jA`): a span masked by the image. */
const assetIcon = () =>
  `<span aria-hidden="true" data-plugin-icon-asset="/plugins/notes/icon.svg" data-icon-root="" class="inline-block size-4 shrink-0 size-3.5 shrink-0 text-muted-foreground"></span>`;

/** A row (`of`): the icon, the primary label, an optional trailing part and badge; its `title` bb's hint. */
const row = (id: string, iconMarkup: string, primary: string, title: string, trailing = "", badge = "") =>
  `<button type="button" id="${id}" class="w-full scroll-mt-7 rounded px-2 py-1.5 text-left text-xs hover:bg-state-hover" title="${title}">` +
  `<div class="flex min-w-0 items-center gap-1.5">${iconMarkup}${primary}${trailing}${badge}</div></button>`;

/** A string primary label. */
const label = (id: string, text: string) => `<span id="${id}-label" class="truncate text-foreground">${text}</span>`;

/** A plugin item's subtitle and a thread's project (`uO`). */
const subtitle = (id: string, text: string) =>
  `<span id="${id}-subtitle" class="truncate text-subtle-foreground [flex-shrink:9999]">${text}</span>`;

/** A plugin's mention item (`pO`, `kind: "plugin"`): its icon, label, subtitle; the hint `Wv`'s "<provider>: <label>". */
const pluginRow = (id: string, provider: string, title: string, sub: string | null = null, iconMarkup = icon("Zap")) =>
  row(id, iconMarkup, label(id, title), `${provider}: ${title}`, sub === null ? "" : subtitle(id, sub));

/** A command's row (`gO`): its name, then its description and argument hint in a span of their own; the hint the description or the name. */
const commandRow = (id: string, name: string, description: string | null = null, argumentHint: string | null = null) =>
  row(
    id,
    icon("Terminal"),
    label(id, name),
    description ?? name,
    description === null && argumentHint === null
      ? ""
      : `<span class="flex min-w-0 flex-1 items-center gap-1.5">` +
          (description === null ? "" : `<span id="${id}-description" class="max-w-max flex-1 truncate text-subtle-foreground">${description}</span>`) +
          (argumentHint === null ? "" : `<span id="${id}-argument" class="truncate text-subtle-foreground">${argumentHint}</span>`) +
          `</span>`,
  );

/** A thread's relation badge (`lO`): one word, or the full and the short word for a narrow menu. */
const badge = (id: string, full: string, short = full) =>
  `<span class="ml-auto shrink-0"><span class="inline-flex items-center rounded border text-xs px-1.5 py-0 bg-secondary">` +
  `<span id="${id}-badge" class="min-w-0 truncate">` +
  (full === short
    ? full
    : `<span id="${id}-full" class="@max-[26rem]/mention-menu:hidden">${full}</span>` +
      `<span id="${id}-short" class="hidden @max-[26rem]/mention-menu:inline">${short}</span>`) +
  `</span></span></span>`;

/** A thread's row (`fO`): ThreadTitleText, the project, the relation; the hint joins them with " · ". */
const threadRow = (id: string, title: string, project: string | null, relation: string | null, short = relation) =>
  row(
    id,
    icon("UserRound"),
    `<span id="${id}-title" class="bb-thread-title text-foreground">${title}</span>`,
    [title, project, relation].filter((part) => part !== null).join(DOT),
    project === null ? "" : `<span id="${id}-project" class="truncate text-subtle-foreground [flex-shrink:9999]">${project}</span>`,
    relation === null ? "" : badge(id, relation, short!),
  );

/** A group of the menu (`qv`): bb's heading (a plugin's: the provider's label), then its rows. */
const group = (heading: string, rows: string[], id = "heading") =>
  `<div><div class="sticky top-0 z-10 bg-background text-xs text-muted-foreground flex items-center px-3 pb-1 pt-1.5">` +
  `<span class="flex min-w-0 items-center gap-1.5"><span id="${id}">${heading}</span>` +
  `<span role="status" class="flex invisible">${icon("Spinner")}</span></span></div>` +
  `<div class="flex flex-col gap-px px-1">${rows.join("")}</div></div>`;

/** The menu (`Yv`) in bb's typeahead popup above the prompt. */
const list = (...groups: string[]) =>
  `<div data-promptbox-typeahead-menu="" role="dialog" aria-label="Suggestions" class="absolute -left-px -right-px z-20 bottom-full mb-2">` +
  `<div class="@container/mention-menu flex flex-col overflow-hidden rounded-md border"><div class="max-h-48 min-h-0 overflow-y-auto">` +
  `<div class="pb-1">${groups.join("")}</div></div></div></div>`;

/** Names that read as bb's words. */
const LABEL_LIKE = ["Plan", "Today", "Personal", "Settings", "Docs"];

/** bb's relations of a thread to the one being written (`Kv`, `sO`): the full and the short word. */
const RELATIONS: readonly (readonly [string, string])[] = [
  ["parent", "parent"],
  ["child thread", "child thread"],
  ["same parent", "same parent"],
  ["same environment", "same env"],
];

describe.each(REGISTRY)("the composer's mention menu in %s (#302, #303)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` makes of one of bb's labels the usual way: an entry, a template, or its English. */
  const bbText = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** A relation in its badge: "parent" by its context entry, the others by their entries. */
  const relationText = (english: string) =>
    CONTEXT[locale].find((entry) => entry.en === english && entry.value === "mention-relation")?.text ?? bbText(english);
  /** The names that read as one of bb's words in `locale`. */
  const translated = LABEL_LIKE.filter((name) => bbText(name) !== name);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: user === undefined ? dictionary : dictionaryFor(locale, user),
      templates,
      nameHints: nameHintsFor(locale)!,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it("has a translation of every relation, \"parent\" only in the badge's markup", () => {
    for (const [full, short] of RELATIONS) {
      expect(relationText(full), full).not.toBe(full);
      expect(relationText(short), short).not.toBe(short);
    }
    // No general entry: a lone lowercase "parent" is bb's fallback in a
    // timeline row too, which rows.json reads with its verb.
    expect(translateValue(dictionary, "parent", templates)).toBeNull();
    expect(translated.length).toBeGreaterThan(1);
  });

  describe("a thread's relation badge (#302)", () => {
    it.each(RELATIONS)("translates %j (narrow %j) in the badge and the hint, the names as written", (full, short) => {
      start(
        list(
          group("Threads", [
            threadRow("row", "Plan", "Today", full, short),
            threadRow("bare", "Settings", null, full, short),
          ]),
        ),
      );
      expect(byId("row-title").textContent).toBe("Plan");
      expect(byId("row-project").textContent).toBe("Today");
      if (full === short) {
        expect(byId("row-badge").textContent).toBe(relationText(full));
      } else {
        expect(byId("row-full").textContent).toBe(relationText(full));
        expect(byId("row-short").textContent).toBe(relationText(short));
      }
      expect(byId("row").getAttribute("title")).toBe(`Plan${DOT}Today${DOT}${relationText(full)}`);
      expect(byId("bare-title").textContent).toBe("Settings");
      expect(byId("bare").getAttribute("title")).toBe(`Settings${DOT}${relationText(full)}`);
      expect(byId("heading").textContent).toBe(bbText("Threads"));
    });

    it("reads the badge and the hint anew when the relation turns into \"parent\" in place", async () => {
      start(list(group("Threads", [threadRow("row", "Plan", "Docs", "child thread")])));
      expect(byId("row-badge").textContent).toBe(relationText("child thread"));
      byId("row-badge").textContent = "parent";
      byId("row").setAttribute("title", `Plan${DOT}Docs${DOT}parent`);
      await settle();
      expect(byId("row-badge").textContent).toBe(relationText("parent"));
      expect(byId("row").getAttribute("title")).toBe(`Plan${DOT}Docs${DOT}${relationText("parent")}`);
    });

    it("keeps a lone \"parent\" elsewhere, and a thread titled so", () => {
      start(
        `<p><span id="plain">parent</span></p>` +
          list(group("Threads", [threadRow("row", "parent", null, null)]), group("Tasks", [pluginRow("item", "Tasks", "parent")])),
      );
      expect(byId("plain").textContent).toBe("parent");
      expect(byId("row-title").textContent).toBe("parent");
      expect(byId("row").getAttribute("title")).toBe("parent");
      expect(byId("item-label").textContent).toBe("parent");
    });

    it("reads the badge outside the mention menu the usual way", () => {
      start(`<div>${threadRow("row", "Plan", null, "parent")}</div>`);
      expect(byId("row-badge").textContent).toBe("parent");
    });

    it("lets the user's own entry for the relation win in the badge and the hint", () => {
      start(list(group("Threads", [threadRow("row", "Plan", null, "parent")])), { parent: "Mother" });
      expect(byId("row-badge").textContent).toBe("Mother");
      expect(byId("row").getAttribute("title")).toBe(`Plan${DOT}Mother`);
    });
  });

  describe("a plugin's mention item (#303)", () => {
    it.each(LABEL_LIKE)("keeps an item %j and its subtitle, its hint as written", (name) => {
      start(
        list(
          group("Tasks", [pluginRow("row", "Tasks", name, name), pluginRow("alone", "Tasks", name)]),
          group("Docs", [pluginRow("doc", "Docs", name, `Personal${DOT}${name}`)], "docs"),
        ),
      );
      expect(byId("row-label").textContent).toBe(name);
      expect(byId("row-subtitle").textContent).toBe(name);
      expect(byId("row").getAttribute("title")).toBe(`Tasks: ${name}`);
      expect(byId("alone-label").textContent).toBe(name);
      expect(byId("alone").getAttribute("title")).toBe(`Tasks: ${name}`);
      expect(byId("doc-label").textContent).toBe(name);
      expect(byId("doc-subtitle").textContent).toBe(`Personal${DOT}${name}`);
      expect(byId("doc").getAttribute("title")).toBe(`Docs: ${name}`);
      // The provider's label, the group's heading: bb's built-in plugins'
      // names in the language's words.
      expect(byId("heading").textContent).toBe(bbText("Tasks"));
      expect(byId("docs").textContent).toBe(bbText("Docs"));
    });

    it.each([
      ["Zap, bb's default", icon("Zap")],
      ["an icon of bb's the plugin picked", icon("Puzzle")],
      ["a thread's icon", icon("UserRound")],
      ["a project's icon, with a subtitle", icon("Folder")],
      ["a section's icon, with a subtitle", icon("SectionAdd")],
      ["the plugin's own image", assetIcon()],
    ])("keeps an item with %s", (_, iconMarkup) => {
      start(list(group("Notes", [pluginRow("row", "Notes", "Today", "Settings", iconMarkup)])));
      expect(byId("row-label").textContent).toBe("Today");
      expect(byId("row-subtitle").textContent).toBe("Settings");
      expect(byId("row").getAttribute("title")).toBe("Notes: Today");
    });

    it("keeps a hint as written that reads as one of bb's kinds", () => {
      start(
        list(
          group("Section", [pluginRow("zap", "Section", "Today")]),
          group("Project", [pluginRow("folder", "Project", "Today", "Docs", icon("Folder"))], "project"),
        ),
      );
      expect(bbText("Section: Today")).not.toBe("Section: Today");
      expect(byId("zap-label").textContent).toBe("Today");
      expect(byId("zap").getAttribute("title")).toBe("Section: Today");
      // No project's row trails with a subtitle.
      expect(byId("folder-label").textContent).toBe("Today");
      expect(byId("folder-subtitle").textContent).toBe("Docs");
      expect(byId("folder").getAttribute("title")).toBe("Project: Today");
    });

    it.each([
      ["Section", "SectionAdd"],
      ["Project", "Folder"],
      ["Attachment", "Paperclip"],
    ])("keeps the hint of a provider named %j whose item has bb's icon %s, told by the group's heading", async (provider, iconName) => {
      start(
        list(
          group(provider, [pluginRow("row", provider, "Today", null, icon(iconName))]),
          group(`${provider}s`, [row("bb", icon(iconName), label("bb", "Today"), `${provider}: Today`)], "kind"),
        ),
      );
      expect(byId("row-label").textContent).toBe("Today");
      expect(byId("row").getAttribute("title")).toBe(`${provider}: Today`);
      // bb's own row of that kind under bb's heading: translated around the name.
      expect(byId("bb-label").textContent).toBe("Today");
      expect(byId("bb").getAttribute("title")).toBe(bbText(`${provider}: Atlas`).replace("Atlas", "Today"));
      // A subtitle coming and going changes nothing.
      byId("row-label").insertAdjacentHTML("afterend", subtitle("row", "Docs"));
      await settle();
      expect(byId("row").getAttribute("title")).toBe(`${provider}: Today`);
      byId("row-subtitle").remove();
      await settle();
      expect(byId("row").getAttribute("title")).toBe(`${provider}: Today`);
    });

    it("lets the user's own entry for the whole hint win, the label kept", () => {
      start(list(group("Tasks", [pluginRow("row", "Tasks", "Today", "Plan")])), { "Tasks: Today": "My day", Today: "Mine" });
      expect(byId("row").getAttribute("title")).toBe("My day");
      expect(byId("row-label").textContent).toBe("Today");
      expect(byId("row-subtitle").textContent).toBe("Plan");
    });

    it("reads an item anew when bb renames it or changes its subtitle", async () => {
      start(list(group("Tasks", [pluginRow("row", "Tasks", "Atlas")])));
      byId("row-label").textContent = "Today";
      byId("row").setAttribute("title", "Tasks: Today");
      await settle();
      expect(byId("row-label").textContent).toBe("Today");
      expect(byId("row").getAttribute("title")).toBe("Tasks: Today");
      byId("row-label").insertAdjacentHTML("afterend", subtitle("row", "Settings"));
      await settle();
      expect(byId("row-subtitle").textContent).toBe("Settings");
      byId("row-subtitle").textContent = "Plan";
      await settle();
      expect(byId("row-subtitle").textContent).toBe("Plan");
    });

    it("tells a plugin's item from a command's row by bb's hint, also when it turns in place", async () => {
      // bb 0.52 keys its rows by the suggestion; should a later bb reuse
      // one, the label is read again when the row's hint changes.
      const name = translated[0]!;
      start(list(group("Commands", [commandRow("row", name)])));
      expect(byId("row-label").textContent).toBe(bbText(name));
      byId("row").setAttribute("title", `Tasks: ${name}`);
      await settle();
      expect(byId("row-label").textContent).toBe(name);
      expect(byId("row").getAttribute("title")).toBe(`Tasks: ${name}`);
      byId("row").setAttribute("title", name);
      await settle();
      expect(byId("row-label").textContent).toBe(bbText(name));
    });
  });

  describe("a command's row in the / menu", () => {
    it.each(LABEL_LIKE)("reads a command %j the usual way, with and without a description", (name) => {
      start(
        list(
          group("Commands", [
            commandRow("bare", name),
            commandRow("described", name, "Review: the plan", "<file>"),
            commandRow("plain", name, "Settings"),
          ]),
        ),
      );
      expect(byId("bare-label").textContent).toBe(bbText(name));
      expect(byId("bare").getAttribute("title")).toBe(bbText(name));
      expect(byId("described-label").textContent).toBe(bbText(name));
      expect(byId("plain-label").textContent).toBe(bbText(name));
      expect(byId("plain-description").textContent).toBe(bbText("Settings"));
    });
  });

  it("leaves a plugin item's shape outside the mention menu to the usual reading", () => {
    const name = translated[0]!;
    start(`<div>${pluginRow("row", "Tasks", name, name)}</div>`);
    expect(byId("row-label").textContent).toBe(bbText(name));
    expect(byId("row-subtitle").textContent).toBe(bbText(name));
  });
});

describe("which slots of a plugin's mention item are candidates for a name (#303)", () => {
  it("its label and subtitle, whatever its icon; not a thread's title or badge, a path's label is a name of its own", () => {
    document.body.innerHTML = list(
      group("Tasks", [pluginRow("zap", "Tasks", "Plan", "Docs"), pluginRow("asset", "Notes", "Plan", null, assetIcon())]),
      group("Threads", [threadRow("thread", "Plan", "Docs", "parent")]),
      group("Commands", [commandRow("command", "plan", "Make a plan")]),
    );
    expect(byId("zap-label").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("zap-subtitle").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("asset-label").matches(USER_CONTENT_SELECTOR)).toBe(true);
    expect(byId("thread-badge").matches(USER_CONTENT_SELECTOR)).toBe(false);
    // A command's name before its description: no candidate.
    expect(byId("command-label").matches(USER_CONTENT_SELECTOR)).toBe(false);
    expect(byId("command-description").matches(USER_CONTENT_SELECTOR)).toBe(false);
    expect(byId("heading").matches(USER_CONTENT_SELECTOR)).toBe(false);
  });
});
