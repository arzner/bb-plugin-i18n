/**
 * Texts of the plugin's own interface (its settings section and toasts).
 *
 * They are not looked up in the bb dictionaries: they contain numbers and
 * names, and an exact-match dictionary cannot hold those. English is used when
 * translation is off, so the section always speaks the language bb is shown in.
 */

import type { Locale } from "./locale.js";
import { pluralize } from "./plural.js";
import type { UserDictionaryProblem } from "./user-dictionary.js";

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
  /** The setting `collectMissing`, as bb's own form field names it. */
  collectLabel: string;
  /** What collecting gives, before the command that turns it on. */
  collectingOff: string;
  /** The setting could not be written. */
  collectFailed: (error: string) => string;
  nothingCollected: string;
  /** "<total> strings, most frequent first", or the first `shown` of them. */
  missingSummary: (shown: number, total: number) => string;
  copyJson: string;
  copied: (count: number) => string;
  copyFailed: string;
  /** The plugin server did not answer a read of the collection. */
  loadFailed: string;
  /** The plugin server did not confirm clearing. */
  clearFailed: string;
  /** Opens a prefilled GitHub issue. */
  reportIssue: string;
  /** Only the `count` most frequent strings fit into the issue link. */
  reportPartial: (count: number) => string;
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
  /** The user dictionary editor: the user's own translations. */
  ownLabel: string;
  ownHint: string;
  ownSave: string;
  ownSaved: string;
  /** How many of the user's entries the active language uses. */
  ownInUse: (count: number, language: string) => string;
  /** Language codes in the user dictionary that have no dictionary yet. */
  ownWaiting: (codes: string) => string;
  /** The stored text has problems, so none of it applies. */
  ownStoredIgnored: string;
  ownSaveFailed: (error: string) => string;
  /** The saved text changed elsewhere since the draft started. */
  ownConflict: string;
  ownDiscard: string;
  /**
   * bb's own form field of the setting `userDictionary`: its label is
   * `ownLabel`, this its description: a pointer to this plugin's settings
   * section, where the text is checked and saved safely. bb hides the form
   * where the section is shown (src/bb-settings-form.ts); the description
   * stays for `bb plugin config i18n` and a bb whose page differs. The
   * English one is the descriptor's.
   */
  ownSettingDescription: string;
  /**
   * bb's own form field of the setting `collectMissing`: its label is
   * `collectLabel`, this its description, a pointer to the settings section
   * (which shows the switch always and the list while a translated language
   * is chosen). The English one is the descriptor's.
   */
  collectSettingDescription: string;
  /** Problems of the user dictionary's text (see user-dictionary.ts). */
  problemSyntax: (detail: string) => string;
  problemTooLong: (max: number) => string;
  /** The text, or the value of `locale`, is not an object. */
  problemShape: (locale?: string) => string;
  problemLocale: (code: string) => string;
  problemKey: (locale: string) => string;
  problemValue: (locale: string, key: string) => string;
  problemDuplicate: (locale: string, key: string) => string;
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
  collectLabel: "Collect untranslated strings",
  collectingOff: "Turn it on and use bb: the labels the dictionary lacks show up here. From a terminal:",
  collectFailed: (error) => `Could not change the setting: ${error}`,
  nothingCollected: "Nothing collected yet.",
  missingSummary: (shown, total) =>
    shown < total
      ? `The ${shown} most frequent of ${pluralize("en", total, { one: "string", other: "strings" })}`
      : `${pluralize("en", total, { one: "string", other: "strings" })}, most frequent first`,
  copyJson: "Copy as JSON",
  copied: (count) =>
    `Copied ${pluralize("en", count, { one: "string", other: "strings" })} as JSON`,
  copyFailed: "Could not copy to the clipboard",
  loadFailed: "Could not read the collected strings: the plugin server did not answer",
  clearFailed: "Not cleared: the plugin server did not answer",
  reportIssue: "Report on GitHub",
  reportPartial: (count) =>
    `Only the most frequent fit into the GitHub link: ${pluralize("en", count, { one: "string", other: "strings" })}. Paste the copied JSON for the rest.`,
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
  ownLabel: "Your own translations",
  ownHint:
    "JSON by language code: English text → your translation. Your entries win over the dictionary; a translation equal to the English text keeps that label English. Applies right away.",
  ownSave: "Save",
  ownSaved: "Your translations are saved",
  ownInUse: (count, language) =>
    `In use (${language}): ${pluralize("en", count, { one: "entry", other: "entries" })}`,
  ownWaiting: (codes) => `No dictionary for ${codes} yet; those entries wait for it.`,
  ownStoredIgnored: "The saved translations have errors and are ignored until fixed.",
  ownSaveFailed: (error) => `Not saved: ${error}`,
  ownConflict:
    "The saved translations changed elsewhere meanwhile. Save again to replace them with yours, or Discard to see them.",
  ownDiscard: "Discard",
  ownSettingDescription:
    'Raw JSON, e.g. {"de": {"Settings": "Optionen"}}. Better edit it in the Language section of the plugin settings: it checks the JSON and warns when the saved text changed since you started editing.',
  collectSettingDescription:
    'Also in the Language section of the plugin settings, which lists the collected strings while a translated language is chosen. In a terminal: `bb i18n missing`.',
  problemSyntax: (detail) => `Not valid JSON: ${detail}`,
  problemTooLong: (max) => `Too long: at most ${max} characters.`,
  problemShape: (locale) =>
    locale === undefined
      ? `Expected an object such as {"de": {"Settings": "Optionen"}}.`
      : `${locale}: expected an object of "English text": "translation" pairs.`,
  problemLocale: (code) => `"${code}" is not a language code such as ru, de or zh-CN.`,
  problemKey: (locale) => `${locale}: an English text is empty.`,
  problemValue: (locale, key) =>
    `${locale} → "${key}": the translation must be a non-empty string.`,
  problemDuplicate: (locale, key) => `${locale} → "${key}" appears twice.`,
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
  collectLabel: "Собирать непереведённые строки",
  collectingOff: "Включи и пользуйся bb: подписи, которых нет в словаре, появятся здесь. Из терминала:",
  collectFailed: (error) => `Не удалось переключить: ${error}`,
  nothingCollected: "Пока ничего не собрано.",
  missingSummary: (shown, total) =>
    shown < total
      ? `${shown} самых частых из ${pluralize("ru", total, { one: "строки", few: "строк", many: "строк", other: "строки" })}`
      : `${pluralize("ru", total, { one: "строка", few: "строки", many: "строк", other: "строки" })}, сначала самые частые`,
  copyJson: "Копировать как JSON",
  copied: (count) =>
    `Скопировано как JSON: ${pluralize("ru", count, { one: "строка", few: "строки", many: "строк", other: "строки" })}`,
  copyFailed: "Не удалось скопировать в буфер обмена",
  loadFailed: "Не удалось прочитать собранные строки: сервер плагина не ответил",
  clearFailed: "Не очищено: сервер плагина не ответил",
  reportIssue: "Сообщить на GitHub",
  reportPartial: (count) =>
    `В ссылку на GitHub вошли только самые частые: ${pluralize("ru", count, { one: "строка", few: "строки", many: "строк", other: "строки" })}. Остальное вставь из скопированного JSON.`,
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
  ownLabel: "Свои переводы",
  ownHint:
    "JSON по кодам языков: английский текст → твой перевод. Твои записи важнее словаря; если перевод совпадает с английским текстом, подпись остаётся английской. Действует сразу.",
  ownSave: "Сохранить",
  ownSaved: "Свои переводы сохранены",
  ownInUse: (count, language) =>
    `Действуют (${language}): ${pluralize("ru", count, { one: "запись", few: "записи", many: "записей", other: "записи" })}`,
  ownWaiting: (codes) => `Для ${codes} словаря пока нет; эти записи подождут его.`,
  ownStoredIgnored: "В сохранённых переводах есть ошибки, поэтому они не применяются.",
  ownSaveFailed: (error) => `Не сохранено: ${error}`,
  ownConflict:
    "Сохранённые переводы тем временем изменились в другом месте. Сохрани ещё раз, чтобы заменить их своими, или нажми «Отменить», чтобы их увидеть.",
  ownDiscard: "Отменить",
  ownSettingDescription:
    'JSON как есть, например {"ru": {"Settings": "Опции"}}. Удобнее править в разделе «Язык · Language» настроек плагина: он проверяет JSON и предупреждает, если сохранённый текст изменился с начала правки.',
  collectSettingDescription:
    'Есть и в разделе «Язык · Language» настроек плагина; там же, пока выбран язык перевода, список собранных строк. В терминале: `bb i18n missing`.',
  problemSyntax: (detail) => `Это не JSON: ${detail}`,
  problemTooLong: (max) => `Слишком длинно: не больше ${max} символов.`,
  problemShape: (locale) =>
    locale === undefined
      ? `Нужен объект вида {"ru": {"Settings": "Настройки"}}.`
      : `${locale}: нужен объект из пар "английский текст": "перевод".`,
  problemLocale: (code) => `«${code}» — не код языка вроде ru, de или zh-CN.`,
  problemKey: (locale) => `${locale}: пустой английский текст.`,
  problemValue: (locale, key) =>
    `${locale} → «${key}»: перевод должен быть непустой строкой.`,
  problemDuplicate: (locale, key) => `${locale} → «${key}» встречается дважды.`,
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
  collectLabel: "Nicht übersetzte Texte sammeln",
  collectingOff: "Schalte es ein und nutze bb: Texte, die das Wörterbuch nicht kennt, erscheinen hier. Im Terminal:",
  collectFailed: (error) => `Einstellung nicht geändert: ${error}`,
  nothingCollected: "Noch nichts gesammelt.",
  missingSummary: (shown, total) =>
    shown < total
      ? `Die ${shown} häufigsten von ${pluralize("de", total, { one: "Eintrag", other: "Einträgen" })}`
      : `${pluralize("de", total, { one: "Eintrag", other: "Einträge" })}, häufigste zuerst`,
  copyJson: "Als JSON kopieren",
  copied: (count) =>
    `Als JSON kopiert: ${pluralize("de", count, { one: "Eintrag", other: "Einträge" })}`,
  copyFailed: "Kopieren in die Zwischenablage fehlgeschlagen",
  loadFailed: "Gesammelte Texte nicht gelesen: Der Plugin-Server hat nicht geantwortet",
  clearFailed: "Nicht geleert: Der Plugin-Server hat nicht geantwortet",
  reportIssue: "Auf GitHub melden",
  reportPartial: (count) =>
    `In den GitHub-Link passen nur die häufigsten: ${pluralize("de", count, { one: "Eintrag", other: "Einträge" })}. Füge den Rest aus dem kopierten JSON ein.`,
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
  ownLabel: "Eigene Übersetzungen",
  ownHint:
    "JSON nach Sprachcode: englischer Text → deine Übersetzung. Deine Einträge haben Vorrang vor dem Wörterbuch; ist die Übersetzung gleich dem englischen Text, bleibt die Beschriftung englisch. Wirkt sofort.",
  ownSave: "Speichern",
  ownSaved: "Eigene Übersetzungen gespeichert",
  ownInUse: (count, language) =>
    `Aktiv (${language}): ${pluralize("de", count, { one: "Eintrag", other: "Einträge" })}`,
  ownWaiting: (codes) =>
    `Für ${codes} gibt es noch kein Wörterbuch; diese Einträge warten darauf.`,
  ownStoredIgnored:
    "Die gespeicherten Übersetzungen enthalten Fehler und bleiben unwirksam, bis sie behoben sind.",
  ownSaveFailed: (error) => `Nicht gespeichert: ${error}`,
  ownConflict:
    "Die gespeicherten Übersetzungen wurden inzwischen anderswo geändert. Speichere erneut, um sie durch deine zu ersetzen, oder wähle „Verwerfen“, um sie zu sehen.",
  ownDiscard: "Verwerfen",
  ownSettingDescription:
    'Roh-JSON, z. B. {"de": {"Settings": "Optionen"}}. Bearbeite es besser im Abschnitt „Sprache · Language“ der Plugin-Einstellungen: Er prüft das JSON und warnt, wenn sich der gespeicherte Text seit Beginn der Bearbeitung geändert hat.',
  collectSettingDescription:
    'Auch im Abschnitt „Sprache · Language“ der Plugin-Einstellungen, der bei einer übersetzten Sprache die gesammelten Texte zeigt. Im Terminal: `bb i18n missing`.',
  problemSyntax: (detail) => `Kein gültiges JSON: ${detail}`,
  problemTooLong: (max) => `Zu lang: höchstens ${max} Zeichen.`,
  problemShape: (locale) =>
    locale === undefined
      ? `Erwartet wird ein Objekt wie {"de": {"Settings": "Optionen"}}.`
      : `${locale}: Erwartet wird ein Objekt aus Paaren "englischer Text": "Übersetzung".`,
  problemLocale: (code) => `„${code}“ ist kein Sprachcode wie ru, de oder zh-CN.`,
  problemKey: (locale) => `${locale}: Ein englischer Text ist leer.`,
  problemValue: (locale, key) =>
    `${locale} → „${key}“: Die Übersetzung muss ein nicht leerer Text sein.`,
  problemDuplicate: (locale, key) => `${locale} → „${key}“ kommt doppelt vor.`,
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
  collectLabel: "收集未翻译的字符串",
  collectingOff: "开启后照常使用 bb，词典中没有的标签会显示在这里。也可在终端中运行：",
  collectFailed: (error) => `无法更改设置：${error}`,
  nothingCollected: "尚未收集到任何内容。",
  missingSummary: (shown, total) =>
    shown < total
      ? `共 ${total} 条字符串，显示最常见的 ${shown} 条`
      : `共 ${total} 条字符串，最常见的在前`,
  copyJson: "复制为 JSON",
  copied: (count) => `已将 ${count} 条字符串复制为 JSON`,
  copyFailed: "无法复制到剪贴板",
  loadFailed: "无法读取已收集的字符串：插件服务器没有响应",
  clearFailed: "未清空：插件服务器没有响应",
  reportIssue: "在 GitHub 上报告",
  reportPartial: (count) => `GitHub 链接只容纳最常见的 ${count} 条，其余请粘贴复制的 JSON。`,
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
  ownLabel: "自定义翻译",
  ownHint:
    "按语言代码组织的 JSON：英文文本 → 你的译文。你的条目优先于词典；译文与英文文本相同时，该标签保持英文。立即生效。",
  ownSave: "保存",
  ownSaved: "自定义翻译已保存",
  ownInUse: (count, language) =>
    `已生效（${language}）：${pluralize("zh-CN", count, { other: "条" })}`,
  ownWaiting: (codes) => `${codes} 暂无词典，这些条目将在词典推出后生效。`,
  ownStoredIgnored: "已保存的翻译有错误，修正前不会生效。",
  ownSaveFailed: (error) => `未保存：${error}`,
  ownConflict: "已保存的翻译已在别处被修改。再次保存将用你的内容替换它们，或点击“放弃”查看它们。",
  ownDiscard: "放弃",
  ownSettingDescription:
    '原始 JSON，例如 {"zh-CN": {"Settings": "设定"}}。建议在插件设置的“语言 · Language”部分编辑：它会检查 JSON，并在开始编辑后已保存的文本发生变化时提醒你。',
  collectSettingDescription:
    '插件设置的“语言 · Language”部分也有此开关；选择翻译语言后，那里还会列出收集到的字符串。在终端中：`bb i18n missing`。',
  problemSyntax: (detail) => `不是有效的 JSON：${detail}`,
  problemTooLong: (max) => `太长：最多 ${max} 个字符。`,
  problemShape: (locale) =>
    locale === undefined
      ? `应为对象，例如 {"zh-CN": {"Settings": "设置"}}。`
      : `${locale}：应为由 "英文文本": "译文" 组成的对象。`,
  problemLocale: (code) => `"${code}" 不是语言代码（如 ru、de、zh-CN）。`,
  problemKey: (locale) => `${locale}：英文文本为空。`,
  problemValue: (locale, key) => `${locale} → "${key}"：译文必须是非空字符串。`,
  problemDuplicate: (locale, key) => `${locale} → "${key}" 出现了两次。`,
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
  collectLabel: "未翻訳の文字列を収集",
  collectingOff: "オンにして bb を使うと、辞書にないラベルがここに表示されます。ターミナルからは：",
  collectFailed: (error) => `設定を変更できませんでした：${error}`,
  nothingCollected: "まだ何も収集されていません。",
  missingSummary: (shown, total) =>
    shown < total ? `全${total}件のうち多い順に${shown}件` : `${total}件（多い順）`,
  copyJson: "JSON としてコピー",
  copied: (count) => `${count}件の文字列を JSON としてコピーしました`,
  copyFailed: "クリップボードにコピーできませんでした",
  loadFailed: "収集した文字列を読み込めませんでした：プラグインサーバーが応答しません",
  clearFailed: "クリアできませんでした：プラグインサーバーが応答しません",
  reportIssue: "GitHub で報告",
  reportPartial: (count) =>
    `GitHub のリンクに入るのは多い順に${count}件までです。残りはコピーした JSON を貼り付けてください。`,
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
  ownLabel: "独自の翻訳",
  ownHint:
    "言語コードごとの JSON：英語のテキスト → 独自の翻訳。独自の項目は辞書より優先されます。翻訳を英語のテキストと同じにすると、そのラベルは英語のままになります。すぐに反映されます。",
  ownSave: "保存",
  ownSaved: "独自の翻訳を保存しました",
  ownInUse: (count, language) => `適用中（${language}）：${count}件`,
  ownWaiting: (codes) => `${codes} の辞書はまだありません。これらの項目は辞書の追加後に適用されます。`,
  ownStoredIgnored: "保存された翻訳にエラーがあるため、修正されるまで適用されません。",
  ownSaveFailed: (error) => `保存されませんでした：${error}`,
  ownConflict:
    "保存された翻訳が他の場所で変更されました。もう一度保存すると独自の内容で置き換えます。「破棄」を押すと変更後の内容を表示します。",
  ownDiscard: "破棄",
  ownSettingDescription:
    '生の JSON。例：{"ja": {"Settings": "環境設定"}}。プラグイン設定の「言語 · Language」セクションで編集してください。JSON を検証し、編集を始めてから保存済みのテキストが変わった場合は警告します。',
  collectSettingDescription:
    'プラグイン設定の「言語 · Language」セクションにもあります。翻訳言語を選んでいる間は、収集した文字列もそこに表示されます。ターミナルでは `bb i18n missing`。',
  problemSyntax: (detail) => `有効な JSON ではありません：${detail}`,
  problemTooLong: (max) => `長すぎます：最大${max}文字です。`,
  problemShape: (locale) =>
    locale === undefined
      ? `{"ja": {"Settings": "設定"}} のようなオブジェクトが必要です。`
      : `${locale}：「"英語のテキスト": "翻訳"」の組からなるオブジェクトが必要です。`,
  problemLocale: (code) => `「${code}」は言語コード（ru、de、zh-CN など）ではありません。`,
  problemKey: (locale) => `${locale}：英語のテキストが空です。`,
  problemValue: (locale, key) => `${locale} → 「${key}」：翻訳は空でない文字列にしてください。`,
  problemDuplicate: (locale, key) => `${locale} → 「${key}」が重複しています。`,
};

const uk: Messages = {
  languageWord: "Мова",
  languageLabel: "Мова інтерфейсу",
  auto: "Автоматично",
  off: "English (оригінал)",
  autoResolvesTo: (language) => `Автоматично: мова браузера — ${language}.`,
  autoFallsBack:
    "Автоматично: для мови браузера словника ще немає, тому bb лишається англійською.",
  dictionarySize: (count) =>
    `у словнику ${pluralize("uk", count, { one: "рядок", few: "рядки", many: "рядків", other: "рядка" })}`,
  translatedNow: (labels, hints) =>
    `зараз перекладено ${pluralize("uk", labels, { one: "підпис", few: "підписи", many: "підписів", other: "підпису" })} ` +
    `і ${pluralize("uk", hints, { one: "підказку", few: "підказки", many: "підказок", other: "підказки" })}`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "Перекладаються лише підписи самого bb. Повідомлення, код, дифи й поля введення не змінюються.",
  languageSet: (language) => `Мова інтерфейсу: ${language}`,
  translationOff: "Інтерфейс англійською",
  missingButton: "Неперекладені рядки",
  clearButton: "Очистити",
  cleared: (count) =>
    `Очищено: ${pluralize("uk", count, { one: "рядок", few: "рядки", many: "рядків", other: "рядка" })}`,
  collectLabel: "Збирати неперекладені рядки",
  collectingOff: "Увімкни й користуйся bb: підписи, яких немає в словнику, з’являться тут. З термінала:",
  collectFailed: (error) => `Не вдалося перемкнути: ${error}`,
  nothingCollected: "Поки нічого не зібрано.",
  missingSummary: (shown, total) =>
    shown < total
      ? `${shown} найчастіших із ${pluralize("uk", total, { one: "рядка", few: "рядків", many: "рядків", other: "рядка" })}`
      : `${pluralize("uk", total, { one: "рядок", few: "рядки", many: "рядків", other: "рядка" })}, спершу найчастіші`,
  copyJson: "Копіювати як JSON",
  copied: (count) =>
    `Скопійовано як JSON: ${pluralize("uk", count, { one: "рядок", few: "рядки", many: "рядків", other: "рядка" })}`,
  copyFailed: "Не вдалося скопіювати в буфер обміну",
  loadFailed: "Не вдалося прочитати зібрані рядки: сервер плагіна не відповів",
  clearFailed: "Не очищено: сервер плагіна не відповів",
  reportIssue: "Повідомити на GitHub",
  reportPartial: (count) =>
    `У посилання на GitHub увійшли лише найчастіші: ${pluralize("uk", count, { one: "рядок", few: "рядки", many: "рядків", other: "рядка" })}. Решту встав зі скопійованого JSON.`,
  version: (version) => `Версія ${version}`,
  separator: " · ",
  updateAvailable: (version) => `доступна ${version}`,
  updateOutsideRange: (version) => `доступна ${version} поза діапазоном версій`,
  updateButton: "Оновити",
  updating: "Оновлення…",
  updateFailed: (error) => `Оновлення не вдалося: ${error}`,
  updateRolledBack: (detail) =>
    `Оновлення відкочено, працює попередня версія.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "Налаштування → Оновлення",
  confirmUpdate: (version) => `Оновити до ${version}?`,
  notNow: "Не зараз",
  updateLost:
    "bb не відповідає щодо оновлення; можливо, воно ще триває. Відкрий цю сторінку знову, щоб побачити результат.",
  ownLabel: "Власні переклади",
  ownHint:
    "JSON за кодами мов: англійський текст → твій переклад. Твої записи мають перевагу над словником; якщо переклад збігається з англійським текстом, підпис лишається англійською. Діє одразу.",
  ownSave: "Зберегти",
  ownSaved: "Власні переклади збережено",
  ownInUse: (count, language) =>
    `Діють (${language}): ${pluralize("uk", count, { one: "запис", few: "записи", many: "записів", other: "запису" })}`,
  ownWaiting: (codes) => `Для ${codes} словника ще немає; ці записи чекатимуть на нього.`,
  ownStoredIgnored: "У збережених перекладах є помилки, тому вони не застосовуються, доки їх не виправлено.",
  ownSaveFailed: (error) => `Не збережено: ${error}`,
  ownConflict:
    "Збережені переклади тим часом змінено деінде. Збережи ще раз, щоб замінити їх своїми, або натисни «Відкинути», щоб їх побачити.",
  ownDiscard: "Відкинути",
  ownSettingDescription:
    'Сирий JSON, наприклад {"uk": {"Settings": "Параметри"}}. Зручніше редагувати в розділі «Мова · Language» налаштувань плагіна: він перевіряє JSON і попереджає, якщо збережений текст змінився від початку редагування.',
  collectSettingDescription:
    'Є й у розділі «Мова · Language» налаштувань плагіна; там же, поки вибрано мову перекладу, список зібраних рядків. У терміналі: `bb i18n missing`.',
  problemSyntax: (detail) => `Це не JSON: ${detail}`,
  problemTooLong: (max) => `Задовго: не більше ${max} символів.`,
  problemShape: (locale) =>
    locale === undefined
      ? `Потрібен об’єкт на кшталт {"uk": {"Settings": "Налаштування"}}.`
      : `${locale}: потрібен об’єкт із пар "англійський текст": "переклад".`,
  problemLocale: (code) => `«${code}» — не код мови на кшталт ru, de чи zh-CN.`,
  problemKey: (locale) => `${locale}: порожній англійський текст.`,
  problemValue: (locale, key) =>
    `${locale} → «${key}»: переклад має бути непорожнім рядком.`,
  problemDuplicate: (locale, key) => `${locale} → «${key}» трапляється двічі.`,
};

const es: Messages = {
  languageWord: "Idioma",
  languageLabel: "Idioma de la interfaz",
  auto: "Automático",
  off: "English (original)",
  autoResolvesTo: (language) => `Automático: el idioma del navegador es ${language}.`,
  autoFallsBack:
    "Automático: el idioma del navegador aún no tiene diccionario, así que bb sigue en inglés.",
  dictionarySize: (count) =>
    `${pluralize("es", count, { one: "cadena", other: "cadenas" })} en el diccionario`,
  translatedNow: (labels, hints) =>
    `traducidas ahora: ${pluralize("es", labels, { one: "etiqueta", other: "etiquetas" })} ` +
    `y ${pluralize("es", hints, { one: "pista", other: "pistas" })}`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "Solo se traducen las etiquetas del propio bb. Los mensajes, el código, los diffs y los campos de texto no se tocan.",
  languageSet: (language) => `Idioma de la interfaz: ${language}`,
  translationOff: "Interfaz en inglés",
  missingButton: "Cadenas sin traducir",
  clearButton: "Borrar",
  cleared: (count) =>
    pluralize("es", count, { one: "cadena borrada", other: "cadenas borradas" }),
  collectLabel: "Recoger cadenas sin traducir",
  collectingOff:
    "Actívalo y usa bb: aquí aparecen las etiquetas que le faltan al diccionario. Desde una terminal:",
  collectFailed: (error) => `No se pudo cambiar el ajuste: ${error}`,
  nothingCollected: "Aún no se ha recogido nada.",
  missingSummary: (shown, total) =>
    shown < total
      ? `Las ${shown} más frecuentes de ${pluralize("es", total, { one: "cadena", other: "cadenas" })}`
      : `${pluralize("es", total, { one: "cadena", other: "cadenas" })}, las más frecuentes primero`,
  copyJson: "Copiar como JSON",
  copied: (count) =>
    `${pluralize("es", count, { one: "cadena copiada", other: "cadenas copiadas" })} como JSON`,
  copyFailed: "No se pudo copiar al portapapeles",
  loadFailed: "No se pudieron leer las cadenas recogidas: el servidor del plugin no respondió",
  clearFailed: "No se borró: el servidor del plugin no respondió",
  reportIssue: "Informar en GitHub",
  reportPartial: (count) =>
    `En el enlace de GitHub solo caben las más frecuentes: ${pluralize("es", count, { one: "cadena", other: "cadenas" })}. Pega el resto desde el JSON copiado.`,
  version: (version) => `Versión ${version}`,
  separator: " · ",
  updateAvailable: (version) => `${version} disponible`,
  updateOutsideRange: (version) => `${version} disponible fuera del rango de versiones`,
  updateButton: "Actualizar",
  updating: "Actualizando…",
  updateFailed: (error) => `La actualización falló: ${error}`,
  updateRolledBack: (detail) =>
    `Se revirtió la actualización; esta versión sigue funcionando.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "Ajustes → Actualizaciones",
  confirmUpdate: (version) => `¿Actualizar a ${version}?`,
  notNow: "Ahora no",
  updateLost:
    "bb no responde sobre la actualización; puede que siga en curso. Vuelve a abrir esta página para ver el resultado.",
  ownLabel: "Tus propias traducciones",
  ownHint:
    "JSON por código de idioma: texto en inglés → tu traducción. Tus entradas tienen prioridad sobre el diccionario; si la traducción es igual al texto en inglés, la etiqueta se queda en inglés. Se aplica al instante.",
  ownSave: "Guardar",
  ownSaved: "Tus traducciones se guardaron",
  ownInUse: (count, language) =>
    `En uso (${language}): ${pluralize("es", count, { one: "entrada", other: "entradas" })}`,
  ownWaiting: (codes) => `Aún no hay diccionario para ${codes}; esas entradas lo esperan.`,
  ownStoredIgnored:
    "Las traducciones guardadas tienen errores y se ignoran hasta que se corrijan.",
  ownSaveFailed: (error) => `No se guardó: ${error}`,
  ownConflict:
    "Las traducciones guardadas cambiaron en otro lugar mientras tanto. Vuelve a guardar para sustituirlas por las tuyas o elige «Descartar» para verlas.",
  ownDiscard: "Descartar",
  ownSettingDescription:
    'JSON sin procesar, p. ej., {"es": {"Settings": "Opciones"}}. Mejor edítalo en la sección «Idioma · Language» de los ajustes del plugin: comprueba el JSON y avisa si el texto guardado cambió desde que empezaste a editar.',
  collectSettingDescription:
    'También está en la sección «Idioma · Language» de los ajustes del plugin, que lista las cadenas recogidas cuando hay un idioma traducido elegido. En una terminal: `bb i18n missing`.',
  problemSyntax: (detail) => `No es JSON válido: ${detail}`,
  problemTooLong: (max) => `Demasiado largo: como máximo ${max} caracteres.`,
  problemShape: (locale) =>
    locale === undefined
      ? `Se esperaba un objeto como {"es": {"Settings": "Opciones"}}.`
      : `${locale}: se esperaba un objeto de pares "texto en inglés": "traducción".`,
  problemLocale: (code) => `«${code}» no es un código de idioma como ru, de o zh-CN.`,
  problemKey: (locale) => `${locale}: un texto en inglés está vacío.`,
  problemValue: (locale, key) =>
    `${locale} → «${key}»: la traducción debe ser un texto no vacío.`,
  problemDuplicate: (locale, key) => `${locale} → «${key}» aparece dos veces.`,
};

const ptBR: Messages = {
  languageWord: "Idioma",
  languageLabel: "Idioma da interface",
  auto: "Automático",
  off: "English (original)",
  autoResolvesTo: (language) => `Automático: o idioma do navegador é ${language}.`,
  autoFallsBack:
    "Automático: o idioma do navegador ainda não tem dicionário, então o bb continua em inglês.",
  dictionarySize: (count) =>
    `${pluralize("pt-BR", count, { one: "string", other: "strings" })} no dicionário`,
  translatedNow: (labels, hints) =>
    `traduzidos agora: ${pluralize("pt-BR", labels, { one: "rótulo", other: "rótulos" })} ` +
    `e ${pluralize("pt-BR", hints, { one: "dica", other: "dicas" })}`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "Só os rótulos do próprio bb são traduzidos. Mensagens, código, diffs e campos de texto nunca são alterados.",
  languageSet: (language) => `Idioma da interface: ${language}`,
  translationOff: "Interface em inglês",
  missingButton: "Strings não traduzidas",
  clearButton: "Limpar",
  cleared: (count) =>
    pluralize("pt-BR", count, { one: "string removida", other: "strings removidas" }),
  collectLabel: "Coletar strings não traduzidas",
  collectingOff:
    "Ative e use o bb: os rótulos que faltam no dicionário aparecem aqui. Pelo terminal:",
  collectFailed: (error) => `Não foi possível alterar o ajuste: ${error}`,
  nothingCollected: "Nada coletado ainda.",
  missingSummary: (shown, total) =>
    shown < total
      ? `As ${shown} mais frequentes de ${pluralize("pt-BR", total, { one: "string", other: "strings" })}`
      : `${pluralize("pt-BR", total, { one: "string", other: "strings" })}, as mais frequentes primeiro`,
  copyJson: "Copiar como JSON",
  copied: (count) =>
    `${pluralize("pt-BR", count, { one: "string copiada", other: "strings copiadas" })} como JSON`,
  copyFailed: "Não foi possível copiar para a área de transferência",
  loadFailed: "Não foi possível ler as strings coletadas: o servidor do plugin não respondeu",
  clearFailed: "Nada foi limpo: o servidor do plugin não respondeu",
  reportIssue: "Relatar no GitHub",
  reportPartial: (count) =>
    `O link do GitHub só comporta as mais frequentes: ${pluralize("pt-BR", count, { one: "string", other: "strings" })}. Cole o resto a partir do JSON copiado.`,
  version: (version) => `Versão ${version}`,
  separator: " · ",
  updateAvailable: (version) => `${version} disponível`,
  updateOutsideRange: (version) => `${version} disponível fora da faixa de versões`,
  updateButton: "Atualizar",
  updating: "Atualizando…",
  updateFailed: (error) => `A atualização falhou: ${error}`,
  updateRolledBack: (detail) =>
    `A atualização foi revertida; esta versão continua funcionando.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "Ajustes → Atualizações",
  confirmUpdate: (version) => `Atualizar para ${version}?`,
  notNow: "Agora não",
  updateLost:
    "O bb não responde sobre a atualização; ela pode ainda estar em andamento. Abra esta página de novo para ver o resultado.",
  ownLabel: "Suas próprias traduções",
  ownHint:
    "JSON por código de idioma: texto em inglês → sua tradução. Suas entradas têm prioridade sobre o dicionário; uma tradução igual ao texto em inglês mantém o rótulo em inglês. Vale na hora.",
  ownSave: "Salvar",
  ownSaved: "Suas traduções foram salvas",
  ownInUse: (count, language) =>
    `Em uso (${language}): ${pluralize("pt-BR", count, { one: "entrada", other: "entradas" })}`,
  ownWaiting: (codes) => `Ainda não há dicionário para ${codes}; essas entradas esperam por ele.`,
  ownStoredIgnored:
    "As traduções salvas têm erros e são ignoradas até serem corrigidas.",
  ownSaveFailed: (error) => `Não foi salvo: ${error}`,
  ownConflict:
    "As traduções salvas mudaram em outro lugar nesse meio-tempo. Salve de novo para substituí-las pelas suas ou escolha “Descartar” para vê-las.",
  ownDiscard: "Descartar",
  ownSettingDescription:
    'JSON bruto, ex.: {"pt-BR": {"Settings": "Opções"}}. Prefira editar na seção “Idioma · Language” dos ajustes do plugin: ela verifica o JSON e avisa se o texto salvo mudou desde que você começou a editar.',
  collectSettingDescription:
    'Também fica na seção “Idioma · Language” dos ajustes do plugin, que lista as strings coletadas quando um idioma traduzido está escolhido. No terminal: `bb i18n missing`.',
  problemSyntax: (detail) => `Não é um JSON válido: ${detail}`,
  problemTooLong: (max) => `Longo demais: no máximo ${max} caracteres.`,
  problemShape: (locale) =>
    locale === undefined
      ? `Era esperado um objeto como {"pt-BR": {"Settings": "Opções"}}.`
      : `${locale}: era esperado um objeto de pares "texto em inglês": "tradução".`,
  problemLocale: (code) => `“${code}” não é um código de idioma como ru, de ou zh-CN.`,
  problemKey: (locale) => `${locale}: um texto em inglês está vazio.`,
  problemValue: (locale, key) =>
    `${locale} → “${key}”: a tradução deve ser um texto não vazio.`,
  problemDuplicate: (locale, key) => `${locale} → “${key}” aparece duas vezes.`,
};

/**
 * Korean: 합쇼체 sentences, noun labels, ASCII punctuation (see
 * dict/ko/GLOSSARY.md). A particle changes with the sound before it (을/를,
 * 은/는), so no particle follows a filled-in value: a counter, a noun, a colon
 * or the copula 입니다 does, which fit any word.
 */
const ko: Messages = {
  languageWord: "언어",
  languageLabel: "인터페이스 언어",
  auto: "자동",
  off: "English(원본)",
  autoResolvesTo: (language) => `자동: 브라우저 언어는 ${language}입니다.`,
  autoFallsBack: "자동: 브라우저 언어의 사전이 아직 없어 bb가 영어로 유지됩니다.",
  dictionarySize: (count) => `사전의 문자열 ${count}개`,
  translatedNow: (labels, hints) => `현재 번역됨: 레이블 ${labels}개, 힌트 ${hints}개`,
  colon: ": ",
  comma: ", ",
  codeGap: " ",
  scopeNote:
    "bb 자체의 레이블만 번역됩니다. 메시지, 코드, diff, 입력란은 절대 변경되지 않습니다.",
  languageSet: (language) => `인터페이스 언어: ${language}`,
  translationOff: "인터페이스가 영어로 표시됨",
  missingButton: "번역되지 않은 문자열",
  clearButton: "지우기",
  cleared: (count) => `문자열 ${count}개 지움`,
  collectLabel: "번역되지 않은 문자열 수집",
  collectingOff: "켜고 bb를 사용하면 사전에 없는 레이블이 여기에 표시됩니다. 터미널에서:",
  collectFailed: (error) => `설정을 변경할 수 없습니다: ${error}`,
  nothingCollected: "아직 수집된 항목이 없습니다.",
  missingSummary: (shown, total) =>
    shown < total
      ? `문자열 ${total}개 중 가장 자주 나온 ${shown}개`
      : `문자열 ${total}개, 자주 나온 순`,
  copyJson: "JSON으로 복사",
  copied: (count) => `문자열 ${count}개를 JSON으로 복사함`,
  copyFailed: "클립보드에 복사할 수 없습니다",
  loadFailed: "수집된 문자열을 읽을 수 없습니다: 플러그인 서버가 응답하지 않습니다",
  clearFailed: "지우지 못했습니다: 플러그인 서버가 응답하지 않습니다",
  reportIssue: "GitHub에 보고",
  reportPartial: (count) =>
    `GitHub 링크에는 가장 자주 나온 문자열 ${count}개만 들어갑니다. 나머지는 복사한 JSON을 붙여넣으세요.`,
  version: (version) => `버전 ${version}`,
  separator: " · ",
  updateAvailable: (version) => `${version} 사용 가능`,
  updateOutsideRange: (version) => `${version} 사용 가능(버전 범위 밖)`,
  updateButton: "업데이트",
  updating: "업데이트하는 중…",
  updateFailed: (error) => `업데이트 실패: ${error}`,
  updateRolledBack: (detail) =>
    `업데이트가 롤백되었으며 이 버전이 계속 실행됩니다.${detail === undefined ? "" : ` ${detail}`}`,
  updatesLink: "설정 → 업데이트",
  confirmUpdate: (version) => `${version} 버전으로 업데이트하시겠습니까?`,
  notNow: "나중에",
  updateLost:
    "업데이트에 대해 bb가 응답하지 않습니다. 아직 진행 중일 수 있습니다. 결과를 보려면 이 페이지를 다시 여세요.",
  ownLabel: "내 번역",
  ownHint:
    "언어 코드별 JSON: 영어 텍스트 → 내 번역. 내 항목이 사전보다 우선하며, 영어 텍스트와 같은 번역은 해당 레이블을 영어로 유지합니다. 바로 적용됩니다.",
  ownSave: "저장",
  ownSaved: "내 번역이 저장되었습니다",
  ownInUse: (count, language) => `사용 중(${language}): 항목 ${count}개`,
  ownWaiting: (codes) =>
    `${codes}에 대한 사전이 아직 없습니다. 해당 항목은 사전이 생길 때까지 대기합니다.`,
  ownStoredIgnored: "저장된 번역에 오류가 있어 수정될 때까지 무시됩니다.",
  ownSaveFailed: (error) => `저장되지 않음: ${error}`,
  ownConflict:
    "그동안 저장된 번역이 다른 곳에서 변경되었습니다. 다시 저장하면 내 번역으로 바뀌고, ‘취소’를 선택하면 변경된 내용을 볼 수 있습니다.",
  ownDiscard: "취소",
  ownSettingDescription:
    '원시 JSON, 예: {"ko": {"Settings": "환경설정"}}. 플러그인 설정의 ‘언어 · Language’ 섹션에서 편집하세요. JSON을 검사하고, 편집을 시작한 뒤 저장된 텍스트가 바뀌었으면 알려 줍니다.',
  collectSettingDescription:
    '플러그인 설정의 ‘언어 · Language’ 섹션에도 있습니다. 번역 언어를 선택한 동안에는 수집된 문자열도 그곳에 표시됩니다. 터미널에서는 `bb i18n missing`.',
  problemSyntax: (detail) => `올바른 JSON이 아닙니다: ${detail}`,
  problemTooLong: (max) => `너무 깁니다: 최대 ${max}자입니다.`,
  problemShape: (locale) =>
    locale === undefined
      ? `{"ko": {"Settings": "설정"}} 같은 객체가 필요합니다.`
      : `${locale}: "영어 텍스트": "번역" 쌍으로 된 객체가 필요합니다.`,
  problemLocale: (code) => `“${code}”: ru, de, zh-CN 같은 언어 코드가 아닙니다.`,
  problemKey: (locale) => `${locale}: 영어 텍스트가 비어 있습니다.`,
  problemValue: (locale, key) => `${locale} → “${key}”: 번역은 비어 있지 않은 텍스트여야 합니다.`,
  problemDuplicate: (locale, key) => `${locale} → “${key}”: 두 번 나옵니다.`,
};

/**
 * Traditional Chinese (Taiwan): the vocabulary of dict/zh-TW/GLOSSARY.md,
 * full-width marks, corner brackets 「」 for quotes, and the same half-width
 * space between Han and Latin text as Simplified Chinese (`zhGap`).
 */
const zhTW: Messages = {
  languageWord: "語言",
  languageLabel: "介面語言",
  auto: "自動",
  off: "English（原文）",
  autoResolvesTo: (language) => `自動：瀏覽器語言為${zhGap(language)}。`,
  autoFallsBack: "自動：瀏覽器語言尚無字典，因此 bb 維持英文。",
  dictionarySize: (count) => `字典共 ${pluralize("zh-TW", count, { other: "個字串" })}`,
  translatedNow: (labels, hints) =>
    `目前已翻譯 ${pluralize("zh-TW", labels, { other: "個標籤" })}和 ` +
    `${pluralize("zh-TW", hints, { other: "則提示" })}`,
  colon: "：",
  comma: "，",
  codeGap: "",
  scopeNote: "只翻譯 bb 本身的介面文字。訊息、程式碼、差異和輸入框不會被變更。",
  languageSet: (language) => `介面語言：${language}`,
  translationOff: "介面為英文",
  missingButton: "未翻譯的字串",
  clearButton: "清除",
  cleared: (count) => `已清除 ${pluralize("zh-TW", count, { other: "個字串" })}`,
  collectLabel: "收集未翻譯的字串",
  collectingOff: "開啟後照常使用 bb，字典中沒有的標籤會顯示在這裡。也可以在終端機中執行：",
  collectFailed: (error) => `無法變更設定：${error}`,
  nothingCollected: "尚未收集到任何內容。",
  missingSummary: (shown, total) =>
    shown < total
      ? `共 ${total} 個字串，顯示最常見的 ${shown} 個`
      : `共 ${total} 個字串，最常見的在前`,
  copyJson: "複製為 JSON",
  copied: (count) => `已將 ${count} 個字串複製為 JSON`,
  copyFailed: "無法複製到剪貼簿",
  loadFailed: "無法讀取已收集的字串：外掛伺服器沒有回應",
  clearFailed: "未清除：外掛伺服器沒有回應",
  reportIssue: "在 GitHub 上回報",
  reportPartial: (count) => `GitHub 連結只能容納最常見的 ${count} 個，其餘請貼上複製的 JSON。`,
  version: (version) => `版本 ${version}`,
  separator: " · ",
  updateAvailable: (version) => `可更新至 ${version}`,
  updateOutsideRange: (version) => `${version} 已發布，超出版本範圍`,
  updateButton: "更新",
  updating: "正在更新…",
  updateFailed: (error) => `更新失敗：${error}`,
  // No space after a full-width stop.
  updateRolledBack: (detail) => `更新已復原，原版本繼續執行。${detail ?? ""}`,
  updatesLink: "設定 → 更新",
  confirmUpdate: (version) => `要更新至 ${version} 嗎？`,
  notNow: "稍後再說",
  updateLost: "bb 未傳回更新狀態，更新可能仍在進行。請重新開啟此頁面查看結果。",
  ownLabel: "自訂翻譯",
  ownHint:
    "依語言代碼整理的 JSON：英文文字 → 你的譯文。你的項目優先於字典；譯文與英文文字相同時，該標籤維持英文。立即生效。",
  ownSave: "儲存",
  ownSaved: "自訂翻譯已儲存",
  ownInUse: (count, language) =>
    `已生效（${language}）：${pluralize("zh-TW", count, { other: "個項目" })}`,
  ownWaiting: (codes) => `${codes} 尚無字典，這些項目會在字典推出後生效。`,
  ownStoredIgnored: "已儲存的翻譯有錯誤，修正前不會生效。",
  ownSaveFailed: (error) => `未儲存：${error}`,
  ownConflict: "已儲存的翻譯已在其他地方被修改。再次儲存會以你的內容取代它們，或按一下「捨棄」查看它們。",
  ownDiscard: "捨棄",
  ownSettingDescription:
    '原始 JSON，例如 {"zh-TW": {"Settings": "偏好設定"}}。建議在外掛設定的「語言 · Language」區段編輯：它會檢查 JSON，並在開始編輯後已儲存的文字有變更時提醒你。',
  collectSettingDescription:
    '外掛設定的「語言 · Language」區段也有此開關；選擇翻譯語言後，那裡也會列出收集到的字串。在終端機中：`bb i18n missing`。',
  problemSyntax: (detail) => `不是有效的 JSON：${detail}`,
  problemTooLong: (max) => `太長：最多 ${max} 個字元。`,
  problemShape: (locale) =>
    locale === undefined
      ? `應為物件，例如 {"zh-TW": {"Settings": "設定"}}。`
      : `${locale}：應為由 "英文文字": "譯文" 組成的物件。`,
  problemLocale: (code) => `「${code}」不是語言代碼（例如 ru、de、zh-TW）。`,
  problemKey: (locale) => `${locale}：英文文字是空的。`,
  problemValue: (locale, key) => `${locale} → 「${key}」：譯文必須是非空白的文字。`,
  problemDuplicate: (locale, key) => `${locale} → 「${key}」出現了兩次。`,
};

const CATALOG: Readonly<Record<UiLocale, Messages>> = {
  en,
  ru,
  de,
  "zh-CN": zhCN,
  ja,
  uk,
  es,
  "pt-BR": ptBR,
  ko,
  "zh-TW": zhTW,
};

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

/** One problem of the user dictionary's text, worded in `t`'s language. */
export function describeProblem(t: Messages, problem: UserDictionaryProblem): string {
  switch (problem.kind) {
    case "syntax":
      return t.problemSyntax(problem.detail);
    case "tooLong":
      return t.problemTooLong(problem.max);
    case "shape":
      return t.problemShape(problem.locale);
    case "locale":
      return t.problemLocale(problem.locale);
    case "key":
      return t.problemKey(problem.locale);
    case "value":
      return t.problemValue(problem.locale, problem.key);
    case "duplicate":
      return t.problemDuplicate(problem.locale, problem.key);
  }
}
