/**
 * The grey placeholder of Tiptap editors ("Ask anything.") without touching
 * the editor's DOM.
 *
 * Tiptap's Placeholder extension decorates the empty first paragraph with
 * `class="is-empty is-editor-empty"` and `data-placeholder="<text>"`, and CSS
 * draws the text: bb's composer ships (bb-app 0.50.1, composer/dist/app.css)
 *
 *   @layer components {
 *     [data-promptbox-editor-content] .ProseMirror p.is-editor-empty:first-child:before {
 *       content: attr(data-placeholder) } }
 *
 * The attribute lives inside `.ProseMirror`, which the translator must not
 * write to (an attribute change there sets off an endless re-render). So the
 * plugin adds its own stylesheet that replaces `content` for each known
 * placeholder value. It is unlayered, so it beats the layered rule above
 * regardless of specificity; against unlayered rules of other editors (docs,
 * tasks: `.x .tiptap p.is-editor-empty:first-child::before`, specificity
 * 0,4,2) its selector is one class stronger (0,5,2).
 *
 * A collapsed follow-up composer in a narrow container shows a shorter text
 * taken from a CSS variable on its `<form data-promptbox>`:
 *
 *   @container follow-up-composer style(--follow-up-composer-container-compact:true) {
 *     [data-promptbox][data-promptbox-collapsed]:not([data-promptbox-voice-active])
 *       [data-promptbox-editor-content] .ProseMirror p.is-editor-empty:first-child:before {
 *       content: var(--promptbox-container-compact-placeholder) } }
 *
 * bb sets that variable with `style.setProperty(name, JSON.stringify(text))`,
 * so the form's `style` attribute reads `--promptbox-container-compact-placeholder:
 * "Ask a follow-up";`. The plugin mirrors the rule with a `[style*=…]` match on
 * that declaration, one attribute stronger than bb's.
 *
 * The known values (`EDITOR_PLACEHOLDERS`) have their rules from the start.
 * A value that carries a number ("Write a follow-up for all 3 threads", Bulk
 * reply) cannot be listed: the translator reads the placeholders of the
 * editors on the page (`EDITOR_PLACEHOLDER_SELECTOR`), still without writing
 * there, and adds a rule for each other value the dictionary or a template
 * translates, the exact value as its selector (#140).
 */

/**
 * Values bb passes to its Tiptap editors as placeholders (bb-app 0.50.1 and
 * 0.52.0). Collected from dict/source/bb-app.jsonl and the bundles: the
 * composer default, the new-thread and follow-up composers, the edit-message
 * composer, the plugin-builder hero, Bulk reply, and the docs and tasks
 * editors.
 */
export const EDITOR_PLACEHOLDERS: readonly string[] = [
  // New thread (plugin-frontend) and the composer's default.
  "Ask anything.",
  "Ask anything. @ to mention files, folders, or sections",
  "Ask anything. @ to mention files or folders",
  // Follow-up composer of a thread, by thread state (thread-detail).
  "Ask for a follow-up. @ to mention files, folders, sections, or threads",
  "Setting up workspace...",
  "Setting up environment...", // bb 0.52
  "Starting thread...",
  "Queue a message to run after the stop",
  "Queue a message for when the host reconnects",
  "Retry by sending a follow-up message",
  "Send a follow-up message", // bb 0.52, after an error
  // Its compact variants.
  "Ask a follow-up",
  "Setting up...",
  "Starting...",
  "Queue for after the stop",
  "Queue for when the host is back",
  "Send a follow-up",
  // Bulk reply with one thread selected (bb 0.52); with more, the
  // placeholder carries the number ("Write a follow-up for all 3 threads")
  // and gets its rule when it appears.
  "Write a follow-up",
  // Editing a sent message.
  "Edit message",
  // Plugin builder on the Plugins page.
  "Describe the plugin you want to build…",
  // Docs and tasks editors.
  "Write something …",
  "Start writing…",
  "Add a description… rich text: headings, lists, code, checkboxes, @mentions",
  "Description — rich text, round-trips as markdown for agents",
  "Leave a comment… @-mention tasks and threads to link them",
];

const COMPACT_VARIABLE = "--promptbox-container-compact-placeholder";

/**
 * An element that carries a Tiptap placeholder: `data-placeholder` inside an
 * editor. Only read, never written (translate.ts, EDITOR_INSIDE_SELECTOR).
 */
export const EDITOR_PLACEHOLDER_SELECTOR = ".ProseMirror [data-placeholder],.tiptap [data-placeholder]";

/**
 * How many placeholder values one translator looks at, the known ones
 * included; a page that keeps showing new ones stops getting rules there.
 */
export const MAX_PLACEHOLDER_VALUES = 256;

/** Marks the plugin's `<style>` element so it can be found and removed. */
export const PLACEHOLDER_STYLE_ATTRIBUTE = "data-bb-i18n-placeholders";

/**
 * A CSS string literal. Quotes and backslashes are escaped, control
 * characters and angle brackets become hex escapes, so no value can end the
 * string, the rule or the `<style>` element.
 */
export function cssString(value: string): string {
  let out = '"';
  for (const char of value) {
    const code = char.codePointAt(0)!;
    if (char === '"' || char === "\\") {
      out += `\\${char}`;
    } else if (code < 0x20 || code === 0x7f || char === "<" || char === ">") {
      out += `\\${code.toString(16)} `;
    } else {
      out += char;
    }
  }
  return `${out}"`;
}

/**
 * Builds the stylesheet for one language. `translate` returns the translation
 * of a placeholder or `null`; untranslated values get no rule, so bb's own
 * `attr(data-placeholder)` keeps showing the English text.
 */
export function buildPlaceholderCss(
  placeholders: readonly string[],
  translate: (english: string) => string | null,
): string {
  const plain: string[] = [];
  const compact: string[] = [];
  const seen = new Set<string>();

  for (const english of placeholders) {
    if (seen.has(english)) continue;
    seen.add(english);
    const translated = translate(english);
    if (translated === null || translated === english) continue;
    const content = `{content:${cssString(translated)}}`;

    plain.push(
      `:is(.ProseMirror,.tiptap) p.is-empty.is-editor-empty:first-child` +
        `[data-placeholder=${cssString(english)}]::before${content}`,
    );

    const declaration = `${COMPACT_VARIABLE}: ${JSON.stringify(english)}`;
    compact.push(
      `[data-promptbox][data-promptbox-collapsed]:not([data-promptbox-voice-active])` +
        `[style*=${cssString(declaration)}] [data-promptbox-editor-content] ` +
        `.ProseMirror p.is-editor-empty:first-child::before${content}`,
    );
  }

  if (plain.length === 0) return "";
  return (
    `/* bb-plugin-i18n: translated editor placeholders */\n` +
    `${plain.join("\n")}\n` +
    `@container follow-up-composer style(--follow-up-composer-container-compact:true){\n` +
    `${compact.join("\n")}\n}\n`
  );
}

/**
 * Puts the stylesheet into the document (replacing an earlier one) and
 * returns a function that removes it. An empty stylesheet adds nothing.
 */
export function installPlaceholderStyle(doc: Document, css: string): () => void {
  for (const stale of doc.querySelectorAll(`style[${PLACEHOLDER_STYLE_ATTRIBUTE}]`)) {
    stale.remove();
  }
  if (css.length === 0) return () => {};
  const style = doc.createElement("style");
  style.setAttribute(PLACEHOLDER_STYLE_ATTRIBUTE, "");
  style.textContent = css;
  (doc.head ?? doc.documentElement).append(style);
  return () => style.remove();
}
