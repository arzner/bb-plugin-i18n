// @vitest-environment jsdom
/**
 * The standard HTML `translate` attribute, honoured wherever
 * `data-bb-i18n-skip` is: text, hints, later renders, the user's own entries
 * and the collection of missing strings, for every language of the registry.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { TRANSLATE_NO, TRANSLATE_YES, translateValue } from "./translate.js";
import { Translator, translationOff } from "./translator.js";
import { withOverrides } from "./user-dictionary.js";

/** One of bb's strings no language translates: the window collects it. */
const UNTRANSLATED_BB_STRING = BB_STRINGS.find(
  (text) =>
    /^[A-Z][a-z]+ [a-z]+ [a-z]+$/.test(text) &&
    REGISTRY.every((code) => !Object.hasOwn(DICTIONARIES[code], text) && patternsFor(code).match(text) === null),
)!;

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

describe("the state of the translate attribute", () => {
  const at = (markup: string) => {
    document.body.innerHTML = markup;
    return translationOff(document.getElementById("x"));
  };

  it.each([
    ["no attribute anywhere", `<div><b id="x"></b></div>`, false],
    ['"no" on the element', `<b id="x" translate="no"></b>`, true],
    ['"no" on an ancestor', `<div translate="no"><p><b id="x"></b></p></div>`, true],
    ['"NO" in any case', `<div translate="No"><b id="x"></b></div>`, true],
    ['"yes" inside "no"', `<div translate="no"><p translate="yes"><b id="x"></b></p></div>`, false],
    ['"" inside "no"', `<div translate="no"><p translate=""><b id="x"></b></p></div>`, false],
    ['"no" inside "yes"', `<div translate="yes"><p translate="no"><b id="x"></b></p></div>`, true],
    ["an invalid value inside \"no\" (inherits)", `<div translate="no"><p translate="maybe"><b id="x"></b></p></div>`, true],
    ["an invalid value alone (inherits yes)", `<div translate="maybe"><b id="x"></b></div>`, false],
    ['" no " with spaces (invalid, inherits)', `<div translate=" no "><b id="x"></b></div>`, false],
  ])("%s", (_case, markup, off) => {
    expect(at(markup)).toBe(off);
  });

  it("is on for no element", () => {
    expect(translationOff(null)).toBe(false);
  });

  it("shares its value patterns with tools that read the attribute themselves", () => {
    expect(["no", "NO", "nO"].every((value) => TRANSLATE_NO.test(value))).toBe(true);
    expect(["yes", "YES", ""].every((value) => TRANSLATE_YES.test(value))).toBe(true);
    expect(["no ", "maybe", "false"].some((value) => TRANSLATE_NO.test(value) || TRANSLATE_YES.test(value))).toBe(false);
  });
});

/** Two plain labels `locale`'s dictionary translates, without context entries. */
function plainLabels(locale: DictionaryLocale): [string, string] {
  const context = contextFor(locale);
  const keys = Object.keys(DICTIONARIES[locale]).filter(
    (key) =>
      /^[A-Z][a-z]+(?: [a-z]+)?$/.test(key) &&
      context?.has(key) !== true &&
      translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null,
  );
  if (keys.length < 2) throw new Error(`no plain labels in ${locale}`);
  return [keys[0]!, keys[1]!];
}

describe.each(REGISTRY)('translate="no" in %s', (locale) => {
  const [label, other] = plainLabels(locale);
  const translated = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale));
  const l = escape(label);

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }
  const byId = (id: string) => document.getElementById(id)!;

  it("leaves the text and hints inside alone, like data-bb-i18n-skip", () => {
    start(
      `<div translate="no"><span id="text" title="${l}">${l}</span><input id="field" placeholder="${l}" aria-label="${l}"></div>` +
        `<div data-bb-i18n-skip=""><span id="skip">${l}</span></div>` +
        `<span id="outside">${l}</span>`,
    );
    expect(byId("text").textContent).toBe(label);
    expect(byId("text").getAttribute("title")).toBe(label);
    expect(byId("field").getAttribute("placeholder")).toBe(label);
    expect(byId("field").getAttribute("aria-label")).toBe(label);
    expect(byId("skip").textContent).toBe(label);
    expect(byId("outside").textContent).toBe(translated(label));
  });

  it("leaves the hints of the marked element itself alone", () => {
    start(`<button id="button" translate="no" title="${l}" aria-label="${l}">${l}</button>`);
    expect(byId("button").textContent).toBe(label);
    expect(byId("button").getAttribute("title")).toBe(label);
    expect(byId("button").getAttribute("aria-label")).toBe(label);
  });

  it("takes any case of the value", () => {
    start(`<div translate="NO"><span id="text">${l}</span></div>`);
    expect(byId("text").textContent).toBe(label);
  });

  it('translates again inside translate="yes" or translate=""', () => {
    start(
      `<div translate="no"><span id="kept">${l}</span>` +
        `<p translate="yes"><span id="yes" title="${l}">${l}</span></p>` +
        `<p translate=""><span id="empty">${l}</span></p>` +
        `<p translate="maybe"><span id="inherits">${l}</span></p></div>`,
    );
    expect(byId("kept").textContent).toBe(label);
    expect(byId("yes").textContent).toBe(translated(label));
    expect(byId("yes").getAttribute("title")).toBe(translated(label));
    expect(byId("empty").textContent).toBe(translated(label));
    expect(byId("inherits").textContent).toBe(label);
  });

  it('puts the English back into a label bb moves under translate="no", and translates it when it moves out', async () => {
    start(
      `<div id="host" translate="no"></div><p id="home"><span id="moving" title="${l}">${l}</span></p>` +
        `<span id="marker">${escape(other)}</span>`,
    );
    const moving = byId("moving");
    expect(moving.textContent).toBe(translated(label));
    expect(moving.getAttribute("title")).toBe(translated(label));

    byId("host").append(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(label));
    expect(moving.getAttribute("title")).toBe(label);

    byId("home").append(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(translated(label)));
    expect(moving.getAttribute("title")).toBe(translated(label));
  });

  it('puts the English back into a label moved under translate="no" with a translate="yes" further in', async () => {
    start(
      `<div id="host" translate="no"><p translate="yes"><span id="inner">${l}</span></p></div>` +
        `<p><span id="moving" title="${l}">${l}</span></p>`,
    );
    const moving = byId("moving");
    expect(moving.textContent).toBe(translated(label));
    byId("host").append(moving);
    await vi.waitFor(() => expect(moving.textContent).toBe(label));
    expect(moving.getAttribute("title")).toBe(label);
    expect(byId("inner").textContent).toBe(translated(label));
  });

  it("leaves later renders inside alone and translates those inside a translate=\"yes\"", async () => {
    start(`<div id="host" translate="no"></div><span id="marker">${escape(other)}</span>`);
    const kept = document.createElement("span");
    kept.textContent = label;
    const again = document.createElement("span");
    again.setAttribute("translate", "yes");
    again.textContent = label;
    byId("host").append(kept, again);
    await vi.waitFor(() => expect(again.textContent).toBe(translated(label)));
    expect(kept.textContent).toBe(label);
  });

  it("keeps the user's own entries out", () => {
    start(`<div translate="no"><span id="text">${l}</span></div><span id="outside">${l}</span>`, {
      dictionary: withOverrides(dictionaryFor(locale), { [label]: "Mine" }),
    });
    expect(byId("text").textContent).toBe(label);
    expect(byId("outside").textContent).toBe("Mine");
  });

  it("does not collect what it leaves alone as missing", () => {
    const instance = start(`<div translate="no"><span>${UNTRANSLATED_BB_STRING}</span></div>`, {
      collectMissing: true,
    });
    expect(instance.missingStrings()).toEqual([]);
  });

  it("puts nothing back on stop, since nothing inside changed", () => {
    const instance = start(`<div translate="no"><span id="text">${l}</span></div><span id="outside">${l}</span>`);
    instance.stop();
    translator = null;
    expect(byId("text").textContent).toBe(label);
    expect(byId("outside").textContent).toBe(label);
  });
});
