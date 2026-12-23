/**
 * The shipped window title entries of every language of the registry: each
 * is dict/<lang>/titles.json as the build reads it, compiles, translates its
 * title on the screen its path names, keeps a name as bb wrote it, and never
 * touches a title on a screen whose title is user content. A language without
 * titles.json keeps every title English.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { TITLES } from "./dictionaries/index.js";
import { dictionaryFor, REGISTRY, titleLabels, titlesFor } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import { compilePluginNames, type PluginNameEntry } from "./plugin-names.js";
import { compileTitles, TITLE_PATTERN_OPTIONS, type TitleEntry, type TitleLocation } from "./titles.js";
import { normalizeKey } from "./translate.js";

const file = (locale: string) =>
  join(dirname(fileURLToPath(import.meta.url)), "..", "dict", locale, "titles.json");

/**
 * An address on the screen an entry names: a value for every `:param`, and
 * the search its query asks for.
 */
const screenOf = ({ path, query }: Pick<TitleEntry, "path" | "query">): TitleLocation => {
  const pathname = path.replace(/\/\*$/, "").replace(/:[A-Za-z0-9]+/g, (param) => `${param.slice(1)}-1`) || "/";
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query ?? {})) if (value !== null) search.set(name, value);
  return { pathname, search: search.size > 0 ? `?${search}` : "" };
};

/** Screens whose title is user content: a thread's, a project's, a plugin panel's. */
const USER_CONTENT_SCREENS = [
  "/threads/thr_1",
  "/THREADS/thr_1",
  "/projects/prj_1",
  "/projects/prj_1/threads/thr_1",
  "/Projects/prj_1/Threads/thr_1",
  "/plugins/tasks/tasks",
  "/plugins/i18n/settings",
];

/**
 * Names bb may put where a template has `{name}`: a plugin, a skill, a
 * label-like word, a name with a no-break space, an automation's long name.
 */
const NAMES = ["Interface Language", "my-skill", "Settings", "Browse", "Daily\u00a0digest", "Daily digest\u00a0", "Weekly report ".repeat(14).trim()];

/** The English title with every placeholder filled. */
const fill = (en: string, name: string) =>
  en.split("|")[0]!.replace(/\{(?:name|label)\d*\}/g, name).replace(/\{n\d*\}/g, "3");

const LABEL = /\{label\d*\}/;

/**
 * Catalog categories of bb 0.52.0's built-in marketplace, and the shelf bb
 * adds for plugins without one: labels every language translates on the
 * catalog page. Its collection "BB Official" is a name, kept everywhere.
 */
const CATEGORIES = ["Utilities", "Themes & Appearance", "Memory & Context", "Thread Management", "More plugins"];

describe.each(REGISTRY)("window titles of %s", (locale) => {
  const entries = TITLES[locale];
  const rules = titlesFor(locale);
  const dictionary = dictionaryFor(locale);
  /** An entry compiled on its own, with bb's labels for a `{label}`. */
  const alone = (entry: TitleEntry) =>
    compileTitles(
      [entry],
      (template) => compilePatterns(locale, [template], TITLE_PATTERN_OPTIONS),
      undefined,
      titleLabels(() => dictionary),
    )!;

  it("are dict/<lang>/titles.json as the build reads it, or none without the file", () => {
    if (!existsSync(file(locale))) {
      expect(entries).toEqual([]);
      expect(rules).toBeNull();
      return;
    }
    const raw = JSON.parse(readFileSync(file(locale), "utf8")) as Pick<TitleEntry, "en" | "path" | "query">[];
    expect(entries.map(({ en, path, query }) => [en, path, query])).toEqual(
      raw.map(({ en, path, query }) => [normalizeKey(en), path, query]),
    );
  });

  it("compile, every one of them", () => {
    expect(rules?.size ?? 0).toBe(entries.length);
  });

  it("are translations, not the English title, but where a {label} is what they translate or the words read the same", () => {
    // An entry that keeps the title as it is says so (#444: German's "{name} · Plugins").
    for (const entry of entries.filter(({ en }) => !LABEL.test(en))) {
      if (entry.text === entry.en) expect(entry.note, entry.en).toMatch(/reads the same/);
      else expect(entry.text, entry.en).not.toBe(entry.en);
    }
  });

  it("translate their title on the screen they name, a label as the dictionary has it", () => {
    for (const entry of entries.filter(({ en }) => LABEL.test(en))) {
      const where = screenOf(entry);
      for (const label of CATEGORIES) {
        const translation = dictionary[label];
        expect(translation, label).toBeDefined();
        expect(alone(entry).translate(fill(entry.en, label), where), `${entry.en} with ${label}`).toBe(
          entry.text.replace(LABEL, () => translation!),
        );
      }
      // What is no label keeps the entry from holding: the title stays as bb wrote it.
      for (const name of ["Interface Language", "Acme Widgets", "utilities", "Utilities · Memory"]) {
        expect(alone(entry).translate(fill(entry.en, name), where), `${entry.en} with ${name}`).toBeNull();
      }
    }
  });

  it("translate their title on the screen they name, a name as bb wrote it", () => {
    // A plugin's name that reads like a label ("Settings") is a third-party
    // plugin's on its own page (screenOf: `/plugins/pluginId-1`), as the
    // server reports it; a built-in plugin's would be translated (#111).
    const named = titlesFor(
      locale,
      undefined,
      compilePluginNames(NAMES.map((name) => ({ name, ids: ["pluginId-1"], descriptions: [] }))),
    );
    for (const entry of entries.filter(({ en }) => !LABEL.test(en))) {
      const where = screenOf(entry);
      if (!/\{(?:n|name)\d*\}/.test(entry.en)) {
        expect(rules!.translate(entry.en, where), `${entry.en} on ${where.pathname}`).toBe(entry.text);
        continue;
      }
      for (const name of NAMES) {
        const translated = named!.translate(fill(entry.en, name), where);
        expect(translated, `${entry.en} with ${name}`).not.toBeNull();
        expect(translated, `${entry.en} with ${name}`).toContain(name);
      }
    }
  });

  it("leave every title alone on a thread's, a project's and a plugin panel's screen", () => {
    for (const entry of entries) {
      for (const pathname of USER_CONTENT_SCREENS) {
        for (const name of NAMES) {
          expect(rules!.translate(fill(entry.en, name), { pathname }), `${entry.en} on ${pathname}`).toBeNull();
        }
      }
    }
  });

  it("hold an exact title on its own screen, not on the screens below", () => {
    // Without the `{label}` entries: below the catalog, on a plugin's page
    // (`/plugins/Browse`), "<label> · Plugins" is the plugin's name, and
    // whether it is a built-in plugin's is the catalog tests' to say.
    const exact = compileTitles(
      entries.filter(({ en }) => !LABEL.test(en)),
      (template) => compilePatterns(locale, [template], TITLE_PATTERN_OPTIONS),
    );
    for (const entry of entries.filter(({ en, path }) => !en.includes("{") && !path.endsWith("/*"))) {
      const where = screenOf(entry);
      const below = `${where.pathname}/Browse`.replace(/^\/\//, "/");
      expect(exact!.translate(entry.en, { ...where, pathname: below }), `${entry.en} on ${below}`).not.toBe(entry.text);
    }
  });

  it("translate on their screen in any case, as bb's router reads it", () => {
    for (const entry of entries.filter(({ en }) => !en.includes("{"))) {
      const where = screenOf(entry);
      const upper = { ...where, pathname: where.pathname.toUpperCase() };
      expect(rules!.translate(entry.en, upper), `${entry.en} on ${upper.pathname}`).toBe(entry.text);
    }
  });

  it("hold a template on its own screen, not on the screens below", () => {
    // Below an automation (…/history) bb lists the automations: "Installed ·
    // Automations" there is the list, not an automation named "Installed".
    // Below the catalog (/plugins/history) is a plugin's page, with entries
    // of its own.
    for (const entry of entries.filter(({ en, path }) => en.includes("{") && !path.endsWith("/*"))) {
      const where = screenOf(entry);
      const below = { ...where, pathname: `${where.pathname}/history` };
      expect(alone(entry).translate(fill(entry.en, "Installed"), below), `${entry.en} on ${below.pathname}`).toBeNull();
    }
  });

  it("leave a title to its shelf where a search parameter they rule out is set", () => {
    // ?shelf= on the catalogs: bb puts the name of a collection first, and a
    // collection may be named like a view ("Installed"). Such a title is
    // never the view's; only the catalog's "{label} · Plugins" translates
    // it, through the collection's name.
    const shelf = entries.find(({ en, path }) => en === "{label} · Plugins" && path === "/plugins");
    for (const entry of entries) {
      const where = screenOf(entry);
      for (const [name, value] of Object.entries(entry.query ?? {})) {
        if (value !== null) continue;
        const search = `${where.search === "" ? "?" : `${where.search}&`}${name}=collection:installed`;
        const title = fill(entry.en, "Installed");
        const label = title.slice(0, title.lastIndexOf(" · "));
        const expected =
          where.pathname === "/plugins" && shelf !== undefined && dictionary[label] !== undefined
            ? shelf.text.replace("{label}", () => dictionary[label]!)
            : null;
        expect(rules!.translate(title, { ...where, search }), `${entry.en} with ${search}`).toBe(expected);
      }
    }
  });

  it("keep a name that reads like an exact title out of the exact entry", () => {
    // A plugin, skill or automation named like the first part of an exact
    // title ("Browse") is on a screen of its own, where only the template
    // with {name} holds; a third-party plugin's name is kept there (#49).
    for (const template of entries.filter((entry) => entry.en.startsWith("{name} · "))) {
      const where = screenOf(template);
      const suffix = template.en.slice("{name}".length);
      for (const exact of entries.filter((entry) => entry.en.endsWith(suffix) && !entry.en.includes("{"))) {
        const name = exact.en.slice(0, -suffix.length);
        const id = where.pathname.split("/").pop()!;
        const thirdParty = compilePluginNames([{ name, ids: [id], descriptions: [] }]);
        expect(titlesFor(locale, undefined, thirdParty)!.translate(exact.en, where), `${exact.en} on ${where.pathname}`).toContain(name);
      }
    }
  });

  describe("of the plugin catalog (#111)", () => {
    const plugins = (title: string) => title.slice(title.lastIndexOf(" · ") + 3);
    const named = entries.find(({ en, path }) => en === "{name} · Plugins" && path === "/plugins/:pluginId");
    /** A plugin's page with its name kept: the "{name} · Plugins" entry, or bb's English without one. */
    const pageTitle = (name: string) => named?.text.replace("{name}", () => name) ?? `${name} · Plugins`;

    it("translate a category's shelf through its name", () => {
      for (const [label, id] of [
        ["Utilities", "category:utilities"],
        ["Themes & Appearance", "category:themes-and-appearance"],
        ["More plugins", "category:uncategorized"],
      ] as const) {
        const shown = rules!.translate(`${label} · Plugins`, { pathname: "/plugins", search: `?shelf=${id}` });
        expect(shown, label).toBe(`${dictionary[label]} · ${plugins(shown!)}`);
        expect(plugins(shown!)).toBe(plugins(rules!.translate("Browse · Plugins", { pathname: "/plugins" })!));
      }
    });

    it("keep the whole title English for a category that is none of bb's labels", () => {
      for (const label of ["Acme Widgets", "Data Science Tools", "utilities", "Utilities · Memory"]) {
        const where = { pathname: "/plugins", search: "?shelf=category:acme" };
        expect(rules!.translate(`${label} · Plugins`, where), label).toBeNull();
      }
      // bb's collection is a name no dictionary translates (bb 0.52.0, live).
      const where = { pathname: "/plugins", search: "?shelf=collection:bb-official" };
      expect(rules!.translate("BB Official · Plugins", where)).toBeNull();
    });

    it("translate a built-in plugin's name on its page as the glossary has it (Memory)", () => {
      const shown = rules!.translate("Memory · Plugins", { pathname: "/plugins/memory" });
      expect(shown).toBe(`${dictionary.Memory} · ${plugins(shown!)}`);
      expect(shown).not.toContain("Memory");
    });

    it("keep a third-party plugin's name on its page, and translate the built-in one of the same name", () => {
      const discovered: PluginNameEntry[] = [
        { name: "Memory", ids: ["memory-notes", "community/memory-notes"], descriptions: ["Keeps notes about every thread you open."] },
      ];
      const names = titlesFor(locale, undefined, compilePluginNames(discovered))!;
      for (const pathname of ["/plugins/memory-notes", "/plugins/community%2Fmemory-notes", "/PLUGINS/memory-notes", "/%70lugins/memory-notes"]) {
        const shown = names.translate("Memory · Plugins", { pathname });
        expect(shown ?? "Memory · Plugins", pathname).toBe(pageTitle("Memory"));
        expect((shown ?? "Memory").startsWith("Memory"), pathname).toBe(true);
      }
      expect(names.translate("Memory · Plugins", { pathname: "/plugins/memory" })).toBe(
        rules!.translate("Memory · Plugins", { pathname: "/plugins/memory" }),
      );
    });

    it("keep a name that is no label on a plugin's page as bb wrote it", () => {
      for (const name of ["Interface Language", "memory", "Memory · Files"]) {
        expect(rules!.translate(`${name} · Plugins`, { pathname: "/plugins/x" }) ?? `${name} · Plugins`).toBe(pageTitle(name));
        expect((rules!.translate(`${name} · Plugins`, { pathname: "/plugins/x" }) ?? name).startsWith(name)).toBe(true);
      }
    });

    it("let the user's entry for a plugin's name win, over a third-party name too", () => {
      const overrides = { Memory: "Mine" };
      const discovered: PluginNameEntry[] = [{ name: "Memory", ids: ["memory-notes"], descriptions: [] }];
      const names = titlesFor(locale, overrides, compilePluginNames(discovered, overrides))!;
      for (const pathname of ["/plugins/memory-notes", "/plugins/memory"]) {
        expect(names.translate("Memory · Plugins", { pathname }), pathname).toBe(`Mine · ${plugins(pageTitle("x"))}`);
      }
    });
  });

  describe("of a plugin's settings (#192)", () => {
    const named = entries.find(({ en, path }) => en === "{name} · Settings" && path === "/settings/plugins/:pluginId");
    /** The page's title with the plugin's name kept: the "{name} · Settings" entry, or bb's English without one. */
    const pageTitle = (name: string) => named?.text.replace("{name}", () => name) ?? `${name} · Settings`;
    /** What follows the name: "Settings" as the entries have it. */
    const settings = pageTitle("x").slice("x".length);

    it("have an entry for a built-in plugin's name next to the one that keeps a name", () => {
      const label = entries.find(({ en, path }) => en === "{label} · Settings" && path === "/settings/plugins/:pluginId");
      expect(label, "{label} · Settings").toBeDefined();
      expect(named, "{name} · Settings").toBeDefined();
      expect(label!.text.replace("{label}", "x")).toBe(pageTitle("x"));
    });

    it("translate a built-in plugin's name on its settings as the glossary has it", () => {
      // bb 0.52's SettingsPageTitlePublisher: `${pluginName} · Settings` on
      // /settings/plugins/<id> (bb's /settings/usage redirects there first).
      for (const [name, pathname, search] of [
        ["Provider usage", "/settings/plugins/bb--provider-usage", ""],
        ["Provider usage", "/settings/plugins/bb--provider-usage", "?view=installed"],
        ["Memory", "/settings/plugins/memory", ""],
        ["Memory", "/SETTINGS/Plugins/memory", ""],
      ] as const) {
        expect(dictionary[name], name).toBeDefined();
        expect(rules!.translate(`${name} · Settings`, { pathname, search }), `${pathname}${search}`).toBe(`${dictionary[name]}${settings}`);
      }
    });

    it("keep a third-party plugin's name on its settings, and translate the built-in one of the same name", () => {
      const discovered: PluginNameEntry[] = [
        { name: "Memory", ids: ["memory-notes", "community/memory-notes"], descriptions: ["Keeps notes about every thread you open."] },
      ];
      const names = titlesFor(locale, undefined, compilePluginNames(discovered))!;
      for (const pathname of [
        "/settings/plugins/memory-notes",
        "/settings/plugins/community%2Fmemory-notes",
        "/Settings/PLUGINS/memory-notes",
        "/settings/%70lugins/memory-notes",
      ]) {
        expect(names.translate("Memory · Settings", { pathname }) ?? "Memory · Settings", pathname).toBe(pageTitle("Memory"));
      }
      expect(names.translate("Memory · Settings", { pathname: "/settings/plugins/memory" })).toBe(`${dictionary.Memory}${settings}`);
    });

    it("keep a name that is no label on a plugin's settings as bb wrote it", () => {
      for (const name of ["Interface Language", "memory", "Memory · Files", "provider usage"]) {
        const where = { pathname: "/settings/plugins/x" };
        expect(rules!.translate(`${name} · Settings`, where) ?? `${name} · Settings`, name).toBe(pageTitle(name));
      }
    });

    it("leave a project's and a machine's name alone, a label too", () => {
      for (const pathname of ["/settings/projects/prj_1", "/settings/machines/host-1"]) {
        expect(rules!.translate("Memory · Settings", { pathname }) ?? "Memory · Settings", pathname).toBe(pageTitle("Memory"));
      }
    });

    it("let the user's entry for a plugin's name win, over a third-party name too", () => {
      const overrides = { Memory: "Mine" };
      const discovered: PluginNameEntry[] = [{ name: "Memory", ids: ["memory-notes"], descriptions: [] }];
      const names = titlesFor(locale, overrides, compilePluginNames(discovered, overrides))!;
      for (const pathname of ["/settings/plugins/memory-notes", "/settings/plugins/memory"]) {
        expect(names.translate("Memory · Settings", { pathname }), pathname).toBe(`Mine${settings}`);
      }
    });
  });
});
