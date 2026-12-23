/**
 * Row entries: a sentence bb builds from several text nodes, translated as
 * one unit. "Waiting for approval" + "to run" + <command> are three spans of
 * one timeline row; "Its" + <b>1 child thread</b> + "will be deleted too." are
 * pieces of one dialog sentence. Translated piece by piece, such a row reads
 * half English («Ожидание одобрения to run ls»), and the word order of the
 * pieces does not fit most languages. They live in the optional
 * `dict/<lang>/rows.json`:
 *
 *   { "en": "__BB_NODE_A__Waiting for approval __BB_NODE_B__to run __BB_FIXED_C__",
 *     "ru": "__BB_NODE_A__Ожидание одобрения __BB_NODE_B__на запуск __BB_FIXED_C__" }
 *
 * Each marker stands for one text node of the row (whitespace-only nodes are
 * not pieces) and opens its slot; the slot runs up to the next marker.
 *
 * - `__BB_NODE_X__text`: a piece bb writes itself. Its English must read
 *   `text` (normalized like a key; `{n…}` and `{name…}` placeholders match a
 *   number or a name as in patterns.ts, a `{list…}` the counts bb joined
 *   with ", ", each translated by the language's count template as in
 *   patterns.ts: `CompileRowsOptions.list`), and it shows the slot X of the
 *   translation.
 * - `__BB_FIXED_X__`: a piece that is a value (a command, a tool name). It
 *   matches any text and keeps it as it is; the slot stays empty on both
 *   sides.
 *
 * The translation has the same markers, each exactly once, in the same order
 * and of the same kind, nothing before the first one, and its fixed slots
 * stay empty. Anything else is rejected, so an entry can only fill the slots
 * bb rendered: it never adds, removes or moves a node, and a marker never
 * reaches the screen. Words move between slots instead (German "zum
 * Ausführen von" + <command>).
 *
 * Spaces between slots: bb often puts a whitespace-only text node between
 * two pieces. Where the translation has no whitespace right before a
 * marker (`正在等待批准__BB_NODE_B__`), the whitespace-only nodes between
 * the two pieces are emptied (Chinese and Japanese need no space between
 * words); where it has, they stay. A space is never added. bb's one-line
 * timeline rows (`inline-flex gap-1`) ignore those nodes and space their
 * pieces with CSS, which no entry can change; an empty slot still takes a
 * gap there, so entries move words between slots instead.
 *
 * `|` in `en` separates English spellings ("1 child thread", "3 child
 * threads"), `|` in the translation separates plural forms in CLDR order,
 * chosen by the last `{n…}` of the English, as in patterns.ts.
 *
 * A row is matched around a piece that reads one of the entry's translated
 * slots: the entry's slots must lie on consecutive pieces of one small
 * element. Pieces before or after the row keep their own translation. An
 * entry with `"trailingSibling": true` ends in a fixed slot that bb renders
 * as the element right after the element of the other pieces ("Sent to" +
 * the recipient's thread link in a thread's timeline): the translator lets
 * that one piece complete the row when that element is a mention (bb's
 * link to a thread, a file or a person) holding only that piece, and
 * nothing else from outside (translator.ts).
 *
 * A row with a piece the user's own entries translate (the user dictionary)
 * is still told by its entry when it has a fixed slot, but read piece by
 * piece (`RowMatch.pieceWise`): each translated piece reads as a label of
 * its own, so the user's word wins there, and the fixed slots keep their
 * values as bb wrote them, never translated as labels, not even by the
 * user's entries (#171). Such a row is found where and as the row is found
 * without the user's entries, also one without a fixed slot, so rows meet
 * as they do without them. Pure:
 * the DOM side (reading pieces, writing slots) is in translator.ts. No
 * runtime imports, like patterns.ts and context.ts: scripts/build-dictionary.mjs
 * loads it straight into Node.
 */

/** A row entry as the build emits it into src/dictionaries/<lang>.ts. */
export interface RowEntry {
  /** Markers and normalized slot texts, alternatives joined with `|`. */
  readonly en: string;
  /** The translation: markers and slot texts, plural forms joined with `|`. */
  readonly text: string;
  /** Where in bb the entry is meant for; documentation only. */
  readonly note?: string;
  /**
   * The row's last slot, a fixed one, is the element right after the
   * element that holds the rest of the row ("Sent to" + the recipient's
   * link): the one place a row takes a value from outside that element,
   * and only a mention's.
   */
  readonly trailingSibling?: true;
}

/** One text node of a row, as the translator reads it. */
export interface RowPiece {
  /**
   * bb's English, normalized like a key; `null` when it is too long to be
   * a label (it can still be a fixed piece).
   */
  readonly text: string | null;
  /**
   * bb's English as written, whitespace at its edges included: a value a
   * placeholder takes over is read from it, so "./a  b" keeps its two
   * spaces, and a slot with a `{name}` matches only where this text has
   * the English's single spaces and no space at the edge of a name.
   * Matching uses `text`; without `raw` the values come from it.
   */
  readonly raw?: string;
  /**
   * In a protected subtree, under `translate="no"`, or a plugin name: only a
   * fixed slot may take it. Read only where a translated slot would take
   * the piece and every other piece of the row fits its slot: it may be a
   * getter that reads the page.
   */
  readonly locked: boolean;
}

/** A row that matched, and what its translated pieces show. */
export interface RowMatch {
  /** The entry that matched. */
  readonly entry: RowEntry;
  /** Index of the row's first piece in the pieces given to `match`. */
  readonly start: number;
  /**
   * Per slot, in order: the text of a translated piece, `null` for a fixed
   * one. In a row read piece by piece (`pieceWise`), a translated piece's
   * English as the pieces give it (its key), which the translator reads as
   * a label of its own.
   */
  readonly texts: readonly (string | null)[];
  /**
   * Per boundary between slot i and slot i + 1: whether the translation
   * keeps a space there. `false` empties the whitespace-only nodes between
   * the two pieces. Always `true` in a row read piece by piece.
   */
  readonly spaces: readonly boolean[];
  /**
   * The user's own entries translate a piece of the row
   * (`CompileRowsOptions.overridden`): the entry's translation is not
   * shown, each translated piece reads as a label of its own, so the user's
   * word for it wins, and the row is still told by the entry, so its fixed
   * slots keep their values as bb wrote them and its pieces are taken as
   * without the user's entries (#171).
   */
  readonly pieceWise?: true;
}

/** A language's row entries, compiled once. */
export interface RowRules {
  /** How many English alternatives are compiled. */
  readonly size: number;
  /** Whether a text can be a translated piece of some row: the cheap check before the DOM is read. */
  triggers(key: string): boolean;
  /**
   * The translated slots a text fits, `key` its key and `raw` its text as
   * bb wrote it, as one string: `""` where it fits none (only a fixed slot
   * takes it). Two texts with the same string make the same rows: the
   * slots are checked as `match` checks them.
   */
  slotsOf(key: string, raw: string): string;
  /** The row around `pieces[at]`, or `null` when no entry matches there. */
  match(pieces: readonly RowPiece[], at: number): RowMatch | null;
}

export type SlotKind = "NODE" | "FIXED";

/** One slot of a marker string. */
export interface Slot {
  readonly kind: SlotKind;
  /** The marker's letter: A for the first piece, B for the second, … */
  readonly letter: string;
  /** The slot's text as written, edges included. */
  readonly raw: string;
}

/** `normalizeKey` of translate.ts. */
const normalizeKey = (raw: string): string => raw.replace(/\s+/g, " ").trim();

const MARKER = /__BB_(NODE|FIXED)_([A-Z])__/g;
/** What is left of a marker after the whole ones are cut out: a typo. */
const MARKER_REMNANT = /__BB_|_BB_[A-Z]|__BB/;

/** The letter of the i-th marker: A, B, …, Z. */
export const letterOf = (index: number): string => String.fromCharCode(65 + index);

/** At most this many pieces in a row: one per letter. */
export const MAX_ROW_SLOTS = 26;

/** How many pieces' `summaryTail` a language's rows keep (`compileRows`). */
const TAIL_MEMO = 1024;

/** `MAX_STRING_LENGTH` of translate.ts: the longest English slot text. */
export const MAX_SLOT_LENGTH = 240;

/** The marker of a slot as it is written. */
export const markerOf = (kind: SlotKind, letter: string): string => `__BB_${kind}_${letter}__`;

/**
 * Splits a marker string into its slots, or `null` when it is not one:
 * text before the first marker, no marker at all, or something that looks
 * like a marker but is not a whole one (`__BB_NODE_A_`).
 */
export function splitMarkers(value: string): Slot[] | null {
  const slots: { kind: SlotKind; letter: string; raw: string }[] = [];
  let last = 0;
  for (const match of value.matchAll(MARKER)) {
    const between = value.slice(last, match.index);
    if (slots.length === 0) {
      if (between.trim().length > 0) return null;
    } else {
      slots[slots.length - 1]!.raw = between;
    }
    slots.push({ kind: match[1] as SlotKind, letter: match[2]!, raw: "" });
    last = match.index + match[0].length;
  }
  if (slots.length === 0) return null;
  slots[slots.length - 1]!.raw = value.slice(last);
  if (slots.some((slot) => MARKER_REMNANT.test(slot.raw))) return null;
  return slots;
}

/**
 * Decodes a translation against the slots of its English: the translated
 * slots' texts in order (`""` for a fixed slot), or `null` unless every
 * marker of the English appears exactly once, in the same order and of the
 * same kind, no other marker appears, nothing stands before the first one,
 * and the fixed slots stay empty. The runtime only writes what this returns.
 */
export function decodeRow(translation: string, english: readonly Slot[]): string[] | null {
  const slots = splitMarkers(translation);
  if (slots === null || slots.length !== english.length) return null;
  const texts: string[] = [];
  for (let index = 0; index < slots.length; index += 1) {
    const slot = slots[index]!;
    const expected = english[index]!;
    if (slot.kind !== expected.kind || slot.letter !== expected.letter) return null;
    const text = slot.raw.trim();
    if (slot.kind === "FIXED" && text.length > 0) return null;
    texts.push(text);
  }
  return texts;
}

/**
 * Whether the translation keeps a space between slot i and slot i + 1:
 * whitespace right before the marker of slot i + 1.
 */
function spacesOf(translation: string): boolean[] {
  const slots = splitMarkers(translation) ?? [];
  return slots.slice(0, -1).map((slot) => /\s$/.test(slot.raw));
}

// Placeholders: the syntax and slots of patterns.ts.
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
const NUMBER_SLOT = /^n\d*$/;
const NAME_SLOT = /^name\d*$/;
const LIST_SLOT = /^list\d*$/;
/**
 * A row's `{n}`: digits, a count grouped with commas or a decimal. Where no
 * entry lays over the pieces so, a count the browser grouped with another
 * separator is read too (`groupedNumberSource`, #400), as templates read
 * it (patterns.ts, #230).
 */
const NUMBER_SOURCE = String.raw`(\d{1,3}(?:,\d{3})+|\d{1,12}(?:\.\d{1,6})?)`;

/**
 * A row's `{n}` that also reads a count as a browser writes it with
 * `toLocaleString` where it groups the digits with a no-break space
 * (Russian, Ukrainian: "1 000"), a narrow no-break space (French:
 * "1 000") or an apostrophe (Swiss German: "1’000"), and with a dot where
 * the browser's own number format groups so (German, Brazilian Portuguese:
 * "1.000.000"; `dots`), as patterns.ts's `groupedNumberSource` (#230; this
 * module has no runtime imports, rows.test.ts keeps the two alike).
 * `written`: over bb's text as written, whose no-break spaces the key holds
 * as ASCII spaces; the value then stands only with one separator of a
 * browser's format throughout (`GroupedCounts.written`), never an ASCII
 * space, which stands between two numbers bb wrote apart.
 */
function groupedNumberSource(dots: boolean, written: boolean): string {
  const separators = `${written ? "\u00a0\u202f" : " "}'\u2019${dots ? "." : ""}`;
  return String.raw`(\d{1,3}(?:,\d{3})+|\d{1,3}(?:[${separators}]\d{3})+|\d{1,12}(?:\.\d{1,6})?)`;
}

/** How a browser groups a count's digits, as `groupedNumberSource` reads them (patterns.ts `numberGroups`). */
interface GroupedCounts {
  /** A grouped count as bb wrote it: one separator throughout, a no-break space, a narrow one, an apostrophe or, with `dots`, a dot. */
  readonly written: RegExp;
  /** A value that only the grouped reading reads: digits grouped with a space, an apostrophe or a dot. */
  readonly value: RegExp;
  /** Cheap check before a grouped regex runs: digits, a separator, three digits. */
  readonly hint: RegExp;
  /** Whether a dot groups digits ("1.000" is a thousand). */
  readonly dots: boolean;
}

function groupedCounts(dots: boolean): GroupedCounts {
  const separators = dots ? "[ '\u2019.]" : "[ '\u2019]";
  return {
    written: new RegExp(String.raw`^\d{1,3}([\u00a0\u202f'\u2019${dots ? "." : ""}])\d{3}(?:\1\d{3})*$`),
    value: new RegExp(String.raw`^\d{1,3}(?:${separators}\d{3})+$`),
    hint: new RegExp(String.raw`\d${separators}\d{3}`),
    dots,
  };
}

/**
 * Whether `locale`'s number format (the browser's own without one, as bb's
 * `toLocaleString` writes counts) groups digits with a dot: "1.000.000"
 * (patterns.ts `groupsWithDots`).
 */
function groupsWithDots(locale: string | undefined): boolean {
  try {
    return new Intl.NumberFormat(locale).formatToParts(1000000).some((part) => part.type === "group" && part.value === ".");
  } catch {
    return false;
  }
}

/** A count grouped with dots: "1.000", "1.000.000". */
const DOT_GROUPED = /^\d{1,3}(?:\.\d{3})+$/;

/**
 * The count a number slot's value stands for, to pick a plural form: its
 * group separators dropped; with `dots`, a value grouped with dots is a
 * whole number ("1.000" a thousand, not one), as patterns.ts `countOf`.
 */
function countOf(value: string, dots: boolean): number {
  if (dots && DOT_GROUPED.test(value)) return Number(value.replace(/\./g, ""));
  return Number(value.replace(/[,\s'\u2019]/g, ""));
}
/** A `{name}`: up to the 240 characters of a whole label, as in patterns.ts. */
const NAME_SOURCE = String.raw`(\S(?:[^\n]{0,238}\S)?)`;
/**
 * A `{list}`: counts bb joined with ", " ("2 files, 1 search"), one line of
 * up to the 240 characters of a label, as a template's `{list}` reads it
 * (patterns.ts). It starts with a digit, as every count does, so the check
 * fails at once on most texts; the count templates decide on the items
 * (`CompileRowsOptions.list`).
 */
const LIST_SOURCE = String.raw`(\d(?:[^\n\r\u2028\u2029]{0,238}\S)?)`;
const sourceOf = (name: string): string =>
  NUMBER_SLOT.test(name) ? NUMBER_SOURCE : LIST_SLOT.test(name) ? LIST_SOURCE : NAME_SOURCE;
const CLDR_ORDER: readonly Intl.LDMLPluralRule[] = ["zero", "one", "two", "few", "many", "other"];

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const placeholdersOf = (value: string): string[] => [...value.matchAll(PLACEHOLDER)].map((match) => match[1]!);

interface CompiledSlot {
  readonly kind: SlotKind;
  /** The English of a translated slot without placeholders. */
  readonly literal: string | null;
  /** The English of a translated slot with placeholders, anchored. */
  readonly regex: RegExp | null;
  /** The same over bb's text as written: any whitespace where `regex` has a space. */
  readonly rawRegex: RegExp | null;
  /** Longest literal piece of a slot with placeholders: a cheap `includes` first. */
  readonly hint: string;
  /** Placeholder names of the slot, in order. */
  readonly names: readonly string[];
  /**
   * The slot's English, normalized, for the regexes of the grouped
   * reading of its counts (`compileRows`); `null` where it has no `{n…}`.
   */
  readonly counted: string | null;
  /** Length of the slot's English without placeholders. */
  readonly length: number;
  /**
   * Whether the slot's English starts or ends with a `{name…}`: there, bb's
   * whitespace belongs to the name and must stay; elsewhere it is around a
   * word of bb's and may go.
   */
  readonly nameAtStart: boolean;
  readonly nameAtEnd: boolean;
}

/** bb's text of a piece without the whitespace at an edge where the slot has a word, not a name. */
function edgesOf(raw: string, slot: CompiledSlot): string {
  const start = slot.nameAtStart ? raw : raw.trimStart();
  return slot.nameAtEnd ? start : start.trimEnd();
}

interface CompiledAlternative {
  readonly entry: RowEntry;
  readonly slots: readonly CompiledSlot[];
  /** Per plural form: the slot texts. */
  readonly forms: readonly (readonly string[])[];
  /** Per plural form: the spaces between slots. */
  readonly spaces: readonly (readonly boolean[])[];
  /** The `{n…}` that picks the plural form, or `null`. */
  readonly pluralSlot: string | null;
  /** Length of the English slot texts: the most specific entry is tried first. */
  readonly literalLength: number;
  /**
   * The row's last slot may take a piece that goes on with the later
   * concepts of a work summary (`CompileRowsOptions.summaryTail`): a
   * translated slot without a `{name}`, at the end of the row.
   */
  readonly takesTail: boolean;
  /**
   * The user's entries translate one of its words-only slots: the row is
   * read piece by piece (`RowMatch.pieceWise`). Set by `compileRows`.
   */
  readonly overridden?: true;
}

/**
 * The regexes of a translated slot's English `text` with placeholders, a
 * `{n…}` read by `numberSource`: over the key (`regex`) and over bb's text
 * as written (`rawRegex`, any whitespace where the English has a space).
 */
function slotRegexes(text: string, numberSource: string): { readonly regex: RegExp; readonly rawRegex: RegExp } {
  const loose = (literal: string) => escapeRegExp(literal).replace(/ /g, "\\s+");
  const source = (name: string) => (NUMBER_SLOT.test(name) ? numberSource : sourceOf(name));
  let regex = "^";
  let rawRegex = "^";
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER)) {
    const literal = text.slice(last, match.index);
    regex += escapeRegExp(literal) + source(match[1]!);
    rawRegex += loose(literal) + source(match[1]!);
    last = match.index + match[0].length;
  }
  const tail = text.slice(last);
  return { regex: new RegExp(`${regex}${escapeRegExp(tail)}$`), rawRegex: new RegExp(`${rawRegex}${loose(tail)}$`) };
}

function compileSlot(slot: Slot, where: string, seen: Set<string>): CompiledSlot {
  const text = normalizeKey(slot.raw);
  if (slot.kind === "FIXED") {
    if (text.length > 0) throw new Error(`${where}: fixed slot ${slot.letter} must be empty, has "${text}"`);
    return {
      kind: "FIXED",
      literal: null,
      regex: null,
      rawRegex: null,
      hint: "",
      names: [],
      counted: null,
      length: 0,
      nameAtStart: false,
      nameAtEnd: false,
    };
  }
  if (text.length === 0) throw new Error(`${where}: slot ${slot.letter} has no English text`);
  if (text.length > MAX_SLOT_LENGTH) {
    throw new Error(`${where}: slot ${slot.letter} is longer than ${MAX_SLOT_LENGTH} characters`);
  }
  const names: string[] = [];
  let hint = "";
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER)) {
    const name = match[1]!;
    if (!NUMBER_SLOT.test(name) && !NAME_SLOT.test(name) && !LIST_SLOT.test(name)) {
      throw new Error(`${where}: unknown placeholder {${name}}; use {n…}, {name…} or {list…}`);
    }
    if (seen.has(name)) throw new Error(`${where}: placeholder {${name}} appears twice`);
    if (names.length > 0 && match.index === last) {
      throw new Error(`${where}: placeholders {${names[names.length - 1]}} and {${name}} touch`);
    }
    seen.add(name);
    const literal = text.slice(last, match.index);
    if (literal.trim().length > hint.length) hint = literal.trim();
    names.push(name);
    last = match.index + match[0].length;
  }
  const length = text.replace(PLACEHOLDER, "").length;
  if (names.length === 0) {
    return {
      kind: "NODE",
      literal: text,
      regex: null,
      rawRegex: null,
      hint: "",
      names,
      counted: null,
      length,
      nameAtStart: false,
      nameAtEnd: false,
    };
  }
  const tail = text.slice(last);
  if (tail.trim().length > hint.length) hint = tail.trim();
  const { regex, rawRegex } = slotRegexes(text, NUMBER_SOURCE);
  return {
    kind: "NODE",
    literal: null,
    regex,
    rawRegex,
    hint,
    names,
    counted: names.some((name) => NUMBER_SLOT.test(name)) ? text : null,
    length,
    nameAtStart: /^\{name\d*\}/.test(text),
    nameAtEnd: /\{name\d*\}$/.test(text),
  };
}

/**
 * Compiles one English alternative of an entry and its plural forms; throws
 * on the first problem, naming `where`.
 */
function compileAlternative(
  entry: RowEntry,
  english: string,
  forms: readonly string[],
  categories: readonly Intl.LDMLPluralRule[],
  where: string,
): CompiledAlternative {
  const slots = splitMarkers(english);
  if (slots === null) {
    throw new Error(`${where}: "en" must start with a marker such as __BB_NODE_A__, and markers must be whole`);
  }
  if (slots.length < 2) throw new Error(`${where}: a row has at least two pieces; one piece is an exact key`);
  if (slots.length > MAX_ROW_SLOTS) throw new Error(`${where}: more than ${MAX_ROW_SLOTS} pieces`);
  slots.forEach((slot, index) => {
    if (slot.letter !== letterOf(index)) {
      throw new Error(`${where}: marker ${index + 1} is ${markerOf(slot.kind, slot.letter)}; letters run A, B, C, … in order`);
    }
  });
  if (entry.trailingSibling !== undefined && entry.trailingSibling !== true) {
    throw new Error(`${where}: "trailingSibling" is true or left out`);
  }
  if (entry.trailingSibling === true && slots[slots.length - 1]!.kind !== "FIXED") {
    throw new Error(`${where}: a row with "trailingSibling" ends in a fixed slot, the element after the row's own`);
  }
  const seen = new Set<string>();
  const compiled = slots.map((slot) => compileSlot(slot, where, seen));
  if (!compiled.some((slot) => slot.literal !== null && /[A-Za-z]{2}/.test(slot.literal))) {
    throw new Error(`${where}: a row needs a translated slot of English words without placeholders`);
  }
  if (forms.length > categories.length) {
    throw new Error(`${where}: ${forms.length} plural forms, but the language has ${categories.length}`);
  }
  const numbers = compiled.flatMap((slot) => slot.names).filter((name) => NUMBER_SLOT.test(name));
  const pluralSlot = numbers[numbers.length - 1] ?? null;
  if (forms.length > 1 && pluralSlot === null) {
    throw new Error(`${where}: plural forms need a number placeholder`);
  }
  const decoded = forms.map((form, index) => {
    const texts = decodeRow(form, slots);
    if (texts === null) {
      throw new Error(
        `${where}: translation form ${index + 1} must have the markers of "en", each once, in the same ` +
          "order and kind, nothing before the first one, and empty fixed slots",
      );
    }
    for (const text of texts) {
      for (const name of placeholdersOf(text)) {
        if (!seen.has(name)) throw new Error(`${where}: the translation uses {${name}}, which English lacks`);
      }
    }
    // One piece may stay empty; a form that empties them all would make the
    // sentence vanish.
    if (texts.every((text, slot) => slots[slot]!.kind === "FIXED" || text.length === 0)) {
      throw new Error(`${where}: translation form ${index + 1} leaves every piece empty`);
    }
    return texts;
  });
  return {
    entry,
    slots: compiled,
    forms: decoded,
    spaces: forms.map(spacesOf),
    pluralSlot,
    literalLength: compiled.reduce((sum, slot) => sum + slot.length, 0),
    takesTail: (() => {
      const last = compiled[compiled.length - 1]!;
      return last.kind === "NODE" && !last.names.some((name) => NAME_SLOT.test(name));
    })(),
  };
}

/** The plural categories of a language, in CLDR order. */
function pluralCategories(locale: string): Intl.LDMLPluralRule[] {
  const used = new Set(new Intl.PluralRules(locale).resolvedOptions().pluralCategories);
  return CLDR_ORDER.filter((category) => used.has(category));
}

/**
 * Compiles one entry: every English alternative with the plural forms of the
 * translation. Throws on the first problem; the build and the tests use it
 * through `parseRowEntries` and `compileRows`.
 */
export function compileRowEntry(locale: string, entry: RowEntry, where = JSON.stringify(entry.en)): CompiledAlternative[] {
  const categories = pluralCategories(locale);
  const forms = entry.text.split("|");
  const alternatives = entry.en.split("|");
  const compiled = alternatives.map((alternative, index) =>
    compileAlternative(entry, alternative, forms, categories, alternatives.length > 1 ? `${where} (spelling ${index + 1})` : where),
  );
  const shape = (alternative: CompiledAlternative) =>
    JSON.stringify([alternative.slots.map((slot) => slot.kind), [...alternative.slots.flatMap((slot) => slot.names)].sort()]);
  if (compiled.some((alternative) => shape(alternative) !== shape(compiled[0]!))) {
    throw new Error(`${where}: spellings differ in their markers or placeholders`);
  }
  return compiled;
}

export interface CompileRowsOptions {
  /**
   * The user's entries: a row with a translated piece the user translates
   * (a words-only slot's English, or the whole text of a piece a slot with
   * placeholders takes) is read piece by piece (`RowMatch.pieceWise`), so
   * the user's word for that label wins, as over the exact key and the
   * context entries, while the row's fixed slots stay as bb wrote them.
   */
  readonly overridden?: Readonly<Record<string, string>>;
  /**
   * The entry a piece's text (a key) resolves to as a label of its own, as
   * `resolveValue` gives it without a place: the user translates the piece
   * when that entry is one of `overridden`. The translator passes the
   * dictionary's lookup, so a user entry without the piece's trailing mark
   * ("and discard your unsaved changes" for "…changes?") counts where the
   * label resolves to it; without one, only the key itself counts.
   */
  readonly resolve?: (key: string) => string | undefined;
  /**
   * What happens to an entry that does not compile: skipped by default (the
   * row stays English), so a bad entry never stops the translator; the tests
   * pass a function that throws.
   */
  readonly onInvalid?: (error: Error, entry: RowEntry) => void;
  /**
   * Translates the value of a `{list}`, counts bb joined with ", ", or
   * `null` where a count template of the language takes none of an item:
   * the language's `PatternMatcher.translateList`. Without it a slot with a
   * `{list}` takes no piece.
   */
  readonly list?: (value: string) => string | null;
  /**
   * The later concepts of a work summary at the end of a piece's text
   * (bb 0.52's group header "Explored" + "3 files, 1 search, edited 2
   * files", #263): the text before them (`head`) and their translation,
   * the language's separator first (`text`); `null` where the text ends
   * in none or one of them has no translation: the language's
   * `PatternMatcher.summaryTail`. The last slot of a row (a translated
   * one, without a `{name}`) takes such a piece where it takes its head,
   * and shows its own translation with theirs after it; so a group's
   * header reads as its first concept's row does, the rest of the summary
   * after it. Without it no slot takes such a piece.
   */
  readonly summaryTail?: (key: string) => { readonly head: string; readonly text: string } | null;
  /**
   * The locale whose number format wrote bb's counts: the browser's own by
   * default, as bb's `toLocaleString` uses it (patterns.ts
   * `CompileOptions.numberLocale`). Where it groups digits with a dot
   * (German: "1.000"), a count so grouped is a whole number for its plural
   * form, and "1.000.000" is read where no entry lays over the pieces with
   * the plain reading (#400).
   */
  readonly numberLocale?: string;
}

/** The regexes of a slot with a `{n…}` that read a count a browser grouped (`groupedNumberSource`, #400). */
interface GroupedSlot {
  /** Over the key, whose no-break spaces are ASCII spaces. */
  readonly regex: RegExp;
  /** Over bb's text as written, any whitespace where the English has a space: a slot without a `{name}`. */
  readonly rawRegex: RegExp;
  /** Over bb's text as written, the English's single spaces: a slot with a `{name}` (`valuesOf`). */
  readonly nameRawRegex: RegExp;
}

/**
 * Compiles a language's row entries. `null` when none compiles, so a
 * language without rows takes no extra step per label.
 */
export function compileRows(
  locale: string,
  entries: readonly RowEntry[],
  {
    overridden,
    resolve = (key) => key,
    onInvalid = () => {},
    list = () => null,
    summaryTail = () => null,
    numberLocale,
  }: CompileRowsOptions = {},
): RowRules | null {
  /** Whether the user's own entries translate this English text as a label. */
  const userTranslates = (text: string) => {
    if (overridden === undefined) return false;
    const entry = resolve(text);
    return entry !== undefined && Object.prototype.hasOwnProperty.call(overridden, entry);
  };
  const alternatives: CompiledAlternative[] = [];
  for (const entry of entries) {
    let compiled: CompiledAlternative[];
    try {
      compiled = compileRowEntry(locale, entry);
    } catch (error) {
      onInvalid(error instanceof Error ? error : new Error(String(error)), entry);
      continue;
    }
    // A spelling with a piece the user translates is read piece by piece:
    // the user's word wins there, and the fixed slots stay values.
    const mine = (slot: CompiledSlot) => slot.literal !== null && userTranslates(slot.literal);
    for (const alternative of compiled) {
      alternatives.push(alternative.slots.some(mine) ? { ...alternative, overridden: true } : alternative);
    }
  }
  if (alternatives.length === 0) return null;
  // The most specific entry wins.
  alternatives.sort((left, right) => right.literalLength - left.literalLength);

  /** Exact slot text → [alternative, slot index], most specific first. */
  const byLiteral = new Map<string, [CompiledAlternative, number][]>();
  /** Slots with placeholders: [alternative, slot index]. */
  const byPattern: [CompiledAlternative, number][] = [];
  for (const alternative of alternatives) {
    alternative.slots.forEach((slot, index) => {
      if (slot.literal !== null) {
        const list = byLiteral.get(slot.literal);
        if (list === undefined) byLiteral.set(slot.literal, [[alternative, index]]);
        else list.push([alternative, index]);
      } else if (slot.regex !== null) {
        byPattern.push([alternative, index]);
      }
    });
  }
  const counts = groupedCounts(groupsWithDots(numberLocale));
  /** The grouped reading's regexes of each slot with a `{n…}` (#400). */
  const groupedOf = new Map<CompiledSlot, GroupedSlot>();
  for (const alternative of alternatives) {
    for (const slot of alternative.slots) {
      if (slot.counted === null || groupedOf.has(slot)) continue;
      const keyed = slotRegexes(slot.counted, groupedNumberSource(counts.dots, false));
      const written = slotRegexes(slot.counted, groupedNumberSource(counts.dots, true));
      groupedOf.set(slot, { regex: keyed.regex, rawRegex: written.rawRegex, nameRawRegex: written.regex });
    }
  }
  /**
   * Whether the slot takes `key`: as it reads numbers first; with
   * `grouped`, also a count a browser grouped (`groupedNumberSource`),
   * where the key has one (`GroupedCounts.hint`).
   */
  const fitsSlot = (slot: CompiledSlot, key: string, grouped: boolean): boolean => {
    if (!key.includes(slot.hint)) return false;
    if (slot.regex!.test(key)) return true;
    const reading = grouped ? groupedOf.get(slot) : undefined;
    return reading !== undefined && counts.hint.test(key) && reading.regex.test(key);
  };
  const fits = ([alternative, index]: [CompiledAlternative, number], key: string) =>
    fitsSlot(alternative.slots[index]!, key, true);
  /**
   * The values a slot with placeholders reads from a piece, by name, `key`
   * its key and `raw` bb's text as written, or `null` where the slot does
   * not take it. Values come from bb's text as written: a path keeps its
   * spaces. A slot with a {name} takes bb's text only as it is, single
   * spaces around the words and none at the edge of a name: a query
   * "foo\tin\tbar" or " foo " must not turn into a query and a folder or
   * lose its spaces, so such a piece leaves the row. Whitespace at an edge
   * where the slot has a word of bb's (" at me.getbb.app" for "at {name}")
   * is bb's spacing, not the name's, and goes. A `{list}` is read from the
   * key and holds its translation: the slot takes the piece only where
   * every item has a count template (`CompileRowsOptions.list`). With
   * `grouped`, where the slot does not take the piece so, a `{n…}` also
   * reads a count a browser grouped (#400), one that stands only as bb
   * wrote it with one separator of a browser's number format throughout,
   * never an ASCII space (`GroupedCounts.written`; without `raw` the key's
   * own text is bb's).
   */
  const valuesOf = (slot: CompiledSlot, key: string, raw: string | undefined, grouped = false): Map<string, string> | null => {
    if (!key.includes(slot.hint)) return null;
    const named = slot.names.some((name) => NAME_SLOT.test(name));
    let found = slot.regex!.exec(key);
    let written: RegExpExecArray | null = null;
    if (found !== null) {
      written = raw === undefined ? found : named ? slot.regex!.exec(edgesOf(raw, slot)) : slot.rawRegex!.exec(raw.trim());
    }
    if (written === null && grouped) {
      const reading = groupedOf.get(slot);
      if (reading === undefined || !counts.hint.test(key)) return null;
      found = reading.regex.exec(key);
      if (found === null) return null;
      written = raw === undefined ? found : named ? reading.nameRawRegex.exec(edgesOf(raw, slot)) : reading.rawRegex.exec(raw.trim());
      if (written === null) return null;
      for (const [position, name] of slot.names.entries()) {
        if (NUMBER_SLOT.test(name) && counts.value.test(found[position + 1]!) && !counts.written.test(written[position + 1]!)) {
          return null;
        }
      }
    }
    if (found === null || written === null) return null;
    const values = new Map<string, string>();
    for (const [position, name] of slot.names.entries()) {
      if (!LIST_SLOT.test(name)) {
        values.set(name, written[position + 1]!);
        continue;
      }
      const translated = list(found[position + 1]!);
      if (translated === null) return null;
      values.set(name, translated);
    }
    return values;
  };
  const idOf = new Map(alternatives.map((alternative, index) => [alternative, index]));

  /**
   * `summaryTail` of a key with ", ", once per key: a row's search lays
   * every candidate entry over the same pieces. Forgotten all at once when
   * it grows past `TAIL_MEMO`.
   */
  let tails = new Map<string, { readonly head: string; readonly text: string } | null>();
  const tailOf = (key: string): { readonly head: string; readonly text: string } | null => {
    if (!key.includes(", ")) return null;
    let tail = tails.get(key);
    if (tail === undefined) {
      tail = summaryTail(key);
      if (tails.size >= TAIL_MEMO) tails = new Map();
      tails.set(key, tail);
    }
    return tail;
  };
  /**
   * The values a translated slot reads from a piece: none for a slot
   * without placeholders that reads the same, `null` where it does not
   * take the piece (`valuesOf`).
   */
  const read = (slot: CompiledSlot, key: string, raw: string | undefined, grouped = false): Map<string, string> | null =>
    slot.literal !== null ? (key === slot.literal ? new Map() : null) : valuesOf(slot, key, raw, grouped);
  /**
   * Where the last slot of a row that takes a work summary's later
   * concepts (`takesTail`) takes a piece only with them cut off: the values
   * it reads from the rest and their translation. `null` where the piece
   * holds no such concepts or the slot does not take the rest. The rest is
   * read from the key, as a `{list}` is: it holds counts, no name.
   */
  const readTail = (
    slot: CompiledSlot,
    key: string,
  ): { readonly values: Map<string, string>; readonly text: string } | null => {
    const tail = tailOf(key);
    if (tail === null) return null;
    const values = read(slot, tail.head, undefined);
    return values === null ? null : { values, text: tail.text };
  };

  const rules = new Intl.PluralRules(locale);
  const categories = pluralCategories(locale);
  const formOf = (alternative: CompiledAlternative, values: ReadonlyMap<string, string>): number => {
    if (alternative.forms.length === 1 || alternative.pluralSlot === null) return 0;
    const count = countOf(values.get(alternative.pluralSlot) ?? "", counts.dots);
    const index = categories.indexOf(rules.select(count));
    return Math.min(Math.max(index, 0), alternative.forms.length - 1);
  };

  /**
   * The alternative laid over `pieces` from `start`, or `null`; with
   * `grouped`, its `{n…}` also read counts a browser grouped (`valuesOf`).
   */
  const lay = (alternative: CompiledAlternative, pieces: readonly RowPiece[], start: number, grouped = false): RowMatch | null => {
    if (start < 0 || start + alternative.slots.length > pieces.length) return null;
    const values = new Map<string, string>();
    let pieceWise = alternative.overridden === true;
    const last = alternative.slots.length - 1;
    // A work summary's later concepts after the last slot's piece, translated.
    let tail = "";
    for (let index = 0; index < alternative.slots.length; index += 1) {
      const slot = alternative.slots[index]!;
      if (slot.kind === "FIXED") continue;
      const piece = pieces[start + index]!;
      if (piece.text === null) return null;
      let found = read(slot, piece.text, piece.raw, grouped);
      let cut = false;
      if (found === null && index === last && alternative.takesTail) {
        const rest = readTail(slot, piece.text);
        if (rest !== null) {
          found = rest.values;
          tail = rest.text;
          cut = true;
        }
      }
      if (found === null) return null;
      // A slot without placeholders is the user's where its literal is
      // (`overridden`); a piece that holds more, values or later concepts,
      // is where its whole text is: the user's own entry for this very
      // label wins over the row, which is read piece by piece.
      if ((slot.literal === null || cut) && userTranslates(piece.text)) pieceWise = true;
      if (slot.literal !== null) continue;
      for (const [name, value] of found) values.set(name, value);
    }
    // Last: whether a piece is locked is the costly question.
    for (let index = 0; index < alternative.slots.length; index += 1) {
      if (alternative.slots[index]!.kind !== "FIXED" && pieces[start + index]!.locked) return null;
    }
    if (pieceWise) {
      return {
        entry: alternative.entry,
        start,
        texts: alternative.slots.map((slot, index) => (slot.kind === "FIXED" ? null : pieces[start + index]!.text)),
        spaces: alternative.slots.slice(1).map(() => true),
        pieceWise: true,
      };
    }
    const form = formOf(alternative, values);
    const texts = alternative.forms[form]!.map((text, index) =>
      alternative.slots[index]!.kind === "FIXED"
        ? null
        : text.replace(PLACEHOLDER, (whole, name: string) => values.get(name) ?? whole) + (index === last ? tail : ""),
    );
    return { entry: alternative.entry, start, texts, spaces: alternative.spaces[form]! };
  };

  /** The last slots that take a work summary's later concepts after their own text (`takesTail`). */
  const tailSlots = [...byLiteral.values()].flat().concat(byPattern).filter(
    ([alternative, index]) => alternative.takesTail && index === alternative.slots.length - 1,
  );
  /** The last slots that take `key` with a work summary's later concepts cut off (`readTail`). */
  const tailFits = (key: string): [CompiledAlternative, number][] => {
    if (tailSlots.length === 0) return [];
    const tail = tailOf(key);
    if (tail === null) return [];
    return tailSlots.filter(([alternative, index]) => read(alternative.slots[index]!, tail.head, undefined) !== null);
  };

  return {
    size: alternatives.length,
    triggers: (key) =>
      byLiteral.has(key) || byPattern.some((candidate) => fits(candidate, key)) || tailFits(key).length > 0,
    slotsOf(key, raw) {
      const ids: string[] = [];
      for (const [alternative, index] of byLiteral.get(key) ?? []) ids.push(`${idOf.get(alternative)}.${index}`);
      for (const [alternative, index] of byPattern) {
        if (valuesOf(alternative.slots[index]!, key, raw, true) !== null) ids.push(`${idOf.get(alternative)}.${index}`);
      }
      for (const [alternative, index] of tailFits(key)) {
        const id = `${idOf.get(alternative)}.${index}`;
        if (!ids.includes(id)) ids.push(id);
      }
      return ids.join(" ");
    },
    match(pieces, at) {
      const key = pieces[at]?.text;
      if (key === null || key === undefined) return null;
      const direct = [...(byLiteral.get(key) ?? []), ...byPattern.filter((candidate) => fits(candidate, key))];
      const candidates = [
        ...direct,
        ...tailFits(key).filter((candidate) => !direct.includes(candidate)),
      ].sort(
        ([left], [right]) => right.literalLength - left.literalLength,
      );
      for (const [alternative, index] of candidates) {
        // A row read piece by piece takes the pieces it takes without the
        // user's entries, so rows meet as they do without them.
        const found = lay(alternative, pieces, at - index);
        if (found !== null) return found;
      }
      // A count a browser grouped is read only after no entry took the
      // pieces as before, so a row that matched before matches the same
      // way, a name that reads like a count included (#400, as templates
      // do, #230), and only where a piece holds such a count.
      if (groupedOf.size === 0 || !pieces.some((piece) => piece.text !== null && counts.hint.test(piece.text))) return null;
      for (const [alternative, index] of candidates) {
        const found = lay(alternative, pieces, at - index, true);
        if (found !== null) return found;
      }
      return null;
    },
  };
}

/**
 * Checks and normalizes the entries of one `dict/<lang>/rows.json` and
 * throws on the first problem, naming the file and the entry. The build and
 * the tests share it.
 *
 * - Fields: `en`, the language code, an optional `note` and an optional
 *   `trailingSibling` (`true`: the last slot, a fixed one, is the element
 *   after the row's own; see `RowEntry`).
 * - Slot texts of `en` are normalized like keys (`normalize`, by default
 *   trimmed with inner whitespace collapsed); the build passes its own,
 *   which also decodes HTML entities. The translation is trimmed and
 *   decoded (`clean`); its spaces at slot boundaries are kept.
 * - Every entry compiles (`compileRowEntry`): markers, placeholders, plural
 *   forms.
 * - An empty translation fails: a row that stays English has no entry.
 * - The same English twice fails.
 */
export interface ParseRowsOptions {
  /** The language code: the field of the translation. */
  readonly lang: string;
  /** The file, for the messages. */
  readonly source: string;
  readonly normalize?: (value: string) => string;
  readonly clean?: (value: string) => string;
}

export function parseRowEntries(
  parsed: unknown,
  { lang, source, normalize = normalizeKey, clean = (value) => value.trim() }: ParseRowsOptions,
): RowEntry[] {
  if (!Array.isArray(parsed)) throw new Error(`${source}: expected a JSON array`);
  const allowed = new Set(["en", lang, "note", "trailingSibling"]);
  const seen = new Set<string>();
  return parsed.map((raw: unknown, index) => {
    const where = `${source}[${index}]`;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`${where}: expected an object`);
    }
    const item = raw as Record<string, unknown>;
    for (const field of Object.keys(item)) {
      if (!allowed.has(field)) {
        throw new Error(`${where}: unknown field "${field}" (fields: en, ${lang}, note, trailingSibling)`);
      }
    }
    if (typeof item.en !== "string" || typeof item[lang] !== "string") {
      throw new Error(`${where}: needs string fields "en" and "${lang}"`);
    }
    if (item.note !== undefined && typeof item.note !== "string") {
      throw new Error(`${where}: "note" must be a string`);
    }
    if (item.trailingSibling !== undefined && item.trailingSibling !== true) {
      throw new Error(`${where}: "trailingSibling" is true or left out`);
    }
    const en = item.en
      .split("|")
      .map((alternative) => {
        const slots = splitMarkers(alternative);
        if (slots === null) return alternative;
        return slots.map((slot) => `${markerOf(slot.kind, slot.letter)}${normalize(slot.raw)}`).join("");
      })
      .join("|");
    const text = clean(item[lang] as string);
    if (text.length === 0) {
      throw new Error(`${where}: no translation; a row that stays English needs no entry`);
    }
    const note = typeof item.note === "string" ? item.note.trim() : "";
    const entry: RowEntry = {
      en,
      text,
      ...(note.length > 0 ? { note } : {}),
      ...(item.trailingSibling === true ? { trailingSibling: true as const } : {}),
    };
    compileRowEntry(lang, entry, where);
    if (seen.has(en)) throw new Error(`${where}: the same "en" is listed twice`);
    seen.add(en);
    return entry;
  });
}

/**
 * The English slot texts of an entry without placeholders, in order: what
 * the build checks against the string snapshot, and what a reviewer reads.
 */
export function literalsOf(entry: RowEntry): string[] {
  const literals: string[] = [];
  for (const alternative of entry.en.split("|")) {
    for (const slot of splitMarkers(alternative) ?? []) {
      const text = normalizeKey(slot.raw);
      if (slot.kind === "NODE" && placeholdersOf(text).length === 0 && !literals.includes(text)) {
        literals.push(text);
      }
    }
  }
  return literals;
}

/**
 * A marker string for people: slot texts joined with " │ ", a fixed slot as
 * "[…]". For the review sheets.
 */
export function describeSlots(value: string): string {
  const slots = splitMarkers(value);
  if (slots === null) return value;
  return slots.map((slot) => (slot.kind === "FIXED" ? "[…]" : slot.raw.trim() || "∅")).join(" │ ");
}
