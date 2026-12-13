// @vitest-environment jsdom
/**
 * Settings → Usage with live provider data (#178), in every language of the
 * registry. bb 0.52.0 builds these labels at run time, so none of them is
 * in the snapshot of its strings:
 *
 * - the window names the server of the built-in `provider-usage` plugin
 *   gives a window by its kind ("Five-hour limit", "Daily limit", "Weekly
 *   limit"; "Weekly · <model>" for a window of one model family), the
 *   label a provider gives a window of no known kind ("Current session"),
 *   and the windows of an ACP agent by period (`provider-acp`: "Daily
 *   usage", "Weekly usage", "Monthly usage"; "Plan usage" and "Pay as you
 *   go" are in the snapshot);
 * - "{n}% used" and the reset times of `provider-usage/app`'s settings
 *   chunk: "Resets in 5 min", "Resets in 2 hr 33 min", "Resets Fri 10:00
 *   PM" (a date in the browser's locale, kept as written);
 * - names stay as written: a model's name after "Weekly · ", a plan's
 *   name ("Max", "Prolite"), also in the plan's badge of an account, where
 *   "Max" or "Team" would otherwise be a key (`PROVIDER_PLAN_SELECTOR`).
 *
 * - the experimental Account Pooler's windows by length ("2 day limit",
 *   "1.5 hour limit", `usageWindowLabel`, #193).
 *
 * The sidebar's usage panel (`provider-usage/app`) is in
 * usage-panel-dom.test.ts (#193); here only that without its entries a
 * window's hints stay whole while the reset line is translated.
 */
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;

/** English words of bb's usage labels that no translation keeps ("min" is Spanish too). */
const ENGLISH = /\b(?:Resets|Weekly|limit|used|hr|session)\b/;

/** Reset times as bb writes them: in the browser's locale, a week ahead or later. */
const TIMES = ["Fri 10:00 PM", "Dec 19, 10:00 PM", "пт, 22:00", "Fr., 22:00", "19. Dez., 22:00", "金 22:00", "12月19日 22:00"];

/** Model names bb puts after "Weekly · ", some of them reading like labels. */
const MODELS = ["Opus", "Sonnet", "Fable", "Gemini 3 pro", "Settings", "Max", "Opus · Max", "Gpt-5.5 codex"];

/**
 * A window of Settings → Usage (`provider-usage` settings chunk, `O`): its
 * name and how much is used on one line, the bar, the reset time below.
 */
function usageWindow(id: string, label: string, used: string, resets: string | null) {
  return (
    `<div class="space-y-1"><div class="flex items-baseline justify-between gap-2">` +
    `<span id="${id}-label" class="text-xs text-foreground">${label}</span>` +
    `<span id="${id}-used" class="text-xs tabular-nums text-muted-foreground">${used}</span></div>` +
    `<div class="h-1.5 w-full overflow-hidden rounded-full bg-muted"><div class="h-full rounded-full bg-primary" style="width: 10%;"></div></div>` +
    (resets === null ? "" : `<p id="${id}-resets" class="text-xs text-muted-foreground">${resets}</p>`) +
    `</div>`
  );
}

describe.each(REGISTRY)("provider usage labels in %s (#178)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const label = (english: string) => translateValue(dictionary, english, templates);
  const template = (en: string) => PATTERNS[locale].find((entry) => entry.en === en)!.text;

  it("translates the window names", () => {
    const acp = ["Daily usage", "Weekly usage", "Monthly usage", "Plan usage", "Pay as you go"];
    for (const name of ["Five-hour limit", "Daily limit", "Weekly limit", "Weekly", "Current session", ...acp]) {
      expect(label(name), name).not.toBeNull();
      expect(label(name), name).not.toBe(name);
    }
  });

  it("translates the Account Pooler's windows by length, the number as bb wrote it (#193)", () => {
    // bb's usageWindowLabel: `${minutes / 1440} day limit` for whole days,
    // `${minutes / 60} hour limit` otherwise (five hours, a day and a week
    // have names of their own).
    for (const [english, n] of [
      ["2 day limit", "2"],
      ["14 day limit", "14"],
      ["30 day limit", "30"],
      ["1 hour limit", "1"],
      ["3 hour limit", "3"],
      ["1.5 hour limit", "1.5"],
      ["0.5 hour limit", "0.5"],
      // 20 and 1 minutes: bb writes `${minutes / 60}`, JavaScript's shortest form.
      ["0.3333333333333333 hour limit", "0.3333333333333333"],
      ["0.016666666666666666 hour limit", "0.016666666666666666"],
    ] as const) {
      const text = label(english);
      expect(text, english).not.toBeNull();
      expect(text, english).toContain(n);
      expect(text, english).not.toMatch(/\b(?:day|hour|limit)\b/);
    }
  });

  it("translates a window of one model family and keeps the model's name as written", () => {
    // bb's normalizeUsageMeasurement names a window with a model by its kind:
    // "Weekly · <model>", "Five-hour limit · <model>", "Daily limit · <model>".
    for (const kind of ["Weekly", "Five-hour limit", "Daily limit"]) {
      for (const model of MODELS) {
        const text = label(`${kind} · ${model}`);
        expect(text, `${kind} · ${model}`).toBe(template(`${kind} · {name}`).replace("{name}", () => model));
        expect(text, model).toContain(` · ${model}`);
      }
    }
  });

  it("translates how much is used, the number as bb wrote it", () => {
    for (const used of ["0", "10", "33.5", "100", "105"]) {
      const text = label(`${used}% used`);
      expect(text, used).toBe(template("{n}% used").replace("{n}", used));
      expect(text, used).not.toMatch(ENGLISH);
    }
  });

  it("translates the reset times, the most specific first, a date kept as the browser wrote it", () => {
    expect(label("Resets in 5 min")).toBe(template("Resets in {n} min").replace("{n}", "5"));
    expect(label("Resets in 2 hr")).toBe(template("Resets in {n} hr").replace("{n}", "2"));
    expect(label("Resets in 2 hr 33 min")).toBe(template("Resets in {n} hr {n2} min").replace("{n}", "2").replace("{n2}", "33"));
    for (const time of TIMES) {
      const text = label(`Resets ${time}`);
      expect(text, time).toBe(template("Resets {name}").replace("{name}", () => time));
      expect(text, time).not.toMatch(ENGLISH);
    }
    for (const done of ["Resetting now", "Reset time not reported", "Reset time not reported."]) expect(label(done), done).not.toBeNull();
  });

  it("leaves plan names alone", () => {
    for (const plan of ["Prolite", "Max (20x)", "Pro", "Plus (5x)"]) expect(label(plan), plan).toBeNull();
  });

  it("translates a window of Settings → Usage on the page", () => {
    document.body.innerHTML =
      usageWindow("five", "Five-hour limit", "10% used", "Resets in 2 hr 33 min") +
      usageWindow("week", "Weekly · Opus Max", "33.5% used", "Resets Fri 10:00 PM") +
      usageWindow("day", "Daily limit", "$1.50 / $5", null);
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    expect(byId("five-label").textContent).toBe(label("Five-hour limit"));
    expect(byId("five-used").textContent).toBe(label("10% used"));
    expect(byId("five-resets").textContent).toBe(label("Resets in 2 hr 33 min"));
    // The model's name as bb wrote it, its no-break space included.
    expect(byId("week-label").textContent).toBe(template("Weekly · {name}").replace("{name}", "Opus Max"));
    expect(byId("week-used").textContent).toBe(label("33.5% used"));
    expect(byId("week-resets").textContent).toBe(template("Resets {name}").replace("{name}", "Fri 10:00 PM"));
    expect(byId("day-label").textContent).toBe(label("Daily limit"));
    expect(byId("day-used").textContent).toBe("$1.50 / $5");

    translator.stop();
    translator = null;
    expect(byId("week-label").textContent).toBe("Weekly · Opus Max");
    expect(byId("five-resets").textContent).toBe("Resets in 2 hr 33 min");
  });

  it("keeps the plan's badge of an account as the provider named the plan", async () => {
    document.body.innerHTML = usageSettings(
      account("claude", "Claude Code", "Max", usageWindow("five", "Five-hour limit", "79% used", "Resets in 2 hr 17 min")) +
        account("codex", "Codex", "Team", usageWindow("week", "Weekly limit", "11% used", "Resets Sat 4:34 AM")) +
        account("cursor", "Cursor", null, usageWindow("day", "Daily limit", "$1.50 / $5", null)),
    );
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    expect(byId("claude-plan").textContent).toBe("Max");
    expect(byId("codex-plan").textContent).toBe("Team");
    expect(byId("cursor-header").lastElementChild!.tagName).toBe("DIV");
    // bb's labels around it are translated.
    expect(byId("five-label").textContent).toBe(label("Five-hour limit"));
    expect(byId("week-label").textContent).toBe(label("Weekly limit"));
    expect(byId("week-resets").textContent).toBe(template("Resets {name}").replace("{name}", "Sat 4:34 AM"));
    expect(byId("day-label").textContent).toBe(label("Daily limit"));

    // A plan that changes, and a translation of ours that bb moves there.
    byId("codex-plan").textContent = "Free";
    byId("claude-plan").replaceChildren(byId("day-label").firstChild!);
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator.flush();
    expect(byId("codex-plan").textContent).toBe("Free");
    expect(byId("claude-plan").textContent).toBe("Daily limit");
  });

  it("keeps the hints of a window in the sidebar's usage panel whole without the panel's entries, and translates the reset line", async () => {
    document.body.innerHTML = usagePanel(
      panelWindow("w1", "Weekly · Max", "10% used", "Resets in 2 hr 33 min") +
        panelWindow("w2", "Five-hour limit", "79% used", "Resets 19. Dez., 22:00") +
        panelWindow("w3", "Daily limit · Opus · Max", "$1.50 / $5", null),
    );
    translator = new Translator({
      dictionary,
      templates,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    for (const [id, title, hint] of [
      ["w1", "Weekly · Max · Resets in 2 hr 33 min", "Weekly · Max: 10% used. Resets in 2 hr 33 min"],
      ["w2", "Five-hour limit · Resets 19. Dez., 22:00", "Five-hour limit: 79% used. Resets 19. Dez., 22:00"],
      ["w3", "Daily limit · Opus · Max · Reset time not reported", "Daily limit · Opus · Max: $1.50 / $5. Reset time not reported"],
    ] as const) {
      expect(byId(id).getAttribute("title"), id).toBe(title);
      expect(byId(id).getAttribute("aria-label"), id).toBe(hint);
    }
    expect(byId("w1-line").textContent).toBe(label("Resets in 2 hr 33 min"));
    expect(byId("w2-line").textContent).toBe(template("Resets {name}").replace("{name}", "19. Dez., 22:00"));
    expect(byId("w3-line").textContent).toBe(label("Reset time not reported."));

    // A hint bb writes anew stays as bb wrote it too.
    byId("w1").setAttribute("title", "Weekly · Max · Resets in 5 min");
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator.flush();
    expect(byId("w1").getAttribute("title")).toBe("Weekly · Max · Resets in 5 min");
  });
});

/**
 * Settings → Usage (`provider-usage` settings chunk): the section of the
 * usage limits, one `section` per account inside.
 */
function usageSettings(accounts: string) {
  return (
    `<section class="@container/usage-settings space-y-3">` +
    `<div class="flex flex-row items-start justify-between gap-4"><div><h2>Usage limits</h2></div></div>` +
    `<div class="divide-y rounded-lg border px-4 py-3.5">${accounts}</div></section>`
  );
}

/**
 * An account's section: its header (the provider's icon, its name and the
 * account, then the plan's badge when the provider names one) and its windows.
 */
function account(id: string, provider: string, plan: string | null, windows: string) {
  return (
    `<section aria-labelledby="${id}-name" class="space-y-3.5 py-3.5 first:pt-0 last:pb-0">` +
    `<div id="${id}-header" class="flex items-start justify-between gap-2">` +
    `<div class="flex min-w-0 flex-1 items-start gap-2.5"><span aria-hidden="true" class="mt-0.5 shrink-0"><svg></svg></span>` +
    `<div class="min-w-0 flex-1"><h3 id="${id}-name" class="text-sm font-semibold text-foreground">${provider}</h3>` +
    `<p class="truncate text-xs text-muted-foreground">someone@example.com</p></div></div>` +
    (plan === null
      ? ""
      : `<span id="${id}-plan" class="shrink-0 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-2xs leading-none text-subtle-foreground">${plan}</span>`) +
    `</div><div class="space-y-3">${windows}</div></section>`
  );
}

/**
 * The usage panel at the bottom of the sidebar (`provider-usage/app`): its
 * header, then the tab panel with an account and its windows.
 */
function usagePanel(windows: string) {
  return (
    `<div class="flex min-h-0 flex-col"><div data-provider-usage-header="" class="flex h-9">` +
    `<span class="px-1.5 text-2xs font-medium">Usage</span>` +
    `<button type="button" aria-label="Reload provider usage"></button></div>` +
    `<div id="usage-panel" role="tabpanel" aria-label="Provider usage" class="min-h-0 overflow-y-auto p-2.5">` +
    `<section aria-label="someone@example.com" class="col-span-full grid grid-cols-subgrid">` +
    `<div class="col-span-full flex"><h3 title="someone@example.com">someone@example.com</h3><span>Max</span></div>` +
    `${windows}</section></div></div>`
  );
}

/**
 * A window of the panel, expanded (`provider-usage/app`, `dt`): its hints
 * join the window's name with the reset time; it shows bb's short name, the
 * percentage, and the reset time on a line of its own.
 */
function panelWindow(id: string, label: string, usage: string, resets: string | null) {
  const reset = resets ?? "Reset time not reported";
  const short = label.replace(/^Five-hour limit(?= · |$)/u, "5h").replace(/^Weekly limit$|^Weekly/u, "7d").replace(/^Daily limit(?= · |$)/u, "1d");
  return (
    `<button id="${id}" type="button" class="col-span-full grid grid-cols-subgrid rounded-sm text-left" ` +
    `title="${label} · ${reset}" aria-label="${label}: ${usage}. ${reset}" aria-expanded="true">` +
    `<span class="col-span-full grid h-5 grid-cols-subgrid items-center text-2xs">` +
    `<span class="max-w-20 truncate text-subtle-foreground">${short}</span>` +
    `<span class="h-1 min-w-0 overflow-hidden rounded-full"><span class="block h-full rounded-full" style="width: 10%;"></span></span>` +
    `<span class="text-right tabular-nums">10%</span><span aria-hidden="true" class="min-w-9 text-right tabular-nums">2h</span></span>` +
    `<span id="${id}-line" class="col-span-full pb-1 text-2xs text-subtle-foreground">${resets ?? "Reset time not reported."}</span>` +
    `</button>`
  );
}
