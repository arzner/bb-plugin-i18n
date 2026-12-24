#!/usr/bin/env node
/**
 * Extracts candidate interface strings from a bb release.
 *
 * bb ships to npm as `bb-app` (MIT). Its frontend chunks and the bundles of
 * its built-in plugins (each entry and the shared chunks it imports) contain
 * every English label as a string literal. This tool parses those bundles,
 * keeps literals that look like interface text, and writes a sorted snapshot
 * that is committed to the repository:
 *
 *   dict/source/bb-app.jsonl        one candidate per line: { en, where, as }
 *   dict/source/bb-templates.jsonl  one label template per line: { shape,
 *                                   where, as }, a template literal with
 *                                   substitutions under the same filters,
 *                                   each `${…}` as `{}` (tools/snapshot.mjs)
 *   dict/source/bb-lines.jsonl      one line an app splits into pieces per
 *                                   line: { children, where }, its texts,
 *                                   values and inline elements in order
 *                                   (tools/split-lines.mjs); the test
 *                                   src/split-lines.test.ts reads them
 *   dict/source/meta.json           the bb-app version the snapshot was
 *                                   taken from
 *
 * Diffing two snapshots shows what a bb release added or removed, which is
 * what translators need. The snapshot is a superset: it also holds literals
 * that never reach the screen (log lines, internal ids that look like words).
 * Those are simply never translated. A template is listed apart, never
 * among the strings: every reader of bb-app.jsonl takes a line for an exact
 * string. The tool warns about a template that no language's template
 * covers and dict/source/templates-excluded.json does not exclude
 * (`checkTemplates`).
 *
 * Usage:
 *   node tools/extract-strings.mjs [--version <v> | --bb-app <dir>] [--write]
 *                                  [--todo <lang> [--out <file>]]
 *
 *   --version <v>   download bb-app@<v> from npm (default: latest)
 *   --bb-app <dir>  use an unpacked or installed bb-app package instead
 *   --write         update dict/source/ with the new snapshot
 *   --todo <lang>   write candidates that <lang> neither translates nor
 *                   excludes, with their context, to --out (default stdout)
 */

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import ts from "typescript";

import { lineKey, linesOf } from "./split-lines.mjs";
import {
  checkTemplates,
  EXCLUSIONS_FILE,
  languageShapes,
  normalizeKey,
  readExclusions,
  readJsonl,
  SLOT,
  templateReport,
  tierOf,
} from "./snapshot.mjs";

/** The repository: its dict/ holds the dictionaries and the snapshot. */
const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Which literals count as interface text
// ---------------------------------------------------------------------------

/** Properties whose string value is never shown as text. */
const NON_TEXT_PROPS = new Set([
  "className",
  "class",
  "style",
  "href",
  "src",
  "srcSet",
  "to",
  "path",
  "pathname",
  "url",
  "id",
  "key",
  "queryKey",
  "mutationKey",
  "role",
  "type",
  "variant",
  "size",
  "side",
  "align",
  "orientation",
  "mode",
  "kind",
  "status",
  "state",
  "method",
  "icon",
  "iconName",
  "color",
  "d",
  "fill",
  "stroke",
  "viewBox",
  "xmlns",
  "displayName",
  "testId",
  "data-testid",
  "data-slot",
  "data-state",
  "autoComplete",
  "inputMode",
  "enterKeyHint",
  "target",
  "rel",
  "accept",
  "event",
  "channel",
  "command",
  "shortcut",
  "hotkey",
  "keys",
  "format",
  "language",
  "lang",
  "locale",
  "mimeType",
  "contentType",
  "encoding",
  "pattern",
  "regex",
  "schema",
  "scope",
  "slot",
  "name",
  // Inline styles and other machine-facing values.
  "background",
  "backgroundColor",
  "gridTemplateColumns",
  "transform",
  "transition",
  "width",
  "height",
  "keywords",
  "capability",
  "glyph",
  "apiSymbols",
  "slotKind",
]);

/**
 * `name` is mostly an identifier, but plugin manifests and settings use it for
 * a display name. Those cases come in through the manifest reader below, and
 * a model provider's display name in a plugin's server through
 * `isProviderName`.
 */

/**
 * The longest literal read as text. bb harness's description of idle
 * compaction is 437 characters (bb 0.52, #338); a whole Markdown document
 * is dropped by the paragraph rule of `looksLikeText`, not by this limit.
 */
export const MAX_LENGTH = 600;

/**
 * The longest agent tool's description read (`isToolDescriptionText`,
 * #342). Only that rule reads past `MAX_LENGTH`: bb 0.52's longest is
 * ask-user-question's (1328 characters with its line breaks), then
 * workflows' `bb_workflow_run` (694).
 */
export const MAX_TOOL_DESCRIPTION_LENGTH = 1400;

/**
 * SVG path data, an icon drawn in code (bb 0.52's marks of a machine's
 * operating system, "M0 0h11.377v11.372H0zM12.623 0H24…", #355): a moveto
 * and a number first, then nothing but path commands and numbers, every
 * command but a closepath followed by a number, an `e` only as a number's
 * exponent (`1e-5`), and one command that draws. "M1 Mac", "M1 Pro v2" or
 * "M1 EC2" is no path. Takes text with its whitespace collapsed.
 */
export function isSvgPath(text) {
  return (
    /^[Mm] ?[-+.\d]/.test(text) &&
    /^[-+.,\d eEMmLlHhVvCcSsQqTtAaZz]+$/.test(text) &&
    !/[MLHVCSQTA](?! ?[-+.\d])/i.test(text) &&
    !/(?<![\d.])e|e(?![-+]?\d)/i.test(text) &&
    /[LHVCSQTAZ]/i.test(text)
  );
}

/** Does this literal read like something a person sees on screen? */
export function looksLikeText(raw) {
  if (raw.length < 2 || raw.length > MAX_LENGTH) return false;
  // Release notes and other multi-paragraph Markdown are content, and a text
  // node never holds a whole paragraph block anyway.
  if (/\n\s*\n/.test(raw) || /^\s*(#{1,6} |[-*] )/m.test(raw)) return false;
  const text = raw.replace(/\s+/g, " ").trim();
  if (!/[A-Za-z]{2}/.test(text)) return false;
  // Identifiers, keys, CSS classes, paths, mime types, dotted names.
  if (/^[a-z0-9_$.:/@#-]+$/.test(text)) return false;
  if (/^[A-Z0-9_]+$/.test(text) && text.length > 1 && /_/.test(text)) return false;
  if (/^[a-z]+[A-Z][A-Za-z0-9]*$/.test(text)) return false; // camelCase
  if (/^[A-Z][a-z]+(?:[A-Z][a-z0-9]+)+$/.test(text)) return false; // PascalCase
  // URLs, selectors, code and markup.
  if (/^(https?|wss?|file|data|blob):/i.test(text)) return false;
  if (/^[a-z-]+\(.*\)$/.test(text)) return false; // CSS functions
  if (isSvgPath(text)) return false;
  // A semicolon followed by a space is prose ("…; existing rows keep…").
  if (/[{}<>]|;(?!\s)|=>|="|\$\{|\(\)|&&|\|\||===|!==/.test(text)) return false;
  if (/^[.#[]/.test(text) && !/\s[a-z]+\s/.test(text)) return false;
  // Tailwind-like class lists: several tokens, all of them lowercase-dashed.
  if (/^[a-z0-9:/[\]!.%_-]+(?: [a-z0-9:/[\]!.%_-]+)+$/.test(text) && /-/.test(text))
    return false;
  // Format strings and SQL. A specifier followed by a letter is taken for
  // prose ("100%done"), "%s" and "%d files" are code (#338). The price: a
  // specifier glued to a unit ("took %dms") reads as text too.
  if (/%[sdifoOj](?![A-Za-z])/.test(text)) return false;
  if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|PRAGMA|WITH) /.test(text))
    return false;
  // Plain lowercase single words are mostly enum values; real labels of one
  // word are capitalized in bb.
  if (/^[a-z][a-z-]*$/.test(text)) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Locating and reading a bb-app package
// ---------------------------------------------------------------------------

function fetchPackage(version) {
  const work = mkdtempSync(join(tmpdir(), "bb-app-"));
  const packed = execFileSync(
    "npm",
    ["pack", `bb-app@${version}`, "--silent", "--pack-destination", work],
    { encoding: "utf8" },
  )
    .trim()
    .split("\n")
    .pop();
  execFileSync("tar", ["-xzf", join(work, packed), "-C", work]);
  return {
    dir: join(work, "package"),
    cleanup: () => rmSync(work, { recursive: true, force: true }),
  };
}

function listBundles(appDir) {
  const bundles = [];
  const assets = join(appDir, "app", "dist", "assets");
  for (const file of readdirSync(assets).sort()) {
    if (!file.endsWith(".js")) continue;
    // `SettingsView-CWkRwHtD.js` → `SettingsView`.
    bundles.push({
      where: file.replace(/-[\w-]{8}\.js$/, "").replace(/\.js$/, ""),
      path: join(assets, file),
      app: true,
    });
  }
  const plugins = join(appDir, "server", "dist", "builtin-plugins");
  for (const plugin of readdirSync(plugins).sort()) {
    const dist = join(plugins, plugin, "dist");
    if (!existsSync(dist)) continue;
    const entries = readdirSync(dist)
      .filter((file) => file.endsWith(".js"))
      .sort();
    for (const file of entries) {
      bundles.push({
        where: `plugin:${plugin}/${file.replace(/\.js$/, "")}`,
        path: join(dist, file),
        app: false,
      });
    }
    bundles.push(...chunkBundles(plugin, dist, entries));
  }
  // bb's own server: only the lifecycle messages of a machine, the
  // descriptions of its built-in commands and its details of a plugin's
  // capabilities (see `isHostStatusMessage`, `isBuiltInCommandDescription`,
  // `isCapabilityDetail`), not the rest of its 9 MB of protocol and log
  // text.
  const server = join(appDir, "server", "dist", "start-server.js");
  if (existsSync(server)) bundles.push({ where: "server", path: server, app: false, server: true });
  return bundles;
}

/** A module bb loads from a bundle of its own: `./x.js`, `../x.js`. */
const RELATIVE_JS = /^\.\.?\/.*\.js$/;

/**
 * The relative modules a bundle imports, as paths: `import … from "./x.js"`,
 * `export … from "./x.js"`, `import "./x.js"` and `import("./x.js")`. Read
 * from the syntax tree, so an import in a comment or a string is none, and a
 * comment inside `import( … )` does not hide one. (`ts.preProcessFile` is
 * not enough: its scanner loses `await import(…)` in minified bundles.)
 */
export function importsOf(source, fromDir) {
  const file = ts.createSourceFile("bundle.js", source, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  const found = [];
  const visit = (node) => {
    let specifier = null;
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifier = node.moduleSpecifier.text;
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length > 0 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      specifier = node.arguments[0].text;
    }
    if (specifier !== null && RELATIVE_JS.test(specifier)) found.push(join(fromDir, specifier));
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/**
 * Since bb 0.51 a built-in plugin's code may be split into shared chunks,
 * `dist/chunks/chunk-<hash>.js`, which its entries (`app.js`, `server.js`,
 * `host.js`) import statically or lazily. A chunk is read as part of every
 * entry that reaches it, under that entry's name: the hash changes with every
 * release, the entry does not, so the snapshot diff stays readable and a
 * chunk of the interface is ranked and filtered like `app.js`. A chunk that
 * no entry reaches is never loaded and is skipped.
 */
function chunkBundles(plugin, dist, entries) {
  const chunksDir = join(dist, "chunks");
  if (!existsSync(chunksDir)) return [];
  const chunks = new Set(
    readdirSync(chunksDir)
      .filter((file) => file.endsWith(".js"))
      .map((file) => join(chunksDir, file)),
  );
  const importsCache = new Map();
  const importsFrom = (path) => {
    if (!importsCache.has(path)) {
      importsCache.set(path, importsOf(readFileSync(path, "utf8"), dirname(path)));
    }
    return importsCache.get(path);
  };
  const bundles = [];
  for (const file of entries) {
    const where = `plugin:${plugin}/${file.replace(/\.js$/, "")}`;
    const reached = new Set();
    const queue = [join(dist, file)];
    while (queue.length > 0) {
      for (const target of importsFrom(queue.shift())) {
        if (chunks.has(target) && !reached.has(target)) {
          reached.add(target);
          queue.push(target);
        }
      }
    }
    for (const path of [...reached].sort()) bundles.push({ where, path, app: false });
  }
  return bundles;
}

function propertyName(node) {
  const name = node.name;
  if (name && (ts.isIdentifier(name) || ts.isStringLiteral(name))) return name.text;
  return null;
}

function literalText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return node.text;
  return null;
}

/**
 * The property of a settings schema's select that maps an option's value to
 * its label (bb's plugin SDK). Its values are recorded under this name: no
 * string is ever its own value, so a plain property cannot pass for one.
 */
const OPTION_LABELS = "experimental_optionLabels";

/**
 * Whether `object` is the value of `experimental_optionLabels`, also behind
 * parentheses, a branch of `a ? {…} : {…}` or a fallback (`valueOf`).
 */
function isOptionLabels(object) {
  if (!object || !ts.isObjectLiteralExpression(object)) return false;
  const value = valueOf(object);
  const holder = value.parent;
  return holder !== undefined && ts.isPropertyAssignment(holder) && holder.initializer === value && propertyName(holder) === OPTION_LABELS;
}

/** Where a literal sits: the property it is assigned to, or `text`. */
function positionOf(node) {
  let current = node;
  // Climb through `a ? "x" : "y"`, `a || "x"`, `["x", y]` and parentheses.
  for (;;) {
    const parent = current.parent;
    if (!parent) return "text";
    if (
      ts.isConditionalExpression(parent) ||
      ts.isParenthesizedExpression(parent) ||
      ts.isArrayLiteralExpression(parent) ||
      (ts.isBinaryExpression(parent) &&
        [
          ts.SyntaxKind.BarBarToken,
          ts.SyntaxKind.QuestionQuestionToken,
          ts.SyntaxKind.AmpersandAmpersandToken,
        ].includes(parent.operatorToken.kind))
    ) {
      current = parent;
      continue;
    }
    if (ts.isPropertyAssignment(parent) && parent.initializer === current) {
      // A settings select's labels of its options, keyed by the option's
      // value: `experimental_optionLabels: { "code-only": "Code mode only" }`.
      if (isOptionLabels(parent.parent)) return OPTION_LABELS;
      // That property itself holds an object, never a label.
      const name = propertyName(parent);
      if (name === OPTION_LABELS) return null;
      return name ?? "text";
    }
    if (
      ts.isCaseClause(parent) ||
      (ts.isBinaryExpression(parent) &&
        /=/.test(ts.tokenToString(parent.operatorToken.kind) ?? "") &&
        parent.operatorToken.kind !== ts.SyntaxKind.EqualsToken)
    ) {
      // `x === "foo"`, `case "foo":` compare against values, not labels.
      return null;
    }
    if (
      ts.isElementAccessExpression(parent) ||
      ts.isImportDeclaration(parent) ||
      ts.isExportDeclaration(parent) ||
      (ts.isCallExpression(parent) &&
        ts.isIdentifier(parent.expression) &&
        parent.expression.text === "require")
    ) {
      return null;
    }
    return "text";
  }
}

/**
 * Chunks of third-party code that ride along in the app bundle: React and
 * friends, Mermaid (its chunks carry an uppercase hash), KaTeX, xterm, graph
 * layout and drag-and-drop libraries. Syntax grammars and color themes need no
 * entry here: their literals are regular expressions and scope names, which
 * the text filter drops anyway. The code of the syntax highlighters, of the
 * diff library and of Markdown's HTML parser is in `LIBRARY_CHUNK`.
 */
const VENDOR_CHUNK =
  /^(boot-vendor|dist|worker-portable|rolldown-runtime|plugin-zod-runtime|katex|markdown-katex|xterm|addon-.*|cytoscape\..*|dagre.*|graphlib|d3-.*|rough\..*|sortable\..*|mermaid.*|.*Diagram.*|.*-[A-Z0-9]{8})$/;

/**
 * Chunks of the syntax highlighters and the diff library in the app bundle
 * (#274), skipped like `VENDOR_CHUNK`: Shiki (`core`, `shiki`,
 * `tokensToHtml`, and `themes` with @pierre/theming's collections of code
 * themes), its regular expression engines (`engine-javascript`,
 * oniguruma-to-es; `engine-oniguruma`), Highlights (`highlights`) and
 * @pierre/diffs' worker pool (`pierre-worker-pool`). Their literals are the
 * libraries' errors and names, thrown at or logged for a developer
 * ("Atomic group cannot have flags", "AbBGyYzZ", "WorkerPoolManager: no
 * workers configured"). Nothing in them reaches the screen in bb 0.52: not
 * the code themes' display names ("Pierre Dark Tritanopia"; a theme names
 * its code theme in its theme.json, no screen lists them), nor bb's own
 * line in the worker pool's chunk, a `console.error` ("Failed to apply the
 * code theme to the Pierre worker pool").
 *
 * So are the chunks of @pierre/diffs' React components and of the HTML
 * parser of Markdown (#355): `plugin-pierre-runtime` (its `CodeView`, the
 * components bb hands to plugins, "CodeView.getEditor: no valid instance
 * exists"), `FileDiff` ("FileDiff: EditContext is not attached") and
 * `markdown-html` (parse5, hast-util-raw, hast-util-sanitize and entities:
 * "Parser was already resumed", "application/xhtml+xml", the names of their
 * enums such as "Legacy" or "Marker"). bb's own code in them has no text:
 * in `plugin-pierre-runtime` the table of these components for plugins and
 * their worker pool gate, in `markdown-html` the renderer of HTML in
 * Markdown and the tags and attributes it lets through.
 */
const LIBRARY_CHUNK =
  /^(core|shiki|tokensToHtml|themes|engine-javascript|engine-oniguruma|highlights|pierre-worker-pool|plugin-pierre-runtime|FileDiff|markdown-html)$/;

/**
 * Plugin servers and host daemons are mostly protocol and vendored code. Only
 * these properties carry text that reaches the interface (settings, tool
 * activity rows, provider errors), and a model provider's `name` in the
 * shapes of `isProviderName`.
 */
const BACKEND_TEXT_PROPS = new Set([
  "label",
  OPTION_LABELS,
  "description",
  "title",
  "placeholder",
  "message",
  "summary",
  "reason",
  "pending",
  "completed",
  "hint",
  "helpText",
  "emptyText",
]);

/**
 * A bare literal (not a property value) is a label only in context, as in
 * `busy ? "Saving…" : "Save"`. Demand that it reads like a phrase.
 */
export function looksLikePhrase(text) {
  if (!/^[A-Z0-9…]/.test(text)) return false;
  if (!/[a-z]/.test(text)) return false;
  if (/[A-Za-z0-9]_[A-Za-z0-9]/.test(text)) return false;
  return true;
}

function bundleClass(bundle) {
  if (bundle.server) return "server";
  if (bundle.app) return VENDOR_CHUNK.test(bundle.where) || LIBRARY_CHUNK.test(bundle.where) ? null : "app";
  return bundle.where.endsWith("/app") ? "app" : "backend";
}

/**
 * Whether a literal is an entry of a JSX `children` array next to an element
 * or a value: `children: [icon, "open"]` (bb 0.52's hover hint of a recent
 * file, an arrow icon and the word). React renders it as a text node of its
 * own beside that sibling, so it is a word on the screen, not an enum value
 * the lowercase rule of `looksLikeText` drops.
 */
export function besideElement(node) {
  const array = node.parent;
  if (!array || !ts.isArrayLiteralExpression(array)) return false;
  const property = array.parent;
  if (!property || !ts.isPropertyAssignment(property) || property.initializer !== array) return false;
  if (propertyName(property) !== "children") return false;
  return array.elements.some((element) => literalText(element) === null);
}

function accepts(kind, position, raw, beside = false) {
  if (position === null || NON_TEXT_PROPS.has(position) || position.startsWith("data-"))
    return false;
  // A word glued to a value, as in `children: [count, " files"]`, renders as
  // its own text node even though it is a lowercase single word.
  if (
    kind === "app" &&
    position === "children" &&
    /^\s|\s$/.test(raw) &&
    /^\s*[a-z]+(?: [a-z]+)*\s*$/.test(raw)
  ) {
    return true;
  }
  // So does a lowercase word next to an element in the same `children`
  // array (`[icon, "open"]`, `besideElement`).
  if (kind === "app" && position === "children" && beside && /^[a-z]{2,}$/.test(raw)) {
    return true;
  }
  if (!looksLikeText(raw)) return false;
  if (kind === "backend") return BACKEND_TEXT_PROPS.has(position);
  if (position === "text") return looksLikePhrase(raw.replace(/\s+/g, " ").trim());
  return true;
}

/** The functions of bb's server that write a machine's row. */
const HOST_WRITERS = new Set(["updateHost", "insertHost"]);

/**
 * The object literal whose property a literal is the value of, the climb of
 * `positionOf` (through `?:`, `??`, `||`, `&&`, a list and parentheses), or
 * `null`.
 */
function holderOf(node) {
  let current = node;
  while (current.parent && !ts.isPropertyAssignment(current.parent)) current = current.parent;
  const object = current.parent?.parent;
  return object && ts.isObjectLiteralExpression(object) ? object : null;
}

/** A property's name, also a computed one written as a string (`["provider"]: …`), or `null`. */
function keyOf(property) {
  const name = property.name;
  if (name && ts.isComputedPropertyName(name) && ts.isStringLiteralLike(name.expression)) return name.expression.text;
  return propertyName(property);
}

/** The property of an object literal written `<name>: …`, or `undefined`. */
function propertyOf(object, name) {
  return object.properties.find((property) => ts.isPropertyAssignment(property) && keyOf(property) === name);
}

/**
 * Whether an object literal has a property of that name of any kind
 * (`<name>: …`, shorthand, a method or an accessor).
 */
function hasProperty(object, name) {
  return object.properties.some((property) => keyOf(property) === name);
}

/**
 * The property whose value a literal is (`valueOf`: the literal or a branch
 * of it, never a condition, the left side of `&&`, a piece of a list or an
 * argument), by its name, and the object literal that holds it; `null` for a
 * literal that is no property's value.
 */
function heldBy(node) {
  const value = valueOf(node);
  const property = value.parent;
  if (!property || !ts.isPropertyAssignment(property) || property.initializer !== value) return null;
  const object = property.parent;
  return ts.isObjectLiteralExpression(object) ? { name: keyOf(property), object } : null;
}

/** The value of an object literal's property of that name when it is a string literal, else `null`. */
function stringPropertyOf(object, name) {
  const property = propertyOf(object, name);
  return property === undefined ? null : literalText(property.initializer);
}

/**
 * Whether a literal is the lifecycle message of a machine that bb's server
 * writes: the `statusMessage` of the object it passes to `updateHost` or
 * `insertHost` (`statusMessage: "Saving the filesystem before terminating
 * compute."`, also behind `?:` or `??`). The interface shows it as the
 * host's `lifecycle.message`: in a machine's status line (Settings →
 * Machines → a machine, "Pausing · <message> · Linux · paired 2m ago", #174)
 * and in the machine issues of Settings. The server's other `statusMessage`
 * writes belong to environments and are not read.
 */
export function isHostStatusMessage(node) {
  if (positionOf(node) !== "statusMessage") return false;
  const object = holderOf(node);
  if (object === null) return false;
  const call = object.parent;
  return (
    call !== undefined &&
    ts.isCallExpression(call) &&
    call.arguments.includes(object) &&
    ts.isIdentifier(call.expression) &&
    HOST_WRITERS.has(call.expression.text)
  );
}

/**
 * Whether a literal is the description of one of bb's built-in commands of
 * the composer's commands menu, defined in bb's server
 * (`BUILT_IN_PROVIDER_COMMANDS`, provider-command-typeahead: `{ name:
 * "clear", source: "command", origin: "builtin", description: "Start fresh
 * context in this thread", … }`, #326): the `description` of an object
 * whose `source` is "command" and `origin` "builtin", both written as
 * literals, the literal or a branch of it (`heldBy`), not its condition.
 * The menu shows it under its heading "Commands". The server's
 * other objects of that shape pass a provider's own description on
 * (`description: command.description`), which is no literal.
 */
export function isBuiltInCommandDescription(node) {
  const held = heldBy(node);
  return (
    held !== null &&
    held.name === "description" &&
    stringPropertyOf(held.object, "source") === "command" &&
    stringPropertyOf(held.object, "origin") === "builtin"
  );
}

/** The states of a server access provider's availability that carry a message (bb's plugin SDK). */
const ACCESS_STATES_WITH_MESSAGE = new Set(["setup-required", "unavailable"]);

/**
 * Whether a literal is the text of a server access provider of bb's own
 * server, or the availability of one of its providers (#451): the routes Settings → Machines lists and its menu "Add a
 * route" offers, the same shape a plugin's server registers with
 * `serverAccess.register` (bb connect, Tailscale). Read as the property it
 * is (`displayName`, `description`, `message`):
 *
 * - the `displayName` and `description` of an object with a `routeKind`
 *   (`LOCAL_NETWORK_PROVIDER`: "Local network", "Devices on this network
 *   reach bb directly. …"; `MANUAL_PROVIDER`: "Use your own domain or
 *   network address.");
 * - the `message` of an availability, an object whose `status` is
 *   "setup-required" or "unavailable" written as a literal: a route's
 *   ("Add it to let devices on this network reach bb", "Set a server URL
 *   reachable by machines"), which its row shows beside it, and an
 *   environment provider's on a machine ("This project checkout has no
 *   usable git branch."), which the composer's environment picker shows as
 *   the reason it cannot be chosen.
 *
 * The literal or a branch of it (`heldBy`), not its condition; a
 * provider's own text passed on (`description: record.provider.description`)
 * is no literal.
 */
export function isServerAccessText(node) {
  const held = heldBy(node);
  if (held === null) return false;
  if (held.name === "displayName" || held.name === "description") return hasProperty(held.object, "routeKind");
  return held.name === "message" && ACCESS_STATES_WITH_MESSAGE.has(stringPropertyOf(held.object, "status") ?? "");
}

/**
 * Whether a literal is a model provider's display name in a plugin's server
 * or host (#338). `name` is mostly an identifier and a model's name, so only
 * two shapes are read, both bb harness's (bb 0.52):
 *
 * - the `name` of an object with `isSubscription`: a provider's sign-in with
 *   a subscription (`{ name: "Kimi Code (subscription)", isSubscription: !0,
 *   … }`), which bb harness's server gives its settings page as the label of
 *   a sign-in method (bb 0.52's page does not show it yet) and which may be
 *   the provider's own name too ("Google AI Ultra plan");
 * - the `name` of an entry of a list that names its `api` with a string and
 *   no `provider`: bb harness's pooled providers (`[{ id, api:
 *   "anthropic-messages", name: "Claude through Account Pooler", … }]`). A
 *   model's definition also names its `api`, but it names its `provider` too
 *   (and bb 0.52's sit in objects keyed by the model's id, not in lists).
 *
 * The `name` must be the literal itself or a branch of it (`heldBy`), not a
 * piece of a list (`name: ["A", "B"]`).
 */
export function isProviderName(node) {
  const held = heldBy(node);
  if (held === null || held.name !== "name") return false;
  const { object } = held;
  if (hasProperty(object, "isSubscription")) return true;
  return (
    object.parent !== undefined &&
    ts.isArrayLiteralExpression(object.parent) &&
    stringPropertyOf(object, "api") !== null &&
    !hasProperty(object, "provider")
  );
}

/** What an agent tool's description is recorded as (`agentToolDescription`). */
export const AGENT_TOOL_DESCRIPTION = "registerTool.description";

/**
 * The text of an agent tool's description that a plugin's server registers
 * with bb's plugin SDK, `agents.registerTool({ name, description, … })`, or
 * `null` for any other node (#342). bb 0.52 shows it to the person, not only
 * to the agent: a plugin's page lists its agent tools under Capabilities,
 * each with its description (`capabilitySummary` of bb's server, "Show full
 * description" past 180 characters). `node` is the `description` itself or
 * a branch of it (`heldBy`), in the object that is the call's first
 * argument, and one of:
 *
 * - a string literal (`description: "List the MCP servers connected to bb…"`);
 * - a template literal whose every slot names one of `constants`
 *   (`stringConstants`), spelled out: mcp-gateway's `bb_mcp_add_connection`
 *   and `bb_mcp_import_connections` share a sentence, `` `Ask the person to
 *   connect… ${vw} If the server needs…` ``;
 * - a name of one of `constants` (ask-user-question's `description: S`),
 *   also as a shorthand (`{ name, description }`).
 *
 * A template with any other slot is a template (`templateOf`), read as
 * before. Only a plugin's server is read so (`extractFrom`): the SDK gives
 * `agents.registerTool` to the server, not to a host daemon. The MCP SDK's `server.registerTool(name, { description })` of the
 * mcp plugin registers a tool of bb's own MCP server for an outside agent,
 * which no plugin page lists: its callee is no `agents.registerTool`.
 */
export function agentToolDescription(node, constants) {
  if (!ts.isStringLiteralLike(node) && !ts.isTemplateExpression(node) && !ts.isIdentifier(node)) return null;
  // `{ name, description }`: the shorthand's name is the constant's.
  const shorthand = ts.isIdentifier(node) && node.parent !== undefined && ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node;
  const held = shorthand ? { name: node.text, object: node.parent.parent } : heldBy(node);
  if (held === null || held.name !== "description") return null;
  const call = held.object.parent;
  if (call === undefined || !ts.isCallExpression(call) || call.arguments[0] !== held.object) return null;
  const callee = call.expression;
  if (!ts.isPropertyAccessExpression(callee) || callee.name.text !== "registerTool") return null;
  const agents = callee.expression;
  if (!(ts.isPropertyAccessExpression(agents) && agents.name.text === "agents") && !(ts.isIdentifier(agents) && agents.text === "agents"))
    return null;
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isIdentifier(node)) return constants?.get(node.text) ?? null;
  // Spelled out slot by slot: a literal "{}" in the text (an example of
  // JSON) or a constant's value is text, not a slot.
  let text = node.head.text;
  for (const span of node.templateSpans) {
    if (!ts.isIdentifier(span.expression) || !constants?.has(span.expression.text)) return null;
    text += constants.get(span.expression.text) + span.literal.text;
  }
  return text;
}

/**
 * Whether an agent tool's description (`agentToolDescription`) is read:
 * up to `MAX_TOOL_DESCRIPTION_LENGTH` characters, with two Latin letters.
 * None of the other filters of `looksLikeText` applies. The place is exact,
 * and such a description is prose that names code and placeholders as it
 * goes: `<connection>__<tool>` of `bb_mcp_call_tool` and `{"value": ...}`
 * of `bb_workflow_result` would fail the markup filter, and the paragraphs
 * and lists of ask-user-question's description the paragraph rule.
 */
export function isToolDescriptionText(raw) {
  return raw.length >= 2 && raw.length <= MAX_TOOL_DESCRIPTION_LENGTH && /[A-Za-z]{2}/.test(raw);
}

/** What a plugin's CLI command's summary is recorded as (`isCliCommandSummary`). */
export const CLI_COMMAND_SUMMARY = "cli.register.summary";

/**
 * Whether a literal is the summary of the CLI command a plugin's server
 * registers with bb's plugin SDK, `<x>.cli.register(<helper>({ name,
 * summary, commands, … }))` (#363). bb 0.52 shows it on the plugin's page
 * under Capabilities, beside the command ("bb workflows": "Run and inspect
 * durable BB workflows"), from `cli.registration` of bb's server. The
 * `summary` itself or a branch of it (`heldBy`), of an object with a `name`
 * and `commands`: the shape of every built-in plugin's command (bb 0.52:
 * 29), also where the object is built apart from the call (git's in a
 * function of its own, secrets' in a variable it spreads into the call).
 * A subcommand's object (`commands: { run: K8({ summary }) }`) has no
 * `name`: its summary is the CLI's help, which bb shows nowhere.
 */
export function isCliCommandSummary(node) {
  const held = heldBy(node);
  return held !== null && held.name === "summary" && hasProperty(held.object, "name") && hasProperty(held.object, "commands");
}

/**
 * Whether a CLI command's summary (`isCliCommandSummary`) or bb's detail of
 * a capability (`isCapabilityDetail`) is read: one line (no line feed,
 * carriage return or Unicode line or paragraph separator) of up to
 * `MAX_LENGTH` characters, with two Latin letters. None of the other
 * filters of `looksLikeText` applies: the place is exact, and a summary may
 * name a placeholder in an address (connect's "Expose this bb at
 * https://<handle>.getbb.app once…", tailscale's
 * "https://<machine>.<tailnet>.ts.net"), which the markup filter drops.
 */
export function isPlaceLineText(raw) {
  return raw.length >= 2 && raw.length <= MAX_LENGTH && !/[\n\r\u2028\u2029]/.test(raw) && /[A-Za-z]{2}/.test(raw);
}

/** What bb's detail of a capability is recorded as (`isCapabilityDetail`). */
export const CAPABILITY_DETAIL = "capabilitySummary.detail";

/** The kinds of a plugin's capability that bb's server lists (`capabilitySummary`, bb 0.52). */
const CAPABILITY_KINDS = new Set(["skill", "theme", "agent-tool", "thread-integration"]);

/**
 * Whether a literal is bb's own detail of a row under Capabilities on a
 * plugin's page (#363), written by `capabilitySummary` of bb's server: the
 * `detail` of an object whose `kind` is a capability's kind, written as a
 * literal, with an `id` and a `label` beside it, the literal or a branch of
 * it (`heldBy`): a skill's `{ kind: "skill", id, label, detail: "Skill this
 * plugin adds to your agents" }` and a mention provider's `{ kind:
 * "thread-integration", …, detail: \`Mentions with ${triggers}\` }`, a
 * template. A theme's and an agent tool's detail is the plugin's own text
 * (`theme.description`, `tool.description`), no literal. The server's other
 * objects with a `detail` (a plugin's update outcome, the checks of a
 * server move) name no capability's kind.
 */
export function isCapabilityDetail(node) {
  const held = heldBy(node);
  return (
    held !== null &&
    held.name === "detail" &&
    CAPABILITY_KINDS.has(stringPropertyOf(held.object, "kind")) &&
    hasProperty(held.object, "id") &&
    hasProperty(held.object, "label")
  );
}

/** What the label, the value and the detail of a card's row are recorded as (`cardRowPosition`, #419). */
export const CARD_ROW_LABEL = "cardRow.label";
export const CARD_ROW_VALUE = "cardRow.value";
export const CARD_ROW_DETAIL = "cardRow.detail";

/**
 * The top-level functions of a plugin server's bundle that build a row of
 * a card from their first two parameters (#419): one that returns an
 * object literal with `label` its first parameter, `value` its second and
 * a `detail` (bb 0.52's MCP gateway: `function Ot(e, t, r = {}) { return {
 * label: e, value: t, mono: r.mono ?? !1, detail: r.detail ?? null } }`,
 * the rows of its cards in a thread).
 */
export function cardRowBuilders(file) {
  const builders = new Set();
  for (const statement of file.statements) {
    if (!ts.isFunctionDeclaration(statement) || statement.name === undefined || statement.body === undefined) continue;
    const [label, value] = statement.parameters;
    if (label === undefined || value === undefined || !ts.isIdentifier(label.name) || !ts.isIdentifier(value.name)) continue;
    let object = statement.body.statements.find((inner) => ts.isReturnStatement(inner))?.expression;
    while (object !== undefined && ts.isParenthesizedExpression(object)) object = object.expression;
    if (object === undefined || !ts.isObjectLiteralExpression(object) || !hasProperty(object, "detail")) continue;
    const holds = (name, parameter) => {
      const property = propertyOf(object, name);
      return property !== undefined && ts.isIdentifier(property.initializer) && property.initializer.text === parameter.name.text;
    };
    if (holds("label", label) && holds("value", value)) builders.add(statement.name.text);
  }
  return builders;
}

/** The properties of an item bb shows, which a list's entry may be mapped into under another name. */
const SHOWN_AS = new Set(["description", "label", "title"]);

/**
 * The lists of objects whose property bb shows under another name (#451):
 * a list mapped into the items of a menu, `pu.map((e) => ({ label: e.label,
 * description: e.brief, prompt: fu(e) }))` (bb 0.52 thread-detail, the "New
 * plugin" menu's capabilities): its entries' `brief` is shown as the item's
 * `description`, while the prompt is built from the data apart. The list is
 * the receiver of `map` itself or a name the bundle declares once with a
 * list; the callback's first parameter, a name; its result an object
 * literal, also behind parentheses or a `return`. Each list with what its
 * entries' properties are shown as: `brief` → {`description`}. A name the
 * bundle binds again anywhere (a parameter, a function, a destructured
 * name, an import) or assigns (also by destructuring, a loop or `++`) is
 * no such list: the `map` may be of another value. A property
 * mapped to itself is no news, and one only passed on into the prompt
 * (`fu(e)`) is not shown.
 */
export function shownAsProperties(file) {
  // A name bound once in the bundle (a variable, a parameter, a function, a
  // class, a destructured name, an import) and never assigned again: its list.
  const bindings = new Map();
  const initializers = new Map();
  const bind = (name) => bindings.set(name, (bindings.get(name) ?? 0) + 1);
  // The targets of an assignment, also inside a destructuring target, of a
  // loop that declares nothing and of `++` or `--` (as `stringConstants`).
  const assigned = (target) => {
    if (ts.isIdentifier(target)) bind(target.text);
    else if (ts.isParenthesizedExpression(target)) assigned(target.expression);
    else if (ts.isArrayLiteralExpression(target)) target.elements.forEach(assigned);
    else if (ts.isSpreadElement(target) || ts.isSpreadAssignment(target)) assigned(target.expression);
    else if (ts.isObjectLiteralExpression(target))
      for (const property of target.properties) {
        if (ts.isPropertyAssignment(property)) assigned(property.initializer);
        else if (ts.isShorthandPropertyAssignment(property)) assigned(property.name);
        else if (ts.isSpreadAssignment(property)) assigned(property.expression);
      }
    else if (ts.isBinaryExpression(target) && target.operatorToken.kind === ts.SyntaxKind.EqualsToken) assigned(target.left);
  };
  const STEPS = [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken];
  const visitDeclarations = (node) => {
    if (
      (ts.isVariableDeclaration(node) ||
        ts.isParameter(node) ||
        ts.isFunctionDeclaration(node) ||
        ts.isFunctionExpression(node) ||
        ts.isClassLike(node) ||
        ts.isBindingElement(node) ||
        ts.isImportSpecifier(node) ||
        ts.isImportClause(node) ||
        ts.isNamespaceImport(node) ||
        ts.isImportEqualsDeclaration(node)) &&
      node.name
    ) {
      for (const name of bindingNames(node.name)) bind(name);
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) initializers.set(node.name.text, node.initializer ?? null);
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment
    ) {
      assigned(node.left);
    } else if ((ts.isForOfStatement(node) || ts.isForInStatement(node)) && !ts.isVariableDeclarationList(node.initializer)) {
      assigned(node.initializer);
    } else if ((ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) && STEPS.includes(node.operator)) {
      assigned(node.operand);
    }
    ts.forEachChild(node, visitDeclarations);
  };
  visitDeclarations(file);
  const declared = (name) => (bindings.get(name) === 1 ? (initializers.get(name) ?? null) : null);
  const lists = new Map();
  const visit = (node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "map" &&
      node.arguments.length >= 1
    ) {
      let list = node.expression.expression;
      while (ts.isParenthesizedExpression(list)) list = list.expression;
      if (ts.isIdentifier(list)) list = declared(list.text);
      const callback = node.arguments[0];
      const parameter = callback && (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback)) ? callback.parameters[0] : undefined;
      if (list !== null && ts.isArrayLiteralExpression(list) && parameter !== undefined && ts.isIdentifier(parameter.name)) {
        let result = callback.body;
        if (ts.isBlock(result)) result = result.statements.find((statement) => ts.isReturnStatement(statement))?.expression;
        while (result !== undefined && ts.isParenthesizedExpression(result)) result = result.expression;
        if (result !== undefined && ts.isObjectLiteralExpression(result)) {
          for (const property of result.properties) {
            if (!ts.isPropertyAssignment(property)) continue;
            const shown = keyOf(property);
            const value = property.initializer;
            if (
              SHOWN_AS.has(shown) &&
              ts.isPropertyAccessExpression(value) &&
              ts.isIdentifier(value.expression) &&
              value.expression.text === parameter.name.text &&
              value.name.text !== shown
            ) {
              const names = lists.get(list) ?? new Map();
              const roles = names.get(value.name.text) ?? new Set();
              roles.add(shown);
              names.set(value.name.text, roles);
              lists.set(list, names);
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return lists;
}

/**
 * What bb shows a literal as besides its own property (`shownAsProperties`):
 * the names of the items' properties where the literal is the value of a
 * property of an entry of such a list, the literal or a branch of it
 * (`heldBy`), every one a `map` gives it; none otherwise.
 */
export function shownAs(node, lists) {
  const held = heldBy(node);
  const list = held?.object.parent;
  if (held === null || list === undefined || !ts.isArrayLiteralExpression(list)) return [];
  return [...(lists.get(list)?.get(held.name) ?? [])];
}

/**
 * The value an element of a list joins into, when the list is joined
 * (`[\`From ${agent}, ${path}\`, ...more ? [\`You enter next: …\`] : []].join(". ")`,
 * the MCP gateway's detail of a server it imports): the call of `join`,
 * else `value` itself. Through a spread of a branch of a list.
 */
function joinedInto(value) {
  let list = value.parent;
  if (list === undefined || !ts.isArrayLiteralExpression(list)) return value;
  for (;;) {
    let outer = list;
    while (outer.parent !== undefined && (ts.isParenthesizedExpression(outer.parent) || (ts.isConditionalExpression(outer.parent) && outer.parent.condition !== outer))) {
      outer = outer.parent;
    }
    const parent = outer.parent;
    if (parent !== undefined && ts.isSpreadElement(parent) && parent.parent !== undefined && ts.isArrayLiteralExpression(parent.parent)) {
      list = parent.parent;
      continue;
    }
    const call = parent?.parent;
    return outer === list &&
      parent !== undefined &&
      ts.isPropertyAccessExpression(parent) &&
      parent.name.text === "join" &&
      call !== undefined &&
      ts.isCallExpression(call) &&
      call.expression === parent
      ? valueOf(call)
      : value;
  }
}

/** The names a binding declares (`a`, `{ a, b: [c] }`). */
function bindingNames(binding, into = []) {
  if (ts.isIdentifier(binding)) into.push(binding.text);
  else if (ts.isObjectBindingPattern(binding) || ts.isArrayBindingPattern(binding))
    for (const element of binding.elements) if (!ts.isOmittedExpression(element)) bindingNames(element.name, into);
  return into;
}

/**
 * Whether `node`, inside the block a name is declared in, declares that
 * name again for what it holds, so an identifier of the name there is
 * another value: a function with a parameter or a declaration of it
 * (outside the functions in it), a block that declares it among its own
 * statements.
 */
function shadows(node, name) {
  if (ts.isFunctionLike(node)) {
    if (node.parameters.some((parameter) => bindingNames(parameter.name).includes(name))) return true;
    let found = false;
    const visit = (inner) => {
      if (found) return;
      if ((ts.isVariableDeclaration(inner) && bindingNames(inner.name).includes(name)) || (ts.isFunctionDeclaration(inner) && inner.name?.text === name)) {
        found = true;
      } else if (!ts.isFunctionLike(inner)) ts.forEachChild(inner, visit);
    };
    if (node.body !== undefined) ts.forEachChild(node.body, visit);
    return found;
  }
  // A loop's own declaration (`for (let N of …)`) and a caught error's (`catch (N)`).
  if (ts.isForStatement(node) || ts.isForInStatement(node) || ts.isForOfStatement(node)) {
    const list = node.initializer;
    // `for (var N …)` is the function's `N`, not a new one.
    return (
      list !== undefined &&
      ts.isVariableDeclarationList(list) &&
      (list.flags & ts.NodeFlags.BlockScoped) !== 0 &&
      list.declarations.some((declaration) => bindingNames(declaration.name).includes(name))
    );
  }
  if (ts.isCatchClause(node)) return node.variableDeclaration !== undefined && bindingNames(node.variableDeclaration.name).includes(name);
  if (!ts.isBlock(node) && !ts.isCaseClause(node) && !ts.isDefaultClause(node)) return false;
  return node.statements.some(
    (statement) =>
      (ts.isVariableStatement(statement) && statement.declarationList.declarations.some((declaration) => bindingNames(declaration.name).includes(name))) ||
      (ts.isFunctionDeclaration(statement) && statement.name?.text === name),
  );
}

/** Whether `call` calls one of `builders`, the top-level function itself, not a local value of the same name (`boundLocally`). */
function callsBuilder(call, builders) {
  return ts.isCallExpression(call) && ts.isIdentifier(call.expression) && builders.has(call.expression.text) && !boundLocally(call.expression);
}

/**
 * The index of the argument `name` is in every call of one of `builders`
 * in `scope`, the block that declares it, or `-1` (none, or two indexes);
 * never inside what declares the name again (`shadows`).
 */
function builderArgument(scope, name, builders) {
  let found = -1;
  let mixed = false;
  const visit = (node) => {
    if (mixed || shadows(node, name)) return;
    if (callsBuilder(node, builders)) {
      node.arguments.forEach((argument, index) => {
        if (!ts.isIdentifier(argument) || argument.text !== name) return;
        if (found !== -1 && found !== index) mixed = true;
        found = index;
      });
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(scope, visit);
  return mixed ? -1 : found;
}

/**
 * What a literal of a plugin server is in a row of a card (#419), or
 * `null`: bb 0.52's MCP gateway builds the rows of its cards in a thread
 * (an agent's request to add, change, import or remove a connection) with
 * a row builder (`cardRowBuilders`): its first argument the row's label
 * (`CARD_ROW_LABEL`), its second the value (`CARD_ROW_VALUE`), the
 * `detail` of its third the line under the value (`CARD_ROW_DETAIL`), each
 * the literal or a branch of it, also the elements of a list joined into
 * it, and also through a variable declared with it and passed to the
 * builder in the same block (`let N = own ? "This thread" : …; Ot(N, T)`),
 * not where a function or a block in it declares the name again; a
 * builder is the top-level function, not a local value of its name.
 * Its helpers' objects with both a `value` and a `detail` give them too:
 * `homeLabel`'s (where a connection exists) both, `audienceFor`'s (the
 * audience picker's options, whose `detail` shows under the picker) the
 * `detail` only, as their `value` beside a `label` is the option's id
 * (`"all"`). Read as one line (`isPlaceLineText`), not by the filters of
 * `looksLikeText`: a detail may name a placeholder ("Its tools are named
 * <short name>__<tool>.").
 */
export function cardRowPosition(node, builders) {
  const value = joinedInto(valueOf(node));
  const parent = value.parent;
  if (parent === undefined) return null;
  const position = (index) => (index === 0 ? CARD_ROW_LABEL : index === 1 ? CARD_ROW_VALUE : null);
  if (callsBuilder(parent, builders)) return position(parent.arguments.indexOf(value));
  if (ts.isVariableDeclaration(parent) && parent.initializer === value && ts.isIdentifier(parent.name)) {
    const scope = parent.parent?.parent?.parent;
    return scope === undefined ? null : position(builderArgument(scope, parent.name.text, builders));
  }
  if (!ts.isPropertyAssignment(parent) || parent.initializer !== value) return null;
  const name = keyOf(parent);
  const object = parent.parent;
  if (!ts.isObjectLiteralExpression(object) || (name !== "value" && name !== "detail")) return null;
  const call = object.parent;
  if (name === "detail" && call !== undefined && callsBuilder(call, builders) && call.arguments[2] === object) return CARD_ROW_DETAIL;
  // An option's `value` beside its `label` is its id ("all", "every").
  if (!hasProperty(object, "value") || !hasProperty(object, "detail")) return null;
  if (name === "detail") return CARD_ROW_DETAIL;
  return hasProperty(object, "label") ? null : CARD_ROW_VALUE;
}

/**
 * Climbs from an expression to the value it is part of: through parentheses,
 * the branches of `a ? "x" : "y"` (never its condition), a fallback (`a ??
 * "x"`, `a || "x"`) and the right side of `a && "x"` (never its left side).
 */
function valueOf(node) {
  let value = node;
  for (;;) {
    const parent = value.parent;
    if (!parent) return value;
    if (ts.isParenthesizedExpression(parent)) value = parent;
    else if (ts.isConditionalExpression(parent) && parent.condition !== value) value = parent;
    else if (
      ts.isBinaryExpression(parent) &&
      [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(parent.operatorToken.kind)
    )
      value = parent;
    // `ready && "x"`: its right side is the value, its left side a condition.
    else if (
      ts.isBinaryExpression(parent) &&
      parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
      parent.right === value
    )
      value = parent;
    else return value;
  }
}

/**
 * What a server bundle says about its machines' lifecycle messages beyond the
 * literals at `updateHost`/`insertHost` (#268):
 *
 * - `writers`: the functions declared in the bundle whose result is a
 *   machine's `statusMessage` (`statusMessage: needsRecovery ?
 *   needsRecoveryMessage(failure.message, null) : failure.message`). What
 *   such a function returns is a lifecycle message too.
 * - `constants`: the string constants a template may hold
 *   (`` `${NEEDS_RECOVERY_PREFIX} ${sentence}` ``, `var
 *   NEEDS_RECOVERY_PREFIX = "Needs recovery:"`), so the template's shape
 *   reads "Needs recovery: {} {}" and not "{} {}", which the filters drop
 *   (`stringConstants`).
 */
export function serverLifecycle(file) {
  const writers = new Set();
  const visit = (node) => {
    // The call must be the value (a branch of it), never its condition:
    // `mode() ? message(x) : fallback` writes what `message` returns.
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const value = valueOf(node);
      if (
        value.parent &&
        ts.isPropertyAssignment(value.parent) &&
        value.parent.initializer === value &&
        isHostStatusMessage(value) &&
        !boundLocally(node.expression)
      )
        writers.add(node.expression.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  return { writers, constants: stringConstants(file) };
}

/**
 * The string constants of a bundle, by name: what a template's `${NAME}`
 * or a property's `NAME` stands for (`serverLifecycle`, `agentToolDescription`).
 * Only a name the bundle declares once, at the top level, with a string
 * literal (`"…"` or a template literal without substitutions, as a
 * minified plugin bundle writes it), and never assigns again: esbuild
 * renames every other binding of the same name in bb's server, and where a
 * minified bundle reuses a short name for a binding of its own (a
 * parameter, a variable, a function or a class, also one declared inside
 * a function), the name is no constant.
 */
export function stringConstants(file) {
  const declared = new Map();
  const constants = new Map();
  // A name assigned after its declaration is no constant: the target of
  // `=`, `+=`, …, also inside a destructuring target (`({ prefix: PREFIX }
  // = config)`), of a loop that declares nothing (`for (d of list)`, `for
  // ([d] in object)`) and of `++` or `--`.
  const assigned = (target) => {
    if (ts.isIdentifier(target)) declared.set(target.text, (declared.get(target.text) ?? 0) + 1);
    else if (ts.isParenthesizedExpression(target)) assigned(target.expression);
    else if (ts.isArrayLiteralExpression(target)) target.elements.forEach(assigned);
    else if (ts.isSpreadElement(target) || ts.isSpreadAssignment(target)) assigned(target.expression);
    else if (ts.isObjectLiteralExpression(target))
      for (const property of target.properties) {
        if (ts.isPropertyAssignment(property)) assigned(property.initializer);
        else if (ts.isShorthandPropertyAssignment(property)) assigned(property.name);
        else if (ts.isSpreadAssignment(property)) assigned(property.expression);
      }
    else if (ts.isBinaryExpression(target) && target.operatorToken.kind === ts.SyntaxKind.EqualsToken)
      assigned(target.left);
  };
  const STEPS = [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken];
  const visit = (node) => {
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment
    )
      assigned(node.left);
    else if ((ts.isForOfStatement(node) || ts.isForInStatement(node)) && !ts.isVariableDeclarationList(node.initializer))
      assigned(node.initializer);
    else if ((ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) && STEPS.includes(node.operator))
      assigned(node.operand);
    if (
      (ts.isVariableDeclaration(node) ||
        ts.isParameter(node) ||
        ts.isFunctionDeclaration(node) ||
        ts.isFunctionExpression(node) ||
        ts.isClassLike(node) ||
        ts.isBindingElement(node)) &&
      node.name &&
      ts.isIdentifier(node.name)
    ) {
      const name = node.name.text;
      declared.set(name, (declared.get(name) ?? 0) + 1);
      if (
        ts.isVariableDeclaration(node) &&
        node.initializer &&
        ts.isStringLiteralLike(node.initializer) &&
        ts.isVariableStatement(node.parent.parent) &&
        ts.isSourceFile(node.parent.parent.parent)
      ) {
        constants.set(name, node.initializer.text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  for (const name of [...constants.keys()]) if (declared.get(name) !== 1) constants.delete(name);
  return constants;
}

/**
 * Whether a function around an identifier binds its name (a parameter, a
 * variable or a function declared in it): then the identifier is that
 * value, not the top-level function of the same name.
 */
function boundLocally(identifier) {
  const name = identifier.text;
  const names = (binding, into = []) => {
    if (ts.isIdentifier(binding)) into.push(binding.text);
    else if (ts.isObjectBindingPattern(binding) || ts.isArrayBindingPattern(binding))
      for (const element of binding.elements) if (!ts.isOmittedExpression(element)) names(element.name, into);
    return into;
  };
  // Where a declaration holds: `var` and a parameter in their function,
  // `let`, `const` and a function declared in a block in that block.
  const holds = (declaration) => {
    const blockScoped =
      ts.isFunctionDeclaration(declaration) ||
      (ts.getCombinedNodeFlags(declaration) & ts.NodeFlags.BlockScoped) !== 0;
    const isScope = (node) =>
      ts.isSourceFile(node) ||
      ts.isFunctionLike(node) ||
      (blockScoped &&
        (ts.isBlock(node) || ts.isCaseBlock(node) || ts.isForStatement(node) || ts.isForInStatement(node) || ts.isForOfStatement(node)));
    // A caught error's name holds in its `catch` only.
    let scope = declaration.parent;
    if (!ts.isCatchClause(scope)) while (scope && !isScope(scope)) scope = scope.parent;
    return scope !== undefined && identifier.pos >= scope.pos && identifier.end <= scope.end;
  };
  for (let scope = identifier.parent; scope && !ts.isSourceFile(scope); scope = scope.parent) {
    if (!ts.isFunctionLike(scope)) continue;
    if (scope.parameters.some((parameter) => names(parameter.name).includes(name))) return true;
    let found = false;
    const visit = (node) => {
      if (found) return;
      const declared =
        ((ts.isVariableDeclaration(node) && names(node.name).includes(name)) ||
          (ts.isFunctionDeclaration(node) && node.name?.text === name)) &&
        holds(node);
      if (declared) found = true;
      // A function declared in the scope binds its name here; what it holds
      // is its own scope.
      else if (!ts.isFunctionLike(node)) ts.forEachChild(node, visit);
    };
    if (scope.body) ts.forEachChild(scope.body, visit);
    if (found) return true;
  }
  return false;
}

/**
 * Whether an expression is what one of `writers` (`serverLifecycle`)
 * returns: the expression of a `return` of the top-level function
 * declaration of that name (a nested one of the same name is another
 * function), also a branch of a conditional or a fallback there.
 */
export function isReturnedBy(node, writers) {
  const value = valueOf(node);
  const statement = value.parent;
  if (!statement || !ts.isReturnStatement(statement) || statement.expression !== value) return false;
  let scope = statement.parent;
  while (scope && !ts.isFunctionLike(scope)) scope = scope.parent;
  return (
    scope !== undefined &&
    ts.isFunctionDeclaration(scope) &&
    ts.isSourceFile(scope.parent) &&
    scope.name !== undefined &&
    writers.has(scope.name.text)
  );
}

/**
 * Whether a literal is the text a provider reports as its current step,
 * `report.step("Snapshotting the filesystem…")`. A machine provider's step
 * becomes the machine's lifecycle message (#174), an environment provider's
 * the step of a thread's setup.
 */
export function isReportedStep(node) {
  // Climb to the argument through the branches of `a ? "x" : "y"`, a
  // fallback (`a ?? "x"`) and parentheses, never through a condition
  // (bb 0.52's enrollment: `state === "enrolled" ? "Starting enrolled
  // machine" : "Bootstrapping machine"`).
  const argument = valueOf(node);
  const call = argument.parent;
  if (!call || !ts.isCallExpression(call) || call.arguments[0] !== argument) return false;
  const callee = call.expression;
  if (!ts.isPropertyAccessExpression(callee) || callee.name.text !== "step") return false;
  const target = callee.expression;
  return (
    (ts.isIdentifier(target) && target.text === "report") ||
    (ts.isPropertyAccessExpression(target) && target.name.text === "report")
  );
}

/**
 * What the filters read in place of each `${…}`: a digit, so a template
 * with words around its values reads like the label bb shows ("0
 * processors", "Machine: 0") and one of values and code alone (`${a}px`,
 * `/threads/${id}`, `${a} ${b}`) like the value or the code it is.
 */
const SLOT_FILLER = "0";

/**
 * A template literal with substitutions (`` `${n} processors` ``): its
 * shape, each `${…}` replaced by `SLOT` ("{} processors"), and the text the
 * filters of plain strings read (`SLOT_FILLER` in each slot), a
 * substitution that names one of `constants` (a `Map` of name to text,
 * `serverLifecycle`) as its text; `null` for
 * any other node and for a tagged template (`` css`…` ``, `String.raw`),
 * which is code. Whitespace is collapsed as in a string's key.
 */
export function templateOf(node, constants) {
  if (!ts.isTemplateExpression(node)) return null;
  if (node.parent && ts.isTaggedTemplateExpression(node.parent)) return null;
  // A substitution that names one of `constants` is its text, not a slot.
  let shape = node.head.text;
  let raw = node.head.text;
  for (const span of node.templateSpans) {
    const constant =
      constants instanceof Map && ts.isIdentifier(span.expression) ? constants.get(span.expression.text) : undefined;
    shape += (constant ?? SLOT) + span.literal.text;
    raw += (constant ?? SLOT_FILLER) + span.literal.text;
  }
  return { shape: shape.replace(/\s+/g, " ").trim(), raw };
}

function extractFrom(bundle, found, templates, lines) {
  const kind = bundleClass(bundle);
  if (kind === null) return;
  const source = readFileSync(bundle.path, "utf8");
  const file = ts.createSourceFile(
    bundle.path,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  // A plain literal is a string of the snapshot (`found`). A template literal
  // with substitutions is a template (`templates`), by its shape, under the
  // same filters: bb renders it as one text node with variable content,
  // which an exact-match key cannot translate, so such a label gets a
  // template in dict/<lang>/patterns.json (the Links hint of #79, "Delete 3
  // threads?"), and the list of shapes shows what a release added (#198).
  const lifecycle = kind === "server" ? serverLifecycle(file) : null;
  // A plugin's server (its entry and the chunks it imports) registers its
  // agent tools; a host daemon or a worker has no `agents.registerTool`.
  // The server's string constants are read for those descriptions only:
  // its other templates keep their slots.
  const pluginServer = kind === "backend" && bundle.where.endsWith("/server");
  const constants = pluginServer ? stringConstants(file) : null;
  // The rows of a plugin server's cards (#419): their builders, once a bundle.
  const builders = pluginServer ? cardRowBuilders(file) : null;
  // The lists whose entries' property an app shows under another name (#451).
  const mapped = kind === "app" ? shownAsProperties(file) : null;
  const visit = (node) => {
    // An agent tool's description, filed as `registerTool.description`
    // (#342), not under the property's name: a test requires it in every
    // language.
    const tool = pluginServer ? agentToolDescription(node, constants) : null;
    if (tool !== null) {
      if (isToolDescriptionText(tool)) record(found, tool, bundle.where, AGENT_TOOL_DESCRIPTION);
      ts.forEachChild(node, visit);
      return;
    }
    const literal = literalText(node);
    const template = literal === null ? templateOf(node, lifecycle?.constants) : null;
    // A template whose every slot is a constant is a string.
    const whole = template !== null && !template.shape.includes(SLOT);
    const raw = literal ?? template?.raw ?? null;
    if (raw !== null) {
      const into = template === null || whole ? found : templates;
      const key = template === null || whole ? raw : template.shape;
      if (isReportedStep(node)) {
        if (looksLikeText(raw)) record(into, key, bundle.where, "report.step");
      } else if (kind === "server") {
        if (looksLikeText(raw) && (isHostStatusMessage(node) || isReturnedBy(node, lifecycle.writers))) {
          record(into, key, bundle.where, "statusMessage");
        } else if (looksLikeText(raw) && isBuiltInCommandDescription(node)) {
          record(into, key, bundle.where, "description");
        } else if (looksLikeText(raw) && isServerAccessText(node)) {
          // A server access provider's name, description or availability (#451).
          record(into, key, bundle.where, heldBy(node).name);
        } else if (isPlaceLineText(raw) && isCapabilityDetail(node)) {
          // Filed as `capabilitySummary.detail` (#363): a test requires it in every language.
          record(into, key, bundle.where, CAPABILITY_DETAIL);
        }
      } else if (builders !== null && cardRowPosition(node, builders) !== null) {
        // Filed as `cardRow.label`, `cardRow.value`, `cardRow.detail`
        // (#419): a test requires each in every language.
        if (isPlaceLineText(raw)) record(into, key, bundle.where, cardRowPosition(node, builders));
      } else if (pluginServer && isCliCommandSummary(node)) {
        // Filed as `cli.register.summary` (#363), not under `summary`: a
        // test requires it in every language.
        if (isPlaceLineText(raw)) record(into, key, bundle.where, CLI_COMMAND_SUMMARY);
      } else if (kind === "backend" && isProviderName(node)) {
        if (looksLikeText(raw)) record(into, key, bundle.where, "name");
      } else {
        const position = positionOf(node);
        if (accepts(kind, position, raw, besideElement(node))) {
          record(into, key, bundle.where, position);
          // Shown under another name too (`shownAs`): "brief" as a menu item's "description".
          if (mapped !== null && mapped.size > 0) for (const shown of shownAs(node, mapped)) record(into, key, bundle.where, shown);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  // The lines an app splits into pieces (tools/split-lines.mjs, #474).
  if (kind === "app" && lines !== undefined) {
    for (const children of linesOf(file)) {
      const key = lineKey(children);
      let line = lines.get(key);
      if (!line) lines.set(key, (line = { children, where: new Set() }));
      line.where.add(bundle.where);
    }
  }
}

function record(found, raw, where, position) {
  const en = raw.replace(/\s+/g, " ").trim();
  let entry = found.get(en);
  if (!entry) found.set(en, (entry = { where: new Set(), as: new Set() }));
  entry.where.add(where);
  entry.as.add(position);
}

/** Names and descriptions of built-in plugins and marketplace categories. */
function extractManifests(appDir, found) {
  const plugins = join(appDir, "server", "dist", "builtin-plugins");
  for (const plugin of readdirSync(plugins).sort()) {
    const manifest = join(plugins, plugin, "package.json");
    if (!existsSync(manifest)) continue;
    const bb = JSON.parse(readFileSync(manifest, "utf8")).bb ?? {};
    for (const field of ["name", "description"]) {
      if (typeof bb[field] === "string" && /[A-Za-z]{2}/.test(bb[field])) {
        record(found, bb[field], `plugin:${plugin}`, `manifest.${field}`);
      }
    }
  }
  const catalog = join(plugins, "marketplace.json");
  if (existsSync(catalog)) {
    const walk = (value) => {
      if (Array.isArray(value)) return value.forEach(walk);
      if (value && typeof value === "object") {
        for (const [key, inner] of Object.entries(value)) {
          if (
            ["displayName", "description", "name"].includes(key) &&
            typeof inner === "string" &&
            /[A-Za-z]{2}/.test(inner) &&
            !/^[a-z0-9-]+$/.test(inner)
          ) {
            record(found, inner, "marketplace", key);
          } else walk(inner);
        }
      }
    };
    walk(JSON.parse(readFileSync(catalog, "utf8")));
  }
}

/** Recorded entries as sorted snapshot lines, the text under `field`. */
function snapshotLines(found, field) {
  return [...found.entries()]
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([text, entry]) => ({
      [field]: text,
      where: [...entry.where].sort(),
      as: [...entry.as].sort(),
    }));
}

/** Recorded split lines as sorted snapshot lines: `{ children, where }`. */
function splitLines(lines) {
  return [...lines.entries()]
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([, line]) => ({ children: line.children, where: [...line.where].sort() }));
}

/**
 * The snapshots of a bb-app package from one pass over its bundles: the
 * strings (`{ en, where, as }`), the templates (`{ shape, where, as }`)
 * and the lines its apps split into pieces (`{ children, where }`,
 * tools/split-lines.mjs).
 */
export function extractSnapshot(appDir) {
  const found = new Map();
  const templates = new Map();
  const lines = new Map();
  for (const bundle of listBundles(appDir)) extractFrom(bundle, found, templates, lines);
  extractManifests(appDir, found);
  return { strings: snapshotLines(found, "en"), templates: snapshotLines(templates, "shape"), lines: splitLines(lines) };
}

/** The strings of a bb-app package (`extractSnapshot`). */
export function extract(appDir) {
  return extractSnapshot(appDir).strings;
}

/** The templates of a bb-app package (`extractSnapshot`). */
export function extractTemplates(appDir) {
  return extractSnapshot(appDir).templates;
}

// ---------------------------------------------------------------------------
// Dictionaries
// ---------------------------------------------------------------------------

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** Every English key a language has an opinion about (translated or not). */
function knownKeys(dictDir, lang) {
  const keys = new Set();
  const langDir = join(dictDir, lang);
  const files = [];
  if (existsSync(join(langDir, "src"))) {
    for (const file of readdirSync(join(langDir, "src")).sort()) {
      if (file.endsWith(".json")) files.push(join(langDir, "src", file));
    }
  }
  if (existsSync(join(langDir, "core.json"))) files.push(join(langDir, "core.json"));
  for (const file of files)
    for (const entry of readJson(file)) keys.add(normalizeKey(entry.en));
  return keys;
}

/**
 * Keys no language should translate: sentence fragments (dict/exclude.json)
 * and candidates a translator confirmed never reach the screen
 * (dict/source/not-ui.json, a plain sorted list of strings).
 */
function excludedKeys(dictDir) {
  const keys = new Set();
  const exclude = join(dictDir, "exclude.json");
  if (existsSync(exclude)) {
    for (const entry of readJson(exclude)) keys.add(normalizeKey(entry.en));
  }
  const notUi = join(dictDir, "source", "not-ui.json");
  if (existsSync(notUi)) {
    for (const text of readJson(notUi)) keys.add(normalizeKey(text));
  }
  return keys;
}

function languages(dictDir) {
  return readdirSync(dictDir)
    .filter((name) => /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(name))
    .sort();
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

/**
 * Writes files that belong together (the snapshot of strings, of templates
 * and their meta.json): each into a temporary file next to it first, then
 * each into place. A failure leaves every file as it was, so the next run
 * still compares the release with the previous snapshot.
 */
export function replaceTogether(files) {
  const temporary = files.map(([path]) => `${path}.${process.pid}.tmp`);
  const before = files.map(([path]) => (existsSync(path) ? readFileSync(path) : null));
  const replaced = [];
  try {
    files.forEach(([, body], index) => writeFileSync(temporary[index], body));
    files.forEach(([path], index) => {
      renameSync(temporary[index], path);
      replaced.push(index);
    });
  } catch (error) {
    for (const index of replaced) {
      const [path] = files[index];
      if (before[index] === null) rmSync(path, { force: true });
      else writeFileSync(path, before[index]);
    }
    for (const path of temporary) {
      try {
        rmSync(path, { force: true });
      } catch {
        // Not ours to remove (a directory in the way): the error says why.
      }
    }
    throw error;
  }
}

/**
 * `npm run strings`: `args` as on the command line, `root` the repository
 * whose dict/ it reads and, with `--write`, updates, `log` where the report
 * goes (stderr). Everything that can fail on the repository's files (a
 * dictionary, the exclusion list) is read before anything is written, so a
 * failed run leaves the previous snapshot in place, and with it the diff of
 * the release.
 */
export function main(args = process.argv.slice(2), { root = REPOSITORY, log = (line) => process.stderr.write(`${line}\n`) } = {}) {
  const { values } = parseArgs({
    args,
    options: {
      version: { type: "string" },
      "bb-app": { type: "string" },
      write: { type: "boolean", default: false },
      todo: { type: "string" },
      out: { type: "string" },
    },
  });
  const dictDir = join(root, "dict");
  const sourceDir = join(dictDir, "source");
  const snapshotPath = join(sourceDir, "bb-app.jsonl");
  const templatesPath = join(sourceDir, "bb-templates.jsonl");
  const linesPath = join(sourceDir, "bb-lines.jsonl");
  const metaPath = join(sourceDir, "meta.json");

  const fetched = values["bb-app"] ? null : fetchPackage(values.version ?? "latest");
  const appDir = values["bb-app"] ?? fetched.dir;
  try {
    const version = readJson(join(appDir, "package.json")).version;
    const { strings, templates, lines: split } = extractSnapshot(appDir);
    const current = new Set(strings.map((entry) => entry.en));

    const previous = readJsonl(snapshotPath);
    const previousTemplates = readJsonl(templatesPath);
    const previousMeta = existsSync(metaPath) ? readJson(metaPath) : null;
    log(`bb-app ${version}: ${strings.length} candidate strings, ${templates.length} templates, ${split.length} split lines`);
    if (previous) {
      const before = new Set(previous.map((entry) => entry.en));
      const added = strings.filter((entry) => !before.has(entry.en)).length;
      const removed = previous.filter((entry) => !current.has(entry.en)).length;
      log(`since snapshot of ${previousMeta?.bbApp ?? "?"}: +${added} −${removed}`);
    }
    // The templates a release added or removed, in full: a handful, each
    // wants a look at its template in patterns.json.
    if (previousTemplates) {
      const before = new Set(previousTemplates.map((entry) => entry.shape));
      const now = new Set(templates.map((entry) => entry.shape));
      const added = templates.filter((entry) => !before.has(entry.shape));
      const removed = previousTemplates.filter((entry) => !now.has(entry.shape));
      log(`templates since snapshot of ${previousMeta?.bbApp ?? "?"}: +${added.length} −${removed.length}`);
      for (const entry of added) log(`  + ${JSON.stringify(entry.shape)}  (${entry.where.join(", ")})`);
      for (const entry of removed) log(`  − ${JSON.stringify(entry.shape)}  (${entry.where.join(", ")})`);
    }

    const excluded = excludedKeys(dictDir);
    for (const lang of languages(dictDir)) {
      const known = knownKeys(dictDir, lang);
      const open = strings.filter(
        (entry) => !known.has(entry.en) && !excluded.has(entry.en),
      ).length;
      const stale = [...known].filter((key) => !current.has(key)).length;
      log(
        `${lang}: ${known.size} keys, ${open} candidates without an entry, ${stale} keys not in this bb`,
      );
    }

    // A new template that no language's template covers and nobody
    // excluded: what the release has to look at (#198). A warning only; a
    // malformed exclusion list fails here, before anything is written.
    const check = checkTemplates(templates, languageShapes(dictDir), readExclusions(join(root, EXCLUSIONS_FILE)));
    for (const line of templateReport(check, version)) log(line);

    // The todo list first: a `--out` that cannot be written fails before
    // the snapshot changes.
    if (values.todo) {
      const known = knownKeys(dictDir, values.todo);
      const todo = strings
        .filter((entry) => !known.has(entry.en) && !excluded.has(entry.en))
        .map((entry) => ({ tier: tierOf(entry), ...entry }))
        .sort((left, right) => left.tier - right.tier || (left.en < right.en ? -1 : 1));
      const tiers = Object.entries(Object.groupBy(todo, (entry) => entry.tier));
      // Tier 4 stays English on purpose (#160): listed, not open work.
      const note = (tier) => (tier === "4" ? " (developer plugins, English on purpose)" : "");
      log(
        `todo ${values.todo}: ${tiers.map(([tier, rows]) => `tier ${tier}: ${rows.length}${note(tier)}`).join(", ")}`,
      );
      const body = JSON.stringify(todo, null, 1) + "\n";
      if (values.out) writeFileSync(values.out, body);
      else process.stdout.write(body);
    }

    if (values.write) {
      const lines = (rows) => rows.map((entry) => JSON.stringify(entry)).join("\n") + "\n";
      replaceTogether([
        [snapshotPath, lines(strings)],
        [templatesPath, lines(templates)],
        [linesPath, lines(split)],
        [
          metaPath,
          JSON.stringify({ bbApp: version, strings: strings.length, templates: templates.length, lines: split.length }, null, 2) + "\n",
        ],
      ]);
      log(`wrote ${relative(root, snapshotPath)}, ${relative(root, templatesPath)} and ${relative(root, linesPath)}`);
    }
  } finally {
    fetched?.cleanup();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
