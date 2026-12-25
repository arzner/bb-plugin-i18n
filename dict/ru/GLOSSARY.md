# Russian glossary for bb

Fixed terminology. No deviations: one English string = one Russian variant
across the whole interface.

## Core terms

| English | Russian |
|---|---|
| thread | тред |
| new thread | новый тред |
| side chat | сайд-чат |
| turn | ход |
| project | проект |
| environment | окружение |
| worktree | рабочее дерево |
| machine | машина |
| pairing / pair; "paired <time>" in a machine's status line | сопряжение / сопрячь; «сопряжена 2 мин назад», «сопряжена вчера» (машина, feminine) |
| "last seen <time>" in a machine's status line | «была в сети 3 ч назад», «была в сети вчера» |
| "<n> to fix" (Provider CLIs badge of a machine) | «2 требуют исправления» (1 требует) |
| host | хост |
| provider | провайдер |
| model | модель |
| reasoning | рассуждение |
| plugin | плагин |
| skill | навык |
| prompt | промпт |
| tool | инструмент |
| agent | агент |
| settings | настройки |
| automation | автоматизация |
| workflow | воркфлоу |
| memory | память |
| terminal | терминал |
| sandbox | песочница |
| filesystem | файловая система |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | свернуть / развернуть |
| snapshot (of a sandbox or a filesystem) | снимок; «создание снимка файловой системы» |
| compute (a cloud machine's running resource) | вычислительный ресурс |
| panel | панель |
| pane | область |
| sidebar | боковая панель |
| footer (sidebar footer) | подвал |
| composer | поле ввода |
| timeline | лента |
| attachment | вложение |
| goal | цель |
| plan | план |
| permission mode | режим доступа |
| usage | расход |
| limit | лимит |
| checkout (noun: a project's copy on a machine) | рабочая копия; the branch picker's "Checkout:" is the action, the bare "Checkout" is «Чекаут» (see Git) |
| steer (a running turn) | направить |
| follow-up | уточнение |
| handoff | передача |
| queued message | сообщение в очереди |
| toast | уведомление |
| server move | перенос сервера |
| desktop app | приложение для ПК |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | ПК |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | Ноутбук, Облако |
| safe mode (plugins) | безопасный режим |
| parent thread | родительский тред |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | родительский тред, like «дочерний тред»; «то же окружение» (no common short form) |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | Задачи: …, Документация: …, Задачи GitHub: …, Пул-реквесты GitHub: …; the heading's words and the colon of «Проект: …»; the item and the tracker project as written, the status by its entry («Today · Бэклог») |
| Parent (bare key in the thread info panel) | Родитель |
| Default (an option) | Стандарт |
| Default (badge of the default provider, Settings → Providers; `context.json`) | По умолчанию |
| New (the divider above unread messages in a thread; `context.json`) | Новые |
| System default | Как в системе |
| Automatic (…) (a file viewer option) | Авто (…) |
| route (how machines reach the server) | маршрут |
| warm worktrees (set up ahead of time) | готовые рабочие деревья |
| warm (badge next to a count) | готово |
| cold storage (archived threads moved to files) | холодное хранилище |
| thread outline | оглавление треда |
| section (a group in the sidebar, "Collapse … section") | раздел |
| Home (the start page, first button of the navigation rail) | Главная |
| needs attention (a child thread's status after its title, coordinator's timeline) | требует внимания; also «завершено», «завершено с ошибкой», «прервано», «назначено тебе», «назначение снято» |
| rail (strip beside the conversation) | полоса |
| directive (Markdown) | директива |
| tailnet | tailnet |
| device (a browser, phone or computer signed in to this bb) | устройство |
| sign-in (noun; device sign-in) | вход; «Вход в этот bb», «Устройства с выполненным входом» |
| Require sign-in (the switch in Settings → Devices) | Требовать вход |
| revoke (a signed-in device) | отозвать; «Отозвать», «Отзыв» |
| MCP connection (an MCP server connected to bb) | MCP-подключение |
| header (HTTP request header) | заголовок |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | его переключатели (in a list: «его вход и переключатели») |
| script (bb harness, background script) | скрипт; «Фоновый скрипт» |
| gateway (MCP gateway) | шлюз |
| Early access (tag after a plugin name) | Бета (short: the tag shares the settings sidebar row with the plugin name, at 390 px «Бета-доступ» was cut there, #459; the full «Бета-доступ» stays in the plugin name «MCP-подключения [Бета-доступ]») |
| 1 update available, {n} updates available (the title of the updates sheet: the sidebar's badge, a phone's drawer) | Есть 1 обновление, Есть {n} обновления (short: the title shares its line with «Подробности» and «Пропустить», at 390 px «Доступно 1 обновление» was cut there, 159 px for 165) |
| account (a provider account: Account Pooler, bb harness) | аккаунт |
| pool (Account Pooler) | пул |
| quota (a provider's usage quota) | квота; «недельная квота»; the Account Pooler's option "Expiring quota first" is «По сроку сброса» (a select of 110 px) |
| token (a machine's token for the pool) | токен; Rotate → «Сменить» |
| subscription (a provider plan) | подписка; «Вход по подписке» |
| conversation (an agent's session on an account; Account Pooler) | разговор |
| model provider (bb harness) | провайдер моделей |

## Git and VCS

| English | Russian |
|---|---|
| commit (noun) | коммит |
| commit (verb) | закоммитить |
| branch | ветка |
| merge | слияние |
| merge (verb) | влить |
| merge base | база слияния |
| Merge base (the label) | База: one key names the composer's chip and the thread-details row with the branch a checkout is compared against; «База слияния» is clipped in the thread-details label column (#156); «База ветки» read as "the base of branch main" next to the branch name. Sentences keep «база слияния» |
| ahead / behind / even with (a branch against its merge base: the Git status row of the thread details, "2 ahead of main") | Впереди / Позади (the bare labels too) / На уровне: «Впереди main на 2», «Позади main на 1», «Впереди main на 2, позади на 1», «На уровне main»; the branch's name never declined |
| a changed file's state (the Git plugin's icon in a thread's changed files and its button's title "Modified · <path>", #457) | the participle agrees with «файл», as a single file's row does («Удалён», «Переименован»): «Изменён», «Добавлен», «Удалён», «Переименован», «Скопирован», «Конфликт», «Неизвестно»; the title «Изменён · src/a.ts», the path whole as written. The icon of a copied file reads the shared «Скопировано» of bb's copy toasts (one key; git reports a copy only with copy detection), its title «Скопирован · …» |
| diff | дифф |
| pull request | пул-реквест |
| fork (verb) | форкнуть |
| stash | стеш |
| rebase | ребейз |
| checkout | переключиться; the branch picker's "Checkout:" is «Переключиться на:» |
| Checkout (the bare label) | Чекаут: one key names the branch picker's branch-switch item and the HEAD row of the Git panel and the thread details ("Checkout · detached 21332a9"), so it is a Git noun, not a command; «Переключиться» is clipped in the thread-details label column (#116) |

## Actions (buttons: imperative, no period)

| English | Russian |
|---|---|
| Send | Отправить |
| Stop | Остановить |
| Retry | Повторить |
| Cancel | Отмена |
| Discard (edits) | Отбросить; «Отбросить и открыть». Never «Отменить»: the Monaco prompts put it next to Cancel (Отмена) |
| Close | Закрыть |
| Delete | Удалить |
| Remove | Убрать |
| Rename | Переименовать |
| Edit | Изменить |
| Copy | Копировать |
| Save | Сохранить |
| Open | Открыть |
| Create | Создать |
| Add | Добавить |
| Update | Обновить |
| Install | Установить |
| Enable | Включить |
| Disable | Отключить |
| Archive | В архив |
| Unarchive | Из архива |
| Pin | Закрепить |
| Unpin | Открепить |
| Search | Поиск |
| Loading… | Загрузка… |
| Done | Готово |
| Failed | Ошибка |
| Running | Выполняется |
| Idle | Простой |
| Unread | Непрочитанные |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Russian |
|---|---|
| Accept Edits; Edits (its compact label) | Принятие правок; «Правки». An agent's "edits" are «правки» |
| Full Access; Full (its compact label) | Полный доступ; «Полный» |
| Auto | Авто |
| Approve for me | Одобряй за меня |
| Bypass Permissions | Обход разрешений |
| Plan | План |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | Сборка; «Режим сессии: Сборка», like OpenCode's own Russian docs («агент сборки») |
| Session Mode (the mode button's hint) | Режим сессии; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in quotes, so it is not read as a common noun: «Удалить «Память»»,
«Сведения о плагине «Не давать уснуть»». A sentence uses exactly the name the
plugin itself shows (Settings → Plugins → «Провайдер Claude Code»).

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

| English | Russian |
|---|---|
| ACP providers | Провайдеры ACP |
| Agent Annotations | Аннотации агента |
| Ask User Question | Вопрос пользователю |
| Automations | Автоматизации |
| Browser Automation | Автоматизация браузера |
| Claude Code provider | Провайдер Claude Code |
| Codex provider | Провайдер Codex |
| Concurrency limit | Лимит параллелизма |
| Custom instructions | Свои инструкции |
| Drafts | Черновики |
| GitHub PR Status | Статус PR на GitHub |
| GitHub Star | Звезда GitHub |
| Inline visualizations | Встроенные визуализации |
| Keep Awake | Не давать уснуть |
| Memory | Память |
| PDF preview | Предпросмотр PDF |
| Pi provider | Провайдер Pi |
| Plugin API Tester | Тестер API плагинов |
| Prompt Library | Библиотека промптов |
| Provider retry | Повтор у провайдера |
| Provider usage | Расход провайдеров |
| Remote access | Удалённый доступ |
| Secrets | Секреты |
| Server switcher | Переключатель серверов |
| Side chat | Сайд-чат |
| Tasks | Задачи |
| Theme Preview | Предпросмотр темы |
| Workflows | Воркфлоу |
| Bulk reply | Массовый ответ |
| MCP connections | MCP-подключения |
| Personal folder (formerly Personal workspace) | Личная папка |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a
tag next to a product name is translated: «Modal Sandbox [Эксперимент]». The
tag is a noun, «Эксперимент», also where bb shows it apart as a badge next to
the name: the badge is about 90 px wide (Settings → Plugins, the page header
on a phone), and «Экспериментальный» does not fit (#328).
Third-party plugin names (Lanes, Headroom, Monaco, Noema, …) stay as they are.

The settings section of this plugin keeps the English word so a lost user
finds it: «Язык · Language» (`languageWord` in `src/messages.ts`).

## Status lines

Tool activity in the timeline («Loaded skill», «Viewed image») reports what
happened, so it is a short sentence, not an adjective with a noun:
«Навык загружен», «Изображение просмотрено», «Дождался агентов».

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows.
2. **Sentence case:** capitalize the first word only, the rest lowercase
   («Новый тред», not «Новый Тред»).
3. **Buttons and menu items use the imperative** («Удалить»), not a verbal
   noun («Удаление»).
4. **Keep the original's trailing characters:** `…`, `:`, `?`, `!`, arrows.
   `Loading…` → `Загрузка…`, `Sort by` → `Сортировка`.
5. **Headings have no trailing period.** Full-sentence hints keep the period
   if the original has one.
6. **Shorter than the original or about the same.** A string lives in a narrow
   button or sidebar row; prefer «Создать новый тред в этом рабочем дереве»
   over long descriptions.
7. **aria-label and tooltip** (context contains `aria-label`) are translated
   the same way as the visible label of the same action.
8. **Do not guess:** if a string is a code fragment, an icon name, a file path,
   a technical identifier, or its meaning is unclear without context, leave
   `ru` empty. An empty value is safe: the string simply stays English.
9. **Informal "ты", not "Вы".** Address the user with «ты» or impersonally
   («Нельзя удалить»; «Выберите проект» → «Выбери проект» only when the
   original is an imperative). Prefer impersonal phrasing by default.
10. **Plugin names:** descriptive names of built-in plugins are translated,
    product names are not (see "Plugin names").
11. **«ё» only where it is pronounced.** Short participles and verbal nouns
    take «е»: «Обновление», «Подключено», «удалены», «Свернуть»,
    «Развернуть»; full participles keep «ё»: «свёрнутый», «удалённый».

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/ru/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **Plural forms in the order one|few|many:** `{n} тред|{n} треда|{n} тредов`
   (1, 21 тред; 2, 3, 4 треда; 0, 5, 11 тредов). A fourth form (`other`) is
   only needed for fractions; without it the last form is used.
2. **Avoid agreement where it gets awkward.** After a verb or a preposition
   the noun changes case; a label with a colon or parentheses reads well and
   needs one form: «Машин не в сети: {n}», «Свернуть дочерние треды ({n})».
3. **With two numbers** the form agrees with the last one, as in English
   («Установлен на {n} из {n2} машины|…машин|…машин»: из 1, 21 машины; из 2,
   5 машин).
4. **`{name}` is someone's data** (a machine, a version): never decline it,
   build the phrase around it («На {name}», «bb обновлен до {name}»).
5. **A name in a sidebar hint** goes in «» quotes: «Свернуть раздел «{name}»»,
   «Свернуть треды «{name}»». bb's own groups are named as the sidebar shows
   them: «Свернуть раздел «Треды»», «Действия с разделом «Закреплённые»».
6. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 5: the link over a thread's row «Открыть
   тред «{name}»», with a draft «Открыть тред «{name}» (неотправленный
   черновик)»; the new-thread button and the menu of a project's or a machine's
   group «Новый тред в разделе «{name}»», «Действия с разделом «{name}»»,
   worded like the same header's «Свернуть раздел «{name}»» and like bb's own
   Personal project. The name is never changed, so the phrase is built around
   it. Outside the sidebar: «Открыть машину «{name}»», «Действия с машиной
   «{name}»» (a machine's row in Settings → Machines and its page); «Открыть
   настройки проекта «{name}»», «Действия с проектом «{name}»» (a project's row
   and page); «Действия с папкой «{name}»» (a folder's row, `{name}` is its
   path); «Действия с плагином «{name}»» (a plugin's page). The tooltip of a
   group's new-thread button reads as the button, a project group's touch sheet
   on a phone as the group's menu. Names stay as written; a built-in plugin's
   name is the glossary's, as its page shows it.
7. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   «Готовые рабочие деревья проекта «{name}» на машине «{name2}»: рабочее дерево папки «{name3}»». The `title` of the machine a terminal
   starts on (`terminal`) is «Машина: {name}», like bb's own "Machine: Loading…".
8. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page «Действия с рабочей копией на машине «{name}»» (`{name}` is
   the machine); the switch and the settings of a plugin's page and its card in
   the catalog «Включить плагин «{name}»», «Отключить плагин «{name}»»,
   «Настройки плагина «{name}»», «Подробнее о плагине «{name}»»; the drag
   handle of a project in Settings → Projects «Переместить проект «{name}»»; an
   account's row in the Account Pooler «Открыть аккаунт «{name}»», «Действия с
   аккаунтом «{name}»», «Переместить аккаунт «{name}»», «Подробнее об аккаунте
   «{name}»» (`{name}` is the account's label); an MCP connection's row
   «Открыть MCP-подключение «{name}»»; a skill's page «Действия с навыком
   «{name}»»; an automation's row and page «Включить автоматизацию «{name}»»,
   «Отключить автоматизацию «{name}»», «Действия с автоматизацией «{name}»». A
   machine group's touch sheet on a phone reads as the group's menu. The file
   preview's "Not found on <machine>. Pick another machine above." (#197) is a
   template that keeps the machine's name as written: «Не найдено на машине
   «{name}». Выбери другую машину выше.»; bb's own "this machine" in its place
   is an exact entry, «Не найдено на этой машине. Выбери другую машину выше.».

9. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker «Машина для расхода: {name}», its tab panel «Расход
   {name} по всем аккаунтам» and «Расход {name2} на {name}» (`{name}` is the
   machine or the usage source the picker shows, `{name2}` the provider; both
   kept as written); the titles of the Account Pooler's dialogs «Удалить аккаунт
   «{name}»?» and «Снова войти в аккаунт «{name}»» (`{name}` is the account's
   label). The details dialog's title is the label alone and stays as written.

10. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog «Установить плагин
    «{name}»», «Установить плагин «{name}» — {label}», «Плагин «{name}»
    установлен — {label}», «Отменить установку плагина «{name}»», its tooltip
    «Устанавливается плагин «{name}». Нажми, чтобы отменить.»; an installed
    plugin's card «Подробнее о плагине «{name}»»; the banner of plugins that are
    not running «Подробнее о плагине «{name}»». `{name}` is a built-in plugin's
    name as this glossary words it, a third-party plugin's as written; `{label}`
    is bb's count or state after the name («{n} установка|{n} установки|{n}
    установок», New, Built in), translated as that label is elsewhere. A skill's
    card «Подробнее о навыке «{name}»», «Форкнуть «{name}» в новый навык bb»,
    its tooltip «Форкнуть «{name}»» (the skill's name as written). The handle of
    a row in a list sorted by dragging «Переместить «{name}»» (`{name}` is the
    row's label as the row shows it). Templates around bb's labels: the shortcut
    recorder «Записать сочетание для «{label}», текущее сочетание {name}»
    (`{label}` is bb's action in this language's words, `{name}` the person's
    keys as written), «Записать сочетание для «{label}», текущее сочетание не
    назначено», «Запись сочетания для «{label}». Нажми клавиши или Escape для
    отмены.», «Очистить горячую клавишу для «{label}»», «Сбросить сочетание для
    «{label}»»; the sort menus «Сортировка: {label}», «Сортировка: {label}, по
    возрастанию», «Сортировка: {label}, по убыванию»; a provider's notice
    «Доступно обновление {name}». A plugin marketplace's row in Settings →
    Plugin marketplaces «Включить маркетплейс «{name}»», «Обновить маркетплейс
    «{name}»», «Убрать маркетплейс «{name}»» (`{name}` is the marketplace's
    display name as written).
    The controls of those rows name the same label (#243): «Показать «{name}» на
    боковой панели» (the checkbox of the sidebar's customize lists), «Показать
    «{name}» в подвале» (Settings → Sidebar footer), «Добавить «{name}» в
    подвал» and «Убрать «{name}» из подвала» (the footer's customize list);
    `{name}` is the row's label as the row shows it, like the handle's. A
    provider's CLI notices (#244): «CLI {name} не установлен», its description
    «Установи {name}, чтобы bb мог запускать сессии {name}.» (the same
    provider's name twice), and «Нужно обновление {name}»; the provider's name
    as written.
    The update notices' descriptions (#293), the versions as written: «{name};
    нужна версия {name2}+», «{name}; нужна более новая версия», «{name};
    доступен новый релиз»; with bb's "Installed version unknown" for the version
    «Установленная версия неизвестна; нужна версия {name}+», «Установленная
    версия неизвестна; нужна более новая версия», «Установленная версия
    неизвестна; доступен новый релиз», «Установленная версия неизвестна ->
    {name}» ("0.30.1 -> 0.41.0" has no words and stays as it is). The composer's
    notice of a provider whose CLI is missing or too old (#294): its title
    «{name} не установлен», «Нужно обновление {name}» and its button «Установить
    {name}», «Обновить {name}» (shown when bb has an install action; name hints
    of the place `provider-notice`), its description «Установи {name}, прежде
    чем начинать тред.», «Обнови {name}, прежде чем начинать тред.», and bb's
    version sentence after it «Установлена версия {name}; нужна версия {name2}
    или новее.», «Установлена версия {name}; нужна более новая версия.», «Нужна
    версия {name} или новее.»; the provider's name as written.

11. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge «Навык «{name}»: BB Official», «Навык «{name}» общий для {label}», «Навык «{name}» импортирован из {label}», «Навык «{name}» входит в состав плагина «{name2}», его читают {label}», «Навык «{name}» входит в состав плагина «{name2}» (плагин {label})»
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    «Входит в состав плагина «{name}».», «Входит в состав плагина «{name}», его читают {name2}.» (rows), «Читают: {name}», and a
    provider's skill's menu «Поставляется с {name}»; the registry card's byline «от {name}»
    (the source as written), its counts «{n} звезда|{n} звезды|{n} звёзд», «{n}K установок» and bb's short
    forms «{n}K звёзд», «{n}M установок» (one form: a thousand of anything), the
    placeholder «Загрузка навыка «{name}»», a file's note «Не удалось загрузить {name}.», the path's hints
    «Копировать путь навыка: {name}», «Открыть {name} в новой вкладке», the delete dialog «Удалить «{name}» из текущего расположения? Это действие нельзя отменить.», and a person's
    search «Нет навыков, подходящих под «{name}»», «Нет навыков, подходящих под «{name}» с этими фильтрами.», «Нет ресурсов skills.sh, подходящих под «{name}»», «Нет плагинов, подходящих под «{name}»». A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: «Отключить плагин «{name}» (ошибка, не запущен)» (also with «incompatible» and «missing»); the
    first-run guide's cards «Включить плагин «{name}»», «Выключить плагин «{name}»». A marketplace's toast
    «Маркетплейс «{name}» добавлен» with «Плагинов в каталоге: {n}. Добавление маркетплейса ничего не устанавливает.», and its remove dialog «Убрать маркетплейс «{name}»?» (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/ru/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **Connector words are verbal nouns:** "to run" → «на запуск», "to use" →
   «на использование», "to edit files" → «на изменение файлов»:
   «Ожидание одобрения на запуск ls -la», «Ожидание разрешения на
   использование Bash».
2. **Listing:** «Выведены файлы в {name}» (done), «Вывод файлов в {name}»
   (in progress); `{name}` is the folder and is never declined.
3. **Child threads:** «Его / Их {n} дочерний тред тоже будет удален» with
   one|few|many; the verb agrees with the number («тоже будут удалены»).
4. **Group headers:** «Ожидание одобрения: {n} команда» (also «изменение в
   файлах», «инструмент»): a colon spares the agreement with the count.
5. **Search:** «Выполнен поиск «{name}» в {name2}» (done), «Ищет «{name}» в
   {name2}» (in progress); without a folder «Выполнен поиск «{name}»», without
   a query «Выполнен поиск в {name}», with neither «Выполнен поиск по файлам».
   The query is the user's text: it goes in «» and is never declined.
6. **Exploration headers:** «Изучено: {n} файл / поиск / список» (done),
   «Изучает {n} файл» (in progress; not «Исследовано», «Исследует»: shorter,
   so the commonest summaries of two concepts fit a phone's row, #396); the colon spares the agreement of the
   participle with the count, as in item 4. The same text serves the header as
   one text node (`patterns.json`). A header that counts several kinds
   ("Explored 2 files, 1 search") declines every count on its own:
   «Изучено: 2 файла, 1 поиск» (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): «{n} ошибка / ошибки / ошибок», «прервано: {n}» (the
   steps are of any kind, so the colon spares the agreement), both joined
   with a comma: «2 ошибки, прервано: 1»; the row's hint «Команды: 2 (1
   ошибка)».
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: «Найдены файлы по шаблону «{name}» в
   {name2}» (done), «Ищет файлы по шаблону «{name}»» (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): «Выбрано: {n} тред»
   with one|few|many; the colon spares the agreement of the participle, as in
   item 4.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): «Отправлено в тред » + the recipient's thread link, the counterpart
   of «Сообщение от» ("Message from"); the title is a fixed slot and stays as
   written.
10. **Work summaries** (#263). One concept per kind of work, a colon after
    the participle as in items 4 and 6: «Создано / Удалено / Изменено /
    Переименовано: {n} файл», «Просмотрено / Сгенерировано: {n}
    изображение»; what bb ran is named by its noun alone, as a tally («Агенты:
    2/5»): «Команды: {n}», «Субагенты: {n}», «Инструменты: {n}», «Шаги
    плагина: {n}» (#471; the noun says the work was run, so «Выполнено»
    goes: «Изменено: 2 файла; выполнено: 1 инструмент» took 337 px of a
    phone's row of 326 px, «Изменено: 2 файла; инструменты: 1» 263 px;
    «Изучено: 1 файл, 1 поиск; выполнено: 1 команда» 352 px, now 269 px;
    before, #470 had «Выполнено:» for all four so that neighbours named it
    once), «План обновлён {n} раз / раза»; web research «Изучено в
    сети: 2 запроса, 1 веб-страница» («в сети» keeps it apart from
    exploration, so «запрос» needs no «поисковый», #396; not «в интернете»:
    «Изучено: 1 файл; изучено в интернете: 1 запрос» took 348 px of a
    phone's row of 326 px, «в сети» 306 px, #471). In progress, a verb with the count as its
    object where the noun reads the same («Создаёт / Удаляет / Редактирует /
    Переименовывает {n} файл», «Просматривает / Генерирует {n}
    изображение», «Изучает в сети: …»), a colon after «Выполняется»
    («Выполняется: {n} команда / субагент / инструмент / шаг плагина»),
    «Обновление плана». A summary of several concepts joins them with «; »
    (a concept may hold its own list with commas) and lowercases every one
    after the first: «Изучено: 3 файла, 1 поиск; изменено: 2 файла;
    команды: 1», «Команды: 1; инструменты: 1» (204 px). Neighbouring
    concepts whose translations start with the same words before the count
    name them once, the later counts going on as items of the first one's
    list (#470): in progress «Выполняется: 2 команды, 1 субагент». Only
    the same words up to the count: «Изучено: 1 файл; изучено в сети:
    2 запроса». A group's header keeps the pieces of its first
    concept and adds the rest after the second piece: «Изучено:» + «3
    файла, 1 поиск; изменено: 2 файла; команды: 1»; what bb ran puts its
    noun in the verb's piece: «Команды:» + «1; инструменты: 1» (rows, #471).
    In progress the first concept's words are the verb's piece, so the
    next concept names its own: «Выполняется» + «2 субагента; выполняется:
    1 инструмент». Where the bare
    verb of a single file's row agrees with no count («Удалён»,
    «Переименован», «Удаляется», «Переименовывается», the noun
    «Генерация»), the group's header has a row worded as its template:
    «Удалено:» / «Переименовано:» + «2 файла», «Удаляет» / «Переименовывает»
    + «2 файла», «Генерирует» + «1 изображение». Approval
    groups of several kinds: «Ожидание одобрения: 1 команда, 2 изменения в
    файлах», «Отклонено: 1 команда, 1 инструмент».

## Approval card and editor prompt (#135, #136)

| English | Russian |
|---|---|
| Item: {name} (approval card: the provider's item id) | Элемент: {name} |
| Command: {name} (approval card) | Команда: {name} |
| Action: {name} (approval card: what a command does) | Действие: {name} |
| Write root: {name} (approval card: the folder the agent may write under) | Корень записи: {name} |
| Session grant: … (approval card: what "Allow for session" grants) | Разрешение на сессию: …; «запись {n} пути / путей», «чтение {n} пути / путей», «доступ к сети» |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | Открыть {file} и отбросить несохранённые изменения? |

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

| English | Russian |
|---|---|
| System prompt | Системный промпт |
| System tools | Системные инструменты |
| MCP tools | Инструменты MCP |
| Memory files | Файлы памяти |
| Custom agents | Свои агенты |
| Skills | Навыки |
| Messages | Сообщения |
| Free space | Свободное место |
| Autocompact buffer | Буфер автосжатия |
| Manual compact buffer | Буфер ручного сжатия |
| Tool results (under Messages, bb's own) | Результаты инструментов |
| Tool calls (under Messages, bb's own) | Вызовы инструментов |
| Assistant messages (under Messages, bb's own) | Сообщения ассистента |
| User messages (under Messages, bb's own) | Сообщения пользователя |
| Attachments (under Messages, bb's own) | Вложения |
| Redirected context (under Messages, bb's own) | Перенаправленный контекст |
| Unattributed (under Messages, bb's own) | Без категории |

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

| English | Russian |
|---|---|
| Five-hour limit | Пятичасовой лимит |
| Daily limit | Дневной лимит |
| Weekly limit | Недельный лимит |
| Weekly · &lt;model&gt; (a window of one model family) | Неделя · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | Пятичасовой лимит · Gemini, Дневной лимит · Gemini |
| Current session (a provider's label of a window of another kind) | Текущая сессия |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | Расход за день, Расход за неделю, Расход за месяц |
| {n}% used | 10% использовано |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | Сброс через 5 мин, через 2 ч, через 2 ч 33 мин |
| Resets &lt;date&gt; | Сброс: пт, 22:00 |
| Resetting now | Сбрасывается сейчас |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are «ч» and «мин» without a dot and «дн.» with one, the number before them not declined. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Russian |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 ч, 1 дн., 7 дн. |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 дн. · Opus, 5 ч · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | Расход за 7 дн. |
| 33m, 2h 33m, 3d 4h (the time left) | 33 мин, 2 ч 33 мин, 3 дн. 4 ч |
| now (the time left of a window resetting now) | сейчас |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | Лимит на 2 дня, Лимит на 3 часа |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | Недельный лимит · Сброс: пт, 22:00 |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | Недельный лимит: 42% использовано. Сброс через 2 ч |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Russian |
|---|---|
| Usage could not be refreshed. | Не удалось обновить данные о расходе. |
| Usage resources could not be listed. | Не удалось получить список ресурсов расхода. |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | Не удалось обновить данные о расходе. Показано последнее обновление. |
| &lt;machine&gt; is offline. Showing last update. | Server не в сети. Показано последнее обновление. |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server не в сети. Расход обновится, когда машина снова подключится. |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | Не удалось собрать данные о расходе этого аккаунта. Попробуй обновить расход. |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic ограничивает частоту проверок расхода этого аккаунта. |
| Couldn’t check usage for this account. | Не удалось проверить расход этого аккаунта. |
| Usage has not been observed for this account. | Данные о расходе этого аккаунта ещё не получены. |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | Не удалось проверить расход этого аккаунта. Показано последнее обновление. |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | Не удалось собрать данные о расходе этого аккаунта. Попробуй обновить расход. Показано последнее обновление. |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | Загрузка расхода провайдеров… |
| No machines are enrolled. (bb 0.43) | Ни одна машина не подключена. |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "3 ч назад · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "с {n}% предпочитаются другие аккаунты". The reset in the words of the usage views' «Сброс через …» in lower case:
"— · с 98% предпочитаются другие аккаунты", "42% · сброс через 2 ч 5 мин · с 90% предпочитаются другие аккаунты"; the other forms «сброс через 45 мин», «сброс: Dec 22» (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
«Лимит исчерпан», "Held" as «Приостановлен»; with the reset worded as in the window's line above
(«Лимит исчерпан · сброс через 2 ч 5 мин», «Лимит исчерпан · сброс: Dec 22») or the time of the next try, kept as the browser
writes it («Приостановлен · повтор в 14:05»). A Codex window named by its length, "3 hour",
"30 minute", "2 day": «3 часа, 30 минут, 2 дня».

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: «использован 3 ч назад», «использован только что».

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, the
participle agreeing with «токен»: «выдан 3 ч назад», «выдан только что», «использован 5 мин
назад» (as the account's row of #306), «не использовался».

An account's badge "Active", on each account selected for new conversations (#315), after the plan in the
row and in the dialog, is one account: «Активен», like «Готов», «Приостановлен» (a context
entry of its markup; bb's general "Active" of lists and filters stays «Активные»).

## Question card with several questions (#180)

| English | Russian |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 вопроса, 5 вопросов, 21 вопрос |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | Вопрос 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 из 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 из 3, Вопрос 2 из 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | Активные дочерние треды (3); Активные дочерние треды (3), требуется ввод: &lt;title&gt;: &lt;question&gt; |

The lead "Delivering answers to" reads «Передача ответов на», like «Ожидание ответов на»: the count after it is in the accusative («на 2 вопроса»).

## The timeline's leads and parent changes (#201)

| English | Russian |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | «Запуск: mcp__notes» (short, as «Запуск инструмента»: a phone's row has no room for «Выполняется:»), «Выполнено: mcp__notes», as «Выполнено: {name}» before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | «Резервная модель: a → b», like «Резервная модель»; «Переподключение... 2/5»; «Предупреждение»; the values as written; where a value would need a case, a colon after it: «{name}: не показано модели», «MCP-сервер «{name}»: нужно снова войти» |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | «Необработанное событие Codex»; «Провайдер «codex» неожиданно завершился с кодом 1»; «ACP-агент «…» неожиданно завершился»; «MCP-сервер «notes» из … пропущен: …»; «запуск с уровнем по умолчанию» for "launching it at its default effort"; the values as written, a reasoning level («xhigh»), a signal and a transport («http») too; «{name}.mcp.json» keeps the file's name |
| Read (a row's lead before the path of a file the agent has read; a context entry, `timelineRow: lead`; the action "Read" elsewhere stays «Читать») | Прочитано |
| Permission granted for this turn: / …for this session: (a row's lead, the permission after it; without a colon when there is none) | Доступ выдан на этот ход: / на эту сессию: |
| Failed to create / delete / rename / edit (a file change's lead, the path after it) | Не удалось создать / удалить / переименовать / изменить |
| Interrupted while creating / deleting / renaming / editing | Прервано при создании / удалении / переименовании / изменении |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | Ожидание одобрения на изменение &lt;path&gt; |
| file changes (after "Permission denied:"), web search (a search without queries) | изменения файлов, веб-поиск |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | назначено, освобождено от, передано |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | назначено родительскому треду, освобождено от родительского треда, передано родительскому треду |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | ошибка, прервано (as the summary's «прервано: {n}»); the hint «Файл прочитан (3s, ошибка)» |

The leads report what happened in the neuter, like «Изменено», «Создано» and the status words after a thread («назначено тебе»): «Прочитано», «Прервано», «освобождено от». bb's fallback "parent" (a change that names no parent) takes its case from the verb, so each verb has a row entry with it (#213): «назначено родительскому треду», «освобождено от родительского треда», «передано родительскому треду».

## bb's small labels (#212, #215)

| English | Russian |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | открыть |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Russian |
|---|---|
| row / column (a CSV file's table) | строка / столбец |
| line (of a text file, of a diff) | строка |
| Column {n} (bb's header of a column the file leaves unnamed) | Столбец {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | Показаны первые строки ({n}). / Показаны первые столбцы ({n}). / Показаны первые строки ({n}) и столбцы ({n2}). |
| {name} CSV preview (the table's `aria-label`, the file's name) | Предпросмотр CSV-файла «{name}» |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | Показаны первые строки: 5 000 из 12 000 в файле. |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | Дифф слишком большой для показа (20 001 — число изменённых строк). |
| Show diff panel / Show thread info panel (the right panel's tabs) | Показать панель диффа / Показать панель информации о треде |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | Показать панель «{name}» |

bb writes these counts with the browser's number format («5 000» in a
Russian browser), and in the two row entries they are fixed slots, which
have no plural form: the words around a count never agree with it (rule 2
of the templates: a colon or parentheses). The CSV notes say the count in
parentheses for the same reason. A piece's own spaces stay: "Too large to
display (" ends right before the count, so the words after the count
follow a space («(20 001 — число изменённых строк)»), and the long file's
note ends with words, not with the count («… из 12 000 в файле.»).

## GitHub plugin's state badges (#221)

| English | Russian |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | открыт |
| draft (a pull request's state; `markup: github-pr-state`) | черновик |
| merged (a pull request's state; `markup: github-pr-state`) | влит |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | Открыт (lowercase «открыт» in the icon's screen-reader label) |
| closed (a pull request's state; `markup: github-pr-state`) | закрыт |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | открыта |
| closed (an issue's state; `markup: github-issue-state`) | закрыта |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | одобрено |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | одобрил |
| commented (a review's state; `markup: github-review-state`) | прокомментировал |
| dismissed (a review's state; `markup: github-review-state`) | ревью отклонено |

A pull request's state agrees with «PR» (masculine: «открыт», «влит»,
«закрыт»), an issue's with «задача» (feminine: «открыта», «закрыта»);
«черновик» is a noun. The review decision «одобрено» is neuter like
«запрошены изменения» beside it. A review's state follows the reviewer's
name as a past-tense verb, like the existing «запросил изменения»:
«одобрил», «прокомментировал»; a dismissed review is «ревью отклонено»
(someone else dismissed it). The plugin's search suggestions ("open" after
`is:`) stay English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Russian |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | Изменённых строк: {n}. |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | Показаны первые изменённые файлы: {n}; в показанной части добавлено строк: {n2}, удалено: {n3} |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | Показаны первые изменённые файлы: 300 — остальные изменения опущены. |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | Показаны первые элементы: 10 000 — в проекте их больше. |

The count of "{n} changed lines." stands after a colon, so the template
has a single form; `{n}` reads a Russian browser's «9 500» (#230). The
note over a cut-off diff and the one under the Monaco editor's cut-off
file list are row entries whose count is a fixed slot: the words never
agree with it (a colon before it, a dash after it). The toolbar's hint of
a cut-off diff has a template for each of bb's eight plural spellings, one
form, the counts after colons.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Russian |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | статус — open, closed, merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | исполнитель или @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | кто открыл |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | есть метка |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | в репозитории |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | нет — assignee, label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | Изменить статус задачи #{n}, сейчас открыта |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | Изменить статус задачи #{n}, сейчас закрыта |
| #{n} closed (the toast after an issue's state changed) | Задача #{n} закрыта |
| #{n} reopened (the toast after an issue's state changed) | Задача #{n} переоткрыта |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | Открыта / Закрыта |
| Assignee (the uppercase column header of the list of issues and pull requests; `markup: github-list-header`) | Кому |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). They stay about as short
as bb's English, so a phone's suggestion list still shows the qualifier
before them: «исполнитель или @me» (the general «Исполнитель»), not
«назначенный пользователь или @me». «статус» is the column's «Статус». The
button's hint and the choices of the menu and of the select on an issue's
page agree with «задача» like the button's word («сейчас открыта»,
«Открыта», «Закрыта»); the general "Open" is the action «Открыть». The
toasts name the issue: «Задача #12 закрыта», «Задача #12 переоткрыта» (the
menu's «Переоткрыть задачу»); the number is the issue's, not a count, so
one form. The list's uppercase column header "Assignee" is 80 px wide:
«ИСПОЛНИТЕЛЬ» (90 px at 11 px) runs into «СТАТУС», so the column reads
«Кому» (the list's header only, `markup: github-list-header`); "Assignee"
elsewhere stays «Исполнитель». «Обновлено» is wider than its 56 px column
too, but the column after it has no header, so nothing collides.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Russian |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} репозиторий · синхронизировано {label} (repos: «{n} репозитория», «{n} репозиториев») |
| {n} repo · synced never (the same line before the first sync) | {n} репозиторий · ещё не синхронизировано |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; открыл задачу · обновлена 5 мин назад |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; открыл пул-реквест · обновлён 1 дн. назад |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 пройдено |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 пройдено · не пройдено: 2 |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | Задача #{n} назначена на тебя |
| Unassigned from #{n} (the toast after "Unassign me") | Задача #{n} больше не назначена на тебя |
| {n}m ago / {n}h ago / {n}d ago (the time in the column "Updated" of the list of issues and pull requests; `"place": "github-list-time"`) | {n} мин / {n} ч / {n} дн. |

The login opens the body's first line and stays as written; the verb
after it is masculine like the review states («одобрил», «прокомментировал»),
and «обновлена» / «обновлён» agrees with «задача» / «пул-реквест». The
checks' summary keeps bb's "12/14" and names the failing ones after a colon
(«не пройдено: 2»), so no word agrees with a count. The toasts name the
issue, like «Задача #12 закрыта», and address the reader with «ты»
(«Назначить на меня» → «Задача #12 назначена на тебя»). The list's column
"Updated" («Обновлено», 56 px) holds a short time («12 ч», «44 мин»,
«3 дн.», `"place": "github-list-time"`): «12 ч назад» does not fit and
wraps; every other time keeps «назад». Titles, labels, check names and
logins in the plugin stay as their authors wrote them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Russian |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | Активность · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | Изменённые файлы · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 1 файл / 2 файла / 5 файлов |
| details ↗ (the link after a check's name in a pull request's checks) | подробнее ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | ⚡ агент, ⚡ агент 2 |

The headings keep the words of the general entries «Активность», «Изменённые
файлы» with bb's count after «·». The change summary takes the plural of
«{n} файл» (21 файл). «подробнее ↗» is «Подробнее» ("View details") in bb's
lowercase; the badge says «агент» lowercase like bb's "agent". Check names
and labels beside them stay as their authors wrote them (#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | Russian |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | Выйти из &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | Снова выполнен вход в &lt;account&gt;; Подключено: &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | Не удалось прочитать изменения в &lt;repository&gt;: &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | … личный URL вида you.getbb.app. Твой код и данные остаются на этой машине. |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | Доступ телефона можно отозвать в панели управления getbb.app. |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | Хаб принимает запросы · 3 в работе · используют: Server; Хаб не принимает запросы · 0 в работе · ни одна машина не использует · обновление… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Войти в Anthropic (the words of "Sign in to {name}": shorter than the English, so the button, which does not wrap, fits a 390 px phone) |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | Войди как &lt;account&gt;. |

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
link's infinitive: «getbb.app отклонил новое сопряжение. Получить новый код и попробовать снова.» Alone the tail
has an empty value (#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): «Популярные навыки агентов из skills.sh. Установи один из них, и любой агент, которым ты пользуешься в bb, сможет его запускать.»
- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."); the tail goes on from the button's infinitive: «Проверить доступ к микрофону и увидеть доступные устройства.»
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is «Установи» there only: «Установи TestFlight, затем присоединись к бета-тестированию bb, чтобы установить приложение на iPhone.»
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."); the link is «Скачай новое приложение» there only: «Эта версия приложения bb не может сама войти в bb. Скачай новое приложение — оно само выполнит вход. Или введи код ниже.»
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead: «Управляется в глобальных настройках.», «Унаследовано от глобальных настроек.»

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «Продолжай использовать 1.2.0 и проверь снова, когда появится совместимая версия плагина.»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb не удалось активировать Acme Tools. Восстановлена версия 1.2.0 и её данные.»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «Источник: Acme Plugins, сторонний маркетплейс, который BB не проверяет.»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «Твои треды, настройки и данные плагинов переедут на studio. Когда перенос завершится, все машины и приложения переключатся, а текущая машина сервера продолжит работать как обычная машина.»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «Просмотри файлы на studio, чтобы указать уже существующую рабочую копию.»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «Клонирование на studio… Это может занять некоторое время.»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «была в сети 3 ч назад»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «Место на диске: 12.3 ГБ свободно из 500 ГБ»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k токенов»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «На машине сервера выполни bb access pair, или открой «Настройки → Устройства» на устройстве, где уже выполнен вход, затем введи код.»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «Войди в Claude Code в терминале ниже.»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «Войди на github.com, затем вставь код, который там покажут.»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: «Войди в браузере, затем вставь код, который там покажут.»
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «Также используется: Открыть настройки, Новый тред. Какая команда сработает, зависит от контекста.»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «Сочетание уже используется: Открыть настройки. Заменить на: Новый тред?»
- sizes with the language's units, a size in bytes as bb writes it: «Место на диске: 256 КБ свободно из 1 ТБ», «Место на диске: 0 B свободно из 500 ГБ»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «Готового маршрута пока нет. Настрой его в разделе Настройки → Машины.»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ). Удали его в панели управления.»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | ru |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | «Проекты (шаг пропущен)»: «шаг» keeps the suffix neutral for every step's label |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | «Сменить токен машины «studio-mac»», the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | «Claude через Account Pooler»: both names kept as written |
| Google AI Ultra plan (a model provider) | «Тариф Google AI Ultra», as in the sentence about its terms |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | «OpenAI (подписка ChatGPT)», «Kimi Code (подписка)»: «подписка» as in «Вход по подписке», the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | «Только режим кода», «Код и напрямую», «Только напрямую» |
| API key (the placeholder of bb harness's API key form, in its lists "Model providers" and "Signed in"; `context.json`, #336) | «Ключ»: the general «Ключ API» (73 px) does not fit the field on a 390 px phone, which «Сохранить» and «Отмена» leave 58 px; the form's button «Использовать ключ API» and its note («Ключ хранится…») name it |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is «агент», "the person" «пользователь», an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as an action, an infinitive like the other commands' («Запускать и просматривать устойчивые воркфлоу BB»); a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: «Навык, который этот плагин добавляет твоим агентам»; a mention provider's: «Упоминания через @, #», the triggers as written |
| card (what bb shows the person to approve: a connection, a sign-in) | карточка; «карточка входа», «показывает ему карточку» |

## A thread's screen: queue, prompt cache, background work (#273)

| English | ru |
|---|---|
| prompt cache (a thread idle past it; the composer's card and the send button) | кэш промпта: «Кэш промпта истёк: …» |
| &lt;n&gt; tokens of a thread's history, the count as bb writes it ("950", "12k", "1m") | «950 токенов», «12k токенов»: after "k" or "m" the plural of many, one form; where a verb or an adjective would have to agree, the count goes in parentheses or after a colon («Сохранить всю историю (950 токенов)», «будет сжато токенов: 12k») |
| queued message &lt;n&gt; (the hints of a queued message's buttons) | «сообщение 2 в очереди», «Удалить сообщение 2 из очереди» |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; (a send time; the time in the browser's format) | «Отправится сегодня в 17:30», «… завтра в …», «… Dec 5 в …» |
| Split left, right, top, bottom (a dragged tab's drop zones, next to "Move left": «Влево») | «Разделить: слева», «Разделить: справа», «Разделить: сверху», «Разделить: снизу» |
| Question &lt;n&gt; answer (bb's short label of the n-th question, when the agent gave none) | «Ответ на вопрос 2» |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353: the tab's label and the card's title as they show it) | «Закрыть вкладку «README.md»», «Свернуть «План»» |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | «От: Fix the login», «Ответ на вопрос «Database»»: the name as written, like bb's «Ответ на вопрос 2» |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | «От: Fix the login» (short: the line beside the status has 318 px at 390 px), «Fix the login завершено» as in the timeline, «Доставлен результат Bash», «через 5 мин», «удерживает Tasks · …», «повтор: 17:30», «продолжение: 17:30», «попытка 2»; a status there is no longer than its English where it can be: «Отправка: 17:30», «После остановки треда» |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | «Машина «studio-mac» отключена»; bb's own «Хост отключён» stays for a thread without a machine |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | ru |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | боковая панель: «Открыть воркфлоу «release-checks» в боковой панели»; «Управление воркфлоу «release-checks»» for its controls |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | «Агенты: 2/5», as thread-detail's card; the panel «Агенты: 2/5 · 1m 34s с запуска» |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | «1m 34s с запуска» while it runs, «1m 34s всего» once it is over: the word after the time, which comes first when no agent has started |
| not started (a phase's count before its first agent) | «не начато», lowercase as bb writes it; bb's capitalized «Не начато» elsewhere |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is «Другая работа» |

## Settings, the Plugins page, machines, the server's move (#273)

| English | ru |
|---|---|
| cookies (the BB browser's import of a browser's cookies, with a count) | cookies, Latin and invariable: «Импортировано cookies из Chrome: 12», «Пропущено: 3»; the count after a colon or in parentheses |
| old server copy (a machine's data after the server moved away) | старая копия сервера: «Старая копия сервера на {name} удалена» |
| switch over / take over (the server's move) | переключаться на; «приняла сервер» is avoided for a machine's name: «если сервер не работает на {name}» |
| version range (a plugin's semver range) | диапазон версий: «вне диапазона {name2}» |
| rolled back (a plugin's failed update) | откачено: «Обновление до 1.2.0 не удалось и было откачено.» |
| screenshot, avatar (the Plugins page) | снимок экрана, аватар |
| authorization code (a provider's sign-in in the first-run guide) | код авторизации |
| log (a provider CLI's setup or update log) | лог установки (as «Копировать лог установки»), журнал обновления (as «Копировать журнал обновления») |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | ru |
|---|---|
| crashed (a toast's title) / stopped working (its description) | упал (as «Плагин навигации боковой панели упал»), перестал работать; a slot's free name in «…» with «больше не работает», which needs no gender: "«Team header» (acme-header) больше не работает, поэтому bb показал «Навигация»." |
| input control (a plugin's control in the composer) | элемент ввода: «Сбой элемента ввода {name}.» |
| a plugin form's checks (Choose at least …, Enter at most …) | imperative on ты, the count in its plural form after «хотя бы», «не больше» (genitive): «Выбери не больше 1 варианта.» |
| threads with a parent | дочерние треды: «Применяется к 3 дочерним тредам» |
| B, KB, MB, GB (sizes bb writes) | Б, КБ, МБ, ГБ after the number: «Освобождено 12 МБ»; bb's «12MB» gets a space |
| exit code, signal (a command's end) | код, сигнал: «Команда завершилась с кодом 127», «… по сигналу SIGTERM» |

## Storage & retention (#273, tier 2, part 1)

| English | ru |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | КБ, МБ, ГБ, ТБ after the number: «Свободно 40 МБ»; a size in bytes stays as bb writes it, «512 B» (a template needs two letters of English) |
| a relative time after a label ("Last used 5m ago", "Last moved 2d ago") | after a colon: «Последнее использование: 5 мин назад», «Последний перенос: 2 дн. назад»; the row's status in lowercase: «просканировано 3 ч назад» |
| development instance, dev instance | экземпляр разработки |
| dev server | сервер разработки |
| leftover checkout | оставшаяся рабочая копия |
| orphaned storage | осиротевшие данные |
| uncommitted change, commit on no branch | незакоммиченное изменение, коммит вне веток |
| storage action | действие с хранилищем |
| two counts in one sentence | each count after a colon or in parentheses, so no noun agrees with the first (the plural form follows the last): «Файлов от 10 МБ: 5, тредов из архива: 1.» |
| a retention policy's option "After 1 week" | «Через 1 неделю», «Через 30 дней» (a row, the period in the accusative) |
| a count and a size in one short line (cold storage's badge "5 threads · 1.2 GB") | the count after a colon: «Тредов: 5 · 1.2 ГБ» (the size is the last number) |
| a period in "not used in {period}" | as the option's name in quotes: «не использовавшиеся дольше срока «1 неделя»» |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | ru |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name, declined in quotes or after «плагина»: Открыть в «Документации», в хранилище плагина «Документация», Недопустимая ссылка плагина «Документация» (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: «Подзадача для QA-4…» |
| bb's fallback "default" (a preset's branch or machine: "Worktree · main · default") | по умолчанию: «Рабочее дерево · main · по умолчанию» |
| the checks' counts ("3 passed, 1 failed, 2 pending") | after a colon each: «пройдено: 3, не пройдено: 1, ожидают: 2»; alone in a badge the count first: «2 с ошибками», «1 выполняется» |
| the Git plugin's tally ("3 files, +10 -2") after a label | the count after the label in parentheses or after a colon: «Изменённые файлы (Незакоммиченные): 3, +10 -2», «Все изменения — файлов: 3, +10 -2» |
| paused (worktrees on a paused machine) | the count first, «· 1 приостановлено» (the Git card's row is narrow; «Изменения · 2 рабочих дерева» keeps the count in front too) |
| a task's status "Todo" | К выполнению (a column of the board; «Задачи» is the plugin's name) |
| the folder deletion's projects and subfolders | «проекты (1) и подпапки (3)» when both stand in one sentence |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | ru |
|---|---|
| image (a Modal sandbox's container image: "Image 2", "Image 2 Dockerfile") | образ: «Образ 2», «Dockerfile образа 2» (not «изображение», a picture) |
| a script's environment variables ("3 env vars") | «3 переменные окружения», with all three plural forms; the aria-label «3 переменные окружения: A, B, C» |
| a thread open in split (the sidebar's mini-map: "<title> — open in split") | «<title> — открыт рядом», as the action «Открыть рядом»; a section «<name> — есть тред, открытый рядом» |
| a row action's slot ("Row action 1: Archive") | «Действие со строкой 1: В архив», as "Row actions" «Действия со строкой» |
| the Account Pooler's parent pool ("requests are sent to the pool on <host>") | «отправляются в пул на <host>»; a provider's own credentials «собственные учётные данные» |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | ru |
|---|---|
| a shared port's URL (bb connect: "Copy share URL for port 5173") | «URL общего порта», as "Shared ports" «Общие порты» |
| an account's usage window (the usage panel's warning) | «окно лимита»: «в одном из окон лимита аккаунта использовано не меньше 80%» |
| a starred prompt's time (Prompt Library: "Starred 3m ago", "Used 2d ago") | «Добавлен в избранное 3 мин назад», «Использован 2 дн. назад» (промпт, masculine) |
| an in-progress Git operation (the checkout picker) | «незавершённым слиянием», «незавершённым ребейзом»; cherry-pick and revert stay English: «незавершённым cherry-pick» |
| a panel open in split (the navigation's mini-map: "Docs, open in split") | «Документация, открыто рядом» |
| LLM tokens (Codex's goal: "12,345 tokens") | «токен», with all three plural forms |
