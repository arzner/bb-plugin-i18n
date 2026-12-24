import { describe, expect, it } from "vitest";

import { ROOM, WEIGHTS, summaries, tally } from "./measure-summaries.mjs";

describe("measure-summaries (#471)", () => {
  const items = summaries();

  it("builds bb 0.52's summaries of one, two and three concepts, closed and running, each once", () => {
    expect(new Set(items.map((item) => item.en)).size).toBe(items.length);
    const en = new Set(items.map((item) => item.en));
    expect(en.has("Explored 2 files, 1 search, ran 1 command")).toBe(true);
    expect(en.has("Running 1 command, editing 2 files")).toBe(true);
    expect(en.has("Ran 12 tools")).toBe(true);
    expect(en.has("Explored 3 files, edited 3 files, ran 3 commands")).toBe(true);
    // One concept per kind of work: no exploration twice, no two file changes.
    expect([...en].some((text) => /^Edited .*created /.test(text))).toBe(false);
    // "Updating plan" has no count: one summary, its weights summed.
    expect(items.filter((item) => item.en === "Updating plan")).toHaveLength(1);
    const running = WEIGHTS.states.running * WEIGHTS.kinds.plan;
    const counts = [1, 2, 5, 12].reduce((sum, n) => sum + WEIGHTS.counts[n], 0);
    expect(items.find((item) => item.en === "Updating plan").weight).toBe(running * counts);
  });

  it("has #471's common set of 342 and weighs common work with small counts first", () => {
    expect(items.filter((item) => item.common)).toHaveLength(342);
    const weight = (en) => items.find((item) => item.en === en).weight;
    expect(weight("Explored 1 file, ran 1 command")).toBeGreaterThan(weight("Explored 1 file, ran 1 tool"));
    expect(weight("Explored 1 file, ran 1 command")).toBeGreaterThan(weight("Explored 12 files, ran 1 command"));
    expect(weight("Explored 1 file, ran 1 command")).toBeGreaterThan(weight("Exploring 1 file, running 1 command"));
  });

  it("counts a summary cut where the English fits, weighted, against a base", () => {
    const pick = ["Explored 1 file, ran 1 command", "Explored 1 file, ran 1 tool", "Ran 1 command", "Ran 1 tool"];
    const set = items.filter((item) => pick.includes(item.en));
    const run = (widths) => ({
      items: set,
      result: { ru: Object.fromEntries(pick.map((en) => [en, "…"])) },
      widths: { en: Object.fromEntries(pick.map((en) => [en, 200])), tr: { ru: widths } },
    });
    const before = run({ [pick[0]]: ROOM + 1, [pick[1]]: ROOM + 1, [pick[2]]: 100, [pick[3]]: 100 });
    const after = run({ [pick[0]]: ROOM, [pick[1]]: ROOM + 1, [pick[2]]: 100, [pick[3]]: ROOM + 0.5 });
    const was = tally(before, "ru");
    expect(was.cut).toBe(2);
    expect(was.two).toBe(1);
    const now = tally(after, "ru", before);
    expect(now.cut).toBe(2);
    expect(now.single).toBe(1);
    expect(now.newlySingle.map((item) => item.en)).toEqual(["Ran 1 tool"]);
    expect(now.fixed).toBe(1);
    const share = set[1].weight / (set[0].weight + set[1].weight);
    expect(now.two).toBeCloseTo(share);
  });
});
