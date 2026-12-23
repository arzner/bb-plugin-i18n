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
const FORM: object | undefined = globalThis.HTMLFormElement?.prototype;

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

/**
 * The method `name` of the node's own prototypes, where the module loaded
 * without a DOM (`getter`).
 */
function own(node: object, name: string): (...args: unknown[]) => unknown {
  return Reflect.get(Object.getPrototypeOf(node) as object, name, node) as (...args: unknown[]) => unknown;
}

/**
 * The prototypes whose methods are read: each call reads the method from
 * the prototype as it is then (`Element.prototype.matches`), so a test's
 * spy on it counts the call.
 */
const NODE_METHODS = NODE as Node | undefined;
const ELEMENT_METHODS = ELEMENT as Element | undefined;

const NODE_TYPE = getter(NODE, "nodeType");
const PARENT_ELEMENT = getter(NODE, "parentElement");
const OWNER_DOCUMENT = getter(NODE, "ownerDocument");
const IS_CONNECTED = getter(NODE, "isConnected");
const FIRST_CHILD = getter(NODE, "firstChild");
const LAST_CHILD = getter(NODE, "lastChild");
const CHILD_NODES = getter(NODE, "childNodes");
const NEXT_SIBLING = getter(NODE, "nextSibling");
const LOCAL_NAME = getter(ELEMENT, "localName");
const TAG_NAME = getter(ELEMENT, "tagName");
const NAMESPACE_URI = getter(ELEMENT, "namespaceURI");
const FIRST_ELEMENT_CHILD = getter(ELEMENT, "firstElementChild");
const NEXT_ELEMENT_SIBLING = getter(ELEMENT, "nextElementSibling");
const PREVIOUS_ELEMENT_SIBLING = getter(ELEMENT, "previousElementSibling");
const LAST_ELEMENT_CHILD = getter(ELEMENT, "lastElementChild");
const CHILDREN = getter(ELEMENT, "children");
const ID = getter(ELEMENT, "id");
const FORM_ELEMENTS = getter(FORM, "elements");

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
  return NODE_METHODS !== undefined ? NODE_METHODS.contains.call(node, other) : (own(node, "contains").call(node, other) as boolean);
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
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.matches.call(element, selector)
    : (own(element, "matches").call(element, selector) as boolean);
}

/** Whether `node` has a parent element that matches `selector` (`node.parentElement?.matches(selector)`). */
export function parentMatches(node: Node, selector: string): boolean {
  const parent = PARENT_ELEMENT.call(node) as Element | null;
  return parent !== null && matches(parent, selector);
}

/** `element.closest(selector)`. */
export function closest(element: Element, selector: string): Element | null {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.closest.call(element, selector)
    : (own(element, "closest").call(element, selector) as Element | null);
}

/** `element.getAttribute(name)`. */
export function attribute(element: Element, name: string): string | null {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.getAttribute.call(element, name)
    : (own(element, "getAttribute").call(element, name) as string | null);
}

/** `element.hasAttribute(name)`. */
export function hasAttribute(element: Element, name: string): boolean {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.hasAttribute.call(element, name)
    : (own(element, "hasAttribute").call(element, name) as boolean);
}

/** `element.setAttribute(name, value)`. */
export function setAttribute(element: Element, name: string, value: string): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.setAttribute.call(element, name, value);
  else own(element, "setAttribute").call(element, name, value);
}

/** `element.removeAttribute(name)`. */
export function removeAttribute(element: Element, name: string): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.removeAttribute.call(element, name);
  else own(element, "removeAttribute").call(element, name);
}

/** `element.querySelector(selector)`. */
export function querySelector(element: Element, selector: string): Element | null {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.querySelector.call(element, selector)
    : (own(element, "querySelector").call(element, selector) as Element | null);
}

/** `element.querySelectorAll(selector)`. */
export function querySelectorAll(element: Element, selector: string): NodeListOf<Element> {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.querySelectorAll.call(element, selector)
    : (own(element, "querySelectorAll").call(element, selector) as NodeListOf<Element>);
}

/** `element.closest(selector)`, asked of each ancestor with `matches` (translator.ts `closestOf`). */
export function closestByMatches(element: Element, selector: string): Element | null {
  for (let current: Element | null = element; current !== null; current = PARENT_ELEMENT.call(current) as Element | null) {
    if (matches(current, selector)) return current;
  }
  return null;
}

const HTML = "http://www.w3.org/1999/xhtml";

/** Whether `node` is an HTML form, the one element whose controls can hide its members. */
export function isForm(node: Node): node is HTMLFormElement {
  return NODE_TYPE.call(node) === 1 && LOCAL_NAME.call(node) === "form" && NAMESPACE_URI.call(node) === HTML;
}

/**
 * Whether one of the names `element` gives its form (its `name`, its `id`)
 * is a member of `prototype`, the form's.
 */
function namesMember(element: Element, prototype: object): boolean {
  const name = attribute(element, "name");
  if (name !== null && name.length > 0 && name in prototype) return true;
  const id = attribute(element, "id");
  return id !== null && id.length > 0 && id in prototype;
}

/**
 * Whether `node` is a form whose controls hide one of its members (a
 * control named `id`, `title`, `matches`): code that reads an element
 * directly would read a control there. A form's named properties are the
 * names (`name`, `id`) of its controls (`form.elements`, also one outside
 * it with `form="…"`) and of its images: read from them, never from the
 * form. Asking the form for one (`form.matches`, even `hasOwnProperty`)
 * would put the control into the form's past names: renamed later, it
 * would still hide that member for the page's own code. A name only the
 * past names still hold (the page's code read it, then renamed its
 * control) is not seen.
 */
export function hidesMembers(node: Node): boolean {
  if (!isForm(node)) return false;
  const prototype = Object.getPrototypeOf(node) as object | null;
  if (prototype === null) return false;
  for (const control of FORM_ELEMENTS.call(node) as HTMLFormControlsCollection) {
    if (namesMember(control, prototype)) return remember(node);
  }
  for (const image of querySelectorAll(node, "img")) {
    if (namesMember(image, prototype)) return remember(node);
  }
  return false;
}

/**
 * The forms `hidesMembers` found hiding a member once. A read of a hidden
 * member that code of bb's markup made before (the error `hidingFormOnPage`
 * is asked about) put the control into the form's past names, which no
 * control's name tells any more after a rename: such a form still counts.
 */
const HID_MEMBERS = new WeakSet<Node>();

function remember(form: Node): true {
  HID_MEMBERS.add(form);
  return true;
}

/**
 * Whether the page of `node` (the document, or the subtree it is in off
 * the page) holds a form whose controls hide its members (`hidesMembers`).
 * Read where something went wrong only: it searches the whole page.
 */
export function hidingFormOnPage(node: Node): boolean {
  const root = NODE_METHODS !== undefined ? NODE_METHODS.getRootNode.call(node) : (own(node, "getRootNode").call(node) as Node);
  const hides = (element: Node) => HID_MEMBERS.has(element) || hidesMembers(element);
  if (hides(root)) return true;
  // A document or a fragment: each element in it, and what it holds.
  const tops: Element[] = [];
  if (isElement(root)) tops.push(root);
  else for (let child = firstChild(root); child !== null; child = nextSibling(child)) if (isElement(child)) tops.push(child);
  for (const top of tops) {
    if (hides(top)) return true;
    for (const form of querySelectorAll(top, "form")) {
      if (hides(form)) return true;
    }
  }
  return false;
}
