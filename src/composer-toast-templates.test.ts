// @vitest-environment jsdom
/**
 * The labels of the composer, bb's toasts and sidebar, the plugin forms, the
 * browser tab and the resource lists that bb 0.52.0 builds from a template
 * literal (#273, tier 1, the third and last slice). Each has a template in
 * every language; the names, the counts and bb's own labels in a slot come
 * out as the tests say, the values bb puts in the slots it excludes have exact
 * entries, and the shapes left to #375 leave a person's or an agent's words
 * of the same frame alone.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

/** Each template, a label bb builds with it, and the values that must come out as bb wrote them. */
const LABELS: readonly (readonly [template: string, english: string, keep: readonly string[]])[] = [
  ["Address and search bar ({name})", "Address and search bar (Ctrl+L)", ["Ctrl+L"]],
  ["Find in page ({name})", "Find in page (⌘F)", ["⌘F"]],
  ["The browser could not reach {name}. Start the server, then reload.", "The browser could not reach localhost:3000. Start the server, then reload.", ["localhost:3000"]],
  ["Toggle sidebar ({name})", "Toggle sidebar (Ctrl+Shift+B)", ["Ctrl+Shift+B"]],
  ["BB request timed out after {n} seconds.", "BB request timed out after 30 seconds.", ["30"]],
  ["BB request timed out after {n} ms.", "BB request timed out after 1500 ms.", ["1500"]],
  ['Blocked by the "{name}" plugin: {message}', 'Blocked by the "acme-guard" plugin: Deploys are frozen', ["acme-guard", "Deploys are frozen"]],
  ["{message} Disable that plugin to continue.", "Hook rejected the thread. Disable that plugin to continue.", ["Hook rejected the thread."]],
  ["Deleted {n} unused cached plugin version.|Deleted {n} unused cached plugin versions.", "Deleted 3 unused cached plugin versions.", ["3"]],
  ["Freed {n} B", "Freed 512 B", ["512"]],
  ["Freed {n} KB", "Freed 4.5 KB", ["4.5"]],
  ["Freed {n} MB", "Freed 12 MB", ["12"]],
  ["Freed {n} GB", "Freed 1.2 GB", ["1.2"]],
  ["Failed to open target: HTTP {n}", "Failed to open target: HTTP 502", ["502"]],
  ["Request failed with status {n}", "Request failed with status 503", ["503"]],
  ["The clipboard image request failed with {n}", "The clipboard image request failed with 404", ["404"]],
  ["Name must be {n} characters or fewer.", "Name must be 200 characters or fewer.", ["200"]],
  ["{name} ({n}MB) is too large to upload over this connection", "report.pdf (40.2MB) is too large to upload over this connection", ["report.pdf", "40.2"]],
  ["{name} is {n}MB, over the {n2}MB attachment limit", "report.pdf is 40.2MB, over the 35MB attachment limit", ["report.pdf", "40.2", "35"]],
  ["Applies to {n} thread with a parent|Applies to {n} threads with a parent", "Applies to 3 threads with a parent", ["3"]],
  ["Updates once no thread has run for {n} minute|Updates once no thread has run for {n} minutes", "Updates once no thread has run for 5 minutes", ["5"]],
  ["Updates once no thread has run for {n} minute ({n2} running)|Updates once no thread has run for {n} minutes ({n2} running)", "Updates once no thread has run for 5 minutes (2 running)", ["5", "2"]],
  ["{n} threads are running. Updating restarts bb and interrupts them.", "3 threads are running. Updating restarts bb and interrupts them.", ["3"]],
  ["{n} threads are running. Updating restarts bb, and they resume after the update.", "3 threads are running. Updating restarts bb, and they resume after the update.", ["3"]],
  ["{name} (+{n} commit)|{name} (+{n} commits)", "a1b2c3d (+4 commits)", ["a1b2c3d", "4"]],
  ["{name} ({name2}) stopped working.", "Team header (acme-header) stopped working.", ["Team header", "acme-header"]],
  ["{name} ({name2}) stopped working, so bb drew the {label} header instead.", "Team header (acme-header) stopped working, so bb drew the default header instead.", ["Team header", "acme-header"]],
  ["{name} ({name2}) stopped working, so bb drew {label} instead.", "Team nav (acme-nav) stopped working, so bb drew Navigation instead.", ["Team nav", "acme-nav"]],
  ["The {name} plugin's thread list stopped working.", "The acme-threads plugin's thread list stopped working.", ["acme-threads"]],
  ["The {name} plugin's thread list stopped working; showing {label} until you reload it.", "The acme-threads plugin's thread list stopped working; showing Thread list until you reload it.", ["acme-threads"]],
  ["The {name} plugin's composer stopped working.", "The acme-compose plugin's composer stopped working.", ["acme-compose"]],
  ["The {name} plugin's composer stopped working; showing {label} until you reload it.", "The acme-compose plugin's composer stopped working; showing Composer until you reload it.", ["acme-compose"]],
  ["Command exited with code {n}", "Command exited with code 127", ["127"]],
  ["Command exited after signal {name}", "Command exited after signal SIGTERM", ["SIGTERM"]],
  ["Couldn't set up {name} on {name2}.", "Couldn't set up atlas-web on studio-mac.", ["atlas-web", "studio-mac"]],
  ["That folder no longer exists on {name}.", "That folder no longer exists on studio-mac.", ["studio-mac"]],
  ["Use an existing folder on {name}", "Use an existing folder on studio-mac", ["studio-mac"]],
  ["{name} doesn't have this project yet. Pick how to get it there — this happens once.", "studio-mac doesn't have this project yet. Pick how to get it there — this happens once.", ["studio-mac"]],
  ["{name} doesn't have this project yet. Point at the project folder on {name} — this happens once.", "studio-mac doesn't have this project yet. Point at the project folder on studio-mac — this happens once.", ["studio-mac"]],
  ["Show threads under {name}", "Show threads under Fix the login bug", ["Fix the login bug"]],
  ["Hide threads under {name}", "Hide threads under Fix the login bug", ["Fix the login bug"]],
  ["Needs update · daemon protocol {n} · server protocol 297", "Needs update · daemon protocol 290 · server protocol 297", ["290", "297"]],
  ["{name} (build {n})", "1.8.0 (build 412)", ["1.8.0", "412"]],
  ["{name} has no model to use yet", "Hermes Agent has no model to use yet", ["Hermes Agent"]],
  ["{name} input control crashed.", "Modal Sandbox input control crashed.", ["Modal Sandbox"]],
  ["{name} needs its plugin's control", "Modal Sandbox needs its plugin's control", ["Modal Sandbox"]],
  ["{name} needs its plugin's control.", "Modal Sandbox needs its plugin's control.", ["Modal Sandbox"]],
  ["Choose at least {n} options.", "Choose at least 2 options.", ["2"]],
  ["Choose at most {n} options.", "Choose at most 3 options.", ["3"]],
  ["Enter at least {n} characters.", "Enter at least 8 characters.", ["8"]],
  ["Enter at most {n} characters.", "Enter at most 80 characters.", ["80"]],
  ["Enter a value of at least {n}.", "Enter a value of at least 1.5.", ["1.5"]],
  ["Enter a value of at most {n}.", "Enter a value of at most 100.", ["100"]],
  ["Enter a value of at least -{n}.", "Enter a value of at least -10.", ["-10"]],
  ["Enter a value of at most -{n}.", "Enter a value of at most -1.", ["-1"]],
  ["Source: {n} selected", "Source: 2 selected", ["2"]],
  ["{n} updates available", "3 updates available", ["3"]],
];

/** Every language's own words for some of them: counts in their plural forms, units as the language writes them. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "Choose at least 2 options.": "Выбери хотя бы 2 варианта.",
    "Choose at most 1 options.": "Выбери не больше 1 варианта.",
    "Enter at least 5 characters.": "Введи хотя бы 5 символов.",
    "21 updates available": "Доступно 21 обновление",
    "Freed 12 MB": "Освобождено 12 МБ",
    "Updates once no thread has run for 5 minutes (1 running)": "Обновление, когда ни один тред не будет выполняться в течение 5 мин (выполняется: 1)",
  },
  de: {
    "Choose at least 1 options.": "Wähle mindestens 1 Option.",
    "3 updates available": "3 Updates verfügbar",
    "Updates once no thread has run for 5 minutes (1 running)": "Update, sobald 5 Min. lang kein Thread gelaufen ist (1 läuft)",
  },
  uk: {
    "22 updates available": "Доступні 22 оновлення",
    "Enter at most 21 characters.": "Введи не більше ніж 21 символ.",
  },
  es: {
    "Deleted 1 unused cached plugin version.": "Se eliminó 1 versión de plugin en caché sin usar.",
    "Source: 2 selected": "Origen: 2 seleccionados",
  },
  "pt-BR": {
    "Applies to 1 thread with a parent": "Aplica-se a 1 conversa com mãe",
    "Choose at most 4 options.": "Escolha no máximo 4 opções.",
  },
  ja: {
    "Name must be 200 characters or fewer.": "名前は200文字以内にしてください。",
    "a1b2c3d (+4 commits)": "a1b2c3d（+4件のコミット）",
  },
  ko: {
    "3 updates available": "업데이트 3개 사용 가능",
    "Enter at least 8 characters.": "8자 이상 입력하세요.",
  },
  "zh-CN": {
    "Freed 512 B": "已释放 512 B",
    "BB request timed out after 30 seconds.": "bb 请求在 30 秒后超时。",
  },
  "zh-TW": {
    "Choose at least 2 options.": "請至少選擇 2 個選項。",
    "Command exited with code 1": "命令已結束，結束代碼 1",
  },
};

/** Values bb puts in a slot that an exact entry translates in every language (`templates-excluded.json`). */
const EXACT_PER_VALUE: readonly string[] = [
  ...["email", "uri", "date", "date-time"].map((format) => `Enter a valid ${format} value.`),
  "Goal controls",
  "New automation options",
  "New bb skill options",
  "New thread options",
  "More sections options",
  "More projects options",
  "More machines options",
  "Search threads options",
  "Plugins options",
  // The fallbacks bb writes where the slot's value is missing, and the one-thread forms of its helpers.
  "The browser could not reach this local server. Start the server, then reload.",
  "BB request timed out after 1 second.",
  "1 thread is running. Updating restarts bb and interrupts it.",
  "1 thread is running. Updating restarts bb, and it resumes after the update.",
  "Command exited after signal unknown",
  // bb's own composer and thread list in the shapes left to #375.
  "Composer crashed",
  "Thread list crashed",
  "Composer stopped working.",
  "Thread list stopped working.",
];

/** bb's own labels whose exact entries win over the templates around a name. */
const OWN_LABELS: readonly string[] = [
  "Address and search bar",
  "Find in page",
  "Toggle sidebar",
  "Settings (⌘ ,)",
  "Settings (Ctrl + ,)",
  "1 update available",
];

/** Sentences of the shapes left out (#375): a person's or an agent's words read the same, so no template reads them. */
const LEFT_OUT: readonly string[] = [
  "Configure the linter",
  "Configure the linter.",
  "Couldn't save the file",
  "Failed to disable the cache",
  "Tests disabled",
  "Build crashed",
  "Tests stopped working.",
  "npm install failed",
  "npm update failed",
  "View install log",
  "Check the update log",
  "Project needs configuration",
  "The linter needs setting up.",
  "Set up on CI…",
  "Docker is not running",
  "Docker is not running: port in use",
  "Open the file — carefully",
  "Search: TODO",
  "Docker (not installed)",
  "Update to Node 22 failed",
  "Settings (local overrides)",
];

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

describe("labels of the composer, toasts, sidebar and plugin forms (#273, part 3)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);

    it(`${locale}: reads each label by its template, names and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const match = templates.match(english);
        expect(match?.template, english).toBe(template);
        // A translation that reads as bb's English (a version's "build" in Brazilian Portuguese) leaves the label as it is.
        if (match!.text === english) continue;
        const translated = translate(english);
        expect(translated, english).not.toBeNull();
        expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: translates bb's own label in a {label} slot`, () => {
      for (const [english, label] of [
        ["The acme-threads plugin's thread list stopped working; showing Thread list until you reload it.", "Thread list"],
        ["The acme-compose plugin's composer stopped working; showing Composer until you reload it.", "Composer"],
      ] as const) {
        expect(Object.hasOwn(dictionary, label), label).toBe(true);
        expect(translate(english), english).toContain(dictionary[label]!);
      }
    });

    it(`${locale}: translates bb's own message in a {message} slot and keeps any other`, () => {
      const own = "Thread nesting is limited to 4 levels.";
      expect(Object.hasOwn(dictionary, own)).toBe(true);
      expect(translate(`${own} Disable that plugin to continue.`)).toContain(dictionary[own]!);
      // A plugin's own reason stays as the plugin wrote it.
      expect(translate('Blocked by the "acme-guard" plugin: Deploys are frozen')).toContain("Deploys are frozen");
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["That folder no longer exists on Desktop.", "Desktop"],
        ["Show threads under Settings", "Settings"],
        ["Settings (local) has no model to use yet", "Settings (local)"],
      ] as const) {
        const translated = translate(english)!;
        expect(translated, english).toContain(name);
        if (dictionary[name] !== undefined && dictionary[name] !== name) expect(translated, english).not.toContain(dictionary[name]!);
      }
    });

    it(`${locale}: leaves bb's own labels to their exact entries`, () => {
      for (const english of OWN_LABELS) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: has an exact entry for each value bb puts in the slots it excludes`, () => {
      for (const english of EXACT_PER_VALUE) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(dictionary[english], english).not.toBe(english);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: leaves a sentence alone where it reads like a label left out (#375)`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
      // A project's chip keeps its own template: no "(not installed)" or "{label}: {n} selected" reads it.
      expect(templates.match("Project: SDK (not installed)")?.template).toBe("Project: {name}");
      expect(templates.match("Project: 2 selected")?.template).toBe("Project: {name}");
    });

    it(`${locale}: leaves an agent's one-piece timeline row of such a shape as written, text and hint (#358)`, () => {
      const rows = LEFT_OUT;
      document.body.innerHTML = rows
        .map(
          (text, index) =>
            `<div data-timeline-row-id="r${index}"><div class="flex min-w-0 items-center gap-2">` +
            `<span id="t${index}" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${text}">` +
            `<span id="p${index}" class="shrink-0 whitespace-pre">${text}</span></span></div></div>`,
        )
        .join("");
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      rows.forEach((text, index) => {
        expect(document.getElementById(`p${index}`)!.textContent, text).toBe(text);
        expect(document.getElementById(`t${index}`)!.getAttribute("title"), text).toBe(text);
      });
    });
  }
});
