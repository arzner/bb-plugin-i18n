# Changelog

Each release names the bb version its dictionaries were checked against.
Older bb versions keep working: strings bb removed stay in the dictionaries.

## 0.12.138 (bb 0.52.0)

- The live check's toolchain lock (`~/.cache/bb-plugin-i18n/.toolchain-<versions>.lock`)
  is a lock file like the bb-app caches' (#487): made with `wx`, naming the
  check, its host, its pid with the pid's start time and a token, and
  shared code (`tools/livecheck-lock.mjs`, which the Docker image copies
  too). It is taken over only from a run of the check on this host whose
  process is gone (where /proc does not show the check's own process
  either, whether the pid exists), under a takeover lock of the same kind,
  each removed only after its token was read there. Anything
  else at its path (a dangling link, a directory, the directory lock of
  earlier releases, another file, a takeover left behind) is never removed
  and keeps the lock held; the deadline is checked on every turn, so a link
  there no longer makes a run spin at full CPU before its bb starts, and no
  action starts after the deadline. Such an
  entry ends the wait with an error that names it, and the run downloads
  its toolchain as before. A holder that still runs is waited for however
  old its lock is (no 30-minute takeover any more).

## 0.12.137 (bb 0.52.0)

- The live check removes the sessions its demo agent threads leave in the
  home directory (#341): Claude Code's transcripts
  (`~/.claude/projects/-tmp-bb-livecheck-XXXXXX-demo/`) and Codex's
  rollouts (`~/.codex/sessions/YYYY/MM/DD/`). Before it stops its bb, a run
  reads the session ids bb names for the agent threads it created and keeps
  them in memory; once its bb has stopped and its directory is gone, it
  removes the one file of each of those ids, and only while that file
  records that session and the run's demo repository alone. Nothing goes
  with `--keep` or `--base`, after a signal, or when a thread's session is
  not known, and no run looks at another run's sessions, so those of
  killed runs and of runs from before this release stay. `CLAUDE_CONFIG_DIR`
  and `CODEX_HOME` are followed, no link is, and the CLIs' shared files and
  databases are not edited (`tools/livecheck-home.mjs`). What a person adds
  to one of the run's sessions while it goes on (in its bb, or with
  `claude --resume` or `codex resume`) goes with it: an accepted limit.
- The bb-app caches of old bb versions go too: a run removes
  `~/.cache/bb-plugin-i18n/bb-app-<x.y.z>` (some 240 MB each) only when it
  is an install of that version and nothing more, no worktree of the
  repository is on that version (`dict/source/meta.json`), the run does not
  check it, no process uses it, no lock of its version is there, and
  nothing marked or changed it for 7 days. Without git, or when the
  processes cannot be listed, all stay, and `toolchain-*` always does. A
  file put deep inside such a cache goes with it: an accepted limit.
  `--bb-version` and `meta.json` must name an x.y.z version before the check
  or `livecheck:docker` makes a path or an image tag of it.
- `npm run livecheck:smoke` plants agent sessions for its `screen` run in a
  Claude Code, a Codex and a cache directory of its own: the run must leave
  them all as they were; then the planted run ends as the check ends one,
  with `--keep` (nothing goes) and normally (its two sessions go, a
  person's session in the same demo repository, a guardian's rollout, an
  earlier run's sessions and an old bb-app cache stay).

## 0.12.136 (bb 0.52.0)

- Third-party plugins' descriptions read as their authors wrote them, in
  every language (#391). ru, de and zh-CN held 19 such descriptions, and
  the six other languages three of them (Advisor, Chime, Needs
  Attention): 81 entries in all, every copy (ru held six twice,
  CLIProxyAPI's among them). Four are older wordings the catalog has
  since rewritten (Handoff, Ayu, Usage Tracker, Worktree Setup): they go
  stale with each release of the plugin. A third
  party's copy of bb's GitHub plugin's description is one of bb's strings
  and stays translated, as does this plugin's own description.
- A description that a language still reads in part stays as written:
  bb-community's authentik-login, "Sign in to bb with your authentik
  account.", read «Войти в bb with your authentik account.» by bb's
  template "Sign in to {name}". The server finds such descriptions in bb's
  catalog, as it finds the plugin names, and sends them with the names
  (`pluginNames`, cached like them); the window keeps a whole text or hint
  that is one of them as written, where a template or the entry of the
  text without its trailing mark would read it, however short. None that
  is one of bb's strings is sent: a plugin described as "Sign in to Codex"
  leaves bb's own button translated. bb's markup does not tell a third
  party's card from one of bb's plugins; the catalog does. `bb i18n
  translate` says so ("plugin description:").
- The live check reads the third-party descriptions from its bb's catalog
  and does not count them, as it does a plugin's overview, and reports a
  dictionary entry for one as a problem. The glossaries and
  docs/RELEASE.md say so; `src/third-party-descriptions.test.ts` keeps the
  dropped ones out.

## 0.12.135 (bb 0.52.0)

- Checked on native bb for Windows (#482): a new workflow, `Windows`,
  runs `tools/windows-check.mjs` on a Windows Server 2025 runner. It starts
  a throwaway bb of `bb-app` from npm, installs the plugin from git at the
  commit (bb clones it, downloads its build toolchain and builds it on
  Windows) and checks that it runs and that `bb i18n` answers. With
  `--update-range` it updates the running plugin to a newer release; with
  `--values` it reads the paths, the project's folder, the folder's and
  the machine's names, shells and shortcuts on the screens that show them,
  in a language and in English (`tools/windows-check-values.mjs`), with a
  project in a folder named by bb's words (`…\Settings\General\Notes`);
  the English screens must show the project's folder, its name and the
  machine's name; with `--screens` it
  runs `tools/livecheck.mjs --base` on that bb. Every pull request gets a
  short run in Japanese (about five minutes, not a required check); by
  hand, the update and every route in six languages on Windows and on
  Linux, compared by `tools/windows-check-compare.mjs`. Result: the
  install and the update work, every path reads whole, the coverage of the
  25 default routes is Linux's to within 0.1 point, and with Windows' fonts
  only the Korean description below was clipped.
- Korean: the Tasks plugin's catalog description is shorter ("BB에서
  작업을 계획·추적하고 에이전트에게 맡기며, 컨텍스트를 작업 스레드와
  연결합니다."): with Windows' Korean font it took a third line of the
  card where bb's English takes two (#482).
- The live check scores the plugin catalog once its shelves are there
  (the heading "BB Official" of bb's own plugins), not its placeholders:
  a Windows runner got the catalog later than the screen settled (#482).

## 0.12.134 (bb 0.52.0)

- No template reads a fragment of `dict/exclude.json`, as no exact entry
  does (#478). A fragment that happened to fit a template read half
  translated beside the English rest of its line: ru's `On {name}` turned
  the pairing screen's lead "On the server machine run " into «На the
  server machine run» before #477 gave that line a row. Of the 168
  fragments, this one was the only one a template read, in every language,
  and its line keeps its row, so no line that read whole changes. The
  build ships the fragments to the engine (`EXCLUDED_FRAGMENTS`), and
  `src/excluded-fragments.test.ts` checks every fragment in every
  language: no template and no entry reads it, alone on the page too.
- A plugin update that bb blocks reads in one language (#479): bb's reason
  ("Requires bb >=0.53.0, running bb is 0.52.0.", the plugin SDK's, an
  invalid `engines.bb` or `engines.bbPluginSdk`, or "<version> isn’t
  compatible with this bb." without one) + the installed version + bb's
  " remains installed. Keep using it and check again when a compatible
  plugin version is available.", a fragment of `dict/exclude.json`. A row
  per reason reads the paragraph, the versions as written; a reason no row
  knows leaves it English whole. The reasons are the server's
  (`evaluateCompatibility`), so neither the snapshot nor the gate test saw
  them. Templates read the same reasons on the range upgrade's line
  ("<reason> <version> remains installed.", one text), which read half
  translated beside bb's translated line about the release. No template
  reads a reason alone: it would read in the paragraph where the row does
  not (a range with a space at its edge), so the other reasons under
  "Other requirements" stay English, each a line of its own.
  `src/blocked-update.test.ts` reads
  them on bb 0.52.0's markup in all nine languages.
- Several commands' titles under Settings → Keyboard shortcuts read in the
  language (#480). bb joins the commands a shortcut conflicts with into
  one text node ("Also used by " + "Open settings, New thread" + ". Context
  determines which command runs.", and the same in "Shortcut already used
  by …" and "Default shortcut left unbound: also used by …"), which no
  entry had, so it stayed English in a translated line. Between bb's
  words of those lines only (`src/command-titles.ts`), the text is read
  title by title, each by its own exact entry, joined as the language
  writes a list («Также используется: Открыть настройки, Новый тред.»,
  «次でも使用： 設定を開く、新しいスレッド。»); a title without an entry,
  a third-party plugin's command, stays as written, also one a template
  would read or one that holds ", " (a piece that goes on in lowercase
  belongs to the title before it); the command a new shortcut would go to
  is one title, never split. The same class: "Default shortcut left unbound: also used
  by" had no zh-CN entry and read half English there; ru, uk, de, es,
  pt-BR and zh-TW end it in a colon before the titles now («Сочетание по
  умолчанию не назначено, оно уже используется: Открыть настройки.»), and
  ja, zh-CN and zh-TW write its full stop full-width (a context entry for
  "."). `src/command-titles.test.ts` reads the lines on bb 0.52.0's markup
  in all nine languages.

## 0.12.133 (bb 0.52.0)

- Sentences that bb splits around a value read in one language (#474). The
  piece before the value had an exact entry and the piece after it was a
  fragment of `dict/exclude.json`, so they read half translated
  («Продолжить использовать 1.2.0 and check again …»). A row in every
  language now takes each line, the value (a name, a version, a command, a
  count, a host) as a fixed slot that stays as written: the issue's lines
  (the first run's sign-in in the terminal and on the sign-in page's host, a
  plugin update that waits, a failed activation, push notifications' hint,
  New project's existing folder and cloning, Settings → Machines' move of
  the server and its address hint, Storage & retention's disk space, the
  application link dialog, a project's GitHub token, the Tasks plugin's
  attachments that did not upload and its Active tab) and the rest of the
  class: the pairing screen's `bb access pair` line, the Browser settings'
  CLI line, the marketplace source's hint, a plugin's marketplace (both
  variants), the update dialog's title, a plugin's viewer files, a thread's
  model fallback, context window ("12k / 200k tokens", bb's compact
  counts) and plugin form fallback, a browser tab an agent controls, the
  queue's count from bb, New project's setup title and machine picker
  ("last seen <time>"), Automations' timeout, Codex's hidden arguments,
  Tasks' Manage tab, agent threads and a missing task, MCP connections'
  heading for screen readers, the composer's worktree chip with bb's
  "default" ("Branch from:" / "Reuse:" + "default"). A browser tab the
  Browser Automation plugin controls names the plugin as everywhere else
  («Автоматизация браузера управляет»), short since bb truncates the line
  on a phone. ru, uk and ko write the sizes as their
  templates do («256 КБ свободно из 1 ТБ», «256KB 사용 가능 / 1TB»), ko
  without a compromise particle after a value. Where the value is bb's own
  label (a command's title under Settings → Keyboard shortcuts) or bb's
  words in a link (the first run's "your browser"), a row would keep it
  English, so context entries translate the pieces around it, as for #469
  (several titles are one text node and stay English, #480); "in",
  "your browser", ", then paste the code it shows you.", ". Context
  determines which command runs." and ". Replace it with" leave
  `dict/exclude.json` for an empty exact value in every language. ja, ko,
  zh-CN and zh-TW keep the "your browser" line English whole, where the
  link would lead the sentence.
- The whole class is now checked: `npm run strings` writes the lines bb
  splits into pieces to `dict/source/bb-lines.jsonl` (`tools/split-lines.mjs`,
  1282 lines in bb 0.52.0), and `src/split-lines.test.ts` renders each that
  holds a piece left English on purpose, or a fragment without any entry,
  with the real translator in every language and fails on one that reads
  half translated: a new bb release's line of that kind fails it once its
  snapshot is taken. A missing translation of a whole label is left to the
  missing strings' report, and a value bb formats (a time, a size) is
  rendered as "2", so those lines have tests on bb's markup. Lines its markup cannot render as bb
  does are listed there with the reason and the test that reads them on
  bb's markup (`src/split-line-rows.test.ts` for this release's).
- Two lines that bb splits with a link and that stayed English whole read
  whole in every language (#475), by context entries next to each other
  as for #469: Settings → Mobile without a route ("No route is ready yet.
  Set one up in" + the link "Settings → Machines" + ".", «Готового
  маршрута пока нет. Настрой его в разделе Настройки → Машины.») and bb
  account's sign-out whose revocation failed ("Signed out here, but
  getbb.app didn't confirm it revoked this server (" + bb's message + ").
  Remove it from" + the link "your dashboard" + "."), bb's message as
  written. ja, zh-CN and zh-TW end the leads in a full-width colon before
  bb's space and the lines in a full-width 。; their five pieces leave
  `dict/exclude.json` for an empty exact value.
- `npm run dict` takes the texts of these lines for bb's own: the six
  warnings about the lone "." of the "global settings" lines in ja, zh-CN
  and zh-TW (#469) are gone, since bb writes that "." as a JSX child of its
  own.

## 0.12.132 (bb 0.52.0)

- Lines that bb splits with a link or a button read in one language
  (#469). A row cannot translate the control's text (#164), so a context
  entry translates the text after it, or the link's own words, next to
  the text before it, and the words before the control too where the
  language's word order needs it; alone each such text stays English (an
  empty exact value), and the five texts leave `dict/exclude.json`:
  - the skills page's intro, "Trending agent skills from" + the link
    "skills.sh" + ". Install one and every agent you use in bb can run
    it.", in every language (ja words the lead so that the link and the
    tail close the sentence: 注目のエージェントスキル（提供元 skills.sh）。…);
  - Settings → Voice input without a microphone, the button "Check
    microphone access" + "to see available devices." (ru, de, uk, es,
    pt-BR, ko);
  - the iOS card of Settings → Mobile, "Install" + the link "TestFlight" +
    ", then join the bb beta to install the app on your iPhone." (all but
    ja);
  - the pairing screen of an outdated bb app, bb's reason + the link "Get
    the latest app" + "and it signs in for you, or enter a code below."
    (ru, de, uk, es, pt-BR, ko);
  - a project's environment variables under Settings → Projects, "Managed
    in" / "Inherited from" + the link "global settings" + ".", in every
    language (pt-BR contracts the leads with the article, «nos»/«dos»;
    ja, zh-CN and zh-TW end with a full-width 。, the Chinese leads end in
    a full-width colon before bb's space).

  Where the line cannot read whole (bb's space would stand inside a
  Japanese or Chinese sentence, or the tail would follow a Latin name
  without the space ja's typography asks for), the whole line stays
  English, the words before the control next to that tail only. The other
  link-split lines of `dict/exclude.json` already read in one language
  (English whole, or a row); two English-whole lines that could read
  translated are #475, and sentences split by a value (the first run's
  sign-in hint with its host link among them) that read half translated
  are #474.

## 0.12.131 (bb 0.52.0)

- A skill's description in the skills registry, on bb's skills page, stays
  as its author wrote it (#391): it is third-party text, as a plugin's
  overview is (`SKILL_REGISTRY_DESCRIPTION_SELECTOR` of src/translate.ts, a
  protected area for its text and its attributes). bb's own words on the
  card (its button's label, "Fork «<skill>» into a new bb skill", the
  installs and stars, the byline) are translated as before; a registry
  skill's own page shows no summary, and its SKILL.md is kept as Markdown
  already. The live check leaves the descriptions out of its count: on
  `extensions_skills` in ru 31 labels translated as before and 1 English
  string left instead of 22 (bb's intro, #469), so coverage rises by 0.5
  to 0.8 points in every language. The dictionaries' descriptions of
  third-party plugins are not changed here.
- The live check reads a one-piece row's title with bb's tail after it
  ("Read file (13s)", "Provider rate limit reached (error)", "… (3s,
  error)") as the translator writes it (#464): the DOM-free part of the
  translator's `onePieceRowHint` is in src/summary-status.ts
  (`rowHintTail`, `rowHintPieces`, `translateRowHint`), which the
  translator calls and the live check's page runs with the rest of the
  engine. The page reads it in a `title` only, as bb wrote it (a
  provider's message may end in a space), the piece as the translator
  reads it in its row (the row's lead by its context entry, else its exact
  entry, with or without its trailing mark as the translator writes it
  after the value, its spaces squeezed and no longer than the translator
  looks up; only where none of these reads it, a tool's name after bb's
  lead and one space by the entries of `tool-row` where bb shows no
  status, and a warning's, an
  error's or a diagnostic event's row by the entries of `notice-row`),
  the status word by the language's `timeline-row-status` context entry. A row's title the
  plugin wrote so counts as translated, and its English is recorded for
  the popover pass's title tooltips. The translator still reads a
  duration as the row's decoration shows it, bb's milliseconds too.
- The popover pass tells the GitHub plugin's look-alike menus apart
  (#465): in the plugin a trigger's key holds the heading it stands
  beside, else its list's selected tab, so the "Edit" of the assignees and
  the one of the labels, and a row's "⋮" of the issues and the one of the
  pull requests, each open once per layout; a label or a place with the
  key's `|` in it cannot pass for another's. A trigger that shows one
  text, which the plugin wrote over bb's English as the page recorded it
  and which an entry or a context entry of that English reads so
  (`knownText`), is not looked up by that text in the language's
  translations of the skip list, where the same words may be another
  label's: zh-TW's state menus (開啟, its word for "Open" and for "Turn
  on") open now.
  `SKIP_LABEL` still reads its English and its text as shown, a trigger
  with any other text beside it, shown or hidden, is held to the skip list
  as before, and one whose English changed under the same text since it
  was listed is not clicked.
- The settings search hands a chosen hit to bb's field by an `input` event
  of the field's window, not of the realm the module loaded in (#468). No
  change in bb, where the two are one; a tool that runs the module beside
  a page made later (Node.js with jsdom) no longer turns the search off.

## 0.12.130 (bb 0.52.0)

- Shorter words in the work summaries a phone's row cuts (#471), measured
  with bb's Inter (#439 had measured a fallback font, narrower for Latin
  and Cyrillic). The summary's forms only:
  - ru, uk, es, pt-BR: what bb ran is named by its noun alone, as a tally:
    «Команды: {n}», «Инструменты: {n}», «Субагенты: {n}», «Шаги плагина:
    {n}» (was «Выполнено: {n} команда / …»); uk «Команди / Інструменти /
    Субагенти / Кроки плагіна: {n}» (was «Виконано:»); es «Comandos /
    Herramientas / Subagentes / Pasos de plugin: {n}» (was «Ejecutado: {n}
    comando», «{n} herramienta usada»); pt-BR «Comandos / Ferramentas /
    Subagentes / Etapas de plugin: {n}» (was «Executou {n} comando»). A
    group's header of one concept reads the same, the noun in bb's verb's
    piece (new rows). «Изменено: 2 файла; выполнено: 1 инструмент» took
    337 px of the row's 326 px, now 263 px. In progress the verb stays
    («Выполняется: 2 команды, 1 субагент»).
  - ru: web research «Изучено в сети» / «Изучает в сети» (was «в
    интернете»); uk «Вивчено в мережі» / «Вивчає в мережі».
  - de: „Geändert: {n} Datei(en)“ and „Wird geändert:“ (was „Bearbeitet“;
    a single file's row keeps „Bearbeitet <Datei>“, and a group's header
    of edited files reads as the template, new rows), web research „{n}
    Anfrage(n)“ (was „Suchanfrage(n)“).
  - Closed two-concept summaries cut where the English fits, weighted by
    how often each is likely seen: ru 39.5 → 13.4 %, uk 30.7 → 11.2 %,
    pt-BR 22.1 → 7.6 %, es 33.6 → 23.8 %, de 25.4 → 20.1 %. None is newly
    cut, a single concept neither. ja has no shorter natural wording; what
    stays cut is in the README's known limitations.
- `tools/measure-summaries.mjs` measures bb's work summaries offline: the
  plugin's engine translates 11,141 of them, Chrome measures them with
  bb's CSS and its fonts served from bb's `/assets/`, and a weighted report
  compares two checkouts.

## 0.12.129 (bb 0.52.0)

- A work summary names the words neighbouring concepts share once (#470):
  where a concept's translation starts with the same words before its
  count as the one before it, it goes on that one's list, «Выполнено: 1
  команда, 1 инструмент» instead of «Выполнено: 1 команда; выполнено: 1
  инструмент», which took 361 px of a phone's row of 326 px on an agent
  thread (now 271 px). A small rule of `workSummaryRules`
  (`WorkSummaryRules.lead`, the words before the count), in every language
  but Korean, whose concepts start with their noun: „Ausgeführt: 2 Befehle,
  1 Subagent“, «Виконано: 1 команда, 1 інструмент», «実行：1件のコマンド、1個の
  ツール», «已运行 1 条命令、1 个工具», «Ejecutando 2 comandos, 1
  herramienta». Only neighbours, and only the same words up to the count;
  in a group's header the first concept's words are bb's verb's piece, so
  the concept after it keeps its own. The live check's coverage of
  summaries reads the joined form too (`summarySources`); its pairing and
  clipped-label check run the engine itself.
- bb's "Ran" in one wording per language, so neighbouring concepts join:
  ru «Выполнено: {n} субагент» (was «Запущено:», as «Выполняется: {n}
  субагент» in progress and the group header's «Выполнено»), uk «Виконано:
  {n} субагент» (was «Запущено:»), es «Ejecutado: {n} comando / subagente
  / paso de plugin» (was «{n} comando ejecutado», as the group header's
  «Ejecutado:»; tools keep «{n} herramienta usada», shorter beside an
  exploration), pt-BR «Executou {n} comando / subagente / ferramenta /
  etapa de plugin» (was «{n} comando executado», «{n} ferramenta usada»;
  as the group header's «Executou» and «Explorou»). The glossaries say so.
- Two-concept summaries whose English concepts share bb's verb ("Ran 2
  commands, ran 1 subagent", "Running 1 command, running 1 tool") that
  fit a phone's row in English but not in the translation, of 376 (counts
  1, 2, 5, 12): de 136 → 0, uk 364 → 22, pt-BR 360 → 24, ru 374 → 62, es
  362 → 92, ja 314 → 190, zh-CN 8 → 0, zh-TW 30 → 0, ko 52 → 52. Measured
  with bb's own fonts: Inter, which bb's CSS loads from `/assets/`, now
  loads in the measurement, so its widths match the live check's to the
  pixel (#439 measured a fallback font).

## 0.12.128 (bb 0.52.0)

- The live check takes one action, on its own throwaway bb only (#453):
  "Copy link" of a thread's menu, once per language at desktop width (the
  context menu of the thread's row, on the home screen after its pass)
  and once on the phone (its long-press menu), on the first agent thread
  or, without agent threads, a placeholder thread, as a step of its own
  outside the popover pass, which still only opens. It clicks only the
  menu's one item with the action's words whose English, as the page
  recorded it before the plugin wrote over it, is "Copy link"
  (`markStepItem`); two such items, or one whose English is another, and
  nothing is clicked (a problem). From that click until the page goes,
  the page's clipboard is the check's (`clipboardStandIn` of
  `tools/livecheck-popovers.mjs`): what bb gives `navigator.clipboard` or
  `document.execCommand("copy")` is recorded, not copied. The toast bb
  shows after it, told by its title ("Thread link copied" or "Failed to
  copy thread link", in either language), is scored inside itself like a
  popover (`thread-menu~toast-copy_link`, of the kind `toast`); then what
  was recorded must be one link of the page's origin with the thread's id
  in its path. No toast, one that says the copy failed or one without a
  label is a problem of the pass. `livecheck:smoke` requires the toast in
  both layouts.
- The live check covers the GitHub plugin (#255): its Issues and Pull
  requests tabs and an issue's page, from a fixture on its own throwaway
  bb, with no account, token or request to GitHub
  (`tools/livecheck-github.mjs`). The check installs the plugin, sets its
  `extraRepos` to the fixture's repository `livecheck/demo` and syncs; the
  plugin reads GitHub only through `gh`, and the throwaway bb's is the
  check's stand-in: first on its PATH and on the login PATH bb reads from
  `$SHELL -ilc` (the throwaway bb's SHELL runs the user's shell, with the
  stand-in's directory put first in that read's command), with an empty
  `GH_CONFIG_DIR` and no GitHub token variables, for bb's server, the
  check's own `bb` CLI calls and the stand-in alike. Before bb starts, the
  check makes sure of it as bb would see it: SHELL is the shell's
  stand-in, each read of the login PATH through it succeeds from the home
  directory, and on each PATH bb looks `gh` up on the first `gh` is the
  stand-in and answers `--version` and the plugin's sign-in check in the
  plugin's times (5 s, 10 s); otherwise no bb starts (the ports are
  checked again after that, right before bb starts). The stand-in answers
  its own `gh --version` at once, logged nowhere (the plugin keeps the
  first `gh` that does, before `/opt/homebrew/bin/gh` and
  `/usr/local/bin/gh`; where the machine has one of those, which may read
  its account from the system's credential store, the plugin is not set
  up and its screens are not checked, a problem), and the
  plugin's reads of that repository from the fixture, each only in the
  shape bb 0.52 sends it, word for word (open and closed issues, open,
  draft, merged and closed pull requests, labels, assignees, comments, a
  pull request's checks, reviews and files; its times dated back from
  now); it refuses everything else (any method but GET, and on GraphQL's
  endpoint any but POST or GET, a GraphQL document that is not queries
  only, `gh issue close` with its options anywhere, an unknown `--json`
  field, an extra argument) and logs every other call. A sync whose lists did not come from it, or without every item of
  the fixture, leaves the screens out and fails the run; at the end of
  the run every call it refused is a problem, a write as such, but for
  `gh auth token --hostname github.com` and GitHub PR Status's `gh pr
  view [<branch>] --json url`, which bb makes on every run. The stand-in refuses `gh auth token`, so the
  throwaway bb no longer hands the host's GitHub token to its agents'
  environments. The plugin's routes come last; at 1100 px the issues'
  list alone, for the panel's header (the lists' rows are laid out there
  as on the phone, which 390 px measures with less room). A route is the
  plugin's however its address is spelled (bb's redirect of
  `/tools/plugins/…` too, `githubPath`), with the steps of the route it
  opens. From the first of them to the end of the layout, the browser's
  requests to GitHub are answered by the check (an avatar gets a blank
  pixel); bb's plugin catalog keeps its publishers' avatars. The column
  "Updated" counts its short times (`githubListTime`) as translated. The lists' column headers, which run over into the next
  column rather than clip, are measured: one that runs into the next
  header or wraps where bb's English does not is a clipped label in
  child elements (`…-columns`, a new step `columns` of `ROUTE_STEPS`).
  The query field's suggestions, which open on the field's focus, are a
  screen of their own (`plugins_github_github-suggestions`, a new step
  `fields` of `ROUTE_STEPS`: focused, never typed into). The popover pass
  opens the plugin's menus there and picks nothing; of its look-alike
  menus it opens only the first, and none of its state menus in zh-TW
  (#465). `github` on the
  command line asks for them beside other routes. To keep CI's time per
  language within a minute more, two of the fixture's issues are open (a
  row's state menu is a popup each), and a route whose `shows` labels are
  on the screen, in the language's words, once it settled is not settled
  a second time (only one that had to wait for them is).

## 0.12.127 (bb 0.52.0)

- A page in bb with a form or an image named like a member of the
  document (`<form name="createTreeWalker">`, `<img name="body">`, a
  plugin's UI inside bb) no longer stops the translation or misleads it:
  the translator, the window title, its stylesheets, the settings search,
  the settings form and the copy of the untranslated strings' panel
  without the Clipboard API read the document's members from its
  prototypes (#433).
- The plugin reads the members of a node through `src/dom.ts` now, also of
  the elements a selector of bb's markup found (#436): a form whose
  controls are named like one of its members is read as any other, not
  only on the paths #414 converted. A test runs TypeScript's checker over
  the plugin's modules and fails on a new direct read of a value whose
  type may be a form or a document (a property, an index, a destructuring,
  an `in`, a `for…in`, a reflective read; README's Development says what
  it does not see). bb's own pages read as before: compared as #409 did,
  over the whole test suite the page after every step of the translator
  was main's, but for flushes that changed nothing, and #409's benchmark
  in Chrome showed no cost above its noise.

## 0.12.126 (bb 0.52.0)

- The live check counts a text the plugin translates in its place as
  translated, by the plugin's own engine (#452): the page runs
  src/name-hints.ts and src/queued-status.ts and pairs bb's English with
  what the plugin wrote over it by its `translate()` of every place's
  entries ("Install «<plugin>»" on a plugin card's tooltip, "Fork
  «<skill>»", "Open in <editor>", a queued message's notice), and by the
  plugin's own readers where it translates a text part by part (a warning's
  or an error's row, a queued message's countdown and a retry's status,
  now `translateCountdown` and `translateRetryStatus` of
  src/queued-status.ts, which the translator calls too). The translation
  is written forward from bb's English, as the plugin writes it: a name
  as bb wrote it but in the places that show it in the language's words,
  by its exact entry, bb's label in a card, a tab or a sortable row also
  by a template (`SHOWN_NAME_PLACES`, `SHOWN_LABEL_PLACES` of
  src/name-hints.ts, a table row with `shown`), never by a context entry,
  and a label as written or piece by piece as the plugin translates it
  there. A text the page saw the plugin write so counts as
  translated, a title tooltip too, and its English is recorded for the
  clipped-label check. Not read yet: a row's title with bb's status after
  it (#464).
  The hand-kept list of the queue's places is gone. The modules inlined in
  the page leave out their comments.
- bb's English of a cut label is measured on its twin in a copy of the
  page's part around it, never in the page's own nodes (#356): the old
  swap made the plugin forget those nodes, and a restored translation
  that is itself an English key of bb's was translated again (es «Todo»
  became «Pendiente»). In the copy every text the plugin translated is
  bb's English, so a cut piece of a line is measured with its translated
  siblings in English too (#383, a timeline group's verb beside the
  rest), with the row pieces the plugin empties or writes as a value
  alone (ru " selected", ja "files in src"; recorded for the copy only,
  beside a translation of the same write);
  an agent's words are no label of bb's in either layout. Labels and
  placeholders share one copy per root. A label in the top layer has no
  copy, and its cut translation counts. The copy loads nothing the page
  did not (#367): Chrome reuses an image the page loaded, even a no-store
  one, and of an image or a frame in content the page skips
  (`content-visibility`, out of sight) the copy reads nothing; bb 0.52's
  CSS has no rule that sees the copy.
- Shorter where the live check now sees them cut at 390 px (#459): the
  «Early access» tag after a plugin's name in Settings' list (de „Beta“,
  ru «Бета», as uk has it; the plugin's full name keeps „Vorabzugang“ and
  «Бета-доступ»), and the skills registry card's byline 「提供 {name}」
  (ja, was 「提供元：{name}」).
- Shorter title of the updates sheet ("1 update available", the phone's
  drawer at 390 px, found by the run with agent threads, where the host
  has a CLI update): ru «Есть 1 обновление», uk «Є 1 оновлення» and their
  plural templates.
- CI's gate fails on a clipped label in the popover pass too (`--fail-on-popovers`
  of tools/livecheck-gate.mjs in the job `livecheck`): 0 in all nine languages
  and both layouts since #456, #461 and this change.

## 0.12.125 (bb 0.52.0)

- A changed file's tooltip in a thread's changed files (the Git plugin's
  section of its info panel, "Modified · README.md") reads bb's state in
  the language's words, the path whole and as written (#457, the place
  `changed-file`, all nine languages). A commit's row, whose tooltip is
  its subject, stays as written. Russian: the state's icon says
  «Изменён», «Добавлен» now, as «Удалён» and «Переименован» do.
- The buttons under a message ("Copy message", "Edit message", "Add to
  chat", "Message actions") and the tooltips over them are translated
  (#460). The message's column kept every hint inside it English, so the
  copy button's tooltip, which reads as its button, stayed English; the
  message's words and the metadata beside the buttons still stay as
  written.

## 0.12.124 (bb 0.52.0)

- What the live check's popover pass found English (#451), in all nine
  languages:
  - The example briefs of the "New plugin" and "New automation" menus
    are translated (bb builds the prompt from its own English apart, so
    what the agent is sent does not change). They were in
    `dict/source/not-ui.json`; the extractor now files a list's `brief`
    that a menu shows as its items' `description` as `description` too,
    and a test fails when `not-ui.json` holds a description only an app
    shows. "New plugin options" reads «Параметры нового плагина» in
    Russian.
  - bb's own server access providers in Settings → Machines → "Add a
    route" ("Local network", "Use your own domain or network address.",
    the local network's description), the availabilities a route's row
    shows ("Set a server URL reachable by machines", bb connect's "Turn on
    remote access with bb connect on") and an environment's in the
    composer's picker ("This project checkout has no usable git
    branch."): the extractor reads them from bb's server now, and a test
    requires each in every language.
  - A timeline row's `title` says what the row shows ("Ran git status",
    "Searched for Hello in README.md", "Waiting for permission to use
    <tool>", "Waiting for answer <question>", bb's duration after them in
    the language's parentheses), an agent's command, tool, question or
    path as written; a path bb shows by its file's name stays whole there.
    Before, a row with an agent's words kept its `title` English whole.
    A `title` with a status or a badge after the pieces keeps its own
    reading.
  - The tooltip of a thread header's open-in button ("Open in TextMate",
    the place `open-in`), the title of the drawer a menu opens in on a
    phone ("Workflows actions", "<machine> actions": as the menu's
    button says it) and the time at the end of a phone's recent thread
    line ("<project> · <branch> · 11m ago"; the names as written).

## 0.12.123 (bb 0.52.0)

- The live check has a popover pass (#132, `tools/livecheck-popovers.mjs`):
  on every screen, at desktop width and on the phone (its drawer
  included), it opens the menus, selects, popovers and pickers by their
  triggers' role and `aria-haspopup`, and at desktop width the context
  menus (a right click on what React gives an `onContextMenu`: a thread's
  row, the sidebar footer's items), their submenus one level deep, the
  tooltips (a hover) and the title tooltips (read as the browser shows
  them). Each popup is scored inside itself alone and closed with
  Escape, twice at most. It only opens: no item is ever clicked, nor a
  trigger twice, and a trigger stays closed when it is disabled, a link, a
  form's submit or reset button (`form="…"` too), a toggle
  (`aria-pressed`), an item of an open menu, a text field, or its label
  says it acts (a skip list on bb's English, which the check keeps for
  every label the plugin writes over, on what `aria-labelledby` names and
  on a long text whole, and on the language's translations: delete, send,
  sign in, install, turn on, maximize, leave bb, …), when it acts on a
  click by itself (a label, a summary, a native select, a switch, a
  checkbox, a tab) and when it sits inside another control. The pointer
  goes onto a trigger first, at the point the click is to land, for 450 ms
  (longer than bb's hover delays); a popup the hover opens is scored
  without a click, a trigger with a hover handler is only hovered, and a
  trigger that then changed, falls under the skip list or has something
  else at that point is left alone, else the button goes down and up
  there. Each trigger is opened once per layout (bb's frame and every
  row's "More" once), at most 12 triggers per screen and 150 popups per
  layout, submenus (two per menu) and tooltips included (`--popovers
  sample`: 4 and 40; `--popovers off`, also through `livecheck:docker`). A
  popup that does not close, a trigger that leaves the page or a screen
  left covered is a problem of the pass, named without labels that may be
  names; the route is opened again in a fresh page, as is a route that is a
  fragment of the page open before. The pass is
  reported apart from the screens (`popovers` of report.json, a section of
  report.md, screenshots in `<language>/popovers/` only where there is
  something to report), without names: a popover is named by its
  trigger's label only where that is one of bb's strings, a text left is
  listed as bb's string or its template, else as "none of bb's strings",
  and a clipped label by its text only where that is a translation of the
  dictionary. The coverage of the screens and the gate are as before. The pull request comment shows it against
  main's baseline, which keeps its numbers from now on;
  `--fail-on-popovers` of the gate makes its clipped labels fail. CI runs
  the full pass, about a minute and a half per language.
- The plugin's own collection of untranslated strings runs on the live
  check's throwaway bb during the whole walk (#133), the popover pass and
  the dialogs included: `collected` of report.json and a section of
  report.md per language. main's baseline keeps the languages whose
  collection was read, and the pull request comment lists the strings
  main's baseline does not have, the gaps a new bb release or screen
  brings, by name; a language main has no collection of is named, not
  compared, one this run could not read is a warning, and a list cut at
  500 strings here or on main is said to be. Informational only; a part of
  the baseline the gate cannot read is left out, and a popover pass of
  another mode than main's is not compared (a merge of mixed modes says
  so).
- The live check's smoke has a fifth scenario, `popovers`: stand-in pages
  whose menus the sample must open exactly once each, in order, within its
  limit (the stand-in records what opens), whose tooltip, title and a
  link's context menu it must score at desktop width, whose skip-list
  trigger, link, submit and reset buttons, button of a form elsewhere,
  toggle and menu items must never act (none of them may reach the
  stand-in), and whose stubborn menus must end as problems of the pass,
  not of the run.

## 0.12.122 (bb 0.52.0)

- Every description of the plugin catalog fits its card's two lines
  where bb's English does (#448), also on cards the live check's screens
  never show: 32 descriptions are shorter in Russian, German, Ukrainian,
  Spanish, Brazilian Portuguese and Japanese, in the glossaries' words.
  The live check now measures each of bb's catalog descriptions on the
  Plugins page, in a hidden copy of a card's description at every card
  width the page shows (297 and 334 px on desktop, 332 px on a phone),
  and lists one cut there as a label clipped in child elements
  (`<route>-descriptions`), which fails CI's gate; a new bb release shows
  its long descriptions without a screen for each card.
- Tests: every test file that starts Google Chrome starts it with one
  helper, `vitest.chrome.ts` (#454): 30 s for a try, one more try with a
  fresh Chrome, and a hook or case timeout with room for both. No global
  timeout.

## 0.12.121 (bb 0.52.0)

- The plugin catalog's descriptions fit their card's two lines (#442):
  the ones the live check found cut in child elements on the Plugins
  page (bb's `line-clamp-2` at 297 and 334 px on desktop, 332 px on a
  phone) are shorter in Russian, German, Ukrainian, Spanish, Brazilian
  Portuguese and Japanese, in the glossaries' words; each fits wherever
  bb's English fits. Account Pooler's reason for "Needs configuration"
  ("Add and enable a Claude or Codex account with `bb pool account
  add`.", its server's `status.needsConfiguration`, which the snapshot
  of bb's strings does not read) gets an entry by hand in all nine
  languages, short enough for the card. CI's live check now fails on a
  label clipped in child elements (`--fail-on-nested`).
- Window titles of bb 0.52's skills panel (#444):
  `/plugins/bb--skills/library` (where `/skills` and `/extensions/skills`
  lead), its registry, "My skills" and a skill's page get the titles
  bb 0.51's `/skills` entries had, in every language. German, Spanish and
  Brazilian Portuguese keep a plugin page's title as it is where
  "Plugins" reads the same ("Workflows · Plugins"), German a skill's
  page's too; such an entry says so in its note.
- The live check does not score the name of a usage location (#443): a
  machine's or a usage source's ("Account Pooler") in the usage panel's
  picker, Settings → Usage's and their menus, where bb's label of the
  picker ("Usage machine: <name>", "Usage source", in English or the
  language's words) says it is one, as the plugin keeps it.
- Tasks (#445): the buttons that remove a task's file or image and a
  staged upload ("Remove <file>") read in their places, told by the name
  the row, tile or chip shows; the hint "<file> · <size>" of a comment's
  file and a task's image reads the name as written and the size in the
  words of the language's "{n} KB" and "{n} MB" (a new place,
  `attachment-size`). A file under a kilobyte keeps its hint English, as
  bb's "12 B" stays.

## 0.12.120 (bb 0.52.0)

- A row bb changes off the page and puts back behind a custom element
  that removes itself, or the element around it, when the plugin writes
  its hint reads as a first render (#251): the plugin's walk through what
  bb put back ends at that element, so the element it was taken out of is
  read again in the next update, as one bb moved in (not the rest of the
  walk further out: README → Known limitations). Only a write in a walk
  that sets off code of someone else's that takes the written element off
  the page does anything new; bb 0.52 renders no such element.
- The rows engine's other gaps on synthetic pages stay, by decision
  (#311, #317, #252): no row of the shipped dictionaries reaches them on
  bb 0.52's screens, or they cost microseconds there. README → Known
  limitations says what they are; each issue's repro is a test that runs
  with `ROWS_KNOWN_LIMITS=1`.

## 0.12.119 (bb 0.52.0)

- The live check's throwaway bb gets bb's plugin build toolchain before it
  starts (#425): esbuild and Tailwind at the versions that bb-app pins,
  read from its server bundle, installed as bb installs them and with
  bb's marker, so bb's own check takes them and `bb plugin install`
  downloads nothing during the run (twice on 2026-12-23 CI's smoke failed
  there on `EAI_AGAIN registry.npmjs.org`). The toolchain is kept per set
  of versions next to the bb-app of the cache, in the Actions cache in CI
  (`.github/actions/bb-toolchain`) and in the Docker image, installed with
  a time limit per try, three tries and six minutes for all of them
  (seven in CI's action; npm
  retries no failed DNS lookup; a try that runs out of time loses its
  whole process group), and checked before each use as bb checks it (its
  marker with this bb's pins, each package at its version) and for what
  bb does not check: each package lies in the toolchain itself and loads
  with its native binary, esbuild's binary runs (#347). The copy in the
  data directory is checked again where bb reads it and taken away when
  it fails; a cached toolchain that fails is installed again under a
  lock of its own. It is put only beside the code it was checked against
  (a fingerprint of how bb names and accepts the directory, the pinned
  versions left out, every string and the packages' names kept): a bb
  whose code reads otherwise downloads its own as before, and the log and
  report.json (`toolchain`, with a code for why) say why. When CI's
  install fails, `LIVECHECK_TOOLCHAIN_SEED=off` keeps the run from trying
  again. The image's other npm
  downloads (bb-app, the plugin's dependencies) get three tries too, and
  the smoke's `screen` run fails when bb or the check downloaded the
  toolchain, unless the seed does not apply to that bb. The ports are
  probed again right before bb starts, after the toolchain, and a run that
  ends on a signal calls the toolchain's preparation off and starts no
  bb.
- The live check measures labels whose words sit in child elements (#72):
  the element that cuts them has no translation of its own, and the child
  that holds the words does not overflow (a plugin card's description
  `<p class="line-clamp-2"><span>…</span></p>`, a `truncate` button
  around a `<span>`). Such an element is measured with bb's English back
  in its label's texts where it holds at most three (a container that
  clips a list is no label), deepest first. They are listed apart
  (`clippedNested` in report.json, "clipped labels in child elements" in
  report.md, a note of the pull request comment); the CI gate does not
  count them yet (`--fail-on-nested` of tools/livecheck-gate.mjs will,
  once #442 shortened them). Only the texts the counts count make up such
  a label (shown, not an agent's); an element is not measured where all
  its translations lie in elements inside it measured before.
- The live check reads the window title of each route's screen (#110):
  the page records every title it gets with its address, and a title is
  translated where it is the plugin's translation of bb's title right
  before it, by the language's title entries compiled as the plugin
  compiles them (tested against src/engine.ts `titlesFor` on every
  screen's title in every language), or bb's title an entry keeps as it
  is. Otherwise it is left English, with whether an entry covers it at
  that address: a renamed title or a moved screen shows up in report.md
  ("window titles left English", once per title and why) instead of in a
  survey by hand; the title and the address are read as the window has
  them at the check. Counted
  apart from the labels (`titles` of each layout in report.json, a column
  in report.md, a note of the pull request comment), so the coverage of
  the labels stays comparable. A thread's title, a name a person gave, is
  not counted; on the screen of a thread the check knows, a title that is
  not the thread's own is a problem (#106).
- The live check opens the sidebar's usage panel (#206, bb 0.52's
  `provider-usage` in the main sidebar's footer): on the home screen at
  desktop widths (`home-usage`) and in the phone's drawer
  (`drawer-usage`), each scored inside the panel only and closed again.
  The throwaway bb signs in to no provider and stores no key: without
  provider logins (CI) the panel shows its own labels and the source bb
  picks, Account Pooler's empty state; with the agent threads' logins the
  check picks this machine in the panel's source menu, and its providers'
  accounts must show: their windows where a provider reports them, else
  bb's word why not (a provider signed in with an API key reads no plan
  usage). The windows' short names and the time left ("5 Std.",
  "2 Std. 33 Min.") are counted as translated, and measured for clipping,
  in their spans of a window's button only. An account's name and plan
  are not scored, as before, and every screenshot of the run now masks
  the names of a provider's accounts. Two new screens: the coverage of a
  language moves with them.

## 0.12.118 (bb 0.52.0)

- A file's or an attachment's name is never translated, also where a file
  is named like one of bb's labels ("Settings", "Machine"; #440). bb 0.52
  shows a person's file names outside any protected area in: the Tasks
  app (a comment's image, its caption, the caption's and the button's
  `title`, the image's `alt`; a comment's and a task's files and images;
  the app's image viewer; a staged upload's chip), a message's
  attachments outside its column (a message from another thread or an
  automation), the media viewer (its title and its image or video, where
  they name an attachment, an image of the agent's Markdown, a file
  preview's or a diff's file) and a file preview's image (`alt`, the
  path) and video (`title`). bb's words beside them stay translated: the
  size, "Close", the viewer's titles, "Expanded image", "Viewed image:
  <file>", a plugin's screenshots.
- GitHub PR Status's chip in the composer's banner and in the pull
  request's row of a thread's card reads the pull request's state after
  its number in every language, bb's " · " kept ("PR #12 · Черновик", "PR
  #12 · Entwurf", "PR #12 · 下書き"; #434): a text of its own, " · Draft",
  " · Merged" or " · Closed", read by the state's word
  (pull-request-labels.ts, kind `chip`).
- Settings → Updates: the screen-reader label of an action's button, bb's
  state and the action ("Failed · Retry Codex on Studio", "Update
  available · Update Tasks to 1.2.0", "Failed · Retry the download"), is
  read piece by piece in every language (#437, update-hints.ts): the state
  by its entry, the action by its exact entry or by an entry of the new
  place `update-action` (six actions of a machine's row and a plugin's,
  "Retry {name} on {name2}", "Update {name} to {name2}", …, the version a
  release or a branch's commit), the names as written, each action only
  in its row. `bb i18n translate` explains such a label. `Retry {} on {}`
  leaves `dict/source/templates-excluded.json`.
- A timeline row whose lead bb changes in place ("Ran" into "Status") has
  the pieces after it read again as on a first render (#249): a piece
  that stops being an agent's words is translated, alone or in its row
  ("Waiting for approval" + "to run" + a command), and so is the row's
  `title`. The known limitation is gone.
- A link bb turns into a mention (`data-prompt-mention`) or back has the
  rows around it read again (#248): "Sent to" + a link that becomes a
  mention reads as the row, the recipient as written, and the other way
  round; the link's text is read again too.

## 0.12.117 (bb 0.52.0)

- The last labels around one free value, read in their places only (#375,
  part 3), in all nine languages. Core screens: Tasks' row buttons
  ("Delete folder <folder>", "Edit label <label>", "Edit preset <preset>",
  "Detach <thread>", "Retry upload of <file>", "Open <key>: <title>",
  "Open <key> in Tasks", …), Settings → Providers' menu ("Actions for
  <provider>"), a project variable's override button and value field, a
  project's "Set up on <machine>", the add-machine dialog's "Add <route>"
  and "Copy <address>", the sidebar's "Settings (<shortcut>)", the Plugins
  page ("View all <shelf>", "<plugin> screenshots" in the carousel and the
  lightbox, a plugin page's "Update <plugin> to <version>"), Settings →
  Updates' "<provider> failed" (and its count), an automation's next run
  in a thread's info panel, the toasts of a sidebar slot's crashed plugin
  and of bb's failed update, the composer's reason a send is blocked
  ("Configure <provider>", its hint and its tooltip, told by the
  environment picker), a diff's file header (Git's "Viewed <file>",
  GitHub's "Expand <path> diff"), the sidebar's plugin warning ("<plugin>
  is not running: <detail>"), the thread list's "In project <project>", a
  list's folded search ("Search: <query>"), a phone's recent thread
  ("Open <title> — <status>"), Settings → File openers ("<extensions>
  files"). Rarer plugins: the MCP gateway's switches, sign-in heading and
  approval card, bb harness's sign-ins, the checkout picker's "Use
  <branch>", the PDF viewer's status, the ACP registry's command, storage
  retention's development instances, bb connect's shared ports.
- The table can read a tooltip in the place of its trigger, values of a
  count, a release of bb and a time without the year, and a shelf's own
  label in the language's words; a hint or an open tooltip is read again
  when the words that tell its place change; a label two shapes of a row
  read stays English.
- English on purpose, with reasons in `dict/source/templates-excluded.json`:
  toasts with no words of bb's beside them, the MCP gateway's import card
  and project lists, and the rarest plugins' labels. Settings → Updates'
  hints of a state and its action wait for #437.

## 0.12.116 (bb 0.52.0)

- A work summary of two concepts fits a phone's timeline row (#396). bb
  0.52's two- and three-concept summaries of common work (exploring,
  editing, creating, commands, tools, web research), measured at 390 px
  (15 px text, 326 px of room) in all nine languages: where the English
  fits and the translation did not, shorter concept words.
  - ja: done work as a bare noun before ：, without しました: 「探索：1個の
    ファイル、実行：1個のツール」 (287 px; it was 406 px). 中 still marks work
    in progress; a single step's row keeps its sentence. A group's header
    that starts with other done work reads the same (rows: 実行： + 2件の
    コマンド、…, not the bare 実行しました, 編集済み, 確認済み).
  - ru: «Изучено» / «Изучает» for exploration (not «Исследовано» /
    «Исследует»), web research «Изучено в интернете: 2 запроса».
  - uk: «Вивчено» / «Вивчає», «Вивчено в інтернеті: 2 запити».
  - es, pt-BR: «{n} herramienta(s) usada(s)», «{n} ferramenta(s)
    usada(s)», web research «consulta» alone.
  - de, ko, zh-CN and zh-TW: no change. ko, zh-CN and zh-TW fit every
    two-concept summary of these kinds that fits in English; de all but an
    exploration with a search beside another concept (up to 38 px over).
  - Still cut where the English fits, of 84 two-concept summaries of the
    common kinds (counts 1, 3, 12): ja 24 (it was 84), ru 32 (48), es 28
    (38), uk 22 (30), pt-BR 18 (26), de 14. Most hold an exploration with
    a search (“Explored 3 files, 1 search, ran 3 commands”); ru keeps 14
    with tools («выполнено: 12 инструментов»), the glossary's word. Three
    concepts nearly fill the row in English and are cut in every language
    but Korean. The row's hint shows the whole summary.
- The Docs plugin's name inside a sentence is the glossary's translated
  name in the language's quotes, as #369's capability entry has it (#388):
  "Open in Docs", "Add this file to a Docs vault before uploading images",
  "Invalid Docs link…". ru, de, zh-CN, ja and zh-TW said the Latin Docs
  (also the older "Install Docs", "Open Docs details"); es, pt-BR and ko
  said the name without quotes, uk's "Invalid Docs link" no name.
  "Invalid Docs link" is the error of the plugin's `::docs{…}` message
  directive: the plugin's link, not a `docs:` address.
- bb connect's line after a rejected pairing ("getbb.app rejected the new
  pairing." + the link "Get a new code" + " and try again.") no longer
  mixes languages (#330). In ru, uk, de, es and pt-BR a context entry next
  to the lead translates the tail, going on from the link's infinitive
  («… Получить новый код и попробовать снова.»); in ja, ko, zh-CN and
  zh-TW, where bb's space before the tail would stand inside the
  sentence, the line stays English whole. " and try again." leaves
  `dict/exclude.json` for empty values. The machine-limit line stays
  English whole, as documented in every glossary.

## 0.12.115 (bb 0.52.0)

- The MCP gateway's cards translate the rest of bb's words (#427): the
  remove card's "Also deleted" value ("its stored header (Authorization),
  its sign-in, its switches" in every combination bb writes, the header
  names as written), the line of who asks ("The agent in this thread
  asks.", "A bb mcp-gateway command run in this thread asks."), and the
  warnings about a part of the address that looks like a credential, in
  the add, change and import cards (the masked part and the server's name
  as written). "It says:" before the agent's reason names it the reason
  («Причина:», „Begründung:“), no longer an answer or the server's
  message; the agent's quoted reason stays as written.
- GitHub PR Status's labels that join a pull request's states by commas
  or line breaks are read piece by piece (#404): the status icon's and the
  badge's screen-reader labels ("Pull request #12, open, checks
  failing"), the rows' tooltips ("#12 <title>", "<head> → <base>",
  "Worktree <tag>", the states), the card row's "<title> (Open, Checks
  failing)" and the states in the icon's tooltip. The number, the title,
  the branches and the worktree stay as written. "Open" there is the
  pull request's state («Открыт», „Offen“), no longer the action, also on
  the thread's info row.
- The composer's attachment chips (#343): "Remove <file>" is translated
  with the file's name as written, and the chips keep an attachment's
  name as written where it reads like one of bb's labels ("Settings",
  "README").

## 0.12.114 (bb 0.52.0)

- A form whose controls are named like its members (`<input name="matches">`,
  `name="parentElement"`, `name="id"`: a plugin's form inside bb) no longer
  stops the translator nor turns a climb up the page into a cycle (#414).
  HTMLFormElement's named properties hide the form's own members; the
  translator now reads every node it walks or climbs by through their
  prototypes (`src/dom.ts`): the nodes of a walk, bb's changes, a text's
  parent and grandparent, every loop over parents, children and siblings.
  What such a form holds, and its own hints, are read as in any other
  form; where code of bb's markup is still misled on a page with such a
  form, that node, change or row is left as it is, the error goes to the
  console (`reportError`) and the rest goes on. The translator reads no
  hidden member of such a form: the form would keep the control under
  that name after a rename (its past names), for the page's own code too;
  whether a form hides a member is read from its controls' and images'
  names.
  No measurable cost (Chrome, the catalog's, a timeline's and ten
  timelines' pages, the pages after each run identical to main's).
- The live check's scan reads a screen whose scope is such a form, or a
  page that holds one, as any other (#361): its page side (`scanPage`,
  tools/livecheck-screens.mjs) reads through src/dom.ts too, which the page
  gets inlined (`domSource`), as src/queued-status.ts does.
- `tools/repo-images.mjs` keeps off the bb you work in as the live check
  does (#424): `--base` at 38886 or 38887 is refused (`resolveTarget`, which
  takes `--base` alone now), Chrome is kept off both ports by any request
  (`browserArgs`, `LIVECHECK_BLOCK_PORTS` for a test's stand-in), and so is
  the tool's own process; a route stays on the base (`pageUrl`).

## 0.12.113 (bb 0.52.0)

- The composer's notice of a machine provider that needs configuration
  keeps the provider's name as written in its button "Configure <name>"
  (#428): a provider named like a label of bb's ("Settings") was half
  translated («Настроить Настройки»).
- More labels around one free value, read in their places only (#375,
  part 2), in all nine languages: a plugin's schedule ("Next <date>", only
  where its last run did not fail), the desktop app's cookie import
  ("Checking <browser>…", "Importing from <browser>…", "Import from
  <browser>"), the server's move ("Sending data to <machine>", "Starting
  the server on <machine>…", "Reconnecting to <machine>…", "Opening the
  server at <address>…"), Tasks' prefix field ("Already used by
  <project>."), Settings → Markdown's code block choices ("<languages>
  code blocks", "<plugin id> plugin. <description>"), a plugin's composer
  or thread list that crashed ("<title> crashed", "<title> stopped
  working."; bb's own composer and thread list keep their exact entries)
  and a provider CLI's failed install or update ("<provider> install
  failed", its log's title). A marketplace's line in Settings → Plugin
  marketplaces reads as a row: its count, " plugins ·" (English on every
  screen before) and its last refresh.
- A row of the table may give each value its own kind and name bb's own
  values of its place (`own`); a new kind, an id of one word.
- An environment whose provider is not installed, the phone app's build
  number, the thread list's drag chip of a group, the MCP gateway's probe
  line and the Monaco editor's stylesheet error stay English on purpose.

## 0.12.112 (bb 0.52.0)

- The body of a thread's setup row ("Provisioning thread", "Provisioned
  thread") shows bb's steps in the language's words (#418), read line by
  line: the server's ("Preparing environment", "Preparing Worktree…",
  "Creating Modal Sandbox…", "Environment setup failed", "Provisioned
  thread (15s)"), the host daemon's setup script ("Running
  .bb-env-setup.sh", ".bb-env-setup.sh finished (12s)", also after a
  folder's label), the Worktree plugin's, the Modal plugin's, the project
  checkout's and bb's enrolled machine's. The setup's output, paths,
  branches, commits and bb's durations stay as written.
- The rows of the MCP gateway's cards in a thread are translated (#419):
  their labels ("Where it exists", "Turn on tools"), values ("None, or a
  sign-in if the server asks for one", "Follow the default", "3 keys,
  which you enter next") and the lines under them ("Every thread in this
  project can use it.", "Only the definitions are copied: no keys, and
  nothing runs."), and the audience picker's line. The extractor reads
  them (`cardRow.*`). A connection's address, a free name in a few common
  words ("Project <project>", #375) and the remove card's "Also deleted"
  value (#427) stay as written.
- bb connect's own reasons after "Unavailable —" are translated (#421),
  in the row and its tooltip: a share whose URL is not resolved yet, a
  share of a removed machine (its `bb connect unexpose` command as
  written), a machine without its bb connect credential, a machine
  offline. A wrapped error stays as written.

## 0.12.111 (bb 0.52.0)

- Labels around one free value, read in their places only (#375, part 1):
  one table of place and shape (`LABEL_PLACES` in src/name-hints.ts) and
  one reader for all, the value read from the label by the entry's words
  and kept as written, the place told by bb's own words beside it and read
  again when they come, change or go. In all nine languages: the Plugins
  page's install dialog ("Install <plugin>?" and its button; a plugin bb
  bundles in the glossary's words), the update
  dialog ("Currently <version>", "Failed on <date>.") and a plugin's
  update badge ("Update to <version>", with its tooltip); Settings → AI
  services' "Currently using <service>."; the composer's notice of a
  machine provider that needs configuration ("<provider> needs
  configuration", "<provider> needs setting up.") and the machine picker's
  "Set up on <machine>…"; the Git plugin's "<machine> is paused"; GitHub
  PR Status's "Behind <branch>" and "Conflicts with <branch>". The same
  words anywhere else stay as written, and a name that reads like bb's
  words stays the name ("Machine is paused" of a machine named "Machine").
- bb's build and its commits ahead (a source checkout of bb) and the Modal
  plugin's size preset in the composer stay English on purpose, in a group
  of their own in templates-excluded.json.

## 0.12.110 (bb 0.52.0)

Live check robustness; nothing the plugin ships changed.

- The live check never reaches the bb you work in (#346): ports 38886 and
  38887 are refused for `--port`, its host daemon's next port and `--base`;
  every bb command gets a data directory of the run's own (with `--base`
  an empty `cli/` in its temp directory, and the port after `--base`'s as
  its host daemon's), so the CLI never reads your bb's config or token;
  Chrome is kept off both ports at any address, a redirect's next hop, a
  fetch and a WebSocket included (`--host-resolver-rules`, no proxy); so
  are the bb CLI, which follows a redirect by itself, the throwaway bb, npm
  and the check's own process (`tools/livecheck-netguard.cjs`, preloaded
  into every Node process of a run through `NODE_OPTIONS`); a route that
  leaves the bb's origin is refused, and so are an empty `--base` and the
  ports fetch and browsers refuse to use. The smoke has a `guard` scenario with a stand-in
  port; a Chrome test and a test with bb's CLI cover the guard.
- A dropped connection no longer loses the next screen (#85): after a
  failed navigation the next route opens in a fresh page; where a select's
  reload of its route failed, the route's later steps are reported as not
  checked. The smoke's no-page scenario scores a page right after `/drop`.
- The image of `npm run livecheck:docker` installs CI's pinned
  `fonts-noto-cjk` of Ubuntu 26.04 instead of Debian's older one (#417);
  the version and SHA-256 are read from
  `.github/actions/cjk-font/fonts-noto-cjk.env` by both.
- A setup command that fails puts the last lines of its stderr into the
  report (#347), and a port probe that times out no longer counts as a free
  port (both ports are probed at once, at most 10 s). The smoke's failure at `bb plugin install` on a rootless Docker host
  is bb's toolchain download losing esbuild's platform binary; run again
  (docs/RELEASE.md).

## 0.12.109 (bb 0.52.0)

- A warning "bb answered the agent without you" shows bb's own cause
  after "because …:" in the language's words (#410): 36 causes of the four
  provider plugins (ACP's form and permission reasons, Claude Code's
  invalid tool input and its MCP form answers, Codex's requests it could
  not decode and answers it could not use, Pi's dialog checks), each only
  in the sentence its plugin writes it in. A runtime error's message, a
  wrapped error, Zod's issues and a form validator's errors of a field
  stay as written.
- The Monaco editor's commands in Settings → Keyboard and the quick
  palette are translated (#412): fold recursively, unfold all, recursively
  and at the cursor, sort the selected lines, copy the (relative) path of
  the current file, in the words of a localized VS Code; Brazilian
  Portuguese folds with «dobrar», its fold levels too.
- bb connect's "Revoke all (3)", "since <time>" and a shared port's
  "Unavailable — <reason>" are translated (#413), the count, the time and
  the server's reason as written; bb's "unknown reason" is translated.

## 0.12.108 (bb 0.52.0)

- Every one of bb 0.52.0's label templates is now looked at (#273, tier
  3, the plugin servers and host daemons): the group "Not looked at yet"
  of templates-excluded.json is gone, and `npm test` fails on a template
  that has neither a template in a language nor an exclusion with its
  reason, on an exclusion a template covers and on one bb no longer has
  (`tools/snapshot.test.mjs`; `npm run strings` and `npm run dict` still
  only warn). docs/RELEASE.md says to triage a release's new templates
  before its pull request.
- Templates in all nine languages for what bb shows of them: the Modal
  plugin's steps in a machine's status line ("Preparing the <image> Modal
  image…") and its check of the idle minutes, the Account Pooler's Codex
  sign-in ("Codex authorization failed (HTTP 400). Start again."), bb
  harness's sign-in dialog ("Listening for OpenRouter OAuth callback on
  <url>", a device sign-in that failed without the server's reply), the
  MCP gateway's sign-in and key cards, GitHub PR Status's action toasts
  ("GitHub rate limit: retry after <time>", "gh pr view timed out after
  10000ms"), a thread start the project checkout refuses, Tailscale Funnel's warning, Storage & retention's failed
  cleanup of leftover checkouts, the GitHub plugin's check of its extra
  repositories, bb cloud's HTTP error and the Docs and Git plugins' path
  errors.
- bb harness's row of a file read on a machine ("Reading on Studio",
  "Read on Studio") is read by the `tool-row` name hints around the
  machine's name; the path after it stays as written.
- Exact entries for the values bb puts in the slots: a provider CLI's
  install or update that is no longer offered ("Codex update is no longer
  available on this host.", Claude Code, Codex, Pi, and an ACP agent
  without a command; with its command, a free name first, it stays
  English), the Modal plugin's missing credentials ("Set
  tokenId in the plugin's settings.") and the Account Pooler's Codex
  ID token errors.
- The other 247 tier 3 shapes go to groups with their reason: Claude
  Code's own settings checks in the Claude Agent SDK, the libraries the
  servers bundle, text for an agent, CLI help and hints, logs, the setup
  row's body (#418), text joined with someone else's, and the existing
  groups (#375, outside bb's page, no screen). Filed: #418 (a thread's
  setup steps stay English in the setup row's body), #419 (the MCP
  gateway's card rows are not in the snapshot).

## 0.12.107 (bb 0.52.0)

- CI only: the live check job of each language installs its CJK font
  without apt (#121): `apt-get update` failed a job now and then on the
  runner's package lists (a third-party source that answered 403, a
  fetch that hung until the job's 30 minutes ran out). The package is
  the one apt installed there, fonts-noto-cjk 1:20240730+repack1-1build1
  of Ubuntu 26.04, pinned by its SHA-256, kept in the Actions cache and
  installed with `dpkg -i` (`.github/actions/cjk-font`); only a cache
  miss downloads it, from three mirrors of the Ubuntu archive with a
  time limit per try. `npm ci` and the install of bb-app on a cache miss
  get a time limit per try and three tries (`.github/scripts/retry.sh`);
  the checkout, Node's setup and every step that downloads get a time
  limit of their own, above the worst case of their tries, and a cache
  restore whose download stalls counts as a miss after three minutes.
  Same font and Chrome as before: the coverage and the clipped labels of
  every language stay as on `main`.

## 0.12.106 (bb 0.52.0)

- The translator asks whether a place is a name a person gave once per
  element it walks, no longer for every text and hint again on each of
  their ancestors (#402): a text or a hint the walk reaches knows from the
  walk that none above it is one, and an element the walk knows so that
  holds no hint of bb's or of ours is not looked up at all (other elements
  still are: the look also notes what the project filter's menu shows).
  Knowledge stops at a form, whose controls can hide its properties. Any
  change of the page in the middle of a walk that could change the answer
  makes the walk ask again: a hint written (a custom element may answer
  it), a text turned empty, bb's changes taken in. A text bb changes in
  place, or adds alone, still asks every ancestor, as before. What is kept
  and what is translated stays the same; in Chrome the plugin's first pass
  over the plugin catalog takes a quarter of its time (1.4 s to 0.35 s on
  a busy host).

## 0.12.105 (bb 0.52.0)

- Templates in all nine languages for the labels that the last built-in
  plugin apps of bb 0.52.0 build around a name, a path or a count (#273,
  tier 2, part 4): bb connect's share URL of a port, its "Revoke all (3)
  shared ports on <machine>", the device limit and "· 2 viewing
  remotely"; the side chat's failed send and start; Tailscale's private
  address; the worktree picker's "Give this thread its own worktree of
  <folder>, …"; the Prompt Library's unavailable history and a starred
  prompt's time ("Starred 3m ago", "Used 2d ago"); the PDF viewer's failed
  request; the ACP registry's "The registry could not be reached:
  <error>"; Codex's goal ("12,345 / 50,000 tokens"); the navigation's More
  button with the Tasks panel hidden ("More, Tasks: 3 open tasks").
- The warning in a provider's tab of the usage panel ("Claude Code: an
  account usage window is at least 80% used.") is read by the name hints
  of a new place, `usage-tab`, around the provider's name the tab shows.
- Exact entries for the values bb puts in the slots: the checkout picker's
  reason and guidance while Git is busy ("Checkout blocked by an
  in-progress rebase"), bb connect's install QR codes, the navigation's
  panel menus and split mini-maps ("Docs, open in split"), the skills
  library's filter by type ("Filters: Type: User"), the Monaco editor's
  "Monaco: fold level 1" to "5", the concurrency limit's hint, the test
  notification's notice, the browser lightbox's fallback ("Live view of
  Headless browser"), "Starred just now" and "Used just now".
- The Modal sandbox plugin's "Image", a container image, reads as one in
  its composer picker and its settings in Russian, Ukrainian, German,
  Japanese and Chinese (#407): a context entry with a new condition,
  `plugin`, the part of the page a plugin draws (`data-bb-plugin`).
- A prompt's text and title in the Prompt Library's list, and its title
  at the top of the preview, are kept as written; the meta beside them and
  the hint "Edit title" are translated.
- templates-excluded.json: the last 56 tier 2 shapes leave "Not looked at
  yet", and the 23 of the developer plugins (tier 4) go to a group of
  their own, English on purpose (#160); the group keeps the 275 shapes of
  tier 3. Labels around a free value in a few common words, or led by a
  free name, go to the #375 group; the memory plugin's confirmation and
  agent-annotations' pins in a web page to a new group, text outside bb's
  page.
- Glossaries, README (the `plugin` condition, the `usage-tab` place, the
  Prompt Library, known limitations), tests.

## 0.12.104 (bb 0.52.0)

- A thread's timeline: bb's system message "Delivered <tool> result" is
  one row in all nine languages, the tool's name as written, worded as
  the queue's notice («Доставлен результат Bash», „Ergebnis von Bash
  zugestellt"); in Japanese and Korean bb's words come first, in the row
  and in the queue (配信済み：Bash の結果, 전달됨: Bash 결과). Japanese reads
  "Continued in <path>" as a directory (続行先：), as the queue does, and
  the path stays as written in every language (#403).
- A row's count reads as a template's does (#400): grouped with a
  no-break space, a narrow no-break space, an apostrophe or (where the
  browser's number format groups so) a dot ("1 000", "1’000",
  "1.000.000"), only where no entry takes the row's pieces as before and
  only as bb wrote it, the plural form from the whole count: the Storage
  & retention panel's "1 000 worktrees found" in a Russian browser.
- The bodies of a warning's and an operation's row in a thread's timeline
  are read as an error's is since #385 (#394): bb's own details exactly
  (ACP's stop notices and its turn without a reply, Claude Code's MCP
  sign-in and refusal, bb harness's skipped compaction, why the
  provider's session was replaced, the context clear's detail, a parent
  change's) and bb's sentences around a provider's values by entries that
  read only that body (ACP's stop reason, Codex's MCP sign-in, Claude
  Code's model switch, "bb answered the agent with … because …", bb
  harness's pictures not shown, the environment directory, the folders
  missing on a machine, the watchdog's detail): 20 exact and 19 name hint
  entries per language. The provider's words there stay as written.
  bb's own reasons after the colon of "bb answered the agent …" stay
  English for now (#410), but for ACP's withdrawn question, read whole.
- Ukrainian: "Execution settings changed; …" reads «Налаштування
  виконання змінилися; …» for Claude Code too, as the glossary's
  "settings" (#394 review).

## 0.12.103 (bb 0.52.0)

- Templates in all nine languages for the labels that the automations,
  thread list, MCP gateway, Modal sandbox, bb harness and Account Pooler
  apps of bb 0.52.0 build around a name, a path or a count (#273, tier 2,
  part 3): an automation's error state and failed actions ("Failed to
  pause automation: <error>"), its search ("No automations match
  “nightly”"), a script's working directory and environment variables ("3
  env vars"), the list's pagination ("21–40 of 45"); the MCP gateway's
  "Agents in <project>, and nowhere else.", "Imported 3." and "6 of 120
  tools."; bb harness's error and the sign-out note; the Account Pooler's
  notices of a parent pool ("Claude and Codex requests are sent to the
  pool on <host>. …"); the Modal plugin's fallback names of an image and a
  size preset and their fields ("Image 2 Dockerfile", "Preset 1 CPU").
- Name hints of the places `thread` and `group` for the sidebar's split
  mini-map ("<title> — open in split", "<section> — contains a thread open
  in split"): the `thread` place now also reads the mini-map in a thread's
  row, and a group's mini-map is read again when bb puts the group's name
  back after a rename.
- Exact entries for the values bb puts in the slots: the thread list's
  "More sections", "Hidden projects", … and its row actions' slots ("Row
  action 1: Archive", "Row action 3: Notifications"), bb's own groups with
  a thread open in split, the automations plugin's template buttons, a
  one-shot automation's switch ("Completed automation") and its filter by
  status ("Filters: Status: Active"), bb harness's expired sign-in, the
  Account Pooler's sign-in URLs and routing switches ("Route Claude
  threads"), the MCP gateway's "Agents in this project, and nowhere else."
  and "One project only · off until turned on", the Modal plugin's
  "Default Dockerfile".
- templates-excluded.json: the 77 tier 2 shapes of these apps leave "Not
  looked at yet" (356 shapes of tiers 2–4 left); labels around a free name
  in a few common words, or led by one, go to the #375 group, the MCP
  gateway's import notice to a group of its own, the Account Pooler's
  "Step 1 of 3" to a group of templates with a slot where bb writes a
  number.
- Glossaries, README (known limitations), tests.

## 0.12.102 (bb 0.52.0)

- A queued message's row reads the rest of bb's words in it (#389): a
  system notice's text and its cell's `title` ("<thread> finished",
  "<thread> assigned to you", "Delivered <tool> result", "Continued in
  <path>"), by the new name hints of `queued-notice` in all nine
  languages, the kind told by the notice's icon and the thread's title, the
  tool or the path kept whole as written; bb's notices without a name
  ("3 threads updated", "System Message") by their templates and exact
  entries. The sender's "From" reads a new context entry of the markup
  `queued-sender`, the words of the line's hint "From {name}" (a test keeps
  them alike), and bb's own "Agent" its exact entry. The message and the
  sending thread's mention stay as written.
- A queued message's countdown and bb's words of a retry's status are
  translated in the row and above the queue (#390), by the new name hints
  of `queued-wait`: "in 5m" («через 5 мин»; bound to the wait's countdown,
  no other "in 5m" of bb's reads it), "attempt 2", "retrying at 17:30",
  "resuming at Tomorrow 9:00", "held by <plugin> · <reason>". A retry's
  status is read from its end (`readRetryStatus`): "attempt 2", the time
  before it where it holds a clock and the verb of the retry's kind (the
  row's retry cell tells it); a plugin's hold only after bb restarted,
  where no failed turn's reason comes first. The failed turn's reason,
  the plugin's name, its reason and the time stay as written. Above the
  queue bb's retry icon and the retry's shape tell one; a plugin's hold
  with the same icon stays a label, and one of a retry's shape stays as
  written.
- Statuses of a queued message that were cut beside a sender at its 40%
  width at 390px, where the English fits, are shorter (#399), measured in
  bb's CSS and font at 11px: «После остановки треда», „Versand bei
  Thread-Stopp", «Se enviará al parar el hilo», «Envio ao parar a
  conversa», «Після зупинки треду»; «Esperando el inicio del turno»;
  «bb 업데이트 후 전송»; "Scheduled for <time>" as «Отправка: …», «Envío:
  …», «Envio: …», «Надсилання: …» (a date reads too, «Отправка: 28 дек.
  17:30»), and the retry's times so; the sender's lead and hint in Russian
  and Ukrainian «От: …», «Від: …» (were «Отправитель: …», «Відправник:
  …»), the Ukrainian countdown «за 5 хв». Still cut beside a sender at
  its full width, for native review: «Отправка: 5:30 PM» beside «через 5
  мин» and «Надсилання: 5:30 PM» beside «за 1 год» (an English browser's
  time), and Spanish «Esperando a que studio-mac esté listo» beside a
  sender "Reviewer".
- The live check queues two scheduled messages on a thread of its own and
  checks the queue folded and open, desktop and 390px, in every language
  CI checks (#393, screens `queue` and `queue-open`), and measures each of
  bb's statuses of a waiting message in the first row (`queue-statuses`):
  one cut where the English fits fails the gate like any clipped label.
  The page reads the new places' entries as translations.

## 0.12.101 (bb 0.52.0)

- Tests only: the cases that ran close to vitest's 5 s on a busy host
  (#372) are cheaper or say why they need more. A DOM test costs about
  as much as its page holds (jsdom's selector engine takes milliseconds
  for each element, text and hint), so a test over many independent
  cases now has a case each: the usage panel's hints by reset and kind
  of window and its short names by model, a machine named like each
  template of words and then a name, the rows without "Open" by entry,
  the catalog's install button by state, a skill's badge by form, the notices by caption, the
  Account Pooler's resets, times and token ages, the CSV notes by
  browser, the context entries by language, the work summaries' headers
  by summary, an error's body by row. A page holds what its check
  needs: the plugin names' 600 texts past the name sit under
  `translate="no"` (the translator leaves them out of its translation,
  the names still count them), the composer's virtualized groups show
  the rows bb renders in view, ten project rows instead of 40, and the
  rows test of more elements than a row holds has a page per shape and
  render. The runtime's first batch of untranslated strings comes after
  the translator's 2 s on fake timers. One case keeps its size and gets
  a timeout of its own: bb's cap of 100 CSV columns. The three timeouts
  raised by hand before (30 s, 30 s, 20 s) are gone, and the plugin
  names' file builds its dictionary once at collection instead of once
  per key. README (Development) says how to keep a case small.

## 0.12.100 (bb 0.52.0)

- Templates in all nine languages for the labels that the Docs, Tasks,
  Git, GitHub, GitHub PR Status and composer apps of bb 0.52.0 build
  around a name, a key or a count (#273, tier 2, part 2): the Tasks
  plugin's confirmations ("Delete folder “Roadmap”?", "Delete label
  “bug”?", removing an attachment, detaching a thread), its counts ("3
  agents working", "2 labels", "12 open tasks"), a preset's environment
  ("Worktree · main · default"), a task's pull request chip, an
  attachment over the limit, a comment whose attachments failed, a
  label's and a folder's deletion details, "Sub-task of QA-4…" (a task's
  key only); the Docs plugin's error
  toasts ("Could not delete <path>: <error>"); the Git plugin's tallies
  ("All changes: 3 files, +10 -2", "Changes · 2 worktrees", the changed
  files' summary with a paused machine, "12 more files not shown"),
  "Couldn't refresh: …", "No local changes relative to <branch>." and
  the SVG diff toggle; the GitHub plugin's empty lists, its GitHub CLI
  notices and an issue's state menu; GitHub PR Status's check counts ("·
  3 passed, 1 failed"), "2 failing", "1 running" and "3 pull requests, 1
  failing"; the composer's "2 attachments, 1 uploading".
- Rows for the labels bb splits into text nodes: the Docs "New folder"
  dialog ("Create it inside <folder>.") and GitHub PR Status's count of a
  thread's pull requests ("3 PRs · 1 failing").
- Exact entries for the values bb puts in the slots: a task's status and
  priority menus ("Set priority, currently High"), the board's "New
  <status> task", the pickers' "Choose status…", the GitHub plugin's
  empty lists ("No issues match this filter.").
- A task's title in the Tasks plugin's list and board, a label's name
  there and on the new task dialog's label button, and a pull request's
  title in GitHub PR Status's list and badge tooltip stay as written
  (`TASK_TITLE_SELECTOR`): a title "3 agents" is no count there.
- The Tasks plugin's statuses read the same in a column, its add button
  and the status menu: Russian and Ukrainian "Todo" is «К выполнению»,
  «До виконання» (it was the plugin's name, «Задачи», «Завдання»), the
  Chinese (Simplified) status menu and the German "Done" follow the
  columns' words.
- templates-excluded.json: the 90 tier 2 shapes of these apps leave "Not
  looked at yet" (433 remain): 32 with a template, 58 in groups
  with their reason, two new ones (labels that read the same in every
  language; GitHub PR Status's comma-joined labels, #404). Labels around a
  free name in a few common words stay English (#375).

## 0.12.99 (bb 0.52.0)

- Templates in all nine languages for the labels of the Storage &
  retention plugin that bb 0.52.0 builds around a size, a time, a count or
  a name (#273, tier 2, part 1): a machine's row ("12 MB in 3 threads",
  "40 GB free", "scanned 5m ago", "Offline · last seen 3h ago"), the
  retention policy's last run, cold storage ("Last moved 2d ago · 3
  moving", "Moved 1d ago · 12 MB", "5 threads · 1.2 GB", a search without
  results, both short lines spelled per unit of size and time), the cleanup rows and their confirmations ("Delete 21 large
  files (1.2 GB)?", "Remove 4 worktrees not used in 30 days (2.1 GB)?",
  "Remove “feat-login” anyway (12 MB)?", the sentences about archived
  files, dev instances and uncommitted changes), a thread that holds a
  checkout, the worktree rows ("Last used 5m ago", "2 uncommitted changes
  · 1 commit on no branch") and the toasts. Short frames spell the
  helper's value (one template per unit of size or time); a long sentence
  takes the size or the time as a `{label}`, which the new size templates
  ("{n} MB", …) and the existing time templates translate. Periods and
  counts on their own ("30 days", "3 worktrees").
- Rows for the panel's sentences bb splits into text nodes: "3 worktrees
  found", "2 checkouts awaiting removal", "Also linked to 2 other
  threads", "4 instances selected · 1.2 GB" and a retention policy's
  options ("After 1 week", "After 30 days": «Через 1 неделю», „Nach 30
  Tagen“); the label beside the worktrees' filter ("Not used in") in
  every language.
- The panel keeps a thread's title as written (the list of the threads
  that use the most storage, a worktree's thread, cold storage's rows):
  a title "30 days" or "Active threads" is no label there, nor is a dev
  instance's folder. bb's "Untitled thread" of cold storage stays
  translated.
- Exact entries for the values bb puts in the slots: "Active threads", the
  notices after a path is copied, the dev storage groups' "Select all …"
  and "Remove all …", the large files' limit, "Last used just now" and
  the other "just now" forms, and the machine row's scan states.
- Templates that start with a count are only tried for a label that
  starts with a digit (src/patterns.ts): a label that starts otherwise
  skips them. About a quarter less time per label no template reads, more
  than this release's templates add.
- templates-excluded.json: tier 2, part 1. 154 shapes leave "Not looked
  at yet": storage-retention's (14 covered, 37 in groups with their
  reason: a helper's value per template, an exact entry per value, longer
  than 240 characters, a detail never shown, and three that stay English
  in the #375 group) and every tier 2 shape that is no label (the YAML
  parser's errors, the editor libraries', zod's, Radix's, TanStack Query's,
  usehooks-ts's and picomatch's, in two new groups; key names, display
  names, CSS and ids in "Not text"). "Not looked at yet" keeps 525 shapes
  of tiers 2 to 4.
- Glossaries, README ("Known limitations").

## 0.12.98 (bb 0.52.0)

- A diagnostic event's row (Settings' "Show diagnostic events") and a
  generic operation's row in a thread's timeline are told by their ids
  (#385) and read by exact entries only, no template: bb's "Unhandled
  <provider> event" («Необработанное событие Codex», a `notice-row` entry
  of that row, the provider's name as written), "Provider environment
  resolved", "Folders missing on this machine" with bb's status after it,
  "Environment directory update completed"; an operation's "<Operation>
  <status>" that bb builds from a raw name without an entry stays English.
- bb's own sentences around a provider's values in an error's and a
  warning's row get `notice-row` entries in all nine languages (#385): the
  host daemon's "Provider "<id>" exited unexpectedly with code 1" (and
  with a signal, an unknown status), its turns that did not start, ACP's
  "ACP agent "<command>" exited unexpectedly (code 1): <stderr>", its
  warnings about a model's reasoning variant and its launch flag, and
  about the workspace's `.mcp.json` ("Cannot read …", "Ignored …",
  "Skipped MCP server "<name>" from <file>: …", five reasons), the
  server's errors over 80 characters ("The provider did not start the turn
  within 10 minutes, …", "The server is moving to <machine>, …"), bb
  harness's errors of a run ("Model <model> is not available", "The run
  ended without an answer (<reason>)", "The host stopped while the model
  was answering, on attempt 2") and Claude Code's ("Claude Code exceeded
  the configured budget.", "Claude Code API retry 1/3 after 1000ms: …").
  An entry reads the messages of its own row only, and a number only where
  bb writes one.
- An error's body, its detail, is read whole (#385), by bb's own details
  exactly as bb writes them ("Please retry the thread to continue.", "bb
  will resume the thread shortly.", the details of a lost thread start
  and of a machine's preservation) and by the error's `notice-row`
  entries (a title over 80 characters that bb moved there); the
  provider's detail (stderr, a reconnect's cause, "Permission denied")
  stays as written, and every other `pre` stays protected.
- A waiting child's "Running <tool>" in the child threads card's list and
  in its folded toggle is translated once the child's card in the
  parent's panel showed that prompt to be the tool's label (#384), by the
  `tool-row` entry: the list's row by the child's id, the folded toggle by
  the one row with its title and prompt in the list bb keeps in the card's
  body. Before that, and for a reason that reads so, it stays as written.

## 0.12.97 (bb 0.52.0)

- A queued message's row translates bb's status of the message as the
  queue's header does (#352). The row is protected for the message it
  holds, so its wait («Запланировано на завтра, 17:30», «Ожидание
  готовности studio-mac»), a retry's cell ("Resume after bb restarted",
  whose hint was translated already) and "Sending…", "Editing…",
  "Deleting…" stayed English there. They are a place of their own now
  (`QUEUED_STATUS_SELECTOR`, `queuedStatus` and `queuedArea` in the new
  `src/queued-status.ts`): only the text right inside them, and not a
  failed turn's wait (`data-queued-message-failed`, its text the
  failure's reason) or a retry's (a row with a retry's cell, its status
  led by the failed turn's reason; a plugin's icon may be bb's
  `RotateCcw`), which stay as written, also when bb turns a wait into a
  failed one and keeps its text. A skip marker on the row keeps it all.
  The message, a system notice and the sender's line stay protected
  (#389); a retry's status and the countdown have no entry in any
  language (#390). Tests on bb 0.52.0's markup in every language
  (`src/queued-status.test.ts`). The live check scores and measures the
  row's status as the plugin reads it (the page runs
  `src/queued-status.ts`). Shorter statuses where they did not fit a row
  at 390px, also beside the sender of another agent's message: "Not sent
  · a newer message was sent after it" (ru, de, pt-BR, uk: «Не
  отправлено · уже отправлено новое сообщение»), "Turn didn't start ·
  sends on the next turn" and "Sending after bb restarts to update" (de,
  es, ja, pt-BR, ru, uk), "Sending when the thread stops" (de, ru,
  pt-BR), "Held by <plugin> · <reason>" (de, ko) and a retry's cell
  "Retry failed turn from <time>" (de, es, pt-BR, ru).
- A `{name}` or `{label}` right before a `{message}` must split from it
  one way only. Where bb's words between the two stand in the name or in
  the message too, the label stays as bb wrote it: "Held by Loop · ssh
  exited 1 · Retry" (in the queue's header too) no longer translates
  "Retry" as bb's message, and "Failed to attach Plan: Q4.pdf: Request
  failed" no longer cuts the file's name at its colon. Such a label, and
  one whose message the template cannot hold, stays whole also where a
  count grouped with a space would let another template read part of it
  ("Held by Loop · timeout · 1 000 cookies imported").
- zh-TW: the Docs plugin's vault is 保存庫 everywhere, as the glossary says
  and as Microsoft's Taiwanese interfaces word it (金鑰保存庫, 復原服務保存庫);
  nine entries said 保管庫, zh-CN's 保管库 (#370).
- ru, de, zh-CN: the descriptions of nine skills from the skills.sh
  catalog (mattpocock/skills: "Grill the user relentlessly…", "Investigate
  a question against high-trust primary sources…", …) are no longer in the
  dictionaries (#382). The skills registry shows skills.sh's catalog: each
  description is its author's text, fetched at run time, not one of bb's
  strings, and the other six languages never had them. Their German and
  Russian translations needed three lines where bb clamps the card's
  description to two, which failed the live check's gate whenever
  skills.sh listed the skill (every pull request's gate since the
  "grilling" skill came back to the list, #398). The live check's report gives a label that a
  line clamp cuts its height ("40px high, needs 60px") instead of two equal
  widths ("461px, needs 461px", read as a sub-pixel cut in #381), and both
  where its width cuts it too (`clipSize` in
  `tools/livecheck-screens.mjs`).

## 0.12.96 (bb 0.52.0)

- Templates in all nine languages for the labels of the composer, bb's
  toasts and sidebar, the plugin forms, the browser's tab deck and the
  resource lists that bb 0.52.0 builds around a name or a count (#273,
  tier 1, part 3, the last): the shortcut in a hint ("Find in page (⌘F)",
  "Toggle sidebar (…)"), bb's request timeout, a plugin's dispatch hook
  that blocks or fails, the plugin cache's cleanup ("Freed 12 MB",
  "Deleted 3 unused cached plugin versions."), errors of a request, the
  clipboard and an attachment's size, a rename's length limit, the bulk
  "Notify parent" hint, bb's update schedule and the threads it interrupts
  or resumes, a sidebar plugin, a plugin's thread list or composer that
  stopped working, a provider CLI's exit code or signal, a project's set-up
  on a machine, the home screen's fold button of a thread's children, the
  machine picker's protocol notice, the composer's
  notices of a provider without a model or a plugin's input control, a
  plugin form's checks (counts of options and characters, a number's
  bounds, also below zero), the Plugins page's source filter and the
  sidebar's count of updates. Names, versions, paths and counts pass
  through as bb wrote them; bb's own label in a `{label}` slot (the
  fallback thread list or composer) is translated.
- Exact entries for the values bb puts in a slot: a plugin form's formats
  ("Enter a valid email value.", uri, date, date-time), the resource lists'
  menus ("More sections options", "More projects options", "More machines
  options", "Search threads options", "Plugins options"), the settings
  button's shortcuts, the one-thread forms of the update schedule, bb's
  own composer and thread list that crashed or stopped working, and the
  fallbacks "this local server" and an unknown signal.
- templates-excluded.json: tier 1 is done. The last 81 tier 1 shapes leave
  "Not looked at yet" (40 covered now, 41 in groups with their reason:
  a helper's value per template, an exact entry per value, an SDK error,
  a hint in a message, the archived screens' window title). 24 labels that
  wrap a free value in a few common words ("Configure <provider>",
  "<plugin> crashed", "<provider> install failed", "<commit> (+3
  commits)", "Search: <query>",
  "Settings (<keys>)") stay English in the #375 group. "Not looked at
  yet" keeps tiers 2 to 4 (679 shapes).
- Glossaries, README ("Known limitations").

## 0.12.95 (bb 0.52.0)

- The rows of a warning and of an error in a thread's timeline keep the
  provider's message as written (#380): no template reads it any more, in
  the row and in its `title`. bb's own titles there are read by exact
  entries and by the name hints of a new place, `notice-row`, the
  provider's values read from the message itself, in all nine languages:
  "Model fallback: <model> → <model>" («Резервная модель: a → b»), Codex's
  "Reconnecting... 2/5", "Warning", the server's errors ("Thread start was
  interrupted", "Command turn.submit failed"), three more reasons a thread
  stopped, and the provider plugins' warnings and errors ("Model refused
  the request", "<tool> was denied automatically", "MCP server "<name>"
  needs you to sign in again", "Prompt blocked by a UserPromptSubmit hook:
  <reason>"). An error's `title` reads as its message, bb's status after it
  («Ошибка провайдера (ошибка)»).
- bb harness's row of its running turn (its rollup, #378) is read by exact
  entries only: the heading of the agent's reasoning there and the latest
  step's description stay as written, no template reads them; bb's
  "Working...", "Thinking…", "Worked" and a plugin's form ("Asking a
  question") stay translated.
- The approval card of a tool call without a reason, titled by the tool's
  running label its provider built from the tool's name ("Running
  mcp__notes"), is translated where the card's ask names that tool (#379),
  in the card's title and in the prompt beside the card in a parent's panel
  of its child, by the `tool-row` entry; a reason that reads so ("Running
  tests") stays the provider's.

## 0.12.94 (bb 0.52.0)

- The live check reads a work summary of several concepts (#263) as the
  plugin writes it (#280): a closed step's header («Исследовано: 3 файла, 1
  поиск; изменено: 2 файла; выполнено: 1 команда») and the rest of a
  group's header after bb's verb («2 команды; исследовано: 1 файл») count
  as translated and as a translation of their English, so the
  clipped-label check measures them against the English. Before, such a
  summary was missed, counted as English left where its translation holds
  Latin letters (every German, Spanish and Portuguese one; Japanese web
  research, «…1件の Web ページ…»), or read by another template by chance
  ("Ran {name}"). `summarySources` in `tools/livecheck-screens.mjs` builds
  the regexes that tell a translated summary from the language's templates
  of counts, its rows and the entry of "Updating plan", with the matcher's
  own split, shapes, separator and casing (`workSummaryRules`, now
  exported by `src/patterns.ts` and read by the matcher too; what it
  translates does not change). Whether a summary translates the English
  it replaced, the plugin's own engine says: the new
  `tools/livecheck-engine.mjs` inlines `src/patterns.ts` and `src/rows.ts`
  in the checked page (transpiled by TypeScript), and `summaryMatcher`
  takes only what they write for that English, as one node or as the rest
  after a row's verb (an exact entry of that English wins, as in the
  plugin), so another noun, a wrong plural form or a list's numbers
  swapped are no translation of it, and no template's pair stands in for
  the engine there. Coverage, as for every template, tells a translated
  summary from English only: "Erkundet: 2 Datei; …" counts as
  translated. `pageInputs` builds a language's page script inputs for
  the live check and its tests alike.

## 0.12.93 (bb 0.52.0)

- Templates in all nine languages for the labels of Settings, the Plugins
  page, machines, the server's move and the first-run guide that bb 0.52.0
  builds around a name or a count (#273, tier 1, part 2): the server's
  move (its progress, recovery and redirect notices, the old server copy),
  a machine's settings and its rename and remove dialogs ("Couldn't change
  the settings for <machine>.", "Revokes <machine>'s access to this
  server. …"), Settings → Updates (retries, "Updating 2 of 5", "<n> other
  machines have nothing to update", a provider CLI's log), the cookie
  import, the bb CLI's install line, the AI services' row description with
  its test, project variables and the .env import's errors, the project
  folder and delete dialogs, a renderer's plugin choice, the Plugins page
  (a plugin's update and rollback, its range offer, its install options,
  removal and uninstall, its screenshots and avatar, the catalog's
  category filter) and the first-run guide's sign-in and server line. Names,
  versions, paths and counts pass through as bb wrote them; bb's own
  label in a `{label}` slot is translated (a category, a command's name,
  the AI services' hint, the remove dialog's consequence).
- Exact entries for the values bb puts in a slot: a plugin's status while
  its settings are unavailable (starting, error, incompatible, missing), the AI services' test buttons, a plugin's
  failed switch, "Project name cannot be empty.", "ASAP", and the
  fallbacks bb writes where a machine's name is missing ("Can't reach this
  computer. …", "Retrying the update on the requested machine", the
  project folder dialog's descriptions without a machine, the first-run
  guide's server line without a name).
- templates-excluded.json: 201 tier 1 shapes leave "Not looked at yet"
  (113 covered now, 88 in groups with their reason: an exact entry or a
  helper's value per template, errors of bb's schemas and of its SDK's
  thread wait, errors no screen shows, text written into the composer,
  settings descriptions longer than 240 characters). Labels that wrap a
  free value in a few common words ("Update <provider> to <version>",
  "Checking <browser>…", "Starting the server on <machine>…", "Value for
  <NAME>", "View all <shelf>") stay English in
  a group of their own until they are read in their places (#375). The
  other 81 shapes of tier 1 (the composer, the sidebar and bb's toasts,
  the plugin forms of plugin-frontend, the browser's tab deck) are the
  next part.
- Glossaries (cookies, the old server copy, version range, rolled back,
  screenshot, avatar, authorization code), README ("Known limitations").

## 0.12.92 (bb 0.52.0)

- A timeline row of one piece keeps an agent's words (#358). The heading
  of an agent's reasoning while it runs (a Codex agent's "Running tests"),
  in its row and in the ongoing indicator below the timeline, stays as
  written with its `title`, also one that reads like a label ("Settings");
  bb's own "Thinking…", "Thought" and "Working..." stay translated. A row
  of an agent's work of one piece (a command's description, a provider's
  label of a tool) is read by exact entries only: no template reads a
  description any more ("Open README.md in editor" no longer reads
  «Открыть README.md в редакторе»). Its `title` reads as the piece, bb's
  duration after it as written («Файл прочитан (3s)»).
- A provider's labels of a tool built from the tool's name are read in
  the tool's row only, by the name hints of a new place, `tool-row`:
  "Ran <tool>" as before and now "Running <tool>" too, in all nine
  languages («Запуск: mcp__notes»). The title a provider gives the
  call after such a label, and the path after bb harness's "Read on
  <machine>", stay as written, with the row's `title`.

## 0.12.91 (bb 0.52.0)

- A workflow's progress keeps the words of the workflow's author and of
  its agents as written (#364): each phase's title, each agent's label
  (with its `title`) and a failed agent's error, the run's error, and the
  run's summary where bb has no progress of it to show, in the card above
  the composer, in a workflow's row in the timeline and in the workflows
  plugin's card and panel of a run. A phase named "Settings" no longer
  reads «Настройки». bb's words there stay translated: a phase's count,
  now also "not started", an agent's time and metadata, and the plugin's
  own "Other work" for calls without a phase, its last phase with agents
  (an author's phase of that name stays theirs while it has no agents or
  another phase follows, also one the run starts later).
- The workflows plugin's count of agents is translated in all nine
  languages (#366): in its card, where bb writes it in four text nodes, as
  thread-detail's card shows it ("Агенты: 2/5"), and in its panel of a
  run, as one row with the time and "elapsed" or "total" ("Агенты: 2/5 ·
  1m 34s с запуска"); for a run without agents, "elapsed" and "total"
  after the time by a context entry of that line (`workflow-run-time`), so
  no other value before such a word (a GitHub login "@elapsed") reads as
  a run's time.
- The workflows plugin's hints "Workflow controls: <name>" and "Open
  workflow <name> in side panel" are translated in all nine languages,
  the name kept whole.

## 0.12.90 (bb 0.52.0)

- The rest of a plugin's Capabilities is translated in all nine languages
  (#363): the summary of each built-in plugin's command ("bb workflows":
  "Run and inspect durable BB workflows"; 29 commands, 26 of them new,
  24 taken out of `dict/source/not-ui.json`, where they were filed as CLI
  help), bb's detail of a skill ("Skill this plugin adds to your agents")
  and of a mention provider (the template "Mentions with {name}", the
  triggers as written), and this plugin's own command summary. Commands,
  names and addresses with placeholders (`https://<handle>.getbb.app`)
  stay as written; a new glossary row in every language.
- `npm run strings` reads a plugin's command summary by a rule of its own
  (`as: cli.register.summary`: the `summary` of an object with a `name` and
  `commands` in a plugin's server; a subcommand's summary is CLI help and
  stays a plain `summary`) and bb's details of a plugin's capabilities in
  bb's server (`as: capabilitySummary.detail`: the `detail` of an object
  whose `kind` is a capability's kind, with an `id` and a `label`), both
  one line of up to 600 characters without the markup filter. The bb
  0.52.0 snapshot gains connect's and tailscale's summaries and the skill's
  detail (7194 strings) and the template "Mentions with {}" (1449
  templates); the other 27 summaries are filed under the new `as`. A
  dictionary test requires every one in every language.
- The live check opens three plugin pages, `/plugins/workflows`,
  `/plugins/agent-annotations` and `/plugins/bb--mcp-gateway` (the throwaway
  bb turns on Workflows, Agent Annotations and the `mcpGateway`
  experiment), at every width. Only the plugin's details are scored
  (`ROUTE_STEPS` `screen`): beside the catalog on a desktop, and in the
  phone layout, where they open as a shelf, a dialog that is no longer
  taken for one covering the screen. The check waits for the Capabilities
  and opens every "Show full description" first; the labels it expects
  there are looked for inside the details. Two labels of the details that
  bb cuts by design, the panel tab's title and the category link, are not
  held to the English length (`UNCLIPPED_SELECTOR`).
- Account Pooler's description is shorter in ru, uk, es, pt-BR and ja, so
  that on a desktop it fits the one line of its card under "More from this
  author" on a plugin's page, as the English does (es and pt-BR now say
  "pools", as their glossaries do).
- The command summaries that were translated already follow the new
  glossary row: MCP connections' is an infinitive in ru, uk, es and pt-BR.

## 0.12.89 (bb 0.52.0)

- A plugin's overview on its page (`…/plugins/<id>`, "Plugin details"):
  the listing's Markdown under bb's heading "Overview"
  (`div[data-plugin-overview]`) stays English as written, as a whole, in
  every language, like a message body (#368). bb renders a paragraph as a
  text node per run (a bold run, a link, the text between two inline
  `code` spans), and a run that is a key or a template of bb's was
  translated inside the English sentence: "A **Запуск воркфлоу** panel
  that lists every phase…", "…, `list`, и `stop`.", "На by default once
  you sign in." (bb cloud AI), a bold "Save draft…" or "Send now" (Drafts),
  about a hundred runs per language in the overviews of bb 0.52.0's
  built-in plugins. bb's strings do not carry the overviews (46 of the 53
  built-in plugins have one, about 74,000 characters of Markdown; a
  third-party plugin's comes from its marketplace), and exact keys cannot
  read a paragraph split into runs, so none is translated. The plugin's
  description above it and the heading "Overview" stay translated; hints
  in the overview stay as written too. The live check no longer counts the
  overview as English left on a plugin's page.

## 0.12.88 (bb 0.52.0)

- Live check: the translated placeholders of empty inputs and textareas are
  measured for clipping (#336). A placeholder the plugin translated counts
  as clipped when it does not fit the room Chrome gives it (the field's
  `::placeholder` box: an input's width, a textarea's lines, or the widest
  line of one that does not wrap), measured with the placeholder's font on
  a canvas, and bb's English placeholder fits the field in bb's English
  layout: translated buttons beside a field take its room, so the field's
  root (its ancestor right in the body) is built anew, element by element
  of the same tags, with bb's English in its texts and placeholders, in a
  second `<body>` with the body's attributes and width, in a box out of
  the flow put first in `<html>` for one synchronous step, and the English
  is measured on the field's twin there, with the twin's own font. The
  page's body, which the plugin and bb watch, stays as it was (nothing in
  it changes, it stays the last child of `<html>` and keeps its room), so
  the plugin forgets none of its translations, and but for a rule that
  looks at the whole page (`:root:has(…)`) no box, scroll position or
  animation of the page changes. The copy leaves out what would load or
  run on bb's pages (images, frames, media, a select's `<selectedcontent>`,
  custom elements and shadow hosts are empty boxes of their size; scripts,
  event handler attributes, stylesheet links, the text of `<style>`s and a
  form's `id` go; made in a document of its own, no element takes a custom
  element's definition; a `url()` in a style loads again only where the
  resource is not cached) and reads the DOM from its prototypes. It is built for bb's
  own pages, not for markup made to break it, and the English layout is
  an approximation (translated `aria-label`s and `title`s stay); a field
  in the top layer (a modal dialog, a popover) or in a custom element has
  no twin and is measured in its own box. Fields in bb's closed drawers
  (`inert`, off screen) are not measured. They are reported apart from the
  clipped labels: report.json has `clippedPlaceholders` per layout,
  report.md a column and a list of their own, and the CI gate notes the
  rows with some without failing. `node tools/livecheck-gate.mjs
  --fail-on-placeholders` makes them fail like clipped labels; CI does not
  pass it yet.
- bb harness's API key form (Settings → Plugins → bb harness, "Use an API
  key"): its placeholder is «Ключ» in Russian and Ukrainian, «Clave» in
  Spanish and «Chave» in Brazilian Portuguese, which fit the room the
  translated Save and Cancel leave on a 390 px phone (58, 48, 73 and
  86 px). They are context entries for an "API key" inside an element
  labelled "Model providers" or "Signed in": in bb 0.52 bb harness's two
  lists, where that is only this placeholder; the general entries stay
  elsewhere. In German no wording fits the 43 px there («Schlüssel» needs
  72), so it keeps the general entry; zh-TW already shows «API 金鑰», which
  fits.

## 0.12.87 (bb 0.52.0)

- More of a person's and an agent's own words stay as written where bb
  0.52.0 shows them outside a protected area (#359), bb's words around
  them translated:
  - a workflow's name (or description) in its card above the composer and
    in the workflows plugin's card, with its `title`; the name and the
    description in the plugin's panel of a run, and the run's tab (its
    label, `title` and, in the compact strip, `aria-label`). The card's
    hints read the name whole ("Workflow: <name>", "Collapse workflow
    <name>"); the card's "2/5 agents", "Phases", "Run details" and the
    plugin's own page in a tab ("Workflows") stay translated (the
    plugin's own card writes its count in pieces, English as before, #366);
  - Codex's goal above the composer ("No goal objective." stays bb's);
  - the question forms of ask-user-question, Codex and Pi: the question,
    the options, the tabs and the short label in the answer field's hint,
    as in bb's own question card, and the request's title in its shell
    and beside it in a parent's panel of its child; a Pi extension's
    request that is no choice (its title, message and placeholder). The
    plugins' own "{n} questions" is translated while the form shows as
    many tabs (read again when the form comes after its shell), and so is
    Codex's "Question {n}"; ask-user-question's short label is the agent's
    header, also one that reads "Question 2".
- A panel tab's context menu, "<tab> tab actions", is read with the tab's
  label whole, as the tab shows it, like its close button (`panel-tab`, in
  all nine languages, same translations): a file named "Open workspace in
  QA" stays the file's name; no template reads the hint anywhere else.
- A workflow's progress (phase titles, agent labels and errors) is left
  for #364, the workflows plugin's count of agents for #366.

## 0.12.86 (bb 0.52.0)

- The descriptions of bb's built-in plugins' agent tools are translated in
  all nine languages (#342): a plugin's page lists its agent tools under
  Capabilities, each with its description, which bb writes for the agent.
  The translations say what the tool does, name the agent where the
  English says "you" and keep the tools' names, parameters, commands and
  placeholders as written (a new glossary row in every language, and one
  for "card"). mcp-gateway's `bb_mcp_add_connection`,
  `bb_mcp_import_connections`, `bb_mcp_sign_in`,
  `bb_mcp_remove_connection`, `bb_mcp_list_connections`,
  `bb_mcp_search_tools`, `bb_mcp_call_tool` and `bb_mcp_test_connection`
  (`bb_mcp_update_connection` since 0.12.79), workflows' `bb_workflow_run`
  and `bb_workflow_result`, and ask-user-question's `AskUserQuestion`.
- `npm run strings` reads an agent tool's description by a rule of its own
  (`agentToolDescription`, `as: registerTool.description`): the
  `description` of `agents.registerTool({ … })` in a plugin's server, as a
  literal, as a template whose every slot names a string constant of the
  bundle (spelled out slot by slot, so a literal "{}" stays text;
  `stringConstants`, now shared with bb's server's lifecycle messages: a
  name that a minified bundle also binds to a class or a function
  expression, or that a loop or `++`/`--` assigns, is no constant), or as
  the name of such a constant (also the shorthand `{ description }`), up to
  1400 characters (`MAX_TOOL_DESCRIPTION_LENGTH`) and without the markup and
  paragraph filters; a host daemon's bundle is not read so. Nothing else
  changes: the bb 0.52.0 snapshot gains the 6 descriptions it did not have
  (7191 strings), the 6 it had are filed under the new `as`, and the
  templates of `bb_mcp_add_connection` and `bb_mcp_import_connections` leave
  the template snapshot (1448 templates) and
  `dict/source/templates-excluded.json`. A dictionary test requires every
  such description in every language.

## 0.12.85 (bb 0.52.0)

- A person's and an agent's own words stay as written where bb 0.52.0
  shows them outside a protected area (#353): the `title` of a queued
  message's cell in its row and the queue's rows while its list loads; a
  background task's description, text and `title`, in the card's single
  row, beside its toggle's count and in its list, and a script's call and
  last notice ("Waiting for", "Said"); each message's preview and the
  sender thread's title in the thread's outline, the to-do list's items,
  a plan's steps and explanation, Plan mode's prompt, an answered
  question's history and a child's question in the child threads card.
  bb's own words around them stay translated (the queue's buttons, "Said",
  "Stop", bb's own prompt of a child's card). The background card's hints
  read the description whole ("Stop background command: <description>",
  "Running 2 background scripts: <description>", new in every language).
- The labels around one free value next to one common word that #349 left
  out, in all nine languages, each read in its place only (name hints, the
  name whole as the place shows it): a panel tab's close button ("Close
  <tab>", the tab's label as the tab shows it: a file named "disconnected"
  or "search" stays the file's name), a card's fold button ("Collapse
  <title>"), a queued message's sender ("From <thread>"), an agent's
  question's answer field ("<short label> answer"), the timeline's notice
  of a disconnected machine ("<machine> disconnected"), and a menu's item or
  a palette's option ("Open in <app>", "Open with <viewer>", "Switch to
  <server>"). "Running <tool>" stays English: an agent's words in a
  timeline row of one piece read the same (#358). "Tomorrow <time>" is
  only ever part of bb's "Scheduled for Tomorrow <time>".
- No template, row or name hint reads a developer plugin's own label (#350,
  #160): in the pages and panels of Plugin API docs, Plugin API Tester and
  Theme Preview only exact entries apply ("Running & reacting", "Close
  annotation" stay English).

## 0.12.84 (bb 0.52.0)

- `npm run strings` drops 17 tier 1 entries of every language's `--todo`
  that never reach bb 0.52's screens (#355); nothing else enters, leaves or
  changes. Tier 1: 55 in ru, 58 in de, 77 in zh-CN, 47 in ja, uk,
  es, pt-BR, ko and zh-TW.
  - SVG path data is no text: a moveto and a number first, then nothing but
    path commands and numbers (the marks of a machine's operating system,
    "M0 0h11.377v11.372H0z…").
  - `LIBRARY_CHUNK` also skips the chunks of @pierre/diffs' React
    components, `plugin-pierre-runtime` and `FileDiff` ("CodeView.getEditor:
    no valid instance exists", "FileDiff: EditContext is not attached"),
    and of Markdown's HTML parser, `markdown-html` (parse5's "Parser was
    already resumed", "application/xhtml+xml"). bb's own code in them has
    no text. "Attribute", "Legacy", "Strict" and "Marker" stay in the
    snapshot under the other places bb has them.
  - `dict/source/not-ui.json` lists the DPoP proof's constants ("ES256",
    "dpop+jwt", the base64url alphabet) and no longer lists the 13 strings
    the extractor now drops itself ("Element", the CodeView errors, two OS
    marks).
- The bb 0.52.0 snapshot loses 27 strings and 2 templates (7185 strings,
  1450 templates). Their two exclusions in
  `dict/source/templates-excluded.json` go with them. No dictionary had an
  entry for any of them; the collection of untranslated strings no longer
  keeps them.

## 0.12.83 (bb 0.52.0)

- Templates for the labels of a thread's screen that bb 0.52.0 builds
  around a number or a name, in all nine languages (#273, tier 1, the
  first part): the hints of a queued message's buttons ("Delete queued
  message 2", "Steer queued message 2 when ready") and its attachments, the toast and the dialog of a send time ("Sending tomorrow
  at 17:30", a row for "Sends" + "today at 17:30"), the prompt cache's
  card and the send button with a thread's tokens ("Compact 48k tokens
  before sending", "Keep all 950 tokens of history", the count as bb
  writes it, with "k" or "m"), a plugin's form for an agent's request, the
  workflows' and the background work's labels ("Stop background agent:
  …", "What … is doing"), the to-do card, the queue's status ("Scheduled for
  Tomorrow 5:30 PM", "Held by … · …"), a long output's preview ("Preview
  of 12,345 characters. …"), images and files in the timeline ("Copy path
  for …", "Open … in editor"), the checkout's label ("main (empty)",
  "detached 21332a9"), the composer's model menu, microphone and
  attachments ("Turn on … to use this model", "Attachment only (3
  files)"), the question card's answer field for bb's own "Question 2",
  the thread search palette's filter and sort, a directive's plugin menu
  ("Show ::chart with", a row for "Always show" + the directive + "with")
  and the panel's tabs ("… tab actions"). Names, paths, times and counts stay as bb wrote them,
  and so do a tab's label and a card's title, which may be a file's or a
  branch's name; bb's own label in a slot that holds only bb's is
  translated (the palette's sort field). bb's status of a queued message
  stays English inside the message's row, whose text is protected (#352).
  Ten labels around one free value next to one common word ("Close …",
  "Running …", "From …", "Open in …", "Switch to …", "… answer") wait for
  the places where bb shows a person's or an agent's own words unprotected
  (#353): a plain template would translate such a sentence there.
- Exact entries for the values bb puts in a slot: a dragged tab's drop
  zones ("Split left", …), a paused cloud machine's card ("Machine is
  paused", …), a turn retried after bb restarted ("Resume after bb
  restarted"), the model menu's only service tier ("Default mode",
  "Ultrafast mode") and bb's cards that fold with their label lowercased
  ("Collapse machine cleanup failed", "Collapse background agents", …).
- `dict/source/templates-excluded.json`: 267 of bb 0.52.0's 549 tier 1
  templates leave the group "Not looked at yet": 69 have a template now,
  the others go to groups with their reason (an exact entry for each
  value, templates that spell a helper's value out, the approval card's
  data, hints inside a command's output or a message's Markdown, text bb
  writes into the composer or the terminal, a thread's
  fallback title, errors of bb's plugin SDK, of its own invariants and of
  the panel layout library, CSS, URLs and ids). The other 282 (Settings,
  Plugins, machines, the server's move, the first-run guide) are the next
  part of #273.
- A hint with a name a person gave ("Collapse section section" of a
  section named "section") is read by the template with the most words of
  its own among the readings of the name, not by the first that puts the
  name back: a shorter template around the hint ("Collapse {name}") can no
  longer take it from "Collapse {name} section".
- Glossaries: the prompt cache, a thread's tokens, a queued message's
  number, a send time, the drop zones of a tab.

## 0.12.82 (bb 0.52.0)

- `npm run strings` no longer takes the errors of the syntax highlighters
  and of the diff library's worker pool for bb's strings (#274). It skips
  their chunks of the app bundle like other vendor code: Shiki's `core`,
  `shiki`, `tokensToHtml` and `themes`, its regular expression engines
  `engine-javascript` and `engine-oniguruma`, Highlights' `highlights` and
  @pierre/diffs' `pierre-worker-pool`. Nothing in them reaches bb 0.52's
  screens. That includes the code themes' display names, which no screen
  lists ("Pierre Dark Tritanopia"), and bb's own "Failed to apply the code
  theme to the Pierre worker pool", which goes to `console.error`. The bb
  0.52.0 snapshot loses 103 strings and 95 templates (−103, templates
  −95). Tier 1 of `--todo` loses 98 entries in ru, de and zh-CN and 100 in
  the other six languages: 72 in ru, 75 in de, 94 in zh-CN, 64 in ja, uk,
  es, pt-BR, ko and zh-TW. The group of these templates in
  `dict/source/templates-excluded.json` goes with them.
- ru, de and zh-CN drop their entries for "Pierre Dark Tritanopia" and
  "Pierre Light Tritanopia", which only ru translated. The entries for
  "Failed to apply the code theme to the Pierre worker pool" stay, as for
  any string bb no longer has. The collection of untranslated strings no
  longer keeps these errors. A `{label}` at the start of a template no
  longer takes one of them for a label of bb's.

## 0.12.81 (bb 0.52.0)

- Tests only, nothing changes for the user (#322). A full `npm test` run
  under host load no longer ends with vitest's unhandled `Timeout calling
  "onTaskUpdate"` while every test passes: `vitest.setup.ts`, the setup file
  of the new `vitest.config.ts`, lets the test worker's event loop turn
  before every test, so a file's synchronous tests no longer run for over a
  minute without the worker reading the answers to its RPC calls. The
  row entries' cases drop their own such hook (#301).

## 0.12.80 (bb 0.52.0)

- Live check: throwaway bb directories no longer pile up in the temp
  directory (#200). A run removes its `bb-livecheck-XXXXXX` directory at
  the end, also after a failure, a report it could not write or a signal
  during the stop. Before that it stops bb's whole process group and what
  is left of the run's own processes: bb's workers and agents, which run in
  sessions of their own, are found by the run's mark in their environment
  and by bb's process tree, and nothing else is signalled. The directory
  stays, with the reason in the log, while another process uses it or bb
  does not stop. `--keep` keeps it and prints quoted commands to stop the
  bb and remove it. Playwright's own signal handlers no longer end the run
  before its cleanup, and a signal during the report still stops a kept
  bb. Every run first sweeps what killed or kept runs left: a directory the
  live check made (its marker, or only the entries the check puts there),
  unchanged for a day, that no process uses, whose run is gone (pids with
  their start times) and whose bb no longer answers, checked again right
  before it goes (`tools/livecheck-cleanup.mjs`); what cannot be read or
  told stays. With `--base` the demo repository of the agent threads now
  gets a marked directory of the run's own that a later sweep removes, not
  an anonymous one that stayed forever, and goes at once when the run fails
  before it asks for the project. The image build of `livecheck:docker` and of the
  smoke sweeps its scratch directories the same way. The smoke checks that
  no run leaves a directory behind and that the sweep removes and keeps the
  right ones. docs/RELEASE.md writes the reports into the worktree, not
  into `$WORK`.

## 0.12.79 (bb 0.52.0)

- `npm run strings` reads the descriptions of bb's built-in commands from
  bb's server (#326): the `description` of an object with `source:
  "command"` and `origin: "builtin"` (`BUILT_IN_PROVIDER_COMMANDS`), so
  /clear's "Start fresh context in this thread" and /compact's "Compact
  context" are in the bb 0.52.0 snapshot (`server`, `description`) and a
  test fails until every language translates them. All nine languages
  already did (#323); Brazilian Portuguese and Korean kept them twice,
  now once.
- `npm run strings` reads literals of up to 600 characters (was 400), and
  a `%o`, `%s`, `%d`, … followed by a letter no longer counts as a format
  specifier (#338). It reads a model provider's display name in two shapes
  only: the `name` of an object with `isSubscription` and of an entry of a
  list that names its `api` and no `provider` (bb harness's pooled
  providers). The bb 0.52.0 snapshot gains 23 strings and 4 templates
  (+23 −0, templates +4 −0); the 2 command descriptions, bb harness's
  description of idle compaction and its providers "Claude through
  Account Pooler", "ChatGPT through Account Pooler" and "Google AI Ultra
  plan" were translated already and are no runtime strings any more. The
  Plugin API docs' reference text it adds stays English like the rest of
  the developer plugins (tier 4, #339), with no entry.
- bb harness's sign-ins with a subscription, in all nine languages:
  "OpenAI (ChatGPT subscription)", "Kimi Code (subscription)", "Meta (Muse
  subscription)" and "xAI (Grok/X subscription)" («OpenAI (подписка
  ChatGPT)», „Kimi Code (Abo)“); "Anthropic (Claude Pro/Max)", "OpenAI
  (ChatGPT Plus/Pro)" and "GitHub Copilot" stay as written. bb harness's server
  gives its settings page these names as the labels of a provider's sign-in
  methods, which bb 0.52.0's page does not show yet.
- The description of mcp-gateway's agent tool `bb_mcp_update_connection`
  (404 characters), which a plugin's page shows under Capabilities, is
  translated in all nine languages. The other agent tools' descriptions
  there stay English for now (#342).
- What the new rules add that is no label to translate is in
  `dict/source/not-ui.json`: a CLI command's description, a preference's
  description, bb harness's tracing docs, two SVG paths, bb harness's test
  stand-in sign-ins, and ask-user-question's message to the agent about a
  question with one option (it may show in a failed tool call's output,
  which the plugin never translates). The 4 templates, all longer than the
  240 characters a template is matched against, are excluded with their
  reasons (`dict/source/templates-excluded.json`).
- Glossaries: a provider's sign-in with a subscription, in every language.

## 0.12.78 (bb 0.52.0)

- bb's labels around a branch's or a machine's name are templates in all
  nine languages, the name kept as written (#165): the branch's tooltip
  under the composer and in the Info panel ("Copy branch name: <branch>",
  "Detached HEAD: <sha>", "Empty branch: <branch>"), the branch picker's
  hint ("Current: <branch>", "Checkout branch: <branch>", "Create a new
  branch from <branch>"), the Info panel's Git status ("Even with
  <branch>", "2 ahead of <branch>", "1 behind <branch>", "2 ahead, 1
  behind <branch>") and the Commit changes dialog's ("2 ahead, 1 behind
  relative to <branch>"; its helper's forms without a base, "2 ahead",
  "1 behind", as well), the
  sidebar's machine alert ("<machine> is offline", "<machine> cleanup
  failed", the name quoted like the sidebar's other hints), Settings → Updates with one machine
  ("<machine> is offline.") and the description of the dialog that
  installs bb's CLI skills on one machine (with an exact entry for its
  fallback "the selected machine").
- The keys captured with a branch's name in them are gone: "Copy branch
  name: master", "Current: master", "Current (main)" (bb renders that
  label in pieces), "Even with main" and "Even with master" (ru, de,
  zh-CN; "Even with main" in all nine). bb's "Host is offline" keeps its
  exact entry.
- Glossaries: ahead / behind / even with, a branch against its merge base.
- `templates-excluded.json`: the branch picker's "Current ({})",
  "Checkout: {}" and "New branch from: {}" move to a group of their own,
  labels bb renders in pieces, the prefix translated like any label.

## 0.12.77 (bb 0.52.0)

- The live check opens the settings of two experiments, Settings →
  Plugins → Account Pooler and → bb harness, on desktop and on a 390 px
  phone (#328). Its throwaway bb turns on the bb harness experiment and
  the Account Pooler plugin and gives its machine a pool token, so the
  pages show the account selection, the quota switch threshold and a
  machine token ("issued … · never used", in "Advanced", which the check
  opens), and bb harness's configuration and model providers. The account
  selection and bb harness's "How the agent calls tools" menus are screens
  of their own; every option is picked once, so the select's fixed width
  is checked with each label (#325 found clipped strategies by hand), and
  the option selected before is picked again and checked after a reload.
  bb harness's API key form is opened and closed without saving. Pool accounts, a signed-in model provider and
  a subscription sign-in stay out: they need real logins. The other menus
  are left to the popover pass (#132). New screens move the coverage.
- Russian and Ukrainian: the "Experimental" badge of a plugin is
  «Эксперимент», «Експеримент», and so is the tag in a plugin's name
  («Account Pooler [Эксперимент]»): «Экспериментальный» and
  «Експериментально» were cut in the badge next to Account Pooler's name
  in the settings sidebar and in the page header on a phone. The glossaries
  say so.
- Japanese: Account Pooler's "Expiring quota first" is «リセットが早い順»;
  «期限が近いクォータを優先» was cut in the account selection's trigger.

## 0.12.76 (bb 0.52.0)

- The developer plugins (Plugin API docs, Theme Preview, Plugin API
  Tester, tier 4 of `npm run strings -- --todo`) stay English in every
  language, on purpose (#160). The README and `docs/RELEASE.md` say so,
  and the `--todo` summary and the template warning mark tier 4 as English
  on purpose, so a release does not treat it as open work. ru, de and
  zh-CN drop the three entries they had only for those plugins ("Thread
  context card" and "Thread row metadata", headings of the Plugin API
  docs, and "Plugin API Tester is active"); the other languages never had
  them. A label the developer plugins share with bb or another plugin is
  translated there as before, and "On this page" stays in all nine
  languages: without it the template "On {name}" would give Theme Preview
  a half-English heading.

## 0.12.75 (bb 0.52.0)

- The Account Pooler's Rotate button of a machine's token, "Rotate the
  token for <machine>", is read in all nine languages (#320): a name hint
  of a new place `machine-token`, the machine's name read from its row in
  the "Machine tokens" list and kept as written, read again when bb
  changes the name or the hint. A hint that does not hold the row's name,
  or the same hint outside the list (also in a machine's row of Settings
  → Machines), gets nothing from this entry; in the list no other
  template reads it.
- The first-run guide's hint of a skipped step, "Projects (skipped)", is a
  template `{label} (skipped)` in all nine languages (#318), the step's
  label in the language's words («Проекты (шаг пропущен)», „Projekte
  (übersprungen)“, 项目（已跳过）).
- bb harness's settings (#335), in all nine languages: the options of "How
  the agent calls tools" ("Code mode only", "Code mode and direct tools",
  "Direct tools only"), the description of "Compact a resting thread above
  this many tokens", and the model providers "Claude through Account
  Pooler", "ChatGPT through Account Pooler" and "Google AI Ultra plan",
  the products' names kept as written («Claude через Account Pooler»).
  The options are worded short, like the setting's description («Код и
  напрямую», «Solo directo»): the select is 176 px wide.
  `npm run strings` now reads a settings select's option labels in a
  plugin's server (`experimental_optionLabels`), which adds the three
  options to the bb 0.52.0 snapshot; the description (over the snapshot's
  400 characters) and the providers' display names are runtime strings.
- Glossaries: the skipped step's suffix, the Rotate hint, the pooled
  providers and the tool modes, in every language.

## 0.12.74 (bb 0.52.0)

- Names after bb's words keep their spelling in Russian, German, Chinese
  (Simplified) and Japanese too (#330): "Sign out of <name>", "Signed in
  again to <account>", "Connected <account>" and "Couldn't read changes in
  <repository>: <error>" are rows with the name as a fixed slot, so an
  account named "Email" or a repository named "Schedule" keeps its name;
  Brazilian Portuguese and Korean get the row for "Connected <account>".
  bb connect's sign-in hint reads as one sentence around the private URL
  in these four languages as well.
- bb harness's list of signed-in accounts keeps an account's title as
  written in every language: the title is a name place now (#330), which
  replaces the Ukrainian, Spanish and Traditional Chinese context entry
  that kept "Email" only.
- New rows in every language (#330): bb connect's
  phone pairing note "You can revoke your phone's access from the <host>
  dashboard." and the Account Pooler's hub line "Hub accepting · <n> in
  flight · used by <machines>" (with "not accepting", "no machines" and
  "· refreshing…") read whole, the host, the count and the machines as
  written. The template "Sign in as <account>." translates the Account
  Pooler's line before its sign-in instruction.
- bb harness's button "Open the <provider> sign-in page" is translated
  around the provider's name, a row in every language (#324).
- bb connect's machine-limit message stays English whole in every
  language: its link "Revoke a device you no longer use" now has an empty
  value in Russian, German, Chinese (Simplified) and Japanese too, since a
  row cannot cross the link (#164).
- The Git panel's file filter example keeps the separators bb reads,
  "*.md, docs/**, !*.test.ts", in Japanese and Chinese (Simplified) too,
  not "、" (#332).
- Glossaries: a section on these texts in every language.

## 0.12.73 (bb 0.52.0)

- Traditional Chinese translates the 285 strings of the bb 0.52.0 snapshot
  from the built-in plugins' chunks (#159, #161): the settings of Account
  Pooler and bb connect, the Git panel, Automations, bb harness's sign-in
  to a model provider, and "API key", "Previous" and "Split", which these
  chunks use too.
- Traditional Chinese gains the 72 runtime strings of
  `dict/ja/src/bb-0.52-04.json` it lacked: status rows the bb server sends
  ("Context compacted", "Provider rate limit reached"), "offline", and
  hints bb builds around its own labels ("Change status, currently Done",
  "New thread options").
- bb harness's sign-in status with its count of models, the bulk-archive
  notice "Archived <n> threads" and a plugin command's description in
  Settings → Keyboard, "Plugin: <plugin id>", are templates in Traditional
  Chinese.
- Rows in Traditional Chinese, as in Ukrainian and Spanish (0.12.71) and
  Brazilian Portuguese and Korean (0.12.72): bb connect's remote-access-off
  sentence with this bb's address in it and its sign-in hint with the
  private URL, each read as one sentence, and
  the texts that end in a name bb puts after them ("Sign out of
  <account>", "Signed in again to <account>", "Connected <account>",
  "Couldn't read changes in <repository>: <error>"), so an account or a
  repository named like one of bb's labels keeps its name; an account
  named "Email" keeps it in bb harness's list of signed-in accounts too
  (a context entry).
- Three strings stay English in Traditional Chinese, so their lines do not
  mix languages: the link "Revoke a device you no longer use" inside an
  English message, and the Account Pooler hub's "not accepting" and
  "· refreshing…".
- README: Traditional Chinese ~4800 strings.
- Traditional Chinese glossary: pool, quota, token, subscription, model
  provider, threshold, failover, port, whitespace, file extension,
  untracked, the diff layouts and render.

## 0.12.72 (bb 0.52.0)

- Brazilian Portuguese and Korean cover the 284 strings of the bb 0.52.0
  snapshot from the built-in plugins' chunks (#159, #161): the settings of
  Account Pooler and bb connect, the Git panel, Automations, bb harness's
  sign-in to a model provider. Open in tier 2 are the same 17 strings as in
  Japanese.
- Both translate the 74 runtime strings of Japanese's list that they lacked:
  status rows the bb server sends ("Context compacted", "Provider rate
  limit reached"), "Change status, currently <status>", "Fast mode", the
  options menus of the new-item buttons.
- Templates in both: the bulk-archive notice "Archived <n> threads", a
  plugin command's description in Settings → Keyboard, "Plugin: <plugin
  id>", and bb harness's sign-in status with its count of models ("Signed
  in with an API key, 3 models"), with an exact entry for each status
  without models.
- bb connect's sentence with remote access off reads as one sentence with
  this bb's address in it, and its sign-in hint as one sentence around the
  private URL (rows), in both. "Sign out of <name>", "Signed in again to
  <name>" and "Couldn't read changes in <repository>" keep the name as
  written (rows, as uk and es in #327, #330); the link "Revoke a device you
  no longer use" and the Account Pooler hub's "not accepting" and
  "· refreshing…" stay English, since the text around them does.
- Glossaries: pool, quota, the Account Pooler's strategies, token, failover,
  subscription, model provider, automation runs and the Git panel's terms.

## 0.12.71 (bb 0.52.0)

- Ukrainian and Spanish translate what Japanese got in 0.12.8 (#161, part
  2): the settings and panels of the built-in plugins that bb 0.52.0
  loads from shared chunks (Account Pooler, bb connect, the Git panel,
  Automations, bb harness sign-in) in `dict/<lang>/src/bb-0.52-04.json`,
  and the runtime strings bb 0.52.0 still renders outside the snapshot,
  71 each in `bb-0.52-05.json` (status rows the bb server sends such as
  "Context compacted" and "Provider rate limit reached", "Change status,
  currently <status>", the "… options" menus, "Fast mode", "offline").
  The other keys of ja's list were translated already by templates (the
  shortcut recorder's "Clear/Reset shortcut for <action>", "<provider>
  update available") or by name hints ("Open GitHub details" on a
  plugin's card).
- Both languages get the bulk-archive notice "Archived <n> threads"
  («Архівовано 5 тредів», «5 hilos archivados») and a plugin command's
  description in Settings → Keyboard, "Plugin: <plugin id>" («Плагін:
  bb--git»; Spanish keeps "Plugin: bb--git" on purpose), as templates;
  bb harness's sign-in status with its count of models, as in 0.12.69.
- Rows in both languages: bb connect's remote-access-off sentence with this
  bb's address in it (as in Japanese), its sign-in hint with the private
  URL, and the texts that end in a name bb puts after them ("Sign out of
  <account>", "Signed in again to <account>", "Connected <account>",
  "Couldn't read changes in <repository>: <error>"), so an account or a
  repository named like one of bb's labels keeps its name; an account named
  "Email" keeps it as its title in bb harness's list of signed-in accounts
  too (a context entry).
- The footer of the Account Pooler's account dialog fits a 390 px phone:
  "Refresh usage" is «Оновити»; there "Sign in again" reads «Увійти»,
  «Entrar» and Spanish "Refresh usage" «Actualizar» (context entries, the
  general words unchanged); the account-selection strategies are short
  enough for their 160 px select.
- Two strings stay English in both languages, so their lines do not mix
  languages: the link "Revoke a device you no longer use" inside an English
  message, and the Account Pooler hub's "not accepting" and "· refreshing…".
- README: Ukrainian ~4800, Spanish ~4750 strings.

## 0.12.70 (bb 0.52.0)

- The composer's mention menu reads a plugin's mention provider's label
  by who wrote it (#312). bb's built-in plugins' providers ("Tasks",
  "Docs", "GitHub issues", "GitHub pull requests"), told by their group's
  heading and the icon of their items (ListTodo, FileText, Github), read
  in the language's words in the heading and now in each item's hint as
  well, the item's label kept as written: «Задачи: TD-2 · Plan» (was
  "Tasks: TD-2 · Plan"), by new templates "Tasks: {name}", "Docs:
  {name}", "GitHub issues: {name}", "GitHub pull requests: {name}" in all
  nine languages. bb's Tasks item's subtitle "<tracker project> ·
  <status>" reads its status again, the project as written («Today ·
  Бэклог»). A third-party provider's label is its plugin's content: its
  group's heading stays as written ("Notes", no longer «Заметки»), like
  its hint; so does a whole group of bb's label where one item shows
  another icon, also a provider named like bb's "Folder" or "Thread
  storage" group. The group is read again when a row comes, goes or turns
  in place.
- The composer's commands menu (`/`, `$`) never translates a command's
  name (#313): bb's "handoff", a skill's "plan", a person's command are
  identifiers. A skill's, a project's or a person's command's
  description and argument hint (and the row's hint that repeats it) are
  their author's words and stay as written; bb's built-in commands'
  descriptions (the group bb heads "Commands") stay translated, also in
  the virtualized list of more than 24 commands. "Start fresh context in
  this thread" (/clear) and "Compact context" (/compact) are translated
  in es, ko, pt-BR, uk and zh-TW too; /clear's description is shorter in
  de, ru and ja, so it fits a 360 px phone's menu («Начать свежий
  контекст в треде», „Kontext im Thread neu beginnen“).

## 0.12.69 (bb 0.52.0)

- Russian, German and Simplified Chinese gain 39 exact entries each for
  strings of the bb 0.52.0 snapshot from the built-in plugins' chunks (#159,
  #161): Account Pooler's account selection and machine tokens, bb
  harness's sign-in to a model provider, and the Git panel's notes
  ("Folder not found.", "Retry resume").
- bb harness's sign-in status of a model provider with its count of models
  ("Signed in with an API key, 3 models", "Signed in with a subscription,
  but this provider offers no models for that kind of sign-in") in these
  three languages.
- The bulk-archive notice "Archived <n> threads" and a plugin command's
  description in Settings → Keyboard, "Plugin: <plugin id>", are templates
  in these three languages, in place of the exact keys "Archived 1 thread",
  "Plugin: bb--git" and "Plugin: live-call".
- Glossaries: account, pool, quota, token, subscription, conversation and
  model provider.

## 0.12.68 (bb 0.52.0)

- The Account Pooler's "Machine tokens" list (the pool's hub settings)
  reads a machine's token in all nine languages (#309): "issued 3h ago",
  "used 5 min ago", "never used" («выдан 3 ч назад», «использован 5 мин
  назад», «не использовался»; „ausgestellt vor 3 Std.“, „verwendet vor
  5 Min.“, „nie verwendet“), every form of bb's relative time ("just
  now", "<n> min ago", "<n>h ago", "<n>d ago") worded as bb's relative
  times read on their own, "used" as in an account's row (0.12.64).
- The Account Pooler's badge "Active" on an account selected for new
  conversations reads as one account (#315): «Активен», «Активний»,
  «Activa», where bb's general "Active" of its lists and filters reads in
  the plural («Активные», «Активні», «Activos»); Portuguese «Ativa»
  agrees with «conta» (the general «Ativo» is singular already). A
  context entry of the badge's markup (`account-active`); German,
  Chinese, Japanese and Korean keep the general word.
## 0.12.67 (bb 0.52.0)

- The skills plugin's texts around a name read in all nine languages
  (#245), the name as bb wrote it: a skill's badge in its library row and
  on its page ("<skill> is shared by Claude Code, Codex", "… is included
  with Bb git (bb plugin)", "… is BB Official", "… is imported from …")
  and the "Included" badge's tooltip; "Read by <providers>", "Bundled with
  <provider>"; the registry card's byline "by <source>", its counts
  ("41 stars", and bb's short "1.2K installs", "3.4M stars"), the
  placeholder "Loading <skill>" while bb forks it; a file's "Failed to
  load <path>.", the path's "Copy skill path: …" and "Open … in a new
  tab"; the delete dialog; and the notes of a search, "No skills match
  "<search>"" (also the plugin catalog's "No plugins match "<search>"").
  A skill's name in its library row is kept as written, like its page's
  heading.
- Plugin switches that bb words with the plugin's id (#246): an installed
  plugin's card ("Enable account-pool", "Disable acme (error, not
  running)") and the header of its settings say the plugin's name as the
  card or the heading shows it («Включить плагин «Пул аккаунтов»»); the
  first-run guide's plugin cards ("Turn on <plugin>", "Enable <plugin>");
  the toast after a marketplace is added ("Added <marketplace>", "<n>
  plugins listed. Adding a marketplace installs nothing.") and the title
  of the dialog that removes one, the marketplace's name as written.

## 0.12.66 (bb 0.52.0)

- Tests only, nothing changes for the user (#301). The check that every
  row entry fills its slots on bb's DOM runs one case per entry instead of
  one per language, and so does the check that `bb i18n translate` names
  `core.json` for every core entry: under host load the per-language cases
  passed vitest's 5 s timeout, and a failure now names the entry. The row
  entries' cases let the test worker's event loop turn between them, so
  vitest's own RPC calls no longer time out ("Timeout calling
  onTaskUpdate") in that file under load.

## 0.12.65 (bb 0.52.0)

- A row never takes its pieces from separate controls (#164): a
  translated piece in a button, a link, or an element with the role of
  one control (an item of a list, a menu or a tree, a tab, a checkbox, a
  radio, a switch) has the whole row in that control. In the Git panel's
  branch list, branches named "New" and "branch" side by side read as two
  labels, as each does alone, no longer as «Новая ветка» with the
  button's `title` and value still "branch". The branch picker's own
  "New branch" (one button, two spans) stays one row, and a value in a
  control of its own (a thread's link, the recipient's mention after
  "Sent to") still completes the row around it. A link that gets or
  loses its address, or an element that gets or loses a control's role,
  both at once too, has the rows around it read again.
- A row word whose row is held by a row before it, or that finds no row
  while bb's moved row is checked, waits where it looked, as on a first
  render (#250). When bb takes that row apart in the same update, the
  word takes its row: "Waiting for approval to run New", changed off the
  page and put back beside "branch assigned to parent", now reads
  «Ожидание одобрения other to run Новая ветка назначено parent», as a
  first render does, whatever order bb puts the rows back in and whether
  the second row stood there already, also where the word was read
  earlier in the same update and where the first row's element grew too
  large to read whole. README → Known limitations no longer lists it,
  and lists two narrower cases instead (#311, #317).

## 0.12.64 (bb 0.52.0)

- The Account Pooler's account state reads in all nine languages, in an
  account's row and in its details dialog (#300): "Exhausted", "Held",
  "Exhausted · resets in 2h 5m" («Лимит исчерпан · сброс через 2 ч
  5 мин»), "Exhausted · resets in 45m", "Exhausted · resets Dec 22",
  "Held · retry at 14:05" („Pausiert · erneuter Versuch um 14:05“). The
  reset is worded as in the window lines of 0.12.61; the date and the
  time stay as the browser writes them. A Codex window named by its
  length, "3 hour", "30 minute", "2 day", reads too («3 часа»).
- An account's row: "used 3h ago" after the state reads as one sentence
  («использован 3 ч назад», „verwendet vor 3 Std.“), for each form of
  the time (#306).
- An account's plan in the Account Pooler ("Max", "Ultra", "Pro", …), its
  badge in the row and in the details dialog, stays as the provider names
  it, as on Settings → Usage (#307); "Max" read «Максимальное» before.
  bb's own "API key" and "OAuth" there keep their translation.
- While translating, the Account Pooler's row keeps a longer state in its
  column, where it wraps (at a wide row it ran into the windows'
  percentages), and the details dialog's badges wrap on a phone: two CSS
  rules, taken out again when translation is turned off.

## 0.12.63 (bb 0.52.0)

- The composer's mention menu (`@`): a thread's relation badge "parent"
  and the short "same env" of a narrow menu read in every language
  (#302), like "child thread": «родительский тред», „übergeordneter
  Thread“, „gleiche Umg.“; so does the relation in the row's hint
  "<title> · <project> · parent". "parent" is a context entry of the
  badge's markup, so a lone "parent" elsewhere keeps its reading.
- A plugin's mention provider's item there (an issue, a document, a
  task) keeps its label, its subtitle and its hint "<provider>: <label>"
  as written (#303), told by the row's slots and bb's hint, whatever its
  icon: a task "Today" no longer reads «Сегодня». A command's row in the
  `/` menu, the same row with the command's name or description as its
  hint, reads as before.

## 0.12.62 (bb 0.52.0)

- The composer's mention menu (`@`) keeps every name a person gave in
  bb's own rows (#295; a plugin provider's items are #303), told by
  bb's icon and the row's slot, never by the text: a
  section's name (a section "Today" read «Сегодня»), a file's and a
  folder's name and the parent path its row trails with, an
  attachment's name, and the project a thread's row trails with. Their
  hints are translated around the name ("Section: <name>",
  "Attachment: <name>", "Folder: <path>", "Thread storage: <path>",
  new templates in every language); a thread's hint "<title> ·
  <project> · <relation>" keeps the names and translates only the
  relation, as its badge reads. bb's group headings and notices stay
  translated.

## 0.12.61 (bb 0.52.0)

- The Account Pooler's details dialog: the line under each usage window,
  "42% · resets in 2h 5m · other accounts preferred from 98%", reads in
  all nine languages (#241): «42% · сброс через 2 ч 5 мин · с 98%
  предпочитаются другие аккаунты», „— · andere Konten bevorzugt ab 98%“.
  bb writes it as several text nodes, so it is a row entry per form of
  the reset ("resets in <h>h <m>m", "resets in <m>m", "resets <date>")
  and one without a reset; the reset is worded as in the usage views. The
  usage ("42%", "—") and the date stay as bb wrote them.

## 0.12.60 (bb 0.52.0)

- The descriptions of a provider's update notices in the compose area
  read in all nine languages (#293): "0.30.1; required 0.40.0+",
  "0.30.1; requires a newer version", "0.30.1; newer release available"
  («0.30.1; нужна версия 0.40.0+»), also with bb's "Installed version
  unknown" for the version, and "Installed version unknown -> 0.41.0".
  The versions stay as written; "0.30.1 -> 0.41.0" has no words and stays
  as it is.
- The composer's notice for the chosen provider when its CLI is missing
  or too old reads in all nine languages (#294): its title and
  hint "<provider> not installed" / "<provider> update required" («Pi не
  установлен»), its description "Install <provider> before starting a
  thread." / "Update <provider> before starting a thread." with bb's
  version sentence after it ("Installed 0.30.1; version 0.40.0 or newer
  is required.", "Version 0.40.0 or newer is required."), and its button
  "Install <provider>" / "Update <provider>", which bb shows when it has
  an install action for the provider. The title and the button are
  name hints of a new place, `provider-notice`: they read only in that
  notice, where the description names the same provider, so the same
  words elsewhere ("Task deploy is not installed", a plugin's install
  button) are untouched. The provider's name stays as written.
- Glossaries: the decision item of name hints lists the new entries.
- dict/source/templates-excluded.json: six shapes leave the group not
  looked at yet; "{} {} before starting a thread." (the verb is bb's
  helper's) gets a group with its reason.

## 0.12.59 (bb 0.52.0)

- Settings → Archived threads keeps a person's project's name in the
  header of its group (#288): a project "Plan" read «План», "Personal"
  «Личное». bb links the group's threads into the project
  (`/projects/<id>/threads/…`), and a thread of Personal without it, so
  the header is a name exactly where its threads lead into a project;
  bb's Personal and bb's "Unknown project" stay translated.
- The group's count ("1 thread", "3 threads") is translated in every
  language with its plural forms (#289): bb writes it as three text
  nodes, now a row of `rows.json`.
- The composer's mention menu (`@`) keeps a project's name in its row
  and in its hint "Project: <name>" (#291), also for a project named
  like bb's choices ("Agent chooses", "No project", "Personal"); a
  workspace folder's row (the same Folder icon) keeps its name too. bb
  lists its Personal there with the same markup and name as a person's
  "Personal", so it reads "Personal" as written.

## 0.12.58 (bb 0.52.0)

- The GitHub plugin's counts and small words around an issue and a pull
  request read in every language (#290): the headings "Activity · 3"
  («Активность · 3») and "Files changed · 5" („Geänderte Dateien · 5“,
  bb's "+12 −3" after it as written), a pull request's change summary
  "+12 −3 · 5 files" in its header with the count's plural form
  («+12 −3 · 5 файлов», «· 21 файл»), the link "details ↗" after a
  check's name («подробнее ↗») and the badge "⚡ agent" of a thread linked
  to an issue or a pull request («⚡ агент», «⚡ агент 2»; Japanese,
  Traditional Chinese and Korean keep bb's "⚡ agent": their words are
  much wider, and bb lines every linked thread's badge up beside the
  list's title without wrapping or shrinking them). The last two were listed in
  `dict/source/not-ui.json` by mistake. Check names, labels and titles
  beside them stay as written.

## 0.12.57 (bb 0.52.0)

- The customize lists' hints beside a row's drag handle read in all nine
  languages (#243): "Show <label> in sidebar" (the checkbox of the
  sidebar's customize lists and of the thread list's groups), "Show
  <label> in footer" (Settings → Sidebar footer), "Add <label> to footer"
  and "Remove <label> from footer" (the footer's customize list) →
  «Показать «Серверы» на боковой панели», „„Server“ zur Fußzeile
  hinzufügen“. They are name hints of the place `sortable`, like the
  handle: the row's handle tells the label, which reads as the row shows
  it, bb's own in the language's words, a section's or a project's name
  ("Settings", "QA section") as written. The 25 exact keys of the footer's
  buttons in de, ja, ru and zh-CN are gone; they would rename a section or
  a plugin's item of the same name.
- A provider's CLI notices in the compose area read in all nine languages
  (#244): "<provider> CLI not installed" («CLI Pi не установлен»), its
  description "Install <provider> so bb can start <provider> sessions."
  and "<provider> update needed", the provider's name as written.
- Templates: a `{name}` may stand twice where bb writes the same name
  twice; the template matches only where both are the same text.
- Glossaries: "footer" in every language's table; the decision item of
  name hints lists the new entries.
- dict/source/templates-excluded.json: the seven shapes leave the group
  not looked at yet.

## 0.12.56 (bb 0.52.0)

- The composer's project button keeps a person's project's name as
  written (#282): on the new thread screen and in Settings → Archived
  threads' project filter a project "Plan" read «План», "Personal"
  «Личное». Its full and compact labels after bb's Folder icon are a
  name now. In the filter bb's Personal and "All projects" are led by
  Folder too and bb keeps the selection in React state only: the menu,
  open or closing (on a phone its drawer, which stays), tells them from
  a person's project of the same name (the item with `aria-current`, its
  `data-value`), and the selection is remembered for the button, also
  when the project is renamed or the language changes. Where the markup
  cannot tell (the menu never
  opened, or two projects named "Personal" and the menu gone before it
  showed which), the label is kept as written, Personal too; "All
  projects", where the filter starts, stays bb's.
- bb's own choices in the project button's hint read whole in every
  language (#283): "Project: All projects", "Project: Agent chooses",
  "Project: Loading projects…", "Project: Work in a project", "Project:
  No project" (now in all languages) and "Project: Personal" (now in es)
  agree with the label shown («Проект: Все проекты», not «Проект: All
  projects»).

## 0.12.55 (bb 0.52.0)

- The GitHub plugin keeps what it shows of GitHub as written (#257): an
  issue's or a pull request's title (in the list, heading its page, in the
  pull request picker of a thread's "GitHub PR" tab), a label (in the
  list, a pull request's header, an issue's or a pull request's aside, the
  menu that edits labels), a check's name, a changed file's and a review
  thread's path, a pull request's branches, and a login after its avatar
  (an author, a commenter, a reviewer, an assignee, the menu of assignable
  users, the `title` of a row's assignees). A title "Settings", a label
  "Done" or a title "#12 closed" (the toast's template) no longer reads
  «Настройки», «Готово» or «Задача #12 закрыта»; the user's entries reach
  none of them. bb's own words beside them stay translated ("Checks",
  "Labels", a review's state, " (you)" after the viewer's login).
  Repository names stay as written too (the crumb above a title, the
  picker, the selects of a repository), even when they match a user's
  entry ("CI/CD").
- The GitHub plugin's sentences around a count, a login or a time read in
  every language (#253): the page header's sync line ("3 repos · synced 5m
  ago", "… synced never" → «3 репозитория · синхронизировано 5 мин
  назад»), a body's first line ("<login> opened this issue · updated 5m
  ago", the login as written), the checks' summary ("12/14 passing · 2
  failing" → «12/14 пройдено · не пройдено: 2») and the toasts after
  "Assign to me" and "Unassign me" ("Assigned to #12" → «Задача #12
  назначена на тебя»).
- The column "Updated" of the GitHub plugin's list shows a short time
  where the language's general one would wrap in its 56 px (#254):
  Russian «12 ч», Ukrainian «12 год», German „12 Std.“, „3 Tg.“, Spanish and
  Brazilian Portuguese "12 h", by new entries of `patterns.json` with
  `"place": "github-list-time"` that hold in that column only; every other
  time keeps the general form («12 ч назад»). Chinese, Japanese and Korean
  times fit and stay as they are. German shows an issue's closed state on
  the list's state button as „geschl.“, which fits its column; its hint
  and its menu keep „geschlossen“.

## 0.12.54 (bb 0.52.0)

- The Diff toolbar's summary of a cut-off or a filtered diff reads in all
  nine languages (#236): "300+ files · shown +12 -3" («300+ файлов ·
  показано: +12 -3», „300+ Dateien · angezeigt: +12 -3“, as short as
  bb's, which clips the summary at phone width), "300+ files" alone,
  "12 of 300+ files" («12 из 300+ файлов», „12 von 300+ Dateien“) and its
  hint "12 of 300+ changed files match the filter" («Изменённых файлов, подходящих под фильтр: 12 из 300+»). The
  count before "· shown" and the total of a filter take their plural
  forms; bb's insertions and deletions stay as written. A row for the
  cut-off summary's two texts, templates with and without bb's "+" for
  the filter's; "· shown" stays in dict/exclude.json, so it is never
  translated alone.
- The Monaco editor's file list that a filter leaves empty reads in all
  nine languages (#237): "No files match “src”" → «Нет файлов, подходящих
  под «src»», „Keine Dateien passen zu „src““, 「「src」に一致するファイルはありません」,
  the filter as typed, in each language's quotes.
- dict/source/templates-excluded.json: the four shapes leave the group
  not looked at yet; the filter's two, whose optional "+" the shape check
  reads as a placeholder, get a group of their own with the reason.

## 0.12.53 (bb 0.52.0)

- A person's project named "No project" or "Personal" keeps its name in
  its hint "Project: <name>" in every language (#279): the `title` of the
  project's display under a thread's composer and in an automation's
  prompt, and the `aria-label` of the composer's project button on the
  new thread screen got bb's word from the exact entries "Project: No
  project" and "Project: Personal" (ru «Проект: Без проекта», «Проект:
  Личное»). The name is read from what bb shows there, the protected
  display of #262 and the button led by bb's Folder icon, so bb's own "No
  project" choice and Personal in Settings → Archived threads keep their
  translated hints; the button's hint is read again when bb turns only
  its icon. No dictionary changed.

## 0.12.52 (bb 0.52.0)

- A machine's lifecycle messages with a value in them read in every
  language (#268): `Machine resume failed: <error>`, `Machine suspension
  failed: <error>`, `Needs recovery: <error>` (also with the recovery hint
  of an environment, `… Inspect its folder, then run bb environment
  cleanup <id> --recover.`), the machine provider's failure `The "<id>"
  machine provider (plugin "<plugin>") failed: <error>`, `Creating
  <provider>…`, and Settings' own `Cleanup failed: <message>` of several
  machines («Не удалось возобновить работу машины: sandbox sb-1 not
  found»). The words around the value are translated; the error stays as
  written unless it is one of bb's own messages as a whole ("Cleanup
  failed: Environment cleanup failed" → «Очистка не удалась: Не удалось
  очистить окружение»), and provider ids, plugin ids and display names
  stay as bb wrote them. In the machine's status line, its notice and its
  entry among the issues in Settings. The machine's wait reason among the
  steps of a thread's setup stays English with the rest of that
  transcript.
- Templates take a `{message}`: a server's or a provider's message, one
  line of up to 240 characters like a `{label}`, translated only as a
  whole (one of bb's own messages) and never split at ` · `, so a word of
  bb's inside an error ("ssh exited 1 · Retry") stays the error's.
- A machine's name in Settings' card of several machines that need
  attention is kept as written, also one that reads like bb's text
  ("Creating Lab…", "Settings").
- `npm run strings` reads what a top-level server function returns where
  its result is a machine's `statusMessage` (`needsRecoveryMessage`), with
  the string constants its template names spelled out (declared once and
  never assigned again): bb 0.52.0's template snapshot gains `Needs
  recovery: {}` and `Needs recovery: {} {}`.

## 0.12.51 (bb 0.52.0)

- A work summary of several concepts reads in the interface language in
  all nine languages (#263): "Explored 3 files, 1 search, edited 2 files,
  ran 1 command", the usual header of a closed step after a turn, as one
  text node («Исследовано: 3 файла, 1 поиск; изменено: 2 файла;
  выполнено: 1 команда», „Erkundet: 3 Dateien, 1 Suche; bearbeitet: 2
  Dateien; ausgeführt: 1 Befehl“, 「探索しました：3個のファイル、1回の検索、編集しました：2個のファイル、実行しました：1件のコマンド」),
  as a group's header (the verb and the rest) and in the row's hint, with
  the status of its steps where there is one.
  - The templates read such a summary concept by concept, each by a
    template of counts, and join the translations as the language writes
    them: "; " in Russian, Ukrainian, German, Spanish and Brazilian
    Portuguese, "，" in Chinese, "、" in Japanese, ", " in Korean; a
    concept after the first starts lowercase, in German only where it
    starts with its verb („Plan 2-mal aktualisiert“ keeps its noun's
    capital). A summary with a concept no template reads stays English
    whole: "Ran {name}" no longer takes "2 commands, explored 1 file" for a
    name. Only bb's shape is a summary (each concept a verb and counts):
    a command or a section named "Ran npm test, edited 2 files" reads as
    before. A summary past a label's 240 characters is read too.
  - A group's header shows its first concept's row, the later concepts
    after its last piece (`rows.ts`: a row's last slot takes a piece that
    goes on with them).
  - New templates for the concepts that had none, done and in progress:
    created, deleted, edited and renamed files, viewed and generated
    images, subagents, tools and plugin steps running, plan updates ("Updated
    plan 2 times"), web research ("Researched 2 search queries, 1 web
    page"); count templates for search queries and file changes; approval
    groups of several kinds ("Waiting for approval on 1 command, 2 file
    changes", "Denied 1 command, 1 tool"). Rows for the group headers of
    plan updates ("Updated" + "plan 2 times", which read 更新日時 in
    Japanese), web research and approval groups, "Denied" included; and
    where a group header's bare verb agrees with no count: Russian
    deleted, renamed and generated groups («Удалено:» + «2 файла», not
    «Удалён 2 файла»), Ukrainian «Генерує», German „Läuft:“, „Wird
    angesehen:“, „Wird erzeugt:“, „Wird umbenannt:“, Spanish «Ejecutado:»,
    «Ejecutando», «Creado:» and the other participles with a colon,
    Brazilian Portuguese «Executando», «Criou» and the other preterites. A
    count template for plugin steps, the rest after "Ran" when a plugin
    step comes first.
  - The template matcher skips a template whose English starts with
    another character than the label: a label that reaches the templates
    is looked up about a third faster than before, with 44 more English
    templates per language.
  - The stale exact entries "Edited 1 file" and "Edited 2 files" (Russian,
    German) read as the new template does.

## 0.12.50 (bb 0.52.0)

- A project's name under a thread's composer and in the footer of an
  automation's prompt stays as written in every language (#262): bb's
  display of the project (`[data-option-display]` led by its Folder icon)
  showed a project named "Plan", "Docs", "Build" or "Edits" in the
  language's words. Its hint ("Project: <name>") is still translated by
  its template, which keeps the name (a project named "No project" or
  "Personal" still gets bb's word there, #279), and bb's words beside it,
  the environment, the permission mode's "Edits" and Plan Mode's "Plan",
  still are. No dictionary changed.

## 0.12.49 (bb 0.52.0)

- The child threads card's toggle reads in every language (#270): its
  hint for screen readers "3 active child threads" («Активные дочерние
  треды (3)», „3 aktive Unter-Threads“), worded like the card's "Collapse
  3 child threads", and, while a child waits for an answer, "3 active
  child threads, needs input: <title>: <question>" with bb's words
  translated and the child's title and question kept exactly as written,
  at any length and on several lines (a private-use stand-in in their
  place while the template reads the rest).
- The status word of a single timeline row that failed or was
  interrupted reads in every language (#271): "Ran command npm test 3s
  error" → «… 3s ошибка», „… 3s Fehler“, 「… 3s エラー」, with the words of
  the work summary's status (#264). A context entry of a new shape
  (`markup: timeline-row-status`, the decoration's last span in a row's
  title) translates it, not a general key: a plugin's lowercase "error"
  stays as written. The row's hint "(error)", "(3s, error)" is read like a
  summary's where the row shows one of bb's labels alone («Не удалось
  сгенерировать изображение (ошибка)», «Файл прочитан (3s, ошибка)»); a
  row with an agent's command, path or description keeps its hint as
  written, and a provider's label alone ("Read file") with a status is no
  longer taken for one.

## 0.12.48 (bb 0.52.0)

- The snapshot of a bb release lists bb's label templates (#198), so a new
  one no longer turns up only by chance. `npm run strings` reads the
  template literals with a value in them under the filters and ranking of
  the strings and writes them, by shape (`{} processors`, `{} warm
  worktrees on {}`), to `dict/source/bb-templates.jsonl`, apart from the
  strings: 1541 in bb 0.52.0. It prints the templates a release added and
  removed, and with `npm run dict` it warns about each template that no
  language's template covers and `dict/source/templates-excluded.json`
  does not exclude. That list starts with the errors of the syntax
  highlighters (95) and the 1325 templates of bb 0.52.0 nobody has looked
  at yet (#273). No dictionary changed.

## 0.12.47 (bb 0.52.0)

- German, Spanish, Japanese, Korean, Brazilian Portuguese, Ukrainian and
  both Chinese: the thread-page labels #258 translated for Russian (#261).
  - The compact label of the permission mode "Accept Edits" in a narrow
    composer, "Edits", keeps the word of each language's full label:
    „Bearbeitungen“, «Ediciones», 「編集」, “편집”, «Edições», «Правки»,
    “编辑”, 「編輯」.
  - A provider's session mode "Build" (OpenCode's default agent, next to
    "Plan") pairs with each language's Plan: Build in German, Spanish and
    Brazilian Portuguese, as OpenCode's own docs in those languages name
    the agent; ビルド, 빌드, «Збірка», 构建, 建置 elsewhere, the word of a
    build in each dictionary. The mode button's hints "Session Mode:
    Build" and "Session Mode: Plan" read like the button, and the six
    languages that lacked them get the other hints too ("Session Mode:
    build", "Session Mode: Code", "Session Mode: Bypass Permissions"), each
    reading like its button; their dictionaries also get the button
    "Bypass Permissions", the glossary's term.
  - The workspace's open button and its command, "Open folder in Sublime
    Text (⌘ O)" and "Open folder in Sublime Text", have templates; the
    app's name and its shortcut stay as bb writes them.
  - Each glossary's "Permission modes" section becomes "Permission and
    session modes" with the compact label, Build and Session Mode.

## 0.12.46 (bb 0.52.0)

- A work summary's status of its steps reads in the interface language in
  all nine languages (#264): "1 error", "3 errors", "1 interrupted" and
  "2 errors, 1 interrupted" after a summary in the timeline («2 ошибки,
  прервано: 1», „2 Fehler, 1 unterbrochen“, «2件のエラー、1件の中断»), each
  count with its own plural form. New count templates `{n} error|{n}
  errors` and `{n} interrupted`, and a lone `{list}`: a template of counts
  that bb joins as a label of their own, whose words are its items'. The
  row's hint, which holds the status in parentheses after the summary
  ("Ran 2 commands (1 error)"), is translated in two parts and joined again
  («Выполнено: 2 команды (1 ошибка)», «已运行 2 条命令（1 个错误）»); where
  the summary stays English, so does the hint, rather than "Ran {name}"
  reading "2 commands (1 error)" as a name. The status word of a single
  row ("error", "interrupted") stays English (#271).

## 0.12.45 (bb 0.52.0)

- The sidebar's toggle of a thread with child threads keeps the thread's
  title whole in all nine languages (#154). bb writes its hint as
  "Collapse <title> threads", so a thread titled "3 child" got the words of
  the child threads card of a thread with three children, "Collapse 3 child
  threads", and the card's count template read it as a count («Свернуть
  дочерние треды (3)»). The toggle is now read like the buttons of a
  group's header: a template must put the row's title back whole
  («Свернуть треды «3 child»»); the card keeps its count. No dictionary
  changed. A name that is also one of the hint's words (a thread titled
  "threads" or "Collapse Collapse", a section named "section": "Collapse
  section section") is read at the place that makes it a name; in a
  group's header such a hint used to stay English.

## 0.12.44 (bb 0.52.0)

- A machine's lifecycle message is translated in all nine languages (#174):
  the text bb's server writes while it pauses, resumes or removes a machine,
  in the machine's status line ("Pausing · Saving the filesystem before
  terminating compute. · Linux · paired 2m ago" → «Приостановка · Сохранение
  файловой системы перед остановкой вычислительного ресурса. · Linux ·
  сопряжена 2 мин назад»), the notice below it and its entry among the
  issues in Settings. The snapshot of bb's strings now reads these messages
  from the server bundle (`statusMessage` of `updateHost`/`insertHost`) and
  the steps providers report (`report.step(…)`, the Modal sandbox's
  "Snapshotting the filesystem…", the manual machine's enrollment steps, also
  each branch of a conditional step), so a new bb release brings its new
  messages along: 15 strings in bb 0.52.0. Spanish and Brazilian Portuguese
  word a cloud machine's compute as «recursos de cómputo» and «recursos
  computacionais», also in the existing warning about removing a machine.
  A message with an error inside ("Machine resume failed: …") stays
  English, the line around it translated.

## 0.12.42 (bb 0.52.0)

- Exploration headers that count several kinds read as one translated label
  in all nine languages (#122, contributed by themaddoxed in #260):
  "Explored 2 files, 1 search" («Исследовано: 2 файла, 1 поиск»), "Exploring
  1 file, 2 searches, 5 lists". A new placeholder, `{list}`, takes the
  counts bb joins with `, `; each is translated by the language's count
  template ("{n} file|{n} files", "{n} search|{n} searches", the new "{n}
  list|{n} lists"), so every count takes its own plural form. Chinese and
  Japanese join the counts with 、. The header of a closed step, one text
  node, takes the templates "Explored {list}" and "Exploring {list}"; a
  group's header, the verb and the counts as two pieces, takes row entries
  of the same words. A summary that also names other work ("Explored 3
  files, 1 search, edited 2 files, ran 1 command", #263) stays English:
  entirely as a closed step's header, after the verb as a group's.

## 0.12.41 (bb 0.52.0)

- Settings search: when two entries of a dictionary have English words and
  a translation that read the same to the search, the index keeps the better
  one instead of the first (#167): a label over a message or a collected
  piece of a longer text (`Loading models` over `: Loading models...`, so a
  query lists it among the labels, ranked by its translation), then a key
  without punctuation in front (`Archived` over `(archived)`), then the key
  with less punctuation (`Creating…` over `Creating...`); otherwise the
  first stays. The list then shows the kept entry's translation, without
  the other's punctuation. Building the index costs the same.

## 0.12.39 (bb 0.52.0)

- Russian, three labels of the thread page that stayed English (#258,
  contributed by themaddoxed in #259):
  - The compact label of the permission mode "Accept Edits" in a narrow
    composer, "Edits", reads «Правки», the word of the full label
    «Принятие правок».
  - A provider's session mode "Build" (OpenCode's default agent, next to
    "Plan") reads «Сборка», and the mode button's hints "Session Mode:
    Build" and "Session Mode: Plan" read «Режим сессии: Сборка» and
    «Режим сессии: План», like the button.
  - The workspace's open button and its command, "Open folder in
    Sublime Text (⌘ O)" and "Open folder in Sublime Text", have templates;
    the app's name stays as bb writes it.
  - The glossary has a section for the composer's permission and session
    modes.

## 0.12.38 (bb 0.52.0)

- The GitHub plugin's filter and list of issues (#235), in all nine
  languages:
  - The hints beside the search qualifiers ("state — open, closed,
    merged", "assigned user, or @me", "opened by", "has label", "in
    repository", "missing — assignee, label") are context entries of a
    new `markup` shape, `github-suggestion-hint`: the span beside a
    suggestion's value, so a label or a title of the same words keeps
    them. The qualifiers and the values the hints list (`open`, `@me`,
    `assignee`, `label`, …) stay English: they are what one types, and
    the suggestions keep them as written (#238). The hints stay about as
    short as bb's English, so a phone's list still shows the qualifier.
    "opened by" left `dict/exclude.json`: bb 0.51 and 0.52 write it only
    as that hint, a whole label.
  - The `aria-label` of an issue's state button ("Change issue #12
    state, currently open" / "… closed") has a template per state, its
    word agreeing with the language's word for an issue like the
    button's own word (#221).
  - The toasts after an issue's state changed ("#12 closed", "#12
    reopened") have templates; they are runtime strings, not in the
    snapshot.
  - The choices of an issue's state, the dot and "Open" or "Closed", in
    the menu of the list's state button and in the select on an issue's
    page read as the issue's state (Russian «Открыта», «Закрыта»), where
    the general "Open" is the action («Открыть»): a new `markup` shape,
    `github-issue-state-choice`.
- The list's uppercase column header "Assignee" (#240), 80 px wide, is
  shorter where the general word runs into "Status": ru and uk «Кому»,
  es «Asignado», pt-BR «Atribuído», context entries of a new `markup`
  shape, `github-list-header`; "Assignee" elsewhere, a label too, keeps
  the general word.

## 0.12.37 (bb 0.52.0)

- A row's value that bb renders after the row's words joins the row
  (#227): the Monaco prompt's file name filled into an empty text or added
  between "Open " and " and discard your unsaved changes?" later, at any
  depth or next to an icon's title, and the recipient's mention after
  "Sent to" that comes later or gets its title later. Before, such a value
  was translated as a label of its own («Открыть Настройки and discard
  your unsaved changes?») or the row stayed English. When bb adds or
  removes a node, turns a text from whitespace into words or back, or
  changes a text so that it fits other row slots ("Settings" three
  elements down turned into "branch" after "New"), in an element where a
  row's word looked for its row and found none, the row's words there look
  again, whether or not the value has a translation, and a word of ours bb
  moves into its row does too. The element of a row taken apart is read
  whole, so words bb adds around a row make the longer one («Показаны
  первые строки: 1 из 2 в файле.», not "Showing the first 1 из 2 lines."),
  and a piece bb moves out of its row reads as a label again, also after
  bb took the row's element off the page, or joins the row it lands in (a
  mention bb moves on to another "Sent to", whatever order the browser
  gives the row it left, or one that stayed where bb rendered "Sent to"
  anew off the page), and a row bb moves back after it changed it off
  the page (a file name emptied, a mention's mark dropped, a space
  unlocked) reads as a first render of it, and so does a row bb puts back
  with its own nodes after it showed others in its element; a text bb
  emptied off the page and fills while the plugin writes a hint (a custom
  element's callback) counts as filled, and so does a text such a
  callback puts into a row that bb fills before the next update. Every
  row word looks for its
  row first without writing, a row word bb adds takes the pieces of a row
  after it wherever bb adds it, and a row's fixed value that reads as
  another row's word takes that row where a first render does (a thread
  named "branch" when bb adds "New" before it, fills the row's texts in
  another order or moves the row next to "New"), unless a row read before
  it holds "New", and a count of the long file's note stays the row's
  value when bb fills the note in another order, also with the user's
  entry for the count, and "1 of 2" takes its count where bb lifts it
  nearer to "1 of" off the page («1 из 2 to fix», not "1 of 2 требуют
  исправления"); the page then reads as a first render of it. Two
  standing rows bb moves together write nothing, nor does a row bb moves
  after its timer ticked or its command changed, also in the same update,
  nor one after which bb adds a space to a long space or a letter to a
  long message while the plugin writes a hint; a moved row the plugin
  cannot find again as it was (its first piece three elements down) is
  read again as on a first render. Only the elements above a change are
  looked at, once per update, each read once: a list of labels, an
  agent's streamed words or a count that ticks read no row. A text bb
  changes away from rows is not read at all, nor is its old text: a long
  message bb streams, adds, empties or takes off the page costs a walk up
  the elements above it. A long message a row reads is never copied and
  is searched for a word once per update (a terminal's escape
  code after it counts as a word); a timer keeps one row however often bb
  renders the row anew. A
  list of row words that wait (fifteen "Open" buttons) is read once when
  bb adds a label to it, and eighty "Open" buttons bb adds at once take a
  fifth of the time they did: an element larger than a row (more than 64
  texts or 256 elements) is left before its pieces are looked at closely,
  an icon's paths are not walked through, and the slots a text fits are
  worked out once.
- A text bb changes between a row's pieces dissolves the row in any
  element of the row's (#228), such as a `<span> </span>` bb writes a word
  into: before, only a text right in the row's element did, so languages
  that keep the spaces between slots (Russian, German, Spanish, …, and
  every language with the user's word for a piece) kept the row around
  the new text and held its value. A fixed piece bb changes, and a text
  before or after the row (a timer), keep the row standing and write
  nothing, unless bb empties or fills them or they now fit other row
  slots.

## 0.12.36 (bb 0.52.0)

- The hints around a plugin's, a skill's or a row's name that #195 left
  English read in all nine languages (#208, #162), the name as its place
  shows it: a built-in plugin's in the language's words, a third-party
  plugin's, a skill's and a person's as written.
  - The plugin catalog card's install button in every state ("Install
    <plugin> — 41 installs", "… — New", "<plugin> installed — Built in",
    "Cancel installing <plugin>", "Cancelling <plugin> install") and its
    tooltip ("Install <plugin>", "Installing <plugin>. Click to cancel.").
    A name hint may now hold one `{label}`: bb's own words beside the
    name, here the count or the state after " — ", read piece by piece
    like a template's `{label}`; the new template "{n} install|{n}
    installs" gives the count.
  - An installed plugin's card ("<plugin> plugin details") and the row of
    the banner of plugins that are not running ("View details for
    <plugin>"), place `plugin`.
  - A skill's card in the skills registry ("View details for <skill>",
    "Fork <skill> into a new bb skill" and its tooltip "Fork <skill>"),
    place `skill`; the card's title keeps the skill's name as written.
  - The drag handles of the lists sorted by dragging ("Reorder <label>"):
    the sidebar's and the footer's customize lists, the new tab page's
    actions, Settings → Sidebar footer, the providers and the project
    Personal, a new place `sortable` whose name is the row's label as the
    row shows it.
  - A plugin marketplace's row in Settings → Plugin marketplaces ("Enable
    <marketplace>", "Refresh <marketplace>", "Remove <marketplace>"), a
    new place `marketplace` whose name is the row's display name, kept as
    written in the row too.
  - The focusable wrapper around an automation's switch that bb turned
    off with a reason ("Disable <automation>. Already ran. Edit to
    reschedule."): the switch's entry with bb's reason as its `{label}`,
    the reason after the switch's own hint only (a place may now tell the
    label its hint holds).
    uk, es, pt-BR, ko and zh-TW translate the reasons now too ("Already
    ran. Edit to reschedule.", "Missed its run time. Edit to
    reschedule.", "Add a prompt before changing this automation.").
  - A custom section's, a project's or a machine's name in the thread
    list's customize list ("Customize list") is kept as written, in the
    row and in its handle; bb's own groups there read in the language's
    words.
  - A hint whose name bb writes after it (a marketplace's row, the
    banner's row, a row of a list sorted by dragging, the label at any
    depth of the row) is read again when the name comes; a marketplace's
    title is kept as written once its id comes beside it.
- Templates read a count grouped with dots ("1.000 installs",
  "1.000.000 installs") as a whole number where the browser's own number
  format groups so (German, Brazilian Portuguese, …): bb writes the
  catalog's install counts with `toLocaleString`.
- Templates for bb's hints around its own labels and a person's keys
  (#162): the shortcut recorder ("Record shortcut for <action>, current
  shortcut <keys>", "… unassigned", "Recording shortcut for <action>. …",
  "Clear shortcut for <action>", "Reset shortcut for <action>"), the sort
  menus ("Sort: <column>, ascending"), "<provider> update available" and
  "Fork <skill> into a new bb skill" on a skill's page.
- Removed the exact keys that translated a plugin's name inside its hint
  (ru, de, zh-CN: "Open Memory details", "Memory plugin details",
  "Workflows settings" and the rest of that class) and the footer items'
  "Reorder …" keys (ru, de, zh-CN, ja): the places above give them, and a
  third-party plugin or a section of the same name keeps its name. The ru
  keys "Sort: Plugin name, ascending" and "Sort: Automation name,
  ascending" went too: they named the column in other words than its menu
  item and its descending sort, which the template now gives alike.

## 0.12.35 (bb 0.52.0)

- The Account Pooler's messages about an account's usage are translated
  (#229): "Usage could not be collected for this account. Try refreshing
  usage.", "Couldn’t check usage for this account.", "Usage has not been
  observed for this account." and the rate-limiting message, which the
  plugin writes for two providers only ("Anthropic is rate-limiting usage
  checks for this account.", "OpenAI is …"), each an exact entry in all
  nine languages, alone and with "Showing last update." after them. bb
  shows such a message as the account's state in the sidebar's usage panel
  and on Settings → Usage, or, when a refresh fails while it still shows
  the account's last windows, as the refresh error with "Showing last
  update." (bb's server keeps the last good answer). Both are notes that
  read only an entry of the whole note, so the rate-limiting message has
  an entry per provider (a template would not apply there, and another
  provider's message keeps the note English). They are literals of the
  plugin's server, which the strings snapshot does not collect (#198).
- The Account Pooler's details dialog translates "Last used" with a
  machine (#231): "3h ago · Server" reads «3 ч назад · Server», the time
  ("just now", "<n> min ago", "<n>h ago", "<n>d ago") translated by its
  own entries and everything from the " · " after it kept as written, so
  a machine named "Settings" or "Lab · East" stays so. Only the value
  right after the fact "Last used" of the plugin's dialog is read that
  way (a phone's drawer too), also when a value of ours moves there; the
  time alone and bb's "Never" are translated as before, and the user's
  own entry for the whole value wins.
- bb 0.43's usage panel translates its two sentences without a machine,
  "Loading provider usage…" and "No machines are enrolled." (#234): exact
  entries in all nine languages, read in the panel's tab panel like its
  other paragraphs. bb 0.52 no longer writes them.
## 0.12.34 (bb 0.52.0)

- The GitHub plugin's lowercase state badges read in all nine languages
  (#221): a pull request's state in its header and in the list ("draft",
  "open", "merged", "closed"), an issue's state in the list ("open",
  "closed"), the review decision "approved", and a review's state in
  Activity and Reviewers ("approved", "commented", "dismissed"). They
  are context entries with a new condition, `markup`, the word in one of
  four shapes of the plugin's markup (`CONTEXT_MARKUPS`), never a global
  key: a lowercase "open" elsewhere stays English (#212), and so does a
  label named "open". The values of the plugin's search suggestions
  ("open" after `is:`, a person, a label, a repository) go into the query
  and are kept as written against any entry, the user's included
  (`GITHUB_SUGGESTION_SELECTOR`); so is a login in an avatar's `alt` and
  `title` anywhere in the plugin (`GITHUB_IMAGE_SELECTOR`), which a login
  named like a key ("Settings") used to lose. A pull request and an issue keep their
  own gender («PR открыт», «задача открыта»; «abierta», «aberto» /
  «aberta»).
- The Monaco editor's file list keeps the names of files and folders as
  written (#225): a file named "Settings" or "Open" no longer reads as
  bb's label, also with a user's entry for that word, and its hint (the
  path) stays too (`MONACO_FILE_ROW_SELECTOR` in `FILE_NAME_SELECTOR`);
  the list's filter and "Hide files" stay translated.
- bb's remaining count notes of the Diff tab and the Monaco editor (#230):
  - "9,500 changed lines." of a file whose diff loads on demand, by the
    template "{n} changed lines.". A template's `{n}` now also reads a
    count grouped with a no-break space ("9 500" in a Russian or a
    Ukrainian browser), a narrow no-break space (French) or an apostrophe
    (Swiss German), only where bb's own text has that separator, the same
    one throughout, and only where no template reads the label as before,
    so nothing that matched before changes (a machine named "all 1’000
    machines" stays a name); the plural form comes from the whole count. An ASCII space between digits still joins
    nothing, and other digits (an Arabic browser's) keep the note
    English (Known limitations).
  - "Showing the first 300 changed files. Additional changes are
    omitted." over a cut-off diff, and the Monaco editor's "Showing the
    first 10,000 entries; this project is larger.": row entries over
    their three text nodes, the count a fixed slot in any number format,
    worded so that no word agrees with it. Their pieces stay in
    `dict/exclude.json`, never translated alone.
  - The Diff toolbar's hint of a cut-off diff, "Showing the first 300
    changed files; shown slice: 12 insertions, 3 deletions": a template
    with each of bb's eight plural spellings.
- Found on the way, filed: the GitHub plugin's search hints, its issue
  state button's `aria-label` and menu items, state toasts and other
  English lines (#235), and its issue list's column header «Исполнитель»
  running into «Статус» (#240); the Diff toolbar's summary text of a
  cut-off or filtered diff (#236); the Monaco editor's "No files match
  “…”" (#237).

## 0.12.33 (bb 0.52.0)

- The usage pickers keep a machine's name and a usage source's label as
  written (#217): the sidebar usage panel's picker (its button, the items
  of its menu with their hints, a phone's drawer "Usage source") and
  Settings → Usage's picker, told by bb's label of the picker read in
  English ("Usage machine: <name>", "Usage source") and the location's
  icon (bb 0.43's status dot in its menu); a machine named "Server" or a source labelled "Main" stays so,
  while bb's "Usage" beside "Usage machine" and the same markup under
  another label are translated. The panel's hints "Usage machine:
  <name>", "<machine> usage for all accounts" and "<machine> <provider>
  usage" are name hints of a new place, `usage-machine`, in all nine
  languages, the names kept whole, in bb 0.43's panel too (the button
  right in the header, the name a span deeper, `w-8` tabs); bb's
  "Provider usage" is translated as before. The provider is what the tab
  panel's hint holds after the machine the picker shows, and the hint is
  read again when the header changes, comes after the panel or goes (the
  picker's own hint too, whichever of its hint and name bb writes
  first), so a hint
  that reads the same for another pair ("East Coast Codex usage" of
  "East" and "Coast Codex", then of "East Coast" and "Codex") follows the
  names.
- The usage notes are translated (#219): the plugin's own "Usage could
  not be refreshed." and "Usage resources could not be listed.", and bb's
  messages the panel shows with "Showing last update." after them ("Usage
  could not be collected.", Claude Code's two messages about plan usage,
  Codex's about an API key), each by an exact entry of the whole note. An
  account's note (the panel's under an account's name, Settings → Usage's
  under an account's heading and the account's state beside it, where a
  provider's error shows, and bb 0.43's paragraphs in the panel) is read
  by an entry of the whole note only, never a template nor the entry of
  its words without the last mark ("Failed!" is not read as "Failed"), so
  a provider's own message keeps the whole note English unless it is
  exactly a key, also one that starts like a template ("On this machine
  the quota endpoint is offline."); a note or a notice the panel shows before its header is
  read again when the header comes, and a note bb moves out of these
  places is read afresh as a label. The notices
  "<machine> is offline. Showing last update." and "<machine> is offline.
  Usage will refresh when it reconnects." are `usage-machine` name hints,
  read only in the status line of the usage panel and Settings → Usage,
  the machine's name kept as written; a provider's message that reads the
  same in an account's note ("API endpoint is offline. Showing last
  update.") stays English. bb 0.43 writes its only notice, "<machine> is
  offline. Usage will refresh when it reconnects.", into a paragraph of
  the panel, read with the machine its picker shows: one text right in
  the tab panel is translated; under a provider's heading the name and
  the sentence are two texts, both kept English (no longer the name
  translated as a key). Any other paragraph there (a provider's error,
  bb's "Not installed on this machine.") is a note: only an entry of its
  whole text translates it, so a provider's error that reads like the
  notice stays English, while one that is exactly a key ("Error") reads
  by that entry. The user's own entry for the whole notice wins there,
  also one written without the last mark. The two messages are literals the strings snapshot does not
  collect (a call argument and an `error` field of the plugin's server);
  the extractor is left as it is (#198).
- The Account Pooler's dialogs keep an account's label (#209): the
  details dialog, titled by the label alone, keeps it as written while
  the dialog holds the account's facts (`dl`), which no other dialog of
  the plugin has, and reads the title again when they come after it
  ("Settings" no longer becomes the translation of "Settings"); "Remove
  <label>?" and "Sign in again to <label>" are `account` name hints
  around the label the title holds, never read by an exact key ("Remove
  project?" of an account labelled "project"), on a phone's drawer too.
  bb's own titles ("Sign in to Claude", "Set priority") are translated as
  before.
- A name hint's words are found in one pass over a text (no regex with a
  slot per name, which backtracks over a long text with the new two-name
  entry), and `bb i18n translate` lists every reading of a hint whose two
  names stand side by side ("Server Claude Code usage": "Server" and
  "Claude Code", or "Server Claude" and "Code"): the first eight that
  translate, and how many more do (a place that leaves a name blank is no
  reading).

## 0.12.32 (bb 0.52.0)

- A CSV file's preview reads bb's own words in all nine languages (#218):
  the header bb writes for a column the file leaves unnamed ("Column 3",
  template "Column {n}"), the note under the table ("Showing the first 500
  rows.", "… 100 columns.", "… 500 rows and 100 columns.") and the
  table's `aria-label` "<name> CSV preview", a name hint of the new place
  `csv`: the file's name kept as written, also one that reads like a key
  or starts like another template ("Open workspace in Rome.csv"), and a
  hint elsewhere that ends the same way ("Project: Sales CSV preview")
  left to its own entries. The cells and the headers the file names stay
  as written (#211).
- The text preview's note under a long file, "Showing the first 5,000 of
  12,000 lines.", reads as one sentence (#218): a row entry over bb's six
  text nodes, the two counts fixed slots, so any number format of the
  browser ("5,000", "5.000", "5 000") stays as bb wrote it; no word
  agrees with a count, also in a file of one long line, "1 of 1"
  («Показаны первые строки: 5 000 из 12 000 в файле.», „Die ersten
  Zeilen werden angezeigt: 5.000 von 12.000 insgesamt.“).
- The Diff tab's notice "Too large to display (20,001 changed lines)."
  reads as one sentence (#222): a row entry over its three text nodes, the
  count a fixed slot right after the parenthesis («Дифф слишком большой
  для показа (20 001 — число изменённых строк).»), with bb's link "Open
  file" translated after it as before (#215).
- The right panel's tabs: "Show diff panel" and "Show thread info panel"
  in Japanese, Ukrainian, Spanish, Brazilian Portuguese, Korean and
  Traditional Chinese, as Russian, German and Simplified Chinese had them;
  the tab of a plugin's panel ("Show my tasks panel", bb lowercases the
  title) by the template "Show {name} panel" in all nine languages, the
  plugin's title kept as bb wrote it (#224).
- Found on the way, filed: the Diff tab's "9,500 changed lines." and bb's
  other notes that count with the browser's number format (#230).

## 0.12.30 (bb 0.52.0)

- Your own entries win over the protection of a hint that holds a name
  (#191): an entry of the user dictionary for a whole hint around a name a
  person gave, the name as bb writes it, translates it like any label (a
  sidebar group's header, a machine's row in Settings → Machines, the
  concurrency limit's field "<machine> thread limit", a question's answer
  field, the link over a thread's row and every place of the name hints,
  with a group's tooltip and touch sheet). A user entry "Atlas thread
  limit" → "Atlas thread limit" now keeps the field of a machine named
  "Atlas" English. bb's own entry for the same words still never reads a
  hint with a person's name ("Collapse Threads section" of a section named
  "Threads"), and the name itself is never translated by an entry, the
  user's included. The hint is read like any label: whitespace folded, a
  trailing mark left out of the key where the key has none. `bb i18n
  translate` lists no name hints for a text the user dictionary has.
- A user entry for a piece of a sentence split into pieces keeps the
  sentence's values as written (#171): the sentence is read piece by piece
  with the user's word for that piece, as before, but its fixed slots (a
  file's name, a command) are no longer translated as labels. "Open
  <file> and discard your unsaved changes?" with a user entry for "Open"
  keeps a file named "Settings" (or "Open") as written. A user entry
  counts for a piece whose label reads it without the piece's trailing
  mark too. Rows without such a piece are translated as before, and rows
  that share a piece meet as they do without the user entry.

## 0.12.29 (bb 0.52.0)

- bb's hover hint "open" beside a recent file in a new tab's file search
  and a recent page in a browser tab is translated in all nine languages
  (#212), with a context entry of a new kind, `siblingIcon`: the word
  beside bb's arrow icon (`ArrowUpRight`) in the same element; a name in
  an element of its own after that arrow (the Tasks plugin's linked
  project) stays as written. A lowercase "open" elsewhere
  stays as bb wrote it: the GitHub plugin writes it as a pull request's
  or an issue's state (next to "draft", "merged", "closed") and as the
  value of its search qualifier `is:open`. The strings snapshot keeps a
  lowercase word that is a JSX child next to an element now
  (`[icon, "open"]`), which adds "open", the Memory plugin's "updated"
  and the API docs' "roadmap"; the last two stay English
  (`dict/exclude.json`): "updated" is a piece of the line "updated
  <date>", "roadmap" a page name in a mockup of a plugin's sidebar.
- A parent change that names no parent thread reads as one sentence
  (#213): bb's own word "parent" after "assigned to", "released from" and
  "transferred to" is a row entry per verb in all nine languages, its form
  following the verb (Russian «назначено родительскому треду»,
  «освобождено от родительского треда»; German „zugewiesen an den
  übergeordneten Thread“, „freigegeben vom übergeordneten Thread“), the
  child thread's link kept as a fixed slot. bb 0.52 itself always names
  the parent; such an event comes only from elsewhere.
- "Open file" and "Show full diff" in the Git plugin's Diff tab are
  translated (#215): bb writes them through its path component, between
  the two left-to-right marks that keep a path from reading as a label.
  The label is translated inside the marks only in the component's own
  button, while the last part of its `title`, the path, is no file called
  like the label; a path in the same component, a file named "Open file"
  included, stays as written, and an entry for the text with its marks
  (a user's) applies as before. Ukrainian, Spanish, Brazilian Portuguese,
  Korean and Traditional Chinese get the two labels.

## 0.12.28 (bb 0.52.0)

- The hints around a name that #187 left English are translated in their
  places, in every language, around the name each place shows, kept byte
  for byte (#195): the menu of a machine's checkout on a project's
  settings page ("<machine> checkout actions"); the switch and the
  settings of a plugin's page ("Disable <plugin>", "<plugin> settings");
  a plugin's card in the catalog ("Open <plugin> details", its switch)
  and its row among an author's other plugins, a built-in plugin's name as
  the card shows it; the handle that reorders a project in Settings →
  Projects ("Reorder <project>"); an account's row in the Account Pooler
  ("Open <label>", "<label> actions", "Reorder <label>", "Open <label>
  details"); an MCP connection's row ("Open <name>"); the menu of a
  skill's page; an automation's row (its switch and its menu) and the menu
  of its page; and a machine group's touch sheet on a phone, read as the
  group's menu while that group's menu button is the sidebar's one open
  menu. In the places of a checkout, an account, a connection, a skill and
  an automation every hint holds the name, so one that names something
  else stays English. The names those hints hold stay as written where
  the places show them, as they were translated as labels before (an
  account or an automation named "Settings"): the folder's name above its
  path on a project's settings page, an account's label, an MCP
  connection's name and an automation's name in their rows, and the
  heading of an automation's or a skill's page.
  Left English on purpose: "Open <path>" in the git panel and the thread
  info (the row shows only the base name), the "Sent to" / "Message from"
  tooltip of a timeline row (one string around a thread's title), and the
  catalog's install hints (#208). The project menu of bb's app header is
  not rendered by bb 0.52.
- The file preview's "Not found on <machine>. Pick another machine above."
  is translated in every language with the machine's name as written,
  also one that reads like a label ("Server") or a sentence (#197); bb's
  own "this machine" in its place has an exact entry of its own.
- Russian: the MCP gateway's name with its tag reads «MCP-подключения
  [Бета-доступ]», the glossary's tag as the card shows it (it read «Ранний
  доступ» in the hints around it).

## 0.12.27 (bb 0.52.0)

- An account's names stay as written in the sidebar's usage panel and on
  Settings → Usage (#203): the account's name over its windows (the label a
  person gave it, as the Account Pooler shows it, its e-mail, or the
  provider's name) with its hint, the e-mail under it and the account's
  `aria-label` in the panel, and a provider's tab in the panel's header
  (`USAGE_PROVIDER_TAB_SELECTOR`); the provider's name over an account's card and
  the account's label or e-mail under it on Settings → Usage
  (`ACCOUNT_NAME_SELECTOR`). An account labelled "Personal" or "Main" no
  longer reads «Личное» or «Основное». bb's texts around them ("Loading
  usage…", "Usage unavailable.", a sign-in hint, the note of a failed
  refresh) are translated as before.
- A commit's subject stays as written where the Git plugin shows it as a
  text of its own (#210): a commit's row in the Info panel's "Commits" with
  its hint (told by the commit's dot, `COMMIT_SUBJECT_SELECTOR`), the
  commit chip of the notice "Commit created" with its hint "<sha> ·
  <subject>", and a commit in the Diff tab's picker of what to show, its
  button and its menu's item with the hint (`COMMIT_SELECTOR`, each only
  after a short sha of 4 to 64 characters, the sha kept too, and read again
  when bb adds or drops the sha before the same label). bb's "Open diff", "Copy commit SHA",
  "All changes" and "Uncommitted changes" are translated as before. The
  heading a phone's screen reader hears for a commit's "More actions"
  sheet has no marker and stays in Known limitations.
- A CSV file's cells stay as written in its preview (#211): the body's
  cells and the columns' headers, with their `title` (`CSV_CELL_SELECTOR`).
  bb's own words in the table, the corner's "#", the rows' numbers and the
  header it writes for a column the file leaves unnamed ("Column 3"), are
  not cells.

## 0.12.25 (bb 0.52.0)

- The timeline's leads bb builds from a template are translated in all
  nine languages (#201): a permission's scope ("Permission granted for
  this session:", "…for this turn:", with and without a colon), a file change
  that failed or was interrupted ("Failed to edit", "Interrupted while
  renaming", all four verbs), bb's "file changes" and "web search" in the
  agent's place (a file the agent changed, which bb marks with the
  timeline's accent, stays as written even when it is named "file
  changes"), a file change waiting for approval ("Waiting for
  approval to edit <path>", a row with the path kept) and the verbs of a
  parent change ("assigned to", "released from", "transferred to"; the
  last was excluded before). Russian and German read the lead "Read" as a
  file the agent has read («Прочитано», "Gelesen") with a context entry
  of a new kind, `timelineRow: "lead"`, while a "Read" elsewhere keeps
  its general entry. The Russian "released from" agrees with «назначено»
  now («освобождено от»).
- A thread's title in a timeline row stays as written (#202): both threads
  of a parent change ("<thread> assigned to <parent>") and the thread a
  notice leads with ("<thread> needs attention"), a link to the thread in
  the row's title span, and the row's `title` hint, which holds the titles
  too.
- A file's or a folder's name stays as written where bb 0.52 shows it as a
  text of its own (#204): the Info panel's changed files of the Git plugin
  and its thread storage (files and folders, also while searching), the
  Diff tab's repository header, a new tab's file search (a file of the
  folder or the thread storage, a path, a recent file and its hint), the
  folder browser of a project on another machine (its list and the path
  above it), the card of a file bb cannot preview and a file preview's tab
  where the panel shows its tabs in full (`FILE_NAME_SELECTOR`). The hint
  of bb's path component, the path, stays as written too (a diff's header
  in the Diff tab and the timeline, a renamed file's old path). bb's
  labels beside them (a file's status, "Open file in tab", "3 more") are
  translated as before. A file preview's tab in the panel's compact strip
  and a file attached to a message another thread sent have no marker of
  their own and are listed in Known limitations.

## 0.12.23 (bb 0.52.0)

- The window title of a built-in plugin's settings translates the
  plugin's name as the glossary has it, "Provider usage · Settings" in all
  nine languages (#192): a `{label} · Settings` entry on
  `/settings/plugins/:pluginId`. A third-party plugin's name on its own
  settings, or a name that is no label, stays as bb wrote it. bb's
  `/settings/usage` is no screen of its own: bb's router replaces it with
  `/settings/plugins/bb--provider-usage` before the title names the
  plugin.
- The sidebar's usage panel is translated in all nine languages (#193):
  bb's short window names ("5h", "1d", "7d", "7d · Opus" with the model's
  name kept), the time left ("33m", "2h 33m", "3d 4h", "now") and a
  window's hover hints. The short forms are entries of a new place,
  `"place": "usage-window"` in `patterns.json`, that hold only in the
  span of a window's button that shows them: "5h" and "2m" mean other
  things elsewhere in bb, and a provider's own window "2m" or "1d usage"
  is a name: a short name is translated only where it is bb's short form
  of the window's name the button's hints hold. A window's two hints
  ("Weekly · Opus · Resets Fri 10:00 PM" and "Weekly · Opus: 42% used.
  Resets Fri 10:00 PM") are read together, which splits
  them one way whatever a model's name holds, and translated only when
  every part is bb's, each part by the dictionary's entries for it and put
  together by the language's frame; a provider's own window name or an
  unknown reset keeps the whole hint English. Your own entries win over
  the panel's, for a whole hint and for each part of it.
  The plan's badge beside the account ("Max", "Team") stays as written
  (`USAGE_PANEL_PLAN_SELECTOR`).
- The Account Pooler's windows by length are translated everywhere: "2
  day limit", "1.5 hour limit", and "0.3333333333333333 hour limit" for
  20 minutes: a template's number takes up to 20 decimals now (#193).
- `bb i18n translate` lists what a window's button in the usage panel
  shows for a text (`usage panel:` lines).

## 0.12.22 (bb 0.52.0)

- The timeline's rows of an agent's work keep what the agent or its
  provider wrote after bb's lead, in every language (#186): the permission
  after "Permission granted for this session:" (and the other grant and
  denial leads), the command after "Running" and "Ran", the tool after
  "Ran tool" and "Running tool:", a subagent's, a background command's or a
  workflow's task, a subagent's type and an interrupted permission's reason
  in parentheses, the path after "Read", "Edited" and the other verbs of a
  file change, the queries of a web search, the address of a fetch, a
  plan's step, the third piece after "Waiting for approval" "to run" ("to
  use", "to edit") and after "Waiting for permission" or "Delivering
  permission" "to use", and the piece after a provider's label of a tool
  ("Read file", "Ran command", also a search's "Searched" with the
  provider's title), while it runs and once it has run. A tool
  named "Read" or a file named "Cancel" was translated there; the lead
  still is. Rows are told by bb's lead, read exactly as bb 0.52 writes it,
  not by bb's emphasized style, which a summary's rows do not show. bb's
  own words in that place stay translated: "file changes" after
  "Permission denied:", "web search", "2/5 steps done", a duration, and
  bb's summary of several pieces of work, read whole with the count its
  verb starts with ("Ran" "2 commands", not "Edited" "2 commands"); a
  search's row ("Searched files" "for <query>") stays a sentence of its
  own. The row's hover hint stays as bb wrote it where the row shows such a
  piece, and in a search's row that holds the query, as for a question's
  row, so no template reads the agent's words apart.
  A link to a thread is never read as a lead: a thread titled "Read" does
  not keep "assigned to" English in the row that assigns it to a parent.
  The providers' labels once a tool has run come from the snapshot of bb's
  strings like the running ones (`BB_TOOL_DONE_LABELS`).
- Names a person gave stay as written in three more places of bb 0.52
  without a marker of their own (#184): a machine's projects on its
  settings page (the row "Projects", Personal still bb's), the machines of
  the dialog that installs bb's CLI skills (the name and its checkbox's
  hint, also when the name comes after the checkbox), and a child thread's
  title above its card in the parent, whatever the card. The
  worktree plugin's projects and folders, the issue's other two places,
  are kept since 0.12.21.

## 0.12.21 (bb 0.52.0)

- Labels of the concurrency limit's and the worktree plugin's settings that
  bb builds from a template are translated in all nine languages (#183): a
  machine's "4 processors" (bb writes "1 processors" too; the languages
  give it its singular form) and its field's "Auto (4)"; a pool's "1 ready"
  and "2 setting up"; a machine's count "Project (2)", "Project (Off)".
- The hints of a project's warm worktrees (Settings → Plugins → Worktree)
  are translated around the names their rows show, kept as written: the
  project's count menu ("<project> warm worktrees"), a machine's ("… on
  <machine>") and a folder's checkbox ("…: worktree of <folder>"). They are
  name hints of a new place, `warm-worktrees`, whose entries hold up to
  three names: `{name}`, `{name2}`, `{name3}` in the order bb writes them,
  each kept once in the translation, in any order. A project named "2" is
  not bb's "2 warm worktrees"; a hint whose row shows another name stays
  English, and a hint is read again when its row's name comes or changes
  after it. The rows' names (projects, folders) stay as written there,
  also one that reads like bb's "1 ready" (part of #184).
- The machine a terminal starts on keeps its name in more places (#185):
  the machine picker in a file preview's header, and the items of its menu
  with several machines (a portal; on a phone a drawer), in a new tab too.
  Only bb's label of the picker tells these names apart: the plugin reads
  it in English ("Machine: " for screen readers before the value, the
  menu's button labelled "Machine", a menu labelled by that button or by a
  heading "Machine"); the same markup with another label (the composer's
  model, a reasoning level) is translated as before. Its `title` "Machine:
  <name>" is translated around the name (name hint place `terminal`); bb's
  "Machine: Loading…" and "Machine: No machines" have entries of their own.
  A menu bb labels after its items, or whose button comes later, gives the
  names their English back then.
  Still translated: a cloud machine (its provider's logo) under a thread's
  composer when no project is shown before it, which no markup tells apart.
- `bb i18n translate` lists each name of a hint that holds several.

## 0.12.20 (bb 0.52.0)

- Hints that hold a name are translated around that name in more places
  of bb 0.52, in all nine languages (#187), the name kept as the place shows
  it: a machine's row in Settings → Machines ("Open <name>", "<name>
  actions") and the menu of its settings page; a project's row in Settings
  → Projects ("Open <name> settings", "<name> actions") and the menu of its
  settings page; a folder's row on a project's page ("<path> actions"); the
  menu of a plugin's page ("<plugin> actions", a built-in plugin's name as
  the glossary words it and the page shows it, a third-party plugin's as
  written, its tag too: "Account Pooler [Experimental]"). The tooltip of a
  group's new-thread button in the sidebar reads as the button: Radix
  names it in the button's `aria-describedby` while it is open. The sheet a
  project's group opens on a phone (long press) reads as the group's menu:
  its title and its menu ("<project> actions"), the project found by the
  sheet's "Project settings" item. Each entry holds only in its place: the
  same words anywhere else stay English. A hint is read again when the name
  of its place comes, changes or goes after it (a crumb, a row's name, a
  heading, the sidebar's group or the project link of an open touch sheet),
  a tooltip when its button names it, no longer does or moves, and a path,
  a heading or a project's name may be as long as bb shows it. The sheet's
  title, which bb renders as the name and its words in texts of their own,
  is translated whole. A plugin's tag is read as bb reads it
  ("Notes[experimental]", "Notes [ experimental ]"). Left English on purpose, each
  named in the README and in #195: a machine group's touch sheet, a machine's checkout
  row on a project's page, a plugin page's
  switch and settings button, and the places a throwaway bb cannot show
  (Account Pooler's accounts, MCP connections, skills, automations).
- A project's name in its row of Settings → Projects stays as written (not
  Personal's, which is bb's).
- "Sent to" + the recipient's thread in a thread's timeline (a message the
  agent sent to another thread) is one sentence in all nine languages
  (#189), the recipient's title kept as written: «Отправлено в тред
  Coordinator», 「送信先：Coordinator」. bb renders the recipient's link
  after the element of "Sent to", so a row entry may now take that one
  element as its last slot (`"trailingSibling": true` in `rows.json`): only
  the element right after, with only whitespace between, holding only that
  one piece, and only a mention (bb's link to a thread, a file or a
  person).
  Every other row still never takes a value from outside its element.
  "Sent to" is no longer in `dict/exclude.json`.
- The entries of these hints are now called name hints: `place` in
  `patterns.json` (`sidebarRow` before), `name hint:` lines in `bb i18n
  translate` (`nameHints` in JSON), and the review sheets list them with
  their place.

## 0.12.19 (bb 0.52.0)

- The window title of a catalog shelf (`/plugins?shelf=…`) is translated
  through its category (#111): "Utilities · Plugins" reads «Утилиты ·
  Плагины». The new `{label}` slot of `titles.json` takes the whole value
  as one of bb's labels, an exact key of the dictionary (your own entries
  included), and is never split at " · "; a name there leaves the whole
  title English: bb's collection "BB Official", a category a third-party
  marketplace brings. All nine languages.
- A built-in plugin's page has its name translated in the window title as
  the page and the glossary have it (#111): "Memory · Plugins" reads
  «Память · Плагины». The name of a third-party plugin stays English on its
  own page (`src/plugin-names.ts`, #49), with the rest of the title
  translated as before; a user's entry for the name wins, as on the page.
- Settings → Usage with live provider data (#178): the window names bb's
  `provider-usage` plugin gives ("Five-hour limit", "Daily limit", and
  "Weekly · <model>", "Five-hour limit · <model>", "Daily limit · <model>"
  with the model's name as written), a provider's "Current session", an
  ACP agent's "Daily usage", "Weekly usage" and "Monthly usage" (bb's
  `provider-acp`), "{n}% used" and the reset times ("Resets in 2 hr 33
  min", "Resets <date>" with bb's date as the browser wrote it) are
  translated in all nine languages, by hand: the servers keep the names in
  maps and the settings chunk builds the rest from template literals,
  which the string extractor does not read. Model and plan names stay as
  written; the glossaries say so. The plan's badge beside an account is
  kept like a name you gave (`PROVIDER_PLAN_SELECTOR`): Claude's plan "Max"
  was «Максимальное» in Russian. The hints of a window in the sidebar's
  usage panel, which join the window's name, a model's name and the reset
  time, stay as bb wrote them, whole (`USAGE_PANEL_WINDOW_SELECTOR`, #193);
  the reset time the panel shows is translated.
- A plugin's page counts as that plugin's page for its third-party name
  however the address spells `plugins` (`/PLUGINS/<id>`, `/%70lugins/<id>`),
  as bb's router and the window title's routes read it.
- A question card with several questions (#180): its label "{n} questions"
  (text, `title`, both `aria-label`s, and the piece after "Waiting for
  answers to" in the timeline), bb's own label "Question {n}" of a tab
  without the agent's short label, and the counter "1 of 3" beside the
  tabs (a row entry: three text nodes) are translated in all nine
  languages. An agent's own short label stays as written, also one that
  reads "Question 7". With several child threads waiting in a parent, the
  counter "1 of 3" between "Previous question" and "Next question" and the
  screen readers' "Question 2 of 3" are translated too. Russian and
  Ukrainian "Delivering answers to" take «на», like "Waiting for answers
  to", so the count after it reads right.

## 0.12.18 (bb 0.52.0)

- Machine names where bb 0.52 shows them without its machine icon stay as
  written in every language (#176): a machine's row of the concurrency
  limit's settings, the machine a new tab's terminal starts on (bb's
  "Loading…" and "No machines" there stay labels), the machine menu of the
  dialog that adds a folder to a project, a project's machines in the
  worktree plugin's warm worktrees, and a cloud machine whose label shows
  its provider's logo (Settings → Machines, the composer's machine button
  and list, the machine under a thread's composer, the Info panel). The
  concurrency limit's field hint "<name> thread limit" is translated by a
  new template in every language, the name as bb wrote it: a machine named
  "Overall" is not bb's "Overall thread limit".
- A project's name in the last crumb of its settings page (Settings ›
  Projects › name) stays as written.
- An agent's words outside the cards it waits on stay as written (#179):
  the question and the answer in its row of the timeline ("Waiting for
  answer", "Answered", "Asked" and bb's "2 questions" are translated), the
  prompt a parent thread shows beside its child's card (bb's own "User
  answer requested", "Plan ready for review", "File changes pending
  approval", "Permission request" and a running tool's label are
  translated beside their kind of card), the provider's reason in the plan
  card's title (bb's "Ready to code?" is translated), and a tool call's
  headline and the tool after "Tool: ". A question's row keeps its
  `title` as bb wrote it. A translation of ours that lands there, or that
  a piece took before bb wrote the lead or the card beside it, gets its
  English back; a child's prompt is read again when bb shows another kind
  of card beside it.
- The answer field's hint "<short label> answer" is translated only by a
  template that keeps the short label whole, once a language has one; bb's
  own "Question {n}" there is bb's. A hint of ours that bb moves onto such
  a field is read again.
- A hint that holds a name (a group's header, a machine's row, the
  concurrency limit's field, the answer field) reads the name as one
  value: a template that would take part of the name for its own words
  ("Open workspace in {name}" for a machine "Open workspace in QA") no
  longer keeps the hint English where the hint's own template fits.
- A hint a name keeps from its entry ("Submit answer" for the short label
  "Submit", "Threads actions" for a machine named "Threads") is no longer
  collected as untranslated.
- Live check: the live check's own agents' commands and tools, the plan
  card's reason and a child thread's prompt are not counted where bb
  repeats them. The texts of an agent are left out node by node: bb's
  "Tool: " beside a tool and a timeline row's lead ("Read") are counted.

## 0.12.17 (bb 0.52.0)

- The link over a thread's row in the sidebar is translated around the
  thread's title (#145): "Open <title>" and "Open <title> (unsubmitted
  draft)" in all nine languages, with the title copied byte for byte from
  the title the row shows (also one that reads like a key, such as
  "settings", ends in "(unsubmitted draft)", runs to 200 characters or over
  two lines). Nothing else translates the link: a label that is not "Open
  <title>" with the row's own title stays English, and the link is still
  never collected as missing. When bb puts the title back after a rename
  is given up, the link is translated again.
- The menu and the new-thread button of a project's or a machine's group in
  the sidebar are translated around the group's name (#146): "<name>
  actions" and "New thread in <name>", worded like the group's "Collapse
  <name> section". The name stays as bb wrote it, also a name like a key or
  like a section ("QA section"). These entries (`sidebarRow` in
  `patterns.json`) hold only in their row of the sidebar: the same words
  anywhere else, a machine's row in Settings included, stay English, also
  a button bb moves out of the header. bb's own groups and the Personal
  project keep their entries.
- Claude Code's context categories in the composer's context window
  breakdown ("System tools", "MCP tools", "Messages", "Manual compact
  buffer", …) and bb's entries under "Messages" ("Tool results", "Tool
  calls", "Redirected context", "Unattributed", …) are translated in all
  nine languages as exact keys. Claude Code owns these names; the
  glossaries list them and say why they differ from the provider's reason
  on an approval card, which stays English.
- `bb i18n translate` names the sidebar hints that would translate a text
  in their row (a `sidebar:` line, `sidebar` in JSON), with the name the
  row has to show.
- The review sheets list the sidebar hints with their row.

## 0.12.16 (bb 0.52.0)

- The question card keeps the agent's words (#138): the question (shown,
  and the hidden `legend` for screen readers), each option's label and
  description, and each question's tab with its hint stay as the agent
  wrote them in every language, also where they equal a key ("Yes",
  "Cancel", "Red"). A translation of ours that bb moves there gets its
  English back. The card's own labels ("Question", "Optional", "Other…",
  "Type your own answer…", "Cancel", "Submit answer") are translated as
  before, and so is "Question {n}", the tab label bb writes on the n-th tab
  when the agent gave none, once a language has a template for it (#180).
- The approval card keeps the provider's reason (#170): its title, text
  and hint, is translated only when it is bb's own title of that kind of
  card ("Do you want to run this command?" over a command, "Do you want to
  make these changes?" or "Do you want to grant this permission?" over
  detail lines, or a running tool's label such as "Running command" for an
  ACP agent's tool call). A reason that reads like a label, a template
  ("Action: verify access") or bb's title of another kind of card stays as
  written. The detail lines are translated by their label only, the value
  copied as bb wrote it, at any length and with its spaces: "Action: Read
  /tmp/Team section actions" no longer reads as the actions of a section.
  An exact entry for a whole line comes first (your own entry that keeps a
  line English holds). Grant lines ("Session grant: Network access") are
  translated as before.
- A hint the plugin gave back its English, because bb moved it into a name
  or an agent's words, is translated again when bb moves it out.
- Live check: the words of the live check's own agents (their questions
  and approval reasons) are not counted where bb repeats them on their
  threads' screens (the timeline's rows, the approval card's title) or in
  the approval dialog; a detail line with a value of any length counts as
  translated.

## 0.12.15 (bb 0.52.0)

- A template's `{name}` takes up to the 240 characters of a whole label,
  like `{label}` since 0.12.12, instead of 64 (#141). bb's names have no
  common bound (MCP connections 80 characters, machines 100, thread titles
  200, a branch prefix of 64 before bb's part, host names in URLs), so a
  fixed shorter limit kept leaving such labels English: "Sign in to …",
  "Who can use …" and "Connections in …" with an MCP connection named with
  more than 64 characters, the branch prefix hint under Settings → General
  → Git with a prefix over 35 characters (#163), the Links hint with a
  host name over 51 characters (#79). The literal text around a slot
  keeps a template from matching other text; no string of bb 0.52.0's
  snapshot matches a template now that did not before, in any language.
  The same limit holds for a `{name}` in `rows.json` (a timeline search's
  query and folder), in the untranslated-strings collection, which now
  recognizes the same names the translator does, and in the live check.
- A name, a number or an untranslated `{label}` piece goes into the
  translation as bb wrote it (#141). Templates match the normalized label,
  in which every run of whitespace is one space, and the name used to come
  from there: a no-break space in `Finance EU` became a plain one,
  `team  alpha/` lost its second space, so a branch name copied from the translated hint was not
  the prefix the user typed. Now each value is read from bb's text, where
  a name must still be one line of at most 240 characters; a `{label}`
  piece goes to its own template as bb wrote it too. A
  section's, a project's or a machine's name with such spaces also keeps
  its hints translated in the sidebar and in Settings → Machines, where
  the hint must hold the name exactly as bb wrote it.
- Editor placeholders that carry a number are translated (#140): Bulk
  reply's editor reads "Write a follow-up for all 3 threads" with three
  threads selected, a value no fixed list holds. The plugin reads the
  `data-placeholder` of the Tiptap editors' paragraphs on the page, still
  without writing there (#107), and gives each value the dictionary or a
  template translates a rule of its own in its placeholder stylesheet, the
  exact value as the selector, escaped like the translation. The
  stylesheet is rebuilt when such a value appears. In an editor under
  `translate="no"`, the skip markers or the conversation's content such a
  value is not read, and its rule leaves those places out; they count from
  above the editor, which bb marks `translate="no"` itself. Up to 256 such
  rules are added, and values nothing translates do not count.

## 0.12.14 (bb 0.52.0)

- A machine's name is never translated (#152): a machine named "Server",
  "Desktop" or «ПК» keeps its name in every language where bb 0.52 marks
  it, like a thread's title or a project's name. That covers Settings →
  Machines (with the row's hints, which keep the name through templates
  only), the composer's machine picker (button, groups, options and their
  hints, the heading of the only machine when it is not this one), the
  machine under a thread's composer, the sidebar organized by machine
  (with the group's hints, likewise), a machine's breadcrumb, a project's
  folders by machine, the Info panel and the updates page. A provider in
  line with a machine in the picker stays bb's label. bb's labels around the
  name ("this machine", "Online", "(offline)", "No machine") are translated
  as before, and so is "Unknown machine", which bb writes into a machine's
  group when it no longer knows the machine. Where bb renders the name as
  a text node between its own words ("Remove Server?", "Move the server to
  Desktop", "Server reconnected", "Update Server", "Set up Docs on
  Server"), the sentence's shape marks it, bb's words read exactly as bb
  writes them, spaces included: `NAME_SENTENCES` in
  `src/name-sentences.ts`. Names are not collected as missing strings.
  Not covered yet (#176; a machine's name there is still translated when
  it equals a key): the concurrency limit plugin's per-machine rows, the
  terminal's machine selector, the project folder dialog's machine menu,
  the worktree plugin's checkouts, and cloud machines shown with their
  provider's logo.
- Settings → Machines → the machine the server moved away from → Delete
  old copy: the warning "This permanently deletes the database, settings
  and plugin data <machine> kept when the server moved to <host>. The
  server on <host> is not affected." is one translated sentence in all
  nine languages (#153), a row entry with the two names as fixed slots.
  Its four pieces leave `dict/exclude.json` (#149); alone, none of them is
  translated, so the warning stays English whole where the row does not
  match.

## 0.12.13 (bb 0.52.0)

- A label the plugin has translated gets its English back when bb moves it
  into a protected area (`data-bb-i18n-skip`, `data-bb-ru-skip`, a message
  body, a diff, `pre`, `code`, an editor, …), and is translated again when
  it moves out (#107), as under `translate="no"` since 0.11.1. Its hints
  get their English back where hints are protected; inside the prompt
  editor (`.ProseMirror`, `.tiptap`) the plugin writes no attribute, not
  even the English, and not when translation is turned off either. A
  translated row taken into such an area is taken apart.
- What triggers it is a node bb adds or moves: the label itself, an
  element around it, or an element around the area. A marker put on an
  element already on the page is still not seen (attribute changes are not
  observed); README "Known limitations" says what that leaves.
- A text or hint of ours that bb writes over is bb's from then on, even
  when it reads like our translation again (bb wrote twice before the
  plugin looked, or a message quotes the label): nothing puts English over
  it, then or when translation is turned off. The plugin used to tell its
  own writes from bb's by the value alone. Now it takes the change of each
  of its own writes off the observer right after the write, as the window
  title already did; any other change to a text or hint of ours makes it
  bb's, also one that writes our own words (React writes only when its
  own value changed). A value bb changed off the page is forgotten as soon
  as the plugin sees it. Changes that code set off by a write of ours (a
  custom element's callback) are taken in at once, in the first pass too;
  a write that moved its element into the prompt editor is the last one
  there, also when English is put back.

## 0.12.12 (bb 0.52.0)

- Settings → General → Git: the hint under "New branch prefix" ("bb puts
  this in front of every branch it creates for a worktree, such as
  bb/fix-login-flow-thr_ab12cd34ef. Leave it empty for no prefix.") is
  translated in all nine languages (#163). bb builds it from a template
  literal with the user's prefix in it, so it is a template in
  `patterns.json`; the branch name stays as bb shows it. A prefix longer
  than 35 characters makes the branch name exceed the 64 characters of
  `{name}` and leaves the hint English (#141).
- Settings → Machines → a machine: the status line under the breadcrumb
  ("Online · Linux · paired 2m ago", "Offline · last seen 3h ago · macOS ·
  paired Yesterday") is translated in all nine languages (#168). bb joins
  it from the labels of other helpers, so templates get a new placeholder,
  `{label}`: each piece of its value between " · " is translated as a
  label of its own (exact key or template), and a piece nothing translates
  (the platform, a date, a server's message such as "Saving the filesystem
  before terminating compute.") stays as bb wrote it. A template that
  starts with a `{label}` only starts on one of bb's own strings, so a
  project named "QA · paired Yesterday" keeps its name. Entries:
  "{label} · paired {label2}", "last seen {label}", and where "Yesterday"
  is lowercase inside a sentence, "{label} · paired Yesterday" and "last
  seen Yesterday"; "just now" in uk, es, pt-BR, ko and zh-TW.
- Settings → Machines → a machine → Provider CLIs: the badge "2 to fix" is
  a row entry with the language's plural forms (#168): «2 требуют
  исправления», „2 zu beheben“, 2件の修正が必要, 2 项待修复, ….
  bb renders it as the count and " to fix" in two text nodes.
- Glossary rows for "paired <time>", "last seen <time>" and "<n> to fix"
  in every language (ru also gains its missing pairing row).
## 0.12.11 (bb 0.52.0)

- Thread details: the "Merge base" row (shown when a checkout is not on the
  default branch) no longer clips in ru, es and pt-BR (#156). The same key
  is the composer's chip, and no context entry tells the two apart, so the
  label is shorter in both places: ru «База» (was «База слияния», 78.8px
  of 78px), es «Rama base» (was «Base de fusión», 84.1px), pt-BR «Branch
  base» (was «Base de mesclagem», 114.2px).
  Sentences keep the glossary's merge base term; glossary rows added.
- ru: the environment "Project checkout" is «Рабочая копия проекта», the
  glossary's noun (#157); it was «Чекаут проекта», which the thread details
  showed right above the HEAD row «Чекаут: detached …». The bare Git noun
  «Чекаут» stays. "Environment: Project checkout" and "Thread details:
  Project checkout" follow.
- es server move: «Archivar los datos de bb que están en» + path (was
  «… existentes en»), so the path reads as where the existing data is, not
  as the destination (#155), like de and pt-BR in 0.12.7.

## 0.12.10 (bb 0.52.0)

- All languages: the Monaco editor's prompt "Open <file> and discard your
  unsaved changes?" (another file opened over unsaved edits) reads as one
  sentence. bb renders it as three text nodes around the file name, so it
  is a `rows.json` entry with the name as a fixed slot, worded like each
  language's "Reload from disk and discard your unsaved changes?" (#135).
- All languages: the detail lines of an approval card are translated:
  "Item: <id>", "Command: <command>", "Action: <action>", "Write root:
  <path>", and "Session grant: Write 1 path" / "Read 3 paths" / "Network
  access". bb builds them from template literals, so they are templates in
  `patterns.json` ("Session grant: Network access" in `core.json`); the
  values stay as bb shows them. A grant that lists several permissions
  stays English. The card's title, when the provider gives a reason ("Path
  is outside allowed working directories"), is Claude Code's text, not
  bb's, and stays English like other provider output; the glossaries record
  the decision (#136).

## 0.12.9 (bb 0.52.0)

- Bulk thread menu: the header "2 threads selected" reads whole in all nine
  languages (#150). bb renders it as the count and " selected" in two text
  nodes, and the bare fragment "selected" stays English, so the header read
  «2 треда selected», „2 Threads selected“, 2件のスレッド selected. A row
  entry now translates both nodes as one header with the language's plural
  forms: «Выбрано: 2 треда», „2 Threads ausgewählt“, «2 hilos
  seleccionados», 2件のスレッドを選択中, 스레드 2개 선택됨, 已选择 2 个对话, ….
- Machine settings: the machine types "Laptop" and "Cloud" (Settings →
  Machines → a machine → Machine type) are translated in all nine languages
  (#148); they were listed in `dict/source/not-ui.json` and stayed English
  («Laptop / ПК / Сервер / Cloud»). "Desktop" names both the desktop app and
  the machine type, so uk reads «ПК» (was «Для ПК», which only fit the
  keyboard badge), zh-CN 桌面端 and zh-TW 電腦 (both were 桌面, the desktop
  screen). Glossary rows for the machine types in every language. With no
  type chosen, the select's "Cloud (detected)" and the description of "Warn
  when offline" ("… Default for cloud machines: on.") are translated too.
- Dictionaries: entries collected from a person's own bb are gone (#125):
  the thread titles "Create custom light palette" (with its sidebar link
  variants "Open …") and "Create custom dark palette", a machine's, a
  project's and a file's name ("Dubai-PC is offline", "Project: BB",
  "Remove image.png", "Uploading image.png"), search queries, a command an
  agent ran, a message, and two Advisor review findings: 18 keys in de, ru
  and zh-CN. None of them is in bb 0.52.0. So is the collected fragment
  ": Loading models...", which hid "Loading models" from the settings
  search. "Project: BB" stays translated
  by the "Project: {name}" template, an attachment's "Uploading <file>" by
  a new "Uploading {name}" template in every language.

## 0.12.8 (bb 0.52.0)

- Strings: since bb 0.51 eight built-in plugins (Account Pooler, Automations,
  bb harness, Composer, bb connect, Git, Provider usage, Skills) keep most
  of their interface in shared chunks (`dist/chunks/chunk-<hash>.js`),
  which `npm run strings` did not read. It now follows each plugin entry's
  imports into its chunks and files the strings under the entry
  (`plugin:git/app`); the 0.52.0 snapshot gains 438 strings and the
  "where" of 275 more (#79). ru, de and zh-CN carried most of them from
  bb 0.50; the other languages had none.
- All languages: the hint under Settings → General → Links ("When enabled,
  localhost URLs are rewritten to use the same host or IP address you use
  to open BB. For example: http://localhost:3000/ → …") is translated. bb
  builds it from a template literal with two URLs, so it is a template in
  `patterns.json`, not a snapshot key; a URL longer than 64 characters (a
  host name over 51) leaves it English, the limit of a template's name
  (#141) (#79).
- ja: the strings of those chunks (288: the Account Pooler and bb connect
  settings, the Git panel, Automations, Skills, bb harness sign-in), and
  158 runtime strings that ru, de or zh-CN translate and that bb 0.52.0
  still renders: thread status rows sent by the bb server ("Context
  compacted", "Provider rate limit reached", …), labels from filtered
  properties ("Show full diff", "Open file"), and the hints bb builds
  around its own labels (shortcut actions in Settings → Keyboard, adding,
  removing and moving every sidebar footer item, task statuses). Hints
  around a plugin's name ("Open Memory details") stay English: a
  third-party plugin may share the name (#162). bb connect's "This bb stays
  signed in … Turn remote access on to reach it again at <address>." reads
  as one sentence (`rows.json`). Templates for the bulk-archive notice
  ("Archived 3 threads") and the command palette's "Plugin: <id>" line.
  Strings of older bb versions stay out (#78).

## 0.12.7 (bb 0.52.0)

- Branch picker: "New branch" (the item under "Start from:") reads whole
  in every language (#116). bb
  renders it as "New" and a muted "branch" in two pieces, so only "New" was
  translated: 新 branch, 新規 branch, 신규 branch, «Новое branch», „Neu
  branch“. A row entry now translates both pieces as one label (新 + 分支,
  新しい + ブランチ, 새 + 브랜치, «Новая ветка», „Neuer Branch“, …).
- Thread details (Info panel): shorter labels for its narrow label column
  (#116). ru: the bare "Checkout" (the HEAD row with a detached HEAD, and
  the branch picker's item) reads «Чекаут», like uk, instead of the clipped
  «Переключиться»; "Checkout:" stays «Переключиться на:». ja: "Git status"
  reads Git 状態 instead of the clipped Git ステータス; sentences keep
  Git ステータス.
- Memory: the zh-TW tags placeholder is "work, test" and the pt-BR one
  «trabalho, teste» (#115): bb lowercases each tag and accepts only ASCII
  letters, digits, dots, underscores and hyphens, so neither Han tags nor
  «vírgula» could be saved. A test checks every language's
  placeholder against bb's tag pattern.
- Server move: "Archive the existing bb data at <path>" names the path as
  the place the data comes from, not where it goes, in de („Die vorhandenen
  bb-Daten aus diesem Verzeichnis archivieren:“) and pt-BR («Arquivar os
  dados do bb que estão em») (#115).

## 0.12.6 (bb 0.52.0)

- The bulk thread menu's "Archive 2 threads" and "Unarchive 2 threads" are
  translated in all nine languages (#74), worded like the "Archive 2
  threads?" dialog that "Archive" opens.
- "Collapse 3 child threads" (a thread's child threads card) is translated
  in ru, de, zh-CN, ja and uk (#91); es, pt-BR, ko and zh-TW had it. "Ran 3
  tools" already had a template in every language; the tests now cover it
  in each.
  A thread titled "3 child" gets the same label from bb in the sidebar
  ("Collapse 3 child threads") and is now read as the count, as es, pt-BR,
  ko and zh-TW already did (#154).
- The sidebar's "Expand <title> threads" and "Collapse <title> threads"
  take a thread title or an environment name, never a count (#97). ru, de,
  zh-CN, ja, uk and es dropped their count templates, which a title made of
  digits ("1") matched and turned into a count («Развернуть треды (1)»);
  the name templates of 0.12.4 now translate such a title too (up to the
  64 characters a `{name}` takes).

## 0.12.5 (bb 0.52.0)

- All languages: the warning before deleting the old copy of a server after
  a server move ("This permanently deletes the database, settings and
  plugin data <machine> kept when the server moved to <host>. …") reads
  whole in English. Its first piece was translated while the rest stayed
  English, which gave a half-translated destructive confirmation; the piece
  joins the other fragments in `dict/exclude.json` (#96).
- pt-BR: the divider above unread messages in a thread reads «Novas», in
  agreement with its label «Novas mensagens»; a bare "New" elsewhere stays
  «Novo» (#99).
- ru: "Desktop" reads «ПК» instead of «Рабочий стол»: bb means the desktop
  app (Settings → Keyboard, the Updates card) or, since bb 0.52.0, the
  machine type in machine settings, never the desktop screen (#92).

## 0.12.4 (bb 0.52.0)

- Labels found by collecting untranslated strings on a live bb (#131), in
  all nine languages:
  - the sidebar's section hints for screen readers: "Collapse <section>
    section", "Expand …", "New thread in <section> section", "<section>
    section actions", and the same hints of bb's own groups ("Threads",
    "Pinned") and of the Personal project, which name the group as the
    sidebar shows it;
  - "Collapse <title> threads" and "Expand <title> threads" on a thread
    with children;
  - status and hint labels: "Project: <name>", "Environment: <name>" (bb's
    environments Worktree, Project checkout and Personal folder named as the
    thread's header shows them), "Nothing to update on <machine>.",
    "Usage machine: <machine>", "<provider> usage for all accounts",
    "Create a worktree from <branch>" (and "from default", and the form
    with extra folders), "Ran <tool>" (and "Ran 2 commands", "Ran 3
    tools", "Ran 2 plugin steps"), "Nothing to update on 2 machines. 1
    offline.",
    the composer's send hints ("Steer current run (Enter), Ctrl + Enter to
    queue" and the like), "Home" in the navigation rail;
  - a child thread's status in its coordinator's timeline ("needs
    attention", "finished", "failed", …).
- A sidebar hint that holds the name of a section or a project is
  translated only through a template that keeps the name whole, so the name
  stays as bb wrote it: a section named "Threads" keeps its name in
  "Collapse Threads section", which bb's own group translates by its entry.
  The name of a section nested in a project is kept as well.
- pt-BR, ko, zh-TW: "Collapse <title> threads" puts the title in quotes,
  like the section hints.
- ru: "Environment: Project checkout" and "Thread details: Project
  checkout" spell «Чекаут проекта» as the label next to them does.

## 0.12.3 (bb 0.52.0)

- This plugin's name, "Interface Language", is never translated (#128): no
  dictionary has an entry for it any more, and the glossaries of all nine
  languages say so. It already stayed English on its card, in the settings
  sidebar and on its page; now also in bb's install dialog, the notice
  after an install and the banner of plugins that are not running.
- Third-party plugin names stay English in those places too: in the
  install dialog the name right before the catalog entry's id, in bb's
  notices about an install or an update the name under one of bb's
  captions that only ever stand next to a plugin's name ("Plugin
  installed", "Updating plugin…", …), in a toast and in the notification
  center, and in the banner of plugins that are not running the name its
  row's button is labelled with ("View details for …"). Only these places
  count: the same word elsewhere, also in the next notice or beside the
  banner, is translated as before.
- `bb i18n translate` lists the install dialog and notices among the places
  where a plugin name stays English.
- Removed the translations of the collect switch's old description, which
  no screen shows since 0.12.1.

## 0.12.2 (bb 0.52.0)

- New screenshots of all nine languages, the README image and the social
  preview, taken on bb 0.52.0 with synthetic data only: the plugin's name
  shows in English, as bb shows it everywhere else.
- The marketplace gallery shows the six most widely spoken languages:
  Simplified Chinese, Spanish, Russian, Brazilian Portuguese, German and
  Japanese, each on a different screen. Ukrainian, Korean and Traditional
  Chinese are in the new "Screenshots" section of the README with the
  others.

## 0.12.1 (bb 0.52.0)

- The plugin's details page no longer shows the two settings twice (#129).
  bb renders every declared setting as a form above the plugin's Language
  section, and the Plugin SDK cannot leave one out; the Language section
  now hides that form while it is shown, so it is the one place to edit the
  collect switch and your own translations; bb's settings search lands on
  the section's controls. `bb plugin config i18n` and the stored values are
  unchanged.
- The section shows the collect switch in English too (without a list), so
  collecting can be turned off from any window.
- The descriptions of those settings (in `bb plugin config i18n`, and in
  bb's form where it still shows) point to the Language section, in every
  language.

## 0.12.0 (bb 0.52.0)

- Dictionaries checked against bb 0.52.0 (snapshot +785 / −257 candidate
  strings; removed strings stay for older bb versions). New strings: 404 in
  Russian, German and Simplified Chinese, 414 in Japanese, Ukrainian,
  Spanish, Brazilian Portuguese, Korean and Traditional Chinese (ten of them
  were already in the first three). They cover device sign-in (Settings →
  Devices, pairing codes, Require sign-in; the pairing screen of a device
  that is not signed in yet comes before bb loads plugins and stays
  English), the MCP connections plugin and its timeline rows, Bulk reply,
  bb harness (its settings, model sign-ins and login prompts), background
  scripts, failed and undelivered turns, environment states, Open folder
  in…, sidebar pagination, the Help & community section, the new
  experiments and the 0.52 update headline.
- Thirteen new templates in every language: "Reply to {n} threads", "Sent
  to {n} threads", "Send to {n} threads (Enter)", "Couldn't send to {n}
  threads", "Write a follow-up for all {n} threads" (Bulk reply), "Running
  {n} background scripts / agents / commands / activities", and the MCP
  connections labels "Sign in to {name}", "Connections in {name}", "Who can
  use {name}" and "Signed in · until {name}".
- The "Early access" tag of a plugin name is translated on its own, as bb
  shows it apart from the name.
- Editor placeholders of bb 0.52: "Setting up environment...", "Send a
  follow-up message" (follow-up composer) and "Write a follow-up" (Bulk
  reply with one thread).
- Window titles: bb 0.52 names the settings section first ("Appearance ·
  Settings"); every language translates the section titles, and a plugin's,
  project's or machine's settings page keeps the name and translates
  "· Settings". The plain "Settings" stays for older bb versions.
- `dict/exclude.json`: ten sentence pieces of the pairing screen, the
  plugin page's viewer row, a signed-in device row and the MCP import card.
- Glossaries of all languages: device, sign-in, Require sign-in, revoke,
  MCP connection, header, script, gateway; plugin names Bulk reply, MCP
  connections, Personal folder; bb harness kept English.

## 0.11.10 (bb 0.51.0)

- The untranslated-strings collection never keeps a name or an e-mail
  address (#130). It keeps only bb's English strings (the snapshot of the
  bb version the dictionaries were checked against) and stores a label bb
  builds from a name as its template, repeats merged with their counts
  added ("Collapse {name} section", "New thread in {name} section",
  "{name}'s GitHub avatar", "Signed in as {name}"). Anything else, a
  thread title, a section or project name, "Codex <e-mail>", is not
  stored. So "Copy as JSON", the prefilled GitHub issue and
  `bb i18n missing` hand on bb's strings and templates only.
- The collection no longer counts text in the language itself: the German
  list counted the plugin's own „Sprache der Oberfläche: Deutsch“.
- The window sends only bb's strings and templates, a template once per
  name it was seen with. Besides the names of 0.11.8 it skips the
  composer's project button, the machine and project rows of the settings
  with their menu buttons, a machine in the machine picker and on the
  updates page, a found thread's project in the search (a highlighted
  "Checkbox" of "Vega Checkbox"), a thread title being dragged, the rows of
  a branch picker and a name that a label of its sidebar row holds (a
  nested section's header), so a thread called "Release" is not collected
  as a label. The server checks every batch and checks every row again
  when it is read. bb's strings the old filter dropped for a slash or a
  digit ("Mac/Linux") are collected now.
- Known limit: a name that is word for word one of bb's strings, shown
  where bb's markup does not mark it as a name, is counted as that string,
  and a nested section named "Open …" adds one to `Open {name}`. Nothing
  but bb's own text reaches the collection that way.
- What an earlier version collected read names too: on the first load only
  its templates are kept, and a window still on an earlier version adds
  templates only. bb's own strings are collected again as they show up.
- The prefilled GitHub issue lists templates apart, for `patterns.json`.

## 0.11.9 (bb 0.51.0)

- The local live check opens bb's dialogs (#127). With agent threads, after
  every screen of every language, it checks in each language a thread's
  context menu and its delete and archive dialogs with the child-thread
  sentence (#73), the same for two selected threads (#74), the Monaco
  editor's prompts (#101, #120: reload or open another file over unsaved
  edits, a save over a file changed on disk, "Disk version loaded."), and
  the cards of an agent that waits for an approval and for an answer. What
  they need is made only then: placeholder threads with a child each, two
  files in the demo repository, the Monaco editor switched on for the
  dialogs, and a Claude Code thread that writes a file outside its
  workspace and waits for the approval. Every dialog is closed with Cancel,
  Escape or "Keep disk version"; at the end the question is answered and
  the approval denied. Each dialog is a screen of its own
  (`<language>/dialog-*.png`), counted inside the dialog only (bb's
  labels, not the agent's own words in its question) and reported
  in "Dialogs (local run only)" (`dialogs` in `report.json`, with its own
  "Dialog problems"): never part of the coverage of the screens, the
  CI gate or the baseline of main. `--no-threads` (CI,
  `livecheck:docker`, `livecheck:smoke`) opens none. The dictionaries are
  unchanged. The first run checked all 12 dialogs in all nine languages
  with no clipped label and found the same English in each, left for
  their issues: "Archive 2 threads" and "selected" in the bulk menu (#74),
  "… and discard your unsaved changes?" after the file name (#135), and
  the approval card's detail lines (#136).

## 0.11.8 (bb 0.51.0)

- Names you gave are never translated, even when one equals a dictionary
  key (#106): a thread titled "Question" no longer reads «Вопрос» or 問題.
  Kept as bb wrote them, with their `title` hints: thread titles wherever
  bb renders its ThreadTitle (`.bb-thread-title`: sidebar rows, the thread
  header, the command palette, the phone's recent threads, child and
  archived threads), the title in the "Thread archived" notification and
  in the notification center, the link over a sidebar row ("Open …" for
  screen readers, which also no longer reaches the untranslated strings
  with the title in it), section
  names in the sidebar, project names in the sidebar organized by project
  and in the composer's project picker, the branch under a thread's
  composer and existing branches in the branch picker of a new thread's
  workspace. bb's own labels beside them ("Pinned", "Threads", the Personal
  project, "detached HEAD", "No project", "New branch", "Checkout") stay
  translated. The new `USER_CONTENT_SELECTOR` in
  `src/translate.ts` follows the rules of `translate="no"`: a label of
  ours that bb moves into such a name gets its English back, and in a row
  entry such a piece is only a fixed slot. README "Names you gave" lists
  the places bb 0.51 shows a name without a marker of its own.
- A row whose fixed piece sits under `translate="no"` or in a name is no
  longer taken apart and written again each time a pass walks over it or
  the piece changes (a thread renamed).
- A text node of ours that bb rewrites and moves under `translate="no"`
  or into a name forgets our translation: a name typed later that reads
  like it is no longer taken for ours and turned back into English.
- The live check does not count names as labels (#105): its own threads'
  English titles ("Edits and commands", "Plan only") are no longer listed
  as English strings left, and the title "Question" no longer reads as
  translated coverage.

## 0.11.7 (bb 0.51.0)

- Timeline search rows read as one sentence in every language (#113): the
  verb and the piece bb writes after it ("for useState in src", "for
  useState", "in src", "files") are translated together, done and in
  progress («Выполнен поиск «useState» в src», „Gesucht nach „useState“ in
  src“, 検索しました：src 内の「useState」, 已搜索 src 中的“useState”). The
  query and the folder stay as bb writes them, in the language's quotes; a
  query or folder over 64 characters leaves the row piece by piece. The
  rows of tools with their own label read the same way: Claude Code's Grep
  ("Searched files" + "for …") and Glob ("Found files" + "matching …").
- Row entries: a `{name}` takes bb's text only as written, with single
  spaces around the English words and no space at its edges; otherwise the
  row stays piece by piece, so a query with tabs ("foo<tab>in<tab>bar") or
  spaces at its edges is never split or trimmed.
- Exploration group headers are translated with plural forms in every
  language (#117): "Explored 3 files", "Explored 2 searches", "Explored 1
  list" and "Exploring …", both as one text node (a closed step) and as the
  verb and count of a group header («Исследовано: 3 файла», „Erkundet: 3
  Dateien“, 探索しました：3個のファイル, 탐색함: 파일 3개, 已探索 3 个文件). The
  counted exact keys "Explored 3 files" and "Explored 4 files" are gone
  from the Russian, German and Simplified Chinese dictionaries; "Explored 14
  commits" stays for older bb versions (0.51.0 counts files, searches and
  file listings only).
  Ukrainian, Spanish, Brazilian Portuguese, Japanese, Korean and Traditional
  Chinese get the bare verbs "Explored" and "Exploring" too. A header that
  counts several kinds ("Explored 2 files, 1 search") stays English after
  the verb (#122).
- Live check: the "Edits and commands" thread now also runs `grep -n Hello
  README.md`, so its timeline shows a search row.
- Live check: a row piece that only adds quotes around a value
  («useState») counts as translated, and the clipping check accepts a
  translation that puts two values with numbers in another order.
- `npm run dict` warns once per row piece missing from bb's strings, not
  once per entry.

## 0.11.6 (bb 0.51.0)

- Thread status indicator: "Unread thread failed" and "Unread thread
  succeeded" now report how a run the user has not seen yet ended, in
  Japanese (失敗した未読のスレッド / 成功した未読のスレッド) and Brazilian
  Portuguese (A conversa não lida falhou / A conversa não lida foi concluída
  com sucesso), as the other languages do; they read as the mark-unread
  action before (#101).
- Monaco prompts: the discard button no longer reads like Cancel next to it.
  Russian "Discard" is «Отбросить» (it was «Отменить» next to «Отмена»), and
  "Discard and open" is «Отбросить и открыть» in Russian, «Відкинути й
  відкрити» in Ukrainian (it started with Cancel, «Скасувати») and 변경 사항
  버리고 열기 in Korean (it started with Cancel, 취소). The Russian reload
  question, the Korean reload question (it asked 취소하시겠습니까, the word
  of the Cancel button) and the tooltip of "Keep disk version" in Russian,
  Ukrainian and Korean use the discard verb too (#120).

## 0.11.5 (bb 0.51.0)

- Sentences that bb renders as several text nodes are translated as one
  unit (#14). The new optional `dict/<lang>/rows.json` holds row entries
  with `__BB_NODE_X__` and `__BB_FIXED_X__` markers, one per text node: the
  translation fills the pieces bb rendered in its own word order and keeps
  values (commands, tool names, paths) as they are. The engine checks every
  entry and rejects a translation unless each marker appears exactly once,
  in order, and the fixed slots stay empty, so an entry can never add, move
  or re-parent a node or show a marker; protected areas, `translate="no"`
  and plugin names are never written, and anything that does not match
  leaves the row English. See "Sentences split into pieces" in the README.
- Every language gets the timeline rows "Waiting for approval to run …",
  "Waiting for approval to use …", "Waiting for permission to use …",
  "Delivering permission to use …", "Waiting for approval to edit files",
  "Listed files in …", "Listing files in …" and the group header "Waiting
  for approval on N commands" (file changes, tools) as one sentence («Ожидание
  одобрения на запуск ls -la», „Warte auf Freigabe zum Ausführen von
  ls -la“, 正在等待批准以运行 ls -la), and the child-thread sentences of the
  delete and archive dialogs with their plural forms (#73).
- Approval cards: "Allow network connection to …?", "Tool: …",
  "Permission: Read/Write N paths" and "Permission: Network access" are
  translated. "Today, 8:40 PM" translates "Today" and keeps bb's time as bb
  formats it for the browser's locale, in the formats of every browser
  locale a language serves (24-hour, "8:40 p. m.", 下午8:40, 오후 8:40).
- A row is read again when bb adds, removes or replaces a node in it, takes
  no value from outside the element that holds its words, never empties
  whitespace in a protected element, keeps a value's spaces as bb wrote
  them, and gives way to the user's own entry for one of its labels.
- The review sheets list the row entries under "Sentences translated as one
  unit", and the live check counts a translated row piece as translated.

## 0.11.4 (bb 0.51.0)

- Branch picker: "Checkout" and "Checkout:" now read as the Git action
  (check out an existing branch), not as the project's working copy, in
  Russian, Ukrainian, Simplified Chinese, Japanese, Korean, Spanish and
  Brazilian Portuguese (#108). The bare "Checkout" is also the HEAD row of
  the Git panel and the thread details; Simplified Chinese, which showed it
  in English, now shows 检出; Spanish shows Checkout and Ukrainian Чекаут,
  Git nouns that suit both the menu item and the HEAD row. Japanese keeps
  the bare "Checkout" English: チェックアウト does not fit the label column
  of the thread details. "Project
  checkout" and the other strings about the copy keep the noun. The
  glossaries say which is which.
- Server move: "Archive the existing bb data at <path>" now names the path
  as the place where the data is, not where it goes, in Simplified Chinese,
  Russian and Ukrainian.
- Memory: the Simplified Chinese tags placeholder is an example bb accepts
  (work, test): tags are split on a half-width comma and must be lowercase
  ASCII, so neither 逗号，分隔 nor Han tags can be saved.

## 0.11.3 (bb 0.51.0)

- The window title is translated on bb's own screens (#50): "Settings",
  "Browse · Plugins", "Installed · Plugins", "Create a plugin · Plugins",
  "<plugin> · Plugins", the skill and automation screens and the panel of
  Storage & retention, in every language. Each title is an entry of the new
  `dict/<lang>/titles.json` with the address of its screen, so a title is
  translated only there: a thread named "Settings" keeps its title, and so
  does any thread, project or plugin panel. A name inside a title (a
  plugin's, a skill's, an automation's) stays as bb writes it. Turning the
  plugin off or switching the language puts bb's title back, also after bb
  changed it meanwhile. Your own entries apply to a title as a whole. The
  review sheets list the titles of each language.
- An entry can also require search parameters (`query`): the catalog's
  titles hold only without `?shelf=`, where bb names a catalog collection
  instead. A path that could reach a thread's, a project's or an unnamed
  plugin panel's screen fails the build. A title under `translate="no"` or
  `data-bb-i18n-skip` stays as bb wrote it, and a page that has no
  `<title>` yet or gets a second one keeps working.
- Paths match like bb's router: in any case and against the decoded
  address, so `/THREADS/…` is a thread's screen to the build's check and
  `/SETTINGS/…` the settings page. A name may start or end with a no-break
  space. An automation's title is translated on its card and in its editor
  only; below them bb lists the automations, whose title stays English.

## 0.11.2 (bb 0.51.0)

- Settings search in the interface language: a query typed into bb's
  settings search is matched against the active dictionary's translations,
  and the English labels they stand for are listed below bb's results, each
  as the interface shows it with its English words under it: six at first,
  50 more with each "Load more", labels before descriptions (bb finds plugin
  settings by their descriptions too). The rows are buttons, reachable with
  Tab; while bb found nothing, Enter in the field picks the first and ↓ moves
  into the list, and a hidden status tells screen readers how many match. A
  choice puts the English words into bb's search, which then lists its own
  results. The field keeps what the user types and bb searches it unchanged,
  so English and mixed queries work as before; only the field of bb's
  settings sidebar is used. The dictionaries are the index: every language
  with a dictionary gets it, with the user's own translations; a language
  without one leaves bb's search alone (#47).
- Matching ignores case, Latin, Greek and Cyrillic diacritics, full-width and
  half-width forms and katakana versus hiragana; finds part of a word
  anywhere, like bb's English search; needs no spaces in Chinese and
  Japanese, where hiragana particles and endings next to kanji or katakana
  are optional; and matches inflected forms by their stem in alphabetic
  scripts and Korean. See "Settings search in your language" in the README
  for what is and is not matched.
- The reverse index of the active language is built once, when the field
  gets focus and the browser is idle (25–65 ms), and a query then takes one
  to two milliseconds. An error in it removes the plugin's list and leaves
  bb's search as it is.

## 0.11.1 (bb 0.51.0)

- Names of third-party plugins stay English where bb shows them as plugins:
  marketplace and installed cards, plugin lists, the settings sidebar and
  the plugin's own page (#49). The server reads the names from the installed
  plugins and the marketplace catalog of the bb it runs in, through the
  Plugin SDK, and reads them again when bb reports a plugin change; bb's own
  plugins keep their translated names. A plugin named "Agents" or "Skills"
  no longer reads «Агенты» or «Навыки» on its card, its page or in the
  settings sidebar, while bb's "Skills" settings heading stays translated:
  the same word elsewhere is translated as before. This plugin's own name,
  "Interface Language", is handled like any other community plugin and now
  stays English on its card, in the settings sidebar and on its settings
  page. Your own entries still win. `bb i18n translate` says when a text is
  a plugin name (`plugin name:`, `pluginName` in JSON). The glossaries say
  so in their "Plugin names" sections.
- The HTML attribute `translate="no"` keeps text and hints of an element
  English, like `data-bb-i18n-skip`; a `translate="yes"` inside turns
  translation back on, and a label bb moves under `translate="no"` gets its
  English back. The live check scores what the plugin translates the same
  way.

## 0.11.0 (bb 0.51.0)

- New language: Traditional Chinese for Taiwan (`zh-TW`, 繁體中文), 3,882
  strings and 47 templates, awaiting a native speaker's review (#102). It
  covers bb 0.51.0's interface and built-in plugins; the developer plugins
  and strings of older bb versions stay English for now. The draft came from
  the Simplified Chinese dictionary through OpenCC (`s2twp`), and every string
  was then reviewed against Taiwan's software vocabulary: the glossary
  (`dict/zh-TW/GLOSSARY.md`) fixes the terms (對話, 代理程式, 提供者, 外掛,
  存放庫, 封存, 釘選, 權限, 遠端存取), 你 as the form of address, full-width
  punctuation with 「」 quotes, and lists every word the conversion got wrong
  (許可權, 訪問, 智慧體, 會話, 倉庫, …). One context entry: the divider above
  unread messages reads 新訊息, while "New" elsewhere is 新.
- Browsers sending `zh-TW`, `zh-HK`, `zh-MO` or any `zh-Hant` tag get
  Traditional Chinese on Automatic; Hong Kong and Macau get Taiwan's
  vocabulary in their script, as CLDR derives them from `zh-Hant`. A bare `zh`
  and the Simplified tags stay with Simplified Chinese, and neither script
  falls back to the other.
- The plugin description names Traditional Chinese in every language; the
  previous descriptions stay translated for bb hosts that still show them.

## 0.10.0 (bb 0.51.0)

- New language: Korean (`ko`, 한국어), 3,881 strings and 47 templates,
  awaiting a native speaker's review (#98). It covers bb 0.51.0's interface
  and built-in plugins; the developer plugins (Plugin API docs, UI kit,
  Browser lab) and strings of older bb versions stay English for now. The
  glossary (`dict/ko/GLOSSARY.md`) fixes the register (polite 합쇼체
  sentences, -세요 instructions, noun labels), the terms (스레드, 워크트리,
  공급자, 설정), Western punctuation and the rule that no particle follows a
  placeholder: templates put the counter or the name where Korean needs no
  particle after it ("머신 5대 중 2대에 설치됨"). Browsers sending `ko` or any
  regional tag (`ko-KR`, …) get it on Automatic. One context entry: the
  divider above unread messages reads 새 메시지, while "New" elsewhere is 신규.
- Hangul counts as translated text: the collection of untranslated strings
  skips it, as it does Cyrillic, Han and kana.
- The plugin description names Korean in every language; the previous
  descriptions stay translated for bb hosts that still show them.

## 0.9.1 (bb 0.51.0)

- Context-dependent translations: an optional `dict/<lang>/context.json`
  gives one English label another translation in one place of bb, with one
  condition per entry: an aria-label of an element around it
  (`ancestorAriaLabel`), the text next to it (`siblingText`) or the settings
  section it is in (`settingsSection`). Conditions compare with bb's English,
  also where the plugin has already translated it; everywhere else the exact
  key applies as before, and a language without the file is translated
  exactly as before. `npm run dict` checks the files (an unknown field, a
  missing or second condition, a placeholder, a key of `dict/exclude.json`,
  the same key and condition twice fail) and lists the entries in the review
  sheets with their place.
- First entries: the divider above unread messages in a thread reads
  «Новые» in Russian, «Нові» in Ukrainian and «Nuevos» in Spanish instead of
  the singular «Новое», «Нове», «Nuevo»; the badge of the default provider
  in Settings → Providers reads «По умолчанию» in Russian instead of
  «Стандарт», which stays for the option "Default".
- Turning the translation off or switching the language restores the
  English bb shows now: a label bb changed after it was translated (a button
  going from "Send" to "Stop") used to get its first English back.
- `bb i18n translate` lists a text's context entries under `context:`
  (`context` in JSON). Your own entries (the user dictionary) still win
  everywhere, over context entries too.

## 0.9.0 (bb 0.51.0)

- New language: Brazilian Portuguese (`pt-BR`, Português (Brasil)), 3,832
  strings and 47 templates, awaiting a native speaker's review (#93). It
  covers bb 0.51.0's interface and built-in plugins; the developer plugins
  (Plugin API docs, UI kit, Browser lab) and strings of older bb versions stay
  English for now. The glossary (`dict/pt-BR/GLOSSARY.md`) fixes the variant
  (the Brazilian word wins where Brazil and Portugal differ: «arquivo»,
  «usuário», «Salvar», «Excluir»), the terms (conversa, worktree, Ajustes)
  and the «você» or impersonal address. Browsers sending `pt-BR` get it on
  Automatic; a bare `pt` and European or African Portuguese (`pt-PT`, `pt-AO`,
  …) stay English.
- The plugin description names Brazilian Portuguese in every language; the
  previous descriptions stay translated for bb hosts that still show them.

## 0.8.0 (bb 0.51.0)

- New language: Spanish (`es`, Español), 3,839 strings and 47 templates (the
  45 of every language plus "Ran {n} tool(s)" and "Collapse {n} child
  thread(s)"), awaiting a native speaker's review. It covers bb 0.51.0's interface and
  built-in plugins; the developer plugins (Plugin API docs, UI kit, Browser
  lab) and strings of older bb versions stay English for now. The glossary
  (`dict/es/GLOSSARY.md`) fixes the variant (neutral international Spanish),
  the terms (hilo, worktree, Ajustes), the informal «tú» or impersonal
  address and the opening ¿ and ¡. Browsers sending `es` or any regional tag
  (`es-ES`, `es-MX`, `es-419`, …) get it on Automatic.
- The plugin description names Spanish in every language; the previous
  description stays translated for bb hosts that still show it.

## 0.7.3 (bb 0.51.0)

- `bb i18n translate "<text>" [--locale L] [--json]` shows what the plugin
  does with one exact string: the translation and the entry that decides it,
  your own (the user dictionary), the shipped dictionary with its file
  (`core.json` or a batch in `src/`), a template from `patterns.json` named
  as written there, or no entry. An entry that keeps a label English says so,
  and a language without a dictionary is "no entry". Without `--locale` it
  uses the language of the bb window used last: windows now report it when
  they load in focus, on a switch and on focus.
- An agent skill (`skills/i18n/SKILL.md`) describes `stats`, `missing`,
  `clear` and `translate`, so an agent thread can inspect the translation.

## 0.7.2 (bb 0.51.0)

- The marketplace listing shows Simplified Chinese too: a screenshot of the
  provider settings in zh-CN.

## 0.7.1 (bb 0.51.0)

- The Language section of the settings shows the collected untranslated
  strings of the active language, most frequent first, as `bb i18n missing`
  lists them, and has the switch of the setting `collectMissing` itself.
  Copy the whole collection as a `core.json` template, or open a GitHub issue
  prefilled with the template, the bb and plugin versions and the language; a
  list too long for the link is cut to the most frequent strings with a note.
  Strings collected earlier stay there to copy or clear while collecting is
  off. The new texts are translated like the rest of the section.
- The server keeps collected strings up to 240 characters, the limit the
  collector already applies, instead of 200.

## 0.7.0 (bb 0.51.0)

- New language: Ukrainian (`uk`, Українська), 3,876 strings and all 45
  templates with the four Ukrainian plural forms, awaiting a native speaker's
  review. It covers bb 0.51.0's interface and built-in plugins; the developer
  plugins (Plugin API docs, UI kit, Browser lab) and strings of older bb
  versions stay English for now. The glossary (`dict/uk/GLOSSARY.md`) fixes
  the terms (тред, робоче дерево, проєкт), the informal «ти» or impersonal
  address, the 2019 spelling and the typographic apostrophe. Browsers sending
  `uk` or `uk-UA` get it on Automatic.
- The plugin description names Ukrainian in every language.
- The missing-string collector ignores every Cyrillic letter, including the
  Ukrainian «і», «ї», «є» and «ґ», which lie outside А-я.

## 0.6.1 (bb 0.51.0)

- Your own translations: the Language section of the settings has an editor
  for a per-language user dictionary (JSON keyed by language code, English
  text → translation), also available as the plugin setting
  `userDictionary`. Your entries win over the shipped dictionary and apply
  without a reload; a translation equal to its English text keeps that label
  English. Text with problems is reported in the editor and never applied;
  a save from a stale editor is refused instead of overwriting entries saved
  elsewhere. See "Your own translations" in the README.

## 0.6.0 (bb 0.51.0)

- New language: Japanese (`ja`, 日本語), about 3,900 strings and all 45
  templates, awaiting a native speaker's review. It covers bb 0.51.0's
  interface and built-in plugins; the developer plugins (Plugin API docs,
  UI kit, Browser lab) and strings of older bb versions stay English for now.
  The glossary (`dict/ja/GLOSSARY.md`) fixes the terms, the polite です・ます
  register, full-width punctuation and the spacing between Japanese and Latin
  text. It builds on two MIT-licensed sources: the Japanese messages of
  get-bb/bb pull request #8552 by ozekimasaki and hashi-yu/japanese.
- A sentence mark the dictionary value lacks is carried over full-width after
  Japanese text too (Han, hiragana, katakana or ー).
- The missing-string collector ignores Japanese text.

## 0.5.2 (bb 0.51.0)

- Shorter Russian and German labels where the phone layout of bb cut them:
  the Provider usage plugin description (ru, de), «Просмотр и правка» for
  "File Viewers & Editors", and the Russian name of the Custom instructions
  plugin is now «Свои инструкции».
- The live check also covers the compact phone layout of the bb mobile apps
  (390×844, the sidebar drawer and a thread's long-press menu), reported as
  `<language>@390` and gated in CI like the desktop layout. A label counts as
  clipped only where its English text would have fitted; the phone page
  header, which bb cuts with an ellipsis by design, is not checked for it.
- New template for ru, de and zh-CN: "Open workspace in {name}" (the
  workspace menu of a thread on the phone).

## 0.5.1 (bb 0.51.0)

- The delete dialog for a single thread is translated: title and button
  ("Delete thread?", "Delete thread") stayed English in every language.
- Simplified Chinese: the label "Delete 1 thread" goes through the
  same template as "Delete 3 threads", as in Russian and German.

## 0.5.0 (bb 0.51.0)

- The settings section shows the installed version and, when bb's update
  check finds one, a release within the saved version range:
  "Version 0.4.0 · 0.4.1 available · Update". The button asks once more
  ("Update to 0.4.1?"), then runs bb's update job (bb's checks and rollback)
  and follows it; a failure or rollback is shown in the section, and a
  rollback again after a reload while bb still offers the same release. The plugin makes no requests of its own: it asks bb
  (`plugins.checkUpdates`). With bb's "Plugin updates" experiment on,
  Settings → Updates lists the update and the button becomes a link there. A
  release outside the range is only named, with a link to Settings → Updates.
  Nothing appears outside the section: no toasts, no badges. On a bb without
  these plugin APIs the line is left out.

## 0.4.0 (bb 0.51.0)

- New language: Simplified Chinese (`zh-CN`, 简体中文), a full dictionary of
  about 5,600 strings and all 43 templates, awaiting a native speaker's
  review. The glossary (`dict/zh-CN/GLOSSARY.md`) fixes the terms, the form
  of address (你), full-width punctuation and the spacing between Chinese and
  Latin text.
- Language codes may carry a region. `zh-CN` serves the Simplified Chinese
  browser tags (`zh`, `zh-CN`, `zh-SG`, `zh-Hans`); Traditional Chinese
  (`zh-TW`, `zh-HK`, `zh-Hant`) stays English.
- A sentence mark the dictionary value lacks is carried over full-width after
  Chinese text (`。`, `：`, `？`, `！`, `…`).
- The missing-string collector ignores Chinese text, as it ignores Russian.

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
