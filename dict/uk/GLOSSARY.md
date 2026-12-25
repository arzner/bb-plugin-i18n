# Ukrainian glossary for bb

Fixed terminology: one English term = one Ukrainian equivalent across the
whole interface. Language code `uk` (directory `dict/uk/`, dictionary field
`"uk"`). Browsers sending `uk` or `uk-UA` get this dictionary on Automatic.

Translated from the English source strings. The Russian dictionary was read
only to see where and how a string is used; Ukrainian terms, word order and
declensions are this glossary's own. Spelling follows the 2019 orthography
(«проєкт», «проєктор»). Terminology decisions are listed under "Decisions"
at the end. The dictionary awaits a review by a native speaker.

## Core terms

| English | Ukrainian | Note |
|---|---|---|
| thread | тред | тред, треду, тредом; треди, тредів; see Decisions |
| new thread | новий тред | |
| child thread / parent thread | дочірній тред / батьківський тред | the bare key "Parent" is «Батьківський» |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | батьківський тред; те саме середовище | like «дочірній тред»; no common short form of «середовище» |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | Завдання: …, Документи: …, Задачі GitHub: …, Пул-реквести GitHub: … | the heading's words and the colon of «Проєкт: …»; the item and the tracker project as written, the status by its entry |
| conversation | розмова | |
| side chat | бічний чат | also the plugin name |
| turn | хід | «цей хід», «хід агента» |
| session (a provider session) | сеанс | |
| project | проєкт | 2019 spelling |
| environment | середовище | |
| worktree | робоче дерево | as in the Ukrainian Git vocabulary |
| workspace | робочий простір | |
| checkout (noun: a project's copy on a machine) | робоча копія | the Git verb is «перейти на»; the branch picker's "Checkout:" is the action; the bare "Checkout" is «Чекаут» (see Git) |
| machine | машина | |
| host | хост | |
| server | сервер | |
| provider | провайдер | Claude Code, Codex, Pi |
| model | модель | |
| reasoning | міркування | |
| effort (reasoning effort) | рівень міркування | bare "Effort" → «Зусилля» only where space is short |
| thinking (indicator) | Думає | |
| plugin | плагін | |
| marketplace | маркетплейс | |
| skill | навичка | |
| prompt | промпт | |
| tool | інструмент | |
| agent | агент | |
| proxy | проксі | |
| settings | налаштування | |
| automation | автоматизація | a scheduled agent or script run |
| workflow | робочий процес | plugin name «Робочі процеси»; «процеси» alone in a tight category label («Завдання й процеси») |
| memory (agent memory) | пам’ять | RAM is also пам’ять |
| terminal | термінал | |
| filesystem | файлова система | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | згорнути / розгорнути | |
| snapshot (of a sandbox or a filesystem) | знімок | «створення знімка файлової системи» |
| compute (a cloud machine's running resource) | обчислювальний ресурс | |
| panel | панель | |
| pane | область | |
| sidebar | бічна панель | |
| footer (sidebar footer) | нижня панель | the bare word, as in «Налаштувати нижню панель», «Прибрати з нижньої панелі»; the settings title "Sidebar footer" spells the whole place out: «Нижня частина бічної панелі» |
| composer | поле введення | the message box |
| timeline | стрічка | |
| attachment | вкладення | |
| goal | ціль | |
| plan | план | the permission mode and a plan the agent writes |
| permission mode | режим доступу | |
| usage | використання | "usage limits" → «ліміти використання» |
| limit | ліміт | |
| steer (a running turn) | скерувати | the button "Steer" → «Скерувати» |
| follow-up | уточнення | |
| handoff | передача | |
| queue / queued message | черга / повідомлення в черзі | |
| toast / notification | сповіщення | |
| archive / unarchive | архівувати / розархівувати | the button "Archive" → «Архівувати» |
| pin / unpin | закріпити / відкріпити | |
| server move | перенесення сервера | |
| desktop app | застосунок для ПК | "app" is «застосунок», not «додаток» |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | ПК | one value for both meanings, as in ru; «Для ПК» fit the badge only |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | Ноутбук, Хмара | |
| safe mode (plugins) | безпечний режим | |
| Default (an option) | Типово | not «За замовчуванням», a calque |
| New (the divider above unread messages in a thread; `context.json`) | Нові | as in «Нові повідомлення»; «New» elsewhere stays «Нове» |
| System default | Як у системі | |
| Automatic (…) (a file viewer option) | Авто (…) | |
| preset | пресет | |
| remote access | віддалений доступ | |
| pairing / pair | сполучення / сполучити | |
| "paired <time>", "last seen <time>" in a machine's status line | «сполучена 2 хв тому», «була в мережі 3 год тому» | машина is feminine; "Yesterday" reads «вчора» inside the line |
| "<n> to fix" (Provider CLIs badge of a machine) | «2 потребують виправлення» | 1 потребує |
| approve / approval | схвалити / схвалення | |
| compact (context) | стиснути | |
| sandbox | пісочниця | |
| secret | секрет | |
| vault (Docs plugin) | сховище | |
| route (how machines reach the server) | маршрут | |
| warm worktrees (set up ahead of time) | готові робочі дерева | the badge "3 warm" → «3 готові» |
| cold storage (archived threads moved to files) | холодне сховище | |
| thread outline | зміст треду | |
| section (a group in the sidebar, "Collapse … section") | розділ | |
| Home (the start page, first button of the navigation rail) | Головна | |
| needs attention (a child thread's status after its title, coordinator's timeline) | потребує уваги; also «завершено», «завершено з помилкою», «перервано», «призначено тобі», «призначення знято» | |
| rail (strip beside the conversation) | смуга | |
| directive (Markdown) | директива | |
| instructions | інструкції | "Custom instructions" → «Власні інструкції» |
| tailnet | tailnet | |
| account | обліковий запис | «акаунт» only where space is short |
| sign in / sign out | увійти / вийти | |
| repository | репозиторій | |
| phone | телефон | |
| folder / directory | тека / каталог | «тека», not «папка» |
| browser | браузер | |
| editor | редактор | |
| file | файл | |
| device (a browser, phone or computer signed in to this bb) | пристрій | |
| sign-in (noun; device sign-in) | вхід; «Пристрої з виконаним входом» | |
| Require sign-in (the switch in Settings → Devices) | Вимагати вхід | |
| revoke (a signed-in device) | відкликати; «Відкликання» | |
| MCP connection (an MCP server connected to bb) | MCP-підключення | |
| header (HTTP request header) | заголовок | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | його перемикачі (in a list: «його вхід і перемикачі») | |
| script (bb harness, background script) | скрипт; «Фоновий скрипт» | |
| gateway (MCP gateway) | шлюз | |
| Early access (tag after a plugin name) | Бета | short: the tag shares the settings sidebar row with the plugin name; the full «Ранній доступ» stays in the plugin name |
| 1 update available, {n} updates available (the title of the updates sheet: the sidebar's badge, a phone's drawer) | Є 1 оновлення, Є {n} оновлення | short: the title shares its line with the sheet's two buttons; at 390 px ru «Доступно 1 обновление» was cut there (159 px for 165), uk's «Доступне 1 оновлення» is as wide |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Ukrainian |
|---|---|
| Default | Типово |
| Plan | План |
| Accept Edits; Edits (its compact label) | Приймати правки; «Правки» |
| Approve for me | Схвалюй за мене |
| Full Access | Повний доступ |
| Bypass Permissions | Обхід дозволів |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | Збірка, the word of a build elsewhere («новіша збірка»), next to План; «Режим сеансу: Збірка», «Режим сеансу: План» |
| Session Mode (the mode button's hint) | Режим сеансу; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

## Git and VCS

| English | Ukrainian |
|---|---|
| commit (noun) | коміт |
| commit (verb) | закомітити |
| branch | гілка |
| merge (noun) | злиття |
| merge (verb) | злити |
| merge base | база злиття |
| diff | диф (in running text often «зміни») |
| pull request | пул-реквест (short: PR) |
| fork (verb) | форкнути |
| stash | стеш |
| rebase | ребейз |
| checkout (verb) | перейти на; the branch picker's "Checkout:" is «Перейти на:»; the action as a noun: «перехід» |
| Checkout (the bare label) | чекаут: one key names the branch picker's branch-switch item and the HEAD row of the Git panel and the thread details ("Checkout · detached HEAD"), so it must not be a command |
| staged / unstaged | проіндексовані / непроіндексовані |
| remote | віддалений репозиторій |
| upstream | upstream |
| push / pull | надіслати (push) / отримати (pull) |
| uncommitted | незакомічені |

## Actions (buttons: infinitive, no period)

Buttons and menu items use the infinitive, as Windows, macOS and the
Ukrainian editions of GitHub and VS Code do: «Видалити», «Створити тред».

| English | Ukrainian |
|---|---|
| Send | Надіслати |
| Stop | Зупинити |
| Retry | Повторити |
| Cancel | Скасувати |
| Discard (changes) | Відкинути; «Відкинути й відкрити». Never «Скасувати», which is Cancel in the same dialog |
| Close | Закрити |
| Delete | Видалити |
| Remove | Прибрати (from a list) |
| Rename | Перейменувати |
| Edit | Редагувати |
| Copy | Копіювати |
| Save | Зберегти |
| Open | Відкрити |
| Create | Створити |
| Add | Додати |
| Update | Оновити |
| Install | Встановити |
| Uninstall | Видалити |
| Enable | Увімкнути |
| Disable | Вимкнути |
| Archive | Архівувати |
| Unarchive | Розархівувати |
| Pin | Закріпити |
| Unpin | Відкріпити |
| Search | Пошук |
| Loading… | Завантаження… |
| Done | Готово |
| Failed | Помилка |
| Running | Виконується |
| Idle | Простоює |
| Unread | Непрочитані |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in «» quotes, so it is not read as a common noun: «Видалити «Пам’ять»».
A sentence uses exactly the name the plugin itself shows.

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

| English | Ukrainian |
|---|---|
| ACP providers | Провайдери ACP |
| Agent Annotations | Анотації агента |
| Ask User Question | Запитання користувачу |
| Automations | Автоматизації |
| Browser Automation | Автоматизація браузера |
| Claude Code provider | Провайдер Claude Code |
| Codex provider | Провайдер Codex |
| Concurrency limit | Ліміт паралельності |
| Custom instructions | Власні інструкції |
| Docs | Документи |
| Drafts | Чернетки |
| File Editor | Редактор файлів |
| GitHub PR Status | Статус PR на GitHub |
| GitHub Star | Зірка GitHub |
| Inline visualizations | Вбудовані візуалізації |
| Keep Awake | Не засинати |
| Memory | Пам’ять |
| PDF preview | Перегляд PDF |
| Personal workspace | Особистий робочий простір |
| Pi provider | Провайдер Pi |
| Plugin API Tester | Тестер API плагінів |
| Project checkout | Робоча копія проєкту |
| Prompt Library | Бібліотека промптів |
| Provider retry | Повтор у провайдера |
| Provider usage | Використання провайдерів |
| Remote access | Віддалений доступ |
| Secrets | Секрети |
| Server switcher | Перемикач серверів |
| Side chat | Бічний чат |
| Storage & retention | Сховище й зберігання |
| Tasks | Завдання |
| Theme Preview | Перегляд теми |
| Workflows | Робочі процеси |
| Worktree | Робоче дерево |
| Bulk reply | Масова відповідь |
| MCP connections | MCP-підключення |
| Personal folder (formerly Personal workspace) | Особиста тека |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a product name is
translated: «Modal Sandbox [Експеримент]». The tag is a noun, «Експеримент»,
also where bb shows it apart as a badge next to the name: the badge is about
90 px wide (the page header on a phone), and «Експериментально» does not fit
(#328). Third-party plugin names stay as they are.

The settings section of this plugin keeps the English word so a lost user
finds it: «Мова · Language» (`languageWord` in `src/messages.ts`).

## Status lines

Tool activity in the timeline ("Loaded skill", "Viewed image") reports what
happened, so it is a short past-tense sentence or a short participle:
«Навичку завантажено», «Зображення переглянуто», «Дочекався агентів».

## Typography

1. **Quotes** are «», nested „“.
2. **Apostrophe** is the typographic ’ (U+2019): «пам’ять», «з’єднання».
3. **Dash** between words is a spaced en dash or em dash as in the
   original; a hyphen only inside compound words («офлайн-словник»). «Веб»
   is written together with the next word: «вебсторінка», «вебпошук».
4. **Ellipsis:** keep the single `…` of the original («Завантаження…»).
5. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: «Запусти `codex login` на машині.»

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP,
   ACP, API, CLI, SSH, URL.
2. **Sentence case:** capitalize the first word only («Новий тред», not
   «Новий Тред»).
3. **Buttons and menu items use the infinitive** («Видалити»), not a verbal
   noun («Видалення»). Headings and section names are nouns.
4. **Keep the original's trailing characters:** `…`, `:`, `?`, `!`, arrows.
5. **Headings have no trailing period.** Full-sentence hints keep the period
   if the original has one.
6. **Shorter than the original or about the same.** A string lives in a
   narrow button or sidebar row. Ukrainian runs longer than English: drop
   words the context makes obvious («Створити» rather than «Створити новий
   тред» inside the thread menu) and prefer the shorter synonym.
7. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
8. **Do not guess:** if a string is a code fragment, an icon name, a file
   path, a technical identifier, or its meaning is unclear without context,
   leave `uk` empty. An empty value is safe: the string stays English.
9. **Informal «ти», or impersonal.** Prefer impersonal phrasing («Не вдалося
   видалити», «Потрібно увійти»). When the original is an imperative
   addressed to the user, use the informal singular: «Вибери проєкт»,
   «Запусти `claude` на машині». Never «Ви», never the polite plural
   imperative («Виберіть»).
10. **Plugin names:** descriptive names of built-in plugins are translated,
    product names are not (see "Plugin names").
11. **Feminine and neuter agreement** follows the noun: «Тред архівовано»,
    «Машина не в мережі», «Плагін вимкнено». Impersonal «-но/-то» forms
    («збережено», «видалено», «скопійовано») report a finished action
    without agreement problems; prefer them in toasts.

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/uk/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **Plural forms in the CLDR order one|few|many|other:**
   `{n} тред|{n} треди|{n} тредів|{n} треду` (1, 21 тред; 2, 3, 4 треди;
   0, 5, 11 тредів; 1.5 треду). The fourth form (`other`) is for fractions;
   without it the last form is used, so a count that can never be
   fractional may stop at three forms.
2. **Avoid agreement where it gets awkward.** After a verb or a preposition
   the noun changes case; a label with a colon or parentheses reads well and
   needs one form: «Машин не в мережі: {n}», «Згорнути дочірні треди ({n})».
3. **With two numbers** the form agrees with the last one, as in English
   («Встановлено на {n} з {n2} машини|…машин|…машин»).
4. **Relative times:** "5m ago" → «{n} хв тому», "11h ago" → «{n} год
   тому», "1d ago" → «{n} дн. тому», "2w ago" → «{n} тиж. тому».
5. **`{name}` is someone's data** (a machine, a version): never decline it,
   build the phrase around it («На {name}», «bb оновлено до {name}»).
6. **A name in a sidebar hint** goes in «» quotes: «Згорнути розділ «{name}»»,
   «Згорнути треди «{name}»». bb's own groups are named as the sidebar shows
   them: «Згорнути розділ «Треди»».
7. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 6: the link over a thread's row
   «Відкрити тред «{name}»», with a draft «Відкрити тред «{name}» (ненадіслана
   чернетка)»; the new-thread button and the menu of a project's or a machine's
   group «Новий тред у розділі «{name}»», «Дії з розділом «{name}»», worded
   like the same header's «Згорнути розділ «{name}»» and like bb's own Personal
   project. The name is never changed, so the phrase is built around it.
   Outside the sidebar: «Відкрити машину «{name}»», «Дії з машиною «{name}»» (a
   machine's row in Settings → Machines and its page); «Відкрити налаштування
   проєкту «{name}»», «Дії з проєктом «{name}»» (a project's row and page);
   «Дії з текою «{name}»» (a folder's row, `{name}` is its path); «Дії з
   плагіном «{name}»» (a plugin's page). The tooltip of a group's new-thread
   button reads as the button, a project group's touch sheet on a phone as the
   group's menu. Names stay as written; a built-in plugin's name is the
   glossary's, as its page shows it.
8. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   «Готові робочі дерева проєкту «{name}» на машині «{name2}»: робоче дерево теки «{name3}»». The `title` of the machine a terminal
   starts on (`terminal`) is «Машина: {name}», like bb's own "Machine: Loading…".
9. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page «Дії з робочою копією на машині «{name}»» (`{name}` is the
   machine); the switch and the settings of a plugin's page and its card in the
   catalog «Увімкнути плагін «{name}»», «Вимкнути плагін «{name}»»,
   «Налаштування плагіна «{name}»», «Подробиці про плагін «{name}»»; the drag
   handle of a project in Settings → Projects «Перемістити проєкт «{name}»»; an
   account's row in the Account Pooler «Відкрити обліковий запис «{name}»»,
   «Дії з обліковим записом «{name}»», «Перемістити обліковий запис «{name}»»,
   «Подробиці про обліковий запис «{name}»» (`{name}` is the account's label);
   an MCP connection's row «Відкрити MCP-підключення «{name}»»; a skill's page
   «Дії з навичкою «{name}»»; an automation's row and page «Увімкнути
   автоматизацію «{name}»», «Вимкнути автоматизацію «{name}»», «Дії з
   автоматизацією «{name}»». A machine group's touch sheet on a phone reads as
   the group's menu. The file preview's "Not found on <machine>. Pick another
   machine above." (#197) is a template that keeps the machine's name as
   written: «Не знайдено на машині «{name}». Вибери іншу машину вище.»; bb's
   own "this machine" in its place is an exact entry, «Не знайдено на цій
   машині. Вибери іншу машину вище.».

10. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker «Машина для використання: {name}», its tab panel
   «Використання {name} для всіх облікових записів» and «Використання {name2} на
   {name}» (`{name}` is the machine or the usage source the picker shows,
   `{name2}` the provider; both kept as written); the titles of the Account
   Pooler's dialogs «Видалити обліковий запис «{name}»?» and «Увійти знову в
   обліковий запис «{name}»» (`{name}` is the account's label). The details
   dialog's title is the label alone and stays as written.

11. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog «Встановити плагін
    «{name}»», «Встановити плагін «{name}» — {label}», «Плагін «{name}»
    встановлено — {label}», «Скасувати встановлення плагіна «{name}»», its
    tooltip «Встановлюється плагін «{name}». Натисни, щоб скасувати.»; an
    installed plugin's card «Подробиці про плагін «{name}»»; the banner of
    plugins that are not running «Подробиці про плагін «{name}»». `{name}` is a
    built-in plugin's name as this glossary words it, a third-party plugin's as
    written; `{label}` is bb's count or state after the name («{n}
    встановлення|{n} встановлення|{n} встановлень|{n} встановлення», New, Built
    in), translated as that label is elsewhere. A skill's card «Подробиці про
    навичку «{name}»», «Форкнути «{name}» у нову навичку bb», its tooltip
    «Форкнути «{name}»» (the skill's name as written). The handle of a row in a
    list sorted by dragging «Перемістити «{name}»» (`{name}` is the row's label
    as the row shows it). Templates around bb's labels: the shortcut recorder
    «Записати сполучення для «{label}», поточне сполучення {name}» (`{label}` is
    bb's action in this language's words, `{name}` the person's keys as
    written), «Записати сполучення для «{label}», поточне сполучення не
    призначено», «Запис сполучення для «{label}». Натисни клавіші або Escape,
    щоб скасувати.», «Очистити сполучення для «{label}»», «Скинути сполучення
    для «{label}»»; the sort menus «Сортування: {label}», «Сортування: {label},
    за зростанням», «Сортування: {label}, за спаданням»; a provider's notice
    «Доступне оновлення {name}». A plugin marketplace's row in Settings → Plugin
    marketplaces «Увімкнути маркетплейс «{name}»», «Оновити маркетплейс
    «{name}»», «Прибрати маркетплейс «{name}»» (`{name}` is the marketplace's
    display name as written).
    The controls of those rows name the same label (#243): «Показати «{name}» на
    бічній панелі» (the checkbox of the sidebar's customize lists), «Показати
    «{name}» на нижній панелі» (Settings → Sidebar footer), «Додати «{name}» на
    нижню панель» and «Прибрати «{name}» з нижньої панелі» (the footer's
    customize list); `{name}` is the row's label as the row shows it, like the
    handle's. A provider's CLI notices (#244): «CLI {name} не встановлено», its
    description «Встанови {name}, щоб bb міг запускати сеанси {name}.» (the same
    provider's name twice), and «Потрібне оновлення {name}»; the provider's name
    as written.
    The update notices' descriptions (#293), the versions as written: «{name};
    потрібна версія {name2}+», «{name}; потрібна новіша версія», «{name};
    доступний новіший випуск»; with bb's "Installed version unknown" for the
    version «Встановлена версія невідома; потрібна версія {name}+», «Встановлена
    версія невідома; потрібна новіша версія», «Встановлена версія невідома;
    доступний новіший випуск», «Встановлена версія невідома -> {name}» ("0.30.1
    -> 0.41.0" has no words and stays as it is). The composer's notice of a
    provider whose CLI is missing or too old (#294): its title «{name} не
    встановлено», «Потрібне оновлення {name}» and its button «Встановити
    {name}», «Оновити {name}» (shown when bb has an install action; name hints
    of the place `provider-notice`), its description «Встанови {name}, перш ніж
    починати тред.», «Онови {name}, перш ніж починати тред.», and bb's version
    sentence after it «Встановлено версію {name}; потрібна версія {name2} або
    новіша.», «Встановлено версію {name}; потрібна новіша версія.», «Потрібна
    версія {name} або новіша.»; the provider's name as written.

12. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge «Навичка «{name}»: BB Official», «Навичка «{name}» спільна для {label}», «Навичку «{name}» імпортовано з {label}», «Навичка «{name}» входить до плагіна «{name2}», її читають {label}», «Навичка «{name}» входить до плагіна «{name2}» (плагін {label})»
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    «Входить до плагіна «{name}».», «Входить до плагіна «{name}», читають: {name2}.» (rows), «Читають: {name}», and a
    provider's skill's menu «Постачається з {name}»; the registry card's byline «від {name}»
    (the source as written), its counts «{n} зірка|{n} зірки|{n} зірок|{n} зірки», «{n}K встановлень» and bb's short
    forms «{n}K зірок», «{n}M встановлень» (one form: a thousand of anything), the
    placeholder «Завантаження навички «{name}»», a file's note «Не вдалося завантажити {name}.», the path's hints
    «Копіювати шлях навички: {name}», «Відкрити {name} у новій вкладці», the delete dialog «Видалити «{name}» з поточного розташування? Цю дію не можна скасувати.», and a person's
    search «Немає навичок, що відповідають «{name}»», «Немає навичок, що відповідають «{name}» з цими фільтрами.», «Немає ресурсів skills.sh, що відповідають «{name}»», «Немає плагінів, що відповідають «{name}»». A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: «Вимкнути плагін «{name}» (помилка, не запущено)» (also with «incompatible» and «missing»); the
    first-run guide's cards «Увімкнути плагін «{name}»», «Вимкнути плагін «{name}»». A marketplace's toast
    «Маркетплейс «{name}» додано» with «Плагінів у каталозі: {n}. Додавання маркетплейсу нічого не встановлює.», and its remove dialog «Прибрати маркетплейс «{name}»?» (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/uk/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **Connector words are verbal nouns:** "to run" → «на запуск», "to use" →
   «на використання», "approval to edit files" → «схвалення редагування
   файлів»: «Очікування схвалення на запуск ls -la».
2. **Listing:** «Отримано список файлів у {name}» (done), «Отримує список
   файлів у {name}» (in progress); `{name}` is the folder.
3. **Child threads:** «Його / Їхній {n} дочірній тред теж буде видалено»
   with one|few|many|other; the impersonal «буде видалено / архівовано»
   needs no agreement with the number.
4. **Group headers:** «Очікування схвалення: {n} команда» (also «зміна у
   файлах», «інструмент»): a colon spares the agreement with the count.
5. **Search:** «Виконано пошук «{name}» у {name2}» (done), «Шукає «{name}» у
   {name2}» (in progress); without a folder «Виконано пошук «{name}»», without
   a query «Виконано пошук у {name}», with neither «Виконано пошук у файлах».
   The query is the user's text: it goes in «».
6. **Exploration headers:** «Вивчено: {n} файл / пошук / список» (done),
   «Вивчає {n} файл» (in progress), one|few|many|other (not «Досліджено»,
   «Досліджує»: shorter, so the commonest summaries of two concepts fit a
   phone's row, #396). The same text
   serves the header as one text node (`patterns.json`). A header that counts
   several kinds ("Explored 2 files, 1 search") declines every count on its
   own: «Вивчено: 2 файли, 1 пошук» (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): «{n} помилка / помилки / помилок», «перервано: {n}»
   (the steps are of any kind, so the colon spares the agreement), both
   joined with a comma: «2 помилки, перервано: 1».
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: «Знайдено файли за шаблоном «{name}» у
   {name2}» (done), «Шукає файли за шаблоном «{name}»» (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): «Вибрано: {n} тред»
   with one|few|many|other; the colon spares the agreement of the participle,
   as in item 4.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): «Надіслано в тред » + the recipient's thread link, the counterpart of
   «Повідомлення від» ("Message from"); the title is a fixed slot and stays as
   written.
10. **Work summaries** (#263). One concept per kind of work, a colon after
    the participle as in items 4 and 6: «Створено / Видалено / Змінено /
    Перейменовано: {n} файл», «Переглянуто / Згенеровано: {n} зображення»,
    what bb ran named by its noun alone, as a tally: «Команди: {n}»,
    «Субагенти: {n}», «Інструменти: {n}», «Кроки плагіна: {n}» (#471; the
    noun says the work was run: «Вивчено: 1 файл, 1 пошук; виконано: 1
    команда» took 343 px of a phone's row of 326 px, «…; команди: 1» 270
    px; before, #470 had «Виконано:» for all four so that neighbours named
    it once),
    «План оновлено {n} раз / рази / разів»; web research «Вивчено в
    мережі: 2 запити, 1 вебсторінка» («в мережі» keeps it apart from
    exploration, so «запит» needs no «пошуковий», #396; not «в інтернеті»:
    «Вивчено: 1 файл; вивчено в інтернеті: 1 запит» took 329 px of a
    phone's row of 326 px, «в мережі» 317 px, #471). In progress, a verb with the count as its
    object where the noun reads the same («Створює / Видаляє / Редагує /
    Перейменовує {n} файл», «Переглядає / Генерує {n} зображення»,
    «Вивчає в мережі: …»), a colon after «Виконується» («Виконується:
    {n} команда / субагент / інструмент / крок плагіна»), «Оновлення
    плану». A summary of several concepts joins them with «; » and
    lowercases every one after the first: «Вивчено: 3 файли, 1 пошук;
    змінено: 2 файли; команди: 1», «Команди: 1; інструменти: 1».
    Neighbouring concepts whose translations start with the same words
    before the count name them once, the later counts going on as items
    of the first one's list (#470): in progress «Виконується: 2 команди,
    1 субагент». A group's header keeps the
    pieces of its first concept and adds the rest after the second piece;
    what bb ran puts its noun in the verb's piece («Команди:» + «2»);
    images being generated read «Генерує» + «2 зображення» (the bare noun
    «Генерація» takes no count). Approval groups of several kinds:
    «Очікування схвалення: 1 команда, 2
    зміни у файлах», «Відхилено: 1 команда, 1 інструмент».

## Decisions

1. thread: **тред**. «Гілка» is the Ukrainian Git term for a branch and
   would collide with it on every screen; «потік» reads as a process thread;
   «розмова» is kept for "conversation". The loanword is what Ukrainian
   developer communities say for an agent or chat thread.
2. Form of address: **informal «ти», impersonal by default**, mirroring the
   Russian dictionary's decision. Ukrainian software traditionally addresses
   the user with «Ви»; bb's English voice is casual, so the informal register
   fits it, and impersonal phrasing covers most strings without choosing.
3. worktree: **робоче дерево**, the Ukrainian Git term for a working tree.
4. workflow: **робочий процес** rather than a loanword.
5. Default (an option): **Типово** rather than the calque «За замовчуванням».
6. app: **застосунок**, not «додаток» (which means an add-on or appendix).
7. folder: **тека**, not «папка».
8. composer: **поле введення**.
9. side chat: **бічний чат**, as it sits beside the main thread.
10. Apostrophe: the typographic **’** (U+2019).
11. "Listed" stays English (empty value): one key serves the marketplace
    label next to a publication date and the timeline prefix "Listed files
    in …", and no Ukrainian word fits both.

## Approval card and editor prompt (#135, #136)

| English | Ukrainian |
|---|---|
| Item: {name} (approval card: the provider's item id) | Елемент: {name} |
| Command: {name} (approval card) | Команда: {name} |
| Action: {name} (approval card: what a command does) | Дія: {name} |
| Write root: {name} (approval card: the folder the agent may write under) | Корінь запису: {name} |
| Session grant: … (approval card: what "Allow for session" grants) | Дозвіл на сеанс: …; «запис {n} шляху / шляхів», «читання {n} шляху / шляхів», «доступ до мережі» |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | Відкрити {file} і відкинути незбережені зміни? |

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

| English | Ukrainian |
|---|---|
| System prompt | Системний промпт |
| System tools | Системні інструменти |
| MCP tools | Інструменти MCP |
| Memory files | Файли пам’яті |
| Custom agents | Власні агенти |
| Skills | Навички |
| Messages | Повідомлення |
| Free space | Вільне місце |
| Autocompact buffer | Буфер автостиснення |
| Manual compact buffer | Буфер ручного стиснення |
| Tool results (under Messages, bb's own) | Результати інструментів |
| Tool calls (under Messages, bb's own) | Виклики інструментів |
| Assistant messages (under Messages, bb's own) | Повідомлення асистента |
| User messages (under Messages, bb's own) | Повідомлення користувача |
| Attachments (under Messages, bb's own) | Вкладення |
| Redirected context (under Messages, bb's own) | Перенаправлений контекст |
| Unattributed (under Messages, bb's own) | Без категорії |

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

| English | Ukrainian |
|---|---|
| Five-hour limit | П’ятигодинний ліміт |
| Daily limit | Денний ліміт |
| Weekly limit | Тижневий ліміт |
| Weekly · &lt;model&gt; (a window of one model family) | Щотижня · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | П’ятигодинний ліміт · Gemini, Денний ліміт · Gemini |
| Current session (a provider's label of a window of another kind) | Поточний сеанс |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | Використання за день, Використання за тиждень, Використання за місяць |
| {n}% used | 10% використано |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | Скидання через 5 хв, через 2 год, через 2 год 33 хв |
| Resets &lt;date&gt; | Скидання: пт, 22:00 |
| Resetting now | Скидається зараз |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are «год» and «хв» without a dot and «дн.» with one, the number before them not declined. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Ukrainian |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 год, 1 дн., 7 дн. |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 дн. · Opus, 5 год · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | Використання за 7 дн. |
| 33m, 2h 33m, 3d 4h (the time left) | 33 хв, 2 год 33 хв, 3 дн. 4 год |
| now (the time left of a window resetting now) | зараз |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | Ліміт на 2 дні, Ліміт на 3 години |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | the frame as in English |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Ukrainian |
|---|---|
| Usage could not be refreshed. | Не вдалося оновити дані про використання. |
| Usage resources could not be listed. | Не вдалося отримати список ресурсів використання. |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | Не вдалося оновити дані про використання. Показано останнє оновлення. |
| &lt;machine&gt; is offline. Showing last update. | Server не в мережі. Показано останнє оновлення. |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server не в мережі. Дані про використання оновляться, коли машина знову під’єднається. |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | Не вдалося зібрати дані про використання цього облікового запису. Спробуй оновити використання. |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic обмежує частоту перевірок використання цього облікового запису. |
| Couldn’t check usage for this account. | Не вдалося перевірити використання цього облікового запису. |
| Usage has not been observed for this account. | Дані про використання цього облікового запису ще не отримано. |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | Не вдалося перевірити використання цього облікового запису. Показано останнє оновлення. |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | Не вдалося зібрати дані про використання цього облікового запису. Спробуй оновити використання. Показано останнє оновлення. |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | Завантаження використання провайдерів… |
| No machines are enrolled. (bb 0.43) | Немає зареєстрованих машин. |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "3 год тому · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "з {n}% перевагу мають інші облікові записи". The reset in the words of the usage views' «Скидання через …» in lower case:
"— · з 98% перевагу мають інші облікові записи", "42% · скидання через 2 год 5 хв · з 90% перевагу мають інші облікові записи"; the other forms «скидання через 45 хв», «скидання: Dec 22» (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
«Ліміт вичерпано», "Held" as «Призупинено»; with the reset worded as in the window's line above
(«Ліміт вичерпано · скидання через 2 год 5 хв», «Ліміт вичерпано · скидання: Dec 22») or the time of the next try, kept as the browser
writes it («Призупинено · повтор о 14:05»). A Codex window named by its length, "3 hour",
"30 minute", "2 day": «3 години, 30 хвилин, 2 дні».

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: «використано 3 год тому», «використано щойно».

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, the
impersonal form as the account's row of #306: «видано 3 год тому», «видано щойно»,
«використано 5 хв тому», «не використано».

An account's badge "Active", on each account selected for new conversations (#315), after the plan in the
row and in the dialog, is one account (обліковий запис): «Активний» (a context entry of its
markup; bb's general "Active" of lists and filters stays «Активні»).

## Question card with several questions (#180)

| English | Ukrainian |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 запитання, 5 запитань, 21 запитання |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | Запитання 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 з 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 з 3, Запитання 2 з 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | Активні дочірні треди (3); Активні дочірні треди (3), потрібне введення: &lt;title&gt;: &lt;question&gt; |

The lead "Delivering answers to" reads «Передавання відповідей на», like «Очікування відповідей на»: the count after it is in the accusative («на 2 запитання»).

## The timeline's leads and parent changes (#201)

| English | Ukrainian |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | «Запуск: mcp__notes» (short: a phone's row has no room for «Виконується:»), «Виконано: mcp__notes», as «Виконано: {name}» before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | «Резервна модель: a → b», like «Резервна модель»; «Повторне під’єднання... 2/5»; «Попередження»; the values as written; where a value would need a case, a colon after it: «{name}: не показано моделі» |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | «Необроблена подія Codex»; «Провайдер «codex» неочікувано завершив роботу з кодом 1»; «Агент ACP «…» неочікувано завершив роботу», like «Агент ACP завершив роботу»; «MCP-сервер «notes» з … пропущено: …»; «запуск зі стандартним рівнем» for "launching it at its default effort"; the values as written, a reasoning level («xhigh»), a signal and a transport («http») too; «{name}.mcp.json» keeps the file's name |
| Permission granted for this turn: / …for this session: (a row's lead, the permission after it; without a colon when there is none) | Доступ надано на цей хід: / на цей сеанс: |
| Failed to create / delete / rename / edit (a file change's lead, the path after it) | Не вдалося створити / видалити / перейменувати / відредагувати |
| Interrupted while creating / deleting / renaming / editing | Перервано під час створення / видалення / перейменування / редагування |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | Очікування схвалення на редагування &lt;path&gt; |
| file changes (after "Permission denied:"), web search (a search without queries) | зміни файлів, вебпошук |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | призначено, звільнено від, передано |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | призначено батьківському треду, звільнено від батьківського треду, передано батьківському треду |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | помилка, перервано (as the summary's «перервано: {n}»); the hint «Файл прочитано (3s, помилка)» |

The leads report what happened in the neuter, like «Змінено», «Прочитано»: «Перервано», «звільнено від». bb's fallback "parent" (a change that names no parent) takes its case from the verb, so each verb has a row entry with it (#213): «призначено батьківському треду», «звільнено від батьківського треду», «передано батьківському треду».

## bb's small labels (#212, #215)

| English | Ukrainian |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | відкрити |
| Open file / Show full diff (the Diff tab's links after its notices, #215) | Відкрити файл / Показати повний диф |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | Відкрити теку в {name} / Відкрити теку в {name} ({name2}) |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Ukrainian |
|---|---|
| row / column (a CSV file's table) | рядок / стовпець |
| line (of a text file, of a diff) | рядок |
| Column {n} (bb's header of a column the file leaves unnamed) | Стовпець {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | Показано перші рядки ({n}). / Показано перші стовпці ({n}). / Показано перші рядки ({n}) і стовпці ({n2}). |
| {name} CSV preview (the table's `aria-label`, the file's name) | Перегляд CSV-файлу «{name}» |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | Показано перші рядки: 5 000 з 12 000 у файлі. |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | Диф завеликий для показу (20 001 — кількість змінених рядків). |
| Show diff panel / Show thread info panel (the right panel's tabs) | Показати панель дифу / Показати панель відомостей про тред |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | Показати панель «{name}» |

bb writes these counts with the browser's number format («5 000» in a
Ukrainian browser), and in the two row entries they are fixed slots, which
have no plural form: the words around a count never agree with it (rule 2
of the templates: a colon or parentheses). The CSV notes say the count in
parentheses for the same reason. A piece's own spaces stay: "Too large to
display (" ends right before the count, so the words after it follow a
space, and the long file's note ends with words («… з 12 000 у файлі.»).

## GitHub plugin's state badges (#221)

| English | Ukrainian |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | відкрито |
| draft (a pull request's state; `markup: github-pr-state`) | чернетка |
| merged (a pull request's state; `markup: github-pr-state`) | злито |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | Відкрито |
| closed (a pull request's state; `markup: github-pr-state`) | закрито |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | відкрито |
| closed (an issue's state; `markup: github-issue-state`) | закрито |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | схвалено |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | схвалив |
| commented (a review's state; `markup: github-review-state`) | прокоментував |
| dismissed (a review's state; `markup: github-review-state`) | рев’ю відхилено |

A state is the impersonal short form, for a pull request and an issue
alike, like the glossary's «Закрито», «Злито»: «відкрито», «злито»,
«закрито»; «чернетка» is a noun. The review decision is «схвалено». A
review's state follows the reviewer's name as a past-tense verb, like the
existing «запитав зміни»: «схвалив», «прокоментував»; a dismissed review
is «рев’ю відхилено» (someone else dismissed it). The plugin's search
suggestions ("open" after `is:`) stay English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Ukrainian |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | Змінених рядків: {n}. |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | Показано перші змінені файли: {n}; у показаній частині додано рядків: {n2}, видалено: {n3} |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | Показано перші змінені файли: 300 — решту змін пропущено. |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | Показано перші елементи: 10 000 — у проєкті їх більше. |

The count of "{n} changed lines." stands after a colon, so the template
has a single form; `{n}` reads a Ukrainian browser's «9 500» (#230). The
note over a cut-off diff and the one under the Monaco editor's cut-off
file list are row entries whose count is a fixed slot: the words never
agree with it (a colon before it, a dash after it). The toolbar's hint of
a cut-off diff has a template for each of bb's eight plural spellings, one
form, the counts after colons.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Ukrainian |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | статус — open, closed, merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | виконавець або @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | хто відкрив |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | має мітку |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | у репозиторії |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | немає — assignee, label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | Змінити статус задачі #{n}, зараз відкрито |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | Змінити статус задачі #{n}, зараз закрито |
| #{n} closed (the toast after an issue's state changed) | Задачу #{n} закрито |
| #{n} reopened (the toast after an issue's state changed) | Задачу #{n} знову відкрито |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | Відкрито / Закрито |
| Assignee (the uppercase column header of the list of issues and pull requests; `markup: github-list-header`) | Кому |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). They stay about as short
as bb's English, so a phone's suggestion list still shows the qualifier
before them: «виконавець або @me» (the general «Виконавець»). «статус» is
the column's «Статус». The button's hint and the choices of the menu and
of the select on an issue's page use the impersonal state words of the
button («зараз відкрито», «Відкрито», «Закрито»); the general "Open" is
the action «Відкрити». The toasts name the issue: «Задачу #12 закрито»,
«Задачу #12 знову відкрито» (the menu's «Знову відкрити задачу»); the
number is the issue's, not a count, so one form. The list's uppercase
column header "Assignee" is 80 px wide: «ВИКОНАВЕЦЬ» (81 px at 11 px)
fills it to the edge, so the column reads «Кому» (the list's header only,
`markup: github-list-header`), like ru; "Assignee" elsewhere stays
«Виконавець». «Оновлено» is wider than its 56 px column too, but the
column after it has no header, so nothing collides.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Ukrainian |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} репозиторій · синхронізовано {label} (repos: «{n} репозиторії», «{n} репозиторіїв») |
| {n} repo · synced never (the same line before the first sync) | {n} репозиторій · ще не синхронізовано |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; відкрив задачу · оновлено 5 хв тому |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; відкрив пул-реквест · оновлено 1 дн. тому |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 пройдено |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 пройдено · не пройдено: 2 |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | Задачу #{n} призначено тобі |
| Unassigned from #{n} (the toast after "Unassign me") | Задачу #{n} більше не призначено тобі |
| {n}m ago / {n}h ago / {n}d ago (the time in the column "Updated" of the list of issues and pull requests; `"place": "github-list-time"`) | {n} хв / {n} год / {n} дн. |

The login opens the body's first line and stays as written; the verb
after it is masculine like the review states («схвалив», «прокоментував»),
«оновлено» impersonal like the issue's state («відкрито»). The checks'
summary names the failing ones after a colon («не пройдено: 2»). The toasts
name the issue in the impersonal form of «Задачу #12 закрито» and address
the reader with «ти». The list's column "Updated" («Оновлено», 56 px) holds
a short time («12 год», «44 хв», «3 дн.», `"place": "github-list-time"`);
every other time keeps «тому». Titles, labels, check names and logins in the
plugin stay as their authors wrote them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Ukrainian |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | Активність · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | Змінені файли · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 1 файл / 2 файли / 5 файлів |
| details ↗ (the link after a check's name in a pull request's checks) | подробиці ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | ⚡ агент, ⚡ агент 2 |

The headings keep the words of the general entries «Активність», «Змінені
файли» with bb's count after «·». The change summary takes the plural of
«{n} файл». «подробиці ↗» is «Подробиці» ("Details") in bb's lowercase; the
badge says «агент» lowercase like bb's "agent". Check names and labels
beside them stay as their authors wrote them (#257).

## Account Pooler, bb connect, the Git panel and Automations (#161)

The settings and panels of the built-in plugins that bb 0.52.0 loads from
shared chunks.

| English | Ukrainian |
|---|---|
| pool (the Account Pooler's accounts) | пул: «У пулі немає облікових записів» |
| quota | квота: «Поріг перемикання за квотою», «тижнева квота» |
| failover order | порядок перемикання при збої |
| metered fallback (an API key in the pool) | платний резервний варіант |
| Rotate (a machine's token) | Замінити: «Заміни токен, якщо він міг витекти» |
| Account selection: Stay until limit, Back to first, Spread load, Expiring quota first (the select is 160 px wide, about 110 px for the text) | Вибір облікового запису: До ліміту, До першого, Розподіляти, За скиданням |
| &lt;model&gt; 7 day (a usage window of one model family) | Opus за 7 днів |
| expose (a port, a dev server) | відкрити доступ: «Відкрити доступ до порту»; «Спільні порти» |
| run (an automation's run) / Run now | запуск / Запустити зараз |
| schedule (an automation's) | розклад: «Власний розклад», «Не заплановано» |
| Ahead / Behind (a branch against its merge base); even with | Попереду / Позаду; in the Git status row of the thread details «Попереду main на 2», «Позаду main на 1», «Попереду main на 2, позаду на 1», «На рівні з main» |
| Untracked (a file) | Не відстежується |
| Committed / committed changes | Закомічено / закомічені зміни |
| Unified / Split (the diff view) | Об’єднаний / Розділений |
| whitespace (in a diff) | пробіли: «Приховати пробіли» |
| Change status, currently &lt;status&gt; (a task's status button) | Змінити статус, зараз: Готово |
| Account dialog footer (Account Pooler; one row that does not wrap): Refresh usage, Sign in again | Оновити, Увійти (a context entry next to "Refresh usage") |
| Signed in with an API key / with a subscription, &lt;n&gt; models (bb harness's sign-in status, one text) | Вхід виконано з API-ключем, 3 моделі; …, але цей провайдер не має моделей для такого способу входу |

A sentence bb splits before a link or a value ("Finish signing in on" +
the link, "Sign out of" + the provider, "Waiting for you to authorize…
expires in" + the time) is translated so that the value reads right after
it: «Заверши вхід на», «Вийти з», «… спливає через». bb connect's
remote-access-off sentence is two rows (`rows.json`): «… щоб знову
зв’язатися з ним за адресою me.getbb.app.»

A name bb puts after its own words (the account after "Sign out of",
"Signed in again to" and "Connected", the repository after "Couldn't read changes in") is a
fixed slot of a row, so an account named "Email" stays "Email"; bb harness's
title of an account in its list of signed-in accounts is a name place
(#330). More texts bb builds around a name or a value (#330, #324):

| English | Ukrainian |
|---|---|
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | Доступ телефона можна відкликати на панелі керування getbb.app. |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | Хаб приймає запити · 3 в роботі · використовують: Server; Хаб не приймає запити · 0 в роботі · жодна машина не використовує · оновлення… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Увійти в Anthropic (the words of "Sign in to {name}": shorter than the English, so the button, which does not wrap, fits a 390 px phone) |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | Увійди як &lt;account&gt;. |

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
link's infinitive: «getbb.app відхилив нове сполучення. Отримати новий код і спробувати знову.» Alone the tail
has an empty value (#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): «Популярні навички агентів із skills.sh. Встанови одну з них, і будь-який агент, яким ти користуєшся в bb, зможе її запускати.»
- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."); the tail goes on from the button's infinitive: «Перевірити доступ до мікрофона і побачити доступні пристрої.»
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is «Встанови» there only: «Встанови TestFlight, потім приєднайся до бета-тестування bb, щоб установити застосунок на iPhone.»
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."); the link is «Завантаж новий застосунок» there only: «Ця версія застосунку bb не може сама увійти в bb. Завантаж новий застосунок — він сам виконає вхід. Або введи код нижче.»
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead: «Керується в глобальних налаштуваннях.», «Успадковано від глобальних налаштувань.»

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «Користуйся далі 1.2.0 і перевір знову, коли з’явиться сумісна версія плагіна.»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb не вдалося активувати Acme Tools. Відновлено версію 1.2.0 та її дані.»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «Джерело: Acme Plugins, сторонній маркетплейс, який BB не перевіряє.»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «Твої треди, налаштування й дані плагінів переносяться на studio. Коли перенесення завершиться, усі машини й застосунки перемкнуться, а поточна машина сервера працюватиме далі як звичайна машина.»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «Переглянь файли на studio, щоб указати наявну робочу копію.»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «Клонування на studio… Це може тривати якийсь час.»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «була в мережі 3 год тому»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «Місце на диску: 12.3 ГБ вільно з 500 ГБ»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k токенів»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «На машині сервера виконай bb access pair, або відкрий «Налаштування → Пристрої» на пристрої, де вже виконано вхід, і введи код.»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «Увійди в Claude Code у терміналі нижче.»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «Увійди на github.com, потім встав код, який там покажуть.»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: «Увійди у браузері, потім встав код, який там покажуть.»
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «Також використовується: Відкрити налаштування, Новий тред. Яка команда спрацює, залежить від контексту.»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «Сполучення вже використовується: Відкрити налаштування. Замінити на: Новий тред?»
- sizes with the language's units, a size in bytes as bb writes it: «Місце на диску: 256 КБ вільно з 1 ТБ», «Місце на диску: 0 B вільно з 500 ГБ»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «Готового маршруту ще немає. Налаштуй його в розділі Налаштування → Машини.»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ). Видали його на панелі керування.»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | uk |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | «Проєкти (крок пропущено)»: «крок» keeps the suffix neutral for every step's label |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | «Замінити токен машини «studio-mac»», the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | «Claude через Account Pooler»: both names kept as written |
| Google AI Ultra plan (a model provider) | «План Google AI Ultra» |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | «OpenAI (підписка ChatGPT)», «Kimi Code (підписка)»: «підписка» as in «Вхід виконано з підпискою», the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | «Лише режим коду», «Код і напряму», «Лише напряму» |
| API key (the placeholder of bb harness's API key form, in its lists "Model providers" and "Signed in"; `context.json`, #336) | «Ключ»: the general «API-ключ» (74 px) does not fit the field on a 390 px phone, which «Зберегти» and «Скасувати» leave 48 px; the form's button «Використати API-ключ» and its note («Ключ зберігається…») name it |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is «агент», "the person" «користувач», an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as an action, an infinitive like the other commands' («Запускати й переглядати сталі робочі процеси BB»); a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: «Навичка, яку цей плагін додає твоїм агентам»; a mention provider's: «Згадки через @, #», the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | картка; «картка входу», «показує йому картку» |

## A thread's screen: queue, prompt cache, background work (#273)

| English | uk |
|---|---|
| prompt cache | кеш промпту: «Кеш промпту сплив: …» |
| &lt;n&gt; tokens of a thread's history, the count as bb writes it ("950", "12k", "1m") | «950 токенів», «12k токенів»: after "k" or "m" the plural of many, one form; where agreement is awkward, the count in parentheses or after a colon |
| queued message &lt;n&gt; | «повідомлення 2 у черзі», «Видалити повідомлення 2 з черги» |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | «Надішлеться сьогодні о 17:30», «… завтра о …» |
| Split left, right, top, bottom (drop zones, next to "Move left": «Ліворуч») | «Розділити: ліворуч», «… праворуч», «… зверху», «… знизу» |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353: the tab's label and the card's title as they show it) | «Закрити вкладку «README.md»», «Згорнути «План»» |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | «Від: Fix the login», «Відповідь на запитання «Database»» |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | «Від: Fix the login» (short: the line beside the status has 318 px at 390 px), «Fix the login завершено» as in the timeline, «Доставлено результат Bash», «за 5 хв», «утримує Tasks · …», «повтор: 17:30», «продовження: 17:30», «спроба 2»; a status there is no longer than its English where it can be: «Надсилання: 17:30», «Після зупинки треду» |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | «Машину «studio-mac» від’єднано» |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | uk |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | бічна панель: «Відкрити робочий процес «release-checks» у бічній панелі»; «Керування робочим процесом «release-checks»» for its controls |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | «Агенти: 2/5», as thread-detail's card; the panel «Агенти: 2/5 · 1m 34s від запуску» |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | «1m 34s від запуску» while it runs, «1m 34s загалом» once it is over: the word after the time, which comes first when no agent has started |
| not started (a phase's count before its first agent) | «не почато», lowercase as bb writes it; bb's capitalized «Не почато» elsewhere |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is «Інша робота» |

## Settings, the Plugins page, machines, the server's move (#273)

| English | uk |
|---|---|
| cookies (the BB browser's import, with a count) | cookie, Latin and invariable: «Імпортовано cookie з Chrome: 12», «Пропущено: 3» |
| old server copy | стара копія сервера |
| switch over (the server's move) | перемикатися на: «Усі машини й застосунки перемикаються на {name}.» |
| version range | діапазон версій |
| rolled back | відкочено: «Оновлення до 1.2.0 не вдалося, його відкочено.» |
| screenshot, avatar | знімок екрана, аватар |
| authorization code | код авторизації |
| log (a provider CLI's setup or update log) | журнал налаштування, журнал оновлення (as «Копіювати журнал оновлення») |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | uk |
|---|---|
| crashed / stopped working | збій (as «Збій плагіна навігації бічної панелі»), перестав працювати; a slot's free name in «…» with «більше не працює» |
| input control | елемент введення |
| a plugin form's checks | imperative on ти: «Вибери щонайменше 2 варіанти.», «Введи не більше ніж 80 символів.» |
| threads with a parent | дочірні треди |
| B, KB, MB, GB | Б, КБ, МБ, ГБ after the number: «Звільнено 12 МБ» |
| exit code, signal | код, сигнал: «Команда завершилася з кодом 127» |

## Storage & retention (#273, tier 2, part 1)

| English | uk |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | КБ, МБ, ГБ, ТБ after the number: «Вільно 40 МБ»; a size in bytes stays as bb writes it, «512 B» |
| a relative time after a label | «Востаннє використано 5 хв тому», «Останнє перенесення: 2 дн. тому»; the row's status in lowercase: «проскановано 3 год тому» |
| development instance, dev instance | екземпляр розробки |
| dev server | сервер розробки |
| leftover checkout | залишена робоча копія |
| orphaned storage | осиротілі дані |
| uncommitted change, commit on no branch | незакомічена зміна, коміт поза гілками |
| storage action | дія зі сховищем |
| two counts in one sentence | each count after a colon or in parentheses, so no noun agrees with the first: «Файлів від 10 МБ: 5, в архівованих тредах: 1.» |
| a retention policy's option "After 1 week" | Через 1 тиждень (a row) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | uk |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name, declined in quotes or after «плагіна»: Відкрити в «Документах», до сховища «Документів», Неприпустиме посилання плагіна «Документи» (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: «Підзавдання для QA-4…» |
| bb's fallback "default" (a preset's branch or machine: "Worktree · main · default") | типово: «Робоче дерево · main · типово» |
| the checks' counts ("3 passed, 1 failed, 2 pending") | after a colon each: «пройдено: 3, не пройдено: 1, очікують: 2»; alone in a badge the count first: «2 з помилками», «1 виконується» |
| the Git plugin's tally ("3 files, +10 -2") after a label | the count after the label in parentheses or after a colon: «Змінені файли (Незакомічені): 3, +10 -2», «Усі зміни — файлів: 3, +10 -2» |
| paused (worktrees on a paused machine) | the count first, «· 1 призупинено» (the Git card's row is narrow; «Зміни · 2 робочі дерева» keeps the count in front too) |
| a task's status "Todo" | До виконання (a column of the board; «Завдання» is the plugin's name) |
| upload (a task's attachment) | вивантажити, as «Вивантаження» |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | uk |
|---|---|
| image (a Modal sandbox's container image: "Image 2", "Image 2 Dockerfile") | образ: «Образ 2», «Dockerfile образу 2» (not «зображення», a picture) |
| a script's environment variables ("3 env vars") | «3 змінні середовища», with all four plural forms |
| a thread open in split (the sidebar's mini-map: "<title> — open in split") | «<title> — відкритий поруч», as «Відкрити поруч»; a section «<name> — є тред, відкритий поруч» |
| a row action's slot ("Row action 1: Archive") | «Дія з рядком 1: …», as «Дії з рядком» |
| the Account Pooler's parent pool | «надсилаються до пулу на <host>»; a provider's own credentials «власні облікові дані» |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | uk |
|---|---|
| a shared port's URL (bb connect) | «URL спільного порту», as "Shared ports" «Спільні порти» |
| an account's usage window (the usage panel's warning) | «вікно ліміту» |
| a starred prompt's time (Prompt Library) | «Додано в обране 3 хв тому», «Використано 2 дн. тому» |
| an in-progress Git operation (the checkout picker) | «незавершеним злиттям», «незавершеним ребейзом»; cherry-pick and revert stay English |
| a panel open in split (the navigation's mini-map) | «Документи, відкрито поруч» |
| LLM tokens (Codex's goal) | «токен», with all three plural forms |
