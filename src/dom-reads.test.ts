/**
 * Every member the plugin's modules read on a node or a document goes
 * through src/dom.ts (#436, #433): a lint over the sources with
 * TypeScript's checker.
 *
 * A form's controls named like one of its members hide that member on the
 * form, a page's named forms and images (`<form name="body">`) hide the
 * document's: HTMLFormElement's and Document's named properties are
 * [LegacyOverrideBuiltIns]. So a member read on a value that may be a form
 * or a document, one typed `Node`, `Element`, `HTMLElement`, `Document`
 * (`RECEIVERS`), also through an optional chain, an index or a
 * destructuring, is a read src/dom.ts makes as the prototypes have it.
 * What is read directly:
 *
 * - a value typed as something that is never a form nor a document: a text
 *   (`Text.data`, its `parentElement`), an element of another kind
 *   (`HTMLInputElement`, the `h1` a query by tag gives, the `<style>` the
 *   plugin makes), a window, a record, a list;
 * - the files of `EXCEPTIONS`, each with its reason.
 */
import { readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * The types of a value that may be a form or a document. A union is such
 * a value if one of its members is (`Element | null`); an intersection if
 * each of its parts is (`EventTarget & HTMLInputElement` is an input).
 */
const RECEIVERS = new Set([
  "Node",
  "ChildNode",
  "ParentNode",
  "Element",
  "HTMLElement",
  "SVGElement",
  "HTMLFormElement",
  "EventTarget",
  "Document",
  "DocumentOrShadowRoot",
  "NonElementParentNode",
  "HTMLOrSVGElement",
  "ElementCSSInlineStyle",
  "GlobalEventHandlers",
]);

/** The modules not linted, and why. */
const EXCEPTIONS: Readonly<Record<string, string>> = {
  "src/dom.ts": "the module the reads go through: it reads the members on the prototypes",
  // The plugin's own panel in bb's settings: React renders it and reads its
  // nodes and their document directly itself.
  "src/missing-strings.tsx": "the plugin's own React panel",
  "src/user-dictionary-editor.tsx": "the plugin's own React panel",
  "src/version-line.tsx": "the plugin's own React panel",
  "app.tsx": "the plugin's own React panel",
  "components/": "the plugin's own React components",
};

/** The plugin's sources: every module of src/ but tests, and the app's. */
function sources(): string[] {
  const files: string[] = [];
  const walk = (directory: string) => {
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && !entry.name.endsWith(".d.ts")) files.push(path);
    }
  };
  for (const directory of ["src", "components", "lib", "hooks"]) walk(directory);
  files.push("app.tsx", "server.ts");
  return files;
}

function excepted(file: string): boolean {
  return Object.keys(EXCEPTIONS).some((exception) => (exception.endsWith("/") ? file.startsWith(exception) : file === exception));
}

/** Whether `type` may be a form or a document (`RECEIVERS`). */
function mayBeHidden(checker: ts.TypeChecker, type: ts.Type): boolean {
  return (type.isUnion() ? type.types : [type]).some((member) => {
    if (member.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined)) return false;
    const parts = member.isIntersection() ? member.types : [member];
    return parts.every((part) => {
      const symbol = part.getSymbol() ?? part.aliasSymbol;
      return RECEIVERS.has(symbol === undefined ? checker.typeToString(part) : symbol.getName());
    });
  });
}

/** The direct reads of `files` (paths from the root): `file:line receiver.member`. */
function directReads(files: readonly string[], extra: Readonly<Record<string, string>> = {}): string[] {
  const config = ts.getParsedCommandLineOfConfigFile(join(root, "tsconfig.json"), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
      throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
    },
  })!;
  const host = ts.createCompilerHost(config.options);
  const read = host.readFile.bind(host);
  const exists = host.fileExists.bind(host);
  const virtual = new Map(Object.entries(extra).map(([file, text]) => [join(root, file), text]));
  host.readFile = (file) => virtual.get(file) ?? read(file);
  host.fileExists = (file) => virtual.has(file) || exists(file);
  const names = [...files, ...Object.keys(extra)].map((file) => join(root, file));
  const program = ts.createProgram({ rootNames: names, options: config.options, host });
  const checker = program.getTypeChecker();
  const found: string[] = [];
  for (const name of names) {
    const source = program.getSourceFile(name)!;
    const where = (node: ts.Node) => `${relative(root, name)}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`;
    const visit = (node: ts.Node): void => {
      if (ts.isPropertyAccessExpression(node) && mayBeHidden(checker, checker.getTypeAtLocation(node.expression))) {
        found.push(`${where(node)} ${node.expression.getText(source)}.${node.name.text}`);
      } else if (ts.isElementAccessExpression(node) && mayBeHidden(checker, checker.getTypeAtLocation(node.expression))) {
        found.push(`${where(node)} ${node.expression.getText(source)}[${node.argumentExpression.getText(source)}]`);
      } else if (
        ts.isObjectBindingPattern(node) &&
        ts.isVariableDeclaration(node.parent) &&
        node.parent.initializer !== undefined &&
        mayBeHidden(checker, checker.getTypeAtLocation(node.parent.initializer))
      ) {
        found.push(`${where(node)} ${node.getText(source)} = ${node.parent.initializer.getText(source)}`);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

describe("the members the plugin reads on nodes and documents (#436, #433)", () => {
  it("finds a direct read on a value that may be a form or a document, and only there", () => {
    const fixture = [
      "declare const element: Element | null;",
      "declare const node: Node;",
      "declare const doc: Document;",
      "declare const input: HTMLInputElement;",
      "declare const text: Text;",
      "declare const target: EventTarget & HTMLInputElement;",
      'export const a = element?.closest("a");',
      "export const b = node.parentElement;",
      "export const c = doc.body;",
      'export const d = element!["id"];',
      "export const { id } = element!;",
      "export const e = input.value + text.data + target.value + text.parentElement;",
      'export const f = document.querySelector("p");',
    ].join("\n");
    expect(directReads([], { "src/dom-reads-fixture.ts": fixture })).toEqual([
      "src/dom-reads-fixture.ts:7 element.closest",
      "src/dom-reads-fixture.ts:8 node.parentElement",
      "src/dom-reads-fixture.ts:9 doc.body",
      'src/dom-reads-fixture.ts:10 element![\"id\"]',
      "src/dom-reads-fixture.ts:11 { id } = element!",
      "src/dom-reads-fixture.ts:13 document.querySelector",
    ]);
  }, 60_000); // TypeScript's checker over lib.dom: seconds.

  it("finds none in the plugin's modules: they read through src/dom.ts", () => {
    const files = sources().filter((file) => !excepted(file));
    expect(files).toContain("src/translator.ts");
    expect(files).toContain("src/settings-search-ui.ts");
    expect(directReads(files)).toEqual([]);
  }, 120_000); // TypeScript's checker over every module of the plugin: seconds, more on a busy host.

  it("names exceptions that are there", () => {
    const files = sources();
    for (const exception of Object.keys(EXCEPTIONS)) {
      expect(
        files.some((file) => (exception.endsWith("/") ? file.startsWith(exception) : file === exception)),
        exception,
      ).toBe(true);
    }
  });
});
