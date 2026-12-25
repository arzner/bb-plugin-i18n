#!/usr/bin/env node
/**
 * Smoke test of the live check itself (tools/livecheck.mjs), so that a broken
 * tool does not read as a broken translation.
 *
 * Builds and runs the image of `npm run livecheck:docker` (same isolation:
 * the bb you work in cannot be reached) and, inside it, runs the check five
 * times:
 *
 *   screen       one screen in one language on a throwaway bb: exit code 0,
 *                a complete report.json of the documented shape, report.md
 *                and the screenshot; the screen's window title translated
 *                (#110); bb's plugin build toolchain taken from the image,
 *                no download (#425);
 *   port-taken   something already answers on the port of the throwaway bb:
 *                the check does not crash but writes a report whose only
 *                problem ("Not checked") is the port in use, exit code 1;
 *   no-page      against a server (--base) with a page that shows no
 *                translated label, two translated pages covered by the
 *                first-run guide's stepper and by a dialog, and one whose
 *                connection drops: one "Not checked" entry per page and
 *                window size, and one for the phone's drawer, exit code 1;
 *                no covered page is scored. The translated page right after
 *                the dropped connection must be scored (#85);
 *   guard        against the stand-in server (--base), whose page redirects
 *                on its own origin and then to a stand-in port of the bb you
 *                work in, which the check's browser is kept off
 *                (LIVECHECK_BLOCK_PORTS, #346): the navigation fails at
 *                every window size, the log names the port it was kept
 *                off, and nothing reaches the stand-in, exit code 1;
 *   popovers     against the stand-in server (--base) with the popover
 *                pass's sample (#132): a page with menus (one in the
 *                sidebar, the same one in two rows of a list, more than the
 *                pass may open on a screen), a tooltip, a title, and
 *                triggers it must leave closed (one on the skip list, a link,
 *                a form's submit button, one of a form elsewhere, a reset
 *                button, a toggle, triggers inside a form's button and a
 *                menu item, a native select) and a button whose menu
 *                opens 400 ms after a hover and whose click acts; a page
 *                whose menu does not close, and
 *                one whose context menu on a link does not close. Exactly
 *                the expected menus opened, in order, at each width (the
 *                stand-in records them), each scored inside the menu, the
 *                limit kept, the tooltip, the title and the context menu
 *                scored at desktop width, the stubborn menus problems of
 *                the pass (not of the run), every page scored as a screen,
 *                and nothing of the pages acted: no request for /acted,
 *                which every control and item that acts would send.
 *
 * No scenario may leave a temp directory of the check behind
 * (tools/livecheck-cleanup.mjs). Before `screen` the smoke plants the
 * directories of LEFTOVERS next to it; its run must sweep the two that may
 * go and leave the four that may not. It also plants the agent sessions of
 * SESSIONS in a Claude Code, a Codex and a cache directory of its own
 * (CLAUDE_CONFIG_DIR, CODEX_HOME and XDG_CACHE_HOME of that run,
 * tools/livecheck-home.mjs), and an old bb-app cache: the run must leave
 * every planted file as it was. Then the planted run ends as the check ends
 * one (`endErrors`): with --keep nothing goes, at a normal end its own two
 * sessions do, and nothing else.
 *
 * Usage:
 *   node tools/livecheck-smoke.mjs [--locale de] [--bb-version <v>]
 *                                  [--out <dir>] [--rebuild]
 *
 *   --locale <l>       the language to check (default de)
 *   --bb-version <v>   bb-app version (default: dict/source/meta.json)
 *   --out <dir>        where each smoke run writes the reports and logs of
 *                      its five checks, in a new smoke-XXXXXX directory
 *                      (default livecheck-report-smoke)
 *   --rebuild          build the image from scratch
 *
 * Exit code 0: every scenario passed. 1: a scenario failed (its log is in
 * --out). 2: a wrong option, Docker not usable or the image did not build.
 *
 * Needs Docker for the current user, so run it outside a command sandbox. Not
 * part of `npm test`: it downloads the image's parts and bb-app.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  readdirSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { STALE_MS, WORK_PREFIX, madeBy, removeDir, writeMarker } from "./livecheck-cleanup.mjs";
import { SMOKE_SCRIPT, buildImage, plan, requireDocker, runContainer } from "./livecheck-docker.mjs";
import { claudeProject, removeRunSessions } from "./livecheck-home.mjs";
import { LAYOUTS, PHONE_WIDTH, slug } from "./livecheck-screens.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The screen of the `screen` scenario: small, and translated in every language. */
export const SCREEN = "/settings/appearance";
/** Port of the throwaway bb in the container (the check's default). */
export const PORT = 39886;
/** Port of the server that stands in for a bb in the `no-page` and `guard` scenarios. */
export const FAKE_PORT = 39890;
/**
 * The `guard` scenario's stand-in for a port of the bb you work in: the
 * check's browser is kept off it as off 38886 and 38887
 * (LIVECHECK_BLOCK_PORTS), and what listens there must get nothing.
 */
export const GUARDED_PORT = 39894;
/** The `guard` scenario's route, and where the stand-in server sends it: once on its own origin, then to GUARDED_PORT. */
export const GUARD_ROUTE = "/hop";
export const REDIRECTS = {
  [GUARD_ROUTE]: "/redirect",
  "/redirect": `http://127.0.0.1:${GUARDED_PORT}/`,
};
/** The window sizes the check opens every screen in (tools/livecheck.mjs). */
export const WIDTHS = LAYOUTS.map(({ viewport }) => viewport.width);
/** Phone-only screens after the routes: the drawer, its usage panel (#206) and a thread's long-press menu. */
export const PHONE_SCREENS = ["drawer", "drawer-usage", "thread-menu"];
/** Pages of the stand-in server: what each one does. */
export const NO_PAGE_ROUTES = {
  "/blank": "no translated label",
  "/guide": "translated, under the first-run guide",
  "/dialog": "translated, under a dialog",
  "/drop": "connection dropped",
  // Chrome commits its error page after page.goto of /drop has failed; the
  // next page must still be opened and scored (#85).
  "/after": "translated, scored",
};
/** The one page of the stand-in server that is scored. */
export const SCORED = "/after";
/** What the check reports for a covered page of the stand-in server. */
export const COVERED = {
  "/guide": "the first-run guide (Projects) covers the screen",
  "/dialog": "a dialog (Smoke notice) covers the screen",
};

/**
 * Directories the smoke plants in the temp directory before `screen`, as
 * earlier runs leave them, and whether that run's sweep removes them.
 * `age`: how long ago they last changed; `marker`: a MARKER whose run is
 * gone, its bb at ANSWERING_PORT (something answers) or SILENT_PORT
 * (nothing does); `busy`: a process has the directory in its arguments;
 * `foreign`: someone else's files under a name of the check (no marker, not
 * the shape of a run's directory). The others hold what a run's holds.
 */
export const LEFTOVERS = {
  stale: { age: 2 * STALE_MS, removed: true },
  gone: { age: 2 * STALE_MS, marker: "silent", removed: true },
  fresh: { age: STALE_MS / 24, removed: false },
  busy: { age: 2 * STALE_MS, busy: true, removed: false },
  answering: { age: 2 * STALE_MS, marker: "answering", removed: false },
  foreign: { age: 2 * STALE_MS, foreign: true, removed: false },
};

/**
 * Agent sessions the smoke plants for `screen` (#341), each a Claude Code
 * transcript and a Codex rollout in the demo repository of a run of the
 * check whose directory is gone. `own`: the run whose sessions bb named
 * (`plantSessions` gives that run as the check's end takes it); beside its
 * transcript `stranger`, a person's session in the same demo repository,
 * and beside its rollout `child`, a Codex rollout whose parent is its
 * session (a guardian's). `earlier`: an earlier run's, which no run
 * removes.
 */
export const SESSIONS = {
  own: { own: true, stranger: true, child: true },
  earlier: {},
};

/**
 * Whether a planted file of SESSIONS `name` is removed: `kind` "claude" or
 * "codex" (a session of the run), "stranger" or "child" (another's),
 * "project" or "memory" (a Claude Code project directory and its empty
 * memory/: they go once nothing else is left in it) or "cache" (an old
 * bb-app cache). `ended`: after a normal end of the `own` run; before it,
 * and with --keep, nothing is.
 */
export function sessionRemoved(name, kind, { ended = false } = {}) {
  const spec = SESSIONS[name];
  if (!ended || !spec?.own) return false;
  if (kind === "claude" || kind === "codex") return true;
  if (kind === "project" || kind === "memory") return !spec.stranger;
  return false;
}

/**
 * What is wrong with the planted SESSIONS: `planted` their files and
 * directories (`{ name, kind, path, content }`, `content` null for a
 * directory), `read` a file's text or a directory's "" (null when it is not
 * there; it throws when that cannot be told), `ended` as `sessionRemoved`
 * takes it. A file that stays must be as it was planted.
 */
export function sessionErrors(planted, read, { ended = false } = {}) {
  const errors = [];
  for (const { name, kind, path, content } of planted) {
    let now;
    try {
      now = read(path);
    } catch (error) {
      errors.push(`the planted ${kind} of "${name}" could not be read (${error?.code ?? error?.message ?? error}): ${path}`);
      continue;
    }
    const removed = now === null;
    const expected = sessionRemoved(name, kind, { ended });
    if (removed !== expected) errors.push(`the planted ${kind} of "${name}" was ${removed ? "removed" : "not removed"}: ${path}`);
    else if (!removed && content !== null && now !== content) errors.push(`the planted ${kind} of "${name}" changed: ${path}`);
  }
  return errors;
}

/**
 * The end of the planted `own` run, as the check's `finish()` ends one
 * (tools/livecheck-home.mjs `removeRunSessions`): with --keep, which must
 * leave every planted file as it was, then a normal end, which must remove
 * the run's two sessions and nothing else. The check itself names the
 * sessions of agent threads only, which the container has none of (no
 * logins). `sessions`: what `plantSessions` returned. Returns what is
 * wrong.
 */
export function endErrors(sessions, remove = removeRunSessions) {
  const errors = [];
  const end = (stay) => {
    const lines = [];
    remove(sessions.own, { env: sessions.env, stay, log: (line) => lines.push(line) });
    return lines;
  };
  const kept = end("--keep");
  if (kept.join("\n") !== "the agent sessions of this run stay: --keep") errors.push(`with --keep the run logged ${JSON.stringify(kept)}`);
  errors.push(...sessionErrors(sessions.planted, sessions.read).map((error) => `with --keep ${error}`));
  const ended = end(null);
  if (!ended.some((line) => line.startsWith("removed the agent sessions of this run: 1 of Claude Code and 1 of Codex"))) {
    errors.push(`at the end the run logged ${JSON.stringify(ended)}`);
  }
  errors.push(...sessionErrors(sessions.planted, sessions.read, { ended: true }).map((error) => `at the end ${error}`));
  return errors;
}

export const ANSWERING_PORT = 39892;
export const SILENT_PORT = 39893;
/** A pid no process has: above the kernel's limit (2^22). */
export const GONE_PID = 2 ** 30;

/**
 * What is wrong with the temp directory after a scenario: `left` lists its
 * directories of the check, `before` those that were there before the
 * scenario, `planted` the paths of LEFTOVERS by name (empty for a scenario
 * without them).
 */
export function cleanupErrors({ left, before = [], planted = {} }) {
  const errors = [];
  for (const [name, path] of Object.entries(planted)) {
    const removed = !left.includes(path);
    if (removed !== LEFTOVERS[name].removed) {
      errors.push(`the planted leftover "${name}" was ${removed ? "removed" : "not removed"}: ${path}`);
    }
  }
  const known = new Set([...before, ...Object.values(planted)]);
  const behind = left.filter((path) => !known.has(path));
  if (behind.length) errors.push(`the check left ${behind.join(", ")} behind`);
  return errors;
}

const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

/**
 * The HTML of a page of the stand-in server, null for the dropped
 * connection. `label` is a translation of the checked language, so that the
 * covered pages pass the wait for a translated label and reach the scoring.
 * The guide's stepper is the one of bb 0.51 (tools/livecheck-screens.mjs).
 */
export function fakePage(route, label) {
  const text = escapeHtml(label);
  const body = {
    "/blank": "<p>Nothing to translate here</p>",
    "/guide":
      '<header><nav aria-label="Setup steps"><button type="button" aria-label="Agent">1</button>' +
      `<button type="button" aria-current="step" aria-label="Projects">2</button></nav></header><h1>${text}</h1>`,
    "/dialog": `<main><p>${text}</p></main><div role="dialog" aria-label="Smoke notice"><p>${text}</p></div>`,
    [SCORED]: `<main><h1>${text}</h1></main>`,
  }[route];
  return body === undefined ? null : `<!doctype html><html><body>${body}</body></html>`;
}

/**
 * The `popovers` scenario's pages (#132): what the pass meets, the one
 * whose menu does not close, and the one whose context menu on a link does
 * not close. Every control and menu item that acts sends a request for
 * ACTED (a fetch, a link, a form), which must never come; every menu that
 * opens tells OPENED its name and the window's width.
 */
export const POPOVER_ROUTES = { page: "/popovers", stubborn: "/stubborn", context: "/stubborn-context" };
export const ACTED = "/acted";
export const OPENED = "/opened";
/** The menus the sample opens at each width, in the page's order (POPOVER_ROUTES.page, then the stubborn page). */
export const POPOVER_OPENS = ["side", "row1", "later", "alpha", "stubborn"];
/** What the sample leaves closed on the page, at each width. */
export const POPOVER_SKIPPED = { "skip list": 1, link: 1, submit: 2, reset: 1, toggle: 1, "inside a control": 2, "acts on a click": 1, limit: 2 };

/**
 * The HTML of a page of the `popovers` scenario, null for any other route.
 * `words`: the checked language's translations of More, Settings, Dark
 * (`{ more, settings, dark }`), so that the pages pass the wait for a
 * translated label and their menus hold one translated label and one left
 * English ("Nord").
 */
export function popoverPage(route, words) {
  const more = escapeHtml(words.more);
  const settings = escapeHtml(words.settings);
  const dark = escapeHtml(words.dark);
  const menuButton = (label, extra = "") => `<button type="button" aria-haspopup="menu" ${extra}>${label}</button>`;
  // A menu like Radix's: in a positioned wrapper, gone on Escape (unless stubborn).
  const script = `<script>
    const acted = (what) => fetch(${JSON.stringify(ACTED)} + "?" + what);
    const menu = (name, stubborn) => {
      fetch(${JSON.stringify(OPENED)} + "?name=" + name + "&width=" + innerWidth);
      const wrapper = document.createElement("div");
      wrapper.setAttribute("data-radix-popper-content-wrapper", "");
      wrapper.style.cssText = "position: fixed; left: 40px; top: 40px; background: white; border: 1px solid";
      wrapper.innerHTML = '<div role="menu" data-state="open"><div role="menuitem" data-acts>${dark}</div><div role="menuitem" data-acts>Nord</div></div>';
      for (const item of wrapper.querySelectorAll("[data-acts]")) item.addEventListener("click", () => acted("item"));
      if (!stubborn) {
        const close = (event) => {
          if (event.key !== "Escape") return;
          wrapper.remove();
          document.removeEventListener("keydown", close);
        };
        document.addEventListener("keydown", close);
      }
      document.body.appendChild(wrapper);
    };
    for (const button of document.querySelectorAll("[data-menu]")) {
      button.addEventListener("click", () => menu(button.dataset.menu, button.hasAttribute("data-stubborn")));
    }
    for (const button of document.querySelectorAll("[data-acts-on-click]")) {
      button.addEventListener("click", () => acted(button.dataset.actsOnClick));
    }
    // A menu that opens 400 ms after the pointer came, on a button whose click acts.
    for (const button of document.querySelectorAll("[data-hover-menu]")) {
      button.addEventListener("mouseenter", () => setTimeout(() => menu(button.dataset.hoverMenu, false), 400));
    }
    document.querySelector("select")?.addEventListener("change", () => acted("select"));
    // A row that is a link and opens a context menu that ignores Escape, as
    // React gives a component's handler to its element.
    const row = document.querySelector("[data-context]");
    if (row) {
      const open = (event) => {
        event.preventDefault();
        menu("context", true);
      };
      row.addEventListener("contextmenu", open);
      row.__reactProps$smoke = { onContextMenu: open };
    }
    const tip = document.querySelector("[data-tip]");
    if (tip) {
      tip.addEventListener("mouseenter", () => {
        tip.setAttribute("data-state", "delayed-open");
        const wrapper = document.createElement("div");
        wrapper.setAttribute("data-radix-popper-content-wrapper", "");
        wrapper.id = "tooltip";
        wrapper.style.cssText = "position: fixed; left: 300px; top: 300px";
        wrapper.innerHTML = '<div data-state="delayed-open" role="tooltip">${dark}</div>';
        document.body.appendChild(wrapper);
      });
      tip.addEventListener("mouseleave", () => {
        tip.setAttribute("data-state", "closed");
        document.getElementById("tooltip")?.remove();
      });
    }
  </script>`;
  const body = {
    [POPOVER_ROUTES.page]:
      `<div data-sidebar="sidebar">${menuButton("⋯", `aria-label="${more}" data-menu="side"`)}</div>` +
      `<main><h1>${settings}</h1>` +
      `<ul><li>${menuButton("⋯", `aria-label="${more}" data-menu="row1"`)}</li><li>${menuButton("⋯", `aria-label="${more}" data-menu="row2"`)}</li></ul>` +
      menuButton("Delete everything", 'data-acts-on-click="delete"') +
      `<a href="${ACTED}?link" aria-haspopup="menu">Elsewhere</a>` +
      `<form action="${ACTED}" method="get"><input type="hidden" name="submit" value="1"><button aria-haspopup="dialog">Options</button></form>` +
      `<form id="outside" action="${ACTED}" method="get"><input type="hidden" name="outside" value="1"></form>` +
      `<button form="outside" aria-haspopup="menu">Filter</button>` +
      `<form action="${ACTED}"><input name="q" value="x"><button type="reset" aria-haspopup="menu" data-acts-on-click="reset">Reset</button></form>` +
      menuButton("Pane", 'aria-pressed="false" data-acts-on-click="toggle"') +
      // Triggers inside controls: a click on them is one on the form's button, on the menu item.
      `<form action="${ACTED}" method="get"><input type="hidden" name="nested" value="1"><button data-acts-on-click="nested"><span aria-haspopup="menu">Nested</span></button></form>` +
      `<div role="menuitem" data-acts-on-click="item"><span aria-haspopup="menu">Inner</span></div>` +
      // A native select: a click picks an option.
      `<select aria-haspopup="listbox" size="3"><option selected>First</option><option>Second</option><option>Third</option></select>` +
      menuButton("Later", 'data-hover-menu="later" data-acts-on-click="later"') +
      [["Alpha", "alpha"], ["Beta", "beta"], ["Gamma", "gamma"]].map(([label, name]) => menuButton(label, `data-menu="${name}"`)).join("") +
      `<button type="button" data-state="closed" data-tip>${dark}</button>` +
      `<span title="Open the settings">i</span></main>`,
    [POPOVER_ROUTES.stubborn]: `<main><h1>${settings}</h1>${menuButton("Stubborn", 'data-menu="stubborn" data-stubborn')}</main>`,
    [POPOVER_ROUTES.context]: `<main><h1>${settings}</h1><a href="${ACTED}?row" data-context>Row</a></main>`,
  }[route];
  // A phone's window is as wide as bb's (it has the same viewport), so the page tells 390, not 980.
  const head = '<head><meta name="viewport" content="width=device-width, initial-scale=1"></head>';
  return body === undefined ? null : `<!doctype html><html>${head}<body>${body}${script}</body></html>`;
}

const isCount = (value) => Number.isInteger(value) && value >= 0;
const isText = (value) => typeof value === "string" && value.length > 0;

/** What is wrong with the shape of a report.json of tools/livecheck.mjs; empty when nothing. */
export function shapeErrors(report) {
  if (!report || typeof report !== "object" || Array.isArray(report)) return ["report.json is not an object"];
  const errors = [];
  const check = (ok, text) => ok || errors.push(text);
  check(isText(report.bbApp), "bbApp is not a version");
  check(typeof report.complete === "boolean", "complete is not a boolean");
  check(Array.isArray(report.problems) && report.problems.every(isText), "problems is not a list of texts");
  if (Array.isArray(report.problems)) {
    check(report.complete === (report.problems.length === 0), "complete does not match problems");
  }
  check(isCount(report.routes), "routes is not a count");
  check(isCount(report.threadsPlanned), "threadsPlanned is not a count");
  check(
    Array.isArray(report.threads) && report.threads.every((thread) => isText(thread?.id) && isText(thread?.provider)),
    "threads is not a list of threads",
  );
  // bb's plugin build toolchain of a throwaway bb (#425): seeded, or why not.
  if (report.toolchain !== undefined) {
    const { toolchain } = report;
    check(
      typeof toolchain?.seeded === "boolean" &&
        (toolchain.seeded ? isText(toolchain.name) : isText(toolchain.reason) && isText(toolchain.code)) &&
        (toolchain.downloaded === undefined || typeof toolchain.downloaded === "boolean"),
      "toolchain is not a seed with its name or the reason there is none",
    );
  }
  if (!report.locales || typeof report.locales !== "object" || Array.isArray(report.locales)) {
    errors.push("locales is not an object");
    return errors;
  }
  const layouts = Object.entries(report.locales).map(([code, data]) => [`locales.${code}`, data]);
  if (report.compact !== undefined) {
    const { compact } = report;
    if (!compact || !isCount(compact.width) || !compact.locales || typeof compact.locales !== "object") {
      errors.push("compact is not a phone layout with a width and locales");
    } else {
      for (const [code, data] of Object.entries(compact.locales)) layouts.push([`compact.${code}`, data]);
    }
  }
  for (const [name, data] of layouts) {
    const at = (text) => `${name}: ${text}`;
    check(typeof data?.coverage === "number" && data.coverage >= 0 && data.coverage <= 100, at("coverage is not a percentage"));
    check(isCount(data?.translatedNodes) && isCount(data?.englishNodes), at("node counts are not counts"));
    check(
      Array.isArray(data?.screens) &&
        data.screens.every((item) => isText(item?.screen) && isCount(item.translated) && isCount(item.english)),
      at("screens is not a list of screens"),
    );
    check(
      Array.isArray(data?.english) &&
        data.english.every((item) => isText(item?.text) && item.count > 0 && Array.isArray(item.screens)),
      at("english is not a list of strings with counts"),
    );
    // A label's widths, and its heights where its height cuts it, with
    // whether its width does too (#382).
    const tall = (item) =>
      (item.height === undefined && item.neededHeight === undefined && item.widthCut === undefined) ||
      (isCount(item.height) && isCount(item.neededHeight) && typeof item.widthCut === "boolean");
    const label = (item) => isText(item?.text) && isText(item.screen) && isCount(item.width) && isCount(item.needed) && tall(item);
    check(Array.isArray(data?.clipped) && data.clipped.every(label), at("clipped is not a list of labels"));
    // Labels whose words sit in child elements (#72), apart.
    check(Array.isArray(data?.clippedNested) && data.clippedNested.every(label), at("clippedNested is not a list of labels"));
    // The window titles (#110), apart.
    const titles = data?.titles;
    check(
      isCount(titles?.checked) &&
        isCount(titles.translated) &&
        titles.translated <= titles.checked &&
        Array.isArray(titles.english) &&
        titles.english.every((item) => isText(item?.text) && Array.isArray(item.screens) && typeof item.covered === "boolean"),
      at("titles is not a count of window titles with those left English"),
    );
    // An input's widths, or a textarea's lines (#336).
    const cut = (item) => (isCount(item.width) && isCount(item.needed)) || (isCount(item.rows) && isCount(item.lines));
    check(
      Array.isArray(data?.clippedPlaceholders) &&
        data.clippedPlaceholders.every((item) => isText(item?.text) && isText(item.english) && isText(item.screen) && cut(item)),
      at("clippedPlaceholders is not a list of placeholders"),
    );
  }
  return errors;
}

/**
 * Errors common to every scenario: how the check ended, whether it wrote its
 * report, and whether report.md lists every problem under "Not checked".
 * `usable` is false when the report is missing or not of the documented
 * shape: the scenario's own checks would only trip over it.
 */
function runErrors(run, code) {
  const errors = [];
  if (run.timedOut) errors.push("the check did not finish in time");
  else if (run.code !== code) errors.push(`exit code ${run.code}, expected ${code}`);
  if (!run.report) {
    errors.push(`no readable report.json${run.reportError ? ` (${run.reportError})` : ""}`);
    return { errors, usable: false };
  }
  const shape = shapeErrors(run.report);
  errors.push(...shape);
  if (!run.markdown) errors.push("no report.md");
  else if (!shape.length) {
    const notChecked = run.markdown.split("\n### Not checked\n")[1] ?? "";
    for (const item of run.report.problems) {
      if (!notChecked.includes(`\n- ${item}\n`)) errors.push(`report.md does not list under Not checked: ${item}`);
    }
  }
  return { errors, usable: shape.length === 0 };
}

/**
 * What the check logs when it installs bb's plugin build toolchain itself
 * (tools/livecheck-toolchain.mjs `prepare`): in the image it takes the
 * image's.
 */
export const TOOLCHAIN_INSTALL = "toolchain: npm install ";
/**
 * Why a bb gets no toolchain seed that is no fault of the check: the seed
 * does not apply to it (#425, tools/livecheck-toolchain.mjs UNCHECKED: its
 * toolchain code is not the one checked, or not where the seed knows it).
 */
export const UNCHECKED_TOOLCHAIN = "unchecked-bb";

/**
 * The `screen` scenario: one screen, one language, everything checked.
 * bb's plugin build toolchain came from the image and bb took it (#425):
 * no download at `plugin install`, by bb or by the check. Only a bb whose
 * toolchain code the seed was not checked against gets none.
 */
export function screenErrors(run, { locale, bbApp }) {
  const { errors, usable } = runErrors(run, 0);
  const { report, markdown = "" } = run;
  if (!usable) return errors;
  const check = (ok, text) => ok || errors.push(text);
  const { toolchain } = report;
  if (!toolchain) errors.push("report.json does not say whether bb's plugin build toolchain was seeded");
  else if (toolchain.seeded) {
    check(toolchain.downloaded === false, "bb downloaded its plugin build toolchain although one was seeded");
    check(!run.log?.includes(TOOLCHAIN_INSTALL), "the check installed bb's plugin build toolchain instead of taking the image's");
  } else {
    check(toolchain.code === UNCHECKED_TOOLCHAIN, `bb's plugin build toolchain was not seeded (${toolchain.code}): ${toolchain.reason}`);
  }
  check(report.complete === true, `not complete: ${JSON.stringify(report.problems)}`);
  check(report.bbApp === bbApp, `bbApp ${report.bbApp}, expected ${bbApp}`);
  check(report.routes === 1 && report.threadsPlanned === 0 && report.threads?.length === 0, "not one route without threads");
  check(JSON.stringify(Object.keys(report.locales ?? {})) === JSON.stringify([locale]), `languages are not just ${locale}`);
  const data = report.locales?.[locale];
  check(
    JSON.stringify(data?.screens?.map(({ screen }) => screen)) === JSON.stringify([slug(SCREEN)]),
    `screens are not just ${slug(SCREEN)}`,
  );
  check(data?.translatedNodes > 0, "no translated label counted");
  // Its window title ("Appearance · Settings"), translated (#110).
  check(data?.titles?.checked === 1 && data.titles.translated === 1, `the window title is not counted as translated: ${JSON.stringify(data?.titles)}`);
  const phone = report.compact?.locales?.[locale];
  check(
    JSON.stringify(phone?.screens?.map(({ screen }) => screen)) ===
      JSON.stringify([slug(SCREEN), ...PHONE_SCREENS].map((name) => `${name}@${PHONE_WIDTH}`)),
    `phone screens are not ${slug(SCREEN)}, ${PHONE_SCREENS.join(", ")}`,
  );
  const untranslated = (Array.isArray(phone?.screens) ? phone.screens : [])
    .filter(({ translated }) => !(translated > 0))
    .map(({ screen }) => screen);
  check(phone?.translatedNodes > 0 && !untranslated.length, `no translated label counted on the phone${untranslated.length ? `: ${untranslated.join(", ")}` : ""}`);
  check(
    phone?.titles?.checked === 1 && phone.titles.translated === 1,
    `the window title is not counted as translated on the phone: ${JSON.stringify(phone?.titles)}`,
  );
  check(markdown.includes(`\n| ${locale}@${PHONE_WIDTH} | `), `report.md has no row for ${locale}@${PHONE_WIDTH}`);
  check(markdown.startsWith(`## Live check on bb ${bbApp}\n`), "report.md does not start with its heading");
  check(markdown.includes(`\n| ${locale} | `), `report.md has no row for ${locale}`);
  check(!markdown.includes("### Not checked"), "report.md lists something as not checked");
  check(run.files?.includes(`${locale}/${slug(SCREEN)}.png`), "no screenshot of the screen");
  const phoneShots = [slug(SCREEN), ...PHONE_SCREENS].filter(
    (name) => !run.files?.includes(`${locale}/${name}@${PHONE_WIDTH}.png`),
  );
  check(!phoneShots.length, `no phone screenshot of ${phoneShots.join(", ")}`);
  // The one action the check takes (#453): "Copy link" of the thread's
  // menu at desktop width and on the phone, its toast (the step's, told
  // by its title, `findToast`) scored in the pass's section, translated
  // with no English left, and nothing of it a problem of the pass.
  const pass = report.popovers;
  for (const [layout, data, suffix] of [
    ["desktop", pass?.locales?.[locale], ""],
    ["phone", pass?.compact?.locales?.[locale], `@${PHONE_WIDTH}`],
  ]) {
    const toast = data?.screens?.find(({ screen }) => screen === `${TOAST_SCREEN}${suffix}`);
    check(data?.opened?.toast === 1 && toast?.translated > 0 && toast.english === 0, `${layout}: the toast after "Copy link" was not scored as translated (#453): ${JSON.stringify(toast ?? data?.opened ?? null)}`);
  }
  const toastProblems = (pass?.problems ?? []).filter((item) => item.includes(TOAST_SCREEN.split("~")[0]));
  check(!toastProblems.length, `the "Copy link" step has problems: ${JSON.stringify(toastProblems)}`);
  return errors;
}

/** The toast of the one action the check takes (#453), as the pass names it. */
export const TOAST_SCREEN = "thread-menu~toast-copy_link";

/** The `port-taken` scenario: a report with the port as its only problem. */
export function portTakenErrors(run, { port }) {
  const { errors, usable } = runErrors(run, 1);
  const { report, markdown = "" } = run;
  if (!usable) return errors;
  const check = (ok, text) => ok || errors.push(text);
  check(report.complete === false, "complete although the port was taken");
  check(
    report.problems?.length === 1 &&
      report.problems[0].startsWith("aborted: ") &&
      report.problems[0].includes(`port ${port} or ${port + 1} is in use`),
    `problems are not just the port in use: ${JSON.stringify(report.problems)}`,
  );
  check(Object.keys(report.locales ?? {}).length === 0, "a language was checked although no bb started");
  check(markdown.includes("### Not checked") && markdown.includes("is in use"), "report.md does not list the port");
  return errors;
}

/**
 * The `guard` scenario (#346): the redirect to GUARDED_PORT fails as a
 * navigation at every window size (and the phone's drawer finds no bb), the
 * check's log names the address it kept the browser off, and the stand-in
 * got no request (`hits`: what reached it).
 */
export function guardErrors(run, { locale, hits = [] }) {
  const { errors, usable } = runErrors(run, 1);
  const check = (ok, text) => ok || errors.push(text);
  check(!hits.length, `the browser reached the stand-in of the bb you work in: ${hits.join(", ")}`);
  check(
    run.log?.includes(`kept the browser off ${REDIRECTS["/redirect"]}`),
    `the log does not say the browser was kept off ${REDIRECTS["/redirect"]}`,
  );
  if (!usable) return errors;
  const problems = run.report.problems ?? [];
  const name = slug(GUARD_ROUTE);
  for (const width of WIDTHS) {
    const found = problems.filter((item) => item.startsWith(`${locale} ${name}@${width}: `));
    check(
      found.length === 1 && /page\.goto: net::ERR_NAME_NOT_RESOLVED/.test(found[0]),
      `${name}@${width} is not reported as kept off the stand-in: ${JSON.stringify(found)}`,
    );
  }
  check(
    problems.length === WIDTHS.length + 1 && problems.some((item) => item.startsWith(`${locale} drawer@${PHONE_WIDTH}: `)),
    `${problems.length} problems, expected one per window size and the phone's drawer: ${JSON.stringify(problems)}`,
  );
  check(!problems.some((item) => item.startsWith("aborted")), "the check aborted");
  return errors;
}

/**
 * The `no-page` scenario: one problem per page that fails and window size,
 * none for SCORED, which is scored right after the dropped connection (#85)
 * and opened once at every window size (`visits`: how often the stand-in
 * served it; the window size between desktop and phone keeps no screen of
 * its own); no abort.
 */
export function noPageErrors(run, { locale, visits }) {
  const { errors, usable } = runErrors(run, 1);
  const { report, markdown = "" } = run;
  const check = (ok, text) => ok || errors.push(text);
  check(
    visits === WIDTHS.length,
    `${SCORED} was opened ${visits} times, expected once per window size (${WIDTHS.length})`,
  );
  if (!usable) return errors;
  check(report.complete === false, "complete although most pages did not load");
  const problems = report.problems ?? [];
  const expected = [];
  for (const width of WIDTHS) {
    for (const route of Object.keys(NO_PAGE_ROUTES)) {
      if (route !== SCORED) expected.push(`${locale} ${slug(route)}@${width}: `);
    }
  }
  // Without a bb there is no drawer to open on the phone.
  expected.push(`${locale} drawer@${PHONE_WIDTH}: `);
  for (const prefix of expected) {
    const found = problems.filter((item) => item.startsWith(prefix));
    check(found.length === 1, `${found.length} problems for ${prefix.trim()}, expected 1`);
  }
  check(
    problems.length === expected.length,
    `${problems.length} problems, expected ${expected.length}: ${JSON.stringify(problems)}`,
  );
  for (const width of WIDTHS) {
    check(
      problems.includes(`${locale} blank@${width}: no translated label appeared`),
      `blank@${width} is not reported as showing no translated label`,
    );
    for (const [route, text] of Object.entries(COVERED)) {
      check(
        problems.includes(`${locale} ${slug(route)}@${width}: ${text}`),
        `${slug(route)}@${width} is not reported as covered`,
      );
    }
    // The dropped connection must fail the navigation itself, not the wait
    // for a translated label.
    check(
      problems.some((item) => item.startsWith(`${locale} drop@${width}: `) && /page\.goto: net::ERR_/.test(item)),
      `drop@${width} is not reported as a failed navigation`,
    );
  }
  check(!problems.some((item) => item.startsWith("aborted")), "the check aborted");
  const scored = slug(SCORED);
  for (const width of WIDTHS) {
    const found = problems.filter((item) => item.startsWith(`${locale} ${scored}@${width}: `));
    check(!found.length, `${scored}@${width}, right after the dropped connection, was not checked: ${JSON.stringify(found)}`);
  }
  // Only the page after the dropped connection, and with translated labels.
  const only = (data, screen) =>
    JSON.stringify(data?.screens?.map(({ screen: name }) => name)) === JSON.stringify([screen]) &&
    data.screens[0].translated > 0 &&
    data.translatedNodes === data.screens[0].translated;
  const data = report.locales?.[locale];
  check(only(data, scored), `the screens counted are not just ${scored}: ${JSON.stringify(data?.screens)}`);
  const phone = report.compact?.locales?.[locale];
  check(
    only(phone, `${scored}@${PHONE_WIDTH}`),
    `the phone screens counted are not just ${scored}@${PHONE_WIDTH}: ${JSON.stringify(phone?.screens)}`,
  );
  check(markdown.includes("### Not checked"), "report.md lists nothing as not checked");
  for (const name of ["blank", ...Object.keys(COVERED).map(slug), scored]) {
    check(run.files?.includes(`${locale}/${name}.png`), `no screenshot of ${name}`);
  }
  check(run.files?.includes(`${locale}/${scored}@${PHONE_WIDTH}.png`), `no phone screenshot of ${scored}`);
  return errors;
}

/**
 * The `popovers` scenario (#132): at desktop width and on the phone the
 * sample opened exactly POPOVER_OPENS, in that order (`opened`: what the
 * stand-in was told, `{ name, width }`), and at desktop width the context
 * menu too; it left POPOVER_SKIPPED closed on the page and scored each menu
 * once inside the menu, the tooltip and the title at desktop width only;
 * the stubborn menu (both widths) and the stubborn context menu (desktop)
 * are problems of the pass, nothing else is; the run's own problems are
 * only the stand-in's missing drawer, and every page was scored as a
 * screen; nothing acted (`acted`: the requests for ACTED).
 */
export function popoverErrors(run, { locale, acted = [], opened = [] }) {
  const { errors, usable } = runErrors(run, 1);
  const check = (ok, text) => ok || errors.push(text);
  check(!acted.length, `the pass acted on the page: ${acted.join(", ")}`);
  const desktop = WIDTHS[0];
  for (const [width, expected] of [
    [desktop, [...POPOVER_OPENS, "context"]],
    [PHONE_WIDTH, POPOVER_OPENS],
  ]) {
    const names = opened.filter((item) => item.width === width).map(({ name }) => name);
    check(JSON.stringify(names) === JSON.stringify(expected), `at ${width}px the pass opened ${JSON.stringify(names)}, expected ${JSON.stringify(expected)}`);
  }
  check(
    opened.every(({ width }) => width === desktop || width === PHONE_WIDTH),
    `the pass opened menus at another width: ${JSON.stringify(opened)}`,
  );
  if (!usable) return errors;
  const { report, markdown = "" } = run;
  const routes = Object.values(POPOVER_ROUTES).map(slug);
  check(
    JSON.stringify(report.locales?.[locale]?.screens?.map(({ screen }) => screen)) === JSON.stringify(routes),
    `the screens scored are not ${routes.join(", ")}: ${JSON.stringify(report.locales?.[locale]?.screens)}`,
  );
  check(
    JSON.stringify(report.compact?.locales?.[locale]?.screens?.map(({ screen }) => screen)) ===
      JSON.stringify(routes.map((name) => `${name}@${PHONE_WIDTH}`)),
    `the phone screens scored are not ${routes.join(", ")}: ${JSON.stringify(report.compact?.locales?.[locale]?.screens)}`,
  );
  check(
    JSON.stringify(report.problems) === JSON.stringify([`${locale} drawer@${PHONE_WIDTH}: no translated label appeared`]),
    `the run's problems are not just the stand-in's drawer: ${JSON.stringify(report.problems)}`,
  );
  const popovers = report.popovers;
  if (!popovers || popovers.mode !== "sample") {
    errors.push(`report.json has no popover section of the sample: ${JSON.stringify(popovers)?.slice(0, 200)}`);
    return errors;
  }
  const sorted = (object) => JSON.stringify(Object.fromEntries(Object.entries(object ?? {}).sort()));
  for (const [layout, data, suffix] of [
    ["desktop", popovers.locales?.[locale], ""],
    ["phone", popovers.compact?.locales?.[locale], `@${PHONE_WIDTH}`],
  ]) {
    if (!data) {
      errors.push(`no popover row of ${locale} on the ${layout}`);
      continue;
    }
    const page = slug(POPOVER_ROUTES.page);
    const screens = data.screens ?? [];
    const menus = screens.filter(({ screen }) => screen.startsWith(`${page}~menu-`));
    check(menus.length === 4 && menus.every(({ screen }) => screen.endsWith(suffix)), `${layout}: the page's menus scored are ${JSON.stringify(menus)}`);
    // Each menu inside itself only: its translated label and its English one, nothing of the page behind.
    const exact = (prefix, translated, english) => {
      const found = screens.filter(({ screen }) => screen.startsWith(prefix) && screen.endsWith(suffix));
      return found.length > 0 && found.every((item) => item.translated === translated && item.english === english);
    };
    check(exact(`${page}~menu-`, 1, 1), `${layout}: a menu of the page was not scored as its two items: ${JSON.stringify(menus)}`);
    check(exact(`${slug(POPOVER_ROUTES.stubborn)}~menu-`, 1, 1), `${layout}: the stubborn menu was not scored as its two items: ${JSON.stringify(screens)}`);
    check(data.opened?.menu === 5, `${layout}: ${data.opened?.menu} menus scored, expected the page's 4 and the stubborn one`);
    check(sorted(data.skipped) === sorted(POPOVER_SKIPPED), `${layout}: left closed ${JSON.stringify(data.skipped)}, expected ${JSON.stringify(POPOVER_SKIPPED)}`);
    check(data.english?.some(({ text }) => text === "Nord" || text.startsWith("(none of bb")), `${layout}: the menus' English is not counted`);
    check(data.translatedNodes > 0, `${layout}: no translated label counted in the popovers`);
    const tooltips = data.opened?.tooltip ?? 0;
    const titles = data.opened?.title ?? 0;
    const context = data.opened?.context ?? 0;
    if (layout === "desktop") {
      check(tooltips === 1 && titles === 1 && context === 1, `desktop: ${tooltips} tooltips, ${titles} titles, ${context} context menus scored, expected one each`);
      check(exact(`${page}~tooltip-`, 1, 0), `desktop: the tooltip was not scored as its one translated label: ${JSON.stringify(screens)}`);
      check(exact(`${page}~titles`, 0, 1), `desktop: the title was not scored as one English text: ${JSON.stringify(screens)}`);
      check(exact(`${slug(POPOVER_ROUTES.context)}~context-`, 1, 1), `desktop: the context menu was not scored as its two items: ${JSON.stringify(screens)}`);
    } else {
      check(!tooltips && !titles && !context, `phone: ${tooltips} tooltips, ${titles} titles, ${context} context menus scored; the phone has no hover or right click`);
    }
  }
  const problems = popovers.problems ?? [];
  const closedNot = (prefix, width) =>
    problems.filter((item) => item.startsWith(`${locale} ${prefix}`) && item.includes(`@${width}`) && item.includes("did not close")).length === 1;
  check(closedNot(`${slug(POPOVER_ROUTES.stubborn)}~menu-`, desktop), `the stubborn menu at ${desktop}px is not one problem of the pass: ${JSON.stringify(problems)}`);
  check(closedNot(`${slug(POPOVER_ROUTES.stubborn)}~menu-`, PHONE_WIDTH), `the stubborn menu at ${PHONE_WIDTH}px is not one problem of the pass: ${JSON.stringify(problems)}`);
  check(closedNot(`${slug(POPOVER_ROUTES.context)}~context-`, desktop), `the stubborn context menu is not one problem of the pass: ${JSON.stringify(problems)}`);
  check(problems.length === 3, `the pass has ${problems.length} problems, expected the stubborn menus' three: ${JSON.stringify(problems)}`);
  check(markdown.includes("## Popovers\n"), "report.md has no popover section");
  return errors;
}

// ---------------------------------------------------------------------------
// Inside the container
// ---------------------------------------------------------------------------

const log = (...parts) => console.log("[livecheck-smoke]", ...parts);

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
    .sort();
}

/**
 * Runs tools/livecheck.mjs with `args` (and `env` added to this process's)
 * and collects what it left in its own report directory, and its log.
 */
async function runCheck(out, name, args, timeoutMs, env = {}) {
  const dir = join(out, name);
  mkdirSync(dir);
  const logPath = join(out, `${name}.log`);
  const logFile = openSync(logPath, "w");
  const started = Date.now();
  const child = spawn(process.execPath, [join(root, "tools", "livecheck.mjs"), ...args, "--out", dir], {
    cwd: root,
    env: { ...process.env, ...env },
    stdio: ["ignore", logFile, logFile],
  });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    // The check stops its bb on SIGTERM; SIGKILL if it hangs anyway.
    child.kill("SIGTERM");
    setTimeout(() => child.kill("SIGKILL"), 60000).unref();
  }, timeoutMs);
  const code = await new Promise((done) => {
    child.on("exit", (status, signal) => done(status ?? signal));
    child.on("error", (error) => done(String(error)));
  });
  clearTimeout(timer);
  const run = { code, timedOut, seconds: Math.round((Date.now() - started) / 1000), logPath, files: listFiles(dir) };
  run.log = readFileSync(logPath, "utf8");
  try {
    run.report = JSON.parse(readFileSync(join(dir, "report.json"), "utf8"));
  } catch (error) {
    run.reportError = existsSync(join(dir, "report.json")) ? String(error.message).slice(0, 120) : "missing";
  }
  if (existsSync(join(dir, "report.md"))) run.markdown = readFileSync(join(dir, "report.md"), "utf8");
  return run;
}

function listen(server, port) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
}

const close = (server) => new Promise((resolve) => server.close(() => resolve()));

/** The check's temp directories in this container's temp directory. */
function workDirs() {
  const root = tmpdir();
  return readdirSync(root)
    .filter((name) => madeBy(WORK_PREFIX, name))
    .map((name) => join(root, name));
}

/**
 * Plants LEFTOVERS: each a directory with a log and a data directory (the
 * foreign one a file of its own), last changed `age` ago. Resolves with
 * their paths by name and a function that takes them away again with the
 * process and server that keep two of them.
 */
async function plantLeftovers() {
  const planted = {};
  const helpers = [];
  const remove = async () => {
    for (const helper of helpers) await helper();
    for (const dir of Object.values(planted)) removeDir(dir);
  };
  try {
    const answering = createServer((_, response) => response.end("a kept bb"));
    await listen(answering, ANSWERING_PORT);
    helpers.push(() => close(answering));
    for (const [name, { age, marker, busy, foreign }] of Object.entries(LEFTOVERS)) {
      const dir = mkdtempSync(join(tmpdir(), WORK_PREFIX));
      planted[name] = dir;
      if (foreign) {
        writeFileSync(join(dir, "notes.txt"), "not the live check's\n");
      } else {
        mkdirSync(join(dir, "data"));
        writeFileSync(join(dir, "bb.log"), `a leftover of the smoke (${name})\n`);
      }
      if (marker) {
        const port = marker === "answering" ? ANSWERING_PORT : SILENT_PORT;
        const base = `http://127.0.0.1:${port}`;
        if (!writeMarker(dir, { pid: GONE_PID, bbPid: GONE_PID, base, started: "2000-01-01T00:00:00.000Z" })) {
          throw new Error(`the marker of the planted leftover "${name}" (${dir}) cannot be written`);
        }
      }
      if (busy) {
        const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)", dir], { stdio: "ignore" });
        // A spawn that fails (EAGAIN) fails the planting, through the catch below.
        await new Promise((resolve, reject) => {
          child.once("spawn", resolve);
          child.once("error", reject);
        });
        helpers.push(() => child.kill("SIGKILL"));
      }
      // The entries first: writing them changes the directory's own time.
      const time = new Date(Date.now() - age);
      for (const entry of readdirSync(dir)) utimesSync(join(dir, entry), time, time);
      utimesSync(dir, time, time);
    }
  } catch (error) {
    await remove();
    throw error;
  }
  return { planted, remove };
}

/** Six letters or digits, as mkdtemp names a directory. */
const suffix = () => randomBytes(12).toString("base64").replace(/[^A-Za-z0-9]/g, "").slice(0, 6).padEnd(6, "0");
/** A session id as Claude Code and Codex make them. */
const uuid = () => randomBytes(16).toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
const jsonl = (entries) => entries.map((entry) => `${JSON.stringify(entry)}\n`).join("");

/**
 * Plants SESSIONS into a directory of its own (`env`: CLAUDE_CONFIG_DIR,
 * CODEX_HOME and XDG_CACHE_HOME for the run), as Claude Code and Codex
 * write them: a transcript whose entries record the session and the
 * working directory, a rollout whose session_meta and turn do. Also an old
 * bb-app cache, which stays: the smoke's copy of the checkout has no git,
 * so which versions its worktrees check is unknown. Returns what it planted
 * (`sessionErrors`), the environment, the `own` run as the check's end
 * takes it (`endErrors`), a reader and a function that takes it all away
 * again.
 */
export function plantSessions() {
  const home = mkdtempSync(join(tmpdir(), "smoke-sessions-"));
  const env = {
    CLAUDE_CONFIG_DIR: join(home, "claude"),
    CODEX_HOME: join(home, "codex"),
    XDG_CACHE_HOME: join(home, "cache"),
  };
  const planted = [];
  let own = null;
  const remove = () => rmSync(home, { recursive: true, force: true });
  // Only a file that is not there counts as removed: anything else that
  // keeps it from being read is an error of the smoke's own.
  const read = (path) => {
    try {
      return lstatSync(path).isDirectory() ? "" : readFileSync(path, "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      throw error;
    }
  };
  const set = (path, ms) => utimesSync(path, new Date(ms), new Date(ms));
  try {
    const now = Date.now();
    for (const [name, spec] of Object.entries(SESSIONS)) {
      const work = goneWork();
      const demo = join(work, "demo");
      const written = now - (spec.own ? 10 * 60000 : 2 * STALE_MS);
      const plant = (kind, path, content) => {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
        set(path, written);
        planted.push({ name, kind, path, content });
      };
      const prompt = (id, text) => ({ type: "user", cwd: demo, sessionId: id, entrypoint: "sdk-cli", message: { content: text } });
      const claude = uuid();
      const project = join(env.CLAUDE_CONFIG_DIR, "projects", claudeProject(demo));
      plant("claude", join(project, `${claude}.jsonl`), jsonl([
        prompt(claude, "Plan a CONTRIBUTING.md"),
        { type: "assistant", cwd: demo, sessionId: claude, entrypoint: "sdk-cli", message: { content: "Done." } },
      ]));
      if (spec.stranger) {
        const other = uuid();
        plant("stranger", join(project, `${other}.jsonl`), jsonl([prompt(other, "Mine.")]));
      }
      const date = new Date(written);
      const two = (n) => String(n).padStart(2, "0");
      const day = join(env.CODEX_HOME, "sessions", String(date.getUTCFullYear()), two(date.getUTCMonth() + 1), two(date.getUTCDate()));
      const stamp = date.toISOString().slice(0, 19).replaceAll(":", "-");
      const codex = uuid();
      const rollout = (kind, id, parent) =>
        plant(kind, join(day, `rollout-${stamp}-${id}.jsonl`), jsonl([
          { type: "session_meta", payload: { id, cwd: demo, originator: "bb", source: "vscode", ...(parent ? { parent_thread_id: parent, source: { subagent: { other: "guardian" } } } : {}) } },
          { type: "response_item", payload: { type: "message", role: "user", content: [{ type: "input_text", text: "Plan a CONTRIBUTING.md" }] } },
          { type: "turn_context", payload: { cwd: demo } },
        ]));
      rollout("codex", codex);
      if (spec.child) rollout("child", uuid(), codex);
      mkdirSync(join(project, "memory"));
      for (const dir of [join(project, "memory"), project]) set(dir, written);
      planted.push({ name, kind: "memory", path: join(project, "memory"), content: null }, { name, kind: "project", path: project, content: null });
      if (spec.own) {
        own = {
          work,
          demos: [demo],
          started: new Date(written - 600000).toISOString(),
          threads: [
            { provider: "claude", ids: new Set([claude]) },
            { provider: "codex", ids: new Set([codex]) },
          ],
        };
      }
    }
    // An old bb-app cache, as findBbApp installs one.
    const cache = join(env.XDG_CACHE_HOME, "bb-plugin-i18n", "bb-app-0.0.1");
    const pkg = `${JSON.stringify({ name: "bb-app", version: "0.0.1" })}\n`;
    const cached = [
      [join(cache, "node_modules", "bb-app", "package.json"), pkg],
      [join(cache, "package.json"), `${JSON.stringify({ dependencies: { "bb-app": "0.0.1" } })}\n`],
      [join(cache, "package-lock.json"), "{}\n"],
    ];
    for (const [path, content] of cached) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
      planted.push({ name: "bb-app-0.0.1", kind: "cache", path, content });
    }
    for (const path of [...cached.map(([path]) => path), join(cache, "node_modules", "bb-app"), join(cache, "node_modules"), cache]) {
      set(path, now - 30 * STALE_MS);
    }
    planted.push({ name: "bb-app-0.0.1", kind: "cache", path: cache, content: null });
  } catch (error) {
    remove();
    throw error;
  }
  return { planted, env, own, read, remove };
}

/** One of the check's names for a run's directory that is not there. */
function goneWork() {
  for (;;) {
    const dir = join(tmpdir(), `${WORK_PREFIX}${suffix()}`);
    if (!existsSync(dir)) return dir;
  }
}

async function inContainer(values) {
  const { locale } = values;
  // A new directory per run: nothing that is already in --out is touched.
  const out = mkdtempSync(join(values.out, "smoke-"));
  log(`reports and logs in ${relative(values.out, out)}/ of the output directory`);
  const bbApp = values["bb-version"];
  const common = ["--no-threads", "--bb-version", bbApp, "--locale", locale];
  const scenarios = [
    {
      name: "port-taken",
      async run() {
        // Something that answers HTTP on the port, as a bb left over would.
        const blocker = createServer((_, response) => response.end("taken"));
        await listen(blocker, PORT);
        try {
          const run = await runCheck(out, "port-taken", [...common, "--port", String(PORT), SCREEN], 120000);
          return { run, errors: portTakenErrors(run, { port: PORT }) };
        } finally {
          await close(blocker);
        }
      },
    },
    {
      name: "no-page",
      async run() {
        const { default: dictionary } = await import(
          pathToFileURL(join(root, "src", "dictionaries", `${locale}.ts`)).href
        );
        let visits = 0;
        const fake = createServer((request, response) => {
          if (request.url === SCORED) visits += 1;
          const html = fakePage(request.url, dictionary.Settings);
          if (html === null) {
            request.socket.destroy();
            return;
          }
          response.setHeader("content-type", "text/html; charset=utf-8");
          response.end(html);
        });
        await listen(fake, FAKE_PORT);
        try {
          const base = `http://127.0.0.1:${FAKE_PORT}`;
          const run = await runCheck(out, "no-page", [...common, "--base", base, ...Object.keys(NO_PAGE_ROUTES)], 240000);
          return { run, errors: noPageErrors(run, { locale, visits }) };
        } finally {
          fake.closeAllConnections();
          await close(fake);
        }
      },
    },
    {
      name: "guard",
      async run() {
        // What reaches the stand-in for the bb you work in: nothing may.
        const hits = [];
        const trap = createServer((request, response) => {
          hits.push(request.url);
          response.end("the bb you work in");
        });
        trap.on("upgrade", (request, socket) => {
          hits.push(`upgrade ${request.url}`);
          socket.destroy();
        });
        const fake = createServer((request, response) => {
          const location = REDIRECTS[request.url];
          if (location) response.writeHead(302, { location });
          response.end();
        });
        await listen(trap, GUARDED_PORT);
        try {
          await listen(fake, FAKE_PORT);
          try {
            const base = `http://127.0.0.1:${FAKE_PORT}`;
            const run = await runCheck(out, "guard", [...common, "--base", base, GUARD_ROUTE], 240000, {
              LIVECHECK_BLOCK_PORTS: String(GUARDED_PORT),
            });
            return { run, errors: guardErrors(run, { locale, hits }) };
          } finally {
            fake.closeAllConnections();
            await close(fake);
          }
        } finally {
          trap.closeAllConnections();
          await close(trap);
        }
      },
    },
    {
      name: "popovers",
      async run() {
        const { default: dictionary } = await import(
          pathToFileURL(join(root, "src", "dictionaries", `${locale}.ts`)).href
        );
        const words = { more: dictionary.More, settings: dictionary.Settings, dark: dictionary.Dark };
        // What would have acted: a click on a trigger that acts or an item, a link, a form.
        const acted = [];
        // What the pass opened, by name and window width.
        const opened = [];
        const fake = createServer((request, response) => {
          if (request.url.startsWith(ACTED)) acted.push(request.url);
          if (request.url.startsWith(`${OPENED}?`)) {
            const query = new URLSearchParams(request.url.slice(OPENED.length + 1));
            opened.push({ name: query.get("name"), width: Number(query.get("width")) });
          }
          const html = popoverPage(request.url, words);
          response.setHeader("content-type", "text/html; charset=utf-8");
          response.end(html ?? "");
        });
        await listen(fake, FAKE_PORT);
        try {
          const base = `http://127.0.0.1:${FAKE_PORT}`;
          const run = await runCheck(out, "popovers", [...common, "--base", base, "--popovers", "sample", ...Object.values(POPOVER_ROUTES)], 300000);
          return { run, errors: popoverErrors(run, { locale, acted, opened }) };
        } finally {
          fake.closeAllConnections();
          await close(fake);
        }
      },
    },
    {
      name: "screen",
      async run() {
        const { planted, remove } = await plantLeftovers();
        let sessions = null;
        try {
          sessions = plantSessions();
          const run = await runCheck(out, "screen", [...common, SCREEN], 600000, sessions.env);
          // `left` before the planted directories go again. The run touched
          // none of the planted sessions; then the planted run ends.
          const errors = [
            ...screenErrors(run, { locale, bbApp }),
            ...sessionErrors(sessions.planted, sessions.read),
            ...endErrors(sessions),
          ];
          return { run, errors, planted, left: workDirs() };
        } finally {
          sessions?.remove();
          await remove();
        }
      },
    },
  ];

  let failed = 0;
  for (const scenario of scenarios) {
    log(`${scenario.name}: running`);
    let result;
    const before = workDirs();
    try {
      result = await scenario.run();
      // What the check left in the temp directory, and what its sweep did
      // with the planted leftovers (they are gone again now).
      result.errors.push(...cleanupErrors({ left: result.left ?? workDirs(), before, planted: result.planted }));
    } catch (error) {
      result = { errors: [`the smoke itself failed: ${error?.stack ?? error}`] };
    }
    const { run, errors } = result;
    const took = run ? ` (${run.seconds}s)` : "";
    if (!errors.length) {
      log(`${scenario.name}: passed${took}`);
      continue;
    }
    failed += 1;
    log(`${scenario.name}: FAILED${took}`);
    for (const error of errors) log(`  - ${error}`);
    if (run?.logPath) {
      const tail = readFileSync(run.logPath, "utf8").trimEnd().split("\n").slice(-25);
      log(`  last lines of ${relative(out, run.logPath)}:`);
      for (const line of tail) console.log(`    ${line}`);
    }
  }
  log(failed ? `${failed} of ${scenarios.length} scenarios failed` : `all ${scenarios.length} scenarios passed`);
  process.exit(failed ? 1 : 0);
}

// ---------------------------------------------------------------------------
// On the host
// ---------------------------------------------------------------------------

async function onHost(values) {
  const meta = JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8"));
  let planned;
  try {
    if (!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(values.locale)) throw new Error(`invalid --locale: ${values.locale}`);
    planned = plan(
      [
        "--locale", values.locale,
        "--out", values.out,
        ...(values["bb-version"] ? ["--bb-version", values["bb-version"]] : []),
        ...(values.rebuild ? ["--rebuild"] : []),
      ],
      { meta },
    );
  } catch (error) {
    console.error(`[livecheck-smoke] ${error.message}`);
    process.exit(2);
  }
  requireDocker();
  const image = await buildImage(planned);
  if (!image) process.exit(2);
  const inside = { ...planned, args: [...planned.args, "--in-container"] };
  process.exit(await runContainer(inside, image, { script: SMOKE_SCRIPT }));
}

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      options: {
        locale: { type: "string", default: "de" },
        "bb-version": { type: "string" },
        out: { type: "string", default: "livecheck-report-smoke" },
        rebuild: { type: "boolean", default: false },
        // Set by the host run for the run inside the container.
        "in-container": { type: "boolean", default: false },
        "no-threads": { type: "boolean", default: false },
      },
    });
  } catch (error) {
    console.error(`[livecheck-smoke] ${error.message}`);
    process.exit(2);
  }
  const { values } = parsed;
  if (values["in-container"]) {
    // The scenarios start a bb on port 39886: never on the host, where that
    // port belongs to a bare-host `npm run livecheck`.
    if (process.env.LIVECHECK_SCRIPT !== SMOKE_SCRIPT) {
      console.error("[livecheck-smoke] --in-container is for the run inside the live check image");
      process.exit(2);
    }
    await inContainer(values);
  }
  else await onHost(values);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
