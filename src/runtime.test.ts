// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { CONTEXT, DICTIONARIES, TITLES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { LOCALES } from "./locale.js";
import { translateValue } from "./translate.js";
import { messagesFor, sectionTitle } from "./messages.js";

/** One of bb's strings no language translates: the window collects it. */
const UNTRANSLATED_BB_STRING = BB_STRINGS.find(
  (text) =>
    /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
    REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
)!;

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

  it("reports the language it shows when it loads in focus, on a switch and on focus", async () => {
    const reported = () =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([url]) => String(url).endsWith("/reportLocale"))
        .map(([, init]) => JSON.parse(String((init as RequestInit).body)) as unknown);
    const focus = vi.spyOn(Document.prototype, "hasFocus").mockReturnValue(true);
    window.localStorage.setItem(PREFERENCE_KEY, "de");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(reported()).toEqual([{ locale: "de" }]);

    runtime.setPreference("off");
    expect(reported()).toEqual([{ locale: "de" }, { locale: null }]);

    runtime.setPreference("ru");
    window.dispatchEvent(new Event("focus"));
    expect(reported().slice(2)).toEqual([{ locale: "ru" }, { locale: "ru" }]);
    focus.mockRestore();
  });

  it("does not report from a window that loads in the background", async () => {
    const focus = vi.spyOn(Document.prototype, "hasFocus").mockReturnValue(false);
    window.localStorage.setItem(PREFERENCE_KEY, "de");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    const calls = vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith("/reportLocale"));
    expect(calls).toHaveLength(0);
    expect(runtime.getActiveLocale()).toBe("de");
    focus.mockRestore();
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

const USER_DICTIONARY_KEY = "bb-plugin-i18n:user-dictionary";

/**
 * The plugin server as the runtime sees it: `status` answers with `stored`,
 * `saveUserDictionary` stores what it gets (or refuses with `refuse`).
 */
function fakeServer(initial: string) {
  const server = {
    stored: initial,
    refuse: null as string | null,
    /** Unresolved until `answer()`: the window's first pass runs before it. */
    gate: null as Promise<void> | null,
    /** Per-read gates, consumed in order; overrides `gate`. */
    gates: [] as Promise<void>[],
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: { body: string }) => {
      const method = url.split("/").pop();
      const input = JSON.parse(init.body) as { text?: string; base?: string };
      if (method === "status") {
        const stored = server.stored;
        await (server.gates.shift() ?? server.gate);
        return {
          json: async () => ({
            ok: true,
            result: { collecting: false, missingCount: 0, userDictionary: stored },
          }),
        };
      }
      if (method === "saveUserDictionary") {
        if (server.refuse !== null) {
          return { json: async () => ({ ok: true, result: { saved: false, error: server.refuse } }) };
        }
        if (input.base !== server.stored) {
          return {
            json: async () => ({ ok: true, result: { saved: false, conflict: true, error: "changed" } }),
          };
        }
        server.stored = (input.text ?? "").trim().length === 0 ? "" : (input.text ?? "");
        return { json: async () => ({ ok: true, result: { saved: true } }) };
      }
      return { json: async () => ({ ok: false, error: "unknown" }) };
    }),
  );
  return server;
}

/** Lets the pending fetch promises settle. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("user dictionary", () => {
  it("applies the server's entries per language and keeps the languages apart", async () => {
    const entries = Object.fromEntries(
      LOCALES.map((code) => [code, { Settings: `Mine (${code})` }]),
    );
    fakeServer(JSON.stringify(entries));
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();

    for (const code of LOCALES) {
      runtime.setPreference(code);
      expect(label()).toBe(`Mine (${code})`);
    }
    runtime.setPreference("off");
    expect(label()).toBe("Settings");
  });

  it("leaves a language without entries exactly as shipped", async () => {
    const [first, ...rest] = LOCALES;
    fakeServer(JSON.stringify({ [first!]: { Settings: "Mine" } }));
    const runtime = await loadRuntime();
    // Before the server answers there are no user entries at all.
    const shipped = new Map(rest.map((code) => [code, runtime.dictionaryFor(code)]));
    unmount = runtime.mount();
    await settle();

    for (const code of rest) {
      runtime.setPreference(code);
      expect(label()).toBe(DICTIONARIES[code].Settings);
      expect(runtime.dictionaryFor(code)).toEqual(shipped.get(code));
    }
  });

  // Every language of the registry with an ancestorAriaLabel entry: a
  // language with none keeps the label to its general translation. A case
  // each, as each loads the runtime anew (#372: all in one case took up to
  // 2.2 s on a busy host).
  const contextCases = LOCALES.flatMap((code) =>
    CONTEXT[code]
      .filter((entry) => entry.condition === "ancestorAriaLabel")
      .slice(0, 1)
      .map((entry) => [code, entry] as const),
  );
  it.each(contextCases)("applies the shipped context entries per language, and a user entry over them: %s", async (code, entry) => {
    document.body.innerHTML = `<div aria-label="${entry.value}"><span>${entry.en}</span></div>`;
    const span = () => document.querySelector("span")?.textContent;
    const server = fakeServer("");
    window.localStorage.setItem(PREFERENCE_KEY, code);
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();
    expect(span()).toBe(entry.text);

    const mine = JSON.stringify({ [code]: { [entry.en]: "Mine" } });
    expect(await runtime.saveUserDictionary(mine, "")).toEqual({ ok: true });
    expect(span()).toBe("Mine");
    expect(server.stored).toBe(mine);

    runtime.setPreference("off");
    expect(span()).toBe(entry.en);
    expect(document.querySelector("div")?.getAttribute("aria-label")).toBe(entry.value);
  });

  it("applies a saved change in place, without a reload", async () => {
    const server = fakeServer("");
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();
    expect(label()).toBe("Настройки");

    const first = `{"ru": {"Settings": "Опции"}}`;
    const second = `{"ru": {"Settings": "Settings"}}`;
    expect(await runtime.saveUserDictionary(first, "")).toEqual({ ok: true });
    expect(label()).toBe("Опции");
    expect(server.stored).toBe(first);

    expect(await runtime.saveUserDictionary(second, first)).toEqual({ ok: true });
    expect(label()).toBe("Settings");

    expect(await runtime.saveUserDictionary("", second)).toEqual({ ok: true });
    expect(label()).toBe("Настройки");
    expect(window.localStorage.getItem(USER_DICTIONARY_KEY)).toBeNull();
  });

  it("keeps the dictionary when the server refuses to save", async () => {
    const server = fakeServer("");
    server.refuse = "nope";
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();

    expect(await runtime.saveUserDictionary(`{"ru": {"Settings": "Опции"}}`, "")).toEqual({
      ok: false,
      conflict: false,
      error: "nope",
    });
    expect(label()).toBe("Настройки");
    expect(runtime.getUserDictionaryText()).toBe("");
  });

  it("ignores broken text from the server and keeps translating", async () => {
    fakeServer(`{"ru": {"Settings": "Опции",}}`);
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();

    expect(label()).toBe("Настройки");
    expect(runtime.getUserDictionary().problems).toHaveLength(1);
    expect(runtime.getUserDictionary().overrides).toEqual({});
  });

  it("translates with the cached entries before the server answers", async () => {
    const server = fakeServer(`{"ru": {"Settings": "Опции 2"}}`);
    let answer!: () => void;
    server.gate = new Promise((resolve) => (answer = resolve));
    window.localStorage.setItem(USER_DICTIONARY_KEY, `{"ru": {"Settings": "Опции"}}`);
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(label()).toBe("Опции");

    answer();
    await settle();
    expect(label()).toBe("Опции 2");
    expect(window.localStorage.getItem(USER_DICTIONARY_KEY)).toBe(`{"ru": {"Settings": "Опции 2"}}`);
  });

  it("picks up a change made with bb plugin config when the section refreshes", async () => {
    const server = fakeServer("");
    window.localStorage.setItem(PREFERENCE_KEY, "de");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();
    expect(label()).toBe("Einstellungen");

    server.stored = `{"de": {"Settings": "Optionen"}}`;
    await runtime.refreshStatus();
    expect(label()).toBe("Optionen");
  });

  it("restores the English originals on unmount", async () => {
    fakeServer(`{"ru": {"Settings": "Опции"}}`);
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    const stop = runtime.mount();
    await settle();
    expect(label()).toBe("Опции");
    stop();
    expect(label()).toBe("Settings");
  });
});

describe("user dictionary and a late server answer", () => {
  it("does not let a status read from before a save undo it", async () => {
    const server = fakeServer("");
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    let answer!: () => void;
    server.gate = new Promise((resolve) => (answer = resolve));
    const runtime = await loadRuntime();
    unmount = runtime.mount();

    expect(await runtime.saveUserDictionary(`{"ru": {"Settings": "Опции"}}`, "")).toEqual({ ok: true });
    expect(label()).toBe("Опции");
    // The status read started on mount answers only now, with the text before the save.
    server.stored = "";
    answer();
    await settle();
    expect(label()).toBe("Опции");
  });
});

describe("user dictionary edge cases", () => {
  it("drops a status answer older than one already applied", async () => {
    const server = fakeServer(`{"ru": {"Settings": "Старое"}}`);
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    let answerFirst!: () => void;
    server.gates = [new Promise((resolve) => (answerFirst = resolve)), Promise.resolve()];
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(runtime.isUserDictionaryLoaded()).toBe(false);

    server.stored = `{"ru": {"Settings": "Новое"}}`;
    await runtime.refreshStatus();
    expect(label()).toBe("Новое");
    expect(runtime.isUserDictionaryLoaded()).toBe(true);

    answerFirst();
    await settle();
    expect(label()).toBe("Новое");
    expect(window.localStorage.getItem("bb-plugin-i18n:user-dictionary")).toBe(
      `{"ru": {"Settings": "Новое"}}`,
    );
  });

  it("refuses a save whose base is stale and shows what was saved meanwhile", async () => {
    const server = fakeServer(`{"ru": {"Settings": "Чужое"}}`);
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();

    const outcome = await runtime.saveUserDictionary(`{"de": {"Settings": "Optionen"}}`, "");
    expect(outcome).toMatchObject({ ok: false, conflict: true });
    expect(server.stored).toBe(`{"ru": {"Settings": "Чужое"}}`);
    expect(label()).toBe("Чужое");
  });

  it("picks up a change from elsewhere when the window gets focus back", async () => {
    const server = fakeServer("");
    window.localStorage.setItem(PREFERENCE_KEY, "de");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();

    server.stored = `{"de": {"Settings": "Optionen"}}`;
    window.dispatchEvent(new Event("focus"));
    await settle();
    expect(label()).toBe("Optionen");
  });

  it("keeps the active language when localStorage is unavailable", async () => {
    fakeServer("");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();
    runtime.setPreference("de");
    expect(label()).toBe("Einstellungen");

    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    try {
      expect(await runtime.saveUserDictionary(`{"de": {"Settings": "Optionen"}}`, "")).toEqual({ ok: true });
      expect(runtime.getActiveLocale()).toBe("de");
      expect(label()).toBe("Optionen");
    } finally {
      getItem.mockRestore();
    }
  });

  it("translates bb's own form fields of the settings in every language", async () => {
    const en = messagesFor(null);
    document.body.innerHTML =
      `<label id="own">${en.ownLabel}</label><p id="own-hint">${en.ownSettingDescription}</p>` +
      `<label id="collect">${en.collectLabel}</label><p id="collect-hint">${en.collectSettingDescription}</p>`;
    fakeServer("");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    const text = (id: string) => document.getElementById(id)?.textContent;
    for (const code of LOCALES) {
      runtime.setPreference(code);
      const t = messagesFor(code);
      expect(text("own")).toBe(t.ownLabel);
      expect(text("own-hint")).toBe(t.ownSettingDescription);
      expect(text("collect")).toBe(t.collectLabel);
      expect(text("collect-hint")).toBe(t.collectSettingDescription);
      // Both point to the settings section, the one place to edit them.
      expect(t.ownSettingDescription).toContain(sectionTitle(code));
      expect(t.collectSettingDescription).toContain(sectionTitle(code));
    }
  });
});

describe("collecting switched from the settings section", () => {
  it("does not let the answer to a batch sent before switching off turn it back on", async () => {
    const server = { collecting: true, reports: 0 };
    let answerReport!: () => void;
    const reportGate = new Promise<void>((resolve) => (answerReport = resolve));
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: { body: string }) => {
        const method = url.split("/").pop();
        if (method === "status") {
          return { json: async () => ({ ok: true, result: { collecting: server.collecting, missingCount: 0 } }) };
        }
        if (method === "reportMissing") {
          server.reports += 1;
          // Answered with the setting as it was when the batch arrived.
          const collecting = server.collecting;
          await reportGate;
          return { json: async () => ({ ok: true, result: { accepted: 1, collecting } }) };
        }
        if (method === "setCollecting") {
          server.collecting = (JSON.parse(init.body) as { collecting: boolean }).collecting;
          return { json: async () => ({ ok: true, result: { saved: true } }) };
        }
        return { json: async () => ({ ok: false, error: "unknown" }) };
      }),
    );
    window.localStorage.setItem(PREFERENCE_KEY, "ru");
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await vi.waitFor(() => expect(runtime.isCollecting()).toBe(true));

    // A label the dictionary does not know goes out in the next batch,
    // after the translator's `flushDelayMs` (2 s): on fake timers, so the
    // case does not wait for it (#372: 2.5 s on a busy host, with a wait
    // of 5 s inside vitest's 5 s for the case).
    vi.useFakeTimers();
    try {
      const extra = document.createElement("span");
      extra.textContent = UNTRANSLATED_BB_STRING;
      document.body.appendChild(extra);
      await vi.advanceTimersByTimeAsync(5000);
    } finally {
      vi.useRealTimers();
    }
    expect(server.reports).toBe(1);

    expect(await runtime.setCollecting(false)).toBeNull();
    expect(runtime.isCollecting()).toBe(false);
    answerReport();
    await settle();
    expect(runtime.isCollecting()).toBe(false);
  });
});

describe("names of third-party plugins", () => {
  const PLUGIN_NAMES_KEY = "bb-plugin-i18n:plugin-names";
  const DESCRIPTIONS_KEY = "bb-plugin-i18n:plugin-descriptions";
  const DESCRIPTION = "Keeps a list of fonts for every thread you open.";

  /** A plain label `locale` translates, without context entries. */
  function plainLabel(locale: DictionaryLocale): string {
    const context = contextFor(locale);
    const key = Object.keys(DICTIONARIES[locale]).find(
      (candidate) =>
        /^[A-Z][a-z]+(?: [a-z]+)?$/.test(candidate) &&
        context?.has(candidate) !== true &&
        translateValue(dictionaryFor(locale), candidate, patternsFor(locale)) !== null,
    );
    if (key === undefined) throw new Error(`no plain label in ${locale}`);
    return key;
  }

  /** The server: `names` and `descriptions` answer `pluginNames`, behind `gate` when set. */
  function namesServer(names: unknown[], descriptions?: unknown) {
    const server = { names, descriptions, gate: null as Promise<void> | null, reads: 0, fail: false };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const method = url.split("/").pop();
        if (method === "pluginNames") {
          server.reads += 1;
          const answer = server.names;
          const described = server.descriptions;
          await server.gate;
          if (server.fail) return { json: async () => ({ ok: false, error: "bb has not listed its plugins yet" }) };
          return {
            json: async () => ({
              ok: true,
              result: described === undefined ? { names: answer } : { names: answer, descriptions: described },
            }),
          };
        }
        return { json: async () => ({ ok: true, result: { collecting: false, missingCount: 0, userDictionary: "" } }) };
      }),
    );
    return server;
  }

  describe.each(REGISTRY)("in %s", (locale) => {
    const name = plainLabel(locale);
    const translated = translateValue(dictionaryFor(locale), name, patternsFor(locale));
    const entry = { name, ids: ["third-party"], descriptions: [DESCRIPTION] };
    const markup =
      `<div><span><span id="name">${name}</span></span><p>${DESCRIPTION}</p></div>` +
      `<aside>${"<div>".repeat(8)}<h2 id="elsewhere">${name}</h2>${"</div>".repeat(8)}</aside>`;
    const text = (id: string) => document.getElementById(id)?.textContent;

    it("keeps the name English in its card once the server names it, and caches the list", async () => {
      namesServer([entry]);
      document.body.innerHTML = markup;
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      unmount = runtime.mount();
      await vi.waitFor(() => expect(text("name")).toBe(name));
      expect(text("elsewhere")).toBe(translated);
      expect(JSON.parse(window.localStorage.getItem(PLUGIN_NAMES_KEY) ?? "null")).toEqual([entry]);
    });

    it("uses the cached list from the first pass and follows a change", async () => {
      const server = namesServer([entry]);
      let answer!: () => void;
      server.gate = new Promise((resolve) => (answer = resolve));
      window.localStorage.setItem(PLUGIN_NAMES_KEY, JSON.stringify([entry]));
      document.body.innerHTML = markup;
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      unmount = runtime.mount();
      expect(text("name")).toBe(name);
      answer();
      await settle();
      expect(text("name")).toBe(name);

      // The plugin is gone: the label is an ordinary one again.
      server.names = [];
      server.gate = null;
      await runtime.refreshPluginNames();
      expect(text("name")).toBe(translated);
      expect(window.localStorage.getItem(PLUGIN_NAMES_KEY)).toBeNull();
    });

    it("keeps the cached list while the server has none to give", async () => {
      const server = namesServer([]);
      server.fail = true;
      window.localStorage.setItem(PLUGIN_NAMES_KEY, JSON.stringify([entry]));
      document.body.innerHTML = markup;
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      unmount = runtime.mount();
      await runtime.refreshPluginNames();
      expect(server.reads).toBeGreaterThan(0);
      expect(text("name")).toBe(name);
      expect(JSON.parse(window.localStorage.getItem(PLUGIN_NAMES_KEY) ?? "null")).toEqual([entry]);
    });

    it("keeps a third-party description as written once the server sends it, and from the cache after (#391)", async () => {
      const description = "Sign in to bb with your authentik account.";
      const card = `<div><span id="description">${description}</span></div>`;
      const read = translateValue(dictionaryFor(locale), description, patternsFor(locale));
      expect(read).not.toBeNull();
      namesServer([], [description]);
      document.body.innerHTML = card;
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      let runtime = await loadRuntime();
      unmount = runtime.mount();
      await vi.waitFor(() => expect(text("description")).toBe(description));
      expect(JSON.parse(window.localStorage.getItem(DESCRIPTIONS_KEY) ?? "null")).toEqual([description]);
      unmount();
      unmount = null;

      // A new window: the cache from the first pass, while the server is slow.
      const server = namesServer([], [description]);
      server.gate = new Promise(() => undefined);
      document.body.innerHTML = card;
      runtime = await loadRuntime();
      unmount = runtime.mount();
      expect(text("description")).toBe(description);
    });

    it("translates as before with a server that sends no descriptions", async () => {
      const description = "Sign in to bb with your authentik account.";
      namesServer([]);
      document.body.innerHTML = `<div><span id="description">${description}</span></div>`;
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      unmount = runtime.mount();
      await settle();
      expect(text("description")).toBe(translateValue(dictionaryFor(locale), description, patternsFor(locale)));
    });

    it("ignores a broken cache and a broken answer", async () => {
      namesServer([{ name: 3 }]);
      window.localStorage.setItem(PLUGIN_NAMES_KEY, "{not json");
      document.body.innerHTML = markup;
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      unmount = runtime.mount();
      await settle();
      expect(text("name")).toBe(translated);
    });
  });
});

describe("settings search in the interface language", () => {
  const sidebar = () => {
    document.body.innerHTML = `
      <section data-testid="settings-sidebar-body">
        <label><input type="text" role="combobox" aria-label="Search settings"></label>
        <div><p role="status">No settings found</p></div>
      </section>`;
    return document.querySelector("input")!;
  };
  const type = (field: HTMLInputElement, text: string) => {
    field.value = text;
    field.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const listed = () =>
    [...document.querySelectorAll("[data-bb-i18n-settings-search] [data-english]")].map(
      (node) => node.textContent,
    );
  const settle = () => new Promise((resolve) => setTimeout(resolve, 40));

  it.each(REGISTRY)("lists English labels for a query in %s and stops with the language", async (locale) => {
    const field = sidebar();
    window.localStorage.setItem(PREFERENCE_KEY, locale);
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    const settings = runtime.dictionaryFor(locale)["Settings"]!;
    type(field, settings);
    await vi.waitFor(() => expect(listed()).toContain("Settings"));

    runtime.setPreference("off");
    expect(listed()).toEqual([]);
    type(field, `${settings} `);
    await settle();
    expect(listed()).toEqual([]);
    expect(field.value).toBe(`${settings} `);
  });

  it("keeps the search, its list and its index when only the plugin names change", async () => {
    const field = sidebar();
    const locale = REGISTRY[0]!;
    let names: unknown[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.endsWith("/pluginNames")
          ? { json: async () => ({ ok: true, result: { names } }) }
          : { json: async () => ({ ok: true, result: { collecting: false, missingCount: 0, userDictionary: "" } }) },
      ),
    );
    window.localStorage.setItem(PREFERENCE_KEY, locale);
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    const settings = runtime.dictionaryFor(locale)["Settings"]!;
    type(field, settings);
    await vi.waitFor(() => expect(listed()).toContain("Settings"));
    const list = document.querySelector("[data-bb-i18n-settings-search]");
    const builds = performance.getEntriesByName("bb-i18n settings search index").length;
    names = [{ name: "Agents", ids: ["agents-plugin"], descriptions: ["Runs agents for every thread you open."] }];
    await runtime.refreshPluginNames();
    await settle();
    expect(document.querySelector("[data-bb-i18n-settings-search]")).toBe(list);
    expect(performance.getEntriesByName("bb-i18n settings search index")).toHaveLength(builds);
    expect(listed()).toContain("Settings");
  });

  it("leaves bb's search alone in a language without a dictionary", async () => {
    setBrowserLanguages(["fr-FR"]);
    const field = sidebar();
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(runtime.getActiveLocale()).toBeNull();
    type(field, "Paramètres");
    await settle();
    expect(document.querySelector("[data-bb-i18n-settings-search]")).toBeNull();
    expect(document.querySelector("style[data-bb-i18n-settings-search-style]")).toBeNull();
    expect(field.value).toBe("Paramètres");
  });
});

describe("the window title", () => {
  /** Every language of the registry with an exact title, the first one. */
  const exactTitles = REGISTRY.flatMap((locale) =>
    TITLES[locale]
      .filter((entry) => !entry.en.includes("{"))
      .slice(0, 1)
      .map((entry) => ({ locale, entry })),
  );
  /** An address on the screen of a route pattern. */
  const screenOf = (path: string) =>
    path.replace(/\/\*$/, "").replace(/:[A-Za-z0-9]+/g, (param) => `${param.slice(1)}-1`) || "/";

  beforeEach(() => {
    document.head.innerHTML = "<title>bb</title>";
  });

  afterEach(() => {
    window.history.pushState(null, "", "/");
  });

  it.each(exactTitles)("follows a switch to $locale, to another language and to English", async ({ locale, entry }) => {
    window.history.pushState(null, "", screenOf(entry.path));
    document.title = entry.en;
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    expect(document.title).toBe(entry.en);

    runtime.setPreference(locale);
    expect(document.title).toBe(entry.text);

    // Another language: this one's title goes, the other's comes (or English
    // when that language has no entry for the title on this screen).
    for (const other of REGISTRY.filter((code) => code !== locale)) {
      runtime.setPreference(other);
      const theirs = TITLES[other].find((candidate) => candidate.en === entry.en && candidate.path === entry.path);
      expect(document.title, other).toBe(theirs?.text ?? entry.en);
    }

    runtime.setPreference("off");
    expect(document.title).toBe(entry.en);
  });

  it.each(exactTitles)(
    "stays translated next to the settings search and when the plugin names change, in $locale",
    async ({ locale, entry }) => {
      window.history.pushState(null, "", screenOf(entry.path));
      document.body.innerHTML = `
        <section data-testid="settings-sidebar-body">
          <label><input type="text" role="combobox" aria-label="Search settings"></label>
          <div><p role="status">No settings found</p></div>
        </section>`;
      document.title = entry.en;
      let names: unknown[] = [];
      vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string) =>
          url.endsWith("/pluginNames")
            ? { json: async () => ({ ok: true, result: { names } }) }
            : { json: async () => ({ ok: true, result: { collecting: false, missingCount: 0, userDictionary: "" } }) },
        ),
      );
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      const stop = runtime.mount();
      expect(document.title).toBe(entry.text);

      // The settings search puts its style into <head> and its list into the page.
      const field = document.querySelector("input")!;
      field.focus();
      field.value = runtime.dictionaryFor(locale)["Settings"]!;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      await vi.waitFor(() =>
        expect(document.querySelector("[data-bb-i18n-settings-search] [data-english]")).not.toBeNull(),
      );
      expect(document.head.querySelector("style[data-bb-i18n-settings-search-style]")).not.toBeNull();
      expect(document.title).toBe(entry.text);

      // New plugin names rebuild the translator; the title comes back translated.
      names = [{ name: "Agents", ids: ["agents-plugin"], descriptions: ["Runs agents for every thread you open."] }];
      await runtime.refreshPluginNames();
      await new Promise((resolve) => setTimeout(resolve, 40));
      expect(document.title).toBe(entry.text);

      stop();
      expect(document.title).toBe(entry.en);
    },
  );

  it.each(exactTitles)("goes back to bb's title on unmount in $locale", async ({ locale, entry }) => {
    window.history.pushState(null, "", screenOf(entry.path));
    document.title = entry.en;
    window.localStorage.setItem(PREFERENCE_KEY, locale);
    const runtime = await loadRuntime();
    const stop = runtime.mount();
    expect(document.title).toBe(entry.text);
    stop();
    expect(document.title).toBe(entry.en);
  });

  it.each(exactTitles)("takes the user's own entry for the whole title in $locale", async ({ locale, entry }) => {
    window.history.pushState(null, "", screenOf(entry.path));
    document.title = entry.en;
    fakeServer("");
    window.localStorage.setItem(PREFERENCE_KEY, locale);
    const runtime = await loadRuntime();
    unmount = runtime.mount();
    await settle();
    expect(document.title).toBe(entry.text);
    expect(await runtime.saveUserDictionary(JSON.stringify({ [locale]: { [entry.en]: "Mine" } }), "")).toEqual({
      ok: true,
    });
    expect(document.title).toBe("Mine");
    // On a thread's screen the same text is the thread's title: never touched.
    window.history.pushState(null, "", "/threads/thr_1");
    document.title = "Release notes";
    document.title = entry.en;
    await settle();
    expect(document.title).toBe(entry.en);
  });

  it("is left alone by a language without title entries", async () => {
    for (const locale of REGISTRY.filter((code) => TITLES[code].length === 0)) {
      window.history.pushState(null, "", "/settings");
      document.title = "Settings";
      window.localStorage.setItem(PREFERENCE_KEY, locale);
      const runtime = await loadRuntime();
      const stop = runtime.mount();
      expect(document.title).toBe("Settings");
      stop();
    }
  });
});
