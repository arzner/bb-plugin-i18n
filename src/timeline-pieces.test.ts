// @vitest-environment jsdom
/**
 * The timeline's rows of an agent's work (#186), in every language of the
 * registry, in bb 0.52.0's markup (thread-detail `bL`): bb's lead, or the
 * label a provider gives a tool, then what the agent or its provider wrote
 * (a permission, a command, a tool, a path, a query). That piece stays as
 * written, also where it reads like a label ("Settings", "Cancel", a tool
 * named "Read"); the lead is translated, and so is a piece bb writes there
 * itself ("2 commands" after "Ran", "web search" without queries).
 */
import { afterEach, describe, expect, it } from "vitest";

import { AGENT_PIECE_LEADS, isAgentRowPiece } from "./agent-words.js";
import { BB_STRINGS, BB_TOOL_DONE_LABELS, BB_TOOL_LABELS } from "./dictionaries/bb-strings.js";
import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** The classes of a piece (`gL`): emphasized (`cL("default")`) or not (`uL`), in the default tone. */
const PLAIN = "shrink-0 whitespace-pre text-muted-foreground";
const EMPHASIZED = "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70";
/** In a summary's tone both read `text-subtle-foreground`: the style tells no piece apart. */
const SUMMARY = "min-w-0 truncate whitespace-pre text-subtle-foreground";

interface RowOptions {
  /** The piece in bb's emphasized style, if any. */
  readonly em?: number;
  /** A summary's tone: no piece emphasized by its style. */
  readonly summary?: boolean;
  /** The emphasized piece is a link-like span (a file change that opens its diff). */
  readonly action?: boolean;
  /** bb's duration after the pieces ("3s"). */
  readonly duration?: string;
}

/**
 * A row of the timeline (`bL` in a row with its id): the title span, its
 * `title` the row's text, a span per piece with a space between them, then
 * the row's decorations (a duration).
 */
function timelineRow(id: string, pieces: readonly string[], options: RowOptions = {}) {
  const { em, summary = false, action = false, duration } = options;
  const title = [...pieces, ...(duration === undefined ? [] : [`(${duration})`])].join(" ");
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(title)}">` +
    pieces
      .map((piece, index) => {
        const style = summary ? SUMMARY : index === em ? EMPHASIZED : PLAIN;
        const link = action && index === em ? ` role="link" tabindex="0"` : "";
        return (index > 0 ? " " : "") + `<span id="${id}-${index}"${link} class="${style}">${escape(piece)}</span>`;
      })
      .join("") +
    (duration === undefined
      ? ""
      : ` <span id="${id}-duration" class="shrink-0 whitespace-pre text-muted-foreground tabular-nums">${duration}</span>`) +
    `</span></div></div>`
  );
}

const titleOf = (id: string) => byId(`${id}-0`).parentElement!.getAttribute("title");
/** The row's pieces as the row shows them, joined as bb joins them for its `title` (#451). */
const shownOf = (id: string) => byId(`${id}-0`).parentElement!.textContent!.replace(/\s+/g, " ").trim();

// ---------------------------------------------------------------------------

describe("whose words a timeline row of an agent's work holds (agent-words.ts)", () => {
  it.each([
    // bb's leads (thread-detail): the piece after them.
    [["Permission granted for this session:", "Settings"], [false, true]],
    [["Permission granted for this turn:", "Settings"], [false, true]],
    [["Permission granted:", "Bash"], [false, true]],
    [["Permission denied:", "Cancel"], [false, true]],
    // The reason an interruption gives, the provider's (`dp`).
    [["Permission grant interrupted:", "Settings", "(offline)"], [false, true, true]],
    [["Permission grant interrupted", "(offline)"], [false, true]],
    [["Ran", "npm test"], [false, true]],
    [["Running", "Settings"], [false, true]],
    [["Ran tool", "Read"], [false, true]],
    [["Running tool:", "Read"], [false, true]],
    [["Running in background:", "Settings"], [false, true]],
    // A subagent's type, the provider's (`np`).
    [["Ran subagent:", "Explore the code", "(Explore)"], [false, true, true]],
    [["Running subagent:", "Settings", "(default)"], [false, true, true]],
    [["Ran subagent:", "Settings", "default"], [false, true, false]],
    [["Running workflow:", "Release", "(1/2 agents)"], [false, true, false]],
    [["Read", "Cancel"], [false, true]],
    [["Reading", "src/Settings"], [false, true]],
    [["Edited", "Settings"], [false, true]],
    [["Failed to rename", "a -> b"], [false, true]],
    [["Interrupted while deleting", "Cancel"], [false, true]],
    [["Fetched:", "https://example.com"], [false, true]],
    [["Ran web search:", "Settings"], [false, true]],
    [["Updated plan", "Settings"], [false, true]],
    [["Viewed image", "Cancel"], [false, true]],
    // bb's three-piece leads: the third piece.
    [["Waiting for approval", "to run", "Settings"], [false, false, true]],
    [["Waiting for approval", "to use", "Read"], [false, false, true]],
    [["Waiting for approval", "to edit", "Settings"], [false, false, true]],
    [["Waiting for permission", "to use", "Settings"], [false, false, true]],
    [["Delivering permission", "to use", "Settings"], [false, false, true]],
    [["Waiting for approval", "to read", "Settings"], [false, false, false]],
    // A provider's label of a tool, while it runs and once it has run.
    [["Read file", "Settings"], [false, true]],
    [["Reading file", "Cancel"], [false, true]],
    [["Ran command", "Settings"], [false, true]],
    [["Listed directory", "Settings"], [false, true]],
    [["Searched the web", "Settings"], [false, true]],
    // A search's label: bb's "for <query>" follows, a sentence of its rows;
    // a provider's title of a search bb reads no query from is the provider's.
    [["Searched files", "for Settings"], [false, false]],
    [["Found files", "matching Settings"], [false, false]],
    [["Searched", "for Settings"], [false, false]],
    [["Searching", "in src"], [false, false]],
    [["Searched", "files"], [false, false]],
    [["Searched", "Settings"], [false, true]],
    [["Searched files", "Cancel"], [false, true]],
    [["Searching", "information"], [false, true]],
    // bb's own words in the agent's place.
    [["Permission denied:", "file changes"], [false, false]],
    [["Ran web search:", "web search"], [false, false]],
    [["Updated plan", "2/5 steps done"], [false, false]],
    [["Running in background:", "Running command"], [false, false]],
    [["Ran", "2 commands"], [false, false]],
    [["Ran", "1 tool, edited 2 files"], [false, false]],
    [["Running", "3 subagents"], [false, false]],
    [["Edited", "3 files"], [false, false]],
    [["Creating", "1 file, ran 1 command"], [false, false]],
    [["Read file", "3s"], [false, false]],
    [["Ran command", "1m 5s"], [false, false]],
    [["Waiting for approval", "to run", "250ms"], [false, false, false]],
    [["Ran", "1 subagent, explored 2 files, 1 search"], [false, false]],
    [["Edited", "2 files, researched 1 search query, 2 web pages"], [false, false]],
    [["Running", "2 commands, updating plan 1 time"], [false, false]],
    [["Read file", ""], [false, false]],
    // Not bb's summary: not its count for the verb, or not bb's counts all through.
    [["Ran", "2 commandsx"], [false, true]],
    [["Ran", "npm test 2 commands"], [false, true]],
    [["Edited", "2 commands"], [false, true]],
    [["Ran", "3 files"], [false, true]],
    [["Ran", "2 commands, QA thread limit"], [false, true]],
    [["Edited", "1 file, Settings"], [false, true]],
    // Leads that are no lead of these rows, or written otherwise.
    [["Explored", "Settings"], [false, false]],
    [["Listed", "files in Settings"], [false, false]],
    [["Waiting for approval to edit", "files"], [false, false]],
    [["Read ", "Settings"], [false, false]],
    [["read", "Settings"], [false, false]],
    [["Ran"], [false]],
  ])("%j", (pieces, expected) => {
    expect(pieces.map((_, index) => isAgentRowPiece(pieces, index))).toEqual(expected);
  });

  it("lists bb 0.52's leads as bb writes them", () => {
    // The leads built from a template in bb are not in the snapshot; every
    // other one is, exactly so.
    const templated = /^(?:Permission granted for this (?:turn|session):|Failed to \w+|Interrupted while \w+)$/;
    for (const lead of AGENT_PIECE_LEADS) {
      if (!templated.test(lead)) expect(BB_STRINGS, lead).toContain(lead);
    }
    expect(AGENT_PIECE_LEADS.filter((lead) => templated.test(lead))).toHaveLength(10);
    // The providers' labels come from the snapshot too, for both states.
    expect(BB_TOOL_LABELS).toContain("Reading file");
    expect(BB_TOOL_DONE_LABELS).toContain("Read file");
    expect(BB_TOOL_DONE_LABELS).toContain("Ran command");
    for (const label of BB_TOOL_DONE_LABELS) expect(BB_STRINGS, label).toContain(label);
  });
});

describe.each(REGISTRY)("an agent's piece of a timeline row in %s (#186)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  const context = contextFor(locale);
  /**
   * What `locale` shows for one of bb's labels as a row's lead: a context
   * entry for a timeline row's lead ("Read" is «Прочитано» there, #201), or
   * the label on its own.
   */
  const leadLabel = (english: string) =>
    translateValue(dictionary, english, templates, (key) =>
      context?.resolve(key, {
        ancestorAriaLabels: () => [],
        siblingTexts: () => [],
        settingsSection: () => null,
        timelineRowPart: () => "lead",
        siblingIcons: () => [],
        inMarkup: () => false,
        plugin: () => null,
      }),
    ) ?? english;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  /** Leads this language translates, each a lead of another kind of row. */
  const LEADS = [
    "Permission denied:",
    "Permission granted:",
    "Permission grant interrupted:",
    "Ran",
    "Running",
    "Ran tool",
    "Running tool:",
    "Running in background:",
    "Ran subagent:",
    "Running background command:",
    "Ran background agent:",
    "Running workflow:",
    "Read",
    "Reading",
    "Edited",
    "Creating",
    "Ran web search:",
    "Fetched:",
    "Updated plan",
    "Viewed image",
    // Providers' labels.
    "Read file",
    "Reading file",
    "Ran command",
    "Edited file",
    "Listed directory",
  ];

  it("has the labels the rows are tested with", () => {
    for (const key of ["Settings", "Cancel", "Read", ...LEADS]) {
      expect(translateValue(dictionary, key), key).not.toBeNull();
    }
    for (const key of ["Settings", "Cancel", "Read"]) expect(bbLabel(key), key).not.toBe(key);
  });

  it.each(["Settings", "Cancel", "Read"])("keeps %s after each lead, and translates the lead", (piece) => {
    start(LEADS.map((lead, index) => timelineRow(`r${index}`, [lead, piece], { em: 1 })).join(""));
    LEADS.forEach((lead, index) => {
      expect(byId(`r${index}-0`).textContent, lead).toBe(leadLabel(lead));
      expect(byId(`r${index}-1`).textContent, lead).toBe(piece);
    });
  });

  it("keeps a tool named \"Read\" while translating the lead \"Read\"", () => {
    start(timelineRow("tool", ["Ran tool", "Read"], { em: 1 }) + timelineRow("file", ["Read", "Cancel"], { em: 1 }));
    expect(byId("tool-0").textContent).toBe(leadLabel("Ran tool"));
    expect(byId("tool-1").textContent).toBe("Read");
    expect(byId("file-0").textContent).toBe(leadLabel("Read"));
    expect(byId("file-1").textContent).toBe("Cancel");
  });

  it("keeps the piece in a summary's tone and where it opens a diff, which bb styles otherwise", () => {
    start(
      timelineRow("summary", ["Permission denied:", "Settings"], { summary: true }) +
        timelineRow("diff", ["Edited", "Cancel"], { em: 1, action: true }) +
        timelineRow("plain", ["Read", "Settings"]),
    );
    expect(byId("summary-0").textContent).toBe(bbLabel("Permission denied:"));
    expect(byId("summary-1").textContent).toBe("Settings");
    expect(byId("diff-1").textContent).toBe("Cancel");
    expect(byId("plain-1").textContent).toBe("Settings");
  });

  it("keeps the third piece after bb's lead and the word between, in the language's row", () => {
    start(
      timelineRow("run", ["Waiting for approval", "to run", "Settings"], { em: 2 }) +
        timelineRow("use", ["Waiting for permission", "to use", "Cancel"], { em: 2 }) +
        timelineRow("edit", ["Waiting for approval", "to edit", "Settings"], { em: 2 }),
    );
    expect(byId("run-2").textContent).toBe("Settings");
    expect(byId("run-0").textContent).not.toBe("Waiting for approval");
    expect(byId("use-2").textContent).toBe("Cancel");
    expect(byId("edit-2").textContent).toBe("Settings");
    // Every language has a row for it since #201.
    expect(byId("edit-0").textContent).not.toBe("Waiting for approval");
    expect(byId("edit-1").textContent).not.toBe("to edit");
  });

  it("translates what bb writes in the agent's place as before", () => {
    start(
      timelineRow("summary", ["Ran", "2 commands"], { em: 1 }) +
        timelineRow("files", ["Edited", "3 files"], { em: 1 }) +
        timelineRow("duration", ["Ran command", "Settings"], { em: 1, duration: "3s" }) +
        timelineRow("search", ["Searched files", "for Settings"]),
    );
    // A language's row for a group's header may word the verb otherwise
    // than the bare label ("Ejecutado:", #263).
    const row = rowsFor(locale)?.match([{ text: "Ran", locked: false }, { text: "2 commands", locked: false }], 0);
    expect(byId("summary-0").textContent).toBe(row?.texts[0] ?? bbLabel("Ran"));
    // Where the noun is the verb's piece («Команды:» + «2», #471), the count
    // stands alone beside it, never beside bb's bare verb.
    expect(byId("summary-1").textContent).toBe(row?.texts[1] ?? bbLabel("2 commands"));
    if (byId("summary-1").textContent === "2") expect(byId("summary-0").textContent).not.toMatch(/^(?:Ran|Выполнено|Виконано|Ejecutado|Executou)\b/);
    expect(byId("files-1").textContent).toBe(bbLabel("3 files"));
    expect(byId("duration-1").textContent).toBe("Settings");
    expect(byId("duration-duration").textContent).toBe("3s");
    // The search's row is translated as one sentence around the query.
    expect(byId("search-1").textContent).not.toBe("for Settings");
    expect(byId("search-1").textContent).toContain("Settings");
  });

  it("keeps a provider's title after a search's label, the type or reason in parentheses, and a command that only starts like bb's summary", () => {
    start(
      timelineRow("search", ["Searched", "Settings"], { em: 1 }) +
        timelineRow("type", ["Ran subagent:", "Settings", "(default)"], { em: 1 }) +
        timelineRow("reason", ["Permission grant interrupted:", "Settings", "(offline)"], { em: 1 }) +
        timelineRow("file", ["Edited", "2 commands"], { em: 1 }) +
        timelineRow("tail", ["Ran", "2 commands, Settings"], { em: 1 }),
    );
    // "(offline)" reads the same in some languages ("offline" in German).
    for (const key of ["(default)", "Searched"]) expect(bbLabel(key), key).not.toBe(key);
    expect(byId("search-0").textContent).toBe(bbLabel("Searched"));
    expect(byId("search-1").textContent).toBe("Settings");
    expect(byId("type-0").textContent).toBe(bbLabel("Ran subagent:"));
    expect(byId("type-1").textContent).toBe("Settings");
    expect(byId("type-2").textContent).toBe("(default)");
    expect(byId("reason-2").textContent).toBe("(offline)");
    expect(byId("file-0").textContent).toBe(bbLabel("Edited"));
    expect(byId("file-1").textContent).toBe("2 commands");
    expect(byId("tail-1").textContent).toBe("2 commands, Settings");
  });

  it("reads a search row's hint as the row shows it, the agent's query as written (#451)", () => {
    start(timelineRow("search", ["Searched files", "for QA thread limit"]) + timelineRow("files", ["Searched", "files"]));
    expect(titleOf("search")).toBe(shownOf("search"));
    expect(titleOf("search")).toContain("QA thread limit");
    expect(byId("search-1").textContent).toContain("QA thread limit");
  });

  it("reads a timer bb has not started yet as bb's: the row's hint is translated", async () => {
    // A provider's label without a title (`Bf`): bb's timer (`kf`) is an
    // empty span in the first second.
    start(
      `<div data-timeline-row-id="timer"><div class="flex min-w-0 items-center gap-2">` +
        `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="Running command">` +
        `<span id="timer-0" class="${PLAIN}">Running command</span>` +
        ` <span id="timer-duration" class="shrink-0 whitespace-pre text-muted-foreground tabular-nums"></span>` +
        `</span></div></div>`,
    );
    expect(titleOf("timer")).toBe(bbLabel("Running command"));
    byId("timer-duration").textContent = "2s";
    await settle();
    expect(titleOf("timer")).toBe(bbLabel("Running command"));
    expect(byId("timer-0").textContent).toBe(bbLabel("Running command"));
  });

  it("reads no lead in a link to a thread, whatever the thread is titled", () => {
    // bb 0.52 thread-detail `kp`: "<thread> assigned to <parent>", the thread a link (`gL`).
    const parentChange = (id: string, thread: string) =>
      `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
      `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${thread} assigned to Coordinator">` +
      `<a id="${id}-0" href="/threads/thr_${id}" class="${EMPHASIZED} cursor-pointer text-left underline underline-offset-2">${thread}</a>` +
      ` <span id="${id}-1" class="${PLAIN}">assigned to</span>` +
      ` <a id="${id}-2" href="/threads/thr_parent" class="${EMPHASIZED} cursor-pointer text-left underline underline-offset-2">Coordinator</a>` +
      `</span></div></div>`;
    start(parentChange("read", "Read") + parentChange("ran", "Ran") + parentChange("other", "Release notes"));
    const translated = translateValue(dictionary, "assigned to") !== null;
    for (const id of ["read", "ran"]) {
      expect(byId(`${id}-1`).textContent, id).toBe(byId("other-1").textContent);
      if (translated) expect(byId(`${id}-1`).textContent, id).not.toBe("assigned to");
    }
  });

  it("reads the row's hint as the row shows it where the row shows an agent's piece, which no template reads apart (#451)", () => {
    start(
      timelineRow("ran", ["Ran", "QA thread limit"], { em: 1 }) +
        timelineRow("granted", ["Permission granted for this session:", "Settings"], { em: 1 }) +
        timelineRow("summary", ["Ran", "2 commands"], { em: 1 }),
    );
    expect(titleOf("ran")).toBe(`${byId("ran-0").textContent!.trim()} QA thread limit`);
    expect(byId("ran-1").textContent).toBe("QA thread limit");
    expect(titleOf("granted")).toBe(`${byId("granted-0").textContent!.trim()} Settings`);
    // bb's summary is bb's sentence: translated as before.
    expect(titleOf("summary")).toBe(bbLabel("Ran 2 commands"));
  });

  it("gives the piece its English back when bb writes an agent row's lead before it", async () => {
    start(timelineRow("row", ["Explored", "Settings"], { em: 1 }));
    expect(byId("row-1").textContent).toBe(bbLabel("Settings"));
    (byId("row-0").firstChild as Text).data = "Permission denied:";
    await settle();
    expect(byId("row-0").textContent).toBe(bbLabel("Permission denied:"));
    expect(byId("row-1").textContent).toBe("Settings");
  });

  it("gives a label of ours its English back when bb moves it into the agent's place", async () => {
    start(timelineRow("row", ["Ran tool", "Draft"], { em: 1 }) + `<p><span id="loose">Cancel</span></p>`);
    const loose = byId("loose").firstChild as Text;
    expect(loose.data).toBe(bbLabel("Cancel"));
    byId("row-1").replaceChildren(loose);
    await settle();
    expect(byId("row-1").textContent).toBe("Cancel");
  });

  it("reads the piece again when bb writes its own words there", async () => {
    start(timelineRow("row", ["Running", "Settings"], { em: 1 }));
    expect(byId("row-1").textContent).toBe("Settings");
    (byId("row-1").firstChild as Text).data = "2 commands";
    await settle();
    expect(byId("row-1").textContent).toBe(bbLabel("2 commands"));
  });

  it("does not collect the agent's piece as missing, even one that reads like bb's", () => {
    // A string of bb's that this language does not translate.
    const untranslated = BB_STRINGS.find((text) => /^[A-Z][a-z]{3,}$/.test(text) && translateValue(dictionary, text, templates) === null);
    if (untranslated === undefined) return;
    const instance = start(timelineRow("row", ["Ran tool", untranslated], { em: 1 }) + `<p>${untranslated}</p>`, {
      collectMissing: true,
    });
    const missing = instance.missingStrings();
    expect(missing.map(({ text }) => text)).toContain(untranslated);
    expect(missing.find(({ text }) => text === untranslated)?.count ?? 1).toBe(1);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(timelineRow("row", ["Permission denied:", "Settings"], { em: 1 }));
    translator!.stop();
    translator = null;
    expect(byId("row-0").textContent).toBe("Permission denied:");
    expect(byId("row-1").textContent).toBe("Settings");
  });
});
