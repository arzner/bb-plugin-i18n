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
 * Nothing here may break bb: every callback swallows its errors, and the
 * title then simply stays as bb wrote it.
 */

import type { TitleRules } from "./titles.js";

/** How often the address is compared without the Navigation API, ms. */
export const ADDRESS_POLL_MS = 1000;

const isTitle = (node: Node | null | undefined): boolean => node?.nodeName === "TITLE";

/** Whether a mutation wrote the title: its text, or a `<title>` added or removed. */
function writesTitle(record: MutationRecord): boolean {
  if (isTitle(record.target) || isTitle(record.target.parentNode)) return true;
  for (const node of record.addedNodes) if (isTitle(node)) return true;
  for (const node of record.removedNodes) if (isTitle(node)) return true;
  return false;
}

/** The part of the Navigation API used here (not in every browser). */
interface NavigationEvents {
  addEventListener(type: "currententrychange", listener: () => void): void;
  removeEventListener(type: "currententrychange", listener: () => void): void;
}

export class TitleTranslator {
  private observer: MutationObserver | null = null;
  /** The `<title>` element observed, to follow a replaced one. */
  private observed: Element | null = null;
  /** bb's title that the shown translation replaced: the last one bb wrote. */
  private original: string | null = null;
  /** Our translation as `document.title` reads it back, while it is shown. */
  private written: string | null = null;
  /** The address the title was last decided for. */
  private address = "";
  private unlisten: (() => void) | null = null;

  constructor(
    private readonly document: Document,
    private readonly rules: TitleRules,
  ) {}

  /** Translates the current title and starts watching title and address. */
  start(): void {
    if (this.observer !== null) return;
    this.guard(() => {
      // A `<style>` or `<script>` added to `<head>` is no news for the title.
      this.observer = new MutationObserver((records) => {
        if (records.some(writesTitle)) this.guard(() => this.sync(true));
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
      if (
        this.written !== null &&
        this.original !== null &&
        !pending.some(writesTitle) &&
        this.document.title === this.written
      ) {
        this.document.title = this.original;
      }
    });
    this.guard(() => this.observer?.disconnect());
    this.guard(() => this.unlisten?.());
    this.observer = null;
    this.observed = null;
    this.unlisten = null;
    this.original = null;
    this.written = null;
  }

  /** Whether a translation of ours is the title now. */
  isTranslated(): boolean {
    return this.written !== null && this.document.title === this.written;
  }

  /**
   * Decides the title again. `foreign`: someone else (bb) wrote the title
   * since our last write, so the title shown is bb's even if it reads like
   * our translation.
   */
  private sync(foreign: boolean): void {
    if (this.observer === null) return;
    if (this.observer.takeRecords().some(writesTitle)) foreign = true;
    this.observe();
    const location = this.document.defaultView?.location;
    const pathname = location?.pathname ?? "/";
    this.address = `${pathname}${location?.search ?? ""}`;

    const current = this.document.title;
    const ours = !foreign && this.written !== null && current === this.written;
    const english = ours ? this.original! : current;
    const translation = this.rules.translate(english, { pathname });

    if (translation !== null && translation !== english) {
      this.original = english;
      if (current !== translation) this.write(translation);
      this.written = this.document.title;
      return;
    }
    // No translation here: a translation of ours goes back to bb's title.
    if (ours) this.write(english);
    this.original = null;
    this.written = null;
  }

  /** Writes the title; the mutations of our own write are no news. */
  private write(value: string): void {
    this.document.title = value;
    this.observer?.takeRecords();
    this.observe();
  }

  /**
   * Observes `<head>` for a `<title>` added or removed, and the `<title>`
   * itself for its text. A new `<title>` replaces the observed one.
   */
  private observe(): void {
    const observer = this.observer;
    if (observer === null) return;
    const head = this.document.head;
    const title = head?.querySelector("title") ?? null;
    if (title === this.observed) return;
    observer.disconnect();
    if (head !== null) observer.observe(head, { childList: true });
    if (title !== null) observer.observe(title, { childList: true, characterData: true, subtree: true });
    this.observed = title;
  }

  /** Re-decides the title when the address changes. */
  private listen(): void {
    const view = this.document.defaultView;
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
