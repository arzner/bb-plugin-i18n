// @vitest-environment jsdom
/**
 * A work summary's status of its steps (#264), in bb 0.52.0's markup
 * (thread-detail `bL`, `yL`, `Ff`): the decoration after the summary ("1
 * error", "2 errors, 1 interrupted") and the row's hint, which holds it in
 * parentheses ("Ran 2 commands (1 error)").
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { joinSummaryStatus, rowHintPieces, rowHintTail, splitSummaryStatus, trailingMark, translateRowHint } from "./summary-status.js";
import { resolveValue, translateValue } from "./translate.js";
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

/** The classes of a piece (`gL`): bb's verb (`uL`), then the rest emphasized (`cL("default")`). */
const PLAIN = "shrink-0 whitespace-pre text-muted-foreground";
const EMPHASIZED = "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70";
/** The status (`mL` in a `summary-status` decoration of `yL`). */
const STATUS_OUTER = "shrink-0 whitespace-pre";
const STATUS = "font-mono text-xs font-normal leading-none text-subtle-foreground ml-px opacity-75";

/**
 * A work summary's row: the title span, its `title` the pieces and the
 * status in parentheses (`If`, `Ff`), a span per piece with a space between
 * them, then the status as a decoration of its own.
 */
function summaryRow(id: string, pieces: readonly string[], status: string) {
  const title = `${pieces.join(" ")} (${status})`;
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(title)}">` +
    pieces
      .map((piece, index) => {
        const style = index === 0 && pieces.length > 1 ? PLAIN : EMPHASIZED;
        return (index > 0 ? " " : "") + `<span id="${id}-${index}" class="${style}">${escape(piece)}</span>`;
      })
      .join("") +
    ` <span class="${STATUS_OUTER}"><span id="${id}-status" class="${STATUS}">${escape(status)}</span></span>` +
    `</span></div></div>`
  );
}

describe("the status in a work summary's hint (summary-status.ts)", () => {
  it.each([
    ["Ran 2 commands (1 error)", "Ran 2 commands", "1 error"],
    ["Explored 2 files, 1 search (2 errors, 1 interrupted)", "Explored 2 files, 1 search", "2 errors, 1 interrupted"],
    ["Edited 3 files (4 interrupted)", "Edited 3 files", "4 interrupted"],
  ])("splits %j", (hint, summary, status) => {
    expect(splitSummaryStatus(hint)).toEqual({ summary, status, single: false, duration: null });
  });

  it.each([
    ["Ran command npm test (error)", "Ran command npm test", "error", null],
    ["Image generation failed (error)", "Image generation failed", "error", null],
    ["Read file (3s, interrupted)", "Read file", "interrupted", "3s"],
    ["Ran tool Bash (1m 5s, error)", "Ran tool Bash", "error", "1m 5s"],
    ["Fetched: https://example.com (2h 7s, error)", "Fetched: https://example.com", "error", "2h 7s"],
    ["Asked Which one? (interrupted)", "Asked Which one?", "interrupted", null],
  ])("splits a single row's status in %j (#271)", (hint, summary, status, duration) => {
    expect(splitSummaryStatus(hint)).toEqual({ summary, status, single: true, duration });
  });

  it.each([
    "Ran 2 commands",
    "Ran command npm test (3s)",
    "Ran command npm test (errors)",
    "Ran command npm test (Error)",
    "Ran command npm test (3s error)",
    "Ran command npm test (3 s, error)",
    "Ran command npm test (error, 3s)",
    "Ran command npm test (1 error, interrupted)",
    "Ran subagent: Explore the code (Explore)",
    "Ran 2 commands (1 interrupted, 2 errors)",
    "Ran 2 commands (1 errors and more)",
    "(1 error)",
    "Ran 2 commands  (1 error)",
  ])("finds no status in %j", (hint) => {
    expect(splitSummaryStatus(hint)).toBeNull();
  });

  it("joins with full-width parentheses after Chinese and Japanese text only", () => {
    expect(joinSummaryStatus("Выполнено: 2 команды", "1 ошибка")).toBe("Выполнено: 2 команды (1 ошибка)");
    expect(joinSummaryStatus("已执行 2 条命令", "1 个错误")).toBe("已执行 2 条命令（1 个错误）");
    expect(joinSummaryStatus("探索：2個のファイル", "1件のエラー")).toBe("探索：2個のファイル（1件のエラー）");
    expect(joinSummaryStatus("명령 2개 실행함", "오류 1개")).toBe("명령 2개 실행함 (오류 1개)");
  });
});

describe("a row's hint of one piece and bb's tail (summary-status.ts, #464)", () => {
  it.each([
    ["Read file", "Read file", null, null],
    ["Read file (13s)", "Read file", "13s", null],
    ["Ran JavaScript (1m 5s)", "Ran JavaScript", "1m 5s", null],
    // bb's formatter's milliseconds after a piece alone (review of #467).
    ["Read file (250ms)", "Read file", "250ms", null],
    ["Provider rate limit reached (error)", "Provider rate limit reached", null, "error"],
    ["Folders missing on this machine (3s, error)", "Folders missing on this machine", "3s", "error"],
    ["Turn stopped (2h 7s, interrupted)", "Turn stopped", "2h 7s", "interrupted"],
    // The piece may end in parentheses of its own: only what follows it is the tail.
    ['Provider "codex" exited unexpectedly (code 1) (error)', 'Provider "codex" exited unexpectedly (code 1)', null, "error"],
    ["Build (3s)", "Build (3s)", null, null],
  ])("reads %j after the piece %j", (hint, piece, duration, status) => {
    expect(rowHintTail(hint, piece)).toEqual({ duration, status });
  });

  it.each([
    ["Read file (13s)", "Read"],
    ["Read file (13s)", "Read file (13"],
    ["Read file  (13s)", "Read file"],
    ["Read file (13 s)", "Read file"],
    ["Read file (error, 3s)", "Read file"],
    ["Read file (1 error)", "Read file"],
    ["Read file (bar) (13s)", "Read file"],
    ["Read file (13s) (error)", "Read file"],
    ["Read file (Explore)", "Read file"],
    // Milliseconds before a status are not bb's: it writes those after a piece alone.
    ["Read file (250ms, error)", "Read file"],
    ["Read file (250 ms)", "Read file"],
  ])("reads no tail of bb's in %j after %j", (hint, piece) => {
    expect(rowHintTail(hint, piece)).toBeNull();
  });

  it("finds the pieces before a tail where the row is not known, each read again by rowHintTail", () => {
    expect(rowHintPieces("Read file (13s)")).toEqual(["Read file"]);
    expect(rowHintPieces("Read file (250ms)")).toEqual(["Read file"]);
    // A provider's message that ends in a space keeps it (review of #467).
    expect(rowHintPieces("Exited (code 2): oops  (error)")).toEqual(["Exited (code 2): oops "]);
    expect(rowHintTail("Exited (code 2): oops  (error)", "Exited (code 2): oops ")).toEqual({ duration: null, status: "error" });
    // Only a tail near the end is read: a long hint is not read through.
    expect(rowHintPieces(`${"x (y) ".repeat(5000)}z (13s)`)).toEqual([`${"x (y) ".repeat(5000)}z`]);
    expect(rowHintPieces("Provider rate limit reached (3s, error)")).toEqual(["Provider rate limit reached"]);
    expect(rowHintPieces('Exited (code 1) (error)')).toEqual(["Exited (code 1)"]);
    expect(rowHintPieces("Read file")).toEqual([]);
    expect(rowHintPieces("Ran 2 commands (1 error)")).toEqual([]);
    expect(rowHintPieces("(13s)")).toEqual([]);
    for (const hint of ["Read file (13s)", "Provider rate limit reached (3s, error)", "Exited (code 1) (error)"]) {
      for (const piece of rowHintPieces(hint)) expect(rowHintTail(hint, piece), hint).not.toBeNull();
    }
  });

  it("writes the hint from the piece's translation, bb's duration as written and the status's word", () => {
    const read = (piece: string | null, status: string | null) => ({ piece: () => piece, status: () => status });
    expect(translateRowHint("Read file", { duration: "13s", status: null }, read("Datei gelesen", null))).toBe("Datei gelesen (13s)");
    expect(translateRowHint("Read file", { duration: null, status: null }, read("Datei gelesen", null))).toBe("Datei gelesen");
    expect(translateRowHint("Read file", { duration: "3s", status: "error" }, read("Datei gelesen", "Fehler"))).toBe("Datei gelesen (3s, Fehler)");
    expect(translateRowHint("Provider error", { duration: null, status: "error" }, read("提供方错误", "错误"))).toBe("提供方错误（错误）");
    expect(translateRowHint("Read file", { duration: "3s", status: "error" }, read("ファイルを読み取り", "エラー"))).toBe("ファイルを読み取り（3s、エラー）");
    // A piece or a status that nothing reads leaves the hint English.
    expect(translateRowHint("Read file", { duration: "3s", status: "error" }, read(null, "Fehler"))).toBeNull();
    expect(translateRowHint("Read file", { duration: "3s", status: "error" }, read("Datei gelesen", null))).toBeNull();
    expect(translateRowHint("Read file", { duration: "3s", status: "error" }, read("Datei gelesen", ""))).toBeNull();
    // The piece and the status are read with bb's English.
    const asked: string[] = [];
    translateRowHint("Read file", { duration: null, status: "interrupted" }, {
      piece: (english) => (asked.push(english), "x"),
      status: (english) => (asked.push(english), "y"),
    });
    expect(asked).toEqual(["interrupted", "Read file"]);
  });
});

describe.each(REGISTRY)("a work summary's status (#264) in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /**
   * The hint as the plugin writes it: the summary read as it reads without
   * a status, and the status apart; English where the summary stays English.
   */
  const hintOf = (summary: string, status: string) => {
    const translated = translateValue(dictionary, summary, templates);
    return translated === null ? `${summary} (${status})` : joinSummaryStatus(translated, bbLabel(status));
  };

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("translates the status after the summary, one kind or both", () => {
    start(
      summaryRow("ran", ["Ran", "2 commands"], "1 error") +
        summaryRow("explored", ["Explored", "2 files, 1 search"], "2 errors, 1 interrupted") +
        summaryRow("edited", ["Edited", "3 files"], "4 interrupted") +
        summaryRow("whole", ["Explored 3 files"], "5 errors"),
    );
    for (const [id, status] of [
      ["ran", "1 error"],
      ["explored", "2 errors, 1 interrupted"],
      ["edited", "4 interrupted"],
      ["whole", "5 errors"],
    ] as const) {
      expect(byId(`${id}-status`).textContent, id).toBe(bbLabel(status));
    }
    // German "Fehler" and Spanish "error" read the same in one count; the
    // other counts and the combined status differ from bb's in every language.
    expect(byId("explored-status").textContent).not.toBe("2 errors, 1 interrupted");
    expect(byId("edited-status").textContent).not.toBe("4 interrupted");
  });

  it("leaves the summary's pieces as they read without a status", () => {
    start(
      summaryRow("ran", ["Ran", "2 commands"], "1 error") +
        summaryRow("explored", ["Explored", "2 files, 1 search"], "2 errors, 1 interrupted") +
        `<div data-timeline-row-id="plain-ran"><div class="flex min-w-0 items-center gap-2">` +
        `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="Ran 2 commands">` +
        `<span id="plain-ran-0" class="${PLAIN}">Ran</span> <span id="plain-ran-1" class="${EMPHASIZED}">2 commands</span></span></div></div>` +
        `<div data-timeline-row-id="plain-explored"><div class="flex min-w-0 items-center gap-2">` +
        `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="Explored 2 files, 1 search">` +
        `<span id="plain-explored-0" class="${PLAIN}">Explored</span> <span id="plain-explored-1" class="${EMPHASIZED}">2 files, 1 search</span></span></div></div>`,
    );
    for (const id of ["ran", "explored"]) {
      for (const index of [0, 1]) {
        expect(byId(`${id}-${index}`).textContent, `${id}-${index}`).toBe(byId(`plain-${id}-${index}`).textContent);
      }
    }
    // The exploration header is one translated sentence (#122).
    expect(byId("explored-1").textContent).not.toBe("2 files, 1 search");
  });

  it("translates the hint's summary and status apart, or keeps the hint English", () => {
    start(
      summaryRow("ran", ["Ran", "2 commands"], "1 error") +
        summaryRow("explored", ["Explored", "2 files, 1 search"], "2 errors, 1 interrupted") +
        summaryRow("whole", ["Explored 3 files"], "5 errors") +
        // A summary of several concepts, one node or two pieces (#263).
        summaryRow("several", ["Explored 3 files, 1 search, edited 2 files"], "1 error") +
        summaryRow("edited", ["Edited", "3 files"], "4 interrupted") +
        summaryRow("ran-several", ["Ran", "2 commands, explored 1 file"], "1 error") +
        // A summary with a concept no entry knows keeps its hint English
        // whole: "Ran {name}" reads no summary, the rest as a name.
        summaryRow("unknown", ["Ran", "2 commands, explored 1 widget"], "1 error"),
    );
    const title = (id: string) => byId(`${id}-title`).getAttribute("title");
    expect(title("ran")).toBe(hintOf("Ran 2 commands", "1 error"));
    expect(title("explored")).toBe(hintOf("Explored 2 files, 1 search", "2 errors, 1 interrupted"));
    expect(title("whole")).toBe(hintOf("Explored 3 files", "5 errors"));
    expect(title("several")).toBe(hintOf("Explored 3 files, 1 search, edited 2 files", "1 error"));
    expect(title("edited")).toBe(hintOf("Edited 3 files", "4 interrupted"));
    expect(title("ran-several")).toBe(hintOf("Ran 2 commands, explored 1 file", "1 error"));
    expect(title("unknown")).toBe("Ran 2 commands, explored 1 widget (1 error)");
    // Every language translates these summaries ("1 error" is Spanish too).
    for (const id of ["ran", "explored", "whole", "several", "edited", "ran-several"]) {
      expect(title(id), id).not.toMatch(/Ran|Explored|[Ee]dited|errors|interrupted/);
    }
  });

  it("reads no status in a hint whose row shows none", () => {
    // A provider's label without a title shows the agent's description as
    // the one piece (`Bf`), with no status of bb's after it.
    const onePiece = (id: string, text: string, extra = "") =>
      `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
      `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(text)}">` +
      `<span id="${id}-0" class="${EMPHASIZED}">${escape(text)}</span>${extra}</span></div></div>`;
    start(
      onePiece("agent", "Ran 2 commands (1 error)") +
        // A status that reads otherwise than the hint's is no match either.
        onePiece(
          "other",
          "Ran 2 commands (1 error)",
          ` <span class="${STATUS_OUTER}"><span class="${STATUS}">2 errors</span></span>`,
        ),
    );
    const title = (id: string) => byId(`${id}-title`).getAttribute("title");
    const whole = translateValue(dictionary, "Ran 2 commands (1 error)", templates) ?? "Ran 2 commands (1 error)";
    expect(title("agent")).toBe(whole);
    expect(title("other")).toBe(whole);
    expect(title("agent")).not.toBe(hintOf("Ran 2 commands", "1 error"));
  });

  it("gives the hint its English back when the plugin stops", () => {
    start(summaryRow("ran", ["Ran", "2 commands"], "1 error"));
    expect(byId("ran-title").getAttribute("title")).not.toBe("Ran 2 commands (1 error)");
    translator!.stop();
    translator = null;
    expect(byId("ran-title").getAttribute("title")).toBe("Ran 2 commands (1 error)");
    expect(byId("ran-status").textContent).toBe("1 error");
  });

  it("keeps the user's own entry for the whole hint", () => {
    start(summaryRow("ran", ["Ran", "2 commands"], "1 error"), {
      dictionary: { ...dictionary, "Ran 2 commands (1 error)": "Mine" },
      userEntries: { "Ran 2 commands (1 error)": "Mine" },
    });
    expect(byId("ran-title").getAttribute("title")).toBe("Mine");
  });
});

describe("a trailing mark after a translation (summary-status.ts `trailingMark`, review of #467)", () => {
  it.each([
    ["Datei gelesen", "!", "Datei gelesen!"],
    ["已读取文件", "!", "已读取文件！"],
    ["設定", ":", "設定："],
    ["ファイル", "...", "ファイル…"],
    ["설정", ":", "설정:"],
    ["Git", ".", "Git."],
  ])("writes %j then %j as translate.ts does: %j", (base, mark, written) => {
    expect(`${base}${trailingMark(base, mark)}`).toBe(written);
    // translate.ts `resolveValue`, its own copy of the rule.
    expect(resolveValue({ "Read file": base }, `Read file${mark}`).output).toBe(written);
  });
});
