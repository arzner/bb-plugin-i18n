// @vitest-environment jsdom
/**
 * Text bb 0.52.0 shows that stayed English, in every language, on bb's
 * markup:
 *
 * - #410: bb's own causes after "bb answered the agent with … because …:"
 *   in a warning's body (the provider plugins' `causeText`), each read by
 *   the causes of its sentence only (the answer and the kind of cause), in
 *   the language's words; the provider's or a free cause as written.
 * - #412: the Monaco editor's thirteen commands (`monaco-editor` `wt`) in
 *   Settings → Keyboard's "Plugin commands" (SettingsView `Ec`, a row's
 *   `p.text-sm.text-foreground` and its buttons' hints) and in the command
 *   palette, by their exact entries, "Monaco: " kept.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { explain } from "./explain.js";
import { checkNameHintEntry, holdsNoName, readNotice } from "./name-hints.js";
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

// ---------------------------------------------------------------------------
// bb 0.52.0's markup: a warning's row of the timeline, unfolded (thread-detail
// `kL` with `QU`), as in one-piece-followups.test.ts
// ---------------------------------------------------------------------------

const WARNING = "thr_1:op:warning:12";
const ERROR = "thr_1:error:14";

/** A system row's header with one piece, its `title` the piece. */
function row(id: string, text: string, rowId: string): string {
  const piece = `<span id="${id}" class="min-w-0 truncate whitespace-pre text-foreground">${escape(text)}</span>`;
  const icon = `<svg data-icon="AlertTriangle" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>`;
  const title = `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(text)}">${piece}</span>`;
  return (
    `<div data-timeline-row-id="${rowId}" class="relative"><div class="w-full rounded-md text-muted-foreground"><div class="group/timeline-row">` +
    `<button type="button" aria-expanded="true" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm group/toggle cursor-pointer px-2 flex w-full justify-start py-0 leading-5">` +
    `<span class="min-w-0 max-w-full"><span class="inline-flex min-w-0 max-w-full items-center gap-1.5">${icon}${title}</span></span></button></div></div></div>`
  );
}

/** The row unfolded with its detail in the body's `pre` (`QU` in the card `aV`). */
function withDetail(markup: string, id: string, detail: string): string {
  const body =
    `<div class="pb-1"><div class="relative isolate min-w-0 overflow-hidden rounded-lg border border-border bg-card">` +
    `<div class="min-w-0 overflow-y-auto overflow-x-auto max-h-60"><div aria-hidden="true" class="-mb-px h-px w-full"></div>` +
    `<div><pre id="${id}-detail" class="whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs leading-tight text-subtle-foreground opacity-70">${escape(detail)}</pre></div>` +
    `<div aria-hidden="true" class="h-px w-full"></div></div></div></div>`;
  const at = markup.lastIndexOf("</div></div></div>");
  return markup.slice(0, at) + body + markup.slice(at);
}

/** A warning "bb answered the agent without you" with `detail` as its body. */
const unanswered = (id: string, detail: string, rowId = WARNING) => withDetail(row(id, "bb answered the agent without you", rowId), id, detail);

// ---------------------------------------------------------------------------
// #410: bb's causes, as the plugins of bb 0.52.0 write them
// ---------------------------------------------------------------------------

const SHOW = "it could not show the question";
const FIT = "your answer did not fit the question";

/** The sentence of `causeText` with the answer bb gave (`an error`, or the plugin's value as JSON). */
const sentence = (answer: string | null, because: string, cause: string) =>
  `bb answered the agent with ${answer ?? "an error"} because ${because}: ${cause}.`;

/** Each: the plugin's answer (`null`: an error), the kind of cause, bb's cause, and the values in the cause. */
const CAUSES: readonly (readonly [answer: string | null, because: string, cause: string, values: readonly string[]])[] = [
  // ACP (`answerWithoutUser`: always an error)
  [null, SHOW, "the agent asked while bb was compacting the conversation", []],
  [null, SHOW, "the request was malformed", []],
  [null, SHOW, 'bb does not offer the "url" elicitation mode', ["url"]],
  [null, SHOW, 'bb cannot show the field "deploy target"', ["deploy target"]],
  [null, SHOW, "bb shows at most 10 questions and this form has 12", ["10", "12"]],
  [null, SHOW, "the form could not be shown", []],
  [null, SHOW, "bb could not read the agent's _x.ai/ask_user_question request", ["_x.ai/ask_user_question"]],
  [null, FIT, "the answer was neither Accept nor Decline", []],
  [null, FIT, 'the answer to "region" does not fit that field', ["region"]],
  [null, FIT, "the agent offered no option for allow once", []],
  [null, FIT, "the agent offered no option for allow for session", []],
  [null, FIT, "the agent offered no option for deny", []],
  // Claude Code (`denyWithoutUser`, an MCP form's answer: an error); a
  // thrown error's message has its final dot cut (`sentence`)
  [null, SHOW, "the AskUserQuestion input is invalid", []],
  [null, SHOW, "the ExitPlanMode input is invalid", []],
  [null, FIT, "Form acceptance requires the requested form values", []],
  [null, FIT, "URL acceptance does not include form values", []],
  [null, FIT, "Unsupported elicitations can only be declined or cancelled", []],
  [null, FIT, "Session approval resolution must include granted permissions", []],
  // Codex (no answer of its own: an error)
  [null, SHOW, "Codex secret user input is not supported by the BB question form", []],
  [null, SHOW, "bb could not read the item/tool/requestUserInput request", ["item/tool/requestUserInput"]],
  [null, SHOW, "Command approval request did not include a command subject", []],
  [null, SHOW, "Command approval requests must include at least one available decision", []],
  [null, SHOW, "Command approval request did not include provider-neutral decisions", []],
  [null, SHOW, "Approval request did not include decisions compatible with the requested permissions", []],
  [null, FIT, "Permission grant approval must include granted permissions", []],
  [null, FIT, "Missing answer for user question 'deploy'", ["deploy"]],
  [null, FIT, "Unknown selected option 'deploy:option-4' for user question 'deploy'", ["deploy:option-4", "deploy"]],
  [null, FIT, "Answer for user question 'deploy' is empty", ["deploy"]],
  // Pi (`cancelWithoutUser`: "cancelled")
  ['"cancelled"', SHOW, "select requests require a non-empty options list", []],
  ['"cancelled"', SHOW, "title: Extension UI title cannot be blank", []],
  ['"cancelled"', FIT, "a confirm dialog needs yes or no", []],
  ['"cancelled"', FIT, "a select dialog needs text", []],
  ['"cancelled"', FIT, "a input dialog needs text", []],
  ['"cancelled"', FIT, "a editor dialog needs text", []],
  ['"cancelled"', FIT, "the answer is not one of the dialog's options", []],
];

/** A few whole bodies in the language's words, as a reader sees them. */
const EXPECTED: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  ru: {
    [sentence(null, SHOW, "the AskUserQuestion input is invalid")]:
      "bb ответил агенту ошибкой, потому что не смог показать вопрос: у AskUserQuestion неверные входные данные.",
    [sentence('"cancelled"', FIT, "a confirm dialog needs yes or no")]:
      "bb ответил агенту значением \"cancelled\", потому что твой ответ не подошёл к вопросу: диалогу подтверждения нужен ответ «Да» или «Нет».",
    [sentence(null, SHOW, 'bb cannot show the field "deploy target"')]:
      "bb ответил агенту ошибкой, потому что не смог показать вопрос: bb не может показать поле «deploy target».",
  },
  de: {
    [sentence(null, SHOW, "the AskUserQuestion input is invalid")]:
      "bb antwortete dem Agenten mit einem Fehler, weil es die Frage nicht anzeigen konnte: Die Eingabe für AskUserQuestion ist ungültig.",
    [sentence(null, SHOW, "bb shows at most 10 questions and this form has 12")]:
      "bb antwortete dem Agenten mit einem Fehler, weil es die Frage nicht anzeigen konnte: bb zeigt höchstens 10 Fragen, dieses Formular hat 12.",
  },
  ja: {
    [sentence(null, SHOW, "the AskUserQuestion input is invalid")]:
      "質問を表示できなかったため（AskUserQuestion の入力が無効です）、bb がエラーでエージェントに回答しました。",
    [sentence('"cancelled"', FIT, "the answer is not one of the dialog's options")]:
      "回答が質問に合わなかったため（回答がダイアログの選択肢にありません）、bb が \"cancelled\" でエージェントに回答しました。",
  },
};

// ---------------------------------------------------------------------------
// #412: the Monaco editor's commands where bb lists them
// ---------------------------------------------------------------------------

/** The commands the Monaco editor registers (`wt`), in its order. */
const MONACO_COMMANDS: readonly string[] = [
  ...[1, 2, 3, 4, 5].map((level) => `Monaco: fold level ${level}`),
  "Monaco: fold recursively",
  "Monaco: unfold all",
  "Monaco: unfold recursively",
  "Monaco: unfold at cursor",
  "Monaco: sort selected lines ascending",
  "Monaco: sort selected lines descending",
  "Monaco: copy path of current file",
  "Monaco: copy relative path of current file",
];

/**
 * A row of Settings → Keyboard's "Plugin commands" (SettingsView `vc`'s
 * row: the label in its `p`, "Plugin: <id>" below it, the recorder `pc`
 * without a shortcut, the clear and reset buttons; Monaco's commands have
 * no default shortcut). `recording`: the recorder waits for keys.
 */
const keyboardRow = (id: string, label: string, recording = false) =>
  `<div class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 @min-[36rem]/settings:flex-row @min-[36rem]/settings:items-center @min-[36rem]/settings:gap-5">` +
  `<div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-1.5"><p id="${id}" class="text-sm text-foreground">${escape(label)}</p></div>` +
  `<p class="mt-0.5 text-xs leading-snug text-subtle-foreground/75">Plugin: monaco-editor</p></div>` +
  `<div class="flex shrink-0 items-center gap-1">` +
  `<button id="${id}-record" type="button" class="h-7 min-w-24 px-2 text-xs" aria-label="${escape(recording ? `Recording shortcut for ${label}. Press keys or Escape to cancel.` : `Record shortcut for ${label}, current shortcut unassigned`)}">${recording ? "Press keys…" : "Unassigned"}</button>` +
  `<button id="${id}-clear" type="button" class="size-7" disabled aria-label="${escape(`Clear shortcut for ${label}`)}"><svg data-icon="X"></svg></button>` +
  `<button id="${id}-reset" type="button" class="size-7" disabled aria-label="${escape(`Reset shortcut for ${label}`)}"><svg data-icon="RotateCcw"></svg></button>` +
  `</div></div>`;

/** The group of Settings → Keyboard bb lists the plugins' commands in. */
const keyboardGroup = (rows: string) =>
  `<section data-settings-anchor="Keyboard"><div><h3 class="text-sm font-medium">Plugin commands</h3><div class="divide-y">${rows}</div></div></section>`;

/** An option of the command palette (`Dse`, cmdk) with the editor open. */
const paletteOption = (id: string, label: string) =>
  `<div cmdk-list=""><div cmdk-group=""><div cmdk-item="" role="option" data-value="${escape(label)}"><span id="${id}" class="truncate">${escape(label)}</span></div></div></div>`;

describe("bb's causes as entries without a name (#410)", () => {
  it("lets only bb's causes of an answer without the person go without a {name}, and only in notice-row", () => {
    expect(holdsNoName("notice-row", "the request was malformed")).toBe(true);
    expect(() => checkNameHintEntry({ en: "the request was malformed", text: "x", place: "notice-row" }, "t")).not.toThrow();
    expect(holdsNoName("notice-row", "Something went wrong")).toBe(false);
    expect(() => checkNameHintEntry({ en: "Something went wrong", text: "x", place: "notice-row" }, "t")).toThrow(/has \{name\}/);
    expect(holdsNoName("thread", "the request was malformed")).toBe(false);
    expect(() => checkNameHintEntry({ en: "the request was malformed", text: "x", place: "thread" }, "t")).toThrow(/exactly one placeholder/);
    // A cause with a value keeps its slots.
    expect(() => checkNameHintEntry({ en: 'bb cannot show the field "{name}"', text: "x", place: "notice-row" }, "t")).toThrow(/\{name\}/);
  });
});

describe.each(REGISTRY)("text bb shows that stayed English, in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const hints = nameHintsFor(locale)!;
  const notices = hints.entries().filter((entry) => entry.place === "notice-row");

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      userEntries: null,
      templates: patternsFor(locale),
      nameHints: hints,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  const detailOf = (id: string) => byId(`${id}-detail`).textContent;

  /** bb's cause `cause` in the language's words, by its own entry (its values `values`). */
  function causeWords(cause: string, values: readonly string[]): string {
    const entry = notices.find((found) => found.en === (values.length === 0 ? cause : enOf(cause, values)));
    expect(entry, cause).toBeDefined();
    const output = hints.translate("notice-row", cause, values);
    expect(output, cause).not.toBeNull();
    for (const value of values) expect(output, cause).toContain(value);
    return output!;
  }

  /** The cause's English with `{name}`, `{name2}` where its values stand. */
  function enOf(cause: string, values: readonly string[]): string {
    let en = cause;
    values.forEach((value, index) => {
      en = en.replace(value, index === 0 ? "{name}" : `{name${index + 1}}`);
    });
    return en;
  }

  /** The sentence's entry around the answer and the cause, the cause shown as `shown`. */
  function body(answer: string | null, because: string, cause: string, shown: string): string {
    const detail = sentence(answer, because, cause);
    const names = answer === null ? [cause] : [answer, cause];
    const output = hints.translate("notice-row", detail, names, answer === null ? [shown] : [answer, shown]);
    expect(output, detail).not.toBeNull();
    return output!;
  }

  describe("bb's causes after \"bb answered the agent … because …:\" (#410)", () => {
    it.each(CAUSES)("translates bb's cause of %s … because %s: %s", (answer, because, cause, values) => {
      const detail = sentence(answer, because, cause);
      start(unanswered("w", detail));
      const words = causeWords(cause, values);
      expect(detailOf("w")).toBe(body(answer, because, cause, words));
      expect(words).not.toBe(cause);
      const expected = EXPECTED[locale]?.[detail];
      if (expected !== undefined) expect(detailOf("w")).toBe(expected);
    });

    it("has an entry for each of bb's causes, and no other cause entry", () => {
      const causes = new Set(CAUSES.map(([, , cause, values]) => enOf(cause, values)));
      expect(causes.size).toBe(35);
      const shapes = notices.filter((entry) => causes.has(entry.en)).map((entry) => entry.en);
      expect(new Set(shapes)).toEqual(causes);
    });

    it.each([
      // A cause of another sentence: of the other kind, with the other
      // answer, or after bb stopped waiting (a runtime error's message).
      sentence(null, SHOW, "the answer was neither Accept nor Decline"),
      sentence(null, FIT, "the AskUserQuestion input is invalid"),
      sentence('"cancelled"', SHOW, "the AskUserQuestion input is invalid"),
      sentence(null, FIT, "a confirm dialog needs yes or no"),
      sentence(null, SHOW, "select requests require a non-empty options list"),
      sentence(null, "it stopped waiting for your answer", "the request was malformed"),
      sentence('"cancel"', "it stopped waiting for your answer", "a confirm dialog needs yes or no"),
      // A value that breaks the cause's slot: words where bb writes digits,
      // a method with a space, a field's name over two lines.
      sentence(null, SHOW, "bb shows at most ten questions and this form has 12"),
      sentence(null, SHOW, "bb could not read the agent's ask user question request"),
      sentence(null, SHOW, "bb could not read the agent request"),
      sentence(null, SHOW, 'bb cannot show the field "a\nb"'),
      // More than bb's words, or another case.
      sentence(null, SHOW, "the request was malformed: missing id"),
      sentence(null, SHOW, "The request was malformed"),
      // Messages bb wraps around another error's, Zod's issues, a form
      // validator's list, an assertion no request reaches.
      sentence(null, SHOW, 'Invalid Codex MCP elicitation envelope: [{"code":"invalid_type"}]'),
      sentence('"cancelled"', SHOW, "options: Too big: expected array to have <=64 items"),
      sentence('"cancelled"', SHOW, "Extension UI title cannot be blank"),
      sentence(null, FIT, "name: This field is required"),
      sentence(null, FIT, "tool_use approval subjects are not produced by the Codex bridge"),
      // A question's id over two lines.
      sentence(null, FIT, "Missing answer for user question 'a\nb'"),
    ])("keeps the cause of %j as written, bb's sentence around it translated", (detail) => {
      start(unanswered("w", detail));
      const reading = readNotice(notices, detail, "warning-body");
      expect(reading, detail).not.toBeNull();
      const cause = reading!.names[reading!.names.length - 1]!;
      expect(detailOf("w")).toBe(hints.translate("notice-row", detail, reading!.names));
      expect(detailOf("w")).toContain(cause);
    });

    it("reads a cause nowhere but in its sentence: not as a row's title, a body of its own or an error's", () => {
      const causes = ["the request was malformed", "the AskUserQuestion input is invalid", 'bb cannot show the field "x"', "a confirm dialog needs yes or no"];
      start(
        causes
          .map(
            (cause, index) =>
              withDetail(row(`t${index}`, cause, `${WARNING}${index}`), `t${index}`, cause) +
              withDetail(row(`e${index}`, "Provider error", `${ERROR}${index}`), `e${index}`, cause),
          )
          .join(""),
      );
      causes.forEach((cause, index) => {
        expect(byId(`t${index}`).textContent).toBe(cause);
        expect(byId(`t${index}-title`).getAttribute("title")).toBe(cause);
        expect(detailOf(`t${index}`)).toBe(cause);
        expect(detailOf(`e${index}`)).toBe(cause);
        for (const row of ["warning", "error", "diagnostic", "warning-body", "operation-body", undefined] as const) {
          expect(readNotice(notices, cause, row), `${cause} in ${row}`).toBeNull();
        }
      });
    });

    it("explains a sentence with bb's cause as the timeline shows it (bb i18n translate)", () => {
      const detail = sentence(null, SHOW, 'bb cannot show the field "deploy target"');
      const found = explain(locale, detail).nameHints?.filter(({ place }) => place === "notice-row") ?? [];
      expect(found.map(({ translation }) => translation)).toEqual([body(null, SHOW, 'bb cannot show the field "deploy target"', causeWords('bb cannot show the field "deploy target"', ["deploy target"]))]);
      expect(explain(locale, "the request was malformed").nameHints?.filter(({ place }) => place === "notice-row") ?? []).toEqual([]);
      expect(dictionary["the request was malformed"]).toBeUndefined();
    });
  });

  describe("the Monaco editor's commands (#412)", () => {
    const templates = patternsFor(locale);

    it.each(MONACO_COMMANDS)("translates %j in Settings → Keyboard, its hints and the command palette", (command) => {
      const words = dictionary[command];
      expect(words, command).toBeDefined();
      expect(words!.startsWith("Monaco: "), words).toBe(true);
      expect(words).not.toBe(command);
      start(keyboardGroup(keyboardRow("k", command) + keyboardRow("r", command, true)) + paletteOption("p", command));
      expect(byId("k").textContent).toBe(words);
      expect(byId("p").textContent).toBe(words);
      for (const [id, hint] of [
        ["k-record", `Record shortcut for ${command}, current shortcut unassigned`],
        ["r-record", `Recording shortcut for ${command}. Press keys or Escape to cancel.`],
        ["k-clear", `Clear shortcut for ${command}`],
        ["k-reset", `Reset shortcut for ${command}`],
      ] as const) {
        const expected = translateValue(dictionary, hint, templates);
        expect(expected, hint).not.toBeNull();
        expect(expected!, hint).toContain(words!);
        expect(byId(id).getAttribute("aria-label"), hint).toBe(expected);
      }
    });

    it("keeps none of the commands in dict/source/not-ui.json", async () => {
      const notUi = (await import("../dict/source/not-ui.json")).default as readonly string[];
      expect(notUi.filter((text) => text.startsWith("Monaco: "))).toEqual([]);
    });
  });
});
