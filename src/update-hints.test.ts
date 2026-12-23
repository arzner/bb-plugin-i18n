// @vitest-environment jsdom
/**
 * #437, on bb 0.52.0's markup in every language: Settings → Updates names
 * each action button by bb's state and the action in one hint (SettingsView
 * `Fo`: `[Fr[state].label, actionLabel].join(" · ")`), the `aria-label` of
 * the button `Fo` draws (a visible label, "Update") or of `Oo`'s icon
 * button (its tooltip bb's "Retry"). The hint reads piece by piece: the
 * state by its entry, the action by its exact entry, by an entry of the
 * place `update-action` ("Retry {name} on {name2}", "Update {name} to
 * {name2}") or by bb's template, the names as written and bb's " · " kept.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain } from "./explain.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";
import { readUpdateAction, readUpdateHint, UPDATE_ACTION_PLACE, UPDATE_ACTION_SHAPES, UPDATE_STATES } from "./update-hints.js";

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

/** `Fo` with an icon (`Oo` → the icon button with its tooltip): the span around the button. */
const iconAction = (id: string, hint: string) =>
  `<span class="flex min-w-0 items-center gap-1.5"><button type="button" id="${id}" aria-label="${escape(hint)}" aria-busy="false" class="inline-flex items-center justify-center size-7 size-6 p-0 text-muted-foreground hover:text-foreground" data-state="closed">` +
  `<svg data-icon="RotateCcw" aria-hidden="true" class="size-4"></svg></button></span>`;

/** `Fo` with a visible label ("Update", "Retry"): its leading icon, then the label. */
const labelledAction = (id: string, hint: string, label: string) =>
  `<span class="flex min-w-0 items-center gap-1.5"><button type="button" id="${id}" aria-label="${escape(hint)}" aria-busy="false" class="inline-flex items-center h-6 shrink-0 gap-1.5 px-2 text-xs">` +
  `<svg data-icon="Download" aria-hidden="true" class="size-3"></svg><span id="${id}-label">${escape(label)}</span></button></span>`;

/**
 * A machine's row (`os`) in the machines' domain: its icon, its name (a
 * button where the row opens), its tags, its status and actions (`is`),
 * then its detail with a provider's row (`rs`).
 */
const machineRow = (machine: string, actions: string, provider = "") =>
  `<div data-updates-domain="machines" class="overflow-hidden"><div data-updates-machine="host_1"><div class="relative grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-3">` +
  `<span class="flex min-w-0 items-start gap-3"><span class="flex h-5 w-6 shrink-0"><svg></svg></span>` +
  `<span class="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5"><button type="button" aria-expanded="true" aria-controls="detail" class="min-w-0 cursor-pointer truncate rounded-sm text-left font-medium text-foreground">${escape(machine)}</button>` +
  `<span data-machine-tag="" class="shrink-0 text-xs text-subtle-foreground">this machine</span></span></span>` +
  `<span class="relative z-10 flex h-5 min-w-0 items-center justify-end gap-2">${actions}</span></div>` +
  (provider === ""
    ? ""
    : `<div id="detail" data-updates-machine-detail="" class="border-t border-border-seam bg-muted/25 py-2 pr-4 pl-[3.25rem]">` +
      `<div data-provider-row="codex" class="grid min-h-8 min-w-0 grid-cols-[1rem_minmax(0,1fr)_auto] items-start gap-2"><span></span><span class="truncate">Codex</span>` +
      `<span class="flex h-5 shrink-0 items-center justify-end gap-1.5">${provider}</span></div></div>`) +
  `</div></div>`;

/** A plugin's row (`ws`) in the plugins' domain. */
const pluginRow = (actions: string) =>
  `<div data-updates-domain="plugins"><div class="divide-y divide-border"><div data-plugin-update-row="tasks" class="grid min-h-12 min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 px-4 py-3.5 text-sm">` +
  `<div class="flex min-w-0 items-start gap-3"><span>Tasks</span></div><div class="flex items-center">${actions}</div></div></div></div>`;

/** bb's own domain (`ps`): the server's, the desktop app's rows (`ko`). */
const bbDomain = (actions: string) =>
  `<section aria-label="bb" data-updates-domain="bb"><div class="divide-y divide-border"><div class="@container/update-row flex min-w-0 flex-wrap items-start gap-3 px-4 py-3.5 text-sm">` +
  `<span class="flex min-w-48 flex-1 basis-0 items-start gap-3"><span>Server</span></span>${actions}</div></div></section>`;

/** bb's actions of its own, with the states bb names them by. */
const BB_ACTIONS: readonly (readonly [string, string])[] = [
  ["Latest unknown", "Retry the release check"],
  ["Downloaded", "Relaunch bb to finish updating"],
  ["Failed", "Retry the download"],
  ["Latest unknown", "Check for desktop releases"],
  ["Latest unknown", "Retry the desktop release check"],
  ["Update available", "Copy the upgrade command"],
  ["Update available", "Download the update and restart bb"],
  ["Failed", "Download the update and restart bb"],
  ["Update available", "Open the bb app download"],
  ["Update available", "Download the latest Android app"],
];

describe("the pieces of an update's hint (#437)", () => {
  it("reads bb's state and the action after it, nothing else", () => {
    expect(readUpdateHint("Failed · Retry Codex on Studio")).toEqual({ state: "Failed", action: "Retry Codex on Studio" });
    expect(readUpdateHint("Update available · Update Tasks to 1.2.0")).toEqual({ state: "Update available", action: "Update Tasks to 1.2.0" });
    expect(readUpdateHint("Broken · Retry the download")).toBeNull();
    expect(readUpdateHint("Failed")).toBeNull();
    expect(readUpdateHint("Failed · ")).toBeNull();
    expect(readUpdateHint("Retry the download")).toBeNull();
  });

  it("reads a provider and a machine one way, or by the machine the row shows", () => {
    expect(readUpdateAction("Retry Codex on Studio", null)).toEqual({ shape: "Retry {name} on {name2}", via: "place", names: ["Codex", "Studio"] });
    // bb's action with the most words of its own wins: no provider named "failed updates".
    expect(readUpdateAction("Retry failed updates on Studio", null)).toEqual({ shape: "Retry failed updates on {name}", via: "template", names: ["Studio"] });
    expect(readUpdateAction("Retry Codex on Studio on Mac", null)).toBeNull();
    expect(readUpdateAction("Retry Codex on Studio on Mac", "Studio on Mac")?.names).toEqual(["Codex", "Studio on Mac"]);
    expect(readUpdateAction("Update Tasks to 1.2.0", null)).toEqual({ shape: "Update {name} to {name2}", via: "place", names: ["Tasks", "1.2.0"] });
    // A version is digits and dots: "Update Tasks to Settings" is no such action.
    expect(readUpdateAction("Update Tasks to Settings", null)).toBeNull();
  });
});

describe.each(REGISTRY)("Settings → Updates, an action's hint in %s (#437)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  /** One of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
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
  }

  /** The hint in the language's words, the state's and the action's given. */
  const joined = (state: string, action: string) => `${bbLabel(state)} · ${action}`;
  /** An action of the place, its entry's English `shape` around `names`. */
  function placed(shape: string, names: readonly string[]): string {
    const english = names.reduce((text, name, index) => text.replace(index === 0 ? "{name}" : `{name${index + 1}}`, name), shape);
    const output = hints.translate(UPDATE_ACTION_PLACE, english, names);
    expect(output, english).not.toBeNull();
    for (const name of names) expect(output, english).toContain(name);
    return output!;
  }

  it("has every state, every action of bb's own and the place's entries", () => {
    for (const state of UPDATE_STATES.filter((state) => state !== "Offline")) expect(bbLabel(state), state).not.toBe(state);
    for (const [, action] of BB_ACTIONS) expect(bbLabel(action), action).not.toBe(action);
    const given = new Set(hints.entries().filter((entry) => entry.place === UPDATE_ACTION_PLACE).map((entry) => entry.en));
    for (const { shape } of UPDATE_ACTION_SHAPES.filter((action) => action.via === "place")) expect(given.has(shape), shape).toBe(true);
  });

  it("reads bb's own actions after their states", () => {
    start(bbDomain(BB_ACTIONS.map(([state, action], index) => iconAction(`a${index}`, `${state} · ${action}`)).join("")));
    BB_ACTIONS.forEach(([state, action], index) => {
      expect(byId(`a${index}`).getAttribute("aria-label"), action).toBe(joined(state, bbLabel(action)));
    });
  });

  it.each(["Studio", "Settings", "Machine"])("reads a machine's actions around its name %j, the name as written", (machine) => {
    start(
      machineRow(
        machine,
        iconAction("now", `Failed · Retry on ${machine} now`) + iconAction("clis", `Failed · Check ${machine}'s CLIs again`) + iconAction("failed", `Failed · Retry failed updates on ${machine}`),
        iconAction("provider", `Failed · Retry Codex on ${machine}`),
      ),
    );
    for (const [id, action] of [
      ["now", `Retry on ${machine} now`],
      ["clis", `Check ${machine}'s CLIs again`],
      ["failed", `Retry failed updates on ${machine}`],
    ] as const) {
      const output = translateValue(dictionary, action, templates);
      expect(output, action).not.toBeNull();
      expect(output, action).toContain(machine);
      expect(byId(id).getAttribute("aria-label"), action).toBe(joined("Failed", output!));
    }
    expect(byId("provider").getAttribute("aria-label")).toBe(joined("Failed", placed("Retry {name} on {name2}", ["Codex", machine])));
  });

  it("reads a provider's retry on a machine whose name holds \" on \" by the machine its row shows", () => {
    start(machineRow("Studio on Mac", "", iconAction("provider", "Failed · Retry Codex on Studio on Mac")));
    expect(byId("provider").getAttribute("aria-label")).toBe(joined("Failed", placed("Retry {name} on {name2}", ["Codex", "Studio on Mac"])));
    // Where no row tells the machine, the hint splits two ways: English whole.
    start(bbDomain(iconAction("loose", "Failed · Retry Codex on Studio on Mac")));
    expect(byId("loose").getAttribute("aria-label")).toBe("Failed · Retry Codex on Studio on Mac");
  });

  it.each(["Tasks", "Settings", "Failed"])("reads a plugin's update and its retry around its name %j and version, and bb's visible label", (plugin) => {
    start(
      pluginRow(labelledAction("update", `Update available · Update ${plugin} to 1.2.0`, "Update")) +
        pluginRow(iconAction("retry", `Failed · Retry ${plugin} update to 2.0.0-beta.1`)),
    );
    expect(byId("update").getAttribute("aria-label")).toBe(joined("Update available", placed("Update {name} to {name2}", [plugin, "1.2.0"])));
    expect(byId("update-label").textContent).toBe(bbLabel("Update"));
    const retry = translateValue(dictionary, `Retry ${plugin} update to 2.0.0-beta.1`, templates);
    expect(retry).not.toBeNull();
    expect(byId("retry").getAttribute("aria-label")).toBe(joined("Failed", retry!));
  });

  it("leaves a hint English whole where a piece is none of bb's", () => {
    start(bbDomain(iconAction("state", "Broken · Retry the download") + iconAction("action", "Failed · Retry the frobnicator") + iconAction("version", "Update available · Update Tasks to soon")));
    expect(byId("state").getAttribute("aria-label")).toBe("Broken · Retry the download");
    expect(byId("action").getAttribute("aria-label")).toBe("Failed · Retry the frobnicator");
    expect(byId("version").getAttribute("aria-label")).toBe("Update available · Update Tasks to soon");
  });

  it("reads such a hint nowhere but on an action's button of the updates page", () => {
    start(
      iconAction("outside", "Failed · Retry Codex on Studio") +
        `<div data-updates-domain="bb"><button type="button" id="other" aria-label="Failed · Retry the download"></button></div>` +
        `<p id="words">Failed · Retry the download</p>`,
    );
    expect(byId("outside").getAttribute("aria-label")).toBe("Failed · Retry Codex on Studio");
    expect(byId("other").getAttribute("aria-label")).toBe("Failed · Retry the download");
    expect(byId("words").textContent).toBe("Failed · Retry the download");
  });

  it("follows bb: a new state and action in place, the button moved off the page", async () => {
    start(pluginRow(labelledAction("update", "Update available · Update Tasks to 1.2.0", "Update")) + `<div id="away"></div>`);
    byId("update").setAttribute("aria-label", "Failed · Retry Tasks update to 1.2.0");
    await settle();
    expect(byId("update").getAttribute("aria-label")).toBe(joined("Failed", bbLabel("Retry Tasks update to 1.2.0")));
    byId("away").append(byId("update").parentElement!);
    await settle();
    expect(byId("update").getAttribute("aria-label")).toBe("Failed · Retry Tasks update to 1.2.0");
  });

  it("lets the user's own entry for the whole hint win", () => {
    start(bbDomain(iconAction("mine", "Failed · Retry the download")), { "Failed · Retry the download": "Try the download again" });
    expect(byId("mine").getAttribute("aria-label")).toBe("Try the download again");
  });

  it("puts bb's English back when translation is turned off", () => {
    start(machineRow("Studio", "", iconAction("provider", "Failed · Retry Codex on Studio")));
    translator!.stop();
    translator = null;
    expect(byId("provider").getAttribute("aria-label")).toBe("Failed · Retry Codex on Studio");
  });

  it("explains a hint as the page reads it (bb i18n translate)", () => {
    const reading = explain(locale, "Failed · Retry Codex on Studio").nameHints?.find((entry) => entry.place === UPDATE_ACTION_PLACE);
    expect(reading?.translation).toBe(joined("Failed", placed("Retry {name} on {name2}", ["Codex", "Studio"])));
    expect(reading?.names).toEqual(["Codex", "Studio"]);
    expect(explain(locale, "Failed · Retry the download").nameHints?.find((entry) => entry.place === UPDATE_ACTION_PLACE)?.translation).toBe(
      joined("Failed", bbLabel("Retry the download")),
    );
    expect(explain(locale, "Broken · Retry the download").nameHints?.find((entry) => entry.place === UPDATE_ACTION_PLACE)).toBeUndefined();
  });
});
