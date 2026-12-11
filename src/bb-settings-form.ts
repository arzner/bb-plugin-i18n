/**
 * bb renders every setting a plugin declares as a form on the plugin's
 * details page, right above the plugin's own settings section, and the Plugin
 * SDK has no flag to leave a setting out of it. So `collectMissing` and
 * `userDictionary` would show twice: as bb's plain toggle and raw JSON field,
 * and in the Language section, which checks the text and refuses a save when
 * the stored text changed since the draft started.
 *
 * While the section is mounted on that page, bb's form card is hidden, so the
 * section is the one place to edit both. The settings stay declared:
 * `bb plugin config i18n` and the stored values are untouched.
 *
 * - bb's settings search scrolls to the first element whose
 *   `data-settings-anchor` is the setting's label. While the section is
 *   mounted, bb's rows of these two settings in the same details container
 *   give theirs up (RELEASED_ANCHOR); the section's own controls carry them
 *   (SETTING_ANCHORS). A search that reached bb's row first moves on to
 *   the section.
 * - bb versions whose rows have no anchors (0.39) keep the form; there the
 *   descriptions point to the section and the last save wins (README).
 * - A style rule hides the card that holds such a row. A card bb renders
 *   instead (settings unavailable) or anything else stays visible, and the
 *   rule stops matching once the section is gone and the anchors are back.
 *   Where bb's markup differs, nothing is hidden and the fields'
 *   descriptions point to the section.
 */
import { messagesFor } from "./messages.js";

const en = messagesFor(null);

/** bb's search anchors of the two settings: their English labels. */
export const SETTING_ANCHORS = {
  collectMissing: en.collectLabel,
  userDictionary: en.ownLabel,
} as const;

/** Where a hidden row keeps its search anchor while the section is mounted. */
export const RELEASED_ANCHOR = "data-bb-i18n-released-anchor";
/** bb 0.51/0.52's container of the "Configuration" card and the plugin's sections. */
export const PLUGIN_DETAIL_SELECTOR = '[data-testid^="plugin-detail-"]';

const STYLE_ID = "bb-i18n-settings-form";
const LABELS: readonly string[] = Object.values(SETTING_ANCHORS);

/**
 * The CSS rule that hides bb's form card next to the section: the child of a
 * details container holding a row whose anchor the section took over. Only
 * `hideBbSettingsForm` releases anchors, only in the container that holds
 * the section, only of these two settings, and gives them back on unmount.
 */
export function hidingRule(): string {
  return `${PLUGIN_DETAIL_SELECTOR} > :has([${RELEASED_ANCHOR}]) { display: none !important; }`;
}

function ensureStyle(document: Document): void {
  if (document.getElementById(STYLE_ID) !== null) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = hidingRule();
  document.head.appendChild(style);
}

/** bb 0.52's settings search: its location state and the flash of the target. */
const SEARCH_STATE_KEY = "settingsSearchAnchor";
const SEARCH_FLASH = "bb-search-flash";
const SEARCH_FLASH_MS = 1700;

/** The label bb's settings search is heading for, from the router's history state. */
function searchedLabel(window: Window | null): string | null {
  const state: unknown = window?.history.state;
  const location = state !== null && typeof state === "object" ? (state as { usr?: unknown }).usr : null;
  if (location === null || typeof location !== "object") return null;
  const label = (location as Record<string, unknown>)[SEARCH_STATE_KEY];
  return typeof label === "string" ? label : null;
}

function giveBack(row: Element): void {
  const label = row.getAttribute(RELEASED_ANCHOR);
  if (label === null) return;
  row.setAttribute("data-settings-anchor", label);
  row.removeAttribute(RELEASED_ANCHOR);
}

/**
 * Hides bb's form of the declared settings next to `section` (the root of the
 * plugin's settings section) and takes over its search anchors. Returns a
 * function that gives the anchors back.
 *
 * Only rows in another child of the details container than the section's
 * are taken: if both sat in one wrapper, hiding it would hide the section.
 * When bb's search went to such a row before the section was mounted (bb
 * flashed it), it is taken to the section's control with the same anchor.
 */
export function hideBbSettingsForm(section: Element): () => void {
  const document = section.ownerDocument;
  ensureStyle(document);
  const detail = section.closest(PLUGIN_DETAIL_SELECTOR);
  if (detail === null) return () => undefined;
  const released = new Set<Element>();
  let searchMoved = false;
  const release = () => {
    const branch = Array.from(detail.children).find((child) => child.contains(section));
    // A row bb moved next to the section (into one wrapper) gets its anchor
    // back: the rule would hide the wrapper, and the section with it.
    for (const row of released) {
      if (branch !== undefined && !branch.contains(row) && detail.contains(row)) continue;
      giveBack(row);
      released.delete(row);
    }
    const hit = new Set<string>();
    for (const row of Array.from(detail.querySelectorAll("[data-settings-anchor]"))) {
      if (branch === undefined || branch.contains(row)) continue;
      const label = row.getAttribute("data-settings-anchor");
      if (label === null || !LABELS.includes(label)) continue;
      row.setAttribute(RELEASED_ANCHOR, label);
      row.removeAttribute("data-settings-anchor");
      // bb flashes the row its search scrolled to (not on a back navigation).
      if (row.classList.contains(SEARCH_FLASH)) hit.add(label);
      row.classList.remove(SEARCH_FLASH);
      released.add(row);
    }
    const searched = searchedLabel(document.defaultView);
    if (searchMoved || searched === null || !hit.has(searched)) return;
    const target = Array.from(section.querySelectorAll<HTMLElement>("[data-settings-anchor]")).find(
      (element) => element.dataset.settingsAnchor === searched,
    );
    if (target === undefined) return;
    searchMoved = true;
    target.scrollIntoView({ block: "center" });
    target.classList.add(SEARCH_FLASH);
    setTimeout(() => target.classList.remove(SEARCH_FLASH), SEARCH_FLASH_MS);
  };
  release();
  // bb renders its rows when its settings arrive, and again on a reload.
  const observer = new MutationObserver(release);
  observer.observe(detail, { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    for (const row of released) giveBack(row);
    released.clear();
  };
}
