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
 * - GitHub PR Status's pull request in a thread's info row (`Ds` in the
 *   SDK's `DetailRow`, #404): a row of 20 px with the link (bb's GitHub
 *   icon, the number, the state's pill, the next step) and "Auto-merge on"
 *   after it. The pill is `shrink-0`, so the state in the language's words
 *   («Abierta», オープン, longer than "Open") cut the next step and
 *   "Auto-merge on" beside it, and in the narrowest panels the pill
 *   itself. The row and the link wrap instead, a line of 20 px each.
 */
import * as dom from "./dom.js";
import { ACCOUNT_DIALOG_SELECTOR } from "./translate.js";

/** Marks the plugin's layout `<style>` element so it can be found and removed. */
export const LAYOUT_STYLE_ATTRIBUTE = "data-bb-i18n-layout";

/** The first line of the account's meta in its row: the state (after its dot), "used …". */
export const ACCOUNT_ROW_STATE_SELECTOR =
  '[data-bb-plugin="account-pool"] div:has(> button[aria-roledescription="sortable"]:first-child) > div:last-child > button:first-child > div:first-child > div:last-child > span.inline-flex:first-child';

/** The badges of an account's details dialog: the plan first, then "Active" and the state. */
export const ACCOUNT_DIALOG_BADGES_SELECTOR = `${ACCOUNT_DIALOG_SELECTOR} div.flex.items-center.gap-2:has(> span.rounded-sm:first-child)`;

/** GitHub PR Status's pull request in a thread's info row (`Ds`): the row, and the link in it. */
export const PULL_REQUEST_INFO_ROW_SELECTOR =
  '[data-bb-plugin="bb--github-pr-status"] dd > span.flex:has(> a > svg[data-icon="GithubFavicon"])';
export const PULL_REQUEST_INFO_LINK_SELECTOR =
  '[data-bb-plugin="bb--github-pr-status"] dd > span.flex > a:has(> svg[data-icon="GithubFavicon"])';

export const LAYOUT_CSS =
  `/* bb-plugin-i18n: room for translated labels */\n` +
  `${ACCOUNT_ROW_STATE_SELECTOR} { max-width: 100%; }\n` +
  `${ACCOUNT_DIALOG_BADGES_SELECTOR} { flex-wrap: wrap; }\n` +
  `${PULL_REQUEST_INFO_ROW_SELECTOR}, ${PULL_REQUEST_INFO_LINK_SELECTOR} { height: auto; flex-wrap: wrap; row-gap: 2px; }\n`;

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
    for (const stale of dom.documentQuerySelectorAll(doc, `style[${LAYOUT_STYLE_ATTRIBUTE}]`)) dom.remove(stale);
    const style = dom.createElement(doc, "style");
    style.setAttribute(LAYOUT_STYLE_ATTRIBUTE, "");
    style.textContent = LAYOUT_CSS;
    dom.append(dom.head(doc) ?? dom.documentElement(doc), style);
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
