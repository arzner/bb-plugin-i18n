// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { compileContext } from "./context.js";
import { compilePatterns } from "./patterns.js";
import { MAX_FOUND_PLACEHOLDERS, PLACEHOLDER_KEPT_SELECTOR, PLACEHOLDER_STYLE_ATTRIBUTE } from "./placeholder-style.js";
import { Translator } from "./translator.js";

const DICT = {
  Settings: "Настройки",
  "New thread": "Новый тред",
  "Search files": "Поиск файлов",
  Send: "Отправить",
};

let root: HTMLElement;
let translator: Translator | null = null;

function html(markup: string): void {
  root.innerHTML = markup;
}

beforeEach(() => {
  document.body.innerHTML = "";
  root = document.createElement("div");
  document.body.append(root);
});

afterEach(() => {
  translator?.stop();
  translator = null;
});

function start(
  options: Partial<ConstructorParameters<typeof Translator>[0]> = {},
) {
  translator = new Translator({ dictionary: DICT, root, ...options });
  translator.start();
  return translator;
}

describe("translating labels", () => {
  it("translates interface text nodes", () => {
    html(`<button>Settings</button><span> New thread </span>`);
    start();
    expect(root.querySelector("button")?.textContent).toBe("Настройки");
    expect(root.querySelector("span")?.textContent).toBe(" Новый тред ");
  });

  it("translates placeholder, aria-label and title", () => {
    html(
      `<input placeholder="Search files" aria-label="Send" />` +
        `<a title="Settings" href="#">x</a>`,
    );
    start();
    const input = root.querySelector("input")!;
    // An input hint is an interface label, so it is translated…
    expect(input.getAttribute("placeholder")).toBe("Поиск файлов");
    expect(input.getAttribute("aria-label")).toBe("Отправить");
    expect(root.querySelector("a")?.getAttribute("title")).toBe("Настройки");
  });

  it("translates an input hint but not its value", () => {
    html(`<textarea placeholder="Search files">New thread</textarea>`);
    start();
    const textarea = root.querySelector("textarea")!;
    // …while the value is what a person types.
    expect(textarea.getAttribute("placeholder")).toBe("Поиск файлов");
    expect(textarea.textContent).toBe("New thread");
  });

  it("does not translate hints inside the conversation", () => {
    html(`<div data-message-column=""><a title="Settings" href="#">x</a></div>`);
    start();
    expect(root.querySelector("a")?.getAttribute("title")).toBe("Settings");
  });

  it("translates hints on ordinary elements", () => {
    html(`<div aria-label="Search files"><button title="Send">go</button></div>`);
    start();
    expect(root.querySelector("div")?.getAttribute("aria-label")).toBe(
      "Поиск файлов",
    );
    expect(root.querySelector("button")?.getAttribute("title")).toBe(
      "Отправить",
    );
  });
});

describe("protected areas", () => {
  it("leaves message bodies alone", () => {
    html(`<div data-message-column=""><p>Settings</p></div>`);
    start();
    expect(root.querySelector("p")?.textContent).toBe("Settings");
  });

  it("leaves code, inputs and editable text alone", () => {
    html(
      `<pre>Settings</pre><code>Send</code>` +
        `<textarea>Settings</textarea>` +
        `<div contenteditable="true">New thread</div>` +
        `<div contenteditable="false">New thread</div>`,
    );
    start();
    expect(root.querySelector("pre")?.textContent).toBe("Settings");
    expect(root.querySelector("code")?.textContent).toBe("Send");
    expect(root.querySelector("textarea")?.textContent).toBe("Settings");
    expect(
      root.querySelector('[contenteditable="true"]')?.textContent,
    ).toBe("New thread");
    // contenteditable="false" is ordinary text, so it is translated.
    expect(
      root.querySelector('[contenteditable="false"]')?.textContent,
    ).toBe("Новый тред");
  });

  it("respects an explicit opt-out via data-bb-ru-skip", () => {
    html(`<div data-bb-ru-skip=""><span>Settings</span></div>`);
    start();
    expect(root.querySelector("span")?.textContent).toBe("Settings");
  });

  it("respects an explicit opt-out via data-bb-i18n-skip", () => {
    html(`<div data-bb-i18n-skip=""><span title="Settings">Settings</span></div>`);
    start();
    expect(root.querySelector("span")?.textContent).toBe("Settings");
    expect(root.querySelector("span")?.getAttribute("title")).toBe("Settings");
  });
});

describe("catching up with later renders", () => {
  it("translates what React renders later", async () => {
    html(`<div id="host"></div>`);
    start();
    const host = root.querySelector("#host")!;
    host.append(document.createElement("button"));
    host.querySelector("button")!.textContent = "Send";

    await vi.waitFor(() => {
      expect(root.querySelector("button")?.textContent).toBe("Отправить");
    });
  });

  it("translates again when React puts English back", async () => {
    html(`<button>Send</button>`);
    start();
    const button = root.querySelector("button")!;
    expect(button.textContent).toBe("Отправить");

    button.firstChild!.nodeValue = "Settings";
    await vi.waitFor(() => {
      expect(button.textContent).toBe("Настройки");
    });
  });

  it("does not loop on its own writes", async () => {
    html(`<button>Send</button>`);
    const instance = start();
    const spy = vi.spyOn(instance as unknown as { revert: () => void }, "revert");
    for (let index = 0; index < 5; index += 1) instance.flush();
    expect(root.querySelector("button")?.textContent).toBe("Отправить");
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("reverting to English", () => {
  it("restores text and attributes on turn-off", () => {
    html(`<button title="Send">Settings</button>`);
    const instance = start();
    expect(root.querySelector("button")?.textContent).toBe("Настройки");

    instance.stop();
    translator = null;

    const button = root.querySelector("button")!;
    expect(button.textContent).toBe("Settings");
    expect(button.getAttribute("title")).toBe("Send");
  });

  it("restores the English bb wrote last into a node it reused", async () => {
    html(`<button title="Settings">Settings</button>`);
    const instance = start();
    const button = root.querySelector("button")!;
    const node = button.firstChild!;
    node.nodeValue = "Send";
    button.setAttribute("title", "Send");
    await vi.waitFor(() => {
      expect(node.nodeValue).toBe("Отправить");
      expect(button.getAttribute("title")).toBe("Отправить");
    });

    instance.stop();
    translator = null;

    expect(node.nodeValue).toBe("Send");
    expect(button.getAttribute("title")).toBe("Send");
  });

  it("does not overwrite text someone else changed after us", () => {
    html(`<button>Settings</button>`);
    const instance = start();
    const node = root.querySelector("button")!.firstChild!;
    node.nodeValue = "Что-то своё";

    instance.stop();
    translator = null;

    expect(node.nodeValue).toBe("Что-то своё");
  });
});

describe("collection of untranslated strings", () => {
  it("collects only what the dictionary lacks", () => {
    html(`<button>Settings</button><span>Merge base</span><i>42</i>`);
    const instance = start({ collectMissing: true });
    const missing = instance.missingStrings();
    expect(missing.map((row) => row.text)).toEqual(["Merge base"]);
  });

  it("stays silent while collecting is off", () => {
    html(`<span>Merge base</span>`);
    const instance = start();
    expect(instance.missingStrings()).toEqual([]);
  });

  it("does not collect conversation content", () => {
    html(`<div data-message-column=""><p>Absolutely unknown phrase</p></div>`);
    const instance = start({ collectMissing: true });
    expect(instance.missingStrings()).toEqual([]);
  });

  it("hands a batch out", async () => {
    const onMissing = vi.fn();
    html(`<span>Merge base</span>`);
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => {
      expect(onMissing).toHaveBeenCalledWith(["Merge base"]);
    });
  });

  it("never reads the names bb marks as names, and keeps instances of its templates", async () => {
    const onMissing = vi.fn();
    // A section header, a thread row, the composer's project button and
    // picker, a branch, and an archive toast, as bb 0.51 renders them.
    html(
      `<div data-sidebar-section-id="sec_1">` +
        `<button aria-label="Collapse Acme Clients section"></button>` +
        `<div data-sidebar="group-label"><span title="Acme Clients">Acme Clients</span></div>` +
        `</div>` +
        `<a data-sidebar-thread-id="thr_1" aria-label="Open Release"><span class="bb-thread-title">Release</span></a>` +
        `<button data-promptbox-project-control="" aria-label="Project: BB"><span>BB</span></button>` +
        `<div role="option" data-value="proj_abc"><span>Project Windrush</span></div>` +
        `<button data-promptbox-hide-branch-compact=""><span>fix/login-bug</span></button>` +
        `<li role="status"><button title="Release!"><span class="bb-thread-title">Release</span></button></li>` +
        // A name with a digit, and labels bb writes with a slash and a digit.
        `<button aria-label="Collapse release-2 section"></button>` +
        `<span>Mac/Linux</span>`,
    );
    const instance = start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    const handed = onMissing.mock.calls.flatMap(([batch]) => batch as string[]);
    // The template once per section, for the server to count both.
    expect(handed.sort()).toEqual(["Collapse {name} section", "Collapse {name} section", "Mac/Linux"]);
    expect(instance.missingStrings().map((row) => row.text).sort()).toEqual(["Collapse {name} section", "Mac/Linux"]);
    for (const name of ["Acme", "release-2", "Release", "Windrush", "login-bug", "BB"]) {
      expect(JSON.stringify(handed)).not.toContain(name);
    }
  });

  it("sends nothing that is neither bb's nor one of bb's templates", async () => {
    const onMissing = vi.fn();
    html(
      `<span>Fix the login bug</span><span>Codex jane.doe@example.com</span>` +
        `<span>Zzyzx Quarble Frobnicator</span><button aria-label="Collapse Acme section"></button>`,
    );
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).toEqual(["Collapse {name} section"]);
  });

  it("hands every string on, in batches the server takes", async () => {
    const onMissing = vi.fn();
    html(
      Array.from({ length: 201 }, (_, index) => `<button aria-label="Collapse release-${index} section"></button>`).join(
        "",
      ),
    );
    const instance = start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalledTimes(2));
    expect(onMissing.mock.calls.map(([batch]) => (batch as string[]).length)).toEqual([200, 1]);
    // 201 names take one place of the window's list, not 201.
    expect(instance.missingStrings()).toEqual([{ text: "Collapse {name} section", count: 201 }]);
  });

  it("tells a machine's settings link from bb's button of the same words", async () => {
    const onMissing = vi.fn();
    // A machine called "release notes", and bb's own "Open release notes".
    html(
      `<a href="/settings/machines/host_1" aria-label="Open release notes"><span>release notes</span></a>` +
        `<a href="/settings/projects/proj_1" aria-label="Open Windrush"><span>Windrush</span></a>` +
        `<p><button aria-label="Open release notes"></button></p>`,
    );
    const instance = start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).toEqual(["Open release notes"]);
    expect(instance.missingStrings()).toEqual([{ text: "Open release notes", count: 1 }]);
  });

  it("counts a name once, whatever number goes with it", async () => {
    const onMissing = vi.fn();
    html(`<span>1 ahead of review-branch</span><span>2 ahead of review-branch</span><span>2 ahead of main</span>`);
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).toEqual([
      "{n} ahead of {name}",
      "{n} ahead of {name}",
    ]);
  });

  it("never reads a nested section's name, nor a title being dragged", async () => {
    const onMissing = vi.fn();
    // bb 0.51's nested section header: the name in a plain span next to its
    // toggle; and the drop preview of a thread dragged onto another.
    html(
      `<div data-sidebar-rename-row=""><span><span class="min-w-0 truncate">Accent</span>` +
        `<button aria-label="Collapse Accent section"></button></span></div>` +
        `<div aria-hidden="true" data-sidebar-nest-drop-preview="true"><span>Checkbox</span></div>` +
        // bb's own label, outside any row.
        `<p><span>Backspace</span></p>`,
    );
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[]).sort()).toEqual([
      "Backspace",
      "Collapse {name} section",
    ]);
  });

  it("reads a row's labels in English, even translated", async () => {
    const onMissing = vi.fn();
    // The toggle's label is translated by the time bb renders the name again.
    html(
      `<div data-sidebar-rename-row=""><span><span id="name">Accent</span>` +
        `<button aria-label="Collapse Accent section"></button></span></div>`,
    );
    start({
      collectMissing: true,
      onMissing,
      flushDelayMs: 1,
      templates: { translate: (key) => (key === "Collapse Accent section" ? "Секцию Accent свернуть" : null) },
    });
    const button = root.querySelector("button")!;
    expect(button.getAttribute("aria-label")).toBe("Секцию Accent свернуть");
    root.querySelector("#name")!.replaceWith(Object.assign(document.createElement("span"), { textContent: "Accent" }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).not.toContain("Accent");
  });

  it("never reads a title in the drag overlay, nor a branch of the Git panel's picker", async () => {
    const onMissing = vi.fn();
    html(
      `<div data-sidebar-section-drag-overlay=""><span>Accent</span></div>` +
        `<button data-branch-picker-row="" data-value="Checkbox" title="Checkbox"><span>Checkbox</span></button>` +
        `<p><span>Backspace</span></p>`,
    );
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).toEqual(["Backspace"]);
  });

  it("never reads a name in the thread search, the machine picker, the updates page or a settings row", async () => {
    const onMissing = vi.fn();
    // Names that are word for word one of bb's strings, as bb 0.51 renders
    // them: a project "Vega Checkbox" found by searching "Checkbox"; machines
    // "Accent" (picker) and "Apostrophe" (updates page); a project and a
    // machine called "Command palette" with their menu buttons.
    html(
      `<span data-palette-thread-metadata="" title="Vega Checkbox · 2h ago">` +
        `<svg aria-hidden="true"></svg>Vega <mark>Checkbox</mark> · 2h ago</span>` +
        `<div role="option" data-value="machine:host_1" aria-label="Accent">` +
        `<span data-machine-target-content=""><span></span><span>Accent</span></span>` +
        `<span>this machine</span></div>` +
        `<div data-updates-machine="host_2"><div><span><span></span><span>` +
        `<button aria-expanded="false" aria-controls="updates-machine-detail-host_2">Apostrophe</button>` +
        `</span></span></div><div data-updates-machine-detail="">` +
        `<button type="button">Update Apostrophe</button></div></div>` +
        `<div data-project-row=""><a href="/settings/projects/proj_1" aria-label="Open Command palette">` +
        `<span>Command palette</span></a><div><button aria-label="Command palette actions"></button></div></div>` +
        `<div data-machine-row=""><a href="/settings/machines/host_3" aria-label="Open Command palette">` +
        `<span>Command palette</span></a><div><button aria-label="Command palette actions"></button></div></div>` +
        // bb's own label, outside any of them.
        `<p><span>Backspace</span></p>`,
    );
    const instance = start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).toEqual(["Backspace"]);
    expect(instance.missingStrings()).toEqual([{ text: "Backspace", count: 1 }]);
  });

  it("counts names of different templates apart", async () => {
    const onMissing = vi.fn();
    // "Collapse {n} child threads", and a group called "# child".
    html(`<span>Collapse 2 child threads</span><span>Collapse # child threads</span>`);
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[]).sort()).toEqual([
      "Collapse {name} threads",
      "Collapse {n} child threads",
    ]);
  });

  it("counts a name once, however often bb renders it", async () => {
    const onMissing = vi.fn();
    html(`<button aria-label="Collapse Acme section"></button>`);
    start({ collectMissing: true, onMissing, flushDelayMs: 1 });
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalled());
    // bb renders the header again: the same name.
    root.innerHTML = `<button aria-label="Collapse Acme section"></button><button aria-label="Collapse Beta section"></button>`;
    await vi.waitFor(() => expect(onMissing).toHaveBeenCalledTimes(2));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onMissing.mock.calls.flatMap(([batch]) => batch as string[])).toEqual([
      "Collapse {name} section",
      "Collapse {name} section",
    ]);
  });
});

describe("statistics", () => {
  it("counts labels and hints", () => {
    html(`<button title="Send">Settings</button>`);
    const instance = start();
    const current = instance.stats();
    expect(current.textNodes).toBe(1);
    expect(current.attributes).toBe(1);
  });
});

describe("prompt editor placeholder", () => {
  it("translates data-placeholder even inside contenteditable", () => {
    html(
      `<div contenteditable="true"><p data-placeholder="Search files">New thread</p></div>`,
    );
    start();
    const paragraph = root.querySelector("p")!;
    expect(paragraph.getAttribute("data-placeholder")).toBe("Поиск файлов");
    // Typed text stays untouched.
    expect(paragraph.textContent).toBe("New thread");
  });
});

describe("conversation is protected on both bb builds", () => {
  it("leaves a data-markdown-preview message body alone (bb 0.39)", () => {
    html(
      `<div data-timeline-row-id="1"><div data-markdown-preview=""><p>Send</p></div></div>`,
    );
    start();
    expect(root.querySelector("p")?.textContent).toBe("Send");
  });

  it("leaves diffs and queued message text alone", () => {
    html(
      `<div data-timeline-file-diff=""><span>Settings</span></div>` +
        `<div data-queued-message-row=""><span>Send</span></div>`,
    );
    start();
    expect(root.querySelector("[data-timeline-file-diff] span")?.textContent).toBe("Settings");
    expect(root.querySelector("[data-queued-message-row] span")?.textContent).toBe("Send");
  });

  it("translates labels around a message without entering it", () => {
    html(
      `<div data-timeline-row-id="1">` +
        `<button title="Copy message">c</button>` +
        `<div data-markdown-preview=""><p>Settings</p></div>` +
        `<span>Send</span>` +
        `</div>`,
    );
    start({ dictionary: { ...DICT, "Copy message": "Копировать сообщение" } });
    expect(root.querySelector("button")?.getAttribute("title")).toBe("Копировать сообщение");
    expect(root.querySelector("p")?.textContent).toBe("Settings");
    expect(root.querySelector("span")?.textContent).toBe("Отправить");
  });
});

describe("prompt editor", () => {
  it("leaves Tiptap internals alone to avoid a ping-pong", () => {
    html(
      `<div class="tiptap ProseMirror" contenteditable="true" aria-label="Search files">` +
        `<p data-placeholder="Send" class="is-editor-empty"><br /></p>` +
        `</div>`,
    );
    start();
    // The editor's own attributes are translated…
    expect(root.querySelector(".ProseMirror")?.getAttribute("aria-label")).toBe(
      "Поиск файлов",
    );
    // …while its internal markup is left to ProseMirror.
    expect(root.querySelector("p")?.getAttribute("data-placeholder")).toBe("Send");
  });
});

describe("service tags", () => {
  it("leaves style and script content alone", () => {
    html(`<style>.x{content:"Send"}</style><script>var a = "Settings";</script>`);
    const instance = start({ collectMissing: true });
    expect(root.querySelector("style")?.textContent).toBe('.x{content:"Send"}');
    expect(root.querySelector("script")?.textContent).toBe('var a = "Settings";');
    expect(instance.missingStrings()).toEqual([]);
  });
});

describe("templates in the DOM", () => {
  const templates = compilePatterns("ru", [
    { en: "{n} project|{n} projects", text: "{n} проект|{n} проекта|{n} проектов" },
    { en: "On {name}", text: "На {name}" },
  ]);

  it("translates text and hints built from a template", () => {
    html(`<span>12 projects</span><button aria-label="On studio-mac">m</button>`);
    start({ templates });
    expect(root.querySelector("span")?.textContent).toBe("12 проектов");
    expect(root.querySelector("button")?.getAttribute("aria-label")).toBe("На studio-mac");
  });

  it("follows a counter React updates in place", async () => {
    html(`<span>1 project</span>`);
    start({ templates });
    const span = root.querySelector("span")!;
    expect(span.textContent).toBe("1 проект");
    span.firstChild!.nodeValue = "2 projects";
    await vi.waitFor(() => expect(span.textContent).toBe("2 проекта"));
  });

  it("never matches inside protected content", () => {
    html(
      `<div data-message-column=""><p>3 projects</p></div>` +
        `<pre>On studio-mac</pre>` +
        `<div class="ProseMirror" contenteditable="true"><p>On studio-mac</p></div>`,
    );
    start({ templates });
    expect(root.querySelector("[data-message-column] p")?.textContent).toBe("3 projects");
    expect(root.querySelector("pre")?.textContent).toBe("On studio-mac");
    expect(root.querySelector(".ProseMirror p")?.textContent).toBe("On studio-mac");
  });

  it("puts a name back with its inner spaces in text and hints (#141)", () => {
    html(`<span>On studio\u00a0mac</span><button aria-label="On studio  mac">m</button>`);
    start({ templates });
    expect(root.querySelector("span")?.textContent).toBe("На studio\u00a0mac");
    expect(root.querySelector("button")?.getAttribute("aria-label")).toBe("На studio  mac");
  });

  it("reverts a template translation", () => {
    html(`<span>12 projects</span>`);
    const instance = start({ templates });
    instance.stop();
    translator = null;
    expect(root.querySelector("span")?.textContent).toBe("12 projects");
  });
});

describe("long labels", () => {
  it("translates an exact hit over 240 characters", () => {
    const long = `Load each plugin's stylesheet so the browser can skip it. ${"z".repeat(240)}`;
    html(`<p>${long}</p>`);
    start({ dictionary: { ...DICT, [long]: "Длинное описание." } });
    expect(root.querySelector("p")?.textContent).toBe("Длинное описание.");
  });
});

describe("editor placeholder stylesheet", () => {
  const styles = () =>
    document.querySelectorAll<HTMLStyleElement>(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`);
  const PLACEHOLDER_DICT = { ...DICT, "Ask anything.": "Спроси о чём угодно." };

  it("is installed on start without touching the editor", () => {
    html(
      `<div class="tiptap ProseMirror" contenteditable="true">` +
        `<p class="is-empty is-editor-empty" data-placeholder="Ask anything."><br /></p>` +
        `</div>`,
    );
    const paragraph = root.querySelector("p")!;
    const changes: MutationRecord[] = [];
    const watcher = new MutationObserver((records) => changes.push(...records));
    watcher.observe(root, { subtree: true, attributes: true, childList: true });

    start({ dictionary: PLACEHOLDER_DICT });
    watcher.takeRecords().forEach((record) => changes.push(record));
    watcher.disconnect();

    expect(styles()).toHaveLength(1);
    expect(styles()[0]?.textContent).toContain(
      '[data-placeholder="Ask anything."]::before{content:"Спроси о чём угодно."}',
    );
    expect(paragraph.getAttribute("data-placeholder")).toBe("Ask anything.");
    expect(changes).toEqual([]);
  });

  it("is removed on stop", () => {
    const instance = start({ dictionary: PLACEHOLDER_DICT });
    expect(styles()).toHaveLength(1);
    instance.stop();
    translator = null;
    expect(styles()).toHaveLength(0);
  });

  it("is not added when no placeholder is translated", () => {
    start({ editorPlaceholders: [] });
    expect(styles()).toHaveLength(0);
  });

  describe("a placeholder that carries a number (#140)", () => {
    const followUp = compilePatterns("ru", [
      { en: "Write a follow-up for all {n} threads", text: "Напиши уточнение для всех тредов ({n})" },
      { en: "Reply to {name}", text: "Ответ для {name}" },
    ]);
    // bb 0.52's markup: the editor itself is translate="no".
    const editor = (placeholder: string) =>
      `<div class="tiptap ProseMirror" contenteditable="true" translate="no">` +
      `<p class="is-empty is-editor-empty" data-placeholder="${placeholder}"><br /></p>` +
      `</div>`;
    // A value found on the page: its rule leaves out an editor where bb's
    // English stays.
    const kept = `:not(:is(${PLACEHOLDER_KEPT_SELECTOR}) *)`;
    const rule = (english: string, translated: string) =>
      `:is(.ProseMirror,.tiptap)${kept} p.is-empty.is-editor-empty:first-child` +
      `[data-placeholder="${english}"]::before{content:"${translated}"}`;

    it("gets a rule for the value the editor shows, and the editor is never written", () => {
      html(editor("Write a follow-up for all 2 threads"));
      const paragraph = root.querySelector("p")!;
      const changes: MutationRecord[] = [];
      const watcher = new MutationObserver((records) => changes.push(...records));
      watcher.observe(root, { subtree: true, attributes: true, childList: true, characterData: true });

      const instance = start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      expect(styles()).toHaveLength(1);
      expect(styles()[0]?.textContent).toContain(
        rule("Write a follow-up for all 2 threads", "Напиши уточнение для всех тредов (2)"),
      );
      // The known values keep their rules, everywhere as before.
      expect(styles()[0]?.textContent).toContain(
        '[data-placeholder="Ask anything."]::before{content:"Спроси о чём угодно."}',
      );

      // Tiptap shows another count: one more rule, the stylesheet replaced.
      paragraph.setAttribute("data-placeholder", "Write a follow-up for all 5 threads");
      instance.flush();
      expect(styles()).toHaveLength(1);
      expect(styles()[0]?.textContent).toContain(
        rule("Write a follow-up for all 5 threads", "Напиши уточнение для всех тредов (5)"),
      );
      expect(styles()[0]?.textContent).toContain(
        rule("Write a follow-up for all 2 threads", "Напиши уточнение для всех тредов (2)"),
      );

      watcher.takeRecords().forEach((record) => changes.push(record));
      watcher.disconnect();
      // The only change in the editor is the one bb made.
      expect(changes.map((record) => [record.type, record.attributeName])).toEqual([["attributes", "data-placeholder"]]);
      expect(paragraph.getAttribute("data-placeholder")).toBe("Write a follow-up for all 5 threads");
    });

    it("gets a rule when an editor opens later (a dialog)", async () => {
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      expect(styles()[0]?.textContent).not.toContain("for all 3 threads");
      const dialog = document.createElement("div");
      dialog.setAttribute("role", "dialog");
      dialog.innerHTML = `<form data-promptbox="">${editor("Write a follow-up for all 3 threads")}</form>`;
      root.append(dialog);
      await vi.waitFor(() =>
        expect(styles()[0]?.textContent).toContain(
          rule("Write a follow-up for all 3 threads", "Напиши уточнение для всех тредов (3)"),
        ),
      );
    });

    it("gets a rule when the editor itself is added, or has no translate=\"no\"", async () => {
      html(`<div role="dialog"></div>`);
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      root.querySelector('[role="dialog"]')!.innerHTML = editor("Write a follow-up for all 8 threads");
      root.insertAdjacentHTML("beforeend", editor("Write a follow-up for all 9 threads").replace(' translate="no"', ""));
      await vi.waitFor(() => {
        expect(styles()[0]?.textContent).toContain(
          rule("Write a follow-up for all 8 threads", "Напиши уточнение для всех тредов (8)"),
        );
        expect(styles()[0]?.textContent).toContain(
          rule("Write a follow-up for all 9 threads", "Напиши уточнение для всех тредов (9)"),
        );
      });
    });

    it("gets no rule for a value nothing translates, none outside an editor, none off a paragraph", () => {
      html(
        editor("Type a message") +
          `<div data-placeholder="Write a follow-up for all 4 threads"></div>` +
          `<div class="tiptap ProseMirror"><span data-placeholder="Write a follow-up for all 6 threads"></span></div>`,
      );
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      expect(styles()[0]?.textContent).not.toContain("Type a message");
      expect(styles()[0]?.textContent).not.toContain("for all 4 threads");
      expect(styles()[0]?.textContent).not.toContain("for all 6 threads");
    });

    it.each([
      ["translate=\"no\"", `<div translate="no">`, `</div>`],
      ["translate=\"no\" with translate=\"yes\" further in", `<div translate="no"><div translate="yes">`, `</div></div>`],
      ["data-bb-i18n-skip", `<div data-bb-i18n-skip="">`, `</div>`],
      ["a message", `<div data-markdown-preview="">`, `</div>`],
    ])("does not look under %s, also when bb changes the value later", (_, opening, closing) => {
      html(`${opening}${editor("Write a follow-up for all 2 threads")}${closing}`);
      const instance = start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      root.querySelector("p")!.setAttribute("data-placeholder", "Write a follow-up for all 7 threads");
      instance.flush();
      expect(styles()[0]?.textContent).not.toContain("for all 2 threads");
      expect(styles()[0]?.textContent).not.toContain("for all 7 threads");
    });

    it("escapes the value in the selector and the translation in the content", () => {
      const value = 'Reply to a"b\\c</style>\t}';
      html(editor("x"));
      const paragraph = root.querySelector("p")!;
      paragraph.setAttribute("data-placeholder", value);
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      const sheet = styles()[0]!.sheet!;
      const rules = [...sheet.cssRules].filter(
        (cssRule): cssRule is CSSStyleRule =>
          cssRule instanceof CSSStyleRule && cssRule.selectorText.includes("Reply to"),
      );
      // One rule for the value, which selects the paragraph and nothing
      // else, and its translation as one string.
      expect(rules).toHaveLength(1);
      // jsdom's selector engine has no complex :not(); Chrome checks the rest.
      const selector = rules[0]!.selectorText.replace(kept, "");
      expect(selector).not.toBe(rules[0]!.selectorText);
      expect([...root.querySelectorAll(selector.replace("::before", ""))]).toEqual([paragraph]);
      expect(rules[0]!.style.getPropertyValue("content")).toContain('Ответ для a\\"b');
      expect(paragraph.getAttribute("data-placeholder")).toBe(value);
    });

    it("is off with an empty list", () => {
      html(editor("Write a follow-up for all 2 threads"));
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp, editorPlaceholders: [] });
      expect(styles()).toHaveLength(0);
    });

    it("does not let values nothing translates use up the cap", () => {
      html(
        Array.from({ length: MAX_FOUND_PLACEHOLDERS + 10 }, (_, index) => editor(`Type here ${index}`)).join("") +
          editor("Write a follow-up for all 5 threads"),
      );
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      expect(styles()[0]?.textContent).toContain(
        rule("Write a follow-up for all 5 threads", "Напиши уточнение для всех тредов (5)"),
      );
    });

    it("stops adding rules at the cap", () => {
      const counts = Array.from({ length: MAX_FOUND_PLACEHOLDERS + 1 }, (_, index) => index + 2);
      html(counts.map((count) => editor(`Write a follow-up for all ${count} threads`)).join(""));
      start({ dictionary: PLACEHOLDER_DICT, templates: followUp });
      const css = styles()[0]?.textContent ?? "";
      expect(css).toContain(`for all ${counts[MAX_FOUND_PLACEHOLDERS - 1]} threads"]`);
      expect(css).not.toContain(`for all ${counts[MAX_FOUND_PLACEHOLDERS]} threads"]`);
    });
  });
});

describe("context entries", () => {
  const CONTEXT_DICT = {
    ...DICT,
    New: "Новое",
    "New messages": "Новые сообщения",
    Default: "Стандарт",
    Providers: "Провайдеры",
    Mergeability: "Возможность слияния",
  };
  const rules = compileContext([
    { en: "New", text: "Новые", condition: "ancestorAriaLabel", value: "New messages" },
    { en: "Clean", text: "Без конфликтов", condition: "siblingText", value: "Mergeability" },
    { en: "Default", text: "По умолчанию", condition: "settingsSection", value: "Providers" },
    { en: "Send", text: "Send", condition: "siblingText", value: "Raw" },
  ]);
  const startWithContext = (options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) =>
    start({ dictionary: CONTEXT_DICT, context: rules, ...options });

  it("reads an ancestor's aria-label as the English it replaced", () => {
    // The tree walker reaches the divider's aria-label before the text inside:
    // by then it reads "Новые сообщения", and the entry still matches.
    html(`<div role="separator" aria-label="New messages"><span>New</span></div><p><span>New</span></p>`);
    startWithContext();
    const divider = root.querySelector('[role="separator"]')!;
    expect(divider.getAttribute("aria-label")).toBe("Новые сообщения");
    expect(divider.querySelector("span")?.textContent).toBe("Новые");
    expect(root.querySelector("p span")?.textContent).toBe("Новое");
  });

  it("matches an aria-label the plugin translated in an earlier pass", async () => {
    html(`<div aria-label="New messages" id="divider"></div>`);
    startWithContext();
    const divider = root.querySelector("#divider")!;
    expect(divider.getAttribute("aria-label")).toBe("Новые сообщения");
    const label = document.createElement("span");
    label.textContent = "New";
    divider.append(label);
    await vi.waitFor(() => expect(label.textContent).toBe("Новые"));
  });

  it("matches any ancestor, not only the parent, but not the element itself", () => {
    html(
      `<nav aria-label="New messages"><div><button><span>New</span></button></div></nav>` +
        `<button aria-label="New messages" title="New">x</button>`,
    );
    startWithContext();
    expect(root.querySelector("nav span")?.textContent).toBe("Новые");
    expect(root.querySelector("button[title]")?.getAttribute("title")).toBe("Новое");
  });

  it("reads a sibling's text as the English it replaced", () => {
    html(
      `<div><span>Mergeability</span><span>Clean</span></div>` +
        `<div><span><b>Mergeability</b></span> <span>Clean</span></div>` +
        `<div><span>Clean</span></div>`,
    );
    startWithContext();
    const rows = root.querySelectorAll("div");
    expect(rows[0]!.textContent).toBe("Возможность слиянияБез конфликтов");
    expect(rows[1]!.querySelector("span:last-child")?.textContent).toBe("Без конфликтов");
    // Without the sibling, a key with no exact entry stays English.
    expect(rows[2]!.textContent).toBe("Clean");
  });

  it("finds a sibling next to the label's element and next to the text itself", () => {
    html(`<p>Clean<span>Mergeability</span></p><dl><dt>Mergeability</dt><dd><b>Clean</b></dd></dl>`);
    startWithContext();
    expect(root.querySelector("p")?.firstChild?.nodeValue).toBe("Без конфликтов");
    // Two levels up is too far: "Clean" in <b>, whose parent <dd> sits next to <dt>.
    expect(root.querySelector("dd b")?.textContent).toBe("Clean");
  });

  it("scopes an entry to bb's settings section by its English anchor", () => {
    html(
      `<section data-settings-anchor="Providers"><h2>Providers</h2><div><span>Codex</span><span>Default</span></div></section>` +
        `<section data-settings-anchor="Appearance"><button aria-label="Default">Default</button></section>`,
    );
    startWithContext();
    const [providers, appearance] = root.querySelectorAll("section");
    expect(providers!.querySelector("h2")?.textContent).toBe("Провайдеры");
    expect(providers!.querySelector("span:last-child")?.textContent).toBe("По умолчанию");
    expect(appearance!.querySelector("button")?.textContent).toBe("Стандарт");
    expect(appearance!.querySelector("button")?.getAttribute("aria-label")).toBe("Стандарт");
  });

  it("translates attributes in context too", () => {
    html(`<section data-settings-anchor="Providers"><span title="Default">D</span></section>`);
    startWithContext();
    expect(root.querySelector("span")?.getAttribute("title")).toBe("По умолчанию");
  });

  it("never translates inside protected subtrees, whatever matches around them", () => {
    html(
      `<div aria-label="New messages"><div data-message-column=""><p>New</p></div><code>New</code></div>` +
        `<section data-settings-anchor="Providers"><pre>Default</pre><textarea>Default</textarea></section>`,
    );
    startWithContext();
    expect(root.querySelector("[data-message-column] p")?.textContent).toBe("New");
    expect(root.querySelector("code")?.textContent).toBe("New");
    expect(root.querySelector("pre")?.textContent).toBe("Default");
    expect(root.querySelector("textarea")?.textContent).toBe("Default");
  });

  it("keeps a label English where an entry says so, and does not collect it", () => {
    html(`<div><span>Raw</span><span>Send</span></div><button>Send</button>`);
    const instance = startWithContext({ collectMissing: true });
    expect(root.querySelector("div span:last-child")?.textContent).toBe("Send");
    expect(root.querySelector("button")?.textContent).toBe("Отправить");
    expect(instance.missingStrings()).toEqual([{ text: "Raw", count: 1 }]);
  });

  it("collects a key that only has context entries where none holds", () => {
    html(`<span>Clean</span>`);
    const instance = startWithContext({ collectMissing: true });
    expect(instance.missingStrings().map((row) => row.text)).toEqual(["Clean"]);
  });

  it("translates again in context when React puts the English back", async () => {
    html(`<div aria-label="New messages"><span>New</span></div>`);
    startWithContext();
    const span = root.querySelector("span")!;
    expect(span.textContent).toBe("Новые");
    span.firstChild!.nodeValue = "New";
    await vi.waitFor(() => expect(span.textContent).toBe("Новые"));
  });

  it("restores context translations on turn-off like any other", () => {
    html(
      `<div aria-label="New messages"><span>New</span></div>` +
        `<section data-settings-anchor="Providers"><span title="Default">Default</span></section>`,
    );
    const instance = startWithContext();
    expect(instance.stats()).toMatchObject({ textNodes: 2, attributes: 2 });
    instance.stop();
    translator = null;
    expect(root.querySelector("div")?.getAttribute("aria-label")).toBe("New messages");
    expect(root.querySelector("div span")?.textContent).toBe("New");
    expect(root.querySelector("section span")?.textContent).toBe("Default");
    expect(root.querySelector("section span")?.getAttribute("title")).toBe("Default");
  });

  it("switches language through English: the next language sees the originals", () => {
    html(`<div aria-label="New messages"><span>New</span></div><p>New</p>`);
    const russian = startWithContext();
    russian.stop();
    translator = null;
    const german = start({
      dictionary: { New: "Neu", "New messages": "Neue Nachrichten" },
      context: compileContext([{ en: "New", text: "Neue", condition: "ancestorAriaLabel", value: "New messages" }]),
    });
    expect(root.querySelector("div")?.getAttribute("aria-label")).toBe("Neue Nachrichten");
    expect(root.querySelector("div span")?.textContent).toBe("Neue");
    expect(root.querySelector("p")?.textContent).toBe("Neu");
    german.stop();
    translator = null;
    expect(root.innerHTML).toBe(`<div aria-label="New messages"><span>New</span></div><p>New</p>`);
  });

  it("reads the English bb wrote last, not the first one (and restores that)", async () => {
    html(`<div aria-label="Settings" id="divider"></div><p>Settings</p>`);
    const instance = startWithContext();
    const divider = root.querySelector("#divider")!;
    const text = root.querySelector("p")!.firstChild as Text;
    expect(divider.getAttribute("aria-label")).toBe("Настройки");
    divider.setAttribute("aria-label", "New messages");
    text.data = "Send";
    await vi.waitFor(() => expect(divider.getAttribute("aria-label")).toBe("Новые сообщения"));
    await vi.waitFor(() => expect(text.data).toBe("Отправить"));
    const label = document.createElement("span");
    label.textContent = "New";
    divider.append(label);
    await vi.waitFor(() => expect(label.textContent).toBe("Новые"));
    instance.stop();
    translator = null;
    expect(divider.getAttribute("aria-label")).toBe("New messages");
    expect(text.data).toBe("Send");
  });

  it("translates a moved label for its new place", async () => {
    html(`<div aria-label="New messages"><span id="moved">New</span></div><p id="plain"></p><section></section>`);
    startWithContext();
    const label = root.querySelector("#moved")!;
    expect(label.textContent).toBe("Новые");
    root.querySelector("#plain")!.append(label);
    await vi.waitFor(() => expect(label.textContent).toBe("Новое"));
    root.querySelector('[aria-label="Новые сообщения"]')!.append(label);
    await vi.waitFor(() => expect(label.textContent).toBe("Новые"));
  });

  it("gives a moved label its English back where it has no translation", async () => {
    html(`<div><span>Mergeability</span><span id="clean">Clean</span></div><p id="plain"></p>`);
    const instance = startWithContext();
    const label = root.querySelector("#clean")!;
    expect(label.textContent).toBe("Без конфликтов");
    root.querySelector("#plain")!.append(label);
    await vi.waitFor(() => expect(label.textContent).toBe("Clean"));
    instance.stop();
    translator = null;
    expect(label.textContent).toBe("Clean");
  });

  it("looks at the same siblings for the text and the hint of one element", () => {
    html(
      `<div><span>Mergeability</span><div><button title="Clean">Clean</button></div></div>` +
        `<div><span>Mergeability</span><button title="Clean">Clean</button></div>`,
    );
    startWithContext();
    const [far, near] = root.querySelectorAll("button");
    expect([far!.textContent, far!.getAttribute("title")]).toEqual(["Clean", "Clean"]);
    expect([near!.textContent, near!.getAttribute("title")]).toEqual(["Без конфликтов", "Без конфликтов"]);
  });

  it("reads the rows of a list once per pass, not once per row", () => {
    html(`<ul>${"<li>Clean</li>".repeat(200)}</ul>`);
    const walkers = vi.spyOn(Document.prototype, "createTreeWalker");
    startWithContext();
    // The pass's own walker plus one per row read as a sibling.
    expect(walkers.mock.calls.length).toBeLessThanOrEqual(201);
    walkers.mockRestore();
    expect(root.querySelector("li")?.textContent).toBe("Clean");
  });

  it("does not read huge siblings", () => {
    html(`<div><span>${"Mergeability ".repeat(100)}</span><span>Clean</span></div>`);
    startWithContext();
    expect(root.querySelector("span:last-child")?.textContent).toBe("Clean");
  });

  it("behaves exactly as without context when the language has none", () => {
    const markup =
      `<div aria-label="New messages"><span>New</span></div>` +
      `<section data-settings-anchor="Providers"><span title="Default">Default</span></section>`;
    html(markup);
    const plain = start({ dictionary: CONTEXT_DICT });
    const without = root.innerHTML;
    plain.stop();
    translator = null;
    html(markup);
    start({ dictionary: CONTEXT_DICT, context: compileContext([]) });
    expect(root.innerHTML).toBe(without);
  });
});
