// @vitest-environment jsdom
/**
 * Rows read again where bb changes what tells them, in every language
 * with the shipped dictionaries, templates and rows: the page after bb's
 * change reads as a first render of the page as it is then.
 *
 * - #249: a timeline row's lead tells whether the pieces after it are an
 *   agent's words ("Ran" + a command) or bb's ("Waiting for approval" +
 *   "to run" + a command, a row). bb changing the lead alone ("Ran" into
 *   "Status") reads the other pieces again, a row among them too.
 * - #248: the "Sent to" row takes the recipient's link as its last slot
 *   only where the link is a mention (`data-prompt-mention`). bb turning a
 *   shown link into a mention, or a mention back into a link, reads the
 *   row again.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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

/** A timeline row (`[data-timeline-row-id]`, its title's span): one span per piece, " " between them, the `title` the pieces joined. */
const timelineRow = (lead: string, rest: readonly string[]) =>
  `<div data-timeline-row-id="r1"><span id="row" title="${escape([lead, ...rest].join(" "))}">` +
  [`<span id="lead">${escape(lead)}</span>`, ...rest.map((piece) => `<span>${escape(piece)}</span>`)].join(" ") +
  `</span></div>`;

/** A coordinator's "Sent to" before the recipient's link, a mention or not (as in the issue). */
const sentTo = (recipient: string, mention: boolean) =>
  `<p id="sent"><span>Sent to</span> <a id="to" href="/projects/p1/threads/t1"${mention ? ' data-prompt-mention="true"' : ""}>${escape(recipient)}</a></p>`;

describe.each(REGISTRY)("rows read again where bb changes what tells them, in %s", (locale) => {
  function start(markup: string) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale)!,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** The page a first render of `markup` shows. */
  function firstRender(markup: string): string {
    start(markup);
    const page = document.body.innerHTML;
    translator!.stop();
    translator = null;
    return page;
  }

  describe("a timeline row's lead bb changes (#249)", () => {
    const REST = ["Waiting for approval", "to run", "Settings"] as const;

    it.each([
      ["Ran", "Status"],
      ["Status", "Ran"],
      ["Ran", "Read"],
    ])("reads the row's pieces again when its lead %j turns into %j", async (from, to) => {
      const expected = firstRender(timelineRow(to, REST));
      start(timelineRow(from, REST));
      (byId("lead").firstChild as Text).data = to;
      byId("row").setAttribute("title", [to, ...REST].join(" "));
      await settle();
      expect(document.body.innerHTML).toBe(expected);
    });

    it.each([
      ["Ran", "Status"],
      ["Status", "Ran"],
    ])("translates a piece that stops being an agent's words, or gives it back, when the lead %j turns into %j", async (from, to) => {
      const expected = firstRender(timelineRow(to, ["Settings"]));
      start(timelineRow(from, ["Settings"]));
      (byId("lead").firstChild as Text).data = to;
      byId("row").setAttribute("title", `${to} Settings`);
      await settle();
      expect(document.body.innerHTML).toBe(expected);
    });

    it("reads them again where bb changes the lead's text alone, its row's title as it was (the issue's page)", async () => {
      const markup = (lead: string, rest: readonly string[]) => timelineRow(lead, rest).replace(/title="[^"]*"/, `title="${["Ran", ...rest].join(" ")}"`);
      for (const rest of [REST, ["Settings"]]) {
        const expected = firstRender(markup("Status", rest));
        start(markup("Ran", rest));
        (byId("lead").firstChild as Text).data = "Status";
        await settle();
        expect(document.body.innerHTML, rest.join(" ")).toBe(expected);
      }
    });

    it("reads them again where bb puts a new text in the lead's place", async () => {
      const expected = firstRender(timelineRow("Status", REST));
      start(timelineRow("Ran", REST));
      byId("lead").replaceChildren(document.createTextNode("Status"));
      byId("row").setAttribute("title", ["Status", ...REST].join(" "));
      await settle();
      expect(document.body.innerHTML).toBe(expected);
    });

    it("leaves a row whose lead stays as it is", async () => {
      start(timelineRow("Ran", REST));
      const before = document.body.innerHTML;
      (byId("lead").firstChild as Text).data = "Ran";
      await settle();
      expect(document.body.innerHTML).toBe(before);
    });

    it("puts bb's English back when translation is turned off", async () => {
      start(timelineRow("Ran", REST));
      (byId("lead").firstChild as Text).data = "Status";
      await settle();
      translator!.stop();
      translator = null;
      expect(byId("row").textContent).toBe(["Status", ...REST].join(" "));
    });
  });

  describe("a link bb turns into a mention or back (#248)", () => {
    it.each([
      [false, "Settings"],
      [true, "Settings"],
      [false, "Coordinator"],
      [true, "Coordinator"],
    ])("reads the \"Sent to\" row again when bb turns the link (a mention: %s) %j the other way", async (mention, recipient) => {
      const expected = firstRender(sentTo(recipient, !mention));
      start(sentTo(recipient, mention));
      if (mention) byId("to").removeAttribute("data-prompt-mention");
      else byId("to").setAttribute("data-prompt-mention", "true");
      await settle();
      expect(document.body.innerHTML).toBe(expected);
    });

    it("leaves the row as it is where bb only changes the attribute's value", async () => {
      start(sentTo("Settings", true));
      const before = document.body.innerHTML.replace('data-prompt-mention="true"', 'data-prompt-mention="1"');
      byId("to").setAttribute("data-prompt-mention", "1");
      await settle();
      expect(document.body.innerHTML).toBe(before);
    });

    it("keeps the text of a link bb turns into a mention outside a row as written, and reads it again as a link", async () => {
      const asLink = firstRender(`<p><a id="to" href="/t">Settings</a></p>`);
      const asMention = firstRender(`<p><a id="to" href="/t" data-prompt-mention="true">Settings</a></p>`);
      expect(asLink).not.toBe(asMention);
      start(`<p><a id="to" href="/t">Settings</a></p>`);
      byId("to").setAttribute("data-prompt-mention", "true");
      await settle();
      expect(document.body.innerHTML).toBe(asMention);
      byId("to").removeAttribute("data-prompt-mention");
      await settle();
      expect(document.body.innerHTML).toBe(asLink);
    });

    it("turns a link back and forth, each time as a first render reads it", async () => {
      const asLink = firstRender(sentTo("Settings", false));
      const asMention = firstRender(sentTo("Settings", true));
      start(sentTo("Settings", false));
      for (const mention of [true, false, true]) {
        if (mention) byId("to").setAttribute("data-prompt-mention", "true");
        else byId("to").removeAttribute("data-prompt-mention");
        await settle();
        expect(document.body.innerHTML).toBe(mention ? asMention : asLink);
      }
    });
  });
});
