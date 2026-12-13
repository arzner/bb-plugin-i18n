// @vitest-environment jsdom
/**
 * Labels of the concurrency limit's and the worktree plugin's settings
 * that bb 0.52.0 builds from a template (#183): a machine's processors and
 * the field's "Auto (<n>)", a pool's "<n> ready" and "<n> setting up", a
 * machine's "Project (<n>)"; and the hints of a project's warm worktrees,
 * which hold the project's, the machine's and the folder's names. In every
 * language of the registry the numbers are translated with their plural
 * forms, the hints only around the names their rows show, kept whole, and
 * the same words anywhere else stay as they were.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const byId = (id: string) => document.getElementById(id)!;
const hint = (id: string) => byId(id).getAttribute("aria-label");

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** A settings row of a plugin (`ft`): its leading control, its title and meta, its description, its control, its nested rows. */
function settingsRow(
  title: string,
  id: string,
  options: { meta?: readonly string[]; leading?: string; description?: string; control?: string; nested?: string; depth?: number } = {},
) {
  const { meta = [], leading, description, control, nested, depth = 0 } = options;
  return (
    `<div role="listitem" class="text-sm ${depth > 0 ? "py-1" : "py-2.5 first:pt-0 last:pb-0"}">` +
    `<div class="grid items-center gap-x-3">` +
    (leading === undefined ? "" : `<div class="flex justify-center">${leading}</div>`) +
    `<div class="min-w-0 break-words"><span id="${id}" class="text-foreground ${depth > 0 ? "font-normal" : "font-medium"}">${escape(title)}</span>` +
    meta
      .map(
        (value, index) =>
          `<span class="text-xs text-subtle-foreground"><span aria-hidden="true" class="ml-1.5 pr-0.5">·</span> ` +
          `<span id="${id}-meta${index}" class="whitespace-nowrap">${value}</span></span>`,
      )
      .join("") +
    `</div>` +
    (description === undefined
      ? ""
      : `<div class="min-w-0 ${leading === undefined ? "col-start-1" : "col-start-2"}"><div class="mt-0.5 text-xs">${escape(description)}</div></div>`) +
    (control === undefined ? "" : `<div data-settings-control="" class="flex items-center gap-2">${control}</div>`) +
    `</div>` +
    (nested === undefined ? "" : `<div role="list" class="mt-1 border-l border-border ml-1.5 pl-3.5">${nested}</div>`) +
    `</div>`
  );
}

/** A count menu's button (Radix Select's trigger): the hint, the value. */
const countMenu = (label: string, value: string, id: string) =>
  `<button type="button" role="combobox" id="${id}" aria-label="${escape(label)}" aria-expanded="false" data-state="closed">` +
  `<span id="${id}-value" style="pointer-events: none;">${value}</span><svg aria-hidden="true"></svg></button>`;

/** A folder's checkbox (Radix Checkbox). */
const checkbox = (label: string, id: string) =>
  `<button type="button" role="checkbox" id="${id}" aria-checked="true" data-state="checked" aria-label="${escape(label)}">` +
  `<span data-state="checked"><svg aria-hidden="true"></svg></span></button>`;

/** The folders of a checkout (`Ua`): bb's heading, then a row per folder with its checkbox. */
const folderRows = (prefix: string, folders: readonly string[], id: string) =>
  `<div role="listitem" id="${id}-heading" class="pt-1.5 pb-0.5 text-xs font-medium">Folder worktrees</div>` +
  folders
    .map((path, index) => {
      const base = path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;
      return settingsRow(base, `${id}-folder${index}`, {
        depth: 1,
        description: path,
        leading: checkbox(`${prefix}: worktree of ${base}`, `${id}-check${index}`),
      });
    })
    .join("");

/** Settings → Plugins → Worktree (`environment-git-worktree` app, `$a`): the list of projects. */
const worktreePage = (rows: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="environment-git-worktree" class="contents"><div class="w-full space-y-2">` +
  `<div class="rounded-lg border px-4 py-3.5"><div role="list" aria-label="Warm worktrees" class="@container/settings-list">${rows}</div></div></div></div>`;

/** A project with one checkout (`ja`): the pool's meta on its row, its folders right under it. */
const oneCheckout = (project: string, size: string, meta: readonly string[], folders: readonly string[], id = "p") =>
  settingsRow(project, id, {
    meta,
    control: countMenu(`${project} warm worktrees`, size, `${id}-count`),
    nested: folders.length === 0 ? undefined : folderRows(`${project} warm worktrees`, folders, id),
  });

/** A project with checkouts on several machines: a row per machine, its folders under it. */
const severalCheckouts = (
  project: string,
  size: string,
  machines: readonly { name: string; meta: readonly string[]; value: string; folders: readonly string[] }[],
  id = "p",
) =>
  settingsRow(project, id, {
    control: countMenu(`${project} warm worktrees`, size, `${id}-count`),
    nested: machines
      .map((machine, index) =>
        settingsRow(machine.name, `${id}-m${index}`, {
          depth: 1,
          meta: machine.meta,
          control: countMenu(`${project} warm worktrees on ${machine.name}`, machine.value, `${id}-m${index}-count`),
          nested:
            machine.folders.length === 0
              ? undefined
              : folderRows(`${project} warm worktrees on ${machine.name}`, machine.folders, `${id}-m${index}`),
        }),
      )
      .join(""),
  });

/** Settings → Plugins → Concurrency limit: a machine's row under "Host limits" (its name, bb's meta, its field). */
const concurrencyRow = (name: string, meta: readonly string[], automatic: number) =>
  `<div data-bb-plugin-root="" data-bb-plugin="concurrency-limit" class="contents"><div class="space-y-3">` +
  `<div class="space-y-1"><h3 class="text-xs font-medium">Host limits</h3></div>` +
  `<div class="rounded-lg border px-4 py-3.5"><div role="list" aria-label="Host limits" class="@container/settings-list divide-y">` +
  settingsRow(name, "host", {
    meta,
    control: `<input id="host-input" aria-label="${escape(name)} thread limit" inputmode="numeric" placeholder="Auto (${automatic})" type="number">`,
  }) +
  `</div></div></div></div>`;

/** Names a person may give: a key in every language, one with a hint's words, one with odd spaces and characters. */
const NAMES = ["Settings", "QA warm worktrees on Atlas", "docs: worktree of api", "East  coast", "$& and $1", "2"];

describe.each(REGISTRY)("the warm worktrees' and the concurrency limit's labels in %s (#183)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The hint as the warm worktrees' entry gives it around `names`. */
  const placed = (english: string, names: readonly string[]) => {
    const output = hints.translate("warm-worktrees", english, names);
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    for (const name of names) expect(output, english).toContain(name);
    return output!;
  };

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it.each(["1 processors", "2 processors", "4 processors", "11 processors", "Auto (1)", "Auto (12)", "1 ready", "0 ready", "3 setting up", "Project (2)", "Project (Off)"])(
    "has an entry for bb's %j, the number kept",
    (label) => {
      // de, es and pt-BR keep "Auto" as it is: the template's output is the English.
      expect(templates.match(label) !== null || Object.hasOwn(dictionary, label), label).toBe(true);
      const output = translateValue(dictionary, label, templates) ?? label;
      expect(output).toContain(label.match(/\d+/)?.[0] ?? "");
    },
  );

  it("translates a machine's processors and its field's placeholder in the concurrency limit, the name kept", () => {
    start(concurrencyRow("Server", ["1 processors", "Offline"], 1));
    expect(byId("host-meta0").textContent).toBe(bbLabel("1 processors"));
    expect(byId("host-meta1").textContent).toBe(bbLabel("Offline"));
    expect(byId("host-input").getAttribute("placeholder")).toBe(bbLabel("Auto (1)"));
    expect(byId("host").textContent).toBe("Server");
  });

  it("translates a pool with one checkout: its meta, its count, its hints around the project's and the folders' names", () => {
    start(worktreePage(oneCheckout("Atlas", "Off", ["1 ready", "2 setting up"], ["/srv/atlas", "/srv/atlas/docs"])));
    expect(byId("p-meta0").textContent).toBe(bbLabel("1 ready"));
    expect(byId("p-meta1").textContent).toBe(bbLabel("2 setting up"));
    expect(byId("p-count-value").textContent).toBe(bbLabel("Off"));
    expect(hint("p-count")).toBe(placed("Atlas warm worktrees", ["Atlas"]));
    expect(byId("p-heading").textContent).toBe(bbLabel("Folder worktrees"));
    expect(hint("p-check0")).toBe(placed("Atlas warm worktrees: worktree of atlas", ["Atlas", "atlas"]));
    expect(hint("p-check1")).toBe(placed("Atlas warm worktrees: worktree of docs", ["Atlas", "docs"]));
  });

  it("translates a pool with several checkouts: a machine's count and its folders, around the machine's name too", () => {
    start(
      worktreePage(
        severalCheckouts("Atlas", "2", [
          { name: "Server", meta: ["1 ready"], value: "Project (2)", folders: ["/srv/atlas/web"] },
          { name: "East  coast", meta: ["0 ready", "1 setting up"], value: "Project (Off)", folders: [] },
        ]),
      ),
    );
    expect(hint("p-count")).toBe(placed("Atlas warm worktrees", ["Atlas"]));
    expect(hint("p-m0-count")).toBe(placed("Atlas warm worktrees on Server", ["Atlas", "Server"]));
    expect(hint("p-m1-count")).toBe(placed("Atlas warm worktrees on East  coast", ["Atlas", "East  coast"]));
    expect(hint("p-m0-check0")).toBe(placed("Atlas warm worktrees on Server: worktree of web", ["Atlas", "Server", "web"]));
    // The machines' names stay as written (#176), bb's labels beside them are translated.
    expect(byId("p-m0").textContent).toBe("Server");
    expect(byId("p-m1").textContent).toBe("East  coast");
    expect(byId("p-m0-meta0").textContent).toBe(bbLabel("1 ready"));
    expect(byId("p-m1-meta1").textContent).toBe(bbLabel("1 setting up"));
    expect(byId("p-m0-count-value").textContent).toBe(bbLabel("Project (2)"));
    expect(byId("p-m1-count-value").textContent).toBe(bbLabel("Project (Off)"));
  });

  it.each(NAMES)("translates the hints around a project and a machine named %j, kept whole", (name) => {
    start(
      worktreePage(
        oneCheckout(name, "1", ["1 ready"], [`/srv/${name}`], "one") +
          severalCheckouts(name, "1", [{ name, meta: [], value: "Project (1)", folders: ["/srv/x/api"] }], "two"),
      ),
    );
    expect(hint("one-count")).toBe(placed(`${name} warm worktrees`, [name]));
    expect(hint("one-check0")).toBe(placed(`${name} warm worktrees: worktree of ${name}`, [name, name]));
    expect(hint("two-count")).toBe(placed(`${name} warm worktrees`, [name]));
    expect(hint("two-m0-count")).toBe(placed(`${name} warm worktrees on ${name}`, [name, name]));
    expect(hint("two-m0-check0")).toBe(placed(`${name} warm worktrees on ${name}: worktree of api`, [name, name, "api"]));
  });

  it("leaves a hint English when its row shows another name, or it sits outside the worktree plugin's list", () => {
    start(
      worktreePage(
        oneCheckout("Atlas", "1", [], ["/srv/atlas"]).replace('aria-label="Atlas warm worktrees"', 'aria-label="Old name warm worktrees"'),
      ) +
        // The same rows in another plugin's list.
        `<div data-bb-plugin="other"><div role="list" aria-label="Pools">${oneCheckout("Atlas", "1", [], ["/srv/atlas"], "elsewhere")}</div></div>` +
        `<button id="loose" aria-label="Atlas warm worktrees"></button>`,
    );
    expect(hint("p-count")).toBe("Old name warm worktrees");
    expect(hint("p-check0")).toBe(placed("Atlas warm worktrees: worktree of atlas", ["Atlas", "atlas"]));
    for (const id of ["elsewhere-count", "loose"]) expect(hint(id), id).toBe("Atlas warm worktrees");
    expect(hint("elsewhere-check0")).toBe("Atlas warm worktrees: worktree of atlas");
  });

  it("keeps a project's and a folder's name in their rows, also one that reads like bb's meta or a key", () => {
    for (const name of ["1 ready", "Settings", "Project (2)"]) {
      start(worktreePage(oneCheckout(name, "1", ["1 ready"], [`/srv/${name}`])));
      expect(byId("p").textContent, name).toBe(name);
      expect(byId("p-folder0").textContent, name).toBe(name);
      expect(byId("p-meta0").textContent, name).toBe(bbLabel("1 ready"));
      expect(hint("p-count"), name).toBe(placed(`${name} warm worktrees`, [name]));
      translator!.stop();
      translator = null;
    }
  });

  it("takes names longer than a label: a folder of 201 and of 3000 characters", () => {
    const long = "d".repeat(201);
    const longer = "e".repeat(3000);
    start(worktreePage(severalCheckouts("Atlas", "1", [{ name: "Server", meta: [], value: "Project (1)", folders: [`/srv/${long}`, `/srv/${longer}`] }])));
    expect(hint("p-m0-check0")).toBe(placed(`Atlas warm worktrees on Server: worktree of ${long}`, ["Atlas", "Server", long]));
    expect(hint("p-m0-check1")).toBe(placed(`Atlas warm worktrees on Server: worktree of ${longer}`, ["Atlas", "Server", longer]));
  });

  it("reads a hint again when its row's name comes or changes after it", async () => {
    start(worktreePage(severalCheckouts("Atlas", "1", [{ name: "Server", meta: [], value: "Project (1)", folders: ["/srv/docs"] }])));
    const folder = byId("p-m0-folder0");
    const project = byId("p");
    // bb renders the folder's name after its checkbox.
    folder.textContent = "";
    project.textContent = "";
    await settle();
    expect(hint("p-m0-check0")).toBe("Atlas warm worktrees on Server: worktree of docs");
    folder.textContent = "docs";
    project.textContent = "Atlas";
    await settle();
    expect(hint("p-m0-check0")).toBe(placed("Atlas warm worktrees on Server: worktree of docs", ["Atlas", "Server", "docs"]));
    expect(hint("p-m0-count")).toBe(placed("Atlas warm worktrees on Server", ["Atlas", "Server"]));
    // Another name, the hint unchanged (not yet re-rendered): English.
    folder.textContent = "other";
    await settle();
    expect(hint("p-m0-check0")).toBe("Atlas warm worktrees on Server: worktree of docs");
    project.textContent = "Other";
    await settle();
    expect(hint("p-count")).toBe("Atlas warm worktrees");
    expect(hint("p-m0-count")).toBe("Atlas warm worktrees on Server");
  });

  it("reads a project named \"2\" by its row, not as bb's count of warm worktrees", () => {
    start(worktreePage(oneCheckout("2", "1", [], [])) + `<span id="count">2 warm worktrees</span>`);
    expect(hint("p-count")).toBe(placed("2 warm worktrees", ["2"]));
    expect(byId("count").textContent).toBe(bbLabel("2 warm worktrees"));
  });

  it("collects none of the hints as missing", async () => {
    const instance = start(
      worktreePage(severalCheckouts("Zork", "1", [{ name: "Quux", meta: ["1 ready"], value: "Project (1)", folders: ["/srv/frob"] }])),
      { collectMissing: true },
    );
    await settle();
    expect(instance.missingStrings().filter(({ text }) => /Zork|Quux|frob|warm worktrees/.test(text))).toEqual([]);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(worktreePage(severalCheckouts("Atlas", "2", [{ name: "Server", meta: ["1 ready"], value: "Project (2)", folders: ["/srv/web"] }])));
    translator!.stop();
    translator = null;
    expect(hint("p-count")).toBe("Atlas warm worktrees");
    expect(hint("p-m0-count")).toBe("Atlas warm worktrees on Server");
    expect(hint("p-m0-check0")).toBe("Atlas warm worktrees on Server: worktree of web");
    expect(byId("p-m0-count-value").textContent).toBe("Project (2)");
  });
});

describe("plural forms of the counts (#183)", () => {
  const translate = (locale: "ru" | "uk" | "de" | "es" | "pt-BR", label: string) =>
    translateValue(dictionaryFor(locale), label, patternsFor(locale));

  it.each([
    ["ru", "1 processors", "1 процессор"],
    ["ru", "2 processors", "2 процессора"],
    ["ru", "5 processors", "5 процессоров"],
    ["ru", "21 processors", "21 процессор"],
    ["ru", "1 ready", "готово: 1"],
    ["ru", "1 setting up", "настраивается: 1"],
    ["uk", "1 processors", "1 процесор"],
    ["uk", "3 processors", "3 процесори"],
    ["uk", "11 processors", "11 процесорів"],
    ["uk", "1 setting up", "налаштовується: 1"],
    ["de", "1 processors", "1 Prozessor"],
    ["de", "1 setting up", "1 wird eingerichtet"],
    ["de", "2 setting up", "2 werden eingerichtet"],
    ["es", "1 ready", "1 listo"],
    ["es", "2 ready", "2 listos"],
    ["pt-BR", "1 ready", "1 pronto"],
    ["pt-BR", "0 ready", "0 pronto"],
  ] as const)("%s: %j → %j", (locale, label, expected) => {
    expect(translate(locale, label)).toBe(expected);
  });
});
