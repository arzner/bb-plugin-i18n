// @vitest-environment jsdom
/**
 * The Git plugin's Diff toolbar summary of a cut-off or a filtered diff
 * (#236) and the Monaco editor's file list that a filter leaves empty
 * (#237), in every language of the registry, with bb 0.52.0's markup:
 *
 * - The summary (`span[data-testid="git-diff-toolbar-summary"]`, the Git
 *   plugin's shared chunk) of a diff bb cut off: `${files}+ file${s}` and,
 *   with insertions or deletions, " · shown " as text nodes of their own,
 *   then bb's element with "+<i>" and "-<d>" (`Ze`), which stays as
 *   written. The count is bb's raw number; the "s" by English rules. A row
 *   entry translates the two texts as one unit, the template "{n}+ file|{n}+
 *   files" the count alone.
 * - The summary of a diff filtered in the file search: `${files} of
 *   ${total}${cut ? "+" : ""} files`, then " · " and `Ze`, and its `title`
 *   `${files} of ${total}${+} changed files match the filter`: templates
 *   with and without bb's "+".
 * - The Monaco editor's file list: `No files match “${filter}”` as one text
 *   node of a paragraph (`be`), the filter as the user typed it.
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

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** An element with children as React writes them: each string a text node of its own. */
function element(tag: string, attributes: Record<string, string>, children: readonly (string | Node)[]): HTMLElement {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.map((child) => (typeof child === "string" ? document.createTextNode(child) : child)));
  return node;
}

/** bb's insertions and deletions (`Ze`, the Git plugin's `mn`): "+", the count, " ", "-", the count, each count grouped as `Intl.NumberFormat("en-US")` writes it. */
const stats = (insertions: string, deletions: string) =>
  element("span", { class: "whitespace-nowrap" }, [
    element("span", { class: "text-diff-added" }, ["+", insertions]),
    " ",
    element("span", { class: "text-diff-removed" }, ["-", deletions]),
  ]);

/** A count as bb's `Ze` writes it. */
const grouped = (count: number) => new Intl.NumberFormat("en-US").format(count);

const SUMMARY_CLASS = "min-w-0 max-w-full shrink-0 truncate pl-2.5 text-muted-foreground tabular-nums";

/** The toolbar summary of a diff bb cut off: "<n>+ file(s)", with stats " · shown " and `Ze`. */
function cutOff(id: string, files: number, insertions?: number, deletions?: number): HTMLElement {
  const s = (count: number) => (count === 1 ? "" : "s");
  const title = `Showing the first ${files} changed file${s(files)}; shown slice: ${insertions ?? 0} insertion${s(insertions ?? 0)}, ${deletions ?? 0} deletion${s(deletions ?? 0)}`;
  const children: (string | Node)[] = [`${files}+ file${s(files)}`];
  if (insertions !== undefined && deletions !== undefined) children.push(" · shown ", stats(grouped(insertions), grouped(deletions)));
  return element("span", { id, class: SUMMARY_CLASS, "data-testid": "git-diff-toolbar-summary", title }, children);
}

/** The toolbar summary of a filtered diff: "<n> of <total>[+] files", with stats " · " and `Ze`. */
function filtered(id: string, files: number, total: number, cut: boolean, withStats: boolean): HTMLElement {
  const plus = cut ? "+" : "";
  const children: (string | Node)[] = [`${files} of ${total}${plus} files`];
  if (withStats) children.push(" · ", stats("12", "3"));
  return element(
    "span",
    { id, class: SUMMARY_CLASS, "data-testid": "git-diff-toolbar-summary", title: `${files} of ${total}${plus} changed files match the filter` },
    children,
  );
}

/** The toolbar around the summary, as far as it matters here. */
function toolbar(summary: HTMLElement): HTMLElement {
  return element("div", { "data-bb-plugin": "git", class: "px-4 pb-3 pt-3" }, [
    element("div", { class: "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2", "data-testid": "git-diff-toolbar-layout" }, [
      element("div", { class: "flex min-w-0 flex-1 basis-auto flex-wrap items-center gap-x-3 gap-y-2", "data-testid": "git-diff-toolbar-details" }, [
        summary,
        element("div", { class: "ml-auto flex min-w-0 shrink-0 items-center justify-end gap-1", "data-testid": "git-diff-toolbar-actions" }, [
          element("button", { type: "button", id: "search", "aria-label": "Search filenames" }, []),
        ]),
      ]),
    ]),
  ]);
}

/** The Monaco editor's file list with bb's message (`be`, a paragraph) in place of the rows. */
function monacoEmpty(text: string): HTMLElement {
  const filter = element("input", { id: "filter", type: "text", placeholder: "Filter files…", "aria-label": "Filter files", spellcheck: "false" }, []);
  return element("div", { "data-bb-plugin-root": "", "data-bb-plugin": "monaco-editor", class: "h-full" }, [
    element("div", { class: "flex shrink-0 flex-col bg-surface-recessed" }, [
      element("div", { class: "flex h-9 shrink-0 items-center gap-1.5 bg-surface-raised px-4" }, [filter]),
      element("div", { class: "min-h-0 flex-1 overflow-y-auto pb-1" }, [element("p", { id: "empty", class: "px-3 py-2 text-sm text-muted-foreground" }, [text])]),
    ]),
  ]);
}

// ---------------------------------------------------------------------------
// What each language shows
// ---------------------------------------------------------------------------

interface Shown {
  /** "<n>+ files" alone, by the count. */
  readonly cutOff: (files: number) => string;
  /** The words after it where bb shows insertions or deletions (bb's spaces around them). */
  readonly shown: string;
  /** "<n> of <total>[+] files", by the total. */
  readonly filtered: (files: number, total: string, totalCount: number) => string;
  /** The filtered summary's title. */
  readonly title: (files: number, total: string) => string;
  /** The Monaco editor's empty list. */
  readonly noMatch: (filter: string) => string;
}

/** CLDR's plural form of `count` in `locale`, as the plugin picks it. */
const form = (locale: string, count: number, forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }) =>
  forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;

const SHOWN: Record<DictionaryLocale, Shown> = {
  ru: {
    cutOff: (n) => `${n}+ ${form("ru", n, { one: "файл", few: "файла", other: "файлов" })}`,
    shown: " · показано: ",
    filtered: (n, total, count) => `${n} из ${total} ${form("ru", count, { one: "файла", other: "файлов" })}`,
    title: (n, total) => `Изменённых файлов, подходящих под фильтр: ${n} из ${total}`,
    noMatch: (filter) => `Нет файлов, подходящих под «${filter}»`,
  },
  de: {
    cutOff: (n) => `${n}+ ${n === 1 ? "Datei" : "Dateien"}`,
    shown: " · angezeigt: ",
    filtered: (n, total, count) => `${n} von ${total} ${count === 1 ? "Datei" : "Dateien"}`,
    title: (n, total) => `Zum Filter passende geänderte Dateien: ${n} von ${total}`,
    noMatch: (filter) => `Keine Dateien passen zu „${filter}“`,
  },
  "zh-CN": {
    cutOff: (n) => `${n}+ 个文件`,
    shown: " · 显示部分 ",
    filtered: (n, total) => `${n} / ${total} 个文件`,
    title: (n, total) => `${total} 个已更改的文件中有 ${n} 个符合筛选条件`,
    noMatch: (filter) => `没有符合“${filter}”的文件`,
  },
  ja: {
    cutOff: (n) => `${n}+個のファイル`,
    shown: " · 表示部分 ",
    filtered: (n, total) => `${total}個中${n}個のファイル`,
    title: (n, total) => `変更されたファイル ${total} 件中 ${n} 件がフィルターに一致しています`,
    noMatch: (filter) => `「${filter}」に一致するファイルはありません`,
  },
  uk: {
    cutOff: (n) => `${n}+ ${form("uk", n, { one: "файл", few: "файли", other: "файлів" })}`,
    shown: " · показано: ",
    filtered: (n, total, count) => `${n} з ${total} ${form("uk", count, { one: "файлу", other: "файлів" })}`,
    title: (n, total) => `Змінених файлів, що відповідають фільтру: ${n} з ${total}`,
    noMatch: (filter) => `Немає файлів, що відповідають «${filter}»`,
  },
  es: {
    cutOff: (n) => `${n}+ ${n === 1 ? "archivo" : "archivos"}`,
    shown: " · mostrado: ",
    filtered: (n, total, count) => `${n} de ${total} ${count === 1 ? "archivo" : "archivos"}`,
    title: (n, total) => `Archivos cambiados que coinciden con el filtro: ${n} de ${total}`,
    noMatch: (filter) => `Ningún archivo coincide con «${filter}»`,
  },
  "pt-BR": {
    // Brazilian Portuguese's "one" holds 0 and 1.
    cutOff: (n) => `${n}+ ${n <= 1 ? "arquivo" : "arquivos"}`,
    shown: " · exibido: ",
    filtered: (n, total, count) => `${n} de ${total} ${count <= 1 ? "arquivo" : "arquivos"}`,
    title: (n, total) => `Arquivos alterados que correspondem ao filtro: ${n} de ${total}`,
    noMatch: (filter) => `Nenhum arquivo corresponde a “${filter}”`,
  },
  ko: {
    cutOff: (n) => `파일 ${n}+개`,
    shown: " · 표시된 부분 ",
    filtered: (n, total) => `파일 ${total}개 중 ${n}개`,
    title: (n, total) => `변경된 파일 ${total}개 중 ${n}개가 필터와 일치합니다`,
    noMatch: (filter) => `“${filter}”에 일치하는 파일 없음`,
  },
  "zh-TW": {
    cutOff: (n) => `${n}+ 個檔案`,
    shown: " · 顯示部分 ",
    filtered: (n, total) => `${n} / ${total} 個檔案`,
    title: (n, total) => `${total} 個已變更的檔案中有 ${n} 個符合篩選條件`,
    noMatch: (filter) => `沒有符合「${filter}」的檔案`,
  },
};

it("has a table for every language of the registry", () => {
  expect(Object.keys(SHOWN).sort()).toEqual([...REGISTRY].sort());
});

describe.each(REGISTRY)("the Diff toolbar's summary and the Monaco editor's empty list in %s (#236, #237)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const shown = SHOWN[locale];

  function start(markup: Node, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.replaceChildren(markup);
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

  /** The texts of an element's own text nodes, then of `Ze`'s. */
  const texts = (node: Node): string[] => [...node.childNodes].flatMap((child) => (child.nodeType === Node.TEXT_NODE ? [child.textContent!] : texts(child)));

  describe("a diff bb cut off", () => {
    // bb's budget of bytes may cut the list at any length.
    const counts = [1, 2, 3, 5, 11, 21, 22, 25, 101, 300, 1000];

    it.each(counts)("reads the count and bb's \"shown\" as one unit, bb's insertions and deletions as written (%i files)", (files) => {
      start(toolbar(cutOff("summary", files, 12345, 0)));
      const summary = byId("summary");
      expect(texts(summary)).toEqual([shown.cutOff(files), shown.shown, "+", "12,345", " ", "-", "0"]);
      expect(summary.textContent).toBe(`${shown.cutOff(files)}${shown.shown}+12,345 -0`);
      stop();
      expect(texts(summary)).toEqual([`${files}+ file${files === 1 ? "" : "s"}`, " · shown ", "+", "12,345", " ", "-", "0"]);
    });

    it.each(counts)("translates the count alone where bb shows no insertions or deletions (%i files)", (files) => {
      start(toolbar(cutOff("summary", files)));
      expect(byId("summary").textContent).toBe(shown.cutOff(files));
      stop();
      expect(byId("summary").textContent).toBe(`${files}+ file${files === 1 ? "" : "s"}`);
    });

    it("keeps translating when bb writes new counts into the summary", async () => {
      start(toolbar(cutOff("summary", 300, 12, 3)));
      const summary = byId("summary");
      (summary.firstChild as Text).data = "301+ files";
      ((summary.querySelector(".text-diff-added") as HTMLElement).lastChild as Text).data = "15";
      await settle();
      expect(summary.textContent).toBe(`${shown.cutOff(301)}${shown.shown}+15 -3`);
    });

    it("keeps bb's \"· shown\" English alone, without the count before it", () => {
      const lone = element("span", { id: "lone" }, [" · shown ", stats("1", "2")]);
      start(toolbar(lone));
      expect(byId("lone").textContent).toBe(" · shown +1 -2");
    });
  });

  describe("a diff filtered in the file search", () => {
    const cases: [number, number, boolean][] = [
      [0, 1, false],
      [1, 1, false],
      [1, 2, false],
      [12, 21, false],
      [3, 22, false],
      [12, 300, false],
      [12, 300, true],
      [1, 1, true],
      [2, 101, true],
    ];

    it.each(cases)("translates the summary and its title (%i of %i, cut off: %s)", (files, total, cut) => {
      for (const withStats of [true, false]) {
        start(toolbar(filtered("summary", files, total, cut, withStats)));
        const summary = byId("summary");
        const totalText = `${total}${cut ? "+" : ""}`;
        expect(texts(summary)).toEqual(withStats ? [shown.filtered(files, totalText, total), " · ", "+", "12", " ", "-", "3"] : [shown.filtered(files, totalText, total)]);
        expect(summary.getAttribute("title")).toBe(shown.title(files, totalText));
        stop();
        expect(summary.firstChild!.textContent).toBe(`${files} of ${totalText} files`);
        expect(summary.getAttribute("title")).toBe(`${files} of ${totalText} changed files match the filter`);
      }
    });

    it("follows bb from the cut-off summary to the filtered one, in the same nodes", async () => {
      start(toolbar(cutOff("summary", 300, 12, 3)));
      const summary = byId("summary");
      const [count, separator] = [...summary.childNodes] as [Text, Text];
      // Both branches are fragments of the same shape: React keeps the two
      // text nodes and the stats element and writes new texts into them.
      count.data = "12 of 300+ files";
      separator.data = " · ";
      ((summary.querySelector(".text-diff-added") as HTMLElement).lastChild as Text).data = "4";
      ((summary.querySelector(".text-diff-removed") as HTMLElement).lastChild as Text).data = "1";
      summary.setAttribute("title", "12 of 300+ changed files match the filter");
      await settle();
      expect(summary.firstChild).toBe(count);
      expect(texts(summary)).toEqual([shown.filtered(12, "300+", 300), " · ", "+", "4", " ", "-", "1"]);
      expect(summary.getAttribute("title")).toBe(shown.title(12, "300+"));
      // And back: the filter cleared.
      count.data = "300+ files";
      separator.data = " · shown ";
      summary.setAttribute("title", "Showing the first 300 changed files; shown slice: 4 insertions, 1 deletion");
      await settle();
      expect(texts(summary)).toEqual([shown.cutOff(300), shown.shown, "+", "4", " ", "-", "1"]);
    });

    it("follows bb from the cut-off summary to the filtered one, in new nodes", async () => {
      start(toolbar(cutOff("summary", 300, 12, 3)));
      const summary = byId("summary");
      summary.replaceChildren(document.createTextNode("12 of 300+ files"), document.createTextNode(" · "), stats("4", "1"));
      summary.setAttribute("title", "12 of 300+ changed files match the filter");
      await settle();
      expect(texts(summary)).toEqual([shown.filtered(12, "300+", 300), " · ", "+", "4", " ", "-", "1"]);
      expect(summary.getAttribute("title")).toBe(shown.title(12, "300+"));
    });

    it("keeps a summary with words in a count's place English", () => {
      start(toolbar(element("span", { id: "summary", "data-testid": "git-diff-toolbar-summary", title: "some of 300 changed files match the filter" }, ["some of 300 files"])));
      expect(byId("summary").textContent).toBe("some of 300 files");
      expect(byId("summary").getAttribute("title")).toBe("some of 300 changed files match the filter");
    });
  });

  describe("the Monaco editor's file list that a filter leaves empty", () => {
    // A label's English, a path, a glob, quotes, other scripts: the filter
    // is the user's text and passes through as typed.
    const filters = ["Settings", "Open", "src/*.ts", "edit me", "“quoted”", "«x»", "файл", "ファイル", "a".repeat(200)];

    it.each(filters)("keeps the filter as typed (%s)", (filter) => {
      start(monacoEmpty(`No files match “${filter}”`));
      expect(byId("empty").textContent).toBe(shown.noMatch(filter));
      stop();
      expect(byId("empty").textContent).toBe(`No files match “${filter}”`);
    });

    it("keeps the filter as typed against a user's entry for it", () => {
      start(monacoEmpty("No files match “Settings”"), { dictionary: { ...dictionary, Settings: "MY SETTINGS" } });
      expect(byId("empty").textContent).toBe(shown.noMatch("Settings"));
    });

    it("follows the filter as the user types it, and bb's \"No files\" without one", async () => {
      start(monacoEmpty("No files match “s”"));
      const text = byId("empty").firstChild as Text;
      text.data = "No files match “se”";
      await settle();
      expect(byId("empty").textContent).toBe(shown.noMatch("se"));
      text.data = "No files";
      await settle();
      expect(byId("empty").textContent).toBe(dictionary["No files"]);
    });

    it("keeps a filter with a space at its edge English, a name's slot reads none", () => {
      for (const filter of [" src", "src ", "  src  "]) {
        start(monacoEmpty(`No files match “${filter}”`));
        expect(byId("empty").textContent, JSON.stringify(filter)).toBe(`No files match “${filter}”`);
        stop();
      }
    });
  });

  it("collects none of these texts as missing", () => {
    const box = element("div", {}, [
      toolbar(cutOff("cut", 300, 12, 3)),
      toolbar(cutOff("cut-alone", 300)),
      toolbar(filtered("filtered", 12, 300, true, true)),
      monacoEmpty("No files match “src”"),
    ]);
    const instance = start(box, { collectMissing: true });
    const missing = instance.missingStrings().map(({ text }) => text);
    for (const piece of ["+ file", "shown", " of 300", "match"]) {
      expect(missing.filter((text) => text.includes(piece)), piece).toEqual([]);
    }
  });
});
