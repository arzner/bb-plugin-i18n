// @vitest-environment jsdom
/**
 * Two places of the Account Pooler (Settings → Plugins → Account Pooler),
 * in bb 0.52's markup (`account-pool`):
 *
 * - the "Machine tokens" list (#309): a machine's row (`Xr`) with its
 *   token's meta, one text node each, `issued ${zn(mintedAt)}` and
 *   `used ${zn(lastUsedAt)}` or "never used"; `zn` writes "just now",
 *   "<n> min ago", "<n>h ago" or "<n>d ago";
 * - the badge "Active" (`vl`) of an account selected for new conversations,
 *   one badge per account, after the plan's badge in the account's row and in its details dialog
 *   (#315): a context entry of its markup (`account-active`) where the
 *   language reads bb's general "Active" in the plural.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import { ACCOUNT_ACTIVE_SELECTOR, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const byId = (id: string) => document.getElementById(id)!;

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

const ROOT = (inner: string) => `<div data-bb-plugin-root="" data-bb-plugin="account-pool">${inner}</div>`;

/** One meta of a settings row (`Xr`): the dot, a space, the text in a nowrap span. */
const meta = (id: string, text: string) =>
  `<span class="text-xs text-subtle-foreground"><span aria-hidden="true" class="ml-1.5 pr-0.5">\u00b7</span> ` +
  `<span id="${id}" class="whitespace-nowrap">${text}</span></span>`;

/** A machine's row in the "Machine tokens" list (`Xr` with `meta` and the Rotate button). */
const tokenRow = (index: number, machine: string, issued: string, used: string) =>
  `<div role="listitem" class="text-sm py-1"><div class="grid items-center gap-x-3 grid-cols-1 @min-[30rem]/settings-list:grid-cols-[minmax(0,1fr)_auto]">` +
  `<div class="min-w-0 break-words"><span id="machine-${index}" class="text-foreground font-normal">${machine}</span>` +
  meta(`issued-${index}`, issued) +
  meta(`used-${index}`, used) +
  `</div><div data-settings-control="" class="flex items-center gap-2 col-start-1 mt-2 justify-self-start">` +
  `<button type="button" aria-label="Rotate the token for ${machine}" class="h-7 px-2.5 text-xs">Rotate</button></div></div></div>`;

/**
 * The "Machine tokens" setting of the pool's hub (`Qs` > `Xr` with the
 * machines' rows as its children), each row `[machine, issued, used]`.
 */
const tokensList = (rows: readonly (readonly [string, string, string])[]) =>
  ROOT(
    `<div class="py-3 last:pb-0"><div role="list" aria-label="Machine tokens" class="@container/settings-list">` +
      `<div role="listitem" class="text-sm py-2.5 first:pt-0 last:pb-0"><div class="grid items-center gap-x-3 grid-cols-1 min-h-8">` +
      `<div class="min-w-0 break-words"><span class="text-foreground font-medium">Machine tokens</span></div>` +
      `<div class="min-w-0 col-start-1"><div class="mt-0.5 text-xs leading-snug text-subtle-foreground/75">Each machine reaches the pool with its own token.` +
      ` Rotate one if it may have leaked; the old token keeps working for ten minutes.</div></div></div>` +
      `<div role="list" class="mt-1 border-l border-border ml-1.5 pl-3.5">` +
      rows.map(([machine, issued, used], index) => tokenRow(index, machine, issued, used)).join("") +
      `</div></div></div></div>`,
  );

const BADGE = "shrink-0 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-2xs leading-none text-subtle-foreground";
const ACTIVE = "shrink-0 rounded-sm border border-foreground bg-foreground px-1.5 py-0.5 text-2xs font-medium leading-none text-background";

/** An account's row in the list (bb 0.52 `mp`), as in pooler-row-badges.test.ts. */
const accountRow = (plan: string, options: { readonly email?: boolean; readonly extra?: boolean } = {}) =>
  ROOT(
    `<div class="space-y-1"><div class="@container/account-row flex items-center gap-3 text-sm">` +
      `<button type="button" aria-label="Reorder Personal" role="button" tabindex="0" aria-disabled="false" aria-roledescription="sortable"` +
      ` class="size-8 shrink-0 touch-none text-muted-foreground"><svg aria-hidden="true"></svg></button>` +
      `<div class="group relative -mx-2 flex min-w-0 flex-1 select-none items-center gap-2 rounded-md px-2 py-2.5">` +
      `<button type="button" aria-label="Open Personal" class="grid min-w-0 flex-1 grid-cols-1 items-center gap-y-1.5 rounded-md text-left">` +
      `<div class="min-w-0 flex-1 space-y-1"><div class="flex min-w-0 flex-wrap items-center gap-1.5">` +
      `<span id="row-label" class="truncate text-sm font-medium text-foreground">Personal</span>` +
      (options.email === false ? "" : `<span class="min-w-0 truncate text-xs text-subtle-foreground/75">me@example.com</span>`) +
      `<span id="row-plan" class="${BADGE}">${plan}</span><span id="row-active" class="${ACTIVE}">Active</span>` +
      (options.extra === true ? `<span id="row-extra" class="${BADGE}">Extra usage available</span>` : "") +
      `</div><div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-subtle-foreground/75">` +
      `<span class="inline-flex shrink-0 items-center gap-1.5"><span class="size-1.5 rounded-full bg-success"></span>Ready</span>` +
      `</div></div></button><button type="button" aria-label="Personal actions" aria-haspopup="menu" class="relative h-7 w-7 shrink-0"><svg></svg></button>` +
      `</div></div></div>`,
  );

/** The details dialog's badges: the plan, "Active", the state. */
const dialogBadges = (plan: string) =>
  `<div class="flex items-center gap-2"><span id="dlg-plan" class="${BADGE}">${plan}</span>` +
  `<span id="dlg-active" class="${ACTIVE}">Active</span><span id="dlg-state" class="${BADGE}">Ready</span></div>`;

/** The details dialog (`kn`) on a desktop. */
const accountDialog = (plan: string) =>
  `<div role="dialog" aria-labelledby="dialog-title" data-state="open" data-bb-plugin="account-pool" data-bb-plugin-root=""` +
  ` data-bb-portaled-overlay="" tabindex="-1" class="fixed grid max-h-[85vh] sm:max-w-xl">` +
  `<div class="flex flex-col flex-row items-start justify-between gap-4 space-y-0">` +
  `<h2 id="dialog-title" class="text-lg font-semibold leading-none tracking-tight">Personal</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${dialogBadges(plan)}</div></div>`;

/** The same dialog on a phone: bb's drawer. */
const accountDrawer = (plan: string) =>
  `<div data-bb-portaled-overlay="" data-bb-plugin="account-pool" data-bb-plugin-root="" aria-labelledby="dialog-title" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<div class="grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto px-4 pt-2 pb-4"><div class="flex flex-row items-start justify-between gap-4">` +
  `<h2 id="dialog-title" class="text-lg font-semibold">Personal</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${dialogBadges(plan)}</div></div></div>`;

/**
 * What each language shows in the "Machine tokens" list, and for the badge
 * "Active" of one account: the wording a reviewer checks against the
 * glossary. "Active" is absent where bb's general "Active" reads fine.
 */
const EXPECTED: Record<string, Readonly<Record<string, string>>> = {
  ru: {
    "issued just now": "выдан только что",
    "issued 5 min ago": "выдан 5 мин назад",
    "issued 3h ago": "выдан 3 ч назад",
    "issued 2d ago": "выдан 2 дн. назад",
    "used just now": "использован только что",
    "used 5 min ago": "использован 5 мин назад",
    "used 3h ago": "использован 3 ч назад",
    "used 2d ago": "использован 2 дн. назад",
    "never used": "не использовался",
    Active: "Активен",
  },
  de: {
    "issued just now": "gerade eben ausgestellt",
    "issued 5 min ago": "ausgestellt vor 5 Min.",
    "issued 3h ago": "ausgestellt vor 3 Std.",
    "issued 2d ago": "ausgestellt vor 2 Tagen",
    "used just now": "gerade eben verwendet",
    "used 5 min ago": "verwendet vor 5 Min.",
    "used 3h ago": "verwendet vor 3 Std.",
    "used 2d ago": "verwendet vor 2 Tagen",
    "never used": "nie verwendet",
  },
  "zh-CN": {
    "issued just now": "刚刚签发",
    "issued 5 min ago": "5 分钟前签发",
    "issued 3h ago": "3 小时前签发",
    "issued 2d ago": "2 天前签发",
    "used just now": "上次使用 刚刚",
    "used 5 min ago": "上次使用 5 分钟前",
    "used 3h ago": "上次使用 3 小时前",
    "used 2d ago": "上次使用 2 天前",
    "never used": "从未使用",
  },
  "zh-TW": {
    "issued just now": "剛剛簽發",
    "issued 5 min ago": "5 分鐘前簽發",
    "issued 3h ago": "3 小時前簽發",
    "issued 2d ago": "2 天前簽發",
    "used just now": "上次使用 剛剛",
    "used 5 min ago": "上次使用 5 分鐘前",
    "used 3h ago": "上次使用 3 小時前",
    "used 2d ago": "上次使用 2 天前",
    "never used": "從未使用",
  },
  ja: {
    "issued just now": "たった今発行",
    "issued 5 min ago": "5分前に発行",
    "issued 3h ago": "3時間前に発行",
    "issued 2d ago": "2日前に発行",
    "used just now": "最終使用 たった今",
    "used 5 min ago": "最終使用 5分前",
    "used 3h ago": "最終使用 3時間前",
    "used 2d ago": "最終使用 2日前",
    "never used": "未使用",
  },
  ko: {
    "issued just now": "방금 발급",
    "issued 5 min ago": "5분 전 발급",
    "issued 3h ago": "3시간 전 발급",
    "issued 2d ago": "2일 전 발급",
    "used just now": "마지막 사용: 방금",
    "used 5 min ago": "마지막 사용: 5분 전",
    "used 3h ago": "마지막 사용: 3시간 전",
    "used 2d ago": "마지막 사용: 2일 전",
    "never used": "사용한 적 없음",
  },
  uk: {
    "issued just now": "видано щойно",
    "issued 5 min ago": "видано 5 хв тому",
    "issued 3h ago": "видано 3 год тому",
    "issued 2d ago": "видано 2 дн. тому",
    "used just now": "використано щойно",
    "used 5 min ago": "використано 5 хв тому",
    "used 3h ago": "використано 3 год тому",
    "used 2d ago": "використано 2 дн. тому",
    "never used": "не використано",
    Active: "Активний",
  },
  es: {
    "issued just now": "emitido hace un momento",
    "issued 5 min ago": "emitido hace 5 min",
    "issued 3h ago": "emitido hace 3 h",
    "issued 2d ago": "emitido hace 2 d",
    "used just now": "usado hace un momento",
    "used 5 min ago": "usado hace 5 min",
    "used 3h ago": "usado hace 3 h",
    "used 2d ago": "usado hace 2 d",
    "never used": "nunca usado",
    Active: "Activa",
  },
  "pt-BR": {
    "issued just now": "emitido agora mesmo",
    "issued 5 min ago": "emitido há 5 min",
    "issued 3h ago": "emitido há 3 h",
    "issued 2d ago": "emitido há 2 d",
    "used just now": "usado agora mesmo",
    "used 5 min ago": "usado há 5 min",
    "used 3h ago": "usado há 3 h",
    "used 2d ago": "usado há 2 d",
    "never used": "nunca usado",
    Active: "Ativa",
  },
};

/** `zn`'s four forms. */
const TIMES = ["just now", "5 min ago", "3h ago", "2d ago"] as const;

/** Other numbers of each form of `zn`: its edges (59 min, 23 h) and plural forms. */
const NUMBERS = ["1 min ago", "2 min ago", "21 min ago", "59 min ago", "1h ago", "4h ago", "23h ago", "1d ago", "5d ago", "31d ago", "365d ago"];

describe.each(REGISTRY)("the Account Pooler's machine tokens and the badge \"Active\" in %s (#309, #315)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const expected = EXPECTED[locale]!;
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const usual = (text: string) => translateValue(dictionary, text, templates) ?? text;
  /** The badge "Active" of one account in `locale`. */
  const active = expected.Active ?? usual("Active");

  /** Shows `markup` and starts translating, with the user's own entries `user`. */
  function show(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    translator = null;
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: user === undefined ? dictionary : dictionaryFor(locale, user),
      templates,
      nameHints: nameHintsFor(locale),
      usagePanel: usagePanelFor(locale),
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
    return translator;
  }

  describe("the \"Machine tokens\" list (#309)", () => {
    it.each(TIMES)("translates \"issued %s\" and \"used …\" of a machine's token", (time) => {
      show(tokensList([["studio-mac", `issued ${time}`, `used ${time}`]]));
      expect(byId("issued-0").textContent).toBe(expected[`issued ${time}`]);
      expect(byId("used-0").textContent).toBe(expected[`used ${time}`]);
      expect(byId("machine-0").textContent).toBe("studio-mac");
    });

    it("keeps a machine's name as written, also one that reads like bb's words", () => {
      const names = ["never used", "used 3h ago", "issued just now", "Server", "Desktop", "Active", "host_01J9Z"];
      show(tokensList(names.map((name) => [name, "issued 3h ago", "never used"] as const)));
      names.forEach((name, index) => {
        expect(byId(`machine-${index}`).textContent, name).toBe(name);
        expect(byId(`issued-${index}`).textContent, name).toBe(expected["issued 3h ago"]);
        expect(byId(`used-${index}`).textContent, name).toBe(expected["never used"]);
      });
      // The setting's own title stays bb's label.
      expect(document.querySelector('[role="list"][aria-label] > [role="listitem"] span.font-medium')!.textContent).toBe(usual("Machine tokens"));
    });

    it("translates \"never used\"", () => {
      show(tokensList([["studio-mac", "issued 3h ago", "never used"]]));
      expect(byId("used-0").textContent).toBe(expected["never used"]);
      expect(expected["never used"]).not.toBe("never used");
    });

    it("words the time as bb's relative times read on their own (\"3 ч назад\")", () => {
      for (const time of TIMES) {
        show(tokensList([["studio-mac", `issued ${time}`, `used ${time}`]]));
        const issued = byId("issued-0").textContent!;
        const used = byId("used-0").textContent!;
        expect(issued, time).not.toContain("issued");
        expect(used, time).not.toContain("used ");
        // The time reads as bb's relative time does on its own ("3 ч назад").
        expect(issued, time).toContain(usual(time));
        expect(used, time).toContain(usual(time));
      }
    });

    it("reads every number of each form, plural forms included", () => {
      const rows = NUMBERS.map((time, index) => [`m${index}`, `issued ${time}`, `used ${time}`] as const);
      show(tokensList(rows));
      NUMBERS.forEach((time, index) => {
        const issued = byId(`issued-${index}`).textContent!;
        const used = byId(`used-${index}`).textContent!;
        const number = time.match(/\d+/)![0];
        for (const [shown, verb] of [
          [issued, "issued"],
          [used, "used"],
        ] as const) {
          expect(shown, `${verb} ${time}`).not.toContain(verb === "used" ? "used " : verb);
          expect(shown, `${verb} ${time}`).toContain(number);
          expect(shown, `${verb} ${time}`).toContain(usual(time));
        }
      });
    });

    it("lists several machines, each with its own meta", () => {
      show(
        tokensList([
          ["studio-mac", "issued 2d ago", "used 5 min ago"],
          ["build-box", "issued just now", "never used"],
          ["laptop", "issued 3h ago", "used just now"],
        ]),
      );
      expect(byId("issued-0").textContent).toBe(expected["issued 2d ago"]);
      expect(byId("used-0").textContent).toBe(expected["used 5 min ago"]);
      expect(byId("issued-1").textContent).toBe(expected["issued just now"]);
      expect(byId("used-1").textContent).toBe(expected["never used"]);
      expect(byId("issued-2").textContent).toBe(expected["issued 3h ago"]);
      expect(byId("used-2").textContent).toBe(expected["used just now"]);
      expect(["studio-mac", "build-box", "laptop"].map((_, index) => byId(`machine-${index}`).textContent)).toEqual([
        "studio-mac",
        "build-box",
        "laptop",
      ]);
    });

    it("follows the time bb writes anew, and a token used for the first time", async () => {
      show(tokensList([["studio-mac", "issued just now", "never used"]]));
      const issued = byId("issued-0").firstChild as Text;
      const used = byId("used-0").firstChild as Text;
      issued.data = "issued 5 min ago";
      used.data = "used just now";
      await settle();
      expect(byId("issued-0").textContent).toBe(expected["issued 5 min ago"]);
      expect(byId("used-0").textContent).toBe(expected["used just now"]);
      issued.data = "issued 3h ago";
      used.data = "used 3h ago";
      await settle();
      expect(byId("issued-0").textContent).toBe(expected["issued 3h ago"]);
      expect(byId("used-0").textContent).toBe(expected["used 3h ago"]);
    });

    it("leaves a time bb does not write English", () => {
      for (const time of ["3 hours ago", "yesterday", "in 5 min"]) {
        show(tokensList([["studio-mac", `issued ${time}`, `used ${time}`]]));
        expect(byId("issued-0").textContent, time).toBe(`issued ${time}`);
        expect(byId("used-0").textContent, time).toBe(`used ${time}`);
      }
    });

    it("gives the English back when translation stops", () => {
      show(tokensList([["studio-mac", "issued 3h ago", "never used"]]));
      translator!.stop();
      translator = null;
      expect(byId("issued-0").textContent).toBe("issued 3h ago");
      expect(byId("used-0").textContent).toBe("never used");
    });
  });

  describe("the badge \"Active\" of one account (#315)", () => {
    it("reads the badge in the account's row, with and without the e-mail and with \"Extra usage available\"", () => {
      for (const options of [{}, { email: false }, { extra: true }, { email: false, extra: true }]) {
        show(accountRow("Max", options));
        expect(byId("row-active").textContent, JSON.stringify(options)).toBe(active);
        expect(byId("row-plan").textContent).toBe("Max");
        if (options.extra === true) expect(byId("row-extra").textContent).toBe(usual("Extra usage available"));
      }
    });

    it("reads the badge after bb's \"API key\" and \"OAuth\" in the plan's place", () => {
      for (const plan of ["API key", "OAuth"]) {
        show(accountRow(plan));
        expect(byId("row-active").textContent, plan).toBe(active);
        show(accountDialog(plan));
        expect(byId("dlg-active").textContent, plan).toBe(active);
      }
    });

    it("reads the badge in the details dialog, on a desktop and on a phone", () => {
      for (const dialog of [accountDialog, accountDrawer]) {
        show(dialog("Pro"));
        expect(byId("dlg-active").textContent).toBe(active);
        expect(byId("dlg-plan").textContent).toBe("Pro");
      }
    });

    it("is one account in the languages that read bb's general \"Active\" in the plural", () => {
      if (expected.Active === undefined) {
        expect(contextFor(locale)?.entriesFor("Active").some((entry) => entry.value === "account-active") ?? false).toBe(false);
        return;
      }
      expect(expected.Active).not.toBe(usual("Active"));
    });

    it("keeps bb's general \"Active\" elsewhere", () => {
      const elsewhere =
        // A badge of the same look outside the Account Pooler.
        `<div><span class="${BADGE}">Max</span><span id="other-badge" class="${ACTIVE}">Active</span></div>` +
        // bb's thread filter and a settings row's badge (`Gs`) in the plugin.
        `<button type="button" id="filter">Active</button>` +
        ROOT(
          `<div class="min-w-0 break-words"><span class="text-foreground font-medium">Hub</span> ` +
            `<span class="inline-flex align-middle"><span id="settings-badge" class="${BADGE}">Active</span></span></div>`,
        ) +
        // The details dialog's badge row with a badge between the plan and "Active".
        accountDialog("Max").replace(
          /(<span id="dlg-active"[^>]*>Active<\/span>)(<span id="dlg-state"[^>]*>Ready<\/span>)/,
          (_, badge: string, state: string) => state + badge.replace('id="dlg-active"', 'id="first"'),
        );
      show(elsewhere);
      for (const id of ["other-badge", "filter", "settings-badge"]) expect(byId(id).textContent, id).toBe(usual("Active"));
      expect(byId("first").textContent).toBe(usual("Active"));
      expect(byId("first").closest('[role="dialog"][data-bb-plugin="account-pool"]')).not.toBeNull();
      expect(document.querySelectorAll(ACCOUNT_ACTIVE_SELECTOR)).toHaveLength(0);
    });

    it("matches the badge and nothing else of the row and the dialogs", () => {
      for (const markup of [accountRow("Max"), accountRow("Max", { email: false, extra: true }), accountDialog("Max"), accountDrawer("Max")]) {
        document.body.innerHTML = markup;
        const matched = [...document.querySelectorAll(ACCOUNT_ACTIVE_SELECTOR)].map((element) => element.id);
        expect(matched).toEqual([document.getElementById("row-active") === null ? "dlg-active" : "row-active"]);
      }
    });

    it("lets the user's own entry for \"Active\" win, also in the badge", () => {
      show(accountRow("Max"), { Active: "Mine" });
      expect(byId("row-active").textContent).toBe("Mine");
    });

    it("gives the English back when translation stops", () => {
      show(accountDialog("Max"));
      translator!.stop();
      translator = null;
      expect(byId("dlg-active").textContent).toBe("Active");
    });
  });
});
