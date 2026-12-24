// @vitest-environment jsdom
/**
 * #478: a fragment of dict/exclude.json stays English in every language,
 * whatever reads it. No exact entry has one (the build drops them), and no
 * template reads one either: before, ru's "On {name}" read the pairing
 * screen's excluded lead "On the server machine run " as «На the server
 * machine run», half translated beside the English rest of its line.
 * src/split-lines.test.ts counted such a piece as translated, so it did not
 * see it.
 */
import { afterEach, describe, expect, it } from "vitest";

import EXCLUDED from "../dict/exclude.json";
import { EXCLUDED_FRAGMENTS } from "./dictionaries/bb-strings.js";
import { contextFor, dictionaryFor, excludedFragments, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import { normalizeKey, resolveValue, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const KEYS = [...new Set(EXCLUDED.map(({ en }) => normalizeKey(en)))];

it("ships every fragment of dict/exclude.json to the engine", () => {
  expect([...EXCLUDED_FRAGMENTS].sort()).toEqual([...KEYS].sort());
  expect(excludedFragments().has("On the server machine run")).toBe(true);
});

describe("a matcher with excluded keys", () => {
  const RU = compilePatterns(
    "ru",
    [
      { en: "On {name}", text: "На {name}" },
      { en: "Status: {label}", text: "Статус: {label}" },
    ],
    { excluded: new Set(["On the server machine run"]) },
  );

  it("reads none of them, and every other key as before", () => {
    expect(RU.translate("On the server machine run")).toBeNull();
    expect(RU.match("On the server machine run")).toBeNull();
    expect(RU.translate("On studio")).toBe("На studio");
  });

  it("leaves an excluded piece of a label's value as written", () => {
    expect(translateValue({}, "Status: On the server machine run", RU)).toBe("Статус: On the server machine run");
    expect(translateValue({}, "Status: On studio", RU)).toBe("Статус: На studio");
  });
});

describe.each(REGISTRY)("the fragments of dict/exclude.json in %s (#478)", (locale) => {
  it("are read by no template and no entry", () => {
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    const read = KEYS.flatMap((key) => {
      const resolution = resolveValue(dictionary, key, templates);
      return templates.match(key) === null && resolution.output === null ? [] : [`${key} → ${resolution.output}`];
    });
    expect(read).toEqual([]);
  });

  it("stay English alone on the page, also the pairing screen's lead that a template read", () => {
    document.body.innerHTML =
      KEYS.map((key, index) => `<div><p id="fragment-${index}">${escape(key)}</p></div>`).join("") +
      `<div><p id="lead">On the server machine run </p></div><div><p id="host">On studio</p></div>`;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    const changed = KEYS.filter((key, index) => document.getElementById(`fragment-${index}`)!.textContent !== key);
    expect(changed).toEqual([]);
    expect(document.getElementById("lead")!.textContent).toBe("On the server machine run ");
    // The template itself still reads a machine's name.
    expect(document.getElementById("host")!.textContent).toBe(translateValue(dictionaryFor(locale), "On studio", patternsFor(locale)));
    expect(document.getElementById("host")!.textContent).not.toBe("On studio");
  });
});

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
