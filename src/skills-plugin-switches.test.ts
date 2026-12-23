// @vitest-environment jsdom
/**
 * The skills plugin's texts around a skill, a source, a provider, a path or
 * a search (#245), and the plugin switches by id, the first-run guide's
 * plugin cards and the marketplace's toast and remove dialog (#246), in bb
 * 0.52's markup (taken from a live bb 0.52.0). In every language of the
 * registry the text is translated around the name as bb wrote it: a
 * skill's, a source's, a provider's, a path, a person's search and a
 * marketplace's name byte for byte, a built-in plugin's name as its card
 * or page shows it; the same words anywhere else stay as they were.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { explain } from "./explain.js";
import { compilePluginNames } from "./plugin-names.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SKILLS = (inner: string) => `<div data-bb-plugin-root="" data-bb-plugin="bb--skills">${inner}</div>`;

/** A skill's row in the library (My skills): the name, its badge beside it. */
const libraryRow = (name: string, badge: string) =>
  `<div><div data-resource-row="true"><span><svg aria-hidden="true"></svg></span><span><button type="button"><span>` +
  `<span id="row-name">${escape(name)}</span><span><span id="badge" aria-label="${escape(badge)}" tabindex="0" data-state="closed">` +
  `<span><span>Included</span></span></span></span></span></button><span>Read an environment's git status.</span></span>` +
  `<span><span><svg aria-hidden="true"></svg></span></span></div></div>`;

/** The header of a skill's page: the heading, its badge, the path's button. */
const pageHeader = (name: string, badge: string, path = "/home/me/.claude/skills/git") =>
  `<div><div><div><div><span><svg aria-hidden="true"></svg></span><div><div><h1 id="page-name" class="min-w-0 truncate text-base font-semibold">${escape(name)}</h1>` +
  `<span><span id="badge" aria-label="${escape(badge)}" tabindex="0" data-state="closed"><span><span>Shared</span></span></span></span></div>` +
  `<div><button type="button" id="path" aria-label="Copy skill path: ${escape(path)}" data-state="closed">` +
  `<span id="path-text" class="truncate font-mono">${escape(path.replace("/home/me", "~"))}</span><svg aria-hidden="true"></svg></button></div></div></div></div>` +
  `<div><section data-resource-detail-section="definition"><div><h2>SKILL.md</h2></div>` +
  `<div><div role="alert"><svg aria-hidden="true"></svg><p id="file-error">Failed to load SKILL.md.</p></div>` +
  `<button type="button">Retry</button></div></section></div></div>`;

/** A skill's card in the registry (skills.sh): its button, title, fork button, summary, byline and counts. */
const registryCard = (name: string, byline: string, { installs = "1.2K", stars = "41" } = {}) =>
  `<div class="group relative grid"><button type="button" id="skill-open" aria-label="View details for ${escape(name)}"></button>` +
  `<span><span id="skill-name">${escape(name)}</span></span>` +
  `<span data-row-action="true"><button type="button" aria-label="Fork ${escape(name)} into a new bb skill"><svg></svg></button></span>` +
  `<span id="summary">by design, tests first.</span><span><span id="byline">${escape(byline)}</span></span>` +
  `<span><span><span id="installs" aria-label="${installs} installs"><svg aria-hidden="true"></svg><span>${installs}</span></span>` +
  `<span id="stars" aria-label="${stars} stars"><svg aria-hidden="true"></svg><span>${stars}</span></span></span></span></div>`;

/** The tooltip of an "Included" badge (Radix, in its portal): "Included with", the plugin's icon, the plugin. */
const includedTooltip = (plugin: string) =>
  `<div data-radix-popper-content-wrapper=""><div data-side="top" data-state="delayed-open" role="tooltip" id="radix-_r_1o_"` +
  ` data-bb-plugin-root="" data-bb-plugin="bb--skills"><span id="tip"><span id="tip-lead">Included with</span>` +
  `<span data-provider-icon="bb" aria-hidden="true"><svg aria-hidden="true"></svg></span><span id="tip-name">${escape(plugin)}</span></span></div></div>`;

/** An installed plugin's card (bb 0.52 ToolsView): the wrapper names the id, the switch's hint holds it. */
const installedCard = (id: string, name: string, tag: string | null, hint: string) =>
  `<div id="plugins-installed-results" data-resource-collection-scroll=""><div><div data-testid="plugin-row-${escape(id)}"><div>` +
  `<button type="button" id="card-open" aria-label="${escape(tag === null ? name : `${name} [${tag}]`)} plugin details"></button>` +
  `<span><span><span><span><span aria-hidden="true"><svg></svg></span></span></span></span><span><span><span>` +
  `<span id="card-name">${escape(name)}</span>${tag === null ? "" : `<span><span>${escape(tag)}</span></span>`}</span></span></span></span>` +
  `<span><span>Routes Claude and Codex API traffic across provider account pools.</span></span><div><div><span><span>` +
  `<span role="img" aria-label="BB Official's GitHub avatar"><img alt=""></span><span><a href="/plugins?author=bb">BB Official</a></span></span></span>` +
  `<span><span><button aria-label="${escape(hint)}" id="switch" type="button" role="switch" aria-checked="true" data-state="checked">` +
  `<span aria-hidden="true" data-state="checked"></span></button></span></span></div></div></div></div></div></div>`;

/** The header of a plugin's settings (Settings → Plugins → <plugin>). */
const settingsHeader = (name: string, tag: string | null, hint: string) =>
  `<header><div><div><svg aria-hidden="true"></svg></div><div><h1><span id="settings-name">${escape(name)}</span>` +
  `${tag === null ? "" : `<span><span><span>${escape(tag)}</span></span></span>`}</h1><span><span>A plugin.</span></span></div></div>` +
  `<button aria-label="${escape(hint)}" id="switch" type="button" role="switch" aria-checked="false" data-state="unchecked">` +
  `<span aria-hidden="true" data-state="unchecked"></span></button></header>`;

/** A plugin's card in the first-run guide's plugin step (bb 0.52 OnboardingFirstRun). */
const onboardingCard = (name: string, open = `Turn on ${name}`, toggle = `Enable ${name}`) =>
  `<div data-testid="onboarding"><div><div><div><button type="button" id="card-open" aria-label="${escape(open)}"></button>` +
  `<span><span><span><span aria-hidden="true" data-catalog-entry-icon-glyph=""></span></span></span><span><span><span>` +
  `<span id="card-name">${escape(name)}</span></span></span></span></span><span><span>Let BB control the in-app browser.</span></span>` +
  `<div><div><span><span><span role="img" aria-label="BB Official's GitHub avatar"><img alt=""></span><span>BB Official</span></span></span>` +
  `<span><label><button aria-label="${escape(toggle)}" id="switch" type="button" role="switch" aria-checked="false" data-state="unchecked">` +
  `<span aria-hidden="true" data-state="unchecked"></span></button></label></span></div></div></div></div></div></div>`;

/** bb's toast (sonner) with a title and a description. */
const toast = (title: string, description: string) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster="true"><li data-sonner-toast=""><div data-content=""><div data-title="">` +
  `<div><div><div><span data-icon-root=""></span></div><div><div><div><div data-testid="app-toast-title" id="toast-title">${escape(title)}</div></div></div>` +
  `<div><div><div data-testid="app-toast-description" id="toast-description">${escape(description)}</div></div></div></div>` +
  `<button type="button" aria-label="Dismiss notification"></button></div></div></div></div></li></ol></section>`;

const REMOVE_DESCRIPTION =
  "Its catalog and cached icons are deleted. Plugins installed from it keep running as direct installs and keep checking for updates from their recorded source.";

/** The dialog that removes a marketplace (bb 0.52 SettingsView). */
const removeDialog = (title: string, description = REMOVE_DESCRIPTION) =>
  `<div role="dialog" id="radix-_r_g_" data-state="open" aria-labelledby="radix-_r_f_" aria-describedby="radix-_r_1o_"><div>` +
  `<h2 id="radix-_r_f_">${escape(title)}</h2><p id="radix-_r_1o_">${escape(description)}</p></div>` +
  `<div><button type="button">Cancel</button><button type="button">Remove</button></div></div>`;

/** Names a person or a third-party plugin may give: one reads like a key in every language, one like a section. */
const NAMES = ["acme-notes", "Settings", "QA section"];

describe.each(REGISTRY)("the skills plugin's texts and the plugin switches in %s (#245, #246)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const exact = (english: string) => translateValue(dictionary, english, null);
  const general = (english: string) => translateValue(dictionary, english, templates);
  const hint = (id: string) => document.getElementById(id)!.getAttribute("aria-label");
  const text = (id: string) => document.getElementById(id)!.textContent;
  const asWritten = (value: string) => value;

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  function restart(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    translator?.stop();
    translator = null;
    return start(markup, options);
  }

  /** `output` is the place's entry around `names`, shown as `shown`, its `{label}` as written. */
  function expectPlacedText(
    output: string | null,
    place: Parameters<typeof hints.translate>[0],
    english: string,
    names: string | readonly string[],
    shown: string | readonly string[] = names,
  ) {
    expect(output, english).toBe(hints.translate(place, english, names, shown, asWritten));
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    for (const name of typeof shown === "string" ? [shown] : shown) expect(output, english).toContain(name);
  }

  const expectPlaced = (
    id: string,
    place: Parameters<typeof hints.translate>[0],
    english: string,
    names: string | readonly string[],
    shown: string | readonly string[] = names,
  ) => expectPlacedText(hint(id), place, english, names, shown);

  /** A template of the language reads `english` and keeps `kept` as written in it. */
  function expectTemplate(english: string, kept: string) {
    const output = general(english);
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    expect(output, english).toContain(kept);
  }

  describe("templates around a count, a person's search, a path or a provider (#245)", () => {
    it("reads the registry's counts, also bb's short form of a thousand and a million", () => {
      for (const [english, count] of [
        ["41 stars", "41"],
        ["1 stars", "1"],
        ["1.2K stars", "1.2K"],
        ["3.4M stars", "3.4M"],
        ["1.0K installs", "1.0K"],
        ["12.5M installs", "12.5M"],
      ] as const) {
        expectTemplate(english, count);
      }
    });

    it.each(NAMES)("reads a person's search %j as written", (search) => {
      for (const english of [
        `No skills match "${search}"`,
        `No skills match "${search}" with these filters.`,
        `No skills.sh resources match "${search}"`,
        `No plugins match "${search}"`,
        `No plugins match "${search}" with these filters.`,
      ]) {
        expectTemplate(english, search);
      }
    });

    it("reads the delete dialog, the path's hints, the providers and the marketplace's count", () => {
      expectTemplate('Delete "Settings" from its current location? This cannot be undone.', "Settings");
      expectTemplate("2 plugins listed. Adding a marketplace installs nothing.", "2");
      // The path's hints and the providers' tooltips are the skills
      // plugin's only: no template reads them anywhere else.
      for (const english of ["Copy skill path: /tmp/x", "Open /tmp/x in a new tab", "Read by Claude Code", "Bundled with Claude Code"]) {
        expect(general(english), english).toBeNull();
      }
    });
  });

  describe("a skill's badge (#245)", () => {
    // A case per badge (#372: every badge in one case took up to 1.7 s on a busy host).
    for (const skill of NAMES) {
      const forms: readonly (readonly [string, string | readonly string[]])[] = [
        [`${skill} is included with Bb git (bb plugin)`, [skill, "Bb git"]],
        [`${skill} is included with Acme tools plugin, read by Claude Code, Codex`, [skill, "Acme tools"]],
        [`${skill} is shared by Claude Code, Codex`, skill],
        [`${skill} is imported from Claude Code`, skill],
        [`${skill} is BB Official`, skill],
      ];
      for (const [english, names] of forms) {
        it(`translates the badge of ${JSON.stringify(skill)} in its library row and on its page around the skill, the plugin as bb wrote it: ${english}`, () => {
          window.history.replaceState(null, "", "/plugins/bb--skills/library/my-skills");
          start(SKILLS(libraryRow(skill, english)));
          expectPlaced("badge", "skill", english, names);
          expect(text("row-name")).toBe(skill);
          restart(SKILLS(pageHeader(skill, english)));
          expectPlaced("badge", "skill", english, names);
          expect(text("page-name")).toBe(skill);
        });
      }

      it(`keeps the providers in the badge of ${JSON.stringify(skill)} as bb wrote them, never read as a key`, () => {
        window.history.replaceState(null, "", "/plugins/bb--skills/library/my-skills");
        start(SKILLS(pageHeader(skill, `${skill} is shared by Settings, Codex`)));
        expect(hint("badge")).toContain("Settings, Codex");
      });
    }

    it("leaves a badge English where its hint names another skill, and the same hint outside the skills plugin", () => {
      start(SKILLS(pageHeader("git", "github is shared by Claude Code, Codex")));
      expect(hint("badge")).toBe("github is shared by Claude Code, Codex");
      restart(pageHeader("git", "git is shared by Claude Code, Codex"));
      expect(hint("badge")).toBe(general("git is shared by Claude Code, Codex") ?? "git is shared by Claude Code, Codex");
    });

    it("reads a provider's name with brackets after the plugin", () => {
      const english = "git is included with Tools (Codex (Beta) plugin)";
      start(SKILLS(libraryRow("git", english)));
      expectPlaced("badge", "skill", english, ["git", "Tools"]);
      expect(hint("badge")).toContain("Codex (Beta)");
    });

    it("reads no badge beside anything but a library row's name or a page's heading", () => {
      start(SKILLS(`<div><span>Settings</span><span><span id="badge" aria-label="Settings is BB Official">X</span></span></div>`));
      expect(hint("badge")).toBe(general("Settings is BB Official") ?? "Settings is BB Official");
      // A badge whose hint names another skill stays English, whatever another template reads.
      restart(SKILLS(pageHeader("foo", "git is shared by QA section actions")));
      expect(hint("badge")).toBe("git is shared by QA section actions");
    });

    it("gives a badge its English back when its page loses its heading", async () => {
      const instance = start(SKILLS(pageHeader("QA", "QA is BB Official")));
      expectPlaced("badge", "skill", "QA is BB Official", "QA");
      document.getElementById("page-name")!.remove();
      await Promise.resolve();
      instance.flush();
      expect(hint("badge")).toBe("QA is BB Official");
      // Also one whose end reads like another template's.
      const other = restart(SKILLS(pageHeader("git", "git is shared by QA section actions")));
      expect(hint("badge")).not.toBe("git is shared by QA section actions");
      document.getElementById("page-name")!.remove();
      await Promise.resolve();
      other.flush();
      expect(hint("badge")).toBe("git is shared by QA section actions");
    });

    it("explains a badge's hint as the page shows it, the providers as written", () => {
      const result = explain(locale, "git is imported from Settings");
      const hint = result.nameHints?.find((found) => found.template === "{name} is imported from {label}");
      expect(hint?.translation).toBe(hints.translate("skill", "git is imported from Settings", "git", "git", asWritten));
      const included = explain(locale, "git is included with Bb git (bb plugin)").nameHints?.find(
        (found) => found.template === "{name} is included with {name2} ({label} plugin)",
      );
      expect(included?.names).toEqual(["git", "Bb git"]);
      const nested = explain(locale, "git is included with Tools (Codex (Beta) plugin)").nameHints?.find(
        (found) => found.template === "{name} is included with {name2} ({label} plugin)",
      );
      expect(nested?.names).toEqual(["git", "Tools"]);
      const bracketed = explain(locale, "git is included with Tools(Beta) (Codex plugin)").nameHints?.find(
        (found) => found.template === "{name} is included with {name2} ({label} plugin)",
      );
      expect(bracketed).toBeUndefined();
    });

    it("translates the tooltip of an \"Included\" badge whole, the plugin as bb wrote it", () => {
      for (const plugin of ["Bb git plugin.", "Acme tools plugin, read by Claude Code, Codex."]) {
        restart(SKILLS(libraryRow("git", "git is included with Bb git (bb plugin)")) + includedTooltip(plugin));
        const lead = text("tip-lead");
        const name = text("tip-name");
        expect(lead, plugin).not.toBe("Included with");
        expect(name, plugin).not.toBe(plugin);
        expect(name, plugin).toContain(plugin.startsWith("Bb git") ? "Bb git" : "Acme tools");
        if (plugin.includes("read by")) expect(name).toContain("Claude Code, Codex");
      }
    });
  });

  describe("the skill page's file and the registry's cards (#245)", () => {
    it("translates the note of a file that did not load, the path as written, in the skills plugin only", () => {
      window.history.replaceState(null, "", "/plugins/bb--skills/library/skill/skill_1");
      start(SKILLS(pageHeader("git", "git is BB Official")));
      expectPlacedText(text("file-error"), "skill", "Failed to load SKILL.md.", "SKILL.md");
      expectPlaced("path", "skill", "Copy skill path: /home/me/.claude/skills/git", "/home/me/.claude/skills/git");
      restart(pageHeader("git", "git is BB Official"));
      expect(text("file-error")).toBe(general("Failed to load SKILL.md.") ?? "Failed to load SKILL.md.");
    });

    it("translates the path's hints around the whole path, also one that ends in another template's words", () => {
      for (const path of ["/home/me/.claude/skills/git", "/home/me/.claude/skills/QA update available", "/tmp/QA CLI not installed"]) {
        restart(SKILLS(pageHeader("git", "git is BB Official", path)));
        expectPlaced("path", "skill", `Copy skill path: ${path}`, path);
        expect(text("path-text")).toBe(path.replace("/home/me", "~"));
        restart(
          SKILLS(
            `<div><a href="https://github.com/acme" target="_blank" id="open" aria-label="Open ${escape(path)} in a new tab">` +
              `<span id="open-text" class="truncate font-mono">${escape(path)}</span></a></div>`,
          ),
        );
        expectPlaced("open", "skill", `Open ${path} in a new tab`, path);
        expect(text("open-text")).toBe(path);
      }
      restart(`<button type="button" id="path" aria-label="Copy skill path: /tmp/x"></button>`);
      expect(hint("path")).toBe("Copy skill path: /tmp/x");
    });

    it("translates the skills plugin's tooltips around the providers, and leaves the same words in a description or a file's name", () => {
      const tip = (words: string) =>
        `<div data-radix-popper-content-wrapper=""><div role="tooltip" id="radix-_r_2_" data-bb-plugin-root="" data-bb-plugin="bb--skills">` +
        `${escape(words)}</div></div>`;
      for (const [english, name] of [
        ["Read by Claude Code, Codex", "Claude Code, Codex"],
        ["Bundled with Claude Code", "Claude Code"],
      ] as const) {
        restart(SKILLS(pageHeader("git", "git is shared by Claude Code, Codex")) + tip(english));
        expectPlacedText(document.querySelector('[role="tooltip"]')!.textContent, "skill", english, name);
        restart(tip(english).replace(' data-bb-plugin-root="" data-bb-plugin="bb--skills"', ""));
        expect(document.querySelector('[role="tooltip"]')!.textContent).toBe(english);
      }
      start(SKILLS(registryCard("tdd", "by acme/tools").replace("by design, tests first.", "Read by thousands of developers.")));
      expect(text("summary")).toBe("Read by thousands of developers.");
      restart(SKILLS(`<div><button type="button" aria-pressed="false"><span id="file">Read by me.md</span></button></div>`));
      expect(text("file")).toBe("Read by me.md");
      // A provider named so in the "Imported" badge's tooltip of three parts stays its name.
      restart(
        SKILLS(pageHeader("git", "git is imported from Read by QA")) +
          includedTooltip("Read by QA").replace("Included with", "Discovered from"),
      );
      expect(text("tip-name")).toBe("Read by QA");
      // Also one the badge names, linked to it, and one that ends in another template's words.
      for (const provider of ["Read by git", "Read by QA update available"]) {
        restart(
          SKILLS(pageHeader("git", `git is imported from ${provider}`).replace('data-state="closed"', 'aria-describedby="radix-_r_1o_" data-state="delayed-open"')) +
            includedTooltip(provider).replace("Included with", "Discovered from"),
        );
        expect(text("tip-name"), provider).toBe(provider);
      }
    });

    it("gives a user's entry for a providers' tooltip its own words", () => {
      const tip =
        `<div data-radix-popper-content-wrapper=""><div role="tooltip" id="radix-_r_2_" data-bb-plugin-root="" data-bb-plugin="bb--skills">` +
        `Read by QA</div></div>`;
      const user = { "Read by QA": "Custom" };
      start(SKILLS(tip), { dictionary: dictionaryFor(locale, user), userEntries: user });
      expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("Custom");
    });

    it.each(NAMES)("translates a registry card's byline around the source %j as written", (source) => {
      start(SKILLS(registryCard("tdd", `by ${source}`)));
      expectPlacedText(text("byline"), "skill", `by ${source}`, source);
      expect(text("skill-name")).toBe("tdd");
      // The summary is no byline, also where it starts with the word.
      expect(text("summary")).toBe(general("by design, tests first.") ?? "by design, tests first.");
      expect(hint("installs")).toBe(general("1.2K installs"));
      expect(hint("stars")).toBe(general("41 stars"));
    });

    it("keeps a skill named like a byline as written in its title", () => {
      start(SKILLS(registryCard("by acme", "by acme/tools")));
      expect(text("skill-name")).toBe("by acme");
    });

    it.each(NAMES)("translates the placeholder card of %j while bb forks it, the name as written", (skill) => {
      start(SKILLS(`<div role="status" id="loading" aria-label="Loading ${escape(skill)}"><span id="loading-words"></span></div>`));
      // bb writes the words for screen readers as two texts: "Loading " and the name.
      translator!.stop();
      document.getElementById("loading-words")!.append("Loading ", skill);
      translator!.start();
      expectPlaced("loading", "skill", `Loading ${skill}`, skill);
      // The name in the words for screen readers stays as written too.
      expect(document.getElementById("loading-words")!.lastChild!.textContent).toBe(skill);
      restart(`<div role="status" id="loading" aria-label="Loading ${escape(skill)}"><span>Loading ${escape(skill)}</span></div>`);
      expect(hint("loading")).toBe(general(`Loading ${skill}`) ?? `Loading ${skill}`);
    });

    it("reads the placeholder's hint again when bb writes its words after it", async () => {
      const instance = start(SKILLS(`<div role="status" id="loading" aria-label="Loading Settings"><span id="loading-words"></span></div>`));
      expect(hint("loading")).toBe("Loading Settings");
      document.getElementById("loading-words")!.append("Loading ", "Settings");
      await Promise.resolve();
      instance.flush();
      expectPlaced("loading", "skill", "Loading Settings", "Settings");
      expect(document.getElementById("loading-words")!.lastChild!.textContent).toBe("Settings");
    });

    it("gives the placeholder's name back when bb writes \"Loading \" before it", async () => {
      const instance = start(SKILLS(`<div role="status" id="loading"><span id="loading-words">Settings</span></div>`));
      document.getElementById("loading-words")!.prepend("Loading ");
      document.getElementById("loading")!.setAttribute("aria-label", "Loading Settings");
      await Promise.resolve();
      instance.flush();
      expectPlaced("loading", "skill", "Loading Settings", "Settings");
      expect(document.getElementById("loading-words")!.lastChild!.textContent).toBe("Settings");
    });

    it("keeps the placeholder's name as written when bb gives the card its hint after its words", async () => {
      const instance = start(SKILLS(`<div role="status" id="loading"><span id="loading-words"></span></div>`));
      translator!.stop();
      document.getElementById("loading-words")!.append("Loading ", "Settings");
      translator!.start();
      expect(document.getElementById("loading-words")!.lastChild!.textContent).toBe("Settings");
      document.getElementById("loading")!.setAttribute("aria-label", "Loading Settings");
      await Promise.resolve();
      instance.flush();
      expectPlaced("loading", "skill", "Loading Settings", "Settings");
      expect(document.getElementById("loading-words")!.lastChild!.textContent).toBe("Settings");
    });
  });

  describe("the plugin switches by id (#246)", () => {
    const thirdParty = (name: string, id: string) =>
      compilePluginNames([{ name, ids: [id], descriptions: ["Routes Claude and Codex API traffic across provider account pools."] }]);

    it("says a built-in plugin's name on its installed card's switch, the tag left out", () => {
      window.history.replaceState(null, "", "/plugins");
      const shown = exact("Account Pooler") ?? "Account Pooler";
      for (const english of ["Enable account-pool", "Disable account-pool", "Disable account-pool (error, not running)"]) {
        restart(installedCard("account-pool", "Account Pooler", "Experimental", english));
        expectPlaced("switch", "plugin", english, "account-pool", shown);
      }
    });

    it.each(NAMES)("keeps a third-party plugin's name %j on its switch as written, in every state bb names", (name) => {
      window.history.replaceState(null, "", "/plugins");
      for (const status of ["error", "incompatible", "missing"]) {
        const english = `Disable acme-tools (${status}, not running)`;
        restart(installedCard("acme-tools", name, null, english), { pluginNames: thirdParty(name, "acme-tools") });
        expectPlaced("switch", "plugin", english, "acme-tools", name);
      }
      restart(installedCard("acme-tools", name, null, "Enable acme-tools"), { pluginNames: thirdParty(name, "acme-tools") });
      expectPlaced("switch", "plugin", "Enable acme-tools", "acme-tools", name);
    });

    it("leaves a switch English where it names another plugin, and outside the installed plugins", () => {
      window.history.replaceState(null, "", "/plugins");
      start(installedCard("account-pool", "Account Pooler", null, "Enable automations"));
      expect(hint("switch")).toBe(general("Enable automations") ?? "Enable automations");
      restart(installedCard("account-pool", "Account Pooler", null, "Disable account-pool (stopped, not running)"));
      expect(hint("switch")).toBe("Disable account-pool (stopped, not running)");
      // The id is the switch's alone: another button of the card goes by the name.
      restart(installedCard("acme", "Settings", null, "Enable acme").replace('role="switch" ', ""));
      expect(hint("switch")).toBe(general("Enable acme") ?? "Enable acme");
      restart(installedCard("acme", "other-id", null, "Enable other-id"));
      expect(hint("switch")).toBe(general("Enable other-id") ?? "Enable other-id");
    });

    it("keeps a third-party plugin's name on its settings' heading and switch, told by the address, also with a short description", () => {
      window.history.replaceState(null, "", "/settings/plugins/acme");
      start(settingsHeader("Settings", null, "Enable acme"), {
        pluginNames: compilePluginNames([{ name: "Settings", ids: ["acme"], descriptions: ["A plugin."] }]),
      });
      expectPlaced("switch", "plugin", "Enable acme", "acme", "Settings");
      expect(text("settings-name")).toBe("Settings");
    });

    it("keeps the heading's third-party name when bb adds the switch later, and on an address spelled otherwise", async () => {
      const pluginNames = compilePluginNames([{ name: "Settings", ids: ["acme"], descriptions: ["A plugin."] }]);
      window.history.replaceState(null, "", "/settings/plugins/acme");
      const markup = settingsHeader("Settings", null, "Enable acme");
      const instance = start(markup.replace(/<button aria-label="Enable acme"[\s\S]*<\/button><\/header>$/, "</header>"), { pluginNames });
      const header = document.querySelector("header")!;
      header.insertAdjacentHTML("beforeend", markup.slice(markup.indexOf('<button aria-label="Enable acme"'), -"</header>".length));
      await Promise.resolve();
      instance.flush();
      expect(text("settings-name")).toBe("Settings");
      expectPlaced("switch", "plugin", "Enable acme", "acme", "Settings");
      // An element bb puts after the switch and takes away again: the switch reads again.
      header.insertAdjacentHTML("beforeend", "<span id='extra'></span>");
      await Promise.resolve();
      instance.flush();
      document.getElementById("extra")!.remove();
      await Promise.resolve();
      instance.flush();
      expect(text("settings-name")).toBe("Settings");
      expectPlaced("switch", "plugin", "Enable acme", "acme", "Settings");
      for (const path of ["/Settings/PLUGINS/acme", "/settings/%70lugins/acme"]) {
        window.history.replaceState(null, "", path);
        restart(markup, { pluginNames });
        expect(text("settings-name"), path).toBe("Settings");
        expectPlaced("switch", "plugin", "Enable acme", "acme", "Settings");
      }
    });

    it("gives the settings' switch its English back when the heading goes", async () => {
      window.history.replaceState(null, "", "/settings/plugins/account-pool");
      const instance = start(settingsHeader("Account Pooler", null, "Enable account-pool"));
      expect(hint("switch")).not.toBe("Enable account-pool");
      document.querySelector("h1")!.remove();
      await Promise.resolve();
      instance.flush();
      expect(hint("switch")).toBe("Enable account-pool");
    });

    it("says the plugin's name on the switch of its settings, by the address's id", () => {
      window.history.replaceState(null, "", "/settings/plugins/account-pool");
      start(settingsHeader("Account Pooler", "Experimental", "Enable account-pool"));
      expectPlaced("switch", "plugin", "Enable account-pool", "account-pool", exact("Account Pooler") ?? "Account Pooler");
      window.history.replaceState(null, "", "/settings/plugins/acme-tools");
      restart(settingsHeader("Acme Tools", null, "Disable acme-tools"), { pluginNames: thirdParty("Acme Tools", "acme-tools") });
      expectPlaced("switch", "plugin", "Disable acme-tools", "acme-tools", "Acme Tools");
      // The name as the heading shows it, whatever the heading shows.
      expect(hint("switch")).toContain(text("settings-name"));
      // Another page's switch, or another id, stays as it was.
      window.history.replaceState(null, "", "/settings/plugins/automations");
      restart(settingsHeader("Account Pooler", null, "Enable account-pool"));
      expect(hint("switch")).toBe(general("Enable account-pool") ?? "Enable account-pool");
    });

    it("translates the first-run guide's plugin cards, a built-in plugin's name as the card shows it", () => {
      window.history.replaceState(null, "", "/");
      const shown = exact("Browser Automation") ?? "Browser Automation";
      for (const [open, toggle] of [
        ["Turn on Browser Automation", "Enable Browser Automation"],
        ["Turn off Browser Automation", "Enable Browser Automation"],
      ] as const) {
        restart(onboardingCard("Browser Automation", open, toggle));
        expectPlaced("card-open", "plugin", open, "Browser Automation", shown);
        expectPlaced("switch", "plugin", toggle, "Browser Automation", shown);
      }
      restart(onboardingCard("Browser Automation", "Turn on Workflows", "Enable Workflows"));
      expect(hint("card-open")).toBe(general("Turn on Workflows") ?? "Turn on Workflows");
    });
  });

  describe("a marketplace's toast and remove dialog (#246)", () => {
    it.each(NAMES)("translates the toast after adding %j, the name as written", (name) => {
      start(toast(`Added ${name}`, "12 plugins listed. Adding a marketplace installs nothing."));
      expectPlacedText(text("toast-title"), "marketplace", `Added ${name}`, name);
      expect(text("toast-description")).toBe(general("12 plugins listed. Adding a marketplace installs nothing."));
      restart(toast(`Added ${name}`, "Your changes were saved."));
      expect(text("toast-title")).toBe(general(`Added ${name}`) ?? `Added ${name}`);
    });

    it.each(NAMES)("translates the title of the dialog that removes %j, the name as written", (name) => {
      start(removeDialog(`Remove ${name}?`));
      expectPlacedText(document.getElementById("radix-_r_f_")!.textContent, "marketplace", `Remove ${name}?`, name);
      restart(removeDialog(`Remove ${name}?`, "This removes the project."));
      expect(document.getElementById("radix-_r_f_")!.textContent).toBe(general(`Remove ${name}?`) ?? `Remove ${name}?`);
    });

    it("reads the dialog's and the toast's title again when bb changes the description, in either order", async () => {
      const settle = async () => {
        await Promise.resolve();
        translator!.flush();
      };
      const title = () => document.getElementById("radix-_r_f_")!.textContent;
      const description = () => document.getElementById("radix-_r_1o_")!.firstChild as Text;
      start(removeDialog("Remove Settings?"));
      expectPlacedText(title(), "marketplace", "Remove Settings?", "Settings");
      description().data = "This removes the project.";
      await settle();
      expect(title()).toBe(general("Remove Settings?") ?? "Remove Settings?");
      description().data = REMOVE_DESCRIPTION;
      await settle();
      expectPlacedText(title(), "marketplace", "Remove Settings?", "Settings");
      document.querySelector('[role="dialog"]')!.removeAttribute("aria-describedby");
      await settle();
      expect(title()).toBe(general("Remove Settings?") ?? "Remove Settings?");

      // Titled by none and again: an alert dialog too, a title an exact key reads otherwise.
      restart(removeDialog("Remove project?").replace('role="dialog"', 'role="alertdialog"'));
      const dialog = document.querySelector('[role="alertdialog"]')!;
      expectPlacedText(title(), "marketplace", "Remove project?", "project");
      dialog.removeAttribute("aria-labelledby");
      await settle();
      expect(title()).toBe(general("Remove project?") ?? "Remove project?");
      dialog.setAttribute("aria-labelledby", "radix-_r_f_");
      await settle();
      expectPlacedText(title(), "marketplace", "Remove project?", "project");

      window.history.replaceState(null, "", "/projects");
      restart(toast("Added Settings", "12 plugins listed. Adding a marketplace installs nothing."));
      expectPlacedText(text("toast-title"), "marketplace", "Added Settings", "Settings");
      (document.getElementById("toast-description")!.firstChild as Text).data = "Your changes were saved.";
      await settle();
      expect(text("toast-title")).toBe(general("Added Settings") ?? "Added Settings");
    });
  });
});
