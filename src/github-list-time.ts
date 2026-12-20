/**
 * The time in the column "Updated" of the GitHub plugin's list of issues and
 * pull requests (#254; bb 0.52 builtin-plugins/github `hl`, the time from
 * `Oe`): "5m ago", "12h ago", "3d ago", right-aligned in a column 56 px
 * wide (`w-14`, `GITHUB_LIST_TIME_SELECTOR` of translate.ts). bb's English
 * fits up to 999 days; the language's general times often do not
 * (measured at bb's 12 px Inter: Russian «44 мин назад» 82 px, German
 * „vor 44 Min.“ 66 px, Brazilian Portuguese «há 44 min» 57 px): they wrap
 * to two lines, and the row grows taller than its neighbours.
 *
 * The entries of `dict/<lang>/patterns.json` with `"place":
 * "github-list-time"` give that column a shorter form of such a time
 * (Russian «12 ч», the column's header says «Обновлено»). They hold in that
 * column only; every other time of bb's keeps the language's general
 * templates («12 ч назад» in an issue's first line, in Activity). A
 * language without them shows its general times there too, as Chinese,
 * Japanese and Korean do, whose times fit.
 *
 * Pure and without runtime imports, like patterns.ts:
 * scripts/build-dictionary.mjs loads it straight into Node. The entries are
 * compiled as templates (engine.ts `githubListTimeFor`).
 */

/** The `place` of these entries in dict/<lang>/patterns.json. */
export const GITHUB_LIST_TIME_PLACE = "github-list-time";

/** bb's times in that column (`Oe`), the English an entry may have. */
export const GITHUB_LIST_TIMES: readonly string[] = ["{n}m ago", "{n}h ago", "{n}d ago"];

/** An entry with `"place": "github-list-time"`, as the build emits it into src/dictionaries/<lang>.ts. */
export interface ListTimeEntry {
  readonly en: string;
  readonly text: string;
}

/**
 * Checks one entry of the place and returns it; throws, naming `where`,
 * for an English that is none of bb's times there, an empty translation,
 * or a translation that drops the number or adds a placeholder.
 */
export function checkListTimeEntry({ en, text }: { readonly en: string; readonly text: string }, where: string): ListTimeEntry {
  if (!GITHUB_LIST_TIMES.includes(en)) {
    throw new Error(
      `${where}: "${en}": place ${GITHUB_LIST_TIME_PLACE} takes one of bb's times in that column: ` +
        GITHUB_LIST_TIMES.map((time) => `"${time}"`).join(", "),
    );
  }
  if (text.length === 0) {
    throw new Error(`${where}: "${en}" has no translation; leave the entry out to keep the general one`);
  }
  for (const form of text.split("|")) {
    const slots = [...form.matchAll(/\{([a-z][a-z0-9]*)\}/g)].map((match) => match[1]);
    if (slots.length !== 1 || slots[0] !== "n") {
      throw new Error(`${where}: "${en}": every form of the translation holds {n} once, and nothing else`);
    }
  }
  return { en, text };
}
