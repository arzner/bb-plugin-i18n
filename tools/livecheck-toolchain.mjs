#!/usr/bin/env node
/**
 * bb's plugin build toolchain for the live check's throwaway bb, ready
 * before the bb starts (#425).
 *
 * bb 0.52 builds a plugin it installs with a toolchain of its own (esbuild
 * and Tailwind), which it downloads with npm into
 * `<data>/plugins/toolchain-<versions>` on the first install of a data
 * directory. Every throwaway bb has a fresh data directory, so every run
 * downloaded it: a run whose download failed (`EAI_AGAIN
 * registry.npmjs.org` on a CI runner, an esbuild without its platform
 * package, #347) ended in `aborted: … bb plugin install failed`.
 *
 * Instead the run puts a toolchain there before the bb starts, the way bb
 * leaves one it downloaded: the same packages at the versions this bb pins,
 * installed by the same npm command, and bb's marker of a finished install.
 * bb's own check takes it (`isInstalled` of bb's plugin-build toolchain:
 * the marker's pins, and each pinned package at its version), and the
 * install builds without a download.
 *
 * - The versions are read from bb-app (`PLUGIN_TOOLCHAIN_PINS` of its
 *   server bundle), so a new bb release that pins other versions needs no
 *   edit here.
 * - The seed is optional. It is put only beside the code it was checked
 *   against: the part of bb's server bundle that names the directory and
 *   decides whether a toolchain there is installed, its fingerprint in
 *   KNOWN_TOOLCHAIN_CODE (versions and the bundler's numbered names left
 *   out). A bb whose code reads otherwise gets no seed and downloads its
 *   toolchain as before; the run's log says why. Never a toolchain bb would
 *   not take: one left where bb looks would keep it from putting its own
 *   there.
 * - The toolchain is kept per set of versions in the cache
 *   (`LIVECHECK_TOOLCHAINS`, default `~/.cache/bb-plugin-i18n`, next to the
 *   bb-app the check installs; CI keeps it in the Actions cache, the Docker
 *   image has one of its own) and copied into each throwaway bb's data
 *   directory. Before each use it is checked as bb checks it, and also for
 *   what bb does not check: each pinned package loads, its native binary for
 *   this platform included, and esbuild's binary runs (an npm that lost an
 *   optional platform package exits 0, #347). One that fails is installed
 *   again.
 * - The install is npm's, with a time limit per try and three tries
 *   (`EAI_AGAIN` is no error npm retries itself), into a staging directory
 *   that becomes the toolchain only once it passed the check.
 *
 * Usage (CI's cache step and the Docker image):
 *   node tools/livecheck-toolchain.mjs --bb-app <dir> [--cache <dir>] [--name]
 *
 *   --bb-app <dir>   the unpacked bb-app package whose toolchain to prepare
 *   --cache <dir>    where the toolchains are kept (default: LIVECHECK_TOOLCHAINS,
 *                    else ~/.cache/bb-plugin-i18n)
 *   --name           only print the toolchain's directory name for this bb
 *                    (`toolchain-<versions>`), e.g. for a cache key
 *
 * Exit code 0: the toolchain is ready (its directory on stdout; with --name
 * its name). 1: the install failed every try. 2: a wrong option. 3: this bb
 * gets no seed (its code is not the one checked; the reason on stderr): its
 * live check downloads the toolchain as before.
 *
 * Node's built-in modules only: the Docker image runs it before the
 * plugin's dependencies are installed.
 */
import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

/** bb-app's server bundle, which builds the plugins it installs. */
export const SERVER_BUNDLE = join("server", "dist", "start-server.js");

/** Where bb's toolchain code starts and where the part the seed relies on ends. */
const CODE_START = "var PLUGIN_TOOLCHAIN_PINS = {";
const CODE_END = "function errorPromoting(dir) {";
/** Where bb looks for it: `<data>/plugins` of the server's data directory. */
const PLACE = /\bresolvePluginBuildToolchain\(join\d*\(args\.dataDir, "plugins"\)/;

/**
 * Fingerprints (`toolchainCode`) of bb's toolchain code that the seed was
 * checked against: the directory's name (`toolchain-` and the pinned
 * versions joined by "-"), the marker `.bb-toolchain.json` with
 * `{ "pins": "<name>@<version>,…" }` (sorted), and a pinned package's
 * version read from its package.json as resolved from the directory.
 *
 * - bb 0.52.0.
 *
 * A bb release whose code has another fingerprint gets no seed (its log
 * line names the fingerprint): read its toolchain code, and if it still
 * takes a toolchain as `install` leaves it, add the fingerprint here
 * (docs/RELEASE.md).
 */
export const KNOWN_TOOLCHAIN_CODE = Object.freeze([
  "fcb71b0f323036bf92e0810e22df26532826f120f6e466dba6b52734792fe40b",
]);

/** A pin: an npm package name and an exact version. */
const PIN = /^(?:"(@[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*|[a-z0-9][a-z0-9._-]*)"|([a-z_$][a-z0-9_$]*)):\s*"(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)"$/;

/**
 * The fingerprint of bb's toolchain code: the text from CODE_START up to
 * CODE_END with the pinned versions left out (they may change with any
 * release) and the bundler's numbered names unnumbered (`join21`,
 * `version4`: the numbers move with the rest of the bundle), whitespace
 * collapsed; SHA-256, hex.
 */
export function toolchainCode(segment) {
  const pins = segment.indexOf("};");
  const normalized = (segment.slice(0, CODE_START.length) + segment.slice(pins))
    .replace(/\b([A-Za-z_$][A-Za-z_$]*?)\d+\b/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha256").update(normalized).digest("hex");
}

/**
 * What a bb-app's server bundle (`source`) wants of its toolchain:
 * `{ pins, name, marker }`: the pinned packages and versions in bb's order
 * (`[[name, version], …]`), the directory's name bb looks for in
 * `<data>/plugins`, and the text of its marker of an installed toolchain.
 * `{ error }` instead when the seed does not apply to this bb: no such code,
 * pins that do not read as pins, or code that is not the one checked
 * (`known`, KNOWN_TOOLCHAIN_CODE).
 */
export function toolchainSpec(source, known = KNOWN_TOOLCHAIN_CODE) {
  const start = source.indexOf(CODE_START);
  const end = start < 0 ? -1 : source.indexOf(CODE_END, start);
  if (start < 0 || end < 0) return { error: "its server has no plugin build toolchain code the seed knows" };
  if (source.indexOf(CODE_START, start + 1) >= 0) return { error: "its server has two plugin build toolchains" };
  const segment = source.slice(start, end);
  const close = segment.indexOf("};");
  if (close < 0) return { error: "its toolchain pins do not end" };
  const pins = [];
  for (const item of segment.slice(CODE_START.length, close).split(",")) {
    const text = item.trim();
    if (!text) continue;
    const match = PIN.exec(text);
    if (!match) return { error: `its toolchain pin ${JSON.stringify(text.slice(0, 80))} does not read as a package and a version` };
    pins.push([match[1] ?? match[2], match[3]]);
  }
  if (!pins.length) return { error: "it pins no toolchain packages" };
  if (new Set(pins.map(([name]) => name)).size !== pins.length) return { error: "it pins a package twice" };
  const code = toolchainCode(segment);
  if (!known.includes(code)) {
    return { error: `its toolchain code (fingerprint ${code.slice(0, 12)}) is not the one the seed was checked against`, code };
  }
  if (!PLACE.test(source)) return { error: "its server looks for the toolchain somewhere else than <data>/plugins" };
  const key = pins
    .map(([name, version]) => `${name}@${version}`)
    .sort()
    .join(",");
  return {
    pins,
    name: `toolchain-${pins.map(([, version]) => version).join("-")}`,
    marker: `${JSON.stringify({ pins: key }, null, 2)}\n`,
    code,
  };
}

/** `toolchainSpec` of the bb-app package in `app`. */
export function specOf(app, known = KNOWN_TOOLCHAIN_CODE) {
  let source;
  try {
    source = readFileSync(join(app, SERVER_BUNDLE), "utf8");
  } catch (error) {
    return { error: `bb-app at ${app} has no ${SERVER_BUNDLE} (${error.code ?? error.message})` };
  }
  return toolchainSpec(source, known);
}

/** Where the toolchains are kept: LIVECHECK_TOOLCHAINS, else the check's cache next to bb-app. */
export function cacheRoot(env = process.env) {
  if (env.LIVECHECK_TOOLCHAINS) return resolve(env.LIVECHECK_TOOLCHAINS);
  return join(env.XDG_CACHE_HOME || join(homedir(), ".cache"), "bb-plugin-i18n");
}

/** The marker bb writes once its toolchain is installed (and reads before it takes one). */
export const MARKER = ".bb-toolchain.json";
/** The package.json bb installs its toolchain under. */
const MANIFEST = `${JSON.stringify({ name: "bb-plugin-toolchain", private: true, version: "0.0.0" }, null, 2)}\n`;

/**
 * Runs in a Node of its own (`verify`): bb's check of a toolchain in a
 * directory (`toolchainFrom`: each pinned package, resolved from the
 * directory, has its pinned version in its package.json), then what bb does
 * not check: each one loads as bb loads it (`import()` of its resolved
 * file, which loads a native binding), and esbuild's binary for this
 * platform runs. Prints nothing and exits 0 when all holds; else the reason
 * on stderr, exit 1.
 */
const VERIFY = String.raw`
const { createRequire } = require("node:module");
const { existsSync, readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");
const { pathToFileURL } = require("node:url");
const [dir, pinsJson] = process.argv.slice(1);
const pins = JSON.parse(pinsJson);
const req = createRequire(join(dir, "noop.js"));
const fail = (text) => { console.error(text); process.exit(1); };
function packageDir(name) {
  let at;
  try { at = dirname(req.resolve(name)); } catch { return null; }
  for (let depth = 0; depth < 10; depth += 1) {
    const manifest = join(at, "package.json");
    if (existsSync(manifest)) {
      try { if (JSON.parse(readFileSync(manifest, "utf8")).name === name) return at; } catch { return null; }
    }
    const parent = dirname(at);
    if (parent === at) return null;
    at = parent;
  }
  return null;
}
(async () => {
  for (const [name, version] of pins) {
    const at = packageDir(name);
    if (at === null) fail(name + " is not there");
    const found = JSON.parse(readFileSync(join(at, "package.json"), "utf8")).version;
    if (found !== version) fail(name + " is " + found + ", not " + version);
  }
  for (const [name] of pins) {
    try { await import(pathToFileURL(req.resolve(name)).href); } catch (error) { fail(name + " does not load: " + String(error && error.message).split("\n")[0]); }
  }
  if (pins.some(([name]) => name === "esbuild")) {
    try {
      const esbuild = await import(pathToFileURL(req.resolve("esbuild")).href);
      const { code } = await esbuild.transform("let a = 1", { minify: true });
      if (!code.includes("let a=1")) fail("esbuild's binary wrote " + JSON.stringify(code));
      esbuild.stop?.();
    } catch (error) {
      fail("esbuild's binary does not run: " + String(error && error.message).split("\n")[0]);
    }
  }
})();
`;

/**
 * Runs `command` with `args` and resolves with `{ status, signal, stderr,
 * timedOut }`; after `timeoutMs` its process group gets SIGTERM, and
 * SIGKILL 10 s later.
 */
function runFor(command, args, { env, cwd, timeoutMs }) {
  return new Promise((done) => {
    const child = spawn(command, args, { env, cwd, detached: true, stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    let timedOut = false;
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk).slice(-8000);
    });
    const kill = (signal) => {
      try {
        process.kill(-child.pid, signal);
      } catch {}
    };
    let hard = null;
    const timer = setTimeout(() => {
      timedOut = true;
      kill("SIGTERM");
      hard = setTimeout(() => kill("SIGKILL"), 10000);
    }, timeoutMs);
    const end = (status, signal, error = null) => {
      clearTimeout(timer);
      clearTimeout(hard);
      done({ status, signal, stderr: error ? String(error.message ?? error) : stderr, timedOut });
    };
    child.on("error", (error) => end(null, null, error));
    child.on("exit", (status, signal) => end(status, signal));
  });
}

/** The last lines of what a command wrote to stderr, on one line. */
const said = (stderr, lines = 4) =>
  stderr
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-lines)
    .join(" | ")
    .slice(-400);

/**
 * Checks the toolchain in `dir` against `pins` (VERIFY). Resolves with null
 * when it holds, else with the reason.
 */
export async function verify(dir, pins, { env = process.env, node = process.execPath, timeoutMs = 60000 } = {}) {
  if (!existsSync(join(dir, MARKER))) return `${MARKER} is missing`;
  const result = await runFor(node, ["-e", VERIFY, dir, JSON.stringify(pins)], { env, cwd: dir, timeoutMs });
  if (result.timedOut) return `the check did not finish within ${timeoutMs / 1000}s`;
  if (result.status === 0) return null;
  return said(result.stderr) || `the check failed (${result.signal ?? `exit code ${result.status}`})`;
}

/** How long the staging directories of a killed install are left alone. */
const STAGING_STALE_MS = 24 * 60 * 60 * 1000;
const stagingOf = (name) => `.${name}.staging-`;

/** Removes staging directories of `name` in `root` that a killed install left, a day after. */
function sweepStaging(root, name, now = Date.now()) {
  let entries = [];
  try {
    entries = readdirSync(root);
  } catch {
    return;
  }
  for (const entry of entries) {
    if (!entry.startsWith(stagingOf(name))) continue;
    const path = join(root, entry);
    try {
      if (now - statSync(path).mtimeMs > STAGING_STALE_MS) rmSync(path, { recursive: true, force: true });
    } catch {}
  }
}

/**
 * The toolchain of `spec` in `root` (`cacheRoot`), checked (`verify`);
 * installed first when there is none or it fails the check. Resolves with
 * its directory; throws when it cannot be made ready.
 *
 * The install is bb's: `npm install --prefix <staging> --ignore-scripts
 * --no-audit --no-fund --no-package-lock <name>@<version>…` beside bb's
 * package.json, then bb's marker. `tries` tries of `timeoutMs` each, `pauseMs`
 * times the try's number between them, each in a staging directory of its
 * own that is renamed into place once it passed the check.
 * `npm`: the npm command, `[command, …args before "install"]`.
 */
export async function prepare(spec, root, {
  env = process.env,
  log = () => {},
  tries = 3,
  timeoutMs = 3 * 60000,
  pauseMs = 15000,
  npm = ["npm"],
  node = process.execPath,
} = {}) {
  const dir = join(root, spec.name);
  if (existsSync(dir)) {
    const why = await verify(dir, spec.pins, { env, node });
    if (why === null) return dir;
    log(`toolchain ${dir} fails the check (${why}); installing it again`);
    rmSync(dir, { recursive: true, force: true });
  }
  mkdirSync(root, { recursive: true });
  sweepStaging(root, spec.name);
  const packages = spec.pins.map(([name, version]) => `${name}@${version}`);
  let failure = null;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    const staging = join(root, `${stagingOf(spec.name)}${randomUUID()}`);
    try {
      mkdirSync(staging);
      writeFileSync(join(staging, "package.json"), MANIFEST);
      const [command, ...before] = npm;
      const args = [...before, "install", "--prefix", staging, "--ignore-scripts", "--no-audit", "--no-fund", "--no-package-lock", ...packages];
      log(`toolchain: npm install ${packages.join(" ")} (try ${attempt} of ${tries})`);
      const result = await runFor(command, args, { env, cwd: staging, timeoutMs });
      if (result.timedOut) failure = `npm install did not finish within ${timeoutMs / 1000}s`;
      else if (result.status !== 0) failure = `npm install failed (${result.signal ?? `exit code ${result.status}`}): ${said(result.stderr)}`;
      else {
        writeFileSync(join(staging, MARKER), spec.marker);
        failure = await verify(staging, spec.pins, { env, node });
        if (failure === null) {
          try {
            renameSync(staging, dir);
          } catch (error) {
            // Another run put it there first: theirs, if it holds.
            if (!existsSync(dir) || (await verify(dir, spec.pins, { env, node })) !== null) throw error;
          }
          return dir;
        }
        failure = `the installed toolchain fails the check: ${failure}`;
      }
    } catch (error) {
      failure = String(error?.message ?? error).split("\n")[0];
    } finally {
      rmSync(staging, { recursive: true, force: true });
    }
    log(`toolchain: try ${attempt} of ${tries} failed: ${failure}`);
    if (attempt < tries) await new Promise((wait) => setTimeout(wait, pauseMs * attempt));
  }
  throw new Error(`bb's plugin build toolchain not installed (${tries} tries): ${failure}`);
}

/**
 * Puts the toolchain bb-app `app` wants into the data directory `dataDir`
 * of a bb that has not started yet (`<dataDir>/plugins/<name>`), from the
 * cache at `root` (`prepare`). Resolves with `{ seeded: true, name, from }`,
 * or `{ seeded: false, reason }` when the seed does not apply to this bb or
 * the toolchain could not be made ready: the bb then downloads its own.
 * `known`: the fingerprints of checked code (KNOWN_TOOLCHAIN_CODE); `copy`:
 * how the toolchain is copied (`cpSync`). A copy that fails leaves nothing
 * where bb looks.
 */
export async function seed({ app, dataDir, root = cacheRoot(), known = KNOWN_TOOLCHAIN_CODE, copy = cpSync, ...options }) {
  const spec = specOf(app, known);
  if (spec.error) return { seeded: false, reason: `bb-app ${app}: ${spec.error}` };
  let from;
  try {
    from = await prepare(spec, root, options);
  } catch (error) {
    return { seeded: false, reason: String(error?.message ?? error).split("\n")[0] };
  }
  const target = join(dataDir, "plugins", spec.name);
  if (existsSync(target)) return { seeded: false, reason: `${target} is there already` };
  try {
    mkdirSync(dirname(target), { recursive: true });
    // npm's links in node_modules/.bin are relative: kept as they are.
    copy(from, target, { recursive: true, verbatimSymlinks: true, errorOnExist: true, force: false });
  } catch (error) {
    // Half a toolchain where bb looks would keep it from putting its own there.
    rmSync(target, { recursive: true, force: true });
    return { seeded: false, reason: `not copied into ${target} (${String(error?.message ?? error).split("\n")[0]})` };
  }
  return { seeded: true, name: spec.name, from, target };
}

/** The message bb's server logs when it downloads the toolchain itself. */
export const DOWNLOAD_LOG = "downloading the plugin build toolchain";

/**
 * Whether bb's logs in `dataDir` (`logs/*.log` of its server) say it
 * downloaded its toolchain itself: then a seed was not taken.
 */
export function downloadedItself(dataDir) {
  const logs = join(dataDir, "logs");
  let names = [];
  try {
    names = readdirSync(logs).filter((name) => name.endsWith(".log"));
  } catch {
    return false;
  }
  return names.some((name) => {
    try {
      return readFileSync(join(logs, name), "utf8").includes(DOWNLOAD_LOG);
    } catch {
      return false;
    }
  });
}

/** The exit code for a bb that gets no seed. */
export const NO_SEED = 3;

async function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        "bb-app": { type: "string" },
        cache: { type: "string" },
        name: { type: "boolean", default: false },
      },
    }));
    if (!values["bb-app"]) throw new Error("--bb-app <dir> is required");
  } catch (error) {
    console.error(`[livecheck-toolchain] ${error.message}`);
    process.exit(2);
  }
  const spec = specOf(values["bb-app"]);
  if (spec.error) {
    console.error(`[livecheck-toolchain] no toolchain seed for this bb: ${spec.error}`);
    process.exit(NO_SEED);
  }
  if (values.name) {
    console.log(spec.name);
    return;
  }
  const root = values.cache ? resolve(values.cache) : cacheRoot();
  try {
    const dir = await prepare(spec, root, { log: (text) => console.error(`[livecheck-toolchain] ${text}`) });
    console.log(dir);
  } catch (error) {
    console.error(`[livecheck-toolchain] ${error.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
