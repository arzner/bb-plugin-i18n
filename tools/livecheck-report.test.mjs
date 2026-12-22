import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { evaluate, readReports } from "./livecheck-gate.mjs";
import {
  LIVE_PORT,
  buildReport,
  coverage,
  mergeReports,
  newLocaleResult,
  noteClipped,
  notePlaceholders,
  noteScan,
  registryLocales,
  renderMarkdown,
  resolveTarget,
  selectLocales,
} from "./livecheck-report.mjs";

const entry = (locale = {}) => ({
  coverage: 90,
  translatedNodes: 90,
  englishNodes: 10,
  screens: Array.from({ length: 20 }, (_, i) => ({ screen: `s${i}`, translated: 1, english: 0 })),
  english: [{ text: "Hello", count: 3, screens: ["home"] }],
  clipped: [],
  clippedPlaceholders: [],
  ...locale,
});

/** A single-language report as tools/livecheck.mjs writes it: desktop and phone. */
const one = (code, extra = {}, locale = {}, phone = {}) => ({
  bbApp: "0.51.0",
  complete: true,
  problems: [],
  routes: 20,
  threadsPlanned: 0,
  threads: [],
  locales: { [code]: entry(locale) },
  compact: { width: 390, locales: { [code]: entry(phone) } },
  ...extra,
});

describe("registryLocales", () => {
  let dir;
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  it("lists the generated dictionaries, not index.ts or other files", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-registry-"));
    for (const name of ["index.ts", "ru.ts", "zh-CN.ts", "de.ts", "notes.md", "pt-BR.ts"]) {
      writeFileSync(join(dir, name), "");
    }
    expect(registryLocales(dir)).toEqual(["de", "pt-BR", "ru", "zh-CN"]);
  });

  it("finds the languages of this repository", () => {
    expect(registryLocales()).toEqual(expect.arrayContaining(["de", "ru", "zh-CN"]));
  });
});

describe("selectLocales", () => {
  const known = ["de", "ru", "zh-CN"];

  it("defaults to every language", () => {
    expect(selectLocales(undefined, known)).toEqual(known);
  });

  it("takes a comma-separated list in the given order", () => {
    expect(selectLocales("zh-CN, de", known)).toEqual(["zh-CN", "de"]);
  });

  it("rejects an unknown language", () => {
    expect(() => selectLocales("fr", known)).toThrow(/unknown language "fr".*de, ru, zh-CN/);
  });

  it("rejects an empty or repeated list", () => {
    expect(() => selectLocales("", known)).toThrow(/no language/);
    expect(() => selectLocales("ru,ru", known)).toThrow(/twice/);
  });
});

describe("resolveTarget", () => {
  it("takes the default port and no base", () => {
    expect(resolveTarget({ port: "39886" })).toEqual({ port: 39886, base: undefined });
  });

  it("keeps only the origin of --base", () => {
    expect(resolveTarget({ port: "39886", base: "http://127.0.0.1:40000/settings?x=1" }).base).toBe(
      "http://127.0.0.1:40000",
    );
  });

  it("refuses a port that is not one, or one a user process may not take", () => {
    for (const port of ["abc", "39886.5", "80", "65535", ""]) {
      expect(() => resolveTarget({ port }), port).toThrow(/invalid --port/);
    }
  });

  it("refuses every way to reach the bb you work in", () => {
    expect(LIVE_PORT).toBe(38886);
    expect(() => resolveTarget({ port: "38886" })).toThrow(/bb you work in/);
    // Its host daemon would take 38886.
    expect(() => resolveTarget({ port: "38885" })).toThrow(/bb you work in/);
    expect(() => resolveTarget({ port: "39886", base: "http://127.0.0.1:38886/" })).toThrow(/bb you work in/);
    expect(() => resolveTarget({ port: "39886", base: "http://localhost:38886" })).toThrow(/bb you work in/);
  });
});

describe("coverage", () => {
  it("is the share of translated text nodes in percent", () => {
    expect(coverage(90, 10)).toBe(90);
    expect(coverage(1, 2)).toBeCloseTo(33.333, 3);
    expect(coverage(5, 0)).toBe(100);
  });

  it("is 0 for a screen without text, not NaN", () => {
    expect(coverage(0, 0)).toBe(0);
  });
});

describe("collecting a language", () => {
  const scanned = (translated, left, clipped = []) => ({ translated, left, clipped });

  it("adds up the screens and counts every English string where it was seen", () => {
    const result = newLocaleResult();
    noteScan(result, "home", scanned(10, ["Hello", "World", "Hello"]));
    noteScan(result, "settings", scanned(20, ["Hello"]));
    expect(result).toMatchObject({ translated: 30, english: 4 });
    expect(result.screens).toEqual([
      { screen: "home", translated: 10, english: 3 },
      { screen: "settings", translated: 20, english: 1 },
    ]);
    expect(result.left.get("Hello")).toEqual({ count: 3, screens: ["home", "settings"] });
    expect(result.left.get("World")).toEqual({ count: 1, screens: ["home"] });
  });

  it("names at most three screens of an English string", () => {
    const result = newLocaleResult();
    for (const screen of ["a", "b", "c", "d"]) noteScan(result, screen, scanned(1, ["Hello"]));
    expect(result.left.get("Hello")).toEqual({ count: 4, screens: ["a", "b", "c"] });
  });

  it("keeps the first screen a label was clipped on", () => {
    const result = newLocaleResult();
    const label = { text: "Einstellungen", width: 40, needed: 80 };
    noteScan(result, "settings", scanned(1, [], [label]));
    noteClipped(result, "settings@1100", [{ ...label, width: 30 }, { text: "Ordner", width: 20, needed: 30 }]);
    expect([...result.clipped.values()]).toEqual([
      { text: "Einstellungen", width: 40, needed: 80, screen: "settings" },
      { text: "Ordner", width: 20, needed: 30, screen: "settings@1100" },
    ]);
    // Clipped labels of the narrow window are not a screen of their own.
    expect(result.screens).toHaveLength(1);
  });

  it("keeps clipped placeholders apart from clipped labels, each on its first screen (#336)", () => {
    const result = newLocaleResult();
    const key = { text: "Ключ API", english: "API key", width: 34, needed: 73 };
    noteScan(result, "settings_plugins_bb_harness-key@390", { ...scanned(3, []), placeholders: [key] });
    notePlaceholders(result, "settings_plugins_bb_harness-key@1100", [
      { ...key, width: 30 },
      { text: "Заметка", english: "Note", rows: 1, lines: 2 },
    ]);
    // A scan without placeholders, as the trigger of a menu gives.
    noteScan(result, "home", scanned(1, []));
    notePlaceholders(result, "home@1100", undefined);
    expect([...result.placeholders.values()]).toEqual([
      { ...key, screen: "settings_plugins_bb_harness-key@390" },
      { text: "Заметка", english: "Note", rows: 1, lines: 2, screen: "settings_plugins_bb_harness-key@1100" },
    ]);
    expect(result.clipped.size).toBe(0);
  });
});

describe("buildReport", () => {
  const collected = () => {
    const result = newLocaleResult();
    noteScan(result, "home", { translated: 9, left: ["Hello", "World", "World"], clipped: [] });
    noteClipped(result, "home@1100", [{ text: "Start", width: 10, needed: 20 }]);
    return result;
  };

  const phone = () => {
    const result = newLocaleResult();
    noteScan(result, "home@390", { translated: 4, left: ["Hello"], clipped: [] });
    return result;
  };

  it("writes the report the gate and report.md read", () => {
    const report = buildReport({
      bbApp: "0.51.0",
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [{ id: "thr_1", provider: "codex", title: "Plan only", state: "idle", args: ["--plan"], prompt: "x" }],
      results: { de: { ...collected(), compact: phone() } },
      phoneWidth: 390,
    });
    expect(report).toEqual({
      bbApp: "0.51.0",
      complete: true,
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [{ id: "thr_1", provider: "codex", title: "Plan only", state: "idle" }],
      locales: {
        de: {
          coverage: 75,
          translatedNodes: 9,
          englishNodes: 3,
          screens: [{ screen: "home", translated: 9, english: 3 }],
          english: [
            { text: "World", count: 2, screens: ["home"] },
            { text: "Hello", count: 1, screens: ["home"] },
          ],
          clipped: [{ text: "Start", width: 10, needed: 20, screen: "home@1100" }],
          clippedPlaceholders: [],
        },
      },
      compact: {
        width: 390,
        locales: {
          de: {
            coverage: 80,
            translatedNodes: 4,
            englishNodes: 1,
            screens: [{ screen: "home@390", translated: 4, english: 1 }],
            english: [{ text: "Hello", count: 1, screens: ["home@390"] }],
            clipped: [],
            clippedPlaceholders: [],
          },
        },
      },
    });
    expect(JSON.parse(JSON.stringify(report))).toEqual(report);
    expect(renderMarkdown(report)).toContain("| de | 75.0 % | 2 | 1 | 0 |");
    expect(renderMarkdown(report)).toContain("| de@390 | 80.0 % | 1 | 0 | 0 |");
    expect(evaluate(report, null).failures).toEqual(["de: 1 clipped label(s)"]);
  });

  it("lists the clipped placeholders of every layout apart (#336)", () => {
    const result = newLocaleResult();
    noteScan(result, "home", { translated: 2, left: [], clipped: [] });
    const phoneResult = newLocaleResult();
    const key = { text: "API-Schlüssel", english: "API key", width: 19, needed: 105 };
    noteScan(phoneResult, "settings_plugins_bb_harness-key@390", { translated: 4, left: [], clipped: [], placeholders: [key] });
    const report = buildReport({
      bbApp: "0.52.0", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: { ...result, compact: phoneResult } }, phoneWidth: 390,
    });
    expect(report.locales.de.clippedPlaceholders).toEqual([]);
    expect(report.compact.locales.de.clippedPlaceholders).toEqual([{ ...key, screen: "settings_plugins_bb_harness-key@390" }]);
    expect(report.compact.locales.de.clipped).toEqual([]);
    expect(evaluate(report, null).failures).toEqual([]);
    expect(mergeReports([report]).compact.locales.de.clippedPlaceholders).toEqual(report.compact.locales.de.clippedPlaceholders);
  });

  it("has no phone section when no language has a phone result", () => {
    const report = buildReport({ bbApp: "x", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: collected() } });
    expect(report.compact).toBeUndefined();
    expect(evaluate(report, null).failures).toContain("de: the phone layout was not checked");
  });

  it("rounds the coverage to one decimal", () => {
    const result = newLocaleResult();
    noteScan(result, "home", { translated: 2, left: ["Hello"], clipped: [] });
    const report = buildReport({ bbApp: "x", problems: [], routes: 1, threadsPlanned: 0, threads: [], results: { de: result } });
    expect(report.locales.de.coverage).toBe(66.7);
  });

  it("keeps the dialogs of a local run in a section of their own", () => {
    const dialogs = newLocaleResult();
    noteScan(dialogs, "thread-delete", { translated: 3, left: ["Its"], clipped: [{ text: "Löschen", width: 30, needed: 50 }] });
    const plain = { ...collected(), compact: phone() };
    const report = buildReport({
      bbApp: "0.51.0",
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [],
      results: { de: { ...plain, dialogs } },
      phoneWidth: 390,
      dialogs: {
        width: 1500,
        planned: ["thread-delete", "approval"],
        threads: [{ id: "thr_2", provider: "claude-code", title: "Approval", state: "active", prompt: "x" }],
        problems: [],
      },
    });
    const without = buildReport({
      bbApp: "0.51.0", problems: [], routes: 1, threadsPlanned: 3, threads: [], results: { de: plain }, phoneWidth: 390,
    });
    expect(without.dialogs).toBeUndefined();
    expect(report.locales).toEqual(without.locales);
    expect(report.compact).toEqual(without.compact);
    expect(report.complete).toBe(true);
    expect(report.dialogs).toEqual({
      width: 1500,
      planned: ["thread-delete", "approval"],
      threads: [{ id: "thr_2", provider: "claude-code", title: "Approval", state: "active" }],
      problems: [],
      locales: {
        de: {
          coverage: 75,
          translatedNodes: 3,
          englishNodes: 1,
          screens: [{ screen: "thread-delete", translated: 3, english: 1 }],
          english: [{ text: "Its", count: 1, screens: ["thread-delete"] }],
          clipped: [{ text: "Löschen", width: 30, needed: 50, screen: "thread-delete" }],
          clippedPlaceholders: [],
        },
      },
    });
    const text = renderMarkdown(report);
    expect(text).toContain("## Dialogs (local run only)");
    expect(text).toContain("2 dialogs and menus per language at 1500px, 1 agent thread(s) of their own");
    expect(text).toContain("| de | 1 of 2 | 75.0 % | 1 | 1 | 0 |");
    expect(text).toContain('### de dialogs: clipped labels\n\n- "Löschen" on thread-delete (30px, needs 50px)');
    expect(text).toContain("<details><summary>de dialogs: most frequent English strings left</summary>\n\n- 1× Its");
    // The main table comes first and is the same with or without dialogs.
    expect(text.startsWith(renderMarkdown(without).split("\n<details>")[0])).toBe(true);
    expect(renderMarkdown(without)).not.toContain("Dialogs");
    expect(text).not.toContain("Not checked");
    // The gate never sees them: the same verdict as without the dialogs.
    expect(evaluate(report, null)).toEqual(evaluate(without, null));
  });

  it("lists the dialogs that could not be checked in their section, apart from the screens", () => {
    const report = buildReport({
      bbApp: "0.51.0",
      problems: [],
      routes: 1,
      threadsPlanned: 3,
      threads: [],
      results: { de: { ...collected(), compact: phone() } },
      phoneWidth: 390,
      dialogs: { width: 1500, planned: ["dialog-approval"], threads: [], problems: ["dialogs: not prepared: boom"] },
    });
    // The screens were all checked: the gate judges them alone.
    expect(report.complete).toBe(true);
    expect(report.problems).toEqual([]);
    expect(evaluate(report, null).failures).toEqual(["de: 1 clipped label(s)"]);
    expect(report.dialogs).toMatchObject({ problems: ["dialogs: not prepared: boom"], locales: {} });
    const text = renderMarkdown(report);
    expect(text).not.toContain("### Not checked");
    expect(text).toContain("### Dialog problems\n\nDialogs not checked, or left open by the run:\n\n- dialogs: not prepared: boom");
  });

  it("is incomplete with a problem, also when no language was checked", () => {
    const report = buildReport({
      bbApp: "0.51.0",
      problems: ["aborted: Error: port 39886 or 39887 is in use"],
      routes: 20,
      threadsPlanned: 0,
      threads: [],
      results: {},
    });
    expect(report).toMatchObject({ complete: false, locales: {} });
    expect(renderMarkdown(report)).toContain("### Not checked\n\nThe numbers above are incomplete:\n\n- aborted:");
    expect(evaluate(report, null).failures.join(" ")).toMatch(/could not be checked \(1 problems/);
  });
});

describe("mergeReports", () => {
  it("merges single-language reports in the expected order", () => {
    const merged = mergeReports([one("ru"), one("de"), one("zh-CN")], ["de", "ru", "zh-CN"]);
    expect(merged.complete).toBe(true);
    expect(merged.problems).toEqual([]);
    expect(Object.keys(merged.locales)).toEqual(["de", "ru", "zh-CN"]);
    expect(merged).toMatchObject({ bbApp: "0.51.0", routes: 20, threadsPlanned: 0 });
    expect(merged.compact.width).toBe(390);
    expect(Object.keys(merged.compact.locales)).toEqual(["de", "ru", "zh-CN"]);
  });

  it("gates the phone row of every language after merging", () => {
    const merged = mergeReports(
      [one("de", {}, {}, { clipped: [{ text: "Einstellungen", screen: "settings@390", width: 40, needed: 80 }] }), one("ru")],
      ["de", "ru"],
    );
    expect(evaluate(merged, null).failures).toEqual(["de@390: 1 clipped label(s)"]);
    const noPhone = one("ru");
    delete noPhone.compact;
    expect(evaluate(mergeReports([one("de"), noPhone], ["de", "ru"]), null).failures).toEqual(["ru@390: not checked"]);
  });

  it("flags phone layouts of different widths", () => {
    const merged = mergeReports([one("de"), one("ru", { compact: { width: 375, locales: { ru: entry() } } })]);
    expect(merged.problems).toEqual(["ru: phone checked at 375px, not 390px"]);
  });

  it("does not let one job's phone row replace another's", () => {
    const clipped = [{ text: "Einstellungen", screens: ["home@390"] }];
    const stray = one("ru", { compact: { width: 390, locales: { ru: entry(), de: entry() } } });
    const merged = mergeReports([one("de", {}, {}, { clipped }), stray]);
    expect(merged.compact.locales.de.clipped).toEqual(clipped);
    expect(merged.problems).toEqual(["ru: phone row de@390 without its language"]);
    expect(evaluate(merged, null).failures.length).toBeGreaterThan(0);
  });

  it("does not let another job's phone row stand in for a missing one", () => {
    const de = one("de");
    delete de.compact;
    const stray = one("ru", { compact: { width: 390, locales: { ru: entry(), de: entry() } } });
    const merged = mergeReports([de, stray]);
    expect(merged.compact.locales.de).toBeUndefined();
    expect(evaluate(merged, null).failures.join(" ")).toMatch(/de@390: not checked/);
  });

  it("flags a language reported twice on the phone", () => {
    const merged = mergeReports([one("de"), one("de")]);
    expect(merged.problems).toEqual(["de: reported twice", "de@390: reported twice"]);
  });

  it("marks a missing language as a problem", () => {
    const merged = mergeReports([one("de")], ["de", "ru"]);
    expect(merged.complete).toBe(false);
    expect(merged.problems).toEqual(["ru: no report (the live check of this language did not finish)"]);
    expect(evaluate(merged, null).failures.join(" ")).toMatch(/could not be checked/);
  });

  it("keeps the problems of a language and says which language they belong to", () => {
    const merged = mergeReports(
      [
        one("de"),
        one("ru", { complete: false, problems: ["ru settings@1500: no translated label appeared", "aborted: boom"] }),
      ],
      ["de", "ru"],
    );
    expect(merged.complete).toBe(false);
    expect(merged.problems).toEqual(["ru settings@1500: no translated label appeared", "ru: aborted: boom"]);
  });

  it("fails an unreadable report and keeps the other languages", () => {
    const merged = mergeReports([one("de")], ["de", "ru"], [{ locale: "ru", error: "Unexpected end of JSON input" }]);
    expect(merged.complete).toBe(false);
    expect(merged.problems).toEqual(["ru: report.json unreadable (Unexpected end of JSON input)"]);
    expect(Object.keys(merged.locales)).toEqual(["de"]);
  });

  it("reports every expected language when no report arrived", () => {
    const merged = mergeReports([], ["de", "ru"]);
    expect(merged.complete).toBe(false);
    expect(merged.problems).toHaveLength(2);
  });

  it("flags reports from different bb versions", () => {
    const merged = mergeReports([one("de"), one("ru", { bbApp: "0.50.1" })]);
    expect(merged.problems).toEqual(["ru: checked on bb 0.50.1, not 0.51.0"]);
    expect(merged.complete).toBe(false);
  });

  it("leaves the dialogs of a local run out of the merged report", () => {
    const dialogs = { width: 1500, planned: ["thread-delete"], threads: [], locales: { de: entry({ coverage: 10 }) } };
    const merged = mergeReports([one("de", { dialogs }), one("ru")], ["de", "ru"]);
    expect(merged.dialogs).toBeUndefined();
    expect(merged).toEqual(mergeReports([one("de"), one("ru")], ["de", "ru"]));
  });

  it("keeps the coverage comparison per language", () => {
    const merged = mergeReports([one("de", {}, { coverage: 80 }), one("ru")], ["de", "ru"]);
    const baseline = mergeReports([one("de", {}, { coverage: 85 }), one("ru")]);
    const result = evaluate(merged, baseline);
    expect(result.failures).toEqual([
      "de: coverage dropped by 5 points (85 % → 80 %); more than 2 points needs the `coverage-drop-ok` label",
    ]);
    expect(evaluate(merged, baseline, { allowDrop: true }).failures).toEqual([]);
  });
});

describe("renderMarkdown", () => {
  it("renders the summary table, clipped labels and English left", () => {
    const merged = mergeReports(
      [one("de", {}, { clipped: [{ text: "Einstellungen", screen: "settings", width: 40, needed: 80 }] }), one("ru")],
      ["de", "ru"],
    );
    const text = renderMarkdown(merged);
    expect(text).toContain("## Live check on bb 0.51.0");
    expect(text).toContain(
      "Checked 20 desktop and 20 phone (390px) screens per language (20 routes planned, 0 of 0 agent threads).",
    );
    expect(text).toContain(
      "| Language | Coverage of visible labels | English strings left | Clipped labels | Clipped placeholders |",
    );
    expect(text).toContain("| de | 90.0 % | 1 | 1 | 0 |\n| de@390 | 90.0 % | 1 | 0 | 0 |\n| ru | 90.0 % | 1 | 0 | 0 |");
    expect(text).toContain('- "Einstellungen" on settings (40px, needs 80px)');
    expect(text).toContain("- 3× Hello");
    expect(text).not.toContain("Not checked");
  });

  it("says a clipped label's heights where its height cuts it (#382)", () => {
    const clipped = [
      { text: "Einstellungen", screen: "settings", width: 40, needed: 80 },
      { text: "Den Nutzer unerbittlich ausfragen.", screen: "extensions_skills", width: 461, needed: 461, height: 40, neededHeight: 60, widthCut: false },
      { text: "Ordner", screen: "home", width: 20, needed: 30, height: 16, neededHeight: 32, widthCut: true },
      // Wider than its box, which scrolls sideways: only its height cuts it.
      { text: "Pfad", screen: "home", width: 82, needed: 88, height: 20, neededHeight: 40, widthCut: false },
      // A report of an older run, without `widthCut`.
      { text: "Alt", screen: "home", width: 20, needed: 30, height: 16, neededHeight: 32 },
    ];
    const text = renderMarkdown(mergeReports([one("de", {}, { clipped }), one("ru")], ["de", "ru"]));
    expect(text).toContain(
      "### de: clipped labels\n\n" +
        '- "Einstellungen" on settings (40px, needs 80px)\n' +
        '- "Den Nutzer unerbittlich ausfragen." on extensions_skills (40px high, needs 60px)\n' +
        '- "Ordner" on home (20px, needs 30px; 16px high, needs 32px)\n' +
        '- "Pfad" on home (20px high, needs 40px)\n' +
        '- "Alt" on home (20px, needs 30px; 16px high, needs 32px)\n',
    );
  });

  it("lists clipped placeholders in a section of their own, inputs and textareas (#336)", () => {
    const clippedPlaceholders = [
      { text: "Ключ API", english: "API key", screen: "settings_plugins_bb_harness-key@390", width: 34, needed: 73 },
      { text: "Ваш ответ…", english: "Type your own answer…", screen: "home@390", rows: 1, lines: 2 },
      { text: "Заметки", english: "Notes", screen: "home@390", rows: 2, lines: 3 },
    ];
    const text = renderMarkdown(mergeReports([one("ru", {}, {}, { clippedPlaceholders })], ["ru"]));
    expect(text).toContain("| ru | 90.0 % | 1 | 0 | 0 |\n| ru@390 | 90.0 % | 1 | 0 | 3 |");
    expect(text).toContain(
      "### ru@390: clipped placeholders (not in the CI gate yet)\n\n" +
        '- "Ключ API" (English "API key") on settings_plugins_bb_harness-key@390 (34px, needs 73px)\n' +
        '- "Ваш ответ…" (English "Type your own answer…") on home@390 (1 line, needs 2)\n' +
        '- "Заметки" (English "Notes") on home@390 (2 lines, needs 3)\n',
    );
    expect(text).not.toContain("### ru@390: clipped labels");
    expect(text).not.toContain("### ru: clipped placeholders");
  });

  it("shows a range when languages checked a different number of screens", () => {
    const merged = mergeReports([one("de"), one("ru", {}, { screens: [] })]);
    expect(renderMarkdown(merged)).toContain("Checked 0–20 desktop and 20 phone (390px) screens per language");
    const desktopOnly = one("de");
    delete desktopOnly.compact;
    expect(renderMarkdown(mergeReports([desktopOnly]))).toContain("Checked 20 screens per language");
  });

  it("lists what could not be checked", () => {
    const text = renderMarkdown(mergeReports([one("de")], ["de", "ru"]));
    expect(text).toContain("### Not checked");
    expect(text).toContain("- ru: no report");
  });
});

describe("gate with --reports", () => {
  let dir;
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  it("reads each artifact on its own and names the language of a broken one", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-gate-"));
    const write = (name, text) => {
      mkdirSync(join(dir, name), { recursive: true });
      if (text !== undefined) writeFileSync(join(dir, name, "report.json"), text);
    };
    write("livecheck-de", JSON.stringify(one("de")));
    write("livecheck-ru", '{"bbApp": "0.51');
    write("livecheck-zh-CN");
    write("livecheck-ja", "[]");
    const { reports, broken } = readReports(dir);
    expect(reports.map((report) => Object.keys(report.locales))).toEqual([["de"]]);
    expect(broken.map(({ locale }) => locale)).toEqual(["ja", "ru", "zh-CN"]);
  });

  it("merges the matrix reports and writes the merged report", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-gate-"));
    for (const code of ["de", "ru"]) {
      mkdirSync(join(dir, "reports", `livecheck-${code}`), { recursive: true });
      writeFileSync(join(dir, "reports", `livecheck-${code}`, "report.json"), JSON.stringify(one(code)));
    }
    const gate = join(import.meta.dirname, "livecheck-gate.mjs");
    const env = { ...process.env, GITHUB_RUN_ID: "", GITHUB_STEP_SUMMARY: "" };
    execFileSync(process.execPath, [
      gate, "--reports", join(dir, "reports"), "--expect", "de,ru",
      "--merged", join(dir, "merged"), "--comment", join(dir, "comment.md"),
    ], { env });
    const merged = JSON.parse(readFileSync(join(dir, "merged", "report.json"), "utf8"));
    expect(Object.keys(merged.locales)).toEqual(["de", "ru"]);
    const comment = readFileSync(join(dir, "comment.md"), "utf8");
    expect(comment).toContain("✅ Live check passed");
    expect(comment).toContain("| de | 90.0 % | 1 | 0 |");

    writeFileSync(join(dir, "reports", "livecheck-ru", "report.json"), "{");
    let status = 0;
    try {
      execFileSync(process.execPath, [
        gate, "--reports", join(dir, "reports"), "--expect", "de,ru,zh-CN",
        "--comment", join(dir, "failed.md"),
      ], { env, stdio: "ignore" });
    } catch (error) {
      status = error.status;
    }
    expect(status).toBe(1);
    const failed = readFileSync(join(dir, "failed.md"), "utf8");
    expect(failed).toContain("❌ Live check failed");
    expect(failed).toContain("| de | 90 % |");
    expect(failed).toContain("- ru: report.json unreadable");
    expect(failed).toContain("- zh-CN: no report");
  });
});
