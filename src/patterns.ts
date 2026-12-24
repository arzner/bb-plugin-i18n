/**
 * Template entries: labels bb builds at runtime from a number or a name
 * ("3 projects", "On studio-mac"), which an exact dictionary can never match.
 *
 * An entry looks like an exact one, with placeholders in braces:
 *
 *   { "en": "{n} project|{n} projects", "ru": "{n} проект|{n} проекта|{n} проектов" }
 *   { "en": "On {name}", "de": "Auf {name}" }
 *
 * - `{n}`, `{n2}`, … capture a number (digits, optionally with a decimal part
 *   or thousands separators), never words. Where no template matches the
 *   label so, the templates read it once more with a count the browser
 *   grouped with another separator (`toLocaleString`: "9 500", "9 500",
 *   "9’500"; see `groupedNumberSource`), only where bb's text has that
 *   separator. Where the browser's own number format groups digits with a
 *   dot ("1.000", German; `CompileOptions.numberLocale`), a count so
 *   grouped reads as a whole number: its plural form is the thousand's,
 *   and "1.000.000" matches too.
 * - `{name}`, `{name2}`, … capture a name: text on one line that starts
 *   and ends with a non-space, up to the 240 characters of a whole label
 *   (`LABEL_CEILING`). It passes through as written: with a `SlotSource`,
 *   as bb wrote it, inner spaces included (a no-break space, two spaces).
 *   A name may stand twice in the English where bb writes the same name
 *   twice ("Install {name} so bb can start {name} sessions.", #244): the
 *   template holds only where both are the same text. Every other
 *   placeholder stands once.
 * - `{label}`, `{label2}`, … capture text on one line that starts and ends
 *   with a non-space, up to the 240 characters of a whole label: bb's own
 *   text, a label from another helper ("Online", "2m ago"), or several
 *   that bb joined with " · " ("Offline · last seen 3h ago · Linux"), which
 *   may hold a server's message. Each piece between the separators is
 *   translated like a label of its own (exact key, then templates) by the
 *   caller of `match` (translate.ts); a piece nothing translates stays as
 *   written (as bb wrote it, with a `SlotSource`), and so does the
 *   separator. A window title takes its `{label}` whole, unsplit
 *   (`CompileOptions.splitLabels`, titles.ts).
 *   A template that starts with a `{label}` ("{label} · paired {label2}")
 *   matches only where the first piece is one of bb's own strings
 *   (`CompileOptions.labels`, the snapshot), not a person's name that
 *   happens to end the same way ("Project: QA · paired Yesterday" stays
 *   with "Project: {name}"). The translator always passes the set
 *   (engine.ts); without it (the collection, which only names templates)
 *   the first piece may be anything.
 * - `{message}`, `{message2}`, … capture what a `{label}` does, a server's
 *   or a provider's message ("Machine resume failed: {message}", #268),
 *   and translate it only as a whole, never split at " · ": one of bb's
 *   own messages takes its translation (exact key, then templates), any
 *   other text (a provider's or the system's error) stays as written.
 * - `{list}`, `{list2}`, … capture a list of counts that bb joined with ", "
 *   ("Explored 2 files, 1 search", #122). Each item must match a count
 *   template of the language, one whose English starts with its only
 *   placeholder, a `{n…}`, and a space ("{n} file|{n} files"), and is
 *   translated by it, so every count takes its own plural form («2 файла,
 *   1 поиск»). The translated items are joined with ", ", or with the
 *   enumeration comma "、" after an item that ends in Han or kana, as
 *   Chinese and Japanese write a list («2個のファイル、1回の検索»). A list
 *   with an item no count template matches leaves the template unmatched.
 *   A template with a `{list}` takes one form (no `|` plural forms) and at
 *   most one `{list}`. A lone `{list}`, with no words around it, is a
 *   template too: the counts bb joins with ", " as a label of their own
 *   (a work summary's status, "2 errors, 1 interrupted", #264), its words
 *   those of its items. Row entries take a `{list}` too (rows.ts,
 *   `PatternMatcher.translateList`).
 * - A work summary of several concepts (`CompileOptions.workSummaries`,
 *   #263) is no template of its own: bb 0.52 builds it (thread-detail `Pd`,
 *   `Ad`) from one summary per concept of work ("Explored 3 files, 1
 *   search", "Ran 1 command", "Edited 2 files", …), joined with ", ", each
 *   one after the first lowercased: "Explored 3 files, 1 search, edited 2
 *   files, ran 1 command". A text is such a summary only in bb's shape:
 *   it starts with one of bb's verbs and counts (`SUMMARY_HEAD`; or, the
 *   rest of a group's header, with counts and goes on with bb's verbs,
 *   `SUMMARY_REST`), and every later concept is a verb (and "plan" for a
 *   plan update) and counts, "2 files", "1 search query"
 *   (`SUMMARY_CONCEPT`); "Ran npm test, edited 2 files" or "Show 1
 *   project, last 7 days panel" is none and reads as before. The matcher splits
 *   it where a concept starts (", " and a lowercase verb before a count,
 *   `NEXT_CONCEPT`), reads each
 *   concept with bb's capital again, translates it by a template of counts
 *   (no `{name}`, no `{label}`: "Ran {n} command", not "Ran {name}"), or,
 *   for "Updating plan", the one concept without a count, by
 *   `translateLabel` (its exact entry), and joins the translations as the
 *   language writes such a list (`SUMMARY_JOINS`): a separator of its own,
 *   and the first letter of a later concept lowercased where the language
 *   writes the verb so inside a sentence; a later concept whose
 *   translation starts with the same words as the one before goes on that
 *   one's list, the words named once («Выполнено: 1 команда,
 *   1 инструмент», #470). A summary so split is read so or not at all:
 *   no other template reads it ("Ran {name}" would take "2 commands,
 *   explored 1 file" for a name). The same holds for the rest of a
 *   group's header after its verb ("Ran" + "2 commands, explored 1
 *   file"): its first piece is counts, translated by a count template or
 *   a lone `{list}`; a row entry takes it with its own first piece and
 *   the concepts after it (`PatternMatcher.summaryTail`, rows.ts).
 * - `|` in `en` lists alternative English spellings (singular and plural);
 *   each is matched on its own.
 * - `|` in the translation lists plural forms in the CLDR order of the
 *   language's categories (zero, one, two, few, many, other: ru uses
 *   one|few|many, de uses one|other). The form is picked by
 *   `Intl.PluralRules` for the last number in the English text, the one the
 *   noun follows ("{n} of {n2} machines" agrees with `{n2}`). A category
 *   without its own form falls back to the last form.
 *
 * Matching is anchored at both ends of the normalized string, so a template
 * never matches inside a longer text, and it runs only on nodes that the exact
 * lookup has already cleared for translation (same protected subtrees).
 */

export interface PatternEntry {
  readonly en: string;
  readonly text: string;
}

/** A template that matched a key, and what it made of it. */
export interface PatternMatch {
  /** The entry's English as written in patterns.json, alternatives included. */
  readonly template: string;
  readonly text: string;
}

/**
 * Translates one piece of a `{label}` value: the translation, or `null` to
 * keep the piece as written. With a `SlotSource`, the piece is bb's text,
 * whitespace not normalized. `message` is set for the whole value of a
 * `{message}`, which only an exact key or a template with a `{message}`
 * of its own may translate (`PatternMatcher.match`'s `messagesOnly`).
 */
export type LabelTranslator = (piece: string, message?: boolean) => string | null;

/**
 * Where a value that passes through is read from: the text that stands at
 * `start` to `end` of the key (offsets into the key), as the caller wants it
 * written. The key is normalized (translate.ts collapses every run of
 * whitespace into one space), so a name read from it would lose a no-break
 * space or a second space; translate.ts reads it from bb's text instead.
 * Without one, the key's own slice is the value.
 */
export type SlotSource = (start: number, end: number) => string;

export interface PatternMatcher {
  /** How many compiled English alternatives there are. */
  readonly size: number;
  /**
   * The translation of a normalized key, or `null` if no template matches.
   * `{label}` values stay as written.
   */
  translate(key: string): string | null;
  /**
   * Like `translate`, and names the template that matched. `translateLabel`
   * translates the pieces of `{label}` values; without it they stay as
   * written. `source` gives the text of the values that pass through (a
   * name, a number, a piece nothing translates); without it they are the
   * key's. `messagesOnly` tries only the templates with a `{message}`.
   */
  match(key: string, translateLabel?: LabelTranslator, source?: SlotSource, messagesOnly?: boolean): PatternMatch | null;
  /**
   * The translation of a `{list}` value, counts bb joined with ", " ("2
   * files, 1 search"), each item by its count template; `null` unless
   * every item has one.
   */
  translateList(value: string): string | null;
  /**
   * A text that ends in the later concepts of a work summary ("3 files, 1
   * search, edited 2 files, ran 1 command", the rest of a group's header
   * after its verb): what comes before them as bb wrote it (`head`, "3
   * files, 1 search"), and their translation joined as the language joins
   * concepts, its separator first (`text`, «; изменено: 2 файла;
   * выполнено: 1 команда»). `null` without such concepts, where one of
   * them has no translation, or where the matcher reads no work summaries
   * (`CompileOptions.workSummaries`). `translateLabel` translates a
   * concept without a count ("updating plan"), as `match` takes it.
   */
  summaryTail(text: string, translateLabel?: LabelTranslator): { readonly head: string; readonly text: string } | null;
  /**
   * Whether a key longer than a label's 240 characters is a work summary
   * of several concepts, which `match` reads concept by concept, each a
   * label's length: bb 0.52's longest, every concept with its largest
   * lists, runs past 240 characters. Up to twice that (`LABEL_CEILING`);
   * `false` where the matcher reads no work summaries.
   */
  isLongSummary(key: string): boolean;
}

type SlotKind = "number" | "name" | "label" | "message" | "list";

interface CompiledPattern {
  /** The entry's English, all alternatives. */
  readonly template: string;
  readonly regex: RegExp;
  /** The same with the `d` flag: where each value stands, for a `SlotSource`. */
  readonly indexed: RegExp;
  /**
   * The same again with `{n…}` also reading a count the browser grouped
   * with a space or an apostrophe, or a dot where its number format does
   * (`groupedNumberSource`), with the `d`
   * flag; `null` without a number slot. Tried only where the `regex` of
   * every template fails.
   */
  readonly grouped: RegExp | null;
  /**
   * `regex`, `indexed` and `grouped` again with a `{name}` or `{label}`
   * right before a `{message}` taking the shortest text (`nameSource`), or
   * `null` where no slot stands there. Where the two read the key apart,
   * bb's words between the slot and the message stand in one of them too
   * and the key does not say which: the label stays as bb wrote it.
   */
  readonly fewest: { readonly regex: RegExp; readonly indexed: RegExp; readonly grouped: RegExp | null } | null;
  readonly slots: readonly string[];
  /** The regex group that captures each of `slots`, in turn. */
  readonly groups: readonly number[];
  /**
   * A name that stands twice: the group of its second place (a
   * backreference to the first, captured) and the index in `slots` of the
   * name it repeats. As bb wrote them both must be the same text.
   */
  readonly repeats: readonly { readonly group: number; readonly slot: number }[];
  /** Longest literal piece: a cheap `includes` check before the regex. */
  readonly anchor: string;
  /** Length of all literal text, used to try the most specific first. */
  readonly literalLength: number;
  readonly forms: readonly string[];
  /** Slot whose value picks the plural form, or `null` without numbers. */
  readonly pluralSlot: string | null;
  /** The `{label…}` slots, whose values are translated piece by piece. */
  readonly labelSlots: readonly string[];
  /** The `{message…}` slots, whose values are translated whole or kept. */
  readonly messageSlots: readonly string[];
  /** The `{list…}` slots, lists of counts whose items are translated one by one. */
  readonly listSlots: readonly string[];
  /** A count template, "{n} file": the template of an item of a `{list}`. */
  readonly countItem: boolean;
  /**
   * Every slot a number or a `{list}`, no `{name}` or `{label}`: a template
   * that may read a concept of a work summary ("Ran {n} command").
   */
  readonly countsOnly: boolean;
  /** The `{label…}` slot the template starts with, or `null`. */
  readonly leadingLabel: string | null;
  /**
   * The first character of an English that starts with a literal, which
   * every key it matches starts with (the regex is anchored); `null` where
   * it starts with a placeholder.
   */
  readonly first: string | null;
  /**
   * The English starts with a count (`{n}`), which starts with a digit in
   * every reading of a number (`NUMBER_SOURCE`, `groupedNumberSource`), so
   * only a key that starts with a digit can match.
   */
  readonly digitFirst: boolean;
}

const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
const NUMBER_SLOT = /^n\d*$/;
const NAME_SLOT = /^name\d*$/;
const LABEL_SLOT = /^label\d*$/;
const MESSAGE_SLOT = /^message\d*$/;
const LIST_SLOT = /^list\d*$/;
/** How bb joins the labels of one line ("Online · Linux · paired 2m ago"). */
export const LABEL_SEPARATOR = " · ";
/** How bb joins the counts of a `{list}` ("2 files, 1 search"). */
export const LIST_SEPARATOR = ", ";
/**
 * A count template, the template of a `{list}` item: its English starts
 * with its only placeholder, a number, and a space, as bb writes a count
 * ("{n} file"). "Step {n}" or "#{n} closed" is none.
 */
const COUNT_ITEM = /^\{n\d*\} [^{}]*$/;
/**
 * A translated item that ends in Han or kana: Chinese and Japanese join it
 * to the next one with the enumeration comma "、" (their glossaries), as
 * translate.ts turns a trailing mark full-width after such text. Korean
 * writes ASCII marks.
 */
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;

/** What the language writes after `text`, a translated item, before the next item of its list (`joinListItems`). */
const listSeparatorAfter = (text: string): string => (ENDS_IN_CJK.test(text) ? "、" : LIST_SEPARATOR);

/**
 * Translated items of a list bb joined with ", " (`LIST_SEPARATOR`), joined
 * as the language writes such a list: ", ", or "、" after an item that ends
 * in Han or kana (`ENDS_IN_CJK`). A `{list}`'s counts; GitHub PR Status's
 * states (pull-request-labels.ts, #404).
 */
export function joinListItems(items: readonly string[]): string {
  let text = "";
  for (const item of items) {
    if (text.length > 0) text += listSeparatorAfter(text);
    text += item;
  }
  return text;
}

/**
 * A count as bb writes it in a work summary (thread-detail `Qu`): digits,
 * a space and a noun of one or two lowercase words ("1 file", "2 search
 * queries", "3 plugin steps").
 */
const SUMMARY_COUNT = String.raw`\d+ [a-z]+(?: [a-z]+)?`;
/** Counts bb joined with ", " in one concept ("3 files, 1 search"). */
const SUMMARY_COUNTS = `${SUMMARY_COUNT}(?:, ${SUMMARY_COUNT})*`;
/**
 * A count of what bb 0.52 counts in a work summary (`Qu` in `xd`, `Od`,
 * `kd`, `Dd`, `jd`, `Md`, `Nd`): files, searches, lists, commands,
 * subagents, tools, plugin steps, search queries, web pages, images, the
 * plan's times. "1 check" or "1 project" is none.
 */
const BB_COUNT = String.raw`\d+ (?:files?|search(?:es)?|lists?|commands?|subagents?|tools?|plugin steps?|search quer(?:y|ies)|web pages?|images?|times?)`;
const BB_COUNTS = `${BB_COUNT}(?:, ${BB_COUNT})*`;
/**
 * The verbs bb 0.52 starts a concept's summary with (thread-detail `Od`,
 * `kd`, `Dd`, `jd`, `Md`, `Nd`): done and in progress; "Updated plan 2
 * times" and "Updating plan" start with "Updated" and "Updating".
 */
const SUMMARY_VERBS = [
  "Ran",
  "Running",
  "Explored",
  "Exploring",
  "Created",
  "Creating",
  "Deleted",
  "Deleting",
  "Edited",
  "Editing",
  "Renamed",
  "Renaming",
  "Researched",
  "Researching",
  "Viewed",
  "Viewing",
  "Generated",
  "Generating",
  "Updated",
  "Updating",
].join("|");
/**
 * Where a later concept of a work summary starts (`Ad`, `gd`): ", ", a
 * verb bb lowercased, "plan" after it for a plan update ("updated plan 2
 * times"), and a count; or bb's one concept without a count, "updating
 * plan" (`kd`). A count after ", " continues its concept ("…, 1 search"),
 * so exploration's and web research's own lists stay whole.
 */
const NEXT_CONCEPT = new RegExp(String.raw`, (?=[a-z]+(?: plan)? \d+ [a-z]|updating plan(?:, |$))`);
/**
 * A later concept, lowercased as bb wrote it, after a first concept of
 * bb's: its verb and counts, or "updating plan". Any word is taken for the
 * verb, not only bb 0.52's: a concept a later bb adds then has no
 * template, and the summary stays English whole instead of going to "Ran
 * {name}".
 */
const SUMMARY_CONCEPT = new RegExp(`^(?:[a-z]+(?: plan)? ${SUMMARY_COUNTS}|updating plan)$`);
/** A later concept of bb 0.52's own verbs, after a head without one. */
const BB_CONCEPT = new RegExp(`^(?:(?:${SUMMARY_VERBS.toLowerCase()})(?: plan)? ${BB_COUNTS}|updating plan)$`);
/**
 * What a work summary starts with: its first concept, one of bb's verbs
 * and counts of what bb counts ("Explored 3 files, 1 search", "Updated
 * plan 2 times"), or "Updating plan". Any other start, "Ran npm test", a
 * section named "Ran diagnostics" or "Ran 1 check", a panel "Show 1
 * project", is no summary, whatever follows.
 */
const SUMMARY_HEAD = new RegExp(`^(?:(?:${SUMMARY_VERBS})(?: plan)? ${BB_COUNTS}|Updating plan)$`);
/**
 * The rest of a group's header after its verb (bb's `Fd` splits the
 * summary at its first space): the first concept's counts ("3 files, 1
 * search"), or the "plan" of a plan update ("plan 2 times", "plan"). Its
 * later concepts must have bb's own verbs (`BB_CONCEPT`): counts alone say
 * too little ("1 project, last 7 days" is a name).
 */
const SUMMARY_REST = new RegExp(`^(?:${BB_COUNTS}|plan(?: ${BB_COUNT})?)$`);
/** bb's one concept without a count, with its capital (`kd`): the one part `translateLabel` reads. */
const COUNTLESS_CONCEPT = "Updating plan";

/**
 * How a language joins the concepts of a work summary (#263): the
 * separator, and whether a later concept's first letter is lowercased, as
 * bb lowercases its verb: always where a capital is no acronym (`first`);
 * in German only where the concept starts with its verb before a colon
 * („Erkundet: …“, „Wird erkundet: …“), since a German noun keeps its
 * capital („Plan 2-mal aktualisiert“) (`verb`); never in Chinese,
 * Japanese and Korean. A list inside a concept ("3 files, 1 search")
 * keeps ", " (`{list}`), so languages that write the semicolon between
 * the parts of a list whose parts hold commas use it here; Chinese
 * joins clauses with "，" (its "、" joins the items of one list),
 * Japanese with "、"; Korean keeps ASCII marks.
 *
 * `leads`: a later concept whose translation starts with the same words
 * before its count as the concept before it (`SUMMARY_LEAD`) goes on that
 * one's list, its words named once (#470): «Выполнено: 1 команда,
 * 1 инструмент», not «…; выполнено: 1 инструмент»; „Läuft: 2 Befehle,
 * 1 Tool“, «実行：1件のコマンド、1個のツール», «正在运行 1 条命令、1 个工具»,
 * «Ejecutando 1 comando, 1 herramienta». Not in Korean, whose concepts
 * start with their noun («이미지 1장 확인함, 이미지 2장 생성함»): the
 * words two concepts share there are no verb.
 */
interface SummaryJoin {
  readonly separator: string;
  readonly lowercase: "first" | "verb" | "never";
  readonly leads: boolean;
}
const SUMMARY_JOINS: Readonly<Record<string, SummaryJoin>> = {
  de: { separator: "; ", lowercase: "verb", leads: true },
  es: { separator: "; ", lowercase: "first", leads: true },
  ja: { separator: "、", lowercase: "never", leads: true },
  ko: { separator: ", ", lowercase: "never", leads: false },
  pt: { separator: "; ", lowercase: "first", leads: true },
  ru: { separator: "; ", lowercase: "first", leads: true },
  uk: { separator: "; ", lowercase: "first", leads: true },
  zh: { separator: "，", lowercase: "never", leads: true },
};
/** bb's own way, for a language without a rule of its own. */
const ENGLISH_JOIN: SummaryJoin = { separator: LIST_SEPARATOR, lowercase: "first", leads: false };
/**
 * The words a concept's translation starts with before its first count,
 * up to the space or the colon before it: «Выполнено: » of «Выполнено:
 * 1 команда», "Ejecutando " of "Ejecutando 2 comandos", "実行：" of
 * "実行：1件のコマンド". None where it starts with its count ("2 comandos
 * ejecutados") or has none («Обновление плана»).
 */
const SUMMARY_LEAD = /^\D*[\s:：](?=\d)/u;
/** A capital that starts a word, not an acronym ("CLI"). */
const LEADING_CAPITAL = /^\p{Lu}(?!\p{Lu})/u;
/** German: a capitalized verb (or two words) before a colon, „Ausgeführt:“, „Wird erkundet:“. */
const LEADING_VERB = /^\p{Lu}\p{Ll}*(?: \p{Ll}+)?:/u;

function summaryJoinOf(locale: string): SummaryJoin {
  return SUMMARY_JOINS[locale.split("-")[0]!.toLowerCase()] ?? ENGLISH_JOIN;
}

/**
 * How the matcher of `locale` tells a work summary of several concepts and
 * joins its translation (#263): what `compilePatterns` reads, and what the
 * live check reads to count the joined text as a translation of its
 * English (tools/livecheck-screens.mjs `summarySources`, #280).
 *
 * - `next`: where a later concept starts (`NEXT_CONCEPT`), the split;
 * - `head`: the English of a summary's first concept (`SUMMARY_HEAD`),
 *   which a template of counts translates, or `countless`;
 * - `rest`: the English of the rest of a group's header after its verb
 *   (`SUMMARY_REST`), which a template of counts or a row's last slot
 *   translates;
 * - `concept`: the English of a later concept after a `head`, as bb
 *   lowercased it (`SUMMARY_CONCEPT`), which a template of counts reads
 *   with bb's capital again, or `countless`; `restConcept` the same after
 *   a `rest`, bb's own verbs and counts only (`BB_CONCEPT`);
 * - `countless`: bb's one concept without a count, "Updating plan", which
 *   its exact entry translates;
 * - `separator` and `lowercase`: what the language writes before each
 *   later concept's translation, and that translation as it stands there;
 * - `lead`: the words a concept's translation starts with before its count
 *   («Выполнено: »), which the language names once where neighbouring
 *   concepts start with the same (`SummaryJoin.leads`, #470): the later
 *   one stands after the one before as an item of its list, without them
 *   and the separator (", ", "、" after Han or kana, as `joinListItems`
 *   writes it); "" where the language names every concept's words or the
 *   translation has none.
 */
export interface WorkSummaryRules {
  readonly next: RegExp;
  readonly head: RegExp;
  readonly rest: RegExp;
  readonly concept: RegExp;
  readonly restConcept: RegExp;
  readonly countless: string;
  readonly separator: string;
  lowercase(text: string): string;
  lead(text: string): string;
}

export function workSummaryRules(locale: string): WorkSummaryRules {
  const join = summaryJoinOf(locale);
  return {
    next: NEXT_CONCEPT,
    head: SUMMARY_HEAD,
    rest: SUMMARY_REST,
    concept: SUMMARY_CONCEPT,
    restConcept: BB_CONCEPT,
    countless: COUNTLESS_CONCEPT,
    separator: join.separator,
    lowercase: (text: string): string => {
      const lower =
        join.lowercase === "first" ? LEADING_CAPITAL.test(text) : join.lowercase === "verb" && LEADING_VERB.test(text);
      return lower ? `${text.charAt(0).toLocaleLowerCase(locale)}${text.slice(1)}` : text;
    },
    lead: (text: string): string => (join.leads ? (SUMMARY_LEAD.exec(text)?.[0] ?? "") : ""),
  };
}

/**
 * A number as bb writes it: thousands separated ("1,024"), or digits with
 * a decimal part up to JavaScript's shortest form of a double (the Account
 * Pooler's `${minutes / 60} hour limit`: "0.3333333333333333").
 */
const NUMBER_SOURCE = String.raw`(\d{1,3}(?:,\d{3})+|\d{1,12}(?:\.\d{1,20})?)`;
/**
 * A count as a browser writes it with `toLocaleString` where it groups the
 * digits with a no-break space (Russian, Ukrainian, Polish, Czech, …: "9 500"),
 * a narrow no-break space (French: "9 500") or an apostrophe (Swiss German:
 * "9'500", "9’500"), and with a dot where the browser's own number format
 * groups so (German, Brazilian Portuguese, …: "1.000.000"; `dots`). The key
 * holds an ASCII space for the first two (translate.ts collapses
 * whitespace), so this reads it there, and the match stands only where bb's
 * text has a no-break space (`groupedNumber`): a key's space between two
 * numbers bb wrote apart is no group separator. Tried only where no
 * template matches with `NUMBER_SOURCE`, so a label any template reads
 * keeps that reading: "Nothing to update on all 1’000 machines." of a
 * machine named "all 1’000 machines" stays with "Nothing to update on
 * {name}.", the name as written.
 */
function groupedNumberSource(dots: boolean): string {
  return String.raw`(\d{1,3}(?:,\d{3})+|\d{1,3}(?:[ '\u2019${dots ? "." : ""}]\d{3})+|\d{1,12}(?:\.\d{1,20})?)`;
}

/** How a browser groups a count's digits, as `groupedNumberSource` reads them. */
interface NumberGroups {
  /**
   * A grouped count as bb wrote it: one separator throughout, a no-break
   * space (U+00A0), a narrow no-break space (U+202F), an apostrophe (U+0027,
   * U+2019) or, with `dots`, a dot, never an ASCII space.
   */
  readonly written: RegExp;
  /** A value that the grouped reading reads and `NUMBER_SOURCE` does not: digits grouped with a space, an apostrophe or a dot. */
  readonly value: RegExp;
  /** Cheap check before the grouped regex runs: digits, a separator, three digits. */
  readonly hint: RegExp;
  /** Whether a dot groups digits ("1.000" is a thousand). */
  readonly dots: boolean;
}

function numberGroups(dots: boolean): NumberGroups {
  const separators = dots ? "[ '\u2019.]" : "[ '\u2019]";
  return {
    written: new RegExp(String.raw`^\d{1,3}([\u00a0\u202f'\u2019${dots ? "." : ""}])\d{3}(?:\1\d{3})*$`),
    value: new RegExp(String.raw`^\d{1,3}(?:${separators}\d{3})+$`),
    hint: new RegExp(String.raw`\d${separators}\d{3}`),
    dots,
  };
}

/**
 * Whether `locale`'s number format (the browser's own without one, as bb's
 * `toLocaleString` writes counts) groups digits with a dot: "1.000.000".
 */
function groupsWithDots(locale: string | undefined): boolean {
  try {
    return new Intl.NumberFormat(locale).formatToParts(1000000).some((part) => part.type === "group" && part.value === ".");
  } catch {
    return false;
  }
}

/** A count grouped with dots: "1.000", "1.000.000". */
const DOT_GROUPED = /^\d{1,3}(?:\.\d{3})+$/;

/**
 * The count a number slot's value stands for, to pick a plural form: its
 * group separators dropped; with `dots`, a value grouped with dots is a
 * whole number ("1.000" a thousand, not one).
 */
function countOf(value: string, dots: boolean): number {
  if (dots && DOT_GROUPED.test(value)) return Number(value.replace(/\./g, ""));
  return Number(value.replace(/[, '\u2019]/g, ""));
}
/**
 * The longest label templates run on (MAX_STRING_LENGTH, translate.ts; this
 * module has no runtime imports). A `{name}` and a `{label}` may take all of
 * it. bb's names have no common bound: an MCP connection's name runs to 80
 * characters, a machine's to 100, a thread's title and an automation's name
 * to 200, a branch name is a prefix of up to 64 before bb's own part, and a
 * URL holds a host name. A shorter limit (64 before #141) left labels with
 * such a name English; the literal text around a slot is what keeps a
 * template from matching any text, at any length.
 */
const LABEL_CEILING = 240;
/**
 * What `matchOnce` gives for a template with a `{message}` that matched
 * bb's words around it but leaves the label as bb wrote it (a message it
 * cannot hold, a name and a message that split two ways): no template
 * reads the label, in any pass of `match`.
 */
const CLAIMED = Symbol("claimed");
/** What ends a line: a `{name}` or `{label}` holds none, also as bb wrote it. */
export const LINE_BREAK = /[\n\r\u2028\u2029]/;
/** What a `{name}` may not start or end with (CompileOptions.nameEdges). */
const NAME_EDGE = { "any-space": String.raw`\S`, "ascii-space": String.raw`[^\t\n\f\r ]` } as const;
/**
 * A `{name}`'s or a `{label}`'s source, the longest text that lets the
 * template match; a lazy one, the shortest (`CompiledPattern.fewest`).
 */
const nameSource = (length: number, edge: string, lazy = false) => {
  const fewest = lazy ? "?" : "";
  return String.raw`(${edge}(?:[^\n]{0,${Math.max(0, length - 2)}}${fewest}${edge})?${fewest})`;
};

/** The slot sources of a template: a name's, a label's and their lazy ones. */
interface SlotSources {
  readonly name: string;
  readonly label: string;
  readonly lazyName: string;
  readonly lazyLabel: string;
}

export interface CompileOptions {
  /**
   * The longest text a `{name}` matches; by default the 240 characters of a
   * whole label (`LABEL_CEILING`). Window titles take longer names
   * (titles.ts), which a title holds with no label ceiling.
   */
  readonly maxNameLength?: number;
  /**
   * The spaces a `{name}` may not start or end with: any (the default, for
   * labels, whose text is trimmed of every space), or ASCII ones only (window
   * titles: `document.title` keeps a no-break space at a name's edge).
   */
  readonly nameEdges?: keyof typeof NAME_EDGE;
  /**
   * bb's own strings: the first piece of a template that starts with a
   * `{label}` must be one of them. Without the set, any piece may be.
   */
  readonly labels?: ReadonlySet<string>;
  /**
   * Whether a `{label}` value is split at ` · ` into pieces that are
   * translated one by one (the default, for labels in the page). `false`
   * hands the whole value to `translateLabel` as one piece: a window
   * title's `{label}` is one of bb's labels as a whole, or none
   * (titles.ts), so "Memory · Files", a plugin's name, is never read as
   * two labels.
   */
  readonly splitLabels?: boolean;
  /**
   * Whether the literal text of a template must hold an English word (two
   * letters), the default: the words are what keeps a template from
   * matching any short text. `false` for the templates of the sidebar's
   * usage panel (usage-panel.ts), "{n}h" and "{n}h {n2}m", which hold on a
   * usage window's button only, where the place says what they are.
   */
  readonly requireWords?: boolean;
  /**
   * The locale whose number format wrote bb's counts: the browser's own by
   * default, as bb's `toLocaleString` uses it. Where it groups digits with
   * a dot (German: "1.000 installs"), a count so grouped is a whole number
   * (`countOf`) and one of several groups matches (`groupedNumberSource`).
   * A decimal bb writes with JavaScript's own dot ("1.125 hour limit")
   * reads there as a thousand and more too, for its plural form only; its
   * value passes through as written.
   */
  readonly numberLocale?: string;
  /**
   * Whether a work summary of several concepts is read concept by concept
   * and joined as the language joins them (#263; see the module's doc).
   * The translator's templates do (engine.ts); window titles, the usage
   * panel and the collection, which only names templates, do not.
   */
  readonly workSummaries?: boolean;
  /**
   * Keys no template reads, normalized like keys: the fragments of
   * sentences that dict/exclude.json keeps English in every language, as
   * no exact entry reads them (#478). A fragment that happens to fit a
   * template ("On the server machine run " of "On {name}") would read
   * half translated beside the English rest of its line. A `{label}`
   * value's piece is a key of its own and skips them too.
   */
  readonly excluded?: ReadonlySet<string>;
}

/** CLDR order of plural categories; forms in a translation follow it. */
const CLDR_ORDER: readonly Intl.LDMLPluralRule[] = [
  "zero",
  "one",
  "two",
  "few",
  "many",
  "other",
];

function slotKind(name: string): SlotKind | null {
  if (NUMBER_SLOT.test(name)) return "number";
  if (NAME_SLOT.test(name)) return "name";
  if (LABEL_SLOT.test(name)) return "label";
  if (MESSAGE_SLOT.test(name)) return "message";
  if (LIST_SLOT.test(name)) return "list";
  return null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Placeholder names in a string, in order of appearance. */
export function placeholdersOf(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]!);
}

/** The plural categories a language uses, in CLDR order. */
export function pluralCategories(locale: string): Intl.LDMLPluralRule[] {
  const used = new Set(new Intl.PluralRules(locale).resolvedOptions().pluralCategories);
  return CLDR_ORDER.filter((category) => used.has(category));
}

function compileAlternative(
  template: string,
  en: string,
  forms: readonly string[],
  sources: SlotSources,
  requireWords: boolean,
  groupedNumber: string,
): CompiledPattern {
  const slots: string[] = [];
  const groups: number[] = [];
  const repeats: { group: number; slot: number }[] = [];
  let group = 0;
  let source = "^";
  let groupedSource = "^";
  // The same with a slot right before a `{message}` lazy (`fewest`).
  let fewestSource = "^";
  let fewestGroupedSource = "^";
  let beforeMessage = false;
  let anchor = "";
  let literalLength = 0;
  let last = 0;

  const addLiteral = (literal: string) => {
    source += escapeRegExp(literal);
    groupedSource += escapeRegExp(literal);
    fewestSource += escapeRegExp(literal);
    fewestGroupedSource += escapeRegExp(literal);
    literalLength += literal.length;
    if (literal.trim().length > anchor.trim().length) anchor = literal;
  };

  const placeholders = [...en.matchAll(PLACEHOLDER)];
  for (const [index, match] of placeholders.entries()) {
    const name = match[1]!;
    const kind = slotKind(name);
    if (kind === null) {
      throw new Error(`"${en}": unknown placeholder {${name}}; use {n…}, {name…}, {label…}, {message…} or {list…}`);
    }
    const again = slots.includes(name);
    // Only a name may stand twice: bb writes the same name in both places
    // ("Install {name} so bb can start {name} sessions.", #244).
    if (again && kind !== "name") {
      throw new Error(`"${en}": placeholder {${name}} appears twice`);
    }
    if (slots.length > 0 && match.index === last) {
      throw new Error(`"${en}": placeholders {${slots[slots.length - 1]}} and {${name}} touch`);
    }
    addLiteral(en.slice(last, match.index));
    if (again) {
      // The second time it is the text of the first: a backreference,
      // captured in a group of its own, so the match can compare the two
      // as bb wrote them (a key's single space may stand for two). The
      // group's parentheses keep a digit after it out of the reference.
      const slot = slots.indexOf(name);
      const reference = `(\\${groups[slot]!})`;
      source += reference;
      groupedSource += reference;
      fewestSource += reference;
      fewestGroupedSource += reference;
      repeats.push({ group: ++group, slot });
      last = match.index + match[0].length;
      continue;
    }
    // A `{message}` and a `{list}` read like a `{label}`: one line of up to
    // 240 characters; a list's items decide whether it matches. A slot right
    // before a `{message}` is read the shortest way too (`fewest`).
    const next = placeholders[index + 1]?.[1];
    const lazy = kind !== "number" && next !== undefined && slotKind(next) === "message";
    if (lazy) beforeMessage = true;
    const wide = kind === "label" || kind === "message" || kind === "list";
    const words = wide ? sources.label : sources.name;
    const fewestWords = lazy ? (wide ? sources.lazyLabel : sources.lazyName) : words;
    source += kind === "number" ? NUMBER_SOURCE : words;
    groupedSource += kind === "number" ? groupedNumber : words;
    fewestSource += kind === "number" ? NUMBER_SOURCE : fewestWords;
    fewestGroupedSource += kind === "number" ? groupedNumber : fewestWords;
    slots.push(name);
    groups.push(++group);
    last = match.index + match[0].length;
  }
  addLiteral(en.slice(last));
  source += "$";
  groupedSource += "$";
  fewestSource += "$";
  fewestGroupedSource += "$";

  if (slots.length === 0) {
    throw new Error(`"${en}": a template needs at least one placeholder`);
  }
  const literal = en.replace(PLACEHOLDER, "");
  // A lone `{list}` holds no words of its own, but every item of it must
  // be one of the language's count templates, whose words keep it from
  // matching any text ("2 errors, 1 interrupted", #264).
  const loneList = slots.length === 1 && slotKind(slots[0]!) === "list" && literal.length === 0;
  if (!loneList && (requireWords ? !/[A-Za-z]{2}/.test(literal) : !/[A-Za-z]/.test(literal))) {
    throw new Error(`"${en}": a template needs English words around its placeholders`);
  }

  for (const form of forms) {
    for (const name of placeholdersOf(form)) {
      if (!slots.includes(name)) {
        throw new Error(`"${en}": the translation uses {${name}}, which English lacks`);
      }
    }
  }

  // The noun follows the last number in English: "3 of 5 machines".
  const numbers = slots.filter((name) => slotKind(name) === "number");
  const pluralSlot = numbers[numbers.length - 1] ?? null;

  const listSlots = slots.filter((name) => slotKind(name) === "list");
  if (listSlots.length > 1) {
    throw new Error(`"${en}": a template takes at most one {list}`);
  }
  if (listSlots.length > 0 && forms.length > 1) {
    throw new Error(`"${en}": {list} takes one form, without | plural forms`);
  }

  return {
    template,
    regex: new RegExp(source),
    indexed: new RegExp(source, "d"),
    grouped: pluralSlot === null ? null : new RegExp(groupedSource, "d"),
    fewest: beforeMessage
      ? {
          regex: new RegExp(fewestSource),
          indexed: new RegExp(fewestSource, "d"),
          grouped: pluralSlot === null ? null : new RegExp(fewestGroupedSource, "d"),
        }
      : null,
    slots,
    groups,
    repeats,
    anchor: anchor.trim(),
    literalLength,
    forms,
    pluralSlot,
    labelSlots: slots.filter((name) => slotKind(name) === "label"),
    messageSlots: slots.filter((name) => slotKind(name) === "message"),
    listSlots,
    countItem: COUNT_ITEM.test(en),
    countsOnly: slots.every((name) => {
      const kind = slotKind(name);
      return kind === "number" || kind === "list";
    }),
    leadingLabel: slotKind(slots[0]!) === "label" && en.indexOf(`{${slots[0]}}`) === 0 ? slots[0]! : null,
    first: en.startsWith("{") ? null : en.charAt(0),
    digitFirst: slotKind(slots[0]!) === "number" && en.indexOf(`{${slots[0]}}`) === 0,
  };
}

/**
 * Compiles a language's templates once. Throws on a malformed entry, so a bad
 * template fails the dictionary tests instead of silently never matching.
 */
export function compilePatterns(
  locale: string,
  entries: readonly PatternEntry[],
  {
    maxNameLength = LABEL_CEILING,
    nameEdges = "any-space",
    labels,
    splitLabels = true,
    requireWords = true,
    numberLocale,
    workSummaries = false,
    excluded,
  }: CompileOptions = {},
): PatternMatcher {
  const separator = splitLabels ? LABEL_SEPARATOR : null;
  const piecesOf = (value: string): string[] => (separator === null ? [value] : value.split(separator));
  const edge = NAME_EDGE[nameEdges];
  const sources: SlotSources = {
    name: nameSource(maxNameLength, edge),
    label: nameSource(LABEL_CEILING, edge),
    lazyName: nameSource(maxNameLength, edge, true),
    lazyLabel: nameSource(LABEL_CEILING, edge, true),
  };
  const categories = pluralCategories(locale);
  const rules = new Intl.PluralRules(locale);
  const groups = numberGroups(groupsWithDots(numberLocale));
  const groupedNumber = groupedNumberSource(groups.dots);
  const compiled: CompiledPattern[] = [];

  for (const entry of entries) {
    const forms = entry.text.split("|").map((form) => form.trim());
    if (forms.some((form) => form.length === 0)) {
      throw new Error(`"${entry.en}": empty plural form in "${entry.text}"`);
    }
    if (forms.length > categories.length) {
      throw new Error(
        `"${entry.en}": ${forms.length} plural forms, but ${locale} has ` +
          `${categories.length} (${categories.join(", ")})`,
      );
    }
    const alternatives = entry.en.split("|").map((alternative) => alternative.trim());
    const reference = [...placeholdersOf(alternatives[0] ?? "")].sort().join(",");
    for (const alternative of alternatives) {
      if ([...placeholdersOf(alternative)].sort().join(",") !== reference) {
        throw new Error(`"${entry.en}": alternatives differ in placeholders`);
      }
      const pattern = compileAlternative(entry.en, alternative, forms, sources, requireWords, groupedNumber);
      if (forms.length > 1 && pattern.pluralSlot === null) {
        throw new Error(`"${entry.en}": plural forms need a number placeholder`);
      }
      compiled.push(pattern);
    }
  }

  // The most specific template wins: "{n} running threads" before "{n} {name}".
  // A template with a `{message}` goes before all others: the message is a
  // server's free text after bb's own words, which another template could
  // read as a name ("Cleanup failed: plugin update available" is no
  // "{name} update available", #268).
  compiled.sort(
    (left, right) =>
      Number(right.messageSlots.length > 0) - Number(left.messageSlots.length > 0) ||
      right.literalLength - left.literalLength,
  );

  const pick = (pattern: CompiledPattern, values: Map<string, string>): string => {
    if (pattern.forms.length === 1 || pattern.pluralSlot === null) {
      return pattern.forms[0]!;
    }
    const count = countOf(values.get(pattern.pluralSlot) ?? "", groups.dots);
    const index = categories.indexOf(rules.select(count));
    return pattern.forms[Math.min(index, pattern.forms.length - 1)] ?? pattern.forms[pattern.forms.length - 1]!;
  };

  // The templates a key may match, by its first character, each list in
  // the order of `compiled`: those whose English starts with that
  // character, and those that start with a placeholder (`anyFirst`). A
  // template that starts with a literal matches no key that starts
  // otherwise, so a key skips most templates without a look. One that
  // starts with a count matches only a key that starts with a digit: it is
  // in the lists of the ten digits, not in the others.
  const anyFirst = compiled.filter((pattern) => pattern.first === null && !pattern.digitFirst);
  const byFirst = new Map<string, CompiledPattern[]>();
  const firsts = new Set([...compiled.map((pattern) => pattern.first), ..."0123456789"]);
  for (const first of firsts) {
    if (first === null) continue;
    const digit = first >= "0" && first <= "9";
    byFirst.set(first, compiled.filter((pattern) => (pattern.first === null && (digit || !pattern.digitFirst)) || pattern.first === first));
  }

  // The count templates, the most specific first, as `compiled`.
  const countItems = compiled.filter((pattern) => pattern.countItem);

  /** One item of a `{list}`, "2 files": its count template's translation, or `null`. */
  const translateCountItem = (item: string): string | null => {
    for (const pattern of countItems) {
      if (pattern.anchor.length > 0 && !item.includes(pattern.anchor)) continue;
      const found = pattern.regex.exec(item);
      if (found === null) continue;
      const values = new Map([[pattern.slots[0]!, found[pattern.groups[0]!]!]]);
      return pick(pattern, values).replace(PLACEHOLDER, (whole, name: string) => values.get(name) ?? whole);
    }
    return null;
  };

  /** A `{list}` value, items translated one by one (`PatternMatcher.translateList`). */
  const translateList = (value: string): string | null => {
    const items: string[] = [];
    for (const item of value.split(LIST_SEPARATOR)) {
      const translated = translateCountItem(item);
      if (translated === null) return null;
      items.push(translated);
    }
    return joinListItems(items);
  };

  const join = workSummaryRules(locale);

  /**
   * A work summary of several concepts as bb wrote it: what comes before
   * the later concepts (the first concept, or the rest of a group's header
   * after its verb), and the later concepts, lowercased as bb wrote them.
   * `null` for any other text, also where the matcher reads no work
   * summaries. Cheap where the text holds no ", ".
   */
  const splitSummary = (key: string): { readonly head: string; readonly concepts: readonly string[] } | null => {
    if (!workSummaries || !key.includes(LIST_SEPARATOR)) return null;
    const [head, ...concepts] = key.split(NEXT_CONCEPT);
    if (head === undefined || concepts.length === 0) return null;
    const later = SUMMARY_HEAD.test(head) ? SUMMARY_CONCEPT : SUMMARY_REST.test(head) ? BB_CONCEPT : null;
    if (later === null || !concepts.every((concept) => later.test(concept))) return null;
    return { head, concepts };
  };

  /**
   * One part of a work summary (its head, or a concept with bb's capital
   * again): its translation by a template of counts, or, for bb's one
   * concept without a count ("Updating plan"), by `translateLabel` (its
   * exact entry); `null` where neither has one, or the translation keeps
   * it English.
   */
  const translatePart = (part: string, translateLabel?: LabelTranslator): PatternMatch | null => {
    const found = matchOnce(part, false, undefined, undefined, true);
    if (found === CLAIMED) return null;
    if (found !== null) return found;
    if (part !== COUNTLESS_CONCEPT || translateLabel === undefined) return null;
    const text = translateLabel(part);
    return text === null || text.length === 0 || text === part ? null : { template: part, text };
  };

  /**
   * The later concepts of a summary translated, each with the language's
   * separator before it, or, where it starts with the same words as the
   * one before, as an item of that one's list (`WorkSummaryRules.lead`,
   * #470). `before` is the translation before them, the first concept's;
   * none for the rest of a group's header, whose first concept's words a
   * row writes in a piece of their own.
   */
  const translateConcepts = (
    concepts: readonly string[],
    translateLabel?: LabelTranslator,
    before = "",
  ): { readonly text: string; readonly templates: readonly string[] } | null => {
    let text = "";
    let lead = join.lead(before);
    const templates: string[] = [];
    for (const concept of concepts) {
      const found = translatePart(`${concept.charAt(0).toUpperCase()}${concept.slice(1)}`, translateLabel);
      if (found === null) return null;
      const own = join.lead(found.text);
      text +=
        own.length > 0 && own === lead
          ? listSeparatorAfter(text.length > 0 ? text : before) + found.text.slice(own.length)
          : join.separator + join.lowercase(found.text);
      lead = own;
      templates.push(found.template);
    }
    return { text, templates };
  };

  /** A work summary of several concepts, translated whole or not at all. */
  const matchSummary = (
    summary: { readonly head: string; readonly concepts: readonly string[] },
    translateLabel?: LabelTranslator,
  ): PatternMatch | null => {
    const head = translatePart(summary.head, translateLabel);
    if (head === null) return null;
    const rest = translateConcepts(summary.concepts, translateLabel, head.text);
    if (rest === null) return null;
    // The templates that read it, in order: what `explain` names.
    return { template: [head.template, ...rest.templates].join(" + "), text: head.text + rest.text };
  };

  const summaryTail = (text: string, translateLabel?: LabelTranslator) => {
    const key = text.replace(/\s+/g, " ").trim();
    const summary = splitSummary(key);
    if (summary === null) return null;
    const rest = translateConcepts(summary.concepts, translateLabel);
    return rest === null ? null : { head: summary.head, text: rest.text };
  };

  const match = (
    key: string,
    translateLabel?: LabelTranslator,
    source?: SlotSource,
    messagesOnly = false,
  ): PatternMatch | null => {
    // A fragment of dict/exclude.json stays English (#478).
    if (excluded?.has(key) === true) return null;
    // A work summary of several concepts is read concept by concept, or not
    // at all: "Ran {name}" would read the rest as a name (#263). A message
    // is one of bb's messages or none (#268).
    const summary = messagesOnly ? null : splitSummary(key);
    if (summary !== null) return matchSummary(summary, translateLabel);
    // Every template reads the key as it reads numbers first; a count
    // grouped with a space or an apostrophe only after none did, so a label
    // that matched before matches the same way, a name that reads like a
    // count included (#230).
    for (const grouped of groups.hint.test(key) ? [false, true] : [false]) {
      const found = matchOnce(key, grouped, translateLabel, source, false, messagesOnly);
      // Claimed: the label stays as bb wrote it, also for the reading of
      // grouped counts, where that template would not take part (#392).
      if (found === CLAIMED) return null;
      if (found !== null) return found;
    }
    return null;
  };

  const matchOnce = (
    key: string,
    grouped: boolean,
    translateLabel?: LabelTranslator,
    source?: SlotSource,
    countsOnly = false,
    messagesOnly = false,
  ): PatternMatch | typeof CLAIMED | null => {
    for (const pattern of byFirst.get(key.charAt(0)) ?? anyFirst) {
      if (countsOnly && !pattern.countsOnly) continue;
      if (messagesOnly && pattern.messageSlots.length === 0) continue;
      if (pattern.anchor.length > 0 && !key.includes(pattern.anchor)) continue;
      if (grouped && pattern.grouped === null) continue;
      const regexOf = (of: Pick<CompiledPattern, "regex" | "indexed" | "grouped">) =>
        grouped ? of.grouped! : source === undefined ? of.regex : of.indexed;
      let found = regexOf(pattern).exec(key);
      if (found === null) continue;
      // A template that starts with a `{label}` reads only one of bb's
      // strings there (its first piece).
      const leads = (match: RegExpExecArray) => {
        if (pattern.leadingLabel === null || labels === undefined) return true;
        const value = match[pattern.groups[pattern.slots.indexOf(pattern.leadingLabel)]!]!;
        return labels.has(piecesOf(value)[0]!);
      };
      // A slot right before a `{message}`: where its longest and its
      // shortest reading both hold, bb's words between the two stand in the
      // name (a file "Plan: Q4.pdf") or in the message ("ssh exited 1 ·
      // Retry") and the key does not tell which. The template claims the
      // label and leaves it as bb wrote it, as for a message it cannot hold.
      if (pattern.fewest !== null) {
        const shortest = regexOf(pattern.fewest).exec(key)!;
        if (pattern.groups.some((group) => shortest[group] !== found![group])) {
          const longestLeads = leads(found);
          if (longestLeads && leads(shortest)) return CLAIMED;
          if (!longestLeads) found = shortest;
        }
      }
      // The values as the key reads them pick the plural form and the
      // leading label; what passes through comes from `source`.
      const values = new Map<string, string>();
      pattern.slots.forEach((name, index) => values.set(name, found![pattern.groups[index]!]!));
      if (!leads(found)) continue;
      // What passes through comes from bb's text, where a value must still
      // be one line within its slot's limit: the key's single space may
      // stand for a line break or a long run of spaces (#141).
      const starts: number[] = [];
      let fits = true;
      pattern.slots.forEach((name, index) => {
        const [start, end] = found.indices?.[pattern.groups[index]!] ?? [0, 0];
        starts.push(start);
        const kind = slotKind(name);
        // A count read with a space or an apostrophe between its groups
        // stands only as bb wrote it with one separator of a browser's
        // number format, never an ASCII space (the key's own text, without
        // a `source`, is bb's).
        if (grouped && kind === "number" && groups.value.test(values.get(name)!)) {
          const written = source === undefined ? values.get(name)! : source(start, end);
          if (!groups.written.test(written)) fits = false;
        }
        if (source === undefined) return;
        const limit =
          kind === "name"
            ? maxNameLength
            : kind === "label" || kind === "message" || kind === "list"
              ? LABEL_CEILING
              : Infinity;
        const text = source(start, end);
        if (text.length > limit || LINE_BREAK.test(text)) fits = false;
      });
      // A name that stands twice is the same name only as bb wrote it in
      // both places (the regex compared the key's, whose spaces collapse).
      if (source !== undefined) {
        for (const repeat of pattern.repeats) {
          const [start, end] = found.indices?.[repeat.group] ?? [0, 0];
          const [firstStart, firstEnd] = found.indices?.[pattern.groups[repeat.slot]!] ?? [0, 0];
          if (source(start, end) !== source(firstStart, firstEnd)) fits = false;
        }
      }
      // A template with a `{message}` that matched bb's words around it
      // claims the label: a message it cannot hold (several lines, too
      // long) leaves the whole label as bb wrote it, not to another template
      // that would read the message's words as a name (#268).
      if (!fits && pattern.messageSlots.length > 0) return CLAIMED;
      if (!fits) continue;
      // A list holds only where a count template takes each of its items;
      // its counts are digits, read from the key.
      const written = new Map<string, string>();
      for (const name of pattern.listSlots) {
        const translated = translateList(values.get(name)!);
        if (translated === null) {
          fits = false;
          break;
        }
        written.set(name, translated);
      }
      if (!fits) continue;
      pattern.slots.forEach((name, index) => {
        if (written.has(name)) return;
        const value = values.get(name)!;
        const asWritten = (from: number, piece: string) =>
          source === undefined ? piece : source(starts[index]! + from, starts[index]! + from + piece.length);
        if (pattern.messageSlots.includes(name)) {
          // A message is one of bb's as a whole or none: never split at
          // " · ", which a provider's error may hold (#268).
          const raw = asWritten(0, value);
          written.set(name, translateLabel?.(raw, true) ?? raw);
          return;
        }
        if (!pattern.labelSlots.includes(name)) {
          written.set(name, asWritten(0, value));
          return;
        }
        // A piece goes to `translateLabel` as bb wrote it, which normalizes
        // it for the lookup and reads a nested template's values from it.
        let from = 0;
        const pieces = piecesOf(value).map((piece) => {
          const at = from;
          from += piece.length + LABEL_SEPARATOR.length;
          if (piece.length === 0) return piece;
          const raw = asWritten(at, piece);
          return translateLabel?.(raw) ?? raw;
        });
        written.set(name, pieces.join(LABEL_SEPARATOR));
      });
      const text = pick(pattern, values).replace(
        PLACEHOLDER,
        (whole, name: string) => written.get(name) ?? whole,
      );
      return { template: pattern.template, text };
    }
    return null;
  };

  return {
    size: compiled.length,
    translate: (key: string): string | null => match(key)?.text ?? null,
    match,
    translateList,
    summaryTail,
    isLongSummary: (key: string): boolean => key.length <= 2 * LABEL_CEILING && splitSummary(key) !== null,
  };
}

/** A matcher that never matches, for languages without templates. */
export const NO_PATTERNS: PatternMatcher = {
  size: 0,
  translate: () => null,
  match: () => null,
  translateList: () => null,
  summaryTail: () => null,
  isLongSummary: () => false,
};
