import { describe, expect, it } from "vitest";
import { LOCALES } from "./locale.js";
import { messagesFor, SECTION_TITLE, sectionTitle } from "./messages.js";

describe("settings section title", () => {
  it("is just the English word in English", () => {
    expect(SECTION_TITLE).toBe("Language");
    expect(sectionTitle(null)).toBe("Language");
  });

  it("puts the language's own word before the English one", () => {
    expect(sectionTitle("ru")).toBe("Язык · Language");
    expect(sectionTitle("de")).toBe("Sprache · Language");
    expect(sectionTitle("zh-CN")).toBe("语言 · Language");
    expect(sectionTitle("ja")).toBe("言語 · Language");
    expect(sectionTitle("uk")).toBe("Мова · Language");
    expect(sectionTitle("es")).toBe("Idioma · Language");
    expect(sectionTitle("pt-BR")).toBe("Idioma · Language");
    expect(sectionTitle("ko")).toBe("언어 · Language");
    expect(sectionTitle("zh-TW")).toBe("語言 · Language");
  });

  it("has a word of its own for every offered language", () => {
    for (const locale of LOCALES) {
      const word = messagesFor(locale).languageWord;
      expect(word).toBeTruthy();
      expect(word).not.toBe(SECTION_TITLE);
      expect(sectionTitle(locale)).toBe(`${word} · ${SECTION_TITLE}`);
    }
  });
});

describe("Chinese messages", () => {
  const zh = messagesFor("zh-CN");

  it("spaces Latin names and digits off Han text, as Chinese typesetting does", () => {
    expect(zh.autoResolvesTo("Deutsch")).toBe("自动：浏览器语言为 Deutsch。");
    expect(zh.autoResolvesTo("简体中文")).toBe("自动：浏览器语言为简体中文。");
    expect(zh.dictionarySize(5600)).toBe("词典共 5600 条字符串");
    expect(zh.colon + zh.dictionarySize(5600) + zh.comma).toBe("：词典共 5600 条字符串，");
    expect(zh.translatedNow(1, 2)).toBe("当前已翻译 1 个标签和 2 条提示");
  });
});

describe("Japanese messages", () => {
  const ja = messagesFor("ja");

  it("spaces other scripts off Japanese text and keeps counters attached", () => {
    expect(ja.autoResolvesTo("Deutsch")).toBe("自動：ブラウザーの言語は Deutsch です。");
    expect(ja.autoResolvesTo("Русский")).toBe("自動：ブラウザーの言語は Русский です。");
    expect(ja.autoResolvesTo("日本語")).toBe("自動：ブラウザーの言語は日本語です。");
    expect(ja.colon + ja.dictionarySize(3800) + ja.comma).toBe("：辞書の文字列：3800件、");
    expect(ja.translatedNow(1, 2)).toBe("現在の翻訳：ラベル1件、ヒント2件");
    expect(ja.cleared(4)).toBe("4件の文字列をクリアしました");
  });
});

describe("Ukrainian messages", () => {
  const uk = messagesFor("uk");

  it("agrees nouns with the count in all four plural categories", () => {
    expect(uk.dictionarySize(1)).toBe("у словнику 1 рядок");
    expect(uk.dictionarySize(3)).toBe("у словнику 3 рядки");
    expect(uk.dictionarySize(3900)).toBe("у словнику 3900 рядків");
    expect(uk.dictionarySize(1.5)).toBe("у словнику 1.5 рядка");
    expect(uk.translatedNow(21, 2)).toBe("зараз перекладено 21 підпис і 2 підказки");
    expect(uk.cleared(5)).toBe("Очищено: 5 рядків");
  });
});

describe("Spanish messages", () => {
  const es = messagesFor("es");

  it("agrees nouns with the count", () => {
    expect(es.dictionarySize(1)).toBe("1 cadena en el diccionario");
    expect(es.dictionarySize(3900)).toBe("3900 cadenas en el diccionario");
    expect(es.dictionarySize(0)).toBe("0 cadenas en el diccionario");
    expect(es.dictionarySize(1000000)).toBe("1000000 cadenas en el diccionario");
    expect(es.translatedNow(1, 2)).toBe("traducidas ahora: 1 etiqueta y 2 pistas");
    expect(es.cleared(5)).toBe("5 cadenas borradas");
    expect(es.cleared(1)).toBe("1 cadena borrada");
    expect(es.copied(1)).toBe("1 cadena copiada como JSON");
    expect(es.missingSummary(3, 3)).toBe("3 cadenas, las más frecuentes primero");
    expect(es.missingSummary(50, 120)).toBe("Las 50 más frecuentes de 120 cadenas");
    expect(es.ownInUse(1, "Español")).toBe("En uso (Español): 1 entrada");
  });

  it("opens questions with an inverted mark", () => {
    expect(es.confirmUpdate("0.8.0")).toBe("¿Actualizar a 0.8.0?");
  });
});

describe("Brazilian Portuguese messages", () => {
  const pt = messagesFor("pt-BR");

  it("agrees nouns with the count, 0 and 1 singular as CLDR pt has it", () => {
    expect(pt.dictionarySize(1)).toBe("1 string no dicionário");
    expect(pt.dictionarySize(3900)).toBe("3900 strings no dicionário");
    expect(pt.dictionarySize(0)).toBe("0 string no dicionário");
    expect(pt.dictionarySize(1000000)).toBe("1000000 strings no dicionário");
    expect(pt.translatedNow(1, 2)).toBe("traduzidos agora: 1 rótulo e 2 dicas");
    expect(pt.cleared(5)).toBe("5 strings removidas");
    expect(pt.cleared(1)).toBe("1 string removida");
    expect(pt.copied(1)).toBe("1 string copiada como JSON");
    expect(pt.missingSummary(3, 3)).toBe("3 strings, as mais frequentes primeiro");
    expect(pt.missingSummary(50, 120)).toBe("As 50 mais frequentes de 120 strings");
    expect(pt.ownInUse(1, "Português (Brasil)")).toBe("Em uso (Português (Brasil)): 1 entrada");
  });

  it("quotes with curly double quotes", () => {
    expect(pt.problemLocale("xx")).toBe("“xx” não é um código de idioma como ru, de ou zh-CN.");
  });
});

describe("Korean messages", () => {
  const ko = messagesFor("ko");

  it("puts the counter after the number and no particle after a value", () => {
    expect(ko.autoResolvesTo("Deutsch")).toBe("자동: 브라우저 언어는 Deutsch입니다.");
    expect(ko.autoResolvesTo("한국어")).toBe("자동: 브라우저 언어는 한국어입니다.");
    expect(ko.colon + ko.dictionarySize(3881) + ko.comma).toBe(": 사전의 문자열 3881개, ");
    expect(ko.translatedNow(1, 2)).toBe("현재 번역됨: 레이블 1개, 힌트 2개");
    expect(ko.cleared(5)).toBe("문자열 5개 지움");
    expect(ko.missingSummary(50, 120)).toBe("문자열 120개 중 가장 자주 나온 50개");
    expect(ko.confirmUpdate("0.10.0")).toBe("0.10.0 버전으로 업데이트하시겠습니까?");
    expect(ko.ownInUse(1, "한국어")).toBe("사용 중(한국어): 항목 1개");
  });

  it("quotes a value and follows it with a colon, never a particle", () => {
    expect(ko.problemLocale("xx")).toBe("“xx”: ru, de, zh-CN 같은 언어 코드가 아닙니다.");
    expect(ko.problemDuplicate("ko", "Save")).toBe("ko → “Save”: 두 번 나옵니다.");
  });
});

describe("Traditional Chinese messages", () => {
  const tw = messagesFor("zh-TW");

  it("uses Taiwan's words and spaces Latin text off Han text", () => {
    expect(tw.autoResolvesTo("Deutsch")).toBe("自動：瀏覽器語言為 Deutsch。");
    expect(tw.autoResolvesTo("繁體中文")).toBe("自動：瀏覽器語言為繁體中文。");
    expect(tw.colon + tw.dictionarySize(3882) + tw.comma).toBe("：字典共 3882 個字串，");
    expect(tw.translatedNow(1, 2)).toBe("目前已翻譯 1 個標籤和 2 則提示");
    expect(tw.copyFailed).toBe("無法複製到剪貼簿");
    expect(tw.ownSave).toBe("儲存");
  });

  it("quotes a value in corner brackets", () => {
    expect(tw.problemLocale("xx")).toBe("「xx」不是語言代碼（例如 ru、de、zh-TW）。");
    expect(tw.problemDuplicate("zh-TW", "Save")).toBe("zh-TW → 「Save」出現了兩次。");
  });
});
