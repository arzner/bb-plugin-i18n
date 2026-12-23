import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CONTEXT, DICTIONARIES, PATTERNS, type DictionaryLocale } from "./dictionaries/index.js";
import { SOURCES } from "./dictionaries/sources.js";
import { dictionaryFor, patternsFor, pluginEntries, REGISTRY, nameHintsFor, usagePanelFor } from "./engine.js";
import { explain, formatExplanation, shippedFile } from "./explain.js";
import { SECTION_TITLE, sectionTitle } from "./messages.js";
import { readingsIn } from "./name-hints.js";
import { normalizeKey, resolveValue, translateValue } from "./translate.js";

const MISS = "Qzxv nothing like a label";

/** Entries of `dict/<lang>/core.json` that ship as they are written. */
function coreEntries(locale: DictionaryLocale): [string, string][] {
  const path = new URL(`../dict/${locale}/core.json`, import.meta.url);
  const entries = JSON.parse(readFileSync(path, "utf8")) as Record<string, string>[];
  return entries
    .map((entry): [string, string] => [normalizeKey(entry.en ?? ""), (entry[locale] ?? "").trim()])
    .filter(([en, text]) => text.length > 0 && text !== en && DICTIONARIES[locale][en] === text);
}

/** A shipped key from a batch in `dict/<lang>/src/`. */
function srcKey(locale: DictionaryLocale): string {
  const key = Object.keys(DICTIONARIES[locale]).find(
    (candidate) =>
      shippedFile(locale, candidate)?.startsWith("src/") === true &&
      /^[A-Z][A-Za-z ]+$/.test(candidate) &&
      !(candidate in pluginEntries(locale)),
  );
  if (key === undefined) throw new Error(`${locale}: no plain key from src/`);
  return key;
}

/** An English text one of the language's templates matches, and that template. */
function templateCase(locale: DictionaryLocale): { text: string; template: string } {
  for (const { en } of PATTERNS[locale]) {
    const text = en
      .split("|")[0]!
      .replace(/\{n\d*\}/g, "3")
      .replace(/\{name\d*\}/g, "studio");
    if (patternsFor(locale).match(text)?.template === en) return { text, template: en };
  }
  throw new Error(`${locale}: no template matches its own English`);
}

describe("the language registry", () => {
  it("is every dictionary, and sources.ts covers each of them", () => {
    expect(REGISTRY).toEqual(Object.keys(DICTIONARIES).sort());
    for (const locale of REGISTRY) {
      expect(SOURCES[locale].index).toHaveLength(Object.keys(DICTIONARIES[locale]).length);
    }
  });
});

describe.each(REGISTRY)("bb i18n translate in %s", (locale) => {
  it("names the batch file of a src key", () => {
    const key = srcKey(locale);
    const result = explain(locale, key);
    expect(result).toMatchObject({
      locale,
      text: key,
      translation: DICTIONARIES[locale][key],
      source: "src",
      key,
      keptEnglish: false,
    });
    expect(result.file).toMatch(new RegExp(`^dict/${locale}/src/.+\\.json$`));
  });

  // One case per core entry: a case stays small under host load, and a failure
  // names the entry (#301). A new language may start with an empty core.json:
  // then there is nothing to check. The plugin's own strings come from its
  // message catalog and win.
  // A plain `it` per entry: `it.each` would read `%` and `$5` in a key as its own placeholders.
  for (const [en, text] of coreEntries(locale).filter(([key]) => !(key in pluginEntries(locale)))) {
    it(`names core.json for the core entry ${JSON.stringify(en)}`, () => {
      expect(explain(locale, en)).toMatchObject({
        translation: text,
        source: "core",
        key: en,
        file: `dict/${locale}/core.json`,
      });
    });
  }

  it("matches a key without the trailing mark, as the translator does", () => {
    const key = srcKey(locale);
    const result = explain(locale, ` ${key}: `);
    expect(result).toMatchObject({ source: "src", key });
    expect(result.translation).toBe(translateValue(DICTIONARIES[locale], ` ${key}: `));
  });

  it("names the template that matched", () => {
    const { text, template } = templateCase(locale);
    expect(explain(locale, text)).toMatchObject({
      source: "template",
      template,
      file: `dict/${locale}/patterns.json`,
      translation: patternsFor(locale).translate(text),
      keptEnglish: false,
    });
  });

  it("shows a user dictionary entry over the shipped one", () => {
    const key = srcKey(locale);
    expect(explain(locale, key, { [key]: "Mine" })).toEqual({
      locale,
      text: key,
      translation: "Mine",
      source: "user",
      key,
      keptEnglish: false,
    });
  });

  it("shows a user entry equal to its key as kept English", () => {
    const key = srcKey(locale);
    const result = explain(locale, key, { [key]: key });
    expect(result).toMatchObject({ translation: null, source: "user", key, keptEnglish: true });
    expect(formatExplanation(result, { active: false, userDictionaryIgnored: false })).toContain(
      "keeps it English",
    );
  });

  it("names the plugin's own strings", () => {
    expect(explain(locale, SECTION_TITLE)).toMatchObject({
      source: "plugin",
      translation: sectionTitle(locale),
      file: "src/messages.ts",
    });
  });

  it("says no entry for a string nothing knows", () => {
    const result = explain(locale, MISS);
    expect(result).toEqual({
      locale,
      text: MISS,
      translation: null,
      source: null,
      keptEnglish: false,
    });
    expect(formatExplanation(result, { active: true, userDictionaryIgnored: false })).toBe(
      `text:        ${MISS}\nlocale:      ${locale} (active)\n` +
        "translation: no entry, bb shows the text unchanged\nsource:      none\n",
    );
  });
});

describe.each(REGISTRY)("bb i18n translate with the context entries of %s", (locale) => {
  const entries = CONTEXT[locale];

  it("lists every entry of the key next to the general translation", () => {
    for (const entry of entries) {
      const result = explain(locale, entry.en);
      expect(result.translation).toBe(translateValue(DICTIONARIES[locale], entry.en, patternsFor(locale)));
      expect(result.context).toContainEqual({
        translation: entry.text === entry.en ? null : entry.text,
        keptEnglish: entry.text === entry.en,
        key: entry.en,
        condition: entry.condition,
        value: entry.value,
        file: `dict/${locale}/context.json`,
      });
    }
  });

  it("applies an entry to the key with a trailing mark, as the translator does", () => {
    for (const entry of entries) {
      if (Object.prototype.hasOwnProperty.call(DICTIONARIES[locale], `${entry.en}:`)) continue;
      // A key that ends in a mark takes no second one (TRAILING_PUNCTUATION): "and try again.".
      if (/[.:!?…]$/.test(entry.en)) continue;
      const listed = explain(locale, `${entry.en}:`).context ?? [];
      expect(listed.map(({ key }) => key)).toContain(entry.en);
    }
  });

  it("lists none for a key the user dictionary translates: that entry applies everywhere", () => {
    for (const entry of entries) {
      expect(explain(locale, entry.en, { [entry.en]: "Mine" })).not.toHaveProperty("context");
    }
  });

  it("lists none for a key without entries", () => {
    expect(explain(locale, srcKey(locale))).not.toHaveProperty("context");
  });
});

describe("formatting context entries", () => {
  it("adds a line per entry after the source", () => {
    const text = formatExplanation(
      {
        locale: "ru",
        text: "New",
        translation: "Новое",
        source: "src",
        key: "New",
        file: "dict/ru/src/batch2.json",
        keptEnglish: false,
        context: [
          {
            translation: "Новые",
            keptEnglish: false,
            key: "New",
            condition: "ancestorAriaLabel",
            value: "New messages",
            file: "dict/ru/context.json",
          },
          {
            translation: null,
            keptEnglish: true,
            key: "New",
            condition: "settingsSection",
            value: "Labs",
            file: "dict/ru/context.json",
          },
        ],
      },
      { active: false, userDictionaryIgnored: false },
    );
    expect(text).toBe(
      "text:        New\nlocale:      ru\ntranslation: Новое\n" +
        'source:      src, key "New" (dict/ru/src/batch2.json)\n' +
        'context:     Новые, inside an element with aria-label "New messages", key "New" (dict/ru/context.json)\n' +
        '             kept English, in the settings section "Labs", key "New" (dict/ru/context.json)\n',
    );
  });

  it("says when only context entries know the text", () => {
    const text = formatExplanation(
      {
        locale: "ru",
        text: "Clean",
        translation: null,
        source: null,
        keptEnglish: false,
        context: [
          {
            translation: "Без конфликтов",
            keptEnglish: false,
            key: "Clean",
            condition: "siblingText",
            value: "Mergeability",
            file: "dict/ru/context.json",
          },
        ],
      },
      { active: true, userDictionaryIgnored: false },
    );
    expect(text).toContain("translation: no entry outside the places under context, bb shows the text unchanged\n");
    expect(text).toContain("source:      none\n");
    expect(text).toContain('context:     Без конфликтов, next to "Mergeability", key "Clean" (dict/ru/context.json)\n');
  });
});

describe("explain", () => {
  it("says no entry for a language without a dictionary", () => {
    const result = explain("fr", "Settings");
    expect(result).toMatchObject({ translation: null, source: null, reason: "no-dictionary" });
    const text = formatExplanation(result, { active: false, userDictionaryIgnored: false });
    expect(text).toContain(`no entry: there is no dictionary for "fr" (languages: ${REGISTRY.join(", ")})`);
    expect(text).not.toContain("source:");
  });

  it("says why a blank text is not looked up", () => {
    expect(explain(REGISTRY[0]!, "   ")).toMatchObject({ source: null, reason: "blank" });
  });

  it("formats a hit with its source and a note on an ignored user dictionary", () => {
    const locale = REGISTRY[0]!;
    const key = srcKey(locale);
    const result = explain(locale, key);
    expect(formatExplanation(result, { active: false, userDictionaryIgnored: true })).toBe(
      `text:        ${key}\nlocale:      ${locale}\n` +
        `translation: ${DICTIONARIES[locale][key]}\n` +
        `source:      src, key ${JSON.stringify(key)} (${result.file})\n` +
        "note:        the user dictionary has problems and is ignored; see Settings > Language\n",
    );
  });
});

describe.each(REGISTRY)("bb i18n translate and the names of third-party plugins in %s", (locale) => {
  const key = srcKey(locale);
  const names = [
    { name: key, ids: ["fonts-pro", "fonts"], descriptions: ["Keeps a list of fonts for every thread you open."] },
  ];

  it("says where a translated text stays English as a plugin's name", () => {
    const result = explain(locale, key, undefined, names);
    expect(result.translation).toBe(translateValue(DICTIONARIES[locale], key));
    expect(result.pluginName).toEqual({ ids: ["fonts", "fonts-pro"] });
    expect(formatExplanation(result, { active: false, userDictionaryIgnored: false })).toContain(
      "plugin name: stays English where bb shows it as the name of the plugin fonts, fonts-pro (cards, plugin lists, its pages, its install dialog and notices)\n",
    );
  });

  it("says nothing for a text nothing translates, or one the user dictionary has", () => {
    expect(explain(locale, MISS, undefined, [{ ...names[0]!, name: MISS }]).pluginName).toBeUndefined();
    expect(explain(locale, key, { [key]: "Mine" }, names).pluginName).toBeUndefined();
    expect(explain(locale, key).pluginName).toBeUndefined();
  });
});

describe.each(REGISTRY)("bb i18n translate and the name hints of %s", (locale) => {
  const hints = nameHintsFor(locale)!;
  const file = `dict/${locale}/patterns.json`;

  it("explains a label of the table as bb reads it: bb's own shelf label in the language's words, bb's own values by their exact entry, a phone's status (#375, part 3)", () => {
    const exact = (value: string) => resolveValue(dictionaryFor(locale), value).output ?? value;
    const shelf = explain(locale, "View all Thread Management").nameHints?.find(({ place }) => place === "plugin-page");
    const label = exact("Thread Management");
    expect(shelf?.translation).toBe(hints.translate("plugin-page", "View all Thread Management", "Thread Management", label));
    // bb's own ".pdf files" is its exact entry, no reading of the place.
    expect(explain(locale, ".pdf files").nameHints?.some(({ place }) => place === "renderer-choice") ?? false).toBe(false);
    // A plugin's own row status after a phone's recent thread stays as written.
    const recent = explain(locale, "Open Fix — Open README.md in editor").nameHints?.filter(({ template }) => template === "Open {name} — {label}") ?? [];
    expect(recent).toHaveLength(1);
    for (const entry of recent) expect(entry.translation).toContain("Open README.md in editor");
    // A third-party plugin's "Composer" crashed: its place's reading stays listed beside bb's exact entry.
    expect(explain(locale, "Composer crashed").nameHints?.some(({ place }) => place === "plugin-crash") ?? false).toBe(true);
    const own = explain(locale, "Open Fix — Thread working").nameHints?.find(({ template }) => template === "Open {name} — {label}");
    expect(own?.translation).toContain(exact("Thread working"));
  });

  it("names the hints that translate a row's link, with the title or the machine's name it leaves", () => {
    const text = "Open Fix the login bug";
    expect(explain(locale, text).nameHints).toEqual([
      {
        translation: hints.translate("thread", text, "Fix the login bug"),
        place: "thread",
        name: "Fix the login bug",
        template: "Open {name}",
        file,
      },
      ...(["machine", "account", "connection"] as const).map((place) => ({
        translation: hints.translate(place, text, "Fix the login bug"),
        place,
        name: "Fix the login bug",
        template: "Open {name}",
        file,
      })),
    ]);
  });

  it("reads a warning's or an error's message as the timeline does (#380)", () => {
    const notices = (text: string) => explain(locale, text).nameHints?.filter(({ place }) => place === "notice-row") ?? [];
    expect(notices("Model fallback: gpt-4o \u2192 gpt-4o-mini")).toEqual([
      {
        translation: hints.translate("notice-row", "Model fallback: gpt-4o \u2192 gpt-4o-mini", ["gpt-4o", "gpt-4o-mini"]),
        place: "notice-row",
        name: "gpt-4o",
        names: ["gpt-4o", "gpt-4o-mini"],
        template: "Model fallback: {name} \u2192 {name2}",
        file,
      },
    ]);
    expect(notices("Reconnecting...  2/5").map(({ names }) => names)).toEqual([["2", "5"]]);
    // bb's shapes only, one split, and an exact entry first.
    expect(notices("Reconnecting... a/b")).toEqual([]);
    expect(notices("Model fallback: a \u2192 b \u2192 c")).toEqual([]);
    expect(notices("A picture was not shown to the model")).toEqual([]);
    expect(notices("Prompt blocked by a UserPromptSubmit hook: Bash was denied automatically").map(({ template }) => template)).toEqual([
      "Prompt blocked by a UserPromptSubmit hook: {name}",
    ]);
  });

  it("reads a diagnostic event's title, the host daemon's errors and ACP's warnings as the timeline does (#385)", () => {
    const notices = (text: string) => explain(locale, text).nameHints?.filter(({ place }) => place === "notice-row") ?? [];
    expect(notices("Unhandled Claude Code event")).toEqual([
      {
        translation: hints.translate("notice-row", "Unhandled Claude Code event", ["Claude Code"]),
        place: "notice-row",
        name: "Claude Code",
        template: "Unhandled {name} event",
        file,
      },
    ]);
    expect(notices('Provider "codex" exited unexpectedly with code 1').map(({ names }) => names)).toEqual([["codex", "1"]]);
    expect(notices("Cannot read /work/app/.mcp.json: EACCES: permission denied, open '/work/app/.mcp.json'").map(({ names }) => names)).toEqual([
      ["/work/app/", "EACCES: permission denied, open '/work/app/.mcp.json'"],
    ]);
    expect(notices('Skipped MCP server "notes" from /work/app/.mcp.json: environment variable NOTES_TOKEN is not set').map(({ names }) => names)).toEqual([
      ["notes", "/work/app/.mcp.json", "NOTES_TOKEN"],
    ]);
    // An exact entry first: the server's own sentence there.
    expect(notices("Provider environment resolved")).toEqual([]);
  });

  it("lists every split the words allow: the place and its name decide", () => {
    const text = "Open Fix (unsubmitted draft)";
    expect(explain(locale, text).nameHints?.map(({ place, name, template }) => [place, template, name])).toEqual([
      ["thread", "Open {name}", "Fix (unsubmitted draft)"],
      ["thread", "Open {name} (unsubmitted draft)", "Fix"],
      ["machine", "Open {name}", "Fix (unsubmitted draft)"],
      ["account", "Open {name}", "Fix (unsubmitted draft)"],
      ["connection", "Open {name}", "Fix (unsubmitted draft)"],
    ]);
    expect(explain(locale, "Open Acme settings").nameHints?.map(({ place, name }) => [place, name])).toEqual([
      ["thread", "Acme settings"],
      ["machine", "Acme settings"],
      ["project", "Acme"],
      ["plugin", "Open Acme"],
      ["account", "Acme settings"],
      ["connection", "Acme settings"],
    ]);
  });

  it("names the hint of every place with a menu \"<name> actions\"", () => {
    const text = "Acme Clients actions";
    expect(explain(locale, text).nameHints).toEqual(
      (["group", "machine", "project", "folder", "plugin", "account", "skill", "automation"] as const).map((place) => ({
        translation: hints.translate(place, text, "Acme Clients"),
        place,
        name: "Acme Clients",
        template: "{name} actions",
        file,
      })),
    );
  });

  it("names a plugin as its page shows it: a built-in one's name translated, a third-party one's kept", () => {
    const builtIn = explain(locale, "Automations actions").nameHints?.find((found) => found.place === "plugin");
    const shown = translateValue(dictionaryFor(locale), "Automations", null) ?? "Automations";
    expect(builtIn?.translation).toBe(hints.translate("plugin", "Automations actions", "Automations", shown));
    expect(builtIn?.translation).toContain(shown);
  });

  it("tells where a name ends by bb's label after it (#208)", () => {
    const general = (value: string) => translateValue(dictionaryFor(locale), value, patternsFor(locale)) ?? value;
    // bb's reason after an automation's name, which has a dot of its own
    // before it: the reading whose label bb's strings give.
    const text = "Disable QA. Already ran. Edit to reschedule.";
    const found = explain(locale, text).nameHints?.find((hint) => hint.place === "automation" && hint.template.includes("{label}"));
    expect(found).toMatchObject({ name: "QA", template: "Disable {name}. {label}" });
    expect(found?.translation).toBe(hints.translate("automation", text, "QA", "QA", general));
    expect(found?.translation).not.toContain("reschedule");
    // A count after a plugin's name with bb's dash in it.
    const install = "Install Acme — Beta — 41 installs";
    expect(explain(locale, install).nameHints?.find((hint) => hint.place === "plugin" && hint.template.includes("{label}"))).toMatchObject({
      name: "Acme — Beta",
      template: "Install {name} — {label}",
    });
  });

  it("names the hint of a folder's path longer than any key", () => {
    // Past twice the longest key, where the lookup gives up on a text
    // (ask-user-question's agent tool description is some 1300 characters, #342).
    const longest = Math.max(...Object.keys(DICTIONARIES[locale]).map((key) => key.length));
    const path = `/srv/${"deep/".repeat(Math.ceil((2 * longest) / 5))}extra`;
    const result = explain(locale, `${path} actions`);
    expect(result.reason).toBe("too-long");
    expect(result.nameHints?.find((found) => found.place === "folder")).toEqual({
      translation: hints.translate("folder", `${path} actions`, path),
      place: "folder",
      name: path,
      template: "{name} actions",
      file,
    });
  });

  it("lists none where the words leave no name, or bb would build no such hint", () => {
    expect(explain(locale, MISS).nameHints).toBeUndefined();
    expect(explain(locale, "Open").nameHints).toBeUndefined();
    expect(explain(locale, " actions").nameHints).toBeUndefined();
    // bb writes `Open ${title}`; the page leaves this English too.
    expect(explain(locale, "Open\u00a0Fix").nameHints).toBeUndefined();
    expect(hints.translate("thread", "Open\u00a0Fix", "Fix")).toBeNull();
  });

  it("names the hints of a project's warm worktrees with every name each reading leaves", () => {
    const text = "Atlas warm worktrees on Box: worktree of docs";
    expect(explain(locale, text).nameHints).toEqual([
      {
        translation: hints.translate("warm-worktrees", text, ["Atlas", "Box: worktree of docs"]),
        place: "warm-worktrees",
        name: "Atlas",
        names: ["Atlas", "Box: worktree of docs"],
        template: "{name} warm worktrees on {name2}",
        file,
      },
      {
        translation: hints.translate("warm-worktrees", text, ["Atlas", "Box", "docs"]),
        place: "warm-worktrees",
        name: "Atlas",
        names: ["Atlas", "Box", "docs"],
        template: "{name} warm worktrees on {name2}: worktree of {name3}",
        file,
      },
    ]);
    expect(explain(locale, "Machine: Box").nameHints).toEqual([
      { translation: hints.translate("terminal", "Machine: Box", "Box"), place: "terminal", name: "Box", template: "Machine: {name}", file },
    ]);
  });

  it("names every reading of a usage panel's hint whose machine and provider stand side by side", () => {
    const text = "Server Claude Code usage";
    const usage = explain(locale, text).nameHints?.filter((found) => found.place === "usage-machine");
    expect(usage).toEqual([
      {
        translation: hints.translate("usage-machine", text, ["Server Claude", "Code"]),
        place: "usage-machine",
        name: "Server Claude",
        names: ["Server Claude", "Code"],
        template: "{name} {name2} usage",
        file,
      },
      {
        translation: hints.translate("usage-machine", text, ["Server", "Claude Code"]),
        place: "usage-machine",
        name: "Server",
        names: ["Server", "Claude Code"],
        template: "{name} {name2} usage",
        file,
      },
    ]);
  });

  it("lists the first readings of a long usage panel's hint and counts the rest", () => {
    const text = "A B C D E F G H I J K L usage";
    const usage = explain(locale, text).nameHints?.filter((found) => found.template === "{name} {name2} usage") ?? [];
    expect(usage).toHaveLength(8);
    expect(usage.slice(0, -1).every((found) => found.moreReadings === undefined)).toBe(true);
    expect(usage.at(-1)?.moreReadings).toBe(3);
    expect(formatExplanation(explain(locale, text), { active: true, userDictionaryIgnored: false })).toContain(
      "and 3 more readings of the template, one per place of the space between the names, not listed",
    );
  });

  it("lists and counts the readings of a usage panel's hint that translate, not the places without a name", () => {
    // The first places of the space between the names leave the second
    // name blank: no reading.
    const text = `East Coast${" ".repeat(11)}usage`;
    const usage = explain(locale, text).nameHints?.filter((found) => found.template === "{name} {name2} usage") ?? [];
    expect(usage.length).toBeGreaterThan(0);
    expect(usage.every((found) => found.names?.every((name) => name.trim().length > 0))).toBe(true);
    expect(usage.map((found) => found.names?.map((name) => name.trim()))).toContainEqual(["East", "Coast"]);
    const translated = readingsIn("{name} {name2} usage", text).filter(
      (names) => hints.translate("usage-machine", text, names) !== null,
    );
    expect(usage.length + (usage.at(-1)?.moreReadings ?? 0)).toBe(translated.length);
  });

  it("counts the readings of a very long usage panel's hint past the list", () => {
    const text = `${"A ".repeat(4000)}usage`;
    const usage = explain(locale, text).nameHints?.filter((found) => found.template === "{name} {name2} usage") ?? [];
    expect(usage).toHaveLength(8);
    expect(usage.at(-1)?.moreReadings).toBe(readingsIn("{name} {name2} usage", text).length - 8);
  });

  it("takes a title over two lines, as the page does", () => {
    const text = "Open First\nSecond";
    expect(explain(locale, text).nameHints).toEqual([
      expect.objectContaining({ name: "First\nSecond", translation: hints.translate("thread", text, "First\nSecond") }),
      ...(["machine", "account", "connection"] as const).map((place) =>
        expect.objectContaining({ name: "First\nSecond", translation: hints.translate(place, text, "First\nSecond") }),
      ),
    ]);
    expect(hints.translate("thread", text, "First\nSecond")).not.toBeNull();
  });
});

describe("formatting name hints", () => {
  it("adds a line per hint and says the text has no entry elsewhere", () => {
    const result = explain("ru", "Open Fix");
    expect(result.source).toBeNull();
    expect(formatExplanation(result, { active: true, userDictionaryIgnored: false })).toBe(
      "text:        Open Fix\nlocale:      ru (active)\n" +
        "translation: no entry outside the places under name hint, bb shows the text unchanged\n" +
        "source:      none\n" +
        "name hint:   Открыть тред «Fix», in the link over a thread's row in the sidebar when it shows \"Fix\", " +
        'template "Open {name}" (dict/ru/patterns.json)\n' +
        "             Открыть машину «Fix», in a machine's row in Settings → Machines, and its settings page " +
        'when it shows "Fix", template "Open {name}" (dict/ru/patterns.json)\n' +
        "             Открыть аккаунт «Fix», in an account's row in the Account Pooler and the titles of its dialogs (its label) " +
        'when it shows "Fix", template "Open {name}" (dict/ru/patterns.json)\n' +
        "             Открыть MCP-подключение «Fix», in an MCP connection's row " +
        'when it shows "Fix", template "Open {name}" (dict/ru/patterns.json)\n',
    );
  });

  it("lists every name of a hint that holds several", () => {
    const output = formatExplanation(explain("ru", "Atlas warm worktrees on Box"), { active: true, userDictionaryIgnored: false });
    expect(output).toContain(
      "name hint:   Готовые рабочие деревья проекта «Atlas» на машине «Box», in a project's warm worktrees in Settings → " +
        "Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) " +
        'when it shows "Atlas" and "Box", template "{name} warm worktrees on {name2}" (dict/ru/patterns.json)\n',
    );
  });
});

describe.each(REGISTRY)("bb i18n translate and the sidebar's usage panel of %s", (locale) => {
  const panel = usagePanelFor(locale)!;
  const file = `dict/${locale}/patterns.json`;

  it("names what a window's button shows for a short text, in the span that shows it, with the windows bb shortens to it", () => {
    for (const [text, windows] of [
      ["5h", ["Five-hour limit", "5 hours"]],
      ["1d", ["Daily limit"]],
      ["7d · Opus", ["Weekly · Opus"]],
      ["7d usage", ["Weekly usage"]],
    ] as const) {
      expect(explain(locale, text).usagePanel?.filter(({ where }) => where === "name"), text).toEqual(
        windows.map((window) => ({ translation: panel.text("name", text, window), where: "name", window, file })),
      );
    }
    for (const text of ["5h", "2h 33m", "3d 4h", "2m"]) {
      const result = explain(locale, text);
      expect(result.usagePanel?.find(({ where }) => where === "left"), text).toEqual({ translation: panel.text("left", text, null), where: "left", file });
      expect(result.source, text).toBeNull();
    }
    expect(explain(locale, "2h 33m").usagePanel?.map(({ where }) => where)).toEqual(["left"]);
    expect(explain(locale, "7d · Opus").usagePanel?.map(({ where }) => where)).toEqual(["name"]);
    // A provider's own window: bb shortens no name to it.
    expect(explain(locale, "1d usage").usagePanel).toBeUndefined();
  });

  it("names a window's hints as its tooltip and its aria-label show them, with the window of each reading", () => {
    const [window, usage, reset] = ["Weekly limit", "42% used", "Resets Fri 10:00 PM"];
    const title = `${window} · ${reset}`;
    const aria = `${window}: ${usage}. ${reset}`;
    expect(explain(locale, title).usagePanel).toEqual([{ translation: panel.hint("title", title, aria), where: "title", window, file }]);
    expect(explain(locale, aria).usagePanel).toEqual([{ translation: panel.hint("aria-label", aria, title), where: "aria-label", window, file }]);
    // A model named like a reset: the page reads it with the other hint.
    expect(explain(locale, "Weekly · A · Resets Fri 10:00 PM · Resetting now").usagePanel?.map(({ window }) => window)).toEqual([
      "Weekly · A",
      "Weekly · A · Resets Fri 10:00 PM",
    ]);
  });

  it("lists nothing for a hint the panel keeps whole, or a text of no window", () => {
    for (const text of [MISS, "Weekly tokens · Resets Fri 10:00 PM", "5 hours", "2 m"]) {
      expect(explain(locale, text).usagePanel, text).toBeUndefined();
    }
  });

  it("lists nothing for a text or a hint the user dictionary has", () => {
    expect(explain(locale, "5h", { "5h": "Mine" }).usagePanel).toBeUndefined();
    expect(explain(locale, "Weekly limit · Resetting now", { "Weekly limit · Resetting now": "Mine" }).usagePanel).toBeUndefined();
  });
});

describe("formatting the usage panel", () => {
  it("adds a line per place of a window's button and says the text has no entry elsewhere", () => {
    expect(formatExplanation(explain("ru", "2h 33m"), { active: false, userDictionaryIgnored: false })).toBe(
      "text:        2h 33m\nlocale:      ru\n" +
        "translation: no entry outside the places under usage panel, bb shows the text unchanged\n" +
        "source:      none\n" +
        "usage panel: 2 ч 33 мин, as the time left of a window in the sidebar's usage panel (dict/ru/patterns.json)\n",
    );
    expect(formatExplanation(explain("ru", "Weekly limit · Resetting now"), { active: false, userDictionaryIgnored: false })).toContain(
      "usage panel: Недельный лимит · Сбрасывается сейчас, as the tooltip of a window's button in the sidebar's usage panel " +
        'when its window is "Weekly limit" (dict/ru/patterns.json)\n',
    );
  });
});
