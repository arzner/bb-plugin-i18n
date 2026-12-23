import { describe, expect, it } from "vitest";

import { compilePatterns } from "./patterns.js";
import {
  compileRowEntry,
  compileRows,
  decodeRow,
  describeSlots,
  literalsOf,
  parseRowEntries,
  splitMarkers,
  type RowEntry,
  type RowPiece,
  type RowRules,
} from "./rows.js";
import { translateValue } from "./translate.js";

const A = "__BB_NODE_A__";
const B = "__BB_NODE_B__";
const C = "__BB_NODE_C__";
const FB = "__BB_FIXED_B__";
const FC = "__BB_FIXED_C__";

const APPROVAL: RowEntry = {
  en: `${A}Waiting for approval ${B}to run ${FC}`,
  text: `${A}Ожидание одобрения ${B}на запуск ${FC}`,
};
const CHILDREN: RowEntry = {
  en: `${A}Its ${B}{n} child thread ${C}will be deleted too.|${A}Its ${B}{n} child threads ${C}will be deleted too.`,
  text:
    `${A}Его ${B}{n} дочерний тред ${C}тоже будет удален.|` +
    `${A}Его ${B}{n} дочерних треда ${C}тоже будут удалены.|` +
    `${A}Его ${B}{n} дочерних тредов ${C}тоже будут удалены.`,
};
const LISTED: RowEntry = {
  en: `${A}Listed ${B}files in {name}`,
  text: `${A}Hat ${B}Dateien in {name} aufgelistet`,
};
const LISTED_RU: RowEntry = { en: `${A}Listed ${B}files in {name}`, text: `${A}Выведены ${B}файлы в {name}` };

const piece = (text: string | null, locked = false): RowPiece => ({ text, locked });
const pieces = (...texts: string[]) => texts.map((text) => piece(text));

describe("splitMarkers", () => {
  it("splits a marker string into slots with their raw text", () => {
    expect(splitMarkers(`${A}Waiting ${B}to run ${FC}`)).toEqual([
      { kind: "NODE", letter: "A", raw: "Waiting " },
      { kind: "NODE", letter: "B", raw: "to run " },
      { kind: "FIXED", letter: "C", raw: "" },
    ]);
  });

  it("takes whitespace before the first marker", () => {
    expect(splitMarkers(`  ${A}x${B}y`)).toHaveLength(2);
  });

  it("rejects text before the first marker, no marker and broken markers", () => {
    expect(splitMarkers(`Foreign ${A}x${B}y`)).toBeNull();
    expect(splitMarkers("no markers")).toBeNull();
    expect(splitMarkers(`${A}x__BB_NODE_B_y`)).toBeNull();
    expect(splitMarkers(`${A}x__BB_NODE_b__y`)).toBeNull();
    expect(splitMarkers(`${A}x__BB`)).toBeNull();
  });
});

describe("decodeRow", () => {
  const english = splitMarkers(`${A}Run ${FB}${C}safely.`)!;

  it("returns the slot texts of a translation with the same markers", () => {
    expect(decodeRow(`${A}Запусти ${FB}${C}безопасно.`, english)).toEqual(["Запусти", "", "безопасно."]);
  });

  it("allows an empty translated slot", () => {
    expect(decodeRow(`${A}Запусти безопасно ${FB}${C}`, english)).toEqual(["Запусти безопасно", "", ""]);
  });

  it("rejects injected text before the first marker", () => {
    expect(decodeRow(`Чужой текст ${A}Запусти ${FB}${C}безопасно.`, english)).toBeNull();
  });

  it("rejects a filled fixed slot", () => {
    expect(decodeRow(`${A}Запусти ${FB}изменённый код ${C}безопасно.`, english)).toBeNull();
  });

  it("rejects reordered, missing, doubled and changed markers", () => {
    expect(decodeRow(`${C}безопасно ${A}Запусти ${FB}`, english)).toBeNull();
    expect(decodeRow(`${A}Запусти ${FB}`, english)).toBeNull();
    expect(decodeRow(`${A}Запусти ${FB}${C}безопасно ${C}.`, english)).toBeNull();
    expect(decodeRow(`${A}Запусти __BB_NODE_B__${C}безопасно.`, english)).toBeNull();
    expect(decodeRow(`${A}Запусти ${FB}__BB_NODE_D__безопасно.`, english)).toBeNull();
    expect(decodeRow(`${A}Запусти ${FB}${C}безопасно __BB_NODE_D__.`, english)).toBeNull();
  });

  it("rejects a translation without markers", () => {
    expect(decodeRow("Запусти безопасно.", english)).toBeNull();
  });
});

describe("compileRowEntry", () => {
  const compile = (en: string, text: string, locale = "ru") => () => compileRowEntry(locale, { en, text });

  it("accepts the documented shapes", () => {
    expect(compile(APPROVAL.en, APPROVAL.text)).not.toThrow();
    expect(compile(CHILDREN.en, CHILDREN.text)).not.toThrow();
    expect(compile(LISTED.en, LISTED.text, "de")).not.toThrow();
  });

  it("needs markers A, B, … in order, at least two pieces, at most 26", () => {
    expect(compile(`${B}x ${A}y`, `${B}x ${A}y`)).toThrow(/letters run A, B, C/);
    expect(compile(`${A}Waiting`, `${A}Ожидание`)).toThrow(/at least two pieces/);
    expect(compile("Waiting to run", "Ожидание")).toThrow(/must start with a marker/);
    const many = Array.from({ length: 27 }, (_, index) => `__BB_NODE_${String.fromCharCode(65 + (index % 26))}__x`).join("");
    expect(compile(many, many)).toThrow();
  });

  it("needs a translated slot of English words without placeholders", () => {
    expect(compile(`${A}{n} ${FB}`, `${A}{n} ${FB}`)).toThrow(/English words without placeholders/);
    expect(compile(`${A}1 ${B}{n}`, `${A}x ${B}y`)).toThrow(/English words without placeholders/);
  });

  it("rejects empty translated slots and filled fixed slots in English", () => {
    expect(compile(`${A}Waiting ${B}`, `${A}x ${B}y`)).toThrow(/slot B has no English text/);
    expect(compile(`${A}Waiting ${FB}ls`, `${A}x ${FB}`)).toThrow(/fixed slot B must be empty/);
  });

  it("takes \"trailingSibling\" only on an entry that ends in a fixed slot (#189)", () => {
    const sent = { en: `${A}Sent to ${FB}`, text: `${A}Отправлено в тред ${FB}` };
    expect(() => compileRowEntry("ru", { ...sent, trailingSibling: true })).not.toThrow();
    expect(() => compileRowEntry("ru", { ...APPROVAL, trailingSibling: true })).not.toThrow();
    expect(() => compileRowEntry("ru", { ...LISTED_RU, trailingSibling: true })).toThrow(/ends in a fixed slot/);
    expect(() => compileRowEntry("ru", { ...sent, trailingSibling: false as unknown as true })).toThrow(/true or left out/);
  });

  it("checks placeholders like templates", () => {
    expect(compile(`${A}Listed ${B}files in {path}`, `${A}x ${B}{path}`)).toThrow(/unknown placeholder/);
    expect(compile(`${A}Listed {n} ${B}of {n}`, `${A}x ${B}{n}`)).toThrow(/appears twice/);
    expect(compile(`${A}Listed ${B}{n}{name}`, `${A}x ${B}y`)).toThrow(/touch/);
    expect(compile(`${A}Listed ${B}files`, `${A}x ${B}{name}`)).toThrow(/which English lacks/);
  });

  it("checks plural forms", () => {
    expect(compile(APPROVAL.en, `${APPROVAL.text}|${APPROVAL.text}`)).toThrow(/need a number placeholder/);
    expect(compile(CHILDREN.en, `${CHILDREN.text}|${A}a ${B}b ${C}c|${A}a ${B}b ${C}c`)).toThrow(/5 plural forms/);
    expect(compile(CHILDREN.en, CHILDREN.text, "zh-CN")).toThrow(/3 plural forms/);
  });

  it("rejects a translation form that does not decode", () => {
    expect(compile(APPROVAL.en, `${A}Ожидание ${FC}${B}на запуск`)).toThrow(/translation form 1/);
    expect(compile(APPROVAL.en, `${A}Ожидание ${B}на запуск ${FC}ls -la`)).toThrow(/translation form 1/);
    expect(compile(APPROVAL.en, `Вот: ${A}Ожидание ${B}на запуск ${FC}`)).toThrow(/translation form 1/);
  });

  it("rejects a form that leaves every piece empty, but not one empty piece (#118 review)", () => {
    expect(compile(CHILDREN.en, `${A}${B}${C}`)).toThrow(/leaves every piece empty/);
    expect(compile(APPROVAL.en, `${A}${B}${FC}`)).toThrow(/leaves every piece empty/);
    expect(compile(APPROVAL.en, `${A}実行の承認を待っています：${B}${FC}`, "ja")).not.toThrow();
  });

  it("needs the spellings of an entry to have the same markers and placeholders", () => {
    expect(compile(`${A}Its ${B}{n} child thread|${A}Its ${FB}`, `${A}x ${B}{n}`)).toThrow();
  });
});

describe("slotsOf", () => {
  const rules = compileRows("ru", [APPROVAL, CHILDREN, LISTED_RU])!;
  const slots = (raw: string) => rules.slotsOf(raw.replace(/\s+/g, " ").trim(), raw);

  it("is empty for a text only a fixed slot takes", () => {
    expect(slots("ls -la")).toBe("");
    expect(slots("Running")).toBe("");
  });

  it("tells texts that fit other slots apart and keeps texts that fit the same together", () => {
    expect(slots("to run")).not.toBe("");
    expect(slots("to run")).not.toBe(slots("Listed"));
    // Both are counts of the same plural slot: the same rows come of them.
    expect(slots("3 child threads")).toBe(slots("4 child threads"));
    expect(slots("3 child threads")).not.toBe("");
    expect(slots("files in src")).toBe(slots("files in lib"));
  });

  it("checks bb's text as written, as a match does", () => {
    expect(slots("files in src")).not.toBe("");
    // A name with bb's tab inside is no name of the slot.
    expect(slots("files\tin\tsrc")).toBe("");
    expect(rules.triggers("files in src")).toBe(true);
  });
});

describe("compileRows and match", () => {
  const rules = compileRows("ru", [APPROVAL, CHILDREN], { onInvalid: (error) => { throw error; } })!;

  it("is null without entries", () => {
    expect(compileRows("ru", [])).toBeNull();
  });

  it("triggers on a translated slot, exact or with placeholders", () => {
    expect(rules.triggers("Waiting for approval")).toBe(true);
    expect(rules.triggers("to run")).toBe(true);
    expect(rules.triggers("3 child threads")).toBe(true);
    expect(rules.triggers("ls -la")).toBe(false);
    expect(rules.triggers("Waiting")).toBe(false);
  });

  it("matches around any translated piece of the row", () => {
    const row = pieces("Waiting for approval", "to run", "ls -la");
    for (const at of [0, 1]) {
      expect(rules.match(row, at)).toMatchObject({
        start: 0,
        texts: ["Ожидание одобрения", "на запуск", null],
        spaces: [true, true],
      });
    }
  });

  it("takes a value from bb's text as written, matching on the normalized text (#118 review)", () => {
    const listed = compileRows("ru", [LISTED_RU])!;
    const found = listed.match([{ text: "Listed", locked: false }, { text: "files in ./a b", raw: "files in ./a  b", locked: false }], 0);
    expect(found?.texts).toEqual(["Выведены", "файлы в ./a  b"]);
    const plain = listed.match([{ text: "Listed", locked: false }, { text: "files in ./a b", locked: false }], 0);
    expect(plain?.texts).toEqual(["Выведены", "файлы в ./a b"]);
  });

  it("drops bb's whitespace at the edge of a word of the slot, never at the edge of a name (#78)", () => {
    // bb connect: "… to reach it again" + " at me.getbb.app" + ".".
    const at = compileRows("ja", [{ en: `${A}Reach it again ${B}at {name}`, text: `${A}再び ${B}{name} でアクセス` }])!;
    const address = (raw: string) => [
      { text: "Reach it again", locked: false },
      { text: raw.replace(/\s+/g, " ").trim(), raw, locked: false },
    ];
    expect(at.match(address(" at me.getbb.app"), 0)?.texts).toEqual(["再び", "me.getbb.app でアクセス"]);
    expect(at.match(address("at me.getbb.app "), 0)).toBeNull();
    expect(at.match(address("at  me.getbb.app"), 0)).toBeNull();
    const listed = compileRows("ru", [LISTED_RU])!;
    const files = (raw: string) => [{ text: "Listed", locked: false }, { text: raw.trim(), raw, locked: false }];
    expect(listed.match(files(" files in src"), 0)?.texts).toEqual(["Выведены", "файлы в src"]);
    expect(listed.match(files("files in src "), 0)).toBeNull();
  });

  it("leaves a piece the user translates as a whole to the user: the row is read piece by piece (#118 review, #171)", () => {
    const mine = compileRows("ru", [LISTED_RU], { overridden: { "files in src": "файлы в src" } })!;
    expect(mine.match(pieces("Listed", "files in src"), 0)).toEqual({
      entry: LISTED_RU,
      start: 0,
      texts: ["Listed", "files in src"],
      spaces: [true],
      pieceWise: true,
    });
    expect(mine.match(pieces("Listed", "files in src"), 1)?.pieceWise).toBe(true);
    expect(mine.match(pieces("Listed", "files in lib"), 0)).toEqual({
      entry: LISTED_RU,
      start: 0,
      texts: ["Выведены", "файлы в lib"],
      spaces: [true],
    });
  });

  it("finds the row among pieces before and after it", () => {
    const found = rules.match(pieces("This will stop current work.", "Its", "1 child thread", "will be deleted too.", "Done"), 2);
    expect(found).toMatchObject({ start: 1, texts: ["Его", "1 дочерний тред", "тоже будет удален."] });
  });

  it("picks the plural form by the number", () => {
    const text = (count: number, noun: string) =>
      rules.match(pieces("Its", `${count} ${noun}`, "will be deleted too."), 0)?.texts;
    expect(text(1, "child thread")).toEqual(["Его", "1 дочерний тред", "тоже будет удален."]);
    expect(text(3, "child threads")).toEqual(["Его", "3 дочерних треда", "тоже будут удалены."]);
    expect(text(11, "child threads")).toEqual(["Его", "11 дочерних тредов", "тоже будут удалены."]);
    expect(text(21, "child threads")).toEqual(["Его", "21 дочерний тред", "тоже будет удален."]);
  });

  it("takes any text into a fixed slot, even a locked one", () => {
    expect(rules.match([piece("Waiting for approval"), piece("to run"), piece("rm -rf", true)], 0)).not.toBeNull();
    expect(rules.match([piece("Waiting for approval"), piece("to run"), piece(null)], 0)).not.toBeNull();
  });

  it("never matches a locked or overlong piece with a translated slot", () => {
    expect(rules.match([piece("Waiting for approval", true), piece("to run"), piece("ls")], 1)).toBeNull();
    expect(rules.match([piece("Waiting for approval"), piece(null), piece("ls")], 0)).toBeNull();
  });

  it("needs every piece of the row", () => {
    expect(rules.match(pieces("Waiting for approval", "to run"), 0)).toBeNull();
    expect(rules.match(pieces("Waiting for approval", "to use", "ls"), 0)).toBeNull();
    expect(rules.match(pieces("Its", "a child thread", "will be deleted too."), 0)).toBeNull();
  });

  it("tries the most specific entry first", () => {
    const specific: RowEntry = { en: `${A}Waiting for approval ${B}to run ${C}now`, text: `${A}a ${B}b ${C}c` };
    const both = compileRows("ru", [APPROVAL, specific])!;
    expect(both.match(pieces("Waiting for approval", "to run", "now"), 0)?.texts).toEqual(["a", "b", "c"]);
    expect(both.match(pieces("Waiting for approval", "to run", "later"), 0)?.texts).toEqual([
      "Ожидание одобрения",
      "на запуск",
      null,
    ]);
  });

  it("reads spaces at slot boundaries from the translation", () => {
    const zh = compileRows("zh-CN", [
      { en: APPROVAL.en, text: `${A}正在等待批准${B}以运行 ${FC}` },
    ])!;
    expect(zh.match(pieces("Waiting for approval", "to run", "ls"), 0)?.spaces).toEqual([false, true]);
  });

  it("skips an entry that does not compile, or reports it", () => {
    const broken: RowEntry = { en: APPROVAL.en, text: `${A}x ${FC}${B}y` };
    expect(compileRows("ru", [broken])).toBeNull();
    const errors: string[] = [];
    const kept = compileRows("ru", [broken, APPROVAL], { onInvalid: (error) => errors.push(error.message) });
    expect(kept?.size).toBe(1);
    expect(errors).toHaveLength(1);
  });

  it("reads a row with a piece the user translates piece by piece, its fixed slots kept (#171)", () => {
    const mine = compileRows("ru", [APPROVAL], { overridden: { "Waiting for approval": "Жду" } })!;
    // Told by the entry as before: every piece in place, any text in the fixed slot.
    expect(mine.match([piece("Waiting for approval"), piece("to run"), piece("Settings", true)], 1)).toEqual({
      entry: APPROVAL,
      start: 0,
      texts: ["Waiting for approval", "to run", null],
      spaces: [true, true],
      pieceWise: true,
    });
    expect(mine.match(pieces("Waiting for approval", "to use", "ls"), 0)).toBeNull();
    expect(mine.match([piece("Waiting for approval", true), piece("to run"), piece("ls")], 0)).toBeNull();
    // A user entry for no piece of the row leaves it whole.
    const other = compileRows("ru", [APPROVAL], { overridden: { Settings: "Опции" } })!;
    expect(other.match(pieces("Waiting for approval", "to run", "Settings"), 2)).toBeNull();
    expect(other.match(pieces("Waiting for approval", "to run", "Settings"), 0)?.pieceWise).toBeUndefined();
  });

  it("reads only the spelling with the user's piece piece by piece (#171)", () => {
    const entry: RowEntry = { en: `${A}Copy ${B}to ${FC}|${A}Duplicate ${B}to ${FC}`, text: `${A}Копировать ${B}в ${FC}` };
    const rules = compileRows("ru", [entry], { overridden: { Copy: "Скопировать" } })!;
    expect(rules.match(pieces("Copy", "to", "Desktop"), 0)?.pieceWise).toBe(true);
    expect(rules.match(pieces("Duplicate", "to", "Desktop"), 0)).toMatchObject({ texts: ["Копировать", "в", null] });
    expect(rules.match(pieces("Duplicate", "to", "Desktop"), 0)?.pieceWise).toBeUndefined();
  });

  it("counts a user entry a piece resolves to as a label, its trailing mark aside (#171)", () => {
    const entry: RowEntry = { en: `${A}Open ${FB} ${C}and discard your unsaved changes?`, text: `${A}Открыть ${FB} ${C}и отбросить изменения?` };
    const user = { "and discard your unsaved changes": "и выбросить мои правки" };
    const row = pieces("Open", "Settings", "and discard your unsaved changes?");
    // Only the key itself counts without the dictionary's lookup.
    expect(compileRows("ru", [entry], { overridden: user })!.match(row, 0)?.pieceWise).toBeUndefined();
    const resolve = (key: string) => (key in user ? key : key.endsWith("?") && key.slice(0, -1) in user ? key.slice(0, -1) : key);
    const rules = compileRows("ru", [entry], { overridden: user, resolve })!;
    expect(rules.match(row, 0)).toMatchObject({ texts: ["Open", null, "and discard your unsaved changes?"], pieceWise: true });
    expect(rules.match(row, 2)?.pieceWise).toBe(true);
  });

  it("finds a row read piece by piece where and as it finds the row without the user's entries (#171)", () => {
    // Rows that meet: the command's place reads "now" in one, "New branch" in
    // another, a fixed first slot in a third.
    const tail: RowEntry = { en: `${A}to run ${B}now`, text: `${A}для запуска ${B}сейчас` };
    const branch: RowEntry = { en: `${A}New ${B}branch`, text: `${A}Новая ${B}ветка` };
    const FA = "__BB_FIXED_A__";
    const deleted: RowEntry = { en: `${FA} ${B}was deleted`, text: `${FA} ${B}удалён` };
    // A row without a fixed slot that holds the user's piece.
    const waiting: RowEntry = { en: `${A}Waiting for approval ${B}to run ${C}now`, text: `${A}a ${B}b ${C}c` };
    const entries = [APPROVAL, tail, branch, deleted, waiting];
    const plain = compileRows("ru", entries)!;
    const mine = compileRows("ru", entries, { overridden: { "Waiting for approval": "Жду" } })!;
    const shapes = [
      pieces("Waiting for approval", "to run", "now"),
      pieces("Waiting for approval", "to run", "New", "branch"),
      pieces("Waiting for approval", "to run", "ls", "was deleted"),
      pieces("Waiting for approval", "to run", "ls", "New", "branch"),
    ];
    for (const row of shapes) {
      row.forEach((_, at) => {
        const without = plain.match(row, at);
        const found = mine.match(row, at);
        expect([found?.entry, found?.start], `${row.map((piece) => piece.text).join(" | ")} @${at}`).toEqual([
          without?.entry,
          without?.start,
        ]);
        expect(found?.pieceWise).toBe(found?.entry === APPROVAL || found?.entry === waiting ? true : undefined);
      });
    }
  });
});

describe("a row's {list} (#122)", () => {
  const ITEMS = compilePatterns("ru", [
    { en: "{n} file|{n} files", text: "{n} файл|{n} файла|{n} файлов" },
    { en: "{n} search|{n} searches", text: "{n} поиск|{n} поиска|{n} поисков" },
    { en: "Step {n}", text: "Шаг {n}" },
  ]);
  const EXPLORED_FILES: RowEntry = {
    en: `${A}Explored ${B}{n} file|${A}Explored ${B}{n} files`,
    text: `${A}Исследовано: ${B}{n} файл|${A}Исследовано: ${B}{n} файла|${A}Исследовано: ${B}{n} файлов`,
  };
  const EXPLORED: RowEntry = { en: `${A}Explored ${B}{list}`, text: `${A}Исследовано: ${B}{list}` };
  const rules = compileRows("ru", [EXPLORED_FILES, EXPLORED], {
    list: (value) => ITEMS.translateList(value),
    onInvalid: (error) => {
      throw error;
    },
  })!;

  it("compiles, and takes {list} as a placeholder of its own", () => {
    const compile = (en: string, text: string) => () => compileRowEntry("ru", { en, text });
    expect(() => compileRowEntry("ru", EXPLORED)).not.toThrow();
    expect(compile(`${A}Explored ${B}{list}`, `${A}x ${B}{list2}`)).toThrow(/which English lacks/);
    expect(compile(`${A}Explored ${B}{lists}`, `${A}x ${B}{lists}`)).toThrow(/unknown placeholder/);
  });

  it("translates every count of the piece with its own plural form", () => {
    expect(rules.match(pieces("Explored", "2 files, 1 search"), 0)?.texts).toEqual(["Исследовано:", "2 файла, 1 поиск"]);
    expect(rules.match(pieces("Explored", "1 search, 5 files"), 1)?.texts).toEqual(["Исследовано:", "1 поиск, 5 файлов"]);
  });

  it("leaves one kind to the more specific entry", () => {
    expect(rules.match(pieces("Explored", "3 files"), 0)?.entry).toBe(EXPLORED_FILES);
    expect(rules.match(pieces("Explored", "3 searches"), 0)?.entry).toBe(EXPLORED);
  });

  it("takes no piece with an item no count template matches", () => {
    expect(rules.match(pieces("Explored", "2 files, ran 1 command"), 0)).toBeNull();
    expect(rules.match(pieces("Explored", "2 files, Step 3"), 0)).toBeNull();
    expect(rules.match(pieces("Explored", "files"), 0)).toBeNull();
    expect(rules.slotsOf("2 files, ran 1 command", "2 files, ran 1 command")).toBe("");
    expect(rules.slotsOf("2 files, 1 search", "2 files, 1 search")).not.toBe("");
  });

  it("takes no piece without the language's list translation", () => {
    const bare = compileRows("ru", [EXPLORED])!;
    expect(bare.match(pieces("Explored", "2 files, 1 search"), 0)).toBeNull();
    expect(bare.slotsOf("2 files, 1 search", "2 files, 1 search")).toBe("");
  });

  it("reads the counts from the key, bb's text as written only checked", () => {
    const raw: RowPiece = { text: "2 files, 1 search", raw: " 2 files,\u00a01 search ", locked: false };
    expect(rules.match([piece("Explored"), raw], 0)?.texts).toEqual(["Исследовано:", "2 файла, 1 поиск"]);
    // No line break, as a template's {list} (#260 review).
    const broken: RowPiece = { text: "2 files, 1 search", raw: "2 files,\r1 search", locked: false };
    expect(rules.match([piece("Explored"), broken], 0)).toBeNull();
  });

  it("reads a list as a template does, whatever count comes first (#260 review)", () => {
    expect(rules.match(pieces("Explored", "1,024 files, 1 search"), 0)?.texts).toEqual([
      "Исследовано:",
      "1,024 файла, 1 поиск",
    ]);
    expect(rules.match(pieces("Explored", "1 search, 1,024 files"), 0)?.texts).toEqual([
      "Исследовано:",
      "1 поиск, 1,024 файла",
    ]);
    expect(ITEMS.translate("1,024 files")).toBe("1,024 файла");
  });
});

describe("a row's {n} grouped as a browser writes it (#400)", () => {
  const NBSP = "\u00a0";
  const NNBSP = "\u202f";
  /** Storage & retention's "<n> worktrees" + " found" (#397), with plural forms. */
  const FOUND: RowEntry = {
    en: `${A}{n} worktree ${B}found|${A}{n} worktrees ${B}found`,
    text:
      `${A}Найдено {n} рабочее дерево${B}|${A}Найдено {n} рабочих дерева${B}|` +
      `${A}Найдено {n} рабочих деревьев${B}|${A}Найдено {n} рабочего дерева${B}`,
  };
  const strict = { onInvalid: (error: Error) => { throw error; } };
  const rules = compileRows("ru", [FOUND], { ...strict, numberLocale: "ru-RU" })!;
  /** The pieces as the translator reads them: the key, and bb's text as written. */
  const found = (written: string, withRaw = true): RowPiece[] => [
    { text: written.replace(/\s+/g, " ").trim(), ...(withRaw ? { raw: written } : {}), locked: false },
    { text: "found", raw: " found", locked: false },
  ];
  const texts = (row: readonly RowPiece[], at = 1) => rules.match(row, at)?.texts ?? null;

  it("reads a count grouped with a no-break or a narrow no-break space, as bb wrote it", () => {
    expect(texts(found(`1${NBSP}000 worktrees`))).toEqual([`Найдено 1${NBSP}000 рабочих деревьев`, ""]);
    expect(texts(found(`1${NNBSP}000 worktrees`))).toEqual([`Найдено 1${NNBSP}000 рабочих деревьев`, ""]);
    expect(texts(found(`1${NBSP}000${NBSP}000 worktrees`))).toEqual([`Найдено 1${NBSP}000${NBSP}000 рабочих деревьев`, ""]);
    // From either piece.
    expect(texts(found(`2${NBSP}000 worktrees`), 0)).toEqual([`Найдено 2${NBSP}000 рабочих деревьев`, ""]);
  });

  it("picks the plural form from the whole count", () => {
    expect(texts(found(`1${NBSP}001 worktree`))).toEqual([`Найдено 1${NBSP}001 рабочее дерево`, ""]);
    expect(texts(found(`1${NBSP}002 worktrees`))).toEqual([`Найдено 1${NBSP}002 рабочих дерева`, ""]);
    expect(texts(found(`5${NBSP}000 worktrees`))).toEqual([`Найдено 5${NBSP}000 рабочих деревьев`, ""]);
    expect(texts(found(`21${NBSP}001 worktree`))).toEqual([`Найдено 21${NBSP}001 рабочее дерево`, ""]);
  });

  it("reads a count grouped with an apostrophe, also from the key alone", () => {
    for (const mark of ["\u2019", "'"]) {
      expect(texts(found(`1${mark}000 worktrees`)), mark).toEqual([`Найдено 1${mark}000 рабочих деревьев`, ""]);
      expect(texts(found(`1${mark}001 worktree`, false)), mark).toEqual([`Найдено 1${mark}001 рабочее дерево`, ""]);
    }
  });

  it("never joins digits an ASCII space or mixed marks stand between", () => {
    expect(texts(found("1 000 worktrees"))).toBeNull();
    // The key alone cannot tell a browser's space from bb's.
    expect(texts(found(`1${NBSP}000 worktrees`, false))).toBeNull();
    expect(texts(found(`1${NBSP}000'000 worktrees`))).toBeNull();
    expect(texts(found(`1${NBSP}00 worktrees`))).toBeNull();
    expect(texts(found(`1${NBSP}0000 worktrees`))).toBeNull();
    expect(rules.slotsOf("1 000 worktrees", "1 000 worktrees")).toBe("");
    expect(rules.slotsOf("1 000 worktrees", `1${NBSP}000 worktrees`)).not.toBe("");
    expect(rules.triggers("1 000 worktrees")).toBe(true);
  });

  it("reads a count grouped with dots where the browser's number format groups so", () => {
    const german = compileRows("ru", [FOUND], { ...strict, numberLocale: "de-DE" })!;
    const english = compileRows("ru", [FOUND], { ...strict, numberLocale: "en-US" })!;
    const of = (row: RowRules, written: string) => row.match(found(written), 1)?.texts ?? null;
    expect(of(german, "1.000 worktrees")).toEqual(["Найдено 1.000 рабочих деревьев", ""]);
    expect(of(german, "1.001 worktree")).toEqual(["Найдено 1.001 рабочее дерево", ""]);
    expect(of(german, "1.000.000 worktrees")).toEqual(["Найдено 1.000.000 рабочих деревьев", ""]);
    expect(of(german, "1.000,000 worktrees")).toBeNull();
    // Elsewhere a dot is a decimal point, as for templates.
    expect(of(english, "1.000 worktree")).toEqual(["Найдено 1.000 рабочее дерево", ""]);
    expect(of(english, "1.000.000 worktrees")).toBeNull();
    expect(of(english, "1,000 worktrees")).toEqual(["Найдено 1,000 рабочих деревьев", ""]);
  });

  it("reads a grouped count only where no entry takes the pieces as before", () => {
    // "<name> found": a worktree named "1 000 worktrees" is that name.
    const named: RowEntry = { en: `${A}{name} ${B}found`, text: `${A}Найдено: {name}${B}` };
    const both = compileRows("ru", [FOUND, named], strict)!;
    expect(both.match(found(`1${NBSP}000 worktrees`), 1)?.entry).toBe(named);
    expect(both.match(found(`1${NBSP}000 worktrees`), 0)?.entry).toBe(named);
    expect(both.match(found("3 worktrees"), 1)?.entry).toBe(FOUND);
  });

  it("reads a grouped count from a search that starts at a word of bb's, and two in one row", () => {
    // Storage & retention's "After " + "<n> days" (`ao`), the question card's "<n>" + " of " + "<n2>".
    const after: RowEntry = {
      en: `${A}After ${B}{n} day|${A}After ${B}{n} days`,
      text: `${A}Через ${B}{n} день|${A}Через ${B}{n} дня|${A}Через ${B}{n} дней`,
    };
    const of: RowEntry = { en: `${A}{n} ${B}of ${C}{n2}`, text: `${A}{n} ${B}из ${C}{n2}` };
    const both = compileRows("ru", [after, of], strict)!;
    const days: RowPiece[] = [
      { text: "After", raw: "After ", locked: false },
      { text: "1 001 days", raw: `1${NBSP}001 days`, locked: false },
    ];
    expect(both.match(days, 0)?.texts).toEqual(["Через", `1${NBSP}001 день`]);
    expect(both.match(days, 1)?.texts).toEqual(["Через", `1${NBSP}001 день`]);
    const counter: RowPiece[] = [
      { text: "1 000", raw: `1${NBSP}000`, locked: false },
      { text: "of", raw: " of ", locked: false },
      { text: "2 000", raw: `2${NBSP}000`, locked: false },
    ];
    for (const at of [0, 1, 2]) expect(both.match(counter, at)?.texts, String(at)).toEqual([`1${NBSP}000`, "из", `2${NBSP}000`]);
    // One count written apart with an ASCII space leaves the row.
    expect(both.match([counter[0]!, counter[1]!, { text: "2 000", raw: "2 000", locked: false }], 1)).toBeNull();
  });

  it("reads counts as templates do, in the browser formats of the registry", () => {
    const forms = (locale: string) => {
      const used = new Set(new Intl.PluralRules(locale).resolvedOptions().pluralCategories);
      return ["zero", "one", "two", "few", "many", "other"].filter((category) => used.has(category as Intl.LDMLPluralRule));
    };
    let read = 0;
    for (const locale of ["ru", "de", "ja", "uk"]) {
      const categories = forms(locale);
      const entry: RowEntry = {
        en: `${A}{n} file ${B}found|${A}{n} files ${B}found`,
        text: categories.map((form) => `${A}{n} ${form}${B}`).join("|"),
      };
      for (const numberLocale of ["ru-RU", "fr-FR", "de-CH", "de-DE", "pt-BR", "en-US"]) {
        const templates = compilePatterns(
          locale,
          [{ en: "{n} file found|{n} files found", text: categories.map((form) => `{n} ${form}`).join("|") }],
          { numberLocale },
        );
        const local = compileRows(locale, [entry], { ...strict, numberLocale })!;
        for (const count of [1000, 1001, 1002, 21000, 1000000]) {
          const written = `${count.toLocaleString(numberLocale)} files`;
          const label = translateValue({}, `${written} found`, templates);
          const shown = local.match(found(written), 1)?.texts[0] ?? null;
          expect(shown, `${locale} ${numberLocale} ${count}`).toBe(label);
          if (shown !== null) read += 1;
        }
      }
    }
    // Every format but en-US's "1,000" is one the rows did not read before.
    expect(read).toBeGreaterThan(4 * 5 * 5);
  });
});

describe("a work summary's later concepts after a row's last piece (#263)", () => {
  const TEMPLATES = compilePatterns(
    "ru",
    [
      { en: "{n} file|{n} files", text: "{n} файл|{n} файла|{n} файлов" },
      { en: "{n} search|{n} searches", text: "{n} поиск|{n} поиска|{n} поисков" },
      { en: "Edited {n} file|Edited {n} files", text: "Изменено: {n} файл|Изменено: {n} файла|Изменено: {n} файлов" },
      { en: "Ran {n} command|Ran {n} commands", text: "Выполнено: {n} команда|Выполнено: {n} команды|Выполнено: {n} команд" },
      { en: "Running {n} command|Running {n} commands", text: "Выполняется: {n} команда|Выполняется: {n} команды|Выполняется: {n} команд" },
    ],
    { workSummaries: true },
  );
  const EXPLORED: RowEntry = { en: `${A}Explored ${B}{list}`, text: `${A}Исследовано: ${B}{list}` };
  const UPDATED: RowEntry = {
    en: `${A}Updated ${B}plan {n} time|${A}Updated ${B}plan {n} times`,
    text: `${A}План обновлён ${B}{n} раз|${A}План обновлён ${B}{n} раза|${A}План обновлён ${B}{n} раз`,
  };
  const UPDATING: RowEntry = { en: `${A}Updating ${B}plan`, text: `${A}Обновление ${B}плана` };
  const SEARCHED: RowEntry = { en: `${A}Searched ${B}for {name}`, text: `${A}Выполнен поиск ${B}«{name}»` };
  const options = {
    list: (value: string) => TEMPLATES.translateList(value),
    summaryTail: (key: string) => TEMPLATES.summaryTail(key),
    onInvalid: (error: Error) => {
      throw error;
    },
  };
  const rules = compileRows("ru", [EXPLORED, UPDATED, UPDATING, SEARCHED], options)!;

  it("shows the row of the first concept with the later concepts after its last piece", () => {
    expect(rules.match(pieces("Explored", "3 files, 1 search, edited 2 files, ran 1 command"), 0)?.texts).toEqual([
      "Исследовано:",
      "3 файла, 1 поиск; изменено: 2 файла; выполнено: 1 команда",
    ]);
    expect(rules.match(pieces("Updated", "plan 2 times, ran 1 command"), 0)?.texts).toEqual([
      "План обновлён",
      "2 раза; выполнено: 1 команда",
    ]);
    expect(rules.match(pieces("Updating", "plan, running 2 commands"), 1)?.texts).toEqual([
      "Обновление",
      "плана; выполняется: 2 команды",
    ]);
  });

  it("knows the piece with later concepts for the slot it fits", () => {
    expect(rules.slotsOf("3 files, 1 search, edited 2 files", "3 files, 1 search, edited 2 files")).toBe(
      rules.slotsOf("3 files, 1 search", "3 files, 1 search"),
    );
    expect(rules.slotsOf("plan 2 times, ran 1 command", "plan 2 times, ran 1 command")).toBe(
      rules.slotsOf("plan 2 times", "plan 2 times"),
    );
    expect(rules.slotsOf("plan, running 1 command", "plan, running 1 command")).toBe(rules.slotsOf("plan", "plan"));
    expect(rules.triggers("plan 2 times, ran 1 command")).toBe(true);
  });

  it("takes no later concept without a translation, after a name, or without the option", () => {
    expect(rules.match(pieces("Explored", "3 files, viewed 1 image"), 0)).toBeNull();
    expect(rules.slotsOf("3 files, viewed 1 image", "3 files, viewed 1 image")).toBe("");
    // A query is the agent's: "for x, ran 1 command" stays one name.
    expect(rules.match(pieces("Searched", "for x, ran 1 command"), 0)?.texts).toEqual([
      "Выполнен поиск",
      "«x, ran 1 command»",
    ]);
    const bare = compileRows("ru", [EXPLORED, UPDATED], { list: options.list })!;
    expect(bare.match(pieces("Explored", "3 files, edited 2 files"), 0)).toBeNull();
    expect(bare.match(pieces("Updated", "plan 2 times, ran 1 command"), 0)).toBeNull();
  });

  it("reads the row piece by piece where the user's entry translates the whole piece (#276 review)", () => {
    const mine = compileRows("ru", [UPDATING], { ...options, overridden: { "plan, running 2 commands": "МОЁ" } })!;
    const found = mine.match(pieces("Updating", "plan, running 2 commands"), 0);
    expect(found?.pieceWise).toBe(true);
    expect(found?.texts).toEqual(["Updating", "plan, running 2 commands"]);
    expect(mine.match(pieces("Updating", "plan, running 1 command"), 0)?.pieceWise).toBeUndefined();
  });

  it("splits a piece's later concepts off once, whatever entries are laid over it (#276 review)", () => {
    let calls = 0;
    const counted = compileRows("ru", [EXPLORED, UPDATED, UPDATING, SEARCHED], {
      ...options,
      summaryTail: (key: string) => {
        calls += 1;
        return TEMPLATES.summaryTail(key);
      },
    })!;
    for (let index = 0; index < 10; index += 1) {
      counted.slotsOf("3 files, 1 search, edited 2 files, ran 1 command", "3 files, 1 search, edited 2 files, ran 1 command");
      counted.match(pieces("Explored", "3 files, 1 search, edited 2 files, ran 1 command"), 0);
      counted.match(pieces("Explored", "3 files, 1 search, edited 2 files, ran 1 command"), 1);
    }
    expect(calls).toBe(1);
    // A text without ", " is never split.
    counted.match(pieces("Updated", "plan 2 times"), 0);
    expect(calls).toBe(1);
  });

  it("reads the rest of a row read piece by piece as a label of its own", () => {
    const mine = compileRows("ru", [EXPLORED], { ...options, overridden: { Explored: "Изучено" } })!;
    const found = mine.match(pieces("Explored", "3 files, edited 2 files"), 0);
    expect(found?.pieceWise).toBe(true);
    expect(found?.texts).toEqual(["Explored", "3 files, edited 2 files"]);
  });
});

describe("parseRowEntries", () => {
  const parse = (items: unknown) => parseRowEntries(items, { lang: "ru", source: "dict/ru/rows.json" });

  it("normalizes the English and keeps the translation's spaces", () => {
    const [entry] = parse([
      { en: " __BB_NODE_A__Waiting  for approval\n__BB_NODE_B__to run __BB_FIXED_C__ ", ru: APPROVAL.text, note: " a row " },
    ]);
    expect(entry).toEqual({
      en: "__BB_NODE_A__Waiting for approval__BB_NODE_B__to run__BB_FIXED_C__",
      text: APPROVAL.text,
      note: "a row",
    });
  });

  it("names the file and the entry of a problem", () => {
    expect(() => parse({})).toThrow(/dict\/ru\/rows.json: expected a JSON array/);
    expect(() => parse([1])).toThrow(/\[0\]: expected an object/);
    expect(() => parse([{ en: APPROVAL.en, ru: APPROVAL.text, de: "x" }])).toThrow(/unknown field "de"/);
    expect(() => parse([{ en: APPROVAL.en }])).toThrow(/needs string fields/);
    expect(() => parse([{ en: APPROVAL.en, ru: "" }])).toThrow(/no translation/);
    expect(() => parse([{ en: APPROVAL.en, ru: APPROVAL.text, note: 1 }])).toThrow(/"note" must be a string/);
    expect(() => parse([{ en: APPROVAL.en, ru: `${A}x ${FC}${B}y` }])).toThrow(/\[0\]: translation form 1/);
    expect(() => parse([APPROVAL, APPROVAL].map(({ en, text }) => ({ en, ru: text })))).toThrow(/\[1\]: the same "en"/);
  });

  it("reads \"trailingSibling\": true, and nothing else in that field (#189)", () => {
    const en = `${A}Sent to ${FB}`;
    const ru = `${A}Отправлено в тред ${FB}`;
    expect(parse([{ en, ru, trailingSibling: true }])).toEqual([{ en: `${A}Sent to${FB}`, text: ru, trailingSibling: true }]);
    expect(parse([{ en, ru }])).toEqual([{ en: `${A}Sent to${FB}`, text: ru }]);
    for (const value of [false, "true", 1, null]) {
      expect(() => parse([{ en, ru, trailingSibling: value }]), String(value)).toThrow(/"trailingSibling" is true or left out/);
    }
    expect(() => parse([{ en: `${A}Sent ${B}to`, ru: `${A}x ${B}y`, trailingSibling: true }])).toThrow(/ends in a fixed slot/);
  });
});

describe("literalsOf and describeSlots", () => {
  it("lists the translated slots without placeholders", () => {
    expect(literalsOf(CHILDREN)).toEqual(["Its", "will be deleted too."]);
    expect(literalsOf(LISTED)).toEqual(["Listed"]);
  });

  it("shows a marker string for people", () => {
    expect(describeSlots(APPROVAL.en)).toBe("Waiting for approval │ to run │ […]");
    expect(describeSlots(`${A}実行の承認を待っています：${B}${FC}`)).toBe("実行の承認を待っています： │ ∅ │ […]");
  });
});
