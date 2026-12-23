/**
 * The DOM members the plugin reads on nodes it did not make, as their
 * prototypes have them (#414, #361).
 *
 * A form's controls named like one of its members hide that member on the
 * form: HTMLFormElement's named properties are [LegacyOverrideBuiltIns].
 * In `<form><input name="parentElement"></form>` `form.parentElement` is
 * the input, with a control named `matches` `form.matches` is no function,
 * with one named `id` `form.id` is that control. A form's control may
 * name itself like any member, also by its `id`, and so may an image in
 * the form. Read through these functions, a form is an element like any
 * other, whatever its controls are named.
 *
 * What reads through them: every loop over parents, children or siblings
 * (a form's hidden `parentElement` turns a climb into a cycle), and every
 * read of a node that may be any element: the nodes of a walk, the nodes
 * of bb's changes, a text's parent, the elements a walk or a climb goes
 * by. Code that reads an element found by a selector of bb's markup
 * (`button[aria-haspopup]`, `[data-timeline-row-id]`) reads it directly:
 * no form is one.
 *
 * The module has no imports: the live check runs it in the page too
 * (tools/livecheck-engine.mjs), inlined in src/queued-status.ts and for
 * its scan (`scanPage`), which reads the page this way.
 */

/** A member of `prototype` (its own property `name`), or `undefined` without a DOM where the module loads. */
function member(prototype: object | undefined, name: string): PropertyDescriptor | undefined {
  return prototype === undefined ? undefined : Object.getOwnPropertyDescriptor(prototype, name);
}

const NODE: object | undefined = globalThis.Node?.prototype;
const ELEMENT: object | undefined = globalThis.Element?.prototype;

/**
 * The getter `name` of `prototype`. Where the module loads without a DOM (a
 * module of Node's that reads the nodes of a DOM made later, jsdom's), the
 * getter of the node's own prototypes: a form's named fields are its own
 * properties, never its prototypes'.
 */
function getter(prototype: object | undefined, name: string): (this: object) => unknown {
  const get = member(prototype, name)?.get as ((this: object) => unknown) | undefined;
  return (
    get ??
    function (this: object): unknown {
      return Reflect.get(Object.getPrototypeOf(this) as object, name, this);
    }
  );
}

/** The method `name` of `prototype`, or of the node's own prototypes (`getter`). */
function method(prototype: object | undefined, name: string): (this: object, ...args: unknown[]) => unknown {
  const value = member(prototype, name)?.value as ((this: object, ...args: unknown[]) => unknown) | undefined;
  return (
    value ??
    function (this: object, ...args: unknown[]): unknown {
      return (Reflect.get(Object.getPrototypeOf(this) as object, name, this) as (...args: unknown[]) => unknown).apply(this, args);
    }
  );
}

const NODE_TYPE = getter(NODE, "nodeType");
const PARENT_ELEMENT = getter(NODE, "parentElement");
const OWNER_DOCUMENT = getter(NODE, "ownerDocument");
const IS_CONNECTED = getter(NODE, "isConnected");
const FIRST_CHILD = getter(NODE, "firstChild");
const LAST_CHILD = getter(NODE, "lastChild");
const CHILD_NODES = getter(NODE, "childNodes");
const NEXT_SIBLING = getter(NODE, "nextSibling");
const CONTAINS = method(NODE, "contains");
const LOCAL_NAME = getter(ELEMENT, "localName");
const TAG_NAME = getter(ELEMENT, "tagName");
const NAMESPACE_URI = getter(ELEMENT, "namespaceURI");
const FIRST_ELEMENT_CHILD = getter(ELEMENT, "firstElementChild");
const NEXT_ELEMENT_SIBLING = getter(ELEMENT, "nextElementSibling");
const PREVIOUS_ELEMENT_SIBLING = getter(ELEMENT, "previousElementSibling");
const LAST_ELEMENT_CHILD = getter(ELEMENT, "lastElementChild");
const CHILDREN = getter(ELEMENT, "children");
const ID = getter(ELEMENT, "id");
const MATCHES = method(ELEMENT, "matches");
const CLOSEST = method(ELEMENT, "closest");
const GET_ATTRIBUTE = method(ELEMENT, "getAttribute");
const HAS_ATTRIBUTE = method(ELEMENT, "hasAttribute");
const QUERY_SELECTOR = method(ELEMENT, "querySelector");
const QUERY_SELECTOR_ALL = method(ELEMENT, "querySelectorAll");
const SET_ATTRIBUTE = method(ELEMENT, "setAttribute");
const REMOVE_ATTRIBUTE = method(ELEMENT, "removeAttribute");

/** `node.nodeType`. */
export function nodeType(node: Node): number {
  return NODE_TYPE.call(node) as number;
}

/** Whether `node` is an element (`nodeType`). */
export function isElement(node: Node): node is Element {
  return NODE_TYPE.call(node) === 1;
}

/** Whether `node` is a text node (`nodeType`). */
export function isText(node: Node): node is Text {
  return NODE_TYPE.call(node) === 3;
}

/** `node.parentElement`. */
export function parent(node: Node): Element | null {
  return PARENT_ELEMENT.call(node) as Element | null;
}

/** `node.ownerDocument`. */
export function ownerDocument(node: Node): Document | null {
  return OWNER_DOCUMENT.call(node) as Document | null;
}

/** `node.isConnected`. */
export function isConnected(node: Node): boolean {
  return IS_CONNECTED.call(node) as boolean;
}

/** `node.firstChild`. */
export function firstChild(node: Node): ChildNode | null {
  return FIRST_CHILD.call(node) as ChildNode | null;
}

/** `node.lastChild`. */
export function lastChild(node: Node): ChildNode | null {
  return LAST_CHILD.call(node) as ChildNode | null;
}

/** `node.childNodes`. */
export function childNodes(node: Node): NodeListOf<ChildNode> {
  return CHILD_NODES.call(node) as NodeListOf<ChildNode>;
}

/** `node.nextSibling`. */
export function nextSibling(node: Node): ChildNode | null {
  return NEXT_SIBLING.call(node) as ChildNode | null;
}

/** `node.contains(other)`. */
export function contains(node: Node, other: Node | null): boolean {
  return CONTAINS.call(node, other) as boolean;
}

/** The element `node` is or is in: itself, or a text's parent (`null` for a text outside any). */
export function elementOf(node: Node): Element | null {
  return NODE_TYPE.call(node) === 1 ? (node as Element) : (PARENT_ELEMENT.call(node) as Element | null);
}

/** `element.localName`. */
export function localName(element: Element): string {
  return LOCAL_NAME.call(element) as string;
}

/** `element.tagName`. */
export function tagName(element: Element): string {
  return TAG_NAME.call(element) as string;
}

/** `element.firstElementChild`. */
export function firstElementChild(element: Element): Element | null {
  return FIRST_ELEMENT_CHILD.call(element) as Element | null;
}

/** `element.lastElementChild`. */
export function lastElementChild(element: Element): Element | null {
  return LAST_ELEMENT_CHILD.call(element) as Element | null;
}

/** `element.children`. */
export function children(element: Element): HTMLCollection {
  return CHILDREN.call(element) as HTMLCollection;
}

/** `element.id`. */
export function id(element: Element): string {
  return ID.call(element) as string;
}

/** `element.nextElementSibling`. */
export function nextElementSibling(element: Element): Element | null {
  return NEXT_ELEMENT_SIBLING.call(element) as Element | null;
}

/** `element.previousElementSibling`. */
export function previousElementSibling(element: Element): Element | null {
  return PREVIOUS_ELEMENT_SIBLING.call(element) as Element | null;
}

/** `element.matches(selector)`. */
export function matches(element: Element, selector: string): boolean {
  return MATCHES.call(element, selector) as boolean;
}

/** Whether `node` has a parent element that matches `selector` (`node.parentElement?.matches(selector)`). */
export function parentMatches(node: Node, selector: string): boolean {
  const parent = PARENT_ELEMENT.call(node) as Element | null;
  return parent !== null && MATCHES.call(parent, selector) === true;
}

/** `element.closest(selector)`. */
export function closest(element: Element, selector: string): Element | null {
  return CLOSEST.call(element, selector) as Element | null;
}

/** `element.getAttribute(name)`. */
export function attribute(element: Element, name: string): string | null {
  return GET_ATTRIBUTE.call(element, name) as string | null;
}

/** `element.hasAttribute(name)`. */
export function hasAttribute(element: Element, name: string): boolean {
  return HAS_ATTRIBUTE.call(element, name) as boolean;
}

/** `element.setAttribute(name, value)`. */
export function setAttribute(element: Element, name: string, value: string): void {
  SET_ATTRIBUTE.call(element, name, value);
}

/** `element.removeAttribute(name)`. */
export function removeAttribute(element: Element, name: string): void {
  REMOVE_ATTRIBUTE.call(element, name);
}

/** `element.querySelector(selector)`. */
export function querySelector(element: Element, selector: string): Element | null {
  return QUERY_SELECTOR.call(element, selector) as Element | null;
}

/** `element.querySelectorAll(selector)`. */
export function querySelectorAll(element: Element, selector: string): NodeListOf<Element> {
  return QUERY_SELECTOR_ALL.call(element, selector) as NodeListOf<Element>;
}

/** `element.closest(selector)`, asked of each ancestor with `matches` (translator.ts `closestOf`). */
export function closestByMatches(element: Element, selector: string): Element | null {
  for (let current: Element | null = element; current !== null; current = PARENT_ELEMENT.call(current) as Element | null) {
    if (MATCHES.call(current, selector) === true) return current;
  }
  return null;
}

const HTML = "http://www.w3.org/1999/xhtml";

/** Whether `node` is an HTML form, the one element whose controls can hide its members. */
export function isForm(node: Node): node is HTMLFormElement {
  return NODE_TYPE.call(node) === 1 && LOCAL_NAME.call(node) === "form" && NAMESPACE_URI.call(node) === HTML;
}

/** The names of the members of a prototype and of those above it (`hidesMembers`), by prototype. */
const MEMBER_NAMES = new WeakMap<object, readonly string[]>();

function memberNames(prototype: object): readonly string[] {
  let names = MEMBER_NAMES.get(prototype);
  if (names === undefined) {
    const all = new Set<string>();
    for (let current: object | null = prototype; current !== null; current = Object.getPrototypeOf(current) as object | null) {
      for (const name of Object.getOwnPropertyNames(current)) all.add(name);
    }
    names = [...all];
    MEMBER_NAMES.set(prototype, names);
  }
  return names;
}

const HAS_OWN = Object.prototype.hasOwnProperty;

/**
 * Whether `node` is a form whose controls hide one of its members (a
 * control named `id`, `title`, `matches`): code that reads an element
 * directly would read a control there. A name the form's controls give
 * (also an `id`, an image's name, and a name a control had before it was
 * renamed, which the form keeps) is an own property of the form, though
 * Chrome lists none of them (`[LegacyUnenumerableNamedProperties]`): each
 * member of its prototypes is asked for, about 400, some 60 µs a form in
 * Chrome.
 */
export function hidesMembers(node: Node): boolean {
  if (!isForm(node)) return false;
  const prototype = Object.getPrototypeOf(node) as object | null;
  if (prototype === null) return false;
  for (const name of memberNames(prototype)) {
    if (HAS_OWN.call(node, name)) return true;
  }
  return false;
}

/**
 * Whether `node` is, is in or holds a form whose controls hide its members
 * (`hidesMembers`). Read where something went wrong only: it climbs the
 * page and searches the subtree.
 */
export function nearHidingForm(node: Node): boolean {
  for (let current: Element | null = elementOf(node); current !== null; current = PARENT_ELEMENT.call(current) as Element | null) {
    if (hidesMembers(current)) return true;
  }
  if (NODE_TYPE.call(node) !== 1) return false;
  for (const form of QUERY_SELECTOR_ALL.call(node, "form") as NodeListOf<Element>) {
    if (hidesMembers(form)) return true;
  }
  return false;
}
