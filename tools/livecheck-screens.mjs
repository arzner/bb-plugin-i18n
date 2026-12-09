/**
 * What tools/livecheck.mjs looks at and how it tells a translated label in the
 * page: the screens it opens, the regexes of the plural templates, and the
 * code it installs in every page (translated or English, clipped or not).
 *
 * The in-page functions below run in Chrome: tools/livecheck.mjs installs
 * them with `pageScript`, which inlines their source. They must therefore not
 * use anything from this module or from Node; the unit tests run the same
 * source.
 */

/** bb's own routes plus catalogs; catalog text comes from the server. */
export const DEFAULT_ROUTES = Object.freeze([
  "/",
  "/settings",
  "/settings/appearance",
  "/settings/keyboard",
  "/settings/files",
  "/settings/machines",
  "/settings/updates",
  "/settings/providers",
  "/settings/experiments",
  "/settings/archived",
  "/settings/usage",
  "/settings/marketplaces",
  "/settings/community",
  "/settings/plugins/i18n",
  "/settings/plugins/memory",
  "/settings/plugins/tasks",
  "/extensions/plugins",
  "/extensions/plugins?view=installed",
  "/extensions/skills",
  "/automations",
]);

/** The routes to check: the ones given on the command line, or every default one. */
export function screenRoutes(positionals) {
  return positionals.length ? positionals : [...DEFAULT_ROUTES];
}

/** The screen name of a route: report entries and screenshot file names. */
export const slug = (route) => route.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "home";

/**
 * A label translated by a template ("12 Projekte") is not a dictionary value,
 * so every plural form of every template becomes an anchored regex, with the
 * same number and name slots as src/patterns.ts.
 */
export function templateSources(patterns) {
  return patterns.flatMap(({ text }) =>
    text.split("|").map(
      (form) =>
        "^" +
        form
          .trim()
          .split(/(\{[a-z][a-z0-9]*\})/)
          .map((part) =>
            /^\{n\d*\}$/.test(part)
              ? String.raw`[\d.,]+`
              : /^\{name\d*\}$/.test(part)
                ? String.raw`\S(?:.{0,62}\S)?`
                : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          )
          .join("") +
        "$",
    ),
  );
}

/**
 * In the page: whether a text is a translation. `list` holds the dictionary
 * values, `punctuation` the source of TRAILING_PUNCTUATION (src/translate.ts),
 * `sources` the template regexes. Same matching as the plugin: "Settings:" is
 * "Settings" plus a mark, "12 Projekte" comes from a template.
 */
export function translatedMatcher({ list, punctuation, sources }) {
  const set = new Set(list);
  const rule = new RegExp(punctuation);
  // After Chinese text the plugin carries the mark over full-width ("错误：").
  const wide = /^(.*?[^\s。：！？…])([。：！？…])$/;
  const patterns = sources.map((source) => new RegExp(source));
  return (text) => {
    if (set.has(text)) return true;
    const match = rule.exec(text);
    if (match && set.has(match[1])) return true;
    const wideMatch = wide.exec(text);
    if (wideMatch && set.has(wideMatch[1])) return true;
    return patterns.some((pattern) => pattern.test(text));
  };
}

/**
 * In the page: whether a visible text that is not a translation counts as an
 * English string left. Translations may be one character ("关", "是");
 * English needs two letters. Paths and lowercase tokens (ids, versions) do not
 * count.
 */
export function countsAsEnglish(text) {
  if (text.length < 2) return false;
  if (!/[A-Za-z]{2}/.test(text)) return false;
  if (/[/\\]/.test(text)) return false;
  if (/^[a-z0-9.+-]+$/.test(text)) return false;
  return true;
}

/**
 * In the page: whether a label is clipped, from its element's box and
 * computed style. Wider content clips when the element does not let it show
 * (overflow other than visible) or cuts it with an ellipsis; taller content
 * clips when the element neither shows nor scrolls it. One pixel is rounding.
 */
export function isClipped({ clientWidth, scrollWidth, clientHeight, scrollHeight, overflow, textOverflow, overflowY }) {
  const overflowX = scrollWidth > clientWidth + 1 && (overflow !== "visible" || textOverflow === "ellipsis");
  const overflowYClipped = scrollHeight > clientHeight + 1 && !["visible", "auto", "scroll"].includes(overflowY);
  return overflowX || overflowYClipped;
}

/**
 * The init script of every checked page: `window.__i18nTranslated`,
 * `window.__i18nEnglish` and `window.__i18nClipped` from the functions above.
 */
export function pageScript({ list, punctuation, sources }) {
  return [
    `window.__i18nTranslated = (${translatedMatcher})(${JSON.stringify({ list, punctuation, sources })});`,
    `window.__i18nEnglish = (${countsAsEnglish});`,
    `window.__i18nClipped = (${isClipped});`,
  ].join("\n");
}
