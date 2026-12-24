// @vitest-environment jsdom
/**
 * #480 on bb 0.52.0's markup (SettingsView), in every language: the
 * commands a shortcut conflicts with, joined with ", " into one text node,
 * read title by title, each by its own exact entry; a title without one (a
 * third-party plugin's command) stays as written, also one a template
 * would read. The words around the titles read by their context entries
 * (#474) or exact entries. No other text joined with ", " is split.
 *
 * `<!---->` splits bb's text nodes as React renders them side by side; the
 * comments go before the translator starts.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { COMMAND_TITLE_PLACES, commandTitlePlace, translateCommandTitles } from "./command-titles.js";
import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { resolveValue, translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const S = "<!---->";
/** A third-party plugin's command: no entry has its title. */
const PLUGIN = "Deploy Acme preview";
/** A third-party plugin's command that a template would read ("Open {name}" and the like). */
const PLUGIN_OPEN = "Open Acme";
/** A third-party plugin's command whose title holds ", " and starts like one of bb's. */
const PLUGIN_COMMA = "Open settings, then sync Acme";

const alsoUsedBy = (id: string, titles: string) =>
  `<div><p id="${id}" class="mt-1 text-xs text-warning-text">Also used by ${S}${titles}${S}. Context determines which command runs.</p></div>`;
const taken = (id: string, titles: string, title: string) =>
  `<div role="alert" class="space-y-2 rounded border border-border p-3"><p id="${id}" class="text-sm">Shortcut already used by${S} ${S}${titles}${S}. Replace it with${S} ${S}${title}${S}?</p><div class="flex gap-2"><button type="button">Replace binding</button><button type="button">Cancel</button></div></div>`;
const unbound = (id: string, titles: string) =>
  `<div><p id="${id}" class="mt-1 text-xs text-warning-text">Default shortcut left unbound: also used by${S} ${S}${titles}${S}.</p></div>`;

const MARKUP = {
  alsoUsedByThree: { html: alsoUsedBy("alsoUsedByThree", "Open settings, New thread, Toggle sidebar"), english: "Also used by Open settings, New thread, Toggle sidebar. Context determines which command runs." },
  alsoUsedByPlugin: { html: alsoUsedBy("alsoUsedByPlugin", `Open settings, ${PLUGIN}, ${PLUGIN_OPEN}`), english: `Also used by Open settings, ${PLUGIN}, ${PLUGIN_OPEN}. Context determines which command runs.` },
  alsoUsedByPluginOnly: { html: alsoUsedBy("alsoUsedByPluginOnly", PLUGIN_OPEN), english: `Also used by ${PLUGIN_OPEN}. Context determines which command runs.` },
  takenMany: { html: taken("takenMany", "Open settings, Open thread 3", "New thread"), english: "Shortcut already used by Open settings, Open thread 3. Replace it with New thread?" },
  takenPlugin: { html: taken("takenPlugin", `${PLUGIN}, Open settings`, PLUGIN_OPEN), english: `Shortcut already used by ${PLUGIN}, Open settings. Replace it with ${PLUGIN_OPEN}?` },
  takenComma: { html: taken("takenComma", `Open settings, ${PLUGIN_COMMA}`, PLUGIN_COMMA), english: `Shortcut already used by Open settings, ${PLUGIN_COMMA}. Replace it with ${PLUGIN_COMMA}?` },
  alsoUsedByNumbered: { html: alsoUsedBy("alsoUsedByNumbered", "Open thread 3, Open settings"), english: "Also used by Open thread 3, Open settings. Context determines which command runs." },
  unbound: { html: unbound("unbound", "Open settings"), english: "Default shortcut left unbound: also used by Open settings." },
  unboundMany: { html: unbound("unboundMany", "Open settings, Choose answer 2"), english: "Default shortcut left unbound: also used by Open settings, Choose answer 2." },
} as const;

type LineId = keyof typeof MARKUP;
const IDS = Object.keys(MARKUP) as LineId[];

/** Each line as it reads in each language: bb's titles by their entries, a plugin's as written. */
const SHOWN: Record<DictionaryLocale, Record<LineId, string>> = {
  ru: {
    alsoUsedByNumbered: "Также используется: Открыть тред 3, Открыть настройки. Какая команда сработает, зависит от контекста.",
    takenComma: "Сочетание уже используется: Открыть настройки, Open settings, then sync Acme. Заменить на: Open settings, then sync Acme?",
    alsoUsedByThree: "Также используется: Открыть настройки, Новый тред, Показать/скрыть боковую панель. Какая команда сработает, зависит от контекста.",
    alsoUsedByPlugin: "Также используется: Открыть настройки, Deploy Acme preview, Open Acme. Какая команда сработает, зависит от контекста.",
    alsoUsedByPluginOnly: "Также используется: Open Acme. Какая команда сработает, зависит от контекста.",
    takenMany: "Сочетание уже используется: Открыть настройки, Открыть тред 3. Заменить на: Новый тред?",
    takenPlugin: "Сочетание уже используется: Deploy Acme preview, Открыть настройки. Заменить на: Open Acme?",
    unbound: "Сочетание по умолчанию не назначено, оно уже используется: Открыть настройки.",
    unboundMany: "Сочетание по умолчанию не назначено, оно уже используется: Открыть настройки, Выбрать вариант 2.",
  },
  de: {
    alsoUsedByNumbered: "Auch verwendet von: Thread 3 öffnen, Einstellungen öffnen. Welcher Befehl ausgeführt wird, hängt vom Kontext ab.",
    takenComma: "Tastenkürzel bereits belegt durch: Einstellungen öffnen, Open settings, then sync Acme. Ersetzen durch: Open settings, then sync Acme?",
    alsoUsedByThree: "Auch verwendet von: Einstellungen öffnen, Neuer Thread, Seitenleiste umschalten. Welcher Befehl ausgeführt wird, hängt vom Kontext ab.",
    alsoUsedByPlugin: "Auch verwendet von: Einstellungen öffnen, Deploy Acme preview, Open Acme. Welcher Befehl ausgeführt wird, hängt vom Kontext ab.",
    alsoUsedByPluginOnly: "Auch verwendet von: Open Acme. Welcher Befehl ausgeführt wird, hängt vom Kontext ab.",
    takenMany: "Tastenkürzel bereits belegt durch: Einstellungen öffnen, Thread 3 öffnen. Ersetzen durch: Neuer Thread?",
    takenPlugin: "Tastenkürzel bereits belegt durch: Deploy Acme preview, Einstellungen öffnen. Ersetzen durch: Open Acme?",
    unbound: "Standard-Tastenkürzel nicht belegt, auch verwendet von: Einstellungen öffnen.",
    unboundMany: "Standard-Tastenkürzel nicht belegt, auch verwendet von: Einstellungen öffnen, Antwort 2 wählen.",
  },
  uk: {
    alsoUsedByNumbered: "Також використовується: Відкрити тред 3, Відкрити налаштування. Яка команда спрацює, залежить від контексту.",
    takenComma: "Сполучення вже використовується: Відкрити налаштування, Open settings, then sync Acme. Замінити на: Open settings, then sync Acme?",
    alsoUsedByThree: "Також використовується: Відкрити налаштування, Новий тред, Показати/приховати бічну панель. Яка команда спрацює, залежить від контексту.",
    alsoUsedByPlugin: "Також використовується: Відкрити налаштування, Deploy Acme preview, Open Acme. Яка команда спрацює, залежить від контексту.",
    alsoUsedByPluginOnly: "Також використовується: Open Acme. Яка команда спрацює, залежить від контексту.",
    takenMany: "Сполучення вже використовується: Відкрити налаштування, Відкрити тред 3. Замінити на: Новий тред?",
    takenPlugin: "Сполучення вже використовується: Deploy Acme preview, Відкрити налаштування. Замінити на: Open Acme?",
    unbound: "Типове сполучення не призначено, воно вже використовується: Відкрити налаштування.",
    unboundMany: "Типове сполучення не призначено, воно вже використовується: Відкрити налаштування, Вибрати варіант 2.",
  },
  es: {
    alsoUsedByNumbered: "También lo usa: Abrir hilo 3, Abrir ajustes. El contexto determina qué comando se ejecuta.",
    takenComma: "El atajo ya lo usa: Abrir ajustes, Open settings, then sync Acme. ¿Reemplazarlo por Open settings, then sync Acme?",
    alsoUsedByThree: "También lo usa: Abrir ajustes, Nuevo hilo, Mostrar/ocultar barra lateral. El contexto determina qué comando se ejecuta.",
    alsoUsedByPlugin: "También lo usa: Abrir ajustes, Deploy Acme preview, Open Acme. El contexto determina qué comando se ejecuta.",
    alsoUsedByPluginOnly: "También lo usa: Open Acme. El contexto determina qué comando se ejecuta.",
    takenMany: "El atajo ya lo usa: Abrir ajustes, Abrir hilo 3. ¿Reemplazarlo por Nuevo hilo?",
    takenPlugin: "El atajo ya lo usa: Deploy Acme preview, Abrir ajustes. ¿Reemplazarlo por Open Acme?",
    unbound: "Atajo por defecto sin asignar; también lo usa: Abrir ajustes.",
    unboundMany: "Atajo por defecto sin asignar; también lo usa: Abrir ajustes, Elegir respuesta 2.",
  },
  "pt-BR": {
    alsoUsedByNumbered: "Também usado por: Abrir conversa 3, Abrir ajustes. O contexto determina qual comando é executado.",
    takenComma: "Atalho já usado por: Abrir ajustes, Open settings, then sync Acme. Substituir por: Open settings, then sync Acme?",
    alsoUsedByThree: "Também usado por: Abrir ajustes, Nova conversa, Alternar barra lateral. O contexto determina qual comando é executado.",
    alsoUsedByPlugin: "Também usado por: Abrir ajustes, Deploy Acme preview, Open Acme. O contexto determina qual comando é executado.",
    alsoUsedByPluginOnly: "Também usado por: Open Acme. O contexto determina qual comando é executado.",
    takenMany: "Atalho já usado por: Abrir ajustes, Abrir conversa 3. Substituir por: Nova conversa?",
    takenPlugin: "Atalho já usado por: Deploy Acme preview, Abrir ajustes. Substituir por: Open Acme?",
    unbound: "Atalho padrão sem tecla; também usado por: Abrir ajustes.",
    unboundMany: "Atalho padrão sem tecla; também usado por: Abrir ajustes, Escolher resposta 2.",
  },
  ja: {
    alsoUsedByNumbered: "次でも使用： スレッド3を開く、設定を開く。どのコマンドが実行されるかはコンテキストで決まります。",
    takenComma: "このショートカットは次で使用中： 設定を開く、Open settings, then sync Acme。次のコマンドに置き換えますか： Open settings, then sync Acme？",
    alsoUsedByThree: "次でも使用： 設定を開く、新しいスレッド、サイドバーの表示を切り替え。どのコマンドが実行されるかはコンテキストで決まります。",
    alsoUsedByPlugin: "次でも使用： 設定を開く、Deploy Acme preview, Open Acme。どのコマンドが実行されるかはコンテキストで決まります。",
    alsoUsedByPluginOnly: "次でも使用： Open Acme。どのコマンドが実行されるかはコンテキストで決まります。",
    takenMany: "このショートカットは次で使用中： 設定を開く、スレッド3を開く。次のコマンドに置き換えますか： 新しいスレッド？",
    takenPlugin: "このショートカットは次で使用中： Deploy Acme preview, 設定を開く。次のコマンドに置き換えますか： Open Acme？",
    unbound: "デフォルトのショートカットは未割り当てです。次でも使用中： 設定を開く。",
    unboundMany: "デフォルトのショートカットは未割り当てです。次でも使用中： 設定を開く、回答2を選択。",
  },
  ko: {
    alsoUsedByNumbered: "다음에서도 사용: 스레드 3 열기, 설정 열기. 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다.",
    takenComma: "이미 사용 중인 단축키: 설정 열기, Open settings, then sync Acme. 다음으로 바꿀까요: Open settings, then sync Acme?",
    alsoUsedByThree: "다음에서도 사용: 설정 열기, 새 스레드, 사이드바 전환. 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다.",
    alsoUsedByPlugin: "다음에서도 사용: 설정 열기, Deploy Acme preview, Open Acme. 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다.",
    alsoUsedByPluginOnly: "다음에서도 사용: Open Acme. 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다.",
    takenMany: "이미 사용 중인 단축키: 설정 열기, 스레드 3 열기. 다음으로 바꿀까요: 새 스레드?",
    takenPlugin: "이미 사용 중인 단축키: Deploy Acme preview, 설정 열기. 다음으로 바꿀까요: Open Acme?",
    unbound: "기본 바로 가기가 지정되지 않음. 다음에서도 사용: 설정 열기.",
    unboundMany: "기본 바로 가기가 지정되지 않음. 다음에서도 사용: 설정 열기, 답변 2 선택.",
  },
  "zh-CN": {
    alsoUsedByNumbered: "也被以下命令使用： 打开对话 3、打开设置。具体运行哪个命令取决于上下文。",
    takenComma: "快捷键已被以下命令使用： 打开设置、Open settings, then sync Acme。是否替换为： Open settings, then sync Acme？",
    alsoUsedByThree: "也被以下命令使用： 打开设置、新对话、切换侧边栏。具体运行哪个命令取决于上下文。",
    alsoUsedByPlugin: "也被以下命令使用： 打开设置、Deploy Acme preview, Open Acme。具体运行哪个命令取决于上下文。",
    alsoUsedByPluginOnly: "也被以下命令使用： Open Acme。具体运行哪个命令取决于上下文。",
    takenMany: "快捷键已被以下命令使用： 打开设置、打开对话 3。是否替换为： 新对话？",
    takenPlugin: "快捷键已被以下命令使用： Deploy Acme preview, 打开设置。是否替换为： Open Acme？",
    unbound: "默认快捷键未绑定，也被以下命令使用： 打开设置。",
    unboundMany: "默认快捷键未绑定，也被以下命令使用： 打开设置、选择答案 2。",
  },
  "zh-TW": {
    alsoUsedByNumbered: "也被以下命令使用： 開啟對話 3、開啟設定。實際執行哪個命令取決於上下文。",
    takenComma: "快速鍵已被以下命令使用： 開啟設定、Open settings, then sync Acme。是否取代為： Open settings, then sync Acme？",
    alsoUsedByThree: "也被以下命令使用： 開啟設定、新對話、切換側邊欄。實際執行哪個命令取決於上下文。",
    alsoUsedByPlugin: "也被以下命令使用： 開啟設定、Deploy Acme preview, Open Acme。實際執行哪個命令取決於上下文。",
    alsoUsedByPluginOnly: "也被以下命令使用： Open Acme。實際執行哪個命令取決於上下文。",
    takenMany: "快速鍵已被以下命令使用： 開啟設定、開啟對話 3。是否取代為： 新對話？",
    takenPlugin: "快速鍵已被以下命令使用： Deploy Acme preview, 開啟設定。是否取代為： Open Acme？",
    unbound: "預設快速鍵未綁定，也被以下命令使用： 開啟設定。",
    unboundMany: "預設快速鍵未綁定，也被以下命令使用： 開啟設定、選擇答案 2。",
  },
};

function start(locale: DictionaryLocale, html: string): void {
  translator?.stop();
  document.body.innerHTML = html;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT);
  const comments: Node[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) comments.push(node);
  for (const comment of comments) comment.parentNode!.removeChild(comment);
  translator = new Translator({
    dictionary: dictionaryFor(locale),
    templates: patternsFor(locale),
    nameHints: nameHintsFor(locale),
    context: contextFor(locale),
    rows: rowsFor(locale),
    root: document.body,
    editorPlaceholders: [],
  });
  translator.start();
}

const text = (id: string) => document.getElementById(id)!.textContent;

describe.each(REGISTRY)("commands' titles joined in one text in %s (#480)", (locale) => {
  it.each(IDS)("reads %s title by title, and in English again when turned off", (id) => {
    start(locale, MARKUP[id].html);
    expect(text(id)).toBe(SHOWN[locale][id]);
    translator!.stop();
    translator = null;
    expect(text(id)).toBe(MARKUP[id].english);
  });

  it("reads every line on one page as it reads alone", () => {
    start(locale, IDS.map((id) => MARKUP[id].html).join(""));
    for (const id of IDS) expect(text(id), id).toBe(SHOWN[locale][id]);
  });

  it("reads each of bb's commands' titles in a list as it reads alone", () => {
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    const differ = COMMAND_TITLES.filter((title) => (translateValue(dictionary, title, templates) ?? null) !== resolveValue(dictionary, title).output);
    expect(differ).toEqual([]);
  });

  it("splits no other text joined with \", \"", () => {
    start(
      locale,
      `<div><p id="alone">Open settings, New thread</p></div>` +
        `<div><p id="other">Also used by ${S}Open settings, New thread${S}. Something else.</p></div>` +
        `<div><span id="span">Also used by ${S}Open settings, New thread${S}. Context determines which command runs.</span></div>`,
    );
    expect(text("alone")).toBe("Open settings, New thread");
    expect(text("other")).toContain("Open settings, New thread");
    expect(text("span")).toContain("Open settings, New thread");
  });
});

/** bb's commands' titles (app-command-metadata), the numbered ones for 1 to 9. */
const COMMAND_TITLES: readonly string[] = [
  ...readFileSync(join(process.cwd(), "dict", "source", "bb-app.jsonl"), "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as { en: string; where: string[]; as: string[] })
    .filter((entry) => entry.where.includes("app-command-metadata") && entry.as.includes("text") && !entry.en.endsWith("."))
    .map((entry) => entry.en),
  ...["Open thread", "Choose answer", "Focus chat pane"].flatMap((lead) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${lead} ${n}`)),
];

describe("the titles' places", () => {
  it("are bb's words right before and right after the titles", () => {
    expect(commandTitlePlace("Also used by", ". Context determines which command runs.")).toBe("list");
    expect(commandTitlePlace("Shortcut already used by", ". Replace it with")).toBe("list");
    expect(commandTitlePlace(". Replace it with", "?")).toBe("title");
    expect(commandTitlePlace("Default shortcut left unbound: also used by", ".")).toBe("list");
    expect(commandTitlePlace("Also used by", ".")).toBeNull();
    expect(commandTitlePlace(null, ". Context determines which command runs.")).toBeNull();
    expect(commandTitlePlace("Also used by", null)).toBeNull();
    expect(COMMAND_TITLE_PLACES.size).toBe(4);
  });

  it("read each title by its entry, joined as the language writes a list", () => {
    const entries: Record<string, string> = { "Open settings": "設定を開く", "New thread": "新しいスレッド", "Toggle sidebar": "Toggle sidebar" };
    const title = (item: string) => entries[item] ?? null;
    expect(translateCommandTitles(" Open settings, New thread ", title)).toBe(" 設定を開く、新しいスレッド ");
    expect(translateCommandTitles("Open settings, Acme, New thread", title)).toBe("設定を開く、Acme, 新しいスレッド");
    // A title in Han or kana is followed by "、" also where it ends in a digit.
    expect(translateCommandTitles("Open thread 3, Open settings", (item) => (item === "Open thread 3" ? "打开对话 3" : title(item)))).toBe(
      "打开对话 3、設定を開く",
    );
    // A piece that goes on in lowercase belongs to the title before it.
    expect(translateCommandTitles("Open settings, then sync Acme, New thread", title)).toBe("Open settings, then sync Acme, 新しいスレッド");
    // A command bb names by its id is a title of its own.
    expect(translateCommandTitles("Open settings, acme.sync, New thread", title)).toBe("設定を開く、acme.sync, 新しいスレッド");
    // One title is never split.
    expect(translateCommandTitles("Open settings, New thread", title, false)).toBeNull();
    expect(translateCommandTitles("Open settings", title, false)).toBe("設定を開く");
    // Nothing translated: the text stays as bb wrote it.
    expect(translateCommandTitles("Acme, Toggle sidebar", title)).toBeNull();
    expect(translateCommandTitles("   ", title)).toBeNull();
  });
});
