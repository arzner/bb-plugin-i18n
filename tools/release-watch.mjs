#!/usr/bin/env node
/**
 * Daily check for a new bb release; starts the translation update when one is out.
 *
 * Meant to run as a bb script automation in this project (see docs/RELEASE.md).
 * It compares bb-app@latest on npm with the bb version of the dictionaries on
 * the default branch on GitHub. When bb is newer, it starts a bb thread in a
 * fresh worktree that follows docs/RELEASE.md and prints one line about it.
 *
 * Only one update runs at a time: while a release pull request is open or a
 * started update thread has not opened one yet, nothing new starts. The next
 * bb version is picked up on the first run after that pull request is merged
 * (the dictionaries on main then name the new version). An update thread that
 * stays without a pull request for two days triggers a notification instead
 * of a second thread.
 *
 * The automation runs a stored copy of this file. Every run first compares
 * that copy with tools/release-watch.mjs on main and, when they differ, sends
 * a notification that points to the update automation
 * (tools/release-watch-update.mjs). The file from main is only compared, never
 * executed. A failed self-check is reported in the output and does not stop
 * the release check.
 *
 * Output: nothing when there is nothing to do (bb records a silent run), one
 * line when a thread starts or a notification is sent. A network or GitHub
 * failure of the release check exits non-zero, so bb retries the run.
 *
 * Environment (bb injects the first two into automations):
 *   BB_PROJECT_ID    project to start the thread in (required)
 *   BB_CLI           bb CLI to use (default: bb on PATH)
 *   I18N_REPO        GitHub owner/name (default: arzner/bb-plugin-i18n)
 *   I18N_PROVIDER    provider of the update thread (default: claude-code)
 *   I18N_SECTION     name of the sidebar section for the update thread
 *                    (default: bb-plugin-i18n; empty: no section). Without a
 *                    section of that name the thread starts outside sections.
 *   I18N_STATE_DIR   where started updates are remembered (default: cwd)
 *   I18N_SELF_REF    branch the self-check compares with (default: main; for tests)
 *   I18N_UPDATER_NAME  name of the update automation named in the outdated-copy
 *                    notification (default: bb release watch (i18n): update script)
 *   DRY_RUN=1        report what would happen, change nothing
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = process.env.I18N_REPO ?? "arzner/bb-plugin-i18n";
const owner = repo.split("/")[0];
const project = process.env.BB_PROJECT_ID;
const stateFile = join(process.env.I18N_STATE_DIR ?? process.cwd(), "i18n-release-watch.json");
const dryRun = process.env.DRY_RUN === "1";
const bb = process.env.BB_CLI || "bb";
const STUCK_AFTER = 2 * 24 * 3600 * 1000;
if (!project && !dryRun) throw new Error("BB_PROJECT_ID is not set");

const say = (line) => console.log(line);
const quiet = (line) => {
  if (dryRun) console.log(line);
  process.exit(0);
};

/** GET JSON; `null` for 404, an exception for any other failure. */
async function get(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "bb-plugin-i18n-release-watch", accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

/** GET the raw content of a file of the repository at `ref`. */
async function getFile(path, ref) {
  const url = `https://api.github.com/repos/${repo}/contents/${path}?ref=${ref}`;
  const response = await fetch(url, {
    headers: { "user-agent": "bb-plugin-i18n-release-watch", accept: "application/vnd.github.raw" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

/**
 * Compares this running copy with tools/release-watch.mjs on main and asks
 * the maintainer to run the update automation when they differ. The file from
 * main is only compared as text. A failure is printed and otherwise ignored:
 * it must not block the release check.
 */
async function selfCheck() {
  const updater = process.env.I18N_UPDATER_NAME ?? "bb release watch (i18n): update script";
  const ref = process.env.I18N_SELF_REF || "main";
  const changes = `https://github.com/${repo}/commits/${ref}/tools/release-watch.mjs`;
  try {
    const upstream = await getFile("tools/release-watch.mjs", ref);
    const own = readFileSync(fileURLToPath(import.meta.url), "utf8");
    if (own === upstream) return;
    if (dryRun) {
      say(`would report that this copy differs from tools/release-watch.mjs on ${ref} (run "${updater}")`);
      return;
    }
    execFileSync(bb, [
      "push-notifications", "send",
      "--title", "bb-plugin-i18n: release watch script is out of date",
      "--body", `Press "Run now" on the automation "${updater}". Changes: ${changes}`,
    ], { stdio: "ignore" });
    say(`this copy differs from tools/release-watch.mjs on ${ref}; notified (run "${updater}")`);
  } catch (error) {
    say(`self-check failed: ${error.message ?? error}`);
  }
}

/** Compares dotted numeric versions; prerelease tags are not expected on latest. */
function newer(a, b) {
  const pa = a.split(/[.-]/).map(Number);
  const pb = b.split(/[.-]/).map(Number);
  for (let i = 0; i < 3; i += 1) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
  }
  return false;
}

function bbJson(args) {
  return JSON.parse(execFileSync(bb, [...args, "--json"], { encoding: "utf8" }));
}

/**
 * Id of the thread section named `name`, or `null`. Section ids are local to
 * each bb, so the section is looked up by name. A failed lookup only costs the
 * placement in the sidebar, so it does not fail the run.
 */
function sectionId(name) {
  if (!name) return null;
  try {
    const sections = bbJson(["thread", "section", "list"]);
    return sections.find((section) => section.name === name)?.id ?? null;
  } catch {
    return null;
  }
}

await selfCheck();

const latest = (await get("https://registry.npmjs.org/bb-app/latest")).version;
const meta = await get(`https://raw.githubusercontent.com/${repo}/main/dict/source/meta.json?t=${Date.now()}`);
if (!meta) throw new Error("dict/source/meta.json is missing on main");
const current = meta.bbApp;
if (!newer(latest, current)) quiet(`up to date: dictionaries ${current}, bb ${latest}`);

// The thread follows the runbook from main; without it there is nothing to run.
const runbook = await get(`https://api.github.com/repos/${repo}/contents/docs/RELEASE.md?ref=main`);
if (!runbook) quiet("docs/RELEASE.md is not on main yet");

// One update at a time.
const open = await get(`https://api.github.com/repos/${repo}/pulls?state=open&per_page=100`);
const release = open.find((pull) => pull.head?.ref?.startsWith("release/bb-"));
if (release) quiet(`release pull request #${release.number} (${release.head.ref}) is open`);

const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : {};
const running = Object.entries(state)
  .filter(([, entry]) => entry && !entry.done)
  .sort((a, b) => b[1].at - a[1].at)[0];
if (running) {
  const [version, entry] = running;
  const pulls = await get(
    `https://api.github.com/repos/${repo}/pulls?state=all&head=${owner}:release/bb-${version}`,
  );
  let thread = null;
  try {
    thread = bbJson(["thread", "show", entry.thread]).thread;
  } catch {}
  const gone = !thread || thread.deletedAt || thread.archivedAt;
  if (pulls.length > 0 || gone) {
    // Its pull request exists (open ones were handled above) or the thread was
    // removed by hand: that update is over.
    entry.done = true;
    if (!dryRun) writeFileSync(stateFile, JSON.stringify(state, null, 1));
  } else if (Date.now() - entry.at < STUCK_AFTER) {
    quiet(`update for bb ${version} is running in ${entry.thread}`);
  } else {
    if (entry.notified) quiet(`update for bb ${version} in ${entry.thread} is stuck; already reported`);
    if (dryRun) quiet(`would report the stuck update for bb ${version} in ${entry.thread}`);
    execFileSync(bb, [
      "push-notifications", "send",
      "--title", `bb-plugin-i18n: update for bb ${version} is stuck`,
      "--body", "No pull request after two days. Open the thread to see where it stopped.",
      "--thread", entry.thread,
    ], { stdio: "ignore" });
    entry.notified = true;
    writeFileSync(stateFile, JSON.stringify(state, null, 1));
    say(`update for bb ${version} in ${entry.thread} has no pull request after two days; notified`);
    process.exit(0);
  }
}

const branch = `release/bb-${latest}`;
const prompt = [
  `bb ${latest} is out; the dictionaries of this plugin are at bb ${current}.`,
  `Update the translations for bb ${latest}: follow docs/RELEASE.md from start to end`,
  `(branch ${branch}). Work on your own, do not wait for answers; anything you cannot`,
  `decide goes into the pull request description as an open question.`,
].join(" ");

const sectionName = process.env.I18N_SECTION ?? "bb-plugin-i18n";
const section = sectionId(sectionName);
const where = section ? `in section ${sectionName} (${section})` : "outside sections";

if (dryRun) quiet(`would start a thread for bb ${latest} (dictionaries at ${current}) ${where}`);

const thread = bbJson([
  "thread", "create",
  "--project", project,
  "--new-environment", "worktree",
  "--base-branch", "main",
  "--provider", process.env.I18N_PROVIDER ?? "claude-code",
  "--permission-mode", "full",
  "--title", `Translations for bb ${latest}`,
  "--prompt", prompt,
  ...(section ? ["--section", section] : []),
]);
state[latest] = { thread: thread.id, at: Date.now() };
writeFileSync(stateFile, JSON.stringify(state, null, 1));
say(`bb ${latest} is out (dictionaries at ${current}); started thread ${thread.id} ${where}`);
