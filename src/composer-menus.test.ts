// @vitest-environment jsdom
/**
 * The composer's typeahead menus (bb 0.52 composer plugin): who wrote what
 * in a group's heading, a plugin's mention item's hint and subtitle, and a
 * command's row; decided by bb's markup (the row's icon and slots, the
 * group it is in), never by the label's text.
 *
 * - #312, the mention menu (`@`, `pO`): a plugin's mention provider's
 *   label heads its group (plugin-frontend `D2`) and starts each item's
 *   hint "<provider>: <label>" (composer `Wv`). bb's built-in plugins'
 *   providers ("Tasks" of the tasks plugin, items led by its ListTodo;
 *   "Docs", FileText; "GitHub issues" and "GitHub pull requests", Github)
 *   read as bb's words in the heading and the hint alike, the item's label
 *   kept as written ("Задачи: Today"); bb's Tasks provider's subtitle
 *   "<tracker project> · <status>" reads its status, the project kept. A
 *   third-party provider's label is its plugin's content, kept as written
 *   in the heading and the hint.
 * - #313, the commands menu (`/`, `gO`): a command's name is an
 *   identifier, never translated; a skill's, a project's or a person's
 *   command's description and argument hint are their author's words,
 *   kept, and so is the row's hint; bb's built-in commands' descriptions
 *   (the group bb heads "Commands") are translated.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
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
// bb 0.52.0's markup (composer plugin: `pO` and `gO` the lists, `mO` the
// virtualized one, `qv` a heading, `of` a row, `cO` a command's icon)
// ---------------------------------------------------------------------------

/** bb's Icon: an `svg` with the icon's name (`d5`). */
const icon = (name: string) =>
  `<svg aria-hidden="true" data-icon="${name}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground"></svg>`;

/** A plugin's icon from its compact icon asset (`Oie`): a span masked by the image. */
const assetIcon = (name = "ListTodo") =>
  `<span aria-hidden="true" data-icon="${name}" data-icon-root="" data-plugin-icon-asset="/plugins/notes/icon.svg" class="inline-block size-6 shrink-0 size-3.5 shrink-0 text-muted-foreground"></span>`;

/** A row (`of`): the icon, the primary label, an optional trailing part; its `title` bb's hint. */
const row = (id: string, iconMarkup: string, primary: string, title: string, trailing = "") =>
  `<button type="button" id="${id}" class="w-full scroll-mt-7 rounded px-2 py-1.5 text-left text-xs hover:bg-state-hover" title="${title}">` +
  `<div class="flex min-w-0 items-center gap-1.5">${iconMarkup}` +
  `<span id="${id}-label" class="truncate text-foreground">${primary}</span>${trailing}</div></button>`;

/** A plugin's mention item (`pO`, `kind: "plugin"`): its icon, label, subtitle (`uO`); the hint `Wv`'s "<provider>: <label>". */
const pluginRow = (id: string, provider: string, iconMarkup: string, title: string, sub: string | null = null) =>
  row(
    id,
    iconMarkup,
    title,
    `${provider}: ${title}`,
    sub === null ? "" : `<span id="${id}-subtitle" class="truncate text-subtle-foreground [flex-shrink:9999]">${sub}</span>`,
  );

/** A command's row (`gO`): its name, then its description and argument hint in a span of their own; the hint the description or the name. */
const commandRow = (id: string, iconMarkup: string, name: string, description: string | null = null, argumentHint: string | null = null) =>
  row(
    id,
    iconMarkup,
    name,
    description ?? name,
    description === null && argumentHint === null
      ? ""
      : `<span class="flex min-w-0 flex-1 items-center gap-1.5">` +
          (description === null ? "" : `<span id="${id}-description" class="max-w-max flex-1 truncate text-subtle-foreground">${description}</span>`) +
          (argumentHint === null ? "" : `<span id="${id}-argument" class="truncate text-subtle-foreground">${argumentHint}</span>`) +
          `</span>`,
  );

/** A group's heading (`qv`); the first group's has the menu's close button. */
const heading = (text: string, id: string) =>
  `<div class="sticky top-0 z-10 bg-background text-xs text-muted-foreground flex items-center px-3 pb-1 pt-1.5">` +
  `<span class="flex min-w-0 items-center gap-1.5"><span id="${id}">${text}</span>` +
  `<span role="status" class="flex invisible">${icon("Spinner")}</span></span></div>`;

/** A group of a menu: its heading, then its rows. */
const group = (title: string, rows: string[], id = "heading") =>
  `<div>${heading(title, id)}<div class="flex flex-col gap-px px-1">${rows.join("")}</div></div>`;

/**
 * A group of more than 24 commands (`mO`): each row in an absolutely placed
 * slot of a list of its own, as tall as all `count` rows. bb renders the
 * rows in view, four more on each side and the selected row: `rows` from
 * row `first` on.
 */
const virtualGroup = (title: string, rows: string[], id = "heading", count = rows.length, first = 0) =>
  `<div>${heading(title, id)}<div class="relative [overflow-anchor:none]" style="height:${count * 29 - 1}px">` +
  rows.map((markup, index) => `<div class="absolute inset-x-1 flex" style="top:${(first + index) * 29}px">${markup}</div>`).join("") +
  `</div></div>`;

/** The menu (`Yv`) in bb's typeahead popup above the prompt. */
const list = (...groups: string[]) =>
  `<div data-promptbox-typeahead-menu="" role="dialog" aria-label="Suggestions" class="absolute -left-px -right-px z-20 bottom-full mb-2">` +
  `<div class="@container/mention-menu flex flex-col overflow-hidden rounded-md border"><div class="max-h-48 min-h-0 overflow-y-auto">` +
  `<div class="pb-1">${groups.join("")}</div></div></div></div>`;

/** Names that read as bb's words. */
const LABEL_LIKE = ["Plan", "Today", "Personal", "Settings", "Docs"];

/** bb's built-in plugins' mention providers and the icon of their items. */
const BUILT_IN_PROVIDERS: readonly (readonly [string, string])[] = [
  ["Tasks", "ListTodo"],
  ["Docs", "FileText"],
  ["GitHub issues", "Github"],
  ["GitHub pull requests", "Github"],
];

/** The tasks plugin's status labels (`displayName` of its statuses). */
const TASK_STATUSES = ["Backlog", "Todo", "In Progress", "Done", "Canceled"];

/** bb's built-in commands (server `BUILT_IN_PROVIDER_COMMANDS`, thread-detail's handoff): name, description. */
const BUILT_IN_COMMANDS: readonly (readonly [string, string])[] = [
  ["handoff", "Hand off to a new thread"],
  ["clear", "Start fresh context in this thread"],
  ["compact", "Compact context"],
];

/** bb's headings of the commands menu (composer `qc`), by the command's origin and source. */
const COMMAND_HEADINGS = ["Commands", "Skills", "Project commands", "User commands"];

describe.each(REGISTRY)("the composer's menus in %s (#312, #313)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` makes of one of bb's labels the usual way: an entry, a template, or its English. */
  const bbText = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The hint of bb's provider's item: the provider's template around the label as written. */
  const around = (provider: string, label: string) => bbText(`${provider}: Atlas`).replace("Atlas", label);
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

  it("has the words the menus are checked against", () => {
    expect(translated.length).toBeGreaterThan(1);
    for (const [provider] of BUILT_IN_PROVIDERS) {
      expect(bbText(provider), provider).not.toBe(provider);
      // The hint's template: the heading's words, the language's colon, the label as written.
      const hint = around(provider, "Atlas");
      expect(hint, provider).not.toBe(`${provider}: Atlas`);
      expect(hint.startsWith(bbText(provider)), hint).toBe(true);
      expect(hint.endsWith("Atlas"), hint).toBe(true);
    }
    for (const [, description] of BUILT_IN_COMMANDS) expect(bbText(description), description).not.toBe(description);
  });

  describe("a plugin's mention provider's label (#312)", () => {
    it.each(BUILT_IN_PROVIDERS)("reads bb's provider %j (%s) in the heading and the hint, the item as written", (provider, iconName) => {
      start(
        list(
          group(
            provider,
            LABEL_LIKE.map((name, index) => pluginRow(`row${index}`, provider, icon(iconName), name)),
          ),
        ),
      );
      expect(byId("heading").textContent).toBe(bbText(provider));
      LABEL_LIKE.forEach((name, index) => {
        expect(byId(`row${index}-label`).textContent).toBe(name);
        expect(byId(`row${index}`).getAttribute("title")).toBe(around(provider, name));
      });
    });

    it("keeps the subtitle of bb's Docs and GitHub providers' items as written", () => {
      start(
        list(
          group("Docs", [pluginRow("doc", "Docs", icon("FileText"), "Plan", `Personal${DOT}Today`)], "docs"),
          group("GitHub issues", [pluginRow("issue", "GitHub issues", icon("Github"), "#12 Settings", "Docs/Done")], "issues"),
        ),
      );
      expect(byId("docs").textContent).toBe(bbText("Docs"));
      expect(byId("doc-subtitle").textContent).toBe(`Personal${DOT}Today`);
      expect(byId("doc").getAttribute("title")).toBe(around("Docs", "Plan"));
      expect(byId("issues").textContent).toBe(bbText("GitHub issues"));
      expect(byId("issue-label").textContent).toBe("#12 Settings");
      expect(byId("issue-subtitle").textContent).toBe("Docs/Done");
      expect(byId("issue").getAttribute("title")).toBe(around("GitHub issues", "#12 Settings"));
    });

    it.each(TASK_STATUSES)("reads the status %j of bb's Tasks provider's item, the tracker project as written", (status) => {
      start(
        list(
          group("Tasks", [
            pluginRow("row", "Tasks", icon("ListTodo"), "TD-2 · Plan", `Today${DOT}${status}`),
            pluginRow("dotted", "Tasks", icon("ListTodo"), "TD-3 · Settings", `Plan${DOT}Personal${DOT}${status}`),
          ]),
        ),
      );
      expect(byId("row-label").textContent).toBe("TD-2 · Plan");
      expect(byId("row-subtitle").textContent).toBe(`Today${DOT}${bbText(status)}`);
      expect(byId("row").getAttribute("title")).toBe(around("Tasks", "TD-2 · Plan"));
      // A project named with bb's separator: only the last piece is the status.
      expect(byId("dotted-subtitle").textContent).toBe(`Plan${DOT}Personal${DOT}${bbText(status)}`);
    });

    it("keeps a Tasks subtitle without a status as written, and reads it anew when the status changes", async () => {
      start(
        list(
          group("Tasks", [
            pluginRow("bare", "Tasks", icon("ListTodo"), "TD-1 · Today", "Today"),
            pluginRow("row", "Tasks", icon("ListTodo"), "TD-2 · Plan", `Today${DOT}Todo`),
          ]),
        ),
      );
      expect(byId("bare-subtitle").textContent).toBe("Today");
      expect(byId("row-subtitle").textContent).toBe(`Today${DOT}${bbText("Todo")}`);
      byId("row-subtitle").firstChild!.textContent = `Today${DOT}Done`;
      await settle();
      expect(byId("row-subtitle").textContent).toBe(`Today${DOT}${bbText("Done")}`);
    });

    it.each([
      ["Zap, bb's default", icon("Zap")],
      ["another of bb's icons", icon("Puzzle")],
      ["the plugin's own image, named like bb's", assetIcon()],
    ])("keeps a third-party provider labelled like bb's with %s as written", (_, iconMarkup) => {
      start(list(group("Tasks", [pluginRow("row", "Tasks", iconMarkup, "Today", `Plan${DOT}Done`)])));
      expect(byId("heading").textContent).toBe("Tasks");
      expect(byId("row-label").textContent).toBe("Today");
      expect(byId("row-subtitle").textContent).toBe(`Plan${DOT}Done`);
      expect(byId("row").getAttribute("title")).toBe("Tasks: Today");
    });

    it.each(LABEL_LIKE)("keeps a third-party provider labelled %j as written in the heading and the hint", (provider) => {
      start(list(group(provider, [pluginRow("row", provider, icon("Zap"), "Today", "Plan")])));
      expect(byId("heading").textContent).toBe(provider);
      expect(byId("row").getAttribute("title")).toBe(`${provider}: Today`);
    });

    it("keeps a group whose items do not all show bb's provider's icon whole: heading, hints, statuses", () => {
      // bb groups a provider's items by plugin and provider: one item with
      // another icon tells a third-party provider of bb's label.
      start(
        list(
          group("Tasks", [
            pluginRow("task", "Tasks", icon("ListTodo"), "Plan", `Today${DOT}Done`),
            pluginRow("other", "Tasks", icon("Zap"), "Today", `Plan${DOT}Done`),
          ]),
        ),
      );
      expect(byId("heading").textContent).toBe("Tasks");
      expect(byId("task").getAttribute("title")).toBe("Tasks: Plan");
      expect(byId("task-subtitle").textContent).toBe(`Today${DOT}Done`);
      expect(byId("other").getAttribute("title")).toBe("Tasks: Today");
    });

    it("reads the group anew when a row comes or goes, or an icon turns in place", async () => {
      start(list(group("Tasks", [pluginRow("task", "Tasks", icon("ListTodo"), "Plan", `Today${DOT}Done`)])));
      const bb = () => [byId("heading").textContent, byId("task").getAttribute("title"), byId("task-subtitle").textContent];
      const translatedGroup = [bbText("Tasks"), around("Tasks", "Plan"), `Today${DOT}${bbText("Done")}`];
      const kept = ["Tasks", "Tasks: Plan", `Today${DOT}Done`];
      expect(bb()).toEqual(translatedGroup);
      // A third-party item joins: the group is the third party's.
      byId("task").insertAdjacentHTML("afterend", pluginRow("other", "Tasks", icon("Zap"), "Today"));
      await settle();
      expect(bb()).toEqual(kept);
      // It goes again.
      byId("other").remove();
      await settle();
      expect(bb()).toEqual(translatedGroup);
      // The icon turns in place, and back.
      byId("task").querySelector("[data-icon]")!.setAttribute("data-icon", "Zap");
      await settle();
      expect(bb()).toEqual(kept);
      byId("task").querySelector("[data-icon]")!.setAttribute("data-icon", "ListTodo");
      await settle();
      expect(bb()).toEqual(translatedGroup);
    });

    it.each([
      ["Folder", "Folder", "Folder"],
      ["Folder", "File", "Folder"],
      ["Thread storage", "Folder", "Thread storage"],
      ["Thread storage", "File", "Thread storage"],
    ])("keeps a provider named like bb's %j whole where one item has no %s icon, in either order", (provider, iconName) => {
      for (const order of [0, 1]) {
        const rows = [pluginRow("path", provider, icon(iconName), "Plan"), pluginRow("other", provider, icon("Zap"), "Today")];
        start(list(group(provider, order === 0 ? rows : rows.reverse())));
        expect(byId("heading").textContent, `order ${order}`).toBe(provider);
        expect(byId("path").getAttribute("title"), `order ${order}`).toBe(`${provider}: Plan`);
        expect(byId("other").getAttribute("title"), `order ${order}`).toBe(`${provider}: Today`);
        translator!.stop();
      }
      // bb's own group of that kind: its words around the path.
      start(list(group(provider, [pluginRow("path", provider, icon(iconName), "Plan")])));
      expect(byId("heading").textContent).toBe(bbText(provider));
      expect(byId("path").getAttribute("title")).toBe(bbText(`${provider}: Atlas`).replace("Atlas", "Plan"));
    });

    it("reads the group anew when a row loses its hint", async () => {
      start(
        list(
          group("Tasks", [
            pluginRow("task", "Tasks", icon("ListTodo"), "Plan", `Today${DOT}Done`),
            pluginRow("other", "Tasks", icon("Zap"), "Today"),
          ]),
        ),
      );
      expect(byId("heading").textContent).toBe("Tasks");
      byId("other").remove();
      await settle();
      expect(byId("heading").textContent).toBe(bbText("Tasks"));
      byId("task").insertAdjacentHTML("afterend", pluginRow("other", "Tasks", icon("Zap"), "Today"));
      await settle();
      expect(byId("heading").textContent).toBe("Tasks");
      // The odd row stays but loses its hint: no longer a row bb gave a hint.
      byId("other").removeAttribute("title");
      await settle();
      expect(byId("task").getAttribute("title")).toBe(around("Tasks", "Plan"));
      expect(byId("heading").textContent).toBe(bbText("Tasks"));
    });

    it("keeps a hint whose provider is not the group's heading", () => {
      start(list(group("Tasks", [pluginRow("row", "Docs", icon("ListTodo"), "Plan", `Today${DOT}Done`)])));
      expect(byId("row").getAttribute("title")).toBe("Docs: Plan");
      expect(byId("row-subtitle").textContent).toBe(`Today${DOT}Done`);
    });

    it("reads bb's own headings beside a provider's", () => {
      start(
        list(
          group("Projects", [row("project", icon("Folder"), "Plan", "Project: Plan")], "projects"),
          group("Notes", [pluginRow("note", "Notes", icon("Zap"), "Plan")], "notes"),
          group("Tasks", [pluginRow("task", "Tasks", icon("ListTodo"), "Plan")], "tasks"),
        ),
      );
      expect(byId("projects").textContent).toBe(bbText("Projects"));
      expect(byId("notes").textContent).toBe("Notes");
      expect(byId("tasks").textContent).toBe(bbText("Tasks"));
    });

    it("lets the user's own entry for the whole hint win, the label kept", () => {
      start(list(group("Tasks", [pluginRow("row", "Tasks", icon("ListTodo"), "Today", `Plan${DOT}Done`)])), {
        "Tasks: Today": "My day",
      });
      expect(byId("row").getAttribute("title")).toBe("My day");
      expect(byId("row-label").textContent).toBe("Today");
    });

    it("leaves the same shapes outside the menu to the usual reading", () => {
      start(`<div>${group("Notes", [pluginRow("row", "Tasks", icon("Zap"), "Plan", "Done")])}</div>`);
      expect(byId("row-label").textContent).toBe(bbText("Plan"));
      expect(byId("row-subtitle").textContent).toBe(bbText("Done"));
    });
  });

  describe("a command's row in the / menu (#313)", () => {
    it("translates the headings", () => {
      start(list(...COMMAND_HEADINGS.map((title, index) => group(title, [commandRow(`row${index}`, icon("Terminal"), "plan")], `h${index}`))));
      COMMAND_HEADINGS.forEach((title, index) => expect(byId(`h${index}`).textContent).toBe(bbText(title)));
    });

    it("translates bb's built-in commands' descriptions, their names kept", () => {
      start(
        list(
          group(
            "Commands",
            BUILT_IN_COMMANDS.map(([name, description]) => commandRow(name, icon("Terminal"), name, description)),
          ),
        ),
      );
      for (const [name, description] of BUILT_IN_COMMANDS) {
        expect(byId(`${name}-label`).textContent).toBe(name);
        expect(byId(`${name}-description`).textContent).toBe(bbText(description));
        expect(byId(name).getAttribute("title")).toBe(bbText(description));
      }
    });

    it.each(LABEL_LIKE)("keeps a command's name %j in every group, with and without a description", (name) => {
      start(
        list(
          group("Commands", [
            commandRow("bare", icon("Terminal"), name),
            commandRow("plan", icon("ListTodo"), name, null, "<goal>"),
            commandRow("goal", icon("Target"), name, "Hand off to a new thread"),
          ]),
          group("Skills", [commandRow("skill", icon("Zap"), name, "Settings"), commandRow("plugin", assetIcon("Puzzle"), name)], "skills"),
          group("User commands", [commandRow("user", icon("Terminal"), name, "Settings", "[file]")], "user"),
        ),
      );
      for (const id of ["bare", "plan", "goal", "skill", "plugin", "user"]) expect(byId(`${id}-label`).textContent, id).toBe(name);
      // A hint that is the name: kept.
      expect(byId("bare").getAttribute("title")).toBe(name);
      expect(byId("plan").getAttribute("title")).toBe(name);
      expect(byId("plugin").getAttribute("title")).toBe(name);
      expect(byId("goal").getAttribute("title")).toBe(bbText("Hand off to a new thread"));
    });

    it.each([
      ["Skills", "Zap"],
      ["Skills", "Puzzle"],
      ["Project commands", "Terminal"],
      ["User commands", "Terminal"],
    ])("keeps a description and an argument hint in %j (%s) as written, also in its hint", (title, iconName) => {
      start(
        list(
          group(
            title,
            LABEL_LIKE.map((word, index) => commandRow(`row${index}`, icon(iconName), `cmd-${index}`, word, `[${word}]`)),
          ),
          group(
            "Commands",
            [commandRow("builtin", icon("Terminal"), "compact", "Compact context")],
            "commands",
          ),
        ),
      );
      LABEL_LIKE.forEach((word, index) => {
        expect(byId(`row${index}-description`).textContent).toBe(word);
        expect(byId(`row${index}-argument`).textContent).toBe(`[${word}]`);
        expect(byId(`row${index}`).getAttribute("title")).toBe(word);
      });
      expect(byId("heading").textContent).toBe(bbText(title));
      expect(byId("builtin-description").textContent).toBe(bbText("Compact context"));
    });

    it("tells the groups of a virtualized list (more than 24 commands) by their headings", () => {
      // 30 skills and 26 commands, scrolled to where the skills end, the
      // selected row in view: the rows bb renders there (#372: all 56 took
      // up to 3.4 s on a busy host).
      const skills = Array.from({ length: 8 }, (_, index) =>
        commandRow(`skill${22 + index}`, icon("Zap"), `skill-${22 + index}`, "Settings"),
      );
      const commands = Array.from({ length: 6 }, (_, index) =>
        commandRow(`cmd${index}`, icon("Terminal"), `cmd-${index}`, "Hand off to a new thread"),
      );
      start(list(virtualGroup("Skills", skills, "skills", 30, 22), virtualGroup("Commands", commands, "commands", 26)));
      expect(byId("skills").textContent).toBe(bbText("Skills"));
      expect(byId("commands").textContent).toBe(bbText("Commands"));
      expect(byId("skill22-label").textContent).toBe("skill-22");
      expect(byId("skill29-description").textContent).toBe("Settings");
      expect(byId("skill29").getAttribute("title")).toBe("Settings");
      expect(byId("cmd5-label").textContent).toBe("cmd-5");
      expect(byId("cmd5-description").textContent).toBe(bbText("Hand off to a new thread"));
      expect(byId("cmd5").getAttribute("title")).toBe(bbText("Hand off to a new thread"));
    });

    it("reads a row anew when bb renders a skill's details or names it so in place", async () => {
      start(list(group("Skills", [commandRow("row", icon("Zap"), "review")])));
      byId("row-label").insertAdjacentHTML(
        "afterend",
        `<span class="flex min-w-0 flex-1 items-center gap-1.5"><span id="row-description" class="max-w-max flex-1 truncate text-subtle-foreground">Settings</span></span>`,
      );
      byId("row").setAttribute("title", "Settings");
      await settle();
      expect(byId("row-description").textContent).toBe("Settings");
      expect(byId("row").getAttribute("title")).toBe("Settings");
      byId("row-label").textContent = "Plan";
      await settle();
      expect(byId("row-label").textContent).toBe("Plan");
    });

    it("reads a description that reads as the command's name as a description", () => {
      start(
        list(
          group("Skills", [commandRow("skill", icon("Zap"), "review", "review"), commandRow("bare", icon("Zap"), "review")], "skills"),
          group("Commands", [commandRow("builtin", icon("Terminal"), "Settings", "Settings")], "commands"),
        ),
        { review: "Проверить" },
      );
      // A skill's: its author's words, but for the user's own entry for the whole hint (#191).
      expect(byId("skill-label").textContent).toBe("review");
      expect(byId("skill-description").textContent).toBe("review");
      expect(byId("skill").getAttribute("title")).toBe("Проверить");
      // Without a description the hint is the name.
      expect(byId("bare").getAttribute("title")).toBe("review");
      // bb's built-in command's: read as its description is.
      expect(byId("builtin-label").textContent).toBe("Settings");
      expect(byId("builtin-description").textContent).toBe(bbText("Settings"));
      expect(byId("builtin").getAttribute("title")).toBe(bbText("Settings"));
    });

    it("lets the user's own entry for a skill's whole description win in its hint", () => {
      start(list(group("Skills", [commandRow("row", icon("Zap"), "review", "Review the plan")])), {
        "Review the plan": "Plan prüfen",
      });
      expect(byId("row").getAttribute("title")).toBe("Plan prüfen");
      expect(byId("row-description").textContent).toBe("Review the plan");
    });

    it("leaves a command's row outside the menu to the usual reading", () => {
      const name = translated[0]!;
      start(`<div>${group("Skills", [commandRow("row", icon("Zap"), name, "Settings")])}</div>`);
      expect(byId("row-label").textContent).toBe(bbText(name));
      expect(byId("row-description").textContent).toBe(bbText("Settings"));
    });
  });
});
