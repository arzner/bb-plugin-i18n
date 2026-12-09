/**
 * Backend of the plugin.
 *
 * The translation itself lives in the frontend (app.tsx + src/): dictionaries
 * are bundled and the swap happens in the DOM. The server keeps what lets the
 * dictionaries grow: a per-language collection of strings the dictionary does
 * not know yet. The frontend reports them in batches, and `bb i18n missing`
 * shows the most frequent ones, which is the work list for the next pass.
 */
import { defineRpcContract, type BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";

/** Larger batches are refused. */
const MAX_BATCH = 200;
/** Longer strings are not interface labels. */
const MAX_TEXT_LENGTH = 200;
/** Upper bound per language, so the collection cannot grow forever. */
const MAX_ROWS = 5000;

const locale = z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/);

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
      .object({ locale, strings: z.array(z.string()).max(MAX_BATCH) })
      .strict(),
    output: z
      .object({ accepted: z.number().int(), collecting: z.boolean() })
      .strict(),
  },
  /** State of the collection for the settings page. */
  status: {
    input: z.null(),
    output: z
      .object({ collecting: z.boolean(), missingCount: z.number().int() })
      .strict(),
  },
  /** The most frequent untranslated strings, of one language or of all. */
  listMissing: {
    input: z
      .object({ locale: locale.optional(), limit: z.number().int().min(1).max(500) })
      .strict(),
    output: z.object({ rows: z.array(missingRow) }).strict(),
  },
  clearMissing: {
    input: z.object({ locale: locale.optional() }).strict().nullable(),
    output: z.object({ removed: z.number().int() }).strict(),
  },
});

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
      label: "Collect untranslated strings",
      description:
        "Remember interface labels that the dictionary of the current language does not know yet. Run `bb i18n missing` to see them.",
      default: false,
    },
  });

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
  const selectTopAll = db.prepare<[number]>(
    `${selectColumns} ORDER BY count DESC, locale ASC, text ASC LIMIT ?`,
  );
  const selectTopLocale = db.prepare<[string, number]>(
    `${selectColumns} WHERE locale = ? ORDER BY count DESC, text ASC LIMIT ?`,
  );
  const deleteAll = db.prepare(`DELETE FROM missing_strings`);
  const deleteLocale = db.prepare<[string]>(`DELETE FROM missing_strings WHERE locale = ?`);

  const total = (code?: string): number =>
    ((code === undefined ? countAll.get() : countLocale.get(code)) as
      | { total: number }
      | undefined)?.total ?? 0;

  const top = (code: string | undefined, limit: number): MissingRow[] =>
    (code === undefined ? selectTopAll.all(limit) : selectTopLocale.all(code, limit)) as MissingRow[];

  const clear = (code?: string): number => {
    const removed = total(code);
    if (code === undefined) deleteAll.run();
    else deleteLocale.run(code);
    return removed;
  };

  const insertBatch = db.transaction((code: string, texts: readonly string[]) => {
    let accepted = 0;
    let room = MAX_ROWS - total(code);
    for (const raw of texts) {
      const text = raw.replace(/\s+/g, " ").trim();
      if (text.length === 0 || text.length > MAX_TEXT_LENGTH) continue;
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

  bb.rpc.register(rpcContract, {
    async reportMissing({ locale: code, strings }) {
      const { collectMissing } = await settings.get();
      // Collecting switched off is not an error: the frontend learns it from
      // the answer and stops sending batches.
      if (!collectMissing) return { accepted: 0, collecting: false };
      return { accepted: insertBatch(code, strings), collecting: true };
    },
    async status() {
      const { collectMissing } = await settings.get();
      return { collecting: collectMissing, missingCount: total() };
    },
    listMissing({ locale: code, limit }) {
      return { rows: top(code, limit) };
    },
    clearMissing(input) {
      return { removed: clear(input?.locale) };
    },
  });

  bb.cli.register({
    name: "i18n",
    summary: "bb interface translation: dictionary state and untranslated strings",
    commands: [
      { name: "stats", summary: "How many strings were collected", usage: "bb i18n stats [--json]" },
      {
        name: "missing",
        summary: "The most frequent untranslated strings",
        usage: "bb i18n missing [--locale ru|de|zh-CN|ja] [--limit N] [--json]",
      },
      {
        name: "clear",
        summary: "Clear the collected strings",
        usage: "bb i18n clear [--locale ru|de|zh-CN|ja]",
      },
    ],
    async run(argv) {
      const [command = "stats"] = argv;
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
        const payload = { collecting: collectMissing, missingCount: total(localeRaw) };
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
        const rows = top(localeRaw, limit);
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
        stderr: `unknown command: ${command}\navailable: stats, missing, clear\n`,
      };
    },
  });

  bb.log.info("interface translation loaded");
}
