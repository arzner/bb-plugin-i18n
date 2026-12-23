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
 * - #419: the MCP gateway's cards in a thread (an agent's request to add,
 *   change, import or remove a connection): the rows' labels, values and
 *   details and the audience picker's detail (the plugin's server `Ot`,
 *   `homeLabel`, `audienceFor`, read by tools/extract-strings.mjs as
 *   `cardRow.*`) by exact entries and templates; a connection's address and
 *   the free names in a few common words (#375) as written. #427: the
 *   remove card's "Also deleted" value that the server joins (`remove`),
 *   the line of who asks (`askedBy`) and the add card's warnings about the
 *   address (`credentialWarnings`), by entries by hand; the header names
 *   and the masked part of the address as written.
 * - #421: bb connect's share without a URL (connect `chunk-YYQHMQ4J.js`
 *   `zn`: "Unavailable —", " ", the reason, its `title` the reason): the
 *   connect server's own reasons in the language's words, in the row and
 *   its `title`, the machine's name and id, the port and the command as
 *   written; a wrapped error as written.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { DICTIONARIES, ROWS } from "./dictionaries/index.js";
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
  ["Fetching origin/main", ["origin/main"]],
  ["Fetched origin/release-1.2", ["origin/release-1.2"]],
  ["Using the last fetched origin/main (0a1b2c3); it may be out of date", ["origin/main", "0a1b2c3"]],
  ["Using the last fetched upstream/main (0a1b2c3d9); it may be out of date", ["upstream/main", "0a1b2c3d9"]],
  ["Copied 3 file(s) from .worktreeinclude", ["3"]],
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
  "npm: Creating worktree (3s)",
  "api: Fetching main",
  // The Worktree plugin's host fetches a remote's branch only ("origin/main"), and says where a worktree is after a folder's label only.
  "Fetching dependencies...",
  "Fetched packages",
  "Fetching main",
  "Using the last fetched main (0a1b2c3); it may be out of date",
  "Worktree at /home/me/.bb/worktrees/thr_1/api",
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

// ---------------------------------------------------------------------------
// #419: bb 0.52.0's markup of the MCP gateway's cards (mcp-gateway app `oi`, `ei`)
// ---------------------------------------------------------------------------

/** The snapshot's strings (tools/extract-strings.mjs). */
const SNAPSHOT: readonly { en: string; as: string[] }[] = readFileSync(join(process.cwd(), "dict", "source", "bb-app.jsonl"), "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));

/** A row of a card (`Ot`): its label, its value (a connection's address `mono`) and the detail under it. */
interface CardRow {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly mono?: boolean;
  readonly detail?: string;
}

/** An audience picker's half (`ei`): its label, its options' labels, the chosen option's detail. */
interface Picker {
  readonly id: string;
  readonly label: string;
  readonly options: readonly string[];
  readonly detail: string;
}

/**
 * What else a card shows (#427): its id (for the ids of the line of who
 * asks, `<id>-asked`, and of the warnings, `<id>-warning-<n>`), who asks
 * (the server's `askedBy`, the agent's by default) and the address's
 * warnings (`credentialWarnings`).
 */
interface CardExtras {
  readonly id?: string;
  readonly asker?: string;
  readonly warnings?: readonly string[];
}

/** A card of the MCP gateway in a thread (`oi`): title, rows, the audience picker, the warnings, who asks and the agent's reason. */
function mcpCard(
  title: string,
  rows: readonly CardRow[],
  pickers: readonly Picker[] = [],
  reason: string | null = null,
  { id, asker = "The agent in this thread asks.", warnings = [] }: CardExtras = {},
): string {
  const rowMarkup = rows
    .map(
      (row) =>
        `<div class="contents"><dt id="${row.id}-label" class="text-muted-foreground">${escape(row.label)}</dt><dd class="min-w-0">` +
        `<span id="${row.id}-value" class="${row.mono === true ? "break-all font-mono text-xs text-foreground" : "text-foreground"}">${escape(row.value)}</span>` +
        (row.detail === undefined ? "" : `<span id="${row.id}-detail" class="block text-xs text-muted-foreground">${escape(row.detail)}</span>`) +
        `</dd></div>`,
    )
    .join("");
  const optionValue = (option: string) =>
    option.startsWith("This project")
      ? "project"
      : ({ "All projects": "all", "Every thread": "every", "This thread only": "thread", "Nobody until switched on": "none" } as Record<string, string>)[option] ?? option;
  const pickerMarkup = pickers
    .map(
      (picker) =>
        `<div class="contents"><dt id="${picker.id}-label" class="text-muted-foreground">${escape(picker.label)}</dt><dd class="min-w-0">` +
        `<div role="radiogroup" aria-labelledby="${picker.id}-label" class="flex flex-wrap gap-x-4 gap-y-1.5">` +
        picker.options
          .map(
            (option, index) =>
              // Each option's id is bb's (`ei`: the card's id, the picker's, its value: "all", "project"; "every", "thread", "none").
              `<div class="flex items-center gap-2"><button type="button" role="radio" aria-checked="${index === 0}" id="mcp-approval-1-${picker.id}-${optionValue(option)}"></button>` +
              `<label id="${picker.id}-option-${index}" for="mcp-approval-1-${picker.id}-${optionValue(option)}" class="text-sm font-normal text-foreground">${escape(option)}</label></div>`,
          )
          .join("") +
        `</div><span id="${picker.id}-detail" class="mt-1 block text-xs text-muted-foreground">${escape(picker.detail)}</span></dd></div>`,
    )
    .join("");
  // The warnings' list (`credentialWarnings`): bb's icon and a span each.
  const warningMarkup =
    warnings.length === 0
      ? ""
      : `<ul class="space-y-1.5" aria-label="Warnings">` +
        warnings
          .map(
            (warning, index) =>
              `<li class="flex items-start gap-2 rounded-md border border-surface-destructive-border bg-surface-destructive px-2.5 py-2 text-xs text-destructive-text">` +
              `<svg data-icon="AlertTriangle" data-icon-root="" class="mt-0.5 size-3.5 shrink-0" aria-hidden="true"></svg>` +
              `<span${id === undefined ? "" : ` id="${id}-warning-${index}"`}>${escape(warning)}</span></li>`,
          )
          .join("") +
        `</ul>`;
  const asked =
    `<p${id === undefined ? "" : ` id="${id}-asked"`} class="text-xs text-muted-foreground">${escape(asker)}` +
    (reason === null ? "" : `<!-- --> <!-- -->It says: <q id="${id === undefined ? "" : `${id}-`}reason" class="text-foreground">${escape(reason)}</q>`) +
    `</p>`;
  return (
    `<div data-bb-plugin="bb--mcp-gateway"><section class="@container/approval flex min-w-0 flex-col gap-3" aria-label="${escape(title)}">` +
    `<h3 class="text-sm font-semibold text-foreground">${escape(title)}</h3>` +
    `<dl class="grid grid-cols-[minmax(6rem,auto)_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm">${rowMarkup}${pickerMarkup}</dl>${warningMarkup}${asked}</section></div>`
  );
}

/** The cards' words a language writes as English does (the build drops such an entry: dict/de "Name"). */
const SAME_AS_ENGLISH: Partial<Record<keyof typeof DICTIONARIES, readonly string[]>> = { de: ["Name"] };

describe("the MCP gateway's card rows (#419)", () => {
  const strings = SNAPSHOT.filter(({ as }) => as.some((position) => position.startsWith("cardRow."))).map(({ en }) => en);

  it("translates every label, value and detail of the cards' rows of bb's snapshot in every language", () => {
    // tools/extract-strings.mjs files them as `cardRow.label`,
    // `cardRow.value`, `cardRow.detail`; a bb release that adds one fails
    // here until every language has it.
    expect(strings).toEqual(
      expect.arrayContaining([
        "Where it exists",
        "This thread",
        "None, or a sign-in if the server asks for one",
        "A new API key, which you enter next",
        "Follow its project",
        "Every project, now and later.",
        "Someone switched these off. They come back for every agent.",
      ]),
    );
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      const same = SAME_AS_ENGLISH[locale as keyof typeof SAME_AS_ENGLISH] ?? [];
      expect(strings.filter((text) => !dictionary[text] && !same.includes(text)), locale).toEqual([]);
    }
  });

  it("reads no option's id of the audience picker as text", () => {
    for (const id of ["all", "project", "every", "thread", "none"]) expect(strings).not.toContain(id);
  });
});

// ---------------------------------------------------------------------------
// #421: bb 0.52.0's markup of bb connect's shared ports (connect `zn`), as in shown-english-leftovers.test.ts
// ---------------------------------------------------------------------------

/** A machine's shared ports, each without a URL: ":" + port, then "Unavailable —", " ", the reason, its `title` the reason. */
function sharedPorts(reasons: readonly string[]): string {
  const items = reasons
    .map(
      (reason, index) =>
        `<li class="flex items-center gap-2"><span class="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">:${5173 + index}</span>` +
        `<span id="share-${index}" class="min-w-0 flex-1 truncate text-xs text-muted-foreground" title="${escape(reason)}">Unavailable \u2014<!-- --> <!-- -->${escape(reason)}</span>` +
        `<button type="button" class="h-7 shrink-0 px-2 text-xs text-destructive-text">Revoke</button></li>`,
    )
    .join("");
  return (
    `<div data-bb-plugin="connect"><div class="space-y-2.5 border-t border-border-seam pt-4">` +
    `<div class="space-y-2.5"><div class="space-y-1"><ul class="space-y-1 pl-7">${items}</ul></div></div></div></div>`
  );
}

/** The connect server's reasons (connect `server.js`: `seededListing`, `unavailableReason`, `urlFor`), English with their values. */
const REASONS: readonly (readonly [en: string, values: Readonly<Record<string, string>>, english: string])[] = [
  ["Share URL has not been resolved yet.", {}, "Share URL has not been resolved yet."],
  [
    "Host {name} was removed. Run `bb connect unexpose {n} --host {name2}` to prune this share.",
    { name: "host_2b9", n: "5174", name2: "host_2b9" },
    "Host host_2b9 was removed. Run `bb connect unexpose 5174 --host host_2b9` to prune this share.",
  ],
  [
    'Cannot share port {n} from host "{name}" ({name2}): this host has no bb connect machine credential. Enroll it via Connect in Settings > Machines.',
    { n: "5173", name: "studio-mac", name2: "host_7f3" },
    'Cannot share port 5173 from host "studio-mac" (host_7f3): this host has no bb connect machine credential. Enroll it via Connect in Settings > Machines.',
  ],
  [
    'Cannot share port {n} from host "{name}" ({name2}): this host is not connected right now. Bring the host online and try again.',
    { n: "3000", name: "Build box (2)", name2: "host_9c1" },
    'Cannot share port 3000 from host "Build box (2)" (host_9c1): this host is not connected right now. Bring the host online and try again.',
  ],
];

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
      ["Creating worktree", ""],
      ["Created worktree", ""],
    ])("translates bb's step %j after a folder's label, the label as written", (step, duration) => {
      start(setup("s", "Provisioning thread", [`api: ${step}${duration}`, `web app: ${step}${duration}`]));
      expect(detailOf("s")).toBe([`api: ${exact(step)}${duration}`, `web app: ${exact(step)}${duration}`].join("\n"));
    });

    it.each([
      // A folder's worktree (the Worktree plugin's host, `prefixProgress`) and its branch (`labelledReport`).
      ["Created branch bb/fix-setup", ["bb/fix-setup"]],
      ["Fetching origin/main", ["origin/main"]],
      ["Fetched origin/main", ["origin/main"]],
      ["Using the last fetched origin/main (0a1b2c3); it may be out of date", ["origin/main", "0a1b2c3"]],
      ["Copied 3 file(s) from .worktreeinclude", ["3"]],
      ["Worktree at /home/me/.bb/worktrees/thr_1/api", ["/home/me/.bb/worktrees/thr_1/api"]],
    ] as const)("translates a folder's step %j after its label by the body's own entry", (english, values) => {
      start(setup("s", "Provisioning thread", [`api: ${english}`]));
      expect(detailOf("s")).toBe(`api: ${notice(english, values)}`);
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
  describe("the MCP gateway's cards (#419)", () => {
    const templates = patternsFor(locale);
    /** A label of bb's by its exact entry or a template, as the page reads it. */
    const label = (english: string) => {
      const output = translateValue(dictionary, english, templates);
      expect(output, english).not.toBeNull();
      return output!;
    };
    const text = (id: string) => byId(id).textContent;

    it("reads the add card's rows and its audience picker: bb's words translated, the address and the project as written", () => {
      start(
        mcpCard(
          "Add Linear?",
          [
            { id: "address", label: "Address", value: "https://mcp.linear.app/mcp", mono: true },
            { id: "sign-in", label: "Sign-in", value: "None, or a sign-in if the server asks for one", detail: "If it asks, you sign in next." },
            { id: "short", label: "Short name", value: "linear", mono: true, detail: "Its tools are named linear__<tool>." },
          ],
          [
            { id: "projects", label: "Projects", options: ["All projects", "This project (QA)"], detail: "Every project, now and later." },
            { id: "threads", label: "Threads", options: ["Every thread", "This thread only", "Nobody until switched on"], detail: "Every thread there can use it." },
          ],
          "Track the issues of this sprint",
        ),
      );
      expect(text("address-label")).toBe(label("Address"));
      expect(text("address-value")).toBe("https://mcp.linear.app/mcp");
      expect(text("sign-in-value")).toBe(label("None, or a sign-in if the server asks for one"));
      expect(text("sign-in-detail")).toBe(label("If it asks, you sign in next."));
      expect(text("short-value")).toBe("linear");
      expect(text("short-detail")).toBe(label("Its tools are named linear__<tool>."));
      expect(text("short-detail")).toContain("linear__<tool>");
      expect(text("projects-detail")).toBe(label("Every project, now and later."));
      expect(text("threads-detail")).toBe(label("Every thread there can use it."));
      expect(text("projects-option-0")).toBe(label("All projects"));
      // A free name in a few common words, read in its place (#375, part 3).
      expect(text("projects-option-1")).toBe(hints.translate("mcp", "This project (QA)", "QA"));
      expect(text("reason")).toBe("Track the issues of this sprint");
    });

    it("reads the change card's rows, bb's values through its local names too", () => {
      start(
        mcpCard("Change Linear?", [
          { id: "address", label: "Address", value: "https://mcp.linear.app/v2", mono: true, detail: "Now https://mcp.linear.app/mcp. Its sign-in is forgotten." },
          { id: "key", label: "Key", value: "2 new keys, which you enter next", detail: "Sent as the Authorization, X-Team headers." },
          { id: "single", label: "Key", value: "A new API key, which you enter next", detail: "Sent as the Authorization header." },
          { id: "headers", label: "Headers", value: "Delete every stored header", detail: "Authorization, X-Team" },
          { id: "home", label: "Where it exists", value: "Every project", detail: "Every thread in every project can use it." },
          { id: "other", label: "Where it exists", value: "Project QA", detail: "Every thread in that project can use it." },
          { id: "default", label: "Default", value: "On", detail: "Every project in its home gets it unless switched off there." },
          { id: "thread", label: "This thread", value: "Follow its project" },
          { id: "project", label: "This project (QA)", value: "Follow the default", detail: "Every thread in the project is affected." },
          { id: "tools", label: "Turn on tools", value: "create_issue, delete_issue", mono: true, detail: "Someone switched these off. They come back for every agent." },
        ]),
      );
      expect(text("address-detail")).toBe(label("Now https://mcp.linear.app/mcp. Its sign-in is forgotten."));
      expect(text("address-detail")).toContain("https://mcp.linear.app/mcp");
      expect(text("key-label")).toBe(label("Key"));
      expect(text("key-value")).toBe(label("2 new keys, which you enter next"));
      expect(text("key-value")).toContain("2");
      expect(text("single-value")).toBe(label("A new API key, which you enter next"));
      // The header a key is sent as, told by bb's value of its row (#375, part 3); an agent's reason in the same card stays as written.
      expect(text("key-detail")).toBe(hints.translate("mcp", "Sent as the Authorization, X-Team headers.", "Authorization, X-Team"));
      expect(text("single-detail")).toBe(hints.translate("mcp", "Sent as the Authorization header.", "Authorization"));
      expect(text("headers-value")).toBe(label("Delete every stored header"));
      expect(text("headers-detail")).toBe("Authorization, X-Team");
      expect(text("home-label")).toBe(label("Where it exists"));
      expect(text("home-value")).toBe(label("Every project"));
      expect(text("home-detail")).toBe(label("Every thread in every project can use it."));
      expect(text("other-value")).toBe(hints.translate("mcp", "Project QA", "QA"));
      expect(text("other-detail")).toBe(label("Every thread in that project can use it."));
      expect(text("default-value")).toBe(label("On"));
      expect(text("default-detail")).toBe(label("Every project in its home gets it unless switched off there."));
      expect(text("thread-label")).toBe(label("This thread"));
      expect(text("thread-value")).toBe(label("Follow its project"));
      expect(text("project-label")).toBe(hints.translate("mcp", "This project (QA)", "QA"));
      expect(text("project-value")).toBe(label("Follow the default"));
      expect(text("project-detail")).toBe(label("Every thread in the project is affected."));
      expect(text("tools-label")).toBe(label("Turn on tools"));
      expect(text("tools-value")).toBe("create_issue, delete_issue");
      expect(text("tools-detail")).toBe(label("Someone switched these off. They come back for every agent."));
    });

    it("reads the import and remove cards' rows; a server's source as written", () => {
      start(
        mcpCard("Import 2 connections?", [
          { id: "server", label: "linear", value: "https://mcp.linear.app/mcp", mono: true, detail: "From Claude Code, ~/.claude.json. You enter next: LINEAR_KEY" },
          { id: "machine", label: "Machine", value: "studio-mac", detail: "Project /work/api. Only the definitions are copied: no keys, and nothing runs." },
        ]) +
          mcpCard("Import linear?", [
            { id: "single", label: "linear", value: "https://mcp.linear.app/mcp", mono: true, detail: "From Codex, ~/.codex/config.toml" },
            { id: "bare", label: "Machine", value: "studio-mac", detail: "Only the definitions are copied: no keys, and nothing runs." },
          ]) +
          mcpCard("Remove Linear?", [
            { id: "used", label: "Used by", value: "Every project", detail: "Every thread in every project can use it." },
            { id: "deleted", label: "Also deleted", value: "its switches" },
          ]),
      );
      expect(text("server-detail")).toBe("From Claude Code, ~/.claude.json. You enter next: LINEAR_KEY");
      expect(text("machine-detail")).toBe(label("Project /work/api. Only the definitions are copied: no keys, and nothing runs."));
      expect(text("machine-detail")).toContain("/work/api");
      expect(text("bare-detail")).toBe(label("Only the definitions are copied: no keys, and nothing runs."));
      expect(text("used-label")).toBe(label("Used by"));
      expect(text("deleted-label")).toBe(label("Also deleted"));
      // The joined list of what goes with it (#427).
      expect(text("deleted-value")).toBe(label("its switches"));
    });

    it("reads every value of the remove card's \"Also deleted\" that bb joins, the header names as written (#427)", () => {
      const values: readonly (readonly [id: string, english: string, names: string | null])[] = [
        ["switches", "its switches", null],
        ["sign-in", "its sign-in, its switches", null],
        ["header", "its stored header (Authorization), its switches", "Authorization"],
        ["headers", "its stored headers (Authorization, X-Api-Key), its switches", "Authorization, X-Api-Key"],
        ["header-sign-in", "its stored header (Key), its sign-in, its switches", "Key"],
        ["headers-sign-in", "its stored headers (Key, Default), its sign-in, its switches", "Key, Default"],
      ];
      start(
        values
          .map(([id, english]) =>
            mcpCard("Remove Linear?", [
              { id: `${id}-address`, label: "Address", value: "https://mcp.linear.app/mcp", mono: true },
              { id, label: "Also deleted", value: english },
            ]),
          )
          .join(""),
      );
      for (const [id, english, names] of values) {
        const shown = text(`${id}-value`)!;
        expect(shown, english).toBe(label(english));
        expect(shown, english).not.toBe(english);
        if (names !== null) {
          // The header names stay as written, a header named "Key" too.
          expect(shown, english).toContain(names);
          expect(label(english.replace(names, "Accept"))).toBe(shown.replace(names, "Accept"));
        }
      }
      // Only bb's joins: a list that bb never writes stays English.
      for (const english of ["its switches, its sign-in", "its stored header (Authorization)", "its stored headers (A), its sign-in"]) {
        expect(translateValue(dictionary, english, templates), english).toBeNull();
      }
    });

    it("reads the line of who asks, before the agent's reason, which stays as written (#427)", () => {
      start(
        mcpCard("Add Linear?", [{ id: "tool-address", label: "Address", value: "https://mcp.linear.app/mcp", mono: true }], [], "Drop the old Linear server", { id: "tool" }) +
          mcpCard("Remove Linear?", [{ id: "command-address", label: "Address", value: "https://mcp.linear.app/mcp", mono: true }], [], null, {
            id: "command",
            asker: "A bb mcp-gateway command run in this thread asks.",
          }),
      );
      const asked = (id: string) => byId(`${id}-asked`).firstChild!.textContent;
      expect(asked("tool")).toBe(label("The agent in this thread asks."));
      expect(asked("tool")).not.toBe("The agent in this thread asks.");
      expect(asked("command")).toBe(label("A bb mcp-gateway command run in this thread asks."));
      // bb's command keeps its name.
      expect(asked("command")).toContain("bb mcp-gateway");
      // The agent's reason, quoted, is the agent's words; bb's words before it name it the reason.
      expect(text("tool-reason")).toBe("Drop the old Linear server");
      expect(byId("tool-asked").textContent).toContain(label("It says:"));
      expect(byId("tool-asked").textContent).not.toContain("It says:");
    });

    it("keeps the agent's quoted reason as written where it reads like bb's words, the line around it bb's (review of #427)", () => {
      const warning =
        'The address has "sk-1\u2026" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter.';
      const reasons = ["its switches", "Settings", "The agent in this thread asks.", warning];
      start(
        reasons
          .map((reason, index) =>
            mcpCard("Remove Linear?", [{ id: `quoted-${index}-address`, label: "Address", value: "https://mcp.linear.app/mcp", mono: true }], [], reason, {
              id: `quoted-${index}`,
            }),
          )
          .join(""),
      );
      reasons.forEach((reason, index) => {
        expect(text(`quoted-${index}-reason`), reason).toBe(reason);
        expect(byId(`quoted-${index}-asked`).firstChild!.textContent, reason).toBe(label("The agent in this thread asks."));
      });
      // The same words outside the quote are bb's.
      expect(label("Settings")).not.toBe("Settings");
    });

    it("reads the add card's warnings about the address, bb's masked part of it as written (#427)", () => {
      const path = (part: string) =>
        `The address has "${part}" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter.`;
      const query = (part: string) =>
        `The address has "${part}" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter.`;
      const warnings = [path("sk-1\u2026"), path("\u2026"), query("api_key=sk-1\u2026"), query("Key=\u2026")];
      start(
        mcpCard("Add Linear?", [{ id: "warned-address", label: "Address", value: "https://mcp.example.com/\u2026/mcp?api_key=\u2026", mono: true }], [], null, {
          id: "warned",
          warnings,
        }),
      );
      warnings.forEach((english, index) => {
        const shown = text(`warned-warning-${index}`)!;
        expect(shown, english).toBe(label(english));
        expect(shown, english).not.toBe(english);
        const part = /"([^"]+)"/.exec(english)![1]!;
        expect(shown, english).toContain(part);
      });
      // The two forms differ where bb's differ: the path, or the address.
      expect(label(path("sk-1\u2026"))).not.toBe(label(query("sk-1\u2026")));
    });

    it("reads the import card's warnings after the server's name, and the change card's, the name and the part as written (review of #427)", () => {
      const path = (part: string) =>
        `The address has "${part}" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter.`;
      const query = (part: string) =>
        `The address has "${part}" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter.`;
      // `importConnections` writes the server's name first, also for one server; `update` does not.
      const imported = [`Settings: ${path("sk-1\u2026")}`, `api: v2: ${query("ref=sk-1\u2026")}`, `linear: ${path("\u2026")}`];
      start(
        mcpCard("Import 3 connections?", [{ id: "import-server", label: "linear", value: "https://mcp.linear.app/\u2026/mcp", mono: true }], [], null, {
          id: "import",
          warnings: imported,
        }) +
          mcpCard("Change Linear?", [{ id: "change-address", label: "Address", value: "https://mcp.linear.app/\u2026", mono: true }], [], null, {
            id: "change",
            warnings: [path("sk-1\u2026")],
          }),
      );
      imported.forEach((english, index) => {
        const shown = text(`import-warning-${index}`)!;
        expect(shown, english).toBe(label(english));
        const name = english.slice(0, english.indexOf(": The address"));
        expect(shown.startsWith(name), english).toBe(true);
        expect(shown, english).toContain(/"([^"]+)"/.exec(english)![1]!);
        // The server's name, and the warning after it as the add card's reads.
        const warning = english.slice(name.length + 2);
        expect(shown.endsWith(label(warning)), english).toBe(true);
      });
      // "Settings" is the server's name there, not bb's label.
      expect(text("import-warning-0")!.startsWith(`Settings`)).toBe(true);
      expect(text("change-warning-0")).toBe(label(path("sk-1\u2026")));
    });

    it("leaves a value past a label's 240 characters as written: two header names of 100 characters (review of #427)", () => {
      const first = `X-${"a".repeat(98)}`;
      const second = `X-${"b".repeat(98)}`;
      const english = `its stored headers (${first}, ${second}), its sign-in, its switches`;
      expect(english.length).toBeGreaterThan(240);
      start(mcpCard("Remove Linear?", [{ id: "long", label: "Also deleted", value: english }]));
      expect(text("long-value")).toBe(english);
      // One of them fits.
      const one = `its stored header (${first}), its sign-in, its switches`;
      expect(translateValue(dictionary, one, templates)).toContain(first);
    });

    it("keeps a connection's names and values that read like bb's words as written (review of #419)", () => {
      start(
        mcpCard("Change Linear?", [
          { id: "name", label: "Name", value: "Key \u2192 Default" },
          { id: "headers", label: "Headers", value: "Delete every stored header", detail: "Key" },
          { id: "tools", label: "Turn on tools", value: "Default", mono: true, detail: "Someone switched these off. They come back for every agent." },
          { id: "short", label: "Short name", value: "Key", mono: true },
        ]) +
          mcpCard(
            "Import 3 connections?",
            [
              // Servers named like bb's labels, "Machine" too; a transport is no address.
              { id: "server", label: "Protocol", value: "stdio", detail: "From Codex, ~/.codex/config.toml" },
              { id: "other", label: "Key", value: "https://mcp.example.com/mcp", mono: true, detail: "From Claude Code, ~/.claude.json" },
              { id: "named", label: "Machine", value: "https://machine.example.com/mcp", mono: true, detail: "From Gemini, ~/.gemini/settings.json" },
              // bb's own row of the machine, the last before the audience picker's.
              { id: "machine", label: "Machine", value: "Protocol", detail: "Only the definitions are copied: no keys, and nothing runs." },
            ],
            [
              { id: "projects", label: "Projects", options: ["All projects", "This project (QA)"], detail: "Every project, now and later." },
              { id: "threads", label: "Threads", options: ["Every thread", "This thread only"], detail: "Every thread there can use it." },
            ],
          ),
      );
      expect(text("name-value")).toBe("Key \u2192 Default");
      expect(text("headers-value")).toBe(label("Delete every stored header"));
      expect(text("headers-detail")).toBe("Key");
      expect(text("tools-value")).toBe("Default");
      expect(text("tools-detail")).toBe(label("Someone switched these off. They come back for every agent."));
      expect(text("machine-label")).toBe(label("Machine"));
      expect(text("machine-value")).toBe("Protocol");
      expect(text("machine-detail")).toBe(label("Only the definitions are copied: no keys, and nothing runs."));
      expect(text("server-label")).toBe("Protocol");
      expect(text("server-value")).toBe("stdio");
      expect(text("server-detail")).toBe("From Codex, ~/.codex/config.toml");
      expect(text("other-label")).toBe("Key");
      expect(text("named-label")).toBe("Machine");
      // The import card's audience picker is bb's (review of #419).
      expect(text("projects-label")).toBe(label("Projects"));
      expect(text("projects-detail")).toBe(label("Every project, now and later."));
      expect(text("projects-option-0")).toBe(label("All projects"));
      // German writes "Threads" as English does.
      expect(text("threads-label")).toBe(translateValue(dictionary, "Threads", templates) ?? "Threads");
      expect(text("threads-detail")).toBe(label("Every thread there can use it."));
      expect(text("short-label")).toBe(label("Short name"));
      expect(text("short-value")).toBe("Key");
    });

    it.each(["2", "3", "5", "21", "22"])("gives %s keys the language's plural form", (count) => {
      expect(label(`${count} keys, which you enter next`)).toContain(count);
      expect(label(`${count} new keys, which you enter next`)).toContain(count);
    });

    it("leaves the card's free names in a few common words to their place (#375)", () => {
      for (const english of ["Project QA", "This project (QA)", "From Codex, ~/.codex/config.toml", "Sent as the Authorization header.", "Thread thr_42"]) {
        expect(translateValue(dictionary, english, templates), english).toBeNull();
      }
    });
  });
  describe("bb connect's reasons after \"Unavailable —\" (#421)", () => {
    const templates = patternsFor(locale);
    /** An entry's English without its whitespace, as the build normalizes it. */
    const flat = (value: string) => value.replace(/\s+/g, "");

    /** The row of a share without a URL, its reason the connect server's `en` with `values`. */
    function reasonRow(en: string, values: Readonly<Record<string, string>>): string {
      const entry = ROWS[locale].find((found) => flat(found.en) === flat(`__BB_NODE_A__Unavailable — __BB_NODE_B__${en}`));
      expect(entry, en).toBeDefined();
      return entry!.text.replace(/__BB_NODE_[A-Z]__/g, "").replace(/\{(n|name2|name)\}/g, (_, slot: string) => values[slot]!);
    }

    it.each(REASONS)("translates the reason %j in the row and its title, the values as written", (en, values, english) => {
      start(sharedPorts([english]));
      const share = byId("share-0");
      const row = reasonRow(en, values);
      expect(share.textContent).toBe(row);
      for (const value of Object.values(values)) expect(share.textContent).toContain(value);
      // The `title` is the reason alone, by its exact entry or template: the same words.
      const reason = translateValue(dictionary, english, templates);
      expect(reason, english).not.toBeNull();
      expect(share.getAttribute("title")).toBe(reason);
      expect(row.endsWith(reason!)).toBe(true);
    });

    it("keeps bb connect's command whole in every reason that names it", () => {
      start(sharedPorts([REASONS[1]![2]]));
      expect(byId("share-0").textContent).toContain("`bb connect unexpose 5174 --host host_2b9`");
      expect(byId("share-0").getAttribute("title")).toContain("`bb connect unexpose 5174 --host host_2b9`");
    });

    it.each([
      // A wrapped error (`urlFor`, `unavailableReason`), the server's or the system's words after bb's.
      'Cannot share port 5173 from host "studio-mac" (host_7f3): fetch failed',
      "Share URL unavailable: connect ECONNREFUSED 127.0.0.1:443",
    ])("keeps the wrapped reason %j as written, \"Unavailable —\" translated", (reason) => {
      start(sharedPorts([reason]));
      const unavailable = ROWS[locale].find((entry) => flat(entry.en) === flat("__BB_NODE_A__Unavailable — __BB_FIXED_B__"))!;
      expect(byId("share-0").textContent).toBe(unavailable.text.replace("__BB_NODE_A__", "").replace("__BB_FIXED_B__", reason));
      expect(byId("share-0").getAttribute("title")).toBe(reason);
    });

    it("follows bb's reason on the same node: the server's own, a wrapped error, bb's own again", async () => {
      const [en, values, english] = REASONS[3]!;
      const wrapped = 'Cannot share port 3000 from host "Build box (2)" (host_9c1): fetch failed';
      start(sharedPorts([english]));
      const share = byId("share-0");
      const reasonNode = share.lastChild!;
      expect(share.textContent).toBe(reasonRow(en, values));
      reasonNode.textContent = wrapped;
      share.setAttribute("title", wrapped);
      await settle();
      expect(share.textContent).toContain(wrapped);
      expect(share.getAttribute("title")).toBe(wrapped);
      reasonNode.textContent = english;
      share.setAttribute("title", english);
      await settle();
      expect(share.textContent).toBe(reasonRow(en, values));
      expect(share.getAttribute("title")).toBe(translateValue(dictionary, english, templates));
    });

    it("translates a reason of a long machine name in the row, its title past a label's 240 characters as written", () => {
      // A machine's name may run to 100 characters (bb's server); the
      // reason then passes the 240 characters a label of bb's may have.
      const name = "m".repeat(100);
      const english = `Cannot share port 5173 from host "${name}" (host_7f3): this host has no bb connect machine credential. Enroll it via Connect in Settings > Machines.`;
      expect(english.length).toBeGreaterThan(240);
      start(sharedPorts([english]));
      expect(byId("share-0").textContent).toBe(reasonRow(REASONS[2]![0], { n: "5173", name, name2: "host_7f3" }));
      expect(byId("share-0").getAttribute("title")).toBe(english);
    });
  });
});
