#!/usr/bin/env node
/**
 * Installs tools/release-watch.mjs from main into the release watch automation.
 *
 * Meant to run as a disabled bb script automation in the same project as the
 * watch (see docs/RELEASE.md): the maintainer presses "Run now" when the watch
 * reports that its copy is out of date. It never runs on a schedule.
 *
 * It takes the current commit of main, downloads tools/release-watch.mjs and
 * this file from that commit, and stores them with `bb automation update` in
 * the watch automation (found by name, ids are local to each bb) and in this
 * automation, so neither copy goes stale. The downloaded files are only
 * installed, never executed here. Other settings of both automations
 * (schedule, environment, enabled state) stay as they are.
 *
 * Output: one line naming the commit of main that is now installed. Any
 * failure exits non-zero.
 *
 * Environment (bb injects the first three into automations):
 *   BB_PROJECT_ID      project of both automations (required)
 *   BB_AUTOMATION_ID   this automation; without it only the watch is updated
 *   BB_CLI             bb CLI to use (default: bb on PATH)
 *   I18N_REPO          GitHub owner/name (default: arzner/bb-plugin-i18n)
 *   I18N_REF          branch to install from (default: main; for tests)
 *   I18N_WATCH_NAME    name of the watch automation
 *                      (default: bb release watch (i18n))
 *   DRY_RUN=1          report what would be installed, change nothing
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const repo = process.env.I18N_REPO ?? "arzner/bb-plugin-i18n";
const ref = process.env.I18N_REF || "main";
const project = process.env.BB_PROJECT_ID;
const self = process.env.BB_AUTOMATION_ID;
const watchName = process.env.I18N_WATCH_NAME ?? "bb release watch (i18n)";
const dryRun = process.env.DRY_RUN === "1";
const bb = process.env.BB_CLI || "bb";
if (!project) throw new Error("BB_PROJECT_ID is not set");

async function github(path, accept) {
  const url = `https://api.github.com/repos/${repo}/${path}`;
  const response = await fetch(url, {
    headers: { "user-agent": "bb-plugin-i18n-release-watch", accept },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

/** Raw content of `path` at `sha`; refuses anything that is not a node script. */
async function download(path, sha) {
  const text = await (await github(`contents/${path}?ref=${sha}`, "application/vnd.github.raw")).text();
  if (!text.startsWith("#!/usr/bin/env node")) throw new Error(`${path} at ${sha} is not a node script`);
  return text;
}

function bbJson(args) {
  return JSON.parse(execFileSync(bb, [...args, "--json"], { encoding: "utf8" }));
}

const commit = await (await github(`commits/${ref}`, "application/vnd.github+json")).json();
const sha = commit.sha;
const short = sha.slice(0, 7);
const subject = commit.commit.message.split("\n")[0];
const date = commit.commit.committer.date.slice(0, 10);

const list = bbJson(["automation", "list", "--project", project]);
const automations = Array.isArray(list) ? list : list.automations;
const watches = automations.filter(
  (automation) => automation.name === watchName && automation.execution?.mode === "script",
);
if (watches.length !== 1) {
  throw new Error(`expected one script automation named "${watchName}" in this project, found ${watches.length}`);
}
const watch = watches[0];
if (watch.id === self) throw new Error(`"${watchName}" is this automation; name the watch with I18N_WATCH_NAME`);

const installs = [{ id: watch.id, name: watchName, file: "release-watch.mjs" }];
if (self) installs.push({ id: self, name: "this automation", file: "release-watch-update.mjs" });

const work = mkdtempSync(join(tmpdir(), "i18n-release-watch-"));
try {
  for (const install of installs) {
    // The stored file keeps this name, so download into a file of the same name.
    install.path = join(work, install.file);
    writeFileSync(install.path, await download(`tools/${install.file}`, sha));
  }
  const what = `${ref} at ${short} (${date}, "${subject}")`;
  const where = installs.map((install) => `${install.name} (${install.id})`).join(" and ");
  if (dryRun) {
    console.log(`would install ${what} into ${where}`);
  } else {
    for (const install of installs) {
      execFileSync(bb, [
        "automation", "update", install.id,
        "--project", project,
        "--script-file", install.path,
      ], { stdio: ["ignore", "ignore", "inherit"] });
    }
    console.log(`installed ${what} into ${where}`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
