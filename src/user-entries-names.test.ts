// @vitest-environment jsdom
/**
 * The user's own entries on hints that hold a name (#191). A hint around a
 * name a person gave (a sidebar group's header, a machine's row in
 * Settings → Machines, the concurrency limit's field "<machine> thread
 * limit", the answer field "<short label> answer", the link over a
 * thread's row) is translated around that name only: bb's own entry for
 * the whole hint never reads it ("Collapse Threads section" of a section
 * named "Threads"). The user's own entry for the whole hint means that
 * label everywhere, so it wins there; the name inside is never translated
 * by an entry of its own, the user's included. In every language of the
 * registry.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain } from "./explain.js";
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
const hint = (id: string) => byId(id).getAttribute("aria-label");

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

/** The header of a section's, a project's or a machine's group in the sidebar (bb 0.52). */
function groupHeader(kind: "project" | "machine" | "section", name: string, id: string) {
  const labels =
    kind === "section"
      ? [`Collapse ${name} section`, `New thread in ${name} section`, `${name} section actions`]
      : [`Collapse ${name} section`, `New thread in ${name}`, `${name} actions`];
  const header =
    `<div data-sidebar-sticky-group="" data-sidebar-rename-row=""${kind === "section" ? ` data-sidebar-section-id="${id}"` : ""}>` +
    `<div role="button" data-sidebar="group-label"><span><span id="${id}-name" title="${escape(name)}">${escape(name)}</span>` +
    `<button type="button" id="${id}-toggle" aria-label="${escape(labels[0]!)}"></button></span>` +
    `<span data-sidebar-row-controls=""><button type="button" id="${id}-new" aria-label="${escape(labels[1]!)}"></button>` +
    `<button type="button" id="${id}-menu" aria-label="${escape(labels[2]!)}"></button></span></div></div>`;
  if (kind === "project") return `<div data-sidebar-project-id="${id}">${header}</div>`;
  if (kind === "machine") return `<div data-sidebar-visibility-group="machine:${id}">${header}</div>`;
  return header;
}

/** A project's group with the tooltip of its new-thread button open, and the group's touch sheet. */
const projectGroupWithTooltipAndSheet = (name: string) =>
  `<div data-sidebar-project-id="proj_1"><div data-sidebar-sticky-group="" data-sidebar-rename-row="">` +
  `<div role="button" data-sidebar="group-label"><span><span title="${escape(name)}">${escape(name)}</span></span>` +
  `<span data-sidebar-row-controls=""><button type="button" id="p-new" aria-label="New thread in ${escape(name)}"` +
  ` data-state="delayed-open" aria-describedby="radix-_r_1i_"></button>` +
  `<button type="button" id="p-menu" aria-label="${escape(name)} actions"></button></span></div></div></div>` +
  `<div data-radix-popper-content-wrapper=""><div data-side="bottom" data-state="delayed-open" role="tooltip" id="radix-_r_1i_"` +
  ` data-bb-plugin="thread-list"><span id="tooltip">New thread in ${escape(name)}</span></div></div>` +
  `<div data-bb-portaled-overlay="" data-bb-plugin="thread-list" aria-hidden="false" aria-labelledby="_r_1v_" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1">` +
  `<h2 id="_r_1v_">${escape(name)} actions</h2><div id="sheet-menu" aria-label="${escape(name)} actions">` +
  `<a href="/settings/projects/proj_1" role="menuitem"><svg aria-hidden="true"></svg>Project settings</a></div></div>`;

const ICON = `<svg data-icon="machine:desktop:linux" data-icon-root="" aria-hidden="true"></svg>`;

/** Settings → Machines: a machine's row (bb 0.52), its MachineLabel, its menu. */
const machineRow = (name: string) =>
  `<div data-machine-row=""><a id="m-open" aria-label="Open ${escape(name)}" href="/settings/machines/host_1"><div>` +
  `<div class="flex"><span class="inline-flex">${ICON}<span id="m-name" class="truncate">${escape(name)}</span></span>` +
  `<span>This machine</span></div><div><span>Online</span></div></div></a>` +
  `<div><button type="button" id="m-menu" aria-label="${escape(name)} actions"></button></div></div>`;

/**
 * Settings → Plugins → Concurrency limit (bb 0.52): the overall row, then
 * "Host limits" with a machine's row and its field "<name> thread limit".
 */
const concurrencyPage = (name: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="concurrency-limit" class="contents"><div class="w-full space-y-5">` +
  `<div class="rounded-lg border px-4 py-3.5"><div role="list" class="@container/settings-list divide-y">` +
  `<div role="listitem" class="text-sm py-2.5"><div class="grid items-center gap-x-3"><div class="min-w-0 break-words">` +
  `<span class="text-foreground font-medium">Overall limit</span></div><div data-settings-control="" class="flex items-center gap-2">` +
  `<input id="overall-input" aria-label="Overall thread limit" class="w-28" inputmode="numeric" type="number"></div></div></div>` +
  `</div></div><div class="space-y-3"><div class="space-y-1"><h3 class="text-xs font-medium">Host limits</h3></div>` +
  `<div class="rounded-lg border px-4 py-3.5"><div role="list" aria-label="Host limits" class="@container/settings-list divide-y">` +
  `<div role="listitem" class="text-sm py-2.5"><div class="grid items-center gap-x-3"><div class="min-w-0 break-words">` +
  `<span id="host-name" class="text-foreground font-medium">${escape(name)}</span></div>` +
  `<div data-settings-control="" class="flex items-center gap-2"><input id="host-input" aria-label="${escape(name)} thread limit"` +
  ` class="w-28" inputmode="numeric" type="number"></div></div></div></div></div></div></div></div>`;

/** A thread's row in the sidebar (bb 0.52): the empty link over it, then the title. */
const threadRow = (title: string) =>
  `<div data-sidebar-rename-row=""><span class="relative flex min-w-0 flex-1">` +
  `<a id="t-link" href="/threads/t1" data-sidebar-thread-id="t1" aria-label="Open ${escape(title)}" class="absolute inset-0"></a>` +
  `<span class="contents"><span class="relative flex min-w-0 items-center">` +
  `<span id="t-title" class="bb-thread-title" title="${escape(title)}"><span class="truncate whitespace-pre">${escape(title)}</span></span>` +
  `</span></span></span></div>`;

/** A question card's answer field, the question's short label in its hint. */
const answerField = (label: string) =>
  `<section data-testid="user-question-banner"><div data-question-tabs=""><div><button type="button" aria-pressed="true">` +
  `<span>${escape(label)}</span></button></div></div><fieldset>` +
  `<textarea id="answer" aria-label="${escape(label)} answer" placeholder="Type your own answer…"></textarea></fieldset></section>`;

/** The user's own translation of `english` in these tests: unlike anything shipped. */
const mine = (english: string) => `⟪${english}⟫`;
const entriesOf = (...keys: string[]) => Object.fromEntries(keys.map((key) => [key, mine(key)]));

describe.each(REGISTRY)("the user's own entries on hints with a name in %s (#191)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      nameHints: hints,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  it("has bb's own entries for the hints the names read like", () => {
    for (const key of ["Collapse Threads section", "Threads actions", "New thread in Threads", "Overall thread limit", "Open settings"]) {
      expect(exact(key), key).not.toBeNull();
    }
  });

  describe("a section named \"Threads\" in the sidebar", () => {
    const markup = groupHeader("section", "Threads", "s");

    it("never takes bb's entry for bb's own group", () => {
      start(markup);
      // The template with the name as written; in a language whose
      // glossary keeps "Threads" English that reads as bb's entry does.
      expect(hint("s-toggle")).toBe(templates.translate("Collapse Threads section"));
      expect(hint("s-toggle")).toContain("Threads");
    });

    it("takes the user's own entry for the whole hint", () => {
      start(markup, entriesOf("Collapse Threads section", "New thread in Threads section", "Threads section actions"));
      expect(hint("s-toggle")).toBe(mine("Collapse Threads section"));
      expect(hint("s-new")).toBe(mine("New thread in Threads section"));
      expect(hint("s-menu")).toBe(mine("Threads section actions"));
      expect(byId("s-name").textContent).toBe("Threads");
    });

    it("keeps the hint English where the user's entry keeps it English", () => {
      start(markup, { "Collapse Threads section": "Collapse Threads section" });
      expect(hint("s-toggle")).toBe("Collapse Threads section");
    });

    it("never takes the user's entry for the name alone, in the header or in its hints", () => {
      start(markup, { Threads: mine("Threads") });
      expect(byId("s-name").textContent).toBe("Threads");
      for (const id of ["s-toggle", "s-new", "s-menu"]) expect(hint(id), id).not.toContain(mine("Threads"));
      expect(hint("s-toggle")).toBe(templates.translate("Collapse Threads section"));
    });
  });

  describe("a project's group in the sidebar", () => {
    it("never takes bb's entry for bb's own group on a project named \"Threads\"", () => {
      start(groupHeader("project", "Threads", "p"));
      expect(hint("p-menu")).toBe(hints.translate("group", "Threads actions", "Threads"));
      expect(hint("p-new")).toBe(hints.translate("group", "New thread in Threads", "Threads"));
    });

    it("takes the user's own entry for a whole hint, on the button, its tooltip and the touch sheet", () => {
      const user = entriesOf("New thread in Acme", "Acme actions");
      start(projectGroupWithTooltipAndSheet("Acme"), user);
      expect(hint("p-new")).toBe(mine("New thread in Acme"));
      expect(hint("p-menu")).toBe(mine("Acme actions"));
      expect(byId("tooltip").textContent).toBe(mine("New thread in Acme"));
      expect(byId("_r_1v_").textContent).toBe(mine("Acme actions"));
      expect(hint("sheet-menu")).toBe(mine("Acme actions"));
    });

    it("keeps its name hints without the user's entry", () => {
      start(projectGroupWithTooltipAndSheet("Acme"), entriesOf("Something else"));
      expect(hint("p-new")).toBe(hints.translate("group", "New thread in Acme", "Acme"));
      expect(byId("tooltip").textContent).toBe(hints.translate("group", "New thread in Acme", "Acme"));
      expect(byId("_r_1v_").textContent).toBe(hints.translate("group", "Acme actions", "Acme"));
    });

    it("takes the user's entry when it comes for a hint bb changes later", async () => {
      start(groupHeader("project", "Acme", "p"), entriesOf("Atlas actions"));
      expect(hint("p-menu")).toBe(hints.translate("group", "Acme actions", "Acme"));
      byId("p-menu").setAttribute("aria-label", "Atlas actions");
      await settle();
      expect(hint("p-menu")).toBe(mine("Atlas actions"));
    });
  });

  describe("a machine's group in the sidebar and its row in Settings → Machines", () => {
    const markup = groupHeader("machine", "Atlas", "host_1") + machineRow("Atlas");
    const keys = ["Collapse Atlas section", "New thread in Atlas", "Atlas actions", "Open Atlas"];

    it("takes the user's own entries for the whole hints", () => {
      start(markup, entriesOf(...keys));
      expect(hint("host_1-toggle")).toBe(mine("Collapse Atlas section"));
      expect(hint("host_1-new")).toBe(mine("New thread in Atlas"));
      expect(hint("host_1-menu")).toBe(mine("Atlas actions"));
      expect(hint("m-open")).toBe(mine("Open Atlas"));
      expect(hint("m-menu")).toBe(mine("Atlas actions"));
      expect(byId("m-name").textContent).toBe("Atlas");
    });

    it("translates them around the name without the user's entries", () => {
      start(markup);
      expect(hint("host_1-menu")).toBe(hints.translate("group", "Atlas actions", "Atlas"));
      expect(hint("m-open")).toBe(hints.translate("machine", "Open Atlas", "Atlas"));
      expect(hint("m-menu")).toBe(hints.translate("machine", "Atlas actions", "Atlas"));
    });

    it("never takes bb's entry for bb's own group on a machine named \"Threads\"", () => {
      start(groupHeader("machine", "Threads", "host_2") + machineRow("Threads"));
      expect(hint("host_2-toggle")).toBe(templates.translate("Collapse Threads section"));
      expect(hint("host_2-menu")).toBe(hints.translate("group", "Threads actions", "Threads"));
      expect(hint("m-menu")).toBe(hints.translate("machine", "Threads actions", "Threads"));
    });
  });

  describe("the concurrency limit's field of a machine", () => {
    it("keeps \"Atlas thread limit\" English where the user's entry says so (the issue's example)", () => {
      start(concurrencyPage("Atlas"), { "Atlas thread limit": "Atlas thread limit" });
      expect(hint("host-input")).toBe("Atlas thread limit");
      expect(byId("host-name").textContent).toBe("Atlas");
    });

    it("takes the user's own words for it", () => {
      start(concurrencyPage("Atlas"), entriesOf("Atlas thread limit"));
      expect(hint("host-input")).toBe(mine("Atlas thread limit"));
    });

    it("reads the name by the template without the user's entry", () => {
      start(concurrencyPage("Atlas"));
      expect(hint("host-input")).not.toBe("Atlas thread limit");
      expect(hint("host-input")).toContain("Atlas");
    });

    it("never takes bb's \"Overall thread limit\" for a machine named \"Overall\", the user's own entry for it everywhere", () => {
      start(concurrencyPage("Overall"));
      expect(hint("host-input")).not.toBe(exact("Overall thread limit"));
      expect(hint("host-input")).toContain("Overall");
      expect(hint("overall-input")).toBe(exact("Overall thread limit"));
      translator!.stop();
      start(concurrencyPage("Overall"), entriesOf("Overall thread limit"));
      expect(hint("host-input")).toBe(mine("Overall thread limit"));
      expect(hint("overall-input")).toBe(mine("Overall thread limit"));
    });
  });

  describe("the link over a thread's row and the answer field of a question", () => {
    it("never take bb's entry for the whole hint", () => {
      start(threadRow("settings") + answerField("Submit"));
      expect(hint("t-link")).not.toBe(exact("Open settings"));
      expect(hint("t-link")).toContain("settings");
      expect(hint("answer")).not.toBe(exact("Submit answer"));
    });

    it("take the user's own entry for the whole hint", () => {
      start(threadRow("settings") + answerField("Submit"), entriesOf("Open settings", "Submit answer"));
      expect(hint("t-link")).toBe(mine("Open settings"));
      expect(hint("answer")).toBe(mine("Submit answer"));
      expect(byId("t-title").textContent).toBe("settings");
    });

    it("take it as any label is read: whitespace folded, a trailing mark kept aside", () => {
      const user = entriesOf("Open settings", "Open QA Notes");
      start(threadRow("settings?"), user);
      expect(hint("t-link")).toBe(`${mine("Open settings")}?`);
      translator?.stop();
      start(threadRow("QA\n  Notes"), user);
      expect(hint("t-link")).toBe(mine("Open QA Notes"));
      expect(byId("t-title").textContent).toBe("QA\n  Notes");
    });
  });

  it("gives every hint bb's English back when translation is turned off", () => {
    const markup = groupHeader("section", "Threads", "s") + machineRow("Atlas") + concurrencyPage("Atlas");
    const tr = start(markup, entriesOf("Collapse Threads section", "Open Atlas", "Atlas thread limit"));
    tr.stop();
    translator = null;
    expect(hint("s-toggle")).toBe("Collapse Threads section");
    expect(hint("m-open")).toBe("Open Atlas");
    expect(hint("host-input")).toBe("Atlas thread limit");
  });

  it("lists no name hint in `bb i18n translate` for a text the user's entries have", () => {
    expect(explain(locale, "Atlas actions").nameHints?.length).toBeGreaterThan(0);
    const user = explain(locale, "Atlas actions", entriesOf("Atlas actions"));
    expect(user.source).toBe("user");
    expect(user.translation).toBe(mine("Atlas actions"));
    expect(user.nameHints).toBeUndefined();
    // An entry for another text leaves them.
    expect(explain(locale, "Atlas actions", entriesOf("Open Atlas")).nameHints?.length).toBeGreaterThan(0);
  });
});
