// @vitest-environment jsdom
/**
 * The last tooltips the live check left English on bb 0.52.0, on bb's
 * markup in every language:
 *
 * - #457: a thread's changed files in the Git plugin's section of its info
 *   panel, the `title` of a file's button ("Modified · <path>", the place
 *   `changed-file`): bb's state in the language's words, the path whole and
 *   as written. A commit's row, whose `title` is its subject, stays as
 *   written.
 * - #460: the buttons under a message ("Copy message", "Edit message",
 *   "Message actions"), their hints and the tooltips over them, read
 *   although the message's column around them keeps its hints as written;
 *   the message's words and the row's metadata stay as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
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

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** A plugin's root (index `$M`): bb names the plugin on it. */
const plugin = (id: string, markup: string) => `<div data-bb-plugin-root="" data-bb-plugin="${id}">${markup}</div>`;

/** bb's file states (git `Ci`): the state's word, its icon. */
const STATES = [
  ["Modified", "DiffModified"],
  ["Added", "DiffAdded"],
  ["Deleted", "DiffRemoved"],
  ["Renamed", "DiffRenamed"],
  ["Copied", "Copy"],
  ["Conflict", "DiffConflict"],
  ["Unknown", "CircleQuestion"],
] as const;

const ROW = "group relative -mx-1 flex h-6 max-md:pointer-coarse:h-7 min-w-0 items-center gap-1.5 rounded px-1 transition-colors";
const BUTTON = "min-w-0 cursor-pointer truncate text-left text-xs leading-5 text-foreground no-underline after:absolute after:inset-0";

/**
 * A changed file's row (git `Pi` in the plugin kit's row, plugin-frontend
 * `Kd`): the state's icon (`role="img"`, its tooltip's trigger), the button
 * with the file's name, the folder after it, the action that opens it.
 */
const fileRow = (id: string, state: string, icon: string, path: string) => {
  const cut = path.lastIndexOf("/");
  const name = path.slice(cut + 1);
  return (
    `<li class="${ROW}"><span role="img" id="${id}-state" aria-label="${escape(state)}" class="flex size-3 shrink-0 items-center justify-center relative z-10" data-state="closed">` +
    `<svg data-icon="${icon}" aria-hidden="true"></svg></span>` +
    `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2"><button type="button" id="${id}" title="${escape(`${state} · ${path}`)}" class="${BUTTON}">${escape(name)}</button>` +
    (cut <= 0 ? "" : `<span class="min-w-0 max-w-44 text-2xs text-subtle-foreground [flex-shrink:9999]">${escape(path.slice(0, cut + 1))}</span>`) +
    `<button type="button" aria-label="Open file in tab" class="relative z-10 flex size-5 shrink-0"><svg data-icon="ExternalLink"></svg></button></span></li>`
  );
};

/** A commit's row (git `Ri`): a dot before it, its subject as the button's text and `title`. */
const commitRow = (id: string, subject: string) =>
  `<li class="${ROW}"><span class="flex size-3 shrink-0 items-center justify-center"><span class="size-[7px] rounded-full border"></span></span>` +
  `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2"><button type="button" id="${id}" title="${escape(subject)}" class="${BUTTON}">${escape(subject)}</button></span></li>`;

/** The Git plugin's section of a thread's info panel (the plugin kit's `experimental_InfoSection`), its lists. */
const changes = (rows: string, root = true) => {
  const section = `<section data-info-section="" class="min-w-0"><h3 class="text-xs">Changes</h3><ul class="flex flex-col">${rows}</ul></section>`;
  return root ? plugin("bb--git", section) : section;
};

/** Radix's tooltip in its portal, while open: its trigger names it in `aria-describedby`. */
const tooltip = (text: string, id: string) =>
  `<div data-radix-popper-content-wrapper=""><div data-side="bottom" data-state="delayed-open" role="tooltip" id="${id}" class="z-50 rounded-md px-3 py-1.5 text-xs">` +
  `<span id="${id}-text">${escape(text)}</span></div></div>`;

const ACTION =
  "inline-flex size-5 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground opacity-0 transition-opacity group-hover/message:opacity-100";

/** A message's action (thread-detail `pB` in `mB`): an icon, its label as the hint, its tooltip's trigger. */
const action = (id: string, label: string, icon: string, tip?: string) =>
  `<button type="button" id="${id}" class="${ACTION}" aria-label="${escape(label)}" data-state="${tip === undefined ? "closed" : "delayed-open"}"` +
  (tip === undefined ? "" : ` aria-describedby="${tip}"`) +
  `><svg data-icon="${icon}" aria-hidden="true"></svg></button>`;

/**
 * A message's action row (thread-detail `vB`): the actions, the button of
 * its menu, and the row's metadata (plugins' slots) on the side of the
 * message's start.
 */
const actionRow = (actions: string, metadata = "") =>
  `<div class="relative w-full h-5 max-md:pointer-coarse:h-7">` +
  `<div class="absolute top-0 flex w-max items-center gap-2 data-[menu-open]:[&_button]:opacity-100 left-0 -ml-1">` +
  `<div class="flex max-w-full items-center gap-2 overflow-hidden max-md:pointer-coarse:-m-1.5">${actions}` +
  `<button type="button" id="more" class="${ACTION} -ml-1" aria-label="Message actions" data-no-sidebar-swipe="" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-icon="MoreHorizontal"></svg></button></div>` +
  `<div class="hidden items-center gap-2 whitespace-nowrap text-xs" id="metadata" aria-label="Message metadata" data-message-action-metadata="">${metadata}</div>` +
  `</div></div>`;

/** The actions bb registers for an agent's message (thread-detail), the copy action's tooltip open. */
const ACTIONS =
  action("copy", "Copy message", "Copy", "radix-_r_7_") + action("edit", "Edit message", "Edit") + action("add", "Add to chat", "MessageSquarePlus") + action("link", "Copy link", "Link");

/** An agent's message (thread-detail `DB`): its text, then the action row, in its column. */
const agentMessage = (text: string, row = actionRow(ACTIONS)) =>
  `<div data-timeline-row-id="thr:msg:1"><div class="min-w-0" data-message-column="assistant">` +
  `<div data-markdown-preview=""><p id="text">${escape(text)}</p><button type="button" id="in-text" aria-label="Copy message" title="Copy message"></button></div>` +
  `${row}</div></div>`;

/** A person's message (thread-detail `EB`): the bubble, then the action row under it, at its end. */
const userMessage = (text: string) =>
  `<div class="w-full" data-message-column=""><div class="group/message ml-auto flex w-fit max-w-[70%] flex-col items-end">` +
  `<div class="flex w-fit max-w-full flex-col items-end"><div class="max-w-full rounded-xl border px-4 py-2.5 text-sm"><div data-markdown-preview=""><p id="user-text">${escape(text)}</p></div></div>` +
  actionRow(action("user-copy", "Copy message", "Copy") + action("user-edit", "Edit message", "Edit")).replace(' id="more"', ' id="user-more"').replace(' id="metadata"', ' id="user-metadata"') +
  `</div></div></div>`;

/** Paths that read like bb's words, a template's, or hold bb's separator. */
const PATHS = ["README.md", "dialogs/edit-me.txt", "Settings", "src/Modified · notes.md", "docs/Open in TextMate"];

describe.each(REGISTRY)("the last tooltips in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;

  function start(markup: string) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  describe("a changed file's title in the Git plugin (#457)", () => {
    it.each(PATHS)("reads bb's state in the language's words, the path %j whole", (path) => {
      start(changes(STATES.map(([state, icon], index) => fileRow(`file-${index}`, state, icon, path)).join("")));
      STATES.forEach(([state], index) => {
        const english = `${state} · ${path}`;
        const expected = hints.translate("changed-file", english, path);
        expect(expected, english).not.toBeNull();
        expect(expected, english).not.toBe(english);
        expect(expected!.endsWith(` · ${path}`), english).toBe(true);
        expect(byId(`file-${index}`).getAttribute("title"), english).toBe(expected);
        // The state's icon beside it reads its exact entry; the file's name stays a name.
        expect(byId(`file-${index}-state`).getAttribute("aria-label"), state).toBe(translateValue(dictionary, state) ?? state);
        expect(byId(`file-${index}`).textContent, english).toBe(path.slice(path.lastIndexOf("/") + 1));
      });
    });

    it("reads it without the plugin's root around the section too", () => {
      start(changes(fileRow("file", "Deleted", "DiffRemoved", "Settings"), false));
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Deleted · Settings", "Settings"));
      expect(byId("file").textContent).toBe("Settings");
    });

    it("gives the English back when bb writes another path, and reads the new one", async () => {
      start(changes(fileRow("file", "Modified", "DiffModified", "README.md")));
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Modified · README.md", "README.md"));
      byId("file-state").setAttribute("aria-label", "Deleted");
      byId("file").setAttribute("title", "Deleted · docs/old.md");
      await settle();
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Deleted · docs/old.md", "docs/old.md"));
      // A state its icon does not name: bb's English, the whole title a name's.
      byId("file").setAttribute("title", "Renamed · docs/new.md");
      await settle();
      expect(byId("file").getAttribute("title")).toBe("Renamed · docs/new.md");
      byId("file").setAttribute("title", "Deleted · docs/old.md");
      await settle();
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Deleted · docs/old.md", "docs/old.md"));
      // Moved under translate="no": English again.
      const off = document.createElement("div");
      off.setAttribute("translate", "no");
      document.body.append(off);
      off.append(document.querySelector("section[data-info-section]")!);
      await settle();
      expect(byId("file").getAttribute("title")).toBe("Deleted · docs/old.md");
      // Moved back out: read again.
      document.body.append(document.querySelector("section[data-info-section]")!);
      await settle();
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Deleted · docs/old.md", "docs/old.md"));
      translator!.stop();
      translator = null;
      expect(byId("file").getAttribute("title")).toBe("Deleted · docs/old.md");
    });

    it("reads the title again when only the row's icon names another state", async () => {
      start(changes(fileRow("file", "Modified", "DiffModified", "Settings").replace('title="Modified · Settings"', 'title="Deleted · Settings"')));
      expect(byId("file").getAttribute("title")).toBe("Deleted · Settings");
      byId("file-state").setAttribute("aria-label", "Deleted");
      await settle();
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Deleted · Settings", "Settings"));
      byId("file-state").setAttribute("aria-label", "Added");
      await settle();
      expect(byId("file").getAttribute("title")).toBe("Deleted · Settings");
    });

    it("gives a button moved into a file's place its other hints back, its title read there", async () => {
      start(
        changes(fileRow("file", "Modified", "DiffModified", "Settings")) +
          `<div id="elsewhere"><button type="button" id="moved" aria-label="Settings" title="Modified · Settings">Settings</button></div>`,
      );
      expect(byId("moved").getAttribute("aria-label")).toBe(translateValue(dictionary, "Settings", templates) ?? "Settings");
      byId("file").replaceWith(byId("moved"));
      await settle();
      expect(byId("moved").getAttribute("aria-label")).toBe("Settings");
      expect(byId("moved").getAttribute("title")).toBe(hints.translate("changed-file", "Modified · Settings", "Settings"));
      expect(byId("moved").textContent).toBe("Settings");
    });

    it("leaves another plugin's row of the same markup as written", () => {
      start(plugin("acme-notes", changes(fileRow("foreign", "Modified", "CircleQuestion", "Settings"), false)));
      expect(byId("foreign").getAttribute("title")).toBe("Modified · Settings");
    });

    it("leaves a commit's subject, a title outside an info section, a row without bb's state or with another as written", () => {
      const strayRow = fileRow("stray", "Added", "DiffAdded", "notes.md").replace(/ role="img" id="stray-state" aria-label="Added"/, "");
      const otherState = fileRow("other", "Modified", "DiffModified", "a.md").replace('title="Modified · a.md"', 'title="Added · a.md"');
      start(
        changes(commitRow("commit", "Added · docs") + commitRow("commit-2", "Modified · README.md") + strayRow + otherState) +
          `<ul>${fileRow("outside", "Modified", "DiffModified", "README.md")}</ul>` +
          `<div data-bb-i18n-skip="">${changes(fileRow("skipped", "Modified", "DiffModified", "README.md"))}</div>`,
      );
      expect(byId("commit").getAttribute("title")).toBe("Added · docs");
      expect(byId("commit").textContent).toBe("Added · docs");
      expect(byId("commit-2").getAttribute("title")).toBe("Modified · README.md");
      expect(byId("stray").getAttribute("title")).toBe("Added · notes.md");
      expect(byId("other").getAttribute("title")).toBe("Added · a.md");
      expect(byId("outside").getAttribute("title")).toBe("Modified · README.md");
      expect(byId("skipped").getAttribute("title")).toBe("Modified · README.md");
    });
  });

  describe("a message's action buttons (#460)", () => {
    const word = (english: string) => translateValue(dictionary, english, templates) ?? english;

    it("reads bb's buttons and the tooltip over one, the message and its metadata as written", () => {
      start(agentMessage("Copy message", actionRow(ACTIONS, `<span id="meta" title="Copy message">Copy message</span>`)) + tooltip("Copy message", "radix-_r_7_"));
      for (const [id, english] of [["copy", "Copy message"], ["edit", "Edit message"], ["add", "Add to chat"], ["link", "Copy link"], ["more", "Message actions"]]) {
        expect(word(english), english).not.toBe(english);
        expect(byId(id).getAttribute("aria-label"), english).toBe(word(english));
      }
      expect(byId("radix-_r_7_-text").textContent).toBe(word("Copy message"));
      expect(byId("text").textContent).toBe("Copy message");
      expect(byId("in-text").getAttribute("aria-label")).toBe("Copy message");
      expect(byId("in-text").getAttribute("title")).toBe("Copy message");
      expect(byId("metadata").getAttribute("aria-label")).toBe("Message metadata");
      expect(byId("meta").getAttribute("title")).toBe("Copy message");
      expect(byId("meta").textContent).toBe("Copy message");
    });

    it("reads a person's message's buttons under the bubble", () => {
      start(userMessage("Edit message"));
      expect(byId("user-copy").getAttribute("aria-label")).toBe(word("Copy message"));
      expect(byId("user-edit").getAttribute("aria-label")).toBe(word("Edit message"));
      expect(byId("user-more").getAttribute("aria-label")).toBe(word("Message actions"));
      expect(byId("user-text").textContent).toBe("Edit message");
    });

    it("reads a row bb draws later or anew, a label bb changes, and gives the English back when turned off", async () => {
      start(agentMessage("Done", ""));
      const column = document.querySelector("[data-message-column]")!;
      column.insertAdjacentHTML("beforeend", actionRow(action("copy", "Copy message", "Copy")));
      await settle();
      expect(byId("copy").getAttribute("aria-label")).toBe(word("Copy message"));
      expect(byId("more").getAttribute("aria-label")).toBe(word("Message actions"));
      byId("copy").setAttribute("aria-label", "Edit message");
      await settle();
      expect(byId("copy").getAttribute("aria-label")).toBe(word("Edit message"));
      // bb's icon turns into a check once copied: the button keeps its reading.
      byId("copy").replaceChildren(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
      await settle();
      expect(byId("copy").getAttribute("aria-label")).toBe(word("Edit message"));
      translator!.stop();
      translator = null;
      expect(byId("copy").getAttribute("aria-label")).toBe("Edit message");
      expect(byId("more").getAttribute("aria-label")).toBe("Message actions");
    });

    it("keeps the same markup English in a message's text, under data-bb-i18n-skip and outside a message", () => {
      const lookalike = actionRow(action("lookalike", "Copy message", "Copy")).replace(' id="more"', ' id="lookalike-more"').replace(' id="metadata"', "");
      start(
        `<div data-message-column="assistant"><div data-markdown-preview="">${lookalike}</div></div>` +
          `<div data-bb-i18n-skip="">${agentMessage("Hi")}</div>`,
      );
      expect(byId("lookalike").getAttribute("aria-label")).toBe("Copy message");
      expect(byId("lookalike-more").getAttribute("aria-label")).toBe("Message actions");
      expect(byId("copy").getAttribute("aria-label")).toBe("Copy message");
      expect(byId("more").getAttribute("aria-label")).toBe("Message actions");
    });

    it("keeps a plugin's markup like bb's row in the row's metadata English", () => {
      const lookalike = actionRow(action("meta-copy", "Copy message", "Copy", "radix-_r_8_")).replace(' id="more"', ' id="meta-more"').replace(' id="metadata"', "");
      start(agentMessage("Hi", actionRow(ACTIONS, lookalike)) + tooltip("Copy message", "radix-_r_8_"));
      expect(byId("copy").getAttribute("aria-label")).toBe(word("Copy message"));
      expect(byId("meta-copy").getAttribute("aria-label")).toBe("Copy message");
      expect(byId("meta-more").getAttribute("aria-label")).toBe("Message actions");
      expect(byId("radix-_r_8_-text").textContent).toBe("Copy message");
    });

    it("gives the English back when bb moves the message under translate=\"no\", the open tooltip too", async () => {
      start(agentMessage("Hi") + tooltip("Copy message", "radix-_r_7_"));
      expect(byId("copy").getAttribute("aria-label")).toBe(word("Copy message"));
      expect(byId("radix-_r_7_-text").textContent).toBe(word("Copy message"));
      const off = document.createElement("div");
      off.setAttribute("translate", "no");
      off.append(document.querySelector("[data-timeline-row-id]")!);
      document.body.prepend(off);
      await settle();
      expect(byId("copy").getAttribute("aria-label")).toBe("Copy message");
      expect(byId("more").getAttribute("aria-label")).toBe("Message actions");
      expect(byId("radix-_r_7_-text").textContent).toBe("Copy message");
    });

    it("gives the English back to a button bb moves into the message's text", async () => {
      start(agentMessage("Hi"));
      expect(byId("edit").getAttribute("aria-label")).toBe(word("Edit message"));
      document.querySelector("[data-markdown-preview]")!.append(byId("edit"));
      await settle();
      expect(byId("edit").getAttribute("aria-label")).toBe("Edit message");
    });
  });
});
