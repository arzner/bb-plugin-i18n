/**
 * The approval card of an agent that waits (bb 0.52:
 * `section[data-testid="approval-banner"]`): what in it is bb's label and
 * what is the provider's text or data (#170). Pure: the translator
 * (translator.ts) finds the places, this module reads their text.
 *
 * - The card's title is the reason the agent's provider gives for the
 *   approval (Claude Code's "Path is outside allowed working directories",
 *   the words of a user's hook), or bb's own title when there is none,
 *   one per kind of card (`ApprovalKind`): `COMMAND_TITLE` for a command,
 *   `FILE_CHANGE_TITLE` and `PERMISSION_TITLE` for file changes and a
 *   permission, the tool's label ("Running command") for an ACP agent's
 *   tool call, or the label its provider built from the name of the tool
 *   the card asks for ("Running <tool>", #379: the translator reads it
 *   with the card's ask, by the `tool-row` name hints). Only bb's title of
 *   the card's own kind is translated; a
 *   reason stays as the provider wrote it, even one that reads like a
 *   label, a template or bb's title of another kind of card.
 * - Its detail lines are one text node each, a label of bb's and a value
 *   (`Item: ${itemId}`, `Action: ${action}`, `Write root: ${writeScope}`).
 *   A value that is data (`DATA_LINE_LABELS`: an id, a command, an action,
 *   a path) is copied exactly as bb wrote it, whatever its length and its
 *   spaces, after the label's translation; a value of bb's own words
 *   (`GRANT_LINE_LABELS`: "Network access", "Read 2 paths") is translated
 *   with the line by the line's own entries. No other template reaches a
 *   detail line: "Action: Read /tmp/Team section actions" is an action, not
 *   the actions of a section. An exact entry for the whole line comes
 *   first, so a user's entry that keeps a line English holds.
 */

import { BB_TOOL_LABELS } from "./dictionaries/bb-strings.js";
import type { PatternEntry } from "./patterns.js";
import {
  APPROVAL_TITLES,
  COMMAND_TITLE,
  FILE_CHANGE_TITLE,
  PERMISSION_TITLE,
  resolveValue,
  type TemplateMatcher,
} from "./translate.js";

/**
 * The labels of the detail lines whose value is data, as bb 0.52 builds
 * them: a file change's `Item:` and `Write root:`, a command's `Action:`
 * (`Command:` is no longer shown, but bb still builds the line), a
 * permission's `Tool:`. A command's working directory comes without its
 * `Cwd: ` label: a line of no known label is a value, kept as written.
 */
export const DATA_LINE_LABELS: readonly string[] = ["Item", "Write root", "Action", "Command", "Tool"];

/**
 * The labels of the detail lines whose value is bb's words: what "Allow for
 * session" grants and what a permission asks for ("Network access", "Read
 * 2 paths", macOS permissions), joined with ", " when there are several.
 */
export const GRANT_LINE_LABELS: readonly string[] = ["Session grant", "Permission"];

/** Between a detail line's label and its value. */
const SEPARATOR = ": ";
/** Where a data line's value goes in its label's translation. */
const VALUE = "{name}";

/** A language's translations of the data lines' labels. */
export interface ApprovalLabels {
  /** Per label of `DATA_LINE_LABELS`: its template's translation, `{name}` where the value goes. */
  readonly data: ReadonlyMap<string, string>;
}

/**
 * The translations of the data lines' labels from a language's templates
 * (dict/<lang>/patterns.json): the entry `<label>: {name}` of each label.
 * A label without one keeps its line English.
 */
export function compileApprovalLabels(entries: readonly PatternEntry[]): ApprovalLabels {
  const data = new Map<string, string>();
  for (const { en, text } of entries) {
    for (const label of DATA_LINE_LABELS) {
      if (en !== `${label}${SEPARATOR}${VALUE}`) continue;
      const translation = text.trim();
      if (translation.split(VALUE).length === 2) data.set(label, translation);
    }
  }
  return { data };
}

/** What becomes of a detail line of the approval card. */
export interface ApprovalLine {
  /** The line to show, or `null` to leave it as it is. */
  readonly output: string | null;
  /**
   * Whether an entry decided: `false` when nothing knows the line (a
   * missing string), `true` also for an entry that keeps it English.
   */
  readonly known: boolean;
}

const UNKNOWN: ApprovalLine = { output: null, known: false };

/**
 * What becomes of a detail line of the approval card as bb wrote it
 * (`raw`, its text node's data). A line of a known label is looked up as a
 * whole first: an exact entry decides (a user's entry that keeps it
 * English included). Then a data line
 * gets its label's translation with the value copied from `raw`, exactly
 * as written; a grant line is translated as a whole by a template of its
 * own label, the way it was before; any other line is not translated.
 */
export function translateApprovalLine(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null,
  labels: ApprovalLabels | null,
): ApprovalLine {
  const start = raw.length - raw.trimStart().length;
  const labelled = [...DATA_LINE_LABELS, ...GRANT_LINE_LABELS].some((label) => raw.startsWith(`${label}${SEPARATOR}`, start));
  // A line of no known label is a value (a command's folder): as written.
  if (!labelled) return UNKNOWN;
  const exact = resolveValue(dictionary, raw, null, null);
  if (exact.via === "exact" || exact.via === "punctuation") return { output: exact.output, known: true };
  for (const label of DATA_LINE_LABELS) {
    const prefix = `${label}${SEPARATOR}`;
    if (!raw.startsWith(prefix, start)) continue;
    const value = raw.slice(start + prefix.length);
    const translation = labels?.data.get(label);
    if (translation === undefined || value.trim().length === 0) return UNKNOWN;
    return { output: raw.slice(0, start) + translation.replace(VALUE, () => value), known: true };
  }
  for (const label of GRANT_LINE_LABELS) {
    if (!raw.startsWith(`${label}${SEPARATOR}`, start)) continue;
    const resolution = resolveValue(NO_ENTRIES, raw, templates, null);
    if (resolution.via === "template" && resolution.template?.startsWith(`${label}${SEPARATOR}`) === true) {
      return { output: resolution.output, known: true };
    }
    return UNKNOWN;
  }
  return UNKNOWN;
}

/** No dictionary: the templates alone. */
const NO_ENTRIES: Readonly<Record<string, string>> = Object.freeze({});

const toolLabels = new Set(BB_TOOL_LABELS);

/**
 * The kind of an approval card, read from its body (bb 0.52): a tool
 * call's ask, a command's preview, a list of detail lines (file changes or
 * a permission), or no body at all (any of the three, with nothing to
 * show).
 */
export type ApprovalKind = "tool" | "command" | "lines" | "empty";

/**
 * Whether `title`, exactly as bb wrote it, is bb's own title of an
 * approval card of `kind`: for a tool call one of the labels bb's
 * providers give a running tool, else `COMMAND_TITLE`, `FILE_CHANGE_TITLE`
 * or `PERMISSION_TITLE` as the kind allows. Anything else there is the
 * reason the provider gave.
 */
export function isBbApprovalTitle(title: string, kind: ApprovalKind): boolean {
  switch (kind) {
    case "tool":
      return toolLabels.has(title);
    case "command":
      return title === COMMAND_TITLE;
    case "lines":
      return title === FILE_CHANGE_TITLE || title === PERMISSION_TITLE;
    case "empty":
      return APPROVAL_TITLES.includes(title);
  }
}
