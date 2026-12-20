// @vitest-environment jsdom
/**
 * The GitHub plugin's sentences that bb builds from a count, a login or a
 * time (#253), and the time in its list's narrow column (#254), in every
 * language of the registry, on bb 0.52's markup
 * (builtin-plugins/github/dist/app.js):
 *
 * - The page header's sync line (`Kl`): "1 repo · synced 5m ago", "3 repos
 *   · synced never", one text: a template with the count's plural and the
 *   time as a `{label}`, and one for "never".
 * - The first line of an issue's or a pull request's body (`yl`, `ms`): the
 *   avatar, the login in a span, then "opened this issue · updated " and
 *   the time as two texts: rows, the time in their second slot.
 * - The summary of a pull request's checks (`Nl`): the passing count, "/",
 *   the count of checks, " passing" and " · <n> failing" as texts of one
 *   span: rows.
 * - The toasts after "Assign to me" and "Unassign me" (`vl`): "Assigned to
 *   #12", "Unassigned from #12", runtime strings: templates naming the
 *   issue.
 * - The column "Updated" of the list (`hl`, `J.updated`, 56 px): a
 *   language's short form of the time there (`"place":
 *   "github-list-time"`), where its general time would wrap; the same time
 *   anywhere else keeps the general template (#254).
 * - German: an issue's state "closed" on the list's state button reads
 *   „geschl.“, which fits the button's column (#254).
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT, GITHUB_LIST_TIME, PATTERNS, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, githubListTimeFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain } from "./explain.js";
import { checkListTimeEntry } from "./github-list-time.js";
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
    githubListTime: githubListTimeFor(locale, user),
    userEntries: user ?? null,
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** The plugin's root as bb mounts it, or a portaled overlay of it. */
const root = (inner: string) => `<div data-bb-plugin-root="" data-bb-plugin="github" class="h-full">${inner}</div>`;

/** A person's avatar (`ce`). */
const avatar = (login: string) =>
  `<img src="https://github.com/${login}.png?size=64" alt="${login}" title="${login}" loading="lazy" class="size-5 shrink-0 rounded-full bg-muted ">`;

/** The page header's sync line (`Kl`), shown from 40rem of the header's width. */
const syncLine = (id: string, text: string) =>
  `<span id="${id}" class="hidden text-xs text-muted-foreground @min-[40rem]/page-header:inline">${text}</span>`;

/** The first line of a body (`yl`, `ms`): the author's avatar and login, bb's words, the time. */
const openedLine = (id: string, kind: "issue" | "pull request", login: string, time: string) =>
  `<div id="${id}" class="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground">${avatar(login)}` +
  `<span id="${id}-login" class="font-medium text-foreground">${login}</span>opened this ${kind} · updated ${CUT}${time}</div>`;

/** The summary of a pull request's checks (`Nl`): passing, "/", all, " passing", and the failing ones. */
const checksSummary = (id: string, passing: number, all: number, failing: number) =>
  `<button class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent/50">` +
  `<span class="size-2 shrink-0 rounded-full ${failing > 0 ? "bg-red-500" : "bg-green-500"}"></span>` +
  `<span id="${id}-heading" class="font-medium text-foreground">Checks</span>` +
  `<span id="${id}" class="text-xs text-muted-foreground">${passing}${CUT}/${CUT}${all}${CUT} passing${failing > 0 ? `${CUT} · ${failing} failing` : ""}</span>` +
  `<span class="ml-auto text-xs text-muted-foreground">▾</span></button>`;

/** A toast of sonner's list as the plugin's `toast.success` shows it. */
const toast = (id: string, title: string) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster="">` +
  `<li data-sonner-toast="" data-type="success"><div data-icon=""><svg></svg></div>` +
  `<div data-content=""><div id="${id}" data-title="">${title}</div></div></li></ol></section>`;

/** The list's header row (`Rl`) with the column "Updated". */
const header = () =>
  `<div class="hidden items-center gap-3 border-b border-border bg-muted/50 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground @[48rem]:flex">` +
  `<span class="shrink-0 @[48rem]:w-24">Status</span><span id="col-updated" class="hidden w-14 shrink-0 text-right @[48rem]:block">Updated</span></div>`;

/** The columns of a row of the list (`hl`): the state button and the time in the column "Updated". */
const rowColumns = (id: string, time: string, state: "open" | "closed" = "open") =>
  `<span class="flex min-w-0 items-center gap-2 @[48rem]:contents">` +
  `<span class="shrink-0 @[48rem]:w-24 @[48rem]:order-4"><button type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed" ` +
  `aria-label="Change issue #12 state, currently ${state}" class="inline-flex items-center justify-center h-7 gap-1.5 px-2 text-xs font-normal">` +
  `<span class="size-2 shrink-0 rounded-full ${state === "open" ? "bg-green-500" : "bg-purple-500"}"></span><span id="${id}-state">${state}</span>` +
  `<svg width="12" height="12" class="shrink-0 opacity-50"></svg></button></span>` +
  `<span id="${id}" class="hidden w-14 shrink-0 text-right @[48rem]:block text-xs text-muted-foreground @[48rem]:order-5">${time}</span></span>`;

/** A comment in Activity (`yl`): the login, then " ", "· " and the time as texts. */
const comment = (id: string, time: string) =>
  `<p id="${id}" class="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">${avatar("bob")}<span class="font-medium text-foreground">bob</span> ${CUT}· ${CUT}${time}</p>`;

// ---------------------------------------------------------------------------

/** What each language shows; the cases are the inputs below, in order. */
interface Expected {
  readonly sync: readonly [string, string, string, string];
  readonly opened: readonly [string, string, string];
  readonly checks: readonly [string, string, string, string];
  readonly toasts: readonly [string, string];
  /** The column's times; `null` where the language keeps its general times there. */
  readonly column: readonly [string, string, string, string] | null;
}

const SYNC = ["1 repo · synced 5m ago", "3 repos · synced 12h ago", "21 repos · synced 3d ago", "2 repos · synced never"] as const;
const OPENED = [
  ["issue", "5m ago"],
  ["pull request", "1d ago"],
  ["pull request", "21d ago"],
] as const;
const CHECKS = [
  [12, 14, 0],
  [1, 1, 0],
  [12, 14, 2],
  [0, 3, 1],
] as const;
const COLUMN = ["12h ago", "44m ago", "1d ago", "444d ago"] as const;

const EXPECTED: Readonly<Record<DictionaryLocale, Expected>> = {
  ru: {
    sync: [
      "1 репозиторий · синхронизировано 5 мин назад",
      "3 репозитория · синхронизировано 12 ч назад",
      "21 репозиторий · синхронизировано 3 дн. назад",
      "2 репозитория · ещё не синхронизировано",
    ],
    opened: [
      "открыл задачу · обновлена 5 мин назад",
      "открыл пул-реквест · обновлён 1 дн. назад",
      "открыл пул-реквест · обновлён 21 дн. назад",
    ],
    checks: ["12/14 пройдено", "1/1 пройдено", "12/14 пройдено · не пройдено: 2", "0/3 пройдено · не пройдено: 1"],
    toasts: ["Задача #12 назначена на тебя", "Задача #3 больше не назначена на тебя"],
    column: ["12 ч", "44 мин", "1 дн.", "444 дн."],
  },
  uk: {
    sync: [
      "1 репозиторій · синхронізовано 5 хв тому",
      "3 репозиторії · синхронізовано 12 год тому",
      "21 репозиторій · синхронізовано 3 дн. тому",
      "2 репозиторії · ще не синхронізовано",
    ],
    opened: [
      "відкрив задачу · оновлено 5 хв тому",
      "відкрив пул-реквест · оновлено 1 дн. тому",
      "відкрив пул-реквест · оновлено 21 дн. тому",
    ],
    checks: ["12/14 пройдено", "1/1 пройдено", "12/14 пройдено · не пройдено: 2", "0/3 пройдено · не пройдено: 1"],
    toasts: ["Задачу #12 призначено тобі", "Задачу #3 більше не призначено тобі"],
    column: ["12 год", "44 хв", "1 дн.", "444 дн."],
  },
  de: {
    sync: [
      "1 Repository · synchronisiert vor 5 Min.",
      "3 Repositorys · synchronisiert vor 12 Std.",
      "21 Repositorys · synchronisiert vor 3 Tagen",
      "2 Repositorys · nie synchronisiert",
    ],
    opened: [
      "hat das Issue geöffnet · aktualisiert vor 5 Min.",
      "hat den Pull Request geöffnet · aktualisiert vor 1 Tag",
      "hat den Pull Request geöffnet · aktualisiert vor 21 Tagen",
    ],
    checks: ["12/14 bestanden", "1/1 bestanden", "12/14 bestanden · 2 fehlgeschlagen", "0/3 bestanden · 1 fehlgeschlagen"],
    toasts: ["Issue #12 dir zugewiesen", "Issue #3 nicht mehr dir zugewiesen"],
    column: ["12 Std.", "44 Min.", "1 Tg.", "444 Tg."],
  },
  es: {
    sync: [
      "1 repositorio · sincronizado hace 5 min",
      "3 repositorios · sincronizados hace 12 h",
      "21 repositorios · sincronizados hace 3 d",
      "2 repositorios · nunca sincronizados",
    ],
    opened: [
      "abrió esta incidencia · actualizada hace 5 min",
      "abrió esta pull request · actualizada hace 1 d",
      "abrió esta pull request · actualizada hace 21 d",
    ],
    checks: ["12/14 con éxito", "1/1 con éxito", "12/14 con éxito · 2 fallidas", "0/3 con éxito · 1 fallida"],
    toasts: ["Incidencia #12 asignada a ti", "Incidencia #3 ya no está asignada a ti"],
    column: ["12 h", "44 min", "1 d", "444 d"],
  },
  "pt-BR": {
    sync: [
      "1 repositório · sincronizado há 5 min",
      "3 repositórios · sincronizados há 12 h",
      "21 repositórios · sincronizados há 3 d",
      "2 repositórios · nunca sincronizados",
    ],
    opened: [
      "abriu esta issue · atualizada há 5 min",
      "abriu este pull request · atualizado há 1 d",
      "abriu este pull request · atualizado há 21 d",
    ],
    checks: ["12/14 passando", "1/1 passando", "12/14 passando · 2 falhando", "0/3 passando · 1 falhando"],
    toasts: ["Issue #12 atribuída a você", "Issue #3 não está mais atribuída a você"],
    column: ["12 h", "44 min", "1 d", "444 d"],
  },
  "zh-CN": {
    sync: ["1 个仓库 · 同步于 5 分钟前", "3 个仓库 · 同步于 12 小时前", "21 个仓库 · 同步于 3 天前", "2 个仓库 · 从未同步"],
    opened: ["创建了此 Issue · 更新于 5 分钟前", "创建了此 Pull Request · 更新于 1 天前", "创建了此 Pull Request · 更新于 21 天前"],
    checks: ["12/14 通过", "1/1 通过", "12/14 通过 · 2 失败", "0/3 通过 · 1 失败"],
    toasts: ["已将 Issue #12 分配给你", "已取消将 Issue #3 分配给你"],
    column: null,
  },
  "zh-TW": {
    sync: ["1 個存放庫 · 同步於 5 分鐘前", "3 個存放庫 · 同步於 12 小時前", "21 個存放庫 · 同步於 3 天前", "2 個存放庫 · 從未同步"],
    opened: ["建立了此 Issue · 更新於 5 分鐘前", "建立了此 Pull Request · 更新於 1 天前", "建立了此 Pull Request · 更新於 21 天前"],
    checks: ["12/14 通過", "1/1 通過", "12/14 通過 · 2 失敗", "0/3 通過 · 1 失敗"],
    toasts: ["已將 Issue #12 指派給你", "已取消將 Issue #3 指派給你"],
    column: null,
  },
  ja: {
    sync: ["リポジトリ 1件 · 5分前に同期", "リポジトリ 3件 · 12時間前に同期", "リポジトリ 21件 · 3日前に同期", "リポジトリ 2件 · 未同期"],
    opened: ["がこの Issue を作成 · 5分前に更新", "がこのプルリクエストを作成 · 1日前に更新", "がこのプルリクエストを作成 · 21日前に更新"],
    checks: ["12/14 成功", "1/1 成功", "12/14 成功 · 2 失敗", "0/3 成功 · 1 失敗"],
    toasts: ["Issue #12 を自分に割り当てました", "Issue #3 の自分の割り当てを解除しました"],
    column: null,
  },
  ko: {
    sync: [
      "리포지토리 1개 · 5분 전 동기화됨",
      "리포지토리 3개 · 12시간 전 동기화됨",
      "리포지토리 21개 · 3일 전 동기화됨",
      "리포지토리 2개 · 동기화 안 됨",
    ],
    opened: ["님이 이 이슈를 작성함 · 5분 전 업데이트됨", "님이 이 풀 리퀘스트를 작성함 · 1일 전 업데이트됨", "님이 이 풀 리퀘스트를 작성함 · 21일 전 업데이트됨"],
    checks: ["12/14 통과", "1/1 통과", "12/14 통과 · 2 실패", "0/3 통과 · 1 실패"],
    toasts: ["이슈 #12 나에게 할당됨", "이슈 #3 나에게서 할당 해제됨"],
    column: null,
  },
};

/** The shipped translation of `word` in the markup `shape`. */
function wordOf(locale: DictionaryLocale, shape: string, word: string): string {
  const entry = CONTEXT[locale].find((item) => item.condition === "markup" && item.value === shape && item.en === word);
  if (entry === undefined) throw new Error(`${locale}: no "${word}" for ${shape}`);
  return entry.text;
}

/** The general template's translation of a time ("12h ago"), as anywhere in bb. */
const generalTime = (locale: DictionaryLocale, time: string) => patternsFor(locale).translate(time);

it("has the expected sentences of every language", () => {
  expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
});

describe.each(REGISTRY)("the GitHub plugin's sentences in %s (#253)", (locale) => {
  const expected = EXPECTED[locale];

  it("translates the sync line with the count's plural form, the time and \"never\"", () => {
    start(locale, root(SYNC.map((text, index) => syncLine(`sync-${index}`, text)).join("")));
    SYNC.forEach((text, index) => expect(textOf(`sync-${index}`), text).toBe(expected.sync[index]));
  });

  it("translates a body's first line as one sentence, the login as written", () => {
    start(
      locale,
      root(OPENED.map(([kind, time], index) => openedLine(`opened-${index}`, kind, index === 0 ? "Settings" : "alice", time)).join("")),
    );
    OPENED.forEach((_, index) => {
      const line = byId(`opened-${index}`);
      const login = index === 0 ? "Settings" : "alice";
      expect(textOf(`opened-${index}-login`)).toBe(login);
      // The words and the time, after the login's span.
      const words = [...line.childNodes].slice(2).map((node) => node.textContent).join("");
      expect(words, OPENED[index]!.join(" ")).toBe(expected.opened[index]);
    });
  });

  it("translates the line anew when bb's time ticks", async () => {
    start(locale, root(openedLine("opened", "issue", "alice", "5m ago")));
    const time = byId("opened").lastChild!;
    time.textContent = "1d ago";
    await settle();
    const words = [...byId("opened").childNodes].slice(2).map((node) => node.textContent).join("");
    expect(words).toBe(expected.opened[0].replace(generalTime(locale, "5m ago")!, generalTime(locale, "1d ago")!));
  });

  it("translates the checks' summary, with and without failing checks", () => {
    const dictionary = dictionaryFor(locale);
    start(locale, root(CHECKS.map(([passing, all, failing], index) => checksSummary(`checks-${index}`, passing, all, failing)).join("")));
    CHECKS.forEach((counts, index) => expect(textOf(`checks-${index}`), counts.join(" ")).toBe(expected.checks[index]));
    expect(textOf("checks-0-heading")).toBe(dictionary.Checks ?? "Checks");
  });

  it("translates the toasts after assigning oneself and back", async () => {
    start(locale, `<div id="host"></div>`);
    byId("host").innerHTML = toast("assigned", "Assigned to #12") + toast("unassigned", "Unassigned from #3");
    await settle();
    expect(textOf("assigned")).toBe(expected.toasts[0]);
    expect(textOf("unassigned")).toBe(expected.toasts[1]);
  });
});

describe.each(REGISTRY)("the GitHub plugin's list column \"Updated\" in %s (#254)", (locale) => {
  const expected = EXPECTED[locale];

  it("shows the language's short times in the column, the general ones elsewhere", () => {
    const dictionary = dictionaryFor(locale);
    start(
      locale,
      root(header() + COLUMN.map((time, index) => rowColumns(`col-${index}`, time)).join("")) +
        root(COLUMN.map((time, index) => comment(`comment-${index}`, time)).join("")),
    );
    COLUMN.forEach((time, index) => {
      const general = generalTime(locale, time);
      expect(general, time).not.toBeNull();
      expect(textOf(`col-${index}`), time).toBe(expected.column?.[index] ?? general);
      // Activity's "· 3h ago" is the same time outside the column.
      expect(byId(`comment-${index}`).lastChild!.textContent).toBe(general);
    });
    // The header keeps its general word.
    expect(textOf("col-updated")).toBe(dictionary.Updated ?? "Updated");
    if (expected.column !== null) {
      expect(GITHUB_LIST_TIME[locale].length).toBe(3);
      COLUMN.forEach((time, index) => expect(expected.column![index]!.length).toBeLessThan(generalTime(locale, time)!.length));
    } else {
      expect(GITHUB_LIST_TIME[locale]).toEqual([]);
      expect(githubListTimeFor(locale)).toBeNull();
    }
  });

  it("follows bb's time as it ticks, and gives it back when the translator stops", async () => {
    start(locale, root(rowColumns("col", "5m ago")));
    byId("col").firstChild!.textContent = "2h ago";
    await settle();
    expect(textOf("col")).toBe(expected.column === null ? generalTime(locale, "2h ago") : githubListTimeFor(locale)!("2h ago"));
    translator!.stop();
    translator = null;
    expect(textOf("col")).toBe("2h ago");
  });

  it("reads a time bb moves into the column or out of it for where it is now", async () => {
    // Without rows: nothing else makes the time a word to read again.
    document.body.innerHTML = `<main>${root(rowColumns("col", "1d ago") + comment("comment", "12h ago"))}</main>`;
    cut(document.body);
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      rows: null,
      githubListTime: githubListTimeFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    const short = (time: string) => (expected.column === null ? generalTime(locale, time) : githubListTimeFor(locale)!(time));
    const into = byId("comment").lastChild!;
    const out = byId("col").firstChild!;
    expect(into.textContent).toBe(generalTime(locale, "12h ago"));
    expect(out.textContent).toBe(short("1d ago"));
    byId("col").replaceChildren(into);
    byId("comment").append(out);
    await settle();
    expect(textOf("col")).toBe(short("12h ago"));
    expect(byId("comment").lastChild!.textContent).toBe(generalTime(locale, "1d ago"));
  });

  it("gives the column the user's entry for a time", () => {
    start(locale, root(rowColumns("col", "12h ago") + rowColumns("other", "44m ago")), { "12h ago": "[12h]" });
    expect(textOf("col")).toBe("[12h]");
    expect(textOf("other")).toBe(expected.column?.[1] ?? generalTime(locale, "44m ago"));
  });

  it("names the short time in `bb i18n translate`", () => {
    const explanation = explain(locale, "12h ago");
    if (expected.column === null) {
      expect(explanation.githubListTime).toBeUndefined();
    } else {
      expect(explanation.githubListTime).toEqual({ translation: expected.column[0], file: `dict/${locale}/patterns.json` });
      expect(explanation.translation).toBe(generalTime(locale, "12h ago"));
    }
    expect(explain(locale, "12h ago", { "12h ago": "[12h]" }).githubListTime).toBeUndefined();
  });

  it("keeps an issue's state word on the list's button short enough for its column", () => {
    start(locale, root(rowColumns("col", "5m ago", "closed")));
    const word = wordOf(locale, "github-issue-state", "closed");
    expect(textOf("col-state")).toBe(word);
    if (locale === "de") expect(word).toBe("geschl.");
    // The choice in the state's menu and the button's hint say it in full.
    const choice = CONTEXT[locale].find((entry) => entry.value === "github-issue-state-choice" && entry.en === "Closed")!.text;
    expect(choice.toLocaleLowerCase(locale).startsWith(word.replace(/\.$/, "").toLocaleLowerCase(locale))).toBe(true);
  });
});

describe("the entries of place github-list-time", () => {
  it("take one of bb's times in the column, with {n} in every form", () => {
    expect(checkListTimeEntry({ en: "{n}h ago", text: "{n} ч" }, "x")).toEqual({ en: "{n}h ago", text: "{n} ч" });
    expect(() => checkListTimeEntry({ en: "{n}w ago", text: "{n} нед." }, "x")).toThrow(/one of bb's times/);
    expect(() => checkListTimeEntry({ en: "{n} min ago", text: "{n} мин" }, "x")).toThrow(/one of bb's times/);
    expect(() => checkListTimeEntry({ en: "{n}d ago", text: "" }, "x")).toThrow(/no translation/);
    expect(() => checkListTimeEntry({ en: "{n}d ago", text: "{n} Tag|Tage" }, "x")).toThrow(/\{n\} once/);
    expect(() => checkListTimeEntry({ en: "{n}d ago", text: "{n} {name}" }, "x")).toThrow(/\{n\} once/);
  });

  it("are shipped as short forms of the general times", () => {
    for (const locale of REGISTRY) {
      for (const entry of GITHUB_LIST_TIME[locale]) {
        const general = PATTERNS[locale].find((template) => template.en.split("|").includes(entry.en));
        expect(general, `${locale}: ${entry.en}`).toBeDefined();
        for (const n of [1, 12, 444, 4444]) {
          const time = entry.en.replace("{n}", String(n));
          expect(githubListTimeFor(locale)!(time)!.length, `${locale}: ${time}`).toBeLessThan(patternsFor(locale).translate(time)!.length);
        }
      }
    }
  });
});
