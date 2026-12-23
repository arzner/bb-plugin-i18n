import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  BASELINE_SCHEMA,
  COMMENT_MARKER,
  checkBaseline,
  comment,
  evaluate,
  layouts,
  parseBaseline,
  readBaseline,
  summarize,
} from "./livecheck-gate.mjs";

const entries = (locales) =>
  Object.fromEntries(
    Object.entries(locales).map(([code, coverage]) => [
      code,
      {
        coverage,
        translatedNodes: coverage * 10,
        englishNodes: (100 - coverage) * 10,
        screens: [{ screen: "home" }, { screen: "settings" }],
        english: [{ text: "Settings", count: 3, screens: ["home"] }],
        clipped: [],
      },
    ]),
  );

/** A report with every language on the phone at the desktop coverage. */
const report = (locales, extra = {}) => ({
  bbApp: "0.50.1",
  complete: true,
  problems: [],
  locales: entries(locales),
  compact: { width: 390, locales: entries(locales) },
  ...extra,
});

/** A report from before the phone layout existed. */
const desktopOnly = (locales) => {
  const result = report(locales);
  delete result.compact;
  return result;
};

describe("evaluate", () => {
  it("passes a complete report without a baseline and says so", () => {
    const result = evaluate(report({ ru: 90, de: 88 }), null);
    expect(result.failures).toEqual([]);
    expect(result.notes.join(" ")).toMatch(/not compared/);
  });

  it("fails without a report", () => {
    expect(evaluate(null, null).failures).toHaveLength(1);
  });

  it("fails an incomplete report", () => {
    const result = evaluate(report({ ru: 90 }, { complete: false, problems: ["x"] }), null);
    expect(result.failures.join(" ")).toMatch(/could not be checked/);
  });

  it("fails on a clipped label", () => {
    const clipped = report({ ru: 90 });
    clipped.locales.ru.clipped = [{ text: "Einstellungen", width: 40, needed: 80 }];
    expect(evaluate(clipped, null).failures).toEqual(["ru: 1 clipped label(s)"]);
  });

  it("allows a drop of up to two points", () => {
    const result = evaluate(report({ ru: 88 }), report({ ru: 90 }));
    expect(result.failures).toEqual([]);
    expect(result.rows[0]).toMatchObject({ code: "ru", before: 90, delta: -2 });
  });

  it("fails a drop of more than two points", () => {
    const result = evaluate(report({ ru: 87.9 }), report({ ru: 90 }));
    expect(result.failures.join(" ")).toMatch(/ru: coverage dropped by 2.1 points/);
  });

  it("lets the label allow a drop", () => {
    const result = evaluate(report({ ru: 80 }), report({ ru: 90 }), { allowDrop: true });
    expect(result.failures).toEqual([]);
    expect(result.notes.join(" ")).toMatch(/coverage-drop-ok/);
  });

  it("fails when a language checked on main is missing", () => {
    const result = evaluate(report({ ru: 90 }), report({ ru: 90, de: 88 }));
    expect(result.failures).toEqual([
      "de: checked on main, missing here",
      "de@390: checked on main, missing here",
    ]);
  });

  it("compares a new language with nothing", () => {
    const result = evaluate(report({ ru: 90, fr: 50 }), report({ ru: 90 }));
    expect(result.failures).toEqual([]);
    expect(result.rows[1]).toMatchObject({ code: "fr", delta: null });
  });
});

const withPhone = (locales, phone, extra) => {
  const result = report(locales, extra);
  result.compact = { width: 390, locales: entries(phone) };
  return result;
};

describe("phone layout", () => {
  it("lists the phone layout as <code>@<width>", () => {
    expect([...layouts(withPhone({ ru: 90 }, { ru: 80 })).keys()]).toEqual(["ru", "ru@390"]);
    expect([...layouts(desktopOnly({ ru: 90 })).keys()]).toEqual(["ru"]);
    expect(layouts(null).size).toBe(0);
  });

  it("fails on a label clipped only on the phone", () => {
    const clipped = withPhone({ ru: 90 }, { ru: 80 });
    clipped.compact.locales.ru.clipped = [{ text: "Einstellungen", width: 40, needed: 80 }];
    expect(evaluate(clipped, null).failures).toEqual(["ru@390: 1 clipped label(s)"]);
  });

  it("notes clipped labels in child elements without failing, unless asked to (#72)", () => {
    const cut = withPhone({ ru: 90, de: 88 }, { ru: 80, de: 78 });
    const label = (text) => ({ text, screen: "extensions_plugins", width: 300, needed: 300, height: 40, neededHeight: 60, widthCut: false });
    cut.locales.de.clippedNested = [label("Das Eingabefeld von bb"), label("Die Thread-Liste")];
    cut.compact.locales.ru.clippedNested = [label("Поле ввода bb")];
    const noted = evaluate(cut, null);
    expect(noted.failures).toEqual([]);
    expect(noted.notes).toContain(
      "Clipped labels in child elements, not counted by this check yet (#72): de 2, ru@390 1; see report.md.",
    );
    expect(noted.rows.map(({ clipped }) => clipped)).toEqual([0, 0, 0, 0]);
    const failed = evaluate(cut, null, { failOnNested: true });
    expect(failed.failures).toEqual(["de: 2 clipped label(s) in child elements", "ru@390: 1 clipped label(s) in child elements"]);
    expect(failed.notes.join(" ")).not.toContain("child elements");
    // A report without the list (written before #72) has none.
    expect(evaluate(withPhone({ ru: 90 }, { ru: 80 }), null).notes.join(" ")).not.toContain("child elements");
  });

  it("notes clipped placeholders without failing, unless asked to (#336)", () => {
    const cut = withPhone({ ru: 90, de: 88 }, { ru: 80, de: 78 });
    cut.compact.locales.ru.clippedPlaceholders = [
      { text: "Ключ API", english: "API key", screen: "settings_plugins_bb_harness-key@390", width: 34, needed: 73 },
    ];
    cut.compact.locales.de.clippedPlaceholders = [
      { text: "API-Schlüssel", english: "API key", screen: "settings_plugins_bb_harness-key@390", width: 19, needed: 105 },
      { text: "Notiz", english: "Note", screen: "home@390", rows: 1, lines: 2 },
    ];
    const noted = evaluate(cut, null);
    expect(noted.failures).toEqual([]);
    expect(noted.notes).toContain(
      "Clipped placeholders, not counted by this check yet (#336): ru@390 1, de@390 2; see report.md.",
    );
    expect(noted.rows.map(({ clipped }) => clipped)).toEqual([0, 0, 0, 0]);
    const failed = evaluate(cut, null, { failOnPlaceholders: true });
    expect(failed.failures).toEqual(["ru@390: 1 clipped placeholder(s)", "de@390: 2 clipped placeholder(s)"]);
    expect(failed.notes.join(" ")).not.toContain("Clipped placeholders");
    // A report without the list (written before #336) has none.
    expect(evaluate(withPhone({ ru: 90 }, { ru: 80 }), null).notes.join(" ")).not.toContain("placeholder");
  });

  it("compares the phone coverage with the phone coverage on main", () => {
    const result = evaluate(withPhone({ ru: 90 }, { ru: 77 }), withPhone({ ru: 90 }, { ru: 80 }));
    expect(result.failures.join(" ")).toMatch(/ru@390: coverage dropped by 3 points/);
    expect(result.rows[1]).toMatchObject({ code: "ru@390", before: 80, delta: -3 });
  });

  it("does not compare the phone with a main that had no phone check", () => {
    const result = evaluate(withPhone({ ru: 90 }, { ru: 50 }), desktopOnly({ ru: 90 }));
    expect(result.failures).toEqual([]);
    expect(result.rows[1]).toMatchObject({ code: "ru@390", delta: null });
  });

  it("fails a language without its phone row, even if main had none", () => {
    const result = evaluate(withPhone({ ru: 90, de: 88 }, { ru: 80 }), desktopOnly({ ru: 90, de: 88 }));
    expect(result.failures).toEqual(["de@390: not checked"]);
  });

  it("fails a report without the phone layout", () => {
    const result = evaluate(desktopOnly({ ru: 90 }), withPhone({ ru: 90 }, { ru: 80 }));
    expect(result.failures).toEqual([
      "ru: the phone layout was not checked",
      "ru@390: checked on main, missing here",
    ]);
  });
});

describe("comment", () => {
  it("starts with the marker and embeds the report", () => {
    const text = comment(evaluate(report({ ru: 91 }), report({ ru: 90 })), "## Live check\n", "https://x/runs/1");
    expect(text.startsWith(COMMENT_MARKER)).toBe(true);
    expect(text).toContain("✅ Live check passed");
    expect(text).toContain("| ru | 91 % | 90 % | +1 | 0 |");
    expect(text).toContain("## Live check");
    expect(text).toContain("https://x/runs/1");
  });

  it("lists the failures", () => {
    const text = comment(evaluate(null, null), "", undefined);
    expect(text).toContain("❌ Live check failed");
    expect(text).toContain("- the live check wrote no report.json");
  });
});

describe("comment size", () => {
  it("cuts a report that does not fit into a GitHub comment", () => {
    const text = comment(evaluate(report({ ru: 90 }), null), "x".repeat(100000), undefined);
    expect(text.length).toBeLessThan(65536);
    expect(text).toContain("… (cut;");
  });
});

const source = { commit: "0123456789abcdef0123456789abcdef01234567", run: 42, date: "2026-12-09T00:00:00.000Z" };

describe("coverage baseline", () => {
  it("keeps only the numbers, per language and per phone row", () => {
    const summary = summarize(withPhone({ ru: 90, de: 88 }, { ru: 80, de: 70 }), source);
    expect(summary).toEqual({
      schema: BASELINE_SCHEMA,
      ...source,
      bbApp: "0.50.1",
      locales: {
        ru: { coverage: 90, translatedNodes: 900, englishNodes: 100, screens: 2, clipped: 0 },
        de: { coverage: 88, translatedNodes: 880, englishNodes: 120, screens: 2, clipped: 0 },
      },
      compact: {
        width: 390,
        locales: {
          ru: { coverage: 80, translatedNodes: 800, englishNodes: 200, screens: 2, clipped: 0 },
          de: { coverage: 70, translatedNodes: 700, englishNodes: 300, screens: 2, clipped: 0 },
        },
      },
    });
    expect(JSON.stringify(summary)).not.toContain("Settings");
  });

  it("never counts the dialogs of a local run", () => {
    const dialogs = {
      width: 1500,
      planned: ["thread-delete"],
      threads: [],
      locales: entries({ ru: 10, de: 5 }),
    };
    dialogs.locales.ru.clipped = [{ text: "Удалить тред", screen: "thread-delete", width: 40, needed: 80 }];
    const plain = withPhone({ ru: 90, de: 88 }, { ru: 80, de: 70 });
    const local = { ...plain, dialogs };
    expect([...layouts(local).keys()]).toEqual(["ru", "de", "ru@390", "de@390"]);
    expect(summarize(local, source)).toEqual(summarize(plain, source));
    const baseline = summarize(plain, source);
    expect(evaluate(local, baseline)).toEqual(evaluate(plain, baseline));
    expect(evaluate(local, baseline).failures).toEqual([]);
  });

  it("is no valid baseline without the phone layout or with a row missing", () => {
    expect(() => checkBaseline(summarize(desktopOnly({ ru: 90 })))).toThrow(/compact.width/);
    const partial = summarize(withPhone({ ru: 90, de: 88 }, { ru: 80 }));
    expect(() => checkBaseline(partial)).toThrow(/no phone row for de/);
    const broken = report({ ru: 90 });
    delete broken.locales.ru.coverage;
    expect(() => checkBaseline(summarize(broken))).toThrow(/locales.ru.coverage/);
  });

  it("reads back what it wrote", () => {
    const summary = summarize(withPhone({ ru: 90 }, { ru: 80 }), source);
    expect(parseBaseline(JSON.stringify(summary))).toEqual(summary);
    expect([...layouts(summary).keys()]).toEqual(["ru", "ru@390"]);
  });

  it("is compared per language and per phone row", () => {
    const baseline = summarize(withPhone({ ru: 90, de: 88 }, { ru: 80, de: 70 }), source);
    const result = evaluate(withPhone({ ru: 90, de: 88 }, { ru: 80, de: 66 }), baseline);
    expect(result.failures).toEqual([
      "de@390: coverage dropped by 4 points (70 % → 66 %); more than 2 points needs the `coverage-drop-ok` label",
    ]);
    expect(result.rows.map(({ code, before }) => [code, before])).toEqual([
      ["ru", 90],
      ["de", 88],
      ["ru@390", 80],
      ["de@390", 70],
    ]);
    expect(result.warnings).toEqual([]);
    expect(result.notes).toContain("Coverage compared with `main` at 0123456.");
  });

  it("keeps the coverage-drop-ok label semantics", () => {
    const baseline = summarize(report({ ru: 90 }), source);
    const result = evaluate(report({ ru: 80 }), baseline, { allowDrop: true });
    expect(result.failures).toEqual([]);
    expect(result.notes.join(" ")).toMatch(/ru: coverage dropped by 10 points .*allowed by the `coverage-drop-ok` label/);
  });

  it("fails a row of the baseline that is missing here", () => {
    const baseline = summarize(withPhone({ ru: 90, de: 88 }, { ru: 80, de: 70 }), source);
    expect(evaluate(report({ ru: 90 }), baseline).failures).toEqual([
      "de: checked on main, missing here",
      "de@390: checked on main, missing here",
    ]);
  });

  it.each([
    ["{", /not JSON/],
    ["[]", /not an object/],
    ["null", /not an object/],
    [JSON.stringify({ locales: { ru: { coverage: 90 } } }), /format undefined, expected 1/],
    [JSON.stringify({ schema: 2, locales: { ru: { coverage: 90 } } }), /format 2/],
    [JSON.stringify({ schema: 1 }), /locales is not an object/],
    [JSON.stringify({ schema: 1, locales: {} }), /no languages/],
    [JSON.stringify({ schema: 1, locales: { ru: { coverage: "90" } } }), /locales.ru.coverage/],
    [JSON.stringify({ schema: 1, locales: { ru: { coverage: 101 } } }), /locales.ru.coverage/],
    [JSON.stringify({ schema: 1, locales: { ru: {} } }), /locales.ru.coverage/],
    [JSON.stringify({ schema: 1, locales: { ru: { coverage: 90 } } }), /compact.width/],
    [
      JSON.stringify({ schema: 1, locales: { ru: { coverage: 90 } }, compact: { locales: {} } }),
      /compact.width/,
    ],
    [
      JSON.stringify({
        schema: 1,
        locales: { ru: { coverage: 90 }, de: { coverage: 90 } },
        compact: { width: 390, locales: { ru: { coverage: 80 } } },
      }),
      /no phone row for de/,
    ],
    [
      JSON.stringify({
        schema: 1,
        locales: { ru: { coverage: 90 } },
        compact: { width: 390, locales: { ru: { coverage: 80 }, de: { coverage: 80 } } },
      }),
      /phone row without its language: de/,
    ],
    [
      JSON.stringify({ schema: 1, locales: { ru: { coverage: 90 } }, compact: { width: 390, locales: { ru: null } } }),
      /compact.locales.ru.coverage/,
    ],
  ])("refuses the baseline %s", (text, error) => {
    expect(() => parseBaseline(text)).toThrow(error);
  });
});

describe("missing baseline", () => {
  let dir;
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  it("reads a missing, a broken and a good baseline file", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-baseline-"));
    expect(readBaseline(join(dir, "baseline.json"))).toEqual({
      baseline: null,
      problem: "there is no coverage baseline from `main`.",
    });
    writeFileSync(join(dir, "broken.json"), JSON.stringify({ schema: 1, locales: [] }));
    expect(readBaseline(join(dir, "broken.json")).problem).toBe(
      "the coverage baseline from `main` is unreadable (locales is not an object).",
    );
    const summary = summarize(report({ ru: 90 }), source);
    writeFileSync(join(dir, "good.json"), JSON.stringify(summary));
    expect(readBaseline(join(dir, "good.json"))).toEqual({ baseline: summary, problem: undefined });
  });

  it("reads a directory as before: its baseline.json, else its report.json", () => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-baseline-"));
    const artifact = report({ ru: 90 });
    writeFileSync(join(dir, "report.json"), JSON.stringify(artifact));
    expect(readBaseline(dir)).toEqual({ baseline: artifact, problem: undefined });
    const summary = summarize(report({ ru: 91 }), source);
    writeFileSync(join(dir, "baseline.json"), JSON.stringify(summary));
    expect(readBaseline(dir).baseline).toEqual(summary);
    mkdirSync(join(dir, "empty"));
    expect(readBaseline(join(dir, "empty")).problem).toBe("there is no coverage baseline from `main`.");
  });

  it("warns loudly at the top of the comment and still passes", () => {
    const result = evaluate(report({ ru: 90 }), null, { baselineProblem: "there is no coverage baseline from `main`." });
    expect(result.failures).toEqual([]);
    expect(result.warnings).toHaveLength(1);
    expect(result.notes).toEqual([]);
    const text = comment(result, "## Live check\n", undefined);
    const lines = text.split("\n");
    expect(lines.slice(2, 5)).toEqual([
      "### ✅ Live check passed",
      "",
      "> [!WARNING]",
    ]);
    expect(lines[5]).toMatch(/^> \*\*Coverage not compared:\*\* there is no coverage baseline from `main`\. A coverage drop cannot fail this check\./);
    expect(lines[5]).toContain("`livecheck-baseline`");
    expect(text.indexOf("[!WARNING]")).toBeLessThan(text.indexOf("| Language |"));
  });

  it("does not let the warning hide failures", () => {
    const clipped = report({ ru: 90 });
    clipped.locales.ru.clipped = [{ text: "Einstellungen", width: 40, needed: 80 }];
    const result = evaluate(clipped, null, { baselineProblem: "x." });
    expect(result.failures).toEqual(["ru: 1 clipped label(s)"]);
    expect(comment(result, "", undefined)).toMatch(/❌ Live check failed\n\n> \[!WARNING\]/);
  });

  it("stays quiet when no baseline was asked for", () => {
    const result = evaluate(report({ ru: 90 }), null);
    expect(result.warnings).toEqual([]);
    expect(comment(result, "", undefined)).not.toContain("[!WARNING]");
  });
});

describe("gate with --baseline and --summary", () => {
  let dir;
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  const gate = join(import.meta.dirname, "livecheck-gate.mjs");
  const env = {
    ...process.env,
    GITHUB_RUN_ID: "",
    GITHUB_STEP_SUMMARY: "",
    GITHUB_SHA: "fedcba9876543210fedcba9876543210fedcba98",
  };
  const run = (args) => {
    try {
      return { status: 0, stdout: execFileSync(process.execPath, [gate, ...args], { env, encoding: "utf8" }) };
    } catch (error) {
      return { status: error.status, stdout: error.stdout };
    }
  };
  const setUp = (current) => {
    dir = mkdtempSync(join(tmpdir(), "livecheck-gate-"));
    mkdirSync(join(dir, "report"));
    writeFileSync(join(dir, "report", "report.json"), JSON.stringify(current));
  };

  it("says loudly in the comment that a missing baseline file means no comparison", () => {
    setUp(withPhone({ ru: 90 }, { ru: 80 }));
    const result = run([
      "--report", join(dir, "report"), "--baseline", join(dir, "main", "baseline.json"),
      "--comment", join(dir, "comment.md"),
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/::warning::\*\*Coverage not compared:\*\* there is no coverage baseline/);
    const text = readFileSync(join(dir, "comment.md"), "utf8");
    expect(text).toContain("> [!WARNING]");
    expect(text).toContain("| ru@390 | 80 % | – | – | 0 |");
  });

  it("compares with the baseline file per row and writes the summary of a passing run", () => {
    setUp(withPhone({ ru: 91 }, { ru: 79 }));
    mkdirSync(join(dir, "main"));
    writeFileSync(join(dir, "main", "baseline.json"), JSON.stringify(summarize(withPhone({ ru: 90 }, { ru: 80 }), source)));
    const result = run([
      "--report", join(dir, "report"), "--baseline", join(dir, "main", "baseline.json"),
      "--comment", join(dir, "comment.md"), "--summary", join(dir, "summary.json"),
    ]);
    expect(result.status).toBe(0);
    const text = readFileSync(join(dir, "comment.md"), "utf8");
    expect(text).not.toContain("[!WARNING]");
    expect(text).toContain("| ru | 91 % | 90 % | +1 | 0 |");
    expect(text).toContain("| ru@390 | 79 % | 80 % | -1 | 0 |");
    const summary = parseBaseline(readFileSync(join(dir, "summary.json"), "utf8"));
    expect(summary).toMatchObject({ commit: env.GITHUB_SHA, run: null, locales: { ru: { coverage: 91 } } });
    expect(summary.compact.locales.ru.coverage).toBe(79);
  });

  it("fails on a clipped placeholder only with --fail-on-placeholders (#336)", () => {
    const current = withPhone({ ru: 90 }, { ru: 80 });
    current.compact.locales.ru.clippedPlaceholders = [
      { text: "Ключ API", english: "API key", screen: "settings_plugins_bb_harness-key@390", width: 34, needed: 73 },
    ];
    setUp(current);
    const noted = run(["--report", join(dir, "report"), "--comment", join(dir, "comment.md")]);
    expect(noted.status).toBe(0);
    expect(noted.stdout).toContain("note: Clipped placeholders, not counted by this check yet (#336): ru@390 1");
    expect(readFileSync(join(dir, "comment.md"), "utf8")).toContain("### ✅ Live check passed");
    const failed = run(["--report", join(dir, "report"), "--fail-on-placeholders"]);
    expect(failed.status).toBe(1);
    expect(failed.stdout).toContain("::error::ru@390: 1 clipped placeholder(s)");
  });

  it("fails on a clipped label in child elements only with --fail-on-nested (#72)", () => {
    const current = withPhone({ ru: 90 }, { ru: 80 });
    current.locales.ru.clippedNested = [{ text: "Поле ввода bb", screen: "extensions_plugins", width: 300, needed: 320 }];
    setUp(current);
    const noted = run(["--report", join(dir, "report")]);
    expect(noted.status).toBe(0);
    expect(noted.stdout).toContain("note: Clipped labels in child elements, not counted by this check yet (#72): ru 1");
    const failed = run(["--report", join(dir, "report"), "--fail-on-nested"]);
    expect(failed.status).toBe(1);
    expect(failed.stdout).toContain("::error::ru: 1 clipped label(s) in child elements");
  });

  it("fails a drop against a report directory given as --baseline, as before", () => {
    setUp(withPhone({ ru: 70 }, { ru: 80 }));
    mkdirSync(join(dir, "main"));
    writeFileSync(join(dir, "main", "report.json"), JSON.stringify(withPhone({ ru: 90 }, { ru: 80 })));
    const result = run(["--report", join(dir, "report"), "--baseline", join(dir, "main")]);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("ru: coverage dropped by 20 points");
  });

  it("fails a passing run whose summary would be no valid baseline", () => {
    const current = withPhone({ ru: 90 }, { ru: 80 });
    delete current.locales.ru.coverage;
    setUp(current);
    const result = run([
      "--report", join(dir, "report"), "--comment", join(dir, "comment.md"),
      "--summary", join(dir, "summary.json"),
    ]);
    expect(result.status).toBe(1);
    expect(readFileSync(join(dir, "comment.md"), "utf8")).toContain(
      "- the coverage summary is not a valid baseline (locales.ru.coverage is not a percentage)",
    );
    expect(existsSync(join(dir, "summary.json"))).toBe(false);
  });

  it("warns about an unreadable baseline file and writes no summary of a failing run", () => {
    setUp(withPhone({ ru: 90 }, { ru: 80 }, { complete: false, problems: ["ru: home did not load"] }));
    mkdirSync(join(dir, "main"));
    writeFileSync(join(dir, "main", "baseline.json"), "<html>");
    const result = run([
      "--report", join(dir, "report"), "--baseline", join(dir, "main", "baseline.json"),
      "--comment", join(dir, "comment.md"), "--summary", join(dir, "summary.json"),
    ]);
    expect(result.status).toBe(1);
    const text = readFileSync(join(dir, "comment.md"), "utf8");
    expect(text).toMatch(/> \*\*Coverage not compared:\*\* the coverage baseline from `main` is unreadable \(not JSON/);
    expect(existsSync(join(dir, "summary.json"))).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// The popover pass (#132) and the plugin's collection (#133)
// ---------------------------------------------------------------------------

describe("the popover pass and the plugin's collection", () => {
  const popoverRow = (coverage, clipped = []) => ({
    coverage,
    translatedNodes: coverage,
    englishNodes: 100 - coverage,
    screens: [{ screen: "home~menu-theme" }],
    english: [{ text: "Nord", count: 1, screens: ["home~menu-theme"] }],
    clipped,
    opened: { menu: 3, tooltip: 2 },
  });
  const cut = [{ text: "Тёмная", screen: "home~menu-theme", width: 40, needed: 60 }];
  const withPopovers = (extra = {}) =>
    report(
      { ru: 90 },
      {
        popovers: {
          mode: "sample",
          problems: [],
          locales: { ru: popoverRow(80, cut) },
          compact: { width: 390, locales: { ru: popoverRow(70) } },
        },
        collected: { problems: [], locales: { ru: { total: 3, strings: [{ text: "Codex", count: 2 }, { text: "Merge base", count: 1 }, { text: "Rebase", count: 1 }] } } },
        ...extra,
      },
    );

  it("lists the popovers in a table of their own and fails on none of them unless asked to", () => {
    const result = evaluate(withPopovers(), null);
    expect(result.failures).toEqual([]);
    expect(result.popovers).toEqual([
      { code: "ru", opened: 5, coverage: 80, before: undefined, delta: null, english: 1, clipped: 1 },
      { code: "ru@390", opened: 5, coverage: 70, before: undefined, delta: null, english: 1, clipped: 0 },
    ]);
    expect(result.notes.join(" ")).toMatch(/Clipped labels in popovers, not counted by this check yet \(#132\): ru 1/);
    expect(evaluate(withPopovers(), null, { failOnPopovers: true }).failures).toEqual(["ru: 1 clipped label(s) in popovers"]);
    // The screens' verdict and rows are the same without the pass.
    const plain = evaluate(report({ ru: 90 }), null);
    expect(result.rows).toEqual(plain.rows);
  });

  it("keeps them in the baseline, compares the next run with it, and lists only new strings", () => {
    const summary = summarize(withPopovers(), { commit: "abc", run: 1, date: "2026-12-23" });
    expect(() => checkBaseline(summary)).not.toThrow();
    expect(parseBaseline(JSON.stringify(summary))).toEqual(summary);
    expect(summary.popovers.locales.ru).toMatchObject({ coverage: 80, clipped: 1, opened: 5 });
    expect(summary.popovers.compact).toMatchObject({ width: 390, locales: { ru: { coverage: 70 } } });
    expect(summary.collected).toEqual({ ru: ["Codex", "Merge base", "Rebase"] });
    const next = withPopovers({
      collected: { problems: [], locales: { ru: { total: 3, strings: [{ text: "Codex", count: 2 }, { text: "Archive all", count: 1 }, { text: "Rebase", count: 1 }] } } },
    });
    next.popovers.locales.ru.coverage = 85;
    const result = evaluate(next, summary);
    expect(result.failures).toEqual([]);
    expect(result.popovers[0]).toMatchObject({ before: 80, delta: 5 });
    expect(result.collected).toEqual({ compared: true, locales: { ru: { total: 3, fresh: ["Archive all"], onMain: true, cut: false } }, missing: [] });
    const text = comment(result, "", null);
    expect(text).toContain("| ru | 5 | 85 % | 80 % | +5 | 1 | 1 |");
    expect(text).toContain("New untranslated strings against main, collected by the plugin during the walk (#133): ru 1.");
    expect(text).toContain("<details><summary>ru: 1 new</summary>\n\n- Archive all\n");
  });

  it("says that nothing is compared while main's baseline has no collection", () => {
    const result = evaluate(withPopovers(), summarize(report({ ru: 90 })));
    expect(result.collected.compared).toBe(false);
    expect(comment(result, "", null)).toContain("Untranslated strings the plugin collected (#133): ru 3; main's baseline has no collection yet");
    // A run without the collection (a --base run) has no such part.
    expect(evaluate(report({ ru: 90 }), null).collected).toBeNull();
    expect(comment(evaluate(report({ ru: 90 }), null), "", null)).not.toContain("#133");
  });

  it("does not take a collection that could not be read for one with nothing new (review of #450)", () => {
    // main's run read no collection: its baseline has none, and the next run is not compared.
    const failedOnMain = withPopovers({ collected: { problems: ["ru: the collection could not be read"], locales: {} } });
    const summary = summarize(failedOnMain);
    expect(summary.collected).toBeUndefined();
    const next = evaluate(withPopovers(), summary);
    expect(next.collected.compared).toBe(false);
    expect(next.collected.locales.ru.fresh).toEqual([]);
    // Two languages, main collected one of them: the other is named, not listed as all new.
    const two = withPopovers();
    two.locales.de = two.locales.ru;
    two.compact.locales.de = two.compact.locales.ru;
    two.collected.locales.de = { total: 1, strings: [{ text: "Merge base", count: 1 }] };
    const partial = evaluate(two, { ...summarize(report({ ru: 90 })), collected: { ru: ["Codex"] } });
    expect(partial.collected.locales.de).toEqual({ total: 1, fresh: [], onMain: false, cut: false });
    const text = comment(partial, "", null);
    expect(text).toContain("Not compared, main's baseline has no collection of: de.");
    expect(text).toContain("ru: 2 new");
    // This run could not read a language's collection: a warning, not "nothing new".
    const lost = withPopovers({ collected: { problems: ["ru: the collection could not be read: boom"], locales: {} } });
    const result = evaluate(lost, summarize(withPopovers()));
    expect(result.failures).toEqual([]);
    expect(result.collected.missing).toEqual(["ru"]);
    expect(comment(result, "", null)).toContain("The plugin's collection could not be read in ru");
    expect(comment(result, "", null)).not.toContain("No untranslated string the plugin collected is new against main (#133).");
  });

  it("leaves out a part of the baseline it cannot read, and compares the rest (review of #450)", () => {
    const baseline = summarize(withPopovers());
    for (const broken of [
      { ...baseline, collected: { ru: [null, 3, "Codex"] }, popovers: { locales: "nonsense" } },
      { ...baseline, collected: { ru: [null] }, popovers: { locales: { ru: { coverage: 102 } }, compact: { width: { toString: null }, locales: { ru: { coverage: 50 } } } } },
    ]) {
      expect(() => parseBaseline(JSON.stringify(broken))).not.toThrow();
      const result = evaluate(withPopovers(), parseBaseline(JSON.stringify(broken)));
      expect(result.failures).toEqual([]);
      // A list with anything but texts is no collection: not compared, nothing "new".
      expect(result.collected.locales.ru).toMatchObject({ onMain: false, fresh: [] });
      expect(result.popovers.map(({ before }) => before)).toEqual([undefined, undefined]);
      expect(result.rows).toEqual(evaluate(withPopovers(), baseline).rows);
      expect(() => comment(result, "", null)).not.toThrow();
    }
  });

  it("does not say main has no collection when this run read none (review of #450)", () => {
    const lost = withPopovers({ collected: { problems: ["ru: the collection could not be read"], locales: {} } });
    const result = evaluate(lost, { ...summarize(report({ ru: 90 })), collected: { ru: ["Existing"] } });
    expect(result.collected).toMatchObject({ compared: true, missing: ["ru"] });
    const text = comment(result, "", null);
    expect(text).not.toContain("main's baseline has no collection yet");
    expect(text).not.toContain("is new against main");
    expect(text).toContain("The plugin's collection could not be read in ru");
  });

  it("says where a list was cut at bb's limit, here or on main", () => {
    const big = withPopovers();
    big.collected.locales.ru.total = 501;
    const summary = summarize(big);
    expect(summary.collectedCut).toEqual(["ru"]);
    const result = evaluate(withPopovers(), summary);
    expect(result.collected.locales.ru.cut).toBe(true);
    expect(comment(result, "", null)).toContain("was cut at its 500 most frequent strings");
  });

  it("compares no pass of another mode with main, and says when its clipped labels fail", () => {
    const baseline = summarize(withPopovers());
    expect(baseline.popovers.mode).toBe("sample");
    const full = withPopovers();
    full.popovers.mode = "full";
    expect(evaluate(full, baseline).popovers[0].before).toBeUndefined();
    expect(evaluate(withPopovers(), baseline).popovers[0].before).toBe(80);
    // Mixed modes in this run or on main: not compared either.
    const mixed = withPopovers();
    mixed.popovers.mixed = true;
    expect(evaluate(mixed, baseline).popovers[0].before).toBeUndefined();
    expect(summarize(mixed).popovers.mixed).toBe(true);
    expect(evaluate(withPopovers(), summarize(mixed)).popovers[0].before).toBeUndefined();
    // main collected only another language than this run read: said, not dropped.
    const deOnly = evaluate(withPopovers(), { ...summarize(report({ ru: 90 })), collected: { de: ["Codex"] } });
    expect(comment(deOnly, "", null)).toContain("not compared, main's baseline has no collection of: ru");
    const gated = evaluate(withPopovers(), null, { failOnPopovers: true });
    expect(comment(gated, "", null)).toContain("Popover pass (#132): its clipped labels fail this check");
    expect(comment(evaluate(withPopovers(), null), "", null)).toContain("Popover pass (#132), not counted by this check yet");
  });

  it("reads main's collection from a report directory's report.json too", () => {
    const old = withPopovers();
    const result = evaluate(withPopovers(), old);
    expect(result.collected).toEqual({ compared: true, locales: { ru: { total: 3, fresh: [], onMain: true, cut: false } }, missing: [] });
    expect(comment(result, "", null)).toContain("No untranslated string the plugin collected is new against main (#133).");
  });
});
