/**
 * The usage panel's entries and hints (#193), without a page: how a
 * window's `title` and `aria-label` are read into bb's parts (exactly one
 * way, or not at all), which entries the build takes for the place
 * `usage-window`, and how a frame puts the translated parts together. The
 * panel itself, in every language, is in provider-usage-labels.test.ts.
 */
import { describe, expect, it } from "vitest";

import {
  checkUsageWindowEntry,
  compileUsagePanel,
  isUsageCost,
  isUsageReset,
  isUsageWindowName,
  parseUsageHint,
  USAGE_HINT_FRAMES,
  type UsageParts,
} from "./usage-panel.js";

describe("a usage window's hints read into bb's parts", () => {
  it("read a title as the window and the reset", () => {
    expect(parseUsageHint("title", "Weekly limit · Resets in 2 hr 33 min")).toEqual(["Weekly limit", "Resets in 2 hr 33 min"]);
    expect(parseUsageHint("title", "Five-hour limit · Resetting now")).toEqual(["Five-hour limit", "Resetting now"]);
    expect(parseUsageHint("title", "Current session · Reset time not reported")).toEqual(["Current session", "Reset time not reported"]);
    // A window of one model: the model's name may hold bb's separator too.
    expect(parseUsageHint("title", "Weekly · Opus · Max · Resets Fri 10:00 PM")).toEqual(["Weekly · Opus · Max", "Resets Fri 10:00 PM"]);
    expect(parseUsageHint("title", "2 day limit · Resets in 5 min")).toEqual(["2 day limit", "Resets in 5 min"]);
    expect(parseUsageHint("title", "1.5 hour limit · Resets in 5 min")).toEqual(["1.5 hour limit", "Resets in 5 min"]);
  });

  it("read an aria-label as the window, the usage and the reset, a date with '. ' and a cost included", () => {
    expect(parseUsageHint("aria-label", "Weekly limit: 10% used. Resets 19. Dez., 22:00")).toEqual([
      "Weekly limit",
      "10% used",
      "Resets 19. Dez., 22:00",
    ]);
    expect(parseUsageHint("aria-label", "Pay as you go: $1.50 / $5. Reset time not reported")).toEqual([
      "Pay as you go",
      "$1.50 / $5",
      "Reset time not reported",
    ]);
    expect(parseUsageHint("aria-label", "Daily usage: 1,50 $ / 5 $. Resets in 2 hr")).toEqual([
      "Daily usage",
      "1,50 $ / 5 $",
      "Resets in 2 hr",
    ]);
    // A model with ": " in its name: only one split gives bb's parts.
    expect(parseUsageHint("aria-label", "Weekly · Opus: preview: 105% used. Resetting now")).toEqual([
      "Weekly · Opus: preview",
      "105% used",
      "Resetting now",
    ]);
  });

  it("read nothing from a hint whose window is not one of bb's names", () => {
    for (const hint of [
      "Opus · Resets in 2 hr",
      "Tokens · Resets in 2 hr",
      "weekly limit · Resets in 2 hr",
      "Weekly · · Resets in 2 hr",
      "Weekly ·  Opus · Resets in 2 hr",
      "Settings · Resets in 2 hr",
    ]) {
      expect(parseUsageHint("title", hint), hint).toBeNull();
    }
    expect(parseUsageHint("aria-label", "Tokens: 10% used. Resets in 2 hr")).toBeNull();
  });

  it("read nothing from a hint whose usage or reset is not bb's", () => {
    for (const hint of [
      "Weekly limit · Resets",
      "Weekly limit · resets in 2 hr",
      "Weekly limit · Soon",
      "Weekly limit · Resets in 2 hours",
      "Weekly limit · Resets in a while",
      "Weekly limit · Resets soon",
      "Weekly limit",
    ]) {
      expect(parseUsageHint("title", hint), hint).toBeNull();
    }
    for (const hint of [
      "Weekly limit: 10 % used. Resets in 2 hr",
      "Weekly limit: ten percent used. Resets in 2 hr",
      "Weekly limit: $1.50 of $5. Resets in 2 hr",
      "Weekly limit: Free / $5. Resets in 2 hr",
      "Weekly limit: 10% used Resets in 2 hr",
    ]) {
      expect(parseUsageHint("aria-label", hint), hint).toBeNull();
    }
  });

  it("read nothing from a hint that reads as bb's parts in two ways", () => {
    // A model named like a reset: "Weekly · A · Resets Fri 10:00 PM" with
    // the reset "Resets Sat 9:00 AM", or "Weekly · A" with the reset
    // "Resets Fri 10:00 PM · Resets Sat 9:00 AM" (a date is the browser's).
    expect(parseUsageHint("title", "Weekly · A · Resets Fri 10:00 PM · Resets Sat 9:00 AM")).toBeNull();
    expect(parseUsageHint("aria-label", "Weekly · A: 5% used. Resets Fri 10:00 PM: 10% used. Resets Sat 9:00 AM")).toBeNull();
    // "in …" is one of bb's own forms, never a date: one reading is left.
    expect(parseUsageHint("title", "Weekly · A · Resets in 5 min · Resets in 2 hr")).toEqual([
      "Weekly · A · Resets in 5 min",
      "Resets in 2 hr",
    ]);
  });

  it("know bb's window names, resets and costs", () => {
    for (const name of ["Five-hour limit", "Daily limit", "Weekly limit", "Weekly · Gemini 3 pro", "Daily limit · Opus", "Monthly usage", "Pay as you go"]) {
      expect(isUsageWindowName(name), name).toBe(true);
    }
    for (const name of ["Weekly", "Weekly usage · Opus", "Five-hour limit ·", "5 hours", "2 week limit", "Opus"]) {
      expect(isUsageWindowName(name), name).toBe(false);
    }
    for (const reset of ["Resetting now", "Resets in 5 min", "Resets in 2 hr", "Resets in 2 hr 33 min", "Resets пт, 22:00"]) {
      expect(isUsageReset(reset), reset).toBe(true);
    }
    for (const cost of ["$1.50 / $5", "US$1.50 / US$5", "1,50 USD / 5 USD", "R$ 1,50 / R$ 5"]) {
      expect(isUsageCost(cost), cost).toBe(cost !== "R$ 1,50 / R$ 5");
    }
  });
});

describe("usage window entries", () => {
  const check = (en: string, text: string) => () => checkUsageWindowEntry({ en, text }, "patterns.json[0]");

  it("accept a text of the button, exact or a template, and bb's frames", () => {
    expect(check("{n}h", "{n} ч")()).toEqual({ en: "{n}h", text: "{n} ч" });
    expect(check("now", "сейчас")()).toEqual({ en: "now", text: "сейчас" });
    expect(check("{n}d · {name}", "{n} дн. · {name}")()).toEqual({ en: "{n}d · {name}", text: "{n} дн. · {name}" });
    for (const frame of Object.values(USAGE_HINT_FRAMES)) {
      expect(check(frame, frame)()).toEqual({ en: frame, text: frame });
    }
    expect(check("{label}: {label2}. {label3}", "{label}：{label2}。{label3}")()).toEqual({
      en: "{label}: {label2}. {label3}",
      text: "{label}：{label2}。{label3}",
    });
  });

  it.each([
    ["an empty translation", "{n}h", "", /no translation/],
    ["a frame that is not bb's", "{label} — {label2}", "{label} — {label2}", /one of bb's hint frames/],
    ["a frame that drops a part", "{label} · {label2}", "{label}", /exactly once each/],
    ["a frame that doubles a part", "{label} · {label2}", "{label} · {label2} {label2}", /exactly once each/],
    ["a frame with plural forms", "{label} · {label2}", "{label} · {label2}|{label2}", /exactly once each/],
    ["a text with a label", "{n}h · {label}", "{n} ч · {label}", /one of bb's hint frames/],
    ["an unknown placeholder", "{count}h", "{count} ч", /uses \{count\}/],
    ["a translation with a placeholder English lacks", "{n}h", "{n} ч {name}", /English lacks it/],
    ["alternatives of an exact text", "now|Now", "сейчас", /alternatives of templates only/],
  ])("reject %s", (_, en, text, error) => {
    expect(check(en, text)).toThrow(error);
  });
});

describe("a compiled usage panel", () => {
  const parts: UsageParts = {
    text: (english) => ({ "5h": "5 ч" })[english] ?? null,
    window: (name) =>
      name === "Weekly limit"
        ? "Недельный лимит"
        : name.startsWith("Weekly · ")
          ? `Неделя · ${name.slice("Weekly · ".length)}`
          : null,
    used: (usage) => (/^\d+% used$/.test(usage) ? usage.replace(" used", " использовано") : null),
    reset: (reset) => (reset === "Resets in 2 hr" ? "Сброс через 2 ч" : null),
  };
  const rules = compileUsagePanel(
    [
      { en: "{n}h", text: "{n} ч" },
      { en: USAGE_HINT_FRAMES.title, text: "{label2} — {label}" },
      { en: USAGE_HINT_FRAMES["aria-label"], text: "{label}: {label2}. {label3}" },
    ],
    parts,
  )!;

  it("put the translated parts into the language's frame, in its order", () => {
    expect(rules.hint("title", "Weekly limit · Resets in 2 hr")).toBe("Сброс через 2 ч — Недельный лимит");
    expect(rules.hint("aria-label", "Weekly limit: 10% used. Resets in 2 hr")).toBe(
      "Недельный лимит: 10% использовано. Сброс через 2 ч",
    );
  });

  it("keep a cost and a model's name as written, also one that reads like a slot or a replacement pattern", () => {
    expect(rules.hint("aria-label", "Weekly limit: $1.50 / $5. Resets in 2 hr")).toBe("Недельный лимит: $1.50 / $5. Сброс через 2 ч");
    expect(rules.hint("title", "Weekly · {label2} $& · Resets in 2 hr")).toBe("Сброс через 2 ч — Неделя · {label2} $&");
  });

  it("keep the whole hint when any part has no translation", () => {
    expect(rules.hint("title", "Weekly limit · Resetting now")).toBeNull();
    expect(rules.hint("title", "Daily limit · Resets in 2 hr")).toBeNull();
    expect(rules.hint("aria-label", "Weekly limit: 10% used. Resets in 5 min")).toBeNull();
  });

  it("keep every hint without the language's frame", () => {
    const frameless = compileUsagePanel([{ en: "{n}h", text: "{n} ч" }], parts)!;
    expect(frameless.hint("title", "Weekly limit · Resets in 2 hr")).toBeNull();
    expect(frameless.text("5h")).toBe("5 ч");
  });

  it("is none without entries", () => {
    expect(compileUsagePanel([], parts)).toBeNull();
  });
});
