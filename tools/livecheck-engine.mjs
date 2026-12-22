/**
 * The plugin's own matching engine for the page of the live check (#280):
 * src/patterns.ts (templates, work summaries) and src/rows.ts (rows), which
 * have no imports, transpiled from TypeScript as they are. The page runs
 * them to tell what the plugin writes for a work summary of several
 * concepts (`summaryMatcher` of tools/livecheck-screens.mjs), so the check
 * reads a summary as the plugin does instead of re-deriving it.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

/** A module of src/ as JavaScript with CommonJS exports (`exports.compilePatterns = …`). */
function transpile(root, file) {
  const source = readFileSync(join(root, "src", file), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  });
  // The page has no modules to load: a module that came to import one
  // needs it inlined here too.
  if (/\brequire\(/.test(outputText)) throw new Error(`src/${file} imports a module: the live check's page cannot load it`);
  return outputText;
}

/**
 * The source of a function expression that returns `{ patterns, rows }`,
 * the exports of src/patterns.ts and src/rows.ts of the checkout at
 * `root`, each module in a scope of its own. It uses nothing outside
 * itself, so `pageScript` can inline it in the page.
 */
export function engineSource(root) {
  // `exports` as a parameter: the module's "use strict" stays the first
  // statement of its function, its directive.
  const scoped = (file) => `((exports) => {\n${transpile(root, file)}\nreturn exports;\n})({})`;
  return `function () {\nreturn { patterns: ${scoped("patterns.ts")}, rows: ${scoped("rows.ts")} };\n}`;
}
