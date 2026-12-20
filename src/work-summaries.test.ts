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

import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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
  "Created 1 file, deleted 2 files, renamed 1 file",
  "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images",
  "Updated plan 2 times, ran 1 command",
  "Ran 1 subagent, ran 2 tools, ran 1 plugin step",
];
/** Running ones (`kd`): a group's header while the agent works. */
const RUNNING = [
  "Exploring 2 files, running 1 command",
  "Running 1 command, updating plan",
  "Editing 2 files, creating 1 file, deleting 1 file, renaming 1 file",
  "Researching 1 search query, viewing 2 images, generating 1 image",
  "Running 2 subagents, running 1 tool, running 1 plugin step",
  "Updating plan, exploring 1 file",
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

/** What the plugin shows, as written down for three languages. */
const EXPECTED: Readonly<Record<string, { readonly step: string; readonly headers: readonly (readonly [string, string, string])[] }>> = {
  ru: {
    step: "Исследовано: 3 файла, 1 поиск; изменено: 2 файла; выполнено: 1 команда",
    headers: [
      ["Explored 3 files, 1 search, edited 2 files, ran 1 command", "Исследовано:", "3 файла, 1 поиск; изменено: 2 файла; выполнено: 1 команда"],
      ["Ran 2 commands, explored 1 file", "Выполнено", "2 команды; исследовано: 1 файл"],
      ["Updated plan 2 times, ran 1 command", "План обновлён", "2 раза; выполнено: 1 команда"],
      ["Running 1 command, updating plan", "Выполняется", "1 команда; обновление плана"],
      ["Exploring 2 files, running 1 command", "Исследует", "2 файла; выполняется: 1 команда"],
      ["Updating plan, exploring 1 file", "Обновление", "плана; исследует 1 файл"],
    ],
  },
  de: {
    step: "Erkundet: 3 Dateien, 1 Suche; bearbeitet: 2 Dateien; ausgeführt: 1 Befehl",
    headers: [
      ["Explored 3 files, 1 search, edited 2 files, ran 1 command", "Erkundet:", "3 Dateien, 1 Suche; bearbeitet: 2 Dateien; ausgeführt: 1 Befehl"],
      ["Ran 2 commands, explored 1 file", "Ausgeführt", "2 Befehle; erkundet: 1 Datei"],
      ["Updated plan 2 times, ran 1 command", "Plan", "2-mal aktualisiert; ausgeführt: 1 Befehl"],
      // A German noun keeps its capital after the separator.
      ["Running 1 command, updating plan", "Läuft", "1 Befehl; Plan wird aktualisiert"],
      ["Exploring 2 files, running 1 command", "Wird erkundet:", "2 Dateien; läuft: 1 Befehl"],
      ["Updating plan, exploring 1 file", "Plan", "wird aktualisiert; wird erkundet: 1 Datei"],
    ],
  },
  ja: {
    step: "探索しました：3個のファイル、1回の検索、編集しました：2個のファイル、実行しました：1件のコマンド",
    headers: [
      ["Explored 3 files, 1 search, edited 2 files, ran 1 command", "探索しました：", "3個のファイル、1回の検索、編集しました：2個のファイル、実行しました：1件のコマンド"],
      ["Ran 2 commands, explored 1 file", "実行しました", "2件のコマンド、探索しました：1個のファイル"],
      ["Updated plan 2 times, ran 1 command", "プランを更新しました：", "2回、実行しました：1件のコマンド"],
      ["Running 1 command, updating plan", "実行中", "1件のコマンド、プランを更新中"],
      ["Exploring 2 files, running 1 command", "探索中：", "2個のファイル、実行中：1件のコマンド"],
      ["Updating plan, exploring 1 file", "プランを", "更新中、探索中：1個のファイル"],
    ],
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
    if (expected !== undefined) expect(byId("step-0-0").textContent).toBe(expected.step);
  });

  it("translates a group's header: its first concept's header, the later concepts after the rest", () => {
    const summaries = [...CLOSED.map((summary) => [summary, "closed"] as const), ...RUNNING.map((summary) => [summary, "running"] as const)];
    // Each beside the header of its first concept alone, as bb shows that.
    start(
      summaries
        .map(([summary, style], index) => {
          const [verb, rest] = header(summary);
          const first = rest.split(/, (?=[a-z])/)[0]!;
          return summaryRow(`group-${index}`, [verb, rest], style) + summaryRow(`alone-${index}`, [verb, first], style);
        })
        .join(""),
    );
    summaries.forEach(([summary], index) => {
      const [verb, rest] = header(summary);
      const shownVerb = byId(`group-${index}-0`).textContent!;
      const shownRest = byId(`group-${index}-1`).textContent!;
      expect(shownVerb, summary).toBe(byId(`alone-${index}-0`).textContent);
      expect(shownRest.startsWith(byId(`alone-${index}-1`).textContent!), `${summary}: ${shownRest}`).toBe(true);
      expect(shownRest.length, summary).toBeGreaterThan(byId(`alone-${index}-1`).textContent!.length);
      expect(`${shownVerb} ${shownRest}`, summary).not.toMatch(ENGLISH);
      expect(shownRest, summary).not.toBe(rest);
      // The hint, the summary whole, reads as the closed step's summary.
      expect(byId(`group-${index}-title`).getAttribute("title"), summary).toBe(label(summary) ?? summary);
      expect(label(summary), summary).not.toBeNull();
      void verb;
    });
    for (const [summary, verb, rest] of EXPECTED[locale]?.headers ?? []) {
      const index = summaries.findIndex(([english]) => english === summary);
      expect(index, summary).toBeGreaterThanOrEqual(0);
      expect([byId(`group-${index}-0`).textContent, byId(`group-${index}-1`).textContent], summary).toEqual([verb, rest]);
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

  it("translates a hint with the status of the summary's steps", () => {
    const summary = "Explored 3 files, 1 search, edited 2 files";
    start(summaryRow("status", header(summary), "closed", "1 error"));
    expect(byId("status-title").getAttribute("title")).toBe(joinSummaryStatus(label(summary)!, label("1 error") ?? "1 error"));
    expect(byId("status-title").getAttribute("title")).not.toMatch(ENGLISH);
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
