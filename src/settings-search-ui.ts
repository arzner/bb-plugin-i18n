/**
 * The settings sidebar's search in the interface language: the DOM side of
 * settings-search.ts.
 *
 * bb's settings search is a controlled React input; it filters bb's own
 * English index on every keystroke and renders the matches (or "No settings
 * found") below the field. bb has no API to add to that index, so the plugin
 * augments the results instead of intercepting the input:
 *
 * - The field keeps what the user types, and bb searches it exactly as
 *   before. English and mixed queries in a translated interface behave as
 *   without the plugin.
 * - Below bb's results the plugin lists the English labels whose
 *   translations match the query, each as the user sees it in the interface,
 *   with its English words under it: plain buttons, reachable with Tab like
 *   any button. Six at first; "Load more" (bb's own words, from the
 *   dictionary) lists fifty more at a time, until all are listed. While bb
 *   found nothing, a hidden status in the sidebar tells screen readers how
 *   many there are.
 * - Choosing one puts its English words into bb's field the way typing
 *   does: the native value setter and an `input` event, so React takes it
 *   as the user's input. bb then searches them with its own index and lists
 *   its own results, translated in place, with its own keyboard handling and
 *   navigation.
 * - While bb found nothing, its key handler has nothing to do, so the plugin
 *   takes two keys in the field: Enter chooses the first label, ArrowDown
 *   moves the focus into the list (ArrowUp/ArrowDown move on, Escape goes
 *   back to the field). When bb found something, every key in the field is
 *   bb's.
 * - While the list is shown and bb found nothing, bb's "No settings found"
 *   is hidden by a stylesheet rule; nothing of bb's is changed.
 * - The reverse index is built once: in the first idle moment after the
 *   field gets focus, or at the first query if that comes sooner.
 * - Only the field inside bb's settings sidebar counts, whatever other
 *   search field a user's own translation gives the same name.
 *
 * Owning the input instead (swapping the query React sees for English while
 * showing the user's text) would mean fighting React over the value on every
 * render, the clear button, Escape, the focus shortcut and CJK input methods,
 * whose composition must never be disturbed; a mistake there breaks bb's
 * search. Here every handler runs inside try/catch, and on an error the
 * plugin removes its list and stays out of the search for the rest of the
 * session: bb's search keeps working as if the plugin were not there.
 */

import * as dom from "./dom.js";
import type { SettingsSearchHit, SettingsSearchIndex } from "./settings-search.js";
import { PLUGIN_UI_ATTRIBUTE } from "./translate.js";

/** Marks the plugin's list (and keeps the translator out of it). */
export const SETTINGS_SEARCH_ATTRIBUTE = "data-bb-i18n-settings-search";
export const SETTINGS_SEARCH_STYLE_ATTRIBUTE = "data-bb-i18n-settings-search-style";
/** Marks the hidden status that tells screen readers how many labels match. */
export const SETTINGS_SEARCH_STATUS_ATTRIBUTE = "data-bb-i18n-settings-search-status";
/** bb's aria-label of the settings search field (SettingsSidebar). */
export const FIELD_LABEL = "Search settings";
/** bb's settings sidebar, the only place the field is looked for. */
export const SIDEBAR_SELECTOR = '[data-testid="settings-sidebar-body"]';
/** bb's aria-label of its result list; the plugin's list uses it too. */
export const RESULTS_LABEL = "Settings search results";
/** bb's words for the button that lists more. */
export const MORE_LABEL = "Load more";

/** How many labels are listed at first. */
export const INITIAL_HITS = 6;
/** How many more each "Load more" lists. */
export const MORE_HITS = 50;
/**
 * How long the first count of a new status waits once it is ready, so
 * screen readers know the region before it speaks (ms).
 */
const STATUS_DELAY = 100;

const CSS = `/* bb-plugin-i18n: settings search in the interface language */
p[role="status"]:has(+ [${SETTINGS_SEARCH_ATTRIBUTE}]){display:none}
[${SETTINGS_SEARCH_ATTRIBUTE}]{margin-top:.25rem;display:flex;flex-direction:column;gap:.125rem}
[${SETTINGS_SEARCH_ATTRIBUTE}] button{display:flex;align-items:flex-start;gap:.5rem;width:100%;min-width:0;padding:.375rem .5rem;border:0;border-radius:calc(var(--radius, .5rem) - 2px);background:transparent;color:inherit;font:inherit;font-size:.875rem;text-align:left;cursor:pointer;outline:none}
[${SETTINGS_SEARCH_ATTRIBUTE}] button[data-default],[${SETTINGS_SEARCH_ATTRIBUTE}] button:hover,[${SETTINGS_SEARCH_ATTRIBUTE}] button:focus-visible{background:var(--sidebar-accent, rgba(127,127,127,.15));color:var(--sidebar-foreground, inherit)}
[${SETTINGS_SEARCH_ATTRIBUTE}] button:focus-visible{outline:2px solid var(--sidebar-ring, Highlight);outline-offset:-2px}
[${SETTINGS_SEARCH_STATUS_ATTRIBUTE}]{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
[${SETTINGS_SEARCH_ATTRIBUTE}] [data-icon]{display:flex;height:1.25rem;flex-shrink:0;align-items:center;opacity:.7}
[${SETTINGS_SEARCH_ATTRIBUTE}] [data-icon] svg{width:1rem;height:1rem}
[${SETTINGS_SEARCH_ATTRIBUTE}] [data-text]{min-width:0;flex:1 1 auto}
[${SETTINGS_SEARCH_ATTRIBUTE}] [data-text] span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.25rem}
[${SETTINGS_SEARCH_ATTRIBUTE}] [data-english],[${SETTINGS_SEARCH_ATTRIBUTE}] [data-count]{font-size:.75rem;line-height:1rem;color:var(--subtle-foreground, GrayText)}
[${SETTINGS_SEARCH_ATTRIBUTE}] [data-more]{align-items:center;color:var(--subtle-foreground, GrayText)}
`;

export interface SettingsSearchOptions {
  /** Builds the reverse index; asked once, on focus or at the first query. */
  index: () => SettingsSearchIndex;
  /**
   * The dictionary the translator uses: bb's field label may already be
   * translated, and the plugin's list speaks with bb's own words.
   */
  dictionary: Readonly<Record<string, string>>;
  /** The document to work in; `document` by default. */
  doc?: Document;
}

function own(dictionary: Readonly<Record<string, string>>, key: string): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(dictionary, key)) return undefined;
  const value = dictionary[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

type Frame = { readonly kind: "frame" | "timeout"; readonly id: number };

export class SettingsSearch {
  private readonly buildIndex: () => SettingsSearchIndex;
  private readonly fieldLabels: ReadonlySet<string>;
  private readonly listLabel: string;
  private readonly moreLabel: string;
  private readonly doc: Document;

  private started = false;
  private broken = false;
  private index: SettingsSearchIndex | null = null;
  private field: HTMLInputElement | null = null;
  private query = "";
  private hits: readonly SettingsSearchHit[] = [];
  /** How many hits the list shows now. */
  private limit = INITIAL_HITS;
  private list: HTMLElement | null = null;
  /** What the list shows now: whose hits, how many, and whether bb found nothing. */
  private rendered: { readonly hits: readonly SettingsSearchHit[]; readonly count: number; readonly alone: boolean } | null =
    null;
  private style: HTMLStyleElement | null = null;
  private status: HTMLElement | null = null;
  /** Text for a status just created, applied once screen readers know it. */
  private pendingText = "";
  /** Whether the status has spoken since it was put in place. */
  private statusSpoke = false;
  private statusTimer: ReturnType<typeof setTimeout> | null = null;
  private observer: MutationObserver | null = null;
  private observed: Element | null = null;
  private frame: Frame | null = null;
  /** The index build waiting for an idle moment after the field got focus. */
  private idle: Frame | null = null;

  constructor(options: SettingsSearchOptions) {
    this.buildIndex = options.index;
    this.doc = options.doc ?? document;
    const labels = new Set([FIELD_LABEL]);
    const translated = own(options.dictionary, FIELD_LABEL);
    if (translated !== undefined) labels.add(translated);
    this.fieldLabels = labels;
    this.listLabel = own(options.dictionary, RESULTS_LABEL) ?? RESULTS_LABEL;
    this.moreLabel = own(options.dictionary, MORE_LABEL) ?? MORE_LABEL;
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    dom.addEventListener(this.doc, "input", this.onInput, true);
    dom.addEventListener(this.doc, "keydown", this.onKeyDown, true);
    dom.addEventListener(this.doc, "focusin", this.onFocusIn, true);
    // A field that already holds a query (a language switch while searching)
    // or already has the focus (the user's entries changed).
    this.schedule();
    this.guard(() => this.prepare(dom.activeElement(this.doc)));
  }

  /** Removes the list, the stylesheet and every listener. */
  stop(): void {
    if (!this.started) return;
    this.started = false;
    dom.removeEventListener(this.doc, "input", this.onInput, true);
    dom.removeEventListener(this.doc, "keydown", this.onKeyDown, true);
    dom.removeEventListener(this.doc, "focusin", this.onFocusIn, true);
    this.cancel();
    this.cancelIdle();
    this.hide();
    this.style?.remove();
    this.style = null;
    this.removeStatus();
  }

  /** Whether an error switched the plugin's part of the search off. */
  isBroken(): boolean {
    return this.broken;
  }

  /** Brings the list up to date now instead of on the next frame (tests). */
  flush(): void {
    this.guard(() => this.update());
  }

  /** The English labels listed now. */
  listed(): readonly SettingsSearchHit[] {
    return this.list !== null && dom.isConnected(this.list) ? this.visibleHits() : [];
  }

  private readonly onInput = (event: Event): void => {
    this.guard(() => {
      if (this.isField(event.target)) this.schedule();
    });
  };

  /**
   * The field got focus: someone is about to search. The index is built in
   * the next idle moment, so the first letter does not wait for it; a query
   * typed before that builds it at once.
   */
  private readonly onFocusIn = (event: FocusEvent): void => {
    this.guard(() => this.prepare(event.target));
  };

  /** The field has the focus: put the empty status in place and prebuild the index. */
  private prepare(target: EventTarget | null): void {
    if (!this.isField(target)) return;
    this.ensureStatus(target);
    if (this.index !== null || this.idle !== null) return;
    const view = dom.defaultView(this.doc);
    const run = () => {
      this.idle = null;
      this.guard(() => {
        this.index ??= this.timedBuild();
      });
    };
    this.idle =
      view !== null && typeof view.requestIdleCallback === "function"
        ? { kind: "frame", id: view.requestIdleCallback(run, { timeout: 1000 }) }
        : { kind: "timeout", id: setTimeout(run, 50) as unknown as number };
  }

  private cancelIdle(): void {
    const idle = this.idle;
    if (idle === null) return;
    this.idle = null;
    if (idle.kind === "frame") dom.defaultView(this.doc)?.cancelIdleCallback(idle.id);
    else clearTimeout(idle.id);
  }

  /** Keys in bb's field. Everything else in the list is `onListKeyDown`. */
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.guard(() => {
      if (!this.isField(event.target)) return;
      // An input method is composing: Enter and the arrows are its own.
      if (event.isComposing || event.keyCode === 229) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "Enter" && event.key !== "ArrowDown") return;
      // The list may lag a frame behind the field: catch up before taking
      // a key, so it never answers for an older query.
      this.update();
      const list = this.list;
      if (list === null || !dom.isConnected(list) || this.hits.length === 0) return;
      // bb found something: its own list owns the keys.
      if (this.nativeResults(event.target) !== null) return;
      // bb's handler has nothing to do now; it must not see the Enter that
      // hands over a label either, or it might open a result of the new
      // query at once.
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Enter") this.choose(this.hits[0]!);
      else this.buttons()[0]?.focus();
    });
  };

  private readonly onListKeyDown = (event: KeyboardEvent): void => {
    this.guard(() => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const buttons = this.buttons();
      const at = buttons.indexOf(event.target as HTMLButtonElement);
      if (at === -1) return;
      let next: HTMLElement | null | undefined;
      if (event.key === "ArrowDown") next = buttons[at + 1];
      else if (event.key === "ArrowUp") next = at === 0 ? this.field : buttons[at - 1];
      else if (event.key === "Escape") next = this.field;
      else return;
      event.preventDefault();
      event.stopPropagation();
      dom.maybe.focus(next);
    });
  };

  private readonly onListClick = (event: MouseEvent): void => {
    this.guard(() => {
      // A click dispatched on a text, no element, is no hit's (as before
      // #436). The target of a click that reached the list is a node.
      const target = event.target as Node | null;
      if (target === null || !dom.isElement(target)) return;
      const button = dom.closest(target, "button");
      if (button === null || !dom.maybe.contains(this.list, button)) return;
      if (button.hasAttribute("data-more")) {
        const first = this.limit;
        this.limit += MORE_HITS;
        const keyboard = dom.activeElement(this.doc) === button;
        this.update();
        if (keyboard) this.buttons()[first]?.focus();
        return;
      }
      const hit = this.visibleHits()[Number(button.getAttribute("data-index"))];
      if (hit !== undefined) this.choose(hit);
    });
  };

  private guard(run: () => void): void {
    if (this.broken || !this.started) return;
    try {
      run();
    } catch (error) {
      this.broken = true;
      try {
        this.cancel();
        this.cancelIdle();
        this.hide();
        this.removeStatus();
      } catch {
        // Nothing more to undo.
      }
      console.warn("[bb-plugin-i18n] settings search in the interface language is off:", error);
    }
  }

  private schedule(): void {
    if (this.frame !== null) return;
    const view = dom.defaultView(this.doc);
    const run = () => {
      this.frame = null;
      this.guard(() => this.update());
    };
    this.frame =
      view !== null && typeof view.requestAnimationFrame === "function"
        ? { kind: "frame", id: view.requestAnimationFrame(run) }
        : { kind: "timeout", id: setTimeout(run, 16) as unknown as number };
  }

  /** Cancels the pending update the way it was scheduled. */
  private cancel(): void {
    const frame = this.frame;
    if (frame === null) return;
    this.frame = null;
    if (frame.kind === "frame") dom.defaultView(this.doc)?.cancelAnimationFrame(frame.id);
    else clearTimeout(frame.id);
  }

  private isField(target: EventTarget | null): target is HTMLInputElement {
    const view = dom.defaultView(this.doc);
    return (
      view !== null &&
      target instanceof view.HTMLInputElement &&
      target.getAttribute("role") === "combobox" &&
      this.fieldLabels.has(target.getAttribute("aria-label") ?? "") &&
      target.closest(SIDEBAR_SELECTOR) !== null
    );
  }

  private findField(): HTMLInputElement | null {
    if (this.field !== null && this.field.isConnected && this.isField(this.field)) return this.field;
    for (const input of dom.documentQuerySelectorAll(this.doc, `${SIDEBAR_SELECTOR} input[role="combobox"]`)) {
      if (this.isField(input)) return input;
    }
    return null;
  }

  /** bb's list of results for `field`, when it found something. */
  private nativeResults(field: HTMLInputElement): Element | null {
    const id = field.getAttribute("aria-controls");
    if (id === null || id.length === 0) return null;
    const list = dom.getElementById(this.doc, id);
    return list !== null && list !== this.list ? list : null;
  }

  /** Where bb shows its results: the list, or "No settings found". */
  private resultsAnchor(field: HTMLInputElement): Element | null {
    const list = this.nativeResults(field);
    if (list !== null) return list;
    return dom.maybe.querySelector(field.closest(SIDEBAR_SELECTOR), 'p[role="status"]') ?? null;
  }

  private visibleHits(): readonly SettingsSearchHit[] {
    return this.hits.slice(0, this.limit);
  }

  private buttons(): HTMLButtonElement[] {
    return this.list === null ? [] : [...dom.querySelectorAll(this.list, "button")];
  }

  private update(): void {
    this.cancel();
    const field = this.findField();
    const query = field?.value.trim() ?? "";
    if (field === null || query.length === 0) {
      this.field = field;
      this.query = "";
      this.hits = [];
      this.hide();
      return;
    }
    this.observe(field);
    if (field !== this.field || query !== this.query) {
      this.field = field;
      this.query = query;
      this.limit = INITIAL_HITS;
      this.index ??= this.timedBuild();
      // All of them: "Load more" lists them page by page.
      this.hits = this.index.search(query, Number.POSITIVE_INFINITY);
    }
    const anchor = this.hits.length === 0 ? null : this.resultsAnchor(field);
    if (anchor === null) {
      // Nothing to offer, or bb is still loading its results.
      this.removeList();
      return;
    }
    this.render(anchor, this.nativeResults(field) === null);
  }

  private timedBuild(): SettingsSearchIndex {
    const started = now();
    const index = this.buildIndex();
    try {
      // Readable in the browser's performance timeline.
      performance.measure("bb-i18n settings search index", { start: started, end: now() });
    } catch {
      // No User Timing: nothing to record.
    }
    return index;
  }

  /** `alone`: bb found nothing, so Enter in the field picks the first row. */
  private render(anchor: Element, alone: boolean): void {
    this.installStyle();
    let list = this.list;
    if (list === null) {
      list = dom.createElement(this.doc, "div");
      dom.setAttribute(list, SETTINGS_SEARCH_ATTRIBUTE, "");
      dom.setAttribute(list, "data-bb-i18n-skip", "");
      dom.setAttribute(list, PLUGIN_UI_ATTRIBUTE, "");
      dom.setAttribute(list, "role", "group");
      dom.setAttribute(list, "aria-label", this.listLabel);
      // A click keeps the focus in bb's field, like bb's own rows do.
      dom.addEventListener(list, "mousedown", (event) => event.preventDefault());
      dom.addEventListener(list, "click", this.onListClick);
      dom.addEventListener(list, "keydown", this.onListKeyDown);
      this.list = list;
    }
    const visible = this.visibleHits();
    const more = this.hits.length - visible.length;
    // Rebuilding the rows or moving the list drops the focus of a row:
    // remember it, and give it back once the list is in place.
    const focused = dom.activeElement(this.doc);
    const focusAt = focused !== null && dom.contains(list, focused) ? this.buttons().indexOf(focused as HTMLButtonElement) : -1;
    const rendered = this.rendered;
    if (rendered !== null && rendered.hits === this.hits && rendered.count <= visible.length) {
      // The same hits: the rows listed so far stay as they are, with the
      // focus and the scroll position. "Load more" puts the new ones before
      // its button; bb finding something now (or nothing again) only moves
      // the mark of the row Enter picks.
      if (rendered.count < visible.length) {
        const button = dom.querySelector<HTMLElement>(list, ":scope > [data-more]");
        const rows = visible.slice(rendered.count).map((hit, at) => this.row(hit, rendered.count + at, false));
        if (button === null) dom.append(list, ...rows);
        else dom.before(button, ...rows);
        if (more > 0) this.setMore(button ?? dom.appendChild(list, this.moreButton(more)), more);
        else dom.maybe.remove(button);
      }
      if (rendered.alone !== alone) dom.maybe.toggleAttribute(dom.querySelector(list, '[data-index="0"]'), "data-default", alone);
    } else {
      const rows = visible.map((hit, index) => this.row(hit, index, alone && index === 0));
      if (more > 0) rows.push(this.moreButton(more));
      dom.replaceChildren(list, ...rows);
    }
    this.rendered = { hits: this.hits, count: visible.length, alone };
    if (dom.nextElementSibling(anchor) !== list) dom.after(anchor, list);
    if (focusAt !== -1 && !dom.contains(list, dom.activeElement(this.doc))) {
      // Back where it was, without scrolling the sidebar to it.
      const buttons = this.buttons();
      buttons[Math.min(focusAt, buttons.length - 1)]?.focus({ preventScroll: true });
    }
    // Only while bb found nothing: then the plugin's labels are all the
    // results there are. Otherwise bb's own list speaks for itself.
    this.announce(alone ? `${this.listLabel}: ${this.hits.length}` : "");
  }

  /**
   * The hidden status that tells screen readers how many labels match while
   * bb's field stays collapsed and its "No settings found" is hidden. It
   * lives in bb's settings sidebar (so it goes with it, and stays inside the
   * dialog bb puts the sidebar in on narrow screens) and is put in place,
   * empty, as soon as the field gets focus: a live region must be known
   * before its text changes.
   */
  private ensureStatus(field: HTMLInputElement): HTMLElement | null {
    const sidebar = field.closest(SIDEBAR_SELECTOR);
    if (sidebar === null) return null;
    const status = this.status;
    if (status !== null && dom.isConnected(status) && dom.contains(sidebar, status)) return status;
    this.removeStatus();
    this.installStyle();
    const created = dom.createElement(this.doc, "div");
    created.setAttribute(SETTINGS_SEARCH_STATUS_ATTRIBUTE, "");
    created.setAttribute("data-bb-i18n-skip", "");
    created.setAttribute(PLUGIN_UI_ATTRIBUTE, "");
    created.setAttribute("role", "status");
    created.setAttribute("aria-live", "polite");
    created.setAttribute("aria-atomic", "true");
    dom.append(sidebar, created);
    this.status = created;
    this.statusSpoke = false;
    return created;
  }

  private announce(text: string): void {
    const field = this.field;
    if (text.length === 0) {
      this.pendingText = "";
      if (this.status !== null && dom.textContent(this.status) !== "") dom.setTextContent(this.status, "");
      return;
    }
    if (field === null) return;
    const status = this.ensureStatus(field);
    if (status === null) return;
    if (this.statusSpoke && this.statusTimer === null) {
      if (dom.textContent(status) !== text) dom.setTextContent(status, text);
      return;
    }
    // Its first count waits a moment after it is ready, outside the task
    // that may have built the index: only then is the empty region surely
    // known to screen readers, however long ago it was put in place.
    this.pendingText = text;
    this.statusTimer ??= setTimeout(() => {
      this.statusTimer = null;
      this.guard(() => {
        const current = this.status;
        if (current === null || this.pendingText.length === 0) return;
        if (dom.textContent(current) !== this.pendingText) dom.setTextContent(current, this.pendingText);
        this.statusSpoke = true;
      });
    }, STATUS_DELAY);
  }

  private removeStatus(): void {
    if (this.statusTimer !== null) clearTimeout(this.statusTimer);
    this.statusTimer = null;
    this.pendingText = "";
    dom.maybe.remove(this.status);
    this.status = null;
  }

  private row(hit: SettingsSearchHit, index: number, isDefault: boolean): HTMLElement {
    const button = dom.createElement(this.doc, "button");
    button.type = "button";
    button.setAttribute("data-index", String(index));
    if (isDefault) button.setAttribute("data-default", "");
    const icon = this.searchIcon();
    if (icon !== null) {
      const holder = dom.createElement(this.doc, "span");
      holder.setAttribute("data-icon", "");
      holder.setAttribute("aria-hidden", "true");
      holder.append(icon);
      button.append(holder);
    }
    const text = dom.createElement(this.doc, "span");
    text.setAttribute("data-text", "");
    const value = dom.createElement(this.doc, "span");
    value.textContent = hit.value;
    const english = dom.createElement(this.doc, "span");
    english.setAttribute("data-english", "");
    english.setAttribute("lang", "en");
    english.textContent = hit.query;
    text.append(value, english);
    button.append(text);
    return button;
  }

  private moreButton(count: number): HTMLElement {
    const button = dom.createElement(this.doc, "button");
    button.type = "button";
    button.setAttribute("data-more", "");
    const label = dom.createElement(this.doc, "span");
    label.textContent = this.moreLabel;
    const number = dom.createElement(this.doc, "span");
    number.setAttribute("data-count", "");
    button.append(label, number);
    this.setMore(button, count);
    return button;
  }

  private setMore(button: HTMLElement, count: number): void {
    const number = dom.querySelector(button, "[data-count]");
    if (number !== null) dom.setTextContent(number, `+${count}`);
  }

  /** bb's magnifier from the field's label, so the rows read as searches. */
  private searchIcon(): Node | null {
    const svg = dom.maybe.querySelector(this.field?.parentElement, "svg");
    return svg === null || svg === undefined ? null : svg.cloneNode(true);
  }

  /**
   * Hands an English label (its words, `SettingsSearchHit.query`) to bb's
   * search: the value goes in through the native setter (React's own tracker
   * would swallow a plain assignment) and an `input` event tells React, as if
   * the user had typed it. Setter and event are the field's window's, which
   * need not be the realm this module loaded in (#468).
   */
  private choose(hit: SettingsSearchHit): void {
    const field = this.findField();
    if (field === null) return;
    const view = dom.defaultView(this.doc);
    if (view === null) return;
    const setter = Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, "value")?.set;
    if (setter === undefined) return;
    setter.call(field, hit.query);
    field.dispatchEvent(new view.Event("input", { bubbles: true }));
    field.focus();
    field.setSelectionRange(hit.query.length, hit.query.length);
  }

  private installStyle(): void {
    if (this.style !== null && this.style.isConnected) return;
    const style = dom.createElement(this.doc, "style");
    style.setAttribute(SETTINGS_SEARCH_STYLE_ATTRIBUTE, "");
    style.textContent = CSS;
    dom.append(dom.head(this.doc) ?? dom.documentElement(this.doc), style);
    this.style = style;
  }

  /**
   * Watches bb's sidebar while a query is typed: bb re-renders its results
   * (and may drop or move the list) as it searches, loads plugin settings,
   * or clears the field on Escape without an `input` event.
   */
  private observe(field: HTMLInputElement): void {
    const scope = field.closest(SIDEBAR_SELECTOR) ?? field.parentElement ?? dom.body(this.doc);
    if (this.observer !== null && this.observed === scope) return;
    this.observer?.disconnect();
    const view = dom.defaultView(this.doc);
    if (view === null || typeof view.MutationObserver !== "function") return;
    this.observer = new view.MutationObserver(() => this.schedule());
    this.observer.observe(scope, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-controls"] });
    this.observed = scope;
  }

  private removeList(): void {
    dom.maybe.remove(this.list);
    this.rendered = null;
    this.announce("");
  }

  private hide(): void {
    this.removeList();
    this.list = null;
    this.observer?.disconnect();
    this.observer = null;
    this.observed = null;
  }
}

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}
