// @vitest-environment jsdom
/**
 * #442: a plugin card's status on the Plugins page (bb 0.52.0 ToolsView, the
 * card's description in its place): bb's state, " · ", then the plugin's
 * reason. Account Pooler's server says why it needs configuration
 * (`status.needsConfiguration`, its server bundle, which the snapshot of
 * bb's strings does not read): an entry by hand in every language, so the
 * card reads in one language, and short enough for the card's two lines.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const REASON = "Add and enable a Claude or Codex account with `bb pool account add`.";

/** The card's description slot (ToolsView) of plugin `id`: the state in its colour, bb's " · ", the reason. */
const card = (reason: string, id = "account-pool") =>
  `<div data-plugin-card=""><span class="pointer-events-none relative col-span-2 row-start-2 text-left text-xs leading-snug text-muted-foreground self-center line-clamp-2">` +
  `<span class="block min-h-[2lh]"><span><span id="state" data-testid="plugin-runtime-status-${id}" class="font-medium text-warning">Needs configuration</span>` +
  ` · <span id="reason">${reason}</span></span></span></span></div>`;

describe.each(REGISTRY)("a plugin card's status in %s (#442)", (locale) => {
  const dictionary = dictionaryFor(locale);

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      userEntries: null,
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale),
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it("reads Account Pooler's reason in the language's words, bb's command as written", () => {
    expect(dictionary[REASON], REASON).toBeDefined();
    expect(dictionary[REASON]).toContain("`bb pool account add`");
    start(card(REASON));
    expect(document.getElementById("state")!.textContent).toBe(dictionary["Needs configuration"]);
    expect(document.getElementById("reason")!.textContent).toBe(dictionary[REASON]);
  });

  it("leaves another plugin's reason as its server wrote it", () => {
    start(card("Set the region in the plugin's settings.", "weather"));
    expect(document.getElementById("state")!.textContent).toBe(dictionary["Needs configuration"]);
    expect(document.getElementById("reason")!.textContent).toBe("Set the region in the plugin's settings.");
  });
});
