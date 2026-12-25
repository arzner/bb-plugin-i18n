/**
 * Where the names of plugin-names.ts come from: the bb the plugin runs in.
 * The server asks bb for its installed plugins and for the catalog of every
 * marketplace it knows (`bb.sdk.plugins.list()` and
 * `bb.sdk.plugins.catalog.search`), keeps the names of third-party plugins,
 * and of those the ones a dictionary of the registry would translate. No
 * external service is asked; bb keeps its catalog itself.
 *
 * bb's own plugins (built in, or listed by bb's own marketplace) are not
 * third-party: their names are bb's labels, translated like any other (the
 * "Plugin names" section of every glossary). This plugin is listed by
 * bb-community, so its own name is discovered like any other.
 *
 * The same reading gives the descriptions of third-party plugins that a
 * language would translate in part (`translatableDescriptions`): their
 * authors' words, kept as written (#391).
 *
 * Server only.
 */

import { bbStrings, contextFor, dictionaryFor, patternsFor, REGISTRY } from "./engine.js";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_DESCRIPTIONS_PER_NAME,
  MAX_IDS_PER_NAME,
  MAX_NAME_LENGTH,
  MAX_PLUGIN_NAMES,
  MAX_PLUGIN_DESCRIPTIONS,
  MIN_DESCRIPTION_LENGTH,
  isBbListing,
  isBbPlugin,
  thirdPartyDescriptions,
  type CatalogEntry,
  type InstalledPlugin,
  type PluginNameEntry,
} from "./plugin-names.js";
import { normalizeKey, resolveValue, translateValue } from "./translate.js";

export {
  BB_MARKETPLACE,
  isBbListing,
  isBbPlugin,
  thirdPartyDescriptions,
  type CatalogEntry,
  type InstalledPlugin,
} from "./plugin-names.js";

/**
 * A plugin's id with its marketplace: bb's address of a catalog entry whose
 * id an installed plugin already has (`/plugins/bb-community%2Fskills`).
 */
const qualified = (marketplace: string | undefined, id: string | undefined): string | undefined =>
  marketplace === undefined || id === undefined || marketplace.length === 0 || id.length === 0
    ? undefined
    : `${marketplace}/${id}`;

/**
 * A name with a trailing tag ("Qwen CLI [Experimental]"): bb's cards show
 * the name and the tag apart, its lists the whole; both count.
 */
const TAG = /\s*\[[^\]]+\]$/;

/**
 * The third-party plugins among `installed` and `catalog`, grouped by name:
 * every id and description of a name, sorted, so equal input gives an
 * equal list.
 */
export function collectPluginNames(
  installed: readonly InstalledPlugin[],
  catalog: readonly CatalogEntry[],
): PluginNameEntry[] {
  const byName = new Map<string, { ids: Set<string>; descriptions: Set<string> }>();
  const add = (rawName: unknown, ids: readonly unknown[], rawDescription: unknown) => {
    if (typeof rawName !== "string") return;
    const full = normalizeKey(rawName);
    const description = typeof rawDescription === "string" ? normalizeKey(rawDescription) : "";
    for (const name of new Set([full, normalizeKey(full.replace(TAG, ""))])) {
      if (name.length === 0 || name.length > MAX_NAME_LENGTH) continue;
      let identity = byName.get(name);
      if (identity === undefined) {
        identity = { ids: new Set(), descriptions: new Set() };
        byName.set(name, identity);
      }
      for (const id of ids) {
        if (typeof id === "string" && id.length > 0 && id.length <= MAX_NAME_LENGTH) identity.ids.add(id);
      }
      if (description.length >= MIN_DESCRIPTION_LENGTH && description.length <= MAX_DESCRIPTION_LENGTH) {
        identity.descriptions.add(description);
      }
    }
  };
  for (const plugin of installed) {
    if (isBbPlugin(plugin)) continue;
    add(plugin.name, [plugin.id, qualified(plugin.catalogMarketplaceName, plugin.catalogEntryId)], plugin.description);
  }
  for (const entry of catalog) {
    if (isBbListing(entry)) continue;
    const ids = [entry.pluginId, qualified(entry.marketplace, entry.pluginId)];
    if (entry.entryId !== undefined) ids.push(entry.entryId, qualified(entry.marketplace, entry.entryId));
    add(entry.displayName, ids, entry.description);
  }
  const sorted = (values: Set<string>, max: number) => [...values].sort().slice(0, max);
  return [...byName.entries()]
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([name, identity]) => ({
      name,
      ids: sorted(identity.ids, MAX_IDS_PER_NAME),
      descriptions: sorted(identity.descriptions, MAX_DESCRIPTIONS_PER_NAME),
    }));
}

/**
 * The names a language of the registry would translate somewhere: by an
 * exact key, a template or a context entry of the shipped dictionary. A name
 * no language translates needs no rule, it stays English anyway; the user's
 * own entries win over a discovered name (plugin-names.ts), so they do not
 * count either.
 */
export function translatableNames(entries: readonly PluginNameEntry[]): PluginNameEntry[] {
  const engines = REGISTRY.map((locale) => ({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    context: contextFor(locale),
  }));
  return entries
    .filter(({ name }) =>
      engines.some(
        ({ dictionary, templates, context }) =>
          translateValue(dictionary, name, templates) !== null || context?.has(name) === true,
      ),
    )
    .slice(0, MAX_PLUGIN_NAMES);
}

/**
 * The third-party descriptions (`thirdPartyDescriptions`) that a language
 * of the registry would translate in part: by a template, or by an entry
 * of the text without its trailing mark. One a dictionary holds whole is
 * one of bb's own strings, or this plugin's own description (both kept on
 * purpose, `src/third-party-descriptions.test.ts`), and stays translated;
 * one no language reads stays English anyway.
 */
export function translatableDescriptions(descriptions: readonly string[]): string[] {
  const engines = REGISTRY.map((locale) => ({ dictionary: dictionaryFor(locale), templates: patternsFor(locale) }));
  return descriptions
    .filter((text) =>
      engines.some(({ dictionary, templates }) => {
        const { output, via } = resolveValue(dictionary, text, templates);
        return output !== null && (via === "template" || via === "punctuation");
      }),
    )
    .slice(0, MAX_PLUGIN_DESCRIPTIONS);
}

let bbKeys: ReadonlySet<string> | null = null;

/** bb's strings normalized like keys: a description that is one stays bb's (#391). */
function bbStringKeys(): ReadonlySet<string> {
  bbKeys ??= new Set([...bbStrings()].map(normalizeKey));
  return bbKeys;
}

/** The names and descriptions the window keeps as written. */
export interface ThirdPartyTexts {
  readonly names: readonly PluginNameEntry[];
  readonly descriptions: readonly string[];
}

/** What the catalog reads from bb; each may fail on its own. */
export interface PluginSource {
  listInstalled(): Promise<readonly InstalledPlugin[]>;
  searchCatalog(): Promise<readonly CatalogEntry[]>;
}

export interface PluginNameCatalogOptions {
  /** Called after a refresh that changed the list (not after the first). */
  onChange?: () => void;
  /** A source that failed, with the reason. */
  onError?: (message: string) => void;
  /** A list older than this is read again before it is handed out. */
  maxAgeMs?: number;
  /** After a source failed, the list is read again this soon. */
  retryMs?: number;
  now?: () => number;
}

/** bb refreshes its marketplaces on its own; a list this old is read again. */
export const PLUGIN_NAMES_MAX_AGE_MS = 10 * 60 * 1000;
/** After a source failed, the names are read again this soon. */
export const PLUGIN_NAMES_RETRY_MS = 60 * 1000;

/**
 * The discovered names and descriptions (`ThirdPartyTexts`), read from bb
 * on first use, again when bb reports a change of its plugins (`refresh`),
 * and when the list is older than `maxAgeMs`, or `retryMs` after a source
 * failed. A source that fails keeps its last good answer, so a catalog that
 * cannot be read for a moment does not drop the names it gave before.
 */
export class PluginNameCatalog {
  private installed: readonly InstalledPlugin[] | null = null;
  private catalog: readonly CatalogEntry[] | null = null;
  private current: ThirdPartyTexts | null = null;
  private serialized = "";
  private staleAt = Number.NEGATIVE_INFINITY;
  private running: Promise<void> | null = null;
  private again = false;

  constructor(
    private readonly source: PluginSource,
    private readonly options: PluginNameCatalogOptions = {},
  ) {}

  /**
   * The names, read first if there are none yet or they are too old. Fails
   * while neither source has ever answered: an empty list would read as "no
   * third-party plugins" and replace what a window has kept.
   */
  async names(): Promise<readonly PluginNameEntry[]> {
    return (await this.texts()).names;
  }

  /** The names with the descriptions (`translatableDescriptions`), read as `names` reads them. */
  async texts(): Promise<ThirdPartyTexts> {
    const now = this.options.now ?? Date.now;
    // A read already under way answers this call too: concurrent calls on a
    // stale list cost one read, not one more after it.
    if (now() > this.staleAt) await (this.running ?? this.refresh());
    if (this.installed === null && this.catalog === null) throw new Error("bb has not listed its plugins yet");
    return this.current ?? { names: [], descriptions: [] };
  }

  /**
   * Reads bb again. A call while a read runs is folded into one more read
   * after it, so a burst of change events costs two reads, not one per event.
   */
  refresh(): Promise<void> {
    if (this.running !== null) {
      this.again = true;
      return this.running;
    }
    this.running = (async () => {
      try {
        do {
          this.again = false;
          await this.read();
        } while (this.again);
      } finally {
        this.running = null;
      }
    })();
    return this.running;
  }

  private async read(): Promise<void> {
    const [installed, catalog] = await Promise.allSettled([
      this.source.listInstalled(),
      this.source.searchCatalog(),
    ]);
    if (installed.status === "fulfilled") this.installed = installed.value;
    else this.options.onError?.(`installed plugins: ${reason(installed.reason)}`);
    if (catalog.status === "fulfilled") this.catalog = catalog.value;
    else this.options.onError?.(`plugin catalog: ${reason(catalog.reason)}`);

    const failed = installed.status === "rejected" || catalog.status === "rejected";
    this.staleAt =
      (this.options.now ?? Date.now)() +
      (failed
        ? (this.options.retryMs ?? PLUGIN_NAMES_RETRY_MS)
        : (this.options.maxAgeMs ?? PLUGIN_NAMES_MAX_AGE_MS));
    // Nothing read yet: no list, rather than an empty one.
    if (this.installed === null && this.catalog === null) return;

    const plugins = this.installed ?? [];
    const entries = this.catalog ?? [];
    const next: ThirdPartyTexts = {
      names: translatableNames(collectPluginNames(plugins, entries)),
      descriptions: translatableDescriptions(thirdPartyDescriptions(plugins, entries, bbStringKeys())),
    };
    const serialized = JSON.stringify(next);
    const first = this.current === null;
    this.current = next;
    if (serialized === this.serialized) return;
    this.serialized = serialized;
    if (first) return;
    // A failed announcement must not fail the read: the names are current,
    // and windows still read them on focus.
    try {
      this.options.onChange?.();
    } catch (error) {
      this.options.onError?.(`announcing the change: ${reason(error)}`);
    }
  }
}

const reason = (error: unknown): string => (error instanceof Error ? error.message : String(error));
