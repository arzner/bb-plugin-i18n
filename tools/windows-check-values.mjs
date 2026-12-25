/**
 * Values a screen shows that come from the machine, not from bb's strings
 * (#482): paths (a drive letter and `\` on Windows, a UNC share, a home
 * folder elsewhere), the machine's name, a shell's name, keyboard keys. The
 * plugin must leave each of them as bb shows it in English, whole: a path
 * translated in part ("C:\Users\me\Настройки") is a bug.
 *
 * `valuesOf` finds them in a screen's texts; `compareValues` compares a
 * language's screen with the same screen in English.
 */

/** Ends a value: what follows a path in a sentence, not part of it. */
const TRAILING = /[.,;:!?)\]}»”"'’。、，；：！？）」』】〕]+$/u;

/**
 * The kinds of values, each with what finds it in one text. `path`: an
 * absolute path with a drive letter (either separator), a UNC share, or a
 * POSIX home, temp or system folder and what follows it.
 */
export const VALUE_PATTERNS = Object.freeze([
  { kind: "path", pattern: /(?<![\w\\/])(?:[A-Za-z]:[\\/]|\\\\[^\s\\/"'`<>|]+[\\/])[^\s"'`<>|]*/g },
  { kind: "path", pattern: /(?<![\w\\/.:-])(?:~(?=[\\/])|\/(?:home|Users|tmp|private|var|opt|mnt|usr|etc)(?![\w]))(?:[\\/][^\s"'`<>|]*)?/g },
  { kind: "shell", pattern: /(?<![\w.-])(?:PowerShell|pwsh(?:\.exe)?|powershell\.exe|cmd\.exe|Git Bash|bash|zsh|fish)(?![\w-])/g },
  // Written as bb writes them ("Ctrl + K", "alt+T"), compared as one
  // spelling (`normal`): a translation may capitalize a key's name. A key
  // is a word or one sign ("Ctrl + ,"), not the bracket after it.
  { kind: "shortcut", pattern: /(?<![\w-])(?:ctrl|alt|shift|win|cmd|command|option|meta)(?:\s*\+\s*(?:[\p{L}\p{N}]+|[^\s\p{L}\p{N}+]))+/giu },
]);

/** One spelling of a value of `kind`: a path without what ends the sentence after it, a shortcut in lower case without spaces. */
const normal = (kind, value) =>
  kind === "path" ? value.replace(TRAILING, "") : kind === "shortcut" ? value.toLowerCase().replace(/\s+/g, "") : value;

/**
 * The machine's values among `texts` (strings: a screen's text nodes and
 * attributes), as `{ kind: [value…] }`, each value once per text it is in.
 * `literals`: more values by kind, found as they are (the machine's name,
 * the user's name, the check's project folder); one shorter than three
 * characters is not looked for.
 * `exact`: more values by kind, found only as a whole text (a folder's
 * name, which bb shows as a label of its own: "General" there must stay
 * "General", while the settings' "General" is translated elsewhere).
 * `keys`: the texts of the screen's `<kbd>` elements, kind `key` as they are.
 */
export function valuesOf(texts, { literals = {}, exact = {}, keys = [] } = {}) {
  const found = {};
  const add = (kind, value) => (found[kind] ??= []).push(value);
  for (const text of texts) {
    if (typeof text !== "string" || !text) continue;
    for (const { kind, pattern } of VALUE_PATTERNS) {
      for (const match of text.matchAll(pattern)) {
        const value = normal(kind, match[0]);
        if (value) add(kind, value);
      }
    }
    for (const [kind, list] of Object.entries(literals)) {
      for (const literal of list) {
        if (typeof literal === "string" && literal.length >= 3 && text.includes(literal)) add(kind, literal);
      }
    }
    for (const [kind, list] of Object.entries(exact)) {
      if (list.includes(text.trim())) add(kind, text.trim());
    }
  }
  for (const key of keys) {
    const value = typeof key === "string" ? key.trim() : "";
    if (value) add("key", value);
  }
  for (const list of Object.values(found)) list.sort();
  return found;
}

/** What `a` has more often than `b` (both sorted or not), each value as often as it is more. */
function minus(a, b) {
  const left = new Map();
  for (const value of b) left.set(value, (left.get(value) ?? 0) + 1);
  const rest = [];
  for (const value of a) {
    const count = left.get(value) ?? 0;
    if (count) left.set(value, count - 1);
    else rest.push(value);
  }
  return rest;
}

/**
 * A language's values against English's on the same screen, by kind:
 * `{ kind: { missing, extra } }`, only kinds that differ. `missing`: shown
 * in English, not in the language; `extra`: the other way round (a path
 * translated in part is both).
 */
export function compareValues(english, translated) {
  const result = {};
  for (const kind of new Set([...Object.keys(english), ...Object.keys(translated)])) {
    const missing = minus(english[kind] ?? [], translated[kind] ?? []);
    const extra = minus(translated[kind] ?? [], english[kind] ?? []);
    if (missing.length || extra.length) result[kind] = { missing, extra };
  }
  return result;
}

/**
 * The kinds whose difference fails the check: a path, the check's project
 * folder as a whole (`project`, a literal: a path with a space in it), a
 * folder's name or the machine's name changed.
 */
export const STRICT_KINDS = Object.freeze(["path", "project", "folder", "machine"]);
