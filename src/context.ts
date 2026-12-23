/**
 * Context entries: one English label that needs another translation in one
 * place of bb ("New" over the unread messages of a thread is plural in
 * Russian, "New" elsewhere is not). They live in the optional
 * `dict/<lang>/context.json`:
 *
 *   [{ "en": "New", "ru": "Новые", "ancestorAriaLabel": "New messages" }]
 *
 * Every entry has exactly one condition, and every condition is checked
 * against bb's English, never against a translation:
 *
 * - `ancestorAriaLabel`: an element around the label has this aria-label.
 *   The plugin may have translated that aria-label already; the original
 *   English is what counts.
 * - `siblingText`: an element next to the label (beside it, or beside the
 *   element that holds it) reads this text, again in the original English.
 * - `settingsSection`: the label is inside the settings section with this
 *   title. bb marks a section with `data-settings-anchor="<title>"`, an
 *   attribute the plugin never translates.
 * - `timelineRow`: the label is this part of a row of a thread's timeline
 *   (`TIMELINE_ROW_PARTS`): `"lead"`, the row's first piece, bb's verb
 *   before what the agent did ("Read" before a path). bb marks a row with
 *   `data-timeline-row-id`; the value names a part, it is no English text.
 * - `siblingIcon`: an icon of bb's next to the label's text, in the same
 *   element (a text in an element of its own beside it is not), has this
 *   name, its `data-icon` ("open"
 *   after the arrow `ArrowUpRight` of a recent file's hover hint). The
 *   name is bb's, no English text.
 * - `markup`: the label's text is the word of one of bb's shapes that hold
 *   no English to tell them by (`CONTEXT_MARKUPS`; the selectors are
 *   `CONTEXT_MARKUP_SELECTORS` of translate.ts): "open" as the state of a
 *   pull request in the GitHub plugin's badge, a dot and the word in one
 *   element; "error" as the status after a failed row of a thread's
 *   timeline. The value names the shape, it is no English text.
 * - `plugin`: the label, a text or a hint, is inside the part of the page
 *   that this plugin draws: the nearest element with `data-bb-plugin`,
 *   which bb puts on a plugin's surfaces and on the menus and dialogs they
 *   open, has this plugin's id ("Image" in the Modal sandbox plugin,
 *   `environment-modal-sandbox`, is a container image, #407). The value is
 *   the id, no English text.
 *
 * A matching entry wins over the exact key, so `core.json` keeps the general
 * translation; where no entry matches, everything works as without
 * context.json. The first matching entry of the file wins. Pure: the DOM side
 * (reading originals) is in translator.ts, behind `ContextProbe`. No runtime
 * imports, like patterns.ts and translate.ts: scripts/build-dictionary.mjs
 * loads it straight into Node.
 */

/** `MAX_STRING_LENGTH` of translate.ts (a test keeps them equal). */
export const MAX_CONTEXT_KEY_LENGTH = 240;

/** `normalizeKey` of translate.ts. */
const normalizeKey = (raw: string): string => raw.replace(/\s+/g, " ").trim();

/** The conditions an entry can have, in the order the docs list them. */
export const CONDITIONS = [
  "ancestorAriaLabel",
  "siblingText",
  "settingsSection",
  "timelineRow",
  "siblingIcon",
  "markup",
  "plugin",
] as const;

/** An icon's name as bb writes it in `data-icon`: no whitespace (`ArrowUpRight`, `machine:linux`). */
const ICON_NAME = /^\S+$/;

/** A plugin's id as bb writes it in `data-bb-plugin`: no whitespace (`environment-modal-sandbox`, `bb--skills`). */
const PLUGIN_ID = /^\S+$/;

/**
 * The parts of a timeline row that a `timelineRow` condition names: the
 * lead, the first piece of the row's title (`TIMELINE_TITLE_SELECTOR` of
 * translate.ts), unless that piece is a link to a thread.
 */
export const TIMELINE_ROW_PARTS = ["lead"] as const;

export type TimelineRowPart = (typeof TIMELINE_ROW_PARTS)[number];

/**
 * The shapes of bb's markup that a `markup` condition names, each a word
 * of bb's that only its markup tells apart (bb 0.52's GitHub plugin, #221):
 *
 * - `github-pr-state`: a pull request's state badge ("open", "draft",
 *   "merged", "closed"), a dot and the word in one badge, in a pull
 *   request's header and in the list of pull requests.
 * - `github-issue-state`: an issue's state in the list of issues ("open",
 *   "closed"), the word in a span after the dot, in the button that opens
 *   the menu to change it.
 * - `github-review-decision`: a pull request's review decision badge right
 *   after its state badge ("approved").
 * - `github-review-state`: a review's state after the reviewer's login
 *   ("approved", "commented", "dismissed"), in a pull request's activity
 *   and in its list of reviewers.
 * - `github-issue-state-choice`: a choice of an issue's state, the dot and
 *   the capitalized word ("Open", "Closed"), in the menu of the list's
 *   state button and in the select of an issue's page (#235). The general
 *   "Open" is a verb, the action, in most languages.
 * - `github-suggestion-hint`: the hint beside a search suggestion's value
 *   under the filter ("opened by" beside `author:`, #235), so that an
 *   issue's label or title of the same words keeps them.
 * - `github-list-header`: a column header of the list of issues and pull
 *   requests ("Assignee", #240), whose column is narrower than the general
 *   word in some languages; a label "Assignee" beside a label "Status"
 *   is none.
 * - `timeline-row-status`: bb's status after a single row of an agent's
 *   work in a thread's timeline that failed or was interrupted ("error",
 *   "interrupted", #271), the last span of the row's status decoration (bb
 *   0.52 thread-detail `mL` in `yL`). The same lowercase words elsewhere (a
 *   plugin's state, a tone, a value) are none.
 * - `mention-relation`: a thread's relation badge in the composer's mention
 *   menu (#302, bb 0.52 composer `lO`), "parent" there; the row's hint
 *   reads the relation as its badge does. A timeline row's lone "parent"
 *   (bb's fallback for a change that names no parent) is none: rows.json
 *   reads it with its verb.
 * - `account-active`: the Account Pooler's badge "Active" on an account
 *   selected for new conversations (#315, bb 0.52 `account-pool` `vl`),
 *   one badge per account, right after the plan's badge in the account's
 *   row and in its details dialog. bb's general "Active" names several
 *   things (threads, automations, tasks) and reads plural in some
 *   languages.
 * - `workflow-run-time`: bb's word after a run's time on the line under
 *   the run's name in the workflows plugin's panel of a run ("elapsed",
 *   "total", #366, bb 0.52 workflows `Or`), for a run without agents; with
 *   agents the count comes first and rows.json reads the line. A row of the
 *   time and the word alone would read any value before such a word, a
 *   GitHub login "@elapsed" too.
 *
 * - `queued-sender`: bb's "From" before the sender of a queued message in
 *   its row (#389, bb 0.52 QueuedMessagesList `Ut`, the first span of
 *   `[data-queued-message-sender]`), in the words of the line's hint "From
 *   {name}" (the name hints' `queued-sender`). bb's general "From" is a
 *   word of other places, and several languages keep it English there; the
 *   row reads only this entry (translator.ts `queuedText`).
 *
 * The same words elsewhere (the GitHub plugin's search suggestions `is:open`
 * and `state:closed`, which are inserted into the query) hold no condition.
 */
export const CONTEXT_MARKUPS = [
  "github-pr-state",
  "github-issue-state",
  "github-review-decision",
  "github-review-state",
  "github-issue-state-choice",
  "github-suggestion-hint",
  "github-list-header",
  "timeline-row-status",
  "mention-relation",
  "account-active",
  "workflow-run-time",
  "queued-sender",
] as const;

export type ContextMarkup = (typeof CONTEXT_MARKUPS)[number];

export type ConditionKind = (typeof CONDITIONS)[number];

/** A context entry as the build emits it into src/dictionaries/<lang>.ts. */
export interface ContextEntry {
  readonly en: string;
  readonly text: string;
  readonly condition: ConditionKind;
  /** The English the condition compares with, normalized like a key. */
  readonly value: string;
  /** Where in bb the entry is meant for; documentation only. */
  readonly note?: string;
}

/**
 * The surroundings of one label, read as bb's original English. Each method
 * is asked only when an entry needs it.
 */
export interface ContextProbe {
  /** Original aria-labels of the elements around the label, nearest first. */
  ancestorAriaLabels(): Iterable<string>;
  /** Original texts of the nodes next to the label and next to its element. */
  siblingTexts(): Iterable<string>;
  /** Title of the settings section the label is in, or `null`. */
  settingsSection(): string | null;
  /** The part of a timeline row the label is (`TIMELINE_ROW_PARTS`), or `null` outside one. */
  timelineRowPart(): TimelineRowPart | null;
  /** The names (`data-icon`) of bb's icons next to the label and next to its element. */
  siblingIcons(): Iterable<string>;
  /**
   * Whether the label's text is the word of this shape of bb's markup
   * (`CONTEXT_MARKUPS`); asked only for the shape an entry names.
   */
  inMarkup(markup: ContextMarkup): boolean;
  /** The id of the plugin whose part of the page the label is in (the nearest `data-bb-plugin`), or `null`. */
  plugin(): string | null;
}

function holds(entry: ContextEntry, probe: ContextProbe): boolean {
  switch (entry.condition) {
    case "ancestorAriaLabel":
      for (const label of probe.ancestorAriaLabels()) {
        if (label === entry.value) return true;
      }
      return false;
    case "siblingText":
      for (const text of probe.siblingTexts()) {
        if (text === entry.value) return true;
      }
      return false;
    case "settingsSection":
      return probe.settingsSection() === entry.value;
    case "timelineRow":
      return probe.timelineRowPart() === entry.value;
    case "siblingIcon":
      for (const icon of probe.siblingIcons()) {
        if (icon === entry.value) return true;
      }
      return false;
    case "markup":
      return probe.inMarkup(entry.value as ContextMarkup);
    case "plugin":
      return probe.plugin() === entry.value;
  }
}

/** A language's context entries, grouped by key. */
export interface ContextRules {
  /** How many entries apply. */
  readonly size: number;
  /** Whether any entry has this key: the cheap check before the DOM is read. */
  has(key: string): boolean;
  /** The entries of a key, in file order. */
  entriesFor(key: string): readonly ContextEntry[];
  /** The translation of the first entry of `key` whose condition holds. */
  resolve(key: string, probe: ContextProbe): string | undefined;
}

/**
 * Groups a language's entries by key. Keys in `overridden` are dropped: an
 * entry of the user dictionary means "this label, everywhere", so it wins
 * over a shipped context entry just as it wins over the shipped exact key.
 * `null` when nothing is left, so a language without context entries takes
 * no extra step per label.
 */
export function compileContext(
  entries: readonly ContextEntry[],
  overridden?: Readonly<Record<string, string>>,
): ContextRules | null {
  const byKey = new Map<string, ContextEntry[]>();
  let size = 0;
  for (const entry of entries) {
    if (overridden !== undefined && Object.prototype.hasOwnProperty.call(overridden, entry.en)) {
      continue;
    }
    const list = byKey.get(entry.en);
    if (list === undefined) byKey.set(entry.en, [entry]);
    else list.push(entry);
    size += 1;
  }
  if (size === 0) return null;
  return {
    size,
    has: (key) => byKey.has(key),
    entriesFor: (key) => byKey.get(key) ?? [],
    resolve(key, probe) {
      const list = byKey.get(key);
      if (list === undefined) return undefined;
      for (const entry of list) {
        if (holds(entry, probe)) return entry.text;
      }
      return undefined;
    },
  };
}

/** The condition in words, for the review sheets and `bb i18n translate`. */
export function describeCondition(entry: Pick<ContextEntry, "condition" | "value">): string {
  const value = JSON.stringify(entry.value);
  switch (entry.condition) {
    case "ancestorAriaLabel":
      return `inside an element with aria-label ${value}`;
    case "siblingText":
      return `next to ${value}`;
    case "settingsSection":
      return `in the settings section ${value}`;
    case "timelineRow":
      return `as the ${entry.value} of a timeline row`;
    case "siblingIcon":
      return `next to the icon ${value}`;
    case "markup":
      return `as the word of bb's markup ${value}`;
    case "plugin":
      return `in the plugin ${value}`;
  }
}

const PLACEHOLDER = /\{(?:n|name|label|message|list)\d*\}/;

/**
 * Checks and normalizes the entries of one `dict/<lang>/context.json` and
 * throws on the first problem, naming the file and the entry. The build and
 * the tests share it.
 *
 * - Fields: `en`, the language code, exactly one condition, and an optional
 *   `note`. Any other field is a typo and fails.
 * - `en` and the condition's value are normalized like keys (`normalize`, by
 *   default trimmed with inner whitespace collapsed), the translation is
 *   trimmed (`clean`); the build passes its own of both, which also decode
 *   HTML entities, as for the other dictionary files.
 * - The translation is not empty: an entry that keeps the label English in
 *   its place says so with the English text itself.
 * - No placeholders (`{n}`, `{name}`, `{label}`, `{list}`) in the key, the
 *   translation or the condition: context entries are exact labels, and a
 *   placeholder would be shown or looked for literally.
 * - No key from `excluded` (dict/exclude.json): a sentence fragment stays
 *   English in every place.
 * - A `timelineRow` condition names one of `TIMELINE_ROW_PARTS`.
 * - A `siblingIcon` condition is an icon's name, without whitespace.
 * - A `markup` condition names one of `CONTEXT_MARKUPS`.
 * - A `plugin` condition is a plugin's id (data-bb-plugin), without whitespace.
 * - The same key and condition twice fails, whatever the translations.
 */
export interface ParseContextOptions {
  /** The language code: the field of the translation. */
  readonly lang: string;
  /** The file, for the messages. */
  readonly source: string;
  readonly normalize?: (value: string) => string;
  readonly clean?: (value: string) => string;
  /** Keys that no language translates (dict/exclude.json). */
  readonly excluded?: ReadonlySet<string>;
}

export function parseContextEntries(
  parsed: unknown,
  {
    lang,
    source,
    normalize = normalizeKey,
    clean = (value) => value.trim(),
    excluded = new Set(),
  }: ParseContextOptions,
): ContextEntry[] {
  if (!Array.isArray(parsed)) throw new Error(`${source}: expected a JSON array`);
  const allowed = new Set<string>(["en", lang, "note", ...CONDITIONS]);
  const seen = new Set<string>();
  return parsed.map((raw: unknown, index) => {
    const where = `${source}[${index}]`;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`${where}: expected an object`);
    }
    const entry = raw as Record<string, unknown>;
    for (const field of Object.keys(entry)) {
      if (!allowed.has(field)) {
        throw new Error(
          `${where}: unknown field "${field}" (fields: en, ${lang}, note, and one of ${CONDITIONS.join(", ")})`,
        );
      }
    }
    if (typeof entry.en !== "string" || typeof entry[lang] !== "string") {
      throw new Error(`${where}: needs string fields "en" and "${lang}"`);
    }
    const en = normalize(entry.en);
    if (en.length === 0) throw new Error(`${where}: "en" is empty`);
    if (en.length > MAX_CONTEXT_KEY_LENGTH) {
      throw new Error(`${where}: "en" is longer than ${MAX_CONTEXT_KEY_LENGTH} characters`);
    }
    if (PLACEHOLDER.test(en)) {
      throw new Error(`${where}: "${en}" has a placeholder; templates go to patterns.json`);
    }
    if (excluded.has(en)) {
      throw new Error(`${where}: "${en}" is a sentence fragment in dict/exclude.json and stays English`);
    }
    const text = clean(entry[lang] as string);
    if (text.length === 0) {
      throw new Error(
        `${where}: "${en}" has no translation; to keep it English in this place, write the English text`,
      );
    }
    if (PLACEHOLDER.test(text)) {
      throw new Error(`${where}: "${en}": the translation has a placeholder; templates go to patterns.json`);
    }
    const kinds = CONDITIONS.filter((kind) => kind in entry);
    if (kinds.length !== 1) {
      throw new Error(
        `${where}: "${en}" needs exactly one condition (${CONDITIONS.join(", ")}), has ${kinds.length}`,
      );
    }
    const condition = kinds[0]!;
    const rawValue = entry[condition];
    if (typeof rawValue !== "string" || normalize(rawValue).length === 0) {
      throw new Error(`${where}: "${en}": ${condition} must be a non-empty string`);
    }
    const value = normalize(rawValue);
    if (PLACEHOLDER.test(value)) {
      throw new Error(`${where}: "${en}": ${condition} has a placeholder, which would be looked for literally`);
    }
    if (condition === "timelineRow" && !(TIMELINE_ROW_PARTS as readonly string[]).includes(value)) {
      throw new Error(`${where}: "${en}": timelineRow must be one of ${TIMELINE_ROW_PARTS.join(", ")}, not ${JSON.stringify(value)}`);
    }
    if (condition === "markup" && !(CONTEXT_MARKUPS as readonly string[]).includes(value)) {
      throw new Error(`${where}: "${en}": markup must be one of ${CONTEXT_MARKUPS.join(", ")}, not ${JSON.stringify(value)}`);
    }
    if (condition === "plugin" && !PLUGIN_ID.test(value)) {
      throw new Error(`${where}: "${en}": plugin is a plugin's id (data-bb-plugin) without spaces, not ${JSON.stringify(value)}`);
    }
    if (condition === "siblingIcon" && !ICON_NAME.test(value)) {
      throw new Error(`${where}: "${en}": siblingIcon is an icon's name (data-icon) without spaces, not ${JSON.stringify(value)}`);
    }
    if (entry.note !== undefined && typeof entry.note !== "string") {
      throw new Error(`${where}: "note" must be a string`);
    }
    const identity = JSON.stringify([en, condition, value]);
    if (seen.has(identity)) {
      throw new Error(`${where}: "${en}" with ${condition} ${JSON.stringify(value)} is listed twice`);
    }
    seen.add(identity);
    const note = typeof entry.note === "string" ? entry.note.trim() : "";
    return { en, text, condition, value, ...(note.length > 0 ? { note } : {}) };
  });
}
