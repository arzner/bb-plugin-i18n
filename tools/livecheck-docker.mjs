#!/usr/bin/env node
/**
 * Runs the live check (tools/livecheck.mjs) in a container.
 *
 * Builds docker/livecheck/Dockerfile for the bb version the dictionaries
 * target (dict/source/meta.json, or --bb-version) and tags it
 * bb-plugin-i18n-livecheck:bb-<version>; a build with nothing changed only
 * reuses the cached layers. Then runs the same tools/livecheck.mjs inside,
 * always with --no-threads: no Claude Code or Codex credentials go into the
 * container, so the agent-thread screens stay with the bare-host run.
 *
 * Isolation:
 * - the checkout is mounted read-only; only --out (and --shots) are writable;
 * - no port is published, and the entrypoint gives every address of this host
 *   an unreachable route and probes them before the check starts, so the bb
 *   you work in (port 38886) cannot be reached from inside;
 * - the throwaway bb listens on 39886 in the container's own network, so a
 *   bare-host `npm run livecheck` can run at the same time;
 * - memory is capped (LIVECHECK_DOCKER_MEMORY, default 3g; a full run peaks
 *   near 2.3 GB): a runaway Chrome is killed in the container, not on the host.
 *
 * Usage:
 *   node tools/livecheck-docker.mjs [--rebuild] [livecheck options] [route…]
 *
 *   --rebuild            build from scratch with a fresh base image (new Chrome)
 *
 * Takes the options of tools/livecheck.mjs except --base, --bb-app and --keep,
 * which need the host. Exit code: the one of the check (0 complete, 1 not
 * everything checked); 2 when Docker is not usable or the image does not
 * build; 137 when the container ran out of memory.
 *
 * Docker must be reachable for the current user, so run it outside a command
 * sandbox.
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export const IMAGE = "bb-plugin-i18n-livecheck";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Options of tools/livecheck.mjs, plus --rebuild. */
const OPTIONS = {
  locale: { type: "string" },
  "bb-version": { type: "string" },
  "bb-app": { type: "string" },
  base: { type: "string" },
  port: { type: "string" },
  out: { type: "string", default: "livecheck-report" },
  "no-threads": { type: "boolean", default: false },
  shots: { type: "string" },
  keep: { type: "boolean", default: false },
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
  if (!bbVersion || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(bbVersion)) {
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
  if (values.port) args.push("--port", values.port);
  args.push(...positionals);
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

/** The `docker run` arguments: no published port, the checkout read-only. */
export function runArgs(planned, { uid, gid, block, memory = "3g", name }) {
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
  for (const { source, target, readOnly } of planned.mounts) {
    args.push("--mount", `type=bind,source=${source},target=${target}${readOnly ? ",readonly" : ""}`);
  }
  args.push(planned.tag, ...planned.args);
  return args;
}

function docker(args, options = {}) {
  return execFileSync("docker", args, { stdio: "inherit", ...options });
}

async function main() {
  const log = (...parts) => console.log("[livecheck-docker]", ...parts);
  const meta = JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8"));
  const planned = plan(process.argv.slice(2), { meta });

  try {
    execFileSync("docker", ["version", "--format", "{{.Server.Version}}"], { stdio: "pipe" });
  } catch (error) {
    console.error(
      "[livecheck-docker] Docker is not usable for this user (inside a command sandbox it never is):\n" +
        String(error.stderr ?? error).trim(),
    );
    process.exit(2);
  }

  log(`image ${planned.tag}${planned.rebuild ? " (rebuilt from scratch)" : ""}`);
  try {
    docker([
      "build",
      "--file", join(root, "docker", "livecheck", "Dockerfile"),
      "--build-arg", `BB_APP_VERSION=${planned.bbVersion}`,
      "--tag", planned.tag,
      ...(planned.rebuild ? ["--pull", "--no-cache"] : []),
      root,
    ]);
  } catch {
    console.error(`[livecheck-docker] building ${planned.tag} failed; see the output above`);
    process.exit(2);
  }

  // Created here, so that they belong to the user and not to the daemon.
  mkdirSync(planned.out, { recursive: true });
  if (planned.shots) mkdirSync(planned.shots, { recursive: true });

  const name = `bb-plugin-i18n-livecheck-${process.pid}`;
  const args = runArgs(planned, {
    uid: process.getuid(),
    gid: process.getgid(),
    block: hostAddresses(),
    memory: process.env.LIVECHECK_DOCKER_MEMORY || "3g",
    name,
  });
  log(`running the check in ${name}; report in ${planned.out}`);
  const child = spawn("docker", args, { stdio: "inherit" });
  // Ctrl-C reaches `docker run` too, which passes it on; the check then writes
  // its report and stops its bb. Other signals are passed on here.
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.on(signal, () => {
      if (signal !== "SIGINT") child.kill(signal);
    });
  }
  const code = await new Promise((done) => {
    child.on("exit", (status, signal) => done(status ?? (signal ? 1 : 0)));
    child.on("error", (error) => {
      console.error(`[livecheck-docker] ${error}`);
      done(2);
    });
  });
  process.exit(code);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
