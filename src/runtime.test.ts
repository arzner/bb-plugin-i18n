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
});
