import { describe, expect, it } from "vitest";

import { compareLayout, compareReports, renderComparison } from "./windows-check-compare.mjs";

const layout = (overrides = {}) => ({
  coverage: 90,
  screens: [{ screen: "settings", translated: 80, english: 9 }],
  english: [{ text: "Git" }],
  clipped: [],
  clippedNested: [],
  clippedPlaceholders: [],
  ...overrides,
});

describe("compareLayout", () => {
  it("finds nothing between equal layouts", () => {
    const result = compareLayout(layout(), layout());
    expect(result.screens).toEqual([]);
    expect(result.lists.english).toEqual({ linux: [], windows: [], both: 1 });
  });

  it("tells what only one OS has, and the screens whose numbers differ", () => {
    const result = compareLayout(
      layout({ screens: [{ screen: "settings", translated: 80, english: 9 }, { screen: "usage", translated: 5, english: 0 }] }),
      layout({ coverage: 88, screens: [{ screen: "settings", translated: 79, english: 10 }], clipped: [{ text: "設定を開く" }] }),
    );
    expect(result.coverage).toEqual({ linux: 90, windows: 88 });
    expect(result.screens.map(({ screen }) => screen)).toEqual(["settings", "usage"]);
    expect(result.screens[1].windows).toBeNull();
    expect(result.lists.clipped).toEqual({ linux: [], windows: ["設定を開く"], both: 0 });
  });

  it("takes a missing layout as empty", () => {
    expect(compareLayout(undefined, layout()).coverage).toEqual({ linux: null, windows: 90 });
  });
});

describe("compareReports and renderComparison", () => {
  const report = (data, problems = []) => ({ problems, locales: { ja: data }, compact: { width: 390, locales: { ja: data } } });

  it("compares both layouts and lists the problems of each run", () => {
    const result = compareReports("ja", report(layout()), report(layout({ english: [] }), ["ja usage: did not load"]));
    expect(result.desktop.lists.english.linux).toEqual(["Git"]);
    expect(result.phone.lists.english.linux).toEqual(["Git"]);
    const markdown = renderComparison([result], {
      ja: { routes: [{ route: "/settings/projects/p", en: { path: ["C:\\a\\Notes"] }, differs: {} }] },
    });
    expect(markdown).toContain("| ja | desktop | 90 | 90 | – | – | english: `Git` |");
    expect(markdown).toContain("- ja, Windows: ja usage: did not load");
    expect(markdown).toContain("| ja | `C:\\a\\Notes` | none |");
  });
});
