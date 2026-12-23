// The Node side of #346: a process with the guard never connects to a
// guarded port, whatever leads there. A trap server on a free port stands
// in for the bb you work in (never 38886 or 38887 themselves).
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer, get } from "node:http";
import { createRequire } from "node:module";
import { connect } from "node:net";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LIVE_PORTS, cliEnv, guardEnv } from "./livecheck-report.mjs";

const { GUARD_CODE, GUARD_ENV, guardNet, parseGuarded, portOfConnect } = createRequire(import.meta.url)(
  "./livecheck-netguard.cjs",
);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { bbApp } = JSON.parse(readFileSync(join(root, "dict", "source", "meta.json"), "utf8"));
/**
 * The bb-app the dictionaries target, where the live check (its cache) or
 * CI (~/.bb-app) installed it; null where neither did (CI's tests run
 * before the install).
 */
const bbAppDir = [
  join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "bb-plugin-i18n", `bb-app-${bbApp}`, "node_modules", "bb-app"),
  join(homedir(), ".bb-app", "lib", "node_modules", "bb-app"),
].find((dir) => {
  try {
    return JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).version === bbApp && existsSync(join(dir, "dist", "bb.js"));
  } catch {
    return false;
  }
});

let trap;
let site;
let trapPort;
let sitePort;
/** What reached the trap: every connection, and every request. */
const reached = [];

/**
 * Listens on a free port of 127.0.0.1; its port. Neither it nor the next
 * one (the host daemon cliEnv is given for a test bb there) is one of
 * LIVE_PORTS.
 */
async function listen(server) {
  for (;;) {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const { port } = server.address();
    if (!LIVE_PORTS.includes(port) && !LIVE_PORTS.includes(port + 1)) return port;
    await new Promise((resolve) => server.close(resolve));
  }
}

beforeAll(async () => {
  trap = createServer((request, response) => {
    reached.push(request.url);
    response.end("the bb you work in");
  });
  trap.on("connection", () => reached.push("connection"));
  trap.on("upgrade", (request, socket) => {
    reached.push(`upgrade ${request.url}`);
    socket.destroy();
  });
  trapPort = await listen(trap);
  // A test bb that sends every request to the trap, and answers /own itself.
  site = createServer((request, response) => {
    if (request.url === "/own") return response.end("own");
    response.writeHead(302, { location: `http://127.0.0.1:${trapPort}${request.url}` });
    response.end();
  });
  sitePort = await listen(site);
});

afterAll(async () => {
  trap?.closeAllConnections();
  site?.closeAllConnections();
  await Promise.all([trap, site].filter(Boolean).map((server) => new Promise((resolve) => server.close(resolve))));
});

/** How `attempt` ended: "ok", or the code of its error (that of its cause for fetch). */
async function outcome(attempt) {
  try {
    await attempt();
    return "ok";
  } catch (error) {
    return error?.cause?.code ?? error?.code ?? String(error);
  }
}

const httpGet = (url) =>
  new Promise((resolve, reject) => {
    const request = get(url, (response) => {
      response.resume();
      response.on("end", resolve);
    });
    request.on("error", reject);
  });

/** A TCP connection made with `args` as net.connect takes them. */
const tcp = (...args) =>
  new Promise((resolve, reject) => {
    const socket = connect(...args, () => {
      socket.destroy();
      resolve();
    });
    socket.on("error", reject);
  });

const webSocket = (url) =>
  new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    socket.addEventListener("open", () => {
      socket.close();
      resolve();
    });
    socket.addEventListener("error", (event) => reject(event.error ?? new Error("websocket error")));
  });

describe("parseGuarded", () => {
  it("takes ports separated by commas", () => {
    expect(parseGuarded("38886, 38887,39894")).toEqual([38886, 38887, 39894]);
  });

  it("refuses what is no port, and nothing at all", () => {
    for (const value of ["abc", "38886,0", "70000", "1.5"]) expect(() => parseGuarded(value), value).toThrow(/is no port/);
    for (const value of ["", " , ", undefined]) expect(() => parseGuarded(value), String(value)).toThrow(/no port/);
  });
});

describe("portOfConnect", () => {
  it("reads a port as Node does, the same in both forms of a call", () => {
    // net.connect's normalized arguments ([options, callback]), a Socket's
    // connect(options), connect(port, host).
    for (const value of [38886, "38886", " 38886 ", "0x97e6", "38886.0"]) {
      expect(portOfConnect([[{ port: value, host: "127.0.0.1" }, null]]), String(value)).toBe(38886);
      expect(portOfConnect([{ port: value }]), String(value)).toBe(38886);
      expect(portOfConnect([value, "127.0.0.1"]), String(value)).toBe(38886);
    }
  });

  it("knows a local socket: a path, or a string that is no number", () => {
    expect(portOfConnect([{ path: "/tmp/bb.sock" }])).toBeNull();
    expect(portOfConnect(["/tmp/bb.sock"])).toBeNull();
    expect(portOfConnect([{ path: "", port: 38886 }])).toBe(38886);
  });
});

describe("guardNet (#346)", () => {
  it("keeps this process off a guarded port at any address, by fetch, a redirect, http, TCP and a WebSocket", async () => {
    reached.length = 0;
    const unguard = guardNet([trapPort]);
    try {
      expect(await outcome(() => fetch(`http://127.0.0.1:${trapPort}/`))).toBe(GUARD_CODE);
      expect(await outcome(() => fetch(`http://localhost:${trapPort}/`))).toBe(GUARD_CODE);
      expect(await outcome(() => fetch(`http://127.0.0.1:${sitePort}/hop`))).toBe(GUARD_CODE);
      expect(await outcome(() => httpGet(`http://127.0.0.1:${trapPort}/`))).toBe(GUARD_CODE);
      expect(await outcome(() => tcp({ host: "127.0.0.1", port: trapPort }))).toBe(GUARD_CODE);
      expect(await outcome(() => tcp({ host: "127.0.0.1", port: ` ${trapPort} ` }))).toBe(GUARD_CODE);
      expect(await outcome(() => tcp(` ${trapPort} `, "127.0.0.1"))).toBe(GUARD_CODE);
      expect(await outcome(() => tcp(`0x${trapPort.toString(16)}`, "127.0.0.1"))).toBe(GUARD_CODE);
      expect(await outcome(() => webSocket(`ws://127.0.0.1:${trapPort}/`))).not.toBe("ok");
      // Other ports are not its business.
      expect(await outcome(() => fetch(`http://127.0.0.1:${sitePort}/own`))).toBe("ok");
      expect(reached).toEqual([]);
    } finally {
      unguard();
    }
    // Without it, the same requests reach the trap: the test would see one.
    expect(await outcome(() => fetch(`http://127.0.0.1:${sitePort}/hop`))).toBe("ok");
    expect(reached).toContain("/hop");
  });

  it("adds the ports of a later call, and is gone once taken away", async () => {
    const unguard = guardNet([1]);
    guardNet([trapPort]);
    try {
      expect(await outcome(() => httpGet(`http://127.0.0.1:${trapPort}/`))).toBe(GUARD_CODE);
    } finally {
      unguard();
    }
    expect(await outcome(() => httpGet(`http://127.0.0.1:${trapPort}/`))).toBe("ok");
  });
});

describe("cliEnv's guard in a process it starts (#346)", () => {
  // What a bb CLI does on its own: fetch, following a redirect of the test bb.
  const script = `
    const tries = {};
    for (const [name, url] of Object.entries(JSON.parse(process.argv[1]))) {
      try { await fetch(url); tries[name] = "ok"; } catch (error) { tries[name] = error?.cause?.code ?? String(error); }
    }
    console.log(JSON.stringify(tries));
  `;
  const run = (env) =>
    new Promise((resolve) => {
      const urls = { redirected: `http://127.0.0.1:${sitePort}/api`, direct: `http://localhost:${trapPort}/`, own: `http://127.0.0.1:${sitePort}/own` };
      execFile(process.execPath, ["--input-type=module", "-e", script, JSON.stringify(urls)], { env, timeout: 30000 }, (error, stdout, stderr) =>
        resolve({ error, stdout, stderr }),
      );
    });

  it("keeps a Node process started with it off the guarded ports, a redirect included", async () => {
    const dataDir = mkdtempSync(join(tmpdir(), "livecheck-netguard-"));
    try {
      const env = cliEnv(process.env, {
        base: `http://127.0.0.1:${sitePort}`,
        dataDir,
        daemonPort: sitePort + 1,
        guarded: [trapPort],
      });
      reached.length = 0;
      const guarded = await run(env);
      expect(guarded.error, guarded.stderr).toBeNull();
      expect(JSON.parse(guarded.stdout)).toEqual({ redirected: GUARD_CODE, direct: GUARD_CODE, own: "ok" });
      expect(reached).toEqual([]);

      // The same process without it reaches the trap.
      const plain = await run({ ...env, NODE_OPTIONS: "", [GUARD_ENV]: undefined });
      expect(JSON.parse(plain.stdout)).toEqual({ redirected: "ok", direct: "ok", own: "ok" });
      expect(reached).toContain("/api");
    } finally {
      rmSync(dataDir, { recursive: true, force: true });
    }
  });

  it("reaches the worker threads of such a process, CommonJS and ESM ones alike", async () => {
    const workers = `
      const { Worker } = require("node:worker_threads");
      const port = Number(process.argv[1]);
      const body = "const { connect } = require('node:net'); const { parentPort, workerData } = require('node:worker_threads');" +
        "const socket = connect(workerData, '127.0.0.1', () => { socket.destroy(); parentPort.postMessage('ok'); });" +
        "socket.on('error', (error) => parentPort.postMessage(error.code));";
      const esm = "import { connect } from 'node:net'; import { parentPort, workerData } from 'node:worker_threads';" +
        "const socket = connect(workerData, '127.0.0.1', () => { socket.destroy(); parentPort.postMessage('ok'); });" +
        "socket.on('error', (error) => parentPort.postMessage(error.code));";
      const ask = (worker) => new Promise((resolve) => { worker.once("message", resolve); worker.once("error", (error) => resolve(String(error))); });
      (async () => {
        const cjs = await ask(new Worker(body, { eval: true, workerData: port }));
        const module = await ask(new Worker(new URL("data:text/javascript," + encodeURIComponent(esm)), { workerData: port }));
        console.log(JSON.stringify({ cjs, module }));
      })();
    `;
    const start = (env) =>
      new Promise((resolve) => {
        execFile(process.execPath, ["-e", workers, String(trapPort)], { env, timeout: 30000 }, (error, stdout, stderr) =>
          resolve({ error, stdout, stderr }),
        );
      });
    reached.length = 0;
    const guarded = await start(guardEnv(process.env, [trapPort]));
    expect(guarded.error, guarded.stderr).toBeNull();
    expect(JSON.parse(guarded.stdout)).toEqual({ cjs: GUARD_CODE, module: GUARD_CODE });
    expect(reached).toEqual([]);
    const plain = await start({ ...process.env, NODE_OPTIONS: "", [GUARD_ENV]: undefined });
    expect(JSON.parse(plain.stdout)).toEqual({ cjs: "ok", module: "ok" });
  }, 60000);

  // bb's CLI follows a redirect of the server it talks to by itself: the
  // start address of `cliEnv` alone would not keep it off the bb you work in.
  it.skipIf(!bbAppDir)(`keeps bb ${bbApp}'s CLI off the guarded ports when the test bb redirects it`, async () => {
    const dataDir = mkdtempSync(join(tmpdir(), "livecheck-netguard-"));
    const bbCli = (env) =>
      new Promise((resolve) => {
        execFile(process.execPath, [join(bbAppDir, "dist", "bb.js"), "thread", "list", "--json"], { env, timeout: 60000 }, (error, stdout) =>
          resolve({ error, stdout }),
        );
      });
    try {
      const env = cliEnv(process.env, { base: `http://127.0.0.1:${sitePort}`, dataDir, daemonPort: sitePort + 1, guarded: [trapPort] });
      reached.length = 0;
      const guarded = await bbCli(env);
      expect(guarded.error).not.toBeNull();
      expect(guarded.stdout).toContain(`keeps this process off port ${trapPort}`);
      expect(reached).toEqual([]);

      // Without it the CLI follows the redirect to the trap (and fails on its answer).
      await bbCli({ ...env, NODE_OPTIONS: "", [GUARD_ENV]: undefined });
      expect(reached.some((url) => url.startsWith("/api/"))).toBe(true);
    } finally {
      rmSync(dataDir, { recursive: true, force: true });
    }
  }, 150000);

  it("stops a process whose list of ports is broken rather than leave it unguarded", async () => {
    const env = cliEnv(process.env, { base: `http://127.0.0.1:${sitePort}`, dataDir: tmpdir(), daemonPort: sitePort + 1 });
    const broken = await run({ ...env, [GUARD_ENV]: "38886,abc" });
    expect(broken.error).not.toBeNull();
    expect(broken.stdout).toBe("");
    expect(broken.stderr).toContain(`${GUARD_ENV}: abc is no port`);
  });
});
