// The window title of the live check's screens (#110): what the page
// records (`recordTitles`) and what the check makes of it (`titleVerdict`),
// with the title entries compiled as the plugin compiles them
// (`titleRules`, compared with src/engine.ts `titlesFor`).
import { runInNewContext } from "node:vm";

import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import { DICTIONARIES, TITLES } from "../src/dictionaries/index.ts";
import { titlesFor } from "../src/engine.ts";
import { compilePatterns } from "../src/patterns.ts";
import { TITLE_PATTERN_OPTIONS, compileTitles } from "../src/titles.ts";
import { countsAsEnglish, recordTitles, threadScreen, titleRules, titleVerdict } from "./livecheck-screens.mjs";

const rulesOf = (locale) =>
  titleRules({
    locale,
    titles: TITLES[locale],
    dictionary: DICTIONARIES[locale],
    compileTitles,
    compilePatterns,
    options: TITLE_PATTERN_OPTIONS,
  });

/** bb 0.52's titles of the live check's screens, at the address bb shows them (the run of #110). */
const SCREENS = [
  ["bb", "/", ""],
  ["General · Settings", "/settings", ""],
  ["Appearance · Settings", "/settings/appearance", ""],
  ["Keyboard · Settings", "/settings/keyboard", ""],
  ["Files · Settings", "/settings/files", ""],
  ["Machines · Settings", "/settings/machines", ""],
  ["Updates · Settings", "/settings/updates", ""],
  ["Providers · Settings", "/settings/providers", ""],
  ["Experiments · Settings", "/settings/experiments", ""],
  ["Archived threads · Settings", "/settings/archived", ""],
  ["Provider usage · Settings", "/settings/plugins/bb--provider-usage", ""],
  ["Plugin marketplaces · Settings", "/settings/marketplaces", ""],
  ["Help & community · Settings", "/settings/community", ""],
  ["Interface Language · Settings", "/settings/plugins/i18n", ""],
  ["memory · Settings", "/settings/plugins/memory", ""],
  ["Account Pooler · Settings", "/settings/plugins/account-pool", ""],
  ["bb harness · Settings", "/settings/plugins/bb--harness", ""],
  ["Browse · Plugins", "/plugins", ""],
  ["Installed · Plugins", "/plugins", "?view=installed"],
  ["Browse · Skills", "/plugins/bb--skills/library", ""],
  ["Installed · Automations", "/plugins/automations/automations", ""],
  ["Workflows · Plugins", "/plugins/workflows", ""],
  ["Agent Annotations · Plugins", "/plugins/agent-annotations", ""],
  ["MCP connections [Early access] · Plugins", "/plugins/bb--mcp-gateway", ""],
];

/** What the page records: bb's title, then the plugin's translation of it, at one address. */
const written = (english, translation, pathname, search = "") => [
  { title: "bb", pathname: "/", search: "" },
  { title: english, pathname, search },
  ...(translation === null || translation === english ? [] : [{ title: translation, pathname, search }]),
];

describe("titleRules", () => {
  it("translates every screen's title as the plugin's own titlesFor does, in every language", () => {
    for (const locale of Object.keys(DICTIONARIES)) {
      const ours = rulesOf(locale);
      const plugin = titlesFor(locale);
      for (const [title, pathname, search] of SCREENS) {
        expect([locale, title, ours?.translate(title, { pathname, search }) ?? null]).toEqual([
          locale,
          title,
          plugin?.translate(title, { pathname, search }) ?? null,
        ]);
      }
    }
  });
});

describe("titleVerdict", () => {
  const de = rulesOf("de");
  const verdict = (history, thread = null) => titleVerdict(history, de, countsAsEnglish, thread);

  it("counts the plugin's translation of what bb wrote right before, at that address", () => {
    expect(verdict(written("Appearance · Settings", "Darstellung · Einstellungen", "/settings/appearance"))).toEqual({
      state: "translated",
      title: "Darstellung · Einstellungen",
      english: "Appearance · Settings",
    });
    expect(verdict(written("Installed · Plugins", "Installiert · Plugins", "/plugins", "?view=installed"))).toMatchObject({
      state: "translated",
      english: "Installed · Plugins",
    });
  });

  it("counts a title an entry keeps as it is as translated, and one no entry holds for as English", () => {
    // German's "{name} · Plugins" keeps a plugin's page as bb wrote it: "Plugins" reads the same (#444).
    expect(verdict(written("Workflows · Plugins", null, "/plugins/workflows"))).toEqual({
      state: "translated",
      title: "Workflows · Plugins",
      english: "Workflows · Plugins",
    });
    // A plugin panel's title: no entry holds there.
    expect(verdict(written("Runs · Workflows", null, "/plugins/workflows/runs"))).toEqual({
      state: "english",
      title: "Runs · Workflows",
      covered: false,
    });
    // An entry whose translation is the English (titles.ts: it keeps the title).
    const keeps = { translate: (title) => (title === "Workflows · Plugins" ? title : null) };
    expect(titleVerdict(written("Workflows · Plugins", null, "/plugins/workflows"), keeps, countsAsEnglish)).toEqual({
      state: "translated",
      title: "Workflows · Plugins",
      english: "Workflows · Plugins",
    });
  });

  it("finds bb's English: a shape no entry covers, or one an entry covers that stayed English", () => {
    expect(verdict(written("Runs · Workflows", null, "/plugins/workflows/runs"))).toEqual({
      state: "english",
      title: "Runs · Workflows",
      covered: false,
    });
    // bb 0.52's skills panel has its entries (#444).
    expect(verdict(written("Browse · Skills", null, "/plugins/bb--skills/library"))).toEqual({
      state: "english",
      title: "Browse · Skills",
      covered: true,
    });
    expect(verdict(written("Browse · Skills", "Durchsuchen · Skills", "/plugins/bb--skills/library"))).toEqual({
      state: "translated",
      title: "Durchsuchen · Skills",
      english: "Browse · Skills",
    });
    expect(verdict(written("Appearance · Settings", null, "/settings/appearance"))).toEqual({
      state: "english",
      title: "Appearance · Settings",
      covered: true,
    });
    // A translation is not taken for one when the address changed in between.
    const moved = [
      { title: "Appearance · Settings", pathname: "/settings/appearance", search: "" },
      { title: "Darstellung · Einstellungen", pathname: "/settings/keyboard", search: "" },
    ];
    expect(verdict(moved).state).not.toBe("translated");
  });

  it("keeps a title with no English to count, and has nothing without a title", () => {
    expect(verdict(written("bb", null, "/"))).toEqual({ state: "kept", title: "bb" });
    expect(verdict([])).toBeNull();
    expect(verdict([{ title: "", pathname: "/", search: "" }])).toBeNull();
    expect(titleVerdict(written("Browse · Skills", null, "/plugins/bb--skills/library"), null, countsAsEnglish)).toMatchObject({
      state: "english",
      covered: false,
    });
  });

  it("leaves a thread's title out, and calls one that is not the thread's a trap (#106)", () => {
    const at = "/projects/proj_1/threads/thr_1";
    for (const path of [at, "/threads/thr_1", "/THREADS/thr_1", "/%74hreads/thr_1", "/projects/p/%54hreads/t", "/threads"]) {
      expect([path, threadScreen(path)]).toEqual([path, true]);
    }
    for (const path of ["/settings/archived", "/projects/p", "/projects/p/settings", "/plugins/threads"]) {
      expect([path, threadScreen(path)]).toEqual([path, false]);
    }
    expect(verdict(written("Settings", null, at), "Settings")).toEqual({ state: "thread", title: "Settings", english: "Settings" });
    expect(verdict(written("Settings", "Einstellungen", at), "Settings")).toEqual({
      state: "thread",
      title: "Einstellungen",
      english: "Settings",
      trap: true,
    });
    // A thread the check does not know: not scored, nothing to compare.
    expect(verdict(written("Einstellungen", null, "/threads/thr_2"))).toEqual({
      state: "thread",
      title: "Einstellungen",
      english: "Einstellungen",
    });
  });
});

describe("titleVerdict: the window as it is now", () => {
  const de = rulesOf("de");
  const settings = { title: "Darstellung · Einstellungen", pathname: "/settings/appearance", search: "" };

  it("takes an address that changed while the title stayed: no translation of the screen before", () => {
    const history = written("Appearance · Settings", "Darstellung · Einstellungen", "/settings/appearance");
    // Still the settings' title, on a thread's screen the check knows: a trap.
    const thread = "/projects/proj_1/threads/thr_1";
    expect(titleVerdict(history, de, countsAsEnglish, "Plan only", { ...settings, pathname: thread })).toEqual({
      state: "thread",
      title: "Darstellung · Einstellungen",
      english: "Plan only",
      trap: true,
    });
    // On another screen: not this screen's translation.
    expect(titleVerdict(history, de, countsAsEnglish, null, { ...settings, pathname: "/settings/keyboard" }).state).not.toBe("translated");
    // The same window as the history's last entry: as before.
    expect(titleVerdict(history, de, countsAsEnglish, null, settings).state).toBe("translated");
  });

  it("takes a translation the plugin kept across an address that translates it the same", () => {
    // /settings → /settings/general: bb keeps its title, the plugin writes nothing.
    const general = written("General · Settings", "Allgemein · Einstellungen", "/settings");
    expect(titleVerdict(general, de, countsAsEnglish, null, { title: "Allgemein · Einstellungen", pathname: "/settings/general", search: "" })).toEqual({
      state: "translated",
      title: "Allgemein · Einstellungen",
      english: "General · Settings",
    });
    const history = written("Appearance · Settings", "Darstellung · Einstellungen", "/settings/appearance");
    expect(titleVerdict(history, de, countsAsEnglish, null, { ...settings, search: "?foo=1" })).toMatchObject({
      state: "translated",
      english: "Appearance · Settings",
    });
    // Two moves, each keeping it: still the same English.
    const twice = [...general, { title: "Allgemein · Einstellungen", pathname: "/settings/general", search: "" }];
    expect(titleVerdict(twice, de, countsAsEnglish, null, { title: "Allgemein · Einstellungen", pathname: "/settings", search: "?x=1" }).state).toBe("translated");
  });

  it("calls an empty title on a known thread's screen a trap, and has nothing for an empty one elsewhere", () => {
    const empty = { title: "", pathname: "/threads/thr_1", search: "" };
    expect(titleVerdict([], de, countsAsEnglish, "Plan only", empty)).toEqual({ state: "thread", title: "", english: "Plan only", trap: true });
    expect(titleVerdict([], de, countsAsEnglish, null, { ...empty, pathname: "/settings" })).toBeNull();
  });
});

describe("recordTitles", () => {
  it("records each title the page gets, with its address, the last ones only", async () => {
    const dom = new JSDOM("<!doctype html><html><head><title>bb</title></head><body></body></html>", {
      url: "http://127.0.0.1:39886/settings/appearance?x=1",
    });
    const { window } = dom;
    const history = runInNewContext(`(${recordTitles})(3)`, {
      document: window.document,
      MutationObserver: window.MutationObserver,
    });
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    window.document.title = "Appearance · Settings";
    await tick();
    window.document.title = "Darstellung · Einstellungen";
    await tick();
    expect(history.map(({ title }) => title)).toEqual(["bb", "Appearance · Settings", "Darstellung · Einstellungen"]);
    expect(history[2]).toEqual({ title: "Darstellung · Einstellungen", pathname: "/settings/appearance", search: "?x=1" });
    // The same title twice is one entry; only the last `limit` are kept.
    window.document.title = "Darstellung · Einstellungen";
    window.document.title = "Tastatur · Einstellungen";
    await tick();
    expect(history.map(({ title }) => title)).toEqual(["Appearance · Settings", "Darstellung · Einstellungen", "Tastatur · Einstellungen"]);
  });
});
