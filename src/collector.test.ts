import { describe, expect, it } from "vitest";

import { bbStrings, collectorFor, templatesOf } from "./collection.js";
import { Collector, isTemplate, NAME_TEMPLATES, templateOf } from "./collector.js";
import { BB_STRINGS } from "./dictionaries/bb-strings.js";
import { DICTIONARIES, PATTERNS } from "./dictionaries/index.js";
import { patternsFor, REGISTRY } from "./engine.js";
import { NATIVE_NAMES } from "./locale.js";
import { messagesFor } from "./messages.js";
import { placeholdersOf } from "./patterns.js";
import { TRAILING_PUNCTUATION } from "./translate.js";
import EXCLUDED from "../dict/exclude.json";

/** Synthetic user content: none of it may ever be stored. */
const SECTION = "terraform-provider-netbird";
const THREAD = "Coordinator: terraform-provider-netbird";
const EMAIL = "jane.doe@example.com";
const USER = "jdoe-dev";

/** Whether some language translates `text` (its key, its key without a mark, a template). */
const translatedSomewhere = (text: string) => {
  const base = TRAILING_PUNCTUATION.exec(text)?.[1];
  return REGISTRY.some(
    (locale) =>
      Object.hasOwn(DICTIONARIES[locale], text) ||
      (base !== undefined && Object.hasOwn(DICTIONARIES[locale], base)) ||
      patternsFor(locale).match(text) !== null,
  );
};

/** bb's strings no language translates: the collection keeps them as they are. */
const UNTRANSLATED = BB_STRINGS.filter(
  (text) => text.length <= 60 && !/[.:!?…]$/.test(text) && !translatedSomewhere(text),
).slice(0, 200);

describe.each(REGISTRY)("collection of untranslated strings, %s", (locale) => {
  const collector = collectorFor(locale);

  it("keeps bb's strings the language lacks, as they are", () => {
    for (const text of UNTRANSLATED) expect(collector.normalize(text), text).toBe(text);
    // A mark bb does not write may be a name's ("Accent!", a thread): the string alone.
    expect(collector.normalize(`${UNTRANSLATED[0]}:`)).toBe(UNTRANSLATED[0]);
    expect(collector.normalize(`${UNTRANSLATED[0]}!`)).toBe(UNTRANSLATED[0]);
  });

  it("keeps none of the language's own keys: they are translated", () => {
    for (const key of Object.keys(DICTIONARIES[locale]).slice(0, 200)) expect(collector.normalize(key), key).toBeNull();
  });

  it("stores a label bb builds from a name as its template, unless the language translates it", () => {
    const cases: [string, string][] = [
      [`Collapse ${SECTION} section`, "Collapse {name} section"],
      ["Collapse Acme Clients section", "Collapse {name} section"],
      ["Collapse release-2 section", "Collapse {name} section"],
      [`New thread in ${SECTION} section`, "New thread in {name} section"],
      [`Collapse ${THREAD} threads`, "Collapse {name} threads"],
      [`Show threads under ${THREAD}`, "Show threads under {name}"],
      [`${USER}'s GitHub avatar`, "{name}'s GitHub avatar"],
      [`Signed in as ${EMAIL}`, "Signed in as {name}"],
      [`Signed in as Jane Doe (@${USER})`, "Signed in as {name}"],
      ["Open Fix the login bug", "Open {name}"],
    ];
    for (const [raw, template] of cases) {
      const translated = patternsFor(locale).match(raw) !== null;
      expect(collector.normalize(raw), raw).toBe(translated ? null : template);
    }
  });

  it("drops every string that is neither bb's nor one of bb's templates", () => {
    for (const raw of [
      SECTION,
      THREAD,
      "Release notes for Windrush",
      "Project Windrush",
      EMAIL,
      `Codex ${EMAIL}`,
      'Codex "Rue North"@localhost',
      "Mention merlin in a review",
      "Fix the login bug",
      "Plugin de idioma activo",
    ]) {
      expect(collector.normalize(raw), raw).toBeNull();
    }
  });

  it("keeps no dictionary key outside bb's snapshot as it is: some hold a name", () => {
    // Keys some languages once had, captured with a project's, a branch's
    // and a machine's name (#125, #165): each is a template of bb's.
    for (const [raw, template] of [
      ["Project: BB", "Project: {name}"],
      ["Copy branch name: master", "Copy branch name: {name}"],
      ["Even with master", "Even with {name}"],
      ["Even with main", "Even with {name}"],
      ["Current: master", "Current: {name}"],
      ["Dubai-PC is offline", "{name} is offline"],
    ]) {
      const translated = Object.hasOwn(DICTIONARIES[locale], raw) || patternsFor(locale).match(raw) !== null;
      expect(collector.normalize(raw), raw).toBe(translated ? null : template);
    }
  });

  it("translates the labels around a branch's or a machine's name, so none is collected (#165)", () => {
    for (const raw of [
      "Copy branch name: master",
      "Current: feature/login",
      "Even with main",
      "2 ahead of main",
      "Dubai-PC is offline",
      "Dubai-PC is offline.",
    ]) {
      expect(Object.hasOwn(DICTIONARIES[locale], raw), raw).toBe(false);
      expect(patternsFor(locale).match(raw), raw).not.toBeNull();
      expect(collector.normalize(raw), raw).toBeNull();
    }
  });

  it("drops what the language translates, also as a stored template or with a mark", () => {
    for (const entry of PATTERNS[locale]) {
      for (const template of entry.en.split("|").map((value) => value.trim())) {
        expect(collector.normalize(template), template).toBeNull();
        // A name longer than the language's templates take: still its template.
        if (template.includes("{name}") && !/\{n\d*\}/.test(template)) {
          const raw = template.replace(/\{name\d*\}/g, "x".repeat(150));
          expect(collector.normalize(raw), raw).toBeNull();
        }
      }
    }
    // A long name and a template that fits it too ("{name} section").
    if (templatesOf(locale).has("On {name}")) expect(collector.normalize(`On ${"a".repeat(70)} section`)).toBeNull();
    const key = Object.keys(DICTIONARIES[locale]).find((text) => /[A-Za-z]$/.test(text))!;
    expect(collector.normalize(`${key}:`)).toBeNull();
  });

  it("drops the fragments every language keeps English", () => {
    for (const { en } of EXCLUDED) expect(collector.normalize(en), en).toBeNull();
  });

  it("drops the plugin's own status line in every language", () => {
    for (const shown of REGISTRY) {
      const line = messagesFor(shown).languageSet(NATIVE_NAMES[shown]);
      expect(collector.normalize(line), shown).toBeNull();
    }
  });

  it("keeps a template stored earlier, unless the language translates it by now", () => {
    for (const template of NAME_TEMPLATES) {
      // A count too: "{n} ahead of {name}" reads "3 ahead of acme-prod-7".
      const sample = template.replace("{name}", "acme-prod-7").replace(/\{n\d*\}/g, "3");
      const expected = patternsFor(locale).match(sample) === null ? template : null;
      expect(collector.normalize(template), template).toBe(expected);
    }
  });

  it("is idempotent: what it stores, it stores again as it is", () => {
    const raws = [
      ...UNTRANSLATED.slice(0, 50),
      ...UNTRANSLATED.slice(0, 50).map((text) => `${text}!`),
      `Collapse ${SECTION} section`,
      `${USER}'s GitHub avatar`,
      `Collapse ${"x".repeat(150)} ${"y".repeat(58)} section`,
      // bb's strings with a mark that a template of the language may translate.
      ...BB_STRINGS.filter((text) => /\d/.test(text)).map((text) => `${text}!`),
      ...BB_STRINGS.filter((text) => /\d/.test(text)),
      "1 warm worktree!",
    ];
    for (const raw of raws) {
      const stored = collector.normalize(raw);
      if (stored !== null) expect(collector.normalize(stored), raw).toBe(stored);
    }
  });
});

describe("templates", () => {
  it("each hold a name, and are stored as themselves", () => {
    const collector = new Collector({ strings: new Set() });
    for (const template of NAME_TEMPLATES) {
      expect(placeholdersOf(template), template).toContain("name");
      expect(isTemplate(template), template).toBe(true);
      expect(collector.normalize(template), template).toBe(template);
    }
  });

  it("include every template of every language's patterns", () => {
    for (const locale of REGISTRY) {
      for (const entry of PATTERNS[locale]) {
        for (const alternative of entry.en.split("|").map((value) => value.trim())) {
          const fill = (name: string) =>
            alternative
              .replace(/\{name\d*\}/g, name)
              .replace(/\{n\d*\}/g, "3")
              .replace(/\{list\d*\}/g, "2 files, 1 search");
          // A template that holds a name four times (the old server copy's note, #273) is read up to the
          // 240 characters of a label: short names fill it there.
          const long = fill("acme-prod-7");
          const sample = long.length > 240 ? fill("qa") : long;
          expect(templateOf(sample), alternative).not.toBeNull();
          expect(isTemplate(alternative), alternative).toBe(true);
        }
      }
    }
  });

  it("never swallow one of bb's strings", () => {
    const collector = new Collector({ strings: bbStrings() });
    // bb writes these as they are; "{name} section" and "Open {name}" would match them.
    for (const text of ["Create section", "Open in new window"].filter((value) => bbStrings().has(value))) {
      expect(collector.normalize(text)).toBe(text);
    }
    expect(bbStrings().has("Create section")).toBe(true);
  });

  it("take a name as long as the translator's templates do, up to a whole label", () => {
    expect(templateOf(`Collapse ${"x".repeat(201)} section`)).toBe("Collapse {name} section");
    expect(templateOf(`Collapse ${"x".repeat(223)} section`)).toBe("Collapse {name} section");
    // Longer than a label may be: no template, whole.
    expect(templateOf(`Collapse ${"x".repeat(224)} section`)).toBeNull();
  });
});

describe("bb's strings", () => {
  it("are the snapshot, without the fragments every language keeps English", () => {
    expect(bbStrings().size).toBe(BB_STRINGS.length);
    for (const { en } of EXCLUDED) expect(bbStrings().has(en), en).toBe(false);
    // Strings judged not to reach the screen stay: one collected did.
    expect(bbStrings().has("Mac/Linux")).toBe(true);
  });

  it("are the only strings kept as they are: a dictionary key outside them is a template or nothing", () => {
    const collector = new Collector({ strings: bbStrings() });
    const keys = new Set(REGISTRY.flatMap((locale) => Object.keys(DICTIONARIES[locale])));
    for (const key of keys) {
      if (bbStrings().has(key)) continue;
      const stored = collector.normalize(key);
      if (stored === null) continue;
      // One of bb's strings without the key's mark ("App links:"), or a template.
      expect(isTemplate(stored) || bbStrings().has(stored), key).toBe(true);
    }
  });
});
