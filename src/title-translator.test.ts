// @vitest-environment jsdom
/**
 * The window title on a DOM, for every language of the registry: translated
 * where an entry names the screen, bb's title back on turning off, the last
 * title bb wrote kept as the original, a change of screen without a new title,
 * a replaced <title>, and errors that never reach bb. The cases use each
 * language's own title entries (dict/<lang>/titles.json), and entries made up
 * in that language for what the shipped ones do not show.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TITLES } from "./dictionaries/index.js";
import * as dom from "./dom.js";
import { REGISTRY, titlesFor } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import { ADDRESS_POLL_MS, TitleTranslator } from "./title-translator.js";
import { compileTitles, TITLE_PATTERN_OPTIONS, type TitleEntry, type TitleRules } from "./titles.js";
import { Translator } from "./translator.js";

/** An address on the screen an entry names, with the search its query asks for. */
const screenOf = ({ path, query }: Pick<TitleEntry, "path" | "query">) => {
  const pathname = path.replace(/\/\*$/, "").replace(/:[A-Za-z0-9]+/g, (param) => `${param.slice(1)}-1`) || "/";
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query ?? {})) if (value !== null) search.set(name, value);
  return search.size > 0 ? `${pathname}?${search}` : pathname;
};

const go = (pathname: string) => window.history.pushState(null, "", pathname);

/**
 * The window the document's prototype gives, where the translator reads it
 * (src/dom.ts, #433): vitest's jsdom environment gives `document` an own
 * `defaultView` that gives the test's global object instead. In a browser
 * both are the window.
 */
const view = dom.defaultView(document) as unknown as { navigation?: EventTarget };

/** Lets the MutationObserver deliver what bb wrote. */
const delivered = async () => {
  for (let i = 0; i < 3; i += 1) await Promise.resolve();
};

/** bb writes the title the way its React effect does. */
const bbWrites = (title: string) => {
  document.title = title;
};

let translator: TitleTranslator | null = null;

beforeEach(() => {
  document.head.innerHTML = "<title>bb</title>";
  go("/");
});

afterEach(() => {
  translator?.stop();
  translator = null;
  document.documentElement.removeAttribute("translate");
  vi.useRealTimers();
  delete view.navigation;
});

describe.each(REGISTRY)("the window title in %s", (locale) => {
  const entries = TITLES[locale];
  const exact = entries.find((entry) => !entry.en.includes("{"));
  const made = (text: string) => `${locale} ${text}`;
  /** Entries made up in this language, compiled with its plural rules. */
  const madeUp = (): TitleRules =>
    compileTitles(
      [
        { en: "Settings", text: made("Settings"), path: "/settings/*" },
        { en: "{name} · Plugins", text: made("{name} · Plugins"), path: "/plugins/:pluginId" },
        { en: "Installed · Plugins", text: made("Installed · Plugins"), path: "/plugins", query: { shelf: null } },
      ],
      (entry) => compilePatterns(locale, [entry], TITLE_PATTERN_OPTIONS),
    )!;
  const start = (rules: TitleRules) => {
    translator = new TitleTranslator(document, rules);
    translator.start();
    return translator;
  };

  it("is translated by the shipped entries on their screen, and bb's comes back", () => {
    const rules = titlesFor(locale);
    if (exact === undefined || rules === null) {
      expect(entries.every((entry) => entry.en.includes("{"))).toBe(true);
      return;
    }
    go(screenOf(exact));
    bbWrites(exact.en);
    const shown = start(rules);
    expect(document.title).toBe(exact.text);
    expect(shown.isTranslated()).toBe(true);
    shown.stop();
    expect(document.title).toBe(exact.en);
  });

  it("stays as bb wrote it on a thread's screen, even when it reads like a shipped title", () => {
    const rules = titlesFor(locale);
    if (exact === undefined || rules === null) return;
    for (const thread of ["/threads/thr_1", "/projects/prj_1/threads/thr_1"]) {
      go(thread);
      bbWrites(exact.en);
      const shown = start(rules);
      expect(document.title, thread).toBe(exact.en);
      shown.stop();
      expect(document.title, thread).toBe(exact.en);
    }
  });

  it("translates what bb writes later, a name as bb wrote it", async () => {
    go("/plugins/interface-language");
    start(madeUp());
    expect(document.title).toBe("bb");
    bbWrites("Interface Language · Plugins");
    await delivered();
    expect(document.title).toBe(made("Interface Language · Plugins"));
  });

  it("puts back the last title bb wrote, not the first", async () => {
    go("/plugins/a");
    bbWrites("A · Plugins");
    const shown = start(madeUp());
    expect(document.title).toBe(made("A · Plugins"));
    go("/plugins/b");
    bbWrites("B · Plugins");
    await delivered();
    expect(document.title).toBe(made("B · Plugins"));
    shown.stop();
    expect(document.title).toBe("B · Plugins");
  });

  it("leaves a title bb wrote over the translation, also when nothing is delivered yet", async () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    expect(document.title).toBe(made("Settings"));
    go("/threads/thr_1");
    bbWrites("Release notes");
    shown.stop();
    expect(document.title).toBe("Release notes");
  });

  it("takes a title bb wrote that reads like the translation as bb's own", async () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    // A thread named like the translation: bb's title now, not ours.
    go("/threads/thr_1");
    bbWrites(made("Settings"));
    await delivered();
    expect(document.title).toBe(made("Settings"));
    expect(shown.isTranslated()).toBe(false);
    shown.stop();
    expect(document.title).toBe(made("Settings"));
  });

  it("keeps bb's title that reads like the translation when turned off before it is delivered", () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    go("/threads/thr_1");
    bbWrites(made("Settings"));
    shown.stop();
    expect(document.title).toBe(made("Settings"));
  });

  it("gives the title back when the screen changes and bb keeps the text (Navigation API)", async () => {
    const navigation = new EventTarget();
    view.navigation = navigation;
    go("/settings");
    bbWrites("Settings");
    start(madeUp());
    expect(document.title).toBe(made("Settings"));
    // A thread named "Settings": bb's title text stays, only the screen changes.
    go("/threads/thr_1");
    navigation.dispatchEvent(new Event("currententrychange"));
    expect(document.title).toBe("Settings");
    go("/settings/appearance");
    navigation.dispatchEvent(new Event("currententrychange"));
    expect(document.title).toBe(made("Settings"));
  });

  it("decides by the search as well: a catalog collection named like a view keeps bb's title", () => {
    const navigation = new EventTarget();
    view.navigation = navigation;
    go("/plugins?view=installed");
    bbWrites("Installed · Plugins");
    const shown = start(madeUp());
    expect(document.title).toBe(made("Installed · Plugins"));
    // The same text for a collection named "Installed": only the search changes.
    go("/plugins?shelf=collection:installed");
    navigation.dispatchEvent(new Event("currententrychange"));
    expect(document.title).toBe("Installed · Plugins");
    expect(shown.isTranslated()).toBe(false);
    go("/plugins?view=installed");
    navigation.dispatchEvent(new Event("currententrychange"));
    expect(document.title).toBe(made("Installed · Plugins"));
  });

  it("gives the title back when the screen changes, by looking at the address without the Navigation API", () => {
    vi.useFakeTimers();
    go("/settings");
    bbWrites("Settings");
    start(madeUp());
    expect(document.title).toBe(made("Settings"));
    go("/threads/thr_1");
    vi.advanceTimersByTime(ADDRESS_POLL_MS);
    expect(document.title).toBe("Settings");
    go("/settings");
    vi.advanceTimersByTime(ADDRESS_POLL_MS);
    expect(document.title).toBe(made("Settings"));
  });

  it("takes a <style> added to <head> as no news for the title", async () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    document.head.append(document.createElement("style"));
    await delivered();
    expect(document.title).toBe(made("Settings"));
    shown.stop();
    expect(document.title).toBe("Settings");
  });

  it("follows a <title> that bb replaces", async () => {
    go("/settings");
    start(madeUp());
    document.head.querySelector("title")!.remove();
    const title = document.createElement("title");
    title.textContent = "Settings";
    document.head.append(title);
    await delivered();
    expect(document.title).toBe(made("Settings"));
    title.textContent = "bb";
    await delivered();
    expect(document.title).toBe("bb");
  });

  it("waits for a <title> when there is none yet", async () => {
    document.head.innerHTML = "";
    go("/settings");
    const shown = start(madeUp());
    expect(document.title).toBe("");
    bbWrites("Settings");
    await delivered();
    expect(document.title).toBe(made("Settings"));
    shown.stop();
    expect(document.title).toBe("Settings");
  });

  it("keeps to the first <title>: a second one is no news and does not lose bb's title", async () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    const second = document.createElement("title");
    second.textContent = "Something else";
    document.head.append(second);
    await delivered();
    expect(document.title).toBe(made("Settings"));
    expect(shown.isTranslated()).toBe(true);
    second.textContent = "Changed";
    await delivered();
    expect(shown.isTranslated()).toBe(true);
    shown.stop();
    expect(document.title).toBe("Settings");
  });

  it("gives bb's title back to a <title> that a <title> put before it covered for a while", async () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    const first = document.head.querySelector("title")!;
    const other = document.createElement("title");
    other.textContent = "Other";
    document.head.prepend(other);
    await delivered();
    expect(document.title).toBe("Other");
    expect(first.textContent).toBe("Settings");
    other.remove();
    await delivered();
    expect(document.title).toBe(made("Settings"));
    shown.stop();
    expect(document.title).toBe("Settings");
  });

  it("gives bb's title back to a covered <title> when turned off before the cover is delivered", () => {
    go("/settings");
    bbWrites("Settings");
    const shown = start(madeUp());
    const first = document.head.querySelector("title")!;
    const other = document.createElement("title");
    other.textContent = "Other";
    document.head.prepend(other);
    shown.stop();
    expect(document.title).toBe("Other");
    other.remove();
    expect(first.textContent).toBe("Settings");
    expect(document.title).toBe("Settings");
  });

  it("follows the second <title> once the first is gone", async () => {
    go("/settings");
    bbWrites("Settings");
    start(madeUp());
    const second = document.createElement("title");
    second.textContent = "x · Plugins";
    document.head.append(second);
    go("/plugins/x");
    document.head.querySelector("title")!.remove();
    await delivered();
    expect(document.title).toBe(made("x · Plugins"));
  });

  it("is a long name as bb wrote it, as long as an automation's", async () => {
    const long = "Weekly report ".repeat(15).trim();
    go("/plugins/x");
    bbWrites(`${long} · Plugins`);
    start(madeUp());
    expect(document.title).toBe(made(`${long} · Plugins`));
  });

  it("never lets an error reach bb; the title stays as bb wrote it", async () => {
    go("/settings");
    bbWrites("Settings");
    const broken: TitleRules = {
      size: 1,
      translate: () => {
        throw new Error("broken entry");
      },
    };
    const shown = new TitleTranslator(document, broken);
    expect(() => shown.start()).not.toThrow();
    expect(document.title).toBe("Settings");
    bbWrites("Settings again");
    await delivered();
    expect(document.title).toBe("Settings again");
    expect(() => shown.stop()).not.toThrow();
    expect(document.title).toBe("Settings again");
  });

  it("is part of the translator: on with it, back to bb's title when it stops", () => {
    go("/settings");
    bbWrites("Settings");
    const page = new Translator({ dictionary: {}, titles: madeUp(), root: document.body, editorPlaceholders: [] });
    page.start();
    expect(document.title).toBe(made("Settings"));
    page.stop();
    expect(document.title).toBe("Settings");
    const without = new Translator({ dictionary: {}, root: document.body, editorPlaceholders: [] });
    without.start();
    expect(document.title).toBe("Settings");
    without.stop();
  });

  it.each([
    ["translate=\"no\" on the page", () => document.documentElement.setAttribute("translate", "no")],
    ["translate=\"no\" on <title>", () => document.head.querySelector("title")!.setAttribute("translate", "no")],
    ["data-bb-i18n-skip on <title>", () => document.head.querySelector("title")!.setAttribute("data-bb-i18n-skip", "")],
  ])("stays as bb wrote it under %s, as the page's text does", async (_case, mark) => {
    go("/settings");
    bbWrites("Settings");
    mark();
    const page = new Translator({ dictionary: {}, titles: madeUp(), root: document.body, editorPlaceholders: [] });
    page.start();
    expect(document.title).toBe("Settings");
    bbWrites("Settings");
    go("/settings/appearance");
    bbWrites("Settings ");
    await delivered();
    expect(document.title).toBe("Settings");
    page.stop();
    expect(document.title).toBe("Settings");
  });

  it("is translated under translate=\"yes\" inside translate=\"no\"", () => {
    go("/settings");
    bbWrites("Settings");
    document.documentElement.setAttribute("translate", "no");
    document.head.setAttribute("translate", "yes");
    const page = new Translator({ dictionary: {}, titles: madeUp(), root: document.body, editorPlaceholders: [] });
    page.start();
    expect(document.title).toBe(made("Settings"));
    page.stop();
    document.head.removeAttribute("translate");
    expect(document.title).toBe("Settings");
  });
});
