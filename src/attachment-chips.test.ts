// @vitest-environment jsdom
/**
 * #343, on bb 0.52.0's markup in every language: the composer's attachment
 * chips (composer `hd`). The buttons that remove an image or a file,
 * "Remove <name>", are read in their place of the table (`attachment`,
 * name-hints.ts `LABEL_PLACES`), the name as written; the chips' names
 * themselves (an image's button and its `alt`, a file's chip, a file's
 * while it uploads) are kept as written (`ATTACHMENT_NAME_SELECTOR`), also
 * where a file is named like one of bb's labels.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const byId = (id: string) => document.getElementById(id)!;

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** Attachments named like bb's labels, a key with bb's words, a template's start. */
const NAMES: readonly string[] = ["Settings", "README", "Remove me.png", "Install", "3 files", "screenshot 2026-12-23.png", "the title", "Settings approval"];

/** The file chip's class set (composer `mb`). */
const CHIP = "inline-flex max-w-full items-center gap-1 rounded-full border border-border bg-surface-recessed px-2 py-0.5 text-xs text-muted-foreground";

/**
 * An image's or a video's chip (`hd`): its button with the image (or `pd`,
 * a video's first frame and bb's play icon), then the button that removes
 * it, where the composer offers one.
 */
const imageChip = (id: string, name: string, { video = false, removable = true } = {}) =>
  `<div class="relative">` +
  `<button type="button" id="${id}" class="block cursor-zoom-in overflow-hidden rounded-md border border-border bg-surface-recessed" aria-label="${escape(name)}">` +
  (video
    ? `<span class="relative block h-16 w-24 bg-surface-recessed"><video src="blob:video#t=0.001" muted="" playsinline="" preload="metadata" aria-hidden="true" class="size-full object-cover"></video>` +
      `<span class="absolute inset-0 flex items-center justify-center"><span class="flex size-8 items-center justify-center rounded-full bg-black/55 text-white"><svg data-icon="Play" class="size-4"></svg></span></span></span>`
    : `<img id="${id}-img" src="blob:image" alt="${escape(name)}" class="h-16 w-24 object-cover" loading="lazy" decoding="async">`) +
  `</button>` +
  (removable
    ? `<button type="button" id="${id}-remove" class="group/attachment-remove-image absolute right-1 top-1 z-10 inline-flex size-4 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" aria-label="Remove ${escape(name)}">` +
      `<span class="inline-flex size-4 items-center justify-center rounded-full bg-black/55 transition-colors group-hover/attachment-remove-image:bg-black/70"><svg data-icon="X" class="size-3"></svg></span></button>`
    : "") +
  `</div>`;

/** A file's chip (`yR`, a link when the file opens, a span when not), then the button that removes it, where the composer offers one. */
const fileChip = (id: string, name: string, link = true, removable = true) =>
  `<span class="${CHIP}">` +
  (link
    ? `<button type="button" id="${id}" class="truncate hover:underline focus-visible:outline-none focus-visible:underline">${escape(name)}</button>`
    : `<span id="${id}" class="truncate">${escape(name)}</span>`) +
  (removable
    ? `<span class="relative size-4 shrink-0"><button type="button" id="${id}-remove" class="group/attachment-remove-file absolute left-1/2 top-1/2 inline-flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md focus-visible:outline-none" aria-label="Remove ${escape(name)}">` +
      `<span class="inline-flex size-4 items-center justify-center rounded transition-colors group-hover/attachment-remove-file:bg-state-hover"><svg data-icon="X" class="size-3"></svg></span></button></span>`
    : "") +
  `</span>`;

/** A file's chip while it uploads (`bR`). */
const uploadingChip = (id: string, name: string) =>
  `<span role="status" id="${id}" aria-label="Uploading ${escape(name)}" class="${CHIP}"><span id="${id}-name" class="truncate">${escape(name)}</span>` +
  `<span class="inline-flex size-4 shrink-0 items-center justify-center"><svg data-icon="Loading" class="size-3"></svg></span></span>`;

/** The composer's attachments (`hd`): the images' row, then the files' row. */
const attachments = (images: readonly string[], files: readonly string[]) =>
  `<div class="mx-3 mb-1 mt-1"><div class="mb-1.5 flex flex-wrap gap-2">${images.join("")}</div><div class="flex flex-wrap gap-1.5">${files.join("")}</div></div>`;

describe.each(REGISTRY)("the composer's attachment chips in %s (#343)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      nameHints: hints,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** The place's entry for "Remove <name>", the name whole. */
  function removeLabel(name: string): string {
    const output = hints.translate("attachment", `Remove ${name}`, name);
    expect(output, name).not.toBeNull();
    expect(output, name).toContain(name);
    expect(output, name).not.toBe(`Remove ${name}`);
    return output!;
  }

  it.each(NAMES)("labels the buttons that remove an attachment %j, the name whole", (name) => {
    start(attachments([imageChip("image", name), imageChip("video", name, { video: true })], [fileChip("file", name), fileChip("plain", name, false)]));
    const expected = removeLabel(name);
    for (const id of ["image-remove", "video-remove", "file-remove", "plain-remove"]) expect(byId(id).getAttribute("aria-label"), id).toBe(expected);
  });

  it("reads bb's other labels of the same words by none of their entries on these buttons: the file's name whole", () => {
    // "Remove the title" and "Remove <name> approval" are bb's labels elsewhere.
    start(attachments([imageChip("title", "the title")], [fileChip("approval", "Settings approval")]));
    expect(byId("title-remove").getAttribute("aria-label")).toBe(removeLabel("the title"));
    expect(byId("approval-remove").getAttribute("aria-label")).toBe(removeLabel("Settings approval"));
  });

  it.each(["Settings", "README"])("keeps the name %j of chips without a remove button, a video's too", (name) => {
    start(
      attachments(
        [imageChip("image", name, { removable: false }), imageChip("video", name, { video: true, removable: false })],
        [fileChip("file", name, true, false), fileChip("plain", name, false, false)],
      ),
    );
    expect(byId("image").getAttribute("aria-label")).toBe(name);
    expect(byId("image-img").getAttribute("alt")).toBe(name);
    expect(byId("video").getAttribute("aria-label")).toBe(name);
    expect(byId("file").textContent).toBe(name);
    expect(byId("plain").textContent).toBe(name);
  });

  it.each(NAMES)("keeps the attachment's own name %j as written in its chips", (name) => {
    start(attachments([imageChip("image", name)], [fileChip("file", name), fileChip("plain", name, false), uploadingChip("up", name)]));
    expect(byId("image").getAttribute("aria-label")).toBe(name);
    expect(byId("image-img").getAttribute("alt")).toBe(name);
    expect(byId("file").textContent).toBe(name);
    expect(byId("plain").textContent).toBe(name);
    expect(byId("up-name").textContent).toBe(name);
    // The uploading chip's hint is bb's template around the name.
    const uploading = translateValue(dictionary, `Uploading ${name}`, templates);
    expect(byId("up").getAttribute("aria-label")).toBe(uploading ?? `Uploading ${name}`);
  });

  it("translates a name that is one of bb's labels outside the chips, and the remove button inside the file's chip", () => {
    const settings = dictionary.Settings;
    expect(settings).toBeDefined();
    start(attachments([], [fileChip("file", "Settings")]) + `<span id="loose">Settings</span>`);
    expect(byId("loose").textContent).toBe(settings);
    expect(byId("file").textContent).toBe("Settings");
    expect(byId("file-remove").getAttribute("aria-label")).toBe(removeLabel("Settings"));
  });

  it("reads \"Remove <name>\" nowhere but on these buttons", () => {
    // Another button of bb's, an agent's words, a chip's look without its class.
    start(
      `<button type="button" id="other" aria-label="Remove screenshot.png"></button>` +
        `<p id="words">Remove screenshot.png</p>` +
        `<button type="button" id="look" class="absolute right-1 top-1 rounded-full" aria-label="Remove screenshot.png"></button>`,
    );
    expect(byId("other").getAttribute("aria-label")).toBe("Remove screenshot.png");
    expect(byId("words").textContent).toBe("Remove screenshot.png");
    expect(byId("look").getAttribute("aria-label")).toBe("Remove screenshot.png");
    expect(translateValue(dictionary, "Remove screenshot.png", templates)).toBeNull();
  });

  it("follows the attachment bb puts in the chip's place: the new name's label, the new name kept", async () => {
    start(attachments([imageChip("image", "first.png")], []));
    expect(byId("image-remove").getAttribute("aria-label")).toBe(removeLabel("first.png"));
    byId("image-remove").setAttribute("aria-label", "Remove Settings");
    byId("image").setAttribute("aria-label", "Settings");
    await settle();
    expect(byId("image-remove").getAttribute("aria-label")).toBe(removeLabel("Settings"));
    expect(byId("image").getAttribute("aria-label")).toBe("Settings");
  });

  it("lets the user's own entry for the whole label win", () => {
    start(attachments([imageChip("image", "plan.pdf")], []), { "Remove plan.pdf": "Drop the plan" });
    expect(byId("image-remove").getAttribute("aria-label")).toBe("Drop the plan");
  });
});
