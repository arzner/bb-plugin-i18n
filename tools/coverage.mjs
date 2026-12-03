#!/usr/bin/env node
/**
 * Measures translation coverage of a language on a live bb interface.
 *
 * Walks routes in a headless Chrome with the plugin set to the language, waits
 * for the translation to settle, and counts visible text nodes: how many show
 * a translation from the dictionary, how many are still English. It counts
 * only what the plugin may translate: conversation, code and inputs are
 * excluded with the same selectors the plugin uses.
 *
 * Usage:
 *   node tools/coverage.mjs [--locale ru] [--base <url>] [--out <file>] [route…]
 *
 *   --locale  language to measure (default: ru)
 *   --base    bb to open (default: $BB_URL or http://127.0.0.1:38886)
 *   --out     JSON list of English strings left (default: coverage-report.<locale>.json)
 *
 * Needs `playwright-core` (a dev dependency) and Google Chrome; set
 * CHROME_PATH to use another Chromium build. Point it at a test instance of bb
 * with the plugin installed, not at a bb you work in.
 *
 * It counts NODES, not distinct strings, so a long repetitive page (keyboard
 * shortcuts, for instance) weighs more than a short one. Look at the per-route
 * breakdown, not just the total.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    locale: { type: "string", default: "ru" },
    base: { type: "string", default: process.env.BB_URL ?? "http://127.0.0.1:38886" },
    out: { type: "string" },
  },
});
const locale = values.locale;
if (!/^[a-z]{2,3}$/.test(locale)) throw new Error(`invalid --locale: ${locale}`);

const { default: dictionary, patterns = [] } = await import(
  pathToFileURL(join(root, "src", "dictionaries", `${locale}.ts`)).href
);
const translations = [...new Set(Object.values(dictionary))];

/**
 * A label translated by a template ("12 Projekte") is not a dictionary value,
 * so every plural form of every template becomes an anchored regex, with the
 * same number and name slots as src/patterns.ts.
 */
const templateSources = patterns.flatMap(({ text }) =>
  text.split("|").map(
    (form) =>
      "^" +
      form
        .trim()
        .split(/(\{[a-z][a-z0-9]*\})/)
        .map((part) =>
          /^\{n\d*\}$/.test(part)
            ? String.raw`[\d.,]+`
            : /^\{name\d*\}$/.test(part)
              ? String.raw`\S(?:.{0,62}\S)?`
              : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        )
        .join("") +
      "$",
  ),
);
if (translations.length === 0) throw new Error(`the ${locale} dictionary is empty`);
const marker = dictionary["New thread"];

/** bb's own routes plus catalogs; catalog text comes from the server. */
const DEFAULT_ROUTES = [
  "/",
  "/settings",
  "/settings/appearance",
  "/settings/keyboard",
  "/settings/files",
  "/settings/machines",
  "/settings/updates",
  "/settings/providers",
  "/settings/experiments",
  "/settings/archived",
  "/settings/usage",
  "/settings/marketplaces",
  "/settings/community",
  "/settings/plugins/i18n",
  "/settings/plugins/memory",
  "/settings/plugins/tasks",
  "/extensions/plugins?view=installed",
  "/extensions/skills",
  "/automations",
  "/skills",
];

const PROTECTED = [
  "[data-markdown-preview]",
  "[data-message-column]",
  "[data-timeline-file-diff]",
  "[data-queued-message-row]",
  "[data-prompt-mention]",
  "[data-bb-i18n-skip]",
  "pre",
  "code",
  "kbd",
  "samp",
  "style",
  "script",
  "textarea",
  "input",
  "select",
  "option",
  '[contenteditable]:not([contenteditable="false"])',
  ".cm-editor",
  ".monaco-editor",
].join(",");

const routes = positionals.length > 0 ? positionals : DEFAULT_ROUTES;

const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" },
);
const context = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
await context.addInitScript((code) => {
  window.localStorage.setItem("bb-plugin-i18n:language", code);
}, locale);
await context.addInitScript(
  ({ list, sources }) => {
    window.__i18nTranslations = new Set(list);
    const templates = sources.map((source) => new RegExp(source));
    window.__i18nIsTranslated = (text) =>
      window.__i18nTranslations.has(text) || templates.some((regex) => regex.test(text));
  },
  { list: translations, sources: templateSources },
);
const page = await context.newPage();

const english = new Map();
let totalEnglish = 0;
let totalTranslated = 0;

for (const route of routes) {
  try {
    await page.goto(`${values.base}${route}`, {
      waitUntil: "domcontentloaded",
      timeout: 25000,
    });
    // Wait until translation starts at all: "New thread" is on every screen.
    if (marker) {
      await page
        .waitForFunction(
          (expected) => {
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
              if (node.data.trim() === expected) return true;
            }
            return false;
          },
          marker,
          { timeout: 30000, polling: 500 },
        )
        .catch(() => {});
    }
    // Wait until translation settles: React renders more, the plugin catches up.
    await page
      .waitForFunction(
        () => {
          let count = 0;
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            if (window.__i18nTranslations.has(node.data.trim())) count += 1;
          }
          const previous = window.__i18nPrevious ?? -1;
          window.__i18nPrevious = count;
          return previous === count && count > 0;
        },
        undefined,
        { timeout: 12000, polling: 600 },
      )
      .catch(() => {});
    await page.waitForTimeout(900);

    const result = await page.evaluate((protectedSelector) => {
      const left = [];
      let translated = 0;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || parent.closest(protectedSelector)) continue;
        if (!parent.offsetParent && parent.tagName !== "BODY") continue;
        const text = node.data.replace(/\s+/g, " ").trim();
        if (text.length < 2) continue;
        if (window.__i18nIsTranslated(text)) {
          translated += 1;
          continue;
        }
        if (!/[A-Za-z]{2}/.test(text)) continue;
        if (/[/\\]/.test(text)) continue;
        if (/^[a-z0-9.+-]+$/.test(text)) continue;
        left.push(text);
      }
      return { left, translated };
    }, PROTECTED);

    totalEnglish += result.left.length;
    totalTranslated += result.translated;
    for (const text of result.left) english.set(text, (english.get(text) ?? 0) + 1);
    const share =
      (100 * result.translated) / (result.translated + result.left.length || 1);
    console.log(
      `${route.padEnd(40)} EN ${String(result.left.length).padStart(4)}   ` +
        `${locale.toUpperCase()} ${String(result.translated).padStart(4)}   ${share.toFixed(0)}%`,
    );
  } catch (error) {
    console.log(`${route.padEnd(40)} error: ${String(error).slice(0, 60)}`);
  }
}

const share = (100 * totalTranslated) / (totalTranslated + totalEnglish || 1);
console.log(
  `\nTOTAL nodes: EN ${totalEnglish}, ${locale.toUpperCase()} ${totalTranslated}` +
    ` → coverage ${share.toFixed(1)}%`,
);
console.log(`unique English strings: ${english.size}`);
for (const [text, count] of [...english.entries()]
  .sort((left, right) => right[1] - left[1])
  .slice(0, 40)) {
  console.log(`  ${String(count).padStart(3)}  ${text.slice(0, 90)}`);
}

writeFileSync(
  values.out ?? `coverage-report.${locale}.json`,
  JSON.stringify(
    [...english.entries()].map(([text, count]) => ({ text, count })),
    null,
    1,
  ),
);
await browser.close();
