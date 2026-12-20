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
 */
import { afterEach, describe, expect, it } from "vitest";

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
    const head = words(status);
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

  it("keeps a message bb does not write itself, and translates the line around it", () => {
    const message = "Machine resume failed: sandbox sb-1 not found";
    start(machinePage(`Paused · ${message} · Linux · paired 2m ago`, message) + issue(message));
    expect(text("line")).toBe(lineAround("Paused", message));
    expect(text("notice")).toBe(message);
    expect(text("issue")).toBe(message);
  });
});
