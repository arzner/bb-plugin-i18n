/**
 * Room for translated labels where bb's layout has none: a few CSS rules,
 * each for one place of bb's markup where a label that bb keeps short in
 * English gets longer in a translation and would overlap or leave its box.
 * They only let bb's own boxes wrap or shrink to their container; labels
 * that already fit keep their layout. The translator puts the stylesheet
 * in when it starts and takes it out when it stops, so turning translation
 * off leaves bb's layout as bb made it.
 *
 * - The Account Pooler's row (bb 0.52 `account-pool` `mp`): the state
 *   ("Exhausted · resets in 2h 5m", #300) is an `inline-flex shrink-0`
 *   span in a line that wraps; at a row of 32rem and up, the windows' slots
 *   ("5H", "7D", "FABLE") sit in a second column, and a state wider than its
 *   column ran into their percentages («Лимит исчерпан · сброс через 23 ч
 *   59 мин»). `max-width: 100%` keeps it in its column, where it wraps.
 * - The Account Pooler's details dialog (`kn`): its badges (the plan,
 *   "Active", the state) are a `flex` row without wrapping, each
 *   `shrink-0`; on a phone the translated state left the drawer. The row
 *   wraps instead.
 */
import { ACCOUNT_DIALOG_SELECTOR } from "./translate.js";

/** Marks the plugin's layout `<style>` element so it can be found and removed. */
export const LAYOUT_STYLE_ATTRIBUTE = "data-bb-i18n-layout";

/** The first line of the account's meta in its row: the state (after its dot), "used …". */
export const ACCOUNT_ROW_STATE_SELECTOR =
  '[data-bb-plugin="account-pool"] div:has(> button[aria-roledescription="sortable"]:first-child) > div:last-child > button:first-child > div:first-child > div:last-child > span.inline-flex:first-child';

/** The badges of an account's details dialog: the plan first, then "Active" and the state. */
export const ACCOUNT_DIALOG_BADGES_SELECTOR = `${ACCOUNT_DIALOG_SELECTOR} div.flex.items-center.gap-2:has(> span.rounded-sm:first-child)`;

export const LAYOUT_CSS =
  `/* bb-plugin-i18n: room for translated labels */\n` +
  `${ACCOUNT_ROW_STATE_SELECTOR} { max-width: 100%; }\n` +
  `${ACCOUNT_DIALOG_BADGES_SELECTOR} { flex-wrap: wrap; }\n`;

/** The stylesheet of each document and how many translators use it. */
const installed = new WeakMap<Document, { style: HTMLStyleElement; users: number }>();

/**
 * Puts the stylesheet into the document for one translator and returns a
 * function that gives it up. Translators of one document (on other roots)
 * share one stylesheet; it leaves with the last of them. A stylesheet left
 * from before (another copy of the plugin's code) is replaced the first
 * time.
 */
export function installLayoutStyle(doc: Document): () => void {
  let entry = installed.get(doc);
  if (entry === undefined || !entry.style.isConnected) {
    for (const stale of doc.querySelectorAll(`style[${LAYOUT_STYLE_ATTRIBUTE}]`)) stale.remove();
    const style = doc.createElement("style");
    style.setAttribute(LAYOUT_STYLE_ATTRIBUTE, "");
    style.textContent = LAYOUT_CSS;
    (doc.head ?? doc.documentElement).append(style);
    // A stylesheet something took out is put back for the translators that
    // still use it: one entry per document, so each one's release counts.
    if (entry === undefined) {
      entry = { style, users: 0 };
      installed.set(doc, entry);
    } else {
      entry.style = style;
    }
  }
  entry.users += 1;
  const own = entry;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    own.users -= 1;
    if (own.users > 0) return;
    own.style.remove();
    installed.delete(doc);
  };
}
