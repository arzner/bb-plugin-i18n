#!/usr/bin/env node
/**
 * Generates the images of the repository page from a running TEST bb:
 *
 *   docs/hero.png             one screen of bb in one language (README header)
 *   docs/social-preview.png   1280×640: the plugin name and the same screen in
 *                             two languages side by side (GitHub social preview)
 *
 * Usage:
 *   npm run livecheck -- --keep          # leaves a throwaway bb on port 39886
 *   node tools/repo-images.mjs --base http://127.0.0.1:39886
 *
 *   --base <url>         a running TEST bb (never the bb you work in: ports
 *                        38886 and 38887 are refused)
 *   --route <path>       screen to show (default: /settings/plugins/i18n, the
 *                        language switch); e.g. /threads/<id> for a demo thread
 *   --hero <locale>      language of the hero screenshot (default: de)
 *   --pair <l,l>         languages of the social preview (default: ru,de)
 *   --out <dir>          output directory (default: docs)
 *
 * The livecheck demo project has no personal data, but agent replies can
 * quote the instructions of the logged-in user, and some settings screens show
 * an account or the machine name: look at every image before committing it.
 *
 * Nothing of it reaches the bb you work in (#424), as in the live check
 * (tools/livecheck-report.mjs, #346): --base is refused at ports 38886 and
 * 38887 (`resolveTarget`), and so is a route that leaves its origin
 * (`pageUrl`); Chrome cannot reach either port at any address, by a
 * redirect, an image, a fetch or a WebSocket neither (`browserArgs`;
 * LIVECHECK_BLOCK_PORTS adds ports, for a test's stand-in), and neither can
 * this process (tools/livecheck-netguard.cjs).
 */
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { chromium } from "playwright-core";

import { browserArgs, guardedPorts, pageUrl, portOf, resolveTarget } from "./livecheck-report.mjs";

const { guardNet } = createRequire(import.meta.url)("./livecheck-netguard.cjs");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const { values } = parseArgs({
  options: {
    base: { type: "string" },
    route: { type: "string", default: "/settings/plugins/i18n" },
    hero: { type: "string", default: "de" },
    pair: { type: "string", default: "ru,de" },
    out: { type: "string", default: join(root, "docs") },
  },
});

if (!values.base) throw new Error("--base <url> of a running test bb is required");
// The bb you work in, its server and its host daemon, are refused.
const { base } = resolveTarget({ base: values.base });
/** The ports nothing here reaches: the bb you work in, and a test's stand-in for it (LIVECHECK_BLOCK_PORTS). */
const GUARDED = guardedPorts(process.env.LIVECHECK_BLOCK_PORTS);
guardNet(GUARDED);

const route = values.route.startsWith("/") ? values.route : `/${values.route}`;
// A route that leaves the bb's origin is refused (`@127.0.0.1:38886/`).
const address = pageUrl(base, route);
const pair = values.pair.split(",").map((code) => code.trim());
const locales = [...new Set([values.hero, ...pair])];

const dictionaries = {};
const names = {};
for (const code of locales) {
  if (!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(code)) throw new Error(`invalid locale: ${code}`);
  const { default: dictionary } = await import(
    pathToFileURL(join(root, "src", "dictionaries", `${code}.ts`)).href
  );
  dictionaries[code] = [...new Set(Object.values(dictionary))].filter(Boolean);
}
// Native names from NATIVE_NAMES in src/locale.ts (it cannot be imported:
// its own imports use .js specifiers for the bundler).
const localeSource = readFileSync(join(root, "src", "locale.ts"), "utf8");
for (const code of locales) {
  names[code] = new RegExp(`^\\s*"?${code}"?: "([^"]+)",`, "m").exec(localeSource)?.[1] ?? code;
}

mkdirSync(values.out, { recursive: true });
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  args: browserArgs(GUARDED),
});

/** A request or a WebSocket of `context`'s pages that went to a port of GUARDED failed; the log says which. */
function logKeptOff(context) {
  const keptOff = (url, why) => {
    let port;
    try {
      port = portOf(url);
    } catch {
      return;
    }
    if (GUARDED.includes(port)) console.error(`kept the browser off ${url} (${why})`);
  };
  context.on("requestfailed", (request) => keptOff(request.url(), request.failure()?.errorText ?? "failed"));
  context.on("page", (page) =>
    page.on("websocket", (socket) => socket.on("socketerror", (error) => keptOff(socket.url(), error))),
  );
}

/** A PNG of `route` in `code`, once the translated label count stops changing. */
async function shoot(code, { width, height, scale = 1, path }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  logKeptOff(context);
  await context.addInitScript((value) => localStorage.setItem("bb-plugin-i18n:language", value), code);
  const page = await context.newPage();
  await page.goto(address, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(
    (list) => {
      const set = new Set(list);
      let count = 0;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) if (set.has(node.data.trim())) count += 1;
      const previous = window.__repoImagesPrevious ?? -1;
      window.__repoImagesPrevious = count;
      return previous === count && count > 0;
    },
    dictionaries[code],
    { timeout: 30000, polling: 1000 },
  );
  // Collapsed tool groups and lazy content settle a moment later.
  await page.mouse.move(width - 5, height - 5);
  await page.waitForTimeout(1500);
  const png = await page.screenshot({ path });
  await context.close();
  return png;
}

const hero = join(values.out, "hero.png");
await shoot(values.hero, { width: 1440, height: 900, path: hero });
console.log(`hero ${hero}`);

// Each half of the social preview shows an 860×672 screen (rendered at 2× for
// sharp text), scaled down to fit.
const halves = [];
for (const code of pair) {
  const png = await shoot(code, { width: 860, height: 672, scale: 2 });
  halves.push({ name: names[code], src: `data:image/png;base64,${png.toString("base64")}` });
}

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1280px; height: 640px; overflow: hidden;
    font-family: Inter, "Segoe UI", system-ui, sans-serif;
    background: linear-gradient(135deg, #1d2433 0%, #2c3a52 100%);
    color: #f4f6fa;
  }
  header { height: 160px; padding: 26px 56px 0; display: flex; align-items: center; gap: 26px; }
  header svg { width: 76px; height: 76px; flex: none; }
  h1 { font-size: 54px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; }
  header p { margin-top: 12px; font-size: 24px; color: #b8c2d6; }
  main { display: flex; gap: 32px; padding: 0 56px; }
  figure { flex: 1; position: relative; }
  figure img {
    display: block; width: 568px; height: 444px; object-fit: cover; object-position: left top;
    border-radius: 12px; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
  }
  figcaption {
    position: absolute; right: 14px; bottom: 14px; padding: 6px 14px; border-radius: 999px;
    background: #1d2433; color: #f4f6fa; font-size: 20px; font-weight: 600;
  }
</style></head><body>
  <header>
    <svg viewBox="0 0 24 24" fill="none" stroke="#f4f6fa" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
    <div><h1>Interface Language</h1><p>A bb plugin: the bb interface in your language</p></div>
  </header>
  <main>
    ${halves.map((half) => `<figure><img src="${half.src}"><figcaption>${half.name}</figcaption></figure>`).join("\n    ")}
  </main>
</body></html>`;

const context = await browser.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.setContent(html, { waitUntil: "load" });
const social = join(values.out, "social-preview.png");
await page.screenshot({ path: social });
await context.close();
await browser.close();

const size = statSync(social).size;
console.log(`social preview ${social} (${(size / 1024).toFixed(0)} KB)`);
if (size >= 1024 * 1024) {
  console.error("the social preview is 1 MB or more; GitHub rejects it");
  process.exit(1);
}
