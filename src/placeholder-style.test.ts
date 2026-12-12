// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES, PATTERNS } from "./dictionaries/index.js";
import { dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import {
  EDITOR_PLACEHOLDERS,
  PLACEHOLDER_KEPT_SELECTOR,
  PLACEHOLDER_STYLE_ATTRIBUTE,
  buildPlaceholderCss,
  cssString,
  installPlaceholderStyle,
} from "./placeholder-style.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

const DICT: Record<string, string> = {
  "Ask anything.": "Frag irgendwas.",
  "Ask a follow-up": "Nachfrage stellen",
};

const translate = (english: string) => translateValue(DICT, english);

describe("cssString", () => {
  it("quotes plain text", () => {
    expect(cssString("Frag irgendwas.")).toBe('"Frag irgendwas."');
  });

  it("escapes quotes and backslashes", () => {
    expect(cssString('Say "hi" \\ now')).toBe('"Say \\"hi\\" \\\\ now"');
  });

  it("turns newlines, control characters and angle brackets into hex escapes", () => {
    expect(cssString("a\nb")).toBe('"a\\a b"');
    expect(cssString("</style>")).toBe('"\\3c /style\\3e "');
    expect(cssString("\u0000")).toBe('"\\0 "');
  });

  it("keeps non-Latin text as is", () => {
    expect(cssString("Спроси о чём угодно.")).toBe('"Спроси о чём угодно."');
  });
});

describe("buildPlaceholderCss", () => {
  it("replaces content for a known placeholder of a Tiptap paragraph", () => {
    const css = buildPlaceholderCss(["Ask anything."], translate);
    expect(css).toContain(
      ':is(.ProseMirror,.tiptap) p.is-empty.is-editor-empty:first-child[data-placeholder="Ask anything."]::before{content:"Frag irgendwas."}',
    );
  });

  it("mirrors the collapsed follow-up composer rule keyed by bb's CSS variable", () => {
    const css = buildPlaceholderCss(["Ask a follow-up"], translate);
    expect(css).toContain(
      "@container follow-up-composer style(--follow-up-composer-container-compact:true){",
    );
    expect(css).toContain(
      '[data-promptbox][data-promptbox-collapsed]:not([data-promptbox-voice-active])' +
        '[style*="--promptbox-container-compact-placeholder: \\"Ask a follow-up\\""] ' +
        "[data-promptbox-editor-content] .ProseMirror p.is-editor-empty:first-child::before" +
        '{content:"Nachfrage stellen"}',
    );
  });

  it("emits nothing for an untranslated placeholder", () => {
    expect(buildPlaceholderCss(["Unknown hint"], translate)).toBe("");
  });

  it("escapes a hostile translation", () => {
    const css = buildPlaceholderCss(["Ask anything."], () => '"}body{display:none}');
    expect(css).toContain('{content:"\\"}body{display:none}"}');
    // The value stays inside one string: exactly one rule per selector.
    expect(css.split("\n").filter((line) => line.includes("display:none"))).toHaveLength(2);
  });

  it("gives a found value a rule that leaves out where bb's English stays, and no compact rule", () => {
    const css = buildPlaceholderCss(["Ask anything."], translate, ["Ask a follow-up"]);
    expect(css).toContain(
      `:is(.ProseMirror,.tiptap):not(:is(${PLACEHOLDER_KEPT_SELECTOR}) *) p.is-empty.is-editor-empty:first-child` +
        '[data-placeholder="Ask a follow-up"]::before{content:"Nachfrage stellen"}',
    );
    expect(css).not.toContain('placeholder: \\"Ask a follow-up');
    expect(css).toContain('[data-placeholder="Ask anything."]::before{content:"Frag irgendwas."}');
  });

  it("covers every editor placeholder bb 0.50.1 and 0.52.0 use, in every language", () => {
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      const missing = EDITOR_PLACEHOLDERS.filter(
        (english) => translateValue(dictionary, english) === null,
      );
      expect(missing, locale).toEqual([]);
    }
  });
});

describe("installPlaceholderStyle", () => {
  it("adds one style element and removes it again", () => {
    const remove = installPlaceholderStyle(document, "p{}");
    const styles = document.querySelectorAll(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`);
    expect(styles).toHaveLength(1);
    expect(styles[0]?.textContent).toBe("p{}");
    remove();
    expect(document.querySelector(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`)).toBeNull();
  });

  it("replaces a stale stylesheet instead of stacking", () => {
    installPlaceholderStyle(document, "a{}");
    const remove = installPlaceholderStyle(document, "b{}");
    const styles = document.querySelectorAll(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`);
    expect(styles).toHaveLength(1);
    expect(styles[0]?.textContent).toBe("b{}");
    remove();
  });

  it("adds nothing for empty CSS", () => {
    installPlaceholderStyle(document, "")();
    expect(document.querySelector(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`)).toBeNull();
  });
});

/**
 * bb 0.52's Bulk reply (built-in plugin `bulk-reply`) passes its Tiptap
 * editor `Write a follow-up for all ${n} threads` with two threads selected
 * or more (#140).
 */
describe("the Bulk reply placeholder with a number (#140)", () => {
  const TEMPLATE = "Write a follow-up for all {n} threads";
  const languages = REGISTRY.filter((locale) => PATTERNS[locale].some((entry) => entry.en === TEMPLATE));

  it("has a template in every language", () => {
    expect(languages).toEqual(REGISTRY);
  });

  describe.each(languages)("in %s", (locale) => {
    let translator: Translator | null = null;
    afterEach(() => {
      translator?.stop();
      translator = null;
      document.body.innerHTML = "";
    });

    it("gets a rule for 2 and for 5 threads, and the editor keeps bb's value", () => {
      document.body.innerHTML =
        `<div role="dialog"><div class="tiptap ProseMirror" contenteditable="true" translate="no">` +
        `<p class="is-empty is-editor-empty" data-placeholder="Write a follow-up for all 2 threads"><br></p>` +
        `</div></div>`;
      const paragraph = document.querySelector("p")!;
      translator = new Translator({ dictionary: dictionaryFor(locale), templates: patternsFor(locale), root: document.body });
      translator.start();
      paragraph.setAttribute("data-placeholder", "Write a follow-up for all 5 threads");
      translator.flush();

      const css = document.querySelector(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`)?.textContent ?? "";
      for (const count of ["2", "5"]) {
        const english = `Write a follow-up for all ${count} threads`;
        const translated = translateValue(DICTIONARIES[locale], english, patternsFor(locale));
        expect(translated, english).not.toBeNull();
        expect(translated).toContain(count);
        expect(translated).not.toBe(english);
        expect(css).toContain(
          `:is(.ProseMirror,.tiptap):not(:is(${PLACEHOLDER_KEPT_SELECTOR}) *) p.is-empty.is-editor-empty:first-child` +
            `[data-placeholder=${cssString(english)}]::before{content:${cssString(translated!)}}`,
        );
      }
      expect(paragraph.getAttribute("data-placeholder")).toBe("Write a follow-up for all 5 threads");
    });
  });

  it("reads as expected in Russian and German", () => {
    const translate = (locale: "ru" | "de", english: string) =>
      translateValue(DICTIONARIES[locale], english, patternsFor(locale));
    expect(translate("ru", "Write a follow-up for all 2 threads")).toBe("Напиши уточнение для всех тредов (2)");
    expect(translate("de", "Write a follow-up for all 5 threads")).toBe("Nachfrage an alle 5 Threads schreiben");
  });
});
