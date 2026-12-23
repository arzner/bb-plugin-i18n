import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  checkTemplates,
  EXCLUSIONS_FILE,
  isCovered,
  languageShapes,
  normalizeKey,
  readExclusions,
  readJsonl,
  shapesOf,
  templateReport,
  tierOf,
} from "./snapshot.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("tierOf", () => {
  it("ranks bb itself first and developer plugins last", () => {
    expect(tierOf({ where: ["SettingsView"] })).toBe(1);
    expect(tierOf({ where: ["plugin:git/app"] })).toBe(2);
    expect(tierOf({ where: ["marketplace"] })).toBe(2);
    expect(tierOf({ where: ["plugin:git/server"] })).toBe(3);
    expect(tierOf({ where: ["plugin:plugin-api-docs/app"] })).toBe(4);
    expect(tierOf({ where: ["plugin:plugin-api-docs/app", "index"] })).toBe(1);
  });
});

describe("normalizeKey", () => {
  it("decodes entities and collapses whitespace", () => {
    expect(normalizeKey("  Couldn&apos;t  load&hellip; ")).toBe("Couldn't load…");
  });
});

describe("shapesOf", () => {
  it("reads each alternative with a placeholder, each placeholder as {}", () => {
    expect(shapesOf("{n} processor|{n} processors")).toEqual(["{} processor", "{} processors"]);
    expect(shapesOf("{name} warm worktrees on {name2}")).toEqual(["{} warm worktrees on {}"]);
    expect(shapesOf("Explored {list}")).toEqual(["Explored {}"]);
    expect(shapesOf("{label} ·  paired {label2}")).toEqual(["{} · paired {}"]);
    // An alternative without a placeholder is an exact text.
    expect(shapesOf("now|{n}h")).toEqual(["{}h"]);
    expect(shapesOf("Settings")).toEqual([]);
  });

  it("decodes entities as the dictionary build does", () => {
    expect(shapesOf("Owner&apos;s {n} files")).toEqual(["Owner's {} files"]);
    expect(isCovered("Owner's {} files", new Set(shapesOf("Owner&apos;s {n} files")))).toBe(true);
  });

  it("reads the pieces of a row apart", () => {
    expect(
      shapesOf(
        "__BB_NODE_A__Its __BB_NODE_B__{n} child thread __BB_NODE_C__will be deleted too.|" +
          "__BB_NODE_A__Its __BB_NODE_B__{n} child threads __BB_NODE_C__will be deleted too.",
        { row: true },
      ),
    ).toEqual(["{} child thread", "{} child threads"]);
    expect(shapesOf("__BB_NODE_A__Listed __BB_NODE_B__files in {name}__BB_FIXED_C__", { row: true })).toEqual([
      "files in {}",
    ]);
  });
});

describe("isCovered", () => {
  const shapes = new Set([
    "{} processor",
    "{} processors",
    "{} thread running",
    "{} threads running",
    "{} warm worktrees: worktree of {}",
    "Auto ({})",
    "{} not ready",
    "Open {}",
  ]);

  it("takes a template of the same shape", () => {
    expect(isCovered("{} processors", shapes)).toBe(true);
    expect(isCovered("Auto ({})", shapes)).toBe(true);
  });

  it("reads a slot right after a letter as a word's ending or an optional part", () => {
    // `${n} thread${n === 1 ? "" : "s"} running`
    expect(isCovered("{} thread{} running", shapes)).toBe(true);
    // `${project} warm worktrees${onHost}: worktree of ${folder}`
    expect(isCovered("{} warm worktrees{}: worktree of {}", shapes)).toBe(true);
    expect(isCovered("{} processor{}", shapes)).toBe(true);
    expect(isCovered("{} machine{}", shapes)).toBe(false);
    expect(isCovered("{} swatch{}", new Set(["{} swatches"]))).toBe(true);
  });

  it("takes only a plural ending for such a slot, never another word", () => {
    // `${n} process${n === 1 ? "" : "es"}` is no processor.
    expect(isCovered("{} process{}", shapes)).toBe(false);
    expect(isCovered("{} process{}", new Set(["{} process", "{} processes"]))).toBe(true);
    expect(isCovered("Open{}", new Set(["Opened"]))).toBe(false);
  });

  it("wants a placeholder for any other slot, and the same words", () => {
    expect(isCovered("{} ready", shapes)).toBe(false);
    expect(isCovered("Auto {}", shapes)).toBe(false);
    expect(isCovered("Open {}{}", shapes)).toBe(false);
    expect(isCovered("Open {} now", shapes)).toBe(false);
    // Letters stand only for a slot after a letter, never for a placeholder's words.
    expect(isCovered("Open{}", new Set(["Open in {}"]))).toBe(false);
  });
});

describe("readExclusions", () => {
  let dir;
  const write = (name, value) => {
    const path = join(dir, name);
    writeFileSync(path, typeof value === "string" ? value : JSON.stringify(value));
    return path;
  };

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "snapshot-exclusions-"));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("maps each shape to its group's reason", () => {
    const path = write("ok.json", [
      { why: "Library errors.", shapes: ["Backref {} invalid", "Theme {} missing"] },
      { why: "Not looked at yet.", shapes: ["{} ready"] },
    ]);
    expect(readExclusions(path)).toEqual(
      new Map([
        ["Backref {} invalid", "Library errors."],
        ["Theme {} missing", "Library errors."],
        ["{} ready", "Not looked at yet."],
      ]),
    );
    expect(readExclusions(join(dir, "missing.json"))).toEqual(new Map());
  });

  it.each([
    ["not an array", { why: "x", shapes: ["{} a"] }, /an array of groups/],
    ["an unknown field", [{ why: "x", shapes: ["{} a"], note: "" }], /the fields "why" and "shapes"/],
    ["no reason", [{ why: " ", shapes: ["{} a"] }], /must say why/],
    ["no shapes", [{ why: "x", shapes: [] }], /must list shapes/],
    ["a string", [{ why: "x", shapes: ["Settings"] }], /no template's shape/],
    ["loose whitespace", [{ why: "x", shapes: ["{}  ready"] }], /whitespace/],
    ["shapes out of order", [{ why: "x", shapes: ["{} b", "{} a"] }], /out of order/],
    ["a shape twice", [{ why: "x", shapes: ["{} a", "{} a"] }], /listed twice/],
    [
      "a shape in two groups",
      [
        { why: "x", shapes: ["{} a"] },
        { why: "y", shapes: ["{} a"] },
      ],
      /in another group too/,
    ],
  ])("rejects %s", (name, value, error) => {
    expect(() => readExclusions(write(`${name}.json`, value))).toThrow(error);
  });
});

describe("checkTemplates", () => {
  const templates = [
    { shape: "Auto ({})", where: ["plugin:concurrency-limit/app"], as: ["placeholder"] },
    { shape: "Backref {} invalid", where: ["engine-javascript"], as: ["text"] },
    { shape: "{} ready", where: ["plugin:environment-git-worktree/app"], as: ["text"] },
    { shape: "{} skipped", where: ["SettingsView"], as: ["text"] },
    { shape: "{} tok", where: ["plugin:workflows/app", "thread-detail"], as: ["text"] },
    { shape: "{} processors", where: ["plugin:concurrency-limit/app"], as: ["meta"] },
  ];
  const shapes = new Set(["Auto ({})", "{} processor", "{} processors"]);
  const excluded = new Map([
    ["Backref {} invalid", "Library errors."],
    ["{} processors", "Not looked at yet."],
    ["Gone {}", "Not looked at yet."],
  ]);

  it("sorts bb's templates into covered, excluded and neither, ranked by tier", () => {
    const check = checkTemplates(templates, shapes, excluded);
    expect(check.covered.map((entry) => entry.shape)).toEqual(["Auto ({})", "{} processors"]);
    expect(check.excluded.map((entry) => entry.shape)).toEqual(["Backref {} invalid"]);
    expect(check.uncovered.map((entry) => entry.shape)).toEqual(["{} skipped", "{} tok", "{} ready"]);
    // Exclusions that no longer hold.
    expect(check.coveredExcluded.map((entry) => entry.shape)).toEqual(["{} processors"]);
    expect(check.stale).toEqual(["Gone {}"]);
  });

  it("reports counts, then a warning with the list for each problem", () => {
    const lines = templateReport(checkTemplates(templates, shapes, excluded), "9.9.9");
    expect(lines[0]).toBe(
      `templates of bb 9.9.9: 6, 2 with a template in a language, 1 excluded (${EXCLUSIONS_FILE}), 3 neither`,
    );
    expect(lines.filter((line) => line.startsWith("warning: "))).toEqual([
      expect.stringMatching(/^warning: 3 of bb's templates have no template in any language and no exclusion\. /),
      expect.stringMatching(/^warning: 1 excluded template has a template in a language now; remove it from /),
      expect.stringMatching(/^warning: 1 excluded template is not in bb 9\.9\.9; remove it from /),
    ]);
    expect(lines).toContain('  tier 1  "{} skipped"  (SettingsView; text)');
    expect(lines).toContain('  tier 2  "{} ready"  (plugin:environment-git-worktree/app; text)');
    expect(lines).toContain('  tier 2  "{} processors"  (plugin:concurrency-limit/app; meta)');
    expect(lines).toContain('  "Gone {}"');
  });

  it("is one line when every template has a template or an exclusion", () => {
    const lines = templateReport(
      checkTemplates(templates.slice(0, 2), shapes, new Map([["Backref {} invalid", "Library errors."]])),
      "9.9.9",
    );
    expect(lines).toEqual([
      `templates of bb 9.9.9: 2, 1 with a template in a language, 1 excluded (${EXCLUSIONS_FILE}), 0 neither`,
    ]);
  });
});

describe("languageShapes", () => {
  let dir;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "snapshot-languages-"));
    const file = (path, value) => {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), JSON.stringify(value));
    };
    file("ru/patterns.json", [
      { en: "{n} processor|{n} processors", ru: "…" },
      { en: "On {name}", ru: "", place: "machine" },
    ]);
    file("pt-BR/titles.json", [{ en: "{name} · Settings", "pt-BR": "…", path: "/settings/*" }]);
    file("de/rows.json", [{ en: "__BB_NODE_A__Listed __BB_NODE_B__files in {name}", de: "…" }]);
    file("de/core.json", [{ en: "Settings", de: "Einstellungen" }]);
    // Not a language.
    file("source/patterns.json", [{ en: "{n} source", ru: "…" }]);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("reads the templates, titles and rows of every language, kept English ones too", () => {
    expect([...languageShapes(dir)].sort()).toEqual(
      ["On {}", "files in {}", "{} processor", "{} processors", "{} · Settings"].sort(),
    );
  });
});

describe("the committed snapshot of bb's templates", () => {
  const templates = readJsonl(join(root, "dict", "source", "bb-templates.jsonl"));
  const meta = JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8"));

  it("is sorted, one line per shape, and matches meta.json", () => {
    const shapes = templates.map((entry) => entry.shape);
    expect(shapes).toEqual([...new Set(shapes)].sort());
    expect(shapes.every((shape) => shape.includes("{}"))).toBe(true);
    expect(meta.templates).toBe(templates.length);
  });

  it("has a well-formed exclusion list", () => {
    expect(() => readExclusions(join(root, EXCLUSIONS_FILE))).not.toThrow();
  });

  // What `npm run strings` and `npm run dict` warn about fails here (#273):
  // each of bb's templates has a template in a language or sits in a group
  // with its reason, and the list holds nothing a template covers or this
  // bb no longer has. A new release's templates are triaged before its pull
  // request (docs/RELEASE.md, step 1).
  it("gives each of bb's templates a template in a language or an exclusion with its reason", () => {
    const check = checkTemplates(templates, languageShapes(join(root, "dict")), readExclusions(join(root, EXCLUSIONS_FILE)));
    expect(check.uncovered.map(listed), "no template in any language and no exclusion").toEqual([]);
    expect(check.coveredExcluded.map(listed), "excluded, but a language's template covers it").toEqual([]);
    expect(check.stale, `excluded, but not among the templates of bb ${meta.bbApp}`).toEqual([]);
    expect(templateReport(check, meta.bbApp)).toHaveLength(1);
  });

  it("parks no template without a reason", () => {
    const groups = JSON.parse(readFileSync(join(root, EXCLUSIONS_FILE), "utf8"));
    expect(groups.filter((group) => /^Not looked at yet/u.test(group.why)).map((group) => group.why)).toEqual([]);
  });
});

/** One of bb's templates as a failure lists it: its shape, where bb has it and as what. */
const listed = (entry) => `${JSON.stringify(entry.shape)} (${entry.where.join(", ")}; ${entry.as.join(", ")})`;
