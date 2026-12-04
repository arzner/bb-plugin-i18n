// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const PREFERENCE_KEY = "bb-plugin-i18n:language";

function setBrowserLanguages(languages: string[]): void {
  Object.defineProperty(window.navigator, "languages", {
    value: languages,
    configurable: true,
  });
}

async function loadRuntime() {
  vi.resetModules();
  return import("./runtime.js");
}

let unmount: (() => void) | null = null;

beforeEach(() => {
  window.localStorage.clear();
  document.body.innerHTML = `<button>Settings</button>`;
  setBrowserLanguages(["en-US"]);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      json: async () => ({ ok: true, result: { collecting: false, missingCount: 0 } }),
    })),
  );
});

afterEach(() => {
  unmount?.();
  unmount = null;
  vi.unstubAllGlobals();
});

const label = () => document.querySelector("button")?.textContent;
const placeholderCss = () =>
  document.querySelector("style[data-bb-i18n-placeholders]")?.textContent ?? null;

describe("runtime", () => {
  it("follows the browser language by default", async () => {
    setBrowserLanguages(["ru-RU", "en"]);
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(runtime.getPreference()).toBe("auto");
    expect(runtime.getActiveLocale()).toBe("ru");
    expect(label()).toBe("Настройки");
  });

  it("keeps English for an English browser", async () => {
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(runtime.getActiveLocale()).toBeNull();
    expect(label()).toBe("Settings");
  });

  it("switches language in place and back to English", async () => {
    const runtime = await loadRuntime();
    unmount = runtime.mount();

    runtime.setPreference("ru");
    expect(runtime.getActiveLocale()).toBe("ru");
    expect(label()).toBe("Настройки");
    expect(window.localStorage.getItem(PREFERENCE_KEY)).toBe("ru");

    runtime.setPreference("off");
    expect(runtime.getActiveLocale()).toBeNull();
    expect(label()).toBe("Settings");
  });

  it("treats a language without a dictionary as English", async () => {
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    runtime.setPreference("ru");
    expect(label()).toBe("Настройки");
    // A language whose dictionary is still empty is not offered; if it was
    // stored anyway, bb falls back to English, never to the previous language.
    for (const code of ["ru", "de"] as const) {
      if (runtime.DICTIONARY_SIZES[code] > 0) continue;
      runtime.setPreference(code);
      expect(runtime.getActiveLocale()).toBeNull();
      expect(label()).toBe("Settings");
    }
  });

  it("ignores a stored value it does not understand", async () => {
    window.localStorage.setItem(PREFERENCE_KEY, "klingon");
    const runtime = await loadRuntime();
    expect(runtime.getPreference()).toBe("auto");
  });

  it("reverts everything on unmount", async () => {
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    const stop = runtime.mount();
    expect(label()).toBe("Настройки");
    stop();
    expect(label()).toBe("Settings");
    expect(runtime.getActiveLocale()).toBeNull();
  });

  it("swaps the placeholder stylesheet on a language switch and drops it for English", async () => {
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(placeholderCss()).toBeNull();

    runtime.setPreference("ru");
    expect(placeholderCss()).toContain('content:"Спроси о чём угодно."');

    runtime.setPreference("de");
    expect(placeholderCss()).toContain('content:"Frag irgendwas."');
    expect(placeholderCss()).not.toContain("Спроси");
    expect(document.querySelectorAll("style[data-bb-i18n-placeholders]")).toHaveLength(1);

    runtime.setPreference("off");
    expect(placeholderCss()).toBeNull();
  });

  it("translates templates with the active language's plural rules", async () => {
    document.body.innerHTML = `<button>Settings</button><span>5 projects</span>`;
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    const span = () => document.querySelector("span")?.textContent;

    runtime.setPreference("ru");
    expect(span()).toBe("5 проектов");
    runtime.setPreference("de");
    expect(span()).toBe("5 Projekte");
    runtime.setPreference("off");
    expect(span()).toBe("5 projects");
  });

  it("compiles a language's templates once", async () => {
    const runtime = await loadRuntime();
    expect(runtime.patternsFor("ru")).toBe(runtime.patternsFor("ru"));
    expect(runtime.patternsFor("ru")).not.toBe(runtime.patternsFor("de"));
  });

  it("titles the settings section in the active language and keeps the English word", async () => {
    document.body.innerHTML = `<h2>Language</h2>`;
    const title = () => document.querySelector("h2")?.textContent;
    const runtime = await loadRuntime();
    unmount = runtime.mount();

    runtime.setPreference("ru");
    expect(title()).toBe("Язык · Language");
    runtime.setPreference("de");
    expect(title()).toBe("Sprache · Language");
    runtime.setPreference("off");
    expect(title()).toBe("Language");
  });
});
