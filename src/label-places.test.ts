// @vitest-environment jsdom
/**
 * #375, part 1, on bb 0.52.0's markup in every language: the labels bb
 * builds around one free value in a few common words, read only in their
 * places of the table (name-hints.ts `LABEL_PLACES`), the value read from
 * the label and kept as written:
 *
 * - the Plugins page: the install dialog's title and button, the update
 *   dialog's version and the day an update failed, a plugin's update badge
 *   and its tooltip;
 * - Settings → AI services: bb's "Automatic" pick;
 * - the composer: the notice of a machine provider that needs
 *   configuration, the machine picker's set-up option;
 * - the Git plugin's paused worktree, GitHub PR Status's badges.
 *
 * The same words anywhere else (an agent's, a person's) stay as written; a
 * name that reads like bb's words stays the name; a place is the place's
 * only where bb's words beside it tell it, also when they come, change or
 * go later; a translation of ours that bb moves out of its place gets its
 * English back; the user's own entry wins.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain } from "./explain.js";
import { LABEL_PLACES, readLabel, toldHolds, toldOf, type LabelPlace, type NamePlace } from "./name-hints.js";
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

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** Names that read like bb's words: a label, an exact entry with the place's words, another template's start or end. */
const NAMES: readonly string[] = [
  "Settings",
  "Machine",
  "from source",
  "Open workspace in QA",
  "README (empty)",
  "Install",
  "QA?",
];

/**
 * The dialog that installs a plugin from the catalog (ToolsView `Yr`, `Wr`):
 * the title, bb's description (`Ur`), the source field's area, the footer
 * with "Cancel" and the button that installs.
 */
const installDialog = (title: string, description: string | null, button: string) =>
  `<div role="dialog" id="dialog" aria-labelledby="dlg-title" aria-describedby="dlg-desc" data-state="open" class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg sm:max-w-md">` +
  `<div id="dlg-header" class="flex flex-col space-y-1.5 text-left">` +
  `<h2 id="dlg-title" class="text-base font-semibold leading-none tracking-tight">${escape(title)}</h2>` +
  (description === null ? "" : `<p id="dlg-desc" class="text-sm text-muted-foreground">${escape(description)}</p>`) +
  `</div><div class="space-y-3"></div>` +
  `<div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">` +
  `<button type="button" id="dlg-cancel">Cancel</button>` +
  `<button type="button" id="dlg-install" aria-busy="false">${escape(button)}</button></div>` +
  `<button type="button" class="absolute right-4 top-4"><svg data-icon="X"></svg><span class="sr-only">Close</span></button></div>`;

/** The dialog that updates a plugin (ToolsView `ps`): the title in five texts, the version it runs. */
const updateDialog = (plugin: string, version: string, current: string) =>
  `<div role="dialog" aria-labelledby="up-title" aria-describedby="up-desc" data-state="open">` +
  `<div class="flex flex-col space-y-1.5 text-left">` +
  `<h2 id="up-title" class="text-base font-semibold leading-none tracking-tight">Update ${escape(plugin)} to ${escape(version)}?</h2>` +
  `<p id="up-desc" class="text-sm text-muted-foreground">${escape(current)}</p></div>` +
  `<div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button">Cancel</button><button type="button">Update</button></div></div>`;

/** The same dialog after an update failed: bb's title, the day it failed. */
const failedDialog = (title: string, failed: string) =>
  `<div role="dialog" aria-labelledby="fail-title" aria-describedby="fail-desc" data-state="open">` +
  `<div class="flex flex-col space-y-1.5 text-left">` +
  `<h2 id="fail-title" class="text-base font-semibold leading-none tracking-tight">${escape(title)}</h2>` +
  `<p id="fail-desc" class="text-sm text-muted-foreground">${escape(failed)}</p></div></div>`;

/** A plugin's update badge (ToolsView `ds`) and, while it is hovered, Radix's tooltip that repeats its hint. */
const updateBadge = (hint: string, tooltip = true) =>
  `<button type="button" id="badge" aria-label="${escape(hint)}" class="inline-flex items-center justify-center size-7 shrink-0 rounded-full"` +
  `${tooltip ? ' data-state="delayed-open" aria-describedby="radix-_r_7_"' : ""}><svg data-icon="Download" aria-hidden="true" class="size-4"></svg></button>` +
  (tooltip
    ? `<div data-radix-popper-content-wrapper=""><div data-side="top" data-state="delayed-open" role="tooltip" id="radix-_r_7_">${escape(hint)}</div></div>`
    : "");

/** Settings → AI services, the menu of a task's choices (PluginChoiceSettings `z`, SettingsView `Oa`). */
const servicesMenu = (choices: readonly (readonly [string, string])[]) =>
  `<div role="menu" aria-orientation="vertical" data-state="open" class="w-72">` +
  choices
    .map(
      ([title, description], index) =>
        `<div role="menuitem" id="choice-${index}" class="flex items-start gap-2"><span class="flex min-w-0 flex-col">` +
        `<span class="truncate font-medium text-foreground">${escape(title)}</span>` +
        `<span id="choice-${index}-desc" class="whitespace-normal break-words text-xs text-muted-foreground">${escape(description)}</span></span>` +
        `<svg data-icon="Check" class="ml-auto mt-0.5"></svg></div>`,
    )
    .join("") +
  `</div>`;

/**
 * The composer's notice of a machine provider whose plugin needs
 * configuration (root-compose `fo` in a `Kt` section): the title, the
 * description, the button "Configure " + the provider (two texts).
 */
const setupNotice = (title: string, description: string, provider: string | null) =>
  `<section id="notice" aria-label="${escape(title)}" class="@container overflow-hidden">` +
  `<div role="alert" class="flex flex-col gap-2 px-3 py-2.5 @md:flex-row @md:items-center @md:gap-3">` +
  `<div class="flex min-w-0 flex-1 items-start gap-2"><svg data-icon="AlertTriangle" aria-hidden="true"></svg><div class="min-w-0">` +
  `<p id="notice-title" class="text-xs font-medium text-foreground">${escape(title)}</p>` +
  `<p id="notice-desc" class="mt-0.5 text-xs leading-snug text-subtle-foreground">${escape(description)}</p></div></div>` +
  (provider === null
    ? ""
    : `<div class="min-w-0 shrink-0 [&>button]:w-full"><button type="button" id="notice-button" class="h-8 shrink-0 px-3">Configure ${escape(provider)}</button></div>`) +
  `</div></section>`;

/** The composer's machine picker (root-compose `$s`, `ec`): a machine's group with the option that sets the project up there. */
const machineGroup = (heading: string, option: string) =>
  `<div cmdk-group="" role="presentation" class="overflow-hidden p-1">` +
  `<div cmdk-group-heading="" aria-hidden="true"><span class="flex items-center gap-1.5"><span aria-hidden="true" class="size-1.5 rounded-full bg-success"></span>` +
  `<span id="heading" class="min-w-0 truncate">${escape(heading)}</span></span></div>` +
  `<div cmdk-group-items="" role="group">` +
  `<div cmdk-item="" role="option" data-value="setup:host_1" aria-selected="false" class="flex items-start justify-between gap-3 whitespace-normal">` +
  `<span class="flex min-w-0 flex-1 gap-2 items-start"><svg data-icon="Plus"></svg><span class="flex min-w-0 flex-col">` +
  `<span id="setup" class="whitespace-normal break-words text-xs">${escape(option)}</span></span></span>` +
  `<svg data-icon="Check" class="shrink-0 opacity-0"></svg></div></div></div>`;

/** The Git plugin's Diff tab of a worktree on a paused machine (bb--git `gu`). */
const pausedWorktree = (first: string, second = "bb reads this worktree's changes once the machine is resumed.") =>
  `<div data-bb-plugin-root="" data-bb-plugin="bb--git"><div class="h-px"></div>` +
  `<div role="status" class="rounded-md border border-dashed m-4 rounded-lg"><div class="flex flex-col items-center gap-2 text-center">` +
  `<span id="paused">${escape(first)}</span><span id="paused-why" class="text-muted-foreground">${escape(second)}</span>` +
  `<button type="button">Resume machine</button></div></div></div>`;

/** GitHub PR Status: a pull request's status in the list (`_e`) and its next step (`ct`), in the plugin's root. */
const pullRequest = (status: string, next: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="bb--github-pr-status">` +
  `<span data-pull-request-line="12" class="flex min-w-0 flex-1 items-center gap-2"><span class="shrink-0 font-mono tabular-nums">#12</span>` +
  `<span id="pr-title" class="min-w-0 truncate text-muted-foreground">${escape(next)}</span></span>` +
  `<span id="status" data-pull-request-status="" class="shrink-0 whitespace-nowrap text-destructive-text">${escape(status)}</span>` +
  `<span class="flex min-w-0 items-center gap-1 text-destructive-text"><span id="next" class="min-w-0 truncate">${escape(next)}</span></span></div>`;

describe("the table of places (#375)", () => {
  it("lists each place's shapes valid, and tells each place by an element of its own", () => {
    for (const row of LABEL_PLACES as readonly LabelPlace[]) {
      expect(row.shapes.length, row.place).toBeGreaterThan(0);
      expect(() => document.querySelector(row.element), row.element).not.toThrow();
      for (const told of toldOf(row)) {
        expect(() => document.querySelector(told.scope)).not.toThrow();
        expect(() => document.body.querySelector(told.at)).not.toThrow();
      }
    }
  });

  it("reads a value by one shape's words one way, of the row's kind", () => {
    const row = (shapes: readonly string[], value?: LabelPlace["value"]): LabelPlace => ({
      place: "test",
      where: "",
      shapes,
      holds: ["text"],
      element: "p",
      ...(value === undefined ? {} : { value }),
    });
    // Two shapes that read the same label leave it English (#375, part 3).
    expect(readLabel(row(["Configure {name}", "Configure {name}."]), "Configure Pi.")).toBeNull();
    expect(readLabel(row(["Configure {name}", "Configure {name}."]), "Configure Pi")).toEqual({ shape: "Configure {name}", names: ["Pi"] });
    expect(readLabel(row(["{name} is not running: {name2}", "{name} is incompatible"]), "A is not running: B is incompatible")).toBeNull();
    expect(readLabel(row(["Currently {name}"], "version"), "Currently 1.4.0")).toEqual({ shape: "Currently {name}", names: ["1.4.0"] });
    expect(readLabel(row(["Currently {name}"], "version"), "Currently v2.0.0-beta.1")?.names).toEqual(["v2.0.0-beta.1"]);
    expect(readLabel(row(["Currently {name}"], "version"), "Currently investigating")).toBeNull();
    expect(readLabel(row(["Failed on {name}."], "date"), "Failed on Dec 23, 2026.")?.names).toEqual(["Dec 23, 2026"]);
    expect(readLabel(row(["Failed on {name}."], "date"), "Failed on Monday.")).toBeNull();
    expect(readLabel(row(["{name} is paused"]), "Studio\nis paused")).toBeNull();
  });

  it("holds bb's words beside a label with the label's own value", () => {
    expect(toldHolds("Install {name}?", ["Acme"], "Install Acme?")).toBe(true);
    expect(toldHolds("Install {name}?", ["Acme"], "Install Acme Pro?")).toBe(false);
    expect(toldHolds("Install this {} plugin from its listed npm package.", [], "Install this Acme plugin from its listed npm package.")).toBe(true);
    expect(toldHolds("Update {} to {}?", [], "Update Tasks to 1.2.0?")).toBe(true);
    expect(toldHolds("Update {} to {}?", [], "Update to 1.2.0?")).toBe(false);
    expect(toldHolds("{name}", ["a.b"], "axb")).toBe(false);
  });
});

describe.each(REGISTRY)("labels around one free value in their places in %s (#375)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translate = (english: string) => translateValue(dictionary, english, templates);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    translator = null;
    document.body.innerHTML = markup;
    // React writes "Configure " and the provider in two texts (root-compose `Jc`).
    const configure = document.getElementById("notice-button")?.firstChild;
    if (configure?.nodeType === Node.TEXT_NODE) (configure as Text).splitText("Configure ".length);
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
  }

  /** The place's entry around `name`, the name whole. */
  function expectPlaced(output: string | null, place: NamePlace, english: string, name: string) {
    const expected = hints.translate(place, english, name);
    expect(expected, english).not.toBeNull();
    expect(output, english).toBe(expected);
    expect(output, english).toContain(name);
  }

  it.each(NAMES)("titles the install dialog of a plugin %j and its button, the name whole", (name) => {
    start(installDialog(`Install ${name}?`, "Install this Acme plugin from its listed npm package.", `Install ${name}`));
    expectPlaced(byId("dlg-title").textContent, "plugin-install", `Install ${name}?`, name);
    expectPlaced(byId("dlg-install").textContent, "plugin-install", `Install ${name}`, name);
    expect(byId("dlg-desc").textContent).toBe(translate("Install this Acme plugin from its listed npm package."));
  });

  it("titles the dialog of a plugin bb bundles by its name in the language's words, and one from a repository as written", () => {
    start(installDialog("Install Theme Preview?", "Install this plugin, bundled with BB.", "Install Theme Preview"));
    const shown = translate("Theme Preview") ?? "Theme Preview";
    for (const [id, english] of [["dlg-title", "Install Theme Preview?"], ["dlg-install", "Install Theme Preview"]] as const) {
      const expected = hints.translate("bundled-plugin-install", english, "Theme Preview", shown);
      expect(expected, english).not.toBeNull();
      expect(byId(id).textContent, english).toBe(expected);
      expect(byId(id).textContent, english).toContain(shown);
    }
    // A third-party plugin of the same name keeps its name as its author wrote it.
    start(installDialog("Install Theme Preview?", "Install this Acme Labs plugin from its listed source repository.", "Install Theme Preview"));
    expectPlaced(byId("dlg-title").textContent, "plugin-install", "Install Theme Preview?", "Theme Preview");
    expectPlaced(byId("dlg-install").textContent, "plugin-install", "Install Theme Preview", "Theme Preview");
  });

  it("leaves a dialog's title and button that bb's words do not tell", () => {
    // Another dialog with the same words: no description of bb's, or another one.
    start(installDialog("Install the linter?", null, "Install the linter"));
    expect(byId("dlg-title").textContent).toBe(translate("Install the linter?") ?? "Install the linter?");
    expect(byId("dlg-install").textContent).toBe("Install the linter");
    // A button that is not the footer's last is none either.
    start(installDialog("Install Acme?", "Install this Acme Labs plugin from its listed npm package.", "Install Acme").replace('<button type="button" id="dlg-cancel">Cancel</button>', "").replace('aria-busy="false">Install Acme</button>', 'aria-busy="false">Install Acme</button><button type="button">Cancel</button>'));
    expect(byId("dlg-install").textContent).toBe("Install Acme");
    // The button names another plugin than the title: not the place's.
    start(installDialog("Install Acme?", "Install this Acme Labs plugin from its listed npm package.", "Install Other"));
    expectPlaced(byId("dlg-title").textContent, "plugin-install", "Install Acme?", "Acme");
    expect(byId("dlg-install").textContent).toBe("Install Other");
    // bb's own "Add plugin" dialog keeps its exact entries.
    start(installDialog("Add plugin", "Install from npm, a Git repository, or a local path.", "Install plugin"));
    expect(byId("dlg-title").textContent).toBe(dictionary["Add plugin"]);
  });

  it("reads the version a plugin runs and the day an update failed, by the dialog's title", () => {
    start(updateDialog("Tasks", "1.3.0", "Currently 1.2.0"));
    expectPlaced(byId("up-desc").textContent, "plugin-update", "Currently 1.2.0", "1.2.0");
    start(failedDialog("Update failed", "Failed on Dec 23, 2026."));
    expectPlaced(byId("fail-desc").textContent, "plugin-update", "Failed on Dec 23, 2026.", "Dec 23, 2026");
    // A Russian browser's date ends in its own mark: bb's English then ends in two.
    start(failedDialog("Update failed", "Failed on 23 дек. 2026 г.."));
    expectPlaced(byId("fail-desc").textContent, "plugin-update", "Failed on 23 дек. 2026 г..", "23 дек. 2026 г.");
    if (locale === "ru" || locale === "uk") expect(byId("fail-desc").textContent).not.toContain("..");
    // Digits of another script.
    start(failedDialog("Update failed", "Failed on \u0662\u0663 \u062F\u064A\u0633\u0645\u0628\u0631 \u0662\u0660\u0662\u0666."));
    expectPlaced(byId("fail-desc").textContent, "plugin-update", "Failed on \u0662\u0663 \u062F\u064A\u0633\u0645\u0628\u0631 \u0662\u0660\u0662\u0666.", "\u0662\u0663 \u062F\u064A\u0633\u0645\u0628\u0631 \u0662\u0660\u0662\u0666");
  });

  it("leaves a dialog's sentence that is no version, no date or under another title", () => {
    start(updateDialog("Tasks", "1.3.0", "Currently investigating"));
    expect(byId("up-desc").textContent).toBe("Currently investigating");
    start(failedDialog("Update failed", "Failed on Monday."));
    expect(byId("up-desc")).toBeNull();
    expect(byId("fail-desc").textContent).toBe("Failed on Monday.");
    start(failedDialog("Couldn't deploy", "Failed on Dec 23, 2026."));
    expect(byId("fail-desc").textContent).toBe("Failed on Dec 23, 2026.");
    start(failedDialog("Update failed", "Failed on 2 machines."));
    expect(byId("fail-desc").textContent).toBe("Failed on 2 machines.");
    // The plugin's technical details below the header are its own words.
    start(
      failedDialog("Update failed", "Failed on Dec 23, 2026.").replace(
        "</p></div>",
        '</p></div><div class="text-xs"><p id="details">Failed on Dec 24, 2026.</p><p id="details-2">Currently 1.2.0</p></div>',
      ),
    );
    expectPlaced(byId("fail-desc").textContent, "plugin-update", "Failed on Dec 23, 2026.", "Dec 23, 2026");
    expect(byId("details").textContent).toBe("Failed on Dec 24, 2026.");
    expect(byId("details-2").textContent).toBe("Currently 1.2.0");
  });

  it("reads a plugin's update badge and its tooltip by the version", () => {
    start(updateBadge("Update to 1.4.0"));
    expectPlaced(byId("badge").getAttribute("aria-label"), "plugin-update", "Update to 1.4.0", "1.4.0");
    expectPlaced(document.querySelector('[role="tooltip"]')!.textContent, "plugin-update", "Update to 1.4.0", "1.4.0");
    // bb writes no version that is no version there; and another button is no badge.
    start(
      updateBadge("Update to the latest", false) +
        `<button type="button" id="other" aria-label="Update to 1.4.0" class="rounded-full"><svg data-icon="RotateCcw"></svg></button>`,
    );
    expect(byId("badge").getAttribute("aria-label")).toBe("Update to the latest");
    expect(byId("other").getAttribute("aria-label")).toBe("Update to 1.4.0");
  });

  it("names the service bb's Automatic picks, and no service's own words", () => {
    start(
      servicesMenu([
        ["Automatic", "Currently using AI Gateway."],
        ["AI Gateway", "From the ai-gateway-services plugin."],
        ["Automatic", "Currently using the fallback."],
      ]),
    );
    expectPlaced(byId("choice-0-desc").textContent, "ai-service", "Currently using AI Gateway.", "AI Gateway");
    // A service a plugin named "Automatic" and its status message: no first item, no place.
    expect(byId("choice-2-desc").textContent).toBe("Currently using the fallback.");
  });

  it.each(NAMES)("tells that the machine provider %j needs configuration, by its button", (name) => {
    start(setupNotice(`${name} needs configuration`, `${name} needs setting up.`, name));
    expectPlaced(byId("notice-title").textContent, "provider-setup", `${name} needs configuration`, name);
    expectPlaced(byId("notice").getAttribute("aria-label"), "provider-setup", `${name} needs configuration`, name);
    expectPlaced(byId("notice-desc").textContent, "provider-setup", `${name} needs setting up.`, name);
  });

  it("leaves the notice whose button names another provider, and the plugin's own description", () => {
    start(setupNotice("Modal needs configuration", "Add an API token in the plugin's settings.", "Daytona"));
    expect(byId("notice-title").textContent).toBe("Modal needs configuration");
    expect(byId("notice").getAttribute("aria-label")).toBe("Modal needs configuration");
    start(setupNotice("Modal needs configuration", "Add an API token in the plugin's settings.", "Modal"));
    expectPlaced(byId("notice-title").textContent, "provider-setup", "Modal needs configuration", "Modal");
    expect(byId("notice-desc").textContent).toBe(translate("Add an API token in the plugin's settings.") ?? "Add an API token in the plugin's settings.");
  });

  it.each(NAMES)("offers to set the project up on a machine %j, under its heading", (name) => {
    start(machineGroup(name, `Set up on ${name}\u2026`));
    expectPlaced(byId("setup").textContent, "machine-setup", `Set up on ${name}\u2026`, name);
    start(machineGroup(`On ${name}`, `Set up on ${name}\u2026`));
    expectPlaced(byId("setup").textContent, "machine-setup", `Set up on ${name}\u2026`, name);
  });

  it("leaves a set-up option under another machine's heading", () => {
    start(machineGroup("Studio", "Set up on Server\u2026"));
    expect(byId("setup").textContent).toBe("Set up on Server\u2026");
  });

  it.each(NAMES)("tells that the machine %j is paused, by bb's sentence after it", (name) => {
    start(pausedWorktree(`${name} is paused`));
    expectPlaced(byId("paused").textContent, "worktree-paused", `${name} is paused`, name);
  });

  it("keeps a machine named Machine whole, not bb's own sentence", () => {
    start(pausedWorktree("Machine is paused"));
    expectPlaced(byId("paused").textContent, "worktree-paused", "Machine is paused", "Machine");
    if (dictionary["Machine is paused"] !== undefined) expect(byId("paused").textContent).not.toBe(dictionary["Machine is paused"]);
  });

  it("leaves bb's reason of a worktree that is no paused machine's", () => {
    start(pausedWorktree("Docker is paused", "bb reads this worktree's changes once it is available."));
    expect(byId("paused").textContent).toBe("Docker is paused");
  });

  it.each(["main", "release/v2", "schedule", "Settings"])("tells a pull request's base branch %j in its badges", (branch) => {
    start(pullRequest(`Behind ${branch}`, `Conflicts with ${branch}`));
    expectPlaced(byId("status").textContent, "pull-request-status", `Behind ${branch}`, branch);
    expectPlaced(byId("next").textContent, "pull-request-status", `Conflicts with ${branch}`, branch);
    // The pull request's title beside it is the person's.
    expect(byId("pr-title").textContent).toBe(`Conflicts with ${branch}`);
    start(pullRequest("Open", `Behind ${branch}`));
    expectPlaced(byId("next").textContent, "pull-request-status", `Behind ${branch}`, branch);
  });

  it("reads none of these labels where the same words are no such place", () => {
    const words = [
      "Install the linter?",
      "Install pnpm",
      "Currently 3 tests fail",
      "Failed on 2 machines.",
      "Update to 1.4.0",
      "Currently using pnpm.",
      "The cache needs configuration",
      "Docs needs setting up.",
      "Set up on CI\u2026",
      "Docker is paused",
      "Behind schedule",
      "Conflicts with the linter",
    ];
    for (const english of words) expect(translate(english), english).toBeNull();
    start(`<div>${words.map((english, index) => `<p id="free-${index}">${escape(english)}</p>`).join("")}</div>` +
      `<button type="button" id="free-hint" aria-label="Update to 1.4.0"><svg data-icon="Download"></svg></button>`);
    words.forEach((english, index) => expect(byId(`free-${index}`).textContent, english).toBe(english));
    expect(byId("free-hint").getAttribute("aria-label")).toBe("Update to 1.4.0");
  });

  it("gives a label of ours its English back where bb moves it out of its place", async () => {
    start(pausedWorktree("Studio is paused") + `<p id="loose"></p>`);
    const placed = hints.translate("worktree-paused", "Studio is paused", "Studio");
    expect(byId("paused").textContent).toBe(placed);
    const text = byId("paused").firstChild as Text;
    byId("loose").append(text);
    await settle();
    expect(byId("loose").textContent).toBe("Studio is paused");
    byId("paused").append(text);
    await settle();
    expect(byId("paused").textContent).toBe(placed);
  });

  it("reads a label again when bb's words that tell its place come, change or go later", async () => {
    // The description comes after the title, in a batch of its own.
    start(installDialog("Install Acme?", null, "Install Acme"));
    expect(byId("dlg-title").textContent).toBe("Install Acme?");
    const description = document.createElement("p");
    description.id = "dlg-desc";
    description.textContent = "Install this Acme Labs plugin from its listed npm package.";
    byId("dlg-header").append(description);
    await settle();
    const title = hints.translate("plugin-install", "Install Acme?", "Acme");
    expect(byId("dlg-title").textContent).toBe(title);
    // The description changes to words that tell no such dialog: English again.
    (byId("dlg-desc").firstChild as Text).data = "Something else.";
    await settle();
    expect(byId("dlg-title").textContent).toBe("Install Acme?");
    // Back, then gone.
    (byId("dlg-desc").firstChild as Text).data = "Install this Acme Labs plugin from its listed npm package.";
    await settle();
    expect(byId("dlg-title").textContent).toBe(title);
    byId("dlg-desc").remove();
    await settle();
    expect(byId("dlg-title").textContent).toBe("Install Acme?");
  });

  it("reads a label again when the title that tells it comes or goes, whichever bb wrote first", async () => {
    // The title after the button: the button is read again.
    start(installDialog("Add plugin", "Install this Acme Labs plugin from its listed npm package.", "Install Acme"));
    expect(byId("dlg-install").textContent).toBe("Install Acme");
    (byId("dlg-title").firstChild as Text).data = "Install Acme?";
    await settle();
    expectPlaced(byId("dlg-install").textContent, "plugin-install", "Install Acme", "Acme");
    // The machine's heading of the set-up option, later, and another one after.
    start(machineGroup("", "Set up on Studio\u2026"));
    expect(byId("setup").textContent).toBe("Set up on Studio\u2026");
    byId("heading").textContent = "Studio";
    await settle();
    expectPlaced(byId("setup").textContent, "machine-setup", "Set up on Studio\u2026", "Studio");
    byId("heading").textContent = "Server";
    await settle();
    expect(byId("setup").textContent).toBe("Set up on Studio\u2026");
  });

  it("reads a machine's paused worktree again when bb's sentence after it turns", async () => {
    start(pausedWorktree("Studio is paused", "bb reads this worktree's changes once it is available."));
    expect(byId("paused").textContent).toBe("Studio is paused");
    byId("paused-why").textContent = "bb reads this worktree's changes once the machine is resumed.";
    await settle();
    expectPlaced(byId("paused").textContent, "worktree-paused", "Studio is paused", "Studio");
    byId("paused-why").remove();
    await settle();
    expect(byId("paused").textContent).toBe("Studio is paused");
  });

  it("gives a description or a button its English back once its neighbours no longer make it the place's", async () => {
    // The title before the description goes: the description is no title's neighbour any more.
    start(updateDialog("Tasks", "1.3.0", "Currently 1.2.0"));
    expectPlaced(byId("up-desc").textContent, "plugin-update", "Currently 1.2.0", "1.2.0");
    byId("up-title").remove();
    await settle();
    expect(byId("up-desc").textContent).toBe("Currently 1.2.0");
    // A button bb adds after the install button: it is no longer the footer's last.
    start(installDialog("Install Acme?", "Install this Acme Labs plugin from its listed npm package.", "Install Acme"));
    expectPlaced(byId("dlg-install").textContent, "plugin-install", "Install Acme", "Acme");
    const next = document.createElement("button");
    next.textContent = "Details";
    byId("dlg-install").after(next);
    await settle();
    expect(byId("dlg-install").textContent).toBe("Install Acme");
  });

  it("explains a label of a table place as the translator reads it (bb i18n translate)", () => {
    const places = (text: string) => (explain(locale, text).nameHints ?? []).map(({ place, template, name }) => [place, template, name]);
    expect(places("Currently using AI Gateway.")).toEqual([["ai-service", "Currently using {name}.", "AI Gateway"]]);
    expect(places("Currently 1.2.0")).toEqual([["plugin-update", "Currently {name}", "1.2.0"]]);
    expect(places("Currently investigating")).toEqual([]);
    expect(places("Failed on Monday.")).toEqual([]);
    // A plugin bb bundles reads in the language's words, also where a third-party plugin shares its name.
    const shared = [{ name: "Theme Preview", ids: ["acme-theme-preview"], descriptions: [] }];
    const bundled = (explain(locale, "Install Theme Preview?", undefined, shared).nameHints ?? []).find(({ place }) => place === "bundled-plugin-install");
    expect(bundled?.translation).toBe(hints.translate("bundled-plugin-install", "Install Theme Preview?", "Theme Preview", translate("Theme Preview") ?? "Theme Preview"));
  });

  it("lets the user's own entry for the whole label win", () => {
    start(pausedWorktree("Studio is paused"), { "Studio is paused": "Studio schläft" });
    expect(byId("paused").textContent).toBe("Studio schläft");
  });
});
