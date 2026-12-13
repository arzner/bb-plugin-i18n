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
 *   short name or its time left, one of bb's forms of it
 *   (`USAGE_NAME_TEXTS`, `USAGE_LEFT_TEXTS`): a template ("{n}h", "{n}d ·
 *   {name}", "{n}h {n2}m") or an exact text ("now"); `{name}` is a model's
 *   name and stays as written. Such an entry holds only in its span of the
 *   button, a short name only where bb shortened the window's name the
 *   button's hints hold (`isUsageShortName`), and never anywhere else: "2m"
 *   is two million tokens elsewhere in bb, "5h" a thread's age, and a
 *   provider's own window "2m" or "1d usage" is a name.
 * - An entry with `{label…}` is how a hint reads in the language: bb's
 *   frame (`USAGE_HINT_FRAMES`), its parts in bb's order, each translated
 *   on its own: `{label} · {label2}` is the `title` (the window, the reset),
 *   `{label}: {label2}. {label3}` the `aria-label` (the window, the usage,
 *   the reset).
 *
 * A hint is read together with the other hint of its button
 * (`parseUsageHints`): the window is what both start with, the reset what
 * both end with, the usage what the `aria-label` holds between them. That
 * reading is unique whatever the window's or the model's name holds (": "
 * follows the window in one hint, " · " in the other). The hint is
 * translated only when every part is bb's: the window one of bb's names
 * (`isUsageWindowName`), the usage "{n}% used" or a cost, the reset one of
 * bb's forms (`isUsageReset`). Then each part is translated by the
 * language's own entry for it, never by another label's (a model's name
 * and a reset's date stay as written), and the hint by the frame. A part
 * without an entry, a language without the frame, a button without its
 * other hint, or a hint that reads otherwise (a provider's own window name,
 * a model named like a reset) keep the whole hint as bb wrote it: no hint
 * is half English, and no model's name is read as a label.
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

/** The texts of a window's button that bb shortens: its short name (the first span) and the time left (the last). */
export type UsageText = "name" | "left";

/**
 * bb's short names of a window (`st`), the English of the entries for the
 * first span: "Five-hour limit" → "5h", "Daily limit" → "1d", "Weekly
 * limit" → "7d", with a model "7d · Opus", "Weekly usage" → "7d usage".
 */
export const USAGE_NAME_TEXTS: readonly string[] = ["{n}h", "{n}d", "{n}h · {name}", "{n}d · {name}", "{n}d usage"];

/** bb's time left until the reset (`it`), the English of the entries for the last span. */
export const USAGE_LEFT_TEXTS: readonly string[] = ["now", "{n}m", "{n}h", "{n}h {n2}m", "{n}d", "{n}d {n2}h"];

/** The short name bb shows for the window `name` (`st`): "5h", "1d", "7d", or the name as it is. */
export function shortUsageName(name: string): string {
  return name
    .replace(/^Five-hour limit(?= · |$)|^5 hours$/u, "5h")
    .replace(/^Weekly limit$|^Weekly/u, "7d")
    .replace(/^Daily limit(?= · |$)/u, "1d");
}

/**
 * Whether `english`, the text of a window's name span, is bb's short form
 * of `window`, the window's name its hints hold: bb shortened it there. A
 * provider's own name ("2m", "1d usage") is shown as it is and is no short
 * form; without the window's name nothing tells them apart.
 */
export function isUsageShortName(english: string, window: string | null): boolean {
  return window !== null && window !== english && shortUsageName(window) === english;
}

/**
 * The window names bb shortens to `english` (`shortUsageName`), for tools
 * that explain a translation without the page.
 */
export function longUsageNames(english: string): string[] {
  const rest = (short: string) => (english.startsWith(short) ? english.slice(short.length) : null);
  const candidates: string[] = [];
  const five = rest("5h");
  if (five !== null) candidates.push(`Five-hour limit${five}`, `5 hours${five}`);
  const day = rest("1d");
  if (day !== null) candidates.push(`Daily limit${day}`);
  const week = rest("7d");
  if (week !== null) candidates.push(`Weekly limit${week}`, `Weekly${week}`);
  return candidates.filter((name) => isUsageShortName(english, name));
}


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
 * - Any other entry is one of bb's short texts (`USAGE_NAME_TEXTS`,
 *   `USAGE_LEFT_TEXTS`), with `{n…}` and `{name…}` only, or no placeholder
 *   at all ("now"); its translation uses only those of `en`.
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
  if (!USAGE_NAME_TEXTS.includes(en) && !USAGE_LEFT_TEXTS.includes(en)) {
    throw new Error(
      `${where}: "${en}" is none of bb's short texts of a usage window: ` +
        [...new Set([...USAGE_NAME_TEXTS, ...USAGE_LEFT_TEXTS])].map((text) => `"${text}"`).join(", "),
    );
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

/**
 * A number as bb writes it into a window's name or a reset ("2", "1.5",
 * the Account Pooler's "0.3333333333333333" for 20 minutes: JavaScript's
 * shortest form of a double, up to 20 decimals).
 */
const NUMBER = String.raw`\d{1,12}(?:\.\d{1,20})?`;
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
 * An amount of a cost (`K`: `Intl.NumberFormat` with USD in the browser's
 * own locale, which need not be the plugin's language: "$1.50", "1,50 $",
 * "US$1.50", "١٫٥٠ US$", "1,50 щ.д.", "US$一.五〇" with Chinese decimal
 * digits): one line of at most 40 characters with a digit of any script,
 * and none of the separators bb puts around a hint's parts (": ", ". ",
 * " · "), which no currency format holds: a model's words before the
 * amount ("preview: $1.50") make no cost.
 */
const AMOUNT = /^(?=[^\n]*[\p{N}〇一二三四五六七八九])(?![^\n]*(?:: |\. | · ))[^\n]{1,40}$/u;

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

/** The parts of a window's hints, as bb wrote them. */
export interface UsageHintParts {
  readonly window: string;
  /** How much is used, `null` where only the `title` was read (`usageHintReadings`). */
  readonly usage: string | null;
  readonly reset: string;
}

/**
 * The parts of a window's hints, its `title` and its `aria-label` as bb
 * wrote them, or `null` when they do not read as bb builds them from parts
 * that are all bb's. bb writes `${window} · ${reset}` and `${window}:
 * ${usage}. ${reset}`: the window is what both start with, the reset what
 * both end with. At most one split of the `title` at " · " fits the
 * `aria-label` (at the window's end one has ": ", the other " · "), so
 * nothing in a window's or a model's name can make it read another way.
 */
export function parseUsageHints(title: string, ariaLabel: string): UsageHintParts | null {
  const found = splitUsageHints(title, ariaLabel);
  return found !== null && isUsageWindowName(found.window) && isUsageAmount(found.usage) && isUsageReset(found.reset)
    ? found
    : null;
}

/**
 * The parts of a window's hints by their structure alone (see
 * `parseUsageHints`), whatever they hold: the window's name as bb wrote
 * it, also a provider's own; `null` when the two are no pair.
 */
export function splitUsageHints(title: string, ariaLabel: string): (UsageHintParts & { readonly usage: string }) | null {
  for (let index = title.indexOf(" · "); index !== -1; index = title.indexOf(" · ", index + 1)) {
    const window = title.slice(0, index);
    const reset = title.slice(index + 3);
    const head = `${window}: `;
    const tail = `. ${reset}`;
    if (ariaLabel.length <= head.length + tail.length || !ariaLabel.startsWith(head) || !ariaLabel.endsWith(tail)) continue;
    return { window, usage: ariaLabel.slice(head.length, ariaLabel.length - tail.length), reset };
  }
  return null;
}

/**
 * Every reading of one hint alone whose parts are all bb's: the readings
 * the page may take, depending on the button's other hint. For tools that
 * explain a translation without the page (`bb i18n translate`).
 */
export function usageHintReadings(kind: UsageHint, hint: string): UsageHintParts[] {
  const at = (separator: string, from = 0): number[] => {
    const found: number[] = [];
    for (let index = hint.indexOf(separator, from); index !== -1; index = hint.indexOf(separator, index + 1)) {
      found.push(index);
    }
    return found;
  };
  const readings: UsageHintParts[] = [];
  if (kind === "title") {
    for (const index of at(" · ")) {
      const window = hint.slice(0, index);
      const reset = hint.slice(index + 3);
      if (isUsageWindowName(window) && isUsageReset(reset)) readings.push({ window, usage: null, reset });
    }
    return readings;
  }
  for (const colon of at(": ")) {
    const window = hint.slice(0, colon);
    if (!isUsageWindowName(window)) continue;
    for (const stop of at(". ", colon + 2)) {
      const usage = hint.slice(colon + 2, stop);
      const reset = hint.slice(stop + 2);
      if (usage.length > 0 && isUsageAmount(usage) && isUsageReset(reset)) readings.push({ window, usage, reset });
    }
  }
  return readings;
}

/**
 * How the parts of a hint and the texts of a window's button translate in a
 * language. A part an entry keeps English on purpose is its English; `null`
 * is a part without an entry.
 */
export interface UsageParts {
  /** A text the button shows in its span `slot`, by the place's entries for that span only. */
  text(slot: UsageText, english: string): string | null;
  /** A window's name: bb's exact name, or a window template (a model kept as written). */
  window(name: string): string | null;
  /** "{n}% used". */
  used(usage: string): string | null;
  /** A reset: bb's exact one, or a reset template (a date kept as written). */
  reset(reset: string): string | null;
  /** Whether the user dictionary has `english` as a key: then it is a label like any other. */
  userEntry(english: string): boolean;
}

/** A language's usage window entries, compiled (`compileUsagePanel`). */
export interface UsagePanelRules {
  /** How many entries there are. */
  readonly size: number;
  /**
   * The translation of a text a window's button shows in its span `slot`,
   * or `null`: no entry of the place gives it, a short name that is not
   * bb's short form of `window` (the window's name the button's hints hold,
   * `null` without them), or a text the user dictionary has (a label like
   * any other).
   */
  text(slot: UsageText, english: string, window: string | null): string | null;
  /**
   * The translation of `english`, the hint `kind` of a window's button as
   * bb wrote it, read with `other`, the button's other hint as bb wrote it
   * (`parseUsageHints`); `null` to keep it whole as bb wrote it; `undefined`
   * when the user dictionary has it, a label like any other.
   */
  hint(kind: UsageHint, english: string, other: string | null): string | null | undefined;
  /** The translation of the hint `kind` made of `parts` (bb's), or `null` to keep it whole. */
  compose(kind: UsageHint, parts: UsageHintParts): string | null;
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
    text: (slot, english, window) =>
      (slot === "left" || isUsageShortName(english, window)) && !parts.userEntry(english) ? parts.text(slot, english) : null,
    hint(kind, english, other) {
      if (parts.userEntry(english)) return undefined;
      if (other === null) return null;
      const found = kind === "title" ? parseUsageHints(english, other) : parseUsageHints(other, english);
      return found === null ? null : compose(kind, found);
    },
    compose: (kind, found) => compose(kind, found),
  };

  function compose(kind: UsageHint, found: UsageHintParts): string | null {
    const frame = frames.get(kind);
    if (frame === undefined) return null;
    const window = parts.window(found.window);
    const reset = parts.reset(found.reset);
    if (window === null || reset === null) return null;
    let translated = [window, reset];
    if (kind === "aria-label") {
      if (found.usage === null) return null;
      const usage = isUsageCost(found.usage) ? found.usage : parts.used(found.usage);
      if (usage === null) return null;
      translated = [window, usage, reset];
    }
    // One pass: a part that holds "{label2}" (a model's name) stays as it is.
    return frame.replace(/\{label(\d*)\}/g, (whole, digits: string) => translated[digits === "" ? 0 : Number(digits) - 1] ?? whole);
  }
}
