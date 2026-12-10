/**
 * The shipped window title entries of every language of the registry: each
 * is dict/<lang>/titles.json as the build reads it, compiles, translates its
 * title on the screen its path names, keeps a name as bb wrote it, and never
 * touches a title on a screen whose title is user content. A language without
 * titles.json keeps every title English.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { TITLES } from "./dictionaries/index.js";
import { REGISTRY, titlesFor } from "./engine.js";
import { normalizeKey } from "./translate.js";
import { USER_CONTENT_SCREENS } from "./titles.js";

const file = (locale: string) =>
  join(dirname(fileURLToPath(import.meta.url)), "..", "dict", locale, "titles.json");

/** An address on the screen of a route pattern: a value for every `:param`. */
const screenOf = (path: string) =>
  path.replace(/\/\*$/, "").replace(/:[A-Za-z0-9]+/g, (param) => `${param.slice(1)}-1`) || "/";

/** Names bb may put where a template has `{name}`: a plugin, a skill, a label-like word. */
const NAMES = ["Interface Language", "my-skill", "Settings", "Browse"];

/** The English title with every placeholder filled. */
const fill = (en: string, name: string) =>
  en.split("|")[0]!.replace(/\{name\d*\}/g, name).replace(/\{n\d*\}/g, "3");

describe.each(REGISTRY)("window titles of %s", (locale) => {
  const entries = TITLES[locale];
  const rules = titlesFor(locale);

  it("are dict/<lang>/titles.json as the build reads it, or none without the file", () => {
    if (!existsSync(file(locale))) {
      expect(entries).toEqual([]);
      expect(rules).toBeNull();
      return;
    }
    const raw = JSON.parse(readFileSync(file(locale), "utf8")) as { en: string; path: string }[];
    expect(entries.map(({ en, path }) => [en, path])).toEqual(raw.map(({ en, path }) => [normalizeKey(en), path]));
  });

  it("compile, every one of them", () => {
    expect(rules?.size ?? 0).toBe(entries.length);
  });

  it("are translations, not the English title", () => {
    for (const entry of entries) expect(entry.text, entry.en).not.toBe(entry.en);
  });

  it("translate their title on the screen they name, a name as bb wrote it", () => {
    for (const entry of entries) {
      const pathname = screenOf(entry.path);
      if (!/\{(?:n|name)\d*\}/.test(entry.en)) {
        expect(rules!.translate(entry.en, { pathname }), `${entry.en} on ${pathname}`).toBe(entry.text);
        continue;
      }
      for (const name of NAMES) {
        const translated = rules!.translate(fill(entry.en, name), { pathname });
        expect(translated, `${entry.en} with ${name}`).not.toBeNull();
        expect(translated, `${entry.en} with ${name}`).toContain(name);
      }
    }
  });

  it("leave every title alone on a thread's, a project's and a plugin panel's screen", () => {
    for (const entry of entries) {
      for (const pathname of USER_CONTENT_SCREENS) {
        for (const name of NAMES) {
          expect(rules!.translate(fill(entry.en, name), { pathname }), `${entry.en} on ${pathname}`).toBeNull();
        }
      }
    }
  });

  it("hold an exact title on its own screen, not on the screens below", () => {
    for (const entry of entries.filter(({ en, path }) => !en.includes("{") && !path.endsWith("/*"))) {
      const below = `${screenOf(entry.path)}/Browse`.replace(/^\/\//, "/");
      expect(rules!.translate(entry.en, { pathname: below }), `${entry.en} on ${below}`).not.toBe(entry.text);
    }
  });

  it("keep a name that reads like an exact title out of the exact entry", () => {
    // A plugin, skill or automation named like the first part of an exact
    // title ("Browse") is on a screen of its own, where only the template
    // with {name} holds.
    for (const template of entries.filter((entry) => entry.en.startsWith("{name} · "))) {
      const pathname = screenOf(template.path);
      const suffix = template.en.slice("{name}".length);
      for (const exact of entries.filter((entry) => entry.en.endsWith(suffix) && !entry.en.includes("{"))) {
        const name = exact.en.slice(0, -suffix.length);
        expect(rules!.translate(exact.en, { pathname }), `${exact.en} on ${pathname}`).toContain(name);
      }
    }
  });
});
