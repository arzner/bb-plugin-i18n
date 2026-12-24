/**
 * The plugin's own matching engine for the page of the live check (#280):
 * src/patterns.ts (templates, work summaries), src/rows.ts (rows),
 * src/name-hints.ts and src/queued-status.ts (the texts of a place, #452),
 * src/summary-status.ts (a timeline row's hint with bb's status, #464),
 * transpiled from TypeScript as they are (comments left out); none imports
 * a module but src/dom.ts, which is inlined in its place. The page runs
 * them to tell what the plugin writes for a work summary of several
 * concepts (`summaryMatcher` of tools/livecheck-screens.mjs) and for a
 * text it translates by the place it stands in (`nameHintMatcher`), so the
 * check reads those as the plugin does instead of re-deriving them. So it
 * runs src/queued-status.ts to tell bb's status in a queued message's
 * protected row (#352).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

/**
 * The modules of src/ a module run in the page may import, each without
 * imports of its own: src/dom.ts, the DOM as the prototypes have it (#414,
 * which src/queued-status.ts reads through).
 */
const PAGE_IMPORTS = new Map([["./dom.js", "dom.ts"]]);

/**
 * A module of src/ as JavaScript with CommonJS exports (`exports.compilePatterns = …`),
 * a module of `PAGE_IMPORTS` it imports inlined in its place.
 */
function transpile(root, file) {
  const source = readFileSync(join(root, "src", file), "utf8");
  const { outputText } = ts.transpileModule(source, {
    // The page script is sent to every page: without the comments it is a third smaller.
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, removeComments: true },
    fileName: file,
  });
  const output = outputText.replace(/\brequire\("([^"]+)"\)/g, (call, id) => {
    const imported = PAGE_IMPORTS.get(id);
    return imported === undefined || imported === file ? call : scoped(root, imported);
  });
  // The page has no modules to load: a module that came to import another
  // needs it inlined here too.
  if (/\brequire\(/.test(output)) throw new Error(`src/${file} imports a module: the live check's page cannot load it`);
  return output;
}

/**
 * The source of a function expression that returns `{ patterns, rows,
 * names, queued, status }`, the exports of src/patterns.ts, src/rows.ts,
 * src/name-hints.ts, src/queued-status.ts and src/summary-status.ts of the checkout at `root`,
 * each module in a scope of its own. It uses nothing outside itself, so `pageScript` can inline it
 * in the page.
 */
export function engineSource(root) {
  return (
    `function () {\nreturn { patterns: ${scoped(root, "patterns.ts")}, rows: ${scoped(root, "rows.ts")}, ` +
    `names: ${scoped(root, "name-hints.ts")}, queued: ${scoped(root, "queued-status.ts")}, ` +
    `status: ${scoped(root, "summary-status.ts")} };\n}`
  );
}

/**
 * The source of an expression whose value is the exports of
 * src/queued-status.ts of the checkout at `root` (`queuedArea`): where in
 * a queued message's protected row the plugin translates bb's status
 * (#352). `pageScript` inlines it, so the check scores and measures those
 * texts as the plugin reads them.
 */
export function queuedSource(root) {
  return scoped(root, "queued-status.ts");
}

/**
 * The source of an expression whose value is the exports of src/dom.ts of
 * the checkout at `root`: the DOM as the prototypes have it, which a form's
 * named fields cannot cover (#361). `pageScript` inlines it for `scanPage`.
 */
export function domSource(root) {
  return scoped(root, "dom.ts");
}

/**
 * A module of src/ in a scope of its own, an expression of its exports.
 * `exports` as a parameter: the module's "use strict" stays the first
 * statement of its function, its directive.
 */
function scoped(root, file) {
  return `((exports) => {\n${transpile(root, file)}\nreturn exports;\n})({})`;
}
