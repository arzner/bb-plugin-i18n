#!/usr/bin/env node
/**
 * Runs the live check (tools/livecheck.mjs) in a container.
 *
 * Builds docker/livecheck/Dockerfile for the bb version the dictionaries
 * target (dict/source/meta.json, or --bb-version) and tags it
 * bb-plugin-i18n-livecheck:bb-<version>; a build with nothing changed only
 * reuses the cached layers. Then runs the image of exactly that build (by ID:
 * another checkout may retag it meanwhile) with the same tools/livecheck.mjs,
 * always with --no-threads: no Claude Code or Codex credentials go into the
 * container, so the agent-thread screens stay with the bare-host run.
 *
 * Isolation:
 * - the checkout is mounted read-only; only --out (and --shots) are writable;
 * - no port is published; the entrypoint rejects outgoing TCP to ports 38886
 *   and 38887 at any address, gives every address of this host an unreachable
 *   route and checks both before the check starts, so the bb you work in
 *   cannot be reached from inside;
 * - the throwaway bb listens on 39886 in the container's own network, so a
 *   bare-host `npm run livecheck` can run at the same time (with another
 *   --out);
 * - memory is capped (LIVECHECK_DOCKER_MEMORY, default 3g; a full run peaks
 *   near 2.3 GB): a runaway Chrome is killed in the container, not on the host.
 *
 * Usage:
 *   node tools/livecheck-docker.mjs [--rebuild] [livecheck options] [route…]
 *
 *   --rebuild            build from scratch with a fresh base image (new Chrome)
 *
 * Takes the options of tools/livecheck.mjs except --base, --bb-app and --keep,
 * which need the host; --out defaults to livecheck-report-docker. Exit code:
 * the one of the check (0 complete, 1 not everything checked); 2 for a wrong
 * option, when Docker is not usable or the image does not build; 137 when
 * the container ran out of memory.
 *
 * Docker must be reachable for the current user, so run it outside a command
 * sandbox.
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { networkInterfaces, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { BUILD_PREFIX, removeDir, startOf, sweep, writeMarker } from "./livecheck-cleanup.mjs";
import { BB_VERSION } from "./livecheck-home.mjs";
import { LIVE_PORTS } from "./livecheck-report.mjs";

export const IMAGE = "bb-plugin-i18n-livecheck";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const log = (...parts) => console.log("[livecheck-docker]", ...parts);
const fail = (text) => console.error(`[livecheck-docker] ${text}`);

/** Options of tools/livecheck.mjs, plus --rebuild. */
const OPTIONS = {
  locale: { type: "string" },
  "bb-version": { type: "string" },
  "bb-app": { type: "string" },
  base: { type: "string" },
  port: { type: "string" },
  // Not livecheck-report: a bare-host run may write there at the same time.
  out: { type: "string", default: "livecheck-report-docker" },
  "no-threads": { type: "boolean", default: false },
  shots: { type: "string" },
  keep: { type: "boolean", default: false },
  popovers: { type: "string" },
  rebuild: { type: "boolean", default: false },
};

/**
 * Turns the command line into what to build and run. Host paths in --out and
 * --shots become mounts; everything else goes to tools/livecheck.mjs as is.
 */
export function plan(argv, { cwd = process.cwd(), meta } = {}) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: OPTIONS });
  for (const name of ["base", "bb-app", "keep"]) {
    if (values[name] !== undefined && values[name] !== false) {
      throw new Error(`--${name} needs the host; use npm run livecheck for it`);
    }
  }
  const bbVersion = values["bb-version"] ?? meta?.bbApp;
  // Before any path or image tag is made of it (#341).
  if (typeof bbVersion !== "string" || !BB_VERSION.test(bbVersion)) {
    throw new Error(`invalid bb version: ${bbVersion}`);
  }
  const mounts = [];
  const args = ["--no-threads", "--bb-version", bbVersion, "--out", "/out"];
  const out = resolve(cwd, values.out);
  mounts.push({ source: out, target: "/out", readOnly: false });
  let shots;
  if (values.shots) {
    shots = resolve(cwd, values.shots);
    mounts.push({ source: shots, target: "/shots", readOnly: false });
    args.push("--shots", "/shots");
  }
  if (values.locale) args.push("--locale", values.locale);
  // The popover pass (#132): its mode as given, checked inside by the check itself.
  if (values.popovers !== undefined) args.push("--popovers", values.popovers);
  if (values.port) {
    // The container rejects 38886-38887 even on its own loopback.
    const port = Number(values.port);
    if ([port, port + 1].some((used) => LIVE_PORTS.includes(used))) {
      throw new Error(`--port ${values.port}: ${LIVE_PORTS.join(" and ")} belong to the bb you work in`);
    }
    args.push("--port", values.port);
  }
  // After "--", so that a route can never be read as an option inside.
  if (positionals.length) args.push("--", ...positionals);
  return {
    bbVersion,
    tag: `${IMAGE}:bb-${bbVersion}`,
    rebuild: values.rebuild,
    out,
    shots,
    mounts,
    args,
  };
}

/** Every address of this host except loopback: where its services listen. */
export function hostAddresses(interfaces = networkInterfaces()) {
  const addresses = new Set();
  for (const list of Object.values(interfaces)) {
    for (const { address, internal, family } of list ?? []) {
      if (internal) continue;
      // A link-local IPv6 address needs a zone and is not routable from a container.
      if (family === "IPv6" && /^fe80:/i.test(address)) continue;
      addresses.add(address);
    }
  }
  return [...addresses];
}

/** What the entrypoint may run instead of the check: `npm run livecheck:smoke`. */
export const SMOKE_SCRIPT = "tools/livecheck-smoke.mjs";

/**
 * The `docker run` arguments: no published port, the checkout read-only.
 * `script` makes the entrypoint run the smoke (SMOKE_SCRIPT) instead of
 * tools/livecheck.mjs, behind the same isolation.
 */
export function runArgs(planned, { image = planned.tag, uid, gid, block, memory = "3g", name, script }) {
  const args = [
    "run", "--rm", "--init",
    "--name", name,
    "--cap-add", "NET_ADMIN",
    "--memory", memory, "--memory-swap", memory,
    "--shm-size", "1g",
    "--env", `LIVECHECK_UID=${uid}`,
    "--env", `LIVECHECK_GID=${gid}`,
    "--env", `LIVECHECK_BLOCK=${block.join(" ")}`,
    "--mount", `type=bind,source=${root},target=/src,readonly`,
  ];
  if (script) args.push("--env", `LIVECHECK_SCRIPT=${script}`);
  for (const { source, target, readOnly } of planned.mounts) {
    args.push("--mount", `type=bind,source=${source},target=${target}${readOnly ? ",readonly" : ""}`);
  }
  args.push(image, ...planned.args);
  return args;
}

function docker(args, options = {}) {
  return execFileSync("docker", args, { stdio: "inherit", ...options });
}

/**
 * Whose files the check writes. With rootless Docker the host user is root in
 * the container (other IDs map to subordinate ones), so the check runs as 0.
 */
function containerUser() {
  const security = execFileSync("docker", ["info", "--format", "{{json .SecurityOptions}}"], {
    encoding: "utf8",
  });
  if (security.includes("name=rootless")) return { uid: 0, gid: 0 };
  return { uid: process.getuid(), gid: process.getgid() };
}

/** Exits with 2 when Docker cannot be used by this user. */
export function requireDocker() {
  try {
    execFileSync("docker", ["version", "--format", "{{.Server.Version}}"], { stdio: "pipe" });
  } catch (error) {
    fail(
      "Docker is not usable for this user (inside a command sandbox it never is):\n" +
        String(error.stderr ?? error).trim(),
    );
    process.exit(2);
  }
}

/**
 * Builds the image of `planned` and resolves with its ID; null when the build
 * failed. Its scratch directory goes afterwards; first, the ones of builds
 * that were killed (tools/livecheck-cleanup.mjs).
 */
export async function buildImage(planned) {
  await sweep({ prefix: BUILD_PREFIX, log });
  log(`image ${planned.tag}${planned.rebuild ? " (rebuilt from scratch)" : ""}`);
  const scratch = mkdtempSync(join(tmpdir(), BUILD_PREFIX));
  writeMarker(scratch, { pid: process.pid, pidStart: startOf(process.pid), started: new Date().toISOString() });
  try {
    const iidfile = join(scratch, "image-id");
    docker([
      "build",
      "--file", join(root, "docker", "livecheck", "Dockerfile"),
      "--build-arg", `BB_APP_VERSION=${planned.bbVersion}`,
      "--tag", planned.tag,
      "--iidfile", iidfile,
      ...(planned.rebuild ? ["--pull", "--no-cache"] : []),
      root,
    ]);
    return readFileSync(iidfile, "utf8").trim();
  } catch {
    fail(`building ${planned.tag} failed; see the output above`);
    return null;
  } finally {
    try {
      removeDir(scratch);
    } catch (error) {
      log(`${scratch} not removed (${error?.code ?? error}); a later build removes it`);
    }
  }
}

/**
 * Runs the image (by ID) for `planned` and resolves with the exit code of
 * what ran in it. Signals to this process go on to the container.
 */
export async function runContainer(planned, image, { script } = {}) {
  // Created here, so that they belong to the user and not to the daemon.
  mkdirSync(planned.out, { recursive: true });
  if (planned.shots) mkdirSync(planned.shots, { recursive: true });

  const name = `bb-plugin-i18n-livecheck-${process.pid}`;
  const args = runArgs(planned, {
    image,
    ...containerUser(),
    block: hostAddresses(),
    memory: process.env.LIVECHECK_DOCKER_MEMORY || "3g",
    name,
    script,
  });
  log(`running ${script ?? "the check"} in ${name}; report in ${planned.out}`);
  const child = spawn("docker", args, { stdio: "inherit" });
  // Passed on to `docker run`, which passes them to the check: it stops its bb
  // and exits, and the container goes with it. Also when only this process is
  // signalled, not the terminal's process group.
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.on(signal, () => child.kill(signal));
  }
  return new Promise((done) => {
    child.on("exit", (status, signal) => done(status ?? (signal ? 1 : 0)));
    child.on("error", (error) => {
      fail(String(error));
      done(2);
    });
  });
}

async function main() {
  const meta = JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8"));
  let planned;
  try {
    planned = plan(process.argv.slice(2), { meta });
  } catch (error) {
    fail(error.message);
    process.exitCode = 2;
    return;
  }
  requireDocker();
  const image = await buildImage(planned);
  if (!image) {
    process.exitCode = 2;
    return;
  }
  process.exit(await runContainer(planned, image));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
