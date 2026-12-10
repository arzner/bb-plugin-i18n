/**
 * Window title entries (titles.ts): the checks of dict/<lang>/titles.json, the
 * route patterns, and how compiled entries translate a title on a screen.
 * Every case runs for every language of the registry, with the language's own
 * field name and plural rules.
 */
import { describe, expect, it } from "vitest";

import { REGISTRY } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import {
  compileTitles,
  parseTitleEntries,
  routeMatches,
  USER_CONTENT_SCREENS,
  type TitleEntry,
} from "./titles.js";

describe("route patterns", () => {
  it.each([
    ["/settings", "/settings", true],
    ["/settings", "/settings/", true],
    ["/settings", "/settings/appearance", false],
    ["/settings/*", "/settings", true],
    ["/settings/*", "/settings/plugins/i18n", true],
    ["/settings/*", "/settingsx", false],
    ["/plugins/:pluginId", "/plugins/i18n", true],
    ["/plugins/:pluginId", "/plugins", false],
    ["/plugins/:pluginId", "/plugins/automations/automations", false],
    ["/plugins/automations/automations", "/plugins/automations/automations", true],
    ["/plugins/automations/automations", "/plugins/tasks/tasks", false],
    ["/", "/", true],
    ["/", "/settings", false],
  ])("%s on %s: %s", (path, pathname, holds) => {
    expect(routeMatches(path, pathname)).toBe(holds);
  });
});

describe.each(REGISTRY)("title entries in %s", (lang) => {
  const source = `dict/${lang}/titles.json`;
  const parse = (entries: unknown) => parseTitleEntries(entries, { lang, source });
  const compile = (entries: readonly TitleEntry[], overrides?: Readonly<Record<string, string>>) =>
    compileTitles(entries, (entry) => compilePatterns(lang, [entry]), overrides);
  const t = (text: string) => `${lang}:${text}`;

  it("are read with the language's field, normalized", () => {
    expect(
      parse([
        { en: "  Settings ", [lang]: ` ${t("Settings")} `, path: "/settings/*" },
        { en: "{name} · Plugins", [lang]: t("{name} · Plugins"), path: "/plugins/:pluginId", note: " a page " },
      ]),
    ).toEqual([
      { en: "Settings", text: t("Settings"), path: "/settings/*" },
      { en: "{name} · Plugins", text: t("{name} · Plugins"), path: "/plugins/:pluginId", note: "a page" },
    ]);
  });

  it.each([
    ["not an array", {}, /expected a JSON array/],
    ["not an object", ["Settings"], /expected an object/],
    ["an unknown field", [{ en: "Settings", [lang]: "x", path: "/settings", where: "x" }], /unknown field "where"/],
    ["no path", [{ en: "Settings", [lang]: "x" }], /needs string fields/],
    ["an empty title", [{ en: " ", [lang]: "x", path: "/settings" }], /"en" is empty/],
    ["an empty translation", [{ en: "Settings", [lang]: " ", path: "/settings" }], /has no translation/],
    ["an unknown placeholder", [{ en: "{count} · Plugins", [lang]: "x", path: "/plugins" }], /uses \{count\}/],
    ["a placeholder English lacks", [{ en: "{name} · Plugins", [lang]: "{name2}", path: "/plugins/:id" }], /uses \{name2\}/],
    ["alternatives in an exact title", [{ en: "Browse|Find", [lang]: "x", path: "/plugins" }], /"\|" separates/],
    ["a relative path", [{ en: "Settings", [lang]: "x", path: "settings" }], /must start with "\/"/],
    ["a malformed segment", [{ en: "Settings", [lang]: "x", path: "/settings/*/x" }], /is not a segment/],
    ["a note that is not text", [{ en: "Settings", [lang]: "x", path: "/settings", note: 1 }], /"note" must be a string/],
    [
      "the same title for the same path twice",
      [
        { en: "Settings", [lang]: "x", path: "/settings/*" },
        { en: "Settings", [lang]: "y", path: "/settings/*" },
      ],
      /listed twice/,
    ],
  ])("refuse %s", (_case, entries, message) => {
    expect(() => parse(entries)).toThrow(message);
  });

  it.each([
    "/*",
    "/threads/:threadId",
    "/threads/*",
    "/projects/:projectId",
    "/projects/:projectId/*",
    "/projects/:projectId/threads/:threadId",
    "/plugins/:pluginId/:panelPath",
    "/plugins/*",
  ])("refuse the path %s, which holds where the title is user content", (path) => {
    expect(() => parse([{ en: "Settings", [lang]: "x", path }])).toThrow(/user content/);
  });

  it("know the screens whose title is user content", () => {
    for (const screen of USER_CONTENT_SCREENS) {
      expect(compile([{ en: "Settings", text: t("Settings"), path: "/settings/*" }])!.translate("Settings", { pathname: screen })).toBeNull();
    }
  });

  it("translate a title on the screen they name, and only there", () => {
    const rules = compile([{ en: "Settings", text: t("Settings"), path: "/settings/*" }])!;
    expect(rules.size).toBe(1);
    expect(rules.translate("Settings", { pathname: "/settings" })).toBe(t("Settings"));
    expect(rules.translate("Settings", { pathname: "/settings/appearance" })).toBe(t("Settings"));
    expect(rules.translate("Settings", { pathname: "/threads/thr_1" })).toBeNull();
    expect(rules.translate("Settings", { pathname: "/projects/prj_1/threads/thr_1" })).toBeNull();
    expect(rules.translate("Settings", { pathname: "/plugins" })).toBeNull();
    expect(rules.translate("Settings 2", { pathname: "/settings" })).toBeNull();
    expect(rules.translate("  Settings ", { pathname: "/settings" })).toBe(t("Settings"));
  });

  it("put a placeholder's text back as bb wrote it", () => {
    const rules = compile([{ en: "{name} · Plugins", text: t("{name} · Plugins"), path: "/plugins/:pluginId" }])!;
    expect(rules.translate("Settings · Plugins", { pathname: "/plugins/settings" })).toBe(t("Settings · Plugins"));
    expect(rules.translate("my-plugin · Plugins", { pathname: "/plugins/my-plugin" })).toBe(t("my-plugin · Plugins"));
    expect(rules.translate("my-plugin · Plugins", { pathname: "/plugins" })).toBeNull();
    expect(rules.translate("Plugins", { pathname: "/plugins/x" })).toBeNull();
  });

  it("try exact titles before templates, and templates with more literal text first", () => {
    const rules = compile([
      { en: "{name} · Plugins", text: t("any"), path: "/plugins" },
      { en: "{name} Browse · Plugins", text: t("longer"), path: "/plugins" },
      { en: "Browse · Plugins", text: t("exact"), path: "/plugins" },
    ])!;
    expect(rules.translate("Browse · Plugins", { pathname: "/plugins" })).toBe(t("exact"));
    expect(rules.translate("New Browse · Plugins", { pathname: "/plugins" })).toBe(t("longer"));
    expect(rules.translate("Themes · Plugins", { pathname: "/plugins" })).toBe(t("any"));
  });

  it("pick plural forms in templates as patterns.json does", () => {
    const rules = compile([{ en: "{n} tasks · Tasks", text: t("{n} · Tasks"), path: "/plugins/tasks/tasks" }])!;
    expect(rules.translate("3 tasks · Tasks", { pathname: "/plugins/tasks/tasks" })).toBe(t("3 · Tasks"));
  });

  it("skip a malformed entry and keep the others", () => {
    const rules = compile([
      { en: "Settings", text: t("Settings"), path: "settings" },
      { en: "Broken", text: t("Broken"), path: "/threads/:threadId" },
      { en: "{count} · Plugins", text: t("x"), path: "/plugins" },
      { en: "{name}{name2}", text: t("x"), path: "/plugins" },
      { en: "Browse · Plugins", text: t("Browse · Plugins"), path: "/plugins" },
    ])!;
    expect(rules.size).toBe(1);
    expect(rules.translate("Browse · Plugins", { pathname: "/plugins" })).toBe(t("Browse · Plugins"));
    expect(rules.translate("Settings", { pathname: "/settings" })).toBeNull();
    expect(rules.translate("Broken", { pathname: "/threads/thr_1" })).toBeNull();
  });

  it("are no rules at all without an entry", () => {
    expect(compile([])).toBeNull();
    expect(compile([{ en: "Settings", text: "x", path: "nowhere" }])).toBeNull();
  });

  it("let the user's own entry win over an exact title, never add a screen", () => {
    const entries = [
      { en: "Settings", text: t("Settings"), path: "/settings/*" },
      { en: "{name} · Plugins", text: t("{name} · Plugins"), path: "/plugins/:pluginId" },
    ];
    const rules = compile(entries, { Settings: "Mine", Plugins: "Mine too", Browse: "Mine three" })!;
    expect(rules.translate("Settings", { pathname: "/settings" })).toBe("Mine");
    expect(rules.translate("Settings", { pathname: "/threads/thr_1" })).toBeNull();
    expect(rules.translate("x · Plugins", { pathname: "/plugins/x" })).toBe(t("x · Plugins"));
    expect(rules.translate("Browse", { pathname: "/plugins" })).toBeNull();
    // An entry equal to the English keeps the title English.
    expect(compile(entries, { Settings: "Settings" })!.translate("Settings", { pathname: "/settings" })).toBe("Settings");
  });
});
