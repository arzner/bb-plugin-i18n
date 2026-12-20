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
 * failed: {label}", "Needs recovery: {label}", the machine provider's
 * failure, "Creating {name}…", and Settings' own "Cleanup failed: {label}".
 * The words around the value are translated; the value, a provider's or the
 * system's error, stays as written unless it is one of bb's own messages
 * ("Cleanup failed: Environment cleanup failed").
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
const issues = (...messages: string[]) =>
  `<ul class="space-y-2">` +
  messages
    .map(
      (message, index) =>
        `<li class="min-w-0"><p class="font-medium">Cloud box ${index + 1}</p>` +
        `<p id="issue-${index + 1}" class="line-clamp-2 whitespace-pre-wrap text-xs text-muted-foreground">${message}</p></li>`,
    )
    .join("") +
  `</ul>`;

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
    expect(text).not.toMatch(/\{(?:name|label)\d*\}/);
    return text;
  };

  // bb 0.52.0's messages with a value, the status bb shows before each, and
  // the message's translation with the value as written (#268).
  const RECOVER = "Inspect its folder, then run bb environment cleanup {name} --recover.";
  const VALUED = [
    {
      status: "Paused",
      message: "Machine resume failed: sandbox sb-1 not found",
      expected: () => filled("Machine resume failed: {label}", { label: "sandbox sb-1 not found" }),
    },
    {
      status: "Online",
      message: "Machine suspension failed: snapshot quota exceeded (5/5)",
      expected: () => filled("Machine suspension failed: {label}", { label: "snapshot quota exceeded (5/5)" }),
    },
    {
      status: "Cleanup failed",
      message: "Needs recovery: sandbox sb-1 is still running.",
      expected: () => filled("Needs recovery: {label}", { label: "sandbox sb-1 is still running." }),
    },
    {
      status: "Cleanup failed",
      message: "Needs recovery: rm: /work/env_a1: Device or resource busy. " + RECOVER.replace("{name}", "env_a1"),
      expected: () =>
        filled(`Needs recovery: {label} ${RECOVER}`, {
          label: "rm: /work/env_a1: Device or resource busy.",
          name: "env_a1",
        }),
    },
    {
      status: "Cleanup failed",
      message: 'The "modal" machine provider (plugin "environment-modal-sandbox") failed: Token expired',
      expected: () =>
        filled('The "{name}" machine provider (plugin "{name2}") failed: {label}', {
          name: "modal",
          name2: "environment-modal-sandbox",
          label: "Token expired",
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
    const translated = filled("Needs recovery: {label}", { label: inner });
    expect(text("line")).toBe(lineAround("Cleanup failed", translated));
    expect(text("notice")).toBe(translated);
  });

  it("translates Settings' own \"Cleanup failed: …\" of several machines, around the message", () => {
    const own = "Environment cleanup failed";
    const error = "sandbox sb-1 not found";
    const recovery = "Needs recovery: sandbox sb-1 is still running.";
    start(issues(`Cleanup failed: ${own}`, `Cleanup failed: ${error}`, `Cleanup failed: ${recovery}`, "Cleanup failed"));
    expect(text("issue-1")).toBe(filled("Cleanup failed: {label}", { label: words(own) }));
    expect(text("issue-2")).toBe(filled("Cleanup failed: {label}", { label: error }));
    expect(text("issue-3")).toBe(
      filled("Cleanup failed: {label}", {
        label: filled("Needs recovery: {label}", { label: "sandbox sb-1 is still running." }),
      }),
    );
    expect(text("issue-4")).toBe(words("Cleanup failed"));
  });

  it("keeps a message whose value runs past the 240 characters of a label", () => {
    // Templates read labels up to 240 characters; a longer provider error
    // leaves the whole message as bb wrote it.
    const message = `Machine resume failed: ${"x".repeat(240)}`;
    start(machinePage(`Paused · ${message} · Linux · paired 2m ago`, message) + issue(message));
    expect(text("notice")).toBe(message);
    expect(text("issue")).toBe(message);
  });

  it("keeps the machine's wait reason in a thread's setup transcript, like every line of it", () => {
    // The transcript is a `pre`, which the plugin never translates: its
    // other steps ("Creating environment", a provider's output) stay too.
    const lines = "Creating Modal Sandbox…\nBootstrapping machine\nCreating environment";
    start(setupTranscript(lines));
    expect(text("setup")).toBe(lines);
  });
});
