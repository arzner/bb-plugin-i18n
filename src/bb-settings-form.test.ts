// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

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
  window.history.replaceState(null, "");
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

  it("puts its stylesheet into the root of a document without a head", () => {
    const page = document.implementation.createHTMLDocument("");
    page.head.remove();
    page.body.innerHTML = `<div data-testid="plugin-detail-i18n"><div id="card">${FORM}</div><div><div id="section"></div></div></div>`;
    const restore = hideBbSettingsForm(page.getElementById("section")!);
    expect(page.getElementById("bb-i18n-settings-form")?.parentElement).toBe(page.documentElement);
    restore();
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

  it("moves a search that reached bb's row before the section was mounted", async () => {
    const scrolled: Element[] = [];
    const scrollIntoView = vi.fn(function (this: Element) {
      scrolled.push(this);
    });
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { value: scrollIntoView, configurable: true });
    const label = SETTING_ANCHORS.userDictionary;
    // As bb 0.52 navigates from its settings search (react-router location state).
    window.history.replaceState({ usr: { settingsSearchAnchor: label }, key: "k", idx: 1 }, "");
    const { card, section } = detailsPage(FORM);
    const row = card.querySelector(`[data-settings-anchor="${label}"]`)!;
    row.classList.add("bb-search-flash");

    hideBbSettingsForm(section);
    const target = section.querySelector(`[data-settings-anchor="${label}"]`)!;
    expect(scrolled).toEqual([target]);
    expect(target.classList.contains("bb-search-flash")).toBe(true);
    expect(row.classList.contains("bb-search-flash")).toBe(false);
    // Once per mount, not on every later render of bb's rows.
    card.innerHTML = FORM;
    await flush();
    expect(card.querySelector(`[${RELEASED_ANCHOR}="${label}"]`)).not.toBeNull();
    expect(scrolled).toHaveLength(1);
  });

  it("hides nothing when bb's form and the section share one wrapper", () => {
    document.body.innerHTML = `
      <div data-testid="plugin-detail-i18n">
        <div id="wrapper">
          <div id="card">${FORM}</div>
          <div id="section"><div data-settings-anchor="${SETTING_ANCHORS.userDictionary}"></div></div>
        </div>
      </div>`;
    hideBbSettingsForm(document.getElementById("section")!);
    expect(hidden(document.getElementById("wrapper")!)).toBe(false);
    expect(document.querySelector(`[${RELEASED_ANCHOR}]`)).toBeNull();
  });

  it("does not move a search bb did not run: a back navigation keeps the anchor in its state", () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { value: scrollIntoView, configurable: true });
    window.history.replaceState({ usr: { settingsSearchAnchor: SETTING_ANCHORS.userDictionary } }, "");
    const { card, section } = detailsPage(FORM);
    hideBbSettingsForm(section);
    expect(hidden(card)).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("gives the anchors back when bb moves its form next to the section", async () => {
    const { card, section } = detailsPage(FORM);
    hideBbSettingsForm(section);
    expect(hidden(card)).toBe(true);
    const branch = section.parentElement!;
    const wrapper = document.createElement("div");
    branch.replaceWith(wrapper);
    wrapper.append(card, branch);
    await flush();
    expect(hidden(wrapper)).toBe(false);
    expect(document.querySelector(`[${RELEASED_ANCHOR}]`)).toBeNull();
  });
});
