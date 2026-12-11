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
 *   (SETTING_ANCHORS).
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

/**
 * Hides bb's form of the declared settings next to `section` (the root of the
 * plugin's settings section) and takes over its
 * search anchors. Returns a function that gives the anchors back.
 */
export function hideBbSettingsForm(section: Element): () => void {
  const document = section.ownerDocument;
  ensureStyle(document);
  const detail = section.closest(PLUGIN_DETAIL_SELECTOR);
  if (detail === null) return () => undefined;
  const released = new Set<Element>();
  const release = () => {
    for (const row of Array.from(detail.querySelectorAll("[data-settings-anchor]"))) {
      if (section.contains(row)) continue;
      const label = row.getAttribute("data-settings-anchor");
      if (label === null || !LABELS.includes(label)) continue;
      row.setAttribute(RELEASED_ANCHOR, label);
      row.removeAttribute("data-settings-anchor");
      released.add(row);
    }
  };
  release();
  // bb renders its rows when its settings arrive, and again on a reload.
  const observer = new MutationObserver(release);
  observer.observe(detail, { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    for (const row of released) {
      const label = row.getAttribute(RELEASED_ANCHOR);
      if (label === null) continue;
      row.setAttribute("data-settings-anchor", label);
      row.removeAttribute(RELEASED_ANCHOR);
    }
    released.clear();
  };
}
