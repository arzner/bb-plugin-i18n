// @vitest-environment jsdom
/**
 * The copy of the plugin's own panel (src/copy-text.ts) where the Clipboard
 * API is not: a temporary text area's selection, in a page whose named
 * elements hide the document's members (#433). jsdom has no named
 * properties on the document: own properties stand in, as a page's
 * `<img name="body">`, `<form name="createElement">` and
 * `<form name="execCommand">` would make them.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { copyText } from "./copy-text.js";

const HIDDEN = ["body", "createElement", "execCommand"] as const;

afterEach(() => {
  for (const name of HIDDEN) delete (document as unknown as Record<string, unknown>)[name];
  delete (Document.prototype as unknown as Record<string, unknown>).execCommand;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

/**
 * jsdom has no `execCommand`: one on the prototype, as a browser has it,
 * that records the command, the text area's value and where it is.
 */
function stubCopy(copied: string[]): void {
  const execCommand = vi.fn(function (this: Document, command: string) {
    const area = Element.prototype.querySelector.call(this.documentElement, "textarea") as HTMLTextAreaElement | null;
    copied.push(`${command}:${area?.value}:${area?.parentElement?.localName}`);
    return true;
  });
  Object.defineProperty(Document.prototype, "execCommand", { value: execCommand, configurable: true, writable: true });
}

describe("copyText without the Clipboard API (#433)", () => {
  it.each([false, true])("copies through a text area in the container, then removes it; names hide the document's members: %s", async (hiding) => {
    vi.stubGlobal("navigator", { clipboard: undefined });
    const copied: string[] = [];
    stubCopy(copied);
    const dialog = document.createElement("div");
    document.body.append(dialog);
    if (hiding) {
      const image = document.createElement("img");
      for (const name of HIDDEN) Object.defineProperty(document, name, { value: image, configurable: true });
    }
    expect(await copyText("Hello", dialog)).toBe(true);
    expect(copied).toEqual(["copy:Hello:div"]);
    expect(dialog.childNodes).toHaveLength(0);
  });

  it("puts the text area into the document's body by default, also where a name hides it", async () => {
    vi.stubGlobal("navigator", { clipboard: undefined });
    const copied: string[] = [];
    stubCopy(copied);
    const image = document.createElement("img");
    Object.defineProperty(document, "body", { value: image, configurable: true });
    expect(await copyText("Hello")).toBe(true);
    expect(copied).toEqual(["copy:Hello:body"]);
    expect(Element.prototype.querySelector.call(document.documentElement, "textarea")).toBeNull();
  });
});
