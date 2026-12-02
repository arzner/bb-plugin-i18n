#!/usr/bin/env node
/**
 * Measures translation coverage on the live bb interface (Russian only for now;
 * a multi-language version comes with the dictionary update).
 *
 * Walks routes in a headless browser, waits for the translation to settle, and
 * counts visible text nodes: how many are Russian, how many are still English.
 * It counts only what the plugin may translate: conversation, code and inputs
 * are excluded with the same selectors the plugin uses.
 *
 * Run:  node tools/coverage.mjs [route…]
 * Needs playwright and a running bb on 127.0.0.1:38886.
 *
 * It counts NODES, not distinct strings, so a long repetitive page (keyboard
 * shortcuts, for instance) weighs more than a short one. Look at the per-route
 * breakdown, not just the total.
 */
import { writeFileSync } from "node:fs";

import { chromium } from "playwright";

const BASE = process.env.BB_URL ?? "http://127.0.0.1:38886";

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

const routes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : DEFAULT_ROUTES;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
const english = new Map();
let totalEn = 0;
let totalRu = 0;

for (const route of routes) {
  try {
    await page.goto(`${BASE}${route}`, {
      waitUntil: "domcontentloaded",
      timeout: 25000,
    });
    // Wait until translation starts at all: "New thread" is on every screen,
    // and until it shows in Russian the plugin has not applied the dictionary.
    await page
      .waitForFunction(
        () => {
          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
          );
          let node;
          while ((node = walker.nextNode())) {
            if (node.data.trim() === "Новый тред") return true;
          }
          return false;
        },
        { timeout: 30000, polling: 500 },
      )
      .catch(() => {});
    // Wait until translation settles: React renders more, the plugin catches up.
    await page
      .waitForFunction(
        () => {
          let count = 0;
          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
          );
          let node;
          while ((node = walker.nextNode())) {
            if (/[А-Яа-яЁё]/.test(node.data)) count += 1;
          }
          const previous = window.__ruPrev ?? -1;
          window.__ruPrev = count;
          return previous === count && count > 0;
        },
        { timeout: 12000, polling: 600 },
      )
      .catch(() => {});
    await page.waitForTimeout(900);

    const result = await page.evaluate((protectedSelector) => {
      const en = [];
      let ru = 0;
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || parent.closest(protectedSelector)) continue;
        if (!parent.offsetParent && parent.tagName !== "BODY") continue;
        const text = node.data.replace(/\s+/g, " ").trim();
        if (text.length < 2) continue;
        if (/[А-Яа-яЁё]/.test(text)) {
          ru += 1;
          continue;
        }
        if (!/[A-Za-z]{2}/.test(text)) continue;
        if (/[/\\]/.test(text)) continue;
        if (/^[a-z0-9.+-]+$/.test(text)) continue;
        en.push(text);
      }
      return { en, ru };
    }, PROTECTED);

    totalEn += result.en.length;
    totalRu += result.ru;
    for (const text of result.en) {
      english.set(text, (english.get(text) ?? 0) + 1);
    }
    const share = (100 * result.ru) / (result.ru + result.en.length || 1);
    console.log(
      `${route.padEnd(40)} EN ${String(result.en.length).padStart(4)}   RU ${String(result.ru).padStart(4)}   ${share.toFixed(0)}%`,
    );
  } catch (error) {
    console.log(`${route.padEnd(40)} error: ${String(error).slice(0, 60)}`);
  }
}

const share = (100 * totalRu) / (totalRu + totalEn || 1);
console.log(
  `\nTOTAL nodes: EN ${totalEn}, RU ${totalRu} → coverage ${share.toFixed(1)}%`,
);
console.log(`unique English strings: ${english.size}`);
for (const [text, count] of [...english.entries()]
  .sort((left, right) => right[1] - left[1])
  .slice(0, 40)) {
  console.log(`  ${String(count).padStart(3)}  ${text.slice(0, 90)}`);
}

writeFileSync(
  "coverage-report.json",
  JSON.stringify(
    [...english.entries()].map(([text, count]) => ({ text, count })),
    null,
    1,
  ),
);
await browser.close();
