/**
 * Commands' titles that bb joins into one text node under Settings →
 * Keyboard shortcuts (#480, bb 0.52 SettingsView): the commands a shortcut
 * conflicts with, `titles.join(", ")`, between bb's words of three lines,
 * and the command a new shortcut would go to:
 *
 * - "Also used by " + titles + ". Context determines which command runs."
 * - "Shortcut already used by" + " " + titles + ". Replace it with" + " " +
 *   title + "?"
 * - "Default shortcut left unbound: also used by" + " " + titles + "."
 *
 * One title has its own exact entry, and the words around it have theirs
 * (context entries, #474); two titles or more are a text no entry has, so
 * they stayed English in a translated line. Here each title reads by its
 * own exact entry, never by a template nor a context entry, and the
 * command a new shortcut would go to as one title, never split. A title
 * without one (a third-party plugin's command, a command bb names by its
 * id) stays as written, also a plugin's title that a template would read
 * ("Open Acme") or one that holds ", " ("Open settings, then sync Acme"). The translator reads a text this way only between these
 * words of bb's (`COMMAND_TITLE_PLACES`), its siblings in the same
 * paragraph, so no other text joined with ", " is split. Pure, like
 * patterns.ts.
 */

import { LIST_SEPARATOR } from "./patterns.js";

/**
 * The places of commands' titles: bb's English right before them, normalized
 * like a key, with bb's English right after them and whether bb writes a
 * list there (`titles.join(", ")`) or one command's title (the command a
 * new shortcut would go to). Each is a text node of its own in the same
 * paragraph (whitespace-only nodes between are no pieces).
 */
export const COMMAND_TITLE_PLACES: ReadonlyMap<string, { readonly after: string; readonly list: boolean }> = new Map([
  ["Also used by", { after: ". Context determines which command runs.", list: true }],
  ["Shortcut already used by", { after: ". Replace it with", list: true }],
  [". Replace it with", { after: "?", list: false }],
  ["Default shortcut left unbound: also used by", { after: ".", list: true }],
]);

/**
 * What a text between `before` and `after` (bb's English, normalized)
 * holds: a list of commands' titles, one title, or `null` for any other
 * text.
 */
export function commandTitlePlace(before: string | null, after: string | null): "list" | "title" | null {
  if (before === null || after === null) return null;
  const place = COMMAND_TITLE_PLACES.get(before);
  if (place === undefined || place.after !== after) return null;
  return place.list ? "list" : "title";
}

const EDGES = /^(\s*)([\s\S]*?)(\s*)$/;
/** Han or kana: a translated title so written is followed by the enumeration comma "、" in Chinese and Japanese. */
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
/**
 * A piece after ", " that goes on with lowercase words goes on with the
 * title before it ("Open settings, then sync Acme"); a lowercase word
 * alone is a command bb names by its id ("acme.sync"), a title of its own.
 */
const GOES_ON = /^\p{Ll}\S* \S/u;

/**
 * `english`, commands' titles bb joined with ", " (`list`) or one title,
 * each read by `title` (its exact entry's translation, or `null` to keep it
 * as written). A piece of lowercase words is no title of its own but goes
 * on with the one before: bb's and a plugin's titles start with a capital,
 * and a plugin's title may hold ", " itself. bb's ", " cannot tell more:
 * a plugin's title "Open settings, Sync Acme" reads as bb's "Open
 * settings" and a title "Sync Acme". Translated titles
 * written in Han or kana are followed by "、", any other by ", ". Edge
 * whitespace kept; `null` when no title is translated.
 */
export function translateCommandTitles(
  english: string,
  title: (title: string) => string | null,
  list = true,
): string | null {
  const [, leading = "", core = "", trailing = ""] = EDGES.exec(english) ?? [];
  if (core.length === 0) return null;
  const items: string[] = [];
  for (const piece of list ? core.split(LIST_SEPARATOR) : [core]) {
    if (items.length > 0 && (piece.length === 0 || GOES_ON.test(piece))) items[items.length - 1] += `${LIST_SEPARATOR}${piece}`;
    else items.push(piece);
  }
  let translated = false;
  let text = "";
  let separator = "";
  for (const item of items) {
    const shown = title(item);
    const own = shown !== null && shown.length > 0 && shown !== item;
    if (own) translated = true;
    text += separator + (own ? shown : item);
    separator = own && CJK.test(shown) ? "、" : LIST_SEPARATOR;
  }
  return translated ? `${leading}${text}${trailing}` : null;
}
