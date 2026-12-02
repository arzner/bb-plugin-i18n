import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { extract, looksLikePhrase, looksLikeText, tierOf } from "./extract-strings.mjs";

describe("looksLikeText", () => {
  it.each([
    "Settings",
    "New thread",
    "Couldn't load surrounding context.",
    "Search title, project, or message…",
    "and more",
    "Takes effect from the next message; existing rows keep their titles.",
  ])("keeps %j", (value) => {
    expect(looksLikeText(value)).toBe(true);
  });

  it.each([
    "text-xs text-subtle-foreground",
    "size-3 animate-spin",
    "react.memo_cache_sentinel",
    "queued-waiting",
    "onClick",
    "CarouselNext",
    "https://example.com/docs",
    "color-mix(in oklab, var(--primary) 12%, transparent)",
    "SELECT * FROM threads",
    "x => x + 1",
    "a;b",
    "MAX_ROWS",
    "pending",
    "## Highlights\n\n- One",
  ])("drops %j", (value) => {
    expect(looksLikeText(value)).toBe(false);
  });
});

describe("looksLikePhrase", () => {
  it("wants a capitalized phrase for bare literals", () => {
    expect(looksLikePhrase("Submit answer")).toBe(true);
    expect(looksLikePhrase("proxy auth")).toBe(false);
    expect(looksLikePhrase("QTS_DefineProp")).toBe(false);
    expect(looksLikePhrase("HIDE")).toBe(false);
  });
});

describe("tierOf", () => {
  it("ranks bb itself first and developer plugins last", () => {
    expect(tierOf({ where: ["SettingsView"] })).toBe(1);
    expect(tierOf({ where: ["plugin:git/app"] })).toBe(2);
    expect(tierOf({ where: ["marketplace"] })).toBe(2);
    expect(tierOf({ where: ["plugin:git/server"] })).toBe(3);
    expect(tierOf({ where: ["plugin:plugin-api-docs/app"] })).toBe(4);
    expect(tierOf({ where: ["plugin:plugin-api-docs/app", "index"] })).toBe(1);
  });
});

describe("extract", () => {
  let dir;

  function file(path, body) {
    const full = join(dir, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, typeof body === "string" ? body : JSON.stringify(body));
  }

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "extract-strings-"));
    file("package.json", { name: "bb-app", version: "9.9.9" });
    file(
      "app/dist/assets/SettingsView-CWkRwHtD.js",
      [
        "let $={jsx(){}};",
        "export const a=(0,$.jsx)(`p`,{className:`text-xs text-subtle-foreground`,children:`No apps are always allowed.`});",
        "export const b=(0,$.jsx)(`button`,{title:`Copy link`,children:[n,` files`]});",
        "export const c=busy?`Submit answer`:`Next`;",
        "export const d=mode===`Compact view`;",
        "export const e=`${count} files changed`;",
        "export const f={displayName:`CarouselNext`,label:`Usage limits`};",
      ].join("\n"),
    );
    file(
      "app/dist/assets/boot-vendor-Oh_yRdtO.js",
      "export const v={label:`Vendor label`};",
    );
    file(
      "app/dist/assets/flowDiagram-HODETNUW.js",
      "export const m={label:`Mermaid label`};",
    );
    file("server/dist/builtin-plugins/marketplace.json", {
      categories: [
        { id: "security", displayName: "Security", description: "Protect credentials." },
      ],
    });
    file("server/dist/builtin-plugins/git/package.json", {
      bb: { name: "Git", description: "Git status and diffs." },
    });
    file(
      "server/dist/builtin-plugins/git/dist/app.js",
      "export const g={children:`Merge base`};",
    );
    file(
      "server/dist/builtin-plugins/git/dist/server.js",
      "export const s={label:`Show Commit button`,detail:`Internal detail`};throw new Error(`Spawn failed badly`);",
    );
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("collects labels with their source and position", () => {
    const strings = extract(dir);
    const byText = new Map(strings.map((entry) => [entry.en, entry]));

    expect(byText.get("No apps are always allowed.")).toEqual({
      en: "No apps are always allowed.",
      where: ["SettingsView"],
      as: ["children"],
    });
    expect(byText.get("Copy link")?.as).toEqual(["title"]);
    expect(byText.get("files")?.as).toEqual(["children"]);
    expect(byText.has("Submit answer")).toBe(true);
    expect(byText.has("Next")).toBe(true);
    expect(byText.get("Usage limits")?.as).toEqual(["label"]);
    expect(byText.get("Merge base")?.where).toEqual(["plugin:git/app"]);
    expect(byText.get("Show Commit button")?.where).toEqual(["plugin:git/server"]);
    expect(byText.get("Git status and diffs.")?.as).toEqual(["manifest.description"]);
    expect(byText.get("Protect credentials.")?.where).toEqual(["marketplace"]);
  });

  it("skips class names, comparisons, templates, vendors and backend noise", () => {
    const texts = new Set(extract(dir).map((entry) => entry.en));
    for (const absent of [
      "text-xs text-subtle-foreground",
      "Compact view",
      "files changed",
      "CarouselNext",
      "Vendor label",
      "Mermaid label",
      "Internal detail",
      "Spawn failed badly",
    ]) {
      expect(texts.has(absent), absent).toBe(false);
    }
  });

  it("returns a sorted, stable list", () => {
    const texts = extract(dir).map((entry) => entry.en);
    expect(texts).toEqual([...texts].sort());
  });
});
