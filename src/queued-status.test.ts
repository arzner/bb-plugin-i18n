// @vitest-environment jsdom
/**
 * bb's status of a queued message in the message's own row (#352), on bb
 * 0.52.0's markup (QueuedMessagesList `Ut`, `Pt`, `At`, `Ht`): the row is
 * protected for the message it holds, but its wait, a retry's cell and the
 * label while bb sends the message are bb's words, read as the queue's
 * header reads them. bb's words of a retry's status and the countdown are
 * read by their place (#390), the sender's "From" and "Agent" too (#389,
 * queued-rows.test.ts). A failed turn's reason, a retry's reason and the
 * message stay as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CONTEXT } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { QUEUED_ROW, queuedArea, queuedStatus } from "./queued-status.js";
import { PROTECTED_BESIDES_QUEUED_ROW, PROTECTED_SELECTOR, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

/** Whether the translator leaves a text right inside `element` as written for its protected area. */
const inProtectedArea = (element: Element) =>
  queuedArea(element, { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW });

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

/**
 * bb's status of a waiting message (thread-detail `MZ`), each with the icon
 * bb gives its kind (`AZ`; a plugin's hold shows the plugin's icon).
 */
const STATUSES: readonly (readonly [string, string | null])[] = [
  ["Scheduled for Tomorrow 5:30 PM", "TimeSchedule"],
  ["Scheduled for 5:30 PM", "TimeSchedule"],
  ["Scheduled", "TimeSchedule"],
  ["Waiting for studio-mac to be ready", "CloudOff"],
  ["Held by Tasks · Waiting for a reviewer", null],
  ["Waiting for your reply", "CircleQuestion"],
  ["Waiting for turn to start", "TimeSchedule"],
  ["Turn didn't start · sends on the next turn", "TimeSchedule"],
  ["Sending when the thread stops", "TimeSchedule"],
  ["Waiting for environment", "Folder"],
  ["Sending after bb restarts to update", "Download"],
  ["Not sent · a newer message was sent after it", "AlertCircle"],
];

/** The icon before a wait's status: bb's (`L`) or, for a plugin's hold, the plugin's own (`P`). */
const icon = (name: string | null) =>
  name === null
    ? `<span data-icon-root="" class="size-3" aria-hidden="true"></span>`
    : `<svg data-icon="${name}" data-icon-root="" class="size-3 shrink-0" aria-hidden="true"></svg>`;

/** A message's wait (`Pt`): its icon, bb's status, the countdown to a scheduled send. */
function wait(id: string, status: string, options: { icon?: string | null; failed?: boolean; countdown?: string } = {}) {
  const { failed = false, countdown } = options;
  const iconName = options.icon === undefined ? (failed ? "AlertCircle" : "TimeSchedule") : options.icon;
  return (
    `<span data-queued-message-wait=""${failed ? ' data-queued-message-failed=""' : ""} class="flex min-w-0 items-center gap-1 text-2xs ${failed ? "text-destructive-text" : "text-subtle-foreground"}">` +
    icon(iconName) +
    `<span id="${id}" class="min-w-0 truncate">${escape(status)}</span>` +
    (countdown === undefined ? "" : `<span id="${id}-countdown" class="shrink-0 tabular-nums">· ${escape(countdown)}</span>`) +
    `</span>`
  );
}

/** The label while bb sends, edits or deletes the message (`Ht`). */
const processing = (id: string, label: string) =>
  `<div data-queued-message-processing="" class="flex min-w-0 items-center gap-1 text-2xs text-muted-foreground">` +
  `<span data-icon-root="" data-motion="spin" class="shrink-0"><svg data-icon="Spinner" class="size-3" aria-hidden="true"></svg></span>` +
  `<span id="${id}" class="min-w-0 truncate">${escape(label)}</span></div>`;

/** The sender's line of an agent's message without a thread: bb's "From" and "Agent", its `title` "From Agent". */
const sender =
  `<span data-queued-message-sender="" class="inline-flex min-w-0 items-center gap-1 max-w-[40%] shrink-0" title="From Agent">` +
  `<span id="from" class="shrink-0">From</span><span id="agent" class="min-w-0 truncate">Agent</span></span>` +
  `<span aria-hidden="true" class="shrink-0">·</span>`;

/** A message's cell (`Nt`): its `title` and its text the message as typed. */
const messageCell = (id: string, message: string) =>
  `<div id="${id}" class="min-w-0 flex-1 overflow-hidden text-foreground" title="${escape(message)}"><span class="block min-w-0 truncate !text-sm !leading-5">${escape(message)}</span></div>`;

/** A retry's cell (`At`): bb's sentence in a span with its `title`, none on the cell. */
const retryCell = (id: string, sentence: string) =>
  `<div class="min-w-0 flex-1 overflow-hidden text-foreground"><span id="${id}" class="block min-w-0 truncate !text-sm !leading-5" title="${escape(sentence)}">${escape(sentence)}</span></div>`;

/**
 * The row of the `index`-th queued message (`Ut`): its cell, then the line
 * under it (`data-queued-message-metadata`); `attributes` more on the row.
 */
function queuedRow(index: number, cell: string, metadata = "", attributes = "") {
  const n = index + 1;
  return (
    `<li data-queued-message-row="" data-queued-message-id="qm_${n}"${attributes} class="group/dispatch-row relative border-b border-border/35 px-2.5 py-0.5 last:border-b-0">` +
    `<div class="flex items-center gap-1.5">` +
    `<button type="button" id="reorder-${n}" class="-ml-2 flex h-7 w-5 shrink-0 touch-none items-center justify-center rounded-md px-0.5 text-muted-foreground" aria-label="Reorder queued message ${n}"><svg data-icon="DragDropVertical" aria-hidden="true"></svg></button>` +
    `<div class="min-w-0 flex-1 py-1${metadata ? " py-1.5" : ""}"><div class="flex min-w-0 items-center gap-1">${cell}</div>` +
    (metadata
      ? `<div data-queued-message-metadata="" class="mt-0.5 flex min-w-0 items-center gap-1 text-2xs text-subtle-foreground">${metadata}</div>`
      : "") +
    `</div>` +
    `<div data-queued-message-actions="" class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 items-center gap-0.5 rounded-md opacity-0 md:flex max-md:hidden">` +
    `<button type="button" id="delete-${n}" aria-label="Delete queued message ${n}"><svg data-icon="Trash2" aria-hidden="true"></svg></button></div>` +
    `</div></li>`
  );
}

/** The queue's header while it is folded: "Queue", the count and the status of the message it picks (`Ft`). */
const header = (status: string) => `<header class="shrink-0"><div class="flex items-center gap-1"><span class="font-normal">Queue</span>${status}</div></header>`;

describe.each(REGISTRY)("bb's status of a queued message in its row in %s (#352)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translate = (english: string) => translateValue(dictionary, english, templates);
  const byId = (id: string) => document.getElementById(id)!;
  /** bb's words of a wait by the place's entries (#390): "in 5m", "attempt 2", "retrying at 5:30 PM". */
  const waitWords = (english: string, ...names: string[]) => {
    const output = hints.translate("queued-wait", english, names);
    expect(output, english).not.toBeNull();
    return output!;
  };
  /** The sender's "From" in the row (#389): its context entry. */
  const from = CONTEXT[locale].find((entry) => entry.en === "From" && entry.value === "queued-sender")?.text;
  const agent = translate("Agent") ?? "Agent";

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it.each(STATUSES)("translates the wait %j in the row as the queue's header does", (status, iconName) => {
    const expected = translate(status);
    expect(expected, status).not.toBeNull();
    start(
      header(wait("in-header", status, { icon: iconName })) +
        `<ul>${queuedRow(0, messageCell("cell", "Fix the login"), sender + wait("in-row", status, { icon: iconName, countdown: "in 5m" }))}</ul>`,
    );
    expect(byId("in-header").textContent).toBe(expected);
    expect(byId("in-row").textContent).toBe(expected);
    // The countdown by its place (#390), the sender's line in the words of
    // its hint (#389); the message as bb wrote it.
    expect(byId("in-row-countdown").textContent).toBe(`· ${waitWords("in 5m", "5")}`);
    expect(byId("cell").textContent).toBe("Fix the login");
    expect(from).toBeDefined();
    expect(byId("from").textContent).toBe(from);
    expect(byId("agent").textContent).toBe(agent);
  });

  it("keeps a machine's and a plugin's name and reads the plugin's reason as a {message}", () => {
    start(
      header(wait("hold-header", "Held by Tasks · Waiting for your reply", { icon: null })) +
        `<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("host", "Waiting for Settings to be ready", { icon: "CloudOff" }))}` +
        `${queuedRow(1, messageCell("cell-2", "Deploy"), wait("hold", "Held by Tasks · Waiting for a reviewer", { icon: null }))}` +
        `${queuedRow(2, messageCell("cell-3", "Deploy"), wait("hold-key", "Held by Tasks · Waiting for your reply", { icon: null }))}</ul>`,
    );
    expect(byId("host").textContent).toBe(translate("Waiting for Settings to be ready"));
    expect(byId("host").textContent).toContain("Settings");
    // The plugin's own reason stays as it wrote it; one of bb's messages
    // takes its translation, as a `{message}` does everywhere (the header too).
    expect(byId("hold").textContent).toBe(translate("Held by Tasks · Waiting for a reviewer"));
    expect(byId("hold").textContent).toContain("Tasks");
    expect(byId("hold").textContent).toContain("Waiting for a reviewer");
    expect(byId("hold-key").textContent).toBe(byId("hold-header").textContent);
    expect(byId("hold-key").textContent).toContain("Tasks");
  });

  it("leaves a plugin's hold as written where bb's separator stands in its reason too", () => {
    // The plugin Loop held for "ssh exited 1 · Retry", or "Loop · ssh exited
    // 1" held for "Retry": the text does not tell (#392).
    const status = "Held by Loop · ssh exited 1 · Retry";
    expect(translate(status)).toBeNull();
    start(header(wait("in-header", status, { icon: null })) + `<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("in-row", status, { icon: null }))}</ul>`);
    expect(byId("in-row").textContent).toBe(status);
    expect(byId("in-header").textContent).toBe(status);
    // Also where a count grouped with a space is read in a second pass (#392).
    expect(translate("Held by Loop · timeout · 1 000 cookies imported")).toBeNull();
    const once = "Held by Loop · ssh exited 1";
    expect(translate(once)).not.toBeNull();
    expect(translate(once)).toContain("ssh exited 1");
  });

  it("reads a plugin's hold whose icon is bb's retry icon", () => {
    // A plugin's icon may be any of bb's: a retry is told by its row's cell.
    const status = "Held by Tasks · Waiting for a reviewer";
    start(`<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("hold", status, { icon: "RotateCcw" }))}</ul>`);
    expect(byId("hold").textContent).toBe(translate(status));
  });

  it("reads a retry's wait bb superseded, which holds no failed turn's reason", () => {
    const status = "Not sent · a newer message was sent after it";
    start(`<ul>${queuedRow(0, retryCell("retry", "Resume after bb restarted"), wait("superseded", status, { icon: "AlertCircle" }))}</ul>`);
    expect(byId("superseded").textContent).toBe(translate(status));
  });

  it.each(["Waiting for your reply", "Open README.md in editor", "Scheduled for Tomorrow 5:30 PM"])(
    "keeps a failed turn's reason %j in the row",
    (reason) => {
      start(`<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("failed", reason, { failed: true }))}</ul>`);
      expect(byId("failed").textContent).toBe(reason);
    },
  );

  it("reads bb's words of a retry's status in the row and keeps the failed turn's reason (#390)", () => {
    const status = "Waiting for your reply · retrying at 5:30 PM · attempt 2";
    start(
      `<ul>${queuedRow(0, retryCell("retry", "Retry failed turn from 5:00 PM"), wait("retry-wait", status, { icon: "RotateCcw" }))}</ul>`,
    );
    expect(byId("retry-wait").textContent).toBe(
      ["Waiting for your reply", waitWords("retrying at 5:30 PM", "5:30 PM"), waitWords("attempt 2", "2")].join(" · "),
    );
  });

  it.each([
    // Not what bb writes, but what a template would read: the reason stays the provider's.
    "Waiting for your reply",
    "Held by Tasks · Waiting for a reviewer · attempt 1",
  ])("keeps a retry's status %j of no shape of bb's in the row", (status) => {
    start(
      `<ul>${queuedRow(0, retryCell("retry", "Resume after bb restarted"), wait("retry-wait", status, { icon: "RotateCcw" }))}</ul>`,
    );
    expect(byId("retry-wait").textContent).toBe(status);
  });

  it("reads a retry's status that a template would translate outside the row", () => {
    // The guard is what keeps it: the same status in the header is read.
    const status = "Held by Tasks · Waiting for a reviewer";
    expect(translate(status)).not.toBeNull();
    start(header(wait("in-header", status, { icon: "RotateCcw" })) + `<ul>${queuedRow(0, retryCell("retry", "Resume after bb restarted"), wait("in-row", status, { icon: "RotateCcw" }))}</ul>`);
    expect(byId("in-header").textContent).toBe(translate(status));
    expect(byId("in-row").textContent).toBe(status);
  });

  it.each(["Resume after bb restarted", "Retry failed turn from Dec 5 5:30 PM"])("translates a retry's cell %j, text and hint", (sentence) => {
    const expected = translate(sentence);
    expect(expected, sentence).not.toBeNull();
    start(`<ul>${queuedRow(0, retryCell("retry", sentence))}</ul>`);
    expect(byId("retry").textContent).toBe(expected);
    expect(byId("retry").getAttribute("title")).toBe(expected);
  });

  it.each(["Sending…", "Editing…", "Deleting…"])("translates the label %j while bb works on the message", (label) => {
    const expected = translate(label);
    expect(expected, label).not.toBeNull();
    start(`<ul>${queuedRow(0, messageCell("cell", "Sending… the report"), sender + processing("processing", label))}</ul>`);
    expect(byId("processing").textContent).toBe(expected);
    expect(byId("cell").textContent).toBe("Sending… the report");
    expect(byId("from").textContent).toBe(from);
  });

  it.each(["Scheduled for Tomorrow 5:30 PM", "Resume after bb restarted", "Sending…", "Waiting for your reply"])(
    "keeps a person's message %j that reads like bb's status",
    (message) => {
      start(`<ul>${queuedRow(0, messageCell("cell", message), wait("status", "Scheduled"))}</ul>`);
      expect(byId("cell").textContent).toBe(message);
      expect(byId("cell").getAttribute("title")).toBe(message);
      expect(byId("status").textContent).toBe(translate("Scheduled"));
    },
  );

  it("keeps the status where a skip marker holds the queue", () => {
    start(`<div data-bb-i18n-skip=""><ul>${queuedRow(0, retryCell("retry", "Resume after bb restarted"), processing("processing", "Sending…"))}</ul></div>`);
    expect(byId("retry").textContent).toBe("Resume after bb restarted");
    expect(byId("processing").textContent).toBe("Sending…");
  });

  it.each(["data-bb-i18n-skip", "data-bb-ru-skip"])("keeps the status where %s is on the row itself, also as bb changes it", async (marker) => {
    start(
      `<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("status", "Scheduled"), ` ${marker}=""`)}` +
        `${queuedRow(1, retryCell("retry", "Resume after bb restarted"), "", ` ${marker}=""`)}` +
        `${queuedRow(2, messageCell("cell-3", "Deploy"), processing("processing", "Sending…"))}</ul>`,
    );
    expect(byId("retry").textContent).toBe("Resume after bb restarted");
    expect(byId("status").textContent).toBe("Scheduled");
    expect(byId("processing").textContent).toBe(translate("Sending…"));
    byId("status").firstChild!.textContent = "Waiting for environment";
    byId("retry").firstChild!.textContent = "Retry failed turn from Dec 5 5:30 PM";
    await flushed();
    expect(byId("status").textContent).toBe("Waiting for environment");
    expect(byId("retry").textContent).toBe("Retry failed turn from Dec 5 5:30 PM");
    // A status of ours that bb moves into the skipped row gets its English back.
    byId("status").replaceChildren(byId("processing").firstChild!);
    await flushed();
    expect(byId("status").textContent).toBe("Sending…");
  });

  it("reads a status bb changes in place, and gives the English back when translation stops", async () => {
    start(`<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("status", "Waiting for environment", { icon: "Folder" }))}</ul>`);
    const status = byId("status");
    expect(status.textContent).toBe(translate("Waiting for environment"));
    // bb's next render: the machine went offline.
    status.firstChild!.textContent = "Waiting for studio-mac to be ready";
    await flushed();
    expect(status.textContent).toBe(translate("Waiting for studio-mac to be ready"));
    translator!.stop();
    translator = null;
    expect(status.textContent).toBe("Waiting for studio-mac to be ready");
  });

  it("keeps the reason when the wait turns into a failed turn's", async () => {
    start(`<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("status", "Waiting for turn to start"))}</ul>`);
    const status = byId("status");
    expect(status.textContent).toBe(translate("Waiting for turn to start"));
    // bb's next render: the turn failed, its reason in the same span.
    status.parentElement!.setAttribute("data-queued-message-failed", "");
    status.firstChild!.textContent = "Waiting for your reply";
    await flushed();
    expect(status.textContent).toBe("Waiting for your reply");
  });

  it.each(["with its icon", "alone"])(
    "gives the English back where the wait turns into a failed turn's with the same text, and reads it again back (the attribute %s)",
    async (how) => {
      // React keeps the text node of an unchanged status and changes only
      // the wait's attribute, class and icon (`Pt`); the attribute alone
      // tells the two waits apart.
      const status = "Waiting for your reply";
      start(`<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("status", status, { icon: "CircleQuestion" }))}</ul>`);
      const text = byId("status");
      const icon = text.previousElementSibling!;
      expect(text.textContent).toBe(translate(status));
      text.parentElement!.setAttribute("data-queued-message-failed", "");
      if (how === "with its icon") icon.setAttribute("data-icon", "AlertCircle");
      await flushed();
      expect(text.textContent).toBe(status);
      text.parentElement!.removeAttribute("data-queued-message-failed");
      if (how === "with its icon") icon.setAttribute("data-icon", "CircleQuestion");
      await flushed();
      expect(text.textContent).toBe(translate(status));
    },
  );

  it.each(["in place", "by another element"])(
    "reads a retry's wait again where bb changes its icon %s",
    async (how) => {
      // Not what bb renders (a retry's status changes with its icon), but
      // what tells the two waits apart: the icon before the same text.
      const status = "Not sent · a newer message was sent after it";
      start(`<ul>${queuedRow(0, retryCell("retry", "Resume after bb restarted"), wait("status", status, { icon: "AlertCircle" }))}</ul>`);
      const text = byId("status");
      expect(text.textContent).toBe(translate(status));
      const swap = (name: string) => {
        const old = text.previousElementSibling!;
        if (how === "in place") old.setAttribute("data-icon", name);
        else old.replaceWith(document.createRange().createContextualFragment(icon(name)));
      };
      swap("RotateCcw");
      await flushed();
      expect(text.textContent).toBe(status);
      swap("AlertCircle");
      await flushed();
      expect(text.textContent).toBe(translate(status));
    },
  );

  it("reads both waits again where bb swaps a retry's cell and a message's cell between rows", async () => {
    // Not what bb 0.52.0 does (a row keeps its message's kind), but the
    // cell is what tells a retry's wait.
    const status = "Waiting for your reply";
    start(
      `<ul>${queuedRow(0, retryCell("retry", "Resume after bb restarted"), wait("first", status, { icon: "RotateCcw" }))}` +
        `${queuedRow(1, messageCell("cell", "Deploy"), wait("second", status, { icon: "RotateCcw" }))}</ul>`,
    );
    expect(byId("first").textContent).toBe(status);
    expect(byId("second").textContent).toBe(translate(status));
    const retry = byId("retry").parentElement!;
    const message = byId("cell");
    const retryHome = retry.parentElement!;
    message.parentElement!.append(retry);
    retryHome.append(message);
    await flushed();
    expect(byId("first").textContent).toBe(translate(status));
    expect(byId("second").textContent).toBe(status);
  });

  it("gives the English back to a status of ours that bb moves into the message's cell", async () => {
    start(`<ul>${queuedRow(0, messageCell("cell", "Deploy"), processing("processing", "Sending…"))}</ul>`);
    const label = byId("processing");
    expect(label.textContent).toBe(translate("Sending…"));
    const text = label.firstChild!;
    byId("cell").firstElementChild!.replaceChildren(text);
    await flushed();
    expect(byId("cell").textContent).toBe("Sending…");
  });
});

describe("queuedStatus and queuedArea (#352)", () => {
  it("leaves out of the other protected areas the row, and only it", () => {
    const areas = PROTECTED_SELECTOR.split(",");
    const others = PROTECTED_BESIDES_QUEUED_ROW.split(",");
    expect(areas).toContain(QUEUED_ROW);
    expect(others).not.toContain(QUEUED_ROW);
    expect(others).toEqual(areas.filter((area) => area !== QUEUED_ROW));
  });

  const element = (markup: string, id: string) => {
    document.body.innerHTML = markup;
    return document.getElementById(id)!;
  };

  it("tells bb's status in a row from the rest of the row", () => {
    const row = (metadata: string, cell = messageCell("cell", "Deploy")) => `<ul>${queuedRow(0, cell, metadata)}</ul>`;
    for (const [markup, id, status] of [
      [row(wait("s", "Scheduled")), "s", true],
      [row(wait("s", "Waiting for your reply", { failed: true })), "s", false],
      // A retry's status: read by its place (#390), its reason kept.
      [row(wait("s", "attempt 1", { icon: "RotateCcw" }), retryCell("r", "Resume after bb restarted")), "s", true],
      [row(wait("s", "attempt 1", { icon: null }), retryCell("r", "Resume after bb restarted")), "s", true],
      [row(wait("s", "attempt 1", { icon: "RotateCcw", failed: true }), retryCell("r", "Resume after bb restarted")), "s", false],
      [row(wait("s", "Not sent · a newer message was sent after it", { icon: "AlertCircle" }), retryCell("r", "Resume after bb restarted")), "s", true],
      // A plugin's hold with bb's retry icon as the plugin's own.
      [row(wait("s", "Held by Tasks · Waiting for a reviewer", { icon: "RotateCcw" })), "s", true],
      [row(wait("s", "Scheduled", { countdown: "in 5m" })), "s-countdown", true],
      [row(wait("s", "Waiting for your reply", { failed: true, countdown: "in 5m" })), "s-countdown", true],
      [row(processing("p", "Sending…")), "p", true],
      [row("", retryCell("r", "Resume after bb restarted")), "r", true],
      [row(sender), "from", true],
      [row(sender), "agent", true],
      [row(""), "cell", false],
      // The same wait outside a row: no place of the row's.
      [header(wait("s", "Scheduled")), "s", false],
    ] as const) {
      const target = element(markup, id);
      expect(queuedStatus(target), `${id} in ${markup}`).toBe(status);
      expect(inProtectedArea(target), `${id} in ${markup}`).toBe(markup.includes("data-queued-message-row") && !status);
    }
    const text = element(row(""), "cell").firstElementChild!;
    expect(inProtectedArea(text)).toBe(true);
  });

  it("keeps a status protected where another protection holds it: around the row, on it, in it", () => {
    for (const markup of [
      `<div data-bb-i18n-skip=""><ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("s", "Scheduled"))}</ul></div>`,
      `<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("s", "Scheduled"), ' data-bb-i18n-skip=""')}</ul>`,
      `<ul>${queuedRow(0, messageCell("cell", "Deploy"), wait("s", "Scheduled"), ' data-bb-ru-skip=""')}</ul>`,
      `<ul>${queuedRow(0, messageCell("cell", "Deploy"), `<div data-bb-i18n-skip="">${wait("s", "Scheduled")}</div>`)}</ul>`,
    ]) {
      const target = element(markup, "s");
      expect(queuedStatus(target), markup).toBe(true);
      expect(inProtectedArea(target), markup).toBe(true);
    }
  });
});
