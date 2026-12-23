// @vitest-environment jsdom
/**
 * The timeline's leads bb 0.52.0 builds from a template or writes as a word
 * of its own (#201), and the threads' titles in its rows (#202), in every
 * language of the registry, in bb 0.52.0's markup (thread-detail `bL`).
 *
 * - A permission's scope ("Permission granted for this session:"), a file
 *   change that failed or was interrupted ("Failed to edit", "Interrupted
 *   while editing"), bb's "file changes" and "web search", a file change
 *   waiting for approval ("Waiting for approval to edit <path>") and the
 *   verbs of a parent change ("assigned to", "released from", "transferred
 *   to") are translated; the agent's piece after a lead stays as written,
 *   and so does a file the agent changed (the piece bb marks with the
 *   timeline's accent), also one named like bb's "file changes".
 * - Russian and German read the lead "Read" as a file the agent has read
 *   (a context entry, `timelineRow: "lead"`); a "Read" anywhere else keeps
 *   the language's general entry.
 * - A thread's title in a row (a link to the thread) stays as written, also
 *   where it reads like a label, and so does the row's hint, which holds it.
 * - A parent change that names no parent ("<thread> assigned to parent",
 *   bb's own word in the parent's place, no link) reads as one sentence
 *   in every language (#213), the thread's link kept.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/** The classes of a piece (`gL`): emphasized (`cL("default")`) or not (`uL`). */
const PLAIN = "shrink-0 whitespace-pre text-muted-foreground";
const EMPHASIZED = "min-w-0 truncate whitespace-pre font-medium text-foreground opacity-70";
/** A file the agent changed (`Gf`: emphasized, `accent: "file"`, `lL("file", true)`). */
const FILE = "min-w-0 truncate whitespace-pre font-medium text-timeline-accent";

/** A piece of a row: bb's or the agent's text, or a thread's title that links to the thread. */
type Piece = string | { readonly thread: string; readonly id?: string; readonly href?: string };

/**
 * A row of the timeline (`bL` in a row with its id): the title span, its
 * `title` the row's text, a span per piece with a space between them. A
 * thread's piece is a link (`gL` with `linkHref`) around bb's title
 * component (`hL`, a `span.truncate`), without `.bb-thread-title`.
 */
function timelineRow(id: string, pieces: readonly Piece[], em?: number, file?: number) {
  const text = (piece: Piece) => (typeof piece === "string" ? piece : piece.thread);
  return (
    `<div data-timeline-row-id="${id}"><div class="flex min-w-0 items-center gap-2">` +
    `<span class="min-w-0 max-w-full text-sm leading-5 inline-flex items-baseline gap-1 overflow-hidden whitespace-nowrap" title="${escape(pieces.map(text).join(" "))}">` +
    pieces
      .map((piece, index) => {
        const space = index > 0 ? " " : "";
        if (typeof piece === "string") {
          const style = index === file ? FILE : index === em ? EMPHASIZED : PLAIN;
          return space + `<span id="${id}-${index}" class="${style}">${escape(piece)}</span>`;
        }
        const href = piece.href ?? `/projects/proj_demo/threads/${piece.id ?? `thr_${id}${index}`}`;
        return (
          space +
          `<a id="${id}-${index}" href="${href}" class="${EMPHASIZED} cursor-pointer text-left underline underline-offset-2">` +
          `<span id="${id}-${index}-title" class="truncate whitespace-pre">${escape(piece.thread)}</span></a>`
        );
      })
      .join("") +
    `</span></div></div>`
  );
}

const titleOf = (id: string) => byId(`${id}-0`).parentElement!.getAttribute("title");
/** The row as it shows its pieces, bb's spaces between them as the row leaves them: what its `title` says (#451). */
const shownOf = (id: string) => byId(`${id}-0`).parentElement!.textContent!.replace(/\s+/g, " ").trim();

/**
 * The header of an automation's run (`qL`): bb's "Automation" links to the
 * automation, in a span without a `title`, not in a row's title span.
 */
const automationHeader = (id: string) =>
  `<div data-timeline-row-id="${id}"><span class="text-xs text-muted-foreground">` +
  `<a id="${id}-link" href="/projects/proj_demo/automations/aut_1">Automation</a></span></div>`;

// ---------------------------------------------------------------------------

/** The leads bb 0.52 builds from a template: absent from the snapshot (#198), in no dictionary before #201. */
const TEMPLATE_LEADS = [
  "Permission granted for this turn:",
  "Permission granted for this session:",
  "Failed to create",
  "Failed to delete",
  "Failed to rename",
  "Failed to edit",
  "Interrupted while creating",
  "Interrupted while deleting",
  "Interrupted while renaming",
  "Interrupted while editing",
];

/** A thread's title that reads like a label: a key in every language. */
const TITLES = ["Settings", "Changes", "Done"];

/** The verbs of a parent change (thread-detail `rf`). */
const VERBS = ["assigned to", "released from", "transferred to"] as const;

/**
 * bb's fallback "parent" after each verb (#213), as each language reads the
 * row: the verb's piece and the parent's piece. Its form follows the verb
 * (Russian «назначено родительскому треду», «освобождено от родительского
 * треда»), so the row is one entry per verb in `rows.json`.
 */
const PARENT_FALLBACK: Readonly<Record<string, Readonly<Record<(typeof VERBS)[number], readonly [string, string]>>>> = {
  ru: {
    "assigned to": ["назначено", "родительскому треду"],
    "released from": ["освобождено от", "родительского треда"],
    "transferred to": ["передано", "родительскому треду"],
  },
  de: {
    "assigned to": ["zugewiesen an", "den übergeordneten Thread"],
    "released from": ["freigegeben", "vom übergeordneten Thread"],
    "transferred to": ["übertragen an", "den übergeordneten Thread"],
  },
  "zh-CN": {
    "assigned to": ["已分配给父对话", ""],
    "released from": ["已脱离父对话", ""],
    "transferred to": ["已转移给父对话", ""],
  },
  ja: {
    "assigned to": ["を親スレッドに割り当て", ""],
    "released from": ["を親スレッドから解除", ""],
    "transferred to": ["を親スレッドに移動", ""],
  },
  uk: {
    "assigned to": ["призначено", "батьківському треду"],
    "released from": ["звільнено від", "батьківського треду"],
    "transferred to": ["передано", "батьківському треду"],
  },
  es: {
    "assigned to": ["asignado", "al hilo padre"],
    "released from": ["liberado", "del hilo padre"],
    "transferred to": ["transferido", "al hilo padre"],
  },
  "pt-BR": {
    "assigned to": ["atribuída", "à conversa mãe"],
    "released from": ["liberada", "da conversa mãe"],
    "transferred to": ["transferida para", "a conversa mãe"],
  },
  ko: {
    "assigned to": ["상위 스레드에", "할당됨"],
    "released from": ["상위 스레드에서", "해제됨"],
    "transferred to": ["상위 스레드로", "이동됨"],
  },
  "zh-TW": {
    "assigned to": ["已指派給父對話", ""],
    "released from": ["已脫離父對話", ""],
    "transferred to": ["已轉移給父對話", ""],
  },
};

/**
 * Languages whose row writes the whole phrase in the verb's piece and leaves
 * the parent's piece empty: bb's space between the two is emptied, and bb
 * spaces a timeline row's pieces with CSS (`inline-flex gap-1`), so a
 * phrase split over two pieces would show a gap in the middle.
 */
const GLUED = new Set(["zh-CN", "zh-TW", "ja"]);

it("has the parent's fallback for every language of the registry", () => {
  expect(Object.keys(PARENT_FALLBACK).sort()).toEqual([...REGISTRY].sort());
});

describe.each(REGISTRY)("the timeline's leads and threads in %s (#201, #202)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has the words the rows are tested with", () => {
    for (const key of [
      ...TEMPLATE_LEADS,
      "Permission granted for this turn",
      "Permission granted for this session",
      "Permission denied:",
      "Ran web search:",
      "file changes",
      "web search",
      "assigned to",
      "released from",
      "transferred to",
      "needs attention",
      "Automation",
      ...TITLES,
    ]) {
      expect(bbLabel(key), key).not.toBe(key);
    }
  });

  describe("leads bb builds from a template (#201)", () => {
    it("translates each lead and keeps the agent's piece after it", () => {
      start(TEMPLATE_LEADS.map((lead, index) => timelineRow(`r${index}`, [lead, "Settings"], 1)).join(""));
      TEMPLATE_LEADS.forEach((lead, index) => {
        expect(byId(`r${index}-0`).textContent, lead).toBe(bbLabel(lead));
        expect(byId(`r${index}-1`).textContent, lead).toBe("Settings");
      });
    });

    it("translates a permission's scope without a tool, which ends without a colon", () => {
      start(
        timelineRow("turn", ["Permission granted for this turn"]) +
          timelineRow("session", ["Permission granted for this session"]),
      );
      expect(byId("turn-0").textContent).toBe(bbLabel("Permission granted for this turn"));
      expect(byId("session-0").textContent).toBe(bbLabel("Permission granted for this session"));
    });

    it("translates bb's own words in the agent's place", () => {
      start(
        timelineRow("denied", ["Permission denied:", "file changes"], 1) +
          timelineRow("search", ["Ran web search:", "web search"], 1),
      );
      expect(byId("denied-0").textContent).toBe(bbLabel("Permission denied:"));
      expect(byId("denied-1").textContent).toBe(bbLabel("file changes"));
      expect(byId("search-0").textContent).toBe(bbLabel("Ran web search:"));
      expect(byId("search-1").textContent).toBe(bbLabel("web search"));
    });

    it("keeps a file the agent changed, also one named like bb's words, and reads the row's hint as the row shows it", () => {
      start(
        timelineRow("denied", ["Permission denied:", "file changes"], undefined, 1) +
          timelineRow("failed", ["Failed to edit", "web search"], undefined, 1) +
          timelineRow("waiting", ["Waiting for approval", "to edit", "file changes"], undefined, 2),
      );
      expect(byId("denied-0").textContent).toBe(bbLabel("Permission denied:"));
      expect(byId("denied-1").textContent).toBe("file changes");
      expect(titleOf("denied")).toBe(shownOf("denied"));
      expect(titleOf("denied")).toMatch(/file changes$/);
      expect(byId("failed-0").textContent).toBe(bbLabel("Failed to edit"));
      expect(byId("failed-1").textContent).toBe("web search");
      expect(titleOf("failed")).toBe(shownOf("failed"));
      expect(titleOf("failed")).toMatch(/web search$/);
      expect(byId("waiting-0").textContent).not.toBe("Waiting for approval");
      expect(byId("waiting-2").textContent).toBe("file changes");
      expect(titleOf("waiting")).toBe(shownOf("waiting"));
      expect(titleOf("waiting")).toContain("file changes");
    });

    it("translates a file change waiting for approval as the language's row, the path kept", () => {
      start(
        timelineRow("edit", ["Waiting for approval", "to edit", "Settings"], 2) +
          timelineRow("run", ["Waiting for approval", "to run", "npm test"], 2) +
          timelineRow("use", ["Waiting for approval", "to use", "Read"], 2),
      );
      for (const id of ["edit", "run", "use"]) {
        expect(byId(`${id}-0`).textContent, id).not.toBe("Waiting for approval");
        expect(byId(`${id}-1`).textContent, id).not.toMatch(/^to /);
      }
      expect(byId("edit-2").textContent).toBe("Settings");
      expect(byId("run-2").textContent).toBe("npm test");
      expect(byId("use-2").textContent).toBe("Read");
    });

    it("puts bb's English back when translation is turned off", () => {
      start(timelineRow("row", ["Failed to edit", "Settings"], 1) + timelineRow("verb", [{ thread: "Docs" }, "assigned to", { thread: "Done" }]));
      translator!.stop();
      translator = null;
      expect(byId("row-0").textContent).toBe("Failed to edit");
      expect(byId("row-1").textContent).toBe("Settings");
      expect(byId("verb-1").textContent).toBe("assigned to");
      expect(titleOf("verb")).toBe("Docs assigned to Done");
    });
  });

  describe("a thread's title in a row (#202)", () => {
    it.each(["assigned to", "released from", "transferred to"])("keeps both threads of \"<thread> %s <parent>\" and translates the verb", (verb) => {
      start(TITLES.map((title, index) => timelineRow(`p${index}`, [{ thread: title }, verb, { thread: TITLES[(index + 1) % TITLES.length]! }])).join(""));
      TITLES.forEach((title, index) => {
        expect(byId(`p${index}-0`).textContent, title).toBe(title);
        expect(byId(`p${index}-2`).textContent, title).toBe(TITLES[(index + 1) % TITLES.length]);
        expect(byId(`p${index}-1`).textContent, title).toBe(bbLabel(verb));
        expect(byId(`p${index}-0`).matches(USER_CONTENT_SELECTOR)).toBe(true);
        // The row's hint holds both titles: as the row shows them (#451).
        expect(titleOf(`p${index}`), title).toBe(shownOf(`p${index}`));
        expect(titleOf(`p${index}`), title).toBe(`${title} ${bbLabel(verb)} ${TITLES[(index + 1) % TITLES.length]}`);
      });
    });

    it("keeps a thread's title that leads a notice about it, and a link to a thread without a project", () => {
      start(
        timelineRow("notice", [{ thread: "Settings" }, "needs attention"]) +
          timelineRow("bare", [{ thread: "Done", href: "/threads/thr_bare" }, "needs attention"]),
      );
      expect(byId("notice-0").textContent).toBe("Settings");
      expect(byId("notice-1").textContent).toBe(bbLabel("needs attention"));
      expect(byId("bare-0").textContent).toBe("Done");
      expect(titleOf("notice")).toBe(`Settings ${bbLabel("needs attention")}`);
    });

    it("translates the same words outside a thread's link: bb's fallback, a link elsewhere, a row without a link", () => {
      start(
        timelineRow("fallback", [{ thread: "Docs" }, "assigned to", "Settings"]) +
          timelineRow("other", [{ thread: "Done", href: "https://example.com/settings" }, "assigned to"]) +
          timelineRow("plain", ["Settings"]) +
          automationHeader("auto") +
          `<p><a id="outside" href="/threads/thr_1">Settings</a></p>`,
      );
      expect(byId("fallback-0").textContent).toBe("Docs");
      expect(byId("fallback-2").textContent).toBe(bbLabel("Settings"));
      expect(byId("other-0").matches(USER_CONTENT_SELECTOR)).toBe(false);
      expect(byId("plain-0").textContent).toBe(bbLabel("Settings"));
      expect(byId("auto-link").textContent).toBe(bbLabel("Automation"));
      expect(byId("outside").textContent).toBe(bbLabel("Settings"));
    });

    it("gives a translation of ours its English back when bb moves it into a thread's link", async () => {
      start(timelineRow("row", [{ thread: "Atlas" }, "assigned to", { thread: "Docs" }]) + `<p><span id="loose">Settings</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Settings"));
      byId("row-0-title").replaceChildren(loose);
      await settle();
      expect(byId("row-0").textContent).toBe("Settings");
    });

    it("collects none of the titles as missing", () => {
      const instance = start(timelineRow("row", [{ thread: "Fix the login bug" }, "assigned to", { thread: "Release train" }]), {
        collectMissing: true,
      });
      const missing = instance.missingStrings().map(({ text }) => text);
      for (const title of ["Fix the login bug", "Release train", "Fix the login bug assigned to Release train"]) {
        expect(missing).not.toContain(title);
      }
    });
  });

  describe("bb's fallback \"parent\" in a parent change (#213)", () => {
    const fallback = PARENT_FALLBACK[locale]!;
    /** The row's title span as the language reads it: bb's spaces, the one after the verb emptied where the row glues. */
    const sentence = (title: string, verb: (typeof VERBS)[number]) =>
      `${title} ${fallback[verb][0]}${GLUED.has(locale) ? "" : " "}${fallback[verb][1]}`;

    it.each(VERBS)("reads \"<thread> %s parent\" as one sentence and keeps the thread", (verb) => {
      // A title in Japanese too: bb's space after the thread's link is its own.
      const titles = [...TITLES, "設計"];
      start(titles.map((title, index) => timelineRow(`f${index}`, [{ thread: title }, verb, "parent"])).join(""));
      titles.forEach((title, index) => {
        expect(byId(`f${index}-0`).textContent, title).toBe(title);
        expect(byId(`f${index}-1`).textContent, title).toBe(fallback[verb][0]);
        expect(byId(`f${index}-2`).textContent, title).toBe(fallback[verb][1]);
        expect(byId(`f${index}-0`).parentElement!.textContent, title).toBe(sentence(title, verb));
        // The row's hint holds the thread's title: as the row shows it (#451).
        expect(titleOf(`f${index}`), title).toBe(sentence(title, verb));
      });
    });

    it("keeps the thread's piece of the sentence where bb writes it without a link", () => {
      start(timelineRow("bare", ["Settings", "assigned to", "parent"]));
      expect(byId("bare-0").textContent).toBe("Settings");
      expect(byId("bare-1").textContent).toBe(fallback["assigned to"][0]);
      expect(byId("bare-2").textContent).toBe(fallback["assigned to"][1]);
    });

    it("leaves a parent thread titled \"parent\" to its link: the verb is translated alone", () => {
      start(timelineRow("p", [{ thread: "Docs" }, "assigned to", { thread: "parent" }]));
      expect(byId("p-1").textContent).toBe(bbLabel("assigned to"));
      expect(byId("p-2").textContent).toBe("parent");
    });

    it("reads the sentence when bb writes the fallback after the verb", async () => {
      start(timelineRow("late", [{ thread: "Docs" }, "released from"]));
      expect(byId("late-1").textContent).toBe(bbLabel("released from"));
      const row = byId("late-0").parentElement!;
      const parent = document.createElement("span");
      parent.id = "late-2";
      parent.textContent = "parent";
      row.append(" ", parent);
      await settle();
      expect(byId("late-1").textContent).toBe(fallback["released from"][0]);
      expect(byId("late-2").textContent).toBe(fallback["released from"][1]);
    });

    it("keeps a lone \"parent\" English: it has no entry of its own", () => {
      start(`<p><span id="loose">parent</span></p>` + timelineRow("plain", ["parent"]) + timelineRow("verb", [{ thread: "Docs" }, "parent"]));
      expect(byId("loose").textContent).toBe("parent");
      expect(byId("plain-0").textContent).toBe("parent");
      expect(byId("verb-1").textContent).toBe("parent");
    });

    it("puts bb's English back when translation is turned off", () => {
      start(VERBS.map((verb, index) => timelineRow(`off${index}`, [{ thread: "Docs" }, verb, "parent"])).join(""));
      translator!.stop();
      translator = null;
      VERBS.forEach((verb, index) => {
        expect(byId(`off${index}-0`).parentElement!.textContent, verb).toBe(`Docs ${verb} parent`);
      });
    });
  });
});

describe.each(["ru", "de"] as const)("the lead \"Read\" in %s (#201)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  const READ = { ru: "Прочитано", de: "Gelesen" }[locale];

  function start(markup: string) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  it("reads a file the agent has read in a row's lead, and bb's action elsewhere", () => {
    expect(bbLabel("Read")).not.toBe(READ);
    start(
      timelineRow("file", ["Read", "src/app.ts"], 1) +
        timelineRow("alone", ["Read"]) +
        timelineRow("tool", ["Ran tool", "Read"], 1) +
        `<button id="button" type="button">Read</button>` +
        `<div role="menu"><div role="menuitem" id="item">Read</div></div>`,
    );
    expect(byId("file-0").textContent).toBe(READ);
    expect(byId("file-1").textContent).toBe("src/app.ts");
    expect(byId("alone-0").textContent).toBe(READ);
    // The agent's tool named "Read" after bb's lead stays as written.
    expect(byId("tool-1").textContent).toBe("Read");
    expect(byId("button").textContent).toBe(bbLabel("Read"));
    expect(byId("item").textContent).toBe(bbLabel("Read"));
  });

  it("reads the word again where bb moves it, both ways", async () => {
    start(timelineRow("file", ["Read", "src/app.ts"], 1) + `<button id="button" type="button">Read</button>`);
    const lead = byId("file-0").firstChild as Text;
    const action = byId("button").firstChild as Text;
    expect(lead.data).toBe(READ);
    expect(action.data).toBe(bbLabel("Read"));
    byId("button").replaceChildren(lead);
    byId("file-0").replaceChildren(action);
    await settle();
    expect(byId("button").textContent).toBe(bbLabel("Read"));
    expect(byId("file-0").textContent).toBe(READ);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(timelineRow("file", ["Read", "src/app.ts"], 1));
    translator!.stop();
    translator = null;
    expect(byId("file-0").textContent).toBe("Read");
  });
});
