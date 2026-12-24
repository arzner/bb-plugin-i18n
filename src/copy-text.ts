/**
 * Copies a text for the plugin's own panel (src/missing-strings.tsx). The
 * Clipboard API needs a secure context, and bb is often opened over plain
 * HTTP on another machine; there the selection of a temporary text area is
 * copied instead. The document's members are read through src/dom.ts: a
 * page with a form or an image named like one (`<img name="body">`, a
 * plugin's UI inside bb) neither stops the copy nor takes the text area
 * (#433).
 */
import * as dom from "./dom.js";

/**
 * Copies `text`; whether it went to the clipboard. The text area goes into
 * `container`, not the body, so a dialog's focus trap does not stop the
 * selection.
 */
export async function copyText(text: string, container: HTMLElement = dom.body(document)): Promise<boolean> {
  try {
    if (typeof navigator.clipboard?.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Refused (no permission, no focus): try the selection.
  }
  let area: HTMLTextAreaElement | null = null;
  try {
    area = dom.createElement(document, "textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    dom.appendChild(container, area);
    area.select();
    return dom.execCommand(document, "copy");
  } catch {
    return false;
  } finally {
    area?.remove();
  }
}
