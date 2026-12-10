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
import type { TitleEntry, TitleLocation } from "./titles.js";
import { normalizeKey } from "./translate.js";

const file = (locale: string) =>
  join(dirname(fileURLToPath(import.meta.url)), "..", "dict", locale, "titles.json");

/**
 * An address on the screen an entry names: a value for every `:param`, and
 * the search its query asks for.
 */
const screenOf = ({ path, query }: Pick<TitleEntry, "path" | "query">): TitleLocation => {
  const pathname = path.replace(/\/\*$/, "").replace(/:[A-Za-z0-9]+/g, (param) => `${param.slice(1)}-1`) || "/";
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query ?? {})) if (value !== null) search.set(name, value);
  return { pathname, search: search.size > 0 ? `?${search}` : "" };
};

/** Screens whose title is user content: a thread's, a project's, a plugin panel's. */
const USER_CONTENT_SCREENS = [
  "/threads/thr_1",
  "/THREADS/thr_1",
  "/projects/prj_1",
  "/projects/prj_1/threads/thr_1",
  "/Projects/prj_1/Threads/thr_1",
  "/plugins/tasks/tasks",
  "/plugins/i18n/settings",
];

/**
 * Names bb may put where a template has `{name}`: a plugin, a skill, a
 * label-like word, a name with a no-break space, an automation's long name.
 */
const NAMES = ["Interface Language", "my-skill", "Settings", "Browse", "Daily\u00a0digest", "Daily digest\u00a0", "Weekly report ".repeat(14).trim()];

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
    const raw = JSON.parse(readFileSync(file(locale), "utf8")) as Pick<TitleEntry, "en" | "path" | "query">[];
    expect(entries.map(({ en, path, query }) => [en, path, query])).toEqual(
      raw.map(({ en, path, query }) => [normalizeKey(en), path, query]),
    );
  });

  it("compile, every one of them", () => {
    expect(rules?.size ?? 0).toBe(entries.length);
  });

  it("are translations, not the English title", () => {
    for (const entry of entries) expect(entry.text, entry.en).not.toBe(entry.en);
  });

  it("translate their title on the screen they name, a name as bb wrote it", () => {
    for (const entry of entries) {
      const where = screenOf(entry);
      if (!/\{(?:n|name)\d*\}/.test(entry.en)) {
        expect(rules!.translate(entry.en, where), `${entry.en} on ${where.pathname}`).toBe(entry.text);
        continue;
      }
      for (const name of NAMES) {
        const translated = rules!.translate(fill(entry.en, name), where);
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
      const where = screenOf(entry);
      const below = `${where.pathname}/Browse`.replace(/^\/\//, "/");
      expect(rules!.translate(entry.en, { ...where, pathname: below }), `${entry.en} on ${below}`).not.toBe(entry.text);
    }
  });

  it("translate on their screen in any case, as bb's router reads it", () => {
    for (const entry of entries.filter(({ en }) => !en.includes("{"))) {
      const where = screenOf(entry);
      const upper = { ...where, pathname: where.pathname.toUpperCase() };
      expect(rules!.translate(entry.en, upper), `${entry.en} on ${upper.pathname}`).toBe(entry.text);
    }
  });

  it("hold a template on its own screen, not on the screens below", () => {
    // Below an automation (…/history) bb lists the automations: "Installed ·
    // Automations" there is the list, not an automation named "Installed".
    for (const entry of entries.filter(({ en, path }) => en.includes("{") && !path.endsWith("/*"))) {
      const where = screenOf(entry);
      const below = { ...where, pathname: `${where.pathname}/history` };
      expect(rules!.translate(fill(entry.en, "Installed"), below), `${entry.en} on ${below.pathname}`).toBeNull();
    }
  });

  it("leave a title alone where a search parameter they rule out is set", () => {
    // ?shelf= on the catalogs: bb puts the name of a collection first, and a
    // collection may be named like a view ("Installed").
    for (const entry of entries) {
      const where = screenOf(entry);
      for (const [name, value] of Object.entries(entry.query ?? {})) {
        if (value !== null) continue;
        const search = `${where.search === "" ? "?" : `${where.search}&`}${name}=collection:installed`;
        expect(rules!.translate(fill(entry.en, "Installed"), { ...where, search }), `${entry.en} with ${search}`).toBeNull();
      }
    }
  });

  it("keep a name that reads like an exact title out of the exact entry", () => {
    // A plugin, skill or automation named like the first part of an exact
    // title ("Browse") is on a screen of its own, where only the template
    // with {name} holds.
    for (const template of entries.filter((entry) => entry.en.startsWith("{name} · "))) {
      const where = screenOf(template);
      const suffix = template.en.slice("{name}".length);
      for (const exact of entries.filter((entry) => entry.en.endsWith(suffix) && !entry.en.includes("{"))) {
        const name = exact.en.slice(0, -suffix.length);
        expect(rules!.translate(exact.en, where), `${exact.en} on ${where.pathname}`).toContain(name);
      }
    }
  });
});
