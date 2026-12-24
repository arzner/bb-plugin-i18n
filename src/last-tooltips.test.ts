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

/** The Git plugin's section of a thread's info panel, its lists. */
const changes = (rows: string) => plugin("bb--git", `<section><ul class="flex flex-col">${rows}</ul></section>`);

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
        // The state's icon beside it reads its exact entry.
        expect(byId(`file-${index}-state`).getAttribute("aria-label"), state).toBe(translateValue(dictionary, state) ?? state);
      });
    });

    it("gives the English back when bb writes another path, and reads the new one", async () => {
      start(changes(fileRow("file", "Modified", "DiffModified", "README.md")));
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Modified · README.md", "README.md"));
      byId("file").setAttribute("title", "Deleted · docs/old.md");
      await settle();
      expect(byId("file").getAttribute("title")).toBe(hints.translate("changed-file", "Deleted · docs/old.md", "docs/old.md"));
      translator!.stop();
      translator = null;
      expect(byId("file").getAttribute("title")).toBe("Deleted · docs/old.md");
    });

    it("leaves a commit's subject, a title outside the Git plugin and a row without bb's state as written", () => {
      const strayRow = fileRow("stray", "Added", "DiffAdded", "notes.md").replace(/ role="img" id="stray-state" aria-label="Added"/, "");
      start(
        changes(commitRow("commit", "Added · docs") + commitRow("commit-2", "Modified · README.md") + strayRow) +
          `<ul>${fileRow("outside", "Modified", "DiffModified", "README.md")}</ul>`,
      );
      expect(byId("commit").getAttribute("title")).toBe("Added · docs");
      expect(byId("commit-2").getAttribute("title")).toBe("Modified · README.md");
      expect(byId("stray").getAttribute("title")).toBe("Added · notes.md");
      expect(byId("outside").getAttribute("title")).toBe("Modified · README.md");
    });
  });
});
