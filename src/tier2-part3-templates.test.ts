// @vitest-environment jsdom
/**
 * The labels that bb 0.52.0's automations, thread list, MCP gateway, Modal
 * sandbox, bb harness and Account Pooler apps build from a template literal
 * (#273, tier 2, part 3). Each template is matched by a label bb builds,
 * names, paths and counts come out as bb wrote them, a `{message}` that is
 * none of bb's stays as written, a `{label}` is read piece by piece, the
 * exact entries per value win, the split mini-maps of the sidebar are read
 * by their places' name hints, and a person's or an agent's words in the
 * frames left for #375 stay English.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

/** A message no dictionary has: it passes through a `{message}` as written. */
const ERROR = "permission denied (EACCES)";

/** Each template, a label bb builds with it, and the values that must come out as bb wrote them. */
const LABELS: readonly (readonly [template: string, english: string, keep: readonly string[]])[] = [
  // automations
  ["Couldn't load automation: {message}", `Couldn't load automation: ${ERROR}`, [ERROR]],
  ["Failed to delete automation: {message}", `Failed to delete automation: ${ERROR}`, [ERROR]],
  ["Failed to run automation: {message}", `Failed to run automation: ${ERROR}`, [ERROR]],
  ["Failed to update automation: {message}", `Failed to update automation: ${ERROR}`, [ERROR]],
  ["Failed to pause automation: {message}", `Failed to pause automation: ${ERROR}`, [ERROR]],
  ["Failed to resume automation: {message}", `Failed to resume automation: ${ERROR}`, [ERROR]],
  ['No automations match "{name}"', 'No automations match "nightly"', ["nightly"]],
  ['No automations match "{name}" with these filters.', 'No automations match "nightly" with these filters.', ["nightly"]],
  ["Working directory: ~{name}", "Working directory: ~/repos/bb", ["~/repos/bb"]],
  ["Working directory: ~{name}", "Working directory: ~\\repos\\bb", ["~\\repos\\bb"]],
  ["Working directory: /{name}", "Working directory: /srv/ci", ["/srv/ci"]],
  ["{n} env var|{n} env vars", "3 env vars", ["3"]],
  ["{n} env var|{n} env vars", "1 env var", ["1"]],
  ["{n} environment variable: {name}|{n} environment variables: {name}", "2 environment variables: API_URL, TOKEN", ["2", "API_URL, TOKEN"]],
  ["{n}–{n2} of {n3}", "21–40 of 45", ["21", "40", "45"]],
  // MCP gateway
  ["Agents in {name}, and nowhere else.", "Agents in bb-plugin-i18n, and nowhere else.", ["bb-plugin-i18n"]],
  ["Imported {n}.", "Imported 3.", ["3"]],
  ["{n} of {n2} tools.", "6 of 120 tools.", ["6", "120"]],
  // bb harness
  ["The sign-ins could not be read: {message}", `The sign-ins could not be read: ${ERROR}`, [ERROR]],
  ["Threads that use this account switch to {name}.", "Threads that use this account switch to Personal.", ["Personal"]],
  // Account Pooler
  [
    "This server was started from a thread on {name}. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below.",
    "This server was started from a thread on studio.local:38886. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below.",
    ["studio.local:38886", "Claude", "Codex"],
  ],
  [
    "{name} has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials.",
    "studio.local:38886 has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials.",
    ["studio.local:38886"],
  ],
  [
    "Claude and Codex requests are sent to the pool on {name}. Accounts on this server are not used while this is on.",
    "Claude and Codex requests are sent to the pool on studio.local:38886. Accounts on this server are not used while this is on.",
    ["studio.local:38886", "Claude", "Codex"],
  ],
  [
    "Claude requests are sent to the pool on {name}. Codex has no accounts there, so those requests fall back to their own credentials.",
    "Claude requests are sent to the pool on studio.local:38886. Codex has no accounts there, so those requests fall back to their own credentials.",
    ["studio.local:38886", "Claude", "Codex"],
  ],
  [
    "Codex requests are sent to the pool on {name}. Claude has no accounts there, so those requests fall back to their own credentials.",
    "Codex requests are sent to the pool on studio.local:38886. Claude has no accounts there, so those requests fall back to their own credentials.",
    ["studio.local:38886", "Claude", "Codex"],
  ],
  ["Step {n} of {n2}", "Step 2 of 3", ["2", "3"]],
  // Modal sandbox
  ["Image {n}", "Image 2", ["2"]],
  ["Image {n} name", "Image 2 name", ["2"]],
  ["Preset {n} name", "Preset 1 name", ["1"]],
  ["Preset {n} CPU", "Preset 1 CPU", ["1", "CPU"]],
  ["Preset {n} memory MiB", "Preset 1 memory MiB", ["1"]],
  ["Image {n} Dockerfile", "Image 2 Dockerfile", ["2", "Dockerfile"]],
  ["Image {n} Modal image ID", "Image 2 Modal image ID", ["2", "Modal"]],
  ["Image {n} source", "Image 2 source", ["2"]],
];

/** Labels that read the same as English in a language by its glossary: de writes a container image "Image". */
const SAME_AS_ENGLISH: Partial<Record<DictionaryLocale, readonly string[]>> = {
  de: ["Image 2"],
};

/** Every language's own words for some of them: plural forms, word order, bb's labels in a `{label}`. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "1 env var": "1 переменная окружения",
    "5 env vars": "5 переменных окружения",
    "3 environment variables: A, B, C": "3 переменные окружения: A, B, C",
    "6 of 121 tools.": "6 из 121 инструмента.",
    "Row action 3: Empty": "Действие со строкой 3: Пусто",
    "Filters: Status: Active, Paused": "Фильтры: Статус: Активные, приостановленные",
    "Working directory: ~": "Рабочая папка: ~",
    "21–40 of 45": "21–40 из 45",
  },
  de: {
    "1 env var": "1 Umgebungsvariable",
    "3 env vars": "3 Umgebungsvariablen",
  },
  "zh-CN": {
    "3 env vars": "3 个环境变量",
    "6 of 120 tools.": "共 120 个工具，显示 6 个。",
  },
  ja: {
    "3 env vars": "3個の環境変数",
    "Imported 3.": "3件をインポートしました。",
  },
  uk: {
    "1 env var": "1 змінна середовища",
    "3 env vars": "3 змінні середовища",
    "6 of 120 tools.": "6 з 120 інструментів.",
  },
  es: {
    "1 env var": "1 variable de entorno",
    "6 of 120 tools.": "6 de 120 herramientas.",
  },
  "pt-BR": {
    "1 env var": "1 variável de ambiente",
    "Image 2 Dockerfile": "Dockerfile da imagem 2",
  },
  ko: {
    "3 env vars": "환경 변수 3개",
  },
  "zh-TW": {
    "3 env vars": "3 個環境變數",
    "Imported 3.": "已匯入 3 個。",
  },
};

/** Exact entries for the values bb puts in the slots of the shapes it excludes. */
const EXACT_PER_VALUE: readonly string[] = [
  "Working directory: ~",
  ...["CI failure triage", "Dependency drift", "Release readiness", "Stale worktrees"].map((title) => `Use template: ${title}`),
  ...["Running", "Failed", "Skipped", "Completed"].map((state) => `${state} automation`),
  ...["sections", "projects", "machines"].flatMap((kind) => [`More ${kind}`, `Hidden ${kind}`]),
  "Failed to move thread.",
  "Failed to move threads.",
  "Failed to pin thread.",
  "Failed to pin threads.",
  "One project only · off until turned on",
  "The sign-in has run out. Sign in again to use this account.",
  "The sign-in has run out. Sign in again to use its models.",
  ...["Claude", "Codex"].flatMap((provider) => [
    `${provider} authorization URL`,
    `Copy ${provider} authorization URL`,
    `Route ${provider} threads`,
  ]),
  "Default Dockerfile",
  "Working directory: /",
  "Agents in this project, and nowhere else.",
  "Agents in its project, and nowhere else.",
  ...["Active", "Paused", "Active, Paused"].flatMap((statuses) => [`Status: ${statuses}`, `Filters: Status: ${statuses}`]),
  ...[1, 2, 3].flatMap((slot) =>
    [
      "Empty", "Open in split", "Copy link", "New thread in environment", "Pin", "Mark read / unread", "Notify parent",
      "Rename", "Regenerate title", "Move to section", "Archive", "Delete", "Reply to threads", "Notifications",
    ].map((title) => `Row action ${slot}: ${title}`),
  ),
  ...["Pinned", "Threads", "Personal", "Unknown machine", "No machine"].map((group) => `${group} — contains a thread open in split`),
];

/**
 * Labels that wrap a free value in a few common words (#375), the texts
 * never shown, and a person's or an agent's words of the same frames: no
 * template reads them.
 */
const LEFT_OUT: readonly string[] = [
  "In project Studio",
  "In project settings",
  "feat/login (3 threads)",
  "Archived (2 threads)",
  "Filters: by date",
  "Clear Model",
  "Clear the cache",
  "GitHub in this thread",
  "Errors in this thread",
  "GitHub in Studio",
  "GitHub needs more access",
  "search_issues on for agents",
  "Name of Work",
  "Name of the file",
  "New OpenRouter account",
  "New user account",
  "OpenRouter API key",
  "Set the OpenAI API key",
  "Large CPU",
  "High CPU",
  "Large memory MiB",
  "Python Dockerfile",
  "Update Dockerfile",
  "Python Modal image ID",
  "Python source",
  "Trusted source",
  // A working directory that is no path, and the pieces bb never shows alone.
  "Working directory: clean",
  "Skipped: Already connected.",
  "Imported 2. Skipped: Already connected.",
  "Claude requests are sent to the pool on studio.local:38886.",
  "Invalid data invalid stored data",
  "OAuth · ChatGPT",
  // The text an automation writes into the composer is the person's prompt.
  'Edit the bb automation "Nightly" (ID aut_1) in project prj_1. I want to',
  // From the review of the plan: an agent's words of the frames left for #375.
  "Add an API key for CI",
  "Use an API key for local testing",
  "All projects but one failed",
  "All projects but Research and 2 more",
  "Filters: Projects: QA, bb; Status: Active",
  // A plugin's own row action, also one with bb's words in its title; the mini-maps' hints outside their places.
  "Row action 2: Deploy to staging",
  "Row action 3: Team · Retry",
  "Fix the login bug — open in split",
  "Fix the login bug — open in split; Thread needs user input",
  "Roadmap — contains a thread open in split",
  "QA · off until turned on",
  "github-mcp-server 0.9.1 · protocol 2025-06-18 · 42 tools",
  "Large · 2 CPU · 4096 MiB",
];

/** Labels that lead with a free name before bb's words: "Project: {name}" reads them as on main. */
const PROJECT_LEADS: readonly string[] = [
  "Project: SDK — open in split",
  "Project: SDK — open in split; Retry",
  "Project: SDK — contains a thread open in split",
  "Project: SDK · off until turned on",
  "Project: SDK · protocol 2025-03-26 · 2 tools",
  "Project: SDK · 2 CPU · 512 MiB",
];

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** A thread's row in the sidebar (bb 0.52 thread-list) with the split mini-map in its trailing indicator. */
const threadRow = (title: string, split: string) =>
  `<div data-sidebar-rename-row=""><span class="relative flex min-w-0 flex-1">` +
  `<a href="/threads/t1" data-sidebar-thread-id="t1" data-sidebar-rename-anchor="" aria-label="Open ${escape(title)}" class="absolute inset-0"></a>` +
  `<span class="contents"><span class="pointer-events-none relative flex min-w-0 items-center">` +
  `<span class="bb-thread-title" title="${escape(title)}"><span class="truncate whitespace-pre">${escape(title)}</span></span></span></span></span>` +
  `<span class="absolute inset-0 flex items-center justify-center"><span data-sidebar-thread-trailing-indicator="">` +
  `<svg id="threadMap" role="img" aria-label="${escape(split)}"></svg></span></span></div>`;

/** The header of a section a person named, or of bb's own "Pinned", with the split mini-map of a folded group. */
const sectionHeader = (name: string, id: string, own = false) =>
  `<div data-sidebar-sticky-group="" data-sidebar-rename-row=""${own ? "" : ` data-sidebar-section-id="${id}"`}>` +
  `<div role="button" data-sidebar="group-label"><span><span title="${escape(name)}">${escape(name)}</span></span>` +
  `<span><svg id="${id}-map" role="img" aria-label="${escape(name)} — contains a thread open in split"></svg></span></div></div>`;

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

describe("labels of the automations, thread list, MCP gateway, Modal, bb harness and Account Pooler apps (#273, tier 2, part 3)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);
    const same = SAME_AS_ENGLISH[locale] ?? [];

    it(`${locale}: reads each label by its template, names, paths and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const translated = translate(english) ?? english;
        if (same.includes(english)) {
          expect(translated, english).toBe(english);
          continue;
        }
        expect(templates.match(english)?.template, english).toBe(template);
        expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: names a row action's slot by bb's own action, a plugin's stays English`, () => {
      const archive = translate("Row action 1: Archive")!;
      expect(archive).toContain(dictionary.Archive!);
      expect(archive).toContain("1");
      expect(translate("Row action 3: Empty")).toContain(dictionary.Empty!);
    });

    it(`${locale}: reads the sidebar's split mini-maps by their places, the title or the section as written`, () => {
      const hints = nameHintsFor(locale)!;
      const start = (markup: string) => {
        document.body.innerHTML = markup;
        translator = new Translator({ dictionary: dictionaryFor(locale), templates, nameHints: hints, context: contextFor(locale), rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
        translator.start();
      };
      const map = (id: string) => document.getElementById(id)!.getAttribute("aria-label")!;
      const open = hints.translate("thread", "Fix the login bug — open in split", "Fix the login bug")!;
      start(threadRow("Fix the login bug", "Fix the login bug — open in split"));
      expect(map("threadMap")).toBe(open);
      expect(open).toContain("Fix the login bug");
      expect(open).not.toBe("Fix the login bug — open in split");
      translator!.stop();
      // The row's status after "; " is bb's label, translated.
      start(threadRow("Fix the login bug", "Fix the login bug — open in split; Thread needs user input"));
      expect(map("threadMap")).toContain("Fix the login bug");
      expect(map("threadMap")).toContain(dictionary["Thread needs user input"]!);
      translator!.stop();
      // A title that reads like the hint with a status is the title, whole (review round 1).
      const title = "Settings — open in split; Retry";
      start(threadRow(title, `${title} — open in split`));
      expect(map("threadMap").startsWith(title)).toBe(true);
      expect(map("threadMap")).toBe(open.replace("Fix the login bug", title));
      translator!.stop();
      // A section a person named keeps its name; bb's own group takes its exact entry.
      start(sectionHeader("Roadmap", "s1") + sectionHeader("Pinned", "pinned", true));
      expect(map("s1-map")).toBe(hints.translate("group", "Roadmap — contains a thread open in split", "Roadmap"));
      expect(map("s1-map")).toContain("Roadmap");
      expect(map("s1-map")).not.toContain("contains a thread");
      expect(map("pinned-map")).toBe(dictionary["Pinned — contains a thread open in split"]);
    });

    it(`${locale}: reads a section's split mini-map again when its name comes back after a rename (review round 2)`, async () => {
      const hints = nameHintsFor(locale)!;
      const map = (id: string) => document.getElementById(id)!.getAttribute("aria-label")!;
      const settle = async () => {
        await Promise.resolve();
        translator!.flush();
      };
      // A section a person named, and one a person named like bb's own group.
      for (const name of ["Roadmap", "Threads"]) {
        document.body.innerHTML = sectionHeader(name, "s1").replace(` aria-label="${name} — contains a thread open in split"`, "");
        translator = new Translator({ dictionary: dictionaryFor(locale), templates, nameHints: hints, context: contextFor(locale), rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
        translator.start();
        // While the name is being edited, bb shows an input in its place; the mini-map comes then.
        const holder = document.querySelector('[data-sidebar-section-id="s1"] span[title]')!.parentElement!;
        holder.innerHTML = `<input value="${name}">`;
        document.getElementById("s1-map")!.setAttribute("aria-label", `${name} — contains a thread open in split`);
        await settle();
        // The rename given up: the name returns, the hint stays as it is.
        holder.innerHTML = `<span title="${name}">${name}</span>`;
        await settle();
        expect(map("s1-map"), name).toBe(hints.translate("group", `${name} — contains a thread open in split`, name));
        expect(map("s1-map"), name).toContain(name);
        if ((dictionary.Threads ?? "Threads") !== "Threads") expect(map("s1-map"), name).not.toBe(dictionary["Threads — contains a thread open in split"]);
        // Renamed: bb writes the new name into the title and the hint.
        holder.firstElementChild!.setAttribute("title", "Backlog");
        holder.firstElementChild!.textContent = "Backlog";
        document.getElementById("s1-map")!.setAttribute("aria-label", "Backlog — contains a thread open in split");
        await settle();
        expect(map("s1-map"), name).toBe(hints.translate("group", "Backlog — contains a thread open in split", "Backlog"));
        translator.stop();
        translator = null;
      }
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["Agents in Settings, and nowhere else.", "Settings"],
        ["Threads that use this account switch to Default.", "Default"],
      ] as const) {
        const translated = translate(english) ?? english;
        expect(translated, english).toContain(name);
        if (dictionary[name] !== undefined && dictionary[name] !== name) expect(translated, english).not.toContain(dictionary[name]!);
      }
    });

    it(`${locale}: keeps an MCP connection's name whole in its sign-in button, also one that reads like bb harness's (review round 2)`, () => {
      for (const name of ["Studio again", "another QA account"]) {
        const english = `Sign in to ${name}`;
        expect(templates.match(english)?.template, english).toBe("Sign in to {name}");
        expect(translate(english), english).toContain(name);
      }
    });

    it(`${locale}: keeps a message that is none of bb's, and translates one of bb's`, () => {
      expect(translate(`Failed to run automation: ${ERROR}`)).toContain(ERROR);
      const own = translate("Failed to update automation: Permission denied")!;
      expect(own).toContain(dictionary["Permission denied"]!);
      expect(own).not.toContain("Permission denied");
    });

    it(`${locale}: has an exact entry for each value bb puts in the slots it excludes`, () => {
      for (const english of EXACT_PER_VALUE) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(dictionary[english], english).not.toBe(english);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: leaves the labels of #375 and the texts never shown as written`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
    });

    it(`${locale}: leaves a label that leads with "Project: " to "Project: {name}", as on main (review round 1)`, () => {
      for (const english of PROJECT_LEADS) expect(templates.match(english)?.template, english).toBe("Project: {name}");
    });
  }
});
