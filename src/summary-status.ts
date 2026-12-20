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
 * Pure, no runtime imports.
 */

/**
 * bb's status after a summary in its hint: the errors first, then the
 * interrupted steps, each only when there is one, as bb's `Ff` writes them
 * (plain digits, "error" or "errors").
 */
const SUMMARY_STATUS = /^([\s\S]*\S) \((\d+ errors?(?:, \d+ interrupted)?|\d+ interrupted)\)$/;

/** A text that ends in Han or kana: Chinese and Japanese write full-width parentheses after it. */
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;

/**
 * The summary and bb's status of its steps in a work summary's hint, as bb
 * wrote them ("Ran 2 commands", "1 error"); `null` for a hint without one.
 */
export function splitSummaryStatus(hint: string): { readonly summary: string; readonly status: string } | null {
  const found = SUMMARY_STATUS.exec(hint);
  return found === null ? null : { summary: found[1]!, status: found[2]! };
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
