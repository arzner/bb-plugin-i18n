/**
 * Names of third-party plugins: kept English where bb shows them as a
 * plugin's name. A marketplace card of a plugin called "Files" or "Skills"
 * is that plugin's name, not bb's "Files" settings page or "Skills" heading,
 * so an exact dictionary match there would translate a product name.
 *
 * The server reads the names from the bb it runs in (installed plugins and
 * the catalog of every marketplace; see plugin-catalog.ts) and sends those
 * that a dictionary would translate. They act like `dict/exclude.json`
 * entries for every language at once, but only on a label that shows the
 * plugin itself: the same text elsewhere in bb is translated as before.
 *
 * A label shows a plugin when, within a few levels above it,
 *
 * - it is inside a link to the plugin's page (`…/plugins/<id>`, the settings
 *   sidebar and the rows of Settings → Updates),
 * - it is the current page marker (`aria-current="page"`, the breadcrumb)
 *   while the window shows that plugin's page, or
 * - the plugin's description is a text of its own nearby (marketplace cards,
 *   the installed list, a plugin's detail and settings pages), or, close to
 *   the label, the plugin's id (the install dialog) or one of bb's captions
 *   that only ever stand next to a plugin's name (`PLUGIN_CAPTIONS`: the
 *   notices about an install or an update, the banner of plugins that are
 *   not running).
 *
 * The descriptions of third-party plugins are their authors' words too
 * (#391): the dictionaries hold none of them, and one that a language would
 * still translate in part, by a template ("Sign in to {name}" reading "Sign
 * in to bb with your authentik account.") or by an entry without its
 * trailing mark, is kept as written wherever it is a whole text or hint
 * (`describes`). One a dictionary holds whole is one of bb's own strings, or
 * this plugin's own description, and stays translated.
 *
 * Pure: the DOM side is in translator.ts, the discovery in plugin-catalog.ts.
 * Import-free, so the live check reads it in Node (`thirdPartyDescriptions`).
 */

/** `normalizeKey` of translate.ts. */
const normalizeKey = (raw: string): string => raw.replace(/\s+/g, " ").trim();

/** The realtime channel on which the server says the names changed. */
export const PLUGIN_NAMES_CHANNEL = "plugin-names";

/** One discovered name with what identifies its plugins. */
export interface PluginNameEntry {
  /** The name as bb shows it, normalized like a dictionary key. */
  readonly name: string;
  /** Ids of the plugins with this name (several plugins may share one). */
  readonly ids: readonly string[];
  /** Their descriptions, normalized; only those long enough to tell a plugin apart. */
  readonly descriptions: readonly string[];
}

/**
 * Shorter descriptions are not evidence: "Tools" next to a label says
 * nothing about a plugin. Catalog descriptions run 25 characters and more.
 */
export const MIN_DESCRIPTION_LENGTH = 16;

/**
 * bb's own words that stand next to a plugin's name and next to nothing
 * else, as bb writes them in English (bb 0.51 and 0.52):
 *
 * - the titles of its notices about installing and updating a plugin
 *   (PluginInstallJobsHost, PluginUpdateJobsHost), whose description is the
 *   plugin's name; the notification center repeats both;
 * - the title of the banner over the installed plugins that are not running
 *   (ToolsView), which lists their names.
 *
 * These places show the name without a link, a row id, a description or the
 * plugin's page, so the caption is what says that the text is a plugin's
 * name. It does not say which plugin's: a caption counts for every
 * discovered name, and only as the title of the notice or the banner that
 * holds the name (the translator's `inPluginSlot`). `{n}` is a number, as
 * in a template; a test checks the captions without one against bb's
 * strings snapshot, and the ones with one against its templates
 * (dict/source/bb-templates.jsonl, in `ToolsView`).
 */
export const PLUGIN_CAPTIONS: readonly string[] = [
  "Plugin installation queued",
  "Installing plugin…",
  "Cancelling installation…",
  "Plugin installed",
  "Plugin install cancelled",
  "Plugin update queued",
  "Updating plugin…",
  "Plugin updated",
  "Plugin is up to date",
  "1 plugin isn’t running",
  "{n} plugins aren’t running",
];

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const EXACT_CAPTIONS: ReadonlySet<string> = new Set(PLUGIN_CAPTIONS.filter((caption) => !caption.includes("{n}")));
const CAPTION_TEMPLATES: readonly RegExp[] = PLUGIN_CAPTIONS.filter((caption) => caption.includes("{n}")).map(
  (caption) => new RegExp(`^${caption.split("{n}").map(escapeRegExp).join(String.raw`\d{1,12}`)}$`),
);

/** Whether a text, normalized like a dictionary key, is one of `PLUGIN_CAPTIONS`. */
export function isPluginCaption(text: string): boolean {
  return EXACT_CAPTIONS.has(text) || CAPTION_TEMPLATES.some((template) => template.test(text));
}

/** Upper bounds of what the server sends and the frontend accepts. */
export const MAX_PLUGIN_NAMES = 2000;
export const MAX_NAME_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_IDS_PER_NAME = 20;
export const MAX_DESCRIPTIONS_PER_NAME = 20;
export const MAX_PLUGIN_DESCRIPTIONS = 2000;

/** bb's own marketplace: the plugins bb ships or publishes itself. */
export const BB_MARKETPLACE = "bb-official";

/** The fields of an installed plugin (`bb.sdk.plugins.list()`) read here. */
export interface InstalledPlugin {
  readonly id: string;
  readonly name?: string | null;
  readonly description?: string | null;
  readonly provenance?: string;
  readonly catalogMarketplaceName?: string;
  readonly catalogEntryId?: string;
  readonly source?: string;
}

/** The fields of a catalog entry (`bb.sdk.plugins.catalog.search()`) read here. */
export interface CatalogEntry {
  readonly pluginId: string;
  readonly entryId?: string;
  readonly displayName: string;
  readonly description?: string | null;
  readonly marketplace: string;
  readonly source?: string;
  readonly listings?: readonly { readonly marketplace: string }[];
}

const builtin = (source: string | undefined): boolean => source?.startsWith("builtin:") === true;

/** Whether an installed plugin is bb's own: built in, or from bb's marketplace. */
export function isBbPlugin(plugin: InstalledPlugin): boolean {
  return (
    plugin.provenance === "builtin" ||
    plugin.catalogMarketplaceName === BB_MARKETPLACE ||
    builtin(plugin.source)
  );
}

/** Whether a catalog entry is bb's own: listed by bb's marketplace, or built in. */
export function isBbListing(entry: CatalogEntry): boolean {
  return (
    entry.marketplace === BB_MARKETPLACE ||
    builtin(entry.source) ||
    (entry.listings ?? []).some((listing) => listing.marketplace === BB_MARKETPLACE)
  );
}


/**
 * The descriptions of the third-party plugins among `installed` and
 * `catalog`, normalized and sorted, however short (a catalog description
 * may be one word). None that one of bb's own plugins has too (a
 * third-party plugin may copy the description of the bb plugin it extends;
 * those words are bb's), and none that is one of bb's strings
 * (`bbStrings`, normalized like keys): "Sign in to Codex" as a plugin's
 * description must not keep bb's own button English.
 */
export function thirdPartyDescriptions(
  installed: readonly InstalledPlugin[],
  catalog: readonly CatalogEntry[],
  bbStrings: ReadonlySet<string> = new Set(),
): string[] {
  const bbs = new Set<string>();
  const theirs = new Set<string>();
  const add = (into: Set<string>, raw: unknown) => {
    if (typeof raw === "string") into.add(normalizeKey(raw));
  };
  for (const plugin of installed) add(isBbPlugin(plugin) ? bbs : theirs, plugin.description);
  for (const entry of catalog) add(isBbListing(entry) ? bbs : theirs, entry.description);
  return [...theirs]
    .filter((text) => text.length > 0 && text.length <= MAX_DESCRIPTION_LENGTH && !bbs.has(text) && !bbStrings.has(text))
    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
}

/** What identifies the plugins of one name, for the DOM check. */
export interface PluginIdentity {
  readonly ids: ReadonlySet<string>;
  readonly descriptions: ReadonlySet<string>;
}

/** The discovered names the translator checks, by key. */
export interface PluginNameRules {
  /** How many names apply. */
  readonly size: number;
  /** Whether `key` is a discovered name: the cheap check before the DOM is read. */
  has(key: string): boolean;
  get(key: string): PluginIdentity | undefined;
  /**
   * Whether the dictionary key that matched a label (`Resolution.entry`) is
   * the user's own: "Settings" of the user translates "Settings!" too, and
   * wins over a plugin named "Settings!".
   */
  userEntry(entry: string | undefined): boolean;
  /**
   * Whether `key`, a whole text or hint normalized like a dictionary key,
   * is the description of a third-party plugin that the translator keeps as
   * written where a template or an entry without its trailing mark would
   * read it (not an exact entry: those are bb's strings).
   */
  describes(key: string): boolean;
}

/**
 * The rules of a list of names. Keys in `overridden` are dropped: an entry of
 * the user dictionary means "this label, everywhere", so it wins over a
 * discovered name just as it wins over `dict/exclude.json`. `null` when
 * nothing is left, so the translator takes no extra step.
 */
export function compilePluginNames(
  entries: readonly PluginNameEntry[],
  overridden?: Readonly<Record<string, string>>,
  descriptions: readonly string[] = [],
): PluginNameRules | null {
  const byName = new Map<string, { ids: Set<string>; descriptions: Set<string> }>();
  for (const entry of entries) {
    const name = normalizeKey(entry.name);
    if (name.length === 0) continue;
    if (overridden !== undefined && Object.prototype.hasOwnProperty.call(overridden, name)) continue;
    let identity = byName.get(name);
    if (identity === undefined) {
      identity = { ids: new Set(), descriptions: new Set() };
      byName.set(name, identity);
    }
    for (const id of entry.ids) identity.ids.add(id);
    for (const description of entry.descriptions) {
      const text = normalizeKey(description);
      if (text.length >= MIN_DESCRIPTION_LENGTH) identity.descriptions.add(text);
    }
  }
  const described = new Set<string>();
  for (const description of descriptions) {
    const text = normalizeKey(description);
    if (text.length > 0) described.add(text);
  }
  if (byName.size === 0 && described.size === 0) return null;
  return {
    size: byName.size,
    has: (key) => byName.has(key),
    get: (key) => byName.get(key),
    userEntry: (entry) =>
      entry !== undefined && overridden !== undefined && Object.prototype.hasOwnProperty.call(overridden, entry),
    describes: (key) => described.has(key),
  };
}

/**
 * The plugin id a path names: the last segment after `plugins`
 * (`/plugins/<id>`, `/settings/plugins/<id>`), or `null`. Each segment is
 * read decoded and `plugins` in any case, as bb's router and the window
 * title's routes read them (`/PLUGINS/<id>` and `/%70lugins/<id>` are the
 * plugin's page). An id that does not decode names no plugin.
 */
export function pluginIdOfPath(path: string): string | null {
  const segments = path.split("/").filter((segment) => segment.length > 0);
  if (segments.length < 2) return null;
  const decoded = (segment: string): string | null => {
    try {
      return decodeURIComponent(segment);
    } catch {
      return null;
    }
  };
  if (decoded(segments[segments.length - 2]!)?.toLowerCase() !== "plugins") return null;
  return decoded(segments[segments.length - 1]!);
}

/**
 * The plugin id of a link on this page: `href` resolved against `base`, on
 * the page's own origin, with a path that names a plugin. A link to another
 * site never counts.
 */
export function pluginIdOfHref(href: string, base: string): string | null {
  let url: URL;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  let origin: string;
  try {
    origin = new URL(base).origin;
  } catch {
    return null;
  }
  return url.origin === origin ? pluginIdOfPath(url.pathname) : null;
}

const isStringList = (value: unknown, max: number, length: number): value is string[] =>
  Array.isArray(value) &&
  value.length <= max &&
  value.every((item) => typeof item === "string" && item.length <= length);

/**
 * A list of names from the server or the cache, checked: anything that is
 * not one gives `[]`, so a broken cache never breaks translation.
 */
export function parsePluginNames(value: unknown): PluginNameEntry[] {
  if (!Array.isArray(value) || value.length > MAX_PLUGIN_NAMES) return [];
  const entries: PluginNameEntry[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return [];
    const { name, ids, descriptions } = item as Record<string, unknown>;
    if (typeof name !== "string" || name.length > MAX_NAME_LENGTH) return [];
    if (!isStringList(ids, MAX_IDS_PER_NAME, MAX_NAME_LENGTH)) return [];
    if (!isStringList(descriptions, MAX_DESCRIPTIONS_PER_NAME, MAX_DESCRIPTION_LENGTH)) return [];
    entries.push({ name, ids, descriptions });
  }
  return entries;
}

/**
 * A list of descriptions from the server or the cache, checked like
 * `parsePluginNames`: anything that is not one gives `[]`.
 */
export function parsePluginDescriptions(value: unknown): string[] {
  return isStringList(value, MAX_PLUGIN_DESCRIPTIONS, MAX_DESCRIPTION_LENGTH) ? [...value] : [];
}
