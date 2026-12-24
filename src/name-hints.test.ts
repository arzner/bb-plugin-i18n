// @vitest-environment jsdom
/**
 * Name hints (#145, #146, #187): hints that hold the name their place shows.
 * Here the entries themselves and the sidebar's places: the link over a
 * thread's row ("Open <title>", "Open <title> (unsubmitted draft)") and the
 * menu and new-thread button of a project's or a machine's group ("<name>
 * actions", "New thread in <name>"). Every language of the registry
 * translates them around the name the row shows, keeps that name byte for
 * byte, and nothing else gets these entries: not another label of the same
 * shape, not a title or a name that reads like a key. The places outside
 * the sidebar are in name-places.test.ts.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor, nameHintsFor } from "./engine.js";
import { NAME_HINTS } from "./dictionaries/index.js";
import {
  checkNameHintEntry,
  compileNameHints,
  LABEL_PLACES,
  MAX_NAME_HINT_LENGTH,
  NAME_PLACES,
  SHOWN_LABEL_PLACES,
  SHOWN_NAME_PLACES,
  namesIn,
  readingsIn,
  type NameHintEntry,
  type NameHintRules,
} from "./name-hints.js";
import { MAX_STRING_LENGTH, translateValue, UNCOLLECTED_SELECTOR } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Every name hint each language translates: the shapes bb 0.52 writes, by place. */
const SHAPES: readonly (readonly [string, NameHintEntry["place"]])[] = [
  ["Open {name}", "thread"],
  ["Open {name} (unsubmitted draft)", "thread"],
  ["New thread in {name}", "group"],
  ["{name} actions", "group"],
  ["Open {name}", "machine"],
  ["{name} actions", "machine"],
  ["Open {name} settings", "project"],
  ["{name} actions", "project"],
  ["{name} actions", "folder"],
  ["{name} actions", "plugin"],
  ["Machine: {name}", "terminal"],
  ["{name} warm worktrees", "warm-worktrees"],
  ["{name} warm worktrees on {name2}", "warm-worktrees"],
  ["{name} warm worktrees: worktree of {name2}", "warm-worktrees"],
  ["{name} warm worktrees on {name2}: worktree of {name3}", "warm-worktrees"],
  ["Usage machine: {name}", "usage-machine"],
  ["{name} usage for all accounts", "usage-machine"],
  ["{name} {name2} usage", "usage-machine"],
  ["Remove {name}?", "account"],
  ["Sign in again to {name}", "account"],
  // #208, #162: the catalog's install button and its tooltip, the
  // installed plugins' cards, the banner of plugins that are not running,
  // a skill's card, the handles of the lists sorted by dragging.
  ["Open {name} details", "plugin"],
  ["{name} plugin details", "plugin"],
  ["View details for {name}", "plugin"],
  ["Install {name}", "plugin"],
  ["Install {name} — {label}", "plugin"],
  ["{name} installed", "plugin"],
  ["{name} installed — {label}", "plugin"],
  ["Cancel installing {name}", "plugin"],
  ["Cancelling {name} install", "plugin"],
  ["Installing {name}. Click to cancel.", "plugin"],
  ["Cancelling the {name} install", "plugin"],
  ["View details for {name}", "skill"],
  ["Fork {name} into a new bb skill", "skill"],
  ["Fork {name}", "skill"],
  ["Enable {name}", "marketplace"],
  ["Refresh {name}", "marketplace"],
  ["Remove {name}", "marketplace"],
  ["Reorder {name}", "sortable"],
  // #389, #390: a queued message's system notice, its countdown and bb's
  // words of a retry's status.
  ["{name} finished", "queued-notice"],
  ["{name} failed", "queued-notice"],
  ["{name} was interrupted", "queued-notice"],
  ["{name} needs attention", "queued-notice"],
  ["{name} assigned to you", "queued-notice"],
  ["{name} unassigned", "queued-notice"],
  ["Delivered {name} result", "queued-notice"],
  ["Continued in {name}", "queued-notice"],
  ["in {name}s", "queued-wait"],
  ["in {name}m", "queued-wait"],
  ["in {name}h", "queued-wait"],
  ["in {name}d", "queued-wait"],
  ["attempt {name}", "queued-wait"],
  ["retrying at {name}", "queued-wait"],
  ["retrying at Tomorrow {name}", "queued-wait"],
  ["resuming at {name}", "queued-wait"],
  ["resuming at Tomorrow {name}", "queued-wait"],
  ["held by {name} · {name2}", "queued-wait"],
  // The table of labels around one free value (#375).
  ...LABEL_PLACES.flatMap((row) => row.shapes.map((shape) => [shape, row.place] as const)),
];

const RU: readonly NameHintEntry[] = [
  { en: "Open {name}", text: "Открыть тред «{name}»", place: "thread" },
  { en: "Open {name} (unsubmitted draft)", text: "Открыть тред «{name}» (черновик)", place: "thread" },
  { en: "{name} actions", text: "Действия с разделом «{name}»", place: "group" },
];

describe("name hint entries", () => {
  const check = (entry: { en: string; text: string; place: unknown }) => () =>
    checkNameHintEntry(entry, "patterns.json[0]");

  it("accepts a hint with one {name}, kept once in the translation", () => {
    expect(check({ en: "Open {name}", text: "Открыть «{name}»", place: "thread" })()).toEqual({
      en: "Open {name}",
      text: "Открыть «{name}»",
      place: "thread",
    });
  });

  it.each([
    ["an unknown place", { en: "Open {name}", text: "«{name}»", place: "section" }, /place must be one of/],
    ["a place that is no string", { en: "Open {name}", text: "«{name}»", place: true }, /place must be one of/],
    ["a number", { en: "Open {n}", text: "{n}", place: "thread" }, /exactly one placeholder/],
    ["two names", { en: "{name} in {name2}", text: "{name} {name2}", place: "group" }, /exactly one placeholder/],
    ["no English words", { en: "{name} …", text: "{name}", place: "group" }, /English words/],
    ["two spellings", { en: "Open {name}|Opens {name}", text: "«{name}»", place: "thread" }, /one English spelling/],
    ["no translation", { en: "Open {name}", text: "", place: "thread" }, /no translation/],
    ["plural forms", { en: "Open {name}", text: "«{name}»|«{name}»", place: "thread" }, /no plural forms/],
    ["a translation without the name", { en: "Open {name}", text: "Открыть", place: "thread" }, /exactly once/],
    ["a translation with the name twice", { en: "Open {name}", text: "{name}: {name}", place: "thread" }, /exactly once/],
    ["two names in a place with one", { en: "Machine: {name} on {name2}", text: "{name} {name2}", place: "terminal" }, /exactly one placeholder/],
    ["a second name without the first", { en: "{name2} warm worktrees", text: "{name2}", place: "warm-worktrees" }, /up to \{name3\}/],
    ["a third name without the second", { en: "{name} warm worktrees on {name3}", text: "{name} {name3}", place: "warm-worktrees" }, /up to \{name3\}/],
    [
      "more names than the place shows",
      { en: "{name} on {name2} in {name3} of {name4}", text: "{name} {name2} {name3} {name4}", place: "warm-worktrees" },
      /up to \{name3\}/,
    ],
    ["a name twice", { en: "{name} warm worktrees of {name}", text: "{name}", place: "warm-worktrees" }, /up to \{name3\}/],
    ["a number beside the names", { en: "{name} warm worktrees on {n}", text: "{name} {n}", place: "warm-worktrees" }, /up to \{name3\}/],
    ["two names that touch", { en: "{name}{name2} warm worktrees", text: "{name} {name2}", place: "warm-worktrees" }, /without English words/],
    ["two names with a space between", { en: "Pool {name} {name2}", text: "{name} {name2}", place: "warm-worktrees" }, /without English words/],
    ["two names with a mark between", { en: "Pool {name}: {name2}", text: "{name} {name2}", place: "warm-worktrees" }, /without English words/],
    ["two names that touch where the page gives the first", { en: "{name}{name2} usage", text: "{name} {name2}", place: "usage-machine" }, /without English words/],
    ["two names with two spaces between where the page gives the first", { en: "{name}  {name2} usage", text: "{name} {name2}", place: "usage-machine" }, /without English words/],
    ["the names out of bb's order", { en: "{name2} warm worktrees on {name}", text: "{name} {name2}", place: "warm-worktrees" }, /up to \{name3\}/],
    [
      "a translation without the second name",
      { en: "{name} warm worktrees on {name2}", text: "«{name}»", place: "warm-worktrees" },
      /\{name\}, \{name2\} exactly once each/,
    ],
    [
      "a translation with the second name twice",
      { en: "{name} warm worktrees on {name2}", text: "«{name}» «{name2}» «{name2}»", place: "warm-worktrees" },
      /exactly once each/,
    ],
    ["two labels", { en: "Install {name} — {label}, {label}", text: "{name} {label}", place: "plugin" }, /at most one \{label\}/],
    ["a label without a name", { en: "Install {label}", text: "{label}", place: "plugin" }, /exactly one placeholder/],
    ["a label right after the name", { en: "Install {name}{label}", text: "{name} {label}", place: "plugin" }, /right beside a name/],
    ["a label right before the name", { en: "Install {label}{name} now", text: "{name} {label}", place: "plugin" }, /right beside a name/],
    ["a translation without the label", { en: "Install {name} — {label}", text: "«{name}»", place: "plugin" }, /\{label\} exactly once/],
    ["a translation with the label twice", { en: "Install {name} — {label}", text: "«{name}» {label} {label}", place: "plugin" }, /\{label\} exactly once/],
    ["a label only in the translation", { en: "Install {name}", text: "«{name}» — {label}", place: "plugin" }, /only where the English has it/],
  ])("rejects %s", (_case, entry, message) => {
    expect(check(entry)).toThrow(message);
  });

  it("accepts a hint with several names in a place that shows them, in any order in the translation", () => {
    const entry = {
      en: "{name} warm worktrees on {name2}: worktree of {name3}",
      text: "マシン「{name2}」上の「{name}」：「{name3}」",
      place: "warm-worktrees",
    };
    expect(check(entry)()).toEqual(entry);
  });

  it("accepts bb's label beside the name, once in the English and once in the translation (#208)", () => {
    const entry = { en: "Install {name} — {label}", text: "Установить «{name}» — {label}", place: "plugin" };
    expect(check(entry)()).toEqual(entry);
    const anywhere = { en: "{name} installed — {label}", text: "{label}: «{name}» установлен", place: "plugin" };
    expect(check(anywhere)()).toEqual(anywhere);
  });

  it("takes a space between two names where the page gives the first (the usage panel's machine)", () => {
    const entry = { en: "{name} {name2} usage", text: "Расход {name2} на «{name}»", place: "usage-machine" };
    expect(check(entry)()).toEqual(entry);
    expect(check({ en: "{name} on {name2} usage", text: "{name} {name2}", place: "usage-machine" })()).toBeDefined();
  });

  it("rejects the same place and English twice, and takes the same English for two places", () => {
    expect(() => compileNameHints([...RU, RU[0]!])).toThrow(/listed twice/);
    const both = compileNameHints([...RU, { en: "{name} actions", text: "Действия с машиной «{name}»", place: "machine" }])!;
    expect(both.translate("group", "Acme actions", "Acme")).toBe("Действия с разделом «Acme»");
    expect(both.translate("machine", "Acme actions", "Acme")).toBe("Действия с машиной «Acme»");
    expect(both.translate("folder", "Acme actions", "Acme")).toBeNull();
  });

  it("has nothing to compile without entries", () => {
    expect(compileNameHints([])).toBeNull();
  });

  it("caps a hint like every template", () => {
    expect(MAX_NAME_HINT_LENGTH).toBe(MAX_STRING_LENGTH);
  });
});

describe("a name hint with its place's name", () => {
  const rules = compileNameHints(RU)!;

  it.each([
    ["Open Fix the login bug", "Fix the login bug", "Открыть тред «Fix the login bug»"],
    ["Open Fix the login bug (unsubmitted draft)", "Fix the login bug", "Открыть тред «Fix the login bug» (черновик)"],
    // A title that reads like a key, or holds the words of another hint.
    ["Open settings", "settings", "Открыть тред «settings»"],
    ["Open Notes section actions", "Notes section actions", "Открыть тред «Notes section actions»"],
    ["Open Fix (unsubmitted draft)", "Fix (unsubmitted draft)", "Открыть тред «Fix (unsubmitted draft)»"],
    [
      "Open Fix (unsubmitted draft) (unsubmitted draft)",
      "Fix (unsubmitted draft)",
      "Открыть тред «Fix (unsubmitted draft)» (черновик)",
    ],
    ["Open Fix (unsubmitted draft)", "Fix", "Открыть тред «Fix» (черновик)"],
    // The name where the hint's words stand too: only "Open " + title is a shape.
    ["Open Open", "Open", "Открыть тред «Open»"],
    // Byte for byte, and no replacement pattern of String.replace.
    ["Open Acme\u00a0 Clients", "Acme\u00a0 Clients", "Открыть тред «Acme\u00a0 Clients»"],
    ["Open $& and $1", "$& and $1", "Открыть тред «$& and $1»"],
    ["Open {name}", "{name}", "Открыть тред «{name}»"],
    // bb keeps a line break in a title (its API takes one).
    ["Open First\nSecond", "First\nSecond", "Открыть тред «First\nSecond»"],
    ["Open  spaced ", " spaced ", "Открыть тред « spaced »"],
  ])("translates %j of %j", (hint, name, expected) => {
    expect(rules.translate("thread", hint, name)).toBe(expected);
  });

  it.each([
    ["a name the hint does not hold", "Open Fix", "Bug"],
    ["a hint of no entry", "Close Fix", "Fix"],
    ["a blank name", "Open  ", " "],
    ["the name of another row's kind", "Fix actions", "Fix"],
    // Only the hint bb builds, `Open ${title}`: other spacing is not it.
    ["other spacing around the name", "Open\u00a0Fix", "Fix"],
    ["space before the hint", " Open Fix", "Fix"],
    ["the name in another place", "Open Fix Fix", "Fix"],
  ])("leaves %s English", (_case, hint, name) => {
    expect(rules.translate("thread", hint, name)).toBeNull();
  });

  it("takes a 200-character title, and a longer one too: the hint is compared, not matched", () => {
    for (const title of ["T".repeat(200), "T".repeat(MAX_STRING_LENGTH * 2)]) {
      expect(rules.translate("thread", `Open ${title}`, title)).toBe(`Открыть тред «${title}»`);
      expect(rules.translate("thread", `Open ${title} (unsubmitted draft)`, title)).toBe(`Открыть тред «${title}» (черновик)`);
    }
  });

  it("knows a hint with an entry's words, whatever the name", () => {
    for (const hint of ["Open Fix", "Open Fix (unsubmitted draft)", "Acme actions", "Open First\nSecond"]) {
      expect(rules.fits(hint), hint).toBe(true);
    }
    for (const hint of ["Open", " actions", "Close Fix", "Открыть тред «Fix»"]) expect(rules.fits(hint), hint).toBe(false);
  });

  it("translates a hint with several names only with as many names, each kept whole where the translation puts it", () => {
    const pool = compileNameHints([
      { en: "{name} warm worktrees", text: "Деревья «{name}»", place: "warm-worktrees" },
      { en: "{name} warm worktrees on {name2}", text: "На «{name2}» деревья «{name}»", place: "warm-worktrees" },
      { en: "{name} warm worktrees on {name2}: worktree of {name3}", text: "«{name}» на «{name2}»: «{name3}»", place: "warm-worktrees" },
    ])!;
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees", ["Atlas"])).toBe("Деревья «Atlas»");
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees", "Atlas")).toBe("Деревья «Atlas»");
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas", "Box"])).toBe("На «Box» деревья «Atlas»");
    expect(pool.translate("warm-worktrees", "A on B warm worktrees on C", ["A on B", "C"])).toBe("На «C» деревья «A on B»");
    expect(pool.translate("warm-worktrees", "A warm worktrees on B warm worktrees on C", ["A warm worktrees on B", "C"])).toBe(
      "На «C» деревья «A warm worktrees on B»",
    );
    expect(pool.translate("warm-worktrees", "$1 warm worktrees on $&: worktree of {name}", ["$1", "$&", "{name}"])).toBe(
      "«$1» на «$&»: «{name}»",
    );
    // The names must be the ones the hint was built from, as many as the entry has.
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas"])).toBeNull();
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas warm worktrees on", "Box"])).toBeNull();
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas", "Box", "docs"])).toBeNull();
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas", " "])).toBeNull();
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas", "Box"], ["Atlas"])).toBeNull();
    expect(pool.translate("warm-worktrees", "Atlas warm worktrees on Box", ["Atlas", "Box"], ["Атлас", "Бокс"])).toBe("На «Бокс» деревья «Атлас»");
    expect(pool.fits("Atlas warm worktrees on Box: worktree of docs")).toBe(true);
    expect(pool.fits(" warm worktrees")).toBe(false);
    expect(pool.fits("Atlas warm worktrees on : worktree of docs")).toBe(true);
  });

  it("reads the names of a hint without its place, the first slot taking the most", () => {
    expect(namesIn("{name} warm worktrees on {name2}", "Atlas warm worktrees on Box")).toEqual(["Atlas", "Box"]);
    expect(namesIn("{name} warm worktrees on {name2}", "A warm worktrees on B warm worktrees on C")).toEqual(["A warm worktrees on B", "C"]);
    expect(namesIn("Machine: {name}", "Machine: Machine: Box")).toEqual(["Machine: Box"]);
    expect(namesIn("{name} warm worktrees on {name2}", "Atlas warm worktrees")).toBeNull();
  });

  it("lists every reading of two names side by side, the first slot taking the most first", () => {
    expect(readingsIn("{name} {name2} usage", "Server Claude Code usage")).toEqual([
      ["Server Claude", "Code"],
      ["Server", "Claude Code"],
    ]);
    expect(readingsIn("{name} {name2} usage", "East  coast Codex usage")).toEqual([
      ["East  coast", "Codex"],
      ["East ", "coast Codex"],
      ["East", " coast Codex"],
    ]);
    expect(readingsIn("{name} {name2} usage", "Server usage")).toEqual([]);
    expect(readingsIn("{name} {name2} usage", "Server Codex")).toEqual([]);
    expect(readingsIn("Usage machine: {name}", "Usage machine: Server")).toEqual([["Server"]]);
    // Every place between the words: nine readings of ten words, the last "A" and the rest.
    const many = readingsIn("{name} {name2} usage", "A B C D E F G H I J usage");
    expect(many).toHaveLength(9);
    expect(many.at(-1)).toEqual(["A", "B C D E F G H I J"]);
  });

  it("tells whether a text has an entry's words in one pass, a long one too", () => {
    const rules = compileNameHints([
      { en: "{name} {name2} usage", text: "{name2} — {name}", place: "usage-machine" },
      { en: "Remove {name}?", text: "Убрать {name}?", place: "account" },
    ])!;
    for (const hint of ["Server Codex usage", "A  B usage", "Remove x?", "Remove ??"]) expect(rules.fits(hint), hint).toBe(true);
    for (const hint of ["Server usage", " usage", "Remove ?", "Remove x", "Server Codex usage "]) expect(rules.fits(hint), hint).toBe(false);
    // A long text of spaces neither matches nor takes long (a regex of
    // `[\s\S]+` slots backtracks over it).
    const long = `${" ".repeat(50_000)}x`;
    const started = performance.now();
    expect(rules.fits(long)).toBe(false);
    expect(rules.fits(`${long} usage`)).toBe(true);
    expect(performance.now() - started).toBeLessThan(200);
  });

  describe("with bb's label beside the name (#208)", () => {
    const install = compileNameHints([
      { en: "Install {name}", text: "Установить «{name}»", place: "plugin" },
      { en: "Install {name} — {label}", text: "Установить «{name}» — {label}", place: "plugin" },
      { en: "{name} installed — {label}", text: "«{name}» установлен — {label}", place: "plugin" },
      { en: "{name} installed — Built in", text: "«{name}» встроен", place: "plugin" },
    ])!;
    const label = (value: string) => `[${value}]`;

    it("translates the label as the translator gives it, the name as the place shows it", () => {
      expect(install.translate("plugin", "Install Acme — 41 installs", "Acme", "Acme", label)).toBe("Установить «Acme» — [41 installs]");
      expect(install.translate("plugin", "Install Memory — New", "Memory", "Память", label)).toBe("Установить «Память» — [New]");
      expect(install.translate("plugin", "Install Acme", "Acme", "Acme", label)).toBe("Установить «Acme»");
      // Without a translator the label stays as bb wrote it.
      expect(install.translate("plugin", "Install Acme — New", "Acme")).toBe("Установить «Acme» — New");
    });

    it("reads the label after the whole name, whatever the name holds", () => {
      expect(install.translate("plugin", "Install A — B — New", "A — B", "A — B", label)).toBe("Установить «A — B» — [New]");
      expect(install.translate("plugin", "Install A — B — New", "A", "A", label)).toBe("Установить «A» — [B — New]");
      expect(install.translate("plugin", "Install $& — $1", "$&", "$&", () => "$`")).toBe("Установить «$&» — $`");
    });

    it("takes an entry without a label before one with, where both hold", () => {
      expect(install.translate("plugin", "Acme installed — Built in", "Acme", "Acme", label)).toBe("«Acme» встроен");
      expect(install.translate("plugin", "Acme installed — New", "Acme", "Acme", label)).toBe("«Acme» установлен — [New]");
    });

    it.each([
      ["no label", "Install Acme — "],
      ["a label with a blank edge", "Install Acme —  New"],
      ["a label that ends blank", "Install Acme — New "],
      ["a label over two lines", "Install Acme — 41\ninstalls"],
      ["another name", "Install Other — New"],
    ])("leaves %s English", (_case, hint) => {
      expect(install.translate("plugin", hint, "Acme", "Acme", label)).toBeNull();
    });

    it("knows the label's words, and reads a hint's names without its label", () => {
      expect(install.fits("Install Acme — New")).toBe(true);
      expect(install.fits("Acme installed — 41 installs")).toBe(true);
      expect(install.fits("Acme installed")).toBe(false);
      expect(namesIn("Install {name} — {label}", "Install A — B — 41 installs")).toEqual(["A — B"]);
      expect(namesIn("{name} installed — {label}", "Acme installed — Built in")).toEqual(["Acme"]);
    });
  });

  it("translates a group's hint around the group's whole name", () => {
    expect(rules.translate("group", "QA section actions", "QA section")).toBe("Действия с разделом «QA section»");
    expect(rules.translate("group", "Collapse QA section", "QA")).toBeNull();
    expect(rules.translate("group", "Open QA", "QA")).toBeNull();
  });
});

describe.each(REGISTRY)("name hint entries of %s", (locale) => {
  const rules = nameHintsFor(locale);
  const templates = patternsFor(locale);

  it("has every shape bb writes, each valid", () => {
    expect(rules).not.toBeNull();
    for (const [en, place] of SHAPES) {
      const entry = NAME_HINTS[locale].find((found) => found.en === en && found.place === place);
      expect(entry, `${en} (${place})`).toBeDefined();
      expect(checkNameHintEntry(entry!, `${locale}: ${en}`)).toEqual(entry);
    }
    const places: readonly string[] = [...NAME_PLACES, ...LABEL_PLACES.map((row) => row.place)];
    for (const entry of NAME_HINTS[locale]) expect(places).toContain(entry.place);
  });

  it.each([
    "Open Acme",
    "Open Acme (unsubmitted draft)",
    "New thread in Acme",
    "Acme actions",
    "Open Acme settings",
    "Machine: Acme",
    "Acme warm worktrees",
    "Acme warm worktrees on Box",
    "Acme warm worktrees: worktree of docs",
    "Acme warm worktrees on Box: worktree of docs",
    "Usage machine: Acme",
    "Acme usage for all accounts",
    "Acme Codex usage",
    "Remove Acme?",
    "Sign in again to Acme",
  ])(
    "never matches %j as an ordinary template",
    (label) => {
      expect(templates.match(label)).toBeNull();
      expect(translateValue(dictionaryFor(locale), label, templates)).toBeNull();
    },
  );
});

/**
 * A thread's row in the sidebar as bb 0.52's thread-list plugin renders it:
 * the empty link over the row, then the title in bb's ThreadTitle.
 */
const threadRow = (title: string, draft = false, id = "t1") =>
  `<div data-sidebar-rename-row=""><span class="relative flex min-w-0 flex-1">` +
  `<a id="${id}-link" href="/threads/${id}" draggable="false" data-sidebar-thread-shortcut-target=""` +
  ` data-sidebar-thread-id="${id}" data-sidebar-rename-anchor=""` +
  ` aria-label="Open ${escape(title)}${draft ? " (unsubmitted draft)" : ""}" class="absolute inset-0"></a>` +
  `<span class="contents"><span class="pointer-events-none relative flex min-w-0 items-center">` +
  `<span id="${id}-title" class="bb-thread-title" title="${escape(title)}"><span class="truncate whitespace-pre">${escape(title)}</span></span>` +
  `</span></span></span>` +
  `<span data-sidebar-thread-trailing=""><button type="button" id="${id}-menu" aria-label="Thread actions"></button></span></div>`;

/** The header of a project's or a machine's group, as bb 0.52 renders it, with a thread row below. */
function groupHeader(kind: "project" | "machine" | "section", name: string, id: string) {
  const labels =
    kind === "section"
      ? [`Collapse ${name} section`, `New thread in ${name} section`, `${name} section actions`]
      : [`Collapse ${name} section`, `New thread in ${name}`, `${name} actions`];
  const header =
    `<div data-sidebar-sticky-group="" data-sidebar-rename-row=""${kind === "section" ? ` data-sidebar-section-id="${id}"` : ""}>` +
    `<div role="button" data-sidebar="group-label"><span><span title="${escape(name)}">${escape(name)}</span>` +
    `<button type="button" id="${id}-toggle" aria-label="${escape(labels[0]!)}"></button></span>` +
    `<span data-sidebar-row-controls=""><button type="button" id="${id}-new" aria-label="${escape(labels[1]!)}"></button>` +
    `<button type="button" id="${id}-menu" aria-label="${escape(labels[2]!)}"></button></span></div></div>` +
    `<div class="mt-1">${threadRow("Today", false, `${id}-thread`)}</div>`;
  if (kind === "project") return `<div data-sidebar-project-id="${id}">${header}</div>`;
  if (kind === "machine") return `<div data-sidebar-visibility-group="machine:${id}">${header}</div>`;
  return header;
}

describe.each(REGISTRY)("sidebar name hints on the page in %s", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);
  const hint = (id: string) => document.getElementById(id)!.getAttribute("aria-label");

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  const TITLES = [
    "Fix the login bug",
    // An exact key in every language: "Open settings".
    "settings",
    "Notes section actions",
    "Fix (unsubmitted draft)",
    "Acme\u00a0Clients  2",
    "First\nSecond",
    "T".repeat(200),
  ];

  it.each(TITLES)("translates the row link around the title %j and keeps it byte for byte", (title) => {
    start(threadRow(title, false, "a") + threadRow(title, true, "b"));
    for (const [id, english] of [
      ["a-link", `Open ${title}`],
      ["b-link", `Open ${title} (unsubmitted draft)`],
    ] as const) {
      const output = hint(id);
      expect(output, english).toBe(hints.translate("thread", english, title));
      expect(output, english).not.toBe(english);
      expect(output, english).toContain(title);
      // bb's words around the title are translated.
      expect(output!.replace(title, "{name}"), english).not.toContain("unsubmitted");
    }
    expect(document.getElementById("a-title")!.textContent).toBe(title);
    expect(document.getElementById("a-title")!.getAttribute("title")).toBe(title);
  });

  it("never translates the row link by an exact key", () => {
    expect(exact("Open settings")).not.toBeNull();
    start(threadRow("settings"));
    expect(hint("t1-link")).not.toBe(exact("Open settings"));
    expect(hint("t1-link")).toContain("settings");
  });

  it("leaves the row link English when the row shows another title or none", () => {
    start(
      threadRow("Fix the login bug", false, "a").replace('title="Fix the login bug"', 'title="Fix the logout bug"') +
        threadRow("Fix the login bug", false, "b").replace(/<span id="b-title"[^>]*>/, "<span>"),
    );
    expect(hint("a-link")).toBe("Open Fix the login bug");
    expect(hint("b-link")).toBe("Open Fix the login bug");
  });

  it("reads the title of the link's own row, not of a row inside it", () => {
    start(
      threadRow("Parent").replace(
        '<span data-sidebar-thread-trailing="">',
        `<div class="nested">${threadRow("Child", false, "t2")}</div><span data-sidebar-thread-trailing="">`,
      ),
    );
    expect(hint("t1-link")).toBe(hints.translate("thread", "Open Parent", "Parent"));
    expect(hint("t2-link")).toBe(hints.translate("thread", "Open Child", "Child"));
  });

  it("translates the row link again when bb renames the thread or the draft changes, and puts it back on stop", async () => {
    const instance = start(threadRow("Fix the login bug"));
    const link = document.getElementById("t1-link")!;
    const title = document.getElementById("t1-title")!;
    title.setAttribute("title", "Ship it");
    title.firstElementChild!.textContent = "Ship it";
    link.setAttribute("aria-label", "Open Ship it");
    await Promise.resolve();
    instance.flush();
    expect(link.getAttribute("aria-label")).toBe(hints.translate("thread", "Open Ship it", "Ship it"));
    link.setAttribute("aria-label", "Open Ship it (unsubmitted draft)");
    await Promise.resolve();
    instance.flush();
    expect(link.getAttribute("aria-label")).toBe(hints.translate("thread", "Open Ship it (unsubmitted draft)", "Ship it"));
    instance.stop();
    translator = null;
    expect(link.getAttribute("aria-label")).toBe("Open Ship it (unsubmitted draft)");
  });

  it("translates the row link when bb puts the title back after a rename is given up", () => {
    // While the title is edited, bb shows an input in its place.
    const markup = threadRow("Fix the login bug");
    const title = /<span id="t1-title"[^>]*>.*?<\/span><\/span>/.exec(markup)![0];
    const instance = start(markup.replace(title, '<input id="t1-input" value="Fix the login bug">'));
    const link = document.getElementById("t1-link")!;
    expect(link.getAttribute("aria-label")).toBe("Open Fix the login bug");
    // Given up: the input goes, the title returns, the link's hint stays.
    const input = document.getElementById("t1-input")!;
    input.insertAdjacentHTML("afterend", title);
    input.remove();
    instance.flush();
    expect(link.getAttribute("aria-label")).toBe(hints.translate("thread", "Open Fix the login bug", "Fix the login bug"));
  });

  it("gives the row link its English back when the title changes and the hint does not", () => {
    const instance = start(threadRow("Fix the login bug"));
    const link = document.getElementById("t1-link")!;
    expect(link.getAttribute("aria-label")).not.toBe("Open Fix the login bug");
    document.getElementById("t1-title")!.setAttribute("title", "Ship it");
    instance.flush();
    expect(link.getAttribute("aria-label")).toBe("Open Fix the login bug");
  });

  it("puts the English back when the row moves under translate=\"no\", and translates it when it moves out", async () => {
    start(`<div id="kept" translate="no"></div><div id="home">${threadRow("Fix the login bug")}</div>`);
    const row = document.querySelector("[data-sidebar-rename-row]")!;
    const link = document.getElementById("t1-link")!;
    const translated = hints.translate("thread", "Open Fix the login bug", "Fix the login bug");
    expect(link.getAttribute("aria-label")).toBe(translated);
    document.getElementById("kept")!.append(row);
    await vi.waitFor(() => expect(link.getAttribute("aria-label")).toBe("Open Fix the login bug"));
    document.getElementById("home")!.append(row);
    await vi.waitFor(() => expect(link.getAttribute("aria-label")).toBe(translated));
  });

  it("collects nothing from the row link", () => {
    const instance = start(threadRow("Fix the login bug") + threadRow("Plan the release", false, "t2"), {
      nameHints: null,
      collectMissing: true,
    });
    expect(document.getElementById("t1-link")!.matches(UNCOLLECTED_SELECTOR)).toBe(true);
    expect(hint("t1-link")).toBe("Open Fix the login bug");
    expect(instance.missingStrings().map(({ text }) => text)).toEqual([]);
  });

  it.each([
    ["project", "Acme Clients"],
    ["machine", "studio-mac"],
    // Named like a key, and like bb's own groups.
    ["project", "Settings"],
    ["project", "Threads"],
    ["machine", "Server"],
    ["machine", "Pinned"],
    // Bait for the section's template: "QA section actions" also reads as
    // the actions of a section "QA".
    ["project", "QA section"],
    ["machine", "East  coast"],
  ] as const)("translates the %s group %j's menu and new-thread button around its name", (kind, name) => {
    start(groupHeader(kind, name, "g"));
    for (const [id, english] of [
      ["g-new", `New thread in ${name}`],
      ["g-menu", `${name} actions`],
    ] as const) {
      const output = hint(id);
      expect(output, english).toBe(hints.translate("group", english, name));
      expect(output, english).not.toBeNull();
      expect(output, english).not.toBe(english);
      expect(output, english).toContain(name);
      // Not bb's entry for its own group of that name, where that one
      // names the group otherwise ("Треды"; German keeps "Threads").
      const builtIn = exact(english);
      if (builtIn !== null && !builtIn.includes(name)) expect(output, english).not.toBe(builtIn);
    }
    expect(hint("g-toggle")).toBe(templates.translate(`Collapse ${name} section`));
    // The thread's own buttons below the header keep their entries.
    expect(hint("g-thread-menu")).toBe(exact("Thread actions"));
  });

  it("gives a group's button its English back when bb moves it out of the header", () => {
    const instance = start(`${groupHeader("project", "Acme", "g")}<main id="main"></main>`);
    const menu = document.getElementById("g-menu")!;
    expect(menu.getAttribute("aria-label")).toBe(hints.translate("group", "Acme actions", "Acme"));
    document.getElementById("main")!.append(menu);
    instance.flush();
    expect(menu.getAttribute("aria-label")).toBe("Acme actions");
  });

  it("leaves a section's labels to the section's templates", () => {
    start(groupHeader("section", "Acme", "s"));
    expect(hint("s-new")).toBe(templates.translate("New thread in Acme section"));
    expect(hint("s-menu")).toBe(templates.translate("Acme section actions"));
  });

  it("keeps bb's own groups and the Personal project with their entries", () => {
    start(
      groupHeader("project", "Personal", "proj_personal") +
        `<div data-sidebar-sticky-group="" data-sidebar-rename-row=""><div data-sidebar="group-label"><span>` +
        `<span title="Threads">Threads</span></span><span><button type="button" id="b-new" aria-label="New thread in Threads"></button>` +
        `<button type="button" id="b-menu" aria-label="Threads actions"></button></span></div></div>`,
    );
    expect(hint("proj_personal-new")).toBe(exact("New thread in Personal"));
    expect(hint("proj_personal-menu")).toBe(exact("Personal actions"));
    expect(hint("b-new")).toBe(exact("New thread in Threads"));
    expect(hint("b-menu")).toBe(exact("Threads actions"));
  });

  it("gives an unrelated \"… actions\" label nothing, outside the sidebar or in a thread's row", () => {
    start(
      `<main><button type="button" id="plain-menu" aria-label="Acme actions">Acme actions</button>` +
        `<button type="button" id="plain-new" aria-label="New thread in Acme"></button>` +
        `<button type="button" id="plain-open" aria-label="Open Acme"></button>` +
        `<button type="button" id="row-actions" aria-label="Row actions"></button></main>` +
        // A machine's row in Settings → Machines that shows no name.
        `<div data-machine-row=""><a id="settings-open" href="/settings/machines/host_1" aria-label="Open Acme"></a>` +
        `<button type="button" id="settings-menu" aria-label="Acme actions"></button></div>` +
        // A thread titled "Acme" with a button that reads like a group's menu.
        threadRow("Acme").replace('aria-label="Thread actions"', 'aria-label="Acme actions"'),
    );
    for (const id of ["plain-menu", "settings-menu", "t1-menu"]) expect(hint(id), id).toBe("Acme actions");
    expect(document.getElementById("plain-menu")!.textContent).toBe("Acme actions");
    expect(hint("plain-new")).toBe("New thread in Acme");
    expect(hint("plain-open")).toBe("Open Acme");
    expect(hint("settings-open")).toBe("Open Acme");
    expect(hint("row-actions")).toBe(exact("Row actions") ?? "Row actions");
  });

  it("leaves the group's hints English without name hints", () => {
    start(groupHeader("project", "Acme Clients", "g"), { nameHints: null });
    expect(hint("g-new")).toBe("New thread in Acme Clients");
    expect(hint("g-menu")).toBe("Acme Clients actions");
  });
});

describe("a language without name hints", () => {
  it("leaves the row link and the group's hints English", () => {
    document.body.innerHTML = threadRow("Fix") + groupHeader("project", "Acme", "g");
    const rules: NameHintRules | null = compileNameHints([]);
    translator = new Translator({
      dictionary: dictionaryFor("ru"),
      templates: patternsFor("ru"),
      nameHints: rules,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    expect(document.getElementById("t1-link")!.getAttribute("aria-label")).toBe("Open Fix");
    expect(document.getElementById("g-menu")!.getAttribute("aria-label")).toBe("Acme actions");
  });
});

/**
 * Claude Code's names of the context-usage breakdown (bb 0.52's Claude Code
 * provider passes them through as labels), and bb's own entries under
 * "Messages". Claude Code owns the names, so the set may change with its
 * releases, and the collection does not bring back a new one: it keeps only
 * strings of bb's snapshot (#134). The glossaries say so.
 */
const CONTEXT_CATEGORIES = [
  "System prompt",
  "System tools",
  "MCP tools",
  "Memory files",
  "Custom agents",
  "Skills",
  "Messages",
  "Free space",
  "Autocompact buffer",
  "Manual compact buffer",
  "Tool results",
  "Assistant messages",
  "User messages",
  "Tool calls",
  "Attachments",
  "Redirected context",
  "Unattributed",
] as const;

describe.each(REGISTRY)("Claude Code's context categories in %s (#146)", (locale) => {
  it.each(CONTEXT_CATEGORIES)("translates %j", (category) => {
    const output = translateValue(dictionaryFor(locale), category, patternsFor(locale));
    // German keeps "Skills" by its glossary.
    if (locale === "de" && category === "Skills") return;
    expect(output).not.toBeNull();
    expect(output).not.toBe(category);
  });
});

describe("SHOWN_NAME_PLACES (#452)", () => {
  it("are places of the code, each with entries in every language", () => {
    for (const place of SHOWN_LABEL_PLACES) expect(SHOWN_NAME_PLACES.has(place), place).toBe(true);
    for (const place of SHOWN_NAME_PLACES) {
      expect(NAME_PLACES as readonly string[]).toContain(place);
      for (const locale of REGISTRY) expect(NAME_HINTS[locale].some((entry) => entry.place === place), `${locale}: ${place}`).toBe(true);
    }
  });
});
