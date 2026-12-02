/**
 * Pure translation logic: looking a string up in the dictionary and the rules
 * about which DOM nodes must not be touched. Nothing here calls DOM APIs beyond
 * types, so the module is fully covered by unit tests.
 */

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
  // The insides of the prompt editor (Tiptap/ProseMirror) must not be touched.
  // It keeps its own model of the document and re-renders a node on any
  // attribute change of ours: measured in live bb, 120 mutations per second in
  // an endless ping-pong. The editor's own attributes are outside this rule, so
  // its aria-label is still translated.
  ".ProseMirror *",
  ".tiptap *",
  "style",
  "script",
  "noscript",
  "template",
].join(",");

/**
 * Attributes whose values the user sees. `data-placeholder` is the Tiptap
 * placeholder of the prompt input: bb renders it through CSS
 * `content: attr(data-placeholder)`, so otherwise it would stay English.
 */
export const TRANSLATABLE_ATTRIBUTES = [
  "placeholder",
  "data-placeholder",
  "aria-label",
  "title",
  "alt",
] as const;

/**
 * Strings longer than this are almost certainly not interface labels.
 *
 * The ceiling is high on purpose: settings pages consist of descriptions like
 * "Tint browser tabs to tell instances apart.", which easily exceed 120
 * characters. It adds no risk: matching is exact anyway, and the conversation
 * is protected by subtrees.
 */
export const MAX_STRING_LENGTH = 240;

/** Turns a string into a dictionary key: trimmed, inner whitespace collapsed. */
export function normalizeKey(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/**
 * Whether a string is a translation candidate. Drops empty and too long strings
 * and those without a single Latin letter (numbers, icon glyphs, paths).
 */
export function isCandidateString(raw: string): boolean {
  const key = normalizeKey(raw);
  if (key.length === 0 || key.length > MAX_STRING_LENGTH) return false;
  return /[A-Za-z]/.test(key);
}

export const TRAILING_PUNCTUATION = /^(.*?[^\s.:!?…])(\.\.\.|[.:!?…])$/;

/**
 * Looks up the translation of a value taken from the DOM.
 *
 * Returns the replacement with the original's edge whitespace kept (React often
 * produces text nodes like `" Settings "`), or `null` when the dictionary does
 * not know the string. Matching is exact only: that is what protects user text,
 * since a phrase a person wrote almost never equals a whole button label.
 */
export function translateValue(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
): string | null {
  const edges = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
  if (!edges) return null;
  const [, leading, core, trailing] = edges;
  if (!core || !isCandidateString(core)) return null;

  const key = normalizeKey(core);
  let hit = dictionary[key];

  if (hit === undefined) {
    // "Settings:" and "Loading…" live in the dictionary without the trailing mark.
    const punctuation = TRAILING_PUNCTUATION.exec(key);
    if (punctuation) {
      const base = dictionary[punctuation[1]];
      if (base !== undefined && base.length > 0) hit = base + punctuation[2];
    }
  }

  if (hit === undefined || hit.length === 0 || hit === key) return null;
  return `${leading}${hit}${trailing}`;
}

/**
 * Strings not worth collecting: the label is built on the fly from user data or
 * counters ("Codex · 31% 5h", "Open <thread title> — Unread thread
 * succeeded"). Such a string can never be a dictionary key, and it clutters the
 * list of misses.
 */
const DYNAMIC_MARKERS = /[0-9·%]/;
const CYRILLIC = /[А-Яа-яЁё]/;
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
  if (!isCandidateString(raw)) return null;
  const key = normalizeKey(raw);
  if (dictionary[key] !== undefined) return null;
  // Meaningful labels only: at least two letters, not a lone symbol.
  if (!/[A-Za-z]{2}/.test(key)) return null;
  if (DYNAMIC_MARKERS.test(key)) return null;
  // Cyrillic inside means either already translated or someone else's text.
  if (CYRILLIC.test(key)) return null;
  if (PATH_LIKE.test(key)) return null;
  if (IDENTIFIER.test(key)) return null;
  if (LONE_LOWERCASE.test(key)) return null;
  return key;
}
