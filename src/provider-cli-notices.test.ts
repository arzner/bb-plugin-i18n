// @vitest-environment jsdom
/**
 * The rest of a provider's CLI notices in the compose area, in bb 0.52's
 * markup (root-compose; the notice component `fo` in a `section` that bb's
 * `Cv` names by the notice's title):
 *
 * - The descriptions of "<provider> update needed" and "<provider> update
 *   available" (`to()`, #293): "0.30.1; required 0.40.0+", "0.30.1;
 *   requires a newer version", "0.30.1; newer release available", each also
 *   with "Installed version unknown" for the version, and "Installed version
 *   unknown -> 0.41.0". Templates; the versions stay as written. "0.30.1 ->
 *   0.41.0" has no words and stays as it is.
 * - The composer's notice for the chosen provider when its CLI is missing
 *   or too old (`dl`, #294; its button only when bb has an install action,
 *   `to()` and `ro()`): the title and the section's
 *   `aria-label` "<provider> not installed" / "<provider> update required"
 *   and the button "Install <provider>" / "Update <provider>", name hints of
 *   the place `provider-notice` (the name read from the title, which the
 *   description repeats); the description "Install <provider> before
 *   starting a thread." / "Update <provider> before starting a thread.",
 *   with bb's version sentence after it in a text of its own (`ll()`),
 *   templates. The provider's name stays as written.
 *
 * These notices need a provider CLI that is missing or too old; the
 * descriptions of #293 need an outdated or unsupported CLI, which a host
 * rarely has, so the markup here is the bundle's.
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

/**
 * A provider's notice in the compose area as bb 0.52 renders it (`fo` in
 * `Cv`): the section named by the title, the alert with the title and the
 * description (`description`: its texts, in order), and the action's
 * button when there is one (`button`: its text).
 */
const notice = (title: string, description: readonly string[], button: string | null = null) =>
  `<section id="notice" aria-label="${escape(title)}" class="rounded-lg border @container overflow-hidden">` +
  `<div role="alert" class="flex flex-col gap-2 px-3 py-2.5 @md:flex-row @md:items-center @md:gap-3">` +
  `<div class="flex min-w-0 flex-1 items-start gap-2"><svg aria-hidden="true"></svg><div class="min-w-0">` +
  `<p id="notice-title" class="text-xs font-medium text-foreground">${escape(title)}</p>` +
  `<p id="notice-description" class="mt-0.5 text-xs leading-snug text-subtle-foreground">${description.map(escape).join("")}</p>` +
  `</div></div>` +
  (button === null
    ? ""
    : `<div class="min-w-0 shrink-0 [&>button]:w-full [&>button]:max-w-full [&>button]:truncate @md:[&>button]:w-auto">` +
      `<button id="notice-button" type="button" class="h-8 shrink-0 px-3">${escape(button)}</button></div>`) +
  `</div></section>`;

/** Providers' display names, kept as written per the glossaries; "Settings" reads like a key of bb's. */
const PROVIDERS = ["Claude Code", "Codex", "Pi", "Grok Build", "Settings"];

/** The descriptions of `to()`'s update notices (#293), each with the versions it shows. */
const UPDATE_DESCRIPTIONS: readonly (readonly [string, readonly string[]])[] = [
  ["0.30.1; required 0.40.0+", ["0.30.1", "0.40.0"]],
  ["0.30.1; requires a newer version", ["0.30.1"]],
  ["0.30.1; newer release available", ["0.30.1"]],
  ["2.1.3 (Claude Code); required 2.2.0+", ["2.1.3 (Claude Code)", "2.2.0"]],
  ["Installed version unknown; required 0.40.0+", ["0.40.0"]],
  ["Installed version unknown; requires a newer version", []],
  ["Installed version unknown; newer release available", []],
  ["Installed version unknown -> 0.41.0", ["0.41.0"]],
];

/** bb's version sentences after "Update <provider> before starting a thread." (`ll()`), with their versions. */
const VERSION_SENTENCES: readonly (readonly [string, readonly string[]])[] = [
  ["Installed 0.30.1; version 0.40.0 or newer is required.", ["0.30.1", "0.40.0"]],
  ["Installed 0.30.1; a newer version is required.", ["0.30.1"]],
  ["Version 0.40.0 or newer is required.", ["0.40.0"]],
  ["A newer version is required.", []],
];

describe.each(REGISTRY)("a provider's CLI notices in the compose area in %s (#293, #294)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const general = (english: string) => translateValue(dictionary, english, templates);
  const attribute = (id: string) => document.getElementById(id)!.getAttribute("aria-label");
  const text = (id: string) => document.getElementById(id)!.textContent;

  /**
   * Starts the translator on `markup`; `description` gives the notice's
   * description as separate texts, as React writes them (the parser would
   * join them into one).
   */
  function start(markup: string, description?: readonly string[]) {
    translator?.stop();
    document.body.innerHTML = markup;
    if (description !== undefined) {
      document.getElementById("notice-description")!.replaceChildren(...description.map((piece) => document.createTextNode(piece)));
    }
    translator = new Translator({
      dictionary,
      templates,
      nameHints: hints,
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  /** `output` translates `english` and keeps each of `kept` as written. */
  function expectTranslated(output: string | null, english: string, kept: readonly string[]) {
    expect(output, english).not.toBeNull();
    expect(output, english).not.toBe(english);
    for (const value of kept) expect(output, english).toContain(value);
  }

  describe("the descriptions of the update notices (#293)", () => {
    it.each(UPDATE_DESCRIPTIONS)("translates %j, the versions as written", (description, versions) => {
      const translated = general(description);
      expectTranslated(translated, description, versions);
      // bb's "Installed version unknown" is read in the language's words, not kept.
      expect(translated, description).not.toContain("Installed version unknown");
      start(notice("Codex update needed", [description]));
      expect(text("notice-description")).toBe(translated);
      expect(text("notice-title")).toBe(general("Codex update needed"));
    });

    it("keeps a description without words as bb wrote it", () => {
      expect(general("0.30.1 -> 0.41.0")).toBeNull();
      start(notice("Codex update available", ["0.30.1 -> 0.41.0"]));
      expect(text("notice-description")).toBe("0.30.1 -> 0.41.0");
    });
  });

  describe("the notice of a provider without a usable CLI (#294)", () => {
    it.each(PROVIDERS)("translates the notice of a missing %s, its name as written", (provider) => {
      const title = `${provider} not installed`;
      const description = `Install ${provider} before starting a thread.`;
      start(notice(title, [description], `Install ${provider}`));
      const translatedTitle = hints.translate("provider-notice", title, provider);
      expectTranslated(translatedTitle, title, [provider]);
      expect(text("notice-title")).toBe(translatedTitle);
      expect(attribute("notice")).toBe(translatedTitle);
      const translatedDescription = general(description);
      expectTranslated(translatedDescription, description, [provider]);
      expect(text("notice-description")).toBe(translatedDescription);
      const button = hints.translate("provider-notice", `Install ${provider}`, provider);
      expectTranslated(button, `Install ${provider}`, [provider]);
      expect(text("notice-button")).toBe(button);
    });

    it.each(PROVIDERS)("translates the notice of an outdated %s with each version sentence", (provider) => {
      const title = `${provider} update required`;
      const lead = `Update ${provider} before starting a thread.`;
      for (const [sentence, versions] of VERSION_SENTENCES) {
        start(notice(title, [lead, " ", sentence], `Update ${provider}`), [lead, " ", sentence]);
        expect(document.getElementById("notice-description")!.childNodes.length).toBe(3);
        const translatedTitle = hints.translate("provider-notice", title, provider);
        expectTranslated(translatedTitle, title, [provider]);
        expect(text("notice-title")).toBe(translatedTitle);
        expect(attribute("notice")).toBe(translatedTitle);
        const translatedLead = general(lead);
        const translatedSentence = general(sentence);
        expectTranslated(translatedLead, lead, [provider]);
        expectTranslated(translatedSentence, sentence, versions);
        expect(text("notice-description")).toBe(`${translatedLead} ${translatedSentence}`);
        const button = hints.translate("provider-notice", `Update ${provider}`, provider);
        expectTranslated(button, `Update ${provider}`, [provider]);
        expect(text("notice-button")).toBe(button);
      }
    });

    it("reads the button's busy label as bb's own", () => {
      start(notice("Pi not installed", ["Install Pi before starting a thread."], "Installing…"));
      expect(text("notice-button")).toBe(general("Installing…"));
      expect(text("notice-title")).toBe(hints.translate("provider-notice", "Pi not installed", "Pi"));
    });

    it("reads the notice again when bb shows another provider in it", async () => {
      const instance = start(notice("Pi not installed", ["Install Pi before starting a thread."], "Install Pi"));
      expect(text("notice-title")).toBe(hints.translate("provider-notice", "Pi not installed", "Pi"));
      const section = document.getElementById("notice")!;
      section.setAttribute("aria-label", "Grok Build not installed");
      (document.getElementById("notice-title")!.firstChild as Text).data = "Grok Build not installed";
      (document.getElementById("notice-description")!.firstChild as Text).data = "Install Grok Build before starting a thread.";
      (document.getElementById("notice-button")!.firstChild as Text).data = "Install Grok Build";
      await Promise.resolve();
      instance.flush();
      const title = hints.translate("provider-notice", "Grok Build not installed", "Grok Build");
      expect(text("notice-title")).toBe(title);
      expect(attribute("notice")).toBe(title);
      expect(text("notice-description")).toBe(general("Install Grok Build before starting a thread."));
      expect(text("notice-button")).toBe(hints.translate("provider-notice", "Install Grok Build", "Grok Build"));
    });

    /** Lets the translator take bb's changes. */
    async function settle(instance: Translator) {
      for (let round = 0; round < 3; round += 1) {
        await Promise.resolve();
        instance.flush();
      }
    }

    it("reads the title and the button again when bb writes the description after them, and the other way round", async () => {
      const piTitle = hints.translate("provider-notice", "Pi not installed", "Pi");
      const codexTitle = hints.translate("provider-notice", "Codex not installed", "Codex");
      const codexButton = hints.translate("provider-notice", "Install Codex", "Codex");
      // The title, the hint and the button first, the description in a later batch.
      let instance = start(notice("Pi not installed", ["Install Pi before starting a thread."], "Install Pi"));
      expect(text("notice-title")).toBe(piTitle);
      document.getElementById("notice")!.setAttribute("aria-label", "Codex not installed");
      (document.getElementById("notice-title")!.firstChild as Text).data = "Codex not installed";
      (document.getElementById("notice-button")!.firstChild as Text).data = "Install Codex";
      await settle(instance);
      expect(text("notice-title")).toBe("Codex not installed");
      (document.getElementById("notice-description")!.firstChild as Text).data = "Install Codex before starting a thread.";
      await settle(instance);
      expect(text("notice-title")).toBe(codexTitle);
      expect(attribute("notice")).toBe(codexTitle);
      expect(text("notice-button")).toBe(codexButton);
      // The description first: the title and the button no longer name its provider.
      instance = start(notice("Pi not installed", ["Install Pi before starting a thread."], "Install Pi"));
      (document.getElementById("notice-description")!.firstChild as Text).data = "Install Codex before starting a thread.";
      await settle(instance);
      expect(text("notice-title")).toBe("Pi not installed");
      expect(attribute("notice")).toBe("Pi not installed");
      expect(text("notice-button")).toBe("Install Pi");
      document.getElementById("notice")!.setAttribute("aria-label", "Codex not installed");
      (document.getElementById("notice-title")!.firstChild as Text).data = "Codex not installed";
      (document.getElementById("notice-button")!.firstChild as Text).data = "Install Codex";
      await settle(instance);
      expect(text("notice-title")).toBe(codexTitle);
      expect(attribute("notice")).toBe(codexTitle);
      expect(text("notice-button")).toBe(codexButton);
    });

    it("reads the button and the title again when they come back into the notice", async () => {
      const title = hints.translate("provider-notice", "Pi not installed", "Pi");
      const button = hints.translate("provider-notice", "Install Pi", "Pi");
      const instance = start(notice("Pi not installed", ["Install Pi before starting a thread."], "Install Pi") + `<div id="elsewhere"></div>`);
      const control = document.getElementById("notice-button")!;
      const wrapper = control.parentElement!;
      expect(control.textContent).toBe(button);
      document.getElementById("elsewhere")!.append(control);
      await settle(instance);
      expect(control.textContent).toBe("Install Pi");
      wrapper.append(control);
      await settle(instance);
      expect(control.textContent).toBe(button);
      // The whole alert out of its section and back.
      const alert = document.querySelector('[role="alert"]')!;
      const section = document.getElementById("notice")!;
      document.getElementById("elsewhere")!.append(alert);
      await settle(instance);
      expect(text("notice-title")).toBe("Pi not installed");
      expect(attribute("notice")).toBe("Pi not installed");
      section.append(alert);
      await settle(instance);
      expect(text("notice-title")).toBe(title);
      expect(attribute("notice")).toBe(title);
      expect(text("notice-button")).toBe(button);
    });

    it("reads the title and the button again when the section's hint comes back", async () => {
      const title = hints.translate("provider-notice", "Pi not installed", "Pi");
      const instance = start(notice("Pi not installed", ["Install Pi before starting a thread."], "Install Pi"));
      const section = document.getElementById("notice")!;
      section.removeAttribute("aria-label");
      await settle(instance);
      section.setAttribute("aria-label", "Pi not installed");
      await settle(instance);
      expect(attribute("notice")).toBe(title);
      expect(text("notice-title")).toBe(title);
      expect(text("notice-button")).toBe(hints.translate("provider-notice", "Install Pi", "Pi"));
    });

    it("leaves the title and the button English where the description names another provider or another action", () => {
      for (const description of ["Install Codex before starting a thread.", "Update Pi before starting a thread.", "Pi is missing."]) {
        start(notice("Pi not installed", [description], "Install Pi"));
        expect(text("notice-title"), description).toBe("Pi not installed");
        expect(attribute("notice"), description).toBe("Pi not installed");
        expect(text("notice-button"), description).toBe("Install Pi");
      }
    });

    it("leaves a button that names another provider English", () => {
      start(notice("Pi not installed", ["Install Pi before starting a thread."], "Install Codex"));
      expect(text("notice-button")).toBe("Install Codex");
      start(notice("Pi not installed", ["Install Pi before starting a thread."], "Update Pi"));
      expect(text("notice-button")).toBe("Update Pi");
    });

    it("keeps the same words outside the notice English", () => {
      document.body.innerHTML = "";
      start(
        `<p id="error">Task deploy is not installed</p><p id="label">Pi not installed</p>` +
          `<button id="button" type="button">Install Pi</button><div id="hint" aria-label="Codex update required"></div>`,
      );
      expect(text("error")).toBe("Task deploy is not installed");
      expect(text("label")).toBe("Pi not installed");
      expect(text("button")).toBe("Install Pi");
      expect(attribute("hint")).toBe("Codex update required");
    });

    it("leaves the #244 notice to its templates", () => {
      start(notice("Pi CLI not installed", ["Install Pi so bb can start Pi sessions."], "Install"));
      expect(text("notice-title")).toBe(general("Pi CLI not installed"));
      expect(attribute("notice")).toBe(general("Pi CLI not installed"));
      expect(text("notice-description")).toBe(general("Install Pi so bb can start Pi sessions."));
    });
  });
});
