/**
 * The usage panel at the bottom of the sidebar: bb 0.52's built-in
 * `provider-usage` (`dist/app.js`), shown when its "sidebar footer card" is
 * on. Every usage window of an account is a button (`dt` there):
 *
 *   <button title="<window> · <reset>" aria-label="<window>: <usage>. <reset>" aria-expanded>
 *     <span><span>short name</span><span>bar</span><span>42%</span><span aria-hidden>time left</span></span>
 *     <span>reset, " · <cost>"</span>   (expanded only)
 *   </button>
 *
 * None of it is in the snapshot of bb's strings; bb builds it at run time:
 *
 * - the short name (`st`): "Five-hour limit" and "5 hours" read "5h",
 *   "Weekly limit" reads "7d" and any other name that starts with "Weekly"
 *   starts with "7d" ("Weekly · Opus" → "7d · Opus", "Weekly usage" → "7d
 *   usage"), "Daily limit" reads "1d" ("Daily limit · Opus" → "1d · Opus");
 *   any other name stays as it is and is translated like any label;
 * - the time left until the reset (`it`): "now", "45m", "2h", "2h 33m",
 *   "3d", "3d 4h", or "—" without a reset;
 * - the hints, which join the window's name, how much of it is used and the
 *   reset in one string: `title` "<window> · <reset>" and `aria-label`
 *   "<window>: <usage>. <reset>", the reset "Reset time not reported" when
 *   the provider gives none;
 * - the expanded line: the reset (a label of its own) and, for a cost only,
 *   " · $1.50 / $5" in the browser's number format, which has no words and
 *   stays as it is.
 *
 * The entries of `dict/<lang>/patterns.json` with `"place": "usage-window"`
 * hold on such a button only:
 *
 * - An entry without `{label…}` translates a text the button shows, its
 *   short name or its time left: a template ("{n}h", "{n}d · {name}",
 *   "{n}h {n2}m") or an exact text ("now"); `{name}` is a model's name and
 *   stays as written. Such an entry is never matched anywhere else: "2m"
 *   is two million tokens elsewhere in bb, "5h" a thread's age.
 * - An entry with `{label…}` is how a hint reads in the language: bb's
 *   frame (`USAGE_HINT_FRAMES`), its parts in bb's order, each translated
 *   on its own: `{label} · {label2}` is the `title` (the window, the reset),
 *   `{label}: {label2}. {label3}` the `aria-label` (the window, the usage,
 *   the reset).
 *
 * A hint is translated only when it reads as bb builds it from parts that
 * are all bb's, in exactly one way (`parseUsageHint`): the window one of
 * bb's names (`isUsageWindowName`), the usage "{n}% used" or a cost, the
 * reset one of bb's forms (`isUsageReset`). Then each part is translated
 * by the language's own entry for it, never by another label's (a model's
 * name and a reset's date stay as written), and the hint by the frame. A
 * part without a translation, a language without the frame, or a hint that
 * reads otherwise (a provider's own window name, a model named like a
 * reset) keep the whole hint as bb wrote it: no hint is half English, and
 * no model's name is read as a label.
 *
 * No runtime imports, like titles.ts: scripts/build-dictionary.mjs loads it
 * straight into Node. engine.ts compiles a language's entries with the
 * dictionary's translations of the parts (`compileUsagePanel`).
 */

/** The `place` of the entries of patterns.json for the usage panel's windows. */
export const USAGE_WINDOW_PLACE = "usage-window";

/** An entry with `"place": "usage-window"` as the build emits it into src/dictionaries/<lang>.ts. */
export interface UsageWindowEntry {
  /** A template, an exact text or a hint's frame, normalized like a key. */
  readonly en: string;
  readonly text: string;
}

/**
 * The options of patterns.ts's compilePatterns for the texts of a window's
 * button: "{n}h" has no English word around its number, and needs none on
 * the button.
 */
export const USAGE_TEXT_PATTERN_OPTIONS = { requireWords: false } as const;

/** The hints of a window's button that bb builds from parts. */
export type UsageHint = "title" | "aria-label";

/** bb's frame of each hint: `{label}` the window, then the parts in bb's order. */
export const USAGE_HINT_FRAMES: Readonly<Record<UsageHint, string>> = {
  title: "{label} · {label2}",
  "aria-label": "{label}: {label2}. {label3}",
};

/**
 * bb's names of a window without a number or a model (bb 0.52): by kind
 * (`provider-usage`'s `normalizeUsageMeasurement`), Codex's window of
 * another length (`provider-codex`), an ACP agent's by period and its cost
 * (`provider-acp`). Each is a key of the dictionary (#178).
 */
export const USAGE_WINDOW_NAMES: readonly string[] = [
  "Five-hour limit",
  "Daily limit",
  "Weekly limit",
  "Current session",
  "Daily usage",
  "Weekly usage",
  "Monthly usage",
  "Plan usage",
  "Pay as you go",
];

/**
 * The templates of patterns.json that name a window: a kind with a model
 * (`normalizeUsageMeasurement`: "Weekly · Opus", "Five-hour limit ·
 * Gemini"), and the experimental Account Pooler's windows by length
 * (`usageWindowLabel`: "2 day limit", "1.5 hour limit").
 */
export const USAGE_WINDOW_TEMPLATES: readonly string[] = [
  "Weekly · {name}",
  "Five-hour limit · {name}",
  "Daily limit · {name}",
  "{n} day limit",
  "{n} hour limit",
];

/** bb's resets without a time (`Oe`, the hint's fallback). Keys of the dictionary. */
export const USAGE_RESET_NAMES: readonly string[] = ["Resetting now", "Reset time not reported"];

/** bb's resets with a time (`Oe`); the date is the browser's `toLocaleString`, kept. */
export const USAGE_RESET_TEMPLATES: readonly string[] = [
  "Resets in {n} min",
  "Resets in {n} hr",
  "Resets in {n} hr {n2} min",
  "Resets {name}",
];

/** How much of a window is used, when it is no cost. */
export const USAGE_USED_TEMPLATE = "{n}% used";

const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
const LABEL_SLOT = /^label\d*$/;
const TEXT_SLOT = /^(?:n|name)\d*$/;

const placeholdersOf = (value: string): string[] => [...value.matchAll(PLACEHOLDER)].map((match) => match[1]!);
const slotOf = (index: number): string => (index === 0 ? "label" : `label${index + 1}`);

/** The frame `en` is, or `null` when it is none of bb's. */
function frameOf(en: string): UsageHint | null {
  for (const [hint, frame] of Object.entries(USAGE_HINT_FRAMES) as [UsageHint, string][]) {
    if (frame === en) return hint;
  }
  return null;
}

/**
 * Checks one entry of patterns.json with `"place": "usage-window"` and
 * returns it as the build emits it; throws with `where` on the first
 * problem. `en` and `text` come normalized and trimmed by the caller.
 *
 * - A frame (an entry with `{label…}`) is one of `USAGE_HINT_FRAMES`, and
 *   its translation holds each of its slots exactly once, nothing else, and
 *   no `|`: a part is never dropped or doubled.
 * - Any other entry has `{n…}` and `{name…}` only, or no placeholder at
 *   all (an exact text, "now"); its translation uses only those of `en`.
 */
export function checkUsageWindowEntry({ en, text }: { readonly en: string; readonly text: string }, where: string): UsageWindowEntry {
  if (text.length === 0) {
    throw new Error(`${where}: "${en}" has no translation; leave the entry out to keep it English`);
  }
  const slots = placeholdersOf(en);
  if (slots.some((slot) => LABEL_SLOT.test(slot))) {
    const hint = frameOf(en);
    if (hint === null) {
      throw new Error(
        `${where}: "${en}": a usage window's entry with {label} is one of bb's hint frames: ` +
          Object.values(USAGE_HINT_FRAMES)
            .map((frame) => `"${frame}"`)
            .join(", "),
      );
    }
    const used = placeholdersOf(text);
    const expected = slots.map((_, index) => slotOf(index));
    if (text.includes("|") || used.length !== slots.length || [...used].sort().join() !== [...expected].sort().join()) {
      throw new Error(`${where}: "${en}": the translation must hold ${expected.map((slot) => `{${slot}}`).join(", ")} exactly once each`);
    }
    return { en, text };
  }
  for (const slot of slots) {
    if (!TEXT_SLOT.test(slot)) {
      throw new Error(`${where}: "${en}" uses {${slot}}; a usage window's text has {n…} and {name…}, a hint's frame {label…}`);
    }
  }
  for (const slot of placeholdersOf(text)) {
    if (!slots.includes(slot)) throw new Error(`${where}: "${en}": the translation uses {${slot}}, English lacks it`);
  }
  if (slots.length === 0 && (en.includes("|") || text.includes("|"))) {
    throw new Error(`${where}: "${en}" has no placeholder; "|" separates the alternatives of templates only`);
  }
  return { en, text };
}

/** A number as bb writes it into a window's name or a reset ("2", "1.5"). */
const NUMBER = String.raw`\d{1,12}(?:\.\d{1,6})?`;
/** A model's name or a date: one line, no space at its edges. */
const VALUE = String.raw`[^\s](?:[^\n\r  ]*[^\s])?`;
const WINDOW_SHAPES: readonly RegExp[] = [
  new RegExp(`^(?:Weekly|Five-hour limit|Daily limit) · ${VALUE}$`),
  new RegExp(`^${NUMBER} (?:day|hour) limit$`),
];
const RESET_SHAPES: readonly RegExp[] = [
  /^Resets in \d{1,12} min$/,
  /^Resets in \d{1,12} hr$/,
  /^Resets in \d{1,12} hr \d{1,12} min$/,
  // A date, in the browser's locale: it has a time, so a digit, and is no
  // "in …", which bb writes only in the forms above.
  new RegExp(`^Resets (?!in \\d)(?=[^\\n]*\\p{N})${VALUE}$`, "u"),
];
const USED = /^\d{1,12}% used$/;
/**
 * An amount of a cost (`K`: USD in the browser's number format): digits,
 * a currency sign or code ("$", "US$", "USD"), separators and spaces, no
 * word. "$1.50", "1,50 $", "US$1.50", "1,50 USD".
 */
const AMOUNT = /^(?=[^\n]*\d)(?:[\p{N}\p{Sc}\p{Zs}.,'’٫٬‎‏؜+-]|US|USD)+$/u;

/** Whether `name`, a window's name as bb wrote it, is one of bb's names (see `USAGE_WINDOW_NAMES`, `USAGE_WINDOW_TEMPLATES`). */
export function isUsageWindowName(name: string): boolean {
  return USAGE_WINDOW_NAMES.includes(name) || WINDOW_SHAPES.some((shape) => shape.test(name));
}

/** Whether `reset` is one of bb's resets as a hint holds it. */
export function isUsageReset(reset: string): boolean {
  return USAGE_RESET_NAMES.includes(reset) || RESET_SHAPES.some((shape) => shape.test(reset));
}

/** Whether `usage` is a cost as bb writes it: "<used> / <limit>". */
export function isUsageCost(usage: string): boolean {
  const amounts = usage.split(" / ");
  return amounts.length === 2 && amounts.every((amount) => AMOUNT.test(amount));
}

/** Whether `usage` is how much of a window is used as bb writes it in a hint. */
export function isUsageAmount(usage: string): boolean {
  return USED.test(usage) || isUsageCost(usage);
}

/**
 * The parts of `hint`, the hint `kind` of a window's button as bb wrote
 * it, in bb's order (the window, the reset; for `aria-label` the window,
 * the usage, the reset), or `null` when it does not read so in exactly one
 * way: every split at bb's separators is tried, and only one may give
 * bb's window, usage and reset. A window named with a reset's words, a
 * model with ": " or a date with ". " in it is read right as long as no
 * other split reads as well.
 */
export function parseUsageHint(kind: UsageHint, hint: string): readonly string[] | null {
  const at = (separator: string, from = 0): number[] => {
    const found: number[] = [];
    for (let index = hint.indexOf(separator, from); index !== -1; index = hint.indexOf(separator, index + 1)) {
      found.push(index);
    }
    return found;
  };
  let parts: string[] | null = null;
  let readings = 0;
  if (kind === "title") {
    for (const index of at(" · ")) {
      const window = hint.slice(0, index);
      const reset = hint.slice(index + 3);
      if (!isUsageWindowName(window) || !isUsageReset(reset)) continue;
      readings += 1;
      parts = [window, reset];
    }
  } else {
    for (const colon of at(": ")) {
      const window = hint.slice(0, colon);
      if (!isUsageWindowName(window)) continue;
      for (const stop of at(". ", colon + 2)) {
        const usage = hint.slice(colon + 2, stop);
        const reset = hint.slice(stop + 2);
        if (!isUsageAmount(usage) || !isUsageReset(reset)) continue;
        readings += 1;
        parts = [window, usage, reset];
      }
    }
  }
  return readings === 1 ? parts : null;
}

/** How the parts of a hint and the texts of a window's button translate in a language. */
export interface UsageParts {
  /** A text the button shows (its short name, its time left), by the place's entries only. */
  text(english: string): string | null;
  /** A window's name: bb's exact name, or a window template (a model kept as written). */
  window(name: string): string | null;
  /** "{n}% used". */
  used(usage: string): string | null;
  /** A reset: bb's exact one, or a reset template (a date kept as written). */
  reset(reset: string): string | null;
}

/** A language's usage window entries, compiled (`compileUsagePanel`). */
export interface UsagePanelRules {
  /** How many entries there are. */
  readonly size: number;
  /** The translation of a text a window's button shows, or `null` (no entry of the place gives it). */
  text(english: string): string | null;
  /**
   * The translation of `english`, the hint `kind` of a window's button as
   * bb wrote it, or `null` to keep it whole as bb wrote it.
   */
  hint(kind: UsageHint, english: string): string | null;
  /** The entries, for tools that explain a translation. */
  entries(): readonly UsageWindowEntry[];
}

/**
 * Compiles a language's usage window entries; `parts` translates the texts
 * (with the place's entries that are no frames) and the parts of a hint
 * (with the dictionary's entries for them). `null` without entries, so the
 * translator keeps every hint and text of the panel as before.
 */
export function compileUsagePanel(entries: readonly UsageWindowEntry[], parts: UsageParts): UsagePanelRules | null {
  if (entries.length === 0) return null;
  const frames = new Map<UsageHint, string>();
  for (const entry of entries) {
    const hint = frameOf(entry.en);
    if (hint !== null) frames.set(hint, entry.text);
  }
  return {
    size: entries.length,
    entries: () => entries,
    text: (english) => parts.text(english),
    hint(kind, english) {
      const frame = frames.get(kind);
      if (frame === undefined) return null;
      const found = parseUsageHint(kind, english);
      if (found === null) return null;
      const translated: string[] = [];
      for (const [index, part] of found.entries()) {
        const last = index === found.length - 1;
        const text =
          index === 0
            ? parts.window(part)
            : last
              ? parts.reset(part)
              : isUsageCost(part)
                ? part
                : parts.used(part);
        if (text === null) return null;
        translated.push(text);
      }
      // One pass: a part that holds "{label2}" (a model's name) stays as it is.
      return frame.replace(/\{label(\d*)\}/g, (whole, digits: string) => translated[digits === "" ? 0 : Number(digits) - 1] ?? whole);
    },
  };
}
