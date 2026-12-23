// @vitest-environment jsdom
/**
 * bb's words in a queued message's row that only their place reads, on bb
 * 0.52.0's markup (QueuedMessagesList `Mt`, `Pt`, `Ut`; thread-detail `zL`,
 * `HL`, `MZ`, `DZ`), in every language:
 *
 * - a system notice's text and its cell's `title` (#389): bb's words around
 *   a thread's title, a tool's name or a path, the kind told by the
 *   notice's icon, the name whole as written;
 * - the sender's "From" in the words of the line's hint, and bb's "Agent"
 *   (#389), the sending thread's mention as written;
 * - the countdown after a scheduled send and bb's words of a retry's
 *   status (#390), in the row and above the queue, the failed turn's
 *   reason, a plugin's name and its reason as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT, NAME_HINTS } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { countdownNumber, queuedNotice, queuedPlace, readRetryStatus } from "./queued-status.js";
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

const flushed = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** bb's Icon (`L`): its name on the `svg`. */
const icon = (name: string | null, size = "size-3") =>
  name === null
    ? `<span data-icon-root="" class="${size}" aria-hidden="true"></span>`
    : `<svg data-icon="${name}" data-icon-root="" class="${size} shrink-0" aria-hidden="true"></svg>`;

/**
 * A wait (`Pt`): its icon, the status, and the countdown after a scheduled
 * send, "· " and the time as two texts of its span, as React renders the
 * array (`countdown` as one text with `joined`).
 */
function wait(id: string, status: string, options: { icon?: string | null; failed?: boolean; countdown?: string; joined?: boolean } = {}) {
  const { failed = false, countdown, joined = false } = options;
  const iconName = options.icon === undefined ? (failed ? "AlertCircle" : "TimeSchedule") : options.icon;
  const time =
    countdown === undefined
      ? ""
      : `<span id="${id}-countdown" class="shrink-0 tabular-nums">${joined ? escape(`· ${countdown}`) : `· <!---->${escape(countdown)}`}</span>`;
  return (
    `<span data-queued-message-wait=""${failed ? ' data-queued-message-failed=""' : ""} class="flex min-w-0 items-center gap-1 text-2xs ${failed ? "text-destructive-text" : "text-subtle-foreground"}">` +
    icon(iconName) +
    `<span id="${id}" class="min-w-0 truncate">${escape(status)}</span>${time}</span>`
  );
}

/** A system notice's cell (`Mt`): its kind's icon, the text, its `title` the same text. */
const notice = (id: string, text: string, iconName: string | null) =>
  `<div id="${id}" data-queued-message-system-notice="" class="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-foreground" title="${escape(text)}">` +
  (iconName === null ? "" : `<svg data-icon="${iconName}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>`) +
  `<span id="${id}-text" class="block min-w-0 truncate !text-sm !leading-5">${escape(text)}</span></div>`;

/** A message's cell (`Nt`): its `title` and its text the message as typed. */
const messageCell = (id: string, message: string) =>
  `<div id="${id}" class="min-w-0 flex-1 overflow-hidden text-foreground" title="${escape(message)}"><span class="block min-w-0 truncate !text-sm !leading-5">${escape(message)}</span></div>`;

/** A retry's cell (`At`): bb's sentence in a span with its `title`, none on the cell. */
const retryCell = (id: string, sentence: string) =>
  `<div class="min-w-0 flex-1 overflow-hidden text-foreground"><span id="${id}" class="block min-w-0 truncate !text-sm !leading-5" title="${escape(sentence)}">${escape(sentence)}</span></div>`;

/**
 * The sender's line (`Ut`): bb's "From", then the thread that sent the
 * message as its mention (`thread`), or bb's "Agent" in a span; its `title`
 * "From <sender>"; the dot before the wait.
 */
function sender(label: string, thread: boolean) {
  const name = thread
    ? `<span class="flex min-w-0 [&>.prompt-mention-pill]:text-2xs"><span data-prompt-mention="" class="prompt-mention-pill"><span id="mention">${escape(label)}</span></span></span>`
    : `<span id="agent" class="min-w-0 truncate">${escape(label)}</span>`;
  return (
    `<span id="sender" data-queued-message-sender="" class="inline-flex min-w-0 items-center gap-1 max-w-[40%] shrink-0" title="From ${escape(label)}">` +
    `<span id="from" class="shrink-0">From</span>${name}</span><span aria-hidden="true" class="shrink-0">·</span>`
  );
}

/** The row of the `index`-th queued message (`Ut`): its cell, then the line under it; `attributes` more on the row. */
function queuedRow(index: number, cell: string, metadata = "", attributes = "") {
  const n = index + 1;
  return (
    `<li data-queued-message-row="" data-queued-message-id="qm_${n}"${attributes} class="group/dispatch-row relative border-b border-border/35 px-2.5 py-0.5 last:border-b-0">` +
    `<div class="flex items-center gap-1.5">` +
    `<button type="button" class="-ml-2 flex h-7 w-5 shrink-0" aria-label="Reorder queued message ${n}"><svg data-icon="DragDropVertical" aria-hidden="true"></svg></button>` +
    `<div class="min-w-0 flex-1 py-1"><div class="flex min-w-0 items-center gap-1">${cell}</div>` +
    (metadata ? `<div data-queued-message-metadata="" class="mt-0.5 flex min-w-0 items-center gap-1 text-2xs text-subtle-foreground">${metadata}</div>` : "") +
    `</div></div></li>`
  );
}

/** The queue's header while it is folded (`Ft`): "Queue", then the wait of the message it picks. */
const header = (status: string) => `<header class="shrink-0"><div class="flex items-center gap-1"><span class="font-normal">Queue</span>${status}</div></header>`;

/** bb's notices around a name (thread-detail `zL`), the icon of each kind (`HL`), and the name in them. */
const NOTICES: readonly (readonly [string, string, string])[] = [
  ["{name} finished", "CircleCheck", "Review translations"],
  ["{name} failed", "CircleX", "Review translations"],
  ["{name} was interrupted", "AlertCircle", "Review translations"],
  ["{name} needs attention", "AlertTriangle", "Review translations"],
  ["{name} assigned to you", "ChildThread", "Review translations"],
  ["{name} unassigned", "UserRound", "Review translations"],
  ["Delivered {name} result", "Toolbox", "ask_user_question"],
  ["Continued in {name}", "FolderOpen", "/work/bb-plugin-i18n"],
];

/** Names that read like bb's words of another notice, or of a label. */
const NAMES: readonly string[] = ["Build failed", "QA finished", "Settings", "Waiting for your reply", "Delivered", "3 threads updated"];

describe.each(REGISTRY)("bb's words in a queued message's row and wait in %s (#389, #390)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translate = (english: string) => translateValue(dictionary, english, templates);
  const byId = (id: string) => document.getElementById(id)!;
  /** `english` by the entries of `place` around `names`; never `null` for the shapes every language has. */
  const placed = (place: "queued-notice" | "queued-wait", english: string, ...names: string[]) => {
    const output = hints.translate(place, english, names);
    expect(output, `${place}: ${english}`).not.toBeNull();
    return output!;
  };
  const fill = (shape: string, name: string) => shape.replace("{name}", name);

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

  describe("a system notice (#389)", () => {
    it.each(NOTICES)("reads %j by its icon %s, its text and its title, the name whole", (shape, iconName, name) => {
      const text = fill(shape, name);
      const expected = placed("queued-notice", text, name);
      start(`<ul>${queuedRow(0, notice("n", text, iconName))}</ul>`);
      expect(byId("n-text").textContent).toBe(expected);
      expect(byId("n").getAttribute("title")).toBe(expected);
      expect(expected).toContain(name);
      expect(expected).not.toBe(text);
    });

    // A case each (#372): a name and a kind of notice.
    it.each(NAMES.flatMap((name) => NOTICES.map(([shape, iconName]) => [name, shape, iconName] as const)))(
      "keeps a thread titled %j whole in %j, whatever bb's words it holds",
      (name, shape, iconName) => {
        const text = fill(shape, name);
        start(`<ul>${queuedRow(0, notice("n", text, iconName))}</ul>`);
        expect(byId("n-text").textContent, text).toBe(placed("queued-notice", text, name));
        expect(byId("n").getAttribute("title"), text).toBe(byId("n-text").textContent);
      },
    );

    it("tells a thread titled like another kind's words by the icon", () => {
      // A thread "Build failed" that finished, and a thread "Build" that failed.
      start(`<ul>${queuedRow(0, notice("a", "Build failed finished", "CircleCheck"))}${queuedRow(1, notice("b", "Build failed", "CircleX"))}</ul>`);
      expect(byId("a-text").textContent).toBe(placed("queued-notice", "Build failed finished", "Build failed"));
      expect(byId("b-text").textContent).toBe(placed("queued-notice", "Build failed", "Build"));
    });

    it.each([
      ["Review finished", "CircleX"],
      ["Review finished", null],
      ["Review finished", "Info"],
      [" finished", "CircleCheck"],
      ["Delivered result", "Toolbox"],
      ["Continued in ", "FolderOpen"],
    ] as const)("keeps %j with the icon %s, which tells another kind or none", (text, iconName) => {
      start(`<ul>${queuedRow(0, notice("n", text, iconName))}</ul>`);
      expect(byId("n-text").textContent).toBe(text);
      expect(byId("n").getAttribute("title")).toBe(text);
    });

    it.each([
      ["System Message", "Info"],
      ["System Message", "CircleCheck"],
      ["Ownership changed for 3 threads", "ChildThread"],
      ["3 threads updated", "ListTodo"],
    ] as const)("reads bb's notice %j without a name by its own entries (icon %s)", (text, iconName) => {
      const expected = translate(text);
      expect(expected, text).not.toBeNull();
      start(`<ul>${queuedRow(0, notice("n", text, iconName))}</ul>`);
      expect(byId("n-text").textContent).toBe(expected);
      expect(byId("n").getAttribute("title")).toBe(expected);
    });

    it("keeps a count notice with another kind's icon, and the same words outside a row", () => {
      start(`<ul>${queuedRow(0, notice("n", "3 threads updated", "ChildThread"))}</ul>` + notice("outside", "Review finished", "CircleCheck"));
      expect(byId("n-text").textContent).toBe("3 threads updated");
      // Outside a queued row it is no notice of the queue's: no entry of the place reads it.
      expect(byId("outside-text").textContent).toBe("Review finished");
    });

    it("keeps a message's cell and its title as written beside a notice", () => {
      start(`<ul>${queuedRow(0, messageCell("m", "Review finished"))}${queuedRow(1, notice("n", "Review finished", "CircleCheck"))}</ul>`);
      expect(byId("m").textContent).toBe("Review finished");
      expect(byId("m").getAttribute("title")).toBe("Review finished");
      expect(byId("n-text").textContent).toBe(placed("queued-notice", "Review finished", "Review"));
    });

    it("reads a notice bb changes in place, and gives the English back when translation stops", async () => {
      start(`<ul>${queuedRow(0, notice("n", "Review finished", "CircleCheck"))}</ul>`);
      const cell = byId("n");
      const text = byId("n-text");
      text.firstChild!.textContent = "Review failed";
      cell.setAttribute("title", "Review failed");
      cell.firstElementChild!.setAttribute("data-icon", "CircleX");
      await flushed();
      expect(text.textContent).toBe(placed("queued-notice", "Review failed", "Review"));
      expect(cell.getAttribute("title")).toBe(text.textContent);
      translator!.stop();
      translator = null;
      expect(text.textContent).toBe("Review failed");
      expect(cell.getAttribute("title")).toBe("Review failed");
    });

    it("gives the English back where the icon turns to another kind's and the text stays (the review of #406)", async () => {
      start(`<ul>${queuedRow(0, notice("n", "Review finished", "CircleCheck"))}</ul>`);
      expect(byId("n-text").textContent).toBe(placed("queued-notice", "Review finished", "Review"));
      byId("n").firstElementChild!.setAttribute("data-icon", "CircleX");
      await flushed();
      expect(byId("n-text").textContent).toBe("Review finished");
      expect(byId("n").getAttribute("title")).toBe("Review finished");
    });

    it("gives the hint's English back where the cell is no notice any more and leaves the row", async () => {
      start(`<ul>${queuedRow(0, notice("n", "Review finished", "CircleCheck"))}</ul><div id="elsewhere"></div>`);
      const cell = byId("n");
      expect(cell.getAttribute("title")).toBe(placed("queued-notice", "Review finished", "Review"));
      cell.removeAttribute("data-queued-message-system-notice");
      byId("elsewhere").append(cell);
      await flushed();
      expect(cell.getAttribute("title")).toBe("Review finished");
      expect(byId("n-text").textContent).toBe("Review finished");
    });

    it("keeps a notice where a skip marker holds its row", () => {
      start(`<ul>${queuedRow(0, notice("n", "Review finished", "CircleCheck"), "", ' data-bb-i18n-skip=""')}</ul>`);
      expect(byId("n-text").textContent).toBe("Review finished");
      expect(byId("n").getAttribute("title")).toBe("Review finished");
    });
  });

  describe("the sender's line (#389)", () => {
    const hint = NAME_HINTS[locale].find((entry) => entry.place === "queued-sender" && entry.en === "From {name}")!;
    const lead = CONTEXT[locale].find((entry) => entry.en === "From" && entry.condition === "markup" && entry.value === "queued-sender");

    it("has bb's From in the words of the line's hint", () => {
      expect(hint).toBeDefined();
      expect(lead).toBeDefined();
      expect(hint.text.endsWith("{name}")).toBe(true);
      expect(lead!.text).toBe(hint.text.slice(0, -"{name}".length).trim());
    });

    it.each(NAMES)("reads From before a thread titled %j, the mention as written", (title) => {
      start(`<ul>${queuedRow(0, messageCell("m", "Deploy"), sender(title, true) + wait("s", "Scheduled"))}</ul>`);
      expect(byId("from").textContent).toBe(lead!.text);
      expect(byId("mention").textContent).toBe(title);
      expect(byId("sender").getAttribute("title")).toBe(hint.text.replace("{name}", title));
    });

    it("reads bb's own Agent by its exact entry, as the hint names it", () => {
      start(`<ul>${queuedRow(0, messageCell("m", "Deploy"), sender("Agent", false) + wait("s", "Scheduled"))}</ul>`);
      const agent = translate("Agent") ?? "Agent";
      expect(byId("from").textContent).toBe(lead!.text);
      expect(byId("agent").textContent).toBe(agent);
      expect(byId("sender").getAttribute("title")).toBe(hint.text.replace("{name}", agent));
    });

    it("keeps the line's hint where bb moves the row (the review of #406)", async () => {
      start(`<ul id="list">${queuedRow(0, messageCell("m", "Deploy"), sender("Agent", false) + wait("s", "Scheduled"))}</ul>`);
      const title = byId("sender").getAttribute("title");
      expect(title).toBe(hint.text.replace("{name}", translate("Agent") ?? "Agent"));
      byId("list").append(byId("list").firstElementChild!);
      await flushed();
      expect(byId("sender").getAttribute("title")).toBe(title);
      expect(byId("agent").textContent).toBe(translate("Agent") ?? "Agent");
    });

    it("keeps any other name in the Agent's place, and From outside a row", () => {
      start(`<ul>${queuedRow(0, messageCell("m", "Deploy"), sender("Settings", false))}</ul><span id="loose" class="shrink-0">From</span>`);
      expect(byId("agent").textContent).toBe("Settings");
      expect(byId("from").textContent).toBe(lead!.text);
      // The general "From" (some languages keep it English) is no lead.
      expect(byId("loose").textContent).toBe(translate("From") ?? "From");
    });
  });

  describe("the countdown after a scheduled send (#390)", () => {
    it.each([
      ["in 5s", "5"],
      ["in 5m", "5"],
      ["in 3h", "3"],
      ["in 2d", "2"],
      ["in 59m", "59"],
    ])("reads %j in the row and above the queue, as two texts and as one", (time, number) => {
      const expected = placed("queued-wait", time, number);
      start(
        header(wait("h", "Scheduled for 5:30 PM", { icon: "TimeSchedule", countdown: time })) +
          `<ul>${queuedRow(0, messageCell("m", "Deploy"), wait("r", "Scheduled for 5:30 PM", { countdown: time }))}` +
          `${queuedRow(1, messageCell("m2", "Deploy"), wait("j", "Scheduled for 5:30 PM", { countdown: time, joined: true }))}</ul>`,
      );
      expect(byId("h-countdown").textContent).toBe(`· ${expected}`);
      expect(byId("r-countdown").textContent).toBe(`· ${expected}`);
      expect(byId("j-countdown").textContent).toBe(`· ${expected}`);
      expect(byId("r").textContent).toBe(translate("Scheduled for 5:30 PM"));
    });

    it.each(["in 5 min", "in a minute", "5m", "in 5m ago"])("keeps %j, no countdown of bb's", (time) => {
      start(`<ul>${queuedRow(0, messageCell("m", "Deploy"), wait("r", "Scheduled", { countdown: time }))}</ul>`);
      expect(byId("r-countdown").textContent).toBe(`· ${time}`);
    });

    it("reads no other in 5m of bb's", () => {
      start(`<span id="loose">in 5m</span><span class="shrink-0 tabular-nums" id="numbers">in 5m</span>`);
      expect(byId("loose").textContent).toBe(translate("in 5m") ?? "in 5m");
      expect(byId("numbers").textContent).toBe(translate("in 5m") ?? "in 5m");
    });

    it("reads a countdown bb changes, and gives the English back when translation stops", async () => {
      start(`<ul>${queuedRow(0, messageCell("m", "Deploy"), wait("r", "Scheduled", { countdown: "in 2m" }))}</ul>`);
      const countdown = byId("r-countdown");
      countdown.lastChild!.textContent = "in 59s";
      await flushed();
      expect(countdown.textContent).toBe(`· ${placed("queued-wait", "in 59s", "59")}`);
      translator!.stop();
      translator = null;
      expect(countdown.textContent).toBe("· in 59s");
    });
  });

  describe("a retry's status (#390)", () => {
    /** A retry's row (`At`, `Pt`): its cell's sentence tells a failed turn's retry or bb's restart. */
    const retryRow = (status: string, sentence = "Retry failed turn from 5:30 PM", iconName: string | null = "RotateCcw") =>
      `<ul>${queuedRow(0, retryCell("cell", sentence), wait("s", status, { icon: iconName }))}</ul>`;
    const restartRow = (status: string) => retryRow(status, "Resume after bb restarted");
    const attempt = (n: string) => placed("queued-wait", `attempt ${n}`, n);
    const hold = (plugin: string, reason: string) => placed("queued-wait", `held by ${plugin} · ${reason}`, plugin, reason);
    const time = (english: string, name: string) => placed("queued-wait", english, name);

    it.each([
      ["Rate limit reached · attempt 2", () => `Rate limit reached · ${attempt("2")}`],
      ["Rate limit reached · retrying at 5:30 PM · attempt 2", () => `Rate limit reached · ${time("retrying at 5:30 PM", "5:30 PM")} · ${attempt("2")}`],
      [
        "Rate limit reached · retrying at Tomorrow 9:00 AM · attempt 3",
        () => `Rate limit reached · ${time("retrying at Tomorrow 9:00 AM", "9:00 AM")} · ${attempt("3")}`,
      ],
      // A plugin's hold after a failed turn's reason does not split from it one way: as written.
      [
        "Overloaded · held by Tasks · Waiting for a reviewer · retrying at 5:30 PM · attempt 4",
        () => `Overloaded · held by Tasks · Waiting for a reviewer · ${time("retrying at 5:30 PM", "5:30 PM")} · ${attempt("4")}`,
      ],
      // A reason that reads like bb's words (the review of #406).
      ["Error · held by proxy · upstream timeout · retrying at 5:30 PM · attempt 2", () => `Error · held by proxy · upstream timeout · ${time("retrying at 5:30 PM", "5:30 PM")} · ${attempt("2")}`],
      ["Server busy · retrying at next window · attempt 3", () => `Server busy · retrying at next window · ${attempt("3")}`],
      ["Held by proxy · retrying at 5:30 PM · attempt 3", () => `Held by proxy · ${time("retrying at 5:30 PM", "5:30 PM")} · ${attempt("3")}`],
      // The review's second round: no time of bb's, a reason that is all of it.
      ["Server busy · retrying at 192.168.10.11 · attempt 3", () => `Server busy · retrying at 192.168.10.11 · ${attempt("3")}`],
      ["retrying at 17:30 · attempt 3", () => `retrying at 17:30 · ${attempt("3")}`],
      // "resuming" is bb's after bb restarted only.
      ["Overloaded · resuming at 5:30 PM · attempt 2", () => `Overloaded · resuming at 5:30 PM · ${attempt("2")}`],
    ] as const)("reads %j after a failed turn, its reason as written", (status, expected) => {
      start(retryRow(status));
      expect(byId("s").textContent).toBe(expected());
    });

    it.each([
      ["attempt 1", () => attempt("1")],
      ["resuming at 5:30 PM · attempt 1", () => `${time("resuming at 5:30 PM", "5:30 PM")} · ${attempt("1")}`],
      ["held by Tasks · Waiting for a reviewer · attempt 2", () => `${hold("Tasks", "Waiting for a reviewer")} · ${attempt("2")}`],
      [
        "held by Tasks · Waiting for a reviewer · resuming at Dec 5 5:30 PM · attempt 1",
        () => `${hold("Tasks", "Waiting for a reviewer")} · ${time("resuming at Dec 5 5:30 PM", "Dec 5 5:30 PM")} · ${attempt("1")}`,
      ],
      // A plugin's reason that reads like bb's time but holds no clock.
      ["held by Tasks · retrying at capacity · attempt 2", () => `${hold("Tasks", "retrying at capacity")} · ${attempt("2")}`],
      // A plugin's reason that reads like bb's time: the hold needs a reason.
      ["held by Tasks · resuming at 17:30 · attempt 3", () => `${hold("Tasks", "resuming at 17:30")} · ${attempt("3")}`],
    ] as const)("reads %j after bb restarted, the plugin and its reason as written", (status, expected) => {
      start(restartRow(status));
      expect(byId("s").textContent).toBe(expected());
    });

    it("keeps a status of no shape of bb's after bb restarted", () => {
      start(restartRow("Overloaded · attempt 2"));
      expect(byId("s").textContent).toBe("Overloaded · attempt 2");
    });

    it("reads the same status above the queue, by bb's retry icon", () => {
      const status = "Waiting for your reply · retrying at 5:30 PM · attempt 2";
      start(header(wait("h", status, { icon: "RotateCcw" })) + retryRow(status));
      const expected = `Waiting for your reply · ${time("retrying at 5:30 PM", "5:30 PM")} · ${attempt("2")}`;
      expect(byId("h").textContent).toBe(expected);
      expect(byId("s").textContent).toBe(expected);
    });

    it("keeps the failed turn's reason as written where a template would read it", () => {
      const reason = "Waiting for your reply";
      expect(translate(reason)).not.toBeNull();
      start(retryRow(`${reason} · attempt 2`));
      expect(byId("s").textContent).toBe(`${reason} · ${attempt("2")}`);
    });

    it("keeps a plugin's hold where its name and its reason split two ways and read otherwise", () => {
      // "Loop · ssh" held for "exited 1", or "Loop" for "ssh · exited 1".
      const status = "held by Loop · ssh · exited 1 · attempt 2";
      const ways = [hold("Loop", "ssh · exited 1"), hold("Loop · ssh", "exited 1")];
      start(restartRow(status));
      expect(byId("s").textContent).toBe(ways[0] === ways[1] ? `${ways[0]} · ${attempt("2")}` : `held by Loop · ssh · exited 1 · ${attempt("2")}`);
    });

    it("reads a plugin's hold above the queue with bb's retry icon as its own as a label, and keeps one of a retry's shape", () => {
      const status = "Held by Tasks · Waiting for a reviewer";
      start(header(wait("h", status, { icon: "RotateCcw" })) + header(wait("h2", "Held by Tasks · attempt 2", { icon: "RotateCcw" })));
      expect(byId("h").textContent).toBe(translate(status));
      // A plugin's reason "attempt 2", or a retry whose reason is "Held by Tasks": the header does not tell.
      expect(byId("h2").textContent).toBe("Held by Tasks · attempt 2");
    });

    it("keeps a failed turn's reason, a retry's too, in the row", () => {
      start(`<ul>${queuedRow(0, retryCell("cell", "Resume after bb restarted"), wait("s", "Rate limit · attempt 2", { failed: true }))}</ul>`);
      expect(byId("s").textContent).toBe("Rate limit · attempt 2");
    });

    it("reads a retry's status again where bb changes it, and gives the English back when translation stops", async () => {
      start(retryRow("Overloaded · attempt 1"));
      const status = byId("s");
      expect(status.textContent).toBe(`Overloaded · ${attempt("1")}`);
      status.firstChild!.textContent = "Overloaded · attempt 2";
      await flushed();
      expect(status.textContent).toBe(`Overloaded · ${attempt("2")}`);
      translator!.stop();
      translator = null;
      expect(status.textContent).toBe("Overloaded · attempt 2");
    });

    it.each(["in place", "by another element"])(
      "reads a wait above the queue again where its icon turns into bb's retry icon %s",
      async (how) => {
        const status = "Overloaded · attempt 2";
        start(header(wait("h", status, { icon: "Folder" })));
        expect(byId("h").textContent).toBe(translate(status) ?? status);
        const old = byId("h").previousElementSibling!;
        if (how === "in place") old.setAttribute("data-icon", "RotateCcw");
        else old.replaceWith(document.createRange().createContextualFragment(icon("RotateCcw")));
        await flushed();
        expect(byId("h").textContent).toBe(`Overloaded · ${attempt("2")}`);
      },
    );

    it("gives the English back where a wait above the queue of ours turns into a retry's of no clear shape", async () => {
      const status = "Held by Tasks · attempt 2";
      start(header(wait("h", status, { icon: "Folder" })));
      const label = translate(status);
      expect(byId("h").textContent).toBe(label ?? status);
      byId("h").previousElementSibling!.replaceWith(document.createRange().createContextualFragment(icon("RotateCcw")));
      await flushed();
      expect(byId("h").textContent).toBe(status);
    });

    it("reads a retry's status again where bb turns its cell's sentence in place", async () => {
      const status = "held by Tasks · paused · attempt 2";
      start(restartRow(status));
      expect(byId("s").textContent).toBe(`${hold("Tasks", "paused")} · ${attempt("2")}`);
      const cell = byId("cell");
      cell.setAttribute("title", "Retry failed turn from 9:00 AM");
      cell.firstChild!.textContent = "Retry failed turn from 9:00 AM";
      await flushed();
      expect(byId("s").textContent).toBe(`held by Tasks · paused · ${attempt("2")}`);
    });

    it("gives the English back to a retry's status bb moves into the message's cell", async () => {
      start(retryRow("Overloaded · attempt 1") + `<ul>${queuedRow(1, messageCell("m", "Deploy"))}</ul>`);
      const text = byId("s").firstChild!;
      byId("m").firstElementChild!.replaceChildren(text);
      await flushed();
      expect(byId("m").textContent).toBe("Overloaded · attempt 1");
    });
  });
});

describe("the readings of queued-status.ts (#389, #390)", () => {
  it.each([
    ["attempt 1", null, { head: null, hold: null, time: null, attempt: "1" }],
    ["Overloaded · attempt 12", null, { head: "Overloaded", hold: null, time: null, attempt: "12" }],
    ["a · b · retrying at 5:30 PM · attempt 2", null, { head: "a · b", hold: null, time: { resuming: false, at: "5:30 PM" }, attempt: "2" }],
    ["resuming at Tomorrow 9:00 · attempt 1", null, { head: null, hold: null, time: { resuming: true, at: "Tomorrow 9:00" }, attempt: "1" }],
    // "resuming" tells bb restarted: no reason, a plugin's hold first.
    ["held by A · B · C · resuming at 9:00 · attempt 1", null, { head: null, hold: "A · B · C", time: { resuming: true, at: "9:00" }, attempt: "1" }],
    ["held by A · B · attempt 1", true, { head: null, hold: "A · B", time: null, attempt: "1" }],
    // Nothing tells whether a reason comes first: as written.
    ["held by A · B · attempt 1", null, { head: "held by A · B", hold: null, time: null, attempt: "1" }],
    // After a failed turn the reason and a hold do not split one way.
    ["x · held by A · B · retrying at 9:00 · attempt 1", false, { head: "x · held by A · B", hold: null, time: { resuming: false, at: "9:00" }, attempt: "1" }],
    ["Held by Tasks · Waiting · attempt 1", false, { head: "Held by Tasks · Waiting", hold: null, time: null, attempt: "1" }],
    // No time of bb's: no clock, or the other kind's verb.
    ["Overloaded · retrying at capacity · attempt 1", null, { head: "Overloaded · retrying at capacity", hold: null, time: null, attempt: "1" }],
    ["Overloaded · resuming at 9:00 · attempt 1", false, { head: "Overloaded · resuming at 9:00", hold: null, time: null, attempt: "1" }],
    // "resuming" with a reason before it: the reason's words, as written.
    ["Overloaded · resuming at 9:00 · attempt 1", null, { head: "Overloaded · resuming at 9:00", hold: null, time: null, attempt: "1" }],
    // No reason before "retrying at": the reason is all of it (the server's is never empty).
    ["retrying at 9:00 · attempt 1", null, { head: "retrying at 9:00", hold: null, time: null, attempt: "1" }],
    [" · retrying at 9:00 · attempt 1", false, { head: " · retrying at 9:00", hold: null, time: null, attempt: "1" }],
    // A plugin's reason "resuming at 17:30" after bb restarted: the hold needs its reason.
    ["held by Tasks · resuming at 17:30 · attempt 3", true, { head: null, hold: "Tasks · resuming at 17:30", time: null, attempt: "3" }],
    ["held by Tasks · resuming at 17:30 · attempt 3", null, { head: "held by Tasks · resuming at 17:30", hold: null, time: null, attempt: "3" }],
    // Clocks of other scripts and marks, and what is none.
    ["resuming at ٥:٣٠ م · attempt 2", null, { head: null, hold: null, time: { resuming: true, at: "٥:٣٠ م" }, attempt: "2" }],
    ["x · retrying at 5:30 p.m. · attempt 2", null, { head: "x", hold: null, time: { resuming: false, at: "5:30 p.m." }, attempt: "2" }],
    ["x · retrying at 下午5:30 · attempt 2", null, { head: "x", hold: null, time: { resuming: false, at: "下午5:30" }, attempt: "2" }],
    ["x · retrying at 192.168.10.11 · attempt 2", null, { head: "x · retrying at 192.168.10.11", hold: null, time: null, attempt: "2" }],
    ["x · retrying at 5:30 p. m. · attempt 2", null, { head: "x", hold: null, time: { resuming: false, at: "5:30 p. m." }, attempt: "2" }],
    ["x · retrying at ۱۷:۳۰ · attempt 2", null, { head: "x", hold: null, time: { resuming: false, at: "۱۷:۳۰" }, attempt: "2" }],
    ["x · retrying at Dec 5 5:30 PM · attempt 2", null, { head: "x", hold: null, time: { resuming: false, at: "Dec 5 5:30 PM" }, attempt: "2" }],
    ...["0.25s", "v1.23", "99:99", "12:345", "5:30 PMX"].map(
      (at) => [`x · retrying at ${at} · attempt 2`, null, { head: `x · retrying at ${at}`, hold: null, time: null, attempt: "2" }] as const,
    ),
  ] as const)("reads the retry's status %j (bb restarted: %s)", (text, restarted, expected) => {
    expect(readRetryStatus(text, restarted)).toEqual(expected);
  });

  it.each([
    ["attempt", null],
    ["attempt two", null],
    ["Overloaded", null],
    ["attempt 1 · Overloaded", null],
    ["Overloaded · attempt 1", true],
    ["held by Tasks · attempt 1", true],
    ["resuming at 17 h 30 · attempt 2", true],
  ] as const)("reads %j as no retry's status of bb's (bb restarted: %s)", (text, restarted) => {
    expect(readRetryStatus(text, restarted)).toBeNull();
  });

  it("reads bb's countdowns only", () => {
    expect(["in 5s", "in 5m", "in 12h", "in 3d"].map(countdownNumber)).toEqual(["5", "5", "12", "3"]);
    expect(["in 5 m", "in 5w", "5m", "in m", "· in 5m"].map(countdownNumber)).toEqual([null, null, null, null, null]);
  });

  it("tells bb's notices by their icons", () => {
    expect(queuedNotice("CircleCheck", "A finished")).toEqual({ name: "A" });
    expect(queuedNotice("CircleX", "A finished failed")).toEqual({ name: "A finished" });
    expect(queuedNotice("Toolbox", "Delivered Bash result")).toEqual({ name: "Bash" });
    expect(queuedNotice("FolderOpen", "Continued in /tmp/x")).toEqual({ name: "/tmp/x" });
    expect(queuedNotice("ChildThread", "A assigned to you")).toEqual({ name: "A" });
    expect(queuedNotice("ChildThread", "Ownership changed for 2 threads")).toBe("label");
    expect(queuedNotice("ListTodo", "2 threads updated")).toBe("label");
    expect(queuedNotice(null, "System Message")).toBe("label");
    expect(queuedNotice("CircleCheck", "A failed")).toBeNull();
    expect(queuedNotice(null, "A finished")).toBeNull();
    expect(queuedNotice("CircleCheck", "  finished")).toBeNull();
    expect(queuedNotice("ListTodo", "Ownership changed for 2 threads")).toBeNull();
  });

  it("tells each element of a row and of a wait above the queue", () => {
    document.body.innerHTML =
      header(wait("h", "Overloaded · attempt 1", { icon: "RotateCcw", countdown: "in 5m" })) +
      header(wait("h2", "Scheduled", { icon: "TimeSchedule" })) +
      `<ul>${queuedRow(0, notice("n", "A finished", "CircleCheck"), sender("Agent", false) + wait("s", "Scheduled", { countdown: "in 5m" }))}</ul>`;
    const place = (id: string) => queuedPlace(document.getElementById(id)!);
    expect(place("h")).toBe("retry");
    expect(place("h-countdown")).toBe("countdown");
    expect(place("h2")).toBeNull();
    expect(place("n-text")).toBe("notice");
    expect(place("n")).toBeNull();
    expect(place("from")).toBe("sender-lead");
    expect(place("agent")).toBe("sender-agent");
    expect(place("sender")).toBeNull();
    expect(place("s")).toBe("status");
    expect(place("s-countdown")).toBe("countdown");
  });
});
