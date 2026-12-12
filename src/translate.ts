/**
 * Pure translation logic: looking a string up in the dictionary and the rules
 * about which DOM nodes must not be touched. Nothing here calls DOM APIs beyond
 * types, so the module is fully covered by unit tests.
 */

/**
 * Marks what the plugin itself adds to bb's page (the settings search list
 * and its status). Such an element also carries `data-bb-i18n-skip`, so it is
 * never translated; and its text is never read as bb's, by context entries or
 * by plugin names looking for a description: it is not part of bb's layout.
 */
export const PLUGIN_UI_ATTRIBUTE = "data-bb-i18n-ui";

/**
 * Subtrees inside which nothing is ever translated.
 *
 * This is conversation content, not interface labels: swapping text there would
 * distort what a person wrote or what the model answered. An agent answering
 * "Done" is not a "Done" button.
 *
 * Message bodies are marked differently across bb versions, so both anchors are
 * kept: `data-markdown-preview` renders both the user bubble and the agent's
 * markdown in 0.39, and `data-message-column` appeared in the newer timeline.
 * An extra selector is harmless; a missing one is a hole in the protection.
 */
export const PROTECTED_SELECTOR = [
  "[data-markdown-preview]",
  "[data-message-column]",
  "[data-timeline-file-diff]",
  "[data-queued-message-row]",
  "[data-prompt-mention]",
  "[data-bb-i18n-skip]",
  // Kept for pages marked by the plugin this one grew out of.
  "[data-bb-ru-skip]",
  "pre",
  "code",
  "kbd",
  "samp",
  // Text nodes of <style> and <script> are CSS and JS, not labels. The
  // collection once brought a radix rule from there: a sure way to break layout.
  "style",
  "script",
  "noscript",
  "template",
  "svg",
  "textarea",
  "input",
  "select",
  "option",
  '[contenteditable]:not([contenteditable="false"])',
  ".cm-editor",
  ".monaco-editor",
].join(",");

/**
 * Elements that hold a name a person gave (or bb cloud wrote for them): a
 * thread's title, a section's, a project's or a branch's name. Such a name
 * may read exactly like a label ("Question", "Settings", "Today"), so a
 * dictionary hit there proves nothing, and a translated name is one its
 * owner no longer recognizes.
 *
 * The element, its hints and everything inside stay as bb wrote them, as
 * under `translate="no"`: a translation of ours found there gets its English
 * back, and inside a row (rows.ts) such a piece is only ever a fixed slot.
 * Unlike `translate="no"`, nothing inside turns translation back on.
 *
 * Only bb's own markers are listed, each where it holds nothing but the name:
 * a container that also holds bb's labels (a sidebar section with its
 * threads and menus) is never listed whole. README "What is never
 * translated" lists what bb 0.51 renders without such a marker.
 */
export const USER_CONTENT_SELECTOR = [
  // bb's ThreadTitle: sidebar rows, the thread header, the command palette,
  // the phone's recent threads, child and archived threads. The class is
  // bb's styling hook for the title; its `title` hint is the title as well.
  ".bb-thread-title",
  // The link over a thread's row in the sidebar: empty, its `aria-label` is
  // "Open <title>" (or "Open <title> (unsubmitted draft)"). Kept whole: the
  // title must neither be translated nor reach the untranslated strings.
  "a[data-sidebar-thread-id]",
  // The thread's title in the "Thread archived" notification and in its
  // entry in the notification center: a button around the ThreadTitle,
  // whose `title` hint is the title again.
  '[data-testid="app-toast-description"] button:has(> .bb-thread-title)',
  '[data-testid="notification-row"] button:has(> .bb-thread-title)',
  // The name in the header of a section in the sidebar ("Today"), with its
  // `title`. bb's own groups ("Pinned", "Threads") carry no section id; the
  // header's buttons ("Collapse Today section") are not `span[title]`.
  '[data-sidebar-section-id] > [data-sidebar="group-label"] span[title]',
  // The same name in the header of a section nested in a project: bb's
  // header row there has no group label and its name span no `title`.
  "[data-sidebar-section-id] > [data-sidebar-rename-row] > span > span.truncate",
  // The name in the header of a project in the sidebar (organized by
  // project). Personal is bb's own project, named by bb, and stays a label.
  '[data-sidebar-project-id]:not([data-sidebar-project-id="proj_personal"]) > [data-sidebar-sticky-group] > [data-sidebar="group-label"] span[title]',
  // A project in the composer's project picker: its value is the project's
  // id. "All projects", "New project" and "No project" have other values.
  '[role="option"][data-value^="proj_"]:not([data-value="proj_personal"])',
  // The branch of a thread's workspace under its composer. Only a branch
  // (or a detached commit) is a button, copied on click; "detached HEAD",
  // "empty repo" and the like are a plain span.
  "button[data-promptbox-hide-branch-compact]",
  // An existing branch in the branch picker of a new thread's workspace
  // (worktree and checkout), with its `title`. The picker's actions ("New
  // branch", "Checkout", "Use …") and worktree rows have other values.
  'button[data-branch-picker-row][data-value^="branch:"]',
].join(",");

/**
 * Where the untranslated-strings collection reads nothing: the places of
 * `USER_CONTENT_SELECTOR` (the translator leaves them alone anyway), and
 * places that show a name among labels the translation does translate. A
 * name is no label of bb's, even one that reads like a label ("Release").
 */
export const UNCOLLECTED_SELECTOR = [
  USER_CONTENT_SELECTOR,
  // The composer's project button: the project's name, its `aria-label`
  // "Project: <name>".
  "[data-promptbox-project-control]",
  // A thread's title under the pointer while it is dragged: onto another
  // thread, and in the drag overlay.
  "[data-sidebar-nest-drop-preview]",
  "[data-sidebar-section-drag-overlay]",
  // Every row of a branch picker: the Git panel's rows carry the branch's
  // name in `data-value` and `title` without the "branch:" prefix.
  "button[data-branch-picker-row]",
  // A machine's and a project's row in the settings: the link's
  // `aria-label` is "Open <name>"; it shows the name with bb's labels.
  'a[href*="/settings/machines/"]',
  'a[href*="/settings/projects/"]',
  // The whole row, for its menu button "<name> actions".
  "[data-machine-row]",
  "[data-project-row]",
  // A thread found by the search: its project's name, cut into pieces by
  // the highlight of what was searched (`<mark>`), and its age.
  "[data-palette-thread-metadata]",
  // A machine in the machine picker: the option's `aria-label` and its
  // content are the machine's name; its value is "machine:<id>".
  '[role="option"][data-value^="machine:"]',
  "[data-machine-target-content]",
  // A machine's row on the updates page: its name, and "Update <name>".
  "[data-updates-machine]",
].join(",");

/**
 * The insides of the prompt editor (Tiptap/ProseMirror). It keeps its own
 * model of the document and re-renders a node on any attribute change of
 * ours: measured in live bb, 120 mutations per second in an endless
 * ping-pong. So the plugin writes no attribute in here, not even to put the
 * English back. The editor's own attributes are outside this rule, so its
 * aria-label is still translated. The grey placeholder inside it is
 * translated by a stylesheet instead (see placeholder-style.ts).
 */
export const EDITOR_INSIDE_SELECTOR = ".ProseMirror *,.tiptap *";

/**
 * Attribute protection is narrower: an input's content must not be touched, but
 * its `placeholder` and `aria-label` are interface labels, the very thing the
 * plugin is installed for ("Search threads", "Reply…"). Only places where an
 * attribute value may be user data are listed here.
 */
export const ATTRIBUTE_PROTECTED_SELECTOR = [
  "[data-markdown-preview]",
  "[data-message-column]",
  "[data-timeline-file-diff]",
  "[data-prompt-mention]",
  "[data-bb-i18n-skip]",
  // Kept for pages marked by the plugin this one grew out of.
  "[data-bb-ru-skip]",
  "pre",
  "code",
  ".cm-editor",
  ".monaco-editor",
  // The insides of the prompt editor: never written, see above.
  EDITOR_INSIDE_SELECTOR,
  "style",
  "script",
  "noscript",
  "template",
].join(",");

/**
 * Values of the HTML `translate` attribute
 * (https://html.spec.whatwg.org/#attr-translate), ASCII case-insensitive:
 * "no" turns translation off, "yes" or an empty value turns it back on, any
 * other value inherits. The translator walks them in `translationOff`
 * (translator.ts); the live check reads the same patterns.
 */
export const TRANSLATE_NO = /^no$/i;
export const TRANSLATE_YES = /^(?:yes)?$/i;

/**
 * Attributes whose values the user sees. `data-placeholder` is how Tiptap and
 * a few other widgets carry a hint that CSS shows through
 * `content: attr(data-placeholder)`. Inside the prompt editor that attribute is
 * protected, and the stylesheet from placeholder-style.ts covers it.
 */
export const TRANSLATABLE_ATTRIBUTES = [
  "placeholder",
  "data-placeholder",
  "aria-label",
  "title",
  "alt",
] as const;

/**
 * Strings longer than this are not collected as missing and are not matched
 * against templates: they are almost certainly not interface labels.
 *
 * The ceiling does not apply to exact dictionary hits. Some settings
 * descriptions are longer ("Keep bb responsive when agents saturate the CPU.
 * …"), and an exact match is safe at any length: a person's text never equals
 * a whole curated description by accident, and the conversation is protected
 * by subtrees anyway.
 */
export const MAX_STRING_LENGTH = 240;

/** Turns a string into a dictionary key: trimmed, inner whitespace collapsed. */
export function normalizeKey(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/**
 * Whether a string is worth collecting as missing. Drops empty and too long
 * strings and those without a single Latin letter (numbers, icon glyphs,
 * paths).
 */
export function isCandidateString(raw: string): boolean {
  const key = normalizeKey(raw);
  if (key.length === 0 || key.length > MAX_STRING_LENGTH) return false;
  return /[A-Za-z]/.test(key);
}

/**
 * Own entries only: a text node reading "constructor" must not resolve to
 * `Object.prototype.constructor`.
 */
function lookup(
  dictionary: Readonly<Record<string, string>>,
  key: string,
): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(dictionary, key)) return undefined;
  const value = dictionary[key];
  return typeof value === "string" ? value : undefined;
}

const scanLimits = new WeakMap<object, number>();

/**
 * The longest raw value worth looking at for this dictionary. A text node
 * longer than twice its longest key cannot normalize down to any key (unless
 * it is mostly whitespace, which interface labels are not), so it is dropped
 * with one length comparison, before any regex touches it.
 */
function scanLimit(dictionary: Readonly<Record<string, string>>): number {
  let limit = scanLimits.get(dictionary);
  if (limit === undefined) {
    let longest = MAX_STRING_LENGTH;
    for (const key in dictionary) {
      if (key.length > longest) longest = key.length;
    }
    limit = longest * 2;
    scanLimits.set(dictionary, limit);
  }
  return limit;
}

export const TRAILING_PUNCTUATION = /^(.*?[^\s.:!?…])(\.\.\.|[.:!?…])$/;

/**
 * Chinese and Japanese text takes full-width marks: "设置：", "設定：", not
 * "设置:". The mark that follows a dictionary value is converted when the
 * value ends in a Han or kana character (or the long-vowel mark "ー"); Latin
 * values (Russian, German, or "Git" in Chinese) keep it. Korean is written
 * with ASCII marks, so a Hangul value keeps them too ("설정:").
 */
const FULL_WIDTH: Readonly<Record<string, string>> = {
  ".": "。",
  ":": "：",
  "!": "！",
  "?": "？",
  "...": "…",
};
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;

function trailingMark(base: string, mark: string): string {
  return ENDS_IN_CJK.test(base) ? (FULL_WIDTH[mark] ?? mark) : mark;
}
const EDGES = /^(\s*)([\s\S]*?)(\s*)$/;

/** What `translateValue` can match a string against besides exact keys. */
export interface TemplateMatcher {
  translate(key: string): string | null;
  /**
   * Names the template that matched as well; `PatternMatcher` has it. With
   * it, the pieces of a template's `{label}` values are translated through
   * `translateLabel` (patterns.ts).
   */
  match?(
    key: string,
    translateLabel?: (piece: string) => string | null,
  ): { readonly template: string; readonly text: string } | null;
}

/**
 * How deep `{label}` values are translated: a piece may be matched by a
 * template of its own ("last seen 3h ago" by "last seen {label}", its "3h
 * ago" by "{n}h ago"), and no deeper than this.
 */
const LABEL_DEPTH = 3;

/**
 * A context entry's translation of a key in the place being translated, or
 * `undefined` when no entry of that key holds there (see context.ts). The
 * translator builds one per label; without a DOM there is none.
 */
export type ContextLookup = (key: string) => string | undefined;

/**
 * How `translateValue` treated a value, step by step, for tools that explain
 * a translation (`bb i18n translate`). `translateValue` itself is
 * `resolveValue(...).output`, so the explanation cannot drift from what bb
 * shows.
 */
export interface Resolution {
  /** The value trimmed with inner whitespace collapsed; "" when skipped. */
  readonly key: string;
  /** Why nothing was looked up: blank, or longer than any key could be. */
  readonly skipped?: "blank" | "too-long";
  /**
   * What matched: the key itself, the key without its trailing mark (the
   * dictionary has "Settings", the value reads "Settings:"), a context entry
   * of either, or a template.
   */
  readonly via?: "exact" | "punctuation" | "context" | "template";
  /** The dictionary key that matched (`exact`, `punctuation`, `context`). */
  readonly entry?: string;
  /** The template's English as written in patterns.json (`template`). */
  readonly template?: string;
  /**
   * The translation of `key`. Equal to `key` (or empty) means the entry
   * keeps the label English on purpose, and `output` is `null`.
   */
  readonly hit?: string;
  /** What replaces the value, edge whitespace kept, or `null` to leave it. */
  readonly output: string | null;
}

/**
 * Looks up the translation of a value taken from the DOM.
 *
 * Returns the replacement with the original's edge whitespace kept (React often
 * produces text nodes like `" Settings "`), or `null` when neither the
 * dictionary nor a template knows the string. Exact keys match at any length;
 * templates only up to `MAX_STRING_LENGTH`. Matching is always on the whole
 * string: that is what protects user text, since a phrase a person wrote
 * almost never equals a whole button label.
 */
export function translateValue(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null = null,
  context: ContextLookup | null = null,
): string | null {
  return resolveValue(dictionary, raw, templates, context).output;
}

/**
 * `translateValue` with the steps that led to its answer.
 *
 * Order: a context entry of the key, the exact key, then the same two for the
 * key without its trailing mark, then templates. A context entry that holds
 * is more specific than the exact key of the same text; where none holds,
 * the lookup is the one without context.
 */
export function resolveValue(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null = null,
  context: ContextLookup | null = null,
): Resolution {
  return resolveAt(dictionary, raw, templates, context, 0);
}

function resolveAt(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null,
  context: ContextLookup | null,
  depth: number,
): Resolution {
  if (raw.length > scanLimit(dictionary)) return { key: "", skipped: "too-long", output: null };

  const edges = EDGES.exec(raw);
  const [, leading = "", core = "", trailing = ""] = edges ?? [];
  if (!core) return { key: "", skipped: "blank", output: null };

  const key = normalizeKey(core);
  let via: Resolution["via"];
  let entry: string | undefined;
  let template: string | undefined;
  let hit = context?.(key);

  if (hit !== undefined) {
    via = "context";
    entry = key;
  } else {
    hit = lookup(dictionary, key);
    if (hit !== undefined) {
      via = "exact";
      entry = key;
    }
  }
  if (hit === undefined) {
    // "Settings:" and "Loading…" live in the dictionary without the trailing mark.
    const punctuation = TRAILING_PUNCTUATION.exec(key);
    if (punctuation) {
      const baseKey = punctuation[1]!;
      const contextual = context?.(baseKey);
      const base = contextual ?? lookup(dictionary, baseKey);
      if (base !== undefined && base.length > 0) {
        hit = base + trailingMark(base, punctuation[2]!);
        via = contextual !== undefined ? "context" : "punctuation";
        entry = baseKey;
      }
    }
  }

  if (hit === undefined && templates !== null && key.length <= MAX_STRING_LENGTH) {
    if (templates.match !== undefined) {
      // A piece of a `{label}` value is a label of its own, without the
      // place's context entries: they are written for whole labels.
      const translateLabel =
        depth < LABEL_DEPTH
          ? (piece: string): string | null => {
              const resolved = resolveAt(dictionary, piece, templates, null, depth + 1);
              return resolved.hit === undefined || resolved.hit.length === 0 ? null : resolved.hit;
            }
          : undefined;
      const found = templates.match(key, translateLabel);
      if (found !== null) {
        hit = found.text;
        template = found.template;
      }
    } else {
      hit = templates.translate(key) ?? undefined;
    }
    if (hit !== undefined) via = "template";
  }

  const output = hit === undefined || hit.length === 0 || hit === key ? null : `${leading}${hit}${trailing}`;
  return { key, via, entry, template, hit, output };
}

/**
 * Strings not worth collecting: the label is built on the fly from user data or
 * counters ("Codex · 31% 5h", "Open <thread title> — Unread thread
 * succeeded"). Such a string can never be a dictionary key, and it clutters the
 * list of misses.
 */
const DYNAMIC_MARKERS = /[0-9·%]/;
/**
 * Cyrillic (Russian and Ukrainian letters alike: «і», «ї», «є», «ґ» lie
 * outside А-я), Han, kana or Hangul: already translated, or someone else's
 * text.
 */
const TRANSLATED_SCRIPT =
  /[\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
/** Paths and file names. */
const PATH_LIKE = /[/\\]/;
/**
 * kebab-case: how names of skills, plugins and branches look. Only one-word
 * strings are checked: hyphens are everywhere in normal text ("built-in
 * palette", "third-party marketplace"), and dropping such phrases would lose
 * real labels.
 */
const IDENTIFIER = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;
/** A single all-lowercase word is an identifier too, not a label. */
const LONE_LOWERCASE = /^[a-z0-9.]+$/;

/** Key for the untranslated-strings collection, or `null` if not a candidate. */
export function missingKey(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
): string | null {
  // Length first: a huge text node is dropped before any regex runs on it.
  if (raw.length === 0 || raw.length > MAX_STRING_LENGTH * 4) return null;
  if (!isCandidateString(raw)) return null;
  const key = normalizeKey(raw);
  if (lookup(dictionary, key) !== undefined) return null;
  // Meaningful labels only: at least two letters, not a lone symbol.
  if (!/[A-Za-z]{2}/.test(key)) return null;
  if (DYNAMIC_MARKERS.test(key)) return null;
  // Cyrillic, Chinese, Japanese or Korean inside means either already translated or someone else's text.
  if (TRANSLATED_SCRIPT.test(key)) return null;
  if (PATH_LIKE.test(key)) return null;
  if (IDENTIFIER.test(key)) return null;
  if (LONE_LOWERCASE.test(key)) return null;
  return key;
}
