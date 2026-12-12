/**
 * Sidebar hints: the hints (`aria-label`) of a sidebar row that hold the
 * name the row shows. The link over a thread's row reads "Open <title>" or
 * "Open <title> (unsubmitted draft)"; the header of a project's or a
 * machine's group has "New thread in <name>" and "<name> actions". They are
 * templates of `dict/<lang>/patterns.json` with a `sidebarRow` field:
 *
 *   { "en": "Open {name}", "ru": "Открыть тред «{name}»", "sidebarRow": "thread" }
 *
 * Unlike an ordinary template, such an entry never matches a label by its
 * shape. The translator knows the row's name (the thread's title, the
 * group's name): an entry of the row's kind holds when its English with
 * that name in place of `{name}` is the whole hint, character for character,
 * as bb builds it (`Open ${title}`); `{name}` becomes the name as bb wrote
 * it, line breaks and all. So a title that reads like a key
 * ("settings") or holds the words of another template ("Notes section
 * actions", "… (unsubmitted draft)") stays the title, and a bare "{name}
 * actions" never reaches an "… actions" label anywhere else: a hint that
 * does not hold the row's name, or a place that is not such a row, gets
 * nothing from these entries.
 *
 * - `thread`: the link over a thread's row (`a[data-sidebar-thread-id]`);
 *   `{name}` is the thread's title as the row shows it (`.bb-thread-title`,
 *   its `title`).
 * - `group`: the header of a group a person named: a project's (organized
 *   by project; not bb's own Personal), a machine's (organized by machine;
 *   not bb's "No machine" or "Unknown machine") or a section's; `{name}` is
 *   the group's name. A section's hints say "section" ("<name> section
 *   actions") and have ordinary templates; bb's own groups have exact keys.
 *
 * An entry has exactly one placeholder, `{name}`, one English spelling and
 * one form, and its translation holds `{name}` exactly once: the name is
 * never dropped or doubled. No runtime imports, like patterns.ts: the build
 * (scripts/build-dictionary.mjs) loads it straight into Node.
 */

/** The rows whose hints hold their name, in the order the docs list them. */
export const SIDEBAR_ROWS = ["thread", "group"] as const;

export type SidebarRow = (typeof SIDEBAR_ROWS)[number];

/** A sidebar hint entry as the build emits it into src/dictionaries/<lang>.ts. */
export interface SidebarHintEntry {
  /** The hint with `{name}` where the row's name stands, normalized like a key. */
  readonly en: string;
  readonly text: string;
  readonly sidebarRow: SidebarRow;
}

/** A language's sidebar hint entries, by row. */
export interface SidebarHintRules {
  /** How many entries there are. */
  readonly size: number;
  /**
   * The translation of `hint`, a hint of a sidebar row of kind `row` whose
   * name is `name` (exactly as the row shows it), or `null` to leave it as
   * bb wrote it: the hint is not one of the row's entries around that name.
   */
  translate(row: SidebarRow, hint: string, name: string): string | null;
  /**
   * Whether `hint` has the words of an entry around some name. A hint the
   * translator gave such a translation is looked at again where bb puts it:
   * moved out of its row, it gets its English back.
   */
  fits(hint: string): boolean;
  /** The row's entries, for tools that explain a translation. */
  entries(): readonly SidebarHintEntry[];
}

/** `MAX_STRING_LENGTH` of translate.ts (a test keeps them equal): the ceiling of every template. */
export const MAX_SIDEBAR_HINT_LENGTH = 240;

const SLOT = "{name}";
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;

function isSidebarRow(value: unknown): value is SidebarRow {
  return typeof value === "string" && (SIDEBAR_ROWS as readonly string[]).includes(value);
}

/** The row in words, for the review sheets and `bb i18n translate`. */
export function describeSidebarRow(row: SidebarRow): string {
  switch (row) {
    case "thread":
      return "the link over a thread's row in the sidebar";
    case "group":
      return "the header of a project's or a machine's group in the sidebar";
  }
}

/**
 * Checks one entry of `patterns.json` that has a `sidebarRow` field and
 * returns it as the build emits it; throws with `where` on the first
 * problem. `en` and `text` come normalized and trimmed by the caller.
 */
export function checkSidebarHintEntry(
  { en, text, sidebarRow }: { readonly en: string; readonly text: string; readonly sidebarRow: unknown },
  where: string,
): SidebarHintEntry {
  if (!isSidebarRow(sidebarRow)) {
    throw new Error(`${where}: "${en}": sidebarRow must be one of ${SIDEBAR_ROWS.join(", ")}`);
  }
  if (en.includes("|")) throw new Error(`${where}: "${en}": a sidebar hint has one English spelling`);
  const slots = [...en.matchAll(PLACEHOLDER)].map((match) => match[0]);
  if (slots.length !== 1 || slots[0] !== SLOT) {
    throw new Error(`${where}: "${en}": a sidebar hint has exactly one placeholder, ${SLOT}`);
  }
  if (!/[A-Za-z]{2}/.test(en.replace(SLOT, ""))) {
    throw new Error(`${where}: "${en}": a sidebar hint needs English words around ${SLOT}`);
  }
  if (en.length > MAX_SIDEBAR_HINT_LENGTH) {
    throw new Error(`${where}: "${en}" is longer than ${MAX_SIDEBAR_HINT_LENGTH} characters`);
  }
  if (text.length === 0) {
    throw new Error(`${where}: "${en}" has no translation; leave the entry out to keep the hint English`);
  }
  if (text.includes("|")) throw new Error(`${where}: "${en}": a sidebar hint has no plural forms`);
  const used = [...text.matchAll(PLACEHOLDER)].map((match) => match[0]);
  if (used.length !== 1 || used[0] !== SLOT) {
    throw new Error(`${where}: "${en}": the translation must hold ${SLOT} exactly once, the row's name`);
  }
  return { en, text, sidebarRow };
}

/**
 * Groups a language's entries by row. `null` when there are none, so the
 * translator takes no extra step. Throws on the same row and English twice.
 */
export function compileSidebarHints(entries: readonly SidebarHintEntry[]): SidebarHintRules | null {
  if (entries.length === 0) return null;
  /** The words before and after `{name}`, and the translation. */
  type Shape = { readonly before: string; readonly after: string; readonly text: string };
  const byRow = new Map<SidebarRow, Shape[]>();
  const seen = new Set<string>();
  for (const entry of entries) {
    const key = `${entry.sidebarRow}\u0000${entry.en}`;
    if (seen.has(key)) throw new Error(`"${entry.en}" is listed twice for sidebarRow ${entry.sidebarRow}`);
    seen.add(key);
    const at = entry.en.indexOf(SLOT);
    const shape = { before: entry.en.slice(0, at), after: entry.en.slice(at + SLOT.length), text: entry.text };
    const shapes = byRow.get(entry.sidebarRow) ?? [];
    shapes.push(shape);
    byRow.set(entry.sidebarRow, shapes);
  }
  const around = (hint: string, { before, after }: Shape) =>
    hint.length > before.length + after.length && hint.startsWith(before) && hint.endsWith(after);
  const all = [...byRow.values()].flat();
  return {
    size: entries.length,
    entries: () => entries,
    translate(row, hint, name) {
      if (name.trim().length === 0) return null;
      // The hint is the entry's English with the name in its place, as bb
      // builds it: no split to guess ("Open Open" of a thread titled
      // "Open"; a title that ends in "(unsubmitted draft)").
      let found: string | null = null;
      for (const shape of byRow.get(row) ?? []) {
        if (hint.length !== shape.before.length + name.length + shape.after.length) continue;
        if (!around(hint, shape) || hint.slice(shape.before.length, hint.length - shape.after.length) !== name) continue;
        const output = shape.text.replace(SLOT, () => name);
        if (found !== null && found !== output) return null;
        found = output;
      }
      return found;
    },
    fits: (hint) => all.some((shape) => around(hint, shape)),
  };
}
