// @vitest-environment jsdom
/**
 * The shipped row entries of every language of the registry, on the DOM
 * shapes bb renders: every entry compiles, every spelling and plural form
 * fills only its slots, nothing English or marker-like is left in a
 * translated slot, and turning translation off restores bb's text.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ROWS, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compileRows, literalsOf, splitMarkers } from "./rows.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

/**
 * A row as bb renders it: each piece in its own span, a " " text node
 * between two pieces. Placeholders get `count` and a folder, a list counts
 * of two kinds, a fixed piece a command. The last piece of an entry with `trailingSibling` is a mention
 * (the recipient's thread link), the one shape that entry takes.
 */
function rowOf(english: string, count: number, trailingSibling = false, bare = false): HTMLElement {
  const row = document.createElement("span");
  const slots = splitMarkers(english)!;
  slots.forEach((slot, index) => {
    if (index > 0) row.append(" ");
    if (bare) {
      // bb's text nodes of one element, as "Sign out of " and the account's name.
      row.append(slot.kind === "FIXED" ? "ls -la" : slot.raw.trim());
      return;
    }
    const span = document.createElement("span");
    span.dataset.kind = slot.kind;
    if (trailingSibling && index === slots.length - 1) span.dataset.promptMention = "true";
    span.textContent =
      slot.kind === "FIXED"
        ? "ls -la"
        : slot.raw
            .trim()
            .replace(/\{list\d*\}/g, `${count} ${count === 1 ? "file" : "files"}, 1 search`)
            .replace(/\{n\d*\}/g, String(count))
            .replace(/\{name\d*\}/g, "src/app");
    row.append(span);
  });
  return row;
}

function start(locale: DictionaryLocale): Translator {
  return begin(locale, undefined);
}

const file = (locale: string) => join(dirname(fileURLToPath(import.meta.url)), "..", "dict", locale, "rows.json");

/** Counts that reach every plural form of the languages: one, few, many, other. */
const COUNTS = [1, 2, 5, 21];

/**
 * English words a language's glossary keeps on purpose, so a translated slot
 * may show them: Brazilian Portuguese says "branch" («Nova branch») and
 * "issue" («abriu esta issue»), Spanish "plan" («Actualizando» + «plan»),
 * both "plugin" («paso de plugin»), "pull request" (the GitHub plugin's
 * «abrió esta pull request», #253) and "min", their own abbreviation of
 * the minutes («hace 5 min», «há 5 min»; the Account Pooler's "used 5 min
 * ago", #306), and "total", a word of their own (a run's «1m 34s en total»,
 * «1m 34s no total», #366), and "worktree", the Git word both glossaries keep
 * (Storage & retention's «3 worktrees encontrados», #273). German and
 * Brazilian Portuguese write GitHub PR Status's "3 PRs" as English does
 * ("PR" stays in every glossary, #273 tier 2 part 2). German, Spanish and
 * Brazilian Portuguese keep "host", their glossaries' word (bb connect's
 * reasons, #421).
 */
// Product names and abbreviations every glossary keeps as written (rule 1):
// "Git" and "CLI" in the lines split around a value (#474), "SDK" in a
// blocked update's reason (#479).
const NAMES = ["Git", "CLI", "MCP", "SDK"];
const KEPT_ENGLISH: Partial<Record<DictionaryLocale, readonly string[]>> = {
  // Spanish and Brazilian Portuguese spell these words as English does
  // ("apps", "https", "local", "terminal", "web", "marketplace", "tokens"
  // by the glossary, #474).
  "pt-BR": [
    ...NAMES,
    ...["branch", "Branch", "plugin", "plugins", "issue", "pull", "request", "min", "URL", "Hub", "total", "worktree", "worktrees", "PRs", "host"],
    ...["apps", "backup", "desktop", "https", "local", "marketplace", "site", "terminal", "tokens", "web"],
  ],
  es: [
    ...NAMES,
    ...["plan", "plugin", "plugins", "pull", "request", "min", "URL", "Hub", "total", "worktree", "worktrees", "host"],
    ...["apps", "compatible", "https", "local", "marketplace", "terminal", "tokens", "web"],
  ],
  // Kept as written by the glossary's rule 1 (bb connect's "private URL like …").
  uk: [...NAMES, "URL"],
  // bb connect's "private URL like …" (#330), German's adjective spelled
  // as the English one («eine private URL»); German, Spanish and Brazilian
  // Portuguese say "Hub" for the Account Pooler's hub, as in its settings,
  // German "Agent" for an agent (Agent-Threads), "Branch" for a branch
  // ("Branch von:") and "Browser" in "Browser-Automatisierung".
  ru: [...NAMES, "URL"],
  de: [...NAMES, "URL", "private", "Hub", "PRs", "Host", "Agent", "Browser", "Branch"],
  "zh-CN": [...NAMES, "URL"],
  ja: [...NAMES, "URL"],
  ko: [...NAMES, "URL"],
  // Latin abbreviations stay in zh-TW (glossary: API, CLI, SSH, URL).
  "zh-TW": [...NAMES, "URL"],
};

/**
 * bb's words a translated slot keeps as bb writes them, left out of its
 * English before its words are looked for in the translation: a command in
 * backticks (bb connect's reason "Run `bb connect unexpose 5173 --host
 * host_2` to prune this share.", #421), the product's name "bb connect"
 * and its section in Settings > Machines ("via Connect"), and a plugin
 * manifest's field ("engines.bb" in a blocked update's reason, #479). The
 * command's survival is checked in server-text-leftovers.test.ts.
 */
function keptAsWritten(english: string): string {
  return english
    .replace(/`[^`]*`/g, " ")
    .replace(/\bbb connect\b/g, " ")
    .replace(/\bvia Connect\b/g, "via")
    .replace(/\bengines\.\w+/g, " ");
}

/**
 * An entry's English as a test's title, its markers short: `[A]` for a
 * piece, `[C: fixed]` for a fixed one ("[A]Waiting for approval [B]to run
 * [C: fixed]").
 */
function titleOf(english: string): string {
  return english.replace(/__BB_(NODE|FIXED)_([A-Z])__/g, (_, kind: string, letter: string) =>
    kind === "FIXED" ? `[${letter}: fixed]` : `[${letter}]`,
  );
}

describe.each(REGISTRY)("row entries of %s", (locale) => {
  const entries = ROWS[locale];

  it("are dict/<lang>/rows.json as the build reads it, or none without the file", () => {
    if (!existsSync(file(locale))) {
      expect(entries).toEqual([]);
      expect(rowsFor(locale)).toBeNull();
      return;
    }
    const raw = JSON.parse(readFileSync(file(locale), "utf8")) as unknown[];
    expect(entries).toHaveLength(raw.length);
  });

  it("all compile", () => {
    const rules = compileRows(locale, entries, {
      onInvalid: (error) => {
        throw error;
      },
    });
    expect(rules === null).toBe(entries.length === 0);
  });

  // One case per entry: a case stays small under host load, and a failure names the entry (#301).
  // A plain `it` per entry: `it.each` would read `%` and `$5` in an entry's English as its own placeholders.
  for (const entry of entries) {
    it(`${titleOf(entry.en)} fills its slots on bb's DOM and nothing else, and is restored`, () => {
      for (const english of entry.en.split("|")) {
        // A row with one translated piece is bb's text nodes of one element
        // ("Sign out of " and a name, bb connect's "since " and a time): in
        // a span of its own the piece would hold the row's every translated
        // piece, and a value from outside that span never completes a row.
        const slots = splitMarkers(english)!;
        const bare = slots.filter((slot) => slot.kind !== "FIXED").length === 1 && entry.trailingSibling !== true;
        for (const count of COUNTS) {
          const row = rowOf(english, count, entry.trailingSibling === true, bare);
          document.body.replaceChildren(row);
          const before = [...row.childNodes].map((node) => node.textContent);
          const tr = start(locale);
          const after = [...row.childNodes].map((node) => node.textContent);
          const label = `${english} (${count})`;
          expect(row.childNodes.length, label).toBe(before.length);
          expect(row.textContent, label).not.toMatch(/__BB_|_BB_/);
          const parts = bare
            ? slots.map((slot, index) => ({ kind: slot.kind, text: row.childNodes[index * 2]!.textContent! }))
            : [...row.querySelectorAll("span")].map((span) => ({ kind: span.dataset.kind, text: span.textContent! }));
          expect(parts, label).toHaveLength(slots.length);
          parts.forEach(({ kind, text }, index) => {
            if (kind === "FIXED") {
              expect(text, label).toBe("ls -la");
            } else {
              // A translated slot reads no English word of its piece.
              const shown = new Set(text.match(/\p{L}+/gu) ?? []);
              const words = keptAsWritten(before[index * 2]!).match(/[A-Za-z]{3,}/g) ?? [];
              for (const word of words) {
                if (word === "src" || word === "app") continue;
                if (KEPT_ENGLISH[locale]?.includes(word)) continue;
                expect(shown.has(word), `${label}: "${word}" in "${text}"`).toBe(false);
              }
            }
          });
          // Only spaces between pieces may change, and only to nothing.
          after.forEach((text, index) => {
            if (index % 2 === 1) expect([" ", ""], label).toContain(text);
          });
          tr.stop();
          translator = null;
          expect([...row.childNodes].map((node) => node.textContent), label).toEqual(before);
        }
      }
    });
  }
});

/**
 * The rows of issue #14 and #73 as they read on screen, in the timeline's
 * wrapped layout and in the dialogs (text with spaces between the pieces).
 */
const SHOWN: Record<string, readonly [string, string, string, string, string]> = {
  //       approval row, permission row, file listing, delete dialog (3 child threads),
  //       header of a group waiting for approval
  ru: [
    "Ожидание одобрения на запуск ls -la",
    "Ожидание разрешения на использование SandboxNetworkAccess",
    "Выведены файлы в .",
    "Его 3 дочерних треда тоже будут удалены. Это действие нельзя отменить.",
    "Ожидание одобрения: 2 команды",
  ],
  de: [
    "Warte auf Freigabe zum Ausführen von ls -la",
    "Warte auf Berechtigung zur Verwendung von SandboxNetworkAccess",
    "Hat Dateien in . aufgelistet",
    "Seine 3 Unter-Threads werden ebenfalls gelöscht. Diese Aktion lässt sich nicht rückgängig machen.",
    "Warte auf Freigabe für 2 Befehle",
  ],
  "zh-CN": [
    "正在等待批准以运行 ls -la",
    "正在等待权限以使用 SandboxNetworkAccess",
    "已列出 . 中的文件",
    "该对话的 3 个子对话也将被删除。 此操作无法撤销。",
    "正在等待批准：2 条命令",
  ],
  "zh-TW": [
    "正在等待核准以執行 ls -la",
    "正在等待權限以使用 SandboxNetworkAccess",
    "已列出 . 中的檔案",
    "該對話的 3 個子對話也將被刪除。 此操作無法復原。",
    "正在等待核准：2 個命令",
  ],
  ja: [
    "実行の承認を待っています：ls -la",
    "使用の権限を待っています：SandboxNetworkAccess",
    "ファイル一覧を取得しました：.",
    "このスレッドの3件の子スレッドも削除されます。 この操作は取り消せません。",
    "承認を待っています：2件のコマンド",
  ],
  ko: [
    "실행 승인 기다리는 중: ls -la",
    "사용 권한 기다리는 중: SandboxNetworkAccess",
    "파일 목록 조회됨: .",
    "이 스레드의 하위 스레드 3개도 삭제됩니다. 이 작업은 되돌릴 수 없습니다.",
    "승인 기다리는 중: 명령 2개",
  ],
  uk: [
    "Очікування схвалення на запуск ls -la",
    "Очікування дозволу на використання SandboxNetworkAccess",
    "Отримано список файлів у .",
    "Його 3 дочірні треди теж буде видалено. Цю дію не можна скасувати.",
    "Очікування схвалення: 2 команди",
  ],
  es: [
    "Esperando aprobación para ejecutar ls -la",
    "Esperando permiso para usar SandboxNetworkAccess",
    "Se listaron los archivos de .",
    "Sus 3 hilos hijo también se eliminarán. Esta acción no se puede deshacer.",
    "Esperando aprobación para 2 comandos",
  ],
  "pt-BR": [
    "Aguardando aprovação para executar ls -la",
    "Aguardando permissão para usar SandboxNetworkAccess",
    "Foram listados os arquivos em .",
    "Suas 3 conversas filhas também serão excluídas. Esta ação não pode ser desfeita.",
    "Aguardando aprovação para 2 comandos",
  ],
};

/** Text nodes as React renders them: separate, with spaces between the pieces. */
function render(...parts: (string | [string])[]): HTMLElement {
  const element = document.createElement("p");
  for (const part of parts) {
    if (typeof part === "string") {
      element.append(part);
    } else {
      const span = document.createElement("span");
      span.textContent = part[0];
      element.append(span);
    }
  }
  document.body.append(element);
  return element;
}

describe.each(REGISTRY)("the rows of #14 and #73 in %s", (locale) => {
  it("read as one translated sentence", () => {
    const expected = SHOWN[locale];
    expect(expected, `add ${locale} to SHOWN`).toBeDefined();
    const approval = render(["Waiting for approval"], " ", ["to run"], " ", ["ls -la"]);
    const permission = render(["Waiting for permission"], " ", ["to use"], " ", ["SandboxNetworkAccess"]);
    const listed = render(["Listed"], " ", ["files in ."]);
    const dialog = render("Its", " ", ["3 child threads"], " ", "will be deleted too.", " ", "This action cannot be undone.");
    const group = render(["Waiting"], " ", ["for approval on 2 commands"]);
    start(locale);
    expect([approval, permission, listed, dialog, group].map((element) => element.textContent)).toEqual(expected);
  });
});

/**
 * The search rows of #113 and the exploration group headers of #117 and
 * #122, as bb renders them in the timeline: a verb and a content piece. Per
 * language: query and folder, query, folder, neither, a search in progress,
 * a group header of one kind done and in progress, and one of several kinds
 * done and in progress.
 */
const SEARCH_SHOWN: Record<
  string,
  readonly [string, string, string, string, string, string, string, string, string]
> = {
  ru: [
    "Выполнен поиск «useState» в src",
    "Выполнен поиск «useState»",
    "Выполнен поиск в src",
    "Выполнен поиск по файлам",
    "Ищет «useState» в src",
    "Изучено: 3 файла",
    "Изучает 1 поиск",
    "Изучено: 2 файла, 1 поиск",
    "Изучает 1 файл, 2 поиска, 5 списков",
  ],
  uk: [
    "Виконано пошук «useState» у src",
    "Виконано пошук «useState»",
    "Виконано пошук у src",
    "Виконано пошук у файлах",
    "Шукає «useState» у src",
    "Вивчено: 3 файли",
    "Вивчає 1 пошук",
    "Вивчено: 2 файли, 1 пошук",
    "Вивчає 1 файл, 2 пошуки, 5 списків",
  ],
  de: [
    "Gesucht nach „useState“ in src",
    "Gesucht nach „useState“",
    "Gesucht in src",
    "Gesucht in Dateien",
    "Sucht nach „useState“ in src",
    "Erkundet: 3 Dateien",
    "Wird erkundet: 1 Suche",
    "Erkundet: 2 Dateien, 1 Suche",
    "Wird erkundet: 1 Datei, 2 Suchen, 5 Listen",
  ],
  es: [
    "Se buscó «useState» en src",
    "Se buscó «useState»",
    "Se buscó en src",
    "Se buscó en los archivos",
    "Buscando «useState» en src",
    "Explorado: 3 archivos",
    "Explorando 1 búsqueda",
    "Explorado: 2 archivos, 1 búsqueda",
    "Explorando 1 archivo, 2 búsquedas, 5 listas",
  ],
  "pt-BR": [
    "Buscou “useState” em src",
    "Buscou “useState”",
    "Buscou em src",
    "Buscou nos arquivos",
    "Buscando “useState” em src",
    "Explorou 3 arquivos",
    "Explorando 1 busca",
    "Explorou 2 arquivos, 1 busca",
    "Explorando 1 arquivo, 2 buscas, 5 listas",
  ],
  ja: [
    "検索しました：src 内の「useState」",
    "検索しました：「useState」",
    "検索しました：src 内",
    "ファイルを検索しました",
    "検索中：src 内の「useState」",
    "探索：3個のファイル",
    "探索中：1回の検索",
    "探索：2個のファイル、1回の検索",
    "探索中：1個のファイル、2回の検索、5件の一覧",
  ],
  ko: [
    "검색함: src에서 “useState”",
    "검색함: “useState”",
    "검색함: src에서",
    "파일 검색함",
    "검색 중: src에서 “useState”",
    "탐색함: 파일 3개",
    "탐색 중: 검색 1회",
    "탐색함: 파일 2개, 검색 1회",
    "탐색 중: 파일 1개, 검색 2회, 목록 5개",
  ],
  "zh-CN": [
    "已搜索 src 中的“useState”",
    "已搜索“useState”",
    "已搜索 src",
    "已搜索文件",
    "正在搜索 src 中的“useState”",
    "已探索 3 个文件",
    "正在探索 1 次搜索",
    "已探索 2 个文件、1 次搜索",
    "正在探索 1 个文件、2 次搜索、5 个列表",
  ],
  "zh-TW": [
    "已搜尋 src 中的「useState」",
    "已搜尋「useState」",
    "已搜尋 src",
    "已搜尋檔案",
    "正在搜尋 src 中的「useState」",
    "已探索 3 個檔案",
    "正在探索 1 次搜尋",
    "已探索 2 個檔案、1 次搜尋",
    "正在探索 1 個檔案、2 次搜尋、5 個清單",
  ],
};

describe.each(REGISTRY)("search rows and exploration headers (#113, #117, #122) in %s", (locale) => {
  const timeline = (verb: string, content: string) => render([verb], " ", [content]);

  it("read as one translated sentence", () => {
    const expected = SEARCH_SHOWN[locale];
    expect(expected, `add ${locale} to SEARCH_SHOWN`).toBeDefined();
    const rows = [
      timeline("Searched", "for useState in src"),
      timeline("Searched", "for useState"),
      timeline("Searched", "in src"),
      timeline("Searched", "files"),
      timeline("Searching", "for useState in src"),
      timeline("Explored", "3 files"),
      timeline("Exploring", "1 search"),
      // Several kinds: a `{list}` (#122).
      timeline("Explored", "2 files, 1 search"),
      timeline("Exploring", "1 file, 2 searches, 5 lists"),
    ];
    start(locale);
    expect(rows.map((element) => element.textContent)).toEqual(expected);
  });

  it("split a query that contains ' in ' at the last ' in ', before the folder", () => {
    // bb writes `for ${query} in ${path}`; a folder rarely contains " in ", a
    // query may ("for x in"), so the greedy {name} keeps it in the query.
    const row = timeline("Searched", "for key in obj in src/app");
    const plain = timeline("Searched", "for useState in src/app");
    start(locale);
    const [, content] = [...row.querySelectorAll("span")].map((span) => span.textContent!);
    const [, reference] = [...plain.querySelectorAll("span")].map((span) => span.textContent!);
    expect(content).toBe(reference!.replace("useState", "key in obj"));
  });

  it("take a query or folder of up to 240 characters, as a template's {name} (#141)", () => {
    const query = `${"x".repeat(71)}_useState`;
    const folder = `src/${"y".repeat(236)}`;
    expect([query.length, folder.length]).toEqual([80, 240]);
    const row = timeline("Searched", `for ${query} in ${folder}`);
    const plain = timeline("Searched", "for useState in src/app");
    start(locale);
    const [, content] = [...row.querySelectorAll("span")].map((span) => span.textContent!);
    const [, reference] = [...plain.querySelectorAll("span")].map((span) => span.textContent!);
    expect(content).toBe(reference!.replace("useState", query).replace("src/app", folder));
  });

  it("leave a query or folder over 240 characters to the pieces", () => {
    const long = `${"x".repeat(232)}_useState`;
    const rows = [
      timeline("Searched", `for ${long} in src`),
      timeline("Searched", `for useState in src/${long}`),
      timeline("Searched", `for ${long}`),
    ];
    start(locale);
    const searched = dictionaryFor(locale)["Searched"] ?? "Searched";
    for (const row of rows) {
      const [verb, content] = [...row.querySelectorAll("span")].map((span) => span.textContent!);
      expect(verb).toBe(searched);
      expect(content).toMatch(/^for /);
    }
  });
});

/**
 * Tools with their own label (Claude Code's Grep and Glob) put it before
 * bb's content piece: "Searched files" + "for Hello in README.md", "Found
 * files" + "matching *.md in src".
 */
const TOOL_SHOWN: Record<string, readonly [grep: string, glob: string]> = {
  ru: ["Выполнен поиск «Hello» в README.md", "Найдены файлы по шаблону «*.md» в src"],
  uk: ["Виконано пошук «Hello» у README.md", "Знайдено файли за шаблоном «*.md» у src"],
  de: ["Gesucht nach „Hello“ in README.md", "Dateien gefunden passend zu „*.md“ in src"],
  es: ["Se buscó «Hello» en README.md", "Archivos encontrados con el patrón «*.md» en src"],
  "pt-BR": ["Buscou “Hello” em README.md", "Arquivos encontrados com o padrão “*.md” em src"],
  ja: ["検索しました：README.md 内の「Hello」", "ファイルを見つけました：src 内のパターン「*.md」"],
  ko: ["검색함: README.md에서 “Hello”", "파일 찾음: src에서 패턴 “*.md”"],
  "zh-CN": ["已搜索 README.md 中的“Hello”", "已找到 src 中匹配“*.md”的文件"],
  "zh-TW": ["已搜尋 README.md 中的「Hello」", "已找到 src 中符合「*.md」的檔案"],
};

describe.each(REGISTRY)("search rows of tools with their own label in %s", (locale) => {
  const timeline = (verb: string, content: string) => render([verb], " ", [content]);

  it("read as one translated sentence", () => {
    expect(TOOL_SHOWN[locale], `add ${locale} to TOOL_SHOWN`).toBeDefined();
    const rows = [timeline("Searched files", "for Hello in README.md"), timeline("Found files", "matching *.md in src")];
    start(locale);
    expect(rows.map((element) => element.textContent)).toEqual(TOOL_SHOWN[locale]);
  });

  it("keep a query with tabs or spaces at its edges exactly as bb wrote it", () => {
    const tabs = timeline("Searched", "for foo\tin\tbar");
    const edges = timeline("Searched", "for  foo ");
    const inner = timeline("Searched", "for a  b in src");
    start(locale);
    const content = (row: HTMLElement) => row.querySelectorAll("span")[1]!.textContent!;
    // Never a query "foo" in a folder "bar": the tabs stay in the query.
    expect(content(tabs)).toContain("foo\tin\tbar");
    expect(content(edges)).toBe("for  foo ");
    expect(content(inner)).toContain("a  b");
    expect(content(inner)).not.toMatch(/^for /);
  });
});

/**
 * The branch picker's "New branch" (#116): bb renders it as
 * `<span class="flex … gap-1"><span>New</span><span class="… text-muted-foreground">branch</span></span>`,
 * two pieces without a text node between them, spaced by the CSS gap: the
 * picker's item under "Start from:" (bb 0.52.0 passes "New branch" to that
 * label only there; the composer's button reads "New branch from: <base>").
 */
const NEW_BRANCH_SHOWN: Record<string, readonly [string, string]> = {
  ru: ["Новая", "ветка"],
  de: ["Neuer", "Branch"],
  "zh-CN": ["新", "分支"],
  ja: ["新しい", "ブランチ"],
  uk: ["Нова", "гілка"],
  es: ["Nueva", "rama"],
  "pt-BR": ["Nova", "branch"],
  ko: ["새", "브랜치"],
  "zh-TW": ["新", "分支"],
};

describe.each(REGISTRY)("the branch picker's New branch (#116) in %s", (locale) => {
  function newBranch(): HTMLElement {
    const label = document.createElement("span");
    label.className = "flex min-w-0 items-baseline gap-1";
    const word = document.createElement("span");
    word.textContent = "New";
    const muted = document.createElement("span");
    muted.className = "shrink-0 text-muted-foreground";
    muted.textContent = "branch";
    label.append(word, muted);
    const item = document.createElement("div");
    item.setAttribute("role", "option");
    item.title = "New branch";
    item.append(label);
    document.body.append(item);
    return item;
  }

  it("translates both pieces as one label, never half English", () => {
    const expected = NEW_BRANCH_SHOWN[locale];
    expect(expected, `add ${locale} to NEW_BRANCH_SHOWN`).toBeDefined();
    const item = newBranch();
    const tr = start(locale);
    const pieces = [...item.querySelectorAll("span span")].map((span) => span.textContent);
    expect(pieces).toEqual(expected);
    expect(item.title).toBe(dictionaryFor(locale)["New branch"]);
    tr.stop();
    translator = null;
    expect([...item.querySelectorAll("span span")].map((span) => span.textContent)).toEqual(["New", "branch"]);
  });
});

/**
 * Branches named like a row's pieces side by side (#164). The Git panel's
 * branch list (bb 0.52.0, the Git plugin): a header, then each branch a
 * button of its own, its `data-value` and `title` the name, the name in a
 * span between two icons. Branches "New" and "branch" there are two labels,
 * never the row "New branch": each button reads as it does alone. In the
 * branch picker of a new thread's workspace, the action "New branch" (one
 * button, two spans) is still one row beside such branches, which keep
 * their names.
 */
describe.each(REGISTRY)("branches named like a row's pieces, side by side (#164) in %s", (locale) => {
  const gitBranch = (name: string) =>
    `<button type="button" data-branch-picker-row="" data-value="${name}" title="${name}" class="flex w-full min-w-0 items-center gap-2 text-left text-xs">` +
    `<svg></svg><span class="min-w-0 whitespace-normal break-words flex-1">${name}</span><svg></svg></button>`;
  const gitList = (names: readonly string[]) =>
    `<div class="flex min-h-0 flex-col"><div class="text-xs font-medium text-muted-foreground sticky top-0 z-20">Branches</div>` +
    `${names.map(gitBranch).join("")}</div>`;
  const names = () => [...document.querySelectorAll("button > span")].map((span) => span.textContent);

  it.each([
    ["New", "branch"],
    ["Waiting for approval", "to run", "ls"],
  ])("reads each branch's button in the Git panel as a label of its own: %s, %s", (...branches) => {
    const all = ["main", ...branches, "dev"];
    const alone = all.map((name) => {
      document.body.innerHTML = gitList([name]);
      const tr = start(locale);
      const [shown] = names();
      tr.stop();
      translator = null;
      return shown;
    });
    document.body.innerHTML = gitList(all);
    start(locale);
    expect(names()).toEqual(alone);
  });

  it("keeps the action New branch one row beside branches New and branch in a new thread's branch picker", () => {
    const branch = (name: string) =>
      `<button type="button" data-branch-picker-row="" data-value="branch:${name}" title="${name}">` +
      `<svg></svg><span class="min-w-0 flex-1 truncate">${name}</span><svg></svg></button>`;
    document.body.innerHTML =
      `<div><button type="button" data-branch-picker-row="" data-value="intent:new" title="New branch" id="action"><svg></svg>` +
      `<span class="flex min-w-0 items-baseline gap-1"><span>New</span><span class="shrink-0 text-muted-foreground">branch</span></span></button>` +
      `${branch("New")}${branch("branch")}</div>`;
    start(locale);
    expect([...document.querySelectorAll("#action span span")].map((span) => span.textContent)).toEqual(NEW_BRANCH_SHOWN[locale]);
    expect([...document.querySelectorAll('[data-value^="branch:"] > span')].map((span) => span.textContent)).toEqual(["New", "branch"]);
  });
});

/**
 * Settings → bb connect with remote access off (bb 0.52.0): bb writes its
 * sentence, then the address of this bb if it has one (" at me.getbb.app"),
 * then the period, as three text nodes of one paragraph. Japanese, Korean
 * and Traditional Chinese put the address inside the sentence (#78, #161);
 * Brazilian Portuguese keeps bb's order and translates " at" with the
 * sentence (#161).
 */
const CONNECT_OFF_SHOWN: Partial<Record<DictionaryLocale, readonly [string, string]>> = {
  ja: [
    "この bb は bb アカウントにサインインしたままです。リモートアクセスをオンにすると、再び me.getbb.app でアクセスできます。",
    "この bb は bb アカウントにサインインしたままです。リモートアクセスをオンにすると、再びアクセスできます。",
  ],
  "zh-TW": [
    "此 bb 仍保持登入你的 bb 帳號。開啟遠端存取後，即可再次透過 me.getbb.app 存取。",
    "此 bb 仍保持登入你的 bb 帳號。開啟遠端存取後，即可再次存取。",
  ],
  "pt-BR": [
    "Este bb continua conectado à sua conta bb. Ative o acesso remoto para acessá-lo de novo em me.getbb.app.",
    "Este bb continua conectado à sua conta bb. Ative o acesso remoto para acessá-lo de novo.",
  ],
  ko: [
    "이 bb는 bb 계정에 로그인된 상태로 유지됩니다. 원격 액세스를 켜면 me.getbb.app에서 다시 접속할 수 있습니다.",
    "이 bb는 bb 계정에 로그인된 상태로 유지됩니다. 원격 액세스를 켜면 다시 접속할 수 있습니다.",
  ],
};

describe.each(Object.keys(CONNECT_OFF_SHOWN) as DictionaryLocale[])("the remote-access-off sentence of bb connect in %s", (locale) => {
  const SENTENCE = "This bb stays signed in to your bb account. Turn remote access on to reach it again";
  const [withAddress, withoutAddress] = CONNECT_OFF_SHOWN[locale]!;

  it("reads as one sentence with the address inside it", () => {
    const paragraph = render(SENTENCE, " at me.getbb.app", ".");
    start(locale);
    expect(paragraph.textContent).toBe(withAddress);
    translator!.stop();
    translator = null;
    expect(paragraph.textContent).toBe(`${SENTENCE} at me.getbb.app.`);
  });

  it("reads as one sentence without an address", () => {
    const paragraph = render(SENTENCE, ".");
    start(locale);
    expect(paragraph.textContent).toBe(withoutAddress);
  });
});

/** The same sentence in uk and es (#161): with the address, and without. */
const REMOTE_ACCESS_OFF: Record<"uk" | "es", readonly [string, string]> = {
  uk: [
    "Цей bb залишається в твоєму обліковому записі bb. Увімкни віддалений доступ, щоб знову зв’язатися з ним за адресою me.getbb.app.",
    "Цей bb залишається в твоєму обліковому записі bb. Увімкни віддалений доступ, щоб знову зв’язатися з ним.",
  ],
  es: [
    "Este bb mantiene la sesión iniciada en tu cuenta de bb. Activa el acceso remoto para volver a acceder a él en me.getbb.app.",
    "Este bb mantiene la sesión iniciada en tu cuenta de bb. Activa el acceso remoto para volver a acceder a él.",
  ],
};

describe.each(["uk", "es"] as const)("the remote-access-off sentence of bb connect in %s", (locale) => {
  const SENTENCE = "This bb stays signed in to your bb account. Turn remote access on to reach it again";

  it("reads as one sentence with the address in its place", () => {
    const paragraph = render(SENTENCE, " at me.getbb.app", ".");
    start(locale);
    expect(paragraph.textContent).toBe(REMOTE_ACCESS_OFF[locale][0]);
    translator!.stop();
    translator = null;
    expect(paragraph.textContent).toBe(`${SENTENCE} at me.getbb.app.`);
  });

  it("reads as one sentence without an address", () => {
    const paragraph = render(SENTENCE, ".");
    start(locale);
    expect(paragraph.textContent).toBe(REMOTE_ACCESS_OFF[locale][1]);
  });
});

/** The footer of the Account Pooler's account dialog on a 390 px phone (#161): Disable, Refresh usage, Sign in again, Remove. */
const ACCOUNT_FOOTER: Record<"uk" | "es" | "zh-TW", readonly string[]> = {
  uk: ["Вимкнути", "Оновити", "Увійти", "Прибрати"],
  es: ["Desactivar", "Actualizar", "Entrar", "Quitar"],
  // Han labels are narrower than the English ones; no short words needed.
  "zh-TW": ["停用", "重新整理用量", "重新登入", "移除"],
};

describe.each(["uk", "es", "zh-TW"] as const)("the Account Pooler's account dialog footer in %s (#161)", (locale) => {
  it("gives the Account Pooler's account dialog footer its short words", () => {
    const footer = document.createElement("div");
    for (const label of ["Disable", "Refresh usage", "Sign in again"]) {
      const button = document.createElement("button");
      button.textContent = label;
      footer.append(button);
    }
    footer.append(document.createElement("span"));
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    footer.append(remove);
    document.body.append(footer);
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      rows: rowsFor(locale),
      context: contextFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    expect([...footer.querySelectorAll("button")].map((button) => button.textContent)).toEqual(ACCOUNT_FOOTER[locale]);
  });
});

/**
 * bb's texts around a name or a value (#161, #324, #330), as bb 0.52
 * renders them: a name bb puts after its own words (an account's, a
 * repository's, a provider's) stays as written, even where it reads like one
 * of bb's labels ("Email", "Schedule", "Settings"); bb connect's sign-in
 * hint reads as one sentence around the private URL, its phone pairing note
 * around the dashboard's host, the Account Pooler's hub line around its
 * count and its machines, and bb harness's sign-in link around the
 * provider.
 */
const NAMED_TEXTS: Record<
  DictionaryLocale,
  Record<
    | "signOut"
    | "signedInAgain"
    | "connected"
    | "changes"
    | "privateUrl"
    | "phone"
    | "hubOn"
    | "hubOffNone"
    | "signInPage"
    | "signInAs"
    | "rejected",
    string
  >
> = {
  ru: {
    signOut: "Выйти из Email",
    signedInAgain: "Снова выполнен вход в Email",
    connected: "Подключено: Email",
    changes: "Не удалось прочитать изменения в Schedule: permission denied",
    privateUrl: "Удалённый доступ использует твой аккаунт bb. После входа этот bb получит личный URL вида you.getbb.app. Твой код и данные остаются на этой машине.",
    phone: "Каждый новый код срабатывает один раз. Доступ телефона можно отозвать в панели управления getbb.app.",
    hubOn: "Хаб принимает запросы · 3 в работе · используют: Server, Settings",
    hubOffNone: "Хаб не принимает запросы · 0 в работе · ни одна машина не использует · обновление…",
    signInPage: "Войти в Anthropic ",
    signInAs: "Войди как Settings. Войди на claude.ai, затем вставь код с последней страницы.",
    rejected: "getbb.app отклонил новое сопряжение. Получить новый код и попробовать снова.",
  },
  de: {
    signOut: "Abmelden von Email",
    signedInAgain: "Erneut angemeldet bei Email",
    connected: "Verbunden: Email",
    changes: "Fehler beim Lesen der Änderungen in Schedule: permission denied",
    privateUrl: "Der Fernzugriff verwendet dein bb-Konto. Sobald du dich anmeldest, erhält dieses bb eine private URL wie you.getbb.app. Dein Code und deine Daten bleiben auf diesem Rechner.",
    phone: "Jeder neue Code funktioniert nur einmal. Den Zugriff deines Handys kannst du im Dashboard von getbb.app widerrufen.",
    hubOn: "Hub nimmt Anfragen an · 3 in Bearbeitung · genutzt von Server, Settings",
    hubOffNone: "Hub nimmt keine Anfragen an · 0 in Bearbeitung · von keinem Rechner genutzt · wird aktualisiert…",
    signInPage: "Bei Anthropic anmelden",
    signInAs: "Melde dich als Settings an. Melde dich bei claude.ai an und füge dann den Code von der letzten Seite ein.",
    rejected: "getbb.app hat die neue Kopplung abgelehnt. Neuen Code holen und es erneut versuchen.",
  },
  "zh-CN": {
    signOut: "退出登录 Email",
    signedInAgain: "已重新登录到 Email",
    connected: "已连接 Email",
    changes: "无法读取更改： Schedule: permission denied",
    privateUrl: "远程访问使用你的 bb 账号。登录后，此 bb 会获得一个私有 URL，例如 you.getbb.app。你的代码和数据会保留在这台机器上。",
    phone: "每个新代码只能使用一次。 你可以在 getbb.app 仪表板中撤销手机的访问权限。",
    hubOn: "中心节点 正在接受请求 · 3 个请求进行中 · 使用的机器： Server, Settings",
    hubOffNone: "中心节点 未接受请求 · 0 个请求进行中 · 没有机器使用 · 正在刷新…",
    signInPage: "打开 Anthropic 登录页面",
    signInAs: "以 Settings 身份登录。 在 claude.ai 登录，然后粘贴最后一页上的代码。",
    rejected: "getbb.app rejected the new pairing. Get a new code and try again.",
  },
  ja: {
    signOut: "サインアウト： Email",
    signedInAgain: "再サインインしました： Email",
    connected: "接続しました： Email",
    changes: "変更を読み取れませんでした： Schedule: permission denied",
    privateUrl: "リモートアクセスには bb アカウントを使います。サインインすると、この bb に次のようなプライベート URL が割り当てられます：you.getbb.app。コードとデータはこのマシンに残ります。",
    phone: "新しいコードはそれぞれ1回だけ使えます。 スマートフォンのアクセスは getbb.app のダッシュボードから取り消せます。",
    hubOn: "ハブ 受付中 · 3件処理中 · 使用マシン： Server, Settings",
    hubOffNone: "ハブ 受付停止中 · 0件処理中 · 使用マシンなし · 更新中…",
    signInPage: " Anthropic にサインイン",
    signInAs: "Settings としてサインインしてください。 claude.ai でサインインし、最後のページに表示されたコードを貼り付けてください。",
    rejected: "getbb.app rejected the new pairing. Get a new code and try again.",
  },
  uk: {
    signOut: "Вийти з Email",
    signedInAgain: "Знову виконано вхід у Email",
    connected: "Під’єднано Email",
    changes: "Не вдалося прочитати зміни в Schedule: permission denied",
    privateUrl: "Віддалений доступ використовує твій обліковий запис bb. Після входу цей bb отримає приватну URL-адресу на кшталт you.getbb.app. Твій код і дані залишаються на цій машині.",
    phone: "Кожен новий код діє один раз. Доступ телефона можна відкликати на панелі керування getbb.app.",
    hubOn: "Хаб приймає запити · 3 в роботі · використовують: Server, Settings",
    hubOffNone: "Хаб не приймає запити · 0 в роботі · жодна машина не використовує · оновлення…",
    signInPage: "Увійти в Anthropic ",
    signInAs: "Увійди як Settings. Увійди на claude.ai, потім встав код з останньої сторінки.",
    rejected: "getbb.app відхилив нове сполучення. Отримати новий код і спробувати знову.",
  },
  es: {
    signOut: "Cerrar sesión en Email",
    signedInAgain: "Sesión iniciada de nuevo en Email",
    connected: "Conectado Email",
    changes: "No se pudieron leer los cambios de Schedule: permission denied",
    privateUrl: "El acceso remoto usa tu cuenta de bb. Al iniciar sesión, este bb obtiene una URL privada como you.getbb.app. Tu código y tus datos se quedan en esta máquina.",
    phone: "Cada código nuevo funciona una sola vez. Puedes revocar el acceso de tu teléfono desde el panel de getbb.app.",
    hubOn: "Hub acepta solicitudes · 3 en curso · lo usan: Server, Settings",
    hubOffNone: "Hub no acepta solicitudes · 0 en curso · ninguna máquina lo usa · actualizando…",
    signInPage: "Iniciar sesión en Anthropic ",
    signInAs: "Inicia sesión como Settings. Inicia sesión en claude.ai y luego pega el código de la última página.",
    rejected: "getbb.app rechazó la nueva vinculación. Obtener un código nuevo y volver a intentarlo.",
  },
  "pt-BR": {
    signOut: "Sair de Email",
    signedInAgain: "Login refeito em Email",
    connected: "Conta conectada: Email",
    changes: "Não foi possível ler as alterações em Schedule: permission denied",
    privateUrl: "O acesso remoto usa sua conta bb. Depois que você entrar, este bb recebe uma URL privada como you.getbb.app. Seu código e seus dados ficam nesta máquina.",
    phone: "Cada código novo funciona uma vez. Você pode revogar o acesso do seu celular no painel do getbb.app.",
    hubOn: "Hub aceita solicitações · 3 em andamento · usado por: Server, Settings",
    hubOffNone: "Hub não aceita solicitações · 0 em andamento · nenhuma máquina o usa · atualizando…",
    signInPage: "Entrar em Anthropic ",
    signInAs: "Entre como Settings. Entre no claude.ai e depois cole o código da página final.",
    rejected: "O getbb.app rejeitou o novo pareamento. Obter um novo código e tentar novamente.",
  },
  ko: {
    signOut: "로그아웃: Email",
    signedInAgain: "다시 로그인함: Email",
    connected: "연결됨: Email",
    changes: "변경 사항을 읽을 수 없음: Schedule: permission denied",
    privateUrl: "원격 액세스는 bb 계정을 사용합니다. 로그인하면 이 bb에 다음과 같은 비공개 URL이 부여됩니다: you.getbb.app. 코드와 데이터는 이 머신에 그대로 남습니다.",
    phone: "새 코드는 각각 한 번만 사용할 수 있습니다. 휴대폰의 액세스 권한은 getbb.app 대시보드에서 해지할 수 있습니다.",
    hubOn: "허브 요청 수락 중 · 3건 처리 중 · 사용 머신: Server, Settings",
    hubOffNone: "허브 요청 수락 안 함 · 0건 처리 중 · 사용 머신: 없음 · 새로 고치는 중…",
    signInPage: " Anthropic 로그인 페이지 열기",
    signInAs: "Settings 계정으로 로그인하세요. claude.ai에서 로그인한 다음 마지막 페이지의 코드를 붙여넣으세요.",
    rejected: "getbb.app rejected the new pairing. Get a new code and try again.",
  },
  "zh-TW": {
    signOut: "登出 Email",
    signedInAgain: "已重新登入 Email",
    connected: "已連線 Email",
    changes: "無法讀取變更，位置為 Schedule，原因為 permission denied",
    privateUrl: "遠端存取使用你的 bb 帳號。登入後，此 bb 會取得一個私人 URL，例如 you.getbb.app。程式碼和資料會保留在這台機器上。",
    phone: "每個新代碼只能使用一次。 你可以在 getbb.app 儀表板中撤銷手機的存取權。",
    hubOn: "中樞 正在接受要求 · 3 個要求處理中 · 使用的機器 Server, Settings",
    hubOffNone: "中樞 未接受要求 · 0 個要求處理中 · 沒有機器使用 · 正在重新整理…",
    signInPage: "開啟 Anthropic 登入頁面",
    signInAs: "以 Settings 身分登入。 在 claude.ai 登入，然後貼上最後一頁上的代碼。",
    rejected: "getbb.app rejected the new pairing. Get a new code and try again.",
  },
};

/** A text node per part, as bb renders an element's children: strings as text, `[tag, …parts]` as an element. */
function element(tag: string, ...parts: (string | Node)[]): HTMLElement {
  const node = document.createElement(tag);
  node.append(...parts);
  document.body.append(node);
  return node;
}

function startAll(locale: DictionaryLocale): Translator {
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    rows: rowsFor(locale),
    context: contextFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  return translator;
}

describe.each(Object.keys(NAMED_TEXTS) as (keyof typeof NAMED_TEXTS)[])("bb's texts around a name or a value, in %s (#330)", (locale) => {
  const shown = NAMED_TEXTS[locale];

  it("keeps an account's and a repository's name after bb's words as written", () => {
    // bb harness's "Sign out of <name>" (bb-harness `Pr`), the Account
    // Pooler's headings after a sign-in, the Git panel's error line.
    const button = element("button", "Sign out of ", "Email");
    const again = element("h3", "Signed in again to ", "Email");
    const connected = element("h3", "Connected ", "Email");
    const changes = element("p", "Couldn't read changes in ", "Schedule", ": ", "permission denied");
    startAll(locale);
    expect(button.textContent).toBe(shown.signOut);
    expect(again.textContent).toBe(shown.signedInAgain);
    expect(connected.textContent).toBe(shown.connected);
    expect(changes.textContent).toBe(shown.changes);
    expect(button.childNodes[1]!.textContent).toBe("Email");
    expect(changes.childNodes[1]!.textContent).toBe("Schedule");
    translator!.stop();
    translator = null;
    expect(button.textContent).toBe("Sign out of Email");
    expect(changes.textContent).toBe("Couldn't read changes in Schedule: permission denied");
  });

  it("reads bb connect's sign-in hint with the private URL as one sentence", () => {
    const url = document.createElement("span");
    url.append("you.", "getbb.app");
    const paragraph = element(
      "p",
      "Remote access uses your bb account. Once you sign in, this bb gets a private URL like",
      " ",
      url,
      ". Your code and data stay on this machine.",
    );
    startAll(locale);
    expect(paragraph.textContent).toBe(shown.privateUrl);
    expect(url.textContent).toBe("you.getbb.app");
  });

  it("reads bb connect's phone pairing note with the dashboard's host as one sentence", () => {
    // connect `Ga`: the note's six children, the host a text of its own.
    const note = element("p", "Each new code works once.", " ", "You can revoke your phone’s access from the ", "getbb.app", " ", "dashboard.");
    startAll(locale);
    expect(note.textContent).toBe(shown.phone);
    expect(note.childNodes[3]!.textContent).toBe("getbb.app");
    translator!.stop();
    translator = null;
    expect(note.textContent).toBe("Each new code works once. You can revoke your phone’s access from the getbb.app dashboard.");
  });

  it("reads the Account Pooler's hub line whole, the machines' names as written", () => {
    // account-pool: "Hub ", the state, " ·", " ", the count, " in flight ·
    // used by ", the machines joined with ", " or "no machines", then
    // " · refreshing…" while bb refreshes.
    const on = element("p", "Hub ", "accepting", " ·", " ", "3", " in flight · used by ", "Server, Settings");
    const off = element("p", "Hub ", "not accepting", " ·", " ", "0", " in flight · used by ", "no machines", " · refreshing…");
    startAll(locale);
    expect(on.textContent).toBe(shown.hubOn);
    expect(off.textContent).toBe(shown.hubOffNone);
    expect(on.textContent).not.toMatch(/accepting|in flight|used by/);
    expect(off.textContent).not.toMatch(/accepting|in flight|no machines|refreshing/);
    translator!.stop();
    translator = null;
    expect(on.textContent).toBe("Hub accepting · 3 in flight · used by Server, Settings");
    expect(off.textContent).toBe("Hub not accepting · 0 in flight · used by no machines · refreshing…");
  });

  it("reads a lone machine named \"no machines\" as bb's words, a known limitation", () => {
    // bb writes "no machines" where no machine uses the hub; a machine of
    // that name is the same text, so the more specific row takes it.
    const line = element("p", "Hub ", "not accepting", " ·", " ", "0", " in flight · used by ", "no machines", " · refreshing…");
    const spaced = element("p", "Hub ", "not accepting", " ·", " ", "0", " in flight · used by ", "no  machines", " · refreshing…");
    startAll(locale);
    expect(line.textContent).toBe(shown.hubOffNone);
    expect(spaced.textContent).toBe(shown.hubOffNone);
  });

  it("reads bb harness's sign-in link around the provider's name (#324)", () => {
    // bb-harness: the link button's children "Open the ", the provider's
    // name, " sign-in page" and the ExternalLink icon.
    const link = element("a", "Open the ", "Settings", " sign-in page", document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    link.setAttribute("href", "https://claude.ai/oauth/authorize");
    const provider = element("a", "Open the ", "Anthropic", " sign-in page");
    provider.setAttribute("href", "https://claude.ai/oauth/authorize");
    startAll(locale);
    expect(provider.textContent).toBe(shown.signInPage);
    expect(link.childNodes[1]!.textContent).toBe("Settings");
    expect(link.textContent).toBe(shown.signInPage.replace("Anthropic", "Settings"));
    expect(link.querySelector("svg")).not.toBeNull();
    translator!.stop();
    translator = null;
    expect(provider.textContent).toBe("Open the Anthropic sign-in page");
  });

  it("reads the Account Pooler's \"Sign in as <account>.\" with the account as written", () => {
    // account-pool: `Sign in as ${email ?? label}. ` before the provider's
    // instruction, two text nodes of one paragraph.
    const paragraph = element("p", "Sign in as Settings. ", "Sign in at claude.ai, then paste the code from the final page.");
    startAll(locale);
    expect(paragraph.textContent).toBe(shown.signInAs);
  });

  it("reads bb connect's rejected-pairing line whole: its tail after the link, or all of it English", () => {
    // connect: the unauthorized error's lead, " ", the link "Get a new code"
    // and its tail " and try again." (#330). A row cannot cross the link
    // (#164): where the tail goes on from the link's infinitive a context
    // entry translates it; elsewhere the line stays English whole.
    const link = document.createElement("a");
    link.href = "https://getbb.app/dashboard";
    link.textContent = "Get a new code";
    const line = element("div", "getbb.app rejected the new pairing.", " ", link, " and try again.");
    // Another error with the same link keeps its translation.
    const other = document.createElement("a");
    other.href = "https://getbb.app/dashboard";
    other.textContent = "Get a new code";
    const expired = element("div", "That code has expired.", " ", other, " \u2014 they only last 10 minutes.");
    startAll(locale);
    expect(line.textContent).toBe(shown.rejected);
    expect(other.textContent).not.toBe("Get a new code");
    expect(expired.textContent).not.toMatch(/expired|they only last/);
    translator!.stop();
    translator = null;
    expect(line.textContent).toBe("getbb.app rejected the new pairing. Get a new code and try again.");
  });

  it("keeps bb connect's machine-limit line English, its link too", () => {
    // connect: "Your <host> account has reached its machine limit." and
    // "in the dashboard, then try again." around a link: a row cannot cross
    // the link (#164), so the link is not translated alone either.
    const link = document.createElement("a");
    link.href = "https://getbb.app/dashboard";
    link.textContent = "Revoke a device you no longer use";
    const line = element("p", "Your ", "getbb.app", " account has reached its machine limit.", " ", link, " ", "in the dashboard, then try again.");
    startAll(locale);
    expect(line.textContent).toBe(
      "Your getbb.app account has reached its machine limit. Revoke a device you no longer use in the dashboard, then try again.",
    );
  });
});

/**
 * bb harness's list of signed-in accounts (bb 0.52 `bb--harness`, #330):
 * with several accounts of a provider, each account's row (`Ae` from `Pr`)
 * is titled with the account's label, followed by its meta (the provider's
 * name, "Default"); its button "Sign out of <label>" when signing out. A
 * label that reads like one of bb's labels stays as written there; bb's
 * row "New <provider> account" and the meta's "Default" are bb's words.
 */
function harnessRow(title: string, meta: readonly string[], control = ""): string {
  const metas = meta
    .map(
      (value) =>
        `<span class="text-xs text-subtle-foreground"><span aria-hidden="true" class="ml-1.5 pr-0.5">·</span> <span class="whitespace-nowrap">${value}</span></span>`,
    )
    .join("");
  return (
    `<div role="listitem" class="text-sm py-2.5"><div class="grid items-center gap-x-3">` +
    `<div class="min-w-0 break-words"><span class="text-foreground font-medium">${title}</span>${metas}</div>` +
    (control === "" ? "" : `<div data-settings-control="" class="flex items-center gap-2">${control}</div>`) +
    `</div></div>`
  );
}

describe.each(REGISTRY)("bb harness's signed-in accounts in %s (#330)", (locale) => {
  it("keeps an account's title as written, bb's words beside it translated", () => {
    document.body.innerHTML =
      `<div data-bb-plugin-root="" data-bb-plugin="bb--harness"><div class="space-y-3"><h3 class="text-xs font-medium text-foreground">Signed in</h3>` +
      `<div class="rounded-lg border"><div role="list" aria-label="Signed in" class="@container/settings-list divide-y divide-border">` +
      harnessRow("Email", ["Anthropic", "Default"], `<button type="button" id="sign-out">Sign out of Email</button>`) +
      harnessRow("Settings", ["Anthropic"]) +
      harnessRow("New Anthropic account", []) +
      `</div></div></div></div>`;
    // bb renders "Sign out of " and the label as two text nodes.
    const button = document.getElementById("sign-out")!;
    button.replaceChildren("Sign out of ", "Email");
    startAll(locale);
    const titles = [...document.querySelectorAll('[role="listitem"] span.text-foreground')].map((span) => span.textContent);
    expect(titles.slice(0, 2)).toEqual(["Email", "Settings"]);
    expect(button.childNodes[1]!.textContent).toBe("Email");
    const meta = [...document.querySelectorAll("span.whitespace-nowrap")].map((span) => span.textContent);
    expect(meta[0]).toBe("Anthropic");
    expect(meta[1]).toBe(translateValue(dictionaryFor(locale), "Default", patternsFor(locale)) ?? "Default");
    // bb's own "New <provider> account" (no meta) is no name place: no
    // language has its template yet, so it reads as bb wrote it either way.
    const added = [...document.querySelectorAll('[role="listitem"] span.text-foreground')][2]!;
    expect(added.matches(USER_CONTENT_SELECTOR)).toBe(false);
  });

  it("translates a title of the same words outside bb harness's account rows", () => {
    document.body.innerHTML =
      `<div data-bb-plugin-root="" data-bb-plugin="acme"><div role="list">${harnessRow("Settings", ["Anthropic"])}</div></div>` +
      `<div data-bb-plugin-root="" data-bb-plugin="bb--harness"><div role="list">${harnessRow("Settings", [])}</div></div>`;
    startAll(locale);
    const titles = [...document.querySelectorAll('[role="listitem"] span.text-foreground')].map((span) => span.textContent);
    const settings = translateValue(dictionaryFor(locale), "Settings", patternsFor(locale)) ?? "Settings";
    expect(titles).toEqual([settings, settings]);
  });
});

/**
 * The header of the bulk thread menu (#150), as bb 0.52.0 renders it: one
 * element with two text nodes, the count (`1 thread`, `${n} threads`) and
 * " selected". Per language: what the header reads for 2, 5 and 21 threads.
 */
const BULK_HEADER_SHOWN: Record<string, readonly [string, string, string]> = {
  ru: ["Выбрано: 2 треда ", "Выбрано: 5 тредов ", "Выбрано: 21 тред "],
  uk: ["Вибрано: 2 треди ", "Вибрано: 5 тредів ", "Вибрано: 21 тред "],
  de: ["2 Threads ausgewählt", "5 Threads ausgewählt", "21 Threads ausgewählt"],
  es: ["2 hilos seleccionados", "5 hilos seleccionados", "21 hilos seleccionados"],
  "pt-BR": ["2 conversas selecionadas", "5 conversas selecionadas", "21 conversas selecionadas"],
  ja: ["2件のスレッドを選択中 ", "5件のスレッドを選択中 ", "21件のスレッドを選択中 "],
  ko: ["스레드 2개 선택됨", "스레드 5개 선택됨", "스레드 21개 선택됨"],
  "zh-CN": ["已选择 2 个对话 ", "已选择 5 个对话 ", "已选择 21 个对话 "],
  "zh-TW": ["已選取 2 個對話 ", "已選取 5 個對話 ", "已選取 21 個對話 "],
};

describe.each(REGISTRY)("the bulk thread menu header (#150) in %s", (locale) => {
  function header(count: number): HTMLElement {
    const label = document.createElement("div");
    label.className = "text-muted-foreground";
    label.append(`${count} threads`, " selected");
    document.body.append(label);
    return label;
  }

  it("reads as one header, never half English, and is restored", () => {
    const expected = BULK_HEADER_SHOWN[locale];
    expect(expected, `add ${locale} to BULK_HEADER_SHOWN`).toBeDefined();
    const headers = [2, 5, 21].map(header);
    const tr = start(locale);
    expect(headers.map((element) => element.textContent)).toEqual(expected);
    for (const element of headers) expect(element.childNodes).toHaveLength(2);
    tr.stop();
    translator = null;
    expect(headers.map((element) => element.textContent)).toEqual([
      "2 threads selected",
      "5 threads selected",
      "21 threads selected",
    ]);
  });
});

/**
 * The Monaco editor's prompt of #135 as bb renders it: three text nodes
 * straight in a flex `div`, the file name in the middle, then the two
 * buttons. The name is a fixed slot; a name that is a dictionary key
 * ("Settings") keeps bb's English all the same.
 */
describe.each(REGISTRY)("the Monaco prompt over unsaved edits (#135) in %s", (locale) => {
  function prompt(name: string): HTMLElement {
    const banner = document.createElement("div");
    banner.setAttribute("role", "status");
    banner.append("Open ", name, " and discard your unsaved changes?");
    for (const label of ["Discard and open", "Cancel"]) {
      const button = document.createElement("button");
      button.textContent = label;
      banner.append(button);
    }
    document.body.append(banner);
    return banner;
  }

  it("translates the sentence around the file name and the buttons, and restores them", () => {
    const banners = ["other.txt", "Settings"].map(prompt);
    const before = banners.map((banner) => [...banner.childNodes].map((node) => node.textContent));
    const tr = start(locale);
    for (const [index, banner] of banners.entries()) {
      const name = index === 0 ? "other.txt" : "Settings";
      const [open, file, rest, discard, cancel] = [...banner.childNodes].map((node) => node.textContent ?? "");
      expect(file, name).toBe(name);
      expect(open, name).not.toBe("Open ");
      expect(rest, name).not.toMatch(/discard|unsaved|__BB_/);
      expect(discard, name).toBe(dictionaryFor(locale)["Discard and open"]);
      expect(cancel, name).toBe(dictionaryFor(locale).Cancel);
      expect(banner.childNodes, name).toHaveLength(5);
    }
    tr.stop();
    translator = null;
    expect(banners.map((banner) => [...banner.childNodes].map((node) => node.textContent))).toEqual(before);
  });
});

/**
 * The same prompt and the other rows with the user's own entry for "Open"
 * (#171): the user's word wins for that piece, the row is read piece by
 * piece, and the file stays as written, also one named like a key of the
 * dictionary or of the user's own entries. Rows without "Open" read as
 * they do without the user's entry.
 */
describe.each(REGISTRY)("rows of %s with the user's own entry for a piece (#171)", (locale) => {
  const MINE = { Open: "[open]" };
  const PROMPT_REST = " and discard your unsaved changes?";

  function startWith(user?: Readonly<Record<string, string>>): Translator {
    return begin(locale, user);
  }

  function prompt(name: string): HTMLElement {
    const banner = document.createElement("div");
    banner.setAttribute("role", "status");
    banner.append("Open ", name, PROMPT_REST);
    document.body.append(banner);
    return banner;
  }

  it.each(["Settings", "Open", "other.txt"])("keeps the file %j of the Monaco prompt as written, the user's word for \"Open\" shown", (name) => {
    expect(translateValue(dictionaryFor(locale), "Settings")).not.toBeNull();
    const banner = prompt(name);
    const tr = startWith(MINE);
    const rest = translateValue(dictionaryFor(locale, MINE), PROMPT_REST, patternsFor(locale)) ?? PROMPT_REST;
    expect([...banner.childNodes].map((node) => node.textContent)).toEqual(["[open] ", name, rest]);
    tr.stop();
    translator = null;
    expect([...banner.childNodes].map((node) => node.textContent)).toEqual(["Open ", name, PROMPT_REST]);
  });

  it("reads the prompt piece by piece for the user's entry a piece resolves to without its mark", () => {
    const user = { "and discard your unsaved changes": "[discard]" };
    const banner = prompt("Settings");
    startWith(user);
    const open = translateValue(dictionaryFor(locale, user), "Open ") ?? "Open ";
    expect([...banner.childNodes].map((node) => node.textContent)).toEqual([open, "Settings", " [discard]?"]);
  });

  it("keeps the file as written without the user's entry too, the row translated", () => {
    const banner = prompt("Open");
    startWith();
    const [open, file, rest] = [...banner.childNodes].map((node) => node.textContent);
    expect(file).toBe("Open");
    expect(open).not.toBe("Open ");
    expect(rest).not.toMatch(/discard|unsaved/);
  });

  const withoutOpen = ROWS[locale].filter((entry) => !literalsOf(entry).includes("Open"));

  it("has rows without the piece \"Open\"", () => {
    expect(withoutOpen.length).toBeGreaterThan(0);
  });

  // A case per entry, as for the row entries (#301): all of a language's
  // rows in one case took up to 6 s on a busy host (#372).
  for (const entry of withoutOpen) {
    it(`translates every row without the piece "Open" as it does without the user's entry: ${titleOf(entry.en)}`, () => {
      for (const english of entry.en.split("|")) {
        // A row with one translated piece is bb's text nodes of one element
        // ("Sign out of " and a name): in a span of its own, the piece would
        // hold the row's every translated piece, and a value from outside
        // that span never completes a row.
        const slots = splitMarkers(english)!;
        const bare = slots.filter((slot) => slot.kind !== "FIXED").length === 1 && entry.trailingSibling !== true;
        const shown = (user?: Readonly<Record<string, string>>) => {
          const row = rowOf(english, 2, entry.trailingSibling === true, bare);
          // A fixed slot's value that is a key of the dictionary.
          if (bare) {
            slots.forEach((slot, index) => {
              if (slot.kind === "FIXED") row.childNodes[index * 2]!.textContent = "Settings";
            });
          }
          row.querySelectorAll<HTMLElement>('[data-kind="FIXED"]').forEach((span) => (span.textContent = "Settings"));
          document.body.replaceChildren(row);
          const tr = startWith(user);
          const texts = [...row.childNodes].map((node) => node.textContent);
          tr.stop();
          translator = null;
          return texts;
        };
        const plain = shown();
        expect(shown(MINE), english).toEqual(plain);
        // Children: a span per slot, a space between two.
        slots.forEach((slot, index) => {
          if (slot.kind === "FIXED") expect(plain[index * 2], english).toBe("Settings");
        });
      }
    });
  }
});

/**
 * "Sent to" + the recipient's thread in a thread's timeline (#189), as
 * bb 0.52 renders it: "Sent to" in its own span, the recipient's mention
 * after it. The recipient's title stays as written, also one that is a key
 * or reads like the row itself.
 */
const SENT_TO: Record<DictionaryLocale, string> = {
  de: "Gesendet an ",
  es: "Enviado a ",
  ja: "送信先：",
  ko: "받는 사람: ",
  "pt-BR": "Enviado para ",
  ru: "Отправлено в тред ",
  uk: "Надіслано в тред ",
  "zh-CN": "已发送到 ",
  "zh-TW": "已傳送到 ",
};

describe.each(REGISTRY)("the \"Sent to\" row of %s (#189)", (locale) => {
  it.each(["Coordinator", "Settings", "Sent to Bob", "QA section", "Waiting for approval"])(
    "reads as one sentence with the recipient %j kept",
    (title) => {
      document.body.innerHTML =
        `<div><span><span><svg aria-hidden="true"></svg><span id="row" title="Sent to ${title}"><span>Sent to</span> ` +
        `<a data-prompt-mention="true" title="Thread: ${title}" href="/projects/p/threads/t"><svg aria-hidden="true"></svg>` +
        `<span>${title}</span></a></span></span></span></div>`;
      const tr = start(locale);
      const row = document.getElementById("row")!;
      expect(row.textContent).toBe(`${SENT_TO[locale]}${title}`);
      tr.stop();
      translator = null;
      expect(row.textContent).toBe(`Sent to ${title}`);
    },
  );

  it("gives \"Sent to\" its English back when bb puts more than a space before the mention", async () => {
    document.body.innerHTML =
      `<div><span><span id="row" title="Sent to Lead"><span>Sent to</span> ` +
      `<a data-prompt-mention="true" href="/t"><svg aria-hidden="true"></svg><span>Lead</span></a></span></span></div>`;
    const tr = start(locale);
    const row = document.getElementById("row")!;
    expect(row.textContent).toBe(`${SENT_TO[locale]}Lead`);
    (row.childNodes[1] as Text).data = " → ";
    await Promise.resolve();
    tr.flush();
    expect(row.firstElementChild!.textContent).toBe("Sent to");
  });

  it("leaves \"Sent to\" English beside anything but a mention", () => {
    document.body.innerHTML = `<p><span id="words">Sent to</span> <button type="button">Settings</button></p>`;
    start(locale);
    expect(document.getElementById("words")!.textContent).toBe("Sent to");
  });

  it.each([
    ["a button", `<div id="row">Sent to <button type="button">Settings</button></div>`],
    ["a mention", `<div id="row">Sent to <a data-prompt-mention="true" href="/t"><span>Coordinator</span></a></div>`],
    ["a mention in its own span", `<div id="row"><span>Sent to <a data-prompt-mention="true" href="/t">Bob</a></span></div>`],
    ["code", `<div id="row"><span>Sent to</span> <code>Settings</code></div>`],
    ["a button kept English", `<div id="row"><span>Sent to</span> <button type="button" translate="no">Settings</button></div>`],
    ["a name", `<div id="row"><span>Sent to</span> <span data-bb-i18n-skip="">Settings</span></div>`],
  ])("leaves \"Sent to\" English as a text beside %s in its own element", (_, markup) => {
    document.body.innerHTML = markup;
    const words = [...document.getElementById("row")!.querySelectorAll("*")]
      .concat(document.getElementById("row")!)
      .flatMap((element) => [...element.childNodes])
      .find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() === "Sent to")!;
    const before = words.textContent;
    start(locale);
    expect(words.textContent).toBe(before);
    // The recipient as a mention is the recipient's title, kept.
    for (const mention of document.querySelectorAll("[data-prompt-mention]")) {
      expect(["Coordinator", "Bob"]).toContain(mention.textContent);
    }
  });
});

/** A language's dictionary and rows with the user's entries, built once for the tests below. */
const engines = new Map<string, { dictionary: Readonly<Record<string, string>>; rows: ReturnType<typeof rowsFor> }>();

/** A translator of `locale` with the user's own entries `user`, started on the page. */
function begin(locale: DictionaryLocale, user: Readonly<Record<string, string>> | undefined): Translator {
  const key = `${locale} ${JSON.stringify(user ?? null)}`;
  let engine = engines.get(key);
  if (engine === undefined) {
    engine = { dictionary: dictionaryFor(locale, user), rows: rowsFor(locale, user) };
    engines.set(key, engine);
  }
  translator = new Translator({
    dictionary: engine.dictionary,
    templates: patternsFor(locale),
    rows: engine.rows,
    root: document.body,
    editorPlaceholders: [],
    userEntries: user ?? null,
  });
  translator.start();
  return translator;
}

/** The texts a reader sees on the page: an icon's title is none. */
function shown(): string[] {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (node.parentElement?.closest("svg") == null) found.push(node.textContent ?? "");
  }
  return found;
}

/** Lets the observer see bb's changes, then processes them. */
async function settle(tr: Translator): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  tr.flush();
}

/** The texts of a first render of the page `build` makes. */
function firstRender(locale: DictionaryLocale, user: Readonly<Record<string, string>> | undefined, build: () => void): string[] {
  document.body.replaceChildren();
  build();
  const tr = begin(locale, user);
  const first = shown();
  tr.stop();
  translator = null;
  return first;
}

/**
 * The page's texts after `change`, once made while the translator runs and
 * once before it starts (a first render of the same page), with the user's
 * own entries `user`. A row reads the same both ways (#227, #228).
 */
async function lateAndFirst(
  locale: DictionaryLocale,
  user: Readonly<Record<string, string>> | undefined,
  build: () => void,
  change: () => void,
): Promise<{ late: string[]; first: string[] }> {
  document.body.replaceChildren();
  build();
  const tr = begin(locale, user);
  change();
  await settle(tr);
  const late = shown();
  tr.stop();
  const first = firstRender(locale, user, () => {
    build();
    change();
  });
  return { late, first };
}

const USERS: readonly [string, Readonly<Record<string, string>> | undefined][] = [
  ["without user entries", undefined],
  ["with the user's word for a piece", { Open: "[open]", "Waiting for approval": "[waiting]", "Sent to": "[sent]" }],
];

/**
 * `USERS` for a page with none of the words the user's entries there
 * translate: they change nothing on it, so it runs without them only.
 */
const WITHOUT_USERS = USERS.slice(0, 1);

/**
 * The Monaco prompt and "Sent to" when their value comes after their words
 * (#227): the file name filled in or added later, at any depth, the
 * recipient's mention added later or its title filled in. Each reads as a
 * first render of the same page, in every language, with the user's word
 * for a piece and without it.
 */
describe.each(REGISTRY)("a row's value that comes after its words (#227) in %s", (locale) => {
  const REST = " and discard your unsaved changes?";

  function prompt(...value: (string | Node)[]): HTMLElement {
    const banner = document.createElement("div");
    banner.setAttribute("role", "status");
    banner.append("Open ", ...value, REST);
    for (const label of ["Discard and open", "Cancel"]) {
      const button = document.createElement("button");
      button.textContent = label;
      banner.append(button);
    }
    document.body.append(banner);
    return banner;
  }

  const nested = (depth: number, text: string) => {
    const outer = document.createElement("span");
    let inner = outer;
    for (let level = 1; level < depth; level += 1) inner = inner.appendChild(document.createElement("span"));
    inner.append(text);
    return outer;
  };
  const banner = () => document.querySelector('[role="status"]')!;
  const beforeRest = (node: Node) => banner().insertBefore(node, banner().childNodes[1]!);

  const shapes: [string, () => void, (name: string) => void][] = [
    ["filled into an empty text", () => void prompt(""), (name) => (banner().childNodes[1]!.textContent = name)],
    ["added as a text", () => void prompt(), (name) => void beforeRest(document.createTextNode(name))],
    ["added in an element", () => void prompt(), (name) => void beforeRest(nested(1, name))],
    ["added inside three elements", () => void prompt(), (name) => void beforeRest(nested(3, name))],
    [
      "added beside an icon's title",
      () => void prompt(),
      (name) => {
        const span = document.createElement("span");
        span.innerHTML = `<svg aria-hidden="true"><title>File</title></svg>`;
        span.append(name);
        beforeRest(span);
      },
    ],
    [
      "filled into an empty text three elements down",
      () => void prompt(nested(3, "")),
      (name) => (banner().querySelector("span span span")!.firstChild!.textContent = name),
    ],
  ];

  describe.each(USERS)("%s", (_, user) => {
    it.each(shapes)("takes the Monaco prompt's file name %s in", async (_, build, fill) => {
      for (const name of ["other.txt", "Settings", "Open"]) {
        const { late, first } = await lateAndFirst(locale, user, build, () => fill(name));
        expect(late, name).toEqual(first);
        // The row: the file as written, the words translated (with the
        // user's word for "Open", piece by piece: the rest has no entry of
        // its own and stays English, #171).
        expect(late, name).toContain(name);
        if (user === undefined) expect(late.join(""), name).not.toMatch(/discard|unsaved/);
        else expect(late, name).toContain("[open] ");
      }
    });

    it.each(["Coordinator", "Settings"])("takes the recipient %j of \"Sent to\" in when the mention comes later", async (title) => {
      const build = () => {
        document.body.innerHTML =
          `<div><span><span><svg aria-hidden="true"></svg><span id="row" title="Sent to ${title}"><span>Sent to</span> </span></span></span></div>`;
      };
      const mention = (text: string) => {
        const link = document.createElement("a");
        link.dataset.promptMention = "true";
        link.href = "/projects/p/threads/t";
        link.innerHTML = `<svg aria-hidden="true"><title>Thread</title></svg><span>${text}</span>`;
        return link;
      };
      const added = await lateAndFirst(locale, user, build, () => document.getElementById("row")!.append(mention(title)));
      expect(added.late).toEqual(added.first);
      expect(added.late).toContain(title);
      expect(added.late).not.toContain("Sent to");
      const filled = await lateAndFirst(
        locale,
        user,
        () => {
          build();
          document.getElementById("row")!.append(mention(""));
        },
        () => document.querySelector("#row a span")!.append(title),
      );
      expect(filled.late).toEqual(filled.first);
      expect(filled.late).toEqual(added.first);
    });

    it("takes the file's name in when bb fills it after emptying it off the page", async () => {
      // bb renames the file, takes the prompt out, empties the name where
      // the plugin sees nothing, puts the prompt back and writes the name.
      document.body.replaceChildren();
      prompt("one.txt");
      const tr = begin(locale, user);
      const name = banner().childNodes[1] as Text;
      name.data = "two.txt";
      await settle(tr);
      const element = banner();
      element.remove();
      await settle(tr);
      name.data = "";
      document.body.append(element);
      await settle(tr);
      name.data = "Settings";
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(firstRender(locale, user, () => void prompt("Settings")));
      expect(late).toContain("Settings");
    });

    it("reads \"Sent to\" anew when bb puts it back without the mention's mark", async () => {
      // bb takes the row out and drops the mark where the plugin sees
      // nothing: the texts read as before, the row does not.
      const markup = (mark: string) =>
        `<div><span id="row"><span>Sent to</span> <a ${mark}href="/projects/p/threads/t"><span>Settings</span></a></span></div>`;
      document.body.innerHTML = markup(`data-prompt-mention="true" `);
      const tr = begin(locale, user);
      const row = document.getElementById("row")!;
      expect(shown()).not.toContain("Sent to");
      row.remove();
      await settle(tr);
      row.querySelector("a")!.removeAttribute("data-prompt-mention");
      document.querySelector("div")!.append(row);
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(firstRender(locale, user, () => void (document.body.innerHTML = markup(""))));
    });

    it("takes a mention bb moves from a row it took off the page into another \"Sent to\"", async () => {
      // The mention held the row bb dropped, which the browser may put
      // before the other row: the DOM leaves the order of a node off the
      // page to it (review 5).
      const mention = `<a data-prompt-mention="true" href="/projects/p/threads/t"><span>Support</span></a>`;
      const other = `<div><span id="two"><span>Sent to</span> </span></div>`;
      document.body.innerHTML = `<div><span id="one"><span>Sent to</span> ${mention}</span></div>${other}`;
      const tr = begin(locale, user);
      const one = document.getElementById("one")!;
      expect(one.textContent).not.toContain("Sent to");
      one.remove();
      await settle(tr);
      const original = Node.prototype.compareDocumentPosition;
      const order = vi.spyOn(Node.prototype, "compareDocumentPosition").mockImplementation(function (this: Node, node: Node) {
        const position = original.call(this, node);
        if (!(position & Node.DOCUMENT_POSITION_DISCONNECTED)) return position;
        return Node.DOCUMENT_POSITION_DISCONNECTED | Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC | Node.DOCUMENT_POSITION_PRECEDING;
      });
      try {
        document.getElementById("two")!.append(one.querySelector("a")!);
        await settle(tr);
      } finally {
        order.mockRestore();
      }
      const late = shown();
      tr.stop();
      const first = firstRender(locale, user, () => {
        document.body.innerHTML = other;
        document.getElementById("two")!.insertAdjacentHTML("beforeend", mention);
      });
      expect(first).not.toContain("Sent to");
      expect(late).toEqual(first);
    });
  });
});

/**
 * A row's fixed value that is a word of another row (#227): a thread named
 * "branch" in "branch assigned to parent" next to "New" three elements
 * down, which does not reach it. On a first render "branch" comes first
 * and makes "New branch"; so it does when bb adds "New" later, fills the
 * row's texts in another order, or moves the standing row next to "New",
 * in every language.
 */
describe.each(REGISTRY)("a row's fixed value that starts another row (#227) in %s", (locale) => {
  const NEW = "<em><em><em>New</em></em></em>";
  const ROW = (branch: string, assigned: string, parent: string) =>
    `<span id="row"><span>${branch}</span> <span>${assigned}</span> <span>${parent}</span></span>`;

  describe.each([...WITHOUT_USERS, ["with the user's word for \"New\"", { New: "[new]" }] as const])("%s", (_, user) => {
    it.each([
      ["bb adds \"New\" before the standing row", () => (document.body.innerHTML = `<div id="box">${ROW("branch", "assigned to", "parent")}</div>`), () => document.getElementById("box")!.insertAdjacentHTML("afterbegin", NEW)],
      [
        "bb fills the row's texts in another order",
        () => (document.body.innerHTML = `<div id="box">${NEW}${ROW("", "", "")}</div>`),
        () => {
          const spans = document.querySelectorAll("#row > span");
          spans[1]!.append("assigned to");
          spans[2]!.append("parent");
          spans[0]!.append("branch");
        },
      ],
      [
        "bb moves the standing row next to \"New\"",
        () => (document.body.innerHTML = `<div id="box">${NEW}</div><div id="away">${ROW("branch", "assigned to", "parent")}</div>`),
        () => document.getElementById("box")!.append(document.getElementById("row")!),
      ],
    ])("reads as a first render when %s", async (_, build, change) => {
      const { late, first } = await lateAndFirst(locale, user, build, change);
      expect(late).toEqual(first);
    });
  });
});

/**
 * Words bb adds around a row that stands (#227): the file preview's "1 of
 * 2" turns into "Showing the first 1 of 2 lines." in one change. The row
 * the new words start takes the counts first, as on a first render, in
 * every language.
 */
describe.each(REGISTRY)("words bb adds around a standing row in %s", (locale) => {
  describe.each(WITHOUT_USERS)("%s", (_, user) => {
    it.each([
      ["in the row's element", () => document.getElementById("note")!],
      ["in the element around it", () => document.getElementById("note")!.parentElement!],
    ])("make the row a first render shows, %s", async (_, where) => {
      const build = () => {
        document.body.innerHTML = `<p><span id="note">1<!-- --> of<!-- --> <!-- -->2</span></p>`;
      };
      const { late, first } = await lateAndFirst(locale, user, build, () => {
        const element = where();
        element.insertBefore(document.createTextNode("Showing the first "), element.firstChild);
        element.append(" lines.");
      });
      expect(late).toEqual(first);
      expect(late.join("")).not.toMatch(/Showing the first|lines\./);
    });
  });
});

/**
 * The file preview's note when bb fills its texts in another order (#227):
 * the total first, the shown count three elements down. The counts stay
 * the row's values, also with the user's own entry for a count, in every
 * language (review 5).
 */
describe.each(REGISTRY)("a long file's note bb fills in another order in %s", (locale) => {
  const COUNT: Readonly<Record<string, string>> = { "2": "TWO" };
  describe.each([...WITHOUT_USERS, ["with the user's entry for a count", COUNT] as const])("%s", (_, user) => {
    it("keeps the counts as the row's values, as on a first render", async () => {
      const build = () => {
        document.body.innerHTML = `<p><span id="note"></span></p>`;
        const deep = document.createElement("span");
        deep.appendChild(document.createElement("span")).appendChild(document.createElement("span")).append("");
        document.getElementById("note")!.append("", deep, "", "", "", "");
      };
      const { late, first } = await lateAndFirst(locale, user, build, () => {
        const [lead, deep, of, space, total, lines] = [...document.getElementById("note")!.childNodes];
        (total as Text).data = "2";
        (lead as Text).data = "Showing the first ";
        ((deep as Element).firstElementChild!.firstElementChild!.firstChild as Text).data = "1";
        (of as Text).data = " of";
        (space as Text).data = " ";
        (lines as Text).data = " lines.";
      });
      expect(late).toEqual(first);
      expect(late).toContain("2");
      expect(late).not.toContain("TWO");
    });
  });
});

/**
 * A space between a row's pieces longer than any piece (961 spaces), which
 * the languages that glue their slots empty: bb writes a word into it and
 * empties it again. The row reads as a first render of the page, in every
 * language (review 6).
 */
describe.each(REGISTRY)("a long space bb fills and empties between a row's pieces in %s", (locale) => {
  describe.each(USERS)("%s", (_, user) => {
    it("makes the row a first render shows", async () => {
      const markup = (space: string) =>
        `<div><span id="row"><span>Waiting for approval</span><i>${space}</i><span>to run</span> <span>Settings</span></span></div>`;
      document.body.innerHTML = markup(" ".repeat(961));
      const tr = begin(locale, user);
      const space = document.querySelector("#row i")!.firstChild as Text;
      space.data = "other";
      await settle(tr);
      space.data = "";
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(
        firstRender(locale, user, () => {
          document.body.innerHTML = markup("");
          document.querySelector("#row i")!.append("");
        }),
      );
    });
  });
});

/**
 * A row whose element bb takes off the page, shows anew and puts back,
 * then takes off again and puts back with the row's own nodes: the row
 * stands again, and a text bb adds between its pieces takes it apart, as
 * a first render of the page reads it (review 7).
 */
describe.each(REGISTRY)("a row bb puts back with its own nodes after it showed others in %s", (locale) => {
  describe.each(USERS)("%s", (_, user) => {
    it("is taken apart by a text bb adds between its pieces", async () => {
      const pieces = `<span>Waiting for approval</span> <span>to run</span> <span>Settings</span>`;
      const build = () => {
        document.body.innerHTML = `<div><span id="row">${pieces}</span></div>`;
      };
      build();
      const tr = begin(locale, user);
      const row = document.getElementById("row")!;
      const host = row.parentElement!;
      const own = [...row.childNodes];
      row.remove();
      await settle(tr);
      row.innerHTML = pieces;
      host.append(row);
      await settle(tr);
      row.remove();
      await settle(tr);
      row.replaceChildren(...own);
      host.append(row);
      await settle(tr);
      row.insertBefore(document.createTextNode("other"), own[1]!);
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(
        firstRender(locale, user, () => {
          build();
          const again = document.getElementById("row")!;
          again.insertBefore(document.createTextNode("other"), again.childNodes[1]!);
        }),
      );
    });
  });
});

/** What `x-gap-r8` puts on the page when the plugin writes its hint, once. */
let gapWith: (() => void) | null = null;

/** Defines `x-gap-r8`, a custom element that changes the page when the plugin writes its hint (`gapWith`). */
function defineGap(): void {
  if (customElements.get("x-gap-r8") !== undefined) return;
  customElements.define(
    "x-gap-r8",
    class extends HTMLElement {
      static observedAttributes = ["title"];
      attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
        if (value === "Settings" || gapWith === null) return;
        const put = gapWith;
        gapWith = null;
        put();
      }
    },
  );
}

/**
 * A text a custom element bb adds puts into a row while the plugin writes
 * its hint, which bb changes before the next update: a message of 1,024
 * spaces between a row's pieces that bb writes a word into, an empty
 * mention after "Sent to" that bb fills with a long name. The row reads as
 * a first render of the page, in every language (review 8).
 */
describe.each(REGISTRY)("a text bb puts into a row while the plugin writes a hint, then changes, in %s", (locale) => {
  const HINT = `<div id="hint"></div>`;

  /** Lets `x-gap-r8` run `put` when the plugin writes its hint, in the update after this. */
  function arm(put: () => void): void {
    defineGap();
    gapWith = put;
    const element = document.createElement("x-gap-r8");
    element.setAttribute("title", "Settings");
    document.getElementById("hint")!.append(element);
  }

  describe.each(USERS)("%s", (_, user) => {
    it("takes the row apart where bb writes a word between its pieces", async () => {
      const pieces = `<span>Waiting for approval</span> <span>to run</span> <span>Settings</span>`;
      const gap = (value: string) => {
        const element = document.createElement("span");
        element.setAttribute("data-message-column", "");
        element.append(value);
        const row = document.getElementById("row")!;
        row.insertBefore(element, row.childNodes[1]!);
        return element.firstChild as Text;
      };
      document.body.innerHTML = `<div><span id="row">${pieces}</span></div>${HINT}`;
      const tr = begin(locale, user);
      let space: Text | null = null;
      arm(() => {
        space = gap(" ".repeat(1024));
      });
      await settle(tr);
      expect(space).not.toBeNull();
      space!.data = "other";
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(
        firstRender(locale, user, () => {
          document.body.innerHTML = `<div><span id="row">${pieces}</span></div>${HINT}`;
          gap("other");
        }),
      );
    });

    it("takes a mention bb fills with a long name as the value of \"Sent to\"", async () => {
      const name = "Bob ".repeat(256);
      const mention = (value: string) => {
        const link = document.createElement("a");
        link.dataset.promptMention = "true";
        link.href = "/t";
        link.appendChild(document.createElement("span")).append(value);
        document.getElementById("row")!.append(link);
        return link.firstElementChild!.firstChild as Text;
      };
      const markup = `<div><span id="row"><span>Sent to</span> </span></div>${HINT}`;
      document.body.innerHTML = markup;
      const tr = begin(locale, user);
      let text: Text | null = null;
      arm(() => {
        text = mention("");
      });
      await settle(tr);
      expect(text).not.toBeNull();
      text!.data = name;
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(
        firstRender(locale, user, () => {
          document.body.innerHTML = markup;
          mention(name);
        }),
      );
    });
  });
});

/**
 * "1 of 2 to fix" with each of "1 of 2" three elements down in an element
 * of their own: bb takes it off the page and puts the "2" back right in
 * that element. The counts read as a first render reads them, in every
 * language (review 8).
 */
describe.each(REGISTRY)("a count bb lifts out of its elements off the page in %s", (locale) => {
  describe.each(WITHOUT_USERS)("%s", (_, user) => {
    it("reads as a first render", async () => {
      const deep = (value: string) => `<b><i><u>${value}</u></i></b>`;
      const build = () =>
        (document.body.innerHTML = `<main><div id="c"><span>${deep("1")} ${deep("of")} ${deep("2")}</span> <span>to fix</span></div></main>`);
      const lift = (box: Element) => {
        const element = box.firstElementChild!.children[2]!;
        element.replaceWith(element.querySelector("u")!.firstChild!);
      };
      build();
      const tr = begin(locale, user);
      const box = document.getElementById("c")!;
      const host = box.parentElement!;
      box.remove();
      await settle(tr);
      lift(box);
      host.append(box);
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(
        firstRender(locale, user, () => {
          build();
          lift(document.getElementById("c")!);
        }),
      );
    });
  });
});

/** Defines `x-vanish-r9`, a custom element that removes itself when the plugin writes its hint. */
function defineVanish(): void {
  if (customElements.get("x-vanish-r9") !== undefined) return;
  customElements.define(
    "x-vanish-r9",
    class extends HTMLElement {
      static observedAttributes = ["title"];
      attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
        if (value !== "Settings" && this.isConnected) this.remove();
      }
    },
  );
}

/**
 * A row's element bb puts back with a text changed in the same update,
 * next to a custom element that removes itself when the plugin writes its
 * hint (the walk through what bb put back stops there): a word written
 * into a protected space between a row's pieces, an empty mention after
 * "Sent to" filled. The row reads as a first render of the page, in every
 * language (review 9).
 */
describe.each(REGISTRY)("a row bb puts back and changes in one update, after an element that removes itself, in %s", (locale) => {
  const vanish = () => {
    const element = document.createElement("x-vanish-r9");
    element.setAttribute("title", "Settings");
    return element;
  };

  describe.each(USERS)("%s", (_, user) => {
    it.each([
      [
        "a word written between its pieces",
        `<span id="row"><span>Waiting for approval</span><span data-message-column="" id="changed"> </span><span>to run</span> <span>Settings</span></span>`,
        "other",
      ],
      ["its mention filled", `<span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span id="changed"></span></a></span>`, "Bob"],
    ])("reads as a first render with %s", async (_, row, value) => {
      defineVanish();
      const build = () => {
        document.body.innerHTML = `<main><div id="box">${row}</div></main>`;
        const changed = document.getElementById("changed")!;
        if (changed.firstChild === null) changed.append("");
        return changed.firstChild as Text;
      };
      const text = build();
      const tr = begin(locale, user);
      const box = document.getElementById("box")!;
      const host = box.parentElement!;
      box.remove();
      await settle(tr);
      box.prepend(vanish());
      host.append(box);
      text.data = value;
      await settle(tr);
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(document.querySelector("x-vanish-r9")).toBeNull();
      expect(late).toEqual(firstRender(locale, user, () => (build().data = value)));
    });
  });
});

/**
 * "New branch" in an element of its own, beside "assigned to parent":
 * bb takes the block off the page and wraps "New" and "branch" in two
 * more elements each, too deep for "New" to find its row. "New branch"
 * comes apart, and "assigned to" takes "branch" as a first render does,
 * in every language (review 9).
 */
describe.each(REGISTRY)("a row bb moves that comes apart, beside a row word that waits for one of its pieces, in %s", (locale) => {
  describe.each(WITHOUT_USERS)("%s", (_, user) => {
    it("hands the piece on, as on a first render", async () => {
      const build = () =>
        (document.body.innerHTML =
          `<main><div id="box"><span id="pair"><span>New</span> <span>branch</span></span> <span>assigned to</span> <span>parent</span></div></main>`);
      const wrap = (box: Element) => {
        for (const span of box.querySelectorAll("#pair > span")) {
          const outer = document.createElement("b");
          outer.appendChild(document.createElement("i")).append(...span.childNodes);
          span.append(outer);
        }
      };
      build();
      const tr = begin(locale, user);
      const box = document.getElementById("box")!;
      const host = box.parentElement!;
      box.remove();
      await settle(tr);
      wrap(box);
      host.append(box);
      await settle(tr);
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(
        firstRender(locale, user, () => {
          build();
          wrap(document.getElementById("box")!);
        }),
      );
    });
  });
});

/**
 * "1 of 2 to fix" after a row that holds the "1" as its command: bb moves
 * the block. It reads as a first render of the page, in every language
 * (review 9).
 */
describe.each(REGISTRY)("a row bb moves after a row that holds a piece of another in %s", (locale) => {
  describe.each(USERS)("%s", (_, user) => {
    it("reads as a first render", async () => {
      const block =
        `<div id="box"><span>Waiting for approval</span> <span>to run</span> <span>1</span> <span>of</span> <span>2</span> <span>to fix</span></div>`;
      document.body.innerHTML = `<main><div id="one">${block}</div><div id="two"></div></main>`;
      const tr = begin(locale, user);
      document.getElementById("two")!.append(document.getElementById("box")!);
      await settle(tr);
      const late = shown();
      tr.stop();
      expect(late).toEqual(firstRender(locale, user, () => (document.body.innerHTML = `<main><div id="one"></div><div id="two">${block}</div></main>`)));
    });
  });
});

/**
 * A row that comes apart beside a row that would take its piece (#250):
 * "Waiting for approval to run" holds "New", three elements down, as its
 * command, and "branch assigned to parent" stands beside it. bb changes the
 * first row off the page ("other " before "to run") and puts it back next
 * to the second: the first row comes apart, and a first render gives "New"
 * to "branch" ("New branch"), leaving "assigned to" alone. So does the
 * plugin, whatever order bb puts the two rows back in and whether the
 * second one stood there already, in every language. Two more shapes
 * (review 1): bb adds words before both rows, so that a third row takes
 * the first one's lead after "branch" was read in the same pass; and bb
 * fills the first row's element past what a row can hold, with "New" and
 * the second row in an element inside it.
 */
describe.each(REGISTRY)("a row that comes apart beside a row that would take its piece (#250) in %s", (locale) => {
  const PAGE =
    `<main><div id="a"><span id="r1"><span>Waiting for approval</span> <span>to run</span> <span><b><i><u>New</u></i></b></span></span></div>` +
    `<div id="b"><span id="r2"><span>branch</span> <span>assigned to</span> <span>parent</span></span></div><div id="c"></div></main>`;
  const byId = (id: string) => document.getElementById(id)!;
  /** bb's change to the first row `r1` off the page. */
  const change = (r1: Element) => r1.children[1]!.before("other ");
  /** bb's updates; `pause` lets the plugin see each one. */
  const CASES: readonly (readonly [string, string, (pause: () => Promise<void>) => Promise<void>])[] = [
    [
      "both rows put back side by side in a new element (the issue)",
      PAGE,
      async (pause) => {
        const [r1, r2] = [byId("r1"), byId("r2")];
        r1.remove();
        r2.remove();
        await pause();
        change(r1);
        byId("c").append(r1, " ", r2);
      },
    ],
    [
      "the second row put back first, the first before it",
      PAGE,
      async (pause) => {
        const [r1, r2] = [byId("r1"), byId("r2")];
        r1.remove();
        r2.remove();
        await pause();
        change(r1);
        byId("c").append(r2);
        byId("c").prepend(r1, " ");
      },
    ],
    [
      "the first row put back before the second, which stood there already",
      PAGE,
      async (pause) => {
        byId("c").append(byId("r2"));
        await pause();
        await pause();
        const r1 = byId("r1");
        r1.remove();
        await pause();
        change(r1);
        byId("c").prepend(r1, " ");
      },
    ],
    [
      "both rows moved on into an element of their own",
      PAGE,
      async (pause) => {
        byId("c").append(byId("r2"));
        await pause();
        const r1 = byId("r1");
        r1.remove();
        await pause();
        change(r1);
        const box = document.createElement("div");
        box.append(r1, " ", byId("r2"));
        byId("c").append(box);
      },
    ],
    [
      "words added before both rows, read after the second row's word",
      `<main>Waiting for approval <div id="p"><span>Waiting for approval <i>to run</i> <b><i>New</i></b></span> ` +
        `<span>branch <i>assigned to</i> parent</span></div></main>`,
      async (pause) => {
        byId("p").append(" ");
        await pause();
        byId("p").before("to run ");
        byId("p").append(" ");
      },
    ],
    [
      "the first row's element filled past a row, the second row put inside it beside New",
      `<div id="r1">Waiting for approval <i>to run</i> <div id="p"><b><i><u>New</u></i></b></div></div>` +
        `<span id="r2">branch <i>assigned to</i> parent</span>`,
      async (pause) => {
        const [r1, r2, p] = [byId("r1"), byId("r2"), byId("p")];
        r1.remove();
        r2.remove();
        await pause();
        p.append(" ", r2);
        r1.append(...Array.from({ length: 65 }, () => " "));
        document.body.append(r1);
      },
    ],
  ];

  describe.each(USERS)("%s", (_, user) => {
    it.each(CASES)("reads as a first render: %s", async (_case, page, steps) => {
      document.body.innerHTML = page;
      const tr = begin(locale, user);
      await steps(() => settle(tr));
      for (let flush = 0; flush < 4; flush += 1) await settle(tr);
      const late = shown();
      tr.stop();
      translator = null;
      document.body.innerHTML = page;
      await steps(async () => {});
      const final = document.body.cloneNode(true) as HTMLElement;
      const first = firstRender(locale, user, () => document.body.replaceChildren(...final.childNodes));
      expect(late).toEqual(first);
      // "New branch" as one row, its two pieces translated.
      expect(first.map((text) => text.trim())).toEqual(expect.arrayContaining([...NEW_BRANCH_SHOWN[locale]!]));
    });
  });
});

/**
 * A row the plugin takes apart and puts together again as it reads a text
 * (an agent's pieces given back in a timeline row, beside "New branch" and
 * "assigned to parent") settles: once the page reads as a first render,
 * the plugin writes nothing more (review 3 of #305).
 */
describe.each(REGISTRY)("a row taken apart and put together again as the plugin reads it, in %s", (locale) => {
  const row = (inner: string) => `<div data-timeline-row-id="r"><span title="x"><span>Ran</span>${inner}</span></div>`;
  it.each([
    ["the pieces after it in elements of their own", row(`<span><i>New</i><i>branch</i></span><b>assigned to</b><b>parent</b>`)],
    ["the pieces after it in one element", row(`<span><i>New</i><i>branch</i><i>assigned to</i><i>parent</i></span><b>X</b>`)],
  ])("settles as a first render when bb adds it, %s", async (_, html) => {
    const tr = begin(locale, undefined);
    document.body.insertAdjacentHTML("beforeend", html);
    for (let flush = 0; flush < 4; flush += 1) await settle(tr);
    const late = shown();
    const records: MutationRecord[] = [];
    const watch = new MutationObserver((batch) => records.push(...batch));
    watch.observe(document.body, { subtree: true, childList: true, characterData: true });
    for (let flush = 0; flush < 2; flush += 1) await settle(tr);
    records.push(...watch.takeRecords());
    watch.disconnect();
    expect(records).toEqual([]);
    tr.stop();
    translator = null;
    expect(late).toEqual(firstRender(locale, undefined, () => (document.body.innerHTML = html)));
  });
});

/**
 * The issue's row (#228): "Waiting for approval" + `<span> </span>` + "to
 * run" + a command, then bb writes a word into the span. The row dissolves
 * in every language, with the user's word for a piece and without it: the
 * page reads as a first render of it. With "ls", the issue's command, the
 * words no longer read as the row; with "Settings", the command reads as
 * the label it is, no longer held as the row's value.
 */
describe.each(REGISTRY)("a text bb writes between a row's pieces, in an element of its own (#228), in %s", (locale) => {
  it.each(USERS)("dissolves the row %s", async (_, user) => {
    for (const command of ["ls", "Settings"]) {
      const build = () => {
        document.body.innerHTML =
          `<div><span><span>Waiting for approval</span><span> </span><span>to run</span> <span>${command}</span></span></div>`;
      };
      const { late, first } = await lateAndFirst(locale, user, build, () => {
        document.querySelectorAll("span span")[1]!.firstChild!.textContent = "other";
      });
      expect(late, command).toEqual(first);
      expect(late, command).toContain("other");
      // No row: "to run" has no entry of its own and reads English.
      expect(late, command).toContain("to run");
      expect(late, command).toContain(command === "ls" ? "ls" : dictionaryFor(locale).Settings);
    }
  });
});

/**
 * Defines `x-vanish-around-r251`, a custom element that removes the
 * element around it when the plugin writes its hint.
 */
function defineVanishAround(): void {
  if (customElements.get("x-vanish-around-r251") !== undefined) return;
  customElements.define(
    "x-vanish-around-r251",
    class extends HTMLElement {
      static observedAttributes = ["title"];
      attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
        if (value !== "Settings" && this.isConnected) this.parentElement?.remove();
      }
    },
  );
}

/**
 * A row bb changes off the page and puts back behind a custom element that
 * removes itself, or the element around it, when the plugin writes its
 * hint (#251): the walk through what bb put back stops there, so the
 * element it was taken out of is walked again in the next flush, as bb's
 * move. The element is the block's first child (`self`), in an element of
 * its own there that it removes (`around`), or put back with the block in
 * a new element (`beside`). A word written into the space between
 * "Waiting for approval" and "to run", or a mention after "Sent to" filled
 * off the page and changed once the block is back, reads as a first render
 * of the final page, in every language, and nothing is written after. On
 * main's engine every space case kept the old row, and the mention put
 * back beside the element left "Sent to Bob" English in 9 of the 18
 * combinations. The same cases run in Chrome in `rows-walk-chrome.test.ts`.
 */
describe.each(REGISTRY)("a row bb changes off the page and puts back behind an element that removes itself (#251) in %s", (locale) => {
  const SPACE =
    `<span id="row"><span>Waiting for approval</span><span data-message-column="" id="changed"> </span>` +
    `<span>to run</span> <span>Settings</span></span>`;
  const MENTION = `<span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span id="changed"></span></a></span>`;
  type Place = "self" | "around" | "beside";
  /** bb puts the block back into `host` with the element that removes itself (`x-vanish-r9`) or the one around it. */
  const putBack = (host: Element, box: Element, place: Place) => {
    defineVanish();
    defineVanishAround();
    const element = document.createElement(place === "around" ? "x-vanish-around-r251" : "x-vanish-r9");
    element.setAttribute("title", "Settings");
    if (place === "beside") {
      const block = document.createElement("div");
      block.append(element, box);
      host.append(block);
      return;
    }
    if (place === "self") {
      box.prepend(element);
    } else {
      const around = document.createElement("span");
      around.append(element);
      box.prepend(around);
    }
    host.append(box);
  };
  const CASES: readonly (readonly [string, string, Place, string, string | null])[] = [
    ["a word written between its pieces off the page, the element first in the block", SPACE, "self", "Alice", null],
    ["a word written between its pieces off the page, the element around the callback's first in the block", SPACE, "around", "Alice", null],
    ["a word written between its pieces off the page, the element put back beside the block", SPACE, "beside", "Alice", null],
    ["its mention filled off the page and changed once it is back, the element first in the block", MENTION, "self", "Alice", "Bob"],
    ["its mention filled off the page and changed once it is back, the element around the callback's first in the block", MENTION, "around", "Alice", "Bob"],
    ["its mention filled off the page and changed once it is back, the element put back beside the block", MENTION, "beside", "Alice", "Bob"],
  ];

  describe.each(USERS)("%s", (_, user) => {
    it.each(CASES)("reads as a first render with %s", async (_case, row, place, offPage, after) => {
      /** The page, the block inside the element bb put it back in (`within`); the text bb changes. */
      const build = (within = false) => {
        const block = `<div id="box">${row}</div>`;
        document.body.innerHTML = `<main>${within ? `<div>${block}</div>` : block}</main>`;
        const changed = document.getElementById("changed")!;
        if (changed.firstChild === null) changed.append("");
        return changed.firstChild as Text;
      };
      const text = build();
      const tr = begin(locale, user);
      const box = document.getElementById("box")!;
      const host = box.parentElement!;
      box.remove();
      await settle(tr);
      text.data = offPage;
      putBack(host, box, place);
      await settle(tr);
      if (after !== null) text.data = after;
      for (let flush = 0; flush < 3; flush += 1) await settle(tr);
      const late = shown();
      const records: MutationRecord[] = [];
      const watch = new MutationObserver((batch) => records.push(...batch));
      watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
      for (let flush = 0; flush < 2; flush += 1) await settle(tr);
      records.push(...watch.takeRecords());
      watch.disconnect();
      tr.stop();
      translator = null;
      expect(document.querySelector("x-vanish-r9, x-vanish-around-r251")).toBeNull();
      expect(records).toEqual([]);
      expect(late).toEqual(firstRender(locale, user, () => (build(place === "beside").data = after ?? offPage)));
    });
  });

  /**
   * Only a walk is read again: an element that removes itself when the
   * plugin writes bb's hint back as it reverts leaves the page as bb
   * wrote it, in the next flush too (round 1 of #447).
   */
  it("leaves what it reverts as bb wrote it, where an element removes itself when its hint goes back", async () => {
    if (customElements.get("x-vanish-back-r251") === undefined) {
      customElements.define(
        "x-vanish-back-r251",
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_name: string, old: string | null, value: string | null) {
            if (old !== null && value === "Settings" && this.isConnected) this.remove();
          }
        },
      );
    }
    document.body.innerHTML = `<main><x-vanish-back-r251 title="Settings"></x-vanish-back-r251><div id="label">Settings</div></main>`;
    const tr = begin(locale, undefined);
    const label = document.getElementById("label")!;
    expect(label.textContent).toBe(dictionaryFor(locale).Settings);
    tr.revert();
    expect(document.querySelector("x-vanish-back-r251")).toBeNull();
    for (let flush = 0; flush < 2; flush += 1) await settle(tr);
    expect(label.textContent).toBe("Settings");
  });

  /**
   * What a walk left to read again does not outlive a revert: an element
   * that removed itself when the plugin wrote its hint, in the first pass
   * or in an update, and a revert before the next flush leave the page as
   * bb wrote it (round 2 of #447).
   */
  it.each(["the first pass", "an update"])("leaves what it reverts as bb wrote it, where an element removed itself in %s", async (when) => {
    defineVanish();
    const page = `<div id="label">Settings</div><x-vanish-r9 title="Settings"></x-vanish-r9>`;
    document.body.innerHTML = `<main>${when === "the first pass" ? page : ""}</main>`;
    const tr = begin(locale, undefined);
    if (when === "an update") {
      document.querySelector("main")!.innerHTML = page;
      await settle(tr);
    }
    const label = document.getElementById("label")!;
    expect(label.textContent).toBe(dictionaryFor(locale).Settings);
    expect(document.querySelector("x-vanish-r9")).toBeNull();
    tr.revert();
    expect(label.textContent).toBe("Settings");
    for (let flush = 0; flush < 2; flush += 1) await settle(tr);
    expect(label.textContent).toBe("Settings");
  });
});

/**
 * The rows engine's known limitations (README → Known limitations): the
 * repro of each issue, closed as not planned (the evidence is on each
 * issue). They run only with
 * `ROWS_KNOWN_LIMITS=1` and fail there, until a fix makes one pass; the
 * fix then runs it always.
 */
const knownLimit = it.runIf(process.env.ROWS_KNOWN_LIMITS === "1");

describe.each(REGISTRY)("known limitations of rows, not planned, in %s", (locale) => {
  const byId = (id: string) => document.getElementById(id)!;

  /**
   * #311: "1 of 2" yields its "1" to "Waiting for approval to run", which
   * holds it as its command, and "2 to fix" takes the "2". bb changes "to
   * run": the first row comes apart, and a first render reads "1 of 2"
   * with "to fix" alone; the word that yielded does not look again.
   */
  knownLimit("a word that yielded looks again once its piece is a third row's translated piece (#311)", async () => {
    const page =
      `<main>Waiting for approval <i id="to">to run</i> ` +
      `<div><span><b><u><em>1<!-- --> of</em></u></b> 2</span> to fix</div></main>`;
    const change = () => (byId("to").firstChild!.textContent = "to walk");
    document.body.innerHTML = page;
    const tr = begin(locale, undefined);
    change();
    for (let flush = 0; flush < 4; flush += 1) await settle(tr);
    const late = shown();
    tr.stop();
    translator = null;
    expect(late).toEqual(
      firstRender(locale, undefined, () => {
        document.body.innerHTML = page;
        change();
      }),
    );
  });

  /**
   * #317: the page of #250. bb takes both rows off the page, puts the first
   * row's lead into a `<code>` of its own there (a protected area: the
   * plugin takes the row apart as it reads the text, `dissolveRow`) and puts
   * both rows back side by side. A first render reads "New branch", with
   * "assigned to" alone; the waiting words above the freed "New" are not
   * read again.
   */
  describe.each(USERS)("%s", (_, user) => {
    knownLimit("a row taken apart as the plugin reads a text rereads the row words waiting above its pieces (#317)", async () => {
      const page =
        `<main><div id="a"><span id="r1"><span>Waiting for approval</span> <span>to run</span> <span><b><i><u>New</u></i></b></span></span></div>` +
        `<div id="b"><span id="r2"><span>branch</span> <span>assigned to</span> <span>parent</span></span></div><div id="c"></div></main>`;
      const steps = async (pause: () => Promise<void>) => {
        const [r1, r2] = [byId("r1"), byId("r2")];
        r1.remove();
        r2.remove();
        await pause();
        const lead = r1.firstElementChild!;
        const code = document.createElement("code");
        lead.replaceWith(code);
        code.append(lead);
        byId("c").append(r2);
        byId("c").prepend(r1, " ");
      };
      document.body.innerHTML = page;
      const tr = begin(locale, user);
      await steps(() => settle(tr));
      for (let flush = 0; flush < 4; flush += 1) await settle(tr);
      const late = shown();
      tr.stop();
      translator = null;
      document.body.innerHTML = page;
      await steps(async () => {});
      const final = document.body.cloneNode(true) as HTMLElement;
      expect(late).toEqual(firstRender(locale, user, () => document.body.replaceChildren(...final.childNodes)));
    });

  });
});
