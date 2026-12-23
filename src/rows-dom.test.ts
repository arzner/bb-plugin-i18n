// @vitest-environment jsdom
/**
 * Row entries on a DOM: the shapes bb renders (a timeline row of spans with
 * spaces between them, a dialog sentence around a count), what is never
 * touched, and what happens when bb changes a row afterwards.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { compileContext } from "./context.js";
import { compilePluginNames } from "./plugin-names.js";
import { compileRows, type RowEntry } from "./rows.js";
import { Translator } from "./translator.js";

const A = "__BB_NODE_A__";
const B = "__BB_NODE_B__";
const C = "__BB_NODE_C__";
const FC = "__BB_FIXED_C__";

const ENTRIES: RowEntry[] = [
  { en: `${A}Waiting for approval ${B}to run ${FC}`, text: `${A}Ожидание одобрения ${B}на запуск ${FC}` },
  { en: `${A}Waiting for approval ${B}to use ${FC}`, text: `${A}Ожидание одобрения ${B}на использование ${FC}` },
  { en: `${A}Listed ${B}files in {name}`, text: `${A}Выведены ${B}файлы в {name}` },
  {
    en: `${A}Its ${B}{n} child thread ${C}will be deleted too.|${A}Its ${B}{n} child threads ${C}will be deleted too.`,
    text:
      `${A}Его ${B}{n} дочерний тред ${C}тоже будет удален.|` +
      `${A}Его ${B}{n} дочерних треда ${C}тоже будут удалены.|` +
      `${A}Его ${B}{n} дочерних тредов ${C}тоже будут удалены.`,
  },
];
const ZH: RowEntry[] = [
  { en: `${A}Waiting for approval ${B}to run ${FC}`, text: `${A}正在等待批准${B}以运行 ${FC}` },
  {
    en: `${A}Its ${B}{n} child thread ${C}will be deleted too.|${A}Its ${B}{n} child threads ${C}will be deleted too.`,
    text: `${A}该对话的 ${B}{n} 个子对话${C}也将被删除。`,
  },
];

const DICT = {
  "Waiting for approval": "Ожидание одобрения (отдельно)",
  Listed: "В списке",
  Read: "Читать",
  "This action cannot be undone.": "Это действие нельзя отменить.",
  Running: "Выполняется",
};

let root: HTMLElement;
let translator: Translator | null = null;

beforeEach(() => {
  document.body.innerHTML = "";
  root = document.createElement("div");
  document.body.append(root);
});

afterEach(() => {
  translator?.stop();
  translator = null;
});

function start(options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
  translator = new Translator({
    dictionary: DICT,
    rows: compileRows("ru", ENTRIES, { onInvalid: (error) => { throw error; } }),
    root,
    editorPlaceholders: [],
    ...options,
  });
  translator.start();
  return translator;
}

/** A timeline row as bb renders it: one span per segment, " " between them. */
function timelineRow(...segments: string[]): HTMLElement {
  const row = document.createElement("span");
  row.className = "inline-flex items-baseline gap-1";
  row.title = segments.join(" ");
  segments.forEach((segment, index) => {
    if (index > 0) row.append(document.createTextNode(" "));
    const span = document.createElement("span");
    span.textContent = segment;
    row.append(span);
  });
  root.append(row);
  return row;
}

/** The delete dialog's description: separate text nodes, the count in a span. */
function deleteDescription(count: string): HTMLElement {
  const p = document.createElement("p");
  const strong = document.createElement("span");
  strong.className = "font-semibold";
  strong.textContent = count;
  p.append("Its", " ", strong, " ", "will be deleted too.", " ", "This action cannot be undone.");
  root.append(p);
  return p;
}

/** Lets the observer see bb's changes, then processes them. */
async function settle(tr: Translator): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  tr.flush();
}

const texts = (element: Element) =>
  [...element.childNodes].map((node) => node.textContent);

describe("a timeline row", () => {
  it("is translated as one unit, the command kept", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls -la");
    start();
    expect(texts(row)).toEqual(["Ожидание одобрения", " ", "на запуск", " ", "ls -la"]);
    // The hint is a single string, left to the dictionary.
    expect(row.title).toBe("Waiting for approval to run ls -la");
  });

  it("wins over the exact key of a piece", () => {
    const row = timelineRow("Waiting for approval", "to use", "SandboxNetworkAccess");
    start();
    expect(row.textContent).toBe("Ожидание одобрения на использование SandboxNetworkAccess");
  });

  it("fills a placeholder slot with bb's value", () => {
    const row = timelineRow("Listed", "files in src/app");
    start();
    expect(texts(row)).toEqual(["Выведены", " ", "файлы в src/app"]);
  });

  it("keeps a fixed piece English even if it is a dictionary key", () => {
    const row = timelineRow("Waiting for approval", "to use", "Read");
    start();
    expect(row.textContent).toBe("Ожидание одобрения на использование Read");
  });

  it("keeps a value as bb wrote it, spaces and all (#118 review)", () => {
    const row = timelineRow("Listed", "files in ./a  b");
    start();
    expect(row.textContent).toBe("Выведены файлы в ./a  b");
  });

  it("leaves a placeholder piece the user translates to the user's entry (#118 review)", () => {
    const row = timelineRow("Listed", "files in src");
    start({
      dictionary: { ...DICT, "files in src": "файлы в src (мой)" },
      rows: compileRows("ru", ENTRIES, { overridden: { "files in src": "файлы в src (мой)" } }),
    });
    expect(row.textContent).toBe("В списке файлы в src (мой)");
  });

  it("leaves a row without an entry to the pieces' own keys", () => {
    const row = timelineRow("Waiting for approval", "to edit", "notes.md");
    start();
    expect(row.textContent).toBe("Ожидание одобрения (отдельно) to edit notes.md");
  });

  it("is translated when its pieces come in one by one", async () => {
    const row = timelineRow("Listed");
    const tr = start();
    expect(row.textContent).toBe("В списке");
    row.append(" ");
    const span = document.createElement("span");
    span.textContent = "files in .";
    row.append(span);
    await settle(tr);
    expect(row.textContent).toBe("Выведены файлы в .");
  });

  it("empties the spaces between pieces where the translation has none", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    start({ rows: compileRows("zh-CN", ZH) });
    expect(texts(row)).toEqual(["正在等待批准", "", "以运行", " ", "ls"]);
    translator!.stop();
    expect(texts(row)).toEqual(["Waiting for approval", " ", "to run", " ", "ls"]);
  });

  it("empties the space between pieces of a row bb puts back without the lock it had there (review 4)", async () => {
    const markup = (lock: string) =>
      `<span id="row"><span>Waiting for approval</span><i${lock}> </i><span>to run</span> <span>ls</span></span>`;
    root.innerHTML = markup(` translate="no"`);
    const tr = start({ rows: compileRows("zh-CN", ZH) });
    const row = document.getElementById("row")!;
    row.remove();
    await settle(tr);
    row.querySelector("i")!.removeAttribute("translate");
    root.append(row);
    await settle(tr);
    const late = row.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = markup("");
    const again = start({ rows: compileRows("zh-CN", ZH) });
    const first = document.getElementById("row")!.textContent;
    again.stop();
    translator = null;
    expect(first).toBe("正在等待批准以运行 ls");
    expect(late).toBe(first);
  });
});

describe("a dialog sentence", () => {
  it("is translated around the count, with the plural form of the number", () => {
    const p = deleteDescription("3 child threads");
    start();
    expect(p.textContent).toBe("Его 3 дочерних треда тоже будут удалены. Это действие нельзя отменить.");
  });

  it("also when the pieces carry their spaces", async () => {
    const p = document.createElement("p");
    p.innerHTML = `Its <span>1 child thread</span> will be deleted too. This action cannot be undone.`;
    root.append(p);
    start();
    // "will be deleted too. This action cannot be undone." is one node here:
    // no entry has that piece, so the row does not match.
    expect(p.textContent).toBe("Its 1 child thread will be deleted too. This action cannot be undone.");
    p.innerHTML = `Its <span>1 child thread</span> will be deleted too.`;
    await settle(translator!);
    expect(p.textContent).toBe("Его 1 дочерний тред тоже будет удален.");
  });

  it("glues Chinese pieces and keeps the space before a number", () => {
    const p = deleteDescription("2 child threads");
    start({ rows: compileRows("zh-CN", ZH) });
    expect(texts(p).slice(0, 5)).toEqual(["该对话的", " ", "2 个子对话", "", "也将被删除。"]);
  });

  it("is found from any of its pieces", () => {
    const p = deleteDescription("1 child thread");
    const tr = start();
    tr.stop();
    // Only the count is new to the translator: it finds the row from there.
    tr.start();
    expect(p.textContent).toContain("Его 1 дочерний тред тоже будет удален.");
  });
});

describe("what a row never touches", () => {
  it("a protected piece in a translated slot", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    row.children[1]!.setAttribute("data-bb-i18n-skip", "");
    start();
    expect(row.textContent).toBe("Ожидание одобрения (отдельно) to run ls");
  });

  it("a row inside the conversation", () => {
    const column = document.createElement("div");
    column.setAttribute("data-message-column", "");
    root.append(column);
    const row = timelineRow("Waiting for approval", "to run", "ls");
    column.append(row);
    start();
    expect(row.textContent).toBe("Waiting for approval to run ls");
  });

  it("a piece under translate=\"no\", and gives the row back when it moves there", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls");
    row.setAttribute("translate", "no");
    // bb re-renders the row inside the untranslated area.
    root.append(row);
    await settle(tr);
    expect(row.textContent).toBe("Waiting for approval to run ls");
  });

  it("a row bb moves into a protected area gets its English back, and is a row again outside (#107)", async () => {
    const skip = document.createElement("div");
    skip.setAttribute("data-bb-i18n-skip", "");
    root.append(skip);
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    expect(texts(row)).toEqual(["Ожидание одобрения", " ", "на запуск", " ", "ls"]);
    skip.append(row);
    await settle(tr);
    expect(texts(row)).toEqual(["Waiting for approval", " ", "to run", " ", "ls"]);
    root.append(row);
    await settle(tr);
    expect(texts(row)).toEqual(["Ожидание одобрения", " ", "на запуск", " ", "ls"]);
  });

  it("a plugin name where bb shows the plugin", () => {
    const link = document.createElement("a");
    link.href = "/plugins/listed";
    root.append(link);
    const row = timelineRow("Listed", "files in .");
    link.append(row);
    start({
      pluginNames: compilePluginNames([{ name: "Listed", ids: ["listed"], descriptions: [] }]),
    });
    expect(row.textContent).toBe("Listed files in .");
  });

  it("a fixed piece in a protected subtree stays a fixed piece", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const code = document.createElement("code");
    code.textContent = "ls";
    row.lastElementChild!.replaceChildren(code);
    start();
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls");
  });

  it("whitespace in a protected element between two pieces (#118 review)", () => {
    const row = document.createElement("span");
    const first = document.createElement("span");
    first.textContent = "Waiting for approval";
    const code = document.createElement("code");
    code.textContent = "   ";
    const second = document.createElement("span");
    second.textContent = "to run";
    const third = document.createElement("span");
    third.textContent = "ls";
    row.append(first, code, second, " ", third);
    root.append(row);
    start({ rows: compileRows("zh-CN", ZH) });
    expect(code.textContent).toBe("   ");
    expect(row.textContent).toBe("正在等待批准   以运行 ls");
  });

  it("a button next to a paragraph that holds the row's words (#118 review)", () => {
    const box = document.createElement("div");
    const p = document.createElement("p");
    p.append("Waiting for approval", " ", "to run");
    const button = document.createElement("button");
    button.textContent = "Read";
    box.append(p, button);
    root.append(box);
    start();
    expect(button.textContent).toBe("Читать");
    expect(p.textContent).toBe("Ожидание одобрения (отдельно) to run");
  });

  it("text that only looks like a row elsewhere on the page", () => {
    root.innerHTML = `<ul>${Array.from({ length: 20 }, (_, index) => `<li>item ${index}</li>`).join("")}<li>Listed</li><li>files in .</li></ul>`;
    start();
    expect(root.textContent).toContain("В спискеfiles in .");
  });
});

/**
 * A row and the controls bb renders (#164): a button, a link, an item of a
 * list or a menu, a tab is one label. A row's translated piece in one has
 * the whole row in it; a value in a control of its own still completes the
 * row around it.
 */
describe("a row and the controls bb renders (#164)", () => {
  const PIECES = ["Waiting for approval", "to run", "ls"];
  const ALONE = ["Ожидание одобрения (отдельно)", "to run", "ls"];
  const shown = () => [...root.querySelectorAll("#list span")].map((span) => span.textContent);

  it.each([
    ["buttons", "button", ' type="button"'],
    ["links", "a", ' href="/x"'],
    ["elements with a button's role", "div", ' role="button"'],
    ["elements with a link's role", "div", ' role="link"'],
    ["options", "div", ' role="option"'],
    ["menu items", "div", ' role="menuitem"'],
    ["checkbox menu items", "div", ' role="menuitemcheckbox"'],
    ["radio menu items", "div", ' role="menuitemradio"'],
    ["tabs", "div", ' role="tab"'],
    ["tree items", "div", ' role="treeitem"'],
    ["checkboxes", "div", ' role="checkbox"'],
    ["radio cards", "div", ' role="radio"'],
    ["switches", "div", ' role="switch"'],
  ])("never takes its pieces from %s side by side", (_, tag, attributes) => {
    root.innerHTML = `<div id="list">${PIECES.map((text) => `<${tag}${attributes}><span>${text}</span></${tag}>`).join("")}</div>`;
    start();
    expect(shown()).toEqual(ALONE);
  });

  it("translates a row one control holds whole", () => {
    root.innerHTML = `<div id="list"><button type="button"><span>Waiting for approval</span> <span>to run</span> <span>ls</span></button></div>`;
    start();
    expect(shown()).toEqual(["Ожидание одобрения", "на запуск", "ls"]);
  });

  it.each([
    ["a link", `<a href="/x"><span>ls</span></a>`],
    ["a button", `<button type="button"><span>ls</span></button>`],
  ])("takes a value in %s of its own", (_, value) => {
    root.innerHTML = `<div><span id="list"><span>Waiting for approval</span> <span>to run</span> ${value}</span></div>`;
    start();
    expect(shown()).toEqual(["Ожидание одобрения", "на запуск", "ls"]);
  });

  it("leaves a row whose translated piece is in a control that does not hold the row", () => {
    root.innerHTML = `<div><span id="list"><a href="/x"><span>Waiting for approval</span></a> <span>to run</span> <span>ls</span></span></div>`;
    start();
    expect(shown()).toEqual(ALONE);
  });

  it("reads a link without an address as no control", () => {
    root.innerHTML = `<div><span id="list"><a><span>Waiting for approval</span></a> <span>to run</span> <span>ls</span></span></div>`;
    start();
    expect(shown()).toEqual(["Ожидание одобрения", "на запуск", "ls"]);
  });

  it.each([
    ["gives a link its address", `<a id="x">`, "</a>", (x: Element) => x.setAttribute("href", "/x")],
    ["takes a link's address away", `<a id="x" href="/x">`, "</a>", (x: Element) => x.removeAttribute("href")],
    ["gives an element a control's role", `<span id="x">`, "</span>", (x: Element) => x.setAttribute("role", "button")],
    ["takes a control's role away", `<span id="x" role="button">`, "</span>", (x: Element) => x.removeAttribute("role")],
    ["turns a control's role into another control's", `<span id="x" role="button">`, "</span>", (x: Element) => x.setAttribute("role", "option")],
    [
      "gives a link its address and a link's role at once",
      `<a id="x">`,
      "</a>",
      (x: Element) => {
        x.setAttribute("href", "/x");
        x.setAttribute("role", "link");
      },
    ],
    [
      "takes a link's address and its role away at once",
      `<a id="x" href="/x" role="link">`,
      "</a>",
      (x: Element) => {
        x.removeAttribute("role");
        x.removeAttribute("href");
      },
    ],
  ])("reads the row again as on a first render when bb %s around a translated piece", async (_, open, close, change) => {
    const build = () =>
      void (root.innerHTML = `<div><span id="list">${open}<span>Waiting for approval</span>${close} <span>to run</span> <span>ls</span></span></div>`);
    const { late, first } = await lateAndFirst(() => start(), build, () => change(document.getElementById("x")!));
    expect(late).toEqual(first);
  });

  it("does not join a button bb adds beside a row word's button later, as on a first render", async () => {
    const button = (text: string) => `<button type="button"><span>${text}</span></button>`;
    const build = () => void (root.innerHTML = `<div id="list">${button(PIECES[0]!)}${button(PIECES[1]!)}</div>`);
    const { late, first } = await lateAndFirst(() => start(), build, () => {
      document.getElementById("list")!.insertAdjacentHTML("beforeend", button(PIECES[2]!));
    });
    expect(first).toEqual(ALONE);
    expect(late).toEqual(first);
  });
});

describe("restoring and bb's later changes", () => {
  it("restores every piece when translation is turned off", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const p = deleteDescription("3 child threads");
    const tr = start();
    tr.stop();
    expect(texts(row)).toEqual(["Waiting for approval", " ", "to run", " ", "ls"]);
    expect(texts(p)).toEqual(["Its", " ", "3 child threads", " ", "will be deleted too.", " ", "This action cannot be undone."]);
  });

  it("restores the English bb wrote last after it reused a row", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    // bb reuses the spans for the next state of the same command.
    const [first, second] = [row.children[0]!, row.children[1]!];
    first.firstChild!.textContent = "Waiting for approval";
    second.firstChild!.textContent = "to use";
    row.children[2]!.textContent = "Read";
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения на использование Read");
    tr.stop();
    expect(row.textContent).toBe("Waiting for approval to use Read");
  });

  it("dissolves a row whose piece bb changes, and translates the pieces again", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    // The command runs now: bb writes "Running" and the command into the first spans.
    row.children[0]!.firstChild!.textContent = "Running";
    row.children[1]!.firstChild!.textContent = "ls";
    // React removes the third segment with the space before it.
    row.lastElementChild!.previousSibling!.remove();
    row.lastElementChild!.remove();
    await settle(tr);
    expect(row.textContent).toBe("Выполняется ls");
    tr.stop();
    expect(row.textContent).toBe("Running ls");
  });

  it("dissolves a row whose piece no longer matches, leaving the others to their own keys", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    row.children[1]!.firstChild!.textContent = "to edit";
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения (отдельно) to edit ls");
    tr.stop();
    expect(row.textContent).toBe("Waiting for approval to edit ls");
  });

  it("follows a new count with its plural form", async () => {
    const p = deleteDescription("1 child thread");
    const tr = start();
    expect(p.textContent).toContain("Его 1 дочерний тред тоже будет удален.");
    p.querySelector("span")!.firstChild!.textContent = "5 child threads";
    await settle(tr);
    expect(p.textContent).toContain("Его 5 дочерних тредов тоже будут удалены.");
    tr.stop();
    expect(p.textContent).toBe("Its 5 child threads will be deleted too. This action cannot be undone.");
  });

  it("keeps the row when bb changes the fixed piece", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    row.children[2]!.firstChild!.textContent = "Read";
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения на запуск Read");
  });

  it("takes in a fixed piece that bb renders as a new node (#118 review)", async () => {
    const row = timelineRow("Waiting for approval", "to use", "Bash");
    const tr = start();
    expect(row.textContent).toBe("Ожидание одобрения на использование Bash");
    // React replaces the text node of the tool with a new one.
    row.children[2]!.replaceChildren(document.createTextNode("Read"));
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения на использование Read");
    tr.stop();
    expect(row.textContent).toBe("Waiting for approval to use Read");
  });

  it("follows a count that bb renders as a new node (#118 review)", async () => {
    const p = deleteDescription("3 child threads");
    const tr = start();
    expect(p.textContent).toContain("Его 3 дочерних треда тоже будут удалены.");
    p.querySelector("span")!.replaceChildren(document.createTextNode("5 child threads"));
    await settle(tr);
    expect(p.textContent).toContain("Его 5 дочерних тредов тоже будут удалены.");
    tr.stop();
    expect(p.textContent).toBe("Its 5 child threads will be deleted too. This action cannot be undone.");
  });

  it("gives the other pieces back when bb removes a piece", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    row.children[1]!.remove();
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения (отдельно)  ls");
  });

  it("reads a row again when bb adds a node to it, and keeps it when it still matches", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    row.append(" ");
    const span = document.createElement("span");
    span.textContent = "2m";
    row.append(span);
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls 2m");
    tr.stop();
    expect(row.textContent).toBe("Waiting for approval to run ls 2m");
  });

  it("switches language in place", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    start();
    translator!.stop();
    translator = new Translator({ dictionary: {}, rows: compileRows("zh-CN", ZH), root, editorPlaceholders: [] });
    translator.start();
    expect(row.textContent).toBe("正在等待批准以运行 ls");
    translator.stop();
    expect(texts(row)).toEqual(["Waiting for approval", " ", "to run", " ", "ls"]);
  });

  it("never shows a marker", () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const p = deleteDescription("2 child threads");
    start();
    expect(`${row.textContent}${p.textContent}`).not.toMatch(/__BB_|_BB_/);
  });
});

/**
 * A row whose last slot is the element right after the element of its other
 * pieces (#189): the coordinator's "Sent to" in its own span, then the
 * recipient's thread link, as bb 0.52 renders it in a thread's timeline.
 */
describe("a row with a trailing sibling (#189)", () => {
  const FB = "__BB_FIXED_B__";
  const SENT: RowEntry = { en: `${A}Sent to ${FB}`, text: `${A}Отправлено в тред ${FB}`, trailingSibling: true };
  const SENT_JA: RowEntry = { en: `${A}Sent to ${FB}`, text: `${A}送信先：${FB}`, trailingSibling: true };
  /** The same shape without the flag: what every other row is. */
  const UNFLAGGED: RowEntry = { en: `${A}Sent to ${FB}`, text: `${A}Отправлено в тред ${FB}` };

  function startWith(entries: RowEntry[], locale = "ru") {
    return start({ rows: compileRows(locale, entries, { onInvalid: (error) => { throw error; } }) });
  }

  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  /** The recipient's link: a thread mention, its icon, then the title. */
  const mention = (title: string) =>
    `<a id="to" data-prompt-mention="true" title="Thread: ${escape(title)}" href="/projects/p1/threads/t1">` +
    `<svg aria-hidden="true"></svg><span>${escape(title)}</span></a>`;
  /** bb's markup of the row; `between` replaces the space between the two parts. */
  function sentTo(title: string, { link = mention(title), between = " " } = {}) {
    root.innerHTML =
      `<div><span><span><svg aria-hidden="true"></svg><span id="row" title="Sent to ${escape(title)}">` +
      `<span id="words">Sent to</span>${between}${link}</span></span></span></div>`;
    return { row: document.getElementById("row")!, words: document.getElementById("words")! };
  }

  it("translates \"Sent to\" and keeps the recipient's title as written", () => {
    const { row, words } = sentTo("Coordinator");
    startWith([SENT]);
    expect(words.textContent).toBe("Отправлено в тред");
    expect(document.getElementById("to")!.textContent).toBe("Coordinator");
    expect(row.textContent).toBe("Отправлено в тред Coordinator");
    expect(row.getAttribute("title")).toBe("Sent to Coordinator");
  });

  it("glues the slot to the title where the translation has no space before it", () => {
    const { row } = sentTo("Coordinator");
    startWith([SENT_JA], "ja");
    expect(row.textContent).toBe("送信先：Coordinator");
  });

  it.each([
    // A title that is a dictionary key, and one that is bb's whole row.
    "Running",
    "Sent to",
    "Sent to Bob",
    "Waiting for approval",
    "  spaced  title ",
  ])("keeps the recipient %j byte for byte", (title) => {
    const { words } = sentTo(title);
    startWith([SENT, ...ENTRIES]);
    expect(words.textContent).toBe("Отправлено в тред");
    expect(document.querySelector("#to > span")!.textContent).toBe(title);
  });


  it("puts the English back on stop and follows a renamed recipient", async () => {
    const { row } = sentTo("Coordinator");
    const instance = startWith([SENT]);
    document.querySelector("#to > span")!.textContent = "Lead";
    await settle(instance);
    expect(row.textContent).toBe("Отправлено в тред Lead");
    instance.stop();
    translator = null;
    expect(row.textContent).toBe("Sent to Lead");
  });

  describe("refuses everything else from outside the row's element", () => {
    it("the same shape without the flag", () => {
      const { row } = sentTo("Coordinator");
      startWith([UNFLAGGED]);
      expect(row.textContent).toBe("Sent to Coordinator");
    });

    it("an element that is not the next one", () => {
      const { row } = sentTo("Coordinator", { between: ` <span id="gap"><svg aria-hidden="true"></svg></span> ` });
      startWith([SENT]);
      expect(row.textContent).toBe("Sent to  Coordinator");
    });

    it("text between the two elements", () => {
      const { row } = sentTo("Coordinator", { between: " → " });
      startWith([SENT]);
      expect(row.textContent).toBe("Sent to → Coordinator");
    });

    it("a next element with more than the one piece", () => {
      const { row } = sentTo("Coordinator", {
        link: `<a id="to" data-prompt-mention="true" href="/t/1"><span>Coord</span><span>inator</span></a>`,
      });
      startWith([SENT]);
      expect(row.textContent).toBe("Sent to Coordinator");
    });

    it("a next element that is no name kept as written: a link, a label with its own entry", () => {
      const { row } = sentTo("Running", { link: `<a id="to" href="/t/1"><span>Running</span></a>` });
      startWith([SENT]);
      expect(row.textContent).toBe("Sent to Выполняется");
    });

    it("a next element that is not beside the row's own, but further up", () => {
      root.innerHTML = `<div><span><span><span id="words">Sent to</span></span></span> ${mention("Coordinator")}</div>`;
      startWith([SENT]);
      expect(document.getElementById("words")!.textContent).toBe("Sent to");
    });

    it("a row without the flag in the same shape: a paragraph and the element after it", () => {
      root.innerHTML =
        `<div><span id="left"><span>Waiting for approval</span> <span>to run</span></span> <code id="cmd">ls -la</code></div>`;
      startWith([SENT, ...ENTRIES]);
      expect(document.getElementById("left")!.textContent).toBe("Ожидание одобрения (отдельно) to run");
      expect(document.getElementById("cmd")!.textContent).toBe("ls -la");
    });

    it("the button next to a paragraph with the row's words, the flag loaded too (#118 review)", () => {
      const box = document.createElement("div");
      const p = document.createElement("p");
      p.append("Sent to");
      const button = document.createElement("button");
      button.textContent = "Read";
      box.append(p, " ", button);
      root.append(box);
      startWith([SENT, ...ENTRIES]);
      // The row's own shape, but the button is a label of its own, no name.
      expect(p.textContent).toBe("Sent to");
      expect(button.textContent).toBe("Читать");
    });
  });
});

/**
 * A row with a piece the user's own entries translate (#171): the user's
 * word wins for that piece, the other pieces read as labels of their own,
 * and the row's fixed slots keep their values as bb wrote them, also one
 * that is a key of the dictionary or of the user's own entries.
 */
describe("a row with a piece the user translates (#171)", () => {
  const COPY: RowEntry = {
    en: "__BB_NODE_A__Copy __BB_FIXED_B__ __BB_NODE_C__to __BB_FIXED_D__",
    text: "__BB_NODE_A__Скопировать __BB_FIXED_B__ __BB_NODE_C__в __BB_FIXED_D__",
  };
  const COPY_DICT = { ...DICT, Copy: "Копировать", Settings: "Настройки", Desktop: "Рабочий стол" };
  const MINE = { Copy: "Скопировать (моё)" };

  /** "Copy <from> to <to>": text nodes of one paragraph, as a dialog sentence. */
  function copySentence(from: string, to: string): HTMLElement {
    const p = document.createElement("p");
    p.append("Copy ", from, " to ", to);
    root.append(p);
    return p;
  }

  function startMine(user: Readonly<Record<string, string>> = MINE, entries: RowEntry[] = [COPY, ...ENTRIES]) {
    return start({
      dictionary: { ...COPY_DICT, ...user },
      rows: compileRows("ru", entries, { overridden: user, onInvalid: (error) => { throw error; } }),
      userEntries: user,
    });
  }

  it("is translated as a whole without the user's entry", () => {
    const p = copySentence("Settings", "Desktop");
    start({ dictionary: COPY_DICT, rows: compileRows("ru", [COPY]) });
    expect(texts(p)).toEqual(["Скопировать ", "Settings", " в ", "Desktop"]);
  });

  it("shows the user's word for the piece and keeps every fixed slot, also one that is a key", () => {
    const p = copySentence("Settings", "Desktop");
    startMine();
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Settings", " to ", "Desktop"]);
  });

  it("keeps a fixed slot that reads as the user's own key", () => {
    const p = copySentence("Copy", "Copy");
    startMine();
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Copy", " to ", "Copy"]);
  });

  it("keeps a user's entry that keeps the piece English, and the values", () => {
    const p = copySentence("Settings", "Desktop");
    startMine({ Copy: "Copy" });
    expect(texts(p)).toEqual(["Copy ", "Settings", " to ", "Desktop"]);
  });

  it("translates the other pieces by their own keys, the user's included", () => {
    const p = copySentence("Settings", "Desktop");
    startMine({ ...MINE, to: "на" });
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Settings", " на ", "Desktop"]);
  });

  it("keeps bb's spaces between the pieces where the row's translation has none", () => {
    const row = timelineRow("Waiting for approval", "to run", "Settings");
    start({
      dictionary: { ...COPY_DICT, "Waiting for approval": "等待批准" },
      rows: compileRows("zh-CN", ZH, { overridden: { "Waiting for approval": "等待批准" } }),
      userEntries: { "Waiting for approval": "等待批准" },
    });
    expect(texts(row)).toEqual(["等待批准", " ", "to run", " ", "Settings"]);
  });

  it("leaves rows without the user's piece whole", () => {
    const approval = timelineRow("Waiting for approval", "to run", "Settings");
    const p = copySentence("Settings", "Desktop");
    startMine();
    expect(texts(approval)).toEqual(["Ожидание одобрения", " ", "на запуск", " ", "Settings"]);
    expect(texts(p)[1]).toBe("Settings");
  });

  it("gives a value translated alone its English back when the row comes together", async () => {
    const p = document.createElement("p");
    p.append("Settings");
    root.append(p);
    const tr = startMine();
    expect(texts(p)).toEqual(["Настройки"]);
    p.prepend("Copy ");
    p.append(" to ", "Desktop");
    await settle(tr);
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Settings", " to ", "Desktop"]);
  });

  it("holds while bb changes a value, and dissolves when bb changes a piece of its words", async () => {
    const p = copySentence("Settings", "Desktop");
    const tr = startMine();
    p.childNodes[1]!.textContent = "Desktop";
    await settle(tr);
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Desktop", " to ", "Desktop"]);
    p.childNodes[0]!.textContent = "Move ";
    await settle(tr);
    // No row reads "Move <from> to <to>": each piece is a label of its own.
    expect(texts(p)).toEqual(["Move ", "Рабочий стол", " to ", "Рабочий стол"]);
  });

  it("restores bb's text when translation is turned off", () => {
    const p = copySentence("Settings", "Desktop");
    const tr = startMine();
    tr.stop();
    translator = null;
    expect(texts(p)).toEqual(["Copy ", "Settings", " to ", "Desktop"]);
  });

  it("reads a row without a fixed slot piece by piece too: a neighbour row takes none of its pieces", () => {
    const branch: RowEntry = { en: `${A}New ${B}branch`, text: `${A}Новая ${B}ветка` };
    const assigned: RowEntry = { en: "__BB_FIXED_A__ __BB_NODE_B__assigned to", text: "__BB_FIXED_A__ __BB_NODE_B__назначена" };
    const dictionary = { ...COPY_DICT, New: "Новый", branch: "ветвь", "assigned to": "назначено" };
    const shown = (user: Readonly<Record<string, string>>) => {
      root.replaceChildren();
      const p = document.createElement("p");
      p.append("New", " ", "branch", " ", "assigned to");
      root.append(p);
      const tr = start({
        dictionary: { ...dictionary, ...user },
        rows: compileRows("ru", [branch, assigned], { overridden: user }),
        userEntries: user,
      });
      const result = texts(p);
      tr.stop();
      translator = null;
      return result;
    };
    // Without the user's entry "New branch" holds "branch", so "assigned to" is no row.
    expect(shown({})).toEqual(["Новая", " ", "ветка", " ", "назначено"]);
    expect(shown({ New: "Новая (моё)" })).toEqual(["Новая (моё)", " ", "ветвь", " ", "назначено"]);
  });

  it("reads a piece again where its translation depends on the place", async () => {
    const dialog = document.createElement("div");
    const p = copySentence("Settings", "Desktop");
    dialog.append(p);
    root.append(dialog);
    const context = compileContext([{ en: "to", text: "в папку", condition: "ancestorAriaLabel", value: "Folders" }]);
    const again = start({
      dictionary: { ...COPY_DICT, ...MINE },
      rows: compileRows("ru", [COPY], { overridden: MINE }),
      userEntries: MINE,
      context,
    });
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Settings", " to ", "Desktop"]);
    dialog.setAttribute("aria-label", "Folders");
    await settle(again);
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Settings", " в папку ", "Desktop"]);
    dialog.removeAttribute("aria-label");
    await settle(again);
    expect(texts(p)).toEqual(["Скопировать (моё) ", "Settings", " to ", "Desktop"]);
  });
});

/**
 * A row read piece by piece beside other rows: it takes the pieces the row
 * takes without the user's entries, so rows meet as they do without them,
 * also as bb changes them, and a row the page never shows takes nothing
 * from it (#171 review).
 */
describe("a row read piece by piece beside other rows (#171)", () => {
  const OPEN: RowEntry = {
    en: "__BB_NODE_A__Open __BB_FIXED_B__ __BB_NODE_C__and discard your unsaved changes?",
    text: "__BB_NODE_A__Открыть __BB_FIXED_B__ __BB_NODE_C__и отбросить несохранённые изменения?",
  };
  const SENT: RowEntry = { en: "__BB_NODE_A__Sent to __BB_FIXED_B__", text: "__BB_NODE_A__Отправлено в тред __BB_FIXED_B__", trailingSibling: true };
  const BRANCH: RowEntry = { en: `${A}New ${B}branch`, text: `${A}Новая ${B}ветка` };
  const ROWS_DICT = { ...DICT, Open: "Открыть", Settings: "Настройки", "Sent to": "Отправлено" };
  const REST = " and discard your unsaved changes?";

  function startWith(user: Readonly<Record<string, string>>) {
    return start({
      dictionary: { ...ROWS_DICT, ...user },
      rows: compileRows("ru", [OPEN, SENT, BRANCH, ...ENTRIES], { overridden: user, onInvalid: (error) => { throw error; } }),
      userEntries: user,
    });
  }

  it("keeps the value of a row read piece by piece next to a whole row the page never shows", () => {
    // "Sent to" + "Open" would be a row only with a mention after "Sent to"'s span.
    const p = document.createElement("p");
    const sent = document.createElement("span");
    sent.textContent = "Sent to";
    p.append(sent, "Open ", "Settings", REST);
    root.append(p);
    startWith({ Open: "Раскрыть" });
    expect(texts(p)).toEqual(["Отправлено", "Раскрыть ", "Settings", REST]);
  });

  it("takes the pieces the row takes without the user's entries, also as bb changes its value", async () => {
    const user = { "Waiting for approval": "Жду" };
    const row = timelineRow("Waiting for approval", "to run", "Settings", "branch");
    const tr = startWith(user);
    expect(texts(row)).toEqual(["Жду", " ", "to run", " ", "Settings", " ", "branch"]);
    row.querySelectorAll("span")[2]!.firstChild!.textContent = "New";
    await settle(tr);
    // "New" stays the command of "to run", as in the row without the user's entry.
    expect(texts(row)).toEqual(["Жду", " ", "to run", " ", "New", " ", "branch"]);
    tr.stop();
    translator = null;
    root.replaceChildren();
    const first = timelineRow("Waiting for approval", "to run", "New", "branch");
    startWith(user);
    expect(texts(first)).toEqual(["Жду", " ", "to run", " ", "New", " ", "branch"]);
    translator!.stop();
    translator = null;
    expect(texts(first)).toEqual(["Waiting for approval", " ", "to run", " ", "New", " ", "branch"]);
    startWith({});
    expect(texts(first)).toEqual(["Ожидание одобрения", " ", "на запуск", " ", "New", " ", "branch"]);
  });

  it("holds its fixed value as bb changes it", async () => {
    const user = { "Waiting for approval": "Жду" };
    const row = timelineRow("Waiting for approval", "to run", "Settings");
    const tr = startWith(user);
    row.querySelectorAll("span")[2]!.firstChild!.textContent = "Open";
    await settle(tr);
    expect(texts(row)).toEqual(["Жду", " ", "to run", " ", "Open"]);
    tr.stop();
    translator = null;
    expect(texts(row)).toEqual(["Waiting for approval", " ", "to run", " ", "Open"]);
  });
});

/**
 * Builds a page with `build`, lets bb change it (`change`) once with the
 * translator running and once before it starts: the texts of the page,
 * in order, after each. A row must read the same both ways (#227, #228).
 */
async function lateAndFirst(
  begin: () => Translator,
  build: () => void,
  change: () => void,
): Promise<{ late: (string | null)[]; first: (string | null)[]; english: (string | null)[] }> {
  const all = () => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found: (string | null)[] = [];
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      // An icon's title is never a piece.
      if (node.parentElement?.closest("svg") == null) found.push(node.textContent);
    }
    return found;
  };
  root.replaceChildren();
  build();
  const tr = begin();
  change();
  await settle(tr);
  const late = all();
  tr.stop();
  translator = null;
  const english = all();
  root.replaceChildren();
  build();
  change();
  const again = begin();
  const first = all();
  again.stop();
  translator = null;
  return { late, first, english };
}

/**
 * A row's value that bb renders after the row's words (#227): filled into
 * an empty text, added as a text or an element, nested in several, next to
 * an icon's title, and a value with no translation of its own or one kept
 * as written. It joins the row as on a first render, with the user's word
 * for a piece and without it.
 */
describe("a value that comes after its row's words (#227)", () => {
  const OPEN: RowEntry = {
    en: "__BB_NODE_A__Open __BB_FIXED_B__ __BB_NODE_C__and discard your unsaved changes?",
    text: "__BB_NODE_A__Открыть __BB_FIXED_B__ __BB_NODE_C__и отбросить несохранённые изменения?",
  };
  const SENT: RowEntry = { en: "__BB_NODE_A__Sent to __BB_FIXED_B__", text: "__BB_NODE_A__Отправлено в тред __BB_FIXED_B__", trailingSibling: true };
  const BRANCH: RowEntry = { en: `${A}New ${B}branch`, text: `${A}Новая ${B}ветка` };
  const ASSIGNED: RowEntry = { en: `__BB_FIXED_A__ ${B}assigned to ${C}parent`, text: `__BB_FIXED_A__ ${B}назначен ${C}родителю` };
  const ROWS_DICT = { ...DICT, Open: "Открыть", Settings: "Настройки", "Sent to": "Отправлено", New: "Новый", File: "Файл" };
  const REST = " and discard your unsaved changes?";

  const begin = (user?: Readonly<Record<string, string>>) => () =>
    start({
      dictionary: { ...ROWS_DICT, ...user },
      rows: compileRows("ru", [OPEN, SENT, BRANCH, ASSIGNED, ...ENTRIES], {
        overridden: user,
        onInvalid: (error) => {
          throw error;
        },
      }),
      userEntries: user ?? null,
    });

  /** The Monaco prompt's paragraph, `value` where the file goes. */
  function prompt(...value: (string | Node)[]): HTMLElement {
    const p = document.createElement("p");
    p.append("Open ", ...value, REST);
    root.append(p);
    return p;
  }

  const nested = (depth: number, text: string) => {
    const outer = document.createElement("span");
    let inner = outer;
    for (let level = 1; level < depth; level += 1) inner = inner.appendChild(document.createElement("span"));
    inner.append(text);
    return outer;
  };

  /** Where bb puts the file's name in the prompt later. */
  const shapes: [string, () => void, (name: string) => void][] = [
    ["filled into an empty text", () => void prompt(""), (name) => (root.querySelector("p")!.childNodes[1]!.textContent = name)],
    ["added as a text between the words", () => void prompt(), (name) => root.querySelector("p")!.insertBefore(document.createTextNode(name), root.querySelector("p")!.childNodes[1]!)],
    ["added in an element", () => void prompt(), (name) => root.querySelector("p")!.insertBefore(nested(1, name), root.querySelector("p")!.childNodes[1]!)],
    ["added inside three elements", () => void prompt(), (name) => root.querySelector("p")!.insertBefore(nested(3, name), root.querySelector("p")!.childNodes[1]!)],
    [
      "added beside an icon's title",
      () => void prompt(),
      (name) => {
        const span = document.createElement("span");
        span.innerHTML = `<svg aria-hidden="true"><title>File</title></svg>`;
        span.append(name);
        root.querySelector("p")!.insertBefore(span, root.querySelector("p")!.childNodes[1]!);
      },
    ],
    ["filled into an empty text three elements down", () => void prompt(nested(3, "")), (name) => (root.querySelector("p span span span")!.firstChild!.textContent = name)],
    ["added into an empty element three elements down", () => void prompt(nested(3, "")), (name) => root.querySelector("p span span span")!.replaceChildren(name)],
  ];
  const users: [string, Readonly<Record<string, string>> | undefined][] = [
    ["without user entries", undefined],
    ["with the user's word for a piece", { Open: "Раскрыть" }],
  ];

  describe.each(users)("%s", (_, user) => {
    it.each(shapes)("joins a file name %s, as on a first render", async (_, build, fill) => {
      for (const name of ["other.txt", "Settings", "Open"]) {
        const { late, first, english } = await lateAndFirst(begin(user), build, () => fill(name));
        expect(late, name).toEqual(first);
        // The row came together: the file as written, the words translated.
        expect(late, name).toContain(name);
        expect(late.join(""), name).toContain(user === undefined ? "Открыть " : "Раскрыть ");
        expect(late.join(""), name).not.toContain("Настройки");
        expect(english.join(""), name).toBe(`Open ${name}${REST}`);
      }
    });
  });

  describe.each(users)("\"Sent to\" and a mention that comes later, %s", (_, user) => {
    const row = () => {
      const outer = document.createElement("div");
      outer.innerHTML = `<span><span id="row" title="Sent to Lead"><span>Sent to</span> </span></span>`;
      root.append(outer);
    };
    const mention = (title: string) => {
      const link = document.createElement("a");
      link.dataset.promptMention = "true";
      link.href = "/t";
      link.innerHTML = `<svg aria-hidden="true"><title>Thread</title></svg><span>${title}</span>`;
      return link;
    };

    it("joins a mention bb adds after the words", async () => {
      for (const title of ["Lead", "Settings", "Waiting for approval"]) {
        const { late, first } = await lateAndFirst(begin(user), row, () => document.getElementById("row")!.append(mention(title)));
        expect(late, title).toEqual(first);
        expect(late.join(""), title).toContain(`Отправлено в тред ${title}`);
      }
    });

    it("joins the title bb fills into the mention later", async () => {
      const build = () => {
        row();
        document.getElementById("row")!.append(mention(""));
      };
      const { late, first } = await lateAndFirst(begin(user), build, () => {
        document.querySelector("#row a span")!.append("Lead");
      });
      expect(late).toEqual(first);
      expect(late.join("")).toContain("Отправлено в тред Lead");
    });

    it("joins a name bb fills into the mention's empty text later, whatever it reads", async () => {
      // A name that reads like what a row keeps of a long text is a name
      // (review 10).
      for (const title of ["Lead", "\u0000long blank", "\u0000long words"]) {
        const build = () => {
          row();
          const link = mention("");
          link.querySelector("span")!.append("");
          document.getElementById("row")!.append(link);
        };
        const { late, first } = await lateAndFirst(begin(user), build, () => {
          (document.querySelector("#row a span")!.firstChild as Text).data = title;
        });
        expect(late, JSON.stringify(title)).toEqual(first);
        expect(late.join(""), JSON.stringify(title)).toContain(`Отправлено в тред ${title}`);
      }
    });
  });

  it("takes a word of ours that bb moves into its row", async () => {
    // The word starts out of the row's reach, and the row out of the
    // word's: three elements up from either hold nothing of the other.
    const build = () => {
      root.innerHTML = `<div><div><div id="from"><span>Open </span></div></div></div><div><div><div id="to"></div></div></div>`;
      const p = document.createElement("p");
      p.append("Settings", REST);
      document.getElementById("to")!.append(p);
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const p = root.querySelector("p")!;
      p.insertBefore(document.querySelector("#from span")!.firstChild!, p.firstChild);
    });
    expect(late).toEqual(first);
    expect(late).toEqual(["Открыть ", "Settings", " и отбросить несохранённые изменения?"]);
  });

  it("takes a word of ours that bb moves into its row in an element of its own", async () => {
    // The text of ours moves; the element it comes in is new (review 2).
    const build = () => {
      root.innerHTML = `<div><div><div id="from"><span>Open </span></div></div></div><div><div><div id="to"></div></div></div>`;
      const p = document.createElement("p");
      p.append("Settings", nested(3, REST));
      document.getElementById("to")!.append(p);
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const p = root.querySelector("p")!;
      const span = document.createElement("span");
      span.append(document.querySelector("#from span")!.firstChild!);
      p.insertBefore(span, p.firstChild);
    });
    expect(late).toEqual(first);
    expect(late).toEqual(["Открыть ", "Settings", " и отбросить несохранённые изменения?"]);
  });

  it("takes a word of ours that bb moves into its row alone, beside a mention", async () => {
    const build = () => {
      root.innerHTML =
        `<div id="from"><span>Sent to</span></div><div><span id="row"> ` +
        `<a data-prompt-mention="true" href="/t"><span>Lead</span></a></span></div>`;
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const row = document.getElementById("row")!;
      row.insertBefore(document.querySelector("#from span")!, row.firstChild);
    });
    expect(late).toEqual(first);
    expect(late.join("")).toContain("Отправлено в тред Lead");
  });

  it("reads a row anew when bb changes its fixed value into a word that starts another row first", async () => {
    // "<thread> assigned to parent" holds its thread while bb renames it,
    // but a name that reads "branch" after "New" is "New branch" on a
    // first render.
    const build = () => void timelineRow("New", "Settings", "assigned to", "parent");
    const { late, first } = await lateAndFirst(begin(), build, () => {
      root.querySelectorAll("span span")[1]!.firstChild!.textContent = "branch";
    });
    expect(first).toEqual(["Новая", " ", "ветка", " ", "assigned to", " ", "parent"]);
    expect(late).toEqual(first);
  });

  it("lets a row that comes together take a piece first from a row in an element inside it", async () => {
    // "New" + "branch" is a row of their own element until "to run" comes:
    // on a first render "Waiting for approval" takes "New" as its command.
    const build = () => {
      root.innerHTML = `<div id="row"><span>Waiting for approval</span> <span id="branch"><span>New</span> <span>branch</span></span></div>`;
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const words = document.createElement("span");
      words.textContent = "to run";
      document.getElementById("row")!.insertBefore(words, document.getElementById("branch"));
    });
    expect(first.join("")).toContain("на запускNew");
    expect(late).toEqual(first);
  });

  it.each([
    ["as a text", (value: string) => [value]],
    ["in an element", (value: string) => [nested(1, value)]],
  ])("gives a value bb moves out of a row %s, then removes the row's element, its own label", async (_, shape) => {
    const build = () => {
      root.innerHTML = `<div id="bar"></div>`;
      prompt(...shape("Settings"));
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const p = root.querySelector("p")!;
      const button = document.createElement("button");
      button.append(p.querySelector("span")?.firstChild ?? p.childNodes[1]!);
      document.getElementById("bar")!.append(button);
      p.remove();
    });
    expect(first).toEqual(["Настройки"]);
    expect(late).toEqual(first);
  });

  it("gives a value bb moves out of a row's element it took off the page before its own label", async () => {
    root.innerHTML = `<div id="bar"></div>`;
    const p = prompt(nested(1, "Settings"));
    const tr = begin()();
    expect(p.textContent).toBe("Открыть Settings и отбросить несохранённые изменения?");
    p.remove();
    await settle(tr);
    const button = document.createElement("button");
    button.append(p.querySelector("span")!.firstChild!);
    document.getElementById("bar")!.append(button);
    await settle(tr);
    expect(button.textContent).toBe("Настройки");
  });

  it.each([
    ["the fixed value of another row", `<span>New</span> <span><span><span>Settings</span></span></span> <span>assigned to</span> <span>parent</span>`],
    ["a text no row takes", `<span>New</span> <span><span><span>foo</span></span></span> <span>2m</span>`],
  ])("reads a row anew when bb turns %s three elements down into a word that completes it", async (_, markup) => {
    // "branch" is beyond the reach of its row (`ROW_DEPTH`); "New" is not.
    const build = () => {
      root.innerHTML = `<span id="row">${markup}</span>`;
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      root.querySelector("span span span span")!.firstChild!.textContent = "branch";
    });
    expect(first.slice(0, 3)).toEqual(["Новая", " ", "ветка"]);
    expect(late).toEqual(first);
  });

  it("reads a row anew when bb turns a label the user translates into the word that completes it", async () => {
    // The text shows the user's "branch" for "Settings"; bb writes the
    // English "branch" into it: the same letters, another English (review 2).
    const build = () => {
      root.innerHTML = `<span id="row"><span>New</span> <span><span><span>Settings</span></span></span> <span>2m</span></span>`;
    };
    const { late, first } = await lateAndFirst(begin({ Settings: "branch" }), build, () => {
      root.querySelector("span span span span")!.firstChild!.textContent = "branch";
    });
    expect(first.slice(0, 3)).toEqual(["Новая", " ", "ветка"]);
    expect(late).toEqual(first);
  });

  it("reads the page as it is when bb changes it while the plugin writes (a custom element's callback)", async () => {
    // Writing the hint makes the element change a text of the row's at
    // once: what was read of the row before is read again (review 2).
    if (customElements.get("x-flip-227") === undefined) {
      customElements.define(
        "x-flip-227",
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
            // Only the plugin's hint flips it, not bb's own.
            const text = document.getElementById("value")?.firstChild as Text | undefined;
            if (value !== "Settings" && text !== undefined && text.data === "branch") text.data = "Settings";
          }
        },
      );
    }
    const markup = (value: string) =>
      `<span id="row"><span>Open</span> <x-flip-227 title="Settings"></x-flip-227><span>New</span> <span id="value">${value}</span></span>`;
    root.innerHTML = markup("branch");
    const tr = begin()();
    await settle(tr);
    const late = texts(root.querySelector("#row")!);
    tr.stop();
    translator = null;
    root.innerHTML = markup("Settings");
    const again = begin()();
    const first = texts(root.querySelector("#row")!);
    again.stop();
    translator = null;
    expect(late).toEqual(first);
    expect(late.join("")).not.toContain("ветка");
  });

  it("reads a row anew that bb puts back after it changed it off the page", async () => {
    // bb takes the row out, the plugin sees it go; bb writes into it while
    // it is out, unseen, and puts it back (review 2).
    const build = () => {
      root.innerHTML = `<div id="place"><span id="row"><span>Waiting for approval</span><span> </span><span>to run</span> <span>Settings</span></span></div>`;
    };
    build();
    const tr = begin()();
    const row = document.getElementById("row")!;
    expect(row.textContent).toContain("на запуск");
    row.remove();
    await settle(tr);
    row.querySelectorAll("span")[1]!.firstChild!.textContent = "other";
    document.getElementById("place")!.append(row);
    await settle(tr);
    const late = texts(row);
    tr.stop();
    translator = null;
    root.innerHTML = `<div id="place"><span id="row"><span>Waiting for approval</span><span>other</span><span>to run</span> <span>Settings</span></span></div>`;
    const again = begin()();
    const first = texts(document.getElementById("row")!);
    again.stop();
    translator = null;
    expect(late).toEqual(first);
    expect(late).toContain("Настройки");
  });

  it("lets a fixed value take the row a first render gives it when bb adds that row's word too deep to see it", async () => {
    // "New" three elements down does not reach "branch"; "branch" reaches
    // "New", and comes before "assigned to" (review 3).
    const build = () => {
      root.innerHTML = `<div id="box"></div>`;
      document.getElementById("box")!.append(timelineRow("branch", "assigned to", "parent"));
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const box = document.getElementById("box")!;
      const outer = document.createElement("em");
      outer.innerHTML = "<em><em>New</em></em>";
      box.insertBefore(outer, box.firstChild);
    });
    expect(first.slice(0, 2)).toEqual(["Новая", "ветка"]);
    expect(late).toEqual(first);
  });

  it("looks for a row again when bb changes the page while the plugin writes, after a word found none", async () => {
    // The file's place comes empty; a custom element fills it when the
    // plugin translates its hint, in the same update (review 3).
    if (customElements.get("x-fill-227") === undefined) {
      customElements.define(
        "x-fill-227",
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
            const place = document.getElementById("place");
            if (value !== "Settings" && place !== null && place.textContent === "") place.textContent = "Settings";
          }
        },
      );
    }
    prompt();
    const tr = begin()();
    const p = root.querySelector("p")!;
    const place = document.createElement("i");
    place.id = "place";
    p.insertBefore(place, p.childNodes[1]!);
    root.insertAdjacentHTML("beforeend", `<x-fill-227 title="Settings"></x-fill-227>`);
    await settle(tr);
    const late = p.textContent;
    tr.stop();
    translator = null;
    root.replaceChildren();
    prompt(nested(1, "Settings"));
    root.insertAdjacentHTML("beforeend", `<x-fill-227 title="Settings"></x-fill-227>`);
    const again = begin()();
    const first = root.querySelector("p")!.textContent;
    again.stop();
    translator = null;
    expect(first).toBe("Открыть Settings и отбросить несохранённые изменения?");
    expect(late).toBe(first);
  });

  it("takes the file's name into the row when bb fills it after emptying it off the page", async () => {
    // bb renamed the file, took the prompt out, emptied the name unseen,
    // put the prompt back and wrote the name: the text was blank (review 3).
    const p = prompt("one.txt");
    const tr = begin()();
    const name = p.childNodes[1] as Text;
    name.data = "two.txt";
    await settle(tr);
    p.remove();
    await settle(tr);
    name.data = "";
    root.append(p);
    await settle(tr);
    name.data = "Settings";
    await settle(tr);
    expect(p.textContent).toBe("Открыть Settings и отбросить несохранённые изменения?");
  });

  it("reads a row anew that bb puts back without the mark its value needs", async () => {
    // bb took the row out and dropped the mention's mark unseen: the texts
    // read as before, the row does not (review 3).
    const markup = (mark: string) =>
      `<p id="row"><span>Sent to</span> <a ${mark}href="/t">Settings</a></p>`;
    root.innerHTML = markup(`data-prompt-mention="true" `);
    const tr = begin()();
    const row = document.getElementById("row")!;
    expect(row.textContent).toBe("Отправлено в тред Settings");
    row.remove();
    await settle(tr);
    row.querySelector("a")!.removeAttribute("data-prompt-mention");
    root.append(row);
    await settle(tr);
    const late = row.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = markup("");
    const again = begin()();
    const first = document.getElementById("row")!.textContent;
    again.stop();
    translator = null;
    expect(late).toBe(first);
    expect(late).not.toContain("Отправлено в тред");
  });

  it("lets a fixed value take the row a first render gives it when bb fills the row's texts in another order", async () => {
    // bb fills "assigned to" and "parent" before "branch": "branch" comes
    // first on the page and takes "New" (review 4).
    const build = () => {
      root.innerHTML = `<div id="box"><em><em><em>New</em></em></em><span id="row"><span></span> <span></span> <span></span></span></div>`;
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      const spans = document.querySelectorAll("#row > span");
      spans[1]!.append("assigned to");
      spans[2]!.append("parent");
      spans[0]!.append("branch");
    });
    expect(first.slice(0, 2)).toEqual(["Новая", "ветка"]);
    expect(late).toEqual(first);
  });

  it("lets a fixed value take the row a first render gives it when bb moves its standing row next to that row's word", async () => {
    // The row read from "assigned to" stands where it was; next to "New"
    // three elements down, "branch" comes first (review 4).
    const build = () => {
      root.innerHTML = `<div id="box"><em><em><em>New</em></em></em></div><div id="away"></div>`;
      document.getElementById("away")!.append(timelineRow("branch", "assigned to", "parent"));
    };
    const { late, first } = await lateAndFirst(begin(), build, () => {
      document.getElementById("box")!.append(document.querySelector("#away > span")!);
    });
    expect(first.slice(0, 2)).toEqual(["Новая", "ветка"]);
    expect(late).toEqual(first);
  });

  it("reads a row anew when bb writes between its pieces after it took a text of the row's out and put it back", async () => {
    // The text left the row's element off the page and came back with it:
    // the row still reads it (review 4).
    const row = document.createElement("span");
    row.innerHTML = "<span>Waiting for approval</span><i> </i><span>to run</span> <span>Settings</span>";
    root.append(row);
    const tr = begin()();
    expect(row.textContent).toContain("на запуск");
    const space = row.querySelector("i")!.firstChild as Text;
    row.remove();
    await settle(tr);
    const away = document.createElement("b");
    away.append(space);
    root.append(away);
    await settle(tr);
    space.data = "\t";
    await settle(tr);
    space.data = " ";
    await settle(tr);
    row.querySelector("i")!.append(space);
    away.remove();
    root.append(row);
    await settle(tr);
    space.data = "other";
    await settle(tr);
    const late = texts(row);
    tr.stop();
    translator = null;
    root.innerHTML = `<span id="again"><span>Waiting for approval</span><i>other</i><span>to run</span> <span>Settings</span></span>`;
    const again = begin()();
    const first = texts(document.getElementById("again")!);
    again.stop();
    translator = null;
    expect(late).toEqual(first);
  });

  it("takes a long recipient bb empties off the page and fills again into \"Sent to\"", async () => {
    // A protected mention longer than any piece: what was remembered of it
    // does not hide that it was empty (review 4).
    const title = "x".repeat(1024);
    const markup = (name: string) =>
      `<div><span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span>${name}</span></a></span></div>`;
    root.innerHTML = markup(title);
    const tr = begin()();
    const row = document.getElementById("row")!;
    const name = row.querySelector("a span")!.firstChild as Text;
    name.appendData("y");
    await settle(tr);
    row.remove();
    await settle(tr);
    name.data = "";
    root.firstElementChild!.append(row);
    await settle(tr);
    name.data = "Support";
    await settle(tr);
    const late = row.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = markup("Support");
    const again = begin()();
    const first = document.getElementById("row")!.textContent;
    again.stop();
    translator = null;
    expect(first).toBe("Отправлено в тред Support");
    expect(late).toBe(first);
  });

  it("takes a long recipient bb empties off the page and fills again with a long name into \"Sent to\"", async () => {
    // What the row remembered of its value is read anew when bb puts the
    // mention back (review 5).
    const title = "x".repeat(1024);
    const renamed = "z".repeat(1024);
    const markup = (name: string) =>
      `<div><span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span>${name}</span></a></span></div>`;
    root.innerHTML = markup(title);
    const tr = begin()();
    const row = document.getElementById("row")!;
    const name = row.querySelector("a span")!.firstChild as Text;
    row.remove();
    await settle(tr);
    name.data = "";
    root.firstElementChild!.append(row);
    await settle(tr);
    name.data = renamed;
    await settle(tr);
    const late = row.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = markup(renamed);
    const again = begin()();
    const first = document.getElementById("row")!.textContent;
    again.stop();
    translator = null;
    expect(first).toBe(`Отправлено в тред ${renamed}`);
    expect(late).toBe(first);
  });

  /**
   * Runs `run` with the browser putting a node off the page `order`
   * (`Node.DOCUMENT_POSITION_PRECEDING` or `_FOLLOWING`) of one on it: the
   * DOM leaves that order to the browser (Chromium may say either).
   */
  async function withDetachedOrder(order: number, run: () => Promise<void>): Promise<void> {
    const original = Node.prototype.compareDocumentPosition;
    const spy = vi.spyOn(Node.prototype, "compareDocumentPosition").mockImplementation(function (this: Node, other: Node) {
      const position = original.call(this, other);
      if (!(position & Node.DOCUMENT_POSITION_DISCONNECTED)) return position;
      return Node.DOCUMENT_POSITION_DISCONNECTED | Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC | order;
    });
    try {
      await run();
    } finally {
      spy.mockRestore();
    }
  }
  const ORDERS: [string, number][] = [
    ["before", Node.DOCUMENT_POSITION_PRECEDING],
    ["after", Node.DOCUMENT_POSITION_FOLLOWING],
  ];

  it.each(ORDERS)("takes a mention bb moves from a row it took off the page into another \"Sent to\" (that row read %s)", async (_, order) => {
    // The mention held the row bb dropped (review 5).
    const mention = `<a data-prompt-mention="true" href="/t"><span>Support</span></a>`;
    root.innerHTML =
      `<div><span id="one"><span>Sent to</span> ${mention}</span></div>` + `<div><span id="two"><span>Sent to</span> </span></div>`;
    const tr = begin()();
    const one = document.getElementById("one")!;
    expect(one.textContent).toBe("Отправлено в тред Support");
    one.remove();
    await settle(tr);
    await withDetachedOrder(order, async () => {
      document.getElementById("two")!.append(one.querySelector("a")!);
      await settle(tr);
    });
    const late = document.getElementById("two")!.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = `<div><span id="two"><span>Sent to</span> ${mention}</span></div>`;
    const again = begin()();
    const first = document.getElementById("two")!.textContent;
    again.stop();
    translator = null;
    expect(first).toBe("Отправлено в тред Support");
    expect(late).toBe(first);
  });

  it.each(ORDERS)("takes a command bb moves from a row it took off the page into another row (that row read %s)", async (_, order) => {
    // (review 5)
    root.innerHTML =
      `<div><span id="one"><span>Waiting for approval</span> <span>to run</span> <span id="command">ls</span></span></div>` +
      `<div><span id="two"><span>Waiting for approval</span> <span>to run</span> </span></div>`;
    const tr = begin()();
    const one = document.getElementById("one")!;
    expect(one.textContent).toBe("Ожидание одобрения на запуск ls");
    one.remove();
    await settle(tr);
    await withDetachedOrder(order, async () => {
      document.getElementById("two")!.append(one.querySelector("#command")!);
      await settle(tr);
    });
    const late = texts(document.getElementById("two")!);
    tr.stop();
    translator = null;
    root.innerHTML = `<div><span id="two"><span>Waiting for approval</span> <span>to run</span> <span id="command">ls</span></span></div>`;
    const again = begin()();
    const first = texts(document.getElementById("two")!);
    again.stop();
    translator = null;
    expect(first.join("")).toBe("Ожидание одобрения на запуск ls");
    expect(late).toEqual(first);
  });

  it("reads a message beside a row word that waits at most once in each update, whatever bb adds next to it", async () => {
    // 131,072 spaces, then a word and a space: the row word reads its
    // element again once in each update bb adds a label to it (review 6).
    const box = document.createElement("div");
    box.innerHTML = `<button>Open</button><div data-message-column=""><p></p></div><div id="next"></div>`;
    box.querySelector("p")!.append(" ".repeat(131072) + "x ");
    root.append(box);
    const tr = begin()();
    const exec = vi.spyOn(RegExp.prototype, "exec");
    for (let index = 0; index < 8; index += 1) {
      const button = document.createElement("button");
      button.textContent = "Settings";
      document.getElementById("next")!.append(button);
      await settle(tr);
    }
    const long = exec.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBeLessThanOrEqual(8);
    expect(box.querySelector("button")!.textContent).toBe("Открыть");
  });

  it.each(ORDERS)("takes the mention of a row whose words bb replaced off the page (the old words read %s)", async (_, order) => {
    // bb took the row out, rendered "Sent to" anew and put the row back:
    // the mention still holds the row of the old words (review 6).
    const markup = `<div><span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span>Support</span></a></span></div>`;
    root.innerHTML = markup;
    const tr = begin()();
    const row = document.getElementById("row")!;
    expect(row.textContent).toBe("Отправлено в тред Support");
    row.remove();
    await settle(tr);
    const words = document.createElement("span");
    words.append("Sent to");
    row.replaceChild(words, row.firstElementChild!);
    await withDetachedOrder(order, async () => {
      root.firstElementChild!.append(row);
      await settle(tr);
      await settle(tr);
    });
    const late = row.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = markup;
    const again = begin()();
    const first = document.getElementById("row")!.textContent;
    again.stop();
    translator = null;
    expect(late).toBe(first);
  });

  /** Defines `x-fill-r7`: when the plugin writes its hint, it fills the empty text `#fill-r7` with "Support". */
  function defineFill(): void {
    if (customElements.get("x-fill-r7") !== undefined) return;
    customElements.define(
      "x-fill-r7",
      class extends HTMLElement {
        static observedAttributes = ["title"];
        attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
          const text = (document.getElementById("fill-r7")?.firstChild ?? null) as Text | null;
          if (value !== "Settings" && text !== null && text.data === "") text.data = "Support";
        }
      },
    );
  }

  it.each([
    ["a long message bb added", () => "Я".repeat(1024)],
    ["a label the plugin translated", () => "Settings"],
  ])("takes a mention made of %s, emptied off the page and filled while the plugin writes a hint", async (_, value) => {
    // bb empties the text off the page and puts it back as the mention
    // after a waiting "Sent to"; a custom element bb adds with it fills it
    // when the plugin writes its hint, before the walk gets to the text
    // (review 7).
    defineFill();
    const markup = (name: string) =>
      `<div><span id="row"><span>Sent to</span> <a data-prompt-mention="true" href="/t"><span id="fill-r7">${name}</span></a></span></div>`;
    root.innerHTML = `<div><span id="row"><span>Sent to</span> </span></div><div id="away"></div><div id="hint"></div>`;
    const tr = begin()();
    const holder = document.createElement("div");
    if (value().length > 100) holder.setAttribute("data-message-column", "");
    const text = document.createTextNode(value());
    holder.append(text);
    document.getElementById("away")!.append(holder);
    await settle(tr);
    holder.remove();
    await settle(tr);
    text.data = "";
    const link = document.createElement("a");
    link.dataset.promptMention = "true";
    link.href = "/t";
    link.innerHTML = `<span id="fill-r7"></span>`;
    link.firstElementChild!.append(text);
    const fill = document.createElement("x-fill-r7");
    fill.setAttribute("title", "Settings");
    document.getElementById("hint")!.append(fill);
    document.getElementById("row")!.append(link);
    await settle(tr);
    await settle(tr);
    const late = document.getElementById("row")!.textContent;
    tr.stop();
    translator = null;
    root.innerHTML = markup("Support");
    const again = begin()();
    const first = document.getElementById("row")!.textContent;
    again.stop();
    translator = null;
    expect(late).toBe(first);
    expect(late).toContain("Отправлено в тред");
  });

  it("reads a whitespace message beside a row word that waits at most once in each update, whatever bb adds and removes next to it", async () => {
    // 131,072 spaces, unchanged (review 7).
    const box = document.createElement("div");
    box.innerHTML = `<button>Open</button><div data-message-column=""><p></p></div><div id="next"></div>`;
    box.querySelector("p")!.append(" ".repeat(131072));
    root.append(box);
    const tr = begin()();
    const exec = vi.spyOn(RegExp.prototype, "exec");
    for (let index = 0; index < 8; index += 1) {
      const button = document.createElement("button");
      button.textContent = "Settings";
      document.getElementById("next")!.append(button);
      await settle(tr);
      button.remove();
      await settle(tr);
    }
    const long = exec.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBeLessThanOrEqual(16);
  });

  it.each([
    ["a timer after its last piece that ticks before each move", false],
    ["its first piece three elements down", true],
  ])("keeps a standing row bb moves with %s", async (_, deep) => {
    // A row whose first piece lies deeper than a search reaches is taken
    // apart and read again on each move; one with a ticking timer writes
    // nothing (review 7).
    const first = deep ? `<span><span><span>Waiting for approval</span></span></span>` : `<span>Waiting for approval</span>`;
    const markup = (tick: string) => `<span id="row">${first} <span>to run</span> <span>ls</span> <i><b>${tick}</b></i></span>`;
    root.innerHTML = `<div id="one">${markup("0m")}</div><div id="two"></div>`;
    const tr = begin()();
    const row = document.getElementById("row")!;
    expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
    const timer = row.querySelector("b")!.firstChild as Text;
    const writes = vi.spyOn(Translator.prototype as unknown as { writeText: () => void }, "writeText");
    try {
      for (let index = 1; index <= 6; index += 1) {
        if (!deep) {
          timer.data = `${index}m`;
          await settle(tr);
        }
        document.getElementById(index % 2 === 1 ? "two" : "one")!.append(row);
        await settle(tr);
        expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
      }
      if (!deep) expect(writes).not.toHaveBeenCalled();
    } finally {
      writes.mockRestore();
    }
  });

  it("writes nothing when bb moves two standing rows together", async () => {
    // "branch" reads "New branch" with the first row's "New", which that
    // row holds: the second row stands as it was (review 5).
    const pair =
      `<div id="pair"><span><span>Waiting for approval</span> <span>to run</span> <span>New</span></span>` +
      `<span><span>branch</span> <span>assigned to</span> <span>parent</span></span></div>`;
    root.innerHTML = `<div id="away">${pair}</div><div id="to"></div>`;
    const tr = begin()();
    const before = texts(document.getElementById("pair")!.lastElementChild!);
    expect(before).toEqual(["branch", " ", "назначен", " ", "родителю"]);
    const writes = vi.spyOn(Translator.prototype as unknown as { writeText: () => void }, "writeText");
    try {
      document.getElementById("to")!.append(document.getElementById("pair")!);
      await settle(tr);
      expect(writes).not.toHaveBeenCalled();
    } finally {
      writes.mockRestore();
    }
    const late = texts(document.getElementById("pair")!);
    tr.stop();
    translator = null;
    root.innerHTML = `<div id="to">${pair}</div>`;
    const again = begin()();
    const first = texts(document.getElementById("pair")!);
    again.stop();
    translator = null;
    expect(late).toEqual(first);
  });

  it("holds its fixed value while bb changes it into a text that is no row's word", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const tr = begin()();
    const fixed = row.querySelectorAll("span")[2]!.firstChild as Text;
    fixed.data = "Settings";
    await settle(tr);
    expect(texts(row)).toEqual(["Ожидание одобрения", " ", "на запуск", " ", "Settings"]);
  });

  it("leaves a label that no row takes as a fixed slot as it is", async () => {
    const p = document.createElement("p");
    p.append("Open ");
    root.append(p);
    const tr = begin({ Open: "Раскрыть" })();
    p.append("Settings");
    await settle(tr);
    expect(texts(p)).toEqual(["Раскрыть ", "Настройки"]);
  });

  it("completes a row when bb empties a text between its words", async () => {
    const build = () => void timelineRow("Waiting for approval", "x", "to run", "ls");
    const { late, first } = await lateAndFirst(begin(), build, () => {
      root.querySelectorAll("span span")[1]!.firstChild!.textContent = " ";
    });
    expect(late).toEqual(first);
    expect(late.join("")).toContain("Ожидание одобрения");
    expect(late.join("")).toContain("на запуск");
  });
});

/**
 * A text between a row's pieces that bb changes in an element of its own
 * (`<span> </span>`, #228): the row is read again, as on a first render,
 * whatever the language does with the spaces between its pieces, with the
 * user's word for a piece and without it.
 */
describe("a text bb changes between a row's pieces, in an element of its own (#228)", () => {
  /**
   * "Waiting for approval" + `<span> </span>` + "to run" + a command, as the
   * issue's row; the command "Read" is a key of the dictionary, so a value
   * the row still held would read English.
   */
  const build = () => {
    const row = document.createElement("span");
    row.innerHTML = "<span>Waiting for approval</span><span> </span><span>to run</span> <span>Read</span>";
    root.append(row);
  };
  const write = () => {
    root.querySelectorAll("span span")[1]!.firstChild!.textContent = "other";
  };
  const cases: [string, () => Translator][] = [
    ["ru", () => start()],
    ["ru with the user's word for a piece", () => start({
      dictionary: { ...DICT, "Waiting for approval": "Жду" },
      rows: compileRows("ru", ENTRIES, { overridden: { "Waiting for approval": "Жду" } }),
      userEntries: { "Waiting for approval": "Жду" },
    })],
    ["zh-CN", () => start({ dictionary: { Read: "读取" }, rows: compileRows("zh-CN", ZH) })],
    ["zh-CN with the user's word for a piece", () => start({
      dictionary: { Read: "读取", "Waiting for approval": "等" },
      rows: compileRows("zh-CN", ZH, { overridden: { "Waiting for approval": "等" } }),
      userEntries: { "Waiting for approval": "等" },
    })],
  ];

  it.each(cases)("dissolves the row in %s", async (_, begin) => {
    const { late, first } = await lateAndFirst(begin, build, write);
    expect(late).toEqual(first);
    // No row reads around "other": its pieces are labels of their own.
    expect(late.join("")).not.toMatch(/на запуск|以运行/);
    expect(late).not.toContain("Read");
  });

  it("dissolves a row when bb writes into a whitespace text three elements down between its pieces", async () => {
    const deep = () => {
      const row = document.createElement("span");
      row.innerHTML = "<span>Waiting for approval</span><b><i><s> </s></i></b><span>to run</span> <span>Read</span>";
      root.append(row);
    };
    const { late, first } = await lateAndFirst(() => start(), deep, () => {
      root.querySelector("s")!.firstChild!.textContent = "other";
    });
    expect(late).toEqual(first);
    expect(late.join("")).not.toContain("на запуск");
  });

  it("reads the row again, and keeps it, when bb changes a text after it in the row's element", async () => {
    const after = () => {
      build();
      root.querySelector("span")!.insertAdjacentHTML("beforeend", " <span><i>2m</i></span>");
    };
    const { late, first } = await lateAndFirst(() => start(), after, () => {
      root.querySelector("i")!.firstChild!.textContent = "3m";
    });
    expect(late).toEqual(first);
    expect(late.join("")).toContain("Ожидание одобрения на запуск Read");
  });

  it("holds the row while bb changes its fixed piece", async () => {
    build();
    const tr = start();
    const command = root.querySelectorAll("span span")[3]!.firstChild as Text;
    command.data = "Running";
    await settle(tr);
    // "Running" is a key of the dictionary: the row holds it as its value.
    expect(root.textContent).toBe("Ожидание одобрения на запуск Running");
  });
});

/**
 * What bb's changes outside rows cost the rows (#227, #228): no row is read
 * for labels bb adds beside a standing row, nor for words streamed into a
 * message, and a count that ticks beside a row word reads only its own.
 */
describe("bb's changes outside rows", () => {
  type Private = Record<"rowPieces" | "translateRow" | "readRow" | "locksPiece" | "writeText", (...args: unknown[]) => unknown>;
  const spy = (name: keyof Private) => vi.spyOn(Translator.prototype as unknown as Private, name);
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("read no row: 80 labels added at once, a message's words streamed in", async () => {
    const row = timelineRow("Waiting for approval", "to run", "ls");
    const list = document.createElement("div");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    message.innerHTML = "<div><p>Hello</p></div>";
    root.append(list, message);
    const tr = start({ dictionary: { ...DICT, Settings: "Настройки" } });
    const pieces = spy("rowPieces");
    for (let index = 0; index < 80; index += 1) {
      const button = document.createElement("button");
      button.textContent = "Settings";
      list.append(button);
    }
    await settle(tr);
    expect(list.textContent).toBe("Настройки".repeat(80));
    const p = message.querySelector("p")!;
    for (let index = 0; index < 20; index += 1) {
      (p.firstChild as Text).data += " word";
      await settle(tr);
      const span = document.createElement("span");
      span.textContent = ` word${index}`;
      p.append(span);
      await settle(tr);
    }
    expect(pieces).not.toHaveBeenCalled();
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls");
  });

  it("read only the count's own row search when a count ticks beside a row word", async () => {
    const box = document.createElement("div");
    box.innerHTML = "<span>Listed</span> <span>12</span>";
    root.append(box);
    const FIX: RowEntry = { en: `${A}{n} ${B}to fix`, text: `${A}{n} ${B}исправить` };
    const tr = start({ rows: compileRows("ru", [FIX, ...ENTRIES], { onInvalid: (error) => { throw error; } }) });
    const search = spy("translateRow");
    const count = box.lastElementChild!.firstChild as Text;
    for (let tick = 13; tick < 23; tick += 1) {
      count.data = String(tick);
      await settle(tr);
    }
    // The count is a row word ("{n} to fix") and looks for its row, once per
    // change; "Listed" beside it is not read again.
    expect(search).toHaveBeenCalledTimes(10);
    expect(search.mock.calls.every(([node]) => node === count)).toBe(true);
  });

  it("read each element and text once when bb adds a label among row words that wait", async () => {
    // Fifteen "Open" buttons: each is a row's word ("Open … and discard …")
    // that found none, and waits in the list. A label added to the list
    // reads the list once, whatever the number of words that wait there.
    const OPEN: RowEntry = {
      en: "__BB_NODE_A__Open __BB_FIXED_B__ __BB_NODE_C__and discard your unsaved changes?",
      text: "__BB_NODE_A__Открыть __BB_FIXED_B__ __BB_NODE_C__и отбросить несохранённые изменения?",
    };
    const list = document.createElement("div");
    list.innerHTML = "<button>Open</button>".repeat(15);
    root.append(list);
    const tr = start({
      dictionary: { ...DICT, Open: "Открыть", Settings: "Настройки" },
      rows: compileRows("ru", [OPEN, ...ENTRIES], { onInvalid: (error) => { throw error; } }),
    });
    const reads = spy("readRow");
    const locks = spy("locksPiece");
    const writes = spy("writeText");
    const button = document.createElement("button");
    button.textContent = "Settings";
    list.append(button);
    await settle(tr);
    expect(list.textContent).toBe(`${"Открыть".repeat(15)}Настройки`);
    const once = (calls: unknown[][]) => new Set(calls.map(([first]) => first)).size === calls.length;
    expect(once(reads.mock.calls)).toBe(true);
    expect(once(locks.mock.calls)).toBe(true);
    // The fifteen buttons, the list and the element it is in.
    expect(reads.mock.calls.length).toBeLessThanOrEqual(17);
    // Only the label bb added is written.
    expect(writes.mock.calls.map(([node]) => node)).toEqual([button.firstChild]);
  });

  it("read no old value of a message's text that bb streams in", async () => {
    // A long text's old value is a copy of it, for each change (review 2).
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    message.innerHTML = "<p>Hello</p>";
    root.append(message);
    const tr = start();
    const descriptor = Object.getOwnPropertyDescriptor(MutationRecord.prototype, "oldValue")!;
    const reads = vi.fn();
    Object.defineProperty(MutationRecord.prototype, "oldValue", {
      configurable: true,
      get() {
        reads();
        return descriptor.get!.call(this);
      },
    });
    try {
      const text = message.querySelector("p")!.firstChild as Text;
      for (let index = 0; index < 20; index += 1) {
        for (let chunk = 0; chunk < 4; chunk += 1) text.appendData(" word".repeat(50));
        await settle(tr);
      }
    } finally {
      Object.defineProperty(MutationRecord.prototype, "oldValue", descriptor);
    }
    // Once, for the text's first change: nothing was known of it.
    expect(reads.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it("write nothing of a row when bb changes a text after it, a timer", async () => {
    const row = document.createElement("span");
    row.innerHTML = "<span>Waiting for approval</span> <span>to run</span> <span>ls</span> <span><i>2m</i></span>";
    root.append(row);
    const tr = start();
    const writes = spy("writeText");
    const timer = row.querySelector("i")!.firstChild as Text;
    for (const tick of ["3m", "4m", "5m"]) {
      timer.data = tick;
      await settle(tr);
    }
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls 5m");
    expect(writes).not.toHaveBeenCalled();
  });

  it("keep no row bb took off the page for a text bb moves on to the next row", async () => {
    // One timer text, moved from row to row as bb renders each anew
    // (review 3): the rows left behind are not kept with it.
    const box = document.createElement("div");
    root.append(box);
    const make = () => {
      const row = document.createElement("span");
      row.innerHTML = "<span>Waiting for approval</span> <span>to run</span> <span>ls</span> <i></i>";
      return row;
    };
    let row = make();
    row.querySelector("i")!.append("2m");
    box.append(row);
    const tr = start();
    const timer = row.querySelector("i")!.firstChild as Text;
    for (let index = 0; index < 20; index += 1) {
      row.remove();
      await settle(tr);
      row = make();
      row.querySelector("i")!.append(timer);
      box.append(row);
      await settle(tr);
    }
    timer.data = "3m";
    await settle(tr);
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls 3m");
    const reads = (tr as unknown as { rowReads: WeakMap<Text, Set<unknown>> }).rowReads.get(timer);
    expect(reads?.size ?? 0).toBeLessThanOrEqual(1);
  });

  it("read no old value of a message after a row in the row's element", async () => {
    // The message is a text the row was read from, after its last piece
    // (review 3).
    const row = document.createElement("span");
    row.innerHTML = `<span>Waiting for approval</span> <span>to run</span> <span>ls</span><div data-message-column=""><p>Hello</p></div>`;
    root.append(row);
    const tr = start();
    expect(row.textContent).toContain("Ожидание одобрения");
    const descriptor = Object.getOwnPropertyDescriptor(MutationRecord.prototype, "oldValue")!;
    const reads = vi.fn();
    Object.defineProperty(MutationRecord.prototype, "oldValue", {
      configurable: true,
      get() {
        reads();
        return descriptor.get!.call(this);
      },
    });
    try {
      const text = row.querySelector("p")!.firstChild as Text;
      text.appendData(" word".repeat(200));
      await settle(tr);
      reads.mockClear();
      for (let index = 0; index < 20; index += 1) {
        for (let chunk = 0; chunk < 16; chunk += 1) text.appendData(" word".repeat(50));
        await settle(tr);
      }
    } finally {
      Object.defineProperty(MutationRecord.prototype, "oldValue", descriptor);
    }
    expect(reads).not.toHaveBeenCalled();
    expect(row.textContent).toContain("Ожидание одобрения");
  });

  it("read a message's long whitespace once per update, not once per change", async () => {
    // 131,072 spaces before the words: whether the text is blank is read
    // from both ends (review 3).
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const p = document.createElement("p");
    p.append(" ".repeat(131072) + "tail");
    message.append(p);
    root.append(message);
    const tr = start();
    const test = vi.spyOn(RegExp.prototype, "test");
    const text = p.firstChild as Text;
    for (let index = 0; index < 4; index += 1) {
      for (let chunk = 0; chunk < 16; chunk += 1) text.appendData(" word");
      await settle(tr);
    }
    const long = test.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBeLessThanOrEqual(4);
  });

  it("keep no row bb took off the page for a text bb moves out of every row", async () => {
    // A timer moved, unchanged, into a plain element (review 4).
    const box = document.createElement("div");
    const plain = document.createElement("div");
    root.append(box, plain);
    const rows: HTMLElement[] = [];
    for (let index = 0; index < 8; index += 1) {
      const row = document.createElement("span");
      row.innerHTML = `<span>Waiting for approval</span> <span>to run</span> <span>ls</span> <i>${index}m</i>`;
      box.append(row);
      rows.push(row);
    }
    const tr = start();
    const timers = rows.map((row) => row.querySelector("i")!.firstChild as Text);
    for (const row of rows) row.remove();
    await settle(tr);
    for (const timer of timers) plain.append(timer);
    await settle(tr);
    const reads = (tr as unknown as { rowReads: WeakMap<Text, Set<unknown>> }).rowReads;
    expect(timers.map((timer) => reads.get(timer)?.size ?? 0)).toEqual(timers.map(() => 0));
  });

  it("read a long message after a row that was there before the plugin started no old value, and keep no copy of it", async () => {
    // (review 4)
    const row = document.createElement("span");
    row.innerHTML = `<span>Waiting for approval</span> <span>to run</span> <span>ls</span><div data-message-column=""><p></p></div>`;
    const text = document.createTextNode("word ".repeat(26215));
    row.querySelector("p")!.append(text);
    root.append(row);
    const tr = start();
    expect(row.textContent).toContain("Ожидание одобрения");
    const descriptor = Object.getOwnPropertyDescriptor(MutationRecord.prototype, "oldValue")!;
    const reads = vi.fn();
    Object.defineProperty(MutationRecord.prototype, "oldValue", {
      configurable: true,
      get() {
        reads();
        return descriptor.get!.call(this);
      },
    });
    try {
      text.appendData("word ");
      await settle(tr);
    } finally {
      Object.defineProperty(MutationRecord.prototype, "oldValue", descriptor);
    }
    expect(reads).not.toHaveBeenCalled();
    const kept = [...((tr as unknown as { rowReads: WeakMap<Text, Set<{ english: readonly string[] }>> }).rowReads.get(text) ?? [])];
    expect(kept.length).toBe(1);
    expect(Math.max(...kept[0]!.english.map((english) => english.length))).toBeLessThan(1000);
  });

  it("read two long messages bb streams into by turns once each per update", async () => {
    // 131,072 spaces before a Cyrillic letter, changed by turns (review 4).
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const ps = [0, 1].map(() => {
      const p = document.createElement("p");
      p.append(" ".repeat(131072) + "Я");
      message.append(p);
      return p.firstChild as Text;
    });
    root.append(message);
    const tr = start();
    const test = vi.spyOn(RegExp.prototype, "test");
    for (let index = 0; index < 2; index += 1) {
      for (let chunk = 0; chunk < 16; chunk += 1) for (const text of ps) text.appendData("Я");
      await settle(tr);
    }
    const long = test.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBeLessThanOrEqual(4);
  });

  it("keep one row for a timer when bb renders its row's pieces anew off the page, again and again", async () => {
    // The row's element and the timer come back each time (review 6).
    const row = document.createElement("span");
    const pieces = () => `<span>Waiting for approval</span> <span>to run</span> <span>ls</span> `;
    row.innerHTML = `${pieces()}<i>0m</i>`;
    root.append(row);
    const tr = start();
    const timer = row.querySelector("i")!;
    for (let index = 0; index < 12; index += 1) {
      row.remove();
      await settle(tr);
      row.replaceChildren();
      row.insertAdjacentHTML("afterbegin", pieces());
      row.append(timer);
      root.append(row);
      await settle(tr);
    }
    expect(row.textContent).toBe("Ожидание одобрения на запуск ls 0m");
    const internals = tr as unknown as { rowReads: WeakMap<Text, Set<unknown>>; rowsIn: WeakMap<Element, Set<unknown>> };
    expect(internals.rowReads.get(timer.firstChild as Text)?.size ?? 0).toBeLessThanOrEqual(1);
    expect(internals.rowsIn.get(row)?.size ?? 0).toBeLessThanOrEqual(1);
  });

  it("read no old value of a long message bb adds and empties at once", async () => {
    // (review 6)
    timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    message.innerHTML = "<p></p>";
    const text = document.createTextNode("Я".repeat(4096));
    message.firstElementChild!.append(text);
    root.append(message);
    await settle(tr);
    const reads = await oldValueReads(async () => {
      text.data = "";
      await settle(tr);
    });
    expect(reads).toBe(0);
  });

  it("read no long whitespace bb moves from place to place", async () => {
    // A message of 131,072 spaces, changed once, then moved (review 6).
    timelineRow("Waiting for approval", "to run", "ls");
    const places = [document.createElement("div"), document.createElement("div")];
    root.append(...places);
    const message = document.createElement("p");
    message.setAttribute("data-message-column", "");
    message.append(" ".repeat(131072));
    places[0]!.append(message);
    const tr = start();
    (message.firstChild as Text).appendData(" ");
    await settle(tr);
    const exec = vi.spyOn(RegExp.prototype, "exec");
    for (let index = 1; index <= 8; index += 1) {
      places[index % 2]!.append(message);
      await settle(tr);
    }
    const long = exec.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBe(0);
  });

  it("read a message's long whitespace once when a control character follows it", async () => {
    // 131,072 spaces, then a terminal's colour code: ESC is no whitespace
    // (review 6).
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const p = document.createElement("p");
    p.append(" ".repeat(131072) + "\u001b[0m ");
    message.append(p);
    root.append(message);
    const tr = start();
    const exec = vi.spyOn(RegExp.prototype, "exec");
    const text = p.firstChild as Text;
    for (let index = 0; index < 8; index += 1) {
      text.appendData("x ");
      await settle(tr);
    }
    const long = exec.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBeLessThanOrEqual(2);
  });

  it("read no text of a long message bb adds far from rows", async () => {
    // Eight paragraphs of 4,096 "Я" in a message (review 7).
    timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const long: Text[] = [];
    for (let index = 0; index < 8; index += 1) {
      const p = document.createElement("p");
      const text = document.createTextNode("Я".repeat(4096));
      long.push(text);
      p.append(text);
      message.append(p);
    }
    const descriptor = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data")!;
    let reads = 0;
    Object.defineProperty(CharacterData.prototype, "data", {
      configurable: true,
      get() {
        if (long.includes(this as Text)) reads += 1;
        return descriptor.get!.call(this);
      },
      set(value: string) {
        descriptor.set!.call(this, value);
      },
    });
    try {
      root.append(message);
      await settle(tr);
    } finally {
      Object.defineProperty(CharacterData.prototype, "data", descriptor);
    }
    expect(reads).toBe(0);
  });

  it("read no old value of a long message bb adds and empties in one update", async () => {
    // (review 7)
    timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    const reads = await oldValueReads(async () => {
      const message = document.createElement("div");
      message.setAttribute("data-message-column", "");
      message.innerHTML = "<p></p>";
      const text = document.createTextNode("Я".repeat(4096));
      message.firstElementChild!.append(text);
      root.append(message);
      text.data = "";
      await settle(tr);
    });
    expect(reads).toBe(0);
  });

  /** How often `run` reads a change's old value (`MutationRecord.oldValue`). */
  async function oldValueReads(run: () => Promise<void>): Promise<number> {
    const descriptor = Object.getOwnPropertyDescriptor(MutationRecord.prototype, "oldValue")!;
    let reads = 0;
    Object.defineProperty(MutationRecord.prototype, "oldValue", {
      configurable: true,
      get() {
        reads += 1;
        return descriptor.get!.call(this);
      },
    });
    try {
      await run();
    } finally {
      Object.defineProperty(MutationRecord.prototype, "oldValue", descriptor);
    }
    return reads;
  }

  it("keep no row bb took off the page for a timer bb moves whole into a message", async () => {
    // (review 5)
    const box = document.createElement("div");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    root.append(box, message);
    const rows: HTMLElement[] = [];
    for (let index = 0; index < 8; index += 1) {
      const row = document.createElement("span");
      row.innerHTML = `<span>Waiting for approval</span> <span>to run</span> <span>ls</span> <i>${index}m</i>`;
      box.append(row);
      rows.push(row);
    }
    const tr = start();
    const timers = rows.map((row) => row.querySelector("i")!);
    for (const row of rows) row.remove();
    await settle(tr);
    for (const timer of timers) message.append(timer);
    await settle(tr);
    const reads = (tr as unknown as { rowReads: WeakMap<Text, Set<unknown>> }).rowReads;
    expect(timers.map((timer) => reads.get(timer.firstChild as Text)?.size ?? 0)).toEqual(timers.map(() => 0));
  });

  it("read a message's long whitespace once while bb streams words and spaces after it", async () => {
    // 131,072 spaces, then a word and a space each time: both ends of the
    // text are whitespace (review 5).
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const p = document.createElement("p");
    p.append(" ".repeat(131072) + "Я ");
    message.append(p);
    root.append(message);
    const tr = start();
    const exec = vi.spyOn(RegExp.prototype, "exec");
    const text = p.firstChild as Text;
    for (let index = 0; index < 8; index += 1) {
      for (let chunk = 0; chunk < 4; chunk += 1) text.appendData("Я ");
      await settle(tr);
    }
    const long = exec.mock.calls.filter(([value]) => typeof value === "string" && value.length > 100000);
    expect(long.length).toBeLessThanOrEqual(2);
  });

  it("read no old value of a long message bb empties", async () => {
    // (review 5)
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const p = document.createElement("p");
    p.append("Я".repeat(4096));
    message.append(p);
    root.append(message);
    const tr = start();
    const text = p.firstChild as Text;
    text.appendData("Я");
    await settle(tr);
    const reads = await oldValueReads(async () => {
      text.data = "";
      await settle(tr);
    });
    expect(reads).toBe(0);
  });

  it("read no old value of a long queued message bb adds with its row", async () => {
    // The row's walk came to the message after the row remembered it
    // (review 5).
    const tr = start();
    const row = document.createElement("span");
    row.innerHTML = `<span>Waiting for approval</span> <span>to run</span> <span>ls</span><div data-queued-message-row=""><p></p></div>`;
    const text = document.createTextNode("word ".repeat(26215));
    row.querySelector("p")!.append(text);
    root.append(row);
    await settle(tr);
    expect(row.textContent).toContain("Ожидание одобрения");
    const reads = await oldValueReads(async () => {
      text.appendData("word ");
      await settle(tr);
    });
    expect(reads).toBe(0);
    expect(row.textContent).toContain("Ожидание одобрения");
  });

  // A page for each and for each render (#372): both on one page, read
  // twice, took up to 4 s on a busy host, as each element costs jsdom's
  // selector engine milliseconds.
  const SHAPES = [
    // An element with more elements than a row holds is not a row.
    ["read no element with more elements than a row holds as a row", "<i></i>".repeat(300), null],
    // An icon of many paths is never seen and is not walked (review 5).
    ["walk no icon of many paths when looking for a row", `<svg aria-hidden="true">${"<path></path>".repeat(300)}</svg>`, "Ожидание одобрения на запуск ls"],
  ] as const;
  for (const [title, inner, shown] of SHAPES) {
    const page = (last: string) => `<span id="row"><span>Waiting for approval</span> <span>to run</span> <span>${inner}${last}</span></span>`;
    const expectShown = () => {
      const text = document.getElementById("row")!.textContent;
      if (shown === null) expect(text).not.toContain("на запуск");
      else expect(text).toBe(shown);
    };

    it(`${title}, on a first render`, () => {
      root.innerHTML = page("ls");
      start();
      expectShown();
    });

    it(`${title}, when bb fills the row later`, async () => {
      root.innerHTML = page("");
      const late = start();
      document.querySelector("#row > span:last-child")!.append("ls");
      await settle(late);
      expectShown();
    });
  }

  it("read no old value of a label of ours bb fills with a long space off the page, puts into a message and empties", async () => {
    // 131,072 spaces in a text the plugin translated (review 8).
    timelineRow("Waiting for approval", "to run", "ls");
    const button = document.createElement("button");
    button.textContent = "Read";
    root.append(button);
    const tr = start();
    const text = button.firstChild as Text;
    expect(text.data).toBe("Читать");
    button.remove();
    await settle(tr);
    text.data = " ".repeat(131072);
    const reads = await oldValueReads(async () => {
      const message = document.createElement("div");
      message.setAttribute("data-message-column", "");
      message.innerHTML = "<p></p>";
      message.firstElementChild!.append(text);
      root.append(message);
      text.data = "";
      await settle(tr);
    });
    expect(reads).toBe(0);
  });

  it("read no old value of a long message bb adds and shortens to a word in one update", async () => {
    // (review 8)
    timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    const reads = await oldValueReads(async () => {
      const message = document.createElement("div");
      message.setAttribute("data-message-column", "");
      message.innerHTML = "<p></p>";
      const text = document.createTextNode("Я".repeat(4096));
      message.firstElementChild!.append(text);
      root.append(message);
      text.data = "x";
      await settle(tr);
    });
    expect(reads).toBe(0);
  });

  it("read no text of a long message bb takes off the page, adds to and puts back", async () => {
    // Eight paragraphs of 4,096 "Я", each grown on the page once before
    // (review 8).
    timelineRow("Waiting for approval", "to run", "ls");
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const long: Text[] = [];
    for (let index = 0; index < 8; index += 1) {
      const p = document.createElement("p");
      const text = document.createTextNode("Я".repeat(4096));
      long.push(text);
      p.append(text);
      message.append(p);
    }
    root.append(message);
    const tr = start();
    for (const text of long) text.appendData("Я");
    await settle(tr);
    message.remove();
    await settle(tr);
    for (const text of long) text.appendData("Я");
    const descriptor = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data")!;
    let reads = 0;
    Object.defineProperty(CharacterData.prototype, "data", {
      configurable: true,
      get() {
        if (long.includes(this as Text)) reads += 1;
        return descriptor.get!.call(this);
      },
      set(value: string) {
        descriptor.set!.call(this, value);
      },
    });
    try {
      root.append(message);
      await settle(tr);
    } finally {
      Object.defineProperty(CharacterData.prototype, "data", descriptor);
    }
    expect(reads).toBe(0);
  });

  it("writes nothing when bb adds a space to a long space after a row it added", async () => {
    // 1,024 spaces in a message after the row's last piece (review 8).
    const tr = start();
    const row = document.createElement("span");
    row.innerHTML = `<span>Waiting for approval</span> <span>to run</span> <span>ls</span><span data-message-column=""></span>`;
    const space = document.createTextNode(" ".repeat(1024));
    row.lastElementChild!.append(space);
    root.append(row);
    await settle(tr);
    expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
    const writes = spy("writeText");
    space.appendData(" ");
    await settle(tr);
    expect(writes).not.toHaveBeenCalled();
    expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
  });

  it("writes a row bb adds once when a hint the plugin writes after it makes bb add a letter to a long message in it", async () => {
    // The walk went through the message before it got to the hint
    // (review 8).
    if (customElements.get("x-grow-r8") === undefined) {
      customElements.define(
        "x-grow-r8",
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
            if (value === "Читать") (document.getElementById("grow-r8")?.firstChild as Text | null)?.appendData("Я");
          }
        },
      );
    }
    const tr = start();
    const box = document.createElement("div");
    box.innerHTML =
      `<span id="row"><span>Waiting for approval</span> <span>to run</span> <span>ls</span>` +
      `<span data-message-column=""><p id="grow-r8"></p></span></span><x-grow-r8 title="Read"></x-grow-r8>`;
    const long = document.createTextNode("Я".repeat(1024));
    box.querySelector("p")!.append(long);
    const writes = spy("writeText");
    root.append(box);
    await settle(tr);
    expect(long.length).toBe(1025);
    const row = document.getElementById("row")!;
    expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
    expect(writes.mock.calls.filter(([node]) => row.contains(node as Node))).toHaveLength(2);
  });

  it("read no old value of a long message a hint's callback adds, changed before the next update", async () => {
    // 131,072 letters in a message far from rows, emptied, then grown in
    // twelve updates of their own before the plugin's next (review 9).
    if (customElements.get("x-add-r9") === undefined) {
      customElements.define(
        "x-add-r9",
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
            if (value === "Читать" && document.getElementById("added-r9") === null) {
              const message = document.createElement("div");
              message.id = "added-r9";
              message.setAttribute("data-message-column", "");
              message.append("Я".repeat(131072));
              root.append(message);
            }
          }
        },
      );
    }
    timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    const hint = document.createElement("x-add-r9");
    hint.setAttribute("title", "Read");
    root.append(hint);
    await settle(tr);
    const text = document.getElementById("added-r9")!.firstChild as Text;
    const reads = await oldValueReads(async () => {
      text.data = "";
      await Promise.resolve();
      for (let index = 0; index < 12; index += 1) {
        text.appendData("Я".repeat(131072));
        await Promise.resolve();
      }
      await settle(tr);
    });
    expect(reads).toBe(0);
  });

  it("read no text of long messages bb adds, adds to and removes in one update", async () => {
    // Eight paragraphs of 4,096 "Я" (review 9).
    timelineRow("Waiting for approval", "to run", "ls");
    const tr = start();
    const message = document.createElement("div");
    message.setAttribute("data-message-column", "");
    const long: Text[] = [];
    for (let index = 0; index < 8; index += 1) {
      const p = document.createElement("p");
      const text = document.createTextNode("Я".repeat(4096));
      long.push(text);
      p.append(text);
      message.append(p);
    }
    const descriptor = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data")!;
    let reads = 0;
    Object.defineProperty(CharacterData.prototype, "data", {
      configurable: true,
      get() {
        if (long.includes(this as Text)) reads += 1;
        return descriptor.get!.call(this);
      },
      set(value: string) {
        descriptor.set!.call(this, value);
      },
    });
    try {
      root.append(message);
      for (const text of long) text.appendData("Я");
      message.remove();
      await settle(tr);
    } finally {
      Object.defineProperty(CharacterData.prototype, "data", descriptor);
    }
    expect(reads).toBe(0);
  });

  it.each([
    ["its timer ticks", (row: HTMLElement) => ((row.querySelector("i")!.firstChild as Text).data = "1m")],
    ["its command changes", (row: HTMLElement) => ((row.querySelectorAll("span")[2]!.firstChild as Text).data = "pwd")],
  ])("writes nothing when bb moves a standing row in the update %s in", async (_, change) => {
    // (review 9)
    root.innerHTML = `<div id="one"><span id="row"><span>Waiting for approval</span> <span>to run</span> <span>ls</span> <i>0m</i></span></div><div id="two"></div>`;
    const tr = start();
    const row = document.getElementById("row")!;
    const writes = spy("writeText");
    change(row);
    document.getElementById("two")!.append(row);
    await settle(tr);
    expect(writes).not.toHaveBeenCalled();
    expect(row.textContent).toMatch(/^Ожидание одобрения на запуск (ls|pwd) (0m|1m)$/);
  });

  it("writes nothing when bb adds to a long message after a row that a hint's callback grew before the walk got to it", async () => {
    // (review 9)
    if (customElements.get("x-grow-r9") === undefined) {
      customElements.define(
        "x-grow-r9",
        class extends HTMLElement {
          static observedAttributes = ["title"];
          attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
            const text = document.getElementById("grow-r9")?.firstChild as Text | null;
            if (value === "Читать" && text != null && text.length < 4096) text.data = "Я".repeat(4096);
          }
        },
      );
    }
    const tr = start();
    const box = document.createElement("div");
    box.innerHTML =
      `<span id="row"><span>Waiting for approval</span> <span>to run</span> <span>ls</span>` +
      `<x-grow-r9 title="Read"></x-grow-r9><span data-message-column=""><p id="grow-r9">abc</p></span></span>`;
    root.append(box);
    await settle(tr);
    const row = document.getElementById("row")!;
    expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
    const writes = spy("writeText");
    (document.getElementById("grow-r9")!.firstChild as Text).appendData("Я");
    await settle(tr);
    expect(writes).not.toHaveBeenCalled();
  });

  it("read a long message after a row that bb adds to in updates of its own no more often for twelve appends than for one", async () => {
    // 131,072 "Я" in a message after the row's last piece, in the row's
    // element, appends that the plugin sees one by one: the row reads
    // where the message has a word without a copy of it.
    const reads = async (appends: number) => {
      root.replaceChildren();
      const row = timelineRow("Waiting for approval", "to run", "ls");
      const message = document.createElement("span");
      message.setAttribute("data-message-column", "");
      const long = document.createTextNode("Я".repeat(131072));
      message.append(long);
      row.append(message);
      const tr = start();
      const descriptor = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data")!;
      let count = 0;
      Object.defineProperty(CharacterData.prototype, "data", {
        configurable: true,
        get() {
          if (this === long) count += 1;
          return descriptor.get!.call(this);
        },
        set(value: string) {
          descriptor.set!.call(this, value);
        },
      });
      try {
        for (let index = 0; index < appends; index += 1) {
          long.appendData("Я");
          await Promise.resolve();
        }
        await settle(tr);
      } finally {
        Object.defineProperty(CharacterData.prototype, "data", descriptor);
      }
      expect(row.textContent).toContain("Ожидание одобрения на запуск ls");
      tr.stop();
      return count;
    };
    expect(await reads(12)).toBe(await reads(1));
  });

  /**
   * Costs beyond the envelope of #242 in synthetic pages (#252), closed as
   * not planned: where bb 0.52's markup reaches them (an agent's command
   * longer than a piece in an approval's row, a wait left by a row word
   * bb removed), they cost microseconds in Chrome (the evidence is on the
   * issue). Each states what the envelope asks; they run only with
   * `ROWS_KNOWN_LIMITS=1` and fail there.
   */
  describe("known limitations: costs of long texts beside row words (#252), not planned", () => {
    const knownLimit = it.runIf(process.env.ROWS_KNOWN_LIMITS === "1");
    const OPEN: RowEntry = {
      en: "__BB_NODE_A__Open __BB_FIXED_B__ __BB_NODE_C__and discard your unsaved changes?",
      text: "__BB_NODE_A__Открыть __BB_FIXED_B__ __BB_NODE_C__и отбросить несохранённые изменения?",
    };
    const startOpen = () =>
      start({
        dictionary: { ...DICT, Open: "Открыть", Settings: "Настройки" },
        rows: compileRows("ru", [OPEN, ...ENTRIES], { onInvalid: (error) => { throw error; } }),
      });
    /** The `RegExp.prototype.test` calls on a text of 50,000 characters or more: searches of a long text. */
    const longSearches = (test: { mock: { calls: unknown[][] } }) =>
      test.mock.calls.filter(([value]) => typeof value === "string" && value.length >= 50000).length;

    knownLimit("read no old value of a long message once bb removed the row word that waited beside it off the page (1)", async () => {
      const block = document.createElement("div");
      block.innerHTML = `<button>Open</button><div data-message-column=""><p></p></div>`;
      const message = document.createTextNode("word ".repeat(4096));
      block.querySelector("p")!.append(message);
      root.append(block);
      const tr = startOpen();
      block.remove();
      await settle(tr);
      block.querySelector("button")!.remove();
      root.append(block);
      await settle(tr);
      const reads = await oldValueReads(async () => {
        for (let append = 0; append < 6; append += 1) {
          message.appendData(" more");
          await settle(tr);
        }
      });
      // Six today: the block still waits for the "Open" bb removed.
      expect(reads).toBe(0);
    });

    knownLimit("read the text of a long message beside a waiting row word once in a pass (2)", async () => {
      const box = document.createElement("div");
      box.innerHTML = `<button>Open</button><div data-message-column=""><p></p></div>`;
      const message = document.createTextNode("Я".repeat(100000));
      box.querySelector("p")!.append(message);
      root.append(box);
      const tr = startOpen();
      const descriptor = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data")!;
      let reads = 0;
      Object.defineProperty(CharacterData.prototype, "data", {
        configurable: true,
        get() {
          if (this === message) reads += 1;
          return descriptor.get!.call(this);
        },
        set(value: string) {
          descriptor.set!.call(this, value);
        },
      });
      try {
        box.append(document.createElement("br"));
        await settle(tr);
      } finally {
        Object.defineProperty(CharacterData.prototype, "data", descriptor);
      }
      // Twelve today: `readRow` and `rowWordsIn` read it through `englishOf`.
      expect(reads).toBeLessThanOrEqual(1);
    });

    knownLimit("search a long whitespace beside a waiting row word once per change (3)", async () => {
      const box = document.createElement("div");
      box.innerHTML = `<button>Open</button><p></p>`;
      const spaces = document.createTextNode(" ".repeat(100000));
      box.querySelector("p")!.append(spaces);
      root.append(box);
      const tr = startOpen();
      const test = vi.spyOn(RegExp.prototype, "test");
      const searches: number[] = [];
      for (const change of [() => (spaces.data = " ".repeat(100000)), () => spaces.appendData(" ")]) {
        test.mockClear();
        change();
        await settle(tr);
        searches.push(longSearches(test));
      }
      // Two each today: the old value and the new one.
      expect(searches).toEqual([1, 1]);
    });

    knownLimit("search a long whitespace between a row's pieces once when the row empties it (4)", async () => {
      const JA: RowEntry = {
        en: `${A}Waiting for approval ${B}to run ${FC}`,
        text: `${A}承認待ち${B}実行: ${FC}`,
      };
      const tr = start({ rows: compileRows("ja", [JA], { onInvalid: (error) => { throw error; } }) });
      const test = vi.spyOn(RegExp.prototype, "test");
      const row = document.createElement("span");
      row.innerHTML = `<span>Waiting for approval</span><span></span><span>to run</span> <span>ls</span>`;
      row.children[1]!.append(" ".repeat(100000));
      root.append(row);
      await settle(tr);
      expect(row.textContent).toBe("承認待ち実行: ls");
      // Two today: the write that empties it drops what the pass knew.
      expect(longSearches(test)).toBe(1);
    });

    knownLimit("search a long message beside row words once in a pass where hint callbacks change an unrelated timer (4)", async () => {
      const timer = document.createElement("span");
      timer.textContent = "1s";
      root.append(timer);
      if (customElements.get("x-tick-252") === undefined) {
        customElements.define(
          "x-tick-252",
          class extends HTMLElement {
            static observedAttributes = ["title"];
            attributeChangedCallback(_name: string, _old: string | null, value: string | null) {
              if (value === "Settings") return;
              const now = timer.firstChild as Text;
              now.data = `${Number.parseInt(now.data, 10) + 1}s`;
            }
          },
        );
      }
      const tr = startOpen();
      const test = vi.spyOn(RegExp.prototype, "test");
      const box = document.createElement("div");
      for (let index = 0; index < 5; index += 1) {
        const tick = document.createElement("x-tick-252");
        tick.setAttribute("title", "Settings");
        const button = document.createElement("button");
        button.textContent = "Open";
        box.append(tick, button);
      }
      box.appendChild(document.createElement("p")).append(" ".repeat(100000) + "x ");
      root.append(box);
      await settle(tr);
      expect(timer.textContent).toBe("6s");
      // Five today: each callback's record, read in the middle of
      // the pass, drops what the pass knew of every long text.
      expect(longSearches(test)).toBe(1);
    });
  });
});
