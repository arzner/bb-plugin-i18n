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
  TITLE_NAME_LENGTH,
  TITLE_PATTERN_OPTIONS,
  type TitleEntry,
  type TitleLabels,
} from "./titles.js";

/** Screens whose title is user content: a thread's, a project's, a plugin panel's. */
const USER_CONTENT_SCREENS = [
  "/threads/thr_1",
  "/projects/prj_1",
  "/projects/prj_1/threads/thr_1",
  "/plugins/tasks/tasks",
  "/plugins/automations/automations/prj_1/aut_1",
];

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
    // bb's router ignores case and decodes the address.
    ["/settings/*", "/SETTINGS/appearance", true],
    ["/settings", "/Settings", true],
    ["/settings", "/%73ettings", true],
    ["/settings", "/%E0%A4%A", false],
    ["/plugins/:pluginId", "/PLUGINS/My-Plugin", true],
    ["/plugins/automations/automations", "/Plugins/Automations/AUTOMATIONS", true],
  ])("%s on %s: %s", (path, pathname, holds) => {
    expect(routeMatches(path, pathname)).toBe(holds);
  });
});

describe.each(REGISTRY)("title entries in %s", (lang) => {
  const source = `dict/${lang}/titles.json`;
  const parse = (entries: unknown) => parseTitleEntries(entries, { lang, source });
  const compile = (entries: readonly TitleEntry[], overrides?: Readonly<Record<string, string>>, labels?: TitleLabels) =>
    compileTitles(entries, (entry) => compilePatterns(lang, [entry], TITLE_PATTERN_OPTIONS), overrides, labels);
  const t = (text: string) => `${lang}:${text}`;
  /** bb's labels for a `{label}`: these few, translated as `t` does. */
  const known = (...keys: string[]): TitleLabels => (label) => (keys.includes(label) ? t(label) : null);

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

  it("are read with a {label}, and a {label} entry may keep the rest English", () => {
    expect(
      parse([
        { en: "{label} · Plugins", [lang]: t("{label} · Plugins"), path: "/plugins" },
        { en: "{label} · Plugins", [lang]: "{label} · Plugins", path: "/plugins/:pluginId" },
      ]),
    ).toEqual([
      { en: "{label} · Plugins", text: t("{label} · Plugins"), path: "/plugins" },
      { en: "{label} · Plugins", text: "{label} · Plugins", path: "/plugins/:pluginId" },
    ]);
    expect(() => parse([{ en: "{label} · Plugins", [lang]: "{label2}", path: "/plugins" }])).toThrow(/uses \{label2\}/);
  });

  it("are read with a query condition, and the same title may hold for another query", () => {
    expect(
      parse([
        { en: "Browse · Plugins", [lang]: t("Browse"), path: "/plugins", query: { shelf: null } },
        { en: "Browse · Plugins", [lang]: t("Browse"), path: "/plugins", query: { shelf: null, view: "browse" } },
        { en: "Browse · Plugins", [lang]: t("Browse"), path: "/plugins" },
      ]).map((entry) => entry.query),
    ).toEqual([{ shelf: null }, { shelf: null, view: "browse" }, undefined]);
  });

  it.each([
    ["not an array", {}, /expected a JSON array/],
    ["not an object", ["Settings"], /expected an object/],
    ["an unknown field", [{ en: "Settings", [lang]: "x", path: "/settings", where: "x" }], /unknown field "where"/],
    ["no path", [{ en: "Settings", [lang]: "x" }], /needs string fields/],
    ["an empty title", [{ en: " ", [lang]: "x", path: "/settings" }], /"en" is empty/],
    ["an empty translation", [{ en: "Settings", [lang]: " ", path: "/settings" }], /has no translation/],
    ["an unknown placeholder", [{ en: "{count} · Plugins", [lang]: "x", path: "/plugins" }], /uses \{count\}; use \{n…\}, \{name…\} or \{label…\}/],
    ["a placeholder English lacks", [{ en: "{name} · Plugins", [lang]: "{name2}", path: "/plugins/:id" }], /uses \{name2\}/],
    ["alternatives in an exact title", [{ en: "Browse|Find", [lang]: "x", path: "/plugins" }], /"\|" separates/],
    ["a relative path", [{ en: "Settings", [lang]: "x", path: "settings" }], /must start with "\/"/],
    ["a malformed segment", [{ en: "Settings", [lang]: "x", path: "/settings/*/x" }], /is not a segment/],
    ["a note that is not text", [{ en: "Settings", [lang]: "x", path: "/settings", note: 1 }], /"note" must be a string/],
    ["a query that is not an object", [{ en: "Settings", [lang]: "x", path: "/settings", query: "shelf" }], /"query" must be an object/],
    ["an empty query", [{ en: "Settings", [lang]: "x", path: "/settings", query: {} }], /"query" is empty/],
    ["a malformed parameter name", [{ en: "Settings", [lang]: "x", path: "/settings", query: { "a b": null } }], /not a parameter name/],
    ["a parameter value that is not text", [{ en: "Settings", [lang]: "x", path: "/settings", query: { view: 1 } }], /must be null \(absent\) or a string/],
    [
      "the same title for the same screen and query twice",
      [
        { en: "Settings", [lang]: "x", path: "/settings", query: { a: null, b: "1" } },
        { en: "Settings", [lang]: "y", path: "/settings", query: { b: "1", a: null } },
      ],
      /listed twice/,
    ],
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
    "/:section",
    "/:section/*",
    "/:section/settings",
    "/threads",
    "/threads/:threadId",
    "/threads/thr_1",
    "/threads/*",
    "/projects",
    "/projects/:projectId",
    "/projects/:projectId/*",
    "/projects/prj_demo/threads/:threadId",
    "/projects/:projectId/threads/:threadId",
    "/plugins/*",
    "/plugins/:pluginId/*",
    "/plugins/:pluginId/:panelPath",
    "/plugins/:pluginId/tasks",
    "/plugins/tasks/:panelPath",
    "/plugins/tasks/*",
    "/THREADS/:threadId",
    "/Threads/*",
    "/PROJECTS/:projectId",
    "/Plugins/:pluginId/*",
  ])("refuse the path %s, which reaches a screen whose title is user content", (path) => {
    expect(() => parse([{ en: "Settings", [lang]: "x", path }])).toThrow(/user content/);
    // compileTitles applies the same check: such an entry is skipped.
    expect(compile([{ en: "Settings", text: t("Settings"), path }])).toBeNull();
  });

  it("refuse a percent-encoded literal, which could hide a thread's screen", () => {
    expect(() => parse([{ en: "Settings", [lang]: "x", path: "/%74hreads/:threadId" }])).toThrow(/is not a segment/);
  });

  it.each([
    "/",
    "/settings/*",
    "/plugins",
    "/plugins/:pluginId",
    "/plugins/automations/automations",
    "/plugins/automations/automations/:projectId/:automationId/*",
    "/skills/library/:skillId",
  ])("accept the path %s, which names bb's own screens", (path) => {
    expect(parse([{ en: "Settings", [lang]: "x", path }])).toHaveLength(1);
  });

  it("never translate on a screen whose title is user content", () => {
    const rules = compile([
      { en: "Settings", text: t("Settings"), path: "/settings/*" },
      { en: "{name} · Plugins", text: t("{name} · Plugins"), path: "/plugins/:pluginId" },
    ])!;
    for (const screen of USER_CONTENT_SCREENS) {
      expect(rules.translate("Settings", { pathname: screen }), screen).toBeNull();
      expect(rules.translate("x · Plugins", { pathname: screen }), screen).toBeNull();
    }
  });

  it("hold with the query they name, and only with it", () => {
    const rules = compile([
      { en: "Installed · Plugins", text: t("Installed"), path: "/plugins", query: { shelf: null } },
      { en: "Create a plugin · Plugins", text: t("Create"), path: "/plugins", query: { view: "create" } },
    ])!;
    // The installed plugins, and a catalog collection that bb names "Installed".
    expect(rules.translate("Installed · Plugins", { pathname: "/plugins", search: "?view=installed" })).toBe(t("Installed"));
    expect(rules.translate("Installed · Plugins", { pathname: "/plugins" })).toBe(t("Installed"));
    expect(rules.translate("Installed · Plugins", { pathname: "/plugins", search: "?shelf=collection:installed" })).toBeNull();
    expect(rules.translate("Installed · Plugins", { pathname: "/plugins", search: "?view=installed&shelf=" })).toBeNull();
    expect(rules.translate("Create a plugin · Plugins", { pathname: "/plugins", search: "?view=create" })).toBe(t("Create"));
    expect(rules.translate("Create a plugin · Plugins", { pathname: "/plugins", search: "?view=browse" })).toBeNull();
    expect(rules.translate("Create a plugin · Plugins", { pathname: "/plugins" })).toBeNull();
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

  it("read the title as document.title does: a no-break space stays", () => {
    const rules = compile([
      { en: "Settings", text: t("Settings"), path: "/settings/*" },
      { en: "{name} · Plugins", text: t("{name} · Plugins"), path: "/plugins/:pluginId" },
    ])!;
    expect(rules.translate("my\u00a0plugin · Plugins", { pathname: "/plugins/x" })).toBe(t("my\u00a0plugin · Plugins"));
    expect(rules.translate("my \t plugin  · Plugins", { pathname: "/plugins/x" })).toBe(t("my plugin · Plugins"));
    expect(rules.translate("my plugin\u00a0 · Plugins", { pathname: "/plugins/x" })).toBe(t("my plugin\u00a0 · Plugins"));
    expect(rules.translate("\u00a0my plugin · Plugins", { pathname: "/plugins/x" })).toBe(t("\u00a0my plugin · Plugins"));
    expect(rules.translate("Settings\u00a0", { pathname: "/settings" })).toBeNull();
    expect(rules.translate("\n Settings\t", { pathname: "/settings" })).toBe(t("Settings"));
  });

  it("keep a long name, as long as an automation's", () => {
    const rules = compile([
      { en: "{name} · Automations", text: t("{name} · Automations"), path: "/plugins/automations/automations/:p/:a/*" },
    ])!;
    const pathname = "/plugins/automations/automations/prj_1/aut_1";
    const long = "Weekly report ".repeat(15).trim();
    expect(long.length).toBeGreaterThan(200);
    expect(rules.translate(`${long} · Automations`, { pathname })).toBe(t(`${long} · Automations`));
    expect(rules.translate(`${"x".repeat(TITLE_NAME_LENGTH + 1)} · Automations`, { pathname })).toBeNull();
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

  describe("with a {label} (#111)", () => {
    const shelf = { en: "{label} · Plugins", text: t("{label} · Plugins"), path: "/plugins" };
    const page = { en: "{label} · Plugins", text: t("{label} · Plugins"), path: "/plugins/:pluginId" };
    const named = { en: "{name} · Plugins", text: t("{name} · Plugins"), path: "/plugins/:pluginId" };
    const catalog = { pathname: "/plugins", search: "?shelf=category:utilities" };

    it("translate a label as bb's labels have it", () => {
      const rules = compile([shelf], undefined, known("Utilities", "Themes & Appearance"))!;
      expect(rules.translate("Utilities · Plugins", catalog)).toBe(t(`${t("Utilities")} · Plugins`));
      expect(rules.translate("Themes & Appearance · Plugins", catalog)).toBe(t(`${t("Themes & Appearance")} · Plugins`));
    });

    it("keep the whole title English when the label is none of bb's labels", () => {
      const rules = compile([shelf], undefined, known("Utilities"))!;
      expect(rules.translate("Acme Widgets · Plugins", catalog)).toBeNull();
      expect(rules.translate("utilities · Plugins", catalog)).toBeNull();
      expect(rules.translate("Utilities · Plugins", { pathname: "/threads/thr_1" })).toBeNull();
    });

    it("never split a label: two labels joined by bb's separator are one value", () => {
      const seen: string[] = [];
      const rules = compile([shelf], undefined, (label) => {
        seen.push(label);
        return label === "Memory" || label === "Files" ? t(label) : null;
      })!;
      expect(rules.translate("Memory · Files · Plugins", catalog)).toBeNull();
      expect(seen).toEqual(["Memory · Files"]);
    });

    it("ask about the label on the screen of the title", () => {
      const asked: string[] = [];
      const rules = compile([page], undefined, (label, where) => {
        asked.push(`${label} on ${where.pathname}`);
        return where.pathname === "/plugins/memory" ? t(label) : null;
      })!;
      expect(rules.translate("Memory · Plugins", { pathname: "/plugins/memory" })).toBe(t(`${t("Memory")} · Plugins`));
      expect(rules.translate("Memory · Plugins", { pathname: "/plugins/memory-notes" })).toBeNull();
      expect(asked).toEqual(["Memory on /plugins/memory", "Memory on /plugins/memory-notes"]);
    });

    it("come before a {name} entry with the same literal text, which holds for any other name", () => {
      for (const entries of [
        [page, named],
        [named, page],
      ]) {
        const rules = compile(entries, undefined, known("Memory"))!;
        const pathname = "/plugins/memory";
        expect(rules.translate("Memory · Plugins", { pathname })).toBe(t(`${t("Memory")} · Plugins`));
        expect(rules.translate("Interface Language · Plugins", { pathname })).toBe(t("Interface Language · Plugins"));
      }
    });

    it("never hold without bb's labels", () => {
      const rules = compile([shelf, page])!;
      expect(rules.translate("Utilities · Plugins", catalog)).toBeNull();
      expect(rules.translate("Memory · Plugins", { pathname: "/plugins/memory" })).toBeNull();
    });

    it("leave an exact title first", () => {
      const rules = compile(
        [shelf, { en: "Browse · Plugins", text: t("Browse"), path: "/plugins", query: { shelf: null } }],
        undefined,
        known("Browse"),
      )!;
      expect(rules.translate("Browse · Plugins", { pathname: "/plugins" })).toBe(t("Browse"));
      // With ?shelf= before the catalog has loaded, bb's title is still "Browse · Plugins".
      expect(rules.translate("Browse · Plugins", catalog)).toBe(t(`${t("Browse")} · Plugins`));
    });
  });
});
