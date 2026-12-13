/**
 * Name hints: the hints (`aria-label`, a tooltip) around a name that one
 * place of bb shows, such as a row's or a page's. The link over a thread's
 * row in the sidebar reads "Open <title>"; the header of a project's or a
 * machine's group has "New thread in <name>" and "<name> actions"; a
 * machine's row in Settings → Machines has "Open <name>" and "<name>
 * actions"; a plugin's page has "<plugin> actions". They are templates of
 * `dict/<lang>/patterns.json` with a `place` field:
 *
 *   { "en": "Open {name}", "ru": "Открыть тред «{name}»", "place": "thread" }
 *
 * Unlike an ordinary template, such an entry never matches a label by its
 * shape. The translator knows the name the place shows (the thread's
 * title, the group's or the machine's name): an entry of the place holds
 * when its English with that name in place of `{name}` is the whole hint,
 * character for character, as bb builds it (`Open ${title}`); `{name}`
 * becomes the name as the place shows it, line breaks and all. So a name
 * that reads like a key ("settings") or holds the words of another template
 * ("Notes section actions", "… (unsubmitted draft)") stays the name, and a
 * bare "{name} actions" never reaches an "… actions" label anywhere else: a
 * hint that does not hold the place's name, or a place that is not one of
 * these, gets nothing from these entries.
 *
 * The places (`NAME_PLACES`; the translator finds them in bb's markup):
 *
 * - `thread`: the link over a thread's row in the sidebar; `{name}` is the
 *   thread's title as the row shows it.
 * - `group`: the header of a sidebar group a person named, a project's or a
 *   machine's, the tooltip of its new-thread button, and the sheet of a
 *   project group's actions on a touch screen; `{name}` is the group's
 *   name. A section's hints say "section" and have ordinary templates; bb's
 *   own groups have exact keys.
 * - `machine`: a machine's row in Settings → Machines and the header of the
 *   machine's settings page.
 * - `project`: a project's row in Settings → Projects and the header of the
 *   project's settings page.
 * - `folder`: a folder's row on a project's settings page; `{name}` is the
 *   folder's path.
 * - `plugin`: the header of a plugin's page; `{name}` is the plugin's name
 *   as the page shows it: a built-in plugin's in the language's words, a
 *   third-party plugin's as its author wrote it (plugin-names.ts).
 *
 * An entry has exactly one placeholder, `{name}`, one English spelling and
 * one form, and its translation holds `{name}` exactly once: the name is
 * never dropped or doubled. No runtime imports, like patterns.ts: the build
 * (scripts/build-dictionary.mjs) loads it straight into Node.
 */

/** The places whose hints hold their name, in the order the docs list them. */
export const NAME_PLACES = ["thread", "group", "machine", "project", "folder", "plugin"] as const;

export type NamePlace = (typeof NAME_PLACES)[number];

/** A name hint entry as the build emits it into src/dictionaries/<lang>.ts. */
export interface NameHintEntry {
  /** The hint with `{name}` where the place's name stands, normalized like a key. */
  readonly en: string;
  readonly text: string;
  readonly place: NamePlace;
}

/** A language's name hint entries, by place. */
export interface NameHintRules {
  /** How many entries there are. */
  readonly size: number;
  /**
   * The translation of `hint`, a hint of the place `place` whose name is
   * `name` (exactly as bb wrote it into the hint and the place), or `null`
   * to leave it as bb wrote it: the hint is not one of the place's entries
   * around that name. `{name}` becomes `shown`, the name as the place shows
   * it (a built-in plugin's name in the language's words); `name` by
   * default.
   */
  translate(place: NamePlace, hint: string, name: string, shown?: string): string | null;
  /**
   * Whether `hint` has the words of an entry around some name. A hint the
   * translator gave such a translation is looked at again where bb puts it:
   * moved out of its place, it gets its English back.
   */
  fits(hint: string): boolean;
  /** The entries, for tools that explain a translation. */
  entries(): readonly NameHintEntry[];
}

/** `MAX_STRING_LENGTH` of translate.ts (a test keeps them equal): the ceiling of every template. */
export const MAX_NAME_HINT_LENGTH = 240;

const SLOT = "{name}";
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;

function isNamePlace(value: unknown): value is NamePlace {
  return typeof value === "string" && (NAME_PLACES as readonly string[]).includes(value);
}

/** The place in words, for the review sheets and `bb i18n translate`. */
export function describePlace(place: NamePlace): string {
  switch (place) {
    case "thread":
      return "the link over a thread's row in the sidebar";
    case "group":
      return (
        "the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button " +
        "and a project group's touch sheet"
      );
    case "machine":
      return "a machine's row in Settings → Machines, and its settings page";
    case "project":
      return "a project's row in Settings → Projects, and its settings page";
    case "folder":
      return "a folder's row on a project's settings page";
    case "plugin":
      return "the header of a plugin's page";
  }
}

/**
 * Checks one entry of `patterns.json` that has a `place` field and returns
 * it as the build emits it; throws with `where` on the first problem. `en`
 * and `text` come normalized and trimmed by the caller.
 */
export function checkNameHintEntry(
  { en, text, place }: { readonly en: string; readonly text: string; readonly place: unknown },
  where: string,
): NameHintEntry {
  if (!isNamePlace(place)) {
    throw new Error(`${where}: "${en}": place must be one of ${NAME_PLACES.join(", ")}`);
  }
  if (en.includes("|")) throw new Error(`${where}: "${en}": a name hint has one English spelling`);
  const slots = [...en.matchAll(PLACEHOLDER)].map((match) => match[0]);
  if (slots.length !== 1 || slots[0] !== SLOT) {
    throw new Error(`${where}: "${en}": a name hint has exactly one placeholder, ${SLOT}`);
  }
  if (!/[A-Za-z]{2}/.test(en.replace(SLOT, ""))) {
    throw new Error(`${where}: "${en}": a name hint needs English words around ${SLOT}`);
  }
  if (en.length > MAX_NAME_HINT_LENGTH) {
    throw new Error(`${where}: "${en}" is longer than ${MAX_NAME_HINT_LENGTH} characters`);
  }
  if (text.length === 0) {
    throw new Error(`${where}: "${en}" has no translation; leave the entry out to keep the hint English`);
  }
  if (text.includes("|")) throw new Error(`${where}: "${en}": a name hint has no plural forms`);
  const used = [...text.matchAll(PLACEHOLDER)].map((match) => match[0]);
  if (used.length !== 1 || used[0] !== SLOT) {
    throw new Error(`${where}: "${en}": the translation must hold ${SLOT} exactly once, the place's name`);
  }
  return { en, text, place };
}

/**
 * Groups a language's entries by place. `null` when there are none, so the
 * translator takes no extra step. Throws on the same place and English twice.
 */
export function compileNameHints(entries: readonly NameHintEntry[]): NameHintRules | null {
  if (entries.length === 0) return null;
  /** The words before and after `{name}`, and the translation. */
  type Shape = { readonly before: string; readonly after: string; readonly text: string };
  const byPlace = new Map<NamePlace, Shape[]>();
  const seen = new Set<string>();
  for (const entry of entries) {
    const key = `${entry.place}\u0000${entry.en}`;
    if (seen.has(key)) throw new Error(`"${entry.en}" is listed twice for place ${entry.place}`);
    seen.add(key);
    const at = entry.en.indexOf(SLOT);
    const shape = { before: entry.en.slice(0, at), after: entry.en.slice(at + SLOT.length), text: entry.text };
    const shapes = byPlace.get(entry.place) ?? [];
    shapes.push(shape);
    byPlace.set(entry.place, shapes);
  }
  const around = (hint: string, { before, after }: Shape) =>
    hint.length > before.length + after.length && hint.startsWith(before) && hint.endsWith(after);
  const all = [...byPlace.values()].flat();
  return {
    size: entries.length,
    entries: () => entries,
    translate(place, hint, name, shown = name) {
      if (name.trim().length === 0 || shown.trim().length === 0) return null;
      // The hint is the entry's English with the name in its place, as bb
      // builds it: no split to guess ("Open Open" of a thread titled
      // "Open"; a title that ends in "(unsubmitted draft)").
      let found: string | null = null;
      for (const shape of byPlace.get(place) ?? []) {
        if (hint.length !== shape.before.length + name.length + shape.after.length) continue;
        if (!around(hint, shape) || hint.slice(shape.before.length, hint.length - shape.after.length) !== name) continue;
        const output = shape.text.replace(SLOT, () => shown);
        if (found !== null && found !== output) return null;
        found = output;
      }
      return found;
    },
    fits: (hint) => all.some((shape) => around(hint, shape)),
  };
}
