/**
 * The DOM members the plugin reads on nodes and documents it did not make,
 * as their prototypes have them (#414, #361, #436, #433).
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
 * A document's named elements do the same to the document (Document's
 * named properties are [LegacyOverrideBuiltIns] too): a `<form name>`, an
 * `<img name>` (or an `<img>` with both a `name` and an `id`), an
 * `<embed name>`, an `<iframe name>` or an exposed `<object>` anywhere in
 * the page hides the document's member of that name
 * (`<form name="createTreeWalker">`, `<img name="body">`). Read through
 * these functions, the document's members are its prototypes'.
 *
 * Every member read on a value typed `Node`, `Element`, `HTMLElement`,
 * `Document` and the like (one that may be a form or a document) goes
 * through this module: `src/dom-reads.test.ts` runs TypeScript's checker
 * over the sources and names the few exceptions. `maybe` holds the reads
 * of an optional chain (`node?.member`). A query by an HTML or an SVG tag
 * (`querySelector(element, "svg")`) is typed as lib.dom types it; by a
 * MathML tag or a deprecated HTML one (`font`), which the plugin does not
 * query, it gives an `Element`. `addEventListener` types a document's and
 * an HTML element's events; an SVG element's listener gets an `Event`, a
 * form's `this` is an `HTMLElement`.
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
const DOCUMENT: object | undefined = globalThis.Document?.prototype;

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

/** The setter `name` of `prototype`; without a DOM where the module loads, the node's own prototypes' (`getter`). */
function setter(prototype: object | undefined, name: string): (this: object, value: unknown) => void {
  const set = member(prototype, name)?.set as ((this: object, value: unknown) => void) | undefined;
  return (
    set ??
    function (this: object, value: unknown): void {
      Reflect.set(Object.getPrototypeOf(this) as object, name, value, this);
    }
  );
}

/**
 * The member `name` of the node's own prototypes: where the module loaded
 * without a DOM (`getter`), and for the members an HTML and an SVG element
 * each have from a prototype of its own (`focus`, `dataset`).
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
const DOCUMENT_METHODS = DOCUMENT as Document | undefined;
/**
 * `EventTarget.prototype`: a node's and a document's `addEventListener`.
 * Node.js has an `EventTarget` of its own, whose methods refuse a DOM's
 * node: without a DOM where the module loads (`getter`), the node's own.
 */
const EVENT_TARGET_METHODS = NODE === undefined ? undefined : (globalThis.EventTarget?.prototype as EventTarget | undefined);

const NODE_TYPE = getter(NODE, "nodeType");
const PARENT_ELEMENT = getter(NODE, "parentElement");
const OWNER_DOCUMENT = getter(NODE, "ownerDocument");
const IS_CONNECTED = getter(NODE, "isConnected");
const FIRST_CHILD = getter(NODE, "firstChild");
const LAST_CHILD = getter(NODE, "lastChild");
const CHILD_NODES = getter(NODE, "childNodes");
const NEXT_SIBLING = getter(NODE, "nextSibling");
const PREVIOUS_SIBLING = getter(NODE, "previousSibling");
const PARENT_NODE = getter(NODE, "parentNode");
const TEXT_CONTENT = getter(NODE, "textContent");
const SET_TEXT_CONTENT = setter(NODE, "textContent");
const BASE_URI = getter(NODE, "baseURI");
const LOCAL_NAME = getter(ELEMENT, "localName");
const TAG_NAME = getter(ELEMENT, "tagName");
const NAMESPACE_URI = getter(ELEMENT, "namespaceURI");
const FIRST_ELEMENT_CHILD = getter(ELEMENT, "firstElementChild");
const NEXT_ELEMENT_SIBLING = getter(ELEMENT, "nextElementSibling");
const PREVIOUS_ELEMENT_SIBLING = getter(ELEMENT, "previousElementSibling");
const LAST_ELEMENT_CHILD = getter(ELEMENT, "lastElementChild");
const CHILDREN = getter(ELEMENT, "children");
const ID = getter(ELEMENT, "id");
const CLASS_LIST = getter(ELEMENT, "classList");
const CHILD_ELEMENT_COUNT = getter(ELEMENT, "childElementCount");
const FORM_ELEMENTS = getter(FORM, "elements");
const DEFAULT_VIEW = getter(DOCUMENT, "defaultView");
const DOCUMENT_ELEMENT = getter(DOCUMENT, "documentElement");
const HEAD = getter(DOCUMENT, "head");
const BODY = getter(DOCUMENT, "body");
const TITLE = getter(DOCUMENT, "title");
const SET_TITLE = setter(DOCUMENT, "title");
const ACTIVE_ELEMENT = getter(DOCUMENT, "activeElement");
const VISIBILITY_STATE = getter(DOCUMENT, "visibilityState");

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

/** `node.ownerDocument`: an element's is a document. */
export function ownerDocument(node: Element): Document;
export function ownerDocument(node: Node): Document | null;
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

/** `node.previousSibling`. */
export function previousSibling(node: Node): ChildNode | null {
  return PREVIOUS_SIBLING.call(node) as ChildNode | null;
}

/** `node.parentNode`. */
export function parentNode(node: Node): ParentNode | null {
  return PARENT_NODE.call(node) as ParentNode | null;
}

/** `node.textContent`. */
export function textContent(node: Node): string | null {
  return TEXT_CONTENT.call(node) as string | null;
}

/** `node.textContent = value`. */
export function setTextContent(node: Node, value: string | null): void {
  SET_TEXT_CONTENT.call(node, value);
}

/** `node.baseURI`. */
export function baseURI(node: Node): string {
  return BASE_URI.call(node) as string;
}

/** `node.appendChild(child)`. */
export function appendChild<T extends Node>(node: Node, child: T): T {
  return (NODE_METHODS !== undefined ? NODE_METHODS.appendChild.call(node, child) : own(node, "appendChild").call(node, child)) as T;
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

/** `element.namespaceURI`. */
export function namespaceURI(element: Element): string | null {
  return NAMESPACE_URI.call(element) as string | null;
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

/** `element.classList`. */
export function classList(element: Element): DOMTokenList {
  return CLASS_LIST.call(element) as DOMTokenList;
}

/** `element.childElementCount`. */
export function childElementCount(element: Element): number {
  return CHILD_ELEMENT_COUNT.call(element) as number;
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

/** `element.closest(selector)`, typed as `Element.closest` is. */
export function closest<K extends keyof HTMLElementTagNameMap>(element: Element, selector: K): HTMLElementTagNameMap[K] | null;
export function closest<K extends keyof SVGElementTagNameMap>(element: Element, selector: K): SVGElementTagNameMap[K] | null;
export function closest<E extends Element = Element>(element: Element, selector: string): E | null;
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

/** `element.toggleAttribute(name, force)`. */
export function toggleAttribute(element: Element, name: string, force?: boolean): boolean {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.toggleAttribute.call(element, name, force)
    : (own(element, "toggleAttribute").call(element, name, force) as boolean);
}

/** `element.querySelector(selector)`, typed as `Element.querySelector` is. */
export function querySelector<K extends keyof HTMLElementTagNameMap>(element: Element, selector: K): HTMLElementTagNameMap[K] | null;
export function querySelector<K extends keyof SVGElementTagNameMap>(element: Element, selector: K): SVGElementTagNameMap[K] | null;
export function querySelector<E extends Element = Element>(element: Element, selector: string): E | null;
export function querySelector(element: Element, selector: string): Element | null {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.querySelector.call(element, selector)
    : (own(element, "querySelector").call(element, selector) as Element | null);
}

/** `element.querySelectorAll(selector)`, typed as `Element.querySelectorAll` is. */
export function querySelectorAll<K extends keyof HTMLElementTagNameMap>(element: Element, selector: K): NodeListOf<HTMLElementTagNameMap[K]>;
export function querySelectorAll<K extends keyof SVGElementTagNameMap>(element: Element, selector: K): NodeListOf<SVGElementTagNameMap[K]>;
export function querySelectorAll<E extends Element = Element>(element: Element, selector: string): NodeListOf<E>;
export function querySelectorAll(element: Element, selector: string): NodeListOf<Element> {
  return ELEMENT_METHODS !== undefined
    ? ELEMENT_METHODS.querySelectorAll.call(element, selector)
    : (own(element, "querySelectorAll").call(element, selector) as NodeListOf<Element>);
}

/** `element.remove()`. */
export function remove(element: Element): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.remove.call(element);
  else own(element, "remove").call(element);
}

/** `element.append(...nodes)`. */
export function append(element: Element, ...nodes: (Node | string)[]): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.append.apply(element, nodes);
  else own(element, "append").apply(element, nodes);
}

/** `element.before(...nodes)`. */
export function before(element: Element, ...nodes: (Node | string)[]): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.before.apply(element, nodes);
  else own(element, "before").apply(element, nodes);
}

/** `element.after(...nodes)`. */
export function after(element: Element, ...nodes: (Node | string)[]): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.after.apply(element, nodes);
  else own(element, "after").apply(element, nodes);
}

/** `element.replaceChildren(...nodes)`. */
export function replaceChildren(element: Element, ...nodes: (Node | string)[]): void {
  if (ELEMENT_METHODS !== undefined) ELEMENT_METHODS.replaceChildren.apply(element, nodes);
  else own(element, "replaceChildren").apply(element, nodes);
}

/** `element.scrollIntoView(arg)`, from the element's own prototypes (jsdom has none, a test gives one). */
export function scrollIntoView(element: Element, ...arg: [arg?: boolean | ScrollIntoViewOptions]): void {
  own(element, "scrollIntoView").apply(element, arg);
}

/** `element.focus(options)`: an HTML and an SVG element each have their own. */
export function focus(element: HTMLElement | SVGElement, ...options: [options?: FocusOptions]): void {
  own(element, "focus").apply(element, options);
}

/** `element.dataset`: an HTML and an SVG element each have their own. */
export function dataset(element: HTMLElement | SVGElement): DOMStringMap {
  return Reflect.get(Object.getPrototypeOf(element) as object, "dataset", element) as DOMStringMap;
}

/** `element.closest(selector)`, asked of each ancestor with `matches` (translator.ts `closestOf`). */
export function closestByMatches(element: Element, selector: string): Element | null {
  for (let current: Element | null = element; current !== null; current = PARENT_ELEMENT.call(current) as Element | null) {
    if (matches(current, selector)) return current;
  }
  return null;
}

type ListenerOptions = boolean | AddEventListenerOptions;

/** `target.addEventListener(type, listener, options)`, typed as a document's and an element's are. */
export function addEventListener<K extends keyof DocumentEventMap>(
  target: Document,
  type: K,
  listener: (this: Document, event: DocumentEventMap[K]) => unknown,
  options?: ListenerOptions,
): void;
export function addEventListener<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  type: K,
  listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
  options?: ListenerOptions,
): void;
export function addEventListener(target: EventTarget, type: string, listener: EventListenerOrEventListenerObject | null, options?: ListenerOptions): void;
export function addEventListener(target: EventTarget, type: string, listener: unknown, options?: ListenerOptions): void {
  if (EVENT_TARGET_METHODS !== undefined) EVENT_TARGET_METHODS.addEventListener.call(target, type, listener as EventListener, options);
  else own(target, "addEventListener").call(target, type, listener, options);
}

/** `target.removeEventListener(type, listener, options)`, typed as a document's and an element's are. */
export function removeEventListener<K extends keyof DocumentEventMap>(
  target: Document,
  type: K,
  listener: (this: Document, event: DocumentEventMap[K]) => unknown,
  options?: boolean | EventListenerOptions,
): void;
export function removeEventListener<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  type: K,
  listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
  options?: boolean | EventListenerOptions,
): void;
export function removeEventListener(
  target: EventTarget,
  type: string,
  listener: EventListenerOrEventListenerObject | null,
  options?: boolean | EventListenerOptions,
): void;
export function removeEventListener(target: EventTarget, type: string, listener: unknown, options?: boolean | EventListenerOptions): void {
  if (EVENT_TARGET_METHODS !== undefined) EVENT_TARGET_METHODS.removeEventListener.call(target, type, listener as EventListener, options);
  else own(target, "removeEventListener").call(target, type, listener, options);
}

// The document's members (#433), typed as `Document`'s are.

/** `document.defaultView`. */
export function defaultView(document: Document): (WindowProxy & typeof globalThis) | null {
  return DEFAULT_VIEW.call(document) as (WindowProxy & typeof globalThis) | null;
}

/** `document.documentElement`. */
export function documentElement(document: Document): HTMLElement {
  return DOCUMENT_ELEMENT.call(document) as HTMLElement;
}

/** `document.head`: `null` in a document without one, whatever lib.dom's type says. */
export function head(document: Document): HTMLHeadElement | null {
  return HEAD.call(document) as HTMLHeadElement | null;
}

/** `document.body`. */
export function body(document: Document): HTMLElement {
  return BODY.call(document) as HTMLElement;
}

/** `document.title`. */
export function title(document: Document): string {
  return TITLE.call(document) as string;
}

/** `document.title = value`. */
export function setTitle(document: Document, value: string): void {
  SET_TITLE.call(document, value);
}

/** `document.activeElement`. */
export function activeElement(document: Document): Element | null {
  return ACTIVE_ELEMENT.call(document) as Element | null;
}

/** `document.visibilityState`. */
export function visibilityState(document: Document): DocumentVisibilityState {
  return VISIBILITY_STATE.call(document) as DocumentVisibilityState;
}

/** `document.hasFocus()`. */
export function hasFocus(document: Document): boolean {
  return DOCUMENT_METHODS !== undefined ? DOCUMENT_METHODS.hasFocus.call(document) : (own(document, "hasFocus").call(document) as boolean);
}

/**
 * `document.execCommand(command)`: deprecated, but the one copy of the
 * selection where the Clipboard API is not (src/copy-text.ts).
 */
export function execCommand(document: Document, command: string): boolean {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.execCommand.call(document, command)
    : (own(document, "execCommand").call(document, command) as boolean);
}

/** `document.createElement(name, options)`. */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  document: Document,
  name: K,
  options?: ElementCreationOptions,
): HTMLElementTagNameMap[K];
export function createElement(document: Document, name: string, options?: ElementCreationOptions): HTMLElement;
export function createElement(document: Document, name: string, options?: ElementCreationOptions): HTMLElement {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.createElement.call(document, name, options)
    : (own(document, "createElement").call(document, name, options) as HTMLElement);
}

/** `document.createTreeWalker(root, whatToShow, filter)`. */
export function createTreeWalker(document: Document, root: Node, whatToShow?: number, filter?: NodeFilter | null): TreeWalker {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.createTreeWalker.call(document, root, whatToShow, filter)
    : (own(document, "createTreeWalker").call(document, root, whatToShow, filter) as TreeWalker);
}

/** `document.getElementById(id)`. */
export function getElementById(document: Document, id: string): HTMLElement | null {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.getElementById.call(document, id)
    : (own(document, "getElementById").call(document, id) as HTMLElement | null);
}

/** `document.getElementsByTagName(name)`. */
export function getElementsByTagName<K extends keyof HTMLElementTagNameMap>(
  document: Document,
  name: K,
): HTMLCollectionOf<HTMLElementTagNameMap[K]>;
export function getElementsByTagName<K extends keyof SVGElementTagNameMap>(
  document: Document,
  name: K,
): HTMLCollectionOf<SVGElementTagNameMap[K]>;
export function getElementsByTagName(document: Document, name: string): HTMLCollectionOf<Element>;
export function getElementsByTagName(document: Document, name: string): HTMLCollectionOf<Element> {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.getElementsByTagName.call(document, name)
    : (own(document, "getElementsByTagName").call(document, name) as HTMLCollectionOf<Element>);
}

/** `document.querySelector(selector)`, typed as `Document.querySelector` is. */
export function documentQuerySelector<K extends keyof HTMLElementTagNameMap>(document: Document, selector: K): HTMLElementTagNameMap[K] | null;
export function documentQuerySelector<K extends keyof SVGElementTagNameMap>(document: Document, selector: K): SVGElementTagNameMap[K] | null;
export function documentQuerySelector<E extends Element = Element>(document: Document, selector: string): E | null;
export function documentQuerySelector(document: Document, selector: string): Element | null {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.querySelector.call(document, selector)
    : (own(document, "querySelector").call(document, selector) as Element | null);
}

/** `document.querySelectorAll(selector)`, typed as `Document.querySelectorAll` is. */
export function documentQuerySelectorAll<K extends keyof HTMLElementTagNameMap>(
  document: Document,
  selector: K,
): NodeListOf<HTMLElementTagNameMap[K]>;
export function documentQuerySelectorAll<K extends keyof SVGElementTagNameMap>(
  document: Document,
  selector: K,
): NodeListOf<SVGElementTagNameMap[K]>;
export function documentQuerySelectorAll<E extends Element = Element>(document: Document, selector: string): NodeListOf<E>;
export function documentQuerySelectorAll(document: Document, selector: string): NodeListOf<Element> {
  return DOCUMENT_METHODS !== undefined
    ? DOCUMENT_METHODS.querySelectorAll.call(document, selector)
    : (own(document, "querySelectorAll").call(document, selector) as NodeListOf<Element>);
}

/** `element?.closest(selector)`, typed as `closest` is. */
function maybeClosest<K extends keyof HTMLElementTagNameMap>(element: Element | null | undefined, selector: K): HTMLElementTagNameMap[K] | null | undefined;
function maybeClosest<K extends keyof SVGElementTagNameMap>(element: Element | null | undefined, selector: K): SVGElementTagNameMap[K] | null | undefined;
function maybeClosest<E extends Element = Element>(element: Element | null | undefined, selector: string): E | null | undefined;
function maybeClosest(element: Element | null | undefined, selector: string): Element | null | undefined {
  return element == null ? undefined : closest(element, selector);
}

/** `element?.querySelector(selector)`, typed as `querySelector` is. */
function maybeQuerySelector<K extends keyof HTMLElementTagNameMap>(
  element: Element | null | undefined,
  selector: K,
): HTMLElementTagNameMap[K] | null | undefined;
function maybeQuerySelector<K extends keyof SVGElementTagNameMap>(
  element: Element | null | undefined,
  selector: K,
): SVGElementTagNameMap[K] | null | undefined;
function maybeQuerySelector<E extends Element = Element>(element: Element | null | undefined, selector: string): E | null | undefined;
function maybeQuerySelector(element: Element | null | undefined, selector: string): Element | null | undefined {
  return element == null ? undefined : querySelector(element, selector);
}

/** `element?.querySelectorAll(selector)`, typed as `querySelectorAll` is. */
function maybeQuerySelectorAll<K extends keyof HTMLElementTagNameMap>(
  element: Element | null | undefined,
  selector: K,
): NodeListOf<HTMLElementTagNameMap[K]> | undefined;
function maybeQuerySelectorAll<K extends keyof SVGElementTagNameMap>(
  element: Element | null | undefined,
  selector: K,
): NodeListOf<SVGElementTagNameMap[K]> | undefined;
function maybeQuerySelectorAll<E extends Element = Element>(element: Element | null | undefined, selector: string): NodeListOf<E> | undefined;
function maybeQuerySelectorAll(element: Element | null | undefined, selector: string): NodeListOf<Element> | undefined {
  return element == null ? undefined : querySelectorAll(element, selector);
}

/**
 * The reads of an optional chain, `node?.member`: `undefined` where there
 * is no node, as `?.` gives, else the read above. Unlike `?.` they take
 * their arguments either way: give them constants and names only.
 */
export const maybe = {
  nodeType: (node: Node | null | undefined): number | undefined => (node == null ? undefined : nodeType(node)),
  parent: (node: Node | null | undefined): Element | null | undefined => (node == null ? undefined : parent(node)),
  textContent: (node: Node | null | undefined): string | null | undefined => (node == null ? undefined : textContent(node)),
  contains: (node: Node | null | undefined, other: Node | null): boolean | undefined => (node == null ? undefined : contains(node, other)),
  localName: (element: Element | null | undefined): string | undefined => (element == null ? undefined : localName(element)),
  id: (element: Element | null | undefined): string | undefined => (element == null ? undefined : id(element)),
  firstElementChild: (element: Element | null | undefined): Element | null | undefined =>
    element == null ? undefined : firstElementChild(element),
  nextElementSibling: (element: Element | null | undefined): Element | null | undefined =>
    element == null ? undefined : nextElementSibling(element),
  previousElementSibling: (element: Element | null | undefined): Element | null | undefined =>
    element == null ? undefined : previousElementSibling(element),
  childElementCount: (element: Element | null | undefined): number | undefined => (element == null ? undefined : childElementCount(element)),
  matches: (element: Element | null | undefined, selector: string): boolean | undefined =>
    element == null ? undefined : matches(element, selector),
  closest: maybeClosest,
  attribute: (element: Element | null | undefined, name: string): string | null | undefined =>
    element == null ? undefined : attribute(element, name),
  hasAttribute: (element: Element | null | undefined, name: string): boolean | undefined =>
    element == null ? undefined : hasAttribute(element, name),
  toggleAttribute: (element: Element | null | undefined, name: string, force?: boolean): boolean | undefined =>
    element == null ? undefined : toggleAttribute(element, name, force),
  querySelector: maybeQuerySelector,
  querySelectorAll: maybeQuerySelectorAll,
  remove: (element: Element | null | undefined): void => {
    if (element != null) remove(element);
  },
  focus: (element: HTMLElement | SVGElement | null | undefined, ...options: [options?: FocusOptions]): void => {
    if (element != null) focus(element, ...options);
  },
  defaultView: (document: Document | null | undefined): (WindowProxy & typeof globalThis) | null | undefined =>
    document == null ? undefined : defaultView(document),
};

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
