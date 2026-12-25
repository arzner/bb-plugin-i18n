/**
 * #391: the dictionaries hold no description of a third-party plugin
 * (README "Third-party plugin names", `thirdPartyDescriptions` of
 * plugin-names.ts). Such a description is its author's text, fetched from
 * the marketplace at run time, and an entry for it goes stale with the
 * plugin's next release; bb shows it as written, in every language. The
 * descriptions below were in ru, de and zh-CN (some also in the six later
 * languages), as written in bb-community's catalog when they were added;
 * none may come back, in any language, in any file of `dict/<lang>/`. The
 * live check guards the catalog of the day (a dictionary entry for a
 * third-party description it shows is a problem, docs/RELEASE.md).
 *
 * Two kinds of entries stay: one whose English is also one of bb's own
 * strings (a third-party plugin may copy the description of the bb plugin
 * it extends), and this plugin's own description, which it keeps
 * translated on purpose.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { DICTIONARIES } from "./dictionaries/index.js";
import { REGISTRY } from "./engine.js";
import { normalizeKey } from "./translate.js";

const root = join(import.meta.dirname, "..");

/** The third-party descriptions #391 removed, by the plugin's id in bb-community. */
const REMOVED: Readonly<Record<string, string>> = {
  monokai: "A dark Monokai-family palette for bb: one meaning per hue, a single text ladder, and a matching terminal.",
  advisor: "A persistent second-model reviewer for bb coding threads.",
  chime: "Calm, configurable sounds for AI turns and attention events.",
  fonts: "Choose local fonts and tune typography independently of your BB theme.",
  headroom: "Context budget monitoring — token headroom for BB agent threads.",
  dispatch: "Expand a one-liner and route it to the right project as a new thread.",
  perspectives: "Independent expert help and phase-bounded perspective synthesis for bb agents.",
  "context-meter":
    "Keeps threads in the smart zone, by tracking context against a limit you set rather than the provider's full window.",
  lanes: "Model lane headroom: Claude, Codex, OpenCode Go, and OpenRouter in one place.",
  "security-guidance": "Pattern-matched security warnings for code the agent writes.",
  ntfy: "Push to your phone via ntfy.sh when a thread needs your attention.",
  "agent-proxy":
    "Run CLIProxyAPI as a persistent macOS or Linux service with OAuth accounts, providers, usage, and agent wiring.",
  "disk-usage": "See what's taking up disk space on the bb server host, with drill-down by directory.",
  "progressive-skill": "Smart skill index compaction — usage-ranked, budget-capped skill lists.",
  attention: "Top threads needing you on the homepage: errors, pending input, unread finished turns.",
  handoff:
    "Move a session between agents and machines, in both directions — hand off a bb thread to another provider (and optionally another enrolled machine, carrying uncommitted work), or adopt an outside Claude Code / Codex / Gemini CLI / OpenCode session, local or remote, as a bb thread.",
  ayu: "The three ayu themes — Light, Dark, Mirage — with a palette explorer panel and a `bb ayu` colour lookup.",
  "usage-tracker": "Compact Codex and Claude usage limits in the sidebar footer.",
  "worktree-setup": "Per-repo provisioning scripts, logs, and git-hook wiring for fresh bb worktrees.",
};

/** A third-party copy of bb's GitHub plugin's description (bb-community's github-aa): bb's own words. */
const BB_WORDS = "Browse GitHub issues and pull requests in BB, then send them to agents.";

const bbStrings = new Set(
  readFileSync(join(root, "dict", "source", "bb-app.jsonl"), "utf8")
    .split("\n")
    .filter((line) => line.length > 0)
    .map((line) => normalizeKey((JSON.parse(line) as { en: string }).en)),
);

/** Every English text of `dict/<lang>/`: its batches, core.json and the files of places. */
function englishOf(lang: string): Map<string, string> {
  const texts = new Map<string, string>();
  const dir = join(root, "dict", lang);
  const files = [
    ...readdirSync(join(dir, "src")).map((file) => join("src", file)),
    ...readdirSync(dir).filter((file) => file.endsWith(".json")),
  ];
  for (const file of files) {
    const walk = (value: unknown): void => {
      if (typeof value === "string") texts.set(normalizeKey(value), file);
      else if (Array.isArray(value)) value.forEach(walk);
      else if (value !== null && typeof value === "object") {
        for (const [key, inner] of Object.entries(value)) if (key === "en" || typeof inner !== "string") walk(inner);
      }
    };
    walk(JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return texts;
}

describe("third-party plugins' descriptions in the dictionaries (#391)", () => {
  it.each(REGISTRY)("none of those #391 removed is in any file of dict/%s/", (lang) => {
    const texts = englishOf(lang);
    const strays = Object.entries(REMOVED)
      .filter(([, description]) => texts.has(normalizeKey(description)))
      .map(([id, description]) => `${id} (${texts.get(normalizeKey(description))}): ${description}`);
    expect(strays).toEqual([]);
  });

  it.each(REGISTRY)("none is a key of the %s dictionary", (lang) => {
    const keys = new Set(Object.keys(DICTIONARIES[lang]));
    expect(Object.values(REMOVED).filter((description) => keys.has(description))).toEqual([]);
  });

  it("removed none of bb's own strings", () => {
    expect(Object.values(REMOVED).filter((description) => bbStrings.has(description))).toEqual([]);
  });

  it.each(REGISTRY)("keeps in %s the copy of bb's own words and this plugin's own description", (lang) => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { bb: { description: string } };
    expect(bbStrings.has(BB_WORDS)).toBe(true);
    expect(DICTIONARIES[lang][BB_WORDS]).toBeTruthy();
    expect(DICTIONARIES[lang][normalizeKey(pkg.bb.description)]).toBeTruthy();
  });
});
