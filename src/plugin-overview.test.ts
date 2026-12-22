// @vitest-environment jsdom
/**
 * #368 on bb 0.52.0's markup, in every language: a plugin's overview on
 * its page (`/plugins/<id>`, "Plugin details"; ToolsView `mo` renders the
 * listing's `overview` Markdown with react-markdown in `no`,
 * `div[data-plugin-overview]`) is the listing's prose and stays English as
 * written, whole: no run of it (a bold run, a list item, a heading, the
 * text between two inline `code` spans) is swapped for a label of bb's
 * inside an English sentence. The plugin's description above it
 * (`p[data-plugin-summary]`, `po`) and bb's heading "Overview" are bb's
 * labels and translated.
 */
import { afterEach, describe, expect, it } from "vitest";

import { DICTIONARIES } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { TRANSLATABLE_ATTRIBUTES, translateValue } from "./translate.js";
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
// bb 0.52.0's markup: react-markdown's output with ToolsView's components
// (`to`), a line break between the blocks as react-markdown writes it.
// ---------------------------------------------------------------------------

const p = (...inline: string[]) => `<p class="mb-3 last:mb-0">${inline.join("")}</p>`;
/** `## …` (and `#`, `###`): ToolsView's `eo`, an `h3`. */
const h = (text: string) => `<h3 class="mb-1 mt-6 text-sm font-medium text-foreground first:mt-0">${escape(text)}</h3>`;
const li = (...inline: string[]) => `<li class="pl-0.5">${inline.join("")}</li>`;
const ul = (...items: string[]) =>
  `<ul class="mb-3 list-disc space-y-1 pl-4 marker:text-subtle-foreground">\n${items.join("\n")}\n</ul>`;
const ol = (...items: string[]) =>
  `<ol class="mb-3 list-decimal space-y-1 pl-4 marker:text-subtle-foreground">\n${items.join("\n")}\n</ol>`;
const code = (text: string) =>
  `<code class="rounded-sm bg-surface-recessed px-1 font-mono text-xs text-foreground [box-decoration-break:clone]">${escape(text)}</code>`;
const strong = (text: string) => `<strong>${escape(text)}</strong>`;
const em = (text: string) => `<em>${escape(text)}</em>`;
/** A link (`$a`): an `https:` address opens in a new tab; any other is a plain `span`. */
const link = (href: string, text: string) =>
  `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer" class="break-words [overflow-wrap:anywhere] underline underline-offset-2 hover:text-foreground">${escape(text)}</a>`;
const t = (text: string) => escape(text);

/** The overview's Markdown as react-markdown renders it (`no`). */
const overviewDiv = (blocks: readonly string[], id = "overview") =>
  `<div id="${id}" data-plugin-overview="" class="break-words text-sm leading-relaxed text-muted-foreground">${blocks.join("\n")}</div>`;

/**
 * A plugin's overview section on its page (`mo`): the screenshots (none
 * here), the description, a rule, bb's heading "Overview", the overview.
 */
const overviewSection = (description: string, blocks: readonly string[]) =>
  `<section class="space-y-6" data-resource-detail-section="overview"><div class="max-w-prose space-y-4">` +
  `<p id="summary" class="text-sm leading-relaxed text-foreground" data-plugin-summary="">${escape(description)}</p>` +
  `<hr class="border-t border-border"><h2 id="overview-heading" class="text-sm font-medium text-foreground">Overview</h2>` +
  overviewDiv(blocks) +
  `</div></section>`;

/** The workflows plugin's overview (bb 0.52.0 `builtin-plugins/marketplace.json`), whole. */
const WORKFLOWS = {
  description: "Run durable, provider-independent agent workflows.",
  blocks: [
    p(t("Run a script that fans work out to many agent threads, pipelines their results, and returns structured data. The run survives restarts and continues from the last completed step.")),
    h("What you get"),
    ul(
      li(t("A live run card in chat that shows the state, phases, active workers, and elapsed time.")),
      li(t("A status card above the composer for each active run in the thread, with a stop control.")),
      li(t("A "), strong("Workflow run"), t(" panel that lists every phase and worker call and links each worker to its thread.")),
      li(t("A completion message delivered to the thread that started the run.")),
      li(t("Settings for active runs, agent concurrency, call budget, run timeout, retention days, and notification size.")),
    ),
    h("How it works"),
    p(
      t("A workflow is a JavaScript file. It runs in a sandbox with no file, shell, network, or clock access. Calls to "),
      code("agent(...)"),
      t(" start normal bb worker threads with their usual tools and permissions. Scripts can pipeline stages, run parallel barriers, and request a JSON Schema for a worker's output. Successful calls are cached, so a resumed or restarted run replays them and continues live from the first change."),
    ),
    p(t("Worker threads stay hidden from the sidebar. Expired runs are archived after the retention period.")),
    h("For agents"),
    p(
      t("Agents start runs with the "),
      code("bb_workflow_run"),
      t(" tool and inspect them with the "),
      code("bb workflows"),
      t(" CLI: "),
      ...["validate", "run", "status", "history"].flatMap((command) => [code(command), t(", ")]),
      code("list"),
      t(", and "),
      code("stop"),
      t(". Scripts come from an inline "),
      code("--script"),
      t(", a "),
      code("--file"),
      t(", or a "),
      code("--name"),
      t(" under "),
      code(".bb/workflows/"),
      t(". Structured workers return results with "),
      code("bb_workflow_result"),
      t(". The bundled "),
      code("workflows"),
      t(" skill covers authoring, validation, and safe inspection."),
    ),
    h("Requirements"),
    p(t("The plugin is off by default. Commands must run inside a bb project thread.")),
  ],
};
/** Runs of other built-in plugins' overviews (bb 0.52.0) that some dictionary reads as a whole label or a template. */
const RUNS = [
  // bb cloud AI: "On {name}" would read the run as a place.
  ul(
    li(t("A "), code("bb cloud"), t(" AI service for thread titles (branch names follow the title), commit messages, and voice input.")),
    li(t("On by default once you sign in. Turn it off with "), code("bb ai off"), t(", or disable this plugin.")),
  ),
  // Drafts: bb's own menu items, bold in a sentence and in an ordered list.
  ol(
    li(t("Write a message in a thread or on the new-thread screen.")),
    li(t("Open the plus menu or desktop send dropdown, or long-press the send button on mobile, and choose "), strong("Save draft…"), t(".")),
    li(t("Use "), strong("Send now"), t(" on the queued-message card when you are ready.")),
  ),
  // Tasks: a built-in plugin's name in bold; Push notifications: a setting's name.
  p(t("Type "), code("@"), t(" in the composer and choose "), strong("Tasks"), t(" to send a task as context.")),
  p(t("Open "), strong("Settings"), t(" → "), strong("Notifications"), t(" and turn on "), strong("Mobile notifications"), t(".")),
  // Plugin API docs: a link; a heading and an emphasis that read like bb's labels.
  p(t("See "), link("https://getbb.app/plugin-guide", "getbb.app/plugin-guide"), t(" or the "), link("https://getbb.app/docs", "Settings"), t(".")),
  h("Settings"),
  p(em("Pinned"), t(" threads stay on top.")),
];

/** The text nodes under `root`, in order. */
function texts(root: Node): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) found.push((node as Text).data);
  return found;
}

/** The text nodes of `markup` as bb renders it, untouched. */
function englishTexts(markup: string): string[] {
  const template = document.createElement("template");
  template.innerHTML = markup;
  return texts(template.content);
}

describe.each(REGISTRY)("a plugin's overview on its page in %s (#368)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const translated = (english: string) => translateValue(dictionary, english, templates);
  const byId = (id: string) => document.getElementById(id)!;

  function start(markup: string, address = "/plugins/workflows") {
    translator?.stop();
    window.history.replaceState(null, "", address);
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: nameHintsFor(locale),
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

  it("keeps the workflows plugin's overview English as written, its description and bb's heading translated", () => {
    start(overviewSection(WORKFLOWS.description, WORKFLOWS.blocks));
    expect(texts(byId("overview"))).toEqual(englishTexts(overviewDiv(WORKFLOWS.blocks)));
    expect(byId("overview").textContent).toContain("A Workflow run panel that lists every phase");
    expect(byId("overview").textContent).toContain("list, and stop.");
    expect(byId("summary").textContent).toBe(translated(WORKFLOWS.description));
    expect(byId("overview-heading").textContent).toBe(translated("Overview"));
    expect(translated(WORKFLOWS.description)).not.toBeNull();
    expect(translated("Overview")).not.toBeNull();
  });

  it("keeps every run that a dictionary reads as a label or a template, and translates the same runs outside", () => {
    start(overviewDiv(RUNS) + `<div id="outside">${RUNS.join("\n")}</div>`);
    expect(texts(byId("overview"))).toEqual(englishTexts(overviewDiv(RUNS)));
    // The same runs outside the overview are bb's labels to the
    // translator: what would have been swapped into the sentences.
    const outside = texts(byId("outside"));
    const english = englishTexts(RUNS.join("\n"));
    expect(outside).not.toEqual(english);
    expect(outside.filter((text, index) => text !== english[index]).length).toBeGreaterThanOrEqual(5);
    // The workflows overview's runs too, where the language has them.
    start(`<div id="outside">${WORKFLOWS.blocks.join("\n")}</div>`);
    expect(texts(byId("outside"))).toContain(translated("Workflow run"));
  });

  it("keeps any key of the dictionary as a run of its own: bold, a list item, a heading, a link", () => {
    // Every 25th key: a spread over the whole dictionary, a few hundred runs.
    const keys = Object.keys(DICTIONARIES[locale]).filter((_key, index) => index % 25 === 0);
    const blocks = keys.map((key, index) => {
      switch (index % 4) {
        case 0:
          return p(t("A "), strong(key), t(" panel."));
        case 1:
          return ul(li(t(key)));
        case 2:
          return h(key);
        default:
          return p(link("https://example.com/", key));
      }
    });
    start(overviewDiv(blocks));
    expect(texts(byId("overview"))).toEqual(englishTexts(overviewDiv(blocks)));
  });

  it("keeps the overview English when bb renders another plugin's page into the same nodes", async () => {
    start(overviewSection(WORKFLOWS.description, WORKFLOWS.blocks));
    const bold = byId("overview").querySelector("strong")!;
    // React writes the next page's text into the same text node, and adds new blocks.
    (bold.firstChild as Text).data = "Save draft…";
    byId("overview").insertAdjacentHTML("beforeend", "\n" + RUNS.join("\n"));
    await settle();
    expect(bold.textContent).toBe("Save draft…");
    expect(texts(byId("overview")).slice(-englishTexts(RUNS.join("\n")).length)).toEqual(englishTexts(RUNS.join("\n")));
  });

  it("keeps the overview of a plugin from another marketplace too, and a hint in it", () => {
    // The `title` is synthetic: bb 0.52.0's link (`$a`) takes only the
    // children and the address, a Markdown link's title included. A later
    // bb that keeps it holds the author's words there.
    const blocks = [p(t("A "), strong("Workflow run"), t(" panel.")), p(`<a href="https://example.com/" title="Settings">Settings</a>`)];
    start(overviewSection("A plugin by somebody else.", blocks), "/plugins/bb-community%2Fsomebody");
    expect(texts(byId("overview"))).toEqual(englishTexts(overviewDiv(blocks)));
    const hint = byId("overview").querySelector("a[title]")!;
    for (const name of TRANSLATABLE_ATTRIBUTES) {
      if (hint.hasAttribute(name)) expect(hint.getAttribute(name)).toBe("Settings");
    }
    expect(byId("overview-heading").textContent).toBe(translated("Overview"));
  });
});
