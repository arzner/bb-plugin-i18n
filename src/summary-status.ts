/**
 * The status of a work summary's steps (bb 0.52 thread-detail, #264): how
 * many of the summary's steps (its commands, reads, searches, edits) ended
 * in an error or were interrupted. bb writes it two ways:
 *
 * - in the row, as a decoration of its own after the summary (`yL`), a text
 *   node "1 error", "2 errors", "1 interrupted" or "2 errors, 1
 *   interrupted": a count template or a lone `{list}` of the language
 *   (patterns.json) translates it like any label;
 * - in the row's hint (`title`, the row's `plain` text, `Ff`), in
 *   parentheses after the summary: "Ran 2 commands (1 error)", "Explored 2
 *   files, 1 search (2 errors, 1 interrupted)". No template reads such a
 *   hint whole, and a short one reads it wrong ("Ran {name}" takes "2
 *   commands (1 error)" for a name), so the translator splits it here and
 *   translates the summary and the status apart (translator.ts).
 *
 * A single row of an agent's work that failed or was interrupted ends in
 * bb's status the same way (#271): the word "error" or "interrupted" as the
 * decoration's last span, after the duration when bb knows it (a context
 * entry, `markup: timeline-row-status`, translates the word there), and in
 * the row's hint "(error)", "(3s, error)".
 *
 * A row of one piece (a warning's, an error's, an operation's, a tool's
 * with its icon, #358) has its hint read the same way around its piece
 * (`rowHintTail`, `translateRowHint`, #464): translator.ts `onePieceRowHint`
 * tells the row and its piece from the DOM, the live check's page
 * (tools/livecheck-screens.mjs `nameHintMatcher`) reads the same hint from
 * its English alone (`rowHintPieces`).
 *
 * Pure, no runtime imports: the live check runs it in the page
 * (tools/livecheck-engine.mjs).
 */

/**
 * A duration as bb writes it before a single row's status (`$u` of a
 * duration over a second: "3s", "1m 5s", "2h 7s").
 */
const DURATION = String.raw`\d+s|\d+m(?: \d+s)?|\d+h(?: \d+m)?(?: \d+s)?`;

/**
 * bb's status at the end of a row's hint (`Ff`), in parentheses: a work
 * summary's counts of its steps, the errors first, then the interrupted
 * steps, each only when there is one (plain digits, "error" or "errors");
 * or a single row's own status, "error" or "interrupted", the duration
 * before it when bb knows it ("(3s, error)", #271).
 */
const SUMMARY_STATUS = new RegExp(
  String.raw`^([\s\S]*\S) \((?:(\d+ errors?(?:, \d+ interrupted)?|\d+ interrupted)|(?:(${DURATION}), )?(error|interrupted))\)$`,
);

/** A text that ends in Han or kana: Chinese and Japanese write full-width parentheses after it. */
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;
/**
 * Chinese and Japanese text takes full-width marks after a value that ends
 * in Han or kana, as translate.ts `trailingMark` writes them (this module
 * imports nothing: the live check's page runs it, #464).
 */
const FULL_WIDTH: Readonly<Record<string, string>> = {
  ".": "。",
  ":": "：",
  "!": "！",
  "?": "？",
  "...": "…",
};

/**
 * `mark`, a trailing mark of bb's English, after `base`, the translation of
 * what it follows, as translate.ts `resolveValue` writes it there (its own
 * `trailingMark`): full-width after Chinese or Japanese. For the live
 * check's page, a row's piece (#464).
 */
export function trailingMark(base: string, mark: string): string {
  return ENDS_IN_CJK.test(base) ? (FULL_WIDTH[mark] ?? mark) : mark;
}
/** A text that starts so: Chinese and Japanese put the enumeration comma "、" before it. */
const STARTS_IN_CJK = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** bb's status at the end of a row's hint, and what it says before it. */
export interface SummaryStatus {
  /** The row's text before the status, as bb wrote it ("Ran 2 commands"). */
  readonly summary: string;
  /**
   * The status as bb writes it in the row's decoration: a summary's counts
   * ("1 error", "2 errors, 1 interrupted") or a single row's word ("error",
   * "interrupted").
   */
  readonly status: string;
  /** Whether the status is a single row's word, not a summary's counts. */
  readonly single: boolean;
  /** The duration bb writes before a single row's word ("3s"), or `null`. */
  readonly duration: string | null;
}

/**
 * The summary and bb's status in a timeline row's hint, as bb wrote them
 * ("Ran 2 commands", "1 error"; "Image generation failed", "error", "3s");
 * `null` for a hint without one.
 */
export function splitSummaryStatus(hint: string): SummaryStatus | null {
  const found = SUMMARY_STATUS.exec(hint);
  if (found === null) return null;
  const single = found[4] !== undefined;
  return { summary: found[1]!, status: single ? found[4]! : found[2]!, single, duration: found[3] ?? null };
}

/**
 * A single row's status in its hint again, from bb's duration (kept as bb
 * wrote it) and the translated word: "3s, ошибка", with the enumeration
 * comma before a Chinese or Japanese word ("3s、エラー").
 */
export function joinRowStatus(duration: string | null, word: string): string {
  if (duration === null) return word;
  return STARTS_IN_CJK.test(word) ? `${duration}、${word}` : `${duration}, ${word}`;
}

/**
 * The hint again from a translated summary and status: the status in
 * parentheses after the summary, full-width and without a space after
 * Chinese or Japanese text (their glossaries: "已执行 2 条命令（1 个错误）"),
 * as bb writes them after any other ("Выполнено: 2 команды (1 ошибка)";
 * Korean keeps ASCII marks).
 */
export function joinSummaryStatus(summary: string, status: string): string {
  return ENDS_IN_CJK.test(summary) ? `${summary}（${status}）` : `${summary} (${status})`;
}

/** What stands for a row's piece before bb's tail, to read the tail alone (`rowHintTail`). */
const STATUS_LEAD = "x";

/**
 * bb's duration alone at the end of a row's hint, after what the row shows
 * ("Read file (3s)"): its formatter's milliseconds too ("250ms", bb 0.52
 * thread-detail `$u`), which a tool's row does not show today but a row's
 * decoration may (review of #467).
 */
const ENDS_IN_DURATION = new RegExp(String.raw`^([\s\S]*\S) \((\d+ms|${DURATION})\)$`);

/**
 * What bb writes after the one piece of a timeline row in the row's hint
 * (thread-detail `If` with `Ff` of the row's decoration): its duration
 * ("Read file (3s)"), or a single row's status ("Provider rate limit
 * reached (error)", "… (3s, error)"), or nothing.
 */
export interface RowHintTail {
  /** bb's duration ("3s"): after the piece alone, or before the status; `null` for none. */
  readonly duration: string | null;
  /** A single row's status word ("error", "interrupted"); `null` after a duration alone, and for no tail. */
  readonly status: string | null;
}

/**
 * What bb wrote after `piece`, the English of a timeline row's one piece,
 * in `hint`, the row's hint (#464): nothing where the hint is the piece,
 * else bb's duration or a single row's status in parentheses after the
 * piece and a space. `null` for a hint that is not the piece and one of
 * these.
 */
export function rowHintTail(hint: string, piece: string): RowHintTail | null {
  if (hint === piece) return { duration: null, status: null };
  if (!hint.startsWith(`${piece} (`)) return null;
  const rest = hint.slice(piece.length);
  // The piece may hold parentheses of its own: the tail is read alone.
  const split = splitSummaryStatus(`${STATUS_LEAD}${rest}`);
  if (split !== null) return split.single && split.summary === STATUS_LEAD ? { duration: split.duration, status: split.status } : null;
  const timed = ENDS_IN_DURATION.exec(`${STATUS_LEAD}${rest}`);
  return timed !== null && timed[1] === STATUS_LEAD ? { duration: timed[2]!, status: null } : null;
}

/** The longest tail of bb's after a row's piece: " (99h 59m 59s, interrupted)" and some room. */
const TAIL_ROOM = 48;

/**
 * The pieces `hint`, a timeline row's hint, may hold before a tail of bb's
 * where the row is not known (the live check's page, #464): the hint
 * before each " (" near its end after which `rowHintTail` reads bb's
 * duration or a single row's status, the last first. A piece may end in a
 * space of its own (a provider's message, review of #467). None for a hint
 * without such a tail.
 */
export function rowHintPieces(hint: string): string[] {
  const pieces: string[] = [];
  if (!hint.endsWith(")")) return pieces;
  const first = Math.max(1, hint.length - TAIL_ROOM);
  for (let at = hint.lastIndexOf(" ("); at >= first; at = hint.lastIndexOf(" (", at - 1)) {
    const piece = hint.slice(0, at);
    const tail = rowHintTail(hint, piece);
    if (tail !== null && (tail.duration !== null || tail.status !== null)) pieces.push(piece);
  }
  return pieces;
}

/** How the parts of a row's hint read in the language (`translateRowHint`). */
export interface RowHintReaders {
  /** The row's piece, its English, as its row reads it: its translation, or `null` for none. */
  readonly piece: (english: string) => string | null;
  /** bb's status word ("error") as the row shows it, by its context entry: its translation, or `null` for none. */
  readonly status: (word: string) => string | null;
}

/**
 * The translation of a timeline row's hint, `piece` and bb's `tail` after
 * it (`rowHintTail`, #358, #464): the piece as its row reads it, then bb's
 * duration as written or the status as the row shows it (`joinRowStatus`),
 * in parentheses as the language writes them (`joinSummaryStatus`). `null`
 * where the piece or the status has no translation.
 */
export function translateRowHint(piece: string, tail: RowHintTail, read: RowHintReaders): string | null {
  let after = tail.duration;
  if (tail.status !== null) {
    const word = read.status(tail.status);
    if (word === null || word.length === 0) return null;
    after = joinRowStatus(tail.duration, word);
  }
  const text = read.piece(piece);
  if (text === null) return null;
  return after === null ? text : joinSummaryStatus(text, after);
}
