import { describe, expect, it } from "vitest";

import { dictionaryFor, REGISTRY, settingsSearchIndexFor } from "./engine.js";
import {
  bbNormalize,
  buildSettingsSearchIndex,
  fold,
  isLabelKey,
  MAX_LABEL_LENGTH,
  RANK,
  stemOf,
  tokenize,
  type ScriptFamily,
} from "./settings-search.js";
import { CONTEXT, type DictionaryLocale } from "./dictionaries/index.js";

const texts = (query: string) => tokenize(query).map((token) => token.text);
const families = (query: string) => tokenize(query).map((token) => token.family);
const required = (query: string) =>
  tokenize(query)
    .filter((token) => !token.optional)
    .map((token) => token.text);

describe("folding", () => {
  it("ignores case, also where upper case has more letters", () => {
    expect(fold("Notifications")).toBe("notifications");
    expect(fold("STRASSE")).toBe(fold("Straße"));
    expect(fold("ΟΔΟΣ")).toBe(fold("οδος"));
  });

  it("drops the diacritics of Latin, Greek and Cyrillic letters", () => {
    expect(fold("Configuración")).toBe("configuracion");
    expect(fold("Übersicht")).toBe("ubersicht");
    expect(fold("Notificações")).toBe("notificacoes");
    expect(fold("Тёмная")).toBe(fold("темная"));
    expect(fold("Ελληνικά")).toBe("ελληνικα");
    // A Latin letter outside the Basic Multilingual Plane (a surrogate pair).
    expect(fold("a\u{1DF00}\u0301b")).toBe("a\u{1DF00}b");
  });

  it("keeps the marks of scripts where they are letters", () => {
    // Voicing marks of kana: が is not か.
    expect(fold("が")).not.toBe(fold("か"));
    expect(fold("グ")).toBe("ぐ");
    // Hangul syllables stay whole.
    expect(fold("알림")).toBe("알림");
  });

  it("maps compatibility forms to their ordinary forms", () => {
    expect(fold("ＡＢＣ１２３")).toBe("abc123");
    expect(fold("ﾃｰﾏ")).toBe(fold("テーマ"));
  });

  it("matches katakana as hiragana", () => {
    expect(fold("テーマ")).toBe("てーま");
  });

  it("turns punctuation and spacing into single spaces", () => {
    expect(fold("  Push-уведомления…  ")).toBe("push уведомления");
    expect(fold("通知・設定")).toBe("通知 設定");
  });
});

describe("tokens by script family", () => {
  it("alphabetic: words between separators, digits included", () => {
    expect(texts("Push-уведомления на ПК")).toEqual(["push", "уведомления", "на", "пк"]);
    expect(families("Ελληνικά utf8")).toEqual<ScriptFamily[]>(["alphabetic", "alphabetic"]);
    expect(texts("utf8 ")).toEqual(["utf8"]);
  });

  it("syllabic: Hangul words between spaces", () => {
    expect(texts("알림 허용")).toEqual(["알림", "허용"]);
    expect(families("알림을")).toEqual<ScriptFamily[]>(["syllabic"]);
  });

  it("unsegmented: a run of one script is one token", () => {
    expect(texts("推播通知")).toEqual(["推播通知"]);
    expect(families("推播通知")).toEqual<ScriptFamily[]>(["unsegmented"]);
    expect(families("การแจ้งเตือน")).toEqual<ScriptFamily[]>(["unsegmented"]);
  });

  it("splits a word where the script changes", () => {
    expect(texts("Git設定")).toEqual(["git", "設定"]);
    expect(families("Git設定")).toEqual<ScriptFamily[]>(["alphabetic", "unsegmented"]);
    expect(texts("ntfy通知")).toEqual(["ntfy", "通知"]);
  });

  it("makes hiragana next to kanji or katakana optional: particles and endings", () => {
    expect(texts("通知の設定")).toEqual(["通知", "の", "設定"]);
    expect(required("通知の設定")).toEqual(["通知", "設定"]);
    expect(required("テーマを変更")).toEqual(["てーま", "変更"]);
    expect(required("表示する")).toEqual(["表示"]);
  });

  it("keeps a query of hiragana alone required", () => {
    expect(required("すべて")).toEqual(["すべて"]);
  });

  it("keeps the prolonged sound mark inside its katakana run", () => {
    expect(texts("キーボード")).toEqual(["きーぼーど"]);
  });

  it("has no token for a query of separators", () => {
    expect(tokenize(" -… ")).toEqual([]);
  });
});

describe("stems", () => {
  it("drop one letter from a short alphabetic token, two from a long one", () => {
    expect(stemOf(tokenize("темы")[0]!)).toEqual({ text: "тем", maxWord: 5 });
    expect(stemOf(tokenize("уведомлений")[0]!)).toEqual({ text: "уведомлен", maxWord: 12 });
  });

  it("drop the last syllable of a Hangul word", () => {
    expect(stemOf(tokenize("알림을")[0]!)).toEqual({ text: "알림", maxWord: 4 });
  });

  it("do not exist for short or unsegmented tokens", () => {
    expect(stemOf(tokenize("тем")[0]!)).toBeNull();
    expect(stemOf(tokenize("알림")[0]!)).toBeNull();
    expect(stemOf(tokenize("通知設定")[0]!)).toBeNull();
  });
});

describe("label keys", () => {
  it("are short and not sentences", () => {
    expect(isLabelKey("Notifications")).toBe(true);
    expect(isLabelKey("Show keyboard hints when holding CMD / Control")).toBe(true);
    expect(isLabelKey("No notifications yet.")).toBe(false);
    expect(isLabelKey("Branch:")).toBe(false);
    expect(isLabelKey("x".repeat(MAX_LABEL_LENGTH + 1))).toBe(false);
    expect(isLabelKey("123")).toBe(false);
  });
});

describe("the index", () => {
  const index = buildSettingsSearchIndex("xx", [
    ["Notifications", "Notiz"],
    ["Push notifications", "Push-Notiz"],
    ["Allow notifications", "Notiz erlauben"],
    ["Notification sound", "Notizton"],
    ["Theme", "Thema"],
    ["System theme", "Systemthema"],
    ["Worktree", "Worktree"],
    ["GitHub", "GitHub-Seite"],
    ["Empty", ""],
    ["Plugins", "Erweiterungen"],
    ["Plugin", "Erweiterungen"],
    ["A sentence.", "Ein Satz."],
  ]);

  it("leaves out entries kept in English and empty ones", () => {
    expect(index.size).toBe(10);
  });

  it("offers descriptions and messages after the labels", () => {
    const mixed = buildSettingsSearchIndex("xx", [
      ["Your own translations, keyed by language code.", "Eigene Übersetzungen nach Sprachcode."],
      ["Language code", "Sprachcode"],
    ]);
    expect(mixed.search("sprachcode").map((hit) => [hit.query, hit.label])).toEqual([
      ["Language code", true],
      ["Your own translations keyed by language code", false],
    ]);
  });

  it("offers a label whose translation differs from the key only where bb does not ignore it", () => {
    const close = buildSettingsSearchIndex("xx", [
      ["App links", "App-Links"],
      ["Microphone", "Micrófono"],
      ["Worktree", "worktree "],
    ]);
    expect(close.size).toBe(2);
    // bb keeps the hyphen and the accent: it finds nothing for these.
    expect(close.search("App-Links").map((hit) => hit.key)).toEqual(["App links"]);
    expect(close.search("Micró").map((hit) => hit.key)).toEqual(["Microphone"]);
    // bb finds these itself.
    expect(close.search("app links")).toEqual([]);
    expect(close.search("micro")).toEqual([]);
  });

  it("ranks the exact translation first, then prefixes, then word starts", () => {
    expect(index.search("notiz").map((hit) => [hit.key, hit.rank])).toEqual([
      ["Notifications", RANK.exact],
      ["Notification sound", RANK.prefix],
      ["Allow notifications", RANK.prefix],
      ["Push notifications", RANK.wordStart],
    ]);
  });

  it("finds a partial word anywhere, below word starts", () => {
    expect(index.search("thema").map((hit) => [hit.key, hit.rank])).toEqual([
      ["Theme", RANK.exact],
      ["System theme", RANK.tokensInside],
    ]);
  });

  it("offers two keys with one translation once when the shorter covers the longer", () => {
    expect(index.search("erweiterungen").map((hit) => hit.key)).toEqual(["Plugin"]);
  });

  it("offers two unrelated keys with one translation both", () => {
    const shared = buildSettingsSearchIndex("xx", [
      ["Settings", "Optionen"],
      ["Set up", "Optionen"],
    ]);
    expect(shared.search("optionen").map((hit) => hit.key)).toEqual(["Set up", "Settings"]);
  });

  it("keeps the better of two entries whose key and translation fold the same, whichever comes first", () => {
    const duplicates = buildSettingsSearchIndex("xx", [
      // A collected fragment before its label (#167).
      [": Loading models...", "：正在加载模型…"],
      ["Loading model picker", "正在加载模型选择器"],
      ["Loading models", "正在加载模型"],
      // Leading punctuation, both labels.
      ["(archived)", "（已归档）"],
      ["Archived", "已归档"],
      // Two messages: the one with less punctuation.
      ["Creating...", "正在创建..."],
      ["Creating…", "正在创建…"],
      // Ties: the first stays. bb's search compares case and a ligature as
      // typed, so neither key is known to be bb's.
      ["Agent Annotations", "智能体批注"],
      ["Agent annotations", "智能体批注"],
      ["Configuration", "配置"],
      ["Con\ufb01guration", "配置"],
      // The better one first: it stays.
      ["Default", "默认"],
      ["(default)", "（默认）"],
      // The better one takes the first one's place in dictionary order.
      ["(home)", "Ort"],
      ["Page", "Ort"],
      ["Home", "Ort"],
    ]);
    expect(duplicates.size).toBe(9);
    const offered = (query: string) => duplicates.search(query).map((hit) => [hit.key, hit.value, hit.label, hit.rank]);
    expect(offered("正在加载模型")).toEqual([
      ["Loading models", "正在加载模型", true, RANK.exact],
      ["Loading model picker", "正在加载模型选择器", true, RANK.prefix],
    ]);
    expect(offered("已归档")).toEqual([["Archived", "已归档", true, RANK.exact]]);
    expect(offered("正在创建")).toEqual([["Creating…", "正在创建…", false, RANK.exact]]);
    expect(offered("智能体批注")).toEqual([["Agent Annotations", "智能体批注", true, RANK.exact]]);
    expect(offered("默认")).toEqual([["Default", "默认", true, RANK.exact]]);
    expect(offered("配置")).toEqual([["Configuration", "配置", true, RANK.exact]]);
    expect(offered("ort").map(([key]) => key)).toEqual(["Home", "Page"]);
  });

  it("leaves to bb what the English key already contains", () => {
    expect(index.search("github")).toEqual([]);
    expect(index.search("worktree")).toEqual([]);
  });

  it("matches a token in the English key when the rest is translated", () => {
    expect(index.search("push notiz").map((hit) => hit.key)).toContain("Push notifications");
    expect(index.search("sound notiz").map((hit) => [hit.key, hit.rank])).toEqual([
      ["Notification sound", RANK.tokensInKey],
    ]);
  });

  it("respects the limit and finds nothing for an empty query", () => {
    expect(index.search("notiz", 2)).toHaveLength(2);
    expect(index.search("   ")).toEqual([]);
    expect(index.search("notiz", 0)).toEqual([]);
  });
});

/**
 * The script family a language writes in, read off its own dictionary: the
 * family of most tokens of its translations that are not English words kept
 * from the key.
 */
function familyOf(locale: DictionaryLocale): ScriptFamily {
  const counts = new Map<ScriptFamily, number>();
  for (const [key, value] of Object.entries(dictionaryFor(locale))) {
    const english = fold(key, "en");
    for (const token of tokenize(value, locale)) {
      if (english.includes(token.text)) continue;
      counts.set(token.family, (counts.get(token.family) ?? 0) + 1);
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]![0];
}

/**
 * Label entries of a language whose translation is mostly its own script,
 * one in `step`, so every test runs on a spread of the dictionary.
 */
function sample(locale: DictionaryLocale, family: ScriptFamily, step = 40): [string, string][] {
  const picked: [string, string][] = [];
  const entries = Object.entries(dictionaryFor(locale)).filter(([key, value]) => {
    if (!isLabelKey(key)) return false;
    const tokens = tokenize(value, locale);
    const english = fold(key, "en");
    return (
      tokens.length > 0 &&
      fold(value, locale) !== english &&
      tokens.every((token) => token.family === family && !english.includes(token.text))
    );
  });
  for (let at = 0; at < entries.length; at += step) picked.push(entries[at]!);
  return picked;
}

describe.each(REGISTRY)("settings search in %s", (locale) => {
  const index = settingsSearchIndexFor(locale);
  const family = familyOf(locale);
  const entries = sample(locale, family);
  const dictionary = dictionaryFor(locale);

  it("indexes the language's labels and finds a sample of them", () => {
    expect(index.size).toBeGreaterThan(100);
    expect(entries.length).toBeGreaterThan(10);
  });

  it("finds a label by its whole translation, first and exactly", () => {
    for (const [key, value] of entries) {
      const [first] = index.search(value);
      expect(first, `${key} → ${value}`).toBeDefined();
      expect(first!.rank, `${key} → ${value}`).toBe(RANK.exact);
      // Two keys may share a translation ("Plugin", "Plugins"); the one
      // offered reads the same.
      expect(fold(first!.value, locale), key).toBe(fold(value, locale));
      // A key's context entry counts too: zh-TW "New" is 新, and 新訊息 above
      // the unread messages, the translation of "New messages" as well.
      const offered = [
        dictionary[first!.key] ?? first!.value,
        ...CONTEXT[locale].filter((entry) => entry.en === first!.key).map((entry) => entry.text),
      ].map((text) => fold(text, locale));
      expect(offered, key).toContain(fold(value, locale));
    }
  });

  it("finds a label by part of a word, like bb's own search does in English", () => {
    for (const [key, value] of entries) {
      const english = fold(key, "en");
      // Alphabetic and syllabic: the start of a word. Unsegmented: the end
      // of a run, which has no word boundary in front of it. A part that the
      // English key contains is bb's own search's business.
      const part = tokenize(value, locale)
        .map((token) => Array.from(token.text))
        .filter((chars) => chars.length >= 3)
        .map((chars) =>
          family === "unsegmented" ? chars.slice(-2).join("") : chars.slice(0, Math.max(2, chars.length - 2)).join(""),
        )
        .find((candidate) => !english.includes(candidate));
      if (part === undefined) continue;
      const hits = index.search(part, 1000);
      // The search offers each key once as bb compares it: "Threads
      // archived" and "Threads · Archived" are one, under either translation.
      expect(
        hits.some(
          (hit) => fold(hit.value, locale) === fold(value, locale) || fold(hit.key, "en") === fold(key, "en"),
        ),
        `${part} should find ${key} → ${value}`,
      ).toBe(true);
    }
  });

  it("finds a label whatever the case and the diacritics of the query", () => {
    for (const [key, value] of entries) {
      const plain = value.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
      const query = family === "unsegmented" ? value : plain.toLocaleUpperCase(locale);
      const [first] = index.search(query);
      expect(first?.rank, `${query} → ${key}`).toBe(RANK.exact);
    }
  });

  it("finds a label from an inflected form of a word, by its stem", () => {
    if (family === "unsegmented") {
      expect(entries.every(([, value]) => tokenize(value, locale).every((token) => stemOf(token) === null))).toBe(
        true,
      );
      return;
    }
    let checked = 0;
    for (const [key, value] of entries) {
      const tokens = tokenize(value, locale);
      if (tokens.length !== 1) continue;
      const word = tokens[0]!.text;
      const chars = Array.from(word);
      if (chars.length < (family === "syllabic" ? 2 : 4)) continue;
      // One more letter or syllable at the end: a case ending, a particle.
      const inflected = word + chars[chars.length - 1]!;
      const hits = index.search(inflected, 1000);
      // Each key once as bb compares it, as above: "OPEN" (ОТКРЫТ) may stand
      // for "Open" (Открыть).
      expect(
        hits.some(
          (hit) => fold(hit.value, locale) === fold(value, locale) || fold(hit.key, "en") === fold(key, "en"),
        ),
        `${inflected} should find ${key} → ${value}`,
      ).toBe(true);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("offers nothing for an English query that bb's own search already covers", () => {
    for (const [key] of entries) {
      const words = bbNormalize(key).split(" ");
      for (const hit of index.search(key, 1000)) {
        const english = bbNormalize(hit.key);
        expect(words.every((word) => english.includes(word)), `${key} offered ${hit.key}`).toBe(false);
      }
    }
  });

  it("offers each English key once, labels before descriptions and messages", () => {
    for (const [, value] of entries.slice(0, 10)) {
      const hits = index.search(value, 1000);
      const keys = hits.map((hit) => fold(hit.key, "en"));
      expect(new Set(keys).size).toBe(keys.length);
      const firstOther = hits.findIndex((hit) => !hit.label);
      if (firstOther !== -1) expect(hits.slice(firstOther).every((hit) => !hit.label)).toBe(true);
      expect(hits.every((hit) => hit.label === isLabelKey(hit.key))).toBe(true);
    }
  });

  it("offers a label rather than a fragment or a message with the same words and translation", () => {
    // "(archived)" and "Archived", "Loading branches..." and "Loading
    // branches…": the index keeps one entry of each, the label that starts
    // with a word if there is one.
    const plainLabel = (key: string) => isLabelKey(key) && /^[\p{L}\p{N}]/u.test(key.trim());
    const all = [...Object.entries(dictionary), ...CONTEXT[locale].map((entry) => [entry.en, entry.text] as const)];
    const id = (key: string, value: string) => `${fold(key, "en")}\u0000${fold(value, locale)}`;
    // Not a label kept in English: the index leaves that out, and a
    // fragment of it ("App links:" → "App-Links:") stays the only entry.
    const indexed = (key: string, value: string) =>
      fold(value, locale).length > 0 && (fold(value, locale) !== fold(key, "en") || bbNormalize(value) !== bbNormalize(key));
    const labels = new Set(
      all.filter(([key, value]) => plainLabel(key) && indexed(key, value)).map(([key, value]) => id(key, value)),
    );
    let checked = 0;
    for (const [key, value] of all) {
      if (plainLabel(key) || !labels.has(id(key, value))) continue;
      const hit = index.search(value, 1000).find((found) => id(found.key, found.value) === id(key, value));
      // Left to bb's own search, or offered under a key that covers it.
      if (hit === undefined) continue;
      expect(plainLabel(hit.key), `${key} → ${value} offered as ${hit.key}`).toBe(true);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("takes the user's own entries into account", () => {
    const [key] = entries[0]!;
    const own = settingsSearchIndexFor(locale, { [key]: "Zzyzx Qwerty" });
    expect(own.search("zzyzx").map((hit) => hit.key)).toEqual([key]);
    // Kept in English by the user: bb's own search finds it.
    const english = settingsSearchIndexFor(locale, { [key]: key });
    expect(english.search(entries[0]![1]).some((hit) => hit.key === key)).toBe(false);
  });
});
