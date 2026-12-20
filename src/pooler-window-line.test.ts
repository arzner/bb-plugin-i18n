// @vitest-environment jsdom
/**
 * The Account Pooler's details dialog: the line under each usage window's
 * bar (#241), in bb 0.52's markup (`account-pool`, `ll`):
 *
 *   [pl(o), t?.resetAt===null||t===null ? "" : ` · ${ml(t.resetAt)}`, " ",
 *    "· other accounts preferred from ", Math.round(n*100), "%"]
 *
 * React writes each child as a text node of its own and none for the empty
 * string: the usage ("42%" or "—"), the reset when the window has one
 * (" · resets in 2h 5m", " · resets in 45m", " · resets Dec 22", the date
 * in the browser's format), a space, the fragment, the threshold and "%".
 * A row entry per form of the reset translates the line as one unit; the
 * usage and the date stay as bb wrote them.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

const FRAGMENT = "· other accounts preferred from ";

/** The text nodes bb renders for a window's line: usage, the reset if any, " ", the fragment, the threshold, "%". */
const pieces = (usage: string, reset: string | null, threshold: number) => [
  usage,
  ...(reset === null ? [] : [` · ${reset}`]),
  " ",
  FRAGMENT,
  String(threshold),
  "%",
];

/** What bb shows in English. */
const english = (usage: string, reset: string | null, threshold: number) => pieces(usage, reset, threshold).join("");

/**
 * A usage window of the dialog (`ll`): the label, the bar, the line. The
 * line is left empty here; `fill` writes bb's text nodes into it.
 */
const windowRow = (id: string, label: string) =>
  `<div class="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm"><div class="text-muted-foreground">${label}</div>` +
  `<div class="min-w-0"><div class="mb-1 h-1.5 overflow-hidden rounded-full bg-muted"><div class="h-full rounded-full bg-primary" style="width: 42%;"></div></div>` +
  `<div id="${id}" class="text-xs text-muted-foreground"></div></div></div>`;

/** The dialog's body: the state badges, the windows, the facts. */
const dialogBody = (rows: string) =>
  `<div class="flex items-center gap-2"><span class="shrink-0 rounded-sm border px-1.5 py-0.5 text-2xs">Max</span>` +
  `<span class="shrink-0 rounded-sm border px-1.5 py-0.5 text-2xs">Ready</span></div>` +
  `<div class="space-y-4">${rows}</div>` +
  `<dl class="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 border-t border-border pt-4 text-sm">` +
  `<dt class="text-muted-foreground">Kind</dt><dd>OAuth · claude.ai</dd>` +
  `<dt class="text-muted-foreground">Priority</dt><dd>1</dd></dl>`;

/** A dialog of the Account Pooler (`kn`) on a desktop. */
const accountDialog = (body: string) =>
  `<div role="dialog" aria-labelledby="dialog-title" data-state="open" data-bb-plugin="account-pool" data-bb-plugin-root=""` +
  ` data-bb-portaled-overlay="" tabindex="-1" class="fixed grid max-h-[85vh] sm:max-w-xl">` +
  `<div class="flex flex-col flex-row items-start justify-between gap-4 space-y-0">` +
  `<h2 id="dialog-title" class="text-lg font-semibold leading-none tracking-tight">Personal</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div>`;

/** The same dialog on a phone: bb's drawer. */
const accountDrawer = (body: string) =>
  `<div data-bb-portaled-overlay="" data-bb-plugin="account-pool" data-bb-plugin-root="" aria-labelledby="dialog-title" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<div class="grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto px-4 pt-2 pb-4"><div class="flex flex-row items-start justify-between gap-4">` +
  `<h2 id="dialog-title" class="text-lg font-semibold">Personal</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div></div>`;

/** Writes bb's text nodes into the line `id`, as React does: one per child, none for "". */
function fill(id: string, texts: readonly string[]): Text[] {
  const line = byId(id);
  return texts.map((text) => line.appendChild(document.createTextNode(text)));
}

/**
 * What each language shows for "—", no reset, 98 and for "42%", "resets in
 * 2h 5m", 90: the wording a reviewer checks against the glossary.
 */
const EXPECTED: Record<string, readonly [string, string]> = {
  ru: ["— · с 98% предпочитаются другие аккаунты", "42% · сброс через 2 ч 5 мин · с 90% предпочитаются другие аккаунты"],
  de: ["— · andere Konten bevorzugt ab 98%", "42% · Zurücksetzung in 2 Std. 5 Min. · andere Konten bevorzugt ab 90%"],
  "zh-CN": ["— · 用量达到 98% 时优先使用其他账号", "42% · 2 小时 5 分钟后重置 · 用量达到 90% 时优先使用其他账号"],
  ja: ["— · 98%以上でほかのアカウントを優先", "42% · 2時間5分後にリセット · 90%以上でほかのアカウントを優先"],
  uk: ["— · з 98% перевагу мають інші облікові записи", "42% · скидання через 2 год 5 хв · з 90% перевагу мають інші облікові записи"],
  es: ["— · a partir del 98% se prefieren otras cuentas", "42% · reinicio en 2 h 5 min · a partir del 90% se prefieren otras cuentas"],
  "pt-BR": ["— · a partir de 98% outras contas têm preferência", "42% · redefinição em 2 h 5 min · a partir de 90% outras contas têm preferência"],
  ko: ["— · 98%부터 다른 계정 우선", "42% · 2시간 5분 후 초기화 · 90%부터 다른 계정 우선"],
  "zh-TW": ["— · 用量達到 98% 時優先使用其他帳號", "42% · 2 小時 5 分鐘後重設 · 用量達到 90% 時優先使用其他帳號"],
};

/** Every form of the reset `ml` writes, and dates in other browsers' formats. */
const RESETS = [
  "resets in 1m",
  "resets in 45m",
  "resets in 59m",
  "resets in 1h 0m",
  "resets in 2h 5m",
  "resets in 23h 59m",
  "resets Dec 22",
  "resets 22 дек.",
  "resets 22. Dez.",
  "resets 12月22日",
];

describe.each(REGISTRY)("the Account Pooler's window line \"… · other accounts preferred from 98%\" in %s (#241)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const usual = (text: string) => translateValue(dictionary, text, templates) ?? text;

  /** Starts a translator over the page as it is, with the user's own entries `user`. */
  function start(user?: Readonly<Record<string, string>>) {
    translator?.stop();
    translator = new Translator({
      dictionary: user === undefined ? dictionary : dictionaryFor(locale, user),
      templates,
      nameHints: nameHintsFor(locale),
      usagePanel: usagePanelFor(locale),
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  /** Opens the dialog with one window whose line reads `texts`, then starts translating; returns the line's text. */
  function show(texts: readonly string[], drawer = false): string {
    translator?.stop();
    translator = null;
    document.body.innerHTML = (drawer ? accountDrawer : accountDialog)(dialogBody(windowRow("line", "Weekly")));
    fill("line", texts);
    start();
    return byId("line").textContent!;
  }

  /** The line translated: nothing of the English sentence left, the usage, the reset's numbers or date and the threshold kept. */
  const expectTranslated = (shown: string, usage: string, reset: string | null, threshold: number) => {
    expect(shown).not.toContain("other accounts");
    expect(shown).not.toContain("preferred");
    expect(shown).not.toMatch(/resets/);
    expect(shown.startsWith(`${usage} · `)).toBe(true);
    expect(shown).toContain(`${threshold}%`);
    if (reset === null) return;
    const date = /^resets (?!in )(.+)$/.exec(reset)?.[1];
    if (date !== undefined) expect(shown).toContain(date);
    for (const number of reset.match(/\d+/g) ?? []) expect(shown).toContain(number);
  };

  it("reads the line without a reset and with one as the language words it", () => {
    const [plain, withReset] = EXPECTED[locale]!;
    expect(show(pieces("—", null, 98))).toBe(plain);
    expect(show(pieces("42%", "resets in 2h 5m", 90))).toBe(withReset);
    expect(show(pieces("—", null, 98), true)).toBe(plain);
    expect(show(pieces("42%", "resets in 2h 5m", 90), true)).toBe(withReset);
  });

  it.each(RESETS)("translates the line with %j and keeps the usage, the time and the threshold", (reset) => {
    for (const [usage, threshold] of [["—", 1], ["100%", 100]] as const) {
      const shown = show(pieces(usage, reset, threshold));
      expectTranslated(shown, usage, reset, threshold);
      const plain = show(pieces(usage, null, threshold));
      expectTranslated(plain, usage, null, threshold);
    }
  });

  it("uses the reset's wording of the usage views for the hours, the minutes and the date", () => {
    // The usage views write "Resets in 2 hr 5 min"; the pool writes "resets
    // in 2h 5m". The line says it in the same words as the usage views.
    const views = usual("Resets in 2 hr 5 min");
    const shown = show(pieces("42%", "resets in 2h 5m", 90));
    const own = shown.split(" · ")[1]!;
    expect(own.toLowerCase()).toBe(views.toLowerCase());
    const minutes = show(pieces("42%", "resets in 45m", 90)).split(" · ")[1]!;
    expect(minutes.toLowerCase()).toBe(usual("Resets in 45 min").toLowerCase());
    for (const date of ["Dec 22", "22 дек.", "12月22日"]) {
      const day = show(pieces("7%", `resets ${date}`, 90)).split(" · ")[1]!;
      expect(day.toLowerCase(), date).toBe(usual(`Resets ${date}`).toLowerCase());
    }
  });

  it("translates each window of the dialog, and the window's label as usual", () => {
    const rows = [windowRow("five", "5 hour"), windowRow("seven", "7 day"), windowRow("fable", "Fable 7 day")].join("");
    document.body.innerHTML = accountDialog(dialogBody(rows));
    fill("five", pieces("42%", "resets in 2h 5m", 90));
    fill("seven", pieces("7%", "resets Dec 22", 90));
    fill("fable", pieces("—", null, 90));
    start();
    expect(byId("five").textContent).toBe(EXPECTED[locale]![1]);
    expectTranslated(byId("seven").textContent!, "7%", "resets Dec 22", 90);
    expectTranslated(byId("fable").textContent!, "—", null, 90);
    expect(byId("five").previousElementSibling!.parentElement!.previousElementSibling!.textContent).toBe(usual("5 hour"));
  });

  it("follows the line bb writes anew: the reset ticks, appears and goes, the usage and the threshold change", async () => {
    document.body.innerHTML = accountDialog(dialogBody(windowRow("line", "Weekly")));
    const [usage, reset, , , threshold] = fill("line", pieces("42%", "resets in 2h 5m", 90));
    start();
    const line = byId("line");
    expect(line.textContent).toBe(EXPECTED[locale]![1]);

    reset!.data = " · resets in 2h 4m";
    await settle();
    expectTranslated(line.textContent!, "42%", "resets in 2h 4m", 90);
    expect(line.textContent).toBe(EXPECTED[locale]![1].replace(/5/, "4"));

    usage!.data = "43%";
    threshold!.data = "85";
    await settle();
    expectTranslated(line.textContent!, "43%", "resets in 2h 4m", 85);

    // The window loses its reset: React removes that text node.
    line.removeChild(reset!);
    usage!.data = "—";
    threshold!.data = "98";
    await settle();
    expect(line.textContent).toBe(EXPECTED[locale]![0]);

    // And gains one again.
    line.insertBefore(document.createTextNode(" · resets in 45m"), usage!.nextSibling);
    await settle();
    expectTranslated(line.textContent!, "—", "resets in 45m", 98);
  });

  it("leaves the fragment English where it is not this line", () => {
    // The fragment alone, and the line without its "%" or its threshold.
    for (const texts of [[FRAGMENT], ["—", " ", FRAGMENT, "98"], ["—", " ", FRAGMENT], ["42%", " · resets in 2h 5m", " ", FRAGMENT, "%"]]) {
      expect(show(texts), JSON.stringify(texts)).toBe(texts.join(""));
    }
  });

  it("leaves a reset bb does not write English, with the rest of the line", () => {
    // bb's `ml` writes "resets in <h>h <m>m", "resets in <m>m" or "resets
    // <date>"; the date slot takes any words after "resets ", so a text
    // that does not start that way is what stays English here.
    for (const reset of [" · Resets in 45m", " · retry at 14:05", " · reset in 45m"]) {
      const texts = ["42%", reset, " ", FRAGMENT, "90", "%"];
      const shown = show(texts);
      expect(shown, reset).toContain(reset);
      expect(shown, reset).not.toContain("other accounts");
    }
  });

  it("takes the user's own entry for the fragment and reads the line piece by piece", () => {
    document.body.innerHTML = accountDialog(dialogBody(windowRow("line", "Weekly")));
    fill("line", pieces("42%", "resets in 2h 5m", 90));
    start({ "· other accounts preferred from": "⟪mine⟫" });
    expect(byId("line").textContent).toBe("42% · resets in 2h 5m ⟪mine⟫ 90%");
  });

  it("puts bb's English back when translation is turned off", () => {
    const shown = show(pieces("42%", "resets in 2h 5m", 90));
    expect(shown).not.toBe(english("42%", "resets in 2h 5m", 90));
    translator!.stop();
    translator = null;
    expect(byId("line").textContent).toBe(english("42%", "resets in 2h 5m", 90));
  });
});
