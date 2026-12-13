/**
 * Window titles: the `document.title` bb sets for each screen ("Settings",
 * "Browse · Plugins", "<plugin name> · Plugins", "<thread title>"). A title
 * is one string that mixes bb's labels with user content (a thread title, a
 * project or plugin name), and the same text means different things on
 * different screens: "Settings" is the settings page there, and the title
 * of a thread named "Settings" on a thread's screen. So a title is never
 * looked up in the dictionary like a label. It is translated only through
 * an entry that names its screen, in the optional `dict/<lang>/titles.json`:
 *
 *   [{ "en": "Settings", "ru": "Настройки", "path": "/settings/*" },
 *    { "en": "Browse · Plugins", "ru": "Обзор · Плагины", "path": "/plugins", "query": { "shelf": null } },
 *    { "en": "{name} · Plugins", "ru": "{name} · Плагины", "path": "/plugins/:pluginId" }]
 *
 * - `en` is the whole title: exact, or a template with `{name…}` and `{n…}`
 *   placeholders as in patterns.json. A placeholder's text is put back as
 *   bb wrote it, character for character: that is where the user content is.
 * - `{label…}` stands for one of bb's labels, translated as a whole as the
 *   page translates it (`TitleLabels`: an exact key of the dictionary, the
 *   user's entries included). A value that is no such label (a third-party
 *   marketplace's category, a third-party plugin's name on its own page)
 *   makes the entry not hold: the title stays as bb wrote it, unless
 *   another entry holds ("{name} · Plugins" keeps a plugin's name and
 *   translates the rest). Never split at " · ": "Memory · Files" is one
 *   value, and it is a label only if it is a key as a whole.
 * - `path` is the screen: a pattern of bb's route, matched against the
 *   address's path. Literal segments, `:param` for any one segment, and a
 *   trailing `*` for whatever follows (nothing included). Literals match in
 *   any case and against the decoded address, as bb's router does.
 * - `query` (optional) narrows the screen by the address's search
 *   parameters: `null` for one that must be absent, a string for the value
 *   one must have. `"shelf": null` keeps "Browse · Plugins" off a catalog
 *   shelf, whose title puts the shelf's name where "Browse" stands.
 * - `note` (optional) says what the entry is for; the review sheet shows it.
 *
 * Exact entries are tried before templates, templates with more literal text
 * first. A title without an entry for its screen stays as bb wrote it.
 *
 * No path may reach a screen whose whole title is user content: it starts
 * with a literal part other than `threads` (a thread's title) and
 * `projects` (a project's name, its threads), and under `plugins` it names
 * the plugin and the panel of a plugin panel literally (a panel's title is
 * whatever its plugin calls it). There a title can read like any label,
 * which is how a thread named "Settings" would turn into «Настройки» (#106).
 *
 * No runtime imports, like context.ts: scripts/build-dictionary.mjs loads it
 * straight into Node. The template compiler (patterns.ts) is passed in.
 */

export interface TitleEntry {
  /** The English title, exact or a template; normalized like a key. */
  readonly en: string;
  readonly text: string;
  /** The route pattern of the screen the entry is for. */
  readonly path: string;
  /** Search parameters of the screen: `null` absent, a string its value. */
  readonly query?: Readonly<Record<string, string | null>>;
  /** What the entry is for; documentation only. */
  readonly note?: string;
}

/** Where the window is: `location.pathname` and `location.search`. */
export interface TitleLocation {
  readonly pathname: string;
  readonly search?: string;
}

/** A language's title entries, compiled (`compileTitles`). */
export interface TitleRules {
  /** How many entries apply. */
  readonly size: number;
  /**
   * The translation of `title` on the screen at `where`, or `null` when no
   * entry for that screen matches. Equal to `title` means the entry keeps it
   * English.
   */
  translate(title: string, where: TitleLocation): string | null;
}

/** The part of a compiled template that `compileTitles` uses (patterns.ts). */
export interface TitleTemplate {
  translate(key: string): string | null;
  /**
   * Like `translate`; `translateLabel` translates the value of each
   * `{label…}` (whole, with `TITLE_PATTERN_OPTIONS`), `null` keeping it as
   * written.
   */
  match(key: string, translateLabel?: (piece: string) => string | null): { readonly text: string } | null;
}

/**
 * The translation of `label`, the value of a `{label…}` in a window title on
 * the screen at `where`, or `null` when it is none of bb's labels there:
 * the entry then does not hold. engine.ts gives the dictionary's exact keys
 * (with the user's entries), less a third-party plugin's name on its own
 * page (plugin-names.ts).
 */
export type TitleLabels = (label: string, where: TitleLocation) => string | null;

/** Compiles one template entry; throws on a malformed one (patterns.ts). */
export type CompileTemplate = (entry: { readonly en: string; readonly text: string }) => TitleTemplate;

/**
 * How long a name in a title may be. bb takes automation names of up to 200
 * characters, and a title has no label ceiling; labels in the page stay with
 * the 240 characters of patterns.ts.
 */
export const TITLE_NAME_LENGTH = 400;

/**
 * The options of patterns.ts's compilePatterns for title templates: long
 * names, names that may start or end with a no-break space, which
 * `document.title` keeps (it strips ASCII spaces only), and a `{label}`
 * taken whole.
 */
export const TITLE_PATTERN_OPTIONS = {
  maxNameLength: TITLE_NAME_LENGTH,
  nameEdges: "ascii-space",
  splitLabels: false,
} as const;

/** `normalizeKey` of translate.ts: for the entries' English. */
const normalizeKey = (raw: string): string => raw.replace(/\s+/g, " ").trim();

/**
 * What `document.title` does to the text of `<title>`: ASCII whitespace
 * stripped and collapsed. A no-break space inside a name stays as it is.
 */
const stripAndCollapse = (raw: string): string => raw.replace(/[\t\n\f\r ]+/g, " ").replace(/^ | $/g, "");

/** The placeholder syntax of patterns.ts; names are checked separately. */
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
const KNOWN_PLACEHOLDER = /^(?:n|name|label)\d*$/;
const LABEL_PLACEHOLDER = /\{label\d*\}/;

const placeholdersOf = (value: string): string[] => [...value.matchAll(PLACEHOLDER)].map((match) => match[1]!);

/**
 * One segment of a route pattern: a literal, or `:param`. A literal is
 * plain text, no percent-encoding: the address is decoded before it is
 * compared.
 */
const SEGMENT = /^(?::[A-Za-z][A-Za-z0-9]*|[A-Za-z0-9._~@!$&'()+,;=-]+)$/;
/** A search parameter's name in `query`. */
const QUERY_NAME = /^[A-Za-z0-9._~-]+$/;

interface PathPattern {
  /** `:param`s, and literals in lower case (bb's router ignores case). */
  readonly segments: readonly string[];
  /** A trailing `*`: any further segments, or none. */
  readonly rest: boolean;
}

const isParam = (segment: string | undefined): boolean => segment === undefined || segment.startsWith(":");

/** Parses a route pattern; throws on a malformed one. */
function parsePath(path: string): PathPattern {
  if (!path.startsWith("/")) throw new Error(`path "${path}" must start with "/"`);
  const segments = path === "/" ? [] : path.slice(1).split("/");
  const rest = segments[segments.length - 1] === "*";
  if (rest) segments.pop();
  for (const segment of segments) {
    if (!SEGMENT.test(segment)) {
      throw new Error(
        `path "${path}": "${segment}" is not a segment (a literal, :param, or a trailing *)`,
      );
    }
  }
  return { segments: segments.map((segment) => (segment.startsWith(":") ? segment : segment.toLowerCase())), rest };
}

/**
 * The segments of an address's path as bb's router reads them: decoded,
 * and literals compared without case (`/SETTINGS/appearance` is the
 * settings page, `/THREADS/thr_1` a thread). A trailing slash is ignored.
 */
function segmentsOf(pathname: string): string[] {
  const trimmed = pathname.replace(/\/+$/, "");
  if (trimmed.length === 0) return [];
  return trimmed
    .replace(/^\/+/, "")
    .split("/")
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });
}

function pathHolds(pattern: PathPattern, pathname: string): boolean {
  const parts = segmentsOf(pathname);
  const count = pattern.segments.length;
  if (pattern.rest ? parts.length < count : parts.length !== count) return false;
  return pattern.segments.every((segment, index) => {
    const part = parts[index]!;
    return segment.startsWith(":") ? part.length > 0 : part.toLowerCase() === segment;
  });
}

/** Whether the route pattern `path` matches the address path `pathname`. */
export function routeMatches(path: string, pathname: string): boolean {
  return pathHolds(parsePath(path), pathname);
}

/**
 * Parses a route pattern and makes sure it reaches no screen whose title is
 * user content; throws otherwise.
 *
 * - `/` alone is bb's start screen. Any other path starts with a literal:
 *   a `:param` or `*` there would reach every screen.
 * - Not `threads` or `projects`, in any case: a thread's screen shows its
 *   title, a project's its name, and every address below them is theirs.
 *   bb's router ignores case, and so do the literals here.
 * - Under `plugins`, a plugin's page (`/plugins/:pluginId`) is fine, but a
 *   panel (`/plugins/<plugin>/<panel>/…`) is reached only with both named
 *   literally: an open plugin or panel reaches any plugin's panel title.
 */
function checkedPath(path: string): PathPattern {
  const pattern = parsePath(path);
  const { segments, rest } = pattern;
  const fail = (why: string): never => {
    throw new Error(`path "${path}" ${why}; a title there is user content, not a label`);
  };
  if (segments.length === 0) {
    if (rest) fail("reaches every screen");
    return pattern;
  }
  const [first, plugin, panel] = segments;
  if (isParam(first)) fail("starts with a parameter, which reaches every screen");
  if (first === "threads") fail("reaches a thread's screen");
  if (first === "projects") fail("reaches a project's screens and its threads");
  if (first === "plugins") {
    const reachesPanel = segments.length >= 3 || rest;
    if (reachesPanel && (isParam(plugin) || isParam(panel))) {
      fail("reaches a plugin's panel without naming the plugin and the panel");
    }
  }
  return pattern;
}

/** Checks a `query` condition; throws on a malformed one. */
function checkedQuery(query: unknown): Readonly<Record<string, string | null>> {
  if (typeof query !== "object" || query === null || Array.isArray(query)) {
    throw new Error(`"query" must be an object of parameter names`);
  }
  const entries = Object.entries(query as Record<string, unknown>);
  if (entries.length === 0) throw new Error(`"query" is empty; leave it out`);
  for (const [name, value] of entries) {
    if (!QUERY_NAME.test(name)) throw new Error(`"query": "${name}" is not a parameter name`);
    if (value !== null && typeof value !== "string") {
      throw new Error(`"query": "${name}" must be null (absent) or a string (its value)`);
    }
  }
  return Object.fromEntries(entries) as Record<string, string | null>;
}

function queryHolds(query: Readonly<Record<string, string | null>> | undefined, search: string): boolean {
  if (query === undefined) return true;
  const params = new URLSearchParams(search);
  return Object.entries(query).every(([name, value]) => params.get(name) === value);
}

export interface ParseTitleOptions {
  /** The language code: the field of the translation. */
  readonly lang: string;
  /** The file, for the messages. */
  readonly source: string;
  readonly normalize?: (value: string) => string;
  readonly clean?: (value: string) => string;
}

/**
 * Checks and normalizes the entries of one `dict/<lang>/titles.json` and
 * throws on the first problem, naming the file and the entry. The build and
 * the tests share it; the build compiles every template as well.
 *
 * - Fields: `en`, the language code, `path`, and optional `query` and `note`.
 * - `en` is normalized like a key, the translation trimmed; neither is empty.
 * - Placeholders are `{n…}`, `{name…}` and `{label…}`; the translation uses
 *   only those of `en`. An exact title has no `|`: alternatives and plural forms are
 *   for templates.
 * - `path` is a route pattern that reaches no screen of user content;
 *   `query` maps parameter names to `null` or a string.
 * - The same title for the same screen twice fails.
 */
export function parseTitleEntries(
  parsed: unknown,
  { lang, source, normalize = normalizeKey, clean = (value) => value.trim() }: ParseTitleOptions,
): TitleEntry[] {
  if (!Array.isArray(parsed)) throw new Error(`${source}: expected a JSON array`);
  const allowed = new Set(["en", lang, "path", "query", "note"]);
  const seen = new Set<string>();
  return parsed.map((raw: unknown, index) => {
    const where = `${source}[${index}]`;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`${where}: expected an object`);
    }
    const entry = raw as Record<string, unknown>;
    for (const field of Object.keys(entry)) {
      if (!allowed.has(field)) {
        throw new Error(`${where}: unknown field "${field}" (fields: en, ${lang}, path, query, note)`);
      }
    }
    if (typeof entry.en !== "string" || typeof entry[lang] !== "string" || typeof entry.path !== "string") {
      throw new Error(`${where}: needs string fields "en", "${lang}" and "path"`);
    }
    const en = normalize(entry.en);
    if (en.length === 0) throw new Error(`${where}: "en" is empty`);
    const text = clean(entry[lang] as string);
    if (text.length === 0) {
      throw new Error(`${where}: "${en}" has no translation; leave the entry out to keep the title English`);
    }
    const names = placeholdersOf(en);
    for (const name of names) {
      if (!KNOWN_PLACEHOLDER.test(name)) {
        throw new Error(`${where}: "${en}" uses {${name}}; use {n…}, {name…} or {label…}`);
      }
    }
    for (const name of placeholdersOf(text)) {
      if (!names.includes(name)) throw new Error(`${where}: "${en}": the translation uses {${name}}, English lacks it`);
    }
    if (names.length === 0 && (en.includes("|") || text.includes("|"))) {
      throw new Error(`${where}: "${en}" has no placeholder; "|" separates the alternatives of templates only`);
    }
    const path = entry.path.trim();
    let query: Readonly<Record<string, string | null>> | undefined;
    try {
      checkedPath(path);
      if (entry.query !== undefined) query = checkedQuery(entry.query);
    } catch (error) {
      throw new Error(`${where}: "${en}": ${(error as Error).message}`);
    }
    if (entry.note !== undefined && typeof entry.note !== "string") {
      throw new Error(`${where}: "note" must be a string`);
    }
    const identity = JSON.stringify([en, path, Object.entries(query ?? {}).sort()]);
    if (seen.has(identity)) throw new Error(`${where}: "${en}" for ${path} is listed twice`);
    seen.add(identity);
    const note = typeof entry.note === "string" ? entry.note.trim() : "";
    return { en, text, path, ...(query === undefined ? {} : { query }), ...(note.length > 0 ? { note } : {}) };
  });
}

interface CompiledTitle {
  readonly path: PathPattern;
  readonly query: Readonly<Record<string, string | null>> | undefined;
  /** An exact title: the English and its translation. */
  readonly en?: string;
  readonly text?: string;
  /** A template, and the length of its literal text (most specific first). */
  readonly template?: TitleTemplate;
  readonly weight: number;
  /** Whether the template has a `{label…}`: tried before one without at the same weight. */
  readonly labelled?: boolean;
}

/**
 * Compiles a language's title entries for the window. A malformed entry
 * (which the build would have refused) is skipped: that title shape stays
 * English, and nothing else changes. The user's own entries (`overrides`)
 * win over an exact title entry with the same English, as they win over the
 * shipped dictionary; they never add a screen. `labels` translates the
 * value of a `{label…}`; without it such an entry never holds. `null` when
 * no entry is left, so a language without titles.json takes no step at all.
 */
export function compileTitles(
  entries: readonly TitleEntry[],
  compileTemplate: CompileTemplate,
  overrides?: Readonly<Record<string, string>>,
  labels?: TitleLabels,
): TitleRules | null {
  const exact: CompiledTitle[] = [];
  const templates: CompiledTitle[] = [];
  for (const entry of entries) {
    try {
      const path = checkedPath(entry.path);
      const query = entry.query === undefined ? undefined : checkedQuery(entry.query);
      if (placeholdersOf(entry.en).length === 0) {
        const own =
          overrides !== undefined && Object.prototype.hasOwnProperty.call(overrides, entry.en)
            ? overrides[entry.en]
            : undefined;
        exact.push({ path, query, en: entry.en, text: own ?? entry.text, weight: entry.en.length });
      } else {
        const weight = Math.max(
          ...entry.en.split("|").map((alternative) => alternative.replace(PLACEHOLDER, "").trim().length),
        );
        const labelled = LABEL_PLACEHOLDER.test(entry.en);
        templates.push({ path, query, template: compileTemplate({ en: entry.en, text: entry.text }), weight, labelled });
      }
    } catch {
      // A malformed entry skips its shape.
    }
  }
  if (exact.length + templates.length === 0) return null;
  // The most literal text first; at the same, a `{label}` before a
  // `{name}`: "{label} · Plugins" translates a built-in plugin's name,
  // "{name} · Plugins" keeps any other.
  templates.sort(
    (left, right) => right.weight - left.weight || Number(right.labelled === true) - Number(left.labelled === true),
  );
  const holds = (entry: CompiledTitle, where: TitleLocation) =>
    pathHolds(entry.path, where.pathname) && queryHolds(entry.query, where.search ?? "");
  return {
    size: exact.length + templates.length,
    translate(title, where) {
      const key = stripAndCollapse(title);
      if (key.length === 0) return null;
      for (const entry of exact) {
        if (entry.en === key && holds(entry, where)) return entry.text!;
      }
      for (const entry of templates) {
        if (!holds(entry, where)) continue;
        if (entry.labelled !== true) {
          const text = entry.template!.translate(key);
          if (text !== null) return text;
          continue;
        }
        // Every `{label}` must be one of bb's labels here, or the entry
        // does not hold.
        if (labels === undefined) continue;
        let known = true;
        const found = entry.template!.match(key, (label) => {
          const text = labels(label, where);
          if (text === null) known = false;
          return text;
        });
        if (found !== null && known) return found.text;
      }
      return null;
    },
  };
}
