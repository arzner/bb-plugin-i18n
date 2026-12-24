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
 *   after their prototype chains in lib.dom), a class or an interface
 *   that extends HTMLFormElement or Document;
 * - `Readonly`, `Partial`, `Required`, `Pick`, `Omit` of one;
 * - another type a form or a document is assignable to, with members
 *   lib.dom declares, not a type of the plugin's that a form's `id` and
 *   `name` would satisfy;
 * - a type parameter whose constraint is one (`T extends Element`), a
 *   union with one (`Element | null`), an intersection with one and no
 *   part a form or a document is not (`HTMLElement & { extra?: string }`,
 *   but `EventTarget & HTMLInputElement` is an input).
 *
 * A read is a property access, also through an optional chain, an index,
 * a destructuring (of a declaration by its initializer, of a parameter,
 * of a `for…of`, of an assignment, nested with its default), an `in`, a
 * `for…in` and the reflective reads of `REFLECTIVE_READS` by the callee's
 * name (`Reflect.get`, `Object.hasOwn`, `Object.hasOwnProperty.call`, …,
 * also parenthesized, by a static index or after `globalThis.`). The
 * lint goes by the types: a value typed `any`, or by a type of the
 * plugin's own that a form happens to fit, and a reflective read by
 * another name (an alias of `Reflect.get`) are not seen. What is read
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
    !/(^|\/)node_modules\//.test(file) &&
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

/** The project's files (paths from the root). */
function projectFiles(): string[] {
  return project().fileNames.map((file) => relative(root, file).replaceAll("\\", "/"));
}

/** The plugin's modules the project has. */
function sources(): string[] {
  return projectFiles().filter(own);
}

/** The project's own declarations (`.d.ts`): not linted, but the types of the modules that are may come from them. */
function declarations(): string[] {
  return projectFiles().filter((file) => /\.d\.[cm]?ts$/.test(file) && !/(^|\/)node_modules\//.test(file));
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
  const isDom = (symbol: ts.Symbol): boolean => (symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.Class)) !== 0 && fromDom(symbol);
  const targets = ["HTMLFormElement", "Document"].map((name) => {
    const type = declared(name);
    const names = new Set(checker.getPropertiesOfType(type).map((property) => property.getName()));
    return { type, symbol: type.getSymbol()!, chain: chain(type), names };
  });
  type Target = (typeof targets)[number];

  const verdict = (part: ts.Type, x: Target): Verdict => {
    // `Readonly<T>`, `Partial<T>`, `Pick<T, K>`…: by the type they are
    // made of, also a type parameter (`Readonly<T>` of a `T extends
    // Document`); `Partial<HTMLInputElement>` is no form, though a form
    // would fit it.
    const alias = part.aliasSymbol;
    if (
      alias !== undefined &&
      UTILITY_TYPES.has(alias.getName()) &&
      (alias.declarations ?? []).some((declaration) => program.isSourceFileDefaultLibrary(declaration.getSourceFile())) &&
      part.aliasTypeArguments?.[0] !== undefined
    ) {
      return partOf(part.aliasTypeArguments[0], x);
    }
    if (part.flags & ts.TypeFlags.Instantiable) {
      const constraint = checker.getBaseConstraintOfType(part);
      return constraint === undefined || constraint === part ? "neutral" : partOf(constraint, x);
    }
    if (part.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Never | ts.TypeFlags.Null | ts.TypeFlags.Undefined)) {
      return "neutral";
    }
    const symbol = part.getSymbol();
    if (symbol !== undefined && isDom(symbol)) {
      // A DOM interface by its prototype chain: `x`'s own or a base of
      // it, or one that has `x` among its bases (`HTMLDocument`). An
      // `HTMLSpanElement` is no form, whatever its members.
      return x.chain.has(symbol) || chain(checker.getDeclaredTypeOfSymbol(symbol)).has(x.symbol) ? "may-be" : "is-not";
    }
    // A class or an interface of the plugin's that extends `x` is one
    // (`class CustomForm extends HTMLFormElement`, a customized built-in
    // form), whatever members it adds.
    if (symbol !== undefined && symbol.flags & (ts.SymbolFlags.Class | ts.SymbolFlags.Interface)) {
      if (chain(checker.getDeclaredTypeOfSymbol(symbol)).has(x.symbol)) return "may-be";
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

/** The types of lib.es5 judged by the type they are made of (their first type argument). */
const UTILITY_TYPES = new Set(["Readonly", "Partial", "Required", "Pick", "Omit"]);

/**
 * The calls that read a member of their first argument
 * (`Reflect.get(node, "id")`), by the callee's name (`calleeName`); the
 * prototype's methods called on it by `call` or `apply`.
 */
const REFLECTIVE_READS = new Set([
  "Reflect.get",
  "Reflect.has",
  "Reflect.getOwnPropertyDescriptor",
  "Object.hasOwn",
  "Object.getOwnPropertyDescriptor",
  "Object.getOwnPropertyDescriptors",
  ...["Object.prototype.hasOwnProperty", "Object.hasOwnProperty", "Object.prototype.propertyIsEnumerable", "Object.propertyIsEnumerable"].flatMap(
    (method) => [`${method}.call`, `${method}.apply`],
  ),
]);

/**
 * The dotted name of a callee (`Reflect.get`): parentheses, `!` and a
 * static index (`Reflect["get"]`) read through, a leading `globalThis.`,
 * `window.` or `self.` left out. `undefined` for any other expression.
 */
function calleeName(expression: ts.Expression): string | undefined {
  const name = (node: ts.Expression): string | undefined => {
    if (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node)) return name(node.expression);
    if (ts.isIdentifier(node)) return node.text;
    if (ts.isPropertyAccessExpression(node)) {
      const left = name(node.expression);
      return left === undefined ? undefined : `${left}.${node.name.text}`;
    }
    if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
      const left = name(node.expression);
      return left === undefined ? undefined : `${left}.${node.argumentExpression.text}`;
    }
    return undefined;
  };
  return name(expression)?.replace(/^(globalThis|window|self)\./, "");
}

/** The name a destructuring reads a member by (`{ id }`, `{ id: tag }`, `{ "id": tag }`); `undefined` for a computed one. */
function memberName(name: ts.PropertyName | ts.BindingName): string | undefined {
  return ts.isIdentifier(name) || ts.isStringLiteralLike(name) || ts.isNumericLiteral(name) ? name.text : undefined;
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
  const names = [...declarations(), ...files, ...Object.keys(extra)].map((file) => `${root}/${file}`);
  const program = ts.createProgram({ rootNames: names, options: config.options, host });
  const checker = program.getTypeChecker();
  const mayBeHidden = hiddenTypes(program);
  const hidden = (node: ts.Node) => mayBeHidden(checker.getTypeAtLocation(node));

  /** What `type`, or each member of a union of it, holds under `read`: `undefined` where one does not tell. */
  const each = (type: ts.Type, read: (member: ts.Type) => ts.Type | undefined): ts.Type[] | undefined => {
    const members = (type.isUnion() ? type.types : [type]).filter((member) => !(member.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined)));
    const read_ = members.map(read);
    return read_.every((member) => member !== undefined) ? (read_ as ts.Type[]) : undefined;
  };
  const property = (type: ts.Type, name: string | undefined) =>
    name === undefined ? undefined : each(type, (member) => {
      const symbol = checker.getPropertyOfType(checker.getApparentType(member), name);
      return symbol === undefined ? undefined : checker.getTypeOfSymbol(symbol);
    });
  const element = (type: ts.Type) => each(type, (member) => checker.getIndexTypeOfType(checker.getApparentType(member), ts.IndexKind.Number));
  /** The types an outer source gives a nested pattern: `undefined` where it does not tell. */
  const nested = (outer: readonly ts.Type[] | undefined, take: (type: ts.Type) => ts.Type[] | undefined): ts.Type[] | undefined => {
    if (outer === undefined) return undefined;
    const types = outer.map(take);
    return types.every((type) => type !== undefined) ? types.flat() : undefined;
  };

  /**
   * The types a binding pattern destructures: a declaration's initializer
   * (not its annotation: `const { id }: { id: string } = element` reads
   * the element), a nested pattern's member of its outer source and its
   * default, a parameter's or a `for…of`'s own type.
   */
  const bindingSources = (pattern: ts.BindingPattern): ts.Type[] => {
    const parent = pattern.parent;
    if (ts.isVariableDeclaration(parent) && parent.initializer !== undefined) return [checker.getTypeAtLocation(parent.initializer)];
    if (ts.isBindingElement(parent)) {
      const outer = parent.parent;
      const sources = nested(bindingSources(outer), (type) =>
        ts.isObjectBindingPattern(outer) ? property(type, memberName(parent.propertyName ?? parent.name)) : parent.dotDotDotToken ? [type] : element(type),
      ) ?? [checker.getTypeAtLocation(pattern)];
      return parent.initializer === undefined ? sources : [...sources, checker.getTypeAtLocation(parent.initializer)];
    }
    return [checker.getTypeAtLocation(pattern)];
  };

  /**
   * The types the target of a destructuring assignment destructures
   * (`({ id } = element)`, `for ({ id } of elements)`), nested too, with a
   * nested target's default; `undefined` where `pattern` is no target.
   */
  const assignedSources = (pattern: ts.ObjectLiteralExpression | ts.ArrayLiteralExpression): ts.Type[] | undefined => {
    const parent = pattern.parent;
    if (ts.isBinaryExpression(parent) && parent.left === pattern && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      const fallback = checker.getTypeAtLocation(parent.right);
      // A nested target with a default (`[{ id } = fallback] = elements`).
      const outer = parent.parent;
      if (ts.isArrayLiteralExpression(outer)) {
        const sources = assignedSources(outer);
        if (sources !== undefined) return [...(nested(sources, element) ?? []), fallback];
      }
      if (ts.isPropertyAssignment(outer) && outer.initializer === parent && ts.isObjectLiteralExpression(outer.parent)) {
        const sources = assignedSources(outer.parent);
        if (sources !== undefined) return [...(nested(sources, (type) => property(type, memberName(outer.name))) ?? []), fallback];
      }
      return [fallback];
    }
    if ((ts.isForOfStatement(parent) || ts.isForInStatement(parent)) && parent.initializer === pattern) {
      return ts.isForInStatement(parent) ? [] : [checker.getTypeOfAssignmentPattern(pattern)];
    }
    if (ts.isPropertyAssignment(parent) && parent.initializer === pattern && ts.isObjectLiteralExpression(parent.parent)) {
      const sources = assignedSources(parent.parent);
      return sources === undefined ? undefined : (nested(sources, (type) => property(type, memberName(parent.name))) ?? []);
    }
    if (ts.isArrayLiteralExpression(parent)) {
      const sources = assignedSources(parent);
      return sources === undefined ? undefined : (nested(sources, element) ?? []);
    }
    if (ts.isSpreadElement(parent) && ts.isArrayLiteralExpression(parent.parent)) return assignedSources(parent.parent);
    return undefined;
  };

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
      } else if (ts.isObjectBindingPattern(node)) {
        // A declaration's, a parameter's, a `for…of`'s, nested in another.
        const source = bindingSources(node).find(mayBeHidden);
        if (source !== undefined) report(node, `${text(node)}: ${checker.typeToString(source)}`);
      } else if (ts.isObjectLiteralExpression(node)) {
        const source = assignedSources(node)?.find(mayBeHidden);
        if (source !== undefined) report(node, `${text(node)} = ${checker.typeToString(source)}`);
      } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.InKeyword && hidden(node.right)) {
        report(node, text(node));
      } else if (ts.isForInStatement(node) && hidden(node.expression)) {
        // Its enumeration alone reads every name, a form's controls' too.
        report(node, `for (… in ${text(node.expression)})`);
      } else if (
        ts.isCallExpression(node) &&
        REFLECTIVE_READS.has(calleeName(node.expression) ?? "") &&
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

  it("reads a destructuring by its source, a type by what it is made of or extends, an enumeration, a reflective read however written", () => {
    const fixture = [
      "export function a(el: Element) { const { id }: { id: string } = el; return id; }",
      "export function b() { const { body }: { body: HTMLElement } = document; return body; }",
      "export class CustomForm extends HTMLFormElement { label() { return this.id; } }",
      "export function c<T extends HTMLFormElement>(el: Readonly<T>) { return el.id; }",
      "export function d<T extends Document>(doc: Readonly<T>) { return doc.body; }",
      "export function e<T extends Element>(el: Partial<T>) { return el.id; }",
      "export function f(el: Element) { const keys: string[] = []; for (const key in el) keys.push(key); return keys; }",
      'export function g(items: Element[], fallback: HTMLInputElement) { let id = ""; [{ id } = fallback] = items; return id; }',
      'export function h(options: { el: Element }, fallback: HTMLInputElement) { let id = ""; ({ el: { id } = fallback } = options); return id; }',
      "export function i(pair: { el?: HTMLInputElement }, fallback: Element) { const { el: { id } = fallback } = pair; return id; }",
      'export function j(el: Element) { return globalThis.Reflect.get(el, "id"); }',
      'export function k(el: Element) { return Reflect["get"](el, "id"); }',
      'export function l(el: Element) { return (Reflect.get)(el, "id"); }',
      'export function m(el: Element) { return Object.hasOwnProperty.call(el, "id"); }',
      'export function n(el: Element) { return Object.prototype.hasOwnProperty.apply(el, ["id"]); }',
      // None of these may be a form or a document.
      "export function o(input: HTMLInputElement) { const { id }: Element = input; return id; }",
      "export function p(items: string[]) { let length = 0; [...{ length }] = items; return length; }",
      "export function q(record: Record<string, string>) { const keys: string[] = []; for (const key in record) keys.push(key); return keys; }",
      "export function r(field: Readonly<HTMLInputElement>, span: HTMLSpanElement, input: Partial<HTMLInputElement>) { return field.value + span.title + input.value; }",
      "export class Plain extends HTMLElement { label() { return this.title; } }",
    ].join("\n");
    expect(directReads([], { "src/dom-reads-fixture.ts": fixture })).toEqual([
      "src/dom-reads-fixture.ts:1 { id }: Element",
      "src/dom-reads-fixture.ts:2 { body }: Document",
      "src/dom-reads-fixture.ts:3 this.id",
      "src/dom-reads-fixture.ts:4 el.id",
      "src/dom-reads-fixture.ts:5 doc.body",
      "src/dom-reads-fixture.ts:6 el.id",
      "src/dom-reads-fixture.ts:7 for (… in el)",
      "src/dom-reads-fixture.ts:8 { id } = Element",
      "src/dom-reads-fixture.ts:9 { id } = Element",
      "src/dom-reads-fixture.ts:10 { id }: Element",
      'src/dom-reads-fixture.ts:11 globalThis.Reflect.get(el, "id")',
      'src/dom-reads-fixture.ts:12 Reflect["get"](el, "id")',
      'src/dom-reads-fixture.ts:13 (Reflect.get)(el, "id")',
      'src/dom-reads-fixture.ts:14 Object.hasOwnProperty.call(el, "id")',
      'src/dom-reads-fixture.ts:15 Object.prototype.hasOwnProperty.apply(el, ["id"])',
    ]);
    // A type a declaration of the project's gives (the project's `.d.ts` are in the program, not linted).
    const ambient = { "src/dom-reads-ambient.d.ts": "declare const currentPage: Document;", "src/dom-reads-fixture.ts": "export const body = currentPage.body;" };
    expect(directReads([], ambient)).toEqual(["src/dom-reads-fixture.ts:1 currentPage.body"]);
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
