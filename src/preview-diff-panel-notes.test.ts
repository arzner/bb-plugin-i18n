// @vitest-environment jsdom
/**
 * bb 0.52's own notes on the file preview and the Diff tab, and the hints of
 * the right panel's tabs, in every language of the registry:
 *
 * - The file preview of a CSV file (FilePreview `Me`, `Ne`, `Te`; #218): the
 *   header bb writes for a column the file leaves unnamed ("Column 3", its
 *   `title` empty), the note under the table ("Showing the first 500 rows
 *   and 100 columns.", one text node) and the table's `aria-label` "<name>
 *   CSV preview", the file's name kept as written, a name hint of the place
 *   `csv`. The counts are bb's caps (500 rows, 100 columns) written with
 *   `toLocaleString`, which `{n}` reads in the digits 0–9.
 * - The text preview of a long file (BbSourceCode `be`; #218): "Showing the
 *   first <n> of <total> lines." as six text nodes of one span, the counts
 *   in the browser's number format, so a row entry with fixed slots.
 * - The Diff tab's notice of a file with more than 20,000 changed lines (the
 *   Git plugin's `$l`; #222): "Too large to display (<n> changed lines)." as
 *   three text nodes, the count a fixed slot, with bb's "Open file" after it.
 * - The right panel's tabs (thread-detail `R$`; #224): `Show ${title
 *   .toLowerCase()} panel`, bb's two tabs as exact keys, a plugin's tab by
 *   the template "Show {name} panel" with the plugin's title as bb wrote it.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { CSV_CELL_SELECTOR, PATH_MARK } from "./translate.js";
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

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

/** A count as a browser of `tag` writes it (`toLocaleString`). */
const local = (count: number, tag: string) => count.toLocaleString(tag);

/**
 * Browser locales whose number formats differ: a comma, a dot, a no-break
 * space (ru, uk), a narrow no-break space (fr), no separator below 10,000
 * (es), an apostrophe (de-CH), Arabic-Indic digits (ar-EG: "٥٠٠").
 */
const BROWSERS = ["en-US", "de-DE", "ru-RU", "fr-FR", "es-ES", "de-CH", "ar-EG"] as const;

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** A column's header (`Ne`): its label, or bb's "Column <n>" with an empty `title` when the file names none. */
const csvHeader = (id: string, label: string, index: number) =>
  `<th id="${id}" scope="col" class="sticky top-0 z-20 w-72 max-w-72 border-b border-r border-border bg-surface-recessed-solid px-2 py-1 text-left font-medium text-foreground" title="${escape(label)}">` +
  `<span id="${id}-text" class="block max-w-full truncate">${escape(label || `Column ${index + 1}`)}</span></th>`;

/** A row of the table: bb's row number, then a cell per column. */
const csvRow = (id: string, index: number, cells: readonly string[]) =>
  `<tr id="${id}" data-index="${index}"><th scope="row" class="sticky left-0 z-10 w-12 min-w-12 border-b border-r border-border bg-surface-recessed-solid px-2 py-1 text-right font-medium text-muted-foreground">${index + 2}</th>` +
  cells
    .map(
      (cell, column) =>
        `<td id="${id}-${column}" class="w-72 max-w-72 overflow-hidden border-b border-r border-border px-2 py-1 align-top text-foreground" title="${escape(cell)}">` +
        `<span id="${id}-${column}-text" class="block max-w-full truncate">${escape(cell)}</span></td>`,
    )
    .join("") +
  `</tr>`;

/** The preview (`Me`): the table with its `aria-label`, bb's note under it (`Te`). */
const csvPreview = (name: string, header: readonly string[], rows: readonly (readonly string[])[], note?: string) =>
  `<div class="flex min-h-0 flex-auto flex-col bg-surface-raised px-4 py-4"><div class="persistent-scrollbar min-h-0 overflow-auto overscroll-contain rounded-md border border-border bg-background">` +
  `<table id="csv" class="min-w-full table-fixed border-separate border-spacing-0 font-mono text-xs leading-5" aria-label="${escape(name)} CSV preview">` +
  `<colgroup><col class="w-12">${header.map(() => `<col class="w-72">`).join("")}</colgroup>` +
  `<thead><tr><th scope="col" class="sticky left-0 top-0 z-30 w-12 min-w-12 px-2 py-1 text-right font-medium">#</th>` +
  header.map((label, index) => csvHeader(`h${index}`, label, index)).join("") +
  `</tr></thead><tbody>` +
  rows.map((cells, index) => csvRow(`r${index}`, index, cells)).join("") +
  `</tbody></table></div>` +
  (note === undefined ? "" : `<p id="csv-note" class="mt-2 shrink-0 text-xs leading-5 text-muted-foreground">${escape(note)}</p>`) +
  `</div>`;

/** bb's CSV note (`Te`): the parts joined with " and ", each count with `toLocaleString`. */
const csvNote = (rows: string | null, columns: string | null) =>
  `Showing the first ${[rows === null ? null : `${rows} rows`, columns === null ? null : `${columns} columns`]
    .filter((part) => part !== null)
    .join(" and ")}.`;

/**
 * The text preview's note of a long file (BbSourceCode `be`): six text nodes
 * in one span, then bb's "Load full file". Built node by node: React writes
 * each child as a text node of its own.
 */
function longNote(id: string, shown: string, total: string): HTMLElement {
  const box = document.createElement("div");
  box.className = "flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-xs text-muted-foreground";
  const span = document.createElement("span");
  span.id = id;
  span.append(...["Showing the first ", shown, " of", " ", total, " lines."].map((text) => document.createTextNode(text)));
  const button = document.createElement("button");
  button.type = "button";
  button.id = `${id}-load`;
  button.className = "h-auto p-0 text-xs underline underline-offset-4 hover:underline";
  button.textContent = "Load full file";
  box.append(span, button);
  return box;
}

/**
 * The Diff tab's notice of a file too large to display (`$l` of the Git
 * plugin's shared chunk): three text nodes in a span, then bb's path
 * component as a link, "Open file" between two left-to-right marks.
 */
function tooLarge(id: string, count: string, path = "src/big.ts"): HTMLElement {
  const box = document.createElement("div");
  box.className = "flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-3 text-xs text-muted-foreground";
  const span = document.createElement("span");
  span.id = id;
  span.append(...["Too large to display (", count, " changed lines)."].map((text) => document.createTextNode(text)));
  box.append(span);
  box.insertAdjacentHTML(
    "beforeend",
    `<button type="button" id="${id}-open" class="min-w-0 text-left text-xs leading-5 inline-flex items-center gap-1 underline-offset-2 hover:underline text-xs underline underline-offset-4" title="${escape(path)}">` +
      `<span id="${id}-open-label" dir="rtl" class="block w-min max-w-full truncate">${PATH_MARK}Open file${PATH_MARK}</span></button>`,
  );
  return box;
}

/**
 * A fixed tab of the right panel (`Jn` → the tab pill `b`, icon only): the
 * `aria-label` bb builds from the slot's tooltip or title, the title itself
 * for screen readers in a `sr-only` span.
 */
const panelTab = (id: string, hint: string, label: string, icon: string, pressed = false) =>
  `<div data-tab-pill="" class="group/tab-pill relative inline-flex h-7 shrink-0 items-center rounded-md"><button type="button" id="${id}" aria-label="${escape(hint)}" aria-pressed="${pressed}" class="flex h-full min-w-0 items-center rounded-md px-1.5">` +
  `<span class="inline-flex size-4 shrink-0 items-center justify-center"><svg data-icon="${icon}" data-icon-root="" aria-hidden="true"></svg></span>` +
  `<span id="${id}-label" class="sr-only">${escape(label)}</span></button></div>`;

/** bb's `R$`: the hint of a panel's tab from its tooltip, or its title. */
const panelHint = (title: string) => `Show ${title.toLowerCase()} panel`;

// ---------------------------------------------------------------------------
// What each language shows
// ---------------------------------------------------------------------------

interface Shown {
  readonly column: (n: string) => string;
  readonly rows: (n: string) => string;
  readonly columns: (n: string) => string;
  readonly both: (n: string, n2: string) => string;
  readonly csv: (name: string) => string;
  readonly long: (shown: string, total: string) => string;
  readonly large: (count: string) => string;
  readonly panel: (name: string) => string;
}

const SHOWN: Record<DictionaryLocale, Shown> = {
  ru: {
    column: (n) => `Столбец ${n}`,
    rows: (n) => `Показаны первые строки (${n}).`,
    columns: (n) => `Показаны первые столбцы (${n}).`,
    both: (n, n2) => `Показаны первые строки (${n}) и столбцы (${n2}).`,
    csv: (name) => `Предпросмотр CSV-файла «${name}»`,
    long: (shown, total) => `Показаны первые строки: ${shown} из ${total} в файле.`,
    large: (count) => `Дифф слишком большой для показа (${count} — число изменённых строк).`,
    panel: (name) => `Показать панель «${name}»`,
  },
  de: {
    column: (n) => `Spalte ${n}`,
    rows: (n) => `Die ersten ${n} Zeilen werden angezeigt.`,
    columns: (n) => `Die ersten ${n} Spalten werden angezeigt.`,
    both: (n, n2) => `Die ersten ${n} Zeilen und ${n2} Spalten werden angezeigt.`,
    csv: (name) => `CSV-Vorschau von „${name}“`,
    long: (shown, total) => `Die ersten Zeilen werden angezeigt: ${shown} von ${total} insgesamt.`,
    large: (count) => `Diff zu groß für die Anzeige (${count} geänderte Zeilen).`,
    panel: (name) => `Bereich „${name}“ anzeigen`,
  },
  "zh-CN": {
    column: (n) => `列 ${n}`,
    rows: (n) => `仅显示前 ${n} 行。`,
    columns: (n) => `仅显示前 ${n} 列。`,
    both: (n, n2) => `仅显示前 ${n} 行和前 ${n2} 列。`,
    csv: (name) => `“${name}”的 CSV 预览`,
    long: (shown, total) => `仅显示前 ${shown} 行，共 ${total} 行。`,
    large: (count) => `差异过大，无法显示（${count} 行已更改）。`,
    panel: (name) => `显示“${name}”面板`,
  },
  ja: {
    column: (n) => `列${n}`,
    rows: (n) => `最初の${n}行を表示しています。`,
    columns: (n) => `最初の${n}列を表示しています。`,
    both: (n, n2) => `最初の${n}行と${n2}列を表示しています。`,
    csv: (name) => `「${name}」の CSV プレビュー`,
    long: (shown, total) => `最初の ${shown} 行を表示しています（全 ${total} 行中）。`,
    large: (count) => `差分が大きすぎて表示できません（${count} 行の変更）。`,
    panel: (name) => `「${name}」パネルを表示`,
  },
  uk: {
    column: (n) => `Стовпець ${n}`,
    rows: (n) => `Показано перші рядки (${n}).`,
    columns: (n) => `Показано перші стовпці (${n}).`,
    both: (n, n2) => `Показано перші рядки (${n}) і стовпці (${n2}).`,
    csv: (name) => `Перегляд CSV-файлу «${name}»`,
    long: (shown, total) => `Показано перші рядки: ${shown} з ${total} у файлі.`,
    large: (count) => `Диф завеликий для показу (${count} — кількість змінених рядків).`,
    panel: (name) => `Показати панель «${name}»`,
  },
  es: {
    column: (n) => `Columna ${n}`,
    rows: (n) => `Mostrando las primeras ${n} filas.`,
    columns: (n) => `Mostrando las primeras ${n} columnas.`,
    both: (n, n2) => `Mostrando las primeras ${n} filas y ${n2} columnas.`,
    csv: (name) => `Vista previa CSV de «${name}»`,
    long: (shown, total) => `Mostrando las primeras líneas: ${shown} de ${total} en total.`,
    large: (count) => `Diff demasiado grande para mostrarlo (${count} líneas cambiadas).`,
    panel: (name) => `Mostrar panel «${name}»`,
  },
  "pt-BR": {
    column: (n) => `Coluna ${n}`,
    rows: (n) => `Mostrando as primeiras ${n} linhas.`,
    columns: (n) => `Mostrando as primeiras ${n} colunas.`,
    both: (n, n2) => `Mostrando as primeiras ${n} linhas e ${n2} colunas.`,
    csv: (name) => `Prévia CSV de “${name}”`,
    long: (shown, total) => `Mostrando as primeiras linhas: ${shown} de ${total} no total.`,
    large: (count) => `Diff grande demais para exibir (${count} linhas alteradas).`,
    panel: (name) => `Mostrar painel “${name}”`,
  },
  ko: {
    column: (n) => `열 ${n}`,
    rows: (n) => `행 ${n}개까지만 표시합니다.`,
    columns: (n) => `열 ${n}개까지만 표시합니다.`,
    both: (n, n2) => `행 ${n}개, 열 ${n2}개까지만 표시합니다.`,
    csv: (name) => `“${name}” CSV 미리 보기`,
    long: (shown, total) => `처음 ${shown} 줄만 표시합니다(전체 ${total} 줄).`,
    large: (count) => `diff가 너무 커서 표시할 수 없습니다(${count} 줄 변경됨).`,
    panel: (name) => `‘${name}’ 패널 표시`,
  },
  "zh-TW": {
    column: (n) => `欄 ${n}`,
    rows: (n) => `僅顯示前 ${n} 列。`,
    columns: (n) => `僅顯示前 ${n} 欄。`,
    both: (n, n2) => `僅顯示前 ${n} 列和前 ${n2} 欄。`,
    csv: (name) => `「${name}」的 CSV 預覽`,
    long: (shown, total) => `僅顯示前 ${shown} 行，共 ${total} 行。`,
    large: (count) => `差異過大，無法顯示（${count} 行已變更）。`,
    panel: (name) => `顯示「${name}」面板`,
  },
};

it("has a table for every language of the registry", () => {
  expect(Object.keys(SHOWN).sort()).toEqual([...REGISTRY].sort());
});

describe.each(REGISTRY)("bb's preview and diff notes and panel hints in %s (#218, #222, #224)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const shown = SHOWN[locale];

  function start(markup: string | Node, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    if (typeof markup === "string") document.body.innerHTML = markup;
    else document.body.replaceChildren(markup);
    translator = new Translator({
      dictionary,
      templates: patternsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      nameHints: nameHintsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  /** The dictionary's translation of one of bb's labels, which must differ from the English. */
  const label = (english: string) => {
    const translation = dictionary[english];
    expect(translation, english).toBeTruthy();
    expect(translation, english).not.toBe(english);
    return translation!;
  };

  describe("a CSV file's preview (#218)", () => {
    it("translates the header bb writes for an unnamed column, and keeps the headers and cells the file has", () => {
      start(
        csvPreview(
          "tasks.csv",
          ["Status", "", "Column 3", "Settings", ""],
          [["Done", "Column 2", "Default", "Settings", "Column 5"]],
        ),
      );
      expect(byId("h1-text").textContent).toBe(shown.column("2"));
      expect(byId("h4-text").textContent).toBe(shown.column("5"));
      expect(byId("h1").getAttribute("title")).toBe("");
      // The file names its third column "Column 3": a name, kept as written.
      expect(byId("h2-text").textContent).toBe("Column 3");
      expect(byId("h2").getAttribute("title")).toBe("Column 3");
      expect(byId("h3-text").textContent).toBe("Settings");
      ["Done", "Column 2", "Default", "Settings", "Column 5"].forEach((cell, column) => {
        expect(byId(`r0-${column}-text`).textContent, cell).toBe(cell);
        expect(byId(`r0-${column}`).getAttribute("title"), cell).toBe(cell);
        expect(byId(`r0-${column}-text`).matches(CSV_CELL_SELECTOR), cell).toBe(true);
      });
      expect(byId("h1-text").matches(CSV_CELL_SELECTOR)).toBe(false);
    });

    it("translates bb's header up to its cap of 100 columns", () => {
      start(csvPreview("wide.csv", Array.from({ length: 100 }, () => ""), []));
      expect(byId("h0-text").textContent).toBe(shown.column("1"));
      expect(byId("h99-text").textContent).toBe(shown.column("100"));
    });

    it("translates the table's label and keeps the file's name as written, also a name that reads like a key", () => {
      // A name that starts like another template ("Open workspace in {name}",
      // "Project: {name}") is the file's name too: no other entry reads the
      // table's hint.
      const names = ["tasks.csv", "Settings", "Column 3", "Done", "Show diff panel", "my data (2026).csv", "Open workspace in Rome.csv", "Project: Sales", "x CSV preview.csv"];
      for (const name of names) {
        start(csvPreview(name, ["Status"], [["Done"]]));
        expect(byId("csv").getAttribute("aria-label"), name).toBe(shown.csv(name));
        // The cells stay as written with the label translated: their anchor is no hint.
        expect(byId("r0-0-text").textContent, name).toBe("Done");
        translator!.stop();
        translator = null;
        expect(byId("csv").getAttribute("aria-label"), name).toBe(`${name} CSV preview`);
      }
    });

    it("keeps a hint elsewhere that ends like the table's to the other entries", () => {
      // Only the table's hint is the place's: a project named "Sales CSV
      // preview" reads with "Project: {name}" as without the entry, and a
      // hint of the same shape on another element stays as it was.
      const templates = patternsFor(locale);
      // A table that is not bb's CSV preview (a plugin's, in no scrolling
      // frame of FilePreview's) is no place either.
      start(
        `<button id="project" aria-label="Project: Sales CSV preview"></button>` +
          `<table id="table" aria-label="Project: Sales CSV preview"><tbody><tr><td>1</td></tr></tbody></table>` +
          `<div class="persistent-scrollbar"><table id="framed" class="min-w-full" aria-label="Project: Sales CSV preview"></table></div>` +
          `<div id="other" aria-label="notes.csv CSV preview"></div>`,
      );
      const expected = templates.translate("Project: Sales CSV preview") ?? "Project: Sales CSV preview";
      expect(expected).not.toBe(shown.csv("Project: Sales"));
      expect(expected).toContain("Sales CSV preview");
      for (const id of ["project", "table", "framed"]) {
        expect(byId(id).getAttribute("aria-label"), id).toBe(expected);
      }
      expect(byId("other").getAttribute("aria-label")).toBe("notes.csv CSV preview");
    });

    it("translates the three notes with bb's caps, written as every browser with the digits 0–9 writes them", () => {
      for (const tag of BROWSERS.filter((browser) => browser !== "ar-EG")) {
        const rows = local(500, tag);
        const columns = local(100, tag);
        expect([rows, columns], tag).toEqual(["500", "100"]);
        for (const [note, expected] of [
          [csvNote(rows, null), shown.rows(rows)],
          [csvNote(null, columns), shown.columns(columns)],
          [csvNote(rows, columns), shown.both(rows, columns)],
        ] as const) {
          start(csvPreview("big.csv", ["a", "b"], [["1", "2"]], note));
          expect(byId("csv-note").textContent, `${tag}: ${note}`).toBe(expected);
          translator!.stop();
          translator = null;
          expect(byId("csv-note").textContent, `${tag}: ${note}`).toBe(note);
        }
      }
    });

    it("keeps a count as written where `{n}` reads it, and leaves a note English where it does not", () => {
      // bb 0.52's caps never reach 1,000; a later bb might. `{n}` reads the
      // digits 0–9 with a comma or a dot, never a space between digits nor
      // other digits (Known limitations, #230).
      const cases: [string, number, number, boolean][] = [
        ["en-US", 1000, 2500, true],
        ["de-DE", 1000, 2500, true],
        ["ru-RU", 1000, 2500, false],
        ["fr-FR", 1000, 2500, false],
        ["ar-EG", 500, 100, false],
      ];
      for (const [tag, rowCount, columnCount, read] of cases) {
        const rows = local(rowCount, tag);
        const columns = local(columnCount, tag);
        const note = csvNote(rows, columns);
        start(csvPreview("big.csv", ["a"], [["1"]], note));
        expect(byId("csv-note").textContent, tag).toBe(read ? shown.both(rows, columns) : note);
        translator!.stop();
        translator = null;
      }
    });

    it("reads only a count in the notes' templates, never words", () => {
      for (const note of ["Showing the first 10 non-empty rows.", "Showing the first few columns."]) {
        start(`<p id="note">${note}</p>`);
        expect(byId("note").textContent, note).toBe(note);
        translator!.stop();
        translator = null;
      }
    });
  });

  describe("the note under a long text file (#218)", () => {
    const formats: [string, string, string][] = [
      ...BROWSERS.map((tag) => [tag, local(5000, tag), local(123456, tag)] as [string, string, string]),
      // bb's budget of 512 KB cut the file before its 5,000th line, or a
      // file of one line longer than 512 KB: "1 of 1".
      ["few lines", "1", "3"],
      ["one long line", "1", "1"],
    ];

    it.each(formats)("reads as one sentence around the counts (%s), keeps its six nodes and translates the button", (_tag, count, total) => {
      start(longNote("long", count, total));
      const span = byId("long");
      expect(span.childNodes).toHaveLength(6);
      expect(span.textContent).toBe(shown.long(count, total));
      expect(span.childNodes[1]!.textContent).toBe(count);
      expect(span.childNodes[4]!.textContent).toBe(total);
      expect(byId("long-load").textContent).toBe(label("Load full file"));
      translator!.stop();
      translator = null;
      expect([...span.childNodes].map((node) => node.textContent)).toEqual([
        "Showing the first ",
        count,
        " of",
        " ",
        total,
        " lines.",
      ]);
    });

    it("keeps the sentence when bb writes new counts into it", async () => {
      start(longNote("long", "5,000", "6,000"));
      const span = byId("long");
      (span.childNodes[4] as Text).data = "7,500";
      await settle();
      expect(span.textContent).toBe(shown.long("5,000", "7,500"));
    });

    it("leaves bb's other notes that start the same way to their pieces", () => {
      // The Git plugin's and the Monaco editor's notes share "Showing the
      // first" and a count, not the rest: no row of theirs, so their
      // excluded pieces stay English.
      const git = document.createElement("div");
      git.id = "git";
      git.append(...["Showing the first ", "300", " changed files. Additional changes are omitted."].map((t) => document.createTextNode(t)));
      const monaco = document.createElement("div");
      monaco.id = "monaco";
      monaco.append(...["Showing the first ", "1,000", " entries; this project is larger."].map((t) => document.createTextNode(t)));
      const box = document.createElement("div");
      box.append(git, monaco);
      start(box);
      expect(byId("git").textContent).toBe("Showing the first 300 changed files. Additional changes are omitted.");
      expect(byId("monaco").textContent).toBe("Showing the first 1,000 entries; this project is larger.");
    });
  });

  describe("the Diff tab's notice of a file too large to display (#222)", () => {
    const counts: [string, string][] = BROWSERS.flatMap((tag) => [
      [tag, local(20001, tag)],
      [tag, local(123456, tag)],
    ]);

    it.each(counts)("reads as one sentence around the count (%s %s), with bb's link translated after it", (_tag, count) => {
      start(tooLarge("large", count));
      const span = byId("large");
      expect(span.childNodes).toHaveLength(3);
      expect(span.textContent).toBe(shown.large(count));
      expect(span.childNodes[1]!.textContent).toBe(count);
      expect(byId("large-open-label").textContent).toBe(`${PATH_MARK}${label("Open file")}${PATH_MARK}`);
      expect(byId("large-open").getAttribute("title")).toBe("src/big.ts");
      translator!.stop();
      translator = null;
      expect([...span.childNodes].map((node) => node.textContent)).toEqual(["Too large to display (", count, " changed lines)."]);
      expect(byId("large-open-label").textContent).toBe(`${PATH_MARK}Open file${PATH_MARK}`);
    });

    it("keeps a file named \"Open file\" in its link while the notice is translated", () => {
      start(tooLarge("large", "20,001", "docs/Open file"));
      expect(byId("large").textContent).toBe(shown.large("20,001"));
      expect(byId("large-open-label").textContent).toBe(`${PATH_MARK}Open file${PATH_MARK}`);
    });

    it("keeps the sentence when bb writes a new count into it", async () => {
      start(tooLarge("large", "20,001"));
      const span = byId("large");
      (span.childNodes[1] as Text).data = "21,000";
      await settle();
      expect(span.textContent).toBe(shown.large("21,000"));
    });
  });

  describe("the right panel's tabs (#224)", () => {
    it("translates the hints of bb's two tabs with their own entries", () => {
      start(
        panelTab("diff", panelHint("Diff"), "Diff", "FileDiff", true) +
          panelTab("info", panelHint("Thread info"), "Info", "Info") +
          `<button id="right" aria-label="Show right panel"></button>`,
      );
      expect(panelHint("Thread info")).toBe("Show thread info panel");
      expect(byId("diff").getAttribute("aria-label")).toBe(label("Show diff panel"));
      expect(byId("info").getAttribute("aria-label")).toBe(label("Show thread info panel"));
      expect(byId("right").getAttribute("aria-label")).toBe(label("Show right panel"));
      // German, Spanish and Brazilian Portuguese keep "Diff" and "Info" as written.
      expect(byId("diff-label").textContent).toBe(dictionary.Diff ?? "Diff");
      expect(byId("info-label").textContent).toBe(dictionary.Info ?? "Info");
    });

    it("translates a plugin's tab around its title as bb wrote it, also a title that reads like a key", () => {
      const titles = ["My Tasks", "Settings", "Diff viewer", "Open file", "Notes · beta"];
      start(titles.map((title, index) => panelTab(`p${index}`, panelHint(title), title, "Puzzle")).join(""));
      titles.forEach((title, index) => {
        expect(byId(`p${index}`).getAttribute("aria-label"), title).toBe(shown.panel(title.toLowerCase()));
      });
    });

    it("puts bb's English back when translation is turned off, and collects none of them as missing", () => {
      const instance = start(
        panelTab("diff", panelHint("Diff"), "Diff", "FileDiff") + panelTab("plugin", panelHint("My Tasks"), "My Tasks", "Puzzle"),
        { collectMissing: true },
      );
      const missing = instance.missingStrings().map(({ text }) => text);
      expect(missing.filter((text) => / panel$/.test(text))).toEqual([]);
      translator!.stop();
      translator = null;
      expect(byId("diff").getAttribute("aria-label")).toBe("Show diff panel");
      expect(byId("plugin").getAttribute("aria-label")).toBe("Show my tasks panel");
    });
  });

  it("collects none of the notes as missing", () => {
    const box = document.createElement("div");
    box.innerHTML = csvPreview("tasks.csv", [""], [["1"]], csvNote("500", "100"));
    box.append(longNote("long", "5,000", "6,000"), tooLarge("large", "20,001"));
    const instance = start(box, { collectMissing: true });
    const missing = instance.missingStrings().map(({ text }) => text);
    for (const piece of ["Column", "Showing the first", "CSV preview", "lines.", "Too large", "changed lines"]) {
      expect(missing.filter((text) => text.includes(piece)), piece).toEqual([]);
    }
  });
});
