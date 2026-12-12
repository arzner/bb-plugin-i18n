import { runInNewContext } from "node:vm";

import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import { APPROVAL_CARD_SELECTOR, CHILD_PROMPT_SELECTOR, PLAN_REVIEW_CARD_SELECTOR, TRAILING_PUNCTUATION } from "../src/translate.ts";
import {
  AGENT_TEXT_PLACES,
  DIALOG_SCREENS,
  DIALOG_VIEWPORT,
  FIXTURE_THREADS,
  agentTexts,
  approvalThread,
  coverOf,
  markAgentText,
  markByLabel,
  markEditorPrompt,
  markRequestCard,
  markSeen,
  markShown,
  mentionsCount,
  pendingInteractions,
  resolveCommand,
} from "./livecheck-dialogs.mjs";
import { DEFAULT_ROUTES, LAYOUTS, pageScript, slug, templatePairSources, templateSources } from "./livecheck-screens.mjs";

/**
 * A page in jsdom with the check's page script for German, where the
 * functions run as `page.evaluate` runs them: from their source, with only
 * the page's globals. jsdom has no layout: an element is rendered unless it
 * is inside [data-hidden].
 */
function page(html) {
  const { window } = new JSDOM(`<!doctype html><body>${html}</body>`);
  const { document } = window;
  for (const element of document.querySelectorAll("*")) {
    element.getClientRects = () => (element.closest("[data-hidden]") ? [] : [{ width: 10, height: 10 }]);
  }
  const patterns = [{ en: "Delete {n} thread|Delete {n} threads", text: "{n} Thread löschen|{n} Threads löschen" }];
  const entries = [
    ["Delete", "Löschen"],
    ["Archive", "Archivieren"],
    ["Cancel", "Abbrechen"],
  ];
  runInNewContext(
    pageScript({
      list: entries.map(([, text]) => text),
      punctuation: TRAILING_PUNCTUATION.source,
      sources: templateSources(patterns),
      entries,
      templatePairs: templatePairSources(patterns),
    }),
    { window, document, MutationObserver: window.MutationObserver },
  );
  const run = (fn, argument) => runInNewContext(`(${fn})`, { window, document, NodeFilter: window.NodeFilter })(argument);
  return { window, document, run };
}

const marked = (document, name = "data-livecheck-target") =>
  [...document.querySelectorAll(`[${name}]`)].map((element) => element.id);

/** The text nodes `markAgentText` left for the counts to skip: their elements' ids, or their text where the element has none. */
const agentMarked = (window) => [...(window.__livecheckAgentText ?? [])].map((node) => node.parentElement.id || node.data);

describe("DIALOG_SCREENS", () => {
  it("names every dialog once, apart from every screen", () => {
    expect(new Set(DIALOG_SCREENS).size).toBe(DIALOG_SCREENS.length);
    for (const name of DIALOG_SCREENS) expect(name).toMatch(/^dialog-[a-z-]+$/);
    const screens = new Set([...DEFAULT_ROUTES.map(slug), "drawer", "thread-menu"]);
    for (const name of DIALOG_SCREENS) expect(screens.has(name)).toBe(false);
  });

  it("covers the dialogs of the issue: threads, bulk, editor, approval, question", () => {
    expect(DIALOG_SCREENS).toEqual(
      expect.arrayContaining([
        "dialog-thread-delete",
        "dialog-thread-archive",
        "dialog-bulk-delete",
        "dialog-bulk-archive",
        "dialog-editor-reload",
        "dialog-editor-open",
        "dialog-approval",
        "dialog-question",
      ]),
    );
  });

  it("opens them in the desktop window of the screens", () => {
    expect(DIALOG_VIEWPORT).toEqual(LAYOUTS.find(({ kind }) => kind === "full").viewport);
  });
});

describe("FIXTURE_THREADS", () => {
  it("gives each of two parents one child, made after its parent", () => {
    const keys = FIXTURE_THREADS.map(({ key }) => key);
    const parents = FIXTURE_THREADS.filter(({ parent }) => !parent);
    expect(parents.map(({ key }) => key)).toEqual(["parent1", "parent2"]);
    for (const { key, parent } of FIXTURE_THREADS.filter(({ parent }) => parent)) {
      expect(keys.indexOf(parent)).toBeLessThan(keys.indexOf(key));
    }
    expect(FIXTURE_THREADS.filter(({ parent }) => parent === "parent1")).toHaveLength(1);
    expect(FIXTURE_THREADS.filter(({ parent }) => parent === "parent2")).toHaveLength(1);
  });
});

describe("approvalThread", () => {
  it("asks for one write outside the workspace, which accept-edits does not allow", () => {
    const thread = approvalThread("/tmp/bb-livecheck-x/outside/approval.txt");
    expect(thread).toMatchObject({ provider: "claude-code", title: "Approval", args: ["--permission-mode", "accept-edits"] });
    expect(thread.prompt).toContain("/tmp/bb-livecheck-x/outside/approval.txt");
    expect(thread.prompt).toMatch(/Write tool exactly once/);
  });
});

describe("markByLabel", () => {
  const menu = `
    <div role="menu" id="menu">
      <div role="menuitem" id="rename">Umbenennen</div>
      <div role="menuitem" id="delete"><svg></svg><span>Löschen</span><kbd>⌘⌫</kbd></div>
      <div role="menuitem" id="bulk">2 Threads löschen</div>
    </div>
    <button id="cancel">Abbrechen</button>`;

  it("finds a label by its translation, beside a shortcut hint", () => {
    const { document, run } = page(menu);
    expect(run(markByLabel, ['[role="menuitem"]', "Delete"])).toBe("Löschen");
    expect(marked(document)).toEqual(["delete"]);
  });

  it("finds a template label with its number", () => {
    const { document, run } = page(menu);
    expect(run(markByLabel, ['[role="menuitem"]', "Delete 2 threads"])).toBe("2 Threads löschen");
    expect(marked(document)).toEqual(["bulk"]);
    expect(run(markByLabel, ['[role="menuitem"]', "Delete 3 threads"])).toBeNull();
    expect(marked(document)).toEqual([]);
  });

  it("finds the English label, and a label in aria-label", () => {
    const { document, run } = page('<button id="a" aria-label="Reload from disk"><svg></svg></button><b id="b">Cancel</b>');
    expect(run(markByLabel, ["button", "Reload from disk"])).toBe("Reload from disk");
    expect(marked(document)).toEqual(["a"]);
    expect(run(markByLabel, ["b", "Cancel"])).toBe("Cancel");
    expect(marked(document)).toEqual(["b"]);
  });

  it("looks only inside `within` and only at shown elements", () => {
    const { document, run } = page(
      `<div data-livecheck-dialog><button id="inside">Abbrechen</button></div>
       <button id="outside">Abbrechen</button><div data-hidden><button id="hidden">Löschen</button></div>`,
    );
    expect(run(markByLabel, ["button", "Cancel", "[data-livecheck-dialog]"])).toBe("Abbrechen");
    expect(marked(document)).toEqual(["inside"]);
    expect(run(markByLabel, ["button", "Delete"])).toBeNull();
  });
});

describe("markShown and markSeen", () => {
  it("marks the dialog that opened, not the one that was there", () => {
    const { document, run } = page('<div role="dialog" id="old">Alt</div>');
    run(markSeen, '[role="dialog"]');
    expect(run(markShown, '[role="dialog"]')).toBe(false);
    document.body.insertAdjacentHTML("beforeend", '<div role="alertdialog" id="new">Thread löschen?</div>');
    document.getElementById("new").getClientRects = () => [{ width: 10, height: 10 }];
    expect(run(markShown, '[role="dialog"], [role="alertdialog"]')).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["new"]);
  });

  it("skips what bb put away", () => {
    const { run } = page(
      '<div role="dialog" data-state="closed">a</div><div role="dialog" inert>b</div><div data-hidden><div role="dialog">c</div></div>',
    );
    expect(run(markShown, '[role="dialog"]')).toBe(false);
  });
});

describe("markEditorPrompt", () => {
  // bb 0.51's Monaco plugin: header, prompt bar, then the editor.
  const editor = (prompt) => `
    <div id="panel">
      <div><button aria-label="Neu von der Festplatte laden"></button>
        <span role="status" aria-label="Ungespeicherte Änderungen" id="dot"></span></div>
      ${prompt}
      <div><div class="monaco-editor"><div class="view-lines">text</div></div></div>
    </div>
    <section role="status" id="toast"><button>OK</button><button>Rückgängig</button></section>`;

  it("marks the prompt bar with its buttons", () => {
    const { document, run } = page(
      editor('<div role="status" id="reload">Neu laden und Änderungen verwerfen?<button>Verwerfen</button><button>Abbrechen</button></div>'),
    );
    expect(run(markEditorPrompt, 2)).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["reload"]);
    expect(run(markEditorPrompt, 1)).toBe(false);
    expect(marked(document, "data-livecheck-dialog")).toEqual([]);
  });

  it("finds the conflict bar with its buttons deeper inside", () => {
    const { document, run } = page(
      editor(
        '<div role="status" id="conflict" tabindex="0"><div><div><span>Datei auf der Festplatte geändert.</span></div>' +
          "<div><button>Festplattenversion behalten</button><button>Meine Änderungen speichern</button></div></div></div>",
      ),
    );
    expect(run(markEditorPrompt, 2)).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["conflict"]);
  });

  it("ignores status regions away from the editor and the dirty dot", () => {
    const { run } = page(editor(""));
    expect(run(markEditorPrompt, 2)).toBe(false);
    expect(run(markEditorPrompt, 0)).toBe(false);
  });
});

describe("markRequestCard", () => {
  // bb 0.51's card: a header with the "Show details" toggle, then the body
  // with the decisions (approval) or the form (question).
  const card = (testId, id, { expanded = "true", body = "<button>Ablehnen</button><button>Erlauben</button>" } = {}) => `
    <section data-testid="${testId}" id="${id}" aria-label="Freigabe nötig">
      <div><span>Freigabe nötig</span><button aria-expanded="${expanded}" aria-label="Details"></button></div>
      ${expanded === "true" ? `<div>${body}</div>` : ""}
    </section>`;

  it("marks the open card of an agent that waits, with its decisions", () => {
    const { document, run } = page(`
      <div data-hidden>${card("approval-banner", "hidden")}</div>
      ${card("approval-banner", "a1")}
      ${card("user-question-banner", "q", { body: '<fieldset><button aria-pressed="false">Andere…</button></fieldset><button>Abbrechen</button><button>Antwort senden</button>' })}`);
    expect(run(markRequestCard, "approval-banner")).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["a1"]);
    expect(run(markRequestCard, "user-question-banner")).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["q"]);
    expect(run(markRequestCard, "plan-review-banner")).toBe(false);
    expect(marked(document, "data-livecheck-dialog")).toEqual([]);
  });

  it("unfolds a folded card and marks it once it is open", () => {
    const { document, run } = page(card("user-question-banner", "q", { expanded: "false" }));
    const toggle = document.querySelector("button[aria-expanded]");
    let clicks = 0;
    toggle.addEventListener("click", () => {
      clicks += 1;
      toggle.setAttribute("aria-expanded", "true");
      toggle.parentElement.insertAdjacentHTML("afterend", "<div><button>Abbrechen</button><button>Antwort senden</button></div>");
      for (const button of document.querySelectorAll("button")) button.getClientRects = () => [{ width: 10, height: 10 }];
    });
    expect(run(markRequestCard, "user-question-banner")).toBe(false);
    expect(clicks).toBe(1);
    expect(run(markRequestCard, "user-question-banner")).toBe(true);
    expect(clicks).toBe(1);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["q"]);
  });

  it("does not take a card without its decisions or form", () => {
    const { run } = page(`
      <section data-testid="user-question-banner"><div><span>Frage</span></div></section>
      ${card("approval-banner", "a", { body: "<p>Lädt…</p>" })}`);
    expect(run(markRequestCard, "user-question-banner")).toBe(false);
    expect(run(markRequestCard, "approval-banner")).toBe(false);
  });
});

describe("agentTexts and markAgentText", () => {
  const interaction = {
    id: "pint_q",
    status: "pending",
    payload: {
      kind: "user_question",
      questions: [
        {
          id: "q1",
          prompt: "Which  color do you prefer?",
          options: [
            { value: "o1", label: "Red", description: "You prefer red." },
            { value: "o2", label: "Blue" },
          ],
          allowFreeText: true,
        },
      ],
    },
  };

  const approval = (reason) => ({
    id: "pint_a",
    status: "pending",
    payload: { kind: "approval", subject: { kind: "file_change", itemId: "i1" }, reason, availableDecisions: ["deny"] },
  });

  it("collects what the agent wrote into its questions and the provider's reason for an approval", () => {
    expect(agentTexts([interaction])).toEqual(["Which color do you prefer?", "Red", "You prefer red.", "Blue"]);
    expect(agentTexts([approval("Path is outside  allowed working directories")])).toEqual([
      "Path is outside allowed working directories",
    ]);
    // Without a reason the title is bb's own ("Do you want to make these changes?"): counted.
    expect(agentTexts([approval(null)])).toEqual([]);
    expect(agentTexts([{ id: "pint_p", payload: { kind: "plugin", title: "Pick one" } }])).toEqual([]);
    expect(agentTexts([])).toEqual([]);
  });

  it("marks the provider's reason in the approval card's title, by its English when the plugin translated it", () => {
    const { window, document, run } = page(`
      <section data-livecheck-dialog data-testid="approval-banner">
        <span id="label">Freigabe erforderlich</span>
        <h3><button id="title" title="Path is outside allowed working directories">Pfad außerhalb</button></h3>
        <ul><li id="line">Path is outside allowed working directories</li></ul>
        <button id="deny">Ablehnen</button>
      </section>`);
    const title = document.getElementById("title").firstChild;
    window.__i18nOriginals.set(title, { original: "Path is outside allowed working directories", written: "Pfad außerhalb" });
    const texts = agentTexts([approval("Path is outside allowed working directories")]);
    expect(run(markAgentText, [texts, AGENT_TEXT_PLACES])).toBe(1);
    expect(agentMarked(window)).toEqual(["title"]);
    expect(marked(document, "data-livecheck-agent")).toEqual([]);
  });

  it("collects the command and the tool of an approval, which a child thread's prompt and the tool's line show (#179)", () => {
    const command = { id: "pint_c", payload: { kind: "approval", subject: { kind: "command", command: "npm  test" }, reason: null } };
    const tool = { id: "pint_t", payload: { kind: "approval", subject: { kind: "tool_use", tool: "execute", presentation: {} } } };
    const grant = { id: "pint_g", payload: { kind: "approval", subject: { kind: "permission_grant", toolName: "Bash" } } };
    expect(agentTexts([command, tool, grant])).toEqual(["npm test", "execute", "Bash"]);
  });

  it("looks for the agent's words where the plugin keeps them by their place (src/translate.ts)", () => {
    expect(AGENT_TEXT_PLACES.split(", ")).toEqual([
      "[data-timeline-row-id]",
      `${APPROVAL_CARD_SELECTOR} h3`,
      `${PLAN_REVIEW_CARD_SELECTOR} h3`,
      CHILD_PROMPT_SELECTOR,
      '[data-testid="tool-use-ask"] > p',
    ]);
  });

  it("marks the provider's reason in the plan card's title, a child thread's prompt and the tool after \"Tool: \" (#179)", () => {
    const { window, run } = page(`
      <section data-testid="plan-review-banner"><span id="plan-label">Plan-Prüfung</span>
        <h3><button id="plan-title" title="Settings">Settings</button></h3></section>
      <div class="px-3"><div class="flex"><p><a href="/threads/thr_child">Quartz</a>: <span id="child-prompt">Settings</span></p></div>
        <span class="sr-only"></span><div class="mt-1.5"><section data-testid="approval-banner" data-presentation="inline"><div></div></section></div></div>
      <div data-testid="tool-use-ask"><div><span class="font-mono">npm test</span></div><p id="tool-line">Tool: <!---->execute</p></div>
      <span id="page-settings">Settings</span>`);
    const approval = { id: "pint_p", payload: { kind: "approval", subject: { kind: "plan" }, reason: "Settings" } };
    const tool = { id: "pint_t", payload: { kind: "approval", subject: { kind: "tool_use", tool: "execute" } } };
    expect(run(markAgentText, [agentTexts([approval, tool]), AGENT_TEXT_PLACES])).toBe(3);
    // The tool alone: bb's "Tool: " beside it is counted.
    expect(agentMarked(window)).toEqual(["plan-title", "child-prompt", "tool-line"]);
    expect([...window.__livecheckAgentText].map((node) => node.data)).toEqual(["Settings", "Settings", "execute"]);
    // The tool is the provider's by its place, also when no text names it.
    expect(run(markAgentText, [[], AGENT_TEXT_PLACES])).toBe(1);
    expect([...window.__livecheckAgentText].map((node) => node.data)).toEqual(["execute"]);
  });

  it("leaves a timeline row's lead counted where it reads like the agent's tool", () => {
    const { window, run } = page(`
      <div data-timeline-row-id="r1"><span title="Read src/app.ts"><span id="lead">Read</span> <span id="path">src/app.ts</span></span></div>
      <div data-timeline-row-id="r2"><span title="Used Read"><span id="used">Used</span> <span id="used-tool">Read</span></span></div>
      <div data-testid="tool-use-ask"><div><span class="font-mono">Read src/app.ts</span></div><p id="tool-line">Tool: <!---->Read</p></div>`);
    const read = { id: "pint_r", payload: { kind: "approval", subject: { kind: "tool_use", tool: "Read" } } };
    expect(run(markAgentText, [agentTexts([read]), AGENT_TEXT_PLACES])).toBe(2);
    expect(agentMarked(window)).toEqual(["used-tool", "tool-line"]);
  });

  it("marks the agent's words in the timeline's rows only, not bb's labels that read the same", () => {
    const cancel = {
      ...interaction,
      payload: { ...interaction.payload, questions: [{ ...interaction.payload.questions[0], options: [{ value: "o1", label: "Cancel" }] }] },
    };
    const { window, run } = page(`
      <div data-timeline-row-id="r1"><span title="Waiting for answer Which color do you prefer?"><span id="waiting">Warte auf Antwort</span> <span id="prompt">Which color do you prefer?</span></span></div>
      <div data-timeline-row-id="r2"><span title="Answered Cancel"><span id="answered">Beantwortet</span> <span id="answer">Cancel</span></span></div>
      <section data-testid="user-question-banner"><fieldset><legend id="legend">Which color do you prefer?</legend>
        <div><button aria-pressed="false"><span><span id="option">Cancel</span></span></button></div></fieldset>
        <button id="card-cancel">Cancel</button></section>
      <button id="page-cancel">Cancel</button>`);
    expect(run(markAgentText, [agentTexts([cancel]), AGENT_TEXT_PLACES])).toBe(2);
    // The card's own words are the plugin's to keep, and skipped by selector.
    expect(agentMarked(window)).toEqual(["prompt", "answer"]);
    // A call replaces the nodes of an earlier one.
    expect(run(markAgentText, [[], AGENT_TEXT_PLACES])).toBe(0);
    expect(agentMarked(window)).toEqual([]);
  });
});

describe("coverOf", () => {
  it("is null while the dialog is on top, and names what covers it", () => {
    const { document, run } = page(
      '<section data-livecheck-dialog id="card"><button id="inside">Ablehnen</button></section><div role="dialog" data-testid="other-modal" id="modal"><p id="p">x</p></div>',
    );
    document.elementFromPoint = () => document.getElementById("inside");
    expect(run(coverOf)).toBeNull();
    document.elementFromPoint = () => document.getElementById("p");
    expect(run(coverOf)).toBe("<div other-modal>");
    document.getElementById("card").getBoundingClientRect = () => ({ left: 0, top: 5000, width: 100, height: 40 });
    expect(run(coverOf)).toBe("outside the window");
  });

  it("is null when no dialog is marked", () => {
    const { run } = page("<p>x</p>");
    expect(run(coverOf)).toBeNull();
  });
});

describe("mentionsCount", () => {
  const dialog = (description) => `
    <div role="alertdialog" data-livecheck-dialog aria-labelledby="t" aria-describedby="d">
      <h2 id="t">2 Threads löschen?</h2>
      <p id="d">${description}</p>
      <button>Abbrechen</button><button>2 Threads löschen</button>
    </div>`;

  it("finds the child threads the dialog names, in any language", () => {
    const { run } = page(dialog('Ihre <span class="font-semibold">2 Unter-Threads</span> werden ebenfalls gelöscht. Dies kann nicht rückgängig gemacht werden.'));
    expect(run(mentionsCount, 2)).toBe(true);
    expect(run(mentionsCount, 1)).toBe(false);
  });

  it("does not take the number of the title or a button", () => {
    const { run } = page(dialog("Dies kann nicht rückgängig gemacht werden."));
    expect(run(mentionsCount, 2)).toBe(false);
  });

  it("matches whole numbers only", () => {
    const { run } = page(dialog("Ihre 12 Unter-Threads werden ebenfalls gelöscht."));
    expect(run(mentionsCount, 1)).toBe(false);
    expect(run(mentionsCount, 2)).toBe(false);
    expect(run(mentionsCount, 12)).toBe(true);
  });
});

describe("waiting interactions", () => {
  // Shapes of `bb thread interactions list --json` in bb 0.51.
  const question = {
    id: "pint_q",
    threadId: "thr_q",
    status: "pending",
    payload: {
      kind: "user_question",
      questions: [
        {
          id: "toolu_1:question-1",
          prompt: "Which color do you prefer?",
          options: [
            { value: "toolu_1:question-1:option-1", label: "Red" },
            { value: "toolu_1:question-1:option-2", label: "Blue" },
          ],
          allowFreeText: true,
        },
      ],
    },
  };
  const approval = { id: "pint_a", threadId: "thr_a", status: "pending", payload: { kind: "approval" } };

  it("keeps only what still waits", () => {
    const done = { ...approval, id: "pint_done", status: "resolved" };
    expect(pendingInteractions([question, done, approval]).map(({ id }) => id)).toEqual(["pint_q", "pint_a"]);
    expect(pendingInteractions({ error: "x" })).toEqual([]);
    expect(pendingInteractions(null)).toEqual([]);
  });

  it("answers a question with its first option and denies an approval", () => {
    expect(resolveCommand(question, "thr_q")).toEqual([
      "thread", "interactions", "answer", "pint_q", "thr_q", "--choice", "toolu_1:question-1=toolu_1:question-1:option-1",
    ]);
    expect(resolveCommand(approval, "thr_a")).toEqual(["thread", "interactions", "deny", "pint_a", "thr_a"]);
  });

  it("answers a text-only question with text and leaves what it cannot answer", () => {
    const text = { ...question, payload: { kind: "user_question", questions: [{ id: "q1", options: [], allowFreeText: true }] } };
    expect(resolveCommand(text, "thr_q")).toEqual(["thread", "interactions", "answer", "pint_q", "thr_q", "--text", "q1=ok"]);
    const closed = { ...question, payload: { kind: "user_question", questions: [{ id: "q1", options: [], allowFreeText: false }] } };
    expect(resolveCommand(closed, "thr_q")).toBeNull();
    expect(resolveCommand({ id: "pint_p", status: "pending", payload: { kind: "plugin" } }, "thr_p")).toBeNull();
  });
});
