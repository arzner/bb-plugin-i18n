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
 *    { "en": "{name} · Plugins", "ru": "{name} · Плагины", "path": "/plugins/:pluginId" }]
 *
 * - `en` is the whole title: exact, or a template with `{name…}` and `{n…}`
 *   placeholders as in patterns.json. A placeholder's text is put back as
 *   bb wrote it: that is where the user content is.
 * - `path` is the screen: a pattern of bb's route, matched against the
 *   address's path. Literal segments, `:param` for any one segment, and a
 *   trailing `*` for whatever follows (nothing included).
 * - `note` (optional) says what the entry is for; the review sheet shows it.
 *
 * Exact entries are tried before templates, templates with more literal text
 * first. A title without an entry for its screen stays as bb wrote it.
 *
 * A path that matches a screen whose whole title is user content (a thread,
 * a project, a plugin's panel) is an error: there the title can read like any
 * label, which is how a thread named "Settings" would turn into «Настройки»
 * (#106).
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
  /** What the entry is for; documentation only. */
  readonly note?: string;
}

/** Where the window is: `location.pathname`. */
export interface TitleLocation {
  readonly pathname: string;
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
}

/** Compiles one template entry; throws on a malformed one (patterns.ts). */
export type CompileTemplate = (entry: { readonly en: string; readonly text: string }) => TitleTemplate;

/** `normalizeKey` of translate.ts. */
const normalizeKey = (raw: string): string => raw.replace(/\s+/g, " ").trim();

/** The placeholder syntax of patterns.ts; names are checked separately. */
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
const KNOWN_PLACEHOLDER = /^(?:n|name)\d*$/;

const placeholdersOf = (value: string): string[] => [...value.matchAll(PLACEHOLDER)].map((match) => match[1]!);

/**
 * Screens whose whole title is user content, as addresses of bb 0.51: a
 * thread (its title, or "Thread <id>" while it loads), a project (its name),
 * and a plugin's panel (the title the plugin gives it, any plugin's). A
 * title entry's path must match none of them.
 */
export const USER_CONTENT_SCREENS: readonly string[] = [
  "/threads/thr_1",
  "/projects/prj_1/threads/thr_1",
  "/projects/prj_1",
  "/plugins/some-plugin/some-panel",
];

/** One segment of a route pattern: a literal, or `:param`. */
const SEGMENT = /^(?::[A-Za-z][A-Za-z0-9]*|[A-Za-z0-9._~@!$&'()+,;=%-]+)$/;

interface PathPattern {
  readonly segments: readonly string[];
  /** A trailing `*`: any further segments, or none. */
  readonly rest: boolean;
}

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
  return { segments, rest };
}

/** The segments of an address's path; a trailing slash is ignored. */
function segmentsOf(pathname: string): string[] {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed.length === 0 ? [] : trimmed.replace(/^\/+/, "").split("/");
}

function pathHolds(pattern: PathPattern, pathname: string): boolean {
  const parts = segmentsOf(pathname);
  const count = pattern.segments.length;
  if (pattern.rest ? parts.length < count : parts.length !== count) return false;
  return pattern.segments.every((segment, index) => {
    const part = parts[index]!;
    return segment.startsWith(":") ? part.length > 0 : part === segment;
  });
}

/** Whether the route pattern `path` matches the address path `pathname`. */
export function routeMatches(path: string, pathname: string): boolean {
  return pathHolds(parsePath(path), pathname);
}

/**
 * Parses a route pattern and makes sure it holds on no screen whose title is
 * user content; throws otherwise.
 */
function checkedPath(path: string): PathPattern {
  const pattern = parsePath(path);
  const user = USER_CONTENT_SCREENS.find((screen) => pathHolds(pattern, screen));
  if (user !== undefined) {
    throw new Error(
      `path "${path}" matches ${user}, a screen whose title is user content (a thread, a project, ` +
        "a plugin's panel); name the screen the title belongs to",
    );
  }
  return pattern;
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
 * - Fields: `en`, the language code, `path`, and an optional `note`.
 * - `en` is normalized like a key, the translation trimmed; neither is empty.
 * - Placeholders are `{n…}` and `{name…}`; the translation uses only those
 *   of `en`. An exact title has no `|`: alternatives and plural forms are
 *   for templates.
 * - `path` is a route pattern that matches no screen of user content.
 * - The same title for the same path twice fails.
 */
export function parseTitleEntries(
  parsed: unknown,
  { lang, source, normalize = normalizeKey, clean = (value) => value.trim() }: ParseTitleOptions,
): TitleEntry[] {
  if (!Array.isArray(parsed)) throw new Error(`${source}: expected a JSON array`);
  const allowed = new Set(["en", lang, "path", "note"]);
  const seen = new Set<string>();
  return parsed.map((raw: unknown, index) => {
    const where = `${source}[${index}]`;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`${where}: expected an object`);
    }
    const entry = raw as Record<string, unknown>;
    for (const field of Object.keys(entry)) {
      if (!allowed.has(field)) {
        throw new Error(`${where}: unknown field "${field}" (fields: en, ${lang}, path, note)`);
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
      if (!KNOWN_PLACEHOLDER.test(name)) throw new Error(`${where}: "${en}" uses {${name}}; use {n…} or {name…}`);
    }
    for (const name of placeholdersOf(text)) {
      if (!names.includes(name)) throw new Error(`${where}: "${en}": the translation uses {${name}}, English lacks it`);
    }
    if (names.length === 0 && (en.includes("|") || text.includes("|"))) {
      throw new Error(`${where}: "${en}" has no placeholder; "|" separates the alternatives of templates only`);
    }
    const path = entry.path.trim();
    try {
      checkedPath(path);
    } catch (error) {
      throw new Error(`${where}: "${en}": ${(error as Error).message}`);
    }
    if (entry.note !== undefined && typeof entry.note !== "string") {
      throw new Error(`${where}: "note" must be a string`);
    }
    const identity = JSON.stringify([en, path]);
    if (seen.has(identity)) throw new Error(`${where}: "${en}" for ${path} is listed twice`);
    seen.add(identity);
    const note = typeof entry.note === "string" ? entry.note.trim() : "";
    return { en, text, path, ...(note.length > 0 ? { note } : {}) };
  });
}

interface CompiledTitle {
  readonly path: PathPattern;
  /** An exact title: the English and its translation. */
  readonly en?: string;
  readonly text?: string;
  /** A template, and the length of its literal text (most specific first). */
  readonly template?: TitleTemplate;
  readonly weight: number;
}

/**
 * Compiles a language's title entries for the window. A malformed entry
 * (which the build would have refused) is skipped: that title shape stays
 * English, and nothing else changes. The user's own entries (`overrides`)
 * win over an exact title entry with the same English, as they win over the
 * shipped dictionary; they never add a screen. `null` when no entry is left,
 * so a language without titles.json takes no step at all.
 */
export function compileTitles(
  entries: readonly TitleEntry[],
  compileTemplate: CompileTemplate,
  overrides?: Readonly<Record<string, string>>,
): TitleRules | null {
  const exact: CompiledTitle[] = [];
  const templates: CompiledTitle[] = [];
  for (const entry of entries) {
    try {
      const path = checkedPath(entry.path);
      if (placeholdersOf(entry.en).length === 0) {
        const own =
          overrides !== undefined && Object.prototype.hasOwnProperty.call(overrides, entry.en)
            ? overrides[entry.en]
            : undefined;
        exact.push({ path, en: entry.en, text: own ?? entry.text, weight: entry.en.length });
      } else {
        const weight = Math.max(
          ...entry.en.split("|").map((alternative) => alternative.replace(PLACEHOLDER, "").trim().length),
        );
        templates.push({ path, template: compileTemplate({ en: entry.en, text: entry.text }), weight });
      }
    } catch {
      // A malformed entry skips its shape.
    }
  }
  if (exact.length + templates.length === 0) return null;
  templates.sort((left, right) => right.weight - left.weight);
  return {
    size: exact.length + templates.length,
    translate(title, where) {
      const key = normalizeKey(title);
      if (key.length === 0) return null;
      for (const entry of exact) {
        if (entry.en === key && pathHolds(entry.path, where.pathname)) return entry.text!;
      }
      for (const entry of templates) {
        if (!pathHolds(entry.path, where.pathname)) continue;
        const text = entry.template!.translate(key);
        if (text !== null) return text;
      }
      return null;
    },
  };
}

