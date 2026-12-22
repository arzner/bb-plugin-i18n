/**
 * What tools/livecheck.mjs looks at and how it tells a translated label in the
 * page: the screens it opens, the regexes of the plural templates, and the
 * code it installs in every page (translated or English, clipped or not).
 *
 * The in-page functions below run in Chrome: tools/livecheck.mjs installs
 * them with `pageScript`, which inlines their source. They must therefore not
 * use anything from this module or from Node; the unit tests run the same
 * source.
 */

/** bb's own routes plus catalogs; catalog text comes from the server. */
export const DEFAULT_ROUTES = Object.freeze([
  "/",
  "/settings",
  "/settings/appearance",
  "/settings/keyboard",
  "/settings/files",
  "/settings/machines",
  "/settings/updates",
  "/settings/providers",
  "/settings/experiments",
  "/settings/archived",
  "/settings/usage",
  "/settings/marketplaces",
  "/settings/community",
  "/settings/plugins/i18n",
  "/settings/plugins/memory",
  "/settings/plugins/tasks",
  // Experiments (EXPERIMENTS below): on only in the check's own throwaway bb.
  "/settings/plugins/account-pool",
  "/settings/plugins/bb--harness",
  "/extensions/plugins",
  "/extensions/plugins?view=installed",
  "/extensions/skills",
  "/automations",
]);

/**
 * What tools/livecheck.mjs turns on in its throwaway bb before the screens,
 * so that the settings of bb's experiments are there to check (#328); on a
 * bb given with --base none of it is turned on and no pool token is minted.
 * `experiments`: keys of `bb settings experiment <key> true` (Settings →
 * Experiments); `plugins`: built-in plugins bb ships switched off
 * (`bb plugin enable <id>`).
 */
export const EXPERIMENTS = Object.freeze({
  experiments: Object.freeze(["bbHarness"]),
  plugins: Object.freeze(["account-pool"]),
});

/**
 * What tools/livecheck.mjs does on a route besides scoring it as it loads
 * (#328), in every layout. Labels are bb's English; the check looks for
 * them in the language's words too, as the plugin writes them.
 *
 * - `expand`: collapsed sections opened before the route is scored (a
 *   selector of their triggers), so their labels count with the screen.
 * - `shows`: labels that must be on the screen once it is expanded, so an
 *   empty section is a problem and not a pass; `seeded`: the same for what
 *   the check's own throwaway bb was given in setup (not on a bb given with
 *   --base).
 * - `selects`: single-select menus, each found by its trigger's
 *   `aria-label`. The open menu is scored as a screen of its own,
 *   `<screen>-<name>`, with only what is in the menu. On the check's own
 *   throwaway bb each option is then picked once and the trigger, a fixed
 *   width that cuts its label with an ellipsis, is checked for clipped
 *   labels with every option (`<screen>-<name>-<n>`, not scored); the option
 *   selected before is picked again in the end, and the check reloads the
 *   route to see it is back. On a bb given with --base no option is picked:
 *   there the menu is only opened.
 * - `panels`: an inline panel opened by a button with the label `open`,
 *   scored as a screen of its own (`<screen>-<name>`, only `panel`) and
 *   closed again with its button `close`; nothing is saved.
 *
 * Every other menu, tooltip and toast is the popover pass of #132.
 */
export const ROUTE_STEPS = Object.freeze({
  "/settings/plugins/account-pool": Object.freeze({
    // "Advanced": the quota switch threshold and the machine tokens.
    expand: '[data-bb-plugin="account-pool"] button[aria-expanded="false"]:not([aria-haspopup])',
    shows: Object.freeze(["Quota switch threshold"]),
    // The machine token tools/livecheck.mjs mints in setup: its row.
    seeded: Object.freeze(["Rotate"]),
    selects: Object.freeze([Object.freeze({ label: "Account selection", name: "selection" })]),
  }),
  "/settings/plugins/bb--harness": Object.freeze({
    selects: Object.freeze([Object.freeze({ label: "How the agent calls tools", name: "tools" })]),
    // The API key form of the first provider that takes a key (the button
    // opens the first in the list that has one); a subscription sign-in
    // would start a real sign-in with the provider, so it is not opened.
    panels: Object.freeze([
      Object.freeze({
        open: "Use an API key",
        within: '[data-bb-plugin="bb--harness"]',
        panel: '[data-bb-plugin="bb--harness"] form',
        close: "Cancel",
        name: "key",
      }),
    ]),
  }),
});

/**
 * An open single-select menu: a Radix menu at desktop widths, and in the
 * phone layout the drawer bb opens instead (`data-persistent-drawer-content`;
 * the sidebar drawer bb keeps mounted is no such drawer). Both hold the
 * options as `[role="menuitem"]`.
 */
export const OPEN_MENUS = Object.freeze([
  '[role="menu"][data-state="open"]',
  '[role="dialog"][data-persistent-drawer-content][data-state="open"]',
]);

/** The options of an open menu of `menus` (OPEN_MENUS), as one selector. */
export const menuItems = (menus) => menus.map((menu) => `${menu} [role="menuitem"]`).join(", ");

/** The steps of a route (ROUTE_STEPS), or null when it is only scored. */
export const routeSteps = (route) => ROUTE_STEPS[route] ?? null;

/** A value inside a double-quoted CSS attribute selector. */
export const cssString = (value) => value.replace(/["\\]/g, "\\$&");

/**
 * Every spelling of bb's English `label` in a language, as the plugin may
 * have written it: the dictionary's translation, a context entry's
 * (`context`: [English, translation] pairs), and the English itself (an
 * untranslated label, or a language without the entry). No repeats.
 */
export function spellingsOf(label, dictionary, context = []) {
  const texts = [dictionary[label], ...context.filter(([en]) => en === label).map(([, text]) => text), label];
  return [...new Set(texts.filter(Boolean))];
}

/** A regex for Playwright's `hasText`: the whole text is one of `texts`, give or take spaces around it. */
export function exactText(texts) {
  const escaped = texts.map((text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^\\s*(?:${escaped.join("|")})\\s*$`);
}

/**
 * In the page (also passed to `page.evaluate` as is): the label the trigger
 * (`trigger`, a selector) shows and the title of every option (`items`, a
 * selector or null), each the first text inside it, with its spaces
 * squeezed: an option's title comes before its description. `current` is
 * null without a trigger. Uses nothing outside its arguments.
 */
export function readSelect([trigger, items], root = document) {
  const view = root.defaultView;
  const first = (element) => {
    const walker = root.createTreeWalker(element, view.NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) if (node.data.trim()) return node.data.replace(/\s+/g, " ").trim();
    return "";
  };
  const shown = root.querySelector(trigger);
  return { current: shown ? first(shown) : null, titles: items ? [...root.querySelectorAll(items)].map(first) : [] };
}

/**
 * Layouts every language is checked in. "full": coverage, screenshots, thread
 * screens. "clip": clipped labels only, counted with the desktop layout.
 * "phone": the compact layout of narrow screens and the bb mobile apps, with
 * the same screens plus the drawer and a thread's long-press menu, reported
 * apart as `<code>@<width>`.
 */
export const LAYOUTS = Object.freeze([
  { kind: "full", viewport: { width: 1500, height: 1000 } },
  { kind: "clip", viewport: { width: 1100, height: 800 } },
  {
    kind: "phone",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  },
]);

/** Width of the phone layout: the `@390` of its screens and report rows. */
export const PHONE_WIDTH = LAYOUTS.find((layout) => layout.kind === "phone").viewport.width;

/**
 * The page header of the phone layout: bb fits the breadcrumb ("Automations
 * / Installed") into what the header buttons leave and cuts each part with an
 * ellipsis by design. Page names there are not held to the English length,
 * so the phone layout does not check this header for clipping.
 */
export const PHONE_HEADER_SELECTOR = '[data-testid="app-page-header-content-row"]';

/**
 * What may cover a screen so that scoring it would count the wrong labels.
 * `always`: checked on every screen; otherwise only right after a route is
 * opened, before the check itself opens a menu or the drawer.
 *
 * The first-run guide replaces the whole app until it is finished. Its
 * stepper ("Agent / Projects / Plugins / Devices") marks the current step
 * with `aria-current="step"` (first, so the report names the step); its root
 * is `[data-testid="onboarding"]` in bb 0.51. Neither depends on the language
 * (the plugin translates the nav's aria-label). A dialog open on a route that
 * was just opened is something bb showed on its own (a prompt, a notice) and
 * covers the route as well.
 */
export const OVERLAYS = Object.freeze([
  { name: "the first-run guide", selector: 'nav button[aria-current="step"]', always: true },
  { name: "the first-run guide", selector: '[data-testid="onboarding"]', always: true },
  { name: "a dialog", selector: '[role="dialog"], [role="alertdialog"]', always: false },
]);

/** The overlays to look for on a screen: every one, or only the `always` ones. */
export const overlaysFor = (justOpened) => OVERLAYS.filter(({ always }) => justOpened || always);

/**
 * In the page (also passed to `page.evaluate` as is): the first overlay of
 * `overlays` that is shown in `root`, as "<name>" or "<name> (<label>)", or
 * null when the screen is free. Shown: rendered, visible (not
 * `visibility: hidden`, not fully transparent), inside the window, and not
 * put away (bb keeps the phone's closed sidebar drawer mounted as an inert
 * dialog, `data-state="closed"`, beside the screen). Uses nothing outside its
 * arguments.
 */
export function coveringOverlay(overlays, root = document) {
  const view = root.defaultView;
  const shown = (node) => {
    if (!node.getClientRects().length) return false;
    if (node.closest('[inert], [aria-hidden="true"], [data-state="closed"]')) return false;
    if (node.checkVisibility && !node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    // Without checkVisibility (not Chrome): the computed style of the element itself.
    const style = view.getComputedStyle(node);
    if (style.visibility === "hidden" || style.visibility === "collapse" || style.opacity === "0") return false;
    const box = node.getBoundingClientRect();
    return (
      box.width > 0 && box.height > 0 && box.right > 0 && box.bottom > 0 &&
      box.left < view.innerWidth && box.top < view.innerHeight
    );
  };
  for (const { name, selector } of overlays) {
    const element = [...root.querySelectorAll(selector)].find(shown);
    if (!element) continue;
    const label = (
      element.getAttribute("aria-label") ||
      element.querySelector("h1, h2, h3, [id$='title']")?.textContent ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    return label ? `${name} (${label})` : name;
  }
  return null;
}

/** The routes to check: the ones given on the command line, or every default one. */
export function screenRoutes(positionals) {
  return positionals.length ? positionals : [...DEFAULT_ROUTES];
}

/** The screen name of a route: report entries and screenshot file names. */
export const slug = (route) => route.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "home";

/**
 * A count template, whose forms are the items of a `{list}` (src/patterns.ts
 * `COUNT_ITEM`): an English spelling starts with its only placeholder, a
 * number, and a space ("{n} file").
 */
const COUNT_ITEM = /^\{n\d*\} [^{}]*$/;
/**
 * An item the plugin joins to the next one with 、: it ends in Han or kana
 * (src/patterns.ts `ENDS_IN_CJK`); any other item takes ", ".
 */
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;

/**
 * The regex source of a `{list}` whose items read one of `forms`, each
 * joined to the next as the plugin joins it: with 、 after an item that
 * ends in Han or kana, with ", " after any other (all of bb's English
 * ones). Matches nothing without forms.
 */
function listSource(forms) {
  if (forms.length === 0) return "(?!)";
  const unique = [...new Set(forms)];
  const any = (list) => `(?:${list.map((form) => formSource(form, "(?!)")).join("|")})`;
  const wide = unique.filter((form) => ENDS_IN_CJK.test(form));
  const narrow = unique.filter((form) => !ENDS_IN_CJK.test(form));
  const joined = [...(wide.length > 0 ? [`${any(wide)}、`] : []), ...(narrow.length > 0 ? [`${any(narrow)}, `] : [])];
  return `(?:${joined.join("|")})*${any(unique)}`;
}

/**
 * The regex sources of a `{list}` from the count templates among `patterns`
 * (a language's patterns.json, as src/patterns.ts takes them): `en` reads
 * the English spellings bb joins with ", ", `text` the translated forms,
 * joined as the plugin joins them.
 */
export function listSources(patterns) {
  const english = [];
  const translated = [];
  for (const { en, text } of patterns) {
    const items = (en ?? "").split("|").map((spelling) => spelling.trim()).filter((spelling) => COUNT_ITEM.test(spelling));
    if (items.length === 0) continue;
    english.push(...items);
    translated.push(...text.split("|").map((form) => form.trim()));
  }
  return { en: listSource(english), text: listSource(translated) };
}

/** One form of a template as regex source, unanchored; `list` stands for a `{list}`. */
function formSource(form, list) {
  return form
    .trim()
    .split(/(\{[a-z][a-z0-9]*\})/)
    .map((part) =>
      /^\{n\d*\}$/.test(part)
        ? String.raw`[\d.,]+`
        : // A {name} takes up to the 240 characters of a label (src/patterns.ts).
          /^\{name\d*\}$/.test(part)
          ? String.raw`\S(?:.{0,238}\S)?`
          : // A {label} or {message} is translated, and a translation may run longer.
            /^\{(?:label|message)\d*\}$/.test(part)
            ? String.raw`\S(?:.*\S)?`
            : // A {list} holds counts, each translated by a count template.
              /^\{list\d*\}$/.test(part)
              ? list
              : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    )
    .join("");
}

/**
 * A label translated by a template ("12 Projekte") is not a dictionary value,
 * so every plural form of every template becomes an anchored regex, with the
 * same number, name, label and list slots as src/patterns.ts. A `{list}` is
 * `list`, a regex source: by default the translated counts of the count
 * templates among `patterns` (`listSources`).
 */
export function templateSources(patterns, list = listSources(patterns).text) {
  return patterns.flatMap(({ text }) => text.split("|").map((form) => `^${formSource(form, list)}$`));
}

/**
 * The translated slots of row entries (dict/<lang>/rows.json, see
 * src/rows.ts) as `{ en, text }` pairs in the shape of templates: one per
 * slot, English spelling and plural form, with the slot's placeholders.
 * That is what the plugin writes into one piece of a row, so the check
 * counts such a piece as translated and can put its English back. Fixed and
 * empty slots are left out, and so are slots without a word of their own
 * (Japanese `{name}` after "Listed"): as a template they would match any
 * text and count every label on the page as translated. A `{list}` alone
 * stays: it matches only the language's translated counts.
 */
export function rowSlotEntries(rows) {
  const slotsOf = (value) => {
    const kinds = [...value.matchAll(/__BB_(NODE|FIXED)_[A-Z]__/g)].map((match) => match[1]);
    const texts = value.split(/__BB_(?:NODE|FIXED)_[A-Z]__/).slice(1);
    return kinds.map((kind, index) => ({ kind, text: (texts[index] ?? "").replace(/\s+/g, " ").trim() }));
  };
  const pairs = new Map();
  for (const { en, text } of rows) {
    for (const english of en.split("|")) {
      const source = slotsOf(english);
      for (const form of text.split("|")) {
        slotsOf(form).forEach((slot, index) => {
          if (source[index]?.kind !== "NODE" || slot.kind !== "NODE") return;
          // A slot that is only a value would match any text; one that adds
          // words or quotes around it («{name}», 「{name}」) is a translation,
          // and so is a {list}: its items are the language's counts.
          const own = slot.text.replace(/\{(?:n|name)\d*\}/g, "");
          if (!/\{list\d*\}/.test(own) && !/[\p{L}«»„“”「」『』]/u.test(own)) return;
          pairs.set(JSON.stringify([source[index].text, slot.text]), { en: source[index].text, text: slot.text });
        });
      }
    }
  }
  return [...pairs.values()];
}

/**
 * The labels of the approval card's detail lines whose value the plugin
 * copies as bb wrote it, at any length: `DATA_LINE_LABELS` of
 * src/approval-card.ts (a test keeps the two equal).
 */
export const APPROVAL_DATA_LABELS = ["Item", "Write root", "Action", "Command", "Tool"];

/**
 * The approval card's detail lines (src/approval-card.ts) as `{ en, text }`
 * pairs in the shape of templates: each `<label>: {name}` template of a
 * data line with its value as a `{label}`, which takes any length. The
 * plugin writes the value there as bb wrote it, past the length of a
 * template's `{name}`, so the check counts such a line as translated and
 * can put its English back.
 */
export function approvalLineEntries(patterns) {
  return patterns.flatMap(({ en, text }) => {
    const label = APPROVAL_DATA_LABELS.find((candidate) => en === `${candidate}: {name}`);
    const translation = text.trim();
    if (label === undefined || translation.split("{name}").length !== 2) return [];
    return [{ en: `${label}: {label}`, text: translation.replace("{name}", "{label}") }];
  });
}

/**
 * In the page: whether a text is a translation. `list` holds the dictionary
 * values, `punctuation` the source of TRAILING_PUNCTUATION (src/translate.ts),
 * `sources` the template regexes. Same matching as the plugin: "Settings:" is
 * "Settings" plus a mark, "12 Projekte" comes from a template.
 */
export function translatedMatcher({ list, punctuation, sources }) {
  const set = new Set(list);
  const rule = new RegExp(punctuation);
  // After Chinese text the plugin carries the mark over full-width ("错误：").
  const wide = /^(.*?[^\s。：！？…])([。：！？…])$/;
  const patterns = sources.map((source) => new RegExp(source));
  return (text) => {
    if (set.has(text)) return true;
    const match = rule.exec(text);
    if (match && set.has(match[1])) return true;
    const wideMatch = wide.exec(text);
    if (wideMatch && set.has(wideMatch[1])) return true;
    return patterns.some((pattern) => pattern.test(text));
  };
}

/**
 * [English regex, translated regex] of every template, all plural forms
 * each; a `{list}` reads `lists` (`listSources`), by default from the count
 * templates among `patterns`.
 */
export function templatePairSources(patterns, lists = listSources(patterns)) {
  const anyForm = (sources) => sources.map((source) => `(?:${source})`).join("|");
  return patterns.map(({ en, text }) => [
    anyForm(templateSources([{ text: en }], lists.en)),
    anyForm(templateSources([{ text }], lists.text)),
  ]);
}

/**
 * In the page: whether the plugin turns the English `before` into `after`.
 * `entries` are the dictionary's [English, translation] pairs, context
 * entries included (a key may appear more than once). A dictionary
 * entry; an entry plus its trailing mark, kept or carried over full-width
 * after Chinese; or both sides of one template with the same numbers.
 */
export function translationMatcher({ entries, punctuation, templatePairs }) {
  // One English key may have several translations: the exact entry and its
  // context entries (dict/<lang>/context.json).
  const dictionary = new Map();
  for (const [english, text] of entries) {
    const texts = dictionary.get(english);
    if (texts) texts.push(text);
    else dictionary.set(english, [text]);
  }
  const rule = new RegExp(punctuation);
  const pairs = templatePairs.map(([en, text]) => [new RegExp(en), new RegExp(text)]);
  const wide = { ".": "。", ":": "：", "!": "！", "?": "？", "...": "…", "…": "…" };
  // The same numbers, in any order: a translation may put the folder
  // before the query ("src/v2 内の「TODO42」").
  const numbers = (text) => (text.match(/\d+(?:[.,]\d+)*/g) ?? []).sort().join(" ");
  return (before, after) => {
    if (dictionary.get(before)?.includes(after)) return true;
    const match = rule.exec(before);
    const bases = (match && dictionary.get(match[1])) || [];
    if (bases.some((base) => after === base + match[2] || after === base + wide[match[2]])) return true;
    return (
      numbers(before) === numbers(after) &&
      pairs.some(([en, text]) => en.test(before) && text.test(after))
    );
  };
}

/**
 * In the page: the English text of every node the plugin translates, with
 * what the plugin wrote over it (`{ original, written }` per text node). The
 * clipped-label check puts the English back to measure it. A record holds
 * only while the node still shows that translation; the app writing other
 * text into the node ends it. `isTranslation` is a `translationMatcher`.
 *
 * With `attribute` ("placeholder") the same for that attribute of every
 * element, keyed by the element: the clipped-placeholder check measures
 * the English beside the translation (#336). A node that turns from one
 * translation of its English into another (a context entry that holds in
 * one place and not in the next) keeps its English.
 */
export function recordOriginals(isTranslation, attribute = null) {
  const originals = new WeakMap();
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return originals;
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const type = attribute === null ? "characterData" : "attributes";
  const valueOf = attribute === null ? (node) => node.data : (node) => node.getAttribute(attribute);
  new MutationObserver((records) => {
    for (const record of records) {
      const node = record.target;
      if (record.type !== type || record.oldValue === null) continue;
      const value = valueOf(node);
      const before = squeeze(record.oldValue);
      const after = squeeze(value ?? "");
      if (value !== null && before === after) continue;
      const known = originals.get(node);
      if (value !== null && before && isTranslation(before, after)) {
        originals.set(node, { original: record.oldValue, written: value });
      } else if (value !== null && known && isTranslation(squeeze(known.original), after)) {
        // Another translation of the same English: a context entry of
        // another place ("Clave" next to Save, "Clave de API" elsewhere).
        originals.set(node, { original: known.original, written: value });
      } else if (known?.written !== value) {
        originals.delete(node);
      }
    }
  }).observe(
    document,
    attribute === null
      ? { subtree: true, characterData: true, characterDataOldValue: true }
      : { subtree: true, attributes: true, attributeFilter: [attribute], attributeOldValue: true },
  );
  return originals;
}

/** The fields whose placeholder the clipped-placeholder check measures (#336). */
export const PLACEHOLDER_FIELDS = "input[placeholder], textarea[placeholder]";

/**
 * In the page: the room of the placeholder an input or a textarea shows, as
 * Chrome lays it out, in px: `width`, the placeholder's box (`::placeholder`;
 * less than the content box where Chrome puts a number's spin buttons or a
 * search's clear button), `height`, the field's content box, and
 * `placeholderHeight`, the placeholder's box as it wraps (a textarea), or
 * null. Where Chrome gives no size of `::placeholder` (not Chrome, the
 * unit tests: jsdom), the content box from `offsetWidth`: an input's
 * `clientWidth` leaves its padding out in Chrome, a textarea's does not.
 * Uses nothing outside its arguments.
 */
export function placeholderBox(element) {
  const view = element.ownerDocument.defaultView;
  const own = view.getComputedStyle(element);
  const pseudo = view.getComputedStyle(element, "::placeholder");
  const px = (value) => Number.parseFloat(value) || 0;
  const sized = (value) => (/^[\d.]+px$/.test(value ?? "") ? px(value) : null);
  const inner = (outer, sides) => outer - sides.reduce((sum, side) => sum + px(own[side]), 0);
  return {
    width:
      sized(pseudo?.width) ??
      inner(element.offsetWidth, ["borderLeftWidth", "borderRightWidth", "paddingLeft", "paddingRight"]),
    height: inner(element.offsetHeight, ["borderTopWidth", "borderBottomWidth", "paddingTop", "paddingBottom"]),
    placeholderHeight: element.localName === "textarea" ? sized(pseudo?.height) : null,
  };
}

/**
 * In the page: whether the placeholder an input or a textarea shows is cut
 * in `box` (`placeholderBox` of the field). Null when it fits. With
 * `english`, bb's English placeholder, also null when that is cut as well
 * (bb's own layout): in `englishBox`, the box of the field in bb's English
 * layout with the English placeholder (tools/livecheck.mjs `scan`:
 * translated buttons beside a field take its room), else in `box`.
 * Otherwise what was measured of the translation, rounded: for an input
 * the width of the placeholder's box and the width the placeholder needs
 * on its one line (`width`, `needed`, in px); for a textarea the lines its
 * content box holds and the lines the placeholder takes (`rows`, `lines`),
 * or, where it does not wrap and only a line is too wide, `width` and
 * `needed` of its widest line.
 *
 * An input's text is measured with the placeholder's font (`::placeholder`,
 * else the field's) on a canvas, so nothing in the page changes; one pixel
 * is rounding, as in `isClipped`. A textarea's lines are Chrome's
 * (`placeholderHeight`); without them the canvas wraps the text at spaces
 * and line breaks and breaks a word wider than the box where it no longer
 * fits (`overflow-wrap: break-word`; so is text without spaces, such as
 * Chinese), wrapping as soon as a line is wider than the box. `measure(text,
 * style)` stands in for the canvas (the unit tests: jsdom has none). Uses
 * nothing outside its arguments.
 */
export function clippedPlaceholder(element, box, english = null, englishBox = null, measure = null) {
  const view = element.ownerDocument.defaultView;
  const own = view.getComputedStyle(element);
  const pseudo = view.getComputedStyle(element, "::placeholder");
  const style = pseudo?.fontSize ? pseudo : own;
  const px = (value) => Number.parseFloat(value) || 0;
  let width = measure;
  if (width === null) {
    const context = element.ownerDocument.createElement("canvas").getContext("2d");
    const spacing = (value) => (!value || value === "normal" ? "0px" : value);
    width = (text, font) => {
      context.font = `${font.fontStyle} ${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      context.letterSpacing = spacing(font.letterSpacing);
      context.wordSpacing = spacing(font.wordSpacing);
      return context.measureText(text).width;
    };
  }
  const transform = style.textTransform;
  const shown = (text) =>
    transform === "uppercase" ? text.toUpperCase() : transform === "lowercase" ? text.toLowerCase() : text;
  const text = shown(element.getAttribute("placeholder") ?? "");
  const englishText = english === null ? null : shown(english);
  if (element.localName !== "textarea") {
    const fits = (value, room) => width(value, style) <= room + 1;
    if (fits(text, box.width)) return null;
    if (englishText !== null && !fits(englishText, (englishBox ?? box).width)) return null;
    return { width: Math.round(box.width), needed: Math.ceil(width(text, style)) };
  }
  const lineHeight = px(own.lineHeight) || 1.2 * px(style.fontSize);
  // The lines `value` takes in `room` px, as the canvas wraps them.
  const wrapped = (value, room) => {
    // Chrome lays text out in 1/64 px.
    const fits = (line) => width(line, style) <= room + 1 / 64;
    let lines = 0;
    for (const paragraph of value.split("\n")) {
      lines += 1;
      let line = "";
      for (const word of paragraph.match(/\S+\s*|\s+/g) ?? []) {
        const next = line + word;
        if (fits(next.trimEnd())) {
          line = next;
          continue;
        }
        if (line) lines += 1;
        // On a line of its own, broken where it does not fit; the next word
        // goes on after its last piece.
        let piece = "";
        for (const char of word.trimEnd()) {
          if (piece && !fits(piece + char)) {
            lines += 1;
            piece = char;
          } else {
            piece += char;
          }
        }
        line = piece + word.slice(word.trimEnd().length);
      }
    }
    return lines * lineHeight;
  };
  // A textarea that does not wrap (`wrap="off"`, `white-space: pre`) has a
  // line per line break, as wide as it is.
  const wraps =
    !/^(pre|nowrap)$/.test(own.whiteSpace) && own.textWrapMode !== "nowrap" && element.getAttribute("wrap") !== "off";
  const widest = (value) => Math.max(...value.split("\n").map((line) => width(line, style)));
  const tall = (value, room, chrome) => chrome ?? (wraps ? wrapped(value, room.width) : value.split("\n").length * lineHeight);
  const wide = (value, room) => !wraps && widest(value) > room.width + 1;
  const needed = tall(text, box, box.placeholderHeight);
  const over = needed > box.height + 1;
  if (!over && !wide(text, box)) return null;
  if (englishText !== null) {
    const room = englishBox ?? box;
    if (tall(englishText, room, englishBox?.placeholderHeight ?? null) > room.height + 1 || wide(englishText, room)) {
      return null;
    }
  }
  if (!over) return { width: Math.round(box.width), needed: Math.ceil(widest(text)) };
  const rows = Math.max(1, Math.floor((box.height + 1) / lineHeight));
  return { rows, lines: Math.max(rows + 1, Math.round(needed / lineHeight)) };
}

/**
 * In the page: the box (`boxOf`, `placeholderBox`) of each of `fields` in
 * bb's English layout, as a Map; a field without one is left out. A
 * translated button beside a field takes the room its English placeholder
 * had, so the clipped-placeholder check measures the English there (#336).
 *
 * Each field's block is copied with bb's English in every text the plugin
 * translated (`textOriginal(node)`, else undefined) and in every
 * placeholder of `fields` (a selector) it translated
 * (`placeholderOriginal(field)`). The block holds every translation the
 * field's width depends on: from the field's parent up, a box as wide as
 * its parent (a block-level box in the flow of a block container) depends
 * on nothing beside it; a flex or grid item, a table cell or an inline box
 * depends on what else is in its parent, an absolutely positioned, floated,
 * inline-block or `fit-content` box on what is in itself, and the block
 * grows to the parent or the box where that holds a translation. Never the
 * body or a box Chrome lays out apart (an open modal dialog, a popover):
 * where the block would have to be one, or the block has an element of a
 * custom element definition (copying it would run its code), the field is
 * left out.
 *
 * The copy is laid out in the block's place while the block is hidden by
 * its `style` attribute (which the plugin does not observe; focus and
 * scrolling stay), measured and taken away in one synchronous step. No
 * text or translated attribute of the page changes: the plugin sees a copy
 * come and go, never a write over one of its translations, which it would
 * take for bb's and forget. The copy keeps the page's state out of the
 * page: its radio buttons get names of their own (in the page's groups
 * they would uncheck the page's), its fields the values and selections of
 * the page's, no `autofocus`, and a frame, an embedded object, a video or
 * an audio player in it becomes an empty box of its size (nothing loads).
 * A form's named fields cover its DOM methods (`<input name="remove">`),
 * so the prototypes' are called. Uses nothing outside its arguments.
 */
export function englishLayoutBoxes(list, { textOriginal, placeholderOriginal, boxOf, fields }) {
  const document = list[0]?.ownerDocument;
  const boxes = new Map();
  if (!document) return boxes;
  const view = document.defaultView;
  const method = (prototype, name) => {
    const own = Object.getOwnPropertyDescriptor(prototype, name);
    if (!own) return null;
    return own.get ? (node) => own.get.call(node) : (node, ...args) => own.value.apply(node, args);
  };
  const parentOf = method(view.Node.prototype, "parentElement");
  const childrenOf = method(view.Element.prototype, "children");
  const cloneOf = method(view.Node.prototype, "cloneNode");
  const attributeOf = method(view.Element.prototype, "getAttribute");
  const setAttribute = method(view.Element.prototype, "setAttribute");
  const removeAttribute = method(view.Element.prototype, "removeAttribute");
  const insertAfter = method(view.Element.prototype, "after");
  const remove = method(view.Element.prototype, "remove");
  const matches = method(view.Element.prototype, "matches");
  const styleMap = method(view.Element.prototype, "computedStyleMap");
  const { SHOW_ELEMENT, SHOW_TEXT, FILTER_ACCEPT, FILTER_REJECT } = view.NodeFilter;
  const is = (node, selector) => {
    try {
      return matches(node, selector);
    } catch {
      // A selector this browser does not know (jsdom: `:popover-open`).
      return false;
    }
  };
  const edge = (node) => !node || node === document.body || node === document.documentElement;
  const apart = (node) => is(node, ":modal") || is(node, ":popover-open");
  // What else the width of `node` depends on: "self" (what is in it),
  // "siblings" (what else is in its parent) or nothing (its parent's width).
  const dependsOn = (node, parent) => {
    const style = view.getComputedStyle(node);
    // jsdom leaves some properties empty: the initial values.
    if (["absolute", "fixed"].includes(style.position)) return "self";
    const container = view.getComputedStyle(parent).display;
    if (!["block", "flow-root", "list-item", "inline-block", "table-cell", "table-caption"].includes(container)) {
      return "siblings";
    }
    const floats = (box) => !["none", ""].includes(box.float);
    if (floats(style)) return "self";
    if (/^inline-|^table$/.test(style.display)) return "self";
    if (!["block", "flow-root", "list-item", "flex", "grid"].includes(style.display)) return "siblings";
    const map = styleMap?.(node);
    if (map && ["width", "min-width", "max-width"].some((name) => /content/.test(String(map.get(name))))) return "self";
    // A box with a formatting context of its own keeps clear of floats.
    const own = !["visible", "clip", ""].includes(style.overflowX) || style.display === "flow-root";
    if (own && [...childrenOf(parent)].some((other) => other !== node && floats(view.getComputedStyle(other)))) {
      return "siblings";
    }
    return null;
  };
  // Whether `root` holds a translation outside `skip`.
  const translatedOutside = (root, skip) => {
    const walker = document.createTreeWalker(root, SHOW_ELEMENT | SHOW_TEXT, {
      acceptNode: (node) => (node === skip ? FILTER_REJECT : FILTER_ACCEPT),
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === 3 ? textOriginal(node) !== undefined : is(node, fields) && placeholderOriginal(node) !== undefined) {
        return true;
      }
    }
    return false;
  };
  const blockOf = (field) => {
    let block = parentOf(field);
    if (edge(block)) return null;
    // Holds no translation outside the block.
    let clean = block;
    for (let node = block; ; ) {
      if (apart(node)) return node === block || translatedOutside(node, clean) ? null : block;
      const parent = parentOf(node);
      if (!parent) return null;
      const on = dependsOn(node, parent);
      const region = on === "self" ? node : on === "siblings" ? parent : null;
      if (region && region !== clean) {
        if (translatedOutside(region, clean)) {
          if (edge(region)) return null;
          block = region;
        }
        clean = region;
      }
      if (edge(parent)) return block;
      node = parent;
    }
  };
  const runsCode = (block) => {
    const walker = document.createTreeWalker(block, SHOW_ELEMENT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.localName.includes("-") && view.customElements?.get(node.localName)) return true;
    }
    return false;
  };
  const blocks = new Map();
  for (const field of list) {
    const block = blockOf(field);
    if (block && !runsCode(block)) blocks.set(block, [...(blocks.get(block) ?? []), field]);
  }
  const EMBEDDED = ["iframe", "frame", "object", "embed", "video", "audio"];
  for (const [block, measured] of blocks) {
    const copy = cloneOf(block, true);
    const twins = new Map();
    const embedded = [];
    const nodes = document.createTreeWalker(block, SHOW_ELEMENT | SHOW_TEXT);
    const copies = document.createTreeWalker(copy, SHOW_ELEMENT | SHOW_TEXT);
    for (let node = nodes.nextNode(), twin = copies.nextNode(); node && twin; node = nodes.nextNode(), twin = copies.nextNode()) {
      if (node.nodeType === 3) {
        const original = textOriginal(node);
        if (original !== undefined) twin.data = original;
        continue;
      }
      if (is(node, fields)) {
        const original = placeholderOriginal(node);
        if (original !== undefined) setAttribute(twin, "placeholder", original);
        if (measured.includes(node)) twins.set(node, twin);
      }
      if (node.localName === "input" && ["radio", "checkbox"].includes(node.type)) twin.checked = node.checked;
      else if ((node.localName === "input" && node.type !== "file") || node.localName === "textarea") twin.value = node.value;
      else if (node.localName === "option") twin.selected = node.selected;
      if (node.localName === "input" && node.type === "radio" && attributeOf(node, "name")) {
        setAttribute(twin, "name", `${attributeOf(node, "name")} (i18n live check copy)`);
      }
      removeAttribute(twin, "autofocus");
      if (EMBEDDED.includes(node.localName)) embedded.push([node, twin]);
    }
    for (const [node, twin] of embedded) {
      const style = view.getComputedStyle(node);
      const stand = document.createElement("span");
      const display = style.display === "inline" ? "inline-block" : style.display;
      stand.setAttribute(
        "style",
        `display:${display};box-sizing:border-box;width:${node.offsetWidth}px;height:${node.offsetHeight}px;` +
          `margin:${style.margin};flex:none;vertical-align:${style.verticalAlign}`,
      );
      twin.replaceWith(stand);
    }
    const style = attributeOf(block, "style");
    try {
      setAttribute(block, "style", `${style ? `${style};` : ""}display:none !important`);
      insertAfter(block, copy);
      for (const [field, twin] of twins) boxes.set(field, boxOf(twin));
    } finally {
      try {
        remove(copy);
      } finally {
        if (style === null) removeAttribute(block, "style");
        else setAttribute(block, "style", style);
      }
    }
  }
  return boxes;
}

/**
 * In the page: whether a visible text that is not a translation counts as an
 * English string left. Translations may be one character ("关", "是");
 * English needs two letters. Paths and lowercase tokens (ids, versions) do not
 * count.
 */
export function countsAsEnglish(text) {
  if (text.length < 2) return false;
  if (!/[A-Za-z]{2}/.test(text)) return false;
  if (/[/\\]/.test(text)) return false;
  if (/^[a-z0-9.+-]+$/.test(text)) return false;
  return true;
}

/**
 * In the page: whether a label is clipped, from its element's box and
 * computed style. Wider content clips when the element does not let it show
 * (overflow other than visible) or cuts it with an ellipsis; taller content
 * clips when the element neither shows nor scrolls it. One pixel is rounding.
 */
export function isClipped({ clientWidth, scrollWidth, clientHeight, scrollHeight, overflowX, textOverflow, overflowY }) {
  // A label the user can scroll to the end (overflow-x: auto or scroll) is not cut.
  const clippedX = scrollWidth > clientWidth + 1 && (["hidden", "clip"].includes(overflowX) || textOverflow === "ellipsis");
  const clippedY = scrollHeight > clientHeight + 1 && !["visible", "auto", "scroll"].includes(overflowY);
  return clippedX || clippedY;
}

/**
 * The init script of every checked page: `window.__i18nTranslated`,
 * `window.__i18nEnglish`, `window.__i18nClipped`, `window.__i18nTranslation`,
 * `window.__i18nOriginals`, `window.__i18nPlaceholderOriginals`,
 * `window.__i18nPlaceholderBox`, `window.__i18nEnglishBoxes` and
 * `window.__i18nClippedPlaceholder` from the functions above.
 */
export function pageScript({ list, punctuation, sources, entries = [], templatePairs = [] }) {
  return [
    `window.__i18nTranslated = (${translatedMatcher})(${JSON.stringify({ list, punctuation, sources })});`,
    `window.__i18nEnglish = (${countsAsEnglish});`,
    `window.__i18nClipped = (${isClipped});`,
    `window.__i18nTranslation = (${translationMatcher})(${JSON.stringify({ entries, punctuation, templatePairs })});`,
    `window.__i18nOriginals = (${recordOriginals})(window.__i18nTranslation);`,
    `window.__i18nPlaceholderOriginals = (${recordOriginals})(window.__i18nTranslation, "placeholder");`,
    `window.__i18nPlaceholderBox = (${placeholderBox});`,
    `window.__i18nEnglishBoxes = (${englishLayoutBoxes});`,
    `window.__i18nClippedPlaceholder = (${clippedPlaceholder});`,
  ].join("\n");
}
