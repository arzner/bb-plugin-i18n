// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { DICTIONARIES } from "./dictionaries/index.js";
import {
  EDITOR_PLACEHOLDERS,
  PLACEHOLDER_STYLE_ATTRIBUTE,
  buildPlaceholderCss,
  cssString,
  installPlaceholderStyle,
} from "./placeholder-style.js";
import { translateValue } from "./translate.js";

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
