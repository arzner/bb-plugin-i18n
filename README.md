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
| Русский | ~6050 strings (bb 0.52.0 without the developer plugins) |
| Deutsch | ~5900 strings (bb 0.52.0 without the developer plugins) |
| 简体中文 | ~6000 strings (bb 0.52.0 without the developer plugins), awaiting a native speaker's review ([review sheet](l10n/zh-CN/README.md)) |
| 日本語 | ~4800 strings (bb 0.52.0 without the developer plugins), awaiting a native speaker's review ([review sheet](l10n/ja/README.md)) |
| Українська | ~4800 strings (bb 0.52.0 without the developer plugins), awaiting a native speaker's review ([review sheet](l10n/uk/README.md)) |
| Español | ~4750 strings (bb 0.52.0 without the developer plugins), awaiting a native speaker's review ([review sheet](l10n/es/README.md)) |
| Português (Brasil) | ~4750 strings (bb 0.52.0 without the developer plugins), awaiting a native speaker's review ([review sheet](l10n/pt-BR/README.md)) |
| 한국어 | ~4800 strings (bb 0.52.0 without the developer plugins), awaiting a native speaker's review ([review sheet](l10n/ko/README.md)) |
| 繁體中文 | ~4800 strings (bb 0.52.0 without the developer plugins), Taiwan's vocabulary, awaiting a native speaker's review ([review sheet](l10n/zh-TW/README.md)) |

The developer plugins (Plugin API docs, Theme Preview, Plugin API Tester)
stay English in every language, on purpose (#160): they are for plugin
authors, and most of their text is API documentation around code. A label
they share with bb or another plugin ("Color", "Submit") is translated there
too, by its exact entry (also with bb's trailing punctuation after it,
"Rename…"); no template, row or name hint reads a label of theirs (#350:
"Running & reacting" is no "Running <tool>", "Close annotation" no tab's
close button). bb names each plugin on the root of its pages and panels
(`data-bb-plugin`).

Translations come from curated dictionaries bundled with the plugin. Nothing is
sent to a translation service, and the plugin works offline.

> **Origin.** This plugin grew out of the Russian localization
> [`bb-plugin-ru`](https://github.com/nick8cyber/bb-addons/tree/main/plugins/bb-plugin-ru)
> by nick8cyber and is developed separately with the author's consent. The
> original commit history is preserved. License: [MIT](LICENSE); the Japanese
> dictionary builds on two MIT-licensed works, see
> [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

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
in Chinese “语言 · Language”, in Japanese “言語 · Language”, in Ukrainian
«Мова · Language», in Spanish «Idioma · Language», in Brazilian Portuguese
“Idioma · Language”, in Korean “언어 · Language”, in Traditional Chinese
「語言 · Language」):
Automatic, one of the languages, or English (original). The switch happens in place,
without reloading the window, and is remembered per browser.

### Updates

Each release is a tag; both commands above follow release tags, so 0.3.1 →
0.4.0 is an ordinary update. bb checks for updates every six hours and never
applies them on its own. Install one with `bb plugin outdated` and
`bb plugin update i18n`, or under **Settings → Updates**, which lists plugin
updates once the "Plugin updates" experiment is on (**Settings → Experiments**,
or "Become an early adopter").

The plugin's own section shows the installed version and asks bb whether a
release within the version range the plugin was installed with is out:
"Version 0.4.0 · 0.4.1 available · Update". The button asks once more, then
runs bb's update, with bb's checks and rollback; the plugin itself never looks
for releases. With the "Plugin updates" experiment on, the button gives way to
a link to Settings → Updates. A release outside the range may break things, so
the section only names it and points to Settings → Updates.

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

### Windows

The plugin works on native bb for Windows (#482). Checked on GitHub's
Windows Server 2025 runner with bb 0.52.0 (`bb-app` from npm, Node 24) and
headless Chrome: bb installs it from git, downloads its build toolchain and
builds it there; the plugin runs and its CLI answers; `bb plugin update`
replaces a running 0.12.133 with 0.12.134 and removes the old files. The
live check's 25 default routes (without agent threads, the queue and the
GitHub plugin's screens) in Russian, German, Japanese, Korean and both
Chinese have the coverage of Linux to within 0.1 point at desktop and phone
widths, and with Windows' fonts no label is clipped that is not on Linux
(at 1500, 1100 and 390 px). A project's path (`D:\…\Settings\General\Notes`,
bb's words in it on purpose), the folder's name, the machine's name and the
shortcuts read as in English. Not checked: the desktop app itself (its
installer, native menus and window), agent threads, a shell's name (no
screen checked shows one), Windows on Arm, WSL machines, and Ukrainian,
Spanish and Brazilian Portuguese. The workflow `Windows`
(`tools/windows-check.mjs`) repeats a short check on every pull request;
run it by hand for the full comparison with Linux.

## Screenshots

One screen of bb per language, taken on a throwaway bb with synthetic data.
The first six are the gallery of the marketplace listing
(`bbMarketplace.screenshots` in `package.json`).

<table>
  <tr>
    <td><a href="screenshots/settings-providers-zh-CN.png"><img src="screenshots/settings-providers-zh-CN.png" width="280" alt="Settings, Providers in Simplified Chinese"></a><br>简体中文: Settings → Providers</td>
    <td><a href="screenshots/settings-keyboard-es.png"><img src="screenshots/settings-keyboard-es.png" width="280" alt="Settings, Keyboard in Spanish"></a><br>Español: Settings → Keyboard</td>
    <td><a href="screenshots/settings-plugin-ru.png"><img src="screenshots/settings-plugin-ru.png" width="280" alt="This plugin's page with the language switch in Russian"></a><br>Русский: this plugin's page</td>
  </tr>
  <tr>
    <td><a href="screenshots/settings-experiments-pt-BR.png"><img src="screenshots/settings-experiments-pt-BR.png" width="280" alt="Settings, Experiments in Brazilian Portuguese"></a><br>Português (Brasil): Settings → Experiments</td>
    <td><a href="screenshots/settings-appearance-de.png"><img src="screenshots/settings-appearance-de.png" width="280" alt="Settings, Appearance in German"></a><br>Deutsch: Settings → Appearance</td>
    <td><a href="screenshots/plugins-ja.png"><img src="screenshots/plugins-ja.png" width="280" alt="Plugins, Browse in Japanese"></a><br>日本語: Plugins → Browse</td>
  </tr>
  <tr>
    <td><a href="screenshots/settings-uk.png"><img src="screenshots/settings-uk.png" width="280" alt="Settings, General in Ukrainian"></a><br>Українська: Settings → General</td>
    <td><a href="screenshots/settings-files-ko.png"><img src="screenshots/settings-files-ko.png" width="280" alt="Settings, Files in Korean"></a><br>한국어: Settings → Files</td>
    <td><a href="screenshots/settings-community-zh-TW.png"><img src="screenshots/settings-community-zh-TW.png" width="280" alt="Settings, Help and community in Traditional Chinese"></a><br>繁體中文: Settings → Help &amp; community</td>
  </tr>
</table>

## How it works

bb has no i18n layer: strings are written straight into JSX. So the plugin
works as a content script. It walks the text nodes of the rendered interface,
replaces those that **exactly** match a dictionary key, and a
`MutationObserver` catches whatever React renders later. Every replacement
remembers the original, so switching back to English restores it without a
reload.

Labels that bb builds from a number or a name ("3 projects", "On studio-mac")
are covered by [templates](#templates-with-numbers-and-names). Exact keys match
at any length, so long settings descriptions are translated too. A sentence
that bb renders as several pieces ("Waiting for approval" + "to run" + a
command) is translated as [one unit](#sentences-split-into-pieces). The
[window title](#window-title) of bb's own screens is translated as well; a
thread's title never is.

Two consequences worth knowing:

- **A dictionary is never complete.** A string that is not in the dictionary
  stays English.
- **A new bb version brings new strings.** An update breaks nothing, but some
  labels fall back to English until the dictionary catches up.

### What is never translated

Matches are exact and only outside protected subtrees:

| Area | DOM anchor |
|---|---|
| message bodies, yours and the agent's; but bb's buttons under a message (#460): the hints of its actions ("Copy message", "Edit message", a plugin's action) and of its menu's button ("Message actions"), and the tooltips over them, outside the message's text and any other protected area; the message and the row's metadata beside the buttons stay as written | `[data-markdown-preview]`, `[data-message-column]`; the buttons: `MESSAGE_ACTION_SELECTOR` (thread-detail `vB`'s `div.absolute.top-0.flex.w-max > div.flex.max-w-full.overflow-hidden > button[aria-label]`) |
| a plugin's overview on its page: the listing's Markdown under bb's heading "Overview" (bb 0.52, #368) | `[data-plugin-overview]`; see [A plugin's overview](#a-plugins-overview) |
| a third-party plugin's description that a template or an entry without its trailing mark would read in part (#391): its author's words; one a dictionary holds whole (bb's own string, this plugin's description) is translated | its whole text or hint, by the descriptions the server reads from bb's catalog; see [A third-party plugin's description](#a-third-party-plugins-description) |
| a skill's description on its card in the skills registry (Skills → Browse, bb 0.52, #391): skills.sh's summary, the skill author's words; bb's byline "by <source>", the counts and the buttons' hints on the card are translated | the card's `span.col-span-2.row-start-2` after the empty button over it, in `[data-bb-plugin="bb--skills"]` (`SKILL_REGISTRY_DESCRIPTION_SELECTOR`); see [A skill's description in the registry](#a-skills-description-in-the-registry) |
| diffs in the timeline | `[data-timeline-file-diff]` |
| queued messages | `[data-queued-message-row]`, but for bb's words in it (#352, #389, #390, below): the message's status, a system notice, the sender's "From" and bb's "Agent", the countdown and bb's words of a retry's status; the `title` of a message's cell in its row and the queue's rows while its list loads, see [Words of an agent or its provider](#words-of-an-agent-or-its-provider) (#353) |
| code and command output | `pre`, `code`, `kbd`, `samp`; but the body of an error's, a warning's or an operation's row in a thread's timeline, its detail whole (#385, #394, the `pre` of thread-detail `QU` in a row `…:error:<seq>`, `…:op:warning:<seq>`, `…:op:operation:<seq>` or `…:op:provider-turn-watchdog:<seq>`, outside any other protected area and without another mark of one on itself), where only bb's own details and its sentences around a provider's values are read, each row kind by its own entries, and the body of a thread's setup row (#418, `…:op:thread-provisioning:<seq>`), where only bb's steps are read, line by line, see [Words of an agent or its provider](#words-of-an-agent-or-its-provider) |
| what you type | `textarea`, `input`, `contenteditable` |
| your prompts in the Prompt Library (bb 0.52, #273): a prompt's text and a starred prompt's title in its row of the list, and the title again at the top of the preview; the row's meta beside them ("Starred 3m ago", "Used 2d ago") and the hint "Edit title" are bb's and translated | `span.w-full.truncate` but the meta's `text-2xs` in the row's button, `[data-bb-plugin="bb--prompt-library"] [role="option"] > button`; the preview's title, the span in the button of the region's `div.border-b.px-3` (`PROMPT_SNIPPET_SELECTOR`) |
| the names of your attachments in the composer's chips (bb 0.52, #343): an image's or a video's chip (its button's `aria-label` and the image's `alt`), a file's chip and a file's while it uploads; the chips' remove buttons are bb's, "Remove <name>" read in its place (`attachment`, below) with the name as written | the chip's `div.relative > button.block.cursor-zoom-in.rounded-md.bg-surface-recessed`, the first `.truncate` child of the file chip's `span.max-w-full.rounded-full.bg-surface-recessed.px-2` (`ATTACHMENT_NAME_SELECTOR`) |
| the names of your files and attachments elsewhere (bb 0.52, #440), also a file named like a label of bb's ("Settings"): a message's attachments outside its column (a message from another thread or an automation: an image's button and `alt`, a file's chip with bb's size after the name); the Tasks app's attachments, a comment's image (its caption, the caption's and the button's `title`, the image's `alt`; its "View <name>" is bb's) and file, a task's files and images, the app's image viewer (its `aria-label`, the name beside bb's size, bb's "Close"), a staged upload's chip (its "Retry upload of <name>", "Remove <name>" and its error are bb's); the media viewer's image or video and its title where they name an attachment, an image of the agent's Markdown, a file preview's or a diff's file (bb's titles, "Expanded image", "Viewed image: <file>", a plugin's screenshots stay bb's and translated; a name that reads like bb's fallback, "Attached image", is a name there: bb opens the viewer on an item that has its name); a file preview's image (`alt`, the path) and video (`title`) | `ATTACHMENT_NAME_SELECTOR` (`zF`'s `div.flex-wrap.gap-2 > button.cursor-zoom-in.overflow-hidden.rounded-md.border`, `div.flex-wrap.gap-1.5 > .inline-flex.max-w-full.rounded-full.px-2.py-0.5 > span.truncate:only-child`); `TASK_ATTACHMENT_NAME_SELECTOR` (in `[data-bb-plugin="tasks"]`: every `img`, `figure > figcaption`, the first `span.block.truncate` of `a[download] > span.min-w-0`, `button[title] > span.absolute.truncate`, the viewer's `span.max-w-72.truncate`, the upload chip's `span.max-w-40.truncate`), the translator keeping the hints of `figure > button[title]` and of the viewer `div[role="dialog"]` whose first child is the image; `MEDIA_VIEWER_SELECTOR` (`div[role="dialog"].cursor-zoom-out > h2, > img, > video`, bb's words told apart by the viewer's title: translator.ts `mediaViewerByBb`); `button.block.w-full.cursor-zoom-in > img` and `div.pt-4 > video[title].w-full.bg-black` in `FILE_NAME_SELECTOR` |
| the agent's reason that an MCP gateway's card quotes after who asks (bb 0.52, #427); the line around it ("The agent in this thread asks. It says:") is bb's | `q.text-foreground` in the card's `section > p.text-xs.text-muted-foreground` in `[data-bb-plugin="bb--mcp-gateway"]` (`MCP_CARD_REASON_SELECTOR`) |
| `@` mentions | `[data-prompt-mention]` |
| anything you choose | `[data-bb-i18n-skip]` (the older `[data-bb-ru-skip]` still works) |
| anything a page marks untranslatable | `[translate="no"]`, the HTML attribute; a `translate="yes"` inside turns translation back on |
| names you gave: a thread's title, a section's, a project's, a branch's or a machine's name | `.bb-thread-title` and the other places listed in [Names you gave](#names-you-gave) |
| the window title of a thread, a project or a plugin's panel | the title is the thread's title, the project's or the panel's name; see [Window title](#window-title) |
| an agent's question and options, a provider's reason for an approval | the question card and the approval card of a waiting thread, and the question forms of the plugins that ask the agent's questions (#359); see [Words of an agent or its provider](#words-of-an-agent-or-its-provider) |
| a background task's description, a script's call and notice; the thread's outline, the to-do list, the plan's steps and prompt, an answered question's history, a child's question (bb 0.52, #353); a workflow's name and description, Codex's goal (#359); a workflow's phases, its agents' labels and errors, the run's error or summary (#364) | the background work's card, the cards above the composer, the thread's outline, a workflow's row in the timeline and the workflows plugin's panel; see [Words of an agent or its provider](#words-of-an-agent-or-its-provider) |
| the plan a provider names for an account ("Max", "Team") | its badge on Settings → Usage: `section[class~="@container/usage-settings"] section[aria-labelledby] > div:first-child > span:last-child` (`PROVIDER_PLAN_SELECTOR`), and beside the account in the sidebar's usage panel: `[data-provider-usage-header] ~ [role="tabpanel"] section[aria-label] > div:first-child > h3 + span` (`USAGE_PANEL_PLAN_SELECTOR`); and an account's plan in the Account Pooler ("Max", "Ultra", "Pro", #307), the first badge after the label (and the e-mail) in an account's row and the first badge of its details dialog: `span.rounded-sm` in the row's first line and in `[role="dialog"][data-bb-plugin="account-pool"] div.flex.items-center.gap-2` (`ACCOUNT_PLAN_SELECTOR`); bb's own "API key" and "OAuth" there, for an account without a plan, are labels |
| a CSV file's cells in its preview (bb 0.52) | the text of a body cell (`tr[data-index] > td[title]`) and of a column's header (`th[scope="col"]` with a `title` that is not empty), bb's `span.block.max-w-full.truncate` there, a span no other place of bb's has (`CSV_CELL_SELECTOR`); the cell's `title` with it |

An agent answering "Done" is an answer, not a "Done" button, and a thread
titled "Question" is a title, not the "Question" label.

`translate="no"` follows the HTML standard: the nearest `translate` attribute
decides (`no` turns translation off, `yes` or an empty value turns it on, any
other value is ignored, in any letter case), for text and hints alike. The
names of [third-party plugins](#third-party-plugin-names) stay English too,
where bb shows them as plugin names.

A label the plugin has already translated gets its English back when bb
moves it into any of these areas, and is translated again when it moves
out. Its hints get their English back too, except where hints are
interface labels (input fields, editable areas, `kbd`, `samp`, queued
messages: see below) and inside the prompt editor, where the plugin writes
no attribute at all. What counts is a node that bb adds or moves, or a hint
it changes; a marker put on an element already on the page is not seen
(see [Known limitations](#known-limitations)). A text or hint of ours that
bb writes over, even with the same words, is bb's from then on: nothing
puts English over it.

Hints (`placeholder`, `aria-label`, `title`, `data-placeholder`) are translated
on input fields too: they are interface labels, not data. The value of a field
is never touched. The one exception is the inside of the prompt editor
(`.ProseMirror *`, `.tiptap *`): Tiptap re-renders any attribute change, which
would start an endless mutation loop, so the plugin never writes there, not
even to put back the English of a hint it translated elsewhere.

Where bb's layout has no room for a longer translation, a second stylesheet
(`<style data-bb-i18n-layout>`, `src/layout-style.ts`) lets bb's own boxes
wrap or keep to their container while the plugin translates, and is taken out
when translation is off. It holds three rules, two for the Account Pooler
(#300): its row's state (`max-width: 100%`, so "Exhausted · resets in 2h 5m"
in a longer language stays in its column instead of running into the
windows' percentages) and its details dialog's badges (`flex-wrap: wrap`, so
the state does not leave a phone's drawer); and one for GitHub PR Status's
pull request in a thread's info row (#404: the row and its link wrap, so a
state longer than "Open", «Abierta», オープン, in its `shrink-0` pill does
not cut the next step and "Auto-merge on" beside it). Labels that already
fit keep their layout. Translators of one page share the stylesheet, and it leaves
with the last of them.

The grey placeholder of the prompt editor ("Ask anything.") is translated
without touching the editor. bb draws it with CSS
`content: attr(data-placeholder)` on the empty first paragraph, so the plugin
adds a stylesheet (`<style data-bb-i18n-placeholders>`) with one rule per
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
attribute. The placeholders bb is known to use are `EDITOR_PLACEHOLDERS` in
`src/placeholder-style.ts` and have their rules from the start. A
placeholder that carries a number cannot be listed: Bulk reply's editor
reads "Write a follow-up for all 3 threads" with three threads selected.
So the plugin also reads the `data-placeholder` of the editors' paragraphs
on the page (it never writes there), and a value the dictionary or a
template translates gets a rule of its own, with the exact value as its
selector; the stylesheet is rebuilt when such a value appears. Such a
placeholder is not read in an editor under `translate="no"`, under the
plugin's skip markers or in the conversation's content, and its rule
leaves those places out. They count from above the editor: bb marks the
editor itself `translate="no"`, for what is typed there, while the
placeholder is bb's. Up to 256 such rules are added per language; values
nothing translates do not count. The translations come from the active
dictionary. The stylesheet is rebuilt on a language switch and removed
when translation is turned off.

### Names you gave

A thread's title (yours, or the one bb cloud wrote), a section's, a
project's or a machine's name is user content, and it may read exactly like
a label: a thread titled "Question", a section "Today", a project "Docs", a
machine "Server" or "Desktop". Translated, it becomes a name its owner no
longer recognizes, so where bb marks a name, the name stays as bb wrote it,
in every language:

| Name | Where (bb 0.51) | DOM anchor |
|---|---|---|
| a thread's title | sidebar rows, the thread header, the command palette, the phone's recent threads, child and archived threads | `.bb-thread-title` (bb's ThreadTitle), its `title` hint too |
| | a child thread's title above its card in the parent ("<title>: <prompt>", bb 0.52), a plain link, whatever the card (a plugin's form too) | the first link to a thread in the line's paragraph, `p[class~="max-h-[calc(5lh+0.125rem)]"]` (that height limit is the line's alone in bb 0.52) |
| | a thread's title in a timeline row (bb 0.52): a parent change ("<thread> assigned to <parent>", "released from", "transferred to", both threads) and a notice that leads with a thread ("<thread> needs attention"), also in the row's `title` hint, which says what the row shows, the titles as written (#451) | a link to a thread (`a[href*="/threads/"]`) right in a row's title span (`[data-timeline-row-id] span[title]`); bb links a row's piece only to a thread, and its fallback "parent" (a change that names no parent) is no link: a [row](#sentences-split-into-pieces) per verb translates it with the verb, the thread's link a fixed slot (#213) |
| a thread's title in bb's labels | the link over a sidebar row (`Open <title>` for screen readers), translated only around the title its row shows (see below) and never collected as missing; the "Thread archived" notification and its entry in the notification center, with the hint | `a[data-sidebar-thread-id]`; `button:has(> .bb-thread-title)` in `[data-testid="app-toast-description"]` and `[data-testid="notification-row"]` |
| a section's name | the section's header in the sidebar, also nested in a project | `span[title]` in `[data-sidebar-section-id] > [data-sidebar="group-label"]`; `span.truncate` in `[data-sidebar-section-id] > [data-sidebar-rename-row]` (bb 0.52) |
| a project's name | the project's header in the sidebar (organized by project), the composer's project picker, the last crumb of a project's settings page (bb 0.52) | `span[title]` in the `group-label` of `[data-sidebar-project-id]`; `[role="option"][data-value^="proj_"]`; `[aria-current="page"]` after the crumb `a[href$="/settings/projects"]` |
| | the project under a thread's composer and in the footer of an automation's prompt (bb 0.52, #262): its name and its compact name; the hint "Project: <name>" is translated around the name, also for a project named "No project" or "Personal" (#279), and bb's words beside it (the environment, the permission mode's "Edits", Plan Mode's "Plan") are translated | the value and the compact value (`span[data-promptbox-full-label]`, `span[data-promptbox-compact-label]`) of bb's OptionDisplay (`[data-option-display]`) led by bb's Folder icon (`[data-icon="Folder"]`) that comes first in its row; in the automations plugin's footer (`[data-automation-prompt-footer]`), where the environment's display may lead with a Folder too but always comes last, only one that another display follows (`PROJECT_DISPLAY_NAME_SELECTOR`) |
| | the composer's project button (bb 0.52, #282): on the new thread screen and in Settings → Archived threads' project filter, its name and its compact name; bb's own choices there ("No project", "Agent chooses", "Work in a project", "Loading projects…", and in the filter Personal and "All projects") are translated, and so is the hint "Project: <name>" around a name (#279) and as a whole for bb's choices (#283). In the filter bb keeps the selection in React state only, so bb's Personal and a person's project named "Personal" (or "All projects") look the same: the menu tells them apart while it is open or closing (the item with `aria-current`, its `data-value` "proj_personal", a project's id or "all"; on a phone its drawer, which stays in the page), and the selection is remembered for the button (`PROJECT_FILTERS`, kept across translators, so also after a language switch and a rename: bb changes the selection only through the menu); a menu gone in the same go as the pick showed leaves the label shown to tell, when only bb's choice or only a person's project goes by it in the menu. Without that (the menu never opened, or two projects of one name and the menu gone before it showed the selection) a label is kept as written, Personal too, but "All projects", where the filter starts | the full and the compact label (`span[data-promptbox-full-label]`, `span[data-promptbox-compact-label]`) after bb's Folder icon, which leads only a project of the list, "All projects" and the loading state (`aria-busy`, not selected), in `[data-promptbox-project-control]` (`PROJECT_CONTROL_LABEL_SELECTOR`); on the new thread screen (`[data-new-thread-footer]`) always a person's project, the list there holds no Personal; elsewhere `projectFilterByBb` in the translator, by the menu the open button's `aria-controls` names or the phone's drawer (`[data-persistent-drawer-content]` with cmdk's group "Project"), its items `[cmdk-item][data-value]` |
| | Settings → Archived threads, the header of a project's group (bb 0.52, #288): the project's name; bb's Personal there and bb's "Unknown project" (a project bb does not know, also while its projects load) are translated, and so is the count beside it ("3 threads", #289) | the `h3` after bb's Folder icon in the header of a `section` whose threads link into a project (`a[href*="/projects/"][href*="/threads/"]`; bb links a thread of Personal as `/threads/<id>`), `ARCHIVED_GROUP_NAME_SELECTOR`; "Unknown project" by `PROJECT_NAME_FALLBACKS`, so a project a person named exactly so reads as bb's label there |
| | the composer's mention menu (`@`, bb 0.52, #291, #295, #303, #312): a project's, a section's, a folder's, a file's and an attachment's row, its label and its hint ("Project: <name>", "Section: <name>", "Attachment: <name>", "Folder: <path>", "Thread storage: <path>"), translated around the name or the whole path; the parent path a file's or a folder's row trails with; the project a thread's row trails with, and the thread's hint "<title> · <project> · <relation>" kept as written but for the relation, which is translated as its badge is. A plugin's mention provider's item (an issue, a document, a task) keeps its label and its subtitle as written, whatever its icon. A third-party provider's label, the group's heading and the start of the item's hint "<provider>: <label>", is its plugin's content and stays as written with the hint; bb's built-in plugins' providers ("Tasks", "Docs", "GitHub issues", "GitHub pull requests") read in the language's words in the heading and the hint alike, the item kept («Задачи: TD-2 · Plan»), and bb's Tasks item's subtitle "<tracker project> · <status>" reads its status («Today · Бэклог»). bb lists Personal there among the person's projects, under the same English name and with the same markup, so bb's Personal reads "Personal" as written too; bb's words of the menu (its group headings, "No matching mentions", "Type to search mentions", a thread's relation badge) are translated | in a row (`button[title]`) of `[data-promptbox-typeahead-menu]` (`MENTION_NAME_SELECTOR`), by bb's icon that leads it: the label after Folder (a project, a folder), SectionAdd (a section), File (a file) or Paperclip (an attachment), `MENTION_NAME_LABEL_SELECTOR`; the path's `span[dir="rtl"]` (bb's `Hv`); the span after the `.bb-thread-title` of a row led by UserRound (a thread). Any row's label after its icon (`MENTION_LABEL_SELECTOR`), a plugin's item's subtitle (`MENTION_PLUGIN_SUBTITLE_SELECTOR`) and a group's heading (`MENTION_GROUP_HEADING_SELECTOR`), all in `MENTION_MENU_SELECTOR`: a plugin's item is told by its slots and bb's hint "<provider>: <label>" read as bb wrote it, bb's built-in provider by its group's heading and the icon of every item of the group (Tasks ListTodo, Docs FileText, GitHub Github; one item with another icon or a plugin's own image makes the whole group a third party's, read again when a row comes, goes or turns; a third-party provider of the same label whose items all show the same icon reads as bb's) |
| a command's name, a skill's or a person's command's description | the composer's commands menu (`/` and `$`, bb 0.52, #313): every command's name, an identifier a person types (bb's "handoff", a provider's "compact", a skill's, a project's or a person's command's, a plugin's), and the row's hint where it is the name; a skill's, a project's or a person's command's description and argument hint, and the hint that repeats the description. bb's built-in commands' descriptions ("Hand off to a new thread", "Start fresh context in this thread", "Compact context", and a provider's own built-in command's) and the group headings ("Commands", "Skills", "Project commands", "User commands") are translated | the label after the row's icon (`MENTION_LABEL_SELECTOR`); the description and the argument hint in the `span.flex` after it (`MENTION_COMMAND_DETAIL_SELECTOR`), read as bb's only in the group bb heads "Commands" (the commands of origin `builtin`, composer `qc`), also in the virtualized list of more than 24 commands |
| | a machine's projects on its settings page (the row "Projects", bb 0.52), not Personal | the links `a[href*="/settings/projects/"]` in `span.truncate > span` of a settings label row's value |
| a project's or a folder's name in the worktree plugin | Settings → Plugins → Worktree: the rows of a project's warm worktrees and of its folders (bb 0.52), whose hints hold the names (see the name hints below) | the title of each row (`[role="listitem"] > div:first-child > div > span:first-child`) in the list with an `aria-label` of `[data-bb-plugin="environment-git-worktree"]` and in the lists nested in it |
| a file's or a folder's name (bb 0.52) | the thread's Info panel: a changed file of the Git plugin ("Uncommitted files", a commit's "Files changed") with its hint "<status> · <path>", a file or a folder of the thread storage with its hint ("Open <path>", the folder's path), also while searching | the name's button in a tree row whose leading icon is an image labelled with the file's status (`li:has(> span[role="img"][aria-label]) > span > button:first-child`, the only tree row of bb's with a labelled icon); the button whose `title` starts with "Open " (the only tree row of bb's whose hint says so) and the button or span whose only child is a dimmed span (`span.text-subtle-foreground`, the folder's name); all in `section[data-info-section]` |
| | the Git plugin's Diff tab: a repository's name above its files when the diff spans several | `[data-repo-header] > span:first-child` |
| | a new tab's file search: a file of the folder or of the thread storage, a path on the machine, a recent file (with its hint, the path) | the name in a result's button, told by its id: `file-search-result-workspace-…`, `…-thread-storage-…`, `…-host-…`, `…-recent-…` (bb's actions are `file-search-result-start-terminal`, `…-open-browser`) |
| | the folder browser of a project on another machine: a file's or a folder's name, and a folder's name in the path above the list | `span[title]` in a row of its virtualized list (`li[data-index]`, not a toast's `li[data-sonner-toast]`); a folder's button in the bar between "Go to parent folder" and "Edit path" (`div:has(> button [data-icon="ArrowUp"]):has(> button [data-icon="Edit"]) > div > span > button`; those two icons sit together in no other bar of bb's) |
| | a file bb cannot preview: its name above its type and size | `p.font-medium` first in the card whose link downloads the file (`div:has(> a[download])`) |
| | the Monaco editor's file list (bb 0.52, #225): a file's or a folder's name, with its hint (the path) | a row's button, its `title` the path and its name in a `span.truncate`, told by its classes `h-6` and `text-left` (the only such button of the plugin) in `[data-bb-plugin="monaco-editor"]` (`MONACO_FILE_ROW_SELECTOR`); the list's filter and its "Hide files" button are translated |
| | a file preview's tab in the panel beside a thread, where the strip shows its tabs in full: the label and its hint (the name, for a file of a folder with its workspace and source) | `span.truncate` in a tab's select button (`[data-tab-pill] > button`) with bb's wider gap for a touch's close button (`max-md:pointer-coarse:pl-3.5`), which the full strip gives a file preview's tab only; the compact strip gives it every tab and adds a gap of its own (`max-md:pointer-coarse:pl-9`), so it is excluded |
| a folder's name | the name above a folder's path on a project's settings page (a machine's checkout of the project and its extra folders, bb 0.52) | the first span of the row's title (`div.break-words`) in a settings row (`[role="listitem"]`) whose description is the path in `span.block.truncate.font-mono`, a shape no other settings row has (`FOLDER_ROW_NAME_SELECTOR`) |
| a value of the GitHub plugin's search suggestions (bb 0.52, #221) | under the plugin's filter: a qualifier ("is:"), a state ("open"), a person ("@me", a login), a label, a repository, each what the query gets | `span.min-w-0.truncate.font-medium` in a button of `[data-bb-plugin="github"]`, the plugin's only span with these classes (`GITHUB_SUGGESTION_SELECTOR`); the hint beside it is bb's |
| a person's login in the GitHub plugin (bb 0.52) | an avatar's `alt` and `title`: in a suggestion of `assignee:` or `author:`, in Activity and Reviewers, in a list's row; an image's `alt` in a body's Markdown | every `img` in `[data-bb-plugin="github"]` (`GITHUB_IMAGE_SELECTOR`), which draws no image of bb's own |
| | the login after its avatar (#257): an issue's or a pull request's author and a commenter's or a reviewer's in Activity, an assignee or a reviewer in the aside of an issue's or a pull request's page, and the logins a row's assignees list in their `title`; in the menu of assignable users ("Edit" beside "Assignees") the login before bb's " (you)", which is translated | `img.rounded-full + span.font-medium`, `p > img.rounded-full + span.truncate` and the avatars' `span.-space-x-1.5` in `[data-bb-plugin="github"]` (`GITHUB_CONTENT_SELECTOR`); in a `[role="menuitemcheckbox"]`, the first text of the `span.truncate` after the avatar (`GITHUB_LOGIN_TEXT_SELECTOR`) |
| an issue's or a pull request's title, a label, a check's name (bb 0.52, #257) | the GitHub plugin: a title in the list, heading its page and in the pull request picker of a thread's "GitHub PR" tab; a label in the list, in a pull request's header, in the aside of an issue's or a pull request's page and in the menu that edits an issue's labels; a check's name in a pull request's checks; a changed file's path and a review thread's path; a pull request's branches ("main ← feature"). Each may read like a label of bb's ("Settings", "Done") or like one of its templates ("#12 closed", the toast after closing an issue) | in `[data-bb-plugin="github"]` (`GITHUB_CONTENT_SELECTOR`): the list row's only `span.line-clamp-3`; the page's `h2.min-w-0` (bb's "New issue" heading has no `min-w-0`); the plugin's `min-w-0 flex-1 truncate` elements (a picker's title, a check's name, a file's path); a label's Badge, `div.rounded-md.font-normal` in the labels' `span.gap-1` (the agent's badge "⚡ agent" beside them is bold, bb's words, translated), and a label menu item's `span.min-w-0.truncate` (`[role="menuitemcheckbox"]`); the branches' `span.font-mono` in the header's `div.flex-wrap`, the spans of a review thread's `p.font-mono` |
| a repository's name (bb 0.52, #257) | the GitHub plugin: the crumb above an issue's or a pull request's title ("owner/name · #12"), the repository beside a pull request in the picker, and a repository in the selects of the picker and of a new issue (an option and the trigger that shows the chosen one); bb's own choices there are labels as before ("All repositories" is translated) | the first span of the crumbs' `div.gap-1.text-xs` and the picker's span shown from its 32rem (`span.@min-[32rem]/github-picker:block`) in `[data-bb-plugin="github"]` (`GITHUB_CONTENT_SELECTOR`); in an option's or a trigger's span of the plugin's selects (`[role="option"] span`, `[role="combobox"] span`), the text alone that reads a repository's full name, an owner, a slash and a name (`GITHUB_REPO_TEXT_SELECTOR`, `GITHUB_REPOSITORY`), which none of bb's choices does |
| a commit's subject (bb 0.52) | the Info panel's "Commits": a commit's row, with its hint | the name's button in a tree row led by the commit's dot (`li:has(> span > span[class~="size-[7px]"])`, a size no other place of bb's uses) in `section[data-info-section]` (`COMMIT_SUBJECT_SELECTOR`) |
| | the commit chip of the notice "Commit created" ("a1b2c3d · Fix the parser"), with its hint, and a commit in the Diff tab's picker of what to show: its button, and its item in the picker's menu with the hint "<sha> <subject>" | the short sha and the subject after it in an element that holds the two and nothing else of bb's (`COMMIT_SELECTOR`), and that element's `title`: the chip's `span[title]` with a `font-mono` sha, a dot and a `truncate` subject, all `whitespace-pre`; the picker's `span.items-baseline` with a `font-mono text-muted-foreground` sha and a `truncate` subject; each only while the sha reads a short sha (lowercase hex, 4 to 64 characters: git's least with `core.abbrev`, seven by default, a whole SHA-256 sha with `core.abbrev=no`), and read again when bb adds or drops the sha before a label that reads the same. bb's choices of the picker ("All changes", "Uncommitted changes") come without a sha |
| an account's label, an MCP connection's name, an automation's or a skill's name | their rows in the Account Pooler, the MCP gateway, the automations and the skills library, and the heading of an automation's or a skill's page (bb 0.52), whose hints hold the names (see the name hints below); the title of the Account Pooler's dialog of an account's details, the label alone (#209) | the label first in an account's button after the handle that reorders it (`button[aria-roledescription="sortable"]`) in `[data-bb-plugin="account-pool"]`; the name above the address in a connection's one button (`li > button:only-child`) in `[data-bb-plugin="bb--mcp-gateway"]`; the name in a row's button (`[data-resource-row]`) in `[data-bb-plugin="automations"]` and, beside its badge, in `[data-bb-plugin="bb--skills"]` (a skill's row in the library, #245); `h1.truncate` in `[data-bb-plugin="automations"]` and `[data-bb-plugin="bb--skills"]`, whose only `h1` is the page's title (`PLUGIN_RESOURCE_NAME_SELECTOR`); the `h2` that labels a dialog of the Account Pooler (`[role="dialog"][data-bb-plugin="account-pool"]`, `ACCOUNT_DIALOG_SELECTOR`, a phone's drawer too) that holds the account's facts (`dl`: "Kind", "Priority", "Last used"; no other dialog of the plugin has one), the title read again when the facts come after it; the plugin's other titles ("Set priority", "Sign in to Claude") are bb's, and the two that hold a label are name hints |
| an account's label in bb harness (bb 0.52, #330) | Settings → Plugins → bb harness, the list of signed-in accounts: the title of an account's row where a provider has several accounts; the button "Sign out of <label>" beside it is a [row](#sentences-split-into-pieces), the label its fixed slot | the first span of a settings row's title that its meta follows (`span.text-xs`: the provider's name, "Default") in `[data-bb-plugin="bb--harness"]` (`HARNESS_ACCOUNT_TITLE_SELECTOR`); the rows titled with a provider's name (one account, a provider not signed in to) and bb's "New <provider> account" have no meta; bb's fallback label "Account <n>" of an account without one is kept as written too, as a label a person could give |
| a branch's name | the branch under a thread's composer, an existing branch in the branch picker of a new thread's workspace | `button[data-promptbox-hide-branch-compact]`; `button[data-branch-picker-row][data-value^="branch:"]` |
| an account's name (bb 0.52) | the sidebar's usage panel: an account's name over its windows (the label a person gave the account, as the Account Pooler shows it, else the account's e-mail, else the provider's name) with its hint, the e-mail under it, and the account's `aria-label` (its name, after the provider's where the panel shows all providers' accounts) | the `h3` in the header of an account's `section[aria-label]` in `[data-provider-usage-header] ~ [role="tabpanel"]`, and that section's `p[title]`; the section's `aria-label` is kept as bb wrote it (`ACCOUNT_NAME_SELECTOR`) |
| | the usage panel's tab of a provider where the panel shows more than one: its `aria-label` and `title`, the provider's name | a `button[role="tab"].w-7` (the provider's icon only) in `[data-provider-usage-header] > [role="tablist"]` (`USAGE_PROVIDER_TAB_SELECTOR`); bb's "All accounts" tab (`px-2`, showing "All") is translated |
| | Settings → Usage: the provider's name over an account's card, and the account's label or e-mail under it | the `h3` in the header of a card's `section[aria-labelledby]` in `section[class~="@container/usage-settings"]`, and the `p.truncate` right after it; bb's note of a failed refresh after the name does not truncate |
| a machine's name (the one you gave it, or the host name it reported when paired; bb 0.52) | Settings → Machines, the composer's machine picker (its button, a machine's group with "this machine", a machine as an option with its hint, the heading of the only machine when it is not this one), the machine under a thread's composer | bb's MachineLabel, `span > svg[data-icon^="machine:"] + span`, outside the `dt` of the Info panel; `[data-machine-target-content] > [data-machine-target-icon] + span` in a `[role="option"][data-value^="machine:"]` (a provider in line with a machine has the same markup and stays bb's label); the span after the status dot in `[cmdk-group-heading]`; the heading's own text in a `[cmdk-group]` of `provider:host_…` options or bb's `host-unavailable`; the `aria-label` of `[role="option"][data-value^="machine:"]` |
| | the machine's group in the sidebar organized by machine, with its `title` | `span[title]` in the `group-label` of `[data-sidebar-visibility-group^="machine:"]` |
| a machine's name or a usage source's label (bb 0.52) | the sidebar's usage panel: its picker's button, the items of its menu (also a phone's drawer "Usage source"), with an item's `aria-label`; Settings → Usage: the picker's button and its menu's items (#217) | the name in the picker's button only while its `aria-label`, read as bb wrote it, is "Usage machine: <the button's whole text>" (the `span.truncate` in the header's `button[aria-haspopup="menu"]`, one span deeper in bb 0.43; bb's "Usage" beside "Usage machine" is translated); the name after the location's icon (`[data-icon="Laptop"]`, a source's `[data-icon="Layers"]`; bb 0.43's status dot) in the button labelled "Usage source" and in the items (`[role="menuitemradio"]`, `[role="menuitem"]`) of a menu labelled by either button, or of the drawer headed "Usage source" or "Usage machine" (`USAGE_PICKER_NAME_SELECTOR`); the same markup under another label is translated. The panel's hints with the name are name hints (`usage-machine`, below) |
| | the last crumb of a machine's settings page, a project's folders by machine, the machine row of a thread's Info panel, a machine's row on the updates page | `[aria-current="page"]` after the crumb `a[href$="/settings/machines"]`; the link after the machine's icon in a settings row; `dd > span[title] > span:first-child` after a `dt` with the machine's icon; the first piece after the icon in `[data-updates-machine]` |
| | a machine a machine provider made (a cloud machine), whose MachineLabel shows the provider's logo in place of the icon: its row in Settings → Machines, the composer's machine button and list of machines, the machine under a thread's composer next to the project, the Info panel | the span after the logo (`span[aria-hidden="true"]`) in each of these places only, since the same logo span leads an agent's or an environment's label: `[data-machine-row] > a`, the only child of a `button[data-promptbox-shrinkable-control]`'s content, `[role="option"][data-value^="host_"]` after the status dot, the span after a `[data-option-display]`, `dd > span[title$=" (connected)"] > span:first-child` (or "offline", "unavailable") after a `dt` with the logo; a plugin's own icon (`data-icon-root`) is no logo |
| | Settings → Plugins → Concurrency limit: a machine's row, and its field's hint "<name> thread limit" | the row's title in the rows of the section with a heading ("Host limits") of `[data-bb-plugin="concurrency-limit"]`; the hint by the template `{name} thread limit` only, the name as bb wrote it |
| | the machine a terminal starts on (bb's TerminalHostSelector): a new tab's "Start terminal" and the header of a file preview, the machine alone, or as a menu's button and the menu's items (a portal; on a phone a drawer) | the value (`[data-promptbox-full-label]` of the `[data-option-display]`) or the button's label in the last slot after `#file-search-result-start-terminal`; elsewhere only bb's label of the picker tells a machine apart, read in English: a value whose label for screen readers is "Machine: ", the name on a `button[aria-haspopup="menu"]` whose `aria-label` is "Machine" (in the span with its `title`), an item's label in a menu (`[role="menu"]`, the phone's `[role="dialog"]`) that `aria-labelledby` names after an element labelled "Machine"; bb's "Loading…" and "No machines" as the plain value stay bb's labels (the menu's button always names a machine), and the same markup with another label (the composer's model, a reasoning level) is translated |
| | the Account Pooler's details dialog of an account (bb 0.52): the machine after the time of "Last used" ("3h ago · Server", #231) | the `dd`, one text, right after the `dt` that reads "Last used" in bb's English, in the facts' `dl` of a dialog of the plugin (`ACCOUNT_DIALOG_SELECTOR`, a phone's drawer too; no other dialog of the plugin has a `dl`): the time bb writes first ("just now", "5 min ago", "3h ago", "2d ago") is translated by its own entries, everything from the " · " after it is kept as written, a " · " in the machine's name too; the time alone and bb's "Never" are labels as before, and the user's own entry for the whole value wins |
| | the dialog that adds a folder to a project: the machine menu's button and its items | the span after the status dot (an empty `span[aria-hidden="true"]`, not a plugin's icon) in the button first in the dialog's form and in a `[role="menuitem"]`; bb's "Select a machine" has no dot |
| | Settings → Plugins → Worktree: a project's machines, when it has checkouts on several | the title of a row with a control in the list nested in a project's row of `[data-bb-plugin="environment-git-worktree"]` |
| | the dialog that installs bb's CLI skills (Settings, with several machines): each machine's name and its checkbox's hint | the span after the status dot (an empty `span[aria-hidden="true"]`) after a `button[role="checkbox"]` in a `label` of a `[role="dialog"]`; the checkbox's `aria-label` while it is the name beside it |
| | the Account Pooler's "Machine tokens" list (bb 0.52, the pool's hub settings → Advanced, #309): each machine's name (else its id) before its token's meta, which is translated ("issued 3h ago", "used 5 min ago", "never used"); the row's Rotate button holds the name in its hint, a name hint of the place `machine-token` (#320) | the title of a row (`Xr`, `[role="listitem"] > div:first-child > div:first-child > span:first-child`) in the list nested in a setting's row of `[data-bb-plugin="account-pool"]`, the plugin's only nested list |
| a name inside one of bb's sentences | the dialogs that remove, rename or add a machine and move the server ("Remove Server?", "Move the server to Desktop", "Server reconnected"), the old server copy's warning, "Update Server", "Set up Docs on Server", the tool of a tool call's ask ("Tool: Read") | none: React renders the name as a text node of its own between bb's words; `NAME_SENTENCES` in `src/name-sentences.ts` lists the sentences, and a piece in a name's place is a name |

Everywhere else bb 0.52 shows a file's path through its path component,
between two left-to-right marks (`\u200E`) that no key holds, so a path
never reads as a label there: the timeline's file rows and diffs, the Diff
tab's file headers, a file preview's header, the composer's changed files,
the folder after a file's name in the places above. Where the path
component has a `title` hint, the path again, the hint is kept too
(`PATH_TITLE_SELECTOR`, only while the component's text sits between the
two marks): the Diff tab's and the timeline's diff headers, a renamed
file's old path, also on the button that shows bb's "Open file" there.
The places with no marker of their own are in
[Known limitations](#known-limitations).

The Git plugin's Diff tab writes two labels of bb's own through the same
component, as a link after its notices ("Too large to display (…)", "No
renderable diff for this file.", "This diff was truncated for display."):
"Open file" and "Show full diff" (`PATH_COMPONENT_LABELS`), between the
same two marks. Such a label is translated inside the marks only in the
component's own shape, its span the only child of the button that opens
the path (`PATH_LABEL_SELECTOR`, `button[title] > span[dir="rtl"]`), and
only while the last part of the button's `title`, the path, is no file
called like the label (`pathComponentLabel`): the same component heads a
file's diff with the file's name or path, so a file "Open file", or
"docs/Open file", shows its own name there and keeps it, while the link
below a file in a folder "Open file" is translated. An entry for the text
as bb writes it, marks included, applies as anywhere else (a user's
translation, or English kept). Any other text between the marks is a path
and stays as written.

The rules are those of `translate="no"`: the element, its hints and what it
holds are never translated, a label of ours that bb moves into one gets its
English back, and in a [sentence split into pieces](#sentences-split-into-pieces)
such a piece is only ever a fixed slot. Unlike `translate="no"`, nothing
inside turns translation back on. The list is `USER_CONTENT_SELECTOR` in
`src/translate.ts`; the [live check](docs/RELEASE.md) does not count these
places either, so its own threads' English titles are not "strings left".

Only a marker that holds nothing but the name is used. bb's own labels next
to a name are translated as before: the section header's buttons, bb's
groups "Pinned" and "Threads", "detached HEAD" under the composer, "No
project" in the picker, the branch picker's actions ("New branch",
"Checkout"), and the Personal project, which bb names itself. So are the
machine's labels around its name: "this machine", "Online", "(offline)",
"Machine" in the Info panel and in the picker without a machine, the
thread's "Machine is paused", bb's group "No machine" in the sidebar, and
"Unknown machine", which bb writes into a machine's group when it no longer
knows the machine (a machine named exactly "Unknown machine", spaces
included, reads as that label there, and only there). So are bb's words
around a commit ("Open diff", "Copy commit SHA", the time since it, the
notice's "Commit created"), around an account ("Loading usage…", "Usage
unavailable.", a provider's sign-in hint, the note of a failed refresh)
and in a CSV file's preview: the corner's "#", the rows' numbers, the
header bb writes for a column the file leaves unnamed ("Column 3", its
`title` empty) and the note under the table. An account's name holds no
word of bb's: the label a person gave it, its e-mail, or the provider's
name, a product's name that every glossary keeps as written, so it is
kept whichever of the three it is.
bb's labels that hold a branch's or a machine's name in one text are
[templates](#templates-with-numbers-and-names), the name as written
(#165): the branch's tooltip under the composer and in the Info panel
("Copy branch name: main", "Detached HEAD: <sha>", "Empty branch: main"),
the branch picker's hint ("Current: main", "Checkout branch: main",
"Create a new branch from main"), the Info panel's Git status ("Even with
main", "2 ahead of main", "1 behind main", "2 ahead, 1 behind main") and
the Commit changes dialog's ("2 ahead, 1 behind relative to main"; bb's
helper there also has forms without a base, "2 ahead", which the dialog
does not show in bb 0.52), the
sidebar's machine alert ("Studio is offline", "Studio cleanup failed"),
Settings → Updates with one machine ("Studio is offline.") and the dialog
that installs bb's CLI skills on one machine. The branch picker's button
shows "Current" and " (", "Checkout:" or "New branch from:" in a span of
its own before the name, translated like any label (the name there is still translated
when it equals a key, see [Known limitations](#known-limitations)).
Where bb 0.51 shows a name without such a marker, the name is still
translated when it equals a key (see [Known limitations](#known-limitations)).

A sentence of bb's around a name is a fixed shape: its pieces are the text
nodes of one element, each of bb's words exactly as bb 0.52 writes it, and
the whole element must read the sentence. Only then is a piece in a name's
place kept, so "Remove Server?" keeps the machine "Server" while «Убрать» is
translated, and a [row](#sentences-split-into-pieces) can translate the
sentence as a whole (the old server copy's warning) with the names as fixed
slots. The spaces count: a machine named "Move the server to" that just
paired reads `["Move the server to", " connected"]`, the server moving to a
machine "connected" reads `["Move the server to ", "connected"]`. A piece
that bb showed alone and the plugin translated gets its name back when bb
writes the sentence around it. A test checks every word against the
snapshot of bb's strings, so a sentence bb rewords shows up at the next
release.

The buttons of a sidebar row repeat its name in their hints for screen
readers: "Collapse Today section", "Today section actions", "Collapse
<title> threads". Such a hint is translated by a
[template](#templates-with-numbers-and-names), which puts the name back as
bb wrote it. bb's own groups get whole entries ("Collapse Threads section",
"New thread in Pinned", "Personal actions"), so that they name the group as
the sidebar shows it, and a section, a project or a machine someone named
"Threads" would get the same hint. So in the header of a group a person
named (a section at any depth, a project other than Personal, a machine:
bb's markup around the header, `[data-sidebar-section-id]`,
`[data-sidebar-project-id]` or
`[data-sidebar-visibility-group^="machine:"]`), and in a machine's row in
Settings → Machines (`[data-machine-row]`: "Open <name>", "<name>
actions") or of the concurrency limit (its field's `aria-label` "<name>
thread limit": a machine named "Overall" is not bb's "Overall thread
limit"), a hint that holds the name as a word is translated only by a
template that puts the name back whole, exactly as bb wrote it, spaces
included: the section "Threads" keeps its name in
«Свернуть раздел «Threads»», bb's group reads «Свернуть раздел «Треды»».
The name is read as one value: a template that would read part of it as
its own words does not apply ("Open workspace in QA thread limit" of a
machine "Open workspace in QA" is "{name} thread limit", not "Open
workspace in {name}"; "QA section actions" of a machine "QA section" is
not the actions of a section "QA"). A name that is also one of the hint's
own words stands there twice ("Collapse section section" of a section
named "section"): both places at once and each place alone are tried,
also places that overlap ("Collapse Collapse Collapse threads" of a thread
titled "Collapse Collapse"), and the reading whose template has the most
words of its own wins, the first of equals: "Collapse {name} section",
not a shorter "Collapse {name}" with the name and bb's word as one name (#273). A
name on several lines is no template's `{name}`. A hint no template
covers that way
stays English there. The one entry for the whole hint that does apply is
[your own](#your-own-translations) (#191): it means that label everywhere,
so a user entry "Atlas thread limit" → "Atlas thread limit" keeps the field
of a machine named "Atlas" English, and one for "Collapse Threads section"
reads the section a person named "Threads" too. A thread's row is not
such a header: its own buttons ("Thread actions", "Archive") are
translated whatever its title. The toggle of a thread with child threads
holds the title, "Collapse <title> threads" or "Expand <title> threads"
(bb's `button[data-sidebar-rename-anchor][aria-expanded]` in the span
right after the row's link; the title is the `title` of the row's
`.bb-thread-title`), and is read like a group header's hints (#154): a thread titled "3 child" makes bb's hint
"Collapse 3 child threads", the words of the child threads card of a
thread with three children, and reads «Свернуть треды «3 child»», not the
card's «Свернуть дочерние треды (3)». While the title is being edited the
row shows none, and a hint bb writes meanwhile (the toggle is hidden
then) reads as it reads; it is read again when the title comes back.
A person's project's hint "Project: <name>" is read the same way (#279):
the `title` of the project's display under a thread's composer or in an
automation's prompt (the display `PROJECT_DISPLAY_NAME_SELECTOR` keeps
the name, see [Names you gave](#names-you-gave)) and the `aria-label` of
the composer's project button (`[data-promptbox-project-control]`, led
by bb's Folder icon, not `aria-busy` while the projects load;
`PROJECT_CONTROL_NAME_SELECTOR`), on the new thread screen and in Settings
→ Archived threads, where bb's Personal and "All projects" are told from
a person's project by the open menu (#282, see [Names you
gave](#names-you-gave)). The name is the value the element shows, so a
project named "No project" or "Personal" keeps its name in «Проект:
Personal», while bb's own choices keep their entries, which agree with
the label the button shows (#283): «Проект: Без проекта» (led by
FolderMinus), «Проект: На выбор агента», «Проект: Работать в проекте»,
«Проект: Загрузка проектов…», and in the filter «Проект: Личное»,
«Проект: Все проекты». bb's Icon turns into another in place
(`data-icon`), so the button's hint is read again when only its icon
changes, and so are its labels and hint when its menu opens or closes
(`aria-expanded`).
A row of the composer's mention menu holds a name in its `title` the
same way (#291, #295): the label after bb's icon of a name
(`MENTION_NAME_LABEL_SELECTOR`), when the hint reads the icon's words
and that label: "Project: " after Folder, "Section: " after SectionAdd,
"Attachment: " after Paperclip; for a folder's or a file's row (Folder,
File) "Folder: " or "Thread storage: " and a path that ends in the
label, the whole path the name («Папка: docs/Plan»). A thread's row
(UserRound) joins its title, the project it trails with and its
relation ("<title> · <project> · <relation>"): the names are kept as
written and only the relation, read from the row's badge, is translated
as the badge is («Plan · Plan · дочерний тред»); a hint that does not
end in what the row shows is kept whole, and your own entry for such a
whole hint wins (not for a title alone). A plugin's mention item's row
(#303), its hint bb's "<provider>: <label>", keeps its hint as written:
the provider's label and its item's are no words of bb's to read around
a name (a provider named "Section" keeps "Section: Today", also with
bb's SectionAdd icon: its group's heading is the provider's label, not
bb's "Sections"). bb's built-in plugins' providers are the exception
(#312): under their heading ("Tasks", "Docs", "GitHub issues", "GitHub
pull requests") with their items' icon (ListTodo, FileText, Github), the
hint is read by the provider's template around the item's label
("Tasks: {name}" → «Задачи: TD-2 · Plan»), in the words the heading
reads. A command's row in the commands menu (#313) has the command's
description or, without one, its name as its hint: a name is kept, a
description read only in bb's group "Commands", as the row's description
is there; your own entry for a skill's whole description wins in its
hint. A row of bb's kinds is told by its icon, its hint's
words and its group's heading ("Projects", "Sections", "Attachments",
"Folder", "Thread storage"), and every row of its group must read so; only
a provider named "Folder" or "Thread storage" whose items all have bb's
Folder or File icon and no subtitle reads as bb's path. A row's hint is read again
when the row's text or children change (bb may leave a hint whose
English stays the same, a badge gone) and when its icon turns in place (bb 0.52 keys its rows by kind and id, so only a
later bb reusing a row would do that).
The child threads card's own toggle above the composer
(`#thread-prompt-banner-child-threads-toggle`) has the hint "3 active
child threads", a count template like any label's; while a child waits
for an answer (the card folded) bb adds the child's title and its
question, "3 active child threads, needs input: <title>: <question>"
(#270). Both are a person's and an agent's words, at any length and on
any number of lines: the template "{n} active child threads, needs input:
{name}" reads bb's words with a private-use stand-in in their place, and
they are put back exactly as bb wrote them («Активные дочерние треды (3),
требуется ввод: Fix the login: Run the migration?»), or the hint stays
English. A question that is bb's own prompt ("Plan ready for review")
stays as written there too.

Some of these hints have no "section" in them, and a template for them
would match far too much: "Open <title>" over a thread's row, "New thread
in <project>" and "<project> actions" in a project's or a machine's group
header. "<name> actions" is also how every untranslated "… actions" label
of bb reads, and a thread titled "settings" makes "Open settings", an exact
key. These are [name hints](#templates-with-numbers-and-names): the
plugin knows the name its place shows and translates the hint only when it
is one of the entries for that place with exactly that name in place of
`{name}`, character for character, as bb builds it. The places (bb 0.52):

| Place | Hints | The name, as the place shows it |
| --- | --- | --- |
| `thread`: the link over a thread's row in the sidebar | "Open {name}", "Open {name} (unsubmitted draft)" | the `title` of the `.bb-thread-title` in the link's row |
| `group`: the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button, and a project's or a machine's group's touch sheet (a phone's long press: its title and menu) | "New thread in {name}", "{name} actions" | the name in the group's header; for a project's sheet, the header of the group whose project its "Project settings" item opens; for a machine's sheet (its items name nothing), the header of the machine's group whose menu button is the sidebar's one open menu and has the sheet's title as its hint |
| `machine`: a machine's row in Settings → Machines, and the menu of its settings page | "Open {name}", "{name} actions" | the machine's name in the row; the last crumb of the page (Settings › Machines › name) |
| `project`: a project's row in Settings → Projects (not Personal's, whose handle is a `sortable` row's) and the drag handle right before it, and the menu of its settings page | "Open {name} settings", "{name} actions", "Reorder {name}" | the name beside the project's icon in the row, kept as written there too; the last crumb of the page |
| `folder`: an extra folder's row on a project's settings page (a row without a badge) | "{name} actions" | the folder's path under its name (`span.font-mono`) |
| `checkout`: the menu of a machine's checkout on a project's settings page (bb's badge "main" after the row's title tells it from an extra folder's row) | "{name} checkout actions" | the machine's name in the row the checkout's row is nested in (its link to the machine's settings) |
| `plugin`: the header of a plugin's page (`…/plugins/<id>`), a plugin's card in bb's lists of cards (the catalog, also beside a plugin's details, the installed plugins and an author's plugins: `#plugins-browse-results`, `#plugins-installed-results`, `#plugin-author-results`), its row in bb's section "More from this author" (a plugin's page, its pane among the installed plugins), its row in the banner of plugins that are not running (under bb's heading "1 plugin isn’t running", "{n} plugins aren’t running"), the switch of an installed plugin's card and of the header of its settings (Settings → Plugins → <plugin>), and a card of the first-run guide's plugin step (`[data-testid="onboarding"]`, #246) | "{name} actions", "{name} settings", "Enable {name}", "Disable {name}" (the page's switch, a card's switch), "Open {name} details" (a card's button, a row's button), "{name} plugin details" (an installed plugin's card); a card's install button "Install {name}", "Install {name} — {label}", "{name} installed", "{name} installed — {label}", "Cancel installing {name}", "Cancelling {name} install", and its tooltip "Install {name}", "Installing {name}. Click to cancel.", "Cancelling the {name} install" (#208); the banner's "View details for {name}"; the switches that name the plugin by its id, "Enable {name}", "Disable {name}", "Disable {name} (error, not running)", "… (incompatible, not running)", "… (missing, not running)" (#246); the first-run guide's card "Turn on {name}", "Turn off {name}" | the page's heading, the card's or the row's name, with its tag ("Account Pooler [Experimental]"); a built-in plugin's name as the glossary words it, a third-party plugin's as its author wrote it, exactly as the heading, card or row shows it. `{label}` is bb's count or state after the name ("41 installs", "New", "Built in"), in the language's words. A switch that names the plugin by its id (an installed plugin's card: the id in its wrapper, `data-testid="plugin-row-<id>"`; its settings: the id in the address) holds the id, and the translation says the name as the card or the heading shows it ("Enable account-pool" → «Включить плагин «Пул аккаунтов»», the tag left out) |
| `terminal`: the `title` of the machine a terminal starts on (a new tab's "Start terminal", a file preview's header), on its value or its menu's button | "Machine: {name}" | the machine's name the value or the button shows, in a picker labelled "Machine" (see the table above); bb's "Loading…" and "No machines" have exact entries ("Machine: Loading…") |
| `warm-worktrees`: Settings → Plugins → Worktree, a project's count menu, a machine's count menu (a project with checkouts on several machines) and a folder's checkbox | "{name} warm worktrees", "{name} warm worktrees on {name2}", "{name} warm worktrees: worktree of {name2}", "{name} warm worktrees on {name2}: worktree of {name3}" | the titles of the rows from the project's down to the control's own: `{name}` the project, `{name2}` the machine, the folder (its last path segment, as the row shows it) last |
| `usage-machine`: the sidebar's usage panel, its picker's button and its tab panel (#217); the notices of a machine's state in the panel and on Settings → Usage (#219) | "Usage machine: {name}", "{name} usage for all accounts", "{name} {name2} usage"; "{name} is offline. Showing last update.", "{name} is offline. Usage will refresh when it reconnects." | the machine or the usage source the picker's button shows (see the table above); `{name2}` the provider: what the hint holds between that machine and " usage", so no tab is read. In a notice (the span after the icon of a `[role="status"]` in the panel's tab panel or Settings → Usage's section, `USAGE_NOTICE_SELECTOR`, where bb writes only its own sentences) the name before the sentence, read from the notice. bb's "Usage machine" and "Provider usage" are exact entries |
| `account`: an account's row in the Account Pooler (Settings → Plugins → Account Pooler) and the titles of its dialogs | "Reorder {name}", "Open {name}", "{name} actions", "Open {name} details"; the dialogs' titles "Remove {name}?", "Sign in again to {name}" (#209) | the account's label, the first span in the row's button, kept as written there too; for a dialog's title (an `h2` that labels a dialog of the plugin, `ACCOUNT_DIALOG_SELECTOR`), the label between the title's words, the title never read by an exact key or an ordinary template ("Remove project?" of an account labelled "project") |
| `connection`: an MCP connection's row (Settings → Plugins → MCP connections) | "Open {name}" | the connection's name in the row's button, above its address, kept as written there too |
| `skill`: the menu in the header of a skill's page (the library's or the registry's, on its own address or in a panel beside a thread; told by the plugin's root and the page's header, the plugin's only `h1`), and a skill's card in the registry (the plugin's resource card: the empty button over it, the corner `[data-row-action]` with the button that forks the skill); a skill's badge beside its name in its row of the library and in its page's header (a `span[aria-label]` alone in the span after the name), the registry card's byline, its placeholder card while bb forks it (`role="status"`), and the note of a file of the page that did not load (a `p` in an alert; #245) | "{name} actions"; the card's "View details for {name}", "Fork {name} into a new bb skill" and the fork button's tooltip "Fork {name}" (#162); the badge's "{name} is BB Official", "{name} is shared by {label}", "{name} is imported from {label}", "{name} is included with {name2} plugin, read by {label}", "{name} is included with {name2} ({label} plugin)"; the byline "by {name}", the placeholder "Loading {name}", the note "Failed to load {name}.", the path's button "Copy skill path: {name}" and link "Open {name} in a new tab", the tooltips "Read by {name}" and "Bundled with {name}" (#245) | the page's one heading; the card's title; the name in the library's row; all kept as written there too. In the badge's hint `{name2}` is bb's words for the plugin the skill comes with (its id, capitalized: "Bb git") and `{label}` the providers bb names, both read from the hint after the skill's name and kept as written. The byline's `{name}` is the skill's source ("acme/tools"), the placeholder's the name in its words for screen readers (kept as written there too), the note's and the path's hints' the path, the tooltips' the providers (a tooltip of the plugin's own, `[role="tooltip"]` in its root; the same words in a description or a file's name are none), each read from the text bb writes there and kept as written |
| `automation`: an automation's row (its switch, also one bb turned off with a reason and the focusable wrapper around that one, and its menu) and the menu in the header of its page (also while it is edited, and in a panel beside a thread) | "Enable {name}", "Disable {name}", "Enable {name}. {label}", "Disable {name}. {label}" (the wrapper, bb's reason as the label, #208), "{name} actions" | the name in the row's button; the page's one heading; both kept as written there too |
| `marketplace`: a plugin marketplace's row in Settings → Plugin marketplaces (`/settings/marketplaces`: a `li` of the details, then the controls); the title of bb's toast after a marketplace is added (its description bb's "{n} plugins listed. Adding a marketplace installs nothing.") and of the dialog that removes one (its description bb's sentence about the catalog and the direct installs; #246) | "Enable {name}", "Refresh {name}", "Remove {name}" (#208); the toast's "Added {name}", the dialog's "Remove {name}?" | the marketplace's display name, the first text of the row's title line, right before its id in monospace, kept as written there too (a badge beside it, "Official", is bb's) |
| `sortable`: the handle of a row in a list sorted by dragging (`button[aria-roledescription="sortable"]`, #208): the sidebar's customize lists (its navigation, the thread list's groups), the footer's customize list (its icons and its "more" list), the new tab page's actions, Settings → Sidebar footer, the providers in Settings and in the dialog that adds a machine, and the project Personal; and the row's controls beside the handle or in a wrapper of their own, a child or a grandchild of the handle's row (#243): the checkbox of the sidebar's customize lists, the switch of Settings → Sidebar footer, the button of the footer's "more" list and the one beside a footer icon | "Reorder {name}"; the controls' "Show {name} in sidebar", "Show {name} in footer", "Add {name} to footer", "Remove {name} from footer" | the row's label (a control reads it through the row's handle, which says it as bb wrote it): an element of the row beside the handle with nothing but that text, as the row shows it (bb's own label in the language's words; a custom section's, a project's or a machine's name in the thread list's customize list as written, its row keyed `section:`, `project:` or `machine:` like the sidebar's group, not Personal or "No machine"); a footer icon shows its label only in a tooltip, so its hint gives it, bb's label in the language's words. A project's and an account's handle are their places' |
| `provider-notice`: the compose area's notice for the chosen provider when its CLI is missing or too old (root-compose `dl`, #294; its button only when bb has an install action for the provider: a `section` named by the notice's title, around a `[role="alert"]` with the title and the description in two `p`s and the action's button in a wrapper after them) | the title and the section's `aria-label` "{name} not installed", "{name} update required"; the button "Install {name}", "Update {name}" | the provider's display name as written: the title without bb's " not installed" or " update required", read only where the description's first text says the same name ("Install {name} before starting a thread.", "Update {name} before starting a thread.", ordinary templates), so the title of the notice that `to()` builds ("Pi CLI not installed", #244) and the same words anywhere else ("Task deploy is not installed") are not the place's. The button's "Installing…" is bb's exact entry |
| `csv`: the table of a CSV file's preview (bb's FilePreview: the `table.table-fixed.border-separate.border-spacing-0.font-mono` in its `div.persistent-scrollbar`, an `aria-label` that ends in " CSV preview"; any other table, a plugin's too, is not the place) | "{name} CSV preview" | the file's name, the hint without bb's " CSV preview": bb writes nothing else there, so the name may read like a key ("Settings") or start with another template's words ("Open workspace in Rome.csv"); a hint that ends the same way anywhere else ("Project: Sales CSV preview") is not the place's |
| `machine-token`: the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (#320): the button in the row's control (`[data-settings-control]`) | "Rotate the token for {name}" | the title of the row (`MACHINE_TOKEN_NAME_SELECTOR`), the machine's name or else its id, kept as written there too |
| `panel-tab`: the close button of a tab in a thread's panel (#353, bb 0.52 tab-pill, `[data-tab-pill] > button[data-tab-pill-close]`), and the tab's context menu (#359, ThreadSecondaryPanel `vt`, a `[role="menu"]` of its own, its `aria-label`) | "Close {name}", "{name} tab actions" | the tab's label in the button beside it, or in the tab whose trigger the menu opened from (`data-state="open"` around the tab), as the tab shows it: a file's name as written, bb's own tab ("Terminal") in the language's words. A file named "disconnected", "README (empty)", "search" or "Open workspace in QA" stays the tab's name; no exact entry ("Close search") or longer template reads the hint, and no template reads "… tab actions" anywhere else |
| `card`: the button that folds a card's body (#353, plugin-frontend `m3`: the last button of a `section[role="region"]`, its `aria-controls` the region, the region named by its toggle) | "Collapse {name}" | the card's title in its toggle (a `span.truncate` of the toggle's own), as the toggle shows it; bb's own cards fold with their title lowercased or a count ("Collapse to-do list", "Collapse 3 workflows"), which is no such reading, and keep their entries |
| `queued-sender`: the sender of a queued message, the `title` of `[data-queued-message-sender]` (#353) | "From {name}" | the thread that sent it as its mention shows it, as written; bb's own "Agent" (a span of its own, for an agent without a thread) in the language's words |
| `answer-field`: the answer field of an agent's question (#353, the question card's `textarea`) | "{name} answer" | the question's short label, the agent's, as written; bb's own "Question 2" keeps "Question {n} answer" |
| `host-notice`: the notice at the end of a thread's timeline while its machine is disconnected (#353, thread-detail `yG`: `div.px-2.mt-4.text-destructive`, a text) | "{name} disconnected" | the machine's name, read from the notice itself, also where the whole notice reads like an entry of bb's (a machine named "Terminal"); bb's own "Host disconnected" for a thread without a machine keeps its exact entry |
| `menu-item`: the whole label of a menu's item (`[role="menuitem"]`, "Open in …", "Open with …") or of the command palette's action (`[role="option"][data-palette-action-kind]`, "Switch to …") (#353, a text) | "Open in {name}", "Open with {name}", "Switch to {name}" | the app's, the viewer's or the server's name, read from the item's English; a label an exact entry knows keeps it ("Open with built-in preview"), and so does one a template of bb's own label reads that starts with the same words ("Open in editor ({name})"). The same words anywhere else (a thread's title in a plugin's picker of threads, "Switch to the main branch" as an agent's description of a command) are no such label. While the palette highlights a search, bb splits the label into pieces and it stays English |
| `tool-row`: the label a provider builds from a tool's name, the first piece of the tool's row in a thread's timeline (#358, thread-detail `Bf`, a text), and the row's `title` where it is that label (with bb's duration after it); bb harness's label of a file read on a machine before the path (#273) | "Running {name}", "Ran {name}"; "Reading on {name}", "Read on {name}" | the tool's name (bb harness's: the machine's), read from the label itself, in a row whose second piece is the provider's title of the call, or that holds the label alone with one of the icons bb's providers give such a tool (`Toolbox`, Codex's collab tools' `UserRound`, ACP's kinds of tool but `Terminal`). A label an exact entry knows keeps it ("Ran tool", "Running command"). The same "Running <tool>" titles the approval card of the tool's call without a reason (#379, thread-detail `Cm`: its `h3`, text and `title`) and the prompt beside that card in a parent's panel of its child (`Fm`): read there where it names the tool the card's ask names ("Tool: <tool>", or the tool alone in the headline's place), and the same prompt beside the child's title without its card (the child threads card's list and its folded toggle, #384) once that card showed it so. A command's description in a command's row ("Running tests", `Terminal`), a Codex agent's reasoning heading, a provider's reason that reads so and the same words anywhere else are no such label; "Ran {name}" is also an ordinary template elsewhere, as before |
| `notice-row`: the title of a warning's or an error's row in a thread's timeline (#380, thread-detail `Ap`, told by the row's id: `<thread>:op:warning:<seq>`, `…:op:deprecation:<seq>`, `…:error:<seq>`), and the row's `title`, bb's status "error" after it; the title of a diagnostic event's row (#385, `…:op:provider-unhandled:<seq>`, `…:op:provider-environment:<seq>`); an error's body, its detail whole (#385, the `pre` of thread-detail `QU`); a warning's and an operation's body (#394), and a line of a thread's setup body (#418), by entries that read only there | "Model fallback: {name} → {name2}", "Reconnecting... {name}/{name2}", "{name} was denied automatically", "MCP server \"{name}\" needs you to sign in again", "{name} was not shown to the model", "The agent did not apply {name}", "{name} could not restore the previous session; …", "Prompt blocked by a UserPromptSubmit hook: {name}", "Failed to leave Plan mode: {name}"; the host daemon's "Provider \"{name}\" exited unexpectedly with code {name2}" (also "with signal {name2}", "with unknown status"), "The provider failed to start the turn after its request timed out: {name}", "The provider accepted a turn but did not start it within {name}s. …"; ACP's "ACP agent \"{name}\" exited unexpectedly" (with " (code {name2})", ": {name2}" or both), "Model \"{name}\" has no {name2} reasoning variant; …", "Reasoning level \"{name}\" is not supported by this ACP agent's launch flag; …", "Cannot read {name}.mcp.json: {name2}", "Ignored {name}.mcp.json: {name2}", "Skipped MCP server \"{name}\" from {name2}: …" (five reasons, one with `{name3}`); the server's "The provider did not start the turn within {name} minutes, …", "The server is moving to {name}, …"; bb harness's "Model {name} is not available", "The run ended without an answer ({name})", "The agent's storage failed and could not be reopened: {name}", "The host stopped while …, on attempt {name}", "The generation was interrupted … in its {name} phase", "Model response ended with stop reason {name}"; Claude Code's "Claude Code result failed: {name}", "Claude Code API retry {name}/{name2} after {name3}ms: {name4}"; a diagnostic row's "Unhandled {name} event"; in a warning's body (#394) ACP's "Stop reason: {name}", Codex's "Run codex mcp login {name} on the machine running this thread, then send a message.", Claude Code's "Switched from {name} to {name2}.", the provider plugins' "bb answered the agent with {name} because …" (four causes, also "with an error"), bb harness's "A message shows the model at most {name} pictures.", "{name} cannot see pictures. …", "It is {name}; the most a picture can be is {name2}." (also with ". The model was told of it as a file."), "bb could not read it: {name}"; in an operation's body (#394) the server's "Updated environment directory to {name}", "{name}. The agent can't use this until it exists." (and "… until they exist."), the watchdog's "No provider activity for {name}s after {name2}"; on a line of a thread's setup body (#418) the server's and the host daemon's "Using folder: {name}", "Using branch: {name}" (also with " ({name2})"), the Worktree plugin's "Using a warm worktree at {name} ({name2})" (also "… at the last fetched …; it may be out of date"), "Moved the warm worktree from {name} to {name2}; setup runs again" (also "… of {name} from {name2} to {name3}; its setup runs again"), "Skipped {name}: it is no longer one of this project's folders", "Fetching {name}", "Fetched {name}", "Using the last fetched {name} ({name2}); it may be out of date", "Copied {name} file(s) from .worktreeinclude", "Worktree at {name}", "Created branch {name}", the Modal plugin's image ("Building the {name} Modal image (first launch)…", "Preparing …", "Using …") and the project checkout's branch ("Waiting to create branch {name}", "Switching to branch {name}", "Already on branch {name}", eight in all) | the provider's values (models, a tool, a server, a file, a hook's reason, a provider's id, an exit code, an agent's command line, its stderr, a folder), read from the message itself: an entry holds only where its words split the message one way ("Model fallback: a → b → c" stays English), a reconnect's only around digits; `.mcp.json` is part of ACP's words, so `{name}` is the folder with its separator; where bb writes a number (an exit code, seconds, minutes, an attempt, a retry's counts), only digits read there (a sign only in an exit code), bb harness's model only as "<provider>/<model>", and an ACP agent's command line ends at bb's words after it, so a message nested in its stderr stays the stderr's. In a body's entries (#394) an answer's value is only the plugins' own for that cause (Claude Code's and Codex's `"cancel"` where bb stopped waiting for the answer or could not read it, Pi's `"cancelled"`), a picture's size only as bb harness writes a size too large ("4.2 MB"), the event after the watchdog's seconds bb's event type, a cause after "bb answered the agent … because …:" as it comes (Codex's holds lines), but one of bb's own causes there (#410: the plugins' fixed causes, a few around a field's name, a mode, a count, a method or a question's id; name-hints.ts `SENTENCE_CAUSES`) in the language's words, read only by the causes of that sentence, its answer and its kind of cause, and never as a message of its own, and every other value one line, so a configuration warning's summary and details (two lines) is none; a body's message that two entries read (each putting the other's words in its value: a path that ends in "… The agent can't use this until it exists.") stays as written. On a line of a setup body (#418) a branch has no whitespace (git allows none), and one the Worktree plugin fetches is a remote's ("origin/main"), so "Fetching dependencies…" of the output is none; a commit is bb's seven hex digits (git's own abbreviation, four or more, after "the last fetched"), a count digits, any other value one line. An entry reads the messages of its own row only: a warning's, an error's (its body too) or a diagnostic event's; a warning's and an operation's body and a setup body's line read their own entries only, and those read nowhere else. An exact entry of the whole message comes first ("A picture was not shown to the model"). No other template reads such a row: the provider's own message stays as written |

The name goes into the translation byte for byte: a thread titled "Notes
section actions" or "Fix (unsubmitted draft)" keeps its whole title, also
one of 200 characters or over two lines, and a project named "QA section"
gets «Действия с разделом «QA section»». A hint that is not an entry with
the name its place shows stays English. An entry of the user dictionary for
the whole hint ("Open Studio", "Open settings" over a thread titled
"settings") wins over the place's entries, as over any label, also in the
places where every hint holds the name and on a group's tooltip and touch
sheet (#191). When bb puts the title back after
a rename is given up, the link is looked at again; when anything changes
in a row, a card or a page header of these places (an account, a
connection, an automation, a skill, a project, a plugin, a machine's
token), or in the heading
of "More from this author", its hints are read again, whichever bb changed
first, and a machine's touch sheet is titled again when its group's name
or open menu button changes or comes. A tooltip (Radix's, in
its portal) that repeats the `aria-label` of the button it belongs to
(the button names the tooltip in `aria-describedby` while it is open)
reads as that button's translation. Outside these places the entries never
match, so a menu button "Acme actions" anywhere else stays as it was, also
one bb moves there from a group's header. In the places of a machine's token, a checkout, an
account, a connection, a skill, an automation, a CSV table, a marketplace, a provider's notice, a terminal and
the warm worktrees every hint the plugin reads there holds the name, so one that no
entry gives with the name the place shows (bb wrote another name into it)
stays English. Left English on purpose (#195): a file's path in the git
panel and the thread info ("Open <path>": the row shows only the file's
base name, the hint the whole path), the tooltip of a timeline row from or
to another thread (`title="Sent to <thread>"`, "Message from <thread>": one
string around the thread's name, while the row itself is a
[sentence](#sentences-split-into-pieces) with the name as its slot). The
tooltip of bb's system message about a thread, a tool or a directory
(`title="<thread> finished"`, "Delivered <tool> result", "Continued in
<path>", #403) says what the row shows, the name as written, as every
timeline row's tooltip whose pieces it holds whole does (#451, see
[Words of an agent or its provider](#words-of-an-agent-or-its-provider)).
On a phone a menu opens in a drawer whose title (for screen readers)
repeats its button's hint: "Workflows actions" on a plugin's page,
"<machine> actions" in Settings → Machines. Where no group's sheet reads
it, the title says what the page's one open menu button
(`button[aria-haspopup="menu"][aria-expanded="true"]`) says, when that
button's hint as bb wrote it is the title, before any exact entry (a
machine named "Pinned" is no "Pinned actions" of bb's): the button's
place gives the name as written, and a button that stays English leaves
the title English. Without such a button bb's own title reads its exact
entry. The title is read again when a menu's button opens, closes, comes
or goes while a drawer is open, or its hint changes (#451). The hint of the focusable wrapper bb puts
around an automation's switch it turned off with a reason ("Disable
<name>. Already ran. Edit to reschedule.") is the switch's entry with
bb's reason as its `{label}` ("Disable {name}. {label}", #208; ja and zh
join the two with 「。」). The project menu "<project> actions" of bb's
app header is not rendered by bb 0.52: only the archived views show it,
and bb sends those to Settings → Archived.

Some of bb's labels wrap one free value in a few common words: "Install
<plugin>?", "Behind <branch>", "<machine> is paused". An ordinary template
would also read a person's or an agent's words of the same frame where bb
shows them unprotected ("Behind schedule", "Install the linter?"), so these
are read only in their places, by one table of place and shape (#375,
`LABEL_PLACES` in `src/name-hints.ts`, one reader for all,
`Translator.labelPlace`). A row says which element bb writes the label in,
which of bb's own words beside it tell the place (`told`, read as bb's
English, `{name}` there the label's own value; several must all stand
there), and what the value may be
(a line, a version, a date, an id of one word, a count, a release of bb
(a version or a commit), a time without the year; one kind for each value
where a label holds two). What holds the label is a text, a hint, or the
text of a tooltip read in the place of its trigger (the composer's send
button, wrapped while disabled; a list's folded search button); a tooltip
that repeats its trigger's hint reads as the hint does. The value is read
from the label by one shape's words, one way, and kept as written (or, for
a catalog shelf's own label, as its heading shows it); a label two shapes
of a row read ("A is not running: B is incompatible") stays English. In its place a label reads the
user's own entry for the whole label first (#191), then the place's entry,
else it stays English: no other entry reads it there, an exact one neither
(a machine named "Machine" keeps its name in «Машина «Machine»
приостановлена», not bb's own "Machine is paused"). Only where bb writes a
value of its own there (the titles of its built-in composer and thread
list, `own`) does the label read its exact entry ("Composer crashed"). The label is read again
when the words that tell its place come, change or go, whichever bb wrote
first, and so is one whose neighbours no longer make it the place's (a
description whose title went, a button no longer the footer's last); a
hint and an open tooltip too. The places (bb 0.52):

| Place | Labels | Where, and what tells it |
| --- | --- | --- |
| `plugin-install` | "Install {name}?", "Install {name}" | the Plugins page, the dialog that installs a third-party plugin: its title (`[role="dialog"] h2`), told by bb's description right after it ("Install this <publisher> plugin from its listed npm package.", "… source repository."); its button, the last of the footer, told by the same description and by the title with the same plugin. The name as its author wrote it; the button's words are short, the footer does not wrap (the catalog's longest name, "Addy Osmani agent skills for bb", leaves English 44 px) |
| `bundled-plugin-install` | "Install {name}?", "Install {name}" | the same dialog of a plugin bb bundles, told by "Install this plugin, bundled with BB.": the name as its row on the Plugins page shows it, the glossary's plugin name (its exact entry) in quotes |
| `plugin-update` | "Currently {name}", "Failed on {name}.", "Update to {name}" | the dialog that updates a plugin: the version it runs (a version only), told by the title "Update <plugin> to <version>?"; the day an update failed (a date with the year's four digits, of any script), told by bb's title "Update failed"; each the description right after the title, not the plugin's technical details below it; a plugin's update badge (the round button with bb's `Download` icon: its `aria-label` and the tooltip that repeats it, a version only) |
| `ai-service` | "Currently using {name}." | Settings → AI services, the description of bb's "Automatic", the menu's first item, told by its title |
| `provider-setup` | "{name} needs configuration", "{name} needs setting up." | the composer's notice of a machine provider whose plugin needs configuration (root-compose `fo`, the markup of `provider-notice`): its title and the section's `aria-label`, told by the button "Configure <provider>" with the same provider; the description bb writes when the plugin gives none, told by the title |
| `machine-setup` | "Set up on {name}…" | the composer's machine picker, the option `[role="option"][data-value^="setup:"]`, told by its group's heading, the machine ("Studio", "On Studio") |
| `worktree-paused` | "{name} is paused" | the Git plugin's Diff tab of a worktree on a paused machine (`[data-bb-plugin="bb--git"] [role="status"]`), told by bb's sentence after it, "bb reads this worktree's changes once the machine is resumed." |
| `pull-request-status` | "Behind {name}", "Conflicts with {name}" | GitHub PR Status (`[data-bb-plugin="bb--github-pr-status"]`): a pull request's status in the list (`[data-pull-request-status]`) and its next step in the composer's chip and the thread's card (`ct`), the base branch |
| `plugin-schedule` | "Next {name}" | a plugin's page, a schedule's detail (the date) in a row whose glyph is bb's clock or check: bb shows the last run's error there instead, with its `CircleX`, exactly while that run failed |
| `cookie-import` | "Checking {name}…", "Importing from {name}…", "Import from {name}" | the desktop app's dialog that imports a browser's cookies: its title after the browser's icon, each told by bb's description of its step right after it |
| `server-move` | "Sending data to {name}", "Starting the server on {name}…", "Reconnecting to {name}…", "Opening the server at {name}…" | the server's move to another machine: the step that sends the data (`li[data-step="transfer"]`); the overlay's title (`[data-server-move-overlay] h2`), told by bb's sentence under it with the same machine; the sentence under bb's "Server moved to <machine>", the new address |
| `task-prefix` | "Already used by {name}." | Tasks, the dialog that creates a project: the hint under the invalid prefix field, told by the dialog's title "New project" and the field's label "Prefix" |
| `renderer-choice` | "{name} code blocks", "{name} plugin. {name2}" | Settings → Markdown, the plugins that draw code blocks: a choice's label (the languages), told by the card's description; a plugin's description in the choice's menu (its id, one word, then its own description), in a menu whose first item is bb's "Automatic" ("Chooses …") or "Not chosen" |
| `plugin-crash` | "{name} crashed", "{name} stopped working." | a plugin's composer or thread list that crashed: the toast's title, told by bb's description in it ("The <plugin> plugin's composer stopped working."), and the placeholder bb draws instead (`[data-composer-placeholder="crashed"]`, `[data-thread-list-placeholder="crashed"]`). The registration's title as written; bb's own composer and thread list keep their exact entries |
| `provider-cli-job` | "{name} install failed", "{name} update failed", "{name} install log", "{name} update log" | a provider CLI's install or update that failed: the toast's title, told by its action "View log"; the title of the dialog with the log (`pre`) |
| `attachment` | "Remove {name}" | the composer's attachment chips (composer `hd`): the `aria-label` of the button that removes an image (`button.group/attachment-remove-image`, beside the image's own button) or a file (`button.group/attachment-remove-file`, in the file's chip), the attachment's name; the button's own class tells the place, which no other element of bb has. bb's other "Remove <name>" labels ("Remove the title", …) are no attachment's |
| `tasks` | "Parent of {name}", "Rename folder {name}", "Delete folder {name}", "Edit label {name}", "Delete label {name}", "Edit preset {name}", "Delete preset {name}", "Detach {name}", "Notify {name}", "View {name}", "Retry upload of {name}", "Remove {name}", "Open {name}: {name2}", "Open {name} in Tasks" | Tasks (`[data-bb-plugin="tasks"]`): a folder's, a label's and a preset's buttons, the preset's button in the panel's list, a thread's Detach button, an upload's Retry and Remove, a task's file's and image's Remove (#445), each told by the name its row, chip or tile shows; the comment box's notify switch, an image's button; a task's row, told by its key and title; the task tab's button around the key (one word) |
| `attachment-size` | "{name} · {name2} KB", "{name} · {name2} MB" | Tasks: the `title` of a comment's file (`QB`), told by the name and the size it shows, and of a task's image (`Ty`), told by the name its tile shows on hover (#445); the name as written, the size (digits, one decimal for megabytes) in the words of the language's "{n} KB" and "{n} MB". A file under a kilobyte ("· 12 B") keeps the hint English, as bb's "12 B" stays |
| `provider-row` | "Actions for {name}" | Settings → Providers, a provider's menu, told by the name its row shows |
| `project-variable` | "Override {name}", "Value for {name}", "Value for variable {name}" | Settings → Projects: a global variable's override button (its saved key, one word); a variable's value field around what its name field holds, bb's "variable 2" while that field is empty |
| `project-machine` | "Set up on {name}" | a project's settings page, a machine's "Set up" button, told by the machine's link in its row |
| `machine-route` | "Add {name}", "Copy {name}" | the dialog that adds a machine: the local network's "Add" button, told by the route's name; an address's copy button, told by the address before it |
| `settings-button` | "Settings ({name})" | the sidebar's settings button (or its link in the list layout) with its shortcut, bb's or one a person recorded, kept as written |
| `plugin-page` | "View all {name}", "{name} screenshots", "Update {name} to {name2}" | the Plugins page: a catalog shelf's link, told by its heading (bb's own label, in the language's words); a plugin's screenshots (the carousel, and the lightbox's title before the screenshot, which only a plugin's loads without a referrer); its update button in the page's Details (a version or a commit) |
| `updates-failed` | "{name} failed" | Settings → Updates, a machine's status: the provider CLI that failed to update, or the count of several, in one wording ("Не удалось обновить: Codex", "… : 3") |
| `automation-next` | "Next {name}" | a thread's info panel, the automations section: an automation's next run, a time without the year, where only bb's words of its state stand |
| `plugin-crash` | "{name} ({name2}) stopped working." | a sidebar slot's plugin that crashed: the toast's description, told by bb's title ("Sidebar header plugin crashed", "Sidebar navigation plugin crashed"); the slot's title and the plugin's id |
| `bb-update` | "Update to {name} failed" | the toast of bb's update that failed, told by its action "Details" (a version, or a source checkout's commit) |
| `compose-blocked` | "Configure {name}", "Configure {name}." | the new thread's composer, the send button while a send is blocked: its hint and its tooltip, told by the environment picker showing that provider (`[data-promptbox-compact-label]` of the picker, not the project's); a provider's own reason stays as written |
| `diff-file` | "Viewed {name}", "Expand {name} diff", "Collapse {name} diff" | a file's header in a diff: the Git plugin's checkbox, told by bb's "Viewed" beside it; the GitHub plugin's toggle, told by the path after it |
| `plugin-warning` | "{name} is not running", "{name} is incompatible", the same with ": {name2}" | the sidebar's warning of a plugin that is not running: its link's hint, its text for screen readers and its tooltip; the plugin's name and its own detail as written |
| `thread-project` | "In project {name}" | the thread list's icon of a thread from another project, its hint and tooltip |
| `resource-search` | "Search: {name}" | a list's folded search button (`[data-resource-toolbar] form[role="search"]`): its tooltip, the query as typed |
| `open-in` | "Open in {name}" | a thread's header, the split button that opens its folder in an app (thread-detail `I$`): the tooltip over its main button (hint "Open folder in <app>"), told by its menu's button beside it; the app's name as written, as the menu's items say it (`menu-item`, #451) |
| `changed-file` | "Modified · {name}", "Added · {name}", "Deleted · {name}", "Renamed · {name}", "Copied · {name}", "Conflict · {name}", "Unknown · {name}" | a thread's changed files in the Git plugin's section of its info panel (git `Pi`, the plugin kit's row): the `title` of a file's button, bb's state in the words of its icon beside it (but "Copied", whose one key is also bb's copy toasts: ru «Скопирован», ja 「コピー済み」 in the title), the path whole and as written; the button's text, the file's name, stays a name (`FILE_NAME_SELECTOR`), and its `title` is read only where the row's icon names the state the `title` starts with; told by the state's icon (`role="img"`), which a commit's row, its subject as the `title`, has not (#457) |
| `plugin-form`, `mcp`, `harness`, `branch-picker`, `pdf-preview`, `acp-registry`, `storage`, `shared-ports` | "Clear {name}"; "{name} in this thread", "{name} on for agents", "{name} needs more access", "Add {name}?", "Change {name}?", "This project ({name})", "Project {name}", "Sent as the {name} header(s).", "Keys for {name}"; "Sign in to another {name} account", "Sign in to {name} again", "Add an API key for {name}", "Use an API key for {name}", "Actions for {name}", "New {name} account", "{name} API key", "Name of {name}"; "Use {name}"; "Rendering {name}"; "Runs {name}"; "Select {name}", "Actions for {name}"; "{name}, {name2} shared ports" | rarer plugins, each in its own markup: a plugin form's clear button (MCP gateway, Claude Code and Codex settings), told by the field's label; the MCP gateway's switches, its sign-in heading and its approval card (the title told by bb's button "Add" or "Apply", a project's row told by bb's detail, the headers told by bb's value of the row; a form of several keys); bb harness's sign-in buttons, a new account's heading (no meta after it) and its fields; the checkout picker's row for the branch typed; the PDF viewer's status; the ACP registry's command of an agent; a BB development instance's checkbox and menu, told by its thread or folder; bb connect's group of a machine's shared ports, told by its name and count |

A recent thread on a phone's home screen ("Open <title> — <status>") is
read by the `thread` place, its title from the link, the status in the
language's words where it is one of bb's own, a plugin's as written.
`renderer-choice` reads Settings → File openers' choices too (".{name}
files", the extensions after bb's dot; bb's own ".pdf files" by its exact
entry; "Files named <name>" by its template).

The button of the composer's notice of a machine provider that needs
configuration is "Configure " and the provider's name, two texts (#428):
the name is kept as written there, under the notice's title "<name> needs
configuration" ("Settings" is no «Настроить Настройки»); "Configure " is
translated like any label. A marketplace's line in Settings → Plugin
marketplaces, its count, " plugins ·" and its last refresh in texts of
their own, is a row (`rows.json`): «12 плагинов · Обновлено <date>».

Some of #375's shapes stay English on purpose
(`dict/source/templates-excluded.json`): bb's build and its commits ahead
(only a source checkout of bb shows them), the Modal plugin's size preset
in the composer (only ru and uk would write it otherwise), an environment
whose provider is not installed (one label of many places, the provider's
id), the phone app's version with its build number, the thread list's drag
chip of a group (a thread row's title), the MCP gateway's probe line of a
server and the Monaco editor's error of a stylesheet that did not load
(technical). Part 3: bb's toasts with no words of bb's beside them (a
machine suspended or resumed, the Docs plugin's note deleted, moved or
copied, a sidebar item's plugin switched off, a download that failed): bb's
one toaster holds every plugin's toasts, and a name on the page does not
tell whose a toast is. The MCP gateway's import card, a connection's
projects and the source of an import, its sign-in row in a thread; the
automations list's filter with projects and the skills list's with a
provider (a list's own options after bb's group labels); GitHub PR
Status's toast led
by a machine's name; bb harness's server labels; the Modal plugin's fields
of a named preset or image; storage retention's toast of space freed, led
by a path; the browser lightbox's screenshot of a page (an image's `alt`).
The inline-vis block's copy button ("Copy <file>") stands in a message's
protected Markdown, where no label is read; the dialog that adds a machine
reads the same shape. Settings → Updates' hints of a state and its action
("Failed · Retry <provider> on <machine>") are read piece by piece
(`update-action`, #437).

### Words of an agent or its provider

A thread that waits shows a card above its composer: the agent's question,
or an approval its provider asks for. The card's own labels are bb's; the
words in it are the agent's or the provider's, and an agent may well offer
"Yes", "Cancel" or "Red", which are keys of every dictionary. So, in every
language:

| Card (bb 0.52) | Stays as written | Translated | DOM anchor |
|---|---|---|---|
| the question card | the question (shown, and the hidden `legend` for screen readers), each option's label and description (with the description's `title` in a parent thread's compact card), the short label of each question's tab and its `title` (the question) | "Question", "{n} questions", "Optional", "Other…", "Type your own answer…", "Cancel", "Back", "Next", "Submit answer", "Submit", the fold buttons; a tab's label "Question {n}", which bb writes on the n-th tab when the agent gave none; the counter "1 of 3" beside the tabs, three text nodes, as one [row](#sentences-split-into-pieces) | `section[data-testid="user-question-banner"]`: `fieldset > legend`, `fieldset > div > div > button[aria-pressed]` (bb's "Other…" sits in the same list without a wrapper), `[data-question-tabs] button > span`, the `title` of `[data-question-tabs] button` |
| the approval card's title | the reason the provider gives ("Path is outside allowed working directories", a hook's own words), text and `title`, even one that reads like a label or a template of bb's ("Action: verify access") | bb's titles when there is no reason: "Do you want to run this command?", "Do you want to make these changes?", "Do you want to grant this permission?", and for an ACP agent's tool call the tool's label bb shows while it runs ("Running command"), also one its provider built from the name of the tool the card asks for ("Running mcp__notes", the `tool-row` name hints, #379); the hint "Click to collapse" of an unfolded title | `section[data-testid="approval-banner"] h3` and its button; a tool call's card holds `[data-testid="tool-use-ask"]` |
| the approval card's detail lines | the value after the label: an item id, a folder, a command, an action, a tool, exactly as bb wrote it, at any length and with its spaces | the label: "Item:", "Write root:", "Action:", "Command:", "Tool:"; a grant as a whole ("Session grant: Network access", "Permission: Read 2 paths") | `section[data-testid="approval-banner"] li` |
| a tool call's ask (an ACP agent's) | the headline (what the tool is to do, or the tool's name) and the tool after "Tool: " | "Tool:" | `[data-testid="tool-use-ask"] > div:first-child > span.font-mono`; the line `["Tool: ", NAME]` of `NAME_SENTENCES` |
| the plan card's title (bb 0.52, a plan mode's "Ready to code?") | the reason the provider gives, text and `title` | "Ready to code?" when there is none, "Plan review", the hint "Click to collapse" | `section[data-testid="plan-review-banner"] h3` and its button |
| a question's row in the timeline | the question after "Waiting for answer", "Delivering answer", "Answered" or "Asked"; after "Answered" the answer ("— Red, Blue"); so also in the row's `title` | the lead; "2 questions", which bb writes for several questions (a question that reads so after "Answered" without an answer, or after "Asked", reads as bb's); the row's `title`, which holds the row whole: it says what the row shows, the question as written (#451) | the pieces of `[data-timeline-row-id] span[title]`, read by bb's lead (`src/agent-words.ts`) |
| the timeline's other rows of an agent's work (#186) | the piece after bb's lead: the permission after "Permission granted for this session:" (and "…for this turn:", "Permission granted:", "Permission denied:", "Permission grant interrupted:"), the command after "Running" or "Ran", the tool after "Ran tool" or "Running tool:", a subagent's, a background command's or a workflow's task, a subagent's type after its task ("(Explore)") and the reason an interrupted permission gives ("(offline)"), the path after "Read", "Edited", "Failed to edit" (and "create", "delete", "rename") or "Interrupted while editing" (and "creating", "deleting", "renaming"), the queries after "Ran web search:", the address after "Fetched:", the plan's step after "Updated plan"; a file the agent changed, the one piece bb marks with the timeline's accent (`.text-timeline-accent`: "Permission denied: <file>", "Edited <file>", "Waiting for approval to edit <file>"), also one named like bb's "file changes"; the piece after a provider's label of a tool ("Read file", "Ran command"; `BB_TOOL_LABELS`, `BB_TOOL_DONE_LABELS`), also a search's ("Searched" "<title>" where bb reads no query); the third piece after "Waiting for approval" "to run" ("to use", "to edit"), "Waiting for permission" or "Delivering permission" "to use"; so also in the row's `title`, a search's query too | the lead and the label (Russian and German read "Read" there as a file the agent has read, a [context entry](#context-dependent-translations) of its own, and "Waiting for approval" "to edit" as a [row](#sentences-split-into-pieces) around the path); the row's `title`, where it holds the pieces whole (bb's duration after them, in parentheses): it says what the row shows, the agent's words as written, bb's spaces between the pieces as the row leaves them (#451; a `title` that holds more than the row shows, a path bb shortens, or with a status or a badge after the pieces, stays as written); what bb writes in that place itself: "file changes" after "Permission denied:" (without the accent), "web search" for a search without queries, "2/5 steps done", a provider's label of a tool in the background without a title, a duration ("3s", an empty timer in its first second), and bb's summary of several pieces of work, read whole with the count each verb starts with ("Ran" "2 commands", "Edited" "3 files, ran 1 tool"); a search's row ("Searched files" "for <query>", "matching …", "in …", "files"), which is a [row](#sentences-split-into-pieces) of its own | the pieces of `[data-timeline-row-id] span[title]`, read by bb's lead (`AGENT_PIECE_LEADS` in `src/agent-words.ts`), not by bb's emphasized style, which a summary's rows do not show |
| a timeline row of one piece (bb 0.52, #358) | the heading of the agent's reasoning while it runs (a Codex agent's "Running tests"), in its row and in the ongoing indicator below the timeline, with the `title`; the provider's title after a label built from the tool's name ("Ran mcp__notes" "<title>") and the path after bb harness's "Read on <machine>"; a command's description, read by no template (a row of an agent's work of one piece is read by exact entries only, see [Known limitations](#known-limitations)); in bb harness's rollup of its running turn (#378), the indicator's label and the latest step's title, read by no template either | bb's "Thinking…" (no heading yet), "Thought" (done) and "Working..."; a provider's labels of a tool, its own ("Read file") and the ones built from the tool's name ("Running mcp__notes", "Ran mcp__notes", the `tool-row` name hints), and bb harness's label of a file read on a machine ("Read on Studio", "Reading on Studio", the same name hints around the machine's name, #273); a bundle's verb alone ("Worked") and a plugin's form ("Asking a question") in a work summary's row; the row's `title` as its piece, bb's duration after it | a reasoning row by its icon (`[data-icon="AiBrain01"]`, `REASONING_TITLE_SELECTOR`), the indicator by its header (`ONGOING_TITLE_SELECTOR`), a row of an agent's work by a leading icon (`ICON_ROW_TITLE_SELECTOR`), a tool's by its glyph (`TOOL_ROW_TITLE_SELECTOR`), a work summary's by its id (`WORK_SUMMARY_ROW_ID`, a closed step's summary in bb's subtle tone keeps its templates) |
| a warning's or an error's row (bb 0.52, #380) | the provider's own message: a warning's summary (Codex's deprecation and config notices, an ACP agent's), an error's text (Claude Code's, Codex's, an ACP agent's, Pi's), read by no template, with the row's `title`; an error's body where it is the provider's (its stderr, a reconnect's cause, an error's text, #385) | bb's titles ("Model fallback: <model> → <model>", "Deprecation notice", "Configuration warning", "Warning", a provider error's category, "Provider error", "System error", the server's own errors, Codex's "Reconnecting... 2/5", the host daemon's "Provider \"<id>\" exited unexpectedly with code 1") and its provider plugins' ("Model refused the request", "<tool> was denied automatically", ACP's warnings about an agent's launch and the workspace's MCP servers), by exact entries and the `notice-row` name hints; the row's `title` as its piece, bb's status after it; an error's body read whole by bb's own details exactly as bb writes them ("Please retry the thread to continue.", the server's details of a thread start it lost, of a machine's preservation, Claude Code's details of a result that failed) and the error's `notice-row` entries (a title over 80 characters that bb moved there), never by another exact entry: a provider's detail there may read like a key ("Permission denied"), #385; a warning's body (`…:op:warning:<seq>`, #394) likewise by bb's provider plugins' own details exactly as they write them (ACP's stop notices, "The agent reported no error and sent nothing back. …", Claude Code's MCP sign-in and its refusal without the model's words, bb harness's compaction it skipped, bb's answer of an error without the person, why the provider's session was replaced: ACP's rebuilt sessions, Pi's lost session file) and by the body's own `notice-row` entries | the row's id (`NOTICE_ROW_ID`, `WARNING_ROW_ID`), drawn both ways bb draws a system row (`ROW_HEADER_TITLE_SELECTOR`); the body's `pre` (`ROW_DETAIL_SELECTOR`), the one `pre` read: any other, a deprecation's body too (the provider's summary and details), stays protected |
| a diagnostic event's or a generic operation's row (bb 0.52, #385) | words of no entry there, read by no template (an operation's "<Operation> <status>" built from a raw name bb has no entry for) | a diagnostic row's "Unhandled <provider> event" (the `notice-row` name hints, the provider's name as written) and "Provider environment resolved"; an operation's titles ("Folders missing on this machine", "Environment directory update completed", "Context cleared", "Ownership change completed", "Operation interrupted", "Provider turn stopped responding") by exact entries only; the row's `title` as its piece, bb's status after it; an operation's body (#394, a parent change's too) by the server's details exactly as it writes them (the context clear's "New prompts won’t include messages above. …", a parent change's "Thread assigned to parent", "Thread released from parent", "Thread transferred to new parent") and the body's own `notice-row` entries (the environment directory, the folders missing on a machine, and the watchdog's detail, which bb 0.52 shows only in a timeline from before its watchdog was removed) | the row's id (`DIAGNOSTIC_ROW_ID`: `…:op:provider-unhandled:<seq>`, `…:op:provider-environment:<seq>`; `OPERATION_ROW_ID`: `…:op:operation:<seq>`, `…:op:provider-turn-watchdog:<seq>`), no icon; a parent change's row (an icon, three pieces) as before |
| a thread's setup row (bb 0.52, #418) | the setup's output (the setup script's, git's, a clone's), a machine provider's reason to wait, the values in bb's steps (a path, a branch, a commit, an image's name), bb's duration after a step ("(12s)") and a folder's label before one ("api: ") | its title ("Provisioning thread", "Provisioned thread", …) by exact entries as before; in its body, one line at a time, bb's steps: the server's ("Preparing environment", "Preparing Worktree…", "Creating Modal Sandbox…", "Environment setup failed", "Setting up project on machine", "Provisioned thread (15s)"), the host daemon's ("Running .bb-env-setup.sh", ".bb-env-setup.sh finished (12s)"), the built-in environment and machine providers' (the Worktree plugin's, the Modal plugin's, the project checkout's, bb's enrolled machine's) by exact entries of that body (translator.ts `SETUP_STEPS`), their steps around a value by the body's own `notice-row` entries; a duration only after the steps bb writes one for (`SETUP_TIMED_STEPS`), a folder's label only before the steps bb labels (`SETUP_LABELLED_STEPS`: the daemon's folder hooks, the Worktree plugin's steps of a folder's worktree and branch; "Worktree at <path>" only so), and a line read both whole and after a label stays as written | the row's id (`SETUP_ROW_ID`: `…:op:thread-provisioning:<seq>`), its body's `pre` (`ROW_DETAIL_SELECTOR`), the line as bb joined it (server `buildTimelineOperationDetail`) |
| a child thread's card in its parent | the prompt after the child's title: the question (also one that reads like bb's prompt, where the card's `legend` asks it), the reason, the command, the tool | bb's prompt for a card without one: "User answer requested" beside a question card, "Plan ready for review" beside a plan, "File changes pending approval" or "Permission request" beside detail lines, a running tool's label beside a tool call, also one built from the name of the tool the card asks for (#379); a plugin's card keeps its title translated as before, but a plugin's request for an agent's question (#359, the title its shell keeps); a plugin's request sits in bb's wrapper `div[data-testid="plugin-request-banner"]` inside the box; with several children waiting, the counter "1 of 3" between "Previous question" and "Next question" and the screen readers' "Question 2 of 3" | `div:has(> div > section[data-presentation="inline"]) > div:first-child > p > a + span:last-child`, told by the card next to it |
| the answer field's hint ("<short label> answer") | the question's short label: the hint is translated by the answer field's name hint (`answer-field`, #353) around the label kept whole, even where "<label> answer" is a label of bb's ("Submit answer") | bb's own "Question 2" on the second question ("Question {n} answer") | the question card's `textarea` |
| a queued message (bb 0.52, #353) | the message in its row, with its cell's `title`; the queue's rows while its list loads; in the row, a failed turn's reason; in a retry's status (in the row and above the queue) the failed turn's reason, the plugin's name and its reason (#390); in a system notice the thread's title, the tool's name or the path (#389); the sending thread's mention | the hints of the row's buttons, the sender's "From <sender>" (a name hint, `queued-sender`), the queue's header; in the row, bb's status of the message as the header reads it (#352): the wait ("Scheduled for Tomorrow 17:30", "Waiting for <machine> to be ready", "Held by <plugin> · <reason>"), a retry's cell ("Resume after bb restarted") and "Sending…", "Editing…", "Deleting…"; by their place only (#389, #390): a system notice's text and its `title` (`queued-notice`, its kind told by its icon), the sender's "From" (a context entry of the markup `queued-sender`, the hint's words) and bb's "Agent", the countdown after a scheduled send and bb's words of a retry's status (`queued-wait`, in the row and above the queue) | `[data-queued-message-row] div[title].overflow-hidden.text-foreground` but a system notice's; `section > header + div[aria-busy="true"] > div > span.truncate` (`QUEUED_MESSAGE_SELECTOR`); bb's words in the row (`queuedPlace` in `src/queued-status.ts`): the `truncate` span of `[data-queued-message-wait]` without `data-queued-message-failed` (a retry's, in a row with a retry's cell, read by `readRetryStatus`, unless the wait shows `AlertCircle`, a superseded message), its `tabular-nums` countdown, a retry's `span[title]` in a cell without one, the `truncate` span of `[data-queued-message-processing]`, of `[data-queued-message-system-notice]` and the spans of `[data-queued-message-sender]` but a mention; above the queue a wait's countdown, and its status where bb's retry icon `RotateCcw` and a retry's shape tell one |
| the background work's card (bb 0.52, #353) | a task's description in the card's single row, beside the toggle's count and in its list, with its `title`; a script's call after "Waiting for" and its last notice after "Said"; the description where the card's hints hold it ("Stop background command: <description>"), read whole | "Running background command:", the count, "Stop", "Said", "Waiting for", "Nothing printed yet", "Model: <id>" | `div.min-h-8.cursor-default > span.flex-1 > span.truncate[title]`, `#thread-background-commands-card-toggle span[title]`, `#thread-background-commands-card-body` (`BACKGROUND_TASK_SELECTOR`); the output is a `pre` |
| the thread's outline, the to-do list, the plan, a question's history (bb 0.52, #353) | each message's preview in the outline and the title of the thread that sent one (read whole in its `title` "Thread: <title>"); a to-do item and a plan's step with its `title`, the plan's explanation; Plan mode's prompt with its `title`; an answered question as the agent asked it and the answer | "Agent messages", "Your messages", the to-do card's count, "No prompt text.", "No answer" | `[data-thread-toc] li span.line-clamp-2`, `#thread-todo-card-body li > span[title]`, `li[data-plan-step-status] > span[title]`, the `p` before `ul[data-testid="plan-steps-body"]`, the plan card's `p.whitespace-pre-wrap[title]`, `div.space-y-3.leading-snug` (`THREAD_WORDS_SELECTOR`) |
| a child's question in the child threads card (bb 0.52, #353) | the prompt after the child's title in the card's toggle and in the child's row, text and `title` | bb's own prompts there ("User answer requested", "Plan ready for review", a running tool's label); a tool's "Running <tool>" once a card of the same child in its parent's panel showed that prompt to be the tool's label (#384, the `tool-row` name hints): the child's row by its id (`button[data-child-question-row]`), the folded toggle by the one row of the list bb keeps in the card's body once unfolded with the same title and prompt | `span.items-baseline > span.whitespace-pre + span[title].flex-1` |
| a plugin's question form (bb 0.52, #359: ask-user-question, Codex's question, a Pi extension's choice) | what the question card keeps (the plugins bring bb's own form: the question, the options, the tabs and their `title`, the short label in the answer field's hint); the request's title in its shell (the section's and the toggle's `aria-label`, the title in its header with its `title`): one question's short label or title as the agent wrote it, a Pi extension's title; a Pi extension's request that is no choice: its title, its message, its field's placeholder | what the question card translates; the plugin's own "{n} questions" for two or more questions (ask-user-question, Codex), while the form shows as many tabs or has not loaded yet (read again when it comes); Codex's own "Question {n}" on the n-th tab and in its answer field (ask-user-question's short label is the agent's header, also one that reads "Question 2"); "Hide details", "Requested by …", "Yes", "No"; beside the request in a parent's panel of its child, the request's title stays as the shell keeps it | `[data-testid="plugin-request-banner"] [data-question-form]` (`PLUGIN_QUESTION_FORM_SELECTOR`); the shell `section[data-testid="plugin-interaction-shell"]` of the three plugins' `data-request-kind`, its header's first button, a Pi request's `form > p` and its field (`QUESTION_REQUEST_WORDS_SELECTOR`) |
| a workflow's card above the composer, the workflows plugin's panel of a run (bb 0.52, #359) | the workflow's name (or its description) in the card's toggle, with its `title`; the name and the description at the top of the plugin's panel, and the panel's tab the plugin titles with the name; the name where the card's hints hold it ("Workflow: <name>", "Collapse workflow <name>", "Workflow controls: <name>", "Open workflow <name> in side panel"), read whole | "2/5 agents" (thread-detail's card writes it as one text; the plugin's own card in four texts, read as one [row](#sentences-split-into-pieces), #366), the time, "{n} workflows running. Show all", "Collapse {n} workflows", "Phases", "Run details", "Stop workflow"; "Workflow run", the plugin's title of a run's tab | the toggle's name after bb's `Workflow` icon, `[data-detail-scroll-area="workflow-panel"]`'s `h2` and `p`, the select button of a tab with the plugin's `Workflow` icon at a panel tab's size (`max-md:pointer-coarse:size-5`; the plugin's own page in a tab, "Workflows", has it at `size-3.5` and stays translated) (`WORKFLOW_NAME_SELECTOR`); a workflow's card in a message (`::workflow-preview`) is the message's |
| a workflow's progress: its card above the composer, its row in the timeline, the workflows plugin's card and panel of a run (bb 0.52, #364) | each phase's title, each agent's label with its `title` and a failed agent's error after "— ", the run's error below the phases; the run's summary (or its error) where bb has no progress of it to show, in the card's body and the row's details | a phase's count ("2/5", "not started"), an agent's time and its line of metadata; the plugin's own "Other work", the phase it gathers a run's calls of no phase in, always its last and never without agents (a phase so named without agents or before another is the author's, read again when bb adds a phase after it; thread-detail's progress, a provider's workflow, has none of bb's); the plugin's panel's line under the name, its count of agents, the time and "elapsed" or "total" ("2/5 agents · 1m 34s elapsed", text nodes read as one [row](#sentences-split-into-pieces), the time a fixed slot, #366), and for a run without agents "elapsed" or "total" after the time by a [context entry](#context-dependent-translations) of that line (`markup: workflow-run-time`; a row of the time and the word alone would read any value before such a word, a GitHub login "@elapsed" too) | the column of the progress (thread-detail `HV`, the plugin's `se`) by its place and classes: in the content wrapper of thread-detail's `base` or `delegation` scroll area, or straight in the plugin's `base` area or under its panel's "Phases" (`div.-mx-2`), `flex-col` with `gap-1.5` where phases fold, `gap-1 py-1` where they do not; a phase's title is its `font-medium` span, an agent's label and error the `truncate` spans of its row, the run's error the `text-destructive/80` `div` after the groups; the summary the `div.px-2.py-1.text-muted-foreground` in the region of a card whose toggle holds bb's `Workflow` icon, or in a timeline row's `div.space-y-2` (`WORKFLOW_PROGRESS_WORDS_SELECTOR`) |
| Codex's goal above the composer (bb 0.52, #359) | the goal's objective | "Goal", the goal's status, "Clear Goal", the time and tokens it used; "No goal objective." for a goal without one | the first `p.whitespace-pre-wrap` without a `title` in the card's body (`GOAL_OBJECTIVE_SELECTOR`) |

The question, its options and its tabs are user content like
[names you gave](#names-you-gave): never translated, a label of ours that bb
moves there gets its English back, and the [live check](docs/RELEASE.md)
does not count them. Neither does it count the words of its own agents'
questions, reasons, commands and tools where bb repeats them on their
threads' screens (the timeline's rows, the approval and plan cards' titles,
a child thread's prompt, the tool's line of a tool call's ask): they are
not bb's strings, and an agent asked in Russian answers in Russian.

The other places of an agent's words are told by bb's words next to them,
read exactly as bb 0.52 writes them (`src/agent-words.ts`): a timeline row
by its lead (a command that reads like bb's summary, "2 commands" after
"Ran", is taken for bb's; a link to a thread, as in "<thread> assigned to
<parent>", is never a lead, whatever the thread is called; a row of one
piece by its icon, #358), a child thread's prompt by the kind of the card beside it, the
plan card's title by bb's "Ready to code?". A translation of ours that bb
moves there, or that a piece took before bb wrote the lead or the card
next to it, gets its English back.

The approval card's title is told apart by its text and the card's body:
only bb's own title of that kind of card, exactly as bb 0.52 writes it, is
translated (`src/translate.ts`, `src/approval-card.ts`): "Do you want to run
this command?" over a command's preview, "Do you want to make these
changes?" or "Do you want to grant this permission?" over detail lines, any
of the three on a card without a body, and a running tool's label
(`BB_TOOL_LABELS`, from the snapshot of bb's strings) over a tool call's
ask. Anything else there is the provider's and gets its English back if a
translation of ours lands there. A reason that equals bb's title of the
same kind of card reads as that title.

A detail line is translated by its label only (`src/approval-card.ts`): the
translation of `<label>: {name}` with the value copied from the line as bb
wrote it, past the length of a template's name, so no other template ever
reads it: "Action: Read /tmp/Team section actions" is an action, not the
actions of a section "Action: Read /tmp/Team". A grant line is translated
by its exact entry or a template of its own label, and a line of no known
label (a command's folder) stays as it is. An exact entry for a whole line
of a known label comes first, so [your own entry](#your-own-translations)
that keeps a line English holds there too. A line that bb moves out of the
card is translated like any label again.

### A plugin's overview

A plugin's page (`…/plugins/<id>`, "Plugin details") shows the plugin's
description, then bb's heading "Overview" and the `overview` of its
listing: Markdown that bb renders with headings, lists, bold runs, links
and inline code (a built-in plugin's from bb's own catalog, any other
plugin's from its marketplace). It is the author's prose, English as the
listing writes it, and it stays so in every language, as a whole. bb's
strings do not carry it, and exact keys cannot translate it: bb renders a
paragraph as a text node per run ("A ", "Workflow run", " panel that
lists…"), so a run that happens to be a key or a template of bb's, a menu
item in bold, a setting's name, the ", and " between two commands, would
be swapped into an English sentence ("A **Запуск воркфлоу** panel"). The
description above it and the heading are translated, and the [live
check](docs/RELEASE.md) does not count the overview.

One word in there is the renderer's own: the heading "Footnotes" that bb's
Markdown renderer writes over a listing's footnotes. bb renders it with
the markup of an author's `## Footnotes`, so it stays English too (no
overview of bb 0.52.0's built-in plugins has footnotes).

### A skill's description in the registry

The skills registry (Skills → Browse, `/extensions/skills`) lists the
catalog of skills.sh. A card's description is the summary skills.sh
lists for the skill: the `description` its author wrote into the
skill's SKILL.md, fetched while bb runs. bb's strings do not carry it,
it changes whenever the author edits the skill, and the agent reads the
same words to choose the skill ("…mentions any 'grill' trigger
phrases"). So it stays English as written, as a whole, like [a
plugin's overview](#a-plugins-overview), also where it reads like a
label or a template of bb's ("Settings", "Open Quill in editor"). bb's
own words on the card stay translated: the byline "by <source>", the
counts' hints ("1.2K installs"), the hints of the button over the card
and of the fork button. A registry skill's page shows no such summary:
its SKILL.md is rendered Markdown, which stays as written anyway. The
[live check](docs/RELEASE.md) does not count the descriptions, so the
coverage of `extensions_skills` does not depend on what skills.sh lists
that day.

### A third-party plugin's description

A plugin that neither comes with bb nor is listed by bb's own marketplace
is a third party's (see [Third-party plugin names](#third-party-plugin-names)),
and so is its description: its author's words, fetched from the
marketplace while bb runs, rewritten whenever the author releases a new
version. The dictionaries hold none of them, in any language: it shows as
written on the plugin's card in the catalog and among the installed
plugins, in "More from this author", on its page and in its settings.

A dictionary may still read such a description in part: a template of
bb's ("Sign in to {name}" reads "Sign in to bb with your authentik
account." as «Войти в bb with your authentik account.»), or an entry of
the text without its trailing mark. The server finds the third-party
descriptions a language would read so, from the same catalog that gives
the plugin names, and sends them to the window with the names; there such
a text stays as written wherever it is a whole text or hint. bb's markup
does not tell a third party's card from one of bb's own plugins (the same
card, row and page), but the catalog does, and a whole sentence of an
author's is no label of bb's. Two kinds of descriptions stay translated,
because a dictionary holds them whole: one of bb's own strings (a third
party may copy the description of the bb plugin it builds on, as a copy of
bb's GitHub plugin does), and this plugin's own description. A
description that is one of bb's strings word for word ("Sign in to
Codex") is not sent either, so bb's own label of those words stays
translated. A description counts however short it is. Your own entry for
a description wins, as always.

The [live check](docs/RELEASE.md) reads the third-party descriptions from
its bb's catalog and does not count them, so the coverage of the plugin
screens does not depend on what the marketplace lists that day; a
dictionary entry for one of them is a problem of the run.

### Third-party plugin names

The marketplace lists plugins by other authors, and some are named with
plain words that bb also uses as labels: "Agents", "Files", or "Skills" next
to the Skills settings heading. Translating such a name renames somebody
else's product.

The server reads the names from the bb it runs in, through the Plugin SDK:
the installed plugins (`bb.sdk.plugins.list()`) and the marketplace catalog
(`bb.sdk.plugins.catalog.search()`). No outside service is asked. bb's own
plugins (built in, or listed in the `bb-official` marketplace) are not
third-party: their names are translated as the glossaries say. Every other
plugin is, this one included: "Interface Language" goes through the same
rules as any other community plugin, and no dictionary has an entry for it,
so it stays English everywhere. A name with a trailing tag ("Shadcn UI
[Example]") counts with and without the tag. Only names that some language
would translate are sent to the window, and the list applies to every
language at once, like a runtime `dict/exclude.json`.

**A name stays English only where bb shows it as the name of that plugin.**
Excluding the names everywhere would be simpler, but plugins are named
"Files", "Usage", "Skills", "Agents", "Plan", "Goal", "Terminals" or "Voice
Input", which are also bb's own settings headings, tabs and menu items, as a
plugin named "Fonts" would be. In the catalog of December 2026, 29
third-party names are labels some language translates; a global exclusion
would turn all of them English all over the interface, and any new plugin in
the catalog could untranslate one more. So a name stays English where,
up to eight levels above the label, bb names the plugin outright:

- a link to the plugin's page (`…/plugins/<id>`, also
  `…/plugins/<marketplace>%2F<id>`): the marketplace cards, the settings
  sidebar, the plugin lists;
- bb's row of an installed plugin (`data-testid="plugin-row-<id>"`), which
  keeps the name when a start error replaces the description;
- on the plugin's own page, while the address is `…/plugins/<id>`: the
  breadcrumb (`aria-current="page"`) and the right panel's tab of the
  plugin (the pressed or selected tab of a toolbar or tab list; a pressed
  filter elsewhere is no tab), and the [window title](#window-title)
  `<name> · Plugins`;

or where bb writes the name in a place of its own that says nothing else
about the plugin, at the very position bb gives it there (bb 0.52), the
element holding the name and nothing else:

- the install dialog: in a dialog, the row of a catalog entry's icon, its
  name and its id: the name where the id is the plugin's, and the id too
  where it reads the same as the name; not for a plugin bundled with bb,
  whose source under the row reads `builtin:…`;
- a notice about an install or an update: the description of a toast whose
  one title is one of bb's captions that stand next to nothing but a
  plugin's name (`PLUGIN_CAPTIONS` in `src/plugin-names.ts`: "Installing
  plugin…", "Plugin installed", "Plugin updated", …), and the same notice
  in the notification center: the second of the row's title, description
  and time, under such a caption;
- the banner over the plugins that are not running: the first text of a
  row (name, then condition) whose button is labelled "View details for
  <name>", under the banner's title ("1 plugin isn’t running", "2 plugins
  aren’t running");

or, failing that, in the nearest item that also shows the plugin's
description (16 characters or more): a marketplace card, the heading of the
plugin's page; as long as that item does not show the name a second time: a
heading over a grid of cards is not a card.

The install dialog, the notices and the banner name the plugin with no
link, row id, description or page around it: a notice is a title and the
bare name, the banner lists names with a fixed condition and a "View
details" button that is no link. So the rule reads bb's markup of exactly
these places (the toast's `app-toast-title` and `app-toast-description`,
the `notification-row`, the dialog role and the catalog entry's icon, the
button's label), and a caption or an id anywhere else says nothing about a
name: a notice about one plugin keeps no name English in the notice next to
it, a label next to the banner or another text of the same notice or row (a
time, a condition, another dialog's title over a branch named like the id)
is translated, and two plugins of the same name in the banner both keep
theirs. Should bb change one of these places, the name there is
translated until the rule follows; `docs/RELEASE.md` says what to check at
a release. The captions are bb's English strings; a test checks those
without a number against the strings of the current bb version, so a
renamed caption shows up at the next release. The banner's title for
several plugins ("{n} plugins aren’t running") is a template: the test
checks that bb's templates (`dict/source/bb-templates.jsonl`) still have
it in the banner's bundle (`ToolsView`).

Everywhere else the same word is translated like any other label. Your own
entries (the user dictionary) win over the exclusion, as they do over
`dict/exclude.json`, also an entry without the name's trailing mark ("Skills"
for a plugin "Skills!"). `bb i18n translate` says when a text is a plugin name
(a `plugin name:` line, `pluginName` in JSON).

The window reads the list when it loads and when it gets focus again. When
bb reports a change of the plugin set (an install, an update, a removal),
the server reads the names again and tells open windows over a realtime
channel; it also reads them again when they are older than ten minutes, or
a minute after bb failed to list them. The window keeps the last list in
local storage, so the first pass after a reload already keeps the names
English, and keeps it while bb has not listed its plugins yet. Like a [context
entry](#context-dependent-translations), the place is checked when the
label is rendered or moved.

### Settings search in your language

bb's settings search (the field at the top of the settings sidebar) matches
bb's English titles and keywords, so a query in the interface language finds
nothing on its own. The plugin adds the other direction: it matches what you
type against the translations of the active dictionary and lists, below bb's
results, the English labels they stand for, each as the interface shows it
with its English words under it:

```
Уведомления                ← the label as the interface shows it
Notifications              ← what goes to bb's search
```

Six are listed at first; "Load more" lists 50 more at a time, until all are
listed. Pick one with a click, or from the keyboard: the rows are buttons,
reachable with Tab, and while bb found nothing, Enter in the field picks the
first row and ↓ moves into the list (↑ ↓ move on, Esc goes back to the
field). While bb found nothing, a hidden status tells screen readers how
many labels match. Its English words go into
bb's search field as if you had typed them, and bb lists its own results for
them, translated as usual; Enter or a click opens one. When bb found
something, every key in the field stays bb's. The field keeps whatever you
type, and bb searches it unchanged, so English queries and English words
mixed into a translated interface work exactly as without the plugin. While
the list is shown and bb found nothing, bb's "No settings found" is hidden.
Only the search field of bb's settings sidebar is used, whatever other field
your own translations give the same name.

The dictionaries are the index: every language gets search the day its
dictionary lands, with no word list of its own, and a language without a
dictionary (or English) leaves bb's search alone. Your own translations count
too.

How a query matches a translation:

- Case is ignored, and so are the diacritics of Latin, Greek and Cyrillic
  letters (`configuracion` finds «Configuración», `темная` finds «Тёмная»),
  full-width and half-width forms, and the difference between katakana and
  hiragana. Marks that are letters of their script (kana voicing marks) count.
- Every word of the query must match, in any order, and a word matches
  anywhere inside the translation, like bb's English search: `уведом` finds
  «Уведомления», `通知` finds «推播通知».
- Chinese and Japanese need no spaces: a run of characters matches as
  written. In Japanese, hiragana next to kanji or katakana (particles and
  endings) is optional: `通知の設定` finds a label with 通知 and 設定.
  Korean words are separated by spaces; a word of three syllables or more
  also matches without its last one (`알림을` finds «알림»).
- In alphabetic scripts a word of four letters or more also matches by its
  stem, the word without its last letter (seven letters or more: two), at the
  start of a word at most one letter longer than the query word:
  `уведомлений` finds «Уведомления», `темы` finds «Тема».
- An English word in the query may match the English label instead of the
  translation.
- Labels whose translation is the query come first, then those starting with
  it, then those with it at the start of a word, then the rest; shorter labels
  before longer ones. Descriptions and messages follow the labels: bb's
  search finds a plugin setting by its description, and all of a
  description's words find it there.
- The same English words with the same translation are listed once, as the
  label bb shows on its own rather than a message or a piece of a longer
  text: «Archived» for `Archived` rather than `(archived)`, `Loading models`
  rather than `: Loading models...`.

What it does not do:

- It offers labels, not settings. Whether bb's settings index knows a label
  shows once bb searches it; a label of a button or a message may find
  nothing there.
- Labels the dictionary keeps in English or does not have are not offered:
  bb's own search finds those in English. Neither is an entry whose English
  already contains the query as bb compares it (bb ignores only case and
  extra spaces): `github` is left to bb, while `App-Links` and `Micró` are
  not English to bb and still find «App-Links» and «Micrófono».
- No synonyms, no spelling correction, no word forms beyond the stem rule:
  Russian `настроек` does not find «Настройки» (the stem itself changes), and
  Chinese reordered words or an added 的 are not matched.

The index of the active language is built once, from the same dictionary the
translation uses: in the first idle moment after the settings search field
gets focus, or at the first query if that comes sooner. It takes about
25–65 ms for 3,700–5,500 labels and descriptions in Node (55–105 ms in a
headless Chrome on the same machine); a query then takes one to two
milliseconds, and up to about 20 ms for a single common letter, which
matches most labels. A language switch or a change of your own translations
builds it anew. If anything in the plugin's part fails, it removes its
list and stays out of the search until the window reloads; bb's search works
as before.

### The sidebar's usage panel

The usage panel in the sidebar (bb's `provider-usage` plugin) shows each
limit window of an account as a button: a short name ("5h", "7d", "7d ·
Opus"), how much is used and the time left ("2h 33m", "3d 4h", "now");
expanded, the reset time and the cost. bb writes these short forms only
there, and elsewhere the same letters mean other things ("2m" is two
million tokens in a context meter, "5h" five hours ago in a list), so they
are translated only by entries with `"place": "usage-window"` in
`dict/<lang>/patterns.json`, and only in the span of a window's button
that shows them: a short name (`USAGE_WINDOW_NAME_SELECTOR`) only where
it is bb's short form of the window's name the button's hints hold
("Five-hour limit" → "5h", "Weekly · Opus" → "7d · Opus"; a provider's
own window "2m" or "1d usage" stays a name), the time left
(`USAGE_WINDOW_LEFT_SELECTOR`) in its own span:

```json
[
  { "en": "{n}h", "ru": "{n} ч", "place": "usage-window" },
  { "en": "{n}d · {name}", "ru": "{n} дн. · {name}", "place": "usage-window" },
  { "en": "now", "ru": "сейчас", "place": "usage-window" },
  { "en": "{label} · {label2}", "ru": "{label} · {label2}", "place": "usage-window" },
  { "en": "{label}: {label2}. {label3}", "ru": "{label}: {label2}. {label3}", "place": "usage-window" }
]
```

A model's name (`{name}`) stays as bb wrote it. A window's hints join its
long name, how much is used and the reset time in one string: the `title`
"Weekly · Opus · Resets Fri 10:00 PM" (`{label} · {label2}`) and the
`aria-label` "Weekly · Opus: 42% used. Resets Fri 10:00 PM" (`{label}:
{label2}. {label3}`). The panel reads the two hints of a button together:
the window is what both start with, the reset what both end with, the
usage what the `aria-label` holds between them, a reading nothing in a
window's or a model's name can make ambiguous. It translates them only
when every part is bb's: one of bb's window names (also "Weekly · <model>"
and the other names with a model, the Account Pooler's "2 day limit"),
how much is used ("42% used", or a cost such as "$1.50 / $5" in the
browser's own number format) and one of bb's resets ("Resets in 2 hr",
"Resets Fri 10:00 PM", "Resetting now", "Reset time not reported"). Each
part is then translated by the dictionary's entries for it alone (a cost
and a date stay as written, a part an entry keeps English stays so), and
the language's frame puts them together. A window a provider labels its
own way, a reset bb does not write, or a button without its other hint
keeps the whole hint English, and so does a button bb takes a hint from.
[Your own entries](#your-own-translations) win: an entry for a short text
("5h") or a whole hint is used as for any label, an entry for a part
("Weekly limit", "Resets in 2 hr", "42% used") is that part, before any
template of the panel's. A frame is one
of these two and holds each `{label}` once; any other entry of the place
is one of bb's short texts ("{n}h", "{n}d · {name}", "{n}h {n2}m", "now",
…) with only `{n}` and `{name}` slots; `npm run dict` fails on anything
else. Without the place's entries a language keeps the short texts and
the hints as bb wrote them.

The plan's badge beside an account's name ("Max", "Team") is a name the
provider gives; it stays as bb wrote it (`USAGE_PANEL_PLAN_SELECTOR`), as
on Settings → Usage. So do the account's name, its hint and the e-mail
under it, and the account's `aria-label` (`ACCOUNT_NAME_SELECTOR`, see
[Names you gave](#names-you-gave)), and a provider's tab in the header
where the panel shows several (`USAGE_PROVIDER_TAB_SELECTOR`; bb's warning
in the tab's `title`, "<provider>: an account usage window is at least 80%
used.", is translated around the name, place `usage-tab`): an Account Pooler account labelled
"Personal" or "Main" keeps its label, while bb's "Loading usage…" in its
place is translated.

The picker in the panel's header shows the machine or the usage source
whose usage the panel shows, its name kept as written, in the button and
in the menu, as in Settings → Usage's picker (#217, see
[Names you gave](#names-you-gave)); the button's hint "Usage machine:
<name>" and the tab panel's "<machine> usage for all accounts", "<machine>
<provider> usage" are translated around the names by the `usage-machine`
[name hints](#templates-with-numbers-and-names), in bb 0.43's panel too;
the provider is what the hint holds after the machine, and the hint is
read again when the header changes or comes after the panel ("East Coast
Codex usage" reads the same for "East" and "Coast Codex" as for "East
Coast" and "Codex"). The notes the panel and
Settings → Usage show over an account's windows and in their notices are
bb's sentences: the plugin's own "Usage could not be refreshed." and
"Usage resources could not be listed.", and the same and bb's other
messages with "Showing last update." after them ("Usage could not be
collected.", Claude Code's two about plan usage, Codex's about an API
key), each an exact entry of the whole note, so a provider's own message
keeps the whole note English unless it is exactly a key: an account's note (`USAGE_ACCOUNT_NOTE_SELECTOR`:
the panel's under an account's name, Settings → Usage's under an
account's heading and the account's state beside it, where a provider's
error shows) and bb 0.43's paragraphs in the panel are read by an entry
of the whole note only, never a template nor the entry of the words
without the last mark ("On this machine the quota endpoint is offline."
and "Failed!" stay English), also when bb renders the panel's header
after them; and the notices "<machine> is offline.
Showing last update.", "<machine> is offline. Usage will refresh when it
reconnects.", `usage-machine` name hints read only in the status line
of the usage views, with the machine's name kept as written; a
provider's message that reads the same in an account's note stays
English (#219). bb 0.43 writes its only notice, "<machine> is offline.
Usage will refresh when it reconnects.", into a paragraph of the panel
(`USAGE_NOTICE_043_SELECTOR`), read with the machine its picker shows:
one text right in the tab panel is translated; under a provider's
heading the name and the sentence are two texts and stay English. Any
other paragraph there (a provider's error, bb's "Not installed on this
machine.") is a note, translated only by an entry of its whole text (a
provider's error that is exactly "Error" reads by that entry); the
user's own entry for the whole notice wins, also one without the last
mark. A note bb moves out of these places is read afresh as a label.
The Account Pooler, as a usage source, writes its own message as an
account's state when it has no windows to show (#229): "Usage could not
be collected for this account. Try refreshing usage.", "Couldn’t check
usage for this account.", "Usage has not been observed for this
account." and "<provider> is rate-limiting usage checks for this
account.", which it writes for two providers only, "Anthropic" and
"OpenAI". bb shows such a message as the account's state, or, when a
refresh fails while bb still shows the account's last windows, as its
refresh error with "Showing last update." after it (bb's server keeps
the last good answer and makes the new message the refresh error). Each
message has an exact entry of the whole note, alone and with "Showing
last update.", the rate-limiting one an entry per provider, as a note
never reads a template. bb 0.43's panel
without a machine writes "Loading provider usage…" and "No machines are
enrolled." right in its tab panel (#234), exact entries too.

### Window title

bb sets the title of its window (the browser tab, the desktop app's window)
for each screen: "Settings", "Browse · Plugins", "Interface Language ·
Plugins", or the title of the thread that is open. The title is one string,
and the same text means different things on different screens: "Settings"
is the settings page there, and a thread named "Settings" on a thread's
screen. So a title is never looked up like a label. It is translated only
through an entry that names its screen, in `dict/<lang>/titles.json`:

```json
[
  { "en": "Settings", "ru": "Настройки", "path": "/settings/*" },
  { "en": "Browse · Plugins", "ru": "Обзор · Плагины", "path": "/plugins",
    "query": { "shelf": null } },
  { "en": "{name} · Plugins", "ru": "{name} · Плагины", "path": "/plugins/:pluginId",
    "note": "a plugin's page: its name, or its id when bb does not know it" }
]
```

- `en` is the whole title, exact or a [template](#templates-with-numbers-and-names)
  with `{name}` or `{n}`. What a placeholder stands for (a plugin's, a
  skill's or an automation's name) is put back as bb wrote it: it is a name,
  and the title keeps it as it is.
- `{label}` stands for one of bb's labels, translated as the page
  translates it: the whole value is an exact key of the dictionary (your
  own entries included), never split at ` · `. Anything else there (a
  category a third-party marketplace brings, a plugin's own name) makes
  the entry not hold, and the title stays as bb wrote it unless another
  entry holds. On a plugin's page (`/plugins/<id>`) and its settings
  (`/settings/plugins/<id>`) the name of the
  [third-party plugin](#third-party-plugin-names) of that id is never a
  label, as on the page itself. At the same length of literal text a
  `{label}` entry is tried before a `{name}` one:

  ```json
  [
    { "en": "{label} · Plugins", "ru": "{label} · Плагины", "path": "/plugins" },
    { "en": "{label} · Plugins", "ru": "{label} · Плагины", "path": "/plugins/:pluginId" },
    { "en": "{name} · Plugins", "ru": "{name} · Плагины", "path": "/plugins/:pluginId" }
  ]
  ```

  "Utilities · Plugins" on a catalog shelf reads «Утилиты · Плагины», a
  third-party marketplace's "Data Science Tools · Plugins" stays English;
  the built-in Memory's page reads «Память · Плагины», a third-party
  plugin called "Memory" keeps "Memory · Плагины" on its own page. A
  `{label}` entry may keep the rest of the title English (German, Spanish
  and Brazilian Portuguese say "Plugins"): the label is what it translates.
- `path` is bb's route of the screen, matched against the address:
  literal parts, `:param` for any one part, a trailing `*` for anything below
  (nothing included). Like bb's router, literal parts match in any case and
  against the decoded address (`/SETTINGS/appearance` is the settings page),
  so they are plain text without `%`. A title holds only on the screen its
  entry names, so a third-party plugin named "Browse" on its own page
  (`/plugins/browse`) keeps "Browse · Plugins" as its name, while the
  catalog's "Browse · Plugins" is translated.
- `query` (optional) adds conditions on the address's search parameters:
  `null` means the parameter must be absent, a string that it has this
  value. The catalog's titles need `"shelf": null`: with `?shelf=` bb puts
  the name of a catalog collection first, and a collection may be named
  "Installed" like the view.
- `note` (optional) says what the entry is for; the review sheet shows it.

Exact titles are tried before templates, a template with more literal text
first. A title without an entry for its screen stays as bb wrote it, and a
language without `titles.json` keeps every title English. The title is read
as `document.title` reads it (ASCII whitespace collapsed, a no-break space
kept, also at the start or end of a name), and a `{name}` in a title may
run to 400 characters: an automation's name may be 200 long.

A path that can reach a screen whose title is user content fails
`npm run dict`, checked by the shape of the path rather than by sample
addresses: a path that starts with a parameter or reaches everything (`/*`),
anything under `/threads` or `/projects` (a thread's title, a project's
name), and under `/plugins` a panel unless the path names both the plugin
and the panel (`/plugins/automations/automations/…` is fine,
`/plugins/:pluginId/*` and `/plugins/tasks/:panel` are not). So do an
unknown field, an empty translation, a malformed template or query and the
same title for the same screen and query twice. The window skips an entry
it cannot use and translates the rest.

[Your own entries](#your-own-translations) apply to a title as a whole: an
entry for "Settings" changes the title of the settings page too. The parts of
"Browse · Plugins" are not looked up one by one, and your entries add no
screen: a thread named "Settings" keeps its title. Only a `{label}` is
looked up on its own, with your entries as on the page: an entry for
"Utilities" changes the catalog shelf's title as it changes the shelf.

The plugin watches the `<title>` element: what bb writes is translated, and
turning the plugin off or switching the language puts bb's title back. When
bb writes a new title while a translation is shown, the new one is what
comes back. A title bb keeps across a change of screen (from the settings
page to a thread named "Settings") is decided again when the address
changes: at once with the Navigation API of Chrome and the desktop app,
within a second in a browser without it. The title follows the first
`<title>` of the page, as `document.title` does; a `<title>` that appears
later is watched too, and one that another `<title>` put before it covers
gets bb's title back. Like the page's text, a title under `translate="no"`
(on the page or the `<title>`, unless `translate="yes"` is closer) or
`data-bb-i18n-skip` stays as bb wrote it.

Screens and titles of bb 0.52.0:

| Screen | Title | Translated |
|---|---|---|
| `/settings`, `/settings/:section` (`/archived`, `/projects/…/archived` and `/projects/…/settings` lead there) | `<section>` · Settings: General · Settings, Appearance · Settings, Archived threads · Settings, … (bb 0.51: Settings) | yes |
| `/settings/plugins/:pluginId` (`/settings/usage` leads there: bb's router replaces it with the provider usage plugin's page before the title names the plugin) | `<plugin name>` · Settings | yes for a built-in plugin's name (as the glossary has it, "Provider usage · Settings"); a third-party plugin's name stays as bb wrote it, the part after it is translated |
| `/settings/projects/:projectId`, `/settings/machines/:hostId` | `<project or machine name>` · Settings | the part after the name |
| `/plugins` without `?shelf=` (also `/extensions`, `/extensions/plugins`, `/tools`) | Browse · Plugins, Installed · Plugins, Create a plugin · Plugins | yes |
| `/plugins?shelf=…` | `<category>` · Plugins (a catalog category or collection) | yes, where the category is one of bb's labels; a name keeps the whole title English: bb's collection "BB Official", a third-party marketplace's own category |
| `/plugins/:pluginId` | `<plugin name>` · Plugins | yes for a built-in plugin's name (as the glossary has it); a third-party plugin's name stays as bb wrote it, the part after it is translated (in German, Spanish and Brazilian Portuguese, where "Plugins" reads the same, the title stays as it is) |
| `/skills`, `/skills/registry` without `?shelf=` (bb 0.51) | Browse · Skills, My skills · Skills | yes |
| `/skills/library/:id`, `/skills/registry/:id` (bb 0.51) | `<skill name>` · Skills | the part after the name |
| `/plugins/bb--skills/library`, `…/library/registry`, `…/library/my-skills` (bb 0.52: `/skills` and `/extensions/skills` lead there) | Browse · Skills, My skills · Skills | yes |
| `/plugins/bb--skills/library/skill/:id`, `…/library/registry/:id` (bb 0.52) | `<skill name>` · Skills | the part after the name (in German, where "Skills" reads the same, the title stays as it is) |
| `/plugins/automations/automations` (also `/automations`) | Installed · Automations, Browse · Automations | yes |
| `/plugins/automations/automations/:project/:automation`, its editor `…/edit` | `<automation name>` · Automations | the part after the name |
| `/plugins/automations/automations/:project/:automation/<anything else>` | Installed · Automations (bb lists the automations) | no |
| `/plugins/bb--storage-retention/storage` (experimental plugin) | Storage & retention | yes |
| `/plugins/<id>/<panel>` of other plugins | the panel's title (Plugin Guide, a third-party panel) | no |
| `/threads/…`, `/projects/…/threads/…` | the thread's title, "Thread `<id>`" while it loads | never |
| `/`, `/projects/…`, an unknown address | bb, BB | no (bb's name) |

## Growing a dictionary

### Strings of a bb release

bb is published to npm as `bb-app`. `tools/extract-strings.mjs` parses its
frontend chunks and the bundles of its built-in plugins and keeps the literals
that look like interface text. Since bb 0.51 a built-in plugin may split its
code into shared chunks (`dist/chunks/chunk-<hash>.js`); the tool reads every
chunk that an entry (`app.js`, `server.js`, `host.js`) imports, statically or
lazily, and files its strings under that entry (`plugin:git/app`), so a
chunk's hash never shows up in the snapshot. Of bb's own server
(`server/dist/start-server.js`) it reads a machine's lifecycle messages,
its built-in commands and its details of a plugin's capabilities (below),
nothing else: the lifecycle messages
are the `statusMessage` the server passes to `updateHost` or
`insertHost` ("Saving the filesystem before terminating compute.", filed
under `server`), also what a function of the server returns where its
result is that `statusMessage` (`needsRecoveryMessage`, #268), a string
constant its template names spelled out ("Needs recovery: {}" of
`` `${NEEDS_RECOVERY_PREFIX} ${sentence}` ``); the interface shows them in
the machine's status line, its notice and its entry among the issues in
Settings (#174). It also reads the descriptions of bb's built-in commands
of the composer's commands menu, the `description` of an object with
`source: "command"` and `origin: "builtin"`, the literal or a branch of it
(`BUILT_IN_PROVIDER_COMMANDS`:
"Start fresh context in this thread" of /clear, "Compact context" of
/compact, filed under `server` as `description`, #326); a test fails until
every language translates them. So does it read bb's own server access
providers, the routes of Settings → Machines' menu "Add a route" (#451):
the `displayName` and `description` of an object with a `routeKind`
("Local network", "Use your own domain or network address."), and the
`message` of an availability, an object whose `status` is
"setup-required" or "unavailable" written as a literal, a route's ("Set a
server URL reachable by machines") or an environment provider's on a
machine ("This project checkout has no usable git branch.", which the
composer's environment picker shows); a test fails until every language
translates them too. The steps a
provider reports, `report.step("Snapshotting the filesystem…")`, are read
from every bundle (`as: report.step`): a machine provider's step is a
machine's lifecycle message, an environment provider's a step of a thread's
setup (bb 0.52.0 shows those only in the body of the thread's setup row,
which the plugin reads line by line, #418). A test fails until every language translates all of them (the
literals; a message or step with a value in it is a template, checked as
below). A label that bb builds from a
template literal with a value in it ("Delete 3 threads?", the Links hint
with its two URLs) is not among the strings: it gets a template in
`patterns.json`. Such template literals are listed apart (#198), under the
same filters and ranking, by their shape with `{}` for each value
(`dict/source/bb-templates.jsonl`: `{"shape": "{} processors", "where":
["plugin:concurrency-limit/app"], "as": ["meta"]}`); the minified code does
not tell a number from a name, so the shape has no placeholder kind.
`npm run strings` and `npm run dict` warn about a template that no
language's template covers and `dict/source/templates-excluded.json` does
not exclude, and `npm test` fails on it (`tools/snapshot.test.mjs`, #273).
That file lists the templates without a template on purpose,
in groups, each with its reason (translated in a way the check does not
see, by an exact entry for each value bb puts in the slot or by templates
that spell that value out; rendered in pieces; errors of bb's plugin SDK
and of the libraries it bundles, CSS and URLs; text a plugin's server
returns to an agent, prints in a terminal or writes to its log; labels
left English on purpose, #375). Every one of bb 0.52.0's templates has
been looked at (#273).

```sh
npm run strings                      # bb-app@latest from npm, report only
npm run strings -- --version 0.50.1 --write
npm run strings -- --todo ru --out /tmp/todo-ru.json
```

`--write` updates the committed snapshot `dict/source/bb-app.jsonl` (one
candidate per line with the bundle it came from and the property it is
assigned to), `dict/source/bb-templates.jsonl` (the templates),
`dict/source/bb-lines.jsonl` (the lines bb splits into pieces, below) and
`dict/source/meta.json` (the bb version and the counts). The diff of the
snapshot in a pull request is the list of strings and templates a bb
release added or removed.

`dict/source/bb-lines.jsonl` holds each line that an app of bb's renders
as pieces side by side (#474): an element's children in which a literal
text stands next to a value, a link or another text,
`{"children": ["Keep using ", {"value": true}, " and check again …"],
"where": ["ToolsView"]}`. `tools/split-lines.mjs` reads them from the
minified bundles: a local variable where its own declaration assigns it,
also through the React compiler's cache (`t[3] === a ? c = t[4] : (c = …)`),
a fragment and an inline element (`span`, `code`, a link) as part of the
line, a block or a component without an address as a value whose own
children are a line of their own; a conditional gives each branch a
variant of the line, at most 16, and a variable with a value bb computes
(`hosts[0]`, a call) a value among them. The
test `src/split-lines.test.ts` renders every line that holds a piece left
English on purpose (a fragment of `dict/exclude.json`, or a piece with an
empty value that a context entry translates beside its line) or a
fragment without any entry (lowercase, a word or running on with a space
or a comma, also a word that ends the sentence: "named", "instead.",
"labels, presets, folders") with the real
translator in every language, each value as the text "2", and fails on one
whose other pieces are translated while that piece stays English: a half
translated line. Code stays as written, the developer plugins stay English
(#160), and a missing translation of a whole label is left to the missing
strings' report. The markup is close to bb's, not bb's (a value bb formats,
which branches go together), so a line it cannot render as bb does is listed
in the test by its texts and values in order, with its reason and the test
that reads it on bb's markup; an exception that no language meets any more
fails the test too.
`npm run dict` takes the texts of these lines for bb's own as well: a context
entry's lone "." after a link is bb's JSX child, not in `bb-app.jsonl`.

`--todo <lang>` lists candidates the language neither translates nor excludes,
ranked by visibility: `tier` 1 is bb itself, 2 the interface of a built-in
plugin, 3 text sent by plugin servers, 4 developer-only plugins (Plugin API
docs, Theme Preview, Plugin API Tester). Tiers 1–3 are the work; tier 4
stays English in every language on purpose (#160) and is listed only so
that the list is complete. A string is ranked by its most visible place: one
a developer plugin shares with bb is tier 1 and gets translated. The snapshot
is a superset: it also holds literals that never reach the screen (log lines,
library errors). Those are simply left untranslated. The chunks of the
syntax highlighters and of the diff library's worker pool in the app bundle
(Shiki's `core`, `shiki`, `tokensToHtml` and `themes`, its regular
expression engines, Highlights, @pierre/diffs' `pierre-worker-pool`:
`LIBRARY_CHUNK`) are skipped like other vendor code: their literals are the
libraries' errors and names, and nothing in them reaches bb 0.52's screens
(the code themes' display names, bb's own `console.error` in the worker
pool's chunk, #274). So are the chunks of @pierre/diffs' React components
(`plugin-pierre-runtime`, `FileDiff`: "CodeView.getEditor: no valid
instance exists") and of Markdown's HTML parser (`markdown-html`: parse5's
"Parser was already resumed", #355). SVG path data, bb's icons drawn in
code ("M0 0h11.377v11.372H0z…", the marks of a machine's operating system),
is no text either.

A literal is filed under the property it is assigned to. Where bb maps a
list into a menu's items under another name, the literal is filed under
that name too (#451): `pu.map((e) => ({ label: e.label, description:
e.brief, prompt: fu(e) }))`, the "New plugin" menu's capabilities, files
each entry's `brief` as `description` as well, since the menu shows it
(the list the receiver of `map` or a name the bundle declares once with a
list; `description`, `label` and `title` read so). A brief only passed on
into the prompt (`fu(e)`, the menu's examples, which show their `hook`)
is filed as `brief` alone. A test fails when `dict/source/not-ui.json`
holds a `description` that only an app shows: the menus' example briefs
were there until #451, though bb shows them (and builds the prompt apart,
so a translation never changes what the agent is sent).

A plugin's server reaches the interface only through a few properties
(`label`, `description`, `title`, `message`, …), and the labels of a
settings select's options, keyed by the option's value
(`experimental_optionLabels: { "code-only": "Code mode only" }`, recorded
as `experimental_optionLabels`, #335). Its `name` is mostly an identifier
or a model's name, so a model provider's display name is read in two
shapes only (`as: name`, #338): the `name` of an object with
`isSubscription`, a provider's sign-in with a subscription ("Kimi Code
(subscription)": the label of a sign-in method, which bb 0.52's settings
page does not show yet; "Google AI Ultra plan" is the provider's own name
too), and of an entry of a list that
names its `api` with a string and no `provider`, bb harness's pooled
providers ("Claude through Account Pooler"; a model's definition names its
`provider`). bb harness's other providers ("Anthropic", "OpenAI") are
product names and are not read.

A literal is read up to 600 characters (bb harness's description of idle
compaction is 437, #338), and one with a format specifier (`%s`, `%d`, a
`%o` not followed by a letter) is code.

The description of an agent tool that a plugin's server registers
(`agents.registerTool({ name, description, … })`) has a rule of its own
(`as: registerTool.description`, #342): written for the agent, it is shown
to the person too, since a plugin's page lists its agent tools under
Capabilities, each with its description ("Show full description" past 180
characters). It is read as the literal, as a template whose every slot names
a string constant of the bundle, spelled out as for bb's server
(mcp-gateway's `bb_mcp_add_connection` and `bb_mcp_import_connections`
share a sentence that way; a literal `{}` in the text stays text), or as
the name of such a constant (ask-user-question's; also the shorthand
`{ description }`); a name the bundle binds
or assigns again anywhere (a parameter, a class, a loop's variable, `++`)
is no constant. A host daemon has no `agents.registerTool`, so only a
plugin's server is read so. The description is read up to 1400 characters
(`MAX_TOOL_DESCRIPTION_LENGTH`; ask-user-question's is 1328) and without the
markup and paragraph filters of other strings: `<connection>__<tool>`, `{"value": ...}` and a list in
Markdown are part of such a text. Only that rule reads past 600 characters,
so nothing else comes in with it. A test fails until every language
translates every one of them (12 in bb 0.52.0: mcp-gateway's nine,
workflows' two, ask-user-question's `AskUserQuestion`), as the glossaries
say: what the tool does, with the agent named where the text says "you" and
the tool's names, parameters and commands as written. The mcp plugin's
`search`, `read` and `run` are tools of bb's own MCP server for an outside
client (the MCP SDK's `server.registerTool`), which no page of bb lists.

The same Capabilities list a plugin's command, "bb workflows", with the
summary its server registers (`<x>.cli.register(<helper>({ name, summary,
commands, … }))`), and bb's own detail of a skill ("Skill this plugin adds
to your agents") and of a mention provider ("Mentions with @, #", built
from the provider's triggers) (#363). The summary has a rule of its own
(`as: cli.register.summary`): the `summary` of an object with a `name` and
`commands`, the shape of every built-in plugin's command (29 in bb 0.52.0,
also where the object is built apart from the call, as git's and secrets'
are); a subcommand's object has no `name`, and its summary is the CLI's
help, which bb shows nowhere (those stay in `dict/source/not-ui.json`). bb's
details come from `capabilitySummary` of bb's server (`as:
capabilitySummary.detail`): the `detail` of an object whose `kind` is a
capability's kind written as a literal (`skill`, `theme`, `agent-tool`,
`thread-integration`), with an `id` and a `label` beside it; the server's
other details (a plugin update's outcome, the checks of a server move) name
no such kind. Both are read as one line of up to 600 characters with two
Latin letters, without the markup filter: connect's summary has
`https://<handle>.getbb.app`, tailscale's `https://<machine>.<tailnet>.ts.net`.
A test fails until every language translates every one of them, and
"Mentions with {name}" is a template with the triggers as written. A
theme's detail is the description of its plugin's manifest; no built-in
plugin of bb 0.52.0 ships a theme.

The MCP gateway's cards in a thread (an agent's request to add, change,
import or remove a connection) are built by its server (#419): a row's
label, value and the line under it come from a row builder, a top-level
function that returns an object with `label` its first parameter, `value`
its second and a `detail` (bb 0.52.0: `Ot(label, value, { mono, detail })`).
Its arguments are read (`as: cardRow.label`, `cardRow.value`; the `detail`
of its third, `cardRow.detail`), the literal or a branch of it, the
pieces of a list it joins (`[…].join(". ")`), and a local name declared
with one and passed to the builder in the same block (`let N = own ? "This
thread" : …; Ot(N, T)`), not where a function or a block inside declares
the name again, and only a call of the top-level builder, not of a local
value of its name; so are the `value` and `detail` of its helpers'
objects that have both (where a connection exists, `homeLabel`) and the
`detail` of the audience picker's options, whose `value` beside a `label`
is the option's id. They are read as one line, like a command's summary
(a detail names `<tool>`). A test fails until every language translates
every one of them; their templates go through the template check
("{n} keys, which you enter next", "Its tools are named {name}__<tool>.").
On the page the connection's own names and values in those rows stay as
written, also where they read like one of bb's words ("Key", "Default"):
a value in code's font (an address, a short name, tools), the value of
the machine's and the name's row, the line under the headers' row, and in
the import card ("Import …?") every row but bb's machine row (the last
before the audience picker's) and the picker's, each a server's
(translator.ts `mcpCardShowsName`, told by the row's label in English and
its place).
Three more of the cards' texts come from elsewhere in the server and are
entries by hand, tested on the card's markup (#427): the remove card's
"Also deleted" value, a list the server joins with ", " of "its stored
header (<names>)" or "its stored headers (<names>)", "its sign-in" and
"its switches" (two exact entries and four templates, one per
combination bb writes, the header names as written); the line under the
rows of who asks ("The agent in this thread asks.", "A bb mcp-gateway
command run in this thread asks.", `askedBy`), before the agent's own
reason, which is the agent's own words and stays as written
(`MCP_CARD_REASON_SELECTOR`); and the warnings about a part of the address
that looks like a credential (`credentialWarnings`) in the add and change
cards (two templates, the part as bb masks it, "sk-1…") and in the import
card, after the server's name (two templates more, the name as written).

### Strings seen at runtime

The plugin can collect strings its dictionary does not know, per language.
Turn on "Collect untranslated strings" in the Language section of the
settings, use bb in that language for a while, and the section lists what was
collected for the active language, most frequent first. Two buttons hand the
list on:

- **Copy as JSON** copies the whole collection (not only the 500 strings
  shown) as dictionary entries with an empty translation,
  `[{"en": "…", "ru": ""}]`, ready to fill in: an entry with a placeholder
  (`{name}`, `{n}`) goes to `patterns.json`, the rest to `core.json`.
- **Report on GitHub** opens a new issue in this repository prefilled with
  the same entries (templates apart, for `patterns.json`), the bb and
  plugin versions and the language. A link has a length limit: when the
  list does not fit, the issue gets the most frequent strings and says how
  many are left out; paste the copied JSON for the rest.

While collecting is off, strings collected earlier stay listed, to copy or
clear. The same from a terminal:

```sh
bb plugin config i18n set collectMissing true
# use bb in the target language for a while, then:
bb i18n missing --locale ru --limit 50
```

The collection skips what cannot be a dictionary key: paths, kebab-case
identifiers, strings over 240 characters and labels with counters
(`Codex · 31% 5h`). Labels with counters are covered by templates instead.
The settings section and `bb i18n missing` read the same collection in the
same order.

Collected strings are templated and contain no names or e-mail addresses:
nothing you named or signed in with can end up in a copied list or a
GitHub issue. The collection keeps only what is bb's (`src/collector.ts`):

- **Kept as is:** one of bb's English strings as bb writes them, listed in
  the snapshot of the bb version the dictionaries were checked against
  (`dict/source/bb-app.jsonl`, which `npm run dict` turns into
  `src/dictionaries/bb-strings.ts`, without the fragments of
  `dict/exclude.json`), or with a trailing mark ("Settings:").
- **Templated:** a label bb builds from a name is stored as its template,
  and repeats merge with their counts added: "Collapse my-project section"
  and "Collapse Clients section" are one row, "Collapse {name} section";
  "Signed in as jane@example.com" is "Signed in as {name}". The shapes are
  bb's: `NAME_TEMPLATES` and the templates of every language's
  `patterns.json`. The dictionaries' keys do not count as bb's strings:
  some were captured with a name in them (#125, #165), so a key outside
  the snapshot is kept only as the template it is of, and not at all once
  the language has that template.
- **Dropped:** everything else. A thread title, a section, project or
  branch name, an e-mail address ("Codex jane@example.com"), text in
  another language and the plugin's own toasts are none of bb's strings.
  So is what the language translates already.

The window sends only what the collection keeps, a template instead of the
label it saw (once per name, so the server counts each). It never reads the
names of [Names you gave](#names-you-gave), nor a name in one of bb's
sentences around a name, nor the composer's project
button, a machine's or project's row in the settings, a machine in the
machine picker and on the updates page, a found thread's project in the
search, a thread title being dragged or the rows of a branch picker, nor a
hint that repeats a name shown inside its element, nor a text that a label
of its sidebar row holds as a name ("Accent" next to "Collapse Accent
section"), so a thread called "Release" is not counted as a label. The
server checks every string again before storing it and checks every row
again when the settings section, "Copy as JSON", the GitHub issue or
`bb i18n missing` reads the collection: a row no check would keep never
leaves the plugin. What a version before
0.11.10 collected read names too: on the first load the server keeps only
its templates, and takes only templates from a window still running such
a version; bb's own strings come back as the window sees them again.

Limits: a label of a bb newer than the snapshot, or of an older one that is
no longer in it, is not collected unless it fits a known template (the
snapshot follows bb's releases, `docs/RELEASE.md`);
a label whose name makes it word for word one of bb's strings (a machine
called "release notes" in "Open release notes") is collected as that string
where bb's markup does not say it holds a name, and so counts once more
than bb showed it; so does `Open {name}` for a nested section whose name
starts with "Open". Neither holds anything that is not bb's. Places like
that are added to the list above as they are found (`docs/RELEASE.md`).

Then:

1. Add pairs to `dict/<lang>/core.json`, e.g. `{"en": "…", "ru": "…"}`.
2. `npm run dict` rebuilds `src/dictionaries/` and the review sheets in `l10n/`.
3. `npm run build && bb plugin reload i18n`.

Each language has its terminology fixed in `dict/<lang>/GLOSSARY.md`
(thread → тред, worktree → рабочее дерево, …). Stick to it: inconsistent terms
are worse than the English original.

An empty translation means "keep English on purpose". It marks strings whose
meaning is unclear without context.

### Your own translations

To change a translation or add a missing label without waiting for a
release, use the editor under "Your own translations" in the Language
section of the settings: JSON keyed by language code, English text → your
translation.

```json
{
  "ru": { "Settings": "Опции", "Worktree": "Worktree" },
  "de": { "Merge base": "Merge-Basis" }
}
```

Your entries win over the shipped dictionary, its templates and its
[context entries](#context-dependent-translations) and apply without a
reload: an entry of yours means that label everywhere. A translation equal to its English text (`"Worktree"`
above) keeps that label English, like an empty translation in the shipped
dictionaries.
That holds for a hint around a [name you gave](#names-you-gave) too: an
entry of yours for the whole hint, the name as bb writes it ("Atlas thread
limit", "Open Atlas", "Collapse Threads section" of a section named
"Threads"), wins over the templates and name hints that put the name back,
where a shipped entry for bb's own label of the same words never reads it.
The hint is read like any label: whitespace runs fold into one space and a
trailing mark may be left out of the key, so "Open settings" also reads a
thread titled "settings?" ("Open settings?") and "Open QA Notes" one titled
"QA" and "Notes" over two lines.
The name itself is never translated by an entry, yours included. In a
[sentence split into pieces](#sentences-split-into-pieces) your entry for a
piece wins over the sentence's translation; the sentence is then read piece
by piece, and its values (a file's name, a command) stay as bb wrote them,
also one that reads like a key of yours. Each language keeps its own entries; a language without any is
translated exactly as shipped. The shipped entries' rules hold: whole labels
only, never inside [protected areas](#what-is-never-translated), always
written as text. The editor lists problems as you type (broken JSON, an empty
translation, a key that is not a language code) and does not save such text;
stored anyway, none of it applies. A save is refused when the saved text
changed elsewhere since you started editing, so a stale window never wipes
entries saved in another one.

The entries are the plugin setting `userDictionary`, so a script can set them
too; a window picks a change up when it loads, gets focus back, or while its
settings section is open:

```sh
bb plugin config i18n set userDictionary '{"de": {"Settings": "Optionen"}}'
```

bb renders every setting a plugin declares as a form on the plugin's details
page, above the plugin's own settings section, and the Plugin SDK has no flag
to leave a setting out of it. So while the Language section is shown there, it
hides bb's form (the raw `collectMissing` toggle and `userDictionary` field)
and bb's settings search lands on the section's own controls: the section is
the one place to edit both, its collect switch in every language. The settings
stay declared, so `bb plugin config i18n` and the stored values are unchanged;
where bb's page looks different (an older bb such as 0.39, whose form rows
carry no search anchors), the form stays and its fields point to the Language
section.
Saves from the section and from `bb plugin config` or such a form are not one
transaction: the section refuses a save when the stored text changed since you
started editing, but bb's form saves its own draft without that check, and a
write that lands while the section's save is in flight is overwritten. Between
them, the last save wins.

Your own entries have no conditions: a translation that depends on where bb
shows a label needs bb's English around it (an aria-label screen readers
announce, a section's anchor attribute), which the settings do not show, and
it is checked against bb's own strings when the dictionary is built. Ask for
such a translation in an issue; it goes into the shipped `context.json`.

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
  thousands separators (`3`, `1.5`, `1,024`). bb writes some counts with the
  browser's number format (`toLocaleString`): "1,000" in English, "1.000"
  in German, "1 000" in Russian, Ukrainian or French. Where the browser's
  own number format groups digits with a dot (German, Brazilian
  Portuguese, …), a count grouped by threes with dots is a whole number:
  "1.000 installs" takes the plural form of a thousand, and "1.000.000"
  matches too (#208); elsewhere a dot is a decimal point. A decimal that
  bb writes with JavaScript's own dot ("1.125 hour limit") reads there as
  a thousand and more for its plural form, its value as written. A count grouped by threes with a no-break space (U+00A0: Russian,
  Ukrainian, Polish, …), a narrow no-break space (U+202F: French) or an
  apostrophe (U+0027 or U+2019: Swiss German) is read too, as the last
  resort where no template reads the label as before (#230), so a name
  that reads like a count stays with the template that reads it as a name
  ("Nothing to update on {name}." of a machine "all 1’000 machines"): only
  where bb's own text has that separator, the same one throughout the
  count, and the plural form comes from the whole count ("1 001" is one,
  "5 000" many in Russian). An ASCII space between digits never joins
  them: it stands between two numbers bb wrote apart, and the key alone
  ([Your own translations](#your-own-translations), a test's fixture)
  cannot tell the browser's space from it. Digits other than 0–9 (an
  Arabic browser's "٥٠٠") are not read: such a label stays English
  ([Known limitations](#known-limitations)). A count bb writes in a text
  node of its own is a [row's](#sentences-split-into-pieces) fixed slot
  instead, which takes any format (the long-file note and the Diff tab's
  "Too large to display (…)", #218, #222; the Diff tab's and the Monaco
  editor's notes of a cut-off list, #230).
  The skills plugin writes its cards' counts short, with one decimal and
  "K" or "M" ("1.2K installs", "3.4M stars", #245); templates that spell
  the suffix read them (`{n}K installs`, `{n}M stars`, one form each: a
  thousand or a million of anything takes the plural of many), the count
  as bb wrote it. A thread's tokens are read the same way: bb writes them
  in Intl's compact notation, lowercased, on the prompt cache's card and
  the send button ("Compact 48k tokens before sending", "Keep all 1m
  tokens of history", #273), so each of those sentences has three
  templates, `{n}` with its plural forms, `{n}k` and `{n}m` with one.
- `{name}`, `{name2}`, … match a name: text on one line, starting and
  ending with a non-space, up to the 240 characters of a whole label. bb's
  names have no common bound (an MCP connection's name runs to 80
  characters, a machine's to 100, a thread's title to 200, a branch name is
  a prefix of up to 64 before bb's part, a URL holds a host name), so the
  only limit is that of the label; the literal text around the slot is
  what keeps a template from matching any text. The name passes through as
  bb wrote it, inner spaces included: a no-break space or two spaces are
  not collapsed like the key the template matched. As bb wrote it, the name
  must still be one line of at most 240 characters, or the template does
  not match. A name may stand twice in the English where bb writes the
  same name twice ("Install {name} so bb can start {name} sessions.",
  #244): the template matches only where both are the same text, and the
  translation may hold it as often as it needs. No other placeholder
  stands twice.
- `{label}`, `{label2}`, … stand for bb's own labels that another helper
  wrote into the line: one ("Online", "2m ago") or several that bb joined
  with ` · ` ("Offline · last seen 3h ago · Linux"), possibly with a
  server's message among them. A `{label}` takes up to 240 characters on
  one line, starting and ending with a non-space. Each piece between the
  separators is translated like a label of its own, by an exact key or a
  template (a piece's template may have a `{label}` too, three levels
  deep); a piece nothing translates (a platform, a date, a server's
  message) stays as bb wrote it. A template that starts with a `{label}`
  matches only where the first piece is one of bb's strings (the
  snapshot), so "Project: QA · paired Yesterday", a project's name, stays
  with "Project: {name}". The machine status line "Online · Linux · paired
  2m ago" is `{label} · paired {label2}`; the hint of a step the first-run
  guide skipped, "Projects (skipped)", is `{label} (skipped)` (#318). A capitalized piece that reads
  lowercase inside the sentence ("Yesterday") takes an entry of its own
  with the word written out, which wins as the longer literal.
- `{message}`, `{message2}`, … stand for a server's or a provider's
  message inside one of bb's sentences ("Machine resume failed:
  {message}", "Cleanup failed: {message}", #268): one line of up to 240
  characters like a `{label}`, but translated only as a whole, never
  split at ` · `. One of bb's own messages takes its translation (an
  exact key, the key without its trailing mark, or another template with
  a `{message}`: "Cleanup failed: Environment cleanup failed", "Cleanup
  failed: Needs recovery: …"); any other text, a provider's or the
  system's error, stays as bb wrote it, also one with ` · ` or a word of
  bb's in it ("ssh exited 1 · Retry"), and also one that another kind of
  template would read ("Creating Modal Sandbox…" after "Cleanup failed: "
  stays English). A `{name}` or a `{label}` right before a `{message}`
  must split from it one way only: where bb's words between the two stand
  in the name or in the message too ("Held by Loop · ssh exited 1 ·
  Retry", the plugin Loop held for "ssh exited 1 · Retry" or a plugin
  "Loop · ssh exited 1" held for "Retry"; "Failed to attach Plan:
  Q4.pdf: Request failed"), the label stays as bb wrote it (#352); a
  reading where a leading `{label}` is none of bb's strings does not
  count. Templates with a `{message}` are tried before all others, and
  one whose words match claims the label: a message it cannot hold
  (several lines, too long) leaves the label as bb wrote it. So a
  name that starts with the words before a message is read as that
  message: a machine provider named "Cleanup failed: QA" shows its update
  notice as «Очистка не удалась: QA update available» (an error is free
  text, a provider's name is chosen; #268).
- `{list}`, `{list2}`, … stand for counts that bb joins with ", " into one
  label ("Explored 2 files, 1 search", #122). Each item must match a count
  template of the language, one whose English starts with its only
  placeholder, a `{n}`, and a space ("{n} file|{n} files", "{n} search|{n}
  searches", "{n} list|{n} lists"), and is translated by it, so every count
  takes its own plural form («Изучено: 2 файла, 1 поиск»). The
  translated items are joined with ", ", or with the enumeration comma "、"
  after an item that ends in Han or kana, as Chinese and Japanese write a
  list («探索：2個のファイル、1回の検索»; Korean keeps the comma).
  A list with an item no count template matches leaves the template
  unmatched: "Explored 2 files, ran 1 command", a summary of several kinds
  of work, is no list but a [work summary](#work-summaries-of-several-concepts). A `{list}` takes up to 240 characters on
  one line. A template with a `{list}` takes one form (no `|` plural forms)
  and at most one `{list}`. A [row entry](#sentences-split-into-pieces)
  takes a `{list}` too: bb renders the header of an exploration group as
  two pieces, the verb and the counts, so "Explored {list}" and "Exploring
  {list}" are both templates (a closed step's header, one text node) and
  rows (a group's header). A lone `{list}`, without words around it, is a
  template too, the one template whose words are all its items': counts
  bb joins as a label or a piece of their own. bb 0.52 writes a work
  summary's status of its steps so, after the summary ("1 error", "2
  errors, 1 interrupted", #264), which the count templates `{n} error|{n}
  errors` and `{n} interrupted` and the lone `{list}` translate («2
  ошибки, прервано: 1»). The
  row's hint holds the status in parentheses after the summary ("Ran 2
  commands (1 error)"): where the row shows that status as its last
  element, the summary and the status are translated apart and joined
  again, with full-width parentheses after Chinese or Japanese text
  («已运行 2 条命令（1 个错误）»), or, where the summary stays English or
  only a template with a name reads it ("Ran {name}"), the whole hint
  stays English (`src/summary-status.ts`). A single row of an agent's work
  that failed or was interrupted ends the same way (#271): bb's word
  "error" or "interrupted" as the decoration's last span, the duration
  before it when bb knows it ("Ran command npm test 3s error"), translated
  by a [context entry](#context-dependent-translations) of every language
  (`markup: timeline-row-status`), not by a general key, which would take
  every other lowercase "error" too; its hint "(error)", "(3s, error)" is
  read like a summary's where the row shows one of bb's labels alone (a
  provider's label of a tool that ran, an image's failed or interrupted
  generation), the duration as bb wrote it («Не удалось сгенерировать
  изображение (ошибка)», «Файл прочитан (3s, ошибка)»,
  «ファイルを読み取りました（3s、エラー）»); a row that holds an agent's
  words (a command, a path, a command's description, a system row's
  message no entry reads, whose error bb writes in the destructive colour)
  keeps its hint as written whole, also one that reads like a key ("Build
  (3s, error)") or a template ("Ran (3s, error)"); a system row's message
  that an entry reads (a warning's, an error's, a failed operation's, of
  one piece) is translated with its status after it («Prompt durch einen
  UserPromptSubmit-Hook blockiert: … (Fehler)», #380, #464). A command's
  description that reads exactly like a provider's label ("Read file")
  cannot be told from that label and is read as it. Without a status, the hint of a row of an
  agent's work of one piece reads as that piece, bb's duration after it as
  written («Файл прочитан (3s)», «Выполнено: mcp__notes (3s)», #358); a
  piece that stays English keeps its hint English too.
- `|` in `en` separates English spellings (singular and plural); any of them
  matches.
- `|` in the translation separates plural forms in the CLDR order of the
  language's categories: Russian `one|few|many`, Ukrainian
  `one|few|many|other` (`other` only for fractions), German `one|other`,
  Spanish `one|many|other` (`many` only for round millions), Brazilian
  Portuguese `one|many|other` (`one` covers 0 and 1); Chinese,
  Japanese and Korean have only `other`, so their translations are a single form. The form
  is chosen by `Intl.PluralRules` for the last number in the English text (the
  one the noun follows); a number inside a `{label}` does not count, so the
  GitHub plugin's sync line "3 repos · synced 5m ago" (`{n} repos · synced
  {label}`) takes the form of 3. A category without its own form uses the
  last form; a single form means no plural.

Matching is strict: the whole label must match (anchored at both ends), exact
keys are tried first, templates only run on strings up to 240 characters (a
[work summary](#work-summaries-of-several-concepts) up to 480), and
protected subtrees are skipped exactly as for exact keys. Templates are
compiled once per language. A malformed template fails `npm run dict` or the
dictionary tests. Placeholders in any other dictionary file are an error.

One narrow column has short forms of bb's times of its own (#254): the
column "Updated" of the GitHub plugin's list of issues and pull requests
(`hl`, 56 px wide), where bb writes "5m ago", "12h ago", "3d ago" (`Oe`).
bb's English fits there; the general times of several languages do not
and wrap to two lines, which makes the row taller than its neighbours
(at bb's 12 px Inter: «44 мин назад» 82 px, „vor 44 Min.“ 66 px, «há 44
min» 57 px). Entries of `dict/<lang>/patterns.json` with `"place":
"github-list-time"` give the time there a shorter form, and hold in that
column only (`GITHUB_LIST_TIME_SELECTOR`, `src/github-list-time.ts`); the
same time anywhere else keeps the general template:

```json
[
  { "en": "{n}h ago", "ru": "{n} ч", "place": "github-list-time" },
  { "en": "{n}d ago", "ru": "{n} дн.", "place": "github-list-time" }
]
```

(`dict/ru/patterns.json`.) An entry's English is one of bb's three times
there, each form of its translation holds `{n}` and nothing else, and a
language without such entries shows its general times in the column:
Russian, Ukrainian, German, Spanish and Brazilian Portuguese have them
(German „4444 Tg.“ 52 px), Chinese, Japanese and Korean fit without
(«44 分钟前» 55 px) up to 999 days, as bb's English does: from 1000 days
("1000d ago", 60 px) bb's English wraps too. A user's entry for a time
("12h ago") wins there as anywhere. A time bb moves into the column or out
of it is read again for where it is.

#### Work summaries of several concepts

bb 0.52 sums up an agent's work by concept (thread-detail `Pd`): one
summary per concept, "Explored 3 files, 1 search" (exploration, a
`{list}`), "Ran 1 command", "Edited 2 files" (also Created, Deleted,
Renamed), "Researched 2 search queries, 1 web page" (a `{list}` of web
research), "Viewed 1 image", "Generated 1 image", "Ran 1 subagent", "Ran 1
tool", "Ran 1 plugin step", "Updated plan 2 times", and their forms in
progress ("Exploring …", "Running …", "Editing …", "Updating plan").
Several concepts are joined with ", ", each one after the first
lowercased: "Explored 3 files, 1 search, edited 2 files, ran 1 command",
the usual header of a closed step after a turn (#263). No template can
express that, so the language's templates read it concept by concept
(`src/patterns.ts`, `CompileOptions.workSummaries`):

- Only bb's shape is a summary: it starts with one of bb's verbs and
  counts of what bb counts ("Explored 3 files, 1 search"; files, searches,
  lists, commands, subagents, tools, plugin steps, search queries, web
  pages, images, the plan's times), and each later concept is a verb
  ("plan" after it for a plan update) and counts; "Ran npm test, edited 2
  files", a section named "Ran diagnostics, edited 2 files" or a panel
  "Show 1 project, last 7 days panel" reads as before (a count after a
  later verb is a number and a noun of one or two words). A later concept
  starts after ", " with a lowercase verb and a count; a count after ", "
  continues its concept ("…, 1 search"), so exploration's own list stays
  whole. After one of bb's verbs any word is taken for a later verb, so a
  concept a later bb adds ("…, indexed 1 folder") leaves the summary
  English whole, see below. The rest of a group's header, counts first,
  goes on only with bb's own verbs. Templates read labels of up to 240
  characters; a summary may run to 480 (every concept with its largest
  lists), each of its concepts a label's length.
- Each concept, with bb's capital again, is translated by a template of
  counts: one whose slots are `{n}` or `{list}` ("Ran {n} command|Ran {n}
  commands", "Explored {list}"), never one with a `{name}` or a `{label}`;
  "Updating plan", bb's one concept without a count, by its exact entry.
- The translations are joined as the language writes such a list: Russian,
  Ukrainian, German, Spanish and Brazilian Portuguese with "; " (the
  concepts hold the lists' commas), Chinese with "，" (its "、" joins the
  items of one list), Japanese with "、", Korean with ", ". A concept after
  the first starts lowercase where the language writes it so inside a
  sentence: always in Russian, Ukrainian, Spanish and Portuguese (a
  capital followed by another, an acronym, stays); in German only where
  the concept starts with its verb before a colon („erkundet: …“, „wird
  erkundet: …“), since a noun keeps its capital („Plan 2-mal
  aktualisiert“).
- Neighbouring concepts whose translations start with the same words
  before their count name them once (#470): the later one goes on the
  first one's list after ", " ("、" after Han or kana), without its words
  and the separator: „Ausgeführt: 1 Befehl, 1 Tool; geändert: 2
  Dateien“, „Läuft: 2 Befehle, 1 Tool“, «実行：1件のコマンド、1個のツール»,
  «已运行 1 条命令、1 个工具» (`WorkSummaryRules.lead`). Only neighbours, and
  only the same words up to the count («изучено: …» and «изучено в
  сети: …» stay apart). Not in Korean, whose concepts start with
  their noun («이미지 1장 확인함, 이미지 2장 생성함»). In a group's header
  the first concept's words are bb's verb's piece, so the concept after
  it names its own („Ausgeführt“ + „1 Befehl; ausgeführt: 1 Tool“).
  Russian, Ukrainian, Spanish and Portuguese name what bb ran by its noun
  alone («Команды: 1; инструменты: 1», #471), so those concepts share no
  words.
  bb 0.52 shows no such header of several concepts: only the rollup of a
  running turn gathers them, and its row shows the latest step instead
  (#378); a group of rows of one concept is "Ran" + "3 commands".
- A summary so split is translated whole or not at all: where a concept
  has no template, it stays English, and no other template reads it
  ("Ran {name}" would take "2 commands, explored 1 file" for a name).

As a closed step's header the summary is one text node: «Изучено: 3
файла, 1 поиск; изменено: 2 файла; команды: 1». A group's
header is two pieces, bb's verb and the rest ("Explored" + "3 files, 1
search, edited 2 files, ran 1 command"): the [row](#sentences-split-into-pieces)
of the first concept translates them as it does alone, and the later
concepts follow in the last piece, translated and joined as above
(«Изучено:» + «3 файла, 1 поиск; изменено: 2 файла; команды: 1»;
«Команды:» + «2; изучено: 1 файл», the noun in the verb's piece);
without such a row, the verb reads as a label of its own and the rest,
counts first, as above („Ausgeführt“ + „2 Befehle; erkundet: 1 Datei“). The row's hint, the whole summary, reads as the closed step's
header, with the [status of its steps](#templates-with-numbers-and-names)
after it where there is one.

The [live check](docs/RELEASE.md) counts such a summary, as one node and as
a group header's rest, as translated and checks it for clipped labels
(#280). `summarySources` in `tools/livecheck-screens.mjs` builds the
regexes that tell a translated summary from the language's templates of
counts and rows, with the matcher's own split, shapes of a summary's
parts and way of joining them (`workSummaryRules` in `src/patterns.ts`).
Whether a summary is the translation of the English it replaced, the
plugin's own engine says: `tools/livecheck-engine.mjs` inlines
`src/patterns.ts` and `src/rows.ts` in the checked page, and
`summaryMatcher` takes for a summary's translation only what they write
for that English, as one node or after any row's verb.

Use `{name}` sparingly: "On {name}" also turns any unknown "On …" label into
"Auf …". Prefer a number slot or a longer literal context when there is a
choice.

One of bb 0.52's hints around a name is such a template, the name kept as
bb wrote it: "Show {name} panel" (#224), the `aria-label` of a tab of the
right panel beside a thread, which bb builds as `Show ${title.toLowerCase()}
panel` from the tab's tooltip or title. bb's own two tabs have exact
entries ("Show diff panel", "Show thread info panel"), so they read in the
language's words for "Diff" and "Thread info"; the tab of a plugin's panel
reads the plugin's title as bb wrote it, lowercased, in the language's
frame («Показать панель «my tasks»»), like a [third-party plugin's
name](#third-party-plugin-names) that stays English. bb 0.52 has no other
"Show … panel" label but "Show right panel", an exact entry, and no other
template starts with "Show " and ends with " panel". The place is not
checked (no `place`): the hint is bb's own sentence around the title
wherever it stands, the place shows the title in another case or not at
all (a tooltip), and an exact entry in a name place would no longer hold
for bb's own tabs. A hint with words on one side of the name only is
another matter: "{name} CSV preview", the `aria-label` of a CSV file's
table, would read "Project: Sales CSV preview" (a project named "Sales
CSV preview") and lose a file named "Open workspace in Rome.csv" to
"Open workspace in {name}", so it is a name hint of the place `csv` (#218).
So is the title of a provider's notice in the compose area, "{name} not
installed" (#294): bb's server also writes "Task <name> is not installed",
so the title is read only in the notice whose description names the same
provider (`provider-notice`).

More of bb 0.52's hints are such templates, where the slot is bb's label
or a name no place has to vouch for (#162):

- "Record shortcut for {label}, current shortcut {name}", its
  "… current shortcut unassigned", "Recording shortcut for {label}. Press
  keys or Escape to cancel.", "Clear shortcut for {label}" and "Reset
  shortcut for {label}" (Settings → Keyboard shortcuts): `{label}` is bb's
  action, in the language's words, `{name}` the person's binding as bb
  wrote it ("Ctrl + Alt + D", "⌃ ⌥ ⇧ ⌘ D"). The exact entries for bb's
  default bindings stay: an exact key goes first.
- "Sort: {label}", "Sort: {label}, ascending", "Sort: {label}, descending"
  (the sort menus of the plugin catalog, the skills and the automations):
  the column is bb's label; the catalog's tooltip joins the column and the
  direction with " · " ("Sort: Name · A–Z"), each piece read as a label.
- "{name} update available" (the notice of a provider's CLI, "Pi update
  available"): the provider's name as bb wrote it. Its siblings in the same
  notice (#244): "{name} CLI not installed", its description "Install
  {name} so bb can start {name} sessions." (one name twice), and "{name}
  update needed".
- "Fork {name} into a new bb skill" (a skill's page in the registry): a
  skill's name, which stays as written wherever it stands. The fork
  button's tooltip "Fork {name}" is a name hint of the skill's card only:
  "Fork " is also how bb's own "Fork into new thread" starts.
- "{n} install|{n} installs" (a plugin's or a skill's count of installs),
  which the catalog card's install button holds as its `{label}`.

A template with a `place` field is a **name hint**: it is not matched
against labels at all, only used for a hint of that place of bb, around
the name the place shows (see [Names you gave](#names-you-gave), which
lists the places):

```json
[
  { "en": "Open {name}", "ru": "Открыть тред «{name}»", "place": "thread" },
  { "en": "{name} actions", "ru": "Действия с разделом «{name}»", "place": "group" },
  { "en": "{name} actions", "ru": "Действия с машиной «{name}»", "place": "machine" }
]
```

- `"thread"`: the link over a thread's row (`a[data-sidebar-thread-id]`)
  and the split mini-map in the row's trailing indicator while the thread
  is open in a split pane ("<title> — open in split", with the row's
  status after "; ", translated as bb's label, #273); `{name}` is the
  thread's title, the `title` of the `.bb-thread-title` in the same row.
- `"group"`: a hint in the header of a group a person named (a project, a
  machine, a section; not bb's own "Threads", "Pinned", Personal or "No
  machine"), the tooltip of its new-thread button and a project's or a
  machine's group's touch sheet; `{name}` is the group's name in the header. A section's
  hints say "section" and have ordinary templates.
- `"machine"`, `"project"`: a machine's or a project's row in the settings
  (`[data-machine-row]`, `[data-project-row]`, with the drag handle right
  before a project's row) and the menu in the header of its settings page;
  `{name}` is the name in the row, or the page's last crumb.
- `"folder"`: a folder's row on a project's settings page; `{name}` is its
  path.
- `"checkout"`: the menu of a machine's checkout on a project's settings
  page; `{name}` is the machine's name in its row.
- `"plugin"`: the menu, the switch and the settings in the header of a
  plugin's page, a card of the plugin catalog (its button, its switch, its
  install button and that button's tooltip; an installed plugin's card
  too), a row of an author's other plugins and a row of the banner of
  plugins that are not running; `{name}` is the plugin's name in the
  language's words where the page translates it (a built-in plugin), else
  as written. A switch that bb words with the plugin's id ("Enable
  account-pool": an installed plugin's card, the header of its settings)
  holds the id in `{name}` and says the name as its card or heading shows
  it; the first-run guide's plugin cards are the place's too (#246).
- `"terminal"`: the `title` "Machine: <name>" of the machine a terminal
  starts on; `{name}` is the machine's name the picker shows.
- `"warm-worktrees"`: the count menus and folder checkboxes of a project's
  warm worktrees (Settings → Plugins → Worktree); its hints hold up to three
  names, in the order bb writes them: `{name}` the project, `{name2}` the
  machine or the folder, `{name3}` the folder after a machine.
- `"usage-machine"`: the sidebar's usage panel and the notices of a
  machine's state there and on Settings → Usage; `{name}` is the machine
  or the usage source its picker shows (in a notice, the name before
  bb's sentence), `{name2}` the provider its tab panel shows. Two names
  here may stand side by side ("{name} {name2} usage"): the page gives
  the first, so a space between them is enough.
- `"account"`, `"connection"`: an account's row in the Account Pooler and
  the titles of its dialogs (`{name}` is its label), and an MCP
  connection's row.
- `"skill"`, `"automation"`: the menu in the header of a skill's or an
  automation's page (`{name}` is the page's heading), a skill's card in
  the registry (its button, its fork button and that button's tooltip;
  `{name}` is the card's title), and an automation's row (its switch and
  its menu). A skill's badge (`{name}` the skill, `{name2}` the plugin
  bb names after it, `{label}` the providers, kept as written), the
  registry card's byline (`{name}` the source), its placeholder while bb
  forks it, the note of a file that did not load and the path's hints
  (`{name}` the path), and the plugin's tooltips "Read by {name}",
  "Bundled with {name}" (`{name}` the providers) are the skill's place
  too (#245).
- `"marketplace"`: a plugin marketplace's row in Settings → Plugin
  marketplaces (its switch, "Refresh" and "Remove"), the toast after one
  is added and the dialog that removes one (#246); `{name}` is the
  marketplace's display name.
- `"sortable"`: the handle of a row in a list sorted by dragging
  ("Reorder {name}") and the row's controls that name the same label
  ("Show {name} in sidebar", "Show {name} in footer", "Add {name} to
  footer", "Remove {name} from footer", #243); `{name}` is the row's label
  as the row shows it.
- `"provider-notice"`: the compose area's notice for the chosen provider
  when its CLI is missing or too old (#294), its title and the `aria-label` of the section
  around it ("{name} not installed", "{name} update required") and its
  button ("Install {name}", "Update {name}"); `{name}` is the provider's
  display name, which the notice's description repeats.
- `"machine-token"`: the Rotate button of a machine's row in the Account
  Pooler's "Machine tokens" list, "Rotate the token for {name}" (#320);
  `{name}` is the machine's name (else its id) in the row's title.
- `"panel-tab"`, `"card"`, `"queued-sender"`, `"answer-field"` (#353): a
  panel tab's close button ("Close {name}", the tab's label as the tab
  shows it) and its context menu ("{name} tab actions", #359), a card's
  fold button ("Collapse {name}", the card's title as
  its toggle shows it), a queued message's sender ("From {name}") and the
  answer field of an agent's question ("{name} answer", its short label).
  A preview in the thread's outline that reads exactly like bb's own words
  for a message without text ("Message", "Image attachment", "3
  attachments") is taken for bb's and translated.
- `"host-notice"` and `"menu-item"` (#353) are texts, the name read from
  the text itself: the timeline's notice of a disconnected machine
  ("{name} disconnected") and the whole label of a menu's item or a
  palette's option ("Open in {name}", "Open with {name}", "Switch to
  {name}"). The same words anywhere else are read by no entry.
- `"queued-notice"` (#389) is a text and a hint: a system notice in a
  queued message's row ("{name} finished", "{name} assigned to you",
  "Delivered {name} result", "Continued in {name}") and its cell's
  `title`, the name (a thread's title, a tool's name, a path) read from
  the text by the kind the notice's icon tells, so a thread titled "Build
  failed" that finished reads "Build failed". bb's notices without a name
  ("3 threads updated", "System Message") keep their templates and exact
  entries there.
- `"queued-wait"` (#390) holds bb's words in a queued message's wait, in
  its row and above the queue: the countdown after a scheduled send ("in
  {name}m", `{name}` the number) and the parts of a retry's status
  ("attempt {name}", "retrying at {name}", "resuming at Tomorrow {name}",
  "held by {name} · {name2}"), read from the status by bb's shape
  (`readRetryStatus` in `src/queued-status.ts`, the hold only after bb
  restarted): the failed turn's reason before them, the plugin's name,
  its reason and the time stay as written. A hold whose plugin and reason
  split two ways is read where every split gives one translation.
- `"usage-tab"` (#273, tier 2, part 4) is the `title` of a provider's tab
  in the sidebar's usage panel while an account's usage window is nearly
  used up: "{name}: an account usage window is at least 80% used." and the
  same with 95%, bb's two thresholds, `{name}` the provider's name as the
  tab's `aria-label` holds it. A tab's `title` without the warning is the
  name and stays as written, as does its `aria-label`.
- `"pull-request-label"` (#404) holds the words around GitHub PR Status's
  labels that join a pull request's number, title or branches with bb's
  words of its state by ", " or line breaks (bb 0.52
  `plugin:github-pr-status/app`), read piece by piece only on the
  plugin's own elements (`src/pull-request-labels.ts`; the plugin is the
  nearest `data-bb-plugin`): the status icon's `aria-label` in a thread's
  row ("Pull request #{name}, {label}": "Pull request #12, open, checks
  failing"), the `aria-label` of the badge's link in the composer and of
  the thread's info row ("Pull request {name}: {label}": "Pull request 12:
  Open, Conflicts with main, auto-merge on"), the `title` of a pull
  request's row in a thread's menu, card and info section (one line each:
  "#12 <title>", "<head> → <base>", "Worktree {name}", the states), the
  `title` of the one pull request's card row ("<title> (Open, Checks
  failing)", read where a bracket splits the title from bb's states), the
  `title` of the icon inside the badge's link and the states on the second
  line of the icon's tooltip. `{name}` is the number or the worktree's
  tag, `{label}` the states: each piece one of bb's words by its exact or
  context entry ("Open" there is the state, a context entry of the plugin,
  also where the plugin shows it alone: the info row's pill, the icon's
  title), or an attention label around the base branch, the branch as
  written ("Conflicts with {name}", "Behind {name}" of the table place
  `pull-request-status`; the status icon's lowercased "conflicts with
  {name}" and "behind {name}" of this place), joined as the language
  writes a list ("、" after Chinese or Japanese). The title, the branches
  and the number stay as written; a title holding ", " stays whole. A
  label with a piece that is none of bb's, or one the language lacks,
  stays English whole. The chip of the badge's link in the composer's
  banner writes the state after the number as a text of its own ("PR #" +
  "12" + " · Draft", bb 0.52 `Qt`, #434): that last text reads the state
  by the same word, bb's " · " kept ("PR #12 · Черновик"), there and in
  the one pull request's row of a thread's card (`Is`); bb writes no
  " · Open" there.
- `"update-action"` (#437) holds the actions of Settings → Updates around
  names: "Retry {name} on {name2}" (a provider's CLI on a machine), "Retry
  on {name} now", "Check {name}'s CLIs again", "Retry failed updates on
  {name}" (a machine), "Update {name} to {name2}" and "Retry {name} update
  to {name2}" (a plugin and its version, a release or a branch's commit's
  short sha). bb names each action's button there by its state and the
  action in one screen-reader label (bb 0.52 SettingsView `Fo`: "Failed ·
  Retry Codex on Studio", "Update available · Update Tasks to 1.2.0"),
  which `src/update-hints.ts` reads piece by piece on that button only
  (`Fo`'s span in a `[data-updates-domain]`): the state by its entry (one
  of bb's nine, "Failed", "Update available", …), the action by its exact
  entry ("Retry the download") or by an entry of this place with the
  names read from the action, only the actions of the button's row (a
  machine's, the name the row shows; a plugin's; bb's own rows hold none),
  of those that read it one way the one with most of bb's words; the
  names as written, bb's " · " kept. A hint with a piece none of these
  reads stays English whole. The button's visible tooltip ("Retry") and
  label ("Update") are bb's words alone.

An entry holds when its English with the place's names in place of
`{name}` (`{name2}`, …) is the whole hint, character for character, as bb
builds it. Such an entry has `{name}` (only bb's own causes of an answer
without the person in `notice-row`, #410, may have none: they read the
cause in a warning's sentence, never a place), and only in a place with several
names `{name2}` and `{name3}` in turn, each once, with English words between
them (in `usage-machine` anything but nothing, one space too); one English spelling and one form, and its
translation holds each of them exactly once, in any order: a name is never
dropped or doubled. Besides the names an entry may hold one `{label}`:
bb's own words beside the name, with something of bb's between them
("Install {name} — {label}" of "Install Acme — 41 installs"). The hint
still holds the place's name, and the label is what is left between the
entry's words (one line, no blank edge), translated like a template's
`{label}`, piece by piece (in a skill's badge the providers bb names,
kept as written, #245); the translation holds `{label}` exactly once.
Where an entry without a label holds too ("{name} installed — Built in"
beside "{name} installed — {label}"), it goes first. A place may tell
the label its hint holds: the wrapper around an automation's switch holds
the reason after the switch's own hint and nothing else, and the
automation's other hints hold none, so an automation named "QA. Settings"
is never read as "QA" and a reason. `bb i18n translate`, without the page,
reads such a hint where the label is bb's throughout ("Disable QA. Already
ran. Edit to reschedule.": "QA" and bb's reason), besides the reading of
the whole name. No other
placeholder. The same English may have an entry for several places ("{name}
actions"). An unknown field on any template, an unknown place, another
placeholder or the same place and English twice fail `npm run dict`. The
review sheet lists these entries with their place.

Entries with `"place": "usage-window"` are no name hints: they hold the
texts and hints of the sidebar's usage panel, see
[The sidebar's usage panel](#the-sidebars-usage-panel).

`dict/exclude.json` is shared by all languages. It lists English fragments of
sentences that bb splits with a link or inline code: translating such a piece
alone gives a half-English sentence, so it stays English. No template reads
one either, as no exact entry does (#478): ru's `On {name}` read the pairing
screen's lead "On the server machine run " as «На the server machine run»
before. A fragment whose
line reads whole in a language with a [context entry](#context-dependent-translations)
beside the link leaves the list instead (context entries refuse an excluded
key): every language gives it an empty exact value, and the context entry
translates it in its line only (#330, #469, #475). A fragment that a
[row](#sentences-split-into-pieces) takes stays on the list: a row may use an
excluded piece. `src/split-lines.test.ts` fails on a line of bb's whose
fragment stays English while the rest of it is translated (#474).

### Context-dependent translations

One English label sometimes needs another translation in one place of bb:
"New" over the unread messages of a thread is plural in Russian («Новые»),
"New" elsewhere is not («Новое»). The optional `dict/<lang>/context.json`
holds such entries, each with exactly one condition:

```json
[
  { "en": "New", "ru": "Новые", "ancestorAriaLabel": "New messages",
    "note": "the divider above unread messages in a thread" },
  { "en": "Clean", "ru": "Без конфликтов", "siblingText": "Mergeability" },
  { "en": "Default", "ru": "По умолчанию", "settingsSection": "Providers" },
  { "en": "Read", "ru": "Прочитано", "timelineRow": "lead" },
  { "en": "open", "ru": "открыть", "siblingIcon": "ArrowUpRight" },
  { "en": "merged", "ru": "влит", "markup": "github-pr-state" },
  { "en": "Image", "ru": "Образ", "plugin": "environment-modal-sandbox" }
]
```

- `ancestorAriaLabel`: an element around the label has this aria-label.
- `siblingText`: an element or text next to the label's element reads this
  text; for text, also a piece of text next to it inside its element. A
  label's text and its hints (`title`, `aria-label`, ...) see the same
  neighbours.
- `settingsSection`: the label is in the settings section with this title.
  bb marks a section with `data-settings-anchor="<title>"`.
- `timelineRow`: the label's part of a row of a thread's timeline; `lead`
  is the row's first piece, bb's lead (`[data-timeline-row-id] span[title]`,
  not a link to a thread). "Read" before the path of a file the agent has
  read is a participle in Russian and German («Прочитано», "Gelesen"); the
  same "Read" anywhere else keeps the general entry («Читать», "Lesen").
- `siblingIcon`: an icon of bb's next to the label's text, in the same
  element, has this name, bb's `data-icon` on the icon's root; a text in
  an element of its own beside the icon is not next to it (the Tasks
  plugin writes a linked project's name so after the same arrow). bb
  0.52 writes the hover hint "open" of a recent file (a new tab's file
  search) and of a recent page (a browser tab's start page) beside its
  arrow `ArrowUpRight`, in place of the time; every language translates
  it there only, with no general entry, since the GitHub plugin writes a
  lowercase "open" as a state ("open", "draft", "merged", "closed") and
  as the value of its search qualifier `is:open`, which stays as written.
- `markup`: the label is the word of one of bb's shapes, named in
  `CONTEXT_MARKUPS` (`src/context.ts`), each a selector of the element
  that holds the word as a text node of its own (`CONTEXT_MARKUP_SELECTORS`
  in `src/translate.ts`), all but the last three in the GitHub plugin
  (`[data-bb-plugin="github"]`, #221):
  - `github-pr-state`: a pull request's state, in its header and in the
    list: bb's Badge (`div.rounded-md`) led by the state's dot, an empty
    `span.rounded-full`; "draft", "open", "merged", "closed".
  - `github-issue-state`: an issue's state in the list, the span after the
    dot in the menu button that changes it (`button[aria-haspopup="menu"]`);
    "open", "closed". Its own shape, since an issue and a pull request
    may take another gender (Russian «задача открыта», «PR открыт»).
  - `github-review-decision`: the Badge right after a pull request's
    state; "approved" ("changes requested" and "review required" are
    exact keys).
  - `github-review-state`: a review's state in Activity (the span after
    the reviewer's name, after the avatar) and in Reviewers (the span at
    the row's end); "approved", "commented", "dismissed" ("requested
    changes" and "review requested" are exact keys).
  - `github-issue-state-choice`: a choice of an issue's state, the dot
    and "Open" or "Closed" as a text node beside it (#235): an item
    (`role="menuitem"`) of the menu of the list's state button, and the
    span (`items-center gap-2`) of an option of the select on an issue's
    page, which the select's trigger shows too. They read as the issue's
    state (Russian «Открыта», «Закрыта»), where the general "Open" is the
    action («Открыть»).
  - `github-suggestion-hint`: the hint beside a search suggestion's value
    under the filter, the span right after the value's
    (`GITHUB_SUGGESTION_SELECTOR`): the qualifiers' hints ("opened by"
    beside `author:`, #235), which have no general entry, so a label or a
    title of the same words keeps them.
  - `github-list-header`: a column header of the list of issues and pull
    requests, a span of its uppercase header row ("Assignee", #240,
    shorter where the general word is wider than its 80 px column); a
    label "Assignee" beside a label "Status" is none.
  - `timeline-row-status`: bb's status after a single row of an agent's
    work in a thread's timeline that failed or was interrupted ("error",
    "interrupted", #271): the last span of the decoration right in the
    row's title, mono and dimmed (`TIMELINE_ROW_STATUS_SELECTOR`, bb
    0.52 thread-detail `yL`, `mL`), the duration before it in a span of
    its own. A plugin's lowercase "error" (a state, a tone, a value) and
    an agent's piece of a row that reads "error" are none.
  - `mention-relation`: a thread's relation badge in the composer's
    mention menu (#302, bb 0.52 composer `lO`), bb's Badge pushed to the
    row's end, its word in `span.min-w-0` (or the full and the short word
    in a span each): "parent", the thread the one being written is a
    child of. The row's hint "<title> · parent" reads the relation as its
    badge does. Its other words ("child thread", "same parent", "same
    environment" and the short "same env") are exact keys; a lone
    "parent" elsewhere, bb's fallback in a timeline row for a change that
    names no parent, is no badge and keeps its row entries.
  - `account-active`: the Account Pooler's badge "Active" (#315, bb 0.52
    `account-pool` `vl`), the filled `span.rounded-sm` right after the
    plan's badge in an account's row and in its details dialog
    (`ACCOUNT_ACTIVE_SELECTOR`), on each account selected for new
    conversations (one per provider, or several where the pool spreads
    them), a badge of one account each. bb's general "Active" names several things in its lists and
    filters (threads, automations, tasks) and reads plural in Russian,
    Ukrainian and Spanish («Активные»); the badge reads as one account
    («Активен», «Активний», «Activa», Portuguese «Ativa» like «usada» of
    the same row). German, Chinese, Japanese and Korean read the general
    word and have no entry.
  - `queued-sender`: bb's "From" before the sender of a queued message in
    its row (#389, QueuedMessagesList `Ut`, the first span of
    `[data-queued-message-sender]`), in the words of the line's hint "From
    {name}" (`queued-sender` of the name hints; a test keeps the two
    alike). The general "From" is a word of other places (several
    languages keep it English, Russian «С»); the row reads this entry only.
  - `workflow-run-time`: bb's word after a run's time on the line under
    the run's name in the workflows plugin's panel of a run ("elapsed",
    "total", #366, bb 0.52 workflows `Or`): the line's first span,
    `[data-detail-scroll-area="workflow-panel"] > div.mt-2.tabular-nums >
    span:first-child`, for a run without agents. With agents the count
    comes first and the line is a [row](#sentences-split-into-pieces); a
    row of the time and the word alone would read any value before such a
    word (a GitHub login "@elapsed" before " on GitHub").

  The search suggestions under the plugin's filter show "open", "closed"
  and "merged" after the same dot, in a plain button, as the values the
  query gets (`is:open`), and a label of an issue may be named "open"
  (a Badge without a dot): neither is one of the shapes, so both stay as
  written. A suggestion's value (a state, a person, a label, a
  repository), and a label, a title or a login anywhere in the plugin,
  is kept as written against any entry, the user's included
  (`GITHUB_SUGGESTION_SELECTOR`, `GITHUB_CONTENT_SELECTOR`, see [Names you gave](#names-you-gave)). Every language translates all the words of a shape at once, so
  a badge never mixes languages. A new shape needs code: a markup's name
  is checked by `npm run dict`.
- `plugin`: the label, a text or a hint, is inside the part of the page
  that this plugin draws, the nearest element with bb's `data-bb-plugin`,
  whose value is the plugin's id (bb puts it on a plugin's surfaces and on
  the menus and dialogs they open). The Modal sandbox plugin
  (`environment-modal-sandbox`, #407) writes "Image" for a container image:
  the heading of its menu in the composer's picker and the `aria-label` of
  the image picker in its settings. bb's general "Image", an image's
  fallback `alt` in a message, is a picture (Russian «Изображение», German
  "Bild", Chinese 图片); inside the plugin Russian and Ukrainian read
  «Образ», German "Image", Japanese イメージ, Chinese 镜像 and 映像, as the
  plugin's "Images" and "Add image" do. Spanish, Portuguese and Korean use
  one word for both and have no entry. A part of another plugin inside it
  is that plugin's.

Every condition compares with bb's English, never with a translation: the
divider's aria-label already reads «Новые сообщения» when its "New" is
translated, and the plugin reads it as the "New messages" it replaced. The
section anchor is an attribute the plugin never translates.

A matching entry wins over the exact key of `core.json` or `src/`, which
keeps the translation for everywhere else; with several entries of a key the
first that matches wins. The same rules hold as for exact keys: whole labels
(a trailing mark is carried over, "New:" → «Новые:»), text and hints alike,
never inside [protected areas](#what-is-never-translated). A translation
equal to the English text keeps the label English in that place. `note` says
where the entry is meant for; it is shown in the review sheet. An unknown
field, an empty translation, a placeholder (in the key, the translation or
the condition), no or two conditions, a key of `dict/exclude.json`, and the
same key with the same condition twice fail `npm run dict`; a key or a
condition missing from the string snapshot gets a warning (bb may have
renamed it, and the entry would never match). A language without
`context.json` is translated exactly as before.

The condition is checked when the label is rendered or moved: an aria-label
or a sibling that bb adds or changes later around a label that stays in
place does not translate the label again.

### Sentences split into pieces

Some sentences bb renders as several text nodes: a timeline row is
"Waiting for approval" + "to run" + `ls -la` in three spans, the delete
dialog says "Its" + **3 child threads** + "will be deleted too." Translated
piece by piece they read half English («Ожидание одобрения to run ls»), and
the English word order rarely fits. The optional `dict/<lang>/rows.json`
translates such a row as one unit:

```json
[
  { "en": "__BB_NODE_A__Waiting for approval __BB_NODE_B__to run __BB_FIXED_C__",
    "de": "__BB_NODE_A__Warte auf Freigabe __BB_NODE_B__zum Ausführen von __BB_FIXED_C__",
    "note": "timeline: a command waiting for approval" },
  { "en": "__BB_NODE_A__Its __BB_NODE_B__{n} child thread __BB_NODE_C__will be deleted too.|__BB_NODE_A__Its __BB_NODE_B__{n} child threads __BB_NODE_C__will be deleted too.",
    "zh-CN": "__BB_NODE_A__该对话的 __BB_NODE_B__{n} 个子对话__BB_NODE_C__也将被删除。" }
]
```

- A marker stands for one text node of the row, in the order bb renders
  them, and opens a slot that runs up to the next marker. Letters go A, B,
  C, …; whitespace-only nodes between pieces are not pieces.
- `__BB_NODE_X__text`: a piece bb writes. Its English must read `text`
  (whole, after the same normalization as a key; `{n}`, `{name}` and
  `{list}` as in [templates](#templates-with-numbers-and-names), a
  `{list}`'s counts translated by the language's count templates); it then
  shows slot X of the translation. Words move between slots to fit the language's word
  order (Japanese «実行の承認を» + «待っています：» + command). A slot may
  be empty, but an empty piece still takes room where bb spaces its pieces
  with CSS, so entries avoid it. A row's last slot without a `{name}`
  also takes a piece that goes on with the later concepts of a [work
  summary](#work-summaries-of-several-concepts) ("Explored" + "3 files, 1
  search, edited 2 files"): it matches what comes before them and shows
  their translation after its own.
- `__BB_FIXED_X__`: a value (a command, a tool, a path). It matches any text
  and keeps it unchanged; the slot is empty in `en` and in the translation.
  A count that bb writes in the browser's number format ("20,001",
  "20.001", "20 001") is such a value too: the file preview's note of a
  long file, "Showing the first <n> of <total> lines.", and the Diff tab's
  "Too large to display (<n> changed lines)." (#218, #222). A fixed slot
  has no plural form, so those sentences are worded around the count
  without agreeing with it (Russian «Показаны первые строки: 5 000 из
  6 000 в файле.»).
- Spaces: where the translation has no whitespace right before a marker
  (`正在等待批准__BB_NODE_B__以运行`), the whitespace-only nodes bb put
  between the two pieces are emptied; where it has, they stay. A space is
  never added, and the whitespace at the edges of a piece is bb's and
  stays: "Too large to display (" ends right before the count, so the
  words before the count end there too («… (20 001 — число изменённых
  строк).»). bb's one-line timeline rows space their pieces with CSS (a
  4 px flex gap) and ignore those nodes; there a glued boundary keeps the
  small gap, and it reads glued where the row wraps and in dialogs.
- `|` in `en` separates spellings, `|` in the translation separates plural
  forms in CLDR order, chosen by the last `{n}` of the English, as for
  templates.
- A `{n}` reads a count as a template's does: a count the browser grouped
  with a no-break space, a narrow no-break space, an apostrophe or (where
  its number format groups so) a dot ("1 000", "1’000", "1.000.000") only
  where no entry lays over the pieces with digits, a comma-grouped count
  or a decimal first, and only as bb wrote it with one such mark
  throughout, never an ASCII space; its plural form comes from the whole
  count ("1 001" is one in Russian) and it passes through as written
  (#400).
- `note` says where the entry is meant for; the review sheet shows it.

Safety rules, checked by `npm run dict`, the dictionary tests and again when
the plugin loads (an invalid entry is dropped, the row stays English):

- The translation has the same markers as `en`, each exactly once, in the
  same order and of the same kind, nothing before the first one, and its
  fixed slots stay empty. A translation can only fill the text nodes bb
  rendered: it never adds, removes, moves or re-parents a node, never
  writes markup, and a marker never reaches the screen (a slot containing
  `__BB` is rejected).
- A row needs two slots or more and one literal English piece; placeholders
  must exist in `en`. Unknown fields, duplicates, empty translations and a
  plural form that leaves every piece empty fail.
- A row is matched on consecutive pieces of one small element: the
  piece's own element or one of the two above it, the smallest that holds
  the whole row. An element with more than 16 pieces or 64 text nodes (a
  list, a whole page) is not searched, and when a smaller element already
  holds all the translated pieces, a value from outside it (a button next
  to a paragraph) never completes the row. Nor does a row cross the
  controls bb renders (#164): a translated piece in a button, a link
  (`a[href]`) or an element with the role of one control (an item of a
  list, a menu or a tree, a tab, a checkbox, a radio, a switch) has the
  whole row in that control. Two
  buttons side by side, such as the Git panel's branches "New" and
  "branch", are two labels, never «Новая ветка»; a value in a control of
  its own (a thread's link, a mention) still completes the row around it.
  Where bb gives a link its address or takes it away, or gives an element
  a control's role or takes it away, the rows around it are read again,
  as where bb adds or removes a node there; so are they where bb turns a
  link into a mention (`data-prompt-mention`) or a mention back into a
  link, and the link's text is read again too (#248).
  One exception, for an entry marked `"trailingSibling": true`: its last
  slot, a fixed one, may be the
  element right after the element of its other pieces ("Sent to" in its
  span, then the recipient's thread link), when nothing but whitespace
  stands between the two, that element is a mention (bb's link to a
  thread, a file or a person, `data-prompt-mention`) and holds only this
  one piece. Any other element there (a label, code, a name, a button
  under `translate="no"`), another element in between or a second piece
  in it leaves the row English; such an entry must end in a fixed slot
  (`npm run dict` fails otherwise). The most specific entry wins
  over a shorter one and over the exact keys of the pieces; a piece
  already in another translated row is never taken. A piece in a
  [protected area](#what-is-never-translated), under `translate="no"` or a
  plugin name can only be a fixed slot, and whitespace there is never
  emptied: user content is never rewritten. A fixed piece the plugin had
  already translated alone gets its English back. A value a placeholder
  takes over keeps bb's spelling, spaces included. A piece with a `{name}`
  matches only as bb wrote it: single spaces around the English words and
  no space at the edge of the name ("for foo<tab>in<tab>bar" is not a query
  and a folder), else the row stays piece by piece. Whitespace at an edge
  where the piece starts or ends with an English word is bb's spacing and
  does not count (" at me.getbb.app" for "at {name}").
- A timeline row's lead tells whether the pieces after it are an agent's
  words ("Ran" + a command) or bb's ("Status" + "Waiting for approval" +
  "to run" + a command). When bb changes the lead in place ("Ran" into
  "Status", as when React reuses a row's nodes for another row), the
  pieces after it are read again as on a first render (#249): a
  translation of ours that turns out to be an agent's words gets its
  English back, a piece that stops being one is translated, alone or in
  its row, and so is the row's `title`.
- When bb changes a piece of a translated row (the row turns into "Running
  ls"), adds, removes or replaces a node anywhere in the row's element, or
  changes a text between the row's first piece and its last (a word
  written into a `<span> </span>` between two pieces, in whatever element
  of the row's it is, #228), the row dissolves: its pieces get their
  English back and are translated again, alone or as the row anew. A fixed
  piece bb changes (a command, a thread's title) and a text before or
  after the row in its element (a timer) keep the row standing, unless bb
  empties or fills them, or they now fit other slots of the row entries
  than before (a value that now reads "branch" after "New" starts a row of
  its own): the row is then read again. Each piece keeps the English bb
  last wrote, so turning translation off restores exactly that.
- A row's value that bb renders after the row's words (#227), a file's
  name filled into an empty text or added between the words later, at any
  depth, translated as a label of its own or not, or the recipient's
  mention after "Sent to", joins the row: when bb adds or removes a node,
  turns a text from whitespace into words or back, or changes a text so
  that it fits other slots of the row entries, in an element where a row's
  word looked for its row and found none, the row's words there look
  again. So does a word bb moves into its row that shows a translation of
  ours, and a piece bb moves out of its row takes the row apart, also
  where bb took the row's element off the page first; a row word where the
  piece lands may take it then (a mention bb moves on to another
  "Sent to", or one that stayed where bb rendered the row's words anew off
  the page). The element of a row taken apart is read again whole, so
  words bb adds around a row make the longer row ("Showing the first " and
  " lines." around "1 of 2"). Each row word looks for its row first
  without writing anything: a row that holds a piece it would take is
  taken apart when the word comes before that row's first translated
  piece, and so is one that a row word bb adds would take a piece of, in
  whatever element bb adds it. A fixed piece of a row is such a word too
  where it reads as a word of another row (a thread named "branch" when bb
  adds "New" before it, even where "New" is too deep to reach it), and a
  row a word finds waits for a piece before that word that shows a row of
  its own first (bb filled "assigned to" before "branch"), unless a row
  read before that piece holds a piece of its row; a piece of the row the
  earlier piece shows (a count) stays that row's. Such a piece waits
  where it looked for its row, as on a first render, and so does one that
  finds no row there: when bb takes the row that holds its piece apart,
  in the same update too, it takes its row (bb puts "Waiting for approval
  to run New", changed off the page, back beside "branch assigned to
  parent": «Новая ветка», as on a first render, #250). Then the pieces
  of the rows taken apart and the words that found a row are read in document
  order: the page reads as a first render of it would. A row bb moves is
  read again where it reads otherwise than when it was found, or is no
  longer found as it was from its first translated piece (a mention that
  lost its mark, a space no longer locked, a piece before it that shows a
  row of its own, a count bb lifted nearer to the words before it, which
  now take it first): bb changed it off the page, where the plugin sees
  nothing. Such a row is taken apart and read again as on a first render,
  also where that reads the same (its first piece deeper than a search
  reaches, a piece that finds a row another one holds a piece of), and
  its pieces are written anew then. A row bb puts back as it was stands
  again, also after bb showed other nodes in its element, and moving a
  standing row writes nothing, also in the update its timer ticks or its
  command changes in. A text that shows a translation of ours stands for
  its English while it still shows it, so bb writing the user's word for
  a label ("branch" for "Settings") as its new English is a change of the
  text too; what bb changed in a text off the page counts as it reads
  when bb puts it back, also where bb changes it again in the same update
  or before the next one (a custom element's callback when the plugin
  writes a hint). A callback that takes the element the plugin wrote to
  off the page in a walk, or an element around it, ends the walk there:
  the element it was taken out of is read whole in the next update, as
  one bb moved in (#251), so a row in that element that bb changed off
  the page reads as a first render too (one further out does not, see
  [Known limitations](#known-limitations)). Only the elements
  above bb's change are looked at, once
  per update, each element read once, and only where a row stands or
  waits: a list of labels, an agent's streamed words or a count that
  ticks read no row, and a timer after a row writes nothing and keeps one
  row however often bb renders the row anew. A text bb changes that no
  row read, with no row word waiting above it, is not read at all, nor is
  its old value: a message bb streams away from rows costs a walk up the
  elements above it. A change of a text a row read reads it as it is
  now; one below a row word that waits reads its old value too, once. A
  text longer than any piece (a message) is kept only as blank or not,
  never copied, and searched for a word once per update, however many
  rows around it read it (some synthetic changes cost more, see [Known
  limitations](#known-limitations)).
- A user translation of a piece of a row ([your own
  translations](#your-own-translations)), a literal one ("Open") or the
  whole text a placeholder piece reads ("files in src"), wins over the
  row's translation (#171); a piece counts where its label reads the
  user's entry, also one without the piece's trailing mark ("and discard
  your unsaved changes" for "…changes?"). A row with a fixed slot is then
  still told by its entry, but read piece by piece: each translated piece
  is a label of its own (the user's word for theirs, the dictionary's or a
  context entry's for the others, English where none has one), and bb's
  whitespace between the pieces stays. Its fixed slots keep their values
  as bb wrote them, as in a row translated whole: a file named "Settings"
  in "Open <file> and discard your unsaved changes?" stays "Settings" next
  to the user's word for "Open", and so does a file named "Open", since a
  value is never a label, not even for the user's entries. Only the
  spelling of an entry with such a piece is read piece by piece, and a row
  without one is translated whole as before. A row read piece by piece is
  found where and as the row is found without the user's entries (the most
  specific entry, never a piece already in another row), a row without a
  fixed slot too, so rows that share a piece meet as they do without them:
  "New" after "Waiting for approval" + "to run" stays the command there,
  also before "branch". A user entry that unprotects a label (the name of
  a [third-party plugin](#third-party-plugin-names) the user translates)
  lets that label be a translated piece of a row, as anywhere else.

Times are never translated: bb writes them with the browser's locale
(`toLocaleTimeString`), which already matches the language when the switch
is on "auto". A row holds one only as a fixed slot, as written (bb
connect's "since " + time, #413: «с 10:42»), and templates translate only
the word around them ("Today,
8:40 PM" → «Сегодня, 8:40 PM», «今天 20:40» in a Chinese browser), for the
formats of every browser locale a language serves ("8:40 p. m." in Latin
American Spanish, 下午8:40 in Singapore Chinese; a test runs them through
`Intl`), the same
way as the relative times of `patterns.json` keep bb's numbers. Reformatting
the time would disagree with every other date bb shows.

### Reviewing a translation

A native speaker reviews a language from its review sheet in
[`l10n/`](l10n/README.md) ([Русский](l10n/ru/README.md),
[Deutsch](l10n/de/README.md), [简体中文](l10n/zh-CN/README.md),
[日本語](l10n/ja/README.md), [Українська](l10n/uk/README.md),
[Español](l10n/es/README.md),
[Português (Brasil)](l10n/pt-BR/README.md), [한국어](l10n/ko/README.md),
[繁體中文](l10n/zh-TW/README.md)): every string
of the dictionary next to its English original, where bb shows it and the
dictionary file it comes from, strings kept in English marked as such, the
templates with their plural forms, the context-dependent translations
with the place each applies to, the sentences translated as one unit piece
by piece, and the window titles with their screens. No JSON to read. Corrections go into the
language's native review issue (Simplified Chinese:
[#34](https://github.com/arzner/bb-plugin-i18n/issues/34), Japanese:
[#77](https://github.com/arzner/bb-plugin-i18n/issues/77), Ukrainian:
[#82](https://github.com/arzner/bb-plugin-i18n/issues/82), Spanish:
[#87](https://github.com/arzner/bb-plugin-i18n/issues/87), Brazilian Portuguese:
[#93](https://github.com/arzner/bb-plugin-i18n/issues/93), Korean:
[#98](https://github.com/arzner/bb-plugin-i18n/issues/98), Traditional Chinese:
[#102](https://github.com/arzner/bb-plugin-i18n/issues/102)) or a new issue.

`npm run dict` writes the sheets of every language in `dict/` (generator:
`scripts/review-sheet.mjs`); they are committed like `src/dictionaries/`, and
CI fails when they are out of date.

### Adding a language

A pull request that adds a language is measured against this list. Every
item is done in that pull request unless it says otherwise.

1. **Code and glossary, before translating.** The code is a language subtag,
   with a region when the script or variant matters (`zh-CN`, `pt-BR`).
   Write `dict/<code>/GLOSSARY.md` first: the core terms (thread, agent,
   worktree, provider, …), the rule for plugin names, and the form of
   address (Russian «ты» or impersonal, German „du“, Chinese 你, Japanese
   polite です・ます, Ukrainian «ти» or impersonal, Spanish «tú» or impersonal, Brazilian Portuguese «você» or impersonal, Korean polite 합쇼체). Translate from the English source strings; another
   language's dictionary is reference only.
2. **Dictionary sources and generated output.**
   - `dict/<code>/src/bb-X.Y-NN.json`: the strings of the current snapshot.
     `npm run strings -- --todo <code> --out todo.json` lists them by tier;
     translate tiers 1–3 (see [docs/RELEASE.md](docs/RELEASE.md), step 2);
     tier 4, the developer plugins, stays English, as in every language,
     except "On this page" (Theme Preview's heading): the template
     "On {name}" would read it half-English, so every language has the
     exact entry (`src/dictionary.test.ts`).
   - `dict/<code>/core.json`: strings seen at runtime (`[]` to start).
   - `dict/<code>/patterns.json`: every template of the other languages, with
     the plural forms in the CLDR order of the new language.
   - `dict/<code>/context.json` (optional): the
     [context entries](#context-dependent-translations) of the other
     languages that the new language needs too, where its glossary settles
     the wording.
   - `dict/<code>/rows.json` (optional): the
     [row entries](#sentences-split-into-pieces) of the other languages, in
     the new language's word order; an entry the language cannot fill
     confidently stays out, and its row stays English.
   - `dict/<code>/titles.json` (optional): the [window titles](#window-title)
     of the other languages, in the words the dictionary uses for the same
     labels. A title equal to its English is left out.
   - `npm run dict`, then commit `src/dictionaries/` and the review sheet in
     `l10n/<code>/` with the sources.
3. **Code.**
   - `src/locale.ts`: the code in `ALL_LOCALES` and its native name in
     `NATIVE_NAMES`. A code with a region serves only the browser tags that
     `SERVED_TAGS` lists for it: `zh-CN` serves `zh`, `zh-CN`, `zh-SG`,
     `zh-MY` and `zh-Hans`; `zh-TW` serves `zh-TW`, `zh-HK`, `zh-MO` and
     `zh-Hant`. A Traditional tag never falls back to Simplified, nor the
     reverse. A new regional code needs its own rule there.
   - `src/messages.ts`: a message catalog. Its `languageWord` (the word for
     "Language") also titles the settings section, as "<word> · Language".
   - Tests: the language's entries in the per-language tables of
     `src/dictionary.test.ts` (labels from live thread screens, exact keys
     over templates), the catalog in `src/messages.test.ts`, the browser tags
     in `src/locale.test.ts`.
4. **A script the plugin has not seen yet** (today: Latin, Cyrillic, Han,
   kana, Hangul).
   - `TRANSLATED_SCRIPT` in `src/translate.ts`, so the collection of missing
     strings skips text in that script.
   - Full-width marks after a value (`ENDS_IN_CJK` in `src/translate.ts`) and
     the same matching in `tools/livecheck.mjs`, if the language writes them.
   - A font: locally `fc-list :lang=<code>` must list one; in CI each job
     `livecheck (<language>)` installs a pinned `fonts-noto-cjk`
     ([.github/actions/cjk-font](.github/actions/cjk-font/action.yml): from
     the Actions cache, with `dpkg -i`, no apt; the pin in its
     `fonts-noto-cjk.env`, which the Docker image installs too) and checks
     `fc-list :lang=<code>` for zh-cn, zh-tw, ja and ko. Add the new language
     to that check and to the image's (`docker/livecheck/Dockerfile`); a
     script Noto CJK does not cover needs its own pinned package in both.
5. **Live check and the CI coverage gate.** Both pick up every `dict/<code>`
   on their own; there is no list to edit. Run `npm run livecheck` locally
   (it alone sees the agent-thread screens), fix every clipped label, and put
   the coverage from `report.md` into the pull request. `main` has no
   coverage for the new language yet, so its first pull request is not
   compared; after the merge a drop of more than two points fails CI.
6. **Screenshot.** Add a shot of the language to `marketplaceShots` in
   `tools/livecheck.mjs`, generate it with
   `npm run livecheck -- --shots screenshots`, check it for private data, and
   add it to the "Screenshots" section of this README. The marketplace
   gallery (`bbMarketplace.screenshots` in `package.json`) holds six
   languages, the most widely spoken, each on a different screen; a new
   language replaces one there only if it is spoken more widely.
7. **Language lists.**
   - `package.json`: `description`, `bb.description`, `keywords`.
   - `PLUGIN_OVERVIEW.md`: "What you get", the languages of the switch, and
     "Things to know" (awaiting a native speaker's review).
   - `README.md`: the language table at the top, with "awaiting a native
     speaker's review".
   - `docs/RELEASE.md`: the `--todo` commands, the form of address per
     language, the commit message example.
8. **Version.** A new language raises the minor version in `package.json`
   and adds a `CHANGELOG.md` section (see [docs/RELEASE.md](docs/RELEASE.md),
   step 4).
9. **Review sheet.** `npm run dict` generates `l10n/<code>/` (see
   [Reviewing a translation](#reviewing-a-translation)); it is committed with
   the dictionary and linked from the native-review issue.
10. **Native-speaker review issue.** Open "<code>: native speaker review"
    together with the pull request, like
    [#34](https://github.com/arzner/bb-plugin-i18n/issues/34) for zh-CN: the
    glossary decisions worth a second look, the review sheet, and when it is
    done (the "awaiting a native speaker's review" notes are gone). The pull
    request links it but does not close it. It needs a person: an agent
    never closes it.

A language appears in the settings once its dictionary has strings.

## Commands

```
bb i18n stats [--locale L]               collecting state and collection size
bb i18n missing [--locale L] [--limit N] untranslated strings, most frequent first
bb i18n clear [--locale L]               clear the collection
bb i18n translate "<text>" [--locale L]  the translation of one string and its entry
```

All commands accept `--json`.

`translate` shows what the plugin does with that exact string and which
entry decides, and lists the [context entries](#context-dependent-translations)
that translate it differently in some places (`context:` lines, `context` in
JSON): your own (the user dictionary), the shipped dictionary with
its file (`core` for `dict/<code>/core.json`, `src` for a batch in
`dict/<code>/src/`), a template from `dict/<code>/patterns.json`, or no
entry. A text with a trailing mark names the key without it, and an entry
that keeps a label English says so. Without `--locale` it uses the language
the bb window used last (a window reports its language when it loads in
focus, on a switch and when it gets focus again); in English every string
is "no entry", and before any window has reported it asks for `--locale`.
A text that is the name of a [third-party
plugin](#third-party-plugin-names) gets a `plugin name:` line
(`pluginName` in JSON) with the plugins it names, and one a [name
hint](#templates-with-numbers-and-names) translates in its place gets a `name hint:`
line per place (`nameHints` in JSON) with the name the place has to show; a
plugin's page shows a built-in plugin's name in the language's words, and
so does that line (a name a third-party plugin shares with a built-in one
reads as the third-party plugin's there: without the page the command
cannot tell them apart). A text a window's button in [the sidebar's usage
panel](#the-sidebars-usage-panel) translates gets a `usage panel:` line
(`usagePanel` in JSON) for its text, its tooltip or its aria-label.
`--locale=L` works too. Text starting with `--` goes after `--`, except
`--help` and `-h`, which bb itself takes:

```sh
$ bb i18n translate "Settings:" --locale de
text:        Settings:
locale:      de
translation: Einstellungen:
source:      src, key "Settings" (dict/de/src/bb-0.50-01.json)
```

The plugin also ships an agent skill (`skills/i18n/SKILL.md`), so an agent
thread knows these commands.

## Development

```sh
npm install
npm test          # pure logic, DOM in jsdom, backend on the SDK harness
npm run typecheck
npm run dict      # rebuild src/dictionaries/ and l10n/ from dict/
npm run build
```

`vitest.setup.ts` lets each test worker's event loop turn before every test
(#322): vitest's worker reads the answers to its own RPC calls, which time
out after 60 s, only when its loop turns, and a file's synchronous tests run
back to back without one. Under host load such a file would end the run with
`Timeout calling "onTaskUpdate"` though every test passed.

A DOM test costs about as much as its page holds: jsdom's selector engine
takes milliseconds for each element the translator walks, which it matches
against bb's long selector lists (`USER_CONTENT_SELECTOR` holds 178, 31 of
them with `:has()`, which jsdom answers by searching the element's subtree),
and more for each hint the translator writes and each text bb changes in
place, which match every ancestor against them (a text or a hint the walk
reaches knows from the walk that none above it is a name, #402). So a page
of a hundred cards takes seconds, and a busy host makes that several times
longer. Keep each case under vitest's 5 s with room to spare (#372): a test
over many independent cases gets a case each (a plain `it` per case, or
`it.each`), a page holds what its check needs (bb's rows in view, a limit
plus one), a wait for one of the translator's timers runs on fake timers,
and only a test whose size is the point (bb's cap of 100 CSV columns) gets a
timeout of its own, with the reason beside it.

A test file that needs Google Chrome starts it with `vitest.chrome.ts`
(#454): `chromeForFile()` for a whole file (a `beforeAll` of its own),
`startChrome()` inside a case. A try gets 30 s (a start takes 0.2 s on an
idle host and once took over 10 s, vitest's hook timeout, on a loaded CI
runner), and a failed or stuck try is followed by one more with a fresh
Chrome; the hook or case gets room for both (`CHROME_START_BUDGET`). There
is no global timeout. Without Chrome the file's cases are skipped, except in
CI.

A form's controls named like one of its members hide that member on the
form (`<form><input name="matches"></form>`: `form.matches` is the input;
`name="parentElement"` turns a climb up the page into a cycle), and a
page's named forms and images hide the document's
(`<img name="createTreeWalker">`, `<form name="body">`). So the plugin's
modules read the members of a node or a document through `src/dom.ts`,
the prototypes' members (#414, #436, #433): `dom.closest(element, s)`,
not `element.closest(s)`; `dom.maybe.attribute(row, "id")` for
`row?.getAttribute("id")`; `dom.getElementById(document, id)`. A value
typed as something that is never a form nor a document is read directly:
a text, an element of another kind (an input, an `h1` a query by tag
gave), a window, a record of the plugin's. `src/dom-reads.test.ts` runs
TypeScript's checker over the project's modules and fails on a direct
read of a value whose type may be a form or a document: an interface of
lib.dom on the form's or the document's prototype chain (`Element`,
`ChildNode`, `HTMLDocument`, …), a class that extends a form, also as a
type parameter's constraint, in `Readonly` and its kin, in a union or an
intersection, or a type built from lib.dom's members that one fits
(`Pick<Document, "body">`). A read there is a property access, an index,
a destructuring (by its source, nested with its default), an `in`, a
`for…in` or one of the reflective reads the test lists (`Reflect.get`,
`Object.hasOwn`, `Object.prototype.hasOwnProperty.call`, …). The lint
goes by the types: a value typed `any`, or by a type of the plugin's
own that a form happens to fit, and a reflective read under another
name are not seen. It names the files it leaves out (`src/dom.ts`, the
plugin's own React panel). jsdom has no named properties:
`src/form-controls.test.ts` stands in with own getters. In Chrome,
`src/form-controls-chrome.test.ts` names a form's controls after every
member of a form but `constructor` and checks the translator's walks and
climbs on start, as bb adds the page and as bb writes it anew;
`src/document-names-chrome.test.ts` names a page's images after every
member of the document but `constructor` and checks the same with a
dialog's title found by id, the window title and both stylesheets. A test
that counts or replaces a member does so on the prototype
(`Document.prototype.createTreeWalker`), where `src/dom.ts` reads it. The
live check's scan reads the page the same way (#361).

`node tools/measure-summaries.mjs` measures bb's work summaries on a phone
without a bb (#471): it builds 11,141 summaries of one, two and three
concepts, closed and running, translates them with the checkout's engine
and measures them in Chrome with bb's CSS and its Inter at 15 px against
the 326 px of the row's title at 390 px. It serves bb's `/assets/` to the
page, so the fonts load (over `file://` they do not, and a fallback font
measures Latin and Cyrillic too narrow), and its widths match the live
check's. It measures each summary as one text, a closed step's header; a
group's header of two pieces (bb's `gap-1` between them, the rest in
`font-medium` while it runs) takes a few pixels more. It weighs each summary by how often it is likely seen (`WEIGHTS`:
exploring, editing and commands with small counts first; a summary of
several concepts in progress, which bb 0.52 shows nowhere, weighs
nothing); `--out` and
`--base` compare two checkouts, `--list <lang>` names what is cut, `--text
<lang>` measures a wording.

`npm run livecheck` checks the translation on a real bb: it starts a
throwaway bb of the snapshot's version on port 39886 with its own data
directory, installs the plugin from the checkout, creates a few demo agent
threads, and reports per language the coverage of visible labels, the English
strings left and the translated labels that get clipped where the English
text would have fitted, with screenshots. A label counts as translated where
it is a translation of the dictionary or a template, or where the plugin
wrote it over bb's English and the plugin's own engine, run in the page,
writes it so: a work summary (#280), a text of a place, which the plugin
translates by the place's name hints around a name the page shows ("Install
«<plugin>»", "Open in <editor>", a queued message's notice, a retry's status
part by part, `nameHintMatcher` in `tools/livecheck-screens.mjs`, #452), also
a title tooltip, and a timeline row's title of one piece with bb's duration
or status after it, read and joined by `src/summary-status.ts` as the
translator reads it ("Datei gelesen (13s)", a hook's error «… (Fehler)»,
#464): in a `title` only, as bb wrote it (a provider's message may end in a
space), its piece as the row reads it (the row's lead by its context entry,
its exact entry with or without a trailing mark, its spaces squeezed, no
longer than the translator looks up; only where none reads it a tool's
name after bb's lead and one space, where bb shows no status, or a
warning's or an error's row), never by another place's reading. It measures
a label by the element whose own text it is, and a label whose words sit in
a child element (a clamped `<p>` around a `<span>`) by the element that cuts
it, listed apart (#72); bb's English of a cut label is laid out on the
label's twin in a copy of the page's part around it, with bb's English in
every text the plugin translated there (the translated pieces of a line
beside it give it its room, #383; also the row pieces it emptied), never in
the page's own nodes, whose every change the plugin would take for bb's
(#356); a label in the top layer has no copy, and its cut translation
counts.
Every description of the plugin catalog is measured that way on the
Plugins page, in a hidden copy of a card's description at each card width
the page shows, also those on cards no screen shows (#448, the screens
`<route>-descriptions` where no card the page shows cut it first). The translated placeholders of
empty inputs and textareas are measured too, with the placeholder's font
against the room Chrome gives it (an input's width, a textarea's lines),
counted only where bb's English placeholder fits the field's twin in a copy
of the page's part around it in bb's English (an approximation of bb's
English layout; where the copy has no twin of the field, the field
itself), and listed apart as clipped placeholders (#336). It looks at desktop widths and at
the compact phone layout of the bb mobile apps (390×844, with the drawer and a
thread's long-press menu open); the phone numbers are reported apart as
`<language>@390`. It opens the sidebar's usage panel (#206, bb 0.52's
`provider-usage` in the sidebar's footer) on the home screen at desktop
widths (`home-usage`) and in the phone's drawer (`drawer-usage`), each
scored inside the panel only: the throwaway bb signs in to no provider and
stores no key, so without provider logins (CI) it shows its own labels and
Account Pooler's empty state, and with the agent threads' logins this
machine's provider accounts, picked in the panel's source menu: their
windows where a provider reports them, else bb's word why not (an
account's name and plan are not scored, and the screenshots mask the
names). Nor is the name of a usage location (a machine's, an Account
Pooler's) where its picker's label of bb's says it is one, as the plugin
keeps it (#443, `usageNameMatcher` in `tools/livecheck-screens.mjs`). The window title of each route's screen is read too
(#110): counted apart from the labels as translated (the plugin's
translation of bb's title, by the language's title entries at that address)
or left English (with "no entry" where none covers it there), and a thread's
title, a name a person gave, is not counted; where the check knows the
thread, its screen must show the thread's own title (#106). On its throwaway bb it queues two messages on a thread
of its own, scheduled two hours on (#393), and checks that thread's queue
folded (`queue`, the header's status and countdown) and open
(`queue-open`, the rows), each scored and measured on its own, in both
layouts; then it writes the translation of each of bb's statuses of a
waiting message into a hidden copy of the first row's line and counts the
ones cut where bb's English fits (`queue-statuses`, `queuedStatusClips`
and `QUEUE_STATUSES` in `tools/livecheck-screens.mjs`), the scheduled ones
beside the countdown. A run with routes on its command line checks the
queue only when asked for with the word `queue` among them. With agent threads it then opens bb's dialogs and menus
in every language (a thread's delete and archive dialogs, the same for two
threads, the Monaco editor's prompts, an agent's approval and question
cards; `tools/livecheck-dialogs.mjs`) and reports them in a table of their
own that CI never sees. `--base <url>` uses a running test bb instead,
`--no-threads` skips the agent threads and the dialogs. See the header of
`tools/livecheck.mjs` for all options.

It never touches the bb you work in, at ports 38886 (its server) and 38887
(its host daemon) (#346). It refuses either one as `--port`, as the
throwaway bb's host daemon on the next port, and as the port of `--base`
(and an empty `--base`, and the ports fetch and browsers refuse to use).
Every bb command it runs gets a data directory of the run's own: the
throwaway bb's, or with `--base` an empty `cli/` in the run's temp
directory, so the bb CLI never reads your bb's config (whose `serverUrl`
would win over the test bb's address) or its token. With `--base` the CLI
is told that the host daemon listens on the port after `--base`'s, as bb
lays them out; its default would be 38887. Chrome is kept off both ports
at any address (`--host-resolver-rules`, without a proxy): a page, the next
hop of a redirect, a fetch, an image or a WebSocket that goes there fails as
`net::ERR_NAME_NOT_RESOLVED` before a connection is made, and the log names
it ("kept the browser off …"). The bb CLI follows a redirect of the test bb
by itself, so the start address is not enough there either: every Node
process a run starts (the CLI, the throwaway bb and the Node processes and
worker threads it starts, npm) gets `tools/livecheck-netguard.cjs`
preloaded through `NODE_OPTIONS` (`--require`), and that makes each
connection to either port fail before it is made, whatever leads there;
the check's own process has it too. A child whose parent sets
`NODE_OPTIONS` of its own goes without it. A route of the
command line that leaves the origin of the bb it is opened on is refused.

Two of its screens are the settings of experiments, Settings → Plugins →
Account Pooler and → bb harness (#328): the throwaway bb turns on the bb
harness experiment and the Account Pooler plugin, and gives its machine an
Account Pooler token, before any screen (`EXPERIMENTS` in
`tools/livecheck-screens.mjs`). On those pages the check opens Account
Pooler's "Advanced" section and expects the switch threshold and the token's
row there, opens the account selection and bb harness's "How the agent calls
tools" menus (each scored as a screen of its own, `<screen>-<name>`), picks
every option once so that the select's fixed width is checked with each
label, then picks the option selected before again and reloads the page to
see that bb kept it, and opens the API key form of bb harness's first model
provider that takes a key, without saving anything (`ROUTE_STEPS`). On a bb
given with `--base` neither experiment is turned on, no pool token is minted
and no option is picked (the experiments must be on there already; its agent
threads and dialogs, and the plugins they enable, still run unless
`--no-threads`). Visible: the account selection, the switch
threshold, the machine token ("issued … · never used"), the empty pool with
its sign-in buttons, and bb harness's configuration and model providers, not
signed in. Not visible: pool accounts (they need a real login, and every
Claude Code thread of the run would go through them), a signed-in model
provider of bb harness (a stored key would make bb harness an AI service for
thread titles and commit messages), a subscription sign-in (it would start
one with the provider), and the early-adopter note, which bb shows only while
the experiment is off. The other menus of these pages are left to the
popover pass (#132). The key form's placeholder is measured like every
placeholder (#336).

Three more screens are plugin pages with their Capabilities (#363):
`/plugins/workflows`, `/plugins/agent-annotations` and
`/plugins/bb--mcp-gateway`, which the throwaway bb gets by turning on the
Workflows and Agent Annotations plugins and the MCP connections experiment
(`mcpGateway`; MCP connections registers its agent tools and its command only
with it on). Between them they show every kind of row: agent tools with
long descriptions, a command with its summary, a skill, a mention provider
("Mentions with @"), app surfaces. bb opens a plugin's details in the
secondary panel beside the plugin catalog, and in the phone layout as a
shelf over it, a dialog; there the details are the screen (`screen` in
`ROUTE_STEPS`, `PLUGIN_DETAILS`): only what is inside them counts, in both
layouts, and the shelf is not taken for a dialog covering the screen (any
other dialog still is). The catalog beside them is the screen of
`/extensions/plugins`. Before scoring, the check waits for "Capabilities"
(bb loads them about three seconds after the page) and opens every "Show
full description". bb cuts two labels there by design, so they are not
held to the English length (`UNCLIPPED_SELECTOR`, in every layout): a panel
tab's title (the plugin's name over the shelf, whole in its tooltip) and the
category link beside the publisher, which bb lets give way first (at 390 px
it cuts "BB Official" too).

Three more are the GitHub plugin's (#255): its panel's Issues and Pull
requests tabs (`/plugins/github/github`, `…/pulls`) and an issue's page
(`…/issues/livecheck/demo/12`), from a fixture: no account, no token, no
request to GitHub (`tools/livecheck-github.mjs`). bb 0.52 ships the plugin
without installing it, and the plugin reads GitHub only through the GitHub
CLI, `gh` on the PATH of bb's server. So the throwaway bb starts with a
stand-in for `gh` first on its PATH: it answers the plugin's reads from
the fixture (a repository `livecheck/demo` with open and closed issues,
open, draft, merged and closed pull requests, labels, one to three
assignees or none, an app as an author, comments; its times dated back
from now), each only in the shape bb 0.52 sends it, word for word (the
lists' GraphQL query, the blanks of its text aside; `auth status
--hostname github.com --active`; `issue view <n> -R <repo> --json
<fields>` with fields it knows), refuses everything else, a call that
would change GitHub above all (any method but GET, and on GraphQL's
endpoint, where a query is a POST, any but POST or GET, a GraphQL
document that is not queries only, `gh issue close` with its options
anywhere), never reaches the network, and logs every call but its `gh
--version`. That is the script's own answer, at once, logged nowhere:
the plugin keeps the first `gh` that answers it in 5 s, and tries
`/opt/homebrew/bin/gh` and `/usr/local/bin/gh` only after one that does
not. Where this machine has one of those, the check does not set the
plugin up (a problem, its screens not checked): an empty
`GH_CONFIG_DIR` and no token variables do not keep a real `gh` from the
machine's account, which it may read from the system's credential
store. bb puts the PATH of the
user's login shell first (it reads it with `$SHELL -ilc`), where a
profile may put a real, signed-in `gh` (`~/.local/bin`, Homebrew); so the
throwaway bb's SHELL is a stand-in too, the user's shell run as it is,
except that bb's read of the login PATH gets the stand-in's directory put
first in its command. Before bb starts, the check makes sure of all
that, as bb would see it: SHELL is the shell's stand-in and can be run,
each read of the login PATH through it succeeds, from the home
directory, and on each PATH bb would look `gh` up on, the first `gh` is
the stand-in and answers `--version` and the plugin's check of the
sign-in as the stand-in, in the plugin's times; otherwise no bb starts and
the run fails. The ports are checked once more after that, right before
bb starts. bb's server, the check's own `bb` CLI calls and the
stand-in get the same environment: the stand-in first on PATH, the
shell's stand-in as SHELL, an empty `GH_CONFIG_DIR` and none of the
variables of a GitHub token or host (an agent thread's commands still
run in the user's login shell, profile and all, as on any bb; the check's
prompts ask them for nothing on GitHub).
Then the check installs the plugin (`bb plugin install builtin:github`),
sets its `extraRepos` to the fixture's repository (no project gets a
GitHub remote, so no other plugin asks about the demo) and syncs (`bb
github sync`): that sync's lists must have come from the stand-in, with
every item of the fixture, or the plugin is disabled again and its
screens are not checked (a problem). At the end of the run every call
the stand-in refused is a problem, a write as such, but for the two it
refuses on every run, each in the exact shape bb sends it (a token, `gh
auth token --hostname github.com`, and GitHub PR Status's `gh pr view
[<branch>] --json url`, `expectedRefusal`). The plugin's routes are the
last of a layout's; at 1100 px the issues' list alone, for the panel's
header (Refresh, the sync's summary) in that room: the lists' rows are
laid out there as on the phone (their container is below 48rem), which
390 px measures with less room, as it does the issue's page. A route is the plugin's however its address is spelled (dot
segments, escapes, case, bb's redirect of `/tools/plugins/…`,
`githubPath`), and gets the steps of the route of GITHUB_ROUTES it
opens. From the first of them to the end of the
layout the check answers the browser's requests to GitHub itself, in
every page of the layout (a person's avatar is
`https://github.com/<login>.png`: a pixel for an image, anything else
fails); bb's plugin catalog shows a publisher's GitHub avatar, and its
initials where that does not load, so the screens before them stay as
they were. The column "Updated" counts its short times (`githubListTime`,
"12 ч") as translated. The lists' column headers have fixed widths and
let a longer word run over into the next column unclipped (#240), which
no clipped-label check sees: where bb shows them, a header that runs into
the next one's text (closer than 6 px) or wraps, where bb's English in a
hidden copy of the row does not, is a clipped label in child elements
(`plugins_github_github-columns`, `columnHeaderClips`). The query field's
suggestions (every qualifier and its hint) open when the field gets the
focus: the check focuses it, never types, scores them as a screen of
their own (`plugins_github_github-suggestions`) and leaves the field
again. The popover pass opens the plugin's menus there as on every
screen and picks nothing; a call that would change GitHub all the same is
refused by the stand-in and is a problem of the run. Each trigger key
opens once per layout; in the plugin the key holds the heading a trigger
stands beside, else the tab of its list, so its look-alike menus open
once each: the "Edit" of the assignees and of the labels, a row's "⋮" of
the issues and of the pull requests (#465). A trigger that shows one
text, which the plugin wrote over bb's English as the page recorded it
and which an entry or a context entry translates so, is not looked up in
the language's translations of the skip list by that text, whose other
English is another label; the skip list still reads its English and its
text as shown, a pair the page took by a template's shape alone is no
such English, and a trigger whose English changed under the same text
since it was listed is not clicked. zh-TW's state menus read 開啟, the plugin's
word for "Open" and for "Turn on", and open (#465). With
routes on the command line they are checked with the word `github` among
them, or for one of their routes; a bb given with `--base` gets no
stand-in, and a route of the plugin given there is opened as any other.

On every route's screen and every agent thread's, at desktop width (1500
px) and on the phone, and in the phone's drawer, the popover pass then
opens what opens a popup there (#132, `tools/livecheck-popovers.mjs`):
menus, selects, popovers and pickers (bb's drawers on a phone), by their
triggers' role and `aria-haspopup` only; at desktop width also the
context menus (a right click on what React gives an `onContextMenu`: a
thread's row, the sidebar footer's items), their submenus one level deep
(a hover on the item), the tooltips (a hover) and the title tooltips
(read: the browser shows a `title` as it is). The queue's screens, the
usage panels, the menus of `ROUTE_STEPS` and the dialogs of the run with
agent threads are checked by their own steps, and the pass adds nothing
there. Each popup is scored inside itself alone and closed with Escape,
twice at most; one that stays, or a trigger that leaves the page, is a
problem of the pass, and the route is opened again in a fresh page (so is
a screen left covered after its pass, and a route that is a fragment of
the page open before, which would keep its document); a problem names
the trigger by bb's label or its number, and what covers a screen by its
kind only.

It is generic, not a script per screen, and opens, never acts: no item of
what opens is ever clicked, nor a trigger a second time, and a trigger
stays closed when it is disabled, a link (it would leave the page), a
form's submit or reset button (wherever it stands: `form="…"`), a toggle
(`aria-pressed`: bb's "Maximize pane" toggles on a click and opens its
menu on a hover), an element that acts on a click by itself (a label,
which passes the click to its control, a summary, a native select, a
switch, a checkbox, a radio, a tab, anything checked or selected), an item of a menu already
open, inside another control (a click on it is one on that button, link
or menu item too), a text field, or its label says it acts (`SKIP_LABEL`: it deletes, sends, signs
in, installs, changes a state or a layout, or leaves bb; tested on bb's
English, which the check keeps for every label the plugin writes over, a
label built around a name too, on what `aria-labelledby` names, on the
whole of a long text, and on the language's translations of the list,
but not for the one text of a trigger that shows nothing else, which the
plugin wrote over as the page recorded it, by an entry of that English:
its English is known, #465).
The pointer goes onto a trigger first, at the point the click is to land
(the middle of its part in the window), for 450 ms, longer than bb's hover
delays; a popup that hover opens is scored and closed without a click, and
a trigger React gives a handler of the pointer coming on it is only
hovered (up to a second), never clicked. Else the trigger is read again with what is
at that very point, and one that changed, that the skip list now holds or
where the click would land on something else (it moved, a control inside
it, a cover) is left alone; else the button goes down and up there. Each trigger is opened once per layout, on the first screen
that has it, by the part of bb it is in, what it opens and its English
label (bb's frame and the "More" of every row of a list once; a disabled
one does not stand in for the next; in the GitHub plugin also by the
heading beside it, else its list's tab, #465), in the page's order: at most 12
triggers per screen, two submenus per menu, and 150 popups per layout,
submenus and tooltips included (`POPOVER_LIMITS`; `--popovers sample`: 4
triggers and 40 popups; `--popovers off`: none). CI runs the full pass:
about a minute and a half more per language.

report.md and report.json list the pass apart (`popovers`: per layout its
coverage, the English strings left, the clipped labels, what it left
closed and why, what it found nothing to score in, its time; screenshots
`<language>/popovers/<screen>~<kind>-<label>.png` only of a popover with
something to report), so the coverage of the screens stays comparable
with main's baseline. Names never reach it: a popover is named by its
trigger's label where that is one of bb's strings, else numbered; an
English text left is listed as one of bb's strings or as the template it
is an instance of ("{name} actions"), else as "none of bb's strings", and
a clipped label by its text only where that is a translation of the
dictionary. CI's gate fails on its clipped labels like on a screen's
(`--fail-on-popovers` of `tools/livecheck-gate.mjs`, on since #458); its
coverage and English strings left are not gated: the pull request comment
shows its table against main.

One action is taken, on the check's own throwaway bb only (#453, the
maintainer's decision), as a step of its own outside the pass, which
keeps its rule that it only opens: "Copy link" of a thread's menu, once
per layout (the context menu of the thread's row in the sidebar at desktop
width, on the home screen right after its pass, or at the end of the
layout when the home screen was not checked; its long-press menu on the
phone), so that the toast bb shows after it is scored inside itself like
a popover (`thread-menu~toast-copy_link`, of the kind `toast`, in the
pass's section). The thread is the first agent thread of the run, or,
without agent threads, a placeholder thread the check creates (as for
the phone's menu). From that click on, for as long as the page's document
lasts, the page's clipboard is the check's (`clipboardStandIn`):
`navigator.clipboard` and `document.execCommand("copy")` only record
what bb gives them, so the link reaches no clipboard, the browser's own
neither; the next route opens a new document. The step clicks only the
one item of the menu with its words whose English, as the page recorded
it before the plugin wrote over it, is "Copy link" (`markStepItem`): two
items with those words (a dictionary that gives another action the same
words) or one whose English is another, and nothing is clicked (a
problem). Only a toast with the step's title ("Thread link copied", or
"Failed to copy thread link", in English or the language's words)
counts; any other is not the step's. Once the toast was scored, what was
recorded must be one link of the page's origin with the thread's id in
its path. A missing toast, one that says the copy failed, or one
without a label is a problem of the pass. Without the pass (`--popovers
off`) there is no such step.

On its throwaway bb the check also turns the plugin's own collection of
untranslated strings on before the first screen (#133, `bb plugin config
i18n set collectMissing true`): every window of the run hands the plugin
what it does not translate, as a person's would, popovers and dialogs
included, through the same filter (bb's strings and templates only, no
names). Once everything was seen, it reads the collection of each
language (`bb i18n missing`, at most 500 strings, `collected` of
report.json and its own section of report.md). The baseline of main keeps
it, and the pull request comment lists the strings that main's baseline
does not have: a new bb release or a new screen shows its new gaps by
name, not only as a coverage percentage. Informational, never a failure.

Before the throwaway bb starts, its data directory gets bb's plugin build
toolchain (#425): esbuild and Tailwind at the versions that bb-app pins (read
from its server bundle), as bb would download them with npm at
`bb plugin install`, so the install builds the plugin without a download.
The check keeps one per set of versions in its cache
(`~/.cache/bb-plugin-i18n/toolchain-<versions>`, beside the bb-app it
installs; `LIVECHECK_TOOLCHAINS` moves it), installs it there once (npm, a
time limit per try, three tries) and checks it before each use as bb does
(its marker, each package at its version) and more (each package loads with
its native binary, esbuild's binary runs: npm that lost an optional platform
package exits 0, #347). CI keeps it in the Actions cache
([.github/actions/bb-toolchain](.github/actions/bb-toolchain/action.yml)),
the Docker image has its own. The seed is put only beside the code it was
checked against (`KNOWN_TOOLCHAIN_CODE` in `tools/livecheck-toolchain.mjs`:
a fingerprint of how bb names the directory and decides that a toolchain
there is installed, the pinned versions left out, every string and the
packages' names kept): a bb whose code reads otherwise gets none and
downloads its own, as before, and the log and `toolchain` in report.json
say why. The check of a toolchain also reads bb's marker as bb does (this
bb's pins) and wants each pinned package inside the toolchain itself; the
copy in the data directory is checked again where bb reads it, and taken
away when it fails, so the seed never leaves bb a directory it would
refuse. Two runs never repair one cached toolchain at once (a lock file of
its own, `.toolchain-<versions>.lock` in the cache, as the bb-app caches
have one: taken over only from a run of the check on this host whose
process is gone,
never removed when it is anything else, such as a link or a directory; such
an entry keeps the lock held until the install's time runs out, and the run
downloads its toolchain as before), the install has six minutes for all its tries (`--budget` of the
script; CI's action gives it seven), and `LIVECHECK_TOOLCHAIN_SEED=off`
turns the seed off (CI's action sets it when the install failed).

The throwaway bb's directory (`bb-livecheck-XXXXXX` in the temp directory:
its data, its log and the demo repository, some 60 MB) goes at the end of
the run, also after a failure or a signal. First bb is stopped, together
with what is left of the run's own processes (bb's workers and agents run in
sessions of their own), and nothing else is ever signalled. The directory
stays, with the reason in the log, while some other process uses it (an
editor, a shell) or bb does not stop. `--keep` leaves the bb running and
keeps the directory; the run prints how to stop the bb and remove it. On a
signal it stops the bb anyway and keeps the directory. A run that is killed
cannot clean up, so every run first removes what earlier runs left there: a
directory the live check made (its marker says so, or it holds only what the
check puts there), unchanged for a day, that no process uses (none names it
in its arguments or works inside it), whose run is gone and whose bb no
longer answers (`tools/livecheck-cleanup.mjs`). When something cannot be
read or told (a probe that times out), it stays; so does one with another
tool's marker. With `--base` the demo repository of the agent threads stays,
since that bb's project points there; a later run removes it once that bb is
gone. A `--base` run that fails before it asks for the project removes it at
once.

The demo agent threads leave their sessions in the home directory, among
the user's own (#341): Claude Code a transcript per session in a project
directory per working directory
(`~/.claude/projects/-tmp-bb-livecheck-XXXXXX-demo/<uuid>.jsonl`), Codex
a rollout per session (`~/.codex/sessions/YYYY/MM/DD/rollout-…-<uuid>.jsonl`);
`CLAUDE_CONFIG_DIR` and `CODEX_HOME` move them. Which are the run's only
the run knows, and only at its end: before it stops its bb, it reads the
events of each agent thread it created, where bb names the thread's
provider session (`thread/identity`, `providerThreadId`), and keeps those
ids in memory. Once its bb has stopped and its directory is gone, the files
of those ids go, and nothing else (`tools/livecheck-home.mjs`). Nothing goes
with `--keep` or `--base`, after a signal, when the directory stays, or
when the session of a thread cannot be told (its events cannot be read, or
name none): the run logs one line and the sessions stay for good. No run
looks at another run's sessions: a killed run's, and those of runs from
before this, stay where they are.

Each file goes only when it is the one file of that id where its CLI keeps
it (Claude Code: `<uuid>.jsonl` in the project directory of the run's demo
repository; Codex: the rollout named for the id, in a day directory of the
run's time), and records that session alone: a Claude Code transcript that
session id and no other and the demo repository as its one working
directory, with no directory of the session beside it (subagents, tool
results); a Codex rollout one `session_meta`, its first line, of that id and
of no parent (no subagent, no fork), in the demo repository, and every turn
there too. Whatever cannot be read, is a link or another user's, or has a
line that is no JSON stays; every directory on the way is reached without a
link, and a file is moved aside first and removed only while it is still the
one that was read, else put back. A project directory goes only when nothing
but an empty `memory/` is left in it. The CLIs' shared files are not edited
and keep their entries of a removed session: Claude Code's
`session-env/<uuid>/` and `file-history/<uuid>/` (a few bytes each), Codex's
`session_index.jsonl`, its databases (`state_5.sqlite` keeps a row per
thread with the rollout's path) and its emptied day directories. An
accepted limit: a person who continues one of the run's sessions while the
run goes on, in its throwaway bb or with the CLI (`claude --resume <id>`,
`codex resume <id>` in its demo repository), adds to that session, and what
they add goes with it at the run's end.

`findBbApp` installs each bb version it checks into
`~/.cache/bb-plugin-i18n/bb-app-<x.y.z>` (some 240 MB, `XDG_CACHE_HOME`
moves it) and marks it as used on each run, under a lock of that version
(`--bb-app` in such a cache marks that one). `--bb-version` and
`dict/source/meta.json` name an x.y.z version, or the run stops before any
path is made of it. Before a run, a cache goes, moved aside under its lock
first and checked again there, only when it is a directory of this user
named exactly `bb-app-<x.y.z>`, an install of bb-app at that version and
nothing more (its `package.json` says so, and it holds only what npm puts
there), no lock of its version is there (one is skipped, never taken over),
the version is in no worktree's `dict/source/meta.json` (a release thread on
the next bb keeps its own) and is not the one the run checks, `--bb-app` is
not in it, no process uses it, and nothing marked or changed it for 7 days.
When the worktrees or the processes cannot be listed (no git, or a copy of
the checkout), all stay; so does everything else in the cache: `toolchain-*`,
and a cache moved aside that did not go. Only the top of a cache is checked
against npm's shape: a file put deeper into the check's own cache
(`node_modules/bb-app/…`) goes with it, an accepted limit. None of these
cleanups ever fails the run: one that cannot do its work logs a line.

`npm run livecheck:docker` runs the same check in a container
([docker/livecheck/Dockerfile](docker/livecheck/Dockerfile): Node 24, Google
Chrome, the CJK font CI installs (the same pinned `fonts-noto-cjk` of Ubuntu
26.04, version and SHA-256 read from
[fonts-noto-cjk.env](.github/actions/cjk-font/fonts-noto-cjk.env), #417),
bb-app of the snapshot's version and its plugin build toolchain, one image
tag per version; what npm downloads there has three tries). Its other
fonts and its Chrome are still not the runner's (#69). It takes the same options except `--base`, `--bb-app`
and `--keep`, and writes the report to `--out`, by default
`livecheck-report-docker/`. The first run builds the image (a few minutes);
later runs reuse it, and a new bb version only adds its own layers.
`--rebuild` builds from scratch with a fresh Chrome.

- It always runs with `--no-threads`: no Claude Code or Codex credentials go
  into the container, so the agent-thread screens still need the bare-host
  run.
- The checkout is mounted read-only; only the report directory (and
  `--shots`) is writable.
- No port is published. Inside, outgoing TCP to ports 38886 and 38887 is
  rejected at any address, and every address of the host is unreachable;
  both are checked before each run without sending a packet to the host. The
  bb you work in cannot be touched.
- The throwaway bb uses port 39886 in the container's own network: the
  container run has no port conflict with a bare-host `npm run livecheck`,
  and both can run at the same time. Their reports go to different
  directories by default; keep them apart when you pass `--out` or
  `--shots`.
- Memory is capped at 3 GB (a full run peaks near 2.3 GB;
  `LIVECHECK_DOCKER_MEMORY` changes it).
- Images of old bb versions stay until removed:
  `docker image rm bb-plugin-i18n-livecheck:bb-<version>`. The throwaway
  bb's directory is in the container and goes with it; the scratch
  directory of the image build (`livecheck-docker-XXXXXX` in the temp
  directory) goes after the build, and one left by a killed build is
  removed by a later one, by the rule above.
- It needs Docker Engine on Linux for the current user and Chrome's Linux
  build (x86-64 only); like the bare-host run, start it outside a command
  sandbox. Rootless Docker is handled (the report then belongs to the
  host user too) but untested.

`npm run livecheck:smoke` tests the live check itself, so that a broken tool
does not read as a broken translation. In the same image and isolation as
`livecheck:docker` it runs the check five times: one screen in one language
(it must pass, with a report of the documented shape and a screenshot, and
bb's plugin build toolchain taken from the image: no download by bb or by
the check, unless the seed does not apply to that bb), with
something already answering on the throwaway bb's port, against a stand-in
server with a page that shows no translation, two translated pages covered by
bb's first-run guide and by a dialog, one whose connection drops, and a
translated page right after it, which must be scored, and opened once at
every window size (#85: Chrome commits its error page of a failed
navigation late, and the check opens the next route in a fresh page so
that it is not interrupted), and
against a stand-in server whose page redirects on its own origin and then to
a stand-in port of the bb you work in, which the browser is kept off like
38886 and 38887 (`LIVECHECK_BLOCK_PORTS`, #346): nothing may reach that port.
Those three runs must end in "Not checked" entries of the report, not in a
crash, and no covered page may be scored. The fifth runs the popover pass's
sample against stand-in pages (#132): menus in the sidebar and in two rows
of a list, more than the sample opens on a screen, a tooltip, a title, a
link, submit and reset buttons, a button of a form elsewhere and a toggle,
all with `aria-haspopup`, a menu that does not close and a link's context
menu that does not close. The stand-in records what opens: exactly the
expected menus, in order, at each width, and nothing that acts (no
request of a control, an item, a link or a form may reach it); the stubborn
menus are problems of the pass, not of the run. No run may leave a temp directory of the check
behind, and before the first-screen run the smoke plants six leftovers next
to it: that run must remove the two that may go (two days old, nothing uses
them) and keep the four that may not (changed an hour ago, in a process's
arguments, a bb still answering at its address, someone else's files under
such a name).
Each run writes its reports and logs to a new `smoke-XXXXXX` directory in
`livecheck-report-smoke/` (or `--out`). CI runs it on every pull request and
on `main` (job `livecheck-smoke`; the release waits for it). It is not part of `npm test` (it needs Docker
and the network); the pure parts of the check
(screens, template regexes, the in-page matching and clipped-label test,
coverage and report.json) are unit-tested there instead.

The images of this page, `docs/hero.png` and the social preview
`docs/social-preview.png` (1280×640, uploaded under the repository's
Settings → Social preview), come from the same throwaway bb:

```sh
npm run livecheck -- --keep          # leaves the throwaway bb running
node tools/repo-images.mjs --base http://127.0.0.1:39886
```

Look at every image before committing it: no account e-mail, no names.
The tool keeps off the bb you work in as the live check does (#424): ports
38886 and 38887 are refused for `--base`, a `--route` that leaves its origin
too, and Chrome cannot reach either port, by a redirect neither.

CI runs the same check without agent threads on every pull request and on
`main`, one job per language of `src/dictionaries/` (`livecheck (<language>)`
in `.github/workflows/ci.yml`; a new language needs no workflow edit). The job
`livecheck` merges their reports and is the verdict: it fails when a screen
could not be checked, a label is clipped, or the coverage of a language (on
desktop, or on the phone as `<language>@390`) drops by more than two points
against the baseline of `main`; the label
`coverage-drop-ok` allows a drop. Clipped placeholders do not fail it yet:
the comment lists the rows that have some, and report.md the placeholders
(`--fail-on-placeholders` of `tools/livecheck-gate.mjs` makes them fail
like clipped labels; CI does not pass it yet, #336). Clipped labels in
child elements (#72) do fail it, like clipped labels (`--fail-on-nested`,
since #442). Window titles left English (#110, the count of distinct titles
per row) do not: the comment lists those rows too. The baseline is `baseline.json` on the
branch `livecheck-baseline`: the coverage numbers of the latest green push to
`main`, committed there by the job `livecheck-baseline` (a branch does not
expire like a workflow artifact). Without it the coverage is not compared, and
the pull request comment opens with a warning. The verdict is kept up to date
in one pull request comment. The screenshots of a language are the workflow
artifact `livecheck-<language>`, the merged report is the artifact `livecheck`.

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
`src/patterns.ts` compiles templates, `src/context.ts` checks and matches
context entries, `src/rows.ts` checks, decodes and matches row entries,
`src/queued-status.ts` tells bb's status in a queued message's protected
row (the live check runs it in its page too),
`src/titles.ts` checks and matches window title entries,
`src/title-translator.ts` watches and restores the window title, `src/plugin-names.ts` holds the list of third-party plugin
names the server sends and the window reads, `src/plugin-catalog.ts` reads
and refreshes it on the server, `src/settings-search.ts` is the reverse index
of the settings search and `src/settings-search-ui.ts` its list in the
settings sidebar, `src/placeholder-style.ts` builds the
editor placeholder stylesheet, `src/locale.ts` resolves the language, `src/runtime.ts` is the shared frontend
state, `src/messages.ts` holds the plugin's own texts, `server.ts` is the
collection and the CLI, `app.tsx` is the content script and the settings
section.

## Known limitations

- A form whose controls are named like a member of a form (`id`,
  `title`, `children`, `matches`: a plugin's form inside bb) and a page
  whose forms or images are named like a member of the document
  (`createTreeWalker`, `body`) are read as any other: the plugin reads
  their members through the prototypes (#414, #436, #433), as far as the
  [lint](#development) sees its reads. Should a read still fail on a
  page that holds a form whose controls hide one of its members (the
  translator looks for one in the whole page, or the subtree off it,
  once something failed, and remembers a form it found), the node, the
  subtree or the step it was at is left as bb wrote it and the error goes
  to the console (`reportError`); the rest of the page is translated. An
  error on a page without such a form, also one a named image of the
  document would cause, ends the work in progress as any other error of
  the plugin.
- A sentence split by a link or inline code into several text nodes can only
  be translated piece by piece, unless `rows.json` has an
  [entry](#sentences-split-into-pieces) for it. Such pieces are listed in
  `dict/exclude.json` and stay English as a whole, on purpose. A row
  cannot translate a link's text (#164), so bb connect's line about the machine
  limit ("Your <host> account has reached its machine limit." + the link
  "Revoke a device you no longer use" + "in the dashboard, then try
  again.") stays English whole, its link too. The line after a rejected
  pairing ("getbb.app rejected the new pairing." + the link "Get a new
  code" + " and try again.") reads whole where the tail can go on from
  the link's verb, by a context entry next to the lead (ru, uk, de, es,
  pt-BR), and stays English whole elsewhere (#330). So do five lines
  of #469: the skills page's intro ("Trending agent skills from" + the
  link "skills.sh" + ". Install one and every agent you use in bb can
  run it."), Settings → Voice input without a microphone (the button
  "Check microphone access" + "to see available devices."), the iOS
  card of Settings → Mobile ("Install" + the link "TestFlight" + ",
  then join the bb beta to install the app on your iPhone."), the
  pairing screen of an outdated bb app (bb's reason + the link "Get the
  latest app" + "and it signs in for you, or enter a code below.") and a
  project's environment variables ("Managed in" / "Inherited from" + the
  link "global settings" + "."). A row could take a link only as a fixed
  slot, its words as bb wrote them, so a context entry translates the
  tail, or the link's words, next to the words before it, and those
  words too where the language's word order needs it; Japanese keeps the
  microphone's, the TestFlight and the pairing screen's lines English
  whole, Chinese the microphone's and the pairing screen's, where bb's
  space would stand inside the sentence or the tail would follow a Latin
  name without the space their typography asks for. Sentences that bb
  splits around a value (#474) read in one language by a row each, the
  value as a fixed slot: a plugin update that waits ("Keep using <version>
  and check again …"), a failed activation, the plugin's marketplace,
  Settings → Machines' move of the server, the pairing screen's `bb access
  pair` line, a project's GitHub token, the Browser settings' CLI line, the
  marketplace source's hint, New project's existing folder, cloning, setup
  and machine picker ("last seen <time>"), the first run's sign-in in the
  terminal and on the sign-in page's host, a thread's model fallback,
  context window ("12k / 200k tokens": bb's compact counts, a row each for
  a plain count, k, m and b) and plugin form fallback, the application
  link dialog, a browser tab an agent controls, the queue's count from bb,
  and plugin lines (Automations' timeout, Codex's hidden arguments, push
  notifications' hint, Storage & retention's disk space, Tasks' Active and
  Manage tabs, agent threads, a missing task and an attachment that did
  not upload, MCP connections' heading for screen readers, the composer's
  worktree chip with bb's "default"). A plugin update that bb blocks reads
  whole in every shape bb writes (#479): bb's reason (the plugin's
  `engines.bb` or `engines.bbPluginSdk` that this bb does not meet or that
  is invalid, or, with no reason, "<version> isn’t compatible with this
  bb."), the installed version as a fixed slot, and bb's " remains
  installed. Keep using it …", a row per reason; a reason no row knows
  leaves the paragraph English whole, also a range with a space at its
  edge, which no row's name takes. Templates read the range upgrade's line
  with a reason ("<reason> <version> remains installed.", one text); no
  template reads a reason alone, which would read in the paragraph where
  its row does not, so the other reasons under "Other requirements" stay
  English, each a line of its own. Where the value
  is bb's own label (a command's title under Settings → Keyboard shortcuts)
  or bb's words in a link (the first run's "your browser"), a row would
  keep it English, so context entries translate the pieces around it
  (#480: several titles are one text node, `titles.join(", ")`, read
  title by title, each by its own exact entry, never a template, and
  joined as the language writes a list, "、" after Han or kana; a title
  without an entry, a third-party plugin's command, stays as written; only
  between bb's words of those lines, `COMMAND_TITLE_PLACES` of
  `src/command-titles.ts`, also "Default shortcut left unbound: also used
  by" + the titles + ".", whose full stop Japanese and Chinese write
  full-width by a context entry);
  Japanese, Korean and Chinese keep the "your browser" line English whole,
  where the link would lead the sentence. Two more link-split lines read
  whole by context entries in every language (#475): Settings → Mobile
  without a route ("No route is ready yet. Set one up in" + the link
  "Settings → Machines" + ".") and bb account's failed revocation
  ("Signed out here, but getbb.app didn't confirm it revoked this server
  (" + bb's message + "). Remove it from" + the link "your dashboard" +
  "."), the link's words and Japanese and Chinese full stops included. The
  Account Pooler's hub line reads a lone machine named "no machines" (in
  any spacing: "no  machines" too, as keys are read with their whitespace
  collapsed) as bb's own "no machines" (no machine uses the hub): bb
  writes the same text for both.
- A plugin's overview on its page stays English as a whole (#368), the
  heading "Footnotes" that bb's Markdown renderer writes over a listing's
  footnotes included: it has the markup of an author's heading (see
  [A plugin's overview](#a-plugins-overview)).
- A third-party plugin's description is read in part by no template
  only once the server has read bb's catalog (#391): until then, in a
  window that has no list cached yet, a template of bb's may read it as
  before. A third-party description that is also one of bb's own strings,
  word for word, is translated, also on its own card (see [A third-party
  plugin's description](#a-third-party-plugins-description)). One that is
  word for word a label bb composes from a template rather than one of the
  strings of its snapshot keeps that label English wherever bb shows it.
- A machine's lifecycle message with a value in it (`Machine resume
  failed: <error>`, `Needs recovery: <error>`, the machine provider's
  failure, `Creating <provider>…`, Settings' `Cleanup failed: <message>`,
  #268) is translated around the value, a `{message}`, which stays as bb
  wrote it unless it is one of bb's own messages as a whole: the error
  comes from a provider or the system. Templates read labels of up to
  240 characters, counted with every run of whitespace collapsed into one
  space, and a `{message}` must be one line as bb wrote it: a message
  longer than that or with a line break inside its error stays English
  whole (a line break right after bb's "failed: ", outside the value, is
  read as a space and the message is translated on one line); the
  machine's status line holds the message
  with its status, platform and pairing time, so it reaches that limit
  sooner (a 213-character message is translated in the notice, its
  246-character status line stays English). The status line is split at
  bb's " · " before its pieces are read, so an error with " · " in it is
  read there piece by piece: a piece that is one of bb's labels ("Retry")
  is translated, and "Needs recovery: … Inspect its folder, then run …"
  keeps the hint English when the error before it has a " · ". The
  notice and Settings take the message whole. Among the steps of a
  thread's setup (the body of its setup row, #418) a machine provider's
  reason to wait is its own and stays English, like the setup's output;
  bb's steps there are translated ("Creating Modal Sandbox…", "Preparing
  Worktree…").
- Labels built from a template are only translated when `patterns.json` has
  that template. Labels split across several text nodes (a count in one
  `<span>`, the noun in the next) are translated as a whole only where
  `rows.json` has an entry for them.
- A [row entry](#sentences-split-into-pieces) can only fill the pieces bb
  rendered: it cannot add a space (a slot boundary without one in bb stays
  glued) and cannot remove the CSS gap between the pieces of a one-line
  timeline row (Chinese and Japanese rows show a 4 px gap there). A row's
  words look for it again only where bb changes something in an element
  they looked through: a row that comes together only because bb removed
  texts from a larger element (one with more than 16 pieces, 64 texts or
  256 elements when the words were read, a list) is found only when bb
  renders one of its words again. A row word whose search stopped at a
  match it refused (a "Sent to" shape without a mention, a value outside
  the words' element, pieces in two controls) waits only in the elements
  it searched: where its row could form above them later with a piece of
  a row standing there,
  that row is not taken apart and the order of bb's updates decides; it
  takes two entries that compete for the same pieces so, and no shipped
  entry does. An element with more than 256 elements
  in it (an icon's paths aside) is never read as a row. The hover hint
  (`title`) of a timeline row is bb's whole English sentence in one
  string; rows do not translate it.
- Rows are tested against a first render of the final page, also for
  changes bb 0.52 does not make. A few such synthetic changes still read
  otherwise or cost more, and stay so by decision (#311, #317, #252, not
  planned). The repro of each is a test that runs only with
  `ROWS_KNOWN_LIMITS=1` (`npx vitest run src/rows-dictionary.test.ts
  src/rows-dom.test.ts`) and fails there:
  - A row word that gave its piece to a row read before it does not look
    again once that piece became a translated piece of a third row, when
    bb then changes the piece (#311). That takes three entries whose rows
    compete for the pieces of one element. On bb 0.52 two at most do, in
    the long file's note ("Showing the first 5,000 of 5,001 lines.", whose
    "5,000 of 5,001" also reads as the question card's counter), where bb
    changes nothing but the two counts, fixed pieces of the note's row.
  - A row the plugin takes apart as it reads a text, not in a reading of
    the rows around bb's changes (bb put its first words in an element of
    their own off the page), leaves the row words waiting above its
    pieces as they were (#317): a row word there that would take a freed
    piece does not look again.
  - A row word that bb removes off the page leaves its element waiting,
    so later changes there read their old value. A text longer than any
    piece beside a row word (a command of more than 960 characters in an
    approval's row) is read more than once in one pass, and one with
    whitespace at both ends is searched for a word twice in one update,
    or again after a write of ours or a custom element's callback in the
    same pass (#252). In Chrome that is a few dozen microseconds per
    update: +23 µs below a stale wait as bb streams into a message of
    131,072 characters, +21 µs for 100,000 spaces (searched twice, where
    one search would do) against 100,000 characters with a word at each
    end (not searched), nothing measurable for a command of up to
    100,000 characters.

  Other synthetic changes of these kinds (more entries that compete for
  one element's pieces, a row taken apart outside a reading of the rows
  around bb's changes, a long text beside a row word) may read otherwise
  or cost more in the same ways; they are not tracked one by one. So may
  a walk that a custom element's callback cuts short further out than
  the element it took a node out of (#251 reads that element again, not
  the rest of the walk: an element that removes itself from a wrapper of
  its own still leaves a row after the wrapper as it read).
- A timeline row whose lead bb empties (its last text removed) keeps the
  pieces after it as that lead made them; bb 0.52 never does it. A lead
  bb changes to other words reads them again (#249).
- A timeline search row ("Searched for useState in src") is one sentence
  only while its query and folder are 240 characters or shorter, the limit
  of `{name}`; a longer one leaves the row piece by piece. bb writes
  `for <query> in <folder>`, so a query that itself contains " in " is cut
  at the last " in ": a folder with " in " in its name reads as part of
  the query.
- A [work summary of several concepts](#work-summaries-of-several-concepts)
  ("Explored 3 files, 1 search, edited 2 files, ran 1 command", #263)
  stays English whole where one of its concepts has no template of counts
  in the language (a concept a later bb adds, until the dictionary has
  it), as a closed step's header and in a row's hint; in a group's header
  bb's verb is still translated and the rest stays English ("Выполнено" +
  "2 commands, indexed 1 folder"). A name that reads like a summary to
  the end of a hint (a section named "Ran 2 commands, phase 2": "Ran 2
  commands, phase 2 section actions") is taken for one and its hint stays
  English. In a group's header without a row for its first concept ("Ran"
  + "2 commands, …"), the verb and the rest read as two labels, in
  English's order.
- On a phone (390 px) a closed step's work summary of two concepts is
  often wider than its row's 326 px in the translation where the English
  fits, and is cut with an ellipsis; the row's hint shows it whole (#396,
  #470, #471). The dictionaries use the shortest natural words for the
  common ones, and `tools/measure-summaries.mjs` measures them. Weighted
  by how often a summary is likely seen, about half or more of what is left is
  an exploration with a search beside another concept („Erkundet: 1
  Datei, 1 Suche; ausgeführt: 1 Befehl“, 332 px; «Explorado: 1 archivo,
  1 búsqueda; comandos: 1», 329 px), in every language. A summary of
  three concepts nearly fills the row in English and is cut in most of
  them. A single concept is cut only with long lists of several kinds
  («Изучено в сети: 12 запросов, 12 веб-страниц», 331 px;
  探索中：2個のファイル、2回の検索、2件の一覧, 327 px). Shorter words would be
  abbreviations or drop a count, so these stay cut.
- A sidebar hint with a name is translated by a template while the whole
  hint is 240 characters or shorter, the ceiling of every template; a
  thread title (up to 200 characters in bb) fits in "Collapse <title>
  threads". The name hints (the link over a thread's row, a group's menu
  and new-thread button, the places of #187 and #195) are compared with
  their entries instead, at any length, and so does `bb i18n translate`.
  A machine group's touch sheet names nothing in its own markup: its title
  is read as the machine's only while that group's menu button is the
  sidebar's one open menu, with the sheet's title as its hint. The
  hover hint of a group's new-thread button reads as its button only while
  Radix links the two (`aria-describedby` on the button); a tooltip
  without that link keeps bb's English.
- Settings → Usage translates the usage windows bb's `provider-usage`
  plugin names by their kind ("Five-hour limit", "Weekly · Opus"), those
  bb's `provider-acp` names by period ("Monthly usage"), and their reset
  times; a provider's own label of a window of another kind stays English
  unless it is a key ("Current session" is). A model's name stays
  as bb writes it, and so do the plan's badge beside an account ("Max",
  "Team", "Prolite") and the account's names (the provider's, the
  account's label or e-mail), kept like a [name you gave](#names-you-gave)
  (`PROVIDER_PLAN_SELECTOR`, `ACCOUNT_NAME_SELECTOR`). The usage panel in
  the sidebar is translated with entries of its own (see
  [The sidebar's usage panel](#the-sidebars-usage-panel)); a hint of a
  window there that does not read as bb's in exactly one way stays as bb
  wrote it, whole, and so do the panel's plan badge and the account's
  name.
- bb's labels in its path component ("Open file", "Show full diff" in the
  Diff tab, #215) are translated only where the path their button opens
  is no file called like the label: for a file "Open file" the link reads
  "Open file". A label bb
  writes through the component in a later version stays English until
  `PATH_COMPONENT_LABELS` lists it.
- A count that bb writes into a label of one string with the browser's
  number format reads as a template's `{n}` in digits 0–9 only, grouped
  with a comma or a dot ("1,000", "1.000"), a no-break or narrow no-break
  space ("1 000" in Russian, Ukrainian, French) or an apostrophe (Swiss
  German, #230). A browser that writes other digits (Arabic: "٥٠٠") or
  groups with another mark leaves such a label English: the Diff tab's
  "{n} changed lines." of a file whose diff loads on demand, and the CSV
  notes (#218); a `{name}` in their place would keep any count but also
  read words as one ("Showing the first 10 non-empty rows."). A
  "1.000" reads as a thousand where the browser's own number format
  groups with dots (#208), as a decimal elsewhere. A row's
  `{n}` reads a count as a template's does (#400), the grouped reading
  only where no entry lays over the row's pieces as before; a count bb
  writes with the browser's format in a text node of its own
  is a row's fixed slot (the long-file note, "Too large to display (…)",
  the Diff tab's and the Monaco editor's notes of a cut-off list, #230),
  read in any format. Those sentences are worded so that no word agrees
  with the count (a long file of one line reads "1 of 1", a cut-off diff
  "the first changed files: 300"). The Diff toolbar's hint of a cut-off
  diff ("Showing the first 300 changed files; shown slice: …") has a
  template for each of the eight ways bb spells its plurals; its counts
  are raw digits. The toolbar's summary of such a diff ("300+ files ·
  shown +12 -3", #236) is a row of its first two texts, the count a
  `{n}` whose plural form it takes («300+ файлов · показано:»),
  and the template "{n}+ file|{n}+ files" where bb shows no insertions
  or deletions; bb's "+12 -3" stays as written. A filtered diff's summary
  ("12 of 300+ files") and its hint ("… changed files match the filter")
  have a template with and one without bb's "+", the plural form by the
  total. The Monaco editor's "No files match “<filter>”" (#237) keeps the
  filter as typed; a filter with a space at its edge (" src") leaves it
  English, as any `{name}`.
- The hint of a right panel tab whose plugin's title, lowercased, reads
  "diff", "thread info" or "right" is bb's own hint of that name and is
  translated as bb's ("Show diff panel"). A plugin's title in the hint is
  lowercased, as bb writes it (#224).
- The hover hint "open" (#212) is translated beside bb's arrow icon only,
  the GitHub plugin's lowercase states only in its badges and review lists
  (`markup`, #221, see
  [Context-dependent translations](#context-dependent-translations)): a
  lowercase "open" anywhere else stays English, and so do the values of
  the plugin's search suggestions ("open" after `is:`), which go into the
  query. A user's entry for such a word is an exact key and applies
  everywhere but in a suggestion's value. A badge the plugin draws another
  way in a later version stays English until its shape is in
  `CONTEXT_MARKUP_SELECTORS`. The hints beside the plugin's search
  qualifiers ("state — open, closed, merged", #235) are translated, the
  values they list (`open`, `@me`, `assignee`, …) kept English in every
  language: they are what one types.
- A parent change that names no parent reads as one sentence (#213), but
  its hover hint (`title`) stays bb's English ("Docs assigned to parent"),
  like the hint of every row that holds a thread's title.
- The translation lives in the DOM, so on a window reload it disappears for a
  moment before it is applied again.
- The [window title](#window-title) is translated only on the screens listed
  there. A name in it (a skill's, an automation's) stays as bb writes it;
  only a built-in plugin's own page (`/plugins/<id>`), its settings
  (`/settings/plugins/<id>`) and a catalog shelf translate the name in
  the title.
  A catalog category that is not one of bb's labels keeps its shelf's
  whole title English.
- A third-party plugin name stays English only where bb shows it as a
  plugin (see [Third-party plugin names](#third-party-plugin-names)). Where
  bb shows it without a link, a description or its page, and outside the
  install dialog, bb's notices about an install or an update and the
  banner of plugins that are not running, the name is translated. A
  caption says that a name is a plugin's, not whose: a plugin of bb's own
  that shares its name with a third-party plugin keeps the English name in
  those notices and that banner too, and in its install dialog when its
  catalog entry also has the third-party entry's id, unless it is bundled
  with bb (`builtin:…`). These three places are read as bb 0.52 builds
  them.
- A `translate` or `data-bb-i18n-skip` attribute, or another marker of a
  [protected area](#what-is-never-translated), that bb or another plugin
  adds to or removes from an element after rendering it does not translate
  or restore that element again: the plugin watches the hints
  (`placeholder`, `aria-label`, `title`, `data-placeholder`, `alt`), not
  these markers, so the marker decides when the text is rendered or moved.
  A label of ours in an area marked afterwards keeps its translation until
  bb renders it again, moves it, the area or an element around the area,
  or changes a hint on one of them; then it gets its English back, like a
  label moved into a protected area, under `translate="no"` or into a
  [name you gave](#names-you-gave).
- A hint of ours that lands inside the prompt editor keeps its translation
  there: the plugin writes no attribute inside the editor. Once bb moves it
  out, it is put back or translated like any label of ours. If the plugin
  rebuilt its translation in the meantime (translation turned off, another
  language, new plugin names, a changed entry of yours), it no longer knows
  the hint, which keeps the old translation.
- A [name you gave](#names-you-gave) is kept only where bb marks it. bb 0.51
  shows names without a marker of their own in these places, where a name
  that equals a key is still translated: the project in the composer's
  project button and under a thread's or an automation's composer (the
  same element shows bb's "No project" or an environment's "Project
  checkout"), the project and branch rows of a thread's Info panel, the
  project in the command palette's thread details (one element with the
  time), the branch in the new-thread composer's branch button and the
  branch picker's "Current:" row (an action row, like "New branch" and
  "Checkout"), the branch picker of the git panel (its rows' values are the
  bare branch names), a thread's title while it is dragged in the sidebar
  (the same element shows bb's "3 threads" when several are dragged), an
  environment's name (bb shows its own fallback names in the same place), an
  automation's name outside its row and its page's heading (those two are
  kept since #195), and the parent or fork
  link above a child thread's composer. Common branch names (`main`, `dev`,
  `release`) equal no key. A machine's name is still translated where bb
  0.52 renders it with nothing that tells a machine apart (#185): a cloud
  machine (its provider's logo) under a thread's composer when no project
  is shown before it; the row there holds only optional chips in a
  container without a marker. A sentence of bb's that
  holds a machine's or a branch's name in one string ("Nothing to update
  on Server.", "Server is offline.", "Even with main", #165) keeps the
  name only through a template, and only while no other template reads
  the label: the template with the longer words wins, so a name made of
  bb's words around another template's slot is read by that one. A file
  named "DB cleanup failed" shows its upload status as the machine alert
  «Машина «Uploading DB»: очистка не удалась» (not «Загрузка DB cleanup
  failed»), a
  machine named "Open workspace in QA" its alert as «Открыть рабочую
  область в QA is offline», as a file named "pi update available" did
  with "{name} update available" before.
  The labels of a thread's screen around one free value next to one
  common word ("Close <tab>", "Collapse <card>", "From <sender>", "<short
  label> answer", "<machine> disconnected", "Open in <app>", "Switch to
  <server>") are read in their places only (#353, name hints), and so are
  a provider's labels of a tool built from its name, "Running <tool>" and
  "Ran <tool>", in the tool's row of the timeline (#358, see below). In a
  workflow's progress (#364), a phase its author named "Other work" reads
  as the workflows plugin's own phase of calls without one while it is the
  run's last phase with agents and the run has no such calls: the markup
  tells the two apart in no other way. A queued message's send
  time on a later day keeps the date as the browser writes it
  («Отправка: Dec 5 17:30»). A tab's label is no template's `{label}`
  in its hints, bb's own ("Terminal") included, since the panel's strip
  does not tell a file named "Settings" from a tab of bb's; the close
  button's hint "Close <tab>" says the tab's label as the tab shows it
  (#353). In a queued message's row, whose text is protected, bb's status
  is translated as above the queue (#352), but a failed turn's reason stays
  as written there (above the queue it is read like a label). bb's words
  of a retry's status are read from its end, by bb's shape (#390): "attempt
  2", and the time before it where it holds a clock's digits and the verb
  of the retry's kind. A plugin's hold ("held by <plugin> · <reason>") is
  read only after bb restarted, where no failed turn's reason comes first
  (the row's retry cell says so, or bb's "resuming at"); after a failed
  turn the reason, a provider's error that may hold "· held by …" itself,
  does not split from a hold one way, and all before the time stays as
  written, bb's "held by" too. Above the queue only bb's retry icon tells
  a retry, which a plugin's hold may show as its own: a status there that
  starts with "Held by " reads as the plugin's hold, and one of that start
  that ends in "· attempt 2" stays as written (a retry whose reason starts
  so, or a plugin's reason "attempt 2"). bb's time there is a clock's
  digits at the end, a mark of the day after them or not: a reason that
  ends in "· retrying at 17:30" while bb shows no time reads as bb's
  time (the status does not tell), and a browser's clock of other marks
  ("17 h 30" in Canadian French) is none, so the time of a retry's status
  with one stays as written (and so does all of a resume after bb
  restarted without a plugin's hold, which then reads as no status of
  bb's). A retry's status counts as English
  left in the live check where its reason is English (the provider's). The skills
  registry's descriptions are skills.sh's: each skill's author wrote it,
  bb fetches it at run time and its strings do not carry it, so no
  dictionary has an entry for one (#382), and they stay English as
  written, one that equals a label of bb's too (#391, [A skill's
  description in the registry](#a-skills-description-in-the-registry)).
  A file's name (#204) is still translated when it equals a key where bb
  0.52 shows it with nothing that tells a file apart: the label of a file
  preview's tab, with its hint, in the panel's compact strip of tabs
  (every tab there has the same markup, bb's own "Info" or "Diff" too)
  and for a pinned file of the thread storage (a tab without a close
  button), and a file attached to a message another thread or an
  automation sent (a chip without a marker under the message). A commit's
  subject (#210) is still translated when it equals a key in one place:
  the title a phone's screen reader hears for the sheet of a commit's
  "More actions" in the Info panel (a visually hidden heading of the sheet
  every menu opens on a phone, with nothing that tells the commit's apart).
- Settings, the Plugins page, machines, the server's move and the
  first-run guide (#273): the labels that wrap a free value in common
  words are read in their places (#375, [Names you gave](#names-you-gave)),
  but for the toasts of a machine suspended or resumed ("<machine>
  suspended"), which stay English on purpose; Settings → Updates' hints
  of a state and its action ("Failed · Retry <provider> on <machine>")
  are read piece by piece (`update-action`, #437). Where bb joins sentences of its own
  with someone else's text in one string, that text stays as written and,
  where no template holds the whole, the string stays English: the AI
  services' description with a service's own status message, a plugin's
  failed update or range offer with the server's reason ("Requires bb
  0.53. 1.2.0 remains installed."). With an automatic service
  selected, a successful test output in the AI services' description that
  holds ". Test failed: " is read by the failure's template: the phrase in
  it is translated and part of bb's text around it stays English.
  Several categories picked in the plugin catalog's filter are
  joined with ", " and stay as written in its hint ("Category: Design,
  Productivity").
- The composer, bb's toasts, the sidebar and the plugin forms (#273, part
  3): the labels around one free value are read in their places (#375):
  the composer's reason a send is blocked ("Configure <provider>", where
  the environment picker shows that provider; a provider's own reason
  stays as written), "Update to <version> failed", "<title> (<plugin>)
  stopped working.", "<plugin> is not running", "Search: <query>", the
  settings button's shortcut, a crashed plugin's composer or thread list,
  a provider CLI's failed install, a phone's recent thread ("Open <title>
  — <status>", the `thread` place). The toasts with no words of bb's
  beside them stay English on purpose ("<item> disabled", "Failed to
  disable <item>", "Couldn't save <file>"), and so do "<id> (not
  installed)", "<commit> (+3 commits)" and "<version> (build 42)". A
  file a plugin attaches that is too large shows bb's size error after
  "Failed to attach <file>: ", which a `{message}` reads only where it is
  one of bb's exact messages: that part stays English ("Не удалось вложить
  report.pdf: report.pdf is 40.2MB, over the 35MB attachment limit"); the
  same error on its own is translated. Where a label holds two names with
  bb's word between them, the first takes as much as the label allows:
  "Couldn't set up atlas on Linux on ARM." reads the project "atlas on
  Linux" on the machine "ARM", which a language that puts the machine
  first shows the other way round.
- Storage & retention (#273, tier 2, part 1) writes a size in bytes
  without a template ("512 B": a template needs two letters of English),
  so it stays as written where the size is a `{label}` of a longer
  sentence («Всё равно удалить «feat-login» (512 B)?»); the short lines
  spell every unit, bytes too. The panel keeps a thread's title as written
  (`STORAGE_THREAD_TITLE_SELECTOR`), and with it what the plugin puts in
  the same button: its badges in the list of threads ("pinned",
  "archived", which no entry translated before either) and the
  " (archived)" after a worktree's thread (translated before). Its
  sentences that bb splits into text nodes are rows ("3 worktrees found",
  "4 instances selected · 1.2 GB"), whose count bb writes with the
  browser's number format: a row reads it as a template does ("1,000",
  "1.000", "1 000" of a Russian browser, "1’000" of a Swiss one, #400),
  and the wording agrees with no count («Найдено рабочих деревьев:
  1 000»). A development instance's checkbox and menu ("Select <thread or
  folder>") are read in their place (#375); the toast after a worktree or
  an instance is removed ("<path> · 12 MB freed") stays English on
  purpose: a template around the free name would read "Project: SDK · 12
  MB freed" before "Project: {name}". The toast that sums cleanups finished within five seconds
  keeps its description English (the titles it lists with the size
  freed); its title, "3 storage actions completed", is translated. The external
  worktrees' confirmation with a worktree that has uncommitted changes, a
  lock or commits on no branch is one text of over 240 characters and
  stays English.
- The Docs, Tasks, Git, GitHub and GitHub PR Status apps (#273, tier 2,
  part 2): the labels that wrap a free name in a few common words are
  read in their places (#375, [Names you gave](#names-you-gave)): the Tasks
  plugin's row buttons, the Git plugin's "Viewed <file>" and "<machine> is
  paused", the GitHub plugin's "Expand <path> diff", GitHub PR Status's
  "Behind <branch>" and "Conflicts with <branch>", and GitHub PR Status's
  labels that join a pull request's states by commas or line breaks,
  piece by piece (#404); the Docs plugin's toasts ("Deleted <path>",
  "Moved <path> to <folder>", "Saved a copy as <path>") stay English on
  purpose, nothing of bb's beside them. The cards that a message shows for a task or a
  document are message content and are not read. A task's title in the
  list and on the board, a label's name in both and on the new task
  dialog's label button, and a pull request's title in GitHub PR Status's
  list and badge tooltip stay as written (`TASK_TITLE_SELECTOR`), so a
  title "3 agents" or "2 failing" is no count there; but where a board
  card shows the one working agent's preset by its name in the place of
  bb's "3 agents", a preset named like such a count is translated as one. A preset's environment reads bb's fallback
  "default" in the language's words ("Worktree · main · default"), also
  where a branch or a machine is named "default". A Docs toast whose name
  and message could split two ways ("Could not delete Plan: Q4.md:
  request failed") stays English, as other such labels (#352). The Tasks
  plugin's status "Todo" reads «К выполнению» and «До виконання» in
  Russian and Ukrainian (a column of tasks to do, also in the Plugins
  page's kanban picture), no longer «Задачи» and «Завдання», the
  plugin's name.
- The MCP gateway's remove card (#427) reads its "Also deleted" value as one
  label: with header names long enough to take it past 240 characters (two
  of 100 characters) it stays English.
- The automations, thread list, MCP gateway, Modal sandbox, bb harness and
  Account Pooler apps (#273, tier 2, part 3): the labels that wrap a
  free name in a few common words are read in their places (#375): the
  thread list's "In project <project>", the MCP gateway's "Clear
  <field>", "<connection> in this thread", "<connection> needs more
  access" and "<tool> on for agents", bb harness's sign-in buttons, its
  fields and a new account's heading. English on purpose: the thread
  list's drag chip "<environment> (3 threads)", the filter button with a
  project chosen ("Filters: Projects: QA; Status: Active"; statuses alone
  are translated), the MCP gateway's "<connection> in <project>" and "All
  projects but <projects>", and the Modal plugin's fields of a preset or
  an image a person named ("Large CPU", "Python Dockerfile"; the fallback
  names "Preset 1 CPU", "Image 2 Dockerfile" are translated). Labels that start with a free name
  before bb's words stay English too, so that "Project: {name}" keeps
  reading the composer's project button ("Project: SDK · off until turned
  on"): the MCP gateway's "<project> · off until turned on" and its
  server's probe line "<server> <version> · protocol <version> · 3 tools",
  and the Modal size preset "<preset> · 2 CPU · 4096 MiB" in Russian and
  Ukrainian (the other languages write it as English does). The split
  mini-map in a thread's row and in a section's header is read by the
  `thread` and `group` places only, around the title or name the row
  shows; bb's own groups ("Pinned", "Threads", "Personal", "Unknown
  machine", "No machine") have exact entries, also for a section a person
  named so where the header shows no name (while it is being renamed). A
  row action's slot on the thread list's customize screen is translated
  for the actions of bb and its built-in plugins ("Row action 1: Archive",
  "Row action 3: Notifications"); another plugin's action keeps its
  English whole, unless its title is one of theirs. An automation script's
  working directory is translated where it is a path bb wrote from the
  home folder ("~/…") or the root ("/…"); a Windows folder outside the
  home folder ("D:\ci") stays English. The MCP gateway's import notice is
  translated only as "Imported 3."; with a server it skipped or values to
  re-enter it stays English whole. German writes a Modal image's fallback
  name "Image 2" as English does.
- The remaining built-in plugin apps (#273, tier 2, part 4): the
  checkout picker's typed branch ("Use <branch>"), the PDF viewer's
  "Rendering <file>", an ACP registry agent's "Runs <command>" and bb
  connect's "<machine>, 2 shared ports" are read in their places (#375);
  the Monaco editor's stylesheet that did not load ("Failed to load
  <url>") and the browser lightbox's "Live view of <page title>" (an
  image's `alt`; "… of Headless browser", bb's fallback, is translated)
  stay English on purpose. The navigation's split mini-map, the menu of
  a panel and the More button with hidden items are translated for New
  thread and the built-in panels ("Docs, open in split", "Skills panel
  options", "More, Tasks: 3 open tasks"); a third-party panel or badge
  keeps its English whole. The skills library's filter button is
  translated with types chosen only ("Filters: Type: User"); with a
  provider chosen it stays English. A starred prompt's time in the Prompt
  Library is translated up to 30 days ("Starred 3d ago"); after that bb
  writes a date and the line stays English. An account's usage note
  after a failed refresh is translated only where the note is bb's own
  ("Usage could not be refreshed. Showing last update."). bb connect's
  pieces are read as rows (#413): "Revoke all (3)", "since <time>" (its
  " · 2 viewing remotely" by its template) and a shared port's
  "Unavailable — <reason>": the connect server's own reasons are
  translated with the row (#421: "Share URL has not been resolved yet.",
  a removed machine's with its `bb connect unexpose …` command as written,
  a machine without its bb connect credential, a machine offline; the
  machine's name and id and the port as written), and so is bb's fallback
  "unknown reason"; a wrapped error ("Share URL unavailable: <error>",
  "Cannot share port … : <error>") stays as written. The reason's
  `title` is read by the same sentences' exact entry and templates, so a
  reason over a label's 240 characters (a machine's name of 90 or more)
  keeps its `title` English while the row is translated. The memory plugin's confirmation ("Delete memory “<name>”?")
  is the browser's own dialog and stays English.
- The plugin servers and host daemons (#273, tier 3) mostly write for an
  agent, a terminal or a log; what bb shows of theirs is translated (the
  Modal plugin's steps in a machine's status line, the Account Pooler's
  Codex sign-in, the toast of a provider CLI's install or update that is no
  longer offered, bb harness's sign-in dialog and its "Read on <machine>"
  row, the MCP gateway's sign-in and key cards, GitHub PR Status's action
  toasts, Tailscale Funnel's warning, …). The MCP gateway's
  card titles around a connection's name ("Add <connection>?", "Change
  <connection>?", "Keys for <connection>" of several keys), its audience
  picker's "This project (<project>)" and the rows of its cards ("Project
  <project>", "Sent as the <header> header.") are read in their places,
  told by bb's words of the same card, the agent's quoted reason as
  written (#375). They leave English the import card ("Import
  <server>?"), the source of a server it imports ("From <agent>, <path>"),
  bb harness's "<provider> account" and "Enter <provider> API key", and
  labels led by a free name before bb's words ("<command> install is not
  available on this host.", "<machine> isn't available. Start the machine
  and try again."), which a template would read before "Project: {name}"; a sign-in's failure with
  the sign-in server's own reply after bb's words ("Kimi Code device token
  request failed with status 500: <body>"), GitHub PR Status's failed
  action ("gh pr merge … failed: <gh's error>") and a skipped automation
  run's reason, written with ids. Claude Code's own settings checks in the Claude Agent SDK
  reach no screen of bb. A Codex usage error in the usage panel stays
  English: the panel's note reads bb's own notes only (#219).
- The [words of an agent or its provider](#words-of-an-agent-or-its-provider)
  are kept in the cards and in the places bb 0.52 repeats them that are
  listed there. A timeline row of one piece has no lead to tell it by
  (#358): a row of an agent's work (one with a leading icon, but bb's rows
  of a warning, an interruption, a compaction and a cleared context) is
  read by exact entries only, so a command shown by the description the
  agent gave it, or a form's title, is still translated when it equals a
  key ("Settings"), and no template reads it ("Open README.md in editor"
  stays as written). A provider's label of a tool built from the tool's
  name ("Ran mcp__notes") is read by the `tool-row` name hints where the
  row is a tool's: before the provider's title, or alone in a row whose
  icon is one bb's providers give such a tool (`TOOL_ROW_ICONS` in
  `src/translate.ts`). ACP's tool that runs a command has a command's icon
  (`Terminal`), so its label without a title ("Running Bash") stays
  English; a command's description that reads like such a label in a
  tool's markup cannot be told from it. The row of bb harness's turn while
  it runs (`activeTurnDisplay: "rollup"`) shows the ongoing indicator's
  words and its latest step's title without an icon (#378): it is read by
  exact entries only too, so a reasoning heading that equals a key is
  translated, and a tool's label built from its name stays English there
  ("Running mcp__notes", "Ran mcp__notes": no icon tells a tool's row).
  The rows of a warning and of an error (#380), of a diagnostic event and
  of a generic operation (#385) are read by exact entries and the
  `notice-row` name hints only, so a provider's message that equals a key
  is translated, and one of bb's sentences that has no entry stays English
  with it (an operation's "<Operation> <status>" that bb builds from a raw
  name without an entry). The body of an error, a warning and an
  operation, its detail whole, is read by a fixed list of bb's own
  details of that row and by that row's `notice-row` entries only
  (#385, #394), and a thread's setup body line by line by bb's steps
  (#418), so a detail of bb's without an entry there stays English,
  and a provider's detail that reads exactly like one of bb's in the same
  kind of row (a configuration warning whose summary is "Stop reason:
  x", a model's refusal in bb's words) is translated: the row's id tells
  the kind, not who wrote it. In a setup body, a line of the setup's
  output that reads exactly like one of bb's steps there (git's "Switched
  to branch 'main'" printed by a setup script) is translated as one: bb
  joins both into one text, and nothing tells them apart. After the colon of "bb answered the agent
  with … because …" (#410), bb's own causes are translated ("the
  AskUserQuestion input is invalid", "a confirm dialog needs yes or no",
  `bb cannot show the field "<field>"`, also around a blank field), each
  only in the sentence its plugin writes it in (an error or Pi's
  "cancelled", the question not shown or the answer that did not fit),
  and so are the bridges' checks of an answer that bb's server already
  makes for its own forms (an answer of a plugin's can still reach them);
  a runtime error's message (bb stopped waiting for the answer), a
  message bb wraps around another error's, Zod's issues and a form
  validator's errors of a field stay as written, and so do the bridges'
  assertions no request reaches ("tool_use approval subjects are not
  produced by the Codex bridge"). ACP's one
  reason of a question it withdrew ("a new prompt started before you
  answered") is read with its sentence whole. The agent's own error ("The
  user did not answer: bb could not show the question (…).") goes to the
  agent; bb shows it at most in a tool's result, which stays as written. bb
  0.52 never shows "Branch: <branch>" after an operation's detail (no
  operation of bb's carries a branch) nor bb harness's failure of a
  compaction on request ("Compaction was interrupted once", "The
  compaction could not be followed to its end: …"): the compaction's row
  closes as "Context compacted" before the turn fails, and the turn's
  error reaches no row; Claude Code's rate-limit detail in an error's
  body ("Claude Code rate limit rejected; type five_hour; …") lists raw
  fields and stays as written.
  A message of an error that bb throws on its way (a timeout's, a JSON-RPC
  error's) stays as written inside bb's sentence around it. ACP's warnings
  about the workspace's `.mcp.json` are read where the folder and the file
  are joined as bb joins them. Where bb shows a child's prompt without its
  card (the child threads card's toggle and a child's row in its list), a
  tool's "Running <tool>" is read as the tool's label only once a card of
  the same child in its parent's panel showed that prompt so (#384): until
  then it stays English, as nothing there tells it from the provider's
  reason, and a later reason of the same child that reads exactly like it
  is read as the label until a card of the child shows it otherwise. The folded toggle shows no id: it is read by the
  one row of the list with its title and prompt that bb keeps in the
  card's body once the card was unfolded; with none, or two, it stays
  English. What a card showed is kept until the plugin restarts (a reload,
  another language). The toggle's `aria-label` keeps the child's title and
  prompt as written, bb's own prompts too (#270). A
  search's row reads bb's "for <query> in <folder>" as one sentence (see
  above), not as the agent's. A question that reads exactly like bb's "2 questions" is
  taken for bb's in an "Asked" row and in an "Answered" row without an
  answer, and a command that reads exactly like the rest of bb's summary
  after "Ran" or "Running" ("2 commands, edited 1 file"), or a path that
  does after a file change's verb ("3 files"). bb writes its own "web
  search" after "Ran web search:" for a search without queries and its
  own "file changes" after "Permission denied:" for a denied approval of
  file changes, in the same markup as an agent's piece there: a query
  that reads exactly "web search", or a denied tool whose description
  reads exactly "file changes", is translated as bb's (a file the agent
  changed carries the timeline's accent and is kept). The count after a row's lead ("Answered", "Asked", "Waiting for
  answers to") is a piece of its own, translated on its own: a lead that
  needs another word order or case with a count after it reads awkwardly
  in some languages until a row entry reorders the pieces.
