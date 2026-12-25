# German glossary for bb

> Terminology decisions are settled (see "Decisions" at the end). The
> translations have been reviewed by a native speaker.

Fixed terminology: one English term = one German equivalent across the whole
interface.

## Core terms

| English | German | Note |
|---|---|---|
| thread | Thread | established in developer tools; „Unterhaltung“ would be too long |
| new thread | Neuer Thread | |
| side chat | Nebenchat | also the plugin name |
| turn | Runde | |
| project | Projekt | |
| environment | Umgebung | |
| worktree | Worktree | Git term, not translated |
| machine | Rechner | |
| Laptop, Desktop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Server; "Desktop" is also the desktop app's bare label) | Laptop, Desktop, Cloud | kept as in English: established German words |
| host | Host | |
| provider | Anbieter | |
| model | Modell | |
| reasoning (effort setting) | Denkaufwand | „Cycle reasoning effort forward“ → „Denkaufwand erhöhen“ |
| effort | Aufwand | as in Claude's German UI („Aufwandsstufe“) |
| thinking (indicator) | Denkt nach… | |
| plugin | Plugin | |
| skill | Skill | |
| prompt | Prompt | |
| tool | Tool | |
| agent | Agent | |
| settings | Einstellungen | |
| automation | Automatisierung | |
| workflow | Workflow | |
| memory (agent memory, the feature) | Erinnerung | as in ChatGPT's German UI |
| memories (stored entries) | Erinnerungen | „Loading memories…“ → „Erinnerungen werden geladen…“ |
| memory (RAM) | Arbeitsspeicher | „Memory (MiB)“ → „Arbeitsspeicher (MiB)“ |
| Memory (the plugin name) | Erinnerungen | see "Plugin names" |
| terminal | Terminal | |
| sandbox | Sandbox | die Sandbox |
| filesystem | Dateisystem | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | falten / auffalten | |
| snapshot (of a sandbox or a filesystem) | Snapshot | der Snapshot |
| compute (a cloud machine's running resource) | Rechenressource | |
| panel | Bereich | |
| pane | Bereich | |
| sidebar | Seitenleiste | |
| composer | Eingabefeld | |
| timeline | Verlauf | |
| attachment | Anhang | |
| goal | Ziel | |
| plan | Plan | |
| permission mode | Berechtigungsmodus | |
| usage | Nutzung | as in Claude's German UI („Nutzungslimits“) |
| limit | Limit | |
| secondary panel | Seitenbereich | |
| right panel | rechter Bereich | |
| footer | Fußzeile | |
| follow-up | Nachfrage | |
| steer (a running turn) | lenken | |
| queue / queued | Warteschlange / einreihen | |
| child thread | Unter-Thread | |
| parent thread | übergeordneter Thread | the bare key „Parent“ in the thread info panel is „Eltern“: „Übergeordnet“ gets cut off there |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | übergeordneter Thread; gleiche Umg. | lowercase like „gleiche Umgebung“; „Umg.“ is Duden's abbreviation |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | Aufgaben: …, Dokumentation: …, GitHub-Issues: …, GitHub-Pull-Requests: … | the heading's words and the colon of „Projekt: …“; the item and the tracker project as written, the status by its entry |
| workspace | Arbeitsbereich | |
| Automatic (…) (a file viewer option) | Auto (…) | „Automatisch (PDF-Viewer)“ gets cut off in Settings → Files |
| preset | Voreinstellung | |
| remote access | Fernzugriff | |
| pairing / pair | Kopplung / koppeln | |
| "paired <time>", "last seen <time>" in a machine's status line | „gekoppelt vor 2 Min.“, „zuletzt online vor 3 Std.“ | "Yesterday" reads „gestern“ inside the line |
| "<n> to fix" (Provider CLIs badge of a machine) | „2 zu beheben“ | |
| approve / approval | freigeben / Freigabe | |
| compact (context) | komprimieren | |
| vault (Docs plugin) | Vault | |
| secret | Secret | |
| route (how machines reach the server) | Route | |
| warm worktrees | vorbereitete Worktrees | „warme Worktrees“ is not German; the badge „3 warm“ is „3 bereit“ |
| cold storage | Kaltspeicher | archived threads moved out of the database into files |
| thread outline | Thread-Gliederung | |
| section (a group in the sidebar, "Collapse … section") | Abschnitt | |
| Home (the start page, first button of the navigation rail) | Startseite | |
| needs attention (a child thread's status after its title, coordinator's timeline) | braucht Aufmerksamkeit; also „fertig“, „fehlgeschlagen“, „unterbrochen“, „dir zugewiesen“, „Zuweisung aufgehoben“ | |
| rail (strip beside the conversation) | Leiste | |
| directive (Markdown) | Direktive | |
| tailnet | Tailnet | |
| phone | Handy | |
| device (a browser, phone or computer signed in to this bb) | Gerät | |
| sign-in (noun; device sign-in) | Anmeldung; „Angemeldete Geräte“ | |
| Require sign-in (the switch in Settings → Devices) | Anmeldung verlangen | |
| revoke (a signed-in device) | widerrufen | |
| MCP connection (an MCP server connected to bb) | MCP-Verbindung | |
| header (HTTP request header) | Header | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | ihre Schalter (the connection's: „ihre Anmeldung und ihre Schalter“) | |
| script (bb harness, background script) | Skript; „Hintergrundskript“ | |
| gateway (MCP gateway) | Gateway | |
| Early access (tag after a plugin name) | Beta | short: the tag shares the settings sidebar row with the plugin name, at 390 px „Vorabzugang“ was cut there (#459); the full „Vorabzugang“ stays in the plugin name „MCP-Verbindungen [Vorabzugang]“ |
| account (a provider account: Account Pooler, bb harness) | Konto | |
| pool (Account Pooler) | Pool | |
| quota (a provider's usage quota) | Kontingent | „Wochenkontingent“; the Account Pooler's option "Expiring quota first" is „Frühester Ablauf“ (a select of 110 px) |
| token (a machine's token for the pool) | Token (das) | Rotate → „Rotieren“ |
| subscription (a provider plan) | Abo | „Mit einem Abo angemeldet“ |
| conversation (an agent's session on an account; Account Pooler) | Unterhaltung | |
| model provider (bb harness) | Modellanbieter | |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | German |
|---|---|
| Accept Edits; Edits (its compact label) | Bearbeitungen annehmen; „Bearbeitungen“ |
| Approve for me | Für mich freigeben |
| Full Access | Vollzugriff |
| Bypass Permissions | Berechtigungen umgehen |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | Build, like Plan and as OpenCode's German docs name the agent; „Sitzungsmodus: Build“, „Sitzungsmodus: Plan“ |
| Session Mode (the mode button's hint) | Sitzungsmodus; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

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
| ahead / behind / even with (a branch against its merge base: the Git status row of the thread details, "2 ahead of main") | vor / hinter / gleichauf mit: „2 vor main“, „1 hinter main“, „2 vor, 1 hinter main“, „Gleichauf mit main“; the bare labels "Ahead", "Behind" are „Voraus“, „Zurück“ |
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

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in German quotes: „Wach halten“ deinstallieren.

Third-party plugins, those neither built into bb nor from its `bb-official`
marketplace, keep their English names where bb shows them as plugins: their
cards, plugin lists, the settings sidebar, their own pages, the install
dialog, the notices about an install or an update and the banner of plugins
that are not running. The plugin does this by itself (README, "Third-party
plugin names"), so they need no entry. This plugin is one of them, and its
own name, "Interface Language", has no entry at all: it stays English
everywhere, also inside a sentence or a notice of bb's.

Their descriptions have no entry either, in any file (#391): a
third-party plugin's description is its author's text, fetched from its
marketplace and rewritten with each release of the plugin, and bb shows it
as written, in every language. Do not translate one that the collected
strings list; the live check reports an entry for one as a problem. Two
kinds stay: an entry whose English is also one of bb's own strings, and
this plugin's own description.

| English | German |
|---|---|
| Agent Annotations | Agent-Annotationen |
| Ask User Question | Rückfrage an den Nutzer |
| Browser Automation | Browser-Automatisierung |
| Concurrency limit | Parallelitätslimit |
| GitHub PR Status | GitHub-PR-Status |
| GitHub Star | GitHub-Stern |
| Keep Awake | Wach halten |
| Memory | Erinnerungen |
| PDF preview | PDF-Vorschau |
| Plugin API Tester | Plugin-API-Tester |
| Prompt Library | Prompt-Bibliothek |
| Provider retry | Anbieter-Wiederholung |
| Provider usage | Anbieter-Nutzung |
| Server switcher | Serverwechsler |
| Side chat | Nebenchat |
| Theme Preview | Theme-Vorschau |
| Bulk reply | Sammelantwort |
| MCP connections | MCP-Verbindungen |
| Personal folder (formerly Personal workspace) | Persönlicher Ordner |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Secrets also
stays „Secrets“, the usual word among German developers.

The settings section of this plugin keeps the English word so a lost user
finds it: „Sprache · Language“ (`languageWord` in `src/messages.ts`).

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
   rather than „Wähle eine Datei“). Where a sentence needs a subject, use
   informal **du**, lowercase („Möchtest du … löschen?“, „deine Threads“), as
   ChatGPT and most modern developer tools do. Never „Sie“.

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/de/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **Plural forms in the order one|other:** `{n} Thread|{n} Threads`
   (1 Thread; 0, 2, 12 Threads). Words with the same plural form need only one
   form: `{n} Rechner`.
2. **With two numbers** the form agrees with the last one, as in English
   („Auf {n} von {n2} Rechner installiert|Auf {n} von {n2} Rechnern
   installiert“).
3. **Percent with a space,** as DIN 5008 asks: „zu {n} % belegt“.
4. **`{name}` is someone's data** (a machine, a version): never inflect it,
   build the phrase around it („Auf {name}“, „bb auf {name} aktualisiert“).
5. **A name in a sidebar hint** goes in German quotes: „Abschnitt „{name}“
   einklappen“, „Threads von „{name}“ einklappen“. bb's own groups are named
   as the sidebar shows them: „Abschnitt „Angeheftet“ einklappen“.
6. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 5: the link over a thread's row „Thread
   „{name}“ öffnen“, with a draft „Thread „{name}“ öffnen (nicht gesendeter
   Entwurf)“; the new-thread button and the menu of a project's or a machine's
   group „Neuer Thread im Abschnitt „{name}““, „Aktionen für Abschnitt
   „{name}““, worded like the same header's „Abschnitt „{name}“ einklappen“ and
   like bb's own Personal project. The name is never changed, so the phrase is
   built around it. Outside the sidebar: „Rechner „{name}“ öffnen“, „Aktionen
   für Rechner „{name}““ (a machine's row in Settings → Machines and its page);
   „Einstellungen des Projekts „{name}“ öffnen“, „Aktionen für Projekt
   „{name}““ (a project's row and page); „Aktionen für Ordner „{name}““ (a
   folder's row, `{name}` is its path); „Aktionen für Plugin „{name}““ (a
   plugin's page). The tooltip of a group's new-thread button reads as the
   button, a project group's touch sheet on a phone as the group's menu. Names
   stay as written; a built-in plugin's name is the glossary's, as its page
   shows it.
7. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   „Vorbereitete Worktrees des Projekts „{name}“ auf Rechner „{name2}“: Worktree des Ordners „{name3}““. The `title` of the machine a terminal
   starts on (`terminal`) is „Rechner: {name}“, like bb's own "Machine: Loading…".
8. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page „Aktionen für den Checkout auf Rechner „{name}““ (`{name}` is
   the machine); the switch and the settings of a plugin's page and its card in
   the catalog „Plugin „{name}“ aktivieren“, „Plugin „{name}“ deaktivieren“,
   „Einstellungen des Plugins „{name}““, „Details zum Plugin „{name}“ öffnen“;
   the drag handle of a project in Settings → Projects „Projekt „{name}“
   verschieben“; an account's row in the Account Pooler „Konto „{name}“
   öffnen“, „Aktionen für Konto „{name}““, „Konto „{name}“ verschieben“,
   „Details zum Konto „{name}“ öffnen“ (`{name}` is the account's label); an
   MCP connection's row „MCP-Verbindung „{name}“ öffnen“; a skill's page
   „Aktionen für Skill „{name}““; an automation's row and page „Automatisierung
   „{name}“ aktivieren“, „Automatisierung „{name}“ deaktivieren“, „Aktionen für
   Automatisierung „{name}““. A machine group's touch sheet on a phone reads as
   the group's menu. The file preview's "Not found on <machine>. Pick another
   machine above." (#197) is a template that keeps the machine's name as
   written: „Auf Rechner „{name}“ nicht gefunden. Wähle oben einen anderen
   Rechner.“; bb's own "this machine" in its place is an exact entry, „Auf
   diesem Rechner nicht gefunden. Wähle oben einen anderen Rechner.“.

9. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker „Rechner für die Nutzung: {name}“, its tab panel
   „Nutzung von {name} für alle Konten“ and „Nutzung von {name2} auf {name}“
   (`{name}` is the machine or the usage source the picker shows, `{name2}` the
   provider; both kept as written); the titles of the Account Pooler's dialogs
   „Konto „{name}“ entfernen?“ and „Erneut bei Konto „{name}“ anmelden“
   (`{name}` is the account's label). The details dialog's title is the label
   alone and stays as written.

10. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog „Plugin „{name}“
    installieren“, „Plugin „{name}“ installieren – {label}“, „Plugin „{name}“
    installiert – {label}“, „Installation des Plugins „{name}“ abbrechen“, its
    tooltip „Plugin „{name}“ wird installiert. Zum Abbrechen klicken.“; an
    installed plugin's card „Details zum Plugin „{name}“ öffnen“; the banner of
    plugins that are not running „Details zum Plugin „{name}“ ansehen“. `{name}`
    is a built-in plugin's name as this glossary words it, a third-party
    plugin's as written; `{label}` is bb's count or state after the name („{n}
    Installation|{n} Installationen“, New, Built in), translated as that label
    is elsewhere. A skill's card „Details zum Skill „{name}“ ansehen“, „„{name}“
    als neuen bb-Skill forken“, its tooltip „„{name}“ forken“ (the skill's name
    as written). The handle of a row in a list sorted by dragging „„{name}“
    verschieben“ (`{name}` is the row's label as the row shows it). Templates
    around bb's labels: the shortcut recorder „Tastenkürzel für „{label}“
    aufnehmen, aktuell {name}“ (`{label}` is bb's action in this language's
    words, `{name}` the person's keys as written), „Tastenkürzel für „{label}“
    aufnehmen, aktuell nicht zugewiesen“, „Tastenkürzel für „{label}“ wird
    aufgenommen. Tasten drücken oder Escape zum Abbrechen.“, „Tastenkürzel für
    „{label}“ entfernen“, „Tastenkürzel für „{label}“ zurücksetzen“; the sort
    menus „Sortierung: {label}“, „Sortierung: {label}, aufsteigend“,
    „Sortierung: {label}, absteigend“; a provider's notice „Update für {name}
    verfügbar“. A plugin marketplace's row in Settings → Plugin marketplaces
    „Marktplatz „{name}“ aktivieren“, „Marktplatz „{name}“ aktualisieren“,
    „Marktplatz „{name}“ entfernen“ (`{name}` is the marketplace's display name
    as written).
    The controls of those rows name the same label (#243): „„{name}“ in der
    Seitenleiste anzeigen“ (the checkbox of the sidebar's customize lists),
    „„{name}“ in der Fußzeile anzeigen“ (Settings → Sidebar footer), „„{name}“
    zur Fußzeile hinzufügen“ and „„{name}“ aus der Fußzeile entfernen“ (the
    footer's customize list); `{name}` is the row's label as the row shows it,
    like the handle's. A provider's CLI notices (#244): „{name} CLI nicht
    installiert“, its description „Installiere {name}, damit bb Sitzungen mit
    {name} starten kann.“ (the same provider's name twice), and „Update für
    {name} erforderlich“; the provider's name as written.
    The update notices' descriptions (#293), the versions as written: „{name};
    erforderlich: {name2}+“, „{name}; neuere Version erforderlich“, „{name};
    neueres Release verfügbar“; with bb's "Installed version unknown" for the
    version „Installierte Version unbekannt; erforderlich: {name}+“,
    „Installierte Version unbekannt; neuere Version erforderlich“, „Installierte
    Version unbekannt; neueres Release verfügbar“, „Installierte Version
    unbekannt -> {name}“ ("0.30.1 -> 0.41.0" has no words and stays as it is).
    The composer's notice of a provider whose CLI is missing or too old (#294):
    its title „{name} nicht installiert“, „Update für {name} erforderlich“ and
    its button „{name} installieren“, „{name} aktualisieren“ (shown when bb has
    an install action; name hints of the place `provider-notice`), its
    description „Installiere {name}, bevor du einen Thread startest.“,
    „Aktualisiere {name}, bevor du einen Thread startest.“, and bb's version
    sentence after it „Installiert: {name}; Version {name2} oder neuer ist
    erforderlich.“, „Installiert: {name}; eine neuere Version ist
    erforderlich.“, „Version {name} oder neuer ist erforderlich.“; the
    provider's name as written.

11. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge „Skill „{name}“ ist BB Official“, „Skill „{name}“ wird von {label} geteilt“, „Skill „{name}“ ist aus {label} importiert“, „Skill „{name}“ ist im Plugin „{name2}“ enthalten, gelesen von {label}“, „Skill „{name}“ ist im Plugin „{name2}“ enthalten ({label}-Plugin)“
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    „Enthalten in Plugin „{name}“.“, „Enthalten in Plugin „{name}“, gelesen von {name2}.“ (rows), „Gelesen von {name}“, and a
    provider's skill's menu „Mit {name} ausgeliefert“; the registry card's byline „von {name}“
    (the source as written), its counts „{n} Stern|{n} Sterne“, „{n}K Installationen“ and bb's short
    forms „{n}K Sterne“, „{n}M Installationen“ (one form: a thousand of anything), the
    placeholder „Skill „{name}“ wird geladen“, a file's note „{name} konnte nicht geladen werden.“, the path's hints
    „Skill-Pfad kopieren: {name}“, „{name} in neuem Tab öffnen“, the delete dialog „„{name}“ von seinem aktuellen Ort löschen? Diese Aktion lässt sich nicht rückgängig machen.“, and a person's
    search „Keine Skills passen zu „{name}““, „Keine Skills passen zu „{name}“ mit diesen Filtern.“, „Keine Ressourcen von skills.sh passen zu „{name}““, „Keine Plugins passen zu „{name}““. A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: „Plugin „{name}“ deaktivieren (Fehler, läuft nicht)“ (also with „incompatible“ and „missing“); the
    first-run guide's cards „Plugin „{name}“ einschalten“, „Plugin „{name}“ ausschalten“. A marketplace's toast
    „Marktplatz „{name}“ hinzugefügt“ with „{n} Plugin gelistet. Ein Marktplatz installiert beim Hinzufügen nichts.|{n} Plugins gelistet. Ein Marktplatz installiert beim Hinzufügen nichts.“, and its remove dialog „Marktplatz „{name}“ entfernen?“ (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/de/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **The value comes last:** "to run" → „zum Ausführen von“, "to use" →
   „zur Verwendung von“: „Warte auf Freigabe zum Ausführen von ls -la“,
   „Warte auf Berechtigung zur Verwendung von Bash“. Status rows keep the
   first person without a subject („Warte …“, „Übermittle …“).
2. **Listing:** „Hat Dateien in {name} aufgelistet“ (done), „Listet Dateien
   in {name} auf“ (in progress).
3. **Child threads:** „Sein / Seine {n} Unter-Thread(s) wird / werden
   ebenfalls gelöscht“ (one thread), „Ihr / Ihre …“ (several threads);
   one|other.
4. **Group headers:** „Warte auf Freigabe für {n} Befehl(e)“, also
   „Dateiänderung(en)“ and „Tool(s)“.
5. **Search:** „Gesucht nach „{name}“ in {name2}“ (done), „Sucht nach
   „{name}“ in {name2}“ (in progress); without a folder „Gesucht nach
   „{name}““, without a query „Gesucht in {name}“, with neither „Gesucht in
   Dateien“. The query is the user's text and goes in German quotes.
6. **Exploration headers:** „Erkundet: {n} Datei(en) / Suche(n) / Liste(n)“
   (done), „Wird erkundet: {n} Datei(en)“ (in progress), as the bare verbs
   „Erkundet“ and „Wird erkundet“ read. The same text serves the header as one
   text node (`patterns.json`). A header that counts several kinds ("Explored
   2 files, 1 search") gives every count its own form: „Erkundet: 2 Dateien, 1
   Suche“ (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): „{n} Fehler“, „{n} unterbrochen“, both joined with
   a comma: „2 Fehler, 1 unterbrochen“.
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: „Dateien gefunden passend zu „{name}“ in
   {name2}“ (done), „Sucht Dateien passend zu „{name}““ (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): „{n} Threads
   ausgewählt“; the participle needs no agreement.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): „Gesendet an “ + the recipient's thread link, the counterpart of
   „Nachricht von“ ("Message from"); the title is a fixed slot and stays as
   written.
10. **Work summaries** (#263). „Partizip: Anzahl“ as in item 6: „Erstellt /
    Gelöscht / Geändert / Umbenannt: {n} Datei(en)“, „Angesehen / Erzeugt:
    {n} Bild(er)“, „Ausgeführt: {n} Subagent(s)“, „Recherchiert: 2
    Anfragen, 1 Webseite“; in progress „Wird erstellt / gelöscht /
    geändert / umbenannt: …“, „Wird angesehen / erzeugt: …“, „Wird
    recherchiert: …“, „Läuft: {n} Befehl(e) / Subagent(s) / Tool(s) /
    Plugin-Schritt(e)“. The plan: „Plan {n}-mal aktualisiert“, „Plan wird
    aktualisiert“ (a group's header „Plan“ + „2-mal aktualisiert“). A
    summary of several concepts joins them with „; “; a concept after the
    first starts lowercase where it starts with its verb before a colon and
    keeps its capital where it starts with a noun: „Erkundet: 3 Dateien, 1
    Suche; geändert: 2 Dateien; Plan 2-mal aktualisiert“. The summary's
    "edited" is „Geändert“, not the glossary's „Bearbeitet“ (#471):
    „Bearbeitet: 1 Datei; ausgeführt: 1 Befehl, 1 Tool“ took 327 px of a
    phone's row of 326 px, „Geändert: …“ 320 px; in progress „Wird
    geändert:“ to match. A single file's row keeps
    „Bearbeitet <Datei>“; a group's header of edited files reads as the
    template („Geändert:“ + „2 Dateien“). Web research counts „Anfragen“,
    not „Suchanfragen“ (#471: „Ausgeführt: 1 Befehl; recherchiert: 1
    Suchanfrage“ took 348 px, „1 Anfrage“ 314 px): „recherchiert“ already
    says it is a web search, as ru «запрос» and uk «запит». Neighbouring
    concepts whose translations start with the same words before the count
    name them once, the later counts going on as items of the first one's
    list (#470): „Ausgeführt: 2 Befehle, 1 Subagent“, „Läuft: 2 Befehle,
    1 Tool“ (the words twice, „Ausgeführt: 2 Befehle; ausgeführt: 1
    Subagent“, took 328 px of a phone's row of 326 px; now 242 px). So a new
    concept is worded „Partizip: …“ or starts with a noun or a count, never
    with a noun before a colon. A group's header keeps the pieces of its
    first concept and adds the rest after the second piece; files being
    renamed read „Wird umbenannt:“ + „2 Dateien“ (the bare „Benennt um“
    would put its particle before the count), images „Wird angesehen:“ /
    „Wird erzeugt:“ + „2 Bilder“, running work „Läuft:“ + „2 Befehle“ (also
    Subagents, Tools, Plugin-Schritte), as the one-node templates. Approval groups
    of several kinds: „Warte auf Freigabe für 1 Befehl, 2 Dateiänderungen“,
    „Abgelehnt: 1 Befehl, 1 Tool“.

## Decisions

1. Form of address: **du** (matches the Russian «ты», shorter strings, the
   norm in ChatGPT and current developer tools).
2. thread: **Thread**.
3. memory: **Erinnerung** / **Erinnerungen**, RAM is **Arbeitsspeicher**; the
   Memory plugin is **Erinnerungen**.
4. reasoning: **Denkaufwand**, effort: **Aufwand**, thinking: **Denken** /
   „Denkt nach…“.
5. Plugin names: descriptive names are translated, product names are not
   (see "Plugin names").

## Approval card and editor prompt (#135, #136)

| English | German |
|---|---|
| Item: {name} (approval card: the provider's item id) | Element: {name} |
| Command: {name} (approval card) | Befehl: {name} |
| Action: {name} (approval card: what a command does) | Aktion: {name} |
| Write root: {name} (approval card: the folder the agent may write under) | Schreibbereich: {name} |
| Session grant: … (approval card: what "Allow for session" grants) | Freigabe für die Sitzung: …; „{n} Pfad / Pfade schreiben“, „{n} Pfad / Pfade lesen“, „Netzwerkzugriff“ |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | Datei {file} öffnen und deine ungespeicherten Änderungen verwerfen? |

1. **The values stay as bb shows them:** item ids, commands, actions, paths
   and the file name are data and are never translated; only the label
   before them is. A grant that lists several permissions ("Session grant:
   Read 1 path, Write 2 paths") stays English as a whole: a template has one
   plural slot, and a `{list}`
   (#122) takes counts only, not "Read 1 path".
2. **The provider's reason stays English.** When the agent's provider gives a
   reason for an approval ("Path is outside allowed working directories"),
   bb shows it as the card's title. Claude Code writes it at run time; it is
   not one of bb's strings, changes with Claude Code releases and can be
   the user's own wording (the reason a hook gives). Like any
   other agent or provider output, it gets no entry. bb's own titles when
   there is no reason ("Do you want to make these changes?") are
   translated. The engine tells the two apart (#170): only bb's titles are
   translated, and a reason stays as written even where it reads like one
   of bb's labels or templates ("Action: verify access"). A detail line's
   value never reaches a template either: only its label is translated.

## Claude Code's context categories (#146)

A Claude Code thread's context breakdown (the composer's context window
button) lists Claude Code's own category names: bb's Claude Code provider
passes them through as labels. They are a fixed set of interface labels, so
they are exact keys, in `src/claude-code-context.json` or in an older file
that already had them. Claude Code owns the names and may change the set
with a release; a new one stays English until it is added here, and the
untranslated-strings collection does not keep it, since it is not one of
bb's strings (#134). This differs on purpose from the provider's reason on
an approval card, which stays English (#136, #170): that is text Claude Code
writes at run time, often a hook's or the user's own wording, not a label.
The entries under "Messages" are bb's own labels.

| English | German |
|---|---|
| System prompt | System-Prompt |
| System tools | System-Tools |
| MCP tools | MCP-Tools |
| Memory files | Erinnerungsdateien |
| Custom agents | Eigene Agents |
| Skills | Skills |
| Messages | Nachrichten |
| Free space | Freier Speicher |
| Autocompact buffer | Puffer für automatisches Komprimieren |
| Manual compact buffer | Puffer für manuelles Komprimieren |
| Tool results (under Messages, bb's own) | Tool-Ergebnisse |
| Tool calls (under Messages, bb's own) | Tool-Aufrufe |
| Assistant messages (under Messages, bb's own) | Nachrichten des Assistenten |
| User messages (under Messages, bb's own) | Nachrichten des Nutzers |
| Attachments (under Messages, bb's own) | Anhänge |
| Redirected context (under Messages, bb's own) | Umgeleiteter Kontext |
| Unattributed (under Messages, bb's own) | Nicht zugeordnet |

## Provider usage (#178)

Settings → Usage lists the usage windows of each provider account. The
names of the windows are bb's words: the built-in `provider-usage` plugin
names a window by its kind, so they are translated, as are the share used
and the reset time. They are runtime strings, not in the snapshot of bb's
strings, and live in `core.json` and `patterns.json`.

Names stay as bb writes them: a model's name after the window's
name ("Weekly · Opus", "Five-hour limit · Gemini") and a plan's name in
the account's badge (Max, Pro, Plus, Prolite, Team, …), also where a key
of the dictionary reads the same. The
date of a reset is the browser's (`toLocaleString`), as everywhere else in
bb.

| English | German |
|---|---|
| Five-hour limit | Fünf-Stunden-Limit |
| Daily limit | Tageslimit |
| Weekly limit | Wochenlimit |
| Weekly · &lt;model&gt; (a window of one model family) | Wöchentlich · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | Fünf-Stunden-Limit · Gemini, Tageslimit · Gemini |
| Current session (a provider's label of a window of another kind) | Aktuelle Sitzung |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | Tagesnutzung, Wochennutzung, Monatsnutzung |
| {n}% used | 10% verbraucht |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | Zurücksetzung in 5 Min., in 2 Std., in 2 Std. 33 Min. |
| Resets &lt;date&gt; | Zurücksetzung: Fr., 22:00 |
| Resetting now | Wird jetzt zurückgesetzt |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are the abbreviations „Std.“, „Min.“ and „Tg.“ (Duden). A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | German |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 Std., 1 Tg., 7 Tg. |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 Tg. · Opus, 5 Std. · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | 7-Tage-Nutzung |
| 33m, 2h 33m, 3d 4h (the time left) | 33 Min., 2 Std. 33 Min., 3 Tg. 4 Std. |
| now (the time left of a window resetting now) | jetzt |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | 2-Tage-Limit, 3-Stunden-Limit |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | the frame as in English |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | German |
|---|---|
| Usage could not be refreshed. | Die Nutzung konnte nicht aktualisiert werden. |
| Usage resources could not be listed. | Die Nutzungsressourcen konnten nicht aufgelistet werden. |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | Die Nutzung konnte nicht aktualisiert werden. Der letzte Stand wird angezeigt. |
| &lt;machine&gt; is offline. Showing last update. | Server ist offline. Der letzte Stand wird angezeigt. |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server ist offline. Die Nutzung wird aktualisiert, sobald der Rechner wieder verbunden ist. |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | Die Nutzung dieses Kontos konnte nicht erfasst werden. Versuche, die Nutzung zu aktualisieren. |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic drosselt die Nutzungsabfragen für dieses Konto. |
| Couldn’t check usage for this account. | Die Nutzung dieses Kontos konnte nicht geprüft werden. |
| Usage has not been observed for this account. | Für dieses Konto wurde noch keine Nutzung beobachtet. |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | Die Nutzung dieses Kontos konnte nicht geprüft werden. Der letzte Stand wird angezeigt. |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | Die Nutzung dieses Kontos konnte nicht erfasst werden. Versuche, die Nutzung zu aktualisieren. Der letzte Stand wird angezeigt. |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | Anbieter-Nutzung wird geladen… |
| No machines are enrolled. (bb 0.43) | Es sind keine Rechner registriert. |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "vor 3 Std. · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "andere Konten bevorzugt ab {n}%". The reset in the words of the usage views' „Zurücksetzung in …“:
"— · andere Konten bevorzugt ab 98%", "42% · Zurücksetzung in 2 Std. 5 Min. · andere Konten bevorzugt ab 90%"; the other forms „Zurücksetzung in 45 Min.“, „Zurücksetzung: Dec 22“ (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
„Limit erreicht“, "Held" as „Pausiert“; with the reset worded as in the window's line above
(„Limit erreicht · Zurücksetzung in 2 Std. 5 Min.“, „Limit erreicht · Zurücksetzung: Dec 22“) or the time of the next try, kept as the browser
writes it („Pausiert · erneuter Versuch um 14:05“). A Codex window named by its length, "3 hour",
"30 minute", "2 day": „3 Stunden, 30 Minuten, 2 Tage“.

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: „verwendet vor 3 Std.“, „gerade eben verwendet“.

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, "used" as
the account's row of #306: „ausgestellt vor 3 Std.“, „gerade eben ausgestellt“, „verwendet
vor 5 Min.“, „gerade eben verwendet“, „nie verwendet“.

An account's badge "Active", on each account selected for new conversations (#315), reads „Aktiv“, the
general entry; it needs no entry of its own.

## Question card with several questions (#180)

| English | German |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 Fragen |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | Frage 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 von 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 von 3, Frage 2 von 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 1 aktiver Unter-Thread, 3 aktive Unter-Threads; 3 aktive Unter-Threads, Eingabe erforderlich: &lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | German |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | „mcp__notes läuft“, „mcp__notes ausgeführt“, as „{name} ausgeführt“ before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | „Ersatzmodell: a → b“, like „Ersatzmodell“; „Verbindung wird wiederhergestellt... 2/5“; „Warnung“; the values as written, a server's name in „“ |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | „Unbehandeltes Ereignis von Codex“; „Anbieter „codex“ unerwartet mit Code 1 beendet“; „ACP-Agent „…“ unerwartet beendet“, like „Der ACP-Agent wurde beendet“; „MCP-Server „notes“ aus … übersprungen: …“; „startet mit seinem Standardaufwand“ for "launching it at its default effort" (Denkaufwand, as for reasoning); the values as written, a reasoning level („xhigh“), a signal and a transport („http“) too; „{name}.mcp.json“ keeps the file's name |
| Read (a row's lead before the path of a file the agent has read; a context entry, `timelineRow: lead`; the action "Read" elsewhere stays „Lesen“) | Gelesen |
| Permission granted for this turn: / …for this session: (a row's lead, the permission after it; without a colon when there is none) | Berechtigung für diese Runde erteilt: / für diese Sitzung erteilt: |
| Failed to create / delete / rename / edit (a file change's lead, the path after it) | Erstellen / Löschen / Umbenennen / Bearbeiten fehlgeschlagen |
| Interrupted while creating / deleting / renaming / editing | Beim Erstellen / Löschen / Umbenennen / Bearbeiten unterbrochen |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | Warte auf Freigabe zum Bearbeiten von &lt;path&gt; |
| file changes (after "Permission denied:"), web search (a search without queries) | Dateiänderungen, Websuche |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | zugewiesen an, freigegeben von, übertragen an |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | zugewiesen an den übergeordneten Thread, freigegeben vom übergeordneten Thread, übertragen an den übergeordneten Thread |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | Fehler, unterbrochen (as the summary's „{n} Fehler“, „{n} unterbrochen“); the hint „Datei gelesen (3s, Fehler)“ |

The leads are participles like „Bearbeitet“, „Erstellt“: „Gelesen“. bb's fallback "parent" (a change that names no parent) takes its case from the verb, so each verb has a row entry with it (#213): „zugewiesen an den übergeordneten Thread“, „freigegeben vom übergeordneten Thread“ (von + dem → vom, so the verb's piece drops „von“), „übertragen an den übergeordneten Thread“.

## bb's small labels (#212, #215)

| English | German |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | öffnen |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | Ordner in {name} öffnen / Ordner in {name} öffnen ({name2}) |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | German |
|---|---|
| row / column (a CSV file's table) | Zeile / Spalte |
| line (of a text file, of a diff) | Zeile |
| Column {n} (bb's header of a column the file leaves unnamed) | Spalte {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | Die ersten {n} Zeilen werden angezeigt. / Die ersten {n} Spalten werden angezeigt. / Die ersten {n} Zeilen und {n2} Spalten werden angezeigt. |
| {name} CSV preview (the table's `aria-label`, the file's name) | CSV-Vorschau von „{name}“ |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | Die ersten Zeilen werden angezeigt: 5.000 von 12.000 insgesamt. |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | Diff zu groß für die Anzeige (20.001 geänderte Zeilen). |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | Bereich „{name}“ anzeigen |

bb writes these counts with the browser's number format („5.000“ in a
German browser). The CSV notes have one form only, the plural: bb's caps
are 500 rows and 100 columns, and a „1.000“ would read as a decimal one
and pick the singular. In the two row entries the counts are fixed slots
without a plural form. The Diff tab's count is always above 20,000, so
the plural fits; a long file's note may read „1 von 1“ (a file of one
line longer than 512 KB), so its words agree with neither count: „Die
ersten Zeilen werden angezeigt: 5.000 von 12.000 insgesamt.“

## GitHub plugin's state badges (#221)

| English | German |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | offen |
| draft (a pull request's state; `markup: github-pr-state`) | Entwurf |
| merged (a pull request's state; `markup: github-pr-state`) | gemergt |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | Offen |
| closed (a pull request's state; `markup: github-pr-state`) | geschlossen |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | offen |
| closed (an issue's state on its button in the list; `markup: github-issue-state`; abbreviated for the button's column, #254) | geschl. |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | freigegeben |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | hat freigegeben |
| commented (a review's state; `markup: github-review-state`) | hat kommentiert |
| dismissed (a review's state; `markup: github-review-state`) | Review verworfen |

The states stay lowercase like bb's badges: «offen», «gemergt»,
«geschlossen» (the glossary's «Gemergt», «Geschlossen» for the capitalized
labels); «Entwurf» is a noun. The review decision «freigegeben» follows
the glossary's «Freigabe». A review's state follows the reviewer's name in
the perfect, like «hat Änderungen angefordert»: «hat freigegeben», «hat
kommentiert»; a dismissed review is «Review verworfen» (someone else
dismissed it). The plugin's search suggestions ("open" after `is:`) stay
English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | German |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n} geänderte Zeilen. |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | Die ersten geänderten Dateien werden angezeigt: {n}; im angezeigten Teil eingefügt: {n2}, gelöscht: {n3} |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | Die ersten geänderten Dateien werden angezeigt: 300 – weitere Änderungen werden ausgelassen. |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | Die ersten Einträge werden angezeigt: 10.000 – das Projekt ist größer. |

The count of "{n} changed lines." leads a plural noun phrase («geänderte
Zeilen»): bb shows this note only for more than 500 lines. The note over a
cut-off diff and the one under the Monaco editor's cut-off file list are
row entries whose count is a fixed slot: the words never agree with it (a
colon before it, a dash after it). The toolbar's hint of a cut-off diff
has a template for each of bb's eight plural spellings, one form, the
counts after colons.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | German |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | Status – open, closed, merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | Zuständige oder @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | geöffnet von |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | hat Label |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | im Repository |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | fehlt – assignee, label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | Status von Issue #{n} ändern, aktuell offen |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | Status von Issue #{n} ändern, aktuell geschlossen |
| #{n} closed (the toast after an issue's state changed) | Issue #{n} geschlossen |
| #{n} reopened (the toast after an issue's state changed) | Issue #{n} wieder geöffnet |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | Offen / Geschlossen |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238); the dash is the en dash
of „Filter – is:open …“. The choices of the menu and of the select on an
issue's page are the issue's states, capitalized like the glossary's
„Geschlossen“: „Offen“, „Geschlossen“ (the general "Open" is the action
„Öffnen“). The toasts name the issue: „Issue #12 geschlossen“, „Issue #12
wieder geöffnet“ (the menu's „Issue wieder öffnen“); the number is the
issue's, not a count, so one form. The list's column header „Zuständig“
fits its 80 px column (69 px at 11 px, uppercase).

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | German |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} Repository · synchronisiert {label} / {n} Repositorys · synchronisiert {label} |
| {n} repo · synced never (the same line before the first sync) | {n} Repository · nie synchronisiert |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; hat das Issue geöffnet · aktualisiert vor 5 Min. |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; hat den Pull Request geöffnet · aktualisiert vor 1 Tag |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 bestanden |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 bestanden · 2 fehlgeschlagen |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | Issue #{n} dir zugewiesen |
| Unassigned from #{n} (the toast after "Unassign me") | Issue #{n} nicht mehr dir zugewiesen |
| {n}m ago / {n}h ago / {n}d ago (the time in the column "Updated" of the list of issues and pull requests; `"place": "github-list-time"`) | {n} Min. / {n} Std. / {n} Tg. |

The login opens the body's first line and stays as written; „hat … geöffnet“
follows the review states („hat freigegeben“). The checks' participles agree
with nothing („bestanden“, „fehlgeschlagen“, like „Checks bestanden“). The
toasts name the issue like „Issue #12 geschlossen“ and say „dir“ („Mir
zuweisen“). The list's column "Updated" („Aktualisiert“, 56 px) holds a
short time („12 Std.“, „44 Min.“, „3 Tg.“, `"place": "github-list-time"`):
„vor 12 Std.“ does not fit and wraps, and „Tg.“ keeps „1000 Tg.“ (49 px)
in the column where „1000 Tage“ (59 px) would wrap; every other time keeps
„vor“. On the
list's state button an issue's closed state reads „geschl.“ (#254): the
button leaves its word about 48 px of its 96 px column, and „geschlossen“
(71 px at 12 px) ran into the column "Updated"; the button's hint („aktuell
geschlossen“), its menu („Geschlossen“) and a pull request's badge keep the
full word. Titles, labels, check names and logins in the plugin stay as
their authors wrote them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | German |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | Aktivität · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | Geänderte Dateien · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 1 Datei / 5 Dateien |
| details ↗ (the link after a check's name in a pull request's checks) | Details ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | ⚡ Agent, ⚡ Agent 2 |

The headings keep the words of the general entries („Aktivität“, „Geänderte
Dateien“) with bb's count after „·“. Nouns stay capitalized: „Details ↗“, „⚡
Agent“. Check names and labels beside them stay as their authors wrote them
(#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | German |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | Abmelden von &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | Erneut angemeldet bei &lt;account&gt;; Verbunden: &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | Fehler beim Lesen der Änderungen in &lt;repository&gt;: &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | … eine private URL wie you.getbb.app. Dein Code und deine Daten bleiben auf diesem Rechner. |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | Den Zugriff deines Handys kannst du im Dashboard von getbb.app widerrufen. |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | Hub nimmt Anfragen an · 3 in Bearbeitung · genutzt von Server; Hub nimmt keine Anfragen an · 0 in Bearbeitung · von keinem Rechner genutzt · wird aktualisiert… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Bei Anthropic anmelden (the words of "Sign in to {name}": shorter than the English, so the button, which does not wrap, fits a 390 px phone) |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | Melde dich als &lt;account&gt; an. |

An account's title in bb harness's list of signed-in accounts is a name place
(#330) and stays as written, like the name in "Sign out of <name>" beside it.
"not accepting" has an empty plain entry: only the hub line's rows translate
it. "· refreshing…" after them is an exact entry.

Kept English whole on purpose, so that a line does not mix languages: bb
connect's line about the machine limit ("Your <host> account has reached its
machine limit." + the link "Revoke a device you no longer use" + "in the
dashboard, then try again."). A row cannot translate a link's text (#164), the sentence
around the link has no entry, and the link has an empty value (#330).

The line of a rejected pairing ("getbb.app rejected the new pairing." + the
link "Get a new code" + " and try again.") reads whole: a context entry
translates the tail next to that lead (`siblingText`), going on from the
link's infinitive: „getbb.app hat die neue Kopplung abgelehnt. Neuen Code holen und es erneut versuchen.“ Alone the tail
has an empty value (#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): „Angesagte Agent-Skills von skills.sh. Installiere einen, und jeder Agent, den du in bb nutzt, kann ihn ausführen.“
- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."); the tail goes on from the button's infinitive: „Mikrofonzugriff prüfen und verfügbare Geräte anzeigen.“
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is „Installiere“ there only: „Installiere TestFlight, tritt dann der bb-Beta bei, um die App auf deinem iPhone zu installieren.“
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."); the link is „Hol dir die neueste App“ there only: „Diese Version der bb-App kann sich nicht selbst bei bb anmelden. Hol dir die neueste App und sie meldet dich an, oder gib unten einen Code ein.“
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead: „Verwaltet in den globalen Einstellungen.“, „Geerbt von den globalen Einstellungen.“

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «Nutze weiterhin 1.2.0 und prüfe erneut, sobald eine kompatible Plugin-Version verfügbar ist.»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb konnte dieses Plugin nicht aktivieren: Acme Tools. bb hat 1.2.0 samt Daten wiederhergestellt.»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «Gelistet von Acme Plugins, einem Marktplatz eines Drittanbieters, den BB nicht prüft.»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «Deine Threads, Einstellungen und Plugin-Daten ziehen um auf studio. Sobald das erledigt ist, wechseln alle Rechner und Apps, und der bisherige Server-Rechner läuft als normaler Rechner weiter.»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «Durchsuche die Dateien auf studio, um einen vorhandenen Checkout auszuwählen.»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «Wird geklont auf studio… Das kann eine Weile dauern.»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «zuletzt online vor 3 Std.»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «Speicherplatz: 12.3 GB frei von 500 GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k Tokens»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «Starte auf dem Server-Rechner bb access pair, oder öffne Einstellungen → Geräte auf einem bereits angemeldeten Gerät und gib dann den Code ein.»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «Melde dich bei Claude Code im Terminal unten an.»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «Anmelden auf github.com, dann den angezeigten Code einfügen.»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: «Anmelden im Browser, dann den angezeigten Code einfügen.»
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «Auch verwendet von: Einstellungen öffnen, Neuer Thread. Welcher Befehl ausgeführt wird, hängt vom Kontext ab.»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «Tastenkürzel bereits belegt durch: Einstellungen öffnen. Ersetzen durch: Neuer Thread?»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «Noch keine Route bereit. Richte eine ein unter Einstellungen → Rechner.»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ). Entferne ihn in deinem Dashboard.»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | de |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | „Projekte (übersprungen)“ |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | „Token für Rechner „studio-mac“ rotieren“, the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | „Claude über Account Pooler“: both names kept as written |
| Google AI Ultra plan (a model provider) | „Tarif Google AI Ultra“: the product's name kept as written, not coupled |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | „OpenAI (Abo für ChatGPT)“, „Kimi Code (Abo)“: „Abo“ as in „Mit einem Abo angemeldet“, the names as written and not coupled; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | „Nur Code-Modus“, „Code und direkt“, „Nur direkte Tools“ |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is „der Agent“, "the person" „der Nutzer“, an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as an action, an infinitive at the end like the other commands' („Dauerhafte BB-Workflows ausführen und ansehen“); a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: „Skill, den dieses Plugin deinen Agents hinzufügt“; a mention provider's: „Erwähnungen mit @, #“, the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | Karte; „Anmeldekarte“, „zeigt ihm eine Karte“ |

## A thread's screen: queue, prompt cache, background work (#273)

| English | de |
|---|---|
| prompt cache | Prompt-Cache: „Prompt-Cache abgelaufen: …“ |
| &lt;n&gt; tokens of a thread's history, the count as bb writes it ("950", "12k", "1m") | „950 Tokens“, „12k Tokens“: after "k" or "m" the plural, one form |
| queued message &lt;n&gt; | „Nachricht 2 in der Warteschlange“, „Nachricht 2 aus der Warteschlange löschen“ |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | „Wird heute um 17:30 gesendet“, „… am Dec 5 um …“ |
| Split left, right, top, bottom (a dragged tab's drop zones, next to "Move left": „Nach links“) | „Links teilen“, „Rechts teilen“, „Oben teilen“, „Unten teilen“ |
| Click to … (a tooltip's hint) | „Zum … klicken“, as „Zum Einklappen klicken“ |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353: the tab's label and the card's title as they show it) | „Tab „README.md“ schließen“, „„Plan“ einklappen“ |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | „Von Fix the login“, „Antwort auf Frage „Database““, like bb's „Antwort auf Frage 2“ |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | „Von Fix the login“, „Fix the login fertig“ as in the timeline, „Ergebnis von Bash zugestellt“, „in 5 Min.“, „Tasks hält zurück · …“, „neuer Versuch: 17:30“, „Fortsetzung: 17:30“, „Versuch 2“; a status there is no longer than its English where it can be: „Versand bei Thread-Stopp“ |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | „studio-mac getrennt“, as bb's own „Host getrennt“ |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | de |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | Seitenbereich: „Workflow „release-checks“ im Seitenbereich öffnen“; „Steuerung des Workflows „release-checks““ for its controls |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | „2/5 Agents“, „0/1 Agent“, as thread-detail's card; the panel „2/5 Agents · 1m 34s vergangen“ |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | „1m 34s vergangen“ while it runs, „1m 34s insgesamt“ once it is over |
| not started (a phase's count before its first agent) | „nicht gestartet“, lowercase as bb writes it; bb's capitalized „Nicht gestartet“ elsewhere |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is „Andere Arbeit“ |

## Settings, the Plugins page, machines, the server's move (#273)

| English | de |
|---|---|
| cookies (the BB browser's import of a browser's cookies, with a count) | „{n} Cookie|{n} Cookies“: „1 Cookie aus Chrome importiert“, „3 übersprungen“ |
| old server copy | alte Serverkopie: „Alte Serverkopie auf {name} gelöscht“ |
| switch over / take over (the server's move) | wechseln zu, übernehmen: „Alle Rechner und Apps wechseln zu {name}.“ |
| version range | Versionsbereich |
| rolled back | zurückgesetzt: „Update auf 1.2.0 fehlgeschlagen und zurückgesetzt.“ |
| screenshot, avatar | Screenshot, Avatar: „Screenshot 2 von 5“, „GitHub-Avatar von {name}“ |
| authorization code | Autorisierungscode: „Autorisierungscode für {name}“ (bb's own „Claude-Autorisierungscode“ keeps its entry) |
| log (a provider CLI's setup or update log) | Einrichtungsprotokoll, Update-Protokoll: „Update-Protokoll von {name} ansehen“ |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | de |
|---|---|
| crashed / stopped working | ist abgestürzt / funktioniert nicht mehr |
| input control | Eingabe-Steuerelement |
| a plugin form's checks | imperative with du: „Wähle mindestens 2 Optionen.“, „Gib höchstens 80 Zeichen ein.“ |
| threads with a parent | Threads mit übergeordnetem Thread |
| B, KB, MB, GB | as bb writes them, with a space after the number: „12 MB freigegeben“ |
| exit code, signal | Code, Signal: „Befehl mit Code 127 beendet“ |

## Storage & retention (#273, tier 2, part 1)

| English | de |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them: „40 MB frei“; a size in bytes has no template ("512 B") |
| a relative time after a label | „Zuletzt verwendet vor 5 Min.“; with a second count after it the days lose their plural form („vor 2 Tg.“); „gerade eben“ after a colon: „Zuletzt verwendet: gerade eben“ |
| development instance, dev instance | Entwicklungsinstanz; in a machine's short row of sizes Dev-Instanz („1.2 GB in 2 Dev-Instanzen“) |
| dev server | Entwicklungsserver |
| leftover checkout | übrig gebliebener Checkout |
| orphaned storage | verwaister Speicher |
| uncommitted change, commit on no branch | nicht committete Änderung, Commit auf keinem Branch |
| storage action | Speicheraktion |
| a retention policy's option "After 1 week" | „Nach 1 Woche“, „Nach 30 Tagen“ (a row, the period in the dative) |
| a count and a size in one short line ("5 threads · 1.2 GB") | „Threads: 5 · 1.2 GB“ |
| not used in {period} | „{period} lang nicht verwendet“ (nominative: „30 Tage lang“) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | de |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in quotes: In „Dokumentation“ öffnen, einem Vault von „Dokumentation“, Ungültiger Link von „Dokumentation“ (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: „Unteraufgabe von QA-4…“ |
| bb's fallback "default" (a preset's branch or machine: "Worktree · main · default") | Standard: „Worktree · main · Standard“ |
| the checks' counts ("3 passed, 1 failed, 2 pending") | after a colon each: „bestanden: 3, fehlgeschlagen: 1, ausstehend: 2“; alone in a badge the count first: „2 schlagen fehl“, „1 läuft“ |
| the Git plugin's tally ("3 files, +10 -2") after a label | „Geänderte Dateien (Nicht committet): 3, +10 -2“, „Alle Änderungen – Dateien: 3, +10 -2“ |
| paused (worktrees on a paused machine) | pausiert: „· pausiert: 1“ |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | de |
|---|---|
| image (a Modal sandbox's container image: "Image 2", "Image 2 Dockerfile") | Image, as "Images": „Name von Image 2“, „Dockerfile von Image 2“; "Image 2" alone reads as English and has no entry |
| a script's environment variables ("3 env vars") | „3 Umgebungsvariablen“, „1 Umgebungsvariable“ |
| a thread open in split (the sidebar's mini-map: "<title> — open in split") | „<title> — in geteilter Ansicht geöffnet“, as „In geteilter Ansicht öffnen“ |
| a row action's slot ("Row action 1: Archive") | „Zeilenaktion 1: Archivieren“, as „Zeilenaktionen“ |
| the Account Pooler's parent pool | „an den Pool auf <host> gesendet“; a provider's own credentials „eigene Anmeldedaten“ |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | de |
|---|---|
| a shared port's URL (bb connect) | „URL des geteilten Ports 5173“, as "Shared ports" „Geteilte Ports“ |
| an account's usage window (the usage panel's warning) | Nutzungsfenster: „zu mindestens 80 % ausgeschöpft“ |
| a starred prompt's time (Prompt Library) | „Mit Stern markiert vor 3 Min.“, „Verwendet vor 2 Tagen“ |
| an in-progress Git operation (the checkout picker) | „laufender Merge“, „laufender Rebase“, Cherry-Pick, Revert; an unknown one „Vorgang“ |
| a panel open in split (the navigation's mini-map) | „Dokumentation, in geteilter Ansicht geöffnet“ |
| LLM tokens (Codex's goal) | „1 Token“, „800 Tokens“ |
