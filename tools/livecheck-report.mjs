#!/usr/bin/env node
/**
 * Pieces of the live check that need no browser: which languages there are,
 * which ports and addresses a run may use, the environment of its bb CLI
 * commands, the browser's arguments that keep it off the bb you work in,
 * the CI matrix, counting a language's screens, report.json and report.md,
 * and merging the reports of single-language runs into one.
 *
 * Usage (CI):
 *   node tools/livecheck-report.mjs matrix
 *
 * prints two lines for $GITHUB_OUTPUT: `locales=de,ru,…` and
 * `matrix=["de","ru",…]`, the languages of the registry in src/dictionaries/,
 * so adding a language never needs a workflow edit.
 */
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const { GUARD_ENV } = createRequire(import.meta.url)("./livecheck-netguard.cjs");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** A language is a BCP 47 tag: `ru`, `zh-CN` (same rule as scripts/build-dictionary.mjs). */
export const LANG = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

/** The languages of the registry: every generated src/dictionaries/<lang>.ts. */
export function registryLocales(dir = join(root, "src", "dictionaries")) {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".ts"))
    .map((name) => name.slice(0, -3))
    .filter((name) => LANG.test(name))
    .sort();
}

/**
 * `--locale de,ru` → `["de", "ru"]`; no value → every known language.
 * Unknown or repeated languages are errors, not silent no-ops.
 */
export function selectLocales(value, known) {
  if (value === undefined) return [...known];
  const list = value.split(",").map((code) => code.trim()).filter(Boolean);
  if (!list.length) throw new Error("--locale: no language given");
  for (const code of list) {
    if (!known.includes(code)) {
      throw new Error(`--locale: unknown language "${code}" (known: ${known.join(", ")})`);
    }
  }
  const repeated = list.find((code, index) => list.indexOf(code) !== index);
  if (repeated) throw new Error(`--locale: "${repeated}" given twice`);
  return list;
}

/**
 * The bb you work in: its server and its host daemon. Nothing in the live
 * check may talk to either (#346).
 */
export const LIVE_PORTS = Object.freeze([38886, 38887]);
/** Its server's port. */
export const LIVE_PORT = LIVE_PORTS[0];

/** The port of an address: the one it names, else its scheme's (443 for https and wss). */
export function portOf(address) {
  const url = new URL(address);
  return Number(url.port || (url.protocol === "https:" || url.protocol === "wss:" ? 443 : 80));
}

const isPort = (value) => Number.isInteger(value) && value >= 1 && value <= 65535;

/**
 * The "bad ports" of the Fetch standard: fetch (Node's too) and Chrome
 * refuse to use them, so a bb there is out of reach of the check's port
 * probe, its CLI and its browser.
 */
export const BAD_PORTS = Object.freeze([
  1, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 25, 37, 42, 43, 53, 69, 77, 79, 87, 95, 101, 102, 103, 104, 109, 110,
  111, 113, 115, 117, 119, 123, 135, 137, 139, 143, 161, 179, 389, 427, 465, 512, 513, 514, 515, 526, 530, 531, 532,
  540, 548, 554, 556, 563, 587, 601, 636, 989, 990, 993, 995, 1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061,
  6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080,
]);

/**
 * The server port of the throwaway bb (`--port`; its host daemon gets the
 * next one), the origin of `--base`, and the port the bb CLI is told the
 * host daemon of this machine listens on (`daemonPort`): the throwaway bb's,
 * or with --base the one after its port, as bb lays them out. Without it the
 * CLI would ask the working bb's daemon (38887, its default). Refuses an
 * invalid port or address (an empty --base too: it is no run without one),
 * every one of these ports that is the bb you work in (LIVE_PORTS), and one
 * that fetch and browsers refuse to use (BAD_PORTS). A tool that starts no
 * bb of its own (tools/repo-images.mjs, #424) gives `base` alone: `port` is
 * then `null`, and only --base and its host daemon's port are checked.
 */
export function resolveTarget({ port: portValue, base: baseValue }) {
  const own = portValue !== undefined || baseValue === undefined;
  const port = own ? Number(portValue) : null;
  if (own && (!Number.isInteger(port) || port < 1024 || port > 65534)) {
    throw new Error(`invalid --port: ${portValue}`);
  }
  let base;
  if (baseValue !== undefined) {
    if (!baseValue) throw new Error("invalid --base: no address given");
    let url;
    try {
      url = new URL(baseValue);
    } catch {
      throw new Error(`invalid --base: ${baseValue}`);
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(`invalid --base: ${baseValue} is no http or https address`);
    }
    if (!isPort(portOf(url.href))) throw new Error(`invalid --base: ${baseValue} has no port a server can listen on`);
    base = url.origin;
  }
  const daemonPort = base ? portOf(base) + 1 : port + 1;
  if (!isPort(daemonPort)) throw new Error(`invalid --base: ${baseValue} leaves no port for its host daemon`);
  const ports = [
    ...(own ? [["--port", port], ["the host daemon of --port", port + 1]] : []),
    ...(base ? [["--base", portOf(base)], ["the host daemon of --base", daemonPort]] : []),
  ];
  for (const [what, value] of ports) {
    if (LIVE_PORTS.includes(value)) {
      throw new Error(`${what} is port ${value}, the bb you work in; use a test instance`);
    }
    if (BAD_PORTS.includes(value)) {
      throw new Error(`${what} is port ${value}, one that fetch and browsers refuse to use; take another`);
    }
  }
  return { port, base, daemonPort };
}

/** tools/livecheck-netguard.cjs. */
const NET_GUARD = fileURLToPath(new URL("./livecheck-netguard.cjs", import.meta.url));

/**
 * `env` for a Node process a run starts (#346), and every Node process that
 * one starts in turn: NODE_OPTIONS (after any of `env`'s own) preloads
 * tools/livecheck-netguard.cjs, which keeps each off LIVE_PORTS and
 * `guarded` (the smoke's stand-in for them, GUARD_ENV) at any address,
 * whatever leads there. The path is quoted as NODE_OPTIONS reads it.
 */
export function guardEnv(env, guarded = LIVE_PORTS) {
  return {
    ...env,
    [GUARD_ENV]: [...new Set([...LIVE_PORTS, ...guarded])].join(","),
    NODE_OPTIONS: [env.NODE_OPTIONS, `--require=${JSON.stringify(NET_GUARD)}`].filter(Boolean).join(" "),
  };
}

/**
 * The environment of every bb process of a run (#346), its bb CLI commands
 * and the throwaway bb: none of the BB_* variables of the thread this may
 * run in (BB_CLI would re-exec into the working bb's CLI, BB_THREAD_ID and
 * friends point at it), the test bb's address, the host daemon port of
 * `resolveTarget`, and `dataDir`, a data directory of the run's own: the
 * throwaway bb's, or with --base an empty one in the run's temp directory.
 * bb's launcher reads config.json there, whose `serverUrl` wins over
 * BB_SERVER_URL, and the CLI the token it sends a bb on this machine:
 * without BB_DATA_DIR both would be the user's own bb's (~/.bb). Throws
 * without any of the three.
 *
 * A start address is not all: bb's CLI follows a redirect by itself. So
 * the environment is also `guardEnv`'s, with `guarded`.
 */
export function cliEnv(env, { base, dataDir, daemonPort, guarded = LIVE_PORTS }) {
  if (!base || !dataDir || !isPort(daemonPort)) {
    throw new Error("a bb CLI command needs the test bb's address, a data directory of the run's own and a host daemon port");
  }
  if (LIVE_PORTS.includes(portOf(base)) || LIVE_PORTS.includes(daemonPort)) {
    throw new Error(`a bb CLI command of the live check never goes to ports ${LIVE_PORTS.join(" or ")}`);
  }
  const result = {};
  for (const [key, value] of Object.entries(env)) {
    if (!key.startsWith("BB_")) result[key] = value;
  }
  result.BB_SERVER_URL = base;
  result.BB_DATA_DIR = dataDir;
  result.BB_HOST_DAEMON_PORT = String(daemonPort);
  return guardEnv(result, guarded);
}

/**
 * The address of `route` on `base`, as the check opens it
 * (`${base}${route}`). Refuses one that leaves base's origin (#346): a
 * route like `@127.0.0.1:38886/` makes base a user name.
 */
export function pageUrl(base, route) {
  let url;
  try {
    url = new URL(`${base}${route}`);
  } catch {
    throw new Error(`route ${route}: no address on ${base}`);
  }
  if (url.origin !== base) throw new Error(`route ${route} leads to ${url.origin}, not ${base}`);
  return url.href;
}

/**
 * The ports the browser is kept off (`browserArgs`): LIVE_PORTS and those
 * of `extra` (LIVECHECK_BLOCK_PORTS, separated by commas: the smoke's
 * stand-in for them). Never fewer than LIVE_PORTS.
 */
export function guardedPorts(extra = "") {
  const more = extra
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => {
      const port = Number(value);
      if (!/^\d+$/.test(value) || !isPort(port)) throw new Error(`LIVECHECK_BLOCK_PORTS: ${value} is no port`);
      return port;
    });
  return [...new Set([...LIVE_PORTS, ...more])];
}

/**
 * Chrome's arguments that keep the browser off `ports` (#346), at any
 * address: a request to one of them fails as net::ERR_NAME_NOT_RESOLVED
 * before a connection is made, whatever makes it: a page, the next hop of
 * a redirect (which a route handler of Playwright never sees), a fetch, an
 * image, a WebSocket. Chrome resolves every host itself, so no proxy: one
 * would resolve the host out of the rule's reach.
 */
export function browserArgs(ports = LIVE_PORTS) {
  if (!ports.length || !ports.every(isPort)) throw new Error(`no ports to keep the browser off: ${ports}`);
  return ["--no-proxy-server", `--host-resolver-rules=${ports.map((port) => `MAP *:${port} ~NOTFOUND`).join(", ")}`];
}

/**
 * What a command of a run's setup that failed said, in one line for the
 * report (#347): `label` (`bb plugin install`), how it ended, and the last
 * `lines` lines of its stderr that are not blank, joined by " | ", at most
 * `chars` characters of them (their end, where a command says why).
 */
export function commandFailure(label, { status, signal, stderr }, { lines = 6, chars = 500 } = {}) {
  const said = String(stderr ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-lines)
    .join(" | ");
  const why = said.length > chars ? `…${said.slice(-(chars - 1))}` : said;
  const end = signal ? `killed by ${signal}` : `exit code ${status}`;
  return `${label} failed (${end})${why ? `: ${why}` : ""}`;
}

/** Share of translated text nodes in percent; 0 when there is no text at all. */
export const coverage = (translated, english) => (100 * translated) / (translated + english || 1);

/** What tools/livecheck.mjs collects for one language before the report. */
export function newLocaleResult() {
  return {
    translated: 0,
    english: 0,
    left: new Map(),
    clipped: new Map(),
    nested: new Map(),
    placeholders: new Map(),
    titles: { checked: 0, translated: 0, english: new Map() },
    screens: [],
  };
}

/**
 * What the popover pass (#132) collects for one language in one layout:
 * the popovers it scored, each a screen of its own (`newLocaleResult`), and
 * how the pass went: `opened` counts the popovers scored by kind (`menu`,
 * `listbox`, `dialog`, `tooltip`, `context`; `titles`: the screens' title
 * tooltips, read without a hover; `toast`: the toast after "Copy link",
 * #453), `skipped` the triggers left closed by
 * why (the skip list, a link, a limit), `unopened` the triggers clicked
 * that brought nothing to score by why (no popup, no label in it, not
 * clickable), `notOpened` the first POPOVER_NOT_OPENED of those (`{ label,
 * screen, why }`), `seconds` the time the pass took.
 */
export function newPopoverResult() {
  return { ...newLocaleResult(), opened: {}, skipped: {}, unopened: {}, notOpened: [], seconds: 0 };
}

/** How many triggers that opened nothing a layout lists by name (`newPopoverResult` `notOpened`). */
export const POPOVER_NOT_OPENED = 20;

/** Adds clipped labels; the first screen a label was clipped on is the one reported. */
export function noteClipped(result, screen, clipped) {
  for (const item of clipped) {
    if (!result.clipped.has(item.text)) result.clipped.set(item.text, { ...item, screen });
  }
}

/**
 * Adds clipped labels whose words sit in child elements (#72), apart from
 * the clipped labels: the CI gate does not count them yet. The first
 * screen a label was clipped on is the one reported.
 */
export function noteNested(result, screen, nested = []) {
  for (const item of nested) {
    if (!result.nested.has(item.text)) result.nested.set(item.text, { ...item, screen });
  }
}

/**
 * Adds the window title of a screen (#110, livecheck-screens.mjs
 * `titleVerdict`), counted apart from its labels (`checked`, `translated`:
 * screens): translated, or English, listed once per title and why
 * (whether an entry covers it where it was seen: the same title can be
 * covered on one screen and not on another, a screen bb moved), with the
 * screens it was on, up to three. A thread's title and one with no English
 * are not counted.
 */
export function noteTitle(result, screen, verdict) {
  if (!verdict || (verdict.state !== "translated" && verdict.state !== "english")) return;
  const titles = result.titles;
  titles.checked += 1;
  if (verdict.state === "translated") {
    titles.translated += 1;
    return;
  }
  const covered = Boolean(verdict.covered);
  const key = JSON.stringify([verdict.title, covered]);
  const entry = titles.english.get(key) ?? { text: verdict.title, screens: [], covered };
  if (entry.screens.length < 3 && !entry.screens.includes(screen)) entry.screens.push(screen);
  titles.english.set(key, entry);
}

/**
 * Adds clipped placeholders (#336), apart from the clipped labels: the CI
 * gate does not count them yet. The first screen a placeholder was cut on
 * is the one reported.
 */
export function notePlaceholders(result, screen, placeholders = []) {
  for (const item of placeholders) {
    if (!result.placeholders.has(item.text)) result.placeholders.set(item.text, { ...item, screen });
  }
}

/**
 * Adds the scan of a screen (`{ translated, left, clipped, nested,
 * placeholders }`): its counts, the English strings left with up to three
 * screens each, its clipped labels, those in child elements and its clipped
 * placeholders.
 */
export function noteScan(result, screen, scanned) {
  result.translated += scanned.translated;
  result.english += scanned.left.length;
  for (const text of scanned.left) {
    const entry = result.left.get(text) ?? { count: 0, screens: [] };
    entry.count += 1;
    if (entry.screens.length < 3 && !entry.screens.includes(screen)) entry.screens.push(screen);
    result.left.set(text, entry);
  }
  noteClipped(result, screen, scanned.clipped);
  noteNested(result, screen, scanned.nested);
  notePlaceholders(result, screen, scanned.placeholders);
  result.screens.push({ screen, translated: scanned.translated, english: scanned.left.length });
}

/** report.json entry of one language in one layout. */
function localeEntry(result) {
  const share = coverage(result.translated, result.english);
  return {
    coverage: Number(share.toFixed(1)),
    translatedNodes: result.translated,
    englishNodes: result.english,
    screens: result.screens,
    english: [...result.left]
      .sort((a, b) => b[1].count - a[1].count)
      .map(([text, entry]) => ({ text, ...entry })),
    clipped: [...result.clipped.values()],
    clippedNested: [...(result.nested?.values() ?? [])],
    clippedPlaceholders: [...(result.placeholders?.values() ?? [])],
    titles: {
      checked: result.titles?.checked ?? 0,
      translated: result.titles?.translated ?? 0,
      english: [...(result.titles?.english?.values() ?? [])],
    },
  };
}

/** report.json entry of the popover pass of one language in one layout (`newPopoverResult`): no window titles. */
function popoverEntry(result) {
  const { titles, ...entry } = localeEntry(result);
  return {
    ...entry,
    opened: { ...result.opened },
    skipped: { ...result.skipped },
    unopened: { ...result.unopened },
    notOpened: [...result.notOpened],
    seconds: Math.round(result.seconds),
  };
}

/** How many popovers a popover entry scored, of every kind (`opened`). */
export const popoversOpened = (data) => Object.values(data?.opened ?? {}).reduce((sum, count) => sum + count, 0);

const threadEntry = ({ id, provider, title, state }) => ({ id, provider, title, state });

/**
 * report.json: `results` maps each checked language to its `newLocaleResult`;
 * the run is complete when nothing landed in `problems`. A result with a
 * `compact` result (the phone layout, `phoneWidth` wide) adds the section
 * `compact: { width, locales }`, which tools/livecheck-gate.mjs reports as
 * `<code>@<width>`. Every layout lists its clipped labels (`clipped`:
 * `{ text, screen }` with `width` and `needed`, and `height`,
 * `neededHeight` and `widthCut` where the label's height cuts it,
 * livecheck-screens.mjs `clipSize`) and, apart from them, its clipped labels
 * whose words sit in child elements (`clippedNested`, #72, the same shape)
 * and its clipped placeholders
 * (`clippedPlaceholders`, #336:
 * `{ text, english, screen }` with `width` and `needed` of an input or of
 * a textarea's line that does not wrap, or `rows` and `lines` of a
 * textarea); CI's gate fails on the first (`--fail-on-nested` of
 * tools/livecheck-gate.mjs, #442), not yet on the placeholders. Its window
 * titles (`titles`, #110: `{ checked, translated, english }`, `english`
 * listing `{ text, screens, covered }`) are counted apart from the labels,
 * so the coverage stays comparable with the baseline of main.
 *
 * `toolchain` (the throwaway bb's plugin build toolchain, #425,
 * tools/livecheck-toolchain.mjs) adds `toolchain: { seeded, name }` or
 * `{ seeded: false, code, reason }` (`code`: why, as `seed` tells it),
 * with `downloaded` once the plugin is
 * installed: whether bb downloaded a toolchain itself. A run with --base
 * has none.
 *
 * `dialogs` (`{ width, planned, threads, problems }`, given when the local
 * run with agent threads opened bb's dialogs and menus, see
 * tools/livecheck-dialogs.mjs) adds the section `dialogs: { width, planned,
 * threads, problems, locales }`, with the `dialogs` result of each language:
 * `planned` names the dialog screens of a language, `threads` the agent
 * threads only the dialogs use, `problems` what of them could not be
 * checked. All of it is kept apart from `locales`, `compact`, `problems` and
 * `complete`, so the coverage stays comparable with the baseline of main and
 * the gate never reads it; tools/livecheck.mjs still exits with 1 on a
 * dialog problem.
 *
 * `popovers` (`{ mode, limits, problems }`, given when the run had the
 * popover pass, #132, tools/livecheck-popovers.mjs) adds the section
 * `popovers: { mode, limits, problems, locales, compact }`, with the
 * `popovers` result of each language (`newPopoverResult`, its phone layout
 * as `compact`): the popovers each layout opened and scored, apart from the
 * screens, so the coverage of `locales` stays comparable with the baseline
 * of main. Its problems are not `problems`: a popover that does not open or
 * close leaves the run complete, and the gate counts nothing of it unless
 * asked to (`--fail-on-popovers`).
 *
 * `collected` (`{ problems, locales }`, the plugin's own collection of
 * untranslated strings on the throwaway bb, #133: per language `{ total,
 * strings }`, `strings` as `{ text, count }`) is written as given; the gate
 * lists the strings that main's baseline does not have.
 */
export function buildReport({
  bbApp,
  problems,
  routes,
  threadsPlanned,
  threads,
  results,
  phoneWidth,
  dialogs,
  toolchain,
  popovers,
  collected,
}) {
  const json = {
    bbApp,
    complete: problems.length === 0,
    problems,
    routes,
    threadsPlanned,
    threads: threads.map(threadEntry),
    locales: {},
  };
  if (toolchain) {
    json.toolchain = toolchain.seeded
      ? { seeded: true, name: toolchain.name, ...(toolchain.downloaded === undefined ? {} : { downloaded: toolchain.downloaded }) }
      : {
          seeded: false,
          code: toolchain.code,
          reason: toolchain.reason,
          ...(toolchain.downloaded === undefined ? {} : { downloaded: toolchain.downloaded }),
        };
  }
  if (dialogs) {
    json.dialogs = {
      width: dialogs.width ?? null,
      planned: [...(dialogs.planned ?? [])],
      threads: (dialogs.threads ?? []).map(threadEntry),
      problems: [...(dialogs.problems ?? [])],
      locales: {},
    };
  }
  if (popovers) {
    json.popovers = {
      mode: popovers.mode ?? null,
      limits: popovers.limits ?? null,
      problems: [...(popovers.problems ?? [])],
      locales: {},
      compact: { width: phoneWidth, locales: {} },
    };
  }
  for (const [code, result] of Object.entries(results)) {
    json.locales[code] = localeEntry(result);
    if (result.compact) {
      json.compact ??= { width: phoneWidth, locales: {} };
      json.compact.locales[code] = localeEntry(result.compact);
    }
    if (result.dialogs && json.dialogs) json.dialogs.locales[code] = localeEntry(result.dialogs);
    if (result.popovers && json.popovers) {
      json.popovers.locales[code] = popoverEntry(result.popovers);
      if (result.popovers.compact) json.popovers.compact.locales[code] = popoverEntry(result.popovers.compact);
    }
  }
  if (collected) {
    json.collected = {
      problems: [...(collected.problems ?? [])],
      locales: Object.fromEntries(
        Object.entries(collected.locales ?? {}).map(([code, { total, strings }]) => [
          code,
          { total, strings: strings.map(({ text, count }) => ({ text, count })) },
        ]),
      ),
    };
  }
  return json;
}

/** Every layout of a report as [label, entry]: `ru`, then `ru@390`. */
function sections(report) {
  const list = [];
  for (const [code, data] of Object.entries(report.locales ?? {})) {
    list.push([code, data]);
    const phone = report.compact?.locales?.[code];
    if (phone) list.push([`${code}@${report.compact.width}`, phone]);
  }
  return list;
}

const share = (data) => coverage(data.translatedNodes, data.englishNodes);

/**
 * The room a clipped label has and needs: its width, and, cut by its
 * height (a line clamp, #382), its height; both where it is wider than its
 * box too.
 */
function clipRoom({ width, needed, height, neededHeight, widthCut }) {
  const wide = `${width}px, needs ${needed}px`;
  if (neededHeight === undefined) return wide;
  const tall = `${height}px high, needs ${neededHeight}px`;
  // A report of an older run has no `widthCut`: the widths tell.
  return (widthCut ?? needed > width + 1) ? `${wide}; ${tall}` : tall;
}

/** "27 of 30" window titles translated; "–" for a report without them (#110). */
const titleCount = (data) => (data.titles ? `${data.titles.translated} of ${data.titles.checked}` : "–");

/** report.md (the summary for a pull request) from report.json. */
export function renderMarkdown(report) {
  const locales = sections(report);
  const lines = [`## Live check on bb ${report.bbApp}`, ""];
  const range = (entries) => {
    const counts = [...new Set(entries.map((data) => data.screens?.length ?? 0))].sort((a, b) => a - b);
    return counts.length > 1 ? `${counts[0]}–${counts.at(-1)}` : String(counts[0] ?? 0);
  };
  const desktop = range(Object.values(report.locales ?? {}));
  const screens = report.compact
    ? `${desktop} desktop and ${range(Object.values(report.compact.locales ?? {}))} phone ` +
      `(${report.compact.width}px)`
    : desktop;
  lines.push(
    `Checked ${screens} screens per language (${report.routes ?? "?"} routes planned, ` +
      `${report.threads?.length ?? 0} of ${report.threadsPlanned ?? 0} agent threads).`,
    "",
  );
  lines.push(
    "| Language | Coverage of visible labels | English strings left | Clipped labels | Clipped in child elements | Clipped placeholders | Window titles translated |",
  );
  lines.push("|---|---|---|---|---|---|---|");
  for (const [code, data] of locales) {
    lines.push(
      `| ${code} | ${share(data).toFixed(1)} % | ${data.english?.length ?? 0} | ${data.clipped?.length ?? 0} | ` +
        `${data.clippedNested?.length ?? 0} | ${data.clippedPlaceholders?.length ?? 0} | ${titleCount(data)} |`,
    );
  }
  if (report.problems?.length) {
    lines.push("", "### Not checked", "", "The numbers above are incomplete:", "");
    for (const item of report.problems) lines.push(`- ${item}`);
  }
  const details = (label, data) => {
    if (data.clipped?.length) {
      lines.push("", `### ${label}: clipped labels`, "");
      for (const item of data.clipped) lines.push(`- "${item.text}" on ${item.screen} (${clipRoom(item)})`);
    }
    if (data.clippedNested?.length) {
      lines.push("", `### ${label}: clipped labels in child elements`, "");
      for (const item of data.clippedNested) lines.push(`- "${item.text}" on ${item.screen} (${clipRoom(item)})`);
    }
    if (data.clippedPlaceholders?.length) {
      lines.push("", `### ${label}: clipped placeholders (not in the CI gate yet)`, "");
      for (const item of data.clippedPlaceholders) {
        const room = item.lines === undefined
          ? `${item.width}px, needs ${item.needed}px`
          : `${item.rows} line${item.rows === 1 ? "" : "s"}, needs ${item.lines}`;
        lines.push(`- "${item.text}" (English "${item.english}") on ${item.screen} (${room})`);
      }
    }
    if (data.titles?.english?.length) {
      lines.push("", `### ${label}: window titles left English`, "");
      for (const item of data.titles.english) {
        const why = item.covered ? "an entry holds, not translated" : "no entry";
        lines.push(`- "${item.text}" on ${item.screens.join(", ")} (${why})`);
      }
    }
    lines.push("", `<details><summary>${label}: most frequent English strings left</summary>`, "");
    for (const item of (data.english ?? []).slice(0, 40)) {
      lines.push(`- ${item.count}× ${item.text.slice(0, 100).replace(/[|<>]/g, " ")}`);
    }
    lines.push("", "</details>");
  };
  for (const [code, data] of locales) details(code, data);
  if (report.dialogs) {
    const dialogs = Object.entries(report.dialogs.locales ?? {});
    const { planned = [], threads = [], problems = [], width } = report.dialogs;
    const helpers = threads.length ? `, ${threads.length} agent thread(s) of their own` : "";
    lines.push(
      "",
      "## Dialogs (local run only)",
      "",
      `${planned.length} dialogs and menus per language${width ? ` at ${width}px` : ""}${helpers}, ` +
        "opened by the local run with agent threads. Counted apart: not in the coverage above and " +
        "never in the CI gate or the baseline of main.",
      "",
      "| Language | Dialogs checked | Coverage of dialog labels | English strings left | Clipped labels | Clipped in child elements | Clipped placeholders |",
      "|---|---|---|---|---|---|---|",
    );
    for (const [code, data] of dialogs) {
      lines.push(
        `| ${code} | ${data.screens?.length ?? 0} of ${planned.length} | ${share(data).toFixed(1)} % | ` +
          `${data.english?.length ?? 0} | ${data.clipped?.length ?? 0} | ${data.clippedNested?.length ?? 0} | ` +
          `${data.clippedPlaceholders?.length ?? 0} |`,
      );
    }
    if (problems.length) {
      lines.push("", "### Dialog problems", "", "Dialogs not checked, or left open by the run:", "");
      for (const item of problems) lines.push(`- ${item}`);
    }
    for (const [code, data] of dialogs) details(`${code} dialogs`, data);
  }
  if (report.popovers) renderPopovers(report.popovers, lines);
  if (report.collected) renderCollected(report.collected, lines);
  return lines.join("\n") + "\n";
}

/** Every layout of the popover section as [label, entry]: `ru`, then `ru@390`. */
export function popoverLayouts(popovers) {
  return sections({ locales: popovers?.locales, compact: popovers?.compact?.locales ? popovers.compact : undefined });
}

/** How many English strings left a list in report.md shows per layout (popovers, collected strings). */
const LISTED = 100;

/** A text for a Markdown list item: one line, no table or HTML markup. */
const listText = (text) => text.slice(0, 100).replace(/\s+/g, " ").replace(/[|<>]/g, " ");

/** The "Popovers" section of report.md (#132), apart from the screens: the gate counts none of it. */
function renderPopovers(popovers, lines) {
  const { mode, limits, problems = [] } = popovers;
  const layouts = popoverLayouts(popovers);
  const bounds = limits
    ? ` At most ${limits.perScreen} per screen and ${limits.perLayout} per layout, ${limits.hover} tooltips and ` +
      `${limits.context} context menus per screen; each trigger once per layout (the sidebar's on its first screen).`
    : "";
  lines.push(
    "",
    "## Popovers",
    "",
    `Menus, selects, popovers, context menus and tooltips the popover pass opened on each screen (#132)` +
      `${mode ? `, ${mode} pass` : ""}: opened by their triggers only (role and \`aria-haspopup\`), never an ` +
      `item clicked, each scored inside the popover alone and closed again.${bounds} The toast after the one ` +
      'action the check takes, "Copy link" of a thread\'s menu on its own throwaway bb (#453), is scored the ' +
      "same way. Counted apart from the screens above, so the coverage there stays comparable with main; CI fails " +
      "on their clipped labels like on the screens'.",
    "",
    "| Language | Popovers and tooltips scored | Coverage of their labels | English strings left | Clipped labels | Clipped in child elements | Clipped placeholders | Triggers left closed | Nothing to score | Time |",
    "|---|---|---|---|---|---|---|---|---|---|",
  );
  const sum = (counts) => Object.values(counts ?? {}).reduce((total, count) => total + count, 0);
  for (const [code, data] of layouts) {
    lines.push(
      `| ${code} | ${popoversOpened(data)} | ${share(data).toFixed(1)} % | ${data.english?.length ?? 0} | ` +
        `${data.clipped?.length ?? 0} | ${data.clippedNested?.length ?? 0} | ${data.clippedPlaceholders?.length ?? 0} | ` +
        `${sum(data.skipped)} | ${sum(data.unopened)} | ${data.seconds ?? 0} s |`,
    );
  }
  if (problems.length) {
    lines.push("", "### Popover problems", "", "Popovers that did not close, or a trigger that left the page:", "");
    for (const item of problems) lines.push(`- ${item}`);
  }
  for (const [code, data] of layouts) {
    if (data.clipped?.length) {
      lines.push("", `### ${code} popovers: clipped labels`, "");
      for (const item of data.clipped) lines.push(`- "${item.text}" on ${item.screen} (${clipRoom(item)})`);
    }
    if (data.clippedNested?.length) {
      lines.push("", `### ${code} popovers: clipped labels in child elements`, "");
      for (const item of data.clippedNested) lines.push(`- "${item.text}" on ${item.screen} (${clipRoom(item)})`);
    }
    if (data.clippedPlaceholders?.length) {
      lines.push("", `### ${code} popovers: clipped placeholders`, "");
      for (const item of data.clippedPlaceholders) lines.push(`- "${item.text}" (English "${item.english}") on ${item.screen}`);
    }
    const english = data.english ?? [];
    if (english.length) {
      lines.push("", `<details><summary>${code} popovers: English strings left (${english.length})</summary>`, "");
      for (const item of english.slice(0, LISTED)) {
        lines.push(`- ${item.count}× ${listText(item.text)} (${item.screens.join(", ")})`);
      }
      if (english.length > LISTED) lines.push(`- … and ${english.length - LISTED} more in report.json`);
      lines.push("", "</details>");
    }
    const counts = (table) => Object.entries(table ?? {}).filter(([, count]) => count).map(([key, count]) => `${count} ${key}`);
    const parts = [];
    if (counts(data.opened).length) parts.push(`scored ${counts(data.opened).join(", ")}`);
    if (counts(data.skipped).length) parts.push(`left closed ${counts(data.skipped).join(", ")}`);
    if (counts(data.unopened).length) parts.push(`nothing to score ${counts(data.unopened).join(", ")}`);
    if (data.notOpened?.length) {
      parts.push(`of those ${data.notOpened.map(({ label, screen, why }) => `"${listText(label)}" on ${screen} (${why})`).join(", ")}`);
    }
    if (parts.length) lines.push("", `${code} popovers: ${parts.join("; ")}.`);
  }
}

/** The section of report.md with the plugin's collection of untranslated strings (#133). */
function renderCollected(collected, lines) {
  const locales = Object.entries(collected.locales ?? {});
  lines.push(
    "",
    "## Untranslated strings the plugin collected (not in the CI gate)",
    "",
    "The plugin's own collector (`bb i18n missing`) ran on the throwaway bb during the walk, the popover pass " +
      "included (#133): bb's strings and templates the language does not translate yet, names and other " +
      "people's text left out as the plugin leaves them out. The pull request comment lists the ones main's " +
      "baseline does not have.",
    "",
    "| Language | Strings collected |",
    "|---|---|",
  );
  for (const [code, data] of locales) lines.push(`| ${code} | ${data.total} |`);
  for (const item of collected.problems ?? []) lines.push("", `- ${item}`);
  for (const [code, data] of locales) {
    if (!data.strings?.length) continue;
    lines.push("", `<details><summary>${code}: strings collected (${data.total})</summary>`, "");
    for (const item of data.strings.slice(0, LISTED)) lines.push(`- ${item.count}× ${listText(item.text)}`);
    if (data.strings.length > LISTED) lines.push(`- … and ${data.strings.length - LISTED} more in report.json`);
    lines.push("", "</details>");
  }
}

/**
 * One report.json from the reports of single-language runs (the CI matrix).
 * `expected` lists the languages that must be there; a missing one is a
 * problem, so the merged report is incomplete and the gate fails. `broken`
 * lists `{ locale, error }` of reports that could not be read: a problem of
 * that language, while the others are still reported. The dialogs of a
 * local run (`dialogs`) are not merged: CI opens none, and the gate must not
 * count them. The popover pass (`popovers`, #132) and the plugin's
 * collection (`collected`, #133) are: CI has both. Each job's rows of its
 * own languages only; their problems keep apart from `problems`.
 */
export function mergeReports(reports, expected = [], broken = []) {
  const merged = {
    bbApp: reports[0]?.bbApp ?? "?",
    complete: true,
    problems: [],
    routes: 0,
    threadsPlanned: 0,
    threads: [],
    locales: {},
  };
  const seen = new Set();
  for (const { locale, error } of broken) {
    merged.problems.push(`${locale}: report.json unreadable (${error})`);
  }
  for (const report of reports) {
    const codes = Object.keys(report.locales ?? {});
    const tag = codes.join(", ") || "?";
    if (report.bbApp !== merged.bbApp) {
      merged.problems.push(`${tag}: checked on bb ${report.bbApp}, not ${merged.bbApp}`);
    }
    if (!report.complete) merged.complete = false;
    for (const item of report.problems ?? []) {
      merged.problems.push(codes.some((code) => item.startsWith(`${code} `)) ? item : `${tag}: ${item}`);
    }
    merged.routes = Math.max(merged.routes, report.routes ?? 0);
    merged.threadsPlanned = Math.max(merged.threadsPlanned, report.threadsPlanned ?? 0);
    for (const thread of report.threads ?? []) {
      if (!seen.has(thread.id)) merged.threads.push(thread);
      seen.add(thread.id);
    }
    for (const code of codes) {
      if (merged.locales[code]) merged.problems.push(`${code}: reported twice`);
      merged.locales[code] = report.locales[code];
    }
    if (report.compact) {
      merged.compact ??= { width: report.compact.width, locales: {} };
      if (report.compact.width !== merged.compact.width) {
        merged.problems.push(`${tag}: phone checked at ${report.compact.width}px, not ${merged.compact.width}px`);
      }
      for (const [code, result] of Object.entries(report.compact.locales ?? {})) {
        if (!codes.includes(code)) {
          merged.problems.push(`${tag}: phone row ${code}@${merged.compact.width} without its language`);
          continue;
        }
        if (merged.compact.locales[code]) {
          merged.problems.push(`${code}@${merged.compact.width}: reported twice`);
          continue;
        }
        merged.compact.locales[code] = result;
      }
    }
    // The popover pass (#132) and the plugin's collection (#133) of each
    // language, apart from the screens as in a single run: the rows of the
    // job's own languages only, as for the phone.
    if (report.popovers) {
      merged.popovers ??= {
        mode: report.popovers.mode ?? null,
        limits: report.popovers.limits ?? null,
        problems: [],
        locales: {},
        compact: { width: report.popovers.compact?.width ?? merged.compact?.width ?? null, locales: {} },
      };
      // One pass for all: a job of another mode or phone width is named, and
      // the gate compares no pass of mixed modes with main.
      const mode = report.popovers.mode ?? null;
      const width = report.popovers.compact?.width ?? null;
      // Against the first job's pass, which names the merged one; `mixed` keeps the gate from comparing.
      if (mode !== merged.popovers.mode || (width !== null && width !== merged.popovers.compact.width)) {
        merged.popovers.problems.push(`${tag}: popover pass ${mode}@${width}, not ${merged.popovers.mode}@${merged.popovers.compact.width}`);
        merged.popovers.mixed = true;
      }
      for (const item of report.popovers.problems ?? []) {
        merged.popovers.problems.push(codes.some((code) => item.startsWith(`${code} `)) ? item : `${tag}: ${item}`);
      }
      for (const [table, into] of [
        [report.popovers.locales, merged.popovers.locales],
        [report.popovers.compact?.locales, merged.popovers.compact.locales],
      ]) {
        for (const [code, result] of Object.entries(table ?? {})) {
          if (codes.includes(code) && !into[code]) into[code] = result;
        }
      }
    }
    if (report.collected) {
      merged.collected ??= { problems: [], locales: {} };
      for (const item of report.collected.problems ?? []) merged.collected.problems.push(`${tag}: ${item}`);
      for (const [code, result] of Object.entries(report.collected.locales ?? {})) {
        if (codes.includes(code) && !merged.collected.locales[code]) merged.collected.locales[code] = result;
      }
    }
  }
  for (const code of expected) {
    if (merged.locales[code] || broken.some(({ locale }) => locale === code)) continue;
    merged.problems.push(`${code}: no report (the live check of this language did not finish)`);
  }
  if (merged.problems.length) merged.complete = false;
  const order = [...expected, ...Object.keys(merged.locales).sort()];
  const ordered = (table) =>
    Object.fromEntries([...new Set(order)].filter((code) => table[code]).map((code) => [code, table[code]]));
  merged.locales = ordered(merged.locales);
  if (merged.compact) merged.compact.locales = ordered(merged.compact.locales);
  if (merged.popovers) {
    merged.popovers.locales = ordered(merged.popovers.locales);
    merged.popovers.compact.locales = ordered(merged.popovers.compact.locales);
  }
  if (merged.collected) merged.collected.locales = ordered(merged.collected.locales);
  return merged;
}

function main() {
  const [command] = process.argv.slice(2);
  if (command !== "matrix") {
    console.error("usage: node tools/livecheck-report.mjs matrix");
    process.exit(2);
  }
  const locales = registryLocales();
  if (!locales.length) throw new Error("no dictionaries in src/dictionaries/");
  console.log(`locales=${locales.join(",")}`);
  console.log(`matrix=${JSON.stringify(locales)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
