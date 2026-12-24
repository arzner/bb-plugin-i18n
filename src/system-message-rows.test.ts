// @vitest-environment jsdom
/**
 * A system message's title in a thread's timeline (#403), on bb 0.52.0's
 * markup, in every language: bb builds it from segments (thread-detail
 * `zL`) and renders one span each (`bL` in the row's header, `kL`):
 *
 * - "Delivered" + <tool> + "result" (`tool-result-delivered`): a row entry,
 *   the tool's name as written, worded as the queue's notice
 *   ("Delivered {name} result" of `queued-notice`, #389);
 * - "Continued in" + <path> (`environment-directory-updated`, the subject
 *   always a directory): the exact entry, worded as the queue's notice.
 */
import { afterEach, describe, expect, it } from "vitest";

import { dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A segment (`gL`): bb's words in the muted tone, a name (`IL`) emphasized and truncated. */
const segment = (id: string, text: string, name: boolean) =>
  `<span id="${id}" class="${name ? "min-w-0 truncate whitespace-pre text-foreground" : "shrink-0 whitespace-pre text-muted-foreground"}">${escape(text)}</span>`;

/**
 * A system message's row (bb 0.52.0 thread-detail, `kL` with `bL`): its
 * icon (`HL`) and its title, the segments joined by spaces, the `title`
 * their text joined so (`plain`).
 */
function systemMessage(icon: string, segments: readonly (readonly [string, boolean])[]) {
  const spans = segments.map(([text, name], index) => segment(`s${index}`, text, name)).join(" ");
  const plain = segments.map(([text]) => text).join(" ");
  document.body.innerHTML =
    `<div data-timeline-row-id="thr_1:user:41" class="relative"><div class="w-full rounded-md text-muted-foreground"><div class="group/timeline-row">` +
    `<button type="button" aria-expanded="false" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm cursor-pointer px-2 flex w-full justify-start py-0 leading-5">` +
    `<span class="min-w-0 max-w-full"><span class="inline-flex min-w-0 max-w-full items-center gap-1.5">` +
    `<svg data-icon="${icon}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>` +
    `<span id="title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(plain)}">${spans}</span>` +
    `</span></span></button></div></div></div>`;
}

const start = (locale: (typeof REGISTRY)[number]) => {
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    rows: rowsFor(locale),
    nameHints: nameHintsFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
};

const title = () => document.getElementById("title")!;
/** The row as it shows its pieces, bb's spaces between them as the row leaves them: what its `title` says (#451). */
const shown = () => title().textContent!.replace(/\s+/g, " ").trim();
/** The row's words without the spaces between its spans, which bb's flex layout does not show. */
const words = (text: string) => text.replace(/\s+/g, "");

/** Tools as bb writes their names, also ones that read like bb's words. */
const TOOLS = ["Bash", "ask_user_question", "mcp__notes__search", "Read", "Settings", "QA (empty)", "Delivered", "result", "Delivered Bash result"];

describe.each(REGISTRY)("a system message's title in the timeline (#403) in %s", (locale) => {
  const queued = (english: string, name: string) => nameHintsFor(locale)!.translate("queued-notice", english, name);

  it.each(TOOLS)("reads \"Delivered %s result\" as the queue does, the tool as written", (tool) => {
    systemMessage("Toolbox", [["Delivered", false], [tool, true], ["result", false]]);
    start(locale);
    expect(document.getElementById("s1")!.textContent).toBe(tool);
    const expected = queued(`Delivered ${tool} result`, tool);
    expect(expected).not.toBeNull();
    expect(words(title().textContent!)).toBe(words(expected!));
    expect(title().textContent).not.toMatch(/__BB_/);
    for (const id of ["s0", "s2"]) {
      const text = document.getElementById(id)!.textContent!;
      if (tool !== "Delivered") expect(text, id).not.toContain("Delivered");
      if (tool !== "result") expect(text, id).not.toContain("result");
    }
    // The row's hint says what the row shows (#451), the tool as written.
    expect(title().getAttribute("title")).toBe(shown());
    expect(title().getAttribute("title")).toContain(tool);
  });

  it("puts the English back on stop and follows a renamed tool", async () => {
    systemMessage("Toolbox", [["Delivered", false], ["Bash", true], ["result", false]]);
    start(locale);
    document.getElementById("s1")!.textContent = "Edit";
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
    expect(words(title().textContent!)).toBe(words(queued("Delivered Edit result", "Edit")!));
    translator!.stop();
    translator = null;
    expect(title().textContent).toBe("Delivered Edit result");
  });

  it("leaves a tool's name alone without bb's words around it", () => {
    systemMessage("Toolbox", [["Delivered", false], ["Bash", true]]);
    start(locale);
    expect(document.getElementById("s1")!.textContent).toBe("Bash");
    expect(document.getElementById("s0")!.textContent).toBe(dictionaryFor(locale)["Delivered"]);
  });

  // Paths that read like bb's labels a template reads elsewhere (#403 review).
  it.each(["/work/bb-plugin-i18n", "/tmp/Continued in", "C:\\work\\api", "/work/QA (empty)", "/work/QA is offline", "Settings"])("reads \"Continued in %s\" as the queue does, the path as written", (path) => {
    systemMessage("FolderOpen", [["Continued in", false], [path, true]]);
    start(locale);
    expect(document.getElementById("s1")!.textContent).toBe(path);
    expect(words(title().textContent!)).toBe(words(queued(`Continued in ${path}`, path)!));
    expect(title().getAttribute("title")).toBe(shown());
    expect(title().getAttribute("title")).toContain(path);
  });
});

describe("the wording of a system message in ja and ko (#403)", () => {
  it("names a directory in ja, not a thread", () => {
    expect(dictionaryFor("ja")["Continued in"]).toBe("続行先：");
    expect(dictionaryFor("ko")["Continued in"]).toBe("다음에서 계속됨:");
  });

  it("reads the tool's result in ja and ko with bb's words first, in the row and the queue", () => {
    for (const [locale, expected] of [
      ["ja", "配信済み：Bash の結果"],
      ["ko", "전달됨: Bash 결과"],
      ["ru", "Доставлен результат Bash"],
      ["de", "Ergebnis von Bash zugestellt"],
    ] as const) {
      systemMessage("Toolbox", [["Delivered", false], ["Bash", true], ["result", false]]);
      start(locale);
      expect(title().textContent!.replace(/\s+/g, " ").trim(), locale).toBe(expected);
      expect(nameHintsFor(locale)!.translate("queued-notice", "Delivered Bash result", "Bash"), locale).toBe(expected);
      translator!.stop();
      translator = null;
    }
  });
});
