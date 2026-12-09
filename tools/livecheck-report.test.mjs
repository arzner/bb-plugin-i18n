import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { evaluate, readReports } from "./livecheck-gate.mjs";
import {
  mergeReports,
  registryLocales,
  renderMarkdown,
  selectLocales,
} from "./livecheck-report.mjs";

const one = (code, extra = {}, locale = {}) => ({
  bbApp: "0.51.0",
  complete: true,
  problems: [],
  routes: 20,
  threadsPlanned: 0,
  threads: [],
  locales: {
    [code]: {
      coverage: 90,
      translatedNodes: 90,
      englishNodes: 10,
      screens: Array.from({ length: 20 }, (_, i) => ({ screen: `s${i}`, translated: 1, english: 0 })),
      english: [{ text: "Hello", count: 3, screens: ["home"] }],
      clipped: [],
      ...locale,
    },
  },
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

describe("mergeReports", () => {
  it("merges single-language reports in the expected order", () => {
    const merged = mergeReports([one("ru"), one("de"), one("zh-CN")], ["de", "ru", "zh-CN"]);
    expect(merged.complete).toBe(true);
    expect(merged.problems).toEqual([]);
    expect(Object.keys(merged.locales)).toEqual(["de", "ru", "zh-CN"]);
    expect(merged).toMatchObject({ bbApp: "0.51.0", routes: 20, threadsPlanned: 0 });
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
    expect(text).toContain("Checked 20 screens per language (20 routes planned, 0 of 0 agent threads).");
    expect(text).toContain("| de | 90.0 % | 1 | 1 |");
    expect(text).toContain("| ru | 90.0 % | 1 | 0 |");
    expect(text).toContain('- "Einstellungen" on settings (40px, needs 80px)');
    expect(text).toContain("- 3× Hello");
    expect(text).not.toContain("Not checked");
  });

  it("shows a range when languages checked a different number of screens", () => {
    const merged = mergeReports([one("de"), one("ru", {}, { screens: [] })]);
    expect(renderMarkdown(merged)).toContain("Checked 0–20 screens per language");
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
