#!/usr/bin/env node
/**
 * Checks the translation on a real bb: coverage, clipped labels, screenshots.
 *
 * By default it starts a throwaway bb of the given version on its own port and
 * data directory, installs the plugin from this checkout, clicks through the
 * first-run guide (without importing any project), creates a demo project with
 * a few agent threads, and then, for every language, opens bb's routes and the
 * thread screens in a headless Chrome. It never touches the bb you work in
 * (#346): ports 38886 and 38887 are refused for --port, its next port and
 * --base; every bb command gets a data directory of the run's own, so the
 * CLI never reads the user's bb config (with --base an empty `cli/` in the
 * run's temp directory, and the port after --base's as its host daemon's);
 * Chrome cannot reach either port at any address, by a redirect neither
 * (`browserArgs` of tools/livecheck-report.mjs; LIVECHECK_BLOCK_PORTS adds
 * ports, for the smoke); no more can the bb CLI, the throwaway bb, npm or
 * this process, which are Node programs (tools/livecheck-netguard.cjs,
 * preloaded into each by `guardEnv`, which `cliEnv` applies); and a route
 * that leaves the bb's origin is refused.
 *
 * Every language is checked at desktop widths and in the compact phone layout
 * of the bb mobile apps (390×844, touch), where it also opens the sidebar
 * drawer and the long-press menu of a thread row. The phone numbers are
 * reported apart (`compact` in report.json, `<code>@390` in report.md).
 *
 * The window title of each route's screen is read as well (#110): counted
 * apart from the labels (`titles` of a layout in report.json), translated
 * or left English by the language's title entries at the screen's address;
 * a thread's title is not counted, and on the screen of a thread the check
 * knows it must be the thread's own title (#106).
 *
 * The sidebar's usage panel (#206) is opened on the home screen at desktop
 * widths (`home-usage`) and in the phone's drawer (`drawer-usage`), each
 * scored inside the panel only (USAGE_PANEL of tools/livecheck-screens.mjs).
 * The screenshots mask the names of a provider's accounts. The name of a
 * usage location in a picker labelled by bb as one ("Usage machine: <name>",
 * "Usage source") is not scored on any screen (#443, `usageNameMatcher`).
 *
 * Before the screens the throwaway bb gets what the settings of two
 * experiments need (EXPERIMENTS in tools/livecheck-screens.mjs, #328): the
 * bb harness experiment, the Account Pooler plugin and a token of the
 * pool for its machine. On their routes the check does more than look
 * (ROUTE_STEPS): it opens Account Pooler's "Advanced" section before
 * scoring the page and expects the threshold and the token's row there,
 * opens the single-select menus of both pages (each menu a screen of its
 * own, `<screen>-<name>`), picks each option once to check the trigger's
 * fixed width for clipped labels, picks the option selected before again and
 * reloads the page to see it back, and opens the API key form of bb
 * harness's first provider that takes a key (nothing is saved). For the
 * plugin pages of #363 it also turns on the MCP connections experiment and
 * the Workflows and Agent Annotations plugins; there only a plugin's details
 * are the screen (the catalog beside them is `/extensions/plugins`), in the
 * phone layout too, where they open as a dialog, and every "Show full
 * description" is opened first. On a bb given with --base no experiment is
 * turned on, no pool token is minted and no option is picked; its agent
 * threads and dialogs (and the plugins they enable) still run there unless
 * --no-threads.
 *
 * With agent threads, after every screen of every language, it opens bb's
 * dialogs and menus in each language (tools/livecheck-dialogs.mjs): thread
 * delete and archive dialogs, the same for two threads, the Monaco editor's
 * prompts, and the cards of agents that wait for an approval or an answer.
 * They are reported apart too (`dialogs` in report.json, "Dialogs (local run
 * only)" in report.md, screenshots <locale>/dialog-*.png) and never reach
 * the coverage of the screens or the CI gate.
 *
 * Every description of the plugin catalog (#448): on `/extensions/plugins`
 * and its installed view, in each layout, each of bb's marketplace
 * descriptions of the snapshot goes into a hidden copy of a card's
 * description, one card per width the screen shows; one cut there where
 * bb's English is not counts as a clipped label in child elements
 * (`<route>-descriptions`, `catalogDescriptionClips`), so a description
 * on a card no screen shows is measured too.
 *
 * The queue's screens (#393): on its throwaway bb the check queues two
 * messages on a placeholder thread of its own, scheduled two hours on, and
 * checks the queue folded (`queue`) and open (`queue-open`), each scored
 * inside the queue only, in both layouts; then it measures each of bb's
 * statuses of a waiting message in the first row (`queue-statuses`, a
 * status cut where bb's English fits counts as a clipped label). Without
 * routes on the command line, or with the word `queue` among them.
 *
 * The GitHub plugin's screens (#255, tools/livecheck-github.mjs): on its
 * throwaway bb the check installs the plugin and serves it a fixture
 * through a stand-in for `gh` (first on the bb's PATH, and on its login
 * shell's, `makeStandIns`; no bb starts unless it is the gh bb would run,
 * `verifyStandIns`; no plugin where this machine has a gh the plugin would
 * fall back to), which never reaches GitHub, refuses every call but the
 * reads it knows and fails the run on one it did not expect; the Issues
 * and Pull requests tabs and an issue's page are routes then
 * (GITHUB_ROUTES, last; at 1100 px the issues' list alone), and
 * from the first of them on the browser's requests to GitHub (avatars) are
 * answered by the check. Without routes on the command line, or with the
 * word `github` or a route of the plugin's panel among them; never on a bb
 * given with --base.
 *
 * The one action the check takes (#453, TOAST_STEP of
 * tools/livecheck-popovers.mjs), on its throwaway bb with the popover
 * pass: "Copy link" of a thread's menu (the one item whose English is
 * that, `markStepItem`), once at desktop width (on the home screen once
 * its pass is done) and once on the phone, with the page's
 * clipboard the check's stand-in until the page goes; bb's toast after it
 * is scored like a popover.
 *
 * Usage:
 *   node tools/livecheck.mjs [options] [route…] [queue] [github]
 *
 *   --locale <l,l>       languages to check (default: every dictionary in
 *                        src/dictionaries/); CI runs one language per job
 *   --bb-version <v>     bb-app version to run (default: dict/source/meta.json)
 *   --bb-app <dir>       use this unpacked bb-app package instead of npm
 *   --base <url>         use an already running TEST bb; nothing is started
 *   --port <n>           server port of the throwaway bb (default 39886; the
 *                        host daemon gets the next one)
 *   --out <dir>          report directory (default: livecheck-report)
 *   --no-threads         skip the agent threads and the dialogs (no provider
 *                        login needed)
 *   --shots <dir>        also write the screenshot of each language to <dir>
 *                        (marketplace gallery and the README's Screenshots)
 *   --keep               leave the throwaway bb running and keep its
 *                        directory (data, bb.log, demo repository); the run
 *                        prints how to stop the bb and remove the directory
 *   --popovers <mode>    the popover pass (#132, tools/livecheck-popovers.mjs):
 *                        full (default), sample (fewer per screen and
 *                        layout) or off
 *
 * Without --keep the throwaway bb's directory (`bb-livecheck-XXXXXX` in the
 * temp directory) goes at the end of the run: after a success, a failure or
 * a signal (SIGINT, SIGTERM, SIGHUP), once bb and what is left of this run's
 * processes are stopped. It stays, with the reason in the log, while a
 * process that is not this run's uses it (an editor, a shell) or bb does not
 * stop. On a signal --keep still stops bb and keeps the directory. First,
 * every run removes what earlier runs left there, the ones that were killed
 * or kept: a directory the live check made, unchanged for a day, that no
 * process uses and whose bb no longer answers (tools/livecheck-cleanup.mjs).
 * With --base the demo repository of the agent threads stays: that bb's
 * project "demo" points there.
 *
 * The demo agents keep their sessions in the home directory (Claude Code in
 * ~/.claude/projects, Codex in ~/.codex/sessions; CLAUDE_CONFIG_DIR and
 * CODEX_HOME move them). Before it stops its bb, a run reads the session
 * ids bb names for the agent threads it created, and keeps them in memory;
 * once its bb has stopped and its directory is gone, the files of those
 * sessions go, each only while it records that session and the run's demo
 * repository alone. Nothing goes with --keep or --base, after a signal, or
 * when the session of a thread is not known; no run looks at another's.
 * Before a run, the bb-app caches of versions that no worktree of this
 * repository checks, unused for 7 days, go as well (tools/livecheck-home.mjs).
 *
 * Output in --out: report.md (summary for a pull request), report.json (every
 * English string left and every clipped label, with the screen it was on) and
 * <locale>/*.png screenshots (phone screens as <screen>@390.png). The
 * translated placeholders of empty fields that get cut where the English
 * would not are reported apart (`clippedPlaceholders`, "clipped
 * placeholders" in report.md, #336); the CI gate does not count them yet.
 *
 * Exit code 0: every screen and scenario was checked. 1: something could not
 * be checked (a screen did not load, translation did not start, the
 * first-run guide or a dialog covered a screen, a thread failed); the report
 * is still written and lists the problems. A covered screen is not scored.
 * 1 also when the report itself cannot be written (a full disk): the log
 * says so. 130, 143 or 129 after SIGINT, SIGTERM or SIGHUP.
 *
 * Before the throwaway bb starts, its data directory gets bb's plugin build
 * toolchain (esbuild and Tailwind at the versions that bb pins), kept in
 * the cache beside bb-app, so that `bb plugin install` downloads nothing
 * (#425, tools/livecheck-toolchain.mjs). A bb whose toolchain code is not
 * the one checked gets none and downloads its own, as before; the log says
 * which, and report.json too (`toolchain`).
 *
 * Needs `playwright-core` (a dev dependency), Google Chrome (or CHROME_PATH),
 * npm for downloading bb-app and the toolchain (once per version, three
 * tries), and for the threads: Claude Code and Codex
 * logged in for the current user. Agent threads run in a demo repository in a
 * temp directory. Chrome and the bb server need a real network stack, so run it
 * outside a command sandbox.
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { chromium } from "playwright-core";

import {
  RUN_ENV,
  WORK_PREFIX,
  answers,
  dirId,
  environOf,
  familyOf,
  groupAlive,
  listProcesses,
  removeDir,
  shellQuote,
  signalsHandled,
  startOf,
  stopRun,
  sweep,
  writeMarker,
} from "./livecheck-cleanup.mjs";
import {
  browserArgs,
  buildReport,
  cliEnv,
  guardEnv,
  commandFailure,
  coverage,
  guardedPorts,
  newLocaleResult,
  newPopoverResult,
  POPOVER_NOT_OPENED,
  noteClipped,
  noteNested,
  notePlaceholders,
  noteScan,
  noteTitle,
  pageUrl,
  portOf,
  registryLocales,
  renderMarkdown,
  resolveTarget,
  selectLocales,
} from "./livecheck-report.mjs";
import {
  DIALOG_SCREENS,
  DIALOG_VIEWPORT,
  EDITOR_FILES,
  FIXTURE_THREADS,
  AGENT_TEXT_PLACES,
  agentTexts,
  approvalThread,
  checkDialogs,
  coverOf,
  markAgentText,
  pendingInteractions,
  resolveCommand,
} from "./livecheck-dialogs.mjs";
import {
  COLUMN_GAP_PX,
  EXPERIMENTS,
  LAYOUTS,
  OPEN_MENUS,
  QUEUE_SCREEN_STEPS,
  QUEUE_STATUSES,
  checksGithub,
  checksQueue,
  queuedStatusClips,
  catalogDescriptionClips,
  catalogDescriptions,
  columnHeaderClips,
  exactText,
  menuItems,
  readSelect,
  spellingsOf,
  strayDescriptions,
  thirdPartyScript,
  thirdPartyTexts,
  unclippedIn,
  coveringOverlay,
  overlaysFor,
  PHONE_WIDTH,
  PLACEHOLDER_FIELDS,
  USAGE_PANEL,
  pageScript,
  routeSteps,
  scanPage,
  screenRoutes,
  cssString,
  slug,
  pageInputs,
  countsAsEnglish,
  titleRules,
  titleVerdict,
  usageInputs,
  usageNameInputs,
  usagePanelState,
} from "./livecheck-screens.mjs";
import {
  ITEM_MARK,
  POPOVER_LIMITS,
  POPOVER_MODES,
  POPOVER_TRIGGERS,
  POPUPS,
  POPUP_MARK,
  SEEN_MARK as POPUP_SEEN_MARK,
  STEP_MARK,
  SUBMENU_MARK,
  TOAST_STEP,
  TOASTS,
  TOOLTIPS,
  TOOLTIP_TRIGGERS,
  TRIGGER_MARK,
  clearMarks,
  clipboardStandIn,
  copiedLinkProblem,
  copiedTexts,
  englishByText,
  englishOf,
  findPopup,
  findToast,
  labelSlug,
  listTriggers,
  markPopups,
  markStepItem,
  planTriggers,
  popoverScreen,
  popupKind,
  popupOpen,
  quietTooltipCopy,
  recordLabels,
  sameDocument,
  sameTrigger,
  skipReason,
  skipTexts,
  submenuItems,
  titleTexts,
} from "./livecheck-popovers.mjs";
import { domSource, engineSource, queuedSource } from "./livecheck-engine.mjs";
import {
  GITHUB_ITEMS,
  GITHUB_REPO,
  GITHUB_ROUTES,
  callsVerdict,
  cliStandInEnv,
  githubRequest,
  githubPath,
  githubRoute,
  githubUrl,
  makeStandIns,
  readCalls,
  standInEnv,
  verifyStandIns,
} from "./livecheck-github.mjs";
import {
  BB_VERSION,
  appCache,
  demoDirs,
  markAppUsed,
  parseWorktrees,
  pruneBbApps,
  removeRunSessions,
  threadSessions,
  withAppLock,
  worktreeVersions,
} from "./livecheck-home.mjs";
import { downloadedItself, seed as seedToolchain } from "./livecheck-toolchain.mjs";

const { guardNet } = createRequire(import.meta.url)("./livecheck-netguard.cjs");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    locale: { type: "string" },
    "bb-version": { type: "string" },
    "bb-app": { type: "string" },
    base: { type: "string" },
    port: { type: "string", default: "39886" },
    out: { type: "string", default: "livecheck-report" },
    "no-threads": { type: "boolean", default: false },
    shots: { type: "string" },
    keep: { type: "boolean", default: false },
    popovers: { type: "string", default: "full" },
  },
});

if (!POPOVER_MODES.includes(values.popovers)) {
  console.error(`[livecheck] invalid --popovers: ${values.popovers} (${POPOVER_MODES.join(", ")})`);
  process.exit(2);
}
/** The popover pass (#132): its limits, or null without one (`--popovers off`). */
const POPOVERS = values.popovers === "off" ? null : { mode: values.popovers, limits: POPOVER_LIMITS[values.popovers] };

const target = resolveTarget(values);
const { port } = target;
/** --base: the bb is not this run's, and the demo repository it gets stays its. */
const external = Boolean(target.base);
let { base } = target;
/**
 * The ports no part of a run can reach (#346): the bb you work in, and the
 * smoke's stand-in for it (LIVECHECK_BLOCK_PORTS). Kept off the browser
 * (`browserArgs`), every bb process of the run (`cliEnv`), and this one.
 */
const GUARDED = guardedPorts(process.env.LIVECHECK_BLOCK_PORTS);
guardNet(GUARDED);

const {
  ACCOUNT_NAME_SELECTOR,
  USAGE_WINDOW_LEFT_SELECTOR,
  USAGE_WINDOW_NAME_SELECTOR,
  USAGE_PANEL_PICKER_SELECTOR,
  USAGE_PICKER_BUTTON_NAME_SELECTOR,
  USAGE_PICKER_ITEM_NAME_SELECTOR,
  USAGE_SOURCE_BUTTON_NAME_SELECTOR,
  ATTRIBUTE_PROTECTED_SELECTOR,
  PROTECTED_BESIDES_QUEUED_ROW,
  PROTECTED_SELECTOR,
  TRAILING_PUNCTUATION,
  TRANSLATE_NO,
  TRANSLATE_YES,
  USER_CONTENT_SELECTOR,
  scanLimit,
  translateValue,
} = await import(
  pathToFileURL(join(root, "src", "translate.ts")).href
);

// How the engine tells and joins a work summary of several concepts (#280),
// and the engine itself, for the page: it reads bb's English of one.
const { compilePatterns, workSummaryRules } = await import(pathToFileURL(join(root, "src", "patterns.ts")).href);
// The texts of the usage panel's window buttons bb shortens (#193, #206).
const { USAGE_LEFT_TEXTS, USAGE_NAME_TEXTS } = await import(pathToFileURL(join(root, "src", "usage-panel.ts")).href);
// A language's window title entries, compiled as the plugin compiles them (#110).
const { compileTitles, TITLE_PATTERN_OPTIONS } = await import(pathToFileURL(join(root, "src", "titles.ts")).href);
// bb's strings, which tell a template's leading label (src/engine.ts `patternsFor`).
const { BB_STRINGS } = await import(pathToFileURL(join(root, "src", "dictionaries", "bb-strings.ts")).href);
// What a third party's plugin is, as the plugin reads it (#391).
const { thirdPartyDescriptions } = await import(pathToFileURL(join(root, "src", "plugin-names.ts")).href);
const engine = engineSource(root);
/** bb's English strings: a popover is named by its trigger's label only when it is one (`publicLabel`). */
const BB_LABELS = new Set(BB_STRINGS);
// Where the plugin leaves a text as written, as it reads it: bb's status in
// a queued message's protected row is translated (#352).
const protection = { source: queuedSource(root), areas: { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW } };
// The DOM as the prototypes have it, for the page's scan (`scanPage`, #361).
const domReads = domSource(root);

const locales = selectLocales(values.locale, registryLocales());

const dictionaries = {};
const contextEntries = {};
/** What each language's page script takes (`pageInputs`). */
const inputs = {};
/** bb's statuses of a queued message and what the plugin writes for each, per language (`queuedStatusClips`, #393). */
const queueStatuses = {};
/**
 * Every description of the plugin catalog (#448, `catalogDescriptions`) and
 * what the plugin writes for each, per language (`catalogDescriptionClips`).
 */
const CATALOG_DESCRIPTIONS = catalogDescriptions(
  readFileSync(join(root, "dict", "source", "bb-app.jsonl"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line)),
);
const catalogTexts = {};
/** A language's window title entries, compiled as the plugin compiles them (`titleRules`, #110). */
const titleRulesOf = {};
/**
 * Per language, for the popover pass (#132): its texts back to bb's English
 * (`englishByText`) and its labels of the skip list (`skipTexts`).
 */
const popoverWords = {};
for (const code of locales) {
  const { default: dictionary, patterns = [], context = [], rows = [], nameHints = [], titles = [], usageWindow = [], githubListTime = [] } = await import(
    pathToFileURL(join(root, "src", "dictionaries", `${code}.ts`)).href
  );
  titleRulesOf[code] = titleRules({ locale: code, titles, dictionary, compileTitles, compilePatterns, options: TITLE_PATTERN_OPTIONS });
  dictionaries[code] = dictionary;
  contextEntries[code] = context.filter(({ en, text }) => text !== en).map(({ en, text }) => [en, text]);
  popoverWords[code] = {
    byText: englishByText(dictionary, contextEntries[code]),
    skipped: skipTexts(dictionary),
    // bb's English templates of the language, name hints included, and its
    // translations: what the pass's report may name (`publicText`).
    templates: compilePatterns(code, [...patterns, ...nameHints.filter(({ en }) => /\{[a-z][a-z0-9]*\}/.test(en))]),
    translations: new Set(Object.values(dictionary).filter(Boolean)),
  };
  inputs[code] = pageInputs({
    dictionary,
    context,
    patterns,
    rows,
    // What the plugin writes in a place, which its own engine of name hints
    // reads in the page (#452): a queued message's notice and wait (#389,
    // #390), a plugin card's tooltip, a menu's "Open in <editor>", …
    nameHints,
    // The short times of the GitHub plugin's column "Updated" (#254, #255,
    // src/github-list-time.ts).
    githubListTime,
    punctuation: TRAILING_PUNCTUATION.source,
    // The longest text the translator looks up (a row's title too, #464).
    scanLimit: scanLimit(dictionary),
    rules: workSummaryRules(code),
    locale: code,
    engine,
    protection,
    dom: domReads,
    // The usage panel's window buttons, read in their spans (#206).
    usage: usageInputs(usageWindow, {
      name: { texts: USAGE_NAME_TEXTS, selector: USAGE_WINDOW_NAME_SELECTOR },
      left: { texts: USAGE_LEFT_TEXTS, selector: USAGE_WINDOW_LEFT_SELECTOR },
    }),
    // The names of a usage location in its pickers, not scored (#443).
    usageNames: usageNameInputs({
      dictionary,
      nameHints,
      selectors: {
        button: USAGE_PICKER_BUTTON_NAME_SELECTOR,
        panel: USAGE_PANEL_PICKER_SELECTOR,
        source: USAGE_SOURCE_BUTTON_NAME_SELECTOR,
        item: USAGE_PICKER_ITEM_NAME_SELECTOR,
      },
    }),
  });
  // As the plugin reads them in a queued row (`translateValue` with its
  // templates, engine.ts `patternsFor`).
  const templates = compilePatterns(code, patterns, { labels: new Set(BB_STRINGS), workSummaries: true });
  queueStatuses[code] = QUEUE_STATUSES.map(({ english, countdown }) => ({
    english,
    countdown,
    text: translateValue(dictionary, english, templates) ?? english,
  }));
  catalogTexts[code] = CATALOG_DESCRIPTIONS.map((english) => ({
    english,
    text: translateValue(dictionary, english, templates) ?? english,
  }));
}

const bbVersion =
  values["bb-version"] ??
  JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8")).bbApp;
// A version names directories and locks in the cache: never a path (#341).
if (typeof bbVersion !== "string" || !BB_VERSION.test(bbVersion)) {
  console.error(`[livecheck] invalid bb version: ${bbVersion}`);
  process.exit(2);
}

/**
 * Whether the run sets up the GitHub plugin for its screens (#255): on
 * the check's own throwaway bb only, where its stand-in for gh serves them
 * (tools/livecheck-github.mjs), with every route, when asked for (all of
 * GITHUB_ROUTES), or for a route of the plugin's panel on the command line
 * (`githubRoute`). A bb given with --base gets no stand-in: a route of the
 * plugin given there is opened as any other. The plugin's routes come
 * last: from the first of them to the end of a layout the browser's
 * requests to GitHub are the check's (`guardGithub`).
 */
const GITHUB = !external && (checksGithub(positionals) || positionals.some(githubRoute));
const ROUTES = (() => {
  const routes = [...new Set([...screenRoutes(positionals), ...(!external && checksGithub(positionals) ? GITHUB_ROUTES : [])])];
  return [...routes.filter((route) => !githubRoute(route)), ...routes.filter(githubRoute)];
})();
// A route of the command line must stay on the bb it is opened on (#346).
for (const route of ROUTES) pageUrl(base ?? `http://127.0.0.1:${port}`, route);

const THREADS = [
  {
    provider: "claude-code",
    title: "Edits and commands",
    args: ["--permission-mode", "accept-edits"],
    // `grep` gives the timeline a search row ("Searched for Hello in
    // README.md", #113). Between the edits and `git status` it stays a row of
    // its own instead of joining an exploration group.
    prompt:
      "In this repo: add a line 'Hello from the test.' to README.md, create notes.md " +
      "with three short bullet points, then run `grep -n Hello README.md`, then run " +
      "`git status` and `ls -la` as two separate commands, then run " +
      "`curl -sI https://example.com` and summarize in two sentences.",
  },
  {
    provider: "codex",
    title: "Plan only",
    args: ["--plan"],
    prompt: "Plan how to add a CONTRIBUTING.md to this repo. Only propose the plan.",
  },
  {
    provider: "claude-code",
    title: "Question",
    args: [],
    prompt:
      "Ask me one multiple-choice question with your question tool: which color do I " +
      "prefer, red or blue. Then wait for my answer.",
    // Its card is also checked as a dialog, then answered (tools/livecheck-dialogs.mjs).
    waitsFor: "question",
  },
];

const log = (...parts) => console.log("[livecheck]", ...parts);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Everything that could not be checked; a non-empty list fails the run. */
const problems = [];
const problem = (text) => {
  problems.push(text);
  log(`problem: ${text}`);
};
/** The same for the dialogs: reported in their own section, and they fail the run too. */
const dialogProblems = [];
const dialogProblem = (text) => {
  dialogProblems.push(text);
  log(`problem: ${text}`);
};

// ---------------------------------------------------------------------------
// A throwaway bb
// ---------------------------------------------------------------------------

async function findBbApp(version) {
  // Marked as used before the sweeps when it is one of the check's caches (#341).
  if (values["bb-app"]) return values["bb-app"];
  try {
    const global = join(
      execFileSync("npm", ["root", "-g"], { encoding: "utf8", env: guardEnv(process.env, GUARDED) }).trim(),
      "bb-app",
    );
    if (JSON.parse(readFileSync(join(global, "package.json"), "utf8")).version === version) {
      return global;
    }
  } catch {}
  const cache = appCache();
  const name = `bb-app-${version}`;
  const dir = join(cache, name);
  const pkg = join(dir, "node_modules", "bb-app");
  // Under the lock of its version, which a run that removes old caches
  // takes too (#341): none goes while it is installed or marked as used.
  mkdirSync(cache, { recursive: true });
  await withAppLock(cache, version, Date.now() + 10 * 60000, async () => {
    if (!existsSync(join(pkg, "package.json"))) {
      log(`installing bb-app@${version} into ${dir}`);
      mkdirSync(dir, { recursive: true });
      execFileSync(
        "npm",
        ["install", "--prefix", dir, `bb-app@${version}`, "--no-audit", "--no-fund", "--loglevel=error"],
        // npm is a Node program of the run too (#346).
        { stdio: "inherit", env: guardEnv(process.env, GUARDED) },
      );
    }
    // Used now: a later run keeps it for 7 days, whichever version its checkout is on.
    try {
      utimesSync(dir, new Date(), new Date());
    } catch {}
  });
  return pkg;
}

/**
 * The bb versions of dict/source/meta.json in every worktree of this
 * repository (a release thread's is on the next bb), this checkout's
 * included; null when they cannot be listed (no git) or this checkout is
 * not among them (a copy inside another repository): then no bb-app cache
 * goes (#341).
 */
function checkoutVersions() {
  try {
    const output = execFileSync("git", ["worktree", "list", "--porcelain", "-z"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return worktreeVersions(root, parseWorktrees(output));
  } catch {
    return null;
  }
}

let bb = null;
/**
 * The throwaway bb's stand-ins for gh and the user's shell (#255,
 * tools/livecheck-github.mjs `makeStandIns`): `{ bin, shell, config, log }`.
 */
let standIns = null;
/**
 * The gh of this machine that bb's GitHub plugin would run if the stand-in
 * did not answer its `gh --version` in time (#255, `verifyStandIns`): with
 * one, the plugin is not set up, as that gh may read this machine's
 * account from its credential store whatever its environment says.
 */
let ghFallbacks = [];
/**
 * The throwaway bb's plugin build toolchain (#425): `{ seeded, name, from }`
 * or `{ seeded: false, reason }` (tools/livecheck-toolchain.mjs `seed`), and
 * after the plugin's install `downloaded`, whether bb downloaded one itself.
 */
let toolchain = null;
/** This run's temp directory (WORK_PREFIX): the throwaway bb's, or with --base the demo repository's. */
let work = null;
/** `dirId` of `work` when it was made: what is removed at the end must still be that directory. */
let workId = null;
/** The demo repository of `work` by each of its names: what the agents record as their working directory (#341). */
let workDemos = [];
/** What the MARKER of this run's directory says about the run itself. */
const thisRun = { pid: process.pid, pidStart: startOf(process.pid), started: new Date().toISOString() };

/** Makes this run's directory, with its MARKER (`extra`: more of it); false when the marker cannot be written. */
function makeWork(extra) {
  work = mkdtempSync(join(tmpdir(), WORK_PREFIX));
  workId = dirId(work);
  workDemos = demoDirs(work);
  return writeMarker(work, { ...thisRun, ...extra });
}

/**
 * The agent threads of this run (Claude Code, Codex), id → provider: the
 * sessions they keep in the home directory are the run's (#341).
 */
const agentThreads = new Map();

/** A thread of this run, noted when its provider keeps sessions in the home directory. */
function noteThread(id, provider) {
  const name = { "claude-code": "claude", codex: "codex" }[provider];
  if (name) agentThreads.set(id, name);
}

/** The events of `bb thread log --json`: the array, without a hint after it. */
function parseEvents(output) {
  try {
    return JSON.parse(output);
  } catch {
    return JSON.parse(output.slice(0, output.lastIndexOf("\n]") + 2));
  }
}

/**
 * The sessions of this run's agent threads as the run ends, while its bb
 * still runs: each thread's events (`bb thread log`, together at most 20 s)
 * name them (tools/livecheck-home.mjs `threadSessions`). Kept in memory
 * only, for `removeRunSessions`; a thread whose events cannot be read in
 * time has an `error`, and then nothing of the run goes. Never throws.
 */
function runSessions() {
  if (!agentThreads.size || !work) return { work, demos: workDemos, started: thisRun.started, threads: [] };
  const until = Date.now() + 20000;
  const threads = [];
  for (const [id, provider] of agentThreads) {
    const left = until - Date.now();
    if (left < 1000) {
      threads.push({ provider, error: "no time left" });
      continue;
    }
    try {
      const events = parseEvents(bbCli(["thread", "log", id, "--all", "--json"], { timeout: Math.min(10000, left) }));
      threads.push({ provider, ids: threadSessions(events, id) });
    } catch (error) {
      threads.push({ provider, error: failureOf(error).slice(0, 80) });
    }
  }
  const named = threads.reduce((sum, thread) => sum + (thread.ids?.size ?? 0), 0);
  log(`bb named ${named} agent session(s) of this run's ${threads.length} agent thread(s)`);
  return { work, demos: workDemos, started: thisRun.started, threads };
}

/**
 * The bb CLI's data directory with --base: `cli` in this run's directory,
 * made with it (`demoProject`), so that the CLI never reads the user's bb
 * config (`cliEnv`). There is no CLI command before it.
 */
function baseCliDir() {
  if (!work) throw new Error("no directory of this run's own for the bb CLI yet");
  const dir = join(work, "cli");
  mkdirSync(dir, { recursive: true });
  return dir;
}

/**
 * Environment for every bb command (`cliEnv`, #346): only the test
 * instance, with a data directory of this run's: the throwaway bb's, or
 * with --base `baseCliDir`.
 */
function testEnv() {
  const dataDir = bb ? bb.dataDir : external ? baseCliDir() : null;
  // The throwaway bb's own environment for gh (#255): its PATH with the
  // stand-in first, SHELL, an empty GH_CONFIG_DIR and no token; a bb given
  // with --base: no GitHub token or host of this machine's.
  return cliStandInEnv(cliEnv(process.env, { base, dataDir, daemonPort: target.daemonPort, guarded: GUARDED }), standIns);
}

function bbCommand(args) {
  return bb
    ? [process.execPath, [join(bb.app, "dist", "bb.js"), ...args]]
    : ["bb", args];
}

/**
 * Runs a command of the run's setup and returns its stdout. Its stderr is
 * kept (#347): one that fails throws an Error whose message ends with what
 * it said (`commandFailure`), so a problem of the report, and its
 * `aborted:` line, say why.
 */
function run(label, command, argv, options = {}) {
  const result = spawnSync(command, argv, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Object.assign(new Error(commandFailure(label, result)), { stderr: result.stderr });
  return result.stdout;
}

/** The first line of an error, for a problem: a command's says what it wrote to stderr (`run`). */
const failureOf = (error) => String(error?.message ?? error).split("\n")[0];

function bbCli(args, options = {}) {
  const [command, argv] = bbCommand(args);
  return run(`bb ${args.slice(0, 2).join(" ")}`, command, argv, { env: testEnv(), ...options });
}
const bbJson = (args) => JSON.parse(bbCli([...args, "--json"]));

/** How long the check before the start waits for an answer on the throwaway bb's ports. */
const PORT_PROBE_MS = 10000;

/**
 * Throws unless the throwaway bb's ports are free: only where the
 * connection is refused (`answers`: false). A probe that runs out of time
 * on a busy machine tells nothing; taken for free, it started bb beside
 * what held the port, and the run went on with that (#347). Both at once:
 * at most PORT_PROBE_MS in all. (`resolveTarget` refused the ports fetch
 * never tries.)
 */
async function portsFree() {
  const probed = await Promise.all([
    answers(base, { timeout: PORT_PROBE_MS }),
    answers(`http://127.0.0.1:${port + 1}`, { timeout: PORT_PROBE_MS }),
  ]);
  if (probed.some((state) => state !== false)) {
    const why = probed.includes(true)
      ? "a bb left over from an earlier run?"
      : `something there neither refused the connection nor answered within ${PORT_PROBE_MS / 1000}s`;
    throw new Error(`port ${port} or ${port + 1} is in use (${why}); stop it or pass another --port`);
  }
}

/** Calls off the preparation of the throwaway bb's toolchain when the run ends on a signal (#425). */
const preparing = new AbortController();
/** That preparation while it runs (`seed`): the end of the run waits for it to stop. */
let preparation = null;

async function startBb() {
  base = `http://127.0.0.1:${port}`;
  await portsFree();
  const app = await findBbApp(bbVersion);
  // Which run made it: a later run's sweep leaves it while this one lives.
  makeWork({ base });
  const dataDir = join(work, "data");
  mkdirSync(dataDir);
  // bb's plugin build toolchain, there before bb starts (#425): `plugin
  // install` builds without a download. Optional: without it bb downloads
  // its own, as before.
  // Its npm and checks carry this run's mark (RUN_ENV): the end of the run,
  // after a signal too, stops what is left of them.
  preparation = seedToolchain({
    app,
    dataDir,
    env: { ...guardEnv(process.env, GUARDED), [RUN_ENV]: work },
    log,
    abort: preparing.signal,
  });
  toolchain = await preparation;
  if (toolchain.code === "aborted") throw new Error("the run is ending: no bb started");
  log(
    toolchain.seeded
      ? `toolchain ${toolchain.name}: seeded from ${toolchain.from}`
      : `toolchain not seeded (${toolchain.reason}); bb downloads its own at plugin install`,
  );
  // The stand-ins for gh and the user's shell (#255): the GitHub plugin
  // reads its fixture, and no gh of this machine is found, nor its account.
  // No bb starts unless the gh it would run is the stand-in.
  standIns = makeStandIns(join(work, "github"));
  const env = standInEnv({ ...cliEnv(process.env, { base, dataDir, daemonPort: port + 1, guarded: GUARDED }), [RUN_ENV]: work }, standIns);
  try {
    ghFallbacks = verifyStandIns(standIns, env).fallbacks;
  } catch (error) {
    throw new Error(`no bb started: ${failureOf(error)} (#255)`);
  }
  // The toolchain and the login shell's reads may have taken minutes (an
  // install, a lock of another run, a slow profile): the ports again, right
  // before bb starts, unless the run ends (#347).
  await portsFree();
  if (preparing.signal.aborted) throw new Error("the run is ending: no bb started");
  const logPath = join(work, "bb.log");
  const logFile = openSync(logPath, "a");
  const child = spawn(
    process.execPath,
    [
      join(app, "dist", "bb-app.js"),
      "--data-dir", dataDir,
      "--server-port", String(port),
      "--host-daemon-port", String(port + 1),
      "--no-in-app-updates",
      "--bundled",
    ],
    // RUN_ENV: every process of this bb inherits it, so the end of the run
    // knows its own processes (tools/livecheck-cleanup.mjs stopRun).
    {
      stdio: ["ignore", logFile, logFile],
      detached: true,
      env,
    },
  );
  // Its start time tells the launcher from a later process with its pid.
  bb = { app, dataDir, pid: child.pid, start: startOf(child.pid), exited: null };
  writeMarker(work, { ...thisRun, bbPid: child.pid, bbStart: bb.start, base });
  child.on("exit", (code) => {
    bb.exited = code ?? "signal";
  });
  // A spawn that fails (EAGAIN) ends the start below, not the whole process.
  child.on("error", (error) => {
    bb.exited ??= `not started: ${error.code ?? error.message}`;
  });
  child.unref();
  log(`bb ${bbVersion} starting on ${base} (data in ${dataDir})`);
  for (let second = 0; second < 120; second += 1) {
    if (bb.exited !== null) {
      const tail = readFileSync(logPath, "utf8").split("\n").slice(-15).join("\n");
      throw new Error(`bb exited during start (${bb.exited}):\n${tail}`);
    }
    if ((await answers(base)) === true) return;
    await sleep(1000);
  }
  throw new Error(`bb did not answer on ${base} within 120s`);
}

/**
 * Whether the process group named by bb's launcher's pid is still this
 * run's. Until the launcher's end is seen it is (the pid cannot be anyone
 * else's before it is reaped); after it, only while a member of the group
 * carries this run's mark (RUN_ENV): a pid is not given out again while a
 * group still has it, so one of this run's in it means it is the run's.
 * Where that cannot be read (no /proc), it is not.
 */
function groupIsOurs(listed = listProcesses()) {
  if (bb.exited === null) return true;
  if (!listed || !work) return false;
  const mark = `${RUN_ENV}=${work}`;
  return listed.some(({ pid, pgrp }) => pgrp === bb.pid && Boolean(environOf(pid)?.includes(mark)));
}
/** Whether something of bb's process group is left (`groupIsOurs`, `groupAlive`). */
const groupLeft = () => groupIsOurs() && groupAlive(bb.pid);

let stopping = null;
/** This run's bb's process tree, taken before it is stopped (`familyOf`). */
let family = new Set();
/**
 * Stops the throwaway bb, once: a second call (a signal during the end of
 * the run) waits for the first. Its launcher leads a process group of its
 * own (bb's server and daemon); that group must be gone, not only the
 * launcher. Resolves with whether it is.
 */
function stopBb() {
  if (!bb) return Promise.resolve(true);
  stopping ??= (async () => {
    try {
      const listed = listProcesses();
      if (groupIsOurs(listed)) family = familyOf(listed ?? [], bb.pid, bb.start);
    } catch {}
    try {
      execFileSync(process.execPath, [join(bb.app, "dist", "bb-app.js"), "stop", "--data-dir", bb.dataDir], {
        stdio: "ignore",
        timeout: 60000,
        env: testEnv(),
      });
    } catch {}
    for (const signal of ["SIGTERM", "SIGKILL"]) {
      if (!groupLeft()) break;
      try {
        process.kill(-bb.pid, signal);
      } catch {}
      for (let i = 0; i < 20 && groupLeft(); i += 1) await sleep(500);
    }
    return !groupLeft();
  })();
  return stopping;
}

/** The commands the log prints for a kept bb and directory. */
const stopCommand = () => ["node", join(bb.app, "dist", "bb-app.js"), "stop", "--data-dir", bb.dataDir].map(shellQuote).join(" ");
const removeCommand = () => `rm -rf -- ${shellQuote(work)}`;

let finishing = null;
/**
 * The end of every run, after the report or on a signal: stops the
 * throwaway bb and what is left of this run's processes, then removes this
 * run's directory. With --keep it says how to do both by hand instead; on a
 * signal it stops bb and this run's processes even then, and keeps the
 * directory. With --base the directory is the demo repository of that bb's
 * project and stays, unless the project was never asked for. Once (a
 * second call waits for the first); never throws.
 */
function finish() {
  finishing ??= (async () => {
    try {
      // A signal that came during the synchronous end of the run (the
      // report) is handled first: it decides what --keep keeps.
      await signalsHandled();
      // A toolchain still in the making stops first (`preparing`): its
      // process group and its lock go with it. At most 15 s.
      if (preparation) {
        await Promise.race([preparation.catch(() => {}), sleep(15000)]);
      }
      // While bb still runs, its events name the sessions of every agent
      // thread (#341). Only a normal run's end removes them, below.
      const sessions = external || values.keep || signalled !== null ? null : runSessions();
      const stay = external
        ? `its bb (--base ${base}) is not the check's`
        : values.keep
          ? "--keep"
          : signalled !== null
            ? "the run was interrupted"
            : null;
      if (stay) removeRunSessions({ threads: [...agentThreads.values()].map((provider) => ({ provider })) }, { stay, log });
      if (external) {
        if (!work) return;
        if (demoAsked) {
          log(`the demo repository of ${base} stays in ${work}: its project "demo" points there; a later run removes it once nothing answers at ${base}`);
        } else if (dirId(work) === workId) {
          removeDir(work);
          log(`removed ${work}: no project of ${base} was made for it`);
        } else {
          log(`${work} stays: it is not the directory this run made any more`);
        }
        return;
      }
      if (values.keep && signalled === null) {
        const running = Boolean(bb) && groupLeft();
        if (running) log(`bb is still running on ${base}; stop it with: ${stopCommand()}`);
        if (work) log(`kept ${work}; once ${running ? "bb is stopped and " : ""}nothing uses it any more, remove it with: ${removeCommand()}`);
        return;
      }
      const stopped = await stopBb();
      if (!work) return;
      // Also when bb's group did not stop: its workers in sessions of their own may.
      const rest = await stopRun(work, { family, log });
      const why = !stopped
        ? `bb's processes (group ${bb.pid}) did not stop`
        : !rest
          ? "the processes cannot be listed, so nothing tells whether it is still in use"
          : rest.left.length
            ? `pid ${rest.left.join(", ")} of this run did not stop`
            : rest.foreign.length
              ? `pid ${rest.foreign.join(", ")} use it and are not this run's`
              : dirId(work) !== workId
                ? "it is not the directory this run made any more"
                : null;
      if (why) {
        log(`${work} stays: ${why}; a later run removes it once nothing uses it`);
        if (sessions) removeRunSessions(sessions, { stay: "its directory stays", log });
        return;
      }
      if (values.keep) {
        log(`kept ${work}; remove it with: ${removeCommand()}`);
        return;
      }
      removeDir(work);
      log(`removed ${work}`);
      // What its demo agents left in the home directory (#341): the
      // sessions bb named for them, once the directory is gone. Never throws.
      if (sessions) removeRunSessions(sessions, { stay: signalled === null ? null : "the run was interrupted", log });
    } catch (error) {
      log(`${work ?? "the throwaway bb"} not cleaned up: ${String(error?.message ?? error).split("\n")[0]}`);
    }
  })();
  return finishing;
}

// ---------------------------------------------------------------------------
// The browser
// ---------------------------------------------------------------------------

/**
 * A screenshot of `page` to `path`, every one of the run's: the names of a
 * provider's accounts (an e-mail, `ACCOUNT_NAME_SELECTOR`) are masked, also
 * on a screen that did not load as it should.
 */
const screenshot = (page, path) => page.screenshot({ path, mask: [page.locator(ACCOUNT_NAME_SELECTOR)] });

/**
 * A browser context of the check. The browser never reaches the ports of
 * GUARDED (`browserArgs`); a request or a WebSocket of its pages that went
 * there failed, and the log says which (#346).
 */
async function newContext(browser, options) {
  const context = await browser.newContext(options);
  const keptOff = (url, why) => {
    let port;
    try {
      port = portOf(url);
    } catch {
      return;
    }
    if (GUARDED.includes(port)) log(`kept the browser off ${url} (${why})`);
  };
  context.on("requestfailed", (request) => keptOff(request.url(), request.failure()?.errorText ?? "failed"));
  context.on("page", (page) =>
    page.on("websocket", (socket) => socket.on("socketerror", (error) => keptOff(socket.url(), error))),
  );
  return context;
}

// ---------------------------------------------------------------------------
// First-run guide, demo project and threads
// ---------------------------------------------------------------------------

/** The first-run guide's checkbox over the repositories it found, by state. */
const SELECT_ALL = /^(Select all projects|Clear project selection)$/;
/** Buttons that go on in the first-run guide without changing anything. */
const GUIDE_BUTTON = /^(Continue|Next|Skip|Done|Finish|Start using bb|Get started|Later|Not now)/;
const GUIDE = overlaysFor(false);
/** A checkbox that is ticked or mixed ("Select all" over some rows). */
const TICKED = '[role="checkbox"][aria-checked="true"], [role="checkbox"][aria-checked="mixed"]';

/** The current step of the first-run guide ("Projects"), or null when it is not open. */
const guideStep = (page) => page.evaluate(coveringOverlay, GUIDE);

/** The sidebar of bb's app: shown once the first-run guide is finished. */
const SIDEBAR = '[data-sidebar="sidebar"]';
/** The guide's Projects step while it is still looking for repositories. */
const SCANNING = /Looking for git repos/;

/** Opens bb and waits until it shows the first-run guide or its sidebar (`want`). */
async function openApp(page, want = `${GUIDE.map(({ selector }) => selector).join(", ")}, ${SIDEBAR}`) {
  await page.goto(pageUrl(base, "/"), { waitUntil: "domcontentloaded", timeout: 25000 });
  await page.locator(want).first().waitFor({ state: "visible", timeout: 30000 });
}

/**
 * Clicks the guide's button that goes on, in the page: its label is read and
 * it is clicked in one task, so bb cannot turn it into "Import N projects"
 * in between (it relabels the same button once its scan has found some).
 * Null when there is no such button, or it is disabled.
 */
function clickGuideButton(page) {
  return page.evaluate((source) => {
    const pattern = new RegExp(source);
    const buttons = [...document.querySelectorAll("button")].filter(
      (button) => button.getClientRects().length > 0 && pattern.test(button.innerText.trim()),
    );
    const button = buttons.at(-1);
    if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return null;
    button.click();
    return button.innerText.trim();
  }, GUIDE_BUTTON.source);
}

/**
 * Clears the guide's selection of the repositories it found on this machine:
 * they must never be imported into the test bb. bb 0.51 preselects recent
 * ones; a click on the mixed "Select all" selects every row, the next one
 * clears them all. Rows still ticked after that are cleared one by one.
 */
async function clearProjectSelection(page) {
  const selectAll = page.getByRole("checkbox", { name: SELECT_ALL }).first();
  if (!(await selectAll.count())) return;
  const ticked = page.locator(TICKED);
  const allOrSome = async () => (await selectAll.getAttribute("aria-checked")) !== "false";
  const rows = (await ticked.count()) - ((await allOrSome()) ? 1 : 0);
  if (rows > 0) log(`first-run guide: clearing ${rows} preselected project(s) of this machine`);
  for (let i = 0; i < 3 && (await allOrSome()); i += 1) {
    await selectAll.click({ timeout: 5000 });
    await page.waitForTimeout(400);
  }
  for (let i = 0; i < 50 && (await ticked.count()); i += 1) {
    await ticked.last().click({ timeout: 5000 });
    await page.waitForTimeout(200);
  }
  const left = await ticked.count();
  if (left) throw new Error(`the first-run guide still selects ${left} project(s) of this machine; not importing them`);
}

/**
 * Goes through the guide's steps on `page` until it closes. Each step gets a
 * moment to settle first: a click on a step that is still coming in (or a
 * finish clicked too early) can leave the guide unfinished in bb.
 */
async function walkGuide(page) {
  let waited = 0;
  for (let step = 0; step < 40; step += 1) {
    await page.waitForTimeout(2000);
    const current = await guideStep(page);
    if (!current) return;
    // The selection is cleared only after the scan: bb preselects what it finds.
    await page
      .getByText(SCANNING)
      .first()
      .waitFor({ state: "hidden", timeout: 60000 })
      .catch(() => {
        throw new Error(`the first-run guide is still looking for repositories at ${current} after 60s`);
      });
    await clearProjectSelection(page);
    const clicked = await clickGuideButton(page);
    if (!clicked) {
      // A step may enable its button late (an agent check); give it a while.
      waited += 1;
      if (waited > 10) {
        const buttons = await page.getByRole("button").allInnerTexts();
        const shown = buttons.map((text) => text.trim()).filter(Boolean).slice(-4).join(", ");
        throw new Error(`the first-run guide offers no way on at ${current} (buttons: ${shown})`);
      }
      continue;
    }
    waited = 0;
    log(`${current}: ${clicked}`);
    // The next step, or the app once the guide is finished.
    await page
      .waitForFunction(`(${coveringOverlay})(${JSON.stringify(GUIDE)}) !== ${JSON.stringify(current)}`, undefined, {
        timeout: 15000,
        polling: 300,
      })
      .catch(() => {});
  }
}

/**
 * Clicks through the first-run guide without importing any project and makes
 * sure it is gone: a guide left open covers every screen, so the run stops.
 */
async function finishOnboarding(browser) {
  const context = await newContext(browser, { viewport: { width: 1500, height: 1000 } });
  await context.addInitScript(() => localStorage.setItem("bb-plugin-i18n:language", "en"));
  const page = await context.newPage();
  try {
    await openApp(page);
    // After its last step bb closes the guide and shows the app. It must stay
    // finished: a fresh load shows the app with its sidebar, not the guide.
    // The guide fades in, so a load gets a moment to settle; a guide that
    // comes back is gone through once more.
    const sidebar = page.locator(SIDEBAR).first();
    let left = null;
    let shown = false;
    for (let pass = 0; pass < 2 && !shown; pass += 1) {
      if (pass) log(`first-run guide: back after a reload (${left}); once more`);
      await walkGuide(page);
      await sidebar.waitFor({ state: "visible", timeout: 60000 }).catch(() => {});
      await openApp(page).catch(() => {});
      await page.waitForTimeout(2000);
      left = await guideStep(page);
      shown = !left && (await sidebar.isVisible());
    }
    if (left) throw new Error(`the first-run guide did not finish: ${left} is still open`);
    if (!shown) throw new Error("bb shows neither the first-run guide nor its sidebar after the guide");
    log("first-run guide: finished");
    // The demo project comes later: any project now was imported by the guide,
    // and its threads and names would be on the screens.
    const projects = bbJson(["project", "list"]);
    if (!Array.isArray(projects) || projects.length) {
      const names = Array.isArray(projects) ? projects.map(({ name }) => name).join(", ") : JSON.stringify(projects).slice(0, 120);
      throw new Error(`the first-run guide imported projects of this machine into the test bb: ${names}`);
    }
  } catch (error) {
    // What bb showed instead goes into the report directory.
    mkdirSync(values.out, { recursive: true });
    await screenshot(page, join(values.out, "first-run-guide.png")).catch(() => {});
    throw error;
  } finally {
    await context.close();
  }
}

function threadState(id) {
  try {
    const shown = bbJson(["thread", "show", id]);
    return shown.thread?.runtime?.displayStatus ?? shown.thread?.status ?? "unknown";
  } catch (error) {
    return `unreadable: ${failureOf(error)}`;
  }
}

/**
 * Turns on the experiments whose settings are among the screens
 * (EXPERIMENTS, #328), in the throwaway bb only. Whatever does not switch on
 * is a problem: those screens would show something else.
 */
function turnOnExperiments() {
  for (const key of EXPERIMENTS.experiments) {
    try {
      bbCli(["settings", "experiment", key, "true"]);
      log(`experiment ${key}: on`);
    } catch (error) {
      problem(`experiment ${key} not turned on: ${failureOf(error)}`);
    }
  }
  for (const id of EXPERIMENTS.plugins) {
    try {
      bbCli(["plugin", "enable", id]);
      log(`plugin ${id}: enabled`);
    } catch (error) {
      problem(`plugin ${id} not enabled: ${failureOf(error)}`);
    }
  }
  // The pool's "Machine tokens" list gets a row: a token of this bb's own
  // machine, minted here and never used. The pool gets no account: one would
  // need a real login, and every Claude Code thread would go through it.
  try {
    const machines = bbJson(["machine", "list"]);
    const machine = (machines.machines ?? machines.hosts ?? machines)[0].id;
    bbCli(["pool", "token", "rotate", "--machine", machine]);
    log(`Account Pooler: a token for machine ${machine}`);
  } catch (error) {
    problem(`Account Pooler: no machine token: ${failureOf(error)}`);
  }
}

/**
 * The GitHub plugin for its screens (#255), on the check's throwaway bb
 * only: installed (bb ships it, not installed), its setting `extraRepos`
 * the fixture's repository (no project gets a GitHub remote, so no other
 * plugin asks GitHub about the demo), and its lists synced now. They must
 * have come from the check's stand-in for gh in this sync (its log,
 * `callsVerdict`: the plugin's exact query of the fixture's repository)
 * with every item of the fixture; otherwise the plugin is disabled again
 * and its screens are not checked. Not installed at all where this machine
 * has a gh the plugin would fall back to (`ghFallbacks`). What fails is a
 * problem.
 */
function turnOnGithub() {
  if (ghFallbacks.length) {
    problem(
      `GitHub plugin not set up, its screens not checked: bb's GitHub plugin would run ${ghFallbacks.join(" or ")} ` +
        "if the stand-in for gh did not answer in time, and that gh may read this machine's account from its credential store (#255)",
    );
    return false;
  }
  try {
    bbCli(["plugin", "install", "builtin:github", "--yes"]);
    bbCli(["plugin", "config", "github", "set", "extraRepos", GITHUB_REPO]);
    // Only what this sync asked counts (each `bb github sync` reads the
    // lists itself), not a background sync of the plugin before it.
    const before = readCalls(standIns.log).length;
    const synced = bbJson(["github", "sync"]);
    if (!callsVerdict(readCalls(standIns.log).slice(before)).synced) throw new Error("its lists did not come from the check's stand-in for gh");
    if (synced.repos !== 1 || synced.items !== GITHUB_ITEMS) {
      throw new Error(`its sync found ${synced.items} item(s) in ${synced.repos} repositories, not the fixture's ${GITHUB_ITEMS} in 1`);
    }
    log(`GitHub plugin: ${synced.items} issues and pull requests of ${GITHUB_REPO} from the check's stand-in for gh`);
    return true;
  } catch (error) {
    problem(`GitHub plugin not set up, its screens not checked: ${failureOf(error)}`);
    try {
      bbCli(["plugin", "disable", "github"]);
    } catch {}
    return false;
  }
}

/**
 * What the GitHub plugin asked the check's stand-in for gh during the run
 * (#255): every call it refused is a problem (a write as such), but for the
 * two bb makes on every run (`expectedRefusal`); the counts go into the log.
 */
function githubCalls() {
  const { served, refused, writes, unexpected } = callsVerdict(readCalls(standIns.log));
  log(`the stand-in for gh served ${served} call(s)${refused.length ? `, refused ${refused.length}: ${[...new Set(refused)].join(", ")}` : ""}`);
  for (const call of new Set(writes)) problem(`the GitHub plugin tried to change GitHub (the stand-in refused it): ${call}`);
  // A read the stand-in does not know: bb asks it otherwise now (#255,
  // docs/RELEASE.md), and its screen may show bb's error.
  for (const call of new Set(unexpected)) problem(`the stand-in for gh refused a call it does not know (update ghAnswer and the fixture): ${call}`);
}

/**
 * The plugin's own collection of untranslated strings (#133), on the
 * check's throwaway bb only: turned on before the first screen (`bb plugin
 * config i18n set collectMissing true`), so that every window of the run
 * hands the plugin what it does not translate, as a person's would; read
 * per language once every screen, popover and dialog was seen
 * (`readCollection`). What fails is a note of its section, not a problem:
 * the screens are checked all the same.
 */
const collectProblems = [];
function turnOnCollector() {
  try {
    bbCli(["plugin", "config", "i18n", "set", "collectMissing", "true"]);
    log("the plugin's collection of untranslated strings: on");
    return true;
  } catch (error) {
    collectProblems.push(`the collection was not turned on: ${failureOf(error)}`);
    log(`the plugin's collection of untranslated strings not turned on: ${failureOf(error)}`);
    return false;
  }
}

/** The most strings `bb i18n missing` lists at once (server.ts). */
const COLLECTION_LIMIT = 500;

/**
 * What the plugin collected per language (`bb i18n stats`, `bb i18n
 * missing`): `{ problems, locales: { <code>: { total, strings } } }`, the
 * most frequent first, at most COLLECTION_LIMIT of them (`total` says how
 * many there are).
 */
function readCollection() {
  const collected = { problems: collectProblems, locales: {} };
  for (const code of locales) {
    try {
      const { missingCount } = bbJson(["i18n", "stats", "--locale", code]);
      const { rows } = bbJson(["i18n", "missing", "--locale", code, "--limit", String(COLLECTION_LIMIT)]);
      collected.locales[code] = { total: missingCount, strings: rows.map(({ text, count }) => ({ text, count })) };
      log(`${code}: the plugin collected ${missingCount} untranslated string(s)`);
    } catch (error) {
      collectProblems.push(`${code}: the collection could not be read: ${failureOf(error)}`);
    }
  }
  return collected;
}

let demo = null;
/** Whether the demo project was asked for (--base: from then on its directory stays). */
let demoAsked = false;

/** A demo git repository registered as project "demo" in the test bb. */
function demoProject() {
  if (demo) return demo;
  if (!work) {
    // --base: a directory of this run's own, for the bb at that address. Its
    // marker keeps it from a later sweep while that bb answers: without one
    // the project would have no protection, so it is not registered.
    if (!makeWork({ base })) {
      removeDir(work);
      work = null;
      throw new Error("the marker of the demo repository cannot be written");
    }
  }
  const root = join(work, "demo");
  mkdirSync(root, { recursive: true });
  const git = (...args) => run("git", "git", args, { cwd: root });
  git("init", "-q");
  writeFileSync(join(root, "README.md"), "# Demo\n\nA tiny test project.\n");
  git("add", ".");
  git("-c", "commit.gpgsign=false", "-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-qm", "init");

  const machines = bbJson(["machine", "list"]);
  const machine = (machines.machines ?? machines.hosts ?? machines)[0].id;
  // From here a project may point at the directory, even when the command fails.
  demoAsked = true;
  const project = bbJson(["project", "create", "--name", "demo", "--root", root, "--machine", machine]).id;
  demo = { project, machine, root };
  return demo;
}

/**
 * A thread row for the phone's long-press menu when no agent thread exists
 * (--no-threads, CI without provider logins). bb resolves a default model
 * only for a provider that is ready, so an explicit model lets the thread be
 * created anyway; it fails at once, which is fine: only its row is used.
 */
function placeholderThread() {
  try {
    const { project, machine } = demoProject();
    const created = bbJson([
      "thread", "create", "--project", project, "--machine", machine,
      "--provider", "pi", "--model", "livecheck-placeholder", "--title", "Menu thread",
      "--prompt", "Reply with OK.",
    ]);
    log(`thread ${created.id}: placeholder for the long-press menu`);
    return { id: created.id, title: "Menu thread" };
  } catch (error) {
    problem(`placeholder thread for the long-press menu not created: ${failureOf(error)}`);
    return null;
  }
}

/** A person's messages of the queue's thread (#393): one reads like bb's status, and stays as written. */
const QUEUED_TEXTS = ["Deploy the docs site", "Waiting for your reply"];

/**
 * A thread with queued messages for the queue's screens (#393), on the
 * check's throwaway bb, CI's too: a placeholder thread, as for the phone's
 * menu, and two messages scheduled two hours on (`thread tell --send-at`).
 * bb queues each with "Scheduled for <time>" and the countdown "· in 1h",
 * in its row and above the folded queue. A wait that bb sets itself (a
 * machine to be ready, a plugin's hold) is out of reach; every status's
 * translation is measured in the row instead (`queuedStatusClips`).
 */
function queueThread() {
  try {
    const { project, machine } = demoProject();
    const created = bbJson([
      "thread", "create", "--project", project, "--machine", machine,
      "--provider", "pi", "--model", "livecheck-placeholder", "--title", "Queued messages",
      "--prompt", "Reply with OK.",
    ]);
    for (const text of QUEUED_TEXTS) bbJson(["thread", "tell", created.id, text, "--send-at", "2h"]);
    log(`thread ${created.id}: ${QUEUED_TEXTS.length} messages queued for the queue's screens`);
    return { id: created.id, title: "Queued messages" };
  } catch (error) {
    problem(`thread of the queue's screens not set up: ${failureOf(error)}`);
    return null;
  }
}

/** Waits until each thread is idle or `timeout` ("280s") is over, all at once. */
function waitThreads(ids, timeout) {
  return Promise.all(
    ids.map(
      (id) =>
        new Promise((resolve) => {
          const [command, argv] = bbCommand(["thread", "wait", id, "--timeout", timeout]);
          const child = spawn(command, argv, { env: testEnv(), stdio: "ignore" });
          child.on("exit", resolve);
          child.on("error", resolve);
        }),
    ),
  );
}

async function createThreads() {
  const { project, machine } = demoProject();
  try {
    bbCli(["plugin", "enable", "ask-user-question"]);
  } catch {}

  const threads = [];
  for (const thread of THREADS) {
    try {
      const created = bbJson([
        "thread", "create", "--project", project, "--machine", machine,
        "--provider", thread.provider, "--title", thread.title, ...thread.args,
        "--prompt", thread.prompt,
      ]);
      threads.push({ id: created.id, ...thread });
      noteThread(created.id, thread.provider);
      log(`thread ${created.id}: ${thread.provider} "${thread.title}"`);
    } catch (error) {
      problem(`thread "${thread.title}" (${thread.provider}) not created: ${failureOf(error)}`);
    }
  }
  // A thread that asks a question stays active until the timeout: that is fine,
  // its screen is what we want to see. A failed thread is a problem.
  await waitThreads(threads.map(({ id }) => id), "280s");
  for (const thread of threads) {
    thread.state = threadState(thread.id);
    log(`thread ${thread.id}: ${thread.state}`);
    if (/error|fail|unreadable/i.test(thread.state)) {
      problem(`thread "${thread.title}" (${thread.provider}) ended as ${thread.state}`);
    }
  }
  return threads;
}

// ---------------------------------------------------------------------------
// Scanning a screen
// ---------------------------------------------------------------------------

/** Sets the language and gives the page what it needs to tell translated text. */
/**
 * The descriptions of third-party plugins on the check's bb (#391,
 * `thirdPartyTexts`): its screens do not score them. Read before each
 * language, so a catalog bb fetched late still counts; each read adds to
 * the list. Empty with --base: the check asks no bb of yours.
 */
const thirdParty = new Set();
/** The entries that came back, each reported once. */
const straysReported = new Set();
let bbAppStrings = null;

function readThirdParty() {
  if (!bb) return;
  bbAppStrings ??= new Set(
    readFileSync(join(root, "dict", "source", "bb-app.jsonl"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line).en.replace(/\s+/g, " ").trim()),
  );
  let texts;
  try {
    texts = thirdPartyTexts(
      bbJson(["plugin", "list"]),
      bbJson(["plugin", "search", ""]),
      thirdPartyDescriptions,
      bbAppStrings,
    );
  } catch (error) {
    problem(`third-party plugins' descriptions not read, they count on the screens: ${failureOf(error)}`);
    return;
  }
  const before = thirdParty.size;
  for (const text of texts) thirdParty.add(text);
  if (thirdParty.size !== before) log(`third-party plugins' descriptions not counted: ${thirdParty.size}`);
  // A dictionary entry for one of them came back (#391, docs/RELEASE.md).
  for (const { code, text } of strayDescriptions(dictionaries, [...thirdParty], bbAppStrings)) {
    if (straysReported.has(`${code}\n${text}`)) continue;
    straysReported.add(`${code}\n${text}`);
    problem(`dictionary ${code} translates a third-party plugin's description, drop the entry (#391): ${JSON.stringify(text)}`);
  }
}

async function prepareContext(context, code) {
  await context.addInitScript((value) => localStorage.setItem("bb-plugin-i18n:language", value), code);
  await context.addInitScript({ content: pageScript(inputs[code]) });
  await context.addInitScript({ content: thirdPartyScript([...thirdParty]) });
  // bb's English of each label the plugin writes over, for the popover pass's skip list (#132).
  if (POPOVERS) await context.addInitScript({ content: `window.__livecheckLabels = (${recordLabels})();` });
}

/** Waits until the translated node count stops changing; false if it never starts. */
async function settle(page) {
  const settled = await page
    .waitForFunction(
      () => {
        let count = 0;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (window.__i18nTranslated(node.data.trim())) count += 1;
        }
        const previous = window.__i18nPrevious ?? -1;
        window.__i18nPrevious = count;
        return previous === count && count > 0;
      },
      undefined,
      { timeout: 20000, polling: 700 },
    )
    .then(() => true)
    .catch(() => false);
  await page.waitForTimeout(800);
  return settled;
}

/**
 * Counts translated and English text nodes and finds clipped translations,
 * except inside `unclipped` (a selector, or null). With `scope` (a selector)
 * only what is inside the elements it matches counts: a dialog, not the
 * screen behind it. There an element counts as shown when the browser
 * renders it (a dialog is often `position: fixed`, which has no
 * offsetParent); the screens keep their rule, so their numbers do not move.
 *
 * bb itself cuts some labels; a label counts as clipped only when the English
 * it replaced fits: measured on the label's twin in a copy of the page's
 * part around it, with bb's English in every text the plugin translated
 * there (window.__i18nOriginals; the translated pieces beside it too,
 * whose width gives it its room, #383, and the row pieces the plugin
 * emptied or wrote as a value alone, window.__i18nLayoutOriginals), laid
 * out apart from the page's body for one synchronous step
 * (`inEnglishLayout` of tools/livecheck-screens.mjs, #356): the page's own
 * nodes are never written, so the plugin forgets none of its translations.
 * A label without a twin (in the top layer: a modal `<dialog>`, an open
 * popover; inside an element with code of its own) has no English layout,
 * and its cut translation counts; bb 0.52's dialogs and menus are none.
 * An element with a translation of its own is
 * checked by its own text; a label whose words sit in child elements (a
 * clamped `<p>` around a `<span>`, #72) by the element that cuts it, when
 * that holds at most three texts. Those are reported apart (`nested`,
 * `clippedNested` of report.json); the CI gate fails on them like on the
 * others (`--fail-on-nested`, #442).
 *
 * The placeholders the plugin translated are measured too, where a field
 * shows one (`placeholders`, #336), by the same rule: a cut one counts when
 * bb's English placeholder fits the field in bb's English layout (the
 * buttons beside a field take its room): on its twin in a copy of the
 * page's part around it with bb's English, laid out in a second body
 * apart from the page's for one synchronous step (an approximation; the
 * page's body stays as it was), or, where the copy has no twin of the
 * field, in the field
 * itself (`placeholderBox`,
 * `clippedPlaceholder` and `inEnglishLayout` of
 * tools/livecheck-screens.mjs). They are reported apart from the clipped
 * labels, and the CI gate does not count them yet.
 */
function scan(page, unclipped = null, scope = null) {
  return page.evaluate(scanPage, [
    USER_CONTENT_SELECTOR,
    TRANSLATE_NO.source,
    TRANSLATE_YES.source,
    unclipped,
    scope,
    PLACEHOLDER_FIELDS,
    ATTRIBUTE_PROTECTED_SELECTOR,
  ]);
}

/** For the log line of a screen: its clipped labels in child elements and placeholders, when there are any. */
const cutPlaceholders = ({ nested = [], placeholders = [] }) =>
  `${nested.length ? `  in child elements ${nested.length}` : ""}${placeholders.length ? `  placeholders ${placeholders.length}` : ""}`;

/**
 * `agentWords`: per agent thread, what the agent or its provider wrote into
 * the cards it waits on (`agentTexts`); its screens do not count them.
 */
async function checkLocale(browser, code, threads, menuThread, agentWords, queue = null) {
  const dir = join(values.out, code);
  mkdirSync(dir, { recursive: true });
  const result = { ...newLocaleResult(), compact: newLocaleResult() };
  const note = (target, screen, scanned) => {
    noteScan(target, screen, scanned);
    const share = coverage(scanned.translated, scanned.left.length);
    log(`${code} ${screen.padEnd(52)} ${share.toFixed(0).padStart(3)}%  clipped ${scanned.clipped.length}${cutPlaceholders(scanned)}`);
  };
  /** What is clipped where only clipping counts: labels, those in child elements, placeholders. */
  const noteCut = (target, screen, scanned) => {
    noteClipped(target, screen, scanned.clipped);
    noteNested(target, screen, scanned.nested);
    notePlaceholders(target, screen, scanned.placeholders);
  };

  if (POPOVERS) result.popovers = { ...newPopoverResult(), compact: newPopoverResult() };

  for (const { kind, ...options } of LAYOUTS) {
    const { width } = options.viewport;
    const phone = kind === "phone";
    const target = phone ? result.compact : result;
    const suffix = phone ? `@${width}` : "";
    const shots = kind !== "clip";
    const context = await newContext(browser, options);
    await prepareContext(context, code);
    let page = await context.newPage();
    /**
     * Opens `route` in this layout's page. After a navigation that failed (a
     * dropped connection), Chrome commits its error page only once goto has
     * rejected, and that would interrupt the next route's navigation in the
     * same page (#85): the next one gets a fresh page of this context.
     */
    const open = async (route) => {
      const url = pageUrl(base, route);
      // A fragment of the page that is open now would keep its document,
      // and what a step left in it (#132): such a route gets a fresh page.
      if (sameDocument(page.url(), url)) {
        const old = page;
        page = await context.newPage();
        await old.close().catch(() => {});
      }
      try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });
      } catch (error) {
        const failed = page;
        page = await context.newPage();
        await failed.close().catch(() => {});
        throw error;
      }
    };
    /**
     * Scores the screen, unless something covers it (`justOpened`: a route
     * was just opened, so an open dialog covers it too): such a screen is not
     * checked, its labels are not the screen's. False when not scored.
     * `agent`: what an agent wrote on the screen, not scored. `scope` (a
     * selector): only what is inside it counts, a menu and not the screen
     * behind it; a scope without a label is not scored either.
     */
    const record = async (name, justOpened = false, agent = [], scope = null) => {
      if (shots) await screenshot(page, join(dir, `${name}${suffix}.png`));
      const overlay = await page.evaluate(coveringOverlay, overlaysFor(justOpened, scope));
      if (overlay) {
        problem(`${code} ${name}@${width}: ${overlay} covers the screen`);
        return false;
      }
      if (agent.length) {
        const marked = await page.evaluate(markAgentText, [agent, AGENT_TEXT_PLACES]);
        if (marked) log(`${code} ${name}@${width}: ${marked} text(s) of the agent not counted`);
      }
      const scanned = await scan(page, unclippedIn(phone), scope);
      if (scope && !scanned.translated && !scanned.left.length) {
        problem(`${code} ${name}@${width}: no label in ${scope}`);
        return false;
      }
      if (shots) note(target, `${name}${suffix}`, scanned);
      else noteCut(target, `${name}@${width}`, scanned);
      return true;
    };
    /**
     * Notes the clipped labels inside `scope` under `name` and counts them;
     * nothing is scored. A scope without a label is an error: nothing was
     * measured.
     */
    const clipsOf = async (name, scope) => {
      const scanned = await scan(page, unclippedIn(phone), scope);
      if (!scanned.translated && !scanned.left.length) throw new Error(`no label to measure in ${scope}`);
      noteCut(target, shots ? `${name}${suffix}` : `${name}@${width}`, scanned);
      return scanned.clipped.length;
    };
    const steps = { code, width, record, clipsOf, change: Boolean(bb) };
    /**
     * From the first of the GitHub plugin's screens (#255) to the end of
     * the layout, its context closed, the check answers the browser's
     * requests to GitHub itself (`githubRequest`: an avatar gets a pixel,
     * anything else fails), in every page of the context, so that no page
     * of the plugin still open reaches GitHub. The plugin's routes come
     * last (ROUTES); before them the requests go as they did (bb's catalog
     * shows a publisher's GitHub avatar, else initials). Playwright reads
     * no HTTP cache while a route is on.
     */
    let githubGuarded = false;
    const guardGithub = async () => {
      if (githubGuarded) return;
      githubGuarded = true;
      await context.route(githubUrl, githubRequest);
    };
    // The usage panel shows this machine's providers' windows: with the agent threads' logins (#206).
    const windows = !values["no-threads"];
    /**
     * The window title of the route just scored (#110, `titleVerdict`),
     * counted apart from its labels. On a thread's screen it is the
     * thread's title, which is not counted; where the check knows the
     * thread (`thread`, its title), a title that is not the thread's is a
     * problem (#106).
     */
    const checkTitle = async (name, thread) => {
      // The title and the address as they are now, with what the page recorded.
      const { history, now } = await page.evaluate(() => ({
        history: (window.__i18nTitles ?? []).slice(),
        now: { title: document.title, pathname: location.pathname, search: location.search },
      }));
      const verdict = titleVerdict(history, titleRulesOf[code], countsAsEnglish, thread, now);
      if (verdict?.trap) {
        problem(`${code} ${name}@${width}: the window title is "${verdict.title}", not the thread's title "${verdict.english}" (#106)`);
      }
      noteTitle(target, `${name}${suffix}`, verdict);
    };
    /**
     * `prepare`: what is done on the route after it settled, before it is
     * scored; `screen`: the part of the page that is its screen (ROUTE_STEPS);
     * `thread`: the title of the thread whose screen it is, where known.
     */
    const visit = async (route, name, agent = [], prepare = null, screen = null, thread = null) => {
      try {
        await open(route);
        if (!(await settle(page))) {
          problem(`${code} ${name}@${width}: no translated label appeared`);
          if (shots) await screenshot(page, join(dir, `${name}${suffix}.png`));
          return false;
        }
        if (prepare) await prepare();
        const scored = await record(name, true, agent, screen);
        if (scored && shots) await checkTitle(name, thread);
        return scored;
      } catch (error) {
        problem(`${code} ${name}@${width}: ${String(error).split("\n")[0].slice(0, 120)}`);
        return false;
      }
    };
    /**
     * The popover pass of this layout (#132): at desktop width and on the
     * phone, not in the layout that only measures clipped labels (the same
     * popovers as at desktop width). Each trigger once per layout (`seen`),
     * each title tooltip once (`titles`), at most `perLayout` in all.
     */
    const popovers =
      POPOVERS && kind !== "clip"
        ? {
            code,
            width,
            phone,
            suffix,
            shots,
            dir,
            limits: POPOVERS.limits,
            target: phone ? result.popovers.compact : result.popovers,
            seen: new Set(),
            left: new Set(),
            titles: new Set(),
            names: new Set(),
            budget: { left: POPOVERS.limits.perLayout },
            page: () => page,
            // The route anew, after a popover that did not close or left it,
            // in a fresh page: a route with a fragment would keep the document
            // and what the pass left in it.
            reopen: async (route) => {
              try {
                const old = page;
                page = await context.newPage();
                await old.close().catch(() => {});
                await open(route);
                await settle(page);
              } catch {}
            },
          }
        : null;
    /**
     * The one action the check takes (#453): "Copy link" of a thread's
     * menu, its toast scored like a popover, at desktop width (the phone's
     * is in `checkPhoneMenus`), on the check's own throwaway bb only. On
     * the home screen right after its popover pass, in the page as the
     * pass left it; where the menu does not open there (what the pass
     * hovered last may still cover the row), once more in the home screen
     * opened anew, as at the end of the layout when the home screen was not
     * checked.
     */
    let toasted = !(popovers && kind === "full" && bb && menuThread);
    const desktopToast = async () => {
      toasted = true;
      const tries = new URL(page.url()).pathname === "/" ? [false, true] : [true];
      for (const fresh of tries) {
        let items = null;
        try {
          if (fresh) {
            await open("/");
            if (!(await settle(page))) throw new Error("no translated label appeared");
          } else {
            // Away from what the pass hovered last, so that its tooltip goes.
            const { width: wide, height } = page.viewportSize();
            await page.mouse.move(wide - 2, height - 2);
          }
          const row = page.locator(`${SIDEBAR} .bb-thread-title`).and(page.locator(`[title="${cssString(menuThread.title)}"]`)).first();
          await row.scrollIntoViewIfNeeded({ timeout: 5000 });
          await row.click({ button: "right", timeout: 5000 });
          await page
            .locator(OPEN_MENU)
            .locator('[role="menuitem"]')
            .filter({ hasText: exactText(spellings(code, TOAST_STEP.item)) })
            .first()
            .waitFor({ state: "visible", timeout: POPUP_WAIT_MS });
          items = MENU_ITEMS;
        } catch (error) {
          if (!fresh) {
            log(`${code} thread-menu@${width}: the thread's menu did not open for "${TOAST_STEP.item}" where the home screen's pass left it (${error?.name ?? "Error"}); once more`);
            continue;
          }
          popoverProblem(`${code} thread-menu@${width}: the thread's menu did not open for "${TOAST_STEP.item}" (${error?.name ?? "Error"})`);
          return;
        }
        await page.waitForTimeout(POPUP_SETTLE_MS);
        await copyLinkToast(page, items, popovers, "thread-menu", menuThread.id);
        return;
      }
    };
    for (const route of ROUTES) {
      if (githubRoute(route)) {
        // Not set up: one problem says so (`turnOnGithub`).
        if (GITHUB && !githubReady) continue;
        // The layout that only measures clipped labels takes the issues'
        // list alone (#255): the panel's header (Refresh, the sync's
        // summary, at breakpoints of their own) in the room of 1100 px.
        // There the lists' rows are laid out as on the phone (their
        // container is below 48rem), which 390 px measures with less room,
        // as it does the issue's page; CI's time per language is short.
        if (kind === "clip" && githubPath(route) !== GITHUB_ROUTES[0]) continue;
        // From the plugin's first screen on, nothing reaches GitHub (#255, `githubUrl`).
        await guardGithub();
      }
      const name = slug(route);
      const { screen = null, expand, shows = [], seeded = [], selects = [], panels = [], fields = [], columns = null, descriptions = false } = routeSteps(githubPath(route) ?? route) ?? {};
      const where = `${code} ${name}@${width}`;
      const labels = [...shows, ...(steps.change ? seeded : [])];
      const prepare =
        expand || labels.length
          ? async () => {
              if (expand) await expandAll(page, expand, where);
              const waited = await expectLabels(page, code, labels, where, screen);
              // Without a section to open, what the labels waited for (a
              // plugin's Capabilities) may have come after the screen
              // settled; labels that were there already settled with it.
              if (!expand && waited && !(await settle(page))) throw new Error("no translated label appeared");
            }
          : null;
      if (!(await visit(route, name, [], prepare, screen))) continue;
      // The sidebar's usage panel, on the home screen (#206); the phone's
      // is in its drawer (`checkPhoneMenus`).
      if (route === "/" && !phone) await checkUsagePanel(page, USAGE_PANEL.desktop, USAGE_PANEL.home, { code, width, record, windows });
      // A select's reopen that failed leaves a fresh, empty page (a dropped
      // connection, `open`, #85) or one without the app (no translated
      // label): the route's steps after it are not checked, each a problem
      // that says why, rather than fail on it.
      let lost = null;
      const reopen = async () => {
        try {
          await open(route);
          if (!(await settle(page))) throw new Error("no translated label appeared");
        } catch (error) {
          lost = stepFailure(error);
          throw error;
        }
      };
      const notChecked = (step) =>
        problem(`${code} ${name}-${step.name}@${width}: not checked, the route did not load again (${lost})`);
      // A list's column headers (#255): a label that runs into the next
      // column, which no clip shows; where bb hides them, nothing.
      if (columns) {
        const measured = shots ? `${name}-columns${suffix}` : `${name}-columns@${width}`;
        try {
          const labels = columns.labels.map((english) => [english, spellings(code, english)]);
          const { rows, shown, clipped } = await page.evaluate(columnHeaderClips, [columns.row, labels, COLUMN_GAP_PX]);
          if (!rows) throw new Error(`no row of column headers (${columns.row})`);
          noteNested(target, measured, clipped);
          log(`${code} ${measured.padEnd(52)} ${shown ? `${shown} row(s) of column headers measured, clipped ${clipped.length}` : "column headers hidden at this width"}`);
        } catch (error) {
          problem(`${code} ${name}-columns@${width}: ${stepFailure(error)}`);
        }
      }
      for (const select of selects) {
        if (lost) notChecked(select);
        else await checkSelect(page, select, name, { ...steps, reopen });
      }
      for (const panel of panels) {
        if (lost) notChecked(panel);
        else await checkPanel(page, panel, name, steps);
      }
      for (const field of fields) {
        if (lost) notChecked(field);
        else await checkField(page, field, name, steps);
      }
      // Every description of the catalog in a card of each width (#448).
      if (descriptions) {
        const measured = shots ? `${name}-descriptions${suffix}` : `${name}-descriptions@${width}`;
        try {
          const { widths, clipped } = await page.evaluate(catalogDescriptionClips, catalogTexts[code]);
          noteNested(target, measured, clipped);
          log(
            `${code} ${measured.padEnd(52)} ${CATALOG_DESCRIPTIONS.length} descriptions at ${widths.map((w) => `${w}px`).join(", ")}, clipped ${clipped.length}`,
          );
        } catch (error) {
          problem(`${code} ${name}-descriptions@${width}: ${String(error).split("\n")[0].slice(0, 120)}`);
        }
      }
      // Last on the route: what it opens is gone with the next route.
      if (popovers && !lost) await checkPopovers(popovers, name, route, screen);
      if (route === "/" && !toasted && !lost) await desktopToast();
    }
    if (shots) {
      for (const { id, title } of threads) {
        const agent = agentWords.get(id) ?? [];
        if (!(await visit(`/threads/${id}`, `thread-${id}`, agent, null, null, title))) continue;
        // Scroll to the end, then expand collapsed tool groups and look again.
        if (phone) {
          await page.evaluate(() => {
            for (const element of document.querySelectorAll("*")) {
              if (element.scrollHeight > element.clientHeight + 1) element.scrollTop = element.scrollHeight;
            }
          });
        } else {
          await page.mouse.move(700, 500);
          for (let i = 0; i < 10; i += 1) await page.mouse.wheel(0, 3000);
        }
        // Look the toggles up again after every click (opening one group can
        // shift or re-mount the others), each tried once and clicked through
        // its handle. Best effort: a toggle may stay collapsed on purpose.
        let stuck = 0;
        for (let i = 0; i < 12; i += 1) {
          const toggle = await page
            .locator('button[aria-expanded="false"]:not([data-livecheck-tried])')
            .filter({ visible: true })
            .first()
            .elementHandle({ timeout: 1000 })
            .catch(() => null);
          if (!toggle) break;
          await toggle.evaluate((element) => (element.dataset.livecheckTried = ""));
          await toggle.click({ timeout: 2000 }).catch(() => {});
          await page.waitForTimeout(300);
          const opened = await toggle
            .evaluate((element) => !element.isConnected || element.getAttribute("aria-expanded") !== "false")
            .catch(() => true);
          if (!opened) stuck += 1;
        }
        if (stuck) log(`${code} thread-${id}-expanded${suffix}: ${stuck} toggle(s) stayed collapsed`);
        await page.waitForTimeout(1500);
        await record(`thread-${id}-expanded`, false, agent);
        // The thread's own menus and pickers: its header, the composer's.
        if (popovers) await checkPopovers(popovers, `thread-${id}`, `/threads/${id}`);
      }
    }
    // A thread's queue (#393): folded, then open, and every status of bb's
    // measured in its first row.
    if (shots && queue) {
      const { folded, open, toggle, row, status } = QUEUE_SCREEN_STEPS;
      // bb opens the queue where there is room (a desktop's composer), and
      // folds it on a phone: folded first, its header shows the status.
      const shown = async () => {
        await page.waitForSelector(folded.scope, { state: "visible", timeout: 15000 });
        const fold = page.locator(`${folded.scope} > button[aria-expanded="true"]`);
        if ((await fold.count()) > 0) await fold.first().click({ timeout: 5000 });
        await page.waitForSelector(status, { state: "visible", timeout: 15000 });
        // The header bb renders anew is translated in the plugin's next pass.
        await settle(page);
      };
      if (await visit(`/threads/${queue.id}`, folded.name, [], shown, folded.scope, queue.title)) {
        try {
          await page.locator(toggle).first().click({ timeout: 5000 });
          await page.waitForSelector(row, { state: "visible", timeout: 15000 });
          await settle(page);
          await record(open.name, false, [], open.scope);
          const clipped = await page.evaluate(queuedStatusClips, queueStatuses[code]);
          noteClipped(target, `queue-statuses${suffix}`, clipped);
          log(`${code} ${`queue-statuses${suffix}`.padEnd(52)} ${QUEUE_STATUSES.length} statuses measured, clipped ${clipped.length}`);
        } catch (error) {
          problem(`${code} ${open.name}@${width}: ${String(error).split("\n")[0].slice(0, 120)}`);
        }
      }
    }
    if (!toasted) await desktopToast();
    if (phone) await checkPhoneMenus(page, code, menuThread, record, popovers);
    // The plugin hands what it collected on in batches, the next one at most
    // its delay after a new string (#133): the last one before the window goes.
    if (collecting && kind !== "clip") await page.waitForTimeout(COLLECT_FLUSH_MS);
    await context.close();
  }
  return result;
}

/** A little longer than the plugin's delay before it hands a batch of untranslated strings on (src/translator.ts `flushDelayMs`, 2 s). */
const COLLECT_FLUSH_MS = 2500;

/**
 * The sidebar's usage panel (#206, USAGE_PANEL): opened with its trigger in
 * the sidebar `within`, scored as the screen `name` inside the panel only
 * (`record`; in the layout that only measures clipped labels, measured),
 * then closed again. What fails is a problem of that screen.
 *
 * bb opens it on a usage source of its own choosing: with Account Pooler
 * turned on (EXPERIMENTS) that is the pool, which has no account, so the
 * panel shows its empty state (CI's, without provider logins). With
 * `windows` (a run with the agent threads, whose providers are signed in)
 * this machine is picked in the panel's source menu instead, and its
 * providers' accounts must be shown before the panel is scored: each with
 * its usage windows where the provider reports them, else with bb's word
 * why not (a provider signed in with an API key reads no plan usage). The
 * log says how many of each.
 */
async function checkUsagePanel(page, within, name, { code, width, record, windows = false }) {
  // What `usagePanelState` reads: the panel, bb's loading text in this language's spellings, accounts, windows.
  const usageState = [`${within} ${USAGE_PANEL.panel}`, spellings(code, USAGE_PANEL.loading), USAGE_PANEL.account, USAGE_PANEL.window];
  const trigger = page.locator(`${within} ${USAGE_PANEL.trigger}`).filter({ visible: true }).first();
  const panel = page.locator(`${within} ${USAGE_PANEL.panel}`).first();
  const loaded = async () => {
    const done = await page
      .waitForFunction(
        `(() => { const state = (${usagePanelState})(${JSON.stringify(usageState)}); return Boolean(state) && !state.refreshing && !state.loading && (${!windows} || state.accounts > 0); })()`,
        undefined,
        { timeout: 30000, polling: 300 },
      )
      .then(() => true)
      .catch(() => false);
    if (!done) {
      const state = await page.evaluate(usagePanelState, usageState);
      throw new Error(`the usage panel did not finish loading${windows ? " this machine's providers" : ""} (${JSON.stringify(state)})`);
    }
  };
  try {
    await trigger.scrollIntoViewIfNeeded({ timeout: 10000 });
    if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click({ timeout: 5000 });
    await panel.waitFor({ state: "visible", timeout: 5000 });
    // It grows open, then bb loads the usage into it and the plugin
    // translates what came.
    await page.waitForTimeout(1500);
    if (windows) {
      await panel.locator(USAGE_PANEL.picker).first().click({ timeout: 5000 });
      const machine = page.locator(OPEN_MENUS.map((menu) => `${menu} ${USAGE_PANEL.machine}`).join(", ")).first();
      await machine.waitFor({ state: "visible", timeout: 5000 }).catch(() => {
        throw new Error("the usage panel's source menu offers no machine");
      });
      await machine.click({ timeout: 5000 });
      await page.locator(OPEN_MENU).first().waitFor({ state: "hidden", timeout: 5000 }).catch(() => {});
    }
    // As bb shows it once its usage came, not while bb still loads it: with
    // `windows`, each provider's account (its windows, or bb's word why
    // there are none: a sign-in hint, a plan it cannot read); without, the
    // pool's empty state. Again after the translation settled.
    await loaded();
    await settle(page);
    await loaded();
    if (windows) {
      const { accounts, windows: shown } = await page.evaluate(usagePanelState, usageState);
      log(`${code} ${name}@${width}: this machine, ${accounts} provider account(s), ${shown} usage window(s)`);
    }
    await record(name, false, [], `${within} ${USAGE_PANEL.panel}`);
  } catch (error) {
    problem(`${code} ${name}@${width}: ${stepFailure(error)}`);
  } finally {
    try {
      if ((await trigger.getAttribute("aria-expanded", { timeout: 2000 })) === "true") {
        await trigger.click({ timeout: 5000 });
        await panel.waitFor({ state: "hidden", timeout: 5000 });
      }
    } catch (error) {
      problem(`${code} ${name}@${width}: the usage panel did not close: ${stepFailure(error)}`);
    }
  }
}

/** Presses and holds like a finger: bb opens the thread menu on a long press. */
async function longPress(page, locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("not visible");
  const point = { x: box.x + Math.min(box.width / 2, 120), y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await page.waitForTimeout(900);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach().catch(() => {});
}

/**
 * Phone-only screens: the sidebar drawer and the long-press menu of a thread
 * row in it (the given thread's row, else the first one in the drawer).
 */
async function checkPhoneMenus(page, code, menuThread, record, popovers = null) {
  const width = page.viewportSize().width;
  const sidebar = page.locator('[role="dialog"] [data-sidebar="sidebar"]');
  try {
    // Home was recorded already; only open it again.
    await page.goto(pageUrl(base, "/"), { waitUntil: "domcontentloaded", timeout: 25000 });
    if (!(await settle(page))) {
      problem(`${code} drawer@${width}: no translated label appeared`);
      return;
    }
    await page.locator('[data-sidebar="trigger"]').first().click({ timeout: 5000 });
    await sidebar.first().waitFor({ state: "visible", timeout: 5000 });
    await page.waitForTimeout(1000);
    if (!(await record("drawer"))) return;
  } catch (error) {
    problem(`${code} drawer@${width}: ${String(error).split("\n")[0].slice(0, 120)}`);
    return;
  }
  // The usage panel in the drawer's footer (#206), closed again before the row's menu.
  await checkUsagePanel(page, USAGE_PANEL.phone, USAGE_PANEL.drawer, { code, width, record, windows: !values["no-threads"] });
  try {
    const titles = sidebar.locator(".bb-thread-title");
    const row = menuThread
      ? titles.and(page.locator(`[title="${menuThread.title.replace(/["\\]/g, "\\$&")}"]`)).first()
      : titles.first();
    await row.waitFor({ state: "attached", timeout: 10000 });
    await row.scrollIntoViewIfNeeded({ timeout: 5000 });
    // The thread menu is a dialog that opens now (marked: the ones already
    // there) and offers the thread's "Copy link" action.
    await page.evaluate(() => {
      for (const dialog of document.querySelectorAll('[role="dialog"]')) dialog.dataset.livecheckSeen = "";
    });
    await longPress(page, row);
    const copyLink = [dictionaries[code]["Copy link"], "Copy link"].filter(Boolean);
    await page.waitForFunction(
      (labels) =>
        [...document.querySelectorAll('[role="dialog"]:not([data-livecheck-seen])')].some(
          (dialog) =>
            dialog.getClientRects().length > 0 &&
            [...dialog.querySelectorAll('button, [role="menuitem"]')].some((item) =>
              labels.some((label) => item.textContent.includes(label)),
            ),
        ),
      copyLink,
      { timeout: 5000 },
    );
    await page.waitForTimeout(1000);
    if ((await record("thread-menu")) && popovers && bb && menuThread) {
      // The one action the check takes (#453), in the phone's thread menu:
      // only on the thread the check knows, whose link it can tell.
      const items = ["button", '[role="menuitem"]'].map((item) => `[role="dialog"]:not([data-livecheck-seen]) ${item}`).join(", ");
      await copyLinkToast(page, items, popovers, "thread-menu", menuThread.id);
    }
  } catch (error) {
    problem(`${code} thread-menu@${width}: ${String(error).split("\n")[0].slice(0, 120)}`);
  }
  // The popover pass in the drawer (#132), last: the sidebar's menus open
  // in drawers of their own there, and only a problem of the pass can come
  // of it.
  if (!popovers) return;
  try {
    await page.goto(pageUrl(base, "/"), { waitUntil: "domcontentloaded", timeout: 25000 });
    if (!(await settle(page))) throw new Error("no translated label appeared");
    await page.locator('[data-sidebar="trigger"]').first().click({ timeout: 5000 });
    await sidebar.first().waitFor({ state: "visible", timeout: 5000 });
    await page.waitForTimeout(1000);
    await checkPopovers(popovers, "drawer", "/", '[role="dialog"] [data-sidebar="sidebar"]');
  } catch (error) {
    popoverProblem(`${code} drawer@${width}: the drawer did not open for the popover pass (${error?.name ?? "Error"})`);
  }
}

// ---------------------------------------------------------------------------
// Steps on a route (ROUTE_STEPS of tools/livecheck-screens.mjs, #328)
// ---------------------------------------------------------------------------

/** Every spelling of bb's English `label` in a language (`spellingsOf`). */
const spellings = (code, label) => spellingsOf(label, dictionaries[code], contextEntries[code]);

/** The first line of an error, for a problem of a step. */
const stepFailure = (error) => String(error).split("\n")[0].slice(0, 120);

/** How long `expandAll` waits for the first trigger. */
const FIRST_TRIGGER_MS = 10000;

/**
 * Opens every collapsed section whose trigger matches `selector`, one at a
 * time (opening one may re-render the others), and lets the translation of
 * what came in settle. Nothing to open is a problem: the screen would be
 * scored without the labels it is meant to show. The first trigger may come
 * after the screen settled (a plugin's Capabilities load on their own,
 * about 3 s after the page, #363), so it is waited for longer than the next.
 */
async function expandAll(page, selector, where) {
  let opened = 0;
  for (let i = 0; i < 10; i += 1) {
    const trigger = await page
      .locator(selector)
      .filter({ visible: true })
      .first()
      .elementHandle({ timeout: opened ? 1000 : FIRST_TRIGGER_MS })
      .catch(() => null);
    if (!trigger) break;
    await trigger.click({ timeout: 5000 });
    await page.waitForFunction(
      (element) => !element.isConnected || element.getAttribute("aria-expanded") !== "false",
      trigger,
      { timeout: 5000 },
    );
    opened += 1;
  }
  if (!opened) problem(`${where}: nothing to expand (${selector})`);
  // As on the route's first load: without it the screen is not scored.
  if (!(await settle(page))) throw new Error("no translated label appeared after expanding");
}

/** Marks the panel being checked, and the ones that were there before it opened. */
const PANEL_MARK = "data-livecheck-panel";
const SEEN_MARK = "data-livecheck-seen";
const OPEN_MENU = OPEN_MENUS.join(", ");
const MENU_ITEMS = menuItems(OPEN_MENUS);

/**
 * After `expandAll`: every label of `labels` (bb's English) is on the page,
 * inside `screen` (a selector) where the route has one, in any of its
 * spellings, so the section showed what it is meant to and not only a
 * placeholder. A missing one is a problem. The first is waited for as long
 * as `expandAll`'s first trigger: it may come after the screen settled.
 * Returns whether one was not on the page yet as the language spells it
 * (it was waited for, is missing or still showed bb's English): only then
 * may the screen have changed after it settled.
 */
async function expectLabels(page, code, labels, where, screen = null) {
  const within = screen ? page.locator(screen) : page;
  let waited = false;
  for (const [index, label] of labels.entries()) {
    const all = spellings(code, label);
    // Already there only as the language spells it: one still in bb's
    // English may have come after the screen settled, before the plugin's
    // next pass.
    const translated = all.filter((text) => text !== label);
    const ready = within.getByText(exactText(translated.length ? translated : all)).filter({ visible: true }).first();
    if (await ready.isVisible().catch(() => false)) continue;
    waited = true;
    const shown = within.getByText(exactText(all)).filter({ visible: true }).first();
    const found = await shown
      .waitFor({ state: "visible", timeout: index === 0 ? FIRST_TRIGGER_MS : 5000 })
      .then(() => true)
      .catch(() => false);
    if (!found) problem(`${where}: "${label}" is not shown`);
  }
  return waited;
}

/**
 * A single-select menu of a route (ROUTE_STEPS `selects`): the open menu is
 * scored as the screen `<screen>-<name>`; with `change` (the check's own
 * throwaway bb) every option is then picked once and the trigger checked for
 * clipped labels with it. Once another option was clicked, whatever happens
 * next, the option selected before is picked again at the end (unless the
 * trigger shows it already), and `reopen` (the route loaded anew) shows that
 * bb kept it; that it did not is a problem of its own.
 *
 * The trigger is looked up by its label every time, not held: bb may put a
 * new button in its place after a pick.
 */
async function checkSelect(page, { label, name }, screen, { code, width, record, clipsOf, change, reopen }) {
  const where = `${code} ${screen}-${name}@${width}`;
  const triggers = spellings(code, label)
    .map((text) => `button[aria-haspopup="menu"][aria-label="${cssString(text)}"]`)
    .join(", ");
  const trigger = page.locator(triggers).first();
  const menu = page.locator(OPEN_MENU).first();
  const items = page.locator(MENU_ITEMS);
  /** The label the trigger shows now; null without a trigger. */
  const showing = async () => (await page.evaluate(readSelect, [triggers, null])).current;
  /**
   * Until the trigger can be used and shows `want`, in the plugin's words.
   * While its settings load bb shows the default on a disabled trigger, and
   * keeps it there when they fail to load: that is not what bb saved.
   */
  const showsSoon = (want) =>
    page.waitForFunction(
      `(() => {
        const button = document.querySelector(${JSON.stringify(triggers)});
        const usable = Boolean(button && !button.disabled && button.getAttribute("aria-disabled") !== "true" && button.getClientRects().length);
        return usable && (${readSelect})(${JSON.stringify([triggers, null])}).current === ${JSON.stringify(want)};
      })()`,
      undefined,
      { timeout: 5000, polling: 200 },
    );
  let shown = null;
  const open = async () => {
    await trigger.click({ timeout: 5000 });
    await menu.waitFor({ state: "visible", timeout: 5000 });
    shown = await menu.elementHandle();
    // The menu fades in, and the plugin translates what it brings.
    await page.waitForTimeout(500);
  };
  // Closed, and past its fade or slide: a click on the trigger while the
  // menu goes does not open it again.
  const closed = async () => {
    await page.waitForFunction(
      (element) => !element.isConnected || element.getAttribute("data-state") !== "open",
      shown,
      { timeout: 5000 },
    );
    await page.waitForTimeout(500);
  };
  let titles = [];
  let before = null;
  // `changed`: an option other than the selected one was clicked, so the
  // one selected before has to come back. `selected`: what the trigger
  // shows now, null while a pick is under way or failed.
  let changed = false;
  let selected = null;
  const pick = async (index) => {
    await open();
    if (titles[index] !== selected) {
      changed = true;
      selected = null;
    }
    await items.nth(index).click({ timeout: 5000 });
    await closed();
    await showsSoon(titles[index]);
    selected = titles[index];
    await page.waitForTimeout(300);
  };
  try {
    await trigger.scrollIntoViewIfNeeded({ timeout: 5000 });
    await open();
    await record(`${screen}-${name}`, false, [], OPEN_MENU);
    ({ current: before, titles } = await page.evaluate(readSelect, [triggers, MENU_ITEMS]));
    await page.keyboard.press("Escape");
    await closed();
    if (!titles.length) {
      problem(`${where}: the menu has no options`);
      return;
    }
    if (!change) return;
    if (!titles.includes(before)) {
      problem(`${where}: the selected option ("${before}") is not in the menu; no option picked`);
      return;
    }
    selected = before;
    let clipped = 0;
    for (let index = 0; index < titles.length; index += 1) {
      await pick(index);
      clipped += await clipsOf(`${screen}-${name}-${index + 1}`, triggers);
      // Still this option: bb did not take the choice back while it was measured.
      const after = await showing();
      if (after !== titles[index]) {
        selected = null;
        throw new Error(`the trigger went back to "${after}" while option ${index + 1} was measured`);
      }
    }
    log(`${code} ${`${screen}-${name}-1…${titles.length}@${width}`.padEnd(52)} each option picked, clipped ${clipped}`);
  } catch (error) {
    problem(`${where}: ${stepFailure(error)}`);
    await page.keyboard.press("Escape").catch(() => {});
  } finally {
    if (changed) {
      try {
        await page.waitForTimeout(500);
        if (selected !== before) await pick(titles.indexOf(before));
        // bb saved it: the route loaded anew shows it too.
        await reopen();
        await showsSoon(before);
      } catch (error) {
        problem(`${where}: the option selected before ("${before}") may not be back: ${stepFailure(error)}`);
      }
    }
  }
}

/**
 * An inline panel of a route (ROUTE_STEPS `panels`): opened with its button,
 * scored as the screen `<screen>-<name>` (only the panel), closed again.
 */
async function checkPanel(page, { open, within, panel, close, name }, screen, { code, width, record }) {
  const marks = [PANEL_MARK, SEEN_MARK];
  try {
    // The panel is the one that opens now, not one that was there before.
    await page.locator(panel).evaluateAll((list, mark) => list.forEach((element) => element.setAttribute(mark, "")), SEEN_MARK);
    const button = page.locator(`${within} button`).filter({ hasText: exactText(spellings(code, open)) }).first();
    await button.scrollIntoViewIfNeeded({ timeout: 5000 });
    await button.click({ timeout: 5000 });
    const shown = page.locator(panel).and(page.locator(`:not([${SEEN_MARK}])`)).first();
    await shown.waitFor({ state: "visible", timeout: 5000 });
    await shown.evaluate((element, mark) => element.setAttribute(mark, ""), PANEL_MARK);
    await shown.scrollIntoViewIfNeeded({ timeout: 5000 });
    await page.waitForTimeout(500);
    await record(`${screen}-${name}`, false, [], `[${PANEL_MARK}]`);
    await shown.locator("button").filter({ hasText: exactText(spellings(code, close)) }).first().click({ timeout: 5000 });
    await shown.waitFor({ state: "hidden", timeout: 5000 });
  } catch (error) {
    problem(`${code} ${screen}-${name}@${width}: ${stepFailure(error)}`);
  } finally {
    await page
      .locator(marks.map((mark) => `[${mark}]`).join(", "))
      .evaluateAll((list, names) => list.forEach((element) => names.forEach((mark) => element.removeAttribute(mark))), marks)
      .catch(() => {});
  }
}

/**
 * A text field's popup that opens on its focus (ROUTE_STEPS `fields`, the
 * GitHub plugin's query suggestions, #255): the field is focused, never
 * typed into, the popup that opens now is scored as the screen
 * `<screen>-<name>` (only the popup), and the field is left again, which
 * closes it.
 */
async function checkField(page, { field, popup, name }, screen, { code, width, record }) {
  const marks = [PANEL_MARK, SEEN_MARK];
  const input = page.locator(field).first();
  let blurred = false;
  try {
    // The popup is the one that opens now, not one that was there before.
    await page.locator(popup).evaluateAll((list, mark) => list.forEach((element) => element.setAttribute(mark, "")), SEEN_MARK);
    await input.scrollIntoViewIfNeeded({ timeout: 5000 });
    await input.focus({ timeout: 5000 });
    const shown = page.locator(popup).and(page.locator(`:not([${SEEN_MARK}])`)).first();
    await shown.waitFor({ state: "visible", timeout: 5000 });
    await shown.evaluate((element, mark) => element.setAttribute(mark, ""), PANEL_MARK);
    await page.waitForTimeout(500);
    await record(`${screen}-${name}`, false, [], `[${PANEL_MARK}]`);
    blurred = true;
    await input.blur({ timeout: 5000 });
    await shown.waitFor({ state: "hidden", timeout: 5000 });
  } catch (error) {
    problem(`${code} ${screen}-${name}@${width}: ${stepFailure(error)}`);
  } finally {
    // The field lets go also after an error, so that its popup closes.
    if (!blurred) await input.blur({ timeout: 1000 }).catch(() => {});
    await page
      .locator(marks.map((mark) => `[${mark}]`).join(", "))
      .evaluateAll((list, names) => list.forEach((element) => names.forEach((mark) => element.removeAttribute(mark))), marks)
      .catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// The popover pass (#132, tools/livecheck-popovers.mjs)
// ---------------------------------------------------------------------------

/**
 * What the popover pass could not do: a popup that did not close, a trigger
 * that left the page. Reported in the pass's own section (report.json
 * `popovers.problems`); they leave the run complete and its exit code as
 * it is, as the pass is outside the gate.
 */
const popoverProblems = [];
const popoverProblem = (text) => {
  popoverProblems.push(text);
  log(`popover problem: ${text}`);
};

/**
 * A trigger's English label as the report may name it (#132): one of bb's
 * strings or a dictionary's entry, else null: a label bb builds around a
 * name ("<machine> actions", a thread's title), which the report and its
 * screenshots' names must not carry; `popoverScreen` numbers it instead.
 */
const publicLabel = (code, english) =>
  english && (BB_LABELS.has(english) || Object.hasOwn(dictionaries[code], english)) ? english : null;

/** What the pass's report says instead of a text that is none of bb's: a name, someone's words. */
const HIDDEN_TEXT = "(none of bb's strings or templates: a name or someone's words)";
/** What it says instead of a translated label it cannot tell from a name. */
const HIDDEN_LABEL = "(a label that is not a translation of the dictionary: it may hold a name)";

/**
 * A text of a popover as the report may list it (#132): one of bb's
 * strings, else the template of the language's (patterns and name hints)
 * it is an instance of ("<machine> actions" is "{name} actions"), else
 * HIDDEN_TEXT. A machine's name, a thread's title or an agent's words never
 * reach report.json, report.md or the pull request comment.
 */
function publicText(code, text) {
  const key = text.replace(/\s+/g, " ").trim();
  const base = TRAILING_PUNCTUATION.exec(key)?.[1];
  if (BB_LABELS.has(key) || (base !== undefined && BB_LABELS.has(base))) return key;
  return popoverWords[code].templates.match(key)?.template ?? HIDDEN_TEXT;
}

/**
 * A popover's scan as the report may keep it (`publicText`): the English
 * left by bb's string or template; a clipped label, one in child elements
 * or a placeholder by its text only where that is a translation of the
 * dictionary (else HIDDEN_LABEL), a placeholder's English by `publicText`.
 * The counts stay as they are.
 */
function publicScan(code, scanned) {
  const translations = popoverWords[code].translations;
  const label = (item) => ({ ...item, text: translations.has(item.text) ? item.text : HIDDEN_LABEL });
  return {
    ...scanned,
    left: scanned.left.map((text) => publicText(code, text)),
    clipped: scanned.clipped.map(label),
    nested: scanned.nested.map(label),
    placeholders: scanned.placeholders.map((item) => ({ ...label(item), english: publicText(code, item.english) })),
  };
}

/**
 * A popover's screen name once in a layout (`ctx.names`): the same label
 * in another part of bb (the sidebar's "More" and a row's) gets its
 * trigger's number too. `base` without the layout's suffix.
 */
function uniqueName(ctx, base, number) {
  let name = `${base}${ctx.suffix}`;
  if (ctx.names.has(name)) name = `${base}-${number}${ctx.suffix}`;
  ctx.names.add(name);
  return name;
}

/**
 * How long a trigger gets after the pointer came onto it, before it is read
 * again and clicked: longer than bb's hover delays (its split view's menu
 * opens 400 ms after the pointer came), so that a menu a hover opens is
 * seen and scored without a click.
 */
const HOVER_SETTLE_MS = 450;
/** How long a trigger that opens on a hover (`hoverIntent`) gets to show its popup; it is never clicked. */
const HOVER_MENU_MS = 1000;

/** How long a popup gets to come in and be translated before it is scored. */
const POPUP_SETTLE_MS = 400;
/** How long a click on a trigger may take, and a popup to show or to go. */
const POPUP_WAIT_MS = 1500;
/** After a popup went: Radix gives the page back its pointer events once its fade is over. */
const POPUP_GONE_MS = 200;

/** Until the popup the pass scored is gone; false when it is still there after POPUP_WAIT_MS. */
const popupGone = (page) =>
  page
    .waitForFunction(`!(${popupOpen})(${JSON.stringify(POPUP_MARK)})`, undefined, { timeout: POPUP_WAIT_MS, polling: 100 })
    .then(() => true)
    .catch(() => false);

/**
 * Closes the popup the pass scored: Escape, and Escape once more. Never a
 * click: not elsewhere (it could hit a control), not on the trigger (a
 * second click may act: a context menu's row is a link, a trigger may
 * toggle). Resolves with whether it is gone; when it is not, the caller
 * opens the route again.
 */
async function closePopup(page) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    await page.keyboard.press("Escape");
    if (await popupGone(page)) {
      await page.waitForTimeout(POPUP_GONE_MS);
      return true;
    }
  }
  return false;
}

/**
 * A screen's popovers (#132): its title tooltips, then each trigger
 * `planTriggers` picks (tools/livecheck-popovers.mjs), opened, scored inside
 * its popup alone (`popoverScreen` names it) and closed again. `ctx` is the
 * layout's (`checkLocale`): what it counts into (`target`, a
 * `newPopoverResult`), what it opened already (`seen`, `titles`) and may
 * still open (`budget`). `within`: the route's screen (ROUTE_STEPS
 * `screen`), where only its triggers and the sidebar's count. A popup that
 * does not close, or a trigger that leaves the page, is a problem of the
 * pass, and the route is opened again: the rest of the screen's pass is
 * skipped.
 */
async function checkPopovers(ctx, screen, route, within = null) {
  const { code, width, phone, suffix, target, seen, titles, budget, limits } = ctx;
  const page = ctx.page();
  const started = Date.now();
  // What covers the screen before the pass: after it, nothing more may (a
  // popup it found nothing of, or left open, would cover the next screen
  // where a route keeps the page, a fragment).
  const covered = () => page.evaluate(coveringOverlay, overlaysFor(true, within)).catch(() => null);
  const before = await covered();
  let reopened = false;
  try {
    // The title tooltips, each text once in the layout: there is no hover
    // on a phone.
    if (!phone) {
      const read = await page.evaluate(titleTexts, [
        USER_CONTENT_SELECTOR,
        TRANSLATE_NO.source,
        TRANSLATE_YES.source,
        ATTRIBUTE_PROTECTED_SELECTOR,
      ]);
      const fresh = read.filter(({ text }) => !titles.has(text));
      for (const { text } of fresh) titles.add(text);
      const translated = fresh.filter((item) => item.translated).length;
      const left = fresh.filter((item) => !item.translated && item.english).map(({ text }) => publicText(code, text));
      if (translated || left.length) {
        noteScan(target, `${popoverScreen(screen, "titles")}${suffix}`, { translated, left, clipped: [], nested: [], placeholders: [] });
        target.opened.title = (target.opened.title ?? 0) + translated + left.length;
      }
    }
    if (budget.left <= 0) return;
    const url = page.url();
    const triggers = await page.evaluate(listTriggers, [POPOVER_TRIGGERS, TRIGGER_MARK, within]);
    const { open, skipped } = planTriggers(triggers, {
      ...popoverWords[code],
      seen,
      left: ctx.left,
      limit: Math.min(limits.perScreen, budget.left),
    });
    for (const [why, count] of Object.entries(skipped)) target.skipped[why] = (target.skipped[why] ?? 0) + count;
    for (const trigger of open) {
      if (budget.left <= 0) break;
      if (!(await openPopover(page, trigger, { ...ctx, screen, url, route }))) {
        reopened = true;
        return;
      }
    }
    if (phone) return;
    // The context menus of the screen, by a right click: at desktop widths
    // (a phone's long press is the thread menu's screen, `checkPhoneMenus`).
    if (limits.context > 0 && budget.left > 0) {
      const targets = await page.evaluate(listTriggers, [null, TRIGGER_MARK, within, true]);
      const planned = planTriggers(targets, { ...popoverWords[code], seen, left: ctx.left, limit: Math.min(limits.context, budget.left) });
      for (const [why, count] of Object.entries(planned.skipped)) target.skipped[why] = (target.skipped[why] ?? 0) + count;
      for (const trigger of planned.open) {
        if (budget.left <= 0) break;
        if (!(await openPopover(page, trigger, { ...ctx, screen, url, route, context: true }))) {
          reopened = true;
          return;
        }
      }
    }
    // The tooltips of the screen, by a hover.
    if (limits.hover > 0 && budget.left > 0) await hoverTooltips(page, ctx, screen, within);
  } catch (error) {
    // Its kind only: a page's own error may quote a label, which may be a name.
    popoverProblem(`${code} ${screen}${suffix || `@${width}`}: the pass stopped on an error (${error?.name ?? "Error"}); the rest of the screen's pass is skipped`);
  } finally {
    await page.evaluate(clearMarks, [TRIGGER_MARK, POPUP_MARK, POPUP_SEEN_MARK, SUBMENU_MARK, ITEM_MARK]).catch(() => {});
    if (!reopened && !before) {
      const after = await covered();
      if (after) {
        // Its kind only: its label may be a name (`coveringOverlay` names it "a dialog (<label>)").
        const kind = after.replace(/ \(.*$/s, "");
        popoverProblem(`${code} ${screen}${suffix || `@${width}`}: ${kind} was left over the screen after the pass; the route is opened again`);
        await ctx.reopen(route);
      }
    }
    target.seconds += (Date.now() - started) / 1000;
  }
}

/** How long a hovered trigger gets to show its tooltip (bb's tooltips wait 250–300 ms). */
const TOOLTIP_WAIT_MS = 900;

/**
 * The tooltips of a screen (#132): up to `hover` triggers of a tooltip
 * (TOOLTIP_TRIGGERS) not hovered before in the layout, each hovered until
 * its tooltip shows (`findPopup` of TOOLTIPS), scored inside the tooltip
 * alone (without the copy Radix keeps for screen readers,
 * `quietTooltipCopy`) and left again. A hover acts on nothing, so no
 * trigger is left out for what it is; one that shows no tooltip counts as
 * `no tooltip`.
 */
async function hoverTooltips(page, ctx, screen, within) {
  const { code, phone, suffix, target, seen, budget, limits, shots, dir } = ctx;
  const triggers = await page.evaluate(listTriggers, [TOOLTIP_TRIGGERS, TRIGGER_MARK, within]);
  const { open } = planTriggers(triggers, { ...popoverWords[code], seen, limit: Math.min(limits.hover, budget.left), hover: true });
  for (const trigger of open) {
    if (budget.left <= 0) break;
    budget.left -= 1;
    seen.add(trigger.key);
    const selector = `[${TRIGGER_MARK}="${trigger.index}"]`;
    await page.evaluate(markPopups, [TOOLTIPS, POPUP_SEEN_MARK]);
    try {
      await page.locator(selector).hover({ timeout: POPUP_WAIT_MS });
      const kind = await page
        .waitForFunction(findPopup, [selector, TOOLTIPS, POPUP_SEEN_MARK, POPUP_MARK], { timeout: TOOLTIP_WAIT_MS, polling: 100 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      if (!kind) {
        target.unopened["no tooltip"] = (target.unopened["no tooltip"] ?? 0) + 1;
        continue;
      }
      await page.evaluate(quietTooltipCopy, POPUP_MARK);
      await page.waitForTimeout(POPUP_SETTLE_MS);
      const scanned = await scan(page, unclippedIn(phone), `[${POPUP_MARK}]`);
      if (!scanned.translated && !scanned.left.length) {
        target.unopened["no label"] = (target.unopened["no label"] ?? 0) + 1;
        continue;
      }
      const name = uniqueName(ctx, popoverScreen(screen, "tooltip", publicLabel(code, trigger.english), trigger.index + 1), trigger.index + 1);
      noteScan(target, name, publicScan(code, scanned));
      target.opened.tooltip = (target.opened.tooltip ?? 0) + 1;
      if (shots && scanned.left.length + scanned.clipped.length + scanned.nested.length) {
        mkdirSync(join(dir, "popovers"), { recursive: true });
        await screenshot(page, join(dir, "popovers", `${name}.png`));
      }
      const share = coverage(scanned.translated, scanned.left.length);
      log(`${code} ${name.padEnd(52)} ${share.toFixed(0).padStart(3)}%  clipped ${scanned.clipped.length}${cutPlaceholders(scanned)}`);
    } catch {
      target.unopened["not hoverable"] = (target.unopened["not hoverable"] ?? 0) + 1;
    } finally {
      // The pointer stays: the next hover goes straight on, and bb's tooltips
      // open at once after another one (Radix's skip delay).
      await page.evaluate(clearMarks, [POPUP_MARK]).catch(() => {});
    }
  }
  // Away from the last one: the window's top left corner.
  await page.mouse.move(0, 0).catch(() => {});
  await page.evaluate(clearMarks, [POPUP_SEEN_MARK]).catch(() => {});
}

/**
 * One trigger of the popover pass: clicked, its popup found (`findPopup`),
 * scored inside the popup alone (a screenshot where it has something to
 * report) and closed. False when the route had to be opened again (the
 * trigger left it, or its popup stayed): the screen's pass ends there.
 */
async function openPopover(page, trigger, ctx) {
  const { code, width, phone, suffix, target, shots, dir, screen, url, route, reopen, context = false } = ctx;
  const selector = `[${TRIGGER_MARK}="${trigger.index}"]`;
  const label = publicLabel(code, trigger.english);
  const notOpened = (why) => {
    target.unopened[why] = (target.unopened[why] ?? 0) + 1;
    if (target.notOpened.length < POPOVER_NOT_OPENED) {
      target.notOpened.push({ label: label ?? `#${trigger.index + 1}`, screen: `${screen}${suffix}`, why });
    }
  };
  ctx.seen.add(trigger.key);
  // The pointer goes onto the trigger, at the point a click will land (the
  // middle of its part in the window). A popup the hover itself opens is
  // scored and closed without a click. Else the trigger is read again at
  // that same point: still what was planned (React may have given it
  // another purpose since it was listed, or on that hover), nothing that
  // keeps it closed, and what is at the point is the trigger. Then what is
  // shown is marked (a tooltip the hover brought too), and the button goes
  // down and up there, without another move.
  let found = null;
  try {
    await page.evaluate(markPopups, [POPUPS, POPUP_SEEN_MARK, selector]);
    const [before] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, context, String(trigger.index)]);
    if (!before?.point) {
      notOpened("not clickable");
      return true;
    }
    const [x, y] = before.point;
    await page.mouse.move(x, y);
    // One that opens on a hover is only hovered: its click may act otherwise.
    found = await page
      .waitForFunction(findPopup, [selector, POPUPS, POPUP_SEEN_MARK, POPUP_MARK], {
        timeout: trigger.hoverIntent ? HOVER_MENU_MS : HOVER_SETTLE_MS,
        polling: 50,
      })
      .then((handle) => handle.jsonValue())
      .catch(() => null);
    if (!found && trigger.hoverIntent) {
      notOpened("opens on a hover only");
      return true;
    }
    if (found) {
      // Opened by the hover: scored and closed without a click.
      ctx.budget.left -= 1;
    } else {
      const [now] = await page.evaluate(listTriggers, [null, TRIGGER_MARK, null, context, String(trigger.index), [x, y]]);
      if (!sameTrigger(trigger, now) || skipReason(now, englishOf(now, popoverWords[code].byText), popoverWords[code].skipped, popoverWords[code].byText)) {
        notOpened("changed");
        return true;
      }
      ctx.budget.left -= 1;
      await page.evaluate(markPopups, [POPUPS, POPUP_SEEN_MARK, selector]);
      const button = context ? "right" : "left";
      await page.mouse.down({ button });
      await page.mouse.up({ button });
      found = await page
        .waitForFunction(findPopup, [selector, POPUPS, POPUP_SEEN_MARK, POPUP_MARK], { timeout: POPUP_WAIT_MS, polling: 100 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
    }
  } finally {
    // The popups marked before the click are no concern of the next attempt.
    if (!found) await page.evaluate(clearMarks, [POPUP_SEEN_MARK]).catch(() => {});
  }
  if (page.url() !== url) {
    popoverProblem(`${code} ${screen}${suffix || `@${width}`}: "${label ?? `#${trigger.index + 1}`}" left the page; the route is opened again`);
    await reopen(route);
    return false;
  }
  if (!found) {
    notOpened("opened nothing");
    return true;
  }
  let name = null;
  let kind = found;
  try {
    await page.waitForTimeout(POPUP_SETTLE_MS);
    // As it is now that it settled: a phone's drawer of a menu shows its items late.
    kind = (await page.evaluate(popupKind, POPUP_MARK)) ?? found;
    const as = context ? "context" : kind;
    name = uniqueName(ctx, popoverScreen(screen, as, label, trigger.index + 1), trigger.index + 1);
    if (!(await scorePopup(page, POPUP_MARK, name, as, ctx))) notOpened("no label");
    // One level of submenus of a menu at desktop widths: hovered open,
    // scored, and gone with it.
    else if (kind === "menu" && !phone && ctx.limits.submenus > 0) await openSubmenus(page, name, trigger, ctx);
  } finally {
    const closed = await closePopup(page);
    if (!closed) {
      const where = name ?? `${popoverScreen(screen, context ? "context" : kind, label, trigger.index + 1)}${suffix}`;
      popoverProblem(`${code} ${where}${suffix ? "" : `@${width}`}: the popup did not close; the route is opened again`);
      await reopen(route);
    }
    await page.evaluate(clearMarks, [POPUP_MARK, POPUP_SEEN_MARK, SUBMENU_MARK, ITEM_MARK]).catch(() => {});
    if (!closed) return false;
  }
  return true;
}

/** How long the toast of TOAST_STEP gets to show after the click (bb shows it once the copy resolved). */
const TOAST_WAIT_MS = 3000;

/**
 * The one action the check takes (#453, TOAST_STEP, on its own throwaway
 * bb): bb's "Copy link" among `items` (a selector, the thread `threadId`'s
 * open menu), clicked once, and only where it is the one item of that
 * text whose English is "Copy link" (`markStepItem`): else nothing is
 * clicked and that is a problem. The check's stand-in for the clipboard is
 * in the page from the click on (`clipboardStandIn`, for as long as the
 * document is there: the link reaches no clipboard); bb's toast after it
 * is scored inside itself like a popover, as `<screen>~toast-copy_link` of
 * the kind `toast` (`ctx`, the layout's popover pass). Only bb's toasts of
 * the step count, by their titles; any other is not the step's. Once the
 * toast was scored (or did not come), what went to the stand-in is
 * checked: the thread's link, and only it (`copiedLinkProblem`). A toast
 * that is missing, says the copy failed or has no label is a problem of
 * the pass. The toast is left to go by itself: what comes next opens a
 * page.
 */
async function copyLinkToast(page, items, ctx, screen, threadId) {
  const { code, width, suffix, target } = ctx;
  const where = `${code} ${screen}${suffix || `@${width}`}`;
  const started = Date.now();
  try {
    const { matching, verified } = await page.evaluate(markStepItem, [items, TOAST_STEP.item, spellings(code, TOAST_STEP.item), STEP_MARK]);
    if (matching !== 1 || verified !== 1) {
      popoverProblem(`${where}: not clicked, "${TOAST_STEP.item}" is not one item whose English is "${TOAST_STEP.item}" (${matching} with its text, ${verified} of them verified)`);
      return;
    }
    await page.evaluate(clipboardStandIn);
    await page.evaluate(markPopups, [TOASTS, POPUP_SEEN_MARK]);
    await page.locator(`[${STEP_MARK}]`).click({ timeout: POPUP_WAIT_MS });
    const titles = [TOASTS, POPUP_SEEN_MARK, POPUP_MARK, spellings(code, TOAST_STEP.toast), spellings(code, TOAST_STEP.failed)];
    const outcome = await page
      .waitForFunction(findToast, titles, { timeout: TOAST_WAIT_MS, polling: 100 })
      .then((handle) => handle.jsonValue())
      .catch(() => null);
    if (!outcome) popoverProblem(`${where}: no toast "${TOAST_STEP.toast}" or "${TOAST_STEP.failed}" after "${TOAST_STEP.item}"`);
    else {
      if (outcome === "failed") popoverProblem(`${where}: bb's toast after "${TOAST_STEP.item}" says the copy failed`);
      await page.waitForTimeout(POPUP_SETTLE_MS);
      const name = uniqueName(ctx, popoverScreen(screen, "toast", TOAST_STEP.item), 1);
      if (!(await scorePopup(page, POPUP_MARK, name, "toast", ctx))) popoverProblem(`${where}: the toast after "${TOAST_STEP.item}" has no label`);
    }
    // Last: a copy that came after the toast counts too.
    const copied = copiedLinkProblem(await page.evaluate(copiedTexts), threadId);
    if (copied) popoverProblem(`${where}: "${TOAST_STEP.item}": ${copied}`);
  } catch (error) {
    popoverProblem(`${where}: the "${TOAST_STEP.item}" step stopped on an error (${error?.name ?? "Error"})`);
  } finally {
    // The stand-in stays with the document; the marks go.
    await page.evaluate(clearMarks, [POPUP_MARK, POPUP_SEEN_MARK, STEP_MARK]).catch(() => {});
    target.seconds += (Date.now() - started) / 1000;
  }
}

/**
 * Scores the popup marked `mark` as the popover screen `name` of `kind`
 * (`ctx.target`), with a screenshot where it has something to report.
 * False when it holds no label: nothing was scored.
 */
async function scorePopup(page, mark, name, kind, { code, phone, target, shots, dir }) {
  const scanned = await scan(page, unclippedIn(phone), `[${mark}]`);
  if (!scanned.translated && !scanned.left.length) return false;
  // No name or someone's words into the report (`publicScan`).
  noteScan(target, name, publicScan(code, scanned));
  target.opened[kind] = (target.opened[kind] ?? 0) + 1;
  const findings = scanned.left.length + scanned.clipped.length + scanned.nested.length + scanned.placeholders.length;
  if (shots && findings) {
    mkdirSync(join(dir, "popovers"), { recursive: true });
    await screenshot(page, join(dir, "popovers", `${name}.png`));
  }
  const share = coverage(scanned.translated, scanned.left.length);
  log(`${code} ${name.padEnd(52)} ${share.toFixed(0).padStart(3)}%  clipped ${scanned.clipped.length}${cutPlaceholders(scanned)}`);
  return true;
}

/**
 * The submenus of the menu the pass scored as `name` (#132), at desktop
 * widths: up to `submenus` of its items that open one (`submenuItems`),
 * from what is left of the layout's budget, each opened once per layout
 * and part of bb (its menu's trigger, `menu`) by a hover (an item that
 * opens a submenu acts on nothing),
 * scored inside the submenu alone and left as it is: closing the menu
 * closes them all.
 */
async function openSubmenus(page, name, menu, ctx) {
  const { code, suffix, seen, limits, target, budget } = ctx;
  const items = await page.evaluate(submenuItems, [POPUP_MARK, ITEM_MARK]);
  let opened = 0;
  for (const item of items) {
    if (opened >= limits.submenus || budget.left <= 0) break;
    const english = item.textEnglish ?? popoverWords[code].byText.get(item.label)?.[0] ?? item.label;
    // Its menu's part of bb and its own English, as a trigger's key.
    const key = `submenu|${menu.region}|${english}`;
    if (seen.has(key)) continue;
    seen.add(key);
    opened += 1;
    budget.left -= 1;
    // What is open now (the menu, an earlier submenu) is not the submenu.
    await page.evaluate(markPopups, [POPUPS, POPUP_SEEN_MARK]);
    await page.evaluate(clearMarks, [SUBMENU_MARK]);
    const selector = `[${ITEM_MARK}="${item.index}"]`;
    try {
      await page.locator(selector).hover({ timeout: POPUP_WAIT_MS });
      const kind = await page
        .waitForFunction(findPopup, [selector, POPUPS, POPUP_SEEN_MARK, SUBMENU_MARK], { timeout: POPUP_WAIT_MS, polling: 100 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      if (!kind) {
        target.unopened["no submenu"] = (target.unopened["no submenu"] ?? 0) + 1;
        continue;
      }
      await page.waitForTimeout(POPUP_SETTLE_MS);
      const menu = name.slice(0, name.length - suffix.length);
      const screen = uniqueName(ctx, `${menu}~submenu-${labelSlug(publicLabel(code, english)) || item.index + 1}`, item.index + 1);
      if (!(await scorePopup(page, SUBMENU_MARK, screen, "submenu", ctx))) {
        target.unopened["no label"] = (target.unopened["no label"] ?? 0) + 1;
      }
    } catch {
      target.unopened["not hoverable"] = (target.unopened["not hoverable"] ?? 0) + 1;
    }
  }
}

// ---------------------------------------------------------------------------
// Dialogs (agent-thread mode only, after every screen; tools/livecheck-dialogs.mjs)
// ---------------------------------------------------------------------------

/** Pending interactions of a thread (`bb thread interactions list`); [] when unreadable. */
function pendingOf(id) {
  try {
    return pendingInteractions(bbJson(["thread", "interactions", "list", id]));
  } catch {
    return [];
  }
}

/**
 * What the dialogs need, made after the screens so that none of it shows on
 * them: placeholder threads with children, two files of the demo repository
 * for the editor, and an agent thread that waits for an approval. The agent
 * of the question is a thread of the screens ("Question").
 */
async function prepareDialogs(threads) {
  const { project, machine, root: repo } = demoProject();
  const pluginList = bbJson(["plugin", "list"]);
  const monaco = (pluginList.plugins ?? pluginList).find(({ id }) => id === "monaco-editor");
  if (!monaco) throw new Error("bb has no monaco-editor plugin");
  const ids = {};
  for (const { key, title, parent } of FIXTURE_THREADS) {
    const created = bbJson([
      "thread", "create", "--project", project, "--machine", machine,
      "--provider", "pi", "--model", "livecheck-placeholder", "--title", title,
      ...(parent ? ["--parent-thread", ids[parent]] : []),
      "--prompt", "Reply with OK.",
    ]);
    ids[key] = created.id;
  }
  log(`dialogs: placeholder threads ${FIXTURE_THREADS.map(({ key }) => ids[key]).join(", ")}`);

  const folder = join(repo, EDITOR_FILES.folder);
  mkdirSync(folder, { recursive: true });
  const edited = join(folder, EDITOR_FILES.edited);
  writeFileSync(edited, "A file the live check edits in bb.\n");
  writeFileSync(join(folder, EDITOR_FILES.other), "Another file of the live check.\n");
  // bb ships the Monaco editor disabled; finishDialogs switches it off again.
  const enableEditor = !monaco.enabled;
  if (enableEditor) bbCli(["plugin", "enable", "monaco-editor"]);

  // The agent that waits for an approval; its screen is not one of the screens.
  // The file is outside the demo repository, in this run's own temp directory.
  const outside = join(dirname(repo), "outside", "approval.txt");
  const spec = approvalThread(outside);
  const helpers = [];
  let approval = null;
  try {
    const created = bbJson([
      "thread", "create", "--project", project, "--machine", machine,
      "--provider", spec.provider, "--title", spec.title, ...spec.args, "--prompt", spec.prompt,
    ]);
    const thread = { id: created.id, ...spec };
    helpers.push(thread);
    noteThread(thread.id, spec.provider);
    log(`dialogs: thread ${thread.id}: ${spec.provider} "${spec.title}"`);
    // Until it waits for the approval, or ends without asking (then it cannot be checked).
    for (let second = 0; second < 240 && !approval; second += 3) {
      if (pendingOf(thread.id).length) approval = thread.id;
      else if (/idle|error|fail/i.test(threadState(thread.id))) break;
      else await sleep(3000);
    }
    thread.state = threadState(thread.id);
    if (!approval) dialogProblem(`dialogs: thread "${spec.title}" did not wait for an approval (${thread.state})`);
  } catch (error) {
    dialogProblem(`dialogs: thread "${spec.title}" (${spec.provider}) not created: ${failureOf(error)}`);
  }

  const approvalTexts = approval ? agentTexts(pendingOf(approval)) : [];
  const asking = threads.find(({ waitsFor }) => waitsFor === "question");
  const asked = asking ? pendingOf(asking.id) : [];
  const question = asked.length ? asking.id : null;
  if (!question) dialogProblem(`dialogs: no thread waits for an answer${asking ? ` ("${asking.title}" is ${threadState(asking.id)})` : ""}`);

  return {
    parents: [ids.parent1, ids.parent2],
    editor: {
      thread: ids.parent2,
      edited: `${EDITOR_FILES.folder}/${EDITOR_FILES.edited}`,
      other: EDITOR_FILES.other,
      open: async (path) => {
        const opened = bbJson(["thread", "open", ids.parent2, path]);
        if (!opened.delivered) throw new Error(`bb did not deliver ${path} to the page`);
      },
      write: async (text) => writeFileSync(edited, text),
    },
    approval,
    approvalTexts,
    question,
    questionTexts: agentTexts(asked),
    helpers,
    enableEditor,
  };
}

/** The dialogs of one language: a desktop page, counted apart from the screens. */
async function checkLocaleDialogs(browser, code, fixtures) {
  const dir = join(values.out, code);
  mkdirSync(dir, { recursive: true });
  const result = newLocaleResult();
  const context = await newContext(browser, { viewport: { ...DIALOG_VIEWPORT } });
  await prepareContext(context, code);
  const page = await context.newPage();
  const record = async (name) => {
    await screenshot(page, join(dir, `${name}.png`));
    const guide = await page.evaluate(coveringOverlay, overlaysFor(false));
    if (guide) {
      dialogProblem(`${code} ${name}: ${guide} covers the screen`);
      return false;
    }
    const cover = await page.evaluate(coverOf);
    if (cover) {
      dialogProblem(`${code} ${name}: the dialog is not on top (${cover})`);
      return false;
    }
    const scanned = await scan(page, null, "[data-livecheck-dialog]");
    if (!scanned.translated && !scanned.left.length) {
      dialogProblem(`${code} ${name}: no label in the dialog`);
      return false;
    }
    noteScan(result, name, scanned);
    const share = coverage(scanned.translated, scanned.left.length);
    log(`${code} ${name.padEnd(52)} ${share.toFixed(0).padStart(3)}%  clipped ${scanned.clipped.length}${cutPlaceholders(scanned)}`);
    return true;
  };
  const goto = async (route) => {
    await page.goto(pageUrl(base, route), { waitUntil: "domcontentloaded", timeout: 25000 });
    if (!(await settle(page))) throw new Error(`no translated label appeared on ${route}`);
  };
  try {
    await checkDialogs(page, { code, goto, record, problem: dialogProblem, fixtures });
  } finally {
    // The plugin's last batch of untranslated strings (#133), as for the screens.
    if (collecting) await page.waitForTimeout(COLLECT_FLUSH_MS);
    await context.close();
  }
  return result;
}

/**
 * Lets the agents of the dialogs go on once every language has seen them:
 * the question gets its first option, the approval is denied, and the Monaco
 * editor is switched off again if the check switched it on. Then the agents
 * get two minutes to finish. What fails here (a command, an interaction
 * still waiting, a thread not idle) is a problem of the dialogs: a bb kept
 * with --keep or --base would be left with it.
 */
async function finishDialogs(fixtures) {
  const ids = [fixtures.approval, fixtures.question].filter(Boolean);
  for (const id of ids) {
    for (const interaction of pendingOf(id)) {
      const command = resolveCommand(interaction, id);
      if (!command) {
        dialogProblem(`dialogs: ${id}: interaction ${interaction.id} (${interaction.payload?.kind}) cannot be answered`);
        continue;
      }
      try {
        bbCli(command);
        log(`dialogs: ${id}: ${command[2]} ${interaction.id}`);
      } catch (error) {
        dialogProblem(`dialogs: ${id}: ${command[2]} ${interaction.id} failed: ${failureOf(error)}`);
      }
    }
  }
  if (fixtures.enableEditor) {
    try {
      bbCli(["plugin", "disable", "monaco-editor"]);
    } catch (error) {
      dialogProblem(`dialogs: monaco-editor not switched off again: ${failureOf(error)}`);
    }
  }
  await waitThreads(ids, "120s");
  for (const id of ids) {
    const state = threadState(id);
    const waiting = pendingOf(id).length;
    log(`dialogs: thread ${id}: ${state}${waiting ? `, ${waiting} interaction(s) waiting` : ""}`);
    if (waiting) dialogProblem(`dialogs: thread ${id} still waits for ${waiting} interaction(s)`);
    else if (!/^idle$/i.test(state)) dialogProblem(`dialogs: thread ${id} did not finish (${state})`);
    const helper = fixtures.helpers.find((thread) => thread.id === id);
    if (helper) helper.state = state;
  }
}

async function marketplaceShots(browser, threads) {
  mkdirSync(values.shots, { recursive: true });
  const shots = [
    { code: "ru", route: "/settings/plugins/i18n", file: "settings-plugin-ru.png" },
    { code: "de", route: "/settings/appearance", file: "settings-appearance-de.png" },
    { code: "ja", route: "/extensions/plugins", file: "plugins-ja.png" },
    { code: "uk", route: "/settings", file: "settings-uk.png" },
    { code: "zh-CN", route: "/settings/providers", file: "settings-providers-zh-CN.png" },
    { code: "es", route: "/settings/keyboard", file: "settings-keyboard-es.png" },
    { code: "pt-BR", route: "/settings/experiments", file: "settings-experiments-pt-BR.png" },
    { code: "ko", route: "/settings/files", file: "settings-files-ko.png" },
    { code: "zh-TW", route: "/settings/community", file: "settings-community-zh-TW.png" },
    ...threads.slice(0, 1).map(({ id }) => ({ code: "de", route: `/threads/${id}`, file: "thread-de.png" })),
  ].filter((shot) => dictionaries[shot.code]);
  for (const shot of shots) {
    const context = await newContext(browser, { viewport: { width: 1440, height: 900 } });
    await prepareContext(context, shot.code);
    const page = await context.newPage();
    await page.goto(pageUrl(base, shot.route), { waitUntil: "domcontentloaded", timeout: 25000 });
    if (!(await settle(page))) problem(`marketplace screenshot ${shot.file}: no translated label appeared`);
    await screenshot(page, join(values.shots, shot.file));
    log(`marketplace screenshot ${shot.file}`);
    await context.close();
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function writeReport(results, threads, dialogs, collected) {
  const json = buildReport({
    bbApp: bbVersion,
    problems,
    routes: ROUTES.length,
    threadsPlanned: values["no-threads"] ? 0 : THREADS.length,
    threads,
    results,
    phoneWidth: PHONE_WIDTH,
    dialogs: dialogs ?? undefined,
    toolchain: toolchain ?? undefined,
    popovers: POPOVERS ? { ...POPOVERS, problems: popoverProblems } : undefined,
    collected: collected ?? undefined,
  });
  const markdown = renderMarkdown(json);
  mkdirSync(values.out, { recursive: true });
  writeFileSync(join(values.out, "report.json"), JSON.stringify(json, null, 1));
  writeFileSync(join(values.out, "report.md"), markdown);
  console.log("\n" + markdown.split("\n").slice(0, 6 + 2 * Object.keys(results).length).join("\n"));
  log(`report: ${join(values.out, "report.md")}`);
}

// ---------------------------------------------------------------------------

/** The exit code of the first signal: the run ends with it, whichever path exits first. */
let signalled = null;
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => {
    signalled ??= 128 + (signal === "SIGINT" ? 2 : signal === "SIGTERM" ? 15 : 1);
    // A toolchain still in the making stops, its processes with it, and no bb starts.
    preparing.abort();
    finish().finally(() => process.exit(signalled));
  });
}

// What earlier runs left in the temp directory (killed, or kept with --keep).
await sweep({ prefix: WORK_PREFIX, log }).catch((error) => log(`no sweep of earlier runs: ${error}`));
// And in the cache (#341): the bb-app caches no worktree checks any more.
// Never throws. A cache of the check's own given with --bb-app is used from
// now on, also for another run's pruning meanwhile.
if (values["bb-app"]) await markAppUsed(values["bb-app"]);
await pruneBbApps({
  keep: (() => {
    const versions = checkoutVersions();
    return versions && new Set([...versions, bbVersion]);
  })(),
  keepPaths: values["bb-app"] ? [resolve(values["bb-app"])] : [],
  log,
});

let browser;
let failed = false;
const results = {};
let threads = [];
let fixtures = null;
let dialogsMeta = null;
/** Whether the GitHub plugin's screens can be checked (#255, `turnOnGithub`). */
let githubReady = false;
/** Whether the plugin collects untranslated strings in this run (#133), and what it collected. */
let collecting = false;
let collected = null;
try {
  if (!base) {
    await startBb();
    bbCli(["plugin", "install", root, "--yes"]);
    const installed = bbJson(["plugin", "list"]);
    const list = installed.plugins ?? installed;
    if (!JSON.stringify(list).includes('"i18n"')) throw new Error("the plugin is not installed in the test bb");
    log("plugin installed from", root);
    // A seed bb did not take: it looks for its toolchain elsewhere now.
    toolchain.downloaded = downloadedItself(bb.dataDir);
    if (toolchain.downloaded) {
      log(`bb downloaded its plugin build toolchain itself${toolchain.seeded ? ": it did not take the seed" : ""}`);
    }
    turnOnExperiments();
    if (GITHUB) githubReady = turnOnGithub();
    collecting = turnOnCollector();
  }
  // Playwright's own signal handlers would exit before finish() is done
  // (its SIGINT handler exits once the browser is closed); it still kills
  // Chrome when this process exits. The browser can never reach the bb you
  // work in, not even by a redirect (`browserArgs`, #346).
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: browserArgs(GUARDED),
    handleSIGINT: false,
    handleSIGTERM: false,
    handleSIGHUP: false,
  });
  if (bb) await finishOnboarding(browser);
  threads = values["no-threads"] ? [] : await createThreads();
  // The phone's long-press menu needs a thread row; any thread does. A running
  // --base instance is not changed: the first row in its drawer is used.
  const menuThread = threads[0] ?? (bb ? placeholderThread() : null);
  // A thread's queue (#393): on the check's own bb only, with every route
  // or when asked for.
  const queue = bb && checksQueue(positionals) ? queueThread() : null;
  // What the agents wrote into the cards they wait on (the question of
  // "Question"), read once: their screens do not count it.
  const agentWords = new Map(threads.map(({ id }) => [id, agentTexts(pendingOf(id))]));
  for (const [id, texts] of agentWords) {
    if (texts.length) log(`thread ${id}: ${texts.length} text(s) of the agent not counted: ${texts.map((text) => JSON.stringify(text)).join(", ")}`);
  }
  for (const code of locales) {
    readThirdParty();
    results[code] = await checkLocale(browser, code, threads, menuThread, agentWords, queue);
  }
  if (values.shots) await marketplaceShots(browser, threads);
  // The dialogs come after every screen and screenshot: what they need never
  // shows on one.
  if (!values["no-threads"]) {
    dialogsMeta = { width: DIALOG_VIEWPORT.width, planned: DIALOG_SCREENS, threads: [], problems: dialogProblems };
    fixtures = await prepareDialogs(threads).catch((error) => {
      dialogProblem(`dialogs: not prepared: ${failureOf(error)}`);
      return null;
    });
    if (fixtures) {
      try {
        for (const code of locales) results[code].dialogs = await checkLocaleDialogs(browser, code, fixtures);
      } finally {
        await finishDialogs(fixtures);
      }
    }
  }
  // On the check's own bb: what it collected, or why it collected nothing.
  if (bb) collected = collecting ? readCollection() : { problems: collectProblems, locales: {} };
  if (standIns) githubCalls();
} catch (error) {
  failed = true;
  problem(`aborted: ${String(error?.stack ?? error).split("\n").slice(0, 3).join(" ")}`);
} finally {
  await browser?.close().catch(() => {});
  if (dialogsMeta && fixtures) dialogsMeta.threads = fixtures.helpers;
  // A report that cannot be written (a full disk) must not keep the bb running.
  try {
    writeReport(results, threads, dialogsMeta, collected);
  } catch (error) {
    failed = true;
    log(`report not written: ${String(error?.message ?? error).split("\n")[0]}`);
  }
  await finish();
}
process.exit(signalled ?? (failed || problems.length || dialogProblems.length ? 1 : 0));
