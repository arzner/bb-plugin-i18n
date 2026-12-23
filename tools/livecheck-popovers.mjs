/**
 * The popover pass of the live check (#132): on every screen, at desktop
 * width and in the phone layout, tools/livecheck.mjs opens what opens a
 * popup there (menus, selects, popovers, a menu bb shows as a drawer on a
 * phone), scores each one inside the popup alone and closes it again; at
 * desktop width it also hovers the triggers of tooltips and opens the
 * context menus, and on every screen it reads the title tooltips (`title`,
 * which the browser shows on a hover as it is).
 *
 * It is generic and bounded, not a script per screen:
 *
 * - a trigger is found by its role and `aria-haspopup` only
 *   (POPOVER_TRIGGERS), and only the trigger is ever clicked: never an item
 *   of what opens. It is left closed when it is disabled, a link (it would
 *   leave the page), a form's submit button, or its label is on the skip
 *   list (`skipReason`: a control that deletes, sends, signs in, installs,
 *   changes a state or leaves bb, in bb's English and as the language
 *   writes it);
 * - each trigger is opened once per layout of a language (`triggerKey`):
 *   the sidebar's on its first screen, a screen's own once on that screen
 *   (the "More" of every row of a list once), in the page's order;
 * - at most POPOVER_LIMITS per screen and per layout, and a tooltip waits a
 *   moment only.
 *
 * What it finds is reported apart from the screens (report.json
 * `popovers`, livecheck-report.mjs `newPopoverResult`): the coverage of the
 * screens stays comparable with main's baseline, and the CI gate does not
 * count it unless asked to (`--fail-on-popovers` of livecheck-gate.mjs).
 *
 * The in-page functions below run in Chrome (`page.evaluate`), after the
 * check's page script (livecheck-screens.mjs `pageScript`): they must not
 * use anything from this module or from Node.
 */

/** What opens a popup when it is clicked: by role and `aria-haspopup` only. */
export const POPOVER_TRIGGERS = '[aria-haspopup]:not([aria-haspopup="false"]), [role="combobox"]';

/**
 * An open popup: a menu, a listbox, a popover or a dialog (a Radix popover
 * is a dialog), Radix's positioned wrapper around one, and the drawer bb
 * opens for a menu in the phone layout (a dialog too).
 */
export const POPUPS = [
  "[data-radix-popper-content-wrapper]",
  '[role="menu"]',
  '[role="listbox"]',
  '[role="dialog"]',
  '[role="alertdialog"]',
].join(", ");

/** A tooltip bb shows on a hover (Radix: `role="tooltip"` in its content). */
export const TOOLTIPS = '[role="tooltip"]';

/**
 * A trigger of a tooltip: Radix marks one `data-state="closed"` until its
 * tooltip opens, and it is no other control Radix marks so (a menu's or a
 * popover's trigger has `aria-haspopup`, a disclosure `aria-expanded`, a
 * tab, a checkbox or a switch its role, a toggle `aria-pressed`).
 */
export const TOOLTIP_TRIGGERS =
  '[data-state="closed"]:not([aria-haspopup]):not([aria-expanded]):not([role]):not([aria-pressed]):not([data-radix-collection-item])';

/** Marks the elements of the pass: the triggers listed, the popups there before a click, the popup scored. */
export const TRIGGER_MARK = "data-livecheck-trigger";
export const SEEN_MARK = "data-livecheck-popup-seen";
export const POPUP_MARK = "data-livecheck-popup";
export const ITEM_MARK = "data-livecheck-item";
export const SUBMENU_MARK = "data-livecheck-submenu";

/**
 * How much the pass opens: per screen (`perScreen` triggers of popups,
 * `hover` tooltips, `context` context menus), per menu (`submenus`, one
 * level deep) and per layout of a language (`perLayout`, all kinds).
 * `full`: every run by default; `sample`: a smaller pass (`--popovers
 * sample`).
 */
export const POPOVER_LIMITS = Object.freeze({
  full: Object.freeze({ perScreen: 12, perLayout: 150, hover: 4, context: 2, submenus: 2 }),
  sample: Object.freeze({ perScreen: 4, perLayout: 40, hover: 2, context: 1, submenus: 1 }),
});

/** The modes of `--popovers`: a full pass, a sample, or none. */
export const POPOVER_MODES = Object.freeze(["full", "sample", "off"]);

/**
 * The skip list: a trigger whose label says it acts is left closed, even
 * though only its popup would open. In bb's English: a label that starts
 * with one of these verbs ("Delete thread", "Sign in to Claude"), or holds
 * one of the words that never just open something ("… and uninstall").
 */
export const SKIP_VERBS = Object.freeze([
  "accept", "apply", "approve", "archive", "authorize", "cancel", "clear", "close", "commit", "connect",
  "copy", "create", "delete", "deny", "deploy", "disable", "disconnect", "discard", "download", "duplicate",
  "enable", "exit", "export", "fork", "import", "install", "invite", "kill", "launch", "leave", "log in",
  "log out", "merge", "move", "open in", "pair", "pause", "publish", "pull", "push", "quit", "reject",
  "release", "reload", "remove", "rename", "reset", "restart", "restore", "resume", "retry", "revoke",
  "rotate", "run", "save", "send", "share", "sign in", "sign out", "sign up", "start", "stop", "submit",
  "switch to", "transfer", "turn off", "turn on", "unarchive", "uninstall", "unpair", "update", "upgrade",
  "upload",
]);
export const SKIP_WORDS = Object.freeze([
  "delete", "remove", "uninstall", "sign in", "sign out", "log in", "log out", "revoke", "discard", "publish",
  "deploy", "merge",
]);

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The skip list as one regex over bb's English (`skipReason`). */
export const SKIP_LABEL = new RegExp(
  `^(?:${SKIP_VERBS.map(escape).join("|")})\\b|\\b(?:${SKIP_WORDS.map(escape).join("|")})\\b`,
  "i",
);

/**
 * The labels of a language that are on the skip list: the translation of
 * every entry of `dictionary` (bb's English → the language's) whose English
 * is, so that a trigger the plugin labelled in the language is left closed
 * as its English one would be.
 */
export function skipTexts(dictionary) {
  const texts = new Set();
  for (const [english, text] of Object.entries(dictionary)) {
    if (text && SKIP_LABEL.test(english)) texts.add(text.replace(/\s+/g, " ").trim());
  }
  return texts;
}

/**
 * The language's texts back to bb's English: every entry of `dictionary`
 * (and the `[English, text]` pairs of `context`) by its text, for a
 * trigger's `aria-label` or `title`, which the plugin translates without a
 * record of the English.
 */
export function englishByText(dictionary, context = []) {
  const map = new Map();
  const add = (english, text) => {
    if (!text || text === english) return;
    const key = text.replace(/\s+/g, " ").trim();
    const list = map.get(key) ?? [];
    if (!list.includes(english)) list.push(english);
    map.set(key, list);
  };
  for (const [english, text] of Object.entries(dictionary)) add(english, text);
  for (const [english, text] of context) add(english, text);
  return map;
}

/**
 * bb's English of a trigger (`listTriggers`), as far as it can be told: the
 * English the plugin put its translation over (`textEnglish`), else the
 * entries whose translation its `aria-label`, text or `title` is
 * (`englishByText`), else what it shows. The first is its label in the
 * report and in `triggerKey`.
 */
export function englishOf(trigger, byText) {
  const out = [];
  const add = (text) => {
    if (text && !out.includes(text)) out.push(text);
  };
  // Its `aria-label` names it best (a picker's text is its value), then its text.
  const english = (shown) => byText.get(shown ?? "") ?? [];
  if (trigger.aria) {
    for (const text of english(trigger.aria)) add(text);
    add(trigger.aria);
  }
  add(trigger.textEnglish);
  for (const shown of [trigger.text, trigger.title]) for (const text of english(shown)) add(text);
  for (const shown of [trigger.text, trigger.title, trigger.label]) add(shown);
  return out;
}

/**
 * Why a trigger stays closed, or null when it may be opened: `disabled`;
 * `text field` (a combobox one types into: a click only focuses it);
 * `link` (an `href` on it or around it: it would leave the page);
 * `submit` (it would submit its form); `skip list` (`SKIP_LABEL` on any of
 * its English, `englishOf`, or its label is one of the language's skip list,
 * `skipTexts`). An element of a context menu (`signature`) is right-clicked,
 * which activates nothing: only its `aria-label` can say it acts (a
 * control's "Start voice input"); its text is a name (a thread titled
 * "Release"), and a row that is a link is clicked nowhere.
 */
export function skipReason(trigger, english, skipped = new Set()) {
  if (trigger.disabled) return "disabled";
  if (trigger.tag === "input" || trigger.tag === "textarea") return "text field";
  if (trigger.signature) {
    const own = trigger.aria ? english.filter((text) => text !== trigger.text && text !== trigger.title && text !== trigger.textEnglish) : [];
    return own.some((text) => SKIP_LABEL.test(text)) || (trigger.aria && skipped.has(trigger.aria)) ? "skip list" : null;
  }
  if (trigger.href !== null && trigger.href !== undefined) return "link";
  if (trigger.submit) return "submit";
  if (english.some((text) => SKIP_LABEL.test(text))) return "skip list";
  if ([trigger.aria, trigger.text, trigger.title, trigger.label].some((text) => text && skipped.has(text))) return "skip list";
  return null;
}

/**
 * What tells one trigger from another in a layout of a language: the part
 * of bb it is in (`region` of `listTriggers`: the sidebar, the navigation
 * rail, a panel beside the screen, a dialog, the screen's header or its
 * main part), what it opens (`aria-haspopup`, or its role) and its English
 * label; for a context menu (`signature`) what kind of element it is, not
 * its label, which is a name (a thread's title). Not the screen: bb's
 * frame (the rail, the settings' sidebar, the plugin catalog behind a
 * plugin's details) is on many screens, and its triggers are opened on the
 * first; so is the "More" of every row of a list.
 */
export function triggerKey(trigger, english) {
  const what = trigger.signature ? `context ${trigger.signature}` : (trigger.haspopup ?? trigger.role ?? trigger.tag);
  return `${trigger.region}|${what}|${trigger.signature ? "" : (english[0] ?? "")}`;
}

/**
 * The triggers of a screen to open now, in the page's order: those not
 * skipped (`skipReason`) and not opened before in this layout (`seen`, keys
 * of `triggerKey`, which takes the chosen ones), at most `limit`. `skipped`
 * counts the others by why, `limit` among them: one the limit left closed.
 * `hover`: the triggers are only hovered (a tooltip's), which acts on
 * nothing, so none is skipped for what it is.
 */
export function planTriggers(triggers, { byText, skipped: skipList = new Set(), seen, limit, hover = false }) {
  const open = [];
  const skipped = {};
  for (const trigger of triggers) {
    const english = englishOf(trigger, byText);
    const key = `${hover ? "hover|" : ""}${triggerKey(trigger, english)}`;
    if (seen.has(key)) continue;
    // A hover acts on nothing; without a label there is nothing to tell the tooltip by.
    const why = hover ? (trigger.label ? null : "no label") : skipReason(trigger, english, skipList);
    if (why) {
      skipped[why] = (skipped[why] ?? 0) + 1;
      seen.add(key);
      continue;
    }
    if (open.length >= limit) {
      skipped.limit = (skipped.limit ?? 0) + 1;
      continue;
    }
    seen.add(key);
    open.push({ ...trigger, english: english[0] ?? trigger.label, key });
  }
  return { open, skipped };
}

/**
 * A popover's screen name: the route's screen, the kind and the trigger's
 * English (`<screen>~<kind>-<label>`), or its number on the screen where
 * its label is not one of bb's strings (a name: "<machine> actions").
 */
export function popoverScreen(screen, kind, label = null, number = null) {
  const tail = labelSlug(label) || (number === null ? "" : String(number));
  return `${screen}~${kind}${tail ? `-${tail}` : ""}`;
}

/** A label in a screen name or a file name: lower case, `_` between its words, at most 40 characters. */
export const labelSlug = (label) =>
  String(label ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

/**
 * In the page: every shown trigger of `selector` in the page's order, each
 * marked with `mark` and its index (`[mark="<index>"]` finds it again), as
 * `{ index, tag, role, haspopup, label, aria, text, title, textEnglish,
 * href, submit, disabled, region }`. `textEnglish` is bb's English of its
 * text where the plugin wrote over it (`window.__i18nOriginals`), else
 * null; `region` the part of bb it is in (`sidebar`, `rail`: the
 * navigation rail, `dialog`, `aside`, `header`, else `main`). With
 * `within` (a selector, a route's screen: livecheck-screens.mjs ROUTE_STEPS
 * `screen`) only the sidebar's, the rail's and those inside it. With
 * `context`, the elements that open a context menu instead, whatever
 * `selector` says: those React gives an `onContextMenu` (bb's thread rows,
 * its sidebar's footer items), each with its `signature`, the kind of
 * element it is (its tag and the names of its attributes). Marks of an
 * earlier call are taken away first. Uses nothing outside its arguments
 * and the page script.
 */
export function listTriggers([selector, mark, within = null, context = false]) {
  const originals = window.__i18nOriginals;
  const squeeze = (text) => (text ?? "").replace(/\s+/g, " ").trim();
  const shown = (element) => {
    if (!element.getClientRects().length) return false;
    if (element.closest('[inert], [aria-hidden="true"], [role="dialog"][data-state="closed"]')) return false;
    if (element.checkVisibility && !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  const english = (element) => {
    const parts = [];
    let written = false;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.data.trim()) continue;
      const record = originals?.get(node);
      if (record && record.written === node.data) {
        parts.push(record.original);
        written = true;
      } else parts.push(node.data);
    }
    return written ? squeeze(parts.join(" ")) : null;
  };
  const regionOf = (element) => {
    if (element.closest('[data-sidebar="sidebar"]')) return "sidebar";
    if (element.closest('[data-testid="app-nav-rail"]')) return "rail";
    if (element.closest('[role="dialog"], [role="alertdialog"]')) return "dialog";
    if (element.closest("aside")) return "aside";
    if (element.closest("header")) return "header";
    return "main";
  };
  for (const old of document.querySelectorAll(`[${mark}]`)) old.removeAttribute(mark);
  const list = [];
  // React keeps a component's props on its element (`__reactProps$…`).
  const opensContext = (element) => {
    const key = Object.keys(element).find((name) => name.startsWith("__reactProps$"));
    return Boolean(key && typeof element[key]?.onContextMenu === "function");
  };
  const candidates = context ? [...document.body.querySelectorAll("*")].filter(opensContext) : document.querySelectorAll(selector);
  for (const element of candidates) {
    if (!shown(element)) continue;
    const region = regionOf(element);
    if (within && region !== "sidebar" && region !== "rail" && !element.closest(within)) continue;
    const index = list.length;
    element.setAttribute(mark, String(index));
    const aria = squeeze(element.getAttribute("aria-label")) || null;
    const text = squeeze(element.innerText) || null;
    const title = squeeze(element.getAttribute("title")) || null;
    const icon = element.querySelector("[data-icon]")?.getAttribute("data-icon") ?? null;
    const link = element.closest("a[href]");
    const form = element.closest("form");
    const type = (element.getAttribute("type") ?? "").toLowerCase();
    list.push({
      index,
      tag: element.tagName.toLowerCase(),
      role: element.getAttribute("role"),
      haspopup: element.getAttribute("aria-haspopup"),
      label: (aria ?? text ?? title ?? (icon ? `icon ${icon}` : "")).slice(0, 80),
      aria,
      text: text && text.length <= 80 ? text : null,
      title,
      textEnglish: text && text.length <= 80 ? english(element) : null,
      href: link ? link.getAttribute("href") : null,
      // A button in a form submits it unless its type says otherwise.
      submit: type === "submit" || (element.tagName === "BUTTON" && !type && form !== null),
      disabled: element.matches(":disabled") || element.getAttribute("aria-disabled") === "true",
      region,
      signature: context
        ? [element.tagName.toLowerCase(), ...[...element.attributes].map(({ name }) => name).filter((name) => name !== mark && !name.startsWith("data-livecheck")).sort()].join(" ")
        : null,
    });
  }
  return list;
}

/**
 * In the page: the items of the popup marked `mark` that open a submenu
 * (`[role="menuitem"][aria-haspopup]`), each marked with `itemMark` and its
 * index, as `{ index, label, textEnglish }` (bb's English where the plugin
 * wrote over it). Uses nothing outside its arguments and the page script.
 */
export function submenuItems([mark, itemMark]) {
  const originals = window.__i18nOriginals;
  const squeeze = (text) => (text ?? "").replace(/\s+/g, " ").trim();
  const list = [];
  for (const item of document.querySelectorAll(`[${mark}] [role="menuitem"][aria-haspopup]:not([aria-haspopup="false"])`)) {
    if (!item.getClientRects().length || item.getAttribute("aria-disabled") === "true" || item.hasAttribute("data-disabled")) continue;
    const parts = [];
    let written = false;
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.data.trim()) continue;
      const record = originals?.get(node);
      written ||= Boolean(record && record.written === node.data);
      parts.push(record && record.written === node.data ? record.original : node.data);
    }
    item.setAttribute(itemMark, String(list.length));
    list.push({ index: list.length, label: squeeze(item.innerText).slice(0, 80), textEnglish: written ? squeeze(parts.join(" ")) : null });
  }
  return list;
}

/** In the page: marks every popup of `popups` there is now with `seen`, so that `findPopup` takes only a new one. */
export function markPopups([popups, seen]) {
  for (const element of document.querySelectorAll(popups)) element.setAttribute(seen, "");
}

/**
 * In the page: the popup a click on `trigger` (a selector) opened, marked
 * with `mark`, as its kind (`menu`, `listbox`, `dialog`, `tooltip`; a
 * dialog of menu items or options, the drawer of a menu on a phone, is a
 * `menu` or a `listbox`), or null
 * while there is none. The one the trigger names (`aria-controls`), else a
 * new shown one of `popups` (not marked `seen` by `markPopups`, nor inside
 * one that is) that does not hold the trigger. Uses nothing outside its
 * arguments.
 */
export function findPopup([trigger, popups, seen, mark]) {
  const shown = (element) =>
    element.getClientRects().length > 0 &&
    !element.closest('[inert], [data-state="closed"]') &&
    (!element.checkVisibility || element.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
  const button = document.querySelector(trigger);
  let popup = null;
  const controls = button?.getAttribute("aria-controls");
  if (controls) {
    const named = document.getElementById(controls);
    if (named && shown(named) && !named.contains(button)) popup = named;
  }
  popup ??=
    [...document.querySelectorAll(popups)].find(
      (element) => !element.closest(`[${seen}]`) && shown(element) && !(button && element.contains(button)),
    ) ?? null;
  if (!popup) return null;
  // Radix's wrapper holds the menu or the popover: the whole of it is scored.
  const outer = popup.closest("[data-radix-popper-content-wrapper]") ?? popup;
  outer.setAttribute(mark, "");
  // Its kind as `popupKind` reads it (an in-page function cannot call another one).
  const roles = ["menu", "listbox", "dialog", "alertdialog", "tooltip"];
  const role = [outer, ...outer.querySelectorAll("[role]")].map((element) => element.getAttribute("role")).find((value) => roles.includes(value));
  if (role === "dialog" || role === "alertdialog") {
    if (outer.querySelector('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]')) return "menu";
    if (outer.querySelector('[role="option"]')) return "listbox";
    return "dialog";
  }
  return role ?? "popover";
}

/**
 * In the page: the kind of the popup marked `mark` (`findPopup`), null
 * without one. Read again once the popup settled: a phone's drawer shows
 * its items a moment after it opens. Uses nothing outside its argument.
 */
export function popupKind(mark) {
  const outer = document.querySelector(`[${mark}]`);
  if (!outer) return null;
  const roles = ["menu", "listbox", "dialog", "alertdialog", "tooltip"];
  const role = [outer, ...outer.querySelectorAll("[role]")].map((element) => element.getAttribute("role")).find((value) => roles.includes(value));
  // The drawer bb opens for a menu or a select on a phone is a dialog of menu items or options.
  if (role === "dialog" || role === "alertdialog") {
    if (outer.querySelector('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]')) return "menu";
    if (outer.querySelector('[role="option"]')) return "listbox";
    return "dialog";
  }
  return role ?? "popover";
}

/**
 * In the page: whether the popup marked `mark` is still shown, and not on
 * its way out (Radix marks it, or the content in its wrapper,
 * `data-state="closed"` while it fades).
 */
export function popupOpen(mark) {
  const popup = document.querySelector(`[${mark}]`);
  if (!popup || popup.getClientRects().length === 0) return false;
  const closing = (element) => element?.getAttribute("data-state") === "closed";
  return !popup.closest('[data-state="closed"]') && !closing(popup.firstElementChild);
}

/**
 * In the page: in the popup marked `mark`, the copy of a tooltip's text
 * that Radix keeps for screen readers (`role="tooltip"`, a box of a pixel
 * beside the text it repeats) is left out of the scan: `translate="no"`,
 * which the scan reads as not to be counted and the plugin does not watch.
 * Without it the tooltip's words would count twice. How many it left out.
 */
export function quietTooltipCopy(mark) {
  let quiet = 0;
  for (const copy of document.querySelectorAll(`[${mark}] [role="tooltip"]`)) {
    const box = copy.getBoundingClientRect();
    const parent = copy.parentElement;
    const beside = parent && [...parent.childNodes].some((node) => node !== copy && (node.nodeType === 1 || node.data?.trim()));
    if (box.width <= 1 && box.height <= 1 && beside) {
      copy.setAttribute("translate", "no");
      quiet += 1;
    }
  }
  return quiet;
}

/** In the page: takes the pass's marks away again (`marks`: attribute names). */
export function clearMarks(marks) {
  for (const mark of marks) for (const element of document.querySelectorAll(`[${mark}]`)) element.removeAttribute(mark);
}

/**
 * In the page: the title tooltips of the shown elements, each text once,
 * as `{ text, translated, english }` (`window.__i18nTranslated`,
 * `window.__i18nEnglish`): the browser shows a title on a hover as it is,
 * so reading it is the hover. Not those the plugin leaves as written, as it
 * reads a hint: protected for its attributes (`hintProtected`), a name a
 * person gave (`userContentSelector`) or under `translate="no"`. Uses
 * nothing outside its arguments and the page script.
 */
export function titleTexts([userContentSelector, translateNo, translateYes, hintProtected]) {
  const off = new RegExp(translateNo, "i");
  const on = new RegExp(translateYes, "i");
  const translationOff = (element) => {
    for (let current = element.closest("[translate]"); current; current = current.parentElement?.closest("[translate]") ?? null) {
      const value = current.getAttribute("translate") ?? "";
      if (off.test(value)) return true;
      if (on.test(value)) return false;
    }
    return false;
  };
  const shown = (element) =>
    element.getClientRects().length > 0 &&
    !element.closest('[inert], [aria-hidden="true"], [data-state="closed"]') &&
    (!element.checkVisibility || element.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
  const seen = new Set();
  const out = [];
  for (const element of document.querySelectorAll("[title]")) {
    if (!(element instanceof HTMLElement) || !shown(element)) continue;
    if (element.closest(hintProtected) || element.closest(userContentSelector) || translationOff(element)) continue;
    const text = (element.getAttribute("title") ?? "").replace(/\s+/g, " ").trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push({ text, translated: Boolean(window.__i18nTranslated(text)), english: Boolean(window.__i18nEnglish(text)) });
  }
  return out;
}
