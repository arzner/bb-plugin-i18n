/**
 * Settings → Updates names each action button by bb's state and the action
 * in one hint (#437, bb 0.52 SettingsView `Fo`: `[Fr[state].label,
 * actionLabel].join(" · ")`, the `aria-label` of the button `Fo` draws or
 * of `Oo`'s icon button): "Failed · Retry the download", "Failed · Retry
 * Codex on Studio", "Update available · Update Tasks to 1.2.0". No entry
 * reads such a hint whole, and a template per combination would read every
 * state with every action, so the hint is read piece by piece, and only on
 * that button (translator.ts `updateHint`):
 *
 * - the state, one of bb's labels of an update's state (`UPDATE_STATES`,
 *   bb 0.52 `update-state` `n`), by its exact or context entry;
 * - the action: one of bb's own (an exact entry: "Retry the download",
 *   "Copy the upgrade command"), or one around names, an entry of the
 *   place `update-action` with the names read from the action itself
 *   (`UPDATE_ACTION_SHAPES`): "Retry {name} on {name2}" (a provider's name
 *   and a machine's), "Retry on {name} now", "Check {name}'s CLIs again",
 *   "Retry failed updates on {name}" (a machine's), "Update {name} to
 *   {name2}", "Retry {name} update to {name2}" (a plugin's name and its
 *   version).
 *
 * An action around names is read only in its row: a machine's (the
 * machine's name the row shows), a plugin's; bb's own rows hold none. A
 * version is a release or a commit's short sha. The names stay as
 * written, bb's " · " between the pieces too. A hint with a piece that is
 * none of these, or one the language lacks, stays English whole, and so
 * does an action whose names split two ways ("Retry Codex on Studio on
 * Mac") where the page does not tell the machine. The button's visible tooltip ("Retry") and label ("Update")
 * are bb's words alone, read by their entries. No runtime imports but
 * name-hints.ts's reading of names and dom.ts, through which it reads the
 * page.
 */

import * as dom from "./dom.js";
import { readingsIn, type SlotRule } from "./name-hints.js";

/** The place of the entries for the actions around names on this button. */
export const UPDATE_ACTION_PLACE = "update-action";

/** bb's labels of an update's state (bb 0.52 `update-state` `n`, `Fr` in SettingsView), the first piece of a hint. */
export const UPDATE_STATES: readonly string[] = [
  "Up to date",
  "In progress",
  "Update available",
  "Downloaded",
  "Not installed",
  "Update in terminal",
  "Latest unknown",
  "Failed",
  "Offline",
];

/** What joins the state and the action (`Fo`). */
const SEPARATOR = " \u00b7 ";

/**
 * `Fo`'s button on the updates page: in the span `Fo` draws around it,
 * on every domain of the page (`data-updates-domain`: bb, its machines,
 * the plugins, the phone's app).
 */
export const UPDATE_HINT_ELEMENT =
  '[data-updates-domain] span[class~="flex"][class~="min-w-0"][class~="items-center"][class~="gap-1.5"] > button[aria-label]';

/** The machine's name in its row on the updates page (`ss`: a button where the row opens, else a span). */
export const UPDATE_MACHINE_NAME = ":scope > div:first-child > span:first-child > span:last-child > :first-child";

/** A value of one line, its edges no space. */
const LINE: SlotRule = { pattern: /^\S(?:[^\n\r]*\S)?$/ };
/**
 * A plugin's version as bb writes it in an update's label: a release
 * ("1.4.0", "2.0.0-beta.1"), or for a plugin that follows a git branch the
 * commit's short sha ("abc1234", the server's `gitResolvedVersion`), as
 * name-hints.ts's `release` reads it.
 */
const RELEASE: SlotRule = { pattern: /^v?\d+(?:\.\d+)+(?:[-+][0-9A-Za-z.+-]+)?$|^[0-9a-f]{7}$/ };

/** The kind of row an action's button stands in: a machine's (`ss`, its status `is`, `rs` in its detail) or a plugin's (`ws`). */
export type UpdateRow = "machine" | "plugin";

/**
 * bb's actions around names on this button (bb 0.52 SettingsView `is`,
 * `rs`, `ws`), the row each stands in, with what each name may be: each
 * an entry of `UPDATE_ACTION_PLACE` every language has (a test), read with
 * the names the shape found, so that no other template's words read them
 * otherwise ("Retry on Studio update to beta now" of a machine "Studio
 * update to beta"). `machine`: the slot of the machine's name, which the
 * row tells.
 */
export const UPDATE_ACTION_SHAPES: readonly {
  readonly shape: string;
  readonly row: UpdateRow;
  readonly rules: readonly SlotRule[];
  readonly machine?: number;
}[] = [
  // A provider's CLI that failed to update on a machine (`rs`).
  { shape: "Retry {name} on {name2}", row: "machine", rules: [LINE, LINE], machine: 1 },
  // A machine whose update of bb stalled, whose CLIs' status failed, whose
  // CLIs failed to update (`is`).
  { shape: "Retry on {name} now", row: "machine", rules: [LINE], machine: 0 },
  { shape: "Check {name}'s CLIs again", row: "machine", rules: [LINE], machine: 0 },
  { shape: "Retry failed updates on {name}", row: "machine", rules: [LINE], machine: 0 },
  // A plugin's update (`ws`), and its retry.
  { shape: "Update {name} to {name2}", row: "plugin", rules: [LINE, RELEASE] },
  { shape: "Retry {name} update to {name2}", row: "plugin", rules: [LINE, RELEASE] },
];

/** The hint's shape in words, for `bb i18n translate`. */
export const UPDATE_HINT_SHAPE = "an action's screen-reader label on Settings → Updates, \"<state> · <action>\"";

/** A hint read into its pieces. */
export interface UpdateHint {
  readonly state: string;
  readonly action: string;
}

/** `english` as bb's state and the action after it, or `null`. */
export function readUpdateHint(english: string): UpdateHint | null {
  const at = english.indexOf(SEPARATOR);
  if (at <= 0) return null;
  const state = english.slice(0, at);
  const action = english.slice(at + SEPARATOR.length);
  if (!UPDATE_STATES.includes(state) || !LINE.pattern!.test(action)) return null;
  return { state, action };
}

/**
 * Whether `english` has the words of such a hint, without the page: the
 * cheap check before an element is looked at, and the reason to read a
 * hint of ours again where bb moves it.
 */
export function mayBeUpdateHint(english: string): boolean {
  return english.includes(SEPARATOR) && readUpdateHint(english) !== null;
}

/** Whether `english`, the `aria-label` of `element`, is such a hint on its button. */
export function isUpdateHint(element: Element, english: string): boolean {
  // Any element with a hint, read through its prototypes (dom.ts).
  return mayBeUpdateHint(english) && dom.matches(element, UPDATE_HINT_ELEMENT);
}

/**
 * Where the button `element` stands: in a machine's row (`row`
 * "machine", the machine's name as the row shows it, bb's English, by
 * `english`), in a plugin's row ("plugin"), or in neither (bb's own rows,
 * the phone's app: only bb's own actions there), `null`.
 */
export function updateRowOf(element: Element, english: (name: Element) => string): UpdateScope {
  const machine = dom.closest(element, "[data-updates-machine]");
  if (machine !== null) {
    const name = dom.querySelector(machine, UPDATE_MACHINE_NAME);
    return { row: "machine", machine: name === null ? null : english(name) };
  }
  return { row: dom.closest(element, "[data-plugin-update-row]") === null ? null : "plugin", machine: null };
}

/**
 * Where an action is read (`updateRowOf`): its row's kind (`null`: no
 * row of names) and the machine's name its row shows. Without the page
 * (`bb i18n translate`) every row is possible (`ANY_ROW`).
 */
export interface UpdateScope {
  readonly row: UpdateRow | null | "any";
  readonly machine: string | null;
}

/** Every row, the machine unknown: the CLI's reading, without the page. */
export const ANY_ROW: UpdateScope = { row: "any", machine: null };

/** How the language says the pieces. */
export interface UpdateHintWords {
  /** One of bb's words (a state, an action of its own) by its exact or context entry, or `null`. */
  readonly word: (english: string) => string | null;
  /** The entry of `UPDATE_ACTION_PLACE` for `english` around `names`, or `null`. */
  readonly hint: (english: string, names: readonly string[]) => string | null;
}

/** An action read as one of `UPDATE_ACTION_SHAPES`. */
export interface UpdateAction {
  readonly shape: string;
  readonly names: readonly string[];
}

/**
 * `action` as one of `UPDATE_ACTION_SHAPES` of its row (`scope`), its
 * names as it holds them, or `null`: of the shapes that read it one way
 * (with the machine the row shows, where it shows one), the one with the
 * most words of bb's ("Retry failed updates on {name}" before "Retry
 * {name} on {name2}"); none, or two with as many words, is `null`.
 */
export function readUpdateAction(action: string, scope: UpdateScope): UpdateAction | null {
  if (scope.row === null) return null;
  let best: UpdateAction | null = null;
  let bestWords = -1;
  let tied = false;
  for (const { shape, row, rules, machine: slot } of UPDATE_ACTION_SHAPES) {
    if (scope.row !== "any" && row !== scope.row) continue;
    // With the machine the row shows, every split is weighed against it (a
    // name holds bb's words as often as it likes); without, two splits are
    // one too many.
    const told = slot !== undefined && scope.machine !== null;
    let readings = readingsIn(shape, action, rules, told ? Infinity : 2);
    if (told) readings = readings.filter((names) => names[slot] === scope.machine);
    if (readings.length !== 1) continue;
    const words = shape.replace(/\{name\d*\}/g, "").length;
    if (words < bestWords) continue;
    tied = words === bestWords;
    if (!tied) {
      best = { shape, names: readings[0]! };
      bestWords = words;
    }
  }
  return tied ? null : best;
}

/**
 * `english`, a hint of `Fo`'s button, in the language's words: the state
 * and the action translated, the names as written; `null` where a piece is
 * none of bb's or the language lacks one (the hint stays as written).
 * `scope`: the row the button stands in (`updateRowOf`).
 */
export function translateUpdateHint(english: string, words: UpdateHintWords, scope: UpdateScope): string | null {
  const hint = readUpdateHint(english);
  if (hint === null) return null;
  const state = words.word(hint.state);
  if (state === null) return null;
  let action = words.word(hint.action);
  if (action === null) {
    const read = readUpdateAction(hint.action, scope);
    if (read === null) return null;
    action = words.hint(hint.action, read.names);
  }
  return action === null ? null : `${state}${SEPARATOR}${action}`;
}
