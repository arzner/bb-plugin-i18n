// The browser's guard of the live check (#346), in Google Chrome: a page of
// the bb under test, or a redirect from it, never reaches a port the browser
// is kept off. The tests use a stand-in port of their own, never 38886 or
// 38887. Without Chrome they are skipped, except in CI.
import { createServer } from "node:http";

import { chromium } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { browserArgs, portOf } from "./livecheck-report.mjs";

const listen = (server, host) =>
  new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, host, () => resolve(server.address().port));
  });
const close = (server) => new Promise((resolve) => server.close(() => resolve()));

/** What reaches the stand-in for the bb you work in. */
const hits = [];
let trap;
let blocked;
let site;
let base;

beforeAll(async () => {
  trap = createServer((request, response) => {
    hits.push(request.url);
    response.end("the bb you work in");
  });
  trap.on("upgrade", (request, socket) => {
    hits.push(`upgrade ${request.url}`);
    socket.destroy();
  });
  // Both IPv4 and IPv6 where the machine has them.
  blocked = await listen(trap, "::").catch(() => listen(trap, "127.0.0.1"));
  site = createServer((request, response) => {
    const redirect = (location) => {
      response.writeHead(302, { location });
      response.end();
    };
    const html = (body) => {
      response.setHeader("content-type", "text/html; charset=utf-8");
      response.end(`<!doctype html><html><body>${body}</body></html>`);
    };
    if (request.url === "/redirect") return redirect(`http://127.0.0.1:${blocked}/from-redirect`);
    // A hop on the same origin first: a route handler of Playwright would see only this one.
    if (request.url === "/hop") return redirect("/redirect");
    if (request.url === "/image") return redirect(`http://localhost:${blocked}/from-image`);
    if (request.url === "/page") {
      return html(
        `<p>A page</p><img src="/image"><script>
          for (const url of ["http://127.0.0.1:${blocked}/fetch", "http://[::1]:${blocked}/fetch6", "http://2130706433:${blocked}/decimal"]) {
            fetch(url).catch(() => {});
          }
          try { new WebSocket("ws://127.0.0.1:${blocked}/socket"); } catch {}
        </script>`,
      );
    }
    return html("<p>Settings</p>");
  });
  base = `http://127.0.0.1:${await listen(site, "127.0.0.1")}`;
});

afterAll(async () => {
  site?.closeAllConnections();
  trap?.closeAllConnections();
  await Promise.all([site && close(site), trap && close(trap)]);
});

/** Chrome as the live check launches it (CHROME_PATH or the "chrome" channel), with `args`; null without one outside CI. */
async function launch(args) {
  try {
    return await chromium.launch({
      ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
      args,
    });
  } catch (error) {
    if (process.env.CI) throw error;
    return null;
  }
}

/**
 * Opens each path in a page of its own (a failed navigation would interrupt
 * the next one in the same page, #85); what failed, and every request and
 * WebSocket that failed (`url (error)` for a WebSocket), as the check's
 * contexts listen for them (newContext in tools/livecheck.mjs).
 */
async function visit(browser, paths) {
  const context = await browser.newContext();
  const failed = [];
  context.on("requestfailed", (request) => failed.push(request.url()));
  context.on("page", (page) =>
    page.on("websocket", (socket) => socket.on("socketerror", (error) => failed.push(`${socket.url()} (${error})`))),
  );
  const errors = {};
  for (const path of paths) {
    const page = await context.newPage();
    await page
      .goto(`${base}${path}`, { waitUntil: "load", timeout: 10000 })
      .then(() => page.waitForTimeout(1000))
      .catch((error) => {
        errors[path] = String(error).split("\n")[0];
      });
    await page.close();
  }
  await context.close();
  return { errors, failed };
}

describe("the browser's guard (#346)", () => {
  it("without it, a redirect, an image, a fetch and a WebSocket reach the port (the test's own check)", async (context) => {
    const browser = await launch([]);
    if (!browser) return context.skip();
    hits.length = 0;
    try {
      const { errors } = await visit(browser, ["/hop", "/page"]);
      expect(errors).toEqual({});
      expect(hits).toEqual(expect.arrayContaining(["/from-redirect", "/from-image", "/fetch", "upgrade /socket"]));
    } finally {
      await browser.close();
    }
  }, 60000);

  it("with it, nothing reaches the port: not a redirect's next hop, an image, a fetch at any address or a WebSocket", async (context) => {
    const browser = await launch(browserArgs([blocked]));
    if (!browser) return context.skip();
    hits.length = 0;
    try {
      const { errors, failed } = await visit(browser, ["/settings", "/hop", "/redirect", "/page"]);
      expect(hits).toEqual([]);
      // The redirects fail as a navigation, before any connection is made.
      expect(Object.keys(errors).sort()).toEqual(["/hop", "/redirect"]);
      for (const error of Object.values(errors)) expect(error).toMatch(/page\.goto: net::ERR_NAME_NOT_RESOLVED/);
      // The failed requests and WebSockets name the port they were kept off (the check's log).
      expect(failed.filter((url) => portOf(url.split(" ")[0]) === blocked)).toEqual(
        expect.arrayContaining([
          `http://127.0.0.1:${blocked}/from-redirect`,
          `http://localhost:${blocked}/from-image`,
          `http://127.0.0.1:${blocked}/fetch`,
          expect.stringMatching(new RegExp(`^ws://127\\.0\\.0\\.1:${blocked}/socket \\(.*net::ERR_NAME_NOT_RESOLVED`)),
        ]),
      );
    } finally {
      await browser.close();
    }
  }, 60000);
});
