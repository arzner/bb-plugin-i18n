/**
 * What the untranslated-strings collection stores of a label.
 *
 * bb builds many labels from a name a person gave or from the signed-in
 * account: "Collapse terraform-provider-netbird section", "<username>'s
 * GitHub avatar", "Codex <e-mail>". Such a label is useless to a dictionary
 * as it is, and handing it on ("Copy as JSON", the prefilled GitHub issue,
 * `bb i18n missing`) would publish the name. No heuristic tells a name from
 * a label reliably: a thread may be titled "Release", a project "Review
 * notes". So the collection keeps a string only when it can tell it is
 * bb's, and nothing else:
 *
 * - one of bb's English strings as bb writes them (the snapshot
 *   dict/source/bb-app.jsonl, without what is no label), as it is; with a
 *   trailing mark bb does not write ("Accent!"), without the mark;
 * - an instance of one of bb's templates (`NAME_TEMPLATES`, and every
 *   template of every language's patterns.json), as that template: repeats
 *   with other names merge into "Collapse {name} section", counted once
 *   per name;
 * - a template stored earlier, read again.
 *
 * The dictionaries' keys are no such source: some were captured from a
 * window with a name in them ("Even with master", "<machine> is offline").
 *
 * Everything else is dropped: names, titles, e-mail addresses, the plugin's
 * own text in another language, and labels of a newer bb than the snapshot
 * the plugin ships (the next release of the plugin knows them). What the
 * language translates already (its dictionary, its templates) is not
 * missing and is dropped too.
 *
 * Pure and language-neutral: the strings and templates are the same for
 * every language; the language's dictionary and templates only say what
 * is translated already. The window checks before it sends, and sends
 * what it keeps (translator.ts); the server checks every string it stores
 * and every row it hands out (collection.ts).
 */

import { PATTERNS } from "./dictionaries/index.js";
import { compilePatterns, placeholdersOf, type PatternEntry, type PatternMatcher } from "./patterns.js";
import { isCandidateString, MAX_STRING_LENGTH, normalizeKey, TRAILING_PUNCTUATION } from "./translate.js";

/**
 * Shapes of bb's labels (bb 0.51) that hold a name a person gave or the
 * signed-in account, from bb's bundles. A string bb writes as it is
 * ("Create section") is one of bb's strings and is kept before any
 * template is tried, so a template never swallows it.
 */
export const NAME_TEMPLATES: readonly string[] = [
  // The header of a section in the sidebar, and its menu.
  "Collapse {name} section",
  "Expand {name} section",
  "New thread in {name} section",
  "{name} section",
  // A group of threads: a parent's children, a project's, a machine's.
  "Collapse {name} threads",
  "Expand {name} threads",
  "Show threads under {name}",
  "Hide threads under {name}",
  "Route {name} threads",
  // A thread, project, section or workflow by its name.
  "Open {name}",
  "Open {name} (unsubmitted draft)",
  "Open thread {name}",
  "Open BB thread {name}",
  "In project {name}",
  "Project: {name}",
  "Section: {name}",
  "Thread: {name}",
  "Thread details: {name}",
  "Workflow: {name}",
  'Remove "{name}" and all of its threads? This cannot be undone.',
  'Remove "{name}" from this project? This cannot be undone.',
  "Deleting {name} removes the project and every thread in it, including archived ones. Checkouts stay on disk.",
  // Branches, and a workspace against its base branch.
  "Branch: {name}",
  "Current: {name}",
  "Even with {name}",
  "{n} ahead of {name}",
  "{n} behind {name}",
  "{n} ahead, {n2} behind {name}",
  "Copy branch name: {name}",
  "Checkout branch: {name}",
  "New branch from: {name}",
  "Default branch: {name}",
  "Empty branch: {name}",
  "Create a new branch from {name}",
  "Created branch {name}",
  "Deleted branch {name}",
  "Already on branch {name}",
  // Folders, labels, memories and presets a person named.
  "Delete folder {name}",
  "Delete folder “{name}”?",
  "Rename folder {name}",
  "Delete label {name}",
  "Delete label “{name}”?",
  "Edit label {name}",
  "Delete memory “{name}”?",
  "Delete preset {name}",
  "Edit preset {name}",
  // A machine by its name.
  "{name} is offline",
  "{name} is offline.",
  // The signed-in account.
  "Signed in as {name}",
  "{name}'s avatar",
  "{name}'s GitHub avatar",
  "Check {name}'s CLIs again",
  "Could not read {name}'s cookies.",
];

/**
 * The collection's format: "2" since it keeps only bb's strings and
 * templates (#130). The window sends it with every batch, the server keeps
 * it with its rows; a batch or a table without it is an older version's,
 * which read names too.
 */
export const COLLECTION_FORMAT = "2";

/** The longest name a template slot takes: thread titles run long. */
export const NAME_LENGTH = 200;

/**
 * Every template a label may be stored as: `NAME_TEMPLATES` and the English
 * alternatives of every language's patterns.json.
 */
function allTemplates(): string[] {
  const texts = new Set<string>(NAME_TEMPLATES);
  for (const entries of Object.values(PATTERNS)) {
    for (const entry of entries) {
      for (const alternative of entry.en.split("|")) texts.add(alternative.trim());
    }
  }
  return [...texts];
}

interface Templates {
  readonly matcher: PatternMatcher;
  readonly texts: ReadonlySet<string>;
}

let shared: Templates | null = null;

/** The templates, compiled once; a match names the template it is of. */
function templates(): Templates {
  if (shared === null) {
    const texts = allTemplates();
    // `template` names the match; the "translation" is the label with its
    // numbers masked, so a name counts once whatever number is next to it.
    const entries: PatternEntry[] = texts.map((en) => ({ en, text: en.replace(/\{n\d*\}/g, "#") }));
    shared = { matcher: compilePatterns("en", entries, { maxNameLength: NAME_LENGTH }), texts: new Set(texts) };
  }
  return shared;
}

/** The template `key` (normalized) is an instance of, or `null`. */
export function templateOf(key: string): string | null {
  if (key.length > MAX_STRING_LENGTH) return null;
  return templates().matcher.match(key)?.template ?? null;
}

/**
 * An instance of a template, with its numbers masked: "1 ahead of main" and
 * "2 ahead of main" are one name, "main". `key` itself when no template
 * matches.
 */
export function instanceOf(key: string): string {
  if (key.length > MAX_STRING_LENGTH) return key;
  return templates().matcher.match(key)?.text ?? key;
}

let naming: PatternMatcher | null = null;

/**
 * The names a label of one of bb's templates holds, as they appear in it
 * ("Collapse Acme section": "Acme"); none when no template with a name
 * matches.
 */
export function namesIn(key: string): readonly string[] {
  if (key.length > MAX_STRING_LENGTH) return [];
  if (naming === null) {
    const entries: PatternEntry[] = [];
    for (const en of allTemplates()) {
      const names = placeholdersOf(en).filter((name) => name.startsWith("name"));
      if (names.length > 0) entries.push({ en, text: names.map((name) => `{${name}}`).join("\u0001") });
    }
    naming = compilePatterns("en", entries, { maxNameLength: NAME_LENGTH });
  }
  return naming.match(key)?.text.split("\u0001") ?? [];
}

/** Whether `text` is one of the templates itself, as the collection stores it. */
export function isTemplate(text: string): boolean {
  return placeholdersOf(text).length > 0 && templates().texts.has(text);
}

export interface CollectorOptions {
  /** bb's English strings as bb writes them (the snapshot): kept as they are. */
  readonly strings: ReadonlySet<string>;
  /** The language's dictionary: a key of it is translated, not missing. */
  readonly dictionary?: Readonly<Record<string, string>>;
  /**
   * The language's templates: a label one of them matches is translated.
   * Compiled for names as long as `NAME_LENGTH`, so a long name does not
   * turn a translated label into a missing one.
   */
  readonly patterns?: { match(key: string): object | null } | null;
  /**
   * The language's templates as written (patterns.json): a template among
   * them is translated, whatever the length of the name that filled it.
   */
  readonly translatedTemplates?: ReadonlySet<string>;
}

const NONE: ReadonlySet<string> = new Set();

/** The collection's view of one language. */
export class Collector {
  private readonly strings: ReadonlySet<string>;
  private readonly dictionary: Readonly<Record<string, string>>;
  private readonly patterns: { match(key: string): object | null } | null;
  private readonly translatedTemplates: ReadonlySet<string>;

  constructor(options: CollectorOptions) {
    this.strings = options.strings;
    this.dictionary = options.dictionary ?? {};
    this.patterns = options.patterns ?? null;
    this.translatedTemplates = options.translatedTemplates ?? NONE;
  }

  /**
   * What the collection stores for `raw`, or `null` when it keeps nothing.
   * The same steps run on a stored row, and give it back as it is: a row
   * stored once is read again (`normalize(normalize(raw)) === normalize(raw)`).
   */
  normalize(raw: string): string | null {
    // Length first: a huge text node is dropped before any regex runs on it.
    if (raw.length === 0 || raw.length > MAX_STRING_LENGTH * 4) return null;
    if (!isCandidateString(raw)) return null;
    const key = normalizeKey(raw);
    if (key.length > MAX_STRING_LENGTH) return null;
    // "Settings:" is "Settings" with a mark, for the translation as here.
    const base = TRAILING_PUNCTUATION.exec(key)?.[1];
    // Translated already: not missing (an earlier version may have stored it).
    if (this.translated(key) || (base !== undefined && this.translated(base))) return null;
    if (this.patterns?.match(key) != null || (base !== undefined && this.patterns?.match(base) != null)) return null;
    if (this.strings.has(key)) return key;
    // bb's string with a mark it does not write ("Accent!"): the string, the
    // mark may be a name's.
    if (base !== undefined && this.strings.has(base)) return base;
    if (isTemplate(key)) return this.translatesTemplate(key) ? null : key;
    const template = templateOf(key);
    if (template === null) return null;
    return this.translatesTemplate(template) ? null : template;
  }

  private translated(key: string): boolean {
    if (!Object.prototype.hasOwnProperty.call(this.dictionary, key)) return false;
    return typeof this.dictionary[key] === "string";
  }

  /** The language's own templates translate every instance of `template`. */
  private translatesTemplate(template: string): boolean {
    return this.translatedTemplates.has(template) || this.patterns?.match(template) != null;
  }
}
