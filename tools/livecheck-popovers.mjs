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
 *   (POPOVER_TRIGGERS), and only the trigger is ever clicked, once: never
 *   an item of what opens, and a popup is closed with Escape only. It is
 *   left closed when it is disabled, a link (it would leave the page), a
 *   form's submit or reset button, a toggle, an item of an open menu, a
 *   text field, or its label is on the skip list (`skipReason`: a control
 *   that deletes, sends, signs in, installs, changes a state or a layout,
 *   or leaves bb, in bb's English, `recordLabels`, and as the language
 *   writes it), and when it changed since it was listed (`sameTrigger`);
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
  // What changes a layout or a mark (bb's split view: "Maximize pane" toggles on a click, its menu opens on a hover).
  "collapse", "expand", "hide", "maximize", "minimize", "pin", "toggle", "unpin",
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
 * Whether a trigger's text is bb's English the page recorded under it
 * (#465): it shows one text, which the plugin wrote over that English
 * (`textKnown` of `listTriggers`), and an entry of the dictionary or a
 * context entry pairs the two exactly (`byText`, `englishByText`). The
 * page also records what it took for a translation by a template's shape
 * alone, which may be another label's words ("Auf die oberste Ebene
 * verschieben" over "On studio-mac" by "On {name}"): that one is not known
 * (review of #467).
 */
export function knownText(trigger, byText) {
  if (!trigger.textKnown || !trigger.fullText || !trigger.textEnglish || !byText) return false;
  return (byText.get(trigger.fullText) ?? []).includes(trigger.textEnglish);
}

/**
 * bb's English of a trigger (`listTriggers`), as far as it can be told: the
 * English the plugin put its translation over (`textEnglish`), else the
 * entries whose translation its `aria-label`, text or `title` is
 * (`englishByText`), else what it shows. The first is its label in the
 * report and in `triggerKey`. A text whose English the page recorded whole
 * (`knownText`) is not read back by the entries, which would add the other
 * English of the same translation: zh-TW's 開啟 of the GitHub plugin's
 * "Open" is its "Turn on" too (#465). Its text as shown stays in the list,
 * for `SKIP_LABEL`.
 */
export function englishOf(trigger, byText) {
  const out = [];
  const add = (text) => {
    if (text && !out.includes(text)) out.push(text);
  };
  // Its `aria-label` names it best (a picker's text is its value), then its text.
  const english = (shown) => byText.get(shown ?? "") ?? [];
  // A text whose English the page recorded whole (`knownText`) is that
  // English: the entries that share its translation are other labels
  // (zh-TW 開啟 is "Open" and "Turn on", #465). Its `title` and the rest
  // are read back as before, and its text as shown is still added below.
  const known = knownText(trigger, byText);
  const unknownText = known ? null : trigger.text;
  const unknownFullText = known ? null : trigger.fullText;
  if (trigger.aria) {
    for (const each of english(trigger.aria)) add(each);
    add(trigger.aria);
  }
  add(trigger.textEnglish);
  for (const shown of [unknownText, trigger.title]) for (const each of english(shown)) add(each);
  for (const shown of [trigger.text, trigger.title, trigger.label]) add(shown);
  // What `aria-labelledby` names, and the whole of a long text: not a
  // label of the report, but what the skip list reads too.
  add(trigger.namedEnglish);
  for (const shown of [trigger.named, ...(trigger.namedParts ?? []), unknownFullText]) for (const each of english(shown)) add(each);
  add(trigger.named);
  for (const part of trigger.namedParts ?? []) add(part);
  add(trigger.fullText);
  // What its `aria-label` and `title` were before the plugin wrote over them
  // (`recordLabels`): bb's English of a label built around a name too.
  for (const text of trigger.history ?? []) add(text);
  return out;
}

/**
 * Why a trigger stays closed, or null when it may be opened: `disabled`;
 * `text field` (a combobox one types into, an input or an editable
 * element: a click only focuses it); `menu item` (an item of a menu that
 * is open already: its submenu opens on a hover, `submenuItems`, and a
 * click on it may act); `toggle` (`aria-pressed`: a click toggles it, bb's
 * "Maximize pane", whose menu opens on a hover); `link` (an `href` on it
 * or around it: it would leave the page); `submit` and `reset` (it would
 * submit or reset its form, which its `form` names wherever it stands);
 * `acts on a click` (a label, which passes the click to its control, a
 * summary, a native select or option, a switch, a checkbox, a radio, a
 * tab, anything checked or selected; any of the roles its `role` lists); `inside a control` (a button, a link, a menu item… around
 * it: a click on it is a click on that one too);
 * `skip list` (`SKIP_LABEL` on any of its English and of its texts as
 * shown, `englishOf`, or a label of the language's skip list, `skipTexts`;
 * where the page recorded its English whole, `knownText` with `byText`,
 * its text is not looked up in the language's skip list, whose other
 * English of the same words is another label, #465). An element of a context menu
 * (`signature`) is right-clicked only, which activates nothing: only its
 * own label can say it acts (a control's "Start voice input"), not its
 * text, which is a name (a thread titled "Release"), and a row that is a
 * link is clicked nowhere.
 */
export function skipReason(trigger, english, skipped = new Set(), byText = null) {
  if (trigger.disabled) return "disabled";
  if (trigger.tag === "input" || trigger.tag === "textarea" || trigger.editable) return "text field";
  if (trigger.signature) {
    const own = trigger.aria
      ? english.filter((text) => text !== trigger.text && text !== trigger.title && text !== trigger.textEnglish)
      : [];
    return own.some((text) => SKIP_LABEL.test(text)) || (trigger.aria && skipped.has(trigger.aria)) ? "skip list" : null;
  }
  if (trigger.item) return "menu item";
  if (trigger.acts) return "acts on a click";
  if (trigger.inside) return "inside a control";
  if (trigger.toggle) return "toggle";
  if (trigger.href !== null && trigger.href !== undefined) return "link";
  if (trigger.submit) return "submit";
  if (trigger.reset) return "reset";
  if (english.some((text) => SKIP_LABEL.test(text))) return "skip list";
  // A text whose English the page recorded whole is held to `SKIP_LABEL`
  // above, by that English and as shown, not to the language's skip list
  // (#465), and so is a label that is that text; every other label is held
  // to both.
  const known = knownText(trigger, byText);
  const label = known && !trigger.aria && trigger.text ? null : trigger.label;
  const shown = [
    trigger.aria,
    ...(known ? [] : [trigger.text, trigger.fullText]),
    trigger.title,
    label,
    trigger.named,
    ...(trigger.namedParts ?? []),
  ];
  if (shown.some((text) => text && skipped.has(text))) return "skip list";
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
 * first; so is the "More" of every row of a list. In the GitHub plugin
 * also its `place` (#465): its menus that read the same open once each,
 * the "Edit" of the assignees and of the labels, a row's "⋮" of the issues
 * and of the pull requests.
 */
export function triggerKey(trigger, english) {
  const what = trigger.signature ? `context ${trigger.signature}` : (trigger.haspopup ?? trigger.role ?? trigger.tag);
  // A label or place with the separator in it cannot pass for another's.
  const part = (text) => String(text).replace(/[\\|]/g, "\\$&");
  const place = trigger.place ? `|${part(trigger.place)}` : "";
  return `${trigger.region}|${what}|${trigger.signature ? "" : part(english[0] ?? "")}${place}`;
}

/**
 * The triggers of a screen to open now, in the page's order: those not
 * skipped (`skipReason`) and not opened before in this layout (`seen`, the
 * keys of `triggerKey` the caller adds when it opens one: a trigger planned
 * and never tried, after the screen's pass ended early, is tried on a later
 * screen), each key once, at most `limit`. `skipped` counts the others by
 * why, each key once in a layout (`left`, which it adds to), `limit` among
 * them: one the limit left closed. A trigger left closed for its state
 * (disabled) does not stand in for another with its key: the next one is
 * opened. `hover`: the triggers are only hovered (a tooltip's), which acts
 * on nothing, so none is skipped for what it is.
 */
export function planTriggers(triggers, { byText, skipped: skipList = new Set(), seen, left = new Set(), limit, hover = false }) {
  const open = [];
  const skipped = {};
  const planned = new Set();
  for (const trigger of triggers) {
    const english = englishOf(trigger, byText);
    const key = `${hover ? "hover|" : ""}${triggerKey(trigger, english)}`;
    if (seen.has(key) || planned.has(key)) continue;
    // A hover acts on nothing; without a label there is nothing to tell the tooltip by.
    const why = hover ? (trigger.label ? null : "no label") : skipReason(trigger, english, skipList, byText);
    if (why) {
      if (!left.has(`${why}|${key}`)) skipped[why] = (skipped[why] ?? 0) + 1;
      left.add(`${why}|${key}`);
      continue;
    }
    if (open.length >= limit) {
      if (!left.has(`limit|${key}`)) skipped.limit = (skipped.limit ?? 0) + 1;
      left.add(`limit|${key}`);
      planned.add(key);
      continue;
    }
    planned.add(key);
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
 * textKnown, history, href, submit, reset, toggle, item, editable,
 * disabled, region, place, signature }`. `textEnglish` is bb's English of
 * its text where the plugin wrote over it (`window.__i18nOriginals`), else
 * null; `textKnown` whether its text is one text, which the plugin wrote
 * over, and is all it shows (no other text beside it, shown or hidden), so
 * that `textEnglish` is the English of what it shows (#465); `history`
 * what its `aria-label` and `title` were before they changed
 * (`recordLabels`, `window.__livecheckLabels`): bb's English under the
 * plugin's translation. `submit` and `reset` as the browser has them (its
 * type, its form wherever it stands: `form="…"`); `toggle`: it has
 * `aria-pressed`; `item`: it is an item of a menu or a list; `editable`: one
 * types into it. `region` the part of bb it is in (`sidebar`, `rail`: the
 * navigation rail, `dialog`, `aside`, `header`, else `main`); `place`, in
 * the GitHub plugin only, the heading it stands beside, else the tab its
 * list is on (#465), null elsewhere. With
 * `within` (a selector, a route's screen: livecheck-screens.mjs ROUTE_STEPS
 * `screen`) only the sidebar's, the rail's and those inside it. With
 * `context`, the elements that open a context menu instead, whatever
 * `selector` says: those React gives an `onContextMenu` (bb's thread rows,
 * its sidebar's footer items), each with its `signature`, the kind of
 * element it is (its tag and the names of its attributes). Marks of an
 * earlier call are taken away first. `fullText` is its text up to 500
 * characters (`text` only up to 80, for its label), `named` and
 * `namedEnglish` what `aria-labelledby` names; `inside` the control around
 * it (a button, a link, a menu item, a control's role, an `onclick`), whose
 * action a click on it sets off too. With `only` (an index), the element
 * marked so is described again as it is now and nothing is marked anew,
 * with `point`, where a click is to land (`point` as given: where the
 * pointer is; else the middle of its part in the window, scrolled into
 * view), and `hit`, what is at that point now (`self`: it, or no control
 * inside it; `a control inside`; `covered`): what a click is about to hit
 * (`sameTrigger`); [] when it is gone or no longer shown.
 * Uses nothing outside its arguments and the page script.
 */
export function listTriggers([selector, mark, within = null, context = false, only = null, point = null]) {
  const originals = window.__i18nOriginals;
  const labels = window.__livecheckLabels;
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
  // bb's English of `element`'s text (`english`), in the same walk, and
  // whether it is the English of all the trigger shows (`known`, #465): one
  // text, which the plugin wrote over as the page recorded it, and which is
  // the whole of `visible`, its text as shown. A text the page cannot tell
  // (bb's, or a translation it did not record) or one beside it, shown or
  // hidden, and it is not.
  const textOf = (element, visible) => {
    const parts = [];
    let written = 0;
    let last = null;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.data.trim()) continue;
      const record = originals?.get(node);
      if (record && record.written === node.data) {
        parts.push(record.original);
        written += 1;
      } else parts.push(node.data);
      last = node;
    }
    return {
      english: written > 0 ? squeeze(parts.join(" ")) : null,
      known: parts.length === 1 && written === 1 && squeeze(last.data) === visible,
    };
  };
  // In the GitHub plugin, what tells its look-alike menus apart (#465): the
  // heading the trigger stands beside ("Edit" of "Assignees", of "Labels"),
  // else the tab its list is on (a row's "⋮" of "Issues", of "Pull
  // requests"); bb's English where the page recorded it.
  const placeOf = (element) => {
    const plugin = element.closest('[data-bb-plugin="github"]');
    if (!plugin) return null;
    const named = (node) => english(node) ?? (squeeze(node.textContent) || null);
    for (let sibling = element.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
      if (/^h[1-6]$/i.test(sibling.tagName)) return named(sibling);
    }
    const tab = plugin.querySelector('[role="tab"][aria-selected="true"]');
    return tab ? named(tab) : null;
  };
  const regionOf = (element) => {
    if (element.closest('[data-sidebar="sidebar"]')) return "sidebar";
    if (element.closest('[data-testid="app-nav-rail"]')) return "rail";
    if (element.closest('[role="dialog"], [role="alertdialog"]')) return "dialog";
    if (element.closest("aside")) return "aside";
    if (element.closest("header")) return "header";
    return "main";
  };
  // What a click on an element inside activates too: a control around it.
  const CONTROLS =
    'button, a[href], input, select, textarea, summary, label, [contenteditable=""], [contenteditable="true"], ' +
    '[role="button"], [role="link"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], ' +
    '[role="option"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="combobox"], [onclick]';
  const describe = (element, index) => {
    const aria = squeeze(element.getAttribute("aria-label")) || null;
    const visible = squeeze(element.innerText);
    const fullText = visible.slice(0, 500) || null;
    const text = fullText && fullText.length <= 80 ? fullText : null;
    const read = fullText ? textOf(element, visible) : null;
    const title = squeeze(element.getAttribute("title")) || null;
    // The texts `aria-labelledby` names, and bb's English of them.
    const labelledBy = (element.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .map((id) => (id ? document.getElementById(id) : null))
      .filter(Boolean);
    const named = squeeze(labelledBy.map((node) => node.textContent).join(" ")).slice(0, 500) || null;
    const namedParts = labelledBy.map((node) => squeeze(node.textContent)).filter(Boolean);
    const namedEnglish = labelledBy.length ? labelledBy.map((node) => english(node) ?? squeeze(node.textContent)).join(" ") : null;
    // A control around it (a click on it is a click on that one too).
    const around = element.parentElement?.closest(CONTROLS) ?? null;
    // `role` is a list of roles, the first one it knows wins: each counts.
    const roles = (element.getAttribute("role") ?? "").trim().split(/\s+/).filter(Boolean);
    // React keeps a component's props on its element: a handler of the
    // pointer coming on it opens something on a hover (bb's split view's
    // "Pane arrangement", after 400 ms), and its click may act otherwise.
    const props = element[Object.keys(element).find((name) => name.startsWith("__reactProps$")) ?? ""];
    const hoverIntent = ["onMouseEnter", "onPointerEnter", "onMouseOver", "onPointerOver"].some((name) => typeof props?.[name] === "function");
    const icon = element.querySelector("[data-icon]")?.getAttribute("data-icon") ?? null;
    const link = element.closest("a[href]");
    // As the browser submits or resets: a button's or an input's own type
    // and form, `form="…"` included.
    const control = element instanceof HTMLButtonElement || element instanceof HTMLInputElement;
    const type = control ? element.type : null;
    const role = element.getAttribute("role");
    return {
      index,
      tag: element.tagName.toLowerCase(),
      role,
      haspopup: element.getAttribute("aria-haspopup"),
      label: (aria ?? text ?? title ?? (icon ? `icon ${icon}` : "")).slice(0, 80),
      aria,
      text,
      fullText,
      title,
      named,
      namedParts,
      hoverIntent,
      textEnglish: read?.english ?? null,
      textKnown: read?.known ?? false,
      namedEnglish,
      history: [...(labels?.get(element)?.values() ?? [])].flat(),
      inside: around ? `${around.tagName.toLowerCase()}${around.getAttribute("role") ? ` ${around.getAttribute("role")}` : ""}` : null,
      href: link ? link.getAttribute("href") : null,
      submit: control && (type === "submit" || type === "image") && element.form !== null,
      reset: control && type === "reset",
      toggle: element.hasAttribute("aria-pressed"),
      // A click on it acts by itself: a label passes it to its control, a
      // summary opens its details, a switch, a checkbox, a radio or a tab
      // changes.
      // A native select or option: a click picks its option.
      acts:
        ["label", "summary", "select", "option"].includes(element.tagName.toLowerCase()) ||
        roles.some((value) => ["switch", "checkbox", "radio", "tab", "slider", "spinbutton"].includes(value)) ||
        element.hasAttribute("aria-checked") ||
        element.hasAttribute("aria-selected"),
      item: roles.some((value) => ["menuitem", "menuitemradio", "menuitemcheckbox", "option"].includes(value)),
      editable: element.isContentEditable,
      disabled: element.matches(":disabled") || element.getAttribute("aria-disabled") === "true",
      region: regionOf(element),
      place: placeOf(element),
      signature: context
        ? [element.tagName.toLowerCase(), ...[...element.attributes].map(({ name }) => name).filter((name) => name !== mark && !name.startsWith("data-livecheck")).sort()].join(" ")
        : null,
    };
  };
  // Where a click is to land: `point` (where the pointer is), else the
  // middle of the element's part inside the window, once it is scrolled
  // into the middle of the window.
  const pointOf = (element) => {
    element.scrollIntoView({ block: "center", inline: "center" });
    const box = element.getBoundingClientRect();
    const left = Math.max(box.left, 0);
    const right = Math.min(box.right, innerWidth);
    const top = Math.max(box.top, 0);
    const bottom = Math.min(box.bottom, innerHeight);
    return right > left && bottom > top ? [Math.round((left + right) / 2), Math.round((top + bottom) / 2)] : null;
  };
  const hitOf = (element, at) => {
    const target = at ? document.elementFromPoint(at[0], at[1]) : null;
    if (!target || !element.contains(target)) return "covered";
    const control = target.closest(CONTROLS);
    return control === null || control === element || !element.contains(control) ? "self" : "a control inside";
  };
  if (only !== null) {
    const element = document.querySelector(`[${mark}="${only}"]`);
    if (!element || !shown(element)) return [];
    const at = point ?? pointOf(element);
    return [{ ...describe(element, Number(only)), point: at, hit: hitOf(element, at) }];
  }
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
    list.push(describe(element, index));
  }
  return list;
}

/**
 * Whether the trigger `now` (`listTriggers` with `only`) is still the one
 * `planned` was: the same element, role, popup, labels (its whole text, what
 * `aria-labelledby` names, the English the plugin wrote its text over and
 * whether that is its one text, `textEnglish`, `textKnown`) and the same
 * answers to what keeps a trigger closed, and a click at its centre lands on it (`hit`; for a context
 * menu's element, also on a control inside it: a right click activates
 * nothing). React may have
 * given the element another purpose since it was listed (also on the
 * hover right before the click); then it is not clicked. The caller also
 * runs `skipReason` on `now` again.
 */
export function sameTrigger(planned, now) {
  // A right click activates nothing: on a row it may land on the link or the button inside.
  const lands = now?.hit === "self" || (Boolean(planned.signature) && now?.hit === "a control inside");
  if (!now || !lands) return false;
  const fields = [
    "tag", "role", "haspopup", "aria", "fullText", "title", "named", "href", "submit", "reset", "toggle", "acts",
    "item", "editable", "inside", "hoverIntent", "disabled", "region", "place", "textEnglish", "textKnown",
  ];
  return fields.every((field) => planned[field] === now[field]);
}

/**
 * Whether opening `next` from `current` keeps the document (Chrome only
 * scrolls to a fragment of the same address): their addresses without the
 * fragment are the same, and `next` has one.
 */
export function sameDocument(current, next) {
  try {
    const from = new URL(current);
    const to = new URL(next);
    from.hash = "";
    to.hash = "";
    // `#` alone is a fragment too ("" as `hash`): Chrome keeps the document.
    return next.includes("#") && from.href === to.href;
  } catch {
    return false;
  }
}

/**
 * In the page (an init script, before the page's own code): what the
 * `aria-label` and `title` of each element were before they changed, the
 * latest eight of each attribute, in a WeakMap by element (a Map by
 * attribute). The plugin writes its
 * translation over bb's English, so bb's English of a label is there, a
 * label bb built around a name too, which no dictionary entry reads back.
 */
export function recordLabels() {
  const history = new WeakMap();
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return history;
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type !== "attributes" || !record.oldValue) continue;
      const value = record.oldValue.replace(/\s+/g, " ").trim();
      if (!value) continue;
      const byName = history.get(record.target) ?? new Map();
      // The latest eight of each attribute: bb's English of the label it shows now is among them.
      const list = (byName.get(record.attributeName) ?? []).filter((old) => old !== value);
      list.push(value);
      byName.set(record.attributeName, list.slice(-8));
      history.set(record.target, byName);
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ["aria-label", "title"], attributeOldValue: true });
  return history;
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

/**
 * In the page: marks every popup of `popups` that is shown now with `seen`,
 * and what `trigger` (a selector) names with `aria-controls` where that is
 * shown, so that `findPopup` takes only one that shows after the click. A
 * hidden one stays unmarked: shown later, it is new.
 */
export function markPopups([popups, seen, trigger = null]) {
  // Shown as `findPopup` has it (the two must agree): a menu kept mounted
  // under `inert`, or with no size, is not shown yet, and is new once it is.
  const shown = (element) => {
    if (element.closest('[inert], [data-state="closed"]')) return false;
    if (element.checkVisibility && !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  for (const element of document.querySelectorAll(popups)) if (shown(element)) element.setAttribute(seen, "");
  const controls = trigger ? document.querySelector(trigger)?.getAttribute("aria-controls") : null;
  const named = controls ? document.getElementById(controls) : null;
  if (named && shown(named)) named.setAttribute(seen, "");
}

/**
 * In the page: the popup a click on `trigger` (a selector) opened, marked
 * with `mark`, as its kind (`menu`, `listbox`, `dialog`, `tooltip`; a
 * dialog of menu items or options, the drawer of a menu on a phone, is a
 * `menu` or a `listbox`), or null
 * while there is none. The one the trigger names (`aria-controls`) where
 * that is a popup that was not shown before (`markPopups`), else a new
 * shown one of `popups` (not marked `seen` itself: one inside a dialog
 * shown before is new) that does not hold the trigger. Uses nothing
 * outside its arguments.
 */
export function findPopup([trigger, popups, seen, mark]) {
  // Shown as `markPopups` has it (the two must agree).
  const shown = (element) => {
    if (element.closest('[inert], [data-state="closed"]')) return false;
    if (element.checkVisibility && !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  const button = document.querySelector(trigger);
  let popup = null;
  const controls = button?.getAttribute("aria-controls");
  if (controls) {
    // What it names, if that is a popup and was not shown before the click.
    const named = document.getElementById(controls);
    const popupLike = named && (named.matches(popups) || named.closest(popups) !== null);
    if (popupLike && !named.hasAttribute(seen) && shown(named) && !named.contains(button)) popup = named;
  }
  // New: not marked itself (every popup shown before is, `markPopups`), so
  // a menu that opens inside a dialog or a section shown before is found.
  // A tooltip is no click's popup: its wrapper is left to the hover (TOOLTIPS).
  const popupRoles = '[role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"]';
  const tooltipOnly = (element) =>
    !element.matches('[role="tooltip"]') &&
    element.querySelector('[role="tooltip"]') !== null &&
    !element.matches(popupRoles) &&
    element.querySelector(popupRoles) === null;
  popup ??=
    [...document.querySelectorAll(popups)].find(
      (element) => !element.hasAttribute(seen) && !tooltipOnly(element) && shown(element) && !(button && element.contains(button)),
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
 * its way out (Radix marks it, or the content in its positioned wrapper,
 * `data-state="closed"` while it fades; a dialog whose first child is a
 * closed control is still open).
 */
export function popupOpen(mark) {
  const popup = document.querySelector(`[${mark}]`);
  if (!popup || popup.closest("[inert]")) return false;
  // As `findPopup` and `markPopups` have it shown: a box with a size.
  const box = popup.getBoundingClientRect();
  if (box.width <= 0 || box.height <= 0) return false;
  // Only Radix's wrapper says it by its content; any other popup by itself.
  const wrapper = popup.hasAttribute("data-radix-popper-content-wrapper");
  const closing = wrapper && popup.firstElementChild?.getAttribute("data-state") === "closed";
  return !popup.closest('[data-state="closed"]') && !closing;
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

/**
 * The one action the check takes (#453, a maintainer's decision, on the
 * check's own throwaway bb only): `item`, bb's "Copy link" in a thread's
 * menu, clicked once per layout as a step of its own, outside the pass's
 * rule that it only opens, so that the toast bb shows after it is scored
 * like a popover: `toast`, its title when the copy went well, `failed`
 * when it did not (bb's English). The link goes to the check's stand-in
 * for the clipboard (`clipboardStandIn`), never to a clipboard.
 */
export const TOAST_STEP = Object.freeze({ item: "Copy link", toast: "Thread link copied", failed: "Failed to copy thread link" });

/**
 * In the page: marks with `mark` the item of the step (TOAST_STEP) among
 * the shown `items` (a selector), before it is clicked: the one item whose
 * text is one of `spellings` (bb's English and the language's), and whose
 * English is `english`, as the page recorded it before the plugin wrote
 * over it (`window.__i18nOriginals`, the text as it is where it was not
 * translated). Two items with that text (a dictionary that gives another
 * action the same words), or one whose English is another, and nothing is
 * marked: the step clicks nothing it has not verified. Returns `{
 * matching, verified }`, the counts. Uses nothing outside its arguments
 * and the page script.
 */
export function markStepItem([items, english, spellings, mark]) {
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const originals = window.__i18nOriginals;
  const englishOf = (item) => {
    const parts = [];
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.data.trim()) parts.push(originals?.get(node)?.original ?? node.data);
    }
    return squeeze(parts.join(" "));
  };
  const shown = [...document.querySelectorAll(items)].filter((item) => item.getClientRects().length > 0);
  const matching = shown.filter((item) => spellings.includes(squeeze(item.textContent)));
  const verified = matching.filter((item) => englishOf(item) === english);
  if (matching.length === 1 && verified.length === 1) verified[0].setAttribute(mark, "");
  return { matching: matching.length, verified: verified.length };
}

/** Marks the item of the step that was verified (`markStepItem`), the one the step clicks. */
export const STEP_MARK = "data-livecheck-step";

/** A toast bb shows (sonner's `li`, bb's title and description in it). */
export const TOASTS = "[data-sonner-toast]";

/**
 * In the page: the toast of the step that showed after its click, marked
 * with `mark`, as "copied" or "failed", or null while there is none: one of
 * `toasts` not marked `seen` (`markPopups` before the click), mounted and
 * shown (sonner slides it in from no opacity), whose title (sonner's
 * `[data-title]`, else the toast's text, spaces squeezed) is one of
 * `copied` or of `failed` (the step's titles in English and as the
 * language spells them). Any other toast is not the step's and stays
 * unmarked. Uses nothing outside its arguments.
 */
export function findToast([toasts, seen, mark, copied, failed]) {
  const titleOf = (element) => (element.querySelector("[data-title]") ?? element).textContent.replace(/\s+/g, " ").trim();
  for (const element of document.querySelectorAll(toasts)) {
    if (element.hasAttribute(seen) || element.getAttribute("data-mounted") === "false" || element.getAttribute("data-removed") === "true") continue;
    if (element.checkVisibility && !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const box = element.getBoundingClientRect();
    if (!(box.width > 0 && box.height > 0)) continue;
    const title = titleOf(element);
    const outcome = copied.includes(title) ? "copied" : failed.includes(title) ? "failed" : null;
    if (!outcome) continue;
    element.setAttribute(mark, "");
    return outcome;
  }
  return null;
}

/**
 * In the page: the check's stand-in for the clipboard (#453), for the one
 * click of TOAST_STEP. bb copies a thread's link with
 * `navigator.clipboard.writeText`, else `write`, else
 * `document.execCommand("copy")`: each of them only records what it was
 * given (`window.__livecheckCopied`) and nothing reaches a clipboard, the
 * browser's own neither. The first two resolve, as a copy that went well;
 * `execCommand` says it did not, so a copy that came that far is a failure
 * bb shows. The stand-in stays for as long as the document does: a copy
 * that comes late is recorded too, never a real one, and the next route
 * opens a new document.
 */
export function clipboardStandIn() {
  const copied = [];
  window.__livecheckCopied = copied;
  const clipboard = navigator.clipboard;
  if (clipboard) {
    Object.defineProperty(clipboard, "writeText", { configurable: true, value: async (text) => void copied.push(String(text)) });
    Object.defineProperty(clipboard, "write", { configurable: true, value: async () => void copied.push("(not a text)") });
  }
  const execCommand = Document.prototype.execCommand;
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: (command, ...rest) => {
      if (/^(?:copy|cut)$/i.test(String(command))) {
        copied.push(`(document.execCommand ${command})`);
        return false;
      }
      return execCommand.call(document, command, ...rest);
    },
  });
}

/** In the page: what bb gave the stand-in for the clipboard so far (`clipboardStandIn`), and the page's origin. */
export function copiedTexts() {
  return { copied: [...(window.__livecheckCopied ?? [])], origin: location.origin };
}

/**
 * What the stand-in for the clipboard got for the step (`copiedTexts`) as a
 * problem, or null for exactly one text that is a link of the page's own
 * origin with the thread `threadId` as one of its path's segments.
 */
export function copiedLinkProblem({ copied, origin }, threadId) {
  if (copied.length !== 1) return `${copied.length} text(s) went to the check's stand-in for the clipboard, not one link`;
  let url = null;
  try {
    url = new URL(copied[0]);
  } catch {}
  if (!url || url.origin !== origin) return `what went to the check's stand-in for the clipboard is not a link of the page's origin`;
  const segments = url.pathname.split("/").map((segment) => {
    try {
      return decodeURIComponent(segment);
    } catch {
      return segment;
    }
  });
  if (!segments.includes(threadId)) return `the link that went to the check's stand-in for the clipboard is not the thread's`;
  return null;
}

/** In the page: takes the pass's marks away again (`marks`: attribute names). */
export function clearMarks(marks) {
  for (const mark of marks) for (const element of document.querySelectorAll(`[${mark}]`)) element.removeAttribute(mark);
}

/**
 * In the page: the title tooltips of the shown elements, each text once,
 * as `{ text, translated, english }` (`window.__i18nTranslated`, or the
 * plugin's translation of bb's English there, `window.__i18nTitleOriginals`;
 * `window.__i18nEnglish`): the browser shows a title on a hover as it is,
 * so reading it is the hover. Not those the plugin leaves as written, as it
 * reads a hint: protected for its attributes (`hintProtected`), a name a
 * person gave (`userContentSelector`) or under `translate="no"`. Reads the
 * page as the prototypes have it, as `scanPage` does (#361). Uses nothing
 * outside its arguments and the page script.
 */
export function titleTexts([userContentSelector, translateNo, translateYes, hintProtected]) {
  const off = new RegExp(translateNo, "i");
  const on = new RegExp(translateYes, "i");
  // The DOM as the prototypes have it (src/dom.ts, #361): a form's named
  // fields cover its members (`<input name="parentElement">`).
  const dom = window.__i18nDom;
  const member = (prototype, name) => {
    const own = Object.getOwnPropertyDescriptor(prototype, name);
    return own.get ? (node) => own.get.call(node) : (node, ...args) => own.value.apply(node, args);
  };
  const rectsOf = member(Element.prototype, "getClientRects");
  const visible = member(Element.prototype, "checkVisibility");
  const translationOff = (element) => {
    let current = dom.closest(element, "[translate]");
    while (current) {
      const value = dom.attribute(current, "translate") ?? "";
      if (off.test(value)) return true;
      if (on.test(value)) return false;
      const parent = dom.parent(current);
      current = parent ? dom.closest(parent, "[translate]") : null;
    }
    return false;
  };
  // Put away by bb: inert, hidden from all, a closed drawer; a closed
  // trigger of Radix's (`data-state="closed"` on itself) is shown.
  const shown = (element) =>
    rectsOf(element).length > 0 &&
    !dom.closest(element, '[inert], [aria-hidden="true"], [role="dialog"][data-state="closed"]') &&
    visible(element, { visibilityProperty: true, opacityProperty: true });
  // Each text once, in the page's order: translated where any element
  // that shows it holds the plugin's translation there.
  const seen = new Map();
  for (const element of member(Document.prototype, "querySelectorAll")(document, "[title]")) {
    if (!(element instanceof HTMLElement) || !shown(element)) continue;
    if (dom.closest(element, hintProtected) || dom.closest(element, userContentSelector) || translationOff(element)) continue;
    const title = dom.attribute(element, "title") ?? "";
    const text = title.replace(/\s+/g, " ").trim();
    if (!text) continue;
    // A translation, or what the plugin wrote over bb's English there as its
    // translation, by its own engine for a title of a place (#452).
    const record = window.__i18nTitleOriginals?.get(element);
    const written = Boolean(record) && record.written === title;
    const known = seen.get(text);
    if (known) {
      known.translated ||= written;
      continue;
    }
    seen.set(text, { text, translated: Boolean(window.__i18nTranslated(text)) || written, english: Boolean(window.__i18nEnglish(text)) });
  }
  return [...seen.values()];
}
