/**
 * What of the approval card's text is bb's (#170): the pure part. The card
 * itself, in bb's markup and every language, is in agent-cards.test.ts.
 */
import { describe, expect, it } from "vitest";

import {
  compileApprovalLabels,
  DATA_LINE_LABELS,
  GRANT_LINE_LABELS,
  isBbApprovalTitle,
  translateApprovalLine,
} from "./approval-card.js";
import { BB_STRINGS, BB_TOOL_LABELS } from "./dictionaries/bb-strings.js";
import { compilePatterns, type PatternEntry } from "./patterns.js";
import { APPROVAL_TITLES, COMMAND_TITLE, FILE_CHANGE_TITLE, PERMISSION_TITLE } from "./translate.js";

const ENTRIES: readonly PatternEntry[] = [
  { en: "Item: {name}", text: "Элемент: {name}" },
  { en: "Action: {name}", text: " Действие — {name} " },
  { en: "Write root: {name}", text: "Корень записи: {name}" },
  // Not a data line's template: two values, or none.
  { en: "Command: {name}", text: "{name}: {name}" },
  { en: "Tool: {name}", text: "Инструмент" },
  { en: "{name} section actions", text: "Действия раздела {name}" },
  { en: "Session grant: Read {n} path|Session grant: Read {n} paths", text: "Сессия: чтение {n} пути|Сессия: чтение {n} путей|Сессия: чтение {n} путей" },
  { en: "Read {n} path|Read {n} paths", text: "Чтение {n} пути|Чтение {n} путей|Чтение {n} путей" },
];
const TEMPLATES = compilePatterns("ru", ENTRIES);
const LABELS = compileApprovalLabels(ENTRIES);
const DICTIONARY: Readonly<Record<string, string>> = {
  "Session grant: Network access": "Сессия: доступ к сети",
  "Permission: Network access": "Разрешение: доступ к сети",
  Settings: "Настройки",
  // A user's entries for whole lines: one keeps its line English.
  "Action: List files": "Action: List files",
  "Item: one": "Элемент номер один",
};
const line = (raw: string) => translateApprovalLine(DICTIONARY, raw, TEMPLATES, LABELS).output;

describe("compileApprovalLabels", () => {
  it("takes the template of each data line's label that has the value once, trimmed", () => {
    expect(Object.fromEntries(LABELS.data)).toEqual({
      Item: "Элемент: {name}",
      Action: "Действие — {name}",
      "Write root": "Корень записи: {name}",
    });
  });
});

describe("translateApprovalLine", () => {
  it("translates a data line's label and copies its value exactly as written", () => {
    expect(line("Item: dada84c79e-i19")).toBe("Элемент: dada84c79e-i19");
    expect(line("Item: a  b\t c ")).toBe("Элемент: a  b\t c ");
    const path = `/home/someone/${"a-folder-with-a-long-name/".repeat(10)}file.txt`;
    expect(path.length).toBeGreaterThan(240);
    expect(line(`Write root: ${path}`)).toBe(`Корень записи: ${path}`);
  });

  it("keeps the line's edge whitespace, the way the translator keeps a text node's", () => {
    expect(line("  Item: two")).toBe("  Элемент: two");
  });

  it("copies a value with a replacement pattern literally", () => {
    expect(line("Action: echo $& $1 $$")).toBe("Действие — echo $& $1 $$");
  });

  it("does not let other templates read a data line's value", () => {
    expect(TEMPLATES.translate("Action: Read /tmp/Team section actions")).not.toBeNull();
    expect(line("Action: Read /tmp/Team section actions")).toBe("Действие — Read /tmp/Team section actions");
    expect(line("Action: Read 2 paths")).toBe("Действие — Read 2 paths");
    expect(line("Action: Settings")).toBe("Действие — Settings");
  });

  it("leaves a data line English when its label has no usable template or the value is blank", () => {
    expect(line("Command: npm test")).toBeNull();
    expect(line("Tool: Settings")).toBeNull();
    expect(line("Item: ")).toBeNull();
    expect(line("Item:   ")).toBeNull();
    expect(translateApprovalLine(DICTIONARY, "Item: two", TEMPLATES, null)).toEqual({ output: null, known: false });
  });

  it("lets an exact entry for the whole line decide first, one that keeps it English too", () => {
    expect(translateApprovalLine(DICTIONARY, "Action: List files", TEMPLATES, LABELS)).toEqual({ output: null, known: true });
    expect(line("Action: List files in /tmp")).toBe("Действие — List files in /tmp");
    expect(line("Item: one")).toBe("Элемент номер один");
    expect(line(" Item: one ")).toBe(" Элемент номер один ");
    // Not for a line of no known label: a folder named like a key is a folder.
    expect(translateApprovalLine(DICTIONARY, "Settings", TEMPLATES, LABELS)).toEqual({ output: null, known: false });
  });

  it("tells a line nothing knows from one an entry keeps English", () => {
    expect(translateApprovalLine(DICTIONARY, "Command: npm test", TEMPLATES, LABELS).known).toBe(false);
    expect(translateApprovalLine(DICTIONARY, "/home/someone", TEMPLATES, LABELS).known).toBe(false);
    expect(translateApprovalLine(DICTIONARY, "Item: two", TEMPLATES, LABELS).known).toBe(true);
    expect(translateApprovalLine(DICTIONARY, "Session grant: Network access", TEMPLATES, LABELS).known).toBe(true);
  });

  it("translates a grant line by an exact entry or a template of its own label only", () => {
    expect(line("Session grant: Network access")).toBe("Сессия: доступ к сети");
    expect(line("Permission: Network access")).toBe("Разрешение: доступ к сети");
    expect(line("Session grant: Read 2 paths")).toBe("Сессия: чтение 2 путей");
    // Several grants, and a template of another line that reads the value.
    expect(line("Session grant: Network access, Read 2 paths")).toBeNull();
    expect(line("Permission: Team section actions")).toBeNull();
    expect(line("Permission: Read 2 paths")).toBeNull();
  });

  it("leaves any other line as it is: a folder, a label of bb's, a label without its value", () => {
    expect(line("/home/someone/Settings")).toBeNull();
    expect(line("Settings")).toBeNull();
    expect(line("Item:dada84c79e")).toBeNull();
    expect(line("Cwd: /tmp")).toBeNull();
    expect(line("Team section actions")).toBeNull();
  });

  it("knows the labels bb 0.52 writes", () => {
    expect([...DATA_LINE_LABELS, ...GRANT_LINE_LABELS].sort()).toEqual(
      ["Action", "Command", "Item", "Permission", "Session grant", "Tool", "Write root"].sort(),
    );
  });
});

describe("isBbApprovalTitle", () => {
  it("knows bb's titles exactly as bb writes them, each on its own kind of card", () => {
    expect(APPROVAL_TITLES).toEqual([COMMAND_TITLE, FILE_CHANGE_TITLE, PERMISSION_TITLE]);
    for (const title of APPROVAL_TITLES) {
      expect(BB_STRINGS, title).toContain(title);
      expect(isBbApprovalTitle(title, "empty")).toBe(true);
      expect(isBbApprovalTitle(title, "tool")).toBe(false);
    }
    expect(isBbApprovalTitle(COMMAND_TITLE, "command")).toBe(true);
    expect(isBbApprovalTitle(FILE_CHANGE_TITLE, "command")).toBe(false);
    expect(isBbApprovalTitle(PERMISSION_TITLE, "command")).toBe(false);
    expect(isBbApprovalTitle(FILE_CHANGE_TITLE, "lines")).toBe(true);
    expect(isBbApprovalTitle(PERMISSION_TITLE, "lines")).toBe(true);
    expect(isBbApprovalTitle(COMMAND_TITLE, "lines")).toBe(false);
    for (const kind of ["command", "lines", "empty"] as const) {
      expect(isBbApprovalTitle("Do you want to make these changes? ", kind)).toBe(false);
      expect(isBbApprovalTitle("Do you want to make  these changes?", kind)).toBe(false);
      expect(isBbApprovalTitle("Path is outside allowed working directories", kind)).toBe(false);
      expect(isBbApprovalTitle("Action: verify access", kind)).toBe(false);
    }
  });

  it("knows the labels of a running tool from bb's strings, for a tool call only", () => {
    expect(BB_TOOL_LABELS).toContain("Running command");
    expect(BB_TOOL_LABELS).toContain("Reading file");
    for (const label of BB_TOOL_LABELS) expect(BB_STRINGS, label).toContain(label);
    expect(isBbApprovalTitle("Running command", "tool")).toBe(true);
    for (const kind of ["command", "lines", "empty"] as const) expect(isBbApprovalTitle("Running command", kind)).toBe(false);
    expect(isBbApprovalTitle("Running a command", "tool")).toBe(false);
  });
});
