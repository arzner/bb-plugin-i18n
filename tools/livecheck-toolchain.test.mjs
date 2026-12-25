import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  lutimesSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  DOWNLOAD_LOG,
  GENERATION,
  KNOWN_TOOLCHAIN_CODE,
  MARKER,
  NO_SEED,
  SEED_SWITCH,
  SERVER_BUNDLE,
  UNCHECKED,
  cacheRoot,
  codePieces,
  unnumbered,
  withLock,
  downloadedItself,
  prepare,
  runFor,
  seed,
  specOf,
  toolchainSpec,
  verify,
} from "./livecheck-toolchain.mjs";
import { TOOL } from "./livecheck-lock.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(root, "tools", "livecheck-toolchain.mjs");

/** bb 0.52.0's toolchain code (packages/plugin-build/src/toolchain.ts as bundled), with its pins. */
function bundle({
  pins = { esbuild: "0.28.2", "@tailwindcss/node": "4.3.0", "@tailwindcss/oxide": "4.3.0", tailwindcss: "4.3.0" },
  suffix = "21",
  marker = ".bb-toolchain.json",
  place = 'resolvePluginBuildToolchain(join30(args.dataDir, "plugins"), {',
} = {}) {
  const pinLines = Object.entries(pins)
    .map(([name, version]) => `  ${/^[a-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name)}: ${JSON.stringify(version)}`)
    .join(",\n");
  return `// ../../packages/plugin-build/src/toolchain.ts
var run = execHostFile;
var PLUGIN_TOOLCHAIN_PINS = {
${pinLines}
};
function pinKey() {
  return Object.entries(PLUGIN_TOOLCHAIN_PINS).map(([name, version4]) => \`\${name}@\${version4}\`).sort().join(",");
}
function toolchainCacheDir(baseDir) {
  const key = Object.values(PLUGIN_TOOLCHAIN_PINS).join("-");
  return join${suffix}(baseDir, \`toolchain-\${key}\`);
}
async function isInstalled(dir) {
  try {
    const raw2 = await readFile10(join${suffix}(dir, "${marker}"), "utf8");
    const parsed = JSON.parse(raw2);
    if (typeof parsed !== "object" || parsed === null || parsed.pins !== pinKey()) {
      return false;
    }
  } catch {
    return false;
  }
  return toolchainFrom(createRequire4(join${suffix}(dir, "noop.js"))) !== null;
}
function errorPromoting(dir) {
  return \`could not install the plugin build toolchain into \${dir}\`;
}
async function getPluginBuildToolchain(args) {
  const pending2 = ${place}
}
`;
}

/** The fingerprint of the fixture's code, as KNOWN_TOOLCHAIN_CODE lists a checked one. */
const knownOf = (source) => [toolchainSpec(source, []).code];

describe("toolchainSpec", () => {
  const source = bundle();
  const known = knownOf(source);

  it("reads the pins in bb's order, the directory bb looks for and the marker bb writes", () => {
    const spec = toolchainSpec(source, known);
    expect(spec.error).toBeUndefined();
    expect(spec.pins).toEqual([
      ["esbuild", "0.28.2"],
      ["@tailwindcss/node", "4.3.0"],
      ["@tailwindcss/oxide", "4.3.0"],
      ["tailwindcss", "4.3.0"],
    ]);
    expect(spec.name).toBe("toolchain-0.28.2-4.3.0-4.3.0-4.3.0");
    // As bb writes it: JSON.stringify({ pins: pinKey() }, null, 2) and a line break.
    expect(spec.marker).toBe(
      '{\n  "pins": "@tailwindcss/node@4.3.0,@tailwindcss/oxide@4.3.0,esbuild@0.28.2,tailwindcss@4.3.0"\n}\n',
    );
  });

  it("follows other versions without an edit: they are not part of the fingerprint", () => {
    const newer = bundle({ pins: { esbuild: "0.29.0", "@tailwindcss/node": "4.4.1", "@tailwindcss/oxide": "4.4.1", tailwindcss: "4.4.1" } });
    const spec = toolchainSpec(newer, known);
    expect(spec.error).toBeUndefined();
    expect(spec.name).toBe("toolchain-0.29.0-4.4.1-4.4.1-4.4.1");
  });

  it("does not mind the bundler's numbers on the names", () => {
    expect(toolchainSpec(bundle({ suffix: "37" }), known).error).toBeUndefined();
  });

  it("minds every string of the code and the pinned packages' names and order", () => {
    // The marker's name: a bb that reads another marker in the same directory.
    expect(toolchainSpec(bundle({ marker: ".bb-toolchain2.json" }), known).error).toMatch(/is not the one the seed was checked against/);
    // Another package at the same version.
    const renamed = bundle({ pins: { esbuild: "0.28.2", "@tailwindcss/node": "4.3.0", "@tailwindcss/oxide-wasm": "4.3.0", tailwindcss: "4.3.0" } });
    expect(toolchainSpec(renamed, known).error).toMatch(/is not the one the seed was checked against/);
    const reordered = bundle({ pins: { "@tailwindcss/node": "4.3.0", esbuild: "0.28.2", "@tailwindcss/oxide": "4.3.0", tailwindcss: "4.3.0" } });
    expect(toolchainSpec(reordered, known).error).toMatch(/is not the one the seed was checked against/);
    // A number in a string is no bundler's number.
    expect(toolchainSpec(bundle().replace('"noop.js"', '"noop2.js"'), known).error).toMatch(/is not the one/);
  });

  it("unnumbers bindings, never a member's name or an object's key", () => {
    expect(unnumbered("const raw2 = await readFile10(join21(dir, \u0001));")).toBe("const raw = await readFile(join(dir, \u0001));");
    expect(unnumbered("parsed.pins2 !== pinKey() || parsed?.pins3")).toBe("parsed.pins2 !== pinKey() || parsed?.pins3");
    expect(unnumbered("JSON.stringify({ pins2: pinKey(), mode1, x: a4 })")).toBe("JSON.stringify({ pins2: pinKey(), mode1, x: a })");
    // A ternary's branch is a binding.
    expect(unnumbered("typeof version4 === \u0001 ? version4 : null")).toBe("typeof version === \u0001 ? version : null");
    // So a marker read and written under another key is another fingerprint.
    const pins2 = bundle().replace("parsed.pins !== pinKey()", "parsed.pins2 !== pinKey()");
    expect(toolchainSpec(pins2, known).error).toMatch(/is not the one the seed was checked against/);
  });

  it("splits code from its strings, templates and their code included", () => {
    const source = String.raw`a2 = ${"`"}x${"${"}b3 + "y"}z${"`"} + "c\"d" + f(${"`"}${"${"} {k: 1}.k }${"`"})`;
    expect(source).toBe('a2 = `x${b3 + "y"}z` + "c\\"d" + f(`${ {k: 1}.k }`)');
    const pieces = codePieces(source);
    expect(pieces.map(({ text }) => text).join("")).toBe(source);
    expect(pieces.filter(({ code }) => code).map(({ text }) => text)).toEqual(["a2 = ", "b3 + ", " + ", " + f(", " {k: 1}.k ", ")"]);
    expect(pieces.filter(({ code }) => !code).map(({ text }) => text).join("|")).toBe('`|x${|"y"|}|z`|"c\\"d"|`|${|}|`');
  });

  it("gives no seed to a bb whose toolchain code reads otherwise, or that looks elsewhere", () => {
    expect(toolchainSpec(bundle({ marker: ".bb-toolchain-v2.json" }), known).error).toMatch(
      /^its toolchain code \(fingerprint [0-9a-f]{12}\) is not the one the seed was checked against$/,
    );
    expect(toolchainSpec(bundle({ place: 'resolvePluginBuildToolchain(join30(args.dataDir, "cache"), {' }), known).error).toMatch(
      /somewhere else than <data>\/plugins/,
    );
    expect(toolchainSpec("var something = 1;", known).error).toMatch(/no plugin build toolchain code/);
    expect(toolchainSpec(source + source, known).error).toMatch(/two plugin build toolchains/);
  });

  it("refuses pins that are no package and exact version", () => {
    for (const pins of [{ esbuild: "^0.28.2" }, { "../esbuild": "0.28.2" }, { esbuild: "0.28" }]) {
      const text = bundle({ pins });
      expect(toolchainSpec(text, knownOf(text)).error).toMatch(/does not read as a package and a version/);
    }
    const twice = bundle({ pins: {} }).replace("var PLUGIN_TOOLCHAIN_PINS = {\n", 'var PLUGIN_TOOLCHAIN_PINS = {\n  esbuild: "1.0.0",\n  "esbuild": "1.0.1"\n');
    expect(toolchainSpec(twice, knownOf(twice)).error).toBe("it pins a package twice");
    const none = bundle({ pins: {} });
    expect(toolchainSpec(none, knownOf(none)).error).toBe("it pins no toolchain packages");
  });

  // The bb-app the live check installs into its cache, where it is (it is not part of the tests' setup).
  const cached = join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "bb-plugin-i18n", "bb-app-0.52.0", "node_modules", "bb-app");
  it.skipIf(!existsSync(join(cached, SERVER_BUNDLE)))("reads bb 0.52.0's own server bundle, whose code is the one checked", () => {
    const spec = specOf(cached);
    expect(spec.error).toBeUndefined();
    expect(KNOWN_TOOLCHAIN_CODE).toContain(spec.code);
    expect(spec.name).toBe("toolchain-0.28.2-4.3.0-4.3.0-4.3.0");
  });

  it("says so for a directory that is no bb-app", () => {
    expect(specOf(join(tmpdir(), "no-such-bb-app")).error).toMatch(/has no server\/dist\/start-server\.js/);
  });
});

describe("cacheRoot", () => {
  it("is LIVECHECK_TOOLCHAINS, else the check's cache beside bb-app", () => {
    expect(cacheRoot({ LIVECHECK_TOOLCHAINS: "/opt/livecheck/toolchains" })).toBe("/opt/livecheck/toolchains");
    expect(cacheRoot({ XDG_CACHE_HOME: "/var/cache/me" })).toBe("/var/cache/me/bb-plugin-i18n");
    expect(cacheRoot({})).toBe(join(homedir(), ".cache", "bb-plugin-i18n"));
  });
});

// ---------------------------------------------------------------------------
// prepare, verify and seed with a stand-in for npm
// ---------------------------------------------------------------------------

/**
 * A stand-in for npm: `install --prefix <dir> … <name>@<version>…` writes
 * each package into <dir>/node_modules as a module of its own, plus a
 * `.bin` link. LIVECHECK_FAKE_NPM says how a try goes, by the count of its
 * tries in LIVECHECK_FAKE_NPM_COUNT: `fail-<n>` fails the first n tries,
 * `hang-<n>` hangs in them, `no-binary` leaves esbuild's binary out (as npm
 * that lost an optional package), `wrong` installs other versions.
 */
const FAKE_NPM = String.raw`
const { mkdirSync, writeFileSync, readFileSync, existsSync, symlinkSync } = require("node:fs");
const { join } = require("node:path");
const args = process.argv.slice(2);
const prefix = args[args.indexOf("--prefix") + 1];
const counter = process.env.LIVECHECK_FAKE_NPM_COUNT;
const tries = (existsSync(counter) ? Number(readFileSync(counter, "utf8")) : 0) + 1;
writeFileSync(counter, String(tries));
writeFileSync(join(counter + ".args"), JSON.stringify(args));
const mode = process.env.LIVECHECK_FAKE_NPM || "";
const [kind, count] = mode.split("-");
if (kind === "fail" && tries <= Number(count)) {
  console.error("npm error code EAI_AGAIN");
  console.error("npm error request to https://registry.npmjs.org/esbuild failed, reason: getaddrinfo EAI_AGAIN registry.npmjs.org");
  process.exit(1);
}
if (kind === "hang" && tries <= Number(count)) setInterval(() => {}, 1000);
else {
  for (const spec of args.filter((arg) => /^@?[^@]+@\d/.test(arg))) {
    const at = spec.lastIndexOf("@");
    const name = spec.slice(0, at);
    const version = mode === "wrong" ? "9.9.9" : spec.slice(at + 1);
    const dir = join(prefix, "node_modules", name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name, version, main: "index.js" }));
    const body = name === "esbuild"
      ? (mode === "no-binary"
          ? 'exports.transform = async () => { throw new Error("The package \\"@esbuild/linux-x64\\" could not be found, and is needed by esbuild."); };'
          : 'exports.transform = async (code) => ({ code: code.replace(/ = /, "=") + ";\\n" });')
      : "module.exports = {};";
    writeFileSync(join(dir, "index.js"), body);
  }
  mkdirSync(join(prefix, "node_modules", ".bin"), { recursive: true });
  symlinkSync("../esbuild/index.js", join(prefix, "node_modules", ".bin", "esbuild"));
}
`;

describe("prepare, verify and seed", () => {
  let work;
  let fakeNpm;
  let counter;
  const spec = toolchainSpec(bundle(), knownOf(bundle()));
  const options = (mode = "") => ({
    env: { ...process.env, LIVECHECK_FAKE_NPM: mode, LIVECHECK_FAKE_NPM_COUNT: counter },
    npm: [process.execPath, fakeNpm],
    timeoutMs: 5000,
    pauseMs: 10,
  });
  const triesMade = () => (existsSync(counter) ? Number(readFileSync(counter, "utf8")) : 0);

  beforeEach(() => {
    work = mkdtempSync(join(tmpdir(), "livecheck-toolchain-test-"));
    fakeNpm = join(work, "fake-npm.cjs");
    counter = join(work, "tries");
    writeFileSync(fakeNpm, FAKE_NPM);
  });
  afterEach(() => rmSync(work, { recursive: true, force: true }));

  it("installs as bb installs it: bb's package.json, its npm arguments, its marker", async () => {
    const lines = [];
    const dir = await prepare(spec, join(work, "cache"), { ...options(), log: (text) => lines.push(text) });
    expect(dir).toBe(join(work, "cache", spec.name));
    expect(JSON.parse(readFileSync(join(dir, "package.json"), "utf8"))).toEqual({ name: "bb-plugin-toolchain", private: true, version: "0.0.0" });
    expect(readFileSync(join(dir, MARKER), "utf8")).toBe(spec.marker);
    const args = JSON.parse(readFileSync(`${counter}.args`, "utf8"));
    expect(args.slice(0, 2)).toEqual(["install", "--prefix"]);
    expect(args.slice(3)).toEqual([
      "--ignore-scripts", "--no-audit", "--no-fund", "--no-package-lock",
      "esbuild@0.28.2", "@tailwindcss/node@4.3.0", "@tailwindcss/oxide@4.3.0", "tailwindcss@4.3.0",
    ]);
    expect(lines).toEqual([`toolchain: npm install ${args.slice(7).join(" ")} (try 1 of 3)`]);
    // No staging directory is left.
    expect(readdirSync(join(work, "cache"))).toEqual([spec.name]);
  }, 20000);

  it("takes a toolchain that holds without npm, and installs one that fails the check again", async () => {
    const cache = join(work, "cache");
    await prepare(spec, cache, options());
    expect(triesMade()).toBe(1);
    await prepare(spec, cache, options());
    expect(triesMade()).toBe(1);
    // An npm that lost esbuild's platform package (#347), afterwards.
    writeFileSync(join(cache, spec.name, "node_modules", "esbuild", "index.js"), 'exports.transform = async () => { throw new Error("gone"); };');
    const lines = [];
    await prepare(spec, cache, { ...options(), log: (text) => lines.push(text) });
    expect(triesMade()).toBe(2);
    expect(lines[0]).toMatch(/fails the check \(esbuild's binary does not run: gone\); installing it again$/);
  }, 20000);

  it("tries again after a failed download (EAI_AGAIN), at most three times, and says why", async () => {
    const lines = [];
    const dir = await prepare(spec, join(work, "cache"), { ...options("fail-2"), log: (text) => lines.push(text) });
    expect(triesMade()).toBe(3);
    expect(existsSync(join(dir, MARKER))).toBe(true);
    expect(lines.filter((line) => line.includes("failed"))).toEqual([
      expect.stringMatching(/^toolchain: try 1 of 3 failed: npm install failed \(exit code 1\): npm error code EAI_AGAIN \| npm error request to .* EAI_AGAIN registry\.npmjs\.org$/),
      expect.stringMatching(/^toolchain: try 2 of 3 failed: /),
    ]);
    await expect(prepare(spec, join(work, "other"), { ...options("fail-9") })).rejects.toThrow(
      /^bb's plugin build toolchain not installed \(3 tries\): npm install failed \(exit code 1\): .*EAI_AGAIN/,
    );
    expect(readdirSync(join(work, "other"))).toEqual([]);
  }, 30000);

  it("ends a try that hangs at its time limit, with its process group", async () => {
    const started = Date.now();
    const dir = await prepare(spec, join(work, "cache"), { ...options("hang-1"), timeoutMs: 1500 });
    expect(triesMade()).toBe(2);
    expect(existsSync(dir)).toBe(true);
    expect(Date.now() - started).toBeLessThan(15000);
  }, 30000);

  it("refuses what npm installed when it fails the check: no platform binary, other versions", async () => {
    await expect(prepare(spec, join(work, "a"), { ...options("no-binary"), tries: 1 })).rejects.toThrow(
      /the installed toolchain fails the check: esbuild's binary does not run: The package "@esbuild\/linux-x64" could not be found/,
    );
    await expect(prepare(spec, join(work, "b"), { ...options("wrong"), tries: 1 })).rejects.toThrow(
      /fails the check: esbuild is 9\.9\.9, not 0\.28\.2/,
    );
    for (const name of ["a", "b"]) expect(readdirSync(join(work, name))).toEqual([]);
  }, 20000);

  it("verify: bb's marker must be there, each pin at its version, each package loading", async () => {
    const dir = await prepare(spec, join(work, "cache"), options());
    expect(await verify(dir, spec)).toBeNull();
    writeFileSync(join(dir, "node_modules", "tailwindcss", "index.js"), 'throw new Error("Cannot find native binding.");');
    expect(await verify(dir, spec)).toBe("tailwindcss does not load: Cannot find native binding.");
    rmSync(join(dir, "node_modules", "tailwindcss"), { recursive: true });
    expect(await verify(dir, spec)).toBe("tailwindcss is not there");
    rmSync(join(dir, MARKER));
    expect(await verify(dir, spec)).toBe(`${MARKER} is missing`);
  }, 20000);

  it("verify: bb's marker as bb reads it, with this bb's pins", async () => {
    const dir = await prepare(spec, join(work, "cache"), options());
    for (const [text, why] of [
      ["", /does not read/],
      ["{ pins", /does not read/],
      ["{}", /names other pins \(null\), not @tailwindcss/],
      ['{ "pins": "esbuild@0.27.0" }', /names other pins \("esbuild@0\.27\.0"\)/],
      ["null", /names other pins/],
    ]) {
      writeFileSync(join(dir, MARKER), text);
      expect(await verify(dir, spec)).toMatch(why);
    }
    // A cache whose marker bb would refuse is installed again.
    const lines = [];
    await prepare(spec, join(work, "cache"), { ...options(), log: (line) => lines.push(line) });
    expect(triesMade()).toBe(2);
    expect(lines[0]).toMatch(/fails the check \(\.bb-toolchain\.json names other pins/);
    expect(await verify(dir, spec)).toBeNull();
  }, 20000);

  it("verify: a pinned package must be in the toolchain itself, not in a node_modules above it", async () => {
    const outer = join(work, "outer");
    const dir = await prepare(spec, join(outer, "cache"), options());
    // tailwindcss moves out of the toolchain, to where a project's node_modules would have it.
    mkdirSync(join(outer, "node_modules"), { recursive: true });
    renameSync(join(dir, "node_modules", "tailwindcss"), join(outer, "node_modules", "tailwindcss"));
    expect(await verify(dir, spec)).toMatch(/^tailwindcss is not in the toolchain but in .*outer\/node_modules\/tailwindcss$/);
  }, 20000);

  it("repairs a broken toolchain once when two runs find it at the same time", async () => {
    const cache = join(work, "cache");
    const dir = await prepare(spec, cache, options());
    writeFileSync(join(dir, MARKER), "{}");
    const [first, second] = await Promise.all([prepare(spec, cache, options()), prepare(spec, cache, options())]);
    expect([first, second]).toEqual([dir, dir]);
    // One install at the start, one repair.
    expect(triesMade()).toBe(2);
    expect(await verify(dir, spec)).toBeNull();
    expect(readdirSync(cache)).toEqual([spec.name]);
  }, 30000);

  /** A lock file of the check's at `.<name>.lock` in `cache`, held by `pid`. */
  const lockOf = (cache, pid, token = "0000000000000001") => {
    mkdirSync(cache, { recursive: true });
    const lock = join(cache, `.${spec.name}.lock`);
    writeFileSync(lock, `${JSON.stringify({ tool: TOOL, pid, start: null, token })}\n`);
    return lock;
  };
  /** Sets the time of `path` (not followed) to `ms` ago. */
  const age = (path, ms) => {
    const then = new Date(Date.now() - ms);
    lutimesSync(path, then, then);
  };

  it("lets one run take over a stale lock while another waits, and each removes only its own", async () => {
    const cache = join(work, "cache");
    const lock = lockOf(cache, 2 ** 30);
    const inside = [];
    let overlap = false;
    const hold = (label) => async () => {
      if (inside.length) overlap = true;
      inside.push(label);
      await new Promise((wait) => setTimeout(wait, 300));
      inside.splice(inside.indexOf(label), 1);
      return label;
    };
    const deadline = Date.now() + 10000;
    expect(await Promise.all([withLock(cache, spec.name, deadline, hold("a")), withLock(cache, spec.name, deadline, hold("b"))])).toEqual(["a", "b"]);
    expect(overlap).toBe(false);
    expect(readdirSync(cache)).toEqual([]);
    // A lock another run holds now stays when this one's action ends.
    const other = `${JSON.stringify({ tool: TOOL, pid: process.pid, start: null, token: "0000000000000002" })}\n`;
    await withLock(cache, spec.name, deadline, async () => {
      rmSync(lock);
      writeFileSync(lock, other);
    });
    expect(readFileSync(lock, "utf8")).toBe(other);
  }, 20000);

  it("takes over the lock of a run that is gone", async () => {
    const cache = join(work, "cache");
    const lock = lockOf(cache, 2 ** 30);
    expect(await prepare(spec, cache, options())).toBe(join(cache, spec.name));
    expect(existsSync(lock)).toBe(false);
  }, 20000);

  it("waits for a holder that runs, however old its lock, and then says who holds it", async () => {
    const cache = join(work, "cache");
    const lock = lockOf(cache, process.pid, "0000000000000003");
    age(lock, 24 * 60 * 60 * 1000);
    await expect(withLock(cache, spec.name, Date.now() + 600, async () => "ran")).rejects.toMatchObject({
      code: "EHELD",
      message: `another run holds ${lock} (pid ${process.pid})`,
    });
    expect(JSON.parse(readFileSync(lock, "utf8")).token).toBe("0000000000000003");
  });

  // #487: a dangling link made the old lock (a directory) spin at full CPU.
  it("waits at a dangling link at its path until the deadline, without spinning, and leaves it", async () => {
    const cache = join(work, "cache");
    mkdirSync(cache, { recursive: true });
    const lock = join(cache, `.${spec.name}.lock`);
    symlinkSync(join(cache, "nowhere"), lock);
    age(lock, 24 * 60 * 60 * 1000);
    let turns = 0;
    const started = Date.now();
    await expect(
      withLock(cache, spec.name, started + 1200, async () => "ran", {
        runs: () => {
          turns += 1;
          return false;
        },
      }),
    ).rejects.toMatchObject({ code: "EHELD", message: expect.stringContaining(`${lock} is a link, not a lock of the live check`) });
    expect(Date.now() - started).toBeGreaterThanOrEqual(1000);
    // No holder to ask about: it never got as far as a takeover.
    expect(turns).toBe(0);
    expect(readlinkSync(lock)).toBe(join(cache, "nowhere"));
    expect(readdirSync(cache)).toEqual([`.${spec.name}.lock`]);
  });

  // #487: the old lock removed whatever it found stale at its path, recursively.
  it("never removes a directory at its path, an old lock of the check's of a run that is gone or anything else", async () => {
    const cache = join(work, "cache");
    const lock = join(cache, `.${spec.name}.lock`);
    mkdirSync(lock, { recursive: true });
    writeFileSync(join(lock, "owner"), `${2 ** 30} gone\n`);
    writeFileSync(join(lock, "notes.txt"), "mine");
    for (const path of [join(lock, "owner"), join(lock, "notes.txt"), lock]) age(path, 24 * 60 * 60 * 1000);
    await expect(withLock(cache, spec.name, Date.now() + 600, async () => "ran")).rejects.toMatchObject({
      code: "EHELD",
      message: `${lock} is a directory, not a lock of the live check: it stays; remove it by hand once nothing uses it`,
    });
    expect(readFileSync(join(lock, "notes.txt"), "utf8")).toBe("mine");
    expect(readFileSync(join(lock, "owner"), "utf8")).toBe(`${2 ** 30} gone\n`);
    // prepare gives up the same way: the run downloads its toolchain as before.
    await expect(prepare(spec, cache, { ...options(), budgetMs: 1000 })).rejects.toThrow(/is a directory, not a lock of the live check/);
    expect(triesMade()).toBe(0);
    // Another file, a holder of another tool's, a takeover left behind: each stays.
    rmSync(lock, { recursive: true });
    for (const text of ["notes\n", `${JSON.stringify({ tool: "another tool", pid: 2 ** 30, token: "0000000000000004" })}\n`]) {
      writeFileSync(lock, text);
      age(lock, 24 * 60 * 60 * 1000);
      await expect(withLock(cache, spec.name, Date.now(), async () => "ran")).rejects.toMatchObject({ code: "EHELD" });
      expect(readFileSync(lock, "utf8")).toBe(text);
    }
    lockOf(cache, 2 ** 30);
    writeFileSync(`${lock}.takeover`, "1\n");
    age(`${lock}.takeover`, 24 * 60 * 60 * 1000);
    await expect(withLock(cache, spec.name, Date.now() + 600, async () => "ran")).rejects.toMatchObject({
      code: "EHELD",
      message: expect.stringContaining(`${lock}.takeover is there`),
    });
    expect(readdirSync(cache).sort()).toEqual([`.${spec.name}.lock`, `.${spec.name}.lock.takeover`]);
  });

  it("stops waiting when the run ends", async () => {
    const cache = join(work, "cache");
    const lock = lockOf(cache, process.pid, "0000000000000003");
    const abort = new AbortController();
    setTimeout(() => abort.abort(), 200);
    const started = Date.now();
    await expect(withLock(cache, spec.name, Date.now() + 60000, async () => "ran", { abort: abort.signal })).rejects.toMatchObject({ aborted: true });
    expect(Date.now() - started).toBeLessThan(5000);
    expect(existsSync(lock)).toBe(true);
  });

  it("keeps all its tries within its time, and gives up when it runs out", async () => {
    const started = Date.now();
    await expect(prepare(spec, join(work, "cache"), { ...options("hang-9"), timeoutMs: 60000, budgetMs: 16000 })).rejects.toThrow(
      /^bb's plugin build toolchain not installed \(3 tries\): npm install did not finish within \d+s; its time \(16s\) ran out$/,
    );
    expect(Date.now() - started).toBeLessThan(25000);
    expect(triesMade()).toBe(1);
  }, 40000);

  it("sweeps staging directories a killed install left a day ago, and no newer ones", async () => {
    const cache = join(work, "cache");
    mkdirSync(cache);
    const old = join(cache, `.${spec.name}.staging-old`);
    const fresh = join(cache, `.${spec.name}.staging-fresh`);
    const other = join(cache, ".toolchain-1.0.0.staging-old");
    for (const dir of [old, fresh, other]) mkdirSync(dir);
    const dayAgo = new Date(Date.now() - 25 * 60 * 60 * 1000);
    for (const dir of [old, other]) utimesSync(dir, dayAgo, dayAgo);
    await prepare(spec, cache, options());
    expect(readdirSync(cache).sort()).toEqual([`.${spec.name}.staging-fresh`, ".toolchain-1.0.0.staging-old", spec.name].sort());
  }, 20000);

  it("seed: copies the toolchain into the data directory's plugins, npm's relative links as they are", async () => {
    const app = join(work, "bb-app");
    mkdirSync(dirname(join(app, SERVER_BUNDLE)), { recursive: true });
    const source = bundle();
    writeFileSync(join(app, SERVER_BUNDLE), source);
    const dataDir = join(work, "data");
    mkdirSync(dataDir);
    // The real list of checked code does not know the fixture: no seed.
    const refused = await seed({ app, dataDir, root: join(work, "cache"), ...options() });
    expect(refused).toEqual({ seeded: false, code: UNCHECKED, reason: expect.stringMatching(/is not the one the seed was checked against$/) });
    expect(existsSync(join(dataDir, "plugins"))).toBe(false);
    expect(triesMade()).toBe(0);
    // With the fixture's code known.
    {
      const known = knownOf(source);
      const seeded = await seed({ app, dataDir, root: join(work, "cache"), known, ...options() });
      expect(seeded).toEqual({ seeded: true, name: spec.name, from: join(work, "cache", spec.name), target: join(dataDir, "plugins", spec.name) });
      const bin = join(seeded.target, "node_modules", ".bin", "esbuild");
      expect(lstatSync(bin).isSymbolicLink()).toBe(true);
      expect(readlinkSync(bin)).toBe("../esbuild/index.js");
      expect(await verify(seeded.target, spec)).toBeNull();
      // A data directory that has one already is left alone.
      expect(await seed({ app, dataDir, root: join(work, "cache"), known, ...options() })).toEqual({
        seeded: false,
        code: "not-copied",
        reason: `${seeded.target} is there already`,
      });
    }
  }, 20000);

  it("seed: a copy that fails leaves no half toolchain where bb looks", async () => {
    const app = join(work, "bb-app");
    mkdirSync(dirname(join(app, SERVER_BUNDLE)), { recursive: true });
    writeFileSync(join(app, SERVER_BUNDLE), bundle());
    const known = knownOf(bundle());
    const dataDir = join(work, "data");
    mkdirSync(dataDir);
    // A copy that stops halfway (a full disk): the marker is there, the packages are not.
    const halfway = (from, to) => {
      mkdirSync(to);
      writeFileSync(join(to, MARKER), readFileSync(join(from, MARKER)));
      throw Object.assign(new Error("ENOSPC: no space left on device, write"), { code: "ENOSPC" });
    };
    const result = await seed({ app, dataDir, root: join(work, "cache"), known, copy: halfway, ...options() });
    expect(result).toEqual({ seeded: false, code: "not-copied", reason: expect.stringMatching(/^not copied into .*\(ENOSPC: no space left on device, write\)$/) });
    expect(existsSync(join(dataDir, "plugins", spec.name))).toBe(false);
  }, 20000);

  it("seed: an install that fails every try leaves the data directory as it was", async () => {
    const app = join(work, "bb-app");
    mkdirSync(dirname(join(app, SERVER_BUNDLE)), { recursive: true });
    writeFileSync(join(app, SERVER_BUNDLE), bundle());
    const dataDir = join(work, "data");
    mkdirSync(dataDir);
    const result = await seed({ app, dataDir, root: join(work, "cache"), known: knownOf(bundle()), ...options("fail-9") });
    expect(result).toEqual({ seeded: false, code: "not-ready", reason: expect.stringMatching(/^bb's plugin build toolchain not installed \(3 tries\)/) });
    expect(readdirSync(dataDir)).toEqual([]);
  }, 30000);

  it("installs again only the toolchain whose copy failed, not one another run put there since", async () => {
    const cache = join(work, "cache");
    const dir = await prepare(spec, cache, options());
    expect(triesMade()).toBe(1);
    const token = readFileSync(join(dir, GENERATION), "utf8").trim();
    expect(token).toMatch(/^[0-9a-f-]{36}$/);
    // Another install than the one now there: another run replaced it; it is checked and taken.
    expect(await prepare(spec, cache, { ...options(), replace: "an-earlier-install" })).toBe(dir);
    expect(triesMade()).toBe(1);
    // Still the one whose copy failed: installed again, with a token of its own, also where the
    // directory gets the same inode back.
    const { ino } = statSync(dir);
    await prepare(spec, cache, { ...options(), replace: token });
    expect(triesMade()).toBe(2);
    const again = readFileSync(join(dir, GENERATION), "utf8").trim();
    expect(again).not.toBe(token);
    expect(await prepare(spec, cache, { ...options(), replace: token })).toBe(dir);
    expect(triesMade()).toBe(2);
    expect(typeof ino).toBe("number");
  }, 20000);

  it("seed: a run that ends while the copy is checked leaves the cache as it is, and starts nothing", async () => {
    const app = join(work, "bb-app");
    mkdirSync(dirname(join(app, SERVER_BUNDLE)), { recursive: true });
    writeFileSync(join(app, SERVER_BUNDLE), bundle());
    const dataDir = join(work, "data");
    mkdirSync(dataDir);
    const cache = join(work, "cache");
    // A copy whose check hangs: esbuild's binary never answers.
    const hanging = (from, to, how) => {
      cpSync(from, to, how);
      writeFileSync(join(to, "node_modules", "esbuild", "index.js"), "exports.transform = () => new Promise(() => setInterval(() => {}, 1000));");
    };
    const ending = new AbortController();
    const pending = seed({ app, dataDir, root: cache, known: knownOf(bundle()), copy: hanging, ...options(), abort: ending.signal });
    await new Promise((wait) => setTimeout(wait, 1500));
    ending.abort();
    expect(await pending).toEqual({ seeded: false, code: "aborted", reason: "called off: the run is ending" });
    expect(existsSync(join(dataDir, "plugins", spec.name))).toBe(false);
    // The cache's toolchain is still there and holds; no npm since the first install.
    expect(triesMade()).toBe(1);
    expect(await verify(join(cache, spec.name), spec)).toBeNull();
  }, 30000);

  it("runFor: a try that runs out of time loses its whole process group, a child that outlives its leader too", async () => {
    const pidFile = join(work, "child.pid");
    const script = `
      const { spawn } = require("node:child_process");
      const child = spawn(process.execPath, ["-e", "process.on('SIGTERM', () => {}); setInterval(() => {}, 1000)"], { stdio: "ignore" });
      require("node:fs").writeFileSync(${JSON.stringify(pidFile)}, String(child.pid));
      setInterval(() => {}, 1000);
    `;
    const result = await runFor(process.execPath, ["-e", script], { env: process.env, cwd: work, timeoutMs: 1500 });
    expect(result.timedOut).toBe(true);
    const pid = Number(readFileSync(pidFile, "utf8"));
    await new Promise((wait) => setTimeout(wait, 300));
    expect(() => process.kill(pid, 0)).toThrow(/ESRCH/);
  }, 20000);

  it("seed: none when LIVECHECK_TOOLCHAIN_SEED=off", async () => {
    const result = await seed({ app: join(work, "no-app"), dataDir: join(work, "data"), root: join(work, "cache"), ...options(), env: { [SEED_SWITCH]: "off" } });
    expect(result).toEqual({ seeded: false, code: "off", reason: `${SEED_SWITCH}=off` });
  });

  it("seed: a copy that fails its check where bb reads it is taken away; the cache's is installed again, once", async () => {
    const app = join(work, "bb-app");
    mkdirSync(dirname(join(app, SERVER_BUNDLE)), { recursive: true });
    writeFileSync(join(app, SERVER_BUNDLE), bundle());
    const dataDir = join(work, "data");
    mkdirSync(dataDir);
    // A copy that loses esbuild's binary on the way, as a toolchain that had it from above its directory.
    const broken = (from, to, how) => {
      cpSync(from, to, how);
      writeFileSync(join(to, "node_modules", "esbuild", "index.js"), 'exports.transform = async () => { throw new Error("no binary"); };');
    };
    const lines = [];
    const result = await seed({ app, dataDir, root: join(work, "cache"), known: knownOf(bundle()), copy: broken, ...options(), log: (line) => lines.push(line) });
    expect(result).toEqual({ seeded: false, code: "not-copied", reason: expect.stringMatching(/the copy in .* fails the check: esbuild's binary does not run: no binary$/) });
    expect(existsSync(join(dataDir, "plugins", spec.name))).toBe(false);
    expect(triesMade()).toBe(2);
    expect(lines.filter((line) => line.includes("the copy in"))).toHaveLength(2);
  }, 30000);

  it("downloadedItself: what bb's server logs when it downloads the toolchain", () => {
    const dataDir = join(work, "data");
    expect(downloadedItself(dataDir)).toBe(false);
    mkdirSync(join(dataDir, "logs"), { recursive: true });
    writeFileSync(join(dataDir, "logs", "server.1.log"), '{"msg":"plugin i18n built"}\n');
    expect(downloadedItself(dataDir)).toBe(false);
    writeFileSync(join(dataDir, "logs", "server.2.log"), `{"msg":"${DOWNLOAD_LOG} (first plugin build on this machine)"}\n`);
    expect(downloadedItself(dataDir)).toBe(true);
  });

  it("the command line: --name for a cache key, exit code 3 for a bb that gets no seed, 2 for a wrong option", () => {
    const app = join(work, "bb-app");
    mkdirSync(dirname(join(app, SERVER_BUNDLE)), { recursive: true });
    writeFileSync(join(app, SERVER_BUNDLE), bundle({ marker: ".other.json" }));
    const cli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
    const unknown = cli("--bb-app", app, "--name");
    expect(unknown.status).toBe(NO_SEED);
    expect(unknown.stdout).toBe("");
    expect(unknown.stderr).toMatch(/no toolchain seed for this bb: its toolchain code \(fingerprint [0-9a-f]{12}\) is not the one/);
    expect(cli("--name").status).toBe(2);
    expect(cli("--bb-app", app, "--what").status).toBe(2);
    expect(cli("--bb-app", app, "--budget", "soon").status).toBe(2);
  });
});
