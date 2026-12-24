/**
 * Every member the plugin's modules read on a node or a document goes
 * through src/dom.ts (#436, #433): a lint over the sources with
 * TypeScript's checker.
 *
 * A form's controls named like one of its members hide that member on the
 * form, a page's named forms and images (`<form name="body">`) hide the
 * document's: HTMLFormElement's and Document's named properties are
 * [LegacyOverrideBuiltIns]. So a member read on a value that may be a form
 * or a document is a read src/dom.ts makes as the prototypes have it. Such
 * a value's type (`mayBeHidden`):
 *
 * - a DOM interface a form or a document is (`Node`, `Element`,
 *   `HTMLElement`, `ChildNode`, `ARIAMixin`, `Document`, `HTMLDocument`, …,
 *   after their prototype chains in lib.dom);
 * - another type a form or a document is assignable to, with members
 *   lib.dom declares (`Pick<Document, "body">`, not a type of the
 *   plugin's that a form's `id` and `name` would satisfy);
 * - a type parameter whose constraint is one (`T extends Element`), a
 *   union with one (`Element | null`), an intersection with one and no
 *   part a form or a document is not (`HTMLElement & { extra?: string }`,
 *   but `EventTarget & HTMLInputElement` is an input).
 *
 * A read is a property access, also through an optional chain, an index,
 * a destructuring (of a declaration, a parameter, a `for…of`, an
 * assignment, nested), an `in` and the reflective reads (`Reflect.get`,
 * `Object.hasOwn`, `Object.prototype.hasOwnProperty.call`, …). What is read
 * directly:
 *
 * - a value typed as something that is never a form nor a document: a text
 *   (`Text.data`, its `parentElement`), an element of another kind
 *   (`HTMLInputElement`, the `h1` a query by tag gives, the `<style>` the
 *   plugin makes), a window, a record, a list;
 * - the files of `EXCEPTIONS`, each with its reason.
 */
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { describe, expect, it } from "vitest";

/** The repository's root, with `/` as TypeScript writes its paths (also on Windows). */
const root = join(dirname(fileURLToPath(import.meta.url)), "..").replaceAll("\\", "/");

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

/** Whether `file` (a path from the root) is one of the plugin's modules: no test, no test setup, no declarations. */
function own(file: string): boolean {
  return (
    !file.startsWith("../") &&
    !file.startsWith("node_modules/") &&
    !/\.d\.[cm]?ts$/.test(file) &&
    !/\.test\.[cm]?tsx?$/.test(file) &&
    !file.startsWith("vitest.") &&
    /\.[cm]?tsx?$/.test(file)
  );
}

function excepted(file: string): boolean {
  return Object.keys(EXCEPTIONS).some((exception) => (exception.endsWith("/") ? file.startsWith(exception) : file === exception));
}

/** The project's configuration (tsconfig.json): its options and its files, every path with `/`. */
function project(): ts.ParsedCommandLine {
  return ts.getParsedCommandLineOfConfigFile(`${root}/tsconfig.json`, {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
      throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
    },
  })!;
}

/** The plugin's modules the project has (paths from the root). */
function sources(): string[] {
  return project()
    .fileNames.map((file) => relative(root, file).replaceAll("\\", "/"))
    .filter(own);
}

/** What a part of a type is to a form or a document `x`: one of its types, none of them, or a type that says nothing of it. */
type Verdict = "may-be" | "is-not" | "neutral";

/**
 * Whether a value of a type may be a form or a document, with the
 * program's checker (see the module's comment).
 */
function hiddenTypes(program: ts.Program): (type: ts.Type) => boolean {
  const checker = program.getTypeChecker();
  const declared = (name: string): ts.Type => {
    const symbol = checker.resolveName(name, undefined, ts.SymbolFlags.Type, false);
    if (symbol === undefined) throw new Error(`lib.dom has no ${name}`);
    return checker.getDeclaredTypeOfSymbol(symbol);
  };
  /** The interfaces `type` is, itself and up its bases (`HTMLFormElement`, `HTMLElement`, …, `EventTarget`). */
  const chain = (type: ts.Type, seen = new Set<ts.Symbol>()): Set<ts.Symbol> => {
    const symbol = type.getSymbol();
    if (symbol === undefined || seen.has(symbol)) return seen;
    seen.add(symbol);
    if (type.isClassOrInterface()) for (const base of checker.getBaseTypes(type)) chain(base, seen);
    return seen;
  };
  /** Whether lib.dom declares `symbol` (an interface, a member of one). */
  const fromDom = (symbol: ts.Symbol): boolean =>
    (symbol.declarations ?? []).some((declaration) => {
      const file = declaration.getSourceFile();
      return program.isSourceFileDefaultLibrary(file) && /(^|\/)lib\.dom(\.[a-z]+)?\.d\.ts$/.test(file.fileName);
    });
  const isDom = (symbol: ts.Symbol | undefined): symbol is ts.Symbol =>
    symbol !== undefined && (symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.Class)) !== 0 && fromDom(symbol);
  const targets = ["HTMLFormElement", "Document"].map((name) => {
    const type = declared(name);
    const names = new Set(checker.getPropertiesOfType(type).map((property) => property.getName()));
    return { type, symbol: type.getSymbol()!, chain: chain(type), names };
  });
  type Target = (typeof targets)[number];

  const verdict = (part: ts.Type, x: Target): Verdict => {
    if (part.flags & ts.TypeFlags.Instantiable) {
      const constraint = checker.getBaseConstraintOfType(part);
      return constraint === undefined || constraint === part ? "neutral" : partOf(constraint, x);
    }
    if (part.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Never | ts.TypeFlags.Null | ts.TypeFlags.Undefined)) {
      return "neutral";
    }
    const symbol = part.getSymbol();
    if (isDom(symbol)) {
      // A DOM interface by its prototype chain: `x`'s own or a base of
      // it, or one that has `x` among its bases (`HTMLDocument`). An
      // `HTMLSpanElement` is no form, whatever its members.
      return x.chain.has(symbol) || chain(checker.getDeclaredTypeOfSymbol(symbol)).has(x.symbol) ? "may-be" : "is-not";
    }
    // Any other type by the members it has from lib.dom that `x` has too
    // (`Pick<Document, "body">`): one with none says nothing of `x` (a
    // record, `{ extra?: string }` beside an element, a type of the
    // plugin's whose `id` and `name` a form would satisfy).
    const members = checker.getPropertiesOfType(part).filter((property) => x.names.has(property.getName()) && fromDom(property));
    if (members.length === 0) return "neutral";
    return checker.isTypeAssignableTo(x.type, part) ? "may-be" : "is-not";
  };
  /** A union by its members: one that may be `x` makes it so. */
  const partOf = (type: ts.Type, x: Target): Verdict => {
    const verdicts = (type.isUnion() ? type.types : [type]).map((member) => memberOf(member, x));
    return verdicts.includes("may-be") ? "may-be" : verdicts.includes("is-not") ? "is-not" : "neutral";
  };
  /** An intersection by its parts: it may be `x` if one part may be and none is not. */
  const memberOf = (type: ts.Type, x: Target): Verdict => {
    const verdicts = (type.isIntersection() ? type.types : [type]).map((part) => verdict(part, x));
    return verdicts.includes("is-not") ? "is-not" : verdicts.includes("may-be") ? "may-be" : "neutral";
  };
  const known = new Map<ts.Type, boolean>();
  return (type) => {
    let hidden = known.get(type);
    if (hidden === undefined) {
      hidden = targets.some((x) => partOf(type, x) === "may-be");
      known.set(type, hidden);
    }
    return hidden;
  };
}

/** The calls that read a member of their first argument (`Reflect.get(node, "id")`). */
const REFLECTIVE_READS = new Set([
  "Reflect.get",
  "Reflect.has",
  "Reflect.getOwnPropertyDescriptor",
  "Object.hasOwn",
  "Object.getOwnPropertyDescriptor",
  "Object.getOwnPropertyDescriptors",
  "Object.prototype.hasOwnProperty.call",
  "Object.prototype.propertyIsEnumerable.call",
]);

/** Whether `node` is the target of a destructuring assignment (`({ id } = element)`, `for ({ id } of elements)`), also nested in one. */
function assignedPattern(node: ts.ObjectLiteralExpression): boolean {
  const parent = node.parent;
  if (ts.isBinaryExpression(parent)) return parent.left === node && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;
  if (ts.isForOfStatement(parent) || ts.isForInStatement(parent)) return parent.initializer === node;
  if (ts.isPropertyAssignment(parent) && parent.initializer === node && ts.isObjectLiteralExpression(parent.parent)) {
    return assignedPattern(parent.parent);
  }
  if (ts.isArrayLiteralExpression(parent)) return arrayPattern(parent);
  if (ts.isSpreadElement(parent) && ts.isArrayLiteralExpression(parent.parent)) return arrayPattern(parent.parent);
  return false;
}

function arrayPattern(node: ts.ArrayLiteralExpression): boolean {
  const parent = node.parent;
  if (ts.isBinaryExpression(parent)) return parent.left === node && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;
  if (ts.isForOfStatement(parent) || ts.isForInStatement(parent)) return parent.initializer === node;
  if (ts.isPropertyAssignment(parent) && parent.initializer === node && ts.isObjectLiteralExpression(parent.parent)) {
    return assignedPattern(parent.parent);
  }
  if (ts.isArrayLiteralExpression(parent)) return arrayPattern(parent);
  return false;
}

/**
 * The direct reads of the plugin's modules not excepted (`files`, the
 * project's by default, paths from the root), with `extra` modules (path
 * from the root → text): `file:line read`.
 */
function directReads(files: readonly string[] = sources(), extra: Readonly<Record<string, string>> = {}): string[] {
  const config = project();
  const host = ts.createCompilerHost(config.options);
  const read = host.readFile.bind(host);
  const exists = host.fileExists.bind(host);
  const virtual = new Map(Object.entries(extra).map(([file, text]) => [`${root}/${file}`, text]));
  const path = (file: string) => file.replaceAll("\\", "/");
  host.readFile = (file) => virtual.get(path(file)) ?? read(file);
  host.fileExists = (file) => virtual.has(path(file)) || exists(file);
  const names = [...files, ...Object.keys(extra)].map((file) => `${root}/${file}`);
  const program = ts.createProgram({ rootNames: names, options: config.options, host });
  const checker = program.getTypeChecker();
  const mayBeHidden = hiddenTypes(program);
  const hidden = (node: ts.Node) => mayBeHidden(checker.getTypeAtLocation(node));
  const found: string[] = [];
  for (const source of program.getSourceFiles()) {
    const file = relative(root, source.fileName).replaceAll("\\", "/");
    if (!own(file) || excepted(file)) continue;
    const report = (node: ts.Node, read: string) =>
      found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1} ${read}`);
    const text = (node: ts.Node) => node.getText(source);
    const visit = (node: ts.Node): void => {
      if (ts.isPropertyAccessExpression(node) && hidden(node.expression)) {
        report(node, `${text(node.expression)}.${node.name.text}`);
      } else if (ts.isElementAccessExpression(node) && hidden(node.expression)) {
        report(node, `${text(node.expression)}[${text(node.argumentExpression)}]`);
      } else if (ts.isObjectBindingPattern(node) && hidden(node)) {
        // A declaration's, a parameter's, a `for…of`'s, nested in another.
        report(node, `${text(node)}: ${checker.typeToString(checker.getTypeAtLocation(node))}`);
      } else if (ts.isObjectLiteralExpression(node) && assignedPattern(node) && mayBeHidden(checker.getTypeOfAssignmentPattern(node))) {
        report(node, `${text(node)} = ${checker.typeToString(checker.getTypeOfAssignmentPattern(node))}`);
      } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.InKeyword && hidden(node.right)) {
        report(node, text(node));
      } else if (
        ts.isCallExpression(node) &&
        REFLECTIVE_READS.has(text(node.expression).replaceAll(/\s|\?/g, "")) &&
        node.arguments.length > 0 &&
        hidden(node.arguments[0]!)
      ) {
        report(node, text(node));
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
      // The types that may be a form or a document.
      "export function g<T extends Element>(el: T) { return el.id; }",
      "declare const extended: HTMLElement & { extra?: string };",
      "export const h = extended.title;",
      "declare const html: HTMLDocument;",
      "export const i = html.body;",
      "declare const child: NonDocumentTypeChildNode;",
      "export const j = child.nextElementSibling;",
      "declare const aria: ARIAMixin;",
      "export const k = aria.role;",
      'declare const picked: Pick<Document, "body">;',
      "export const l = picked.body;",
      // The reads besides a property access.
      "export function m({ localName }: Element) { return localName; }",
      "for (const { id: each } of [element!]) void each;",
      'let tag = "";',
      "({ localName: tag } = element!);",
      "declare const pair: { el: Element };",
      "export const { el: { id: inner } } = pair;",
      'export const n = "id" in element!;',
      'export const o = Reflect.get(element!, "id");',
      'export const p = Object.hasOwn(doc, "body");',
      'export const q = Object.getOwnPropertyDescriptor(doc, "body");',
      'export const r = Object.prototype.hasOwnProperty.call(node, "id");',
      "[node].forEach(({ textContent }) => textContent);",
      // None of these may be a form or a document.
      "declare const span: HTMLSpanElement;",
      "declare const record: Record<string, unknown>;",
      "export function s<T extends HTMLInputElement>(field: T) { return field.value; }",
      "export const { value } = input;",
      'export const t = span.title + record.id + window.name + ("id" in record) + Reflect.get(record, "id");',
      "export function u({ data }: Text, extra: HTMLInputElement & { extra?: string }) { return data + extra.value; }",
      "export const v = (target as EventTarget & HTMLInputElement & { extra?: string }).value;",
    ].join("\n");
    expect(directReads([], { "src/dom-reads-fixture.ts": fixture })).toEqual([
      "src/dom-reads-fixture.ts:7 element.closest",
      "src/dom-reads-fixture.ts:8 node.parentElement",
      "src/dom-reads-fixture.ts:9 doc.body",
      'src/dom-reads-fixture.ts:10 element!["id"]',
      "src/dom-reads-fixture.ts:11 { id }: Element",
      "src/dom-reads-fixture.ts:13 document.querySelector",
      "src/dom-reads-fixture.ts:14 el.id",
      "src/dom-reads-fixture.ts:16 extended.title",
      "src/dom-reads-fixture.ts:18 html.body",
      "src/dom-reads-fixture.ts:20 child.nextElementSibling",
      "src/dom-reads-fixture.ts:22 aria.role",
      "src/dom-reads-fixture.ts:24 picked.body",
      "src/dom-reads-fixture.ts:25 { localName }: Element",
      "src/dom-reads-fixture.ts:26 { id: each }: Element",
      "src/dom-reads-fixture.ts:28 { localName: tag } = Element",
      "src/dom-reads-fixture.ts:30 { id: inner }: Element",
      'src/dom-reads-fixture.ts:31 "id" in element!',
      'src/dom-reads-fixture.ts:32 Reflect.get(element!, "id")',
      'src/dom-reads-fixture.ts:33 Object.hasOwn(doc, "body")',
      'src/dom-reads-fixture.ts:34 Object.getOwnPropertyDescriptor(doc, "body")',
      'src/dom-reads-fixture.ts:35 Object.prototype.hasOwnProperty.call(node, "id")',
      "src/dom-reads-fixture.ts:36 { textContent }: Node",
    ]);
  }, 60_000); // TypeScript's checker over lib.dom: seconds.

  it("finds none in the plugin's modules: they read through src/dom.ts", () => {
    const files = sources();
    expect(files).toContain("src/translator.ts");
    expect(files).toContain("src/settings-search-ui.ts");
    expect(files).toContain("server.ts");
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
