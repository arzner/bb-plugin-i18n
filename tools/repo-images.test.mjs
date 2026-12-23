// tools/repo-images.mjs keeps off the bb you work in as the live check does
// (#424): its --base goes through the live check's check, a route stays on
// it, and its Chrome is kept off the guarded ports. The tests use stand-in ports of their
// own, never 38886 or 38887 (the refusal of those is resolveTarget's, tested
// in livecheck-report.test.mjs). Without Chrome the browser test is skipped,
// except in CI.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LIVE_PORTS, guardEnv } from "./livecheck-report.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOOL = join(root, "tools", "repo-images.mjs");

/** Runs the tool with `args`; `env` over the test's own, every Node process of it kept off the guarded ports. */
function run(args, env = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [TOOL, ...args], {
      cwd: root,
      env: guardEnv({ ...process.env, ...env }),
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

const listen = (server, host) =>
  new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, host, () => resolve(server.address().port));
  });
const close = (server) => new Promise((resolve) => server.close(() => resolve()));

/**
 * `listen`, on a port the tool takes for `--base`: none of the bb you work
 * in, nor the one before them (its host daemon would be 38886), which a
 * free port the system picks may be.
 */
async function listenAsBase(server, host) {
  for (;;) {
    const port = await listen(server, host);
    if (![...LIVE_PORTS, LIVE_PORTS[0] - 1].includes(port)) return port;
    await close(server);
  }
}

/** What reaches the stand-in for the bb you work in. */
const hits = [];
/** The paths the stand-in test bb was asked for. */
const paths = [];
let trap;
let blocked;
let site;
let base;
let out;

beforeAll(async () => {
  trap = createServer((request, response) => {
    hits.push(request.url);
    response.end("the bb you work in");
  });
  trap.on("upgrade", (request, socket) => {
    hits.push(`upgrade ${request.url}`);
    socket.destroy();
  });
  blocked = await listen(trap, "::").catch(() => listen(trap, "127.0.0.1"));
  site = createServer((request, response) => {
    paths.push(request.url);
    if (request.url === "/image") {
      response.writeHead(302, { location: `http://localhost:${blocked}/from-image` });
      response.end();
      return;
    }
    if (request.url === "/away") {
      response.writeHead(302, { location: `http://127.0.0.1:${blocked}/from-redirect` });
      response.end();
      return;
    }
    response.setHeader("content-type", "text/html; charset=utf-8");
    // A screen with a label of the German dictionary, which the tool waits for.
    response.end(
      `<!doctype html><html><body><p>Einstellungen</p><img src="/image"><script>
        fetch("http://127.0.0.1:${blocked}/fetch").catch(() => {});
        fetch("/away").catch(() => {});
        try { new WebSocket("ws://127.0.0.1:${blocked}/socket"); } catch {}
      </script></body></html>`,
    );
  });
  base = `http://127.0.0.1:${await listenAsBase(site, "127.0.0.1")}`;
  out = mkdtempSync(join(tmpdir(), "repo-images-test-"));
});

afterAll(async () => {
  site?.closeAllConnections();
  trap?.closeAllConnections();
  await Promise.all([site && close(site), trap && close(trap)]);
  if (out) rmSync(out, { recursive: true, force: true });
});

describe("repo-images: the live check's checks of --base and --route (#424)", () => {
  // No Chrome to start: whatever got past a check could reach nothing.
  const noBrowser = { CHROME_PATH: join(tmpdir(), "no-chrome-here") };

  it("checks --base with the live check's resolveTarget", async () => {
    const invalid = await run(["--base", "ftp://127.0.0.1:40000"], noBrowser);
    expect(invalid.code).not.toBe(0);
    expect(invalid.stderr).toMatch(/invalid --base: ftp:\/\/127\.0\.0\.1:40000 is no http or https address/);
    // A port fetch and Chrome refuse to use: resolveTarget's own refusal.
    const bad = await run(["--base", "http://127.0.0.1:6000"], noBrowser);
    expect(bad.code).not.toBe(0);
    expect(bad.stderr).toMatch(/--base is port 6000, one that fetch and browsers refuse to use/);
  });

});

/** Whether Chrome can be started here as the tool starts it; outside CI a test without it is skipped. */
async function chromeHere() {
  try {
    const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
    await browser.close();
    return true;
  } catch (error) {
    if (process.env.CI) throw error;
    return false;
  }
}

describe("repo-images: Chrome kept off the guarded ports (#424)", () => {
  it("makes the images of a page whose redirect, image, fetch and WebSocket go to a guarded port, which gets nothing", async (context) => {
    if (!(await chromeHere())) context.skip();
    // A route that would make the base a user name (`${base}@127.0.0.1:<port>/`)
    // is a path on the base: the tool puts a slash before it, and `pageUrl`
    // would refuse it otherwise.
    const route = `@127.0.0.1:${blocked}/`;
    const result = await run(["--base", base, "--route", route, "--hero", "de", "--pair", "de,de", "--out", out], {
      LIVECHECK_BLOCK_PORTS: String(blocked),
    });
    expect(result.code, result.stderr).toBe(0);
    expect(paths).toContain(`/${route}`);
    expect(existsSync(join(out, "hero.png"))).toBe(true);
    expect(existsSync(join(out, "social-preview.png"))).toBe(true);
    expect(result.stderr).toMatch(new RegExp(`kept the browser off http://127\\.0\\.0\\.1:${blocked}/fetch`));
    expect(hits).toEqual([]);
  }, 120_000);
});
