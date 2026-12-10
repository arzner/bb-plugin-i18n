import { describe, expect, it } from "vitest";

import {
  compilePluginNames,
  MAX_PLUGIN_NAMES,
  MIN_DESCRIPTION_LENGTH,
  parsePluginNames,
  pluginIdOfHref,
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

describe("the plugin a path or link names", () => {
  it.each([
    ["/plugins/fonts", "fonts"],
    ["/settings/plugins/fonts", "fonts"],
    ["/settings/plugins/fonts/", "fonts"],
    ["/plugins/my%20plugin", "my plugin"],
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
