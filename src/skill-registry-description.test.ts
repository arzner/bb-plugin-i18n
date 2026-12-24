// @vitest-environment jsdom
/**
 * #391 on bb 0.52.0's markup, in every language: a skill's description on
 * its card in the skills registry (Skills → Browse, the skills plugin's
 * `dc` with the resource card `rn`, the description in
 * `span.col-span-2.row-start-2`) is the `summary` skills.sh lists, the
 * skill author's own words, and stays English as written, whole, also
 * where it reads like a key or a template of bb's. bb's words on the card
 * stay translated: the byline's "by", the counts' hints, the fork
 * button's hint, the button over the card. The same texts outside the
 * description, and in a resource card of another plugin, are labels.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { SKILL_REGISTRY_DESCRIPTION_SELECTOR, TRANSLATABLE_ATTRIBUTES, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------------------------------------------------------------------------
// bb 0.52.0's markup: the skills plugin's registry (`Fi`), its cards (`dc`
// with the resource card `rn`), the fork button (`Hi` with `Ho`) and the
// counts (`uc` with `Tt`).
// ---------------------------------------------------------------------------

const SKILLS = (inner: string, plugin = "bb--skills") =>
  `<div data-bb-plugin-root="" data-bb-plugin="${plugin}"><div id="skills-browse-results" data-resource-collection-scroll="">` +
  `<div class="space-y-4"><div class="grid gap-3">${inner}</div></div></div></div>`;

/** The fork button in the card's corner (`Hi`, presentation "icon"): Radix's tooltip trigger. */
const forkButton = (name: string) =>
  `<button type="button" class="h-7 shrink-0 justify-center text-xs w-7 px-0" aria-label="Fork ${escape(name)} into a new bb skill" data-state="closed">` +
  `<span class="inline-flex items-center justify-center gap-1.5"><svg data-icon="Fork" data-icon-root="" class="size-3.5" aria-hidden="true"></svg></span></button>`;

/** A count of the card's footer (`Tt`): its hint, its icon, the number. */
const count = (id: string, hint: string, shown: string) =>
  `<span id="${id}" aria-label="${escape(hint)}" class="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap px-1 text-muted-foreground">` +
  `<svg aria-hidden="true" class="size-3 shrink-0"></svg><span>${escape(shown)}</span></span>`;

interface CardOptions {
  /** The skill's `summary` on skills.sh: no description span without one. */
  readonly description?: string | null;
  /** The skill's source, after bb's "by". */
  readonly source?: string;
}

/** A skill's card in the registry (`dc` → `rn`), the parts' ids after `id`. */
function card(id: string, name: string, { description = null, source = "acme/tools" }: CardOptions = {}) {
  return (
    `<div id="${id}" class="group relative grid min-h-28 w-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_1fr_auto] gap-2 rounded-lg border border-border bg-card p-3 text-left">` +
    `<button type="button" id="${id}-open" aria-label="View details for ${escape(name)}" class="absolute inset-0 cursor-pointer rounded-md"></button>` +
    `<span class="pointer-events-none relative col-start-1 row-start-1 min-w-0 self-center"><span id="${id}-name" class="block truncate text-sm font-medium text-foreground">${escape(name)}</span></span>` +
    `<span data-row-action="true" class="relative col-start-2 row-start-1 flex shrink-0 cursor-default items-center justify-end whitespace-nowrap">${forkButton(name)}</span>` +
    (description === null
      ? ""
      : `<span id="${id}-description" class="pointer-events-none relative col-span-2 row-start-2 text-left text-xs leading-snug text-muted-foreground self-center line-clamp-2">${escape(description)}</span>`) +
    `<span class="pointer-events-none relative col-start-1 row-start-3 mt-1.5 flex min-h-4 min-w-0 items-center text-left text-xs text-subtle-foreground">` +
    `<span id="${id}-byline" class="block min-w-0 truncate">by ${escape(source)}</span></span>` +
    `<span class="pointer-events-none relative col-start-2 row-start-3 mt-1.5 flex min-h-4 min-w-0 items-center justify-end text-right">` +
    `<span class="inline-flex flex-nowrap items-center gap-1 text-2xs leading-none">${count(`${id}-installs`, "1.2K installs", "1.2K")}${count(`${id}-stars`, "41 stars", "41")}</span></span>` +
    `</div>`
  );
}

/** skills.sh's summary of mattpocock/skills' `grilling`, as the registry listed it (#382). */
const GRILLING =
  "Interview the user relentlessly about a plan or design until reaching shared understanding, resolving each branch of the decision tree. Use when user wants to stress-test a plan, get grilled on their design, or mentions any 'grill' trigger phrases.";

/** Descriptions an author may write that read like bb's words: an exact key, templates. */
const KEY_LIKE = ["Settings", "Archive", "Open Quill in editor", "Ran 2 commands", "2 files", "Search skills"];

describe.each(REGISTRY)("a skill's description in the skills registry in %s (#391)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translated = (english: string) => translateValue(dictionary, english, templates);
  const byId = (id: string) => document.getElementById(id)!;

  function start(markup: string, address = "/extensions/skills") {
    translator?.stop();
    window.history.replaceState(null, "", address);
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** Lets the observer see the changes, then processes them. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
  }

  /** bb's words on the card `id` of the skill `name`, as the plugin writes them. */
  function bbWordsOf(id: string, name: string, source = "acme/tools") {
    return {
      byline: byId(`${id}-byline`).textContent,
      open: byId(`${id}-open`).getAttribute("aria-label"),
      fork: byId(id).querySelector("[data-row-action] button")!.getAttribute("aria-label"),
      installs: byId(`${id}-installs`).getAttribute("aria-label"),
      stars: byId(`${id}-stars`).getAttribute("aria-label"),
      name: byId(`${id}-name`).textContent,
      expected: {
        byline: hints.translate("skill", `by ${source}`, source),
        installs: translated("1.2K installs"),
        stars: translated("41 stars"),
        name,
      },
    };
  }

  it("keeps the descriptions English as written, also those that read like bb's words", () => {
    for (const english of KEY_LIKE) expect(translated(english), english).not.toBeNull();
    const descriptions = [GRILLING, ...KEY_LIKE];
    start(SKILLS(descriptions.map((description, index) => card(`card-${index}`, `skill-${index}`, { description })).join("")));
    descriptions.forEach((description, index) => {
      expect(byId(`card-${index}-description`).textContent, description).toBe(description);
    });
  });

  it("translates bb's words on the card around the description as on a card without one", () => {
    start(SKILLS(card("with", "grill-me", { description: "Settings" }) + card("without", "grill-me")));
    const withDescription = bbWordsOf("with", "grill-me");
    const without = bbWordsOf("without", "grill-me");
    expect(withDescription.expected.byline).not.toBeNull();
    expect(withDescription.expected.installs).not.toBeNull();
    expect(withDescription.expected.stars).not.toBeNull();
    expect(withDescription.byline).toBe(withDescription.expected.byline);
    expect(withDescription.installs).toBe(withDescription.expected.installs);
    expect(withDescription.stars).toBe(withDescription.expected.stars);
    expect(withDescription.name).toBe("grill-me");
    expect(withDescription.fork).not.toBe("Fork grill-me into a new bb skill");
    const words = ({ expected: _expected, ...shown }: ReturnType<typeof bbWordsOf>) => shown;
    expect(words(withDescription)).toEqual(words(without));
  });

  it("translates the same texts outside the description: in the skills plugin and in another plugin's card", () => {
    const outside = KEY_LIKE.map((english, index) => `<p id="outside-${index}">${escape(english)}</p>`).join("");
    start(SKILLS(outside) + SKILLS(KEY_LIKE.map((description, index) => card(`other-${index}`, `tool-${index}`, { description })).join(""), "acme-tools"));
    KEY_LIKE.forEach((english, index) => {
      expect(byId(`outside-${index}`).textContent, english).toBe(translated(english));
      expect(byId(`other-${index}-description`).textContent, english).toBe(translated(english));
    });
  });

  it("keeps the description English when bb writes another skill's into the same node, and on a card added later", async () => {
    start(SKILLS(card("card", "grill-me", { description: GRILLING })));
    const text = byId("card-description").firstChild as Text;
    text.data = "Settings";
    byId("card").parentElement!.insertAdjacentHTML("beforeend", card("later", "tdd", { description: "Archive" }));
    await settle();
    expect(text.data).toBe("Settings");
    expect(byId("later-description").textContent).toBe("Archive");
    expect(byId("later-byline").textContent).toBe(hints.translate("skill", "by acme/tools", "acme/tools"));
  });

  it("gives a label of ours its English back where bb moves it into a description, and a hint in it stays", async () => {
    start(SKILLS(card("card", "grill-me", { description: GRILLING }) + `<p id="home"><span id="moving" title="Settings">Settings</span></p>`));
    const moving = byId("moving");
    expect(moving.textContent).toBe(translated("Settings"));
    byId("card-description").append(moving);
    await settle();
    expect(moving.textContent).toBe("Settings");
    for (const name of TRANSLATABLE_ATTRIBUTES) {
      if (moving.hasAttribute(name)) expect(moving.getAttribute(name)).toBe("Settings");
    }
    byId("home").append(moving);
    await settle();
    expect(moving.textContent).toBe(translated("Settings"));
  });
});

describe("SKILL_REGISTRY_DESCRIPTION_SELECTOR (#391)", () => {
  it("is the description of a registry card in the skills plugin, none of bb's words beside it", () => {
    document.body.innerHTML =
      SKILLS(card("card", "grill-me", { description: GRILLING }) + card("bare", "tdd")) +
      SKILLS(card("other", "tool", { description: "A tool." }), "acme-tools");
    const matched = [...document.querySelectorAll(SKILL_REGISTRY_DESCRIPTION_SELECTOR)].map((element) => element.id);
    // A card without a summary has no description; its byline is bb's.
    expect(matched).toEqual(["card-description"]);
    document.body.innerHTML = "";
  });
});
