// @vitest-environment jsdom
/**
 * Three leftovers of bb 0.52 that stayed English, in bb 0.52's markup:
 *
 * - the Rotate button of a machine's row in the Account Pooler's "Machine
 *   tokens" list (account-pool `Xr`): its hint "Rotate the token for
 *   <machine>" (`I = h.hostName ?? h.hostId`) is a name hint of the place
 *   `machine-token`, the name read from the row's title (#320);
 * - a skipped step of the first-run guide (OnboardingFirstRun `Zt`): the
 *   step's button in `nav[aria-label="Setup steps"]` has the hint
 *   `${label} (skipped)`, a template `{label} (skipped)` (#318);
 * - bb harness's settings (#335): the options of "How the agent calls
 *   tools" (`experimental_optionLabels`, in the settings form's select
 *   `wl`), the description of "Compact a resting thread above this many
 *   tokens" and the names of its pooled model providers and of the Google
 *   AI Ultra plan.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor, usagePanelFor } from "./engine.js";
import { MACHINE_NAME_SELECTOR, translateValue } from "./translate.js";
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
const meta = (text: string) =>
  `<span class="text-xs text-subtle-foreground"><span aria-hidden="true" class="ml-1.5 pr-0.5">\u00b7</span> ` +
  `<span class="whitespace-nowrap">${text}</span></span>`;

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** A machine's row in the "Machine tokens" list, its Rotate button `rotate-<index>`. */
const tokenRow = (index: number, machine: string, hint = `Rotate the token for ${machine}`) =>
  `<div role="listitem" class="text-sm py-1"><div class="grid items-center gap-x-3 grid-cols-1 @min-[30rem]/settings-list:grid-cols-[minmax(0,1fr)_auto]">` +
  `<div class="min-w-0 break-words"><span id="machine-${index}" class="text-foreground font-normal">${escape(machine)}</span>` +
  meta("issued 3h ago") +
  meta("never used") +
  `</div><div data-settings-control="" class="flex items-center gap-2 col-start-1 mt-2 justify-self-start">` +
  `<button type="button" id="rotate-${index}" aria-label="${escape(hint)}" class="h-7 px-2.5 text-xs">Rotate</button></div></div></div>`;

/** The "Machine tokens" setting of the pool's hub with the machines' rows. */
const tokensList = (rows: readonly string[]) =>
  ROOT(
    `<div class="py-3 last:pb-0"><div role="list" aria-label="Machine tokens" class="@container/settings-list">` +
      `<div role="listitem" class="text-sm py-2.5 first:pt-0 last:pb-0"><div class="grid items-center gap-x-3 grid-cols-1 min-h-8">` +
      `<div class="min-w-0 break-words"><span class="text-foreground font-medium">Machine tokens</span></div>` +
      `<div class="min-w-0 col-start-1"><div class="mt-0.5 text-xs leading-snug text-subtle-foreground/75">Each machine reaches the pool with its own token.` +
      ` Rotate one if it may have leaked; the old token keeps working for ten minutes.</div></div></div>` +
      `<div role="list" class="mt-1 border-l border-border ml-1.5 pl-3.5">` +
      rows.map((machine, index) => tokenRow(index, machine)).join("") +
      `</div></div></div></div>`,
  );

/** The first-run guide's step buttons (`dt`), each `[label, state]`. */
const STEPS = ["Agent", "Projects", "Plugins", "Devices"] as const;
type StepState = "done" | "skipped" | "current" | "ahead";
const stepNav = (states: readonly StepState[]) =>
  `<header class="grid h-14 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 pr-4 pl-4">` +
  `<img alt="bb" draggable="false" class="h-5 w-6 shrink-0 select-none object-contain dark:invert">` +
  `<nav aria-label="Setup steps" class="col-start-2 row-start-1 flex min-w-0 items-center justify-center gap-1">` +
  STEPS.map((label, index) => {
    const state = states[index]!;
    const before = state === "done" || state === "skipped";
    const hint = state === "skipped" ? `${label} (skipped)` : label;
    const mark =
      state === "done"
        ? `<svg data-icon="Check" aria-hidden="true" class="size-3"></svg>`
        : state === "skipped"
          ? `<svg data-icon="Minus" aria-hidden="true" class="size-3"></svg>`
          : `${index + 1}`;
    return (
      `<button type="button" id="step-${index}"${before ? "" : " disabled"}${state === "current" ? ' aria-current="step"' : ""} aria-label="${hint}"` +
      ` class="flex shrink-0 items-center gap-1.5 rounded-full px-1 py-1 text-xs font-medium">` +
      `<span class="flex size-5 items-center justify-center rounded-full text-xs tabular-nums">${mark}</span>` +
      `<span id="step-label-${index}" class="${state === "current" ? "" : "sr-only @xl/onboarding:not-sr-only"}">${label}</span></button>`
    );
  }).join("") +
  `</nav><span aria-hidden="true" class="col-start-3 row-start-1 w-6"></span></header>`;

/** A select of a plugin's settings form (ToolsView `wl`): its button with the value, and its open menu. */
const harnessSelect = (value: string, options: readonly string[]) =>
  `<div data-bb-plugin-root="" data-bb-plugin="bb-harness"><div role="listitem" class="text-sm py-2.5">` +
  `<div class="grid items-center gap-x-3"><div class="min-w-0 break-words"><span class="text-foreground font-medium">How the agent calls tools</span></div>` +
  `<div data-settings-control=""><button type="button" aria-haspopup="menu" aria-expanded="true" aria-label="How the agent calls tools"` +
  ` class="h-7 w-full justify-between border-border/60 bg-card px-2 text-xs @min-[36rem]/settings:w-44">` +
  `<span id="select-value" class="min-w-0 truncate">${value}</span><svg data-icon="ChevronDown" class="size-3.5"></svg></button></div></div></div></div>` +
  `<div role="menu" data-state="open" class="min-w-[var(--radix-dropdown-menu-trigger-width)]">` +
  options.map((option, index) => `<div role="menuitem" id="option-${index}" tabindex="-1">${option}</div>`).join("") +
  `</div>`;

const IDLE_DESCRIPTION =
  "A thread whose last request was at least this large is summarized about ten minutes after its last answer, while the provider still has it in its cache, so that its next message starts from a small context. Only with a model whose cache is kept long enough for that. On a model with a smaller window the size is at most 70% of the window. 0 turns this off; nothing else changes with it. A change applies from the next answer of a thread.";

/** A setting's row (`Xr`) with its description. */
const settingRow = (label: string, description: string) =>
  `<div data-bb-plugin-root="" data-bb-plugin="bb-harness"><div role="listitem" class="text-sm py-2.5"><div class="grid items-center gap-x-3">` +
  `<div class="min-w-0 break-words"><span id="setting-label" class="text-foreground font-medium">${label}</span></div>` +
  `<div class="min-w-0 col-start-1"><div id="setting-description" class="mt-0.5 text-xs leading-snug text-subtle-foreground/75">${description}</div></div>` +
  `</div></div></div>`;

const PROVIDERS = ["Claude through Account Pooler", "ChatGPT through Account Pooler", "Google AI Ultra plan"] as const;

/** What each language shows: the wording a reviewer checks against the glossary. */
const EXPECTED: Record<string, Readonly<Record<string, string>>> = {
  ru: {
    rotate: "Сменить токен машины «studio-mac»",
    "Projects (skipped)": "Проекты (шаг пропущен)",
    "Code mode only": "Только режим кода",
    "Code mode and direct tools": "Код и напрямую",
    "Direct tools only": "Только напрямую",
    "Claude through Account Pooler": "Claude через Account Pooler",
    "ChatGPT through Account Pooler": "ChatGPT через Account Pooler",
    "Google AI Ultra plan": "Тариф Google AI Ultra",
  },
  de: {
    rotate: "Token für Rechner „studio-mac“ rotieren",
    "Projects (skipped)": "Projekte (übersprungen)",
    "Code mode only": "Nur Code-Modus",
    "Code mode and direct tools": "Code und direkt",
    "Direct tools only": "Nur direkte Tools",
    "Claude through Account Pooler": "Claude über Account Pooler",
    "ChatGPT through Account Pooler": "ChatGPT über Account Pooler",
    "Google AI Ultra plan": "Tarif Google AI Ultra",
  },
  uk: {
    rotate: "Замінити токен машини «studio-mac»",
    "Projects (skipped)": "Проєкти (крок пропущено)",
    "Code mode only": "Лише режим коду",
    "Code mode and direct tools": "Код і напряму",
    "Direct tools only": "Лише напряму",
    "Claude through Account Pooler": "Claude через Account Pooler",
    "ChatGPT through Account Pooler": "ChatGPT через Account Pooler",
    "Google AI Ultra plan": "План Google AI Ultra",
  },
  es: {
    rotate: "Rotar el token de la máquina «studio-mac»",
    "Projects (skipped)": "Proyectos (paso omitido)",
    "Code mode only": "Solo modo código",
    "Code mode and direct tools": "Código y directo",
    "Direct tools only": "Solo directo",
    "Claude through Account Pooler": "Claude a través de Account Pooler",
    "ChatGPT through Account Pooler": "ChatGPT a través de Account Pooler",
    "Google AI Ultra plan": "Plan Google AI Ultra",
  },
  "pt-BR": {
    rotate: "Renovar o token da máquina “studio-mac”",
    "Projects (skipped)": "Projetos (etapa pulada)",
    "Code mode only": "Só modo código",
    "Code mode and direct tools": "Código e direto",
    "Direct tools only": "Só direto",
    "Claude through Account Pooler": "Claude via Account Pooler",
    "ChatGPT through Account Pooler": "ChatGPT via Account Pooler",
    "Google AI Ultra plan": "Plano Google AI Ultra",
  },
  ja: {
    rotate: "マシン「studio-mac」のトークンをローテーション",
    "Projects (skipped)": "プロジェクト（スキップ済み）",
    "Code mode only": "コードモードのみ",
    "Code mode and direct tools": "コードと直接呼び出し",
    "Direct tools only": "直接呼び出しのみ",
    "Claude through Account Pooler": "Claude（Account Pooler 経由）",
    "ChatGPT through Account Pooler": "ChatGPT（Account Pooler 経由）",
    "Google AI Ultra plan": "Google AI Ultra プラン",
  },
  ko: {
    rotate: "“studio-mac” 머신 토큰 교체",
    "Projects (skipped)": "프로젝트(건너뜀)",
    "Code mode only": "코드 모드만",
    "Code mode and direct tools": "코드 모드와 직접 호출",
    "Direct tools only": "직접 호출만",
    "Claude through Account Pooler": "Claude(Account Pooler 경유)",
    "ChatGPT through Account Pooler": "ChatGPT(Account Pooler 경유)",
    "Google AI Ultra plan": "Google AI Ultra 요금제",
  },
  "zh-CN": {
    rotate: "轮换机器“studio-mac”的令牌",
    "Projects (skipped)": "项目（已跳过）",
    "Code mode only": "仅代码模式",
    "Code mode and direct tools": "代码模式和直接调用",
    "Direct tools only": "仅直接调用",
    "Claude through Account Pooler": "Claude（通过 Account Pooler）",
    "ChatGPT through Account Pooler": "ChatGPT（通过 Account Pooler）",
    "Google AI Ultra plan": "Google AI Ultra 套餐",
  },
  "zh-TW": {
    rotate: "輪替機器「studio-mac」的權杖",
    "Projects (skipped)": "專案（已略過）",
    "Code mode only": "僅程式碼模式",
    "Code mode and direct tools": "程式碼模式和直接呼叫",
    "Direct tools only": "僅直接呼叫",
    "Claude through Account Pooler": "Claude（透過 Account Pooler）",
    "ChatGPT through Account Pooler": "ChatGPT（透過 Account Pooler）",
    "Google AI Ultra plan": "Google AI Ultra 方案",
  },
};

describe.each(REGISTRY)("bb 0.52's leftovers in %s (#320, #318, #335)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const expected = EXPECTED[locale]!;
  /** What `locale` shows for one of bb's labels: its translation, or its English. */
  const usual = (text: string) => translateValue(dictionary, text, templates) ?? text;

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

  const hint = (id: string) => byId(id).getAttribute("aria-label");

  describe("the Rotate button of a machine's token (#320)", () => {
    it("reads the hint around the machine's name, the name kept as written", () => {
      show(tokensList(["studio-mac"]));
      expect(hint("rotate-0")).toBe(expected.rotate);
      expect(byId("machine-0").textContent).toBe("studio-mac");
      expect(byId("rotate-0").textContent).toBe(usual("Rotate"));
      expect(byId("machine-0").matches(MACHINE_NAME_SELECTOR)).toBe(true);
    });

    it("keeps a name that reads like bb's words or a template, each row with its own", () => {
      const names = ["Server", "never used", "Rotate", "Projects (skipped)", "Open {name}", "host_01J9Z", "Mac «mini» & “Pro”"];
      show(tokensList(names));
      names.forEach((name, index) => {
        expect(byId(`machine-${index}`).textContent, name).toBe(name);
        expect(hint(`rotate-${index}`), name).toBe(expected.rotate.replace("studio-mac", name));
      });
    });

    it("leaves a hint that does not hold the row's name English", () => {
      document.body.innerHTML = "";
      show(ROOT(`<div role="list"><div role="listitem"><div role="list">${tokenRow(0, "studio-mac", "Rotate the token for build-box")}</div></div></div>`));
      expect(hint("rotate-0")).toBe("Rotate the token for build-box");
    });

    it("leaves a hint the list's name does not make whole English, also one another template would read", () => {
      // "… section actions" is an ordinary template of a section's menu; the
      // row's hints hold its name or stay English (#320).
      for (const tail of ["section actions", "update available", "is offline"]) {
        show(ROOT(`<div role="list"><div role="listitem"><div role="list">${tokenRow(0, "alpha", `Rotate the token for beta ${tail}`)}</div></div></div>`));
        expect(hint("rotate-0"), tail).toBe(`Rotate the token for beta ${tail}`);
      }
    });

    it("leaves the same hint outside the list English, also in a machine's row of Settings → Machines", () => {
      const icon = `<svg data-icon="machine:desktop:linux" data-icon-root="" aria-hidden="true"></svg>`;
      show(
        `<div data-settings-control=""><button type="button" id="elsewhere" aria-label="Rotate the token for studio-mac">Rotate</button></div>` +
          `<button type="button" id="bare" aria-label="Rotate the token for studio-mac">Rotate</button>` +
          `<div data-machine-row=""><a id="machine-link" aria-label="Open studio-mac" href="/settings/machines/host_1"><div><div class="flex">` +
          `<span class="inline-flex min-w-0 items-center gap-1.5">${icon}<span class="min-w-0 truncate">studio-mac</span></span></div></div></a>` +
          `<div><button type="button" id="machine-row" aria-label="Rotate the token for studio-mac"></button></div></div>` +
          // A settings row of another plugin, not nested in a list of the Account Pooler.
          `<div data-bb-plugin-root="" data-bb-plugin="bb-harness"><div role="list"><div role="listitem"><div role="list">` +
          tokenRow(1, "studio-mac") +
          `</div></div></div></div>`,
      );
      for (const id of ["elsewhere", "bare", "machine-row", "rotate-1"]) expect(hint(id), id).toBe("Rotate the token for studio-mac");
      // The machine's row keeps its own hints.
      expect(hint("machine-link")).not.toBe("Open studio-mac");
    });

    it("follows a machine renamed while the list is shown, the name or the hint first", async () => {
      for (const nameFirst of [true, false]) {
        show(tokensList(["studio-mac"]));
        const rename = () => ((byId("machine-0").firstChild as Text).data = "build-box");
        const rehint = () => byId("rotate-0").setAttribute("aria-label", "Rotate the token for build-box");
        (nameFirst ? rename : rehint)();
        await settle();
        // The hint and the name differ: the hint is English.
        expect(hint("rotate-0"), `nameFirst ${nameFirst}`).toBe(nameFirst ? "Rotate the token for studio-mac" : "Rotate the token for build-box");
        (nameFirst ? rehint : rename)();
        await settle();
        expect(hint("rotate-0"), `nameFirst ${nameFirst}`).toBe(expected.rotate.replace("studio-mac", "build-box"));
      }
    });

    it("follows a row bb renders anew with another machine", async () => {
      show(tokensList(["studio-mac"]));
      byId("machine-0").textContent = "build-box";
      byId("rotate-0").setAttribute("aria-label", "Rotate the token for build-box");
      await settle();
      expect(hint("rotate-0")).toBe(expected.rotate.replace("studio-mac", "build-box"));
    });

    it("lets the user's own entry for the whole hint win", () => {
      show(tokensList(["studio-mac"]), { "Rotate the token for studio-mac": "Mine" });
      expect(hint("rotate-0")).toBe("Mine");
    });

    it("gives the English back when translation stops", () => {
      show(tokensList(["studio-mac"]));
      translator!.stop();
      translator = null;
      expect(hint("rotate-0")).toBe("Rotate the token for studio-mac");
    });
  });

  describe("a skipped step of the first-run guide (#318)", () => {
    it("reads \"<step> (skipped)\" with the step's label in the language's words", () => {
      show(stepNav(["done", "skipped", "current", "ahead"]));
      expect(hint("step-1")).toBe(expected["Projects (skipped)"]);
      expect(hint("step-1")).toContain(usual("Projects"));
      expect(byId("step-label-1").textContent).toBe(usual("Projects"));
      // The other steps' hints are their labels.
      expect(hint("step-0")).toBe(usual("Agent"));
      expect(hint("step-2")).toBe(usual("Plugins"));
      expect(hint("step-3")).toBe(usual("Devices"));
    });

    it("reads every step skipped, each in the same frame", () => {
      show(stepNav(["skipped", "skipped", "skipped", "current"]));
      const frame = expected["Projects (skipped)"]!.replace(usual("Projects"), "\u0000");
      STEPS.slice(0, 3).forEach((label, index) => {
        expect(hint(`step-${index}`), label).toBe(frame.replace("\u0000", usual(label)));
      });
      expect(hint("step-0")).not.toContain("skipped");
    });

    it("follows a step skipped while the guide is shown", async () => {
      show(stepNav(["done", "current", "ahead", "ahead"]));
      byId("step-1").setAttribute("aria-label", "Projects (skipped)");
      await settle();
      expect(hint("step-1")).toBe(expected["Projects (skipped)"]);
    });

    it("leaves an unknown label before \"(skipped)\" English", () => {
      show(`<nav aria-label="Setup steps"><button type="button" id="odd" aria-label="Release notes draft (skipped)">x</button></nav>`);
      expect(hint("odd")).toBe("Release notes draft (skipped)");
    });

    it("gives the English back when translation stops", () => {
      show(stepNav(["skipped", "current", "ahead", "ahead"]));
      translator!.stop();
      translator = null;
      expect(hint("step-0")).toBe("Agent (skipped)");
    });
  });

  describe("bb harness's settings (#335)", () => {
    it("reads the options of \"How the agent calls tools\", in the select's button and its menu", () => {
      const options = ["Code mode only", "Code mode and direct tools", "Direct tools only"];
      show(harnessSelect("Code mode and direct tools", options));
      expect(byId("select-value").textContent).toBe(expected["Code mode and direct tools"]);
      options.forEach((option, index) => expect(byId(`option-${index}`).textContent, option).toBe(expected[option]));
    });

    it("reads the description of \"Compact a resting thread above this many tokens\"", () => {
      show(settingRow("Compact a resting thread above this many tokens", IDLE_DESCRIPTION));
      const description = byId("setting-description").textContent!;
      expect(description).not.toBe(IDLE_DESCRIPTION);
      expect(description).toMatch(/70\s?%/);
      expect(byId("setting-label").textContent).toBe(usual("Compact a resting thread above this many tokens"));
    });

    it.each(PROVIDERS)("reads the model provider %s, the products' names kept", (provider) => {
      show(settingRow(provider, "Signed in"));
      const shown = byId("setting-label").textContent!;
      expect(shown).toBe(expected[provider]);
      for (const product of ["Claude", "ChatGPT", "Account Pooler", "Google AI Ultra"]) {
        if (provider.includes(product)) expect(shown, product).toContain(product);
      }
    });
  });
});
