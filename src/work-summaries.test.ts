// @vitest-environment jsdom
/**
 * Work summaries of several concepts (#263), in every language of the
 * registry, in bb 0.52.0's markup (thread-detail `wp`, `Pd`, `Ad`, `Fd`,
 * `bL`, `gL`): "Explored 3 files, 1 search, edited 2 files, ran 1 command",
 * one text node in a closed step's header, two pieces (the verb, the rest)
 * in a group's header, the whole summary in the row's hint. Also the single
 * concepts and approval groups that had no template.
 */
import { afterEach, describe, expect, it } from "vitest";

import { bbStrings, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { PATTERNS } from "./dictionaries/index.js";
import { compilePatterns } from "./patterns.js";
import { joinSummaryStatus } from "./summary-status.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const byId = (id: string) => document.getElementById(id)!;

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/**
 * The classes of a piece (`gL`): a closed step's summary is one segment in
 * the summary tone (`wp` with `summaryStyle: "background"`); a closed
 * group's header is the verb and the rest in the `subtle` accent, a running
 * one the verb plain and the rest emphasized (`cL("default")`).
 */
const STEP = "min-w-0 truncate whitespace-pre text-subtle-foreground";
const CLOSED_VERB = "shrink-0 whitespace-pre text-subtle-foreground";
const CLOSED_REST = "min-w-0 truncate whitespace-pre text-subtle-foreground";
const RUNNING_VERB = "shrink-0 whitespace-pre text-muted-foreground";
const RUNNING_REST = "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70";
/** The status of a summary's steps (`mL` in a `summary-status` decoration of `yL`). */
const STATUS_OUTER = "shrink-0 whitespace-pre";
const STATUS = "font-mono text-xs font-normal leading-none text-subtle-foreground ml-px opacity-75";

type Style = "step" | "closed" | "running";

/**
 * A row of the timeline (`bL`): the title span, its `title` the pieces
 * joined with a space and the status in parentheses (`If`, `Ff`), a span
 * per piece with a space between them, then the status as a decoration.
 */
function summaryRow(id: string, pieces: readonly string[], style: Style, status?: string): string {
  const classes =
    style === "step" ? [STEP] : style === "closed" ? [CLOSED_VERB, CLOSED_REST] : [RUNNING_VERB, RUNNING_REST];
  const title = `${pieces.join(" ")}${status === undefined ? "" : ` (${status})`}`;
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(title)}">` +
    pieces
      .map((piece, index) => (index > 0 ? " " : "") + `<span id="${id}-${index}" class="${classes[index]}">${escape(piece)}</span>`)
      .join("") +
    (status === undefined ? "" : ` <span class="${STATUS_OUTER}"><span id="${id}-status" class="${STATUS}">${escape(status)}</span></span>`) +
    `</span></div></div>`
  );
}

/** A language's templates as the translator compiles them, but reading no work summaries. */
const patternsWithout = (locale: (typeof REGISTRY)[number]) =>
  compilePatterns(locale, PATTERNS[locale], { labels: bbStrings() });

/** bb's `Fd`: a summary split at its first space into the verb and the rest. */
const header = (summary: string): [string, string] => {
  const at = summary.indexOf(" ");
  return [summary.slice(0, at), summary.slice(at + 1)];
};

/**
 * bb's English words of a summary, none of which a language keeps
 * ("Tool", "Subagent", "Plugin", "Plan" and "Web" are German, Spanish or
 * Japanese words too).
 */
const ENGLISH =
  /\b(?:explor(?:ed|ing)|ran|running|edit(?:ed|ing)|creat(?:ed|ing)|delet(?:ed|ing)|renam(?:ed|ing)|research(?:ed|ing)|view(?:ed|ing)|generat(?:ed|ing)|updat(?:ed|ing)|waiting|approval|denied|files?|commands?|search(?:es)?|lists|images?|quer(?:y|ies)|steps?|pages?|times?|changes?)\b/i;

/** Closed summaries of several concepts, as bb 0.52 builds them (`Od`, `Ad`). */
const CLOSED = [
  "Explored 3 files, 1 search, edited 2 files, ran 1 command",
  "Ran 2 commands, explored 1 file",
  "Edited 1 file, ran 3 commands, explored 2 files, 1 search, 4 lists",
  "Renamed 2 files, ran 1 command",
  "Deleted 1 file, explored 2 files",
  "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images",
  "Updated plan 2 times, ran 1 command",
  "Ran 1 subagent, ran 2 tools, ran 1 plugin step",
  // A plugin step first: the rest after "Ran" starts with its count (#276 review 2).
  "Ran 1 plugin step, edited 2 files",
  // Done work other than exploring first (ja: the bare noun before ：, #396).
  "Edited 2 files, ran 1 tool",
  "Viewed 1 image, ran 1 subagent",
  // Neighbouring concepts with the same words before their counts (#470).
  "Ran 1 command, ran 1 tool",
  "Ran 2 commands, ran 1 subagent",
  "Explored 1 file, ran 1 command, ran 2 tools",
  "Ran 1 command, explored 1 file, ran 1 tool",
];
/** Running ones (`kd`): a group's header while the agent works. */
const RUNNING = [
  "Exploring 2 files, running 1 command",
  "Running 1 command, updating plan",
  "Editing 2 files, running 1 command",
  "Renaming 1 file, running 2 commands",
  "Deleting 2 files, exploring 1 file",
  "Generating 1 image, running 1 command",
  "Researching 1 search query, viewing 2 images, generating 1 image",
  "Running 2 subagents, running 1 tool, running 1 plugin step",
  "Updating plan, exploring 1 file",
  "Running 2 plugin steps, editing 1 file",
  "Viewing 2 images, running 1 command",
  "Running 2 commands, running 1 subagent",
];
/** Single concepts as one node (#263, item 2) and approval groups (item 3). */
const SINGLE = [
  "Edited 2 files",
  "Created 1 file",
  "Deleted 3 files",
  "Renamed 1 file",
  "Updated plan 2 times",
  "Viewed 1 image",
  "Generated 2 images",
  "Ran 1 subagent",
  "Researched 2 search queries, 1 web page",
  "Researching 1 web page",
  "Running 2 commands",
  "Editing 1 file",
  "Waiting for approval on 1 command, 2 file changes",
  "Denied 1 command, 1 tool",
  "Denied 2 file changes",
];

/** What the plugin shows, as written down for some languages. */
const EXPECTED: Readonly<
  Record<
    string,
    {
      readonly step: string;
      readonly steps: Readonly<Record<string, string>>;
      readonly headers: readonly (readonly [string, string, string])[];
    }
  >
> = {
  ru: {
    step: "Изучено: 3 файла, 1 поиск; изменено: 2 файла; выполнено: 1 команда",
    steps: {
      "Renamed 2 files, ran 1 command": "Переименовано: 2 файла; выполнено: 1 команда",
      "Deleted 1 file, explored 2 files": "Удалено: 1 файл; изучено: 2 файла",
      "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images":
        "Изучено в сети: 2 запроса, 1 веб-страница; просмотрено: 1 изображение; сгенерировано: 2 изображения",
      "Ran 1 subagent, ran 2 tools, ran 1 plugin step": "Выполнено: 1 субагент, 2 инструмента, 1 шаг плагина",
      // Neighbouring concepts with the same words before their counts name them once (#470).
      "Ran 1 command, ran 1 tool": "Выполнено: 1 команда, 1 инструмент",
      "Ran 2 commands, ran 1 subagent": "Выполнено: 2 команды, 1 субагент",
      "Explored 1 file, ran 1 command, ran 2 tools": "Изучено: 1 файл; выполнено: 1 команда, 2 инструмента",
      "Ran 1 command, explored 1 file, ran 1 tool": "Выполнено: 1 команда; изучено: 1 файл; выполнено: 1 инструмент",
    },
    headers: [
      ["Renamed 2 files, ran 1 command", "Переименовано:", "2 файла; выполнено: 1 команда"],
      ["Deleting 2 files, exploring 1 file", "Удаляет", "2 файла; изучает 1 файл"],
      ["Generating 1 image, running 1 command", "Генерирует", "1 изображение; выполняется: 1 команда"],
      ["Explored 3 files, 1 search, edited 2 files, ran 1 command", "Изучено:", "3 файла, 1 поиск; изменено: 2 файла; выполнено: 1 команда"],
      ["Ran 2 commands, explored 1 file", "Выполнено", "2 команды; изучено: 1 файл"],
      ["Updated plan 2 times, ran 1 command", "План обновлён", "2 раза; выполнено: 1 команда"],
      ["Running 1 command, updating plan", "Выполняется", "1 команда; обновление плана"],
      ["Exploring 2 files, running 1 command", "Изучает", "2 файла; выполняется: 1 команда"],
      ["Updating plan, exploring 1 file", "Обновление", "плана; изучает 1 файл"],
      // The first concept's words are bb's verb's piece: the later concepts
      // go on after the separator, under their words once among themselves (#470).
      ["Ran 1 command, ran 1 tool", "Выполнено", "1 команда; выполнено: 1 инструмент"],
      ["Running 2 subagents, running 1 tool, running 1 plugin step", "Выполняется", "2 субагента; выполняется: 1 инструмент, 1 шаг плагина"],
    ],
  },
  de: {
    step: "Erkundet: 3 Dateien, 1 Suche; geändert: 2 Dateien; ausgeführt: 1 Befehl",
    steps: {
      "Renamed 2 files, ran 1 command": "Umbenannt: 2 Dateien; ausgeführt: 1 Befehl",
      "Updated plan 2 times, ran 1 command": "Plan 2-mal aktualisiert; ausgeführt: 1 Befehl",
      "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images":
        "Recherchiert: 2 Anfragen, 1 Webseite; angesehen: 1 Bild; erzeugt: 2 Bilder",
      "Ran 1 subagent, ran 2 tools, ran 1 plugin step": "Ausgeführt: 1 Subagent, 2 Tools, 1 Plugin-Schritt",
      "Ran 1 command, ran 1 tool": "Ausgeführt: 1 Befehl, 1 Tool",
      "Explored 1 file, ran 1 command, ran 2 tools": "Erkundet: 1 Datei; ausgeführt: 1 Befehl, 2 Tools",
    },
    headers: [
      ["Renaming 1 file, running 2 commands", "Wird umbenannt:", "1 Datei; läuft: 2 Befehle"],
      ["Explored 3 files, 1 search, edited 2 files, ran 1 command", "Erkundet:", "3 Dateien, 1 Suche; geändert: 2 Dateien; ausgeführt: 1 Befehl"],
      ["Ran 2 commands, explored 1 file", "Ausgeführt", "2 Befehle; erkundet: 1 Datei"],
      ["Updated plan 2 times, ran 1 command", "Plan", "2-mal aktualisiert; ausgeführt: 1 Befehl"],
      // A German noun keeps its capital after the separator.
      ["Running 1 command, updating plan", "Läuft:", "1 Befehl; Plan wird aktualisiert"],
      ["Viewing 2 images, running 1 command", "Wird angesehen:", "2 Bilder; läuft: 1 Befehl"],
      ["Ran 1 plugin step, edited 2 files", "Ausgeführt", "1 Plugin-Schritt; geändert: 2 Dateien"],
      // A group of edited files reads as its one-node template (#471).
      ["Edited 2 files, ran 1 tool", "Geändert:", "2 Dateien; ausgeführt: 1 Tool"],
      ["Exploring 2 files, running 1 command", "Wird erkundet:", "2 Dateien; läuft: 1 Befehl"],
      ["Updating plan, exploring 1 file", "Plan", "wird aktualisiert; wird erkundet: 1 Datei"],
    ],
  },
  ja: {
    step: "探索：3個のファイル、1回の検索、編集：2個のファイル、実行：1件のコマンド",
    steps: {
      "Renamed 2 files, ran 1 command": "名前変更：2個のファイル、実行：1件のコマンド",
      "Ran 1 subagent, ran 2 tools, ran 1 plugin step": "実行：1件のサブエージェント、2個のツール、1件のプラグインステップ",
      "Ran 1 command, ran 1 tool": "実行：1件のコマンド、1個のツール",
      "Explored 1 file, ran 1 command, ran 2 tools": "探索：1個のファイル、実行：1件のコマンド、2個のツール",
    },
    headers: [
      ["Explored 3 files, 1 search, edited 2 files, ran 1 command", "探索：", "3個のファイル、1回の検索、編集：2個のファイル、実行：1件のコマンド"],
      ["Ran 2 commands, explored 1 file", "実行：", "2件のコマンド、探索：1個のファイル"],
      ["Edited 2 files, ran 1 tool", "編集：", "2個のファイル、実行：1個のツール"],
      ["Viewed 1 image, ran 1 subagent", "表示：", "1枚の画像、実行：1件のサブエージェント"],
      ["Updated plan 2 times, ran 1 command", "プラン更新：", "2回、実行：1件のコマンド"],
      ["Running 1 command, updating plan", "実行中", "1件のコマンド、プランを更新中"],
      ["Exploring 2 files, running 1 command", "探索中：", "2個のファイル、実行中：1件のコマンド"],
      ["Updating plan, exploring 1 file", "プランを", "更新中、探索中：1個のファイル"],
    ],
  },
  // The words neighbouring concepts share, named once in every language
  // that starts its concepts with them (#470).
  uk: {
    step: "Вивчено: 3 файли, 1 пошук; змінено: 2 файли; виконано: 1 команда",
    steps: {
      "Ran 1 command, ran 1 tool": "Виконано: 1 команда, 1 інструмент",
      "Ran 2 commands, ran 1 subagent": "Виконано: 2 команди, 1 субагент",
      "Explored 1 file, ran 1 command, ran 2 tools": "Вивчено: 1 файл; виконано: 1 команда, 2 інструменти",
      "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images":
        "Вивчено в мережі: 2 запити, 1 вебсторінка; переглянуто: 1 зображення; згенеровано: 2 зображення",
    },
    headers: [],
  },
  es: {
    step: "Explorado: 3 archivos, 1 búsqueda; 2 archivos editados; ejecutado: 1 comando",
    steps: {
      "Ran 2 commands, ran 1 subagent": "Ejecutado: 2 comandos, 1 subagente",
      // A tool keeps «usada» (#396), so its words are not the command's.
      "Ran 1 command, ran 1 tool": "Ejecutado: 1 comando; 1 herramienta usada",
      "Ran 1 subagent, ran 2 tools, ran 1 plugin step": "Ejecutado: 1 subagente; 2 herramientas usadas; ejecutado: 1 paso de plugin",
    },
    headers: [],
  },
  "pt-BR": {
    step: "Explorou 3 arquivos, 1 busca; 2 arquivos editados; executou 1 comando",
    steps: {
      "Ran 1 command, ran 1 tool": "Executou 1 comando, 1 ferramenta",
      "Ran 2 commands, ran 1 subagent": "Executou 2 comandos, 1 subagente",
      "Explored 1 file, ran 1 command, ran 2 tools": "Explorou 1 arquivo; executou 1 comando, 2 ferramentas",
    },
    headers: [],
  },
  // After Han the next item takes 、, as the items of a list.
  "zh-CN": {
    step: "已探索 3 个文件、1 次搜索，已编辑 2 个文件，已运行 1 条命令",
    steps: {
      "Ran 1 command, ran 1 tool": "已运行 1 条命令、1 个工具",
      "Explored 1 file, ran 1 command, ran 2 tools": "已探索 1 个文件，已运行 1 条命令、2 个工具",
    },
    headers: [],
  },
  "zh-TW": {
    step: "已探索 3 個檔案、1 次搜尋，已編輯 2 個檔案，已執行 1 個命令",
    steps: {
      "Ran 1 command, ran 1 tool": "已執行 1 個命令、1 個工具",
      "Explored 1 file, ran 1 command, ran 2 tools": "已探索 1 個檔案，已執行 1 個命令、2 個工具",
    },
    headers: [],
  },
  // A Korean concept starts with its noun, so every one keeps its verb.
  ko: {
    step: "탐색함: 파일 3개, 검색 1회, 파일 2개 편집함, 명령 1개 실행함",
    steps: {
      "Ran 1 command, ran 1 tool": "명령 1개 실행함, 도구 1개 실행함",
    },
    headers: [],
  },
};

describe.each(REGISTRY)("work summaries of several concepts (#263) in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const label = (english: string) => translateValue(dictionary, english, templates);

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  it("translates a closed step's summary, one text node, whole", () => {
    start(CLOSED.map((summary, index) => summaryRow(`step-${index}`, [summary], "step")).join(""));
    CLOSED.forEach((summary, index) => {
      const shown = byId(`step-${index}-0`).textContent!;
      expect(shown, summary).toBe(label(summary));
      expect(shown, summary).not.toMatch(ENGLISH);
      // The hint is the same summary.
      expect(byId(`step-${index}-title`).getAttribute("title"), summary).toBe(shown);
    });
    const expected = EXPECTED[locale];
    if (expected !== undefined) {
      expect(byId("step-0-0").textContent).toBe(expected.step);
      for (const [summary, shown] of Object.entries(expected.steps)) {
        expect(byId(`step-${CLOSED.indexOf(summary)}-0`).textContent, summary).toBe(shown);
      }
    }
  });

  // A page per summary, beside the header of its first concept alone, as
  // bb shows that (#372: all 20 on one page took up to 2.4 s on a busy host).
  const headerSummaries = [...CLOSED.map((summary) => [summary, "closed"] as const), ...RUNNING.map((summary) => [summary, "running"] as const)];

  it.each(headerSummaries)("translates a group's header: its first concept's header, the later concepts after the rest: %s", (summary, style) => {
    const [verb, rest] = header(summary);
    const first = rest.split(/, (?=[a-z])/)[0]!;
    start(summaryRow("group", [verb, rest], style) + summaryRow("alone", [verb, first], style));
    const shownVerb = byId("group-0").textContent!;
    const shownRest = byId("group-1").textContent!;
    expect(shownVerb, summary).toBe(byId("alone-0").textContent);
    expect(shownRest.startsWith(byId("alone-1").textContent!), `${summary}: ${shownRest}`).toBe(true);
    expect(shownRest.length, summary).toBeGreaterThan(byId("alone-1").textContent!.length);
    expect(`${shownVerb} ${shownRest}`, summary).not.toMatch(ENGLISH);
    expect(shownRest, summary).not.toBe(rest);
    // The hint, the summary whole, reads as the closed step's summary.
    expect(byId("group-title").getAttribute("title"), summary).toBe(label(summary) ?? summary);
    expect(label(summary), summary).not.toBeNull();
    for (const [, verb, expectedRest] of EXPECTED[locale]?.headers.filter(([english]) => english === summary) ?? []) {
      expect([shownVerb, shownRest], summary).toEqual([verb, expectedRest]);
    }
  });

  it("has every header the language's expectations name among the summaries", () => {
    for (const [summary] of EXPECTED[locale]?.headers ?? []) {
      expect(headerSummaries.some(([english]) => english === summary), summary).toBe(true);
    }
  });

  it("translates single concepts and approval groups as one node and as a group's header", () => {
    start(
      SINGLE.map((summary, index) => summaryRow(`one-${index}`, [summary], "step") + summaryRow(`two-${index}`, header(summary), "closed")).join(""),
    );
    SINGLE.forEach((summary, index) => {
      const one = byId(`one-${index}-0`).textContent!;
      expect(one, summary).toBe(label(summary));
      expect(one, summary).not.toMatch(ENGLISH);
      const two = `${byId(`two-${index}-0`).textContent} ${byId(`two-${index}-1`).textContent}`;
      expect(two, summary).not.toMatch(ENGLISH);
    });
  });

  // A header whose row is worded as its template reads as the hint, the
  // closed step's summary: also where an exact entry knows the count (#471
  // review: de's "Edited 1 file" kept „Bearbeitet:“ beside „Geändert:“).
  const ROW_WORDED: Readonly<Partial<Record<(typeof REGISTRY)[number], readonly string[]>>> = {
    de: ["Edited 1 file", "Edited 2 files", "Edited 3 files", "Editing 1 file", "Editing 2 files"],
    ru: ["Deleted 1 file", "Deleted 2 files", "Renamed 3 files"],
  };
  it.each(ROW_WORDED[locale] ?? [])("reads a header worded as its template as its hint: %s", (summary) => {
    start(summaryRow("worded", header(summary), summary.startsWith("Editing") ? "running" : "closed"));
    const shown = `${byId("worded-0").textContent} ${byId("worded-1").textContent}`;
    expect(shown, summary).toBe(byId("worded-title").getAttribute("title"));
    expect(shown, summary).toBe(label(summary));
  });

  it("translates a hint with the status of the summary's steps", () => {
    const summary = "Explored 3 files, 1 search, edited 2 files";
    start(summaryRow("status", header(summary), "closed", "1 error"));
    expect(byId("status-title").getAttribute("title")).toBe(joinSummaryStatus(label(summary)!, label("1 error") ?? "1 error"));
    expect(byId("status-title").getAttribute("title")).not.toMatch(ENGLISH);
  });

  it("translates bb's longest summaries, past a label's 240 characters, and its hint (#276 review)", () => {
    // Every concept of bb 0.52 in one closed step, each with its largest list.
    const summary =
      "Explored 100 files, 100 searches, 100 lists, ran 100 commands, renamed 100 files, researched 100 search " +
      "queries, 100 web pages, generated 100 images, viewed 100 images, ran 100 subagents, ran 100 tools, updated " +
      "plan 100 times, ran 100 plugin steps";
    expect(summary.length).toBeGreaterThan(240);
    start(summaryRow("long", [summary], "step") + summaryRow("long-group", header(summary), "closed"));
    expect(byId("long-0").textContent).toBe(label(summary));
    expect(byId("long-0").textContent).not.toMatch(ENGLISH);
    expect(byId("long-title").getAttribute("title")).toBe(label(summary));
    expect(byId("long-group-title").getAttribute("title")).toBe(label(summary));
    expect(`${byId("long-group-0").textContent} ${byId("long-group-1").textContent}`).not.toMatch(ENGLISH);
  });

  it("leaves what only looks like a summary as before: a command, a section's name (#276 review)", () => {
    const section = "Ran diagnostics, edited 2 files section actions";
    const command = "Ran npm test, edited 2 files";
    document.body.innerHTML = `<button id="section" aria-label="${section}">x</button><span id="command">${command}</span>`;
    start(document.body.innerHTML);
    // Read as before, by "{name} section actions" and "Ran {name}", the name whole.
    expect(label(section), section).not.toBeNull();
    expect(label(section)).toContain("Ran diagnostics, edited 2 files");
    expect(byId("section").getAttribute("aria-label")).toBe(label(section));
    expect(byId("command").textContent).toBe(label(command) ?? command);
    // Nor do counts followed by other words: a panel named "1 project, last 7 days".
    const panel = "Show 1 project, last 7 days panel";
    expect(label(panel)).toBe(translateValue(dictionary, panel, patternsWithout(locale)));
  });

  it("leaves a summary with a concept no template knows English whole, but for bb's verb in a group's header", () => {
    const unknown = "Ran 2 commands, indexed 1 folder";
    expect(label(unknown)).toBeNull();
    start(summaryRow("unknown", [unknown], "step") + summaryRow("unknown-group", header(unknown), "closed"));
    expect(byId("unknown-0").textContent).toBe(unknown);
    // The header's `title` says what the header shows (#451).
    expect(byId("unknown-group-title").getAttribute("title")).toBe(
      byId("unknown-group-title").textContent!.replace(/\s+/g, " ").trim(),
    );
    expect(byId("unknown-group-title").getAttribute("title")).toMatch(/2 commands, indexed 1 folder$/);
    expect(byId("unknown-group-0").textContent).toBe(label("Ran") ?? "Ran");
    expect(byId("unknown-group-1").textContent).toBe("2 commands, indexed 1 folder");
  });

  it("keeps the user's own entry for the rest of a group's header (#276 review)", () => {
    const userEntries = { "plan, running 2 commands": "MINE" };
    document.body.innerHTML = summaryRow("mine", ["Updating", "plan, running 2 commands"], "running");
    translator = new Translator({
      dictionary: { ...dictionary, ...userEntries },
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale, userEntries),
      root: document.body,
      editorPlaceholders: [],
      userEntries,
    });
    translator.start();
    expect(byId("mine-1").textContent).toBe("MINE");
  });

  it("gives bb's English back when the plugin stops", () => {
    const summary = "Explored 3 files, 1 search, edited 2 files, ran 1 command";
    start(summaryRow("step", [summary], "step") + summaryRow("group", header(summary), "closed"));
    expect(byId("step-0").textContent).not.toBe(summary);
    translator!.stop();
    translator = null;
    expect(byId("step-0").textContent).toBe(summary);
    expect([byId("group-0").textContent, byId("group-1").textContent]).toEqual(header(summary));
    expect(byId("group-title").getAttribute("title")).toBe(summary);
  });
});
