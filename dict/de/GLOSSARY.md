# Glossar: bb auf Deutsch

> **ENTWURF.** Noch nicht von einer Muttersprachlerin / einem Muttersprachler
> geprüft. Offene Fragen stehen am Ende. Solange das Wörterbuch leer ist, bietet
> das Plugin Deutsch nicht an.

Einheitliche Terminologie: ein englischer Begriff = eine deutsche Entsprechung
in der gesamten Oberfläche.

## Grundbegriffe

| English | Deutsch | Anmerkung |
|---|---|---|
| thread | Thread | etabliert in Entwickler-Tools; „Unterhaltung“ wäre zu lang |
| new thread | Neuer Thread | |
| side chat | Nebenchat | |
| turn | Runde | |
| project | Projekt | |
| environment | Umgebung | |
| worktree | Worktree | Git-Begriff, nicht übersetzen |
| machine | Rechner | |
| host | Host | |
| provider | Anbieter | |
| model | Modell | |
| reasoning | Reasoning | offen: „Denkaufwand“? |
| plugin | Plugin | |
| skill | Skill | |
| prompt | Prompt | |
| tool | Tool | |
| agent | Agent | |
| settings | Einstellungen | |
| automation | Automatisierung | |
| workflow | Workflow | |
| memory | Gedächtnis | offen: „Speicher“ ist mehrdeutig |
| terminal | Terminal | |
| panel | Bereich | |
| pane | Bereich | |
| sidebar | Seitenleiste | |
| composer | Eingabefeld | |
| timeline | Verlauf | |
| attachment | Anhang | |
| goal | Ziel | |
| plan | Plan | |
| permission mode | Berechtigungsmodus | |
| usage | Verbrauch | |
| limit | Limit | |

## Git

Git-Begriffe bleiben überwiegend englisch, wie in deutschsprachigen
Entwicklerteams üblich.

| English | Deutsch |
|---|---|
| commit (Subst.) | Commit |
| commit (Verb) | committen |
| branch | Branch |
| merge (Subst.) | Merge |
| merge (Verb) | mergen |
| merge base | Merge-Basis |
| diff | Diff |
| pull request | Pull Request |
| fork (Verb) | forken |
| stash | Stash |
| rebase | Rebase |
| checkout | auschecken |

## Aktionen (Schaltflächen: Infinitiv, ohne Punkt)

| English | Deutsch |
|---|---|
| Send | Senden |
| Stop | Stoppen |
| Retry | Erneut versuchen |
| Cancel | Abbrechen |
| Close | Schließen |
| Delete | Löschen |
| Remove | Entfernen |
| Rename | Umbenennen |
| Edit | Bearbeiten |
| Copy | Kopieren |
| Save | Speichern |
| Open | Öffnen |
| Create | Erstellen |
| Add | Hinzufügen |
| Update | Aktualisieren |
| Install | Installieren |
| Enable | Aktivieren |
| Disable | Deaktivieren |
| Archive | Archivieren |
| Unarchive | Wiederherstellen |
| Pin | Anheften |
| Unpin | Lösen |
| Search | Suchen |
| Loading… | Wird geladen… |
| Done | Fertig |
| Failed | Fehlgeschlagen |
| Running | Läuft |
| Idle | Inaktiv |
| Unread | Ungelesen |

## Regeln

1. **Eigennamen nicht übersetzen:** BB, bb, Codex, Claude Code, Claude, Cursor,
   Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty, Mermaid,
   Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows.
2. **Schaltflächen und Menüpunkte im Infinitiv** („Löschen“), nicht als
   Substantiv („Löschung“).
3. **Satzzeichen am Ende wie im Original:** `…`, `:`, `?`, `!`, Pfeile.
4. **Länge:** Deutsch ist im Schnitt 20–35 % länger als Englisch. In
   Schaltflächen, Menüs und der Seitenleiste die kürzeste korrekte Variante
   wählen; jede neue Zeichenkette wird in der laufenden Oberfläche auf
   Abschneiden geprüft.
5. **Komposita mit englischen Begriffen** mit Bindestrich: „Plugin-Einstellungen“,
   „Git-Status“, „Worktree-Pfad“.
6. **aria-label und Tooltip** genauso übersetzen wie die sichtbare Beschriftung
   derselben Aktion.
7. **Nicht raten:** Ist eine Zeichenkette ein Code-Fragment, ein Bezeichner oder
   ohne Kontext unverständlich, bleibt `de` leer. Leer ist sicher: die
   Zeichenkette bleibt englisch.
8. **Anrede:** neutral formulieren, wo es geht („Datei auswählen“ statt „Wähle
   eine Datei“ / „Wählen Sie eine Datei“). Siehe offene Frage 1.

## Offene Fragen

1. **du oder Sie**, wo eine neutrale Formulierung nicht möglich ist? Die
   russische Übersetzung duzt („ты“); viele deutsche Entwickler-Tools siezen.
2. „Thread“ oder „Unterhaltung“? Entwurf: „Thread“.
3. „memory“: „Gedächtnis“ oder „Erinnerungen“?
4. „reasoning“: „Reasoning“ oder „Denkaufwand“?
