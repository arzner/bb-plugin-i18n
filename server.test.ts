import { createFakePluginHost } from "@get-bb/plugin-sdk/testing";
import { describe, expect, it, vi } from "vitest";

import plugin from "./server.js";
import { CONTEXT, DICTIONARIES } from "./src/dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY } from "./src/engine.js";
import { MAX_COLLECTED_PER_LOCALE } from "./src/missing-report.js";
import { MAX_STRING_LENGTH, translateValue } from "./src/translate.js";

async function load(settings: Record<string, boolean | string> = {}) {
  const host = createFakePluginHost({ pluginId: "i18n", settings });
  await plugin(host.bb);
  return host;
}

type Row = { locale: string; text: string; count: number };

describe("collection of untranslated strings", () => {
  it("writes nothing while collecting is off", async () => {
    const { harness } = await load();
    const result = await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Merge base"],
    });
    expect(result).toEqual({ accepted: 0, collecting: false });

    const status = await harness.behavior.callRpc("status", null);
    expect(status).toEqual({ collecting: false, missingCount: 0, userDictionary: "" });
  });

  it("accumulates strings and counts repeats", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Merge base", "Worktree", "Merge base"],
    });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Merge base"],
    });

    const { rows } = (await harness.behavior.callRpc("listMissing", {
      locale: "ru",
      limit: 10,
    })) as { rows: Row[] };

    expect(rows.map((row) => [row.text, row.count])).toEqual([
      ["Merge base", 3],
      ["Worktree", 1],
    ]);
  });

  it("keeps languages apart", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Worktree"],
    });
    await harness.behavior.callRpc("reportMissing", {
      locale: "de",
      strings: ["Worktree", "Merge base"],
    });

    const ru = (await harness.behavior.callRpc("listMissing", {
      locale: "ru",
      limit: 10,
    })) as { rows: Row[] };
    const de = (await harness.behavior.callRpc("listMissing", {
      locale: "de",
      limit: 10,
    })) as { rows: Row[] };
    const all = (await harness.behavior.callRpc("listMissing", {
      limit: 10,
    })) as { rows: Row[] };

    expect(ru.rows.map((row) => row.text)).toEqual(["Worktree"]);
    expect(de.rows.map((row) => row.text).sort()).toEqual(["Merge base", "Worktree"]);
    expect(all.rows).toHaveLength(3);
    expect(all.rows.every((row) => row.count === 1)).toBe(true);
  });

  it("collapses whitespace and drops empty and too long strings", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["  Merge   base ", "   ", "x".repeat(MAX_STRING_LENGTH + 1), "y".repeat(MAX_STRING_LENGTH)],
    });

    const { rows } = (await harness.behavior.callRpc("listMissing", {
      limit: 10,
    })) as { rows: Row[] };
    // The same ceiling as the frontend's filter.
    expect(rows.map((row) => row.text).sort()).toEqual(["Merge base", "y".repeat(MAX_STRING_LENGTH)]);
  });

  it("says how many strings there are beyond the limit", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["A b", "C d", "E f"] });
    await harness.behavior.callRpc("reportMissing", { locale: "de", strings: ["G h"] });
    expect(await harness.behavior.callRpc("listMissing", { locale: "ru", limit: 2 })).toMatchObject({ total: 3 });
    expect(await harness.behavior.callRpc("listMissing", { limit: 1 })).toMatchObject({ total: 4 });
  });

  it("hands out the whole collection of a language at once, for the copy", async () => {
    const { harness } = await load({ collectMissing: true });
    await expect(harness.behavior.callRpc("listMissing", { locale: "ru", limit: MAX_COLLECTED_PER_LOCALE })).resolves.toMatchObject({
      rows: [],
      total: 0,
    });
    await expect(
      harness.behavior.callRpc("listMissing", { locale: "ru", limit: MAX_COLLECTED_PER_LOCALE + 1 }),
    ).rejects.toThrow();
  });

  it("is switched on and off from the settings section", async () => {
    const { harness } = await load();
    expect(await harness.behavior.callRpc("setCollecting", { collecting: true })).toEqual({ saved: true });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({ collecting: true });
    expect(await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Merge base"] })).toEqual({
      accepted: 1,
      collecting: true,
    });
    expect(await harness.behavior.callRpc("setCollecting", { collecting: false })).toEqual({ saved: true });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({ collecting: false, missingCount: 1 });
  });

  it("clears one language or everything", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    await harness.behavior.callRpc("reportMissing", { locale: "de", strings: ["Worktree"] });

    expect(await harness.behavior.callRpc("clearMissing", { locale: "de" })).toEqual({
      removed: 1,
    });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({
      collecting: true,
      missingCount: 1,
    });
    expect(await harness.behavior.callRpc("clearMissing", null)).toEqual({ removed: 1 });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({
      collecting: true,
      missingCount: 0,
    });
  });

  it("refuses a batch over the limit at the schema boundary", async () => {
    const { harness } = await load({ collectMissing: true });
    await expect(
      harness.behavior.callRpc("reportMissing", {
        locale: "ru",
        strings: Array.from({ length: 201 }, (_, index) => `s${index}`),
      }),
    ).rejects.toThrow();
  });

  it("refuses a malformed locale", async () => {
    const { harness } = await load({ collectMissing: true });
    await expect(
      harness.behavior.callRpc("reportMissing", { locale: "../ru", strings: ["x"] }),
    ).rejects.toThrow();
  });
});

describe("bb i18n", () => {
  it("shows the state and how to turn collecting on", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["stats"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("collecting: off");
    expect(result.stdout).toContain("bb plugin config i18n set collectMissing true");
  });

  it("prints collected strings by frequency", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Worktree", "Merge base", "Merge base"],
    });

    const result = await harness.behavior.runCli(["missing", "--limit", "1"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Merge base");
    expect(result.stdout).not.toContain("Worktree");
  });

  it("filters by language", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    await harness.behavior.callRpc("reportMissing", { locale: "de", strings: ["Merge base"] });

    const result = await harness.behavior.runCli(["missing", "--locale", "de"]);
    expect(result.stdout).toContain("Merge base");
    expect(result.stdout).not.toContain("Worktree");
  });

  it("prints JSON on request", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    const result = await harness.behavior.runCli(["missing", "--json"]);
    expect(JSON.parse(result.stdout ?? "")).toMatchObject({
      rows: [{ locale: "ru", text: "Worktree", count: 1 }],
    });
  });

  it("clears the collection", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    const result = await harness.behavior.runCli(["clear"]);
    expect(result.stdout).toContain("removed: 1");
  });

  it("rejects a malformed --locale", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["missing", "--locale", "Russian"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("invalid --locale");
  });

  it("complains about an unknown command", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["nonsense"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("unknown command");
  });
});

describe("bb i18n translate", () => {
  /** A plain key of the first language in the registry, and its translation. */
  const locale = REGISTRY[0]!;
  const key = Object.keys(DICTIONARIES[locale]).find((candidate) => /^[A-Z][a-z]+ [a-z]+$/.test(candidate))!;
  const value = DICTIONARIES[locale][key]!;

  it("uses the language a window reported last", async () => {
    const { harness } = await load();
    await harness.behavior.callRpc("reportLocale", { locale: REGISTRY[1]! });
    await harness.behavior.callRpc("reportLocale", { locale });
    const result = await harness.behavior.runCli(["translate", key]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(`locale:      ${locale} (active)`);
    expect(result.stdout).toContain(`translation: ${value}`);
    expect(result.stdout).toMatch(/source: {6}(core|src), key/);
  });

  it("asks for --locale while no window has reported one", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["translate", key]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("no bb window has reported its language yet");
    expect(result.stderr).toContain(`--locale ${REGISTRY.join("|")}`);
  });

  it("says no entry while bb is shown in English, in JSON too", async () => {
    const { harness } = await load();
    await harness.behavior.callRpc("reportLocale", { locale: null });
    const result = await harness.behavior.runCli(["translate", key]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("locale:      en (active)");
    expect(result.stdout).toContain("translation: no entry: bb is shown in English");

    const json = await harness.behavior.runCli(["translate", key, "--json"]);
    expect(json.exitCode).toBe(0);
    expect(JSON.parse(json.stdout ?? "")).toMatchObject({
      locale: "en",
      active: true,
      translation: null,
      source: null,
      reason: "no-dictionary",
    });
  });

  it("takes --locale=L and refuses a --locale without a value or an unknown option", async () => {
    const { harness } = await load();
    await harness.behavior.callRpc("reportLocale", { locale: REGISTRY[1]! });
    const equals = await harness.behavior.runCli(["translate", key, `--locale=${locale}`, "--json"]);
    expect(JSON.parse(equals.stdout ?? "")).toMatchObject({ locale, active: false, translation: value });

    for (const argv of [
      ["translate", key, "--locale"],
      ["translate", key, "--locale="],
    ]) {
      const result = await harness.behavior.runCli(argv);
      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("--locale needs a language code");
    }

    const invalid = await harness.behavior.runCli(["translate", key, "--locale=Russian"]);
    expect(invalid.exitCode).toBe(1);
    expect(invalid.stderr).toContain("invalid --locale: Russian");

    const unknown = await harness.behavior.runCli(["translate", "--force"]);
    expect(unknown.exitCode).toBe(1);
    expect(unknown.stderr).toContain("unknown option: --force");
  });

  it("prefers --locale and prints JSON on request", async () => {
    const { harness } = await load();
    await harness.behavior.callRpc("reportLocale", { locale: REGISTRY[1]! });
    const result = await harness.behavior.runCli(["translate", "--locale", locale, key, "--json"]);
    expect(JSON.parse(result.stdout ?? "")).toMatchObject({
      locale,
      text: key,
      translation: value,
      key,
      active: false,
      keptEnglish: false,
      userDictionaryIgnored: false,
    });
  });

  it("joins words and takes everything after -- as text", async () => {
    const { harness } = await load();
    const [first, second] = key.split(" ");
    const joined = await harness.behavior.runCli(["translate", "--locale", locale, first!, second!]);
    expect(joined.stdout).toContain(`translation: ${value}`);

    const dashed = await harness.behavior.runCli(["translate", "--locale", locale, "--", "--json"]);
    expect(dashed.stdout).toContain("text:        --json");
    expect(dashed.stdout).toContain("translation: no entry");
  });

  it("shows the user dictionary's entries and its keep-English entries", async () => {
    const text = JSON.stringify({ [locale]: { [key]: "Mine", "Merge base": "Merge base" } });
    const { harness } = await load({ userDictionary: text });
    const override = await harness.behavior.runCli(["translate", "--locale", locale, key]);
    expect(override.stdout).toContain("translation: Mine");
    expect(override.stdout).toContain("source:      user dictionary");

    const kept = await harness.behavior.runCli(["translate", "--locale", locale, "Merge base", "--json"]);
    expect(JSON.parse(kept.stdout ?? "")).toMatchObject({
      translation: null,
      source: "user",
      keptEnglish: true,
    });
  });

  it("lists the context entries of a key, and drops them under a user entry", async () => {
    // Any language of the registry with context entries; none is fine too.
    const withContext = REGISTRY.find((code) => CONTEXT[code].length > 0);
    if (withContext === undefined) return;
    const entry = CONTEXT[withContext][0]!;
    const { harness } = await load({ userDictionary: JSON.stringify({ [withContext]: { Mine: "Meins" } }) });
    const text = await harness.behavior.runCli(["translate", "--locale", withContext, entry.en]);
    expect(text.stdout).toContain(`context:     ${entry.text}, `);
    expect(text.stdout).toContain(`(dict/${withContext}/context.json)`);
    const json = await harness.behavior.runCli(["translate", "--locale", withContext, entry.en, "--json"]);
    expect(JSON.parse(json.stdout ?? "").context).toContainEqual(
      expect.objectContaining({ key: entry.en, condition: entry.condition, value: entry.value }),
    );

    const overridden = await load({ userDictionary: JSON.stringify({ [withContext]: { [entry.en]: "Meins" } }) });
    const mine = await overridden.harness.behavior.runCli(["translate", "--locale", withContext, entry.en, "--json"]);
    expect(JSON.parse(mine.stdout ?? "")).toMatchObject({ translation: "Meins", source: "user" });
    expect(JSON.parse(mine.stdout ?? "")).not.toHaveProperty("context");
  });

  it("ignores a user dictionary with problems, as the frontend does, and says so", async () => {
    const { harness } = await load({ userDictionary: `{"${locale}": {"${key}": ""}}` });
    const result = await harness.behavior.runCli(["translate", "--locale", locale, key]);
    expect(result.stdout).toContain(`translation: ${value}`);
    expect(result.stdout).toContain("the user dictionary has problems and is ignored");
  });

  it("says no entry for a language without a dictionary", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["translate", "--locale", "fr", key]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('no entry: there is no dictionary for "fr"');
  });

  it("wants a text", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["translate", "--locale", locale]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("missing text");
  });

  it("leaves -- to translate: clear after -- still reads its options", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    await harness.behavior.callRpc("reportMissing", { locale: "de", strings: ["Worktree"] });
    const result = await harness.behavior.runCli(["clear", "--", "--locale", "ru"]);
    expect(result.stdout).toContain("removed: 1");
  });

  it("refuses a malformed reported language", async () => {
    const { harness } = await load();
    await expect(harness.behavior.callRpc("reportLocale", { locale: "../ru" })).rejects.toThrow();
  });
});

describe("user dictionary setting", () => {
  const text = `{"de": {"Settings": "Optionen"}}`;
  const stored = async (harness: Awaited<ReturnType<typeof load>>["harness"]) =>
    ((await harness.behavior.callRpc("status", null)) as { userDictionary: string })
      .userDictionary;

  it("reports the saved text in status", async () => {
    const { harness } = await load({ userDictionary: text });
    expect(await stored(harness)).toBe(text);
  });

  it("saves valid text and unsets blank text", async () => {
    const { harness } = await load();
    expect(await harness.behavior.callRpc("saveUserDictionary", { text, base: "" })).toEqual({
      saved: true,
    });
    expect(await stored(harness)).toBe(text);

    expect(await harness.behavior.callRpc("saveUserDictionary", { text: "  ", base: text })).toEqual({
      saved: true,
    });
    expect(await stored(harness)).toBe("");
  });

  it("refuses text with problems and keeps what was saved", async () => {
    const { harness } = await load({ userDictionary: text });
    const result = (await harness.behavior.callRpc("saveUserDictionary", {
      text: `{"de": {"Settings": ""}}`,
      base: text,
    })) as { saved: boolean; error?: string };
    expect(result.saved).toBe(false);
    expect(result.error).toContain("non-empty string");
    expect(await stored(harness)).toBe(text);
  });

  it("refuses a save whose base is no longer what is saved", async () => {
    const { harness } = await load({ userDictionary: text });
    const result = await harness.behavior.callRpc("saveUserDictionary", {
      text: `{"ru": {"Settings": "Опции"}}`,
      base: "",
    });
    expect(result).toMatchObject({ saved: false, conflict: true });
    expect(await stored(harness)).toBe(text);
  });

  it("lets only one of two saves from the same base through", async () => {
    const { harness } = await load();
    const results = (await Promise.all([
      harness.behavior.callRpc("saveUserDictionary", { text: `{"de": {"Settings": "A"}}`, base: "" }),
      harness.behavior.callRpc("saveUserDictionary", { text: `{"de": {"Settings": "B"}}`, base: "" }),
    ])) as { saved: boolean }[];
    expect(results.filter((result) => result.saved)).toHaveLength(1);
  });

  it("refuses broken JSON written with bb plugin config, saying why", async () => {
    const { harness } = await load();
    await expect(
      harness.behavior.setSettings({ userDictionary: `{"de": {"Settings": "Optionen",}}` }),
    ).rejects.toThrow(/Not valid JSON/);
    await expect(harness.behavior.setSettings({ userDictionary: `{"Settings": "Optionen"}` })).rejects.toThrow(
      /not a language code/,
    );
    await harness.behavior.setSettings({ userDictionary: text });
    expect(await stored(harness)).toBe(text);
  });
});

describe("user dictionary on an older bb", () => {
  /** A bb whose settings know neither multi-line fields nor setting schemas. */
  async function loadOnOlderBb(refuseAllStrings = false) {
    const host = createFakePluginHost({ pluginId: "i18n" });
    const define = host.bb.settings.define.bind(host.bb.settings);
    const settings = {
      define: ((descriptors: Record<string, Record<string, unknown>>) => {
        for (const descriptor of Object.values(descriptors)) {
          if (refuseAllStrings && descriptor.type === "string") throw new Error("unknown type");
          if ("experimental_schema" in descriptor || "experimental_multiline" in descriptor) {
            throw new Error("unrecognized key");
          }
        }
        return define(descriptors as never);
      }) as typeof host.bb.settings.define,
    };
    await plugin(Object.assign(Object.create(host.bb) as typeof host.bb, { settings }));
    return host;
  }

  it("still loads, and keeps the user dictionary as a plain setting", async () => {
    const { harness } = await loadOnOlderBb();
    const text = `{"ru": {"Settings": "Опции"}}`;
    expect(await harness.behavior.callRpc("saveUserDictionary", { text, base: "" })).toEqual({
      saved: true,
    });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({ userDictionary: text });
    // Without a schema bb takes anything; the plugin's own check still refuses it.
    const result = (await harness.behavior.callRpc("saveUserDictionary", { text: "{", base: text })) as {
      saved: boolean;
    };
    expect(result.saved).toBe(false);
  });

  it("still loads without the setting at all", async () => {
    const { harness } = await loadOnOlderBb(true);
    expect(await harness.behavior.callRpc("status", null)).toEqual({
      collecting: false,
      missingCount: 0,
      userDictionary: "",
    });
    const result = (await harness.behavior.callRpc("saveUserDictionary", { text: "", base: "" })) as {
      saved: boolean;
      error?: string;
    };
    expect(result.saved).toBe(false);
    expect(result.error).toContain("update bb");
  });
});

/** A plain label `locale`'s shipped dictionary translates. */
function translatedLabel(locale: (typeof REGISTRY)[number]): string {
  const dictionary = dictionaryFor(locale);
  const key = Object.keys(DICTIONARIES[locale]).find(
    (candidate) =>
      /^[A-Z][a-z]+(?: [a-z]+)?$/.test(candidate) &&
      translateValue(dictionary, candidate, patternsFor(locale)) !== null,
  );
  if (key === undefined) throw new Error(`no plain label in the ${locale} dictionary`);
  return key;
}

const DESCRIPTION = "Keeps a list of fonts for every thread you open.";

/**
 * A bb with these plugins: `installed` for `plugins.list()`, `catalog` for
 * `plugins.catalog.search()`, and the callbacks the plugin subscribed to
 * `system:changed` with.
 */
async function loadWithPlugins(bbPlugins: { installed: unknown[]; catalog: unknown[] }) {
  const changes: ((event: { changes: string[] }) => void)[] = [];
  const host = createFakePluginHost({
    pluginId: "i18n",
    sdk: {
      plugins: {
        list: async () => ({ plugins: bbPlugins.installed }),
        catalog: { search: async () => ({ results: bbPlugins.catalog, collections: [], categories: [] }) },
      },
      subscribe: (args: { event: string; callback: (event: never) => void }) => {
        if (args.event === "system:changed") changes.push(args.callback as (event: { changes: string[] }) => void);
        return () => undefined;
      },
    },
  });
  await plugin(host.bb);
  return { ...host, changes };
}

const community = (pluginId: string, displayName: string, description = DESCRIPTION) => ({
  pluginId,
  entryId: pluginId,
  displayName,
  description,
  marketplace: "bb-community",
  source: `git:https://example.com/${pluginId}.git`,
  listings: [{ marketplace: "bb-community" }],
});

type Names = { names: { name: string; ids: string[]; descriptions: string[] }[] };

describe.each(REGISTRY)("names of third-party plugins, with a label of %s", (locale) => {
  const label = translatedLabel(locale);

  it("sends a third-party name a dictionary translates, with its ids and descriptions", async () => {
    const { harness } = await loadWithPlugins({
      installed: [
        { id: "local", name: label, description: DESCRIPTION, provenance: "direct", source: "/home/me/local" },
        { id: "git", name: "Git", description: null, provenance: "builtin", source: "builtin:git" },
      ],
      catalog: [
        community("third-party", label),
        community("unknown", "Zorblax Quarble Frobnicator"),
        { ...community("official", label, "bb's own plugin that has the same name."), marketplace: "bb-official" },
      ],
    });
    const { names } = (await harness.behavior.callRpc("pluginNames", null)) as Names;
    expect(names).toEqual([
      { name: label, ids: ["bb-community/third-party", "local", "third-party"], descriptions: [DESCRIPTION] },
    ]);
  });

  it("names the plugin in bb i18n translate, unless the user dictionary has the text", async () => {
    const bbPlugins = { installed: [], catalog: [community("third-party", label)] };
    const { harness } = await loadWithPlugins(bbPlugins);
    const result = await harness.behavior.runCli(["translate", "--locale", locale, label]);
    expect(result.stdout).toContain(
      "plugin name: stays English where bb shows it as the name of the plugin third-party",
    );
    const json = await harness.behavior.runCli(["translate", "--locale", locale, label, "--json"]);
    expect(JSON.parse(json.stdout ?? "")).toMatchObject({ pluginName: { ids: ["third-party"] } });

    const mine = createFakePluginHost({
      pluginId: "i18n",
      settings: { userDictionary: JSON.stringify({ [locale]: { [label]: "Mine" } }) },
      sdk: {
        plugins: {
          list: async () => ({ plugins: [] }),
          catalog: { search: async () => ({ results: bbPlugins.catalog, collections: [], categories: [] }) },
        },
      },
    });
    await plugin(mine.bb);
    const override = await mine.harness.behavior.runCli(["translate", "--locale", locale, label]);
    expect(override.stdout).toContain("translation: Mine");
    expect(override.stdout).not.toContain("plugin name:");
  });
});

describe("refreshing the names of third-party plugins", () => {
  const label = translatedLabel(REGISTRY[0]!);

  it("reads bb again when its plugins change and announces a new list", async () => {
    const bbPlugins = { installed: [] as unknown[], catalog: [] as unknown[] };
    const { harness, changes } = await loadWithPlugins(bbPlugins);
    expect(changes).toHaveLength(1);
    expect(await harness.behavior.callRpc("pluginNames", null)).toEqual({ names: [] });

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      bbPlugins.installed = [{ id: "local", name: label, description: DESCRIPTION, provenance: "direct" }];
      // Other changes of bb do not concern plugin names.
      changes[0]!({ changes: ["config-changed"] });
      vi.advanceTimersByTime(5000);
      // A burst of events is read once it settles.
      changes[0]!({ changes: ["plugins-changed"] });
      changes[0]!({ changes: ["plugin-install-jobs-changed", "plugins-changed"] });
      vi.advanceTimersByTime(1000);
    } finally {
      vi.useRealTimers();
    }
    await vi.waitFor(() =>
      expect(harness.inspection.realtimeSignals).toEqual([{ channel: "plugin-names", payload: {} }]),
    );
    const { names } = (await harness.behavior.callRpc("pluginNames", null)) as Names;
    expect(names.map(({ name }) => name)).toEqual([label]);
  });

  it("answers with no list when bb cannot list its plugins, and says why in the log", async () => {
    const { harness } = await load();
    // No list, rather than an empty one a window would take for "no plugins".
    await expect(harness.behavior.callRpc("pluginNames", null)).rejects.toThrow();
    // The CLI still answers, without a plugin-name line.
    const result = await harness.behavior.runCli(["translate", "--locale", REGISTRY[0]!, label, "--json"]);
    expect(JSON.parse(result.stdout ?? "")).not.toHaveProperty("pluginName");
    const warnings = harness.inspection.logEntries.filter(({ level }) => level === "warn").map(({ message }) => message);
    expect(warnings.some((message) => message.startsWith("plugin names: bb does not report plugin changes"))).toBe(true);
    expect(warnings.some((message) => message.startsWith("plugin names: installed plugins:"))).toBe(true);
    expect(warnings.some((message) => message.startsWith("plugin names: plugin catalog:"))).toBe(true);
  });
});
