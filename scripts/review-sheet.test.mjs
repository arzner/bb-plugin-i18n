import { describe, expect, it } from "vitest";

import { TITLES } from "../src/dictionaries/index.ts";
import { REGISTRY } from "../src/engine.ts";

import {
  collectRows,
  compareKeys,
  describeWhere,
  escapeCell,
  pluralExamples,
  renderForms,
  renderReviewSheet,
  renderSheetIndex,
  statusOf,
} from "./review-sheet.mjs";

const file = (name, entries) => ({ file: name, entries });

describe("collectRows", () => {
  it("lets a later file win, so core.json overrides the batches", () => {
    const rows = collectRows(
      [
        file("src/a.json", [{ en: "Open", text: "Öffnen" }]),
        file("src/b.json", [{ en: "Open", text: "Aufmachen" }]),
        file("core.json", [{ en: "Open", text: "Öffnen!" }]),
      ],
      new Set(),
    );
    expect(rows).toEqual([{ en: "Open", text: "Öffnen!", file: "core.json", status: "translated" }]);
  });

  it("keeps an earlier translation over a later empty one, as the dictionary does", () => {
    const rows = collectRows(
      [
        file("src/a.json", [{ en: "Open", text: "Öffnen" }]),
        file("core.json", [{ en: "Open", text: "" }]),
      ],
      new Set(),
    );
    expect(rows).toEqual([{ en: "Open", text: "Öffnen", file: "src/a.json", status: "translated" }]);
  });

  it("marks keys without a usable translation with the reason", () => {
    const rows = collectRows(
      [
        file("src/a.json", [
          { en: "Dispatch", text: "" },
          { en: "GitHub", text: "GitHub" },
          { en: "its Settings page", text: "его страницу настроек" },
          { en: "", text: "ignored" },
        ]),
      ],
      new Set(["its Settings page"]),
    );
    expect(rows.map(({ en, status }) => [en, status])).toEqual([
      ["Dispatch", "empty"],
      ["GitHub", "same"],
      ["its Settings page", "excluded"],
    ]);
    expect(rows[2].text).toBe("его страницу настроек");
  });

  it("names the last file that mentions an untranslated key", () => {
    const rows = collectRows(
      [file("src/a.json", [{ en: "Dispatch", text: "" }]), file("core.json", [{ en: "Dispatch", text: "Dispatch" }])],
      new Set(),
    );
    expect(rows).toEqual([{ en: "Dispatch", text: "Dispatch", file: "core.json", status: "same" }]);
  });
});

describe("statusOf", () => {
  it("checks excluded first: a fragment is never translated, whatever its value", () => {
    expect(statusOf("A", "", new Set(["A"]))).toBe("excluded");
    expect(statusOf("A", "A", new Set(["A"]))).toBe("excluded");
    expect(statusOf("A", "Б", new Set(["A"]))).toBe("excluded");
    expect(statusOf("A", "")).toBe("empty");
    expect(statusOf("A", "A")).toBe("same");
    expect(statusOf("A", "Б")).toBe("translated");
  });
});

describe("compareKeys", () => {
  it("sorts case-insensitively and deterministically", () => {
    expect(["b", "B", "a", "First", "first cut", "Finishing"].sort(compareKeys)).toEqual([
      "a",
      "B",
      "b",
      "Finishing",
      "First",
      "first cut",
    ]);
  });
});

describe("escapeCell", () => {
  it("escapes what Markdown or a table would interpret", () => {
    expect(escapeCell("a | b")).toBe("a \\| b");
    expect(escapeCell("*bold* _x_ `code` [link](u) <b> ~s~ &amp; \\")).toBe(
      "\\*bold\\* \\_x\\_ \\`code\\` \\[link\\](u) \\<b\\> \\~s\\~ \\&amp; \\\\",
    );
    expect(escapeCell("one\ntwo")).toBe("one<br>two");
  });

  it("turns what GitHub rewrites despite escapes (math, emoji) into code", () => {
    expect(escapeCell("costs $x$")).toBe("`costs $x$`");
    expect(escapeCell("Careful :warning: | `x`")).toBe("`` Careful :warning: \\| `x` ``");
    expect(escapeCell("`$`")).toBe("`` `$` ``");
    expect(escapeCell("Time: 10:30")).toBe("Time: 10:30");
  });

  it("leaves plain text and other scripts alone", () => {
    expect(escapeCell("Сначала заверши ввод. 删除 {n} 个对话？")).toBe(
      "Сначала заверши ввод. 删除 {n} 个对话？",
    );
  });
});

describe("describeWhere", () => {
  it("is empty for a string outside the snapshot", () => {
    expect(describeWhere(undefined)).toBe("");
  });

  it("merges the bundles of a plugin and names the kind of text", () => {
    expect(
      describeWhere({
        where: ["plugin:github/app", "plugin:github/host", "SettingsView"],
        as: ["children", "title", "children"],
      }),
    ).toBe("plugin github, SettingsView (text, title)");
  });

  it("shortens long lists", () => {
    expect(describeWhere({ where: ["a", "b", "c", "d", "e"], as: [] })).toBe("a, b, c +2");
  });
});

describe("pluralExamples", () => {
  for (const lang of ["ru", "de", "zh-CN", "ar", "fr"]) {
    it(`lists the categories of ${lang} in CLDR order with numbers that select them`, () => {
      const rules = new Intl.PluralRules(lang);
      const examples = pluralExamples(lang);
      expect(examples.map(({ category }) => category).sort()).toEqual(
        [...rules.resolvedOptions().pluralCategories].sort(),
      );
      const order = ["zero", "one", "two", "few", "many", "other"];
      const indexes = examples.map(({ category }) => order.indexOf(category));
      expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
      for (const { category, examples: numbers } of examples) {
        expect(numbers.length).toBeGreaterThan(0);
        for (const number of numbers) expect(rules.select(Number(number))).toBe(category);
      }
    });
  }
});

describe("renderForms", () => {
  it("leads every plural form with its numbers; the last form covers the rest", () => {
    const [one, few, rest] = renderForms("ru", "{n} проект|{n} проекта|{n} проектов").split("<br>");
    expect(one).toBe("**1, 21, 31:** `{n}` проект");
    expect(few).toBe("**2, 3, 4:** `{n}` проекта");
    expect(rest).toMatch(/^\*\*0, 5, 6, [\d.]+:\*\* `\{n\}` проектов$/);
  });

  it("renders a template whose translation equals the English text, which still ships", () => {
    const sheet = renderReviewSheet({
      lang: "fr",
      rows: [],
      templates: [{ en: "{n} plugin|{n} plugins", text: "{n} plugin|{n} plugins" }],
      contexts: new Map(),
      bbVersion: "1.0.0",
      hasGlossary: false,
    });
    expect(sheet[0].content).toMatch(/\| \*\*0, 1:\*\* `\{n\}` plugin<br>/);
  });

  it("shows a single form as it is", () => {
    expect(renderForms("zh-CN", "{n} 个项目")).toBe("`{n}` 个项目");
    expect(renderForms("de", "Auf {name}")).toBe("Auf `{name}`");
  });

  it("does not crash on more forms than categories", () => {
    expect(renderForms("de", "a|b|c").split("<br>")).toEqual(["**1:** a", "**0, 2, 3:** b", "c"]);
  });
});

describe("renderReviewSheet", () => {
  const rows = [
    { en: "b", text: "бэ", file: "src/x.json", status: "translated" },
    { en: "A | pipe", text: "А \\| труба", file: "core.json", status: "translated" },
    { en: "c", text: "", file: "src/x.json", status: "empty" },
    { en: "D", text: "D", file: "src/x.json", status: "same" },
    { en: "e", text: "е", file: "src/x.json", status: "excluded" },
  ];
  const sheet = renderReviewSheet({
    lang: "xx",
    rows,
    templates: [
      { en: "{n} file|{n} files", text: "{n} f1|{n} f2" },
      { en: "On {name}", text: "" },
    ],
    contexts: new Map([["b", { where: ["SettingsView"], as: ["label"] }]]),
    bbVersion: "9.9.9",
    hasGlossary: false,
    pageSize: 2,
  });
  const byPath = new Map(sheet.map(({ path, content }) => [path, content]));
  const pages = sheet.slice(1).map(({ content }) => content).join("\n");

  it("splits the strings into pages of the given size, sorted, plus an index", () => {
    expect([...byPath.keys()]).toEqual([
      "README.md",
      "strings-01.md",
      "strings-02.md",
      "strings-03.md",
    ]);
    const firstColumn = (content) =>
      content
        .split("\n")
        .filter((line) => line.startsWith("| ") && !line.startsWith("| English"))
        .map((line) => line.slice(2, line.indexOf(" | ")));
    expect(sheet.slice(1).flatMap(({ content }) => firstColumn(content))).toEqual([
      "A \\| pipe",
      "b",
      "c",
      "D",
      "e",
    ]);
  });

  it("links the pages to each other and from the index", () => {
    const readme = byPath.get("README.md");
    expect(readme).toContain("| [1](strings-01.md) | A \\| pipe | b |");
    expect(readme).toContain("| [3](strings-03.md) | e | e |");
    expect(byPath.get("strings-01.md")).toContain("[Index](README.md) · [Page 2 →](strings-02.md)");
    expect(byPath.get("strings-02.md")).toContain(
      "[Index](README.md) · [← Page 1](strings-01.md) · [Page 3 →](strings-03.md)",
    );
    expect(byPath.get("strings-03.md")).not.toContain("Page 4");
  });

  it("shows translation, status, context and file per row", () => {
    expect(pages).toContain("| b | бэ | SettingsView (label) | `src/x.json` |");
    expect(pages).toContain("| c | *kept in English on purpose* |  | `src/x.json` |");
    expect(pages).toContain("| D | *same as English* |  | `src/x.json` |");
    expect(pages).toContain("| e | е<br>*not used: sentence fragment* |  | `src/x.json` |");
    expect(pages).toContain("| A \\| pipe | А \\\\\\| труба |  | `core.json` |");
  });

  it("counts every status and renders the templates", () => {
    const readme = byPath.get("README.md");
    expect(readme).toContain("| translated | 2 |");
    expect(readme).toContain("| kept in English on purpose | 1 |");
    expect(readme).toContain("| same as English | 1 |");
    expect(readme).toContain("| not used: sentence fragment | 1 |");
    expect(readme).toContain("| no translation of its own, but shown through a related entry or a template | 0 |");
    expect(readme).toContain("| templates | 2 |");
    expect(readme).toContain("| On `{name}` | *kept in English on purpose* |");
    expect(readme).toContain("Lines of the translation are its plural forms");
    expect(readme).toContain("bb 9.9.9");
    expect(readme).not.toContain("GLOSSARY.md");
  });

  it("lists the name hints with their place, and only where there are any", () => {
    const [{ content: readme }] = renderReviewSheet({
      lang: "xx",
      rows: [],
      templates: [],
      nameHints: [
        { en: "Open {name}", text: "Öffne {name}", place: "thread" },
        { en: "{name} actions", text: "Aktionen für {name}", place: "machine" },
      ],
      contexts: new Map(),
      bbVersion: "9.9.9",
      hasGlossary: false,
    });
    expect(readme).toContain("## Hints with the name their place shows");
    expect(readme).toContain("| hints with the name their place shows | 2 |");
    expect(readme).toMatch(/\| Open `\{name\}` \| the link over a thread's row in the sidebar \| Öffne `\{name\}` \|/);
    expect(readme).toMatch(/\| `\{name\}` actions \| a machine's row in Settings → Machines, and its settings page \| Aktionen für `\{name\}` \|/);
    expect(byPath.get("README.md")).not.toContain("Hints with the name");
  });

  it("shows what bb displays for a key without its own translation", () => {
    const asked = [];
    const files = renderReviewSheet({
      lang: "de",
      rows: [
        { en: "Checkout", text: "Auschecken", file: "core.json", status: "translated" },
        { en: "Checkout:", text: "Checkout:", file: "core.json", status: "same" },
        { en: "Dispatch", text: "", file: "core.json", status: "empty" },
      ],
      templates: [],
      contexts: new Map(),
      bbVersion: "1.0.0",
      hasGlossary: false,
      translate: (en) => {
        asked.push(en);
        return en === "Checkout:" ? "Auschecken:" : null;
      },
    });
    expect(asked.sort()).toEqual(["Checkout:", "Dispatch"]);
    const text = files.map(({ content }) => content).join("\n");
    expect(text).toContain(
      "| Checkout: | Auschecken:<br>*same as English*; *shown through a related entry or a template* |",
    );
    expect(text).toContain("| Dispatch | *kept in English on purpose* |");
    expect(text).toContain("| no translation of its own, but shown through a related entry or a template | 1 |");
  });

  it("links the glossary when the language has one", () => {
    const [readme] = renderReviewSheet({
      lang: "xx",
      rows: [],
      templates: [],
      contexts: new Map(),
      bbVersion: "1.0.0",
      hasGlossary: true,
    });
    expect(readme.content).toContain("[GLOSSARY.md](../../dict/xx/GLOSSARY.md)");
  });

  it("says when a language has no plural forms", () => {
    const [readme] = renderReviewSheet({
      lang: "zh-CN",
      rows: [],
      templates: [],
      contexts: new Map(),
      bbVersion: "1.0.0",
      hasGlossary: false,
    });
    expect(readme.content).toContain("zh-CN has no plural forms");
  });

  it("is only an index for a language without strings", () => {
    const files = renderReviewSheet({
      lang: "xx",
      rows: [],
      templates: [],
      contexts: new Map(),
      bbVersion: "1.0.0",
      hasGlossary: false,
    });
    expect(files.map(({ path }) => path)).toEqual(["README.md"]);
  });
});

describe("renderReviewSheet with context entries", () => {
  const rows = [
    { en: "Default", text: "Стандарт", file: "src/x.json", status: "translated" },
    { en: "New", text: "Новое", file: "src/x.json", status: "translated" },
    { en: "Open", text: "Открыть", file: "src/x.json", status: "translated" },
  ];
  const context = [
    { en: "New", text: "Новые", condition: "ancestorAriaLabel", value: "New messages", note: "the unread divider" },
    { en: "Clean", text: "Без конфликтов", condition: "siblingText", value: "Mergeability" },
    { en: "Code", text: "Code", condition: "settingsSection", value: "Editor" },
  ];
  const render = (extra = {}) =>
    renderReviewSheet({
      lang: "xx",
      rows,
      templates: [],
      contexts: new Map([["Clean", { where: ["thread-detail"], as: ["text"] }]]),
      bbVersion: "1.0.0",
      hasGlossary: false,
      context,
      ...extra,
    });

  it("puts each entry right after the key's own row, marked with its condition", () => {
    const pages = render()
      .slice(1)
      .map(({ content }) => content)
      .join("\n");
    const lines = pages.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| English"));
    expect(lines).toEqual([
      "| Clean | Без конфликтов<br>*only next to \"Mergeability\"* | thread-detail (text) | `context.json` |",
      "| Code | *kept in English in the settings section \"Editor\"* |  | `context.json` |",
      "| Default | Стандарт |  | `src/x.json` |",
      "| New | Новое |  | `src/x.json` |",
      '| New | Новые<br>*only inside an element with aria-label "New messages"* | the unread divider | `context.json` |',
      "| Open | Открыть |  | `src/x.json` |",
    ]);
  });

  it("does not move the page breaks: an entry stays on the page of its key", () => {
    const paths = (files) => files.map(({ path }) => path);
    expect(paths(render({ pageSize: 2 }))).toEqual(paths(render({ pageSize: 2, context: [] })));
    const [, first, second] = render({ pageSize: 2 }).map(({ content }) => content);
    expect(first).toContain("| Clean | Без конфликтов<br>");
    expect(first).toContain("| New | Новое |");
    expect(first).toContain("| New | Новые<br>");
    expect(second).toContain("| Open | Открыть |");
  });

  it("counts and lists the entries in the index", () => {
    const readme = render()[0].content;
    expect(readme).toContain("| context-dependent translations | 3 |");
    expect(readme).toContain("## Context-dependent translations");
    expect(readme).toContain(
      '| New | inside an element with aria-label "New messages" | Новые | the unread divider |',
    );
    expect(readme).toContain('| Code | in the settings section "Editor" | *kept in English on purpose* |  |');
    expect(readme).toContain("(#context-dependent-translations)");
  });

  it("leaves the sheet of a language without context entries as it was", () => {
    const without = render({ context: [] });
    expect(without.map(({ content }) => content).join("\n")).not.toMatch(/context\.json|Context-dependent/);
    expect(render({ context: undefined }).map(({ content }) => content)).toEqual(
      without.map(({ content }) => content),
    );
  });
});

describe.each(REGISTRY)("renderReviewSheet with the window titles of %s", (lang) => {
  const render = (titles) =>
    renderReviewSheet({
      lang,
      rows: [{ en: "Open", text: "x", file: "src/x.json", status: "translated" }],
      templates: [],
      contexts: new Map(),
      bbVersion: "1.0.0",
      hasGlossary: false,
      titles,
    });

  it("shows a query condition next to the path", () => {
    const readme = render([
      { en: "Browse · Plugins", text: "x", path: "/plugins", query: { shelf: null, view: "browse" } },
    ])[0].content;
    expect(readme).toContain("| Browse · Plugins | `/plugins !shelf view=browse` | x |");
  });

  it("lists every entry with its screen, and counts them", () => {
    const titles = TITLES[lang];
    const readme = render(titles)[0].content;
    if (titles.length === 0) {
      expect(readme).not.toContain("## Window titles");
      return;
    }
    expect(readme).toContain(`| window titles | ${titles.length} |`);
    expect(readme).toContain(`## Window titles`);
    expect(readme).toContain(`(\`dict/${lang}/titles.json\`)`);
    const section = readme.slice(readme.indexOf("## Window titles"));
    const lines = section.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| English"));
    expect(lines).toHaveLength(titles.length);
    titles.forEach((entry, index) => {
      const query = Object.entries(entry.query ?? {}).map(([name, value]) => (value === null ? ` !${name}` : ` ${name}=${value}`));
      expect(lines[index]).toContain(`| \`${entry.path}${query.join("")}\` |`);
      expect(lines[index]).toContain(escapeCell(entry.text.split("{name}").at(-1).trim()));
    });
  });

  it("leaves the sheet of a language without window titles as it was", () => {
    const without = render([]);
    expect(without[0].content).not.toMatch(/titles\.json|Window titles|window titles/);
    expect(render(undefined).map(({ content }) => content)).toEqual(without.map(({ content }) => content));
  });
});

describe("renderSheetIndex", () => {
  it("links every language", () => {
    const index = renderSheetIndex([
      { lang: "de", rows: 4, translated: 3 },
      { lang: "zh-CN", rows: 5, translated: 5 },
    ]);
    expect(index).toContain("| [de](de/README.md) | 4 | 3 |");
    expect(index).toContain("| [zh-CN](zh-CN/README.md) | 5 | 5 |");
  });
});
