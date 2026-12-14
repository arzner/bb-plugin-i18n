// @vitest-environment jsdom
/**
 * bb 0.52's remaining count notes of the Diff tab and the Monaco editor
 * (#230), in every language of the registry:
 *
 * - A file whose diff loads on demand (the Git plugin's `Js`, more than 500
 *   and at most 20,000 changed lines): `${count.toLocaleString()} changed
 *   lines.` as one text node, bb's "Load diff" after it. The template
 *   "{n} changed lines." reads the count also where the browser groups it
 *   with a no-break space (ru), a narrow no-break space (fr) or an
 *   apostrophe (de-CH); Arabic-Indic digits (ar-EG) leave it English.
 * - A diff bb cut off (the Git plugin's status note): "Showing the first ",
 *   the number of files, " changed files. Additional changes are omitted."
 *   as three text nodes, the count a fixed slot of a row entry.
 * - The same diff's summary in the toolbar: its `title` "Showing the first
 *   <n> changed file(s); shown slice: <i> insertion(s), <d> deletion(s)",
 *   the plural s by English rules, the counts as bb's raw numbers.
 * - The Monaco editor's file list of a project with more than 10,000
 *   entries (`be`): "Showing the first ", `toLocaleString()`, " entries;
 *   this project is larger." as three text nodes, a row entry like the Git
 *   note.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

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
 * space (ru), a narrow no-break space (fr), no separator below 10,000 (es),
 * an apostrophe (de-CH: U+0027 or U+2019, by the ICU version), Arabic-Indic
 * digits (ar-EG).
 */
const BROWSERS = ["en-US", "de-DE", "ru-RU", "fr-FR", "es-ES", "de-CH", "ar-EG"] as const;

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** A file's body when its diff loads on demand (`Js`): the note, then bb's button. */
const onDemand = (id: string, count: string) =>
  `<div class="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-3 text-xs text-muted-foreground"><span id="${id}">${count} changed lines.</span>` +
  `<button type="button" id="${id}-load" class="h-auto p-0 text-xs underline underline-offset-4 hover:underline">Load diff</button></div>`;

/** Text nodes as React writes the children of one element. */
function nodes(tag: string, id: string, className: string, texts: readonly string[], attributes: Record<string, string> = {}): HTMLElement {
  const element = document.createElement(tag);
  element.id = id;
  element.className = className;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...texts.map((text) => document.createTextNode(text)));
  return element;
}

/** The Git plugin's note over a diff it cut off: three text nodes, the count bb's raw number. */
const truncated = (id: string, count: string) =>
  nodes(
    "div",
    id,
    "mx-4 mb-2 rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs text-muted-foreground",
    ["Showing the first ", count, " changed files. Additional changes are omitted."],
    { role: "status" },
  );

/** The Monaco editor's note under a file list it cut off (`be`): three text nodes, the count with `toLocaleString`. */
const monacoNote = (id: string, count: string) =>
  nodes("p", id, "px-3 py-2 text-sm text-muted-foreground", ["Showing the first ", count, " entries; this project is larger."]);

/** The Diff toolbar's summary of a cut-off diff: its `title`, the text `<n>+ files · shown +i −d`. */
function summaryTitle(files: number, insertions: number, deletions: number): string {
  const s = (count: number) => (count === 1 ? "" : "s");
  return `Showing the first ${files} changed file${s(files)}; shown slice: ${insertions} insertion${s(insertions)}, ${deletions} deletion${s(deletions)}`;
}
const summary = (id: string, title: string) =>
  `<span id="${id}" class="min-w-0 max-w-full shrink-0 truncate pl-2.5 text-muted-foreground" data-testid="git-diff-toolbar-summary" title="${title}">300+ files · shown <span>+12</span></span>`;

// ---------------------------------------------------------------------------
// What each language shows
// ---------------------------------------------------------------------------

interface Shown {
  readonly lines: (count: string) => string;
  readonly truncated: (count: string) => string;
  readonly monaco: (count: string) => string;
  readonly title: (files: string, insertions: string, deletions: string) => string;
}

const SHOWN: Record<DictionaryLocale, Shown> = {
  ru: {
    lines: (n) => `Изменённых строк: ${n}.`,
    truncated: (n) => `Показаны первые изменённые файлы: ${n} — остальные изменения опущены.`,
    monaco: (n) => `Показаны первые элементы: ${n} — в проекте их больше.`,
    title: (n, i, d) => `Показаны первые изменённые файлы: ${n}; в показанной части добавлено строк: ${i}, удалено: ${d}`,
  },
  de: {
    lines: (n) => `${n} geänderte Zeilen.`,
    truncated: (n) => `Die ersten geänderten Dateien werden angezeigt: ${n} – weitere Änderungen werden ausgelassen.`,
    monaco: (n) => `Die ersten Einträge werden angezeigt: ${n} – das Projekt ist größer.`,
    title: (n, i, d) => `Die ersten geänderten Dateien werden angezeigt: ${n}; im angezeigten Teil eingefügt: ${i}, gelöscht: ${d}`,
  },
  "zh-CN": {
    lines: (n) => `${n} 行已更改。`,
    truncated: (n) => `仅显示前 ${n} 个已更改的文件，其余更改已省略。`,
    monaco: (n) => `仅显示前 ${n} 个条目；此项目还有更多内容。`,
    title: (n, i, d) => `仅显示前 ${n} 个已更改的文件；显示部分：${i} 处插入，${d} 处删除`,
  },
  ja: {
    lines: (n) => `${n} 行の変更があります。`,
    truncated: (n) => `最初の ${n} 件の変更されたファイルを表示しています。残りの変更は省略されています。`,
    monaco: (n) => `最初の ${n} 件の項目を表示しています。このプロジェクトにはさらに項目があります。`,
    title: (n, i, d) => `最初の ${n} 件の変更されたファイルを表示しています。表示部分: ${i} 行追加、${d} 行削除`,
  },
  uk: {
    lines: (n) => `Змінених рядків: ${n}.`,
    truncated: (n) => `Показано перші змінені файли: ${n} — решту змін пропущено.`,
    monaco: (n) => `Показано перші елементи: ${n} — у проєкті їх більше.`,
    title: (n, i, d) => `Показано перші змінені файли: ${n}; у показаній частині додано рядків: ${i}, видалено: ${d}`,
  },
  es: {
    lines: (n) => `${n} líneas cambiadas.`,
    truncated: (n) => `Mostrando los primeros archivos cambiados: ${n} — se omiten los demás cambios.`,
    monaco: (n) => `Mostrando las primeras entradas: ${n} — el proyecto es más grande.`,
    title: (n, i, d) => `Mostrando los primeros archivos cambiados: ${n}; en la parte mostrada, inserciones: ${i}, eliminaciones: ${d}`,
  },
  "pt-BR": {
    lines: (n) => `${n} linhas alteradas.`,
    truncated: (n) => `Mostrando os primeiros arquivos alterados: ${n} — as demais alterações foram omitidas.`,
    monaco: (n) => `Mostrando as primeiras entradas: ${n} — o projeto é maior.`,
    title: (n, i, d) => `Mostrando os primeiros arquivos alterados: ${n}; na parte exibida, inserções: ${i}, exclusões: ${d}`,
  },
  ko: {
    lines: (n) => `${n}줄이 변경되었습니다.`,
    truncated: (n) => `처음 ${n} 개의 변경된 파일만 표시합니다. 나머지 변경 사항은 생략되었습니다.`,
    monaco: (n) => `처음 ${n} 개 항목만 표시합니다. 이 프로젝트에는 항목이 더 있습니다.`,
    title: (n, i, d) => `처음 ${n}개의 변경된 파일만 표시합니다. 표시된 부분: 추가 ${i}줄, 삭제 ${d}줄`,
  },
  "zh-TW": {
    lines: (n) => `${n} 行已變更。`,
    truncated: (n) => `僅顯示前 ${n} 個已變更的檔案，其餘變更已省略。`,
    monaco: (n) => `僅顯示前 ${n} 個項目；此專案還有更多內容。`,
    title: (n, i, d) => `僅顯示前 ${n} 個已變更的檔案；顯示部分：${i} 處插入，${d} 處刪除`,
  },
};

it("has a table for every language of the registry", () => {
  expect(Object.keys(SHOWN).sort()).toEqual([...REGISTRY].sort());
});

describe.each(REGISTRY)("bb's count notes of the Diff tab and the Monaco editor in %s (#230)", (locale) => {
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

  function stop(): void {
    translator!.stop();
    translator = null;
  }

  describe("a file whose diff loads on demand", () => {
    // bb loads a diff of more than 500 and at most 20,000 changed lines on
    // demand: every count it writes has four or five digits but 501–999.
    const counts = BROWSERS.flatMap((tag) => [501, 9500, 20000].map((count) => [tag, local(count, tag)] as const));

    it.each(counts)("reads the count as the browser wrote it (%s %s), with bb's button translated", (tag, count) => {
      start(onDemand("lines", count));
      const note = byId("lines");
      if (tag === "ar-EG") {
        // `{n}` reads the digits 0–9 only (Known limitations).
        expect(note.textContent).toBe(`${count} changed lines.`);
      } else {
        expect(note.textContent).toBe(shown.lines(count));
      }
      expect(byId("lines-load").textContent).toBe(dictionary["Load diff"]);
      stop();
      expect(note.textContent).toBe(`${count} changed lines.`);
      expect(byId("lines-load").textContent).toBe("Load diff");
    });

    it("keeps the browser's separator in the count, not the key's space", () => {
      for (const tag of ["ru-RU", "fr-FR", "de-CH"]) {
        const count = local(9500, tag);
        expect(count, tag).toMatch(/^9[\u00a0\u202f'\u2019]500$/);
        start(onDemand("lines", count));
        expect(byId("lines").textContent).toBe(shown.lines(count));
        stop();
      }
    });

    it("keeps a note English where an ASCII space or a mixed separator stands between digits", () => {
      for (const count of ["9 500", "1\u00a0234'567", "9\u00a0\u00a0500", "9\u00a050"]) {
        start(onDemand("lines", count));
        expect(byId("lines").textContent, JSON.stringify(count)).toBe(`${count} changed lines.`);
        stop();
      }
    });

    it("follows a new count bb writes into the note", async () => {
      start(onDemand("lines", local(9500, "ru-RU")));
      const text = byId("lines").firstChild as Text;
      // React writes the new text into the same node.
      text.data = `${local(12000, "ru-RU")} changed lines.`;
      await settle();
      expect(byId("lines").textContent).toBe(shown.lines(local(12000, "ru-RU")));
    });
  });

  describe("a diff bb cut off", () => {
    // bb writes the number of files raw; the row keeps any count, also one
    // a later bb might format.
    const counts = ["300", "1", "0", "1,000", ...BROWSERS.map((tag) => local(1000, tag))];

    it.each(counts)("reads the note over the files as one sentence around the count (%s)", (count) => {
      start(truncated("note", count));
      const note = byId("note");
      expect(note.childNodes).toHaveLength(3);
      expect(note.textContent).toBe(shown.truncated(count));
      expect(note.childNodes[1]!.textContent).toBe(count);
      stop();
      expect([...note.childNodes].map((node) => node.textContent)).toEqual([
        "Showing the first ",
        count,
        " changed files. Additional changes are omitted.",
      ]);
    });

    it("keeps the sentence when bb writes a new count into it", async () => {
      start(truncated("note", "300"));
      (byId("note").childNodes[1] as Text).data = "412";
      await settle();
      expect(byId("note").textContent).toBe(shown.truncated("412"));
    });

    // Every combination of one and more for the three counts (bb's eight
    // spellings), and zero and large counts.
    const titles: [number, number, number][] = [
      ...[1, 2].flatMap((files) => [1, 2].flatMap((insertions) => [1, 2].map((deletions) => [files, insertions, deletions] as [number, number, number]))),
      [300, 12345, 678],
      [1, 0, 2],
      [0, 0, 0],
    ];

    it.each(titles)("translates the toolbar summary's title with every plural s bb writes (%i files, %i, %i)", (files, insertions, deletions) => {
      const english = summaryTitle(files, insertions, deletions);
      start(summary("summary", english));
      expect(byId("summary").getAttribute("title")).toBe(shown.title(`${files}`, `${insertions}`, `${deletions}`));
      stop();
      expect(byId("summary").getAttribute("title")).toBe(english);
    });

    it("keeps a title with words in a count's place English", () => {
      const english = "Showing the first few changed files; shown slice: some insertions, 3 deletions";
      start(summary("summary", english));
      expect(byId("summary").getAttribute("title")).toBe(english);
    });
  });

  describe("the Monaco editor's file list of a large project", () => {
    // The editor lists at most 10,000 entries (its server's `limit`).
    const counts = [...BROWSERS.map((tag) => local(10000, tag)), "10000", "1"];

    it.each(counts)("reads the note as one sentence around the count (%s)", (count) => {
      start(monacoNote("monaco", count));
      const note = byId("monaco");
      expect(note.childNodes).toHaveLength(3);
      expect(note.textContent).toBe(shown.monaco(count));
      expect(note.childNodes[1]!.textContent).toBe(count);
      stop();
      expect([...note.childNodes].map((node) => node.textContent)).toEqual([
        "Showing the first ",
        count,
        " entries; this project is larger.",
      ]);
    });
  });

  it("gives each note that starts with \"Showing the first\" its own row", () => {
    const box = document.createElement("div");
    const long = nodes("span", "long", "", ["Showing the first ", "5,000", " of", " ", "6,000", " lines."]);
    box.append(truncated("git", "300"), monacoNote("monaco", "10,000"), long);
    start(box);
    expect(byId("git").textContent).toBe(shown.truncated("300"));
    expect(byId("monaco").textContent).toBe(shown.monaco("10,000"));
    expect(byId("long").textContent).not.toContain("Showing");
    expect(byId("long").textContent).toContain("5,000");
  });

  it("collects none of the notes as missing", () => {
    const box = document.createElement("div");
    box.innerHTML = onDemand("lines", "9,500") + onDemand("lines-ru", local(9500, "ru-RU")) + summary("summary", summaryTitle(300, 12, 3));
    box.append(truncated("git", "300"), monacoNote("monaco", "10,000"));
    const instance = start(box, { collectMissing: true });
    const missing = instance.missingStrings().map(({ text }) => text);
    for (const piece of ["changed lines", "Showing the first", "changed files", "entries", "shown slice"]) {
      expect(missing.filter((text) => text.includes(piece)), piece).toEqual([]);
    }
  });
});
