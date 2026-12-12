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
 * The same templates reach the hints of the sidebar's usage panel
 * (`provider-usage/app`): a hint there is translated whole or not at all,
 * never half.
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
const MODELS = ["Opus", "Sonnet", "Fable", "Settings", "Max", "Gpt-5.5 codex"];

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

  it("translates a window of one model family and keeps the model's name as written", () => {
    for (const model of MODELS) {
      const text = label(`Weekly · ${model}`);
      expect(text, model).toBe(template("Weekly · {name}").replace("{name}", () => model));
      expect(text, model).toContain(` · ${model}`);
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

  it("translates the usage panel's hints of a model's window whole, the model kept", () => {
    for (const model of MODELS) {
      for (const [hint, rest] of [
        [`Weekly · ${model} · Resets in 2 hr 33 min`, label("Resets in 2 hr 33 min")],
        [`Weekly · ${model} · Reset time not reported`, label("Reset time not reported")],
        [`Weekly · ${model}: 10% used. Resets Fri 10:00 PM`, label("Resets Fri 10:00 PM")],
        // A date with ". " in it (German, a week ahead or later).
        [`Weekly · ${model}: 10% used. Resets 19. Dez., 22:00`, label("Resets 19. Dez., 22:00")],
        [`Weekly · ${model}: $1.50 / $5. Resets in 5 min`, null],
      ] as const) {
        const text = label(hint)!;
        expect(text, hint).not.toBeNull();
        expect(text.replace(model, ""), hint).not.toMatch(ENGLISH);
        expect(text, hint).toContain(model);
        if (rest !== null) expect(text.endsWith(rest!), hint).toBe(true);
      }
    }
    expect(label("· 10% used")).toBe(template("· {n}% used").replace("{n}", "10"));
  });

  it("leaves the usage panel's other hints English whole, never half translated", () => {
    for (const hint of [
      "Five-hour limit · Resets in 2 hr 33 min",
      "Weekly limit · Resets Fri 10:00 PM",
      "Five-hour limit: 10% used. Resets in 5 min",
      "Daily limit: $1.50 / $5. Reset time not reported",
    ]) {
      expect(label(hint), hint).toBeNull();
    }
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
