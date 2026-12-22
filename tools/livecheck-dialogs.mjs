/**
 * The dialogs and menus the local live check opens (agent-thread mode only):
 * a thread's delete and archive dialogs with the child-thread sentence, the
 * same for two threads at once, the Monaco editor's discard prompts, and the
 * cards of an agent that waits for an approval or an answer.
 *
 * tools/livecheck.mjs opens them after every screen of every language is
 * checked, on demo threads made for them, so the screens and their numbers
 * stay as they were. Each one is a screen of its own (`dialog-…`, screenshot
 * `<locale>/dialog-….png`) whose labels are counted inside the dialog only and
 * reported apart (`dialogs` in report.json). Every dialog is closed without
 * changing anything: Cancel, Escape, or the editor's "Keep disk version".
 *
 * The in-page functions below (`markByLabel`, `markShown`, `markSeen`,
 * `markEditorPrompt`, `markAgentText`, `coverOf`, `mentionsCount`,
 * `markRequestCard`) run in Chrome through `page.evaluate`; they use nothing
 * but their arguments and the page's globals, so the unit tests run the same
 * source in jsdom.
 */

import { LAYOUTS } from "./livecheck-screens.mjs";

/** Dialog screens of one language, in the order they are opened. */
export const DIALOG_SCREENS = Object.freeze([
  "dialog-thread-menu",
  "dialog-thread-delete",
  "dialog-thread-archive",
  "dialog-bulk-menu",
  "dialog-bulk-delete",
  "dialog-bulk-archive",
  "dialog-editor-reload",
  "dialog-editor-open",
  "dialog-editor-conflict",
  "dialog-editor-reloaded",
  "dialog-approval",
  "dialog-question",
]);

/** Desktop window of the dialogs: the one of the "full" layout of the screens. */
export const DIALOG_VIEWPORT = LAYOUTS.find(({ kind }) => kind === "full").viewport;

/**
 * Threads for the delete and archive dialogs: two parents with one child
 * each. They are placeholders that never run an agent; only their rows and
 * their child counts are used ("Its 1 child thread will be deleted too.",
 * and "Their 2 child threads …" when both parents are selected).
 */
export const FIXTURE_THREADS = Object.freeze([
  { key: "parent1", title: "Dialog parent 1" },
  { key: "child1", title: "Dialog child 1", parent: "parent1" },
  { key: "parent2", title: "Dialog parent 2" },
  { key: "child2", title: "Dialog child 2", parent: "parent2" },
]);

/** Files of the Monaco prompts, in a folder of the demo repository. */
export const EDITOR_FILES = Object.freeze({ folder: "dialogs", edited: "edit-me.txt", other: "other.txt" });

/**
 * The agent thread that waits for an approval: it writes one file outside
 * its workspace, which accept-edits does not allow on its own. `outside` is
 * the path of that file (in the check's temp directory). Its screen is not
 * one of the screens: only its approval card is checked, as a dialog.
 */
export function approvalThread(outside) {
  return {
    provider: "claude-code",
    title: "Approval",
    args: ["--permission-mode", "accept-edits"],
    prompt:
      `Use your Write tool exactly once to create the file ${outside} with the single line "ok". ` +
      "Do not use any other tool, do not run commands, and do not retry. Then reply with one sentence.",
  };
}

/**
 * The interactions of `bb thread interactions list --json` (an array of
 * `{ id, status, payload: { kind, … } }`) that still wait for the user.
 */
export function pendingInteractions(listed) {
  return (Array.isArray(listed) ? listed : []).filter((item) => item?.status === "pending" && item.id);
}

/**
 * The arguments of the bb command that lets a waiting interaction go on: a
 * question (`payload.kind` "user_question") gets the first option of each
 * question, or "ok" where it takes only text; an approval ("approval":
 * commands, file changes, permissions, plans) is denied. Null for anything
 * else (a plugin's form): it is left as it is.
 */
export function resolveCommand(interaction, threadId) {
  const { id, payload } = interaction;
  if (payload?.kind === "user_question") {
    const questions = payload.questions ?? [];
    const answers = questions.flatMap((question) => {
      const value = question.options?.[0]?.value;
      if (value !== undefined) return ["--choice", `${question.id}=${value}`];
      return question.allowFreeText ? ["--text", `${question.id}=ok`] : [];
    });
    return questions.length && answers.length === 2 * questions.length
      ? ["thread", "interactions", "answer", id, threadId, ...answers]
      : null;
  }
  if (payload?.kind === "approval") return ["thread", "interactions", "deny", id, threadId];
  return null;
}

/**
 * What the agent or its provider wrote into the cards it waits on
 * (`interactions` as from `pendingInteractions`): each question's prompt and
 * short label, each option's label, description and preview; the reason the
 * provider gives for an approval (the approval card's title, #170), and its
 * command or tool (a child thread's prompt in its parent, the tool after
 * "Tool: ", #179).
 * Whitespace squeezed. The agent writes them in whatever language it likes,
 * so they are no label of bb's: `markAgentText` keeps them out of the
 * counts where bb repeats them (`AGENT_TEXT_PLACES`), on the screens and
 * in the dialogs. In the question card itself the plugin keeps them as
 * written, and the counts skip them by selector (`USER_CONTENT_SELECTOR`).
 * The cards' own labels ("Question", "Other…", "Submit answer", bb's own
 * titles of an approval) are bb's and stay counted.
 */
export function agentTexts(interactions) {
  const texts = new Set();
  const add = (value) => {
    const text = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
    if (text) texts.add(text);
  };
  for (const { payload } of interactions) {
    if (payload?.kind === "approval") {
      add(payload.reason);
      add(payload.subject?.command);
      add(payload.subject?.tool);
      add(payload.subject?.toolName);
    }
    if (payload?.kind !== "user_question") continue;
    for (const question of payload.questions ?? []) {
      add(question.prompt);
      add(question.shortLabel);
      add(question.header);
      for (const option of question.options ?? []) {
        add(option.label);
        add(option.description);
        add(option.preview);
      }
    }
  }
  return [...texts];
}

// ---------------------------------------------------------------------------
// In the page
// ---------------------------------------------------------------------------

/**
 * In the page: marks the first shown element of `selector` (inside the
 * elements of `within`, or anywhere) whose label is `english` or what the
 * plugin writes for it, with `data-livecheck-target`, and returns that
 * label; null when there is none. The label is the element's text or its
 * `aria-label`. `window.__i18nTranslation` (see livecheck-screens.mjs) tells
 * a translation, templates with their numbers included ("Delete 2 threads").
 */
export function markByLabel([selector, english, within = null]) {
  for (const old of document.querySelectorAll("[data-livecheck-target]")) old.removeAttribute("data-livecheck-target");
  const squeeze = (text) => (text ?? "").replace(/\s+/g, " ").trim();
  const translates = typeof window.__i18nTranslation === "function" ? window.__i18nTranslation : () => false;
  const matches = (text) => Boolean(text) && (text === english || translates(english, text));
  // A menu item may hold a shortcut hint beside its label: each text node counts too.
  const labelsOf = (element) => {
    const texts = [squeeze(element.textContent), squeeze(element.getAttribute("aria-label"))];
    const walker = document.createTreeWalker(element, 4);
    let node;
    while ((node = walker.nextNode())) texts.push(squeeze(node.data));
    return texts;
  };
  const roots = within ? [...document.querySelectorAll(within)] : [document];
  for (const root of roots) {
    for (const element of root.querySelectorAll(selector)) {
      if (!element.getClientRects().length) continue;
      const label = labelsOf(element).find(matches);
      if (label === undefined) continue;
      element.setAttribute("data-livecheck-target", "");
      return label;
    }
  }
  return null;
}

/**
 * In the page: marks the first shown element of `selector` that was not
 * there before (`data-livecheck-seen`, see `markSeen`) with
 * `data-livecheck-dialog`, instead of what was marked so far; true when
 * there is one. Shown: rendered, not put away by bb (`data-state="closed"`,
 * `inert`, `aria-hidden`).
 */
export function markShown(selector) {
  for (const old of document.querySelectorAll("[data-livecheck-dialog]")) old.removeAttribute("data-livecheck-dialog");
  const element = [...document.querySelectorAll(selector)].find(
    (candidate) =>
      !candidate.hasAttribute("data-livecheck-seen") &&
      candidate.getClientRects().length > 0 &&
      !candidate.closest('[inert], [aria-hidden="true"], [data-state="closed"]'),
  );
  if (!element) return false;
  element.setAttribute("data-livecheck-dialog", "");
  return true;
}

/** In the page: marks every element of `selector` as already there (`markShown` skips it). */
export function markSeen(selector) {
  for (const element of document.querySelectorAll(selector)) element.setAttribute("data-livecheck-seen", "");
}

/**
 * In the page: marks the prompt of the Monaco editor (a `role="status"` bar
 * between the editor's header and the editor, with buttons of its own:
 * "Discard" and "Cancel", "Keep disk version" and "Save my edits", "Undo")
 * with `data-livecheck-dialog`; `buttons` is how many it must have. True
 * when there is one.
 */
export function markEditorPrompt(buttons) {
  for (const element of document.querySelectorAll("[data-livecheck-dialog]")) element.removeAttribute("data-livecheck-dialog");
  // The bar is a sibling of the element Monaco renders the editor into.
  const besideEditor = (element) =>
    [...(element.parentElement?.children ?? [])].some(
      (sibling) => sibling !== element && sibling.querySelector(":scope > .monaco-editor") !== null,
    );
  const prompt = [...document.querySelectorAll('[role="status"]')].find(
    (element) =>
      element.getClientRects().length > 0 &&
      element.querySelectorAll("button").length === buttons &&
      besideEditor(element),
  );
  if (!prompt) return false;
  prompt.setAttribute("data-livecheck-dialog", "");
  return true;
}

/**
 * Where bb shows what an agent or its provider wrote outside the places
 * the plugin keeps as written by selector (bb 0.52): the timeline's rows
 * ("Waiting for answer" and the question, "Answered" and the answer), the
 * approval card's and the plan card's title (the provider's reason), the
 * prompt beside a child thread's card in its parent (src/translate.ts
 * `CHILD_PROMPT_SELECTOR`) and the tool after "Tool: " in a tool call's
 * ask (#179). Only there are its words looked for, so a label of bb's
 * elsewhere that reads like one of them (the card's "Cancel" next to an
 * option "Cancel") is still counted.
 */
export const AGENT_TEXT_PLACES = [
  "[data-timeline-row-id]",
  'section[data-testid="approval-banner"] h3',
  'section[data-testid="plan-review-banner"] h3',
  // bb's card, or a plugin's request in bb's wrapper (#359): one entry, as in src/translate.ts.
  [
    'div:has(> div > section[data-presentation="inline"]) > div:first-child > p > a + span:last-child',
    'div:has(> div > div[data-testid="plugin-request-banner"] > section[data-presentation="inline"]) > div:first-child > p > a + span:last-child',
  ].join(","),
  '[data-testid="tool-use-ask"] > p',
].join(", ");

/**
 * In the page: the text nodes that hold what the agent wrote (`texts`, see
 * `agentTexts`) inside the elements of `places` (`AGENT_TEXT_PLACES`), and
 * the tool after bb's "Tool: " in a tool call's ask (`toolLines`; bb writes
 * the tool as a text of its own, whatever the provider names it). The
 * counts skip them (`window.__livecheckAgentText`); returns how many. A
 * call replaces the nodes of an earlier one. Only these nodes: bb's words
 * beside them ("Tool: ", a timeline row's lead) are counted, and a
 * timeline row's lead ("Read", "Answered") is bb's even where it reads
 * like an agent's word (a tool named "Read"). A text the plugin
 * translated is compared by its English (`window.__i18nOriginals`).
 */
export function markAgentText([texts, places, toolLines = '[data-testid="tool-use-ask"] > p']) {
  const wanted = new Set(texts);
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const originals = window.__i18nOriginals;
  const agent = new Set();
  for (const root of document.querySelectorAll(places)) {
    const walker = document.createTreeWalker(root, 4);
    let node;
    while ((node = walker.nextNode())) {
      if (agent.has(node) || !node.parentElement) continue;
      if (node.parentElement.closest("[data-timeline-row-id] span[title] > :first-child")) continue;
      const record = originals?.get(node);
      const text = squeeze(record && record.written === node.data ? record.original : node.data);
      if (text && wanted.has(text)) agent.add(node);
    }
  }
  for (const line of document.querySelectorAll(toolLines)) {
    const pieces = [...line.childNodes].filter((node) => node.nodeType === 3 && node.data.trim());
    if (pieces.length > 1) agent.add(pieces[pieces.length - 1]);
  }
  window.__livecheckAgentText = agent;
  return agent.size;
}

/**
 * In the page: what covers the middle of the marked dialog (a short
 * description of the element on top there), or null when the dialog itself
 * is on top. "outside the window" when its middle is not in the window.
 */
export function coverOf() {
  const root = document.querySelector("[data-livecheck-dialog]");
  if (!root) return null;
  const box = root.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) return "outside the window";
  const top = document.elementFromPoint(x, y);
  if (!top || root.contains(top)) return null;
  const covering = top.closest('[role], [data-testid], [aria-label]') ?? top;
  const name = covering.getAttribute("data-testid") ?? covering.getAttribute("role") ?? covering.getAttribute("aria-label");
  return `<${covering.tagName.toLowerCase()}${name ? ` ${name}` : ""}>`;
}

/**
 * In the page: whether the text of the marked dialog, its title and buttons
 * left out, names the number `count` ("Its 1 child thread will be deleted
 * too.", in any language: the plugin keeps the digits). The title ("Delete 2
 * threads?") and the buttons have numbers of their own.
 */
export function mentionsCount(count) {
  const root = document.querySelector("[data-livecheck-dialog]");
  if (!root) return false;
  const titles = (root.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .map((id) => id && document.getElementById(id))
    .filter(Boolean);
  const walker = document.createTreeWalker(root, 4);
  const parts = [];
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest('h1, h2, h3, h4, h5, h6, [role="heading"], button')) continue;
    if (titles.some((title) => title.contains(parent))) continue;
    parts.push(node.data);
  }
  return new RegExp(`(^|[^0-9])${count}([^0-9]|$)`).test(parts.join(" "));
}

// ---------------------------------------------------------------------------
// In Node: opening the dialogs
// ---------------------------------------------------------------------------

/** Radix dialogs: the thread delete and archive confirmations. */
const DIALOG = '[role="dialog"], [role="alertdialog"]';
/** Radix menus: a thread row's context menu. */
const MENU = '[role="menu"]';
const MENU_ITEM = '[role="menuitem"]';
const OPEN = "[data-livecheck-dialog]";
const TARGET = "[data-livecheck-target]";

const firstLine = (error) => String(error?.message ?? error).split("\n")[0].slice(0, 140);

/** Clicks the element of `selector` (inside `within`) labelled `english` or its translation. */
async function clickLabel(page, selector, english, within = null, options = {}) {
  const label = await page.evaluate(markByLabel, [selector, english, within]);
  if (label === null) throw new Error(`no "${english}" ${within ? "in the dialog" : "on the screen"}`);
  await page.locator(TARGET).first().click({ timeout: 5000, ...options });
  return label;
}

/** Waits for a new dialog or menu (`selector`) and marks it. */
async function waitShown(page, selector, what) {
  await page
    .waitForFunction(markShown, selector, { timeout: 8000, polling: 200 })
    .catch(() => {
      throw new Error(`${what} did not open`);
    });
}

/** Waits until the labels in the marked dialog stop changing: the plugin translates it as it renders. */
async function settleIn(page) {
  await page
    .waitForFunction(
      (selector) => {
        const root = document.querySelector(selector);
        if (!root) return false;
        const text = root.innerText;
        const same = window.__livecheckDialogText === text;
        window.__livecheckDialogText = text;
        return same && text.trim().length > 0;
      },
      OPEN,
      { timeout: 6000, polling: 400 },
    )
    .catch(() => {});
  await page.waitForTimeout(300);
}

/** Closes whatever dialog or menu is still open (Escape) and forgets the marks. */
async function closeAll(page) {
  for (let i = 0; i < 4; i += 1) {
    const open = await page
      .evaluate(
        (selector) =>
          [...document.querySelectorAll(selector)].some(
            (element) => element.getClientRects().length > 0 && !element.closest('[data-state="closed"]'),
          ),
        `${DIALOG}, ${MENU}`,
      )
      .catch(() => false);
    if (!open) break;
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(300);
  }
  await page
    .evaluate(() => {
      for (const name of ["data-livecheck-dialog", "data-livecheck-target", "data-livecheck-seen"]) {
        for (const element of document.querySelectorAll(`[${name}]`)) element.removeAttribute(name);
      }
      window.__livecheckAgentText = undefined;
    })
    .catch(() => {});
}

/** Waits until the marked dialog is gone. */
async function waitClosed(page, what) {
  await page.locator(OPEN).first().waitFor({ state: "hidden", timeout: 5000 }).catch(() => {
    throw new Error(`${what} did not close`);
  });
}

/**
 * Opens every dialog of one language on `page` (desktop, the language set)
 * and has `ctx.record(name)` check it while it is open; then closes it.
 *
 * ctx: `code`; `goto(route)` opens a route and waits for translated labels;
 * `record(name)` screenshots the screen and counts the labels of the marked
 * dialog (`[data-livecheck-dialog]`); `problem(text)`; `fixtures` from
 * tools/livecheck.mjs: `parents` (two thread ids, each with one child),
 * `editor` (`{ thread, edited, other, open(path), write(text) }`), and the
 * waiting agents `approval` and `question` (thread ids, or null) with
 * `approvalTexts` and `questionTexts`, what the provider and the agent
 * wrote into their cards (`agentTexts`).
 * A dialog that cannot be opened is a problem; the ones after it in the same
 * chain are then not checked either.
 */
export async function checkDialogs(page, ctx) {
  const { fixtures } = ctx;
  const chain = async (run) => {
    let at = null;
    try {
      await run((name) => (at = name));
    } catch (error) {
      ctx.problem(`${ctx.code} ${at ?? "dialogs"}: ${firstLine(error)}`);
    } finally {
      await closeAll(page);
    }
  };
  const openMenu = async (row) => {
    await page.evaluate(markSeen, MENU);
    await row.scrollIntoViewIfNeeded({ timeout: 5000 });
    await row.click({ button: "right", timeout: 5000 });
    await waitShown(page, MENU, "the thread menu");
    await settleIn(page);
  };
  // `children`: the child threads the dialog must name (one parent: 1, both: 2).
  const confirm = async (item, name, children) => {
    await page.evaluate(markSeen, DIALOG);
    await clickLabel(page, MENU_ITEM, item, OPEN);
    await waitShown(page, DIALOG, `the dialog of "${item}"`);
    await settleIn(page);
    if (!(await page.evaluate(mentionsCount, children))) {
      throw new Error(`the dialog of "${item}" does not name the ${children} child thread(s)`);
    }
    await ctx.record(name);
    await clickLabel(page, "button", "Cancel", OPEN);
    await waitClosed(page, `the dialog of "${item}"`);
  };
  const rowOf = (id) => page.locator(`[data-sidebar-thread-id="${id}"]`).first();
  const [first, second] = fixtures.parents;

  // One thread: its menu, then each dialog from the menu opened again.
  await chain(async (at) => {
    at("dialog-thread-menu");
    await ctx.goto(`/threads/${first}`);
    await openMenu(rowOf(first));
    await ctx.record("dialog-thread-menu");
    at("dialog-thread-delete");
    await confirm("Delete", "dialog-thread-delete", 1);
    at("dialog-thread-archive");
    await openMenu(rowOf(first));
    await confirm("Archive", "dialog-thread-archive", 1);
  });
  // Two threads: the open one and, with Shift and Ctrl, the other parent.
  await chain(async (at) => {
    const select = async () => {
      await ctx.goto(`/threads/${first}`);
      await rowOf(second).click({ modifiers: ["Shift", "Control"], timeout: 5000 });
      await page.waitForTimeout(300);
      await openMenu(rowOf(second));
    };
    at("dialog-bulk-menu");
    await select();
    await ctx.record("dialog-bulk-menu");
    at("dialog-bulk-delete");
    await confirm("Delete 2 threads", "dialog-bulk-delete", 2);
    at("dialog-bulk-archive");
    await select();
    await confirm("Archive 2 threads", "dialog-bulk-archive", 2);
  });
  await chain((at) => checkEditor(page, ctx, at));
  // The question's own words are the agent's, the approval's reason the
  // provider's: only bb's labels of the card count.
  for (const [name, thread, testId, texts] of [
    ["dialog-approval", fixtures.approval, "approval-banner", fixtures.approvalTexts ?? []],
    ["dialog-question", fixtures.question, "user-question-banner", fixtures.questionTexts ?? []],
  ]) {
    await chain(async (at) => {
      at(name);
      if (!thread) throw new Error("no agent thread waits for it");
      await ctx.goto(`/threads/${thread}`);
      await page.waitForFunction(markRequestCard, testId, { timeout: 10000, polling: 300 }).catch(() => {
        throw new Error(`the agent's card (${testId}) is not open on the thread's screen`);
      });
      await settleIn(page);
      await page.evaluate(markAgentText, [texts, AGENT_TEXT_PLACES]);
      await ctx.record(name);
    });
  }
}

/** The text of the editor's lines (Monaco renders them in `.view-lines`). */
const editorText = (page) =>
  page.evaluate(() => document.querySelector(".monaco-editor .view-lines")?.textContent ?? "");

/**
 * The Monaco editor's prompts on a file opened in a thread's panel: unsaved
 * edits and "Reload from disk", the same and another file opened from the
 * file list, and a save after the file changed on disk, answered with "Keep
 * disk version". The edits are never saved.
 */
async function checkEditor(page, ctx, at) {
  const { editor } = ctx.fixtures;
  const prompt = async (buttons, what) => {
    await page.waitForFunction(markEditorPrompt, buttons, { timeout: 8000, polling: 200 }).catch(() => {
      throw new Error(`the editor's prompt ${what} did not appear`);
    });
    await settleIn(page);
  };
  const lines = page.locator(".monaco-editor .view-lines").first();
  const type = async () => {
    await lines.click({ timeout: 5000 });
    await page.keyboard.press("End");
    await page.keyboard.type(" (edited)");
    await page.waitForFunction(() => document.querySelector(".monaco-editor .view-lines")?.textContent.includes("(edited)"), undefined, {
      timeout: 5000,
    });
  };

  at("dialog-editor-reload");
  await ctx.goto(`/threads/${editor.thread}`);
  await editor.open(editor.edited);
  await lines.waitFor({ state: "visible", timeout: 20000 }).catch(() => {
    throw new Error(`the editor did not open ${editor.edited}`);
  });
  await page.waitForFunction(() => (document.querySelector(".monaco-editor .view-lines")?.textContent ?? "").trim().length > 0, undefined, {
    timeout: 10000,
  });
  await type();
  await clickLabel(page, "button", "Reload from disk");
  await prompt(2, "to reload");
  await ctx.record("dialog-editor-reload");
  await clickLabel(page, "button", "Cancel", OPEN);
  await waitClosed(page, "the prompt to reload");

  at("dialog-editor-open");
  await clickLabel(page, "button", "Show in files");
  const other = page.getByText(editor.other, { exact: true }).last();
  await other.waitFor({ state: "visible", timeout: 10000 }).catch(() => {
    throw new Error(`${editor.other} is not in the editor's file list`);
  });
  await other.click({ timeout: 5000 });
  await prompt(2, "to open another file");
  await ctx.record("dialog-editor-open");
  await clickLabel(page, "button", "Cancel", OPEN);
  await waitClosed(page, "the prompt to open another file");
  await clickLabel(page, "button", "Hide files");

  at("dialog-editor-conflict");
  if (!(await editorText(page)).includes("(edited)")) throw new Error("the edits are gone before the save");
  await editor.write(`Changed on disk while edited in bb (${ctx.code}).\n`);
  await lines.click({ timeout: 5000 });
  await page.keyboard.press("Control+S");
  await prompt(2, "after a save over a file changed on disk");
  await ctx.record("dialog-editor-conflict");

  at("dialog-editor-reloaded");
  await clickLabel(page, "button", "Keep disk version", OPEN);
  await prompt(1, "after keeping the disk version");
  await ctx.record("dialog-editor-reloaded");
}

/**
 * In the page: marks the card of an agent that waits (`section` with
 * `data-testid` = `testId`: "approval-banner", "user-question-banner") with
 * `data-livecheck-dialog`; true when it is shown and open: its body with the
 * decisions or the form (two buttons or more besides the card's own "Show
 * details" toggle, the first `aria-expanded` button, in its header). A
 * folded card is unfolded (its toggle clicked) and found on a later call.
 */
export function markRequestCard(testId) {
  for (const element of document.querySelectorAll("[data-livecheck-dialog]")) element.removeAttribute("data-livecheck-dialog");
  const shown = (element) => element.getClientRects().length > 0;
  const cards = [...document.querySelectorAll(`section[data-testid="${testId}"]`)].filter(shown);
  for (const card of cards) {
    const toggle = card.querySelector("button[aria-expanded]");
    if (toggle?.getAttribute("aria-expanded") === "false") {
      toggle.click();
      continue;
    }
    const buttons = [...card.querySelectorAll("button")].filter((button) => button !== toggle && shown(button));
    if (buttons.length < 2) continue;
    card.setAttribute("data-livecheck-dialog", "");
    return true;
  }
  return false;
}
