import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import EXCLUDED from "../dict/exclude.json";
import NOT_UI from "../dict/source/not-ui.json";
import { CONTEXT, DICTIONARIES, DICTIONARY_SIZES, PATTERNS, ROWS } from "./dictionaries/index.js";
import { nameHintsFor, patternsFor, REGISTRY } from "./engine.js";
import { compilePatterns } from "./patterns.js";
import { compileRows } from "./rows.js";
import { MAX_STRING_LENGTH, normalizeKey, translateValue } from "./translate.js";

/** bb's English strings as the extractor recorded them (dict/source/bb-app.jsonl). */
const SNAPSHOT: readonly { en: string; where: string[]; as: string[] }[] = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "dict", "source", "bb-app.jsonl"),
  "utf8",
)
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

/**
 * Words that start a piece of a sentence rather than a standalone label. Such a
 * key means link text or the tail of a sentence split by a tag leaked into the
 * dictionary: an exact swap would give a half-English string in the wrong
 * grammatical case ("configured from его страницу настроек").
 */
const FRAGMENT_STARTERS = new Set([
  "its",
  "the",
  "on",
  "in",
  "of",
  "at",
  "from",
  "and",
  "or",
  "a",
  "an",
  "to",
  "for",
  "with",
  "by",
]);

/**
 * Whole values bb writes that start with such a word: the MCP gateway's
 * remove card joins its "Also deleted" value from "its …" pieces and shows
 * it whole in the row's value (#427), never inside a sentence.
 */
const WHOLE_VALUES = new Set(["its switches", "its sign-in, its switches"]);

for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
  describe(`dictionary ${locale}`, () => {
    it("matches its declared size", () => {
      expect(Object.keys(dictionary)).toHaveLength(
        DICTIONARY_SIZES[locale as keyof typeof DICTIONARY_SIZES],
      );
    });

    it("has normalized keys, otherwise they never match the DOM", () => {
      for (const key of Object.keys(dictionary)) {
        expect(key).toBe(normalizeKey(key));
      }
    });

    it("has no HTML entities in keys or values", () => {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(key).not.toMatch(/&[a-z]+;/);
        expect(value).not.toMatch(/&[a-z]+;/);
      }
    });

    it("has no sentence fragments starting in lowercase", () => {
      const offenders = Object.keys(dictionary).filter((key) => {
        const first = key.split(" ")[0] ?? "";
        return first === first.toLowerCase() && FRAGMENT_STARTERS.has(first) && !WHOLE_VALUES.has(key);
      });
      expect(offenders).toEqual([]);
    });

    it("compiles every template", () => {
      const templates = PATTERNS[locale as keyof typeof PATTERNS];
      const matcher = compilePatterns(locale, templates);
      expect(matcher.size).toBeGreaterThanOrEqual(templates.length);
    });

    it("keeps templates out of the exact keys", () => {
      for (const key of Object.keys(dictionary)) {
        expect(key).not.toMatch(/\{(?:n|name)\d*\}/);
      }
    });

    it("translates the long settings descriptions over the length limit", () => {
      const long = Object.keys(dictionary).filter((key) => key.length > MAX_STRING_LENGTH);
      expect(long.length).toBeGreaterThan(0);
      for (const key of long) {
        expect(translateValue(dictionary, key)).toBe(dictionary[key]);
      }
    });

    it("never translates a string into itself", () => {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value).not.toBe(key);
        expect(value.trim()).not.toBe("");
      }
    });
  });
}

describe("templates from live thread screens", () => {
  const cases: Record<string, Record<string, string>> = {
    ru: {
      "2 files": "2 файла",
      "1 tool": "1 инструмент",
      "5 commands": "5 команд",
      "11h ago": "11 ч назад",
      "Import 2 projects": "Импортировать 2 проекта",
      "Delete 3 threads?": "Удалить треды (3)?",
      "Delete 3 threads": "Удалить треды (3)",
      "Delete 1 thread": "Удалить треды (1)",
      "Archive 1 thread": "Перенести треды в архив (1)",
      "Archive 3 threads": "Перенести треды в архив (3)",
      "Unarchive 1 thread": "Вернуть треды из архива (1)",
      "Unarchive 5 threads": "Вернуть треды из архива (5)",
      "Ran 1 tool": "Выполнено: 1 инструмент",
      "Ran 3 tools": "Выполнено: 3 инструмента",
      "Ran 5 tools": "Выполнено: 5 инструментов",
      "Collapse 1 child thread": "Свернуть дочерние треды (1)",
      "Collapse 3 child threads": "Свернуть дочерние треды (3)",
      "Collapse frontend threads": "Свернуть треды «frontend»",
      "Expand 1 threads": "Развернуть треды «1»",
    },
    de: {
      "2 files": "2 Dateien",
      "1 tool": "1 Tool",
      "5 commands": "5 Befehle",
      "11h ago": "vor 11 Std.",
      "1d ago": "vor 1 Tag",
      "Import 2 projects": "2 Projekte importieren",
      "Delete 3 threads?": "3 Threads löschen?",
      "Delete 3 threads": "3 Threads löschen",
      "Delete 1 thread": "1 Thread löschen",
      "Archive 1 thread": "1 Thread archivieren",
      "Archive 3 threads": "3 Threads archivieren",
      "Unarchive 1 thread": "1 Thread aus dem Archiv holen",
      "Unarchive 5 threads": "5 Threads aus dem Archiv holen",
      "Ran 1 tool": "Ausgeführt: 1 Tool",
      "Ran 4 tools": "Ausgeführt: 4 Tools",
      "Collapse 1 child thread": "1 Unter-Thread einklappen",
      "Collapse 3 child threads": "3 Unter-Threads einklappen",
      "Collapse frontend threads": "Threads von „frontend“ einklappen",
      "Expand 1 threads": "Threads von „1“ aufklappen",
    },
    "zh-CN": {
      "2 files": "2 个文件",
      "1 tool": "1 个工具",
      "5 commands": "5 条命令",
      "11h ago": "11 小时前",
      "1d ago": "1 天前",
      "Import 2 projects": "导入 2 个项目",
      "Delete 3 threads?": "删除 3 个对话？",
      "Delete 3 threads": "删除 3 个对话",
      "Delete 1 thread": "删除 1 个对话",
      "Archive 1 thread": "归档 1 个对话",
      "Archive 3 threads": "归档 3 个对话",
      "Unarchive 1 thread": "取消归档 1 个对话",
      "Unarchive 5 threads": "取消归档 5 个对话",
      "Ran 1 tool": "已运行 1 个工具",
      "Ran 4 tools": "已运行 4 个工具",
      "Collapse 1 child thread": "收起 1 个子对话",
      "Collapse 3 child threads": "收起 3 个子对话",
      "Collapse frontend threads": "收起“frontend”的对话",
      "Expand 1 threads": "展开“1”的对话",
    },
    ja: {
      "2 files": "2個のファイル",
      "1 tool": "1個のツール",
      "5 commands": "5件のコマンド",
      "11h ago": "11時間前",
      "1d ago": "1日前",
      "Import 2 projects": "2件のプロジェクトをインポート",
      "Delete 3 threads?": "3件のスレッドを削除しますか？",
      "Delete 3 threads": "3件のスレッドを削除",
      "Delete 1 thread": "1件のスレッドを削除",
      "Archive 1 thread": "1件のスレッドをアーカイブ",
      "Archive 3 threads": "3件のスレッドをアーカイブ",
      "Unarchive 1 thread": "1件のスレッドのアーカイブを解除",
      "Unarchive 5 threads": "5件のスレッドのアーカイブを解除",
      "Ran 1 tool": "実行：1個のツール",
      "Ran 4 tools": "実行：4個のツール",
      "Collapse 1 child thread": "1件の子スレッドを折りたたむ",
      "Collapse 3 child threads": "3件の子スレッドを折りたたむ",
      "Collapse frontend threads": "「frontend」のスレッドを折りたたむ",
      "Expand 1 threads": "「1」のスレッドを展開",
    },
    uk: {
      "1 file": "1 файл",
      "2 files": "2 файли",
      "5 files": "5 файлів",
      "21 threads": "21 тред",
      "1 tool": "1 інструмент",
      "5 commands": "5 команд",
      "11h ago": "11 год тому",
      "1d ago": "1 дн. тому",
      "Import 2 projects": "Імпортувати 2 проєкти",
      "Delete 3 threads?": "Видалити треди (3)?",
      "Delete 3 threads": "Видалити треди (3)",
      "Delete 1 thread": "Видалити треди (1)",
      "Installed on 2 of 5 machines": "Встановлено на 2 з 5 машин",
      "Installed on 1 of 21 machines": "Встановлено на 1 з 21 машини",
      "Archive 1 thread": "Архівувати треди (1)",
      "Archive 3 threads": "Архівувати треди (3)",
      "Unarchive 1 thread": "Розархівувати треди (1)",
      "Unarchive 5 threads": "Розархівувати треди (5)",
      "Ran 1 tool": "Виконано: 1 інструмент",
      "Ran 3 tools": "Виконано: 3 інструменти",
      "Ran 5 tools": "Виконано: 5 інструментів",
      "Collapse 1 child thread": "Згорнути дочірні треди (1)",
      "Collapse 3 child threads": "Згорнути дочірні треди (3)",
      "Collapse frontend threads": "Згорнути треди «frontend»",
      "Expand 1 threads": "Розгорнути треди «1»",
    },
    es: {
      "1 file": "1 archivo",
      "2 files": "2 archivos",
      "21 threads": "21 hilos",
      "1 tool": "1 herramienta",
      "5 commands": "5 comandos",
      "11h ago": "hace 11 h",
      "1d ago": "hace 1 d",
      "Import 2 projects": "Importar 2 proyectos",
      "Import 1 project": "Importar 1 proyecto",
      "Delete 3 threads?": "¿Eliminar 3 hilos?",
      "Delete 3 threads": "Eliminar 3 hilos",
      "Delete 1 thread": "Eliminar 1 hilo",
      "Installed on 2 of 5 machines": "Instalado en 2 de 5 máquinas",
      "Installed on 1 of 1 machines": "Instalado en 1 de 1 máquina",
      "1000000 threads": "1000000 hilos",
      "Ran 1 tool": "1 herramienta usada",
      "Ran 4 tools": "4 herramientas usadas",
      "Collapse 1 child thread": "Contraer 1 hilo hijo",
      "Collapse 3 child threads": "Contraer 3 hilos hijo",
      "Archive 1 thread": "Archivar 1 hilo",
      "Archive 3 threads": "Archivar 3 hilos",
      "Unarchive 1 thread": "Desarchivar 1 hilo",
      "Unarchive 5 threads": "Desarchivar 5 hilos",
      "Collapse frontend threads": "Contraer los hilos de «frontend»",
      "Expand 1 threads": "Expandir los hilos de «1»",
    },
    "pt-BR": {
      "1 file": "1 arquivo",
      "2 files": "2 arquivos",
      "0 threads": "0 conversa",
      "21 threads": "21 conversas",
      "1 tool": "1 ferramenta",
      "5 commands": "5 comandos",
      "11h ago": "há 11 h",
      "1d ago": "há 1 d",
      "Import 2 projects": "Importar 2 projetos",
      "Import 1 project": "Importar 1 projeto",
      "Delete 3 threads?": "Excluir 3 conversas?",
      "Delete 3 threads": "Excluir 3 conversas",
      "Delete 1 thread": "Excluir 1 conversa",
      "Installed on 2 of 5 machines": "Instalado em 2 de 5 máquinas",
      "Installed on 1 of 1 machines": "Instalado em 1 de 1 máquina",
      "1000000 threads": "1000000 conversas",
      "Ran 1 tool": "Executou 1 ferramenta",
      "Ran 4 tools": "Executou 4 ferramentas",
      "Collapse 1 child thread": "Recolher 1 conversa filha",
      "Collapse 3 child threads": "Recolher 3 conversas filhas",
      "Collapse frontend threads": "Recolher as conversas de “frontend”",
      "Expand 1 threads": "Expandir as conversas de “1”",
      "Archive 1 thread": "Arquivar 1 conversa",
      "Archive 3 threads": "Arquivar 3 conversas",
      "Unarchive 1 thread": "Desarquivar 1 conversa",
      "Unarchive 5 threads": "Desarquivar 5 conversas",
    },
    // One form for every count, the counted noun first; no particle follows a
    // value (see dict/ko/GLOSSARY.md, Templates).
    ko: {
      "1 file": "파일 1개",
      "2 files": "파일 2개",
      "0 threads": "스레드 0개",
      "21 threads": "스레드 21개",
      "1 tool": "도구 1개",
      "5 commands": "명령 5개",
      "11h ago": "11시간 전",
      "1d ago": "1일 전",
      "Import 2 projects": "프로젝트 2개 가져오기",
      "Delete 3 threads?": "스레드 3개를 삭제하시겠습니까?",
      "Delete 3 threads": "스레드 3개 삭제",
      "Delete 1 thread": "스레드 1개 삭제",
      "Installed on 2 of 5 machines": "머신 5대 중 2대에 설치됨",
      "Ran 4 tools": "도구 4개 실행함",
      "Collapse 3 child threads": "하위 스레드 3개 접기",
      "Collapse frontend threads": "“frontend” 스레드 접기",
      "Updated bb to 0.52.0": "bb를 0.52.0 버전으로 업데이트함",
      "Open workspace in Cursor": "Cursor에서 작업 영역 열기",
      "Archive 1 thread": "스레드 1개 보관",
      "Archive 3 threads": "스레드 3개 보관",
      "Unarchive 1 thread": "스레드 1개 보관 해제",
      "Unarchive 5 threads": "스레드 5개 보관 해제",
      "Ran 1 tool": "도구 1개 실행함",
      "Collapse 1 child thread": "하위 스레드 1개 접기",
      "Expand 1 threads": "“1” 스레드 펼치기",
    },
    // One form for every count, a measure word after the number (see
    // dict/zh-TW/GLOSSARY.md, Templates).
    "zh-TW": {
      "1 file": "1 個檔案",
      "2 files": "2 個檔案",
      "21 threads": "21 個對話",
      "5 commands": "5 個命令",
      "3 machines": "3 台機器",
      "11h ago": "11 小時前",
      "1d ago": "1 天前",
      "2w ago": "2 週前",
      "Import 2 projects": "匯入 2 個專案",
      "Delete 3 threads?": "刪除 3 個對話？",
      "Delete 1 thread": "刪除 1 個對話",
      "Installed on 2 of 5 machines": "已安裝在 2/5 台機器上",
      "Ran 4 tools": "已執行 4 個工具",
      "Collapse 3 child threads": "收合 3 個子對話",
      "Collapse frontend threads": "收合「frontend」的對話",
      "Open workspace in Cursor": "在 Cursor 中開啟工作區",
      "Archive 1 thread": "封存 1 個對話",
      "Archive 3 threads": "封存 3 個對話",
      "Unarchive 1 thread": "取消封存 1 個對話",
      "Unarchive 5 threads": "取消封存 5 個對話",
      "Ran 1 tool": "已執行 1 個工具",
      "Collapse 1 child thread": "收合 1 個子對話",
      "Expand 1 threads": "展開「1」的對話",
    },
  };
  for (const [locale, expected] of Object.entries(cases)) {
    it(`translates real labels in ${locale}`, () => {
      const matcher = compilePatterns(locale, PATTERNS[locale as keyof typeof PATTERNS]);
      for (const [english, translated] of Object.entries(expected)) {
        expect(matcher.translate(english), english).toBe(translated);
      }
    });
  }
});

describe("exact keys over templates", () => {
  // "On this page" also matches the "On {name}" template, which would give a
  // half-English heading ("На this page"); the exact key has to win.
  const expected: Record<string, string> = {
    ru: "На этой странице",
    de: "Auf dieser Seite",
    "zh-CN": "本页内容",
    ja: "このページの内容",
    uk: "На цій сторінці",
    es: "En esta página",
    "pt-BR": "Nesta página",
    ko: "이 페이지의 내용",
    "zh-TW": "本頁內容",
  };
  for (const [locale, translated] of Object.entries(expected)) {
    it(`translates "On this page" in ${locale}`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      expect(translateValue(DICTIONARIES[key], "On this page", matcher)).toBe(translated);
    });
  }
});

describe("delete dialog for one thread", () => {
  // bb builds the title and the button from a template literal
  // (`Delete ${"thread" or "3 threads"}?`), so the snapshot never has the
  // singular; the plural goes through the templates above.
  const expected: Record<string, Record<string, string>> = {
    ru: { "Delete thread?": "Удалить тред?", "Delete thread": "Удалить тред" },
    de: { "Delete thread?": "Thread löschen?", "Delete thread": "Thread löschen" },
    "zh-CN": { "Delete thread?": "删除对话？", "Delete thread": "删除对话" },
    ja: { "Delete thread?": "スレッドを削除しますか？", "Delete thread": "スレッドを削除" },
    uk: { "Delete thread?": "Видалити тред?", "Delete thread": "Видалити тред" },
    es: { "Delete thread?": "¿Eliminar hilo?", "Delete thread": "Eliminar hilo" },
    "pt-BR": { "Delete thread?": "Excluir conversa?", "Delete thread": "Excluir conversa" },
    ko: { "Delete thread?": "스레드를 삭제하시겠습니까?", "Delete thread": "스레드 삭제" },
    "zh-TW": { "Delete thread?": "刪除對話？", "Delete thread": "刪除對話" },
  };
  for (const [locale, labels] of Object.entries(expected)) {
    it(`translates the title and the button in ${locale}`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      for (const [english, translated] of Object.entries(labels)) {
        expect(translateValue(DICTIONARIES[key], english, matcher), english).toBe(translated);
      }
    });
  }
});

describe("Korean labels that look alike in English", () => {
  it("keeps the two buttons of the reload dialog apart", () => {
    // Monaco offers both after an edited file changed on disk: one drops the
    // edits, the other keeps them.
    expect(translateValue(DICTIONARIES.ko, "Discard")).toBe("변경 사항 버리기");
    expect(translateValue(DICTIONARIES.ko, "Cancel")).toBe("취소");
  });

  it("reads New as an adjective, and as new messages above the unread divider", () => {
    expect(translateValue(DICTIONARIES.ko, "New")).toBe("신규");
    expect(CONTEXT.ko).toContainEqual(
      expect.objectContaining({ en: "New", text: "새 메시지", condition: "ancestorAriaLabel", value: "New messages" }),
    );
  });

  it("reports how an unread thread ended, not the unread action", () => {
    expect(translateValue(DICTIONARIES.ko, "Unread thread failed")).toBe("스레드 실패(읽지 않음)");
    expect(translateValue(DICTIONARIES.ko, "Unread thread succeeded")).toBe("스레드 완료(읽지 않음)");
  });
});

describe("Traditional Chinese labels that look alike in English", () => {
  it("keeps the two buttons of the reload dialog apart", () => {
    // Monaco offers both after an edited file changed on disk: one drops the
    // edits, the other keeps them.
    expect(translateValue(DICTIONARIES["zh-TW"], "Discard")).toBe("捨棄");
    expect(translateValue(DICTIONARIES["zh-TW"], "Cancel")).toBe("取消");
    expect(translateValue(DICTIONARIES["zh-TW"], "Discard changes")).toBe("捨棄變更");
  });

  it("reads New as an adjective, and as new messages above the unread divider", () => {
    expect(translateValue(DICTIONARIES["zh-TW"], "New")).toBe("新");
    expect(CONTEXT["zh-TW"]).toContainEqual(
      expect.objectContaining({ en: "New", text: "新訊息", condition: "ancestorAriaLabel", value: "New messages" }),
    );
  });

  it("reports how an unread thread ended, not the unread action", () => {
    expect(translateValue(DICTIONARIES["zh-TW"], "Unread thread failed")).toBe("未讀對話：失敗");
    expect(translateValue(DICTIONARIES["zh-TW"], "Unread thread succeeded")).toBe("未讀對話：成功");
    expect(translateValue(DICTIONARIES["zh-TW"], "Mark unread")).toBe("標記為未讀");
  });

  it("uses Taiwan's words, not converted mainland ones", () => {
    const tw = DICTIONARIES["zh-TW"];
    expect(translateValue(tw, "Permission mode")).toBe("權限模式");
    expect(translateValue(tw, "Remote access")).toBe("遠端存取");
    expect(translateValue(tw, "Archive")).toBe("封存");
    expect(translateValue(tw, "Pin")).toBe("釘選");
    expect(translateValue(tw, "Repository")).toBe("存放庫");
    expect(translateValue(tw, "Agent")).toBe("代理程式");
    expect(translateValue(tw, "Sign out")).toBe("登出");
    expect(translateValue(tw, "Paste")).toBe("貼上");
    expect(translateValue(tw, "Keyboard shortcuts")).toBe("鍵盤快速鍵");
  });

  it("keeps text that bb parses or completes usable", () => {
    const tw = DICTIONARIES["zh-TW"];
    // bb splits Memory tags on "," and accepts only lowercase ASCII tags (#115).
    expect(translateValue(tw, "comma, separated")).toBe("work, test");
    // bb prints the name and the closing ” after this piece.
    expect(translateValue(tw, "Create “")).toBe("建立“");
    // Checking out a branch is an action, not the project's copy.
    expect(translateValue(tw, "Checkout:")).toBe("簽出：");
    expect(translateValue(tw, "Project checkout")).toBe("專案工作副本");
  });
});

describe("Russian dictionary", () => {
  it("is the full one carried over from bb-plugin-ru", () => {
    expect(DICTIONARY_SIZES.ru).toBeGreaterThan(3000);
  });
});

describe("Japanese suffixes after a number in its own text node", () => {
  // bb renders "75" and "% left" as separate nodes, so the mark has to stay
  // first: "75%残り", not "75残り%".
  it("keeps the percent sign next to the number", () => {
    expect(translateValue(DICTIONARIES.ja, "% left")).toBe("%残り");
    expect(translateValue(DICTIONARIES.ja, "% used")).toBe("%使用済み");
  });
});

describe("approval cards and times on thread screens (#14)", () => {
  // Single text nodes: the card's title from the provider and bb's detail
  // lines, and the time of a message. The time keeps bb's format (the
  // browser's locale); only bb's English word around it is translated.
  const expected: Record<string, Record<string, string>> = {
    ru: {
      "Allow network connection to example.com?": "Разрешить сетевое подключение к example.com?",
      "Tool: SandboxNetworkAccess": "Инструмент: SandboxNetworkAccess",
      "Permission: Network access": "Разрешение: доступ к сети",
      "Permission: Read 2 paths": "Разрешение: чтение 2 путей",
      "Today, 2:53 AM": "Сегодня, 2:53 AM",
      "Today, 14:05": "Сегодня, 14:05",
    },
    de: {
      "Allow network connection to example.com?": "Netzwerkverbindung zu example.com erlauben?",
      "Permission: Network access": "Berechtigung: Netzwerkzugriff",
      "Permission: Write 1 path": "Berechtigung: 1 Pfad schreiben",
      "Today, 2:53 PM": "Heute, 2:53 PM",
      "Today, 14:05": "Heute, 14:05",
    },
    "zh-CN": {
      "Allow network connection to example.com?": "允许与 example.com 建立网络连接？",
      "Tool: SandboxNetworkAccess": "工具：SandboxNetworkAccess",
      "Permission: Network access": "权限：网络访问",
      "Today, 2:53 AM": "今天 2:53 AM",
      "Today, 14:05": "今天 14:05",
    },
    "zh-TW": {
      "Allow network connection to example.com?": "允許與 example.com 建立網路連線？",
      "Tool: SandboxNetworkAccess": "工具：SandboxNetworkAccess",
      "Permission: Network access": "權限：網路存取",
      "Today, 下午2:53": "今天 下午2:53",
      "Today, 2:53 PM": "今天 2:53 PM",
    },
    ja: {
      "Allow network connection to example.com?": "example.com へのネットワーク接続を許可しますか？",
      "Tool: SandboxNetworkAccess": "ツール：SandboxNetworkAccess",
      "Permission: Network access": "権限：ネットワークアクセス",
      "Today, 14:05": "今日 14:05",
    },
    ko: {
      "Allow network connection to example.com?": "example.com에 대한 네트워크 연결을 허용하시겠습니까?",
      "Tool: SandboxNetworkAccess": "도구: SandboxNetworkAccess",
      "Permission: Network access": "권한: 네트워크 액세스",
      "Today, 오후 2:53": "오늘 오후 2:53",
      "Today, 2:53 PM": "오늘 2:53 PM",
    },
    uk: {
      "Allow network connection to example.com?": "Дозволити мережеве підключення до example.com?",
      "Tool: SandboxNetworkAccess": "Інструмент: SandboxNetworkAccess",
      "Permission: Network access": "Дозвіл: доступ до мережі",
      "Permission: Read 5 paths": "Дозвіл: читання 5 шляхів",
      "Today, 14:05": "Сьогодні, 14:05",
    },
    es: {
      "Allow network connection to example.com?": "¿Permitir la conexión de red a example.com?",
      "Tool: SandboxNetworkAccess": "Herramienta: SandboxNetworkAccess",
      "Permission: Network access": "Permiso: acceso a la red",
      "Today, 2:53 AM": "Hoy, 2:53 AM",
    },
    "pt-BR": {
      "Allow network connection to example.com?": "Permitir conexão de rede com example.com?",
      "Tool: SandboxNetworkAccess": "Ferramenta: SandboxNetworkAccess",
      "Permission: Network access": "Permissão: acesso à rede",
      "Today, 2:53 AM": "Hoje, 2:53 AM",
    },
  };

  it("has a table for every language of the registry", () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, labels] of Object.entries(expected)) {
    it(`translates them in ${locale}`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      for (const [english, translated] of Object.entries(labels)) {
        expect(translateValue(DICTIONARIES[key], english, matcher), english).toBe(translated);
      }
      // bb's en-US time puts a narrow no-break space before AM and PM.
      expect(translateValue(DICTIONARIES[key], "Today, 9:41 PM", matcher)).toMatch(/9:41 PM$/);
      // A thread title that only starts like a time stays as it is.
      expect(translateValue(DICTIONARIES[key], "Today, fix the build", matcher)).toBeNull();
    });
  }

  /**
   * bb writes the time with toLocaleTimeString(undefined, { hour: "numeric",
   * minute: "2-digit" }): in the browser's locale. Each language takes the
   * formats of the browser tags it serves, with English for a language the
   * user picked by hand.
   */
  const BROWSER_TAGS: Record<string, readonly string[]> = {
    ru: ["ru", "ru-RU", "ru-UA", "ru-KZ"],
    uk: ["uk", "uk-UA"],
    de: ["de", "de-DE", "de-AT", "de-CH"],
    es: ["es", "es-ES", "es-MX", "es-419", "es-US", "es-AR", "es-CO", "es-CL", "es-PE", "es-VE", "es-PR", "es-DO"],
    "pt-BR": ["pt", "pt-BR"],
    ja: ["ja", "ja-JP"],
    ko: ["ko", "ko-KR"],
    "zh-CN": ["zh", "zh-CN", "zh-SG", "zh-MY", "zh-Hans"],
    "zh-TW": ["zh-TW", "zh-HK", "zh-MO", "zh-Hant"],
  };

  it("has browser tags for every language of the registry", () => {
    expect(Object.keys(BROWSER_TAGS).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, tags] of Object.entries(BROWSER_TAGS)) {
    it(`translates "Today" before the times of ${locale} browsers and keeps the time`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      for (const tag of [...tags, "en-US", "en-GB"]) {
        for (const hour of [0, 8, 12, 20]) {
          const time = new Date(2026, 11, 10, hour, 5).toLocaleTimeString(tag, { hour: "numeric", minute: "2-digit" });
          const translated = translateValue(DICTIONARIES[key], `Today, ${time}`, matcher);
          expect(translated, `${tag}: Today, ${time}`).not.toBeNull();
          expect(normalizeKey(translated!).endsWith(normalizeKey(time)), `${tag}: ${translated}`).toBe(true);
        }
      }
    });
  }
});

describe("buttons of the Monaco prompts in every language", () => {
  // After an edited file changes on disk (or before another file opens), the
  // Monaco editor puts a discard button next to Cancel: one drops the edits,
  // the other keeps them. Russian read «Отменить» next to «Отмена».
  const commonPrefix = (a: string, b: string): number => {
    let n = 0;
    while (n < a.length && n < b.length && a[n] === b[n]) n++;
    return n;
  };

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: Discard and Discard and open do not read as Cancel`, () => {
      // Every language translates all three; a lost entry falls back to
      // English and would compare "Discard" with the translated Cancel.
      const cancel = translateValue(dictionary, "Cancel");
      expect(cancel, "Cancel").not.toBeNull();
      for (const english of ["Discard", "Discard and open"]) {
        const discard = translateValue(dictionary, english);
        expect(discard, english).not.toBeNull();
        const [a, b] = [discard ?? "", cancel ?? ""].map((text) => text.toLocaleLowerCase(locale));
        expect(a, english).not.toContain(b);
        // A shared stem («Отменить» / «Отмена») reads alike too.
        expect(commonPrefix(a, b), `${english}: ${a} / ${b}`).toBeLessThan(4);
      }
    });
  }

  it("Russian discards the edits with «Отбросить»", () => {
    expect(translateValue(DICTIONARIES.ru, "Discard")).toBe("Отбросить");
    expect(translateValue(DICTIONARIES.ru, "Discard and open")).toBe("Отбросить и открыть");
    expect(translateValue(DICTIONARIES.ru, "Reload from disk and discard your unsaved changes?")).toBe(
      "Перезагрузить с диска и отбросить несохранённые изменения?",
    );
    expect(translateValue(DICTIONARIES.ru, "Cancel")).toBe("Отмена");
  });

  it("Russian, Ukrainian and Korean prompt texts use the Discard verb too", () => {
    const tooltip = "Discard your edits and load the latest saved file";
    expect(translateValue(DICTIONARIES.ru, tooltip)).toBe("Отбросить правки и загрузить последнюю сохранённую версию файла");
    expect(translateValue(DICTIONARIES.uk, "Discard and open")).toBe("Відкинути й відкрити");
    expect(translateValue(DICTIONARIES.uk, tooltip)).toBe("Відкинути твої правки й завантажити останній збережений файл");
    expect(translateValue(DICTIONARIES.ko, "Discard and open")).toBe("변경 사항 버리고 열기");
    expect(translateValue(DICTIONARIES.ko, tooltip)).toBe("편집 내용을 버리고 마지막으로 저장된 파일 불러오기");
    // The question names the action of its Discard button, not Cancel (취소).
    expect(translateValue(DICTIONARIES.ko, "Reload from disk and discard your unsaved changes?")).toBe(
      "디스크에서 다시 불러오고 저장하지 않은 변경 사항을 버리시겠습니까?",
    );
  });
});

describe("unread thread statuses in every language", () => {
  // bb's thread status map (keys unread-error and unread-success) labels a
  // finished run the user has not seen yet; it is not the mark-unread action.
  const expected: Record<string, readonly [failed: string, succeeded: string]> = {
    de: ["Ungelesener Thread fehlgeschlagen", "Ungelesener Thread erfolgreich"],
    es: ["Hilo no leído con error", "Hilo no leído terminado con éxito"],
    ja: ["失敗した未読のスレッド", "成功した未読のスレッド"],
    ko: ["스레드 실패(읽지 않음)", "스레드 완료(읽지 않음)"],
    "pt-BR": ["A conversa não lida falhou", "A conversa não lida foi concluída com sucesso"],
    ru: ["Непрочитанный тред завершён ошибкой", "Непрочитанный тред завершён успешно"],
    uk: ["Непрочитаний тред завершився з помилкою", "Непрочитаний тред завершився успішно"],
    "zh-CN": ["未读对话：失败", "未读对话：成功"],
    "zh-TW": ["未讀對話：失敗", "未讀對話：成功"],
  };

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: reports how the run ended, not the unread action`, () => {
      const failed = translateValue(dictionary, "Unread thread failed");
      const succeeded = translateValue(dictionary, "Unread thread succeeded");
      expect([failed, succeeded]).toEqual(expected[locale]);
      expect(failed).not.toBe(succeeded);

      const markUnread = translateValue(dictionary, "Mark unread") ?? "Mark unread";
      const markFailed = (translateValue(dictionary, "Failed to mark thread unread.") ?? "").replace(/[.。]$/u, "");
      for (const status of [failed, succeeded]) {
        expect(status).not.toContain(markUnread);
        expect(status).not.toBe(markFailed);
      }
    });
  }
});

describe("exploration group headers (#117, #122)", () => {
  // bb writes a closed step's header as one text node: `Explored ${summary}`,
  // the summary counting files read, searches and file listings, several
  // kinds joined with ", " (a `{list}`, each count with its own plural
  // form). Every language has templates with its plural forms; no counted
  // exact keys.
  const cases: Record<string, Record<string, string>> = {
    ru: {
      "Explored 1 file": "Изучено: 1 файл",
      "Explored 3 files": "Изучено: 3 файла",
      "Explored 5 files": "Изучено: 5 файлов",
      "Explored 21 files": "Изучено: 21 файл",
      "Explored 2 searches": "Изучено: 2 поиска",
      "Explored 1 list": "Изучено: 1 список",
      "Exploring 5 files": "Изучает 5 файлов",
      "Explored 2 files, 1 search": "Изучено: 2 файла, 1 поиск",
      "Exploring 1 file, 2 searches, 5 lists": "Изучает 1 файл, 2 поиска, 5 списков",
    },
    uk: {
      "Explored 1 file": "Вивчено: 1 файл",
      "Explored 3 files": "Вивчено: 3 файли",
      "Explored 5 files": "Вивчено: 5 файлів",
      "Explored 21 files": "Вивчено: 21 файл",
      "Explored 2 searches": "Вивчено: 2 пошуки",
      "Explored 1 list": "Вивчено: 1 список",
      "Exploring 5 files": "Вивчає 5 файлів",
      "Explored 2 files, 1 search": "Вивчено: 2 файли, 1 пошук",
      "Exploring 1 file, 2 searches, 5 lists": "Вивчає 1 файл, 2 пошуки, 5 списків",
    },
    de: {
      "Explored 1 file": "Erkundet: 1 Datei",
      "Explored 3 files": "Erkundet: 3 Dateien",
      "Explored 2 searches": "Erkundet: 2 Suchen",
      "Explored 1 list": "Erkundet: 1 Liste",
      "Exploring 5 files": "Wird erkundet: 5 Dateien",
      "Explored 2 files, 1 search": "Erkundet: 2 Dateien, 1 Suche",
      "Exploring 1 file, 2 searches, 5 lists": "Wird erkundet: 1 Datei, 2 Suchen, 5 Listen",
    },
    es: {
      "Explored 1 file": "Explorado: 1 archivo",
      "Explored 3 files": "Explorado: 3 archivos",
      "Explored 2 searches": "Explorado: 2 búsquedas",
      "Explored 1 list": "Explorado: 1 lista",
      "Exploring 5 files": "Explorando 5 archivos",
      "Explored 2 files, 1 search": "Explorado: 2 archivos, 1 búsqueda",
      "Exploring 1 file, 2 searches, 5 lists": "Explorando 1 archivo, 2 búsquedas, 5 listas",
    },
    "pt-BR": {
      "Explored 1 file": "Explorou 1 arquivo",
      "Explored 3 files": "Explorou 3 arquivos",
      "Explored 2 searches": "Explorou 2 buscas",
      "Explored 1 list": "Explorou 1 lista",
      "Exploring 5 files": "Explorando 5 arquivos",
      "Explored 2 files, 1 search": "Explorou 2 arquivos, 1 busca",
      "Exploring 1 file, 2 searches, 5 lists": "Explorando 1 arquivo, 2 buscas, 5 listas",
    },
    ja: {
      "Explored 1 file": "探索：1個のファイル",
      "Explored 3 files": "探索：3個のファイル",
      "Explored 2 searches": "探索：2回の検索",
      "Explored 1 list": "探索：1件の一覧",
      "Exploring 5 files": "探索中：5個のファイル",
      "Explored 2 files, 1 search": "探索：2個のファイル、1回の検索",
      "Exploring 1 file, 2 searches, 5 lists": "探索中：1個のファイル、2回の検索、5件の一覧",
    },
    ko: {
      "Explored 1 file": "탐색함: 파일 1개",
      "Explored 3 files": "탐색함: 파일 3개",
      "Explored 2 searches": "탐색함: 검색 2회",
      "Explored 1 list": "탐색함: 목록 1개",
      "Exploring 5 files": "탐색 중: 파일 5개",
      "Explored 2 files, 1 search": "탐색함: 파일 2개, 검색 1회",
      "Exploring 1 file, 2 searches, 5 lists": "탐색 중: 파일 1개, 검색 2회, 목록 5개",
    },
    "zh-CN": {
      "Explored 1 file": "已探索 1 个文件",
      "Explored 3 files": "已探索 3 个文件",
      "Explored 2 searches": "已探索 2 次搜索",
      "Explored 1 list": "已探索 1 个列表",
      "Exploring 5 files": "正在探索 5 个文件",
      "Explored 2 files, 1 search": "已探索 2 个文件、1 次搜索",
      "Exploring 1 file, 2 searches, 5 lists": "正在探索 1 个文件、2 次搜索、5 个列表",
    },
    "zh-TW": {
      "Explored 1 file": "已探索 1 個檔案",
      "Explored 3 files": "已探索 3 個檔案",
      "Explored 2 searches": "已探索 2 次搜尋",
      "Explored 1 list": "已探索 1 個清單",
      "Exploring 5 files": "正在探索 5 個檔案",
      "Explored 2 files, 1 search": "已探索 2 個檔案、1 次搜尋",
      "Exploring 1 file, 2 searches, 5 lists": "正在探索 1 個檔案、2 次搜尋、5 個清單",
    },
  };

  it("has a table for every language", () => {
    expect(Object.keys(cases).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, expected] of Object.entries(cases)) {
    it(`translates the headers in ${locale}, with templates only`, () => {
      const dictionary = DICTIONARIES[locale as keyof typeof DICTIONARIES];
      const matcher = compilePatterns(locale, PATTERNS[locale as keyof typeof PATTERNS]);
      for (const [english, translated] of Object.entries(expected)) {
        expect(matcher.translate(english), english).toBe(translated);
      }
      // "Explored 14 commits" stays for older bb versions: 0.51.0 counts no commits.
      const counted = Object.keys(dictionary).filter((key) => /^Explor(ed|ing) \d+ (files?|search(es)?|lists?)$/.test(key));
      expect(counted).toEqual([]);
    });
  }
});

describe("work summary status (#264)", () => {
  // bb 0.52 writes how many of a work summary's steps ended in an error or
  // were interrupted after the summary, as a text node of its own (`yL`):
  // one count, or both joined with ", " (a lone `{list}`, each count with
  // its own plural form). "Interrupted" counts steps of any kind (commands,
  // reads, searches), so the languages that agree a participle with its
  // noun avoid it: Russian and Ukrainian with a colon, Spanish and
  // Brazilian Portuguese with the generic masculine.
  const cases: Record<string, Record<string, string>> = {
    ru: {
      "1 error": "1 ошибка",
      "3 errors": "3 ошибки",
      "5 errors": "5 ошибок",
      "21 errors": "21 ошибка",
      "1 interrupted": "прервано: 1",
      "4 interrupted": "прервано: 4",
      "2 errors, 1 interrupted": "2 ошибки, прервано: 1",
      "1 error, 5 interrupted": "1 ошибка, прервано: 5",
    },
    uk: {
      "1 error": "1 помилка",
      "3 errors": "3 помилки",
      "5 errors": "5 помилок",
      "21 errors": "21 помилка",
      "1 interrupted": "перервано: 1",
      "4 interrupted": "перервано: 4",
      "2 errors, 1 interrupted": "2 помилки, перервано: 1",
      "1 error, 5 interrupted": "1 помилка, перервано: 5",
    },
    de: {
      "1 error": "1 Fehler",
      "3 errors": "3 Fehler",
      "1 interrupted": "1 unterbrochen",
      "4 interrupted": "4 unterbrochen",
      "2 errors, 1 interrupted": "2 Fehler, 1 unterbrochen",
    },
    es: {
      "1 error": "1 error",
      "3 errors": "3 errores",
      "1 interrupted": "1 interrumpido",
      "4 interrupted": "4 interrumpidos",
      "2 errors, 1 interrupted": "2 errores, 1 interrumpido",
      "1 error, 5 interrupted": "1 error, 5 interrumpidos",
    },
    "pt-BR": {
      "1 error": "1 erro",
      "3 errors": "3 erros",
      "1 interrupted": "1 interrompido",
      "4 interrupted": "4 interrompidos",
      "2 errors, 1 interrupted": "2 erros, 1 interrompido",
      "1 error, 5 interrupted": "1 erro, 5 interrompidos",
    },
    ja: {
      "1 error": "1件のエラー",
      "3 errors": "3件のエラー",
      "1 interrupted": "1件の中断",
      "2 errors, 1 interrupted": "2件のエラー、1件の中断",
    },
    ko: {
      "1 error": "오류 1개",
      "3 errors": "오류 3개",
      "1 interrupted": "중단 1개",
      "2 errors, 1 interrupted": "오류 2개, 중단 1개",
    },
    "zh-CN": {
      "1 error": "1 个错误",
      "3 errors": "3 个错误",
      "1 interrupted": "1 个已中断",
      "2 errors, 1 interrupted": "2 个错误、1 个已中断",
    },
    "zh-TW": {
      "1 error": "1 個錯誤",
      "3 errors": "3 個錯誤",
      "1 interrupted": "1 個已中斷",
      "2 errors, 1 interrupted": "2 個錯誤、1 個已中斷",
    },
  };

  it("has a table for every language", () => {
    expect(Object.keys(cases).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, expected] of Object.entries(cases)) {
    it(`translates the status in ${locale}, with templates only`, () => {
      const matcher = compilePatterns(locale, PATTERNS[locale as keyof typeof PATTERNS]);
      for (const [english, translated] of Object.entries(expected)) {
        expect(matcher.translate(english), english).toBe(translated);
      }
      // One kind is a count template's, both a lone `{list}`.
      expect(matcher.match("2 errors")?.template).toBe("{n} error|{n} errors");
      expect(matcher.match("1 interrupted")?.template).toBe("{n} interrupted");
      expect(matcher.match("2 errors, 1 interrupted")?.template).toBe("{list}");
    });

    it(`keeps every other template's reading in ${locale}`, () => {
      const matcher = compilePatterns(locale, PATTERNS[locale as keyof typeof PATTERNS]);
      const without = compilePatterns(
        locale,
        PATTERNS[locale as keyof typeof PATTERNS].filter(
          ({ en }) => !["{n} error|{n} errors", "{n} interrupted", "{list}"].includes(en),
        ),
      );
      // Every template's English with sample values reads as before, the
      // exploration headers' lists included; a list with anything but
      // counts in it is still nobody's.
      for (const { en } of PATTERNS[locale as keyof typeof PATTERNS]) {
        if (["{n} error|{n} errors", "{n} interrupted", "{list}"].includes(en)) continue;
        for (const alternative of en.split("|")) {
          const sample = alternative
            .replace(/\{name\d*\}/g, "acme-prod-7")
            .replace(/\{label\d*\}/g, "Online")
            .replace(/\{n\d*\}/g, "3")
            .replace(/\{list\d*\}/g, "2 files, 1 search");
          expect(matcher.translate(sample), sample).toBe(without.translate(sample));
        }
      }
      for (const text of ["2 files, Settings", "Settings, 1 error", "2 errors, ran 1 command", "error", "1 error,", "errors, 1 interrupted"]) {
        expect(matcher.translate(text), text).toBeNull();
      }
    });
  }
});

describe("server-move warning as one sentence in every language (#153)", () => {
  // bb assembles the old-copy warning from text nodes around two names:
  // "This permanently deletes the database, settings and plugin data <machine>
  // kept when the server moved to <host>. The server on <host> is not
  // affected." A row entry translates it whole, the names as fixed slots
  // (rows-dom and machine-names tests); alone, no piece is translated, so
  // where the row does not match the warning stays English whole instead of
  // starting in the interface language and going on in English (#96).
  const pieces = [
    "This permanently deletes the database, settings and plugin data",
    "kept when the server moved to",
    ". The server on",
    "is not affected.",
  ];
  // The row's English as the build emits it: slot texts normalized like keys.
  const row =
    "__BB_NODE_A__This permanently deletes the database, settings and plugin data__BB_FIXED_B__" +
    "__BB_NODE_C__kept when the server moved to__BB_FIXED_D____BB_NODE_E__. The server on__BB_FIXED_F__" +
    "__BB_NODE_G__is not affected.";

  it("excludes none of the pieces any more (dict/exclude.json)", () => {
    const excluded = new Set(EXCLUDED.map(({ en }) => normalizeKey(en)));
    for (const piece of pieces) expect(excluded.has(normalizeKey(piece)), piece).toBe(false);
  });

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: has the row and translates none of the pieces alone`, () => {
      expect(ROWS[locale as keyof typeof ROWS].map(({ en }) => en)).toContain(row);
      const templates = compilePatterns(locale, PATTERNS[locale as keyof typeof PATTERNS]);
      for (const piece of pieces) {
        expect(translateValue(dictionary, piece, templates), piece).toBeNull();
      }
    });
  }
});

describe("pt-BR unread divider (#99)", () => {
  // The divider is <div role="separator" aria-label="New messages"><span>New</span>;
  // its label agrees with «Novas mensagens», while a bare "New" (a new file,
  // a new plugin) stays «Novo».
  it("reads «Novas» under the aria-label «Novas mensagens»", () => {
    expect(CONTEXT["pt-BR"]).toContainEqual(
      expect.objectContaining({
        en: "New",
        text: "Novas",
        condition: "ancestorAriaLabel",
        value: "New messages",
      }),
    );
    expect(translateValue(DICTIONARIES["pt-BR"], "New messages")).toBe("Novas mensagens");
  });

  it("keeps «Novo» for a bare \"New\" elsewhere", () => {
    expect(translateValue(DICTIONARIES["pt-BR"], "New")).toBe("Novo");
  });
});

describe("Russian \"Desktop\" (#92)", () => {
  // bb 0.52.0 shows a bare "Desktop" for the desktop app (Settings → Keyboard
  // badge and Web/Desktop labels, the Updates card title) and for the machine
  // type next to Laptop, Server and Cloud: a computer, never the desktop screen.
  it("reads «ПК», short enough for the keyboard badge", () => {
    expect(translateValue(DICTIONARIES.ru, "Desktop")).toBe("ПК");
  });
});

describe("Memory tags placeholder bb accepts (#115)", () => {
  // plugin:memory splits the tags field on ","; bb's server (validateTags)
  // trims and lowercases each tag, keeps at most 20 distinct ones and checks
  // each against this pattern. A placeholder that shows the input format as
  // a list must be a value a user can copy and save. A description without a
  // comma ("через запятую", "カンマ区切り") is no list.
  const TAG = /^[a-z0-9][a-z0-9._-]{0,39}$/;

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: shows tags bb's server accepts, or describes the format`, () => {
      const placeholder = translateValue(dictionary, "comma, separated") ?? "comma, separated";
      expect(placeholder, "a full-width comma is no separator for bb").not.toMatch(/[，、]/);
      if (!placeholder.includes(",")) return;
      const tags = new Set(placeholder.split(",").map((part) => part.trim().toLowerCase()));
      expect(tags.size, placeholder).toBeLessThanOrEqual(20);
      for (const tag of tags) expect(tag, placeholder).toMatch(TAG);
    });
  }

  it("zh-TW and pt-BR show an example, es keeps its valid wording", () => {
    expect(translateValue(DICTIONARIES["zh-TW"], "comma, separated")).toBe("work, test");
    expect(translateValue(DICTIONARIES["pt-BR"], "comma, separated")).toBe("trabalho, teste");
    expect(translateValue(DICTIONARIES.es, "comma, separated")).toBe("separadas, por, comas");
  });
});

describe("server move: the path is where the existing data is (#115)", () => {
  // bb renders "Archive the existing bb data at " and the path as two text
  // nodes of one span; bb renames the folder at that path to a backup next to
  // it. The translation names the path as where the data comes from, so it
  // never reads as the destination ("archive to <path>", "archive here").
  it("de and pt-BR name the path as the data's source", () => {
    expect(translateValue(DICTIONARIES.de, "Archive the existing bb data at")).toBe(
      "Die vorhandenen bb-Daten aus diesem Verzeichnis archivieren:",
    );
    expect(translateValue(DICTIONARIES["pt-BR"], "Archive the existing bb data at")).toBe(
      "Arquivar os dados do bb que estão em",
    );
  });

  it("es names the path as the data's source (#155)", () => {
    // «existentes en <path>» could read as "archive into <path>".
    expect(translateValue(DICTIONARIES.es, "Archive the existing bb data at")).toBe(
      "Archivar los datos de bb que están en",
    );
  });
});

describe("thread details label column (#116)", () => {
  // The Info panel's label column fits about six full-width characters; the
  // HEAD row ("Checkout" with a detached HEAD, an empty repository or an
  // unknown checkout) and "Git status" clipped in Russian and Japanese.
  it("ru: the bare Checkout is the short Git noun of the HEAD row and the picker item", () => {
    expect(translateValue(DICTIONARIES.ru, "Checkout")).toBe("Чекаут");
    // The picker's prefix stays the action.
    expect(translateValue(DICTIONARIES.ru, "Checkout:")).toBe("Переключиться на:");
  });

  it("ja: Git status is Git 状態 as a row label, Git ステータス in sentences", () => {
    expect(translateValue(DICTIONARIES.ja, "Git status")).toBe("Git 状態");
    expect(translateValue(DICTIONARIES.ja, "Git status unavailable")).toBe("Git ステータスを取得できません");
  });
});

describe("thread details label column: Merge base (#156)", () => {
  // One key names the thread-details row (label column about 78px of text)
  // and the composer's chip, both next to the branch a checkout is compared
  // against; no context entry can tell them apart. «База слияния» (78.8px),
  // «Base de fusión» (84.1px) and «Base de mesclagem» (114.2px) clipped, so
  // the label is shorter: ru «База» («База ветки main» read as "the base of
  // branch main"), es and pt-BR "base branch". Sentences keep the glossary term.
  it("ru names the base, es and pt-BR the base branch in the label", () => {
    expect(translateValue(DICTIONARIES.ru, "Merge base")).toBe("База");
    expect(translateValue(DICTIONARIES.es, "Merge base")).toBe("Rama base");
    expect(translateValue(DICTIONARIES["pt-BR"], "Merge base")).toBe("Branch base");
  });

  it("sentences keep the merge base term", () => {
    expect(translateValue(DICTIONARIES.ru, "Branch is behind its merge base.")).toBe(
      "Ветка отстаёт от базы слияния.",
    );
    expect(translateValue(DICTIONARIES.es, "Failed to update merge base")).toBe(
      "No se pudo actualizar la base de fusión",
    );
    expect(translateValue(DICTIONARIES["pt-BR"], "Failed to update merge base")).toBe(
      "Falha ao atualizar a base de mesclagem",
    );
  });
});

describe("Russian project checkout and the bare Checkout (#157)", () => {
  // The thread details show the environment ("Project checkout") right above
  // the HEAD row ("Checkout: detached …"). The environment is the glossary's
  // «рабочая копия»; only the HEAD row's bare Git noun is «Чекаут».
  it("names the environment «Рабочая копия проекта»", () => {
    const ru = DICTIONARIES.ru;
    expect(translateValue(ru, "Project checkout")).toBe("Рабочая копия проекта");
    expect(translateValue(ru, "Environment: Project checkout")).toBe("Окружение: Рабочая копия проекта");
    expect(translateValue(ru, "Thread details: Project checkout")).toBe("Детали треда: Рабочая копия проекта");
    expect(translateValue(ru, "Checkout")).toBe("Чекаут");
  });

  it("uses «Чекаут» for no project checkout", () => {
    for (const [english, text] of Object.entries(DICTIONARIES.ru)) {
      if (/project checkout/i.test(english)) expect(text, english).not.toMatch(/чекаут/i);
    }
  });
});

describe("the localhost hint under Settings → General → Links (#79)", () => {
  // bb builds the hint from a template literal with two URLs: the example and
  // the same URL on the host the window was opened with ("…For example:
  // ${"http://localhost:3000/"} → ${rewritten}"). The extractor skips such
  // literals, so the hint is a template in every language, not a snapshot key.
  const english =
    "When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: http://localhost:3000/ → http://192.168.1.20:3000/";
  const expected: Record<string, string> = {
    ru: "Если включено, URL-адреса localhost переписываются на тот же хост или IP-адрес, по которому ты открываешь BB. Например: http://localhost:3000/ → http://192.168.1.20:3000/",
    de: "Wenn aktiviert, werden localhost-URLs auf denselben Host bzw. dieselbe IP-Adresse umgeschrieben, über die du BB öffnest. Beispiel: http://localhost:3000/ → http://192.168.1.20:3000/",
    "zh-CN": "启用后，localhost URL 会改写为你打开 BB 时所用的主机或 IP 地址。例如：http://localhost:3000/ → http://192.168.1.20:3000/",
    ja: "有効にすると、localhost の URL が、BB を開くときに使っているホストまたは IP アドレスに書き換えられます。例：http://localhost:3000/ → http://192.168.1.20:3000/",
    uk: "Якщо ввімкнено, URL-адреси localhost переписуються на той самий хост або IP-адресу, через які ти відкриваєш BB. Наприклад: http://localhost:3000/ → http://192.168.1.20:3000/",
    es: "Si está activado, las URL de localhost se reescriben para usar el mismo host o dirección IP con que abres BB. Por ejemplo: http://localhost:3000/ → http://192.168.1.20:3000/",
    "pt-BR": "Quando ativado, URLs de localhost são reescritas para usar o mesmo host ou endereço IP que você usa para abrir o BB. Por exemplo: http://localhost:3000/ → http://192.168.1.20:3000/",
    ko: "켜면 localhost URL이 BB를 열 때 사용하는 호스트나 IP 주소로 다시 작성됩니다. 예: http://localhost:3000/ → http://192.168.1.20:3000/",
    "zh-TW": "啟用後，localhost URL 會改寫為你開啟 BB 時使用的主機或 IP 位址。例如：http://localhost:3000/ → http://192.168.1.20:3000/",
  };

  it("has a table for every language", () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, translated] of Object.entries(expected)) {
    it(`translates it in ${locale} and keeps both URLs as bb wrote them`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      expect(translateValue(DICTIONARIES[key], english, matcher)).toBe(translated);
      const named = english.replace("192.168.1.20", "studio-mac.tailnet-1234.ts.net");
      expect(translateValue(DICTIONARIES[key], named, matcher)).toContain(
        "http://localhost:3000/ → http://studio-mac.tailnet-1234.ts.net:3000/",
      );
      // A host name over 51 characters made the URL exceed the 64
      // characters a {name} took (#141).
      const url = "http://engineering-workstation-12345.dev.eu-west.example.com:3000/";
      expect(url).toHaveLength(66);
      expect(translateValue(DICTIONARIES[key], english.replace("http://192.168.1.20:3000/", url), matcher)).toContain(
        `http://localhost:3000/ → ${url}`,
      );
    });
  }
});

describe("MCP connection labels with a long name (#141)", () => {
  // bb 0.52.0's MCP connection form and server take names of up to 80
  // characters (`max(80)`); a {name} took 64.
  const labels = ["Sign in to {name}", "Who can use {name}", "Connections in {name}"];
  const names = [64, 65, 80].map((length) => `Finance EU ${"x".repeat(length - 11)}`);

  for (const locale of Object.keys(DICTIONARIES) as (keyof typeof PATTERNS)[]) {
    it(`translates them in ${locale} with names of 64, 65 and 80 characters`, () => {
      const matcher = compilePatterns(locale, PATTERNS[locale]);
      for (const template of labels) {
        const short = translateValue(DICTIONARIES[locale], template.replace("{name}", "Linear"), matcher);
        expect(short, template).not.toBeNull();
        for (const name of names) {
          expect(
            translateValue(DICTIONARIES[locale], template.replace("{name}", name), matcher),
            `${template}: ${name.length}`,
          ).toBe(short!.replace("Linear", name));
        }
        // A no-break space and two spaces stay as bb wrote them.
        for (const name of ["Finance\u00a0EU", "Finance  EU"]) {
          expect(translateValue(DICTIONARIES[locale], template.replace("{name}", name), matcher)).toBe(
            short!.replace("Linear", name),
          );
        }
      }
    });
  }
});

describe("Japanese runtime strings of bb 0.52.0 (#78)", () => {
  const matcher = compilePatterns("ja", PATTERNS.ja);
  const ja = (english: string) => translateValue(DICTIONARIES.ja, english, matcher);

  it("translates the interface of built-in plugins that bb 0.52.0 loads from chunks", () => {
    // Account Pooler, bb connect, the Git panel, Automations, Skills, bb harness.
    expect(ja("No accounts yet.")).toBe("まだアカウントがありません。");
    expect(ja("Pair your phone")).toBe("スマートフォンをペアリング");
    expect(ja("Uncommitted changes")).toBe("コミットされていない変更");
    expect(ja("Delete automation?")).toBe("オートメーションを削除しますか？");
    expect(ja("Model providers")).toBe("モデルプロバイダー");
    // A sentence bb splits around a link reads as a label and a value.
    expect(ja("Finish signing in on")).toBe("次のサイトでサインインを完了：");
  });

  it("translates thread status rows that the bb server sends", () => {
    expect(ja("Context compacted")).toBe("コンテキストを圧縮しました");
    expect(ja("Provider rate limit reached")).toBe("プロバイダーのレート制限に達しました");
    expect(ja("Turn is not steerable")).toBe("このターンには割り込めません");
  });

  it("translates labels bb builds around one of its own labels", () => {
    expect(ja("Clear shortcut for Archive thread")).toBe("「スレッドをアーカイブ」のショートカットをクリア");
    expect(ja("Reset shortcut for Toggle sidebar")).toBe("「サイドバーの表示を切り替え」のショートカットをリセット");
    expect(ja("Change status, currently In Review")).toBe("ステータスを変更（現在：レビュー中）");
  });

  it("translates both footer actions of every item that can be in the sidebar footer", () => {
    // bb 0.52.0: Settings, Mobile apps, Report a bug, and the footer items of
    // the Provider usage and server switcher plugins. Adding and removing are
    // the same button in its two states, so neither may fall back to English.
    const items: Record<string, string> = {
      Settings: "設定",
      "Mobile apps": "モバイルアプリ",
      "Report a bug": "バグを報告",
      "Provider usage": "プロバイダーの使用量",
      Servers: "サーバー",
    };
    const hints = nameHintsFor("ja")!;
    for (const [item, label] of Object.entries(items)) {
      expect(ja(item)).toBe(label);
      // The buttons and the handle are name hints of the row's label as
      // the row shows it (`sortable`, #208, #243): a section or a plugin's
      // item named "Settings" keeps its name there.
      for (const english of [`Add ${item} to footer`, `Remove ${item} from footer`, `Reorder ${item}`]) {
        expect(ja(english), english).toBeNull();
      }
      expect(hints.translate("sortable", `Add ${item} to footer`, item, label)).toBe(`「${label}」をフッターに追加`);
      expect(hints.translate("sortable", `Remove ${item} from footer`, item, label)).toBe(`「${label}」をフッターから削除`);
      expect(hints.translate("sortable", `Reorder ${item}`, item, label)).toBe(`「${label}」を並べ替え`);
    }
  });

  it("leaves hints around a plugin's name to the engine, which knows whose name it is", () => {
    // A third-party plugin may share a built-in plugin's name ("Memory"); an
    // exact key would rename it inside the hint while its card keeps the name.
    for (const english of ["Open Memory details", "Memory plugin details", "Workflows settings"]) {
      expect(DICTIONARIES.ja[english]).toBeUndefined();
    }
    // A product name stays as it is, so it is safe whoever owns the plugin.
    expect(ja("Open GitHub details")).toBe("GitHub の詳細を開く");
  });

  it("translates the bulk-archive notice and the command palette's plugin line by template", () => {
    expect(ja("Archived 1 thread")).toBe("1件のスレッドをアーカイブしました");
    expect(ja("Archived 12 threads")).toBe("12件のスレッドをアーカイブしました");
    expect(ja("Plugin: bb--git")).toBe("プラグイン：bb--git");
  });
});

describe("the bulk-archive notice and a plugin command's description (Settings → Keyboard) in ru, de, zh-CN and zh-TW (#161)", () => {
  // Templates in place of the exact keys "Archived 1 thread", "Plugin: bb--git"
  // and "Plugin: live-call", which covered single cases only; and bb harness's
  // sign-in status of a provider, which bb writes as one text with its count
  // of models (`yr` in the bb-harness chunk).
  const CASES: Record<"ru" | "de" | "zh-CN" | "zh-TW", Record<string, string>> = {
    ru: {
      "Archived 1 thread": "1 тред перемещён в архив",
      "Archived 3 threads": "3 треда перемещены в архив",
      "Archived 12 threads": "12 тредов перемещено в архив",
      "Archived 21 threads": "21 тред перемещён в архив",
      "Plugin: bb--git": "Плагин: bb--git",
      "Plugin: account-pool": "Плагин: account-pool",
      "Signed in with an API key, 1 model": "Вход по ключу API, 1 модель",
      "Signed in with a subscription, 3 models": "Вход по подписке, 3 модели",
      "Signed in, 12 models": "Вход выполнен, 12 моделей",
    },
    de: {
      "Archived 1 thread": "1 Thread archiviert",
      "Archived 12 threads": "12 Threads archiviert",
      "Plugin: bb--git": "Plugin: bb--git",
      "Signed in with an API key, 1 model": "Mit einem API-Schlüssel angemeldet, 1 Modell",
      "Signed in with a subscription, 2 models": "Mit einem Abo angemeldet, 2 Modelle",
      "Signed in, 4 models": "Angemeldet, 4 Modelle",
    },
    "zh-CN": {
      "Archived 1 thread": "已归档 1 个对话",
      "Archived 12 threads": "已归档 12 个对话",
      "Plugin: bb--git": "插件：bb--git",
      "Plugin: live-call": "插件：live-call",
      "Signed in with an API key, 1 model": "已通过 API 密钥登录，1 个模型",
      "Signed in with a subscription, 5 models": "已通过订阅登录，5 个模型",
    },
    "zh-TW": {
      "Archived 1 thread": "已封存 1 個對話",
      "Archived 12 threads": "已封存 12 個對話",
      "Plugin: bb--git": "外掛：bb--git",
      "Plugin: live-call": "外掛：live-call",
      "Signed in with an API key, 1 model": "已透過 API 金鑰登入，1 個模型",
      "Signed in with a subscription, 5 models": "已透過訂閱登入，5 個模型",
      "Signed in, 3 models": "已登入，3 個模型",
    },
  };
  for (const [lang, cases] of Object.entries(CASES) as ["ru" | "de" | "zh-CN" | "zh-TW", Record<string, string>][]) {
    it(`translates them by template in ${lang}`, () => {
      const matcher = compilePatterns(lang, PATTERNS[lang]);
      for (const [english, expected] of Object.entries(cases)) {
        expect(DICTIONARIES[lang][english]).toBeUndefined();
        // German keeps "Plugin:": the template matches and leaves the text as it is (null).
        expect(translateValue(DICTIONARIES[lang], english, matcher) ?? english).toBe(expected);
        expect(matcher.translate(english)).toBe(expected);
      }
    });
  }

  it("translates the sign-in status without models by exact entries", () => {
    const tail = ", but this provider offers no models for that kind of sign-in";
    expect(DICTIONARIES.ru[`Signed in${tail}`]).toBe("Вход выполнен, но у этого провайдера нет моделей для такого способа входа");
    expect(DICTIONARIES.de[`Signed in with an API key${tail}`]).toBe(
      "Mit einem API-Schlüssel angemeldet, aber dieser Anbieter bietet für diese Art der Anmeldung keine Modelle an",
    );
    expect(DICTIONARIES["zh-CN"][`Signed in with a subscription${tail}`]).toBe("已通过订阅登录，但此提供商没有适用于这种登录方式的模型");
    expect(DICTIONARIES["zh-TW"][`Signed in with an API key${tail}`]).toBe("已透過 API 金鑰登入，但此提供者沒有適用於這種登入方式的模型");
    expect(DICTIONARIES["zh-TW"][`Signed in${tail}`]).toBe("已登入，但此提供者沒有適用於這種登入方式的模型");
  });
});

describe("bb 0.52.0 chunk strings, ja's runtime keys and the templates of #161 in pt-BR and ko", () => {
  const LANGS = ["pt-BR", "ko"] as const;
  const matchers = Object.fromEntries(LANGS.map((lang) => [lang, compilePatterns(lang, PATTERNS[lang])]));
  const tr = (lang: (typeof LANGS)[number], english: string) =>
    translateValue(DICTIONARIES[lang], english, matchers[lang]) ?? english;

  it("translates every key of ja's runtime strings (dict/ja/src/bb-0.52-04.json)", () => {
    const keys: { en: string }[] = JSON.parse(
      readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "dict", "ja", "src", "bb-0.52-04.json"), "utf8"),
    );
    // Brazilian Portuguese "offline" reads the same as English, like German.
    const same: Record<string, readonly string[]> = { "pt-BR": ["offline"], ko: [] };
    for (const lang of LANGS) {
      const missing = keys.map((entry) => entry.en).filter((english) => tr(lang, english) === english);
      expect(missing, lang).toEqual(same[lang]);
    }
  });

  it("translates the bulk-archive notice, a plugin command's description and bb harness's sign-in status by template", () => {
    const CASES: Record<(typeof LANGS)[number], Record<string, string>> = {
      "pt-BR": {
        "Archived 1 thread": "1 conversa arquivada",
        "Archived 12 threads": "12 conversas arquivadas",
        "Plugin: bb--git": "Plugin: bb--git",
        "Signed in with an API key, 1 model": "Conectado com chave de API, 1 modelo",
        "Signed in with a subscription, 3 models": "Conectado com assinatura, 3 modelos",
        "Signed in, 12 models": "Conectado, 12 modelos",
      },
      ko: {
        "Archived 1 thread": "스레드 1개 보관됨",
        "Archived 12 threads": "스레드 12개 보관됨",
        "Plugin: account-pool": "플러그인: account-pool",
        "Signed in with an API key, 1 model": "API 키로 로그인됨, 모델 1개",
        "Signed in with a subscription, 3 models": "구독으로 로그인됨, 모델 3개",
        "Signed in, 12 models": "로그인됨, 모델 12개",
      },
    };
    for (const lang of LANGS) {
      for (const [english, expected] of Object.entries(CASES[lang])) {
        expect(DICTIONARIES[lang][english], english).toBeUndefined();
        expect(tr(lang, english)).toBe(expected);
        expect(matchers[lang].translate(english)).toBe(expected);
      }
    }
  });

  it("translates the sign-in status without models by exact entries", () => {
    const tail = ", but this provider offers no models for that kind of sign-in";
    expect(DICTIONARIES["pt-BR"][`Signed in with an API key${tail}`]).toBe(
      "Conectado com chave de API, mas este provedor não oferece modelos para esse tipo de login",
    );
    expect(DICTIONARIES.ko[`Signed in${tail}`]).toBe("로그인됨, 하지만 이 공급자에는 이 로그인 방식으로 쓸 수 있는 모델이 없음");
  });

  it("translates the built-in plugins' chunk strings", () => {
    expect(tr("pt-BR", "No accounts yet.")).toBe("Nenhuma conta ainda.");
    expect(tr("pt-BR", "Uncommitted changes")).toBe("Alterações sem commit");
    expect(tr("pt-BR", "Model providers")).toBe("Provedores de modelos");
    expect(tr("ko", "Pair your phone")).toBe("휴대폰 페어링");
    expect(tr("ko", "Delete automation?")).toBe("자동화를 삭제하시겠습니까?");
    // A sentence bb splits around a link reads as a label and a value.
    expect(tr("ko", "Finish signing in on")).toBe("다음에서 로그인을 완료하세요:");
  });
});

/**
 * uk and es take what ja got in #159 (#161): the strings the bb 0.52.0
 * snapshot gained from the chunks of built-in plugins, the runtime strings
 * of `dict/ja/src/bb-0.52-04.json`, bb harness's sign-in status, and the
 * bulk-archive and plugin-command templates.
 */
const RUNTIME_052: readonly string[] = (
  JSON.parse(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "dict", "ja", "src", "bb-0.52-04.json"), "utf8"),
  ) as { en: string }[]
).map((entry) => entry.en);

const STRINGS_052: Record<"uk" | "es", Record<string, string>> = {
  uk: {
    "No accounts yet.": "Облікових записів ще немає.",
    "Pair your phone": "Сполучити телефон",
    "Uncommitted changes": "Незакомічені зміни",
    "Delete automation?": "Видалити автоматизацію?",
    "Model providers": "Провайдери моделей",
    "Finish signing in on": "Заверши вхід на",
    "Context compacted": "Контекст стиснуто",
    "Turn is not steerable": "Цей хід не можна скерувати",
    "Clear shortcut for Archive thread": "Очистити сполучення для «Архівувати тред»",
    "Change status, currently In Review": "Змінити статус, зараз: На рев’ю",
    "Archived 1 thread": "Архівовано 1 тред",
    "Archived 3 threads": "Архівовано 3 треди",
    "Archived 5 threads": "Архівовано 5 тредів",
    "Archived 21 threads": "Архівовано 21 тред",
    "Plugin: bb--git": "Плагін: bb--git",
    "Signed in with an API key, 1 model": "Вхід виконано з API-ключем, 1 модель",
    "Signed in with a subscription, 3 models": "Вхід виконано з підпискою, 3 моделі",
    "Signed in, 12 models": "Вхід виконано, 12 моделей",
    "Signed in, but this provider offers no models for that kind of sign-in":
      "Вхід виконано, але цей провайдер не має моделей для такого способу входу",
  },
  es: {
    "No accounts yet.": "Aún no hay cuentas.",
    "Pair your phone": "Vincular tu teléfono",
    "Uncommitted changes": "Cambios sin commit",
    "Delete automation?": "¿Eliminar la automatización?",
    "Model providers": "Proveedores de modelos",
    "Finish signing in on": "Termina de iniciar sesión en",
    "Context compacted": "Contexto compactado",
    "Turn is not steerable": "Este turno no se puede guiar",
    "Clear shortcut for Archive thread": "Quitar el atajo de «Archivar hilo»",
    "Change status, currently In Review": "Cambiar estado, actualmente: En revisión",
    "Archived 1 thread": "1 hilo archivado",
    "Archived 12 threads": "12 hilos archivados",
    "Signed in with an API key, 1 model": "Sesión iniciada con una clave de API, 1 modelo",
    "Signed in with a subscription, 3 models": "Sesión iniciada con una suscripción, 3 modelos",
    "Signed in with an API key, but this provider offers no models for that kind of sign-in":
      "Sesión iniciada con una clave de API, pero este proveedor no ofrece modelos para ese tipo de inicio de sesión",
  },
};

const PLUGIN_DETAILS_052: Record<"uk" | "es", string> = {
  uk: "Подробиці про плагін «GitHub»",
  es: "Ver detalles del plugin «GitHub»",
};

describe.each(["uk", "es"] as const)("bb 0.52.0 chunk and runtime strings in %s (#161)", (locale) => {
  const matcher = patternsFor(locale);
  const t = (english: string) => translateValue(DICTIONARIES[locale], english, matcher);

  it.each(Object.entries(STRINGS_052[locale]))("translates %j", (english, expected) => {
    expect(t(english)).toBe(expected);
  });

  it("translates every runtime string ja translates, by key or by template", () => {
    // "Open GitHub details" is the hint of a plugin's card: a name hint of
    // the place `plugin`, which knows whose name it is (#162, #208).
    const missing = RUNTIME_052.filter((english) => english !== "Open GitHub details" && t(english) === null);
    expect(missing).toEqual([]);
    expect(nameHintsFor(locale)!.translate("plugin", "Open GitHub details", "GitHub")).toBe(PLUGIN_DETAILS_052[locale]);
  });

  it("has a plugin command's description (Settings → Keyboard) as a template", () => {
    // Spanish says "Plugin: bb--git" as English does: the template keeps it
    // as written on purpose (README, "same as English").
    expect(PATTERNS[locale].some((entry) => entry.en === "Plugin: {name}")).toBe(true);
  });
});

describe.each(REGISTRY)("pieces %s keeps English so their lines do not mix languages (#161, #330)", (locale) => {
  // bb connect's link inside an English message ("Your <x> account has
  // reached its machine limit. <link> in the dashboard, then try again."):
  // a row cannot cross the link (#164). The Account Pooler hub's "not
  // accepting" reads only in the hub line's rows (rows-dictionary.test.ts),
  // its " · refreshing…" after them as an exact entry.
  const matcher = compilePatterns(locale, PATTERNS[locale]);
  for (const english of ["Revoke a device you no longer use", "not accepting"]) {
    it(`leaves "${english}" as it is`, () => {
      expect(translateValue(DICTIONARIES[locale], english, matcher) ?? english).toBe(english);
    });
  }
  it('translates "· refreshing…"', () => {
    expect(translateValue(DICTIONARIES[locale], "· refreshing…", matcher) ?? "· refreshing…").not.toBe("· refreshing…");
  });
});

describe.each(REGISTRY)("the Git panel's file filter example in %s (#332)", (locale) => {
  // bb's Git plugin splits the filter on "," (bb 0.52.0): the example keeps
  // the separators the user types half-width, never "、" or "，".
  it("shows the patterns as bb reads them", () => {
    const english = "Filter files, e.g. *.md, docs/**, !*.test.ts";
    const shown = translateValue(DICTIONARIES[locale], english, compilePatterns(locale, PATTERNS[locale])) ?? english;
    expect(shown).toContain("*.md, docs/**, !*.test.ts");
  });
});

describe("machine types Laptop and Cloud, and Desktop for both meanings (#148)", () => {
  // bb 0.52.0 labels a machine's kind with {laptop: "Laptop", desktop:
  // "Desktop", server: "Server", cloud: "Cloud"}: the Machine type select in
  // the machine settings and the machine kind elsewhere. "Desktop" is also
  // the desktop app (Settings → Keyboard badge and Web/Desktop labels, the
  // Updates card title), so one value per language has to read right in both.
  const MACHINE_TYPES: Record<string, Record<"Laptop" | "Desktop" | "Server" | "Cloud", string>> = {
    ru: { Laptop: "Ноутбук", Desktop: "ПК", Server: "Сервер", Cloud: "Облако" },
    uk: { Laptop: "Ноутбук", Desktop: "ПК", Server: "Сервер", Cloud: "Хмара" },
    de: { Laptop: "Laptop", Desktop: "Desktop", Server: "Server", Cloud: "Cloud" },
    es: { Laptop: "Portátil", Desktop: "Escritorio", Server: "Servidor", Cloud: "Nube" },
    "pt-BR": { Laptop: "Notebook", Desktop: "Desktop", Server: "Servidor", Cloud: "Nuvem" },
    ja: { Laptop: "ノートPC", Desktop: "デスクトップ", Server: "サーバー", Cloud: "クラウド" },
    ko: { Laptop: "노트북", Desktop: "데스크톱", Server: "서버", Cloud: "클라우드" },
    "zh-CN": { Laptop: "笔记本电脑", Desktop: "桌面端", Server: "服务器", Cloud: "云端" },
    "zh-TW": { Laptop: "筆電", Desktop: "電腦", Server: "伺服器", Cloud: "雲端" },
  };

  it("has a table for every language", () => {
    expect(Object.keys(MACHINE_TYPES).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  it("keeps Laptop and Cloud out of dict/source/not-ui.json", () => {
    expect(NOT_UI).not.toContain("Laptop");
    expect(NOT_UI).not.toContain("Cloud");
  });

  for (const [locale, expected] of Object.entries(MACHINE_TYPES)) {
    it(`${locale}: shows every machine type in its language`, () => {
      const dictionary = DICTIONARIES[locale as keyof typeof DICTIONARIES];
      for (const [english, shown] of Object.entries(expected)) {
        // A value the same as English is not emitted: bb's word stays.
        expect(translateValue(dictionary, english) ?? english, english).toBe(shown);
      }
    });
  }

  // With no type chosen, the select shows bb's detection, "<type> (detected)",
  // and the warning switch describes the type's default: one text node each.
  const DETECTED = ["Laptop", "Desktop", "Server", "Cloud", "Unknown"].map((type) => `${type} (detected)`);
  const DEFAULTS = ["laptops: off.", "desktops: on.", "servers: on.", "cloud machines: on.", "machines of unknown type: on."].map(
    (tail) => `Show a warning in the sidebar while this machine is offline. Default for ${tail}`,
  );

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: translates the detected type and the default of the offline warning`, () => {
      for (const key of [...DETECTED, ...DEFAULTS]) {
        expect(translateValue(dictionary, key), key).not.toBeNull();
      }
    });
  }

  it("names the detected type as the select's options do", () => {
    for (const [locale, types] of Object.entries(MACHINE_TYPES)) {
      const dictionary = DICTIONARIES[locale as keyof typeof DICTIONARIES];
      for (const [english, shown] of Object.entries(types)) {
        expect(translateValue(dictionary, `${english} (detected)`), `${locale} ${english}`).toContain(shown);
      }
    }
  });

  it("uk and Chinese Desktop name neither a badge-only phrase nor the desktop screen", () => {
    expect(translateValue(DICTIONARIES.uk, "Desktop")).not.toBe("Для ПК");
    expect(translateValue(DICTIONARIES["zh-CN"], "Desktop")).not.toBe("桌面");
    expect(translateValue(DICTIONARIES["zh-TW"], "Desktop")).not.toBe("桌面");
  });
});

describe("bulk thread menu header (#150)", () => {
  // bb 0.52.0 renders the header as two text nodes of one element: the count
  // (`1 thread`, `${n} threads`) and " selected". " selected" stays English on
  // its own (dict/exclude.json), so only a row entry translates the header.
  const HEADER: Record<string, Record<number, readonly [string, string]>> = {
    ru: { 1: ["Выбрано: 1 тред", ""], 3: ["Выбрано: 3 треда", ""], 5: ["Выбрано: 5 тредов", ""] },
    uk: { 1: ["Вибрано: 1 тред", ""], 3: ["Вибрано: 3 треди", ""], 5: ["Вибрано: 5 тредів", ""] },
    de: { 1: ["1 Thread", "ausgewählt"], 3: ["3 Threads", "ausgewählt"], 5: ["5 Threads", "ausgewählt"] },
    es: { 1: ["1 hilo", "seleccionado"], 3: ["3 hilos", "seleccionados"], 5: ["5 hilos", "seleccionados"] },
    "pt-BR": { 1: ["1 conversa", "selecionada"], 3: ["3 conversas", "selecionadas"], 5: ["5 conversas", "selecionadas"] },
    ja: { 1: ["1件のスレッドを選択中", ""], 3: ["3件のスレッドを選択中", ""], 5: ["5件のスレッドを選択中", ""] },
    ko: { 1: ["스레드 1개", "선택됨"], 3: ["스레드 3개", "선택됨"], 5: ["스레드 5개", "선택됨"] },
    "zh-CN": { 1: ["已选择 1 个对话", ""], 3: ["已选择 3 个对话", ""], 5: ["已选择 5 个对话", ""] },
    "zh-TW": { 1: ["已選取 1 個對話", ""], 3: ["已選取 3 個對話", ""], 5: ["已選取 5 個對話", ""] },
  };

  it("has a table for every language", () => {
    expect(Object.keys(HEADER).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  it("keeps the bare fragment \"selected\" excluded", () => {
    expect(EXCLUDED.map(({ en }) => normalizeKey(en))).toContain("selected");
  });

  for (const [locale, counts] of Object.entries(HEADER)) {
    it(`${locale}: has a row entry for both pieces, with its plural forms`, () => {
      const rules = compileRows(locale, ROWS[locale as keyof typeof ROWS], {
        onInvalid: (error) => {
          throw error;
        },
      });
      expect(rules).not.toBeNull();
      for (const [count, expected] of Object.entries(counts)) {
        const english = count === "1" ? "1 thread" : `${count} threads`;
        const pieces = [
          { text: english, raw: english, locked: false },
          { text: "selected", raw: " selected", locked: false },
        ];
        const match = rules!.match(pieces, 0);
        expect(match, english).not.toBeNull();
        expect(match!.start).toBe(0);
        expect(match!.texts, english).toEqual(expected);
      }
    });
  }
});

describe("no user content collected as a label (#125)", () => {
  // The runtime collector once recorded text from a person's own bb: a
  // thread's title (bare, and in the sidebar link "Open <title>"), a
  // machine's, a project's and a file's name, a search query, a command an
  // agent ran, a message, and a review finding. None of them is a bb label
  // (no bundle of bb 0.52.0 has them), and a label that happened to read the
  // same would have been translated as if it were one.
  const COLLECTED = [
    "Create custom light palette",
    "Open Create custom light palette",
    "Open Create custom light palette (unsubmitted draft)",
    "Open Create custom light palette — Thread working",
    "Create custom dark palette",
    "Dubai-PC is offline",
    "Project: BB",
    "Remove image.png",
    "Uploading image.png",
    'Searched for src="["^]+',
    'for src="["^]+',
    "Searched for ^[+-]",
    "Searched for test",
    "Ran bb status --json",
    "bb status --json",
    "Stop. That last message did not land: re-pitch it.",
    "Advisor: Should fix. Sidebar warning and destructive counters are now indistinguishable from success counters. The advisor found a real problem worth fixing, but not a blocking one.",
    "Advisor: No issues. none The advisor reviewed this turn and found nothing actionable.",
    // Not a name, but collected the same way and not in bb 0.52.0 either: a
    // fragment of "<provider>: Loading models..." that hid "Loading models"
    // from the settings search, since both fold to the same key and text.
    ": Loading models...",
  ];

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: has none of them as an exact key`, () => {
      for (const key of COLLECTED) expect(Object.hasOwn(dictionary, key), key).toBe(false);
    });
  }

  it("still translates the project label through its template", () => {
    const matcher = compilePatterns("ru", PATTERNS.ru);
    expect(matcher.translate("Project: BB")).toBe("Проект: BB");
  });

  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`${locale}: translates an attachment's upload status through a template, with its name as written`, () => {
      const matcher = compilePatterns(locale, PATTERNS[locale as keyof typeof PATTERNS]);
      const translated = translateValue(dictionary, "Uploading image.png", matcher);
      expect(translated).not.toBeNull();
      expect(translated).toContain("image.png");
      expect(translated).not.toContain("Uploading");
    });
  }
});

describe("labels around a branch's or a machine's name (#165)", () => {
  // bb 0.52.0 builds them from template literals: the composer's and the
  // Info panel's branch tooltip (thread-detail `SN`, git `Do`), the branch
  // picker's `title` (environment-project-checkout `ct`), the Git status row
  // (git `oi`), the sidebar's machine alert (sidebar-update-preferences
  // `F`), Settings → Updates (SettingsView `hs`) and the dialog that installs
  // bb's CLI skills on one machine (SettingsView `jl`). The keys captured
  // with "master" or "main" in them are gone: templates read any name.
  const BRANCH = "feature/Settings";
  const MACHINE = "Studio Mac";
  const SKILLS = (name: string) =>
    `The skills go in ~/.agents/skills and ~/.claude/skills on ${name}, replacing any copy already there.`;
  const LABELS: { english: string; name: string; words: string[] }[] = [
    { english: `Copy branch name: ${BRANCH}`, name: BRANCH, words: ["Copy branch name"] },
    // German keeps "Detached HEAD" English (its glossary), so no word is checked here.
    { english: "Detached HEAD: 21332a9c0ffee", name: "21332a9c0ffee", words: [] },
    { english: `Empty branch: ${BRANCH}`, name: BRANCH, words: ["Empty branch"] },
    { english: `Current: ${BRANCH}`, name: BRANCH, words: ["Current"] },
    { english: `Checkout branch: ${BRANCH}`, name: BRANCH, words: ["Checkout branch"] },
    { english: `Create a new branch from ${BRANCH}`, name: BRANCH, words: ["Create a new branch"] },
    { english: `Even with ${BRANCH}`, name: BRANCH, words: ["Even with"] },
    { english: `2 ahead of ${BRANCH}`, name: BRANCH, words: ["ahead"] },
    { english: `1 behind ${BRANCH}`, name: BRANCH, words: ["behind"] },
    { english: `2 ahead, 13 behind ${BRANCH}`, name: BRANCH, words: ["ahead", "behind"] },
    // The Commit changes dialog's form of the same counts (git `No`).
    { english: `2 ahead, 13 behind relative to ${BRANCH}`, name: BRANCH, words: ["ahead", "behind", "relative to"] },
    { english: "2 ahead", name: "2", words: ["ahead"] },
    { english: "13 behind", name: "13", words: ["behind"] },
    { english: "2 ahead, 13 behind", name: "13", words: ["ahead", "behind"] },
    { english: `${MACHINE} is offline`, name: MACHINE, words: ["is offline"] },
    { english: `${MACHINE} cleanup failed`, name: MACHINE, words: ["cleanup failed"] },
    { english: `${MACHINE} is offline.`, name: MACHINE, words: ["is offline"] },
    { english: SKILLS(MACHINE), name: MACHINE, words: ["The skills go in", "replacing"] },
  ];
  /** Every language's own words for a few of them: the name as written, the counts in place. */
  const EXPECTED: Record<string, Record<string, string>> = {
    ru: {
      [`Copy branch name: ${BRANCH}`]: `Копировать имя ветки: ${BRANCH}`,
      [`Even with ${BRANCH}`]: `На уровне ${BRANCH}`,
      [`2 ahead, 13 behind ${BRANCH}`]: `Впереди ${BRANCH} на 2, позади на 13`,
      [`${MACHINE} is offline`]: `Машина «${MACHINE}» не в сети`,
      [`${MACHINE} is offline.`]: `${MACHINE} не в сети.`,
      [`2 ahead, 13 behind relative to ${BRANCH}`]: `Впереди ${BRANCH} на 2, позади на 13`,
      ["Detached HEAD: 21332a9c0ffee"]: "Отсоединённый HEAD: 21332a9c0ffee",
    },
    de: {
      [`Copy branch name: ${BRANCH}`]: `Branch-Namen kopieren: ${BRANCH}`,
      [`Current: ${BRANCH}`]: `Aktuell: ${BRANCH}`,
      [`2 ahead, 13 behind ${BRANCH}`]: `2 vor, 13 hinter ${BRANCH}`,
      [`${MACHINE} is offline.`]: `${MACHINE} ist offline.`,
    },
    "zh-CN": {
      [`Even with ${BRANCH}`]: `与 ${BRANCH} 同步`,
      [`2 ahead of ${BRANCH}`]: `领先 ${BRANCH} 2 个提交`,
      [`${MACHINE} is offline`]: `机器“${MACHINE}”已离线`,
      [`2 ahead, 13 behind ${BRANCH}`]: `领先 ${BRANCH} 2 个、落后 13 个提交`,
    },
    ja: {
      [`Current: ${BRANCH}`]: `現在：${BRANCH}`,
      [`1 behind ${BRANCH}`]: `${BRANCH} より 1件遅れ`,
    },
    ko: {
      [`Even with ${BRANCH}`]: `${BRANCH} 브랜치와 같음`,
      [`${MACHINE} is offline`]: `“${MACHINE}” 머신 오프라인`,
    },
    "zh-TW": { [`Copy branch name: ${BRANCH}`]: `複製分支名稱：${BRANCH}` },
    uk: { [`1 behind ${BRANCH}`]: `Позаду ${BRANCH} на 1` },
    es: { [`Even with ${BRANCH}`]: `Al día con ${BRANCH}` },
    "pt-BR": { [`${MACHINE} cleanup failed`]: `Falha na limpeza da máquina “${MACHINE}”` },
  };

  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const translate = (english: string) => translateValue(dictionary, english, patternsFor(locale));

    it(`${locale}: has no key with a branch's or a machine's name in it any more`, () => {
      for (const key of [
        "Copy branch name: master",
        "Current: master",
        "Current (main)",
        "Even with main",
        "Even with master",
        "Dubai-PC is offline",
      ]) {
        expect(Object.hasOwn(dictionary, key), key).toBe(false);
      }
    });

    it(`${locale}: translates each label around the name, kept as written`, () => {
      for (const { english, name, words } of LABELS) {
        expect(patternsFor(locale).match(english), english).not.toBeNull();
        // A translation that reads as bb's English (German's "Detached HEAD") leaves the label as it is.
        const translated = translate(english) ?? english;
        expect(translated, english).toContain(name);
        for (const word of words) expect(translated, english).not.toContain(word);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) expect(translate(english), english).toBe(expected);
    });

    it(`${locale}: keeps a name that reads like a label or a template as written`, () => {
      // A branch named like one of bb's labels, a machine named like a sentence of bb's.
      for (const [english, name] of [
        ["Even with Settings", "Settings"],
        ["Current: Copy branch name", "Copy branch name"],
        ["Copy branch name: Even with main", "Even with main"],
        ["Host is offline is offline", "Host is offline"],
      ]) {
        expect(translate(english), english).toContain(name);
      }
    });

    it(`${locale}: leaves bb's own sentences to their exact entries`, () => {
      // "Host is offline" is bb's label of a composer without a connected
      // machine, not a machine named "Host"; the skills dialog's fallback
      // is bb's words, not a machine's name.
      for (const english of ["Host is offline", "Host is offline.", SKILLS("the selected machine")]) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(translate(english), english).toBe(dictionary[english]);
      }
      expect(translate(SKILLS("the selected machine"))).not.toContain("the selected machine");
      // The branch picker's label pieces bb renders apart (`jr`, `q`): the
      // prefix "Current" before a text node " (" (bb 0.52) or "Current ("
      // as one, "Current:", "Checkout:" and "New branch from:" a span each.
      for (const piece of ["Current", "Current (", "Current:", "Checkout:", "New branch from:"]) {
        expect(translate(piece), piece).not.toBeNull();
      }
    });

    it(`${locale}: leaves an attachment's upload status to its own template for an ordinary file`, () => {
      // "Uploading {name}" and the machine alert's templates never meet on
      // a file's name that holds none of the alert's words (README "Known
      // limitations" for one that does).
      const upload = translate("Uploading offline-notes.pdf");
      expect(upload).toBe(translate("Uploading report.pdf")!.replace("report.pdf", "offline-notes.pdf"));
    });

    it(`${locale}: reads no longer sentence of bb's about a machine with the plain templates`, () => {
      // The usage panel's notices are name hints of their place only.
      for (const english of ["Studio is offline. Showing last update.", "Studio is offline. Usage will refresh when it reconnects."]) {
        expect(patternsFor(locale).match(english), english).toBeNull();
      }
    });
  }
});

describe("Monaco prompt: another file over unsaved edits (#135)", () => {
  // bb renders ["Open ", name, " and discard your unsaved changes?",
  // <Discard and open>, <Cancel>]: three text nodes around the file name.
  // The row fills the two pieces bb writes; the name is a fixed slot and
  // keeps bb's text. `shared` is the wording the sentence takes from the
  // language's «Reload from disk and discard your unsaved changes?».
  const expected: Record<string, { sentence: string; shared: string }> = {
    ru: { sentence: "Открыть other.txt и отбросить несохранённые изменения?", shared: "отбросить несохранённые изменения?" },
    de: {
      sentence: "Datei other.txt öffnen und deine ungespeicherten Änderungen verwerfen?",
      shared: "deine ungespeicherten Änderungen verwerfen?",
    },
    "zh-CN": { sentence: "打开 other.txt 并丢弃未保存的更改？", shared: "丢弃未保存的更改？" },
    "zh-TW": { sentence: "開啟 other.txt 並捨棄未儲存的變更？", shared: "捨棄未儲存的變更？" },
    ja: { sentence: "未保存の変更を破棄して other.txt を開きますか？", shared: "未保存の変更を破棄" },
    ko: { sentence: "저장하지 않은 변경 사항을 버리고 other.txt 파일을 여시겠습니까?", shared: "저장하지 않은 변경 사항을 버리" },
    uk: { sentence: "Відкрити other.txt і відкинути незбережені зміни?", shared: "відкинути незбережені зміни?" },
    es: { sentence: "¿Abrir other.txt y descartar los cambios sin guardar?", shared: "descartar los cambios sin guardar?" },
    "pt-BR": {
      sentence: "Abrir other.txt e descartar suas alterações não salvas?",
      shared: "descartar suas alterações não salvas?",
    },
  };
  const EDGES = /^(\s*)[\s\S]*?(\s*)$/;

  /** What the row shows for bb's three text nodes, or null when no entry matches. */
  function shown(locale: keyof typeof ROWS, raws: readonly string[]): string | null {
    const rules = compileRows(locale, ROWS[locale], {
      onInvalid: (error) => {
        throw error;
      },
    });
    const pieces = raws.map((raw) => ({ text: normalizeKey(raw), raw, locked: false }));
    const match = rules?.match(pieces, 0) ?? null;
    if (match === null) return null;
    expect(match.texts[1], "the file name is a fixed slot").toBeNull();
    return raws
      .map((raw, index) => {
        const text = match.texts[index];
        if (text === null || text === undefined) return raw;
        const [, leading = "", trailing = ""] = EDGES.exec(raw) ?? [];
        return `${leading}${text}${trailing}`;
      })
      .join("");
  }

  it("has a sentence for every language of the registry", () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, { sentence, shared }] of Object.entries(expected)) {
    const key = locale as keyof typeof ROWS;

    it(`${locale}: reads as one sentence around the file name`, () => {
      expect(normalizeKey(shown(key, ["Open ", "other.txt", " and discard your unsaved changes?"]) ?? "")).toBe(sentence);
    });

    it(`${locale}: is worded like the reload prompt`, () => {
      const reload = translateValue(DICTIONARIES[key], "Reload from disk and discard your unsaved changes?");
      expect(reload).toContain(shared);
      expect(sentence).toContain(shared);
    });

    it(`${locale}: keeps any file name as bb wrote it`, () => {
      // A name that is a dictionary key, one with spaces, a dotfile.
      for (const name of ["Settings", "my notes  v2.md", ".env", "Open"]) {
        const text = shown(key, ["Open ", name, " and discard your unsaved changes?"]);
        expect(text, name).not.toBeNull();
        expect(text, name).toContain(name);
        expect(text, name).not.toMatch(/and discard|__BB_/);
      }
    });
  }

  it("leaves the fragment alone in the shared exclusions", () => {
    // Without the row, the tail stays English rather than half-translated.
    expect(EXCLUDED.some((entry: { en: string }) => entry.en === "and discard your unsaved changes?")).toBe(true);
  });
});

describe("approval card detail lines (#136)", () => {
  // bb builds them as template literals: one text node per line
  // (`<li>`). The label is translated, the value (an item id, a command, a
  // path) stays as it is. null: the line stays English.
  const lines = [
    "Item: dadeaa3aa9-i17",
    "Command: npm test",
    "Action: Read src/app.ts",
    "Write root: /tmp/demo",
    "Session grant: Write 1 path",
    "Session grant: Read 3 paths",
    "Session grant: Network access",
  ] as const;
  const expected: Record<string, readonly (string | null)[]> = {
    ru: [
      "Элемент: dadeaa3aa9-i17",
      "Команда: npm test",
      "Действие: Read src/app.ts",
      "Корень записи: /tmp/demo",
      "Разрешение на сессию: запись 1 пути",
      "Разрешение на сессию: чтение 3 путей",
      "Разрешение на сессию: доступ к сети",
    ],
    de: [
      "Element: dadeaa3aa9-i17",
      "Befehl: npm test",
      "Aktion: Read src/app.ts",
      "Schreibbereich: /tmp/demo",
      "Freigabe für die Sitzung: 1 Pfad schreiben",
      "Freigabe für die Sitzung: 3 Pfade lesen",
      "Freigabe für die Sitzung: Netzwerkzugriff",
    ],
    "zh-CN": [
      "条目：dadeaa3aa9-i17",
      "命令：npm test",
      "操作：Read src/app.ts",
      "写入根目录：/tmp/demo",
      "会话授权：写入 1 个路径",
      "会话授权：读取 3 个路径",
      "会话授权：网络访问",
    ],
    "zh-TW": [
      "項目：dadeaa3aa9-i17",
      "命令：npm test",
      "操作：Read src/app.ts",
      "寫入根目錄：/tmp/demo",
      "工作階段授權：寫入 1 個路徑",
      "工作階段授權：讀取 3 個路徑",
      "工作階段授權：網路存取",
    ],
    ja: [
      "項目：dadeaa3aa9-i17",
      "コマンド：npm test",
      "操作：Read src/app.ts",
      "書き込みルート：/tmp/demo",
      "セッション単位の許可：1件のパスへの書き込み",
      "セッション単位の許可：3件のパスの読み取り",
      "セッション単位の許可：ネットワークアクセス",
    ],
    ko: [
      "항목: dadeaa3aa9-i17",
      "명령: npm test",
      "작업: Read src/app.ts",
      "쓰기 루트: /tmp/demo",
      "세션 허용: 경로 1개 쓰기",
      "세션 허용: 경로 3개 읽기",
      "세션 허용: 네트워크 액세스",
    ],
    uk: [
      "Елемент: dadeaa3aa9-i17",
      "Команда: npm test",
      "Дія: Read src/app.ts",
      "Корінь запису: /tmp/demo",
      "Дозвіл на сеанс: запис 1 шляху",
      "Дозвіл на сеанс: читання 3 шляхів",
      "Дозвіл на сеанс: доступ до мережі",
    ],
    es: [
      "Elemento: dadeaa3aa9-i17",
      "Comando: npm test",
      "Acción: Read src/app.ts",
      "Raíz de escritura: /tmp/demo",
      "Permiso de sesión: escribir 1 ruta",
      "Permiso de sesión: leer 3 rutas",
      "Permiso de sesión: acceso a la red",
    ],
    "pt-BR": [
      // "Item" is the same word in Portuguese: no entry, the line stays as it is.
      null,
      "Comando: npm test",
      "Ação: Read src/app.ts",
      "Raiz de gravação: /tmp/demo",
      "Permissão da sessão: gravar 1 caminho",
      "Permissão da sessão: ler 3 caminhos",
      "Permissão da sessão: acesso à rede",
    ],
  };

  it("has a table for every language of the registry", () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, translations] of Object.entries(expected)) {
    const key = locale as keyof typeof PATTERNS;
    const matcher = compilePatterns(locale, PATTERNS[key]);
    const translate = (english: string) => translateValue(DICTIONARIES[key], english, matcher);

    it(`${locale}: translates the labels and keeps the values`, () => {
      lines.forEach((english, index) => {
        expect(translate(english), english).toBe(translations[index]);
      });
      // Any id stays as bb wrote it, case and punctuation included.
      const item = translate("Item: toolu_01AbC-Xyz.9");
      if (translations[0] !== null) expect(item).toMatch(/ ?toolu_01AbC-Xyz\.9$/);
    });

    it(`${locale}: keeps a session grant of several permissions English`, () => {
      // One template has one plural slot; a half-translated list would read worse.
      expect(translate("Session grant: Read 1 path, Write 2 paths")).toBeNull();
      expect(translate("Session grant: Network access, Write 1 path")).toBeNull();
    });

    it(`${locale}: keeps the provider's reason English`, () => {
      // Claude Code writes it at run time; it is not one of bb's strings and
      // gets no entry (glossary). The card keeps any reason as written, even
      // one that reads like an entry (#170, agent-cards.test.ts).
      expect(translate("Path is outside allowed working directories")).toBeNull();
    });
  }
});

describe("the branch prefix hint under Settings → General → Git (#163)", () => {
  // bb 0.52.0 (SettingsView) builds the hint from a template literal with the
  // prefix the user typed and a fixed example ("…such as ${prefix}${example}.
  // Leave…"), like the Links hint of #79: a template in every language, the
  // branch name passing through as bb wrote it.
  const EXAMPLE = "fix-login-flow-thr_ab12cd34ef";
  const hint = (prefix: string) =>
    `bb puts this in front of every branch it creates for a worktree, such as ${prefix}${EXAMPLE}. Leave it empty for no prefix.`;
  const expected: Record<string, string> = {
    ru: "bb добавляет его в начало каждой ветки, которую создаёт для рабочего дерева, например bb/fix-login-flow-thr_ab12cd34ef. Оставь поле пустым, чтобы обойтись без префикса.",
    de: "bb setzt es vor jeden Branch, den es für einen Worktree erstellt, z. B. bb/fix-login-flow-thr_ab12cd34ef. Lass das Feld leer, wenn du kein Präfix willst.",
    "zh-CN": "bb 会把它加在为工作树创建的每个分支名称前面，例如 bb/fix-login-flow-thr_ab12cd34ef。留空则不加前缀。",
    ja: "bb がワークツリー用に作成するすべてのブランチ名の先頭に付けます（例：bb/fix-login-flow-thr_ab12cd34ef）。空欄にするとプレフィックスなしになります。",
    uk: "bb додає його на початок кожної гілки, яку створює для робочого дерева, наприклад bb/fix-login-flow-thr_ab12cd34ef. Залиш поле порожнім, щоб обійтися без префікса.",
    es: "bb lo antepone a cada rama que crea para un worktree, por ejemplo bb/fix-login-flow-thr_ab12cd34ef. Déjalo vacío para no usar prefijo.",
    "pt-BR": "O bb coloca isto no início de cada branch que cria para um worktree, por exemplo bb/fix-login-flow-thr_ab12cd34ef. Deixe vazio para não usar prefixo.",
    ko: "bb가 워크트리용으로 만드는 모든 브랜치 이름 앞에 붙입니다(예: bb/fix-login-flow-thr_ab12cd34ef). 비워 두면 접두사를 붙이지 않습니다.",
    "zh-TW": "bb 會把它加在為工作樹建立的每個分支名稱前面，例如 bb/fix-login-flow-thr_ab12cd34ef。留空則不加前綴。",
  };

  it("has a table for every language", () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, translated] of Object.entries(expected)) {
    it(`translates it in ${locale} with the branch name as bb wrote it`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      expect(translateValue(DICTIONARIES[key], hint("bb/"), matcher)).toBe(translated);
      // No prefix: the example alone.
      const bare = translateValue(DICTIONARIES[key], hint(""), matcher);
      expect(bare).toBe(translated.replace(`bb/${EXAMPLE}`, EXAMPLE));
      // A prefix over 35 characters next to the 29-character example used
      // to exceed the 64 characters a {name} took; bb allows 64 (#141).
      const long = "team-platform/alexander-arzner/wip/";
      expect(long).toHaveLength(35);
      expect(translateValue(DICTIONARIES[key], hint(long), matcher)).toContain(`${long}${EXAMPLE}`);
      expect(translateValue(DICTIONARIES[key], hint(`${long}x`), matcher)).toContain(`${long}x${EXAMPLE}`);
      const longest = `${long}${"x".repeat(28)}/`;
      expect(longest).toHaveLength(64);
      expect(translateValue(DICTIONARIES[key], hint(longest), matcher)).toContain(`${longest}${EXAMPLE}`);
      // A prefix with a no-break space or two spaces stays as bb wrote it.
      for (const spaced of ["team\u00a0alpha/", "team  alpha/"]) {
        const translated = translateValue(DICTIONARIES[key], hint(spaced), matcher);
        expect(translated).toContain(`${spaced}${EXAMPLE}`);
      }
    });
  }
});

describe("the machine status line in Settings → Machines → a machine (#168)", () => {
  // bb 0.52.0 (MachineSettingsView) joins one line from other helpers' labels:
  // the status ("Online", "Offline · last seen 3h ago", "Paused"), the
  // platform when known, and "paired <relative time>". The template
  // "{label} · paired {label2}" translates each label on its own; the
  // platform and a date pass through.
  const english = [
    "Online · Linux · paired 2m ago",
    "Offline · last seen 3h ago · macOS · paired Yesterday",
    "Online · Windows · paired just now",
    "Offline · last seen Yesterday · WSL · paired 2w ago",
    "Paused · macOS · paired Dec 3",
    "Online · paired 5d ago",
  ];
  // While bb pauses, resumes or removes a machine, the message its server
  // writes (`lifecycle.message`, #174) sits between the status and the
  // platform. bb's own messages are read from the server bundle into the
  // snapshot and translated by their exact key; anything else (a provider's
  // error) stays as the server wrote it.
  const lifecycle = [
    ["Pausing", "Preserving this machine. Active turns will be interrupted and open terminals closed before the filesystem is saved."],
    ["Pausing", "Saving the filesystem before terminating compute."],
    ["Pausing", "Snapshotting the filesystem…"],
    ["Resuming", "Resuming…"],
    ["Resuming", "Restoring the sandbox…"],
    // Written while the phase is still `suspending`, before bb resumes the machine.
    ["Pausing", "Machine suspension was interrupted; recovery will use the last persisted provider resource."],
    ["Cleanup failed", "Environment cleanup failed"],
  ] as const;
  // A provider's own message, which no template reads (bb's messages with a
  // value, "Machine resume failed: …", are templates since #268).
  const unknown = "sandbox sb-1 not found";
  const expected: Record<string, readonly string[]> = {
    ru: [
      "В сети · Linux · сопряжена 2 мин назад",
      "Не в сети · была в сети 3 ч назад · macOS · сопряжена вчера",
      "В сети · Windows · сопряжена только что",
      "Не в сети · была в сети вчера · WSL · сопряжена 2 нед. назад",
      "Приостановлено · macOS · сопряжена Dec 3",
      "В сети · сопряжена 5 дн. назад",
    ],
    de: [
      "Online · Linux · gekoppelt vor 2 Min.",
      "Offline · zuletzt online vor 3 Std. · macOS · gekoppelt gestern",
      "Online · Windows · gekoppelt gerade eben",
      "Offline · zuletzt online gestern · WSL · gekoppelt vor 2 Wochen",
      "Pausiert · macOS · gekoppelt Dec 3",
      "Online · gekoppelt vor 5 Tagen",
    ],
    "zh-CN": [
      "在线 · Linux · 2 分钟前配对",
      "离线 · 上次在线：3 小时前 · macOS · 昨天配对",
      "在线 · Windows · 刚刚配对",
      "离线 · 上次在线：昨天 · WSL · 2 周前配对",
      "已暂停 · macOS · Dec 3配对",
      "在线 · 5 天前配对",
    ],
    ja: [
      "オンライン · Linux · ペアリング：2分前",
      "オフライン · 最終オンライン：3時間前 · macOS · ペアリング：昨日",
      "オンライン · Windows · ペアリング：たった今",
      "オフライン · 最終オンライン：昨日 · WSL · ペアリング：2週間前",
      "一時停止中 · macOS · ペアリング：Dec 3",
      "オンライン · ペアリング：5日前",
    ],
    uk: [
      "У мережі · Linux · сполучена 2 хв тому",
      "Не в мережі · була в мережі 3 год тому · macOS · сполучена вчора",
      "У мережі · Windows · сполучена щойно",
      "Не в мережі · була в мережі вчора · WSL · сполучена 2 тиж. тому",
      "Призупинено · macOS · сполучена Dec 3",
      "У мережі · сполучена 5 дн. тому",
    ],
    es: [
      "Conectada · Linux · vinculada hace 2 min",
      "Sin conexión · última conexión hace 3 h · macOS · vinculada ayer",
      "Conectada · Windows · vinculada hace un momento",
      "Sin conexión · última conexión ayer · WSL · vinculada hace 2 sem",
      "En pausa · macOS · vinculada Dec 3",
      "Conectada · vinculada hace 5 d",
    ],
    "pt-BR": [
      "Online · Linux · pareada há 2 min",
      "Offline · última conexão há 3 h · macOS · pareada ontem",
      "Online · Windows · pareada agora mesmo",
      "Offline · última conexão ontem · WSL · pareada há 2 sem",
      "Pausado · macOS · pareada Dec 3",
      "Online · pareada há 5 d",
    ],
    ko: [
      "온라인 · Linux · 2분 전 페어링",
      "오프라인 · 마지막 접속: 3시간 전 · macOS · 어제 페어링",
      "온라인 · Windows · 방금 페어링",
      "오프라인 · 마지막 접속: 어제 · WSL · 2주 전 페어링",
      "일시 중지됨 · macOS · Dec 3 페어링",
      "온라인 · 5일 전 페어링",
    ],
    "zh-TW": [
      "線上 · Linux · 2 分鐘前配對",
      "離線 · 上次上線：3 小時前 · macOS · 昨天配對",
      "線上 · Windows · 剛剛配對",
      "離線 · 上次上線：昨天 · WSL · 2 週前配對",
      "已暫停 · macOS · Dec 3配對",
      "線上 · 5 天前配對",
    ],
  };

  it("has a table for every language", () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  for (const [locale, translated] of Object.entries(expected)) {
    it(`translates every shape of it in ${locale}`, () => {
      const key = locale as keyof typeof PATTERNS;
      const matcher = patternsFor(key);
      english.forEach((line, index) => {
        expect(translateValue(DICTIONARIES[key], line, matcher), line).toBe(translated[index]);
      });
      const online = translateValue(DICTIONARIES[key], "Online") ?? "Online";
      for (const [status, message] of lifecycle) {
        const line = `${status} · ${message} · Linux · paired 2m ago`;
        const words = DICTIONARIES[key][message];
        expect(words, message).toBeDefined();
        expect(words, message).not.toBe(message);
        expect(translateValue(DICTIONARIES[key], line, matcher), line).toBe(
          translated[0]!
            .replace(online, translateValue(DICTIONARIES[key], status) ?? status)
            .replace(" · Linux · ", ` · ${words} · Linux · `),
        );
      }
      // A message bb's server does not write itself (a provider's step)
      // stays English, the rest of the line is translated around it.
      expect(translateValue(DICTIONARIES[key], `Pausing · ${unknown} · Linux · paired 2m ago`, matcher)).toBe(
        translated[0]!
          .replace(online, translateValue(DICTIONARIES[key], "Pausing") ?? "Pausing")
          .replace(" · Linux · ", ` · ${unknown} · Linux · `),
      );
    });
  }

  it("translates every machine lifecycle message of bb's snapshot in every language", () => {
    // The messages bb's server writes into a machine's row and the steps a
    // machine or environment provider reports (tools/extract-strings.mjs).
    // A bb release that adds one fails here until every language has it.
    const messages = SNAPSHOT.filter(
      ({ where, as }) => (where.includes("server") && as.includes("statusMessage")) || as.includes("report.step"),
    ).map(({ en }) => en);
    expect(messages).toEqual(expect.arrayContaining(lifecycle.map(([, message]) => message)));
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(messages.filter((message) => dictionary[message] === undefined), locale).toEqual([]);
    }
  });

  it("leaves a person's name that ends like the line to its own template", () => {
    // A project named "QA · paired Yesterday": "Project: {name}" keeps it whole.
    for (const locale of Object.keys(expected)) {
      const key = locale as keyof typeof PATTERNS;
      const matcher = patternsFor(key);
      const project = translateValue(DICTIONARIES[key], "Project: QA", matcher);
      expect(project, locale).not.toBeNull();
      expect(translateValue(DICTIONARIES[key], "Project: QA · paired Yesterday", matcher), locale).toBe(
        project!.replace("QA", "QA · paired Yesterday"),
      );
      expect(translateValue(DICTIONARIES[key], "QA · paired 2m ago", matcher), locale).toBeNull();
    }
  });
});

describe("the descriptions of bb's built-in commands in the composer's commands menu (#326)", () => {
  it("translates every one of bb's snapshot in every language", () => {
    // bb's server defines /clear and /compact (`BUILT_IN_PROVIDER_COMMANDS`,
    // tools/extract-strings.mjs). A bb release that adds or rewords one
    // fails here until every language has it.
    const descriptions = SNAPSHOT.filter(({ where, as }) => where.includes("server") && as.includes("description")).map(
      ({ en }) => en,
    );
    expect(descriptions).toEqual(expect.arrayContaining(["Start fresh context in this thread", "Compact context"]));
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(descriptions.filter((description) => dictionary[description] === undefined), locale).toEqual([]);
    }
  });
});

describe("bb's own texts of its server that the popover pass found English (#451)", () => {
  // bb's server access providers in Settings → Machines → "Add a route" and
  // the availabilities a route's or an environment's row shows
  // (tools/extract-strings.mjs `isServerAccessText`). A bb release that adds
  // or rewords one fails here until every language has it.
  const texts = SNAPSHOT.filter(({ where, as }) => where.includes("server") && (as.includes("displayName") || as.includes("message"))).map(
    ({ en }) => en,
  );
  /** Spelled the same in the language: its entry is not emitted, bb's word stays. */
  const SAME_SPELLING: Readonly<Record<string, readonly string[]>> = { es: ["Manual"], "pt-BR": ["Manual"] };

  it("translates every one of bb's snapshot in every language", () => {
    expect(texts).toEqual(
      expect.arrayContaining(["Local network", "Manual", "Add it to let devices on this network reach bb", "This project checkout has no usable git branch."]),
    );
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(texts.filter((text) => dictionary[text] === undefined && !(SAME_SPELLING[locale] ?? []).includes(text)), locale).toEqual([]);
    }
  });

  it("keeps the command in the Local network route's hint as written", () => {
    const hint = "Turn on Require sign-in in Settings → Devices (or run `bb access require-sign-in on`) so bb opens to this network only for signed-in devices";
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(dictionary[hint], locale).toContain("`bb access require-sign-in on`");
      expect(dictionary["Turn on remote access with bb connect on"], locale).toContain("bb connect on");
    }
  });

  it("keeps a description an app shows out of dict/source/not-ui.json", () => {
    // The "New plugin" and "New automation" menus' example briefs (#451): a
    // list's `brief` that bb shows as an item's `description` is filed as
    // `description` too (`shownAs`); only the briefs it sends to the agent
    // alone stay out of the interface.
    const app = (where: string) => where !== "server" && where !== "marketplace" && (!where.startsWith("plugin:") || where.endsWith("/app"));
    const shown = SNAPSHOT.filter(({ where, as }) => as.includes("description") && where.every(app)).map(({ en }) => en);
    expect(shown).toEqual(
      expect.arrayContaining([
        "adds a nav panel that lists my saved prompts and inserts one into the composer on click",
        "checks weekly for stale dependencies and opens an update thread when risk is low",
      ]),
    );
    expect(NOT_UI.filter((text) => shown.includes(text))).toEqual([]);
  });
});

describe("the descriptions of a plugin's agent tools under Capabilities on its page (#342)", () => {
  // A plugin's server registers its agent tools with `agents.registerTool`
  // (`agentToolDescription` of tools/extract-strings.mjs); bb 0.52 lists
  // them on the plugin's page, each with its description.
  const descriptions = SNAPSHOT.filter(({ as }) => as.includes("registerTool.description")).map(({ en }) => en);

  it("translates every one of bb's snapshot in every language", () => {
    // A bb release that adds or rewords one fails here until every
    // language has it.
    expect(descriptions).toEqual(
      expect.arrayContaining([
        "List the MCP servers connected to bb (its MCP connections) that this thread can see: short name, name, address and whether each is on for this thread.",
        'Use this tool to return your final response in the requested structured format. You MUST call this tool exactly once at the end of your response with {"value": ...} to provide the structured output.',
      ]),
    );
    for (const prefix of ["Ask the person to connect a remote MCP server to bb.", "Execute a workflow script", "Use this tool only when you are blocked"]) {
      expect(descriptions.some((description) => description.startsWith(prefix)), prefix).toBe(true);
    }
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(descriptions.filter((description) => dictionary[description] === undefined), locale).toEqual([]);
    }
  });

  it("translates ask-user-question's description with its line breaks", () => {
    // bb renders the description as one text node, line breaks and all.
    const ask = descriptions.find((description) => description.startsWith("Use this tool only when you are blocked"))!;
    const raw = ask.replace("Usage notes: ", "Usage notes:\n").replace(/ - /g, "\n- ").replace(" Preview feature:", "\n\nPreview feature:");
    expect(raw).not.toBe(ask);
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(translateValue(dictionary, raw), locale).toBe(dictionary[ask]);
    }
  });
});

describe("the rest of a plugin's Capabilities on its page (#363)", () => {
  // bb 0.52 lists beside the agent tools a plugin's command with its
  // summary (`cli.register.summary`, tools/extract-strings.mjs
  // `isCliCommandSummary`) and bb's own detail of a skill and of a mention
  // provider (`capabilitySummary.detail`, `isCapabilityDetail`).
  const summaries = SNAPSHOT.filter(({ as }) => as.includes("cli.register.summary")).map(({ en }) => en);
  const details = SNAPSHOT.filter(({ as }) => as.includes("capabilitySummary.detail")).map(({ en }) => en);

  it("translates every command summary and detail of bb's snapshot in every language", () => {
    // A bb release that adds or rewords one fails here until every
    // language has it.
    expect(summaries).toEqual(
      expect.arrayContaining([
        "Run and inspect durable BB workflows",
        "Expose this bb at https://<handle>.getbb.app once it is signed in to your bb account",
        "Reach this bb privately at https://<machine>.<tailnet>.ts.net through Tailscale Serve",
      ]),
    );
    expect(summaries.length).toBeGreaterThanOrEqual(29);
    expect(details).toEqual(["Skill this plugin adds to your agents"]);
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect([...summaries, ...details].filter((text) => !dictionary[text]), locale).toEqual([]);
    }
  });

  it("keeps the summaries out of dict/source/not-ui.json: they are on screen", () => {
    expect(NOT_UI.filter((text) => summaries.includes(text) || details.includes(text))).toEqual([]);
  });

  it("keeps the placeholders of an address as written", () => {
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(dictionary["Expose this bb at https://<handle>.getbb.app once it is signed in to your bb account"], locale).toContain(
        "https://<handle>.getbb.app",
      );
      expect(dictionary["Reach this bb privately at https://<machine>.<tailnet>.ts.net through Tailscale Serve"], locale).toContain(
        "https://<machine>.<tailnet>.ts.net",
      );
    }
  });

  it("translates this plugin's own command summary in every language", () => {
    // server.ts registers `bb i18n` with it; bb shows it on this plugin's page.
    const own = "bb interface translation: dictionary state and untranslated strings";
    const server = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "server.ts"), "utf8");
    expect(server).toContain(`summary: ${JSON.stringify(own)}`);
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(dictionary[own], locale).toBeTruthy();
    }
  });

  it("translates a mention provider's detail with its triggers as written", () => {
    // `Mentions with ${triggers.join(", ")}`: "@" by default, GitHub's "@, #".
    for (const locale of Object.keys(DICTIONARIES)) {
      const key = locale as keyof typeof PATTERNS;
      const matcher = compilePatterns(locale, PATTERNS[key]);
      for (const triggers of ["@", "@, #", "$, !, ~"]) {
        const translated = translateValue(DICTIONARIES[key], `Mentions with ${triggers}`, matcher);
        expect(translated, `${locale} ${triggers}`).not.toBe(`Mentions with ${triggers}`);
        expect(translated, `${locale} ${triggers}`).toContain(triggers);
      }
    }
  });
});

describe("the Provider CLIs badge \"2 to fix\" in Settings → Machines → a machine (#168)", () => {
  // bb 0.52.0 renders the count and " to fix" as two text nodes of one badge;
  // " to fix" stays English on its own (dict/exclude.json), so only a row
  // entry translates the badge.
  const BADGE: Record<string, Record<number, readonly [string, string]>> = {
    ru: { 1: ["1", "требует исправления"], 2: ["2", "требуют исправления"], 5: ["5", "требуют исправления"], 21: ["21", "требует исправления"] },
    de: { 1: ["1", "zu beheben"], 2: ["2", "zu beheben"], 5: ["5", "zu beheben"], 21: ["21", "zu beheben"] },
    "zh-CN": { 1: ["1 项待修复", ""], 2: ["2 项待修复", ""], 5: ["5 项待修复", ""], 21: ["21 项待修复", ""] },
    ja: { 1: ["1件の修正が必要", ""], 2: ["2件の修正が必要", ""], 5: ["5件の修正が必要", ""], 21: ["21件の修正が必要", ""] },
    uk: { 1: ["1", "потребує виправлення"], 2: ["2", "потребують виправлення"], 5: ["5", "потребують виправлення"], 21: ["21", "потребує виправлення"] },
    es: { 1: ["1", "por corregir"], 2: ["2", "por corregir"], 5: ["5", "por corregir"], 21: ["21", "por corregir"] },
    "pt-BR": { 1: ["1", "para corrigir"], 2: ["2", "para corrigir"], 5: ["5", "para corrigir"], 21: ["21", "para corrigir"] },
    ko: { 1: ["1개", "수정 필요"], 2: ["2개", "수정 필요"], 5: ["5개", "수정 필요"], 21: ["21개", "수정 필요"] },
    "zh-TW": { 1: ["1 項待修正", ""], 2: ["2 項待修正", ""], 5: ["5 項待修正", ""], 21: ["21 項待修正", ""] },
  };

  it("has a table for every language", () => {
    expect(Object.keys(BADGE).sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  it("keeps the bare fragment \"to fix\" excluded", () => {
    expect(EXCLUDED.map(({ en }) => normalizeKey(en))).toContain("to fix");
    for (const dictionary of Object.values(DICTIONARIES)) expect(dictionary["to fix"]).toBeUndefined();
  });

  for (const [locale, counts] of Object.entries(BADGE)) {
    it(`${locale}: has a row entry for both pieces, with its plural forms`, () => {
      const rules = compileRows(locale, ROWS[locale as keyof typeof ROWS], {
        onInvalid: (error) => {
          throw error;
        },
      });
      expect(rules).not.toBeNull();
      for (const [count, expected] of Object.entries(counts)) {
        const pieces = [
          { text: count, raw: count, locked: false },
          { text: "to fix", raw: " to fix", locked: false },
        ];
        const match = rules!.match(pieces, 1);
        expect(match, count).not.toBeNull();
        expect(match!.start).toBe(0);
        expect(match!.texts, count).toEqual(expected);
      }
    });
  }
});

describe.each(REGISTRY)("hints around a name in %s (#162, #208)", (locale) => {
  it("has no exact key that renames a plugin inside its hint, or a row's label inside its handle", () => {
    // A third-party plugin may share a built-in plugin's name, a section a
    // footer item's: the name places give these hints around the name as
    // the page shows it (`plugin`, `sortable`), an exact key could not.
    // A key that keeps the name as written is safe ("Einstellungen von Workflows").
    for (const [english, name] of [
      ["Open Memory details", "Memory"],
      ["Memory plugin details", "Memory"],
      ["Workflows settings", "Workflows"],
      ["Open Workflows details", "Workflows"],
      ["Open Keep Awake details", "Keep Awake"],
    ] as const) {
      const value = DICTIONARIES[locale][normalizeKey(english)];
      if (value !== undefined) expect(value, english).toContain(name);
    }
    for (const item of ["Settings", "Servers", "Mobile apps", "Report a bug", "Provider usage"]) {
      for (const english of [
        `Reorder ${item}`,
        `Show ${item} in sidebar`,
        `Show ${item} in footer`,
        `Add ${item} to footer`,
        `Remove ${item} from footer`,
      ]) {
        expect(DICTIONARIES[locale][normalizeKey(english)], english).toBeUndefined();
      }
    }
  });
});

describe("Russian thread page: the compact mode label, a session mode, the open-folder button (#258)", () => {
  const matcher = compilePatterns("ru", PATTERNS.ru);
  const ru = (english: string) => translateValue(DICTIONARIES.ru, english, matcher);

  it("reads the compact label of Accept Edits with the word of the full label", () => {
    expect(ru("Accept Edits")).toBe("Принятие правок");
    expect(ru("Edits")).toBe("Правки");
  });

  it("reads a provider's Build mode next to Plan, on the button and in its hint", () => {
    expect(ru("Build")).toBe("Сборка");
    expect(ru("Plan")).toBe("План");
    expect(ru("Session Mode: Build")).toBe("Режим сессии: Сборка");
    expect(ru("Session Mode: Plan")).toBe("Режим сессии: План");
    // A mode bb shows as the provider wrote it keeps that spelling.
    expect(ru("Session Mode: build")).toBe("Режим сессии: build");
  });

  it("keeps the app's name in the open-folder button and its command", () => {
    // bb 0.52.0: `Open folder in ${target.label} (${shortcut.label})` and
    // `Open folder in ${target.label}`.
    expect(ru("Open folder in Sublime Text (⌘ O)")).toBe("Открыть папку в Sublime Text (⌘ O)");
    expect(ru("Open folder in VS Code")).toBe("Открыть папку в VS Code");
    expect(ru("Open folder in Terminal (Ctrl+Shift+O)")).toBe("Открыть папку в Terminal (Ctrl+Shift+O)");
    expect(ru("Open folder in…")).toBe("Открыть папку в…");
  });
});

describe("the other languages' thread page: the compact mode label, a session mode, the open-folder button (#261)", () => {
  // Each language's compact label keeps the word of its "Accept Edits"; Build
  // pairs with that language's Plan; the app's name and shortcut stay as bb
  // writes them.
  const EXPECTED: Record<
    string,
    {
      acceptEdits: string;
      edits: string;
      build: string;
      plan: string;
      sessionBuild: string;
      sessionPlan: string;
      sessionLowercase: string;
      openWithShortcut: string;
      open: string;
    }
  > = {
    de: {
      acceptEdits: "Bearbeitungen annehmen",
      edits: "Bearbeitungen",
      build: "Build",
      plan: "Plan",
      sessionBuild: "Sitzungsmodus: Build",
      sessionPlan: "Sitzungsmodus: Plan",
      sessionLowercase: "Sitzungsmodus: build",
      openWithShortcut: "Ordner in Sublime Text öffnen (⌘ O)",
      open: "Ordner in VS Code öffnen",
    },
    es: {
      acceptEdits: "Aceptar ediciones",
      edits: "Ediciones",
      build: "Build",
      plan: "Plan",
      sessionBuild: "Modo de sesión: Build",
      sessionPlan: "Modo de sesión: Plan",
      sessionLowercase: "Modo de sesión: build",
      openWithShortcut: "Abrir carpeta en Sublime Text (⌘ O)",
      open: "Abrir carpeta en VS Code",
    },
    ja: {
      acceptEdits: "編集を自動承認",
      edits: "編集",
      build: "ビルド",
      plan: "プラン",
      sessionBuild: "セッションモード：ビルド",
      sessionPlan: "セッションモード：プラン",
      sessionLowercase: "セッションモード：build",
      openWithShortcut: "Sublime Text でフォルダーを開く（⌘ O）",
      open: "VS Code でフォルダーを開く",
    },
    ko: {
      acceptEdits: "편집 자동 승인",
      edits: "편집",
      build: "빌드",
      plan: "계획",
      sessionBuild: "세션 모드: 빌드",
      sessionPlan: "세션 모드: 계획",
      sessionLowercase: "세션 모드: build",
      openWithShortcut: "Sublime Text에서 폴더 열기 (⌘ O)",
      open: "VS Code에서 폴더 열기",
    },
    "pt-BR": {
      acceptEdits: "Aceitar edições",
      edits: "Edições",
      build: "Build",
      plan: "Plano",
      sessionBuild: "Modo da sessão: Build",
      sessionPlan: "Modo da sessão: Plano",
      sessionLowercase: "Modo da sessão: build",
      openWithShortcut: "Abrir pasta em Sublime Text (⌘ O)",
      open: "Abrir pasta em VS Code",
    },
    uk: {
      acceptEdits: "Приймати правки",
      edits: "Правки",
      build: "Збірка",
      plan: "План",
      sessionBuild: "Режим сеансу: Збірка",
      sessionPlan: "Режим сеансу: План",
      sessionLowercase: "Режим сеансу: build",
      openWithShortcut: "Відкрити теку в Sublime Text (⌘ O)",
      open: "Відкрити теку в VS Code",
    },
    "zh-CN": {
      acceptEdits: "接受编辑",
      edits: "编辑",
      build: "构建",
      plan: "计划",
      sessionBuild: "会话模式：构建",
      sessionPlan: "会话模式：计划",
      sessionLowercase: "会话模式：build",
      openWithShortcut: "在 Sublime Text 中打开文件夹（⌘ O）",
      open: "在 VS Code 中打开文件夹",
    },
    "zh-TW": {
      acceptEdits: "接受編輯",
      edits: "編輯",
      build: "建置",
      plan: "計畫",
      sessionBuild: "工作階段模式：建置",
      sessionPlan: "工作階段模式：計畫",
      sessionLowercase: "工作階段模式：build",
      openWithShortcut: "在 Sublime Text 中開啟資料夾（⌘ O）",
      open: "在 VS Code 中開啟資料夾",
    },
  };

  it("covers every language but Russian, which #258 did", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual(REGISTRY.filter((locale) => locale !== "ru").sort());
  });

  describe.each(Object.keys(EXPECTED))("%s", (locale) => {
    const expected = EXPECTED[locale]!;
    const code = locale as (typeof REGISTRY)[number];
    const tr = (english: string) => translateValue(DICTIONARIES[code], english, patternsFor(code)) ?? english;

    it("reads the compact label of Accept Edits with the word of the full label", () => {
      expect(tr("Accept Edits")).toBe(expected.acceptEdits);
      expect(tr("Edits")).toBe(expected.edits);
    });

    it("reads a provider's Build mode next to Plan, on the button and in its hint", () => {
      expect(tr("Build")).toBe(expected.build);
      expect(tr("Plan")).toBe(expected.plan);
      expect(tr("Session Mode: Build")).toBe(expected.sessionBuild);
      expect(tr("Session Mode: Plan")).toBe(expected.sessionPlan);
      // A mode bb shows as the provider wrote it keeps that spelling.
      expect(tr("Session Mode: build")).toBe(expected.sessionLowercase);
    });

    it("reads every other mode's hint like its button", () => {
      const prefix = expected.sessionPlan.slice(0, -expected.plan.length);
      for (const mode of ["Build", "Plan", "Code", "Bypass Permissions"]) {
        expect(tr(`Session Mode: ${mode}`)).toBe(prefix + tr(mode));
      }
    });

    it("keeps the app's name and shortcut in the open-folder button and its command", () => {
      // bb 0.52.0: `Open folder in ${target.label} (${shortcut.label})` and
      // `Open folder in ${target.label}`.
      expect(tr("Open folder in Sublime Text (⌘ O)")).toBe(expected.openWithShortcut);
      expect(tr("Open folder in VS Code")).toBe(expected.open);
    });
  });
});

describe("the Docs plugin's name inside bb's sentences (#388)", () => {
  /**
   * bb 0.52's sentences that name the plugin, each language's name in its
   * quotes (the glossary's plugin-name rule), declined in ru and uk.
   */
  const EXPECTED: Record<(typeof REGISTRY)[number], { name: string; quoted: string; open: string; vault: string; invalid: string }> = {
    ru: { name: "Документация", quoted: "«Документация»", open: "Открыть в «Документации»", vault: "плагина «Документация»", invalid: "плагина «Документация»" },
    de: { name: "Dokumentation", quoted: "„Dokumentation“", open: "In „Dokumentation“ öffnen", vault: "von „Dokumentation“", invalid: "von „Dokumentation“" },
    "zh-CN": { name: "文档", quoted: "“文档”", open: "在“文档”中打开", vault: "“文档”的保管库", invalid: "“文档”链接" },
    ja: { name: "ドキュメント", quoted: "「ドキュメント」", open: "「ドキュメント」で開く", vault: "「ドキュメント」の保管庫", invalid: "「ドキュメント」のリンク" },
    uk: { name: "Документи", quoted: "«Документи»", open: "Відкрити в «Документах»", vault: "«Документів»", invalid: "плагіна «Документи»" },
    es: { name: "Documentos", quoted: "«Documentos»", open: "Abrir en «Documentos»", vault: "de «Documentos»", invalid: "de «Documentos»" },
    "pt-BR": { name: "Documentos", quoted: "“Documentos”", open: "Abrir em “Documentos”", vault: "de “Documentos”", invalid: "de “Documentos”" },
    ko: { name: "문서", quoted: "‘문서’", open: "‘문서’에서 열기", vault: "‘문서’ 보관소", invalid: "‘문서’ 링크" },
    "zh-TW": { name: "文件", quoted: "「文件」", open: "在「文件」中開啟", vault: "「文件」的保存庫", invalid: "「文件」連結" },
  };
  /** Older entries of what a placed template now reads ("Install {name}", "Open {name} details"). */
  const OLDER = ["Install Docs", "Open Docs details", "Docs shows changes from other windows, agents and"];

  it.each(REGISTRY)("is the glossary's name in its quotes in %s, never the Latin Docs", (locale) => {
    const dictionary = DICTIONARIES[locale];
    const expected = EXPECTED[locale];
    expect(dictionary["Docs"]).toBe(expected.name);
    expect(dictionary["Open in Docs"]).toBe(expected.open);
    expect(dictionary["Add this file to a Docs vault before uploading images"]).toContain(expected.vault);
    expect(dictionary["Invalid Docs link. Expected a vault and a Markdown or HTML path."]).toContain(expected.invalid);
    expect(dictionary["Discover and safely sync Docs vaults"]).toContain(expected.quoted);
    for (const english of OLDER) {
      if (dictionary[english] !== undefined) expect(dictionary[english], english).toContain(expected.quoted);
    }
    for (const english of [
      "Open in Docs",
      "Add this file to a Docs vault before uploading images",
      "Invalid Docs link. Expected a vault and a Markdown or HTML path.",
      "Discover and safely sync Docs vaults",
      ...OLDER,
    ]) {
      expect(dictionary[english] ?? "", english).not.toMatch(/\bDocs\b/);
    }
  });
});
