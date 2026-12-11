// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { hideBbSettingsForm, hidingRule, RELEASED_ANCHOR, SETTING_ANCHORS } from "./bb-settings-form.js";

const ROW = (label: string) => `<div data-settings-anchor="${label}"><textarea></textarea></div>`;
const FORM = ROW(SETTING_ANCHORS.collectMissing) + ROW(SETTING_ANCHORS.userDictionary);

/** bb's details page: the "Configuration" card, then the plugin's sections. */
function detailsPage(card: string): { card: HTMLElement; section: HTMLElement } {
  document.body.innerHTML = `
    <div data-testid="plugin-detail-i18n">
      <div id="card">${card}</div>
      <div data-testid="plugin-settings-sections">
        <div id="section">
          <label data-settings-anchor="${SETTING_ANCHORS.collectMissing}"><input type="checkbox"></label>
          <div data-settings-anchor="${SETTING_ANCHORS.userDictionary}"><textarea></textarea></div>
        </div>
      </div>
    </div>`;
  return { card: document.getElementById("card")!, section: document.getElementById("section")! };
}

/** What the style rule hides, without a layout engine: its selector. */
const selector = hidingRule().replace(/\s*\{.*$/, "");
const hidden = (element: Element) => element.matches(selector);
/** The element bb's settings search scrolls to: the first with the anchor. */
const searchTarget = (label: string) =>
  [...document.querySelectorAll<HTMLElement>("[data-settings-anchor]")].find(
    (element) => element.dataset.settingsAnchor === label,
  );

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("bb's form of the declared settings next to the settings section", () => {
  it("is hidden while the section is mounted, with the search landing in the section", () => {
    const { card, section } = detailsPage(FORM);
    const restore = hideBbSettingsForm(section);
    expect(document.getElementById("bb-i18n-settings-form")?.textContent).toBe(hidingRule());
    expect(hidden(card)).toBe(true);
    expect(hidden(section.parentElement!)).toBe(false);
    for (const label of Object.values(SETTING_ANCHORS)) {
      expect(section.contains(searchTarget(label)!)).toBe(true);
    }

    restore();
    section.remove();
    expect(hidden(card)).toBe(false);
    expect(searchTarget(SETTING_ANCHORS.userDictionary)?.closest("#card")).toBe(card);
    expect(card.querySelector(`[${RELEASED_ANCHOR}]`)).toBeNull();
  });

  it("takes over the anchors of rows bb renders later", async () => {
    const { card, section } = detailsPage("");
    hideBbSettingsForm(section);
    expect(hidden(card)).toBe(false);
    card.innerHTML = FORM;
    await flush();
    expect(hidden(card)).toBe(true);
    expect(section.contains(searchTarget(SETTING_ANCHORS.collectMissing)!)).toBe(true);
  });

  it("leaves any other card alone: bb's notice, a field of something else, another plugin's page", () => {
    const { card, section } = detailsPage("<p>Enable this plugin to edit its settings.</p>");
    hideBbSettingsForm(section);
    expect(hidden(card)).toBe(false);
    card.innerHTML = '<div data-settings-anchor="Search"><input></div>';
    expect(hidden(card)).toBe(false);

    document.body.innerHTML = `<div data-testid="plugin-detail-memory"><div id="other">${FORM}</div><div></div></div>`;
    expect(hidden(document.getElementById("other")!)).toBe(false);
  });
});
