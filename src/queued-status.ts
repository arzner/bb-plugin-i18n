/**
 * bb's words in a queued message's own row (#352, #389, #390), bb 0.52
 * QueuedMessagesList, and in a wait above the queue (the queue's header,
 * `Ft`). The row is protected (`PROTECTED_SELECTOR` of translate.ts), but
 * these elements hold only bb's words, or bb's words around a name or a
 * value that their place tells (`queuedPlace`):
 *
 * - `status`, bb's status of the message, read as the queue's header reads
 *   it, by exact entries and templates:
 *   - the wait (`Pt`, `[data-queued-message-wait]`), its status in its
 *     `truncate` span (thread-detail `MZ`): "Scheduled for Tomorrow
 *     17:30", "Waiting for <machine> to be ready", "Held by <plugin> ·
 *     <reason>", "Waiting for your reply"; a machine's or a plugin's name
 *     as written, the plugin's reason as a `{message}` reads (as written,
 *     unless it is one of bb's messages), as in the header. Not a failed
 *     turn's wait (`data-queued-message-failed`: the status is the
 *     failure's reason, a provider's error) nor a retry's (`retry`);
 *   - the cell of a retry (`At`): bb's sentence ("Resume after bb
 *     restarted", "Retry failed turn from <time>") in a span with its
 *     `title`, the cell without one (a message's cell has a `title`,
 *     `QUEUED_MESSAGE_SELECTOR`, and its text no span with one);
 *   - the label while bb sends, edits or deletes the message (`Ht`,
 *     `[data-queued-message-processing]`): "Sending…", "Editing…",
 *     "Deleting…".
 * - `retry`, a retry's status in its wait (`MZ` for a retry): the failed
 *   turn's reason, then bb's words, "held by <plugin> · <reason>",
 *   "retrying at <time>" or "resuming at <time>", "attempt <n>", joined with
 *   " · " (`readRetryStatus`). Only bb's words are translated, by the
 *   entries of the place `queued-wait`, and only where the status splits
 *   one way; the failed turn's reason, the plugin's name and its reason
 *   stay as written. In a row it is told by the row's retry cell, whose
 *   sentence tells its kind too (after bb restarted, or a failed turn);
 *   above the queue, where there is none, by bb's retry icon (`AZ`:
 *   `RotateCcw`) and its shape.
 * - `countdown`, the countdown after a scheduled send (`DZ`, in a span of
 *   its own after the status, "· " and "in 5m", two texts in bb's DOM), in
 *   a row and above the queue: by the entries of `queued-wait` only, which
 *   no other "in 5m" of bb's reads ("5m" may be five million tokens).
 * - `notice`, a system notice's text (`Mt`, `[data-queued-message-system-
 *   notice]`): bb's words around a thread's title, a tool's name or a path,
 *   joined with spaces (thread-detail `zL`), "<title> finished",
 *   "Delivered <tool> result", "Continued in <path>". The kind is told by
 *   the notice's icon (`HL`), so a thread titled "Build failed" that
 *   finished reads "Build failed" and "finished" (`queuedNotice`). Read by
 *   the entries of the place `queued-notice`, the name whole as written;
 *   bb's notices without a name ("3 threads updated", "System Message") by
 *   their templates and exact entries. The notice's `title`, the same text,
 *   reads the same way.
 * - `sender-lead`, bb's "From" before a sender's name
 *   (`[data-queued-message-sender]`): by its context entry of the markup
 *   `queued-sender` only, the words of the line's hint "From {name}" (the
 *   exact entry "From" is a word of other places).
 * - `sender-agent`, bb's "Agent" for an agent's message without a thread
 *   (a span of its own after "From"): by its exact entry, as the line's
 *   hint names it. The thread that sent a message is a mention, protected.
 *
 * The rest of the row stays protected: the message and its cell's `title`,
 * a failed turn's reason, a thread's mention.
 *
 * The live check runs the module in the page (tools/livecheck-engine.mjs
 * `queuedSource`), so it scores and measures the texts the plugin
 * translates there, no others. Its one import is src/dom.ts, which has
 * none: the live check inlines it.
 */

import * as dom from "./dom.js";

/** The row of a queued message (QueuedMessagesList `Ut`), a protected area (translate.ts `PROTECTED_SELECTOR`). */
export const QUEUED_ROW = "[data-queued-message-row]";

/** A wait (`Pt`): in a row, or above the queue in its header (`Ft`). */
const WAIT = "[data-queued-message-wait]";
/** A wait's status, after its icon. */
const WAIT_STATUS = `${WAIT} > span[class~="truncate"]`;
/** The countdown after a scheduled send's status (`DZ`). */
const COUNTDOWN = `${WAIT} > span[class~="tabular-nums"]`;
/** The cell of a retry (`At`): bb's sentence in a span with its `title`, none on the cell. */
export const QUEUED_RETRY_CELL = 'div[class~="overflow-hidden"][class~="text-foreground"]:not([title]) > span[title]:only-child';
/** The label while bb sends, edits or deletes a message (`Ht`). */
const PROCESSING = '[data-queued-message-processing] > span[class~="truncate"]';
/** A system notice's cell (`Mt`): the kind's icon, then the notice's text in a span; its `title` the same text. */
export const QUEUED_NOTICE = "[data-queued-message-system-notice]";
const NOTICE_TEXT = `${QUEUED_NOTICE} > span[class~="truncate"]`;
/** The sender's line (`Ut`): bb's "From", then the sending thread's mention or bb's "Agent". */
const SENDER = "[data-queued-message-sender]";
const SENDER_LEAD = `${SENDER} > span[class~="shrink-0"]:first-child`;
const SENDER_AGENT = `${SENDER} > span[class~="truncate"]:last-child:not(:first-child)`;

/** Every element of bb's words in a row (`queuedPlace`), above all those of a wait. */
export const QUEUED_STATUS_SELECTOR = [WAIT_STATUS, COUNTDOWN, QUEUED_RETRY_CELL, PROCESSING, NOTICE_TEXT, SENDER_LEAD, SENDER_AGENT]
  .map((place) => `${QUEUED_ROW} ${place}`)
  .join(", ");

/** A queued message's wait in its row (`Pt`). */
export const QUEUED_WAIT = `${QUEUED_ROW} ${WAIT}`;
/** A wait, in a row or above the queue. */
export const QUEUED_ANY_WAIT = WAIT;
/** What of a wait above the queue may be bb's words read by their place: its status and its countdown. */
const WAIT_TEXT = `${WAIT} > span`;
/** The icon of a message bb no longer sends (thread-detail `AZ`): a failed turn's or a superseded one's. */
const QUEUED_NOT_SENT_ICON = '[data-icon="AlertCircle"]';
/** The icon of a retry's wait (`AZ`). */
const RETRY_ICON = '[data-icon="RotateCcw"]';

/** What a text right inside an element of a queued message's row or wait is (see above). */
export type QueuedPlace = "status" | "retry" | "countdown" | "notice" | "sender-lead" | "sender-agent";

/**
 * Which of bb's words a text right inside `element` is (see above): in a
 * queued message's row (`row`, the row around `element` or `null`), or a
 * wait's countdown or a retry's status above the queue; `null` for any
 * other text, the rest of the row too. A retry is told by its row, which
 * holds a retry's cell (`At`), not by the wait's `RotateCcw` icon: a
 * plugin's hold shows the plugin's own icon, which may be that one too. In
 * a retry's row only a superseded wait is bb's own sentence (thread-detail
 * `MZ`: "Not sent · a newer message was sent after it", its icon
 * `AlertCircle`). Above the queue there is no cell: there bb's retry icon
 * tells it, and the retry's shape (`readRetryStatus`) where it is read.
 */
export function queuedPlace(element: Element, row: Element | null = dom.closest(element, QUEUED_ROW)): QueuedPlace | null {
  // Any text's parent: it may be a form (`dom`).
  if (dom.matches(element, COUNTDOWN)) return "countdown";
  if (dom.matches(element, WAIT_STATUS)) {
    // The wait, its icon and the row: any may be a form too.
    if (dom.hasAttribute(dom.parent(element)!, "data-queued-message-failed")) return null;
    const icon = dom.previousElementSibling(element);
    if (row === null) return icon !== null && dom.matches(icon, RETRY_ICON) ? "retry" : null;
    if (dom.querySelector(row, QUEUED_RETRY_CELL) === null) return "status";
    return icon !== null && dom.matches(icon, QUEUED_NOT_SENT_ICON) ? "status" : "retry";
  }
  if (row === null) return null;
  if (dom.matches(element, QUEUED_RETRY_CELL) || dom.matches(element, PROCESSING)) return "status";
  if (dom.matches(element, NOTICE_TEXT)) return "notice";
  if (dom.matches(element, SENDER_LEAD)) return "sender-lead";
  if (dom.matches(element, SENDER_AGENT)) return "sender-agent";
  return null;
}

/** Whether a text right inside `element` is bb's words in a queued message's row (`queuedPlace`). */
export function queuedStatus(element: Element): boolean {
  return dom.closest(element, QUEUED_ROW) !== null && queuedPlace(element) !== null;
}

/**
 * The protected areas, for `queuedArea`: all of them (translate.ts
 * `PROTECTED_SELECTOR`) and all but a queued message's row
 * (`PROTECTED_BESIDES_QUEUED_ROW`).
 */
export interface ProtectedAreas {
  readonly all: string;
  readonly others: string;
}

/** How a text right inside an element reads (`queuedReading`). */
export interface QueuedReading {
  /** Whether a protected area holds it (`queuedArea`). */
  readonly protected: boolean;
  /** Which of bb's words of a queued row or wait it is (`queuedPlace`), `null` where it is protected or none. */
  readonly place: QueuedPlace | null;
}

const PROTECTED: QueuedReading = Object.freeze({ protected: true, place: null });
const UNPLACED: QueuedReading = Object.freeze({ protected: false, place: null });

/**
 * How a text right inside `element` reads, in one pass: whether it is in a
 * protected area (in one of `areas.others`, or in a queued message's row
 * outside bb's words, so another protection holds bb's words in a row
 * too: a `data-bb-i18n-skip` on the row or around it), and which of bb's
 * words of a queued row or wait it is. Outside any protected area one
 * `closest`, as for any text, and one `matches` (a wait above the queue);
 * in a row the place's own (`queuedPlace`, the row given).
 */
export function queuedReading(element: Element, areas: ProtectedAreas): QueuedReading {
  // Any text's parent, and the area around it: either may be a form (`dom`).
  const area = dom.closest(element, areas.all);
  if (area === null) {
    if (!dom.matches(element, WAIT_TEXT)) return UNPLACED;
    const place = queuedPlace(element, null);
    return place === null ? UNPLACED : { protected: false, place };
  }
  if (!dom.matches(area, QUEUED_ROW) || dom.matches(area, areas.others)) return PROTECTED;
  const above = dom.parent(area);
  if (above !== null && dom.closest(above, areas.others) !== null) return PROTECTED;
  const place = queuedPlace(element, area);
  return place === null ? PROTECTED : { protected: false, place };
}

/** Whether a text right inside `element` is in a protected area (`queuedReading`). */
export function queuedArea(element: Element, areas: ProtectedAreas): boolean {
  return queuedReading(element, areas).protected;
}

/** What bb joins the parts of a wait's status with (`MZ`). */
const SEPARATOR = " · ";
/** bb's words before a plugin's name in a retry's status (`MZ`; a wait that is no retry's says "Held by "). */
export const RETRY_HOLD = "held by ";
const RETRY_ATTEMPT = /^attempt (\d+)$/;
/**
 * bb's time of a retry (plugin-frontend `a_`): the browser's time
 * (`toLocaleTimeString`, an hour and two-digit minutes), after "Tomorrow "
 * or a date where it is a later day. It ends in a clock, an hour to 23 and
 * minutes to 59 (or two digits each of another script), with a mark of the
 * day after it ("PM", "p.m.", "p. m.", "م") or none; the clock stands
 * after no digit, dot, colon or Latin letter, so an address
 * "192.168.10.11", "v1.23", "0.25s" or "99:99" is no time. A clock of
 * other marks ("17 h 30", fr-CA) is none either.
 */
const RETRY_TIME = /^(resuming|retrying) at (\S.{0,38}\S)$/;
const CLOCK =
  /(?<![\p{Nd}.:A-Za-z])(?:(?:[01]?[0-9]|2[0-3])[:.][0-5][0-9]|[^\P{Nd}0-9]{1,2}[:.][^\P{Nd}0-9]{2})(?:\s?(?:[AaPp]\.?\s?[Mm]\.?|\p{Script=Arabic}{1,2}))?$/u;

/**
 * A retry's status as bb builds it (`MZ`), from its end: the parts, each
 * as written.
 */
export interface RetryStatus {
  /**
   * What comes before bb's words: the failed turn's reason, a provider's
   * error (it may hold " · " and bb's words itself), with a plugin's hold
   * after it where there is one, as written; `null` where there is none.
   */
  readonly head: string | null;
  /** After "held by ": the plugin's name and its reason, " · " between (either may hold one too). */
  readonly hold: string | null;
  /** "resuming at <time>" (after bb restarted) or "retrying at <time>", the time as bb wrote it. */
  readonly time: { readonly resuming: boolean; readonly at: string } | null;
  /** The attempt's number. */
  readonly attempt: string;
}

/**
 * `text` read as a retry's status (thread-detail `MZ` for a retry), or
 * `null` where it is none of bb's: `[<reason>] · [held by <plugin> ·
 * <reason>] · [resuming|retrying at <time>] · attempt <n>`, every part but
 * the last one there or not. `restarted`: whether the retry resumes after
 * bb restarted (bb's reason "bb restarted", which bb leaves out), as the
 * row's retry cell says ("Resume after bb restarted", or "Retry failed
 * turn from …"); `null` where nothing tells (above the queue).
 *
 * It ends in "attempt <n>". The part before it is bb's time where it reads
 * "resuming at" or "retrying at" and a time of bb's (`CLOCK`), with the
 * verb of the retry's kind ("resuming" after bb restarted), and where what
 * is left before it is of that kind's shape: after bb restarted there is
 * no reason, so a plugin's hold ("held by <plugin> · <reason>") or
 * nothing; after a failed turn its reason, never empty (the server's). A
 * plugin's or a provider's reason may read "resuming at 17:30" itself:
 * where the rest is of no shape with the time taken, the part is the
 * reason's. After a failed turn a hold does not split from its reason one
 * way (a reason may hold "· held by …" too), so all before the time stays
 * as written (`head`); and so does all before "attempt <n>" where nothing
 * tells the kind and no time does. A reason that ends in "· retrying at
 * 17:30" without bb's time reads as bb's time: the status does not tell.
 */
export function readRetryStatus(text: string, restarted: boolean | null = null): RetryStatus | null {
  const parts = text.split(SEPARATOR);
  const attempt = RETRY_ATTEMPT.exec(parts.pop()!);
  if (attempt === null) return null;
  /** The status with `rest` before the time `time` (or before "attempt <n>"), `null` where it is of no shape of bb's. */
  const read = (rest: readonly string[], time: RetryStatus["time"]): RetryStatus | null => {
    const kind = restarted ?? time?.resuming ?? null;
    const status = (head: readonly string[], hold: readonly string[]): RetryStatus => ({
      head: head.length === 0 ? null : head.join(SEPARATOR),
      hold: hold.length === 0 ? null : hold.join(SEPARATOR).slice(RETRY_HOLD.length),
      time,
      attempt: attempt[1]!,
    });
    if (kind === true) {
      // After bb restarted: no reason, a plugin's hold or nothing first.
      if (rest.length === 0) return status([], []);
      return rest.length >= 2 && rest[0]!.startsWith(RETRY_HOLD) ? status([], rest) : null;
    }
    // After a failed turn its reason comes first.
    if (kind === false && time !== null && rest.join(SEPARATOR).trim().length === 0) return null;
    return status(rest, []);
  };
  const at = parts.length > 0 ? RETRY_TIME.exec(parts[parts.length - 1]!) : null;
  if (at !== null && CLOCK.test(at[2]!) && (restarted === null || restarted === (at[1] === "resuming"))) {
    const timed = read(parts.slice(0, -1), { resuming: at[1] === "resuming", at: at[2]! });
    if (timed !== null) return timed;
  }
  return read(parts, null);
}

/** bb's countdown after a scheduled send (`DZ`): "in 5s", "in 5m", "in 3h", "in 2d". */
const COUNTDOWN_TEXT = /^in (\d+)[smhd]$/;

/** The number of bb's countdown `text` ("in 5m": "5"), or `null` for any other text. */
export function countdownNumber(text: string): string | null {
  return COUNTDOWN_TEXT.exec(text)?.[1] ?? null;
}

/**
 * What translates one of bb's words of a wait: the `queued-wait` entries
 * of the name hints (name-hints.ts `translate` of that place), `hint`
 * bb's words with `names` in their slots; `null` where none reads them.
 */
export type WaitWords = (hint: string, names: string | readonly string[]) => string | null;

/** What bb writes before its countdown after a scheduled send, a text of its own in bb's DOM (#390). */
const COUNTDOWN_DOT = "· ";
/** bb's day before a time tomorrow ("Tomorrow 5:30 PM", plugin-frontend `a_`). */
const TOMORROW = "Tomorrow ";

/**
 * bb's countdown `text` after a scheduled send ("in 5m", or "· in 5m"
 * where bb's dot is in the same text) in the language's words, by the
 * `queued-wait` entries (`words`); `null` to keep it as written. The
 * translator writes it so (#390), and the live check reads it so (#452).
 */
export function translateCountdown(text: string, words: WaitWords): string | null {
  const dot = text.startsWith(COUNTDOWN_DOT) ? COUNTDOWN_DOT : "";
  const time = text.slice(dot.length);
  const number = countdownNumber(time);
  const output = number === null ? null : words(time, number);
  return output === null ? null : dot + output;
}

/**
 * A retry's status `status` (`readRetryStatus`) with bb's words in the
 * language's, by the entries of `queued-wait` (`words`): "held by
 * <plugin> · <reason>" (every split of the plugin's name and its reason at
 * bb's separator reading the same, else as written), "retrying at <time>"
 * ("Tomorrow <time>" by its own entry where the language has one),
 * "attempt <n>"; the failed turn's reason as written. `null` where none
 * of bb's words has an entry. The translator writes it so (#390), and the
 * live check reads it so (#452).
 */
export function translateRetryStatus(status: RetryStatus, words: WaitWords): string | null {
  let read = false;
  const piece = (hint: string, output: string | null) => {
    if (output !== null) read = true;
    return output ?? hint;
  };
  const parts: string[] = [];
  if (status.head !== null) parts.push(status.head);
  if (status.hold !== null) {
    const hint = `${RETRY_HOLD}${status.hold}`;
    // The plugin's name and its reason may hold bb's separator too: the
    // hold is read where every split gives one translation.
    const pieces = status.hold.split(SEPARATOR);
    let output: string | null | undefined;
    for (let at = 1; at < pieces.length && output !== null; at += 1) {
      const names = [pieces.slice(0, at).join(SEPARATOR), pieces.slice(at).join(SEPARATOR)];
      const split = words(hint, names);
      output = output === undefined || output === split ? split : null;
    }
    parts.push(piece(hint, output ?? null));
  }
  if (status.time !== null) {
    const hint = `${status.time.resuming ? "resuming" : "retrying"} at ${status.time.at}`;
    const tomorrow = status.time.at.startsWith(TOMORROW) ? words(hint, status.time.at.slice(TOMORROW.length)) : null;
    parts.push(piece(hint, tomorrow ?? words(hint, status.time.at)));
  }
  const attempt = `attempt ${status.attempt}`;
  parts.push(piece(attempt, words(attempt, status.attempt)));
  return read ? parts.join(SEPARATOR) : null;
}

/**
 * bb's system notices with a name (thread-detail `zL`), each with the icon
 * of its kind (`HL`): bb's words before the name and after it.
 */
const NOTICE_SHAPES: readonly { readonly icon: string; readonly lead: string; readonly end: string }[] = [
  { icon: "CircleCheck", lead: "", end: " finished" },
  { icon: "CircleX", lead: "", end: " failed" },
  { icon: "AlertCircle", lead: "", end: " was interrupted" },
  { icon: "AlertTriangle", lead: "", end: " needs attention" },
  { icon: "ChildThread", lead: "", end: " assigned to you" },
  { icon: "UserRound", lead: "", end: " unassigned" },
  { icon: "Toolbox", lead: "Delivered ", end: " result" },
  { icon: "FolderOpen", lead: "Continued in ", end: "" },
];
/** bb's notices without a name, by the icon of their kind (`zL`, `HL`): their templates read them. */
const NOTICE_COUNTS: readonly { readonly icon: string; readonly shape: RegExp }[] = [
  { icon: "ChildThread", shape: /^Ownership changed for \d+ threads$/ },
  { icon: "ListTodo", shape: /^\d+ threads updated$/ },
];
/** bb's notice for a kind it cannot name (`LL`), with any kind's icon. */
const SYSTEM_MESSAGE = "System Message";

/**
 * How bb's system notice `text` in a queued message's row reads, with the
 * icon `icon` of its kind (`data-icon`, or `null`): `{ name }`, the name it
 * holds, where it is a notice around one (the place `queued-notice` reads
 * it); `"label"` where it is one of bb's notices without a name, which
 * exact entries and templates read; `null` for any other text, kept as
 * written.
 */
export function queuedNotice(icon: string | null, text: string): { readonly name: string } | "label" | null {
  if (text === SYSTEM_MESSAGE) return "label";
  if (NOTICE_COUNTS.some((count) => count.icon === icon && count.shape.test(text))) return "label";
  for (const { icon: kind, lead, end } of NOTICE_SHAPES) {
    if (kind !== icon || !text.startsWith(lead) || !text.endsWith(end)) continue;
    const name = text.slice(lead.length, text.length - end.length);
    return name.trim().length === 0 ? null : { name };
  }
  return null;
}
