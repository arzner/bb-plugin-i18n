/**
 * Texts of the plugin's own interface (its settings section and toasts).
 *
 * They are not looked up in the bb dictionaries: they contain numbers and
 * names, and an exact-match dictionary cannot hold those. English is used when
 * translation is off, so the section always speaks the language bb is shown in.
 */

import type { Locale } from "./locale.js";
import { pluralize } from "./plural.js";

export type UiLocale = Locale | "en";

export interface Messages {
  /**
   * The word "Language" in this language. It names the settings section as
   * "<word> · Language"; a new language only needs this word.
   */
  languageWord: string;
  languageLabel: string;
  auto: string;
  off: string;
  autoResolvesTo: (language: string) => string;
  autoFallsBack: string;
  dictionarySize: (count: number) => string;
  translatedNow: (labels: number, hints: number) => string;
  /** Punctuation of the status line "<language>: <size>, <translated now>". */
  colon: string;
  comma: string;
  /** Space between a sentence and the command after it; none after a full-width colon. */
  codeGap: string;
  scopeNote: string;
  languageSet: (language: string) => string;
  translationOff: string;
  missingButton: string;
  clearButton: string;
  cleared: (count: number) => string;
  collectingOff: string;
  nothingCollected: string;
  /** The version line: "<version> · <available> · <action>". */
  version: (version: string) => string;
  /** Separator of the version line's parts. */
  separator: string;
  updateAvailable: (version: string) => string;
  /** A release only outside the saved range; bb offers it, this section does not. */
  updateOutsideRange: (version: string) => string;
  updateButton: string;
  updating: string;
  updateFailed: (error: string) => string;
  /** bb rolled the update back; `detail` is bb's reason (English), if any. */
  updateRolledBack: (detail?: string) => string;
  /** Link to bb's Settings → Updates, named as bb's sidebar names it. */
  updatesLink: string;
  /** The step before bb's update starts, as bb's own update asks. */
  confirmUpdate: (version: string) => string;
  notNow: string;
  /** bb stopped answering about a running update. */
  updateLost: string;
}

const en: Messages = {
  languageWord: "Language",
  languageLabel: "Interface language",
  auto: "Automatic",
  off: "English (original)",
  autoResolvesTo: (language) => `Automatic: your browser language is ${language}.`,
  autoFallsBack:
    "Automatic: your browser language has no dictionary yet, so bb stays in English.",
  dictionarySize: (count) =>
    `${pluralize("en", count, { one: "string", other: "strings" })} in the dictionary`,
  translatedNow: (labels, hints) =>
    `translated right now: ${pluralize("en", labels, { one: "label", other: "labels" })} ` +
    `and ${pluralize("en", hints, { one: "hint", other: "hints" })}`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "Only bb's own labels are translated. Messages, code, diffs and input fields are never touched.",
  languageSet: (language) => `Interface language: ${language}`,
  translationOff: "Interface in English",
  missingButton: "Untranslated strings",
  clearButton: "Clear",
  cleared: (count) =>
    `Cleared ${pluralize("en", count, { one: "string", other: "strings" })}`,
  collectingOff: "Collecting untranslated strings is off. Turn it on:",
  nothingCollected: "Nothing collected yet.",
  version: (version) => `Version ${version}`,
  separator: " · ",
  updateAvailable: (version) => `${version} available`,
  updateOutsideRange: (version) => `${version} available outside the version range`,
  updateButton: "Update",
  updating: "Updating…",
  updateFailed: (error) => `Update failed: ${error}`,
  updateRolledBack: (detail) =>
    `The update was rolled back; this version keeps running.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "Settings → Updates",
  confirmUpdate: (version) => `Update to ${version}?`,
  notNow: "Not now",
  updateLost:
    "No answer from bb about the update; it may still be running. Reopen this page to see the result.",
};

const ru: Messages = {
  languageWord: "Язык",
  languageLabel: "Язык интерфейса",
  auto: "Автоматически",
  off: "English (оригинал)",
  autoResolvesTo: (language) => `Автоматически: язык браузера — ${language}.`,
  autoFallsBack:
    "Автоматически: для языка браузера словаря пока нет, поэтому bb остаётся на английском.",
  dictionarySize: (count) =>
    `в словаре ${pluralize("ru", count, { one: "строка", few: "строки", many: "строк", other: "строки" })}`,
  translatedNow: (labels, hints) =>
    `сейчас переведено ${pluralize("ru", labels, { one: "подпись", few: "подписи", many: "подписей", other: "подписи" })} ` +
    `и ${pluralize("ru", hints, { one: "подсказка", few: "подсказки", many: "подсказок", other: "подсказки" })}`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "Переводятся только подписи самого bb. Переписка, код, диффы и поля ввода не затрагиваются.",
  languageSet: (language) => `Язык интерфейса: ${language}`,
  translationOff: "Интерфейс на английском",
  missingButton: "Непереведённые строки",
  clearButton: "Очистить",
  cleared: (count) =>
    `Очищено: ${pluralize("ru", count, { one: "строка", few: "строки", many: "строк", other: "строки" })}`,
  collectingOff: "Сбор непереведённых строк выключен. Включить:",
  nothingCollected: "Пока ничего не собрано.",
  version: (version) => `Версия ${version}`,
  separator: " · ",
  updateAvailable: (version) => `доступна ${version}`,
  updateOutsideRange: (version) => `доступна ${version} вне диапазона версий`,
  updateButton: "Обновить",
  updating: "Обновление…",
  updateFailed: (error) => `Обновление не удалось: ${error}`,
  updateRolledBack: (detail) =>
    `Обновление откачено, работает прежняя версия.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "Настройки → Обновления",
  confirmUpdate: (version) => `Обновить до ${version}?`,
  notNow: "Не сейчас",
  updateLost:
    "bb не отвечает об обновлении; возможно, оно ещё идёт. Открой эту страницу снова, чтобы увидеть результат.",
};

const de: Messages = {
  languageWord: "Sprache",
  languageLabel: "Sprache der Oberfläche",
  auto: "Automatisch",
  off: "English (Original)",
  autoResolvesTo: (language) => `Automatisch: Die Browsersprache ist ${language}.`,
  autoFallsBack:
    "Automatisch: Für die Browsersprache gibt es noch kein Wörterbuch, daher bleibt bb auf Englisch.",
  dictionarySize: (count) =>
    `${pluralize("de", count, { one: "Eintrag", other: "Einträge" })} im Wörterbuch`,
  translatedNow: (labels, hints) =>
    `aktuell übersetzt: ${pluralize("de", labels, { one: "Beschriftung", other: "Beschriftungen" })} ` +
    `und ${pluralize("de", hints, { one: "Hinweis", other: "Hinweise" })}`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "Übersetzt werden nur die Beschriftungen von bb selbst. Nachrichten, Code, Diffs und Eingabefelder bleiben unverändert.",
  languageSet: (language) => `Sprache der Oberfläche: ${language}`,
  translationOff: "Oberfläche auf Englisch",
  missingButton: "Nicht übersetzte Texte",
  clearButton: "Leeren",
  cleared: (count) =>
    `Geleert: ${pluralize("de", count, { one: "Eintrag", other: "Einträge" })}`,
  collectingOff: "Das Sammeln nicht übersetzter Texte ist aus. Einschalten:",
  nothingCollected: "Noch nichts gesammelt.",
  version: (version) => `Version ${version}`,
  separator: " · ",
  updateAvailable: (version) => `${version} verfügbar`,
  updateOutsideRange: (version) => `${version} verfügbar, außerhalb des Versionsbereichs`,
  updateButton: "Aktualisieren",
  updating: "Wird aktualisiert…",
  updateFailed: (error) => `Update fehlgeschlagen: ${error}`,
  updateRolledBack: (detail) =>
    `Das Update wurde zurückgesetzt, die bisherige Version läuft weiter.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "Einstellungen → Updates",
  confirmUpdate: (version) => `Auf ${version} aktualisieren?`,
  notNow: "Nicht jetzt",
  updateLost:
    "bb meldet nichts mehr zum Update; es läuft vielleicht noch. Öffne diese Seite erneut, um das Ergebnis zu sehen.",
};

/**
 * Chinese puts a half-width space between Han characters and Latin text or
 * digits ("浏览器语言为 Deutsch"), none before Han text ("为简体中文").
 */
function zhGap(text: string): string {
  return /^[A-Za-z0-9]/.test(text) ? ` ${text}` : text;
}

const zhCN: Messages = {
  languageWord: "语言",
  languageLabel: "界面语言",
  auto: "自动",
  off: "English（原文）",
  autoResolvesTo: (language) => `自动：浏览器语言为${zhGap(language)}。`,
  autoFallsBack: "自动：浏览器语言暂无词典，因此 bb 保持英文。",
  dictionarySize: (count) => `词典共 ${pluralize("zh-CN", count, { other: "条字符串" })}`,
  translatedNow: (labels, hints) =>
    `当前已翻译 ${pluralize("zh-CN", labels, { other: "个标签" })}和 ` +
    `${pluralize("zh-CN", hints, { other: "条提示" })}`,
  colon: "：",
  comma: "，",
  codeGap: "",
  scopeNote: "仅翻译 bb 自身的界面文字。消息、代码、差异和输入框不会被改动。",
  languageSet: (language) => `界面语言：${language}`,
  translationOff: "界面为英文",
  missingButton: "未翻译的字符串",
  clearButton: "清空",
  cleared: (count) => `已清空 ${pluralize("zh-CN", count, { other: "条字符串" })}`,
  collectingOff: "未开启未翻译字符串的收集。开启方法：",
  nothingCollected: "尚未收集到任何内容。",
  version: (version) => `版本 ${version}`,
  separator: " · ",
  updateAvailable: (version) => `可更新至 ${version}`,
  updateOutsideRange: (version) => `${version} 已发布，超出版本范围`,
  updateButton: "更新",
  updating: "正在更新…",
  updateFailed: (error) => `更新失败：${error}`,
  // No space after a full-width stop.
  updateRolledBack: (detail) => `更新已回滚，原版本继续运行。${detail ?? ""}`,
  updatesLink: "设置 → 更新",
  confirmUpdate: (version) => `更新至 ${version}？`,
  notNow: "暂不",
  updateLost: "bb 未返回更新状态，更新可能仍在进行。请重新打开此页面查看结果。",
};

/**
 * Japanese puts a half-width space around words in another script
 * ("ブラウザーの言語は Deutsch です"), none around Japanese text ("は日本語です")
 * and none between a number and its counter ("3836件").
 */
function jaGap(text: string): string {
  return /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text) ? text : ` ${text} `;
}

const ja: Messages = {
  languageWord: "言語",
  languageLabel: "表示言語",
  auto: "自動",
  off: "English（原文）",
  autoResolvesTo: (language) => `自動：ブラウザーの言語は${jaGap(language)}です。`,
  autoFallsBack: "自動：ブラウザーの言語の辞書はまだないため、bb は英語のままです。",
  dictionarySize: (count) => `辞書の文字列：${count}件`,
  translatedNow: (labels, hints) => `現在の翻訳：ラベル${labels}件、ヒント${hints}件`,
  colon: "：",
  comma: "、",
  codeGap: "",
  scopeNote:
    "翻訳されるのは bb 自体の表示テキストだけです。メッセージ、コード、差分、入力欄は変更されません。",
  languageSet: (language) => `表示言語：${language}`,
  translationOff: "表示は英語です",
  missingButton: "未翻訳の文字列",
  clearButton: "クリア",
  cleared: (count) => `${count}件の文字列をクリアしました`,
  collectingOff: "未翻訳の文字列の収集はオフです。オンにするには：",
  nothingCollected: "まだ何も収集されていません。",
  version: (version) => `バージョン ${version}`,
  separator: " · ",
  updateAvailable: (version) => `${version} が利用可能`,
  updateOutsideRange: (version) => `${version} が利用可能（バージョン範囲外）`,
  updateButton: "更新",
  updating: "更新しています…",
  updateFailed: (error) => `更新に失敗しました：${error}`,
  // No space after a full-width stop.
  updateRolledBack: (detail) =>
    `更新はロールバックされ、このバージョンが引き続き動作しています。${detail ?? ""}`,
  updatesLink: "設定 → アップデート",
  confirmUpdate: (version) => `${version} に更新しますか？`,
  notNow: "後で",
  updateLost:
    "更新について bb から応答がありません。まだ実行中の可能性があります。結果を確認するには、このページを開き直してください。",
};

const CATALOG: Readonly<Record<UiLocale, Messages>> = { en, ru, de, "zh-CN": zhCN, ja };

export function messagesFor(locale: Locale | null): Messages {
  return CATALOG[locale ?? "en"];
}

/**
 * The settings section title as registered with bb. The host renders it as a
 * plain string, so the translator replaces it with `sectionTitle(locale)`.
 */
export const SECTION_TITLE = "Language";

/**
 * The settings section title shown in `locale`: "<word> · Language". The
 * English word stays, so a user stuck in an unfamiliar language still finds
 * the section; English (or translation off) shows just "Language".
 */
export function sectionTitle(locale: Locale | null): string {
  const word = messagesFor(locale).languageWord;
  return word === SECTION_TITLE ? SECTION_TITLE : `${word} · ${SECTION_TITLE}`;
}
