// @vitest-environment jsdom
/**
 * What the GitHub plugin shows of GitHub stays as GitHub has it (#257), in
 * every language of the registry, on bb 0.52's markup
 * (builtin-plugins/github/dist/app.js): an issue's or a pull request's
 * title (in the list `hl`, heading its page `yl`/`ms`, in the pull request
 * picker `Vl`), a label (`Qt`, and the menu that edits them `wl`), a check's
 * name (`Nl`), a changed file's path (`_l`), a login after its avatar (an
 * author, a commenter, a reviewer, an assignee, the menu of assignable users
 * `Cl`, the list's assignees `gl`), a pull request's branches and a review
 * thread's path (`Il`). Each may read like one of bb's labels ("Settings",
 * "Done") or like one of its templates ("#12 closed"). bb's own words beside
 * them ("Checks", "Labels", "approved", " (you)", the toasts) stay
 * translated, and the user's entries reach none of them
 * (`GITHUB_CONTENT_SELECTOR`, `GITHUB_LOGIN_TEXT_SELECTOR`).
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT, PATTERNS, type DictionaryLocale } from "./dictionaries/index.js";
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

/**
 * Where React writes two texts side by side (`[title, " ", number]`), the
 * markup marks the cut with this character; `cut` splits the text nodes
 * there, as React renders them.
 */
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

/** The plugin's root as bb mounts it, or a portaled overlay of it; `plugin` names another plugin. */
const root = (inner: string, plugin = "github") =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}" class="h-full">${inner}</div>`;

/** A person's avatar (`ce`). */
const avatar = (login: string, size = "size-5", extra = "") =>
  `<img src="https://github.com/${login}.png?size=64" alt="${login}" title="${login}" loading="lazy" class="${size} shrink-0 rounded-full bg-muted ${extra}">`;

/** A state's dot (`Te`). */
const dot = (colour = "bg-green-500") => `<span class="size-2 shrink-0 rounded-full ${colour}"></span>`;

/** bb's Badge (`ge`, cva `Xs`) as tailwind-merge joins the classes of a label (`Qt`). */
const LABEL_BADGE =
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary font-normal text-muted-foreground";
/** The agent's badge beside the labels (`Yt`): bold, bb's words. */
const AGENT_BADGE =
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground cursor-pointer whitespace-nowrap hover:bg-accent";

/** An item's labels (`Qt`), `layout` the classes of its place. */
const labels = (layout: string, ...names: readonly [string, string][]) =>
  `<span class="items-center gap-1 ${layout}">` +
  names.map(([id, name]) => `<div id="${id}" class="${LABEL_BADGE}">${name}</div>`).join("") +
  `</span>`;

/** A row of the list of issues (`hl`): the title, its labels, the agent's badge, then the columns. */
const listRow = (item: { title: string; label: string; assignee: string; badge?: string }) =>
  `<div class="grid cursor-pointer grid-cols-1 gap-y-2 px-3 py-3 hover:bg-accent/50 @[48rem]:flex @[48rem]:items-center @[48rem]:gap-3 @[48rem]:py-2">` +
  `<span class="flex min-w-0 flex-col items-start gap-1.5 @[48rem]:order-2 @[48rem]:flex-1 @[48rem]:flex-row @[48rem]:items-center @[48rem]:gap-2">` +
  `<span id="row-title" class="min-w-0 flex-1 line-clamp-3 text-sm font-medium leading-snug text-foreground @[48rem]:line-clamp-1 @[48rem]:leading-normal">${item.title}</span>` +
  labels("hidden shrink-0 @[60rem]:flex", ["row-label", item.label]) +
  (item.badge === undefined
    ? ""
    : `<span class="flex shrink-0 items-center gap-1"><div id="row-badge" title="Open BB thread thr_1" class="${AGENT_BADGE}">${item.badge}</div></span>`) +
  `</span>` +
  `<span class="flex min-w-0 items-center gap-2 @[48rem]:contents">` +
  `<span class="shrink-0 @[48rem]:w-12 font-mono text-xs text-muted-foreground @[48rem]:order-1">#${CUT}12</span>` +
  `<span class="shrink-0 @[48rem]:w-20 flex text-xs text-muted-foreground @[48rem]:order-3">` +
  `<span id="row-assignees" class="flex items-center -space-x-1.5" title="${item.assignee}">${avatar(item.assignee, "size-5", "ring-1 ring-card")}</span></span>` +
  `<span class="hidden w-14 shrink-0 text-right @[48rem]:block text-xs text-muted-foreground @[48rem]:order-5">5m ago</span>` +
  `<span class="ml-auto flex shrink-0 items-center justify-end gap-1 @[48rem]:ml-0 @[48rem]:w-24 @[48rem]:order-6">` +
  `<button id="row-start" class="inline-flex h-7">Start</button></span></span></div>`;

/** An issue's page (`yl`): the crumbs, the title heading, the body's first line, a comment, the aside. */
const issuePage = (item: { title: string; author: string; commenter: string; assignee: string; label: string }) =>
  `<div class="@container/github-detail flex flex-col gap-4">` +
  `<div class="flex items-center gap-1 text-xs text-muted-foreground"><button class="h-7 px-2">← Issues</button><span>arzner/bb-plugin-i18n${CUT} · #${CUT}12</span><span class="flex-1"></span></div>` +
  `<div class="flex items-start gap-3"><h2 id="page-title" class="min-w-0 flex-1 text-xl font-semibold text-foreground">${item.title}${CUT} <span class="font-normal text-muted-foreground">#${CUT}12</span></h2>` +
  `<button>Send agent</button></div>` +
  `<div class="flex flex-col gap-6 @min-[56rem]/github-detail:flex-row"><div class="flex min-w-0 flex-1 flex-col gap-4">` +
  `<div class="overflow-hidden rounded-lg border border-border bg-card">` +
  `<div id="opened" class="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground">${avatar(item.author)}` +
  `<span id="author" class="font-medium text-foreground">${item.author}</span>opened this issue · updated ${CUT}5m ago</div>` +
  `<div class="p-4"><div data-markdown-preview=""><p>Done</p></div></div></div>` +
  `<div class="flex flex-col gap-2"><div class="rounded-lg border border-border bg-card p-3">` +
  `<p class="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">${avatar(item.commenter)}<span id="commenter" class="font-medium text-foreground">${item.commenter}</span> ${CUT}· ${CUT}3h ago</p></div></div>` +
  `</div><aside class="flex w-full shrink-0 flex-col gap-5 @min-[56rem]/github-detail:w-56">` +
  `<div class="flex flex-col gap-1"><div class="flex items-center justify-between"><h3 id="assignees-heading" class="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Assignees</h3>` +
  `<button id="assignees-edit" class="h-6 px-2 text-xs text-muted-foreground">Edit</button></div>` +
  `<p class="flex items-center gap-2 text-sm text-foreground">${avatar(item.assignee)}<span id="aside-assignee" class="truncate">${item.assignee}</span></p></div>` +
  `<div class="flex flex-col gap-1.5"><div class="flex items-center justify-between"><h3 id="labels-heading" class="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Labels</h3>` +
  `<button class="h-6 px-2 text-xs text-muted-foreground">Edit</button></div>${labels("flex flex-wrap", ["aside-label", item.label])}</div>` +
  `</aside></div></div>`;

/**
 * A pull request's page (`ms`): the title heading, the header row with the
 * state, the branches and the labels, the checks (`Nl`, open), a review in
 * Activity with its state, a changed file (`_l`), a review thread's path
 * (`Il`), the reviewers.
 */
const pullPage = (item: { title: string; check: string; reviewer: string; branch: string; path: string; label: string }) =>
  `<div class="@container/github-detail flex flex-col gap-4">` +
  `<div class="flex items-start gap-3"><h2 id="pull-title" class="min-w-0 flex-1 font-semibold text-foreground text-xl">${item.title}${CUT} <span class="font-normal text-muted-foreground">#${CUT}7</span></h2></div>` +
  `<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">` +
  `<div class="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors text-foreground gap-1.5 font-normal">${dot()}open</div>` +
  `<span id="branches" class="font-mono">main${CUT} ← ${CUT}${item.branch}</span>` +
  labels("flex flex-wrap", ["pull-label", item.label]) +
  `</div>` +
  `<div class="flex min-w-0 flex-1 flex-col gap-4"><div class="overflow-hidden rounded-lg border border-border bg-card">` +
  `<button class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent/50"><span class="size-2 shrink-0 rounded-full bg-red-500"></span>` +
  `<span id="checks-heading" class="font-medium text-foreground">Checks</span><span class="text-xs text-muted-foreground">12${CUT}/${CUT}14${CUT} passing${CUT} · 2 failing</span>` +
  `<span class="ml-auto text-xs text-muted-foreground">▾</span></button>` +
  `<div class="divide-y divide-border border-t border-border"><div class="flex items-center gap-2 px-3 py-1.5 text-xs"><span class="size-2 shrink-0 rounded-full bg-green-500"></span>` +
  `<span id="check" class="min-w-0 flex-1 truncate text-foreground">${item.check}</span><a class="shrink-0 text-muted-foreground underline hover:text-foreground">details ↗</a></div></div></div>` +
  `<div class="flex flex-col gap-2"><div class="rounded-lg border border-border bg-card p-3"><p class="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">${avatar(item.reviewer)}` +
  `<span id="activity-reviewer" class="font-medium text-foreground">${item.reviewer}</span><span id="activity-state" class="font-medium text-green-600 dark:text-green-400">approved</span>· ${CUT}1d ago</p></div>` +
  `<div class="overflow-hidden rounded-lg border border-border bg-card"><p class="flex items-center gap-2 border-b border-border bg-muted/50 px-3 py-1.5 font-mono text-xs text-muted-foreground">` +
  `<span id="thread-path" class="min-w-0 truncate">${item.path}</span><span class="shrink-0">:${CUT}12</span></p></div></div>` +
  `<div class="overflow-hidden rounded-lg border border-border bg-card"><div class="relative flex w-full select-none items-center gap-2 px-3 py-2 hover:bg-accent/50">` +
  `<button type="button" class="shrink-0 text-xs text-muted-foreground" aria-label="Expand ${item.path} diff" aria-expanded="false">▸</button>` +
  `<span id="file-path" class="min-w-0 flex-1 truncate font-mono text-xs text-foreground">${item.path}</span></div></div>` +
  `</div><aside class="flex w-full shrink-0 flex-col gap-5"><div class="flex flex-col gap-1"><h3 class="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Reviewers</h3>` +
  `<p class="flex items-center gap-2 text-sm text-foreground">${avatar(item.reviewer)}<span id="aside-reviewer" class="min-w-0 truncate">${item.reviewer}</span>` +
  `<span id="aside-state" class="ml-auto shrink-0 text-xs text-green-600 dark:text-green-400">approved</span></p></div></aside></div>`;

/** The pull request picker of a thread's "GitHub PR" tab (`Vl`): a pull request per button. */
const picker = (title: string, repo = "arzner/bb-plugin-i18n") =>
  `<div class="@container/github-picker overflow-hidden rounded-lg border border-border bg-card"><div class="divide-y divide-border">` +
  `<button class="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-accent/50">${dot()}` +
  `<span class="shrink-0 font-mono text-xs text-muted-foreground">#${CUT}7</span><span id="picker-title" class="min-w-0 flex-1 truncate text-sm text-foreground">${title}</span>` +
  `<span id="picker-repo" class="hidden shrink-0 text-xs text-muted-foreground @min-[32rem]/github-picker:block">${repo}</span></button></div></div>`;

/** The crumbs above an item's title (`yl`; `ms` gives the span `min-w-0 truncate`): back, the repository and the number, a link. */
const crumbs = (repo: string, compact = false) =>
  `<div class="flex items-center gap-1 text-xs text-muted-foreground"><button id="crumb-back" class="h-7 px-2">← Issues</button>` +
  `<span id="crumb"${compact ? ' class="min-w-0 truncate"' : ""}>${repo}${CUT} · #${CUT}12</span><span class="flex-1"></span>` +
  `<a class="underline hover:text-foreground">Open on GitHub ↗</a></div>`;

/** The picker's repository select (`Hl`): bb's Select, its trigger showing the choice, and its options. */
const repoSelect = (repo: string) =>
  `<button id="repo-trigger" type="button" role="combobox" aria-label="Repository" class="flex h-9 w-full items-center justify-between h-8 w-full text-sm"><span style="pointer-events: none;">${repo}</span></button>` +
  `<div role="listbox"><div role="option" aria-selected="false" class="relative flex w-full items-center rounded-sm py-1.5 pl-2 pr-8 text-sm"><span class="absolute right-2 flex size-3.5 items-center justify-center"></span><span id="option-project">This project (${CUT}2${CUT} repos)</span></div>` +
  `<div role="option" aria-selected="true" class="relative flex w-full items-center rounded-sm py-1.5 pl-2 pr-8 text-sm"><span class="absolute right-2 flex size-3.5 items-center justify-center"></span><span id="option-repo">${repo}</span></div>` +
  `<div role="option" aria-selected="false" class="relative flex w-full items-center rounded-sm py-1.5 pl-2 pr-8 text-sm"><span class="absolute right-2 flex size-3.5 items-center justify-center"></span><span id="option-all">All repositories</span></div></div>`;

/** A Radix checkbox item of a menu (`At`): the check's span, then the item's content. */
const checkboxItem = (content: string, checked = false) =>
  `<div role="menuitemcheckbox" aria-checked="${checked}" data-state="${checked ? "checked" : "unchecked"}" tabindex="-1" class="relative flex cursor-default select-none items-center rounded-sm py-[0.3125rem] pl-2 pr-8 text-xs outline-none">` +
  `<span class="absolute right-2 flex items-center justify-center"></span>${content}</div>`;

/** The menu of an issue's assignable users (`Cl`): the viewer first with bb's " (you)", then the others. */
const assigneeMenu = (viewer: string, other: string) =>
  `<div role="menu" class="max-h-72 w-56 overflow-y-auto"><div id="menu-heading" class="px-2 py-[0.3125rem] text-xs font-medium text-muted-foreground">Assignees</div>` +
  checkboxItem(`<span class="flex min-w-0 items-center gap-2">${avatar(viewer, "size-4")}<span id="menu-viewer" class="truncate">${viewer}${CUT} (you)</span></span>`, true) +
  checkboxItem(`<span class="flex min-w-0 items-center gap-2">${avatar(other, "size-4")}<span id="menu-other" class="truncate">${other}</span></span>`) +
  `</div>`;

/** The menu of a repository's labels (`wl`). */
const labelMenu = (label: string) =>
  `<div role="menu" class="max-h-72 w-56 overflow-y-auto"><div class="px-2 py-[0.3125rem] text-xs font-medium text-muted-foreground">Labels</div>` +
  checkboxItem(`<span id="menu-label" class="min-w-0 truncate">${label}</span>`, true) +
  `</div>`;

/** A toast of sonner's list as the plugin's `toast.success` shows it. */
const toast = (id: string, title: string) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster="">` +
  `<li data-sonner-toast="" data-type="success"><div data-icon=""><svg></svg></div>` +
  `<div data-content=""><div id="${id}" data-title="">${title}</div></div></li></ol></section>`;

// ---------------------------------------------------------------------------

/** The shipped translation of a template's English, its number filled in (one form). */
function templateOf(locale: DictionaryLocale, en: string, n: number): string {
  const entry = PATTERNS[locale].find((item) => item.en === en);
  if (entry === undefined) throw new Error(`${locale}: no template "${en}"`);
  return entry.text.replace("{n}", String(n));
}

/** The shipped translation of `word` in the markup `shape`. */
function wordOf(locale: DictionaryLocale, shape: string, word: string): string {
  const entry = CONTEXT[locale].find((item) => item.condition === "markup" && item.value === shape && item.en === word);
  if (entry === undefined) throw new Error(`${locale}: no "${word}" for ${shape}`);
  return entry.text;
}

/** Words of a person's that read like bb's keys and templates. */
const KEY = "Settings";
const LABEL = "Done";
const TEMPLATE = "#12 closed";

describe.each(REGISTRY)("the GitHub plugin's content in %s (#257)", (locale) => {
  it("reads like bb's labels and templates in the language: the cases are real", () => {
    const dictionary = dictionaryFor(locale);
    expect(dictionary[KEY]).toBeDefined();
    expect(dictionary[KEY]).not.toBe(KEY);
    expect(dictionary[LABEL]).toBeDefined();
    expect(dictionary[LABEL]).not.toBe(LABEL);
    expect(templateOf(locale, "#{n} closed", 12)).not.toBe(TEMPLATE);
  });

  it("keeps an item's title, its labels and its assignees in the list, bb's words beside them translated", () => {
    const dictionary = dictionaryFor(locale);
    start(locale, root(listRow({ title: TEMPLATE, label: LABEL, assignee: KEY })));
    expect(textOf("row-title")).toBe(TEMPLATE);
    expect(textOf("row-label")).toBe(LABEL);
    expect(byId("row-assignees").getAttribute("title")).toBe(KEY);
    expect(byId("row-assignees").querySelector("img")!.getAttribute("alt")).toBe(KEY);
    expect(textOf("row-start")).toBe(dictionary.Start ?? "Start");
  });

  it("keeps a title named like a key in the list and the picker", () => {
    start(locale, root(listRow({ title: KEY, label: KEY, assignee: LABEL })) + root(picker(LABEL)));
    expect(textOf("row-title")).toBe(KEY);
    expect(textOf("row-label")).toBe(KEY);
    expect(byId("row-assignees").getAttribute("title")).toBe(LABEL);
    expect(textOf("picker-title")).toBe(LABEL);
  });

  it("keeps an issue's title, author, commenter, assignee and label on its page; bb's headings translated", () => {
    const dictionary = dictionaryFor(locale);
    start(locale, root(issuePage({ title: KEY, author: LABEL, commenter: KEY, assignee: LABEL, label: KEY })));
    expect(byId("page-title").firstChild!.textContent).toBe(KEY);
    expect(textOf("page-title")).toBe(`${KEY} #12`);
    expect(textOf("author")).toBe(LABEL);
    expect(textOf("commenter")).toBe(KEY);
    expect(textOf("aside-assignee")).toBe(LABEL);
    expect(textOf("aside-label")).toBe(KEY);
    expect(textOf("assignees-heading")).toBe(dictionary.Assignees ?? "Assignees");
    expect(textOf("labels-heading")).toBe(dictionary.Labels ?? "Labels");
    expect(textOf("assignees-edit")).toBe(dictionary.Edit ?? "Edit");
    // The body's first line reads as one of bb's sentences, the login as written.
    expect(textOf("opened")).not.toContain("opened this issue");
    expect(textOf("opened").startsWith(LABEL)).toBe(true);
  });

  it("keeps a pull request's title, check, reviewer, branch, paths and label; bb's words beside them translated", () => {
    const dictionary = dictionaryFor(locale);
    start(
      locale,
      root(pullPage({ title: TEMPLATE, check: KEY, reviewer: LABEL, branch: KEY, path: "Settings", label: LABEL })),
    );
    expect(byId("pull-title").firstChild!.textContent).toBe(TEMPLATE);
    expect(textOf("check")).toBe(KEY);
    expect(textOf("activity-reviewer")).toBe(LABEL);
    expect(textOf("aside-reviewer")).toBe(LABEL);
    expect(textOf("branches")).toBe(`main ← ${KEY}`);
    expect(textOf("thread-path")).toBe("Settings");
    expect(textOf("file-path")).toBe("Settings");
    expect(textOf("pull-label")).toBe(LABEL);
    expect(textOf("checks-heading")).toBe(dictionary.Checks ?? "Checks");
    // The review's state after the reviewer is bb's word.
    expect(textOf("activity-state")).toBe(wordOf(locale, "github-review-state", "approved"));
    expect(textOf("aside-state")).toBe(wordOf(locale, "github-review-state", "approved"));
  });

  it("keeps the logins of the assignees' menu, bb's \" (you)\" after the viewer's translated", () => {
    const dictionary = dictionaryFor(locale);
    start(locale, root(assigneeMenu(KEY, LABEL)) + root(labelMenu(LABEL)));
    const viewer = byId("menu-viewer");
    expect(viewer.childNodes[0]!.textContent).toBe(KEY);
    expect(viewer.textContent).toBe(`${KEY} ${dictionary["(you)"] ?? "(you)"}`);
    expect(textOf("menu-other")).toBe(LABEL);
    expect(textOf("menu-heading")).toBe(dictionary.Assignees ?? "Assignees");
    expect(textOf("menu-label")).toBe(LABEL);
  });

  it("keeps a login that bb renders anew in the assignees' menu", async () => {
    const dictionary = dictionaryFor(locale);
    start(locale, root(assigneeMenu("alice", "bob")));
    const viewer = byId("menu-viewer");
    viewer.childNodes[0]!.textContent = KEY;
    byId("menu-other").firstChild!.textContent = LABEL;
    await settle();
    expect(viewer.textContent).toBe(`${KEY} ${dictionary["(you)"] ?? "(you)"}`);
    expect(textOf("menu-other")).toBe(LABEL);
  });

  it("translates the toast while a title of the same words stays as written", async () => {
    start(locale, root(listRow({ title: TEMPLATE, label: TEMPLATE, assignee: KEY })) + `<div id="host"></div>`);
    byId("host").innerHTML = toast("toast", TEMPLATE);
    await settle();
    expect(textOf("toast")).toBe(templateOf(locale, "#{n} closed", 12));
    expect(textOf("row-title")).toBe(TEMPLATE);
    expect(textOf("row-label")).toBe(TEMPLATE);
  });

  it("keeps titles, labels and logins that bb writes later", async () => {
    start(locale, root(listRow({ title: "first", label: "one", assignee: "alice" })) + root(picker("second")));
    byId("row-title").textContent = KEY;
    byId("row-label").textContent = LABEL;
    byId("picker-title").textContent = TEMPLATE;
    byId("row-assignees").setAttribute("title", KEY);
    await settle();
    expect(textOf("row-title")).toBe(KEY);
    expect(textOf("row-label")).toBe(LABEL);
    expect(textOf("picker-title")).toBe(TEMPLATE);
    expect(byId("row-assignees").getAttribute("title")).toBe(KEY);
  });

  it("keeps them against the user's entries, which still reach bb's words", () => {
    const user = { [KEY]: "[Settings]", [LABEL]: "[Done]", Labels: "[Labels]", "(you)": "[you]" };
    start(
      locale,
      root(listRow({ title: KEY, label: LABEL, assignee: KEY })) +
        root(issuePage({ title: LABEL, author: KEY, commenter: LABEL, assignee: KEY, label: LABEL })) +
        root(assigneeMenu(KEY, LABEL)),
      user,
    );
    expect(textOf("row-title")).toBe(KEY);
    expect(textOf("row-label")).toBe(LABEL);
    expect(byId("row-assignees").getAttribute("title")).toBe(KEY);
    expect(byId("page-title").firstChild!.textContent).toBe(LABEL);
    expect(textOf("author")).toBe(KEY);
    expect(textOf("aside-assignee")).toBe(KEY);
    expect(textOf("aside-label")).toBe(LABEL);
    expect(textOf("labels-heading")).toBe("[Labels]");
    expect(textOf("menu-viewer")).toBe(`${KEY} [you]`);
    expect(textOf("menu-other")).toBe(LABEL);
  });

  it("keeps a repository's name against the user's entries, bb's choices beside it translated", () => {
    const user = { "CI/CD": "[pipeline]", "Settings/Done": "[settings]", "alice_acme/tools": "[tools]" };
    const dictionary = dictionaryFor(locale, user);
    start(
      locale,
      root(crumbs("CI/CD") + picker(KEY, "Settings/Done") + repoSelect("CI/CD")) + root(crumbs("Settings/Done", true)),
      user,
    );
    expect(document.querySelectorAll("#crumb")[0]!.textContent).toBe("CI/CD · #12");
    expect(document.querySelectorAll("#crumb")[1]!.textContent).toBe("Settings/Done · #12");
    expect(textOf("picker-repo")).toBe("Settings/Done");
    expect(textOf("repo-trigger")).toBe("CI/CD");
    expect(textOf("option-repo")).toBe("CI/CD");
    expect(textOf("option-all")).toBe(dictionary["All repositories"] ?? "All repositories");
    expect(textOf("crumb-back")).toBe(dictionary["← Issues"] ?? "← Issues");
  });

  it("keeps a repository whose owner has an underscore, as the plugin takes it (extraRepos)", () => {
    const user = { "alice_acme/tools": "[tools]" };
    start(locale, root(repoSelect("alice_acme/tools") + crumbs("alice_acme/tools")), user);
    expect(textOf("repo-trigger")).toBe("alice_acme/tools");
    expect(textOf("option-repo")).toBe("alice_acme/tools");
    expect(textOf("crumb")).toBe("alice_acme/tools · #12");
  });

  it("gives the user's entry to the same words outside the plugin's places of a repository", () => {
    start(locale, root(`<p id="elsewhere">CI/CD</p>`) + `<span id="outside">CI/CD</span>`, { "CI/CD": "[pipeline]" });
    expect(textOf("elsewhere")).toBe("[pipeline]");
    expect(textOf("outside")).toBe("[pipeline]");
  });

  it("keeps a repository that bb chooses later in the select's trigger", async () => {
    const user = { "CI/CD": "[pipeline]" };
    start(locale, root(repoSelect("arzner/bb-plugin-i18n")), user);
    byId("repo-trigger").firstElementChild!.textContent = "CI/CD";
    byId("option-all").textContent = "CI/CD";
    await settle();
    expect(textOf("repo-trigger")).toBe("CI/CD");
    expect(textOf("option-all")).toBe("CI/CD");
  });

  it("translates the same words outside the plugin and in bb's own places of it", () => {
    const dictionary = dictionaryFor(locale);
    start(
      locale,
      root(listRow({ title: KEY, label: LABEL, assignee: KEY }), "gitlab") +
        root(`<h2 id="new-issue" class="text-lg font-semibold text-foreground">${KEY}</h2><span id="plain" class="min-w-0 flex-1">${KEY}</span>`),
    );
    expect(textOf("row-title")).toBe(dictionary[KEY]);
    expect(textOf("row-label")).toBe(dictionary[LABEL]);
    // bb's "New issue" heading and the list's "Title" header are no titles.
    expect(textOf("new-issue")).toBe(dictionary[KEY]);
    expect(textOf("plain")).toBe(dictionary[KEY]);
  });
});
