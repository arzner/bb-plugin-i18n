/**
 * GitHub PR Status's labels that join a pull request's number, title or
 * branches with bb's words of its state, by ", " or by line breaks (#404,
 * bb 0.52 `plugin:github-pr-status/app`). A template per combination would
 * be dozens per language and would still read a free branch name, so such
 * a label is read piece by piece, and only on the plugin's elements that
 * bb writes it on (translator.ts `pullRequestLabel`):
 *
 * - `badge`: the `aria-label` of the status icon in a thread's row (`Gs`,
 *   `span[role="img"][data-pull-request-badge]`), "Pull request #12, open,
 *   checks failing": the number, then the state lowercased, the attention
 *   label of tone "action" lowercased, the checks (bb drops a repeated
 *   piece, `new Set`);
 * - `link`: the `aria-label` of the badge's link in the composer (`Ss`) and
 *   of the thread's info row (`Ds`), "Pull request 12: Open, Conflicts with
 *   main, auto-merge on": the number, then `O`;
 * - `row`: the `title` of a pull request's row in a thread's menu, card and
 *   info section (`Ce`), one line each: "#12 <title>", "<head> → <base>",
 *   "Worktree <tag>" where the environment has one, then `O`;
 * - `card`: the `title` of the one pull request's row of a thread's card
 *   (`Is`, `[data-thread-context-card-row]`), "<title> (Open, Checks
 *   failing)": the title as written, bb's parentheses, `O` inside them,
 *   read only where one " (" splits the title from an `O` (a title or a
 *   branch may hold brackets: "Fix (Draft)", "feat(x)");
 * - `states`: `O` alone, "Open, Checks failing": the first text of the
 *   second line of the icon's tooltip (`Gs`, before " · 3 passed", a text
 *   of its own) and the `title` of the icon inside the badge's link (`xo`).
 * - `chip`: the state after the number in the badge's link in the
 *   composer (`Qt` in `Ss`, #434) and in the one pull request's row of a
 *   thread's card (`Qt` in `Is`, the SDK's `ThreadContextCardRow`), " ·
 *   Draft", " · Merged" or " · Closed": the last text of `Qt`'s
 *   `span.min-w-0.truncate`, after "PR #" and the number (texts of their
 *   own, bb's English "PR #" also where the user's own entry translates
 *   it); bb writes no " · Open" there. The state by its word, bb's " · "
 *   before it kept.
 *
 * `O` joins the state ("Open", "Draft", "Merged", "Closed"), the attention
 * label (`z`) and "auto-merge on" with ", ". No piece of bb's holds ", "
 * and a branch name holds no space (git's rules for a ref's name), so the
 * split is one way; a GitHub title is one line, so the row splits at its
 * line breaks, and its title and branches stay as written, never split.
 * Each piece is one of bb's words (`PULL_REQUEST_WORDS`, by its exact or
 * context entry: "Open" there is the state, a `plugin` context entry), or
 * an attention label around the base branch, by a name hint with the
 * branch as written ("Conflicts with {name}", "Behind {name}": the table
 * place `pull-request-status`, the same labels the plugin shows on their
 * own; lowercased, "conflicts with {name}", "behind {name}", the place
 * `pull-request-label`). The heads around the pieces are entries of
 * `pull-request-label` too ("Pull request #{name}, {label}", "Pull request
 * {name}: {label}", "Worktree {name}"). A label with a piece that is none
 * of these, or one that the language does not translate, stays English
 * whole. The plugin is the nearest `data-bb-plugin` around the element:
 * another plugin's part inside it is that plugin's. No runtime imports but
 * patterns.ts's list join and dom.ts, through which it reads the page.
 */

import * as dom from "./dom.js";
import { joinListItems } from "./patterns.js";

/** The plugin's id (`data-bb-plugin`) on the root of its slots and of its tooltips and menus. */
export const PULL_REQUEST_PLUGIN = "bb--github-pr-status";

/** The kinds of the plugin's joined labels. */
export type PullRequestLabelKind = "badge" | "link" | "row" | "card" | "states" | "chip";

/** What holds a joined label: a hint, or a text (the first child of its element). */
export type PullRequestLabelHolder = "aria-label" | "title" | "text";

/** The status icon in a thread's row (`Gs`), its `aria-label`. */
const BADGE_ELEMENT = 'span[role="img"][data-pull-request-badge]';
/** The badge's link (`Ss`) and the info row's (`Ds`), their `aria-label`. */
const LINK_ELEMENT = "a[href][aria-label]";
/** The icon inside the badge's link (`xo`), its `title`: by the link's structure, never its words (ours by then). */
const LINK_ICON_ELEMENT = "a[href][aria-label] > span[title]:first-child";
/** A row of a thread's card (the SDK's `ThreadContextCardRow`: `Is`, `Ls`), its `title`. */
const CARD_ROW_ELEMENT = "[data-thread-context-card-row][title]";
/** The elements bb gives a row's tooltip (`Ce`): a menu's item (`Ns`), a card's row (`Ls`), a section's link (`qs`). */
const ROW_ELEMENT = `[role="menuitem"][title], ${CARD_ROW_ELEMENT}, li > a[href][title]`;
/** The second line of the status icon's tooltip (`Gs`), its first text. */
const TOOLTIP_STATES_ELEMENT = 'div[class~="text-primary-foreground/75"]';
/** The number and the state in the badge's link (`Qt` in `Ss`) and in a card's row (`Qt` in `Is`), its last text. */
const CHIP_ELEMENT =
  'a[href][aria-label] > span[class~="min-w-0"][class~="truncate"], ' +
  '[data-thread-context-card-row] span[class~="flex"][class~="min-w-0"][class~="items-center"] > span[class~="min-w-0"][class~="truncate"]';
/** The chip's first text, before the number (`Qt`). */
const CHIP_LEAD = "PR #";
/** The chip's state after the number, bb's " · " before it (`Qt`: " · Draft"). */
const CHIP_STATE = /^ ?\u00b7 (Draft|Merged|Closed)$/;

/**
 * The kind of `english`, a hint or a text of `element` (a text: its first
 * child, `first`), where the element is the plugin's and the kind's
 * (`PULL_REQUEST_PLUGIN` the nearest `data-bb-plugin`), or `null`. The
 * words alone are checked first (`mayBePullRequestLabel`).
 */
export function pullRequestLabelKind(
  element: Element,
  holder: PullRequestLabelHolder,
  english: string,
  first = true,
  englishOf: (text: Text) => string = (text) => text.data,
): PullRequestLabelKind | null {
  if (!mayBePullRequestLabel(english)) return null;
  // Any element of a walk or a text's parent: read through its prototypes
  // (dom.ts, a form's controls may hide its members).
  const plugin = dom.closest(element, "[data-bb-plugin]");
  if (plugin === null || dom.attribute(plugin, "data-bb-plugin") !== PULL_REQUEST_PLUGIN) return null;
  switch (holder) {
    case "aria-label":
      return dom.matches(element, BADGE_ELEMENT) ? "badge" : dom.matches(element, LINK_ELEMENT) ? "link" : null;
    case "title":
      if (dom.matches(element, LINK_ICON_ELEMENT)) return "states";
      if (english.includes("\n")) return dom.matches(element, ROW_ELEMENT) ? "row" : null;
      return dom.matches(element, CARD_ROW_ELEMENT) ? "card" : null;
    case "text":
      if (first) return dom.matches(element, TOOLTIP_STATES_ELEMENT) ? "states" : null;
      return CHIP_STATE.test(english) && dom.matches(element, CHIP_ELEMENT) && chipLead(element, englishOf) ? "chip" : null;
  }
}

/**
 * Whether the chip `element` (`CHIP_ELEMENT`) starts with bb's "PR #", a
 * text of its own, read as bb wrote it (`englishOf`: a translation of ours
 * as its English).
 */
function chipLead(element: Element, englishOf: (text: Text) => string): boolean {
  // A text's parent: its first child may be anything (`dom`).
  const lead = dom.firstChild(element);
  return lead !== null && dom.isText(lead) && englishOf(lead) === CHIP_LEAD;
}

/** A pull request's state (`Y`), the first piece of `O`. */
const STATES = ["Open", "Draft", "Merged", "Closed"] as const;
/** bb's attention labels without a branch (`z`, `ns`, `ts`), the second piece of `O`. */
const ATTENTION = [
  "Checks failing",
  "Checks running",
  "Checks passing",
  "No checks",
  "Checks unknown",
  "Changes requested",
  "Blocked by rules",
  "Review required",
  "Review requested",
  "Queued to merge",
  "Ready to merge",
] as const;
/** `O`'s last piece: an open pull request that merges on its own. */
const AUTO_MERGE = "auto-merge on";
/** The status icon's state, lowercased (`Gs`). */
const BADGE_STATES = ["open", "draft", "merged", "closed"] as const;
/** The status icon's attention labels of tone "action", lowercased, without a branch. */
const BADGE_ATTENTION = ["checks failing", "changes requested", "blocked by rules"] as const;
/** The status icon's checks (`Bs`), the last piece. */
const BADGE_CHECKS = ["checks passing", "checks failing", "checks running"] as const;

/**
 * bb's words of the plugin that a joined label holds as pieces of their
 * own, each read by its exact or context entry: every language translates
 * each (a test).
 */
export const PULL_REQUEST_WORDS: readonly string[] = [
  ...new Set<string>([...STATES, ...ATTENTION, AUTO_MERGE, ...BADGE_STATES, ...BADGE_ATTENTION, ...BADGE_CHECKS]),
];

/** The name hint place of the heads and of the status icon's attention labels around a branch. */
export const PULL_REQUEST_PLACE = "pull-request-label";

/** An attention label around the base branch: the shape, and the place of its entries. */
interface BranchShape {
  readonly shape: string;
  readonly place: "pull-request-status" | typeof PULL_REQUEST_PLACE;
}

const SLOT = "{name}";

/** `O`'s attention labels around the base branch, the table place's (name-hints.ts `LABEL_PLACES`). */
const BRANCH_SHAPES: readonly BranchShape[] = [
  { shape: "Conflicts with {name}", place: "pull-request-status" },
  { shape: "Behind {name}", place: "pull-request-status" },
];
/** The status icon's, lowercased with the branch (`l.label.toLowerCase()`). */
const BADGE_BRANCH_SHAPES: readonly BranchShape[] = [
  { shape: "conflicts with {name}", place: PULL_REQUEST_PLACE },
  { shape: "behind {name}", place: PULL_REQUEST_PLACE },
];

/** The heads of the place `pull-request-label`, and the row's worktree line. */
export const PULL_REQUEST_HEADS = {
  badge: "Pull request #{name}, {label}",
  link: "Pull request {name}: {label}",
  worktree: "Worktree {name}",
} as const;

/** The entries of the place `pull-request-label` every language has (a test). */
export const PULL_REQUEST_PLACE_ENTRIES: readonly string[] = [
  PULL_REQUEST_HEADS.badge,
  PULL_REQUEST_HEADS.link,
  PULL_REQUEST_HEADS.worktree,
  ...BADGE_BRANCH_SHAPES.map((branch) => branch.shape),
];

/** One piece of a joined label: one of bb's words, or an attention label around a branch. */
export type PullRequestPiece =
  | { readonly word: string }
  | { readonly shape: string; readonly place: BranchShape["place"]; readonly english: string; readonly name: string };

/** The piece `english` as one of `shapes` around a branch name (no whitespace), or `null`. */
function branchPiece(english: string, shapes: readonly BranchShape[]): PullRequestPiece | null {
  for (const { shape, place } of shapes) {
    const lead = shape.slice(0, -SLOT.length);
    if (!english.startsWith(lead)) continue;
    const name = english.slice(lead.length);
    if (name.length > 0 && !/\s/.test(name)) return { shape, place, english, name };
  }
  return null;
}

/**
 * The pieces of `value`, `O` (`badge` false: "Open, Conflicts with main,
 * auto-merge on") or the status icon's states after its number (`badge`
 * true: "open, checks failing"), in bb's order, each one of bb's; `null`
 * for any other text.
 */
export function readPullRequestStates(value: string, badge: boolean): readonly PullRequestPiece[] | null {
  const parts = value.split(", ");
  if (parts.length > 3) return null;
  const [state, ...rest] = parts;
  if (!(badge ? (BADGE_STATES as readonly string[]) : STATES).includes(state!)) return null;
  const pieces: PullRequestPiece[] = [{ word: state! }];
  const words = (badge ? BADGE_ATTENTION : ATTENTION) as readonly string[];
  const last = (badge ? BADGE_CHECKS : [AUTO_MERGE]) as readonly string[];
  let index = 0;
  const attention = rest[index];
  if (attention !== undefined && !(last.includes(attention) && index === rest.length - 1)) {
    const piece = words.includes(attention) ? { word: attention } : branchPiece(attention, badge ? BADGE_BRANCH_SHAPES : BRANCH_SHAPES);
    if (piece === null) return null;
    pieces.push(piece);
    index += 1;
  }
  const end = rest[index];
  if (end !== undefined) {
    if (!last.includes(end)) return null;
    pieces.push({ word: end });
    index += 1;
  }
  return index === rest.length ? pieces : null;
}

/** How the language says the pieces: bb's words, and the name hints around a branch, a number or a worktree. */
export interface PullRequestWords {
  /** One of bb's words of the plugin (`PULL_REQUEST_WORDS`) in the language's words, or `null`. */
  readonly word: (english: string) => string | null;
  /** The name hint of `place` for `english` around `name` (a `{label}` given by `label`), or `null`. */
  readonly hint: (place: string, english: string, name: string, label?: (value: string) => string | null) => string | null;
}

/** `value` (see `readPullRequestStates`) in the language's words, its pieces joined as the language writes a list; `null`: as written. */
export function translatePullRequestStates(value: string, badge: boolean, words: PullRequestWords): string | null {
  const pieces = readPullRequestStates(value, badge);
  if (pieces === null) return null;
  const translated: string[] = [];
  for (const piece of pieces) {
    const text = "word" in piece ? words.word(piece.word) : words.hint(piece.place, piece.english, piece.name);
    if (text === null) return null;
    translated.push(text);
  }
  return joinListItems(translated);
}

/** "Pull request #12, …": the status icon's number. */
const BADGE_HEAD = /^Pull request #(\d+), /;
/** "Pull request 12: …": the link's number. */
const LINK_HEAD = /^Pull request (\d+): /;
/** A row's first line, "#12 <title>". */
const ROW_TITLE = /^#\d+ /;
/** The row's line of the branches, "<head> → <base>". */
const ROW_BRANCHES = " \u2192 ";
/** The row's line of the worktree, "Worktree <tag>". */
const ROW_WORKTREE = "Worktree ";

/** A state in brackets where a card's title ends: " (Open, …)". */
const CARD_STATES = / \((?:Open|Draft|Merged|Closed)[,)]/;

/**
 * Whether `english` has the words of one of the plugin's joined labels,
 * without the page: the cheap check before an element is looked at, and
 * the reason to read a hint of ours again where bb moves it. A lone state
 * ("Open") is none: its context or exact entry reads it.
 */
export function mayBePullRequestLabel(english: string): boolean {
  if (english.startsWith("Pull request ")) return true;
  if (english.includes("\u00b7 ") && CHIP_STATE.test(english)) return true;
  if (english.startsWith("#") && english.includes("\n")) return true;
  if (english.endsWith(")") && CARD_STATES.test(english)) return true;
  const comma = english.indexOf(", ");
  return comma > 0 && (STATES as readonly string[]).includes(english.slice(0, comma));
}

/**
 * A card's title, "<title> (<O>)": the title and `O`, where exactly one
 * " (" splits it so; `null` where none does, or several.
 */
export function readCardTitle(english: string): { readonly title: string; readonly states: string } | null {
  if (!english.endsWith(")")) return null;
  let found: { readonly title: string; readonly states: string } | null = null;
  for (let at = english.indexOf(" ("); at !== -1; at = english.indexOf(" (", at + 1)) {
    const states = english.slice(at + 2, -1);
    if (readPullRequestStates(states, false) === null) continue;
    if (found !== null) return null;
    found = { title: english.slice(0, at), states };
  }
  return found;
}

/**
 * `english`, a joined label of `kind`, in the language's words: the
 * number, the title, the branches and the worktree as written, bb's pieces
 * translated; `null` where a piece is none of bb's or the language lacks
 * one (the label stays as written, whole).
 */
export function translatePullRequestLabel(kind: PullRequestLabelKind, english: string, words: PullRequestWords): string | null {
  switch (kind) {
    case "badge":
    case "link": {
      const number = (kind === "badge" ? BADGE_HEAD : LINK_HEAD).exec(english)?.[1];
      if (number === undefined) return null;
      return words.hint(PULL_REQUEST_PLACE, english, number, (value) => translatePullRequestStates(value, kind === "badge", words));
    }
    case "row": {
      const lines = english.split("\n");
      if (lines.length < 3 || lines.length > 4) return null;
      const [title, branches] = lines as [string, string];
      if (!ROW_TITLE.test(title) || !branches.includes(ROW_BRANCHES)) return null;
      const translated = [title, branches];
      if (lines.length === 4) {
        const worktree = lines[2]!;
        const tag = worktree.slice(ROW_WORKTREE.length);
        if (!worktree.startsWith(ROW_WORKTREE) || tag.trim().length === 0) return null;
        const line = words.hint(PULL_REQUEST_PLACE, worktree, tag);
        if (line === null) return null;
        translated.push(line);
      }
      const states = translatePullRequestStates(lines[lines.length - 1]!, false, words);
      if (states === null) return null;
      translated.push(states);
      return translated.join("\n");
    }
    case "card": {
      const card = readCardTitle(english);
      const states = card === null ? null : translatePullRequestStates(card.states, false, words);
      return states === null ? null : `${card!.title} (${states})`;
    }
    case "states":
      return translatePullRequestStates(english, false, words);
    case "chip": {
      const state = CHIP_STATE.exec(english)?.[1];
      const word = state === undefined ? null : words.word(state);
      return word === null ? null : english.slice(0, -state!.length) + word;
    }
  }
}

/** Each kind's shape in words, for `bb i18n translate`. */
export const PULL_REQUEST_LABEL_SHAPES: Readonly<Record<PullRequestLabelKind, string>> = {
  badge: "the status icon's screen-reader label, \"Pull request #<number>, <states>\"",
  link: "the badge's link's screen-reader label, \"Pull request <number>: <states>\"",
  row: "a row's tooltip, \"#<number> <title>⏎<head> → <base>⏎[Worktree <tag>⏎]<states>\"",
  card: "a card's row's tooltip, \"<title> (<states>)\"",
  states: "the states alone, \"<state>, <attention>, auto-merge on\" (the icon's tooltip)",
  chip: "the state after the number in the composer's chip, \" · <state>\"",
};

/**
 * The kinds whose words `english` has, without the page (`bb i18n
 * translate`, which has no element to tell them apart), and what each
 * keeps as written: the number, the title and branches, the worktree.
 */
export function pullRequestReadingsOf(english: string): readonly { readonly kind: PullRequestLabelKind; readonly kept: readonly string[] }[] {
  const readings: { readonly kind: PullRequestLabelKind; readonly kept: readonly string[] }[] = [];
  /** The base branches the states name, as written. */
  const branches = (value: string, badge: boolean): readonly string[] =>
    (readPullRequestStates(value, badge) ?? []).flatMap((piece) => ("name" in piece ? [piece.name] : []));
  const badge = BADGE_HEAD.exec(english);
  if (badge !== null) readings.push({ kind: "badge", kept: [badge[1]!, ...branches(english.slice(badge[0].length), true)] });
  const link = LINK_HEAD.exec(english);
  if (link !== null) readings.push({ kind: "link", kept: [link[1]!, ...branches(english.slice(link[0].length), false)] });
  if (english.startsWith("#") && english.includes("\n")) {
    const lines = english.split("\n");
    readings.push({
      kind: "row",
      kept: [...lines.slice(0, 2), ...(lines.length === 4 ? [lines[2]!.slice(ROW_WORKTREE.length)] : []), ...branches(lines[lines.length - 1]!, false)],
    });
  }
  const card = readCardTitle(english);
  if (card !== null) readings.push({ kind: "card", kept: [card.title, ...branches(card.states, false)] });
  // A lone state is none: its context or exact entry reads it.
  if (english.includes(", ") && readPullRequestStates(english, false) !== null) readings.push({ kind: "states", kept: branches(english, false) });
  if (CHIP_STATE.test(english)) readings.push({ kind: "chip", kept: [] });
  return readings;
}
