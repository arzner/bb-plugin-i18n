/**
 * Settings search in the interface language: a reverse lookup in the active
 * dictionary.
 *
 * bb's settings search matches its English titles and keywords, so a query
 * typed in the interface language finds nothing. The dictionary already says
 * which English label every translated label stands for, so it is the index:
 * the query is matched against the dictionary's values (the translations),
 * and each hit names an English key that bb's own search understands. The
 * settings sidebar (settings-search-ui.ts) offers those keys and, on a
 * choice, hands one to bb's search as the query. Nothing here knows a
 * language; what differs between languages is their script, and the rules
 * below are per script family.
 *
 * Folding, the same for the query and the index:
 *
 * - Unicode NFKC: full-width Latin and digits, half-width katakana and
 *   compatibility forms become their ordinary forms.
 * - Case: upper-cased, then lower-cased in the language's locale, so `ß`
 *   matches `ss` and Greek final sigma matches sigma.
 * - Diacritics of Latin, Greek and Cyrillic letters are dropped (`é` → `e`,
 *   `ü` → `u`, `ё` → `е`, `й` → `и`). Marks of other scripts are letters in
 *   their own right (kana voicing marks, vowel signs) and stay.
 * - Katakana is matched as hiragana, the way case is ignored elsewhere.
 * - Punctuation, symbols and whitespace are separators.
 *
 * Tokens, by script family:
 *
 * - alphabetic (Latin, Cyrillic, Greek and every other script with spaces
 *   between words, digits included): a word between separators.
 * - syllabic (Hangul): a word between separators, like alphabetic; Korean
 *   writes spaces, but particles stick to the word.
 * - unsegmented (Han, hiragana, katakana, Thai, Lao, Khmer, Myanmar): no
 *   spaces between words, so a token is a run of one script. In a run that
 *   mixes kanji or katakana with hiragana, the hiragana pieces are particles
 *   and inflections (`の`, `を`, `する`): they are optional.
 *
 * Matching: a token matches anywhere inside a translation, like bb's own
 * search matches anywhere inside an English title, so a partial word finds
 * the whole one. A token of an alphabetic or syllabic script that matches
 * nowhere also matches by its stem, for inflected forms ("уведомлений" finds
 * "уведомления", "알림을" finds "알림"; see `stemOf`). Every required token
 * must match, in any order. A token found in the English key instead of the
 * translation also counts, so a query that mixes an English word with a
 * translated one still finds the label.
 *
 * Ranking (`RANK`): the whole query equal to the translation, then at its
 * start, then at the start of a word in it; then every token at the start of
 * a word, then with some only by their stem, then some inside a word, then
 * some only in the English key. Within a rank, the shorter translation
 * first (a label before a sentence; "Текущая" before "Текущая ("), then
 * dictionary order. Hits whose English keys have the same words are offered
 * once, and so are hits that read the same where one English key contains
 * the other: the shorter key, which bb's search matches more widely ("Plugin"
 * covers "Plugins"; "Set up" and "Settings" both stay).
 *
 * Labels come before descriptions and messages (`isLabelKey`); those are
 * offered too, since bb's search matches a plugin setting by its
 * description, and all of a description's words find it there.
 *
 * Entries whose English keys and translations fold the same are one entry
 * of the index, the better one (`preferred`): a label over a fragment or a
 * message ("Loading models" over ": Loading models..."), a key without
 * leading punctuation, the key with less punctuation.
 *
 * What is not offered: entries whose English key already contains the query
 * as bb's own search compares it (`bbNormalize`: brand names, English words
 * kept in a translation; bb finds those as typed), and entries kept in
 * English. "App-Links" and "micró" are not English to bb, so their labels
 * are offered.
 *
 * Pure: no DOM, no imports of the dictionaries (engine.ts collects the
 * entries), so tests can run it against every language of the registry.
 */

export type ScriptFamily = "alphabetic" | "syllabic" | "unsegmented";

export interface Token {
  /** Folded text of the token. */
  readonly text: string;
  readonly family: ScriptFamily;
  /** Not needed for a match: hiragana next to kanji or katakana. */
  readonly optional: boolean;
}

export interface SettingsSearchHit {
  /** The English key. */
  readonly key: string;
  /**
   * What bb's own search gets as the query: the key's words, without its
   * punctuation. bb matches a query word by word; "Current (" would look for
   * "(", "Current: master" for "current:".
   */
  readonly query: string;
  /** Its translation, as the interface shows it. */
  readonly value: string;
  /** Lower is better, see `RANK`. */
  readonly rank: number;
  /** A label (see `isLabelKey`) rather than a description or a message. */
  readonly label: boolean;
}

export interface SettingsSearchIndex {
  /** How many entries the index holds. */
  readonly size: number;
  /** The best hits for `query`, at most `limit`, each key once. */
  search(query: string, limit?: number): SettingsSearchHit[];
}

/** Ranks of a hit, best first. */
export const RANK = {
  /** The translation is the query. */
  exact: 0,
  /** The translation starts with the query. */
  prefix: 1,
  /** The query starts a word of the translation. */
  wordStart: 2,
  /** Every token starts a word (an unsegmented token: is anywhere). */
  tokensAtWordStart: 3,
  /** Every token starts a word or matches by its stem (see `stemOf`). */
  tokensByStem: 4,
  /** Every token is there, some inside a word. */
  tokensInside: 5,
  /** Every token is there, some only in the English key. */
  tokensInKey: 6,
} as const;

/** Longer keys are descriptions or messages rather than labels. */
export const MAX_LABEL_LENGTH = 64;

/** How many hits `search` returns unless asked for another number. */
export const DEFAULT_LIMIT = 6;

const WORD_CHAR = /[\p{L}\p{N}\p{M}]/u;
const WORD_START = /^[\p{L}\p{N}\p{M}]/u;
const SEPARATORS = /[^\p{L}\p{N}\p{M}]+/gu;
const MARKS = /\p{M}+/gu;
/** Scripts whose marks are diacritics (`é`, `ё`), dropped when folding. */
const DIACRITIC_SCRIPT = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u;
const HAN = /\p{Script_Extensions=Han}/u;
const HIRAGANA = /\p{Script=Hiragana}/u;
const KATAKANA = /\p{Script=Katakana}/u;
/** Kana that belongs to both syllabaries (ー): it joins the run it is in. */
const KANA_COMMON = /[\p{Script_Extensions=Hiragana}\p{Script_Extensions=Katakana}]/u;
const UNSEGMENTED_OTHER = /[\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
const HANGUL = /\p{Script=Hangul}/u;
const MARK = /\p{M}/u;
/** Messages and sentences end like this; labels do not. */
const SENTENCE_END = /[.!?…:。！？：]$/u;
const LETTER = /\p{L}/u;
const ASCII = /^[\x00-\x7f]*$/;

type CharClass = "han" | "hiragana" | "katakana" | "unsegmented" | "hangul" | "alphabetic";

const FAMILY: Readonly<Record<CharClass, ScriptFamily>> = {
  han: "unsegmented",
  hiragana: "unsegmented",
  katakana: "unsegmented",
  unsegmented: "unsegmented",
  hangul: "syllabic",
  alphabetic: "alphabetic",
};

/**
 * The class of one word character. `null` for a character that joins the
 * run it follows (a combining mark, the prolonged sound mark ー).
 */
function classOf(char: string): CharClass | null {
  if (MARK.test(char)) return null;
  if (HIRAGANA.test(char)) return "hiragana";
  if (KATAKANA.test(char)) return "katakana";
  if (KANA_COMMON.test(char)) return null;
  if (HAN.test(char)) return "han";
  if (HANGUL.test(char)) return "hangul";
  if (UNSEGMENTED_OTHER.test(char)) return "unsegmented";
  return "alphabetic";
}

/** Katakana as hiragana: the same syllables, like upper and lower case. */
function foldKana(text: string): string {
  return text.replace(/[\u30a1-\u30f6\u30fd\u30fe]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60),
  );
}

function foldCase(text: string, locale: string | undefined): string {
  try {
    return text.toLocaleUpperCase(locale).toLocaleLowerCase(locale);
  } catch {
    // Not a valid locale tag: the root locale's case rules.
    return text.toUpperCase().toLowerCase();
  }
}

/** For ASCII the same as `foldCase`, in one pass. */
function lowerCase(text: string, locale: string | undefined): string {
  try {
    return text.toLocaleLowerCase(locale);
  } catch {
    return text.toLowerCase();
  }
}

/**
 * Text folded for matching, before kana folding and before separators are
 * collapsed: compatibility forms, case and the diacritics of alphabetic
 * scripts.
 */
function foldLetters(text: string, locale: string | undefined): string {
  // Plain ASCII (most English keys) has no compatibility forms and no marks.
  if (ASCII.test(text)) return lowerCase(text, locale);
  const cased = foldCase(text.normalize("NFKC"), locale);
  const split = cased.normalize("NFD");
  // No marks at all (most CJK and Hangul): the NFKC text is already folded.
  if (!MARK.test(split)) return cased;
  return split.replace(MARKS, (marks: string, at: number) => (DIACRITIC_SCRIPT.test(letterBefore(split, at)) ? "" : marks)).normalize("NFC");
}

/** The whole code point before `at`, a surrogate pair included. */
function letterBefore(text: string, at: number): string {
  const unit = text.charCodeAt(at - 1);
  return unit >= 0xdc00 && unit <= 0xdfff && at >= 2 ? text.slice(at - 2, at) : text.slice(at - 1, at);
}

/**
 * Text as the index compares it: folded (see the module comment), runs of
 * separators turned into one space, trimmed.
 */
export function fold(text: string, locale?: string): string {
  return foldKana(foldLetters(text, locale)).replace(SEPARATORS, " ").trim();
}

/**
 * Splits a query into tokens. Separators end a token, and so does a change
 * of script class inside a word (`Git設定` is `git` and `設定`).
 */
export function tokenize(query: string, locale?: string): Token[] {
  const folded = foldLetters(query, locale);
  const tokens: Token[] = [];
  for (const piece of folded.split(SEPARATORS)) {
    if (piece.length === 0) continue;
    const runs: { text: string; cls: CharClass }[] = [];
    for (const char of piece) {
      const cls = classOf(char);
      const last = runs[runs.length - 1];
      if (last !== undefined && (cls === null || cls === last.cls)) {
        last.text += char;
      } else {
        runs.push({ text: char, cls: cls ?? "alphabetic" });
      }
    }
    const hasAnchor = runs.some((run) => run.cls === "han" || run.cls === "katakana");
    for (const run of runs) {
      tokens.push({
        text: foldKana(run.text),
        family: FAMILY[run.cls],
        optional: hasAnchor && run.cls === "hiragana",
      });
    }
  }
  return tokens;
}

/** Whether position `at` of folded text `text` starts a word. */
function startsWord(text: string, at: number): boolean {
  if (at === 0) return true;
  const before = text[at - 1]!;
  if (!WORD_CHAR.test(before)) return true;
  const previous = classOf(before);
  const current = classOf(text[at]!);
  return previous !== null && current !== null && previous !== current;
}

function occursAtWordStart(text: string, part: string): boolean {
  if (part.length === 0) return false;
  for (let at = text.indexOf(part); at !== -1; at = text.indexOf(part, at + 1)) {
    if (startsWord(text, at)) return true;
  }
  return false;
}

/**
 * The token's stem, for inflected word forms: an alphabetic token of 4 to 6
 * letters without its last letter, a longer one without its last two; a
 * syllabic token of 3 syllables or more without its last syllable. It
 * matches a word that starts with it and is at most one letter longer than
 * the token: "темы" finds "тема" but not "тёмная", "уведомлений" finds
 * "уведомления", "알림을" finds "알림". `null` for a token too short to stem.
 */
export interface Stem {
  readonly text: string;
  /** The longest word, in letters, the stem may match. */
  readonly maxWord: number;
}

export function stemOf(token: Token): Stem | null {
  const chars = Array.from(token.text);
  let drop = 0;
  if (token.family === "alphabetic" && chars.length >= 4) drop = chars.length >= 7 ? 2 : 1;
  else if (token.family === "syllabic" && chars.length >= 3) drop = 1;
  if (drop === 0) return null;
  return { text: chars.slice(0, chars.length - drop).join(""), maxWord: chars.length + 1 };
}

/** Length of the word of folded `text` that starts at `at`. */
function wordLength(text: string, at: number): number {
  let end = at + 1;
  while (end < text.length && WORD_CHAR.test(text[end]!) && !startsWord(text, end)) end += 1;
  return end - at;
}

function occursAsStem(text: string, stem: Stem): boolean {
  for (let at = text.indexOf(stem.text); at !== -1; at = text.indexOf(stem.text, at + 1)) {
    if (startsWord(text, at) && wordLength(text, at) <= stem.maxWord) return true;
  }
  return false;
}

interface IndexEntry {
  readonly key: string;
  readonly query: string;
  readonly value: string;
  /** Folded value. */
  readonly v: string;
  /** Folded key. */
  readonly k: string;
  /** The key as bb's own search compares it (`bbNormalize`). */
  readonly b: string;
  readonly label: boolean;
}

/**
 * Text as bb's own settings search compares it: trimmed, lower-cased, runs
 * of whitespace as one space. Nothing else: bb keeps punctuation and
 * diacritics, so "App-Links" does not find "App links" there, nor "micró"
 * "Microphone".
 */
export function bbNormalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Whether bb's own search finds `key` for what the user typed: every word of
 * the query, as bb splits and compares it, is inside the key. Such an entry
 * is left to bb.
 */
function bbFinds(words: readonly string[], key: string): boolean {
  return words.length > 0 && words.every((word) => key.includes(word));
}

/**
 * Whether an English key is a label (a title, a button, an option) rather
 * than a description or a message. Labels are offered first; the rest
 * follows, since bb's search also matches plugin settings by their
 * descriptions.
 */
export function isLabelKey(key: string): boolean {
  const trimmed = key.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MAX_LABEL_LENGTH &&
    !SENTENCE_END.test(trimmed) &&
    LETTER.test(trimmed)
  );
}

/**
 * Whether an entry with the trimmed English key `key` is better than `kept`,
 * the entry of the index whose key and translation fold the same: a label
 * over a description or a message (`isLabelKey`), then a key that starts
 * with a word over one that starts with punctuation ("Archived" over
 * "(archived)"; a collected fragment like ": Loading models..." starts with
 * it), then the key with fewer punctuation marks and spaces ("Creating…"
 * over "Creating...", "Ctrl+Enter" over "Ctrl + Enter"). The words of the
 * two are the same as the index folds them; only what bb's own search
 * compares as typed differs (case, diacritics, a ligature such as "ﬁ"), and
 * there neither is known to be bb's: on a tie the first entry stays.
 */
function preferred(key: string, label: boolean, kept: IndexEntry): boolean {
  if (label !== kept.label) return label;
  const word = WORD_START.test(key);
  if (word !== WORD_START.test(kept.key)) return word;
  return punctuationIn(key) < punctuationIn(kept.key);
}

/** How many characters of `text` are not letters, digits or marks. */
function punctuationIn(text: string): number {
  let count = 0;
  for (const char of text) if (!WORD_CHAR.test(char)) count += 1;
  return count;
}

interface PreparedToken extends Token {
  readonly stem: Stem | null;
}

function rankOf(entry: IndexEntry, query: string, required: readonly PreparedToken[]): number | null {
  const { v, k } = entry;
  if (v === query) return RANK.exact;
  if (v.startsWith(query)) return RANK.prefix;
  if (occursAtWordStart(v, query)) return RANK.wordStart;
  // How far the worst token had to go: 0 a word start, 1 a stem, 2 inside a
  // word, 3 the English key.
  let worst = 0;
  for (const token of required) {
    if (token.family === "unsegmented" ? v.includes(token.text) : occursAtWordStart(v, token.text)) {
      continue;
    }
    if (token.stem !== null && occursAsStem(v, token.stem)) worst = Math.max(worst, 1);
    else if (v.includes(token.text)) worst = Math.max(worst, 2);
    else if (k.includes(token.text)) worst = 3;
    else return null;
  }
  return RANK.tokensAtWordStart + worst;
}

/**
 * Builds the reverse index of one language from its entries (English key →
 * translation; a key may come more than once, e.g. with a context entry's
 * translation). Run once per language and dictionary, on first use.
 */
export function buildSettingsSearchIndex(
  locale: string,
  entries: Iterable<readonly [string, string]>,
): SettingsSearchIndex {
  const index: IndexEntry[] = [];
  /** Where in `index` the entry of a folded key and translation is. */
  const slots = new Map<string, number>();
  for (const [key, value] of entries) {
    if (typeof value !== "string" || !LETTER.test(key)) continue;
    const v = fold(value, locale);
    const k = fold(key, "en");
    const b = bbNormalize(key);
    // Empty, or kept in English as bb compares it: bb's own search finds it
    // as typed. "App-Links" for "App links" is not kept English. (Equal for
    // bb means equal folded too, so only those need bb's comparison.)
    if (v.length === 0 || (v === k && bbNormalize(value) === b)) continue;
    const id = `${k}\u0000${v}`;
    const slot = slots.get(id);
    const trimmed = key.trim();
    const label = isLabelKey(key);
    if (slot !== undefined && !preferred(trimmed, label, index[slot]!)) continue;
    const query = key.replace(SEPARATORS, " ").trim();
    const entry: IndexEntry = { key: trimmed, query, value: value.trim(), v, k, b, label };
    if (slot === undefined) {
      slots.set(id, index.length);
      index.push(entry);
    } else {
      // The better of the two keeps the first one's place in dictionary order.
      index[slot] = entry;
    }
  }

  return {
    size: index.length,
    search(raw: string, limit: number = DEFAULT_LIMIT): SettingsSearchHit[] {
      const tokens = tokenize(raw, locale);
      const required: PreparedToken[] = tokens
        .filter((token) => !token.optional)
        .map((token) => ({ ...token, stem: stemOf(token) }));
      if (required.length === 0 || limit <= 0) return [];
      const query = fold(raw, locale);
      const words = bbNormalize(raw).split(" ").filter((word) => word.length > 0);
      const hits: { entry: IndexEntry; rank: number; order: number }[] = [];
      for (let order = 0; order < index.length; order += 1) {
        const entry = index[order]!;
        // What the user typed is in the English key: bb's own search finds it.
        if (bbFinds(words, entry.b)) continue;
        const rank = rankOf(entry, query, required);
        if (rank !== null) hits.push({ entry, rank, order });
      }
      hits.sort(
        (a, b) =>
          Number(b.entry.label) - Number(a.entry.label) ||
          a.rank - b.rank ||
          a.entry.v.length - b.entry.v.length ||
          a.entry.value.length - b.entry.value.length ||
          a.entry.k.length - b.entry.k.length ||
          a.order - b.order,
      );
      const result: SettingsSearchHit[] = [];
      const keys = new Set<string>();
      /** Folded keys offered so far, by folded translation. */
      const byValue = new Map<string, string[]>();
      for (const { entry, rank } of hits) {
        if (keys.has(entry.k)) continue;
        // The same translation for "Plugin" and "Plugins": bb's search for
        // "Plugin" finds both. "Set up" and "Settings" stay apart.
        const same = byValue.get(entry.v) ?? [];
        if (same.some((k) => entry.k.includes(k))) continue;
        keys.add(entry.k);
        byValue.set(entry.v, [...same, entry.k]);
        result.push({ key: entry.key, query: entry.query, value: entry.value, rank, label: entry.label });
        if (result.length >= limit) break;
      }
      return result;
    },
  };
}
