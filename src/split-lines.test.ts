// @vitest-environment jsdom
/**
 * No line of bb's reads half translated (#474): every line bb splits into
 * pieces (dict/source/bb-lines.jsonl, read from bb's bundles by `npm run
 * strings`, tools/split-lines.mjs) that holds a piece left English on
 * purpose, a fragment of dict/exclude.json or a piece with an empty exact
 * value that only a context entry translates, is rendered with the real
 * Translator in every language. It fails where another piece of the line
 * is translated while such a piece stays English: «Продолжить использовать
 * 1.2.0 and check again …». A new bb release that brings such a line fails
 * here once its snapshot is taken (docs/RELEASE.md).
 *
 * The markup is bb's line as the bundle spells it: its texts as text nodes
 * of their own, a value as the text "2", an inline element as that
 * element, a component with an address as a link. It is close to bb's,
 * not bb's: a value bb formats (a time, a size, a channel's name) is no
 * "2" there, and the extractor does not know which branches of bb's
 * conditions go together. Those lines are in `READ_ELSEWHERE` with the
 * reason and, where it is a row of ours, the test that reads it on bb's
 * markup.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import EXCLUDED from "../dict/exclude.json";
import type { DictionaryLocale } from "./dictionaries/index.js";
import {
  approvalLabelsFor,
  contextFor,
  dictionaryFor,
  githubListTimeFor,
  nameHintsFor,
  patternsFor,
  REGISTRY,
  rowsFor,
  titlesFor,
  usagePanelFor,
} from "./engine.js";
import { normalizeKey, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

type Child = string | { value: true } | { tag: string; href?: true; children: Child[] };
interface Line {
  children: Child[];
  where: string[];
}

const LINES: readonly Line[] = readFileSync(join(process.cwd(), "dict", "source", "bb-lines.jsonl"), "utf8")
  .split("\n")
  .filter((line) => line.trim() !== "")
  .map((line) => JSON.parse(line) as Line);

const EXCLUDED_KEYS = new Set(EXCLUDED.map(({ en }) => normalizeKey(en)));

/** What a value reads in the markup: a count, which a row's fixed slot and its `{n}` both take. */
const VALUE_TEXT = "2";

/**
 * Lines that the markup of this test does not render as bb does, by their
 * pieces as the failure lists them, with the reason. `locales`: only there.
 */
const READ_ELSEWHERE: readonly { where: string; pieces: string; locales?: readonly DictionaryLocale[]; why: string }[] = [
  ...["Its", "Their"].flatMap((lead) => [
    {
      where: "ThreadDeleteDialog",
      pieces: `"${lead}" + " " + " " + "will be deleted too." + " " + "This action cannot be undone."`,
      why: "the count is \"3 child threads\" in its span, which the row's `{n} child threads` reads (rows-dom.test.ts)",
    },
    {
      where: "ThreadArchiveDialog",
      pieces: `"This will stop current work. " + "${lead}" + " " + " " + "will be archived too. Archived threads stay available and can be unarchived."`,
      why: "the count is \"3 child threads\" in its span, which the row's `{n} child threads` reads (rows-dom.test.ts)",
    },
  ]),
  {
    where: "SidebarUpdatesBadge",
    pieces: '"bb update" + "from "',
    why: "bb writes \"from <version>\" only with the new version's \"bb <version>\", never beside \"bb update\"",
  },
  {
    where: "ToolsView",
    pieces: '"Opens these files in a plugin-provided viewer:" + "and files named"',
    why: "bb writes \"and files named\" only after the extensions (\"named\" without them), which the row reads (split-line-rows.test.ts)",
  },
  {
    where: "plugin:account-pool/app",
    pieces: '"used " + "refreshing usage…"',
    why: "the time is one of the Account Pooler's \"just now\", \"<n> min ago\", \"<n>h ago\", \"<n>d ago\", which its rows read (pooler-row-badges.test.ts)",
  },
  {
    where: "plugin:push-notifications/app",
    pieces: '"Enable " + " notifications above to receive updates."',
    why: "the channel is bb's \"web\" or \"desktop\", which the rows read (split-line-rows.test.ts)",
  },
  {
    where: "thread-detail",
    pieces: '" " + "/ " + " tokens" + "% left"',
    locales: ["es", "pt-BR"],
    why: "the row's \"tokens\" is the English word, as the glossary has it (\"800 tokens\")",
  },
  // The first run's sign-in hint (OnboardingFirstRun `bn`): bb writes "in "
  // before its own "your browser" only, and "on " before the host only.
  ...[
    '"Enter this code " + "in " + "."',
    '"Sign in " + "in " + "."',
    '"Sign in " + "in " + ", then paste the code it shows you."',
    '"Enter this code " + "on " + "your browser" + "."',
    '"Sign in " + "on " + "your browser" + "."',
    '"Sign in " + "on " + "your browser" + ", then paste the code it shows you."',
  ].map((pieces) => ({
    where: "OnboardingFirstRun",
    pieces,
    why: "bb writes \"in \" before its own \"your browser\" only and \"on \" before the sign-in page's host only (split-line-rows.test.ts)",
  })),
];

/**
 * The keys of every language's context entries. A name stays English with
 * an empty exact value too ("Codex"); an empty piece that some language
 * translates beside its line is one left English on purpose.
 */
const CONTEXTUAL = new Set(
  REGISTRY.flatMap((locale) =>
    (JSON.parse(readFileSync(join(process.cwd(), "dict", locale, "context.json"), "utf8")) as { en: string }[]).map(({ en }) =>
      normalizeKey(en),
    ),
  ),
);

/** The keys a language leaves English on purpose for context entries: an empty exact value in its sources. */
function contextualEmptyKeys(locale: DictionaryLocale): Set<string> {
  const dir = join(process.cwd(), "dict", locale);
  const files = [
    ...readdirSync(join(dir, "src"))
      .filter((file) => file.endsWith(".json"))
      .map((file) => join(dir, "src", file)),
    join(dir, "core.json"),
  ];
  const keys = new Set<string>();
  for (const file of files) {
    for (const entry of JSON.parse(readFileSync(file, "utf8")) as Record<string, string>[]) {
      const key = normalizeKey(entry.en!);
      if (entry[locale] === "" && CONTEXTUAL.has(key)) keys.add(key);
    }
  }
  return keys;
}

function piecesOf(children: readonly Child[], into: string[] = []): string[] {
  for (const child of children) {
    if (typeof child === "string") into.push(child);
    else if ("children" in child) piecesOf(child.children, into);
  }
  return into;
}

function render(children: readonly Child[], parent: Node, texts: Text[]): void {
  for (const child of children) {
    if (typeof child === "string") {
      const node = document.createTextNode(child);
      parent.appendChild(node);
      texts.push(node);
    } else if ("value" in child) {
      parent.appendChild(document.createTextNode(VALUE_TEXT));
    } else {
      const element = document.createElement(child.href ? "a" : child.tag === "*" ? "span" : child.tag);
      if (child.href) element.setAttribute("href", "https://example.com/");
      parent.appendChild(element);
      render(child.children, element, texts);
    }
  }
}

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

it("reads bb's split lines from the snapshot", () => {
  expect(LINES.length).toBeGreaterThan(1000);
  expect(LINES).toContainEqual({
    children: ["Keep using ", { value: true }, " and check again when a compatible plugin version is available."],
    where: ["ToolsView"],
  });
});

describe.each(REGISTRY)("bb's split lines in %s (#474)", (locale) => {
  it("read none half translated", () => {
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    const empty = contextualEmptyKeys(locale);
    const english = (piece: string) => {
      const key = normalizeKey(piece);
      return (
        /\p{L}/u.test(piece) &&
        (EXCLUDED_KEYS.has(key) || empty.has(key)) &&
        (translateValue(dictionary, piece, templates) ?? null) === null
      );
    };
    const known = new Set(
      READ_ELSEWHERE.filter((entry) => entry.locales === undefined || entry.locales.includes(locale)).map(
        (entry) => `${entry.where}: ${entry.pieces}`,
      ),
    );
    const rendered: { line: Line; texts: Text[]; before: string[] }[] = [];
    for (const line of LINES) {
      if (!piecesOf(line.children).some(english)) continue;
      // Each line in a paragraph of its own, two elements deep: a row
      // looks for its pieces up to two elements above them.
      const section = document.createElement("section");
      const div = section.appendChild(document.createElement("div"));
      const p = div.appendChild(document.createElement("p"));
      const texts: Text[] = [];
      render(line.children, p, texts);
      document.body.appendChild(section);
      rendered.push({ line, texts, before: texts.map((text) => text.data) });
    }
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      nameHints: nameHintsFor(locale),
      usagePanel: usagePanelFor(locale),
      githubListTime: githubListTimeFor(locale),
      context: contextFor(locale),
      titles: titlesFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    const half: string[] = [];
    const seen = new Set<string>();
    for (const { line, texts, before } of rendered) {
      const translated = texts.some((text, index) => text.data !== before[index]);
      const stayed = texts.some((text, index) => text.data === before[index] && english(before[index]!));
      if (!translated || !stayed) continue;
      const pieces = before.map((piece) => JSON.stringify(piece)).join(" + ");
      for (const where of line.where) {
        const key = `${where}: ${pieces}`;
        seen.add(key);
        if (!known.has(key)) half.push(`${key}  →  ${texts.map((text) => JSON.stringify(text.data)).join(" + ")}`);
      }
    }
    expect(half).toEqual([]);
    // An exception that no longer happens goes.
    expect([...known].filter((key) => !seen.has(key))).toEqual([]);
  });
});
