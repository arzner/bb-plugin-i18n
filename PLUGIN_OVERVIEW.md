## What you get

- **Russian, German, Simplified Chinese, Japanese, Ukrainian, Spanish,
  Brazilian Portuguese, Korean and Traditional Chinese** across bb: the
  sidebar, settings, dialogs, menus, tooltips, the built-in plugins and the
  window title of bb's own screens. About
  5,600 strings in Russian, German and Simplified Chinese, about 3,900 in
  Japanese, Ukrainian, Spanish, Brazilian Portuguese, Korean and Traditional
  Chinese.
- **Your content stays as it is.** Messages from you and the agents, code,
  diffs, terminal output and everything you type are never translated, and
  neither are your thread titles or the names of your sections and projects
  in the sidebar, even when one reads like a label.
- **Switch in place.** Pick Automatic (follows the browser), Русский, Deutsch,
  简体中文, 日本語, Українська, Español, Português (Brasil), 한국어, 繁體中文 or English under Settings → Plugins → Interface Language. The interface changes
  without a reload, and English comes back exactly as it was.
- **Search settings in your language.** Type into bb's settings search in
  the interface language, and the plugin lists the matching labels with their
  English originals; pick one and bb's own search shows its settings.
- **Your own translations.** Change a translation you dislike or add a
  missing label in the same settings section; it applies right away.
- **Help the dictionary grow.** Turn on collecting, and the settings section
  lists the labels still in English: copy them as JSON or open a prefilled
  GitHub issue with them. Collected strings are templated and contain no
  names or e-mail addresses.

## How it works

The plugin carries curated dictionaries and replaces interface labels that
match an entry exactly. Nothing is sent to a translation service, it works
offline, and no account or API key is needed. Terminology is fixed per
language in a glossary, so "thread", "worktree" or "provider" read the same on
every screen.

## Things to know

- Each bb release brings new strings. Until the plugin catches up, a few new
  labels stay English; updates follow each bb release.
- Labels assembled from parts (counters like "2 files", times, names inserted
  into a sentence) can stay partly English.
- The settings search finds labels the dictionary translates, by their words
  and word starts; it knows no synonyms, and a label kept in English is found
  in English.
- The German translation is complete and reviewed by a native speaker. The
  Simplified Chinese translation is complete and awaits a native speaker's
  review. The Japanese translation covers bb's interface and built-in plugins
  except the developer plugins and awaits a native speaker's review; the
  Ukrainian, Spanish, Brazilian Portuguese, Korean and Traditional Chinese
  (Taiwan) translations cover the same and await a native speaker's review
  too. Corrections are welcome as issues or pull requests.

## Links

- Source and glossaries: https://github.com/arzner/bb-plugin-i18n
- Report a wrong translation: https://github.com/arzner/bb-plugin-i18n/issues
