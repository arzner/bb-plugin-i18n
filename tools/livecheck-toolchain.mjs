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
 *   KNOWN_TOOLCHAIN_CODE (the pinned versions and the bundler's numbered
 *   names left out, every string and the packages' names and order kept).
 *   A bb whose code reads otherwise gets no seed and downloads its
 *   toolchain as before; the run's log says why. Never a toolchain bb would
 *   not take: one left where bb looks would keep it from putting its own
 *   there.
 * - The toolchain is kept per set of versions in the cache
 *   (`LIVECHECK_TOOLCHAINS`, default `~/.cache/bb-plugin-i18n`, next to the
 *   bb-app the check installs; CI keeps it in the Actions cache, the Docker
 *   image has one of its own) and copied into each throwaway bb's data
 *   directory. It is checked as bb checks it (its marker's pins, each pinned
 *   package at its version), and also for what bb does not check: each
 *   pinned package lies in the toolchain itself and loads, its native binary
 *   for this platform included, and esbuild's binary runs (an npm that lost
 *   an optional platform package exits 0, #347). One in the cache that
 *   fails is installed again, under a lock of its own (two runs never
 *   repair one at once); the copy in the data directory is checked again,
 *   where bb will read it, and taken away when it fails.
 * - The install is npm's, with a time limit per try, three tries and a time
 *   for all of them (`EAI_AGAIN` is no error npm retries itself), into a
 *   staging directory that becomes the toolchain only once it passed the
 *   check. A try that runs out of time loses its whole process group.
 *
 * Usage (CI's cache step and the Docker image):
 *   node tools/livecheck-toolchain.mjs --bb-app <dir> [--cache <dir>] [--budget <s>] [--name]
 *
 *   --bb-app <dir>   the unpacked bb-app package whose toolchain to prepare
 *   --cache <dir>    where the toolchains are kept (default: LIVECHECK_TOOLCHAINS,
 *                    else ~/.cache/bb-plugin-i18n)
 *   --budget <s>     seconds for the check and the install with all its tries
 *                    (default 360)
 *   --name           only print the toolchain's directory name for this bb
 *                    (`toolchain-<versions>`), e.g. for a cache key
 *
 * Exit code 0: the toolchain is ready (its directory on stdout; with --name
 * its name). 1: the install failed every try, or its time ran out. 2: a
 * wrong option. 3: this bb gets no seed (its code is not the one checked;
 * the reason on stderr): its live check downloads the toolchain as before.
 *
 * `LIVECHECK_TOOLCHAIN_SEED=off` turns the seed off for a live check (CI's
 * action sets it after an install that failed: the run does not try again).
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
 * takes a toolchain as `prepare` leaves it, add the fingerprint here
 * (docs/RELEASE.md).
 */
export const KNOWN_TOOLCHAIN_CODE = Object.freeze([
  "e544be0fee9b1ce7d1fccb92af84a7965b6a6b83117f4dcda5f295d908ccb992",
]);

/** A pin: an npm package name and an exact version. */
const PIN = /^(?:"(@[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*|[a-z0-9][a-z0-9._-]*)"|([a-z_$][a-z0-9_$]*)):\s*"(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)"$/;

/**
 * `code` split into its code and its string literals (quoted and template
 * texts, a template's `${…}` code again), each piece `{ code, text }`. Good
 * enough for the bundled code the fingerprint reads, which has no regular
 * expression literals or comments: where it had, the fingerprint would
 * only change.
 */
export function codePieces(code) {
  const pieces = [];
  let buffer = "";
  let index = 0;
  let depth = 0;
  const frames = [];
  const flush = () => {
    if (buffer) pieces.push({ code: true, text: buffer });
    buffer = "";
  };
  // From inside a template: its text up to the end, or up to a `${`; true when code follows.
  const template = () => {
    let text = "";
    while (index < code.length) {
      const char = code[index];
      if (char === "\\") {
        text += code.slice(index, index + 2);
        index += 2;
      } else if (char === "`") {
        pieces.push({ code: false, text: `${text}\`` });
        index += 1;
        return false;
      } else if (char === "$" && code[index + 1] === "{") {
        pieces.push({ code: false, text: `${text}\${` });
        index += 2;
        return true;
      } else {
        text += char;
        index += 1;
      }
    }
    pieces.push({ code: false, text });
    return false;
  };
  const enter = () => {
    if (template()) {
      frames.push(depth);
      depth = 0;
    }
  };
  while (index < code.length) {
    const char = code[index];
    if (char === '"' || char === "'") {
      flush();
      let end = index + 1;
      while (end < code.length && code[end] !== char) end += code[end] === "\\" ? 2 : 1;
      pieces.push({ code: false, text: code.slice(index, end + 1) });
      index = end + 1;
    } else if (char === "`") {
      flush();
      pieces.push({ code: false, text: "`" });
      index += 1;
      enter();
    } else if (char === "}" && depth === 0 && frames.length) {
      flush();
      pieces.push({ code: false, text: "}" });
      index += 1;
      depth = frames.pop();
      enter();
    } else {
      if (char === "{") depth += 1;
      else if (char === "}") depth -= 1;
      buffer += char;
      index += 1;
    }
  }
  flush();
  return pieces;
}

/** Stands for a string literal while the code around it is normalized. */
const LITERAL = "\u0001";

/**
 * `code` (string literals as LITERAL) with the bundler's numbered names
 * unnumbered (`join21`, `version4`, `require2`: esbuild numbers a binding
 * that another one of the bundle would shadow, and the numbers move with
 * the rest of the bundle). A member's name (`parsed.pins2`) and an object
 * literal's key, shorthand ones too (`{ pins2: … }`, `{ pins2 }`), are no
 * bindings and keep their numbers: they are what bb reads and writes.
 */
export function unnumbered(code) {
  return code.replace(/\b([A-Za-z_$][A-Za-z_$]*?)\d+\b/g, (whole, name, offset, text) => {
    const before = text.slice(0, offset).trimEnd().slice(-1);
    const after = text.slice(offset + whole.length).trimStart().charAt(0);
    if (before === ".") return whole;
    if ((before === "{" || before === ",") && [":", "}", ","].includes(after)) return whole;
    return name;
  });
}

/**
 * The fingerprint of bb's toolchain code (`segment`, from CODE_START up to
 * CODE_END, its pins `pins`): the pins with their names and order and
 * without their versions (they may change with any release), the rest with
 * its bindings unnumbered (`unnumbered`) and the whitespace of its code
 * collapsed; every string literal as it is. SHA-256, hex.
 */
export function toolchainCode(segment, pins) {
  const pieces = codePieces(segment.slice(segment.indexOf("};")));
  const literals = pieces.filter(({ code }) => !code).map(({ text }) => text);
  const masked = pieces.map(({ code, text }) => (code ? text : LITERAL)).join("");
  let index = 0;
  const normalized = unnumbered(masked)
    .replace(/\s+/g, " ")
    .trim()
    .replace(new RegExp(LITERAL, "g"), () => literals[index++]);
  const names = pins.map(([name]) => `${JSON.stringify(name)}: "<version>"`).join(",");
  return createHash("sha256").update(`${CODE_START}${names}${normalized}`).digest("hex");
}

/** Why a bb gets no seed, for a caller to tell from a seed that failed (`seed`'s `code`). */
export const UNCHECKED = "unchecked-bb";

/**
 * What a bb-app's server bundle (`source`) wants of its toolchain:
 * `{ pins, name, pinKey, marker, code }`: the pinned packages and versions
 * in bb's order (`[[name, version], …]`), the directory's name bb looks for
 * in `<data>/plugins`, the marker's `pins` and the marker's text bb writes
 * for an installed toolchain. `{ error }` instead when the seed does not
 * apply to this bb: no such code, pins that do not read as pins, code that
 * is not the one checked (`known`, KNOWN_TOOLCHAIN_CODE, and `code` with
 * its fingerprint), or a toolchain bb looks for elsewhere.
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
  const code = toolchainCode(segment, pins);
  if (!known.includes(code)) {
    return { error: `its toolchain code (fingerprint ${code.slice(0, 12)}) is not the one the seed was checked against`, code };
  }
  if (!PLACE.test(source)) return { error: "its server looks for the toolchain somewhere else than <data>/plugins" };
  const pinKey = pins
    .map(([name, version]) => `${name}@${version}`)
    .sort()
    .join(",");
  return {
    pins,
    name: `toolchain-${pins.map(([, version]) => version).join("-")}`,
    pinKey,
    marker: `${JSON.stringify({ pins: pinKey }, null, 2)}\n`,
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
 * not check: each one lies in the directory itself (not in a `node_modules`
 * above it, which a copy elsewhere would not have), loads as bb loads it
 * (`import()` of its resolved file, which loads a native binding), and
 * esbuild's binary for this platform runs. Prints nothing and exits 0 when
 * all holds; else the reason on stderr, exit 1.
 */
const VERIFY = String.raw`
const { createRequire } = require("node:module");
const { existsSync, readFileSync, realpathSync } = require("node:fs");
const { dirname, join, sep } = require("node:path");
const { pathToFileURL } = require("node:url");
const [dir, pinsJson] = process.argv.slice(1);
const pins = JSON.parse(pinsJson);
const req = createRequire(join(dir, "noop.js"));
const inside = realpathSync(dir) + sep;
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
    if (!realpathSync(at).startsWith(inside)) fail(name + " is not in the toolchain but in " + at);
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

/** The error of a preparation the run's end called off (`signal`). */
export const aborted = () => Object.assign(new Error("called off: the run is ending"), { aborted: true });

/**
 * Runs `command` with `args` in a process group of its own and resolves
 * with `{ status, signal, stderr, timedOut, aborted }`. After `timeoutMs`,
 * or once `abort` (an AbortSignal) fires, the group gets SIGTERM, and
 * SIGKILL once its leader has exited or 10 s later: a child that outlives
 * the leader (npm's) goes too.
 */
export function runFor(command, args, { env, cwd, timeoutMs, abort = null }) {
  if (abort?.aborted) return Promise.resolve({ status: null, signal: null, stderr: "", timedOut: false, aborted: true });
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
    let calledOff = false;
    const stop = () => {
      if (hard !== null) return;
      kill("SIGTERM");
      hard = setTimeout(() => kill("SIGKILL"), 10000);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      stop();
    }, timeoutMs);
    const onAbort = () => {
      calledOff = true;
      clearTimeout(timer);
      stop();
    };
    abort?.addEventListener("abort", onAbort, { once: true });
    const end = (status, signal, error = null) => {
      clearTimeout(timer);
      clearTimeout(hard);
      abort?.removeEventListener("abort", onAbort);
      // What of the group is left after a try that ran out of time or was called off.
      if (timedOut || calledOff) kill("SIGKILL");
      done({ status, signal, stderr: error ? String(error.message ?? error) : stderr, timedOut, aborted: calledOff });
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

/** How long a check of a toolchain may take (it takes about 0.3 s). */
const VERIFY_MS = 30000;

/**
 * Checks the toolchain in `dir` against `spec` (`toolchainSpec`): bb's
 * marker with this bb's pins, as bb reads it, then VERIFY. Resolves with
 * null when it holds, else with the reason; throws `aborted()` when `abort`
 * called it off.
 */
export async function verify(dir, spec, { env = process.env, node = process.execPath, timeoutMs = VERIFY_MS, abort = null } = {}) {
  let marker;
  try {
    marker = JSON.parse(readFileSync(join(dir, MARKER), "utf8"));
  } catch (error) {
    return error.code === "ENOENT" ? `${MARKER} is missing` : `${MARKER} does not read (${String(error.message).split("\n")[0]})`;
  }
  if (typeof marker !== "object" || marker === null || marker.pins !== spec.pinKey) {
    return `${MARKER} names other pins (${JSON.stringify(marker?.pins ?? null)}), not ${spec.pinKey}`;
  }
  const result = await runFor(node, ["-e", VERIFY, dir, JSON.stringify(spec.pins)], { env, cwd: dir, timeoutMs, abort });
  // Called off, the check tells nothing: no toolchain is taken away for it.
  if (result.aborted) throw aborted();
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

/** Waits `ms`, less when `abort` fires (then it throws `aborted()`). */
const sleep = (ms, abort = null) =>
  new Promise((wait, fail) => {
    if (abort?.aborted) return fail(aborted());
    const onAbort = () => {
      clearTimeout(timer);
      fail(aborted());
    };
    const timer = setTimeout(() => {
      abort?.removeEventListener("abort", onAbort);
      wait();
    }, ms);
    abort?.addEventListener("abort", onAbort, { once: true });
  });

/** Whether the process `pid` is gone. */
function gone(pid) {
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return error.code === "ESRCH";
  }
}

/** How long a lock is held at most before it counts as left by a killed run. */
const LOCK_STALE_MS = 30 * 60000;

/** The holder of a lock directory: `{ token, pid }`, null without one (yet). */
function holderOf(lock) {
  try {
    const token = readFileSync(join(lock, "owner"), "utf8").trim();
    return { token, pid: Number(token.split(" ")[0]) };
  } catch {
    return null;
  }
}

/** How long ago `path` changed, ms; Infinity when it is gone. */
function ageOf(path) {
  try {
    return Date.now() - statSync(path).mtimeMs;
  } catch {
    return Infinity;
  }
}

/**
 * Runs `action` holding the lock of the toolchain `name` in `root` (the
 * directory `.<name>.lock`, made atomically, its `owner` the holder's pid
 * and a token of its own): two runs never repair or install one toolchain
 * at once. Waits until `deadline` (ms since the epoch), or until `abort`
 * fires. A lock whose holder is gone, one older than LOCK_STALE_MS, or one
 * without a holder after a minute is taken over, under a second lock
 * (`.<name>.lock.takeover`) and only while it is still the one found
 * stale: two runs never both take one over. Only its own holder removes a
 * lock.
 */
export async function withLock(root, name, deadline, action, { abort = null } = {}) {
  const lock = join(root, `.${name}.lock`);
  const takeover = `${lock}.takeover`;
  const token = `${process.pid} ${randomUUID()}`;
  mkdirSync(root, { recursive: true });
  const take = () => {
    try {
      mkdirSync(lock);
    } catch (error) {
      if (error.code === "EEXIST") return false;
      throw error;
    }
    writeFileSync(join(lock, "owner"), `${token}\n`);
    return true;
  };
  for (;;) {
    if (abort?.aborted) throw aborted();
    if (take()) break;
    const seen = holderOf(lock);
    // Gone in between (its holder let it go): take it the usual way.
    if (!existsSync(lock)) continue;
    // A holder that is gone, a lock older than any run holds one, or one
    // whose holder never wrote itself in (killed in between).
    const staleNow = (holder) =>
      holder
        ? ageOf(lock) > LOCK_STALE_MS || (Number.isInteger(holder.pid) && holder.pid > 0 && gone(holder.pid))
        : existsSync(lock) && ageOf(lock) > 60000;
    const stale = staleNow(seen);
    if (stale) {
      let mine = false;
      try {
        mkdirSync(takeover);
        mine = true;
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        // One left by a run killed in its moment there.
        if (ageOf(takeover) > 10000) rmSync(takeover, { recursive: true, force: true });
      }
      if (mine) {
        try {
          // Still the lock found stale: the same holder, stale still (a
          // lock just taken anew has no holder yet and is not old).
          const now = holderOf(lock);
          if ((now?.token ?? null) === (seen?.token ?? null) && staleNow(now)) {
            rmSync(lock, { recursive: true, force: true });
            if (take()) break;
          }
        } finally {
          rmSync(takeover, { recursive: true, force: true });
        }
      }
      await sleep(100, abort);
      continue;
    }
    if (Date.now() > deadline) throw new Error(`another run holds ${lock}`);
    await sleep(500, abort);
  }
  try {
    return await action();
  } finally {
    if (holderOf(lock)?.token === token) rmSync(lock, { recursive: true, force: true });
  }
}

/**
 * A file of the check's own in a toolchain it installed: a token of that
 * install, whether a toolchain is still the one a copy was made of (an
 * inode can come back for the next directory). bb reads only its marker
 * and the packages.
 */
export const GENERATION = ".livecheck-generation";

/** The token of the install of the toolchain in `dir` (`GENERATION`); null without one. */
const identityOf = (dir) => {
  try {
    return readFileSync(join(dir, GENERATION), "utf8").trim() || null;
  } catch {
    return null;
  }
};

/** The time for the check and the install with all its tries (`prepare`'s `budgetMs`). */
export const PREPARE_BUDGET_MS = 6 * 60000;

/**
 * The toolchain of `spec` in `root` (`cacheRoot`), checked (`verify`);
 * installed first when there is none or it fails the check. `replace`:
 * the install's token (`GENERATION`) of a toolchain whose copy failed where bb
 * reads it, installed again if it is still that one (another run may have
 * replaced it already: then that one is checked). Resolves with its
 * directory; throws when it cannot be made ready within `budgetMs`, and
 * `aborted()` once `abort` (an AbortSignal: the run is ending) fires,
 * leaving the toolchain as it is.
 *
 * A toolchain that holds is taken as it is. Otherwise, holding the lock of
 * its name (`withLock`), it is checked again (another run may have made
 * it in the meantime), then removed and installed as bb installs it: `npm
 * install --prefix <staging> --ignore-scripts --no-audit --no-fund
 * --no-package-lock <name>@<version>…` beside bb's package.json, then bb's
 * marker. At most `tries` tries of at most `timeoutMs` each, `pauseMs`
 * times the try's number between them, all within `budgetMs`; each in a
 * staging directory of its own that is renamed into place once it passed
 * the check. `npm`: the npm command, `[command, …args before "install"]`.
 */
export async function prepare(spec, root, {
  env = process.env,
  log = () => {},
  tries = 3,
  timeoutMs = 3 * 60000,
  pauseMs = 15000,
  budgetMs = PREPARE_BUDGET_MS,
  npm = ["npm"],
  node = process.execPath,
  replace = null,
  abort = null,
} = {}) {
  const deadline = Date.now() + budgetMs;
  const dir = join(root, spec.name);
  sweepStaging(root, spec.name);
  const check = (at) =>
    verify(at, spec, { env, node, abort, timeoutMs: Math.max(1000, Math.min(VERIFY_MS, deadline - Date.now())) });
  if (replace === null && existsSync(dir) && (await check(dir)) === null) return dir;
  return withLock(root, spec.name, deadline, async () => {
    if (existsSync(dir)) {
      const why = replace !== null && (identityOf(dir) ?? "") === replace ? "it fails where it is copied" : await check(dir);
      if (why === null) return dir;
      if (abort?.aborted) throw aborted();
      log(`toolchain ${dir} fails the check (${why}); installing it again`);
      rmSync(dir, { recursive: true, force: true });
    }
    const packages = spec.pins.map(([name, version]) => `${name}@${version}`);
    let failure = null;
    for (let attempt = 1; attempt <= tries; attempt += 1) {
      if (abort?.aborted) throw aborted();
      // Room for the check after the install.
      const left = deadline - Date.now() - 5000;
      if (left < 10000) {
        failure = `${failure ? `${failure}; ` : ""}its time (${Math.round(budgetMs / 1000)}s) ran out`;
        break;
      }
      const staging = join(root, `${stagingOf(spec.name)}${randomUUID()}`);
      try {
        mkdirSync(staging);
        writeFileSync(join(staging, "package.json"), MANIFEST);
        const [command, ...before] = npm;
        const args = [...before, "install", "--prefix", staging, "--ignore-scripts", "--no-audit", "--no-fund", "--no-package-lock", ...packages];
        log(`toolchain: npm install ${packages.join(" ")} (try ${attempt} of ${tries})`);
        const limit = Math.min(timeoutMs, left);
        const result = await runFor(command, args, { env, cwd: staging, timeoutMs: limit, abort });
        if (result.aborted) throw aborted();
        if (result.timedOut) failure = `npm install did not finish within ${Math.round(limit / 1000)}s`;
        else if (result.status !== 0) failure = `npm install failed (${result.signal ?? `exit code ${result.status}`}): ${said(result.stderr)}`;
        else {
          writeFileSync(join(staging, MARKER), spec.marker);
          writeFileSync(join(staging, GENERATION), `${randomUUID()}\n`);
          failure = await check(staging);
          if (failure === null) {
            renameSync(staging, dir);
            return dir;
          }
          failure = `the installed toolchain fails the check: ${failure}`;
        }
      } catch (error) {
        if (error?.aborted) throw error;
        failure = String(error?.message ?? error).split("\n")[0];
      } finally {
        rmSync(staging, { recursive: true, force: true });
      }
      log(`toolchain: try ${attempt} of ${tries} failed: ${failure}`);
      const pause = pauseMs * attempt;
      if (attempt < tries && Date.now() + pause < deadline) await sleep(pause, abort);
    }
    throw new Error(`bb's plugin build toolchain not installed (${tries} tries): ${failure}`);
  }, { abort });
}

/** `LIVECHECK_TOOLCHAIN_SEED=off`: no seed for this run. */
export const SEED_SWITCH = "LIVECHECK_TOOLCHAIN_SEED";

/**
 * Puts the toolchain bb-app `app` wants into the data directory `dataDir`
 * of a bb that has not started yet (`<dataDir>/plugins/<name>`), from the
 * cache at `root` (`prepare`), and checks the copy where bb will read it.
 * Resolves with `{ seeded: true, name, from, target }`, or `{ seeded:
 * false, code, reason }` when there is none: the bb then downloads its own.
 * `code` is UNCHECKED for a bb the seed does not apply to (its code is not
 * the one checked), "off" when SEED_SWITCH turned it off, "not-ready" when
 * the toolchain could not be made ready, "not-copied" when the copy failed
 * or failed its check twice (the second time after the cache's toolchain
 * was installed again, unless another run had replaced it), "aborted" when
 * `abort` (the run is ending) called it off: then nothing of the cache is
 * taken away. A copy that fails leaves nothing where bb looks.
 * `known`: the fingerprints of checked code (KNOWN_TOOLCHAIN_CODE); `copy`:
 * how the toolchain is copied (`cpSync`).
 */
export async function seed({ app, dataDir, root = cacheRoot(), known = KNOWN_TOOLCHAIN_CODE, copy = cpSync, ...options }) {
  const env = options.env ?? process.env;
  if (env[SEED_SWITCH] === "off") return { seeded: false, code: "off", reason: `${SEED_SWITCH}=off` };
  const spec = specOf(app, known);
  if (spec.error) return { seeded: false, code: UNCHECKED, reason: `bb-app ${app}: ${spec.error}` };
  const target = join(dataDir, "plugins", spec.name);
  if (existsSync(target)) return { seeded: false, code: "not-copied", reason: `${target} is there already` };
  const calledOff = () => ({ seeded: false, code: "aborted", reason: "called off: the run is ending" });
  let failure = null;
  let replace = null;
  for (const again of [false, true]) {
    let from;
    try {
      from = await prepare(spec, root, { ...options, replace });
    } catch (error) {
      if (error?.aborted) return calledOff();
      return { seeded: false, code: "not-ready", reason: String(error?.message ?? error).split("\n")[0] };
    }
    replace = identityOf(from) ?? "";
    try {
      mkdirSync(dirname(target), { recursive: true });
      // npm's links in node_modules/.bin are relative: kept as they are.
      copy(from, target, { recursive: true, verbatimSymlinks: true, errorOnExist: true, force: false });
    } catch (error) {
      // Half a toolchain where bb looks would keep it from putting its own there.
      rmSync(target, { recursive: true, force: true });
      return { seeded: false, code: "not-copied", reason: `not copied into ${target} (${String(error?.message ?? error).split("\n")[0]})` };
    }
    // Where bb reads it: what the cache's had from above its directory, this one has not.
    try {
      failure = await verify(target, spec, { env, node: options.node, abort: options.abort });
    } catch (error) {
      rmSync(target, { recursive: true, force: true });
      if (error?.aborted) return calledOff();
      throw error;
    }
    if (failure === null) return { seeded: true, name: spec.name, from, target };
    rmSync(target, { recursive: true, force: true });
    if (options.abort?.aborted) return calledOff();
    options.log?.(`toolchain: the copy in ${target} fails the check (${failure})${again ? "" : "; installing it again"}`);
  }
  return { seeded: false, code: "not-copied", reason: `the copy in ${target} fails the check: ${failure}` };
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
        budget: { type: "string" },
        name: { type: "boolean", default: false },
      },
    }));
    if (!values["bb-app"]) throw new Error("--bb-app <dir> is required");
    if (values.budget !== undefined && !(Number(values.budget) > 0)) throw new Error(`invalid --budget: ${values.budget}`);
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
    const dir = await prepare(spec, root, {
      log: (text) => console.error(`[livecheck-toolchain] ${text}`),
      ...(values.budget === undefined ? {} : { budgetMs: Number(values.budget) * 1000 }),
    });
    console.log(dir);
  } catch (error) {
    console.error(`[livecheck-toolchain] ${error.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
