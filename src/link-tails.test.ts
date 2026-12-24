// @vitest-environment jsdom
/**
 * #469 on bb 0.52.0's markup, in every language: the lines bb splits with a
 * link or a button, where a row cannot translate the control's text (#164),
 * read in one language. A context entry translates the text after the
 * control, or the link's own words, where the line reads whole in that
 * language (and, where the language's word order needs it, the text before
 * it); elsewhere the line stays English whole.
 *
 * - The skills page's intro (the skills plugin's `Ec` in `nn`'s `Po`):
 *   "Trending agent skills from", " ", the link "skills.sh", ". Install one
 *   and every agent you use in bb can run it."
 * - Settings → Voice input with no microphone listed (SettingsView `va` in
 *   the settings row's description): the button "Check microphone access",
 *   " ", "to see available devices."
 * - Settings → Mobile, the iOS card (SettingsView `Si`): "Install", " ",
 *   the link "TestFlight", ", then join the bb beta to install the app on
 *   your iPhone."
 * - The pairing screen of an outdated bb app (PairingScreen): bb's reason,
 *   " ", the link "Get the latest app", " ", "and it signs in for you, or
 *   enter a code below."
 * - Settings → Projects, a project's environment variables
 *   (ProjectsSettingsSection `Se`, `Ce`): " Managed in " or "Inherited
 *   from ", the link "global settings", ".".
 *
 * Alone, each tail stays English (an empty exact value), and the texts
 * around it keep their own translation in other places.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

const SKILLS_LEAD = "Trending agent skills from";
const SKILLS_TAIL = ". Install one and every agent you use in bb can run it.";
/** The skills page's description on Library (`Nc`). */
const LIBRARY_INTRO =
  "The skills on this bb host \u2014 yours, your providers', and those bundled with plugins. They work with every agent you use in bb.";
const MIC_BUTTON = "Check microphone access";
const MIC_TAIL = "to see available devices.";
const TESTFLIGHT_LEAD = "Install";
const TESTFLIGHT_TAIL = ", then join the bb beta to install the app on your iPhone.";
const PAIRING_REASON = "This version of the bb app can't sign in to bb on its own.";
const PAIRING_LINK = "Get the latest app";
const PAIRING_TAIL = "and it signs in for you, or enter a code below.";

const GITHUB_STATUS = "The server\u2019s GitHub login will be used after saving.";
const GLOBAL_LINK = "global settings";

const ENGLISH = {
  skills: `${SKILLS_LEAD} skills.sh${SKILLS_TAIL}`,
  microphone: `${MIC_BUTTON} ${MIC_TAIL}`,
  testFlight: `${TESTFLIGHT_LEAD} TestFlight${TESTFLIGHT_TAIL}`,
  pairing: `${PAIRING_REASON} ${PAIRING_LINK} ${PAIRING_TAIL}`,
  managed: `Managed in ${GLOBAL_LINK}.`,
  inherited: `Inherited from ${GLOBAL_LINK}.`,
};

/** Each line as it reads translated, the whole of it in one language. */
const SHOWN: Record<DictionaryLocale, Record<keyof typeof ENGLISH, string>> = {
  ru: {
    skills: "Популярные навыки агентов из skills.sh. Установи один из них, и любой агент, которым ты пользуешься в bb, сможет его запускать.",
    microphone: "Проверить доступ к микрофону и увидеть доступные устройства.",
    testFlight: "Установи TestFlight, затем присоединись к бета-тестированию bb, чтобы установить приложение на iPhone.",
    pairing: "Эта версия приложения bb не может сама войти в bb. Скачай новое приложение — оно само выполнит вход. Или введи код ниже.",
    managed: "Управляется в глобальных настройках.",
    inherited: "Унаследовано от глобальных настроек.",
  },
  de: {
    skills: "Angesagte Agent-Skills von skills.sh. Installiere einen, und jeder Agent, den du in bb nutzt, kann ihn ausführen.",
    microphone: "Mikrofonzugriff prüfen und verfügbare Geräte anzeigen.",
    testFlight: "Installiere TestFlight, tritt dann der bb-Beta bei, um die App auf deinem iPhone zu installieren.",
    pairing: "Diese Version der bb-App kann sich nicht selbst bei bb anmelden. Hol dir die neueste App und sie meldet dich an, oder gib unten einen Code ein.",
    managed: "Verwaltet in den globalen Einstellungen.",
    inherited: "Geerbt von den globalen Einstellungen.",
  },
  uk: {
    skills: "Популярні навички агентів із skills.sh. Встанови одну з них, і будь-який агент, яким ти користуєшся в bb, зможе її запускати.",
    microphone: "Перевірити доступ до мікрофона і побачити доступні пристрої.",
    testFlight: "Встанови TestFlight, потім приєднайся до бета-тестування bb, щоб установити застосунок на iPhone.",
    pairing: "Ця версія застосунку bb не може сама увійти в bb. Завантаж новий застосунок — він сам виконає вхід. Або введи код нижче.",
    managed: "Керується в глобальних налаштуваннях.",
    inherited: "Успадковано від глобальних налаштувань.",
  },
  es: {
    skills: "Habilidades de agente en tendencia de skills.sh. Instala una y cualquier agente que uses en bb podrá ejecutarla.",
    microphone: "Comprobar acceso al micrófono para ver los dispositivos disponibles.",
    testFlight: "Instala TestFlight, luego únete a la beta de bb para instalar la app en tu iPhone.",
    pairing: "Esta versión de la app de bb no puede iniciar sesión en bb por sí sola. Descarga la última app e iniciará sesión por ti, o introduce un código abajo.",
    managed: "Gestionado en los ajustes globales.",
    inherited: "Heredado de los ajustes globales.",
  },
  "pt-BR": {
    skills: "Habilidades de agentes em alta de skills.sh. Instale uma e qualquer agente que você use no bb poderá executá-la.",
    microphone: "Verificar acesso ao microfone para ver os dispositivos disponíveis.",
    testFlight: "Instale o TestFlight, depois entre no beta do bb para instalar o app no seu iPhone.",
    pairing: "Esta versão do app do bb não consegue entrar no bb sozinha. Baixe o app mais recente e ele entra para você, ou digite um código abaixo.",
    managed: "Gerenciado nos ajustes globais.",
    inherited: "Herdado dos ajustes globais.",
  },
  ja: {
    skills: "注目のエージェントスキル（提供元 skills.sh）。インストールすると、bb で使うどのエージェントでも実行できます。",
    microphone: ENGLISH.microphone,
    testFlight: ENGLISH.testFlight,
    pairing: ENGLISH.pairing,
    managed: "管理場所： グローバル設定。",
    inherited: "継承元： グローバル設定。",
  },
  ko: {
    skills: "인기 에이전트 스킬 출처: skills.sh. 하나를 설치하면 bb에서 사용하는 모든 에이전트가 실행할 수 있습니다.",
    microphone: "마이크 액세스 확인 후 사용 가능한 기기를 볼 수 있습니다.",
    testFlight: "먼저 TestFlight를 설치한 다음 bb 베타에 참여해 iPhone에 앱을 설치하세요.",
    pairing: "이 버전의 bb 앱은 스스로 bb에 로그인할 수 없습니다. 최신 앱을 받으면 자동으로 로그인됩니다. 또는 아래에 코드를 입력하세요.",
    managed: "관리 위치: 전역 설정.",
    inherited: "상속 위치: 전역 설정.",
  },
  "zh-CN": {
    skills: "热门智能体技能，来自 skills.sh。安装其中任意一个，你在 bb 中使用的每个智能体都能运行它。",
    microphone: ENGLISH.microphone,
    testFlight: "先安装 TestFlight，然后加入 bb 的 Beta 版测试，即可在 iPhone 上安装应用。",
    pairing: ENGLISH.pairing,
    managed: "管理位置： 全局设置。",
    inherited: "继承来源： 全局设置。",
  },
  "zh-TW": {
    skills: "熱門代理程式技能，來自 skills.sh。安裝其中任一個，你在 bb 中使用的每個代理程式都能執行它。",
    microphone: ENGLISH.microphone,
    testFlight: "先安裝 TestFlight，然後加入 bb 的 Beta 版測試，即可在 iPhone 上安裝應用程式。",
    pairing: ENGLISH.pairing,
    managed: "管理位置： 全域設定。",
    inherited: "繼承來源： 全域設定。",
  },
};

// ---------------------------------------------------------------------------
// bb 0.52.0's markup.
// ---------------------------------------------------------------------------

const LINK_CLASS =
  "rounded-sm underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

/** The skills page's intro: `nn` → `Po` with the fragment `Ec`, under the skills plugin's root. */
const SKILLS_PAGE =
  `<div data-bb-plugin-root="" data-bb-plugin="bb--skills"><div class="flex h-full min-h-0 flex-col gap-5">` +
  `<div class="md:pr-3"><div class="mx-auto w-full max-w-5xl"><p id="intro" class="text-sm leading-5 text-muted-foreground">` +
  `${SKILLS_LEAD} <a href="https://skills.sh" target="_blank" rel="noreferrer" class="${LINK_CLASS}">skills.sh</a>${SKILLS_TAIL}` +
  `</p></div></div></div></div>`;

/** Settings → Voice input: the settings row (`m` of settings-section) with `va`'s description. */
const VOICE_INPUT =
  `<div class="min-w-0 flex-1"><div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">` +
  `<p class="min-w-0 text-sm font-normal text-foreground">Microphone</p></div>` +
  `<p id="microphone" class="mt-0.5 text-xs leading-snug text-subtle-foreground/75">` +
  `<button type="button" class="${LINK_CLASS}">${MIC_BUTTON}</button> ${MIC_TAIL}</p></div>`;

/** Settings → Mobile: the iOS card's paragraph (`Si`) and its button below. */
const IOS_CARD =
  `<div class="space-y-4"><p id="ios" class="text-sm text-subtle-foreground">${TESTFLIGHT_LEAD} ` +
  `<a href="https://apps.apple.com/app/testflight/id899247664" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">TestFlight</a>` +
  `${TESTFLIGHT_TAIL}</p>` +
  `<a href="https://testflight.apple.com/join/bb" target="_blank" rel="noopener noreferrer" class="inline-flex h-8">Join iOS TestFlight</a></div>`;

/** The pairing screen of an outdated app: its update line (`M`) in the screen's header. */
const PAIRING_SCREEN =
  `<div class="space-y-1"><h1 class="text-base font-semibold">Sign in to this bb</h1>` +
  `<p id="pairing" class="text-sm text-subtle-foreground">${PAIRING_REASON} ` +
  `<a href="https://getbb.app/download" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">${PAIRING_LINK}</a>` +
  ` ${PAIRING_TAIL}</p></div>`;

/**
 * Settings → Projects, a project's environment variables
 * (ProjectsSettingsSection): the GitHub token row's status (`Se`, project
 * scope) and an inherited global variable's note (`Ce`, after the "Global"
 * badge `xe`), each with the link "global settings" (`be`).
 */
const GLOBAL_LINK_MARKUP = (id: string) =>
  `<a id="${id}" href="/settings/environment-variables" class="${LINK_CLASS}">${GLOBAL_LINK}</a>`;
const VARIABLES =
  `<div><span id="managed" class="text-xs text-subtle-foreground">${GITHUB_STATUS}<!--status--> Managed in ${GLOBAL_LINK_MARKUP("managed-link")}.</span></div>` +
  `<div><p id="inherited" class="text-xs text-subtle-foreground"><span class="text-foreground">Global</span> · <!--note-->Inherited from ${GLOBAL_LINK_MARKUP("inherited-link")}.</p></div>`;

/** Elsewhere: the sidebar's update badge (`SidebarUpdatesBadge`), the reason and the link side by side; a lone "Install" button. */
const ELSEWHERE =
  `<section id="badge" aria-label="bb app update"><p id="badge-reason" class="mt-2 text-muted-foreground">${PAIRING_REASON}</p>` +
  `<a id="badge-link" href="https://getbb.app/download" target="_blank" rel="noopener noreferrer" class="inline-flex h-8">${PAIRING_LINK}</a></section>` +
  `<div><div><button id="install" type="button">${TESTFLIGHT_LEAD}</button></div></div>` +
  `<div><p class="mt-0.5 text-xs"><button id="lone-button" type="button" class="${LINK_CLASS}">${MIC_BUTTON}</button></p></div>`;

/**
 * Each tail alone, in a paragraph of its own. A context entry's text beside
 * a label is also one beside the label's element (README, "Context-dependent
 * translations"), so each part stands in a container of its own.
 */
const LONE_TAILS = [SKILLS_TAIL, MIC_TAIL, TESTFLIGHT_TAIL, PAIRING_TAIL]
  .map((tail, index) => `<div><p id="tail-${index}">${tail}</p></div>`)
  .join("");

describe.each(REGISTRY)("lines split by a link or a button in %s (#469)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const translated = (english: string) => translateValue(dictionary, english, templates) ?? english;
  const shown = SHOWN[locale];
  const text = (id: string) => document.getElementById(id)!.textContent;

  /** Lets the observer see the changes, then processes them. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    translator!.flush();
  }

  function start(markup: string, address = "/") {
    translator?.stop();
    window.history.replaceState(null, "", address);
    document.body.innerHTML = markup;
    // bb's text nodes side by side (the status, then " Managed in "): a
    // comment in the markup splits them, and goes before the translator starts.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT);
    const comments: Node[] = [];
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) comments.push(node);
    for (const comment of comments) comment.parentNode!.removeChild(comment);
    translator = new Translator({
      dictionary,
      templates,
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it("reads the skills page's intro in one language", () => {
    start(SKILLS_PAGE, "/extensions/skills");
    expect(text("intro")).toBe(shown.skills);
    expect(document.querySelector("#intro a")!.textContent).toBe("skills.sh");
    translator!.stop();
    translator = null;
    expect(text("intro")).toBe(ENGLISH.skills);
  });

  it("reads the microphone's description in one language", () => {
    start(VOICE_INPUT, "/settings/general");
    expect(text("microphone")).toBe(shown.microphone);
    translator!.stop();
    translator = null;
    expect(text("microphone")).toBe(ENGLISH.microphone);
  });

  it("reads the iOS card's TestFlight line in one language", () => {
    start(IOS_CARD, "/settings/mobile");
    expect(text("ios")).toBe(shown.testFlight);
    expect(document.querySelector("#ios a")!.textContent).toBe("TestFlight");
    translator!.stop();
    translator = null;
    expect(text("ios")).toBe(ENGLISH.testFlight);
  });

  it("reads the pairing screen's update line in one language", () => {
    start(PAIRING_SCREEN);
    expect(text("pairing")).toBe(shown.pairing);
    translator!.stop();
    translator = null;
    expect(text("pairing")).toBe(ENGLISH.pairing);
  });

  it("reads the environment variables' \"global settings\" lines in one language", () => {
    start(VARIABLES, "/settings/projects");
    expect(text("managed")).toBe(`${translated(GITHUB_STATUS)} ${shown.managed}`);
    expect(text("inherited")).toBe(`${translated("Global")} · ${shown.inherited}`);
    translator!.stop();
    translator = null;
    expect(text("managed")).toBe(`${GITHUB_STATUS} ${ENGLISH.managed}`);
    expect(text("inherited")).toBe(`Global · ${ENGLISH.inherited}`);
  });

  it("keeps the link \"global settings\" and a full stop English without its lead", () => {
    start(`<div><p id="alone">Open ${GLOBAL_LINK_MARKUP("alone-link")}.</p></div>`);
    expect(text("alone")).toBe(`Open ${GLOBAL_LINK}.`.replace("Open", translated("Open")));
    expect(document.getElementById("alone-link")!.textContent).toBe(GLOBAL_LINK);
  });

  it("reads all four lines of one page in one language each", () => {
    start(SKILLS_PAGE + VOICE_INPUT + IOS_CARD + PAIRING_SCREEN);
    expect([text("intro"), text("microphone"), text("ios"), text("pairing")]).toEqual([
      shown.skills,
      shown.microphone,
      shown.testFlight,
      shown.pairing,
    ]);
  });

  it("keeps each tail English alone, and the texts beside the controls translated elsewhere", () => {
    start(ELSEWHERE + LONE_TAILS);
    expect([0, 1, 2, 3].map((index) => text(`tail-${index}`))).toEqual([
      SKILLS_TAIL,
      MIC_TAIL,
      TESTFLIGHT_TAIL,
      PAIRING_TAIL,
    ]);
    expect(text("badge-reason")).toBe(translated(PAIRING_REASON));
    expect(text("badge-link")).toBe(translated(PAIRING_LINK));
    expect(text("install")).toBe(translated(TESTFLIGHT_LEAD));
    expect(text("lone-button")).toBe(translated(MIC_BUTTON));
    expect(text("badge-reason")).not.toBe(PAIRING_REASON);
    expect(text("install")).not.toBe(TESTFLIGHT_LEAD);
  });

  it("reads the intro whole when bb switches the page's description from Library to Browse and back", async () => {
    // The skills page's description is `Nc` on Library and `Ec` on Browse
    // (`nn`'s `Po`): React swaps the paragraph's children in one commit.
    start(SKILLS_PAGE.replace(/(<p id="intro"[^>]*>).*?(<\/p>)/, `$1${LIBRARY_INTRO}$2`), "/extensions/skills");
    const intro = document.getElementById("intro")!;
    expect(intro.textContent).toBe(translated(LIBRARY_INTRO));
    const link = document.createElement("a");
    link.href = "https://skills.sh";
    link.textContent = "skills.sh";
    intro.replaceChildren(SKILLS_LEAD, " ", link, SKILLS_TAIL);
    await settle();
    expect(intro.textContent).toBe(shown.skills);
    intro.textContent = LIBRARY_INTRO;
    await settle();
    expect(intro.textContent).toBe(translated(LIBRARY_INTRO));
  });
});
