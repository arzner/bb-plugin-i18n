/**
 * src/dom.ts loaded without a DOM (Node.js, no `@vitest-environment`): the
 * module reads the nodes of a DOM made after it loaded, jsdom's here, from
 * the nodes' own prototypes. Node.js has globals a DOM has too
 * (`EventTarget`), whose members refuse such a node: the module does not
 * take them for the DOM's.
 */
import { createRequire } from "node:module";

import { describe, expect, it, vi } from "vitest";

import * as dom from "./dom.js";

/** jsdom (no types of its own here): a page and its window. */
const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
  JSDOM: new (html: string) => { window: Window & typeof globalThis };
};

describe("src/dom.ts without a DOM where it loads", () => {
  it("has Node.js's EventTarget beside it, not the DOM's (the case it must not take for one)", () => {
    expect(typeof globalThis.EventTarget).toBe("function");
    expect(typeof (globalThis as { Node?: unknown }).Node).toBe("undefined");
  });

  it("adds and removes a listener on a node and on a document made later", () => {
    const { window } = new JSDOM(`<!doctype html><body><button>Go</button></body>`);
    const { document } = window;
    const button = dom.querySelector(dom.body(document), "button")!;
    const onButton = vi.fn();
    const onDocument = vi.fn();
    dom.addEventListener(button, "click", onButton);
    dom.addEventListener(document, "click", onDocument);
    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    expect(onButton).toHaveBeenCalledTimes(1);
    expect(onDocument).toHaveBeenCalledTimes(1);
    dom.removeEventListener(button, "click", onButton);
    dom.removeEventListener(document, "click", onDocument);
    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    expect(onButton).toHaveBeenCalledTimes(1);
    expect(onDocument).toHaveBeenCalledTimes(1);
    window.close();
  });

  it("reads a node's and a document's members from their own prototypes", () => {
    const { window } = new JSDOM(`<!doctype html><head><title>Settings</title></head><body><main><p id="lead">Hello</p></main></body>`);
    const { document } = window;
    const lead = dom.getElementById(document, "lead")!;
    expect(dom.textContent(lead)).toBe("Hello");
    expect(dom.localName(dom.closest(lead, "main")!)).toBe("main");
    expect(dom.title(document)).toBe("Settings");
    dom.setTitle(document, "Einstellungen");
    expect(document.title).toBe("Einstellungen");
    expect(dom.defaultView(document)).toBe(window);
    window.close();
  });
});
