/**
 * The lines bb splits into pieces (#474): a JSX element's children where a
 * literal text stands next to a value, a link or another literal, read from
 * bb's bundles by `npm run strings` (tools/extract-strings.mjs) into
 * dict/source/bb-lines.jsonl.
 *
 * A line is the children of one element, as React renders them side by
 * side: `jsxs("p", { children: ["Keep using ", r.version, " and check
 * again …"] })` is the text "Keep using ", a value, the text " and check
 * again …". What the minified code holds in a local variable is read where
 * the function assigns it, also through the React compiler's cache
 * (`t[3] === a ? c = t[4] : (c = …, t[3] = a, t[4] = c)`): bb's first-run
 * sign-in hint is "Sign in " + `h` + ", then paste the code it shows you."
 * with `h` a fragment of "on " and a link. A fragment, an inline element
 * (`span`, `strong`, `code`) and a link are part of the line; a block
 * (`div`, `p`, a list) and a component without an address are values of it,
 * and their own children a line of their own. A conditional (`a ? "x" :
 * "y"`, `a && x`) gives each of its branches a variant of the line.
 *
 * The test src/split-lines.test.ts renders every variant that holds a piece
 * of dict/exclude.json or a piece a language leaves English on purpose (an
 * empty exact value) with the real Translator and fails on a line whose
 * other pieces are translated while that piece stays English: half
 * translated, «Продолжить использовать 1.2.0 and check again …».
 *
 * A line is a list of children; a child is a string (bb's text as written),
 * `{ value: true }` (anything else: a name, a count, a call), or an element
 * `{ tag, href?, children }` (`tag` the element's name, or `*` for a
 * component, `href` for one bb gives an address, `href` or a router's
 * `to`: a link).
 */

import ts from "typescript";

/** The most variants one line is read in; more are cut off. */
export const MAX_VARIANTS = 16;

/** How deep a local variable is followed to what it holds. */
const MAX_DEPTH = 6;

/** Elements that start a block of their own: a line never crosses them. */
const BLOCK = new Set([
  "address", "article", "aside", "blockquote", "dd", "details", "dialog", "div", "dl", "dt",
  "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6",
  "header", "hr", "li", "main", "nav", "ol", "p", "pre", "section", "summary", "table",
  "tbody", "td", "tfoot", "th", "thead", "tr", "ul", "br", "svg", "img", "input", "textarea",
  "select", "option", "label",
]);

/**
 * Whether an element is part of the line around it: an inline element or
 * a fragment. A block ends the line; so does a component (a button, a
 * dialog's title, a badge), unless bb gives it an address: a link, whose
 * text is part of the line.
 */
function inlines(element) {
  if (BLOCK.has(element.tag)) return false;
  return element.tag !== "*" || element.href;
}

/** A value: any child the bundle does not spell out. */
const VALUE = Object.freeze({ value: true });

function literalText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return null;
}

function unwrap(node) {
  while (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node)) node = node.expression;
  return node;
}

function propertyName(property) {
  const name = property.name;
  if (name && (ts.isIdentifier(name) || ts.isStringLiteral(name))) return name.text;
  return null;
}

function propertyOf(object, name) {
  return object.properties.find((property) => ts.isPropertyAssignment(property) && propertyName(property) === name);
}

function hasProperty(object, name) {
  return object.properties.some(
    (property) =>
      (ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) && propertyName(property) === name,
  );
}

/**
 * The element a call renders, or `null`: `jsx(type, { …, children })`,
 * however the bundle names `jsx` (`(0, $.jsxs)`, `q`, `_`). A call whose
 * second argument is an object literal with `children` is one; its first
 * argument is the type.
 */
export function elementOf(node) {
  node = unwrap(node);
  if (!ts.isCallExpression(node) || node.arguments.length < 2) return null;
  const props = unwrap(node.arguments[1]);
  if (!ts.isObjectLiteralExpression(props)) return null;
  const children = propertyOf(props, "children");
  const type = unwrap(node.arguments[0]);
  const tag = literalText(type);
  if (children === undefined && tag === null) return null;
  const fragment =
    tag === null &&
    ((ts.isPropertyAccessExpression(type) && type.name.text === "Fragment") ||
      (ts.isIdentifier(type) && type.text === "Fragment"));
  return {
    tag: tag ?? (fragment ? "" : "*"),
    // A router's link takes `to` and renders an `a[href]` (bb 0.52's "Settings → Machines").
    href: hasProperty(props, "href") || hasProperty(props, "to"),
    children: children?.initializer ?? null,
  };
}

/** Whether a call makes the React compiler's cache: `(0, Z.c)(20)`, `_c(20)`. */
function isCacheMaker(node) {
  node = unwrap(node);
  if (!ts.isCallExpression(node) || node.arguments.length !== 1 || !ts.isNumericLiteral(unwrap(node.arguments[0]))) return false;
  let callee = unwrap(node.expression);
  if (ts.isBinaryExpression(callee) && callee.operatorToken.kind === ts.SyntaxKind.CommaToken) callee = unwrap(callee.right);
  // The compiler's runtime, imported: `Z.c` of a module's namespace, or a
  // `c` / `_c` that no function around the call binds (a parameter `c` is
  // any function).
  if (ts.isPropertyAccessExpression(callee)) {
    const namespace = unwrap(callee.expression);
    if (callee.name.text !== "c" || !ts.isIdentifier(namespace)) return false;
    const scope = declaringScope(namespace, namespace.text);
    return scope === null || ts.isSourceFile(scope);
  }
  if (!ts.isIdentifier(callee) || (callee.text !== "c" && callee.text !== "_c")) return false;
  const scope = declaringScope(callee, callee.text);
  return scope === null || ts.isSourceFile(scope);
}

/**
 * Whether `node` reads the React compiler's cache, `t[4]` of `let t = (0,
 * Z.c)(20)`: a slot of a variable the cache's maker made. Any other
 * array's element (`hosts[0]`) is a value of its own.
 */
function isCacheRead(node, index) {
  node = unwrap(node);
  if (!ts.isElementAccessExpression(node) || !ts.isNumericLiteral(unwrap(node.argumentExpression))) return false;
  const target = unwrap(node.expression);
  return ts.isIdentifier(target) && assignedTo(target, index).some(isCacheMaker);
}

function bindsName(binding, name) {
  if (ts.isIdentifier(binding)) return binding.text === name;
  if (ts.isObjectBindingPattern(binding) || ts.isArrayBindingPattern(binding)) {
    return binding.elements.some((element) => !ts.isOmittedExpression(element) && bindsName(element.name, name));
  }
  return false;
}

/** The statements a block-like node holds directly. */
function statementsOf(node) {
  if (ts.isSourceFile(node) || ts.isBlock(node) || ts.isModuleBlock(node)) return node.statements;
  if (ts.isCaseClause(node) || ts.isDefaultClause(node)) return node.statements;
  return null;
}

/** Whether a block declares `name` with `let`, `const`, a function or a class of its own. */
function blockDeclares(block, name) {
  for (const statement of statementsOf(block) ?? []) {
    if (ts.isVariableStatement(statement) && statement.declarationList.flags & ts.NodeFlags.BlockScoped) {
      if (statement.declarationList.declarations.some((declaration) => bindsName(declaration.name, name))) return true;
    } else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name?.text === name) {
      return true;
    }
  }
  return false;
}

/** Whether a function declares `name` as a parameter or with `var` anywhere in its own body. */
function functionDeclares(scope, name) {
  for (const parameter of scope.parameters ?? []) if (bindsName(parameter.name, name)) return true;
  let found = false;
  const visit = (node) => {
    if (found || (node !== scope && ts.isFunctionLike(node))) return;
    if (
      ts.isVariableDeclarationList(node) &&
      !(node.flags & ts.NodeFlags.BlockScoped) &&
      node.declarations.some((declaration) => bindsName(declaration.name, name))
    ) {
      found = true;
    } else ts.forEachChild(node, visit);
  };
  if (scope.body) visit(scope.body);
  return found;
}

/**
 * The node that declares `name` for a use of it at `node`: the nearest
 * block with a `let` or `const` of that name, a function with such a
 * parameter or `var`, a `for` loop's own `let`, else the file. Minified code
 * reuses short names in sibling blocks of one function (`let c` for the
 * marketplace's name in one, for a status in the next), so a name is read
 * where its own declaration is.
 */
function declaringScope(node, name) {
  for (let current = node.parent; current; current = current.parent) {
    if (ts.isSourceFile(current)) return current;
    if (statementsOf(current) !== null && blockDeclares(current, name)) return current;
    if (
      (ts.isForStatement(current) || ts.isForOfStatement(current) || ts.isForInStatement(current)) &&
      current.initializer &&
      ts.isVariableDeclarationList(current.initializer) &&
      current.initializer.declarations.some((declaration) => bindsName(declaration.name, name))
    ) {
      return current;
    }
    if (ts.isCatchClause(current) && current.variableDeclaration && bindsName(current.variableDeclaration.name, name)) {
      return current;
    }
    if (ts.isFunctionLike(current) && functionDeclares(current, name)) return current;
  }
  return null;
}

/**
 * What a local variable holds: the initializer of its declaration and the
 * right-hand sides of its assignments to that same declaration (the
 * cache's reads among them, which `variantsOf` leaves out).
 */
function assignedTo(identifier, index) {
  const scope = declaringScope(identifier, identifier.text);
  return (scope && index.get(scope)?.get(identifier.text)) ?? [];
}

/** Every declaration's initializer and assignments of plain names, by the declaring scope, once per file. */
function indexAssignments(file) {
  const index = new Map();
  const add = (scope, name, value) => {
    if (scope === null) return;
    let names = index.get(scope);
    if (!names) index.set(scope, (names = new Map()));
    let values = names.get(name);
    if (!values) names.set(name, (values = []));
    values.push(value);
  };
  const visit = (node) => {
    // A parameter holds what the caller passes before any assignment: a value.
    if (ts.isParameter(node)) {
      for (const name of boundNames(node.name)) add(declaringScope(name, name.text), name.text, node);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      add(declaringScope(node.name, node.name.text), node.name.text, node.initializer);
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(node.left)
    ) {
      // An assignment in a nested arrow writes the outer variable: filed
      // under the declaration it writes.
      add(declaringScope(node.left, node.left.text), node.left.text, node.right);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return index;
}

/** The identifiers a binding binds: a name, or every name of a destructuring pattern. */
function boundNames(binding, into = []) {
  if (ts.isIdentifier(binding)) into.push(binding);
  else if (ts.isObjectBindingPattern(binding) || ts.isArrayBindingPattern(binding)) {
    for (const element of binding.elements) if (!ts.isOmittedExpression(element)) boundNames(element.name, into);
  }
  return into;
}

/** A name's declaration as a key (its declaring scope and the name): two namesakes are two bindings. */
function bindingOf(identifier) {
  const scope = declaringScope(identifier, identifier.text);
  return scope === null ? null : `${scope.pos}:${scope.end}:${identifier.text}`;
}

/** The variants of a list of variants of children concatenated, at most `MAX_VARIANTS`. */
function concat(parts) {
  let result = [[]];
  for (const part of parts) {
    const next = [];
    for (const head of result) {
      for (const tail of part) {
        if (next.length >= MAX_VARIANTS) break;
        next.push([...head, ...tail]);
      }
    }
    result = next;
  }
  return result;
}

/** The variants of what an expression renders as children of a line: each a list of children. */
function variantsOf(node, index, depth, seen) {
  node = unwrap(node);
  const text = literalText(node);
  if (text !== null) return [[text]];
  if (node.kind === ts.SyntaxKind.NullKeyword || node.kind === ts.SyntaxKind.FalseKeyword || node.kind === ts.SyntaxKind.TrueKeyword) return [[]];
  if (ts.isIdentifier(node) && node.text === "undefined") return [[]];
  if (ts.isConditionalExpression(node)) {
    return [...variantsOf(node.whenTrue, index, depth, seen), ...variantsOf(node.whenFalse, index, depth, seen)].slice(0, MAX_VARIANTS);
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
    return [[], ...variantsOf(node.right, index, depth, seen)].slice(0, MAX_VARIANTS);
  }
  if (
    ts.isBinaryExpression(node) &&
    [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)
  ) {
    // `name ?? "your browser"`: the value, or bb's words in its place.
    return [[VALUE], ...variantsOf(node.right, index, depth, seen)].slice(0, MAX_VARIANTS);
  }
  if (ts.isArrayLiteralExpression(node)) {
    return concat(node.elements.map((element) => variantsOf(element, index, depth, seen)));
  }
  const element = elementOf(node);
  if (element !== null) {
    if (!inlines(element)) return [[VALUE]];
    const inner = element.children === null ? [[]] : variantsOf(element.children, index, depth, seen);
    if (element.tag === "") return inner;
    return inner.map((children) => [
      { tag: element.tag, ...(element.href ? { href: true } : {}), children: children.length > 0 ? children : [VALUE] },
    ]);
  }
  const binding = ts.isIdentifier(node) ? bindingOf(node) : null;
  if (binding !== null && depth < MAX_DEPTH && !seen.has(binding)) {
    const values = assignedTo(node, index).filter((value) => !isCacheRead(value, index));
    // Follow what renders: an element, a fragment, a text, a choice of them
    // or another variable. Any other value it holds (`hosts[0]`, a call) is
    // a value, a variant of its own; a variable that holds nothing that
    // renders is a value.
    const renders = (value) => rendersLine(value) || ts.isIdentifier(unwrap(value));
    if (values.some(renders)) {
      const inner = new Set(seen).add(binding);
      const variants = values.flatMap((value) => (renders(value) ? variantsOf(value, index, depth + 1, inner) : [[VALUE]]));
      const unique = [...new Map(variants.map((variant) => [lineKey(variant), variant])).values()];
      return unique.slice(0, MAX_VARIANTS);
    }
  }
  return [[VALUE]];
}

/** Whether an expression is markup or text, or a choice of them: worth following into a line. */
function rendersLine(node) {
  node = unwrap(node);
  if (elementOf(node) !== null) return true;
  // A variable or a list of children: `variantsOf` reads what it holds.
  if (ts.isIdentifier(node) || ts.isArrayLiteralExpression(node)) return true;
  if (ts.isConditionalExpression(node)) return rendersLine(node.whenTrue) || rendersLine(node.whenFalse);
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return rendersLine(node.right);
  if (literalText(node) !== null) return true;
  if (
    ts.isBinaryExpression(node) &&
    [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)
  ) {
    return rendersLine(node.right);
  }
  return false;
}

/** The literal texts of a line, at any depth. */
export function piecesOf(children, into = []) {
  for (const child of children) {
    if (typeof child === "string") into.push(child);
    else if (child.children) piecesOf(child.children, into);
  }
  return into;
}

/** Whether a line has two children or more and a text with a letter: a split line. */
function isSplit(children) {
  const pieces = piecesOf(children).filter((piece) => /\p{L}/u.test(piece));
  if (pieces.length === 0) return false;
  const flat = [];
  const walk = (list) => {
    for (const child of list) {
      if (typeof child === "string") {
        if (child.trim() !== "") flat.push(child);
      } else if (child.value) flat.push(child);
      else walk(child.children);
    }
  };
  walk(children);
  return flat.length >= 2;
}

/**
 * The split lines of a bundle: `{ children }` for each element whose
 * children read as a line with two parts or more, each variant once. An
 * inline element or a fragment inside another line is read as part of that
 * line, not again on its own; a block or a component starts a line of its
 * own wherever it stands.
 */
export function linesOf(file) {
  const index = indexAssignments(file);
  const lines = [];
  const visit = (node) => {
    const element = elementOf(node);
    if (element !== null && element.children !== null && startsLine(node, element)) {
      for (const children of variantsOf(element.children, index, 0, new Set())) {
        if (isSplit(children)) lines.push(children);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return lines;
}

/**
 * Whether an element starts a line of its own: a block or a component
 * (wherever it stands), or an inline element or fragment that no other
 * line holds (a fragment a function returns, bb's sign-in hint).
 */
function startsLine(node, element) {
  // A block or a component is a value of the line around it, never part of
  // it: its own children are a line of their own.
  if (!inlines(element)) return true;
  // Climb out of conditionals, arrays and parentheses to the holder.
  let current = node;
  for (;;) {
    const parent = current.parent;
    if (!parent) return true;
    if (
      ts.isParenthesizedExpression(parent) ||
      ts.isConditionalExpression(parent) ||
      ts.isArrayLiteralExpression(parent) ||
      (ts.isBinaryExpression(parent) && parent.operatorToken.kind !== ts.SyntaxKind.EqualsToken && parent.operatorToken.kind !== ts.SyntaxKind.CommaToken)
    ) {
      current = parent;
      continue;
    }
    if (ts.isPropertyAssignment(parent) && propertyName(parent) === "children") {
      const holder = elementOf(parent.parent.parent);
      return holder === null || !inlines(holder);
    }
    return true;
  }
}

/** A line's key: its children as JSON, for dedupe and sorting. */
export function lineKey(children) {
  return JSON.stringify(children);
}
