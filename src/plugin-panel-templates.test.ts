// @vitest-environment jsdom
/**
 * The labels that bb 0.52.0's Docs, Tasks, Git, GitHub, GitHub PR Status and
 * composer apps build from a template literal (#273, tier 2, part 2). Each
 * template is matched by a label bb builds, names, keys, paths and counts
 * come out as bb wrote them, a `{message}` that is none of bb's stays as
 * written, the exact entries per value win, and a person's or an agent's
 * words in the frames left for #375 stay English.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

/** A message no dictionary has: it passes through a `{message}` as written. */
const ERROR = "permission denied (EACCES)";

/** Each template, a label bb builds with it, and the values that must come out as bb wrote them. */
const LABELS: readonly (readonly [template: string, english: string, keep: readonly string[]])[] = [
  // Tasks
  [
    '"{name}" will be permanently removed. Any references in the task description will be removed too. This cannot be undone.',
    '"report.pdf" will be permanently removed. Any references in the task description will be removed too. This cannot be undone.',
    ["report.pdf"],
  ],
  [
    '"{name}" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach.',
    '"Fix the login bug" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach.',
    ["Fix the login bug", "bb tasks attach"],
  ],
  ["Delete folder “{name}”?", "Delete folder “Roadmap”?", ["Roadmap"]],
  ["Delete label “{name}”?", "Delete label “needs-design”?", ["needs-design"]],
  ["Folder “{name}” was already deleted.", "Folder “Roadmap” was already deleted.", ["Roadmap"]],
  ["Could not load the folder's contents: {message}", `Could not load the folder's contents: ${ERROR}`, [ERROR]],
  ["Sub-task of {name}-{n}…", "Sub-task of QA-12…", ["QA-12"]],
  ["{n} agents", "3 agents", ["3"]],
  ["{n} agents working", "3 agents working", ["3"]],
  ["{n} labels", "2 labels", ["2"]],
  ["{n} open tasks", "12 open tasks", ["12"]],
  ["Worktree · {name} · {name2}", "Worktree · feat/login · Studio", ["feat/login", "Studio"]],
  ["Worktree · {name} · default", "Worktree · main · default", ["main"]],
  ["Worktree · default · {name}", "Worktree · default · Studio", ["Studio"]],
  ...(["Open", "Draft", "Merged", "Closed"] as const).map(
    (state) => [`Pull request #{n}: {name} (${state})`, `Pull request #12: Fix the login bug (${state})`, ["#12", "Fix the login bug"]] as const,
  ),
  ["Over the 25 MB attachment limit ({n} MB)", "Over the 25 MB attachment limit (31.4 MB)", ["31.4", "25"]],
  [
    "The comment posted, but {n} attachment failed to upload — retry below.|The comment posted, but {n} attachments failed to upload — retry below.",
    "The comment posted, but 2 attachments failed to upload — retry below.",
    ["2"],
  ],
  ["Used by {n} task — removing it detaches them.|Used by {n} tasks — removing it detaches them.", "Used by 3 tasks — removing it detaches them.", ["3"]],
  [
    "{n} project move to the top level. No tasks are deleted.|{n} projects move to the top level. No tasks are deleted.",
    "2 projects move to the top level. No tasks are deleted.",
    ["2"],
  ],
  [
    "{n} subfolder move to the top level. No tasks are deleted.|{n} subfolders move to the top level. No tasks are deleted.",
    "1 subfolder move to the top level. No tasks are deleted.",
    ["1"],
  ],
  [
    "{n} project and {n2} subfolder move to the top level. No tasks are deleted.|{n} project and {n2} subfolders move to the top level. No tasks are deleted.|{n} projects and {n2} subfolder move to the top level. No tasks are deleted.|{n} projects and {n2} subfolders move to the top level. No tasks are deleted.",
    "1 project and 3 subfolders move to the top level. No tasks are deleted.",
    ["1", "3"],
  ],
  // Docs
  ["Could not create a note: {message}", `Could not create a note: ${ERROR}`, [ERROR]],
  ["Could not delete {name}: {message}", `Could not delete notes/plan.md: ${ERROR}`, ["notes/plan.md", ERROR]],
  ["Could not move {name}: {message}", `Could not move plan.md: ${ERROR}`, ["plan.md", ERROR]],
  ["Could not reorder files: {message}", `Could not reorder files: ${ERROR}`, [ERROR]],
  ["Could not save a copy: {message}", `Could not save a copy: ${ERROR}`, [ERROR]],
  ["Moved {name}, but could not preserve its drop position: {message}", `Moved plan.md, but could not preserve its drop position: ${ERROR}`, ["plan.md", ERROR]],
  ["Invalid vault path: {name}", "Invalid vault path: notes/../plan.md", ["notes/../plan.md"]],
  // Git
  ["Changes · {n} worktrees", "Changes · 2 worktrees", ["2"]],
  ["All changes: {n} file|All changes: {n} files", "All changes: 3 files", ["3"]],
  ["All changes: {n} file, +{n2} -{n3}|All changes: {n} files, +{n2} -{n3}", "All changes: 3 files, +10 -2", ["3", "+10", "-2"]],
  ["All changes in {n} worktrees: {n2} file|All changes in {n} worktrees: {n2} files", "All changes in 2 worktrees: 5 files", ["2", "5"]],
  [
    "All changes in {n} worktrees: {n2} file, +{n3} -{n4}|All changes in {n} worktrees: {n2} files, +{n3} -{n4}",
    "All changes in 2 worktrees: 5 files, +1,234 -0",
    ["2", "5", "+1,234", "-0"],
  ],
  ["Changed files: {label}, {n} file|Changed files: {label}, {n} files", "Changed files: Uncommitted, 1 file", ["1"]],
  ["Changed files: {label}, {n} file, +{n2} -{n3}|Changed files: {label}, {n} files, +{n2} -{n3}", "Changed files: Committed, 4 files, +12 -3", ["4", "+12", "-3"]],
  ["Changed files: {label}, {n} file, {n2} paused|Changed files: {label}, {n} files, {n2} paused", "Changed files: 1 worktree, 2 files, 1 paused", ["1", "2"]],
  [
    "Changed files: {label}, {n} file, +{n2} -{n3}, {n4} paused|Changed files: {label}, {n} files, +{n2} -{n3}, {n4} paused",
    "Changed files: 2 worktrees, 3 files, +1,234 -0, 1 paused",
    ["2", "3", "+1,234", "-0", "1"],
  ],
  ["· {n} paused", "· 2 paused", ["2"]],
  ["Couldn't refresh: {message}. Showing the last known status.", `Couldn't refresh: ${ERROR}. Showing the last known status.`, [ERROR]],
  ["No local changes relative to {name}.", "No local changes relative to origin/main.", ["origin/main"]],
  ["Show image preview for {name}", "Show image preview for assets/logo.svg", ["assets/logo.svg"]],
  ["Show raw SVG diff for {name}", "Show raw SVG diff for assets/logo.svg", ["assets/logo.svg"]],
  ["{n} more file not shown|{n} more files not shown", "1,200 more files not shown", ["1,200"]],
  // GitHub
  ["Open BB thread {name}", "Open BB thread thr_8f3a2c", ["thr_8f3a2c"]],
  ["No open pull requests in {name}.", "No open pull requests in arzner/bb-plugin-i18n.", ["arzner/bb-plugin-i18n"]],
  [
    "GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message})",
    "GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. (dial tcp: lookup api.github.com: no such host)",
    ["dial tcp: lookup api.github.com: no such host"],
  ],
  [
    "GitHub CLI is not available or not authenticated. Install it from cli.github.com, run `gh auth login`, then reload the plugin. ({message})",
    "GitHub CLI is not available or not authenticated. Install it from cli.github.com, run `gh auth login`, then reload the plugin. (gh: command not found)",
    ["gh: command not found", "gh auth login", "cli.github.com"],
  ],
  ["Change issue #{n} state, currently open", "Change issue #12 state, currently open", ["#12"]],
  ["Change issue #{n} state, currently closed", "Change issue #12 state, currently closed", ["#12"]],
  // GitHub PR Status
  ["{n} pull request|{n} pull requests", "3 pull requests", ["3"]],
  ["{n} failing", "2 failing", ["2"]],
  ["{n} running", "1 running", ["1"]],
  ["· {n} passed", "· 3 passed", ["3"]],
  ["· {n} passed, {n2} failed", "· 3 passed, 1 failed", ["3", "1"]],
  ["· {n} passed, {n2} pending", "· 0 passed, 2 pending", ["0", "2"]],
  ["· {n} passed, {n2} failed, {n3} pending", "· 5 passed, 1 failed, 2 pending", ["5", "1", "2"]],
  // Composer
  ["{n} uploading", "1 uploading", ["1"]],
];

/** Labels that read the same as English in a language by its glossary. */
const SAME_AS_ENGLISH: Partial<Record<DictionaryLocale, readonly string[]>> = {
  de: ["Worktree · feat/login · Studio"],
  es: ["3 pull requests", "Worktree · feat/login · Studio"],
  "pt-BR": ["3 pull requests", "Worktree · feat/login · Studio"],
};

/** Counts bb joins with ", " (the lone `{list}`), each by its count template. */
const LISTS: readonly (readonly [english: string, keep: readonly string[]])[] = [
  ["3 pull requests, 1 failing", ["3", "1"]],
  ["2 attachments, 1 uploading", ["2", "1"]],
];

/** Every language's own words for some of them: plural forms, word order, bb's fallback "default". */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "21 agents working": "21 агент работает",
    "3 labels": "3 метки",
    "1 project and 3 subfolders move to the top level. No tasks are deleted.": "На верхний уровень переместятся проекты (1) и подпапки (3). Задачи не удаляются.",
    "Changed files: Uncommitted, 1 file": "Изменённые файлы (Незакоммиченные): 1",
    "Changed files: 1 worktree, 2 files, 1 paused": "Изменённые файлы (1 рабочее дерево): 2, приостановлено: 1",
    "Worktree · main · default": "Рабочее дерево · main · по умолчанию",
    "Worktree · default · default": "Рабочее дерево · по умолчанию · по умолчанию",
    "Changes · 2 worktrees": "Изменения · 2 рабочих дерева",
    "· 1 paused": "· 1 приостановлено",
    "Used by 1 task — removing it detaches them.": "Используется в задачах: 1. При удалении метка будет с них снята.",
  },
  de: {
    "3 agents working": "3 Agents arbeiten",
    "All changes in 2 worktrees: 1 file": "Alle Änderungen in 2 Worktrees: 1 Datei",
    "Delete label “needs-design”?": "Label „needs-design“ löschen?",
    "Worktree · default · Studio": "Worktree · Standard · Studio",
  },
  "zh-CN": {
    "3 agents": "3 个智能体",
    "No local changes relative to origin/main.": "相对于 origin/main 没有本地更改。",
  },
  ja: {
    "2 labels": "2個のラベル",
    "Delete folder “Roadmap”?": "フォルダー「Roadmap」を削除しますか？",
  },
  uk: {
    "3 labels": "3 мітки",
    "5 open tasks": "5 відкритих завдань",
  },
  es: {
    "Used by 1 task — removing it detaches them.": "La usa 1 tarea; al eliminarla, se quita de ella.",
    "· 3 passed, 1 failed": "· superadas: 3, fallidas: 1",
  },
  "pt-BR": {
    "2 projects move to the top level. No tasks are deleted.": "2 projetos vão para o nível superior. Nenhuma tarefa é excluída.",
  },
  ko: {
    "3 agents": "에이전트 3개",
    "No open pull requests in arzner/bb.": "arzner/bb에 열린 풀 리퀘스트가 없습니다.",
  },
  "zh-TW": {
    "3 agents": "3 個代理程式",
    "Show raw SVG diff for a.svg": "顯示 a.svg 的原始 SVG 差異",
  },
};

/** The whole text of the rows where the languages' spacing rules matter (review round 2). */
const ROW_TEXT: Partial<Record<DictionaryLocale, Record<string, string>>> = {
  ja: { prs: "3件の PR", failing: "3件の PR · 失敗 1件", inside: "フォルダーを notes/2026 内に作成します。", root: "フォルダーを保管庫のルートに作成します。" },
  ko: { prs: "PR 3개", failing: "PR 3개 · 실패 1개", inside: "폴더를 notes/2026 안에 만듭니다.", root: "폴더를 보관소 루트에 만듭니다." },
  "zh-CN": { prs: "3 个 PR", failing: "3 个 PR · 1 个失败", inside: "将在 notes/2026 中创建。", root: "将在保管库根目录中创建。" },
  "zh-TW": { prs: "3 個 PR", failing: "3 個 PR · 1 個失敗", inside: "將在 notes/2026 中建立。", root: "將在保存庫根目錄中建立。" },
  ru: { prs: "3 PR", failing: "3 PR · 1 с ошибкой", inside: "Папка будет создана в notes/2026.", root: "Папка будет создана в корне хранилища." },
};

const STATUSES = ["Backlog", "Todo", "In Progress", "In Review", "Done", "Canceled"] as const;

/** Exact entries for the values bb puts in the slots of the shapes it excludes. */
const EXACT_PER_VALUE: readonly string[] = [
  ...STATUSES.map((status) => `Change status, currently ${status}`),
  ...STATUSES.map((status) => `New ${status} task`),
  ...["Urgent", "High", "Medium", "Low", "No priority"].map((priority) => `Set priority, currently ${priority}`),
  "Choose project…",
  "Choose status…",
  "Choose priority…",
  "No issues in the tracked repos.",
  "No pull requests in the tracked repos.",
  "No issues match this filter.",
  "No pull requests match this filter.",
  "No open pull requests in the tracked repos.",
  "No open pull requests in this project's repos.",
  "GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ()",
  "GitHub CLI is not available or not authenticated. Install it from cli.github.com, run `gh auth login`, then reload the plugin. ()",
  "Checks failing",
  "Checks running",
  "Worktree · default · default",
];

/**
 * Labels that wrap a free value in a few common words (#375), the labels bb
 * joins by commas (#404: read piece by piece on the plugin's own elements
 * only, pull-request-labels.test.ts), the ones never shown or never read,
 * and a person's or an agent's words of the same frames: no template reads
 * them.
 */
const LEFT_OUT: readonly string[] = [
  "Delete folder Roadmap",
  "Rename folder Roadmap",
  "Parent of Roadmap",
  "Edit label bug",
  "Delete label bug",
  "Edit preset Nightly",
  "Delete preset Nightly",
  "Detach Fix the login bug",
  "Notify Fix the login bug",
  "View report.pdf",
  "Retry upload of report.pdf",
  "Already used by Roadmap.",
  "Open QA-2: Fix a bug",
  // The list's button of a task whose title ends like the task tab's button (review round 1).
  "Open QA-2: Fix a bug in Tasks",
  // The task tab's button waits for #375: a template would read a title with another key (review round 2).
  "Open TSK-4 in Tasks",
  "Open QA-2: Follow up on GH-1 in Tasks",
  "Deleted notes/plan.md",
  "Moved notes/plan.md to archive",
  "Moved imports to the top level",
  "Saved a copy as backup.md",
  "Viewed README.md",
  "Studio is paused",
  "Expand src/app.ts diff",
  "Collapse src/app.ts diff",
  "Behind main",
  "Conflicts with main",
  "Behind schedule",
  "Open notes/plan.md in tab",
  "Loading task QA-4",
  "Task item checkbox for Write the docs",
  "Pull request #12, open, checks failing",
  "Pull request 12: Open, Checks failing",
  "Worktree swift-otter",
  "Path must end with .md: notes/plan.txt",
  "PR #12",
  "@me (octocat)",
  // A provider's "<name> failed" stays for #375; the checks' counts are only read after bb's " · ".
  "Codex failed",
  "3 passed, 1 failed",
  "Sending data to Studio",
];

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

describe("labels of the Docs, Tasks, Git, GitHub, GitHub PR Status and composer apps (#273, tier 2, part 2)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);
    const same = SAME_AS_ENGLISH[locale] ?? [];

    it(`${locale}: reads each label by its template, names, keys and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const match = templates.match(english);
        expect(match?.template, english).toBe(template);
        const translated = translate(english) ?? english;
        if (!same.includes(english)) expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: reads counts bb joins with commas by their count templates`, () => {
      for (const [english, keep] of LISTS) {
        const translated = translate(english);
        expect(translated, english).not.toBeNull();
        expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["Delete folder “Done”?", "Done"],
        ["Delete label “Backlog”?", "Backlog"],
        ["Worktree · Settings · Server", "Settings"],
        ["Worktree · main · Desktop", "Desktop"],
        ["No local changes relative to Done.", "Done"],
        ["Open BB thread Settings", "Settings"],
      ] as const) {
        const translated = translate(english) ?? english;
        expect(translated, english).toContain(name);
        if (dictionary[name] !== undefined && dictionary[name] !== name) expect(translated, english).not.toContain(dictionary[name]!);
      }
    });

    it(`${locale}: keeps a message that is none of bb's, and leaves an ambiguous split as written`, () => {
      expect(translate(`Could not delete notes/plan.md: ${ERROR}`)).toContain(ERROR);
      // One of bb's own messages takes its translation inside the sentence.
      const own = translate("Could not save a copy: Permission denied")!;
      expect(own).toContain(dictionary["Permission denied"]!);
      expect(own).not.toContain("Permission denied");
      // "Plan: Q4.md" and "Q4.md: Permission denied" both read as a name and a message (#352).
      expect(translate("Could not delete Plan: Q4.md: request failed")).toBeNull();
    });

    it(`${locale}: has an exact entry for each value bb puts in the slots it excludes`, () => {
      for (const english of EXACT_PER_VALUE) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(dictionary[english], english).not.toBe(english);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: leaves the labels of #375, #404 and the ones never read as written`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
    });

    it(`${locale}: names a status in the board's add button as its column does`, () => {
      for (const status of STATUSES) {
        // A status that reads as in English (German, Brazilian Portuguese "Backlog") has no entry of its own.
        const column = dictionary[status] ?? status;
        expect(dictionary[`New ${status} task`], status).toContain(column);
        expect(dictionary[`Change status, currently ${status}`], status).toContain(column);
      }
    });

    it(`${locale}: keeps a task's, a label's and a pull request's title that reads like a count as written (review round 2)`, () => {
      const chip = "inline-flex items-center gap-1 text-xs";
      document.body.innerHTML =
        // The task list's row (`[data-task-key]`): the title; `DB`'s "Active" with the count of agents in its hint;
        // the labels (`PB`), the hidden ones in the hint of "+1".
        `<div data-task-key="QA-1"><button type="button" aria-label="Open QA-1: 3 agents"></button>` +
        `<span title="QA-1" class="col-start-2 row-start-2 min-w-0 truncate text-subtle-foreground text-xs tabular-nums">QA-1</span>` +
        `<span id="rowTitle" class="col-start-2 col-span-2 row-start-1 min-w-0 truncate text-sm @md:flex-1">3 agents</span>` +
        `<span class="col-start-3 row-start-2 flex min-w-0 items-center gap-1.5">` +
        `<span id="rowActive" title="2 agents working" class="${chip}"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-success"></span>Active</span>` +
        `<span class="flex items-center gap-1.5"><span class="${chip} max-w-32"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full"></span><span id="rowLabel" class="truncate">2 failing</span></span>` +
        `<span id="rowHidden" title="3 agents" class="${chip} tabular-nums">+<!-- -->1</span></span></span></div>` +
        // A board card (`NR`): `VB`'s count of working agents, the title, a label chip.
        `<div data-task-key="QA-2"><div class="flex items-center gap-1.5 text-2xs text-muted-foreground"><span class="tabular-nums">QA-2</span>` +
        `<span class="flex min-w-0 items-center gap-1 font-medium text-success"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-success"></span><span id="cardAgents" class="truncate">3 agents</span></span></div>` +
        `<div id="cardTitle" class="mt-1 line-clamp-2 text-sm leading-snug font-medium">2 running</div>` +
        `<div class="mt-1.5 flex flex-wrap items-center gap-1.5"><span id="cardLabel" class="flex items-center gap-1 rounded-md border border-border px-1.5 text-2xs text-muted-foreground"><span aria-hidden="true" class="size-1.5 rounded-full"></span>2 failing</span></div></div>` +
        // The new task dialog's label button: one label's name after one dot, or the dots and bb's count.
        `<button id="oneLabel" type="button" class="h-7 border-input font-normal"><span class="flex items-center gap-0.5"><span aria-hidden="true" class="size-2 rounded-full"></span></span>2 labels</button>` +
        `<button id="twoLabels" type="button" class="h-7 border-input font-normal"><span class="flex items-center gap-0.5"><span aria-hidden="true" class="size-2 rounded-full"></span><span aria-hidden="true" class="size-2 rounded-full"></span></span>2 labels</button>` +
        // GitHub PR Status's line (`Pe`) and its badge's tooltip (`Gs`): the title, then the states and the checks.
        `<span data-pull-request-line="12"><span class="shrink-0 font-mono tabular-nums">#12</span><span id="prTitle" class="min-w-0 truncate text-muted-foreground">3 agents</span></span>` +
        `<div role="tooltip"><div id="tipTitle" class="truncate">#<!-- -->12<!-- --> <!-- -->3 agents</div><div id="tipChecks" class="text-primary-foreground/75">Open<!-- --> · 3 passed, 1 failed</div></div>` +
        `<span id="badge" data-pull-request-status="">2 failing</span>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      const text = (id: string) => document.getElementById(id)!.textContent!;
      const hint = (id: string) => document.getElementById(id)!.getAttribute("title");
      expect(text("rowTitle")).toBe("3 agents");
      expect(text("rowLabel")).toBe("2 failing");
      expect(hint("rowHidden")).toBe("3 agents");
      expect(text("cardTitle")).toBe("2 running");
      expect(text("cardLabel")).toBe("2 failing");
      expect(text("oneLabel")).toBe("2 labels");
      expect(text("prTitle")).toBe("3 agents");
      expect(text("tipTitle")).toBe("#12 3 agents");
      // bb's own counts beside them are translated.
      expect(hint("rowActive")).toBe(translate("2 agents working"));
      expect(text("rowActive")).toBe(dictionary.Active ?? "Active");
      expect(text("cardAgents")).toBe(translate("3 agents"));
      expect(text("twoLabels")).toBe(translate("2 labels"));
      // The states before the checks are read in the plugin's tooltip only (#404, pull-request-labels.test.ts).
      expect(text("tipChecks").endsWith(translate("· 3 passed, 1 failed")!)).toBe(true);
      expect(text("badge")).toBe(translate("2 failing"));
    });

    it(`${locale}: reads the new task dialog's label button again when its dots change (review round 4)`, async () => {
      const dot = '<span aria-hidden="true" class="size-2 rounded-full"></span>';
      document.body.innerHTML = `<button id="labels" type="button" class="h-7 border-input font-normal"><span id="dots" class="flex items-center gap-0.5">${dot}${dot}</span>2 labels</button>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      const button = document.getElementById("labels")!;
      const dots = document.getElementById("dots")!;
      expect(button.textContent).toBe(translate("2 labels"));
      // One label left, named "2 labels": React keeps the text node, only a dot goes.
      dots.lastElementChild!.remove();
      await Promise.resolve();
      translator.flush();
      expect(button.textContent).toBe("2 labels");
      // A second label chosen again: bb's count.
      dots.insertAdjacentHTML("beforeend", dot);
      await Promise.resolve();
      translator.flush();
      expect(button.textContent).toBe(translate("2 labels"));
    });

    it(`${locale}: translates the labels bb splits into text nodes, as rows and pieces`, () => {
      document.body.innerHTML =
        // GitHub PR Status `Os`: a thread row's count of pull requests.
        `<button id="prs" type="button"><span class="min-w-0 truncate">3<!-- --> PRs</span></button>` +
        `<button id="failing" type="button"><span class="min-w-0 truncate">3<!-- --> PRs<!-- --> · <span class="text-destructive-text">1<!-- --> failing</span></span></button>` +
        // GitHub PR Status `Gs`: the tooltip's states and the checks' counts.
        `<div id="checks" class="text-primary-foreground/75">Open, Checks failing<!-- --> · 3 passed, 1 failed</div>` +
        // Git `Ui`: the suffix of worktrees on paused machines.
        `<span id="paused"><span>2 worktrees</span><span id="suffix"> · 1 paused</span></span>` +
        // Docs: the New folder dialog's description.
        `<p id="inside">Create it<!-- --> <!-- -->inside notes/2026<!-- -->.</p>` +
        `<p id="root">Create it<!-- --> <!-- -->at the vault root<!-- -->.</p>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      const text = (id: string) => document.getElementById(id)!.textContent!;
      expect(text("prs")).toContain("3");
      if (locale !== "de" && locale !== "pt-BR") expect(text("prs")).not.toContain("PRs");
      expect(text("failing")).toContain("1");
      expect(text("failing")).not.toContain("failing");
      expect(text("checks")).toContain("Open, Checks failing");
      expect(text("checks")).not.toContain("passed");
      expect(text("checks")).toMatch(/3.*1/);
      expect(text("suffix")).not.toContain("paused");
      expect(text("suffix")).toContain("1");
      expect(text("inside")).toContain("notes/2026");
      const whole = ROW_TEXT[locale];
      if (whole !== undefined) for (const [id, expected] of Object.entries(whole)) {
        // An emptied piece keeps bb's leading space, invisible at the end of the badge.
        expect(text(id).trimEnd(), id).toBe(expected);
      }
      for (const id of ["inside", "root"]) {
        for (const word of ["Create it", "inside", "vault root"]) expect(text(id), id).not.toContain(word);
      }
    });
  }
});
