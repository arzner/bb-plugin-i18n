<!-- GENERATED FILE, do not edit by hand. Source: dict/de/, build: npm run dict -->

# de review sheet

Every string of the de dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/de/GLOSSARY.md). A term that is wrong there is
wrong everywhere, so it is the best place to start.

Found a wrong or clumsy translation? Comment on the language's native review
issue, or open an issue in this repository. Quote the English text of the row
and say what it should be. Nobody needs to edit these files: they are
generated from the dictionary files named in the column File by
`npm run dict`.

## How to read a row

- **English**: the text bb shows in English.
- **Translation**: what the plugin shows instead. In italics when the string
  has no translation of its own:
  - *not used: sentence fragment*: bb splits the sentence with a link or a
    piece of code, and a piece translated alone would read wrong, so the
    whole sentence stays English (`dict/exclude.json`);
  - *kept in English on purpose*: the string stays English, usually because
    its meaning is unclear without context;
  - *same as English*: the translation is the English text (a name, a term
    that is not translated).

  Such a string can still be translated through a related entry ("Checkout:"
  through "Checkout") or a template; then the row shows that text and says
  *shown through a related entry or a template*.
- **Where in bb**: the parts of bb 0.51.0 that contain the string, from
  the string snapshot `dict/source/bb-app.jsonl`: a part of the app
  (`SettingsView`, `thread-detail`, `index` for the main bundle) or
  `plugin <name>` for a built-in plugin; in parentheses the kind of text
  (`label`, `title`, `placeholder`, `text`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under `dict/de/` the translation comes
  from. `core.json` overrides the files in `src/`.

## Counts

| Strings | Count |
|---|---|
| translated | 5531 |
| kept in English on purpose | 25 |
| same as English | 126 |
| not used: sentence fragment | 1 |
| no translation of its own, but shown through a related entry or a template | 1 |
| templates | 45 |
| window titles | 12 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Confirm cleanup |
| [2](strings-02.md) | Confirm delete | Folder name |
| [3](strings-03.md) | Folder names can't contain slashes. | No review |
| [4](strings-04.md) | No review ran | Reset shortcut for Previous thread |
| [5](strings-05.md) | Reset shortcut for Quick open file | This document was moved or deleted. |
| [6](strings-06.md) | This environment has been archived. | 🧠 Extended |

## Templates

Labels that bb builds with a number or a name (`dict/de/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin). Lines of the English column are spellings
of the same label. Lines of the translation are its plural forms
(one, other in de), each led by
examples of the numbers it is used for.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | **1:** `{n}` Projekt<br>**0, 2, 3:** `{n}` Projekte |
| `{n}` machine<br>`{n}` machines | `{n}` Rechner |
| `{n}` thread<br>`{n}` threads | **1:** `{n}` Thread<br>**0, 2, 3:** `{n}` Threads |
| On `{name}` | Auf `{name}` |
| Import `{n}` project<br>Import `{n}` projects | **1:** `{n}` Projekt importieren<br>**0, 2, 3:** `{n}` Projekte importieren |
| `{n}` machines need attention | `{n}` Rechner brauchen Aufmerksamkeit |
| `{n}` machines are offline | `{n}` Rechner sind offline |
| Installed on `{n}` machines | Auf `{n}` Rechnern installiert |
| Installed on `{n}` of `{n2}` machines | **1:** Auf `{n}` von `{n2}` Rechner installiert<br>**0, 2, 3:** Auf `{n}` von `{n2}` Rechnern installiert |
| Update all `{n}` machines now | Alle `{n}` Rechner jetzt aktualisieren |
| Update all `{n}` plugin<br>Update all `{n}` plugins | **1:** `{n}` Plugin aktualisieren<br>**0, 2, 3:** Alle `{n}` Plugins aktualisieren |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | `{n}` Plugins laufen nicht |
| `{n}` thread running<br>`{n}` threads running | **1:** `{n}` Thread läuft<br>**0, 2, 3:** `{n}` Threads laufen |
| Updates when all threads are idle (`{n}` running) | **1:** Update, sobald alle Threads inaktiv sind (`{n}` läuft)<br>**0, 2, 3:** Update, sobald alle Threads inaktiv sind (`{n}` laufen) |
| Expand `{n}` threads | `{n}` Threads aufklappen |
| Collapse `{n}` threads | `{n}` Threads einklappen |
| Archive `{n}` threads? | `{n}` Threads archivieren? |
| Delete `{n}` threads? | `{n}` Threads löschen? |
| Delete `{n}` thread<br>Delete `{n}` threads | **1:** `{n}` Thread löschen<br>**0, 2, 3:** `{n}` Threads löschen |
| Mention `{n}` threads | `{n}` Threads erwähnen |
| `{n}` threads updated | `{n}` Threads aktualisiert |
| Show `{n}` more | `{n}` weitere anzeigen |
| `{n}` more | `{n}` weitere |
| Step `{n}` of `{n2}` | Schritt `{n}` von `{n2}` |
| Context window `{n}`% used | Kontextfenster zu `{n}` % belegt |
| Updated bb to `{name}` | bb auf `{name}` aktualisiert |
| `{n}` file<br>`{n}` files | **1:** `{n}` Datei<br>**0, 2, 3:** `{n}` Dateien |
| `{n}` tool<br>`{n}` tools | **1:** `{n}` Tool<br>**0, 2, 3:** `{n}` Tools |
| `{n}` command<br>`{n}` commands | **1:** `{n}` Befehl<br>**0, 2, 3:** `{n}` Befehle |
| `{n}` search<br>`{n}` searches | **1:** `{n}` Suche<br>**0, 2, 3:** `{n}` Suchen |
| `{n}` image<br>`{n}` images | **1:** `{n}` Bild<br>**0, 2, 3:** `{n}` Bilder |
| `{n}` subagent<br>`{n}` subagents | **1:** `{n}` Subagent<br>**0, 2, 3:** `{n}` Subagents |
| `{n}` web page<br>`{n}` web pages | **1:** `{n}` Webseite<br>**0, 2, 3:** `{n}` Webseiten |
| `{n}`m ago<br>`{n}` min ago | vor `{n}` Min. |
| `{n}`h ago | vor `{n}` Std. |
| `{n}`d ago | **1:** vor `{n}` Tag<br>**0, 2, 3:** vor `{n}` Tagen |
| `{n}`w ago | **1:** vor `{n}` Woche<br>**0, 2, 3:** vor `{n}` Wochen |
| `{n}` warm worktree<br>`{n}` warm worktrees | **1:** `{n}` vorbereiteter Worktree<br>**0, 2, 3:** `{n}` vorbereitete Worktrees |
| Update `{n}` CLIs and plugins | CLIs und Plugins aktualisieren (`{n}`) |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | **1:** `{n}` Agent-CLI aktualisieren<br>**0, 2, 3:** `{n}` Agent-CLIs aktualisieren |
| Update `{n}` plugin<br>Update `{n}` plugins | **1:** `{n}` Plugin aktualisieren<br>**0, 2, 3:** `{n}` Plugins aktualisieren |
| Restart into bb `{name}` now | Jetzt in bb `{name}` neu starten |
| ::`{name}` directives | Direktiven ::`{name}` |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | Den Standard-Branch des Repositorys verwenden. Vorbereitete Worktrees: `{n}`, der Thread startet sofort. |
| Open workspace in `{name}` | Arbeitsbereich in `{name}` öffnen |

## Window titles

The title of bb's window or browser tab (`dict/de/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | Einstellungen | every settings page, also a plugin's, a project's and a machine's settings |
| Browse · Plugins | `/plugins !shelf` | Durchsuchen · Plugins | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Installiert · Plugins | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Plugin erstellen · Plugins | ?view=create; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills !shelf` | Durchsuchen · Skills | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Durchsuchen · Skills | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Meine Skills · Skills | the skill library (?view=library); a ?shelf= collection puts its own name first |
| Installed · Automations | `/plugins/automations/automations` | Installiert · Automatisierungen | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Durchsuchen · Automatisierungen | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Automatisierungen | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Automatisierungen | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Speicher \& Aufbewahrung | the panel of the experimental Storage \& retention plugin |
