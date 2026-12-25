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
- **Where in bb**: the parts of bb 0.52.0 that contain the string, from
  the string snapshot `dict/source/bb-app.jsonl`: a part of the app
  (`SettingsView`, `thread-detail`, `index` for the main bundle) or
  `plugin <name>` for a built-in plugin; in parentheses the kind of text
  (`label`, `title`, `placeholder`, `text`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under `dict/de/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 6447 |
| kept in English on purpose | 46 |
| same as English | 129 |
| not used: sentence fragment | 1 |
| no translation of its own, but shown through a related entry or a template | 1 |
| templates | 860 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| short times of the GitHub plugin's list | 3 |
| context-dependent translations | 55 |
| sentences translated as one unit | 196 |
| window titles | 43 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Close pane |
| [2](strings-02.md) | Close panel tab | Failed to archive some threads |
| [3](strings-03.md) | Failed to archive thread | Lower numbers come first in the failover… |
| [4](strings-04.md) | Lowercase letters, numbers, and dashes o… | Please try again. |
| [5](strings-05.md) | Please try opening the link again. | Select elements in a Browser tab, commen… |
| [6](strings-06.md) | Select Existing worktree to load worktre… | Timeline windowing |
| [7](strings-07.md) | Tint browser tabs to tell instances apar… | 🧠 Extended |

## Templates

Labels that bb builds with a number or a name (`dict/de/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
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
| Archive `{n}` threads? | `{n}` Threads archivieren? |
| Delete `{n}` threads? | `{n}` Threads löschen? |
| Delete `{n}` thread<br>Delete `{n}` threads | **1:** `{n}` Thread löschen<br>**0, 2, 3:** `{n}` Threads löschen |
| Archive `{n}` thread<br>Archive `{n}` threads | **1:** `{n}` Thread archivieren<br>**0, 2, 3:** `{n}` Threads archivieren |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | **1:** `{n}` Thread aus dem Archiv holen<br>**0, 2, 3:** `{n}` Threads aus dem Archiv holen |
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
| Allow network connection to `{name}`? | Netzwerkverbindung zu `{name}` erlauben? |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | **1:** Berechtigung: `{n}` Pfad lesen<br>**0, 2, 3:** Berechtigung: `{n}` Pfade lesen |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | **1:** Berechtigung: `{n}` Pfad schreiben<br>**0, 2, 3:** Berechtigung: `{n}` Pfade schreiben |
| Item: `{name}` | Element: `{name}` |
| Command: `{name}` | Befehl: `{name}` |
| Action: `{name}` | Aktion: `{name}` |
| Write root: `{name}` | Schreibbereich: `{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | **1:** Freigabe für die Sitzung: `{n}` Pfad lesen<br>**0, 2, 3:** Freigabe für die Sitzung: `{n}` Pfade lesen |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | **1:** Freigabe für die Sitzung: `{n}` Pfad schreiben<br>**0, 2, 3:** Freigabe für die Sitzung: `{n}` Pfade schreiben |
| Today, `{n}`:`{n2}` | Heute, `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | Heute, `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | Heute, `{n}`:`{n2}` PM |
| Explored `{n}` file<br>Explored `{n}` files | **1:** Erkundet: `{n}` Datei<br>**0, 2, 3:** Erkundet: `{n}` Dateien |
| Explored `{n}` search<br>Explored `{n}` searches | **1:** Erkundet: `{n}` Suche<br>**0, 2, 3:** Erkundet: `{n}` Suchen |
| Explored `{n}` list<br>Explored `{n}` lists | **1:** Erkundet: `{n}` Liste<br>**0, 2, 3:** Erkundet: `{n}` Listen |
| Exploring `{n}` file<br>Exploring `{n}` files | **1:** Wird erkundet: `{n}` Datei<br>**0, 2, 3:** Wird erkundet: `{n}` Dateien |
| Exploring `{n}` search<br>Exploring `{n}` searches | **1:** Wird erkundet: `{n}` Suche<br>**0, 2, 3:** Wird erkundet: `{n}` Suchen |
| Exploring `{n}` list<br>Exploring `{n}` lists | **1:** Wird erkundet: `{n}` Liste<br>**0, 2, 3:** Wird erkundet: `{n}` Listen |
| Reply to `{n}` thread<br>Reply to `{n}` threads | **1:** `{n}` Thread antworten<br>**0, 2, 3:** `{n}` Threads antworten |
| Sent to `{n}` thread<br>Sent to `{n}` threads | **1:** An `{n}` Thread gesendet<br>**0, 2, 3:** An `{n}` Threads gesendet |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | **1:** Senden an `{n}` Thread fehlgeschlagen<br>**0, 2, 3:** Senden an `{n}` Threads fehlgeschlagen |
| Write a follow-up for all `{n}` threads | Nachfrage an alle `{n}` Threads schreiben |
| Running `{n}` background script<br>Running `{n}` background scripts | **1:** `{n}` Hintergrundskript läuft<br>**0, 2, 3:** `{n}` Hintergrundskripte laufen |
| Running `{n}` background agent<br>Running `{n}` background agents | **1:** `{n}` Hintergrund-Agent läuft<br>**0, 2, 3:** `{n}` Hintergrund-Agents laufen |
| Running `{n}` background command<br>Running `{n}` background commands | **1:** `{n}` Hintergrundbefehl läuft<br>**0, 2, 3:** `{n}` Hintergrundbefehle laufen |
| Running `{n}` background activities | `{n}` Hintergrundaktivitäten laufen |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | **1:** `{n}` Hintergrundskript läuft: `{name}`<br>**0, 2, 3:** `{n}` Hintergrundskripte laufen: `{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | **1:** `{n}` Hintergrund-Agent läuft: `{name}`<br>**0, 2, 3:** `{n}` Hintergrund-Agents laufen: `{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | **1:** `{n}` Hintergrundbefehl läuft: `{name}`<br>**0, 2, 3:** `{n}` Hintergrundbefehle laufen: `{name}` |
| Running `{n}` background activities: `{name}` | `{n}` Hintergrundaktivitäten laufen: `{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | **1:** An `{n}` Thread senden (Enter)<br>**0, 2, 3:** An `{n}` Threads senden (Enter) |
| Sign in to `{name}` | Bei `{name}` anmelden |
| Sign in as `{name}`. | Melde dich als `{name}` an. |
| Connections in `{name}` | Verbindungen in `{name}` |
| Who can use `{name}` | Wer `{name}` nutzen kann |
| Signed in · until `{name}` | Angemeldet · bis `{name}` |
| Collapse `{name}` section | Abschnitt „`{name}`“ einklappen |
| Expand `{name}` section | Abschnitt „`{name}`“ aufklappen |
| New thread in `{name}` section | Neuer Thread im Abschnitt „`{name}`“ |
| `{name}` section actions | Aktionen für Abschnitt „`{name}`“ |
| Collapse `{name}` threads | Threads von „`{name}`“ einklappen |
| Expand `{name}` threads | Threads von „`{name}`“ aufklappen |
| Project: `{name}` | Projekt: `{name}` |
| Section: `{name}` | Abschnitt: `{name}` |
| Attachment: `{name}` | Anhang: `{name}` |
| Folder: `{name}` | Ordner: `{name}` |
| Thread storage: `{name}` | Thread-Speicher: `{name}` |
| Tasks: `{name}` | Aufgaben: `{name}` |
| Docs: `{name}` | Dokumentation: `{name}` |
| GitHub issues: `{name}` | GitHub-Issues: `{name}` |
| GitHub pull requests: `{name}` | GitHub-Pull-Requests: `{name}` |
| Environment: `{name}` | Umgebung: `{name}` |
| Nothing to update on `{name}`. | Nichts zu aktualisieren auf `{name}`. |
| Copy branch name: `{name}` | Branch-Namen kopieren: `{name}` |
| Detached HEAD: `{name}` | Detached HEAD: `{name}` |
| Empty branch: `{name}` | Leerer Branch: `{name}` |
| Current: `{name}` | Aktuell: `{name}` |
| Checkout branch: `{name}` | Branch auschecken: `{name}` |
| Create a new branch from `{name}` | Neuen Branch von `{name}` erstellen |
| Even with `{name}` | Gleichauf mit `{name}` |
| `{n}` ahead of `{name}` | `{n}` vor `{name}` |
| `{n}` behind `{name}` | `{n}` hinter `{name}` |
| `{n}` ahead, `{n2}` behind `{name}` | `{n}` vor, `{n2}` hinter `{name}` |
| `{n}` ahead, `{n2}` behind relative to `{name}` | `{n}` vor, `{n2}` hinter `{name}` |
| `{n}` ahead | `{n}` voraus |
| `{n}` behind | `{n}` zurück |
| `{n}` ahead, `{n2}` behind | `{n}` voraus, `{n2}` zurück |
| `{name}` is offline | Rechner „`{name}`“ ist offline |
| `{name}` cleanup failed | Aufräumen von Rechner „`{name}`“ fehlgeschlagen |
| `{name}` is offline. | `{name}` ist offline. |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | Die Skills kommen auf `{name}` in \~/.agents/skills und \~/.claude/skills; vorhandene Kopien werden ersetzt. |
| Nothing to update on all `{n}` machines. | Nichts zu aktualisieren auf allen `{n}` Rechnern. |
| `{name}` thread limit | Limit für Threads auf `{name}` |
| Create a worktree from `{name}` | Worktree aus `{name}` erstellen |
| Ran `{name}` | `{name}` ausgeführt |
| Ran `{n}` command<br>Ran `{n}` commands | **1:** Ausgeführt: `{n}` Befehl<br>**0, 2, 3:** Ausgeführt: `{n}` Befehle |
| Ran `{n}` tool<br>Ran `{n}` tools | **1:** Ausgeführt: `{n}` Tool<br>**0, 2, 3:** Ausgeführt: `{n}` Tools |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | **1:** `{n}` Unter-Thread einklappen<br>**0, 2, 3:** `{n}` Unter-Threads einklappen |
| `{n}` active child thread<br>`{n}` active child threads | **1:** `{n}` aktiver Unter-Thread<br>**0, 2, 3:** `{n}` aktive Unter-Threads |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | **1:** `{n}` aktiver Unter-Thread, Eingabe erforderlich: `{name}`<br>**0, 2, 3:** `{n}` aktive Unter-Threads, Eingabe erforderlich: `{name}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | **1:** Ausgeführt: `{n}` Plugin-Schritt<br>**0, 2, 3:** Ausgeführt: `{n}` Plugin-Schritte |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | Nichts zu aktualisieren auf den erreichbaren Rechnern (`{n}`). Offline: `{n2}`. |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | Worktree aus `{name}` erstellen, dazu Worktrees von `{name2}` aus ihren Standard-Branches |
| Steer current run (Enter), `{name}` to queue | Aktuellen Lauf lenken (Enter), `{name}` zum Einreihen |
| Steer when ready (Enter), `{name}` to queue | Lenken, sobald bereit (Enter), `{name}` zum Einreihen |
| Queue follow-up (Enter), `{name}` to steer | Nachfrage einreihen (Enter), `{name}` zum Lenken |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | Wenn aktiviert, werden localhost-URLs auf denselben Host bzw. dieselbe IP-Adresse umgeschrieben, über die du BB öffnest. Beispiel: `{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | **1:** `{n}` Thread archiviert<br>**0, 2, 3:** `{n}` Threads archiviert |
| Plugin: `{name}` | Plugin: `{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | **1:** Mit einem API-Schlüssel angemeldet, `{n}` Modell<br>**0, 2, 3:** Mit einem API-Schlüssel angemeldet, `{n}` Modelle |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | **1:** Mit einem Abo angemeldet, `{n}` Modell<br>**0, 2, 3:** Mit einem Abo angemeldet, `{n}` Modelle |
| Signed in, `{n}` model<br>Signed in, `{n}` models | **1:** Angemeldet, `{n}` Modell<br>**0, 2, 3:** Angemeldet, `{n}` Modelle |
| Uploading `{name}` | `{name}` wird hochgeladen |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb setzt es vor jeden Branch, den es für einen Worktree erstellt, z. B. `{name}`. Lass das Feld leer, wenn du kein Präfix willst. |
| {label} (skipped) | {label} (übersprungen) |
| {label} · paired {label2} | {label} · gekoppelt {label2} |
| {label} · paired Yesterday | {label} · gekoppelt gestern |
| last seen {label} | zuletzt online {label} |
| `{n}` question<br>`{n}` questions | **1:** `{n}` Frage<br>**0, 2, 3:** `{n}` Fragen |
| Question `{n}` | Frage `{n}` |
| Question `{n}` of `{n2}` | Frage `{n}` von `{n2}` |
| `{n}` of `{n2}` | `{n}` von `{n2}` |
| `{n}`% used | `{n}`% verbraucht |
| Resets in `{n}` min | Zurücksetzung in `{n}` Min. |
| Resets in `{n}` hr | Zurücksetzung in `{n}` Std. |
| Resets in `{n}` hr `{n2}` min | Zurücksetzung in `{n}` Std. `{n2}` Min. |
| Resets `{name}` | Zurücksetzung: `{name}` |
| Weekly · `{name}` | Wöchentlich · `{name}` |
| Five-hour limit · `{name}` | Fünf-Stunden-Limit · `{name}` |
| Daily limit · `{name}` | Tageslimit · `{name}` |
| `{n}` day limit | `{n}`-Tage-Limit |
| `{n}` hour limit | `{n}`-Stunden-Limit |
| Exhausted · resets in `{n}`h `{n2}`m | Limit erreicht · Zurücksetzung in `{n}` Std. `{n2}` Min. |
| Exhausted · resets in `{n}`m | Limit erreicht · Zurücksetzung in `{n}` Min. |
| Exhausted · resets `{name}` | Limit erreicht · Zurücksetzung: `{name}` |
| Held · retry at `{name}` | Pausiert · erneuter Versuch um `{name}` |
| `{n}` hour | **1:** `{n}` Stunde<br>**0, 2, 3:** `{n}` Stunden |
| `{n}` minute | **1:** `{n}` Minute<br>**0, 2, 3:** `{n}` Minuten |
| `{n}` day | **1:** `{n}` Tag<br>**0, 2, 3:** `{n}` Tage |
| issued `{n}` min ago | ausgestellt vor `{n}` Min. |
| issued `{n}`h ago | ausgestellt vor `{n}` Std. |
| issued `{n}`d ago | **1:** ausgestellt vor `{n}` Tag<br>**0, 2, 3:** ausgestellt vor `{n}` Tagen |
| used `{n}` min ago | verwendet vor `{n}` Min. |
| used `{n}`h ago | verwendet vor `{n}` Std. |
| used `{n}`d ago | **1:** verwendet vor `{n}` Tag<br>**0, 2, 3:** verwendet vor `{n}` Tagen |
| Column `{n}` | Spalte `{n}` |
| Showing the first `{n}` rows. | Die ersten `{n}` Zeilen werden angezeigt. |
| Showing the first `{n}` columns. | Die ersten `{n}` Spalten werden angezeigt. |
| Showing the first `{n}` rows and `{n2}` columns. | Die ersten `{n}` Zeilen und `{n2}` Spalten werden angezeigt. |
| Mentions with `{name}` | Erwähnungen mit `{name}` |
| Show `{name}` panel | Bereich „`{name}`“ anzeigen |
| `{n}` processor<br>`{n}` processors | **1:** `{n}` Prozessor<br>**0, 2, 3:** `{n}` Prozessoren |
| Auto (`{n}`) | Auto (`{n}`) |
| `{n}` ready | `{n}` bereit |
| `{n}` setting up | **1:** `{n}` wird eingerichtet<br>**0, 2, 3:** `{n}` werden eingerichtet |
| Project (`{n}`) | Projekt (`{n}`) |
| Not found on `{name}`. Pick another machine above. | Auf Rechner „`{name}`“ nicht gefunden. Wähle oben einen anderen Rechner. |
| `{n}` changed lines. | `{n}` geänderte Zeilen. |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | Die ersten geänderten Dateien werden angezeigt: `{n}`; im angezeigten Teil eingefügt: `{n2}`, gelöscht: `{n3}` |
| Fork `{name}` into a new bb skill | „`{name}`“ als neuen bb-Skill forken |
| `{n}` install<br>`{n}` installs | **1:** `{n}` Installation<br>**0, 2, 3:** `{n}` Installationen |
| Record shortcut for {label}, current shortcut `{name}` | Tastenkürzel für „{label}“ aufnehmen, aktuell `{name}` |
| Record shortcut for {label}, current shortcut unassigned | Tastenkürzel für „{label}“ aufnehmen, aktuell nicht zugewiesen |
| Recording shortcut for {label}. Press keys or Escape to cancel. | Tastenkürzel für „{label}“ wird aufgenommen. Tasten drücken oder Escape zum Abbrechen. |
| Clear shortcut for {label} | Tastenkürzel für „{label}“ entfernen |
| Reset shortcut for {label} | Tastenkürzel für „{label}“ zurücksetzen |
| Sort: {label} | Sortierung: {label} |
| Sort: {label}, ascending | Sortierung: {label}, aufsteigend |
| Sort: {label}, descending | Sortierung: {label}, absteigend |
| `{name}` update available | Update für `{name}` verfügbar |
| `{name}` CLI not installed | `{name}` CLI nicht installiert |
| `{name}` update needed | Update für `{name}` erforderlich |
| Install `{name}` so bb can start `{name}` sessions. | Installiere `{name}`, damit bb Sitzungen mit `{name}` starten kann. |
| `{name}`; required `{name2}`+ | `{name}`; erforderlich: `{name2}`+ |
| Installed version unknown; required `{name}`+ | Installierte Version unbekannt; erforderlich: `{name}`+ |
| `{name}`; requires a newer version | `{name}`; neuere Version erforderlich |
| `{name}`; newer release available | `{name}`; neueres Release verfügbar |
| Installed version unknown -\> `{name}` | Installierte Version unbekannt -\> `{name}` |
| Install `{name}` before starting a thread. | Installiere `{name}`, bevor du einen Thread startest. |
| Update `{name}` before starting a thread. | Aktualisiere `{name}`, bevor du einen Thread startest. |
| Installed `{name}`; version `{name2}` or newer is required. | Installiert: `{name}`; Version `{name2}` oder neuer ist erforderlich. |
| Installed `{name}`; a newer version is required. | Installiert: `{name}`; eine neuere Version ist erforderlich. |
| Version `{name}` or newer is required. | Version `{name}` oder neuer ist erforderlich. |
| Change issue #`{n}` state, currently open | Status von Issue #`{n}` ändern, aktuell offen |
| Change issue #`{n}` state, currently closed | Status von Issue #`{n}` ändern, aktuell geschlossen |
| #`{n}` closed | Issue #`{n}` geschlossen |
| #`{n}` reopened | Issue #`{n}` wieder geöffnet |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | **1:** `{n}` Repository · synchronisiert {label}<br>**0, 2, 3:** `{n}` Repositorys · synchronisiert {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | **1:** `{n}` Repository · nie synchronisiert<br>**0, 2, 3:** `{n}` Repositorys · nie synchronisiert |
| Assigned to #`{n}` | Issue #`{n}` dir zugewiesen |
| Unassigned from #`{n}` | Issue #`{n}` nicht mehr dir zugewiesen |
| `{n}` list<br>`{n}` lists | **1:** `{n}` Liste<br>**0, 2, 3:** `{n}` Listen |
| Explored {list} | Erkundet: {list} |
| Exploring {list} | Wird erkundet: {list} |
| Created `{n}` file<br>Created `{n}` files | **1:** Erstellt: `{n}` Datei<br>**0, 2, 3:** Erstellt: `{n}` Dateien |
| Deleted `{n}` file<br>Deleted `{n}` files | **1:** Gelöscht: `{n}` Datei<br>**0, 2, 3:** Gelöscht: `{n}` Dateien |
| Edited `{n}` file<br>Edited `{n}` files | **1:** Geändert: `{n}` Datei<br>**0, 2, 3:** Geändert: `{n}` Dateien |
| Renamed `{n}` file<br>Renamed `{n}` files | **1:** Umbenannt: `{n}` Datei<br>**0, 2, 3:** Umbenannt: `{n}` Dateien |
| Creating `{n}` file<br>Creating `{n}` files | **1:** Wird erstellt: `{n}` Datei<br>**0, 2, 3:** Wird erstellt: `{n}` Dateien |
| Deleting `{n}` file<br>Deleting `{n}` files | **1:** Wird gelöscht: `{n}` Datei<br>**0, 2, 3:** Wird gelöscht: `{n}` Dateien |
| Editing `{n}` file<br>Editing `{n}` files | **1:** Wird geändert: `{n}` Datei<br>**0, 2, 3:** Wird geändert: `{n}` Dateien |
| Renaming `{n}` file<br>Renaming `{n}` files | **1:** Wird umbenannt: `{n}` Datei<br>**0, 2, 3:** Wird umbenannt: `{n}` Dateien |
| Running `{n}` command<br>Running `{n}` commands | **1:** Läuft: `{n}` Befehl<br>**0, 2, 3:** Läuft: `{n}` Befehle |
| Ran `{n}` subagent<br>Ran `{n}` subagents | **1:** Ausgeführt: `{n}` Subagent<br>**0, 2, 3:** Ausgeführt: `{n}` Subagents |
| Running `{n}` subagent<br>Running `{n}` subagents | **1:** Läuft: `{n}` Subagent<br>**0, 2, 3:** Läuft: `{n}` Subagents |
| Running `{n}` tool<br>Running `{n}` tools | **1:** Läuft: `{n}` Tool<br>**0, 2, 3:** Läuft: `{n}` Tools |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | **1:** Läuft: `{n}` Plugin-Schritt<br>**0, 2, 3:** Läuft: `{n}` Plugin-Schritte |
| Viewed `{n}` image<br>Viewed `{n}` images | **1:** Angesehen: `{n}` Bild<br>**0, 2, 3:** Angesehen: `{n}` Bilder |
| Viewing `{n}` image<br>Viewing `{n}` images | **1:** Wird angesehen: `{n}` Bild<br>**0, 2, 3:** Wird angesehen: `{n}` Bilder |
| Generated `{n}` image<br>Generated `{n}` images | **1:** Erzeugt: `{n}` Bild<br>**0, 2, 3:** Erzeugt: `{n}` Bilder |
| Generating `{n}` image<br>Generating `{n}` images | **1:** Wird erzeugt: `{n}` Bild<br>**0, 2, 3:** Wird erzeugt: `{n}` Bilder |
| Updated plan `{n}` time<br>Updated plan `{n}` times | Plan `{n}`-mal aktualisiert |
| `{n}` search query<br>`{n}` search queries | **1:** `{n}` Anfrage<br>**0, 2, 3:** `{n}` Anfragen |
| `{n}` plugin step<br>`{n}` plugin steps | **1:** `{n}` Plugin-Schritt<br>**0, 2, 3:** `{n}` Plugin-Schritte |
| Researched {list} | Recherchiert: {list} |
| Researching {list} | Wird recherchiert: {list} |
| `{n}` file change<br>`{n}` file changes | **1:** `{n}` Dateiänderung<br>**0, 2, 3:** `{n}` Dateiänderungen |
| Waiting for approval on {list} | Warte auf Freigabe für {list} |
| Denied {list} | Abgelehnt: {list} |
| `{n}` error<br>`{n}` errors | `{n}` Fehler |
| `{n}` interrupted | `{n}` unterbrochen |
| {list} | {list} |
| Open folder in `{name}` | Ordner in `{name}` öffnen |
| Open folder in `{name}` (`{name2}`) | Ordner in `{name}` öffnen (`{name2}`) |
| Cleanup failed: {message} | Aufräumen fehlgeschlagen: {message} |
| Machine resume failed: {message} | Fortsetzen des Rechners fehlgeschlagen: {message} |
| Machine suspension failed: {message} | Pausieren des Rechners fehlgeschlagen: {message} |
| Needs recovery: {message} | Wiederherstellung erforderlich: {message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | Wiederherstellung erforderlich: {message} Prüfe den Ordner der Umgebung und führe dann bb environment cleanup `{name}` --recover aus. |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | Rechneranbieter „`{name}`“ (Plugin „`{name2}`“) fehlgeschlagen: {message} |
| Creating `{name}`… | `{name}` wird erstellt… |
| `{n}`+ file<br>`{n}`+ files | **1:** `{n}`+ Datei<br>**0, 2, 3:** `{n}`+ Dateien |
| `{n}` of `{n2}` files | **1:** `{n}` von `{n2}` Datei<br>**0, 2, 3:** `{n}` von `{n2}` Dateien |
| `{n}` of `{n2}`+ files | **1:** `{n}` von `{n2}`+ Datei<br>**0, 2, 3:** `{n}` von `{n2}`+ Dateien |
| `{n}` of `{n2}` changed files match the filter | Zum Filter passende geänderte Dateien: `{n}` von `{n2}` |
| `{n}` of `{n2}`+ changed files match the filter | Zum Filter passende geänderte Dateien: `{n}` von `{n2}`+ |
| No files match “`{name}`” | Keine Dateien passen zu „`{name}`“ |
| `{n}` star<br>`{n}` stars | **1:** `{n}` Stern<br>**0, 2, 3:** `{n}` Sterne |
| `{n}`K stars | `{n}`K Sterne |
| `{n}`M stars | `{n}`M Sterne |
| `{n}`K installs | `{n}`K Installationen |
| `{n}`M installs | `{n}`M Installationen |
| No skills match "`{name}`" | Keine Skills passen zu „`{name}`“ |
| No skills match "`{name}`" with these filters. | Keine Skills passen zu „`{name}`“ mit diesen Filtern. |
| No skills.sh resources match "`{name}`" | Keine Ressourcen von skills.sh passen zu „`{name}`“ |
| No plugins match "`{name}`" | Keine Plugins passen zu „`{name}`“ |
| No plugins match "`{name}`" with these filters. | Keine Plugins passen zu „`{name}`“ mit diesen Filtern. |
| Delete "`{name}`" from its current location? This cannot be undone. | „`{name}`“ von seinem aktuellen Ort löschen? Diese Aktion lässt sich nicht rückgängig machen. |
| `{n}` plugins listed. Adding a marketplace installs nothing. | **1:** `{n}` Plugin gelistet. Ein Marktplatz installiert beim Hinzufügen nichts.<br>**0, 2, 3:** `{n}` Plugins gelistet. Ein Marktplatz installiert beim Hinzufügen nichts. |
| Change when queued message `{n}` sends | Sendezeit von Nachricht `{n}` in der Warteschlange ändern |
| Delete queued message `{n}` | Nachricht `{n}` aus der Warteschlange löschen |
| Edit queued message `{n}` | Nachricht `{n}` in der Warteschlange bearbeiten |
| Editing queued message `{n}` | Nachricht `{n}` in der Warteschlange wird bearbeitet |
| Reorder queued message `{n}` | Nachricht `{n}` in der Warteschlange verschieben |
| Send queued message `{n}` now | Nachricht `{n}` aus der Warteschlange jetzt senden |
| Steer queued message `{n}` when ready | Mit Nachricht `{n}` aus der Warteschlange lenken, sobald bereit |
| Queued message `{n}` actions | Aktionen für Nachricht `{n}` in der Warteschlange |
| `{n}` attachment<br>`{n}` attachments | **1:** `{n}` Anhang<br>**0, 2, 3:** `{n}` Anhänge |
| Sending today at `{name}` | Wird heute um `{name}` gesendet |
| Sending tomorrow at `{name}` | Wird morgen um `{name}` gesendet |
| Sending `{name}` at `{name2}` | Wird am `{name}` um `{name2}` gesendet |
| Local time · `{name}` | Ortszeit · `{name}` |
| Local time · `{name}` (`{name2}`) | Ortszeit · `{name}` (`{name2}`) |
| Compact `{n}` tokens before sending | **1:** `{n}` Token vor dem Senden komprimieren<br>**0, 2, 3:** `{n}` Tokens vor dem Senden komprimieren |
| Compact `{n}`k tokens before sending | `{n}`k Tokens vor dem Senden komprimieren |
| Compact `{n}`m tokens before sending | `{n}`m Tokens vor dem Senden komprimieren |
| Keep all `{n}` tokens of history | **1:** Vollständigen Verlauf behalten (`{n}` Token)<br>**0, 2, 3:** Vollständigen Verlauf behalten (`{n}` Tokens) |
| Keep all `{n}`k tokens of history | Vollständigen Verlauf behalten (`{n}`k Tokens) |
| Keep all `{n}`m tokens of history | Vollständigen Verlauf behalten (`{n}`m Tokens) |
| Compact `{n}` | `{n}` komprimieren |
| Compact `{n}`k | `{n}`k komprimieren |
| Compact `{n}`m | `{n}`m komprimieren |
| Compact `{n}` tokens, then send (Enter) | **1:** `{n}` Token komprimieren, dann senden (Enter)<br>**0, 2, 3:** `{n}` Tokens komprimieren, dann senden (Enter) |
| Compact `{n}`k tokens, then send (Enter) | `{n}`k Tokens komprimieren, dann senden (Enter) |
| Compact `{n}`m tokens, then send (Enter) | `{n}`m Tokens komprimieren, dann senden (Enter) |
| Send with all `{n}` tokens. | **1:** Mit `{n}` Token senden.<br>**0, 2, 3:** Mit allen `{n}` Tokens senden. |
| Send with all `{n}`k tokens. | Mit allen `{n}`k Tokens senden. |
| Send with all `{n}`m tokens. | Mit allen `{n}`m Tokens senden. |
| Prompt cache expired: compacting `{n}` tokens before sending | **1:** Prompt-Cache abgelaufen: `{n}` Token wird vor dem Senden komprimiert<br>**0, 2, 3:** Prompt-Cache abgelaufen: `{n}` Tokens werden vor dem Senden komprimiert |
| Prompt cache expired: compacting `{n}`k tokens before sending | Prompt-Cache abgelaufen: `{n}`k Tokens werden vor dem Senden komprimiert |
| Prompt cache expired: compacting `{n}`m tokens before sending | Prompt-Cache abgelaufen: `{n}`m Tokens werden vor dem Senden komprimiert |
| Prompt cache expired: keeping all `{n}` tokens | **1:** Prompt-Cache abgelaufen: `{n}` Token bleibt erhalten<br>**0, 2, 3:** Prompt-Cache abgelaufen: alle `{n}` Tokens bleiben erhalten |
| Prompt cache expired: keeping all `{n}`k tokens | Prompt-Cache abgelaufen: alle `{n}`k Tokens bleiben erhalten |
| Prompt cache expired: keeping all `{n}`m tokens | Prompt-Cache abgelaufen: alle `{n}`m Tokens bleiben erhalten |
| The next send keeps all `{n}` tokens. Click to compact first | **1:** Beim nächsten Senden bleibt `{n}` Token erhalten. Zum vorherigen Komprimieren klicken<br>**0, 2, 3:** Beim nächsten Senden bleiben alle `{n}` Tokens erhalten. Zum vorherigen Komprimieren klicken |
| The next send keeps all `{n}`k tokens. Click to compact first | Beim nächsten Senden bleiben alle `{n}`k Tokens erhalten. Zum vorherigen Komprimieren klicken |
| The next send keeps all `{n}`m tokens. Click to compact first | Beim nächsten Senden bleiben alle `{n}`m Tokens erhalten. Zum vorherigen Komprimieren klicken |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | **1:** Der Prompt-Cache ist abgelaufen. Beim nächsten Senden wird zuerst `{n}` Token komprimiert. Zum Behalten des vollständigen Verlaufs klicken<br>**0, 2, 3:** Der Prompt-Cache ist abgelaufen. Beim nächsten Senden werden zuerst `{n}` Tokens komprimiert. Zum Behalten des vollständigen Verlaufs klicken |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | Der Prompt-Cache ist abgelaufen. Beim nächsten Senden werden zuerst `{n}`k Tokens komprimiert. Zum Behalten des vollständigen Verlaufs klicken |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | Der Prompt-Cache ist abgelaufen. Beim nächsten Senden werden zuerst `{n}`m Tokens komprimiert. Zum Behalten des vollständigen Verlaufs klicken |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | **1:** Dieser Thread war länger inaktiv, als sein Prompt-Cache hält, daher verarbeitet deine nächste Nachricht `{n}` Token erneut, was langsamer und teurer ist.<br>**0, 2, 3:** Dieser Thread war länger inaktiv, als sein Prompt-Cache hält, daher verarbeitet deine nächste Nachricht alle `{n}` Tokens erneut, was langsamer und teurer ist. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | Dieser Thread war länger inaktiv, als sein Prompt-Cache hält, daher verarbeitet deine nächste Nachricht alle `{n}`k Tokens erneut, was langsamer und teurer ist. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | Dieser Thread war länger inaktiv, als sein Prompt-Cache hält, daher verarbeitet deine nächste Nachricht alle `{n}`m Tokens erneut, was langsamer und teurer ist. |
| Asked by the agent through `{name}` | Vom Agent über `{name}` gefragt |
| Requested by `{name}` | Angefordert von `{name}` |
| Loading the `{name}` form | Formular von `{name}` wird geladen |
| Waiting for `{name}` to load. | Warte, bis `{name}` geladen ist. |
| `{name}` didn't load. | `{name}` wurde nicht geladen. |
| Show `{name}` with | `{name}` anzeigen mit |
| Collapse workflow `{name}` | Workflow „`{name}`“ einklappen |
| Workflow: `{name}` | Workflow: `{name}` |
| Workflow controls: `{name}` | Steuerung des Workflows „`{name}`“ |
| Open workflow `{name}` in side panel | Workflow „`{name}`“ im Seitenbereich öffnen |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | **1:** `{n}` Workflow einklappen<br>**0, 2, 3:** `{n}` Workflows einklappen |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | **1:** `{n}` Workflow läuft. Alle anzeigen<br>**0, 2, 3:** `{n}` Workflows laufen. Alle anzeigen |
| `{n}`/`{n2}` agents | **1:** `{n}`/`{n2}` Agent<br>**0, 2, 3:** `{n}`/`{n2}` Agents |
| Background agent: `{name}` | Hintergrund-Agent: `{name}` |
| Background agent: `{name}` · Model `{name2}` | Hintergrund-Agent: `{name}` · Modell `{name2}` |
| Background command: `{name}` | Hintergrundbefehl: `{name}` |
| Background script: `{name}` | Hintergrundskript: `{name}` |
| Stop background agent: `{name}` | Hintergrund-Agent stoppen: `{name}` |
| Stop background command: `{name}` | Hintergrundbefehl stoppen: `{name}` |
| Stop background script: `{name}` | Hintergrundskript stoppen: `{name}` |
| What `{name}` is doing | Was `{name}` gerade tut |
| Model: `{name}` | Modell: `{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | **1:** To-do-Liste: `{n}` von `{n2}` Punkt erledigt<br>**0, 2, 3:** To-do-Liste: `{n}` von `{n2}` Punkten erledigt |
| `{n}`/`{n2}` complete | `{n}`/`{n2}` erledigt |
| `{n}`/`{n2}` steps done | **1:** `{n}`/`{n2}` Schritt erledigt<br>**0, 2, 3:** `{n}`/`{n2}` Schritte erledigt |
| Retry failed turn from {label} | Runde von {label} wiederholen |
| Scheduled for {label} | Geplant für {label} |
| Scheduled for Tomorrow `{name}` | Geplant für morgen, `{name}` |
| Held by `{name}` · {message} | `{name}` hält zurück · {message} |
| Waiting for `{name}` to be ready | Warte, bis `{name}` bereit ist |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | **1:** Zuständigkeit für `{n}` Thread geändert<br>**0, 2, 3:** Zuständigkeit für `{n}` Threads geändert |
| Show `{n}` more line<br>Show `{n}` more lines | **1:** `{n}` weitere Zeile anzeigen<br>**0, 2, 3:** `{n}` weitere Zeilen anzeigen |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | Vorschau von `{n}` Zeichen. Die vollständige Ausgabe wird geladen, sobald dies fertig ist. |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | Vorschau von `{n}` Zeichen. Die vollständige Ausgabe überschreitet das Limit der Detailantwort. |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | Vorschau von `{n}` Zeichen. Die vollständige Ausgabe ist nicht mehr verfügbar, weil ihre Aufbewahrungsfrist abgelaufen ist. |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | Vollständige Ausgabe wird geladen (`{n}` Zeichen)… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | Vollständige Ausgabe konnte nicht geladen werden (`{n}` Zeichen). |
| `{n}` character<br>`{n}` characters | `{n}` Zeichen |
| Generated image: `{name}` | Erzeugtes Bild: `{name}` |
| Viewed image: `{name}` | Angesehenes Bild: `{name}` |
| Open image preview: `{name}` | Bildvorschau öffnen: `{name}` |
| Open `{name}` in full screen preview | `{name}` in der Vollbildvorschau öffnen |
| Copy path for `{name}` | Pfad kopieren: `{name}` |
| Open `{name}` in editor | `{name}` im Editor öffnen |
| `{name}` has no changes to expand | `{name}` hat keine Änderungen zum Aufklappen |
| `{name}` image preview | Bildvorschau von `{name}` |
| Open in editor (`{name}`) | Im Editor öffnen (`{name}`) |
| detached `{name}` | detached `{name}` |
| `{name}` (empty) | `{name}` (leer) |
| Unknown checkout: {message} | Unbekannter Checkout: {message} |
| Could not load models for `{name}`. | Modelle für `{name}` konnten nicht geladen werden. |
| `{name}` (current thread) | `{name}` (aktueller Thread) |
| Provider, model and reasoning (`{name}`) | Anbieter, Modell und Denkaufwand (`{name}`) |
| Turn on {label} to use this model | Schalte „{label}“ ein, um dieses Modell zu verwenden |
| Turn off {label} to use this model | Schalte „{label}“ aus, um dieses Modell zu verwenden |
| Not available with {label} set to {label2} | Nicht verfügbar, wenn „{label}“ auf {label2} steht |
| Microphone `{n}` | Mikrofon `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | **1:** Nur Anhang (`{n}` Datei)<br>**0, 2, 3:** Nur Anhang (`{n}` Dateien) |
| Attachment only (`{name}`) | Nur Anhang (`{name}`) |
| Failed to attach: `{name}` | Anhängen fehlgeschlagen: `{name}` |
| Failed to attach `{name}`: {message} | `{name}` konnte nicht angehängt werden: {message} |
| Question `{n}` answer | Antwort auf Frage `{n}` |
| Filter and sort: {label}, {label2} | Filter und Sortierung: {label}, {label2} |
| Filter and sort: {label}, {label2}, ascending | Filter und Sortierung: {label}, {label2}, aufsteigend |
| Filter and sort: {label}, {label2}, descending | Filter und Sortierung: {label}, {label2}, absteigend |
| {label}, ascending. Sort descending | {label}, aufsteigend. Absteigend sortieren |
| {label}, descending. Sort ascending | {label}, absteigend. Aufsteigend sortieren |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | `{name}`+Enter öffnet in geteilter Ansicht. Escape kehrt zu den Befehlen zurück. |
| {label} (Esc) | {label} (Esc) |
| Thread details: `{name}` | Thread-Details: `{name}` |
| Thread: `{name}` | Thread: `{name}` |
| `{n}`+ results | `{n}`+ Ergebnisse |
| A compatible update to `{name}` is still available. Retry when you’re ready. | Ein kompatibles Update auf `{name}` ist weiterhin verfügbar. Versuche es erneut, wenn es dir passt. |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | Gib den Umzug nur auf, wenn auf `{name}` kein Server läuft. Hat er den Server schon übernommen, laufen zwei Server mit denselben Daten. |
| Actions for `{n}` threads | Aktionen für `{n}` Threads |
| All `{n}` machines are offline. | Alle `{n}` Rechner sind offline. |
| Allow Full Disk Access for `{name}` | Festplattenvollzugriff für `{name}` erlauben |
| Already installed for use outside bb at `{name}`, by npm. | Bereits per npm für die Nutzung außerhalb von bb installiert unter `{name}`. |
| Also listed in `{name}` | Auch gelistet in `{name}` |
| Also published in `{name}` | Auch veröffentlicht in `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | Ein anderes bb unter `{name}` steht in deinem PATH weiter vorne. Entferne es, um dieses zu installieren. |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | Ein anderes Plugin mit der ID „`{name}`“ ist aus `{name2}` installiert. Entferne es, um dieses zu installieren. |
| Browse {label} plugins | Plugins der Kategorie „{label}“ ansehen |
| Browse to the project folder on `{name}`, or edit the path directly. | Navigiere zum Projektordner auf `{name}` oder bearbeite den Pfad direkt. |
| Can't import from `{name}` | Import aus `{name}` nicht möglich |
| Can't reach `{name}`. Make sure bb is running there, then retry. | `{name}` ist nicht erreichbar. Prüfe, ob bb dort läuft, und versuche es erneut. |
| Cancel signing in to `{name}` | Anmeldung bei `{name}` abbrechen |
| Category: {label} | Kategorie: {label} |
| Changelog for bb `{name}` | Changelog für bb `{name}` |
| Check `{name}`'s CLIs again | CLIs auf `{name}` erneut prüfen |
| Chooses `{name}` (from bb). | Wählt `{name}` (von bb). |
| Chooses `{name}` (`{name2}`). | Wählt `{name}` (`{name2}`). |
| Chooses `{name}`. | Wählt `{name}`. |
| Cleanup retried for `{name}` | Aufräumen für `{name}` erneut gestartet |
| Collapse finished `{name}` turns | Abgeschlossene Runden von `{name}` einklappen |
| Copy plugin path: `{name}` | Plugin-Pfad kopieren: `{name}` |
| Could not read `{name}`'s cookies. | Die Cookies von `{name}` konnten nicht gelesen werden. |
| Couldn't change the permission limit for `{name}`. | Das Berechtigungslimit für `{name}` konnte nicht geändert werden. |
| Couldn't change the settings for `{name}`. | Die Einstellungen für `{name}` konnten nicht geändert werden. |
| Couldn't check `{name}`. | `{name}` konnte nicht geprüft werden. |
| Couldn't confirm the switch to `{name}` | Wechsel zu `{name}` konnte nicht bestätigt werden |
| Couldn't delete the old server copy on `{name}`. | Die alte Serverkopie auf `{name}` konnte nicht gelöscht werden. |
| Couldn't move the server to `{name}` | Server konnte nicht zu `{name}` umziehen |
| Couldn't remove `{name}`. | `{name}` konnte nicht entfernt werden. |
| Default shortcut for {label} | Standard-Tastenkürzel für „{label}“ |
| Default shortcuts for {label} | Standard-Tastenkürzel für „{label}“ |
| Deleted the old server copy on `{name}` | Alte Serverkopie auf `{name}` gelöscht |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | Beim Löschen von „`{name}`“ werden das Projekt und alle seine Threads entfernt, auch archivierte. Checkouts bleiben auf der Festplatte. |
| Disabling `{name}` failed | Deaktivieren von `{name}` fehlgeschlagen |
| Enabling `{name}` failed | Aktivieren von `{name}` fehlgeschlagen |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | Gib einen absoluten WSL-Pfad zum Projektordner auf `{name}` ein, etwa /home/me/repo oder /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | Gib einen absoluten Windows-Pfad zum Projektordner auf `{name}` ein, etwa C:\\Users\\me\\repo. |
| Enter an absolute path on `{name}` to the project folder. | Gib einen absoluten Pfad zum Projektordner auf `{name}` ein. |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | Alle Rechner und Apps wechseln zu `{name}`. Der Umzug lässt sich jetzt nicht mehr abbrechen. |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | Jeder Thread in „`{name}`“ auf `{name2}` kann diesen Ordner lesen und schreiben. Wähle einen Ordner außerhalb des Checkouts des Projekts. |
| Failed to update `{name}`. | `{name}` konnte nicht aktualisiert werden. |
| Files named `{name}` | Dateien namens `{name}` |
| Filter plugins by category: {label} | Plugins nach Kategorie filtern: {label} |
| From the `{name}` plugin. | Aus dem Plugin `{name}`. |
| Global value for `{name}` | Globaler Wert für `{name}` |
| Global variable `{name}` | Globale Variable `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | Wenn auf `{name}` kein Server läuft, gib den Umzug auf, damit der Server hier bleibt. Stoppt dieser Server, führe auf diesem Computer bb server unlock aus. |
| Import `{n}` cookie<br>Import `{n}` cookies | **1:** `{n}` Cookie importieren<br>**0, 2, 3:** `{n}` Cookies importieren |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | **1:** `{n}` Cookie aus `{name}` importiert<br>**0, 2, 3:** `{n}` Cookies aus `{name}` importiert |
| Install this `{name}` plugin from its listed npm package. | Dieses Plugin von `{name}` aus dem gelisteten npm-Paket installieren. |
| Install this `{name}` plugin from its listed source repository. | Dieses Plugin von `{name}` aus dem gelisteten Quell-Repository installieren. |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | Installiert unter `{name}`, aber der Ordner ist nicht in deinem PATH. Füge den Ordner zu deinem PATH hinzu, um bb außerhalb von bb zu nutzen. |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | Installiert unter `{name}`. Du kannst bb aus jedem Terminal steuern, ebenso Agents außerhalb von bb wie Claude Code oder Codex. |
| Installed the bb CLI skills on `{name}` | bb-CLI-Skills auf `{name}` installiert |
| It isn’t compatible with this bb. `{name}` remains installed. | Es ist nicht mit diesem bb kompatibel. `{name}` bleibt installiert. |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | Benötigt bb `{name}`, aktuell läuft bb `{name2}`. `{name3}` bleibt installiert. |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | Benötigt das bb-Plugin-SDK `{name}`, aktuell läuft das SDK `{name2}`. `{name3}` bleibt installiert. |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | Gibt einen ungültigen Bereich für engines.bb an: "`{name}`". `{name2}` bleibt installiert. |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | Gibt einen ungültigen Bereich für engines.bbPluginSdk an: "`{name}`". `{name2}` bleibt installiert. |
| Kept as direct installs: `{name}` | Als direkte Installationen behalten: `{name}` |
| Last refresh failed: {message} | Letzte Aktualisierung fehlgeschlagen: {message} |
| Line `{n}`: expected NAME=value. | Zeile `{n}`: NAME=value erwartet. |
| Line `{n}`: unexpected text after closing quote. | Zeile `{n}`: unerwarteter Text nach dem schließenden Anführungszeichen. |
| Line `{n}`: unterminated " quote. | Zeile `{n}`: nicht geschlossenes "-Anführungszeichen. |
| Line `{n}`: unterminated ' quote. | Zeile `{n}`: nicht geschlossenes '-Anführungszeichen. |
| Marketplace to install `{name}` from | Marktplatz, aus dem `{name}` installiert wird |
| Moving server to `{name}` | Server zieht zu `{name}` um |
| Needs version `{name}` or newer | Benötigt Version `{name}` oder neuer |
| No cookies were imported from `{name}` | Aus `{name}` wurden keine Cookies importiert |
| No old server copy was left on `{name}` | Auf `{name}` war keine alte Serverkopie mehr |
| Nothing to update across `{n}` plugins. | Bei allen `{n}` Plugins nichts zu aktualisieren. |
| Plugin for {label} | Plugin für „{label}“ |
| Remove "`{name}`" and all of its threads? This cannot be undone. | „`{name}`“ und alle seine Threads entfernen? Das lässt sich nicht rückgängig machen. |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | „`{name}`“ aus bb entfernen und seine Einstellungen, Secrets, gespeicherten Dateien und Zeitpläne löschen? Die Quelldateien bleiben auf der Festplatte. Um es in einen anderen Ordner zu verschieben, installiere stattdessen den neuen Pfad; so bleiben die Einstellungen erhalten. |
| Remove "`{name}`" from this project? This cannot be undone. | „`{name}`“ aus diesem Projekt entfernen? Das lässt sich nicht rückgängig machen. |
| Remove `{name}` approval | Freigabe für `{name}` entfernen |
| Retry failed updates on `{name}` | Fehlgeschlagene Updates auf `{name}` wiederholen |
| Retry on `{name}` now | Jetzt auf `{name}` wiederholen |
| Retry update to `{name}` | Update auf `{name}` wiederholen |
| Retry `{name}` update to `{name2}` | Update von `{name}` auf `{name2}` wiederholen |
| Retrying the update on `{name}` | Update auf `{name}` wird wiederholt |
| Retrying the update on `{n}` machines | Update auf `{n}` Rechnern wird wiederholt |
| Review the update of `{name}` to `{name2}` | Update von `{name}` auf `{name2}` prüfen |
| Revokes `{name}`'s access to this server. {label} | Entzieht `{name}` den Zugriff auf diesen Server. {label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | Führe diesen Befehl auf `{name}` aus, um den Rechner wieder online zu bringen. Seine Projekte, Umgebungen und sein Verlauf bleiben erhalten. |
| Screenshot `{n}` of `{n2}` | Screenshot `{n}` von `{n2}` |
| Server moved to `{name}` | Server ist zu `{name}` umgezogen |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | Der bb-Rechner auf diesem Computer hat unter `{name}` ein bb hinzugefügt, das ein älteres bb ausführen kann. Installieren ersetzt es durch dieses. |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | Der Marktplatz listet jetzt `{name}`. Das Update kann inkompatible Änderungen enthalten, daher installiert bb es erst, wenn du es geprüft hast. |
| The marketplace now lists `{name}`. Review it to change the range and update. | Der Marktplatz listet jetzt `{name}`. Prüfe es, um den Bereich zu ändern und zu aktualisieren. |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | Der neue Rechner verbindet sich mit dem bb-Server auf `{name}`. Lass diesen Computer eingeschaltet, damit der neue Rechner weiterarbeiten kann. |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | Der Server läuft hier weiter. Falls `{name}` ihn doch übernommen hat, stoppe den Server dort. |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | Der Server ist von `{name}` zu `{name2}` umgezogen. Die alten Serverdaten liegen noch auf `{name}`, gesperrt, damit bb daraus keinen Server startet. Behalte sie als Sicherung oder lösche sie, sobald der neue Server läuft. |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | Der Server auf `{name}` startet. Diese Seite öffnet `{name2}`, sobald er antwortet. |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | Der Server auf `{name}` startet. Diese Seite verbindet sich neu, sobald er antwortet. |
| The server restarted before the move to `{name}` finished, so nothing switched over. | Der Server wurde neu gestartet, bevor der Umzug zu `{name}` fertig war, daher wurde nichts umgestellt. |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | Dieser Computer, `{name}`, ist dein bb-Server. Füge Laptops oder Cloud-Rechner hinzu, die sich mit ihm verbinden und Agents ausführen. Rechner verwaltest du jederzeit unter Einstellungen \> Rechner. |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | „`{name}`“ deinstallieren und seine verwalteten Dateien, Einstellungen, Secrets, gespeicherten Dateien und Zeitpläne löschen? |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | **1:** `{n}` CLI-Tool aktualisieren<br>**0, 2, 3:** Alle `{n}` CLI-Tools aktualisieren |
| Update retry requested for `{name}` | Erneutes Update für `{name}` angefordert |
| Update to `{name}` failed and was rolled back. | Update auf `{name}` fehlgeschlagen und zurückgesetzt. |
| Updating bb on `{name}` | bb wird auf `{name}` aktualisiert |
| Updating `{n}` of `{n2}` | `{n}` von `{n2}` wird aktualisiert |
| Value for variable `{n}` | Wert für Variable `{n}` |
| Variable name `{n}` | Variablenname `{n}` |
| View `{name}` update log | Update-Protokoll von `{name}` ansehen |
| You, from `{name}` | Du, aus `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb konnte `{name}` nicht aktivieren und hat `{name2}` wiederhergestellt. |
| bb `{name}` has no changelog in the app. | Für bb `{name}` gibt es in der App keinen Changelog. |
| {label} Nothing is ready, so bb falls back. | {label} Nichts ist bereit, daher greift bb auf die Ausweichlösung zurück. |
| {label} Test failed: {message} | {label} Test fehlgeschlagen: {message} |
| {label} The `{name}` plugin is not loaded. | {label} Das Plugin `{name}` ist nicht geladen. |
| {label} Using `{name}`. | {label} Verwendet `{name}`. |
| {label} Using `{name}`. Test failed: {message} | {label} Verwendet `{name}`. Test fehlgeschlagen: {message} |
| {message}. The last catalog bb validated is still in use. | {message}. Der zuletzt von bb geprüfte Katalog wird weiter verwendet. |
| `{n}` minutes | **1:** `{n}` Minute<br>**0, 2, 3:** `{n}` Minuten |
| `{n}` new commit on main<br>`{n}` new commits on main | **1:** `{n}` neuer Commit auf main<br>**0, 2, 3:** `{n}` neue Commits auf main |
| `{n}` of `{n2}` machines | **1:** `{n}` von `{n2}` Rechner<br>**0, 2, 3:** `{n}` von `{n2}` Rechnern |
| `{n}` other machines have nothing to update | Auf `{n}` weiteren Rechnern gibt es nichts zu aktualisieren |
| `{n}` skipped | `{n}` übersprungen |
| `{n}` skipped (`{name}`) | `{n}` übersprungen (`{name}`) |
| `{n}` skipped (`{name}` and `{name2}`) | `{n}` übersprungen (`{name}` und `{name2}`) |
| `{n}` skipped (`{name}` and `{n2}` more) | `{n}` übersprungen (`{name}` und `{n2}` weitere) |
| `{n}` unarchived threads on this machine: | `{n}` nicht archivierte Threads auf diesem Rechner: |
| `{n}` variable found.<br>`{n}` variables found. | **1:** `{n}` Variable gefunden.<br>**0, 2, 3:** `{n}` Variablen gefunden. |
| `{name}` (from bb) | `{name}` (von bb) |
| `{name}` (listed by the marketplace) | `{name}` (vom Marktplatz gelistet) |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}` (Tags `{name2}`vX.Y.Z) |
| `{name}` authorization code | Autorisierungscode für `{name}` |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` hat die Übernahme nicht bestätigt, daher bleibt dieser Server aktiv, aber schreibgeschützt. bb prüft weiter und schließt den Umzug ab, sobald `{name}` antwortet. |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` ist außerhalb des Versionsbereichs `{name2}` verfügbar, dem dieses Plugin folgt. |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` wechselt zum neuen Server. Diese Seite öffnet ihn, sobald er bereit ist. |
| `{name}` isn’t compatible with this bb | `{name}` ist nicht mit diesem bb kompatibel |
| `{name}` isn’t compatible with this bb. | `{name}` ist nicht mit diesem bb kompatibel. |
| `{name}` screenshot `{n}` | `{name}`: Screenshot `{n}` |
| `{name}` setup log copied | Einrichtungsprotokoll von `{name}` kopiert |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | **1:** `{name}` · `{n}` Cookie importiert<br>**0, 2, 3:** `{name}` · `{n}` Cookies importiert |
| `{name}` — Previous version and data restored. | `{name}` – Vorherige Version und Daten wiederhergestellt. |
| `{name}` — already installed | `{name}` – bereits installiert |
| `{name}`'s GitHub avatar | GitHub-Avatar von `{name}` |
| `{name}`'s avatar | Avatar von `{name}` |
| `{name}`, automatically | `{name}`, automatisch |
| · subdirectory `{name}` | · Unterverzeichnis `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} Test: „`{name}`“ von `{name2}` in `{n}` ms. |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} Verwendet `{name}`. Test: „`{name2}`“ von `{name3}` in `{n}` ms. |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} Nichts ist bereit, daher greift bb auf die Ausweichlösung zurück. Test fehlgeschlagen: {message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} Das Plugin `{name}` ist nicht geladen. Test fehlgeschlagen: {message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | Der Server ist von `{name}` zu `{name2}` umgezogen. Die alten Serverdaten liegen noch auf `{name}`, gesperrt, damit bb daraus keinen Server startet. Behalte sie als Sicherung oder lösche sie, sobald der neue Server läuft. Um sie zu löschen, muss `{name}` online sein. |
| Plugin for `{name}` code blocks | Plugin für Codeblöcke `{name}` |
| Plugin for .`{name}` files | Plugin für Dateien .`{name}` |
| Address and search bar (`{name}`) | Adress- und Suchleiste (`{name}`) |
| Find in page (`{name}`) | Auf Seite suchen (`{name}`) |
| The browser could not reach `{name}`. Start the server, then reload. | Der Browser konnte `{name}` nicht erreichen. Starte den Server und lade dann neu. |
| Toggle sidebar (`{name}`) | Seitenleiste umschalten (`{name}`) |
| BB request timed out after `{n}` seconds. | **1:** Zeitüberschreitung der bb-Anfrage nach `{n}` Sekunde.<br>**0, 2, 3:** Zeitüberschreitung der bb-Anfrage nach `{n}` Sekunden. |
| BB request timed out after `{n}` ms. | Zeitüberschreitung der bb-Anfrage nach `{n}` ms. |
| Blocked by the "`{name}`" plugin: {message} | Vom Plugin „`{name}`“ blockiert: {message} |
| {message} Disable that plugin to continue. | {message} Deaktiviere dieses Plugin, um fortzufahren. |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | **1:** `{n}` ungenutzte zwischengespeicherte Plugin-Version gelöscht.<br>**0, 2, 3:** `{n}` ungenutzte zwischengespeicherte Plugin-Versionen gelöscht. |
| Freed `{n}` B | `{n}` B freigegeben |
| Freed `{n}` KB | `{n}` KB freigegeben |
| Freed `{n}` MB | `{n}` MB freigegeben |
| Freed `{n}` GB | `{n}` GB freigegeben |
| Failed to open target: HTTP `{n}` | App konnte nicht geöffnet werden: HTTP `{n}` |
| Request failed with status `{n}` | Anfrage mit Status `{n}` fehlgeschlagen |
| The clipboard image request failed with `{n}` | Die Anfrage des Bilds für die Zwischenablage ist mit `{n}` fehlgeschlagen |
| Name must be `{n}` characters or fewer. | Der Name darf höchstens `{n}` Zeichen lang sein. |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}` (`{n}` MB) ist zu groß, um über diese Verbindung hochgeladen zu werden |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}` ist `{n}` MB groß und überschreitet das Anhanglimit von `{n2}` MB |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | **1:** Gilt für `{n}` Thread mit übergeordnetem Thread<br>**0, 2, 3:** Gilt für `{n}` Threads mit übergeordnetem Thread |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | **1:** Update, sobald `{n}` Minute lang kein Thread gelaufen ist<br>**0, 2, 3:** Update, sobald `{n}` Minuten lang kein Thread gelaufen ist |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | **1:** Update, sobald `{n}` Min. lang kein Thread gelaufen ist (`{n2}` läuft)<br>**0, 2, 3:** Update, sobald `{n}` Min. lang kein Thread gelaufen ist (`{n2}` laufen) |
| `{n}` threads are running. Updating restarts bb and interrupts them. | **1:** `{n}` Thread läuft. Das Update startet bb neu und unterbricht ihn.<br>**0, 2, 3:** `{n}` Threads laufen. Das Update startet bb neu und unterbricht sie. |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | **1:** `{n}` Thread läuft. Das Update startet bb neu, danach läuft er weiter.<br>**0, 2, 3:** `{n}` Threads laufen. Das Update startet bb neu, danach laufen sie weiter. |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}` (`{name2}`) funktioniert nicht mehr, daher hat bb stattdessen die Kopfzeile „{label}“ angezeigt. |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}` (`{name2}`) funktioniert nicht mehr, daher hat bb stattdessen „{label}“ angezeigt. |
| The `{name}` plugin's thread list stopped working. | Die Thread-Liste des Plugins `{name}` funktioniert nicht mehr. |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | Die Thread-Liste des Plugins `{name}` funktioniert nicht mehr; bis zum Neuladen wird „{label}“ angezeigt. |
| The `{name}` plugin's composer stopped working. | Das Eingabefeld des Plugins `{name}` funktioniert nicht mehr. |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | Das Eingabefeld des Plugins `{name}` funktioniert nicht mehr; bis zum Neuladen wird „{label}“ angezeigt. |
| Command exited with code `{n}` | Befehl mit Code `{n}` beendet |
| Command exited after signal `{name}` | Befehl nach Signal `{name}` beendet |
| Couldn't set up `{name}` on `{name2}`. | `{name}` konnte auf `{name2}` nicht eingerichtet werden. |
| That folder no longer exists on `{name}`. | Dieser Ordner existiert auf `{name}` nicht mehr. |
| Use an existing folder on `{name}` | Vorhandenen Ordner auf `{name}` verwenden |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}` hat dieses Projekt noch nicht. Wähle, wie es dorthin kommt – das passiert nur einmal. |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}` hat dieses Projekt noch nicht. Gib den Projektordner auf `{name}` an – das passiert nur einmal. |
| Show threads under `{name}` | Threads von „`{name}`“ einblenden |
| Hide threads under `{name}` | Threads von „`{name}`“ ausblenden |
| Needs update · daemon protocol `{n}` · server protocol 297 | Update nötig · Daemon-Protokoll `{n}` · Server-Protokoll 297 |
| `{name}` has no model to use yet | `{name}` hat noch kein Modell, das verwendet werden kann |
| `{name}` input control crashed. | Das Eingabe-Steuerelement von `{name}` ist abgestürzt. |
| `{name}` needs its plugin's control | `{name}` braucht das Steuerelement seines Plugins |
| `{name}` needs its plugin's control. | `{name}` braucht das Steuerelement seines Plugins. |
| Choose at least `{n}` options. | **1:** Wähle mindestens `{n}` Option.<br>**0, 2, 3:** Wähle mindestens `{n}` Optionen. |
| Choose at most `{n}` options. | **1:** Wähle höchstens `{n}` Option.<br>**0, 2, 3:** Wähle höchstens `{n}` Optionen. |
| Enter at least `{n}` characters. | Gib mindestens `{n}` Zeichen ein. |
| Enter at most `{n}` characters. | Gib höchstens `{n}` Zeichen ein. |
| Enter a value of at least `{n}`. | Gib einen Wert von mindestens `{n}` ein. |
| Enter a value of at most `{n}`. | Gib einen Wert von höchstens `{n}` ein. |
| Source: `{n}` selected | Quelle: `{n}` ausgewählt |
| `{n}` updates available | **1:** `{n}` Update verfügbar<br>**0, 2, 3:** `{n}` Updates verfügbar |
| Enter a value of at least -`{n}`. | Gib einen Wert von mindestens -`{n}` ein. |
| Enter a value of at most -`{n}`. | Gib einen Wert von höchstens -`{n}` ein. |
| Last used `{n}`m ago | Zuletzt verwendet vor `{n}` Min. |
| Last used `{n}`h ago | Zuletzt verwendet vor `{n}` Std. |
| Last used `{n}`d ago | **1:** Zuletzt verwendet vor `{n}` Tag<br>**0, 2, 3:** Zuletzt verwendet vor `{n}` Tagen |
| Last moved `{n}`m ago | Zuletzt verschoben vor `{n}` Min. |
| Last moved `{n}`h ago | Zuletzt verschoben vor `{n}` Std. |
| Last moved `{n}`d ago | **1:** Zuletzt verschoben vor `{n}` Tag<br>**0, 2, 3:** Zuletzt verschoben vor `{n}` Tagen |
| Last moved `{n}`m ago · `{n2}` moving | Zuletzt verschoben vor `{n}` Min. · wird verschoben: `{n2}` |
| Last moved `{n}`h ago · `{n2}` moving | Zuletzt verschoben vor `{n}` Std. · wird verschoben: `{n2}` |
| Last moved `{n}`d ago · `{n2}` moving | **1:** Zuletzt verschoben vor `{n}` Tg. · wird verschoben: `{n2}`<br>**0, 2, 3:** Zuletzt verschoben vor `{n}` Tg. · wird verschoben: `{n2}` |
| scanned `{n}`m ago | gescannt vor `{n}` Min. |
| scanned `{n}`h ago | gescannt vor `{n}` Std. |
| scanned `{n}`d ago | **1:** gescannt vor `{n}` Tag<br>**0, 2, 3:** gescannt vor `{n}` Tagen |
| Offline · last seen `{n}`m ago | Offline · zuletzt online vor `{n}` Min. |
| Offline · last seen `{n}`h ago | Offline · zuletzt online vor `{n}` Std. |
| Offline · last seen `{n}`d ago | **1:** Offline · zuletzt online vor `{n}` Tag<br>**0, 2, 3:** Offline · zuletzt online vor `{n}` Tagen |
| Last moved just now · `{n}` moving | Zuletzt verschoben: gerade eben · wird verschoben: `{n}` |
| `{n}` KB | `{n}` KB |
| `{n}` MB | `{n}` MB |
| `{n}` GB | `{n}` GB |
| `{n}` TB | `{n}` TB |
| `{n}` B free | `{n}` B frei |
| `{n}` KB free | `{n}` KB frei |
| `{n}` MB free | `{n}` MB frei |
| `{n}` GB free | `{n}` GB frei |
| `{n}` TB free | `{n}` TB frei |
| `{n}` B freed | `{n}` B freigegeben |
| `{n}` KB freed | `{n}` KB freigegeben |
| `{n}` MB freed | `{n}` MB freigegeben |
| `{n}` GB freed | `{n}` GB freigegeben |
| `{n}` TB freed | `{n}` TB freigegeben |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | **1:** `{n}` B in `{n2}` Thread<br>**0, 2, 3:** `{n}` B in `{n2}` Threads |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | **1:** `{n}` KB in `{n2}` Thread<br>**0, 2, 3:** `{n}` KB in `{n2}` Threads |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | **1:** `{n}` MB in `{n2}` Thread<br>**0, 2, 3:** `{n}` MB in `{n2}` Threads |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | **1:** `{n}` GB in `{n2}` Thread<br>**0, 2, 3:** `{n}` GB in `{n2}` Threads |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | **1:** `{n}` TB in `{n2}` Thread<br>**0, 2, 3:** `{n}` TB in `{n2}` Threads |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | **1:** `{n}` B in `{n2}` Dev-Instanz<br>**0, 2, 3:** `{n}` B in `{n2}` Dev-Instanzen |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | **1:** `{n}` KB in `{n2}` Dev-Instanz<br>**0, 2, 3:** `{n}` KB in `{n2}` Dev-Instanzen |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | **1:** `{n}` MB in `{n2}` Dev-Instanz<br>**0, 2, 3:** `{n}` MB in `{n2}` Dev-Instanzen |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | **1:** `{n}` GB in `{n2}` Dev-Instanz<br>**0, 2, 3:** `{n}` GB in `{n2}` Dev-Instanzen |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | **1:** `{n}` TB in `{n2}` Dev-Instanz<br>**0, 2, 3:** `{n}` TB in `{n2}` Dev-Instanzen |
| Moved `{n}`m ago · `{n2}` B | Verschoben vor `{n}` Min. · `{n2}` B |
| Moved `{n}`h ago · `{n2}` B | Verschoben vor `{n}` Std. · `{n2}` B |
| Moved `{n}`d ago · `{n2}` B | Verschoben vor `{n}` Tg. · `{n2}` B |
| Moved just now · `{n}` B | Gerade eben verschoben · `{n}` B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | Threads: `{n}` · `{n2}` B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | Treffer: `{n}` · `{n2}` B |
| Moved `{n}`m ago · `{n2}` KB | Verschoben vor `{n}` Min. · `{n2}` KB |
| Moved `{n}`h ago · `{n2}` KB | Verschoben vor `{n}` Std. · `{n2}` KB |
| Moved `{n}`d ago · `{n2}` KB | Verschoben vor `{n}` Tg. · `{n2}` KB |
| Moved just now · `{n}` KB | Gerade eben verschoben · `{n}` KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | Threads: `{n}` · `{n2}` KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | Treffer: `{n}` · `{n2}` KB |
| Moved `{n}`m ago · `{n2}` MB | Verschoben vor `{n}` Min. · `{n2}` MB |
| Moved `{n}`h ago · `{n2}` MB | Verschoben vor `{n}` Std. · `{n2}` MB |
| Moved `{n}`d ago · `{n2}` MB | Verschoben vor `{n}` Tg. · `{n2}` MB |
| Moved just now · `{n}` MB | Gerade eben verschoben · `{n}` MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | Threads: `{n}` · `{n2}` MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | Treffer: `{n}` · `{n2}` MB |
| Moved `{n}`m ago · `{n2}` GB | Verschoben vor `{n}` Min. · `{n2}` GB |
| Moved `{n}`h ago · `{n2}` GB | Verschoben vor `{n}` Std. · `{n2}` GB |
| Moved `{n}`d ago · `{n2}` GB | Verschoben vor `{n}` Tg. · `{n2}` GB |
| Moved just now · `{n}` GB | Gerade eben verschoben · `{n}` GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | Threads: `{n}` · `{n2}` GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | Treffer: `{n}` · `{n2}` GB |
| Moved `{n}`m ago · `{n2}` TB | Verschoben vor `{n}` Min. · `{n2}` TB |
| Moved `{n}`h ago · `{n2}` TB | Verschoben vor `{n}` Std. · `{n2}` TB |
| Moved `{n}`d ago · `{n2}` TB | Verschoben vor `{n}` Tg. · `{n2}` TB |
| Moved just now · `{n}` TB | Gerade eben verschoben · `{n}` TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | Threads: `{n}` · `{n2}` TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | Treffer: `{n}` · `{n2}` TB |
| `{n}` day<br>`{n}` days | **1:** `{n}` Tag<br>**0, 2, 3:** `{n}` Tage |
| `{n}` week<br>`{n}` weeks | **1:** `{n}` Woche<br>**0, 2, 3:** `{n}` Wochen |
| `{n}` year<br>`{n}` years | **1:** `{n}` Jahr<br>**0, 2, 3:** `{n}` Jahre |
| `{n}` worktree<br>`{n}` worktrees | **1:** `{n}` Worktree<br>**0, 2, 3:** `{n}` Worktrees |
| `{n}` instance<br>`{n}` instances | **1:** `{n}` Instanz<br>**0, 2, 3:** `{n}` Instanzen |
| `{n}` development instance<br>`{n}` development instances | **1:** `{n}` Entwicklungsinstanz<br>**0, 2, 3:** `{n}` Entwicklungsinstanzen |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | **1:** `{n}` nicht committete Änderung<br>**0, 2, 3:** `{n}` nicht committete Änderungen |
| `{n}` commit on no branch<br>`{n}` commits on no branch | **1:** `{n}` Commit auf keinem Branch<br>**0, 2, 3:** `{n}` Commits auf keinem Branch |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | Nicht committete Änderungen: `{n}` · Commits auf keinem Branch: `{n2}` |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | **1:** `{n}` Checkout entfernen<br>**0, 2, 3:** `{n}` Checkouts entfernen |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | **1:** `{n}` Worktree entfernen<br>**0, 2, 3:** `{n}` Worktrees entfernen |
| Remove all `{n}` | Alle `{n}` entfernen |
| Keep the `{n}` with changes | Die `{n}` mit Änderungen behalten |
| `{n}` storage action completed<br>`{n}` storage actions completed | **1:** `{n}` Speicheraktion abgeschlossen<br>**0, 2, 3:** `{n}` Speicheraktionen abgeschlossen |
| `{n}` instance deleted<br>`{n}` instances deleted | **1:** `{n}` Instanz gelöscht<br>**0, 2, 3:** `{n}` Instanzen gelöscht |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | **1:** `{n}` Instanz entfernt · {label} freigegeben<br>**0, 2, 3:** `{n}` Instanzen entfernt · {label} freigegeben |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | Zuletzt geprüft: {label} · archiviert: `{n}` · in den Kaltspeicher verschoben: `{n2}` · gelöscht: `{n3}` |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | Zuletzt geprüft: {label} · archiviert: `{n}` · in den Kaltspeicher verschoben: `{n2}` · gelöscht: `{n3}` · fehlgeschlagen: `{n4}` |
| Nothing moved yet · `{n}` moving | Noch nichts verschoben · wird verschoben: `{n}` |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | Kann nicht geleert werden: Der Checkout `{name}` gehört zu einer Umgebung, die offen gehalten wird. Lösche zuerst diese Umgebung. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | Kann nicht geleert werden: Der Checkout `{name}` wird noch von „`{name2}`“ verwendet. Archiviere oder verschiebe diese Arbeit zuerst. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | **1:** Kann nicht geleert werden: Der Checkout `{name}` wird noch von „`{name2}`“ und `{n}` weiteren Thread verwendet. Archiviere oder verschiebe diese Arbeit zuerst.<br>**0, 2, 3:** Kann nicht geleert werden: Der Checkout `{name}` wird noch von „`{name2}`“ und `{n}` weiteren Threads verwendet. Archiviere oder verschiebe diese Arbeit zuerst. |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | **1:** Gespeicherte Dateien jeder Größe aus `{n}` archivierten Thread leeren. Angeheftete und laufende Threads werden übersprungen. Unterhaltungen und hochgeladene Anhänge bleiben erhalten.<br>**0, 2, 3:** Gespeicherte Dateien jeder Größe aus `{n}` archivierten Threads leeren. Angeheftete und laufende Threads werden übersprungen. Unterhaltungen und hochgeladene Anhänge bleiben erhalten. |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | **1:** Dateien ab 10 MB aus `{n}` archivierten Thread löschen. Kleinere Dateien und der Gesprächsverlauf bleiben erhalten. Angeheftete Threads werden übersprungen. Das kann nicht rückgängig gemacht werden.<br>**0, 2, 3:** Dateien ab 10 MB aus `{n}` archivierten Threads löschen. Kleinere Dateien und der Gesprächsverlauf bleiben erhalten. Angeheftete Threads werden übersprungen. Das kann nicht rückgängig gemacht werden. |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | **1:** Ihre Datenbanken, Logs und Thread-Dateien löschen. Quell-Checkouts bleiben erhalten. `{n}` beim letzten Scan laufender Entwicklungsserver wird zuerst gestoppt. Das kann nicht rückgängig gemacht werden.<br>**0, 2, 3:** Ihre Datenbanken, Logs und Thread-Dateien löschen. Quell-Checkouts bleiben erhalten. `{n}` beim letzten Scan laufende Entwicklungsserver werden zuerst gestoppt. Das kann nicht rückgängig gemacht werden. |
| Delete `{name}` from cold storage permanently | „`{name}`“ endgültig aus dem Kaltspeicher löschen |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | **1:** `{n}` große Datei löschen ({label})?<br>**0, 2, 3:** `{n}` große Dateien löschen ({label})? |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | **1:** {label} gespeicherte Dateien aus `{n}` archivierten Thread auf diesem Rechner löschen. Unterhaltungen und hochgeladene Anhänge bleiben erhalten. Angeheftete und laufende Threads werden übersprungen. Das kann nicht rückgängig gemacht werden.<br>**0, 2, 3:** {label} gespeicherte Dateien aus `{n}` archivierten Threads auf diesem Rechner löschen. Unterhaltungen und hochgeladene Anhänge bleiben erhalten. Angeheftete und laufende Threads werden übersprungen. Das kann nicht rückgängig gemacht werden. |
| Free up {label} from archived threads | {label} aus archivierten Threads freigeben |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | **1:** Behalten, weil es `{n}` nicht committete Änderung hat<br>**0, 2, 3:** Behalten, weil es `{n}` nicht committete Änderungen hat |
| No threads in cold storage match “`{name}`”. | Keine Threads im Kaltspeicher passen zu „`{name}`“. |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | **1:** `{n}` übrig gebliebenen Checkout entfernen ({label})?<br>**0, 2, 3:** `{n}` übrig gebliebene Checkouts entfernen ({label})? |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | **1:** `{n}` Entwicklungsinstanz entfernen ({label})?<br>**0, 2, 3:** `{n}` Entwicklungsinstanzen entfernen ({label})? |
| Remove {label} of orphaned storage? | {label} verwaisten Speicher entfernen? |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | **1:** `{n}` Worktree entfernen ({label})?<br>**0, 2, 3:** `{n}` Worktrees entfernen ({label})? |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | **1:** `{n}` Worktree entfernen, der {label} lang nicht verwendet wurde ({label2})?<br>**0, 2, 3:** `{n}` Worktrees entfernen, die {label} lang nicht verwendet wurden ({label2})? |
| Remove “`{name}`” anyway ({label})? | „`{name}`“ trotzdem entfernen ({label})? |
| Stop and remove “`{name}`” ({label})? | „`{name}`“ stoppen und entfernen ({label})? |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | **1:** `{n}` Entwicklungsinstanz in \~/.bb-dev, deren Quell-Checkout nicht mehr existiert. Server, die noch daraus laufen, werden vor dem Entfernen gestoppt.<br>**0, 2, 3:** `{n}` Entwicklungsinstanzen in \~/.bb-dev, deren Quell-Checkout nicht mehr existiert. Server, die noch daraus laufen, werden vor dem Entfernen gestoppt. |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | Dateien ab 10 MB: `{n}`, in archivierten Threads: `{n2}`. Kleinere Dateien und der Gesprächsverlauf bleiben erhalten. |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | Dateien ab 10 MB im Thread-Speicher archivierter Threads: `{n}` (Threads: `{n2}`). Beim Löschen bleiben kleinere Dateien wie Berichte erhalten, und der Gesprächsverlauf ist nicht betroffen. |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | **1:** `{n}` davon hat nicht committete Änderungen, die beim Entfernen verloren gehen. Ihre Branches bleiben erhalten. Das kann nicht rückgängig gemacht werden.<br>**0, 2, 3:** `{n}` davon haben nicht committete Änderungen, die beim Entfernen verloren gehen. Ihre Branches bleiben erhalten. Das kann nicht rückgängig gemacht werden. |
| · `{n}` with uncommitted changes | · mit nicht committeten Änderungen: `{n}` |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | „`{name}`“ wird endgültig entfernt. Verweise darauf in der Aufgabenbeschreibung werden ebenfalls entfernt. Das kann nicht rückgängig gemacht werden. |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | „`{name}`“ wird nicht mehr bei dieser Aufgabe aufgeführt. Der Thread selbst wird nicht gelöscht; mit bb tasks attach lässt er sich wieder anhängen. |
| Delete folder “`{name}`”? | Ordner „`{name}`“ löschen? |
| Delete label “`{name}`”? | Label „`{name}`“ löschen? |
| Folder “`{name}`” was already deleted. | Der Ordner „`{name}`“ wurde bereits gelöscht. |
| Could not load the folder's contents: {message} | Inhalt des Ordners konnte nicht geladen werden: {message} |
| Sub-task of `{name}`-`{n}`… | Unteraufgabe von `{name}`-`{n}`… |
| `{n}` agents | **1:** `{n}` Agent<br>**0, 2, 3:** `{n}` Agents |
| `{n}` agents working | **1:** `{n}` Agent arbeitet<br>**0, 2, 3:** `{n}` Agents arbeiten |
| `{n}` labels | **1:** `{n}` Label<br>**0, 2, 3:** `{n}` Labels |
| `{n}` open tasks | **1:** `{n}` offene Aufgabe<br>**0, 2, 3:** `{n}` offene Aufgaben |
| Worktree · `{name}` · `{name2}` | Worktree · `{name}` · `{name2}` |
| Worktree · `{name}` · default | Worktree · `{name}` · Standard |
| Worktree · default · `{name}` | Worktree · Standard · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Pull Request #`{n}`: `{name}` (offen) |
| Pull request #`{n}`: `{name}` (Draft) | Pull Request #`{n}`: `{name}` (Entwurf) |
| Pull request #`{n}`: `{name}` (Merged) | Pull Request #`{n}`: `{name}` (gemergt) |
| Pull request #`{n}`: `{name}` (Closed) | Pull Request #`{n}`: `{name}` (geschlossen) |
| Over the 25 MB attachment limit (`{n}` MB) | Über dem Anhangslimit von 25 MB (`{n}` MB) |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | **1:** Der Kommentar wurde veröffentlicht, aber `{n}` Anhang konnte nicht hochgeladen werden – versuche es unten erneut.<br>**0, 2, 3:** Der Kommentar wurde veröffentlicht, aber `{n}` Anhänge konnten nicht hochgeladen werden – versuche es unten erneut. |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | **1:** Wird von `{n}` Aufgabe verwendet – beim Löschen wird es davon entfernt.<br>**0, 2, 3:** Wird von `{n}` Aufgaben verwendet – beim Löschen wird es davon entfernt. |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | **1:** `{n}` Projekt wird auf die oberste Ebene verschoben. Es werden keine Aufgaben gelöscht.<br>**0, 2, 3:** `{n}` Projekte werden auf die oberste Ebene verschoben. Es werden keine Aufgaben gelöscht. |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | **1:** `{n}` Unterordner wird auf die oberste Ebene verschoben. Es werden keine Aufgaben gelöscht.<br>**0, 2, 3:** `{n}` Unterordner werden auf die oberste Ebene verschoben. Es werden keine Aufgaben gelöscht. |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | Projekte (`{n}`) und Unterordner (`{n2}`) werden auf die oberste Ebene verschoben. Es werden keine Aufgaben gelöscht. |
| Could not create a note: {message} | Notiz konnte nicht erstellt werden: {message} |
| Could not delete `{name}`: {message} | `{name}` konnte nicht gelöscht werden: {message} |
| Could not move `{name}`: {message} | `{name}` konnte nicht verschoben werden: {message} |
| Could not reorder files: {message} | Dateien konnten nicht neu angeordnet werden: {message} |
| Could not save a copy: {message} | Kopie konnte nicht gespeichert werden: {message} |
| Moved `{name}`, but could not preserve its drop position: {message} | `{name}` verschoben, aber die Ablageposition konnte nicht beibehalten werden: {message} |
| Invalid vault path: `{name}` | Ungültiger Vault-Pfad: `{name}` |
| Changes · `{n}` worktrees | Änderungen · `{n}` Worktrees |
| All changes: `{n}` file<br>All changes: `{n}` files | **1:** Alle Änderungen: `{n}` Datei<br>**0, 2, 3:** Alle Änderungen: `{n}` Dateien |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | Alle Änderungen – Dateien: `{n}`, +`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | **1:** Alle Änderungen in `{n}` Worktrees: `{n2}` Datei<br>**0, 2, 3:** Alle Änderungen in `{n}` Worktrees: `{n2}` Dateien |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | Alle Änderungen in `{n}` Worktrees – Dateien: `{n2}`, +`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | Geänderte Dateien ({label}): `{n}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | Geänderte Dateien ({label}): `{n}`, +`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | Geänderte Dateien ({label}): `{n}`, pausiert: `{n2}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | Geänderte Dateien ({label}): `{n}`, +`{n2}` -`{n3}`, pausiert: `{n4}` |
| Couldn't refresh: {message}. Showing the last known status. | Aktualisierung fehlgeschlagen: {message}. Der zuletzt bekannte Status wird angezeigt. |
| No local changes relative to `{name}`. | Keine lokalen Änderungen gegenüber `{name}`. |
| Show image preview for `{name}` | Bildvorschau für `{name}` anzeigen |
| Show raw SVG diff for `{name}` | Rohen SVG-Diff für `{name}` anzeigen |
| `{n}` more file not shown<br>`{n}` more files not shown | **1:** `{n}` weitere Datei nicht angezeigt<br>**0, 2, 3:** `{n}` weitere Dateien nicht angezeigt |
| Open BB thread `{name}` | BB-Thread `{name}` öffnen |
| No open pull requests in `{name}`. | Keine offenen Pull Requests in `{name}`. |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI konnte GitHub nicht erreichen. Prüfe dein Netzwerk oder deinen Schlüsselbund; das Plugin versucht es selbst erneut. ({message}) |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI ist nicht verfügbar oder nicht authentifiziert. Installiere es von cli.github.com, führe \`gh auth login\` aus und lade das Plugin dann neu. ({message}) |
| `{n}` pull request<br>`{n}` pull requests | **1:** `{n}` Pull Request<br>**0, 2, 3:** `{n}` Pull Requests |
| `{n}` failing | **1:** `{n}` schlägt fehl<br>**0, 2, 3:** `{n}` schlagen fehl |
| `{n}` running | **1:** `{n}` läuft<br>**0, 2, 3:** `{n}` laufen |
| `{n}` uploading | **1:** `{n}` wird hochgeladen<br>**0, 2, 3:** `{n}` werden hochgeladen |
| · `{n}` passed | · bestanden: `{n}` |
| · `{n}` passed, `{n2}` failed | · bestanden: `{n}`, fehlgeschlagen: `{n2}` |
| · `{n}` passed, `{n2}` pending | · bestanden: `{n}`, ausstehend: `{n2}` |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · bestanden: `{n}`, fehlgeschlagen: `{n2}`, ausstehend: `{n3}` |
| · `{n}` paused | · pausiert: `{n}` |
| Couldn't load automation: {message} | Automatisierung konnte nicht geladen werden: {message} |
| Failed to delete automation: {message} | Automatisierung konnte nicht gelöscht werden: {message} |
| Failed to run automation: {message} | Automatisierung konnte nicht ausgeführt werden: {message} |
| Failed to update automation: {message} | Automatisierung konnte nicht aktualisiert werden: {message} |
| Failed to pause automation: {message} | Automatisierung konnte nicht pausiert werden: {message} |
| Failed to resume automation: {message} | Automatisierung konnte nicht fortgesetzt werden: {message} |
| No automations match "`{name}`" | Keine Automatisierungen passen zu „`{name}`“ |
| No automations match "`{name}`" with these filters. | Keine Automatisierungen passen zu „`{name}`“ mit diesen Filtern. |
| Working directory: \~`{name}` | Arbeitsverzeichnis: \~`{name}` |
| Working directory: /`{name}` | Arbeitsverzeichnis: /`{name}` |
| `{n}` env var<br>`{n}` env vars | **1:** `{n}` Umgebungsvariable<br>**0, 2, 3:** `{n}` Umgebungsvariablen |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | **1:** `{n}` Umgebungsvariable: `{name}`<br>**0, 2, 3:** `{n}` Umgebungsvariablen: `{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` von `{n3}` |
| Agents in `{name}`, and nowhere else. | Agents in `{name}` und nirgendwo sonst. |
| Imported `{n}`. | Importiert: `{n}`. |
| `{n}` of `{n2}` tools. | **1:** `{n}` von `{n2}` Tool.<br>**0, 2, 3:** `{n}` von `{n2}` Tools. |
| The sign-ins could not be read: {message} | Die Anmeldungen konnten nicht gelesen werden: {message} |
| Threads that use this account switch to `{name}`. | Threads, die dieses Konto nutzen, wechseln zu `{name}`. |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | Dieser Server wurde aus einem Thread auf `{name}` gestartet. Schalte dies ein, um Claude- und Codex-Anfragen an dessen Pool zu senden, statt die Konten unten zu verwenden. |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}` hat gerade keine verfügbaren Konten, daher wird nichts dorthin gesendet. Anfragen greifen auf die eigenen Anmeldedaten jedes Anbieters zurück. |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Claude- und Codex-Anfragen werden an den Pool auf `{name}` gesendet. Die Konten dieses Servers werden nicht verwendet, solange dies eingeschaltet ist. |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Claude-Anfragen werden an den Pool auf `{name}` gesendet. Codex hat dort keine Konten, daher greifen diese Anfragen auf ihre eigenen Anmeldedaten zurück. |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Codex-Anfragen werden an den Pool auf `{name}` gesendet. Claude hat dort keine Konten, daher greifen diese Anfragen auf ihre eigenen Anmeldedaten zurück. |
| Image `{n}` name | Name von Image `{n}` |
| Preset `{n}` name | Name von Voreinstellung `{n}` |
| Preset `{n}` CPU | CPU von Voreinstellung `{n}` |
| Preset `{n}` memory MiB | Arbeitsspeicher von Voreinstellung `{n}` (MiB) |
| Image `{n}` Dockerfile | Dockerfile von Image `{n}` |
| Image `{n}` Modal image ID | Modal-Image-ID von Image `{n}` |
| Image `{n}` source | Quelle von Image `{n}` |
| Copy share URL for port `{n}` | URL des geteilten Ports `{n}` kopieren |
| Revoke all (`{n}`) shared ports on `{name}` | Alle geteilten Ports auf `{name}` widerrufen (`{n}`) |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | Dein Konto bei `{name}` hat sein Gerätelimit erreicht. Widerrufe im Dashboard ein Gerät, das du nicht mehr nutzt, um dieses Handy zu koppeln. |
| · `{n}` viewing remotely | · `{n}` per Fernzugriff verbunden |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | Host `{name}` wurde entfernt. Führe \`bb connect unexpose `{n}` --host `{name}`\` aus, um diese Freigabe zu entfernen. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Port `{n}` von Host „`{name}`“ (`{name2}`) kann nicht geteilt werden: Dieser Host hat keine Rechner-Zugangsdaten für bb connect. Registriere ihn über Connect unter Einstellungen \> Rechner. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Port `{n}` von Host „`{name}`“ (`{name2}`) kann nicht geteilt werden: Dieser Host ist gerade nicht verbunden. Verbinde den Host wieder und versuche es erneut. |
| Failed to send to main thread: {message} | Senden an den Haupt-Thread fehlgeschlagen: {message} |
| Failed to start side chat: {message} | Nebenchat konnte nicht gestartet werden: {message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | Gibt bb die private HTTPS-Adresse `{name}`. Nur Geräte in deinem Tailnet können sie öffnen. |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | Diesem Thread statt des gemeinsamen Ordners einen eigenen Worktree von `{name}` geben, vom Standard-Branch dieses Repositorys aus erstellt und wie der Branch des Threads benannt |
| History unavailable: {message} | Verlauf nicht verfügbar: {message} |
| Starred `{n}`m ago | Mit Stern markiert vor `{n}` Min. |
| Starred `{n}`h ago | Mit Stern markiert vor `{n}` Std. |
| Starred `{n}`d ago | **1:** Mit Stern markiert vor `{n}` Tag<br>**0, 2, 3:** Mit Stern markiert vor `{n}` Tagen |
| Used `{n}`m ago | Verwendet vor `{n}` Min. |
| Used `{n}`h ago | Verwendet vor `{n}` Std. |
| Used `{n}`d ago | **1:** Verwendet vor `{n}` Tag<br>**0, 2, 3:** Verwendet vor `{n}` Tagen |
| PDF request failed with status `{n}`. | PDF-Anfrage mit Status `{n}` fehlgeschlagen. |
| The registry could not be reached: {message} | Die Registry war nicht erreichbar: {message} |
| Showing a saved copy. The registry could not be reached: {message} | Eine gespeicherte Kopie wird angezeigt. Die Registry war nicht erreichbar: {message} |
| `{n}` tokens | **1:** `{n}` Token<br>**0, 2, 3:** `{n}` Tokens |
| `{n}` / `{n2}` tokens | **1:** `{n}` / `{n2}` Token<br>**0, 2, 3:** `{n}` / `{n2}` Tokens |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | **1:** Mehr, Aufgaben: `{n}` offene Aufgabe<br>**0, 2, 3:** Mehr, Aufgaben: `{n}` offene Aufgaben |
| Building the `{name}` Modal image (first launch)… | Modal-Image `{name}` wird gebaut (erster Start)… |
| Preparing the `{name}` Modal image… | Modal-Image `{name}` wird vorbereitet… |
| Using the `{name}` Modal image… | Modal-Image `{name}` wird verwendet… |
| Codex authorization failed (HTTP `{n}`). Start again. | Die Codex-Autorisierung ist fehlgeschlagen (HTTP `{n}`). Beginne neu. |
| Codex token exchange failed (HTTP `{n}`). Start again. | Der Codex-Token-Austausch ist fehlgeschlagen (HTTP `{n}`). Beginne neu. |
| Listening for OpenRouter OAuth callback on `{name}` | Warte auf den OpenRouter-OAuth-Callback auf `{name}` |
| An agent in this thread wants to use `{name}`. | Ein Agent in diesem Thread möchte `{name}` verwenden. |
| It goes to `{name}` only; the agent never sees it. | Der Wert geht nur an `{name}`; der Agent sieht ihn nie. |
| This directory belongs to environment `{name}`; reuse that environment instead. | Dieser Ordner gehört zur Umgebung `{name}`; verwende stattdessen diese Umgebung. |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | Tailscale Funnel ist für diese Adresse an, daher kann jeder im Internet bb erreichen. Schalte es mit \`tailscale funnel --https=`{n}` off\` aus. |
| `{n}` checkouts couldn’t be removed. First error: {message} | `{n}` Checkouts konnten nicht entfernt werden. Erster Fehler: {message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | Verwende „owner/repo“ für jeden Eintrag. Ungültig: `{name}` |
| bb cloud answered HTTP `{n}` | bb cloud antwortete mit HTTP `{n}` |
| Path does not exist: `{name}` | Pfad existiert nicht: `{name}` |
| Path is not a git repository: `{name}` | Pfad ist kein Git-Repository: `{name}` |
| Environment not found: `{name}` | Umgebung nicht gefunden: `{name}` |
| Folder path no longer exists: `{name}` | Der Ordnerpfad existiert nicht mehr: `{name}` |
| GitHub rate limit: retry after `{name}` | GitHub-Ratenlimit: erneut versuchen nach `{name}` |
| gh pr view timed out after `{n}`ms | gh pr view: Zeitüberschreitung nach `{n}` ms |
| gh api graphql timed out after `{n}`ms | gh api graphql: Zeitüberschreitung nach `{n}` ms |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes muss eine ganze Zahl zwischen 0 und `{n}` sein, nicht `{name}`. |
| Kimi Code device token request failed with status `{n}` | Die Anfrage des Geräte-Tokens von Kimi Code ist mit Status `{n}` fehlgeschlagen |
| Kimi Code device token request failed (status `{n}`) | Die Anfrage des Geräte-Tokens von Kimi Code ist fehlgeschlagen (Status `{n}`) |
| Meta device token request failed with status `{n}` | Die Anfrage des Geräte-Tokens von Meta ist mit Status `{n}` fehlgeschlagen |
| OpenAI Codex device auth failed with status `{n}` | Die Geräteautorisierung von OpenAI Codex ist mit Status `{n}` fehlgeschlagen |
| Its tools are named `{name}`\_\_\<tool\>. | Ihre Tools heißen `{name}`\_\_\<tool\>. |
| Now `{name}`. Its sign-in is forgotten. | Derzeit `{name}`. Ihre Anmeldung wird verworfen. |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | Projekt `{name}`. Nur die Definitionen werden kopiert: keine Schlüssel, und nichts wird ausgeführt. |
| its stored header (`{name}`), its sign-in, its switches | ihr gespeicherter Header (`{name}`), ihre Anmeldung und ihre Schalter |
| its stored headers (`{name}`), its sign-in, its switches | ihre gespeicherten Header (`{name}`), ihre Anmeldung und ihre Schalter |
| its stored header (`{name}`), its switches | ihr gespeicherter Header (`{name}`) und ihre Schalter |
| its stored headers (`{name}`), its switches | ihre gespeicherten Header (`{name}`) und ihre Schalter |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | Die Adresse enthält „`{name}`“ im Pfad, was nach Zugangsdaten aussieht. Dieser Wert würde gespeichert und als Teil der Adresse angezeigt; ein Schlüssel gehört in einen Header, den du eingibst. |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | Die Adresse enthält „`{name}`“, was nach Zugangsdaten aussieht. Dieser Wert würde gespeichert und als Teil der Adresse angezeigt; ein Schlüssel gehört in einen Header, den du eingibst. |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: Die Adresse enthält „`{name2}`“ im Pfad, was nach Zugangsdaten aussieht. Dieser Wert würde gespeichert und als Teil der Adresse angezeigt; ein Schlüssel gehört in einen Header, den du eingibst. |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: Die Adresse enthält „`{name2}`“, was nach Zugangsdaten aussieht. Dieser Wert würde gespeichert und als Teil der Adresse angezeigt; ein Schlüssel gehört in einen Header, den du eingibst. |
| `{n}` keys, which you enter next | **1:** `{n}` Schlüssel, den du als Nächstes eingibst<br>**0, 2, 3:** `{n}` Schlüssel, die du als Nächstes eingibst |
| `{n}` new keys, which you enter next | **1:** `{n}` neuer Schlüssel, den du als Nächstes eingibst<br>**0, 2, 3:** `{n}` neue Schlüssel, die du als Nächstes eingibst |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/de/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | CSV-Vorschau von „`{name}`“ |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` ist offline. Der letzte Stand wird angezeigt. |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` ist offline. Die Nutzung wird aktualisiert, sobald der Rechner wieder verbunden ist. |
| Open `{name}` | the link over a thread's row in the sidebar | Thread „`{name}`“ öffnen |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | Thread „`{name}`“ öffnen (nicht gesendeter Entwurf) |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Neuer Thread im Abschnitt „`{name}`“ |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Aktionen für Abschnitt „`{name}`“ |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | Rechner „`{name}`“ öffnen |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | Aktionen für Rechner „`{name}`“ |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | Token für Rechner „`{name}`“ rotieren |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Einstellungen des Projekts „`{name}`“ öffnen |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Aktionen für Projekt „`{name}`“ |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Projekt „`{name}`“ verschieben |
| `{name}` actions | a folder's row on a project's settings page | Aktionen für Ordner „`{name}`“ |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | Aktionen für den Checkout auf Rechner „`{name}`“ |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Aktionen für Plugin „`{name}`“ |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ aktivieren |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ deaktivieren |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Einstellungen des Plugins „`{name}`“ |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Details zum Plugin „`{name}`“ öffnen |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | Rechner: `{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Vorbereitete Worktrees des Projekts „`{name}`“ |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Vorbereitete Worktrees des Projekts „`{name}`“ auf Rechner „`{name2}`“ |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Vorbereitete Worktrees des Projekts „`{name}`“: Worktree des Ordners „`{name2}`“ |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Vorbereitete Worktrees des Projekts „`{name}`“ auf Rechner „`{name2}`“: Worktree des Ordners „`{name3}`“ |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Rechner für die Nutzung: `{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Nutzung von `{name}` für alle Konten |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Nutzung von `{name2}` auf `{name}` |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Konto „`{name}`“ verschieben |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Konto „`{name}`“ öffnen |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | Aktionen für Konto „`{name}`“ |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | Details zum Konto „`{name}`“ öffnen |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | Konto „`{name}`“ entfernen? |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Erneut bei Konto „`{name}`“ anmelden |
| Open `{name}` | an MCP connection's row | MCP-Verbindung „`{name}`“ öffnen |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Aktionen für Skill „`{name}`“ |
| Enable `{name}` | an automation's row and the header of its page | Automatisierung „`{name}`“ aktivieren |
| Disable `{name}` | an automation's row and the header of its page | Automatisierung „`{name}`“ deaktivieren |
| Enable `{name}`. {label} | an automation's row and the header of its page | Automatisierung „`{name}`“ aktivieren. {label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | Automatisierung „`{name}`“ deaktivieren. {label} |
| `{name}` actions | an automation's row and the header of its page | Aktionen für Automatisierung „`{name}`“ |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Details zum Plugin „`{name}`“ öffnen |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Details zum Plugin „`{name}`“ ansehen |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ installieren |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ installieren – {label} |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ installiert |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ installiert – {label} |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Installation des Plugins „`{name}`“ abbrechen |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Installation des Plugins „`{name}`“ wird abgebrochen |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ wird installiert. Zum Abbrechen klicken. |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Installation des Plugins „`{name}`“ wird abgebrochen |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Details zum Skill „`{name}`“ ansehen |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | „`{name}`“ als neuen bb-Skill forken |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | „`{name}`“ forken |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | „`{name}`“ verschieben |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | „`{name}`“ in der Seitenleiste anzeigen |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | „`{name}`“ in der Fußzeile anzeigen |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | „`{name}`“ zur Fußzeile hinzufügen |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | „`{name}`“ aus der Fußzeile entfernen |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` nicht installiert |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Update für `{name}` erforderlich |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` installieren |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` aktualisieren |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marktplatz „`{name}`“ aktivieren |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marktplatz „`{name}`“ aktualisieren |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marktplatz „`{name}`“ entfernen |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill-Pfad kopieren: `{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | `{name}` in neuem Tab öffnen |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Gelesen von `{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Mit `{name}` ausgeliefert |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | von `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | `{name}` konnte nicht geladen werden. |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill „`{name}`“ wird geladen |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill „`{name}`“ ist BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill „`{name}`“ wird von {label} geteilt |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill „`{name}`“ ist aus {label} importiert |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill „`{name}`“ ist im Plugin „`{name2}`“ enthalten, gelesen von {label} |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Skill „`{name}`“ ist im Plugin „`{name2}`“ enthalten ({label}-Plugin) |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ deaktivieren (Fehler, läuft nicht) |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ deaktivieren (inkompatibel, läuft nicht) |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ deaktivieren (fehlt, läuft nicht) |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ einschalten |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin „`{name}`“ ausschalten |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marktplatz „`{name}`“ hinzugefügt |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marktplatz „`{name}`“ entfernen? |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Aktionen für Tab „`{name}`“ |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Tab „`{name}`“ schließen |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | „`{name}`“ einklappen |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | Von `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` fertig |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` fehlgeschlagen |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` unterbrochen |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` braucht Aufmerksamkeit |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` dir zugewiesen |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` Zuweisung aufgehoben |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Ergebnis von `{name}` zugestellt |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Fortgesetzt in `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | in `{name}` Sek. |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | in `{name}` Min. |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | in `{name}` Std. |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | in `{name}` Tg. |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | Versuch `{name}` |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | neuer Versuch: `{name}` |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | neuer Versuch: morgen, `{name}` |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | Fortsetzung: `{name}` |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | Fortsetzung: morgen, `{name}` |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` hält zurück · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | Antwort auf Frage „`{name}`“ |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | In `{name}` öffnen |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | In `{name}` öffnen |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Mit `{name}` öffnen |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Zu `{name}` wechseln |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` getrennt |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` läuft |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` ausgeführt |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ersatzmodell: `{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Verbindung wird wiederhergestellt... `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` wurde automatisch abgelehnt |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-Server „`{name}`“ erfordert eine erneute Anmeldung |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Agent hat `{name}` nicht angewendet |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` konnte die vorherige Sitzung nicht wiederherstellen; es geht in einer neuen Sitzung ohne Verlauf im Agenten weiter. |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` wurde dem Modell nicht gezeigt |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Prompt durch einen UserPromptSubmit-Hook blockiert: `{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Planmodus konnte nicht verlassen werden: `{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Unbehandeltes Ereignis von `{name}` |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Anbieter „`{name}`“ unerwartet mit Code `{name2}` beendet |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Anbieter „`{name}`“ unerwartet mit Signal `{name2}` beendet |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Anbieter „`{name}`“ unerwartet mit unbekanntem Status beendet |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Anbieter hat die Runde nach einer Zeitüberschreitung der Anfrage nicht gestartet: `{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Anbieter hat eine Runde angenommen, sie aber nicht innerhalb von `{name}` s gestartet. Die Anfrage hängt womöglich; das Stoppen des Threads bricht sie ab. |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-Agent „`{name}`“ unerwartet beendet |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-Agent „`{name}`“ unerwartet beendet (Code `{name2}`) |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-Agent „`{name}`“ unerwartet beendet: `{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-Agent „`{name}`“ unerwartet beendet (Code `{name2}`): `{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modell „`{name}`“ hat keine Denkaufwand-Variante `{name2}`; es startet mit seinem Standardaufwand. |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Denkaufwand „`{name}`“ wird vom Startflag dieses ACP-Agenten nicht unterstützt; er startet mit seinem Standardaufwand. |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json kann nicht gelesen werden: `{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json ignoriert: `{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-Server „`{name}`“ aus `{name2}` übersprungen: Name ist für bb reserviert |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-Server „`{name}`“ aus `{name2}` übersprungen: Konfiguration nicht unterstützt |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-Server „`{name}`“ aus `{name2}` übersprungen: Der Agent meldet keine MCP-Unterstützung für http |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-Server „`{name}`“ aus `{name2}` übersprungen: Der Agent meldet keine MCP-Unterstützung für sse |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-Server „`{name}`“ aus `{name2}` übersprungen: Umgebungsvariable `{name3}` ist nicht gesetzt |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Anbieter hat die Runde nicht innerhalb von `{name}` Minuten gestartet, daher hat bb sie gestoppt. Sende eine Nachricht, um es erneut zu versuchen. |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Server zieht auf `{name}` um, daher wurde diese Runde gestoppt. Mach nach dem Umzug in einer neuen Runde weiter. |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modell `{name}` ist nicht verfügbar |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Lauf endete ohne Antwort (`{name}`) |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Speicher des Agenten ist ausgefallen und konnte nicht wieder geöffnet werden: `{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Host hat angehalten, während das Modell antwortete, Versuch `{name}` |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Der Host hat angehalten, während die verzögerte Antwort abgerufen wurde, Versuch `{name}` |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Die Generierung wurde einmal in ihrer Phase `{name}` unterbrochen |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Die Generierung wurde `{name}`-mal hintereinander in ihrer Phase `{name2}` unterbrochen |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Die Antwort des Modells endete mit dem Stoppgrund `{name}` |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ergebnis von Claude Code fehlgeschlagen: `{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code API, Wiederholung `{name}`/`{name2}` nach `{name3}` ms: `{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Stoppgrund: `{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Führe codex mcp login `{name}` auf dem Rechner aus, auf dem dieser Thread läuft, und sende dann eine Nachricht. |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Von `{name}` zu `{name2}` gewechselt. |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit `{name}`, weil es die Frage nicht anzeigen konnte: `{name2}`. |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit einem Fehler, weil es die Frage nicht anzeigen konnte: `{name}`. |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit `{name}`, weil es nicht mehr auf deine Antwort gewartet hat: `{name2}`. |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit einem Fehler, weil es nicht mehr auf deine Antwort gewartet hat: `{name}`. |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit `{name}`, weil es die erhaltene Antwort nicht lesen konnte. |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit `{name}`, weil deine Antwort nicht zur Frage passte: `{name2}`. |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb antwortete dem Agenten mit einem Fehler, weil deine Antwort nicht zur Frage passte: `{name}`. |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Der Agent fragte, während bb die Unterhaltung komprimierte |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Anfrage war fehlerhaft |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb bietet den Abfragemodus „`{name}`“ nicht an |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb kann das Feld „`{name}`“ nicht anzeigen |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb zeigt höchstens `{name}` Fragen, dieses Formular hat `{name2}` |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Das Formular konnte nicht angezeigt werden |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb konnte die Anfrage `{name}` des Agenten nicht lesen |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Eingabe für AskUserQuestion ist ungültig |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Eingabe für ExitPlanMode ist ungültig |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Das Frageformular von bb unterstützt keine Secret-Eingaben von Codex |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb konnte die Anfrage `{name}` nicht lesen |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Antwort war weder Accept noch Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Antwort auf „`{name}`“ passt nicht zu diesem Feld |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Der Agent bot keine Option für „Einmal erlauben“ an |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Der Agent bot keine Option für „Für die Sitzung erlauben“ an |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Der Agent bot keine Option für „Ablehnen“ an |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Ein Bestätigungsdialog braucht „Ja“ oder „Nein“ |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Ein Auswahldialog braucht Text |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Ein Eingabedialog braucht Text |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Ein Editordialog braucht Text |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Antwort ist keine der Optionen des Dialogs |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Freigabeanfrage für einen Befehl enthielt keinen Befehl |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Freigabeanfragen für Befehle brauchen mindestens eine verfügbare Entscheidung |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Freigabeanfrage für einen Befehl enthielt keine anbieterunabhängigen Entscheidungen |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Freigabeanfrage enthielt keine Entscheidungen, die zu den angeforderten Berechtigungen passen |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Auswahlanfragen brauchen eine nicht leere Liste von Optionen |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: Der Titel der Erweiterungsoberfläche darf nicht leer sein |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Das Annehmen eines Formulars erfordert die angeforderten Formularwerte |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Das Annehmen einer URL enthält keine Formularwerte |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Nicht unterstützte Abfragen können nur abgelehnt oder abgebrochen werden |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Antwort enthält Felder, die nicht angefordert wurden |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Eine Freigabe für die Sitzung muss die erteilten Berechtigungen enthalten |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Eine Berechtigungsfreigabe muss die erteilten Berechtigungen enthalten |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Für die Frage „`{name}`“ fehlt eine Antwort |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Unbekannte Option „`{name}`“ für die Frage „`{name2}`“ ausgewählt |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | Die Antwort auf die Frage „`{name}`“ ist leer |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Eine Nachricht zeigt dem Modell höchstens `{name}` Bilder. |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` kann keine Bilder sehen. Dem Modell wurde mitgeteilt, dass ein Bild angehängt war. |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Es ist `{name}` groß; ein Bild darf höchstens `{name2}` groß sein. |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Es ist `{name}` groß; ein Bild darf höchstens `{name2}` groß sein. Das Modell hat davon als Datei erfahren. |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb konnte es nicht lesen: `{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Verzeichnis der Umgebung auf `{name}` aktualisiert |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. Der Agent kann diesen Ordner erst nutzen, wenn es ihn gibt. |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. Der Agent kann diese Ordner erst nutzen, wenn es sie gibt. |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Keine Aktivität des Anbieters für `{name}` s nach `{name2}` |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Verwendeter Ordner: `{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Verwendeter Branch: `{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Verwendeter Branch: `{name}` (`{name2}`) |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Vorbereiteter Worktree auf `{name}` (`{name2}`) wird verwendet |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Vorbereiteter Worktree auf dem zuletzt abgerufenen `{name}` (`{name2}`) wird verwendet; er ist eventuell veraltet |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Vorbereiteten Worktree von `{name}` auf `{name2}` verschoben; die Einrichtung läuft erneut |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Vorbereiteten Worktree für `{name}` von `{name2}` auf `{name3}` verschoben; seine Einrichtung läuft erneut |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` übersprungen: gehört nicht mehr zu den Ordnern dieses Projekts |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` wird abgerufen |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` abgerufen |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Zuletzt abgerufener Stand von `{name}` (`{name2}`) wird verwendet; er ist eventuell veraltet |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` Datei(en) aus .worktreeinclude kopiert |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Worktree unter `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Branch `{name}` erstellt |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal-Image `{name}` wird gebaut (erster Start)… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal-Image `{name}` wird vorbereitet… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal-Image `{name}` wird verwendet… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Warte darauf, Branch `{name}` zu erstellen |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Bereit, Branch `{name}` zu erstellen |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Branch `{name}` wird erstellt |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Warte darauf, zu Branch `{name}` zu wechseln |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Bereit, zu Branch `{name}` zu wechseln |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Wechsel zu Branch `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Zu Branch `{name}` gewechselt |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Bereits auf Branch `{name}` |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — in geteilter Ansicht geöffnet |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — in geteilter Ansicht geöffnet; {label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — enthält einen Thread in geteilter Ansicht |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: Ein Nutzungsfenster eines Kontos ist zu mindestens 80 % ausgeschöpft. |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: Ein Nutzungsfenster eines Kontos ist zu mindestens 95 % ausgeschöpft. |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Liest auf `{name}` |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Gelesen auf `{name}` |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Plugin „`{name}`“ installieren? |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Plugin „`{name}`“ installieren? |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | „`{name}`“ installieren |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | `{name}` installieren |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Aktuelle Version: `{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Fehlgeschlagen am `{name}`. |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Auf `{name}` aktualisieren |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | Derzeit wird `{name}` verwendet. |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` muss konfiguriert werden |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` muss eingerichtet werden. |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | Auf `{name}` einrichten… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | Rechner „`{name}`“ ist pausiert |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Hinter `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Konflikte mit `{name}` |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | Nächster Lauf: `{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}` wird geprüft… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Import aus `{name}`… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Import aus `{name}` |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Daten werden an `{name}` gesendet |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Server auf `{name}` wird gestartet… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Verbindung zu `{name}` wird wiederhergestellt… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Server unter `{name}` wird geöffnet… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | Wird bereits vom Projekt „`{name}`“ verwendet. |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Codeblöcke `{name}` |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Plugin `{name}`. `{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` ist abgestürzt |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` funktioniert nicht mehr. |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Installation von `{name}` fehlgeschlagen |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Update von `{name}` fehlgeschlagen |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Installationsprotokoll von `{name}` |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Update-Protokoll von `{name}` |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | Anhang „`{name}`“ entfernen |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull Request #`{name}`, {label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull Request `{name}`: {label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Worktree `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Konflikte mit `{name}` |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | hinter `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Übergeordneter Ordner von „`{name}`“ |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Ordner „`{name}`“ umbenennen |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Ordner „`{name}`“ löschen |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Label „`{name}`“ bearbeiten |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Label „`{name}`“ löschen |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Voreinstellung „`{name}`“ bearbeiten |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Voreinstellung „`{name}`“ löschen |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Thread „`{name}`“ lösen |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Thread „`{name}`“ benachrichtigen |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | „`{name}`“ ansehen |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Hochladen von „`{name}`“ erneut versuchen |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Anhang „`{name}`“ entfernen |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Aufgabe `{name}` öffnen: `{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | `{name}` in „Aufgaben“ öffnen |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | Aktionen für Anbieter „`{name}`“ |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` überschreiben |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Wert für `{name}` |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Wert für Variable `{name}` |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | Auf `{name}` einrichten |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | `{name}` hinzufügen |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | `{name}` kopieren |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | Einstellungen (`{name}`) |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Alle anzeigen: `{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}`: Screenshots |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` auf `{name2}` aktualisieren |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | `{name}` fehlgeschlagen |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | Nächster: `{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` (`{name2}`) funktioniert nicht mehr. |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | Update auf `{name}` fehlgeschlagen |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Konfiguriere `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Konfiguriere `{name}`. |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Angesehen: `{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Diff von `{name}` aufklappen |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Diff von `{name}` einklappen |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Geändert · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Hinzugefügt · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Gelöscht · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Umbenannt · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Kopiert · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Konflikt · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Unbekannt · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Plugin „`{name}`“ läuft nicht |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Plugin „`{name}`“ ist inkompatibel |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Plugin „`{name}`“ läuft nicht: `{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Plugin „`{name}`“ ist inkompatibel: `{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | Im Projekt „`{name}`“ |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | Suche: `{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | Thread „`{name}`“ öffnen — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | „`{name}`“ leeren |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` in diesem Thread |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` für Agenten aktiviert |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` braucht mehr Zugriff |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` hinzufügen? |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` ändern? |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Dieses Projekt (`{name}`) |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Projekt `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Wird im Header `{name}` gesendet. |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Wird in den Headern `{name}` gesendet. |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Schlüssel für `{name}` |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Bei einem weiteren `{name}`-Konto anmelden |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Erneut bei `{name}` anmelden |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | API-Schlüssel für `{name}` hinzufügen |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | API-Schlüssel für `{name}` verwenden |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Aktionen für Konto „`{name}`“ |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Neues `{name}`-Konto |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}`-API-Schlüssel |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Name von „`{name}`“ |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | `{name}` verwenden |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | `{name}` wird gerendert |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | Führt `{name}` aus |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | „`{name}`“ auswählen |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Aktionen für „`{name}`“ |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`, geteilte Ports: `{name2}` |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Dateien .`{name}` |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Update von `{name}` auf `{name2}` wiederholen |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` auf `{name2}` aktualisieren |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Jetzt auf `{name}` wiederholen |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | CLIs auf `{name}` erneut prüfen |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Fehlgeschlagene Updates auf `{name}` wiederholen |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Update von `{name}` auf `{name2}` wiederholen |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/de/patterns.json`, the entries with
`"place": "usage-window"`). They hold on a window's button only, never
anywhere else: its short name ("5h", "7d · Opus": `{name}` is a model's
name and stays as written), the time left until the reset ("2h 33m",
"now"), and how its hints read: `{label} · {label2}` is the tooltip (the
window, then the reset), `{label}: {label2}. {label3}` what screen readers
announce (the window, how much is used, the reset). Each `{label}` is a
part translated by its own entry ("Weekly limit", "{n}% used", "Resets in
{n} hr"); punctuation is the language's.

| English | Translation |
|---|---|
| `{n}`h | `{n}` Std. |
| `{n}`d | `{n}` Tg. |
| `{n}`m | `{n}` Min. |
| `{n}`h `{n2}`m | `{n}` Std. `{n2}` Min. |
| `{n}`d `{n2}`h | `{n}` Tg. `{n2}` Std. |
| now | jetzt |
| `{n}`h · `{name}` | `{n}` Std. · `{name}` |
| `{n}`d · `{name}` | `{n}` Tg. · `{name}` |
| `{n}`d usage | `{n}`-Tages-Nutzung\|`{n}`-Tage-Nutzung |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`: `{label2}`. `{label3}` |

## The GitHub plugin's list: column "Updated"

The time in the column "Updated" of the GitHub plugin's list of issues and
pull requests (`dict/de/patterns.json`, the entries with
`"place": "github-list-time"`). The column is 56 px wide, too narrow for
the general times above ("12h ago"), which would wrap to two lines; these
shorter forms hold in that column only, under its header "Updated". Every
other time keeps the general templates.

| English | Translation |
|---|---|
| `{n}`m ago | `{n}` Min. |
| `{n}`h ago | `{n}` Std. |
| `{n}`d ago | `{n}` Tg. |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/de/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| Read | as the lead of a timeline row | Gelesen | the lead of a timeline row, a file the agent has read ("Read src/app.ts"); elsewhere "Read" is an action and keeps the general entry |
| open | next to the icon "ArrowUpRight" | öffnen | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | offen | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | Entwurf | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | gemergt | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | geschlossen | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | offen | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | geschl. | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221); abbreviated, since the button's column leaves its word about 48 px and „geschlossen“ (71 px) ran into the column Updated (#254); its aria-label and the menu's choice say „geschlossen“, „Geschlossen“ |
| approved | as the word of bb's markup "github-review-decision" | freigegeben | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | hat freigegeben | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | hat kommentiert | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | Review verworfen | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | Status – open, closed, merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | Zuständige oder @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | geöffnet von | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | hat Label | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | im Repository | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | fehlt – assignee, label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | Offen | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | Geschlossen | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| error | as the word of bb's markup "timeline-row-status" | Fehler | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | unterbrochen | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | übergeordneter Thread | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| elapsed | as the word of bb's markup "workflow-run-time" | vergangen | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | insgesamt | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | Von | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Image | in the plugin "environment-modal-sandbox" | *kept in English on purpose* | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) |
| Open | in the plugin "bb--github-pr-status" | Offen | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | offen | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | Entwurf | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | gemergt | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | geschlossen | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| and try again. | next to "getbb.app rejected the new pairing." | und es erneut versuchen. | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164); the tail goes on from the link's infinitive, so the line reads whole. Alone the fragment stays English (an empty exact value) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | . Installiere einen, und jeder Agent, den du in bb nutzt, kann ihn ausführen. | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| to see available devices. | next to "Check microphone access" | und verfügbare Geräte anzeigen. | Settings → Voice input, no microphone listed (bb 0.52, SettingsView \`va\`): the button "Check microphone access", " " and "to see available devices." (#469). A row cannot translate the button's text (#164); the tail goes on from the button's verb, so the line reads whole. Alone the tail stays English (an empty exact value) |
| Install | next to ", then join the bb beta to install the app on your iPhone." | Installiere | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | , tritt dann der bb-Beta bei, um die App auf deinem iPhone zu installieren. | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | Hol dir die neueste App | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| and it signs in for you, or enter a code below. | next to "Get the latest app" | und sie meldet dich an, oder gib unten einen Code ein. | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| global settings | next to "Managed in" | den globalen Einstellungen | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| global settings | next to "Inherited from" | den globalen Einstellungen | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Sign in | next to "your browser" | Anmelden | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Enter this code | next to "your browser" | Diesen Code eingeben | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| in | next to "your browser" | im | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| your browser | next to "in" | Browser | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| , then paste the code it shows you. | next to "your browser" | , dann den angezeigten Code einfügen. | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | Auch verwendet von: | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | . Welcher Befehl ausgeführt wird, hängt vom Kontext ab. | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | Tastenkürzel bereits belegt durch: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | . Ersetzen durch: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | Noch keine Route bereit. Richte eine ein unter | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | Einstellungen → Rechner | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | Hier abgemeldet, aber getbb.app hat nicht bestätigt, dass dieser Server widerrufen wurde ( | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ). Entferne ihn in | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | deinem Dashboard | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/de/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | Warte auf Freigabe │ zum Ausführen von │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | Warte auf Freigabe │ zur Verwendung von │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | Warte auf Berechtigung │ zur Verwendung von │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | Übermittle Berechtigung │ zur Verwendung von │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | Warte auf Freigabe zum Bearbeiten │ von Dateien | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | Hat │ Dateien in `{name}` aufgelistet | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | Listet │ Dateien in `{name}` auf | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | **1:** Sein │ `{n}` Unter-Thread │ wird ebenfalls gelöscht.<br>**0, 2, 3:** Seine │ `{n}` Unter-Threads │ werden ebenfalls gelöscht. | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | **1:** Ihr │ `{n}` Unter-Thread │ wird ebenfalls gelöscht.<br>**0, 2, 3:** Ihre │ `{n}` Unter-Threads │ werden ebenfalls gelöscht. | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1:** Sein │ `{n}` Unter-Thread │ wird ebenfalls archiviert. Archivierte Threads bleiben verfügbar und lassen sich aus dem Archiv holen.<br>**0, 2, 3:** Seine │ `{n}` Unter-Threads │ werden ebenfalls archiviert. Archivierte Threads bleiben verfügbar und lassen sich aus dem Archiv holen. | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1:** Ihr │ `{n}` Unter-Thread │ wird ebenfalls archiviert. Archivierte Threads bleiben verfügbar und lassen sich aus dem Archiv holen.<br>**0, 2, 3:** Ihre │ `{n}` Unter-Threads │ werden ebenfalls archiviert. Archivierte Threads bleiben verfügbar und lassen sich aus dem Archiv holen. | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | **1:** Warte │ auf Freigabe für `{n}` Befehl<br>**0, 2, 3:** Warte │ auf Freigabe für `{n}` Befehle | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | **1:** Warte │ auf Freigabe für `{n}` Dateiänderung<br>**0, 2, 3:** Warte │ auf Freigabe für `{n}` Dateiänderungen | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | **1:** Warte │ auf Freigabe für `{n}` Tool<br>**0, 2, 3:** Warte │ auf Freigabe für `{n}` Tools | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | Gesucht │ nach „`{name}`“ in `{name2}` | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | Gesucht │ nach „`{name}`“ | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | Gesucht │ in `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | Gesucht │ in Dateien | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | Sucht │ nach „`{name}`“ in `{name2}` | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | Sucht │ nach „`{name}`“ | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | Sucht │ in `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | Sucht │ in Dateien | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | **1:** Erkundet: │ `{n}` Datei<br>**0, 2, 3:** Erkundet: │ `{n}` Dateien | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | **1:** Erkundet: │ `{n}` Suche<br>**0, 2, 3:** Erkundet: │ `{n}` Suchen | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | **1:** Erkundet: │ `{n}` Liste<br>**0, 2, 3:** Erkundet: │ `{n}` Listen | timeline: header of a finished group of file listings |
| Explored │ {list} | Erkundet: │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | **1:** Wird erkundet: │ `{n}` Datei<br>**0, 2, 3:** Wird erkundet: │ `{n}` Dateien | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | **1:** Wird erkundet: │ `{n}` Suche<br>**0, 2, 3:** Wird erkundet: │ `{n}` Suchen | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | **1:** Wird erkundet: │ `{n}` Liste<br>**0, 2, 3:** Wird erkundet: │ `{n}` Listen | timeline: header of a running group of file listings |
| Exploring │ {list} | Wird erkundet: │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | Plan │ `{n}`-mal aktualisiert | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | Plan │ wird aktualisiert | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | Recherchiert: │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | Wird recherchiert: │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | Warte │ auf Freigabe für {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | Abgelehnt: │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Running │ `{n}` command<br>Running │ `{n}` commands | **1:** Läuft: │ `{n}` Befehl<br>**0, 2, 3:** Läuft: │ `{n}` Befehle | timeline: header of a group of running commands (bb splits "Running 2 commands" at its first space); more concepts of the summary may follow the count (#263). The colon spares the agreement of „Läuft“ with the count, as the one-node template. |
| Running │ `{n}` subagent<br>Running │ `{n}` subagents | **1:** Läuft: │ `{n}` Subagent<br>**0, 2, 3:** Läuft: │ `{n}` Subagents | timeline: header of a group of running subagents (bb splits "Running 2 subagents" at its first space); more concepts of the summary may follow the count (#263). The colon spares the agreement of „Läuft“ with the count, as the one-node template. |
| Running │ `{n}` tool<br>Running │ `{n}` tools | **1:** Läuft: │ `{n}` Tool<br>**0, 2, 3:** Läuft: │ `{n}` Tools | timeline: header of a group of running tools (bb splits "Running 2 tools" at its first space); more concepts of the summary may follow the count (#263). The colon spares the agreement of „Läuft“ with the count, as the one-node template. |
| Running │ `{n}` plugin step<br>Running │ `{n}` plugin steps | **1:** Läuft: │ `{n}` Plugin-Schritt<br>**0, 2, 3:** Läuft: │ `{n}` Plugin-Schritte | timeline: header of a group of running plugin steps (bb splits "Running 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). The colon spares the agreement of „Läuft“ with the count, as the one-node template. |
| Edited │ `{n}` file<br>Edited │ `{n}` files | **1:** Geändert: │ `{n}` Datei<br>**0, 2, 3:** Geändert: │ `{n}` Dateien | timeline: header of a group of edited files (bb splits "Edited 2 files" at its first space); more concepts of the summary may follow the count (#263). As the one-node template „Geändert: {n} Datei“ (#471); the bare „Bearbeitet“ stays a single file's row. |
| Editing │ `{n}` file<br>Editing │ `{n}` files | **1:** Wird geändert: │ `{n}` Datei<br>**0, 2, 3:** Wird geändert: │ `{n}` Dateien | timeline: header of a group of files being edited (bb splits "Editing 2 files" at its first space); more concepts of the summary may follow the count (#263). As the one-node template „Wird geändert: {n} Datei“ (#471); the bare „Bearbeitet“ stays a single file's row. |
| Viewing │ `{n}` image<br>Viewing │ `{n}` images | **1:** Wird angesehen: │ `{n}` Bild<br>**0, 2, 3:** Wird angesehen: │ `{n}` Bilder | timeline: header of a group of images being viewed (bb splits "Viewing 2 images" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare „Sieht an“ puts its particle before the count. |
| Generating │ `{n}` image<br>Generating │ `{n}` images | **1:** Wird erzeugt: │ `{n}` Bild<br>**0, 2, 3:** Wird erzeugt: │ `{n}` Bilder | timeline: header of a group of images being generated (bb splits "Generating 2 images" at its first space); more concepts of the summary may follow the count (#263). As the one-node template, the colon before the count. |
| Renaming │ `{n}` file<br>Renaming │ `{n}` files | **1:** Wird umbenannt: │ `{n}` Datei<br>**0, 2, 3:** Wird umbenannt: │ `{n}` Dateien | timeline: header of a group of files being renamed (bb splits "Renaming 2 files" at its first space); more concepts of the summary may follow the count (#263). The bare „Benennt um“ puts its particle before the count. |
| Searched files │ for `{name}` in `{name2}` | Gesucht │ nach „`{name}`“ in `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | Gesucht │ nach „`{name}`“ | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | Sucht │ nach „`{name}`“ in `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | Sucht │ nach „`{name}`“ | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | Dateien gefunden │ passend zu „`{name}`“ in `{name2}` | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | Dateien gefunden │ passend zu „`{name}`“ | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | Sucht Dateien │ passend zu „`{name}`“ in `{name2}` | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | Sucht Dateien │ passend zu „`{name}`“ | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | Neuer │ Branch | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| `{n}` thread │ selected<br>`{n}` threads │ selected | **1:** `{n}` Thread │ ausgewählt<br>**0, 2, 3:** `{n}` Threads │ ausgewählt | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | Datei │ \[…\] │ öffnen und deine ungespeicherten Änderungen verwerfen? | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}` │ zu beheben | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | **1:** `{n}` │ Thread<br>**0, 2, 3:** `{n}` │ Threads | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | Dadurch werden die Datenbank, die Einstellungen und die Plugin-Daten auf │ \[…\] │ endgültig gelöscht – der Stand vom Serverumzug auf │ \[…\] │ . Der Server auf │ \[…\] │ ist nicht betroffen. | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ von │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | Gesendet an │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | Ergebnis von │ \[…\] │ zugestellt | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | Warte auf Freigabe │ zum Bearbeiten von │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ zugewiesen an │ den übergeordneten Thread | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ released from │ parent | \[…\] │ freigegeben │ vom übergeordneten Thread | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ transferred to │ parent | \[…\] │ übertragen an │ den übergeordneten Thread | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | Die ersten Zeilen werden angezeigt: │ \[…\] │ von │ \[…\] │ insgesamt. | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | Diff zu groß für die Anzeige ( │ \[…\] │ geänderte Zeilen). | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | Die ersten geänderten Dateien werden angezeigt: │ \[…\] │ – weitere Änderungen werden ausgelassen. | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | Die ersten Einträge werden angezeigt: │ \[…\] │ – das Projekt ist größer. | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | **1:** `{n}`+ Datei │ · angezeigt:<br>**0, 2, 3:** `{n}`+ Dateien │ · angezeigt: | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | hat das Issue geöffnet · aktualisiert │ vor `{n}` Min. | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | hat das Issue geöffnet · aktualisiert │ vor `{n}` Std. | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | **1:** hat das Issue geöffnet · aktualisiert │ vor `{n}` Tag<br>**0, 2, 3:** hat das Issue geöffnet · aktualisiert │ vor `{n}` Tagen | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | hat den Pull Request geöffnet · aktualisiert │ vor `{n}` Min. | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | hat den Pull Request geöffnet · aktualisiert │ vor `{n}` Std. | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | **1:** hat den Pull Request geöffnet · aktualisiert │ vor `{n}` Tag<br>**0, 2, 3:** hat den Pull Request geöffnet · aktualisiert │ vor `{n}` Tagen | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ bestanden | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ bestanden │ · `{n3}` fehlgeschlagen | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | Aktivität · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | Geänderte Dateien · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ Datei | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | **1:** · │ `{n}` │ Datei │ ∅<br>**0, 2, 3:** · │ `{n}` │ Dateien │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · andere Konten bevorzugt ab │ `{n}` │ % | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · Zurücksetzung in `{n}` Std. `{n2}` Min. │ · andere Konten bevorzugt ab │ `{n3}` │ % | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · Zurücksetzung in `{n}` Min. │ · andere Konten bevorzugt ab │ `{n2}` │ % | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · Zurücksetzung: `{name}` │ · andere Konten bevorzugt ab │ `{n}` │ % | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | gerade eben │ verwendet | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | verwendet │ vor `{n}` Min. | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | verwendet │ vor `{n}` Std. | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | **1:** verwendet │ vor `{n}` Tag<br>**0, 2, 3:** verwendet │ vor `{n}` Tagen | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | Enthalten in │ Plugin „`{name}`“. | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | Enthalten in │ Plugin „`{name}`“, gelesen von `{name2}`. | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| Sign out of │ \[…\] | Abmelden von │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | Erneut angemeldet bei │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | Verbunden: │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | Fehler beim Lesen der Änderungen in │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | Der Fernzugriff verwendet dein bb-Konto. Sobald du dich anmeldest, erhält dieses bb eine private URL wie │ \[…\] │ \[…\] │ . Dein Code und deine Daten bleiben auf diesem Rechner. | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | Den Zugriff deines Handys kannst du im Dashboard von │ \[…\] │ widerrufen. | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Hub │ nimmt Anfragen an │ · │ \[…\] │ in Bearbeitung · genutzt von │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Hub │ nimmt keine Anfragen an │ · │ \[…\] │ in Bearbeitung · genutzt von │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | Hub │ nimmt Anfragen an │ · │ \[…\] │ in Bearbeitung · │ von keinem Rechner genutzt | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | Hub │ nimmt keine Anfragen an │ · │ \[…\] │ in Bearbeitung · │ von keinem Rechner genutzt | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | Bei │ \[…\] │ anmelden | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | Wird │ heute um `{name}` gesendet | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | Wird │ morgen um `{name}` gesendet | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | Wird │ am `{name}` um `{name2}` gesendet | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | Immer │ \[…\] │ anzeigen mit | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | **1:** `{n}` │ \[…\] │ `{n2}` │ Agent<br>**0, 2, 3:** `{n}` │ \[…\] │ `{n2}` │ Agents | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | **1:** `{n}`/`{n2}` Agent · │ \[…\] │ vergangen<br>**0, 2, 3:** `{n}`/`{n2}` Agents · │ \[…\] │ vergangen | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | **1:** `{n}`/`{n2}` Agent · │ \[…\] │ insgesamt<br>**0, 2, 3:** `{n}`/`{n2}` Agents · │ \[…\] │ insgesamt | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | **1:** `{n}`/`{n2}` Agent · │ Nicht gestartet<br>**0, 2, 3:** `{n}`/`{n2}` Agents · │ Nicht gestartet | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | Gefundene Worktrees: `{n}` │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | Ausgewählte Instanzen: `{n}` │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | **1:** Nach │ `{n}` Tag<br>**0, 2, 3:** Nach │ `{n}` Tagen | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | **1:** Nach │ `{n}` Woche<br>**0, 2, 3:** Nach │ `{n}` Wochen | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | **1:** Nach │ `{n}` Jahr<br>**0, 2, 3:** Nach │ `{n}` Jahren | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | Checkouts, die auf Entfernung warten: `{n}` │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | Auch verknüpft mit weiteren Threads: │ `{n}` | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | Er wird │ in `{name}` erstellt │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | Er wird │ im Stammverzeichnis des Vaults erstellt │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | **1:** `{n}` │ PR<br>**0, 2, 3:** `{n}` │ PRs | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | **1:** `{n}` │ PRs │ · │ `{n2}` │ schlägt fehl<br>**0, 2, 3:** `{n}` │ PRs │ · │ `{n2}` │ schlagen fehl | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | Alle widerrufen ( │ \[…\] │ ) | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | seit │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | Nicht verfügbar — │ unbekannter Grund | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | Nicht verfügbar — │ Die URL der Freigabe wurde noch nicht ermittelt. | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | Nicht verfügbar — │ Host `{name}` wurde entfernt. Führe \`bb connect unexpose `{n}` --host `{name2}`\` aus, um diese Freigabe zu entfernen. | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Nicht verfügbar — │ Port `{n}` von Host „`{name}`“ (`{name2}`) kann nicht geteilt werden: Dieser Host hat keine Rechner-Zugangsdaten für bb connect. Registriere ihn über Connect unter Einstellungen \> Rechner. | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Nicht verfügbar — │ Port `{n}` von Host „`{name}`“ (`{name2}`) kann nicht geteilt werden: Dieser Host ist gerade nicht verbunden. Verbinde den Host wieder und versuche es erneut. | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | Nicht verfügbar — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | **1:** `{n}` │ Plugin ·<br>**0, 2, 3:** `{n}` │ Plugins · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | **1:** `{n}` │ Plugin · │ Aktualisiert am `{name}`<br>**0, 2, 3:** `{n}` │ Plugins · │ Aktualisiert am `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | Link vom Typ │ \[…\] │ öffnen? | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | Links vom Typ │ \[…\] │ für diese BB-Website auf diesem Gerät immer erlauben | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ steuert | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | Browser-Automatisierung │ steuert | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | Deine Threads, Einstellungen und Plugin-Daten ziehen um auf │ \[…\] │ . Sobald das erledigt ist, wechseln alle Rechner und Apps, und der bisherige Server-Rechner läuft als normaler Rechner weiter. | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | Nach dem Umzug erreichen Rechner und Apps den Server auf │ \[…\] │ über diese Adresse. | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ . bb benennt den Ordner in einen Sicherungsordner daneben um und führt nichts zusammen. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | Starte auf dem Server-Rechner │ \[…\] │ , oder öffne Einstellungen → Geräte auf einem bereits angemeldeten Gerät und gib dann den Code ein. | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | An andere Rechner weitergegeben über │ \[…\] │ . Der primäre Rechner nutzt seine lokale Git-Authentifizierung. | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ von bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | Auch über die CLI: │ \[…\] │ und │ \[…\] │ . | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | Eine HTTPS-Manifest-URL, │ \[…\] │ , alternativ │ \[…\] │ auf dem Rechner des bb-Servers. | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | Gelistet von │ \[…\] │ , einem Marktplatz eines Drittanbieters, den BB nicht prüft. | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | Gelistet von │ \[…\] │ . BB prüft seine Plugins nicht. | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb konnte dieses Plugin nicht aktivieren: │ \[…\] │ . bb hat │ \[…\] │ samt Daten wiederhergestellt. | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | ∅ │ \[…\] │ aktualisieren auf │ \[…\] │ ? | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | Nutze weiterhin │ \[…\] │ und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist. | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | Öffnet in einem vom Plugin bereitgestellten Viewer: │ \[…\] │ und Dateien namens │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | Von │ \[…\] │ zu │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | **1:** \[…\] │ / │ `{n}` │ Token<br>**0, 2, 3:** \[…\] │ / │ `{n}` │ Tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ Tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ Tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ Tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | Das Plugin-Formular ist abgestürzt. Klicke auf │ „Abbrechen“, um fortzufahren. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | Das Plugin-Formular ist abgestürzt. Klicke auf │ „Runde stoppen“, um fortzufahren. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | Das Plugin-Formular ist nicht verfügbar. Klicke auf │ „Abbrechen“, um fortzufahren. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | Das Plugin-Formular ist nicht verfügbar. Klicke auf │ „Runde stoppen“, um fortzufahren. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | Durchsuche die Dateien auf │ \[…\] │ , um einen vorhandenen Checkout auszuwählen. | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | Wird geklont auf │ \[…\] │ … Das kann eine Weile dauern. | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | Einrichten: │ \[…\] │ auf │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | zuletzt online │ gerade eben | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | zuletzt online │ vor `{n}` Min. | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | zuletzt online │ vor `{n}` Std. | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | zuletzt online │ gestern | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | **1:** zuletzt online │ vor `{n}` Tag<br>**0, 2, 3:** zuletzt online │ vor `{n}` Tagen | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | **1:** zuletzt online │ vor `{n}` Woche<br>**0, 2, 3:** zuletzt online │ vor `{n}` Wochen | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | zuletzt online │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | `{n}` │ -Sekunden-Timeout | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | `{n}` │ weiteres │ Argument │ nicht angezeigt | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | **1:** `{n}` │ weiteres │ Argument │ nicht angezeigt<br>**0, 2, 3:** `{n}` │ weitere │ Argumente │ nicht angezeigt | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | Aktiviere │ Web-Benachrichtigungen │ oben, um Updates zu erhalten. | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | Aktiviere │ Desktop-Benachrichtigungen │ oben, um Updates zu erhalten. | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | Speicherplatz: │ \[…\] │ frei von │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Active │ agents working now | Aktiv │ Agenten, die gerade arbeiten | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | **1:** Agent-Threads │ `{n}` │ arbeitet gerade<br>**0, 2, 3:** Agent-Threads │ `{n}` │ arbeiten gerade | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | Aufgabe │ \[…\] │ wurde nicht gefunden. | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | Aufgabe │ \[…\] │ wurde erstellt, aber │ `{n}` │ Anhang │ konnte nicht hochgeladen werden. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | **1:** Aufgabe │ \[…\] │ wurde erstellt, aber │ `{n}` │ Anhang │ ∅ │ konnte nicht hochgeladen werden.<br>**0, 2, 3:** Aufgabe │ \[…\] │ wurde erstellt, aber │ `{n}` │ Anhänge │ ∅ │ konnten nicht hochgeladen werden. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | Melde dich bei │ \[…\] │ im Terminal an. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | Melde dich bei │ \[…\] │ im Terminal unten an. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | Anmelden │ auf │ \[…\] │ , dann den angezeigten Code einfügen. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | Anmelden │ auf │ \[…\] │ . | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | Diesen Code eingeben │ auf │ \[…\] │ . | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | Öffnet in einem vom Plugin bereitgestellten Viewer │ Dateien namens │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | Verwalten │ Labels, Voreinstellungen, Ordner | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | MCP in │ diesem Projekt | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | Branch von: │ Standard | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | Wiederverwenden: │ Standard | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` ist nicht mit diesem bb kompatibel. │ \[…\] │ bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist. | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Benötigt bb `{name}`, aktuell läuft bb `{name2}`. │ \[…\] │ bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Benötigt das bb-Plugin-SDK `{name}`, aktuell läuft das SDK `{name2}`. │ \[…\] │ bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Gibt einen ungültigen Bereich für engines.bb an: "`{name}`". │ \[…\] │ bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Gibt einen ungültigen Bereich für engines.bbPluginSdk an: "`{name}`". │ \[…\] │ bleibt installiert. Nutze diese Version weiterhin und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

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
| Settings | `/settings/*` | Einstellungen | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | Allgemein · Einstellungen | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | Allgemein · Einstellungen | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | Anbieter · Einstellungen | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | KI-Dienste · Einstellungen | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | Darstellung · Einstellungen | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | Tastatur · Einstellungen | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | Browser · Einstellungen | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | Dateien · Einstellungen | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | Projekte · Einstellungen | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | Rechner · Einstellungen | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | Mobil · Einstellungen | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | Geräte · Einstellungen | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | Umgebungsvariablen · Einstellungen | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | Updates · Einstellungen | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | Installierte Plugins · Einstellungen | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | Plugin-Marktplätze · Einstellungen | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | Experimente · Einstellungen | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | Hilfe \& Community · Einstellungen | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | Archivierte Threads · Einstellungen | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · Einstellungen | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · Einstellungen | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · Einstellungen | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · Einstellungen | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | Durchsuchen · Plugins | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Installiert · Plugins | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Plugin erstellen · Plugins | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | *same as English* | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | *same as English* | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | *same as English* | a plugin's page whose name is no label (a third-party plugin, a name that reads the same, such as Workflows): "Plugins" reads the same in this language, so the entry keeps the title as it is |
| Browse · Skills | `/skills !shelf` | Durchsuchen · Skills | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Durchsuchen · Skills | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Meine Skills · Skills | the skill library (?view=library); a ?shelf= collection puts its own name first |
| Browse · Skills | `/plugins/bb--skills/library` | Durchsuchen · Skills | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | Durchsuchen · Skills | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | Meine Skills · Skills | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | *same as English* | bb 0.52: a skill of the library: its name; "Skills" reads the same in German, so the entry keeps the title as it is |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | *same as English* | bb 0.52: a skill of the catalog: its name; "Skills" reads the same in German, so the entry keeps the title as it is |
| Installed · Automations | `/plugins/automations/automations` | Installiert · Automatisierungen | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Durchsuchen · Automatisierungen | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Automatisierungen | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Automatisierungen | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Speicher \& Aufbewahrung | the panel of the experimental Storage \& retention plugin |
