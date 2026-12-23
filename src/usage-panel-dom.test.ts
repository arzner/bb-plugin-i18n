// @vitest-environment jsdom
/**
 * The usage panel at the bottom of the sidebar (#193), in every language of
 * the registry, with bb 0.52.0's markup (`provider-usage/dist/app.js`: the
 * panel `ft`, an account `mt`, a window `dt`):
 *
 * - a window's short name ("5h", "7d · Opus") and the time left ("2h 33m",
 *   "3d 4h", "now") by the panel's own entries, a model's name kept;
 * - its `title` and `aria-label` as a whole, by the language's frame with
 *   every part bb's, or not at all: a model named like a label, a cost, a
 *   date in the browser's locale stay as written, and a hint with a
 *   provider's own window name stays English whole;
 * - the expanded line: the reset translated, the cost after it as written;
 * - the plan's badge after the account's name, a name like "Max";
 * - none of the panel's short texts anywhere else ("5h", "2m").
 *
 * The panel loads after the page (its data comes from an RPC) and bb
 * renders it again every minute; both are here too.
 */
import { afterEach, describe, expect, it } from "vitest";

import { USAGE_WINDOW } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";
import { USAGE_HINT_FRAMES, type UsageHint } from "./usage-panel.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------------------------------------------------------------------------
// bb 0.52.0's markup

/** bb's short name of a window (`st`). */
const shortName = (label: string) =>
  label
    .replace(/^Five-hour limit(?= · |$)|^5 hours$/u, "5h")
    .replace(/^Weekly limit$|^Weekly/u, "7d")
    .replace(/^Daily limit(?= · |$)/u, "1d");

interface PanelWindow {
  readonly id: string;
  readonly label: string;
  /** "42% used" or a cost ("$1.50 / $5"). */
  readonly usage: string;
  readonly reset: string | null;
  /** The time left as bb writes it (`it`), "—" without a reset. */
  readonly left: string;
  readonly expanded?: boolean;
}

/**
 * A window (`dt`): its hints join its name, the usage and the reset; it
 * shows the short name, the bar, the percentage (two texts), the time left,
 * and when expanded the reset and, for a cost, " · <cost>".
 */
function panelWindow({ id, label, usage, reset, left, expanded = false }: PanelWindow): string {
  const shown = reset ?? "Reset time not reported";
  const cost = usage.endsWith("% used") ? null : usage;
  return (
    `<button id="${id}" type="button" class="col-span-full grid grid-cols-subgrid rounded-sm text-left" ` +
    `title="${escape(`${label} · ${shown}`)}" aria-label="${escape(`${label}: ${usage}. ${shown}`)}" aria-expanded="${expanded}">` +
    `<span class="col-span-full grid h-5 grid-cols-subgrid items-center text-2xs">` +
    `<span id="${id}-name" class="max-w-20 truncate text-subtle-foreground">${escape(shortName(label))}</span>` +
    `<span class="h-1 min-w-0 overflow-hidden rounded-full bg-sidebar-border"><span class="block h-full rounded-full bg-primary" style="width: 42%;"></span></span>` +
    `<span id="${id}-percent" class="text-right tabular-nums text-sidebar-foreground">42<!---->%</span>` +
    `<span id="${id}-left" aria-hidden="true" class="min-w-9 text-right tabular-nums text-subtle-foreground">${escape(left)}</span>` +
    `</span>` +
    (expanded
      ? `<span id="${id}-line" class="col-span-full pb-1 text-2xs text-subtle-foreground">${escape(reset ?? "Reset time not reported.")}${cost === null ? "" : `<!----> · ${escape(cost)}`}</span>`
      : "") +
    `</button>`
  );
}

/** An account (`mt`): its header (the provider's icon in the all-accounts view, the name, the plan), then its windows. */
function account(id: string, plan: string | null, windows: string, provider = false): string {
  return (
    `<section aria-label="${provider ? "Claude Code " : ""}someone@example.com" class="col-span-full grid grid-cols-subgrid">` +
    `<div class="col-span-full flex h-5 min-w-0 items-center gap-1.5">` +
    (provider ? `<span data-icon-root="" class="size-3 shrink-0"><svg></svg></span>` : "") +
    `<h3 id="${id}-name" title="someone@example.com" class="min-w-0 flex-1 truncate text-2xs font-medium">someone@example.com</h3>` +
    (plan === null
      ? ""
      : `<span id="${id}-plan" class="shrink-0 rounded-sm bg-sidebar-border/60 px-1 py-0.5 text-2xs leading-none text-subtle-foreground">${escape(plan)}</span>`) +
    `</div>${windows}</section>`
  );
}

/** The panel (`ft`): its header, then the tab panel with the accounts. */
function usagePanel(accounts: string): string {
  return (
    `<div class="flex min-h-0 flex-col"><div data-provider-usage-header="" class="flex h-9 min-w-0 shrink-0 items-center">` +
    `<span id="panel-title" class="px-1.5 text-2xs font-medium text-sidebar-foreground">Usage</span>` +
    `<div class="flex min-w-0 flex-1 justify-end"></div>` +
    `<button id="panel-reload" type="button" aria-label="Reload provider usage"></button>` +
    `<button type="button" aria-label="Collapse provider usage"></button></div>` +
    `<div id="panel" role="tabpanel" aria-label="Provider usage" class="min-h-0 overflow-y-auto p-2.5">` +
    `<p class="mb-2 text-2xs font-medium text-subtle-foreground">Quota used</p>` +
    `<div class="grid grid-cols-[max-content_minmax(0,1fr)_max-content_max-content] gap-x-3 gap-y-2">${accounts}</div>` +
    `</div></div>`
  );
}

// ---------------------------------------------------------------------------

/** English words of bb's usage panel that no translation keeps ("min" is Spanish too). */
const ENGLISH = /\b(?:Resets?|Reset time|Weekly|Daily|Five-hour|limit|used|usage|session|now|hr)\b/;

/** Model names bb puts after a window's kind, some reading like labels or like a reset. */
const MODELS = ["Opus", "Settings", "Max", "Opus · Max", "Gemini 3 pro", "Resets in 5 min", "{label2}"];

/** Resets as a window's hints hold them, a date in the browser's locale kept as written. */
const RESETS = [
  "Resets in 5 min",
  "Resets in 2 hr",
  "Resets in 2 hr 33 min",
  "Resets Fri 10:00 PM",
  "Resets 19. Dez., 22:00",
  "Resetting now",
  null,
];

describe.each(REGISTRY)("the sidebar's usage panel in %s (#193)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const panel = usagePanelFor(locale)!;
  /** What the language shows for one of bb's labels on its own (Settings → Usage). */
  const label = (english: string) => translateValue(dictionary, english, templates);
  const entry = (en: string) => USAGE_WINDOW[locale].find((found) => found.en === en)!.text;
  /** The hint `kind` as the language's frame puts the parts' translations. */
  const framed = (kind: UsageHint, parts: readonly string[]) =>
    entry(USAGE_HINT_FRAMES[kind]).replace(/\{label(\d*)\}/g, (_, digits: string) => parts[digits === "" ? 0 : Number(digits) - 1]!);
  /** A part's translation: one of bb's labels, a cost as written. */
  const part = (english: string) => (/^\$/.test(english) ? english : label(english)!);

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      usagePanel: panel,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has an entry for every short text and both of bb's hint frames", () => {
    for (const en of ["{n}h", "{n}d", "{n}m", "{n}h {n2}m", "{n}d {n2}h", "now", "{n}h · {name}", "{n}d · {name}", "{n}d usage"]) {
      expect(entry(en), en).toBeDefined();
    }
    expect(entry(USAGE_HINT_FRAMES.title)).toContain("{label2}");
    expect(entry(USAGE_HINT_FRAMES["aria-label"])).toContain("{label3}");
  });

  /** A panel of `windows` (id, name, bb's short name): each short name translated. */
  function expectShortNames(windows: readonly (readonly [string, string, string])[]) {
    start(usagePanel(account("a", null, windows.map(([id, name]) => panelWindow({ id, label: name, usage: "42% used", reset: null, left: "—" })).join(""))));
    for (const [id, , short] of windows) {
      const shown = byId(`${id}-name`).textContent!;
      expect(shown, short).not.toBe(short);
      expect(shown, short).not.toMatch(/^\d+[hd](?: |$)/);
    }
  }

  it("translates the short names", () => {
    expectShortNames([
      ["n1", "Five-hour limit", "5h"],
      ["n2", "Weekly limit", "7d"],
      ["n3", "Daily limit", "1d"],
      ["n4", "Weekly usage", "7d usage"],
    ]);
    expect(byId("n4-name").textContent).not.toMatch(/usage/);
  });

  // A page per model (#372: all on one page took up to 1.9 s on a busy host).
  for (const [index, model] of MODELS.entries()) {
    it(`translates the short names, a model's name kept as written: ${model}`, () => {
      expectShortNames([
        [`m${index}a`, `Weekly · ${model}`, `7d · ${model}`],
        [`m${index}b`, `Five-hour limit · ${model}`, `5h · ${model}`],
        [`m${index}c`, `Daily limit · ${model}`, `1d · ${model}`],
      ]);
      expect(byId(`m${index}a-name`).textContent).toBe(entry("{n}d · {name}").replace("{n}", "7").replace("{name}", () => model));
      expect(byId(`m${index}b-name`).textContent).toBe(entry("{n}h · {name}").replace("{n}", "5").replace("{name}", () => model));
      expect(byId(`m${index}c-name`).textContent).toBe(entry("{n}d · {name}").replace("{n}", "1").replace("{name}", () => model));
    });
  }

  it("leaves a short name bb does not shorten to the dictionary, as on Settings → Usage", () => {
    const names = ["Current session", "Monthly usage", "Plan usage", "Pay as you go", "2 day limit", "1.5 hour limit"];
    start(usagePanel(account("a", null, names.map((name, index) => panelWindow({ id: `w${index}`, label: name, usage: "42% used", reset: null, left: "—" })).join(""))));
    for (const [index, name] of names.entries()) {
      expect(label(name), name).not.toBeNull();
      expect(byId(`w${index}-name`).textContent, name).toBe(label(name));
    }
  });

  it("translates the time left until the reset, in both orders, and keeps the dash", () => {
    const lefts = [
      ["l1", "45m", entry("{n}m").replace("{n}", "45")],
      ["l2", "2h", entry("{n}h").replace("{n}", "2")],
      ["l3", "2h 33m", entry("{n}h {n2}m").replace("{n}", "2").replace("{n2}", "33")],
      ["l4", "3d", entry("{n}d").replace("{n}", "3")],
      ["l5", "3d 4h", entry("{n}d {n2}h").replace("{n}", "3").replace("{n2}", "4")],
      ["l6", "now", entry("now")],
      ["l7", "—", "—"],
    ] as const;
    start(usagePanel(account("a", null, lefts.map(([id, left]) => panelWindow({ id, label: "Weekly limit", usage: "42% used", reset: "Resets in 2 hr", left })).join(""))));
    for (const [id, left, shown] of lefts) {
      expect(byId(`${id}-left`).textContent, left).toBe(shown);
      if (left !== "—") expect(shown, left).not.toBe(left);
    }
    // The percentage has no words: its two texts stay.
    expect(byId("l1-percent").textContent).toBe("42%");
  });

  // A page per reset and kind of window (#372): one page of all 112 windows
  // took up to 20 s on a busy host, as each element, text and hint of a
  // page costs jsdom's selector engine milliseconds (a browser matches
  // natively); one page of a reset's 16 up to 3.2 s at load 30.
  const bbWindows = ["Five-hour limit", "Weekly limit", "Daily limit", "Current session", "Monthly usage", "Pay as you go", "2 day limit", "1.5 hour limit"];
  const modelWindows = [...MODELS.map((model) => `Weekly · ${model}`), "Daily limit · Opus"];
  for (const [index, reset] of RESETS.entries()) {
    for (const [kind, first, windows] of [
      ["bb's windows", 0, bbWindows],
      ["a model's windows", bbWindows.length, modelWindows],
    ] as const) {
      it(`translates a window's hints as a whole, every part bb's, a model's name, a date and a cost as written: ${reset ?? "no reset"}, ${kind}`, () => {
        // `at` counts on through both kinds, as on one page.
        const cases: PanelWindow[] = windows.map((name, offset) => {
          const at = first + offset;
          const usage = at % 3 === 0 ? "$1.50 / $5" : `${(index * 7 + at) % 120}% used`;
          return { id: `h${index}-${at}`, label: name, usage, reset, left: "2h" };
        });
        start(usagePanel(account("a", null, cases.map(panelWindow).join(""))));
        for (const { id, label: name, usage } of cases) {
          const shown = reset ?? "Reset time not reported";
          const title = byId(id).getAttribute("title")!;
          const hint = byId(id).getAttribute("aria-label")!;
          expect(title, `${id} ${name} · ${shown}`).toBe(framed("title", [part(name), part(shown)]));
          expect(hint, `${id} ${name}: ${usage}`).toBe(framed("aria-label", [part(name), part(usage), part(shown)]));
          // No English left but the model's name and the browser's date.
          const model = name.startsWith("Weekly · ") ? name.slice("Weekly · ".length) : name === "Daily limit · Opus" ? "Opus" : "";
          const date = shown.startsWith("Resets ") && !shown.startsWith("Resets in ") ? shown.slice("Resets ".length) : "";
          for (const text of [title, hint]) {
            expect(text.replace(model, "").replace(date, ""), `${id}: ${text}`).not.toMatch(ENGLISH);
          }
          if (model !== "") expect(title).toContain(` · ${model}`);
        }
      });
    }
  }

  it("keeps a hint whole where its window is not bb's, also one that holds a part of bb's", () => {
    const kept: PanelWindow[] = [
      { id: "k1", label: "Tokens", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
      { id: "k2", label: "Settings", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
      { id: "k3", label: "Weekly tokens", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
      // Its title alone reads as "Daily usage" with the reset "Resets
      // 10:00 · Resetting now"; the aria-label says the window is the
      // provider's whole name (Codex review of #207).
      { id: "k5", label: "Daily usage · Resets 10:00", usage: "42% used", reset: "Resetting now", left: "now" },
    ];
    start(usagePanel(account("a", null, kept.map(panelWindow).join(""))));
    for (const { id, label: name, usage, reset } of kept) {
      expect(byId(id).getAttribute("title"), id).toBe(`${name} · ${reset}`);
      expect(byId(id).getAttribute("aria-label"), id).toBe(`${name}: ${usage}. ${reset}`);
    }
  });

  it("reads a model named like a reset whole, as the other hint of its button says", () => {
    // Alone, its title reads two ways (the model "A · Resets Fri 10:00 PM",
    // or "A" with that date before the reset); with its aria-label one.
    const model: PanelWindow = { id: "k4", label: "Weekly · A · Resets Fri 10:00 PM", usage: "42% used", reset: "Resets Sat 9:00 AM", left: "3d" };
    start(usagePanel(account("a", null, panelWindow(model))));
    const parts = [label("Weekly · A · Resets Fri 10:00 PM")!, label("42% used")!, label("Resets Sat 9:00 AM")!];
    expect(byId("k4").getAttribute("title")).toBe(framed("title", [parts[0]!, parts[2]!]));
    expect(byId("k4").getAttribute("aria-label")).toBe(framed("aria-label", parts));
    expect(byId("k4").getAttribute("title")).toContain("A · Resets Fri 10:00 PM");
  });

  it("translates the expanded line's reset and keeps the cost after it as written", () => {
    start(
      usagePanel(
        account(
          "a",
          null,
          panelWindow({ id: "e1", label: "Pay as you go", usage: "$1.50 / $5", reset: "Resets in 2 hr 33 min", left: "2h 33m", expanded: true }) +
            panelWindow({ id: "e2", label: "Weekly limit", usage: "42% used", reset: null, left: "—", expanded: true }) +
            panelWindow({ id: "e3", label: "Daily usage", usage: "1,50 $ / 5 $", reset: "Resets 19. Dez., 22:00", left: "3d", expanded: true }),
        ),
      ),
      { collectMissing: true },
    );
    expect(byId("e1-line").textContent).toBe(`${label("Resets in 2 hr 33 min")} · $1.50 / $5`);
    expect(byId("e2-line").textContent).toBe(label("Reset time not reported."));
    expect(byId("e3-line").textContent).toBe(`${label("Resets 19. Dez., 22:00")} · 1,50 $ / 5 $`);
    expect(byId("e3").getAttribute("aria-label")).toBe(
      framed("aria-label", [label("Daily usage")!, "1,50 $ / 5 $", label("Resets 19. Dez., 22:00")!]),
    );
    // Nothing of the panel is a string left English.
    expect(translator!.missingStrings()).toEqual([]);
  });

  it("keeps the plan's badge as the provider named it, a key of the dictionary too", async () => {
    const plans = ["Max", "Team", "Ultra", "Free", "Pro (20x)"];
    start(
      usagePanel(
        plans
          .map((plan, index) =>
            account(`p${index}`, plan, panelWindow({ id: `pw${index}`, label: "Weekly limit", usage: "42% used", reset: null, left: "—" }), index % 2 === 0),
          )
          .join("") + account("none", null, ""),
      ),
    );
    // Several are keys the page translates elsewhere ("Max" is «Максимальное»
    // in Russian, "Team" «Команда»): a name here all the same.
    for (const [index, plan] of plans.entries()) expect(byId(`p${index}-plan`).textContent, plan).toBe(plan);
    // bb's labels around it are translated; the header without a plan ends with the name.
    expect(byId("pw0-name").textContent).toBe(entry("{n}d").replace("{n}", "7"));
    expect(byId("panel-title").textContent).toBe(label("Usage") ?? "Usage");
    expect(byId("none-name").nextElementSibling).toBeNull();
    // A translation of ours that bb moves there gets its English back.
    byId("p0-plan").replaceChildren(byId("panel-title").firstChild!);
    await settle();
    expect(byId("p0-plan").textContent).toBe("Usage");
  });

  it("translates a panel that loads after the page, and every render of it after", async () => {
    start(`<nav id="sidebar"></nav>`);
    // The panel's data arrives over its RPC: bb renders the skeleton, then the windows.
    byId("sidebar").innerHTML = usagePanel(`<div role="status" aria-label="Loading usage…"></div>`);
    await settle();
    byId("panel").innerHTML = account(
      "a",
      "Max",
      panelWindow({ id: "w", label: "Weekly · Opus", usage: "42% used", reset: "Resets in 2 hr 33 min", left: "2h 33m" }),
    );
    await settle();
    expect(byId("w-name").textContent).toBe(entry("{n}d · {name}").replace("{n}", "7").replace("{name}", "Opus"));
    expect(byId("w-left").textContent).toBe(entry("{n}h {n2}m").replace("{n}", "2").replace("{n2}", "33"));
    expect(byId("w").getAttribute("title")).toBe(framed("title", [label("Weekly · Opus")!, label("Resets in 2 hr 33 min")!]));
    expect(byId("a-plan").textContent).toBe("Max");

    // A minute later bb writes the time left and the hints anew.
    byId("w-left").firstChild!.textContent = "2h 32m";
    byId("w").setAttribute("title", "Weekly · Opus · Resets in 2 hr 32 min");
    byId("w").setAttribute("aria-label", "Weekly · Opus: 43% used. Resets in 2 hr 32 min");
    await settle();
    expect(byId("w-left").textContent).toBe(entry("{n}h {n2}m").replace("{n}", "2").replace("{n2}", "32"));
    expect(byId("w").getAttribute("title")).toBe(framed("title", [label("Weekly · Opus")!, label("Resets in 2 hr 32 min")!]));
    expect(byId("w").getAttribute("aria-label")).toBe(
      framed("aria-label", [label("Weekly · Opus")!, label("43% used")!, label("Resets in 2 hr 32 min")!]),
    );

    // Clicked open: the reset line; clicked shut again.
    byId("w").setAttribute("aria-expanded", "true");
    byId("w").insertAdjacentHTML("beforeend", `<span id="w-line" class="col-span-full pb-1 text-2xs">Resets in 2 hr 32 min</span>`);
    await settle();
    expect(byId("w-line").textContent).toBe(label("Resets in 2 hr 32 min"));
    byId("w-line").remove();
    byId("w").setAttribute("aria-expanded", "false");
    await settle();
    expect(byId("w").getAttribute("title")).toBe(framed("title", [label("Weekly · Opus")!, label("Resets in 2 hr 32 min")!]));

    // Turned off: bb's English everywhere.
    translator!.stop();
    translator = null;
    expect(byId("w-name").textContent).toBe("7d · Opus");
    expect(byId("w-left").textContent).toBe("2h 32m");
    expect(byId("w").getAttribute("title")).toBe("Weekly · Opus · Resets in 2 hr 32 min");
    expect(byId("w").getAttribute("aria-label")).toBe("Weekly · Opus: 43% used. Resets in 2 hr 32 min");
  });

  it("gives back a hint of ours that bb writes so that it is no longer bb's", async () => {
    start(usagePanel(account("a", null, panelWindow({ id: "w", label: "Weekly limit", usage: "42% used", reset: "Resets in 2 hr", left: "2h" }))));
    expect(byId("w").getAttribute("title")).not.toBe("Weekly limit · Resets in 2 hr");
    byId("w").setAttribute("title", "Tokens · Resets in 2 hr");
    await settle();
    expect(byId("w").getAttribute("title")).toBe("Tokens · Resets in 2 hr");
  });

  it("keeps a provider's window named like a time left as written, and translates the time left (Codex review of #207)", () => {
    start(usagePanel(account("a", null, panelWindow({ id: "c1", label: "2m", usage: "42% used", reset: "Resets in 2 min", left: "2m" }))));
    expect(byId("c1-name").textContent).toBe("2m");
    expect(byId("c1-left").textContent).toBe(entry("{n}m").replace("{n}", "2"));
    expect(byId("c1").getAttribute("title")).toBe("2m · Resets in 2 min");
  });

  it("keeps a cost in the browser's own locale as written, whatever its digits and currency", () => {
    const costs = ["١٫٥٠ US$ / ٥٫٠٠ US$", "1,50 щ.д. / 5,00 щ.д.", "R$ 1,50 / R$ 5,00", "US$1.50 / US$5.00"];
    start(usagePanel(account("a", null, costs.map((usage, index) => panelWindow({ id: `u${index}`, label: "Pay as you go", usage, reset: "Resets in 2 hr", left: "2h" })).join(""))));
    for (const [index, usage] of costs.entries()) {
      expect(byId(`u${index}`).getAttribute("aria-label"), usage).toBe(framed("aria-label", [label("Pay as you go")!, usage, label("Resets in 2 hr")!]));
    }
  });

  it("translates the Account Pooler's windows by length, a long fraction too", () => {
    const windows = ["2 day limit", "1.5 hour limit", "0.3333333333333333 hour limit", "0.016666666666666666 hour limit"];
    start(usagePanel(account("a", null, windows.map((name, index) => panelWindow({ id: `p${index}`, label: name, usage: "42% used", reset: "Resets in 2 hr", left: "2h" })).join(""))));
    for (const [index, name] of windows.entries()) {
      expect(label(name), name).not.toBeNull();
      expect(byId(`p${index}`).getAttribute("title"), name).toBe(framed("title", [label(name)!, label("Resets in 2 hr")!]));
    }
  });

  it("lets the user dictionary win: its entry for a short text or a whole hint, and a part it keeps English (Codex review of #207)", () => {
    const overrides = {
      "5h": "Mine",
      "Weekly limit": "Weekly limit",
      "Daily limit · Resets in 5 min": "Daily, mine",
    };
    const windows: PanelWindow[] = [
      { id: "o1", label: "Five-hour limit", usage: "42% used", reset: "Resets in 2 hr", left: "5h" },
      { id: "o2", label: "Weekly limit", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
      { id: "o3", label: "Daily limit", usage: "42% used", reset: "Resets in 5 min", left: "5m" },
    ];
    start(usagePanel(account("a", null, windows.map(panelWindow).join(""))), {
      dictionary: dictionaryFor(locale, overrides),
      usagePanel: usagePanelFor(locale, overrides),
    });
    expect(byId("o1-name").textContent).toBe("Mine");
    expect(byId("o1-left").textContent).toBe("Mine");
    expect(byId("o2-name").textContent).toBe(entry("{n}d").replace("{n}", "7"));
    expect(byId("o2").getAttribute("title")).toBe(framed("title", ["Weekly limit", label("Resets in 2 hr")!]));
    expect(byId("o2").getAttribute("aria-label")).toBe(framed("aria-label", ["Weekly limit", label("42% used")!, label("Resets in 2 hr")!]));
    expect(byId("o3").getAttribute("title")).toBe("Daily, mine");
    expect(byId("o3").getAttribute("aria-label")).toBe(framed("aria-label", [label("Daily limit")!, label("42% used")!, label("Resets in 5 min")!]));
  });

  it("lets a user entry for a part of a hint win over the panel's template for it (second review of #207)", () => {
    const overrides = { "Resets in 2 hr": "My reset", "42% used": "My usage", "Weekly · Opus": "My week" };
    start(usagePanel(account("a", null, panelWindow({ id: "q1", label: "Weekly · Opus", usage: "42% used", reset: "Resets in 2 hr", left: "2h" }))), {
      dictionary: dictionaryFor(locale, overrides),
      usagePanel: usagePanelFor(locale, overrides),
    });
    expect(byId("q1").getAttribute("title")).toBe(framed("title", ["My week", "My reset"]));
    expect(byId("q1").getAttribute("aria-label")).toBe(framed("aria-label", ["My week", "My usage", "My reset"]));
  });

  it("keeps the other hint whole when bb takes one away, and gives ours back (second review of #207)", async () => {
    start(usagePanel(account("a", null, panelWindow({ id: "t1", label: "Weekly · Opus", usage: "42% used", reset: "Resets in 2 hr", left: "2h" }))));
    expect(byId("t1").getAttribute("aria-label")).not.toBe("Weekly · Opus: 42% used. Resets in 2 hr");
    byId("t1").removeAttribute("title");
    await settle();
    expect(byId("t1").getAttribute("aria-label")).toBe("Weekly · Opus: 42% used. Resets in 2 hr");
    // A button that comes without its title keeps its aria-label as bb wrote it.
    document.querySelector("#panel section")!.insertAdjacentHTML(
      "beforeend",
      `<button id="t2" type="button" aria-label="Weekly · Opus: 42% used. Resets in 2 hr" aria-expanded="false"><span><span id="t2-name">7d · Opus</span></span></button>`,
    );
    await settle();
    expect(byId("t2").getAttribute("aria-label")).toBe("Weekly · Opus: 42% used. Resets in 2 hr");
    expect(byId("t2-name").textContent).toBe("7d · Opus");
  });

  it("keeps a provider's window named like a short name of bb's as written (second review of #207)", () => {
    const windows: PanelWindow[] = [
      { id: "s1", label: "1d usage", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
      { id: "s2", label: "7d", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
      { id: "s3", label: "5h · Opus", usage: "42% used", reset: "Resets in 2 hr", left: "2h" },
    ];
    start(usagePanel(account("a", null, windows.map(panelWindow).join(""))));
    for (const { id, label: name, usage, reset } of windows) {
      expect(byId(`${id}-name`).textContent, name).toBe(name);
      expect(byId(id).getAttribute("title"), name).toBe(`${name} · ${reset}`);
      expect(byId(id).getAttribute("aria-label"), name).toBe(`${name}: ${usage}. ${reset}`);
    }
  });

  it("keeps both hints whole while they are no pair, and keeps a cost in Chinese decimal digits as written (second review of #207)", () => {
    start(
      usagePanel(
        account(
          "a",
          null,
          `<button id="x1" type="button" title="Weekly · Opus · Reset time not reported" aria-label="Weekly · Opus: preview: $1.50 / $5. Reset time not reported" aria-expanded="false"></button>` +
            panelWindow({ id: "x2", label: "Pay as you go", usage: "US$一.一一 / US$五", reset: "Resets in 2 hr", left: "2h" }),
        ),
      ),
    );
    expect(byId("x1").getAttribute("title")).toBe("Weekly · Opus · Reset time not reported");
    expect(byId("x1").getAttribute("aria-label")).toBe("Weekly · Opus: preview: $1.50 / $5. Reset time not reported");
    expect(byId("x2").getAttribute("aria-label")).toBe(framed("aria-label", [label("Pay as you go")!, "US$一.一一 / US$五", label("Resets in 2 hr")!]));
  });

  it("reads a moved button's hints where it is now, in the panel and out of it (Codex review of #207)", async () => {
    const button = panelWindow({ id: "mv", label: "Weekly · Opus", usage: "42% used", reset: "Resets in 2 hr", left: "2h" });
    start(`<div id="outside">${button}</div>` + usagePanel(account("a", null, "")));
    const outside = { title: byId("mv").getAttribute("title"), aria: byId("mv").getAttribute("aria-label") };
    document.querySelector("#panel section")!.appendChild(byId("mv"));
    await settle();
    const parts = [label("Weekly · Opus")!, label("42% used")!, label("Resets in 2 hr")!];
    expect(byId("mv").getAttribute("title")).toBe(framed("title", [parts[0]!, parts[2]!]));
    expect(byId("mv").getAttribute("aria-label")).toBe(framed("aria-label", parts));
    byId("outside").appendChild(byId("mv"));
    await settle();
    expect(byId("mv").getAttribute("title")).toBe(outside.title);
    expect(byId("mv").getAttribute("aria-label")).toBe(outside.aria);
  });

  it("keeps the panel's short texts English anywhere else", () => {
    start(
      `<p id="age">5h</p><p id="tokens">2m</p><p id="now">now</p><p id="week">7d · Opus</p>` +
        `<button id="other" title="Weekly limit · Resets in 2 hr" aria-label="Weekly limit: 42% used. Resets in 2 hr" aria-expanded="false"><span><span id="other-name">7d</span></span></button>`,
    );
    expect(byId("age").textContent).toBe("5h");
    expect(byId("tokens").textContent).toBe("2m");
    expect(byId("now").textContent).toBe("now");
    expect(byId("week").textContent).toBe("7d · Opus");
    expect(byId("other-name").textContent).toBe("7d");
  });

  it("keeps the hints whole and the short texts English without the panel's entries", () => {
    start(usagePanel(account("a", null, panelWindow({ id: "w", label: "Weekly limit", usage: "42% used", reset: "Resets in 2 hr", left: "2h" }))), {
      usagePanel: null,
    });
    expect(byId("w").getAttribute("title")).toBe("Weekly limit · Resets in 2 hr");
    expect(byId("w").getAttribute("aria-label")).toBe("Weekly limit: 42% used. Resets in 2 hr");
    expect(byId("w-name").textContent).toBe("7d");
    expect(byId("w-left").textContent).toBe("2h");
  });
});
