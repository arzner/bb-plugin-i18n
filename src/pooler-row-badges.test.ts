// @vitest-environment jsdom
/**
 * The Account Pooler's account row and details dialog (Settings → Plugins →
 * Account Pooler), in bb 0.52's markup (`account-pool`):
 *
 * - the state (`hl`): "Ready", "Exhausted", "Exhausted · resets in 2h 5m",
 *   "Held · retry at 14:05", … one text node, in the row after a dot and in
 *   the dialog as its last badge (#300);
 * - a Codex window's label (`op`): "3 hour", "30 minute", "2 day" (#300);
 * - the row's `["used ", zn(lastUsedAt)]`, two text nodes (#306);
 * - the plan (`bl`): "Max", "Ultra", the provider's plan ("Pro", "Team"),
 *   else bb's "API key" or "OAuth", the first badge (`Mo`) after the label
 *   in the row and in the dialog (#307). The provider's plan stays as
 *   written; bb's own words keep their translation.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import { ACCOUNT_DIALOG_BADGES_SELECTOR, ACCOUNT_ROW_STATE_SELECTOR, LAYOUT_STYLE_ATTRIBUTE } from "./layout-style.js";
import { translateValue } from "./translate.js";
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

const BADGE = "shrink-0 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-2xs leading-none text-subtle-foreground";
const ACTIVE = "shrink-0 rounded-sm border border-foreground bg-foreground px-1.5 py-0.5 text-2xs font-medium leading-none text-background";

interface RowOptions {
  readonly email?: string | null;
  readonly active?: boolean;
  readonly extra?: boolean;
  /** The text nodes of the "used" span (`["used ", zn(…)]`), or `null` for an account never used. */
  readonly used?: readonly string[] | null;
}

/**
 * An account's row in the list (bb 0.52 `mp`): the handle, the button with
 * the label, the email, the plan and the other badges, then the state and
 * "used …", the windows' slots, the menu.
 */
const accountRow = (label: string, plan: string, state: string, options: RowOptions = {}) => {
  const { email = "me@example.com", active = true, extra = false, used = ["used ", "3h ago"] } = options;
  return (
    `<div data-bb-plugin-root="" data-bb-plugin="account-pool"><div class="space-y-1">` +
    `<div class="@container/account-row flex items-center gap-3 text-sm">` +
    `<button type="button" aria-label="Reorder ${label}" role="button" tabindex="0" aria-disabled="false" aria-roledescription="sortable"` +
    ` class="size-8 shrink-0 touch-none text-muted-foreground"><svg aria-hidden="true"></svg></button>` +
    `<div class="group relative -mx-2 flex min-w-0 flex-1 select-none items-center gap-2 rounded-md px-2 py-2.5">` +
    `<button type="button" aria-label="Open ${label}" class="grid min-w-0 flex-1 grid-cols-1 items-center gap-y-1.5 rounded-md text-left">` +
    `<div class="min-w-0 flex-1 space-y-1"><div class="flex min-w-0 flex-wrap items-center gap-1.5">` +
    `<span id="row-label" class="truncate text-sm font-medium text-foreground">${label}</span>` +
    (email === null ? "" : `<span id="row-email" class="min-w-0 truncate text-xs text-subtle-foreground/75">${email}</span>`) +
    `<span id="row-plan" class="${BADGE}">${plan}</span>` +
    (active ? `<span id="row-active" class="${ACTIVE}">Active</span>` : "") +
    (extra ? `<span id="row-extra" class="${BADGE}">Extra usage available</span>` : "") +
    `</div><div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-subtle-foreground/75">` +
    `<span id="row-state" class="inline-flex shrink-0 items-center gap-1.5"><span class="size-1.5 rounded-full bg-success"></span>${state}</span>` +
    (used === null ? "" : `<span id="row-used"></span>`) +
    `</div></div>` +
    `<div class="flex flex-wrap items-center gap-x-4 gap-y-1"><div class="w-16 text-left tabular-nums">` +
    `<div class="text-2xs uppercase tracking-wide text-subtle-foreground/75">5H</div><div class="text-xs font-semibold">42%</div></div></div>` +
    `</button><button type="button" aria-label="${label} actions" aria-haspopup="menu" class="relative h-7 w-7 shrink-0"><svg></svg></button>` +
    `</div></div></div></div>`
  );
};

/** A usage window of the dialog (`ll`): the label, the bar, the line. */
const windowRow = (id: string, label: string) =>
  `<div class="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm"><div id="${id}" class="text-muted-foreground">${label}</div>` +
  `<div class="min-w-0"><div class="mb-1 h-1.5 overflow-hidden rounded-full bg-muted"><div class="h-full rounded-full bg-primary"></div></div>` +
  `<div class="text-xs text-muted-foreground">—  · other accounts preferred from 98%</div></div></div>`;

/** The dialog's body: the plan, "Active", the state; the windows; the facts. */
const dialogBody = (plan: string, state: string, windows: string, active = true) =>
  `<div class="flex items-center gap-2"><span id="dlg-plan" class="${BADGE}">${plan}</span>` +
  (active ? `<span id="dlg-active" class="${ACTIVE}">Active</span>` : "") +
  `<span id="dlg-state" class="${BADGE}">${state}</span></div>` +
  `<div class="space-y-4">${windows}</div>` +
  `<dl class="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 border-t border-border pt-4 text-sm">` +
  `<dt class="text-muted-foreground">Kind</dt><dd>OAuth · ChatGPT</dd>` +
  `<dt class="text-muted-foreground">Priority</dt><dd>1</dd></dl>`;

/** A dialog of the Account Pooler (`kn`) on a desktop. */
const accountDialog = (body: string) =>
  `<div role="dialog" aria-labelledby="dialog-title" data-state="open" data-bb-plugin="account-pool" data-bb-plugin-root=""` +
  ` data-bb-portaled-overlay="" tabindex="-1" class="fixed grid max-h-[85vh] sm:max-w-xl">` +
  `<div class="flex flex-col flex-row items-start justify-between gap-4 space-y-0">` +
  `<h2 id="dialog-title" class="text-lg font-semibold leading-none tracking-tight">Backup</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div>`;

/** The same dialog on a phone: bb's drawer. */
const accountDrawer = (body: string) =>
  `<div data-bb-portaled-overlay="" data-bb-plugin="account-pool" data-bb-plugin-root="" aria-labelledby="dialog-title" aria-modal="true"` +
  ` data-persistent-drawer-content="" data-state="open" role="dialog" tabindex="-1"><div data-persistent-drawer-handle=""><div></div></div>` +
  `<div class="grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto px-4 pt-2 pb-4"><div class="flex flex-row items-start justify-between gap-4">` +
  `<h2 id="dialog-title" class="text-lg font-semibold">Backup</h2></div>` +
  `<div class="-m-1 min-h-0 space-y-5 overflow-y-auto p-1">${body}</div></div></div>`;

/** Writes bb's text nodes into `id`, as React does: one per child. */
function fill(id: string, texts: readonly string[]): Text[] {
  const element = byId(id);
  return texts.map((text) => element.appendChild(document.createTextNode(text)));
}

/**
 * What each language shows: the states (#300) and "used" with the four
 * forms of `zn` (#306), the wording a reviewer checks against the glossary.
 */
const EXPECTED: Record<string, Readonly<Record<string, string>>> = {
  ru: {
    Exhausted: "Лимит исчерпан",
    "Exhausted · resets in 2h 5m": "Лимит исчерпан · сброс через 2 ч 5 мин",
    "Exhausted · resets in 45m": "Лимит исчерпан · сброс через 45 мин",
    "Exhausted · resets Dec 22": "Лимит исчерпан · сброс: Dec 22",
    Held: "Приостановлен",
    "Held · retry at 14:05": "Приостановлен · повтор в 14:05",
    "3 hour": "3 часа",
    "30 minute": "30 минут",
    "2 day": "2 дня",
    "used just now": "использован только что",
    "used 5 min ago": "использован 5 мин назад",
    "used 3h ago": "использован 3 ч назад",
    "used 2d ago": "использован 2 дн. назад",
  },
  de: {
    Exhausted: "Limit erreicht",
    "Exhausted · resets in 2h 5m": "Limit erreicht · Zurücksetzung in 2 Std. 5 Min.",
    "Exhausted · resets in 45m": "Limit erreicht · Zurücksetzung in 45 Min.",
    "Exhausted · resets Dec 22": "Limit erreicht · Zurücksetzung: Dec 22",
    Held: "Pausiert",
    "Held · retry at 14:05": "Pausiert · erneuter Versuch um 14:05",
    "3 hour": "3 Stunden",
    "30 minute": "30 Minuten",
    "2 day": "2 Tage",
    "used just now": "gerade eben verwendet",
    "used 5 min ago": "verwendet vor 5 Min.",
    "used 3h ago": "verwendet vor 3 Std.",
    "used 2d ago": "verwendet vor 2 Tagen",
  },
  "zh-CN": {
    Exhausted: "限额已用尽",
    "Exhausted · resets in 2h 5m": "限额已用尽 · 2 小时 5 分钟后重置",
    "Exhausted · resets in 45m": "限额已用尽 · 45 分钟后重置",
    "Exhausted · resets Dec 22": "限额已用尽 · 重置时间：Dec 22",
    Held: "已暂停",
    "Held · retry at 14:05": "已暂停 · 14:05 重试",
    "3 hour": "3 小时",
    "30 minute": "30 分钟",
    "2 day": "2 天",
    "used just now": "上次使用 刚刚",
    "used 5 min ago": "上次使用 5 分钟前",
    "used 3h ago": "上次使用 3 小时前",
    "used 2d ago": "上次使用 2 天前",
  },
  "zh-TW": {
    Exhausted: "限額已用盡",
    "Exhausted · resets in 2h 5m": "限額已用盡 · 2 小時 5 分鐘後重設",
    "Exhausted · resets in 45m": "限額已用盡 · 45 分鐘後重設",
    "Exhausted · resets Dec 22": "限額已用盡 · 重設時間：Dec 22",
    Held: "已暫停",
    "Held · retry at 14:05": "已暫停 · 14:05 重試",
    "3 hour": "3 小時",
    "30 minute": "30 分鐘",
    "2 day": "2 天",
    "used just now": "上次使用 剛剛",
    "used 5 min ago": "上次使用 5 分鐘前",
    "used 3h ago": "上次使用 3 小時前",
    "used 2d ago": "上次使用 2 天前",
  },
  ja: {
    Exhausted: "上限に到達",
    "Exhausted · resets in 2h 5m": "上限に到達 · 2時間5分後にリセット",
    "Exhausted · resets in 45m": "上限に到達 · 45分後にリセット",
    "Exhausted · resets Dec 22": "上限に到達 · リセット：Dec 22",
    Held: "保留中",
    "Held · retry at 14:05": "保留中 · 14:05に再試行",
    "3 hour": "3時間",
    "30 minute": "30分",
    "2 day": "2日間",
    "used just now": "最終使用 たった今",
    "used 5 min ago": "最終使用 5分前",
    "used 3h ago": "最終使用 3時間前",
    "used 2d ago": "最終使用 2日前",
  },
  ko: {
    Exhausted: "한도 소진",
    "Exhausted · resets in 2h 5m": "한도 소진 · 2시간 5분 후 초기화",
    "Exhausted · resets in 45m": "한도 소진 · 45분 후 초기화",
    "Exhausted · resets Dec 22": "한도 소진 · 초기화: Dec 22",
    Held: "보류됨",
    "Held · retry at 14:05": "보류됨 · 14:05에 다시 시도",
    "3 hour": "3시간",
    "30 minute": "30분",
    "2 day": "2일",
    "used just now": "마지막 사용: 방금",
    "used 5 min ago": "마지막 사용: 5분 전",
    "used 3h ago": "마지막 사용: 3시간 전",
    "used 2d ago": "마지막 사용: 2일 전",
  },
  uk: {
    Exhausted: "Ліміт вичерпано",
    "Exhausted · resets in 2h 5m": "Ліміт вичерпано · скидання через 2 год 5 хв",
    "Exhausted · resets in 45m": "Ліміт вичерпано · скидання через 45 хв",
    "Exhausted · resets Dec 22": "Ліміт вичерпано · скидання: Dec 22",
    Held: "Призупинено",
    "Held · retry at 14:05": "Призупинено · повтор о 14:05",
    "3 hour": "3 години",
    "30 minute": "30 хвилин",
    "2 day": "2 дні",
    "used just now": "використано щойно",
    "used 5 min ago": "використано 5 хв тому",
    "used 3h ago": "використано 3 год тому",
    "used 2d ago": "використано 2 дн. тому",
  },
  es: {
    Exhausted: "Límite agotado",
    "Exhausted · resets in 2h 5m": "Límite agotado · reinicio en 2 h 5 min",
    "Exhausted · resets in 45m": "Límite agotado · reinicio en 45 min",
    "Exhausted · resets Dec 22": "Límite agotado · reinicio: Dec 22",
    Held: "En pausa",
    "Held · retry at 14:05": "En pausa · reintento: 14:05",
    "3 hour": "3 horas",
    "30 minute": "30 minutos",
    "2 day": "2 días",
    "used just now": "usada hace un momento",
    "used 5 min ago": "usada hace 5 min",
    "used 3h ago": "usada hace 3 h",
    "used 2d ago": "usada hace 2 d",
  },
  "pt-BR": {
    Exhausted: "Limite esgotado",
    "Exhausted · resets in 2h 5m": "Limite esgotado · redefinição em 2 h 5 min",
    "Exhausted · resets in 45m": "Limite esgotado · redefinição em 45 min",
    "Exhausted · resets Dec 22": "Limite esgotado · redefinição: Dec 22",
    Held: "Em pausa",
    "Held · retry at 14:05": "Em pausa · nova tentativa: 14:05",
    "3 hour": "3 horas",
    "30 minute": "30 minutos",
    "2 day": "2 dias",
    "used just now": "usada agora mesmo",
    "used 5 min ago": "usada há 5 min",
    "used 3h ago": "usada há 3 h",
    "used 2d ago": "usada há 2 d",
  },
};

const STATES = [
  "Exhausted",
  "Exhausted · resets in 2h 5m",
  "Exhausted · resets in 45m",
  "Exhausted · resets Dec 22",
  "Held",
  "Held · retry at 14:05",
] as const;

/** `zn`'s four forms, as the row's "used" span writes them. */
const USED = [["used ", "just now"], ["used ", "5 min ago"], ["used ", "3h ago"], ["used ", "2d ago"]] as const;

/** Plans a provider names (`rl`): bb's "Ultra" and "Max", a subscription type with a capital. */
const PLANS = ["Max", "Ultra", "Pro", "Team", "Free", "Enterprise", "Plus"] as const;

describe.each(REGISTRY)("the Account Pooler's account row and details in %s (#300, #306, #307)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const expected = EXPECTED[locale]!;
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const usual = (text: string) => translateValue(dictionary, text, templates) ?? text;
  /** The badge "Active" of one account (#315): its context entry, else bb's general "Active". */
  const active = contextFor(locale)?.entriesFor("Active").find((entry) => entry.value === "account-active")?.text ?? usual("Active");

  /** Starts a translator over the page as it is, with the user's own entries `user`. */
  function start(user?: Readonly<Record<string, string>>) {
    translator?.stop();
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

  /** Shows one account's row and starts translating. */
  function showRow(plan: string, state: string, options: RowOptions = {}) {
    translator?.stop();
    translator = null;
    document.body.innerHTML = accountRow("Personal", plan, state, options);
    const used = options.used === undefined ? ["used ", "3h ago"] : options.used;
    if (used !== null) fill("row-used", used);
    start();
  }

  /** Shows an account's details, on a desktop or a phone, and starts translating. */
  function showDialog(plan: string, state: string, windows = "", drawer = false, active = true) {
    translator?.stop();
    translator = null;
    document.body.innerHTML = (drawer ? accountDrawer : accountDialog)(dialogBody(plan, state, windows, active));
    start();
  }

  /** The state's text in the row: the text after the dot. */
  const rowState = () => byId("row-state").textContent;

  it.each(STATES)("translates the state %j in the row and in the dialog", (state) => {
    showRow("Max", state);
    expect(rowState()).toBe(expected[state]);
    showDialog("Max", state);
    expect(byId("dlg-state").textContent).toBe(expected[state]);
    showDialog("Max", state, "", true);
    expect(byId("dlg-state").textContent).toBe(expected[state]);
  });

  // A case each (#372: all in one case took up to 1.7 s on a busy host).
  it("words the reset as the window lines do (#299)", () => {
    showDialog("Max", "Exhausted · resets in 2h 5m");
    const reset = byId("dlg-state").textContent!.split(" · ")[1]!;
    expect(reset.toLowerCase()).toBe(usual("Resets in 2 hr 5 min").toLowerCase());
  });

  it.each(["Dec 22", "22 дек.", "22. Dez.", "12月22日"])("words the reset as the window lines do (#299) and keeps the date as written: %s", (date) => {
    showRow("Max", `Exhausted · resets ${date}`);
    const shown = rowState()!;
    expect(shown, date).toContain(date);
    expect(shown.split(" · ")[1]!.toLowerCase(), date).toBe(usual(`Resets ${date}`).toLowerCase());
  });

  it.each(["14:05", "02:05 PM", "2:05 PM", "오후 02:05", "下午02:05"])("keeps the time of a held account's retry as written: %s", (time) => {
    showRow("Max", `Held · retry at ${time}`);
    const shown = rowState()!;
    expect(shown, time).toContain(time);
    expect(shown, time).not.toContain("retry");
    expect(shown.startsWith(`${expected.Held} · `), time).toBe(true);
  });

  it("keeps bb's other states as before", () => {
    for (const state of ["Ready", "Error", "Disabled"]) {
      showRow("Max", state);
      expect(rowState(), state).toBe(usual(state));
    }
  });

  it("translates a Codex window's label by its length, and the windows bb names as before", () => {
    const labels = ["3 hour", "30 minute", "2 day", "5 hour", "1 day", "Weekly", "Usage limit"];
    const windows = labels.map((label, index) => windowRow(`win-${index}`, label)).join("");
    for (const drawer of [false, true]) {
      showDialog("Plus", "Ready", windows, drawer);
      labels.forEach((label, index) => {
        const shown = byId(`win-${index}`).textContent;
        expect(shown, label).toBe(expected[label] ?? usual(label));
      });
      for (const label of ["3 hour", "30 minute", "2 day"]) expect(expected[label]).not.toBe(label);
    }
  });

  it.each(USED)("translates %j + %j in the row as one", (lead, time) => {
    showRow("Max", "Ready", { used: [lead, time] });
    expect(byId("row-used").textContent).toBe(expected[`${lead}${time}`]);
  });

  it("follows the time bb writes anew, and the row losing and gaining its \"used\"", async () => {
    showRow("Max", "Ready");
    const used = byId("row-used");
    expect(used.textContent).toBe(expected["used 3h ago"]);
    (used.lastChild as Text).data = "5 min ago";
    await settle();
    expect(used.textContent).toBe(expected["used 5 min ago"]);
    (used.lastChild as Text).data = "just now";
    await settle();
    expect(used.textContent).toBe(expected["used just now"]);
    used.remove();
    await settle();
    const again = document.createElement("span");
    again.id = "row-used";
    again.append("used ", "2d ago");
    byId("row-state").after(again);
    await settle();
    expect(byId("row-used").textContent).toBe(expected["used 2d ago"]);
  });

  it("leaves \"used \" English beside a time bb does not write, and elsewhere", () => {
    for (const time of ["3 hours ago", "yesterday", "Server", "3h ago · Server"]) {
      showRow("Max", "Ready", { used: ["used ", time] });
      expect(byId("row-used").textContent, time).toBe(`used ${usual(time)}`);
    }
  });

  it.each(PLANS)("keeps the plan %j as written in the row and in the dialog", (plan) => {
    for (const email of ["me@example.com", null]) {
      showRow(plan, "Ready", { email });
      expect(byId("row-plan").textContent, String(email)).toBe(plan);
      expect(byId("row-label").textContent).toBe("Personal");
      expect(byId("row-active").textContent).toBe(active);
    }
    showDialog(plan, "Exhausted · resets in 45m");
    expect(byId("dlg-plan").textContent).toBe(plan);
    expect(byId("dlg-active").textContent).toBe(active);
    expect(byId("dlg-state").textContent).toBe(expected["Exhausted · resets in 45m"]);
    showDialog(plan, "Held", "", true, false);
    expect(byId("dlg-plan").textContent).toBe(plan);
    expect(byId("dlg-state").textContent).toBe(expected.Held);
  });

  it("translates bb's own \"API key\" and \"OAuth\" in the plan's place as labels", () => {
    for (const plan of ["API key", "OAuth"]) {
      showRow(plan, "Ready");
      expect(byId("row-plan").textContent, plan).toBe(usual(plan));
      showDialog(plan, "Ready", "", true);
      expect(byId("dlg-plan").textContent, plan).toBe(usual(plan));
    }
  });

  it("keeps the other badges bb's: \"Extra usage available\" and \"Active\" after the plan", () => {
    showRow("Max", "Ready", { extra: true });
    expect(byId("row-plan").textContent).toBe("Max");
    expect(byId("row-extra").textContent).toBe(usual("Extra usage available"));
    showRow("Max", "Ready", { extra: true, active: false, email: null });
    expect(byId("row-plan").textContent).toBe("Max");
    expect(byId("row-extra").textContent).toBe(usual("Extra usage available"));
  });

  it("follows the plan bb writes anew: a name stays, bb's fallback is translated", async () => {
    showRow("Max", "Ready");
    const plan = byId("row-plan").firstChild as Text;
    plan.data = "API key";
    await settle();
    expect(byId("row-plan").textContent).toBe(usual("API key"));
    plan.data = "Pro";
    await settle();
    expect(byId("row-plan").textContent).toBe("Pro");
    plan.data = "Max";
    await settle();
    expect(byId("row-plan").textContent).toBe("Max");
  });

  it("keeps the plan as written even where the user has an entry for it", () => {
    showRow("Max", "Ready");
    start({ Max: "⟪mine⟫" });
    expect(byId("row-plan").textContent).toBe("Max");
  });

  it("still translates \"Max\" as a label outside the plan's places", () => {
    if (usual("Max") === "Max") return;
    // The same badge in another plugin, and the dialog's state badge reading "Max".
    document.body.innerHTML =
      `<div data-bb-plugin="other"><div class="flex items-center gap-2"><span id="other" class="${BADGE}">Max</span></div></div>` +
      accountDialog(dialogBody("Pro", "Max", ""));
    start();
    expect(byId("other").textContent).toBe(usual("Max"));
    expect(byId("dlg-state").textContent).toBe(usual("Max"));
    expect(byId("dlg-plan").textContent).toBe("Pro");
  });

  it("gives the translated state room in the row and the dialog's badges a wrapping line, while translating", () => {
    const style = () => document.querySelectorAll(`style[${LAYOUT_STYLE_ATTRIBUTE}]`);
    for (const options of [{}, { email: null, active: false, extra: true }] as const) {
      showRow("Max", "Exhausted · resets in 2h 5m", options);
      // Exactly the state's span, nothing else of the row.
      expect([...document.querySelectorAll(ACCOUNT_ROW_STATE_SELECTOR)]).toEqual([byId("row-state")]);
      expect([...document.querySelectorAll(ACCOUNT_DIALOG_BADGES_SELECTOR)]).toEqual([]);
      expect(style()).toHaveLength(1);
    }
    expect(style()[0]!.textContent).toContain(`${ACCOUNT_ROW_STATE_SELECTOR} { max-width: 100%; }`);
    expect(style()[0]!.textContent).toContain(`${ACCOUNT_DIALOG_BADGES_SELECTOR} { flex-wrap: wrap; }`);
    for (const drawer of [false, true]) {
      showDialog("Max", "Held · retry at 14:05", windowRow("win", "3 hour"), drawer);
      expect([...document.querySelectorAll(ACCOUNT_DIALOG_BADGES_SELECTOR)], String(drawer)).toEqual([byId("dlg-plan").parentElement]);
      expect([...document.querySelectorAll(ACCOUNT_ROW_STATE_SELECTOR)], String(drawer)).toEqual([]);
      expect(style()).toHaveLength(1);
    }
    translator!.stop();
    translator = null;
    expect(style()).toHaveLength(0);
  });

  it("shares the layout stylesheet between translators of one page, whichever stops first", () => {
    const style = () => document.querySelectorAll(`style[${LAYOUT_STYLE_ATTRIBUTE}]`);
    const make = (root: Element) =>
      new Translator({
        dictionary,
        templates,
        nameHints: nameHintsFor(locale),
        usagePanel: usagePanelFor(locale),
        context: contextFor(locale),
        rows: rowsFor(locale),
        userEntries: null,
        root,
        editorPlaceholders: [],
      });
    for (const order of ["first", "second"] as const) {
      document.body.innerHTML = `<div id="a"></div><div id="b"></div>`;
      const a = make(byId("a"));
      const b = make(byId("b"));
      a.start();
      b.start();
      expect(style()).toHaveLength(1);
      const [early, late] = order === "first" ? [a, b] : [b, a];
      early.stop();
      expect(style(), order).toHaveLength(1);
      early.stop();
      expect(style(), `${order}, stopped twice`).toHaveLength(1);
      // Something took the stylesheet out: the next start puts it back once.
      style()[0]!.remove();
      early.start();
      expect(style(), order).toHaveLength(1);
      early.stop();
      expect(style(), order).toHaveLength(1);
      late.stop();
      expect(style(), order).toHaveLength(0);
    }
  });

  it("puts bb's English back when translation is turned off", () => {
    showRow("Max", "Exhausted · resets in 2h 5m");
    expect(rowState()).not.toBe("Exhausted · resets in 2h 5m");
    expect(byId("row-used").textContent).not.toBe("used 3h ago");
    translator!.stop();
    translator = null;
    expect(rowState()).toBe("Exhausted · resets in 2h 5m");
    expect(byId("row-used").textContent).toBe("used 3h ago");
    expect(byId("row-plan").textContent).toBe("Max");
  });
});
