import { describe, expect, it } from "vitest";

import { STRICT_KINDS, compareValues, valuesOf } from "./windows-check-values.mjs";

describe("valuesOf", () => {
  it("finds a path with a drive letter, either separator, and a UNC share", () => {
    expect(valuesOf(["Folder C:\\Users\\runneradmin\\Settings\\Notes.", "D:/a/_temp/repo", "\\\\server\\share\\x"])).toEqual({
      path: ["C:\\Users\\runneradmin\\Settings\\Notes", "D:/a/_temp/repo", "\\\\server\\share\\x"],
    });
  });

  it("finds POSIX homes and temp folders, not a route or a URL", () => {
    expect(valuesOf(["/home/bb/x (main)", "~/repo", "/settings/machines", "https://example.com/tmp/x"])).toEqual({
      path: ["/home/bb/x", "~/repo"],
    });
  });

  it("ends a path before a full-width bracket, and takes no tilde alone for one", () => {
    expect(valuesOf(["（D:\\test\\Notes）"]).path).toEqual(valuesOf(["(D:\\test\\Notes)"]).path);
    expect(valuesOf(["~ 5 seconds", "約 5 秒", "~\\repo"])).toEqual({ path: ["~\\repo"] });
  });

  it("finds a folder with a space in it as a whole literal", () => {
    const folder = "C:\\Users\\Jane Doe\\Settings\\Notes";
    const english = valuesOf([`Folder ${folder}`], { literals: { project: [folder] } });
    const translated = valuesOf(["Folder C:\\Users\\Jane Doe\\設定\\Notes"], { literals: { project: [folder] } });
    // The patterns stop at the space and see the same path in both.
    expect(english.path).toEqual(translated.path);
    expect(compareValues(english, translated)).toEqual({ project: { missing: [folder], extra: [] } });
  });

  it("finds shells by name, not inside a word", () => {
    expect(valuesOf(["Run in PowerShell", "bash or zsh", "bashful", "cmd.exe"]).shell).toEqual(["PowerShell", "bash", "cmd.exe", "zsh"]);
  });

  it("compares shortcuts in one spelling", () => {
    expect(valuesOf(["Notifications alt+T"]).shortcut).toEqual(valuesOf(["Уведомления Alt + T"]).shortcut);
    expect(valuesOf(["Ctrl + ,"]).shortcut).toEqual(["ctrl+,"]);
    // The bracket after it is the sentence's, ASCII or full width.
    expect(valuesOf(["(Ctrl + \\)", "（Ctrl + Shift + M）"]).shortcut).toEqual(["ctrl+\\", "ctrl+shift+m"]);
  });

  it("finds literals within a text and exact values only as a whole text", () => {
    const found = valuesOf(["on fv-az123-4", "Notes", "Notes and more", "x"], {
      literals: { machine: ["fv-az123-4"], user: ["me"] },
      exact: { folder: ["Notes"] },
    });
    expect(found).toEqual({ machine: ["fv-az123-4"], folder: ["Notes"] });
  });

  it("keeps the keys as they are", () => {
    expect(valuesOf([], { keys: [" Ctrl + K ", "", "Escape"] })).toEqual({ key: ["Ctrl + K", "Escape"] });
  });
});

describe("compareValues", () => {
  it("is empty when a language shows the same values", () => {
    const english = valuesOf(["C:\\Users\\me\\Notes", "Run in PowerShell"]);
    expect(compareValues(english, valuesOf(["Выполнить в PowerShell", "C:\\Users\\me\\Notes"]))).toEqual({});
  });

  it("tells a path translated in part as missing and extra", () => {
    const english = valuesOf(["C:\\Users\\me\\Settings\\Notes"]);
    const translated = valuesOf(["C:\\Users\\me\\Настройки\\Notes"]);
    expect(compareValues(english, translated)).toEqual({
      path: { missing: ["C:\\Users\\me\\Settings\\Notes"], extra: ["C:\\Users\\me\\Настройки\\Notes"] },
    });
  });

  it("counts each value as often as it is shown", () => {
    expect(compareValues({ folder: ["Notes", "Notes"] }, { folder: ["Notes"] })).toEqual({ folder: { missing: ["Notes"], extra: [] } });
  });

  it("holds paths, folder names and the machine's name strictly", () => {
    expect(STRICT_KINDS).toEqual(["path", "project", "folder", "machine"]);
  });
});
