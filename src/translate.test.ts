import { describe, expect, it } from "vitest";

import {
  isCandidateString,
  missingKey,
  normalizeKey,
  translateValue,
} from "./translate.js";

const DICT = {
  Settings: "Настройки",
  "New thread": "Новый тред",
  Loading: "Загрузка",
  Same: "Same",
};

describe("normalizeKey", () => {
  it("collapses whitespace and trims edges", () => {
    expect(normalizeKey("  New   thread \n")).toBe("New thread");
  });
});

describe("isCandidateString", () => {
  it("accepts labels with Latin letters", () => {
    expect(isCandidateString("Settings")).toBe(true);
  });

  it("drops empty strings, numbers and overly long strings", () => {
    expect(isCandidateString("   ")).toBe(false);
    expect(isCandidateString("42")).toBe(false);
    expect(isCandidateString("·")).toBe(false);
    expect(isCandidateString("x".repeat(241))).toBe(false);
    // Long descriptions in settings are legitimate interface labels.
    expect(isCandidateString("Tint browser tabs to tell instances apart.")).toBe(
      true,
    );
  });
});

describe("translateValue", () => {
  it("translates an exact match", () => {
    expect(translateValue(DICT, "Settings")).toBe("Настройки");
  });

  it("keeps the edge whitespace React adds", () => {
    expect(translateValue(DICT, "  Settings ")).toBe("  Настройки ");
  });

  it("collapses inner whitespace when looking up the key", () => {
    expect(translateValue(DICT, "New   thread")).toBe("Новый тред");
  });

  it("carries over a trailing mark the dictionary lacks", () => {
    expect(translateValue(DICT, "Loading…")).toBe("Загрузка…");
    expect(translateValue(DICT, "Settings:")).toBe("Настройки:");
    expect(translateValue(DICT, "Loading...")).toBe("Загрузка...");
  });

  it("returns null for what the dictionary lacks", () => {
    expect(translateValue(DICT, "Unknown label")).toBeNull();
    // A phrase a person wrote, not a button label: no exact match.
    expect(translateValue(DICT, "Open the settings for me")).toBeNull();
  });

  it("does no work when the translation equals the original", () => {
    expect(translateValue(DICT, "Same")).toBeNull();
  });

  it("leaves empty and whitespace-only nodes alone", () => {
    expect(translateValue(DICT, "")).toBeNull();
    expect(translateValue(DICT, "\n  ")).toBeNull();
  });
});

describe("missingKey", () => {
  it("returns a key for an unknown label", () => {
    expect(missingKey(DICT, "  Merge base ")).toBe("Merge base");
  });

  it("does not count already translated text as missing", () => {
    expect(missingKey(DICT, "Settings")).toBeNull();
  });

  it("does not collect single characters and digits", () => {
    expect(missingKey(DICT, "7")).toBeNull();
    expect(missingKey(DICT, "· x")).toBeNull();
  });
});

describe("missingKey: filtering dynamic labels", () => {
  it("does not collect labels with counters and separators", () => {
    expect(missingKey(DICT, "Codex · —% 5h · 10% wk")).toBeNull();
    expect(missingKey(DICT, "3 prototypes")).toBeNull();
  });

  it("does not collect labels with Russian text filled in", () => {
    expect(missingKey(DICT, "Open Изучить код — Unread thread succeeded")).toBeNull();
  });

  it("but collects an ordinary English label with a shortcut", () => {
    expect(missingKey(DICT, "Open new tab (Ctrl + T)")).toBe(
      "Open new tab (Ctrl + T)",
    );
  });
});

describe("missingKey: filtering identifiers", () => {
  it("does not collect paths and lone lowercase words", () => {
    expect(missingKey(DICT, "bb-plugin-ru/README.md")).toBeNull();
    expect(missingKey(DICT, "prototype")).toBeNull();
    expect(missingKey(DICT, "master")).toBeNull();
  });

  it("a template with a filled-in name is collected, on purpose", () => {
    // Dropping every phrase with a hyphen would lose real text like "Choose a
    // built-in palette". Noise in the list of misses is read by a person; a
    // lost label stays English for everyone.
    expect(missingKey(DICT, "Fork code-review into a new bb skill")).toBe(
      "Fork code-review into a new bb skill",
    );
  });

  it("but collects normal multi-word labels", () => {
    expect(missingKey(DICT, "Reply in side chat")).toBe("Reply in side chat");
    expect(missingKey(DICT, "Filters")).toBe("Filters");
  });
});

describe("missingKey: hyphens in normal text", () => {
  it("collects phrases with hyphenated words", () => {
    expect(missingKey(DICT, "Choose a built-in palette")).toBe(
      "Choose a built-in palette",
    );
    expect(missingKey(DICT, "third-party marketplace")).toBe(
      "third-party marketplace",
    );
  });

  it("but still drops a lone identifier", () => {
    expect(missingKey(DICT, "ai-avatar-video")).toBeNull();
  });
});
