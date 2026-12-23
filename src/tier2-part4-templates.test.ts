// @vitest-environment jsdom
/**
 * The labels that bb 0.52.0's remaining built-in plugin apps build from a
 * template literal (#273, tier 2, part 4: connect, side chat, Tailscale,
 * the worktree picker, the Prompt Library, the PDF viewer, the ACP
 * registry, Codex's goal, navigation, the checkout picker, Monaco, the
 * skills library, concurrency limit, push notifications, browser
 * automation), and the Modal plugin's container "Image" (#407). Each
 * template is matched by a label bb builds, names and counts come out as
 * bb wrote them, a `{message}` that is none of bb's stays as written, the
 * exact entries per value are there, the frames left for #375 and a
 * label led by a free name stay English, a prompt's own words in the
 * Prompt Library stay as written, and "Image" reads as a container image
 * only inside the Modal plugin.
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
  // bb connect
  ["Copy share URL for port {n}", "Copy share URL for port 5173", ["5173"]],
  ["Revoke all ({n}) shared ports on {name}", "Revoke all (3) shared ports on studio-mac", ["3", "studio-mac"]],
  [
    "Your {name} account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone.",
    "Your getbb.app account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone.",
    ["getbb.app"],
  ],
  ["· {n} viewing remotely", "· 2 viewing remotely", ["2"]],
  // Side chat
  ["Failed to send to main thread: {message}", `Failed to send to main thread: ${ERROR}`, [ERROR]],
  ["Failed to start side chat: {message}", `Failed to start side chat: ${ERROR}`, [ERROR]],
  // Tailscale
  [
    "Gives bb a private HTTPS address at {name}. Only devices on your tailnet can open it.",
    "Gives bb a private HTTPS address at studio.tail1234.ts.net. Only devices on your tailnet can open it.",
    ["studio.tail1234.ts.net"],
  ],
  // The worktree picker
  [
    "Give this thread its own worktree of {name}, started from that repository's default branch and named like the thread's branch, instead of the shared folder",
    "Give this thread its own worktree of packages/api, started from that repository's default branch and named like the thread's branch, instead of the shared folder",
    ["packages/api"],
  ],
  // The Prompt Library
  ["History unavailable: {message}", `History unavailable: ${ERROR}`, [ERROR]],
  ["Starred {n}m ago", "Starred 5m ago", ["5"]],
  ["Starred {n}h ago", "Starred 3h ago", ["3"]],
  ["Starred {n}d ago", "Starred 12d ago", ["12"]],
  ["Used {n}m ago", "Used 5m ago", ["5"]],
  ["Used {n}h ago", "Used 3h ago", ["3"]],
  ["Used {n}d ago", "Used 1d ago", ["1"]],
  // The PDF viewer, the ACP registry
  ["PDF request failed with status {n}.", "PDF request failed with status 404.", ["404"]],
  ["The registry could not be reached: {message}", `The registry could not be reached: ${ERROR}`, [ERROR]],
  ["Showing a saved copy. The registry could not be reached: {message}", `Showing a saved copy. The registry could not be reached: ${ERROR}`, [ERROR]],
  // Codex's goal: bb writes the counts with `toLocaleString`.
  ["{n} tokens", "12,345 tokens", ["12,345"]],
  ["{n} tokens", "800 tokens", ["800"]],
  ["{n} / {n2} tokens", "12,345 / 50,000 tokens", ["12,345", "50,000"]],
  // Navigation: the More button with the Tasks panel hidden.
  ["More, Tasks: {n} open task|More, Tasks: {n} open tasks", "More, Tasks: 3 open tasks", ["3"]],
  ["More, Tasks: {n} open task|More, Tasks: {n} open tasks", "More, Tasks: 1 open task", ["1"]],
];

/** Labels that read the same as English in a language: Spanish and Portuguese write "tokens" as English does. */
const SAME_AS_ENGLISH: Partial<Record<DictionaryLocale, readonly string[]>> = {
  es: ["12,345 tokens", "800 tokens", "12,345 / 50,000 tokens"],
  "pt-BR": ["12,345 tokens", "800 tokens", "12,345 / 50,000 tokens"],
};

/** Every language's own words for some of them: plural forms, word order. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "12,345 tokens": "12,345 токенов",
    "1 / 2 tokens": "1 / 2 токена",
    "More, Tasks: 2 open tasks": "Ещё, Задачи: 2 открытые задачи",
    "Starred 5m ago": "Добавлен в избранное 5 мин назад",
    "Checkout blocked by an in-progress rebase": "Переключение заблокировано незавершённым ребейзом",
    "Filters: Type: Included in plugin, User": "Фильтры: Тип: Входит в состав плагина, пользовательские",
  },
  de: {
    "800 tokens": "800 Tokens",
    "Used 1d ago": "Verwendet vor 1 Tag",
    "Used 4d ago": "Verwendet vor 4 Tagen",
    "Finish or abort the merge to change branches.": "Schließe den Merge ab oder brich ihn ab, um den Branch zu wechseln.",
  },
  es: {
    "More, Tasks: 1 open task": "Más, Tareas: 1 tarea abierta",
    "Starred 3h ago": "Destacado hace 3 h",
  },
  ja: {
    "800 tokens": "800トークン",
    "Filters: Type: BB Official, User": "フィルター：種類：BB Official、ユーザー",
  },
  uk: {
    "2 tokens": "2 токени",
    "Used 5m ago": "Використано 5 хв тому",
  },
  ko: {
    "800 tokens": "토큰 800개",
    "Finish or abort the rebase to change branches.": "브랜치를 변경하려면 리베이스를 마치거나 중단하세요.",
  },
  "pt-BR": {
    "1 / 2 tokens": "1 / 2 tokens",
    "Starred 1d ago": "Marcado com estrela há 1 d",
  },
  "zh-CN": {
    "800 tokens": "800 个 token",
    "Docs, open in split": "文档，已在分屏中打开",
  },
  "zh-TW": {
    "Checkout blocked by an in-progress rebase": "進行中的 rebase 阻止了簽出",
    "Used 3h ago": "使用：3 小時前",
  },
};

const OPERATIONS = ["merge", "rebase", "cherry-pick", "revert", "operation"];
const PANELS = ["Automations", "Skills", "GitHub", "Docs", "Tasks", "Storage & retention"];
const TYPES = ["Included in plugin", "BB Official", "User"];
/** The skills library's filter by type: every choice of the three, in bb's order. */
const TYPE_FILTERS = [1, 2, 3, 4, 5, 6, 7].map((mask) => `Type: ${TYPES.filter((_, index) => mask & (1 << index)).join(", ")}`);

/** Exact entries for the values bb puts in the slots of the shapes it excludes. */
const EXACT_PER_VALUE: readonly string[] = [
  "QR code to install bb on iPhone",
  "QR code to install bb on Android",
  ...OPERATIONS.flatMap((operation) => [
    `Checkout blocked by an in-progress ${operation}`,
    `Finish or abort the ${operation} to change branches.`,
  ]),
  ...PANELS.map((panel) => `${panel} panel options`),
  ...["New thread", ...PANELS].map((item) => `${item}, open in split`),
  "Use a whole number from 0 to 10000, or leave blank.",
  "Test sent to connected desktop clients with notification permission.",
  "Test sent to connected web clients with notification permission.",
  "Live view of Headless browser",
  "Last view of Headless browser",
  "Starred just now",
  "Used just now",
  ...[1, 2, 3, 4, 5].map((level) => `Monaco: fold level ${level}`),
  ...TYPE_FILTERS.flatMap((filter) => [filter, `Filters: ${filter}`]),
];

/**
 * Labels that wrap a free value in a few common words (#375), those led by
 * one, the texts never shown or shown outside the page, and a person's or
 * an agent's words of the same frames: no template reads them.
 */
const LEFT_OUT: readonly string[] = [
  "Use feature/login",
  "Use the new parser",
  "Failed to load https://bb.local/plugins/monaco/editor.css",
  "Failed to load the config",
  "Rendering report.pdf",
  "Rendering the chart",
  "Runs npx @acme/agent",
  "Runs every night",
  "Live view of Dashboard",
  "Last view of Dashboard",
  "studio-mac, 2 shared ports",
  "Studio is offline. Showing last update.",
  "The build failed. Showing last update.",
  'Delete memory “deploy steps”?',
  "Edit annotation 3",
  "More, Docs: 2 drafts",
  "More, Deploys: 1 failing, Tasks: 2 open tasks",
  "Type: Python",
  "Filters: Type: User, Custom",
  // A Codex goal's other unit and a count of anything else stay as they were.
  "1.2M tokens",
];

/** Labels led by a free name before bb's words: "Project: {name}" reads them as on main (review round 1). */
const PROJECT_LEADS: readonly string[] = [
  "Project: SDK, 2 shared ports",
  "Project: SDK Showing last update.",
  "Project: SDK: an account usage window is at least 95% used.",
];

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

function start(locale: DictionaryLocale, markup: string) {
  document.body.innerHTML = markup;
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    nameHints: nameHintsFor(locale),
    context: contextFor(locale),
    rows: rowsFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
}

const byId = (id: string) => document.getElementById(id)!;

/** The Modal plugin's composer picker (`sr`): its menu, a portal of the plugin's, with the heading "Image". */
const modalMenu = (plugin = "environment-modal-sandbox") =>
  `<div data-bb-plugin="${plugin}" role="menu"><div id="preset-heading">Size preset</div>` +
  `<div role="menuitem"><span>Small · 2 CPU · 4096 MiB</span></div><div role="separator"></div>` +
  `<div id="image-heading">Image</div><div role="menuitem"><span>Default</span></div></div>`;

/** The Modal plugin's settings (`lr`): the image picker's button, its `aria-label` "Image". */
const modalSettings = (plugin = "environment-modal-sandbox") =>
  `<div data-bb-plugin="${plugin}"><button id="image-button" type="button" aria-label="Image"><span>Default</span></button></div>`;

/** A row of the Prompt Library's list (`ft`): the prompt's title and text, then bb's meta. */
const promptRow = (title: string, text: string, meta: string) =>
  `<div data-bb-plugin="bb--prompt-library"><div role="option" aria-selected="false" class="group relative flex">` +
  `<button type="button" class="flex min-w-0 flex-1 flex-col items-start">` +
  `<span id="prompt-title" class="w-full truncate font-medium"><span class="w-full truncate text-foreground">${escape(title)}</span></span>` +
  `<span id="prompt-text" class="w-full truncate text-foreground">${escape(text)}</span>` +
  `<span id="prompt-meta" class="w-full truncate text-2xs text-subtle-foreground">${escape(meta)}</span></button>` +
  `<button type="button" id="star" aria-label="Unstar" title="Unstar"></button></div></div>`;

/**
 * The Prompt Library's preview (`bt`): the starred prompt's title in the
 * button "Edit title" (`Vt`), the prompt as the SDK's Markdown, and bb's meta
 * in the footer.
 */
const promptPreview = (title: string, text: string, meta: string) =>
  `<div data-bb-plugin="bb--prompt-library"><div class="flex min-h-0 min-w-0 flex-1 flex-col" aria-label="Prompt preview" role="region">` +
  `<div class="border-b border-border px-1 py-1"><button type="button" id="preview-back" class="flex items-center gap-1 rounded px-2 py-1 text-xs">Back</button></div>` +
  `<div class="border-b border-border px-3 py-2"><button type="button" id="edit-title" aria-label="Edit title" class="flex w-full items-center gap-2 rounded text-left text-sm font-medium">` +
  `<span id="preview-title" class="min-w-0 flex-1 truncate">${escape(title)}</span></button></div>` +
  `<div class="min-h-0 flex-1 overflow-y-auto px-3 py-2"><div data-markdown-preview class="text-sm"><p id="preview-text">${escape(text)}</p></div></div>` +
  `<div class="flex items-center gap-2 border-t border-border px-3 py-1.5"><span id="preview-meta" class="min-w-0 flex-1 truncate text-xs text-subtle-foreground">${escape(meta)}</span></div>` +
  `</div></div>`;

describe("labels of bb 0.52.0's remaining built-in plugin apps (#273, tier 2, part 4)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);

    it(`${locale}: reads each label by its template, names and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const translated = translate(english) ?? english;
        expect(templates.match(english)?.template, english).toBe(template);
        if ((SAME_AS_ENGLISH[locale] ?? []).includes(english)) {
          expect(translated, english).toBe(english);
          continue;
        }
        expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["Revoke all (2) shared ports on Settings", "Settings"],
        ["Give this thread its own worktree of Docs, started from that repository's default branch and named like the thread's branch, instead of the shared folder", "Docs"],
      ] as const) {
        const translated = translate(english) ?? english;
        expect(translated, english).toContain(name);
        if (dictionary[name] !== undefined && dictionary[name] !== name) expect(translated, english).not.toContain(dictionary[name]!);
      }
    });

    it(`${locale}: keeps a message that is none of bb's, and translates one of bb's`, () => {
      expect(translate(`Failed to start side chat: ${ERROR}`)).toContain(ERROR);
      const own = translate("Failed to send to main thread: Permission denied")!;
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

    it(`${locale}: leaves the labels of #375, those led by a free name and the texts never shown as written`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
    });

    it(`${locale}: leaves a label that leads with "Project: " to "Project: {name}", as on main (review round 1)`, () => {
      for (const english of PROJECT_LEADS) expect(templates.match(english)?.template, english).toBe("Project: {name}");
    });

    it(`${locale}: reads the provider tab's warning only by the place usage-tab, the name as written (review round 1)`, () => {
      const hints = nameHintsFor(locale)!;
      for (const percent of [80, 95]) {
        const english = `Claude Code: an account usage window is at least ${percent}% used.`;
        expect(templates.match(english), english).toBeNull();
        const translated = hints.translate("usage-tab", english, "Claude Code");
        expect(translated, english).not.toBeNull();
        expect(translated, english).toContain("Claude Code");
        expect(translated, english).toContain(String(percent));
        // Another place, or another name than the tab's, reads none.
        expect(hints.translate("group", english, "Claude Code"), english).toBeNull();
        expect(hints.translate("usage-tab", english, "Codex"), english).toBeNull();
      }
      expect(hints.translate("usage-tab", "Codex: an account usage window is at least 90% used.", "Codex")).toBeNull();
    });

    it(`${locale}: keeps a prompt's own words in the Prompt Library's list, and translates bb's meta beside them`, () => {
      start(locale, promptRow("Starred 3m ago", "500 tokens", "Starred 3m ago"));
      expect(byId("prompt-title").textContent).toBe("Starred 3m ago");
      expect(byId("prompt-text").textContent).toBe("500 tokens");
      expect(byId("prompt-meta").textContent).toBe(translate("Starred 3m ago"));
      expect(byId("prompt-meta").textContent).not.toBe("Starred 3m ago");
      expect(byId("star").getAttribute("aria-label")).toBe(dictionary.Unstar ?? "Unstar");
    });

    it(`${locale}: keeps a prompt's own title in the Prompt Library's preview as in its list, and translates bb's labels around it`, () => {
      start(
        locale,
        promptRow("Starred 3m ago", "500 tokens", "Starred 3m ago") +
          promptPreview("Starred 3m ago", "500 tokens", "Starred 3m ago"),
      );
      expect(byId("prompt-title").textContent).toBe("Starred 3m ago");
      expect(byId("preview-title").textContent).toBe("Starred 3m ago");
      expect(byId("preview-text").textContent).toBe("500 tokens");
      expect(byId("preview-meta").textContent).toBe(translate("Starred 3m ago"));
      expect(byId("preview-meta").textContent).not.toBe("Starred 3m ago");
      expect(byId("edit-title").getAttribute("aria-label")).toBe(dictionary["Edit title"] ?? "Edit title");
      expect(dictionary["Edit title"], locale).toBeDefined();
    });

    it(`${locale}: reads the Modal plugin's "Image" as a container image in its picker and its settings (#407)`, () => {
      const general = dictionary.Image ?? "Image";
      const own = contextFor(locale)?.resolve("Image", {
        ancestorAriaLabels: () => [],
        siblingTexts: () => [],
        settingsSection: () => null,
        timelineRowPart: () => null,
        siblingIcons: () => [],
        inMarkup: () => false,
        plugin: () => "environment-modal-sandbox",
      });
      // A language whose general "Image" is a picture has an entry of its own; one word for both needs none.
      const image = own ?? general;
      if (["ru", "uk", "de", "ja", "zh-CN", "zh-TW"].includes(locale)) {
        expect(own, locale).toBeDefined();
        expect(own, locale).not.toBe(general);
      } else {
        expect(own, locale).toBeUndefined();
      }
      start(
        locale,
        modalMenu() + modalSettings() +
          // bb's general "Image": an image's fallback alt in a message's Markdown is a picture.
          `<div><span id="general">Image</span></div>` +
          // Another plugin's part of the page inside the Modal plugin's is that plugin's.
          `<div data-bb-plugin="environment-modal-sandbox"><div data-bb-plugin="docs"><span id="nested">Image</span></div></div>`,
      );
      expect(byId("image-heading").textContent).toBe(image);
      expect(byId("image-button").getAttribute("aria-label")).toBe(image);
      expect(byId("preset-heading").textContent).toBe(dictionary["Size preset"]);
      expect(byId("general").textContent).toBe(general);
      expect(byId("nested").textContent).toBe(general);
    });
  }
});
