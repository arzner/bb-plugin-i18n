// @vitest-environment jsdom
/**
 * The file preview's message when the file is missing on the machine its
 * header picked (#197): bb 0.52 writes "Not found on <machine>. Pick
 * another machine above." into an alert, the machine's name as the picker
 * shows it, or its own "this machine" without one. In every language the
 * message is translated with the name kept byte for byte, whatever it reads
 * like, and bb's "this machine" as a whole sentence of its own.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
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

/** The file preview's alert (bb 0.52 FilePreview: `role="alert"`, the message its only text). */
const notFound = (machine: string) =>
  `<div class="flex min-h-0 flex-1 flex-col"><div role="alert" id="alert" class="relative w-full rounded-lg border px-4 py-3 text-sm mx-4 mt-4">` +
  `${escape(`Not found on ${machine}. Pick another machine above.`)}</div></div>`;

/** A machine's name that `locale` translates on its own, as a label. */
function machineLike(locale: DictionaryLocale): string {
  const context = contextFor(locale);
  const found = ["Server", "Desktop", "Laptop", "Keyboard"].find(
    (key) => context?.has(key) !== true && translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null,
  );
  if (found === undefined) throw new Error(`no machine-like label in ${locale}`);
  return found;
}

/** Names a person may give a machine: sentences, the message's own words, characters of a replacement pattern. */
const ODD_NAMES = ["Open the door", "lab. Pick another machine above", "Settings", "QA section", "{name}", "$& and $1", "East  coast"];

describe.each(REGISTRY)("the file preview's machine without the file in %s (#197)", (locale) => {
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

  const message = () => document.getElementById("alert")!.textContent!;
  /** The template's translation with `machine` in `{name}`'s place, its words read from the dictionary. */
  const expected = (machine: string) => {
    const witness = "";
    const output = translateValue(dictionary, `Not found on ${witness}. Pick another machine above.`, templates);
    expect(output).not.toBeNull();
    expect(output!.split(witness)).toHaveLength(2);
    return output!.split(witness).join(machine);
  };

  it("keeps a machine's name that reads like a label as written", () => {
    const name = machineLike(locale);
    start(notFound(name));
    expect(message()).toBe(expected(name));
    expect(message()).not.toContain(translateValue(dictionary, name, templates)!);
    expect(message()).not.toContain("Pick another machine above");
  });

  it.each(ODD_NAMES)("keeps the machine's name %j whole", (name) => {
    start(notFound(name));
    expect(message()).toBe(expected(name));
  });

  it("translates bb's own \"this machine\" as one sentence", () => {
    const english = "Not found on this machine. Pick another machine above.";
    start(notFound("this machine"));
    const exact = translateValue(dictionary, english, null);
    expect(exact).not.toBeNull();
    expect(message()).toBe(exact);
    expect(message()).not.toContain("this machine");
  });
});
