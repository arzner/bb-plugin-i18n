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
 *   "Copy the upgrade command"); one around a name that only this button
 *   holds, an entry of the place `update-action` with the names read from
 *   the action itself ("Retry {name} on {name2}": a provider's name and a
 *   machine's, "Update {name} to {name2}": a plugin's name and its version,
 *   `UPDATE_ACTION_SHAPES`); or one of bb's templates around a name ("Retry
 *   on {name} now", "Check {name}'s CLIs again", "Retry failed updates on
 *   {name}", "Retry {name} update to {name2}").
 *
 * The names stay as written, bb's " · " between the pieces too. A hint
 * with a piece that is none of these, or one the language lacks, stays
 * English whole, and so does an action whose names split two ways
 * ("Retry Codex on Studio on Mac") where the page does not tell the
 * machine. The button's visible tooltip ("Retry") and label ("Update")
 * are bb's words alone, read by their entries. No runtime imports but
 * name-hints.ts's reading of names and dom.ts, through which it reads the
 * page.
 */

import * as dom from "./dom.js";
import { readingsIn, type SlotRule } from "./name-hints.js";

/** The place of the entries for the actions around names that only this button holds. */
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

/** The machine's name in its row on the updates page (`os`: a button where the row opens, else a span). */
export const UPDATE_MACHINE_NAME = ":scope > div:first-child > span:first-child > span:last-child > :first-child";

/** A value of one line, its edges no space. */
const LINE: SlotRule = { pattern: /^\S(?:[^\n\r]*\S)?$/ };
/** A plugin's version as bb writes it ("1.4.0", "2.0.0-beta.1"). */
const VERSION: SlotRule = { pattern: /^v?\d+(?:\.\d+)+(?:[-+][0-9A-Za-z.+-]+)?$/ };

/**
 * bb's actions around names on this button (bb 0.52 SettingsView `is`,
 * `rs`, `ws`), with what each name may be and how the language says it:
 * by an entry of `UPDATE_ACTION_PLACE` (`place`: the actions that only
 * this button holds, entries every language has, a test) or by bb's
 * template of the same words (`template`). `machine`: the slot of the
 * machine's name, which the page tells.
 */
export const UPDATE_ACTION_SHAPES: readonly {
  readonly shape: string;
  readonly rules: readonly SlotRule[];
  readonly via: "place" | "template";
  readonly machine?: number;
}[] = [
  // A provider's CLI that failed to update on a machine (`rs`).
  { shape: "Retry {name} on {name2}", rules: [LINE, LINE], via: "place", machine: 1 },
  // A plugin's update (`ws`), and its retry.
  { shape: "Update {name} to {name2}", rules: [LINE, VERSION], via: "place" },
  { shape: "Retry {name} update to {name2}", rules: [LINE, VERSION], via: "template" },
  // A machine whose update of bb stalled, whose CLIs' status failed, whose
  // CLIs failed to update (`is`).
  { shape: "Retry on {name} now", rules: [LINE], via: "template", machine: 0 },
  { shape: "Check {name}'s CLIs again", rules: [LINE], via: "template", machine: 0 },
  { shape: "Retry failed updates on {name}", rules: [LINE], via: "template", machine: 0 },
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
 * The machine whose row on the updates page holds `element`, as the row
 * shows its name (bb's English), or `null` outside one.
 */
export function updateMachine(element: Element, english: (name: Element) => string): string | null {
  const row = dom.closest(element, "[data-updates-machine]");
  const name = row === null ? null : dom.querySelector(row, UPDATE_MACHINE_NAME);
  return name === null ? null : english(name);
}

/** How the language says the pieces. */
export interface UpdateHintWords {
  /** One of bb's words (a state, an action of its own) by its exact or context entry, or `null`. */
  readonly word: (english: string) => string | null;
  /** The entry of `UPDATE_ACTION_PLACE` for `english` around `names`, or `null`. */
  readonly hint: (english: string, names: readonly string[]) => string | null;
  /** bb's template for an action around a name (`UPDATE_ACTION_SHAPES`, `template`), or `null`. */
  readonly template: (english: string) => string | null;
}

/** An action read as one of `UPDATE_ACTION_SHAPES`. */
export interface UpdateAction {
  readonly shape: string;
  readonly via: "place" | "template";
  readonly names: readonly string[];
}

/**
 * `action` as one of `UPDATE_ACTION_SHAPES`, its names as it holds them,
 * or `null`: of the shapes that read it one way (or with the machine
 * `machine`, the row's, where the page tells it), the one with the most
 * words of bb's ("Retry failed updates on {name}" before "Retry {name} on
 * {name2}"); none, or two with as many words, is `null`.
 */
export function readUpdateAction(action: string, machine: string | null): UpdateAction | null {
  let best: UpdateAction | null = null;
  let bestWords = -1;
  let tied = false;
  for (const { shape, rules, via, machine: slot } of UPDATE_ACTION_SHAPES) {
    let readings = readingsIn(shape, action, rules, 8);
    if (slot !== undefined && machine !== null) readings = readings.filter((names) => names[slot] === machine);
    if (readings.length !== 1) continue;
    const words = shape.replace(/\{name\d*\}/g, "").length;
    if (words < bestWords) continue;
    tied = words === bestWords;
    if (!tied) {
      best = { shape, via, names: readings[0]! };
      bestWords = words;
    }
  }
  return tied ? null : best;
}

/**
 * `english`, a hint of `Fo`'s button, in the language's words: the state
 * and the action translated, the names as written; `null` where a piece is
 * none of bb's or the language lacks one (the hint stays as written).
 * `machine`: the name of the machine whose row holds the button.
 */
export function translateUpdateHint(english: string, words: UpdateHintWords, machine: string | null = null): string | null {
  const hint = readUpdateHint(english);
  if (hint === null) return null;
  const state = words.word(hint.state);
  if (state === null) return null;
  let action = words.word(hint.action);
  if (action === null) {
    const read = readUpdateAction(hint.action, machine);
    if (read === null) return null;
    action = read.via === "place" ? words.hint(hint.action, read.names) : words.template(hint.action);
  }
  return action === null ? null : `${state}${SEPARATOR}${action}`;
}
