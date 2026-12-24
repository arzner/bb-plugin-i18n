// @vitest-environment jsdom
/**
 * #474 on bb 0.52.0's markup, in every language: lines bb splits around a
 * value (a name, a version, a command, a count), whose piece before the
 * value has an exact entry and whose piece after it is a fragment of
 * dict/exclude.json, read in one language. A row takes each line, the value
 * as a fixed slot that stays as written; where the value is one of bb's own
 * labels (a command's title) or bb's words in a link ("your browser"),
 * context entries translate the pieces around it. Where a language's word
 * order cannot place the value, the whole line stays English.
 *
 * `<!---->` splits bb's text nodes as React renders them side by side; the
 * comments go before the translator starts.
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

const S = "<!---->";
const plugin = (id: string, inner: string) => `<div data-bb-plugin-root="" data-bb-plugin="${id}">${inner}</div>`;

/** Each line's markup, as bb 0.52.0 renders it, the line in the element `#<id>`. */
const MARKUP: Record<string, { html: string; english: string }> = {
  openLink: {
    html: `<div role="dialog"><h2 id="openLink">Open this ${S}vscode${S} link?</h2><p>This will open an application on this device.</p></div>`,
    english: "Open this vscode link?",
  },
  alwaysAllow: {
    html: `<label id="alwaysAllow" class="flex items-center gap-2 text-sm"><button type="button" role="checkbox" aria-checked="false"></button>Always allow ${S}vscode${S} links for this BB site on this device</label>`,
    english: "Always allow vscode links for this BB site on this device",
  },
  controlling: {
    html: `<div role="status"><span id="controlling" class="min-w-0 flex-1 truncate">Claude Code${S} is controlling this tab</span><button type="button">Stop</button><button type="button">Take over</button></div>`,
    english: "Claude Code is controlling this tab",
  },
  moveServer: {
    html: `<div role="dialog"><h2>Move the server to ${S}studio</h2><p id="moveServer">Your threads, settings and plugin data move to ${S}studio${S}. Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine.</p></div>`,
    english:
      "Your threads, settings and plugin data move to studio. Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine.",
  },
  newAddress: {
    html: `<div><label>New server address</label><p id="newAddress" class="text-xs">Machines and apps use this address to reach the server on ${S}studio${S} ${S}after the move.</p></div>`,
    english: "Machines and apps use this address to reach the server on studio after the move.",
  },
  archiveSize: {
    html: `<label><button type="button" role="checkbox"></button><span><span class="block text-sm">Archive the existing bb data at ${S}/home/me/.bb</span><span id="archiveSize" class="block text-xs">1.2 GB${S}. bb renames it to a backup folder next to it and never merges it.</span></span></label>`,
    english: "1.2 GB. bb renames it to a backup folder next to it and never merges it.",
  },
  pairing: {
    html: `<div><h1>Sign in to this bb</h1><p id="pairing" class="text-sm">On the server machine run <code>bb access pair</code>, or open Settings → Devices on a device that is already signed in, then enter the code.</p></div>`,
    english:
      "On the server machine run bb access pair, or open Settings → Devices on a device that is already signed in, then enter the code.",
  },
  forwarded: {
    html: `<div><span id="forwarded" class="text-xs">Forwarded to other machines using${S} ${S}<code>gh auth token --hostname github.com</code>. The primary machine uses its local Git authentication.</span></div>`,
    english: "Forwarded to other machines using gh auth token --hostname github.com. The primary machine uses its local Git authentication.",
  },
  queue: {
    html: `<div><span class="font-normal">Queue</span><span id="queue" data-queued-messages-system-count="" class="text-2xs">· ${S}2${S} from bb</span></div>`,
    english: "· 2 from bb",
  },
  cli: {
    html: `<div><p id="cli" class="mt-4 text-xs">Also from the CLI: <code>bb browser import-sources</code> and${S} <code>bb browser import-cookies</code>.</p></div>`,
    english: "Also from the CLI: bb browser import-sources and bb browser import-cookies.",
  },
  manifest: {
    html: `<div><p id="manifest" class="text-2xs">An https manifest URL, <code>git:&lt;url&gt;[@&lt;ref&gt;]</code>, or${S} <code>path:&lt;directory&gt;</code> on the bb server’s machine.</p></div>`,
    english: "An https manifest URL, git:<url>[@<ref>], or path:<directory> on the bb server’s machine.",
  },
  listedBy: {
    html: `<div><p id="listedBy" class="text-2xs">Listed by${S} <span class="text-foreground">Acme Plugins</span>, a third-party marketplace that BB does not review.</p></div>`,
    english: "Listed by Acme Plugins, a third-party marketplace that BB does not review.",
  },
  listedByOfficial: {
    html: `<div><p id="listedByOfficial" class="text-2xs">Listed by${S} <span class="text-foreground">Acme Plugins</span>. BB does not review its plugins.</p></div>`,
    english: "Listed by Acme Plugins. BB does not review its plugins.",
  },
  activateFailed: {
    html: `<div class="flex items-start gap-2 text-sm"><svg></svg><span id="activateFailed">bb couldn’t activate ${S}Acme Tools${S}. It restored${S} ${S}1.2.0${S} and its data.</span></div>`,
    english: "bb couldn’t activate Acme Tools. It restored 1.2.0 and its data.",
  },
  updateTitle: {
    html: `<div role="alertdialog"><h2 id="updateTitle">Update ${S}Acme Tools${S} to ${S}1.3.0${S}?</h2></div>`,
    english: "Update Acme Tools to 1.3.0?",
  },
  keepUsing: {
    html: `<div><p id="keepUsing" class="text-xs">Keep using ${S}1.2.0${S} and check again when a compatible plugin version is available.</p></div>`,
    english: "Keep using 1.2.0 and check again when a compatible plugin version is available.",
  },
  viewerFiles: {
    html: `<div><span id="viewerFiles" class="flex min-w-0 flex-wrap items-baseline gap-x-1.5"><span>Opens these files in a plugin-provided viewer:</span><span class="font-mono">.md, .txt</span><span>and files named</span><span class="font-mono">README</span></span></div>`,
    english: "Opens these files in a plugin-provided viewer:.md, .txtand files namedREADME",
  },
  fallback: {
    html: `<div role="status" class="flex min-h-8 items-center gap-1.5"><svg></svg><span class="shrink-0 font-medium">Model fallback</span><span id="fallback" class="min-w-0 flex-1 truncate">Switched from ${S}Opus 4${S} to${S} ${S}Sonnet 4</span><button type="button" aria-label="Dismiss model fallback"></button></div>`,
    english: "Switched from Opus 4 to Sonnet 4",
  },
  tokens: {
    html: `<div><span id="tokens"><span class="font-medium">1,234</span> ${S}/ ${S}5,000${S} tokens</span><span>40${S}% left</span></div>`,
    english: "1,234 / 5,000 tokens",
  },
  formCrashed: {
    html: `<div class="space-y-3"><p id="formCrashed" class="text-sm">The plugin form crashed. ${S}Cancel${S} to continue.</p><button type="button">Cancel</button></div>`,
    english: "The plugin form crashed. Cancel to continue.",
  },
  formUnavailable: {
    html: `<div class="space-y-3"><p id="formUnavailable" class="text-sm">The plugin form is unavailable. ${S}Stop turn${S} to continue.</p><button type="button">Stop turn</button></div>`,
    english: "The plugin form is unavailable. Stop turn to continue.",
  },
  browse: {
    html: `<div><p id="browse" class="text-xs">Browse ${S}studio${S}'s files and point at a checkout you already have.</p></div>`,
    english: "Browse studio's files and point at a checkout you already have.",
  },
  cloning: {
    html: `<div><p id="cloning" class="flex items-center gap-2 text-sm"><svg></svg>Cloning onto ${S}studio${S}… This can take a while.</p></div>`,
    english: "Cloning onto studio… This can take a while.",
  },
  setUp: {
    html: `<div role="dialog"><h2 id="setUp">Set up ${S}acme-app${S} on ${S}studio</h2></div>`,
    english: "Set up acme-app on studio",
  },
  lastSeen: {
    html: `<div><span><span>studio</span></span><span id="lastSeen" class="shrink-0 text-2xs">last seen${S} ${S}3h ago</span></div>`,
    english: "last seen 3h ago",
  },
  lastSeenDate: {
    html: `<div><span><span>studio</span></span><span id="lastSeenDate" class="shrink-0 text-2xs">last seen${S} ${S}Dec 3</span></div>`,
    english: "last seen Dec 3",
  },
  timeout: {
    html: plugin(
      "bb--automations",
      `<div class="flex"><span>bash</span><span id="timeout" class="inline-flex items-center gap-1.5"><svg></svg>30${S}s timeout</span></div>`,
    ),
    english: "30s timeout",
  },
  arguments: {
    html: plugin("bb--provider-codex", `<div><p id="arguments" class="text-muted-foreground">3${S} more${S} ${S}arguments${S} ${S}not shown</p></div>`),
    english: "3 more arguments not shown",
  },
  pushWeb: {
    html: plugin("bb--push-notifications", `<div><p id="pushWeb" class="text-muted-foreground">Enable ${S}web${S} notifications above to receive updates.</p></div>`),
    english: "Enable web notifications above to receive updates.",
  },
  pushDesktop: {
    html: plugin(
      "bb--push-notifications",
      `<div><p id="pushDesktop" class="text-muted-foreground">Enable ${S}desktop${S} notifications above to receive updates.</p></div>`,
    ),
    english: "Enable desktop notifications above to receive updates.",
  },
  disk: {
    html: plugin(
      "bb--storage-retention",
      `<div class="space-y-1 text-xs"><p id="disk" class="tabular-nums">Disk space: ${S}12.3 GB${S} free of${S} ${S}500 GB</p><p>Scanned ${S}just now</p></div>`,
    ),
    english: "Disk space: 12.3 GB free of 500 GB",
  },
  activeTab: {
    html: plugin(
      "bb--tasks",
      `<div><span id="activeTab" class="flex items-center gap-2"><span class="font-semibold">Active</span><span class="text-xs">agents working now</span></span></div>`,
    ),
    english: "Activeagents working now",
  },
  agentThreads: {
    html: plugin(
      "bb--tasks",
      `<section><div id="agentThreads" class="mb-2 flex items-center gap-2 text-xs">Agent threads<span class="font-normal">2${S} working now</span></div></section>`,
    ),
    english: "Agent threads2 working now",
  },
  taskMissing: {
    html: plugin("bb--tasks", `<div id="taskMissing" class="flex h-full flex-col items-center gap-2"><svg></svg>Task ${S}T-12${S} was not found.</div>`),
    english: "Task T-12 was not found.",
  },
  attachments: {
    html: plugin(
      "bb--tasks",
      `<div><p id="attachments" role="alert" class="text-sm">Task <span class="font-medium">T-12</span> was created, but ${S}2${S} attachment${S}s${S} failed to upload.</p></div>`,
    ),
    english: "Task T-12 was created, but 2 attachments failed to upload.",
  },
  attachment: {
    html: plugin(
      "bb--tasks",
      `<div><p id="attachment" role="alert" class="text-sm">Task <span class="font-medium">T-12</span> was created, but ${S}1${S} attachment${S} failed to upload.</p></div>`,
    ),
    english: "Task T-12 was created, but 1 attachment failed to upload.",
  },
  terminal: {
    html: `<span class="flex flex-wrap items-center gap-x-1.5 pl-9"><span id="terminal" class="min-w-0 text-xs">Sign in to ${S}Claude Code${S} in the terminal below.</span></span>`,
    english: "Sign in to Claude Code in the terminal below.",
  },
  signInHost: {
    html: `<span class="flex flex-wrap items-center gap-x-1.5 pl-9"><span id="signInHost" class="min-w-0 text-xs">Sign in ${S}on <a href="https://github.com/login/device" target="_blank" rel="noopener noreferrer">github.com</a>, then paste the code it shows you.</span></span>`,
    english: "Sign in on github.com, then paste the code it shows you.",
  },
  codeHost: {
    html: `<span class="flex flex-wrap items-center gap-x-1.5 pl-9"><span id="codeHost" class="min-w-0 text-xs">Enter this code ${S}on <a href="https://github.com/login/device" target="_blank" rel="noopener noreferrer">github.com</a>.</span></span>`,
    english: "Enter this code on github.com.",
  },
  signInBrowser: {
    html: `<span class="flex flex-wrap items-center gap-x-1.5 pl-9"><span id="signInBrowser" class="min-w-0 text-xs">Sign in ${S}in <a href="bb-signin:local" target="_blank" rel="noopener noreferrer">your browser</a>, then paste the code it shows you.</span></span>`,
    english: "Sign in in your browser, then paste the code it shows you.",
  },
  codeBrowser: {
    html: `<span class="flex flex-wrap items-center gap-x-1.5 pl-9"><span id="codeBrowser" class="min-w-0 text-xs">Enter this code ${S}in <a href="bb-signin:local" target="_blank" rel="noopener noreferrer">your browser</a>.</span></span>`,
    english: "Enter this code in your browser.",
  },
  alsoUsedBy: {
    html: `<div><p id="alsoUsedBy" class="mt-1 text-xs">Also used by ${S}Open settings${S}. Context determines which command runs.</p></div>`,
    english: "Also used by Open settings. Context determines which command runs.",
  },
  shortcutTaken: {
    html: `<div role="alert"><p id="shortcutTaken" class="text-sm">Shortcut already used by${S} ${S}Open settings${S}. Replace it with${S} ${S}New thread${S}?</p><div><button type="button">Replace binding</button></div></div>`,
    english: "Shortcut already used by Open settings. Replace it with New thread?",
  },
};

type LineId = keyof typeof MARKUP;

/** Each line as it reads in each language, bb's values as written. */
const SHOWN: Record<DictionaryLocale, Record<LineId, string>> = {
  ru: {
    openLink: "Открыть ссылку vscode в приложении?",
    alwaysAllow: "Всегда разрешать ссылки vscode для этого сайта BB на этом устройстве",
    controlling: "Claude Code управляет этой вкладкой",
    moveServer: "Твои треды, настройки и данные плагинов переедут на studio. Когда перенос завершится, все машины и приложения переключатся, а текущая машина сервера продолжит работать как обычная машина.",
    newAddress: "После переноса машины и приложения будут обращаться к серверу на studio по этому адресу.",
    archiveSize: "1.2 ГБ. bb переименует папку в резервную рядом с ней и никогда не станет её объединять.",
    pairing: "На машине сервера выполни bb access pair, или открой «Настройки → Устройства» на устройстве, где уже выполнен вход, затем введи код.",
    forwarded: "Передаётся на другие машины через gh auth token --hostname github.com. Основная машина использует свою локальную аутентификацию Git.",
    queue: "· 2 от bb",
    cli: "Также из CLI: bb browser import-sources и bb browser import-cookies.",
    manifest: "HTTPS-адрес манифеста, git:<url>[@<ref>], или path:<directory> на машине сервера bb.",
    listedBy: "Источник: Acme Plugins, сторонний маркетплейс, который BB не проверяет.",
    listedByOfficial: "Источник: Acme Plugins. BB не проверяет его плагины.",
    activateFailed: "bb не удалось активировать Acme Tools. Восстановлена версия 1.2.0 и её данные.",
    updateTitle: "Обновить Acme Tools до версии 1.3.0?",
    keepUsing: "Продолжай использовать 1.2.0 и проверь снова, когда появится совместимая версия плагина.",
    viewerFiles: "Открывает в просмотрщике из плагина файлы.md, .txtи файлы с именамиREADME",
    fallback: "Переключено с Opus 4 на Sonnet 4",
    tokens: "1,234 / 5,000 токенов",
    formCrashed: "Форма плагина упала. Чтобы продолжить, нажми «Отмена». ",
    formUnavailable: "Форма плагина недоступна. Чтобы продолжить, нажми «Остановить ход». ",
    browse: "Просмотри файлы на studio, чтобы указать уже существующую рабочую копию.",
    cloning: "Клонирование на studio… Это может занять некоторое время.",
    setUp: "Настроить acme-app на studio",
    lastSeen: "была в сети 3 ч назад",
    lastSeenDate: "была в сети Dec 3",
    timeout: "30-секундный тайм-аут",
    arguments: "Ещё 3 аргумента не показаны",
    pushWeb: "Включи веб-уведомления выше, чтобы получать обновления.",
    pushDesktop: "Включи уведомления на ПК выше, чтобы получать обновления.",
    disk: "Место на диске: 12.3 ГБ свободно из 500 ГБ",
    activeTab: "Активныеагенты, которые сейчас работают",
    agentThreads: "Треды агентов2 работают сейчас",
    taskMissing: "Задача T-12 не найдена.",
    attachments: "Задача T-12 создана, но 2 вложения не удалось загрузить.",
    attachment: "Задача T-12 создана, но 1 вложение не удалось загрузить.",
    terminal: "Войди в Claude Code в терминале ниже.",
    signInHost: "Войди на github.com, затем вставь код, который там покажут.",
    codeHost: "Введи этот код на github.com.",
    signInBrowser: "Войди в браузере, затем вставь код, который там покажут.",
    codeBrowser: "Введи этот код в браузере.",
    alsoUsedBy: "Также используется: Открыть настройки. Какая команда сработает, зависит от контекста.",
    shortcutTaken: "Сочетание уже используется: Открыть настройки. Заменить на: Новый тред?",
  },
  de: {
    openLink: "Link vom Typ vscode öffnen?",
    alwaysAllow: "Links vom Typ vscode für diese BB-Website auf diesem Gerät immer erlauben",
    controlling: "Claude Code steuert diesen Tab",
    moveServer: "Deine Threads, Einstellungen und Plugin-Daten ziehen um auf studio. Sobald das erledigt ist, wechseln alle Rechner und Apps, und der bisherige Server-Rechner läuft als normaler Rechner weiter.",
    newAddress: "Nach dem Umzug erreichen Rechner und Apps den Server auf studio über diese Adresse.",
    archiveSize: "1.2 GB. bb benennt den Ordner in einen Sicherungsordner daneben um und führt nichts zusammen.",
    pairing: "Starte auf dem Server-Rechner bb access pair, oder öffne Einstellungen → Geräte auf einem bereits angemeldeten Gerät und gib dann den Code ein.",
    forwarded: "An andere Rechner weitergegeben über gh auth token --hostname github.com. Der primäre Rechner nutzt seine lokale Git-Authentifizierung.",
    queue: "· 2 von bb",
    cli: "Auch über die CLI: bb browser import-sources und bb browser import-cookies.",
    manifest: "Eine HTTPS-Manifest-URL, git:<url>[@<ref>], alternativ path:<directory> auf dem Rechner des bb-Servers.",
    listedBy: "Gelistet von Acme Plugins, einem Marktplatz eines Drittanbieters, den BB nicht prüft.",
    listedByOfficial: "Gelistet von Acme Plugins. BB prüft seine Plugins nicht.",
    activateFailed: "bb konnte dieses Plugin nicht aktivieren: Acme Tools. bb hat 1.2.0 samt Daten wiederhergestellt.",
    updateTitle: " Acme Tools aktualisieren auf 1.3.0?",
    keepUsing: "Nutze weiterhin 1.2.0 und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.",
    viewerFiles: "Öffnet in einem vom Plugin bereitgestellten Viewer:.md, .txtund Dateien namensREADME",
    fallback: "Gewechselt von Opus 4 zu Sonnet 4",
    tokens: "1,234 / 5,000 Tokens",
    formCrashed: "Das Plugin-Formular ist abgestürzt. Klicke auf „Abbrechen“, um fortzufahren. ",
    formUnavailable: "Das Plugin-Formular ist nicht verfügbar. Klicke auf „Runde stoppen“, um fortzufahren. ",
    browse: "Durchsuche die Dateien auf studio, um einen vorhandenen Checkout auszuwählen.",
    cloning: "Wird geklont auf studio… Das kann eine Weile dauern.",
    setUp: "Einrichten: acme-app auf studio",
    lastSeen: "zuletzt online vor 3 Std.",
    lastSeenDate: "zuletzt online Dec 3",
    timeout: "30-Sekunden-Timeout",
    arguments: "3 weitere Argumente nicht angezeigt",
    pushWeb: "Aktiviere Web-Benachrichtigungen oben, um Updates zu erhalten.",
    pushDesktop: "Aktiviere Desktop-Benachrichtigungen oben, um Updates zu erhalten.",
    disk: "Speicherplatz: 12.3 GB frei von 500 GB",
    activeTab: "AktivAgenten, die gerade arbeiten",
    agentThreads: "Agent-Threads2 arbeiten gerade",
    taskMissing: "Aufgabe T-12 wurde nicht gefunden.",
    attachments: "Aufgabe T-12 wurde erstellt, aber 2 Anhänge konnten nicht hochgeladen werden.",
    attachment: "Aufgabe T-12 wurde erstellt, aber 1 Anhang konnte nicht hochgeladen werden.",
    terminal: "Melde dich bei Claude Code im Terminal unten an.",
    signInHost: "Anmelden auf github.com, dann den angezeigten Code einfügen.",
    codeHost: "Diesen Code eingeben auf github.com.",
    signInBrowser: "Anmelden im Browser, dann den angezeigten Code einfügen.",
    codeBrowser: "Diesen Code eingeben im Browser.",
    alsoUsedBy: "Auch verwendet von: Einstellungen öffnen. Welcher Befehl ausgeführt wird, hängt vom Kontext ab.",
    shortcutTaken: "Tastenkürzel bereits belegt durch: Einstellungen öffnen. Ersetzen durch: Neuer Thread?",
  },
  uk: {
    openLink: "Відкрити посилання vscode у застосунку?",
    alwaysAllow: "Завжди дозволяти посилання vscode для цього сайту BB на цьому пристрої",
    controlling: "Claude Code керує цією вкладкою",
    moveServer: "Твої треди, налаштування й дані плагінів переносяться на studio. Коли перенесення завершиться, усі машини й застосунки перемкнуться, а поточна машина сервера працюватиме далі як звичайна машина.",
    newAddress: "Після перенесення машини й застосунки звертатимуться до сервера на studio за цією адресою.",
    archiveSize: "1.2 ГБ. bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її.",
    pairing: "На машині сервера виконай bb access pair, або відкрий «Налаштування → Пристрої» на пристрої, де вже виконано вхід, і введи код.",
    forwarded: "Передається на інші машини через gh auth token --hostname github.com. Основна машина використовує свою локальну автентифікацію Git.",
    queue: "· 2 від bb",
    cli: "Також із CLI: bb browser import-sources і bb browser import-cookies.",
    manifest: "HTTPS-адреса маніфесту, git:<url>[@<ref>], або path:<directory> на машині сервера bb.",
    listedBy: "Джерело: Acme Plugins, сторонній маркетплейс, який BB не перевіряє.",
    listedByOfficial: "Джерело: Acme Plugins. BB не перевіряє його плагіни.",
    activateFailed: "bb не вдалося активувати Acme Tools. Відновлено версію 1.2.0 та її дані.",
    updateTitle: "Оновити Acme Tools до версії 1.3.0?",
    keepUsing: "Користуйся далі 1.2.0 і перевір знову, коли з’явиться сумісна версія плагіна.",
    viewerFiles: "Відкриває в переглядачі від плагіна файли.md, .txtі файли з назвамиREADME",
    fallback: "Перемкнено з Opus 4 на Sonnet 4",
    tokens: "1,234 / 5,000 токенів",
    formCrashed: "Збій форми плагіна. Щоб продовжити, натисни «Скасувати». ",
    formUnavailable: "Форма плагіна недоступна. Щоб продовжити, натисни «Зупинити хід». ",
    browse: "Переглянь файли на studio, щоб указати наявну робочу копію.",
    cloning: "Клонування на studio… Це може тривати якийсь час.",
    setUp: "Налаштувати acme-app на studio",
    lastSeen: "була в мережі 3 год тому",
    lastSeenDate: "була в мережі Dec 3",
    timeout: "30-секундний тайм-аут",
    arguments: "Ще 3 аргументи не показано",
    pushWeb: "Увімкни вебсповіщення вище, щоб отримувати оновлення.",
    pushDesktop: "Увімкни сповіщення на ПК вище, щоб отримувати оновлення.",
    disk: "Місце на диску: 12.3 ГБ вільно з 500 ГБ",
    activeTab: "Активніагенти, що зараз працюють",
    agentThreads: "Треди агентів2 працюють зараз",
    taskMissing: "Завдання T-12 не знайдено.",
    attachments: "Завдання T-12 створено, але 2 вкладення не вдалося завантажити.",
    attachment: "Завдання T-12 створено, але 1 вкладення не вдалося завантажити.",
    terminal: "Увійди в Claude Code у терміналі нижче.",
    signInHost: "Увійди на github.com, потім встав код, який там покажуть.",
    codeHost: "Введи цей код на github.com.",
    signInBrowser: "Увійди у браузері, потім встав код, який там покажуть.",
    codeBrowser: "Введи цей код у браузері.",
    alsoUsedBy: "Також використовується: Відкрити налаштування. Яка команда спрацює, залежить від контексту.",
    shortcutTaken: "Сполучення вже використовується: Відкрити налаштування. Замінити на: Новий тред?",
  },
  es: {
    openLink: "¿Abrir este enlace de vscode en la aplicación?",
    alwaysAllow: "Permitir siempre los enlaces de vscode para este sitio de BB en este dispositivo",
    controlling: "Claude Code está controlando esta pestaña",
    moveServer: "Tus hilos, ajustes y datos de plugins se trasladan a studio. Cuando termine, todas las máquinas y apps cambiarán, y la máquina servidor actual seguirá funcionando como una máquina normal.",
    newAddress: "Tras el traslado, las máquinas y apps usan esta dirección para llegar al servidor en studio.",
    archiveSize: "1.2 GB. bb cambia el nombre de la carpeta a una copia de seguridad junto a ella y nunca la combina.",
    pairing: "En la máquina servidor, ejecuta bb access pair, o abre Ajustes → Dispositivos en un dispositivo que ya haya iniciado sesión y luego introduce el código.",
    forwarded: "Se reenvía a otras máquinas con gh auth token --hostname github.com. La máquina principal usa su autenticación local de Git.",
    queue: "· 2 de bb",
    cli: "También desde la CLI: bb browser import-sources y bb browser import-cookies.",
    manifest: "Una URL https de manifiesto, git:<url>[@<ref>], o bien path:<directory> en la máquina del servidor de bb.",
    listedBy: "Publicado por Acme Plugins, un marketplace de terceros que BB no revisa.",
    listedByOfficial: "Publicado por Acme Plugins. BB no revisa sus plugins.",
    activateFailed: "bb no pudo activar Acme Tools. Restauró la versión 1.2.0 y sus datos.",
    updateTitle: "¿Actualizar Acme Tools a la versión 1.3.0?",
    keepUsing: "Sigue usando 1.2.0 y vuelve a comprobarlo cuando haya una versión compatible del plugin.",
    viewerFiles: "Abre en un visor propio del plugin los archivos.md, .txty los archivos llamadosREADME",
    fallback: "Se cambió de Opus 4 a Sonnet 4",
    tokens: "1,234 / 5,000 tokens",
    formCrashed: "El formulario del plugin falló. Pulsa «Cancelar» para continuar. ",
    formUnavailable: "El formulario del plugin no está disponible. Pulsa «Detener turno» para continuar. ",
    browse: "Explora los archivos de studio, para elegir una copia de trabajo que ya tengas.",
    cloning: "Clonando en studio… Esto puede tardar un poco.",
    setUp: "Configurar acme-app en studio",
    lastSeen: "última conexión hace 3 h",
    lastSeenDate: "última conexión Dec 3",
    timeout: "Tiempo de espera: 30s",
    arguments: "3 argumentos más no se muestran",
    pushWeb: "Activa las notificaciones web de arriba para recibir actualizaciones.",
    pushDesktop: "Activa las notificaciones de escritorio de arriba para recibir actualizaciones.",
    disk: "Espacio en disco: 12.3 GB libres de 500 GB",
    activeTab: "Activosagentes trabajando ahora",
    agentThreads: "Hilos de agentes2 trabajando ahora",
    taskMissing: "La tarea T-12 no se encontró.",
    attachments: "La tarea T-12 se creó, pero 2 archivos adjuntos no se pudieron subir.",
    attachment: "La tarea T-12 se creó, pero 1 archivo adjunto no se pudo subir.",
    terminal: "Inicia sesión en Claude Code en la terminal de abajo.",
    signInHost: "Inicia sesión en github.com. Luego, pega el código que te muestre.",
    codeHost: "Introduce este código en github.com.",
    signInBrowser: "Inicia sesión en tu navegador. Luego, pega el código que te muestre.",
    codeBrowser: "Introduce este código en tu navegador.",
    alsoUsedBy: "También lo usa: Abrir ajustes. El contexto determina qué comando se ejecuta.",
    shortcutTaken: "El atajo ya lo usa: Abrir ajustes. ¿Reemplazarlo por Nuevo hilo?",
  },
  "pt-BR": {
    openLink: "Abrir este link do vscode no aplicativo?",
    alwaysAllow: "Sempre permitir links do vscode para este site do BB neste dispositivo",
    controlling: "Claude Code está controlando esta aba",
    moveServer: "Suas conversas, ajustes e dados de plugins vão para studio. Quando terminar, todas as máquinas e apps passam a usá-la, e a máquina servidor atual continua funcionando como uma máquina comum.",
    newAddress: "Depois da mudança, máquinas e apps usam este endereço para alcançar o servidor em studio.",
    archiveSize: "1.2 GB. O bb renomeia a pasta para uma pasta de backup ao lado dela e nunca a mescla.",
    pairing: "Na máquina do servidor, execute bb access pair, ou abra Ajustes → Dispositivos em um dispositivo que já esteja conectado e digite o código.",
    forwarded: "Encaminhado para outras máquinas usando gh auth token --hostname github.com. A máquina principal usa sua autenticação local do Git.",
    queue: "· 2 do bb",
    cli: "Também pela CLI: bb browser import-sources e bb browser import-cookies.",
    manifest: "Uma URL https de manifesto, git:<url>[@<ref>], ou path:<directory> na máquina do servidor do bb.",
    listedBy: "Listado por Acme Plugins, um marketplace de terceiros que o BB não revisa.",
    listedByOfficial: "Listado por Acme Plugins. O BB não revisa os plugins dele.",
    activateFailed: "O bb não conseguiu ativar Acme Tools. Ele restaurou a versão 1.2.0 e os dados dela.",
    updateTitle: "Atualizar Acme Tools para a versão 1.3.0?",
    keepUsing: "Continue usando a versão 1.2.0 e verifique de novo quando houver uma versão compatível do plugin.",
    viewerFiles: "Abre num visualizador fornecido por um plugin os arquivos.md, .txte os arquivos chamadosREADME",
    fallback: "Trocado de Opus 4 para Sonnet 4",
    tokens: "1,234 / 5,000 tokens",
    formCrashed: "O formulário do plugin travou. Clique em “Cancelar” para continuar. ",
    formUnavailable: "O formulário do plugin está indisponível. Clique em “Parar turno” para continuar. ",
    browse: "Navegue pelos arquivos de studio, para apontar uma cópia local que você já tenha.",
    cloning: "Clonando em studio… Isso pode levar algum tempo.",
    setUp: "Configurar acme-app em studio",
    lastSeen: "última conexão há 3 h",
    lastSeenDate: "última conexão Dec 3",
    timeout: "Tempo limite: 30s",
    arguments: "3 argumentos a mais não mostrados",
    pushWeb: "Ative as notificações da web acima para receber atualizações.",
    pushDesktop: "Ative as notificações do desktop acima para receber atualizações.",
    disk: "Espaço em disco: 12.3 GB livres de 500 GB",
    activeTab: "Ativosagentes trabalhando agora",
    agentThreads: "Conversas de agentes2 trabalhando agora",
    taskMissing: "A tarefa T-12 não foi encontrada.",
    attachments: "A tarefa T-12 foi criada, mas 2 anexos não puderam ser enviados.",
    attachment: "A tarefa T-12 foi criada, mas 1 anexo não pôde ser enviado.",
    terminal: "Entre no Claude Code pelo terminal abaixo.",
    signInHost: "Entre em github.com, depois cole o código que aparecer.",
    codeHost: "Digite este código em github.com.",
    signInBrowser: "Entre no seu navegador, depois cole o código que aparecer.",
    codeBrowser: "Digite este código no seu navegador.",
    alsoUsedBy: "Também usado por: Abrir ajustes. O contexto determina qual comando é executado.",
    shortcutTaken: "Atalho já usado por: Abrir ajustes. Substituir por: Nova conversa?",
  },
  ja: {
    openLink: "この vscode リンクを開きますか？",
    alwaysAllow: "このデバイスのこの BB サイトでは常に vscode リンクを許可",
    controlling: "Claude Code がこのタブを操作しています",
    moveServer: "スレッド、設定、プラグインのデータの移行先： studio。完了するとすべてのマシンとアプリが切り替わり、現在のサーバーマシンは通常のマシンとして動作し続けます。",
    newAddress: "移行後、マシンとアプリはこのアドレスを使って次のマシン上のサーバーに接続します： studio。",
    archiveSize: "1.2 GB。bb はこのフォルダーの名前を変えて隣にバックアップフォルダーとして残し、統合はしません。",
    pairing: "サーバーマシンで次を実行： bb access pair、またはサインイン済みのデバイスで「設定 → デバイス」を開いてから、コードを入力してください。",
    forwarded: "次のコマンドでほかのマシンに転送：gh auth token --hostname github.com。プライマリマシンはローカルの Git 認証を使います。",
    queue: "· 2 （bb から）",
    cli: "CLI からも： bb browser import-sources と bb browser import-cookies。",
    manifest: "HTTPS のマニフェスト URL、 git:<url>[@<ref>]、または path:<directory> を指定します。パスは bb サーバーのマシン上のものです。",
    listedBy: "掲載者：Acme Plugins（BB が審査しないサードパーティのマーケットプレイス）",
    listedByOfficial: "掲載者：Acme Plugins。BB はこのマーケットプレイスのプラグインを審査しません。",
    activateFailed: "bb は次を有効化できませんでした： Acme Tools。1.2.0 とそのデータを復元しました。",
    updateTitle: " Acme Tools を次のバージョンに更新しますか： 1.3.0？",
    keepUsing: "バージョン 1.2.0 を使い続け、互換性のあるプラグインのバージョンが出たら再確認してください。",
    viewerFiles: "次のファイルを、プラグインが提供するビューアーで開きます：.md, .txtと、次の名前のファイル：README",
    fallback: "切り替え： Opus 4 → Sonnet 4",
    tokens: "1,234 / 5,000トークン ",
    formCrashed: "プラグインフォームがクラッシュしました。 続行するには「キャンセル」を押してください。 ",
    formUnavailable: "プラグインフォームは利用できません。 続行するには「ターンを停止」を押してください。 ",
    browse: "次のマシンのファイルを参照して、既存の作業コピーを指定します： studio。",
    cloning: "クローン先： studio… しばらくかかることがあります。",
    setUp: " acme-app を次のマシンでセットアップ： studio",
    lastSeen: "最終オンライン：3時間前",
    lastSeenDate: "最終オンライン：Dec 3",
    timeout: "タイムアウト 30秒",
    arguments: "非表示の引数：3個 ",
    pushWeb: "上の Web 通知を有効にすると、更新を受け取れます。 ",
    pushDesktop: " 上のデスクトップ通知を有効にすると、更新を受け取れます。 ",
    disk: "ディスク容量： 12.3 GB 空き / 500 GB",
    activeTab: "アクティブ作業中のエージェント",
    agentThreads: "エージェントのスレッド作業中：2件 ",
    taskMissing: "タスク T-12 が見つかりません。",
    attachments: "タスク T-12 は作成されましたが、添付ファイル 2件のアップロードに失敗しました。  ",
    attachment: "タスク T-12 は作成されましたが、添付ファイル 1件のアップロードに失敗しました。  ",
    terminal: " Claude Code に下のターミナルでサインインしてください。",
    signInHost: "次のサイトでサインインし、表示されたコードを貼り付けてください：  github.com。",
    codeHost: "このコードを次のサイトで入力してください：  github.com。",
    signInBrowser: "Sign in in your browser, then paste the code it shows you.",
    codeBrowser: "Enter this code in your browser.",
    alsoUsedBy: "次でも使用： 設定を開く。どのコマンドが実行されるかはコンテキストで決まります。",
    shortcutTaken: "このショートカットは次で使用中： 設定を開く。次のコマンドに置き換えますか： 新しいスレッド？",
  },
  ko: {
    openLink: "이 vscode 링크를 여시겠습니까?",
    alwaysAllow: "이 기기에서 이 BB 사이트의 vscode 링크를 항상 허용",
    controlling: "Claude Code 이 탭을 제어하는 중",
    moveServer: "스레드, 설정, 플러그인 데이터가 studio(으)로 이전됩니다. 완료되면 모든 머신과 앱이 전환되고, 현재 서버 머신은 일반 머신으로 계속 실행됩니다.",
    newAddress: "이전 후 머신과 앱은 이 주소로 studio의 서버에 접속합니다.",
    archiveSize: "1.2 GB. bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다.",
    pairing: "서버 머신에서 bb access pair을(를) 실행하거나, 이미 로그인한 기기에서 설정 → 기기를 연 다음 코드를 입력하세요.",
    forwarded: "다음 명령으로 다른 머신에 전달: gh auth token --hostname github.com. 기본 머신은 로컬 Git 인증을 사용합니다.",
    queue: "· 2 bb에서 보냄",
    cli: "CLI에서도 가능: bb browser import-sources 및 bb browser import-cookies.",
    manifest: "HTTPS 매니페스트 URL, git:<url>[@<ref>], 또는 path:<directory> (bb 서버 머신의 경로)",
    listedBy: "등록자: Acme Plugins(BB가 검토하지 않는 서드파티 마켓플레이스)",
    listedByOfficial: "등록자: Acme Plugins. BB는 이 마켓플레이스의 플러그인을 검토하지 않습니다.",
    activateFailed: "bb가 다음을 활성화하지 못했습니다: Acme Tools. 1.2.0 버전과 해당 데이터를 복원했습니다.",
    updateTitle: " Acme Tools  1.3.0(으)로 업데이트할까요?",
    keepUsing: " 1.2.0 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.",
    viewerFiles: "다음 파일을 플러그인이 제공하는 뷰어에서 엽니다:.md, .txt및 다음 이름의 파일:README",
    fallback: "전환: Opus 4 → Sonnet 4",
    tokens: "1,234 / 5,000 토큰",
    formCrashed: "플러그인 양식이 충돌했습니다. 계속하려면 “취소”를 누르세요. ",
    formUnavailable: "플러그인 양식을 사용할 수 없습니다. 계속하려면 “턴 중지”를 누르세요. ",
    browse: " studio의 파일을 찾아보고 이미 있는 작업 사본을 지정하세요.",
    cloning: " studio에 복제하는 중… 시간이 걸릴 수 있습니다.",
    setUp: "설정: acme-app → studio",
    lastSeen: "마지막 접속: 3시간 전",
    lastSeenDate: "마지막 접속: Dec 3",
    timeout: "제한 시간 30초",
    arguments: "인수 3개 더 표시 안 함 ",
    pushWeb: "위의 웹 알림을 켜면 업데이트를 받을 수 있습니다. ",
    pushDesktop: "위의 데스크톱 알림을 켜면 업데이트를 받을 수 있습니다. ",
    disk: "디스크 공간: 12.3 GB 사용 가능 / 500 GB",
    activeTab: "활성지금 작업 중인 에이전트",
    agentThreads: "에이전트 스레드2개 작업 중",
    taskMissing: "작업을 찾을 수 없습니다: T-12 ",
    attachments: "작업 T-12 생성 완료. 단, 첨부 파일 2개를 업로드하지 못했습니다. ",
    attachment: "작업 T-12 생성 완료. 단, 첨부 파일 1개를 업로드하지 못했습니다. ",
    terminal: "아래 터미널에서 다음에 로그인하세요: Claude Code ",
    signInHost: "  github.com에서 로그인한 다음 표시되는 코드를 붙여넣으세요.",
    codeHost: "이 코드를  github.com에서 입력하세요.",
    signInBrowser: "Sign in in your browser, then paste the code it shows you.",
    codeBrowser: "Enter this code in your browser.",
    alsoUsedBy: "다음에서도 사용: 설정 열기. 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다.",
    shortcutTaken: "이미 사용 중인 단축키: 설정 열기. 다음으로 바꿀까요: 새 스레드?",
  },
  "zh-CN": {
    openLink: "打开此 vscode 链接？",
    alwaysAllow: "在此设备上始终允许此 BB 站点的 vscode 链接",
    controlling: "Claude Code 正在控制此标签页",
    moveServer: "你的对话、设置和插件数据将迁移到 studio。完成后，所有机器和应用都会切换过去，当前的服务器机器会作为普通机器继续运行。",
    newAddress: "迁移后，机器和应用将通过此地址访问位于 studio 上的服务器。",
    archiveSize: "1.2 GB。bb 会将它重命名为旁边的备份文件夹，绝不会合并。",
    pairing: "在服务器机器上运行 bb access pair，或在已登录的设备上打开“设置 → 设备”，然后输入代码。",
    forwarded: "通过以下命令转发到其他机器：gh auth token --hostname github.com。主机器使用其本地 Git 身份验证。",
    queue: "· 2 条来自 bb",
    cli: "也可通过 CLI： bb browser import-sources 和 bb browser import-cookies。",
    manifest: "HTTPS 清单 URL、 git:<url>[@<ref>]，或 path:<directory> 指向 bb 服务器所在机器上的目录。",
    listedBy: "上架者：Acme Plugins（BB 不审核的第三方市场）",
    listedByOfficial: "上架者：Acme Plugins。BB 不审核其插件。",
    activateFailed: "bb 无法激活 Acme Tools。已恢复 1.2.0 及其数据。",
    updateTitle: "将 Acme Tools 更新到 1.3.0？",
    keepUsing: "继续使用 1.2.0 并在有兼容的插件版本时再次检查。",
    viewerFiles: "在插件提供的查看器中打开以下文件：.md, .txt以及以下名称的文件：README",
    fallback: "已从 Opus 4 切换到 Sonnet 4",
    tokens: "1,234 / 5,000 个 token",
    formCrashed: "插件表单崩溃了。 点击“取消”以继续。 ",
    formUnavailable: "插件表单不可用。 点击“停止轮次”以继续。 ",
    browse: "浏览以下机器上的文件，并指定已有的工作副本： studio。",
    cloning: "正在克隆到 studio…可能需要一些时间。",
    setUp: "设置 acme-app 于 studio",
    lastSeen: "上次在线：3 小时前",
    lastSeenDate: "上次在线：Dec 3",
    timeout: "超时 30 秒",
    arguments: "另有 3 个参数未显示 ",
    pushWeb: " 启用上方的网页通知以接收更新。 ",
    pushDesktop: " 启用上方的桌面端通知以接收更新。 ",
    disk: "磁盘空间： 12.3 GB 可用，共 500 GB",
    activeTab: "活跃正在工作的智能体",
    agentThreads: "智能体对话2 个正在工作",
    taskMissing: "任务 T-12 未找到。",
    attachments: "任务 T-12 已创建，但有 2 个附件上传失败。 ",
    attachment: "任务 T-12 已创建，但有 1 个附件上传失败。 ",
    terminal: "在下方终端中登录 Claude Code ",
    signInHost: "请在以下网站登录，然后粘贴其显示的代码：  github.com。",
    codeHost: "请在以下网站输入此代码：  github.com。",
    signInBrowser: "Sign in in your browser, then paste the code it shows you.",
    codeBrowser: "Enter this code in your browser.",
    alsoUsedBy: "也被以下命令使用： 打开设置。具体运行哪个命令取决于上下文。",
    shortcutTaken: "快捷键已被以下命令使用： 打开设置。是否替换为： 新对话？",
  },
  "zh-TW": {
    openLink: "開啟此 vscode 連結？",
    alwaysAllow: "在此裝置上一律允許此 BB 網站的 vscode 連結",
    controlling: "Claude Code 正在控制此分頁",
    moveServer: "你的對話、設定和外掛資料將遷移到 studio。完成後，所有機器和應用程式都會切換過去，目前的伺服器機器會作為一般機器繼續執行。",
    newAddress: "遷移後，機器和應用程式將透過此位址連線到位於 studio 上的伺服器。",
    archiveSize: "1.2 GB。bb 會將它重新命名為旁邊的備份資料夾，絕不會合併。",
    pairing: "在伺服器機器上執行 bb access pair，或在已登入的裝置上開啟「設定 → 裝置」，然後輸入代碼。",
    forwarded: "透過以下命令轉送到其他機器：gh auth token --hostname github.com。主要機器使用其本機 Git 驗證。",
    queue: "· 2 則來自 bb",
    cli: "也可透過 CLI： bb browser import-sources 和 bb browser import-cookies。",
    manifest: "HTTPS 資訊清單 URL、 git:<url>[@<ref>]，或 path:<directory> 指向 bb 伺服器所在機器上的目錄。",
    listedBy: "上架者：Acme Plugins（BB 不審核的第三方市集）",
    listedByOfficial: "上架者：Acme Plugins。BB 不審核其外掛。",
    activateFailed: "bb 無法啟用 Acme Tools。已還原 1.2.0 及其資料。",
    updateTitle: "將 Acme Tools 更新到 1.3.0？",
    keepUsing: "繼續使用 1.2.0 並在有相容的外掛版本時再次檢查。",
    viewerFiles: "在外掛提供的檢視器中開啟以下檔案：.md, .txt以及以下名稱的檔案：README",
    fallback: "已從 Opus 4 切換到 Sonnet 4",
    tokens: "1,234 / 5,000 個 token",
    formCrashed: "外掛表單當掉了。 點選「取消」以繼續。 ",
    formUnavailable: "外掛表單無法使用。 點選「停止回合」以繼續。 ",
    browse: "瀏覽以下機器上的檔案，並指定已有的工作副本： studio。",
    cloning: "正在 clone 到 studio…可能需要一些時間。",
    setUp: "設定 acme-app 於 studio",
    lastSeen: "上次上線：3 小時前",
    lastSeenDate: "上次上線：Dec 3",
    timeout: "逾時 30 秒",
    arguments: "另有 3 個參數未顯示 ",
    pushWeb: " 啟用上方的網頁通知以接收更新。 ",
    pushDesktop: " 啟用上方的電腦通知以接收更新。 ",
    disk: "磁碟空間： 12.3 GB 可用，共 500 GB",
    activeTab: "使用中正在工作的代理程式",
    agentThreads: "代理程式對話2 個正在工作",
    taskMissing: "任務 T-12 找不到。",
    attachments: "任務 T-12 已建立，但有 2 個附件上傳失敗。 ",
    attachment: "任務 T-12 已建立，但有 1 個附件上傳失敗。 ",
    terminal: "在下方終端機中登入 Claude Code ",
    signInHost: "請在以下網站登入，然後貼上它顯示的代碼：  github.com。",
    codeHost: "請在以下網站輸入此代碼：  github.com。",
    signInBrowser: "Sign in in your browser, then paste the code it shows you.",
    codeBrowser: "Enter this code in your browser.",
    alsoUsedBy: "也被以下命令使用： 開啟設定。實際執行哪個命令取決於上下文。",
    shortcutTaken: "快速鍵已被以下命令使用： 開啟設定。是否取代為： 新對話？",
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

/** The pieces that only a context entry translates beside their line: alone they stay English. */
const ALONE = ["in", "your browser", ", then paste the code it shows you.", ". Context determines which command runs.", ". Replace it with"];

describe.each(REGISTRY)("lines split by a value in %s (#474)", (locale) => {
  it.each(Object.keys(MARKUP) as LineId[])("reads %s in one language, and in English again when turned off", (id) => {
    start(locale, MARKUP[id]!.html);
    expect(text(id)).toBe(SHOWN[locale][id]);
    translator!.stop();
    translator = null;
    expect(text(id)).toBe(MARKUP[id]!.english);
  });

  it("reads every line on one page as it reads alone", () => {
    start(locale, (Object.keys(MARKUP) as LineId[]).map((id) => `<div>${MARKUP[id]!.html}</div>`).join(""));
    for (const id of Object.keys(MARKUP) as LineId[]) expect(text(id), id).toBe(SHOWN[locale][id]);
  });

  it("keeps the pieces of the context entries English alone, and the leads' own translation elsewhere", () => {
    const dictionary = dictionaryFor(locale);
    const templates = patternsFor(locale);
    for (const piece of ALONE) expect(translateValue(dictionary, piece, templates) ?? null, piece).toBeNull();
    start(
      locale,
      ALONE.map((piece, index) => `<div><p id="alone-${index}">${piece}</p></div>`).join("") +
        `<div><button id="sign-in" type="button">Sign in</button></div>`,
    );
    ALONE.forEach((piece, index) => expect(text(`alone-${index}`)).toBe(piece));
    expect(text("sign-in")).toBe(translateValue(dictionary, "Sign in", templates));
  });
});
