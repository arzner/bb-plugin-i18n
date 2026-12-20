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
 * Pure, no runtime imports.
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
