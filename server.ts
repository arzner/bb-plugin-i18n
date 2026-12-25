/**
 * Backend of the plugin.
 *
 * The translation itself lives in the frontend (app.tsx + src/): dictionaries
 * are bundled and the swap happens in the DOM. The server keeps what lets the
 * dictionaries grow: a per-language collection of strings the dictionary does
 * not know yet. The frontend reports them in batches, and `bb i18n missing`
 * shows the most frequent ones, which is the work list for the next pass.
 *
 * It also keeps the user dictionary (the setting `userDictionary`), so it can
 * be edited with `bb plugin config i18n` as well as in the settings section,
 * and reaches every window of the user.
 *
 * `bb i18n translate` explains what the translator does with one string. The
 * language is a choice of the browser, so every window reports the one it
 * shows (on load, on a switch, on focus), and the server keeps the last.
 *
 * And it discovers the names of third-party plugins in the bb it runs in
 * (src/plugin-catalog.ts), which the frontend keeps English where bb shows
 * them as a plugin's name; a change of bb's plugins is announced on the
 * realtime channel `plugin-names`.
 */
import { defineRpcContract, type BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";
import { collectorFor } from "./src/collection.js";
import { COLLECTION_FORMAT, isTemplate } from "./src/collector.js";
import { REGISTRY } from "./src/engine.js";
import { explain, formatExplanation } from "./src/explain.js";
import { describeProblem, messagesFor } from "./src/messages.js";
import { MAX_COLLECTED_PER_LOCALE } from "./src/missing-report.js";
import { PluginNameCatalog } from "./src/plugin-catalog.js";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_DESCRIPTIONS_PER_NAME,
  MAX_IDS_PER_NAME,
  MAX_NAME_LENGTH,
  MAX_PLUGIN_DESCRIPTIONS,
  MAX_PLUGIN_NAMES,
  PLUGIN_NAMES_CHANNEL,
} from "./src/plugin-names.js";
import { MAX_STRING_LENGTH } from "./src/translate.js";
import {
  overridesFor,
  parseUserDictionary,
  USER_DICTIONARY_MAX_LENGTH,
} from "./src/user-dictionary.js";

/** Larger batches are refused. */
const MAX_BATCH = 200;
/**
 * Longer strings are not interface labels. The collector drops them
 * already; this guards the table against a client that does not.
 */
const MAX_TEXT_LENGTH = MAX_STRING_LENGTH;
/** Upper bound per language, so the collection cannot grow forever. */
const MAX_ROWS = MAX_COLLECTED_PER_LOCALE;

const LOCALE_CODE = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;
const locale = z.string().regex(LOCALE_CODE);
/** First and last seen as the server writes them: `Date#toISOString`, a real date. */
const isTimestamp = (value: unknown): boolean => {
  if (typeof value !== "string" || value.length !== 24) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString() === value;
};
/**
 * The languages whose strings are collected: those with a dictionary. Rows
 * under any other code are none the server wrote.
 */
const collectedLocale = (value: unknown): value is string =>
  typeof value === "string" && (REGISTRY as readonly string[]).includes(value);

/**
 * The user dictionary's text: blank, or JSON that `parseUserDictionary`
 * accepts. bb applies it to every settings write (`bb plugin config`, the
 * section's save), so broken text is refused with the reason in English. The
 * frontend parses again anyway and ignores what it cannot use.
 */
const userDictionaryText = z.string().superRefine((text, context) => {
  for (const problem of parseUserDictionary(text).problems) {
    context.addIssue({ code: "custom", message: describeProblem(messagesFor(null), problem) });
  }
});

const pluginNameEntry = z
  .object({
    name: z.string().max(MAX_NAME_LENGTH),
    ids: z.array(z.string().max(MAX_NAME_LENGTH)).max(MAX_IDS_PER_NAME),
    descriptions: z.array(z.string().max(MAX_DESCRIPTION_LENGTH)).max(MAX_DESCRIPTIONS_PER_NAME),
  })
  .strict();

const missingRow = z.object({
  locale: z.string(),
  text: z.string(),
  count: z.number().int().nonnegative(),
  firstSeenAt: z.string(),
  lastSeenAt: z.string(),
});

export const rpcContract = defineRpcContract({
  /** The frontend reports strings the dictionary of `locale` does not have. */
  reportMissing: {
    input: z
      .object({
        locale,
        strings: z.array(z.string()).max(MAX_BATCH),
        /**
         * The window's `COLLECTION_FORMAT`. A batch without it comes from a
         * window of an older version that read names too.
         */
        format: z.string().max(8).optional(),
      })
      .strict(),
    output: z
      .object({ accepted: z.number().int(), collecting: z.boolean() })
      .strict(),
  },
  /** State of the collection and the user dictionary's text, read on mount. */
  status: {
    input: z.null(),
    output: z
      .object({
        collecting: z.boolean(),
        missingCount: z.number().int(),
        userDictionary: z.string(),
      })
      .strict(),
  },
  /**
   * Saves the user dictionary's text if the saved one is still `base`, the
   * text the editor started from; otherwise `conflict` is set and nothing is
   * written, so a stale draft never wipes entries saved elsewhere meanwhile.
   * `error` says why it was not saved.
   */
  saveUserDictionary: {
    input: z
      .object({
        text: z.string().max(USER_DICTIONARY_MAX_LENGTH),
        base: z.string().max(USER_DICTIONARY_MAX_LENGTH),
      })
      .strict(),
    output: z
      .object({ saved: z.boolean(), conflict: z.boolean().optional(), error: z.string().optional() })
      .strict(),
  },
  /**
   * The most frequent untranslated strings, of one language or of all, and
   * how many there are in total (`rows` stops at `limit`).
   */
  listMissing: {
    input: z
      .object({ locale: locale.optional(), limit: z.number().int().min(1).max(MAX_ROWS) })
      .strict(),
    output: z.object({ rows: z.array(missingRow), total: z.number().int() }).strict(),
  },
  /**
   * The language a window shows, `null` for English; the newest report is
   * what `bb i18n translate` uses without `--locale`.
   */
  reportLocale: {
    input: z.object({ locale: locale.nullable() }).strict(),
    output: z.object({ saved: z.boolean() }).strict(),
  },
  /** Turns the setting `collectMissing` on or off from the settings section. */
  setCollecting: {
    input: z.object({ collecting: z.boolean() }).strict(),
    output: z.object({ saved: z.boolean(), error: z.string().optional() }).strict(),
  },
  clearMissing: {
    input: z.object({ locale: locale.optional() }).strict().nullable(),
    output: z.object({ removed: z.number().int() }).strict(),
  },
  /**
   * Names of third-party plugins in this bb that a dictionary would
   * translate, with the ids and descriptions that show where a label is
   * such a plugin's name, and the descriptions of third-party plugins that
   * a language would translate in part, kept as written
   * (src/plugin-names.ts).
   */
  pluginNames: {
    input: z.null(),
    output: z
      .object({
        names: z.array(pluginNameEntry).max(MAX_PLUGIN_NAMES),
        descriptions: z.array(z.string().max(MAX_DESCRIPTION_LENGTH)).max(MAX_PLUGIN_DESCRIPTIONS),
      })
      .strict(),
  },
});

/**
 * English, and the runtime dictionary translates bb's form fields with them.
 * bb renders every declared setting as a form on the plugin's details page
 * and the SDK cannot leave one out; the settings section hides that form
 * (src/bb-settings-form.ts), and where it cannot, and in `bb plugin config`,
 * the descriptions point to the section (README, "Your own translations").
 */
const USER_DICTIONARY_LABEL = messagesFor(null).ownLabel;
const USER_DICTIONARY_DESCRIPTION = messagesFor(null).ownSettingDescription;
const COLLECT_LABEL = messagesFor(null).collectLabel;
const COLLECT_DESCRIPTION = messagesFor(null).collectSettingDescription;

/**
 * The `userDictionary` setting, defined on its own: bb validates descriptors
 * strictly, and a bb that predates the multi-line field or setting schemas
 * would refuse the whole `define`. Such a bb gets a plain string setting (the
 * frontend still ignores text it cannot use), and one without string settings
 * at all gets none, while the rest of the plugin keeps working.
 */
function defineUserDictionary(bb: BbPluginApi) {
  try {
    return bb.settings.define({
      userDictionary: {
        type: "string",
        label: USER_DICTIONARY_LABEL,
        description: USER_DICTIONARY_DESCRIPTION,
        experimental_multiline: true,
        experimental_schema: userDictionaryText,
        default: "",
      },
    });
  } catch {
    // Fall through to the plain descriptor.
  }
  try {
    return bb.settings.define({
      userDictionary: {
        type: "string",
        label: USER_DICTIONARY_LABEL,
        description: USER_DICTIONARY_DESCRIPTION,
        default: "",
      },
    });
  } catch (error) {
    bb.log.warn(`user dictionary setting unavailable: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

const LOCALE_CHOICES = REGISTRY.join("|");
const TRANSLATE_USAGE = `bb i18n translate "<text>" [--locale ${LOCALE_CHOICES}] [--json]`;

interface TranslateArgs {
  readonly text: string;
  readonly locale?: string;
  readonly json: boolean;
}

/**
 * The arguments of `bb i18n translate`, in one pass: `--locale L` or
 * `--locale=L`, `--json`, and the text, its words joined by a space and
 * everything after "--" as it is. An unknown option or a `--locale` without
 * a value is an error rather than text or a silent default.
 */
function parseTranslateArgs(argv: readonly string[]): TranslateArgs | { error: string } {
  const words: string[] = [];
  let code: string | undefined;
  let json = false;
  for (let index = 0; index < argv.length; index += 1) {
    const word = argv[index]!;
    if (word === "--") {
      words.push(...argv.slice(index + 1));
      break;
    }
    if (word === "--json") {
      json = true;
    } else if (word === "--locale" || word.startsWith("--locale=")) {
      const value = word === "--locale" ? argv[index + 1] : word.slice("--locale=".length);
      if (word === "--locale") index += 1;
      if (value === undefined || value.length === 0) return { error: "--locale needs a language code" };
      if (!locale.safeParse(value).success) return { error: `invalid --locale: ${value}` };
      code = value;
    } else if (word.startsWith("--")) {
      return { error: `unknown option: ${word} (text that starts with -- goes after --)` };
    } else {
      words.push(word);
    }
  }
  if (words.length === 0) return { error: "missing text" };
  return { text: words.join(" "), json, ...(code === undefined ? {} : { locale: code }) };
}

/**
 * bb reports a change of its plugins as a burst of events (an install
 * registers, enables and loads); the names are read once it settles.
 */
const PLUGIN_CHANGE_DELAY_MS = 1000;

interface MissingRow {
  locale: string;
  text: string;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

export default async function plugin(bb: BbPluginApi) {
  const settings = bb.settings.define({
    collectMissing: {
      type: "boolean",
      label: COLLECT_LABEL,
      description: COLLECT_DESCRIPTION,
      default: false,
    },
  });

  const userDictionarySetting = defineUserDictionary(bb);

  // bb.sdk is read inside the calls: a harness may bind it late.
  const pluginNames = new PluginNameCatalog(
    {
      listInstalled: async () => (await bb.sdk.plugins.list()).plugins,
      searchCatalog: async () => {
        // A bb without a catalog in its SDK has installed plugins only.
        if (typeof bb.sdk.plugins.catalog?.search !== "function") return [];
        return (await bb.sdk.plugins.catalog.search({ query: "" })).results;
      },
    },
    {
      // Without realtime (an older bb) windows read the names on focus.
      onChange: () => {
        if (typeof bb.realtime?.publish === "function") bb.realtime.publish(PLUGIN_NAMES_CHANNEL, {});
      },
      onError: (message) => bb.log.warn(`plugin names: ${message}`),
    },
  );
  let pluginChange: ReturnType<typeof setTimeout> | null = null;
  try {
    const unsubscribe = bb.sdk.subscribe({
      event: "system:changed",
      callback: (event) => {
        if (!event.changes.includes("plugins-changed")) return;
        if (pluginChange !== null) clearTimeout(pluginChange);
        pluginChange = setTimeout(() => {
          pluginChange = null;
          void pluginNames.refresh();
        }, PLUGIN_CHANGE_DELAY_MS);
      },
    });
    bb.onDispose(() => {
      unsubscribe();
      if (pluginChange !== null) clearTimeout(pluginChange);
    });
  } catch (error) {
    bb.log.warn(
      `plugin names: bb does not report plugin changes (${error instanceof Error ? error.message : String(error)}); ` +
        "the names are read again when they are older than ten minutes",
    );
  }

  const db = bb.storage.database();
  bb.storage.migrate(db, [
    `CREATE TABLE IF NOT EXISTS missing_strings (
       locale TEXT NOT NULL,
       text TEXT NOT NULL,
       count INTEGER NOT NULL DEFAULT 1,
       first_seen_at TEXT NOT NULL,
       last_seen_at TEXT NOT NULL,
       PRIMARY KEY (locale, text)
     )`,
    `CREATE TABLE IF NOT EXISTS state (
       key TEXT PRIMARY KEY,
       value TEXT
     )`,
  ]);

  const upsert = db.prepare<[string, string, string, string]>(
    `INSERT INTO missing_strings (locale, text, count, first_seen_at, last_seen_at)
     VALUES (?, ?, 1, ?, ?)
     ON CONFLICT(locale, text) DO UPDATE SET
       count = count + 1,
       last_seen_at = excluded.last_seen_at`,
  );
  const exists = db.prepare<[string, string]>(
    `SELECT 1 FROM missing_strings WHERE locale = ? AND text = ?`,
  );
  const countAll = db.prepare(`SELECT COUNT(*) AS total FROM missing_strings`);
  const countLocale = db.prepare<[string]>(
    `SELECT COUNT(*) AS total FROM missing_strings WHERE locale = ?`,
  );
  const selectColumns = `SELECT locale, text, count, first_seen_at AS firstSeenAt, last_seen_at AS lastSeenAt
       FROM missing_strings`;
  const selectAll = db.prepare(`${selectColumns} ORDER BY count DESC, locale ASC, text ASC`);
  const selectLocale = db.prepare<[string]>(`${selectColumns} WHERE locale = ? ORDER BY count DESC, text ASC`);
  const selectUnsorted = db.prepare(selectColumns);
  const selectUnsortedLocale = db.prepare<[string]>(`${selectColumns} WHERE locale = ?`);
  const deleteAll = db.prepare(`DELETE FROM missing_strings`);
  const deleteLocale = db.prepare<[string]>(`DELETE FROM missing_strings WHERE locale = ?`);
  const deleteRow = db.prepare<[string, string]>(`DELETE FROM missing_strings WHERE locale = ? AND text = ?`);
  const mergeRow = db.prepare<[string, string, number, string, string]>(
    `INSERT INTO missing_strings (locale, text, count, first_seen_at, last_seen_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(locale, text) DO UPDATE SET
       count = count + excluded.count,
       first_seen_at = MIN(first_seen_at, excluded.first_seen_at),
       last_seen_at = MAX(last_seen_at, excluded.last_seen_at)`,
  );

  const readState = db.prepare<[string]>(`SELECT value FROM state WHERE key = ?`);
  const writeState = db.prepare<[string, string | null]>(
    `INSERT INTO state (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  );

  /** The language windows reported last: `null` English, `undefined` none yet. */
  const activeLocale = (): string | null | undefined =>
    (readState.get("activeLocale") as { value: string | null } | undefined)?.value;

  /** Rows in the table, whatever they hold: what `clear` removes, what fills `MAX_ROWS`. */
  const stored = (code?: string): number =>
    ((code === undefined ? countAll.get() : countLocale.get(code)) as
      | { total: number }
      | undefined)?.total ?? 0;

  /**
   * Whether a row may leave the plugin: one the collector keeps as it is
   * (src/collector.ts), under a language code. Pure, so remembered.
   */
  /**
   * Rows written before this format came from every label the window read,
   * names included ("Accent", a thread's title): one stored as it is may be
   * a name, and is dropped once. Templates hold none and stay; bb's strings
   * come back as the window sees them again.
   */
  let legacyRows = (readState.get("collectionFormat") as { value: string | null } | undefined)?.value !== COLLECTION_FORMAT;
  const fromName = (text: string): boolean => !isTemplate(text);

  const allowedRows = new Map<string, boolean>();
  const allowed = (row: { locale: string; text: string }): boolean => {
    const id = `${row.locale}\n${row.text}`;
    let verdict = allowedRows.get(id);
    if (verdict === undefined) {
      verdict =
        collectedLocale(row.locale) &&
        collectorFor(row.locale).normalize(row.text) === row.text &&
        !(legacyRows && fromName(row.text));
      if (allowedRows.size >= MAX_ROWS * 16) allowedRows.clear();
      allowedRows.set(id, verdict);
    }
    return verdict;
  };

  /**
   * The rows that may leave the plugin, most frequent first. Every export
   * reads through this, so a row an older version stored, or one a failed
   * sweep left, is never handed out, whatever the table holds.
   */
  /** A row as the server writes it: a count, ISO timestamps (SQLite takes any value). */
  const wellFormed = (row: MissingRow): boolean =>
    Number.isSafeInteger(row.count) &&
    row.count >= 0 &&
    isTimestamp(row.firstSeenAt) &&
    isTimestamp(row.lastSeenAt);
  const shown = (row: MissingRow): boolean =>
    typeof row.locale === "string" && typeof row.text === "string" && allowed(row) && wellFormed(row);
  const visible = (code?: string): MissingRow[] =>
    ((code === undefined ? selectAll.all() : selectLocale.all(code)) as MissingRow[]).filter(shown);

  /** How many rows `visible` hands out; read every few seconds, so unsorted. */
  const visibleCount = (code?: string): number =>
    ((code === undefined ? selectUnsorted.all() : selectUnsortedLocale.all(code)) as MissingRow[]).filter(shown)
      .length;

  /**
   * `visibleCount()`, kept until the next write: the settings section asks
   * every few seconds.
   */
  let missingCount: number | null = null;

  const clear = (code?: string): number => {
    const removed = stored(code);
    if (code === undefined) deleteAll.run();
    else deleteLocale.run(code);
    missingCount = null;
    return removed;
  };

  /**
   * Stores what the collector keeps of `texts`: bb's own strings as they
   * are, instances of bb's templates as the template, nothing else. Each
   * string counts once, so two sections' "Collapse … section" count two.
   */
  const insertBatch = db.transaction((code: string, texts: readonly string[], legacy: boolean) => {
    const collector = collectorFor(code);
    let accepted = 0;
    let room = MAX_ROWS - stored(code);
    for (const raw of texts) {
      const text = collector.normalize(raw);
      if (text === null || text.length > MAX_TEXT_LENGTH) continue;
      // A window of an older version read names too: only its templates.
      if (legacy && fromName(text)) continue;
      if (exists.get(code, text) === undefined) {
        if (room <= 0) continue;
        room -= 1;
      }
      const now = new Date().toISOString();
      upsert.run(code, text, now, now);
      accepted += 1;
    }
    return accepted;
  });

  const report = (code: string, texts: readonly string[], format: string | undefined): number => {
    const accepted = insertBatch(code, texts, format !== COLLECTION_FORMAT);
    if (accepted > 0) missingCount = null;
    return accepted;
  };

  /**
   * Runs what an older version stored through the collector: a row that is
   * an instance of a template merges into it, counts added and first and
   * last seen kept; a row the collector drops goes. Returns how many rows
   * changed. Normalizing is idempotent, so a second sweep changes nothing.
   */
  const sweep = db.transaction((legacy: boolean): number => {
    let changed = 0;
    const merged = new Map<string, { locale: string; text: string; count: number; first: string; last: string }>();
    for (const row of selectAll.all() as MissingRow[]) {
      // A row the server did not write as it is goes, whatever it holds.
      let text =
        collectedLocale(row.locale) && typeof row.text === "string" && wellFormed(row)
          ? collectorFor(row.locale).normalize(row.text)
          : null;
      if (legacy && text !== null && fromName(text)) text = null;
      if (text === row.text) continue;
      deleteRow.run(row.locale, row.text);
      changed += 1;
      if (text === null) continue;
      const id = `${row.locale}\n${text}`;
      const into = merged.get(id);
      merged.set(id, {
        locale: row.locale,
        text,
        count: (into?.count ?? 0) + row.count,
        first: into === undefined || row.firstSeenAt < into.first ? row.firstSeenAt : into.first,
        last: into === undefined || row.lastSeenAt > into.last ? row.lastSeenAt : into.last,
      });
    }
    for (const row of merged.values()) mergeRow.run(row.locale, row.text, row.count, row.first, row.last);
    return changed;
  });

  // What an older version stored is cleaned on load; rows of a version
  // before this format, which read every label, also lose what a name
  // could have built. Should that fail (a read-only database), `visible`
  // still hands none of it out.
  try {
    const changed = sweep(legacyRows);
    if (legacyRows) writeState.run("collectionFormat", COLLECTION_FORMAT);
    legacyRows = false;
    allowedRows.clear();
    missingCount = null;
    if (changed > 0) bb.log.info(`untranslated strings: ${changed} stored rows templated or dropped`);
  } catch (error) {
    bb.log.warn(`untranslated strings: cleaning failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  const readUserDictionary = async (): Promise<string> =>
    (await userDictionarySetting?.get())?.userDictionary ?? "";

  /**
   * Writes plugin settings through `handle` (one `define`'s settings); bb 0.39
   * has no `experimental_set`, its SDK writes plugin settings. Returns why it
   * could not, or `null`.
   */
  const writeSettings = async (
    handle: { experimental_set?: (values: never) => Promise<unknown> },
    values: Record<string, string | boolean>,
  ): Promise<string | null> => {
    if (typeof handle.experimental_set === "function") {
      await handle.experimental_set(values as never);
      return null;
    }
    if (typeof bb.sdk?.plugins?.updateSettings === "function") {
      await bb.sdk.plugins.updateSettings({ pluginId: bb.pluginId, values });
      return null;
    }
    return `this bb cannot save plugin settings from a plugin; use bb plugin config i18n set ${Object.keys(values).join(" ")}`;
  };

  const writeUserDictionary = async (text: string): Promise<string | null> => {
    if (userDictionarySetting === null) return "this bb does not support the setting; update bb";
    return writeSettings(userDictionarySetting, { userDictionary: text });
  };

  let savingUserDictionary: Promise<void> = Promise.resolve();

  const saveUserDictionary = async (
    text: string,
    base: string,
  ): Promise<{ saved: boolean; conflict?: boolean; error?: string }> => {
    const problems = parseUserDictionary(text).problems;
    if (problems.length > 0) {
      return { saved: false, error: describeProblem(messagesFor(null), problems[0]!) };
    }
    try {
      if ((await readUserDictionary()) !== base) {
        return { saved: false, conflict: true, error: "the saved text changed meanwhile" };
      }
      // Blank text is stored as the default, "".
      const error = await writeUserDictionary(text.trim().length === 0 ? "" : text);
      return error === null ? { saved: true } : { saved: false, error };
    } catch (error) {
      return { saved: false, error: error instanceof Error ? error.message : String(error) };
    }
  };

  bb.rpc.register(rpcContract, {
    async reportMissing({ locale: code, strings, format }) {
      const { collectMissing } = await settings.get();
      // Collecting switched off is not an error: the frontend learns it from
      // the answer and stops sending batches.
      if (!collectMissing) return { accepted: 0, collecting: false };
      // Only a language with a dictionary is translated, so collected.
      if (!collectedLocale(code)) return { accepted: 0, collecting: true };
      return { accepted: report(code, strings, format), collecting: true };
    },
    async status() {
      const { collectMissing } = await settings.get();
      return {
        collecting: collectMissing,
        missingCount: (missingCount ??= visibleCount()),
        userDictionary: await readUserDictionary(),
      };
    },
    saveUserDictionary({ text, base }) {
      // One save at a time: the check against `base` and the write must not
      // interleave with another window's save.
      const run = savingUserDictionary.then(() => saveUserDictionary(text, base));
      savingUserDictionary = run.then(
        () => undefined,
        () => undefined,
      );
      return run;
    },
    listMissing({ locale: code, limit }) {
      const rows = visible(code);
      return { rows: rows.slice(0, limit), total: rows.length };
    },
    reportLocale({ locale: code }) {
      writeState.run("activeLocale", code);
      return { saved: true };
    },
    async setCollecting({ collecting }) {
      try {
        const error = await writeSettings(settings, { collectMissing: collecting });
        return error === null ? { saved: true } : { saved: false, error };
      } catch (error) {
        return { saved: false, error: error instanceof Error ? error.message : String(error) };
      }
    },
    clearMissing(input) {
      return { removed: clear(input?.locale) };
    },
    async pluginNames() {
      const { names, descriptions } = await pluginNames.texts();
      return {
        names: names.map(({ name, ids, descriptions }) => ({ name, ids: [...ids], descriptions: [...descriptions] })),
        descriptions: [...descriptions],
      };
    },
  });

  const translate = async (
    argv: readonly string[],
  ): Promise<{ exitCode: number; stdout?: string; stderr?: string }> => {
    const args = parseTranslateArgs(argv);
    if ("error" in args) {
      return { exitCode: 1, stderr: `${args.error}\nusage: ${TRANSLATE_USAGE}\n` };
    }
    const { text, json, locale: localeRaw } = args;
    let code = localeRaw;
    if (code === undefined) {
      const active = activeLocale();
      if (active === undefined) {
        return {
          exitCode: 1,
          stderr: `no bb window has reported its language yet; pass --locale ${LOCALE_CHOICES}\n`,
        };
      }
      // English has no dictionary: every string is "no entry".
      code = active ?? "en";
    }
    const parsed = parseUserDictionary(await readUserDictionary());
    const userDictionaryIgnored = parsed.problems.length > 0;
    // bb not answering yet leaves the plugin-name line out, not the answer.
    const { names, descriptions } = await pluginNames.texts().catch(() => ({ names: [], descriptions: [] }));
    const explanation = explain(code, text, overridesFor(parsed.overrides, code), names, descriptions);
    const active = localeRaw === undefined;
    if (json) {
      return {
        exitCode: 0,
        stdout: JSON.stringify({ ...explanation, active, userDictionaryIgnored }),
      };
    }
    return { exitCode: 0, stdout: formatExplanation(explanation, { active, userDictionaryIgnored }) };
  };

  bb.cli.register({
    name: "i18n",
    summary: "bb interface translation: dictionary state and untranslated strings",
    commands: [
      { name: "stats", summary: "How many strings were collected", usage: "bb i18n stats [--json]" },
      {
        name: "missing",
        summary: "The most frequent untranslated strings",
        usage: `bb i18n missing [--locale ${LOCALE_CHOICES}] [--limit N] [--json]`,
      },
      {
        name: "clear",
        summary: "Clear the collected strings",
        usage: `bb i18n clear [--locale ${LOCALE_CHOICES}]`,
      },
      {
        name: "translate",
        summary: "What the translation does with one string, and which entry it uses",
        usage: TRANSLATE_USAGE,
      },
    ],
    async run(argv) {
      const [command = "stats"] = argv;
      // `translate` parses its own arguments: they include free text.
      if (command === "translate") return translate(argv.slice(1));
      const json = argv.includes("--json");
      const flag = (name: string): string | undefined => {
        const index = argv.indexOf(name);
        return index === -1 ? undefined : argv[index + 1];
      };
      const limitRaw = flag("--limit") === undefined ? undefined : Number(flag("--limit"));
      const limit =
        limitRaw !== undefined && Number.isInteger(limitRaw) && limitRaw > 0
          ? Math.min(limitRaw, 500)
          : 50;
      const localeRaw = flag("--locale");
      if (localeRaw !== undefined && !locale.safeParse(localeRaw).success) {
        return { exitCode: 1, stderr: `invalid --locale: ${localeRaw}\n` };
      }

      const { collectMissing } = await settings.get();
      const howToEnable = "enable: bb plugin config i18n set collectMissing true\n";

      if (command === "stats") {
        const payload = { collecting: collectMissing, missingCount: visibleCount(localeRaw) };
        if (json) return { exitCode: 0, stdout: JSON.stringify(payload) };
        return {
          exitCode: 0,
          stdout:
            `collecting: ${collectMissing ? "on" : "off"}\n` +
            `untranslated strings${localeRaw === undefined ? "" : ` (${localeRaw})`}: ${payload.missingCount}\n` +
            (collectMissing ? "" : howToEnable),
        };
      }

      if (command === "missing") {
        const rows = visible(localeRaw).slice(0, limit);
        if (json) return { exitCode: 0, stdout: JSON.stringify({ rows }) };
        if (rows.length === 0) {
          return {
            exitCode: 0,
            stdout: collectMissing
              ? "Nothing collected yet: browse bb in the target language and come back.\n"
              : `Collecting is off. ${howToEnable}`,
          };
        }
        const width = Math.min(
          80,
          rows.reduce((max, row) => Math.max(max, row.text.length), 0),
        );
        return {
          exitCode: 0,
          stdout:
            rows
              .map(
                (row) =>
                  `${String(row.count).padStart(5)}  ${row.locale.padEnd(3)} ${row.text.padEnd(width)}`,
              )
              .join("\n") + "\n",
        };
      }

      if (command === "clear") {
        const removed = clear(localeRaw);
        return { exitCode: 0, stdout: `removed: ${removed}\n` };
      }

      return {
        exitCode: 1,
        stderr: `unknown command: ${command}\navailable: stats, missing, clear, translate\n`,
      };
    },
  });

  bb.log.info("interface translation loaded");
}
