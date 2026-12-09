import { describe, expect, it } from "vitest";

import { COMMENT_MARKER, comment, evaluate, layouts } from "./livecheck-gate.mjs";

const entries = (locales) =>
  Object.fromEntries(
    Object.entries(locales).map(([code, coverage]) => [code, { coverage, clipped: [] }]),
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
