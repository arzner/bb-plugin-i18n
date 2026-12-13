/**
 * The usage panel's entries and hints (#193), without a page: how a
 * window's `title` and `aria-label` are read together into bb's parts
 * (one way, or not at all), which entries the build takes for the place
 * `usage-window`, and how a frame puts the translated parts together. The
 * panel itself, in every language, is in usage-panel-dom.test.ts.
 */
import { describe, expect, it } from "vitest";

import {
  checkUsageWindowEntry,
  compileUsagePanel,
  isUsageCost,
  isUsageReset,
  isUsageShortName,
  isUsageWindowName,
  longUsageNames,
  parseUsageHints,
  shortUsageName,
  splitUsageHints,
  USAGE_HINT_FRAMES,
  usageHintReadings,
  type UsageParts,
} from "./usage-panel.js";

/** bb's two hints of a window (`dt` in provider-usage/dist/app.js). */
const hints = (window: string, usage: string, reset: string) => [`${window} · ${reset}`, `${window}: ${usage}. ${reset}`] as const;

describe("a usage window's hints read together into bb's parts", () => {
  it("read the window, the usage and the reset", () => {
    for (const [window, usage, reset] of [
      ["Weekly limit", "10% used", "Resets in 2 hr 33 min"],
      ["Five-hour limit", "100% used", "Resetting now"],
      ["Current session", "5% used", "Reset time not reported"],
      ["2 day limit", "1% used", "Resets in 5 min"],
      ["1.5 hour limit", "1% used", "Resets in 5 min"],
      ["0.3333333333333333 hour limit", "1% used", "Resets in 5 min"],
      ["Weekly limit", "10% used", "Resets 19. Dez., 22:00"],
      ["Pay as you go", "$1.50 / $5", "Reset time not reported"],
      ["Daily usage", "1,50 $ / 5 $", "Resets in 2 hr"],
      // A cost in the browser's own locale, whatever the plugin's language.
      ["Daily usage", "١٫٥٠ US$ / ٥٫٠٠ US$", "Resets in 2 hr"],
      ["Daily usage", "1,50 щ.д. / 5,00 щ.д.", "Resets in 2 hr"],
      ["Daily usage", "R$ 1,50 / R$ 5,00", "Resets in 2 hr"],
      // Chinese decimal digits (zh-TW-u-nu-hanidec), no \p{N} but 〇.
      ["Daily usage", "US$一.一一 / US$五", "Resets in 2 hr"],
    ] as const) {
      const [title, aria] = hints(window, usage, reset);
      expect(parseUsageHints(title, aria), title).toEqual({ window, usage, reset });
    }
  });

  it("read a model's name whole, whatever separators it holds", () => {
    for (const [window, reset] of [
      ["Weekly · Opus · Max", "Resets Fri 10:00 PM"],
      ["Weekly · Opus: preview", "Resetting now"],
      ["Weekly · A · Resets Fri 10:00 PM", "Resets Sat 9:00 AM"],
      ["Weekly · A. B", "Resets in 2 hr"],
      ["Weekly · Resets 10:00", "Resetting now"],
    ] as const) {
      const [title, aria] = hints(window, "5% used", reset);
      expect(parseUsageHints(title, aria), title).toEqual({ window, usage: "5% used", reset });
    }
  });

  it("read nothing where the window is a provider's own name, even one with a part of bb's in it", () => {
    for (const [window, reset] of [
      ["Opus", "Resets in 2 hr"],
      ["Tokens", "Resets in 2 hr"],
      ["weekly limit", "Resets in 2 hr"],
      ["Settings", "Resets in 2 hr"],
      ["5 hours", "Resets in 2 hr"],
      // Read alone, the title would give "Daily usage" and a reset
      // "Resets 10:00 · Resetting now": the aria-label says otherwise.
      ["Daily usage · Resets 10:00", "Resetting now"],
    ] as const) {
      const [title, aria] = hints(window, "5% used", reset);
      expect(parseUsageHints(title, aria), title).toBeNull();
    }
  });

  it("read nothing where the usage or the reset is not bb's", () => {
    for (const [usage, reset] of [
      ["10 % used", "Resets in 2 hr"],
      ["ten percent used", "Resets in 2 hr"],
      ["$1.50 of $5", "Resets in 2 hr"],
      ["Free / Paid", "Resets in 2 hr"],
      // A model's words before an amount are no cost (second review of #207).
      ["preview: $1.50 / $5", "Resets in 2 hr"],
      ["$1.50 / $5 · more", "Resets in 2 hr"],
      ["10% used", "Resets"],
      ["10% used", "resets in 2 hr"],
      ["10% used", "Resets in 2 hours"],
      ["10% used", "Resets in a while"],
      ["10% used", "Resets soon"],
    ] as const) {
      const [title, aria] = hints("Weekly limit", usage, reset);
      expect(parseUsageHints(title, aria), `${usage} ${reset}`).toBeNull();
    }
  });

  it("read nothing from hints that are not one window's pair", () => {
    const [title] = hints("Weekly limit", "10% used", "Resets in 2 hr");
    const [, other] = hints("Daily limit", "10% used", "Resets in 2 hr");
    expect(parseUsageHints(title, other)).toBeNull();
    expect(parseUsageHints(title, "Weekly limit: . Resets in 2 hr")).toBeNull();
    expect(parseUsageHints(title, title)).toBeNull();
    expect(parseUsageHints("Weekly limit", "Weekly limit: 10% used. Resets in 2 hr")).toBeNull();
  });

  it("list every reading of one hint alone, for a tool without the page", () => {
    expect(usageHintReadings("title", "Weekly · A · Resets Fri 10:00 PM · Resets Sat 9:00 AM")).toEqual([
      { window: "Weekly · A", usage: null, reset: "Resets Fri 10:00 PM · Resets Sat 9:00 AM" },
      { window: "Weekly · A · Resets Fri 10:00 PM", usage: null, reset: "Resets Sat 9:00 AM" },
    ]);
    expect(usageHintReadings("aria-label", "Weekly · Opus: preview: 105% used. Resetting now")).toEqual([
      { window: "Weekly · Opus: preview", usage: "105% used", reset: "Resetting now" },
    ]);
    expect(usageHintReadings("title", "Tokens · Resets in 2 hr")).toEqual([]);
    // "preview: $1.50 / $5" is no cost: the model's name holds ": preview".
    expect(usageHintReadings("aria-label", "Weekly · Opus: preview: $1.50 / $5. Reset time not reported")).toEqual([
      { window: "Weekly · Opus: preview", usage: "$1.50 / $5", reset: "Reset time not reported" },
    ]);
  });

  it("split a pair by its structure alone, a provider's own window too", () => {
    const [title, aria] = hints("1d usage", "5% used", "Resets in 2 hr");
    expect(splitUsageHints(title, aria)).toEqual({ window: "1d usage", usage: "5% used", reset: "Resets in 2 hr" });
    expect(parseUsageHints(title, aria)).toBeNull();
    expect(splitUsageHints(title, title)).toBeNull();
  });

  it("know bb's window names, resets, costs and short names", () => {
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
      expect(isUsageCost(cost), cost).toBe(true);
    }
    expect(isUsageCost("Free / Paid")).toBe(false);
  });

  it("know bb's short names by the window's name they shorten", () => {
    for (const [window, short] of [
      ["Five-hour limit", "5h"],
      ["5 hours", "5h"],
      ["Five-hour limit · Gemini", "5h · Gemini"],
      ["Daily limit", "1d"],
      ["Daily limit · Opus", "1d · Opus"],
      ["Weekly limit", "7d"],
      ["Weekly · Opus", "7d · Opus"],
      ["Weekly usage", "7d usage"],
      ["Weekly tokens", "7d tokens"],
    ] as const) {
      expect(shortUsageName(window), window).toBe(short);
      expect(isUsageShortName(short, window), window).toBe(true);
      expect(longUsageNames(short), short).toContain(window);
    }
    // A provider's own window, shown as it is: no short form of bb's.
    for (const name of ["2m", "1d usage", "7d", "5h", "Daily usage", "Current session", "Daily limit usage"]) {
      expect(isUsageShortName(name, name), name).toBe(false);
    }
    expect(isUsageShortName("5h", null)).toBe(false);
    expect(isUsageShortName("1d usage", "Daily usage")).toBe(false);
    expect(longUsageNames("1d usage")).toEqual([]);
  });
});

describe("usage window entries", () => {
  const check = (en: string, text: string) => () => checkUsageWindowEntry({ en, text }, "patterns.json[0]");

  it("accept a short text of the button, exact or a template, and bb's frames", () => {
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
    ["a text bb does not write", "{n}w", "{n} нед.", /none of bb's short texts/],
    ["an unknown placeholder", "{count}h", "{count} ч", /none of bb's short texts/],
    ["a translation with a placeholder English lacks", "{n}h", "{n} ч {name}", /English lacks it/],
    ["alternatives of an exact text", "now|Now", "сейчас", /none of bb's short texts/],
  ])("reject %s", (_, en, text, error) => {
    expect(check(en, text)).toThrow(error);
  });
});

describe("a compiled usage panel", () => {
  const user = new Set(["Weekly limit · Resets in 5 min", "7d"]);
  const parts: UsageParts = {
    text: (slot, english) => ({ "5h": "5 ч", "2m": "2 мин" })[english] ?? null,
    window: (name) =>
      name === "Weekly limit"
        ? "Недельный лимит"
        : name === "Five-hour limit"
          ? name // an entry keeps it English
          : name.startsWith("Weekly · ")
            ? `Неделя · ${name.slice("Weekly · ".length)}`
            : null,
    used: (usage) => (/^\d+% used$/.test(usage) ? usage.replace(" used", " использовано") : null),
    reset: (reset) => (reset === "Resets in 2 hr" ? "Сброс через 2 ч" : null),
    userEntry: (english) => user.has(english),
  };
  const rules = compileUsagePanel(
    [
      { en: "{n}h", text: "{n} ч" },
      { en: USAGE_HINT_FRAMES.title, text: "{label2} — {label}" },
      { en: USAGE_HINT_FRAMES["aria-label"], text: "{label}: {label2}. {label3}" },
    ],
    parts,
  )!;
  const both = (window: string, usage: string, reset: string) => {
    const [title, aria] = hints(window, usage, reset);
    return [rules.hint("title", title, aria), rules.hint("aria-label", aria, title)];
  };

  it("put the translated parts into the language's frame, in its order", () => {
    expect(both("Weekly limit", "10% used", "Resets in 2 hr")).toEqual([
      "Сброс через 2 ч — Недельный лимит",
      "Недельный лимит: 10% использовано. Сброс через 2 ч",
    ]);
  });

  it("keep a cost, a model's name and a part an entry keeps English as written", () => {
    expect(both("Weekly limit", "$1.50 / $5", "Resets in 2 hr")[1]).toBe("Недельный лимит: $1.50 / $5. Сброс через 2 ч");
    expect(both("Weekly · {label2} $&", "5% used", "Resets in 2 hr")[0]).toBe("Сброс через 2 ч — Неделя · {label2} $&");
    expect(both("Five-hour limit", "5% used", "Resets in 2 hr")[0]).toBe("Сброс через 2 ч — Five-hour limit");
  });

  it("keep the whole hint when a part has no entry, or the other hint is missing", () => {
    expect(both("Weekly limit", "10% used", "Resetting now")).toEqual([null, null]);
    expect(both("Daily limit", "10% used", "Resets in 2 hr")).toEqual([null, null]);
    expect(rules.hint("title", "Weekly limit · Resets in 2 hr", null)).toBeNull();
  });

  it("leave a hint or a text the user dictionary has to it, a label like any other", () => {
    expect(rules.hint("title", "Weekly limit · Resets in 5 min", "Weekly limit: 1% used. Resets in 5 min")).toBeUndefined();
    expect(rules.text("name", "7d", "Weekly limit")).toBeNull();
  });

  it("translate a short name only where bb shortened the window's name, the time left in its own span", () => {
    expect(rules.text("name", "5h", "Five-hour limit")).toBe("5 ч");
    expect(rules.text("name", "5h", null)).toBeNull();
    expect(rules.text("name", "5h", "5h")).toBeNull();
    expect(rules.text("left", "2m", null)).toBe("2 мин");
    expect(rules.text("name", "2m", "2m")).toBeNull();
  });

  it("keep every hint without the language's frame", () => {
    const frameless = compileUsagePanel([{ en: "{n}h", text: "{n} ч" }], parts)!;
    const [title, aria] = hints("Weekly limit", "10% used", "Resets in 2 hr");
    expect(frameless.hint("title", title, aria)).toBeNull();
    expect(frameless.text("left", "5h", null)).toBe("5 ч");
  });

  it("is none without entries", () => {
    expect(compileUsagePanel([], parts)).toBeNull();
  });
});
