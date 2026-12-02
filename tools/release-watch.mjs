#!/usr/bin/env node
/**
 * Daily check for a new bb release; starts the translation update when one is out.
 *
 * Meant to run as a bb script automation in this project (see docs/RELEASE.md).
 * It compares bb-app@latest on npm with the bb version of the dictionaries on
 * the default branch on GitHub. When bb is newer and no update for that
 * version is running or open yet, it starts a bb thread in a fresh worktree
 * that follows docs/RELEASE.md and prints one line about it. Otherwise it
 * prints nothing, which bb records as a silent run.
 *
 * Environment (bb injects the first two into automations):
 *   BB_PROJECT_ID    project to start the thread in (required)
 *   BB_CLI           bb CLI to use (default: bb on PATH)
 *   I18N_REPO        GitHub owner/name (default: arzner/bb-plugin-i18n)
 *   I18N_PROVIDER    provider of the update thread (default: claude-code)
 *   I18N_STATE_DIR   where started versions are remembered (default: cwd)
 *   DRY_RUN=1        report what would happen, start nothing
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repo = process.env.I18N_REPO ?? "arzner/bb-plugin-i18n";
const project = process.env.BB_PROJECT_ID;
const stateFile = join(process.env.I18N_STATE_DIR ?? process.cwd(), "i18n-release-watch.json");
const dryRun = process.env.DRY_RUN === "1";
if (!project && !dryRun) throw new Error("BB_PROJECT_ID is not set");

async function json(url) {
  const response = await fetch(url, { headers: { "user-agent": "bb-plugin-i18n-release-watch" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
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

const latest = (await json("https://registry.npmjs.org/bb-app/latest")).version;
const current = (
  await json(`https://raw.githubusercontent.com/${repo}/main/dict/source/meta.json?t=${Date.now()}`)
).bbApp;
if (!newer(latest, current)) {
  if (dryRun) console.log(`up to date: dictionaries ${current}, bb ${latest}`);
  process.exit(0);
}

// The thread follows the runbook from main; without it there is nothing to run.
const runbook = await fetch(`https://raw.githubusercontent.com/${repo}/main/docs/RELEASE.md`, {
  method: "HEAD",
});
if (!runbook.ok) {
  if (dryRun) console.log("docs/RELEASE.md is not on main yet");
  process.exit(0);
}

const branch = `release/bb-${latest}`;
const pulls = await json(`https://api.github.com/repos/${repo}/pulls?state=all&head=${repo.split("/")[0]}:${branch}`);
if (pulls.length > 0) {
  // An update for this version was already opened: merged, waiting, or closed by hand.
  if (dryRun) console.log(`${branch}: pull request #${pulls[0].number} exists (${pulls[0].state})`);
  process.exit(0);
}

const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : {};
const started = state[latest];
// A thread that runs for more than two days without a pull request is stuck:
// start a fresh one, the user sees both.
if (started && Date.now() - started.at < 2 * 24 * 3600 * 1000) process.exit(0);

const prompt = [
  `bb ${latest} is out; the dictionaries of this plugin are at bb ${current}.`,
  `Update the translations for bb ${latest}: follow docs/RELEASE.md from start to end`,
  `(branch ${branch}). Work on your own, do not wait for answers; anything you cannot`,
  `decide goes into the pull request description as an open question.`,
].join(" ");

if (dryRun) {
  console.log(`would start a thread for bb ${latest} (dictionaries at ${current})`);
  process.exit(0);
}

const bb = process.env.BB_CLI || "bb";
const output = execFileSync(
  bb,
  [
    "thread", "create",
    "--project", project,
    "--new-environment", "worktree",
    "--base-branch", "main",
    "--provider", process.env.I18N_PROVIDER ?? "claude-code",
    "--permission-mode", "full",
    "--title", `Translations for bb ${latest}`,
    "--prompt", prompt,
    "--json",
  ],
  { encoding: "utf8" },
);
const thread = JSON.parse(output);
state[latest] = { thread: thread.id, at: Date.now() };
writeFileSync(stateFile, JSON.stringify(state, null, 1));
console.log(`bb ${latest} is out (dictionaries at ${current}); started thread ${thread.id}`);
