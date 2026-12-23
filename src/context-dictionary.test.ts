// @vitest-environment jsdom
/**
 * The shipped context entries of every language of the registry, on a DOM:
 * each entry holds in the place its condition names and nowhere else, and a
 * language without dict/<lang>/context.json gets no context step at all.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { CONDITIONS, type ContextEntry } from "./context.js";
import { CONTEXT, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import { normalizeKey, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Markup in which `entry`'s condition holds for the label with id "label". */
function placeOf(entry: ContextEntry): string {
  const label = `<span id="label">${escape(entry.en)}</span>`;
  switch (entry.condition) {
    case "ancestorAriaLabel":
      return `<div aria-label="${escape(entry.value)}"><div>${label}</div></div>`;
    case "siblingText":
      return `<div><span>${escape(entry.value)}</span>${label}</div>`;
    case "settingsSection":
      return `<section data-settings-anchor="${escape(entry.value)}"><h2>${escape(entry.value)}</h2><div>${label}</div></section>`;
    case "timelineRow":
      // bb 0.52's timeline row (thread-detail `bL`): a span with the row's
      // text as its `title`, a span per piece, the lead first.
      return `<div data-timeline-row-id="row-1"><span title="${escape(entry.en)} src/app.ts">${label} <span>src/app.ts</span></span></div>`;
    case "siblingIcon":
      // bb's icon (`data-icon` on its root) and the label's text beside it
      // in the same element, as in bb 0.52's hover hint of a recent file
      // (launcherRow `h`); a label in an element of its own is no neighbour.
      return `<span id="label" aria-hidden="true"><svg data-icon="${escape(entry.value)}" data-icon-root=""></svg>${escape(entry.en)}</span>`;
    case "markup":
      return entry.value === "timeline-row-status"
        ? timelineRowStatus(escape(entry.en))
        : entry.value === "mention-relation"
          ? mentionRelation(escape(entry.en))
          : entry.value === "account-active"
            ? accountActive(escape(entry.en))
            : entry.value === "workflow-run-time"
              ? workflowRunTime(escape(entry.en))
              : entry.value === "queued-sender"
                ? queuedSender(escape(entry.en))
                : githubMarkup(entry.value, escape(entry.en));
    case "plugin":
      // The part of the page a plugin draws, named by bb's `data-bb-plugin` on its root.
      return `<div data-bb-plugin="${escape(entry.value)}"><div>${label}</div></div>`;
  }
}

/**
 * A queued message's row (bb 0.52 QueuedMessagesList `Ut`, #389): its
 * cell, then the sender's line, bb's word with id "label" before the
 * sending thread's mention.
 */
function queuedSender(word: string): string {
  return (
    `<ul><li data-queued-message-row="" data-queued-message-id="qm_1" class="group/dispatch-row relative border-b px-2.5 py-0.5">` +
    `<div class="flex items-center gap-1.5"><div class="min-w-0 flex-1 py-1 py-1.5">` +
    `<div class="flex min-w-0 items-center gap-1"><div class="min-w-0 flex-1 overflow-hidden text-foreground" title="Deploy"><span class="block min-w-0 truncate">Deploy</span></div></div>` +
    `<div data-queued-message-metadata="" class="mt-0.5 flex min-w-0 items-center gap-1 text-2xs text-subtle-foreground">` +
    `<span data-queued-message-sender="" class="inline-flex min-w-0 items-center gap-1 max-w-[40%] shrink-0" title="From Review">` +
    `<span id="label" class="shrink-0">${word}</span><span class="flex min-w-0"><span data-prompt-mention="" class="prompt-mention-pill">Review</span></span></span>` +
    `</div></div></div></li></ul>`
  );
}

/**
 * The line under a run's name in the workflows plugin's panel of a run (bb
 * 0.52 workflows `Or`) of a run without agents: the time, a space and bb's
 * word, text nodes of the line's first span (id "label"), the run's id after.
 */
function workflowRunTime(word: string): string {
  return (
    `<div data-detail-scroll-area="workflow-panel" class="min-h-0 flex-1 overflow-y-auto p-4">` +
    `<div class="mt-2 flex items-center gap-2 text-2xs tabular-nums text-subtle-foreground">` +
    `<span id="label">${word}</span><span class="ml-auto font-mono">a1b2c3d4</span></div></div>`
  );
}

/**
 * A thread's row in the composer's mention menu (bb 0.52 composer `fO`,
 * `of`, `lO`): its title and the relation badge, bb's word with id "label".
 */
function mentionRelation(word: string): string {
  return (
    `<div data-promptbox-typeahead-menu=""><button type="button" title="Plan \u00b7 ${word}">` +
    `<div class="flex min-w-0 items-center gap-1.5"><svg data-icon="UserRound" data-icon-root=""></svg>` +
    `<span class="bb-thread-title text-foreground">Plan</span><span class="ml-auto shrink-0">` +
    `<span class="inline-flex items-center rounded border text-xs px-1.5 py-0 bg-secondary">` +
    `<span id="label" class="min-w-0 truncate">${word}</span></span></span></div></button></div>`
  );
}

/**
 * An account's details dialog in the Account Pooler (bb 0.52 `account-pool`
 * `kn`): its badges, the plan, bb's badge with id "label" (`vl`), the state.
 */
function accountActive(word: string): string {
  return (
    `<div role="dialog" aria-labelledby="dialog-title" data-state="open" data-bb-plugin="account-pool" data-bb-plugin-root="">` +
    `<h2 id="dialog-title">Personal</h2><div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1"><div class="flex items-center gap-2">` +
    `<span class="shrink-0 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-2xs leading-none text-subtle-foreground">Max</span>` +
    `<span id="label" class="shrink-0 rounded-sm border border-foreground bg-foreground px-1.5 py-0.5 text-2xs font-medium leading-none text-background">${word}</span>` +
    `<span class="shrink-0 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-2xs leading-none text-subtle-foreground">Ready</span>` +
    `</div></div></div>`
  );
}

/**
 * A single timeline row of an agent's work that failed (bb 0.52
 * thread-detail `bL`, `yL`, `mL`): the row's pieces, then its status
 * decoration, the duration and bb's word with id "label".
 */
function timelineRowStatus(word: string): string {
  return (
    `<div data-timeline-row-id="row-1"><span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="Ran command npm test (3s, ${word})">` +
    `<span class="shrink-0 whitespace-pre text-muted-foreground">Ran command</span> ` +
    `<span class="min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70">npm test</span> ` +
    `<span class="shrink-0 whitespace-pre text-subtle-foreground inline-flex items-baseline gap-1"><span class="tabular-nums">3s</span>` +
    `<span id="label" class="font-mono text-xs font-normal leading-none text-subtle-foreground ml-px opacity-75">${word}</span></span></span></div>`
  );
}

/** The dot of bb 0.52's GitHub plugin (`Te`) before a state. */
const DOT = `<span class="size-2 shrink-0 rounded-full bg-green-500"></span>`;
/** bb's Badge (`ge`) as the GitHub plugin merges its classes for a state (`El`, `pl`). */
const STATE_BADGE =
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground gap-1.5 font-normal";

/** The shapes of `CONTEXT_MARKUPS` in bb 0.52's GitHub plugin, the word with id "label". */
function githubMarkup(shape: string, word: string): string {
  const root = (inner: string) => `<div data-bb-plugin-root="" data-bb-plugin="github">${inner}</div>`;
  switch (shape) {
    case "github-pr-state":
      return root(`<div id="label" class="${STATE_BADGE}">${DOT}${word}</div>`);
    case "github-issue-state":
      return root(
        `<button type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed" aria-label="Change issue #12 state, currently open" class="h-7 gap-1.5 px-2 text-xs font-normal">` +
          `${DOT}<span id="label">${word}</span><svg class="shrink-0 opacity-50"></svg></button>`,
      );
    case "github-review-decision":
      return root(
        `<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><div class="${STATE_BADGE}">${DOT}open</div>` +
          `<div id="label" class="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold border-transparent shadow-xs bg-green-600 text-white hover:bg-green-600">${word}</div></div>`,
      );
    case "github-review-state":
      return root(
        `<p class="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground"><img alt="alice" title="alice" class="size-5 shrink-0 rounded-full bg-muted ">` +
          `<span class="font-medium text-foreground">alice</span><span id="label" class="font-medium text-green-600 dark:text-green-400">${word}</span>· 2d ago</p>`,
      );
    case "github-issue-state-choice":
      // An item of the menu of the list's state button (`bl`): the dot and
      // the word as a text node of the item.
      return root(
        `<div role="menu"><div role="menuitem" id="label" tabindex="-1" class="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-[0.3125rem] text-xs outline-none">${DOT}${word}</div></div>`,
      );
    case "github-suggestion-hint":
      // A qualifier's suggestion under the filter (`fl`): the value, then
      // bb's hint pushed right.
      return root(
        `<button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-popover-foreground">` +
          `<span class="min-w-0 truncate font-medium">author:</span><span id="label" class="ml-auto shrink-0 pl-4 text-xs text-muted-foreground">${word}</span></button>`,
      );
    case "github-list-header":
      // A column header of the list (`hl`).
      return root(
        `<div class="hidden items-center gap-3 border-b border-border bg-muted/50 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground @[48rem]:flex">` +
          `<span class="shrink-0 @[48rem]:w-12">ID</span><span id="label" class="shrink-0 @[48rem]:w-20">${word}</span><span class="shrink-0 @[48rem]:w-24">Status</span></div>`,
      );
    default:
      throw new Error(`no markup for ${shape}`);
  }
}

function render(locale: DictionaryLocale, markup: string): string {
  document.body.innerHTML = `<main>${markup}</main>`;
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    context: contextFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  const text = document.getElementById("label")!.textContent!;
  translator.stop();
  translator = null;
  return text;
}

// A path, not a URL: under jsdom `URL` is jsdom's, which node:fs does not take.
const file = (locale: string) =>
  join(dirname(fileURLToPath(import.meta.url)), "..", "dict", locale, "context.json");

describe.each(REGISTRY)("context entries of %s", (locale) => {
  const entries = CONTEXT[locale];

  it("are dict/<lang>/context.json as the build reads it, or none without the file", () => {
    if (!existsSync(file(locale))) {
      expect(entries).toEqual([]);
      expect(contextFor(locale)).toBeNull();
      return;
    }
    // The build decodes HTML entities, so compare what does not depend on it:
    // one entry per item of the file, with the same keys and conditions.
    const raw = JSON.parse(readFileSync(file(locale), "utf8")) as Record<string, unknown>[];
    expect(entries).toHaveLength(raw.length);
    expect(entries.map((entry) => entry.condition)).toEqual(
      raw.map((item) => CONDITIONS.find((condition) => condition in item)),
    );
  });

  it("have normalized keys and values, without HTML entities", () => {
    for (const entry of entries) {
      expect(entry.en).toBe(normalizeKey(entry.en));
      expect(entry.value).toBe(normalizeKey(entry.value));
      expect(`${entry.en} ${entry.text} ${entry.value}`).not.toMatch(/&[a-z]+;/);
    }
  });

  it("each translate their label where the condition holds", () => {
    for (const entry of entries) {
      const expected = entry.text === entry.en ? entry.en : entry.text;
      expect(render(locale, placeOf(entry)), `${entry.en} ${entry.condition}`).toBe(expected);
    }
  });

  it("leave the label to the general entry elsewhere", () => {
    for (const entry of entries) {
      const general = translateValue(dictionaryFor(locale), entry.en, patternsFor(locale)) ?? entry.en;
      expect(render(locale, `<p><span id="label">${escape(entry.en)}</span></p>`), entry.en).toBe(general);
    }
  });
});

describe("bb harness's API key form (#336)", () => {
  // bb 0.52 bb-harness `Cr` in one of its lists (`cr`, a role="list" with
  // its section's title as aria-label): the key field, Save and Cancel in
  // one row that does not wrap, and the note under it. Beside it, "API key"
  // where the general entry stays: a field outside bb harness's lists, and
  // the Account Pooler's account kind beside an account a person named
  // "Save".
  const form = (section: string) =>
    `<div role="list" aria-label="${section}" data-bb-plugin="bb--harness"><form class="space-y-2 pt-2">` +
    `<div class="flex max-w-md items-center gap-2"><input id="key" type="password" autocomplete="off" spellcheck="false" placeholder="API key" aria-label="Anthropic API key" value="">` +
    `<button type="submit" disabled="">Save</button><button type="button">Cancel</button></div>` +
    `<p class="text-xs text-muted-foreground">The key is kept sealed on this bb server and is not shown again.</p></form></div>`;
  const others =
    `<div><input id="other" placeholder="API key"><button type="button">Save</button></div>` +
    `<div data-bb-plugin="account-pool"><span class="truncate">Save</span><span id="kind">API key</span></div>`;

  const translated = (locale: DictionaryLocale, section: string) => {
    document.body.innerHTML = `<main>${form(section)}${others}</main>`;
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      context: contextFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    const byId = (id: string) => document.getElementById(id)!;
    const seen = {
      key: byId("key").getAttribute("placeholder"),
      other: byId("other").getAttribute("placeholder"),
      kind: byId("kind").textContent,
      save: byId("key").nextElementSibling!.textContent,
    };
    translator.stop();
    translator = null;
    return seen;
  };
  const SHORT: Partial<Record<DictionaryLocale, string>> = { ru: "Ключ", uk: "Ключ", es: "Clave", "pt-BR": "Chave" };

  it("gives the form's placeholder a word that fits a 390 px phone, in both of bb harness's lists", () => {
    for (const [locale, short] of Object.entries(SHORT) as [DictionaryLocale, string][]) {
      const general = translateValue(dictionaryFor(locale), "API key", patternsFor(locale));
      expect(general, locale).not.toBe(short);
      for (const section of ["Model providers", "Signed in"]) {
        expect(translated(locale, section), `${locale} ${section}`).toEqual({
          key: short,
          other: general,
          kind: general,
          save: translateValue(dictionaryFor(locale), "Save", patternsFor(locale)),
        });
      }
    }
  });

  it("keeps the general entry in the other languages and in other lists", () => {
    for (const locale of REGISTRY) {
      const general = translateValue(dictionaryFor(locale), "API key", patternsFor(locale)) ?? "API key";
      if (!(locale in SHORT)) expect(translated(locale, "Model providers").key, locale).toBe(general);
      expect(translated(locale, "Accounts").key, locale).toBe(general);
    }
  });
});
