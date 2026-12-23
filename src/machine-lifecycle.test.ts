// @vitest-environment jsdom
/**
 * A machine's lifecycle message (#174): while bb pauses, resumes or removes a
 * machine, its server writes a message into the machine's row
 * (`lifecycle.message`). bb 0.52.0 shows it in three places: the status line
 * under the breadcrumb of the machine's page ("Pausing · <message> · Linux ·
 * paired 2m ago", MachineSettingsView), the notice below it (`role="status"`,
 * "Machine maintenance") and the machine's entry among the issues in Settings
 * (SettingsView, a single machine whose cleanup failed). bb's own messages
 * are in the snapshot (tools/extract-strings.mjs reads them from the server
 * bundle) and are translated in every language; a message bb does not write
 * itself (a provider's error) stays as written, with the line translated
 * around it.
 *
 * Messages bb builds around a value (#268) are templates: "Machine resume
 * failed: {message}", "Needs recovery: {message}", the machine provider's
 * failure, "Creating {name}…", and Settings' own "Cleanup failed:
 * {message}". The words around the value are translated; the value, a
 * provider's or the system's error, stays as written unless it is one of
 * bb's own messages as a whole ("Cleanup failed: Environment cleanup
 * failed").
 */
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

/** The machine's page as bb 0.52.0 renders its header while a lifecycle step runs. */
const machinePage = (line: string, message: string) =>
  `<div class="flex min-w-0 items-center gap-2"><span data-tone="attention"></span>` +
  `<p id="line" class="min-w-0 text-sm leading-5 text-muted-foreground">${line}</p></div>` +
  `<p id="notice" role="status" aria-label="Machine maintenance" class="min-w-0 text-xs text-subtle-foreground">${message}</p>`;

/** The machine's entry among the issues in Settings (bb 0.52.0 SettingsView). */
const issue = (message: string) =>
  `<div><p class="font-medium">Cloud box</p>` +
  `<p id="issue" class="line-clamp-3 whitespace-pre-wrap text-xs text-muted-foreground">${message}</p></div>`;

/**
 * Settings' list of several machines that need attention (bb 0.52.0
 * SettingsView): each machine whose cleanup failed reads "Cleanup failed:
 * <message>", bb's own template, or "Cleanup failed" without a message.
 */
const issues = (machines: readonly (readonly [name: string, message: string])[]) =>
  `<section aria-label="${machines.length} machines need attention" class="min-w-0 space-y-2 rounded-lg border border-warning-text/30 bg-warning-text/5 p-3 text-sm [overflow-wrap:anywhere]">` +
  `<h2 class="flex items-start gap-2 font-medium text-warning-text"><svg aria-hidden="true"></svg>${machines.length} machines need attention</h2>` +
  `<ul class="space-y-2">` +
  machines
    .map(
      ([name, message], index) =>
        `<li class="min-w-0"><p id="name-${index + 1}" class="font-medium">${name}</p>` +
        `<p id="issue-${index + 1}" class="line-clamp-2 whitespace-pre-wrap text-xs text-muted-foreground">${message}</p></li>`,
    )
    .join("") +
  `</ul></section>`;

/**
 * A thread's setup row (bb 0.52.0 thread-detail): the steps of the
 * provisioning transcript, the machine's wait reason among them ("Creating
 * Modal Sandbox…"), in a monospaced `pre` like a command's output.
 */
const setupTranscript = (lines: string) =>
  `<div class="overflow-hidden rounded-lg border border-border bg-card">` +
  `<pre id="setup" class="whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs leading-tight text-subtle-foreground opacity-70">${lines}</pre></div>`;

const MESSAGES = [
  ["Pausing", "Preserving this machine. Active turns will be interrupted and open terminals closed before the filesystem is saved."],
  ["Pausing", "Saving the filesystem before terminating compute."],
  ["Pausing", "Snapshotting the filesystem…"],
  ["Resuming", "Resuming…"],
  ["Resuming", "Restoring the sandbox…"],
  // Written while the phase is still `suspending`, before bb resumes the machine.
  ["Pausing", "Machine suspension was interrupted; recovery will use the last persisted provider resource."],
  ["Cleanup failed", "Environment cleanup failed"],
] as const;

describe.each(REGISTRY)("a machine's lifecycle message in %s (#174)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);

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

  const text = (id: string) => document.getElementById(id)!.textContent!;
  const words = (key: string) => {
    const value = translateValue(dictionary, key, templates);
    expect(value, key).not.toBeNull();
    return value!;
  };
  /** The line's own translation, the message put between the status and the platform. */
  const lineAround = (status: string, message: string) => {
    const plain = words(`${status} · Linux · paired 2m ago`);
    // "Online" and "Offline" read the same in German and Portuguese.
    const head = translateValue(dictionary, status, templates) ?? status;
    expect(plain.startsWith(`${head} · `), plain).toBe(true);
    return `${head} · ${message} · ${plain.slice(head.length + 3)}`;
  };

  it.each(MESSAGES)("translates %s with bb's message \"%s\" on the machine's page", (status, message) => {
    const translated = words(message);
    expect(translated).not.toBe(message);
    start(machinePage(`${status} · ${message} · Linux · paired 2m ago`, message));
    expect(text("line")).toBe(lineAround(status, translated));
    expect(text("notice")).toBe(translated);
  });

  it("translates the message of a machine whose cleanup failed among the issues in Settings", () => {
    // Settings shows the bare message for a single machine whose cleanup
    // failed; a pause or a resume is no issue there.
    const message = "Environment cleanup failed";
    start(issue(message));
    expect(text("issue")).toBe(words(message));
    expect(text("issue")).not.toBe(message);
  });

  /** A template's translation with its slots filled in as bb wrote them. */
  const filled = (en: string, values: Readonly<Record<string, string>>) => {
    const entry = PATTERNS[locale].find((candidate) => candidate.en === en);
    expect(entry, en).toBeDefined();
    let text = entry!.text;
    for (const [slot, value] of Object.entries(values)) text = text.replace(`{${slot}}`, value);
    expect(text).not.toMatch(/\{(?:name|message)\d*\}/);
    return text;
  };

  // bb 0.52.0's messages with a value, the status bb shows before each, and
  // the message's translation with the value as written (#268).
  const RECOVER = "Inspect its folder, then run bb environment cleanup {name} --recover.";
  const VALUED = [
    {
      status: "Paused",
      message: "Machine resume failed: sandbox sb-1 not found",
      expected: () => filled("Machine resume failed: {message}", { message: "sandbox sb-1 not found" }),
    },
    {
      status: "Online",
      message: "Machine suspension failed: snapshot quota exceeded (5/5)",
      expected: () => filled("Machine suspension failed: {message}", { message: "snapshot quota exceeded (5/5)" }),
    },
    {
      status: "Cleanup failed",
      message: "Needs recovery: sandbox sb-1 is still running.",
      expected: () => filled("Needs recovery: {message}", { message: "sandbox sb-1 is still running." }),
    },
    {
      status: "Cleanup failed",
      message: "Needs recovery: rm: /work/env_a1: Device or resource busy. " + RECOVER.replace("{name}", "env_a1"),
      expected: () =>
        filled(`Needs recovery: {message} ${RECOVER}`, {
          message: "rm: /work/env_a1: Device or resource busy.",
          name: "env_a1",
        }),
    },
    {
      status: "Cleanup failed",
      message: 'The "modal" machine provider (plugin "environment-modal-sandbox") failed: Token expired',
      expected: () =>
        filled('The "{name}" machine provider (plugin "{name2}") failed: {message}', {
          name: "modal",
          name2: "environment-modal-sandbox",
          message: "Token expired",
        }),
    },
    {
      status: "Offline",
      message: "Creating Modal Sandbox…",
      expected: () => filled("Creating {name}…", { name: "Modal Sandbox" }),
    },
  ] as const;

  it.each(VALUED)("translates $status with \"$message\" around its value on the machine's page", (row) => {
    const translated = row.expected();
    expect(translated).not.toBe(row.message);
    start(machinePage(`${row.status} · ${row.message} · Linux · paired 2m ago`, row.message) + issue(row.message));
    expect(text("line")).toBe(lineAround(row.status, translated));
    expect(text("notice")).toBe(translated);
    expect(text("issue")).toBe(translated);
  });

  it("translates one of bb's own messages inside a message with a value", () => {
    // `needsRecoveryMessage` ends the failure with a period: bb's message
    // takes its translation with the language's mark.
    const message = "Needs recovery: Environment cleanup failed.";
    start(machinePage(`Cleanup failed · ${message} · Linux · paired 2m ago`, message));
    const inner = words("Environment cleanup failed.");
    expect(inner).not.toBe("Environment cleanup failed.");
    const translated = filled("Needs recovery: {message}", { message: inner });
    expect(text("line")).toBe(lineAround("Cleanup failed", translated));
    expect(text("notice")).toBe(translated);
  });

  it("translates Settings' own \"Cleanup failed: …\" of several machines, around the message", () => {
    const own = "Environment cleanup failed";
    const error = "sandbox sb-1 not found";
    const recovery = "Needs recovery: sandbox sb-1 is still running.";
    start(
      issues([
        ["Cloud box 1", `Cleanup failed: ${own}`],
        ["Cloud box 2", `Cleanup failed: ${error}`],
        ["Cloud box 3", `Cleanup failed: ${recovery}`],
        ["Cloud box 4", "Cleanup failed"],
      ]),
    );
    expect(text("issue-1")).toBe(filled("Cleanup failed: {message}", { message: words(own) }));
    expect(text("issue-2")).toBe(filled("Cleanup failed: {message}", { message: error }));
    expect(text("issue-3")).toBe(
      filled("Cleanup failed: {message}", {
        message: filled("Needs recovery: {message}", { message: "sandbox sb-1 is still running." }),
      }),
    );
    expect(text("issue-4")).toBe(words("Cleanup failed"));
  });

  it("keeps the names of machines that read like bb's messages in Settings' list", () => {
    // A machine's name sits right above bb's message; it is kept, whatever
    // template it reads like, while the message beside it is translated.
    const names = ["Creating Lab…", "Cleanup failed: Lab", "Settings"];
    start(
      issues([
        [names[0]!, "Cleanup failed: sandbox sb-1 not found"],
        [names[1]!, "Cleanup failed"],
        [names[2]!, "Offline"],
      ]),
    );
    names.forEach((name, index) => expect(text(`name-${index + 1}`)).toBe(name));
    expect(text("issue-1")).toBe(filled("Cleanup failed: {message}", { message: "sandbox sb-1 not found" }));
    expect(text("issue-2")).toBe(words("Cleanup failed"));
  });

  it("keeps an error with bb's separator in it whole, not translating a word of it", () => {
    // "Retry" alone is one of bb's labels; inside a provider's error it is
    // the error's word. A `{message}` is translated whole or not at all.
    const error = "ssh exited 1 · Retry";
    const message = `Machine resume failed: ${error}`;
    const recovery = `Needs recovery: Timeout · Retry. ${RECOVER.replace("{name}", "env_x")}`;
    start(machinePage(`Paused · ${message} · Linux · paired 2m ago`, message) + issue(recovery));
    expect(text("notice")).toBe(filled("Machine resume failed: {message}", { message: error }));
    expect(text("issue")).toBe(
      filled(`Needs recovery: {message} ${RECOVER}`, { message: "Timeout · Retry.", name: "env_x" }),
    );
  });

  it("reads a message only as a whole, never by a template that reads a piece of it", () => {
    // "last seen {label}" and "{name} update available" are bb's templates;
    // inside a message their words are a provider's.
    const resume = "Machine resume failed: last seen ssh · Retry";
    start(machinePage(`Paused · ${resume} · Linux · paired 2m ago`, resume) + issues([["Cloud box 1", "Cleanup failed: plugin update available"]]));
    expect(text("notice")).toBe(filled("Machine resume failed: {message}", { message: "last seen ssh · Retry" }));
    expect(text("issue-1")).toBe(filled("Cleanup failed: {message}", { message: "plugin update available" }));
  });

  it("keeps a message bb wrote on several lines", () => {
    // A template's value is one line; bb shows the line breaks of an error
    // (`whitespace-pre-wrap`), so such a message stays as written whole.
    const message = "Machine resume failed: ssh exited 1\npermission denied";
    // Nor does another template take it, reading the error's words as a
    // name ("{name} update available").
    const cleanup = "Cleanup failed: dependency\nupdate available";
    start(issue(message) + issues([["Cloud box 1", cleanup]]));
    expect(text("issue")).toBe(message);
    expect(text("issue-1")).toBe(cleanup);
  });

  it("reads a message up to the 240 characters of a label, and the status line up to its own 240", () => {
    // Templates read labels up to 240 characters: the notice of a 213
    // character message is translated, the status line that holds it (246
    // characters) stays as bb wrote it, and a longer message stays whole.
    const error = "x".repeat(190);
    const message = `Machine resume failed: ${error}`;
    const line = `Paused · ${message} · Linux · paired 2m ago`;
    expect(message.length).toBeLessThanOrEqual(240);
    expect(line.length).toBeGreaterThan(240);
    start(machinePage(line, message));
    expect(text("notice")).toBe(filled("Machine resume failed: {message}", { message: error }));
    expect(text("line")).toBe(line);
    translator?.stop();
    const long = `Machine resume failed: ${"x".repeat(240)}`;
    start(issue(long));
    expect(text("issue")).toBe(long);
  });

  it("keeps a setup transcript outside a thread's setup row, like any `pre`", () => {
    // Only the body of a thread's setup row is read line by line (#418,
    // translate.ts `SETUP_ROW_ID`, server-text-leftovers.test.ts): a `pre`
    // anywhere else stays protected, bb's steps in it too.
    const lines = "Creating Modal Sandbox…\nBootstrapping machine\nCreating environment";
    start(setupTranscript(lines));
    expect(text("setup")).toBe(lines);
  });
});
