# Interface Language

Use the [bb](https://getbb.app) interface in your language: offline, curated
dictionaries; your messages and code stay untouched.

[![CI](https://github.com/arzner/bb-plugin-i18n/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/arzner/bb-plugin-i18n/actions/workflows/ci.yml?query=branch%3Amain)
[![Latest release](https://img.shields.io/github/v/release/arzner/bb-plugin-i18n)](https://github.com/arzner/bb-plugin-i18n/releases/latest)
[![License: MIT](https://img.shields.io/github/license/arzner/bb-plugin-i18n)](LICENSE)

![bb in German: the settings sidebar and this plugin's page, with the language switch](docs/hero.png)

A [bb](https://getbb.app) plugin that translates the bb interface: menus,
settings, dialogs and the built-in plugins. Messages, code, diffs and whatever
you type are never touched.

| Language | State |
|---|---|
| Русский | full dictionary, ~5650 strings |
| Deutsch | full dictionary, ~5500 strings |
| 简体中文 | full dictionary, ~5600 strings, awaiting a native speaker's review |

Translations come from curated dictionaries bundled with the plugin. Nothing is
sent to a translation service, and the plugin works offline.

> **Origin.** This plugin grew out of the Russian localization
> [`bb-plugin-ru`](https://github.com/nick8cyber/bb-addons/tree/main/plugins/bb-plugin-ru)
> by nick8cyber and is developed separately with the author's consent. The
> original commit history is preserved. License: [MIT](LICENSE).

## Install

**From the bb marketplace:** in bb, open Plugins → Marketplace, search for
"Interface Language" and install it.

**From a terminal:**

```sh
bb plugin install i18n@bb-community
```

This is the same marketplace entry. To install straight from GitHub instead,
give a version range so that bb follows releases:

```sh
bb plugin install 'git:https://github.com/arzner/bb-plugin-i18n.git@semver:>=0.2.0'
```

Without a range (`git:https://github.com/arzner/bb-plugin-i18n.git`) bb
follows the `main` branch: every merged commit is offered as an update,
released or not, and the version shows as `HEAD`.

Nothing else to set up. By default the language follows your browser
(`auto`). Change it under **Settings → Plugins → Interface Language**, section
**Language** (in Russian «Язык · Language», in German „Sprache · Language“,
in Chinese “语言 · Language”):
Automatic, one of the languages, or English (original). The switch happens in place,
without reloading the window, and is remembered per browser.

### Updates

Each release is a tag; both commands above follow release tags, so 0.3.1 →
0.4.0 is an ordinary update. bb checks for updates every six hours and never
applies them on its own. Install one with `bb plugin outdated` and
`bb plugin update i18n`, or under **Settings → Updates**, which lists plugin
updates once the "Plugin updates" experiment is on (**Settings → Experiments**,
or "Become an early adopter").

The plugin's own section shows the installed version and, once bb's check
has found a release within the version range the plugin was installed with,
offers it: "Version 0.4.0 · 0.4.1 available · Update". The button runs bb's
update, with bb's checks and rollback; the plugin itself never looks for
releases. With the "Plugin updates" experiment on, the button gives way to a
link to Settings → Updates. A release outside the range may break things, so
the section only names it, with the `bb plugin update … --range …` command bb
suggests.

Installed with the older command without a range? bb cannot change the range
of a branch install (`bb plugin update i18n --range` refuses it), so remove the
plugin and install it again:

```sh
bb plugin remove i18n
bb plugin install i18n@bb-community
```

`bb plugin remove` deletes the plugin's settings and the collected
untranslated strings. The language choice is kept: it is stored in the
browser.

## How it works

bb has no i18n layer: strings are written straight into JSX. So the plugin
works as a content script. It walks the text nodes of the rendered interface,
replaces those that **exactly** match a dictionary key, and a
`MutationObserver` catches whatever React renders later. Every replacement
remembers the original, so switching back to English restores it without a
reload.

Labels that bb builds from a number or a name ("3 projects", "On studio-mac")
are covered by [templates](#templates-with-numbers-and-names). Exact keys match
at any length, so long settings descriptions are translated too.

Two consequences worth knowing:

- **A dictionary is never complete.** A string that is not in the dictionary
  stays English.
- **A new bb version brings new strings.** An update breaks nothing, but some
  labels fall back to English until the dictionary catches up.

### What is never translated

Matches are exact and only outside protected subtrees:

| Area | DOM anchor |
|---|---|
| message bodies, yours and the agent's | `[data-markdown-preview]`, `[data-message-column]` |
| diffs in the timeline | `[data-timeline-file-diff]` |
| queued messages | `[data-queued-message-row]` |
| code and command output | `pre`, `code`, `kbd`, `samp` |
| what you type | `textarea`, `input`, `contenteditable` |
| `@` mentions | `[data-prompt-mention]` |
| anything you choose | `[data-bb-i18n-skip]` (the older `[data-bb-ru-skip]` still works) |

An agent answering "Done" is an answer, not a "Done" button.

Hints (`placeholder`, `aria-label`, `title`, `data-placeholder`) are translated
on input fields too: they are interface labels, not data. The value of a field
is never touched. The one exception is the inside of the prompt editor
(`.ProseMirror *`, `.tiptap *`): Tiptap re-renders any attribute change, which
would start an endless mutation loop, so the plugin never writes there.

The grey placeholder of the prompt editor ("Ask anything.") is translated
without touching the editor. bb draws it with CSS
`content: attr(data-placeholder)` on the empty first paragraph, so the plugin
adds a stylesheet (`<style data-bb-i18n-placeholders>`) with one rule per known
placeholder:

```css
:is(.ProseMirror,.tiptap) p.is-empty.is-editor-empty:first-child[data-placeholder="Ask anything."]::before {
  content: "Frag irgendwas.";
}
```

The rule is unlayered, so it wins over bb's rule in `@layer components`. The
collapsed follow-up composer takes its shorter text from the CSS variable
`--promptbox-container-compact-placeholder` on `form[data-promptbox]`; a mirror
of bb's `@container` rule matches that declaration in the form's `style`
attribute. The list of placeholders is `EDITOR_PLACEHOLDERS` in
`src/placeholder-style.ts`; their translations come from the active
dictionary. The stylesheet is rebuilt on a language switch and removed when
translation is turned off.

## Growing a dictionary

### Strings of a bb release

bb is published to npm as `bb-app`. `tools/extract-strings.mjs` parses its
frontend chunks and the bundles of its built-in plugins and keeps the literals
that look like interface text:

```sh
npm run strings                      # bb-app@latest from npm, report only
npm run strings -- --version 0.50.1 --write
npm run strings -- --todo ru --out /tmp/todo-ru.json
```

`--write` updates the committed snapshot `dict/source/bb-app.jsonl` (one
candidate per line with the bundle it came from and the property it is
assigned to) and `dict/source/meta.json` (the bb version). The diff of the
snapshot in a pull request is the list of strings a bb release added or
removed.

`--todo <lang>` lists candidates the language neither translates nor excludes,
ranked by visibility: `tier` 1 is bb itself, 2 the interface of a built-in
plugin, 3 text sent by plugin servers, 4 developer-only plugins. The snapshot
is a superset: it also holds literals that never reach the screen (log lines,
library errors). Those are simply left untranslated.

### Strings seen at runtime

The plugin can collect strings its dictionary does not know, per language:

```sh
bb plugin config i18n set collectMissing true
bb plugin reload i18n
# use bb in the target language for a while, then:
bb i18n missing --locale ru --limit 50
```

The collection skips what cannot be a dictionary key: paths, kebab-case
identifiers, strings over 240 characters and labels with counters
(`Codex · 31% 5h`). Labels with counters are covered by templates instead.

Then:

1. Add pairs to `dict/<lang>/core.json`, e.g. `{"en": "…", "ru": "…"}`.
2. `npm run dict` rebuilds `src/dictionaries/`.
3. `npm run build && bb plugin reload i18n`.

Each language has its terminology fixed in `dict/<lang>/GLOSSARY.md`
(thread → тред, worktree → рабочее дерево, …). Stick to it: inconsistent terms
are worse than the English original.

An empty translation means "keep English on purpose". It marks strings whose
meaning is unclear without context.

### Templates with numbers and names

`dict/<lang>/patterns.json` holds labels bb builds at runtime. Same format, with
placeholders:

```json
[
  { "en": "{n} project|{n} projects", "ru": "{n} проект|{n} проекта|{n} проектов" },
  { "en": "On {name}", "de": "Auf {name}" },
  { "en": "Installed on {n} of {n2} machines", "de": "Auf {n} von {n2} Rechner installiert|Auf {n} von {n2} Rechnern installiert" }
]
```

- `{n}`, `{n2}`, … match a number only: digits, optionally a decimal part or
  thousands separators (`3`, `1.5`, `1,024`).
- `{name}`, `{name2}`, … match a short name: 1 to 64 characters on one line,
  starting and ending with a non-space.
- `|` in `en` separates English spellings (singular and plural); any of them
  matches.
- `|` in the translation separates plural forms in the CLDR order of the
  language's categories: Russian `one|few|many`, German `one|other`; Chinese
  has only `other`, so a Chinese translation is a single form. The form
  is chosen by `Intl.PluralRules` for the last number in the English text (the
  one the noun follows). A category without its own form uses the last form;
  a single form means no plural.

Matching is strict: the whole label must match (anchored at both ends), exact
keys are tried first, templates only run on strings up to 240 characters, and
protected subtrees are skipped exactly as for exact keys. Templates are
compiled once per language. A malformed template fails `npm run dict` or the
dictionary tests. Placeholders in any other dictionary file are an error.

Use `{name}` sparingly: "On {name}" also turns any unknown "On …" label into
"Auf …". Prefer a number slot or a longer literal context when there is a
choice.

`dict/exclude.json` is shared by all languages. It lists English fragments of
sentences that bb splits with a link or inline code: translating such a piece
alone gives a half-English sentence, so it stays English.

### Adding a language

1. Create `dict/<code>/core.json` (`[]` to start) and `dict/<code>/GLOSSARY.md`.
   The code is a language subtag, with a region when the script matters
   (`zh-CN`). A regional code serves the browser tags listed for it in
   `SERVED_TAGS` in `src/locale.ts`: `zh-CN` serves `zh`, `zh-CN`, `zh-SG` and
   `zh-Hans`, not Traditional Chinese.
2. Add the code and its native name to `src/locale.ts` and a message catalog to
   `src/messages.ts`. The catalog's `languageWord` (the word for "Language")
   also titles the settings section, as "<word> · Language"; nothing else
   needs a code change.
3. `npm run dict`. A language appears in the settings once its dictionary has
   strings.

## Commands

```
bb i18n stats [--locale L]               collecting state and collection size
bb i18n missing [--locale L] [--limit N] untranslated strings, most frequent first
bb i18n clear [--locale L]               clear the collection
```

All commands accept `--json`.

## Development

```sh
npm install
npm test          # pure logic, DOM in jsdom, backend on the SDK harness
npm run typecheck
npm run dict      # rebuild src/dictionaries/ from dict/
npm run build
```

`npm run livecheck` checks the translation on a real bb: it starts a
throwaway bb of the snapshot's version on port 39886 with its own data
directory, installs the plugin from the checkout, creates a few demo agent
threads, and reports per language the coverage of visible labels, the English
strings left and the translated labels that get clipped, with screenshots. It
never touches the bb you work in. `--base <url>` uses a running test bb
instead, `--no-threads` skips the agent threads. See the header of
`tools/livecheck.mjs` for all options.

The images of this page, `docs/hero.png` and the social preview
`docs/social-preview.png` (1280×640, uploaded under the repository's
Settings → Social preview), come from the same throwaway bb:

```sh
npm run livecheck -- --keep          # leaves the throwaway bb running
node tools/repo-images.mjs --base http://127.0.0.1:39886
```

Look at every image before committing it: no account e-mail, no names.

CI runs the same check without agent threads on every pull request and on
`main` (job `livecheck` in `.github/workflows/ci.yml`). It fails when a screen
could not be checked, a label is clipped, or the coverage of a language drops
by more than two points against the latest green run on `main`; the label
`coverage-drop-ok` allows a drop. The verdict is kept up to date in one pull
request comment, the report and screenshots are a workflow artifact.

### New bb releases

A daily bb automation (`tools/release-watch.mjs`) notices a new bb release on
npm and starts an agent thread that follows
[docs/RELEASE.md](docs/RELEASE.md): new strings, translation, tests, live check,
a pull request and a notification. Merging a version bump to `main` tags it
and publishes a release, which the bb marketplace lists. See
[CHANGELOG.md](CHANGELOG.md).
When the watch's stored copy of the script falls behind `main`, it says so in
a notification; a disabled companion automation
(`tools/release-watch-update.mjs`) installs the current script on "Run now".

Layout: `src/translate.ts` holds the pure rules (what to translate, what to
leave alone), `src/translator.ts` works with the live DOM and reverts,
`src/patterns.ts` compiles templates, `src/placeholder-style.ts` builds the
editor placeholder stylesheet, `src/locale.ts` resolves the language, `src/runtime.ts` is the shared frontend
state, `src/messages.ts` holds the plugin's own texts, `server.ts` is the
collection and the CLI, `app.tsx` is the content script and the settings
section.

## Known limitations

- A sentence split by a link or inline code into several text nodes can only
  be translated piece by piece. Such pieces are listed in `dict/exclude.json`
  and stay English as a whole, on purpose.
- Labels built from a template are only translated when `patterns.json` has
  that template. Labels split across several text nodes (a count in one
  `<span>`, the noun in the next) cannot be matched as a whole.
- The translation lives in the DOM, so on a window reload it disappears for a
  moment before it is applied again.
