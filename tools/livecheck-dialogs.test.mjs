import { runInNewContext } from "node:vm";

import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import { TRAILING_PUNCTUATION } from "../src/translate.ts";
import {
  DIALOG_SCREENS,
  DIALOG_VIEWPORT,
  FIXTURE_THREADS,
  approvalThread,
  markByLabel,
  markEditorPrompt,
  markRequestCard,
  markSeen,
  markShown,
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
  return { document, run };
}

const marked = (document, name = "data-livecheck-target") =>
  [...document.querySelectorAll(`[${name}]`)].map((element) => element.id);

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
  it("marks every shown card of an agent that waits", () => {
    const { document, run } = page(`
      <section data-testid="approval-banner" id="a1">Freigabe nötig</section>
      <section data-testid="approval-banner" id="a2">Freigabe nötig</section>
      <div data-hidden><section data-testid="approval-banner" id="a3"></section></div>
      <section data-testid="user-question-banner" id="q">Frage</section>`);
    expect(run(markRequestCard, "approval-banner")).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["a1", "a2"]);
    expect(run(markRequestCard, "user-question-banner")).toBe(true);
    expect(marked(document, "data-livecheck-dialog")).toEqual(["q"]);
    expect(run(markRequestCard, "plan-review-banner")).toBe(false);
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
