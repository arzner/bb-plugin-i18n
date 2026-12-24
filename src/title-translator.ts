/**
 * Translates the window title (`document.title`) through a language's title
 * entries (titles.ts) and puts bb's title back when it stops.
 *
 * bb sets the title from a React effect whenever the title of the screen
 * changes; the write replaces the text of `<title>`, which a
 * MutationObserver sees. Whether an entry applies depends on the screen as
 * well, and the title text can stay the same across a navigation (from the
 * settings page to a thread named "Settings"), so a change of the address is
 * checked too: through the Navigation API where the browser has one,
 * otherwise by looking at the address once a second.
 *
 * What bb wrote last is the original: when bb rewrites the title while a
 * translation is shown, the new title is translated (or left alone) and is
 * what turning off restores. A title bb wrote since our last write is never
 * replaced by an older one.
 *
 * The page's own rules hold for the title too: under `translate="no"` or
 * `data-bb-i18n-skip` it stays as bb wrote it.
 *
 * Nothing here may break bb: every callback swallows its errors, and the
 * title then simply stays as bb wrote it.
 */

import * as dom from "./dom.js";
import type { TitleRules } from "./titles.js";

/** How often the address is compared without the Navigation API, ms. */
export const ADDRESS_POLL_MS = 1000;

const XHTML = "http://www.w3.org/1999/xhtml";

/**
 * The element `document.title` reads: the first HTML `<title>` of the
 * document. Another `<title>` added after it changes nothing.
 */
function activeTitle(document: Document): Element | null {
  for (const element of dom.getElementsByTagName(document, "title")) {
    if (element.namespaceURI === XHTML) return element;
  }
  return null;
}

/** The text of a `<title>` as `document.title` reads it: ASCII spaces stripped and collapsed. */
function readTitle(title: Element): string {
  return (dom.textContent(title) ?? "").replace(/[\t\n\f\r ]+/g, " ").replace(/^ | $/g, "");
}

/** Whether `records` show a write to the text of `title`. */
function textChanged(title: Element, records: readonly MutationRecord[]): boolean {
  return records.some((record) => record.target === title || dom.parentNode(record.target) === title);
}

/** The part of the Navigation API used here (not in every browser). */
interface NavigationEvents {
  addEventListener(type: "currententrychange", listener: () => void): void;
  removeEventListener(type: "currententrychange", listener: () => void): void;
}

export class TitleTranslator {
  private observer: MutationObserver | null = null;
  /** The `<title>` observed: `null` when there is none, `undefined` before the first look. */
  private observed: Element | null | undefined = undefined;
  /** bb's title that the shown translation replaced: the last one bb wrote. */
  private original: string | null = null;
  /** Our translation as `document.title` reads it back, while it is shown. */
  private written: string | null = null;
  /** The address the title was last decided for. */
  private address = "";
  private unlisten: (() => void) | null = null;

  /**
   * `blocked`: whether the page keeps a `<title>` untranslated
   * (`translate="no"` around it, `data-bb-i18n-skip`), by the rules of the
   * page's text (translator.ts).
   */
  constructor(
    private readonly document: Document,
    private readonly rules: TitleRules,
    private readonly blocked: (title: Element) => boolean = () => false,
  ) {}

  /** Translates the current title and starts watching title and address. */
  start(): void {
    if (this.observer !== null) return;
    this.guard(() => {
      this.observer = new MutationObserver((records) => {
        this.guard(() => {
          if (this.rewritten(records)) this.sync(true, records);
        });
      });
      this.observe();
      this.listen();
      this.sync(true);
    });
  }

  /**
   * Stops watching and puts bb's title back, unless bb has written another
   * title since our translation: then bb's stays.
   */
  stop(): void {
    this.guard(() => {
      const pending = this.observer?.takeRecords() ?? [];
      if (this.observed) this.release(this.observed, pending);
    });
    this.guard(() => this.observer?.disconnect());
    this.guard(() => this.unlisten?.());
    this.observer = null;
    this.observed = undefined;
    this.unlisten = null;
    this.original = null;
    this.written = null;
  }

  /** Whether a translation of ours is the title now. */
  isTranslated(): boolean {
    return this.written !== null && dom.title(this.document) === this.written;
  }

  /**
   * Whether `records` show someone (bb) writing the title: the text of the
   * observed `<title>` changed, or another `<title>` took its place. A
   * `<style>` added to `<head>`, or a second `<title>` after the first, is
   * no news for the title.
   */
  private rewritten(records: readonly MutationRecord[]): boolean {
    if (this.observed === undefined) return false;
    if (activeTitle(this.document) !== this.observed) return true;
    return this.observed !== null && textChanged(this.observed, records);
  }

  /**
   * Puts bb's title back into `title` if it still shows our translation and
   * `records` show no write to it since. Also for a `<title>` that is no
   * longer the active one: one put before it for a moment leaves it as bb
   * wrote it when it is active again.
   */
  private release(title: Element, records: readonly MutationRecord[]): void {
    if (this.written === null || this.original === null) return;
    if (textChanged(title, records) || readTitle(title) !== this.written) return;
    dom.setTextContent(title, this.original);
  }

  /**
   * Decides the title again. `foreign`: someone else (bb) wrote the title
   * since our last write, so the title shown is bb's even if it reads like
   * our translation. `delivered`: the records the observer has just handed
   * over.
   */
  private sync(foreign: boolean, delivered: readonly MutationRecord[] = []): void {
    if (this.observer === null) return;
    const records = [...delivered, ...this.observer.takeRecords()];
    if (this.rewritten(records)) foreign = true;
    // Another <title> is the active one now: the one before gets bb's title back.
    if (this.observed && activeTitle(this.document) !== this.observed) this.release(this.observed, records);
    this.observe();
    const location = dom.defaultView(this.document)?.location;
    const pathname = location?.pathname ?? "/";
    const search = location?.search ?? "";
    this.address = `${pathname}${search}`;

    const current = dom.title(this.document);
    const ours = !foreign && this.written !== null && current === this.written;
    const english = ours ? this.original! : current;
    const title = activeTitle(this.document);
    const translation =
      title === null || this.blocked(title) ? null : this.rules.translate(english, { pathname, search });

    if (translation !== null && translation !== english) {
      this.original = english;
      if (current !== translation) this.write(translation);
      this.written = dom.title(this.document);
      return;
    }
    // No translation here: a translation of ours goes back to bb's title.
    if (ours) this.write(english);
    this.original = null;
    this.written = null;
  }

  /** Writes the title; the mutations of our own write are no news. */
  private write(value: string): void {
    dom.setTitle(this.document, value);
    this.observer?.takeRecords();
    this.observe();
  }

  /**
   * Observes `<head>` for a `<title>` added or removed (also while there is
   * none), and the active `<title>` for its text. A new `<title>` replaces
   * the observed one.
   */
  private observe(): void {
    const observer = this.observer;
    if (observer === null) return;
    const title = activeTitle(this.document);
    if (title === this.observed) return;
    observer.disconnect();
    const head = dom.head(this.document);
    if (head !== null) observer.observe(head, { childList: true });
    if (title !== null) observer.observe(title, { childList: true, characterData: true, subtree: true });
    this.observed = title;
  }

  /** Re-decides the title when the address changes, its search included. */
  private listen(): void {
    const view = dom.defaultView(this.document);
    if (view === null) return;
    const onAddress = () =>
      this.guard(() => {
        const location = view.location;
        if (`${location.pathname}${location.search}` !== this.address) this.sync(false);
      });
    const navigation = (view as unknown as { navigation?: NavigationEvents }).navigation;
    if (navigation !== undefined && typeof navigation.addEventListener === "function") {
      navigation.addEventListener("currententrychange", onAddress);
      this.unlisten = () => navigation.removeEventListener("currententrychange", onAddress);
      return;
    }
    const timer = view.setInterval(onAddress, ADDRESS_POLL_MS);
    this.unlisten = () => view.clearInterval(timer);
  }

  /** Runs `action`; an error leaves the title as it is instead of reaching bb. */
  private guard(action: () => void): void {
    try {
      action();
    } catch {
      // The title stays as it is; bb goes on.
    }
  }
}
