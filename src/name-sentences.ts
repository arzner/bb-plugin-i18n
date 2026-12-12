/**
 * bb's sentences that hold a name as a piece of their own: React renders
 * `["Remove ", machine.name, "?"]` as three text nodes of one element, so
 * the name has no element a selector could mark (`USER_CONTENT_SELECTOR`).
 * Its place in the sentence marks it instead: when the text nodes of an
 * element read one of these sentences, the pieces in a name's place are
 * names, kept as bb wrote them like any name a person gave. bb's words around
 * them are translated as before, on their own or as a row (rows.ts), where a
 * name can only be a fixed slot.
 *
 * Pure and without runtime imports, like rows.ts. Written against bb 0.52.0;
 * a test checks every word of bb's here against the snapshot of bb's strings
 * (dict/source/bb-app.jsonl), so a sentence bb rewords shows up there.
 */

/** A name's place in a sentence. */
export const NAME = null;

/**
 * Each sentence: its pieces in order, the text nodes of one element that are
 * not whitespace. A string is bb's word exactly as bb writes it, spaces
 * included: "Move the server to " (a sentence) and a machine named "Move
 * the server to" beside " connected" (another) differ only there. `NAME` is
 * any name.
 */
export const NAME_SENTENCES: readonly (readonly (string | null)[])[] = [
  // Removing a machine (Settings → Machines → a machine's menu).
  ["Remove ", NAME, "?"],
  [
    "Cleanup failed and ",
    NAME,
    " is not connected. Removing it now skips environment cleanup on the machine: files and worktrees left on its disk are not deleted, and its environments become read-only history. The machine provider's removal still runs. Use this only if the machine is gone or will not come back.",
  ],
  [
    "This revokes ",
    NAME,
    "'s access to this server.",
    "The compute and its saved snapshots are deleted. Its environments remain as read-only history.",
  ],
  [
    "This revokes ",
    NAME,
    "'s access to this server.",
    "Project checkouts stay on its disk, but its environments become read-only history and it cannot run new work until paired again.",
  ],
  [
    "This revokes ",
    NAME,
    "'s access to this server.",
    "The provider cleans up resources it owns. Its environments remain as read-only history.",
  ],
  [NAME, " reconnected"],
  // Renaming a machine.
  ["Choose a new name for ", NAME, "."],
  // Moving the server to another machine.
  ["Move the server to ", NAME],
  [
    "Your threads, settings and plugin data move to ",
    NAME,
    ". Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine.",
  ],
  ["Checking ", NAME, "\u2026"],
  ["Machines and apps use this address to reach the server on ", NAME, "after the move."],
  // A machine's settings after the server moved away from it: the old
  // server copy, its name and the new server's twice.
  [
    "This permanently deletes the database, settings and plugin data",
    NAME,
    " kept when the server moved to ",
    NAME,
    ". The server on ",
    NAME,
    " is not affected.",
  ],
  // Adding a machine: the machine that just paired.
  [NAME, " connected"],
  // Settings → Updates: a machine's updates.
  ["Update ", NAME],
  // The composer: setting a project up on a machine (the project's name,
  // then the machine's).
  ["Set up ", NAME, " on ", NAME],
  ["Browse ", NAME, "'s files and point at a checkout you already have."],
  ["Cloning onto ", NAME, "\u2026 This can take a while."],
  // The tool an agent asks to run (the approval card of an ACP agent's
  // tool call), under the provider's headline: the tool's name as the
  // provider wrote it ("Settings", "Read").
  ["Tool: ", NAME],
];

/** The most pieces a sentence has: an element with more holds none. */
export const NAME_SENTENCE_PIECES = Math.max(...NAME_SENTENCES.map((sentence) => sentence.length));

const byLength = new Map<number, (readonly (string | null)[])[]>();
for (const sentence of NAME_SENTENCES) {
  const list = byLength.get(sentence.length);
  if (list === undefined) byLength.set(sentence.length, [sentence]);
  else list.push(sentence);
}

/**
 * Where the names are when `pieces` (bb's text of one element's text nodes
 * that are not whitespace, in order, as written) read a whole sentence:
 * `true` at a name's place. `null` when they read none.
 */
export function sentenceNames(pieces: readonly string[]): readonly boolean[] | null {
  for (const sentence of byLength.get(pieces.length) ?? []) {
    if (sentence.every((word, index) => word === NAME || word === pieces[index])) {
      return sentence.map((word) => word === NAME);
    }
  }
  return null;
}
