// @vitest-environment jsdom
/**
 * #375, part 2, and #428, on bb 0.52.0's markup in every language: more
 * labels bb builds around one free value, read only in their places of the
 * table (name-hints.ts `LABEL_PLACES`), a marketplace's line read as a row
 * (`rows.json`) and the provider's name in a notice's button kept by code:
 *
 * - the composer's notice of a machine provider that needs configuration:
 *   its button "Configure " + the provider, the name kept as written (#428);
 * - Settings → Plugin marketplaces: a marketplace's line, its count, " plugins
 *   ·" and its last refresh;
 * - a plugin's page: a schedule's next run;
 * - the desktop app's cookie import dialog; the server's move (its steps, the
 *   overlay's title and sentence);
 * - Tasks: the prefix field's hint of the dialog that creates a project;
 * - Settings: the choice of the plugins that draw code blocks;
 * - a plugin's composer or thread list that crashed (the toast and the
 *   placeholder), a provider CLI's job that failed (the toast and the log).
 *
 * The same words anywhere else stay as written; a name that reads like bb's
 * words stays the name; bb's own values of a place (its composer's and its
 * thread list's titles) keep their exact entries; a place is the place's
 * only where bb's words beside it tell it, also when they come, change or
 * go later; a phone's drawer is the same place as the desktop's menu or
 * dialog.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { type NamePlace } from "./name-hints.js";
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

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** Names that read like bb's words: a label, an exact entry with the place's words, another template's start or end. */
const NAMES: readonly string[] = ["Settings", "Machine", "from source", "Open workspace in QA", "README (empty)", "Install", "QA?"];

/**
 * The composer's notice of a machine provider whose plugin needs
 * configuration (root-compose `fo` in a `Kt` section, the action of `Jc`):
 * the title, the description, the button "Configure " + the provider as
 * two texts, as React writes them.
 */
const setupNotice = (provider: string) =>
  `<section id="notice" aria-label="${escape(`${provider} needs configuration`)}" class="@container overflow-hidden">` +
  `<div role="alert" class="flex flex-col gap-2 px-3 py-2.5 @md:flex-row @md:items-center @md:gap-3">` +
  `<div class="flex min-w-0 flex-1 items-start gap-2"><svg data-icon="AlertTriangle" aria-hidden="true"></svg><div class="min-w-0">` +
  `<p id="notice-title" class="text-xs font-medium text-foreground">${escape(`${provider} needs configuration`)}</p>` +
  `<p id="notice-desc" class="mt-0.5 text-xs leading-snug text-subtle-foreground">${escape(`${provider} needs setting up.`)}</p></div></div>` +
  `<div class="min-w-0 shrink-0 [&>button]:w-full"><button type="button" id="notice-button" class="h-8 shrink-0 px-3"></button></div>` +
  `</div></section>`;

/** Settings → Plugin marketplaces, a marketplace's row (SettingsView `ql`): its line is four texts, as React writes them. */
const marketplaceRow = (count: string, state: string) =>
  `<ul class="space-y-2 pt-3"><li class="flex items-center justify-between gap-3 rounded-lg border p-3">` +
  `<div class="min-w-0"><p class="truncate text-sm font-medium">BB Community</p>` +
  `<p id="line" class="text-2xs text-subtle-foreground" data-count="${escape(count)}" data-state="${escape(state)}"></p></div>` +
  `<div class="flex shrink-0 items-center gap-1.5"><button type="button" aria-label="Refresh BB Community">Refresh</button></div></li></ul>`;

/** A plugin page's schedules (ToolsView `Hc`, `Uc`, `Sc`): the glyph of the last run (`Ec`), the name, the detail. */
const schedule = (icon: string, label: string, detail: string, id = "detail") =>
  `<tr><th scope="row" class="flex items-center text-left font-normal border-b border-border px-4">` +
  `<span class="flex min-w-0 items-center gap-2"><span class="flex shrink-0">` +
  `<span role="img" aria-label="${escape(label)}" tabindex="0" class="inline-flex size-4 shrink-0 items-center justify-center rounded-sm">` +
  `<span data-icon-root="" data-motion="shine"><svg data-icon="${icon}" aria-hidden="true" class="size-4"></svg></span></span></span>` +
  `<span class="min-w-0 break-words text-foreground">nightly-sync</span></span></th>` +
  `<td class="px-4 text-xs leading-normal text-muted-foreground"><div id="${id}" class="space-y-2 break-words leading-relaxed">${escape(detail)}</div></td></tr>`;
const schedules = (rows: string) =>
  `<div data-bb-plugin-root=""><table class="w-full"><tbody>${rows}</tbody></table></div>`;

/**
 * A dialog of bb's: its title and the description right after it (`Kn`,
 * `Zn`); the cookie import's title has the browser's icon before its text
 * (SettingsView `D`, `Dc`: the browser's image, else bb's Globe).
 */
const dialog = (title: string, description: string | null, extra = "", icon = "") =>
  `<div role="dialog" id="dialog" aria-labelledby="dlg-title" data-state="open" class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg">` +
  `<div id="dlg-header" class="flex flex-col space-y-1.5 text-left">` +
  `<h2 id="dlg-title" class="text-base font-semibold leading-none tracking-tight${icon === "" ? "" : " flex items-center gap-2.5"}">${icon}${escape(title)}</h2>` +
  (description === null ? "" : `<p id="dlg-desc" class="text-sm text-muted-foreground">${escape(description)}</p>`) +
  `</div>${extra}</div>`;

/** The server move's overlay (ServerMoveOverlayController `k`, `A`, `I`): title, sentence, steps. */
const moveOverlay = (title: string, sentence: string, step = "Sending data to Studio") =>
  `<div role="dialog" aria-modal="true" aria-labelledby="sm-title" aria-describedby="sm-desc" tabindex="-1" data-server-move-overlay="" class="fixed inset-0 z-60 flex items-center justify-center">` +
  `<div class="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-4 rounded-lg border border-border bg-background p-6 shadow-lg">` +
  `<div class="space-y-1.5"><h2 id="sm-title" class="text-base leading-tight font-semibold tracking-tight text-foreground">${escape(title)}</h2>` +
  `<p id="sm-desc" class="text-sm break-words text-muted-foreground">${escape(sentence)}</p></div>` +
  `<ol class="space-y-2" aria-label="Move steps">` +
  `<li data-step="export" data-status="done" class="flex items-start gap-2.5"><span data-icon-root=""><svg data-icon="CircleCheck"></svg></span>` +
  `<div class="min-w-0 flex-1"><p class="text-sm text-foreground"><span id="step-export">Exporting server data</span><span class="sr-only">, Done</span></p></div></li>` +
  `<li data-step="transfer" data-status="running" class="flex items-start gap-2.5"><span data-icon-root=""><svg data-icon="Spinner"></svg></span>` +
  `<div class="min-w-0 flex-1"><p class="text-sm text-foreground"><span id="step">${escape(step)}</span><span class="sr-only">, In progress</span></p></div></li>` +
  `</ol></div></div>`;

/**
 * Tasks, the dialog that creates a project (`Kd`, `Ft`; the plugin's portal
 * carries its id, `ut`): the prefix field with its hint, and another field.
 */
const newProject = (hint: string, invalid = true, title = "New project", label = "Prefix", other = "") =>
  dialog(
    title,
    "Projects group tasks under a shared key prefix.",
    `<div class="space-y-4"><div class="space-y-1.5"><label class="block text-xs font-medium text-muted-foreground">Name</label>` +
      `<input value="QA Board" placeholder="e.g. Tasks Plugin" class="h-8"></div>` +
      `<div class="space-y-1.5"><label class="block text-xs font-medium text-muted-foreground">${escape(label)}</label>` +
      `<input value="QA" placeholder="TSK" aria-invalid="${invalid}" class="h-8 w-32">` +
      `<p id="hint" class="text-xs text-muted-foreground">${escape(hint)}</p></div>${other}</div>`,
  ).replace('<div role="dialog" id="dialog"', '<div role="dialog" data-bb-portaled-overlay="" data-bb-plugin-root="" data-bb-plugin="tasks" id="dialog"');

/** Settings, the card of the plugins that draw code blocks (PluginChoiceSettings `Y`; settings-section `l`, `m`). */
const rendererCard = (label: string, description = "Choose how code blocks and directives are rendered in Markdown.") =>
  `<section data-settings-anchor="Markdown" class="@container/settings scroll-mt-4 space-y-3">` +
  `<div class="flex flex-col gap-3"><div class="min-w-0"><h2 class="min-w-0 text-sm font-semibold text-foreground">Markdown</h2>` +
  `<p id="card-desc" class="text-xs leading-snug text-subtle-foreground/75 mt-0.5">${escape(description)}</p></div></div>` +
  `<div class="rounded-lg border"><div class="space-y-5"><div class="flex flex-col gap-2.5">` +
  `<div class="min-w-0 flex-1"><div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">` +
  `<p id="choice" class="min-w-0 text-sm font-normal text-foreground">${escape(label)}</p></div></div>` +
  `<div class="w-full min-w-0"><button type="button" aria-label="${escape(`Plugin for ${label}`)}"><span class="min-w-0 truncate">Automatic</span></button></div>` +
  `</div></div></div></section>`;

/**
 * A choice's menu (PluginChoiceSettings `z`): bb's first item, then the
 * plugins that claim it; on a phone the drawer's list (index `vL`, `bL`):
 * no `role="menu"`, the items buttons.
 */
const choiceMenu = (items: readonly (readonly [string, string])[], drawer = false) =>
  (drawer
    ? `<div data-persistent-drawer-content="" role="dialog"><div><div class="flex flex-col gap-0.5 overflow-y-auto p-2 w-72">`
    : `<div role="menu" data-state="open" class="w-72">`) +
  items
    .map(
      ([title, description], index) =>
        (drawer
          ? `<button type="button" role="menuitem" class="relative flex w-full cursor-default items-start gap-2">`
          : `<div role="menuitem" class="flex items-start gap-2">`) +
        `<span class="flex min-w-0 flex-col">` +
        `<span class="truncate font-medium text-foreground">${escape(title)}</span>` +
        `<span id="item-${index}" class="whitespace-normal break-words text-xs text-muted-foreground">${escape(description)}</span></span>` +
        `<svg data-icon="Check" class="ml-auto mt-0.5 opacity-0"></svg>${drawer ? "</button>" : "</div>"}`,
    )
    .join("") +
  (drawer ? `</div></div></div>` : `</div>`);

/** A toast of bb's toaster (index `tae`): its title, its description, its action. */
const toast = (title: string, description: string | null, action: string | null) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster=""><li data-sonner-toast="" data-type="error" data-index="0">` +
  `<div class="flex items-start gap-3"><div class="mt-0.5 flex size-4"><svg data-icon="CircleX"></svg></div><div class="min-w-0 flex-1">` +
  `<div class="flex min-w-0 items-center gap-2"><div class="min-w-0 w-full"><div id="toast-title" data-testid="app-toast-title" class="line-clamp-4 whitespace-pre-wrap text-sm font-medium leading-5">${escape(title)}</div></div></div>` +
  (description === null && action === null
    ? ""
    : `<div class="mt-0.5 flex min-w-0 flex-col items-start gap-2 text-xs leading-5 text-muted-foreground">` +
      (description === null
        ? ""
        : `<div class="min-w-0 w-full"><div id="toast-desc" data-testid="app-toast-description" class="line-clamp-4 whitespace-pre-wrap">${escape(description)}</div></div>`) +
      (action === null ? "" : `<div class="flex flex-wrap gap-2"><button type="button" class="h-auto shrink-0 px-0 py-0 text-xs underline">${escape(action)}</button></div>`) +
      `</div>`) +
  `</div><button type="button" aria-label="Dismiss notification" class="size-6"><svg data-icon="X"></svg></button></div></li></ol></section>`;

/** The placeholder of a crashed composer or thread list (index `ZJ`, the composer's). */
const crashed = (kind: "composer" | "thread-list", message: string, state = "crashed") =>
  `<div role="alert" data-${kind}-placeholder="${state}" class="flex items-center justify-between gap-2 px-3 py-2 text-sm">` +
  `<span id="placeholder">${escape(message)}</span><button type="button">Reload</button></div>`;

/**
 * The dialog of a provider CLI's log (ProviderCliInstallLogDialog `m`); on a
 * phone in a drawer, its content in bb's `div.grid` (thread-and-compose `ya`).
 */
const logDialog = (title: string, log = "npm ERR! code E404", drawer = false) =>
  (drawer
    ? `<div data-persistent-drawer-content="" role="dialog"><div class="grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto px-4 pt-2 pb-4">`
    : `<div role="dialog" data-state="open" class="fixed grid w-full max-w-lg">`) +
  `<div class="flex flex-col space-y-1.5 text-left">` +
  `<h2 id="log-title" class="text-base font-semibold">${escape(title)}</h2><p class="text-sm text-muted-foreground">Command exited with code 1</p></div>` +
  `<div class="relative overflow-hidden rounded-md border bg-background"><button type="button" aria-label="Copy setup log"><svg data-icon="Copy"></svg></button>` +
  `<pre class="max-h-80 min-h-32 overflow-auto p-3 pr-12 text-xs whitespace-pre-wrap break-words text-foreground">${escape(log)}</pre></div>` +
  (drawer ? `</div></div>` : `<button type="button" class="absolute right-4 top-4"><span class="sr-only">Close</span></button></div>`);

describe.each(REGISTRY)("labels of part 2 in their places in %s (#375, #428)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translate = (english: string) => translateValue(dictionary, english, templates);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    translator = null;
    document.body.innerHTML = markup;
    // React writes the button of the provider's notice as two texts.
    const button = document.getElementById("notice-button");
    if (button !== null) {
      const provider = byId("notice-title").textContent!.replace(/ needs configuration$/, "");
      button.append(document.createTextNode("Configure "), document.createTextNode(provider));
    }
    // And a marketplace's line as four.
    const line = document.getElementById("line");
    if (line !== null) {
      line.append(
        document.createTextNode(line.dataset.count!),
        document.createTextNode(" plugins ·"),
        document.createTextNode(" "),
        document.createTextNode(line.dataset.state!),
      );
    }
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      nameHints: hints,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** The place's entry around `names`, each name whole. */
  function expectPlaced(output: string | null, place: NamePlace, english: string, names: string | readonly string[]) {
    const expected = hints.translate(place, english, names);
    expect(expected, english).not.toBeNull();
    expect(output, english).toBe(expected);
    for (const name of typeof names === "string" ? [names] : names) expect(output, english).toContain(name);
  }

  describe("the provider's notice, its button (#428)", () => {
    it.each(NAMES)("keeps the provider %j as written in the button, after bb's verb", (name) => {
      start(setupNotice(name));
      const button = byId("notice-button");
      const [verb, provider] = [...button.childNodes] as Text[];
      expect(provider!.data).toBe(name);
      expect(verb!.data).not.toBe("Configure ");
      expect(verb!.data.trim()).toBe((translate("Configure") ?? "Configure").trim());
      expectPlaced(byId("notice-title").textContent, "provider-setup", `${name} needs configuration`, name);
      if (locale === "ru") expect(button.textContent).toBe(`Настроить ${name}`);
      if (locale === "de") expect(button.textContent).toBe(`Konfigurieren ${name}`);
    });

    it("reads the same two texts as usual outside such a notice", async () => {
      start(`<div><button type="button" id="free-button"></button></div>`);
      byId("free-button").append(document.createTextNode("Configure "), document.createTextNode("Settings"));
      await settle();
      expect(byId("free-button").lastChild!.textContent).toBe(translate("Settings") ?? "Settings");
    });

    it("reads the name again as the notice's title names it or another provider, its English back once it does", async () => {
      start(setupNotice("Settings"));
      const provider = byId("notice-button").lastChild as Text;
      expect(provider.data).toBe("Settings");
      byId("notice-title").textContent = "Modal needs configuration";
      await settle();
      expect(provider.data).toBe(translate("Settings") ?? "Settings");
      byId("notice-title").textContent = "Settings needs configuration";
      await settle();
      expect(provider.data).toBe("Settings");
      // bb names another provider: its title and its button's name change together.
      byId("notice-title").textContent = "Machine needs configuration";
      provider.data = "Machine";
      await settle();
      expect(provider.data).toBe("Machine");
      expect(byId("notice-button").firstChild!.textContent).not.toBe("Configure ");
    });
  });

  describe("a plugin marketplace's line", () => {
    it("reads the count, bb's words and the last refresh, the date as the browser wrote it", () => {
      start(marketplaceRow("37", "Refreshed 12/23/2026, 9:54:05 AM"));
      const text = byId("line").textContent!;
      // Spanish and Portuguese write the plural as English does.
      if (locale !== "es" && locale !== "pt-BR") expect(text).not.toContain("plugins ·");
      expect(text).not.toContain("Refreshed");
      expect(text).toContain("12/23/2026, 9:54:05 AM");
      expect(byId("line").firstChild!.textContent).toContain("37");
      if (locale === "ja") expect(text).toBe("37個のプラグイン · 更新日時：12/23/2026, 9:54:05 AM");
      if (locale === "ko") expect(text).toBe("플러그인 37개 · 마지막 새로 고침: 12/23/2026, 9:54:05 AM");
      if (locale === "ru") expect(text).toBe("37 плагинов · Обновлено 12/23/2026, 9:54:05 AM");
      if (locale === "de") expect(text).toBe("37 Plugins · Aktualisiert am 12/23/2026, 9:54:05 AM");
    });

    it("counts one plugin in the language's form, and each state by its own entry", () => {
      for (const [count, state] of [
        ["1", "Never refreshed"],
        ["3", "Last refresh failed: fetch failed"],
        ["0", "Disabled. Not refreshed, and its plugins are hidden"],
      ] as const) {
        start(marketplaceRow(count, state));
        const nodes = [...byId("line").childNodes].map((node) => node.textContent);
        expect(nodes[0], state).toContain(count);
        if (locale !== "es" && locale !== "pt-BR") expect(nodes[1], state).not.toBe(" plugins ·");
        if (count === "1") expect(nodes[1], state).not.toBe(" plugins ·");
        expect(nodes[3], state).toBe(translate(state) ?? state);
        if (locale === "ru" && count === "1") expect(nodes[1]).toBe(" плагин ·");
        if (locale === "de" && count === "1") expect(nodes[1]).toBe(" Plugin ·");
      }
    });
  });

  describe("a plugin's schedule", () => {
    it("reads the next run where the last one did not fail, the date as written", () => {
      start(schedules(schedule("Clock", "Scheduled", "Next Dec 23, 2026") + schedule("CircleCheck", "Succeeded", "Next Dec 24, 2026", "detail-2")));
      expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 23, 2026", "Dec 23, 2026");
      expectPlaced(byId("detail-2").textContent, "plugin-schedule", "Next Dec 24, 2026", "Dec 24, 2026");
    });

    it("reads the detail again as bb writes the glyph and the detail of a run that fails, or runs again", async () => {
      start(schedules(schedule("Clock", "Scheduled", "Next Dec 23, 2026")));
      expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 23, 2026", "Dec 23, 2026");
      // The run failed: bb writes the error and its glyph in one commit.
      document.querySelector("svg[data-icon]")!.setAttribute("data-icon", "CircleX");
      byId("detail").textContent = "Next Dec 23, 2026 could not be reached";
      await settle();
      expect(byId("detail").textContent).toBe("Next Dec 23, 2026 could not be reached");
      // It runs again: no error, bb's clock.
      document.querySelector("svg[data-icon]")!.setAttribute("data-icon", "Clock");
      byId("detail").textContent = "Next Dec 24, 2026";
      await settle();
      expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 24, 2026", "Dec 24, 2026");
    });

    it("reads the detail again when only the glyph turns, an error that reads like the date", async () => {
      start(schedules(schedule("Clock", "Scheduled", "Next Dec 23, 2026")));
      expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 23, 2026", "Dec 23, 2026");
      document.querySelector("svg[data-icon]")!.setAttribute("data-icon", "CircleX");
      await settle();
      expect(byId("detail").textContent).toBe("Next Dec 23, 2026");
      document.querySelector("svg[data-icon]")!.setAttribute("data-icon", "CircleCheck");
      await settle();
      expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 23, 2026", "Dec 23, 2026");
      // bb draws the glyph anew, its root or the whole labelled glyph, or takes it away.
      for (const replace of ["[data-icon-root]", '[role="img"]']) {
        document.querySelector("svg[data-icon]")!.setAttribute("data-icon", "Clock");
        await settle();
        expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 23, 2026", "Dec 23, 2026");
        const old = document.querySelector(replace)!;
        const glyph = document.createElement("span");
        if (replace === "[data-icon-root]") glyph.dataset.iconRoot = "";
        else glyph.setAttribute("role", "img");
        glyph.innerHTML = replace === "[data-icon-root]" ? '<svg data-icon="CircleX"></svg>' : '<span data-icon-root=""><svg data-icon="CircleX"></svg></span>';
        old.replaceWith(glyph);
        await settle();
        expect(byId("detail").textContent, replace).toBe("Next Dec 23, 2026");
      }
      document.querySelector("svg[data-icon]")!.setAttribute("data-icon", "Clock");
      await settle();
      expectPlaced(byId("detail").textContent, "plugin-schedule", "Next Dec 23, 2026", "Dec 23, 2026");
      document.querySelector('[role="img"]')!.remove();
      await settle();
      expect(byId("detail").textContent).toBe("Next Dec 23, 2026");
    });

    it("leaves a failed run's error, a detail without a date, and the same words elsewhere", () => {
      start(
        schedules(schedule("CircleX", "Failed", "Next attempt in 30 seconds") + schedule("Clock", "Scheduled", "Next steps", "detail-2")) +
          `<p id="free">Next Dec 23, 2026</p>`,
      );
      expect(byId("detail").textContent).toBe("Next attempt in 30 seconds");
      expect(byId("detail-2").textContent).toBe("Next steps");
      expect(byId("free").textContent).toBe("Next Dec 23, 2026");
    });
  });

  describe("the cookie import dialog", () => {
    it.each(NAMES)("titles each step for a browser named %j by bb's sentence under it", (name) => {
      for (const [title, description] of [
        [`Checking ${name}\u2026`, "This only takes a moment."],
        [`Importing from ${name}\u2026`, "Reading and decrypting cookies. macOS may ask for Keychain access."],
        [`Import from ${name}`, "Which profile's cookies should be copied into the BB browser?"],
      ] as const) {
        for (const icon of [
          `<img src="data:image/png;base64,AA" alt="" class="size-5 rounded-[5px]">`,
          `<span data-icon="Globe" data-icon-root="" class="size-5 rounded-[5px]"></span>`,
        ]) {
          start(dialog(title, description, "", icon));
          expectPlaced(byId("dlg-title").lastChild!.textContent, "cookie-import", title, name);
          expect(byId("dlg-title").firstElementChild, title).not.toBeNull();
          expect(byId("dlg-desc").textContent, description).toBe(translate(description) ?? description);
        }
      }
    });

    it("leaves a title under another step's sentence or another dialog's", () => {
      const globe = `<span data-icon="Globe" data-icon-root=""></span>`;
      start(dialog("Checking Chrome\u2026", "Reading and decrypting cookies. macOS may ask for Keychain access.", "", globe));
      expect(byId("dlg-title").textContent).toBe("Checking Chrome\u2026");
      start(dialog("Import from GitHub", "Pick a repository."));
      expect(byId("dlg-title").textContent).toBe("Import from GitHub");
      start(dialog("Importing from Chrome\u2026", null));
      expect(byId("dlg-title").textContent).toBe("Importing from Chrome\u2026");
    });
  });

  describe("the server's move", () => {
    it.each(NAMES)("titles the overlay of a move to %j by bb's sentence with the same machine", (name) => {
      start(moveOverlay(`Starting the server on ${name}\u2026`, `The server on ${name} is starting. This page opens https://studio.local:38886/ as soon as it answers.`));
      expectPlaced(byId("sm-title").textContent, "server-move", `Starting the server on ${name}\u2026`, name);
      start(moveOverlay(`Starting the server on ${name}\u2026`, `${name} is switching over to the new server. This page opens it as soon as it's ready.`));
      expectPlaced(byId("sm-title").textContent, "server-move", `Starting the server on ${name}\u2026`, name);
      start(moveOverlay(`Reconnecting to ${name}\u2026`, `The server on ${name} is starting. This page reconnects as soon as it answers.`));
      expectPlaced(byId("sm-title").textContent, "server-move", `Reconnecting to ${name}\u2026`, name);
    });

    it("reads the step that sends the data, and the new address under bb's title", () => {
      start(moveOverlay("Moving server to Studio", "bb is copying the server to Studio.", "Sending data to Studio"));
      expectPlaced(byId("step").textContent, "server-move", "Sending data to Studio", "Studio");
      expect(byId("step-export").textContent).toBe(translate("Exporting server data") ?? "Exporting server data");
      start(moveOverlay("Server moved to Studio", "Opening the server at https://studio.local:38886/\u2026"));
      expectPlaced(byId("sm-desc").textContent, "server-move", "Opening the server at https://studio.local:38886/\u2026", "https://studio.local:38886/");
    });

    it("leaves a title whose sentence names another machine, and the same words outside the overlay", () => {
      start(moveOverlay("Starting the server on Studio\u2026", "The server on Server is starting. This page reconnects as soon as it answers."));
      expect(byId("sm-title").textContent).toBe("Starting the server on Studio\u2026");
      start(moveOverlay("Reconnecting to Studio\u2026", "The server on Studio is starting. This page opens https://x/ as soon as it answers."));
      expect(byId("sm-title").textContent).toBe("Reconnecting to Studio\u2026");
      start(moveOverlay("Couldn't move the server to Studio", "Opening the server at https://x/\u2026"));
      expect(byId("sm-desc").textContent).toBe("Opening the server at https://x/\u2026");
      start(
        `<div class="space-y-1.5"><h2 id="free-title">Starting the server on port 3000\u2026</h2><p id="free-desc">The server on port 3000 is starting. This page reconnects as soon as it answers.</p></div>` +
          `<ol><li data-step="other"><div><p><span id="free-step">Sending data to Studio</span></p></div></li></ol>`,
      );
      expect(byId("free-title").textContent).toBe("Starting the server on port 3000\u2026");
      expect(byId("free-step").textContent).toBe("Sending data to Studio");
    });

    it("reads the overlay's title again when its sentence comes or turns later", async () => {
      start(moveOverlay("Reconnecting to Studio\u2026", ""));
      expect(byId("sm-title").textContent).toBe("Reconnecting to Studio\u2026");
      byId("sm-desc").textContent = "The server on Studio is starting. This page reconnects as soon as it answers.";
      await settle();
      expectPlaced(byId("sm-title").textContent, "server-move", "Reconnecting to Studio\u2026", "Studio");
      byId("sm-desc").textContent = "The server on Server is starting. This page reconnects as soon as it answers.";
      await settle();
      expect(byId("sm-title").textContent).toBe("Reconnecting to Studio\u2026");
    });
  });

  describe("Tasks, the dialog that creates a project", () => {
    it.each(NAMES)("tells that the prefix is another project's, %j, as written", (name) => {
      start(newProject(`Already used by ${name}.`));
      expectPlaced(byId("hint").textContent, "task-prefix", `Already used by ${name}.`, name);
    });

    it("leaves the hint of a field that is no prefix's or not invalid, or in another dialog", () => {
      start(newProject("Already used by another process.", false));
      expect(byId("hint").textContent).toBe("Already used by another process.");
      start(newProject("Already used by QA.", true, "Rename project"));
      expect(byId("hint").textContent).toBe("Already used by QA.");
      start(newProject("Already used by QA.", true, "New project", "Port"));
      expect(byId("hint").textContent).toBe("Already used by QA.");
      // Another invalid field beside the prefix's.
      start(
        newProject(
          "Already used by QA.",
          true,
          "New project",
          "Prefix",
          `<div class="space-y-1.5"><label>Port</label><input aria-invalid="true"><p id="hint-2">Already used by another process.</p></div>`,
        ),
      );
      expectPlaced(byId("hint").textContent, "task-prefix", "Already used by QA.", "QA");
      expect(byId("hint-2").textContent).toBe("Already used by another process.");
      // Another plugin's dialog of the same markup.
      start(newProject("Already used by QA.").replace('data-bb-plugin="tasks"', 'data-bb-plugin="acme"'));
      expect(byId("hint").textContent).toBe("Already used by QA.");
    });

    it("reads the hint as bb turns it into its own hint and back", async () => {
      start(newProject("Already used by QA."));
      expectPlaced(byId("hint").textContent, "task-prefix", "Already used by QA.", "QA");
      // The prefix is free again: bb writes its own hint, the field valid.
      const ownHint = "Task keys use this prefix, e.g. TSK-12. Uppercase, unique.";
      byId("hint").previousElementSibling!.setAttribute("aria-invalid", "false");
      byId("hint").textContent = ownHint;
      await settle();
      expect(byId("hint").textContent).toBe(translate(ownHint) ?? ownHint);
      byId("hint").previousElementSibling!.setAttribute("aria-invalid", "true");
      byId("hint").textContent = "Already used by QA Board.";
      await settle();
      expectPlaced(byId("hint").textContent, "task-prefix", "Already used by QA Board.", "QA Board");
    });
  });

  describe("Settings, the plugins that draw code blocks", () => {
    it("reads a choice's languages in bb's card, as written", () => {
      for (const languages of ["mermaid, mmd", "Settings", "inline-vis"]) {
        start(rendererCard(`${languages} code blocks`));
        const english = `${languages} code blocks`;
        const exact = dictionary[english];
        expect(byId("choice").textContent, english).toBe(exact ?? hints.translate("renderer-choice", english, languages));
        expect(byId("choice").textContent, english).toContain(languages);
      }
    });

    it("leaves the same words in a card bb does not describe so", () => {
      start(rendererCard("Fenced code blocks", "Choose how Markdown looks."));
      expect(byId("choice").textContent).toBe("Fenced code blocks");
    });

    it.each([false, true])("reads a plugin's description in a choice's menu (a phone's drawer: %s), its id and its own description as written", (drawer) => {
      for (const first of [
        ["Automatic", "Chooses Mermaid (acme-mermaid)."],
        ["Not chosen", "Shows a plugin picker in the message, with the directive text, until you pick a plugin."],
      ] as const) {
        start(
          choiceMenu([
            first,
            ["Mermaid", "acme-mermaid plugin. Renders Mermaid diagrams."],
            ["Charts", "acme-charts plugin. Draws charts; see the docs plugin. It needs a key."],
            ["Inline vis (from bb)", "Renders the inline-vis plugin. Live HTML."],
            ["Charts (from bb)", "Charting plugin. Live HTML."],
          ], drawer),
        );
        expect(byId("item-0").textContent, first[0]).toBe(translate(first[1]) ?? first[1]);
        expectPlaced(byId("item-1").textContent, "renderer-choice", "acme-mermaid plugin. Renders Mermaid diagrams.", [
          "acme-mermaid",
          "Renders Mermaid diagrams.",
        ]);
        // The id is one word: the description after it may say " plugin. " again.
        expectPlaced(byId("item-2").textContent, "renderer-choice", "acme-charts plugin. Draws charts; see the docs plugin. It needs a key.", [
          "acme-charts",
          "Draws charts; see the docs plugin. It needs a key.",
        ]);
        // A bundled plugin's own words stay as written, also where they read like the shape.
        expect(byId("item-3").textContent).toBe("Renders the inline-vis plugin. Live HTML.");
        expect(byId("item-4").textContent).toBe("Charting plugin. Live HTML.");
      }
    });

    it("gives a description its English back once bb's first item goes", async () => {
      start(choiceMenu([["Automatic", "Chooses Mermaid (acme-mermaid)."], ["Mermaid", "acme-mermaid plugin. Renders Mermaid diagrams."]]));
      expectPlaced(byId("item-1").textContent, "renderer-choice", "acme-mermaid plugin. Renders Mermaid diagrams.", [
        "acme-mermaid",
        "Renders Mermaid diagrams.",
      ]);
      byId("item-0").closest('[role="menuitem"]')!.remove();
      await settle();
      expect(byId("item-1").textContent).toBe("acme-mermaid plugin. Renders Mermaid diagrams.");
    });

    it("leaves the same words in the menu of an AI service, whose items show a service's own status", () => {
      start(
        choiceMenu([
          ["Automatic", "Currently using AI Gateway."],
          ["Gateway", "gateway plugin. Retry later."],
        ]),
      );
      expect(byId("item-1").textContent).toBe("gateway plugin. Retry later.");
      start(choiceMenu([["Automatic", "Chooses Mermaid."], ["Mermaid", "acme plugin. Draws."]]).replace('role="menu"', 'role="listbox"'));
      expect(byId("item-1").textContent).toBe("acme plugin. Draws.");
    });
  });

  describe("a plugin's composer or thread list that crashed", () => {
    it.each(NAMES)("titles the toast of %j by bb's description in it", (name) => {
      for (const description of [
        "The acme plugin's composer stopped working.",
        "The acme plugin's composer stopped working; showing Classic until you reload it.",
        "The acme plugin's thread list stopped working.",
        "The acme plugin's thread list stopped working; showing Folders until you reload it.",
      ]) {
        start(toast(`${name} crashed`, description, "Reload"));
        expectPlaced(byId("toast-title").textContent, "plugin-crash", `${name} crashed`, name);
      }
    });

    it("keeps bb's own composer and thread list by their exact entries, a plugin's of the same title as written", () => {
      for (const [english, description] of [
        ["Composer crashed", "The bb--composer plugin's composer stopped working."],
        ["Thread list crashed", "The thread-list plugin's thread list stopped working; showing Folders until you reload it."],
      ] as const) {
        start(toast(english, description, "Reload"));
        expect(dictionary[english], english).toBeDefined();
        expect(byId("toast-title").textContent, english).toBe(dictionary[english]);
      }
      // A third-party plugin's composer titled "Composer", and one titled like a template's words.
      start(toast("Composer crashed", "The acme plugin's composer stopped working.", "Reload"));
      expectPlaced(byId("toast-title").textContent, "plugin-crash", "Composer crashed", "Composer");
      start(toast("Project: QA crashed", "The acme plugin's composer stopped working.", "Reload"));
      expectPlaced(byId("toast-title").textContent, "plugin-crash", "Project: QA crashed", "Project: QA");
      start(toast("Build crashed", "The pipeline exited with code 1.", null));
      expect(byId("toast-title").textContent).toBe("Build crashed");
    });

    it("reads the crashed placeholder of a plugin's composer and thread list", () => {
      for (const kind of ["composer", "thread-list"] as const) {
        start(crashed(kind, "Classic stopped working."));
        expectPlaced(byId("placeholder").textContent, "plugin-crash", "Classic stopped working.", "Classic");
      }
      for (const [kind, english] of [
        ["composer", "Composer stopped working."],
        ["thread-list", "Thread list stopped working."],
      ] as const) {
        start(crashed(kind, english));
        expect(dictionary[english], english).toBeDefined();
        expect(byId("placeholder").textContent, english).toBe(dictionary[english]);
      }
      // A third-party plugin whose registration has the other slot's built-in title.
      start(crashed("thread-list", "Composer stopped working."));
      expectPlaced(byId("placeholder").textContent, "plugin-crash", "Composer stopped working.", "Composer");
      start(crashed("composer", "Thread list stopped working."));
      expectPlaced(byId("placeholder").textContent, "plugin-crash", "Thread list stopped working.", "Thread list");
      start(crashed("composer", "Project: QA stopped working."));
      expectPlaced(byId("placeholder").textContent, "plugin-crash", "Project: QA stopped working.", "Project: QA");
      start(crashed("composer", "Tests stopped working.", "failed") + `<p id="free">Tests stopped working.</p>`);
      expect(byId("placeholder").textContent).toBe("Tests stopped working.");
      expect(byId("free").textContent).toBe("Tests stopped working.");
    });
  });

  describe("a provider CLI's job that failed", () => {
    it.each(NAMES)("titles the toast of %j by its View log", (name) => {
      for (const english of [`${name} install failed`, `${name} update failed`]) {
        start(toast(english, "Command exited with code 1", "View log"));
        expectPlaced(byId("toast-title").textContent, "provider-cli-job", english, name);
      }
    });

    it("titles the log's dialog", () => {
      for (const english of ["Codex install log", "Settings update log"]) {
        const name = english.replace(/ (install|update) log$/, "");
        for (const drawer of [false, true]) {
          start(logDialog(english, undefined, drawer));
          expectPlaced(byId("log-title").textContent, "provider-cli-job", english, name);
        }
      }
    });

    it("leaves a toast without bb's action and a dialog without the log", () => {
      start(toast("npm install failed", "Command exited with code 1", null));
      expect(byId("toast-title").textContent).toBe("npm install failed");
      start(toast("npm install failed", "Command exited with code 1", "Retry"));
      expect(byId("toast-title").textContent).toBe("npm install failed");
      start(dialog("Build update log", "What changed."));
      expect(byId("dlg-title").textContent).toBe("Build update log");
    });
  });

  it("reads none of these labels where the same words are no such place", () => {
    const words = [
      "Next steps",
      "Checking the build\u2026",
      "Importing from GitHub\u2026",
      "Import from GitHub",
      "Sending data to the API",
      "Starting the server on port 3000\u2026",
      "Reconnecting to the database\u2026",
      "Opening the server at localhost\u2026",
      "Already used by another process.",
      "Fenced code blocks",
      "docs plugin. See the guide.",
      "Build crashed",
      "Tests stopped working.",
      "npm install failed",
      "npm update log",
    ];
    for (const english of words) expect(translate(english), english).toBeNull();
    start(`<div>${words.map((english, index) => `<p id="free-${index}">${escape(english)}</p>`).join("")}</div>`);
    words.forEach((english, index) => expect(byId(`free-${index}`).textContent, english).toBe(english));
  });

  it("lets the user's own entry for the whole label win", () => {
    start(toast("Codex install failed", "Command exited with code 1", "View log"), { "Codex install failed": "Codex: kaputt" });
    expect(byId("toast-title").textContent).toBe("Codex: kaputt");
  });
});
