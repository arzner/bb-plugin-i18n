import { createFakePluginHost } from "@get-bb/plugin-sdk/testing";
import { describe, expect, it, vi } from "vitest";

import plugin from "./server.js";
import { COLLECTION_FORMAT } from "./src/collector.js";
import { CONTEXT, DICTIONARIES } from "./src/dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY } from "./src/engine.js";
import type { Locale } from "./src/locale.js";
import { messagesFor, SECTION_TITLE } from "./src/messages.js";
import { issueUrl, MAX_COLLECTED_PER_LOCALE, missingTemplate } from "./src/missing-report.js";
import { PLUGIN_VERSION, REPOSITORY_URL } from "./src/plugin-info.js";
import { BB_STRINGS } from "./src/dictionaries/bb-strings.js";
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
    const result = await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "ru",
      strings: ["Case-sensitive search"],
    });
    expect(result).toEqual({ accepted: 0, collecting: false });

    const status = await harness.behavior.callRpc("status", null);
    expect(status).toEqual({ collecting: false, missingCount: 0, userDictionary: "" });
  });

  it("accumulates strings and counts repeats", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "ru",
      strings: ["Case-sensitive search", "Branch-name filter", "Case-sensitive search"],
    });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "ru",
      strings: ["Case-sensitive search"],
    });

    const { rows } = (await harness.behavior.callRpc("listMissing", {
      locale: "ru",
      limit: 10,
    })) as { rows: Row[] };

    expect(rows.map((row) => [row.text, row.count])).toEqual([
      ["Case-sensitive search", 3],
      ["Branch-name filter", 1],
    ]);
  });

  it("keeps languages apart", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "ru",
      strings: ["Branch-name filter"],
    });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "de",
      strings: ["Branch-name filter", "Case-sensitive search"],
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

    expect(ru.rows.map((row) => row.text)).toEqual(["Branch-name filter"]);
    expect(de.rows.map((row) => row.text).sort()).toEqual(["Branch-name filter", "Case-sensitive search"]);
    expect(all.rows).toHaveLength(3);
    expect(all.rows.every((row) => row.count === 1)).toBe(true);
  });

  it("collapses whitespace and drops empty and too long strings", async () => {
    const { harness } = await load({ collectMissing: true });
    // The longest of bb's strings the Russian dictionary does not translate.
    const longest = BB_STRINGS.filter((text) => translateValue(DICTIONARIES.ru, text) === null).reduce(
      (long, text) => (text.length > long.length ? text : long),
    );
    expect(longest.length).toBeLessThanOrEqual(MAX_STRING_LENGTH);
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "ru",
      strings: ["  Case-sensitive   search ", "   ", `${longest} ${longest}`, longest],
    });

    const { rows } = (await harness.behavior.callRpc("listMissing", {
      limit: 10,
    })) as { rows: Row[] };
    // The same ceiling as the frontend's filter.
    expect(rows.map((row) => row.text).sort()).toEqual(["Case-sensitive search", longest].sort());
  });

  it("says how many strings there are beyond the limit", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Accent", "Checkbox", "Apostrophe"] });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Backspace"] });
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
    expect(await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Case-sensitive search"] })).toEqual({
      accepted: 1,
      collecting: true,
    });
    expect(await harness.behavior.callRpc("setCollecting", { collecting: false })).toEqual({ saved: true });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({ collecting: false, missingCount: 1 });
  });

  it("clears one language or everything", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Branch-name filter"] });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Branch-name filter"] });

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
      harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
        locale: "ru",
        strings: Array.from({ length: 201 }, (_, index) => `s${index}`),
      }),
    ).rejects.toThrow();
  });

  it("refuses a malformed locale", async () => {
    const { harness } = await load({ collectMissing: true });
    await expect(
      harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "../ru", strings: ["x"] }),
    ).rejects.toThrow();
  });
});

describe("privacy of the collection", () => {
  /** Synthetic user content of a bb: no part of it may reach an export. */
  const SECTION = "terraform-provider-netbird";
  const EMAIL = "jane.doe@example.com";
  const USER = "jdoe-dev";
  const SECRETS = [SECTION, EMAIL, "jane", "Jane", USER, "Windrush", "merlin", "Rue North", "Coordinator", "Acme"];
  const leaks = (text: string) => SECRETS.filter((secret) => text.includes(secret));

  /** Every way the collection leaves the plugin, as text. */
  async function exports(harness: Awaited<ReturnType<typeof load>>["harness"], locale: string) {
    const { rows, total } = (await harness.behavior.callRpc("listMissing", {
      locale,
      limit: MAX_COLLECTED_PER_LOCALE,
    })) as { rows: Row[]; total: number };
    const texts = rows.map((row) => row.text);
    const report = issueUrl(REPOSITORY_URL, {
      locale: locale as Locale,
      texts,
      total,
      bbVersion: "0.51.0",
      pluginVersion: PLUGIN_VERSION,
    });
    return {
      texts,
      outputs: [
        missingTemplate(locale as Locale, texts),
        decodeURIComponent(report.url),
        (await harness.behavior.runCli(["missing", "--locale", locale, "--limit", "500"])).stdout ?? "",
        (await harness.behavior.runCli(["missing", "--json", "--limit", "500"])).stdout ?? "",
      ],
    };
  }

  /** Labels bb builds from a name, and the template each is stored as. */
  const TEMPLATED: [string, string][] = [
    [`Route ${SECTION} threads`, "Route {name} threads"],
    ["Route Acme Clients threads", "Route {name} threads"],
    [`Collapse ${SECTION} section`, "Collapse {name} section"],
    [`Expand ${SECTION} section`, "Expand {name} section"],
    [`New thread in ${SECTION} section`, "New thread in {name} section"],
    [`Collapse Coordinator: ${SECTION} threads`, "Collapse {name} threads"],
    [`Signed in as ${EMAIL}`, "Signed in as {name}"],
    [`${USER}'s GitHub avatar`, "{name}'s GitHub avatar"],
    ["Open Client Windrush", "Open {name}"],
  ];
  /** Names, titles, addresses: nothing of bb's. */
  const DROPPED = [
    `Coordinator: ${SECTION}`,
    `Codex ${EMAIL}`,
    EMAIL,
    'Codex "Rue North"@localhost',
    "Project Windrush",
    "Mention merlin in a review",
    "Mention Jane in a review",
    "Sprache der Oberfläche: Deutsch",
  ];

  it.each(REGISTRY)("hands no name, title or e-mail address to any export, %s", async (locale) => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale,
      strings: [...TEMPLATED.map(([raw]) => raw), ...DROPPED, "Case-sensitive search"],
    });

    const { texts, outputs } = await exports(harness, locale);
    for (const output of outputs) expect(leaks(output)).toEqual([]);
    // A template the language has translates its labels: they are not missing.
    const expected = TEMPLATED.filter(([raw]) => patternsFor(locale).match(raw) === null).map(([, text]) => text);
    expect(texts.sort()).toEqual([...new Set([...expected, "Case-sensitive search"])].sort());
    const { rows } = (await harness.behavior.callRpc("listMissing", { locale, limit: 50 })) as { rows: Row[] };
    // Two groups' "Route … threads" are one template, counted twice.
    expect(rows.find((row) => row.text === "Route {name} threads")?.count).toBe(2);
  });

  it("keeps only the templates of an older version, once, and of its windows", async () => {
    const host = createFakePluginHost({ pluginId: "i18n", settings: { collectMissing: true } });
    const db = host.bb.storage.database();
    db.exec(`CREATE TABLE IF NOT EXISTS missing_strings (
       locale TEXT NOT NULL, text TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 1,
       first_seen_at TEXT NOT NULL, last_seen_at TEXT NOT NULL, PRIMARY KEY (locale, text))`);
    const insert = db.prepare(`INSERT INTO missing_strings VALUES ('de', ?, 3, '2026-01-01T00:00:00.000Z', '2026-01-02T00:00:00.000Z')`);
    // 0.11.7 read every label: a machine called "release notes", threads
    // called "Accent" and "Accent!", a section; and bb's own label.
    insert.run("Open release notes");
    insert.run("Accent");
    insert.run("Accent!");
    insert.run("Route Acme threads");
    insert.run("Case-sensitive search");
    await plugin(host.bb);
    const texts = async () =>
      (((await host.harness.behavior.callRpc("listMissing", { locale: "de", limit: 10 })) as { rows: Row[] }).rows).map(
        (row) => `${row.text} ${row.count}`,
      );
    expect(await texts()).toEqual(["Route {name} threads 3"]);
    expect(db.prepare(`SELECT value FROM state WHERE key = 'collectionFormat'`).get()).toEqual({ value: COLLECTION_FORMAT });

    // A window still on the older version: its templates only.
    await host.harness.behavior.callRpc("reportMissing", {
      locale: "de",
      strings: ["Accent", "Open release notes", "Route Beta threads"],
    });
    expect(await texts()).toEqual(["Route {name} threads 4"]);
    // A window of this version skips names: bb's strings count again.
    await host.harness.behavior.callRpc("reportMissing", {
      format: COLLECTION_FORMAT,
      locale: "de",
      strings: ["Open release notes", "Case-sensitive search"],
    });
    expect((await texts()).sort()).toEqual(["Case-sensitive search 1", "Open release notes 1", "Route {name} threads 4"]);
  });

  it("collects for the languages it translates only", async () => {
    const { harness } = await load({ collectMissing: true });
    expect(await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "qa", strings: ["Accent"] })).toEqual({
      accepted: 0,
      collecting: true,
    });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({ missingCount: 0 });
  });

  it("counts what it hands out after every write, as `stats` does", async () => {
    const { bb, harness } = await load({ collectMissing: true });
    const count = async () => {
      const status = (await harness.behavior.callRpc("status", null)) as { missingCount: number };
      const stats = JSON.parse((await harness.behavior.runCli(["stats", "--json"])).stdout ?? "") as {
        missingCount: number;
      };
      expect(status.missingCount).toBe(stats.missingCount);
      return status.missingCount;
    };
    expect(await count()).toBe(0);
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Accent", `Route ${SECTION} threads`] });
    expect(await count()).toBe(2);
    // A row with a broken date, mended by the next report of its string.
    bb.storage.database().prepare(`UPDATE missing_strings SET last_seen_at = 'never' WHERE text = 'Accent'`).run();
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Checkbox"] });
    expect(await count()).toBe(2);
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Accent"] });
    expect(await count()).toBe(3);
    await harness.behavior.runCli(["clear", "--locale", "de"]);
    expect(await count()).toBe(0);
  });

  it("cleans what an older version stored, before anything reads it", async () => {
    const host = createFakePluginHost({ pluginId: "i18n", settings: { collectMissing: true } });
    // The table as 0.11.7 left it: names, an address, a German status line.
    const db = host.bb.storage.database();
    db.exec(`CREATE TABLE IF NOT EXISTS missing_strings (
       locale TEXT NOT NULL, text TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 1,
       first_seen_at TEXT NOT NULL, last_seen_at TEXT NOT NULL, PRIMARY KEY (locale, text))`);
    const insert = db.prepare(`INSERT INTO missing_strings VALUES (?, ?, ?, ?, ?)`);
    insert.run("de", `Route ${SECTION} threads`, 3, "2026-01-02T00:00:00.000Z", "2026-01-05T00:00:00.000Z");
    insert.run("de", "Route Acme threads", 2, "2026-01-01T00:00:00.000Z", "2026-01-03T00:00:00.000Z");
    insert.run("de", `Codex ${EMAIL}`, 1, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    insert.run("de", "Sprache der Oberfläche: Deutsch", 4, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    insert.run("de", "Case-sensitive search", 1, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    // bb's strings in rows the server did not write as they are.
    insert.run("de", "Checkbox", EMAIL, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    insert.run("de", "Accent", 1, EMAIL, "2026-01-01T00:00:00.000Z");
    insert.run(EMAIL, "Apostrophe", 1, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    insert.run("qa", "Backspace", 1, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    insert.run("de", "Branch-name filter", 1, "2026-99-99T88:77:66.000Z", "2026-01-01T00:00:00.000Z");
    await plugin(host.bb);

    const { rows } = (await host.harness.behavior.callRpc("listMissing", { locale: "de", limit: 10 })) as {
      rows: (Row & { firstSeenAt: string; lastSeenAt: string })[];
    };
    expect(rows).toEqual([
      {
        locale: "de",
        text: "Route {name} threads",
        count: 5,
        firstSeenAt: "2026-01-01T00:00:00.000Z",
        lastSeenAt: "2026-01-05T00:00:00.000Z",
      },
    ]);
    // The table itself was cleaned, not only what is read from it: a string
    // stored as it is by an older version may be a name, and went too.
    const stored = db.prepare(`SELECT text, count FROM missing_strings ORDER BY text`).all();
    expect(JSON.stringify(db.prepare(`SELECT * FROM missing_strings`).all())).not.toContain("jane");
    expect(stored).toEqual([{ text: "Route {name} threads", count: 5 }]);
  });

  it("hands out nothing the table holds that is not bb's, even when cleaning failed", async () => {
    const { bb, harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Case-sensitive search"] });
    // Rows the sweep never saw: written behind the plugin's back.
    const insert = bb.storage
      .database()
      .prepare(`INSERT INTO missing_strings VALUES (?, ?, ?, '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z')`);
    insert.run("de", `Codex ${EMAIL}`, 9);
    insert.run("de", `Route ${SECTION} threads`, 9);
    insert.run("ru", "Project Windrush", 9);
    // bb's strings, under what is no language code, or seen at no time.
    insert.run(EMAIL, "Case-sensitive search", 9);
    bb.storage
      .database()
      .prepare(`INSERT INTO missing_strings VALUES ('de', 'Accent', 9, ?, ?)`)
      .run(EMAIL, "2026-01-01T00:00:00.000Z");
    // SQLite takes text in an INTEGER column too.
    insert.run("de", "Checkbox", EMAIL);

    for (const locale of ["de", "ru"]) {
      const { outputs } = await exports(harness, locale);
      for (const output of outputs) expect(leaks(output)).toEqual([]);
    }
    expect(await harness.behavior.callRpc("listMissing", { locale: "de", limit: 10 })).toMatchObject({
      rows: [{ text: "Case-sensitive search", count: 1 }],
      total: 1,
    });
    expect(await harness.behavior.callRpc("status", null)).toMatchObject({ missingCount: 1 });
    const stats = await harness.behavior.runCli(["stats", "--json"]);
    expect(JSON.parse(stats.stdout ?? "")).toMatchObject({ missingCount: 1 });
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
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT,
      locale: "ru",
      strings: ["Branch-name filter", "Case-sensitive search", "Case-sensitive search"],
    });

    const result = await harness.behavior.runCli(["missing", "--limit", "1"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Case-sensitive search");
    expect(result.stdout).not.toContain("Branch-name filter");
  });

  it("filters by language", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Branch-name filter"] });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Case-sensitive search"] });

    const result = await harness.behavior.runCli(["missing", "--locale", "de"]);
    expect(result.stdout).toContain("Case-sensitive search");
    expect(result.stdout).not.toContain("Branch-name filter");
  });

  it("prints JSON on request", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Branch-name filter"] });
    const result = await harness.behavior.runCli(["missing", "--json"]);
    expect(JSON.parse(result.stdout ?? "")).toMatchObject({
      rows: [{ locale: "ru", text: "Branch-name filter", count: 1 }],
    });
  });

  it("clears the collection", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Branch-name filter"] });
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
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "ru", strings: ["Branch-name filter"] });
    await harness.behavior.callRpc("reportMissing", { format: COLLECTION_FORMAT, locale: "de", strings: ["Branch-name filter"] });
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

describe("bb's form on the plugin's details page", () => {
  it("points both fields to the settings section, in the catalog's words", async () => {
    const en = messagesFor(null);
    const { harness } = await load();
    const descriptors = harness.inspection.registrations.settingsDescriptors;
    expect(Object.keys(descriptors).sort()).toEqual(["collectMissing", "userDictionary"]);
    expect(descriptors.collectMissing).toMatchObject({
      label: en.collectLabel,
      description: en.collectSettingDescription,
    });
    expect(descriptors.userDictionary).toMatchObject({
      label: en.ownLabel,
      description: en.ownSettingDescription,
    });
    for (const { description } of Object.values(descriptors)) {
      expect(description).toContain(`${SECTION_TITLE} section`);
    }
  });

  it("shares the values with the settings section: a stale section draft is refused, a form save is kept", async () => {
    const { harness } = await load();
    const section = `{"de": {"Settings": "Optionen"}}`;
    const form = `{"de": {"Settings": "Einstellungen"}}`;
    const status = async () =>
      (await harness.behavior.callRpc("status", null)) as { collecting: boolean; userDictionary: string };

    expect(await harness.behavior.callRpc("saveUserDictionary", { text: section, base: "" })).toEqual({
      saved: true,
    });
    // bb's form field writes without a base: what it saves last is kept.
    await harness.behavior.setSettings({ userDictionary: form });
    expect((await status()).userDictionary).toBe(form);
    // The section's draft from before that save is refused, not written over it.
    expect(
      await harness.behavior.callRpc("saveUserDictionary", { text: `{"de": {"Settings": "X"}}`, base: section }),
    ).toMatchObject({ saved: false, conflict: true });
    expect((await status()).userDictionary).toBe(form);

    await harness.behavior.setSettings({ collectMissing: true });
    expect((await status()).collecting).toBe(true);
    expect(await harness.behavior.callRpc("setCollecting", { collecting: false })).toEqual({ saved: true });
    expect((await status()).collecting).toBe(false);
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

/** bb-community's authentik-login (December 2026): every language's "Sign in to {name}" reads it in part. */
const READ_IN_PART = "Sign in to bb with your authentik account.";
/** A third-party copy of bb's GitHub plugin's description: one of bb's strings, held whole by every dictionary. */
const BB_WORDS = "Browse GitHub issues and pull requests in BB, then send them to agents.";

describe("descriptions of third-party plugins (#391)", () => {
  const catalog = [
    community("authentik-login", "authentik Login", READ_IN_PART),
    community("github-aa", "GitHub AA", BB_WORDS),
    community("unknown", "Zorblax", "Frobnicates the quarbles of every zorblax you keep."),
    { ...community("official", "Official", "Sign in to bb with your official account."), marketplace: "bb-official" },
  ];

  it("sends those a language reads in part, not bb's own words nor bb's plugins'", async () => {
    const { harness } = await loadWithPlugins({ installed: [], catalog });
    const result = (await harness.behavior.callRpc("pluginNames", null)) as Names & { descriptions: string[] };
    expect(result.descriptions).toEqual([READ_IN_PART]);
  });

  it.each(REGISTRY)("says in bb i18n translate that %s shows one as written", async (locale) => {
    const { harness } = await loadWithPlugins({ installed: [], catalog });
    const text = await harness.behavior.runCli(["translate", "--locale", locale, READ_IN_PART]);
    expect(text.stdout).toContain("plugin description: a third-party plugin's description, shown as its author wrote it");
    expect(text.stdout).toContain("translation: none, a third-party plugin's description reads as written");
    // The template's value is not its key: nothing "keeps it English" but the rule.
    expect(text.stdout).not.toContain("value equals key");
    const json = JSON.parse((await harness.behavior.runCli(["translate", "--locale", locale, READ_IN_PART, "--json"])).stdout ?? "");
    expect(json).toMatchObject({ translation: null, pluginDescription: true, keptEnglish: false });
    const words = JSON.parse((await harness.behavior.runCli(["translate", "--locale", locale, BB_WORDS, "--json"])).stdout ?? "");
    expect(words.translation).not.toBeNull();
    expect(words).not.toHaveProperty("pluginDescription");
  });
});

describe("refreshing the names of third-party plugins", () => {
  const label = translatedLabel(REGISTRY[0]!);

  it("reads bb again when its plugins change and announces a new list", async () => {
    const bbPlugins = { installed: [] as unknown[], catalog: [] as unknown[] };
    const { harness, changes } = await loadWithPlugins(bbPlugins);
    expect(changes).toHaveLength(1);
    expect(await harness.behavior.callRpc("pluginNames", null)).toEqual({ names: [], descriptions: [] });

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
