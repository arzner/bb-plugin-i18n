// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as dom from "./dom.js";
import { dictionaryFor, REGISTRY, settingsSearchIndexFor } from "./engine.js";
import { isLabelKey, type SettingsSearchIndex } from "./settings-search.js";
import {
  FIELD_LABEL,
  INITIAL_HITS,
  MORE_HITS,
  MORE_LABEL,
  RESULTS_LABEL,
  SETTINGS_SEARCH_ATTRIBUTE,
  SETTINGS_SEARCH_STATUS_ATTRIBUTE,
  SETTINGS_SEARCH_STYLE_ATTRIBUTE,
  SettingsSearch,
} from "./settings-search-ui.js";
import type { DictionaryLocale } from "./dictionaries/index.js";

const NATIVE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;

/**
 * A stand-in for bb's settings sidebar: a field whose value is tracked the
 * way React tracks a controlled input (a plain assignment is not a change),
 * an English index searched on every change, and "No settings found" or a
 * list of results below the field. It records the keys that reach it.
 */
class FakeSidebar {
  readonly field: HTMLInputElement;
  readonly body: HTMLElement;
  readonly keys: string[] = [];
  readonly queries: string[] = [];
  /** English titles bb's own search knows. */
  titles: string[] = ["Notifications", "Theme", "Keyboard"];
  private tracked = "";

  constructor(label = FIELD_LABEL) {
    document.body.innerHTML = `
      <section aria-label="Settings" data-testid="settings-sidebar-body">
        <div data-sidebar-header-slot=""><label><svg data-search-icon=""></svg><input type="text" role="combobox" aria-label="${label}" aria-expanded="false"></label></div>
        <div data-body=""></div>
      </section>`;
    this.field = document.querySelector("input")!;
    this.body = document.querySelector("[data-body]")!;
    const sidebar = this;
    Object.defineProperty(this.field, "value", {
      configurable: true,
      get() {
        return NATIVE.get!.call(this);
      },
      set(value: string) {
        sidebar.tracked = String(value);
        NATIVE.set!.call(this, value);
      },
    });
    // bb listens on its root, below the document: after the plugin's
    // capture listeners.
    document.querySelector("section")!.addEventListener("input", () => {
      const now = NATIVE.get!.call(this.field) as string;
      if (now === this.tracked) return;
      this.tracked = now;
      this.render(now);
    });
    this.field.addEventListener("keydown", (event) => {
      this.keys.push(event.key);
      if (event.key === "Escape") {
        this.field.value = "";
        this.render("");
      }
    });
  }

  /** The user types `text` (the browser sets the value, then fires input). */
  type(text: string): void {
    NATIVE.set!.call(this.field, text);
    this.field.dispatchEvent(new Event("input", { bubbles: true }));
  }

  key(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    this.field.dispatchEvent(event);
    return event;
  }

  render(query: string): void {
    this.queries.push(query);
    const q = query.trim().toLowerCase();
    if (q.length === 0) {
      this.field.removeAttribute("aria-controls");
      this.body.innerHTML = `<div data-nav="">General</div>`;
      return;
    }
    const found = this.titles.filter((title) => title.toLowerCase().includes(q));
    if (found.length === 0) {
      this.field.removeAttribute("aria-controls");
      this.body.innerHTML = `<p role="status">No settings found</p>`;
      return;
    }
    this.field.setAttribute("aria-controls", "native-results");
    this.body.innerHTML = `<div id="native-results" role="listbox">${found
      .map((title) => `<button role="option">${title}</button>`)
      .join("")}</div>`;
  }
}

const list = () => document.querySelector<HTMLElement>(`[${SETTINGS_SEARCH_ATTRIBUTE}]`);
const buttons = () => [...(list()?.querySelectorAll("button") ?? [])];
const rows = () => buttons().filter((button) => button.hasAttribute("data-index"));
const more = () => list()?.querySelector<HTMLButtonElement>("button[data-more]") ?? null;
const style = () => document.querySelector(`style[${SETTINGS_SEARCH_STYLE_ATTRIBUTE}]`);
const status = () => document.querySelector<HTMLElement>(`[${SETTINGS_SEARCH_STATUS_ATTRIBUTE}]`);

/** A label of `locale` its own translation finds first. */
function labelOf(locale: DictionaryLocale, index: SettingsSearchIndex): [string, string] {
  for (const [key, value] of Object.entries(dictionaryFor(locale))) {
    if (!isLabelKey(key) || key.length > 24) continue;
    const [first] = index.search(value);
    if (first?.key === key) return [key, value];
  }
  throw new Error(`no label for ${locale}`);
}

let search: SettingsSearch | null = null;

function start(locale: DictionaryLocale, index: () => SettingsSearchIndex = () => settingsSearchIndexFor(locale)) {
  search = new SettingsSearch({ index, dictionary: dictionaryFor(locale) });
  search.start();
  return search;
}

beforeEach(() => {
  document.head.innerHTML = "";
});

afterEach(() => {
  search?.stop();
  search = null;
  vi.restoreAllMocks();
});

describe.each(REGISTRY)("settings search in the sidebar, %s", (locale) => {
  const index = settingsSearchIndexFor(locale);
  const [key, value] = labelOf(locale, index);
  const query = index.search(value)[0]!.query;

  it("lists the English label below bb's 'No settings found', which it hides", () => {
    const bb = new FakeSidebar();
    start(locale).flush();
    bb.type(value);
    search!.flush();
    const status = document.querySelector('p[role="status"]')!;
    expect(status.nextElementSibling).toBe(list());
    expect(rows()[0]!.textContent).toContain(value);
    expect(rows()[0]!.querySelector("[data-english]")!.textContent).toBe(query);
    // The first row is what Enter in the field picks; every row is a plain
    // button, reachable with Tab.
    expect(rows()[0]!.hasAttribute("data-default")).toBe(true);
    expect(rows().every((row) => row.tabIndex === 0 && row.type === "button")).toBe(true);
    expect(style()?.textContent).toContain(`p[role="status"]:has(+ [${SETTINGS_SEARCH_ATTRIBUTE}]){display:none}`);
    // The translator leaves the list alone.
    expect(list()!.hasAttribute("data-bb-i18n-skip")).toBe(true);
    // bb searched what the user typed, untouched.
    expect(bb.queries).toEqual([value]);
    expect(bb.field.value).toBe(value);
    expect(key.length).toBeGreaterThan(0);
  });

  it("hands the label to bb's own search on Enter, the way React notices", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    const enter = bb.key("Enter");
    expect(enter.defaultPrevented).toBe(true);
    // bb never saw that Enter, so it cannot open a result of the new query.
    expect(bb.keys).toEqual([]);
    expect(bb.field.value).toBe(query);
    expect(bb.queries).toEqual([value, query]);
    search!.flush();
    // The query is English now: bb's own search has it.
    expect(rows().map((row) => row.querySelector("[data-english]")!.textContent)).not.toContain(query);
  });

  it("finds the field by its translated aria-label too", () => {
    const translated = dictionaryFor(locale)[FIELD_LABEL] ?? FIELD_LABEL;
    const bb = new FakeSidebar(translated);
    start(locale);
    bb.type(value);
    search!.flush();
    expect(rows().length).toBeGreaterThan(0);
  });
});

describe("settings search in the sidebar", () => {
  const locale = REGISTRY[0]!;
  const index = settingsSearchIndexFor(locale);
  const [, value] = labelOf(locale, index);

  /** A query that gives several hits, for the arrow keys. */
  function busyQuery(): string {
    for (const [, candidate] of Object.entries(dictionaryFor(locale))) {
      const word = candidate.split(/\s+/)[0]!;
      if (word.length >= 3 && index.search(word).length >= 3) return word;
    }
    throw new Error("no query with several hits");
  }

  it("moves the focus into the list with ArrowDown while bb found nothing", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.field.focus();
    bb.type(busyQuery());
    search!.flush();
    const hits = search!.listed();
    expect(hits.length).toBeGreaterThanOrEqual(3);
    expect(bb.key("ArrowDown").defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(rows()[0]);
    const key = (target: Element, name: string) => {
      const event = new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      return event;
    };
    expect(key(rows()[0]!, "ArrowDown").defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(rows()[1]);
    key(rows()[1]!, "ArrowDown");
    key(rows()[2]!, "ArrowUp");
    expect(document.activeElement).toBe(rows()[1]);
    // Enter on a focused button is a click.
    rows()[1]!.click();
    expect(bb.field.value).toBe(hits[1]!.query);
    expect(document.activeElement).toBe(bb.field);
    // bb never saw a key.
    expect(bb.keys).toEqual([]);
  });

  it("goes back to the field with Escape or ArrowUp on the first row", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.field.focus();
    bb.type(busyQuery());
    search!.flush();
    bb.key("ArrowDown");
    const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    rows()[0]!.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(bb.field);
    // bb's Escape (clearing the field) did not run.
    expect(bb.field.value.length).toBeGreaterThan(0);
    bb.key("ArrowDown");
    rows()[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(bb.field);
  });

  it("lists six labels, and fifty more on each 'Load more' until all are listed", () => {
    const bb = new FakeSidebar();
    start(locale);
    // A query with more hits than two pages.
    const all = (query: string) => index.search(query, Number.POSITIVE_INFINITY);
    const word = Object.values(dictionaryFor(locale))
      .flatMap((candidate) => candidate.split(/\s+/))
      .map((candidate) => Array.from(candidate).slice(0, 2).join(""))
      .find((candidate) => candidate.length === 2 && all(candidate).length > INITIAL_HITS + MORE_HITS);
    expect(word).toBeDefined();
    const hits = all(word!);
    const total = hits.length;
    const moreLabel = dictionaryFor(locale)[MORE_LABEL] ?? MORE_LABEL;
    bb.type(word!);
    search!.flush();
    expect(rows()).toHaveLength(INITIAL_HITS);
    expect(more()!.textContent).toBe(`${moreLabel}+${total - INITIAL_HITS}`);
    more()!.focus();
    more()!.click();
    expect(rows()).toHaveLength(INITIAL_HITS + MORE_HITS);
    // From the keyboard, the focus goes on to the first row it revealed.
    expect(document.activeElement).toBe(rows()[INITIAL_HITS]);
    expect(more()!.textContent).toBe(`${moreLabel}+${total - INITIAL_HITS - MORE_HITS}`);
    while (more() !== null) more()!.click();
    expect(rows()).toHaveLength(total);
    rows()[total - 1]!.click();
    expect(bb.field.value).toBe(hits[total - 1]!.query);
  });

  it("tells screen readers how many labels match while bb found nothing", async () => {
    const bb = new FakeSidebar();
    start(locale);
    // The empty status is in place as soon as the field has the focus, in
    // bb's sidebar (and so in the dialog bb puts it in on narrow screens).
    bb.field.focus();
    expect(status()!.textContent).toBe("");
    expect(status()!.closest('[data-testid="settings-sidebar-body"]')).not.toBeNull();
    expect(status()!.getAttribute("role")).toBe("status");
    expect(status()!.getAttribute("aria-live")).toBe("polite");
    expect(status()!.hasAttribute("data-bb-i18n-skip")).toBe(true);
    bb.type(value);
    search!.flush();
    const count = index.search(value, Number.POSITIVE_INFINITY).length;
    const label = dictionaryFor(locale)[RESULTS_LABEL] ?? RESULTS_LABEL;
    // Even a status put in place on focus waits a moment once its first
    // count is ready, so screen readers know it before it speaks.
    expect(status()!.textContent).toBe("");
    await vi.waitFor(() => expect(status()!.textContent).toBe(`${label}: ${count}`));
    // Later counts are spoken at once.
    bb.type(`${value}${value}`);
    search!.flush();
    const twice = index.search(`${value}${value}`, Number.POSITIVE_INFINITY).length;
    if (twice > 0) expect(status()!.textContent).toBe(`${label}: ${twice}`);
    // bb found something: its own list speaks, the status says nothing.
    bb.titles = [value];
    bb.type(`${value} `);
    search!.flush();
    expect(document.getElementById("native-results")).not.toBeNull();
    expect(list()).not.toBeNull();
    expect(status()!.textContent).toBe("");
    bb.type("");
    search!.flush();
    expect(status()!.textContent).toBe("");
    // bb renders its sidebar anew: a new status, which speaks a moment later.
    const again = new FakeSidebar();
    again.type(value);
    search!.flush();
    expect(status()!.textContent).toBe("");
    await vi.waitFor(() => expect(status()!.textContent).toBe(`${label}: ${count}`));
    search!.stop();
    expect(status()).toBeNull();
  });

  it("adds the rows of 'Load more' below the ones listed, which stay as they are", () => {
    const bb = new FakeSidebar();
    start(locale);
    const word = Object.values(dictionaryFor(locale))
      .flatMap((candidate) => candidate.split(/\s+/))
      .map((candidate) => Array.from(candidate).slice(0, 2).join(""))
      .find((candidate) => candidate.length === 2 && index.search(candidate, Number.POSITIVE_INFINITY).length > INITIAL_HITS + MORE_HITS);
    bb.type(word!);
    search!.flush();
    more()!.focus();
    more()!.click();
    const focused = rows()[INITIAL_HITS]!;
    expect(document.activeElement).toBe(focused);
    const before = rows();
    // A click with the mouse keeps the focus where it is.
    more()!.click();
    expect(rows()).toHaveLength(INITIAL_HITS + 2 * MORE_HITS);
    expect(rows().slice(0, before.length).every((row, at) => row === before[at])).toBe(true);
    expect(document.activeElement).toBe(focused);
  });

  it("keeps the focus on its row when bb renders its results above the list", async () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.field.focus();
    bb.type(busyQuery());
    search!.flush();
    bb.key("ArrowDown");
    rows()[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(rows()[1]);
    const before = rows();
    const focusing = vi.spyOn(HTMLElement.prototype, "focus");
    // bb finishes loading and swaps "No settings found" for its own list,
    // the way React does: its status goes, its list is appended after the
    // plugin's. The plugin's list moves below it.
    document.querySelector('p[role="status"]')!.remove();
    bb.body.insertAdjacentHTML("beforeend", `<div id="native-results" role="listbox"><button role="option">x</button></div>`);
    bb.field.setAttribute("aria-controls", "native-results");
    expect(document.activeElement).toBe(rows()[1]);
    await Promise.resolve();
    search!.flush();
    expect(document.getElementById("native-results")!.nextElementSibling).toBe(list());
    expect(document.activeElement).toBe(rows()[1]);
    // The rows stay (only Enter's mark goes), and the focus comes back
    // without scrolling the sidebar to it.
    expect(rows().every((row, at) => row === before[at])).toBe(true);
    expect(rows()[0]!.hasAttribute("data-default")).toBe(false);
    expect(focusing).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("never answers a key with the list of an older query", () => {
    const bb = new FakeSidebar();
    start(locale);
    const hits = search!;
    bb.type(busyQuery());
    hits.flush();
    const older = hits.listed()[0]!.query;
    const newer = index.search(value)[0]!.query;
    expect(older).not.toBe(newer);
    // A new query, and Enter before the next frame.
    bb.type(value);
    bb.key("Enter");
    expect(bb.field.value).toBe(newer);
  });

  it("takes no key in an empty field, whatever it listed before", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    expect(list()).not.toBeNull();
    // bb clears the field (Escape, the clear button) and the user presses
    // Enter before any frame.
    bb.field.value = "";
    bb.render("");
    expect(bb.key("Enter").defaultPrevented).toBe(false);
    expect(bb.key("ArrowDown").defaultPrevented).toBe(false);
    expect(bb.field.value).toBe("");
    expect(list()).toBeNull();
  });

  it("hands a label over on a click, keeping the focus in the field", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(busyQuery());
    search!.flush();
    const hits = search!.listed();
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    rows()[2]!.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    rows()[2]!.querySelector("[data-english]")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(bb.field.value).toBe(hits[2]!.query);
    expect(document.activeElement).toBe(bb.field);
  });

  it("passes over a click dispatched on a label's text, and keeps working", () => {
    const bb = new FakeSidebar();
    start(locale);
    const query = busyQuery();
    bb.type(query);
    search!.flush();
    const hits = search!.listed();
    const label = rows()[2]!.querySelector("[data-english]")!;
    label.firstChild!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(bb.field.value).toBe(query);
    label.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(bb.field.value).toBe(hits[2]!.query);
  });

  it("cancels a pending frame without touching timers of the same number", () => {
    const bb = new FakeSidebar();
    const cleared = vi.spyOn(window, "clearTimeout");
    // The window the document's prototype gives, where the search reads it
    // (src/dom.ts, #433): vitest's jsdom environment gives `document` an own
    // `defaultView`, the test's global object. In a browser both are the window.
    const cancelled = vi.spyOn(dom.defaultView(document)!, "cancelAnimationFrame");
    start(locale);
    bb.type(value);
    search!.stop();
    expect(cancelled).toHaveBeenCalled();
    expect(cleared).not.toHaveBeenCalled();
  });

  it("leaves the keys to bb when it found something, and lists below its results", () => {
    const bb = new FakeSidebar();
    bb.titles = [value];
    start(locale);
    bb.type(value);
    search!.flush();
    const native = document.getElementById("native-results")!;
    expect(native.nextElementSibling).toBe(list());
    expect(bb.key("ArrowDown").defaultPrevented).toBe(false);
    expect(bb.key("Enter").defaultPrevented).toBe(false);
    expect(bb.keys).toEqual(["ArrowDown", "Enter"]);
    expect(bb.field.value).toBe(value);
    // Enter would not pick the first row: no row is marked for it.
    expect(rows().some((row) => row.hasAttribute("data-default"))).toBe(false);
    // The rows are still reachable with Tab.
    expect(rows().every((row) => row.tabIndex === 0)).toBe(true);
  });

  it("never takes an Enter that confirms an input method's composition", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    expect(bb.key("Enter", { isComposing: true }).defaultPrevented).toBe(false);
    expect(bb.key("Enter", { keyCode: 229 } as KeyboardEventInit).defaultPrevented).toBe(false);
    expect(bb.keys).toEqual(["Enter", "Enter"]);
    expect(bb.field.value).toBe(value);
  });

  it("goes away when bb clears the field without an input event (Escape)", async () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    expect(list()).not.toBeNull();
    bb.key("Escape");
    expect(bb.keys).toEqual(["Escape"]);
    await Promise.resolve();
    search!.flush();
    expect(list()).toBeNull();
  });

  it("follows bb when it renders its results again", async () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    // bb renders its results anew (it finished loading plugin settings),
    // and the list is gone with the old ones.
    bb.render(value);
    expect(list()).toBeNull();
    await Promise.resolve();
    search!.flush();
    expect(document.querySelector('p[role="status"]')!.nextElementSibling).toBe(list());
  });

  it("offers nothing for an English query and builds the index once, on the first query", () => {
    const bb = new FakeSidebar();
    const build = vi.fn(() => settingsSearchIndexFor(locale));
    start(locale, build);
    search!.flush();
    expect(build).not.toHaveBeenCalled();
    bb.type("Notifications");
    search!.flush();
    expect(list()).toBeNull();
    bb.type(value);
    search!.flush();
    bb.type(`${value} `);
    search!.flush();
    expect(build).toHaveBeenCalledTimes(1);
  });

  it("builds the index when the field gets focus, in an idle moment", async () => {
    const bb = new FakeSidebar();
    const build = vi.fn(() => settingsSearchIndexFor(locale));
    start(locale, build);
    document.body.focus();
    expect(build).not.toHaveBeenCalled();
    bb.field.focus();
    expect(build).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(build).toHaveBeenCalledTimes(1));
    bb.field.blur();
    bb.field.focus();
    bb.type(value);
    search!.flush();
    expect(rows().length).toBeGreaterThan(0);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(build).toHaveBeenCalledTimes(1);
  });

  it("speaks the first count a moment after it is ready, however slow the index", async () => {
    const bb = new FakeSidebar();
    bb.field.focus();
    bb.type(value);
    // The status is put in place at start; the index takes longer than the
    // status's moment to build, on the first update.
    const build = vi.fn(() => {
      const until = Date.now() + 150;
      while (Date.now() < until) {
        // A slow machine.
      }
      return settingsSearchIndexFor(locale);
    });
    start(locale, build);
    expect(status()!.textContent).toBe("");
    search!.flush();
    expect(build).toHaveBeenCalledTimes(1);
    expect(rows().length).toBeGreaterThan(0);
    expect(status()!.textContent).toBe("");
    await vi.waitFor(() => expect(status()!.textContent).not.toBe(""));
  });

  it("builds the index at start when the field already has the focus", async () => {
    const bb = new FakeSidebar();
    bb.field.focus();
    const build = vi.fn(() => settingsSearchIndexFor(locale));
    start(locale, build);
    await vi.waitFor(() => expect(build).toHaveBeenCalledTimes(1));
  });

  it("ignores a search field outside bb's settings sidebar, even with the same name", () => {
    const bb = new FakeSidebar();
    // A user's own entries may call the threads search what bb's settings
    // search is called.
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div data-testid="threads-search"><input id="threads" type="text" role="combobox" aria-label="${FIELD_LABEL}"><p role="status">No threads</p></div>`,
    );
    const build = vi.fn(() => settingsSearchIndexFor(locale));
    start(locale, build);
    const threads = document.getElementById("threads") as HTMLInputElement;
    threads.focus();
    threads.value = value;
    threads.dispatchEvent(new Event("input", { bubbles: true }));
    search!.flush();
    expect(list()).toBeNull();
    expect(threads.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }))).toBe(true);
    expect(threads.value).toBe(value);
    // bb's settings field still works.
    bb.type(value);
    search!.flush();
    expect(rows().length).toBeGreaterThan(0);
  });

  it("draws the focus ring as an outline, which forced colors keep", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    expect(style()!.textContent).toMatch(/button:focus-visible\{outline:2px solid/);
    expect(style()!.textContent).not.toContain("box-shadow");
  });

  it("ignores other inputs", () => {
    new FakeSidebar();
    document.body.insertAdjacentHTML("beforeend", `<input id="other" type="text">`);
    start(locale);
    const other = document.getElementById("other") as HTMLInputElement;
    other.value = value;
    other.dispatchEvent(new Event("input", { bubbles: true }));
    search!.flush();
    expect(list()).toBeNull();
  });

  it("keeps out of bb's search for good after an error, and bb's search works on", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const bb = new FakeSidebar();
    start(locale, () => {
      throw new Error("broken index");
    });
    bb.type(value);
    search!.flush();
    expect(search!.isBroken()).toBe(true);
    expect(list()).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(document.querySelector('p[role="status"]')).not.toBeNull();
    bb.type("theme");
    search!.flush();
    expect(document.getElementById("native-results")).not.toBeNull();
    expect(bb.key("Enter").defaultPrevented).toBe(false);
  });

  it("removes its list and stylesheet on stop and listens no more", () => {
    const bb = new FakeSidebar();
    start(locale);
    bb.type(value);
    search!.flush();
    expect(list()).not.toBeNull();
    search!.stop();
    expect(list()).toBeNull();
    expect(style()).toBeNull();
    bb.type(`${value} `);
    search!.flush();
    expect(list()).toBeNull();
  });
});
