import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { SMOKE_SCRIPT, plan, runArgs } from "./livecheck-docker.mjs";
import { LIVE_PORTS, buildReport, guardedPorts, newLocaleResult, newPopoverResult, noteScan, noteTitle, pageUrl, renderMarkdown } from "./livecheck-report.mjs";
import { PHONE_WIDTH, slug } from "./livecheck-screens.mjs";
import { STALE_MS, keepReason } from "./livecheck-cleanup.mjs";
import {
  ACTED,
  ANSWERING_PORT,
  COVERED,
  FAKE_PORT,
  GONE_PID,
  GUARD_ROUTE,
  GUARDED_PORT,
  LEFTOVERS,
  NO_PAGE_ROUTES,
  PHONE_SCREENS,
  POPOVER_OPENS,
  POPOVER_ROUTES,
  POPOVER_SKIPPED,
  PORT,
  REDIRECTS,
  SCORED,
  SCREEN,
  SESSIONS,
  SILENT_PORT,
  TOAST_SCREEN,
  WIDTHS,
  cleanupErrors,
  endErrors,
  fakePage,
  guardErrors,
  noPageErrors,
  plantSessions,
  popoverErrors,
  popoverPage,
  portTakenErrors,
  TOOLCHAIN_INSTALL,
  screenErrors,
  sessionErrors,
  sessionRemoved,
  shapeErrors,
} from "./livecheck-smoke.mjs";

// The reports below come from the same functions tools/livecheck.mjs writes
// report.json with, so the smoke's expectations follow the real shape.
const report = ({ problems = [], results = {}, routes = 1, toolchain, popovers } = {}) =>
  buildReport({ bbApp: "0.51.0", problems, routes, threadsPlanned: 0, threads: [], results, phoneWidth: PHONE_WIDTH, toolchain, popovers });

/** The popover pass of the screen scenario (the full pass, by default) with the toast of "Copy link" in each layout (#453). */
function screenPopovers(problems = []) {
  const desktop = newPopoverResult();
  noteScan(desktop, TOAST_SCREEN, { translated: 1, left: [], clipped: [] });
  desktop.opened.toast = 1;
  const phone = newPopoverResult();
  noteScan(phone, `${TOAST_SCREEN}@${PHONE_WIDTH}`, { translated: 1, left: [], clipped: [] });
  phone.opened.toast = 1;
  return { result: { ...desktop, compact: phone }, meta: { mode: "full", limits: null, problems } };
}

/** bb's plugin build toolchain as the check seeds it from the image (#425), taken by bb. */
const SEEDED = Object.freeze({
  seeded: true,
  name: "toolchain-0.28.2-4.3.0-4.3.0-4.3.0",
  from: "/opt/livecheck/toolchains/toolchain-0.28.2-4.3.0-4.3.0-4.3.0",
  target: "/tmp/bb-livecheck-x/data/plugins/toolchain-0.28.2-4.3.0-4.3.0-4.3.0",
  downloaded: false,
});

/** A language result with its phone result, as tools/livecheck.mjs collects it. */
const withPhone = (result, phone = newLocaleResult()) => ({ ...result, compact: phone });

const asRun = (json, code, files = []) => ({
  code,
  timedOut: false,
  files,
  report: JSON.parse(JSON.stringify(json)),
  markdown: renderMarkdown(json),
});

/** The window title of the smoke's screen, as the plugin translates it (#110). */
const TITLE = { state: "translated", title: "Darstellung · Einstellungen", english: "Appearance · Settings" };

function screenRun() {
  const result = newLocaleResult();
  noteScan(result, slug(SCREEN), { translated: 42, left: ["Hello"], clipped: [] });
  noteTitle(result, slug(SCREEN), TITLE);
  const phone = newLocaleResult();
  for (const name of [slug(SCREEN), ...PHONE_SCREENS]) {
    noteScan(phone, `${name}@${PHONE_WIDTH}`, { translated: 30, left: [], clipped: [] });
  }
  noteTitle(phone, `${slug(SCREEN)}@${PHONE_WIDTH}`, TITLE);
  const popovers = screenPopovers();
  return asRun(report({ results: { de: { ...withPhone(result, phone), popovers: popovers.result } }, toolchain: SEEDED, popovers: popovers.meta }), 0, [
    "de/settings_appearance.png",
    ...[slug(SCREEN), ...PHONE_SCREENS].map((name) => `de/${name}@${PHONE_WIDTH}.png`),
    "report.json",
    "report.md",
  ]);
}

const portTakenRun = () =>
  asRun(
    report({
      problems: [
        `aborted: Error: port ${PORT} or ${PORT + 1} is in use (a bb left over from an earlier run?); ` +
          "stop it or pass another --port     at startBb (file:///work/plugin/tools/livecheck.mjs:268:11)",
      ],
    }),
    1,
  );

function noPageRun() {
  const problems = [];
  for (const width of WIDTHS) {
    problems.push(`de blank@${width}: no translated label appeared`);
    problems.push(`de drop@${width}: Error: page.goto: net::ERR_EMPTY_RESPONSE at http://127.0.0.1:39890/drop`);
    problems.push(`de guide@${width}: the first-run guide (Projects) covers the screen`);
    problems.push(`de dialog@${width}: a dialog (Smoke notice) covers the screen`);
  }
  problems.push(`de drawer@${PHONE_WIDTH}: TimeoutError: locator.click: Timeout 5000ms exceeded.`);
  // The page after the dropped connection is scored (#85).
  const desktop = newLocaleResult();
  noteScan(desktop, "after", { translated: 1, left: [], clipped: [] });
  const phone = newLocaleResult();
  noteScan(phone, `after@${PHONE_WIDTH}`, { translated: 1, left: [], clipped: [] });
  const files = ["blank", "guide", "dialog", "after"].flatMap((name) => [`de/${name}.png`, `de/${name}@${PHONE_WIDTH}.png`]);
  return asRun(report({ problems, routes: 5, results: { de: withPhone(desktop, phone) } }), 1, files);
}

describe("shapeErrors", () => {
  it("takes a label in child elements cut by its height only, as a column header that wraps (#255)", () => {
    const run = screenRun();
    const wraps = { text: "Zu Bearb Von", english: "Assignee", width: 50, needed: 48, height: 14, neededHeight: 28, widthCut: false, screen: "plugins_github_github-columns" };
    run.report.locales.de.clippedNested = [wraps];
    expect(shapeErrors(run.report)).toEqual([]);
    delete wraps.widthCut;
    expect(shapeErrors(run.report)).toEqual([expect.stringContaining("clippedNested is not a list of labels")]);
  });

  it("accepts what tools/livecheck.mjs writes", () => {
    expect(shapeErrors(screenRun().report)).toEqual([]);
    expect(shapeErrors(portTakenRun().report)).toEqual([]);
    expect(shapeErrors(noPageRun().report)).toEqual([]);
  });

  it("checks the phone section like a language", () => {
    const broken = screenRun().report;
    broken.compact.locales.de.coverage = "75";
    expect(shapeErrors(broken)).toEqual(["compact.de: coverage is not a percentage"]);
    broken.compact = { locales: {} };
    expect(shapeErrors(broken)).toEqual(["compact is not a phone layout with a width and locales"]);
  });

  it("names what is wrong", () => {
    expect(shapeErrors(null)).toEqual(["report.json is not an object"]);
    expect(shapeErrors([])).toEqual(["report.json is not an object"]);
    const broken = screenRun().report;
    broken.complete = false;
    broken.locales.de.coverage = "75";
    delete broken.locales.de.clipped;
    expect(shapeErrors(broken)).toEqual([
      "complete does not match problems",
      "locales.de: coverage is not a percentage",
      "locales.de: clipped is not a list of labels",
    ]);
  });
});

describe("shapeErrors of clipped labels (#382)", () => {
  it("accepts a label's widths, and its heights with whether its width cuts it too", () => {
    const run = screenRun().report;
    run.locales.de.clipped = [
      { text: "Einstellungen", screen: "settings", width: 40, needed: 80 },
      { text: "Den Nutzer ausfragen.", screen: "extensions_skills", width: 461, needed: 461, height: 40, neededHeight: 60, widthCut: false },
    ];
    expect(shapeErrors(run)).toEqual([]);
    for (const broken of [
      { text: "Ordner", screen: "home", width: 20, needed: 30, height: 16, neededHeight: 32 },
      { text: "Ordner", screen: "home", width: 20, needed: 30, widthCut: true },
      { text: "Ordner", screen: "home", width: 20, needed: 30, height: 16, neededHeight: 32, widthCut: "yes" },
    ]) {
      run.locales.de.clipped = [broken];
      expect(shapeErrors(run), JSON.stringify(broken)).toEqual(["locales.de: clipped is not a list of labels"]);
    }
  });
});

describe("shapeErrors of clipped placeholders (#336)", () => {
  it("accepts an input's widths and a textarea's lines, and names a broken list", () => {
    const run = screenRun().report;
    run.compact.locales.de.clippedPlaceholders = [
      { text: "API-Schlüssel", english: "API key", screen: "settings_plugins_bb_harness-key@390", width: 19, needed: 105 },
      { text: "Antwort", english: "Answer", screen: "home@390", rows: 1, lines: 2 },
    ];
    expect(shapeErrors(run)).toEqual([]);
    run.compact.locales.de.clippedPlaceholders.push({ text: "Notiz", english: "Note", screen: "home@390", width: 10 });
    delete run.locales.de.clippedPlaceholders;
    expect(shapeErrors(run)).toEqual([
      "locales.de: clippedPlaceholders is not a list of placeholders",
      "compact.de: clippedPlaceholders is not a list of placeholders",
    ]);
  });
});

describe("screen scenario", () => {
  it("passes a complete run of the one screen", () => {
    expect(screenErrors(screenRun(), { locale: "de", bbApp: "0.51.0" })).toEqual([]);
  });

  it("fails a crash: exit code without a report", () => {
    const errors = screenErrors({ code: 1, timedOut: false, reportError: "missing" }, { locale: "de", bbApp: "0.51.0" });
    expect(errors).toEqual(["exit code 1, expected 0", "no readable report.json (missing)"]);
  });

  it("fails a run that did not finish", () => {
    const run = { ...screenRun(), timedOut: true, code: "SIGTERM" };
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual(["the check did not finish in time"]);
  });

  it("fails an incomplete run, a missing screenshot and the wrong version", () => {
    const run = screenRun();
    run.report.complete = false;
    run.report.problems = ["de settings_appearance@1100: no translated label appeared"];
    run.files = [];
    expect(screenErrors(run, { locale: "de", bbApp: "0.52.0" })).toEqual([
      // The problem went into report.json only, not into this report.md.
      "report.md does not list under Not checked: de settings_appearance@1100: no translated label appeared",
      expect.stringMatching(/^not complete/),
      "bbApp 0.51.0, expected 0.52.0",
      "report.md does not start with its heading",
      "no screenshot of the screen",
      "no phone screenshot of settings_appearance, drawer, drawer-usage, thread-menu",
    ]);
  });

  it("reports a report of the wrong shape instead of tripping over it", () => {
    const run = screenRun();
    run.report.locales.de.screens = {};
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "locales.de: screens is not a list of screens",
    ]);
  });

  it("fails a run that counted nothing", () => {
    const run = asRun(report({ results: { de: withPhone(newLocaleResult()) }, toolchain: SEEDED }), 0, ["de/settings_appearance.png"]);
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "screens are not just settings_appearance",
      "no translated label counted",
      'the window title is not counted as translated: {"checked":0,"translated":0,"english":[]}',
      "phone screens are not settings_appearance, drawer, drawer-usage, thread-menu",
      "no translated label counted on the phone",
      'the window title is not counted as translated on the phone: {"checked":0,"translated":0,"english":[]}',
      "no phone screenshot of settings_appearance, drawer, drawer-usage, thread-menu",
      'desktop: the toast after "Copy link" was not scored as translated (#453): null',
      'phone: the toast after "Copy link" was not scored as translated (#453): null',
    ]);
  });

  it("fails a run whose toast after \"Copy link\" was not scored, or had a problem (#453)", () => {
    const run = screenRun();
    run.report.popovers.locales.de.opened = {};
    run.report.popovers.compact.locales.de.screens = [];
    run.report.popovers.problems = ['de thread-menu@1500: no toast after "Copy link"'];
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      expect.stringMatching(/^desktop: the toast after "Copy link" was not scored as translated \(#453\)/),
      expect.stringMatching(/^phone: the toast after "Copy link" was not scored as translated \(#453\)/),
      'the "Copy link" step has problems: ["de thread-menu@1500: no toast after \\"Copy link\\""]',
    ]);
  });

  it("fails a run whose toast after \"Copy link\" kept English (#453)", () => {
    const run = screenRun();
    const [toast] = run.report.popovers.locales.de.screens;
    toast.english = 1;
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      expect.stringMatching(/^desktop: the toast after "Copy link" was not scored as translated \(#453\)/),
    ]);
  });

  it("fails a run whose window title was not counted as translated (#110)", () => {
    const english = screenRun();
    english.report.locales.de.titles = { checked: 1, translated: 0, english: [{ text: "Appearance · Settings", screens: ["settings_appearance"], covered: true }] };
    expect(screenErrors(english, { locale: "de", bbApp: "0.51.0" })).toEqual([
      'the window title is not counted as translated: {"checked":1,"translated":0,"english":[{"text":"Appearance · Settings","screens":["settings_appearance"],"covered":true}]}',
    ]);
    const none = screenRun();
    none.report.compact.locales.de.titles = { checked: 0, translated: 0, english: [] };
    expect(screenErrors(none, { locale: "de", bbApp: "0.51.0" })).toEqual([
      'the window title is not counted as translated on the phone: {"checked":0,"translated":0,"english":[]}',
    ]);
    const shapeless = screenRun();
    shapeless.report.locales.de.titles = { checked: 1, translated: 2, english: [] };
    expect(shapeErrors(shapeless.report)).toEqual(["locales.de: titles is not a count of window titles with those left English"]);
  });

  it("fails a run whose bb's plugin build toolchain was downloaded, by bb or by the check (#425)", () => {
    const taken = screenRun();
    expect(taken.report.toolchain).toEqual({ seeded: true, name: SEEDED.name, downloaded: false });
    const byBb = screenRun();
    byBb.report.toolchain.downloaded = true;
    expect(screenErrors(byBb, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "bb downloaded its plugin build toolchain although one was seeded",
    ]);
    const byCheck = { ...screenRun(), log: `[livecheck] ${TOOLCHAIN_INSTALL}esbuild@0.28.2 (try 1 of 3)\n` };
    expect(screenErrors(byCheck, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "the check installed bb's plugin build toolchain instead of taking the image's",
    ]);
    const none = screenRun();
    delete none.report.toolchain;
    expect(screenErrors(none, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "report.json does not say whether bb's plugin build toolchain was seeded",
    ]);
  });

  it("takes a bb whose toolchain code the seed does not know, and no other reason for no seed", () => {
    for (const reason of [
      "bb-app /usr/local/lib/node_modules/bb-app: its toolchain code (fingerprint 0123456789ab) is not the one the seed was checked against",
      "bb-app /usr/local/lib/node_modules/bb-app: its server has no plugin build toolchain code the seed knows",
      "bb-app /usr/local/lib/node_modules/bb-app: its server looks for the toolchain somewhere else than <data>/plugins",
    ]) {
      const unknown = screenRun();
      unknown.report.toolchain = { seeded: false, code: "unchecked-bb", reason, downloaded: true };
      expect(screenErrors(unknown, { locale: "de", bbApp: "0.51.0" })).toEqual([]);
    }
    const failed = screenRun();
    failed.report.toolchain = { seeded: false, code: "not-ready", reason: "bb's plugin build toolchain not installed (3 tries): npm install failed", downloaded: true };
    expect(screenErrors(failed, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "bb's plugin build toolchain was not seeded (not-ready): bb's plugin build toolchain not installed (3 tries): npm install failed",
    ]);
    const shapeless = screenRun();
    shapeless.report.toolchain = { seeded: "yes" };
    expect(shapeErrors(shapeless.report)).toEqual(["toolchain is not a seed with its name or the reason there is none"]);
  });

  it("fails a run without phone translations or phone screenshots", () => {
    const run = screenRun();
    run.report.compact.locales.de.translatedNodes = 0;
    run.files = run.files.filter((file) => !file.includes("@"));
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "no translated label counted on the phone",
      "no phone screenshot of settings_appearance, drawer, drawer-usage, thread-menu",
    ]);
  });

  it("fails a run whose phone menus counted nothing", () => {
    const run = screenRun();
    for (const entry of run.report.compact.locales.de.screens) {
      if (entry.screen !== `${slug(SCREEN)}@${PHONE_WIDTH}`) entry.translated = 0;
    }
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "no translated label counted on the phone: drawer@390, drawer-usage@390, thread-menu@390",
    ]);
  });

  it("fails a run without the phone layout", () => {
    const run = screenRun();
    delete run.report.compact;
    // Its pass's phone row too: else report.md has a row "de@390" there (#453).
    delete run.report.popovers.compact;
    run.markdown = renderMarkdown(run.report);
    expect(screenErrors(run, { locale: "de", bbApp: "0.51.0" })).toEqual([
      "phone screens are not settings_appearance, drawer, drawer-usage, thread-menu",
      "no translated label counted on the phone",
      "the window title is not counted as translated on the phone: undefined",
      "report.md has no row for de@390",
      'phone: the toast after "Copy link" was not scored as translated (#453): null',
    ]);
  });
});

describe("port-taken scenario", () => {
  it("passes a report whose only problem is the port", () => {
    expect(portTakenErrors(portTakenRun(), { port: PORT })).toEqual([]);
  });

  it("fails a crash instead of a report", () => {
    expect(portTakenErrors({ code: 1, timedOut: false, reportError: "missing" }, { port: PORT })).toEqual([
      "no readable report.json (missing)",
    ]);
  });

  it("fails when the check went on as if the port were free", () => {
    const run = asRun(report({ problems: ["aborted: bb exited during start (1)"] }), 1);
    expect(portTakenErrors(run, { port: PORT })).toEqual([
      expect.stringMatching(/^problems are not just the port in use/),
      "report.md does not list the port",
    ]);
  });
});

describe("no-page scenario", () => {
  it("has a blank page, two covered pages, a dropped connection and a page right after it", () => {
    expect(Object.keys(NO_PAGE_ROUTES).map(slug)).toEqual(["blank", "guide", "dialog", "drop", "after"]);
    expect(Object.keys(COVERED)).toEqual(["/guide", "/dialog"]);
    // Right after the dropped connection (#85).
    const routes = Object.keys(NO_PAGE_ROUTES);
    expect(routes.indexOf(SCORED)).toBe(routes.indexOf("/drop") + 1);
    expect(fakePage(SCORED, "Einstellungen")).toContain("<h1>Einstellungen</h1>");
    expect(fakePage(SCORED, "Einstellungen")).not.toMatch(/role="dialog"|aria-current/);
  });

  it("serves the covered pages with a translated label, the page the check reports as covered", () => {
    expect(fakePage("/drop", "Einstellungen")).toBeNull();
    expect(fakePage("/blank", "Einstellungen")).not.toContain("Einstellungen");
    const guide = fakePage("/guide", "Einstellungen & <Co>");
    expect(guide).toContain("<h1>Einstellungen &amp; &lt;Co&gt;</h1>");
    expect(guide).toContain('aria-current="step" aria-label="Projects"');
    expect(fakePage("/dialog", "Einstellungen")).toContain('<div role="dialog" aria-label="Smoke notice"><p>Einstellungen</p>');
  });

  it("passes one Not checked entry per page and window size", () => {
    expect(noPageErrors(noPageRun(), { locale: "de", visits: WIDTHS.length })).toEqual([]);
  });

  it("fails an abort instead of entries per page", () => {
    const run = asRun(report({ problems: ["aborted: TypeError: x is not a function"] }), 1);
    const errors = noPageErrors(run, { locale: "de", visits: WIDTHS.length });
    expect(errors).toContain("0 problems for de blank@1500:, expected 1");
    expect(errors).toContain("the check aborted");
  });

  it("fails a dropped connection reported as a page without translation", () => {
    const run = noPageRun();
    const json = { ...run.report, problems: run.report.problems.map((item) => item.replace(/drop@(\d+): .*/, "drop@$1: no translated label appeared")) };
    expect(noPageErrors(asRun(json, 1, run.files), { locale: "de", visits: WIDTHS.length })).toEqual([
      "drop@1500 is not reported as a failed navigation",
      "drop@1100 is not reported as a failed navigation",
      "drop@390 is not reported as a failed navigation",
    ]);
  });

  it("fails a report.md that does not list every problem under Not checked", () => {
    const run = noPageRun();
    run.markdown = run.markdown.replace(/\n- de drop@1100: [^\n]*/, "");
    expect(noPageErrors(run, { locale: "de", visits: WIDTHS.length })).toEqual([
      expect.stringMatching(/^report\.md does not list under Not checked: de drop@1100: /),
    ]);
  });

  it("fails a covered page that was scored instead of reported", () => {
    const run = noPageRun();
    run.report.problems = run.report.problems.filter((item) => !item.startsWith("de guide@"));
    run.report.compact.locales.de.screens = [{ screen: `guide@${PHONE_WIDTH}`, translated: 3, english: 0 }];
    run.report.compact.locales.de.translatedNodes = 3;
    expect(noPageErrors(run, { locale: "de", visits: WIDTHS.length })).toEqual([
      "0 problems for de guide@1500:, expected 1",
      "0 problems for de guide@1100:, expected 1",
      "0 problems for de guide@390:, expected 1",
      expect.stringMatching(/^10 problems, expected 13/),
      "guide@1500 is not reported as covered",
      "guide@1100 is not reported as covered",
      "guide@390 is not reported as covered",
      expect.stringMatching(/^the phone screens counted are not just after@390: /),
    ]);
  });

  it("fails a page that counted as checked", () => {
    const run = noPageRun();
    run.report.problems = run.report.problems.filter((item) => !item.startsWith("de drop@1100"));
    run.code = 1;
    expect(noPageErrors(run, { locale: "de", visits: WIDTHS.length })).toEqual([
      "0 problems for de drop@1100:, expected 1",
      expect.stringMatching(/^12 problems, expected 13/),
      "drop@1100 is not reported as a failed navigation",
    ]);
  });
});

/** A run of the `guard` scenario as it should end: the redirect fails at each width, the drawer finds no bb. */
function guardRun() {
  const problems = WIDTHS.map(
    (width) => `de hop@${width}: Error: page.goto: net::ERR_NAME_NOT_RESOLVED at http://127.0.0.1:${FAKE_PORT}/hop`,
  );
  problems.push(`de drawer@${PHONE_WIDTH}: no translated label appeared`);
  const run = asRun(report({ problems, results: { de: withPhone(newLocaleResult()) } }), 1);
  run.log = `[livecheck] kept the browser off http://127.0.0.1:${GUARDED_PORT}/ (net::ERR_NAME_NOT_RESOLVED)\n`;
  return run;
}

describe("no-page scenario: the page after a dropped connection (#85)", () => {
  it("fails when its navigation was interrupted by the error page of the one before", () => {
    const run = noPageRun();
    run.report.problems.push(
      'de after@1100: Error: page.goto: Navigation to "http://127.0.0.1:39890/after" is interrupted by another navigation to "chrome-error://chromewebdata/"',
    );
    run.markdown = renderMarkdown(run.report);
    expect(noPageErrors(run, { locale: "de", visits: WIDTHS.length })).toEqual([
      expect.stringMatching(/^14 problems, expected 13/),
      expect.stringMatching(/^after@1100, right after the dropped connection, was not checked: /),
    ]);
  });

  it("fails when it was not scored, or other pages were", () => {
    const run = noPageRun();
    run.report.locales.de.screens = [];
    run.report.locales.de.translatedNodes = 0;
    run.files = run.files.filter((file) => file !== "de/after@390.png");
    expect(noPageErrors(run, { locale: "de", visits: WIDTHS.length })).toEqual([
      "the screens counted are not just after: []",
      "no phone screenshot of after",
    ]);
    const more = noPageRun();
    more.report.compact.locales.de.screens.push({ screen: `blank@${PHONE_WIDTH}`, translated: 1, english: 0 });
    expect(noPageErrors(more, { locale: "de", visits: WIDTHS.length })).toEqual([expect.stringMatching(/^the phone screens counted are not just/)]);
  });

  it("fails when it was not opened at every window size: the one between desktop and phone keeps no screen of its own", () => {
    expect(WIDTHS).toHaveLength(3);
    expect(noPageErrors(noPageRun(), { locale: "de", visits: 2 })).toEqual([
      "/after was opened 2 times, expected once per window size (3)",
    ]);
    expect(noPageErrors(noPageRun(), { locale: "de", visits: 4 })).toEqual([
      "/after was opened 4 times, expected once per window size (3)",
    ]);
  });
});

describe("guard scenario (#346)", () => {
  it("redirects on the stand-in's own origin first, then to a stand-in port of the bb you work in", () => {
    expect(REDIRECTS[GUARD_ROUTE]).toBe("/redirect");
    expect(REDIRECTS["/redirect"]).toBe(`http://127.0.0.1:${GUARDED_PORT}/`);
    // A port of its own: never the bb you work in, nor another port of the smoke.
    expect(LIVE_PORTS).not.toContain(GUARDED_PORT);
    expect([PORT, PORT + 1, FAKE_PORT, ANSWERING_PORT, SILENT_PORT]).not.toContain(GUARDED_PORT);
    expect(guardedPorts(String(GUARDED_PORT))).toEqual([...LIVE_PORTS, GUARDED_PORT]);
    expect(pageUrl(`http://127.0.0.1:${FAKE_PORT}`, GUARD_ROUTE)).toBe(`http://127.0.0.1:${FAKE_PORT}/hop`);
  });

  it("passes when every window size was kept off the stand-in and nothing reached it", () => {
    expect(guardErrors(guardRun(), { locale: "de", hits: [] })).toEqual([]);
  });

  it("fails when anything reached the stand-in, or the log does not name it", () => {
    const run = guardRun();
    run.log = "";
    expect(guardErrors(run, { locale: "de", hits: ["/"] })).toEqual([
      "the browser reached the stand-in of the bb you work in: /",
      `the log does not say the browser was kept off http://127.0.0.1:${GUARDED_PORT}/`,
    ]);
  });

  it("fails a redirect that failed otherwise, or was followed", () => {
    const run = guardRun();
    run.report.problems[1] = run.report.problems[1].replace("ERR_NAME_NOT_RESOLVED", "ERR_CONNECTION_REFUSED");
    run.markdown = renderMarkdown(run.report);
    expect(guardErrors(run, { locale: "de" })).toEqual([expect.stringMatching(/^hop@1100 is not reported as kept off the stand-in/)]);
    const followed = guardRun();
    followed.report.problems = followed.report.problems.filter((item) => !item.startsWith("de hop@390"));
    followed.markdown = renderMarkdown(followed.report);
    expect(guardErrors(followed, { locale: "de" })).toEqual([
      expect.stringMatching(/^hop@390 is not reported as kept off the stand-in/),
      expect.stringMatching(/^3 problems, expected one per window size/),
    ]);
  });

  it("fails a crash instead of a report", () => {
    const run = { code: 1, timedOut: false, files: [], reportError: "missing", log: guardRun().log };
    expect(guardErrors(run, { locale: "de" })).toEqual(["no readable report.json (missing)"]);
  });
});

describe("the container run", () => {
  it("tells the entrypoint to run the smoke, behind the same isolation", () => {
    const planned = plan(["--locale", "de", "--out", "/tmp/smoke"], { meta: { bbApp: "0.51.0" } });
    const args = runArgs(planned, { uid: 1, gid: 1, block: ["10.0.0.1"], name: "x", script: SMOKE_SCRIPT });
    expect(args).toContain(`LIVECHECK_SCRIPT=${SMOKE_SCRIPT}`);
    expect(args).toContain("NET_ADMIN");
    expect(runArgs(planned, { uid: 1, gid: 1, block: [], name: "x" }).join(" ")).not.toContain("LIVECHECK_SCRIPT");
  });
});

describe("leftovers of the check", () => {
  const planted = Object.fromEntries(Object.keys(LEFTOVERS).map((name) => [name, `/tmp/bb-livecheck-${name.padEnd(6, "x").slice(0, 6)}`]));
  const stays = Object.entries(LEFTOVERS)
    .filter(([, { removed }]) => !removed)
    .map(([name]) => planted[name]);

  it("plants what the sweep must remove and what it must leave, by its own rule", () => {
    const now = Date.now();
    for (const [name, { age, marker, busy, foreign, removed }] of Object.entries(LEFTOVERS)) {
      const facts = {
        changed: now - age,
        users: busy ? [4242] : [],
        runs: [],
        answers: marker === "answering",
        ours: !foreign,
      };
      expect(keepReason(facts, { now }) === null, name).toBe(removed);
    }
    expect(Object.values(LEFTOVERS).filter(({ removed }) => removed)).toHaveLength(2);
    expect(LEFTOVERS.fresh.age).toBeLessThan(STALE_MS);
    expect(GONE_PID).toBeGreaterThan(2 ** 22);
    expect([ANSWERING_PORT, SILENT_PORT]).not.toContain(PORT);
  });

  it("passes when the sweep did its part and the check left nothing", () => {
    expect(cleanupErrors({ left: stays, planted })).toEqual([]);
    expect(cleanupErrors({ left: [] })).toEqual([]);
  });

  it("names a planted leftover the sweep got wrong", () => {
    expect(cleanupErrors({ left: [...stays, planted.stale], planted })).toEqual([
      `the planted leftover "stale" was not removed: ${planted.stale}`,
    ]);
    expect(cleanupErrors({ left: stays.filter((path) => path !== planted.busy), planted })).toEqual([
      `the planted leftover "busy" was removed: ${planted.busy}`,
    ]);
  });

  it("names a directory the check left behind, not one that was there before", () => {
    const own = "/tmp/bb-livecheck-Own001";
    const earlier = "/tmp/bb-livecheck-Old001";
    expect(cleanupErrors({ left: [earlier, own], before: [earlier] })).toEqual([`the check left ${own} behind`]);
    expect(cleanupErrors({ left: [...stays, own], planted })).toEqual([`the check left ${own} behind`]);
  });
});

describe("agent sessions of the check (#341)", () => {
  it("plants one run whose sessions its end removes, a person's and a guardian's beside them, and an earlier run's", () => {
    expect(Object.entries(SESSIONS).filter(([, { own }]) => own).map(([name]) => name)).toEqual(["own"]);
    expect(SESSIONS.own).toMatchObject({ stranger: true, child: true });
  });

  it("knows which planted file goes: only the run's own sessions, only at its normal end", () => {
    const kinds = ["claude", "codex", "child", "stranger", "project", "memory", "cache"];
    const removed = (name, ended) => kinds.map((kind) => sessionRemoved(name, kind, { ended }));
    expect(removed("own", true)).toEqual([true, true, false, false, false, false, false]);
    expect(removed("own", false)).toEqual(kinds.map(() => false));
    expect(removed("earlier", true)).toEqual(kinds.map(() => false));
    expect(removed("bb-app-0.0.1", true)).toEqual(kinds.map(() => false));
  });

  it("passes when exactly those went and the rest is as planted, and names each that went wrong", () => {
    const planted = [
      { name: "own", kind: "claude", path: "/c/own.jsonl", content: "a" },
      { name: "own", kind: "project", path: "/c", content: null },
      { name: "own", kind: "stranger", path: "/c/stranger.jsonl", content: "b" },
      { name: "earlier", kind: "codex", path: "/x/earlier.jsonl", content: "c" },
      { name: "bb-app-0.0.1", kind: "cache", path: "/k/package.json", content: "d" },
    ];
    const as = (files) => (path) => (path in files ? files[path] : null);
    const all = { "/c/own.jsonl": "a", "/c": "", "/c/stranger.jsonl": "b", "/x/earlier.jsonl": "c", "/k/package.json": "d" };
    const { "/c/own.jsonl": _, ...ended } = all;
    expect(sessionErrors(planted, as(all))).toEqual([]);
    expect(sessionErrors(planted, as(ended), { ended: true })).toEqual([]);
    expect(sessionErrors(planted, as(ended))).toEqual(['the planted claude of "own" was removed: /c/own.jsonl']);
    expect(sessionErrors(planted, as({ ...all, "/x/earlier.jsonl": "changed" }), { ended: true })).toEqual([
      'the planted claude of "own" was not removed: /c/own.jsonl',
      'the planted codex of "earlier" changed: /x/earlier.jsonl',
    ]);
    expect(sessionErrors(planted, as({ "/x/earlier.jsonl": "c" }), { ended: true })).toEqual([
      'the planted project of "own" was removed: /c',
      'the planted stranger of "own" was removed: /c/stranger.jsonl',
      'the planted cache of "bb-app-0.0.1" was removed: /k/package.json',
    ]);
    // What cannot be read is no removal.
    const denied = (path) => {
      if (path === "/c/stranger.jsonl") throw Object.assign(new Error("denied"), { code: "EACCES" });
      return as(all)(path);
    };
    expect(sessionErrors(planted, denied)).toEqual(['the planted stranger of "own" could not be read (EACCES): /c/stranger.jsonl']);
  });

  it.skipIf(process.getuid?.() === undefined)("plants sessions the check's end treats as the smoke expects", () => {
    // In a temp directory of its own: the runs' directories are named there.
    const temp = realpathSync(mkdtempSync(join(tmpdir(), "smoke-test-")));
    const was = process.env.TMPDIR;
    process.env.TMPDIR = temp;
    let sessions = null;
    try {
      sessions = plantSessions();
      expect(sessionErrors(sessions.planted, sessions.read)).toEqual([]);
      expect(endErrors(sessions)).toEqual([]);
      // Run again, nothing is as the end expects any more: it says so.
      expect(endErrors(sessions).join("\n")).toMatch(/at the end the run logged/);
    } finally {
      sessions?.remove();
      rmSync(temp, { recursive: true, force: true });
      if (was === undefined) delete process.env.TMPDIR;
      else process.env.TMPDIR = was;
    }
  });

  it("fails an end that removes with --keep, or more than the run's own", () => {
    const sessions = { own: { threads: [] }, env: {}, planted: [{ name: "own", kind: "stranger", path: "/s", content: "x" }] };
    const files = { "/s": "x" };
    sessions.read = (path) => files[path] ?? null;
    const greedy = (run, { stay, log }) => {
      delete files["/s"];
      log(stay ? "the agent sessions of this run stay: --keep" : "removed the agent sessions of this run: 1 of Claude Code and 1 of Codex (0.0 MB)");
    };
    expect(endErrors(sessions, greedy)).toEqual([
      'with --keep the planted stranger of "own" was removed: /s',
      'at the end the planted stranger of "own" was removed: /s',
    ]);
  });
});

// ---------------------------------------------------------------------------
// The popovers scenario (#132)
// ---------------------------------------------------------------------------

/** A run of the `popovers` scenario as it should end, with what the stand-in was told it opened. */
function popoversRun() {
  const routes = Object.values(POPOVER_ROUTES).map(slug);
  const desktop = newLocaleResult();
  const phone = newLocaleResult();
  for (const name of routes) {
    noteScan(desktop, name, { translated: 1, left: [], clipped: [] });
    noteScan(phone, `${name}@${PHONE_WIDTH}`, { translated: 1, left: [], clipped: [] });
  }
  const pass = (suffix, desktopOnly) => {
    const result = newPopoverResult();
    for (const name of ["more", "more-2", "7", "8"]) {
      noteScan(result, `popovers~menu-${name}${suffix}`, { translated: 1, left: ["Nord"], clipped: [], nested: [], placeholders: [] });
    }
    noteScan(result, `stubborn~menu-1${suffix}`, { translated: 1, left: ["Nord"], clipped: [], nested: [], placeholders: [] });
    if (desktopOnly) {
      noteScan(result, "popovers~titles", { translated: 0, left: ["Open the settings"], clipped: [], nested: [], placeholders: [] });
      noteScan(result, "popovers~tooltip-14", { translated: 1, left: [], clipped: [], nested: [], placeholders: [] });
      noteScan(result, "stubborn_context~context-1", { translated: 1, left: ["Nord"], clipped: [], nested: [], placeholders: [] });
    }
    result.opened = { menu: 5, ...(desktopOnly ? { tooltip: 1, title: 1, context: 1 } : {}) };
    result.skipped = { ...POPOVER_SKIPPED };
    return result;
  };
  const json = buildReport({
    bbApp: "0.51.0",
    problems: [`de drawer@${PHONE_WIDTH}: no translated label appeared`],
    routes: routes.length,
    threadsPlanned: 0,
    threads: [],
    results: { de: { ...withPhone(desktop, phone), popovers: { ...pass("", true), compact: pass(`@${PHONE_WIDTH}`, false) } } },
    phoneWidth: PHONE_WIDTH,
    popovers: {
      mode: "sample",
      limits: {},
      problems: [
        "de stubborn~menu-1@1500: the popup did not close; the route is opened again",
        `de stubborn~menu-1@${PHONE_WIDTH}: the popup did not close; the route is opened again`,
        "de stubborn_context~context-1@1500: the popup did not close; the route is opened again",
      ],
    },
  });
  const opened = [
    ...[...POPOVER_OPENS, "context"].map((name) => ({ name, width: 1500 })),
    ...POPOVER_OPENS.map((name) => ({ name, width: PHONE_WIDTH })),
  ];
  return { run: asRun(json, 1), opened };
}

describe("popovers scenario (#132)", () => {
  it("serves pages with what the pass must open and leave closed", () => {
    const words = { more: "Mehr", settings: "Einstellungen", dark: "Dunkel" };
    const page = popoverPage(POPOVER_ROUTES.page, words);
    expect(page).toContain('aria-label="Mehr" data-menu="side"');
    expect(page).toContain('<button form="outside" aria-haspopup="menu">Filter</button>');
    expect(page).toContain('type="reset"');
    expect(page).toContain('aria-pressed="false"');
    expect(page).toContain(`<a href="${ACTED}?link" aria-haspopup="menu">`);
    expect(page).toContain('<button data-acts-on-click="nested"><span aria-haspopup="menu">Nested</span></button>');
    expect(page).toContain('<div role="menuitem" data-acts-on-click="item"><span aria-haspopup="menu">Inner</span></div>');
    expect(page).toContain('<select aria-haspopup="listbox" size="3">');
    expect(page).toContain('data-hover-menu="later" data-acts-on-click="later"');
    expect(popoverPage(POPOVER_ROUTES.context, words)).toContain("data-context");
    expect(popoverPage("/", words)).toBeNull();
  });

  it("passes the run that opened exactly what it should and acted on nothing", () => {
    const { run, opened } = popoversRun();
    expect(popoverErrors(run, { locale: "de", acted: [], opened })).toEqual([]);
  });

  it("fails a run that opened a menu past the limit, even one numbered in the report (review of #450)", () => {
    const { run, opened } = popoversRun();
    const swapped = opened.map((item) => (item.name === "alpha" && item.width === 1500 ? { ...item, name: "gamma" } : item));
    expect(popoverErrors(run, { locale: "de", acted: [], opened: swapped })).toEqual([
      expect.stringMatching(/^at 1500px the pass opened .*"gamma"/),
    ]);
  });

  it("fails a run that acted, a problem of the run beyond the stand-in's drawer, a screen not scored", () => {
    const { run, opened } = popoversRun();
    run.report.problems.push("de popovers@1500: the first-run guide covers the screen");
    run.markdown = renderMarkdown(run.report);
    run.report.locales.de.screens = run.report.locales.de.screens.slice(1);
    const errors = popoverErrors(run, { locale: "de", acted: ["/acted?reset"], opened });
    expect(errors).toContain("the pass acted on the page: /acted?reset");
    expect(errors.some((item) => item.startsWith("the run's problems are not just the stand-in's drawer"))).toBe(true);
    expect(errors.some((item) => item.startsWith("the screens scored are not "))).toBe(true);
  });

  it("fails a menu scored with the page behind it, and a tooltip that was counted but not scored (review of #450)", () => {
    const { run, opened } = popoversRun();
    const screens = run.report.popovers.locales.de.screens;
    Object.assign(screens.find(({ screen }) => screen === "popovers~menu-7"), { translated: 8, english: 12 });
    run.report.popovers.locales.de.screens = screens.filter(({ screen }) => !screen.includes("~tooltip-"));
    const errors = popoverErrors(run, { locale: "de", acted: [], opened });
    expect(errors.some((item) => item.startsWith("desktop: a menu of the page was not scored as its two items"))).toBe(true);
    expect(errors.some((item) => item.startsWith("desktop: the tooltip was not scored"))).toBe(true);
  });

  it("fails a stubborn context menu that was not reported, and a skip that changed", () => {
    const { run, opened } = popoversRun();
    run.report.popovers.problems = run.report.popovers.problems.slice(0, 2);
    run.report.popovers.locales.de.skipped = { ...POPOVER_SKIPPED, reset: 0, toggle: 0 };
    const errors = popoverErrors(run, { locale: "de", acted: [], opened });
    expect(errors.some((item) => item.startsWith("the stubborn context menu is not one problem"))).toBe(true);
    expect(errors.some((item) => item.startsWith("desktop: left closed"))).toBe(true);
  });
});
