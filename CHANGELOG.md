# Changelog

Each release names the bb version its dictionaries were checked against.
Older bb versions keep working: strings bb removed stay in the dictionaries.

## 0.3.1 (bb 0.51.0)

- German: the dictionary has been reviewed by a native speaker; the
  "awaiting native review" notes are gone from the README, the marketplace
  overview and the German glossary.
- The plugin is now called "Interface Language" (was "Language · Язык ·
  Sprache"); in Russian «Язык интерфейса», in German „Oberflächensprache“.
- The settings section is titled in the active language with the English word
  kept, so it does not grow with every language: «Язык · Language»,
  „Sprache · Language“, and just "Language" in English. A new language only
  needs its word in the message catalog.

## 0.3.0 (bb 0.51.0)

- Dictionaries brought up to bb 0.51.0: 194 new strings in Russian and 194 in
  German, plus 7 new templates per language (warm worktree counts, update
  button labels, Markdown renderer choices).
- New screens translated: routes in the Add machine dialog, project folders,
  the Tailscale plugin, cold storage in Storage & retention, warm worktrees,
  the server switcher, thread outline and thread header choices.
- Glossaries: route, warm worktrees, cold storage, thread outline, rail,
  directive, tailnet; the Server switcher plugin name.

## 0.2.0 (bb 0.50.1)

- German: full dictionary, about 5,300 strings, awaiting a native speaker's
  review.
- Russian: dictionary brought up to bb 0.50.1, about 5,400 strings; wording
  fixes and translated names of built-in plugins.
- `npm run livecheck` checks the translation on a throwaway bb: coverage,
  clipped labels, screenshots.
- Updates for new bb releases are prepared automatically
  (`docs/RELEASE.md`).
- Listed in the bb marketplace (category "Themes and appearance").

## 0.1.0

- Multi-language engine (ru, de) on top of the Russian localization
  `bb-plugin-ru` by nick8cyber.
