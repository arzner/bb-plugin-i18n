// @vitest-environment jsdom
/**
 * #358 on bb 0.52.0's markup, in every language: a timeline row of one
 * piece has no lead of bb's to tell it by.
 *
 * - A reasoning row (thread-detail `Ap`, its icon `AiBrain01`) and the
 *   ongoing indicator below the timeline (`SG`) show the heading of the
 *   agent's reasoning while it runs (a Codex agent's "Running tests"):
 *   kept as written, text and `title`; bb's own "Thinking…", "Thought" and
 *   "Working..." are translated.
 * - A command's row with the agent's description (`Hf`) has the markup of a
 *   provider's label of a tool without a title (`Bf`): such a row of one
 *   piece is read by exact entries only, never by a template ("Open
 *   README.md in editor" stays as written). Its `title` reads as the piece
 *   does, bb's duration after it as written.
 * - The labels a provider builds from a tool's name ("Running mcp__notes",
 *   "Ran mcp__notes") are read in a tool's row only (`tool-row`): alone in a
 *   row with a tool's icon, or before the provider's title, which stays as
 *   written with the row's `title`.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { joinSummaryStatus } from "./summary-status.js";
import { ICON_ROW_TITLE_SELECTOR, ONGOING_TITLE_SELECTOR, REASONING_TITLE_SELECTOR, TOOL_ROW_TITLE_SELECTOR, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup (thread-detail)
// ---------------------------------------------------------------------------

interface PieceOptions {
  /** bb's emphasized style (`cL`), for a piece after a lead. */
  readonly em?: boolean;
  /** The row runs: the piece shimmers (`Kr("shine")`). */
  readonly shimmer?: boolean;
  /** A piece that may be cut (`truncate`). */
  readonly truncate?: boolean;
}

/** A piece of a row's title (`gL`). */
const piece = (id: string, text: string, { em = false, shimmer = false, truncate = true }: PieceOptions = {}) =>
  `<span id="${id}"${shimmer ? ' data-motion="shine"' : ""} class="${truncate ? "min-w-0 truncate whitespace-pre" : "shrink-0 whitespace-pre"} ` +
  `${em ? "font-medium text-foreground opacity-70" : "text-muted-foreground"}${shimmer ? " bb-motion-shine" : ""}">${escape(text)}</span>`;

/** bb's duration after a row's pieces (`yL`, case `duration`). */
const duration = (id: string, text: string) =>
  `<span id="${id}-duration" class="shrink-0 whitespace-pre text-muted-foreground tabular-nums">${text}</span>`;

/** A provider's badge after a row's pieces (`yL`, case `badge`). */
const badge = (hint: string) =>
  `<span class="inline-flex shrink-0 items-center self-center align-middle" title="${escape(hint)}"><svg data-icon="AlertTriangle" data-icon-root="" class="size-3.5" aria-label="${escape(hint)}"></svg></span>`;

interface RowOptions {
  /** The row's leading icon (`sI`), its glyph; `null` for a row without one. */
  readonly icon?: string | null;
  /** The pieces after the first, each with its options. */
  readonly more?: readonly (readonly [string, PieceOptions?])[];
  readonly first?: PieceOptions;
  /** bb's decorations after the pieces, as markup, and what they add to the row's `title`. */
  readonly decorations?: readonly (readonly [string, string])[];
}

/**
 * A row of the timeline (`EW` → `kL` → `QF`, `XF`): its header, the icon
 * and the title (`bL`), whose `title` is the row's pieces whole and its
 * decorations (`If`).
 */
function row(id: string, text: string, { icon = "Terminal", more = [], first = {}, decorations = [] }: RowOptions = {}) {
  const pieces = [piece(id, text, first), ...more.map(([words, options], index) => piece(`${id}-${index + 1}`, words, { em: true, ...options }))];
  const title = [text, ...more.map(([words]) => words), ...decorations.map(([, hint]) => hint)].join(" ");
  return (
    `<div data-timeline-row-id="${id}-row" class="relative"><div class="rounded-md text-muted-foreground w-full">` +
    `<div class="group/timeline-row"><button type="button" aria-expanded="false" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm text-muted-foreground group/toggle cursor-pointer px-2 flex w-full justify-start py-0 leading-5">` +
    `<span class="min-w-0 max-w-full"><span class="inline-flex min-w-0 max-w-full items-center gap-1.5">` +
    (icon === null ? "" : `<svg data-icon="${icon}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>`) +
    `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(title)}">` +
    pieces.join(" ") +
    decorations.map(([markup]) => ` ${markup}`).join("") +
    `</span></span></span></button></div></div></div>`
  );
}

/** The ongoing indicator below the timeline while the agent thinks (`SG` with `kL`, the header `bG`). */
const ongoing = (text: string) =>
  `<div class="mt-4"><div class="rounded-md text-muted-foreground"><div class="group/timeline-row">` +
  `<button type="button" aria-expanded="false" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm text-muted-foreground group/toggle cursor-pointer px-2 flex w-full justify-start py-0 leading-5 min-h-7">` +
  `<span class="min-w-0 max-w-full"><span class="inline-flex min-w-0 max-w-full items-center gap-1.5">` +
  `<span id="ongoing-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(text)}">` +
  piece("ongoing", text, { shimmer: true }) +
  `</span></span></span></button></div></div></div>`;

/** The ongoing indicator otherwise (`SG` with `yG`): bb's "Working..." in a plain `div`. */
const working = () =>
  `<div class="mt-4 flex min-h-7 items-center px-2 text-sm text-muted-foreground"><span id="working" data-motion="shine" class="bb-motion-shine">Working...</span></div>`;

/** Codex's reasoning headings and agents' descriptions of a command that read like bb's labels and templates. */
const AGENT_WORDS: readonly string[] = [
  "Running tests",
  "Checking the build",
  "Open README.md in editor",
  "Switch to the main branch",
  "Waiting for PostgreSQL to be ready",
  "Ran the migrations",
  "Close the database connection",
  "The preview didn't load.",
];

describe.each(REGISTRY)("timeline rows of one piece in %s (#358)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);
  const byId = (id: string) => document.getElementById(id)!;
  const titleOf = (id: string) => byId(`${id}-title`).getAttribute("title");

  function start(markup: string) {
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

  /** A label of bb's that the language translates by its exact entry. */
  function bbWord(english: string): string {
    const output = exact(english);
    expect(output, english).not.toBeNull();
    return output!;
  }

  /** The `tool-row` entry around the tool's name. */
  function toolLabel(english: string, name: string): string {
    const output = hints.translate("tool-row", english, name);
    expect(output, english).not.toBeNull();
    expect(output, english).toContain(name);
    return output!;
  }

  describe("a reasoning row", () => {
    it.each([...AGENT_WORDS, "Settings", "Thinking"])("keeps the heading %j as written, its title too", (heading) => {
      start(row("r", heading, { icon: "AiBrain01", first: { shimmer: true } }));
      expect(byId("r").textContent).toBe(heading);
      expect(titleOf("r")).toBe(heading);
    });

    it("translates bb's own words there: thinking without a heading, and once done", () => {
      start(
        row("thinking", "Thinking\u2026", { icon: "AiBrain01", first: { shimmer: true } }) +
          row("thought", "Thought", { icon: "AiBrain01", decorations: [[duration("thought", "3s"), "(3s)"]] }) +
          row("quick", "Thought", { icon: "AiBrain01" }),
      );
      expect(byId("thinking").textContent).toBe(bbWord("Thinking\u2026"));
      expect(titleOf("thinking")).toBe(bbWord("Thinking\u2026"));
      expect(byId("thought").textContent).toBe(bbWord("Thought"));
      expect(byId("thought-duration").textContent).toBe("3s");
      expect(titleOf("thought")).toBe(joinSummaryStatus(bbWord("Thought"), "3s"));
      expect(titleOf("quick")).toBe(bbWord("Thought"));
    });

    it("reads the row again as bb writes the heading into it and the end over it", async () => {
      start(row("r", "Thinking\u2026", { icon: "AiBrain01", first: { shimmer: true } }));
      expect(byId("r").textContent).toBe(bbWord("Thinking\u2026"));
      byId("r").firstChild!.textContent = "Running tests";
      byId("r-title").setAttribute("title", "Running tests");
      await settle();
      expect(byId("r").textContent).toBe("Running tests");
      expect(titleOf("r")).toBe("Running tests");
      byId("r").firstChild!.textContent = "Thought";
      byId("r-title").setAttribute("title", "Thought");
      await settle();
      expect(byId("r").textContent).toBe(bbWord("Thought"));
      expect(titleOf("r")).toBe(bbWord("Thought"));
    });

    it("gives back a translation of ours that bb moves into a heading's place", async () => {
      start(`<span id="label">Settings</span>` + row("r", "Thinking\u2026", { icon: "AiBrain01", first: { shimmer: true } }));
      const label = byId("label").firstChild!;
      expect(label.textContent).toBe(bbWord("Settings"));
      byId("r").replaceChildren(label);
      await settle();
      expect(byId("r").textContent).toBe("Settings");
    });
  });

  describe("the ongoing indicator", () => {
    it.each([...AGENT_WORDS, "Settings"])("keeps the heading %j as written, its title too", (heading) => {
      start(ongoing(heading));
      expect(byId("ongoing").textContent).toBe(heading);
      expect(byId("ongoing-title").getAttribute("title")).toBe(heading);
    });

    it("translates bb's own words there", () => {
      start(ongoing("Thinking\u2026") + working());
      expect(byId("ongoing").textContent).toBe(bbWord("Thinking\u2026"));
      expect(byId("ongoing-title").getAttribute("title")).toBe(bbWord("Thinking\u2026"));
      expect(byId("working").textContent).toBe(bbWord("Working..."));
    });
  });

  describe("a command's row with the agent's description", () => {
    it.each(AGENT_WORDS)("keeps %j as written, by no template, its title too", (description) => {
      start(
        row("c", description, { first: { shimmer: true } }) +
          row("done", description, { decorations: [[duration("done", "3s"), "(3s)"]] }) +
          row("badge", description, { decorations: [[badge("Outside of sandbox"), "(Outside of sandbox)"]] }),
      );
      for (const id of ["c", "done", "badge"]) {
        expect(byId(id).textContent, id).toBe(description);
        expect(titleOf(id), id).toBe(byId(`${id}-title`).getAttribute("title"));
      }
      expect(titleOf("c")).toBe(description);
      expect(titleOf("done")).toBe(`${description} (3s)`);
      expect(titleOf("badge")).toBe(`${description} (Outside of sandbox)`);
    });

    it("still translates a description that is a label of bb's, by its exact entry (README, Known limitations)", () => {
      start(row("c", "Settings", { decorations: [[duration("c", "3s"), "(3s)"]] }));
      expect(byId("c").textContent).toBe(bbWord("Settings"));
      expect(titleOf("c")).toBe(joinSummaryStatus(bbWord("Settings"), "3s"));
    });

    it("gives back a translation of ours that bb moves into the row, in the text and the title", async () => {
      // Outside a timeline row a template reads the description; bb then
      // moves the row's content into a row (a re-render that keeps the nodes).
      const description = "Waiting for PostgreSQL to be ready";
      const outside = translateValue(dictionary, description, templates);
      expect(outside, description).not.toBeNull();
      start(
        `<div id="target" data-timeline-row-id="c-row" class="relative"></div>` +
          `<div id="outside">${row("c", description).replace(' data-timeline-row-id="c-row"', "")}</div>`,
      );
      expect(byId("c").textContent).toBe(outside);
      expect(titleOf("c")).toBe(outside);
      byId("target").append(byId("outside").firstElementChild!.firstElementChild!);
      await settle();
      expect(byId("c").textContent).toBe(description);
      expect(titleOf("c")).toBe(description);
    });

    it("reads the row again when bb turns its icon into another", async () => {
      start(row("t", "Running mcp__notes", { first: { shimmer: true } }));
      expect(byId("t").textContent).toBe("Running mcp__notes");
      const icon = byId("t-title").previousElementSibling!;
      icon.setAttribute("data-icon", "Toolbox");
      await settle();
      expect(byId("t").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
      expect(titleOf("t")).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
      icon.setAttribute("data-icon", "Terminal");
      await settle();
      expect(byId("t").textContent).toBe("Running mcp__notes");
      expect(titleOf("t")).toBe("Running mcp__notes");
    });

    it("reads the row again when bb adds its icon beside the title", async () => {
      const description = "Waiting for PostgreSQL to be ready";
      const outside = translateValue(dictionary, description, templates);
      expect(outside, description).not.toBeNull();
      start(row("c", description, { icon: null }));
      expect(byId("c").textContent).toBe(outside);
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("data-icon", "Terminal");
      icon.setAttribute("data-icon-root", "");
      byId("c-title").before(icon);
      await settle();
      expect(byId("c").textContent).toBe(description);
      expect(titleOf("c")).toBe(description);
    });

    it("keeps a description that reads like a tool's label in a command's row (its icon `Terminal`)", () => {
      start(row("c", "Running tests") + row("ran", "Ran mcp__notes"));
      expect(byId("c").textContent).toBe("Running tests");
      expect(byId("ran").textContent).toBe("Ran mcp__notes");
      expect(titleOf("ran")).toBe("Ran mcp__notes");
    });
  });

  describe("a tool's row of one piece", () => {
    it.each(["Toolbox", "UserRound", "SlidersHorizontal", "FolderEdit"])(
      "translates the label a provider built from the tool's name, with the icon %s",
      (icon) => {
        start(
          row("running", "Running mcp__notes", { icon, first: { shimmer: true } }) +
            row("ran", "Ran spawn_agent", { icon, decorations: [[duration("ran", "3s"), "(3s)"]] }) +
            row("quick", "Ran Settings", { icon }),
        );
        expect(byId("running").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
        expect(titleOf("running")).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
        expect(byId("ran").textContent).toBe(toolLabel("Ran spawn_agent", "spawn_agent"));
        expect(titleOf("ran")).toBe(joinSummaryStatus(toolLabel("Ran spawn_agent", "spawn_agent"), "3s"));
        // A tool named like a label of bb's keeps its name.
        expect(byId("quick").textContent).toBe(toolLabel("Ran Settings", "Settings"));
      },
    );

    it("reads the label again as bb writes the done label over the running one", async () => {
      start(row("t", "Running mcp__notes", { icon: "Toolbox", first: { shimmer: true } }));
      expect(byId("t").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
      byId("t").firstChild!.textContent = "Ran mcp__notes";
      byId("t-title").setAttribute("title", "Ran mcp__notes");
      await settle();
      expect(byId("t").textContent).toBe(toolLabel("Ran mcp__notes", "mcp__notes"));
      expect(titleOf("t")).toBe(toolLabel("Ran mcp__notes", "mcp__notes"));
    });

    it("translates bb's own labels of a tool by their exact entries, the hint with bb's duration", () => {
      start(
        row("read", "Read file", { icon: "FileText", decorations: [[duration("read", "3s"), "(3s)"]] }) +
          row("js", "Ran JavaScript", { icon: "Code", decorations: [[duration("js", "1m 5s"), "(1m 5s)"]] }) +
          row("tool", "Running tool", { icon: "Toolbox", first: { shimmer: true } }),
      );
      expect(byId("read").textContent).toBe(bbWord("Read file"));
      expect(titleOf("read")).toBe(joinSummaryStatus(bbWord("Read file"), "3s"));
      expect(byId("js").textContent).toBe(bbWord("Ran JavaScript"));
      expect(titleOf("js")).toBe(joinSummaryStatus(bbWord("Ran JavaScript"), "1m 5s"));
      expect(byId("tool").textContent).toBe(bbWord("Running tool"));
    });

    it("leaves ACP's label of a tool that runs a command English, in a command's markup (its icon `Terminal`)", () => {
      start(row("t", "Running Bash", { icon: "Terminal", first: { shimmer: true } }));
      expect(byId("t").textContent).toBe("Running Bash");
    });
  });

  describe("a tool's row with the provider's title", () => {
    it.each(["Settings", "Search the notes", "Open README.md in editor", "Running tests"])(
      "translates the label built from the tool's name and keeps the title %j, the row's title as the row shows it (#451)",
      (title) => {
        start(
          row("ran", "Ran mcp__notes", { icon: "Toolbox", more: [[title]], decorations: [[duration("ran", "3s"), "(3s)"]] }) +
            row("running", "Running mcp__notes", { icon: "Toolbox", first: { shimmer: true, truncate: false }, more: [[title]] }) +
            // ACP's tools of a kind name the tool with the kind's glyph, a command's too.
            row("acp", "Running read_text", { icon: "Terminal", first: { shimmer: true, truncate: false }, more: [[title]] }),
        );
        expect(byId("ran").textContent).toBe(toolLabel("Ran mcp__notes", "mcp__notes"));
        expect(byId("running").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
        expect(byId("acp").textContent).toBe(toolLabel("Running read_text", "read_text"));
        for (const id of ["ran", "running", "acp"]) expect(byId(`${id}-1`).textContent, id).toBe(title);
        expect(titleOf("ran")).toBe(joinSummaryStatus(`${toolLabel("Ran mcp__notes", "mcp__notes")} ${title}`, "3s"));
        expect(titleOf("running")).toBe(`${toolLabel("Running mcp__notes", "mcp__notes")} ${title}`);
      },
    );

    it("tells the provider's title from bb's duration by its markup, also one that reads like a duration", () => {
      start(
        row("t", "Ran mcp__notes", { icon: "Toolbox", first: { truncate: false }, more: [["3s"]] }) +
          row("m", "Running mcp__notes", { icon: "Toolbox", first: { shimmer: true, truncate: false }, more: [["1m"]] }),
      );
      expect(byId("t").textContent).toBe(toolLabel("Ran mcp__notes", "mcp__notes"));
      expect(byId("t-1").textContent).toBe("3s");
      expect(titleOf("t")).toBe(`${toolLabel("Ran mcp__notes", "mcp__notes")} 3s`);
      expect(byId("m").textContent).toBe(toolLabel("Running mcp__notes", "mcp__notes"));
      expect(byId("m-1").textContent).toBe("1m");
      expect(titleOf("m")).toBe(`${toolLabel("Running mcp__notes", "mcp__notes")} 1m`);
    });

    it("keeps the path after bb harness's label of a file read on a machine", () => {
      start(row("h", "Read on Studio", { icon: "FileText", first: { truncate: false }, more: [["Settings", { em: true }]] }));
      expect(byId("h-1").textContent).toBe("Settings");
      expect(titleOf("h")).toBe(`${byId("h").textContent} Settings`);
      expect(titleOf("h")).toMatch(/ Settings$/);
    });

    it("reads bb harness's label of a file read on a machine around the machine's name (#273, tier 3)", () => {
      start(
        row("read", "Read on Settings", { icon: "FileText", first: { truncate: false }, more: [["README.md", { em: true }]] }) +
          row("reading", "Reading on Studio", { icon: "FileText", first: { shimmer: true, truncate: false }, more: [["Settings", { em: true }]] }),
      );
      // The machine is a name, also one that reads like a label of bb's.
      expect(byId("read").textContent).toBe(toolLabel("Read on Settings", "Settings"));
      expect(byId("reading").textContent).toBe(toolLabel("Reading on Studio", "Studio"));
      expect(byId("read-1").textContent).toBe("README.md");
      expect(byId("reading-1").textContent).toBe("Settings");
      // No template reads the same words outside a tool's row.
      expect(translateValue(dictionaryFor(locale), "Read on Studio", patternsFor(locale))).toBeNull();
      expect(translateValue(dictionaryFor(locale), "Reading on Studio", patternsFor(locale))).toBeNull();
    });
  });

  describe("rows bb renders without an icon or with an operation's icon", () => {
    it("reads a closed step's summary by its templates, as before", () => {
      const summary = "Explored 3 files, ran 1 command";
      const expected = translateValue(dictionary, summary, templates);
      expect(expected, summary).not.toBeNull();
      start(row("s", summary, { icon: null }));
      expect(byId("s").textContent).toBe(expected);
    });

    it("tells the places apart by their icons", () => {
      start(
        row("reasoning", "Thought", { icon: "AiBrain01" }) +
          row("warning", "Model fallback: a → b", { icon: "AlertTriangle" }) +
          row("tool", "Ran mcp__notes", { icon: "Toolbox" }) +
          row("summary", "Explored 3 files", { icon: null }) +
          ongoing("Running tests"),
      );
      const title = (id: string) => byId(`${id}-title`);
      expect(title("reasoning").matches(REASONING_TITLE_SELECTOR)).toBe(true);
      expect(title("reasoning").matches(ICON_ROW_TITLE_SELECTOR)).toBe(true);
      expect(title("warning").matches(ICON_ROW_TITLE_SELECTOR)).toBe(false);
      expect(title("tool").matches(TOOL_ROW_TITLE_SELECTOR)).toBe(true);
      expect(title("summary").matches(ICON_ROW_TITLE_SELECTOR)).toBe(false);
      expect(title("ongoing").matches(ONGOING_TITLE_SELECTOR)).toBe(true);
      expect(title("tool").matches(ONGOING_TITLE_SELECTOR)).toBe(false);
    });
  });

  it("reads the labels built from a tool's name nowhere else", () => {
    start(
      `<span id="plain">Running mcp__notes</span>` +
        `<button id="hint" aria-label="Running mcp__notes"></button>` +
        row("summary", "Running mcp__notes", { icon: null, first: { shimmer: true } }),
    );
    expect(byId("plain").textContent).toBe("Running mcp__notes");
    expect(byId("hint").getAttribute("aria-label")).toBe("Running mcp__notes");
    expect(byId("summary").textContent).toBe("Running mcp__notes");
  });
});
