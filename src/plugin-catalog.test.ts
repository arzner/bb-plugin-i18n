import { describe, expect, it } from "vitest";

import { CONTEXT, DICTIONARIES, PATTERNS } from "./dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import {
  BB_MARKETPLACE,
  collectPluginNames,
  isBbListing,
  isBbPlugin,
  PluginNameCatalog,
  thirdPartyDescriptions,
  translatableDescriptions,
  translatableNames,
  type CatalogEntry,
  type InstalledPlugin,
} from "./plugin-catalog.js";
import type { PluginNameEntry } from "./plugin-names.js";
import { translateValue } from "./translate.js";

const DESCRIPTION = "Keeps a list of fonts for every thread you open.";

const installed = (plugin: Partial<InstalledPlugin> & { id: string }): InstalledPlugin => ({
  provenance: "direct",
  ...plugin,
});

const listed = (entry: Partial<CatalogEntry> & { pluginId: string; displayName: string }): CatalogEntry => ({
  marketplace: "bb-community",
  source: "git:https://example.com/plugin.git",
  ...entry,
});

describe("bb's own plugins", () => {
  it("are the built-in ones and those of bb's marketplace", () => {
    expect(isBbPlugin(installed({ id: "git", provenance: "builtin" }))).toBe(true);
    expect(
      isBbPlugin(installed({ id: "memory", provenance: "catalog", catalogMarketplaceName: BB_MARKETPLACE })),
    ).toBe(true);
    expect(isBbPlugin(installed({ id: "tasks", source: "builtin:tasks" }))).toBe(true);
    expect(
      isBbPlugin(installed({ id: "i18n", provenance: "catalog", catalogMarketplaceName: "bb-community" })),
    ).toBe(false);
    expect(isBbPlugin(installed({ id: "local", provenance: "direct", source: "/home/me/plugin" }))).toBe(false);
  });

  it("are listed by bb's marketplace, in any of their listings", () => {
    expect(isBbListing(listed({ pluginId: "memory", displayName: "Memory", marketplace: BB_MARKETPLACE }))).toBe(true);
    expect(isBbListing(listed({ pluginId: "git", displayName: "Git", source: "builtin:git" }))).toBe(true);
    expect(
      isBbListing(
        listed({
          pluginId: "memory",
          displayName: "Memory",
          listings: [{ marketplace: "bb-community" }, { marketplace: BB_MARKETPLACE }],
        }),
      ),
    ).toBe(true);
    expect(isBbListing(listed({ pluginId: "fonts", displayName: "Fonts" }))).toBe(false);
  });
});

describe("collected plugin names", () => {
  it("keep third-party plugins, installed or listed, and leave bb's own out", () => {
    const names = collectPluginNames(
      [
        installed({ id: "memory", name: "Memory", provenance: "catalog", catalogMarketplaceName: BB_MARKETPLACE }),
        installed({ id: "git", name: "Git", provenance: "builtin" }),
        installed({ id: "local-fonts", name: "Fonts", description: DESCRIPTION }),
      ],
      [
        listed({ pluginId: "fonts", displayName: "Fonts", description: "Another plugin that also manages fonts." }),
        listed({ pluginId: "browser-automation", displayName: "Browser Automation", marketplace: BB_MARKETPLACE }),
      ],
    );
    expect(names).toEqual([
      {
        name: "Fonts",
        ids: ["bb-community/fonts", "fonts", "local-fonts"],
        descriptions: ["Another plugin that also manages fonts.", DESCRIPTION],
      },
    ]);
  });

  it("take this plugin's own name like any other bb-community plugin's", () => {
    const names = collectPluginNames(
      [
        installed({
          id: "i18n",
          name: "Interface Language",
          provenance: "catalog",
          catalogMarketplaceName: "bb-community",
        }),
      ],
      [listed({ pluginId: "i18n", displayName: "Interface Language", description: DESCRIPTION })],
    );
    expect(names).toEqual([
      { name: "Interface Language", ids: ["bb-community/i18n", "i18n"], descriptions: [DESCRIPTION] },
    ]);
  });

  it("take the id with its marketplace, the address bb gives an entry whose id is taken", () => {
    const names = collectPluginNames(
      [
        installed({
          id: "skills-2",
          name: "Skills",
          provenance: "catalog",
          catalogMarketplaceName: "other-market",
          catalogEntryId: "skills",
        }),
      ],
      [listed({ pluginId: "skills", entryId: "skills-entry", displayName: "Skills" })],
    );
    expect(names).toEqual([
      {
        name: "Skills",
        ids: [
          "bb-community/skills",
          "bb-community/skills-entry",
          "other-market/skills",
          "skills",
          "skills-2",
          "skills-entry",
        ],
        descriptions: [],
      },
    ]);
  });

  it("take a tagged name with and without its tag", () => {
    const names = collectPluginNames([], [listed({ pluginId: "qwen", displayName: "Qwen CLI [Experimental]" })]);
    expect(names.map(({ name }) => name)).toEqual(["Qwen CLI", "Qwen CLI [Experimental]"]);
    expect(names.every(({ ids }) => ids.includes("qwen"))).toBe(true);
  });

  it("normalize names and descriptions and skip what cannot be one", () => {
    const names = collectPluginNames(
      [installed({ id: "a", name: null }), installed({ id: "b", name: "  " })],
      [listed({ pluginId: "fonts", displayName: "  Fonts\n", description: `  ${DESCRIPTION.replace(/ /g, "  ")} ` })],
    );
    expect(names).toEqual([{ name: "Fonts", ids: ["bb-community/fonts", "fonts"], descriptions: [DESCRIPTION] }]);
  });

  it("drop a description too short to tell a plugin apart", () => {
    const names = collectPluginNames([], [listed({ pluginId: "fonts", displayName: "Fonts", description: "Fonts" })]);
    expect(names).toEqual([{ name: "Fonts", ids: ["bb-community/fonts", "fonts"], descriptions: [] }]);
  });

  it("give equal lists for equal plugins in any order", () => {
    const plugins = [
      listed({ pluginId: "b", displayName: "Beta", description: DESCRIPTION }),
      listed({ pluginId: "a", displayName: "Alpha", description: DESCRIPTION }),
    ];
    expect(collectPluginNames([], plugins)).toEqual(collectPluginNames([], [...plugins].reverse()));
  });
});

/** A plain label `locale`'s shipped dictionary translates. */
function translatedLabel(locale: (typeof REGISTRY)[number]): string {
  const dictionary = DICTIONARIES[locale] as Readonly<Record<string, string>>;
  const key = Object.keys(dictionary).find(
    (candidate) =>
      /^[A-Z][a-z]+(?: [a-z]+)?$/.test(candidate) &&
      translateValue(dictionaryFor(locale), candidate, patternsFor(locale)) !== null,
  );
  if (key === undefined) throw new Error(`no plain label in the ${locale} dictionary`);
  return key;
}

const named = (name: string): PluginNameEntry => ({ name, ids: ["x"], descriptions: [] });

describe("names worth sending", () => {
  it("leave out a name no language translates", () => {
    expect(translatableNames([named("Zorblax Quarble Frobnicator")])).toEqual([]);
  });

  describe.each(REGISTRY)("in %s", (locale) => {
    it("keep a name the shipped dictionary translates", () => {
      const label = translatedLabel(locale);
      expect(translatableNames([named(label)])).toEqual([named(label)]);
    });

    it("keep a name a template translates", () => {
      const template = PATTERNS[locale].find(({ en }) => /\{n\}/.test(en) && !/\{name/.test(en));
      if (template === undefined) return;
      const sample = template.en.split("|")[0]!.replace(/\{n\d*\}/g, "3");
      expect(patternsFor(locale).translate(sample)).not.toBeNull();
      expect(translatableNames([named(sample)])).toHaveLength(1);
    });

    it("keep every key of a context entry", () => {
      for (const { en } of CONTEXT[locale]) {
        expect(translatableNames([named(en)]), en).toHaveLength(1);
      }
    });
  });
});

/** A source whose answers the test sets; `fail` makes one or both throw. */
function fakeSource() {
  const source = {
    installed: [] as InstalledPlugin[],
    catalog: [] as CatalogEntry[],
    fail: null as "installed" | "catalog" | "both" | null,
    reads: 0,
    listInstalled: async () => {
      source.reads += 1;
      if (source.fail === "installed" || source.fail === "both") throw new Error("down");
      return source.installed;
    },
    searchCatalog: async () => {
      if (source.fail === "catalog" || source.fail === "both") throw new Error("down");
      return source.catalog;
    },
  };
  return source;
}

/** bb-community's authentik-login (December 2026): every language's "Sign in to {name}" reads it in part. */
const READ_IN_PART = "Sign in to bb with your authentik account.";
/** A third-party copy of bb's GitHub plugin's description: one of bb's strings, every dictionary holds it whole. */
const BB_WORDS = "Browse GitHub issues and pull requests in BB, then send them to agents.";

describe("third-party descriptions (#391)", () => {
  it("are those of third-party plugins, installed or listed, normalized, sorted, once each", () => {
    expect(
      thirdPartyDescriptions(
        [
          installed({ id: "local", description: `  ${READ_IN_PART}` }),
          installed({ id: "git", description: "Git status and diffs for every environment.", provenance: "builtin" }),
          installed({ id: "nothing", description: null }),
        ],
        [
          listed({ pluginId: "fonts", displayName: "Fonts", description: DESCRIPTION }),
          listed({ pluginId: "again", displayName: "Again", description: READ_IN_PART }),
          listed({ pluginId: "memory", displayName: "Memory", description: "Durable memory for agents.", marketplace: BB_MARKETPLACE }),
          listed({ pluginId: "tasks", displayName: "Tasks", description: "Plan and track work in BB.", source: "builtin:tasks" }),
          listed({ pluginId: "short", displayName: "Short", description: "Short one." }),
          listed({ pluginId: "blank", displayName: "Blank", description: "  " }),
        ],
      ),
    ).toEqual([DESCRIPTION, "Short one.", READ_IN_PART]);
  });

  it("leave out one of bb's strings: bb's own label of the same words stays bb's", () => {
    // Codex's sign-in button and a sign-in error are bb's strings that a
    // template or the entry without the mark reads in some languages.
    const bb = new Set(["Sign in to Codex", "The sign-in did not finish."]);
    expect(
      thirdPartyDescriptions(
        [installed({ id: "codex-login", description: "Sign in  to Codex" })],
        [
          listed({ pluginId: "sign-in", displayName: "Sign-in", description: "The sign-in did not finish." }),
          listed({ pluginId: "acme", displayName: "ACME", description: "Sign in to ACME" }),
        ],
        bb,
      ),
    ).toEqual(["Sign in to ACME"]);
  });

  it("leave out what one of bb's own plugins says too: a copy of its description is bb's words", () => {
    expect(
      thirdPartyDescriptions(
        [],
        [
          listed({ pluginId: "github-aa", displayName: "GitHub AA", description: BB_WORDS }),
          listed({ pluginId: "github", displayName: "GitHub", description: BB_WORDS, marketplace: BB_MARKETPLACE }),
        ],
      ),
    ).toEqual([]);
  });

  it("worth sending are those a language reads in part, by a template or without the trailing mark", () => {
    const dictionary = dictionaryFor(REGISTRY[0]!);
    const key = Object.keys(DICTIONARIES[REGISTRY[0]!]).find(
      (candidate) => /^[A-Z][a-z]+(?: [a-z]+){3,}$/.test(candidate) && dictionary[`${candidate}!`] === undefined,
    )!;
    expect(translatableDescriptions([READ_IN_PART, `${key}!`, BB_WORDS, DESCRIPTION])).toEqual([READ_IN_PART, `${key}!`]);
  });
});

describe("the catalog of names", () => {
  // A name the first language of the registry translates: names are sent
  // when any language would translate them.
  const label = translatedLabel(REGISTRY[0]!);
  const plugin = listed({ pluginId: "third-party", displayName: label, description: DESCRIPTION });

  it("reads bb on first use and keeps the answer", async () => {
    const source = fakeSource();
    source.catalog = [plugin];
    const changes: number[] = [];
    const catalog = new PluginNameCatalog(source, { onChange: () => changes.push(1) });
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
    expect(await catalog.names()).toHaveLength(1);
    expect(source.reads).toBe(1);
    // The first read is no change: whoever asked has the answer.
    expect(changes).toEqual([]);
  });

  it("announces a refresh that changed the list, and only such a one", async () => {
    const source = fakeSource();
    const changes: number[] = [];
    const catalog = new PluginNameCatalog(source, { onChange: () => changes.push(1) });
    expect(await catalog.names()).toEqual([]);
    await catalog.refresh();
    expect(changes).toEqual([]);
    source.catalog = [plugin];
    await catalog.refresh();
    expect(changes).toEqual([1]);
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
  });

  it("gives the descriptions with the names, and announces a change of the descriptions alone", async () => {
    const source = fakeSource();
    source.catalog = [plugin];
    const changes: number[] = [];
    const catalog = new PluginNameCatalog(source, { onChange: () => changes.push(1) });
    expect((await catalog.texts()).descriptions).toEqual([]);
    source.catalog = [plugin, listed({ pluginId: "authentik-login", displayName: "Zorblax", description: READ_IN_PART })];
    await catalog.refresh();
    expect(changes).toEqual([1]);
    const texts = await catalog.texts();
    expect(texts.descriptions).toEqual([READ_IN_PART]);
    expect(texts.names.map(({ name }) => name)).toEqual([label]);
  });

  it("sends none of bb's strings: a description that is one stays translated where bb shows it", async () => {
    const source = fakeSource();
    source.catalog = [
      listed({ pluginId: "codex-login", displayName: "Codex Login", description: "Sign in to Codex" }),
      listed({ pluginId: "sign-in", displayName: "Sign-in", description: "The sign-in did not finish." }),
      listed({ pluginId: "acme-login", displayName: "ACME Login", description: "Sign in to ACME" }),
    ];
    const catalog = new PluginNameCatalog(source);
    expect((await catalog.texts()).descriptions).toEqual(["Sign in to ACME"]);
  });

  it("reads a stale list once for calls that come together", async () => {
    const source = fakeSource();
    let now = 0;
    const catalog = new PluginNameCatalog(source, { maxAgeMs: 1000, now: () => now });
    await catalog.texts();
    expect(source.reads).toBe(1);
    now = 1001;
    await Promise.all([catalog.texts(), catalog.texts(), catalog.names()]);
    expect(source.reads).toBe(2);
  });

  it("keeps a changed list when announcing it fails, and says so", async () => {
    const source = fakeSource();
    const errors: string[] = [];
    const catalog = new PluginNameCatalog(source, {
      onChange: () => {
        throw new Error("no realtime");
      },
      onError: (message) => errors.push(message),
    });
    await catalog.names();
    source.catalog = [plugin];
    await expect(catalog.refresh()).resolves.toBeUndefined();
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
    expect(errors).toEqual(["announcing the change: no realtime"]);
  });

  it("reads again when the list is too old", async () => {
    const source = fakeSource();
    let now = 0;
    const catalog = new PluginNameCatalog(source, { maxAgeMs: 1000, now: () => now });
    await catalog.names();
    now = 1000;
    await catalog.names();
    expect(source.reads).toBe(1);
    now = 1001;
    await catalog.names();
    expect(source.reads).toBe(2);
  });

  it("keeps the last good answer of a source that fails, and says so", async () => {
    const source = fakeSource();
    source.catalog = [plugin];
    const errors: string[] = [];
    const catalog = new PluginNameCatalog(source, { onError: (message) => errors.push(message) });
    await catalog.names();
    source.fail = "catalog";
    await catalog.refresh();
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
    expect(errors).toEqual(["plugin catalog: down"]);
  });

  it("has no list while bb has never answered, and asks again a minute later", async () => {
    const source = fakeSource();
    source.catalog = [plugin];
    source.fail = "both";
    let now = 0;
    const errors: string[] = [];
    const catalog = new PluginNameCatalog(source, {
      maxAgeMs: 10_000,
      retryMs: 1000,
      now: () => now,
      onError: (message) => errors.push(message),
    });
    await expect(catalog.names()).rejects.toThrow("bb has not listed its plugins yet");
    expect(errors).toEqual(["installed plugins: down", "plugin catalog: down"]);
    source.fail = null;
    now = 500;
    await expect(catalog.names()).rejects.toThrow();
    expect(source.reads).toBe(1);
    now = 1001;
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
    expect(source.reads).toBe(2);
  });

  it("reads a source that failed again a minute later, not ten", async () => {
    const source = fakeSource();
    source.fail = "catalog";
    let now = 0;
    const catalog = new PluginNameCatalog(source, { maxAgeMs: 10_000, retryMs: 1000, now: () => now });
    expect(await catalog.names()).toEqual([]);
    source.fail = null;
    source.catalog = [plugin];
    now = 1001;
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
    expect(source.reads).toBe(2);
  });

  it("gives what one source has when the other fails from the start", async () => {
    const source = fakeSource();
    source.installed = [installed({ id: "third-party", name: label, description: DESCRIPTION })];
    source.fail = "catalog";
    const catalog = new PluginNameCatalog(source);
    expect((await catalog.names()).map(({ name }) => name)).toEqual([label]);
  });

  it("folds refreshes asked for during a read into one more read", async () => {
    const source = fakeSource();
    const catalog = new PluginNameCatalog(source);
    await Promise.all([catalog.refresh(), catalog.refresh(), catalog.refresh(), catalog.refresh()]);
    expect(source.reads).toBe(2);
  });
});
