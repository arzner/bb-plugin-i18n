// @vitest-environment jsdom
/**
 * #479 on bb 0.52.0's markup (ToolsView `lc`, `sc`), in every language: a
 * plugin's update that bb blocks. One paragraph holds bb's reason, a space,
 * the installed version and bb's " remains installed. Keep using it …", a
 * fragment of dict/exclude.json. The reason is the server's
 * (`evaluateCompatibility`, capitalized and closed with a dot by bb's
 * `ac`): the plugin's engines.bb or engines.bbPluginSdk that this bb does
 * not meet, or declares invalid, or, with no reason, "<version> isn’t
 * compatible with this bb.". A row per shape reads the paragraph whole,
 * the versions as written; a reason no row knows leaves it English whole.
 * The range upgrade's line with a reason ("<reason> <version> remains
 * installed.", one text) reads by templates. No template reads a reason
 * alone: in the paragraph it would read where its row does not ("Requires
 * bb  >=0.53.0, …", a range with a space at its edge), half translated;
 * the other reasons under "Other requirements" stay English, each a line of
 * its own.
 *
 * `<!---->` splits bb's text nodes as React renders them side by side; the
 * comments go before the translator starts.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const S = "<!---->";
const TAIL = " remains installed. Keep using it and check again when a compatible plugin version is available.";

/** The blocked update's status, as `lc` renders it: the reason, a space, the version and bb's tail, and the other reasons. */
const blocked = (id: string, reason: string, others: readonly string[] = []) =>
  `<div role="status" aria-label="Update blocked" class="flex min-w-0 items-start gap-2.5"><svg></svg><div class="min-w-0">` +
  `<p id="${id}" class="text-xs leading-relaxed text-muted-foreground">${reason}${S} ${S}1.2.0${S}${TAIL}</p>` +
  (others.length === 0
    ? ""
    : `<div class="mt-1.5"><details><summary>Other requirements</summary><ul id="${id}-others" class="space-y-1 text-foreground">${others
        .map((other) => `<li>${other}</li>`)
        .join("")}</ul></details></div>`) +
  `</div></div>`;

/** The range upgrade's status, as `sc` renders it: bb's line about the release, a space, the reason and the version in one text. */
const outside = (id: string, reason: string) =>
  `<div role="status" aria-label="Update outside the version range" class="flex min-w-0 items-start gap-2.5"><svg></svg>` +
  `<p id="${id}" class="min-w-0 text-xs leading-relaxed text-muted-foreground">2.0.0 is available outside the version range ^1.2.0 this plugin follows.${S} ${S}${reason} 1.2.0 remains installed.</p></div>`;

const BB = "Requires bb &gt;=0.53.0, running bb is 0.52.0.";
const SDK = "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.";
const BB_RANGE = 'Declares invalid engines.bb range "0.5x".';
const SDK_RANGE = 'Declares invalid engines.bbPluginSdk range "&gt;= 0.4 &lt; 0.6 x".';

/** Each line's markup, the line in the element `#<id>`, and its English. */
const MARKUP = {
  noReason: { html: blocked("noReason", "1.3.0 isn’t compatible with this bb."), english: `1.3.0 isn’t compatible with this bb. 1.2.0${TAIL}` },
  bb: { html: blocked("bb", BB), english: `Requires bb >=0.53.0, running bb is 0.52.0. 1.2.0${TAIL}` },
  sdk: { html: blocked("sdk", SDK), english: `Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8. 1.2.0${TAIL}` },
  bbRange: { html: blocked("bbRange", BB_RANGE), english: `Declares invalid engines.bb range "0.5x". 1.2.0${TAIL}` },
  sdkRange: { html: blocked("sdkRange", SDK_RANGE), english: `Declares invalid engines.bbPluginSdk range ">= 0.4 < 0.6 x". 1.2.0${TAIL}` },
  // Several reasons: the first in the paragraph, the others in the list,
  // each a line of its own that stays English: a template of a reason alone
  // would read it in the paragraph too where its row does not hold (#479).
  others: {
    html: blocked("both", BB, [SDK, BB_RANGE, SDK_RANGE]).replace('id="both-others"', 'id="others"'),
    english: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
  },
  outsideBb: { html: outside("outsideBb", BB), english: "2.0.0 is available outside the version range ^1.2.0 this plugin follows. Requires bb >=0.53.0, running bb is 0.52.0. 1.2.0 remains installed." },
  outsideSdk: { html: outside("outsideSdk", SDK), english: "2.0.0 is available outside the version range ^1.2.0 this plugin follows. Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8. 1.2.0 remains installed." },
  outsideBbRange: { html: outside("outsideBbRange", BB_RANGE), english: "2.0.0 is available outside the version range ^1.2.0 this plugin follows. Declares invalid engines.bb range \"0.5x\". 1.2.0 remains installed." },
  outsideSdkRange: { html: outside("outsideSdkRange", SDK_RANGE), english: "2.0.0 is available outside the version range ^1.2.0 this plugin follows. Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\". 1.2.0 remains installed." },
} as const;

type LineId = keyof typeof MARKUP;

/** Each line as it reads in each language, bb's versions as written. */
const SHOWN: Record<DictionaryLocale, Record<LineId, string>> = {
  ru: {
    noReason: "Версия 1.3.0 несовместима с этим bb. Версия 1.2.0 остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина.",
    bb: "Требуется bb >=0.53.0, запущен bb 0.52.0. Версия 1.2.0 остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина.",
    sdk: "Требуется SDK плагинов bb ^0.5.0, запущен SDK 0.4.8. Версия 1.2.0 остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина.",
    bbRange: "Указан недопустимый диапазон engines.bb \"0.5x\". Версия 1.2.0 остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина.",
    sdkRange: "Указан недопустимый диапазон engines.bbPluginSdk \">= 0.4 < 0.6 x\". Версия 1.2.0 остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина.",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "Версия 2.0.0 доступна вне диапазона ^1.2.0, которому следует этот плагин. Требуется bb >=0.53.0, запущен bb 0.52.0. Установленной остаётся версия 1.2.0.",
    outsideSdk: "Версия 2.0.0 доступна вне диапазона ^1.2.0, которому следует этот плагин. Требуется SDK плагинов bb ^0.5.0, запущен SDK 0.4.8. Установленной остаётся версия 1.2.0.",
    outsideBbRange: "Версия 2.0.0 доступна вне диапазона ^1.2.0, которому следует этот плагин. Указан недопустимый диапазон engines.bb \"0.5x\". Установленной остаётся версия 1.2.0.",
    outsideSdkRange: "Версия 2.0.0 доступна вне диапазона ^1.2.0, которому следует этот плагин. Указан недопустимый диапазон engines.bbPluginSdk \">= 0.4 < 0.6 x\". Установленной остаётся версия 1.2.0.",
  },
  de: {
    noReason: "1.3.0 ist nicht mit diesem bb kompatibel. 1.2.0 bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.",
    bb: "Benötigt bb >=0.53.0, aktuell läuft bb 0.52.0. 1.2.0 bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.",
    sdk: "Benötigt das bb-Plugin-SDK ^0.5.0, aktuell läuft das SDK 0.4.8. 1.2.0 bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.",
    bbRange: "Gibt einen ungültigen Bereich für engines.bb an: \"0.5x\". 1.2.0 bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.",
    sdkRange: "Gibt einen ungültigen Bereich für engines.bbPluginSdk an: \">= 0.4 < 0.6 x\". 1.2.0 bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 ist außerhalb des Versionsbereichs ^1.2.0 verfügbar, dem dieses Plugin folgt. Benötigt bb >=0.53.0, aktuell läuft bb 0.52.0. 1.2.0 bleibt installiert.",
    outsideSdk: "2.0.0 ist außerhalb des Versionsbereichs ^1.2.0 verfügbar, dem dieses Plugin folgt. Benötigt das bb-Plugin-SDK ^0.5.0, aktuell läuft das SDK 0.4.8. 1.2.0 bleibt installiert.",
    outsideBbRange: "2.0.0 ist außerhalb des Versionsbereichs ^1.2.0 verfügbar, dem dieses Plugin folgt. Gibt einen ungültigen Bereich für engines.bb an: \"0.5x\". 1.2.0 bleibt installiert.",
    outsideSdkRange: "2.0.0 ist außerhalb des Versionsbereichs ^1.2.0 verfügbar, dem dieses Plugin folgt. Gibt einen ungültigen Bereich für engines.bbPluginSdk an: \">= 0.4 < 0.6 x\". 1.2.0 bleibt installiert.",
  },
  uk: {
    noReason: "Версія 1.3.0 несумісна з цим bb. Версія 1.2.0 лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна.",
    bb: "Потрібен bb >=0.53.0, запущено bb 0.52.0. Версія 1.2.0 лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна.",
    sdk: "Потрібен SDK плагінів bb ^0.5.0, запущено SDK 0.4.8. Версія 1.2.0 лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна.",
    bbRange: "Вказано неприпустимий діапазон engines.bb \"0.5x\". Версія 1.2.0 лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна.",
    sdkRange: "Вказано неприпустимий діапазон engines.bbPluginSdk \">= 0.4 < 0.6 x\". Версія 1.2.0 лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна.",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "Версія 2.0.0 доступна поза діапазоном ^1.2.0, якого дотримується цей плагін. Потрібен bb >=0.53.0, запущено bb 0.52.0. Встановленою лишається версія 1.2.0.",
    outsideSdk: "Версія 2.0.0 доступна поза діапазоном ^1.2.0, якого дотримується цей плагін. Потрібен SDK плагінів bb ^0.5.0, запущено SDK 0.4.8. Встановленою лишається версія 1.2.0.",
    outsideBbRange: "Версія 2.0.0 доступна поза діапазоном ^1.2.0, якого дотримується цей плагін. Вказано неприпустимий діапазон engines.bb \"0.5x\". Встановленою лишається версія 1.2.0.",
    outsideSdkRange: "Версія 2.0.0 доступна поза діапазоном ^1.2.0, якого дотримується цей плагін. Вказано неприпустимий діапазон engines.bbPluginSdk \">= 0.4 < 0.6 x\". Встановленою лишається версія 1.2.0.",
  },
  es: {
    noReason: "1.3.0 no es compatible con este bb. La versión 1.2.0 se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin.",
    bb: "Requiere bb >=0.53.0; el bb en ejecución es 0.52.0. La versión 1.2.0 se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin.",
    sdk: "Requiere el SDK de plugins de bb ^0.5.0; el SDK en ejecución es 0.4.8. La versión 1.2.0 se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin.",
    bbRange: "Declara un rango de engines.bb no válido: \"0.5x\". La versión 1.2.0 se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin.",
    sdkRange: "Declara un rango de engines.bbPluginSdk no válido: \">= 0.4 < 0.6 x\". La versión 1.2.0 se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin.",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 está disponible fuera del rango de versiones ^1.2.0 que sigue este plugin. Requiere bb >=0.53.0; el bb en ejecución es 0.52.0. Se mantiene instalada la versión 1.2.0.",
    outsideSdk: "2.0.0 está disponible fuera del rango de versiones ^1.2.0 que sigue este plugin. Requiere el SDK de plugins de bb ^0.5.0; el SDK en ejecución es 0.4.8. Se mantiene instalada la versión 1.2.0.",
    outsideBbRange: "2.0.0 está disponible fuera del rango de versiones ^1.2.0 que sigue este plugin. Declara un rango de engines.bb no válido: \"0.5x\". Se mantiene instalada la versión 1.2.0.",
    outsideSdkRange: "2.0.0 está disponible fuera del rango de versiones ^1.2.0 que sigue este plugin. Declara un rango de engines.bbPluginSdk no válido: \">= 0.4 < 0.6 x\". Se mantiene instalada la versión 1.2.0.",
  },
  "pt-BR": {
    noReason: "1.3.0 não é compatível com este bb. A versão 1.2.0 continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin.",
    bb: "Requer o bb >=0.53.0; o bb em execução é 0.52.0. A versão 1.2.0 continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin.",
    sdk: "Requer o SDK de plugins do bb ^0.5.0; o SDK em execução é 0.4.8. A versão 1.2.0 continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin.",
    bbRange: "Declara uma faixa de engines.bb inválida: \"0.5x\". A versão 1.2.0 continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin.",
    sdkRange: "Declara uma faixa de engines.bbPluginSdk inválida: \">= 0.4 < 0.6 x\". A versão 1.2.0 continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin.",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 está disponível fora da faixa de versões ^1.2.0 que este plugin segue. Requer o bb >=0.53.0; o bb em execução é 0.52.0. A versão 1.2.0 continua instalada.",
    outsideSdk: "2.0.0 está disponível fora da faixa de versões ^1.2.0 que este plugin segue. Requer o SDK de plugins do bb ^0.5.0; o SDK em execução é 0.4.8. A versão 1.2.0 continua instalada.",
    outsideBbRange: "2.0.0 está disponível fora da faixa de versões ^1.2.0 que este plugin segue. Declara uma faixa de engines.bb inválida: \"0.5x\". A versão 1.2.0 continua instalada.",
    outsideSdkRange: "2.0.0 está disponível fora da faixa de versões ^1.2.0 que este plugin segue. Declara uma faixa de engines.bbPluginSdk inválida: \">= 0.4 < 0.6 x\". A versão 1.2.0 continua instalada.",
  },
  ja: {
    noReason: "1.3.0 はこの bb と互換性がありません。1.2.0 がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。",
    bb: "bb >=0.53.0 が必要です。実行中の bb は 0.52.0 です。1.2.0 がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。",
    sdk: "bb プラグイン SDK ^0.5.0 が必要です。実行中の SDK は 0.4.8 です。1.2.0 がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。",
    bbRange: "無効な engines.bb の範囲 \"0.5x\" が宣言されています。1.2.0 がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。",
    sdkRange: "無効な engines.bbPluginSdk の範囲 \">= 0.4 < 0.6 x\" が宣言されています。1.2.0 がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 は、このプラグインが従うバージョン範囲 ^1.2.0 の外で利用できます。 bb >=0.53.0 が必要です。実行中の bb は 0.52.0 です。1.2.0 がインストールされたままです。",
    outsideSdk: "2.0.0 は、このプラグインが従うバージョン範囲 ^1.2.0 の外で利用できます。 bb プラグイン SDK ^0.5.0 が必要です。実行中の SDK は 0.4.8 です。1.2.0 がインストールされたままです。",
    outsideBbRange: "2.0.0 は、このプラグインが従うバージョン範囲 ^1.2.0 の外で利用できます。 無効な engines.bb の範囲 \"0.5x\" が宣言されています。1.2.0 がインストールされたままです。",
    outsideSdkRange: "2.0.0 は、このプラグインが従うバージョン範囲 ^1.2.0 の外で利用できます。 無効な engines.bbPluginSdk の範囲 \">= 0.4 < 0.6 x\" が宣言されています。1.2.0 がインストールされたままです。",
  },
  ko: {
    noReason: "1.3.0 버전은 이 bb와 호환되지 않습니다. 1.2.0 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.",
    bb: "필요한 bb: >=0.53.0, 실행 중인 bb: 0.52.0. 1.2.0 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.",
    sdk: "필요한 bb 플러그인 SDK: ^0.5.0, 실행 중인 SDK: 0.4.8. 1.2.0 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.",
    bbRange: "잘못된 engines.bb 범위를 선언했습니다: \"0.5x\". 1.2.0 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.",
    sdkRange: "잘못된 engines.bbPluginSdk 범위를 선언했습니다: \">= 0.4 < 0.6 x\". 1.2.0 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 버전을 이 플러그인이 따르는 버전 범위 ^1.2.0 밖에서 사용할 수 있습니다. 필요한 bb: >=0.53.0, 실행 중인 bb: 0.52.0. 1.2.0 버전이 설치된 상태로 유지됩니다.",
    outsideSdk: "2.0.0 버전을 이 플러그인이 따르는 버전 범위 ^1.2.0 밖에서 사용할 수 있습니다. 필요한 bb 플러그인 SDK: ^0.5.0, 실행 중인 SDK: 0.4.8. 1.2.0 버전이 설치된 상태로 유지됩니다.",
    outsideBbRange: "2.0.0 버전을 이 플러그인이 따르는 버전 범위 ^1.2.0 밖에서 사용할 수 있습니다. 잘못된 engines.bb 범위를 선언했습니다: \"0.5x\". 1.2.0 버전이 설치된 상태로 유지됩니다.",
    outsideSdkRange: "2.0.0 버전을 이 플러그인이 따르는 버전 범위 ^1.2.0 밖에서 사용할 수 있습니다. 잘못된 engines.bbPluginSdk 범위를 선언했습니다: \">= 0.4 < 0.6 x\". 1.2.0 버전이 설치된 상태로 유지됩니다.",
  },
  "zh-CN": {
    noReason: "1.3.0 与此 bb 不兼容。1.2.0 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。",
    bb: "需要 bb >=0.53.0，当前运行的 bb 为 0.52.0。1.2.0 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。",
    sdk: "需要 bb 插件 SDK ^0.5.0，当前运行的 SDK 为 0.4.8。1.2.0 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。",
    bbRange: "声明了无效的 engines.bb 范围 \"0.5x\"。1.2.0 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。",
    sdkRange: "声明了无效的 engines.bbPluginSdk 范围 \">= 0.4 < 0.6 x\"。1.2.0 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 可用，但不在此插件遵循的版本范围 ^1.2.0 内。 需要 bb >=0.53.0，当前运行的 bb 为 0.52.0。1.2.0 仍保持安装。",
    outsideSdk: "2.0.0 可用，但不在此插件遵循的版本范围 ^1.2.0 内。 需要 bb 插件 SDK ^0.5.0，当前运行的 SDK 为 0.4.8。1.2.0 仍保持安装。",
    outsideBbRange: "2.0.0 可用，但不在此插件遵循的版本范围 ^1.2.0 内。 声明了无效的 engines.bb 范围 \"0.5x\"。1.2.0 仍保持安装。",
    outsideSdkRange: "2.0.0 可用，但不在此插件遵循的版本范围 ^1.2.0 内。 声明了无效的 engines.bbPluginSdk 范围 \">= 0.4 < 0.6 x\"。1.2.0 仍保持安装。",
  },
  "zh-TW": {
    noReason: "1.3.0 與此 bb 不相容。1.2.0 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。",
    bb: "需要 bb >=0.53.0，目前執行的 bb 為 0.52.0。1.2.0 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。",
    sdk: "需要 bb 外掛 SDK ^0.5.0，目前執行的 SDK 為 0.4.8。1.2.0 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。",
    bbRange: "宣告了無效的 engines.bb 範圍 \"0.5x\"。1.2.0 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。",
    sdkRange: "宣告了無效的 engines.bbPluginSdk 範圍 \">= 0.4 < 0.6 x\"。1.2.0 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。",
    others: "Requires bb plugin SDK ^0.5.0, running SDK is 0.4.8.Declares invalid engines.bb range \"0.5x\".Declares invalid engines.bbPluginSdk range \">= 0.4 < 0.6 x\".",
    outsideBb: "2.0.0 可用，但不在此外掛遵循的版本範圍 ^1.2.0 內。 需要 bb >=0.53.0，目前執行的 bb 為 0.52.0。1.2.0 仍維持安裝。",
    outsideSdk: "2.0.0 可用，但不在此外掛遵循的版本範圍 ^1.2.0 內。 需要 bb 外掛 SDK ^0.5.0，目前執行的 SDK 為 0.4.8。1.2.0 仍維持安裝。",
    outsideBbRange: "2.0.0 可用，但不在此外掛遵循的版本範圍 ^1.2.0 內。 宣告了無效的 engines.bb 範圍 \"0.5x\"。1.2.0 仍維持安裝。",
    outsideSdkRange: "2.0.0 可用，但不在此外掛遵循的版本範圍 ^1.2.0 內。 宣告了無效的 engines.bbPluginSdk 範圍 \">= 0.4 < 0.6 x\"。1.2.0 仍維持安裝。",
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
const IDS = Object.keys(MARKUP) as LineId[];

describe.each(REGISTRY)("a blocked plugin update in %s (#479)", (locale) => {
  it.each(IDS)("reads %s in one language, and in English again when turned off", (id) => {
    start(locale, MARKUP[id].html);
    expect(text(id)).toBe(SHOWN[locale][id]);
    translator!.stop();
    translator = null;
    expect(text(id)).toBe(MARKUP[id].english);
  });

  it("reads every line on one page as it reads alone", () => {
    start(locale, IDS.map((id) => `<div>${MARKUP[id].html}</div>`).join(""));
    for (const id of IDS) expect(text(id), id).toBe(SHOWN[locale][id]);
  });

  it("keeps a paragraph whose reason no row knows English whole", () => {
    for (const reason of [
      "Requires Node.js 22, running Node.js 20.",
      'Declares invalid engines.node range "x".',
      "Needs a newer runtime.",
      // A range with a space at its edge, as the server writes it: no row's
      // name takes the double space.
      "Requires bb  >=0.53.0, running bb is 0.52.0.",
      "Requires bb plugin SDK ^0.5.0 , running SDK is 0.4.8.",
    ]) {
      start(locale, blocked("unknown", reason));
      expect(text("unknown"), reason).toBe(`${reason} 1.2.0${TAIL}`);
    }
  });
});
