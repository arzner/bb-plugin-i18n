// @vitest-environment jsdom
/**
 * The GitHub plugin's counts and small words around a pull request and an
 * issue (#290), in every language of the registry, on bb 0.52's markup
 * (builtin-plugins/github/dist/app.js):
 *
 * - The heading over an issue's comments (`yl`) and a pull request's
 *   activity (`Ml`): an `h3` with "Activity · " and the count, two texts: a
 *   row.
 * - The heading over a pull request's files (`ms`): an `h3` with "Files
 *   changed · ", the count, then a span with the additions and deletions: a
 *   row of the first two texts; "+12", "−3" stay as bb wrote them.
 * - A pull request's header row (`ms`): a span with the additions' span,
 *   " ", the deletions' span, " ", "· ", the count, " file" and "s" (React
 *   writes no text for bb's "" after one file): two rows, one per English
 *   spelling, the second with the language's plural forms.
 * - "details ↗", the link after a check's name (`Nl`), and "⚡ agent", the
 *   badge of a thread linked to an issue or a pull request (`Yt`: list,
 *   pull request header, aside), with " 2" after it when several threads
 *   are linked: exact keys; the number is a text of its own. Japanese,
 *   Traditional Chinese and Korean keep bb's badge: their words are much
 *   wider, and bb lines every linked thread's badge up beside the list's
 *   title without wrapping or shrinking them.
 *
 * Titles, labels, check names and logins around them stay as written
 * (#257): a check named "details ↗" and a label "⚡ agent" keep their words.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;
const textOf = (id: string) => byId(id).textContent;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

/** Where React writes two texts side by side, the markup marks the cut; `cut` splits the text there. */
const CUT = "\uE000";

function cut(root: Node): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) texts.push(node as Text);
  for (const text of texts) {
    let rest = text;
    for (let at = rest.data.indexOf(CUT); at >= 0; at = rest.data.indexOf(CUT)) {
      const next = rest.splitText(at);
      next.deleteData(0, CUT.length);
      rest = next;
    }
  }
}

function start(locale: DictionaryLocale, markup: string, user?: Readonly<Record<string, string>>): void {
  document.body.innerHTML = `<main>${markup}</main>`;
  cut(document.body);
  translator = new Translator({
    dictionary: dictionaryFor(locale, user),
    templates: patternsFor(locale),
    context: contextFor(locale, user),
    rows: rowsFor(locale, user),
    userEntries: user ?? null,
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** The plugin's root as bb mounts it. */
const root = (inner: string) => `<div data-bb-plugin-root="" data-bb-plugin="github" class="h-full">${inner}</div>`;

/** A person's avatar (`ce`). */
const avatar = (login: string) =>
  `<img src="https://github.com/${login}.png?size=64" alt="${login}" title="${login}" loading="lazy" class="size-5 shrink-0 rounded-full bg-muted ">`;

/** bb's Badge (`ge`, cva `Xs`) as tailwind-merge joins the classes of a label (`Qt`). */
const LABEL_BADGE =
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary font-normal text-muted-foreground";
/** The agent's badge (`Yt`): bold, bb's words. */
const AGENT_BADGE =
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground cursor-pointer whitespace-nowrap hover:bg-accent";

/** A thread's badges (`Yt`): "⚡ agent", and " <n>" after it when several threads are linked. */
const agentBadges = (id: string, count: number) =>
  `<span class="flex shrink-0 items-center gap-1">` +
  Array.from(
    { length: count },
    (_, index) =>
      `<div id="${id}-${index}" title="Open BB thread thr_${index}" class="${AGENT_BADGE}">⚡ agent${count > 1 ? `${CUT} ${index + 1}` : ""}</div>`,
  ).join("") +
  `</span>`;

/** An item's labels (`Qt`). */
const labels = (layout: string, id: string, name: string) =>
  `<span class="items-center gap-1 ${layout}"><div id="${id}" class="${LABEL_BADGE}">${name}</div></span>`;

/** The "Activity · <n>" heading (`yl`, `Ml`) and one comment under it. */
const activity = (id: string, count: number) =>
  `<div class="flex flex-col gap-2"><h3 id="${id}" class="text-xs font-semibold text-muted-foreground">Activity · ${CUT}${count}</h3>` +
  `<div class="rounded-lg border border-border bg-card p-3"><p class="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">${avatar("bob")}` +
  `<span class="font-medium text-foreground">bob</span> ${CUT}· ${CUT}3h ago</p>` +
  `<div data-markdown-preview=""><p>Activity · ${CUT}3</p><p>⚡ agent</p><p>details ↗</p><p>Files changed · ${CUT}5</p></div></div></div>`;

/** The additions and deletions (`ms`), two spans of a sign and a count. */
const changes = (additions: number, deletions: number) =>
  `<span class="text-green-600 dark:text-green-400">+${CUT}${additions}</span> ` +
  `<span class="text-red-600 dark:text-red-400">−${CUT}${deletions}</span>`;

/** The "Files changed · <n>" heading over a pull request's files (`ms`), the changes after it. */
const filesHeading = (id: string, files: number) =>
  `<div class="flex flex-col gap-2"><h3 id="${id}" class="text-xs font-semibold text-muted-foreground">Files changed · ${CUT}${files}` +
  `<span id="${id}-changes" class="ml-2 font-normal">${changes(12, 3)}</span></h3>` +
  `<div class="overflow-hidden rounded-lg border border-border bg-card"><div class="relative flex w-full select-none items-center gap-2 px-3 py-2">` +
  `<span class="min-w-0 flex-1 truncate font-mono text-xs text-foreground">src/app.ts</span></div></div></div>`;

/** The change summary of a pull request's header (`ms`): React writes no text for bb's "" after one file. */
const summary = (id: string, files: number) =>
  `<span id="${id}">${changes(12, 3)} ${CUT}· ${CUT}${files}${CUT} file${files === 1 ? "" : `${CUT}s`}</span>`;

/** A pull request's header row (`ms`): state, branches, the summary, a label, the agent's badges. */
const headerRow = (id: string, files: number, label: string, badges: number) =>
  `<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">` +
  `<div class="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors text-foreground gap-1.5 font-normal"><span class="size-2 shrink-0 rounded-full bg-green-500"></span>open</div>` +
  `<span class="font-mono">main${CUT} ← ${CUT}feature</span>` +
  summary(id, files) +
  labels("flex flex-wrap", `${id}-label`, label) +
  agentBadges(`${id}-badge`, badges) +
  `</div>`;

/** A check's row (`Nl`): its dot, its name and the link "details ↗". */
const check = (id: string, name: string) =>
  `<div class="flex items-center gap-2 px-3 py-1.5 text-xs"><span class="size-2 shrink-0 rounded-full bg-green-500"></span>` +
  `<span id="${id}-name" class="min-w-0 flex-1 truncate text-foreground">${name}</span>` +
  `<a id="${id}" href="https://github.com/o/r/actions/runs/1" target="_blank" rel="noreferrer" class="shrink-0 text-muted-foreground underline hover:text-foreground">details ↗</a></div>`;

/** A row of the list (`hl`): the title, its labels, the agent's badge. */
const listRow = (id: string, title: string) =>
  `<span class="flex min-w-0 flex-col items-start gap-1.5 @[48rem]:order-2 @[48rem]:flex-1 @[48rem]:flex-row @[48rem]:items-center @[48rem]:gap-2">` +
  `<span id="${id}-title" class="min-w-0 flex-1 line-clamp-3 text-sm font-medium leading-snug text-foreground">${title}</span>` +
  agentBadges(`${id}-badge`, 1) +
  `</span>`;

// ---------------------------------------------------------------------------

interface Expected {
  readonly activity: string;
  readonly files: string;
  /**
   * The header's summary after "+12 −3 " for 0, 1, 2, 5, 11 and 21 files
   * (bb writes "files" for 0; Brazilian Portuguese takes its singular). Japanese
   * and Korean put their counter word right after the count, so bb's
   * " file" keeps only its leading space, at the end of the span, where the
   * line ends and the browser shows no space.
   */
  readonly summary: readonly [string, string, string, string, string, string];
  readonly details: string;
  /** bb's badge; Japanese, Traditional Chinese and Korean keep it on purpose (see their glossaries). */
  readonly agent: string;
}

const FILES = [0, 1, 2, 5, 11, 21] as const;

const EXPECTED: Readonly<Record<DictionaryLocale, Expected>> = {
  ru: {
    activity: "Активность · ",
    files: "Изменённые файлы · ",
    summary: ["· 0 файлов", "· 1 файл", "· 2 файла", "· 5 файлов", "· 11 файлов", "· 21 файл"],
    details: "подробнее ↗",
    agent: "⚡ агент",
  },
  uk: {
    activity: "Активність · ",
    files: "Змінені файли · ",
    summary: ["· 0 файлів", "· 1 файл", "· 2 файли", "· 5 файлів", "· 11 файлів", "· 21 файл"],
    details: "подробиці ↗",
    agent: "⚡ агент",
  },
  de: {
    activity: "Aktivität · ",
    files: "Geänderte Dateien · ",
    summary: ["· 0 Dateien", "· 1 Datei", "· 2 Dateien", "· 5 Dateien", "· 11 Dateien", "· 21 Dateien"],
    details: "Details ↗",
    agent: "⚡ Agent",
  },
  es: {
    activity: "Actividad · ",
    files: "Archivos cambiados · ",
    summary: ["· 0 archivos", "· 1 archivo", "· 2 archivos", "· 5 archivos", "· 11 archivos", "· 21 archivos"],
    details: "detalles ↗",
    agent: "⚡ agente",
  },
  "pt-BR": {
    activity: "Atividade · ",
    files: "Arquivos alterados · ",
    summary: ["· 0 arquivo", "· 1 arquivo", "· 2 arquivos", "· 5 arquivos", "· 11 arquivos", "· 21 arquivos"],
    details: "detalhes ↗",
    agent: "⚡ agente",
  },
  "zh-CN": {
    activity: "动态 · ",
    files: "已更改的文件 · ",
    summary: ["· 0 个文件", "· 1 个文件", "· 2 个文件", "· 5 个文件", "· 11 个文件", "· 21 个文件"],
    details: "详情 ↗",
    agent: "⚡ 智能体",
  },
  "zh-TW": {
    activity: "活動 · ",
    files: "已變更的檔案 · ",
    summary: ["· 0 個檔案", "· 1 個檔案", "· 2 個檔案", "· 5 個檔案", "· 11 個檔案", "· 21 個檔案"],
    details: "詳細資訊 ↗",
    agent: "⚡ agent",
  },
  ja: {
    activity: "アクティビティ · ",
    files: "変更されたファイル · ",
    summary: ["· 0個のファイル ", "· 1個のファイル ", "· 2個のファイル ", "· 5個のファイル ", "· 11個のファイル ", "· 21個のファイル "],
    details: "詳細 ↗",
    agent: "⚡ agent",
  },
  ko: {
    activity: "활동 · ",
    files: "변경된 파일 · ",
    summary: ["· 파일 0개 ", "· 파일 1개 ", "· 파일 2개 ", "· 파일 5개 ", "· 파일 11개 ", "· 파일 21개 "],
    details: "세부 정보 ↗",
    agent: "⚡ agent",
  },
};

it("has the expected words of every language", () => {
  expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
});

describe.each(REGISTRY)("the GitHub plugin's counts and badges in %s (#290)", (locale) => {
  const expected = EXPECTED[locale];

  it("translates the Activity heading with its count; a comment's Markdown with the same texts keeps its words", () => {
    start(locale, root(activity("issue-activity", 3) + activity("pull-activity", 12)));
    expect(textOf("issue-activity")).toBe(`${expected.activity}3`);
    expect(textOf("pull-activity")).toBe(`${expected.activity}12`);
    for (const preview of document.querySelectorAll("[data-markdown-preview]")) {
      expect(preview.textContent).toBe("Activity · 3⚡ agentdetails ↗Files changed · 5");
    }
  });

  it("translates the Files changed heading; the additions and deletions stay", () => {
    start(locale, root(filesHeading("files", 5)));
    expect(textOf("files")).toBe(`${expected.files}5+12 −3`);
    expect(textOf("files-changes")).toBe("+12 −3");
  });

  it("translates a pull request's change summary with the count's plural form", () => {
    start(locale, root(FILES.map((files) => summary(`summary-${files}`, files)).join("")));
    FILES.forEach((files, index) => expect(textOf(`summary-${files}`), `${files} files`).toBe(`+12 −3 ${expected.summary[index]}`));
  });

  it("translates the header row's summary and badges, the label as written", () => {
    start(locale, root(headerRow("header", 5, "⚡ agent", 2)));
    expect(textOf("header")).toBe(`+12 −3 ${expected.summary[3]}`);
    expect(textOf("header-label")).toBe("⚡ agent");
    expect(textOf("header-badge-0")).toBe(`${expected.agent} 1`);
    expect(textOf("header-badge-1")).toBe(`${expected.agent} 2`);
  });

  it("translates a check's link; a check named like it keeps its name", () => {
    start(locale, root(check("check", "build") + check("namesake", "details ↗")));
    expect(textOf("check")).toBe(expected.details);
    expect(textOf("check-name")).toBe("build");
    expect(textOf("namesake")).toBe(expected.details);
    expect(textOf("namesake-name")).toBe("details ↗");
  });

  it("translates the agent's badge in the list; a title named like it keeps its words", () => {
    start(locale, root(listRow("row", "⚡ agent")));
    expect(textOf("row-badge-0")).toBe(expected.agent);
    expect(textOf("row-title")).toBe("⚡ agent");
  });

  it("follows bb's counts as they change, and gives the English back when it stops", async () => {
    start(locale, root(activity("activity", 3) + filesHeading("files", 5) + summary("summary", 1)));
    // A new comment: React writes the count anew.
    byId("activity").lastChild!.textContent = "4";
    byId("files").childNodes[1]!.textContent = "6";
    // A second file: the count changes and React adds "s".
    const pieces = [...byId("summary").childNodes].filter((node) => node.nodeType === Node.TEXT_NODE);
    pieces.at(-2)!.textContent = "2";
    byId("summary").append("s");
    await settle();
    expect(textOf("activity")).toBe(`${expected.activity}4`);
    expect(textOf("files")).toBe(`${expected.files}6+12 −3`);
    expect(textOf("summary")).toBe(`+12 −3 ${expected.summary[2]}`);
    translator!.stop();
    translator = null;
    expect(textOf("activity")).toBe("Activity · 4");
    expect(textOf("files")).toBe("Files changed · 6+12 −3");
    expect(textOf("summary")).toBe("+12 −3 · 2 files");
  });

  it("gives the badge and the link the user's entries", () => {
    start(locale, root(check("check", "build") + listRow("row", "Fix")), { "details ↗": "[logs]", "⚡ agent": "[bot]" });
    expect(textOf("check")).toBe("[logs]");
    expect(textOf("row-badge-0")).toBe("[bot]");
  });
});
