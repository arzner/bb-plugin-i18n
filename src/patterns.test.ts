import { describe, expect, it } from "vitest";

import { patternsFor, REGISTRY } from "./engine.js";
import { compilePatterns, pluralCategories, workSummaryRules } from "./patterns.js";
import { translateValue } from "./translate.js";

const RU = compilePatterns("ru", [
  { en: "{n} project|{n} projects", text: "{n} проект|{n} проекта|{n} проектов" },
  { en: "On {name}", text: "На {name}" },
  { en: "{n} thread running|{n} threads running", text: "Выполняется {n} тред|Выполняются {n} треда|Выполняются {n} тредов" },
  { en: "Installed on {n} of {n2} machines", text: "Установлен на {n} из {n2} машины|Установлен на {n} из {n2} машин" },
  { en: "Context window {n}% used", text: "Окно контекста заполнено на {n}%" },
]);

const DE = compilePatterns("de", [
  { en: "{n} project|{n} projects", text: "{n} Projekt|{n} Projekte" },
  { en: "On {name}", text: "Auf {name}" },
]);

describe("plural categories", () => {
  it("follow CLDR order, not the engine's", () => {
    expect(pluralCategories("ru")).toEqual(["one", "few", "many", "other"]);
    expect(pluralCategories("de")).toEqual(["one", "other"]);
  });
});

describe("templates with numbers", () => {
  it("pick the Russian plural form by Intl.PluralRules", () => {
    expect(RU.translate("0 projects")).toBe("0 проектов");
    expect(RU.translate("1 project")).toBe("1 проект");
    expect(RU.translate("2 projects")).toBe("2 проекта");
    expect(RU.translate("5 projects")).toBe("5 проектов");
    expect(RU.translate("11 projects")).toBe("11 проектов");
    expect(RU.translate("21 projects")).toBe("21 проект");
    expect(RU.translate("1,024 projects")).toBe("1,024 проекта");
  });

  it("pick the German plural form", () => {
    expect(DE.translate("1 project")).toBe("1 Projekt");
    expect(DE.translate("0 projects")).toBe("0 Projekte");
    expect(DE.translate("12 projects")).toBe("12 Projekte");
  });

  it("fall back to the last form for a category without one", () => {
    // Russian "other" is for fractions; the entry lists three forms only.
    expect(RU.translate("1.5 projects")).toBe("1.5 проектов");
  });

  it("agree with the last number, the one the noun follows", () => {
    expect(RU.translate("Installed on 1 of 21 machines")).toBe(
      "Установлен на 1 из 21 машины",
    );
    expect(RU.translate("Installed on 2 of 5 machines")).toBe(
      "Установлен на 2 из 5 машин",
    );
  });

  it("keep literal characters around a number", () => {
    expect(RU.translate("Context window 31% used")).toBe(
      "Окно контекста заполнено на 31%",
    );
  });

  it("capture only numbers in a number slot", () => {
    expect(RU.translate("many projects")).toBeNull();
    expect(RU.translate("3 4 projects")).toBeNull();
    expect(RU.translate("-1 projects")).toBeNull();
    expect(RU.translate("12 running")).toBeNull();
  });
});

describe("templates that start with a count (#273, tier 2, part 1)", () => {
  // Tried only for a key that starts with a digit, as every reading of a
  // number does; the ones that start with a name or a label stay for all.
  const LEAD = compilePatterns("ru", [
    { en: "{n} MB free", text: "Свободно {n} МБ" },
    { en: "{n} file|{n} files", text: "{n} файл|{n} файла|{n} файлов" },
    { en: "{name} is ready", text: "{name} готов" },
    { en: "{label} · paired {label2}", text: "{label} · сопряжена {label2}" },
    { en: "5 more on {name}", text: "Ещё 5 на {name}" },
  ]);

  it("read a key that starts with a digit, in any reading of the number", () => {
    expect(LEAD.translate("40 MB free")).toBe("Свободно 40 МБ");
    expect(LEAD.translate("1.5 MB free")).toBe("Свободно 1.5 МБ");
    expect(LEAD.translate("1,024 files")).toBe("1,024 файла");
    expect(translateValue({}, "9\u00a0500 files", LEAD)).toBe("9\u00a0500 файлов");
    expect(LEAD.translate("1'000 files")).toBe("1'000 файлов");
    // A literal that starts with a digit still reads its own key.
    expect(LEAD.translate("5 more on Linux")).toBe("Ещё 5 на Linux");
  });

  it("never read a key that starts otherwise, and leave the others to every key", () => {
    expect(LEAD.translate("Free 40 MB free")).toBeNull();
    // bb's text around the key keeps its spaces; the key itself starts with the digit.
    expect(translateValue({}, "  40 MB free ", LEAD)).toBe("  Свободно 40 МБ ");
    expect(LEAD.translate("Docs is ready")).toBe("Docs готов");
    expect(LEAD.translate("12 files is ready")).toBe("12 files готов");
  });
});

describe("counts a browser groups with a space or an apostrophe (#230)", () => {
  // translate.ts collapses a no-break space into the key's ASCII space and
  // hands the template bb's text as written (`sourceOf`): `translateValue`
  // is that path.
  const ru = (raw: string) => translateValue({}, raw, RU);
  const NBSP = "\u00a0";
  const NNBSP = "\u202f";

  it("reads a count grouped with a no-break or a narrow no-break space, as bb wrote it", () => {
    expect(ru(`1${NBSP}024 projects`)).toBe(`1${NBSP}024 проекта`);
    expect(ru(`5${NBSP}000 projects`)).toBe(`5${NBSP}000 проектов`);
    expect(ru(`1${NBSP}001 projects`)).toBe(`1${NBSP}001 проект`);
    expect(ru(`12${NNBSP}345${NNBSP}678 projects`)).toBe(`12${NNBSP}345${NNBSP}678 проектов`);
    expect(ru(`Installed on 2 of 1${NBSP}021 machines`)).toBe(`Установлен на 2 из 1${NBSP}021 машины`);
  });

  it("reads a count grouped with an apostrophe, also without a source", () => {
    expect(ru("1'024 projects")).toBe("1'024 проекта");
    expect(ru("5\u2019000 projects")).toBe("5\u2019000 проектов");
    expect(RU.translate("1'000'000 projects")).toBe("1'000'000 проектов");
  });

  it("never reads an ASCII space between digits as a group separator", () => {
    // Two numbers bb wrote apart, or a key without bb's text.
    expect(ru("1 024 projects")).toBeNull();
    expect(RU.translate("1 024 projects")).toBeNull();
    expect(RU.match("1 024 projects", undefined, (start, end) => "1 024 projects".slice(start, end))).toBeNull();
  });

  it("reads one separator per count, in groups of three, no decimal part", () => {
    expect(ru(`1${NBSP}000'000 projects`)).toBeNull();
    expect(ru(`1${NBSP}${NBSP}000 projects`)).toBeNull();
    expect(ru(`1${NBSP}00 projects`)).toBeNull();
    expect(ru(`1${NBSP}0000 projects`)).toBeNull();
    expect(ru(`1234${NBSP}567 projects`)).toBeNull();
    expect(ru(`1${NBSP}234,5 projects`)).toBeNull();
    expect(ru(`1${NBSP}234.5 projects`)).toBeNull();
    // Words stay out of a number slot.
    expect(ru(`many${NBSP}000 projects`)).toBeNull();
  });

  it("leaves a key any template reads as it reads numbers to that reading", () => {
    // "Found {n} {name}" reads "Found 3 000 files" as 3 and "000 files":
    // a label that matched before matches the same way, also where bb's
    // text has a no-break space and a more specific template would read a
    // grouped count.
    const both = compilePatterns("ru", [
      { en: "Found {n} {name}", text: "Найдено {n}: {name}" },
      { en: "Found {n} files", text: "Найден {n} файл|Найдено {n} файла|Найдено {n} файлов" },
    ]);
    expect(translateValue({}, `Found 3${NBSP}000 files`, both)).toBe(`Найдено 3: 000 files`);
    expect(translateValue({}, `Found 3 000 files`, both)).toBe(`Найдено 3: 000 files`);
    // Without the looser template the grouped count is read.
    const files = compilePatterns("ru", [{ en: "Found {n} files", text: "Найден {n} файл|Найдено {n} файла|Найдено {n} файлов" }]);
    expect(translateValue({}, `Found 3${NBSP}000 files`, files)).toBe(`Найдено 3${NBSP}000 файлов`);
  });

  it("keeps a name that reads like a grouped count with the template that reads it as a name", () => {
    // A single machine named "all 1’000 machines" on the updates screen:
    // "Nothing to update on {name}." reads it before "Nothing to update on
    // all {n} machines." would read a count (#238).
    const shipped = patternsFor("ru");
    for (const name of ["all 1’000 machines", "all 1'000 machines", `all 1${NBSP}000 machines`]) {
      const label = `Nothing to update on ${name}.`;
      expect(translateValue({}, label, shipped), name).toBe(`Нечего обновлять на ${name}.`);
    }
  });

  it("reads a count grouped with dots where the browser's number format groups so", () => {
    // bb's `toLocaleString` in a German browser: "1.000 installs" is a
    // thousand, "1.000.000 installs" a million (#208).
    const entries = [{ en: "{n} install|{n} installs", text: "{n} установка|{n} установки|{n} установок" }];
    const german = compilePatterns("ru", entries, { numberLocale: "de-DE" });
    expect(translateValue({}, "1.000 installs", german)).toBe("1.000 установок");
    expect(translateValue({}, "1.001 installs", german)).toBe("1.001 установка");
    expect(translateValue({}, "1.000.000 installs", german)).toBe("1.000.000 установок");
    expect(translateValue({}, "1 install", german)).toBe("1 установка");
    expect(translateValue({}, "614 installs", german)).toBe("614 установок");
    // One separator per count, groups of three.
    expect(translateValue({}, "1.000,000 installs", german)).toBeNull();
    expect(translateValue({}, "1.00.000 installs", german)).toBeNull();
    // Where the browser groups with commas, a dot is a decimal point.
    const english = compilePatterns("ru", entries, { numberLocale: "en-US" });
    expect(translateValue({}, "1,000 installs", english)).toBe("1,000 установок");
    expect(translateValue({}, "1.000.000 installs", english)).toBeNull();
    expect(translateValue({}, "1.001 installs", english)).toBe("1.001 установок");
    // A count in the browser's own format in every language of the registry.
    for (const locale of REGISTRY) {
      const forms = pluralCategories(locale).map((category) => `{n} ${category}`);
      const rules = new Intl.PluralRules(locale);
      for (const numberLocale of ["de-DE", "pt-BR", "en-US"]) {
        const matcher = compilePatterns(locale, [{ en: "{n} file|{n} files", text: forms.join("|") }], { numberLocale });
        for (const count of [1000, 1001, 21000, 1000000]) {
          const written = count.toLocaleString(numberLocale);
          const category = rules.select(count);
          const expected = pluralCategories(locale).includes(category) ? `${written} ${category}` : null;
          expect(translateValue({}, `${written} files`, matcher), `${locale} ${numberLocale} ${count}`).toBe(expected);
        }
      }
    }
  });

  it("picks the plural form from the grouped count in every language of the registry", () => {
    for (const locale of REGISTRY) {
      const forms = pluralCategories(locale).map((category) => `{n} ${category}`);
      const matcher = compilePatterns(locale, [{ en: "{n} file|{n} files", text: forms.join("|") }]);
      const rules = new Intl.PluralRules(locale);
      for (const count of [1000, 1001, 1002, 1005, 21000, 1000000]) {
        const grouped = count.toLocaleString("ru-RU");
        const expected = `${grouped} ${rules.select(count)}`;
        expect(translateValue({}, `${grouped} files`, matcher), `${locale} ${count}`).toBe(
          pluralCategories(locale).includes(rules.select(count)) ? expected : null,
        );
      }
    }
  });
});

describe("templates with names", () => {
  it("fill in a short name", () => {
    expect(DE.translate("On studio-mac")).toBe("Auf studio-mac");
    expect(RU.translate("On Alex's MacBook Pro")).toBe("На Alex's MacBook Pro");
  });

  it("refuse a name that is too long or empty", () => {
    expect(DE.translate(`On ${"x".repeat(241)}`)).toBeNull();
    expect(DE.translate("On ")).toBeNull();
    expect(DE.translate("On")).toBeNull();
  });

  // bb takes MCP connection names of up to 80 characters, machine names of
  // up to 100, thread titles of up to 200 (#141): a name takes the 240
  // characters of a whole label. 64 was the limit before.
  it.each([64, 65, 80, 100, 200, 240])("take a name of %i characters", (length) => {
    const name = `${"x".repeat(length - 2)} y`;
    expect(name).toHaveLength(length);
    expect(DE.translate(`On ${name}`)).toBe(`Auf ${name}`);
  });

  it.each(REGISTRY)("take a longer name where the caller allows one (%s)", (locale) => {
    const entry = { en: "On {name}", text: `${locale}: {name}` };
    const name = `${"x".repeat(298)} y`;
    expect(compilePatterns(locale, [entry]).translate(`On ${"x".repeat(240)}`)).toBe(`${locale}: ${"x".repeat(240)}`);
    expect(compilePatterns(locale, [entry]).translate(`On ${name}`)).toBeNull();
    const long = compilePatterns(locale, [entry], { maxNameLength: 400 });
    expect(long.translate(`On ${name}`)).toBe(`${locale}: ${name}`);
    expect(long.translate(`On ${"x".repeat(400)}`)).toBe(`${locale}: ${"x".repeat(400)}`);
    expect(long.translate(`On ${"x".repeat(401)}`)).toBeNull();
  });

  it.each(REGISTRY)("let a name start or end with a no-break space where the caller allows it (%s)", (locale) => {
    const entry = { en: "{name} · Plugins", text: `${locale}: {name}` };
    for (const name of ["My Plugin\u00a0", "\u00a0My Plugin"]) {
      expect(compilePatterns(locale, [entry]).translate(`${name} · Plugins`)).toBeNull();
      expect(compilePatterns(locale, [entry], { nameEdges: "ascii-space" }).translate(`${name} · Plugins`)).toBe(
        `${locale}: ${name}`,
      );
    }
    expect(compilePatterns(locale, [entry], { nameEdges: "ascii-space" }).translate(" My · Plugins")).toBeNull();
  });

  it("put a value back from the caller's source, the key's slice where it stands", () => {
    // translate.ts passes bb's text, whose spaces the key collapsed.
    const raw = "On Finance\u00a0EU  team";
    const key = "On Finance EU team";
    const source = (start: number, end: number) => {
      expect(key.slice(start, end)).toBe("Finance EU team");
      return raw.slice(start, end + 1);
    };
    expect(DE.match(key, undefined, source)).toEqual({ template: "On {name}", text: "Auf Finance\u00a0EU  team" });
    // The plural form is picked from the key's number.
    expect(RU.match("2 projects", undefined, () => "2")?.text).toBe("2 проекта");
    // A name the source gives on two lines, or longer than a name may be,
    // is no name: the template does not match.
    expect(DE.match(key, undefined, () => "Finance\nEU team")).toBeNull();
    expect(DE.match(key, undefined, () => "x".repeat(241))).toBeNull();
    expect(DE.match(key, undefined, () => "x".repeat(240))?.text).toBe(`Auf ${"x".repeat(240)}`);
  });

  it("match the whole string only", () => {
    expect(DE.translate("Turn it On studio")).toBeNull();
    expect(DE.translate("3 projects ago")).toBeNull();
    expect(RU.translate("I have 3 projects")).toBeNull();
  });

  it("name the entry that matched, all alternatives", () => {
    expect(RU.match("5 projects")).toEqual({
      template: "{n} project|{n} projects",
      text: "5 проектов",
    });
    expect(DE.match("On studio")).toEqual({ template: "On {name}", text: "Auf studio" });
    expect(DE.match("Settings")).toBeNull();
  });
});

describe("templates with messages", () => {
  const MESSAGES = compilePatterns("ru", [
    { en: "Machine resume failed: {message}", text: "Не удалось возобновить работу машины: {message}" },
  ]);
  const known: Record<string, string> = {
    Retry: "Повторить",
    "Environment cleanup failed": "Не удалось очистить окружение",
  };
  const translateLabel = (piece: string) => known[piece] ?? null;

  it("translate a message that is one of bb's as a whole", () => {
    expect(MESSAGES.match("Machine resume failed: Environment cleanup failed", translateLabel)?.text).toBe(
      "Не удалось возобновить работу машины: Не удалось очистить окружение",
    );
  });

  it("keep any other message whole, never split at bb's separator (#268)", () => {
    expect(MESSAGES.match("Machine resume failed: ssh exited 1 · Retry", translateLabel)?.text).toBe(
      "Не удалось возобновить работу машины: ssh exited 1 · Retry",
    );
    expect(MESSAGES.match("Machine resume failed: Retry", translateLabel)?.text).toBe(
      "Не удалось возобновить работу машины: Повторить",
    );
  });

  it("read one line of up to 240 characters", () => {
    expect(MESSAGES.translate(`Machine resume failed: ${"x".repeat(217)}`)).not.toBeNull();
    expect(MESSAGES.translate(`Machine resume failed: ${"x".repeat(241)}`)).toBeNull();
  });

  // A name or a label right before a message: where bb's words between the
  // two stand in either, the key does not tell the name from the message (#392).
  const BEFORE = compilePatterns(
    "ru",
    [
      { en: "Held by {name} · {message}", text: "Удерживает {name} · {message}" },
      { en: "Failed to attach {name}: {message}", text: "Не удалось прикрепить {name}: {message}" },
      { en: "{label} Test failed: {message}", text: "{label} Проверка не пройдена: {message}" },
      { en: "Needs recovery: {message} Run cleanup {name} --recover.", text: "Нужно восстановление: {message} Запустите cleanup {name} --recover." },
      { en: "{name} update available", text: "Доступно обновление {name}" },
    ],
    { labels: new Set(["Ready.", "Retry"]) },
  );
  const held = (key: string) => BEFORE.match(key, translateLabel)?.text;

  it("read a name and a message that split one way only (#392)", () => {
    expect(held("Held by Loop · Retry")).toBe("Удерживает Loop · Повторить");
    expect(held("Held by Loop · ssh exited 1")).toBe("Удерживает Loop · ssh exited 1");
    expect(held("Failed to attach notes.txt: File too large")).toBe("Не удалось прикрепить notes.txt: File too large");
  });

  it("leave a label as bb wrote it where bb's words between a name and a message stand in either (#392)", () => {
    // In the message: the plugin Loop held for "ssh exited 1 · Retry".
    expect(BEFORE.match("Held by Loop · ssh exited 1 · Retry", translateLabel)).toBeNull();
    // In the name: a file "Plan: Q4.pdf" that failed with "Request failed".
    expect(BEFORE.match("Failed to attach Plan: Q4.pdf: Request failed", translateLabel)).toBeNull();
    expect(BEFORE.match("Failed to attach Report: Cleanup failed: Request failed", translateLabel)).toBeNull();
    // One of bb's words between them, once: one reading only.
    expect(held("Failed to attach Report: Cleanup failed")).toBe("Не удалось прикрепить Report: Cleanup failed");
    // Claimed: no other template reads it either.
    expect(BEFORE.match("Held by Loop · a · Plugin update available", translateLabel)).toBeNull();
    expect(BEFORE.translate("Held by Loop · ssh exited 1 · Retry")).toBeNull();
  });

  it("leave a claimed label as bb wrote it in the reading of grouped counts too (#392)", () => {
    const CLAIMING = compilePatterns("ru", [
      { en: "Held by {name} · {message}", text: "Удерживает {name} · {message}" },
      { en: "{name} · {n} cookie imported|{name} · {n} cookies imported", text: "{name} · импортировано cookies: {n}" },
    ]);
    // A count grouped with a space is read in a second pass, where the
    // template that claimed the label takes no part.
    expect(CLAIMING.match("Held by Loop · timeout · 1 000 cookies imported", translateLabel)).toBeNull();
    expect(CLAIMING.match("Held by Tasks · received 1 024 bytes · 12 cookies imported", translateLabel)).toBeNull();
    // Without the hold, the cookies template reads it.
    expect(CLAIMING.translate("Loop · 12 cookies imported")).toBe("Loop · импортировано cookies: 12");
    // A message the template cannot hold claims the label too.
    const long = `Held by Loop · ${"x".repeat(250)} · 1 000 cookies imported`;
    expect(CLAIMING.match(long, translateLabel, (start, end) => long.slice(start, end))).toBeNull();
  });

  it("read a label before a message where only one reading starts with bb's string (#392)", () => {
    expect(held("Ready. Test failed: timeout Test failed: 3")).toBe("Ready. Проверка не пройдена: timeout Test failed: 3");
    expect(held("Ready. Test failed: a Ready. Test failed: b")).toBe("Ready. Проверка не пройдена: a Ready. Test failed: b");
    // Both readings start with it: either may be right.
    expect(BEFORE.match("Ready. · x Test failed: y Test failed: z", translateLabel)).toBeNull();
  });

  it("keep a greedy name after a message", () => {
    expect(held("Needs recovery: lost Run cleanup a Run cleanup b --recover.")).toBe(
      "Нужно восстановление: lost Run cleanup a Запустите cleanup b --recover.",
    );
  });
});

describe("templates with labels", () => {
  const BB = new Set(["Online", "Offline", "Paused"]);
  const LABELS = compilePatterns(
    "ru",
    [
      { en: "{label} · paired {label2}", text: "{label} · сопряжена {label2}" },
      { en: "{label} · paired Yesterday", text: "{label} · сопряжена вчера" },
    ],
    { labels: BB },
  );
  const pieces: Record<string, string> = { Online: "В сети", Offline: "Не в сети", "2m ago": "2 мин назад" };
  const translateLabel = (piece: string) => pieces[piece] ?? null;

  it("translate every piece of a label value through the caller", () => {
    expect(LABELS.match("Online · Linux · paired 2m ago", translateLabel)).toEqual({
      template: "{label} · paired {label2}",
      text: "В сети · Linux · сопряжена 2 мин назад",
    });
  });

  it("keep a piece the caller does not translate, and the separator", () => {
    expect(LABELS.match("Paused · Waiting for the host · macOS · paired Dec 3", translateLabel)?.text).toBe(
      "Paused · Waiting for the host · macOS · сопряжена Dec 3",
    );
  });

  it("keep label values as written without a caller", () => {
    expect(LABELS.translate("Online · Linux · paired 2m ago")).toBe("Online · Linux · сопряжена 2m ago");
  });

  it("start on any piece without bb's strings", () => {
    const open = compilePatterns("ru", [{ en: "{label} · paired {label2}", text: "{label} · сопряжена {label2}" }]);
    expect(open.translate("QA · paired 2m ago")).toBe("QA · сопряжена 2m ago");
    expect(LABELS.translate("QA · paired 2m ago")).toBeNull();
  });

  it("start only on one of bb's strings, so a name ending the same way keeps its own template", () => {
    const withProject = compilePatterns(
      "ru",
      [
        { en: "{label} · paired {label2}", text: "{label} · сопряжена {label2}" },
        { en: "{label} · paired Yesterday", text: "{label} · сопряжена вчера" },
        { en: "Project: {name}", text: "Проект: {name}" },
      ],
      { labels: BB },
    );
    // A piece bb knows that the language keeps in English still starts the line.
    expect(withProject.match("Paused · QA · paired 2m ago", () => null)?.text).toBe(
      "Paused · QA · сопряжена 2m ago",
    );
    expect(withProject.match("Project: QA · paired Yesterday", translateLabel)?.text).toBe(
      "Проект: QA · paired Yesterday",
    );
    expect(withProject.match("QA · paired 2m ago", translateLabel)).toBeNull();
    expect(withProject.match("Online · QA · paired 2m ago", translateLabel)?.text).toBe(
      "В сети · QA · сопряжена 2 мин назад",
    );
  });

  it("let a longer literal win over a label", () => {
    expect(LABELS.match("Offline · Windows · paired Yesterday", translateLabel)?.text).toBe(
      "Не в сети · Windows · сопряжена вчера",
    );
  });

  it("take a server's message inside the value, up to the length of a whole label", () => {
    const message = "Saving the filesystem before terminating compute.";
    expect(LABELS.match(`Online · ${message} · Linux · paired 2m ago`, translateLabel)?.text).toBe(
      `В сети · ${message} · Linux · сопряжена 2 мин назад`,
    );
    expect(LABELS.match(`Online · ${"x".repeat(240)} · paired 2m ago`, translateLabel)).toBeNull();
    expect(LABELS.match(" · paired 2m ago", translateLabel)).toBeNull();
  });
});

describe("compiling templates", () => {
  it("rejects an unknown placeholder", () => {
    expect(() => compilePatterns("ru", [{ en: "{count} files", text: "{count} файлов" }])).toThrow(
      /unknown placeholder/,
    );
  });

  it("accepts {label} slots and rejects a translation that uses one English lacks", () => {
    expect(compilePatterns("de", [{ en: "last seen {label}", text: "zuletzt online {label}" }]).size).toBe(1);
    expect(() => compilePatterns("de", [{ en: "last seen {label}", text: "{label2} zuletzt" }])).toThrow(
      /English lacks/,
    );
  });

  it("rejects a translation that uses a placeholder English lacks", () => {
    expect(() => compilePatterns("de", [{ en: "{n} files", text: "{name} Dateien" }])).toThrow(
      /English lacks/,
    );
  });

  it("rejects more plural forms than the language has", () => {
    expect(() =>
      compilePatterns("de", [{ en: "{n} files", text: "{n} Datei|{n} Dateien|{n} Dateien" }]),
    ).toThrow(/plural forms/);
  });

  it("rejects plural forms without a number", () => {
    expect(() =>
      compilePatterns("de", [{ en: "On {name}", text: "Auf {name}|Bei {name}" }]),
    ).toThrow(/number placeholder/);
  });

  it("rejects a template without words or without placeholders", () => {
    expect(() => compilePatterns("de", [{ en: "{n}", text: "{n}" }])).toThrow();
    expect(() => compilePatterns("de", [{ en: "Projects", text: "Projekte" }])).toThrow(
      /at least one placeholder/,
    );
    expect(() => compilePatterns("de", [{ en: "{n}h", text: "{n} Std." }])).toThrow(/English words/);
  });

  it("take a single letter around a number where the caller's place says what it is (requireWords: false)", () => {
    // The usage panel's "5h" and "2h 33m" (usage-panel.ts): one letter is
    // all bb writes there, and the templates hold on its button only.
    const matcher = compilePatterns(
      "ru",
      [
        { en: "{n}h", text: "{n} ч" },
        { en: "{n}h {n2}m", text: "{n} ч {n2} мин" },
      ],
      { requireWords: false },
    );
    expect(matcher.translate("5h")).toBe("5 ч");
    expect(matcher.translate("2h 33m")).toBe("2 ч 33 мин");
    expect(matcher.translate("2h33m")).toBeNull();
    expect(() => compilePatterns("de", [{ en: "{n}", text: "{n}" }], { requireWords: false })).toThrow(/English words/);
    expect(() => compilePatterns("de", [{ en: "{n} · {n2}", text: "{n}" }], { requireWords: false })).toThrow(/English words/);
  });

  it("take a name twice only where both are the same text, and no other placeholder twice (#244)", () => {
    const matcher = compilePatterns("de", [
      { en: "Install {name} so bb can start {name} sessions.", text: "Installiere {name}, damit bb Sitzungen mit {name} starten kann." },
      { en: "{n} of {name} on {name2}, again {name}", text: "{name}: {n} auf {name2}" },
    ]);
    expect(matcher.translate("Install Claude Code so bb can start Claude Code sessions.")).toBe(
      "Installiere Claude Code, damit bb Sitzungen mit Claude Code starten kann.",
    );
    expect(matcher.translate("Install Pi so bb can start Codex sessions.")).toBeNull();
    expect(matcher.translate("Install Pi so bb can start pi sessions.")).toBeNull();
    // The later slots keep their own values after a name read twice.
    expect(matcher.translate("3 of Acme on studio, again Acme")).toBe("Acme: 3 auf studio");
    expect(matcher.translate("3 of Acme on studio, again studio")).toBeNull();
    // As bb wrote them both names are the same text: not where the key's
    // single space stands for a line break or a no-break space in one.
    const key = "Install Claude Code so bb can start Claude Code sessions.";
    const as = (written: string) => (start: number, end: number) => written.slice(start, end);
    expect(matcher.match(key, undefined, as(key))?.text).toBe("Installiere Claude Code, damit bb Sitzungen mit Claude Code starten kann.");
    expect(matcher.match(key, undefined, as(key.replace("start Claude Code", "start Claude\nCode")))).toBeNull();
    expect(matcher.match(key, undefined, as(key.replace("start Claude Code", "start Claude\u00a0Code")))).toBeNull();
    const both = key.replace(/Claude Code/g, "Claude\u00a0Code");
    expect(matcher.match(key, undefined, as(both))?.text).toBe("Installiere Claude\u00a0Code, damit bb Sitzungen mit Claude\u00a0Code starten kann.");
    // A digit right after the second name is a literal of the template.
    const mirror = compilePatterns("de", [{ en: "Mirror {name} as {name}2", text: "{name} als {name}2 spiegeln" }]);
    expect(mirror.translate("Mirror Pi as Pi2")).toBe("Pi als Pi2 spiegeln");
    expect(mirror.translate("Mirror Pi as Pi")).toBeNull();
    expect(() => compilePatterns("de", [{ en: "{n} of {n} files", text: "{n} Dateien" }])).toThrow(/appears twice/);
    expect(() => compilePatterns("de", [{ en: "{label} and {label}", text: "{label}" }])).toThrow(/appears twice/);
    expect(() => compilePatterns("de", [{ en: "Copy {name}{name}", text: "{name}" }])).toThrow(/touch/);
  });

  it("rejects placeholders that touch each other", () => {
    expect(() => compilePatterns("de", [{ en: "{n}{n2} files", text: "{n}{n2} Dateien" }])).toThrow(
      /touch/,
    );
  });

  it("rejects English alternatives with different placeholders", () => {
    expect(() =>
      compilePatterns("de", [{ en: "{n} file|{name} files", text: "{n} Datei" }]),
    ).toThrow(/alternatives/);
  });
});

describe("list templates ({list}, #122)", () => {
  const LIST_RU = compilePatterns("ru", [
    { en: "{n} file|{n} files", text: "{n} файл|{n} файла|{n} файлов" },
    { en: "{n} search|{n} searches", text: "{n} поиск|{n} поиска|{n} поисков" },
    { en: "{n} list|{n} lists", text: "{n} список|{n} списка|{n} списков" },
    { en: "Step {n}", text: "Шаг {n}" },
    { en: "#{n} closed", text: "Задача #{n} закрыта" },
    { en: "Explored {n} file|Explored {n} files", text: "Изучено: {n} файл|Изучено: {n} файла|Изучено: {n} файлов" },
    { en: "Explored {list}", text: "Изучено: {list}" },
    { en: "Exploring {list}", text: "Изучает {list}" },
  ]);

  it("declines every item of a mixed exploration header on its own", () => {
    expect(LIST_RU.translate("Explored 2 files, 1 search")).toBe("Изучено: 2 файла, 1 поиск");
    expect(LIST_RU.translate("Explored 1 search, 2 files, 5 lists")).toBe("Изучено: 1 поиск, 2 файла, 5 списков");
    expect(LIST_RU.translate("Exploring 1 file, 2 searches")).toBe("Изучает 1 файл, 2 поиска");
    expect(LIST_RU.translate("Explored 21 lists")).toBe("Изучено: 21 список");
  });

  it("keeps the specific single-kind template for one kind", () => {
    expect(LIST_RU.match("Explored 3 files")?.template).toBe("Explored {n} file|Explored {n} files");
    expect(LIST_RU.match("Explored 3 files, 1 search")?.template).toBe("Explored {list}");
  });

  it("does not match when an item is not a count template", () => {
    expect(LIST_RU.translate("Explored 2 files, something else")).toBeNull();
    expect(LIST_RU.translate("Explored many files")).toBeNull();
    expect(LIST_RU.translate("Explored 2 files,")).toBeNull();
    expect(LIST_RU.translate("Explored 2 files, , 1 search")).toBeNull();
    expect(LIST_RU.translate("Explored 2 files,1 search")).toBeNull();
    expect(LIST_RU.translate("Explored 2 files, 1 search, edited 2 files")).toBeNull();
  });

  it("takes only count templates, the number first, as items", () => {
    // "Step {n}" and "#{n} closed" have one number too, but are no count.
    expect(LIST_RU.translate("Explored 2 files, Step 3")).toBeNull();
    expect(LIST_RU.translate("Explored #4 closed, 1 search")).toBeNull();
    expect(LIST_RU.translateList("2 files, 1 search")).toBe("2 файла, 1 поиск");
    expect(LIST_RU.translateList("Step 3")).toBeNull();
  });

  it("matches German items with their own plural forms", () => {
    const de = compilePatterns("de", [
      { en: "{n} file|{n} files", text: "{n} Datei|{n} Dateien" },
      { en: "{n} search|{n} searches", text: "{n} Suche|{n} Suchen" },
      { en: "Explored {list}", text: "Erkundet: {list}" },
    ]);
    expect(de.translate("Explored 1 file, 2 searches")).toBe("Erkundet: 1 Datei, 2 Suchen");
  });

  it("joins Chinese and Japanese items with 、, Korean ones with a comma", () => {
    const ja = compilePatterns("ja", [
      { en: "{n} file|{n} files", text: "{n}個のファイル" },
      { en: "{n} search|{n} searches", text: "{n}回の検索" },
      { en: "Explored {list}", text: "探索：{list}" },
    ]);
    expect(ja.translate("Explored 2 files, 1 search")).toBe("探索：2個のファイル、1回の検索");
    const zh = compilePatterns("zh-CN", [
      { en: "{n} file|{n} files", text: "{n} 个文件" },
      { en: "{n} search|{n} searches", text: "{n} 次搜索" },
      { en: "Explored {list}", text: "已探索 {list}" },
    ]);
    expect(zh.translate("Explored 2 files, 1 search")).toBe("已探索 2 个文件、1 次搜索");
    const ko = compilePatterns("ko", [
      { en: "{n} file|{n} files", text: "파일 {n}개" },
      { en: "{n} search|{n} searches", text: "검색 {n}회" },
      { en: "Explored {list}", text: "탐색함: {list}" },
    ]);
    expect(ko.translate("Explored 2 files, 1 search")).toBe("탐색함: 파일 2개, 검색 1회");
  });

  it("reads the list's counts from the key, and no list over a line break", () => {
    const key = "Explored 2 files, 1 search";
    expect(LIST_RU.match(key, undefined, (start, end) => key.slice(start, end))?.text).toBe("Изучено: 2 файла, 1 поиск");
    const broken = "Explored 2 files,\n1 search";
    expect(LIST_RU.match(key, undefined, (start, end) => broken.slice(start, end))).toBeNull();
  });

  it("rejects plural forms and several list slots in one template", () => {
    expect(() => compilePatterns("ru", [{ en: "Explored {list}", text: "Изучено: {list}|Исследованы: {list}" }])).toThrow(
      /one form/,
    );
    expect(() => compilePatterns("ru", [{ en: "Explored {list} and {list2}", text: "{list} и {list2}" }])).toThrow(
      /at most one/,
    );
    expect(() => compilePatterns("ru", [{ en: "Explored {list}", text: "Изучено: {list}" }])).not.toThrow();
  });

  describe("a lone {list} (#264)", () => {
    const LONE_RU = compilePatterns("ru", [
      { en: "{n} error|{n} errors", text: "{n} ошибка|{n} ошибки|{n} ошибок" },
      { en: "{n} interrupted", text: "прервано: {n}" },
      { en: "{n} file|{n} files", text: "{n} файл|{n} файла|{n} файлов" },
      { en: "Step {n}", text: "Шаг {n}" },
      { en: "Explored {list}", text: "Изучено: {list}" },
      { en: "{list}", text: "{list}" },
    ]);

    it("translates counts bb joins as a label of their own, each by its count template", () => {
      expect(LONE_RU.translate("2 errors, 1 interrupted")).toBe("2 ошибки, прервано: 1");
      expect(LONE_RU.translate("5 errors, 21 interrupted")).toBe("5 ошибок, прервано: 21");
      expect(LONE_RU.match("2 errors, 1 interrupted")?.template).toBe("{list}");
    });

    it("leaves one count to its count template and a header to its own template", () => {
      expect(LONE_RU.match("2 errors")?.template).toBe("{n} error|{n} errors");
      expect(LONE_RU.match("1 interrupted")?.template).toBe("{n} interrupted");
      expect(LONE_RU.match("Explored 2 files, 1 error")?.template).toBe("Explored {list}");
    });

    it("matches nothing but counts", () => {
      for (const text of ["Settings", "2 errors, Settings", "Settings, 1 error", "Step 3, 1 error", "2 errors,", "errors"]) {
        expect(LONE_RU.translate(text), text).toBeNull();
      }
    });

    it("is the one template without words of its own", () => {
      for (const en of ["{n}", "{name}", "{label}", "({list})", "{list}:", "{list} {n}"]) {
        expect(() => compilePatterns("ru", [{ en, text: "x {n}" }]), en).toThrow(/English words|touch|uses/);
      }
      expect(() => compilePatterns("ru", [{ en: "{list}", text: "{list}|{list}" }])).toThrow(/one form/);
    });
  });
});

describe("work summaries of several concepts (#263)", () => {
  /** The templates a work summary's concepts take, a "Ran {name}" beside them, in a language. */
  const entries = (texts: Readonly<Record<string, string>>) =>
    Object.entries(texts).map(([en, text]) => ({ en, text }));
  const RU_ENTRIES = entries({
    "{n} file|{n} files": "{n} файл|{n} файла|{n} файлов",
    "{n} search|{n} searches": "{n} поиск|{n} поиска|{n} поисков",
    "{n} command|{n} commands": "{n} команда|{n} команды|{n} команд",
    "Explored {n} file|Explored {n} files": "Изучено: {n} файл|Изучено: {n} файла|Изучено: {n} файлов",
    "Explored {list}": "Изучено: {list}",
    "Exploring {list}": "Изучает {list}",
    "Edited {n} file|Edited {n} files": "Изменено: {n} файл|Изменено: {n} файла|Изменено: {n} файлов",
    "Ran {n} command|Ran {n} commands": "Выполнено: {n} команда|Выполнено: {n} команды|Выполнено: {n} команд",
    "Running {n} command|Running {n} commands": "Выполняется: {n} команда|Выполняется: {n} команды|Выполняется: {n} команд",
    "Ran {name}": "Выполнено: {name}",
    "Updated plan {n} time|Updated plan {n} times": "План обновлён {n} раз|План обновлён {n} раза|План обновлён {n} раз",
    "{list}": "{list}",
  });
  const RU = compilePatterns("ru", RU_ENTRIES, { workSummaries: true });

  it("translates each concept by its template and joins them as the language does", () => {
    expect(RU.translate("Explored 3 files, 1 search, edited 2 files, ran 1 command")).toBe(
      "Изучено: 3 файла, 1 поиск; изменено: 2 файла; выполнено: 1 команда",
    );
    expect(RU.translate("Ran 2 commands, explored 1 file, 5 searches")).toBe(
      "Выполнено: 2 команды; изучено: 1 файл, 5 поисков",
    );
    expect(RU.translate("Updated plan 2 times, ran 1 command")).toBe("План обновлён 2 раза; выполнено: 1 команда");
    expect(RU.match("Explored 3 files, 1 search, edited 2 files")?.template).toBe(
      "Explored {list} + Edited {n} file|Edited {n} files",
    );
  });

  it("reads a concept with a name nowhere: \"Ran {name}\" takes no summary", () => {
    // Without the summary's own reading, "Ran {name}" read the rest as a name.
    const plain = compilePatterns("ru", RU_ENTRIES);
    expect(plain.translate("Ran 2 commands, explored 1 file")).toBe("Выполнено: 2 commands, explored 1 file");
    expect(RU.translate("Ran 2 commands, explored 1 file")).toBe("Выполнено: 2 команды; изучено: 1 файл");
    // A concept no template of counts reads leaves the whole summary English.
    expect(RU.translate("Ran 2 commands, viewed 1 image")).toBeNull();
    expect(RU.translate("Ran 2 commands, deleted 1 file")).toBeNull();
    expect(RU.match("Ran 2 commands, viewed 1 image")).toBeNull();
  });

  it("keeps one concept with its own template, and other texts as before", () => {
    expect(RU.match("Explored 2 files, 1 search")?.template).toBe("Explored {list}");
    expect(RU.match("Ran npm test, then git status")?.template).toBe("Ran {name}");
    // Words that are no concept of bb's after ", ": no summary.
    expect(RU.match("Ran 2 commands, and more")?.template).toBe("Ran {name}");
    expect(RU.match("Ran 2 commands, edited the file")?.template).toBe("Ran {name}");
    // Something else before the concepts: no summary either.
    expect(RU.translate("Settings, edited 2 files")).toBeNull();
    expect(RU.translate("explored 2 files, ran 1 command")).toBeNull();
  });

  it("takes only bb's shape for a summary: a verb and counts, before and after (#276 review)", () => {
    const named = compilePatterns(
      "ru",
      [...RU_ENTRIES, { en: "{name} section actions", text: "Действия с разделом «{name}»" }],
      { workSummaries: true },
    );
    // A command, a section's name: what follows reads like a concept, the start does not.
    expect(named.match("Ran npm test, edited 2 files")?.template).toBe("Ran {name}");
    expect(named.translate("Ran npm test, edited 2 files")).toBe("Выполнено: npm test, edited 2 files");
    expect(named.translate("Ran diagnostics, edited 2 files section actions")).toBe(
      "Действия с разделом «Ran diagnostics, edited 2 files»",
    );
    expect(named.match("Ran 2 commands, edited 2 files section actions")?.template).toBe("{name} section actions");
    // bb's one concept without a count is read by its entry, nothing else without one.
    const label = (piece: string) => `<${piece}>`;
    expect(named.match("Ran 2 commands, updating plan", label)?.text).toBe("Выполнено: 2 команды; <Updating plan>");
    expect(named.match("Ran npm test, updating plan", label)?.template).toBe("Ran {name}");
  });

  it("reads no summary in counts followed by other words, nor after a start that is no bb verb (#276 review 2)", () => {
    const panel = compilePatterns(
      "ru",
      [...RU_ENTRIES, { en: "Show {name} panel", text: "Показать панель «{name}»" }, { en: "{n} project|{n} projects", text: "{n} проект|{n} проекта|{n} проектов" }],
      { workSummaries: true },
    );
    expect(panel.translate("Show 1 project, last 7 days panel")).toBe("Показать панель «1 project, last 7 days»");
    expect(panel.translate("1 project, last 7 days")).toBeNull();
    // What bb counts, not only its verbs (#276 review 3).
    const section = compilePatterns("ru", [...RU_ENTRIES, { en: "{name} section actions", text: "Действия с разделом «{name}»" }, { en: "{n} project|{n} projects", text: "{n} проект|{n} проекта|{n} проектов" }], { workSummaries: true });
    expect(section.translate("Ran 1 check, phase 2 section actions")).toBe("Действия с разделом «Ran 1 check, phase 2»");
    expect(section.translate("1 project, running 2 commands")).toBeNull();
    expect(section.summaryTail("1 project, running 2 commands")).toBeNull();
    expect(panel.summaryTail("1 project, last 7 days")).toBeNull();
    // After counts, bb's own verbs go on with a summary; after one of bb's verbs, any.
    expect(panel.summaryTail("2 commands, explored 1 file")?.head).toBe("2 commands");
    expect(panel.summaryTail("2 commands, indexed 1 folder")).toBeNull();
    expect(panel.match("Ran 2 commands, indexed 1 folder")).toBeNull();
  });

  it("leaves a summary with a verb no template knows English whole, not to \"Ran {name}\"", () => {
    // A concept a later bb may add: the summary's shape, no template.
    expect(RU.match("Ran 2 commands, indexed 1 folder")).toBeNull();
    expect(RU.match("Indexed 1 folder, ran 2 commands")).toBeNull();
    expect(RU.summaryTail("2 commands, indexed 1 folder")).toBeNull();
  });

  it("reads a summary longer than a label, every concept of bb's in it (isLongSummary, #276 review)", () => {
    const long =
      "Explored 100 files, 100 searches, 100 lists, ran 100 commands, renamed 100 files, researched 100 search " +
      "queries, 100 web pages, generated 100 images, viewed 100 images, ran 100 subagents, ran 100 tools, updated " +
      "plan 100 times, ran 100 plugin steps";
    expect(long.length).toBeGreaterThan(240);
    const ru = patternsFor("ru");
    expect(ru.isLongSummary(long)).toBe(true);
    expect(translateValue({}, long, ru)).toBe(
      "Изучено: 100 файлов, 100 поисков, 100 списков; выполнено: 100 команд; переименовано: 100 файлов; " +
        "изучено в интернете: 100 запросов, 100 веб-страниц; сгенерировано: 100 изображений; " +
        "просмотрено: 100 изображений; выполнено: 100 субагентов, 100 инструментов; план обновлён 100 раз; " +
        "выполнено: 100 шагов плагина",
    );
    // Only a summary goes past a label's length, and only to twice that.
    expect(ru.isLongSummary(`Ran ${"x".repeat(300)}, edited 2 files`)).toBe(false);
    expect(ru.isLongSummary(`${long}, ${long}`)).toBe(false);
    expect(compilePatterns("ru", RU_ENTRIES).isLongSummary(long)).toBe(false);
  });

  it("translates the rest of a group's header after its verb", () => {
    expect(RU.translate("2 commands, explored 1 file")).toBe("2 команды; изучено: 1 файл");
    expect(RU.translate("3 files, 1 search, ran 1 command")).toBe("3 файла, 1 поиск; выполнено: 1 команда");
    // "plan 2 times" has no template of its own: a row takes it (rows.json).
    expect(RU.translate("plan 2 times, ran 1 command")).toBeNull();
  });

  it("translates the one concept without a count by translateLabel, as its exact entry", () => {
    const label = (piece: string) => (piece === "Updating plan" ? "Обновление плана" : null);
    expect(RU.match("Running 1 command, updating plan", label)?.text).toBe("Выполняется: 1 команда; обновление плана");
    expect(RU.match("Updating plan, running 2 commands", label)?.text).toBe("Обновление плана; выполняется: 2 команды");
    expect(RU.match("Running 1 command, updating plan")).toBeNull();
    // Only bb's own concept without a count; another needs one.
    expect(RU.match("Running 1 command, updating the plan", label)).toBeNull();
  });

  it("names the words of neighbouring concepts once where their translations start with the same (#470)", () => {
    const ru = compilePatterns(
      "ru",
      [
        ...RU_ENTRIES,
        ...entries({
          "Ran {n} tool|Ran {n} tools": "Выполнено: {n} инструмент|Выполнено: {n} инструмента|Выполнено: {n} инструментов",
          "Running {n} tool|Running {n} tools": "Выполняется: {n} инструмент|Выполняется: {n} инструмента|Выполняется: {n} инструментов",
          "{n} search query|{n} search queries": "{n} запрос|{n} запроса|{n} запросов",
          "Researched {list}": "Изучено в интернете: {list}",
        }),
      ],
      { workSummaries: true },
    );
    expect(ru.translate("Ran 1 command, ran 1 tool")).toBe("Выполнено: 1 команда, 1 инструмент");
    expect(ru.translate("Explored 1 file, ran 2 commands, ran 1 tool")).toBe("Изучено: 1 файл; выполнено: 2 команды, 1 инструмент");
    expect(ru.translate("Running 2 tools, running 1 command, edited 1 file")).toBe(
      "Выполняется: 2 инструмента, 1 команда; изменено: 1 файл",
    );
    expect(ru.match("Ran 1 command, ran 1 tool")?.template).toBe(
      "Ran {n} command|Ran {n} commands + Ran {n} tool|Ran {n} tools",
    );
    // Only neighbours, and only the same words up to the count: «Изучено» alone is not.
    expect(ru.translate("Ran 1 command, explored 1 file, ran 1 tool")).toBe(
      "Выполнено: 1 команда; изучено: 1 файл; выполнено: 1 инструмент",
    );
    expect(ru.translate("Explored 1 file, researched 2 search queries")).toBe("Изучено: 1 файл; изучено в интернете: 2 запроса");
    // The rest of a group's header: its first concept's words are bb's verb's
    // piece, so the first later concept keeps its own; the next ones join it.
    expect(ru.summaryTail("2 commands, ran 1 tool")).toEqual({ head: "2 commands", text: "; выполнено: 1 инструмент" });
    expect(ru.summaryTail("1 file, ran 1 command, ran 2 tools")).toEqual({
      head: "1 file",
      text: "; выполнено: 1 команда, 2 инструмента",
    });
    expect(ru.translate("1 file, ran 1 command, ran 2 tools")).toBe("1 файл; выполнено: 1 команда, 2 инструмента");
    const cjk = (locale: string, command: string, tool: string) =>
      compilePatterns(
        locale,
        [
          { en: "Ran {n} command|Ran {n} commands", text: command },
          { en: "Ran {n} tool|Ran {n} tools", text: tool },
        ],
        { workSummaries: true },
      ).translate("Ran 1 command, ran 2 tools");
    // Chinese and Japanese write the list's 、 after Han or kana.
    expect(cjk("ja", "実行：{n}件のコマンド", "実行：{n}個のツール")).toBe("実行：1件のコマンド、2個のツール");
    expect(cjk("zh-CN", "已运行 {n} 条命令", "已运行 {n} 个工具")).toBe("已运行 1 条命令、2 个工具");
    expect(cjk("es", "Ejecutando {n} comando|Ejecutando {n} comandos", "Ejecutando {n} herramienta|Ejecutando {n} herramientas")).toBe(
      "Ejecutando 1 comando, 2 herramientas",
    );
    // Korean concepts start with their noun: what two share is no verb.
    expect(cjk("ko", "이미지 {n}장 확인함", "이미지 {n}장 생성함")).toBe("이미지 1장 확인함, 이미지 2장 생성함");
    // Counts first: no words before them.
    expect(cjk("pt-BR", "{n} comando executado|{n} comandos executados", "{n} ferramenta usada|{n} ferramentas usadas")).toBe(
      "1 comando executado; 2 ferramentas usadas",
    );
  });

  it("tells the words before a concept's count (workSummaryRules.lead, #470)", () => {
    const ru = workSummaryRules("ru");
    expect(ru.lead("Выполнено: 1 команда")).toBe("Выполнено: ");
    expect(ru.lead("Изучено в интернете: 2 запроса, 1 веб-страница")).toBe("Изучено в интернете: ");
    expect(ru.lead("План обновлён 2 раза")).toBe("План обновлён ");
    expect(ru.lead("1 команда")).toBe("");
    expect(ru.lead("Обновление плана")).toBe("");
    expect(workSummaryRules("ja").lead("実行：1件のコマンド")).toBe("実行：");
    expect(workSummaryRules("zh-TW").lead("已執行 1 個命令")).toBe("已執行 ");
    // A count right after a word is no count after its words.
    expect(ru.lead("Шаг2 из 3")).toBe("");
    // Korean names every concept's words; bb's English is bb's own.
    expect(workSummaryRules("ko").lead("탐색함: 파일 2개")).toBe("");
    expect(workSummaryRules("en").lead("Ran 1 command")).toBe("");
  });

  it("splits off the later concepts for a row (summaryTail)", () => {
    expect(RU.summaryTail("3 files, 1 search, edited 2 files, ran 1 command")).toEqual({
      head: "3 files, 1 search",
      text: "; изменено: 2 файла; выполнено: 1 команда",
    });
    expect(RU.summaryTail("plan 2 times, ran 1 command")).toEqual({ head: "plan 2 times", text: "; выполнено: 1 команда" });
    expect(RU.summaryTail("plan, running 2 commands")).toEqual({ head: "plan", text: "; выполняется: 2 команды" });
    expect(RU.summaryTail("3 files, 1 search")).toBeNull();
    expect(RU.summaryTail("2 commands, viewed 1 image")).toBeNull();
    expect(RU.summaryTail("for approval on 1 command, 2 file changes")).toBeNull();
  });

  it("reads no summary unless asked to (window titles, the usage panel, the collection)", () => {
    const plain = compilePatterns("ru", RU_ENTRIES);
    expect(plain.translate("Explored 3 files, 1 search, edited 2 files")).toBeNull();
    expect(plain.summaryTail("3 files, edited 2 files")).toBeNull();
  });

  it("lowercases a later concept's first letter in German only where it starts with its verb", () => {
    const de = compilePatterns(
      "de",
      entries({
        "{n} file|{n} files": "{n} Datei|{n} Dateien",
        "Explored {list}": "Erkundet: {list}",
        "Exploring {list}": "Wird erkundet: {list}",
        "Running {n} command|Running {n} commands": "Läuft: {n} Befehl|Läuft: {n} Befehle",
        "Edited {n} file|Edited {n} files": "Bearbeitet: {n} Datei|Bearbeitet: {n} Dateien",
        "Updated plan {n} time|Updated plan {n} times": "Plan {n}-mal aktualisiert",
        "Ran {n} tool|Ran {n} tools": "{n} Tool ausgeführt|{n} Tools ausgeführt",
      }),
      { workSummaries: true },
    );
    expect(de.translate("Updated plan 2 times, explored 1 file, edited 2 files")).toBe(
      "Plan 2-mal aktualisiert; erkundet: 1 Datei; bearbeitet: 2 Dateien",
    );
    expect(de.translate("Running 1 command, exploring 2 files, updated plan 3 times, ran 1 tool")).toBe(
      "Läuft: 1 Befehl; wird erkundet: 2 Dateien; Plan 3-mal aktualisiert; 1 Tool ausgeführt",
    );
  });

  it("keeps an acronym's capitals and joins Chinese, Japanese and Korean concepts their way", () => {
    const es = compilePatterns(
      "es",
      entries({
        "Ran {n} command|Ran {n} commands": "{n} comando ejecutado|{n} comandos ejecutados",
        "Edited {n} file|Edited {n} files": "CLI: {n} archivo|CLI: {n} archivos",
        "Explored {n} file|Explored {n} files": "Explorado: {n} archivo|Explorado: {n} archivos",
      }),
      { workSummaries: true },
    );
    expect(es.translate("Ran 2 commands, edited 1 file, explored 3 files")).toBe(
      "2 comandos ejecutados; CLI: 1 archivo; explorado: 3 archivos",
    );
    const cjk = (locale: string, explored: string, ran: string) =>
      compilePatterns(
        locale,
        [
          { en: "{n} file|{n} files", text: "{n}F" },
          { en: "{n} search|{n} searches", text: "{n}S" },
          { en: "Explored {list}", text: explored },
          { en: "Ran {n} command|Ran {n} commands", text: ran },
        ],
        { workSummaries: true },
      ).translate("Explored 2 files, 1 search, ran 1 command");
    expect(cjk("zh-CN", "已探索 {list}", "已运行 {n} 条命令")).toBe("已探索 2F, 1S，已运行 1 条命令");
    expect(cjk("zh-TW", "已探索 {list}", "已執行 {n} 個命令")).toBe("已探索 2F, 1S，已執行 1 個命令");
    expect(cjk("ja", "探索：{list}", "実行：{n}件のコマンド")).toBe(
      "探索：2F, 1S、実行：1件のコマンド",
    );
    expect(cjk("ko", "탐색함: {list}", "명령 {n}개 실행함")).toBe("탐색함: 2F, 1S, 명령 1개 실행함");
    // bb's own way where a language has no rule of its own.
    expect(cjk("fr", "Exploré : {list}", "Exécuté : {n} commande")).toBe("Exploré : 2F, 1S, exécuté : 1 commande");
  });

  it.each(REGISTRY)("translates bb's summaries of several concepts in %s, done and in progress", (locale) => {
    const dictionary = {};
    const templates = patternsFor(locale);
    for (const summary of [
      "Explored 3 files, 1 search, edited 2 files, ran 1 command",
      "Ran 2 commands, explored 1 file, 2 lists",
      "Renamed 2 files, ran 1 command",
      "Deleted 1 file, explored 2 files",
      "Created 3 files, ran 1 command",
      "Researched 2 search queries, 1 web page, viewed 1 image, generated 2 images, ran 1 subagent",
      "Updated plan 2 times, ran 1 tool, ran 1 plugin step",
      "Exploring 2 files, running 1 command, editing 1 file",
      "Creating 1 file, running 2 commands",
      "Deleting 2 files, exploring 1 file",
      "Ran 1 plugin step, edited 2 files",
      "Running 2 plugin steps, editing 1 file",
      "Renaming 1 file, running 2 commands",
      "Researching 1 search query, viewing 2 images, generating 1 image, running 2 subagents, running 1 tool, running 1 plugin step",
    ]) {
      const translated = translateValue(dictionary, summary, templates);
      expect(translated, summary).not.toBeNull();
      // bb's English words, none of which a language keeps ("Tool",
      // "Subagent", "Plugin" and "Web" are German, Spanish or Japanese too).
      expect(translated, summary).not.toMatch(
        /\b(?:explor(?:ed|ing)|ran|running|edit(?:ed|ing)|creat(?:ed|ing)|delet(?:ed|ing)|renam(?:ed|ing)|research(?:ed|ing)|view(?:ed|ing)|generat(?:ed|ing)|updat(?:ed|ing)|files?|commands?|search(?:es)?|lists|images?|quer(?:y|ies)|steps?|pages?|times?)\b/i,
      );
    }
  });
});
