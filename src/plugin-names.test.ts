import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import {
  compilePluginNames,
  isPluginCaption,
  MAX_DESCRIPTION_LENGTH,
  MAX_PLUGIN_DESCRIPTIONS,
  MAX_PLUGIN_NAMES,
  MIN_DESCRIPTION_LENGTH,
  parsePluginDescriptions,
  parsePluginNames,
  pluginIdOfHref,
  PLUGIN_CAPTIONS,
  pluginIdOfPath,
  type PluginNameEntry,
} from "./plugin-names.js";

const DESCRIPTION = "Keeps a list of fonts for every thread you open.";

const entry = (name: string, ids: string[], descriptions: string[] = []): PluginNameEntry => ({
  name,
  ids,
  descriptions,
});

describe("compiled plugin names", () => {
  it("are null without names", () => {
    expect(compilePluginNames([])).toBeNull();
  });

  it("know a name by its normalized key, with its ids and descriptions", () => {
    const rules = compilePluginNames([entry("  Fonts ", ["fonts"], [`  ${DESCRIPTION}  `])])!;
    expect(rules.size).toBe(1);
    expect(rules.has("Fonts")).toBe(true);
    expect(rules.has("fonts")).toBe(false);
    expect([...rules.get("Fonts")!.ids]).toEqual(["fonts"]);
    expect([...rules.get("Fonts")!.descriptions]).toEqual([DESCRIPTION]);
  });

  it("merge the plugins of one name", () => {
    const rules = compilePluginNames([
      entry("Fonts", ["fonts"], [DESCRIPTION]),
      entry("Fonts", ["fonts-pro"], ["Another plugin that also manages fonts."]),
    ])!;
    expect([...rules.get("Fonts")!.ids].sort()).toEqual(["fonts", "fonts-pro"]);
    expect(rules.get("Fonts")!.descriptions.size).toBe(2);
  });

  it("do not take a description too short to tell a plugin apart", () => {
    const short = "x".repeat(MIN_DESCRIPTION_LENGTH - 1);
    const rules = compilePluginNames([entry("Fonts", ["fonts"], [short, "Tools"])])!;
    expect(rules.get("Fonts")!.descriptions.size).toBe(0);
  });

  it("drop a name the user dictionary translates, like it wins over dict/exclude.json", () => {
    const names = [entry("Fonts", ["fonts"], [DESCRIPTION]), entry("Typography", ["typo"])];
    const rules = compilePluginNames(names, { Fonts: "Mine" })!;
    expect(rules.has("Fonts")).toBe(false);
    expect(rules.has("Typography")).toBe(true);
    expect(compilePluginNames([names[0]!], { Fonts: "Mine" })).toBeNull();
  });

  it("ignore a blank name", () => {
    expect(compilePluginNames([entry("   ", ["x"])])).toBeNull();
  });
});

describe("bb's captions next to a plugin's name", () => {
  it("are bb's own English strings of the current snapshot, numbers as {n}", () => {
    const strings = new Set(BB_STRINGS);
    for (const caption of PLUGIN_CAPTIONS) {
      if (caption.includes("{n}")) continue;
      // bb renamed or dropped one: look for the new wording in the bundle
      // (PluginInstallJobsHost, PluginUpdateJobsHost, ToolsView).
      expect(strings.has(caption), caption).toBe(true);
    }
  });

  it("with a number are bb's own templates of the current snapshot, in the banner of ToolsView", () => {
    // dict/source/bb-templates.jsonl: each template by its shape, `{}` for a value.
    const snapshot = join(dirname(fileURLToPath(import.meta.url)), "..", "dict", "source", "bb-templates.jsonl");
    const where = new Map<string, string[]>(
      readFileSync(snapshot, "utf8")
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line) => JSON.parse(line) as { shape: string; where: string[] })
        .map((entry) => [entry.shape, entry.where]),
    );
    for (const caption of PLUGIN_CAPTIONS) {
      if (!caption.includes("{n}")) continue;
      // bb reworded the banner's title (its shape is gone from ToolsView,
      // even if another place still has it): look for the new wording there.
      expect(where.get(caption.replaceAll("{n}", "{}")) ?? [], caption).toContain("ToolsView");
    }
  });

  it("match a caption exactly, with any number for {n}", () => {
    expect(isPluginCaption("Plugin installed")).toBe(true);
    expect(isPluginCaption("Installing plugin…")).toBe(true);
    expect(isPluginCaption("1 plugin isn’t running")).toBe(true);
    expect(isPluginCaption("2 plugins aren’t running")).toBe(true);
    expect(isPluginCaption("12 plugins aren’t running")).toBe(true);
  });

  it("match nothing else: no part, no other number, no other text", () => {
    expect(isPluginCaption("Plugin installed!")).toBe(false);
    expect(isPluginCaption("plugin installed")).toBe(false);
    expect(isPluginCaption("Plugin")).toBe(false);
    expect(isPluginCaption("Plugins")).toBe(false);
    expect(isPluginCaption("n plugins aren’t running")).toBe(false);
    expect(isPluginCaption("{n} plugins aren’t running")).toBe(false);
    expect(isPluginCaption("2 plugins aren’t running.")).toBe(false);
    expect(isPluginCaption("Plugin installation failed")).toBe(false);
    expect(isPluginCaption("")).toBe(false);
  });
});

describe("the plugin a path or link names", () => {
  it.each([
    ["/plugins/fonts", "fonts"],
    ["/settings/plugins/fonts", "fonts"],
    ["/settings/plugins/fonts/", "fonts"],
    ["/plugins/my%20plugin", "my plugin"],
    ["/PLUGINS/fonts", "fonts"],
    ["/Settings/Plugins/fonts", "fonts"],
    ["/%70lugins/fonts", "fonts"],
    ["/%50LUGINS/fonts", "fonts"],
    ["/%E0%A4%A/fonts", null],
    ["/plugins", null],
    ["/extensions/plugins", null],
    ["/settings/files", null],
    ["/plugins/fonts/settings", null],
    ["/plugins/%E0%A4%A", null],
  ])("%s → %s", (path, id) => {
    expect(pluginIdOfPath(path)).toBe(id);
  });

  const base = "http://127.0.0.1:38886/settings";

  it("resolves a relative or absolute link on the page's own origin", () => {
    expect(pluginIdOfHref("/settings/plugins/fonts", base)).toBe("fonts");
    expect(pluginIdOfHref("plugins/fonts", base)).toBe("fonts");
    expect(pluginIdOfHref("http://127.0.0.1:38886/plugins/fonts?view=installed#top", base)).toBe("fonts");
  });

  it("never takes a link to another site", () => {
    expect(pluginIdOfHref("https://github.com/someone/plugins/fonts", base)).toBeNull();
    expect(pluginIdOfHref("http://127.0.0.1:9999/plugins/fonts", base)).toBeNull();
  });

  it("gives null for what is not a URL", () => {
    expect(pluginIdOfHref("http://[", base)).toBeNull();
    expect(pluginIdOfHref("/plugins/fonts", "not a base")).toBeNull();
  });
});

describe("a list of names from the server or the cache", () => {
  it("passes a valid list through", () => {
    const names = [entry("Fonts", ["fonts"], [DESCRIPTION])];
    expect(parsePluginNames(JSON.parse(JSON.stringify(names)))).toEqual(names);
  });

  it.each([
    ["not a list", { names: [] }],
    ["an item that is not an object", ["Fonts"]],
    ["a name that is not a string", [{ name: 1, ids: [], descriptions: [] }]],
    ["ids that are not strings", [{ name: "Fonts", ids: [1], descriptions: [] }]],
    ["descriptions missing", [{ name: "Fonts", ids: [] }]],
    ["too many names", Array.from({ length: MAX_PLUGIN_NAMES + 1 }, () => entry("Fonts", []))],
    ["a name too long", [entry("x".repeat(201), [])]],
  ])("gives [] for %s", (_case, value) => {
    expect(parsePluginNames(value)).toEqual([]);
  });
});

describe("a list of descriptions from the server or the cache (#391)", () => {
  it("passes a valid list through", () => {
    expect(parsePluginDescriptions([DESCRIPTION])).toEqual([DESCRIPTION]);
  });

  it.each([
    ["missing (an older server)", undefined],
    ["not a list", { descriptions: [] }],
    ["an item that is not a string", [DESCRIPTION, 1]],
    ["too many", Array.from({ length: MAX_PLUGIN_DESCRIPTIONS + 1 }, () => DESCRIPTION)],
    ["one too long", ["x".repeat(MAX_DESCRIPTION_LENGTH + 1)]],
  ])("gives [] for %s", (_case, value) => {
    expect(parsePluginDescriptions(value)).toEqual([]);
  });
});
