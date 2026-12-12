import { describe, expect, it } from "vitest";

import { compilePatterns } from "./patterns.js";
import {
  MAX_STRING_LENGTH,
  isCandidateString,
  missingKey,
  normalizeKey,
  resolveValue,
  translateValue,
  type ContextLookup,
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

  it("turns the carried mark full-width after Chinese text", () => {
    const zh = { Settings: "设置", Loading: "正在加载", Open: "打开 GitHub" };
    expect(translateValue(zh, "Settings:")).toBe("设置：");
    expect(translateValue(zh, "Settings?")).toBe("设置？");
    expect(translateValue(zh, "Loading...")).toBe("正在加载…");
    expect(translateValue(zh, "Loading…")).toBe("正在加载…");
    // A value ending in Latin text keeps the ASCII mark.
    expect(translateValue(zh, "Open:")).toBe("打开 GitHub:");
  });

  it("turns the carried mark full-width after Traditional Chinese text", () => {
    const tw = { Settings: "設定", Loading: "正在載入", Open: "開啟 GitHub" };
    expect(translateValue(tw, "Settings:")).toBe("設定：");
    expect(translateValue(tw, "Loading...")).toBe("正在載入…");
    expect(translateValue(tw, "Open:")).toBe("開啟 GitHub:");
  });

  it("turns the carried mark full-width after Japanese kana", () => {
    const ja = { Loading: "読み込み中", Folder: "フォルダー", Retry: "再試行しますか", Open: "GitHub を開く" };
    expect(translateValue(ja, "Loading...")).toBe("読み込み中…");
    expect(translateValue(ja, "Folder:")).toBe("フォルダー：");
    expect(translateValue(ja, "Retry?")).toBe("再試行しますか？");
    expect(translateValue(ja, "Open:")).toBe("GitHub を開く：");
  });

  it("keeps the carried mark ASCII after Korean Hangul", () => {
    const ko = { Loading: "불러오는 중", Folder: "폴더", Retry: "다시 시도할까요", Open: "GitHub에서 열기" };
    expect(translateValue(ko, "Folder:")).toBe("폴더:");
    expect(translateValue(ko, "Retry?")).toBe("다시 시도할까요?");
    expect(translateValue(ko, "Open:")).toBe("GitHub에서 열기:");
    expect(translateValue(ko, "Loading…")).toBe("불러오는 중…");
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

  it("does not collect Chinese text, Simplified or Traditional", () => {
    expect(missingKey(DICT, "打开 Settings")).toBeNull();
    expect(missingKey(DICT, "開啟 Settings")).toBeNull();
    expect(missingKey(DICT, "Open 工作樹")).toBeNull();
  });

  it("does not collect Japanese text", () => {
    expect(missingKey(DICT, "Settings を開く")).toBeNull();
    expect(missingKey(DICT, "Open ワークツリー")).toBeNull();
  });

  it("does not collect Korean text", () => {
    expect(missingKey(DICT, "Settings 열기")).toBeNull();
    expect(missingKey(DICT, "Open 워크트리")).toBeNull();
  });

  it("does not collect Ukrainian text, also with letters outside А-я", () => {
    expect(missingKey(DICT, "Open Її")).toBeNull();
    expect(missingKey(DICT, "Git ґанок")).toBeNull();
    expect(missingKey(DICT, "Open євро")).toBeNull();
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

const LONG_EN =
  "Keep bb responsive when agents saturate the CPU. " +
  "x".repeat(MAX_STRING_LENGTH) +
  " The end.";

describe("translateValue: long strings", () => {
  const dictionary = { ...DICT, [LONG_EN]: "Длинное описание." };

  it("translates an exact hit longer than MAX_STRING_LENGTH", () => {
    expect(LONG_EN.length).toBeGreaterThan(MAX_STRING_LENGTH);
    expect(translateValue(dictionary, LONG_EN)).toBe("Длинное описание.");
    expect(translateValue(dictionary, `  ${LONG_EN.replace(/ /g, "  ")}\n`)).toBe(
      "  Длинное описание.\n",
    );
  });

  it("still leaves an unknown long string alone and does not collect it", () => {
    const other = LONG_EN.replace("The end", "Another end");
    expect(translateValue(dictionary, other)).toBeNull();
    expect(missingKey(dictionary, other)).toBeNull();
  });

  it("drops a huge text node before normalizing it", () => {
    // Collapsing the padding would give the key "Settings", but a value this
    // much longer than the longest key is rejected by its length alone.
    const padded = `Settings${" ".repeat(10_000)}`;
    expect(translateValue(DICT, padded)).toBeNull();
    expect(missingKey(DICT, padded)).toBeNull();
    expect(translateValue(DICT, "y".repeat(5_000_000))).toBeNull();
  });
});

describe("translateValue: dictionary is a plain map", () => {
  it("does not resolve keys of Object.prototype", () => {
    expect(translateValue(DICT, "constructor")).toBeNull();
    expect(translateValue(DICT, "toString")).toBeNull();
    expect(translateValue(DICT, "__proto__")).toBeNull();
    expect(missingKey(DICT, "Constructor here")).toBe("Constructor here");
  });
});

describe("translateValue: templates", () => {
  const templates = compilePatterns("ru", [
    { en: "{n} project|{n} projects", text: "{n} проект|{n} проекта|{n} проектов" },
    { en: "On {name}", text: "На {name}" },
  ]);

  it("translates a label built from a template", () => {
    expect(translateValue(DICT, " 3 projects ", templates)).toBe(" 3 проекта ");
    expect(translateValue(DICT, "On studio-mac", templates)).toBe("На studio-mac");
  });

  it("prefers an exact key over a template", () => {
    const dictionary = { ...DICT, "On hold": "На паузе" };
    expect(translateValue(dictionary, "On hold", templates)).toBe("На паузе");
  });

  it("does not match templates against long strings", () => {
    const long = `On ${"word ".repeat(60)}`;
    expect(translateValue(DICT, long, templates)).toBeNull();
  });

  // bb accepts MCP connection names of up to 80 characters (#141); a name
  // takes what is left of a whole label's 240.
  it.each([64, 65, 80, 237])("translates a label with a name of %i characters", (length) => {
    const name = `${"x".repeat(length - 2)} y`;
    expect(translateValue(DICT, `On ${name}`, templates)).toBe(`На ${name}`);
  });

  it("leaves a label over 240 characters English, whatever its name", () => {
    const name = `${"x".repeat(236)} y`;
    expect(`On ${name}`).toHaveLength(241);
    expect(translateValue(DICT, `On ${name}`, templates)).toBeNull();
  });

  it("puts a name back with its inner spaces as bb wrote them (#141)", () => {
    // The key reads "On Finance EU"; the name comes from bb's text.
    expect(translateValue(DICT, "On Finance\u00a0EU", templates)).toBe("На Finance\u00a0EU");
    expect(translateValue(DICT, "On Finance  EU", templates)).toBe("На Finance  EU");
    expect(translateValue(DICT, "On Finance\u00a0 \u00a0EU\tteam", templates)).toBe("На Finance\u00a0 \u00a0EU\tteam");
    // The edges are bb's as before; the whitespace after "On" is the
    // template's own space.
    expect(translateValue(DICT, " \u00a0On  Finance  EU\n", templates)).toBe(" \u00a0На Finance  EU\n");
    expect(resolveValue(DICT, "On Finance\u00a0EU", templates)).toMatchObject({
      key: "On Finance EU",
      via: "template",
      template: "On {name}",
      hit: "На Finance\u00a0EU",
    });
  });

  it("takes a name only on one line and within its limit as bb wrote it (#141)", () => {
    // The key reads "On Finance EU" each time.
    expect(translateValue(DICT, "On Finance\nEU", templates)).toBeNull();
    expect(translateValue(DICT, "On Finance\r\nEU", templates)).toBeNull();
    expect(translateValue(DICT, `On Finance${" ".repeat(240)}EU`, templates)).toBeNull();
    // Up to the limit, spaces count like any character.
    const spaced = `Finance${" ".repeat(231)}EU`;
    expect(spaced).toHaveLength(240);
    expect(translateValue(DICT, `On ${spaced}`, templates)).toBe(`На ${spaced}`);
    // A line break at the label's edge is bb's spacing, not the name's.
    expect(translateValue(DICT, "\nOn Finance EU\n", templates)).toBe("\nНа Finance EU\n");
  });

  it("keeps a label English where the template's translation reads as bb's text", () => {
    const same = compilePatterns("ru", [{ en: "On {name}", text: "On {name}" }]);
    expect(resolveValue(DICT, "On Finance\u00a0EU", same)).toMatchObject({ via: "template", output: null });
  });

  it("does nothing without templates", () => {
    expect(translateValue(DICT, "3 projects")).toBeNull();
  });
});

describe("translateValue: label slots", () => {
  const dictionary = { Online: "В сети", Offline: "Не в сети", Yesterday: "Вчера" };
  const templates = compilePatterns(
    "ru",
    [
      { en: "{label} · paired {label2}", text: "{label} · сопряжена {label2}" },
      { en: "last seen {label}", text: "была в сети {label}" },
      { en: "{n}h ago", text: "{n} ч назад" },
      { en: "{n}d ago", text: "{n} дн. назад" },
    ],
    { labels: new Set(["Online", "Offline"]) },
  );

  it("translates each piece by an exact key or a template of its own", () => {
    expect(translateValue(dictionary, "Online · Linux · paired 2d ago", templates)).toBe(
      "В сети · Linux · сопряжена 2 дн. назад",
    );
    expect(translateValue(dictionary, "Offline · last seen 3h ago · Linux · paired 2d ago", templates)).toBe(
      "Не в сети · была в сети 3 ч назад · Linux · сопряжена 2 дн. назад",
    );
  });

  it("uses the dictionary it is given, the user's entries included", () => {
    expect(translateValue({ ...dictionary, Online: "Онлайн" }, "Online · Linux · paired 2d ago", templates)).toBe(
      "Онлайн · Linux · сопряжена 2 дн. назад",
    );
  });

  it("leaves context entries to whole labels", () => {
    const context = (key: string) => (key === "Online" ? "Подключена" : undefined);
    expect(translateValue(dictionary, "Online · Linux · paired 2d ago", templates, context)).toBe(
      "В сети · Linux · сопряжена 2 дн. назад",
    );
  });

  it("keeps a piece nothing translates as bb wrote it, spaces included (#141)", () => {
    expect(translateValue(dictionary, "Online · Arch\u00a0Linux · paired 2d ago", templates)).toBe(
      "В сети · Arch\u00a0Linux · сопряжена 2 дн. назад",
    );
    expect(translateValue(dictionary, "Offline · last seen 3h ago · Arch  Linux · paired 2d ago", templates)).toBe(
      "Не в сети · была в сети 3 ч назад · Arch  Linux · сопряжена 2 дн. назад",
    );
  });

  it("hands a piece to its own template as bb wrote it, spaces included (#141)", () => {
    expect(translateValue(dictionary, "Offline · last seen Dec\u00a03 · Linux · paired 2d ago", templates)).toBe(
      "Не в сети · была в сети Dec\u00a03 · Linux · сопряжена 2 дн. назад",
    );
  });

  it("stops at a depth limit", () => {
    const nested = compilePatterns("ru", [{ en: "wrap {label}", text: "обёртка {label}" }]);
    expect(translateValue({}, "wrap wrap wrap wrap x", nested)).toBe("обёртка обёртка обёртка обёртка x");
    expect(translateValue({}, "wrap wrap wrap wrap wrap x", nested)).toBe("обёртка обёртка обёртка обёртка wrap x");
  });
});

describe("translateValue: context entries", () => {
  // What the translator hands in for a label whose surroundings match an
  // entry of "New" and of "Settings" (kept English in that place).
  const context: ContextLookup = (key) =>
    ({ New: "Новые", Settings: "Settings" })[key as "New" | "Settings"];
  const dictionary = { ...DICT, New: "Новое" };

  it("lets a matching entry win over the exact key", () => {
    expect(translateValue(dictionary, " New ", null, context)).toBe(" Новые ");
    expect(resolveValue(dictionary, "New", null, context)).toMatchObject({ via: "context", entry: "New" });
  });

  it("falls back to the exact key where no entry holds", () => {
    expect(translateValue(dictionary, "New", null, () => undefined)).toBe("Новое");
    expect(translateValue(dictionary, "New thread", null, context)).toBe("Новый тред");
  });

  it("carries a trailing mark over, as for exact keys", () => {
    expect(translateValue(dictionary, "New:", null, context)).toBe("Новые:");
    expect(resolveValue(dictionary, "New:", null, context)).toMatchObject({ via: "context", entry: "New" });
  });

  it("prefers the exact key with the mark over an entry of the key without it", () => {
    expect(translateValue({ ...dictionary, "New:": "Новинка:" }, "New:", null, context)).toBe("Новинка:");
  });

  it("keeps a label English where an entry says so, without falling back", () => {
    const resolution = resolveValue(DICT, "Settings", null, context);
    expect(resolution).toMatchObject({ via: "context", output: null });
    expect(translateValue(DICT, "Settings:", null, context)).toBeNull();
  });

  it("translates a key that only has context entries", () => {
    expect(translateValue(DICT, "New", null, context)).toBe("Новые");
    expect(translateValue(DICT, "New", null, null)).toBeNull();
  });
});
