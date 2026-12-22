// @vitest-environment jsdom
/**
 * The labels of a thread's screen that bb 0.52.0 builds from a template
 * literal (#273, tier 1, the first slice): the queued messages, the send
 * button and the prompt cache card, the timeline's previews and files, the
 * background work and the workflows, the composer's model menu and
 * attachments, the thread search palette and the panel's tabs. Each has a
 * template in every language; the names, the counts and bb's own labels in
 * a slot come out as the tests say.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

/** A label bb builds, the parts of it that must come out as bb wrote them, and bb's English words that must not. */
interface Label {
  readonly english: string;
  readonly keep: readonly string[];
  readonly words: readonly string[];
}

const NAME = "Fix the login bug";
const FILE = "src/app/main.ts";

/** bb 0.52.0's labels, one or two per template (the helper and the bundle where bb builds them in the comment). */
const LABELS: readonly Label[] = [
  // QueuedMessagesList: the row's buttons (`a+1`), its sender and attachments.
  { english: "Change when queued message 2 sends", keep: ["2"], words: ["queued message", "sends"] },
  { english: "Delete queued message 2", keep: ["2"], words: ["Delete", "queued"] },
  { english: "Edit queued message 2", keep: ["2"], words: ["Edit ", "queued"] },
  { english: "Editing queued message 2", keep: ["2"], words: ["Editing", "queued"] },
  { english: "Reorder queued message 2", keep: ["2"], words: ["Reorder", "queued"] },
  { english: "Send queued message 2 now", keep: ["2"], words: ["Send", "queued"] },
  { english: "Steer queued message 2 when ready", keep: ["2"], words: ["Steer", "when ready"] },
  { english: "Queued message 2 actions", keep: ["2"], words: ["Queued", "actions"] },
  { english: `From ${NAME}`, keep: [NAME], words: ["From "] },
  { english: "3 attachments", keep: ["3"], words: ["attachments"] },
  // The toast after a send time changes and the dialog's time zone (`rt`, `Je`, `Ye`).
  { english: "Sending today at 5:30 PM", keep: ["5:30 PM"], words: ["Sending", "today"] },
  { english: "Sending tomorrow at 17:30", keep: ["17:30"], words: ["Sending", "tomorrow"] },
  { english: "Sending Dec 5 at 5:30 PM", keep: ["Dec 5", "5:30 PM"], words: ["Sending", " at "] },
  { english: "Local time · Europe/Berlin", keep: ["Europe/Berlin"], words: ["Local time"] },
  { english: "Local time · Europe/Berlin (CET)", keep: ["Europe/Berlin", "CET"], words: ["Local time"] },
  // thread-detail: the prompt cache card and the send button (`vQ`, `bQ`), the count as Intl's compact notation writes it.
  { english: "Compact 950 tokens before sending", keep: ["950"], words: ["Compact ", "before sending"] },
  { english: "Compact 12k tokens before sending", keep: ["12k"], words: ["Compact ", "before sending"] },
  { english: "Keep all 1m tokens of history", keep: ["1m"], words: ["Keep all", "of history"] },
  { english: "Compact 48k", keep: ["48k"], words: ["Compact "] },
  { english: "Compact 48k tokens, then send (Enter)", keep: ["48k"], words: ["Compact ", "then send"] },
  { english: "Send with all 48k tokens.", keep: ["48k"], words: ["Send with"] },
  { english: "Prompt cache expired: compacting 48k tokens before sending", keep: ["48k"], words: ["Prompt cache expired", "compacting"] },
  { english: "Prompt cache expired: keeping all 48k tokens", keep: ["48k"], words: ["Prompt cache expired", "keeping"] },
  { english: "The next send keeps all 48k tokens. Click to compact first", keep: ["48k"], words: ["next send", "Click"] },
  {
    english: "The prompt cache expired. The next send compacts 48k tokens first. Click to keep full history",
    keep: ["48k"],
    words: ["prompt cache", "Click"],
  },
  {
    english:
      "This thread sat idle past its prompt cache, so your next message re-processes all 48k tokens, which is slower and costs more.",
    keep: ["48k"],
    words: ["sat idle", "costs more"],
  },
  // A plugin's form for the agent's request (`Q` of the pending interaction) and its loading.
  { english: "Asked by the agent through Tasks", keep: ["Tasks"], words: ["Asked by"] },
  { english: "Requested by Tasks", keep: ["Tasks"], words: ["Requested by"] },
  { english: "Loading the Tasks form", keep: ["Tasks"], words: ["Loading the", "Tasks form"] },
  { english: "Waiting for Tasks to load.", keep: ["Tasks"], words: ["Waiting for", "to load"] },
  { english: "Tasks didn't load.", keep: ["Tasks"], words: ["didn't load"] },
  // Workflows and background work (`zX`, `RX`, `tZ`, `iZ`, `$X`).
  { english: "Collapse workflow Release 0.12", keep: ["Release 0.12"], words: ["Collapse workflow"] },
  { english: "Workflow: Release 0.12", keep: ["Release 0.12"], words: [] },
  { english: "Collapse 3 workflows", keep: ["3"], words: ["Collapse", "workflows"] },
  { english: "3 workflows running. Show all", keep: ["3"], words: ["running", "Show all"] },
  { english: "2/5 agents", keep: ["2/5"], words: ["agents"] },
  { english: "Background agent: Explore the repo", keep: ["Explore the repo"], words: ["Background agent"] },
  { english: "Background agent: Explore the repo · Model sonnet", keep: ["Explore the repo", "sonnet"], words: ["Background agent", "· Model "] },
  { english: "Background command: npm run dev", keep: ["npm run dev"], words: ["Background command"] },
  { english: "Background script: build.sh", keep: ["build.sh"], words: ["Background script"] },
  { english: "Stop background agent: Explore the repo", keep: ["Explore the repo"], words: ["Stop", "background"] },
  { english: "Stop background command: npm run dev", keep: ["npm run dev"], words: ["Stop", "background"] },
  { english: "Stop background script: build.sh", keep: ["build.sh"], words: ["Stop", "background"] },
  { english: "What Explore the repo is doing", keep: ["Explore the repo"], words: ["What", "is doing"] },
  { english: "Model: sonnet", keep: ["sonnet"], words: ["Model:"] },
  { english: "Running mcp__tasks__create", keep: ["mcp__tasks__create"], words: ["Running"] },
  // The to-do card and the plan's row (`jX`, `xp`).
  { english: "To-do list: 2 of 5 items complete", keep: ["2", "5"], words: ["To-do list", "complete"] },
  { english: "3/5 complete", keep: ["3/5"], words: ["complete"] },
  { english: "2/5 steps done", keep: ["2/5"], words: ["steps done"] },
  // The queue's status in the composer (`jZ`, `MZ`), the time as plugin-frontend `a_` writes it.
  { english: "Retry failed turn from Dec 5 5:30 PM", keep: ["Dec 5 5:30 PM"], words: ["Retry failed turn"] },
  { english: "Scheduled for 5:30 PM", keep: ["5:30 PM"], words: ["Scheduled for"] },
  { english: "Scheduled for Tomorrow 5:30 PM", keep: ["5:30 PM"], words: ["Scheduled for", "Tomorrow"] },
  { english: "Tomorrow 5:30 PM", keep: ["5:30 PM"], words: ["Tomorrow"] },
  { english: "Held by Tasks · Waiting for a reviewer", keep: ["Tasks", "Waiting for a reviewer"], words: ["Held by"] },
  { english: "Waiting for studio-mac to be ready", keep: ["studio-mac"], words: ["Waiting for", "to be ready"] },
  { english: "Ownership changed for 3 threads", keep: ["3"], words: ["Ownership changed"] },
  { english: "Show 12 more lines", keep: ["12"], words: ["Show", "more lines"] },
  // A long output's preview (`tH`), the count as toLocaleString writes it.
  { english: "Preview of 12,345 characters. The full output loads when this finishes.", keep: ["12,345"], words: ["Preview of", "full output"] },
  {
    english: "Preview of 12,345 characters. The full output exceeds the detail response limit.",
    keep: ["12,345"],
    words: ["Preview of", "full output"],
  },
  {
    english: "Preview of 12,345 characters. The full output is no longer available because its retention period ended.",
    keep: ["12,345"],
    words: ["Preview of", "full output"],
  },
  { english: "Loading the full output (12,345 characters)…", keep: ["12,345"], words: ["Loading", "full output"] },
  { english: "Failed to load the full output (12,345 characters).", keep: ["12,345"], words: ["Failed", "full output"] },
  { english: "37 characters", keep: ["37"], words: ["characters"] },
  // Images and files in the timeline and the Git plugin's diff (TimelineFileDiffBlock, FilePreview).
  { english: "Generated image: cat.png", keep: ["cat.png"], words: ["Generated image"] },
  { english: "Viewed image: cat.png", keep: ["cat.png"], words: ["Viewed image"] },
  { english: "Open image preview: cat.png", keep: ["cat.png"], words: ["Open image preview"] },
  { english: "Open cat.png in full screen preview", keep: ["cat.png"], words: ["Open", "full screen"] },
  { english: `Copy path for ${FILE}`, keep: [FILE], words: ["Copy path"] },
  { english: `Open ${FILE} in editor`, keep: [FILE], words: ["Open", "in editor"] },
  { english: `${FILE} has no changes to expand`, keep: [FILE], words: ["has no changes"] },
  { english: "cat.png image preview", keep: ["cat.png"], words: ["image preview"] },
  { english: "Open with Markdown PRO", keep: ["Markdown PRO"], words: ["Open with"] },
  { english: "Open in VS Code", keep: ["VS Code"], words: ["Open in"] },
  { english: "Open in editor (⌘ E)", keep: ["⌘ E"], words: ["Open in editor"] },
  // The checkout's label (`SN`) and the composer's machine.
  { english: "feature/login (empty)", keep: ["feature/login"], words: ["(empty)"] },
  { english: "Unknown checkout: path_not_found", keep: ["path_not_found"], words: ["Unknown checkout"] },
  { english: "studio-mac disconnected", keep: ["studio-mac"], words: ["disconnected"] },
  // The composer: the model menu, the microphone, attachments (thread-and-compose, workspace-route `xa`, plugin-sdk-thread-members).
  { english: "Could not load models for Codex.", keep: ["Codex"], words: ["Could not load"] },
  { english: "Codex (current thread)", keep: ["Codex"], words: ["current thread"] },
  { english: "Provider, model and reasoning (⌘ ⇧ M)", keep: ["⌘ ⇧ M"], words: ["Provider, model"] },
  { english: "Provider, model and reasoning (Ctrl + Alt + M)", keep: ["Ctrl + Alt + M"], words: ["Provider, model"] },
  { english: "Turn on Turbo to use this model", keep: ["Turbo"], words: ["Turn on", "to use this model"] },
  { english: "Turn off Turbo to use this model", keep: ["Turbo"], words: ["Turn off", "to use this model"] },
  { english: "Not available with Turbo set to Plaid", keep: ["Turbo", "Plaid"], words: ["Not available", "set to"] },
  { english: "Microphone 2", keep: ["2"], words: ["Microphone"] },
  { english: "Attachment only (3 files)", keep: ["3"], words: ["Attachment only", "files"] },
  { english: "Attachment only (cat.png)", keep: ["cat.png"], words: ["Attachment only"] },
  { english: "Failed to attach: cat.png, notes.txt", keep: ["cat.png, notes.txt"], words: ["Failed to attach"] },
  { english: "Failed to attach cat.png: quota exceeded", keep: ["cat.png", "quota exceeded"], words: ["Failed to attach"] },
  // The question card's answer field: the short label kept whole (README).
  { english: "Release answer", keep: ["Release"], words: [" answer"] },
  // The thread search palette (`ke`, `Ze`) and the command palette's servers.
  { english: "Filter and sort: All, Relevance", keep: [], words: ["Filter and sort", "Relevance"] },
  { english: "Filter and sort: Archived, Updated at, descending", keep: [], words: ["Filter and sort", "descending"] },
  { english: "Filter and sort: Active, Created at, ascending", keep: [], words: ["Filter and sort", "ascending"] },
  { english: "Updated at, descending. Sort ascending", keep: [], words: ["descending", "Sort ascending"] },
  { english: "Created at, ascending. Sort descending", keep: [], words: ["ascending", "Sort descending"] },
  { english: "Use ⌘+Enter to open in split. Use Escape to return to commands.", keep: ["⌘+"], words: ["open in split"] },
  { english: "Use Ctrl+Enter to open in split. Use Escape to return to commands.", keep: ["Ctrl+"], words: ["open in split"] },
  { english: "Switch to Home server", keep: ["Home server"], words: ["Switch to"] },
  { english: "3+ results", keep: ["3"], words: ["results"] },
  // The panel's tabs and the thread outline (ThreadSecondaryPanel, ThreadOutline, the thread details' row).
  { english: `Close ${FILE}`, keep: [FILE], words: ["Close"] },
  { english: `${FILE} tab actions`, keep: [FILE], words: ["tab actions"] },
  { english: "Terminal tab actions", keep: ["Terminal"], words: ["tab actions"] },
  { english: `Thread: ${NAME}`, keep: [NAME], words: [] },
];

/** Every language's own words for some of them: counts in their plural forms, names as written. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "Delete queued message 2": "Удалить сообщение 2 из очереди",
    "3 attachments": "3 вложения",
    "Compact 21 tokens before sending": "Сжать 21 токен перед отправкой",
    "Compact 950 tokens before sending": "Сжать 950 токенов перед отправкой",
    "Compact 12k tokens before sending": "Сжать 12k токенов перед отправкой",
    "Compact 48k": "Сжать 48k",
    "Show 12 more lines": "Показать ещё 12 строк",
    "Show 22 more lines": "Показать ещё 22 строки",
    "Scheduled for Tomorrow 5:30 PM": "Запланировано на завтра, 5:30 PM",
    "Sending tomorrow at 17:30": "Отправится завтра в 17:30",
    "Terminal tab actions": "Действия с вкладкой «Terminal»",
    "Close Terminal": "Закрыть: Terminal",
    "Question 2 answer": "Ответ на вопрос 2",
    "Collapse machine cleanup failed": "Свернуть: не удалось очистить машину",
    "Retry failed turn from Dec 5 5:30 PM": "Повторить неудавшийся ход (Dec 5 5:30 PM)",
    "Release answer": "Ответ: Release",
    "studio-mac disconnected": "Машина «studio-mac» отключена",
  },
  de: {
    "Delete queued message 2": "Nachricht 2 aus der Warteschlange löschen",
    "Compact 1 tokens before sending": "1 Token vor dem Senden komprimieren",
    "Compact 12k tokens before sending": "12k Tokens vor dem Senden komprimieren",
    "Show 1 more lines": "1 weitere Zeile anzeigen",
    "1/1 agents": "1/1 Agent",
    "1/1 steps done": "1/1 Schritt erledigt",
    "Sending Dec 5 at 5:30 PM": "Wird am Dec 5 um 5:30 PM gesendet",
    "Open in VS Code": "In VS Code öffnen",
    "Updated at, descending. Sort ascending": "Aktualisiert am, absteigend. Aufsteigend sortieren",
  },
  "zh-CN": {
    "Compact 12k tokens before sending": "发送前压缩 12k token",
    "Compact 950 tokens before sending": "发送前压缩 950 个 token",
    "3 workflows running. Show all": "3 个工作流正在运行。显示全部",
    "Local time · Europe/Berlin (CET)": "本地时间 · Europe/Berlin（CET）",
    "Not available with Turbo set to Plaid": "“Turbo”设为“Plaid”时不可用",
  },
  ja: {
    "Delete queued message 2": "キュー内のメッセージ2を削除",
    "Compact 12k tokens before sending": "送信前に12kトークンを圧縮",
    "To-do list: 2 of 5 items complete": "ToDo リスト：5件中2件完了",
    [`Open ${FILE} in editor`]: `${FILE} をエディターで開く`,
  },
  uk: {
    "Compact 21 tokens before sending": "Стиснути 21 токен перед надсиланням",
    "Compact 22 tokens before sending": "Стиснути 22 токени перед надсиланням",
    "Show 5 more lines": "Показати ще 5 рядків",
  },
  es: {
    "Compact 1 tokens, then send (Enter)": "Compactar 1 token y luego enviar (Intro)",
    "Sending today at 5:30 PM": "Se enviará hoy a las 5:30 PM",
    "Attachment only (3 files)": "Solo adjuntos (3 archivos)",
    "1/1 complete": "1/1 completado",
  },
  "pt-BR": {
    "Ownership changed for 3 threads": "A responsabilidade de 3 conversas mudou",
    "feature/login (empty)": "feature/login (vazia)",
    "1/1 steps done": "1/1 etapa concluída",
  },
  ko: {
    "Steer queued message 2 when ready": "준비되면 대기 중인 2번 메시지로 끼어들기",
    "Requested by Tasks": "Tasks 플러그인이 요청함",
    "Compact 12k tokens before sending": "보내기 전에 토큰 12k 압축",
  },
  "zh-TW": {
    "Delete queued message 2": "刪除已排入佇列的訊息 2",
    "Show 12 more lines": "再顯示 12 行",
  },
};

/** bb's own labels whose exact entries win over the templates around a name. */
const OWN_LABELS: readonly string[] = [
  "Close search",
  "Back (Esc)",
  "Collapse parent thread",
  "Host disconnected",
  "Fast mode",
  "Requested by MCP server",
  "Attachment only (1 file)",
  "1 attachment",
  "Show 1 more line",
  "Open with built-in preview",
  "Submit answer",
  "Waiting for answer",
];

/** Values bb puts in a slot that an exact entry translates in every language (`templates-excluded.json`). */
const EXACT_PER_VALUE: readonly string[] = [
  ...Array.from({ length: 9 }, (_, index) => `Choose answer ${index + 1}`),
  ...Array.from({ length: 9 }, (_, index) => `Choose visible answer ${index + 1} when bb asks a question.`),
  ...Array.from({ length: 8 }, (_, index) => `Focus chat pane ${index + 1}`),
  ...Array.from({ length: 8 }, (_, index) => `Focus chat pane ${index + 1} in reading order.`),
  ...Array.from({ length: 9 }, (_, index) => `Open thread ${index + 1}`),
  ...Array.from({ length: 9 }, (_, index) => `Open visible sidebar thread ${index + 1}.`),
  ...["create", "delete", "rename", "edit"].map((verb) => `Failed to ${verb}`),
  ...["creating", "deleting", "renaming", "editing"].map((verb) => `Interrupted while ${verb}`),
  "Permission granted for this turn",
  "Permission granted for this session",
  ...["left", "right", "top", "bottom"].flatMap((zone) => [`Split ${zone}`, `Move ${zone}`]),
  "Machine is paused",
  "Machine is pausing…",
  "Machine is resuming…",
  "Resume after bb restarted",
  "Default mode",
  "Fast mode",
  "Ultrafast mode",
];

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

describe("labels of a thread's screen around a number or a name (#273)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);

    it(`${locale}: translates each label, its names and counts as bb wrote them`, () => {
      for (const { english, keep, words } of LABELS) {
        expect(templates.match(english), english).not.toBeNull();
        // A translation that reads as bb's English (German's "Workflow: {name}") leaves the label as it is.
        const translated = translate(english) ?? english;
        for (const part of keep) expect(translated, english).toContain(part);
        for (const word of words) expect(translated, `${english}: ${word}`).not.toContain(word);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) expect(translate(english), english).toBe(expected);
    });

    it(`${locale}: reads a token count with "k" or "m" as a count of many, one form`, () => {
      const one = translate("Compact 1k tokens before sending")!;
      const many = translate("Compact 5k tokens before sending")!;
      expect(one.replace("1k", "5k")).toBe(many);
      expect(translate("Keep all 1m tokens of history")).toContain("1m");
      // A count without the suffix takes the plural form of its number.
      expect(templates.match("Compact 21 tokens before sending")?.template).toBe("Compact {n} tokens before sending");
      expect(templates.match("Compact 21k tokens before sending")?.template).toBe("Compact {n}k tokens before sending");
    });

    it(`${locale}: leaves bb's own labels to their exact entries`, () => {
      for (const english of OWN_LABELS) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(translate(english), english).toBe(dictionary[english]);
      }
      // A work summary's count is read by its own template, not as a tool's name.
      expect(templates.match("Running 2 commands")?.template).toBe("Running {n} command|Running {n} commands");
      // bb's work summary writes its counts with plain digits (thread-detail `Qu`), read as counts.
      expect(templates.match("Running 1234 commands")?.template).toBe("Running {n} command|Running {n} commands");
    });

    it(`${locale}: keeps a name that reads like a label or a template as written`, () => {
      for (const [english, name] of [
        ["From Settings", "Settings"],
        ["From Delete queued message 2", "Delete queued message 2"],
        ["Workflow: Show all", "Show all"],
        ["Open in Settings", "Settings"],
        ["Model: Default", "Default"],
        ["Switch to Show 12 more lines", "Show 12 more lines"],
      ] as const) {
        expect(translate(english) ?? english, english).toContain(name);
      }
    });

    it(`${locale}: keeps a tab's label, a branch's name and a card's title as written, also one that reads like bb's`, () => {
      // A file named "Settings" in the panel's tabs, a branch "Release" in the thread details (#349 review).
      for (const [english, name] of [
        ["Close Settings", "Settings"],
        ["Settings tab actions", "Settings"],
        ["Thread details: Release", "Release"],
        ["Collapse Running tests", "Running tests"],
        ["Close Running tests", "Running tests"],
      ] as const) {
        const translated = translate(english) ?? english;
        expect(translated, english).toContain(name);
        expect(translated, english).not.toContain(translate(name) ?? `\u0000`);
      }
      // The sort's field is one of bb's labels and is translated in the slot.
      expect(translate("Updated at, descending. Sort ascending")).toContain(translate("Updated at")!);
      expect(templates.match("Zebra stripes, descending. Sort ascending")).toBeNull();
    });

    it(`${locale}: folds bb's cards by an exact entry, never by a template around a lowercased label`, () => {
      // thread-detail `jY` and the background work's card write `Collapse ${label.toLowerCase()}`.
      for (const english of [
        "Collapse thread is archived",
        "Collapse environment unavailable",
        "Collapse machine removed",
        "Collapse machine removal in progress",
        "Collapse machine cleanup failed",
        "Collapse background agents",
        "Collapse background commands",
        "Collapse background scripts",
        "Collapse background activity",
      ]) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: reads bb's own "Question {n}" in the answer field's hint, and an agent's label whole`, () => {
      expect(templates.match("Question 2 answer")?.template).toBe("Question {n} answer");
      const field = (labels: readonly string[], at: number, id: string) =>
        `<section data-testid="user-question-banner"><div data-question-tabs="">` +
        labels.map((label, index) => `<div><button type="button" aria-pressed="${index === at}"><span>${label}</span></button></div>`).join("") +
        `</div><fieldset><textarea id="${id}" aria-label="${labels[at]} answer"></textarea></fieldset></section>`;
      document.body.innerHTML = field(["Settings", "Question 2"], 1, "second") + field(["Question 2"], 0, "first");
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, root: document.body, editorPlaceholders: [] });
      translator.start();
      expect(document.getElementById("second")!.getAttribute("aria-label")).toBe(translate("Question 2 answer"));
      // On the first question "Question 2" is the agent's short label: kept whole.
      const first = document.getElementById("first")!.getAttribute("aria-label")!;
      expect(first).toContain("Question 2");
      expect(first).toBe(templates.translate("Question 2 answer".replace("Question 2", "\uE000"))!.replace("\uE000", "Question 2"));
    });

    it(`${locale}: has an exact entry for each value bb puts in the slots it excludes`, () => {
      for (const english of EXACT_PER_VALUE) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(dictionary[english], english).not.toBe(english);
      }
      // The lead with its colon is read by the key without it (README, "Templates with numbers and names").
      for (const english of ["Permission granted for this turn:", "Permission granted for this session:"]) {
        expect(translate(english)?.startsWith(dictionary[english.slice(0, -1)]!), english).toBe(true);
      }
    });

    it(`${locale}: translates the send time in the dialog as one sentence, the time as bb wrote it`, () => {
      // QueuedMessagesList: `["Sends ", Je(at)]`, two text nodes of one paragraph.
      for (const [time, word] of [
        ["today at 5:30 PM", "today"],
        ["tomorrow at 17:30", "tomorrow"],
        ["Dec 5 at 5:30 PM", " at "],
      ] as const) {
        document.body.innerHTML = `<p class="font-medium">Sends ${time}</p>`;
        const paragraph = document.querySelector("p")!;
        paragraph.firstChild!.textContent = "Sends ";
        paragraph.append(time);
        translator = new Translator({
          dictionary: dictionaryFor(locale),
          templates,
          rows: rowsFor(locale),
          root: document.body,
          editorPlaceholders: [],
        });
        translator.start();
        const text = paragraph.textContent!;
        expect(text, time).not.toContain("Sends");
        expect(text, time).not.toContain(word);
        expect(text, time).toContain(time.includes("17:30") ? "17:30" : "5:30 PM");
        translator.stop();
        expect(paragraph.textContent).toBe(`Sends ${time}`);
        translator = null;
      }
    });
  }
});
