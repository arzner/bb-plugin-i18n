// @vitest-environment jsdom
/**
 * The places where bb 0.52 shows a plugin's name, for every language of the
 * registry: the marketplace card, the settings sidebar, the plugin's page
 * (its heading and the window title), the install dialog, the notice after
 * an install (and its entry in the notification center) and the banner of
 * plugins that are not running.
 *
 * - This plugin's own name, "Interface Language", has no entry in any
 *   language, so it stays English in all of them without any rule.
 * - A third-party name that a language does translate stays English there
 *   too, through the plugin-name rules (plugin-names.ts and the translator's
 *   `showsPlugin`), and is translated in the same kind of place when the
 *   place is not about a plugin.
 *
 * The markup follows bb 0.52's components (ToolsView, PluginInstallJobsHost,
 * the app toast, NotificationCenterPanel): the same nesting, test ids and
 * labels, without the classes.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { bb as manifest } from "../package.json";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, patternsFor, REGISTRY, titlesFor } from "./engine.js";
import { collectPluginNames, translatableNames } from "./plugin-catalog.js";
import { compilePluginNames, PLUGIN_CAPTIONS, type PluginNameEntry } from "./plugin-names.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

const OWN_NAME = manifest.name;
const OWN_ID = "i18n";
const COMMUNITY = "bb-community";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface Plugin {
  readonly name: string;
  readonly id: string;
  readonly description: string;
}

/** A place that shows a plugin's name in `#subject`, at the address `path`. */
interface Surface {
  readonly path: string;
  readonly markup: string;
}

/** Plugins → Browse: a card links to the plugin's page and shows its description. */
const card = ({ name, id, description }: Plugin): Surface => ({
  path: "/plugins",
  markup:
    `<main><ul><li><a href="/plugins/${id}"><div>` +
    `<span aria-hidden="true" data-catalog-entry-icon-glyph=""><svg></svg></span>` +
    `<div><div><span id="subject">${escape(name)}</span><span>by arzner</span></div>` +
    `<p>${escape(description)}</p></div></div></a></li></ul></main>`,
});

/** The settings sidebar: a link to the plugin's settings page. */
const sidebar = ({ name, id }: Plugin): Surface => ({
  path: "/settings/appearance",
  markup:
    `<nav><ul><li><a href="/settings/plugins/${id}"><svg></svg>` +
    `<span id="subject">${escape(name)}</span></a></li></ul></nav>`,
});

/** The plugin's settings page: its name over its description. */
const pageHeading = ({ name, id, description }: Plugin): Surface => ({
  path: `/settings/plugins/${id}`,
  markup:
    `<main><div data-testid="plugin-detail-${id}"><header><div>` +
    `<h1 id="subject">${escape(name)}</h1><p>${escape(description)}</p></div></header></div></main>`,
});

/**
 * ToolsView's install dialog of a catalog entry: the name next to the
 * entry's id, the source below; no link, no description.
 */
const installDialog = (
  { name, id }: Plugin,
  shownId = id,
  source = `git:https://github.com/arzner/bb-plugin-${shownId}.git@semver:>=0.2.0`,
): Surface => ({
  path: "/plugins",
  markup:
    `<div role="dialog" aria-modal="true"><div><h2>Install ${escape(name)}?</h2>` +
    `<p>Install this community plugin from its listed source repository.</p></div>` +
    `<div><div><div><span aria-hidden="true" data-catalog-entry-icon-glyph=""><svg></svg></span>` +
    `<span id="subject">${escape(name)}</span><span>${escape(shownId)}</span></div>` +
    `<p>${escape(source)}</p></div>` +
    `<div><p>Listed by <span>bb Community</span>, a third-party marketplace that BB does not review.</p>` +
    `<dl><div><dt>author</dt><dd>arzner</dd></div></dl></div></div>` +
    `<div><button type="button">Cancel</button><button type="button">Install ${escape(name)}</button></div></div>`,
});

/** One toast of sonner's list: bb's app toast with a title, the name as its description, an action. */
const toastItem = (name: string, title: string, ids: { title?: string; subject?: string } = {}) =>
  `<li data-sonner-toast=""><div><div><div><svg aria-hidden="true"></svg></div><div>` +
  `<div><div><div data-testid="app-toast-title"${ids.title ? ` id="${ids.title}"` : ""}>${escape(title)}</div></div></div>` +
  `<div><div><div data-testid="app-toast-description"${ids.subject ? ` id="${ids.subject}"` : ""}>${escape(name)}</div></div>` +
  `<div><button type="button">Open plugin</button></div></div>` +
  `</div><button type="button" aria-label="Dismiss notification"><svg></svg></button></div></div></li>`;

const toaster = (items: string) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster="">${items}</ol></section>`;

/** bb's toast after an install, alone in sonner's list. */
const toast = ({ name }: Plugin, title = "Plugin installed"): Surface => ({
  path: "/plugins",
  markup: toaster(toastItem(name, title, { title: "title", subject: "subject" })),
});

/** One row of the notification center. */
const notificationItem = (name: string, title: string, subject = false) =>
  `<li data-testid="notification-row"><div><svg></svg></div>` +
  `<div><div>${escape(title)}</div><div${subject ? ' id="subject"' : ""}>${escape(name)}</div><div>just now</div></div>` +
  `<div><button type="button" aria-label="Copy notification"></button>` +
  `<button type="button" aria-label="Dismiss notification"></button></div></li>`;

/** The same notice in the notification center. */
const notificationRow = ({ name }: Plugin, title = "Plugin installed"): Surface => ({
  path: "/plugins",
  markup: `<ul>${notificationItem(name, title, true)}</ul>`,
});

/**
 * ToolsView's banner over the installed plugins that are enabled and not
 * running: a title, then each plugin's name, its condition and a button.
 */
const notRunning = (plugins: readonly Plugin[]): Surface => {
  const title = plugins.length === 1 ? "1 plugin isn’t running" : `${plugins.length} plugins aren’t running`;
  const item = ({ name }: Plugin, index: number) =>
    `<li><div><p${index === 0 ? ' id="subject"' : ""}>${escape(name)}</p><p>The plugin couldn't start.</p></div>` +
    `<button type="button" aria-label="View details for ${escape(name)}">View details</button></li>`;
  return {
    path: "/plugins",
    markup:
      `<div><section aria-label="${escape(title)}"><h2><svg aria-hidden="true"></svg>${escape(title)}</h2>` +
      `<ul>${plugins.map(item).join("")}</ul></section><div><p>Search installed plugins</p></div></div>`,
  };
};

const SURFACES = {
  "marketplace card": card,
  "settings sidebar": sidebar,
  "page heading": pageHeading,
  "install dialog": (plugin: Plugin) => installDialog(plugin),
  "post-install notification": (plugin: Plugin) => toast(plugin),
  "post-install entry in the notification center": (plugin: Plugin) => notificationRow(plugin),
  "not-running banner": (plugin: Plugin) => notRunning([plugin]),
} as const;

function start(locale: DictionaryLocale, surface: Surface, names: readonly PluginNameEntry[]): Translator {
  window.history.replaceState(null, "", surface.path);
  document.body.innerHTML = surface.markup;
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    context: contextFor(locale),
    pluginNames: compilePluginNames(names),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
  return translator;
}

const subject = () => document.getElementById("subject")?.textContent;

/** The names the server sends when this plugin is installed and listed. */
const ownDiscovered = (): PluginNameEntry[] =>
  translatableNames(
    collectPluginNames(
      [
        {
          id: OWN_ID,
          name: OWN_NAME,
          description: manifest.description,
          provenance: "marketplace",
          catalogMarketplaceName: COMMUNITY,
          catalogEntryId: OWN_ID,
        },
      ],
      [{ pluginId: OWN_ID, displayName: OWN_NAME, description: manifest.description, marketplace: COMMUNITY }],
    ),
  );

describe.each(REGISTRY)("this plugin's own name in %s", (locale) => {
  const own: Plugin = { name: OWN_NAME, id: OWN_ID, description: manifest.description };

  it("has no entry: no exact key, template or context entry translates it", () => {
    expect(translateValue(dictionaryFor(locale), OWN_NAME, patternsFor(locale))).toBeNull();
    expect(contextFor(locale)?.has(OWN_NAME) === true).toBe(false);
    // So the server never needs to send it as a discovered name.
    expect(ownDiscovered().map(({ name }) => name)).not.toContain(OWN_NAME);
  });

  it.each(Object.entries(SURFACES))("stays English on the %s", (_, surface) => {
    start(locale, surface(own), ownDiscovered());
    expect(subject()).toBe(OWN_NAME);
  });

  it("stays English in the window title of its pages", () => {
    const rules = titlesFor(locale);
    for (const [title, pathname] of [
      [`${OWN_NAME} · Settings`, `/settings/plugins/${OWN_ID}`],
      [`${OWN_NAME} · Plugins`, `/plugins/${OWN_ID}`],
    ] as const) {
      const shown = rules?.translate(title, { pathname }) ?? title;
      expect(shown.startsWith(OWN_NAME), shown).toBe(true);
    }
  });
});

/**
 * Plain labels `locale` translates without a context entry: names a
 * third-party plugin might have.
 */
function plainLabels(locale: DictionaryLocale): [string, string] {
  const context = contextFor(locale);
  const [first, second] = Object.keys(DICTIONARIES[locale]).filter(
    (key) =>
      /^[A-Z][a-z]+(?: [a-z]+)?$/.test(key) &&
      context?.has(key) !== true &&
      translateValue(dictionaryFor(locale), key, patternsFor(locale)) !== null,
  );
  if (first === undefined || second === undefined) throw new Error(`no plain labels in ${locale}`);
  return [first, second];
}

describe.each(REGISTRY)("a third-party plugin's name in %s", (locale) => {
  const [name, sentinel] = plainLabels(locale);
  const translate = (english: string) => translateValue(dictionaryFor(locale), english, patternsFor(locale));
  const translated = translate(name);
  const plugin: Plugin = { name, id: "third-party", description: "Keeps a list of fonts for every thread you open." };
  const discovered: PluginNameEntry[] = [
    { name, ids: [plugin.id, `${COMMUNITY}/${plugin.id}`], descriptions: [plugin.description] },
  ];
  const other: Plugin = { name: "Another plugin", id: "another", description: "Does something else entirely, somewhere." };

  it.each(Object.entries(SURFACES))("stays English on the %s", (_, surface) => {
    start(locale, surface(plugin), discovered);
    expect(subject()).toBe(name);
  });

  it("is translated on the same surfaces without discovered names", () => {
    for (const surface of Object.values(SURFACES)) {
      start(locale, surface(plugin), []);
      expect(subject()).toBe(translated);
      translator!.stop();
    }
  });

  it("stays English in the window title of its pages, as the page knows it (#192)", () => {
    // The runtime gives the titles the discovered names (runtime.ts); without
    // them the name is a label like the built-in plugin's.
    const known = titlesFor(locale, undefined, compilePluginNames(discovered));
    for (const [title, pathname] of [
      [`${name} · Settings`, `/settings/plugins/${plugin.id}`],
      [`${name} · Plugins`, `/plugins/${plugin.id}`],
    ] as const) {
      const shown = known?.translate(title, { pathname });
      expect((shown ?? name).startsWith(name), shown ?? "").toBe(true);
      expect(titlesFor(locale)?.translate(title, { pathname })?.startsWith(translated!), pathname).toBe(true);
    }
  });

  // A case per caption (#372: every caption in one case took up to 1.7 s on a busy host).
  it.each(PLUGIN_CAPTIONS.filter((value) => !value.includes("{n}")))(
    "stays English under every caption of bb's notices, in the toast and the notification center: %s",
    (caption) => {
      for (const surface of [toast(plugin, caption), notificationRow(plugin, caption)]) {
        start(locale, surface, discovered);
        expect(subject(), caption).toBe(name);
        translator!.stop();
      }
    },
  );

  it("is translated in a notice of another kind", () => {
    for (const surface of [toast(plugin, "Request failed"), notificationRow(plugin, "Request failed")]) {
      start(locale, surface, discovered);
      expect(subject()).toBe(translated);
      translator!.stop();
    }
  });

  it("stays English when the notice turns from installing to installed and bb writes the name again", async () => {
    start(locale, toast(plugin, "Installing plugin…"), discovered);
    expect(subject()).toBe(name);
    // sonner updates the toast of the same id in place.
    (document.getElementById("title")!.firstChild as Text).data = "Plugin installed";
    (document.getElementById("subject")!.firstChild as Text).data = name;
    // A label added in the same update: once it is translated, so is the rest.
    const mark = document.createElement("span");
    mark.textContent = sentinel;
    document.querySelector("[data-sonner-toast]")!.append(mark);
    await vi.waitFor(() => expect(mark.textContent).toBe(translate(sentinel)));
    expect(subject()).toBe(name);
  });

  it("stays English in the banner of several plugins that are not running", () => {
    start(locale, notRunning([plugin, other]), discovered);
    expect(subject()).toBe(name);
  });

  it("is translated in a notice next to a notice about a plugin", () => {
    // A heading over the list reads the name too: the panel's title.
    start(
      locale,
      {
        path: "/plugins",
        markup:
          `<div role="dialog"><div><h2 id="heading">${escape(name)}</h2></div><ul>` +
          notificationItem(name, "Request failed", true) +
          notificationItem(other.name, "Plugin installed") +
          `</ul></div>`,
      },
      discovered,
    );
    expect(subject()).toBe(translated);
    expect(document.getElementById("heading")?.textContent).toBe(translated);
    translator!.stop();

    start(
      locale,
      {
        path: "/plugins",
        markup: toaster(
          toastItem(name, "Request failed", { subject: "subject" }) + toastItem(other.name, "Plugin installed"),
        ),
      },
      discovered,
    );
    expect(subject()).toBe(translated);
  });

  it("stays English in a notice next to another notice about the same plugin", () => {
    start(
      locale,
      {
        path: "/plugins",
        markup: `<ul>${notificationItem(name, "Plugin updated", true)}${notificationItem(name, "Plugin installed")}</ul>`,
      },
      discovered,
    );
    expect(subject()).toBe(name);
  });

  it("stays English in the banner of two plugins of the same name", () => {
    start(locale, notRunning([plugin, { ...plugin, id: "fork" }]), discovered);
    expect(subject()).toBe(name);
    expect(document.querySelectorAll("li p:first-child")[1]?.textContent).toBe(name);
  });

  it("is translated in a heading over a list of the plugin's cards", () => {
    const item = `<li><div><span>${escape(name)}</span></div><p>${escape(plugin.description)}</p></li>`;
    start(
      locale,
      { path: "/plugins", markup: `<section><h2 id="subject">${escape(name)}</h2><ul>${item}${item}</ul></section>` },
      discovered,
    );
    expect(subject()).toBe(translated);
    for (const card of document.querySelectorAll("li span")) expect(card.textContent).toBe(name);
  });

  it("is translated in an install dialog that shows another plugin's id", () => {
    start(locale, installDialog(plugin, other.id), discovered);
    expect(subject()).toBe(translated);
  });

  it("is translated next to a caption or the plugin's id outside bb's notices, dialog and banner", () => {
    for (const markup of [
      `<section><div>Plugin installed</div><span id="subject">${escape(name)}</span></section>`,
      `<section><span>${plugin.id}</span><span id="subject">${escape(name)}</span></section>`,
      `<div><span id="subject">${escape(name)}</span><span>${plugin.id}</span></div>`,
      `<ul><li><p id="subject">${escape(name)}</p><button type="button" aria-label="View details for ${escape(name)}">View details</button></li></ul>`,
      `<section><h2>Request failed</h2><ul><li><p id="subject">${escape(name)}</p>` +
        `<button type="button" aria-label="View details for ${escape(name)}">View details</button></li></ul></section>`,
    ]) {
      start(locale, { path: "/plugins", markup }, discovered);
      expect(subject(), markup).toBe(translated);
      translator!.stop();
    }
  });

  it("is translated outside the rows of a banner that names a plugin of the same name", () => {
    const banner = notRunning([plugin]);
    start(
      locale,
      {
        path: banner.path,
        markup:
          `<div>${banner.markup}<button type="button" id="retry">${escape(name)}</button>` +
          `<div role="tablist"><button type="button" role="tab" aria-selected="false" id="tab">${escape(name)}</button></div></div>`,
      },
      discovered,
    );
    expect(subject()).toBe(name);
    expect(document.getElementById("retry")?.textContent).toBe(translated);
    expect(document.getElementById("tab")?.textContent).toBe(translated);
  });

  it("keeps a plugin named like the banner's button English in the banner, and the button translated", () => {
    const button = "View details";
    const translatedButton = translate(button);
    expect(translatedButton).not.toBeNull();
    const named: Plugin = { name: button, id: "view-details", description: "Shows the details of every thread you open." };
    const names: PluginNameEntry[] = [
      ...discovered,
      { name: button, ids: [named.id], descriptions: [named.description] },
    ];
    start(locale, notRunning([named, plugin]), names);
    expect(subject()).toBe(button);
    expect([...document.querySelectorAll("li button")].map((element) => element.textContent)).toEqual([
      translatedButton,
      translatedButton,
    ]);
    translator!.stop();
    // A broken plugin of another name: only "View details" is discovered.
    start(locale, notRunning([plugin]), names.slice(1));
    expect(document.querySelector("li button")?.textContent).toBe(translatedButton);
  });

  it("stays English over a list that shows the plugin's description", () => {
    start(
      locale,
      {
        path: "/plugins",
        markup: `<article><h2 id="subject">${escape(name)}</h2><ul><li>${escape(plugin.description)}</li></ul></article>`,
      },
      discovered,
    );
    expect(subject()).toBe(name);
  });

  it("stays English twice in an install dialog when the plugin's id reads as its name", () => {
    const named: Plugin = { ...plugin, id: name };
    start(locale, installDialog(named), [{ name, ids: [name, `${COMMUNITY}/${name}`], descriptions: [] }]);
    expect(subject()).toBe(name);
    expect(document.querySelector("#subject + span")?.textContent).toBe(name);
  });

  it("is translated in a toast that holds more than one title", () => {
    start(
      locale,
      {
        path: "/plugins",
        markup: toaster(
          `<li data-sonner-toast=""><div><div data-testid="app-toast-title">Plugin installed</div>` +
            `<div data-testid="app-toast-title">Request failed</div>` +
            `<div><div data-testid="app-toast-description" id="subject">${escape(name)}</div></div></div></li>`,
        ),
      },
      discovered,
    );
    expect(subject()).toBe(translated);
  });

  it("is translated in the install dialog of a plugin bundled with bb that shares the entry's id", () => {
    // bb's "Docs" (plugin id simple-notes) is the catalog entry `docs`.
    start(locale, installDialog(plugin, plugin.id, `builtin:${plugin.id}`), discovered);
    expect(subject()).toBe(translated);
  });

  it("is translated in a dialog that shows the plugin's id without a catalog entry's row", () => {
    // PluginBranchPicker: its title over a branch named like the plugin's id.
    start(
      locale,
      {
        path: "/plugins",
        markup:
          `<div role="dialog"><div><h2 id="subject">${escape(name)}</h2><button type="button">main</button></div>` +
          `<div><span>${escape(name)}</span><span>main</span></div></div>`,
      },
      [{ name, ids: ["main"], descriptions: [] }],
    );
    expect(subject()).toBe(translated);
    expect(document.querySelector("[role=dialog] > div + div > span")?.textContent).toBe(translated);
  });

  it("is translated as the time or the title of a row in the notification center", () => {
    for (const markup of [
      // A thread named "Plugin installed", archived: the time under it.
      `<ul><li data-testid="notification-row"><div><svg></svg></div><div><div>Thread archived</div>` +
        `<div>Plugin installed</div><div id="subject">${escape(name)}</div></div><div></div></li></ul>`,
      // A row without a description: the time right after a caption.
      `<ul><li data-testid="notification-row"><div><svg></svg></div><div><div>Plugin installed</div>` +
        `<div id="subject">${escape(name)}</div></div><div></div></li></ul>`,
      `<ul><li data-testid="notification-row"><div><svg></svg></div><div><div id="subject">${escape(name)}</div>` +
        `<div>Plugin installed</div><div>just now</div></div><div></div></li></ul>`,
    ]) {
      start(locale, { path: "/plugins", markup }, discovered);
      expect(subject(), markup).toBe(translated);
      translator!.stop();
    }
  });

  it("keeps a plugin named like the banner's condition English in the banner, and the condition translated", () => {
    const condition = "The plugin couldn't start.";
    const translatedCondition = translate(condition);
    expect(translatedCondition).not.toBeNull();
    const named: Plugin = { name: condition, id: "cannot-start", description: "Starts nothing at all, on purpose." };
    start(locale, notRunning([named]), [
      ...discovered,
      { name: condition, ids: [named.id], descriptions: [named.description] },
    ]);
    expect(subject()).toBe(condition);
    expect(document.querySelector("li p + p")?.textContent).toBe(translatedCondition);
  });

  it("is translated next to a caption when the item shows the name twice", () => {
    start(
      locale,
      {
        path: "/plugins",
        markup: `<div><h2>Plugin installed</h2><p>${escape(name)}</p><div><span id="subject">${escape(name)}</span></div></div>`,
      },
      discovered,
    );
    expect(subject()).toBe(translated);
  });
});
