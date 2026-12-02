# German glossary for bb

> **DRAFT.** Not yet reviewed by a native speaker. Open questions are at the
> end. While the dictionary is empty, the plugin does not offer German.

Fixed terminology: one English term = one German equivalent across the whole
interface.

## Core terms

| English | German | Note |
|---|---|---|
| thread | Thread | established in developer tools; „Unterhaltung“ would be too long |
| new thread | Neuer Thread | |
| side chat | Nebenchat | |
| turn | Runde | |
| project | Projekt | |
| environment | Umgebung | |
| worktree | Worktree | Git term, not translated |
| machine | Rechner | |
| host | Host | |
| provider | Anbieter | |
| model | Modell | |
| reasoning | Reasoning | open: „Denkaufwand“? |
| plugin | Plugin | |
| skill | Skill | |
| prompt | Prompt | |
| tool | Tool | |
| agent | Agent | |
| settings | Einstellungen | |
| automation | Automatisierung | |
| workflow | Workflow | |
| memory | Gedächtnis | open: „Speicher“ is ambiguous |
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

Git terms mostly stay English, as is common in German-speaking developer
teams.

| English | German |
|---|---|
| commit (noun) | Commit |
| commit (verb) | committen |
| branch | Branch |
| merge (noun) | Merge |
| merge (verb) | mergen |
| merge base | Merge-Basis |
| diff | Diff |
| pull request | Pull Request |
| fork (verb) | forken |
| stash | Stash |
| rebase | Rebase |
| checkout | auschecken |

## Actions (buttons: infinitive, no period)

| English | German |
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

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows.
2. **Buttons and menu items use the infinitive** („Löschen“), not a noun
   („Löschung“).
3. **Keep the original's trailing characters:** `…`, `:`, `?`, `!`, arrows.
4. **Length:** German is on average 20–35 % longer than English. In buttons,
   menus and the sidebar pick the shortest correct variant; every new string is
   checked for truncation in the running interface.
5. **Compounds with English terms** take a hyphen: „Plugin-Einstellungen“,
   „Git-Status“, „Worktree-Pfad“.
6. **aria-label and tooltip** are translated the same way as the visible label
   of the same action.
7. **Do not guess:** if a string is a code fragment, an identifier, or unclear
   without context, leave `de` empty. Empty is safe: the string stays English.
8. **Form of address:** phrase neutrally where possible („Datei auswählen“
   rather than „Wähle eine Datei“ / „Wählen Sie eine Datei“). See open
   question 1.

## Open questions

1. **du or Sie** where neutral phrasing is impossible? The Russian translation
   uses the informal «ты»; many German developer tools use „Sie“.
2. „Thread“ or „Unterhaltung“? Draft: „Thread“.
3. „memory“: „Gedächtnis“ or „Erinnerungen“?
4. „reasoning“: „Reasoning“ or „Denkaufwand“?
