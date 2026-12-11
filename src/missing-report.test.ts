import { describe, expect, it } from "vitest";

import { LOCALES } from "./locale.js";
import {
  issueBody,
  issueTitle,
  issueUrl,
  isPattern,
  MAX_ISSUE_URL_LENGTH,
  missingTemplate,
  type MissingReport,
} from "./missing-report.js";
import { PLUGIN_VERSION, REPOSITORY_URL } from "./plugin-info.js";
import packageJson from "../package.json";

const REPO = "https://github.com/arzner/bb-plugin-i18n";

function decode(url: string): { title: string; body: string } {
  const parsed = new URL(url);
  expect(`${parsed.origin}${parsed.pathname}`).toBe(`${REPO}/issues/new`);
  return {
    title: parsed.searchParams.get("title") ?? "",
    body: parsed.searchParams.get("body") ?? "",
  };
}

/** The JSON block of an issue body, parsed. */
function jsonOf(body: string): unknown {
  const match = /^(`{3,})json\n([\s\S]*?)\n\1$/m.exec(body);
  expect(match).not.toBeNull();
  return JSON.parse(match![2]!);
}

describe("plugin facts", () => {
  it("come from package.json", () => {
    expect(PLUGIN_VERSION).toBe(packageJson.version);
    expect(REPOSITORY_URL).toBe(REPO);
  });
});

describe.each(LOCALES)("the report of untranslated strings in %s", (locale) => {
  const texts = ["Merge base", "Run `bb i18n missing` to see them.", 'Say "hi" & <go>'];
  const report = (over: Partial<MissingReport> = {}): MissingReport => ({
    locale,
    texts,
    total: texts.length,
    bbVersion: "0.60.1",
    pluginVersion: "9.9.9",
    ...over,
  });

  it("copies a core.json template: English text, empty translation, in order", () => {
    const template = missingTemplate(locale, texts);
    const entries = JSON.parse(template) as Record<string, string>[];
    expect(entries).toEqual(texts.map((en) => ({ en, [locale]: "" })));
    for (const entry of entries) expect(Object.keys(entry)).toEqual(["en", locale]);
    // The layout of dict/<lang>/core.json.
    expect(template.split("\n")[1]).toBe("  {");
    expect(template.split("\n")[2]).toBe(`    "en": "Merge base",`);
  });

  it("is an empty array without strings", () => {
    expect(JSON.parse(missingTemplate(locale, []))).toEqual([]);
  });

  it("prefills an issue with the versions, the locale and every string", () => {
    const { url, included } = issueUrl(REPO, report());
    expect(included).toBe(texts.length);
    const { title, body } = decode(url);
    expect(title).toBe(issueTitle(locale));
    expect(title).toContain(locale);
    expect(body).toContain("- bb: 0.60.1");
    expect(body).toContain("- Plugin: 9.9.9");
    expect(body).toContain(`- Locale: ${locale}`);
    expect(body).toContain(`dict/${locale}/core.json`);
    expect(jsonOf(body)).toEqual(texts.map((en) => ({ en, [locale]: "" })));
    expect(body).not.toContain("left out");
    expect(url).not.toContain("+");
  });

  it("puts templates apart, for patterns.json", () => {
    const mixed = ["Merge base", "Collapse {name} section", "{n} ahead of {name}"];
    const body = issueBody(report({ texts: mixed, total: mixed.length }), mixed.length);
    const blocks = [...body.matchAll(/^For `dict\/[^/]+\/([a-z]+\.json)`:\n\n(`{3,})json\n([\s\S]*?)\n\2$/gm)].map(
      (match) => [match[1], JSON.parse(match[3]!)],
    );
    expect(blocks).toEqual([
      ["core.json", [{ en: "Merge base", [locale]: "" }]],
      [
        "patterns.json",
        [
          { en: "Collapse {name} section", [locale]: "" },
          { en: "{n} ahead of {name}", [locale]: "" },
        ],
      ],
    ]);
    expect(isPattern("Collapse {name} section")).toBe(true);
    expect(isPattern("Use {braces} like this")).toBe(true);
    expect(isPattern("Merge base")).toBe(false);
  });

  it("says when bb's version is unknown", () => {
    expect(decode(issueUrl(REPO, report({ bbVersion: null })).url).body).toContain("- bb: unknown");
  });

  it("fences the JSON so backticks inside cannot close it", () => {
    const body = issueBody(report({ texts: ["Use ``` fences"], total: 1 }), 1);
    expect(body).toContain("````json\n");
    expect(jsonOf(body)).toEqual([{ en: "Use ``` fences", [locale]: "" }]);
  });

  it("cuts the list to fit the link and says how many are left out", () => {
    const many = Array.from({ length: 400 }, (_, index) => `Untranslated label number ${"x".repeat(index % 30)} ${index}`);
    const { url, included } = issueUrl(REPO, report({ texts: many, total: 1234 }));
    expect(url.length).toBeLessThanOrEqual(MAX_ISSUE_URL_LENGTH);
    expect(included).toBeGreaterThan(10);
    expect(included).toBeLessThan(many.length);
    const { body } = decode(url);
    // The most frequent ones, in order.
    expect(jsonOf(body)).toEqual(many.slice(0, included).map((en) => ({ en, [locale]: "" })));
    expect(body).toContain(`${1234 - included} less frequent strings are left out`);
    // One more would not have fit.
    expect(issueUrl(REPO, report({ texts: many.slice(0, included + 1), total: 1234 }), MAX_ISSUE_URL_LENGTH).included).toBe(
      included,
    );
  });

  it("keeps every string when the whole list fits, even if a cut one with its note would not", () => {
    const many = Array.from({ length: 60 }, (_, index) => `Untranslated label ${index}`);
    const full = issueUrl(REPO, report({ texts: many, total: many.length }), 100_000);
    expect(full.included).toBe(many.length);
    const exact = issueUrl(REPO, report({ texts: many, total: many.length }), full.url.length);
    expect(exact.included).toBe(many.length);
    expect(exact.url).toBe(full.url);
  });

  it("counts strings beyond the fetched ones as left out", () => {
    const { url, included } = issueUrl(REPO, report({ total: 4 }));
    expect(included).toBe(texts.length);
    expect(decode(url).body).toContain("1 less frequent string is left out");
  });

  it("still links to an issue when not even one string fits", () => {
    const { url, included } = issueUrl(REPO, report(), 10);
    expect(included).toBe(0);
    expect(decode(url).body).toContain(`${texts.length} less frequent strings are left out`);
  });
});
