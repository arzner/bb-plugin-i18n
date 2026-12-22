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
  ["Open {name}-{n} in Tasks", "Open TSK-4 in Tasks", ["TSK-4"]],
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
    "Open TSK-4 in Tasks": "Открыть TSK-4 в «Задачах»",
  },
  de: {
    "1 agents working": "1 Agent arbeitet",
    "All changes in 2 worktrees: 1 files": "Alle Änderungen in 2 Worktrees: 1 Datei",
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
    "Used by 1 tasks — removing it detaches them.": "La usa 1 tarea; al eliminarla, se quita de ella.",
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
 * joins by commas (#404), the ones never shown or never read, and a person's
 * or an agent's words of the same frames: no template reads them.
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
      for (const id of ["inside", "root"]) {
        for (const word of ["Create it", "inside", "vault root"]) expect(text(id), id).not.toContain(word);
      }
    });
  }
});
