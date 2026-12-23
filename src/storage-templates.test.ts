// @vitest-environment jsdom
/**
 * The labels of the Storage & retention plugin that bb 0.52.0 builds from a
 * template literal (#273, tier 2, part 1). Its helpers write a size (`B`:
 * "512 B", "1.5 KB", "12 MB"), a relative time (`Le`: "just now", "5m ago",
 * "3h ago", "2d ago"), a count with its noun (`j`: "3 archived threads") and a
 * period (`so`: "1 week", "30 days"). Short frames spell the helper's value
 * (one template per unit or time), long ones take a size or a time as a
 * `{label}` whose piece the size and time templates translate. Each template
 * is matched by a label bb builds, names and counts come out as bb wrote
 * them, the exact entries per value win, and a person's or an agent's words
 * that start like a short frame stay as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;
const TIMES = [
  ["{n}m ago", "5m ago"],
  ["{n}h ago", "3h ago"],
  ["{n}d ago", "2d ago"],
] as const;

/** Each template, a label bb builds with it, and the values that must come out as bb wrote them. */
const LABELS: readonly (readonly [template: string, english: string, keep: readonly string[]])[] = [
  // A size alone (the piece of a `{label}`, bb's size badges); "512 B" has none (two letters of English, patterns.ts).
  ...UNITS.filter((unit) => unit !== "B").map((unit) => [`{n} ${unit}`, `1.5 ${unit}`, ["1.5"]] as const),
  // Sizes that lead their text, one template per unit.
  ...UNITS.flatMap((unit) => [
    [`{n} ${unit} free`, `40.2 ${unit} free`, ["40.2"]] as const,
    [`{n} ${unit} freed`, `512 ${unit} freed`, ["512"]] as const,
    [`{n} ${unit} in {n2} thread|{n} ${unit} in {n2} threads`, `12 ${unit} in 3 threads`, ["12", "3"]] as const,
    [`{n} ${unit} in {n2} dev instance|{n} ${unit} in {n2} dev instances`, `1.2 ${unit} in 2 dev instances`, ["1.2", "2"]] as const,
  ]),
  // Cold storage's rows and badge: the time and the size, or the count and the size, spelled.
  ...UNITS.flatMap((unit) => [
    ...TIMES.map(([time, value]) => [`Moved ${time} · {n2} ${unit}`, `Moved ${value} · 12 ${unit}`, [value.replace(/\D+/g, ""), "12"]] as const),
    [`Moved just now · {n} ${unit}`, `Moved just now · 512 ${unit}`, ["512"]] as const,
    [`{n} thread · {n2} ${unit}|{n} threads · {n2} ${unit}`, `5 threads · 1.2 ${unit}`, ["5", "1.2"]] as const,
    [`{n} match · {n2} ${unit}|{n} matches · {n2} ${unit}`, `2 matches · 300 ${unit}`, ["2", "300"]] as const,
  ]),
  // Relative times in short frames, one template per unit of time.
  ...TIMES.flatMap(([time, value]) => [
    [`Last used ${time}`, `Last used ${value}`, [value.replace(/\D+/g, "")]] as const,
    [`Last moved ${time}`, `Last moved ${value}`, [value.replace(/\D+/g, "")]] as const,
    [`Last moved ${time} · {n2} moving`, `Last moved ${value} · 7 moving`, [value.replace(/\D+/g, ""), "7"]] as const,
    [`scanned ${time}`, `scanned ${value}`, [value.replace(/\D+/g, "")]] as const,
    [`Offline · last seen ${time}`, `Offline · last seen ${value}`, [value.replace(/\D+/g, "")]] as const,
  ]),
  ["Last moved just now · {n} moving", "Last moved just now · 2 moving", ["2"]],
  ["Nothing moved yet · {n} moving", "Nothing moved yet · 4 moving", ["4"]],
  ["Last checked {label} · {n} archived · {n2} moved to cold storage · {n3} deleted", "Last checked 2h ago · 4 archived · 1 moved to cold storage · 6 deleted", ["4", "1", "6"]],
  ["Last checked {label} · {n} archived · {n2} moved to cold storage · {n3} deleted · {n4} failed", "Last checked just now · 4 archived · 1 moved to cold storage · 6 deleted · 2 failed", ["4", "1", "6", "2"]],
  // Periods and counts bb writes on their own.
  ["{n} day|{n} days", "30 days", ["30"]],
  ["{n} week|{n} weeks", "2 weeks", ["2"]],
  ["{n} year|{n} years", "2 years", ["2"]],
  ["{n} worktree|{n} worktrees", "3 worktrees", ["3"]],
  ["{n} instance|{n} instances", "3 instances", ["3"]],
  ["{n} development instance|{n} development instances", "2 development instances", ["2"]],
  ["{n} uncommitted change|{n} uncommitted changes", "3 uncommitted changes", ["3"]],
  ["{n} commit on no branch|{n} commits on no branch", "2 commits on no branch", ["2"]],
  [
    "{n} uncommitted change · {n2} commit on no branch|{n} uncommitted change · {n2} commits on no branch|{n} uncommitted changes · {n2} commit on no branch|{n} uncommitted changes · {n2} commits on no branch",
    "3 uncommitted changes · 1 commit on no branch",
    ["3", "1"],
  ],
  ["Remove {n} checkout|Remove {n} checkouts", "Remove 3 checkouts", ["3"]],
  ["Remove {n} worktree|Remove {n} worktrees", "Remove 4 worktrees", ["4"]],
  ["Remove all {n}", "Remove all 5", ["5"]],
  ["Keep the {n} with changes", "Keep the 2 with changes", ["2"]],
  ["{n} storage action completed|{n} storage actions completed", "3 storage actions completed", ["3"]],
  ["{n} instance deleted|{n} instances deleted", "4 instances deleted", ["4"]],
  ["{n} instance removed · {label} freed|{n} instances removed · {label} freed", "4 instances removed · 1.2 GB freed", ["4", "1.2"]],
  // Long frames.
  [
    "Can’t be cleared: its {name} checkout belongs to an environment that is being kept open. Delete that environment first.",
    "Can’t be cleared: its feat-login checkout belongs to an environment that is being kept open. Delete that environment first.",
    ["feat-login"],
  ],
  [
    "Can’t be cleared: its {name} checkout is still used by “{name2}”. Archive or move that work first.",
    "Can’t be cleared: its feat-login checkout is still used by “Fix the login bug”. Archive or move that work first.",
    ["feat-login", "Fix the login bug"],
  ],
  [
    "Can’t be cleared: its {name} checkout is still used by “{name2}” and {n} other thread. Archive or move that work first.|Can’t be cleared: its {name} checkout is still used by “{name2}” and {n} other threads. Archive or move that work first.",
    "Can’t be cleared: its feat-login checkout is still used by “Fix the login bug” and 2 other threads. Archive or move that work first.",
    ["feat-login", "Fix the login bug", "2"],
  ],
  [
    "Clear stored files of any size from {n} archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.|Clear stored files of any size from {n} archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.",
    "Clear stored files of any size from 12 archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.",
    ["12"],
  ],
  [
    "Delete files of 10 MB or more from {n} archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.|Delete files of 10 MB or more from {n} archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.",
    "Delete files of 10 MB or more from 3 archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.",
    ["3", "10"],
  ],
  [
    "Delete their databases, logs, and thread files. Source checkouts are kept. {n} dev server running at the last scan is stopped first. This can’t be undone.|Delete their databases, logs, and thread files. Source checkouts are kept. {n} dev servers running at the last scan are stopped first. This can’t be undone.",
    "Delete their databases, logs, and thread files. Source checkouts are kept. 2 dev servers running at the last scan are stopped first. This can’t be undone.",
    ["2"],
  ],
  ["Delete {name} from cold storage permanently", "Delete Fix the login bug from cold storage permanently", ["Fix the login bug"]],
  ["Delete {n} large file ({label})?|Delete {n} large files ({label})?", "Delete 21 large files (1.2 GB)?", ["21", "1.2"]],
  [
    "Delete {label} of stored files from {n} archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.|Delete {label} of stored files from {n} archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.",
    "Delete 4.5 GB of stored files from 8 archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.",
    ["4.5", "8"],
  ],
  ["Free up {label} from archived threads", "Free up 1.2 GB from archived threads", ["1.2"]],
  ["Kept because it has {n} uncommitted change|Kept because it has {n} uncommitted changes", "Kept because it has 3 uncommitted changes", ["3"]],
  ["No threads in cold storage match “{name}”.", "No threads in cold storage match “login”.", ["login"]],
  ["Remove {n} leftover checkout ({label})?|Remove {n} leftover checkouts ({label})?", "Remove 3 leftover checkouts (800 MB)?", ["3", "800"]],
  ["Remove {n} development instance ({label})?|Remove {n} development instances ({label})?", "Remove 2 development instances (1.5 GB)?", ["2", "1.5"]],
  ["Remove {label} of orphaned storage?", "Remove 300 KB of orphaned storage?", ["300"]],
  ["Remove {n} worktree ({label})?|Remove {n} worktrees ({label})?", "Remove 4 worktrees (2.1 GB)?", ["4", "2.1"]],
  [
    "Remove {n} worktree not used in {label} ({label2})?|Remove {n} worktrees not used in {label} ({label2})?",
    "Remove 4 worktrees not used in 30 days (2.1 GB)?",
    ["4", "30", "2.1"],
  ],
  ["Remove “{name}” anyway ({label})?", "Remove “feat-login” anyway (12 MB)?", ["feat-login", "12"]],
  ["Stop and remove “{name}” ({label})?", "Stop and remove “thr_8f3a” (12 MB)?", ["thr_8f3a", "12"]],
  [
    "{n} development instance in ~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.|{n} development instances in ~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.",
    "3 development instances in ~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.",
    ["3", "~/.bb-dev"],
  ],
  [
    "{n} file of 10 MB or more across {n2} archived thread. Smaller files and conversation history are kept.|{n} file of 10 MB or more across {n2} archived threads. Smaller files and conversation history are kept.|{n} files of 10 MB or more across {n2} archived thread. Smaller files and conversation history are kept.|{n} files of 10 MB or more across {n2} archived threads. Smaller files and conversation history are kept.",
    "5 files of 10 MB or more across 1 archived thread. Smaller files and conversation history are kept.",
    ["5", "1", "10"],
  ],
  [
    "{n} file of 10 MB or more sit in the thread storage of {n2} archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.|{n} file of 10 MB or more sit in the thread storage of {n2} archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.|{n} files of 10 MB or more sit in the thread storage of {n2} archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.|{n} files of 10 MB or more sit in the thread storage of {n2} archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.",
    "40 files of 10 MB or more sit in the thread storage of 6 archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.",
    ["40", "6", "10"],
  ],
  [
    "{n} of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.|{n} of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.",
    "2 of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.",
    ["2"],
  ],
  ["· {n} with uncommitted changes", "· 2 with uncommitted changes", ["2"]],
];

/** Every language's own words for some of them: plural forms, units, word order. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "12 MB in 1 threads": "12 МБ в 1 треде",
    "12 MB in 3 threads": "12 МБ в 3 тредах",
    "1 KB free": "Свободно 1 КБ",
    "Last moved 2d ago · 21 moving": "Последний перенос: 2 дн. назад · переносится: 21",
    "Remove “feat-login” anyway (12 MB)?": "Всё равно удалить «feat-login» (12 МБ)?",
    "Remove 4 worktrees not used in 1 week (2.1 GB)?": "Удалить рабочие деревья, не использовавшиеся дольше срока «1 неделя» (4, 2.1 ГБ)?",
    "Moved just now · 512 B": "Перенесён только что · 512 Б",
    "1 thread · 12 MB": "Тредов: 1 · 12 МБ",
    "21 days": "21 день",
    "Remove 22 checkouts": "Удалить 22 рабочие копии",
  },
  de: {
    "12 MB in 1 threads": "12 MB in 1 Thread",
    "Last used 1d ago": "Zuletzt verwendet vor 1 Tag",
    "Last used 3d ago": "Zuletzt verwendet vor 3 Tagen",
    "Last moved 1d ago · 2 moving": "Zuletzt verschoben vor 1 Tg. · wird verschoben: 2",
    "Remove 4 worktrees not used in 30 days (2.1 GB)?": "4 Worktrees entfernen, die 30 Tage lang nicht verwendet wurden (2.1 GB)?",
    "1 instance deleted": "1 Instanz gelöscht",
  },
  uk: {
    "12 MB in 21 threads": "12 МБ у 21 треді",
    "3 worktrees": "3 робочі дерева",
    "5 worktrees": "5 робочих дерев",
  },
  es: {
    "1 GB free": "1 GB libre",
    "Delete 1 large file (12 MB)?": "¿Eliminar 1 archivo grande (12 MB)?",
    "2 instances removed · 1.2 GB freed": "2 instancias quitadas · espacio liberado: 1.2 GB",
    "Remove all 1": "Quitar todo (1)",
    "Keep the 1 with changes": "Mantener con cambios (1)",
    "1 of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.": "1 de ellas tiene cambios sin commit, que se pierden al quitarlas. Sus ramas se conservan. No se puede deshacer.",
  },
  "pt-BR": {
    "40 GB free": "40 GB livres",
    "Remove all 1": "Remover tudo (1)",
    "Remove 1 checkout": "Remover 1 cópia local",
  },
  ja: {
    "12 MB in 3 threads": "3件のスレッドに 12 MB",
    "scanned 3h ago": "3時間前にスキャン済み",
    "Moved just now · 12 MB": "たった今移動 · 12 MB",
  },
  ko: {
    "12 MB in 3 threads": "스레드 3개에 12MB",
    "12 MB": "12MB",
    "Remove “feat-login” anyway (12 MB)?": "그래도 “feat-login”(12MB) 제거할까요?",
    "Last used 5m ago": "마지막 사용: 5분 전",
  },
  "zh-CN": {
    "12 MB in 3 threads": "3 个对话共 12 MB",
    "Free up 1.2 GB from archived threads": "从已归档对话中释放 1.2 GB",
  },
  "zh-TW": {
    "12 MB in 3 threads": "3 個對話共 12 MB",
    "Offline · last seen 3h ago": "離線 · 上次上線：3 小時前",
  },
};

/** Exact entries for the values bb puts in the slots of the shapes it excludes. */
const EXACT_PER_VALUE: readonly string[] = [
  "Active threads",
  "Source checkout path copied",
  "Dev data path copied",
  "Could not copy source checkout path",
  "Could not copy dev data path",
  "Select all archived threads",
  "Select all linked threads",
  "Select all other instances",
  "Select all unidentified sources",
  "Remove all archived threads",
  "Remove all linked threads",
  "Remove all other instances",
  "Remove all unidentified sources",
  "No files of 10 MB or more in archived threads.",
  "Delete thread from cold storage permanently",
  "Delete their databases, logs, and thread files. Source checkouts are kept. This can’t be undone.",
  "It has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.",
  "They all have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.",
  "Last used just now",
  "Last moved just now",
  "scanned just now",
  "Offline · last seen just now",
  "Not used in",
  "scanning…",
  "scan failed",
  "not scanned",
];

/** bb's own labels whose exact entries win over the templates. */
const OWN_LABELS: readonly string[] = ["Active", "Archived", "Archived threads", "1 week", "1 year", "1 day", "Nothing moved yet", "Remove all"];

/** A person's or an agent's words that start like a short frame: no template reads them. */
const LEFT_OUT: readonly string[] = [
  "Last used in production",
  "Last moved the config",
  "Moved files to the archive · done",
  "scanned the repository",
  "Select the files",
  "docs/report.md · 12 MB freed",
  "Remove all files",
  "Keep the old one with changes",
  "Delete the cache from cold storage",
];

/** An agent's words in a one-piece timeline row that start like cold storage's badge or row (review round 2): no template reads them. */
const AGENT_ROWS: readonly string[] = ["2 matches · Settings", "2 matches · README.md", "3 threads · Fix build", "Moved 3d ago · Settings", "Moved just now · done"];

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

describe("labels of the Storage & retention plugin (#273, tier 2, part 1)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);
    /** Sizes keep their unit's letters in most languages: a template that only writes the size is the same text. */
    const sizeOnly = (template: string) => /^\{n\} [KMGT]B$/.test(template);
    /** Spanish and Brazilian Portuguese write "worktree" as English does (their glossaries). */
    const sameWords = (template: string) => (locale === "es" || locale === "pt-BR") && template === "{n} worktree|{n} worktrees";

    it(`${locale}: reads each label by its template, names and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const match = templates.match(english);
        expect(match?.template, english).toBe(template);
        const translated = translate(english) ?? english;
        if (!sizeOnly(template) && !sameWords(template)) expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: translates the size and the time in a {label} slot by their templates`, () => {
      const size = translate("12 MB") ?? "12 MB";
      expect(translate("Remove “feat-login” anyway (12 MB)?"), locale).toContain(size);
      expect(translate("Free up 12 MB from archived threads"), locale).toContain(size);
      expect(translate("Offline · last seen 3h ago"), locale).toContain(translate("3h ago")!);
      expect(translate("Remove 4 worktrees not used in 2 weeks (12 MB)?"), locale).toContain(translate("2 weeks")!);
      // A size in bytes has no template and stays as bb wrote it.
      expect(translate("512 B")).toBeNull();
      expect(translate("Remove “feat-login” anyway (512 B)?"), locale).toContain("512 B");
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["Delete Settings from cold storage permanently", "Settings"],
        ["No threads in cold storage match “Archived”.", "Archived"],
        ["Remove “Active threads” anyway (12 MB)?", "Active threads"],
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

    it(`${locale}: leaves a sentence alone where it only starts like a short frame`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
      // A project's chip keeps its own template.
      expect(templates.match("Project: SDK · 12 MB freed")?.template).toBe("Project: {name}");
      expect(templates.match("Project: 3 threads · 12 MB")?.template).toBe("Project: {name}");
      // bb's own machine status line, which holds more after the time, keeps its template (Settings → Machines).
      expect(templates.match("Offline · last seen 3h ago · macOS · paired Yesterday")?.template).toMatch(/^\{label\} · paired /);
    });

    it(`${locale}: leaves an agent's one-piece timeline row that starts like a short frame as written, text and hint`, () => {
      for (const text of AGENT_ROWS) expect(translate(text), text).toBeNull();
      document.body.innerHTML = AGENT_ROWS.map(
        (text, index) =>
          `<div data-timeline-row-id="r${index}"><div class="flex min-w-0 items-center gap-2">` +
          `<span id="t${index}" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${text}">` +
          `<span id="p${index}" class="shrink-0 whitespace-pre">${text}</span></span></div></div>`,
      ).join("");
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      AGENT_ROWS.forEach((text, index) => {
        expect(document.getElementById(`p${index}`)!.textContent, text).toBe(text);
        expect(document.getElementById(`t${index}`)!.getAttribute("title"), text).toBe(text);
      });
    });

    it(`${locale}: keeps a thread's title in the plugin's panel as written, and bb's "Untitled thread" translated`, () => {
      const titles = ["30 days", "Active threads", "2 weeks"];
      document.body.innerHTML =
        `<div data-bb-plugin="bb--storage-retention">` +
        titles
          .map(
            (title, index) =>
              `<button id="b${index}" class="group min-w-0 break-words text-left text-sm font-normal" title="${title}"><span class="group-hover:underline">${title}</span></button>` +
              `<p><button id="w${index}" class="hover:text-foreground hover:underline">${title}</button></p>` +
              `<div class="min-w-0 flex-1"><span id="c${index}" class="block truncate text-sm">${title}</span><span class="mt-0.5 block truncate text-xs text-subtle-foreground">Moved 2d ago · 12 MB</span></div>`,
          )
          .join("") +
        `<div class="min-w-0 flex-1"><span id="untitled" class="block truncate text-sm">Untitled thread</span></div>` +
        // A thread a person titled "Untitled thread" where the plugin writes the title as it is (review round 3).
        `<button id="bu" class="group min-w-0 break-words text-left text-sm font-normal" title="Untitled thread"><span class="group-hover:underline">Untitled thread</span></button>` +
        `<p><button id="wu" class="hover:text-foreground hover:underline">Untitled thread</button></p>` +
        // A dev instance's folder without a linked thread.
        `<p id="folder" class="truncate text-sm">30 days</p>` +
        `<span id="period">30 days</span></div>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      titles.forEach((title, index) => {
        expect(document.getElementById(`b${index}`)!.textContent, title).toBe(title);
        expect(document.getElementById(`b${index}`)!.getAttribute("title"), title).toBe(title);
        expect(document.getElementById(`w${index}`)!.textContent, title).toBe(title);
        expect(document.getElementById(`c${index}`)!.textContent, title).toBe(title);
      });
      expect(document.getElementById("untitled")!.textContent).toBe(dictionary["Untitled thread"]);
      expect(document.getElementById("bu")!.textContent).toBe("Untitled thread");
      expect(document.getElementById("bu")!.getAttribute("title")).toBe("Untitled thread");
      expect(document.getElementById("wu")!.textContent).toBe("Untitled thread");
      expect(document.getElementById("folder")!.textContent).toBe("30 days");
      // The same words outside a title are bb's period.
      expect(document.getElementById("period")!.textContent).toBe(translate("30 days"));
      expect(document.body.textContent).toContain(translate("Moved 2d ago · 12 MB")!);
    });

    it(`${locale}: translates the panel's sentences that bb splits into text nodes, as one row`, () => {
      const rows = rowsFor(locale);
      document.body.innerHTML =
        `<div data-bb-plugin="bb--storage-retention">` +
        `<details><summary id="found">3 worktrees<!-- --> found</summary></details>` +
        `<details><summary id="awaiting">2 checkouts<!-- --> <!-- -->awaiting removal</summary></details>` +
        `<p id="linked">Also linked to<!-- --> <!-- -->2 other threads</p>` +
        `<p id="selected">4 instances<!-- --> selected ·<!-- --> <!-- -->1.2 GB</p>` +
        // Counts in the browser's number format: a comma, a dot (German, Brazilian Portuguese), read as written (review round 3).
        `<details><summary id="comma">1,000 worktrees<!-- --> found</summary></details>` +
        `<details><summary id="dot">1.000 worktrees<!-- --> found</summary></details>` +
        // A space or an apostrophe between groups (a Russian, French or Swiss browser, #400).
        `<details><summary id="space">1\u00a0000 worktrees<!-- --> found</summary></details>` +
        `<details><summary id="narrow">1\u202f000 worktrees<!-- --> found</summary></details>` +
        `<details><summary id="apostrophe">1\u2019000 worktrees<!-- --> found</summary></details>` +
        `<p id="spaced">1\u00a0000 instances<!-- --> selected ·<!-- --> <!-- -->1.2 GB</p>` +
        // bb never groups with an ASCII space: two numbers written apart.
        `<details><summary id="ascii">1 000 worktrees<!-- --> found</summary></details>` +
        `<span id="after1">After <!-- -->1 week</span><span id="after30">After <!-- -->30 days</span><span id="after1y">After <!-- -->1 year</span>` +
        `</div>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows, root: document.body, editorPlaceholders: [] });
      translator.start();
      const text = (id: string) => document.getElementById(id)!.textContent!;
      for (const [id, english] of [
        ["found", "3 worktrees found"],
        ["awaiting", "2 checkouts awaiting removal"],
        ["linked", "Also linked to 2 other threads"],
        ["selected", "4 instances selected · 1.2 GB"],
        ["after1", "After 1 week"],
        ["after30", "After 30 days"],
        ["after1y", "After 1 year"],
      ] as const) {
        expect(text(id), english).not.toBe(english);
        for (const word of ["found", "awaiting", "linked", "selected", "After", "week", "days", "year"]) {
          expect(text(id), english).not.toContain(word);
        }
      }
      expect(text("selected")).toContain("1.2 GB");
      // No word agrees with a count bb writes with toLocaleString: "1.000" is no singular.
      const counts = { comma: "1,000", dot: "1.000", space: "1\u00a0000", narrow: "1\u202f000", apostrophe: "1\u2019000", spaced: "1\u00a0000" };
      for (const [id, count] of Object.entries(counts)) {
        expect(text(id), id).not.toContain("found");
        expect(text(id), id).not.toContain("selected");
        expect(text(id), id).toContain(count);
      }
      expect(text("spaced")).toContain("1.2 GB");
      expect(text("ascii")).toContain("found");
      const expected: Partial<Record<DictionaryLocale, Record<string, string>>> = {
        ru: { found: "Найдено рабочих деревьев: 3", space: "Найдено рабочих деревьев: 1\u00a0000", after1: "Через 1 неделю", after30: "Через 30 дней", linked: "Также связан с другими тредами: 2" },
        de: { after30: "Nach 30 Tagen", after1: "Nach 1 Woche", awaiting: "Checkouts, die auf Entfernung warten: 2", dot: "Gefundene Worktrees: 1.000" },
        es: { after1: "Tras 1 semana", after30: "Tras 30 días" },
        ja: { after30: "30日後", found: "見つかったワークツリー：3件" },
      };
      // A slot left empty keeps the space bb wrote after "After ", which the line collapses.
      for (const [id, value] of Object.entries(expected[locale] ?? {})) expect(text(id).trim(), id).toBe(value);
    });

    it(`${locale}: reads the row again when bb writes the count with another separator (#400)`, async () => {
      document.body.innerHTML =
        `<div data-bb-plugin="bb--storage-retention"><details><summary id="found">1 000 worktrees<!-- --> found</summary></details></div>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      const summary = document.getElementById("found")!;
      const count = summary.firstChild as Text;
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        translator!.flush();
      };
      // An ASCII space: two numbers bb wrote apart, no count of a browser's.
      expect(summary.textContent).toContain("found");
      count.data = "1\u00a0000 worktrees";
      await settle();
      expect(summary.textContent).not.toContain("found");
      expect(summary.textContent).toContain("1\u00a0000");
      // bb writes it back with an ASCII space: the row's pieces read one by one again.
      summary.firstChild!.textContent = "1 000 worktrees";
      await settle();
      expect(summary.textContent).toContain("found");
      translator.stop();
      translator = null;
      expect(summary.textContent).toBe("1 000 worktrees found");
    });

    it(`${locale}: translates the machine row's pieces on bb's DOM`, () => {
      document.body.innerHTML =
        `<span class="block text-xs tabular-nums"><span><span class="whitespace-nowrap">12 MB in 3 threads<!-- -->\u00a0·</span> </span>` +
        `<span><span class="whitespace-nowrap">1.2 GB in 2 dev instances<!-- -->\u00a0·</span> </span>` +
        `<span><span class="whitespace-nowrap" id="free">40 GB free</span></span></span>` +
        `<span id="status">Offline · last seen 2d ago</span><span id="scan">scanned 5m ago</span>`;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates, rows: rowsFor(locale), root: document.body, editorPlaceholders: [] });
      translator.start();
      expect(document.getElementById("free")!.textContent).toBe(translate("40 GB free"));
      expect(document.getElementById("status")!.textContent).toBe(translate("Offline · last seen 2d ago"));
      expect(document.getElementById("scan")!.textContent).toBe(translate("scanned 5m ago"));
      expect(document.body.textContent).toContain(translate("12 MB in 3 threads")!);
      expect(document.body.textContent).toContain(translate("1.2 GB in 2 dev instances")!);
    });
  }
});
