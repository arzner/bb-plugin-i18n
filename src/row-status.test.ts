// @vitest-environment jsdom
/**
 * bb's status after a single timeline row of an agent's work that failed or
 * was interrupted (#271), in bb 0.52.0's markup (thread-detail `bL`, `yL`
 * case `status`, `mL`, `Ff`): "Ran command npm test 3s error", "Read file
 * src/app.ts interrupted", and the row's hint "(error)", "(3s, error)".
 * The word is a context entry of every language (`markup:
 * timeline-row-status`), never a general key: the same lowercase "error"
 * elsewhere stays as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { joinRowStatus, joinSummaryStatus } from "./summary-status.js";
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

/** The classes of a piece (`gL`): bb's verb (`uL`), then the rest emphasized (`cL("default")`). */
const PLAIN = "shrink-0 whitespace-pre text-muted-foreground";
const EMPHASIZED = "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70";
/** The decoration of a single row's status (`yL`, case `status`): the duration, then the word. */
const DECORATION = "shrink-0 whitespace-pre text-subtle-foreground inline-flex items-baseline gap-1";
/** The word (`mL`); a system row's error adds `text-destructive-text`. */
const WORD = "font-mono text-xs font-normal leading-none text-subtle-foreground ml-px opacity-75";

interface StatusRow {
  /** The row's pieces, bb's lead first. */
  readonly pieces: readonly string[];
  /** bb's status: "error" or "interrupted". */
  readonly status: string;
  /** The duration bb writes before it ("3s"), if any. */
  readonly duration?: string;
  /** A system row's error (`emphasis`): the word in the destructive colour. */
  readonly emphasis?: boolean;
  /** The piece in bb's emphasized style; the last of several by default. */
  readonly em?: number | null;
  /** The row's `title` as bb writes it (`If`); built from the pieces and the status by default. */
  readonly hint?: string;
}

/**
 * A single row with bb's status (`bL`): the title span, its `title` the
 * pieces and the status in parentheses (`If`, `Ff`), a span per piece with
 * a space between them, then the status decoration.
 */
function statusRow(id: string, row: StatusRow) {
  const { pieces, status, duration, emphasis = false } = row;
  const em = row.em === undefined ? (pieces.length > 1 ? pieces.length - 1 : null) : row.em;
  const hint = row.hint ?? `${pieces.join(" ")} (${duration === undefined ? status : `${duration}, ${status}`})`;
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(hint)}">` +
    pieces
      .map((piece, index) => (index > 0 ? " " : "") + `<span id="${id}-${index}" class="${index === em ? EMPHASIZED : PLAIN}">${escape(piece)}</span>`)
      .join("") +
    ` <span class="${DECORATION}">` +
    (duration === undefined ? "" : `<span id="${id}-duration" class="tabular-nums">${escape(duration)}</span>`) +
    `<span id="${id}-status" class="${WORD}${emphasis ? " text-destructive-text" : ""}">${escape(status)}</span></span>` +
    `</span></div></div>`
  );
}

describe.each(REGISTRY)("a single timeline row's status (#271) in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** The language's word for bb's status in a row (its context entry). */
  const word = (status: "error" | "interrupted") => {
    const entry = CONTEXT[locale].find((found) => found.en === status && found.value === "timeline-row-status");
    if (entry === undefined) throw new Error(`${locale} has no row status "${status}"`);
    return entry.text;
  };
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  const title = (id: string) => byId(`${id}-title`).getAttribute("title");

  it("has a word for both statuses, other than bb's but for the Spanish \"error\"", () => {
    expect(word("interrupted")).not.toBe("interrupted");
    if (locale === "es") expect(word("error")).toBe("error");
    else expect(word("error")).not.toBe("error");
    // No general entry: the words are the row's only.
    expect(translateValue(dictionary, "error", templates)).toBeNull();
    expect(translateValue(dictionary, "interrupted", templates)).toBeNull();
  });

  it("translates the word after a failed or interrupted row, with or without a duration", () => {
    start(
      statusRow("command", { pieces: ["Ran command", "npm test"], status: "error", duration: "3s" }) +
        statusRow("read", { pieces: ["Read file", "src/app.ts"], status: "interrupted" }) +
        statusRow("tool", { pieces: ["Ran tool", "Bash"], status: "error", duration: "1m 5s" }) +
        statusRow("image", { pieces: ["Image generation failed"], status: "error" }) +
        statusRow("asked", { pieces: ["Asked", "Which colour?"], status: "interrupted" }) +
        statusRow("system", { pieces: ["Turn failed"], status: "error", emphasis: true }) +
        statusRow("label", { pieces: ["Read file"], status: "error", duration: "3s" }),
    );
    for (const [id, status] of [
      ["command", "error"],
      ["read", "interrupted"],
      ["tool", "error"],
      ["image", "error"],
      ["asked", "interrupted"],
      ["system", "error"],
      ["label", "error"],
    ] as const) {
      expect(byId(`${id}-status`).textContent, id).toBe(word(status));
    }
    // bb's duration and the agent's words stay as written.
    expect(byId("command-duration").textContent).toBe("3s");
    expect(byId("tool-duration").textContent).toBe("1m 5s");
    expect(byId("command-1").textContent).toBe("npm test");
    expect(byId("read-1").textContent).toBe("src/app.ts");
    expect(byId("tool-1").textContent).toBe("Bash");
    expect(byId("asked-1").textContent).toBe("Which colour?");
  });

  it("leaves the row's pieces as they read without a status", () => {
    start(
      statusRow("command", { pieces: ["Ran command", "npm test"], status: "error", duration: "3s" }) +
        statusRow("image", { pieces: ["Image generation failed"], status: "error" }) +
        `<div data-timeline-row-id="plain"><span title="Ran command npm test (3s)">` +
        `<span id="plain-0" class="${PLAIN}">Ran command</span> <span id="plain-1" class="${EMPHASIZED}">npm test</span></span></div>`,
    );
    expect(byId("command-0").textContent).toBe(byId("plain-0").textContent);
    expect(byId("command-1").textContent).toBe("npm test");
    expect(byId("image-0").textContent).toBe(bbLabel("Image generation failed"));
  });

  it("keeps the same lowercase words as written everywhere else", () => {
    start(
      // A plain label, a hint, a state of a plugin's.
      `<span id="label">error</span><span id="label2">interrupted</span>` +
        `<button id="hint" aria-label="error" title="interrupted"></button>` +
        `<div data-bb-plugin="github"><div id="badge" class="inline-flex items-center rounded-md border">error</div></div>` +
        // An agent's piece of a row that reads "error", in the emphasized style.
        `<div data-timeline-row-id="agent"><span title="Ran command error">` +
        `<span class="${PLAIN}">Ran command</span> <span id="agent-1" class="${EMPHASIZED}">error</span></span></div>` +
        // The decoration's word in a row's title but not its last span, or in
        // a span without bb's font: no status of bb's.
        `<div data-timeline-row-id="odd"><span title="Ran command npm test (error)">` +
        `<span class="${PLAIN}">Ran command</span> <span class="${EMPHASIZED}">npm test</span> ` +
        `<span class="${DECORATION}"><span id="odd-first" class="${WORD}">error</span><span class="tabular-nums">3s</span></span>` +
        ` <span class="${DECORATION}"><span id="odd-font" class="ml-px opacity-75">interrupted</span></span></span></div>` +
        // The same span outside a timeline row.
        `<span class="${DECORATION}"><span id="outside" class="${WORD}">error</span></span>`,
    );
    expect(byId("label").textContent).toBe("error");
    expect(byId("label2").textContent).toBe("interrupted");
    expect(byId("hint").getAttribute("aria-label")).toBe("error");
    expect(byId("hint").getAttribute("title")).toBe("interrupted");
    expect(byId("badge").textContent).toBe("error");
    expect(byId("agent-1").textContent).toBe("error");
    expect(byId("odd-first").textContent).toBe("error");
    expect(byId("odd-font").textContent).toBe("interrupted");
    expect(byId("outside").textContent).toBe("error");
  });

  it("translates the hint of a row of bb's words with its status, the duration as written", () => {
    start(
      statusRow("image", { pieces: ["Image generation failed"], status: "error" }) +
        statusRow("stopped", { pieces: ["Interrupted image generation"], status: "interrupted" }) +
        // A provider's label of a tool without a title (`Bf`): bb's label alone.
        statusRow("label", { pieces: ["Read file"], status: "error", duration: "3s" }) +
        statusRow("long", { pieces: ["Ran tool"], status: "interrupted", duration: "2h 7s" }),
    );
    const hint = (summary: string, status: "error" | "interrupted", duration: string | null = null) =>
      joinSummaryStatus(bbLabel(summary), joinRowStatus(duration, word(status)));
    expect(title("image")).toBe(hint("Image generation failed", "error"));
    expect(title("stopped")).toBe(hint("Interrupted image generation", "interrupted"));
    expect(title("label")).toBe(hint("Read file", "error", "3s"));
    expect(title("long")).toBe(hint("Ran tool", "interrupted", "2h 7s"));
    for (const id of ["image", "stopped", "label", "long"]) expect(title(id), id).not.toMatch(/\b(?:image|Read|Ran|generation|interrupted)\b/);
    expect(title("label")).toContain("3s");
    expect(title("long")).toContain("2h 7s");
  });

  it("keeps the hint of a row that holds an agent's words as written", () => {
    start(
      statusRow("command", { pieces: ["Ran command", "npm test"], status: "error", duration: "3s" }) +
        statusRow("read", { pieces: ["Read file", "src/app.ts"], status: "interrupted" }) +
        statusRow("asked", { pieces: ["Asked", "Which colour?"], status: "interrupted" }),
    );
    expect(title("command")).toBe("Ran command npm test (3s, error)");
    expect(title("read")).toBe("Read file src/app.ts (interrupted)");
    expect(title("asked")).toBe("Asked Which colour? (interrupted)");
  });

  it("reads no status in a hint whose row shows none, or another", () => {
    start(
      // An agent's one-piece title that ends so, without bb's decoration.
      `<div data-timeline-row-id="agent"><span id="agent-title" title="Image generation failed (error)">` +
        `<span class="${EMPHASIZED}">Image generation failed (error)</span></span></div>` +
        // The decoration reads otherwise than the hint.
        statusRow("other", { pieces: ["Image generation failed"], status: "interrupted", hint: "Image generation failed (error)" }) +
        statusRow("duration", { pieces: ["Read file"], status: "error", duration: "4s", hint: "Read file (3s, error)" }) +
        statusRow("missing", { pieces: ["Read file"], status: "error", hint: "Read file (3s, error)" }) +
        statusRow("extra", { pieces: ["Read file"], status: "error", duration: "3s", hint: "Read file (error)" }),
    );
    const whole = (hint: string) => translateValue(dictionary, hint, templates) ?? hint;
    expect(title("agent")).toBe(whole("Image generation failed (error)"));
    expect(title("other")).toBe(whole("Image generation failed (error)"));
    expect(title("duration")).toBe("Read file (3s, error)");
    expect(title("missing")).toBe("Read file (3s, error)");
    expect(title("extra")).toBe("Read file (error)");
  });

  it("reads no duration but bb's span before the word", () => {
    start(
      `<div data-timeline-row-id="em"><span id="em-title" title="Read file (3s, error)">` +
        `<span class="${PLAIN}">Read file</span> <span class="${DECORATION}"><em>3s</em><span id="em-status" class="${WORD}">error</span></span></span></div>`,
    );
    expect(byId("em-status").textContent).toBe(word("error"));
    expect(title("em")).toBe("Read file (3s, error)");
  });

  it("keeps the hint of a command's description or a system row's message as written, also one that reads like a key", () => {
    // `Hf`: a command with the agent's description shows the description
    // alone before the status; `Ap`: a system row shows its message.
    start(
      statusRow("build", { pieces: ["Build"], status: "error", duration: "3s" }) +
        statusRow("settings", { pieces: ["Settings"], status: "interrupted" }) +
        // A description that a general template reads ("Ran {name}").
        statusRow("ran", { pieces: ["Ran"], status: "error", duration: "3s" }) +
        statusRow("message", { pieces: ["Image generation failed again"], status: "error", emphasis: true }) +
        // A system row's message that reads like one of bb's labels.
        statusRow("system", { pieces: ["Read file"], status: "error", emphasis: true }),
    );
    expect(title("build")).toBe("Build (3s, error)");
    expect(title("settings")).toBe("Settings (interrupted)");
    expect(title("ran")).toBe("Ran (3s, error)");
    expect(title("message")).toBe("Image generation failed again (error)");
    expect(title("system")).toBe("Read file (error)");
    // bb's status word is bb's there too.
    expect(byId("build-status").textContent).toBe(word("error"));
    expect(byId("settings-status").textContent).toBe(word("interrupted"));
  });

  it("keeps the word when bb writes the row's lead again", async () => {
    // A provider's label alone (`Bf`): the status decoration right after
    // the lead is no piece of the agent's, also when the lead is read again.
    const running = start(
      statusRow("label", { pieces: ["Read file"], status: "error", duration: "3s" }) +
        statusRow("image", { pieces: ["Image generation failed"], status: "interrupted" }),
    );
    for (const id of ["label", "image"]) {
      const lead = byId(`${id}-0`).firstChild as Text;
      lead.data = id === "label" ? "Read file" : "Image generation failed";
    }
    await Promise.resolve();
    running.flush();
    expect(byId("label-status").textContent).toBe(word("error"));
    expect(byId("image-status").textContent).toBe(word("interrupted"));
    expect(byId("label-0").textContent).toBe(bbLabel("Read file"));
    expect(byId("label-duration").textContent).toBe("3s");
  });

  it("keeps a hint whose summary no entry knows English whole", () => {
    start(statusRow("unknown", { pieces: ["Frobnicated the widget"], status: "error", duration: "3s" }));
    expect(byId("unknown-status").textContent).toBe(word("error"));
    expect(title("unknown")).toBe("Frobnicated the widget (3s, error)");
  });

  it("lets the user's own entry for the whole hint win", () => {
    start(statusRow("image", { pieces: ["Image generation failed"], status: "error" }), {
      "Image generation failed (error)": "Mine",
    });
    expect(title("image")).toBe("Mine");
  });

  it("translates a status bb writes later, and gives the English back when the plugin stops", async () => {
    const running = start(
      `<div data-timeline-row-id="row"><div class="flex min-w-0 items-center gap-2">` +
        `<span id="row-title" title="Image generation failed"><span id="row-0" class="${PLAIN}">Image generation failed</span></span></div></div>`,
    );
    const row = byId("row-title");
    row.setAttribute("title", "Image generation failed (error)");
    row.insertAdjacentHTML("beforeend", ` <span class="${DECORATION}"><span id="row-status" class="${WORD}">error</span></span>`);
    await Promise.resolve();
    running.flush();
    expect(byId("row-status").textContent).toBe(word("error"));
    expect(row.getAttribute("title")).toBe(joinSummaryStatus(bbLabel("Image generation failed"), word("error")));
    running.stop();
    translator = null;
    expect(byId("row-status").textContent).toBe("error");
    expect(row.getAttribute("title")).toBe("Image generation failed (error)");
    expect(byId("row-0").textContent).toBe("Image generation failed");
  });
});
