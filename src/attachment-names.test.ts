// @vitest-environment jsdom
/**
 * #440, on bb 0.52.0's markup in every language: a file's or an
 * attachment's name is never translated, also where a file is named like
 * one of bb's labels ("Settings", "Machine"), in the places that show it
 * outside a protected area:
 *
 * - the Tasks app (`tasks/dist/app.js`): a comment's image (`ez`: its
 *   caption and the caption's `title`, its button's `title`, the image's
 *   `alt`) and file (`QB`), a task's attachments (`Ty`), the app's image
 *   viewer (`tp`), a staged upload (`qs`);
 * - a message's attachments outside its column (thread-detail `zF` in
 *   `ZL`, a message from another thread or an automation);
 * - the plugin SDK's media viewer (`ct`): an attachment's, a timeline
 *   image's, a file preview's and a diff's image, by the viewer's title;
 * - a file preview's image (FilePreview `Ie`), its `alt` the path.
 *
 * bb's words beside them stay translated: the size, "Close", the viewer's
 * titles and the names it gives media without one, its templates.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import {
  ATTACHMENT_NAME_SELECTOR,
  FILE_NAME_SELECTOR,
  MEDIA_VIEWER_SELECTOR,
  TASK_ATTACHMENT_NAME_SELECTOR,
  translateValue,
  USER_CONTENT_SELECTOR,
} from "./translate.js";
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

/** Files named like bb's labels, a count, a template's words, a name with an extension. */
const NAMES: readonly string[] = ["Settings", "Machine", "README", "Install", "3 files", "Close", "screenshot 2026-12-23.png"];

/** bb's size of a file (`In`), translated like bb's label elsewhere. */
const SIZE = "12 KB";

/** The Tasks app's root (`data-bb-plugin`), around its page, panel and portals. */
const tasks = (inner: string) => `<div data-bb-plugin="tasks">${inner}</div>`;

/** A comment's image (`ez`): the button with the image, the caption under it. */
const commentImage = (id: string, name: string) =>
  `<figure class="relative m-0 flex min-w-0 max-w-full flex-col">` +
  `<button type="button" id="${id}" aria-label="View ${escape(name)}" title="${escape(name)}" class="block max-w-[211px] rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring @2xl:max-w-[282px]">` +
  `<img id="${id}-img" src="/api/v1/plugins/tasks/http/attachments/a1" alt="${escape(name)}" class="h-24 w-auto min-w-15 max-w-full cursor-zoom-in rounded-md border border-border bg-muted object-cover hover:border-input @2xl:h-32 @2xl:min-w-20"></button>` +
  `<figcaption id="${id}-caption" title="${escape(name)}" class="mt-0.5 w-0 min-w-full truncate px-1 text-center text-2xs text-muted-foreground">${escape(name)}</figcaption></figure>`;

/** A comment's file (`QB`): a link with the file's icon, its name above its size. */
const commentFile = (id: string, name: string) =>
  `<a id="${id}" href="/api/v1/plugins/tasks/http/attachments/a2" download="${escape(name)}" title="${escape(name)} · ${SIZE}" class="inline-flex min-w-0 max-w-60 items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs shadow-2xs hover:border-input hover:bg-state-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">` +
  `<span class="flex size-6 shrink-0 items-center justify-center rounded-sm bg-secondary text-muted-foreground"><svg class="size-3.5"></svg></span>` +
  `<span class="min-w-0"><span id="${id}-name" class="block truncate">${escape(name)}</span><small id="${id}-size" class="block text-2xs text-muted-foreground">${SIZE}</small></span></a>`;

/** A task's file (`Ty`, `m`): a link with the name above the size, then the button that removes it. */
const taskFile = (id: string, name: string) =>
  `<div class="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm shadow-2xs">` +
  `<a href="/api/v1/plugins/tasks/http/attachments/a3" download="${escape(name)}" class="flex min-w-0 items-center gap-2 rounded-sm hover:bg-state-hover">` +
  `<span class="flex size-6 shrink-0 items-center justify-center rounded-sm bg-secondary text-muted-foreground"><svg class="size-3.5"></svg></span>` +
  `<span class="min-w-0"><span id="${id}-name" class="block max-w-48 truncate">${escape(name)}</span><span id="${id}-size" class="block text-2xs text-muted-foreground">${SIZE}</span></span></a>` +
  `<button type="button" aria-label="Remove ${escape(name)}" class="shrink-0 rounded p-0.5 text-muted-foreground hover:bg-state-hover hover:text-foreground disabled:opacity-70"><svg class="size-3"></svg></button></div>`;

/** A task's image (`Ty`, `b`): its button with the image and the name it shows on hover, then the remove button. */
const taskImage = (id: string, name: string) =>
  `<div class="group relative overflow-hidden rounded-md border border-border shadow-2xs">` +
  `<button type="button" id="${id}" class="block" title="${escape(name)} · ${SIZE}">` +
  `<img id="${id}-img" src="/api/v1/plugins/tasks/http/attachments/a4" alt="${escape(name)}" class="block h-24 w-36 object-cover transition-opacity group-hover:opacity-90">` +
  `<span id="${id}-name" class="absolute inset-x-0 bottom-0 truncate px-1.5 py-0.5 text-left text-2xs opacity-0 transition-opacity group-hover:opacity-100">${escape(name)}</span></button>` +
  `<button type="button" aria-label="Remove ${escape(name)}" class="absolute right-1 top-1 z-10 rounded-full bg-black/55 p-0.5 text-white transition-colors hover:bg-black/70 disabled:opacity-70"><svg class="size-3"></svg></button></div>`;

/** The app's image viewer (`tp`): the dialog named by the file, the image, its name and size, bb's "Close". */
const taskViewer = (id: string, name: string) =>
  `<div role="dialog" id="${id}" aria-label="${escape(name)}" class="fixed inset-0 z-50 flex items-center justify-center p-8">` +
  `<img id="${id}-img" src="/api/v1/plugins/tasks/http/attachments/a5" alt="${escape(name)}" class="max-h-full max-w-full rounded-md shadow-md">` +
  `<div class="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-md bg-popover/90 px-3 py-1.5 text-xs text-popover-foreground shadow-md">` +
  `<span id="${id}-name" class="max-w-72 truncate">${escape(name)}</span><span id="${id}-size" class="text-muted-foreground">${SIZE}</span></div>` +
  `<button type="button" id="${id}-close" aria-label="Close" class="absolute right-3 top-3 flex size-8 items-center justify-center rounded-md bg-popover/90 text-popover-foreground shadow-md hover:bg-popover"><svg class="size-4"></svg></button></div>`;

/** A staged upload (`qs`): the chip with the name and size; failed, bb's error and its buttons. */
const stagedUpload = (id: string, name: string, failed = false) =>
  `<span id="${id}" class="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${failed ? "border-destructive/50 bg-destructive/10 text-destructive" : "border-border bg-background"}"${failed ? ' title="Upload failed"' : ""}>` +
  `<svg class="size-3"></svg><span id="${id}-name" class="max-w-40 truncate">${escape(name)}</span>` +
  `<span id="${id}-size" class="text-2xs ${failed ? "text-destructive/80" : "text-muted-foreground"}">${SIZE}</span>` +
  (failed
    ? `<span class="sr-only">Upload failed</span><button type="button" aria-label="Retry upload of ${escape(name)}" aria-busy="false" class="font-medium underline underline-offset-2 disabled:opacity-60">Retry</button>`
    : "") +
  `<button type="button" aria-label="Remove ${escape(name)}" class="disabled:opacity-60"><svg class="size-3"></svg></button></span>`;

/**
 * A message's attachments outside its column (thread-detail `zF` in a
 * message from another thread, `ZL`): the images' row, the files' row of
 * chips (a span, a link or a button with one `truncate` span).
 */
const messageAttachments = (name: string, sized: boolean) =>
  `<div class="relative my-1 pl-3 pr-2"><div class="pl-2 text-sm leading-relaxed text-foreground"><div class="mt-2 space-y-2">` +
  `<div class="flex flex-wrap gap-2 justify-start"><button type="button" id="m-image" class="cursor-zoom-in overflow-hidden rounded-md border border-border bg-surface-recessed" aria-label="${escape(name)}">` +
  `<img id="m-image-img" src="blob:image" alt="${escape(name)}" class="object-cover h-16 w-24" loading="lazy" decoding="async"></button></div>` +
  `<div class="flex flex-wrap gap-1.5 justify-start">` +
  ["span", "a", "button"]
    .map((tag, index) => {
      const chip = "inline-flex max-w-full items-center rounded-full border px-2 py-0.5 text-xs text-muted-foreground border-border bg-surface-recessed";
      const attributes = tag === "a" ? ' href="/x" target="_blank" rel="noreferrer"' : tag === "button" ? ' type="button"' : "";
      return `<${tag}${attributes} class="${chip}"><span id="m-file-${index}" class="truncate">${escape(name)}${sized ? ` · ${SIZE}` : ""}</span></${tag}>`;
    })
    .join("") +
  `</div></div></div></div>`;

/** The plugin SDK's media viewer (`ct`): its title for a screen reader, its image or video, bb's close button. */
const mediaViewer = (title: string, alt: string, video = false) =>
  `<div role="dialog" aria-modal="true" aria-labelledby="v-title" tabindex="-1" class="fixed inset-0 z-50 flex h-dvh w-full cursor-zoom-out items-center justify-center overflow-hidden bg-black/70 p-4 outline-none animate-in fade-in-0 duration-150 motion-reduce:animate-none touch-none">` +
  `<h2 id="v-title" class="sr-only">${escape(title)}</h2>` +
  (video
    ? `<video id="v-media" aria-label="${escape(alt)}" controls="" autoplay="" playsinline="" class="max-h-[82dvh] max-w-full cursor-auto"></video>`
    : `<img id="v-media" src="blob:image" alt="${escape(alt)}" draggable="false" class="max-h-full max-w-full cursor-zoom-in">`) +
  `<button type="button" id="v-close" class="absolute size-11 rounded-full" aria-label="${video ? "Close video preview" : "Close image preview"}"><svg class="size-5"></svg></button></div>`;

/** A file preview of an image (FilePreview `Ie`): the button that opens it in full screen, the image named by the path. */
const filePreviewImage = (path: string) =>
  `<div class="pt-4"><button type="button" id="p-open" class="block w-full cursor-zoom-in" aria-label="Open ${escape(path)} in full screen preview">` +
  `<img id="p-img" src="/api/file" alt="${escape(path)}" class="mx-auto block h-auto max-w-full"></button></div>`;

describe.each(REGISTRY)("an attachment's and a file's name in %s (#440)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    translator?.stop();
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: nameHintsFor(locale)!,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has the labels the places are tested with", () => {
    for (const key of ["Settings", "Machine", "Install", "Close", "Retry", "Attached media preview", "Attached image", "Close image preview"]) {
      expect(bbLabel(key), key).not.toBe(key);
    }
  });

  describe("the Tasks app", () => {
    it.each(NAMES)("keeps a comment's image %j: its caption, the caption's and the button's hints, the image's alt", (name) => {
      start(tasks(commentImage("c", name)));
      expect(byId("c-caption").textContent).toBe(name);
      expect(byId("c-caption").getAttribute("title")).toBe(name);
      expect(byId("c").getAttribute("title")).toBe(name);
      expect(byId("c-img").getAttribute("alt")).toBe(name);
    });

    it.each(NAMES)("keeps a comment's and a task's file %j, and translates bb's size beside it", (name) => {
      start(tasks(commentFile("cf", name) + taskFile("tf", name)));
      expect(byId("cf-name").textContent).toBe(name);
      expect(byId("tf-name").textContent).toBe(name);
      expect(byId("cf-size").textContent).toBe(bbLabel(SIZE));
      expect(byId("tf-size").textContent).toBe(bbLabel(SIZE));
    });

    it.each(NAMES)("keeps a task's image %j: the image's alt and the name it shows on hover", (name) => {
      start(tasks(taskImage("ti", name)));
      expect(byId("ti-img").getAttribute("alt")).toBe(name);
      expect(byId("ti-name").textContent).toBe(name);
    });

    it.each(NAMES)("keeps the viewer's file %j: its name, the image's alt, the dialog's hint; translates its size and Close", (name) => {
      start(tasks(taskViewer("tv", name)));
      expect(byId("tv").getAttribute("aria-label")).toBe(name);
      expect(byId("tv-img").getAttribute("alt")).toBe(name);
      expect(byId("tv-name").textContent).toBe(name);
      expect(byId("tv-size").textContent).toBe(bbLabel(SIZE));
      expect(byId("tv-close").getAttribute("aria-label")).toBe(bbLabel("Close"));
    });

    it.each(NAMES)("keeps a staged upload's name %j, also a failed one's, and translates bb's words of the chip", (name) => {
      start(tasks(stagedUpload("up", name) + stagedUpload("failed", name, true)));
      expect(byId("up-name").textContent).toBe(name);
      expect(byId("failed-name").textContent).toBe(name);
      expect(byId("up-size").textContent).toBe(bbLabel(SIZE));
      expect(byId("failed").querySelector("button:not([aria-label^='Remove'])")!.textContent).toBe(bbLabel("Retry"));
    });

    it("keeps a name bb puts in a place later, and gives a translation of ours its English back when bb moves it there", async () => {
      start(tasks(commentImage("c", "first.png") + taskViewer("tv", "first.png")) + `<span id="loose">Settings</span>`);
      byId("c-caption").textContent = "Machine";
      byId("c-caption").setAttribute("title", "Machine");
      byId("c").setAttribute("title", "Machine");
      byId("c-img").setAttribute("alt", "Machine");
      byId("tv").setAttribute("aria-label", "Settings");
      await settle();
      expect(byId("c-caption").textContent).toBe("Machine");
      expect(byId("c-caption").getAttribute("title")).toBe("Machine");
      expect(byId("c").getAttribute("title")).toBe("Machine");
      expect(byId("c-img").getAttribute("alt")).toBe("Machine");
      expect(byId("tv").getAttribute("aria-label")).toBe("Settings");
      // bb moves a label of ours into the viewer's name.
      expect(byId("loose").textContent).toBe(bbLabel("Settings"));
      byId("tv-name").replaceChildren(byId("loose").firstChild!);
      await settle();
      expect(byId("tv-name").textContent).toBe("Settings");
    });

    it("translates the same words outside the Tasks app, and an image's hint of another dialog in it", () => {
      start(
        commentImage("out", "Settings") +
          tasks(`<div role="dialog" id="other" aria-label="Settings"><h2>Settings</h2></div>`) +
          `<div role="dialog" id="out-viewer" aria-label="Settings" class="fixed inset-0"><img id="out-img" src="x" alt="Settings"></div>`,
      );
      expect(byId("out-caption").textContent).toBe(bbLabel("Settings"));
      expect(byId("out").getAttribute("title")).toBe(bbLabel("Settings"));
      expect(byId("out-img").getAttribute("alt")).toBe(bbLabel("Settings"));
      expect(byId("other").getAttribute("aria-label")).toBe(bbLabel("Settings"));
      expect(byId("out-viewer").getAttribute("aria-label")).toBe(bbLabel("Settings"));
    });
  });

  it.each([true, false])("keeps a message's attachments outside its column, the size after the name too (%s)", (sized) => {
    start(messageAttachments("Settings", sized));
    expect(byId("m-image").getAttribute("aria-label")).toBe("Settings");
    expect(byId("m-image-img").getAttribute("alt")).toBe("Settings");
    for (const index of [0, 1, 2]) expect(byId(`m-file-${index}`).textContent).toBe(sized ? `Settings · ${SIZE}` : "Settings");
  });

  describe("the media viewer", () => {
    it.each(NAMES)("keeps an attachment's name %j and translates the viewer's title, an image's and a video's", (name) => {
      for (const video of [false, true]) {
        start(mediaViewer("Attached media preview", name, video));
        expect(byId("v-media").getAttribute(video ? "aria-label" : "alt")).toBe(name);
        expect(byId("v-title").textContent).toBe(bbLabel("Attached media preview"));
        expect(byId("v-close").getAttribute("aria-label")).toBe(bbLabel(video ? "Close video preview" : "Close image preview"));
      }
    });

    it("translates the viewers' own words, and keeps a name that reads like bb's fallback where bb never shows it", () => {
      // The viewer opens on an item: an attachment's name, the timeline image's alt.
      start(mediaViewer("Attached media preview", "Attached image"));
      expect(byId("v-title").textContent).toBe(bbLabel("Attached media preview"));
      expect(byId("v-media").getAttribute("alt")).toBe("Attached image");
      start(mediaViewer("Timeline image preview", "Image"));
      expect(byId("v-title").textContent).toBe(bbLabel("Timeline image preview"));
      expect(byId("v-media").getAttribute("alt")).toBe("Image");
      start(mediaViewer("Expanded image preview", "Expanded image"));
      expect(byId("v-title").textContent).toBe(bbLabel("Expanded image preview"));
      expect(byId("v-media").getAttribute("alt")).toBe(bbLabel("Expanded image"));
      // A file preview's image tab while it loads: bb's status in place of the image.
      document.body.innerHTML = "";
      start(
        `<div role="dialog" aria-modal="true" aria-labelledby="v-title" tabindex="-1" class="fixed inset-0 z-50 flex h-dvh w-full cursor-zoom-out items-center justify-center overflow-hidden bg-black/70 p-4 outline-none">` +
          `<h2 id="v-title" class="sr-only">Image preview</h2>` +
          `<div role="status" id="v-loading" aria-label="Loading image" class="flex size-32 flex-col items-center justify-center gap-2 rounded-xl bg-black/35 text-sm text-white/60"><svg></svg><span id="v-loading-text">Loading image…</span></div>` +
          `<button type="button" class="absolute size-11 rounded-full" aria-label="Close image preview"><svg></svg></button></div>`,
      );
      expect(byId("v-title").textContent).toBe(bbLabel("Image preview"));
      expect(byId("v-loading").getAttribute("aria-label")).toBe(bbLabel("Loading image"));
      expect(byId("v-loading-text").textContent).toBe(bbLabel("Loading image…"));
      // A file named so: its path, the title and the image's.
      start(mediaViewer("Image preview", "Image preview"));
      expect(byId("v-title").textContent).toBe("Image preview");
      expect(byId("v-media").getAttribute("alt")).toBe("Image preview");
    });

    it("keeps a video's name, also one that reads like the viewer's title, and translates the title", () => {
      start(mediaViewer("Attached media preview", "Attached media preview", true));
      expect(byId("v-title").textContent).toBe(bbLabel("Attached media preview"));
      expect(byId("v-media").getAttribute("aria-label")).toBe("Attached media preview");
    });

    it("keeps an image's alt in the timeline's Markdown as the agent wrote it", () => {
      start(mediaViewer("Timeline image preview", "Settings"));
      expect(byId("v-media").getAttribute("alt")).toBe("Settings");
    });

    it("reads a viewer's own name for a medium without one under that viewer's title only", () => {
      // An attachment named "Image", an agent's image whose alt reads bb's "Attached image".
      start(mediaViewer("Attached media preview", "Image"));
      expect(byId("v-media").getAttribute("alt")).toBe("Image");
      start(mediaViewer("Timeline image preview", "Attached image"));
      expect(byId("v-media").getAttribute("alt")).toBe("Attached image");
      start(mediaViewer("Attached media preview", "Expanded image", true));
      expect(byId("v-media").getAttribute("aria-label")).toBe("Expanded image");
      // A file preview of a file at the root named "Image": its path, the title and the image's.
      start(mediaViewer("Image", "Image"));
      expect(byId("v-title").textContent).toBe("Image");
      expect(byId("v-media").getAttribute("alt")).toBe("Image");
      start(mediaViewer("Attached image", "Attached image"));
      expect(byId("v-title").textContent).toBe("Attached image");
      expect(byId("v-media").getAttribute("alt")).toBe("Attached image");
    });

    it.each(["Settings", "docs/Settings.png"])("keeps a file preview's path %j, its title and its image's", (path) => {
      start(mediaViewer(path, path));
      expect(byId("v-title").textContent).toBe(path);
      expect(byId("v-media").getAttribute("alt")).toBe(path);
    });

    it("keeps a diff's path in its image's alt and reads the title by bb's template around it", () => {
      start(mediaViewer("Settings image preview", "Settings"));
      expect(byId("v-media").getAttribute("alt")).toBe("Settings");
      expect(byId("v-title").textContent).toBe(bbLabel("Settings image preview"));
      start(mediaViewer("Settings image preview", "Settings (before)"));
      expect(byId("v-media").getAttribute("alt")).toBe("Settings (before)");
    });

    it("keeps a file preview's path that starts like a viewed image's name", () => {
      start(mediaViewer("Viewed image: album/photo.png", "Viewed image: album/photo.png"));
      expect(byId("v-title").textContent).toBe("Viewed image: album/photo.png");
      expect(byId("v-media").getAttribute("alt")).toBe("Viewed image: album/photo.png");
    });

    it("reads a viewed image's name by bb's template, its title and its image's alike", () => {
      start(mediaViewer("Viewed image: Settings", "Viewed image: Settings"));
      const expected = bbLabel("Viewed image: Settings");
      expect(byId("v-title").textContent).toBe(expected);
      expect(byId("v-media").getAttribute("alt")).toBe(expected);
      if (expected !== "Viewed image: Settings") expect(expected).toContain("Settings");
    });

    it("follows bb's next item in the viewer: a name kept, bb's own name translated", async () => {
      start(mediaViewer("Attached media preview", "first.png"));
      byId("v-media").setAttribute("alt", "Machine");
      await settle();
      expect(byId("v-media").getAttribute("alt")).toBe("Machine");
      byId("v-title").textContent = "Expanded image preview";
      byId("v-media").setAttribute("alt", "Expanded image");
      await settle();
      expect(byId("v-media").getAttribute("alt")).toBe(bbLabel("Expanded image"));
    });
  });

  it.each(["Settings", "Project: video.mp4"])("keeps a file preview's video named by its path %j", (path) => {
    start(`<div class="pt-4"><video id="p-video" src="/api/file" title="${escape(path)}" class="block max-h-[34rem] w-full bg-black" controls="" preload="metadata"></video></div>`);
    expect(byId("p-video").getAttribute("title")).toBe(path);
  });

  it.each(["Settings", "Machine"])("keeps a file preview's image named by its path %j, and reads its hint by bb's template", (path) => {
    start(filePreviewImage(path));
    expect(byId("p-img").getAttribute("alt")).toBe(path);
    const hint = translateValue(dictionary, `Open ${path} in full screen preview`, templates);
    expect(byId("p-open").getAttribute("aria-label")).toBe(hint ?? `Open ${path} in full screen preview`);
    if (hint !== null) expect(hint).toContain(path);
  });

  it("collects none of the names as missing", () => {
    const instance = start(
      tasks(commentImage("c", "Release notes") + commentFile("cf", "Meeting minutes") + taskViewer("tv", "Draft plan")) +
        mediaViewer("Attached media preview", "Quarterly report") +
        messageAttachments("Budget sheet", false),
      { collectMissing: true },
    );
    const missing = instance.missingStrings().map(({ text }) => text);
    for (const name of ["Release notes", "Meeting minutes", "Draft plan", "Quarterly report", "Budget sheet"]) expect(missing).not.toContain(name);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(tasks(taskViewer("tv", "Settings")) + mediaViewer("Attached media preview", "Attached image"));
    translator!.stop();
    translator = null;
    expect(byId("tv-close").getAttribute("aria-label")).toBe("Close");
    expect(byId("tv-size").textContent).toBe(SIZE);
    expect(byId("v-title").textContent).toBe("Attached media preview");
    expect(byId("v-media").getAttribute("alt")).toBe("Attached image");
  });
});

it("finds the places of these names in bb's selector of names", () => {
  for (const selector of [ATTACHMENT_NAME_SELECTOR, TASK_ATTACHMENT_NAME_SELECTOR, MEDIA_VIEWER_SELECTOR, FILE_NAME_SELECTOR]) {
    expect(USER_CONTENT_SELECTOR.includes(selector)).toBe(true);
  }
});
