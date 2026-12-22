/**
 * bb's status of a queued message in the message's own row (#352), bb 0.52
 * QueuedMessagesList. The row is protected (`PROTECTED_SELECTOR` of
 * translate.ts), but these elements hold only bb's words, the same ones the
 * queue's header translates:
 *
 * - the wait (`Pt`, `[data-queued-message-wait]`), its status in its
 *   `truncate` span (thread-detail `MZ`): "Scheduled for Tomorrow 17:30",
 *   "Waiting for <machine> to be ready", "Held by <plugin> · <reason>",
 *   "Waiting for your reply"; a machine's or a plugin's name as written,
 *   the plugin's reason as a `{message}` reads (as written, unless it is
 *   one of bb's messages), as in the header. Not a failed turn's wait
 *   (`data-queued-message-failed`: the status is the failure's reason, a
 *   provider's error) nor a retry's (`queuedStatus`: the failed turn's
 *   reason comes first, bb's words after it, #390); the countdown after
 *   the status ("· in 5m") is not either (#390);
 * - the cell of a retry (`At`): bb's sentence ("Resume after bb
 *   restarted", "Retry failed turn from <time>") in a span with its
 *   `title`, the cell without one (a message's cell has a `title`,
 *   `QUEUED_MESSAGE_SELECTOR`, and its text no span with one);
 * - the label while bb sends, edits or deletes the message (`Ht`,
 *   `[data-queued-message-processing]`): "Sending…", "Editing…",
 *   "Deleting…".
 *
 * Only the text right inside these elements. The rest of the row stays
 * protected: the message, a system notice, the sender's line (#389).
 *
 * The module has no imports: the live check runs it in the page
 * (tools/livecheck-engine.mjs `queuedSource`), so it scores and measures
 * the texts the plugin translates there, no others.
 */

/** The row of a queued message (QueuedMessagesList `Ut`), a protected area (translate.ts `PROTECTED_SELECTOR`). */
export const QUEUED_ROW = "[data-queued-message-row]";

/** The cell of a retry (`At`): bb's sentence in a span with its `title`, none on the cell. */
const QUEUED_RETRY_CELL = 'div[class~="overflow-hidden"][class~="text-foreground"]:not([title]) > span[title]:only-child';

/** The elements of bb's status in a row (see above). */
export const QUEUED_STATUS_SELECTOR = [
  `${QUEUED_ROW} [data-queued-message-wait]:not([data-queued-message-failed]) > span[class~="truncate"]`,
  `${QUEUED_ROW} ${QUEUED_RETRY_CELL}`,
  `${QUEUED_ROW} [data-queued-message-processing] > span[class~="truncate"]`,
].join(", ");

/** A queued message's wait in its row (`Pt`). */
export const QUEUED_WAIT = `${QUEUED_ROW} [data-queued-message-wait]`;
/** A wait's status (`Pt`). */
const QUEUED_WAIT_STATUS = "[data-queued-message-wait] > span";
/** The icon of a message bb no longer sends (thread-detail `AZ`): a failed turn's or a superseded one's. */
const QUEUED_NOT_SENT_ICON = '[data-icon="AlertCircle"]';

/**
 * Whether a text right inside `element` is bb's status of a queued message
 * in its row (`QUEUED_STATUS_SELECTOR`), and not a retry's wait, whose
 * status starts with the failed turn's reason. A retry is told by its row,
 * which holds a retry's cell (`At`), not by the wait's `RotateCcw` icon: a
 * plugin's hold shows the plugin's own icon, which may be that one too. In
 * a retry's row only a superseded wait is bb's own words (thread-detail
 * `MZ`: "Not sent · a newer message was sent after it", its icon
 * `AlertCircle`).
 */
export function queuedStatus(element: Element): boolean {
  if (!element.matches(QUEUED_STATUS_SELECTOR)) return false;
  if (!element.matches(QUEUED_WAIT_STATUS)) return true;
  if (element.closest(QUEUED_ROW)?.querySelector(QUEUED_RETRY_CELL) == null) return true;
  return element.previousElementSibling?.matches(QUEUED_NOT_SENT_ICON) === true;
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

/**
 * Whether a text right inside `element` is in a protected area: in one of
 * `areas.others`, or in a queued message's row outside bb's status
 * (`queuedStatus`). So another protection holds bb's status in a row too:
 * a `data-bb-i18n-skip` on the row or around it. One `closest` where no
 * row is the nearest area, as for any text.
 */
export function queuedArea(element: Element, areas: ProtectedAreas): boolean {
  const area = element.closest(areas.all);
  if (area === null) return false;
  if (!area.matches(QUEUED_ROW) || area.matches(areas.others)) return true;
  if (area.parentElement?.closest(areas.others) != null) return true;
  return !queuedStatus(element);
}
