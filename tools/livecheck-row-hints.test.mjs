// @vitest-environment jsdom
/**
 * #464 against the plugin itself, on bb 0.52.0's markup, in every
 * language: the `title` of a timeline row of one piece with bb's duration
 * or status after it, which the translator writes from two translations
 * (translator.ts `onePieceRowHint`: the piece as its row reads it, the
 * status by its context entry, joined), is read in the live check's page
 * by the same code (src/summary-status.ts `rowHintTail`,
 * `translateRowHint`, in `nameHintMatcher`): what the real Translator
 * writes there counts as the translation of bb's English, and is
 * recorded for the popover pass's title tooltips (`recordOriginals` of
 * `title`), and nothing else is.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT, DICTIONARIES, NAME_HINTS, PATTERNS, ROWS } from "../src/dictionaries/index.ts";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, rowsFor } from "../src/engine.ts";
import * as patternsModule from "../src/patterns.ts";
import * as rowsModule from "../src/rows.ts";
import * as namesModule from "../src/name-hints.ts";
import * as queuedModule from "../src/queued-status.ts";
import * as statusModule from "../src/summary-status.ts";
import { AGENT_PIECE_LEADS, isValueToolLead, TOOL_NAME_LEADS } from "../src/agent-words.ts";
import { BB_TOOL_DONE_LABELS, BB_TOOL_LABELS } from "../src/dictionaries/bb-strings.ts";
import { scanLimit, TRAILING_PUNCTUATION } from "../src/translate.ts";
import { Translator } from "../src/translator.ts";
import { nameHintMatcher, pageInputs, recordOriginals, summaryMatcher, translationMatcher } from "./livecheck-screens.mjs";

let translator = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const ENGINE = { patterns: patternsModule, rows: rowsModule, names: namesModule, queued: queuedModule, status: statusModule };

const squeeze = (text) => text.replace(/\s+/g, " ").trim();

const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------------------------------------------------------------------------
// bb 0.52.0's markup (thread-detail): a row's header (`kL` with `bL`), its
// piece (`gL`), bb's duration (`yL`, case `duration`) and a single row's
// status (`yL`, case `status`, the duration before the word where bb knows
// it). The row's `title` is the piece and the decoration's words (`If`).
// ---------------------------------------------------------------------------

/** Row ids as bb 0.52 builds them (`Ld`, `op`, `parseErrorMessage`). */
const ERROR = "thr_1:error:14";
const OPERATION = "thr_1:op:operation:17";

/** bb's duration after the piece. */
const duration = (text) => `<span class="shrink-0 whitespace-pre text-muted-foreground tabular-nums">${escape(text)}</span>`;

/** A single row's status (`Mf("error", …, { emphasis: true })` of a system row), bb's duration before the word. */
const status = (word, time = null) =>
  `<span class="shrink-0 whitespace-pre text-subtle-foreground inline-flex items-baseline gap-1">` +
  (time === null ? "" : `<span class="tabular-nums">${escape(time)}</span>`) +
  `<span class="font-mono text-xs font-normal leading-none text-subtle-foreground ml-px opacity-75 text-destructive-text">${escape(word)}</span></span>`;

/**
 * A row of one piece: `rowId` tells a system row, `icon` a tool's row;
 * `decoration` its markup and what it adds to the row's `title`.
 */
function row(id, text, { rowId = `${id}-row`, icon = null, decoration = null }) {
  const hint = decoration === null ? text : `${text} ${decoration[1]}`;
  return (
    `<div data-timeline-row-id="${rowId}" class="relative"><div class="w-full rounded-md text-muted-foreground"><div class="group/timeline-row">` +
    `<button type="button" aria-expanded="false" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm group/toggle cursor-pointer px-2 flex w-full justify-start py-0 leading-5">` +
    `<span class="min-w-0 max-w-full"><span class="inline-flex min-w-0 max-w-full items-center gap-1.5">` +
    (icon === null ? "" : `<svg data-icon="${icon}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>`) +
    `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(hint)}">` +
    `<span id="${id}" class="min-w-0 truncate whitespace-pre text-muted-foreground">${escape(text)}</span>` +
    (decoration === null ? "" : ` ${decoration[0]}`) +
    `</span></span></span></button></div></div></div>`
  );
}

/** The rows: an error's with a `notice-row` entry and with an exact entry, an operation's with bb's duration before its status, tools' with bb's duration. */
const ROWS_OF_ONE_PIECE = [
  ["hook", "Prompt blocked by a UserPromptSubmit hook: Not on Fridays", { rowId: ERROR, decoration: [status("error"), "(error)"] }],
  ["rate", "Provider rate limit reached", { rowId: `${ERROR}0`, decoration: [status("error"), "(error)"] }],
  ["missing", "Folders missing on this machine", { rowId: OPERATION, decoration: [status("error", "3s"), "(3s, error)"] }],
  ["read", "Read file", { icon: "FileText", decoration: [duration("13s"), "(13s)"] }],
  ["notes", "Ran mcp__notes", { icon: "Toolbox", decoration: [duration("1m 5s"), "(1m 5s)"] }],
  // A row's lead by its context entry (ru, de: "Read" of a row is done), a
  // piece by its entry without the trailing mark, and bb's milliseconds
  // (review of #467).
  ["lead", "Read", { icon: "FileText", decoration: [duration("13s"), "(13s)"] }],
  ["mark", "Read file!", { icon: "FileText", decoration: [duration("13s"), "(13s)"] }],
  ["ms", "Read file", { icon: "FileText", decoration: [duration("250ms"), "(250ms)"] }],
];

/**
 * What `locale`'s page has, as tools/livecheck.mjs gives it, `engine` the
 * plugin's modules there: `isTranslation` (`window.__i18nTranslation`), as
 * the page asks it of a text, `isTitle`, as it asks it of a `title`, and
 * `placed`, the verdict of the plugin's engine of places alone on a `title`
 * (`nameHintMatcher`), which reads these titles.
 */
function pageOf(locale, engine = ENGINE) {
  const inputs = pageInputs({
    dictionary: DICTIONARIES[locale],
    context: CONTEXT[locale],
    patterns: PATTERNS[locale],
    rows: ROWS[locale],
    nameHints: NAME_HINTS[locale],
    punctuation: TRAILING_PUNCTUATION.source,
    scanLimit: scanLimit(DICTIONARIES[locale]),
    rules: patternsModule.workSummaryRules(locale),
    locale,
    // The page's source of the engine is not run here: `engine` stands for it.
    engine: "engine",
  });
  const names = nameHintMatcher(engine, inputs.names);
  // The dictionary's own translation of a text, as translationMatcher gives it: no context entry's.
  const own = new Map(inputs.entries.slice(0, inputs.own));
  const isTranslation = translationMatcher({ ...inputs, summary: summaryMatcher(engine, inputs.summary), placed: names });
  const place = names((english) => own.get(english));
  return {
    isTranslation,
    // As recordOriginals asks it of a `title`: squeezed, and as bb wrote it.
    isTitle: (before, after) => isTranslation(squeeze(before), squeeze(after), null, "title", before),
    placed: (before, after) => place(before, after, true),
    placedInText: (before, after) => place(before, after),
  };
}

/**
 * Whether another reading than the row's takes a title whole: a tool's
 * "Ran {name}" where its name "mcp__notes (1m 5s)" writes the same title
 * (not de's "{name} ausgeführt"), a notice row's entry in a language that
 * keeps bb's "error", and an exact entry of the whole title (de "Provider
 * rate limit reached (error)").
 */
function readWhole(locale, { id, english, written }) {
  const tool = id === "notes" ? (nameHintsFor(locale)?.translate("tool-row", english, english.slice("Ran ".length)) ?? null) : null;
  return tool === written || (id === "hook" && written.endsWith("(error)")) || DICTIONARIES[locale][english] === written;
}

/** The titles of `rows` (`[id, text, options]`) on the page, and what the real Translator of `locale` wrote over each. */
async function translateRows(locale, rows) {
  document.body.innerHTML = `<main>${rows.map(([id, text, options]) => row(id, text, options)).join("")}</main>`;
  const english = rows.map(([id]) => document.getElementById(`${id}-title`).getAttribute("title"));
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    nameHints: nameHintsFor(locale),
    context: contextFor(locale),
    rows: rowsFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  await settle();
  return Object.fromEntries(
    rows.map(([id], index) => [id, { english: english[index], written: document.getElementById(`${id}-title`).getAttribute("title") }]),
  );
}

/** Lets the observer see the changes, then processes them. */
async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator.flush();
}

describe.each(Object.keys(PATTERNS))("a timeline row's title with bb's tail on the live check's page in %s (#464)", (locale) => {
  const { isTranslation, isTitle, placed, placedInText } = pageOf(locale);

  /** The rows on the page, translated by the plugin: each title's English and what the plugin wrote over it. */
  async function translatedTitles(records = null) {
    document.body.innerHTML = `<main>${ROWS_OF_ONE_PIECE.map(([id, text, options]) => row(id, text, options)).join("")}</main>`;
    const titles = records === null ? null : recordOriginals(records, "title");
    const english = ROWS_OF_ONE_PIECE.map(([id]) => document.getElementById(`${id}-title`).getAttribute("title"));
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    await settle();
    return ROWS_OF_ONE_PIECE.map(([id], index) => {
      const element = document.getElementById(`${id}-title`);
      return { id, english: english[index], written: element.getAttribute("title"), recorded: titles?.get(element)?.original ?? null };
    });
  }

  it("counts what the plugin writes over each title as its translation, and records its English", async () => {
    const titles = await translatedTitles(isTranslation);
    for (const { id, english, written, recorded } of titles) {
      // The plugin translates every one of these titles in every language.
      expect(written, id).not.toBe(english);
      expect(isTitle(english, written), `${english} → ${written}`).toBe(true);
      expect(recorded, id).toBe(english);
    }
  });

  it("reads a row's hint with bb's tail in a title only, not in a text or a placeholder", async () => {
    const titles = await translatedTitles();
    for (const title of titles) {
      const { english, written } = title;
      // Some are a text another reading takes whole: a tool's "Ran {name}", a notice row's entry, an exact entry.
      if (readWhole(locale, title)) continue;
      expect(placedInText(english, written), `${english} → ${written}`).not.toBe(true);
      expect(isTranslation(english, written), `${english} → ${written}`).not.toBe(true);
    }
  });

  it("pairs it with that English only: not another duration, status or message", async () => {
    const titles = await translatedTitles();
    const byId = Object.fromEntries(titles.map((title) => [title.id, title]));
    for (const { english, written } of titles) expect(placed(english, written), `${english} → ${written}`).toBe(true);
    // (A template's pair may still take some of these, "Ran {name}" any name: not this reading's.)
    const not = (id, english) => expect(placed(english, byId[id].written), `${english} → ${byId[id].written}`).toBe(false);
    not("read", "Read file (14s)");
    not("notes", "Ran mcp__notes (1m 6s)");
    not("notes", "Ran mcp__other (1m 5s)");
    not("missing", "Folders missing on this machine (4s, error)");
    not("missing", "Folders missing on this machine (error)");
    not("hook", "Prompt blocked by a UserPromptSubmit hook: Not on Mondays (error)");
    not("rate", "Provider rate limit reached (interrupted)");
  });

  it("is read by the plugin's module of bb's tails: without it, the engine of places reads only the titles another entry reads whole", async () => {
    const { status: _status, ...before } = ENGINE;
    const { placed: without } = pageOf(locale, before);
    const titles = await translatedTitles();
    // A tool's "Ran {name}" takes "mcp__notes (1m 5s)" for a name, and a
    // language that keeps bb's "error" writes a notice's title as its entry
    // writes it whole: the same text by another reading.
    for (const title of titles) {
      if (!readWhole(locale, title)) expect(without(title.english, title.written), `${title.english} → ${title.written}`).not.toBe(true);
    }
  });
});

describe("a row's piece as the translator reads it there (review of #467)", () => {
  const { placed, isTitle } = pageOf("de");

  it("takes no other place's text for the piece: a plugin's install hint, a warning's body", () => {
    expect(placed("Install Quill (error)", "Plugin „Quill“ installieren (Fehler)")).not.toBe(true);
    expect(isTitle("Install Quill (error)", "Plugin „Quill“ installieren (Fehler)")).not.toBe(true);
    expect(placed("Stop reason: timeout (error)", "Stoppgrund: timeout (Fehler)")).not.toBe(true);
    expect(isTitle("Stop reason: timeout (error)", "Stoppgrund: timeout (Fehler)")).not.toBe(true);
  });

  it("reads a row's lead by its context entry, and a piece without its trailing mark", () => {
    expect(placed("Read (13s)", "Gelesen (13s)")).toBe(true);
    expect(placed("Read (13s)", "Lesen (13s)")).toBe(false);
    expect(placed("Read file! (13s)", "Datei gelesen! (13s)")).toBe(true);
    expect(placed("Read file (250ms)", "Datei gelesen (250ms)")).toBe(true);
    // The mark as the translator writes it after the value: ASCII after German, full-width after Chinese (round 2).
    expect(placed("Read file! (13s)", "Datei gelesen！ (13s)")).toBe(false);
    const zh = pageOf("zh-CN");
    const read = DICTIONARIES["zh-CN"]["Read file"];
    expect(zh.placed("Read file! (13s)", `${read}！ (13s)`)).toBe(true);
    expect(zh.placed("Read file! (13s)", `${read}! (13s)`)).toBe(false);
  });

  it("reads a tool's name only where no entry reads the piece, and never before a status (round 2)", () => {
    // "Running {name}" → "{name} läuft", but bb's own "Running command" has an entry of its own.
    expect(placed("Running command (13s)", `${DICTIONARIES.de["Running command"]} (13s)`)).toBe(true);
    expect(placed("Running command (13s)", "command läuft (13s)")).toBe(false);
    expect(placed("Running mcp__notes (13s)", "mcp__notes läuft (13s)")).toBe(true);
    // A tool's row shows no status: the name is not read before one.
    expect(placed("Running mcp__notes (error)", "mcp__notes läuft (Fehler)")).not.toBe(true);
    expect(isTitle("Running mcp__notes (error)", "mcp__notes läuft (Fehler)")).not.toBe(true);
  });

  it("looks a piece up with its spaces squeezed, as the translator does, its edges kept (round 3)", async () => {
    const toolRow = () => ({ icon: "Toolbox", decoration: [duration("13s"), "(13s)"] });
    const titles = await translateRows("de", [
      ["spaces", "Read  file!", { icon: "FileText", decoration: [duration("13s"), "(13s)"] }],
      ["tab", "Read\tfile", { icon: "FileText", decoration: [duration("13s"), "(13s)"] }],
      ["line", "Read\nfile", { icon: "FileText", decoration: [duration("13s"), "(13s)"] }],
      ["command", "Running  command", toolRow()],
    ]);
    expect(titles.spaces.written).toBe("Datei gelesen! (13s)");
    expect(titles.command.written).toBe(`${DICTIONARIES.de["Running command"]} (13s)`);
    for (const [id, { english, written }] of Object.entries(titles)) {
      expect(written, id).not.toBe(english);
      expect(isTitle(english, written), `${JSON.stringify(english)} → ${written}`).toBe(true);
    }
    // Not a tool's name: bb's own lead, read by its entry.
    expect(placed("Running  command (13s)", "command läuft (13s)")).toBe(false);
  });

  it("reads a tool's name only after the lead and one space, as the translator does (round 3)", async () => {
    const titles = await translateRows("de", [
      ["two", "Running  mcp__notes", { icon: "Toolbox", decoration: [duration("13s"), "(13s)"] }],
      ["tab", "Running\tmcp__notes", { icon: "Toolbox", decoration: [duration("13s"), "(13s)"] }],
    ]);
    for (const [id, { english, written }] of Object.entries(titles)) {
      // The translator reads no tool's name there, and no entry reads the piece.
      expect(written, id).toBe(english);
      expect(placed(english, `${english.slice("Running".length).trim()} läuft (13s)`), id).not.toBe(true);
    }
    expect(placed("Running mcp__notes (13s)", "mcp__notes läuft (13s)")).toBe(true);
  });

  it("looks up no longer piece than the translator does, and reads a long run of spaces at once (round 3)", async () => {
    const long = `Read file${" ".repeat(10000)}`;
    const titles = await translateRows("de", [["long", long, { icon: "FileText", decoration: [duration("13s"), "(13s)"] }]]);
    expect(long.length).toBeGreaterThan(scanLimit(DICTIONARIES.de));
    expect(titles.long.written).toBe(titles.long.english);
    expect(placed(titles.long.english, "Datei gelesen (13s)")).not.toBe(true);
    const started = performance.now();
    expect(placed(`A${" ".repeat(100000)}B (error)`, "A B (Fehler)")).not.toBe(true);
    expect(performance.now() - started).toBeLessThan(2000);
  });

  it("knows an entry for every lead of bb's that reads like a tool's name, in every language", () => {
    // translator.ts `toolRowName` leaves them out (`isValueToolLead`); the page, by their entries.
    const leads = [...AGENT_PIECE_LEADS, ...BB_TOOL_LABELS, ...BB_TOOL_DONE_LABELS].filter(
      (lead) => TOOL_NAME_LEADS.some((word) => lead.startsWith(word) && /^\S/.test(lead.slice(word.length))) && !isValueToolLead(lead),
    );
    expect(leads).toContain("Running command");
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(leads.filter((lead) => !dictionary[lead] || dictionary[lead] === lead), locale).toEqual([]);
    }
  });
});

describe("a provider's message that ends in a space, in a row's title (round 2 of #467's review)", () => {
  it.each(["zh-CN", "de"])("counts the title the plugin writes in %s, the message's space kept", async (locale) => {
    const message = 'ACP agent "acp" exited unexpectedly (code 2): 失败 ';
    document.body.innerHTML = `<main>${row("acp", message, { rowId: ERROR, decoration: [status("error"), "(error)"] })}</main>`;
    const { isTranslation, isTitle } = pageOf(locale);
    const titles = recordOriginals(isTranslation, "title");
    const element = document.getElementById("acp-title");
    const english = element.getAttribute("title");
    expect(english).toBe(`${message} (error)`);
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    await settle();
    const written = element.getAttribute("title");
    expect(written).not.toBe(english);
    expect(isTitle(english, written), `${english} → ${written}`).toBe(true);
    expect(titles.get(element)?.original).toBe(english);
  });
});

describe("the issue's example (#464)", () => {
  it("pairs the German title of a hook's error and its status, English left before", () => {
    const { isTitle: isTranslation } = pageOf("de");
    const { status: _status, ...before } = ENGINE;
    expect(
      pageOf("de", before).isTitle(
        "Prompt blocked by a UserPromptSubmit hook: Not on Fridays (error)",
        "Prompt durch einen UserPromptSubmit-Hook blockiert: Not on Fridays (Fehler)",
      ),
    ).toBe(false);
    expect(
      isTranslation(
        "Prompt blocked by a UserPromptSubmit hook: Not on Fridays (error)",
        "Prompt durch einen UserPromptSubmit-Hook blockiert: Not on Fridays (Fehler)",
      ),
    ).toBe(true);
    // The status by its context entry only: another word is no translation.
    expect(
      isTranslation(
        "Prompt blocked by a UserPromptSubmit hook: Not on Fridays (error)",
        "Prompt durch einen UserPromptSubmit-Hook blockiert: Not on Fridays (unterbrochen)",
      ),
    ).toBe(false);
  });
});
