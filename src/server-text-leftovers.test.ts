// @vitest-environment jsdom
/**
 * Text bb 0.52.0's server and plugin servers write that stayed English, in
 * every language, on bb's markup:
 *
 * - #418: a thread's setup row (`<thread>:op:thread-provisioning:<seq>`,
 *   server `buildTimelineOperationDetail`): its body, a protected `pre`
 *   (thread-detail `QU`), read line by line: a line that is one of bb's
 *   steps (with bb's duration after it, after a folder's label, only
 *   where bb writes them so) by its exact entry or a `notice-row` entry of
 *   the setup body only, every other line (the setup's output) as written.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { readNotice, SETUP_BODY_LEADS } from "./name-hints.js";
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

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup: a system row of the timeline, unfolded (thread-detail
// `kL` with `QU`), as in one-piece-followups.test.ts
// ---------------------------------------------------------------------------

/** Row ids as bb 0.52 builds them (`op`): a thread's setup, a generic operation, a warning. */
const SETUP = "thr_1:op:thread-provisioning:3";
const OPERATION = "thr_1:op:operation:17";
const WARNING = "thr_1:op:warning:12";

/** A system row's header with one piece and its icon (`hW`: `Terminal` for a setup), its `title` the piece. */
function row(id: string, text: string, rowId: string, icon: string | null = "Terminal"): string {
  const piece = `<span id="${id}" class="min-w-0 truncate whitespace-pre text-muted-foreground">${escape(text)}</span>`;
  const glyph = icon === null ? "" : `<svg data-icon="${icon}" data-icon-root="" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>`;
  const title = `<span id="${id}-title" class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(text)}">${piece}</span>`;
  return (
    `<div data-timeline-row-id="${rowId}" class="relative"><div class="w-full rounded-md text-muted-foreground"><div class="group/timeline-row">` +
    `<button type="button" aria-expanded="true" class="inline-flex max-w-full items-center gap-1 overflow-hidden py-0.5 text-left text-sm group/toggle cursor-pointer px-2 flex w-full justify-start py-0 leading-5">` +
    `<span class="min-w-0 max-w-full"><span class="inline-flex min-w-0 max-w-full items-center gap-1.5">${glyph}${title}</span></span></button></div></div></div>`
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

/** A thread's setup row titled `title`, its body the lines `lines`. */
const setup = (id: string, title: string, lines: readonly string[], rowId = SETUP) => withDetail(row(id, title, rowId), id, lines.join("\n"));

// ---------------------------------------------------------------------------
// #418: bb 0.52.0's steps of a thread's setup
// ---------------------------------------------------------------------------

/** bb's steps exactly so (translator.ts `SETUP_STEPS`), where bb 0.52.0 writes them, on a line of their own. */
const EXACT_STEPS: readonly string[] = [
  // The server: its own steps, an environment before its provider's first step, its failure entry, a stop on request, a project's set-up on a new machine.
  "Preparing environment",
  "Creating environment",
  "Preparing Worktree\u2026",
  "Preparing Project checkout\u2026",
  "Preparing Personal folder\u2026",
  "Restoring Worktree\u2026",
  "Restoring Project checkout\u2026",
  "Restoring Personal folder\u2026",
  "Creating Modal Sandbox\u2026",
  "Creating Manual machine setup\u2026",
  "Environment setup failed",
  "Provisioning stopped by user request",
  "Setting up project on machine",
  // The host daemon: the project's setup script.
  "Running .bb-env-setup.sh",
  // bb's enrolled machine (server `report.step`).
  "Preparing machine enrollment",
  "Run the enrollment command shown below",
  "Machine connected",
  "Starting enrolled machine",
  "Bootstrapping machine",
  "Waiting for machine connection",
  // The Modal plugin.
  "Creating the sandbox\u2026",
  "Restoring the sandbox\u2026",
  "Snapshotting the filesystem\u2026",
  // The Worktree plugin's server and host.
  "Setup runs again in the warm worktree after its folders moved",
  "Removing the worktree an earlier attempt left behind",
  "Removed the worktree an earlier attempt left behind",
  "Creating worktree",
  "Created worktree",
];

/** bb's steps that it writes with their duration after them (translator.ts `SETUP_TIMED_STEPS`). */
const TIMED_STEPS: readonly string[] = [
  ".bb-env-setup.sh finished",
  ".bb-env-setup.sh failed",
  ".bb-env-setup.sh cancelled",
  "Environment setup failed",
  "Environment setup interrupted",
  // The server's line of how long the setup took (`provisioningTerminalDetailLine`).
  "Provisioned thread",
  "Provisioning thread failed",
  "Provisioning thread interrupted",
];

/** bb's steps around a value (name-hints.ts `SETUP_BODY_NOTICES`): a line bb writes and its values. */
const NOTICE_STEPS: readonly (readonly [english: string, values: readonly string[]])[] = [
  ["Using folder: /work/bb-plugin-i18n", ["/work/bb-plugin-i18n"]],
  ["Using branch: bb/fix-setup", ["bb/fix-setup"]],
  ["Using branch: bb/fix-setup (0a1b2c3)", ["bb/fix-setup", "0a1b2c3"]],
  ["Using a warm worktree at main (0a1b2c3)", ["main", "0a1b2c3"]],
  ["Using a warm worktree at the last fetched main (0a1b2c3); it may be out of date", ["main", "0a1b2c3"]],
  ["Moved the warm worktree from 0a1b2c3 to 4d5e6f7; setup runs again", ["0a1b2c3", "4d5e6f7"]],
  ["Moved the warm worktree of /work/api from 0a1b2c3 to 4d5e6f7; its setup runs again", ["/work/api", "0a1b2c3", "4d5e6f7"]],
  ["Skipped /work/old-api: it is no longer one of this project's folders", ["/work/old-api"]],
  ["Fetching main", ["main"]],
  ["Fetched main", ["main"]],
  ["Using the last fetched main (0a1b2c3); it may be out of date", ["main", "0a1b2c3"]],
  ["Using the last fetched main (0a1b2c3d9); it may be out of date", ["main", "0a1b2c3d9"]],
  ["Copied 3 file(s) from .worktreeinclude", ["3"]],
  ["Worktree at /home/me/.bb/worktrees/thr_1/api", ["/home/me/.bb/worktrees/thr_1/api"]],
  ["Created branch bb/fix-setup", ["bb/fix-setup"]],
  ["Building the Default Modal image (first launch)\u2026", ["Default"]],
  ["Preparing the Python 3.12 Modal image\u2026", ["Python 3.12"]],
  ["Using the Default Modal image\u2026", ["Default"]],
  ["Waiting to create branch feature/login", ["feature/login"]],
  ["Ready to create branch feature/login", ["feature/login"]],
  ["Creating branch feature/login", ["feature/login"]],
  ["Waiting to switch to branch release-1.2", ["release-1.2"]],
  ["Ready to switch to branch release-1.2", ["release-1.2"]],
  ["Switching to branch release-1.2", ["release-1.2"]],
  ["Switched to branch release-1.2", ["release-1.2"]],
  ["Already on branch main", ["main"]],
];

/**
 * Lines that are no step of bb's: the setup's output, a value no step
 * takes (a branch with a space, a commit not shortened as bb does), bb's
 * words with more after them, a label that is no folder's.
 */
const NO_STEPS: readonly string[] = [
  "added 214 packages, and audited 215 packages in 3s",
  "npm warn deprecated inflight@1.0.6",
  "Running npm install",
  "Running .bb-env-setup.sh again",
  "Using branch: my branch",
  "Using branch: main (0a1b2c3d)",
  "Using a warm worktree at main (zzz)",
  "Copied three file(s) from .worktreeinclude",
  "Fetching origin and upstream",
  "Created worktree at /tmp/x",
  "Provisioned thread (soon)",
  "Creating worktree (0a1b2c3)",
  "src/api: Running .bb-env-setup.sh",
  " api: Running .bb-env-setup.sh",
  "api: Running tests",
  // bb's steps where bb writes no time or no label for them, and words of the output bb's steps around a value would take.
  "Creating worktree (3s)",
  "Running .bb-env-setup.sh (3s)",
  "Using branch: main (3s)",
  "Provisioned thread",
  "Environment setup interrupted",
  "npm: Creating worktree",
  "npm: Creating worktree (3s)",
  "api: Fetching main",
  "api: Provisioned thread (3s)",
  "Creating database\u2026",
  "Creating virtual environment\u2026",
  "Preparing the build\u2026",
  // Read whole and after a label: no one way.
  "Using folder: Running .bb-env-setup.sh",
  "Updated environment directory to /work/x",
  "Please retry the thread to continue.",
  "Stop reason: refusal",
  "Warning",
];

describe("the setup body's entries (#418)", () => {
  it("starts each entry with bb's words, so a line is tried only after its lead", () => {
    expect(SETUP_BODY_LEADS.every((lead) => lead.length > 0)).toBe(true);
    for (const [english] of NOTICE_STEPS) expect(SETUP_BODY_LEADS.some((lead) => english.startsWith(lead)), english).toBe(true);
  });
});

describe.each(REGISTRY)("text bb's servers write that stayed English, in %s", (locale) => {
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

  /** A step of bb's that the language translates by its exact entry. */
  function exact(english: string): string {
    const output = translateValue(dictionary, english, null);
    expect(output, english).not.toBeNull();
    return output!;
  }

  /** The setup body's `notice-row` entry that reads `english`, its values `values` as written. */
  function notice(english: string, values: readonly string[]): string {
    const reading = readNotice(notices, english, "setup-body");
    expect(reading?.names, english).toEqual(values);
    const output = hints.translate("notice-row", english, values);
    expect(output, english).not.toBeNull();
    for (const value of values) expect(output, english).toContain(value);
    return output!;
  }

  describe("a thread's setup body (#418)", () => {
    it.each(EXACT_STEPS)("translates bb's step %j on its line", (step) => {
      start(setup("s", "Provisioning thread", [step]));
      expect(detailOf("s")).toBe(exact(step));
    });

    it.each(TIMED_STEPS)("translates bb's step %j with bb's duration after it, the duration as written", (step) => {
      const durations = ["12s", "1m 5s", "450ms", "0ms", "2h 3m", "1h 5s"];
      start(setup("s", "Provisioning thread", durations.map((duration) => `${step} (${duration})`)));
      expect(detailOf("s")).toBe(durations.map((duration) => `${exact(step)} (${duration})`).join("\n"));
    });

    it.each([
      ["Running .bb-env-setup.sh", ""],
      [".bb-env-setup.sh finished", " (12s)"],
      [".bb-env-setup.sh failed", " (3s)"],
      [".bb-env-setup.sh cancelled", " (450ms)"],
      ["Removing the worktree an earlier attempt left behind", ""],
      ["Removed the worktree an earlier attempt left behind", ""],
    ])("translates bb's step %j after a folder's label, the label as written", (step, duration) => {
      start(setup("s", "Provisioning thread", [`api: ${step}${duration}`, `web app: ${step}${duration}`]));
      expect(detailOf("s")).toBe([`api: ${exact(step)}${duration}`, `web app: ${exact(step)}${duration}`].join("\n"));
    });

    it("translates a folder's branch after its label by the body's own entry", () => {
      start(setup("s", "Provisioning thread", ["api: Created branch bb/fix-setup"]));
      expect(detailOf("s")).toBe(`api: ${notice("Created branch bb/fix-setup", ["bb/fix-setup"])}`);
    });

    it.each(NOTICE_STEPS)("translates bb's step %j by the body's own entry, its values as written", (english, values) => {
      start(setup("s", "Provisioning thread", [english]));
      expect(detailOf("s")).toBe(notice(english, values));
    });

    it("reads a whole setup line by line: bb's steps, a folder's label and durations, the output as written", () => {
      const lines = [
        "Using folder: /work/bb-plugin-i18n",
        "Using branch: bb/fix-setup (0a1b2c3)",
        "Using a warm worktree at main (0a1b2c3)",
        "Running .bb-env-setup.sh",
        "> bb-plugin-i18n@0.12.109 prepare",
        "added 214 packages, and audited 215 packages in 3s",
        ".bb-env-setup.sh finished (12s)",
        "api: Running .bb-env-setup.sh",
        "api: .bb-env-setup.sh failed (1m 5s)",
        "web app: Created branch bb/fix-setup",
        "Environment setup failed (1m 20s)",
        "Provisioning thread failed (1m 21s)",
      ];
      start(setup("s", "Provisioning thread failed", lines));
      expect(detailOf("s")!.split("\n")).toEqual([
        notice(lines[0]!, ["/work/bb-plugin-i18n"]),
        notice(lines[1]!, ["bb/fix-setup", "0a1b2c3"]),
        notice(lines[2]!, ["main", "0a1b2c3"]),
        exact("Running .bb-env-setup.sh"),
        lines[4],
        lines[5],
        `${exact(".bb-env-setup.sh finished")} (12s)`,
        `api: ${exact("Running .bb-env-setup.sh")}`,
        `api: ${exact(".bb-env-setup.sh failed")} (1m 5s)`,
        `web app: ${notice("Created branch bb/fix-setup", ["bb/fix-setup"])}`,
        `${exact("Environment setup failed")} (1m 20s)`,
        `${exact("Provisioning thread failed")} (1m 21s)`,
      ]);
    });

    it.each(NO_STEPS)("keeps %j, no step of bb's, as written", (line) => {
      start(setup("s", "Provisioned thread", [line]));
      expect(detailOf("s")).toBe(line);
    });

    it("keeps a body with no step of bb's as written, and the setup's steps in another row's body", () => {
      const steps = ["Running .bb-env-setup.sh", "Fetching main", "Provisioned thread (3s)"];
      start(
        setup("out", "Provisioned thread", ["npm ci", "added 3 packages"]) +
          withDetail(row("op", "Operation update", OPERATION, null), "op", steps.join("\n")) +
          withDetail(row("w", "Warning", WARNING, "AlertTriangle"), "w", "Fetching main") +
          withDetail(row("other", "Worked", "thr_1:turn:turn_1", null), "other", "Fetching main"),
      );
      expect(detailOf("out")).toBe("npm ci\nadded 3 packages");
      expect(detailOf("op")).toBe(steps.join("\n"));
      expect(detailOf("w")).toBe("Fetching main");
      expect(detailOf("other")).toBe("Fetching main");
    });

    it("reads a step of the body nowhere else: a row's title, a label, another body's entries", () => {
      start(row("t", "Fetching main", "thr_1:op:operation:18", null) + `<p id="p">Created branch main</p>` + setup("s", "Provisioning thread", ["Updated environment directory to /work/x"]));
      expect(byId("t").textContent).toBe("Fetching main");
      expect(byId("p").textContent).toBe("Created branch main");
      expect(detailOf("s")).toBe("Updated environment directory to /work/x");
    });

    it("follows the body as bb adds steps, and keeps one inside another protected area", async () => {
      start(`<div id="later"></div><div data-bb-i18n-skip="">${setup("skip", "Provisioning thread", ["Creating worktree"])}</div>`);
      expect(detailOf("skip")).toBe("Creating worktree");
      byId("later").innerHTML = setup("s", "Provisioning thread", ["Creating worktree"], `${SETUP.slice(0, -1)}4`);
      await settle();
      expect(detailOf("s")).toBe(exact("Creating worktree"));
      // bb writes the transcript anew as it grows (React, one text).
      byId("s-detail").firstChild!.textContent = "Created worktree\nRunning .bb-env-setup.sh\nnpm ci";
      await settle();
      expect(detailOf("s")).toBe(`${exact("Created worktree")}\n${exact("Running .bb-env-setup.sh")}\nnpm ci`);
      byId("s-detail").firstChild!.textContent = "npm ci\nadded 3 packages";
      await settle();
      expect(detailOf("s")).toBe("npm ci\nadded 3 packages");
    });
  });
});
