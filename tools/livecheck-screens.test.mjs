import { runInNewContext } from "node:vm";

import { describe, expect, it } from "vitest";

import { TRAILING_PUNCTUATION } from "../src/translate.ts";
import {
  DEFAULT_ROUTES,
  countsAsEnglish,
  isClipped,
  pageScript,
  screenRoutes,
  slug,
  templateSources,
  translatedMatcher,
} from "./livecheck-screens.mjs";

describe("screenRoutes", () => {
  it("checks every default route when none is given", () => {
    const routes = screenRoutes([]);
    expect(routes).toEqual(DEFAULT_ROUTES);
    expect(routes).toHaveLength(20);
    expect(routes).toContain("/settings/plugins/i18n");
  });

  it("checks only the routes given, in their order", () => {
    expect(screenRoutes(["/automations", "/"])).toEqual(["/automations", "/"]);
  });

  it("gives every default route its own screen name", () => {
    const names = DEFAULT_ROUTES.map(slug);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("slug", () => {
  it("names a screen after its route", () => {
    expect(slug("/")).toBe("home");
    expect(slug("/settings/appearance")).toBe("settings_appearance");
    expect(slug("/extensions/plugins?view=installed")).toBe("extensions_plugins_view_installed");
    expect(slug("/threads/thr_ab12")).toBe("threads_thr_ab12");
  });
});

describe("templateSources", () => {
  const regexes = (text) => templateSources([{ en: "?", text }]).map((source) => new RegExp(source));

  it("turns every plural form into an anchored regex", () => {
    const [one, many] = regexes("{n} Projekt|{n} Projekte");
    expect(one.test("1 Projekt")).toBe(true);
    expect(many.test("1.234 Projekte")).toBe(true);
    expect(many.test("12 Projekte mehr")).toBe(false);
    expect(one.test("x Projekt")).toBe(false);
  });

  it("lets a name slot take a name of up to 64 characters", () => {
    const [regex] = regexes("Auf {name}");
    expect(regex.test("Auf my-laptop")).toBe(true);
    expect(regex.test(`Auf ${"x".repeat(64)}`)).toBe(true);
    expect(regex.test(`Auf ${"x".repeat(65)}`)).toBe(false);
    expect(regex.test("Auf  ")).toBe(false);
  });

  it("escapes the text around the slots", () => {
    const [regex] = regexes("{n2} (von {n}) Dateien?");
    expect(regex.test("2 (von 3) Dateien?")).toBe(true);
    expect(regex.test("2 xvon 3) Dateien")).toBe(false);
  });
});

describe("translatedMatcher", () => {
  const translated = translatedMatcher({
    list: ["Einstellungen", "设置", "关"],
    punctuation: TRAILING_PUNCTUATION.source,
    sources: templateSources([{ en: "{n} project|{n} projects", text: "{n} Projekt|{n} Projekte" }]),
  });

  it("knows dictionary values, with a trailing mark too", () => {
    expect(translated("Einstellungen")).toBe(true);
    expect(translated("Einstellungen:")).toBe(true);
    expect(translated("Einstellungen...")).toBe(true);
    expect(translated("设置：")).toBe(true);
    expect(translated("关")).toBe(true);
  });

  it("knows template output", () => {
    expect(translated("12 Projekte")).toBe(true);
  });

  it("does not take English or partial text for a translation", () => {
    expect(translated("Settings")).toBe(false);
    expect(translated("Einstellungen öffnen")).toBe(false);
    expect(translated("")).toBe(false);
  });
});

describe("countsAsEnglish", () => {
  it("counts words", () => {
    expect(countsAsEnglish("Settings")).toBe(true);
    expect(countsAsEnglish("Open in editor")).toBe(true);
    expect(countsAsEnglish("OK")).toBe(true);
  });

  it("skips single characters, numbers, paths and lowercase tokens", () => {
    for (const text of ["a", "", "12:40", "—", "/home/user", "C:\\dev", "v0.51.0", "claude-code", "gpt-5"]) {
      expect(countsAsEnglish(text), text).toBe(false);
    }
  });
});

describe("isClipped", () => {
  const box = (extra) => ({
    clientWidth: 100,
    scrollWidth: 100,
    clientHeight: 20,
    scrollHeight: 20,
    overflow: "hidden",
    textOverflow: "clip",
    overflowY: "hidden",
    ...extra,
  });

  it("passes a label that fits, give or take a pixel of rounding", () => {
    expect(isClipped(box())).toBe(false);
    expect(isClipped(box({ scrollWidth: 101, scrollHeight: 21 }))).toBe(false);
  });

  it("finds a label cut on the right", () => {
    expect(isClipped(box({ scrollWidth: 102 }))).toBe(true);
    expect(isClipped(box({ scrollWidth: 140, overflow: "visible", textOverflow: "ellipsis" }))).toBe(true);
  });

  it("does not count wider content that stays visible", () => {
    expect(isClipped(box({ scrollWidth: 140, overflow: "visible" }))).toBe(false);
  });

  it("finds a label cut at the bottom unless it shows or scrolls", () => {
    expect(isClipped(box({ scrollHeight: 40 }))).toBe(true);
    for (const overflowY of ["visible", "auto", "scroll"]) {
      expect(isClipped(box({ scrollHeight: 40, overflowY })), overflowY).toBe(false);
    }
  });
});

describe("pageScript", () => {
  it("installs the same functions in a page without Node or this module", () => {
    const window = {};
    runInNewContext(
      pageScript({
        list: ["Einstellungen"],
        punctuation: TRAILING_PUNCTUATION.source,
        sources: templateSources([{ en: "{n} project|{n} projects", text: "{n} Projekt|{n} Projekte" }]),
      }),
      { window },
    );
    expect(window.__i18nTranslated("Einstellungen:")).toBe(true);
    expect(window.__i18nTranslated("3 Projekte")).toBe(true);
    expect(window.__i18nTranslated("Settings")).toBe(false);
    expect(window.__i18nEnglish("Settings")).toBe(true);
    expect(window.__i18nEnglish("v1.2.3")).toBe(false);
    const box = { clientWidth: 50, scrollWidth: 80, clientHeight: 20, scrollHeight: 20, overflow: "hidden" };
    expect(window.__i18nClipped({ ...box, textOverflow: "clip", overflowY: "hidden" })).toBe(true);
  });

  it("keeps quotes, backslashes and line separators in dictionary values intact", () => {
    const window = {};
    const tricky = ['Sag "Hallo"', "C:\\Pfad", "a\u2028b", "</script>"];
    runInNewContext(pageScript({ list: tricky, punctuation: "^$", sources: [] }), { window });
    for (const text of tricky) expect(window.__i18nTranslated(text), text).toBe(true);
  });
});
