/**
 * The snapshot of a bb release in dict/source/ and what the dictionaries
 * make of it, without the parser: `tools/extract-strings.mjs` (`npm run
 * strings`) writes the snapshot and checks a new one here, `npm run dict`
 * checks the committed one.
 *
 *   bb-app.jsonl             bb's strings, one per line: { en, where, as }
 *   bb-templates.jsonl       bb's label templates, one per line:
 *                            { shape, where, as } (#198)
 *   templates-excluded.json  the templates without a template on purpose,
 *                            in groups, each with the reason
 *
 * A label template is a template literal with substitutions that passes
 * the filters of a string (`` `${n} processors` ``). bb renders it as one
 * text node with variable content, which no exact key translates, so the
 * strings' snapshot leaves it out. Its shape is its text with `SLOT` for
 * each `${…}` ("{} processors"): the minified code does not tell what a
 * value is (a number, a name, a label), so the placeholder of a template
 * in `patterns.json` (`{n}`, `{name}`, `{label}`, `{message}`, `{list}`) is for its
 * author to choose.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** What stands for each `${…}` of a template literal in its shape. */
export const SLOT = "{}";

/** The file that lists the templates without a template on purpose. */
export const EXCLUSIONS_FILE = "dict/source/templates-excluded.json";

// ---------------------------------------------------------------------------
// Ranking
// ---------------------------------------------------------------------------

/**
 * Plugins that only plugin authors open. Their text stays English in every
 * language on purpose (#160): tier 4 is listed, not translated.
 */
const DEVELOPER_PLUGINS = new Set([
  "plugin-api-docs",
  "plugin-api-tester",
  "theme-preview",
]);

/**
 * Translation priority of a string or a template, by its most visible
 * source: 1 bb itself, 2 the interface of a built-in plugin or catalog
 * text, 3 text sent by a plugin server or host daemon, 4 developer-only
 * plugins (kept English, #160).
 */
export function tierOf(entry) {
  let best = 4;
  for (const where of entry.where) {
    const match = /^plugin:([^/]+)(?:\/(.+))?$/.exec(where);
    let tier;
    if (!match) tier = where === "marketplace" ? 2 : 1;
    else if (DEVELOPER_PLUGINS.has(match[1])) tier = 4;
    else tier = match[2] === undefined || match[2] === "app" ? 2 : 3;
    best = Math.min(best, tier);
  }
  return best;
}

/** The lines of a `.jsonl` snapshot, or `null` without the file. */
export function readJsonl(path) {
  if (!existsSync(path)) return null;
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line));
}

// ---------------------------------------------------------------------------
// The languages' templates
// ---------------------------------------------------------------------------

/**
 * The entities a dictionary's English may hold (the strings were extracted
 * from JSX: `Couldn&apos;t`), as build-dictionary.mjs decodes them.
 */
const ENTITIES = {
  "&apos;": "'",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&quot;": '"',
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
};

/** A dictionary's English as build-dictionary.mjs keys it: entities decoded, whitespace collapsed. */
export function normalizeKey(value) {
  return value
    .replace(
      /&(?:apos|rsquo|lsquo|quot|ldquo|rdquo|nbsp|mdash|ndash|hellip|amp|lt|gt);/g,
      (match) => ENTITIES[match],
    )
    .replace(/\s+/g, " ")
    .trim();
}

/** A language directory of dict/ (a BCP 47 tag, as in build-dictionary.mjs). */
const LANG = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;
/** A placeholder of a template, as src/patterns.ts reads it. */
const PLACEHOLDER = /\{[a-z][a-z0-9]*\}/;
/** The markers between the pieces of a row (src/rows.ts). */
const ROW_MARKER = /__BB_(?:NODE|FIXED)_[A-Z]__/;

/**
 * The shapes of a template's English: of each alternative (`|`), or of
 * each piece of a row (`row`), the ones with a placeholder, each
 * placeholder as `SLOT`, read like the dictionary build reads a key
 * (`normalizeKey`). "{n} processor|{n} processors" has "{} processor" and
 * "{} processors"; an alternative without a placeholder is an exact text,
 * no shape.
 */
export function shapesOf(en, { row = false } = {}) {
  const shapes = [];
  for (const alternative of en.split("|")) {
    for (const piece of row ? alternative.split(ROW_MARKER) : [alternative]) {
      if (!PLACEHOLDER.test(piece)) continue;
      shapes.push(normalizeKey(piece.replace(new RegExp(PLACEHOLDER.source, "g"), SLOT)));
    }
  }
  return shapes;
}

/** Whitespace collapsed, as the extractor writes a shape. */
const normalizeShape = (text) => text.replace(/\s+/g, " ").trim();

/**
 * The files of a language whose entries hold templates, and whether an
 * entry is a row of pieces. A template with an empty translation counts:
 * it keeps English on purpose, which is a decision about bb's template.
 */
const TEMPLATE_FILES = [
  ["patterns.json", false], // templates and name hints
  ["titles.json", false], // window titles
  ["rows.json", true], // a row's pieces
];

/** Every template shape of every language in `dictDir`. */
export function languageShapes(dictDir) {
  const shapes = new Set();
  const languages = readdirSync(dictDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && LANG.test(entry.name))
    .map((entry) => entry.name)
    .sort();
  for (const lang of languages) {
    for (const [file, row] of TEMPLATE_FILES) {
      const path = join(dictDir, lang, file);
      if (!existsSync(path)) continue;
      for (const entry of JSON.parse(readFileSync(path, "utf8"))) {
        if (typeof entry?.en !== "string") continue;
        for (const shape of shapesOf(entry.en, { row })) shapes.add(shape);
      }
    }
  }
  return shapes;
}

// ---------------------------------------------------------------------------
// Coverage
// ---------------------------------------------------------------------------

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A piece of a shape that ends in a letter: the slot after it may be a word's ending. */
const ENDS_IN_LETTER = /\p{L}$/u;

/**
 * What a slot right after a letter may stand for in a template of a
 * language: a placeholder, a plural ending ("s", "es") or nothing.
 */
const AFTER_LETTER = String.raw`(?:\{\}|e?s)?`;

/**
 * Whether a template of a language covers bb's template of this shape: one
 * with the same shape, each placeholder for a slot. A slot right after a
 * letter is often a plural ending (`` `${n} thread${n === 1 ? "" : "s"}
 * running` ``) or an optional part (`` `${p} warm worktrees${onHost}:
 * worktree of ${f}` ``), so it is covered by a placeholder, by "s" or "es"
 * or by nothing: "{n} thread running|{n} threads running" covers "{}
 * thread{} running", "{name} warm worktrees: worktree of {name2}" covers
 * "{} warm worktrees{}: worktree of {}". Other letters are another word:
 * "{n} processor|{n} processors" does not cover "{} process{}". Any other
 * slot wants a placeholder: a template whose words differ ("{n} not ready"
 * for "{} ready") is another label.
 */
export function isCovered(shape, shapes) {
  if (shapes.has(shape)) return true;
  const pieces = shape.split(SLOT);
  if (!pieces.slice(0, -1).some((piece) => ENDS_IN_LETTER.test(piece))) return false;
  let source = escapeRegExp(pieces[0]);
  for (let index = 1; index < pieces.length; index++) {
    source += ENDS_IN_LETTER.test(pieces[index - 1]) ? AFTER_LETTER : String.raw`\{\}`;
    source += escapeRegExp(pieces[index]);
  }
  const pattern = new RegExp(`^${source}$`, "u");
  for (const candidate of shapes) if (pattern.test(candidate)) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Exclusions
// ---------------------------------------------------------------------------

/**
 * The templates without a template on purpose
 * (dict/source/templates-excluded.json): groups `{ "why": "…", "shapes":
 * […] }`, the reason a sentence, the shapes sorted, each in one group only.
 * Returns each shape with its reason; a malformed file throws.
 */
export function readExclusions(path) {
  const excluded = new Map();
  if (!existsSync(path)) return excluded;
  const groups = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(groups)) throw new Error(`${path}: expected an array of groups`);
  groups.forEach((group, index) => {
    const at = `${path}: group ${index + 1}`;
    const fields = Object.keys(group ?? {}).sort().join(", ");
    if (fields !== "shapes, why") throw new Error(`${at}: expected the fields "why" and "shapes", got ${fields || "none"}`);
    if (typeof group.why !== "string" || group.why.trim().length === 0) throw new Error(`${at}: "why" must say why`);
    if (!Array.isArray(group.shapes) || group.shapes.length === 0) throw new Error(`${at}: "shapes" must list shapes`);
    group.shapes.forEach((shape, position) => {
      if (typeof shape !== "string" || !shape.includes(SLOT)) {
        throw new Error(`${at}: ${JSON.stringify(shape)} is no template's shape (no ${SLOT}); a string goes to dict/source/not-ui.json`);
      }
      if (shape !== normalizeShape(shape)) throw new Error(`${at}: ${JSON.stringify(shape)} has whitespace a shape never has`);
      const previous = group.shapes[position - 1];
      if (position > 0 && !(previous < shape)) {
        throw new Error(`${at}: ${JSON.stringify(shape)} is ${previous === shape ? "listed twice" : "out of order"}`);
      }
      if (excluded.has(shape)) throw new Error(`${at}: ${JSON.stringify(shape)} is in another group too`);
      excluded.set(shape, group.why);
    });
  });
  return excluded;
}

// ---------------------------------------------------------------------------
// The check
// ---------------------------------------------------------------------------

const byTierThenShape = (left, right) =>
  tierOf(left) - tierOf(right) || (left.shape < right.shape ? -1 : left.shape > right.shape ? 1 : 0);

/**
 * What the dictionaries make of bb's templates (`{ shape, where, as }`):
 * the ones a language's template covers, the ones excluded on purpose, and
 * `uncovered`, neither, ranked by tier: what a new bb release added that
 * nobody has looked at. Also the exclusions that no longer hold: a shape a
 * template covers now (`coveredExcluded`), and one this bb does not have
 * (`stale`, shapes).
 */
export function checkTemplates(templates, shapes, excluded) {
  const result = { covered: [], excluded: [], uncovered: [], coveredExcluded: [], stale: [] };
  for (const entry of templates) {
    const covered = isCovered(entry.shape, shapes);
    if (covered && excluded.has(entry.shape)) result.coveredExcluded.push(entry);
    if (covered) result.covered.push(entry);
    else if (excluded.has(entry.shape)) result.excluded.push(entry);
    else result.uncovered.push(entry);
  }
  result.uncovered.sort(byTierThenShape);
  const present = new Set(templates.map((entry) => entry.shape));
  result.stale = [...excluded.keys()].filter((shape) => !present.has(shape)).sort();
  return result;
}

/** One template in a list: its tier, its shape, where bb has it and as what. */
const listed = (entry) =>
  `  tier ${tierOf(entry)}  ${JSON.stringify(entry.shape)}  (${entry.where.join(", ")}; ${entry.as.join(", ")})`;

/** "1 … template", "2 … templates": `one` for one, `many` for more. */
const pick = (count, one, many) => (count === 1 ? one : many);

/**
 * What `npm run strings` and `npm run dict` print about bb's templates: a
 * line of counts, then a warning for each kind of problem with its list.
 * Warnings only: neither command fails on them (#198); the test of the
 * committed snapshot (snapshot.test.mjs) fails on each of them (#273).
 */
export function templateReport(check, version) {
  const total = check.covered.length + check.excluded.length + check.uncovered.length;
  const lines = [
    `templates of bb ${version}: ${total}, ${check.covered.length} with a template in a language, ` +
      `${check.excluded.length} excluded (${EXCLUSIONS_FILE}), ${check.uncovered.length} neither`,
  ];
  if (check.uncovered.length > 0) {
    lines.push(
      `warning: ${check.uncovered.length} of bb's templates ${pick(check.uncovered.length, "has", "have")} ` +
        `no template in any language and no exclusion. ` +
        `For each of tiers 1–3 that bb shows, add a template (dict/<lang>/patterns.json) or a row ` +
        `(rows.json) in every language and check again; add what still warns, and tier 4 (developer ` +
        `plugins, English on purpose), to ${EXCLUSIONS_FILE} with the reason:`,
      ...check.uncovered.map(listed),
    );
  }
  if (check.coveredExcluded.length > 0) {
    lines.push(
      `warning: ${check.coveredExcluded.length} excluded ${pick(check.coveredExcluded.length, "template has", "templates have")} ` +
        `a template in a language now; remove ${pick(check.coveredExcluded.length, "it", "them")} from ${EXCLUSIONS_FILE}:`,
      ...check.coveredExcluded.map(listed),
    );
  }
  if (check.stale.length > 0) {
    lines.push(
      `warning: ${check.stale.length} excluded ${pick(check.stale.length, "template is", "templates are")} ` +
        `not in bb ${version}; remove ${pick(check.stale.length, "it", "them")} from ${EXCLUSIONS_FILE}:`,
      ...check.stale.map((shape) => `  ${JSON.stringify(shape)}`),
    );
  }
  return lines;
}
