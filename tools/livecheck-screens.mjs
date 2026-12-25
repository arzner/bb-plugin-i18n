/**
 * What tools/livecheck.mjs looks at and how it tells a translated label in the
 * page: the screens it opens, the regexes of the plural templates, and the
 * code it installs in every page (translated or English, clipped or not).
 *
 * The in-page functions below run in Chrome: tools/livecheck.mjs installs
 * them with `pageScript`, which inlines their source. They must therefore not
 * use anything from this module or from Node; the unit tests run the same
 * source.
 */

import { GITHUB_ROUTES } from "./livecheck-github.mjs";

/** bb's own routes plus catalogs; catalog text comes from the server. */
export const DEFAULT_ROUTES = Object.freeze([
  "/",
  "/settings",
  "/settings/appearance",
  "/settings/keyboard",
  "/settings/files",
  "/settings/machines",
  "/settings/updates",
  "/settings/providers",
  "/settings/experiments",
  "/settings/archived",
  "/settings/usage",
  "/settings/marketplaces",
  "/settings/community",
  "/settings/plugins/i18n",
  "/settings/plugins/memory",
  "/settings/plugins/tasks",
  // Experiments (EXPERIMENTS below): on only in the check's own throwaway bb.
  "/settings/plugins/account-pool",
  "/settings/plugins/bb--harness",
  "/extensions/plugins",
  "/extensions/plugins?view=installed",
  "/extensions/skills",
  "/automations",
  // A plugin's page, its details with Capabilities (#363; ROUTE_STEPS
  // below): an agent tool's description, a command's summary, bb's detail
  // of a skill and of a mention provider. Workflows and Agent Annotations
  // are turned on, MCP connections is an experiment (EXPERIMENTS).
  "/plugins/workflows",
  "/plugins/agent-annotations",
  "/plugins/bb--mcp-gateway",
]);

/**
 * What tools/livecheck.mjs turns on in its throwaway bb before the screens,
 * so that the settings of bb's experiments are there to check (#328); on a
 * bb given with --base none of it is turned on and no pool token is minted.
 * `experiments`: keys of `bb settings experiment <key> true` (Settings →
 * Experiments); `plugins`: built-in plugins bb ships switched off
 * (`bb plugin enable <id>`). MCP connections (`mcpGateway`), Workflows and
 * Agent Annotations for their plugin pages (#363): a plugin that is off
 * lists no capabilities, and MCP connections registers its agent tools and
 * its command only with the experiment on.
 */
export const EXPERIMENTS = Object.freeze({
  experiments: Object.freeze(["bbHarness", "mcpGateway"]),
  plugins: Object.freeze(["account-pool", "workflows", "agent-annotations"]),
});

/**
 * A plugin's details on its page (`/plugins/<id>`, #363). bb 0.52 opens
 * them in the secondary panel beside the plugin catalog, and in the phone
 * layout in the shelf that panel becomes there: a dialog
 * (`data-testid="secondary-panel-shelf"`) over the catalog. The catalog
 * itself is the screen of `/extensions/plugins`.
 */
export const PLUGIN_DETAILS = '#thread-detail-secondary-panel, [data-testid="secondary-panel-shelf"]';

/** `inner` inside each part of the selector list `outer`, as one selector. */
const inside = (outer, inner) =>
  outer
    .split(", ")
    .map((part) => `${part} ${inner}`)
    .join(", ");

/**
 * "Show full description" under a plugin's Capabilities: bb cuts an agent
 * tool's description past 180 characters to three lines.
 */
export const FULL_DESCRIPTION = inside(PLUGIN_DETAILS, 'button[aria-expanded="false"][aria-controls]:not([aria-haspopup])');

/**
 * The GitHub plugin's query field above its lists (bb 0.52 `fl`, #255):
 * the input beside its "Clear filter" button, its suggestions the list
 * under it (`top-full`, the popover's colors), in the plugin's root.
 */
export const GITHUB_QUERY_FIELD = '[data-bb-plugin="github"] div.relative > input[autocomplete="off"]';
export const GITHUB_SUGGESTIONS = '[data-bb-plugin="github"] div.relative > div[class~="top-full"][class~="bg-popover"]';

/**
 * The column headers of the GitHub plugin's lists of issues and pull
 * requests (bb 0.52, the uppercase row above them, #240, #255): spans of
 * fixed widths (`J`: ID 48 px, Assignee 80 px, Status 96 px, Updated
 * 56 px) that let a longer word run over into the next column, unclipped,
 * and bb's English of their labels. Shown from a list 48rem wide.
 */
export const GITHUB_LIST_HEADER = Object.freeze({
  row: '[data-bb-plugin="github"] div[class~="uppercase"][class~="tracking-wider"]',
  labels: Object.freeze(["ID", "Title", "Assignee", "Status", "Updated"]),
});

/**
 * What tools/livecheck.mjs does on a route besides scoring it as it loads
 * (#328), in every layout. Labels are bb's English; the check looks for
 * them in the language's words too, as the plugin writes them.
 *
 * - `screen`: the part of the page that is the route's screen (a
 *   selector), in every layout: only what is inside it counts, and a dialog
 *   that is it or holds it is the screen, not something that covers it
 *   (`coveringOverlay`). A plugin's details (`PLUGIN_DETAILS`, #363) are a
 *   panel beside the catalog, and a dialog over it in the phone layout. A
 *   screen without a label is a problem.
 * - `expand`: collapsed sections opened before the route is scored (a
 *   selector of their triggers), so their labels count with the screen.
 * - `shows`: labels that must be on the screen (inside `screen`, where the
 *   route has one) once it settled and is expanded, so an empty section is
 *   a problem and not a pass; `seeded`:
 *   the same for what the check's own throwaway bb was given in setup (not
 *   on a bb given with --base).
 * - `selects`: single-select menus, each found by its trigger's
 *   `aria-label`. The open menu is scored as a screen of its own,
 *   `<screen>-<name>`, with only what is in the menu. On the check's own
 *   throwaway bb each option is then picked once and the trigger, a fixed
 *   width that cuts its label with an ellipsis, is checked for clipped
 *   labels with every option (`<screen>-<name>-<n>`, not scored); the option
 *   selected before is picked again in the end, and the check reloads the
 *   route to see it is back. On a bb given with --base no option is picked:
 *   there the menu is only opened.
 * - `panels`: an inline panel opened by a button with the label `open`,
 *   scored as a screen of its own (`<screen>-<name>`, only `panel`) and
 *   closed again with its button `close`; nothing is saved.
 * - `fields`: a text field whose popup opens when it gets the focus (the
 *   GitHub plugin's query suggestions, #255): the field `field` is
 *   focused, never typed into, the popup `popup` that opens is scored as
 *   a screen of its own (`<screen>-<name>`, only the popup), and the
 *   field loses the focus again, which closes it.
 * - `columns`: a row of column headers whose columns have fixed widths
 *   and let a label run over (`row`, a selector, and bb's English of its
 *   `labels`): a label that runs into the next column's or wraps where
 *   bb's English does not is clipped (`columnHeaderClips`), noted as a
 *   label in child elements of `<screen>-columns`; nothing is scored.
 *   Where bb hides the row (the phone's narrow list) nothing is measured.
 *
 * Every other menu and tooltip is the popover pass's (#132,
 * tools/livecheck-popovers.mjs), which opens them on every screen.
 */
export const ROUTE_STEPS = Object.freeze({
  "/settings/plugins/account-pool": Object.freeze({
    // "Advanced": the quota switch threshold and the machine tokens.
    expand: '[data-bb-plugin="account-pool"] button[aria-expanded="false"]:not([aria-haspopup])',
    shows: Object.freeze(["Quota switch threshold"]),
    // The machine token tools/livecheck.mjs mints in setup: its row.
    seeded: Object.freeze(["Rotate"]),
    selects: Object.freeze([Object.freeze({ label: "Account selection", name: "selection" })]),
  }),
  "/settings/plugins/bb--harness": Object.freeze({
    selects: Object.freeze([Object.freeze({ label: "How the agent calls tools", name: "tools" })]),
    // The API key form of the first provider that takes a key (the button
    // opens the first in the list that has one); a subscription sign-in
    // would start a real sign-in with the provider, so it is not opened.
    panels: Object.freeze([
      Object.freeze({
        open: "Use an API key",
        within: '[data-bb-plugin="bb--harness"]',
        panel: '[data-bb-plugin="bb--harness"] form',
        close: "Cancel",
        name: "key",
      }),
    ]),
  }),
  // A plugin's details with Capabilities (#363), every long description
  // in full. Agent Annotations has a mention provider ("Mentions with @",
  // a template, not looked for here) and no long description.
  "/plugins/workflows": Object.freeze({
    screen: PLUGIN_DETAILS,
    expand: FULL_DESCRIPTION,
    shows: Object.freeze(["Capabilities", "Run and inspect durable BB workflows", "Skill this plugin adds to your agents"]),
  }),
  "/plugins/agent-annotations": Object.freeze({
    screen: PLUGIN_DETAILS,
    // The mention provider's row: its label, beside "Mentions with @".
    shows: Object.freeze(["Capabilities", "Skill this plugin adds to your agents", "Browser annotations"]),
  }),
  "/plugins/bb--mcp-gateway": Object.freeze({
    screen: PLUGIN_DETAILS,
    expand: FULL_DESCRIPTION,
    shows: Object.freeze(["Capabilities", "Connect MCP servers to bb once and use them from every agent"]),
  }),
  // Every description of the catalog, measured in a card of each width
  // the screen shows (#448, `catalogDescriptionClips`). The catalog's
  // shelves first: bb shows their cards as placeholders until it has the
  // catalog, which may take a while (a Windows runner, #482). The shelf of
  // bb's own plugins is always there, from bb's local catalog, and its
  // heading "BB Official" comes with its cards (a shelf's "View all" is
  // not: bb hides it for a short shelf at some widths).
  "/extensions/plugins": Object.freeze({ descriptions: true, shows: Object.freeze(["BB Official"]) }),
  "/extensions/plugins?view=installed": Object.freeze({ descriptions: true }),
  // The GitHub plugin's screens (#255, GITHUB_ROUTES of
  // livecheck-github.mjs), from the check's stand-in for gh: the list's
  // rows (their "Start" and "Review", in every layout) and the aside of
  // the issue's page, so a list that stayed empty is a problem. The
  // query's suggestions (bb 0.52 `fl`) open on the field's focus: with the
  // caret after "is:open " every qualifier and its hint (`Gs`). The lists'
  // column headers run over into the next column where a word is longer.
  [GITHUB_ROUTES[0]]: Object.freeze({
    shows: Object.freeze(["Start"]),
    fields: Object.freeze([Object.freeze({ field: GITHUB_QUERY_FIELD, popup: GITHUB_SUGGESTIONS, name: "suggestions" })]),
    columns: GITHUB_LIST_HEADER,
  }),
  [GITHUB_ROUTES[1]]: Object.freeze({ shows: Object.freeze(["Review"]), columns: GITHUB_LIST_HEADER }),
  [GITHUB_ROUTES[2]]: Object.freeze({ shows: Object.freeze(["Assignees", "Labels"]) }),
});

/**
 * The usage panel of the sidebar (#206): bb 0.52's `provider-usage`
 * registers it as a disclosure of the main sidebar's footer
 * (`experimental_sidebarFooter`, "Provider usage" with a chart icon), closed
 * on every screen. The check opens it with its trigger in the sidebar
 * (`within`): on the home screen at desktop widths (`home-usage`), and in
 * the phone's drawer (`drawer-usage`); each is scored inside the panel
 * only, then closed again. The throwaway bb signs in to no provider and
 * stores no key for it: without logins (CI, `--no-threads`) the panel shows
 * its own labels and the Account Pooler's empty state, the source bb picks
 * there; with the agent threads' provider logins the check picks this
 * machine in the panel's source menu, and its providers' accounts must
 * show: their windows where a provider reports them (their short names and
 * the time left are read in their spans, `usageInputs`), else bb's word
 * why not. An account's name and plan badge are no labels of bb's
 * (`ACCOUNT_NAME_SELECTOR` and the plan badge are not scored, and the
 * screenshots mask the names).
 */
export const USAGE_PANEL = Object.freeze({
  trigger: 'button[id^="plugin-sidebar-footer-trigger-bb--provider-usage-"]',
  panel: 'section[id^="plugin-sidebar-footer-disclosure-bb--provider-usage-"]',
  /** The main sidebar at desktop widths, and the one in the phone's drawer. */
  desktop: '[data-sidebar="sidebar"]',
  phone: '[role="dialog"] [data-sidebar="sidebar"]',
  /** Its screens: on the home screen, and in the phone's drawer. */
  home: "home-usage",
  drawer: "drawer-usage",
  /**
   * The picker of its source in its header (provider-usage `gt`), this
   * machine in the picker's menu (its `Laptop` icon; an Account Pooler has
   * `Layers`), and a usage window's button (provider-usage `dt`).
   */
  picker: '[data-provider-usage-header] button[aria-haspopup="menu"]',
  machine: '[role="menuitemradio"]:has(> [data-icon="Laptop"]:first-child)',
  window: '[role="tabpanel"] button[aria-expanded]:not([aria-haspopup])',
  /** A provider's account in the panel (provider-usage `mt`): its windows, or bb's word why there are none. */
  account: '[role="tabpanel"] section[aria-label]',
  /** bb's word while an account's usage loads (provider-usage's `y.loading`), also the name of its skeleton. */
  loading: "Loading usage…",
});

/**
 * In the page: the state of the usage panel `panel` (a selector, USAGE_PANEL),
 * null without one. `refreshing`: bb still loads its usage (its reload
 * button, the header's first button, is disabled meanwhile, provider-usage
 * `ft`); `loading`: an account or the panel still shows bb's loading state,
 * its text or its skeleton named by it (`loading`: "Loading usage…" in each
 * of its spellings); `accounts` and `windows`: how many of each it shows
 * (USAGE_PANEL `account`, `window`).
 */
export function usagePanelState([panel, loading, account, windowButton]) {
  const root = document.querySelector(panel);
  if (!root) return null;
  const texts = new Set(loading);
  const reload = root.querySelector("[data-provider-usage-header] > button");
  const loadingShown = [...root.querySelectorAll("*")].some((element) => {
    if (element.getAttribute("role") === "status" && texts.has(element.getAttribute("aria-label") ?? "")) return true;
    const own = [...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.data).join("").trim();
    return own !== "" && texts.has(own);
  });
  return {
    refreshing: Boolean(reload?.disabled),
    loading: loadingShown,
    accounts: root.querySelectorAll(account).length,
    windows: root.querySelectorAll(windowButton).length,
  };
}

/**
 * An open single-select menu: a Radix menu at desktop widths, and in the
 * phone layout the drawer bb opens instead (`data-persistent-drawer-content`;
 * the sidebar drawer bb keeps mounted is no such drawer). Both hold the
 * options as `[role="menuitem"]`.
 */
export const OPEN_MENUS = Object.freeze([
  '[role="menu"][data-state="open"]',
  '[role="dialog"][data-persistent-drawer-content][data-state="open"]',
]);

/** The options of an open menu of `menus` (OPEN_MENUS), as one selector. */
export const menuItems = (menus) => menus.map((menu) => `${menu} [role="menuitem"]`).join(", ");

/** The steps of a route (ROUTE_STEPS), or null when it is only scored. */
export const routeSteps = (route) => ROUTE_STEPS[route] ?? null;

/** A value inside a double-quoted CSS attribute selector. */
export const cssString = (value) => value.replace(/["\\]/g, "\\$&");

/**
 * Every spelling of bb's English `label` in a language, as the plugin may
 * have written it: the dictionary's translation, a context entry's
 * (`context`: [English, translation] pairs), and the English itself (an
 * untranslated label, or a language without the entry). No repeats.
 */
export function spellingsOf(label, dictionary, context = []) {
  const texts = [dictionary[label], ...context.filter(([en]) => en === label).map(([, text]) => text), label];
  return [...new Set(texts.filter(Boolean))];
}

/** A regex for Playwright's `hasText`: the whole text is one of `texts`, give or take spaces around it. */
export function exactText(texts) {
  const escaped = texts.map((text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^\\s*(?:${escaped.join("|")})\\s*$`);
}

/**
 * In the page (also passed to `page.evaluate` as is): the label the trigger
 * (`trigger`, a selector) shows and the title of every option (`items`, a
 * selector or null), each the first text inside it, with its spaces
 * squeezed: an option's title comes before its description. `current` is
 * null without a trigger. Uses nothing outside its arguments.
 */
export function readSelect([trigger, items], root = document) {
  const view = root.defaultView;
  const first = (element) => {
    const walker = root.createTreeWalker(element, view.NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) if (node.data.trim()) return node.data.replace(/\s+/g, " ").trim();
    return "";
  };
  const shown = root.querySelector(trigger);
  return { current: shown ? first(shown) : null, titles: items ? [...root.querySelectorAll(items)].map(first) : [] };
}

/**
 * Layouts every language is checked in. "full": coverage, screenshots, thread
 * screens. "clip": clipped labels only, counted with the desktop layout.
 * "phone": the compact layout of narrow screens and the bb mobile apps, with
 * the same screens plus the drawer and a thread's long-press menu, reported
 * apart as `<code>@<width>`.
 */
export const LAYOUTS = Object.freeze([
  { kind: "full", viewport: { width: 1500, height: 1000 } },
  { kind: "clip", viewport: { width: 1100, height: 800 } },
  {
    kind: "phone",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  },
]);

/** Width of the phone layout: the `@390` of its screens and report rows. */
export const PHONE_WIDTH = LAYOUTS.find((layout) => layout.kind === "phone").viewport.width;

/**
 * The page header of the phone layout: bb fits the breadcrumb ("Automations
 * / Installed") into what the header buttons leave and cuts each part with an
 * ellipsis by design. Page names there are not held to the English length,
 * so the phone layout does not check this header for clipping.
 */
export const PHONE_HEADER_SELECTOR = '[data-testid="app-page-header-content-row"]';

/**
 * Labels of a plugin's details (`PLUGIN_DETAILS`) that bb cuts with an
 * ellipsis by design in every layout, so that a translation there is not
 * held to the English length either (#363):
 *
 * - the title of the panel's tab (`[data-tab-pill]`, the plugin's name over
 *   the phone layout's shelf), `truncate`, its whole name in its `title`;
 * - the category link beside the publisher ("Tasks & Workflows", a link to
 *   the catalog's shelf of the category), which bb lets give way first
 *   (`shrink-[100]`): at 390 px it cuts the English publisher "BB Official"
 *   too.
 *
 * Only inside `PLUGIN_DETAILS` (the secondary panel, which also holds a
 * thread's panels, whose tab titles bb cuts alike): the catalog's "View
 * all" of a category links to the same shelf and is held to the English
 * length as before.
 */
export const UNCLIPPED_SELECTOR = [
  inside(PLUGIN_DETAILS, "[data-tab-pill] .truncate"),
  inside(PLUGIN_DETAILS, 'a[href*="shelf=category"]'),
].join(", ");

/** What a layout does not check for clipped labels. */
export const unclippedIn = (phone) => (phone ? `${PHONE_HEADER_SELECTOR}, ${UNCLIPPED_SELECTOR}` : UNCLIPPED_SELECTOR);

/**
 * What may cover a screen so that scoring it would count the wrong labels.
 * `always`: checked on every screen; otherwise only right after a route is
 * opened, before the check itself opens a menu or the drawer.
 *
 * The first-run guide replaces the whole app until it is finished. Its
 * stepper ("Agent / Projects / Plugins / Devices") marks the current step
 * with `aria-current="step"` (first, so the report names the step); its root
 * is `[data-testid="onboarding"]` in bb 0.51. Neither depends on the language
 * (the plugin translates the nav's aria-label). A dialog open on a route that
 * was just opened is something bb showed on its own (a prompt, a notice) and
 * covers the route as well, unless it is the route's screen or holds it
 * (`overlaysFor`): the shelf of a plugin's details in the phone layout.
 */
export const OVERLAYS = Object.freeze([
  { name: "the first-run guide", selector: 'nav button[aria-current="step"]', always: true },
  { name: "the first-run guide", selector: '[data-testid="onboarding"]', always: true },
  { name: "a dialog", selector: '[role="dialog"], [role="alertdialog"]', always: false },
]);

/**
 * The overlays to look for on a screen: every one, or only the `always`
 * ones. With `screen` (a selector, ROUTE_STEPS `screen`) a dialog that is the
 * screen or holds it covers nothing (`except`).
 */
export const overlaysFor = (justOpened, screen = null) =>
  OVERLAYS.filter(({ always }) => justOpened || always).map((overlay) =>
    screen && !overlay.always ? { ...overlay, except: screen } : overlay,
  );

/**
 * In the page (also passed to `page.evaluate` as is): the first overlay of
 * `overlays` that is shown in `root`, as "<name>" or "<name> (<label>)", or
 * null when the screen is free. Shown: rendered, visible (not
 * `visibility: hidden`, not fully transparent), inside the window, and not
 * put away (bb keeps the phone's closed sidebar drawer mounted as an inert
 * dialog, `data-state="closed"`, beside the screen). An overlay's `except`
 * (a selector) leaves the elements alone that match it or hold one that
 * does. Uses nothing outside its arguments.
 */
export function coveringOverlay(overlays, root = document) {
  const view = root.defaultView;
  const shown = (node) => {
    if (!node.getClientRects().length) return false;
    if (node.closest('[inert], [aria-hidden="true"], [data-state="closed"]')) return false;
    if (node.checkVisibility && !node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    // Without checkVisibility (not Chrome): the computed style of the element itself.
    const style = view.getComputedStyle(node);
    if (style.visibility === "hidden" || style.visibility === "collapse" || style.opacity === "0") return false;
    const box = node.getBoundingClientRect();
    return (
      box.width > 0 && box.height > 0 && box.right > 0 && box.bottom > 0 &&
      box.left < view.innerWidth && box.top < view.innerHeight
    );
  };
  const excepted = (node, except) => Boolean(except) && (node.matches(except) || node.querySelector(except) !== null);
  for (const { name, selector, except } of overlays) {
    const element = [...root.querySelectorAll(selector)].find((node) => shown(node) && !excepted(node, except));
    if (!element) continue;
    const label = (
      element.getAttribute("aria-label") ||
      element.querySelector("h1, h2, h3, [id$='title']")?.textContent ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    return label ? `${name} (${label})` : name;
  }
  return null;
}

/**
 * The queue's screens (#393) on the command line: no address, the word that
 * asks for them beside the routes (`checksQueue`). A run without routes
 * checks them too.
 */
export const QUEUE_SCREENS = "queue";

/**
 * The GitHub plugin's screens (#255) on the command line: the word that
 * asks for them beside the routes (`checksGithub`). A run without routes
 * checks them too.
 */
export const GITHUB_SCREENS = "github";

/** The routes to check: the ones given on the command line, or every default one. */
export function screenRoutes(positionals) {
  return positionals.length ? positionals.filter((route) => route !== QUEUE_SCREENS && route !== GITHUB_SCREENS) : [...DEFAULT_ROUTES];
}

/** Whether the run checks the GitHub plugin's screens (#255): with the default routes, or asked for by `GITHUB_SCREENS`. */
export const checksGithub = (positionals) => positionals.length === 0 || positionals.includes(GITHUB_SCREENS);

/** Whether the run checks the queue's screens (#393): with the default routes, or asked for by `QUEUE_SCREENS`. */
export const checksQueue = (positionals) => positionals.length === 0 || positionals.includes(QUEUE_SCREENS);

/**
 * The queue's screens (#393): a thread's queue folded (bb 0.52
 * QueuedMessagesList, its header with the status of the message it picks,
 * `Ft`) and open (the messages' rows), each scored and measured inside
 * `scope` only, so the thread's own screen around it does not count twice.
 * `toggle`: the header's button that opens the queue; `row`: a row's wait,
 * `status`: the folded header's.
 */
export const QUEUE_SCREEN_STEPS = Object.freeze({
  folded: Object.freeze({ name: "queue", scope: "header[data-queued-messages-mode]" }),
  open: Object.freeze({ name: "queue-open", scope: "[data-queued-message-row]" }),
  toggle: 'header[data-queued-messages-mode] > button[aria-expanded="false"]',
  row: "[data-queued-message-row] [data-queued-message-wait]",
  status: "header[data-queued-messages-mode] [data-queued-message-wait]",
});

/**
 * bb's statuses of a waiting message (thread-detail `MZ`), each measured in
 * the status span of a real queued row (`queuedStatusClips`): the ones of a
 * scheduled send beside the row's countdown, the others alone, as bb shows
 * them. The time and the names are examples of bb's ("5:30 PM" as an
 * English browser writes it).
 */
export const QUEUE_STATUSES = Object.freeze([
  Object.freeze({ english: "Scheduled for 5:30 PM", countdown: true }),
  Object.freeze({ english: "Scheduled for Tomorrow 5:30 PM", countdown: true }),
  ...[
    "Scheduled",
    "Waiting for studio-mac to be ready",
    "Held by Tasks · Waiting for a reviewer",
    "Waiting for your reply",
    "Waiting for turn to start",
    "Turn didn't start · sends on the next turn",
    "Sending when the thread stops",
    "Waiting for environment",
    "Sending after bb restarts to update",
    "Not sent · a newer message was sent after it",
  ].map((english) => Object.freeze({ english, countdown: false })),
]);

/**
 * In the page: each of `statuses` (`{ english, text, countdown }`: bb's
 * English, what the plugin writes for it, whether bb shows it beside the
 * countdown) in the status span of the first queued row's wait, measured
 * as the clipped-label check measures a label: clipped with the
 * translation and not with the English, the English beside bb's English
 * countdown (the plugin's records of the row's countdown, `originals`,
 * `window.__i18nOriginals` in the page). Measured in a copy of the row's
 * line under it, hidden, for one synchronous step each, so the row, the
 * plugin's records and the check's own stay as they are. The copy keeps
 * the countdown where bb shows one and drops it elsewhere. Throws where
 * the row has no wait with a status, or no countdown for a status bb shows
 * beside one: the check would measure nothing, or not bb's line. What is
 * clipped, as `{ text, english, …clipSize }`.
 */
export function queuedStatusClips(statuses, root = document, originals = window.__i18nOriginals) {
  const status = root.querySelector('[data-queued-message-row] [data-queued-message-wait] > span[class~="truncate"]');
  const line = status?.closest("[data-queued-message-metadata]");
  if (!status || !line) throw new Error("no queued row with a wait's status to measure");
  const real = status.parentElement.querySelector(':scope > span[class~="tabular-nums"]');
  if (!real && statuses.some(({ countdown }) => countdown)) throw new Error("no countdown in the queued row to measure beside");
  const copy = line.cloneNode(true);
  copy.style.visibility = "hidden";
  copy.setAttribute("aria-hidden", "true");
  // Not the plugin's to read: a skipped subtree.
  copy.setAttribute("data-bb-i18n-skip", "");
  line.after(copy);
  try {
    const span = copy.querySelector('[data-queued-message-wait] > span[class~="truncate"]');
    const countdown = copy.querySelector('[data-queued-message-wait] > span[class~="tabular-nums"]');
    // The countdown's texts in the copy, with bb's English of each (the
    // plugin writes "через 1 ч" over "in 1h").
    const times = countdown
      ? [...countdown.childNodes].map((node, index) => {
          const record = originals?.get(real.childNodes[index]);
          const english = record && record.written === real.childNodes[index].data ? record.original : node.data;
          return { node, written: node.data, english };
        })
      : [];
    const box = () => {
      const style = getComputedStyle(span);
      return {
        clientWidth: span.clientWidth,
        scrollWidth: span.scrollWidth,
        clientHeight: span.clientHeight,
        scrollHeight: span.scrollHeight,
        overflowX: style.overflowX,
        textOverflow: style.textOverflow,
        overflowY: style.overflowY,
      };
    };
    const clipped = [];
    for (const { english, text, countdown: beside } of statuses) {
      if (countdown) countdown.style.display = beside ? "" : "none";
      for (const time of times) time.node.data = time.written;
      span.textContent = text;
      const translated = box();
      if (!window.__i18nClipped(translated)) continue;
      for (const time of times) time.node.data = time.english;
      span.textContent = english;
      if (window.__i18nClipped(box())) continue;
      clipped.push({ text, english, ...window.__i18nClipSize(translated) });
    }
    return clipped;
  } finally {
    copy.remove();
  }
}

/**
 * The descriptions of the plugin catalog (#448): bb's own marketplace
 * entries in the snapshot's records (dict/source/bb-app.jsonl, `where`
 * "marketplace", `as` "description"), each once. All of them, also those
 * on cards that no screen of the check shows (`catalogDescriptionClips`).
 */
export function catalogDescriptions(records) {
  const found = records
    .filter(({ where = [], as = [] }) => where.includes("marketplace") && as.includes("description"))
    .map(({ en }) => en);
  return [...new Set(found)].sort();
}

/**
 * In the page: each of the catalog's `descriptions` (`{ english, text }`:
 * bb's English and what the plugin writes for it, `catalogDescriptions`)
 * measured in a plugin card of the screen, as the clipped-label check
 * measures a label in child elements (#448): cut by the card's line clamp
 * with the translation and not with the English. One card of each width
 * the screen shows (the catalog's shelves and lists, the phone's one
 * column; a card hidden or transparent is none): the element that
 * clamps a description bb shows there (the
 * nearest one with a `-webkit-line-clamp`, holding that text only). Each
 * is measured in a copy of that element beside it, as wide and hidden, so
 * the card, the plugin's records and the check's own stay as they are.
 * A description the plugin leaves as it is is not measured. Throws where
 * the screen shows no such card: the check would measure nothing. What is
 * clipped, `{ text, english, …clipSize }`, a description once (at the
 * first width that cuts it), and the widths measured.
 */
export function catalogDescriptionClips(descriptions, root = document) {
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const known = new Set(descriptions.flatMap(({ english, text }) => [squeeze(english), squeeze(text)]));
  const textsIn = (element) => {
    const texts = [];
    const walker = root.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.data.trim()) texts.push(node);
    return texts;
  };
  const clampOf = (element) => {
    for (let node = element; node && node !== root.body; node = node.parentElement) {
      const clamp = getComputedStyle(node).webkitLineClamp;
      if (clamp && clamp !== "none") return node;
    }
    return null;
  };
  // One card's clamp per width, the first the page shows.
  const holders = new Map();
  for (const node of textsIn(root.body)) {
    if (!known.has(squeeze(node.data)) || !node.parentElement) continue;
    const holder = clampOf(node.parentElement);
    if (!holder || holder.clientWidth < 4 || textsIn(holder).length !== 1) continue;
    // Shown: not a card bb keeps hidden or transparent (a closed shelf).
    if (!holder.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (!holders.has(holder.clientWidth)) holders.set(holder.clientWidth, holder);
  }
  if (!holders.size) throw new Error("no plugin card with a catalog description to measure");
  const box = (element) => {
    const style = getComputedStyle(element);
    return {
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      overflowX: style.overflowX,
      textOverflow: style.textOverflow,
      overflowY: style.overflowY,
    };
  };
  const clipped = new Map();
  for (const [width, holder] of holders) {
    const copy = holder.cloneNode(true);
    copy.style.width = getComputedStyle(holder).width;
    copy.style.visibility = "hidden";
    copy.setAttribute("aria-hidden", "true");
    // Not the plugin's to read: a skipped subtree.
    copy.setAttribute("data-bb-i18n-skip", "");
    holder.after(copy);
    try {
      if (copy.clientWidth !== width) throw new Error(`the copy of a ${width}px card's description is ${copy.clientWidth}px wide`);
      const [node] = textsIn(copy);
      for (const { english, text } of descriptions) {
        if (text === english || clipped.has(text)) continue;
        node.data = text;
        const translated = box(copy);
        if (!window.__i18nClipped(translated)) continue;
        node.data = english;
        if (window.__i18nClipped(box(copy))) continue;
        clipped.set(text, { text, english, ...window.__i18nClipSize(translated) });
      }
    } finally {
      copy.remove();
    }
  }
  return { widths: [...holders.keys()], clipped: [...clipped.values()] };
}

/** How close a column header's label may come to the next column's text (`columnHeaderClips`). */
export const COLUMN_GAP_PX = 6;

/**
 * In the page: the labels of a row of column headers (`row`, a selector,
 * ROUTE_STEPS `columns`) that collide where bb's English does not. Each of
 * the row's cells has a fixed width and lets a longer word run over,
 * neither clipped nor cut with an ellipsis, so the clipped-label check
 * sees nothing: a label counts if its text runs out of its cell and comes
 * closer than `gap` px to the next cell's text (or, running out at its
 * start, to the one before), or wraps to more lines than one, where the
 * row's copy in bb's English (`labels`: bb's English of each and its
 * spellings, `[english, [text…]]`) does not, in the same cell. The copy is
 * the row's own, beside it, as wide and hidden, and skipped by the plugin;
 * the page stays as it is. Rows bb hides (its narrow layout) are not
 * measured. Returns `{ rows, shown, clipped }`: the rows found, those
 * measured, and each clipped label once, `{ text, english, width, needed }`
 * (its room up to the next text less `gap`, and its text's width), with
 * `height`, `neededHeight` and `widthCut: false` for one that only wraps. Uses nothing outside its
 * arguments.
 */
export function columnHeaderClips([row, labels, gap]) {
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const englishOf = (text) => labels.find(([english, spellings]) => english === text || spellings.includes(text))?.[0] ?? null;
  const rows = [...document.querySelectorAll(row)].filter((element) => element.children.length > 1);
  const shown = rows.filter((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
  /** Each cell's box and its text's: left and right edges, lines, height. */
  const cellsOf = (element) =>
    [...element.children].map((cell) => {
      const box = cell.getBoundingClientRect();
      const text = squeeze(cell.textContent);
      const range = document.createRange();
      range.selectNodeContents(cell);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
      if (!text || !rects.length) return { box, text: null };
      const lines = new Set(rects.map((rect) => Math.round(rect.top))).size;
      return { box, text, left: Math.min(...rects.map((rect) => rect.left)), right: Math.max(...rects.map((rect) => rect.right)), lines };
    });
  /** What collides in a row's cells, by the cell's index. */
  const collisions = (cells) => {
    const found = new Map();
    cells.forEach((cell, index) => {
      if (!cell.text) return;
      const needed = Math.ceil(cell.right - cell.left);
      if (cell.right > cell.box.right + 0.5) {
        const next = cells.slice(index + 1).find(({ text }) => text);
        if (next && cell.right > next.left - gap) found.set(index, { width: Math.max(0, Math.floor(next.left - gap - cell.left)), needed });
      }
      if (cell.left < cell.box.left - 0.5) {
        const before = cells.slice(0, index).reverse().find(({ text }) => text);
        if (before && cell.left < before.right + gap) found.set(index, { width: Math.max(0, Math.floor(cell.right - before.right - gap)), needed });
      }
      if (cell.lines > 1 && !found.has(index)) {
        found.set(index, { width: Math.floor(cell.box.width), needed, height: Math.round(cell.box.height), neededHeight: Math.round(cell.box.height), widthCut: false, lines: cell.lines });
      }
    });
    return found;
  };
  const clipped = new Map();
  for (const element of shown) {
    const cells = cellsOf(element);
    const translated = collisions(cells);
    if (!translated.size) continue;
    const copy = element.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.setAttribute("translate", "no");
    // Not the plugin's to read: a skipped subtree.
    copy.setAttribute("data-bb-i18n-skip", "");
    Object.assign(copy.style, { position: "absolute", visibility: "hidden", pointerEvents: "none", left: "0px", top: "0px", width: `${element.getBoundingClientRect().width}px` });
    element.after(copy);
    try {
      [...copy.children].forEach((cell, index) => {
        const english = cells[index].text && englishOf(cells[index].text);
        if (english) cell.textContent = english;
      });
      const english = collisions(cellsOf(copy));
      for (const [index, size] of translated) {
        const { text } = cells[index];
        const original = englishOf(text);
        if (!original || original === text || english.has(index) || clipped.has(text)) continue;
        const { lines, ...room } = size;
        // A wrapped label: its cell grew from the English's one line.
        if (lines) room.height = Math.round(copy.children[index].getBoundingClientRect().height);
        clipped.set(text, { text, english: original, ...room });
      }
    } finally {
      copy.remove();
    }
  }
  return { rows: rows.length, shown: shown.length, clipped: [...clipped.values()] };
}

/** The screen name of a route: report entries and screenshot file names. */
export const slug = (route) => route.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "home";

/**
 * A count template, whose forms are the items of a `{list}` (src/patterns.ts
 * `COUNT_ITEM`): an English spelling starts with its only placeholder, a
 * number, and a space ("{n} file").
 */
const COUNT_ITEM = /^\{n\d*\} [^{}]*$/;
/**
 * An item the plugin joins to the next one with 、: it ends in Han or kana
 * (src/patterns.ts `ENDS_IN_CJK`); any other item takes ", ".
 */
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;

/** What a template's `{n}` reads: a count as bb writes it, grouped or with a decimal part. */
const ANY_NUMBER = String.raw`[\d.,]+`;

/**
 * The regex source of a `{list}` whose items read one of `forms`, each
 * joined to the next as the plugin joins it: with 、 after an item that
 * ends in Han or kana, with ", " after any other (all of bb's English
 * ones). Matches nothing without forms. `number` stands for an item's `{n}`.
 */
function listSource(forms, number = ANY_NUMBER) {
  if (forms.length === 0) return "(?!)";
  const unique = [...new Set(forms)];
  const any = (list) => `(?:${list.map((form) => formSource(form, "(?!)", number)).join("|")})`;
  const wide = unique.filter((form) => ENDS_IN_CJK.test(form));
  const narrow = unique.filter((form) => !ENDS_IN_CJK.test(form));
  const joined = [...(wide.length > 0 ? [`${any(wide)}、`] : []), ...(narrow.length > 0 ? [`${any(narrow)}, `] : [])];
  return `(?:${joined.join("|")})*${any(unique)}`;
}

/**
 * The regex sources of a `{list}` from the count templates among `patterns`
 * (a language's patterns.json, as src/patterns.ts takes them): `en` reads
 * the English spellings bb joins with ", ", `text` the translated forms,
 * joined as the plugin joins them. `keep` picks the count templates by an
 * English spelling ("{n} file"), `number` is the source of their `{n}`.
 */
export function listSources(patterns, { keep = () => true, number = ANY_NUMBER } = {}) {
  const english = [];
  const translated = [];
  for (const { en, text } of patterns) {
    const items = (en ?? "")
      .split("|")
      .map((spelling) => spelling.trim())
      .filter((spelling) => COUNT_ITEM.test(spelling) && keep(spelling));
    if (items.length === 0) continue;
    english.push(...items);
    translated.push(...text.split("|").map((form) => form.trim()));
  }
  return { en: listSource(english, number), text: listSource(translated, number) };
}

/** Text as regex source that matches it literally. */
const escapeSource = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * One form of a template as regex source, unanchored; `list` stands for a
 * `{list}`, `number` for an `{n}`.
 */
function formSource(form, list, number = ANY_NUMBER) {
  return form
    .trim()
    .split(/(\{[a-z][a-z0-9]*\})/)
    .map((part) =>
      /^\{n\d*\}$/.test(part)
        ? number
        : // A {name} takes up to the 240 characters of a label (src/patterns.ts).
          /^\{name\d*\}$/.test(part)
          ? String.raw`\S(?:.{0,238}\S)?`
          : // A {label} or {message} is translated, and a translation may run longer.
            /^\{(?:label|message)\d*\}$/.test(part)
            ? String.raw`\S(?:.*\S)?`
            : // A {list} holds counts, each translated by a count template.
              /^\{list\d*\}$/.test(part)
              ? list
              : escapeSource(part),
    )
    .join("");
}

/**
 * A label translated by a template ("12 Projekte") is not a dictionary value,
 * so every plural form of every template becomes an anchored regex, with the
 * same number, name, label and list slots as src/patterns.ts. A `{list}` is
 * `list`, a regex source: by default the translated counts of the count
 * templates among `patterns` (`listSources`).
 */
export function templateSources(patterns, list = listSources(patterns).text) {
  return patterns.flatMap(({ text }) => text.split("|").map((form) => `^${formSource(form, list)}$`));
}

/** The slots of one spelling or form of a row entry: kind and text, spaces squeezed. */
function slotsOf(value) {
  const kinds = [...value.matchAll(/__BB_(NODE|FIXED)_[A-Z]__/g)].map((match) => match[1]);
  const texts = value.split(/__BB_(?:NODE|FIXED)_[A-Z]__/).slice(1);
  return kinds.map((kind, index) => ({ kind, text: (texts[index] ?? "").replace(/\s+/g, " ").trim() }));
}

/**
 * The translated slots of row entries (dict/<lang>/rows.json, see
 * src/rows.ts) as `{ en, text }` pairs in the shape of templates: one per
 * slot, English spelling and plural form, with the slot's placeholders.
 * That is what the plugin writes into one piece of a row, so the check
 * counts such a piece as translated and can put its English back. Fixed and
 * empty slots are left out, and so are slots without a word of their own
 * (Japanese `{name}` after "Listed"): as a template they would match any
 * text and count every label on the page as translated. A `{list}` alone
 * stays: it matches only the language's translated counts.
 */
export function rowSlotEntries(rows) {
  const pairs = new Map();
  for (const { en, text } of rows) {
    for (const english of en.split("|")) {
      const source = slotsOf(english);
      for (const form of text.split("|")) {
        slotsOf(form).forEach((slot, index) => {
          if (source[index]?.kind !== "NODE" || slot.kind !== "NODE") return;
          // A slot that is only a value would match any text; one that adds
          // words or quotes around it («{name}», 「{name}」) is a translation,
          // and so is a {list}: its items are the language's counts.
          const own = slot.text.replace(/\{(?:n|name)\d*\}/g, "");
          if (!/\{list\d*\}/.test(own) && !/[\p{L}«»„“”「」『』]/u.test(own)) return;
          pairs.set(JSON.stringify([source[index].text, slot.text]), { en: source[index].text, text: slot.text });
        });
      }
    }
  }
  return [...pairs.values()];
}

/**
 * The slots of row entries that `rowSlotEntries` leaves out, as `{ en,
 * text }` pairs: the ones the plugin empties (ru «Выбрано: 2 треда» over
 * "2 threads" + " selected") and the ones it writes as a value alone (ja
 * 「…：」 + "src" over "Listed " + "files in src"). No such text tells a
 * translation, so they count for nothing; their English only goes back
 * into the copy the clipped-label check lays out (`layoutMatcher`, #383):
 * without it the copy's line lacks words bb shows there.
 */
export function rowLayoutEntries(rows) {
  const pairs = new Map();
  const counted = new Set(rowSlotEntries(rows).map(({ en, text }) => JSON.stringify([en, text])));
  for (const { en, text } of rows) {
    for (const english of en.split("|")) {
      const source = slotsOf(english);
      for (const form of text.split("|")) {
        slotsOf(form).forEach((slot, index) => {
          if (source[index]?.kind !== "NODE" || slot.kind !== "NODE" || !source[index].text) return;
          const key = JSON.stringify([source[index].text, slot.text]);
          if (!counted.has(key)) pairs.set(key, { en: source[index].text, text: slot.text });
        });
      }
    }
  }
  return [...pairs.values()];
}

/**
 * In the page: whether `after` is what the plugin writes over `before` in
 * a row's piece it empties or writes as a value alone (`rowLayoutEntries`
 * pairs as `pieces`): `before` reads as the slot's English, and `after` is
 * the slot's translation with the same values in it ("" for an empty
 * one). Uses nothing outside its arguments.
 */
export function layoutMatcher(pieces) {
  const placeholder = /\{([a-z][a-z0-9]*)\}/g;
  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const compiled = pieces.map(({ en, text }) => {
    const slots = [...en.matchAll(placeholder)].map((match) => match[1]);
    const source = en
      .split(/\{[a-z][a-z0-9]*\}/)
      .map(escape)
      .reduce((joined, part, index) =>
        // A count as bb writes it, grouped by the browser's format ("1 000", "1’000", "1.000"; rows.ts `groupedNumberSource`).
        joined + (/^n\d*$/.test(slots[index - 1]) ? "(\\d(?:[\\d.,'\u2019 ]*\\d)?)" : "(\\S(?:.*\\S)?)") + part,
      );
    return { pattern: new RegExp(`^${source}$`), slots, text };
  });
  return (before, after) =>
    compiled.some(({ pattern, slots, text }) => {
      const match = pattern.exec(before);
      if (match === null) return false;
      const values = new Map();
      for (const [index, slot] of slots.entries()) {
        if (values.has(slot) && values.get(slot) !== match[index + 1]) return false;
        values.set(slot, match[index + 1]);
      }
      return text.replace(placeholder, (whole, slot) => values.get(slot) ?? whole) === after;
    });
}

/**
 * In the page: bb's English of the row pieces the plugin empties or
 * writes as a value alone, and of the spaces between pieces it empties,
 * per text node (`{ original, written }`, as `recordOriginals` has it),
 * for the copy of the clipped-label check only (#383): none of these is
 * counted as translated. `isPiece` is a `layoutMatcher`, `isTranslation`
 * a `translationMatcher`. The plugin writes a row's pieces at once, so
 * such a write counts only beside a translation of the same write (one
 * batch of changes) in the same line: a text the translation stands in
 * shares an element with it at most `NEAR` levels up. bb emptying a text
 * of its own afterwards does not count; one bb empties in the same batch
 * as the plugin's first translation of the page (bb's write right before
 * the plugin starts) would, which no row's entry tells apart here. A record holds only while the node shows
 * what the plugin wrote.
 */
export function recordLayoutOriginals(isPiece, isTranslation = () => false) {
  const originals = new WeakMap();
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return originals;
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const NEAR = 3;
  /** The elements around `node`, `NEAR` levels up. */
  const around = (node) => {
    const found = [];
    for (let element = node.parentElement; element && found.length < NEAR; element = element.parentElement) found.push(element);
    return found;
  };
  new MutationObserver((records) => {
    const pieces = [];
    const translated = [];
    for (const record of records) {
      if (record.type !== "characterData" || record.oldValue === null) continue;
      const node = record.target;
      const value = node.data;
      if (value === record.oldValue) continue;
      const before = squeeze(record.oldValue);
      const after = squeeze(value);
      if (before && after && before !== after && isTranslation(before, after, node)) translated.push(node);
      const emptied = value === "" && (before === "" || isPiece(before, ""));
      if (emptied || (before && isPiece(before, after))) pieces.push([node, record.oldValue, value]);
      else if (originals.get(node)?.written !== value) originals.delete(node);
    }
    if (pieces.length === 0) return;
    const lines = new Set(translated.flatMap(around));
    for (const [node, original, value] of pieces) {
      if (around(node).some((element) => lines.has(element))) originals.set(node, { original, written: value });
      else if (originals.get(node)?.written !== value) originals.delete(node);
    }
  }).observe(document, { subtree: true, characterData: true, characterDataOldValue: true });
  return originals;
}

/**
 * The labels of the approval card's detail lines whose value the plugin
 * copies as bb wrote it, at any length: `DATA_LINE_LABELS` of
 * src/approval-card.ts (a test keeps the two equal).
 */
export const APPROVAL_DATA_LABELS = ["Item", "Write root", "Action", "Command", "Tool"];

/**
 * The approval card's detail lines (src/approval-card.ts) as `{ en, text }`
 * pairs in the shape of templates: each `<label>: {name}` template of a
 * data line with its value as a `{label}`, which takes any length. The
 * plugin writes the value there as bb wrote it, past the length of a
 * template's `{name}`, so the check counts such a line as translated and
 * can put its English back.
 */
export function approvalLineEntries(patterns) {
  return patterns.flatMap(({ en, text }) => {
    const label = APPROVAL_DATA_LABELS.find((candidate) => en === `${candidate}: {name}`);
    const translation = text.trim();
    if (label === undefined || translation.split("{name}").length !== 2) return [];
    return [{ en: `${label}: {label}`, text: translation.replace("{name}", "{label}") }];
  });
}

/** The slots a part of a work summary holds: counts and lists, no name or label (src/patterns.ts `countsOnly`). */
const COUNT_SLOT = /^(?:n|list)\d*$/;

/** Whether every placeholder of a spelling is a count or a list. */
const countsOnly = (spelling) => [...spelling.matchAll(/\{([a-z][a-z0-9]*)\}/g)].every((match) => COUNT_SLOT.test(match[1]));

/**
 * A spelling with a value in each slot as bb writes one, a count for `{n}`
 * and one count for `{list}` ("Explored {list}": "Explored 1 file"), for
 * the engine's shapes of a work summary's parts to read
 * (`WorkSummaryRules` of src/patterns.ts).
 */
const sampleOf = (spelling) => spelling.replace(/\{n\d*\}/g, "1").replace(/\{list\d*\}/g, "1 file");

/** bb's casing of a later concept of a work summary (thread-detail `gd`): its first character lowercased. */
const lowerFirst = (text) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`;

/** A count in a work summary: plain digits (src/patterns.ts `SUMMARY_COUNT`). */
const DIGITS = String.raw`\d+`;

/**
 * A work summary of several concepts (#263) as the plugin writes it (#280).
 * bb joins one summary per concept with ", ", each after the first
 * lowercased ("Explored 3 files, 1 search, edited 2 files, ran 1
 * command"); the plugin translates each concept by a template of counts
 * and joins the translations as the language does («Изучено: 3 файла,
 * 1 поиск; изменено: 2 файла; выполнено: 1 команда»). No template has
 * that form: without this the check missed such a text, counted it as
 * English where the translation holds Latin words ("Erkundet: 3 Dateien;
 * ausgeführt: 1 Tool"), or let another template read it by chance ("Ran
 * {name}"), and the clipped-label check could lack its English.
 *
 * `rules` is `workSummaryRules(locale)` of src/patterns.ts, the engine's
 * own: where it splits a summary, its shapes of the parts, which tell
 * which entry may read which part (each spelling with a count in its
 * slots, `sampleOf`), its separator and casing, and the words a
 * concept's translation starts with that it names once for neighbouring
 * concepts («Выполнено: 1 команда, 1 инструмент», `lead`, #470). A template of counts
 * (slots `{n}` and `{list}` only) reads a summary's first concept, and a
 * later one with bb's capital again (a spelling with a capital); "Updating
 * plan", without a count, its exact entry in `dictionary`. The rest of a
 * group's header after bb's verb ("Explored" + "3 files, 1 search, edited
 * 2 files") starts with what a template of counts ("{n} file", a lone
 * `{list}`) or the last slot of a row of `rows` reads ("plan {n} times"
 * after "Updated", rows.ts `takesTail`); its later concepts must have bb's
 * verbs. A `{list}` holds bb's counts ("1 file", never "1 project") in a
 * first part and after a rest, any count template's in a later concept
 * after a first concept, as the engine's shapes take them; every count is
 * plain digits.
 *
 * Returns the regex sources of the translated summary as one node and as
 * such a rest, anchored, for `translatedMatcher`: a text that reads as one
 * counts as translated. Like every template's regex (`templateSources`)
 * they take any plural form with any count ("2 Datei"): coverage tells a
 * translation from English, not a right one from a wrong one. None for a
 * language without such templates. Whether a summary translates the
 * English it replaced is the engine's to say (`summaryMatcher`), and only
 * that check rejects a wrong form.
 */
export function summarySources({ patterns, rows = [], dictionary = {}, rules }) {
  const bbLists = listSources(patterns, { keep: (spelling) => rules.rest.test(sampleOf(spelling)), number: DIGITS });
  // A later concept after a head counts any noun of one or two words (`SUMMARY_COUNT`).
  const anyLists = listSources(patterns, {
    keep: (spelling) => rules.concept.test(`explored ${sampleOf(spelling)}`),
    number: DIGITS,
  });
  const parts = { heads: [], rests: [], concepts: [], restConcepts: [] };
  /** The Han and kana that end a part or a list item (`listSeparator`). */
  const wide = new Set();
  const noteEnd = (form) => {
    const last = [...form.trim()].at(-1) ?? "";
    if (ENDS_IN_CJK.test(last)) wide.add(last);
  };
  /**
   * The forms of one entry whose spellings read a part: each the words
   * before its count that the language names once for neighbouring
   * concepts that start with them (`rules.lead`, #470), and the source of
   * the rest.
   */
  const add = (part, spellings, forms, lists) => {
    if (spellings.length === 0) return;
    for (const form of forms.map((text) => text.trim())) {
      noteEnd(form);
      const words = rules.lead(sampleOf(form));
      const lead = form.startsWith(words) ? words : "";
      parts[part].push({ lead, source: formSource(form.slice(lead.length), lists.text, DIGITS) });
    }
  };
  for (const { en, text } of patterns) {
    const spellings = en.split("|").map((spelling) => spelling.trim()).filter(countsOnly);
    if (spellings.length === 0) continue;
    const forms = text.split("|").map((form) => form.trim());
    add("heads", spellings.filter((spelling) => rules.head.test(sampleOf(spelling))), forms, bbLists);
    add("rests", spellings.filter((spelling) => rules.rest.test(sampleOf(spelling))), forms, bbLists);
    // The plugin reads a later concept with bb's capital again.
    const later = spellings.filter((spelling) => /^[A-Z]/.test(spelling)).map(lowerFirst);
    const lowered = forms.map((form) => rules.lowercase(form));
    add("concepts", later.filter((spelling) => rules.concept.test(sampleOf(spelling))), lowered, anyLists);
    add("restConcepts", later.filter((spelling) => rules.restConcept.test(sampleOf(spelling))), lowered, bbLists);
  }
  for (const { en, text } of rows) {
    const spellings = [];
    const forms = [];
    for (const spelling of en.split("|")) {
      const slots = slotsOf(spelling);
      const last = slots.length - 1;
      const slot = slots[last];
      if (slot?.kind !== "NODE" || !countsOnly(slot.text) || !rules.rest.test(sampleOf(slot.text))) continue;
      spellings.push(slot.text);
      for (const form of text.split("|")) {
        const translated = slotsOf(form)[last];
        if (translated?.kind === "NODE") forms.push(translated.text);
      }
    }
    add("rests", spellings, forms, bbLists);
  }
  const countless = dictionary[rules.countless];
  if (countless && countless !== rules.countless) {
    add("heads", [rules.countless], [countless], bbLists);
    add("concepts", [lowerFirst(rules.countless)], [rules.lowercase(countless)], anyLists);
    add("restConcepts", [lowerFirst(rules.countless)], [rules.lowercase(countless)], bbLists);
  }
  // A part may end in a {list}, whose items are a count template's forms.
  for (const { en, text } of patterns) {
    if ((en ?? "").split("|").some((spelling) => COUNT_ITEM.test(spelling.trim()))) text.split("|").forEach(noteEnd);
  }
  const anyOf = (forms) => [...new Set(forms)].map((form) => `(?:${form})`).join("|");
  /**
   * What a later part's rest goes on its predecessor's list after: "、"
   * after Han or kana, ", " after anything else, as src/patterns.ts
   * `listSeparatorAfter` reads the text so far. The predecessor ends in a
   * form's last letter or in a count's digit, so a lookbehind on the Han
   * and kana that end the forms tells them; the coverage regexes take no
   * `u` flag for `ENDS_IN_CJK` itself.
   */
  const narrowLetters = [...wide].filter((letter) => letter.length === 1).join("");
  const wideEnd = [...(narrowLetters.length > 0 ? [`[${narrowLetters}]`] : []), ...[...wide].filter((letter) => letter.length > 1)].join("|");
  // The separator first, then what it follows: the regex tells a text that has neither fast.
  const listSeparator = wideEnd.length === 0 ? ", " : `(?:、(?<=(?:${wideEnd})、)|, (?<!(?:${wideEnd}), ))`;
  /**
   * Parts as one source: a part with words before its count goes on with
   * the rest of each later part that starts with the same words, as items
   * of its list after `listSeparator` (src/patterns.ts `translateConcepts`),
   * the words named once («Выполнено: 1 команда, 1 инструмент»); the same
   * words as the language lowercases them in a later part. With `joined`,
   * only parts that take at least one such item: a summary whose later
   * concepts all went on the first one's list has no separator.
   */
  const partsSource = (own, later, joined = false) => {
    const plain = [];
    const byLead = new Map();
    for (const { lead, source } of own) {
      if (lead.length === 0) {
        if (!joined) plain.push(source);
      } else byLead.set(lead, [...(byLead.get(lead) ?? []), source]);
    }
    for (const [lead, forms] of byLead) {
      const words = rules.lowercase(lead);
      const items = later.filter((part) => part.lead.length > 0 && rules.lowercase(part.lead) === words).map((part) => part.source);
      if (items.length === 0 && joined) continue;
      const rest = items.length === 0 ? "" : `(?:${listSeparator}(?:${anyOf(items)}))${joined ? "+" : "*"}`;
      plain.push(`${escapeSource(lead)}(?:${anyOf(forms)})${rest}`);
    }
    return anyOf(plain);
  };
  const sources = [];
  for (const [firsts, laters] of [
    [parts.heads, parts.concepts],
    [parts.rests, parts.restConcepts],
  ]) {
    if (firsts.length === 0 || laters.length === 0) continue;
    const next = `${escapeSource(rules.separator)}(?:${partsSource(laters, laters)})`;
    const joined = partsSource(firsts, laters, true);
    sources.push(`^(?:${partsSource(firsts, laters)})(?:${next})+$`);
    if (joined.length > 0) sources.push(`^(?:${joined})(?:${next})*$`);
  }
  return sources;
}

/**
 * In the page: what the plugin writes for a work summary of several
 * concepts, by the plugin's own engine. `engine` is `{ patterns, rows }`,
 * the modules src/patterns.ts and src/rows.ts (tools/livecheck-engine.mjs
 * inlines them in the page), `locale` the language, `templates` and `rows`
 * its entries (src/dictionaries/<lang>.ts `patterns`, `rows`), `labels`
 * the exact entries a summary's concept without a count reads ("Updating
 * plan"), `exact` the keys of the dictionary's exact entries that may be
 * one (with ", "). Compiled as the translator compiles them (engine.ts),
 * they read bb's English as the plugin reads it: a summary is a
 * translation of its English only where it is what the plugin writes
 * there, as one node or as a group header's rest, by the templates or by
 * the row of the header's first concept, whatever bb's verb before it.
 * Where an exact entry has the English, the templates do not read it as
 * one node (translate.ts: the exact key wins); the entry is
 * `translationMatcher`'s, a row still reads it.
 *
 * Returns `(before, after)`: null where the plugin reads `before` as no
 * work summary, else whether `after` is the translation. Uses nothing
 * outside its arguments.
 */
export function summaryMatcher(engine, { locale, templates, rows = [], labels = {}, exact = [] }) {
  const translateLabel = (label) => labels[label] ?? null;
  const entries = new Set(exact);
  const matcher = engine.patterns.compilePatterns(locale, templates, { workSummaries: true });
  const rowRules = engine.rows.compileRows(locale, rows, {
    list: (value) => matcher.translateList(value),
    summaryTail: (key) => matcher.summaryTail(key, translateLabel),
  });
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  // The pieces before the last slot of every row whose last slot may take
  // a summary (bb's verb, "Explored"), where they are words alone: what
  // the row lays over a group's header, the rest after them. A fixed
  // slot's piece is not read.
  const leads = new Map();
  for (const { en } of rows) {
    for (const spelling of en.split("|")) {
      const slots = engine.rows.splitMarkers(spelling);
      if (slots === null || slots.length < 2 || slots[slots.length - 1].kind !== "NODE") continue;
      const words = slots.slice(0, -1).map((slot) => (slot.kind === "FIXED" ? "" : squeeze(slot.raw)));
      if (words.some((word, index) => slots[index].kind === "NODE" && (word.length === 0 || word.includes("{")))) continue;
      leads.set(JSON.stringify(words), words);
    }
  }
  /** What the plugin may write over `before`: as one node, and as the rest after each verb; null for no summary. */
  const translationsOf = (before) => {
    if (!matcher.isLongSummary(before)) return null;
    const texts = new Set();
    const one = entries.has(before) ? null : matcher.match(before, translateLabel)?.text;
    if (one) texts.add(one);
    for (const words of rowRules === null ? [] : leads.values()) {
      const pieces = [...words, before].map((text) => ({ text, locked: false }));
      const found = rowRules.match(pieces, words.length);
      const text = found?.texts[found.texts.length - 1];
      if (found && !found.pieceWise && found.start === 0 && typeof text === "string") texts.add(squeeze(text));
    }
    return texts;
  };
  // Some milliseconds per English (every row is tried), so once each.
  const known = new Map();
  return (before, after) => {
    let texts = known.get(before);
    if (texts === undefined) {
      texts = translationsOf(before);
      if (known.size >= 1024) known.clear();
      known.set(before, texts);
    }
    return texts === null ? null : texts.has(after);
  };
}

/**
 * In the page: what the plugin writes for a text it translates by the
 * place the text stands in (#452): a name hint's place (a plugin card's
 * tooltip "Install <plugin>", a skill's "Fork <skill>", a menu's "Open in
 * <editor>", a queued message's notice and wait, a warning's row) or a
 * place of the table of labels around one value (`LABEL_PLACES`), by the
 * plugin's own engine. `engine.names` is src/name-hints.ts,
 * `engine.queued` src/queued-status.ts and `engine.patterns`
 * src/patterns.ts (tools/livecheck-engine.mjs inlines them in the page),
 * `entries` the language's entries of every place (src/dictionaries/<lang>.ts
 * `nameHints`), compiled as src/engine.ts `nameHintsFor` compiles them;
 * `locale` and `templates` its templates, which translate a label's piece.
 *
 * The page knows neither the place nor its names: it knows bb's English
 * (`before`) and what replaced it (`after`). So each entry whose English
 * reads `before` (`readingsIn`) is tried with the names read from it, and
 * the entry's `translate` writes the translation forward, as the
 * translator does; `after` is the plugin's where that is exactly it. A
 * name stays as bb wrote it, but in the places that show a name in the
 * language's words (`SHOWN_NAME_PLACES`, a row of `LABEL_PLACES` with
 * `shown` for its own shapes), where it may be the name's exact entry
 * (translator.ts `bundledPluginName`), and in the places that show bb's
 * label so also a template's (`SHOWN_LABEL_PLACES`, `shownLabel`). An entry's `{label}`, bb's own label
 * after a name, is as bb wrote it in a place of the table and of a skill
 * (a badge's providers), and in a place of the code as written or piece by
 * piece by its exact entry or a template (translator.ts `labelValue`), in
 * a thread's link also bb's status of the row by its exact entry
 * (`threadStatusLabel`): the page cannot tell which hint it is, so any of
 * those counts. The places whose texts the plugin reads by code of its own
 * (name-hints.ts `TEXT_NAMES`) are read by that code only, where the page
 * has it: a warning's or an error's row (`readNotice`, `translateNotice`),
 * a queued message's countdown and a retry's status, translated part by
 * part (`translateCountdown`, `readRetryStatus`, `translateRetryStatus`,
 * with or without a retry cell that tells bb restarted); a queued
 * message's notice by its entries' shapes (queued-status.ts reads its kind
 * by its icon, which the page does not see). A timeline row's `title` of
 * one piece with bb's duration or status after it (#464), a `title` only,
 * is read by src/summary-status.ts as the translator reads it
 * (`onePieceRowHint`): the piece before bb's tail (`rowHintPieces`,
 * `rowHintTail`), the piece as its row reads it (translator.ts
 * `onePieceText`: the row's lead by its context entry, `leadWords`, the
 * entries of `timelineRow: lead`, else its exact entry, also without its
 * trailing mark, `punctuation`, its spaces squeezed, up to `scanLimit`
 * characters, translate.ts `scanLimit`; only where none reads it, a tool's
 * name after a lead of `VALUE_TOOL_LEAD` by the entries of `tool-row`
 * where bb shows no status, and the entries
 * of a warning's, an error's or a diagnostic event's row, never a
 * body's), the status
 * word by its context entry (`statusWords`, the entries of `markup:
 * timeline-row-status`, else its exact entry or a template), joined by
 * `translateRowHint`. A pull
 * request's labels and an update's hint, whose readers import other
 * modules, are not read; nor a switch bb words with a plugin's id, whose
 * name the plugin takes from the card's heading (translator.ts
 * `namePlace`). Two names side by side are read up to `MOST` ways of
 * splitting them.
 *
 * Returns `(lookup) => (before, after, rows = false)`: given
 * `lookup(english)`, the dictionary's own translation of an English text
 * or undefined (no context entry: those hold in their places only), a
 * function that returns null where nothing of the places reads `before`,
 * else whether `after` is what the plugin writes for it there; with
 * `rows` (a `title`: `true`, or the `title` as bb wrote it) also as a
 * row's hint with bb's tail. Uses nothing outside its arguments.
 */
export function nameHintMatcher(
  engine,
  { entries, locale = null, templates = [], statusWords = [], leadWords = [], punctuation = null, scanLimit = null },
) {
  const rules = entries.length === 0 ? null : engine.names.compileNameHints(entries);
  const { names: hints, queued, status: rowHints } = engine;
  // bb's status word after a row, and a row's lead, by its context entry:
  // the first one of the word, as the translator's lookup takes it.
  const firstOf = (words) => {
    const found = new Map();
    for (const { en, text } of words) if (!found.has(en)) found.set(en, text);
    return found;
  };
  const statusEntries = firstOf(statusWords);
  const leadEntries = firstOf(leadWords);
  // src/translate.ts TRAILING_PUNCTUATION; its mark after a value as summary-status.ts `trailingMark` writes it.
  const trailing = punctuation === null ? null : new RegExp(punctuation);
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const separator = engine.patterns.LABEL_SEPARATOR;
  // The places read by code of their own; a queued notice's reader is its entries' shapes.
  const ownCode = new Set([...hints.TEXT_NAMES].filter((place) => place !== "queued-notice"));
  // Where a name may show in the language's words: a place, or a row of the table for its own shapes.
  const shownIn = (place, en) =>
    hints.SHOWN_NAME_PLACES.has(place) ||
    hints.LABEL_PLACES.some((row) => row.place === place && row.shown !== undefined && row.shapes.includes(en));
  const tablePlace = (place) => hints.LABEL_PLACES.some((row) => row.place === place);
  const shapes = entries
    .filter(({ place }) => !ownCode.has(place))
    .map(({ en, place }) => ({
      en,
      place,
      shown: shownIn(place, en),
      // bb's own label shown by an entry or a template (translator.ts `shownLabel`).
      byTemplate: hints.SHOWN_LABEL_PLACES.has(place),
      label: en.includes("{label}"),
    }));
  const pieceMatcher = locale === null ? null : engine.patterns.compilePatterns(locale, templates);
  // Readings past these are the same names split otherwise (two names side by
  // side, a longer second name has more): a hint of such names is read up to here.
  const MOST = 256;
  /** The names `text` holds where `pattern`'s placeholders stand: none of a pattern without one. */
  const readings = (pattern, text) =>
    /\{[a-z][a-z0-9]*\}/.test(pattern) ? hints.readingsIn(pattern, text, [], MOST) : pattern === text ? [[]] : [];
  // The kinds of row a warning's or an error's message reads in (name-hints.ts `NoticeRow`, `NoticeBody`).
  const NOTICE_ROWS = [undefined, "warning", "error", "diagnostic", "warning-body", "operation-body", "setup-body"];
  // The rows whose title is their one piece (translator.ts `noticeRowOf`): not a body's.
  const ROW_NOTICES = ["warning", "error", "diagnostic"];
  /** Every way of taking one item of each list (`lists`), at most `most`. */
  const each = (lists, most = 64) => {
    let ways = [[]];
    for (const list of lists) {
      ways = ways.flatMap((way) => list.map((item) => [...way, item])).slice(0, most);
    }
    return ways;
  };
  return (lookup) => {
    const words = (hint, names) => rules.translate("queued-wait", hint, names);
    // A text by the templates, as the plugin's engine writes it (null where none reads it).
    const templateText = (text) => pieceMatcher?.match(text, (label) => lookup(label) ?? null)?.text ?? null;
    // translator.ts `labelValue`: each piece between bb's separators by its exact entry or a template, else as written.
    const labelValue = (value) =>
      value
        .split(separator)
        .map((piece) => lookup(piece) ?? templateText(piece) ?? piece)
        .join(separator);
    // translator.ts `threadStatusLabel`: bb's own status of a thread's row by its exact entry, any other as written.
    const threadStatus = (value) => (hints.THREAD_INDICATOR_LABELS.has(value) ? (lookup(value) ?? value) : value);
    const asWritten = (value) => value;
    const labelsOf = (place) =>
      tablePlace(place) || place === "skill"
        ? [asWritten]
        : place === "thread"
          ? [asWritten, labelValue, threadStatus]
          : [asWritten, labelValue];
    // bb's status word as a single row shows it (translator.ts `onePieceRowHint`): its context entry, else its exact entry or a template.
    const statusWord = (word) => statusEntries.get(word) ?? lookup(word) ?? templateText(word) ?? null;
    /**
     * What the places of the name hints' table write for `before`, in
     * turn (`writesOf`), only `only`'s where given; `null` for a reading of
     * a place that writes none there.
     */
    function* placeWrites(before, only = null) {
      for (const shape of shapes) {
        if (only !== null && shape.place !== only) continue;
        const read = readings(shape.en, before);
        if (read.length === 0) continue;
        yield null;
        const labels = shape.label ? labelsOf(shape.place) : [asWritten];
        for (const names of read) {
          const shownOf = (name) =>
            [...new Set([name, lookup(name) ?? name, ...(shape.byTemplate ? [templateText(name) ?? name] : [])])];
          const shownWays = shape.shown ? each(names.map(shownOf)) : [names];
          for (const shown of shownWays) {
            for (const label of labels) yield rules.translate(shape.place, before, names, shown, label);
          }
        }
      }
    }
    // A row's lead by its context entry, else its exact entry (translator.ts
    // `onePieceText`: `resolveValue` with the row's context).
    const leadText = (text) => leadEntries.get(text) ?? lookup(text) ?? null;
    /**
     * The one piece of a timeline row as the translator reads it there
     * (translator.ts `onePieceText`), every text it may write, in turn,
     * `tail` bb's after it (`rowHintTail`): the piece by the row's context
     * entry or its exact entry, else the same without its trailing mark and
     * the mark after it as `trailingMark` writes it, its spaces squeezed for
     * the lookup and kept at either end, up to `scanLimit` characters
     * (`resolveValue`); where none of these reads it, a tool's name by the
     * entries of `tool-row` (`toolRowName`: a lead of `VALUE_TOOL_LEAD`;
     * bb's own leads, "Running command", have entries of their own), in a
     * tool's row only, which shows no status; and a warning's, an error's
     * or a diagnostic event's row by the entries of `notice-row` for that
     * row, never a body's.
     */
    function* pieceWrites(piece, tail) {
      // translate.ts `EDGES`, without its backtracking over a long run of spaces.
      const core = piece.trim();
      const key = squeeze(core);
      if (key !== "" && (scanLimit === null || piece.length <= scanLimit)) {
        const before = piece.slice(0, piece.length - piece.trimStart().length);
        const after = piece.slice(piece.trimEnd().length);
        const exact = leadText(key);
        if (exact !== null) {
          yield `${before}${exact}${after}`;
          return;
        }
        const mark = trailing?.exec(key) ?? null;
        const base = mark === null ? null : leadText(mark[1]);
        if (base) {
          yield `${before}${base}${rowHints.trailingMark(base, mark[2])}${after}`;
          return;
        }
      }
      if (tail.status === null && hints.VALUE_TOOL_LEAD.test(piece)) yield* placeWrites(piece, "tool-row");
      for (const row of ROW_NOTICES) {
        const reading = hints.readNotice(entries, piece, row);
        if (reading !== null) yield hints.translateNotice(rules, entries, reading);
      }
    }
    /**
     * Every text the plugin may write for `before` in a place, in turn, and
     * `null` for a reading of a place that writes none there; nothing
     * where no place reads it. With `rows`, a `title`'s (`true`, or the
     * `title` as bb wrote it, its spaces kept), also as a timeline row's
     * hint of one piece with bb's tail after it (#464), its spaces
     * squeezed as the page compares texts.
     */
    function* writesOf(before, rows = false) {
      yield* placeWrites(before);
      // What the plugin reads by code of its own.
      for (const row of NOTICE_ROWS) {
        const reading = hints.readNotice(entries, before, row);
        if (reading !== null) yield hints.translateNotice(rules, entries, reading);
      }
      if (queued.countdownNumber(before.replace(/^· /, "")) !== null) yield queued.translateCountdown(before, words);
      for (const restarted of [null, true, false]) {
        const status = queued.readRetryStatus(before, restarted);
        if (status !== null) yield queued.translateRetryStatus(status, words);
      }
      // A timeline row's hint of one piece, bb's duration or status after it
      // in parentheses: summary-status.ts reads and joins it as the
      // translator does.
      const hint = typeof rows === "string" ? rows : before;
      if (!rows || !rowHints || !hint.endsWith(")")) return;
      for (const piece of rowHints.rowHintPieces(hint)) {
        const tail = rowHints.rowHintTail(hint, piece);
        if (tail === null) continue;
        yield null;
        const word = tail.status === null ? null : statusWord(tail.status);
        if (tail.status !== null && word === null) continue;
        const seen = new Set();
        for (const text of pieceWrites(piece, tail)) {
          if (text === null || seen.has(text)) continue;
          seen.add(text);
          const written = rowHints.translateRowHint(piece, tail, { piece: () => text, status: () => word });
          yield written === null ? null : squeeze(written);
        }
      }
    }
    const verdictOf = (before, after, rows) => {
      let verdict = null;
      for (const text of writesOf(before, rows)) {
        if (text === after) return true;
        verdict = false;
      }
      return verdict;
    };
    // Every entry is tried: once per English and what replaced it.
    const known = new Map();
    return (before, after, rows = false) => {
      if (rules === null) return null;
      const key = JSON.stringify([before, after, rows]);
      if (!known.has(key)) {
        if (known.size >= 1024) known.clear();
        known.set(key, verdictOf(before, after, rows));
      }
      return known.get(key);
    };
  };
}

/**
 * In the page: whether a text is a translation. `list` holds the dictionary
 * values, `punctuation` the source of TRAILING_PUNCTUATION (src/translate.ts),
 * `sources` the template regexes, a work summary's (`summarySources`)
 * among them. Same matching as the plugin: "Settings:" is "Settings" plus a
 * mark, "12 Projekte" comes from a template, «Изучено: 3 файла;
 * выполнено: 1 команда» from two, joined.
 */
export function translatedMatcher({ list, punctuation, sources }) {
  const set = new Set(list);
  const rule = new RegExp(punctuation);
  // After Chinese text the plugin carries the mark over full-width ("错误：").
  const wide = /^(.*?[^\s。：！？…])([。：！？…])$/;
  const patterns = sources.map((source) => new RegExp(source));
  return (text) => {
    if (set.has(text)) return true;
    const match = rule.exec(text);
    if (match && set.has(match[1])) return true;
    const wideMatch = wide.exec(text);
    if (wideMatch && set.has(wideMatch[1])) return true;
    return patterns.some((pattern) => pattern.test(text));
  };
}

/**
 * [English regex, translated regex] of every template, all plural forms
 * each; a `{list}` reads `lists` (`listSources`), by default from the count
 * templates among `patterns`.
 */
export function templatePairSources(patterns, lists = listSources(patterns)) {
  const anyForm = (sources) => sources.map((source) => `(?:${source})`).join("|");
  return patterns.map(({ en, text }) => [
    anyForm(templateSources([{ text: en }], lists.en)),
    anyForm(templateSources([{ text }], lists.text)),
  ]);
}

/**
 * In the page: whether the plugin turns the English `before` into `after`.
 * `entries` are the dictionary's [English, translation] pairs, context
 * entries included (a key may appear more than once). A dictionary
 * entry; an entry plus its trailing mark, kept or carried over full-width
 * after Chinese; or both sides of one template with the same numbers.
 * With `summary` (a `summaryMatcher`), bb's English that the engine reads
 * as a work summary of several concepts pairs only by it: the plugin's own
 * engine says what it writes there, and no template's pair stands in for
 * it. Without it such English goes to the template pairs like any other.
 * With `placed` (a `nameHintMatcher`), a text the plugin writes in a
 * place around the place's names (#452) pairs where the plugin's engine of
 * name hints writes it so, given the dictionary's own translations (the
 * first `own` of `entries`, before the context entries); a timeline row's
 * hint with bb's tail only where `attribute`, the fourth argument of what
 * it returns (`recordOriginals` gives it), is "title" (#464), read from the
 * fifth, the `title` as bb wrote it.
 */
export function translationMatcher({ entries, punctuation, templatePairs, summary = null, placed = null, own = entries.length }) {
  // One English key may have several translations: the exact entry and its
  // context entries (dict/<lang>/context.json).
  const dictionary = new Map();
  for (const [english, text] of entries) {
    const texts = dictionary.get(english);
    if (texts) texts.push(text);
    else dictionary.set(english, [text]);
  }
  const rule = new RegExp(punctuation);
  const pairs = templatePairs.map(([en, text]) => [new RegExp(en), new RegExp(text)]);
  const wide = { ".": "。", ":": "：", "!": "！", "?": "？", "...": "…", "…": "…" };
  // The same numbers, in any order: a translation may put the folder
  // before the query ("src/v2 内の「TODO42」").
  const numbers = (text) => (text.match(/\d+(?:[.,]\d+)*/g) ?? []).sort().join(" ");
  const entryOf = (before, after) => {
    if (dictionary.get(before)?.includes(after)) return true;
    const match = rule.exec(before);
    const bases = (match && dictionary.get(match[1])) || [];
    return bases.some((base) => after === base + match[2] || after === base + wide[match[2]]);
  };
  const templateOf = (before, after) =>
    numbers(before) === numbers(after) && pairs.some(([en, text]) => en.test(before) && text.test(after));
  // A place's names and labels in the language's words: an entry or a template.
  // The dictionary's own translation of a text: the first `own` entries are the dictionary's, then come the context entries'.
  const ownTexts = new Map(entries.slice(0, own).map(([english, text]) => [english, text]));
  const place = placed === null ? null : placed((english) => ownTexts.get(english));
  return (before, after, node = null, attribute = null, raw = null) => {
    if (entryOf(before, after)) return true;
    // A summary is read so or not at all: no other template reads it.
    const verdict = summary === null ? null : summary(before, after);
    if (verdict !== null) return verdict;
    // Out of its place a text of a place reads like any other; a row's
    // hint with bb's tail is a `title` only (#464), read as bb wrote it.
    if (place !== null && place(before, after, attribute === "title" ? (raw ?? true) : false) === true) return true;
    return templateOf(before, after);
  };
}

/**
 * In the page: the English text of every node the plugin translates, with
 * what the plugin wrote over it (`{ original, written }` per text node). The
 * clipped-label check puts the English back to measure it. A record holds
 * only while the node still shows that translation; the app writing other
 * text into the node ends it. `isTranslation` is a `translationMatcher`.
 *
 * With `attribute` ("placeholder") the same for that attribute of every
 * element, keyed by the element: the clipped-placeholder check measures
 * the English beside the translation (#336). A node that turns from one
 * translation of its English into another (a context entry that holds in
 * one place and not in the next) keeps its English. `isTranslation` gets
 * the English and the text, squeezed, the node, `attribute` and the
 * English as it was.
 */
export function recordOriginals(isTranslation, attribute = null) {
  const originals = new WeakMap();
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return originals;
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const type = attribute === null ? "characterData" : "attributes";
  // As Element's prototype has it: a form's named fields cover its own, and
  // a subclass may.
  const getAttribute = (node) => {
    let found = null;
    for (let proto = Object.getPrototypeOf(node); proto; proto = Object.getPrototypeOf(proto)) {
      found = Object.getOwnPropertyDescriptor(proto, "getAttribute")?.value ?? found;
    }
    return found.call(node, attribute);
  };
  const valueOf = attribute === null ? (node) => node.data : getAttribute;
  new MutationObserver((records) => {
    for (const record of records) {
      const node = record.target;
      if (record.type !== type || record.oldValue === null) continue;
      const value = valueOf(node);
      const before = squeeze(record.oldValue);
      const after = squeeze(value ?? "");
      if (value !== null && before === after) continue;
      const known = originals.get(node);
      if (value !== null && before && isTranslation(before, after, node, attribute, record.oldValue)) {
        originals.set(node, { original: record.oldValue, written: value });
      } else if (value !== null && known && isTranslation(squeeze(known.original), after, node, attribute, known.original)) {
        // Another translation of the same English: a context entry of
        // another place ("Clave" next to Save, "Clave de API" elsewhere).
        originals.set(node, { original: known.original, written: value });
      } else if (known?.written !== value) {
        originals.delete(node);
      }
    }
  }).observe(
    document,
    attribute === null
      ? { subtree: true, characterData: true, characterDataOldValue: true }
      : { subtree: true, attributes: true, attributeFilter: [attribute], attributeOldValue: true },
  );
  return originals;
}

/** The fields whose placeholder the clipped-placeholder check measures (#336). */
export const PLACEHOLDER_FIELDS = "input[placeholder], textarea[placeholder]";

/**
 * In the page: the room of the placeholder an input or a textarea shows, as
 * Chrome lays it out, in px: `width`, the placeholder's box (`::placeholder`;
 * less than the content box where Chrome puts a number's spin buttons or a
 * search's clear button), `height`, the field's content box, and
 * `placeholderHeight`, the placeholder's box as it wraps (a textarea), or
 * null. Where Chrome gives no size of `::placeholder` (not Chrome, the
 * unit tests: jsdom), the content box from `offsetWidth`: an input's
 * `clientWidth` leaves its padding out in Chrome, a textarea's does not.
 * Reads the DOM as its prototypes have it (named fields and forms cover
 * members). Uses nothing outside its arguments.
 */
export function placeholderBox(element) {
  // The window as the prototypes have it (`<form name="defaultView">`).
  const chain = [];
  for (let proto = Object.getPrototypeOf(element); proto; proto = Object.getPrototypeOf(proto)) chain.push(proto);
  const document = Object.getOwnPropertyDescriptor(chain[chain.length - 3], "ownerDocument").get.call(element);
  let view = null;
  for (let proto = Object.getPrototypeOf(document); proto && !view; proto = Object.getPrototypeOf(proto)) {
    view = Object.getOwnPropertyDescriptor(proto, "defaultView")?.get.call(document) ?? null;
  }
  const read = (prototype, name) => Object.getOwnPropertyDescriptor(prototype, name).get.call(element);
  const own = view.getComputedStyle(element);
  const pseudo = view.getComputedStyle(element, "::placeholder");
  const px = (value) => Number.parseFloat(value) || 0;
  const sized = (value) => (/^[\d.]+px$/.test(value ?? "") ? px(value) : null);
  const inner = (outer, sides) => outer - sides.reduce((sum, side) => sum + px(own[side]), 0);
  return {
    width:
      sized(pseudo?.width) ??
      inner(read(view.HTMLElement.prototype, "offsetWidth"), ["borderLeftWidth", "borderRightWidth", "paddingLeft", "paddingRight"]),
    height: inner(read(view.HTMLElement.prototype, "offsetHeight"), ["borderTopWidth", "borderBottomWidth", "paddingTop", "paddingBottom"]),
    placeholderHeight: read(view.Element.prototype, "localName") === "textarea" ? sized(pseudo?.height) : null,
  };
}

/**
 * In the page: whether the placeholder an input or a textarea shows is cut
 * in `box` (`placeholderBox` of the field). Null when it fits. With
 * `english`, bb's English placeholder, also null when that is cut as well
 * in `box` (bb's own layout; tools/livecheck.mjs `scan` measures it so only
 * where `inEnglishLayout` has no twin of the field, and else this on the
 * twin, with the English as its placeholder). Otherwise what was measured
 * of the translation, rounded: for an input the width of the placeholder's
 * box and the width the placeholder needs on its one line (`width`,
 * `needed`, in px); for a textarea the lines its content box holds and the
 * lines the placeholder takes (`rows`, `lines`), or, where it does not
 * wrap and only a line is too wide, `width` and `needed` of its widest line.
 *
 * An input's text is measured with the placeholder's font (`::placeholder`,
 * else the field's) on a canvas, so nothing in the page changes; one pixel
 * is rounding, as in `isClipped`. A textarea lays its placeholder out as
 * its `::placeholder` style says (`white-space`; Chrome's `wrap="off"` is a
 * `white-space: pre`): spaces and line breaks kept or collapsed, wrapped
 * or one line per line break. Its lines are Chrome's (`placeholderHeight`);
 * without them the canvas wraps the text at spaces and line breaks and
 * breaks a word wider than the box where it no longer fits
 * (`overflow-wrap: break-word`; so is text without spaces, such as
 * Chinese), wrapping as soon as a line is wider than the box.
 * `measure(text, style)` stands in for the canvas (the unit tests: jsdom
 * has none). Uses nothing outside its arguments.
 */
export function clippedPlaceholder(element, box, english = null, measure = null) {
  // The window and document as the prototypes have them (`<form name="defaultView">`).
  const chain = [];
  for (let proto = Object.getPrototypeOf(element); proto; proto = Object.getPrototypeOf(proto)) chain.push(proto);
  const document = Object.getOwnPropertyDescriptor(chain[chain.length - 3], "ownerDocument").get.call(element);
  let view = null;
  for (let proto = Object.getPrototypeOf(document); proto && !view; proto = Object.getPrototypeOf(proto)) {
    view = Object.getOwnPropertyDescriptor(proto, "defaultView")?.get.call(document) ?? null;
  }
  const own = view.getComputedStyle(element);
  const pseudo = view.getComputedStyle(element, "::placeholder");
  const style = pseudo?.fontSize ? pseudo : own;
  const px = (value) => Number.parseFloat(value) || 0;
  let width = measure;
  if (width === null) {
    const context = view.Document.prototype.createElement.call(document, "canvas").getContext("2d");
    const spacing = (value) => (!value || value === "normal" ? "0px" : value);
    width = (text, font) => {
      context.font = `${font.fontStyle} ${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      context.letterSpacing = spacing(font.letterSpacing);
      context.wordSpacing = spacing(font.wordSpacing);
      return context.measureText(text).width;
    };
  }
  const transform = style.textTransform;
  const shown = (text) =>
    transform === "uppercase" ? text.toUpperCase() : transform === "lowercase" ? text.toLowerCase() : text;
  const text = shown(view.Element.prototype.getAttribute.call(element, "placeholder") ?? "");
  const englishText = english === null ? null : shown(english);
  if (Object.getOwnPropertyDescriptor(view.Element.prototype, "localName").get.call(element) !== "textarea") {
    const fits = (value) => width(value, style) <= box.width + 1;
    if (fits(text)) return null;
    if (englishText !== null && !fits(englishText)) return null;
    return { width: Math.round(box.width), needed: Math.ceil(width(text, style)) };
  }
  const property = (name) => pseudo?.[name] || own[name] || "";
  const lineHeight = px(property("lineHeight")) || 1.2 * px(style.fontSize);
  // A word wider than the box breaks only where the style lets it.
  const breaks = /break-word|anywhere/.test(property("overflowWrap")) || /break-all/.test(property("wordBreak"));
  const space = property("whiteSpace");
  const wraps = (property("textWrapMode") || (/^(pre|nowrap)$/.test(space) ? "nowrap" : "wrap")) !== "nowrap";
  const collapse =
    property("whiteSpaceCollapse") ||
    (/^(normal|nowrap)$/.test(space) ? "collapse" : space === "pre-line" ? "preserve-breaks" : "preserve");
  // CSS white space (not a no-break space); a tab as wide as `tab-size` spaces.
  const tab = " ".repeat(Number.parseInt(property("tabSize"), 10) || 8);
  const laid = (value) =>
    collapse === "collapse"
      ? value.replace(/[ \t\n\r\f]+/g, " ")
      : collapse === "preserve-breaks"
        ? value.replace(/[ \t\r\f]+/g, " ")
        : value.replace(/\t/g, tab);
  // Whether the last `wrapped` left a word sticking out of the box.
  let overflows = false;
  // The lines `value` takes in `room` px, as the canvas wraps them.
  const wrapped = (value, room) => {
    overflows = false;
    // Chrome lays text out in 1/64 px.
    const fits = (line) => width(line, style) <= room + 1 / 64;
    let lines = 0;
    for (const paragraph of value.split("\n")) {
      lines += 1;
      let line = "";
      for (const word of paragraph.match(/\S+\s*|\s+/g) ?? []) {
        const next = line + word;
        if (fits(next.trimEnd())) {
          line = next;
          continue;
        }
        if (line) lines += 1;
        // On a line of its own, broken where it does not fit (between
        // Chinese or Japanese characters always); the next word goes on
        // after its last piece. Unbroken, it sticks out of the box.
        if (!breaks && !/[\u3000-\u9fff\uac00-\ud7af\uf900-\ufaff]/.test(word)) {
          if (!fits(word.trimEnd())) overflows = true;
          line = word;
          continue;
        }
        let piece = "";
        for (const char of word.trimEnd()) {
          if (piece && !fits(piece + char)) {
            lines += 1;
            piece = char;
          } else {
            piece += char;
          }
        }
        line = piece + word.slice(word.trimEnd().length);
      }
    }
    return lines * lineHeight;
  };
  // The widest line, or where it wraps, the widest unbroken word.
  const widest = (value) =>
    Math.max(...laid(value).split(wraps ? /[ \t\n\r\f]+/ : "\n").map((line) => width(line, style)));
  const tall = (value, chrome) => chrome ?? (wraps ? wrapped(laid(value), box.width) : laid(value).split("\n").length * lineHeight);
  const wide = (value) => {
    if (!wraps) return widest(value) > box.width + 1;
    wrapped(laid(value), box.width);
    return overflows && widest(value) > box.width + 1;
  };
  const needed = tall(text, box.placeholderHeight);
  const over = needed > box.height + 1;
  if (!over && !wide(text)) return null;
  if (englishText !== null && (tall(englishText, null) > box.height + 1 || wide(englishText))) return null;
  if (!over) return { width: Math.round(box.width), needed: Math.ceil(widest(text)) };
  const rows = Math.max(1, Math.floor((box.height + 1) / lineHeight));
  return { rows, lines: Math.max(rows + 1, Math.round(needed / lineHeight)) };
}

/**
 * In the page: `measure(twin, element)` of each element of `list`, on its
 * twin in a copy of the page around it in bb's English layout, as a Map;
 * an element without a twin is left out. A translated button beside a
 * field takes the room its English placeholder had, so the
 * clipped-placeholder check measures the English there (#336), with the
 * twin's own font (a container query may size it otherwise); so does the
 * clipped-label check measure a label's English (#356): never in the
 * page's own nodes, whose every change the plugin's observer sees.
 *
 * The copy is of the element's root, its ancestor right in the body, built
 * node by node in a document of its own (elements made by tag, not cloned:
 * nothing of a custom element's registry or `is` value comes along), with
 * bb's English in every text the plugin translated (`textOriginal(node)`,
 * else undefined) and in every placeholder of `fields` (a selector) it
 * translated (`placeholderOriginal(field)`). It is laid out in a second
 * `<body>` with the body's attributes and width (so rules for the body and
 * its children hold), in a box out of the flow put first in `<html>`, at
 * the root's width where the body lays its children out side by side,
 * measured and taken away in one synchronous step. The page's body, which
 * the plugin and bb watch, stays as it was: nothing in it changes, it stays
 * the last child of `<html>` and its only `<body>`, and the box takes no
 * room beside it and adds none to the page's (`overflow: clip`). A rule
 * that looks at the whole page could still see the copy for that step: one
 * for the body's index among `<html>`'s children (`body:nth-child(2)`), or
 * one on `<html>` that looks into it (`:root:has(…)`), where the copy's
 * state (no focus) differs from the page's. bb 0.52's CSS has none: each
 * of its `:has()` rules is anchored on an element of bb's own, and no
 * rule picks the body by its place (#367).
 *
 * It is built for bb's own pages, not for markup made to break it, and the
 * English layout is an approximation: translated attributes other than
 * placeholders (`aria-label`, `title`, shown by CSS `attr()`) stay
 * translated, rules that match the root by its place among its siblings
 * or the body as a child of `<html>` (`html > body`) do not match the
 * copy, and an element in an open modal dialog, a popover or a fullscreen
 * element (the top layer, laid out apart) has no twin.
 *
 * The copy keeps the page's state and code out of the page: its radio
 * buttons get names of their own (in the page's groups they would uncheck
 * the page's), its fields the values, checks and selections of the page's,
 * no `form` attribute, no `autofocus`, no inline event handlers (`on…`), no
 * scripts (empty templates), no text in a `<style>` (the page's own
 * applies), no stylesheet links, no external SVG references, no legacy
 * `background` images, no `<meta http-equiv>` or `<base>`, and an image, a
 * frame, an embedded object, a video, an audio player, a select's
 * `<selectedcontent>`, an element with code of its own (a name defined as
 * a custom element, a prototype that is not its tag's: a built-in it
 * customizes) and an element with an open shadow root become empty boxes
 * of their size; nothing of these is read but their box. An element in one
 * of these, a root that is one, or a body that is one has no twin. Of
 * such an element in content the page skips now (`content-visibility`)
 * nothing is read: reading its box would make Chrome lay out what the
 * page skipped. The copy loads nothing
 * the page did not (#367, tested): Chrome reuses an image the page loaded,
 * even one not to be stored, and nothing the page skipped is read. A closed shadow root of a plain element is not seen, and
 * `id`s are there twice for that step, in which nothing of the page runs
 * to look one up (a form of the copy has none: the page's fields with
 * `form="…"` keep theirs). The DOM
 * is read from the prototypes (a form's named fields
 * cover its members, `<input name="localName">`), only the HTML members of
 * HTML elements. Uses nothing outside its arguments.
 */
export function inEnglishLayout(list, { textOriginal, placeholderOriginal, measure, fields }) {
  const results = new Map();
  if (!list.length) return results;
  // The window and document as the prototypes have them (`<form name="defaultView">`).
  const chain = [];
  for (let proto = Object.getPrototypeOf(list[0]); proto; proto = Object.getPrototypeOf(proto)) chain.push(proto);
  const document = Object.getOwnPropertyDescriptor(chain[chain.length - 3], "ownerDocument").get.call(list[0]);
  let view = null;
  for (let proto = Object.getPrototypeOf(document); proto && !view; proto = Object.getPrototypeOf(proto)) {
    view = Object.getOwnPropertyDescriptor(proto, "defaultView")?.get.call(document) ?? null;
  }
  const member = (prototype, name) => {
    const own = Object.getOwnPropertyDescriptor(prototype, name);
    return own.get ? (node) => own.get.call(node) : (node, ...args) => own.value.apply(node, args);
  };
  const setter = (prototype, name) => {
    const own = Object.getOwnPropertyDescriptor(prototype, name);
    return (node, value) => own.set.call(node, value);
  };
  const { Node, CharacterData, Element, HTMLElement, HTMLInputElement, HTMLTextAreaElement, HTMLSelectElement, HTMLOptionElement } =
    view;
  const body = member(view.Document.prototype, "body")(document);
  const html = member(view.Document.prototype, "documentElement")(document);
  const inert = member(view.Document.prototype, "implementation")(document).createHTMLDocument("");
  if (!body || !html) return results;
  // Whether the browser renders the element now: not where its content is
  // skipped (`content-visibility: hidden`, or `auto` out of sight), as
  // `checkVisibility` tells it without laying anything skipped out (Chrome;
  // jsdom has none and lays nothing out).
  const checks = typeof Element.prototype.checkVisibility === "function" ? member(Element.prototype, "checkVisibility") : null;
  const rendered = (node) => checks === null || checks(node, { contentVisibilityAuto: true });
  const nodeTypeOf = member(Node.prototype, "nodeType");
  const parentOf = member(Node.prototype, "parentElement");
  const firstChildOf = member(Node.prototype, "firstChild");
  const nextSiblingOf = member(Node.prototype, "nextSibling");
  const appendChild = member(Node.prototype, "appendChild");
  const dataOf = member(CharacterData.prototype, "data");
  const localNameOf = member(Element.prototype, "localName");
  const namespaceOf = member(Element.prototype, "namespaceURI");
  const prefixOf = member(Element.prototype, "prefix");
  const attributesOf = member(Element.prototype, "attributes");
  const attributeCount = member(view.NamedNodeMap.prototype, "length");
  const attributeAt = member(view.NamedNodeMap.prototype, "item");
  const attributeOf = member(Element.prototype, "getAttribute");
  const setAttribute = member(Element.prototype, "setAttribute");
  const setAttributeNS = member(Element.prototype, "setAttributeNS");
  const prepend = member(Element.prototype, "prepend");
  const remove = member(Element.prototype, "remove");
  const matches = member(Element.prototype, "matches");
  const contains = member(Node.prototype, "contains");
  const shadowOf = member(Element.prototype, "shadowRoot");
  const rectOf = member(Element.prototype, "getBoundingClientRect");
  const offsetWidthOf = member(HTMLElement.prototype, "offsetWidth");
  const offsetHeightOf = member(HTMLElement.prototype, "offsetHeight");
  const typeOf = member(HTMLInputElement.prototype, "type");
  const inputValueOf = member(HTMLInputElement.prototype, "value");
  const setInputValue = setter(HTMLInputElement.prototype, "value");
  const checkedOf = member(HTMLInputElement.prototype, "checked");
  const setChecked = setter(HTMLInputElement.prototype, "checked");
  const textareaValueOf = member(HTMLTextAreaElement.prototype, "value");
  const setTextareaValue = setter(HTMLTextAreaElement.prototype, "value");
  const multipleOf = member(HTMLSelectElement.prototype, "multiple");
  const selectedIndexOf = member(HTMLSelectElement.prototype, "selectedIndex");
  const setSelectedIndex = setter(HTMLSelectElement.prototype, "selectedIndex");
  const optionsOf = member(HTMLSelectElement.prototype, "options");
  const selectedOf = member(HTMLOptionElement.prototype, "selected");
  const setSelected = setter(HTMLOptionElement.prototype, "selected");
  const HTML = "http://www.w3.org/1999/xhtml";
  const SVG = "http://www.w3.org/2000/svg";
  const is = (node, selector) => {
    try {
      return matches(node, selector);
    } catch {
      // A selector this browser does not know (jsdom: `:modal`).
      return false;
    }
  };
  const apart = (node) => is(node, ":modal") || is(node, ":popover-open") || is(node, ":fullscreen");
  const rootOf = (field) => {
    if (apart(field)) return null;
    let node = field;
    for (let parent = parentOf(node); parent; node = parent, parent = parentOf(node)) {
      if (apart(parent)) return null;
      if (parent === body) return node;
    }
    return null;
  };
  // An element of `node`'s tag in the copy's document, plain: made there,
  // no definition of a custom element applies. Null where none can be.
  const plain = (node) => {
    const name = localNameOf(node);
    const namespace = namespaceOf(node);
    const prefix = prefixOf(node);
    try {
      return inert.createElementNS(namespace, prefix ? `${prefix}:${name}` : name);
    } catch {
      // A name the HTML parser allows and createElementNS does not (`xml:widget`).
      try {
        return namespace === HTML ? inert.createElement(name) : null;
      } catch {
        return null;
      }
    }
  };
  const prototypes = new Map();
  // Code of its own, or a shadow root a copy would not show: a name defined
  // as a custom element, a prototype that is not its tag's (a custom
  // element, a built-in it customizes), an open shadow root.
  const coded = (node) => {
    const name = localNameOf(node);
    const defined = (value) => Boolean(value && value.includes("-") && view.customElements?.get(value));
    if (defined(name) || defined(attributeOf(node, "is")) || shadowOf(node) !== null) return true;
    const key = `${namespaceOf(node)} ${prefixOf(node)} ${name}`;
    if (!prototypes.has(key)) {
      const made = plain(node);
      prototypes.set(key, made && Object.getPrototypeOf(made));
    }
    return Object.getPrototypeOf(node) !== prototypes.get(key);
  };
  const LOADS = ["img", "video", "audio", "iframe", "frame", "object", "embed", "fencedframe", "portal", "selectedcontent"];
  const KEPT = [
    "display", "position", "top", "right", "bottom", "left", "float", "clear", "vertical-align",
    "margin-top", "margin-right", "margin-bottom", "margin-left", "align-self", "justify-self", "order",
    "flex-grow", "flex-shrink", "flex-basis", "grid-row-start", "grid-row-end", "grid-column-start", "grid-column-end",
  ];
  const sizeOf = (node) =>
    namespaceOf(node) === HTML
      ? { width: offsetWidthOf(node), height: offsetHeightOf(node) }
      : { width: rectOf(node).width, height: rectOf(node).height };
  // An empty box of the size of what loads or runs code. Of nothing the
  // page does not render now (in content `content-visibility` skips: bb's
  // file diffs in a timeline, out of sight) is anything read: its size or
  // style would make Chrome lay out what the page skipped, and load what
  // it holds (#367); it lays out nothing there either.
  const standFor = (node) => {
    if (!rendered(node)) {
      const stand = inert.createElement("span");
      setAttribute(stand, "style", "display:inline-block;width:0;height:0");
      return stand;
    }
    const style = view.getComputedStyle(node);
    const { width, height } = sizeOf(node);
    const stand = inert.createElement("span");
    const kept = KEPT.map((property) => `${property}:${style.getPropertyValue(property)}`).join(";");
    setAttribute(
      stand,
      "style",
      `${kept};${style.display === "inline" ? "display:inline-block;" : ""}box-sizing:border-box;` +
        `width:${width}px;height:${height}px`,
    );
    return stand;
  };
  // The attributes of `node` on `twin` but what would load or run.
  const copyAttributes = (node, twin, kept = () => true) => {
    const attributes = attributesOf(node);
    for (let index = 0; index < attributeCount(attributes); index += 1) {
      const attribute = attributeAt(attributes, index);
      const { name, namespaceURI, value } = attribute;
      if (/^on/i.test(name) || name === "autofocus" || name === "form" || name === "background" || !kept(name, value)) continue;
      try {
        setAttributeNS(twin, namespaceURI, name, value);
      } catch {
        // A name with a colon and no namespace, as the HTML parser makes it (`xml:lang`).
        try {
          setAttribute(twin, name, value);
        } catch {
          // Left out.
        }
      }
    }
  };
  const dropped = (name, namespace) => {
    if (namespace === SVG) return (attribute, value) => !/^(xlink:)?href$/.test(attribute) || value.startsWith("#");
    if (namespace !== HTML) return () => true;
    if (name === "link") return (attribute) => attribute !== "href" && attribute !== "imagesrcset";
    if (name === "meta") return (attribute) => attribute !== "http-equiv";
    if (name === "base") return (attribute) => attribute !== "href";
    // A field of the page with `form="…"` would belong to the copy's form,
    // first in the document, for the moment.
    if (name === "form") return (attribute) => attribute !== "id";
    return () => true;
  };
  if (coded(body) || coded(html)) return results;
  const roots = new Map();
  for (const element of list) {
    const root = rootOf(element);
    if (root && !coded(root)) roots.set(root, (roots.get(root) ?? new Set()).add(element));
  }
  const token = Math.random().toString(36).slice(2);
  const displayOf = (node) => view.getComputedStyle(node).display;
  const sideBySide = !["block", "flow-root", "list-item"].includes(displayOf(body));
  const htmlBlock = ["block", "flow-root", "list-item"].includes(displayOf(html));
  for (const [root, measured] of roots) {
    const twins = new Map();
    const controls = [];
    // The twin of an element: an empty box, an empty template for a
    // script, or a plain element of its tag with its attributes; whether
    // its children are copied too.
    const twinOf = (node) => {
      const name = localNameOf(node);
      const namespace = namespaceOf(node);
      // Nothing of an element with code of its own is read but its box.
      if (coded(node) || (namespace === HTML && (LOADS.includes(name) || (name === "input" && typeOf(node) === "image")))) {
        return [standFor(node), false, true];
      }
      if (name === "script") return [inert.createElement("template"), false];
      const twin = plain(node);
      if (!twin) return [standFor(node), false, true];
      copyAttributes(node, twin, dropped(name, namespace));
      // The page's own style applies to the copy (an SVG one too); a second
      // one would load its imports again and come later in the cascade.
      if (name === "style") return [twin, false];
      if (namespace !== HTML) return [twin, true];
      // An HTML element only: nothing else's HTML members are read.
      if (measured.has(node)) twins.set(node, twin);
      if (is(node, fields)) {
        const original = placeholderOriginal(node);
        if (original !== undefined) setAttribute(twin, "placeholder", original);
      }
      if (name === "input" || name === "textarea" || name === "select") controls.push([node, twin, name]);
      return [twin, true];
    };
    const [copy, , standing] = twinOf(root);
    if (standing) continue;
    const pending = [[root, copy]];
    while (pending.length) {
      const [node, twin] = pending.pop();
      for (let child = firstChildOf(node); child; child = nextSiblingOf(child)) {
        const type = nodeTypeOf(child);
        if (type === 3) {
          appendChild(twin, inert.createTextNode(textOriginal(child) ?? dataOf(child)));
        } else if (type === 1) {
          const [made, descend] = twinOf(child);
          appendChild(twin, made);
          if (descend) pending.push([child, made]);
        }
      }
    }
    // The fields' state, once their children are in, where the copy's
    // differs (a submit's `value` set would be an attribute, its label).
    for (const [node, twin, name] of controls) {
      if (name === "input") {
        const type = typeOf(node);
        if (type !== "file" && inputValueOf(twin) !== inputValueOf(node)) setInputValue(twin, inputValueOf(node));
        if (checkedOf(twin) !== checkedOf(node)) setChecked(twin, checkedOf(node));
        if (type === "radio" && attributeOf(node, "name")) setAttribute(twin, "name", `${attributeOf(node, "name")} ${token}`);
      } else if (name === "textarea") {
        if (textareaValueOf(twin) !== textareaValueOf(node)) setTextareaValue(twin, textareaValueOf(node));
      } else if (!multipleOf(node)) {
        if (selectedIndexOf(twin) !== selectedIndexOf(node)) setSelectedIndex(twin, selectedIndexOf(node));
      } else {
        const options = [...optionsOf(node)];
        const copied = [...optionsOf(twin)];
        if (options.length !== copied.length) continue;
        options.forEach((option, at) => {
          if (selectedOf(copied[at]) !== selectedOf(option)) setSelected(copied[at], selectedOf(option));
        });
      }
    }
    const style = view.getComputedStyle(root);
    if (sideBySide && !["absolute", "fixed"].includes(style.position) && style.display !== "contents") {
      const own = attributeOf(copy, "style");
      const width = style.transform === "none" ? rectOf(root).width : sizeOf(root).width;
      setAttribute(
        copy,
        "style",
        `${own ? `${own};` : ""}width:${width}px !important;min-width:0 !important;max-width:none !important;` +
          "box-sizing:border-box !important;flex:none !important",
      );
    }
    // A second body with the page's attributes and width (its height too
    // where `<html>` lays it out otherwise than as a block), in a box out
    // of the flow first in `<html>`: the page's body stays its last child
    // and its only body, and keeps its room. `document.body` stays the
    // page's.
    const second = inert.createElement("body");
    copyAttributes(body, second);
    const own = attributeOf(second, "style");
    setAttribute(
      second,
      "style",
      `${own ? `${own};` : ""}width:${offsetWidthOf(body)}px !important;min-width:0 !important;max-width:none !important;` +
        (htmlBlock ? "" : `height:${offsetHeightOf(body)}px !important;min-height:0 !important;max-height:none !important;`) +
        "box-sizing:border-box !important",
    );
    const sides = view.getComputedStyle(html);
    const inner = (outer, edges) =>
      outer - edges.reduce((sum, edge) => sum + (Number.parseFloat(sides.getPropertyValue(edge)) || 0), 0);
    const box = inert.createElement("div");
    setAttribute(
      box,
      "style",
      "display:block !important;position:absolute !important;top:0 !important;left:0 !important;" +
        `width:${inner(offsetWidthOf(html), ["border-left-width", "border-right-width", "padding-left", "padding-right"])}px !important;` +
        `height:${inner(offsetHeightOf(html), ["border-top-width", "border-bottom-width", "padding-top", "padding-bottom"])}px !important;` +
        "margin:0 !important;padding:0 !important;border:0 !important;transform:none !important;overflow:clip !important",
    );
    appendChild(second, copy);
    appendChild(box, second);
    try {
      prepend(html, box);
      for (const element of measured) if (twins.has(element)) results.set(element, measure(twins.get(element), element));
    } finally {
      remove(box);
    }
  }
  return results;
}

/**
 * Whether `pathname` is a thread's screen (`/threads/<id>`,
 * `/projects/<id>/threads/<id>`, read as bb's router reads it: decoded,
 * literals in any case, src/titles.ts `segmentsOf`): its window title is
 * the thread's title, a name a person gave, which no title entry may reach
 * (#106).
 */
export function threadScreen(pathname) {
  const parts = pathname
    .replace(/\/+$/, "")
    .replace(/^\/+/, "")
    .split("/")
    .map((part) => {
      try {
        return decodeURIComponent(part).toLowerCase();
      } catch {
        return part.toLowerCase();
      }
    });
  return parts[0] === "threads" || (parts[0] === "projects" && parts[2] === "threads");
}

/**
 * In the page: every window title the page had, oldest first, each with
 * the address it was seen at (`{ title, pathname, search }`, the last
 * `limit` of them): a new entry for a new title or a new address (the
 * Navigation API's `currententrychange`, where the browser has it). bb
 * writes the title, then the plugin writes its translation in the same
 * turn (src/title-translator.ts); both changes land here, as
 * `document.title` reads them. Installed before the page's own code, so
 * it sees bb's first title too.
 */
export function recordTitles(limit = 20) {
  const history = [];
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return history;
  let last = null;
  const note = () => {
    const where = document.location ?? null;
    const entry = { title: document.title, pathname: where?.pathname ?? "", search: where?.search ?? "" };
    const key = JSON.stringify(entry);
    if (key === last) return;
    last = key;
    history.push(entry);
    if (history.length > limit) history.shift();
  };
  new MutationObserver(note).observe(document, { subtree: true, childList: true, characterData: true });
  // A new address with the title as it was, before the plugin decides it
  // again there (src/title-translator.ts listens to the same event, later).
  const navigation = globalThis.navigation;
  if (navigation && typeof navigation.addEventListener === "function") navigation.addEventListener("currententrychange", note);
  note();
  return history;
}

/**
 * A language's window title entries (`titles`, dict/<lang>/titles.json as
 * src/dictionaries/<lang>.ts exports them), compiled as src/engine.ts
 * `titlesFor` compiles them: `compileTitles` of src/titles.ts with each
 * template compiled by src/patterns.ts `compilePatterns` and
 * `TITLE_PATTERN_OPTIONS`, a `{label}` an exact key of `dictionary`. The
 * names of third-party plugins that the plugin learns from its server are
 * not known here; the check's throwaway bb has none a dictionary
 * translates. Null for a language without entries.
 */
export function titleRules({ locale, titles, dictionary, compileTitles, compilePatterns, options }) {
  return compileTitles(
    titles,
    (entry) => compilePatterns(locale, [entry], options),
    undefined,
    (label) => {
      const key = label.replace(/\s+/g, " ").trim();
      return Object.prototype.hasOwnProperty.call(dictionary, key) ? dictionary[key] : null;
    },
  );
}

/**
 * What the check makes of the window title of a screen (#110), from the
 * page's titles (`recordTitles`), the title and address the window has now
 * (`now`, `{ title, pathname, search }`: an address that changed while the
 * title stayed is in no entry of the history) and the language's title
 * entries (`rules`, `compileTitles` of src/titles.ts; null for a language
 * without any):
 *
 * - `{ state: "thread", title, english }` on a thread's screen
 *   (`threadScreen`): the thread's title, not scored. `thread`, the
 *   thread's title where the check knows it, must be what is shown, an
 *   empty title too; `trap` says it is not (a translated thread title, a
 *   title left from another screen, #106);
 * - `{ state: "translated", title, english }`: the plugin's translation of
 *   what bb wrote right before, for this address, as its entries give it,
 *   or bb's title that an entry keeps as it is (where a language's word
 *   reads like the English: `english` is the title then);
 * - `{ state: "english", title, covered }`: bb's English title, where
 *   `english(title)` (`countsAsEnglish`) says it is English; `covered`
 *   whether an entry holds for it here (then the plugin should have
 *   translated it), else no entry covers its shape;
 * - `{ state: "kept", title }`: as bb wrote it, and no English to count;
 * - null: no title.
 */
export function titleVerdict(history, rules, english, thread = null, now = null) {
  const entries = [...history];
  const last = entries.at(-1);
  const moved = (entry) =>
    !entry || entry.title !== now.title || entry.pathname !== now.pathname || (entry.search ?? "") !== (now.search ?? "");
  if (now && moved(last)) entries.push(now);
  const shown = entries.at(-1);
  if (!shown) return null;
  const where = { pathname: shown.pathname, search: shown.search ?? "" };
  if (threadScreen(where.pathname)) {
    const verdict = { state: "thread", title: shown.title, english: thread ?? shown.title };
    return thread !== null && shown.title !== thread ? { ...verdict, trap: true } : verdict;
  }
  if (!shown.title) return null;
  // The plugin's last translation that is still shown: an English title
  // right before it at its address, whose translation it was there. The
  // plugin keeps a translation across an address that translates it the
  // same and writes nothing (src/title-translator.ts).
  let confirmed = null;
  for (let index = entries.length - 1; index >= 1 && confirmed === null; index -= 1) {
    const written = entries[index];
    const before = entries[index - 1];
    if (written.title !== shown.title) break;
    const at = { pathname: written.pathname, search: written.search ?? "" };
    const sameAddress = before.pathname === at.pathname && (before.search ?? "") === at.search;
    if (sameAddress && before.title !== written.title && rules?.translate(before.title, at) === written.title) confirmed = before.title;
  }
  if (confirmed !== null && rules?.translate(confirmed, where) === shown.title) {
    return { state: "translated", title: shown.title, english: confirmed };
  }
  const translation = rules?.translate(shown.title, where) ?? null;
  if (translation === shown.title) return { state: "translated", title: shown.title, english: shown.title };
  if (!english(shown.title)) return { state: "kept", title: shown.title };
  return { state: "english", title: shown.title, covered: translation !== null && translation !== shown.title };
}

/** The plugin's own id: its description is translated on purpose, and scored. */
export const OWN_PLUGIN_ID = "i18n";

/**
 * The descriptions of third-party plugins on the check's bb (#391), from
 * `bb plugin list --json` (`installed`) and `bb plugin search "" --json`
 * (`catalog`, every entry), each as bb prints it: a list, or an object
 * that holds one.
 * `thirdPartyDescriptions` is src/plugin-names.ts's, the plugin's own rule
 * of what is bb's and what is a third party's. The plugin's own
 * description is left out: its dictionaries translate it on purpose. So is
 * one of bb's strings (`bbStrings`, normalized): bb's own label of the same
 * words still counts.
 */
export function thirdPartyTexts(installed, catalog, thirdPartyDescriptions, bbStrings = new Set()) {
  const listOf = (value, key) => (Array.isArray(value) ? value : Array.isArray(value?.[key]) ? value[key] : []);
  const plugins = listOf(installed, "plugins").filter((plugin) => plugin?.id !== OWN_PLUGIN_ID);
  const entries = listOf(catalog, "results")
    .filter((entry) => entry !== null && typeof entry === "object")
    .map((entry) => ({ ...entry, pluginId: entry.pluginId ?? entry.id }))
    .filter((entry) => entry.pluginId !== OWN_PLUGIN_ID);
  return thirdPartyDescriptions(plugins, entries, bbStrings);
}

/**
 * The page's list of third-party descriptions (`thirdPartyTexts`), which
 * `scanPage` does not score: their authors' words, shown as written in
 * every language, whatever the catalog lists that day.
 */
export const thirdPartyScript = (texts) => `window.__livecheckThirdParty = new Set(${JSON.stringify(texts)});`;

/**
 * The entries of the dictionaries (`{ <code>: { <English>: <translation> } }`)
 * whose English is a third-party plugin's description (`texts`) and none of
 * bb's own strings (`bbStrings`, dict/source/bb-app.jsonl): an entry that
 * came back (#391). `[{ code, text }]`, sorted.
 */
export function strayDescriptions(dictionaries, texts, bbStrings) {
  const strays = [];
  for (const [code, dictionary] of Object.entries(dictionaries)) {
    for (const text of texts) {
      if (Object.prototype.hasOwnProperty.call(dictionary, text) && !bbStrings.has(text)) strays.push({ code, text });
    }
  }
  return strays.sort((a, b) => (a.code === b.code ? (a.text < b.text ? -1 : 1) : a.code < b.code ? -1 : 1));
}

/**
 * In the page: whether a visible text that is not a translation counts as an
 * English string left. Translations may be one character ("关", "是");
 * English needs two letters. Paths and lowercase tokens (ids, versions) do not
 * count.
 */
export function countsAsEnglish(text) {
  if (text.length < 2) return false;
  if (!/[A-Za-z]{2}/.test(text)) return false;
  if (/[/\\]/.test(text)) return false;
  if (/^[a-z0-9.+-]+$/.test(text)) return false;
  return true;
}

/**
 * In the page: whether a label is clipped, from its element's box and
 * computed style. Wider content clips when the element does not let it show
 * (overflow other than visible) or cuts it with an ellipsis; taller content
 * clips when the element neither shows nor scrolls it. One pixel is rounding.
 */
export function isClipped({ clientWidth, scrollWidth, clientHeight, scrollHeight, overflowX, textOverflow, overflowY }) {
  // A label the user can scroll to the end (overflow-x: auto or scroll) is not cut.
  const clippedX = scrollWidth > clientWidth + 1 && (["hidden", "clip"].includes(overflowX) || textOverflow === "ellipsis");
  const clippedY = scrollHeight > clientHeight + 1 && !["visible", "auto", "scroll"].includes(overflowY);
  return clippedX || clippedY;
}

/**
 * In the page: what the report says of a label that `clipped` (`isClipped`)
 * finds clipped, from the same box: its width and the width its text needs
 * (`width`, `needed`), and where its height cuts it, a line clamp (#382),
 * also its height and the height its text needs (`height`,
 * `neededHeight`) and whether its width cuts it too (`widthCut`). A label
 * cut by a line clamp is as wide as its text, so its widths alone read
 * "461px, needs 461px"; one that scrolls sideways is wider than its box,
 * but not cut there.
 */
export function clipSize(box, clipped) {
  const size = { width: box.clientWidth, needed: box.scrollWidth };
  // Clipped with its width out of the question: its height cuts it.
  if (!clipped({ ...box, scrollWidth: box.clientWidth })) return size;
  const widthCut = clipped({ ...box, scrollHeight: box.clientHeight });
  return { ...size, height: box.clientHeight, neededHeight: box.scrollHeight, widthCut };
}

/**
 * What the page takes to tell the name of a usage location (#443): the
 * selectors of the places a picker of one shows it (src/translate.ts
 * `USAGE_PICKER_BUTTON_NAME_SELECTOR`, `USAGE_SOURCE_BUTTON_NAME_SELECTOR`,
 * `USAGE_PICKER_ITEM_NAME_SELECTOR`), and bb's labels of those pickers in
 * English and as the language writes them, which tell a name there as the
 * translator tells it (`usageLocationShown` of src/translator.ts):
 * `machine`, the text around the name in the usage panel's button's
 * `aria-label` ("Usage machine: <name>", the language's entry of place
 * `usage-machine` in `nameHints`); `sources`, the `aria-label` of
 * Settings → Usage's button ("Usage source"); `menus`, what labels either
 * menu (also "Usage machine", a phone's drawer's heading "Usage source").
 */
export function usageNameInputs({ dictionary, nameHints = [], selectors }) {
  const machine = [["Usage machine: ", ""]];
  for (const { en, text, place } of nameHints) {
    if (place !== "usage-machine" || en !== "Usage machine: {name}" || !text.includes("{name}")) continue;
    const [before, after] = text.split("{name}");
    machine.push([before, after]);
  }
  const words = (en) => [en, ...(dictionary[en] && dictionary[en] !== en ? [dictionary[en]] : [])];
  return { ...selectors, machine, sources: words("Usage source"), menus: [...words("Usage source"), ...words("Usage machine")] };
}

/**
 * In the page: whether `element` shows the name of a usage location (#443),
 * a machine's or a usage source's (an Account Pooler's own label, else the
 * plugin's name), which the plugin keeps as bb wrote it (#217) and the
 * check does not score, as it does not score a person's names: by the
 * inputs of `usageNameInputs`, the usage panel's button whose
 * `aria-label` is "Usage machine: <the name it shows>" (in English or the
 * language's words; its "Usage" while it shows none is bb's), Settings →
 * Usage's button labelled "Usage source", and an item of a menu either
 * labels. Read through the prototypes (#361).
 */
export function usageNameMatcher({ button, panel, source, item, machine, sources, menus }) {
  const element = Element.prototype;
  const matches = (node, selector) => element.matches.call(node, selector);
  const closest = (node, selector) => element.closest.call(node, selector);
  const attribute = (node, name) => element.getAttribute.call(node, name);
  const parentOf = Object.getOwnPropertyDescriptor(Node.prototype, "parentElement").get;
  const textOf = Object.getOwnPropertyDescriptor(Node.prototype, "textContent").get;
  const byId = Document.prototype.getElementById;
  const squeeze = (node) => textOf.call(node).replace(/\s+/g, " ").trim();
  const machineLabel = (label, name) => machine.some(([before, after]) => label === `${before}${name}${after}`);
  return (node) => {
    if (matches(node, button)) {
      // The name exactly as bb wrote it, as the plugin compares it
      // (`usagePanelMachine` of src/translator.ts).
      const picker = closest(node, panel);
      const name = textOf.call(node);
      return picker !== null && name.trim().length > 0 && textOf.call(picker) === name && machineLabel(attribute(picker, "aria-label"), name);
    }
    if (matches(node, source)) {
      const picker = parentOf.call(node);
      return picker !== null && sources.includes(attribute(picker, "aria-label"));
    }
    if (!matches(node, item)) return false;
    const menu = closest(node, '[role="menu"][aria-labelledby],[role="dialog"][aria-labelledby]');
    const ids = (menu === null ? "" : attribute(menu, "aria-labelledby") ?? "").split(/\s+/).filter(Boolean);
    return ids.some((id) => {
      const label = byId.call(document, id);
      if (label === null || element.contains.call(label, node)) return false;
      const name = attribute(label, "aria-label") ?? squeeze(label);
      return (
        menus.includes(name) ||
        machine.some(([before, after]) => name.length > before.length + after.length && name.startsWith(before) && name.endsWith(after))
      );
    });
  };
}

/** A usage text of a template (a number or a name in it), not an exact text ("now"). */
const USAGE_TEMPLATE = /\{(?:n|name)\d*\}/;

/**
 * What the page takes of a language's entries for the texts of the usage
 * panel's window buttons (#206; `usageWindow` of src/dictionaries/<lang>.ts,
 * #193): for the short name and the time left (`kinds`: `{ name: { texts,
 * selector }, left: … }`, the English forms of src/usage-panel.ts
 * `USAGE_NAME_TEXTS` and `USAGE_LEFT_TEXTS` and the selectors of their
 * spans, src/translate.ts `USAGE_WINDOW_NAME_SELECTOR` and
 * `USAGE_WINDOW_LEFT_SELECTOR`), the translations as a list and template
 * sources, held only in that span, as the plugin holds them ("5h" is a
 * thread's age elsewhere); and their English and translations, the pairs
 * of the templates and the exact texts, by which the page records the
 * English of a text the plugin changed, also only in that span.
 */
export function usageInputs(entries, kinds) {
  const spans = [];
  for (const { texts, selector } of Object.values(kinds)) {
    const own = entries.filter(({ en }) => texts.includes(en));
    const templates = own.filter(({ en }) => USAGE_TEMPLATE.test(en));
    const words = own.filter(({ en }) => !USAGE_TEMPLATE.test(en));
    spans.push({
      selector,
      list: words.flatMap(({ text }) => text.split("|")),
      sources: templateSources(templates),
      pairs: templatePairSources(templates),
      exact: words.flatMap(({ en, text }) => text.split("|").map((form) => [en, form])),
    });
  }
  return spans;
}

/**
 * What `pageScript` takes for one language, from its dictionary module
 * (src/dictionaries/<lang>.ts: `dictionary`, its default export, and
 * `context`, `patterns`, `rows`): the dictionary values and pairs, context
 * entries included where they translate; the template regexes of its
 * templates, row slots (`rowSlotEntries`) and approval card lines
 * (`approvalLineEntries`), a `{list}` with its count templates
 * (`listSources`); and its work summaries (`summarySources`, with
 * `rules`, `workSummaryRules(locale)` of src/patterns.ts, and `summary`
 * for `summaryMatcher`: `engine`, the source of the plugin's engine
 * (tools/livecheck-engine.mjs `engineSource`), with what it reads,
 * `locale` among them). `punctuation` is the source of
 * TRAILING_PUNCTUATION (src/translate.ts), `scanLimit` its `scanLimit` of
 * the dictionary, the longest text the translator looks up (a timeline
 * row's piece, #464; none where not given). Without `engine`,
 * summary-specific pairing is disabled: a summary pairs with its English
 * only where a template's pair reads both ("Ran {name}"). `nameHints`:
 * the language's entries of every place (src/dictionaries/<lang>.ts
 * `nameHints`), which the plugin's own engine reads in the page
 * (`names` for `nameHintMatcher`, with `engine` too, #452): a text it
 * writes in a place pairs with its English, so its English is recorded,
 * and it counts as translated where the page saw it written over bb's
 * English (`scanPage`). `githubListTime`: the short times of the GitHub
 * plugin's column "Updated" (src/dictionaries/<lang>.ts `githubListTime`,
 * #254, #255), read like templates, so such a time ("12 ч") counts as
 * translated and its English can be put back. `layoutPieces`: the row
 * pieces the plugin empties or writes as a value alone
 * (`rowLayoutEntries`), whose English only the clipped-label check's copy
 * takes. `usage`: the texts of the usage panel's window buttons
 * (`usageInputs`), translated only in their spans (`window.__i18nUsage`).
 */
export function pageInputs({
  dictionary,
  context = [],
  patterns = [],
  rows = [],
  nameHints = [],
  githubListTime = [],
  punctuation,
  scanLimit = null,
  rules,
  locale,
  engine = null,
  protection = null,
  dom = null,
  usage = null,
  usageNames = null,
}) {
  // Translations of dict/<lang>/context.json count as translations too; an
  // entry that keeps its label English in one place does not, or that label
  // would count as translated everywhere.
  const contextEntries = context.filter(({ en, text }) => text !== en).map(({ en, text }) => [en, text]);
  // A piece of a row (dict/<lang>/rows.json) reads one slot of its entry.
  const slots = rowSlotEntries(rows);
  // A detail line of the approval card keeps a value of any length.
  const lines = approvalLineEntries(patterns);
  // A {list} takes the counts of the language's templates, as the plugin does.
  const lists = listSources(patterns);
  // A work summary of several concepts, translated concept by concept and
  // joined as the language joins them: one node, or a group header's rest.
  const summaries = summarySources({ patterns, rows, dictionary, rules });
  // bb's English of it is read by the plugin's own engine, where no exact
  // entry has it.
  const countless = dictionary[rules.countless];
  const exact = Object.keys(dictionary).filter((key) => key.includes(", ") && dictionary[key]);
  return {
    list: [...new Set([...Object.values(dictionary), ...contextEntries.map(([, text]) => text)])].filter(Boolean),
    punctuation,
    sources: [...templateSources([...patterns, ...slots, ...lines, ...githubListTime], lists.text), ...summaries],
    entries: [...Object.entries(dictionary), ...contextEntries].filter(([english, text]) => text && text !== english),
    // How many of `entries` are the dictionary's own, before the context entries'.
    own: Object.entries(dictionary).filter(([english, text]) => text && text !== english).length,
    templatePairs: templatePairSources([...patterns, ...slots, ...lines, ...githubListTime], lists),
    usage,
    usageNames,
    summary:
      engine === null
        ? null
        : { engine, locale, templates: patterns, rows, labels: countless ? { [rules.countless]: countless } : {}, exact },
    names:
      engine === null
        ? null
        : {
            engine,
            entries: nameHints.map(({ en, text, place }) => ({ en, text, place })),
            locale,
            templates: patterns,
            // bb's status word after a timeline row, by its context entries (#464), one that keeps the English too.
            statusWords: context
              .filter(({ condition, value }) => condition === "markup" && value === "timeline-row-status")
              .map(({ en, text }) => ({ en, text })),
            // A timeline row's lead by its context entries, as a row's one piece reads (review of #467).
            leadWords: context
              .filter(({ condition, value }) => condition === "timelineRow" && value === "lead")
              .map(({ en, text }) => ({ en, text })),
            punctuation,
            scanLimit,
          },
    layoutPieces: rowLayoutEntries(rows),
    protection,
    dom,
  };
}

/**
 * The page's side of the live check's `scan` (tools/livecheck.mjs): counts
 * translated and English text nodes, finds clipped translations and cut
 * placeholders, in the elements of `scope` (a selector) or the whole body.
 * Runs in the page (`page.evaluate`), after `pageScript`.
 *
 * It reads the page as the prototypes have it (#361): a scan's root or any
 * element in it may be a form, whose named fields cover its members
 * (`<input name="querySelectorAll">`). The plugin's own reads of the DOM
 * (src/dom.ts, `window.__i18nDom`) for what they have, the prototypes' for
 * the layout's members (`member`); the protected areas the plugin's way
 * (`window.__i18nProtected`, src/queued-status.ts on src/dom.ts too).
 */
export function scanPage([userContentSelector, translateNo, translateYes, unclipped, scope, fields, hintProtected]) {
  // What the check does not score: the plugin's protected subtrees (bb's
  // status in a queued message's row is not one, #352), the
  // names a person gave (a thread's title: the check's own threads are
  // titled in English), and where the nearest valid `translate` attribute
  // says "no", as the translator reads it (a `translate="yes"` inside is
  // scored again).
  const off = new RegExp(translateNo, "i");
  const on = new RegExp(translateYes, "i");
  const dom = window.__i18nDom;
  // The layout's members as the prototypes have them, which src/dom.ts
  // has not: a form's named fields cover its own, and so may a subclass.
  const member = (prototype, name) => {
    const own = Object.getOwnPropertyDescriptor(prototype, name);
    return own.get ? (node) => own.get.call(node) : (node, ...args) => own.value.apply(node, args);
  };
  const translationOff = (element) => {
    let current = dom.closest(element, "[translate]");
    while (current) {
      const value = dom.attribute(current, "translate") ?? "";
      if (off.test(value)) return true;
      if (on.test(value)) return false;
      const parent = dom.parent(current);
      current = parent ? dom.closest(parent, "[translate]") : null;
    }
    return false;
  };
  // Nor what an agent or its provider wrote into the cards it waits on
  // where bb repeats it, on a thread's screen and in a dialog
  // (livecheck-dialogs.mjs markAgentText): its words, in whatever
  // language it likes, are no label of bb's.
  // Nor the name of a usage location, where a picker's label of bb's says
  // it is one (#443), as the translator keeps it.
  const unscored = (element) =>
    window.__i18nProtected(element) ||
    dom.closest(element, userContentSelector) !== null ||
    translationOff(element) ||
    Boolean(window.__i18nUsageName?.(element));
  const agent = window.__livecheckAgentText;
  const thirdParty = window.__livecheckThirdParty;
  const body = member(Document.prototype, "body")(document);
  const roots = scope ? [...member(Document.prototype, "querySelectorAll")(document, scope)] : [body];
  const rectsOf = member(Element.prototype, "getClientRects");
  const visible = member(Element.prototype, "checkVisibility");
  // An HTML element's only: an SVG's or MathML's has none (`undefined`, as
  // the element itself says), and the getter refuses it.
  const offsetParent = member(HTMLElement.prototype, "offsetParent");
  const offsetParentOf = (element) => (element instanceof HTMLElement ? offsetParent(element) : undefined);
  const shown = scope
    ? (element) => rectsOf(element).length > 0 && visible(element, { visibilityProperty: true })
    : (element) => Boolean(offsetParentOf(element)) || dom.tagName(element) === "BODY";
  // A text of a usage window's button, translated in its span (#206).
  const usageText = (parent, text) =>
    Boolean(window.__i18nUsage?.some(({ selector, translated }) => dom.matches(parent, selector) && translated(text)));
  // bb's English of a text the plugin translated, while the text shows
  // what the plugin wrote over it (`recordOriginals`).
  const originalOf = (textNode) => {
    const record = window.__i18nOriginals.get(textNode);
    return record && record.written === textNode.data ? record.original : undefined;
  };
  const left = [];
  let translated = 0;
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || agent?.has(node) || unscored(parent)) continue;
      if (!shown(parent)) continue;
      const text = node.data.replace(/\s+/g, " ").trim();
      // A third-party plugin's description, its author's words as written
      // (#391, `thirdPartyTexts`): neither translated nor English left.
      if (thirdParty?.has(text)) continue;
      // A translation, or what the plugin wrote over bb's English as its
      // translation there: the plugin's own engine says so for a text of a
      // place, which no list holds ("Install «<plugin>»", #452).
      if (window.__i18nTranslated(text) || usageText(parent, text) || originalOf(node) !== undefined) {
        translated += 1;
        continue;
      }
      if (window.__i18nEnglish(text)) left.push(text);
    }
  }
  const clientWidthOf = member(Element.prototype, "clientWidth");
  const scrollWidthOf = member(Element.prototype, "scrollWidth");
  const clientHeightOf = member(Element.prototype, "clientHeight");
  const scrollHeightOf = member(Element.prototype, "scrollHeight");
  const clipBox = (element, style) => ({
    clientWidth: clientWidthOf(element),
    scrollWidth: scrollWidthOf(element),
    clientHeight: clientHeightOf(element),
    scrollHeight: scrollHeightOf(element),
    overflowX: style.overflowX,
    textOverflow: style.textOverflow,
    overflowY: style.overflowY,
  });
  const clippedBox = (element, style) => window.__i18nClipped(clipBox(element, style));
  // The labels cut with the translation, measured with bb's English below:
  // `{ element, text, size, nested }`, `size` with the translation.
  const cutLabels = [];
  const elements = scope
    ? roots.flatMap((root) => [root, ...dom.querySelectorAll(root, "*")])
    : [...dom.querySelectorAll(body, "*")];
  // The elements with a translation of their own that is clipped, whether
  // or not bb's English fits: the label of whatever holds them is theirs.
  const cutOwn = [];
  // The elements without one that may cut a label in their children (#72).
  const holders = [];
  for (const element of elements) {
    // Collapsed or visually hidden labels (a sidebar folded to icons) are not clipped.
    if (element === body || !shown(element) || clientWidthOf(element) < 4) continue;
    if (unscored(element)) continue;
    if (unclipped && dom.closest(element, unclipped)) continue;
    // An agent's words are no label of bb's, in either layout (`markAgentText`).
    const nodes = [...dom.childNodes(element)].filter((child) => dom.isText(child) && child.data.trim() && !agent?.has(child));
    const own = nodes
      .map((child) => child.data.trim())
      .join(" ")
      .trim();
    if (!own || nodes.every((child) => originalOf(child) === undefined)) {
      holders.push(element);
      continue;
    }
    const style = getComputedStyle(element);
    const box = clipBox(element, style);
    if (!window.__i18nClipped(box)) continue;
    cutOwn.push(element);
    cutLabels.push({ element, text: own, size: window.__i18nClipSize(box), nested: false });
  }
  // Labels whose words sit in child elements (#72): the element that cuts
  // them has no translation of its own, and the child that holds it does
  // not overflow (`<p class="line-clamp-2"><span>…</span></p>`, an inline
  // span in a `truncate` button). Only small labels: at most NESTED_TEXTS
  // texts inside that the counts above count (shown, not an agent's), one
  // of them a translation of ours, and of at most NESTED_WALK texts in all:
  // a layout container that clips a whole list is no label. Nor is one
  // that holds a person's name, a text under translate="no" or a label bb
  // cuts by design (`unclipped`). Deepest first; an element whose
  // translations of ours all lie in elements inside it that were measured
  // already (a clipped label of its own, or one found here) is not measured
  // again. The same rule: counted where bb's English fits. Reported apart
  // from the clipped labels (`nested`).
  const NESTED_TEXTS = 3;
  const NESTED_WALK = 40;
  const measured = [...cutOwn];
  // In an element measured before that lies inside `element`: an ancestor
  // measured by its own box is no measure of what holds a narrower box.
  const measuredIn = (element, node) =>
    measured.some((inner) => inner !== element && dom.contains(element, inner) && dom.contains(inner, node));
  for (let index = holders.length - 1; index >= 0; index -= 1) {
    const element = holders[index];
    const texts = [];
    let walked = 0;
    let label = true;
    const inner = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let textNode;
    while (label && (textNode = inner.nextNode())) {
      if (!textNode.data.trim()) continue;
      walked += 1;
      const parent = textNode.parentElement;
      if (walked > NESTED_WALK || !parent) label = false;
      // Hidden, or an agent's words: no part of the label, as in the counts.
      else if (!shown(parent) || agent?.has(textNode)) continue;
      else if (unscored(parent) || (unclipped && dom.closest(parent, unclipped))) label = false;
      else if (texts.push(textNode) > NESTED_TEXTS) label = false;
    }
    if (!label || !texts.length) continue;
    const ours = texts.filter((node) => originalOf(node) !== undefined);
    if (!ours.length) continue;
    const style = getComputedStyle(element);
    const box = clipBox(element, style);
    if (!window.__i18nClipped(box) || ours.every((node) => measuredIn(element, node))) continue;
    measured.push(element);
    const text = texts.map((node) => node.data.replace(/\s+/g, " ").trim()).join(" ");
    cutLabels.push({ element, text, size: window.__i18nClipSize(box), nested: true });
  }
  // The placeholders the plugin translated, of the fields that show them
  // (empty and rendered), cut where the English was not (#336).
  const placeholders = [];
  const squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const recorded = (field) => {
    const record = window.__i18nPlaceholderOriginals.get(field);
    return record && record.written === dom.attribute(field, "placeholder") ? record.original : undefined;
  };
  const cut = [];
  // Only HTML ones: an `<input>` in an `<svg>` is none.
  const namespaceOf = member(Element.prototype, "namespaceURI");
  const fieldsIn = (root) =>
    [...(dom.matches(root, fields) ? [root] : []), ...dom.querySelectorAll(root, fields)].filter(
      (field) => namespaceOf(field) === "http://www.w3.org/1999/xhtml",
    );
  const boxOf = member(Element.prototype, "getBoundingClientRect");
  // Out of the window in a fixed box: a closed drawer moved off screen.
  const offScreen = (field) => {
    const box = boxOf(field);
    if (box.right > 0 && box.bottom > 0 && box.left < innerWidth && box.top < innerHeight) return false;
    for (let node = field; node; node = dom.parent(node)) if (getComputedStyle(node).position === "fixed") return true;
    return false;
  };
  const widthOf = member(HTMLElement.prototype, "offsetWidth");
  for (const root of roots) {
    for (const field of fieldsIn(root)) {
      // Rendered, by the same test with a scope and without: a fixed field
      // has no `offsetParent`.
      if (!dom.matches(field, ":placeholder-shown") || !rectsOf(field).length || widthOf(field) < 4) continue;
      if (!visible(field, { visibilityProperty: true, opacityProperty: true })) continue;
      // Put away by bb (the phone's closed drawers), as `coveringOverlay` has it.
      if (dom.closest(field, '[inert], [aria-hidden="true"], [data-state="closed"]') || offScreen(field)) continue;
      // A hint is protected as the plugin protects hints: an input's own
      // text is protected, its placeholder is not.
      if (dom.closest(field, hintProtected) || dom.closest(field, userContentSelector) || translationOff(field)) continue;
      if (unclipped && dom.closest(field, unclipped)) continue;
      const english = recorded(field);
      if (english === undefined) continue;
      const box = window.__i18nPlaceholderBox(field);
      const measured = window.__i18nClippedPlaceholder(field, box);
      if (measured) cut.push({ field, english, box, measured });
    }
  }
  // bb's English of a row's piece the plugin emptied or wrote as a value
  // alone, and of a space between pieces it emptied: for the copy only.
  const layoutOriginalOf = (textNode) => {
    const record = window.__i18nLayoutOriginals?.get(textNode);
    return record && record.written === textNode.data ? record.original : undefined;
  };
  // bb's English of each cut label and placeholder, measured on its twin
  // in a copy of the page's part around it in bb's English layout
  // (`inEnglishLayout`, in a second body), one copy for both: never in the
  // page's own nodes, which the plugin would forget (its observer sees every
  // change, and a restored translation is bb's text for it then, #356).
  // Every text the plugin translated is English there, also the translated
  // pieces beside a cut one, whose width gives it its room (a timeline
  // group's verb beside the rest, #383), with the pieces it emptied or
  // wrote as a value alone (`rowLayoutEntries`); an agent's words stay as they show
  // in either layout. A cut label counts where bb's English fits its twin;
  // without a twin (the top layer, inside an element with code of its own)
  // its translation counts. A cut placeholder counts where bb's English
  // fits its twin, else, without one, where it fits the field.
  const fieldsCut = new Set(cut.map(({ field }) => field));
  const fitsInEnglish =
    cutLabels.length || cut.length
      ? window.__i18nInEnglish([...cutLabels.map(({ element }) => element), ...fieldsCut], {
          textOriginal: (node) => (agent?.has(node) ? undefined : (originalOf(node) ?? layoutOriginalOf(node))),
          placeholderOriginal: recorded,
          measure: (twin, element) =>
            fieldsCut.has(element)
              ? window.__i18nClippedPlaceholder(twin, window.__i18nPlaceholderBox(twin)) === null
              : !clippedBox(twin, getComputedStyle(twin)),
          fields,
        })
      : new Map();
  const clipped = [];
  const nested = [];
  for (const { element, text, size, nested: inChild } of cutLabels) {
    if (fitsInEnglish.get(element) ?? true) (inChild ? nested : clipped).push({ text, ...size });
  }
  for (const { field, english, box, measured } of cut) {
    const fits = fitsInEnglish.has(field)
      ? fitsInEnglish.get(field)
      : window.__i18nClippedPlaceholder(field, box, english) !== null;
    if (fits) {
      placeholders.push({ text: squeeze(dom.attribute(field, "placeholder")), english: squeeze(english), ...measured });
    }
  }
  return { left, translated, clipped, nested, placeholders };
}

/**
 * The init script of every checked page: `window.__i18nTranslated`,
 * `window.__i18nEnglish`, `window.__i18nClipped`, `window.__i18nClipSize`,
 * `window.__i18nEngine` (the plugin's engine, tools/livecheck-engine.mjs;
 * null without `summary` and `names`), `window.__i18nSummary`
 * (null without `summary`), `window.__i18nNames` (null without `names`,
 * #452), `window.__i18nTranslation`,
 * `window.__i18nOriginals`, `window.__i18nPlaceholderOriginals`,
 * `window.__i18nTitleOriginals` (the `title`s the plugin translated),
 * `window.__i18nLayoutOriginals` (`recordLayoutOriginals`),
 * `window.__i18nPlaceholderBox`, `window.__i18nInEnglish` and
 * `window.__i18nClippedPlaceholder` from the functions above; and
 * `window.__i18nProtected` (null without `protection`), whether a text
 * right inside an element is in a protected area as the plugin reads it
 * (src/translator.ts `inProtectedArea`): `protection.source` is
 * src/queued-status.ts (tools/livecheck-engine.mjs `queuedSource`),
 * `protection.areas` its `ProtectedAreas` (src/translate.ts
 * `PROTECTED_SELECTOR` and `PROTECTED_BESIDES_QUEUED_ROW`); and
 * `window.__i18nDom` (null without `dom`), the exports of src/dom.ts
 * (tools/livecheck-engine.mjs `domSource`): the DOM as the prototypes
 * have it, which `scanPage` reads (#361); `window.__i18nTitles`, the
 * window titles the page had (`recordTitles`, #110); and
 * `window.__i18nUsage` (null without `usage`), the texts of the usage
 * panel's window buttons by their spans (`usageInputs`, #206); and
 * `window.__i18nUsageName` (null without `usageNames`), whether an element
 * shows a usage location's name (`usageNameMatcher`, #443).
 */
export function pageScript({
  list,
  punctuation,
  sources,
  entries = [],
  own = null,
  templatePairs = [],
  summary = null,
  names = null,
  layoutPieces = [],
  protection = null,
  dom = null,
  usage = null,
  usageNames = null,
}) {
  // The plugin's engine, run once for the summaries and the places alike.
  const engine = summary?.engine ?? names?.engine ?? null;
  const reads = summary && {
    locale: summary.locale,
    templates: summary.templates,
    rows: summary.rows,
    labels: summary.labels,
    exact: summary.exact,
  };
  return [
    `window.__i18nTranslated = (${translatedMatcher})(${JSON.stringify({ list, punctuation, sources })});`,
    `window.__i18nEnglish = (${countsAsEnglish});`,
    `window.__i18nClipped = (${isClipped});`,
    `window.__i18nClipSize = (box) => (${clipSize})(box, window.__i18nClipped);`,
    `window.__i18nEngine = ${engine === null ? "null" : `(${engine})()`};`,
    summary === null
      ? "window.__i18nSummary = null;"
      : `window.__i18nSummary = (${summaryMatcher})(window.__i18nEngine, ${JSON.stringify(reads)});`,
    // The texts of a place (#452), by the plugin's engine of name hints.
    names === null
      ? "window.__i18nNames = null;"
      : `window.__i18nNames = (${nameHintMatcher})(window.__i18nEngine, ${JSON.stringify({ entries: names.entries, locale: names.locale ?? null, templates: names.templates ?? [], statusWords: names.statusWords ?? [], leadWords: names.leadWords ?? [], punctuation: names.punctuation ?? null, scanLimit: names.scanLimit ?? null })});`,
    `window.__i18nTranslation = (${translationMatcher})(Object.assign(${JSON.stringify({ entries, punctuation, templatePairs, own: own ?? entries.length })}, { summary: window.__i18nSummary, placed: window.__i18nNames }));`,
    // A text of a usage window's button is a translation of its English only in its span (#206).
    usage === null
      ? `window.__i18nOriginals = (${recordOriginals})(window.__i18nTranslation);`
      : `window.__i18nOriginals = (${recordOriginals})(((spans, translation) => (before, after, node) => translation(before, after) || spans.some(({ selector, translated }) => { const parent = node?.parentElement; return Boolean(parent) && Element.prototype.matches.call(parent, selector) && translated(before, after); }))(${JSON.stringify(usage)}.map(({ selector, exact, pairs }) => ({ selector, translated: (${translationMatcher})({ entries: exact, punctuation: ${JSON.stringify(punctuation)}, templatePairs: pairs }) })), window.__i18nTranslation));`,
    `window.__i18nPlaceholderOriginals = (${recordOriginals})(window.__i18nTranslation, "placeholder");`,
    // A title tooltip the plugin translated (the popover pass reads them, #452).
    `window.__i18nTitleOriginals = (${recordOriginals})(window.__i18nTranslation, "title");`,
    // The row pieces it empties or writes as a value alone, for the copy only (#383).
    `window.__i18nLayoutOriginals = (${recordLayoutOriginals})((${layoutMatcher})(${JSON.stringify(layoutPieces)}), window.__i18nTranslation);`,
    `window.__i18nPlaceholderBox = (${placeholderBox});`,
    `window.__i18nInEnglish = (${inEnglishLayout});`,
    `window.__i18nClippedPlaceholder = (${clippedPlaceholder});`,
    protection === null
      ? "window.__i18nProtected = null;"
      : `window.__i18nProtected = ((queued, areas) => (element) => queued.queuedArea(element, areas))(${protection.source}, ${JSON.stringify(protection.areas)});`,
    dom === null ? "window.__i18nDom = null;" : `window.__i18nDom = ${dom};`,
    `window.__i18nTitles = (${recordTitles})();`,
    usage === null
      ? "window.__i18nUsage = null;"
      : `window.__i18nUsage = ${JSON.stringify(usage)}.map(({ selector, list, sources }) => ({ selector, translated: (${translatedMatcher})({ list, punctuation: ${JSON.stringify(punctuation)}, sources }) }));`,
    usageNames === null
      ? "window.__i18nUsageName = null;"
      : `window.__i18nUsageName = (${usageNameMatcher})(${JSON.stringify(usageNames)});`,
  ].join("\n");
}
