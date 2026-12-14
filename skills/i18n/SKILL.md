---
name: i18n
description: "Inspect bb's interface translation (Interface Language plugin): how a label is translated and by which entry, and the untranslated strings collected per language."
---

# Interface translation

The Interface Language plugin translates bb's interface with offline
dictionaries, one per language (`ru`, `de`, `zh-CN`, `ja`, `uk`, …). The
`bb i18n` commands show its state. They only read, except `clear`. Add
`--json` when the output drives code.

## Translate one string

```sh
bb i18n translate "Settings"                 # in the language bb shows
bb i18n translate "3 projects" --locale de   # in another language
bb i18n translate --locale ru -- "--force"   # text that starts with --
```

Prints what bb shows instead of that exact string and where the entry
lives:

- `user dictionary`: the user's own entry (setting `userDictionary`); it wins
  over the shipped one;
- `core` or `src`: the shipped dictionary, with its file
  (`dict/<lang>/core.json` or a batch in `dict/<lang>/src/`) and the key that
  matched ("Settings:" matches the key "Settings");
- `template`: a template with numbers or names from
  `dict/<lang>/patterns.json`, named as written there;
- `the plugin's own strings`: the plugin's labels in `src/messages.ts`;
- `none`: no entry, bb shows the text unchanged.

`context:` lines (`context` in JSON) list the entries of
`dict/<lang>/context.json` that translate the same text differently in one
place of bb: next to an element's text (`next to "…"`), inside an element
with an aria-label, or in a settings section. The translation above them is
what bb shows everywhere else. A user dictionary entry for the text applies
everywhere, so no context lines appear then.

`name hint:` lines (`nameHints` in JSON) list the name hints of
`dict/<lang>/patterns.json` that would translate the text in one place of
bb: the link over a thread's row in the sidebar ("Open <title>"), the header
of a project's or a machine's group ("<name> actions", and the tooltip of its
new-thread button), a machine's or a project's row in the settings and the
menu of its settings page, a folder's row on a project's page, the menu
of a plugin's page, the machine a terminal starts on ("Machine: <name>"),
the count menus and folder checkboxes of a project's warm worktrees in
the worktree plugin's settings, the sidebar usage panel's machine picker
and tab panel ("Usage machine: <name>", "<machine> <provider> usage") and
the usage notices of a machine's state ("<machine> is offline. …"), and
an account's row and dialog titles in the Account Pooler ("Remove
<label>?"), with the name the place has to show for it (`names` in JSON
when a hint holds several: the project's, the machine's, the folder's).
They hold nowhere else. A user dictionary entry for the
whole text wins over them in those places too, so no name hint lines
appear then.

`usage panel:` lines (`usagePanel` in JSON) say what a window's button in
the sidebar's usage panel shows for the text: as its short name ("5h",
"7d · Opus") or its time left ("2h 33m"), or as its tooltip or its
aria-label (a whole hint, "Weekly limit · Resets Fri 10:00 PM"). The page
reads a hint with the button's other hint, which the command does not
have: each reading of the hint is listed with the window's name it holds
(`window` in JSON), and a short name with each window's name bb shortens
to it. They hold nowhere else; a hint none of whose readings
is bb's keeps no line and stays English.

An entry whose value equals its key keeps the label English on purpose. A
language without a dictionary, English included, is "no entry" as well.
Without `--locale` the command uses the language of the bb window used last,
and asks for `--locale` when no window has reported one. bb itself takes
`--help` and `-h`, even after `--`.

## Untranslated strings

The plugin collects labels its dictionary lacks while the setting
`collectMissing` is on (off by default; the user turns it on in Settings >
Language or with `bb plugin config i18n set collectMissing true`).

```sh
bb i18n stats                                # collecting on or off, how many strings
bb i18n missing --locale de --limit 50       # most frequent untranslated strings
bb i18n clear --locale de                    # clear a language's collection
```

Collected strings are bb's own English strings or templates ("Collapse
{name} section"): a name the user gave or the account's e-mail address is
never collected.

`clear` deletes the user's collection: run it only when asked.
