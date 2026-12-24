<!-- GENERATED FILE, do not edit by hand. Source: dict/ru/, build: npm run dict -->

# ru review sheet

Every string of the ru dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/ru/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/ru/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 6572 |
| kept in English on purpose | 106 |
| same as English | 186 |
| not used: sentence fragment | 9 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 862 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| short times of the GitHub plugin's list | 3 |
| context-dependent translations | 60 |
| sentences translated as one unit | 216 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Clear shortcut for New thread |
| [2](strings-02.md) | Clear shortcut for New window | Exit plan mode |
| [3](strings-03.md) | Expand | Loading environments |
| [4](strings-04.md) | Loading file preview | Pair again |
| [5](strings-05.md) | Pair again… | Save title |
| [6](strings-06.md) | Save variables | This browser can't use a mic. |
| [7](strings-07.md) | This browser does not expose microphone… | 🧠 Extended |

## Templates

Labels that bb builds with a number or a name (`dict/ru/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. Lines of the translation are its plural forms
(one, few, many, other in ru), each led by
examples of the numbers it is used for.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | **1, 21, 31:** `{n}` проект<br>**2, 3, 4:** `{n}` проекта<br>**0, 5, 6, 0.5:** `{n}` проектов |
| `{n}` machine<br>`{n}` machines | **1, 21, 31:** `{n}` машина<br>**2, 3, 4:** `{n}` машины<br>**0, 5, 6, 0.5:** `{n}` машин |
| `{n}` thread<br>`{n}` threads | **1, 21, 31:** `{n}` тред<br>**2, 3, 4:** `{n}` треда<br>**0, 5, 6, 0.5:** `{n}` тредов |
| On `{name}` | На `{name}` |
| Import `{n}` project<br>Import `{n}` projects | **1, 21, 31:** Импортировать `{n}` проект<br>**2, 3, 4:** Импортировать `{n}` проекта<br>**0, 5, 6, 0.5:** Импортировать `{n}` проектов |
| `{n}` machines need attention | Машин, требующих внимания: `{n}` |
| `{n}` machines are offline | Машин не в сети: `{n}` |
| Installed on `{n}` machines | Установлен на машинах: `{n}` |
| Installed on `{n}` of `{n2}` machines | **1, 21, 31:** Установлен на `{n}` из `{n2}` машины<br>**2, 3, 4:** Установлен на `{n}` из `{n2}` машин<br>**0, 5, 6, 0.5:** Установлен на `{n}` из `{n2}` машин |
| Update all `{n}` machines now | Обновить все машины сейчас (`{n}`) |
| Update all `{n}` plugin<br>Update all `{n}` plugins | Обновить все плагины (`{n}`) |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | Не запущено плагинов: `{n}` |
| `{n}` thread running<br>`{n}` threads running | **1, 21, 31:** Выполняется `{n}` тред<br>**2, 3, 4:** Выполняются `{n}` треда<br>**0, 5, 6, 0.5:** Выполняются `{n}` тредов |
| Updates when all threads are idle (`{n}` running) | Обновление, когда все треды будут простаивать (выполняется: `{n}`) |
| Archive `{n}` threads? | Перенести треды в архив (`{n}`)? |
| Delete `{n}` threads? | Удалить треды (`{n}`)? |
| Delete `{n}` thread<br>Delete `{n}` threads | Удалить треды (`{n}`) |
| Archive `{n}` thread<br>Archive `{n}` threads | Перенести треды в архив (`{n}`) |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | Вернуть треды из архива (`{n}`) |
| Mention `{n}` threads | Упомянуть треды (`{n}`) |
| `{n}` threads updated | Обновлено тредов: `{n}` |
| Show `{n}` more | Показать ещё `{n}` |
| `{n}` more | Ещё `{n}` |
| Step `{n}` of `{n2}` | Шаг `{n}` из `{n2}` |
| Context window `{n}`% used | Окно контекста заполнено на `{n}`% |
| Updated bb to `{name}` | bb обновлен до `{name}` |
| `{n}` file<br>`{n}` files | **1, 21, 31:** `{n}` файл<br>**2, 3, 4:** `{n}` файла<br>**0, 5, 6, 0.5:** `{n}` файлов |
| `{n}` tool<br>`{n}` tools | **1, 21, 31:** `{n}` инструмент<br>**2, 3, 4:** `{n}` инструмента<br>**0, 5, 6, 0.5:** `{n}` инструментов |
| `{n}` command<br>`{n}` commands | **1, 21, 31:** `{n}` команда<br>**2, 3, 4:** `{n}` команды<br>**0, 5, 6, 0.5:** `{n}` команд |
| `{n}` search<br>`{n}` searches | **1, 21, 31:** `{n}` поиск<br>**2, 3, 4:** `{n}` поиска<br>**0, 5, 6, 0.5:** `{n}` поисков |
| `{n}` image<br>`{n}` images | **1, 21, 31:** `{n}` изображение<br>**2, 3, 4:** `{n}` изображения<br>**0, 5, 6, 0.5:** `{n}` изображений |
| `{n}` subagent<br>`{n}` subagents | **1, 21, 31:** `{n}` субагент<br>**2, 3, 4:** `{n}` субагента<br>**0, 5, 6, 0.5:** `{n}` субагентов |
| `{n}` web page<br>`{n}` web pages | **1, 21, 31:** `{n}` веб-страница<br>**2, 3, 4:** `{n}` веб-страницы<br>**0, 5, 6, 0.5:** `{n}` веб-страниц |
| `{n}`m ago<br>`{n}` min ago | `{n}` мин назад |
| `{n}`h ago | `{n}` ч назад |
| `{n}`d ago | `{n}` дн. назад |
| `{n}`w ago | `{n}` нед. назад |
| `{n}` warm worktree<br>`{n}` warm worktrees | **1, 21, 31:** `{n}` готовое рабочее дерево<br>**2, 3, 4:** `{n}` готовых рабочих дерева<br>**0, 5, 6, 0.5:** `{n}` готовых рабочих деревьев |
| Update `{n}` CLIs and plugins | Обновить CLI и плагины (`{n}`) |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | Обновить CLI агентов (`{n}`) |
| Update `{n}` plugin<br>Update `{n}` plugins | Обновить плагины (`{n}`) |
| Restart into bb `{name}` now | Перезапустить bb `{name}` сейчас |
| ::`{name}` directives | Директивы ::`{name}` |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | Использовать ветку репозитория по умолчанию. Готовых рабочих деревьев: `{n}`, тред стартует сразу. |
| Open workspace in `{name}` | Открыть рабочую область в `{name}` |
| Allow network connection to `{name}`? | Разрешить сетевое подключение к `{name}`? |
| Tool: `{name}` | Инструмент: `{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | **1, 21, 31:** Разрешение: чтение `{n}` пути<br>**2, 3, 4:** Разрешение: чтение `{n}` путей<br>**0, 5, 6, 0.5:** Разрешение: чтение `{n}` путей |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | **1, 21, 31:** Разрешение: запись `{n}` пути<br>**2, 3, 4:** Разрешение: запись `{n}` путей<br>**0, 5, 6, 0.5:** Разрешение: запись `{n}` путей |
| Item: `{name}` | Элемент: `{name}` |
| Command: `{name}` | Команда: `{name}` |
| Action: `{name}` | Действие: `{name}` |
| Write root: `{name}` | Корень записи: `{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | **1, 21, 31:** Разрешение на сессию: чтение `{n}` пути<br>**2, 3, 4:** Разрешение на сессию: чтение `{n}` путей<br>**0, 5, 6, 0.5:** Разрешение на сессию: чтение `{n}` путей |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | **1, 21, 31:** Разрешение на сессию: запись `{n}` пути<br>**2, 3, 4:** Разрешение на сессию: запись `{n}` путей<br>**0, 5, 6, 0.5:** Разрешение на сессию: запись `{n}` путей |
| Today, `{n}`:`{n2}` | Сегодня, `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | Сегодня, `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | Сегодня, `{n}`:`{n2}` PM |
| Explored `{n}` file<br>Explored `{n}` files | **1, 21, 31:** Изучено: `{n}` файл<br>**2, 3, 4:** Изучено: `{n}` файла<br>**0, 5, 6, 0.5:** Изучено: `{n}` файлов |
| Explored `{n}` search<br>Explored `{n}` searches | **1, 21, 31:** Изучено: `{n}` поиск<br>**2, 3, 4:** Изучено: `{n}` поиска<br>**0, 5, 6, 0.5:** Изучено: `{n}` поисков |
| Explored `{n}` list<br>Explored `{n}` lists | **1, 21, 31:** Изучено: `{n}` список<br>**2, 3, 4:** Изучено: `{n}` списка<br>**0, 5, 6, 0.5:** Изучено: `{n}` списков |
| Exploring `{n}` file<br>Exploring `{n}` files | **1, 21, 31:** Изучает `{n}` файл<br>**2, 3, 4:** Изучает `{n}` файла<br>**0, 5, 6, 0.5:** Изучает `{n}` файлов |
| Exploring `{n}` search<br>Exploring `{n}` searches | **1, 21, 31:** Изучает `{n}` поиск<br>**2, 3, 4:** Изучает `{n}` поиска<br>**0, 5, 6, 0.5:** Изучает `{n}` поисков |
| Exploring `{n}` list<br>Exploring `{n}` lists | **1, 21, 31:** Изучает `{n}` список<br>**2, 3, 4:** Изучает `{n}` списка<br>**0, 5, 6, 0.5:** Изучает `{n}` списков |
| Reply to `{n}` thread<br>Reply to `{n}` threads | Ответить в треды (`{n}`) |
| Sent to `{n}` thread<br>Sent to `{n}` threads | Отправлено в треды: `{n}` |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | Не удалось отправить в треды: `{n}` |
| Write a follow-up for all `{n}` threads | Напиши уточнение для всех тредов (`{n}`) |
| Running `{n}` background script<br>Running `{n}` background scripts | Выполняются фоновые скрипты: `{n}` |
| Running `{n}` background agent<br>Running `{n}` background agents | Выполняются фоновые агенты: `{n}` |
| Running `{n}` background command<br>Running `{n}` background commands | Выполняются фоновые команды: `{n}` |
| Running `{n}` background activities | Выполняются фоновые действия: `{n}` |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | Выполняются фоновые скрипты (`{n}`): `{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | Выполняются фоновые агенты (`{n}`): `{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | Выполняются фоновые команды (`{n}`): `{name}` |
| Running `{n}` background activities: `{name}` | Выполняются фоновые действия (`{n}`): `{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | Отправить в треды: `{n}` (Enter) |
| Sign in to `{name}` | Войти в `{name}` |
| Sign in as `{name}`. | Войди как `{name}`. |
| Connections in `{name}` | Подключения в `{name}` |
| Who can use `{name}` | Кто может пользоваться `{name}` |
| Signed in · until `{name}` | Вход выполнен · до `{name}` |
| Collapse `{name}` section | Свернуть раздел «`{name}`» |
| Expand `{name}` section | Развернуть раздел «`{name}`» |
| New thread in `{name}` section | Новый тред в разделе «`{name}`» |
| `{name}` section actions | Действия с разделом «`{name}`» |
| Collapse `{name}` threads | Свернуть треды «`{name}`» |
| Expand `{name}` threads | Развернуть треды «`{name}`» |
| Project: `{name}` | Проект: `{name}` |
| Section: `{name}` | Раздел: `{name}` |
| Attachment: `{name}` | Вложение: `{name}` |
| Folder: `{name}` | Папка: `{name}` |
| Thread storage: `{name}` | Хранилище треда: `{name}` |
| Tasks: `{name}` | Задачи: `{name}` |
| Docs: `{name}` | Документация: `{name}` |
| GitHub issues: `{name}` | Задачи GitHub: `{name}` |
| GitHub pull requests: `{name}` | Пул-реквесты GitHub: `{name}` |
| Environment: `{name}` | Окружение: `{name}` |
| Nothing to update on `{name}`. | Нечего обновлять на `{name}`. |
| Copy branch name: `{name}` | Копировать имя ветки: `{name}` |
| Detached HEAD: `{name}` | Отсоединённый HEAD: `{name}` |
| Empty branch: `{name}` | Пустая ветка: `{name}` |
| Current: `{name}` | Текущая: `{name}` |
| Checkout branch: `{name}` | Переключиться на ветку `{name}` |
| Create a new branch from `{name}` | Создать новую ветку от `{name}` |
| Even with `{name}` | На уровне `{name}` |
| `{n}` ahead of `{name}` | Впереди `{name}` на `{n}` |
| `{n}` behind `{name}` | Позади `{name}` на `{n}` |
| `{n}` ahead, `{n2}` behind `{name}` | Впереди `{name}` на `{n}`, позади на `{n2}` |
| `{n}` ahead, `{n2}` behind relative to `{name}` | Впереди `{name}` на `{n}`, позади на `{n2}` |
| `{n}` ahead | Впереди на `{n}` |
| `{n}` behind | Позади на `{n}` |
| `{n}` ahead, `{n2}` behind | Впереди на `{n}`, позади на `{n2}` |
| `{name}` is offline | Машина «`{name}`» не в сети |
| `{name}` cleanup failed | Машина «`{name}`»: очистка не удалась |
| `{name}` is offline. | `{name}` не в сети. |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | Навыки появятся в \~/.agents/skills и \~/.claude/skills на `{name}`, заменив уже имеющиеся копии. |
| Nothing to update on all `{n}` machines. | Нечего обновлять на всех машинах (`{n}`). |
| `{name}` thread limit | Лимит тредов на `{name}` |
| Create a worktree from `{name}` | Создать рабочее дерево из `{name}` |
| Ran `{name}` | Выполнено: `{name}` |
| Ran `{n}` command<br>Ran `{n}` commands | Команды: `{n}` |
| Ran `{n}` tool<br>Ran `{n}` tools | Инструменты: `{n}` |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | Свернуть дочерние треды (`{n}`) |
| `{n}` active child thread<br>`{n}` active child threads | Активные дочерние треды (`{n}`) |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | Активные дочерние треды (`{n}`), требуется ввод: `{name}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | Шаги плагина: `{n}` |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | Нечего обновлять на машинах в сети (`{n}`). Не в сети: `{n2}`. |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | Создать рабочее дерево из `{name}`, а для `{name2}` — рабочие деревья из их веток по умолчанию |
| Steer current run (Enter), `{name}` to queue | Направить текущий запуск (Enter), `{name}` — в очередь |
| Steer when ready (Enter), `{name}` to queue | Направить, когда будет готово (Enter), `{name}` — в очередь |
| Queue follow-up (Enter), `{name}` to steer | В очередь уточнения (Enter), `{name}` — направить |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | Если включено, URL-адреса localhost переписываются на тот же хост или IP-адрес, по которому ты открываешь BB. Например: `{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | **1, 21, 31:** `{n}` тред перемещён в архив<br>**2, 3, 4:** `{n}` треда перемещены в архив<br>**0, 5, 6, 0.5:** `{n}` тредов перемещено в архив |
| Plugin: `{name}` | Плагин: `{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | **1, 21, 31:** Вход по ключу API, `{n}` модель<br>**2, 3, 4:** Вход по ключу API, `{n}` модели<br>**0, 5, 6, 0.5:** Вход по ключу API, `{n}` моделей |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | **1, 21, 31:** Вход по подписке, `{n}` модель<br>**2, 3, 4:** Вход по подписке, `{n}` модели<br>**0, 5, 6, 0.5:** Вход по подписке, `{n}` моделей |
| Signed in, `{n}` model<br>Signed in, `{n}` models | **1, 21, 31:** Вход выполнен, `{n}` модель<br>**2, 3, 4:** Вход выполнен, `{n}` модели<br>**0, 5, 6, 0.5:** Вход выполнен, `{n}` моделей |
| Uploading `{name}` | Загрузка `{name}` |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb добавляет его в начало каждой ветки, которую создаёт для рабочего дерева, например `{name}`. Оставь поле пустым, чтобы обойтись без префикса. |
| {label} (skipped) | {label} (шаг пропущен) |
| {label} · paired {label2} | {label} · сопряжена {label2} |
| {label} · paired Yesterday | {label} · сопряжена вчера |
| last seen {label} | была в сети {label} |
| `{n}` question<br>`{n}` questions | **1, 21, 31:** `{n}` вопрос<br>**2, 3, 4:** `{n}` вопроса<br>**0, 5, 6, 0.5:** `{n}` вопросов |
| Question `{n}` | Вопрос `{n}` |
| Question `{n}` of `{n2}` | Вопрос `{n}` из `{n2}` |
| `{n}` of `{n2}` | `{n}` из `{n2}` |
| `{n}`% used | `{n}`% использовано |
| Resets in `{n}` min | Сброс через `{n}` мин |
| Resets in `{n}` hr | Сброс через `{n}` ч |
| Resets in `{n}` hr `{n2}` min | Сброс через `{n}` ч `{n2}` мин |
| Resets `{name}` | Сброс: `{name}` |
| Weekly · `{name}` | Неделя · `{name}` |
| Five-hour limit · `{name}` | Пятичасовой лимит · `{name}` |
| Daily limit · `{name}` | Дневной лимит · `{name}` |
| `{n}` day limit | **1, 21, 31:** Лимит на `{n}` день<br>**2, 3, 4:** Лимит на `{n}` дня<br>**0, 5, 6:** Лимит на `{n}` дней<br>**0.5:** Лимит на `{n}` дня |
| `{n}` hour limit | **1, 21, 31:** Лимит на `{n}` час<br>**2, 3, 4:** Лимит на `{n}` часа<br>**0, 5, 6:** Лимит на `{n}` часов<br>**0.5:** Лимит на `{n}` часа |
| Exhausted · resets in `{n}`h `{n2}`m | Лимит исчерпан · сброс через `{n}` ч `{n2}` мин |
| Exhausted · resets in `{n}`m | Лимит исчерпан · сброс через `{n}` мин |
| Exhausted · resets `{name}` | Лимит исчерпан · сброс: `{name}` |
| Held · retry at `{name}` | Приостановлен · повтор в `{name}` |
| `{n}` hour | **1, 21, 31:** `{n}` час<br>**2, 3, 4:** `{n}` часа<br>**0, 5, 6:** `{n}` часов<br>**0.5:** `{n}` часа |
| `{n}` minute | **1, 21, 31:** `{n}` минута<br>**2, 3, 4:** `{n}` минуты<br>**0, 5, 6:** `{n}` минут<br>**0.5:** `{n}` минуты |
| `{n}` day | **1, 21, 31:** `{n}` день<br>**2, 3, 4:** `{n}` дня<br>**0, 5, 6:** `{n}` дней<br>**0.5:** `{n}` дня |
| issued `{n}` min ago | выдан `{n}` мин назад |
| issued `{n}`h ago | выдан `{n}` ч назад |
| issued `{n}`d ago | выдан `{n}` дн. назад |
| used `{n}` min ago | использован `{n}` мин назад |
| used `{n}`h ago | использован `{n}` ч назад |
| used `{n}`d ago | использован `{n}` дн. назад |
| Column `{n}` | Столбец `{n}` |
| Showing the first `{n}` rows. | Показаны первые строки (`{n}`). |
| Showing the first `{n}` columns. | Показаны первые столбцы (`{n}`). |
| Showing the first `{n}` rows and `{n2}` columns. | Показаны первые строки (`{n}`) и столбцы (`{n2}`). |
| Mentions with `{name}` | Упоминания через `{name}` |
| Show `{name}` panel | Показать панель «`{name}`» |
| `{n}` processor<br>`{n}` processors | **1, 21, 31:** `{n}` процессор<br>**2, 3, 4:** `{n}` процессора<br>**0, 5, 6, 0.5:** `{n}` процессоров |
| Auto (`{n}`) | Авто (`{n}`) |
| `{n}` ready | готово: `{n}` |
| `{n}` setting up | настраивается: `{n}` |
| Project (`{n}`) | Проект (`{n}`) |
| Not found on `{name}`. Pick another machine above. | Не найдено на машине «`{name}`». Выбери другую машину выше. |
| `{n}` changed lines. | Изменённых строк: `{n}`. |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | Показаны первые изменённые файлы: `{n}`; в показанной части добавлено строк: `{n2}`, удалено: `{n3}` |
| Fork `{name}` into a new bb skill | Форкнуть «`{name}`» в новый навык bb |
| `{n}` install<br>`{n}` installs | **1, 21, 31:** `{n}` установка<br>**2, 3, 4:** `{n}` установки<br>**0, 5, 6, 0.5:** `{n}` установок |
| Record shortcut for {label}, current shortcut `{name}` | Записать сочетание для «{label}», текущее сочетание `{name}` |
| Record shortcut for {label}, current shortcut unassigned | Записать сочетание для «{label}», текущее сочетание не назначено |
| Recording shortcut for {label}. Press keys or Escape to cancel. | Запись сочетания для «{label}». Нажми клавиши или Escape для отмены. |
| Clear shortcut for {label} | Очистить горячую клавишу для «{label}» |
| Reset shortcut for {label} | Сбросить сочетание для «{label}» |
| Sort: {label} | Сортировка: {label} |
| Sort: {label}, ascending | Сортировка: {label}, по возрастанию |
| Sort: {label}, descending | Сортировка: {label}, по убыванию |
| `{name}` update available | Доступно обновление `{name}` |
| `{name}` CLI not installed | CLI `{name}` не установлен |
| `{name}` update needed | Нужно обновление `{name}` |
| Install `{name}` so bb can start `{name}` sessions. | Установи `{name}`, чтобы bb мог запускать сессии `{name}`. |
| `{name}`; required `{name2}`+ | `{name}`; нужна версия `{name2}`+ |
| Installed version unknown; required `{name}`+ | Установленная версия неизвестна; нужна версия `{name}`+ |
| `{name}`; requires a newer version | `{name}`; нужна более новая версия |
| `{name}`; newer release available | `{name}`; доступен новый релиз |
| Installed version unknown -\> `{name}` | Установленная версия неизвестна -\> `{name}` |
| Install `{name}` before starting a thread. | Установи `{name}`, прежде чем начинать тред. |
| Update `{name}` before starting a thread. | Обнови `{name}`, прежде чем начинать тред. |
| Installed `{name}`; version `{name2}` or newer is required. | Установлена версия `{name}`; нужна версия `{name2}` или новее. |
| Installed `{name}`; a newer version is required. | Установлена версия `{name}`; нужна более новая версия. |
| Version `{name}` or newer is required. | Нужна версия `{name}` или новее. |
| Change issue #`{n}` state, currently open | Изменить статус задачи #`{n}`, сейчас открыта |
| Change issue #`{n}` state, currently closed | Изменить статус задачи #`{n}`, сейчас закрыта |
| #`{n}` closed | Задача #`{n}` закрыта |
| #`{n}` reopened | Задача #`{n}` переоткрыта |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | **1, 21, 31:** `{n}` репозиторий · синхронизировано {label}<br>**2, 3, 4:** `{n}` репозитория · синхронизировано {label}<br>**0, 5, 6, 0.5:** `{n}` репозиториев · синхронизировано {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | **1, 21, 31:** `{n}` репозиторий · ещё не синхронизировано<br>**2, 3, 4:** `{n}` репозитория · ещё не синхронизировано<br>**0, 5, 6, 0.5:** `{n}` репозиториев · ещё не синхронизировано |
| Assigned to #`{n}` | Задача #`{n}` назначена на тебя |
| Unassigned from #`{n}` | Задача #`{n}` больше не назначена на тебя |
| Open folder in `{name}` | Открыть папку в `{name}` |
| Open folder in `{name}` (`{name2}`) | Открыть папку в `{name}` (`{name2}`) |
| `{n}` list<br>`{n}` lists | **1, 21, 31:** `{n}` список<br>**2, 3, 4:** `{n}` списка<br>**0, 5, 6, 0.5:** `{n}` списков |
| Explored {list} | Изучено: {list} |
| Exploring {list} | Изучает {list} |
| Created `{n}` file<br>Created `{n}` files | **1, 21, 31:** Создано: `{n}` файл<br>**2, 3, 4:** Создано: `{n}` файла<br>**0, 5, 6, 0.5:** Создано: `{n}` файлов |
| Deleted `{n}` file<br>Deleted `{n}` files | **1, 21, 31:** Удалено: `{n}` файл<br>**2, 3, 4:** Удалено: `{n}` файла<br>**0, 5, 6, 0.5:** Удалено: `{n}` файлов |
| Edited `{n}` file<br>Edited `{n}` files | **1, 21, 31:** Изменено: `{n}` файл<br>**2, 3, 4:** Изменено: `{n}` файла<br>**0, 5, 6, 0.5:** Изменено: `{n}` файлов |
| Renamed `{n}` file<br>Renamed `{n}` files | **1, 21, 31:** Переименовано: `{n}` файл<br>**2, 3, 4:** Переименовано: `{n}` файла<br>**0, 5, 6, 0.5:** Переименовано: `{n}` файлов |
| Creating `{n}` file<br>Creating `{n}` files | **1, 21, 31:** Создаёт `{n}` файл<br>**2, 3, 4:** Создаёт `{n}` файла<br>**0, 5, 6, 0.5:** Создаёт `{n}` файлов |
| Deleting `{n}` file<br>Deleting `{n}` files | **1, 21, 31:** Удаляет `{n}` файл<br>**2, 3, 4:** Удаляет `{n}` файла<br>**0, 5, 6, 0.5:** Удаляет `{n}` файлов |
| Editing `{n}` file<br>Editing `{n}` files | **1, 21, 31:** Редактирует `{n}` файл<br>**2, 3, 4:** Редактирует `{n}` файла<br>**0, 5, 6, 0.5:** Редактирует `{n}` файлов |
| Renaming `{n}` file<br>Renaming `{n}` files | **1, 21, 31:** Переименовывает `{n}` файл<br>**2, 3, 4:** Переименовывает `{n}` файла<br>**0, 5, 6, 0.5:** Переименовывает `{n}` файлов |
| Running `{n}` command<br>Running `{n}` commands | **1, 21, 31:** Выполняется: `{n}` команда<br>**2, 3, 4:** Выполняется: `{n}` команды<br>**0, 5, 6, 0.5:** Выполняется: `{n}` команд |
| Ran `{n}` subagent<br>Ran `{n}` subagents | Субагенты: `{n}` |
| Running `{n}` subagent<br>Running `{n}` subagents | **1, 21, 31:** Выполняется: `{n}` субагент<br>**2, 3, 4:** Выполняется: `{n}` субагента<br>**0, 5, 6, 0.5:** Выполняется: `{n}` субагентов |
| Running `{n}` tool<br>Running `{n}` tools | **1, 21, 31:** Выполняется: `{n}` инструмент<br>**2, 3, 4:** Выполняется: `{n}` инструмента<br>**0, 5, 6, 0.5:** Выполняется: `{n}` инструментов |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | **1, 21, 31:** Выполняется: `{n}` шаг плагина<br>**2, 3, 4:** Выполняется: `{n}` шага плагина<br>**0, 5, 6, 0.5:** Выполняется: `{n}` шагов плагина |
| Viewed `{n}` image<br>Viewed `{n}` images | **1, 21, 31:** Просмотрено: `{n}` изображение<br>**2, 3, 4:** Просмотрено: `{n}` изображения<br>**0, 5, 6, 0.5:** Просмотрено: `{n}` изображений |
| Viewing `{n}` image<br>Viewing `{n}` images | **1, 21, 31:** Просматривает `{n}` изображение<br>**2, 3, 4:** Просматривает `{n}` изображения<br>**0, 5, 6, 0.5:** Просматривает `{n}` изображений |
| Generated `{n}` image<br>Generated `{n}` images | **1, 21, 31:** Сгенерировано: `{n}` изображение<br>**2, 3, 4:** Сгенерировано: `{n}` изображения<br>**0, 5, 6, 0.5:** Сгенерировано: `{n}` изображений |
| Generating `{n}` image<br>Generating `{n}` images | **1, 21, 31:** Генерирует `{n}` изображение<br>**2, 3, 4:** Генерирует `{n}` изображения<br>**0, 5, 6, 0.5:** Генерирует `{n}` изображений |
| Updated plan `{n}` time<br>Updated plan `{n}` times | **1, 21, 31:** План обновлён `{n}` раз<br>**2, 3, 4:** План обновлён `{n}` раза<br>**0, 5, 6, 0.5:** План обновлён `{n}` раз |
| `{n}` search query<br>`{n}` search queries | **1, 21, 31:** `{n}` запрос<br>**2, 3, 4:** `{n}` запроса<br>**0, 5, 6, 0.5:** `{n}` запросов |
| `{n}` plugin step<br>`{n}` plugin steps | **1, 21, 31:** `{n}` шаг плагина<br>**2, 3, 4:** `{n}` шага плагина<br>**0, 5, 6, 0.5:** `{n}` шагов плагина |
| Researched {list} | Изучено в сети: {list} |
| Researching {list} | Изучает в сети: {list} |
| `{n}` file change<br>`{n}` file changes | **1, 21, 31:** `{n}` изменение в файлах<br>**2, 3, 4:** `{n}` изменения в файлах<br>**0, 5, 6, 0.5:** `{n}` изменений в файлах |
| Waiting for approval on {list} | Ожидание одобрения: {list} |
| Denied {list} | Отклонено: {list} |
| `{n}` error<br>`{n}` errors | **1, 21, 31:** `{n}` ошибка<br>**2, 3, 4:** `{n}` ошибки<br>**0, 5, 6, 0.5:** `{n}` ошибок |
| `{n}` interrupted | прервано: `{n}` |
| {list} | {list} |
| Cleanup failed: {message} | Очистка не удалась: {message} |
| Machine resume failed: {message} | Не удалось возобновить работу машины: {message} |
| Machine suspension failed: {message} | Не удалось приостановить машину: {message} |
| Needs recovery: {message} | Требуется восстановление: {message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | Требуется восстановление: {message} Проверь папку окружения, затем выполни bb environment cleanup `{name}` --recover. |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | Сбой провайдера машин «`{name}`» (плагин «`{name2}`»): {message} |
| Creating `{name}`… | Создание `{name}`… |
| `{n}`+ file<br>`{n}`+ files | **1, 21, 31:** `{n}`+ файл<br>**2, 3, 4:** `{n}`+ файла<br>**0, 5, 6, 0.5:** `{n}`+ файлов |
| `{n}` of `{n2}` files | **1, 21, 31:** `{n}` из `{n2}` файла<br>**2, 3, 4:** `{n}` из `{n2}` файлов<br>**0, 5, 6, 0.5:** `{n}` из `{n2}` файлов |
| `{n}` of `{n2}`+ files | **1, 21, 31:** `{n}` из `{n2}`+ файла<br>**2, 3, 4:** `{n}` из `{n2}`+ файлов<br>**0, 5, 6, 0.5:** `{n}` из `{n2}`+ файлов |
| `{n}` of `{n2}` changed files match the filter | Изменённых файлов, подходящих под фильтр: `{n}` из `{n2}` |
| `{n}` of `{n2}`+ changed files match the filter | Изменённых файлов, подходящих под фильтр: `{n}` из `{n2}`+ |
| No files match “`{name}`” | Нет файлов, подходящих под «`{name}`» |
| `{n}` star<br>`{n}` stars | **1, 21, 31:** `{n}` звезда<br>**2, 3, 4:** `{n}` звезды<br>**0, 5, 6, 0.5:** `{n}` звёзд |
| `{n}`K stars | `{n}`K звёзд |
| `{n}`M stars | `{n}`M звёзд |
| `{n}`K installs | `{n}`K установок |
| `{n}`M installs | `{n}`M установок |
| No skills match "`{name}`" | Нет навыков, подходящих под «`{name}`» |
| No skills match "`{name}`" with these filters. | Нет навыков, подходящих под «`{name}`» с этими фильтрами. |
| No skills.sh resources match "`{name}`" | Нет ресурсов skills.sh, подходящих под «`{name}`» |
| No plugins match "`{name}`" | Нет плагинов, подходящих под «`{name}`» |
| No plugins match "`{name}`" with these filters. | Нет плагинов, подходящих под «`{name}`» с этими фильтрами. |
| Delete "`{name}`" from its current location? This cannot be undone. | Удалить «`{name}`» из текущего расположения? Это действие нельзя отменить. |
| `{n}` plugins listed. Adding a marketplace installs nothing. | Плагинов в каталоге: `{n}`. Добавление маркетплейса ничего не устанавливает. |
| Change when queued message `{n}` sends | Изменить время отправки сообщения `{n}` в очереди |
| Delete queued message `{n}` | Удалить сообщение `{n}` из очереди |
| Edit queued message `{n}` | Изменить сообщение `{n}` в очереди |
| Editing queued message `{n}` | Изменение сообщения `{n}` в очереди |
| Reorder queued message `{n}` | Переместить сообщение `{n}` в очереди |
| Send queued message `{n}` now | Отправить сообщение `{n}` из очереди сейчас |
| Steer queued message `{n}` when ready | Направить сообщение `{n}` из очереди, когда будет готово |
| Queued message `{n}` actions | Действия с сообщением `{n}` в очереди |
| `{n}` attachment<br>`{n}` attachments | **1, 21, 31:** `{n}` вложение<br>**2, 3, 4:** `{n}` вложения<br>**0, 5, 6, 0.5:** `{n}` вложений |
| Sending today at `{name}` | Отправится сегодня в `{name}` |
| Sending tomorrow at `{name}` | Отправится завтра в `{name}` |
| Sending `{name}` at `{name2}` | Отправится `{name}` в `{name2}` |
| Local time · `{name}` | Местное время · `{name}` |
| Local time · `{name}` (`{name2}`) | Местное время · `{name}` (`{name2}`) |
| Compact `{n}` tokens before sending | **1, 21, 31:** Сжать `{n}` токен перед отправкой<br>**2, 3, 4:** Сжать `{n}` токена перед отправкой<br>**0, 5, 6, 0.5:** Сжать `{n}` токенов перед отправкой |
| Compact `{n}`k tokens before sending | Сжать `{n}`k токенов перед отправкой |
| Compact `{n}`m tokens before sending | Сжать `{n}`m токенов перед отправкой |
| Keep all `{n}` tokens of history | **1, 21, 31:** Сохранить всю историю (`{n}` токен)<br>**2, 3, 4:** Сохранить всю историю (`{n}` токена)<br>**0, 5, 6, 0.5:** Сохранить всю историю (`{n}` токенов) |
| Keep all `{n}`k tokens of history | Сохранить всю историю (`{n}`k токенов) |
| Keep all `{n}`m tokens of history | Сохранить всю историю (`{n}`m токенов) |
| Compact `{n}` | Сжать `{n}` |
| Compact `{n}`k | Сжать `{n}`k |
| Compact `{n}`m | Сжать `{n}`m |
| Compact `{n}` tokens, then send (Enter) | **1, 21, 31:** Сжать `{n}` токен, затем отправить (Enter)<br>**2, 3, 4:** Сжать `{n}` токена, затем отправить (Enter)<br>**0, 5, 6, 0.5:** Сжать `{n}` токенов, затем отправить (Enter) |
| Compact `{n}`k tokens, then send (Enter) | Сжать `{n}`k токенов, затем отправить (Enter) |
| Compact `{n}`m tokens, then send (Enter) | Сжать `{n}`m токенов, затем отправить (Enter) |
| Send with all `{n}` tokens. | **1, 21, 31:** Отправить со всей историей (`{n}` токен).<br>**2, 3, 4:** Отправить со всей историей (`{n}` токена).<br>**0, 5, 6, 0.5:** Отправить со всей историей (`{n}` токенов). |
| Send with all `{n}`k tokens. | Отправить со всей историей (`{n}`k токенов). |
| Send with all `{n}`m tokens. | Отправить со всей историей (`{n}`m токенов). |
| Prompt cache expired: compacting `{n}` tokens before sending | Кэш промпта истёк: перед отправкой будет сжато токенов: `{n}` |
| Prompt cache expired: compacting `{n}`k tokens before sending | Кэш промпта истёк: перед отправкой будет сжато токенов: `{n}`k |
| Prompt cache expired: compacting `{n}`m tokens before sending | Кэш промпта истёк: перед отправкой будет сжато токенов: `{n}`m |
| Prompt cache expired: keeping all `{n}` tokens | **1, 21, 31:** Кэш промпта истёк: вся история сохраняется (`{n}` токен)<br>**2, 3, 4:** Кэш промпта истёк: вся история сохраняется (`{n}` токена)<br>**0, 5, 6, 0.5:** Кэш промпта истёк: вся история сохраняется (`{n}` токенов) |
| Prompt cache expired: keeping all `{n}`k tokens | Кэш промпта истёк: вся история сохраняется (`{n}`k токенов) |
| Prompt cache expired: keeping all `{n}`m tokens | Кэш промпта истёк: вся история сохраняется (`{n}`m токенов) |
| The next send keeps all `{n}` tokens. Click to compact first | **1, 21, 31:** Следующая отправка сохранит всю историю (`{n}` токен). Нажми, чтобы сначала сжать<br>**2, 3, 4:** Следующая отправка сохранит всю историю (`{n}` токена). Нажми, чтобы сначала сжать<br>**0, 5, 6, 0.5:** Следующая отправка сохранит всю историю (`{n}` токенов). Нажми, чтобы сначала сжать |
| The next send keeps all `{n}`k tokens. Click to compact first | Следующая отправка сохранит всю историю (`{n}`k токенов). Нажми, чтобы сначала сжать |
| The next send keeps all `{n}`m tokens. Click to compact first | Следующая отправка сохранит всю историю (`{n}`m токенов). Нажми, чтобы сначала сжать |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | **1, 21, 31:** Кэш промпта истёк. Следующая отправка сначала сожмёт историю (`{n}` токен). Нажми, чтобы сохранить всю историю<br>**2, 3, 4:** Кэш промпта истёк. Следующая отправка сначала сожмёт историю (`{n}` токена). Нажми, чтобы сохранить всю историю<br>**0, 5, 6, 0.5:** Кэш промпта истёк. Следующая отправка сначала сожмёт историю (`{n}` токенов). Нажми, чтобы сохранить всю историю |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | Кэш промпта истёк. Следующая отправка сначала сожмёт историю (`{n}`k токенов). Нажми, чтобы сохранить всю историю |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | Кэш промпта истёк. Следующая отправка сначала сожмёт историю (`{n}`m токенов). Нажми, чтобы сохранить всю историю |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | **1, 21, 31:** Тред простаивал дольше, чем живёт кэш промпта, поэтому следующее сообщение заново обработает всю историю (`{n}` токен): это медленнее и дороже.<br>**2, 3, 4:** Тред простаивал дольше, чем живёт кэш промпта, поэтому следующее сообщение заново обработает всю историю (`{n}` токена): это медленнее и дороже.<br>**0, 5, 6, 0.5:** Тред простаивал дольше, чем живёт кэш промпта, поэтому следующее сообщение заново обработает всю историю (`{n}` токенов): это медленнее и дороже. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | Тред простаивал дольше, чем живёт кэш промпта, поэтому следующее сообщение заново обработает всю историю (`{n}`k токенов): это медленнее и дороже. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | Тред простаивал дольше, чем живёт кэш промпта, поэтому следующее сообщение заново обработает всю историю (`{n}`m токенов): это медленнее и дороже. |
| Asked by the agent through `{name}` | Агент спрашивает через `{name}` |
| Requested by `{name}` | Запрошено: `{name}` |
| Loading the `{name}` form | Загрузка формы `{name}` |
| Waiting for `{name}` to load. | Ожидание загрузки `{name}`. |
| `{name}` didn't load. | `{name}` не загрузился. |
| Show `{name}` with | Показывать `{name}` с помощью |
| Collapse workflow `{name}` | Свернуть воркфлоу «`{name}`» |
| Workflow: `{name}` | Воркфлоу: `{name}` |
| Workflow controls: `{name}` | Управление воркфлоу «`{name}`» |
| Open workflow `{name}` in side panel | Открыть воркфлоу «`{name}`» в боковой панели |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | Свернуть воркфлоу (`{n}`) |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | Выполняется воркфлоу: `{n}`. Показать все |
| `{n}`/`{n2}` agents | Агенты: `{n}`/`{n2}` |
| Background agent: `{name}` | Фоновый агент: `{name}` |
| Background agent: `{name}` · Model `{name2}` | Фоновый агент: `{name}` · Модель `{name2}` |
| Background command: `{name}` | Фоновая команда: `{name}` |
| Background script: `{name}` | Фоновый скрипт: `{name}` |
| Stop background agent: `{name}` | Остановить фоновый агент: `{name}` |
| Stop background command: `{name}` | Остановить фоновую команду: `{name}` |
| Stop background script: `{name}` | Остановить фоновый скрипт: `{name}` |
| What `{name}` is doing | Что делает: `{name}` |
| Model: `{name}` | Модель: `{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | Список дел: выполнено `{n}` из `{n2}` |
| `{n}`/`{n2}` complete | Выполнено: `{n}`/`{n2}` |
| `{n}`/`{n2}` steps done | Выполнено шагов: `{n}`/`{n2}` |
| Retry failed turn from {label} | Повторить сбойный ход ({label}) |
| Scheduled for {label} | Отправка: {label} |
| Scheduled for Tomorrow `{name}` | Отправка: завтра, `{name}` |
| Held by `{name}` · {message} | Удерживает `{name}` · {message} |
| Waiting for `{name}` to be ready | Ожидание готовности `{name}` |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | Владелец изменён у тредов: `{n}` |
| Show `{n}` more line<br>Show `{n}` more lines | **1, 21, 31:** Показать ещё `{n}` строку<br>**2, 3, 4:** Показать ещё `{n}` строки<br>**0, 5, 6, 0.5:** Показать ещё `{n}` строк |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | Превью: символов `{n}`. Полный вывод загрузится, когда это завершится. |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | Превью: символов `{n}`. Полный вывод превышает лимит ответа с подробностями. |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | Превью: символов `{n}`. Полный вывод больше недоступен: срок его хранения истёк. |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | Загрузка полного вывода (символов: `{n}`)… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | Не удалось загрузить полный вывод (символов: `{n}`). |
| `{n}` character<br>`{n}` characters | **1, 21, 31:** `{n}` символ<br>**2, 3, 4:** `{n}` символа<br>**0, 5, 6, 0.5:** `{n}` символов |
| Generated image: `{name}` | Сгенерированное изображение: `{name}` |
| Viewed image: `{name}` | Просмотренное изображение: `{name}` |
| Open image preview: `{name}` | Открыть превью изображения: `{name}` |
| Open `{name}` in full screen preview | Открыть `{name}` в полноэкранном превью |
| Copy path for `{name}` | Копировать путь: `{name}` |
| Open `{name}` in editor | Открыть `{name}` в редакторе |
| `{name}` has no changes to expand | В `{name}` нет изменений для показа |
| `{name}` image preview | Превью изображения `{name}` |
| Open in editor (`{name}`) | Открыть в редакторе (`{name}`) |
| detached `{name}` | отделенный `{name}` |
| `{name}` (empty) | `{name}` (пустая) |
| Unknown checkout: {message} | Неизвестная рабочая копия: {message} |
| Could not load models for `{name}`. | Не удалось загрузить модели `{name}`. |
| `{name}` (current thread) | `{name}` (текущий тред) |
| Provider, model and reasoning (`{name}`) | Провайдер, модель и рассуждение (`{name}`) |
| Turn on {label} to use this model | Включи «{label}», чтобы использовать эту модель |
| Turn off {label} to use this model | Выключи «{label}», чтобы использовать эту модель |
| Not available with {label} set to {label2} | Недоступно, когда «{label}»: {label2} |
| Microphone `{n}` | Микрофон `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | **1, 21, 31:** Только вложение (`{n}` файл)<br>**2, 3, 4:** Только вложение (`{n}` файла)<br>**0, 5, 6, 0.5:** Только вложение (`{n}` файлов) |
| Attachment only (`{name}`) | Только вложение (`{name}`) |
| Failed to attach: `{name}` | Не удалось вложить: `{name}` |
| Failed to attach `{name}`: {message} | Не удалось вложить `{name}`: {message} |
| Question `{n}` answer | Ответ на вопрос `{n}` |
| Filter and sort: {label}, {label2} | Фильтр и сортировка: {label}, {label2} |
| Filter and sort: {label}, {label2}, ascending | Фильтр и сортировка: {label}, {label2}, по возрастанию |
| Filter and sort: {label}, {label2}, descending | Фильтр и сортировка: {label}, {label2}, по убыванию |
| {label}, ascending. Sort descending | {label}, по возрастанию. Сортировать по убыванию |
| {label}, descending. Sort ascending | {label}, по убыванию. Сортировать по возрастанию |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | Нажми `{name}`+Enter, чтобы открыть рядом. Нажми Escape, чтобы вернуться к командам. |
| {label} (Esc) | {label} (Esc) |
| Thread details: `{name}` | Сведения о треде: `{name}` |
| Thread: `{name}` | Тред: `{name}` |
| `{n}`+ results | Результатов: `{n}`+ |
| A compatible update to `{name}` is still available. Retry when you’re ready. | Совместимое обновление до `{name}` всё ещё доступно. Повтори попытку, когда будет удобно. |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | Прерывай перенос, только если сервер не работает на `{name}`. Если перенос туда уже завершился, два сервера будут работать с одними и теми же данными. |
| Actions for `{n}` threads | Действия с тредами (`{n}`) |
| All `{n}` machines are offline. | Все машины не в сети (`{n}`). |
| Allow Full Disk Access for `{name}` | Разреши полный доступ к диску для `{name}` |
| Already installed for use outside bb at `{name}`, by npm. | Уже установлен через npm для работы вне bb: `{name}`. |
| Also listed in `{name}` | Также есть в маркетплейсах: `{name}` |
| Also published in `{name}` | Также опубликован в `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | Другой bb (`{name}`) стоит раньше в PATH. Удали его, чтобы установить этот. |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | Другой плагин с ID «`{name}`» установлен из `{name2}`. Удали его, чтобы установить этот. |
| Browse {label} plugins | Открыть плагины категории «{label}» |
| Browse to the project folder on `{name}`, or edit the path directly. | Выбери папку проекта на `{name}` или измени путь вручную. |
| Can't import from `{name}` | Не удалось импортировать из `{name}` |
| Can't reach `{name}`. Make sure bb is running there, then retry. | Нет связи с `{name}`. Убедись, что там запущен bb, и повтори попытку. |
| Cancel signing in to `{name}` | Отменить вход в `{name}` |
| Category: {label} | Категория: {label} |
| Changelog for bb `{name}` | Журнал изменений bb `{name}` |
| Check `{name}`'s CLIs again | Снова проверить CLI на `{name}` |
| Chooses `{name}` (from bb). | Выбирает `{name}` (из bb). |
| Chooses `{name}` (`{name2}`). | Выбирает `{name}` (`{name2}`). |
| Chooses `{name}`. | Выбирает `{name}`. |
| Cleanup retried for `{name}` | Очистка запущена повторно: `{name}` |
| Collapse finished `{name}` turns | Сворачивать завершённые ходы `{name}` |
| Copy plugin path: `{name}` | Копировать путь плагина: `{name}` |
| Could not read `{name}`'s cookies. | Не удалось прочитать cookies `{name}`. |
| Couldn't change the permission limit for `{name}`. | Не удалось изменить лимит прав доступа для `{name}`. |
| Couldn't change the settings for `{name}`. | Не удалось изменить настройки `{name}`. |
| Couldn't check `{name}`. | Не удалось проверить `{name}`. |
| Couldn't confirm the switch to `{name}` | Не удалось подтвердить переключение на `{name}` |
| Couldn't delete the old server copy on `{name}`. | Не удалось удалить старую копию сервера на `{name}`. |
| Couldn't move the server to `{name}` | Не удалось перенести сервер на `{name}` |
| Couldn't remove `{name}`. | Не удалось удалить `{name}`. |
| Default shortcut for {label} | Горячая клавиша по умолчанию для «{label}» |
| Default shortcuts for {label} | Горячие клавиши по умолчанию для «{label}» |
| Deleted the old server copy on `{name}` | Старая копия сервера на `{name}` удалена |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | Удаление проекта «`{name}`» уберёт его и все треды в нём, включая архивные. Рабочие копии останутся на диске. |
| Disabling `{name}` failed | Не удалось отключить `{name}` |
| Enabling `{name}` failed | Не удалось включить `{name}` |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | Введи абсолютный путь WSL к папке проекта на `{name}`, например /home/me/repo или /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | Введи абсолютный путь Windows к папке проекта на `{name}`, например C:\\Users\\me\\repo. |
| Enter an absolute path on `{name}` to the project folder. | Введи абсолютный путь к папке проекта на `{name}`. |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | Все машины и приложения переключаются на `{name}`. Отменить перенос уже нельзя. |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | Все треды проекта «`{name}`» на `{name2}` могут читать и изменять эту папку. Выбери папку вне рабочей копии проекта. |
| Failed to update `{name}`. | Не удалось обновить `{name}`. |
| Files named `{name}` | Файлы с именем `{name}` |
| Filter plugins by category: {label} | Фильтр плагинов по категории: {label} |
| From the `{name}` plugin. | Из плагина `{name}`. |
| Global value for `{name}` | Глобальное значение `{name}` |
| Global variable `{name}` | Глобальная переменная `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | Если сервер не работает на `{name}`, прерви перенос, чтобы оставить сервер здесь. Если этот сервер остановится, выполни bb server unlock на этом компьютере. |
| Import `{n}` cookie<br>Import `{n}` cookies | Импортировать cookies (`{n}`) |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | Импортировано cookies из `{name}`: `{n}` |
| Install this `{name}` plugin from its listed npm package. | Установить этот плагин маркетплейса `{name}` из пакета npm, указанного в каталоге. |
| Install this `{name}` plugin from its listed source repository. | Установить этот плагин маркетплейса `{name}` из репозитория исходников, указанного в каталоге. |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | Установлен в `{name}`, но его папки нет в PATH. Добавь папку в PATH, чтобы пользоваться bb вне bb. |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | Установлен в `{name}`. Ты можешь управлять bb из любого терминала, как и агенты вне bb, например Claude Code или Codex. |
| Installed the bb CLI skills on `{name}` | Навыки bb CLI установлены на `{name}` |
| It isn’t compatible with this bb. `{name}` remains installed. | Несовместим с этим bb. Установленной остаётся версия `{name}`. |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | Требуется bb `{name}`, запущен bb `{name2}`. Установленной остаётся версия `{name3}`. |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | Требуется SDK плагинов bb `{name}`, запущен SDK `{name2}`. Установленной остаётся версия `{name3}`. |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | Указан недопустимый диапазон engines.bb "`{name}`". Установленной остаётся версия `{name2}`. |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | Указан недопустимый диапазон engines.bbPluginSdk "`{name}`". Установленной остаётся версия `{name2}`. |
| Kept as direct installs: `{name}` | Оставлены как прямые установки: `{name}` |
| Last refresh failed: {message} | Последнее обновление не удалось: {message} |
| Line `{n}`: expected NAME=value. | Строка `{n}`: ожидается NAME=value. |
| Line `{n}`: unexpected text after closing quote. | Строка `{n}`: лишний текст после закрывающей кавычки. |
| Line `{n}`: unterminated " quote. | Строка `{n}`: не закрыта кавычка ". |
| Line `{n}`: unterminated ' quote. | Строка `{n}`: не закрыта кавычка '. |
| Marketplace to install `{name}` from | Маркетплейс для установки `{name}` |
| Moving server to `{name}` | Перенос сервера на `{name}` |
| Needs version `{name}` or newer | Нужна версия `{name}` или новее |
| No cookies were imported from `{name}` | Из `{name}` не импортировано ни одного cookie |
| No old server copy was left on `{name}` | На `{name}` не осталось старой копии сервера |
| Nothing to update across `{n}` plugins. | Нечего обновлять во всех плагинах (`{n}`). |
| Plugin for {label} | Плагин для «{label}» |
| Remove "`{name}`" and all of its threads? This cannot be undone. | Удалить «`{name}`» и все его треды? Это нельзя отменить. |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | Убрать «`{name}`» из bb и удалить его настройки, секреты, сохранённые файлы и расписания? Исходные файлы останутся на диске. Чтобы перенести его в другую папку, установи новый путь вместо этого — так настройки сохранятся. |
| Remove "`{name}`" from this project? This cannot be undone. | Убрать «`{name}`» из этого проекта? Это нельзя отменить. |
| Remove `{name}` approval | Убрать разрешение для `{name}` |
| Retry failed updates on `{name}` | Повторить неудавшиеся обновления на `{name}` |
| Retry on `{name}` now | Повторить на `{name}` сейчас |
| Retry update to `{name}` | Повторить обновление до `{name}` |
| Retry `{name}` update to `{name2}` | Повторить обновление `{name}` до `{name2}` |
| Retrying the update on `{name}` | Повторное обновление на `{name}` |
| Retrying the update on `{n}` machines | Повторное обновление на машинах (`{n}`) |
| Review the update of `{name}` to `{name2}` | Просмотреть обновление `{name}` до `{name2}` |
| Revokes `{name}`'s access to this server. {label} | Отзывает доступ `{name}` к этому серверу. {label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | Выполни эту команду на `{name}`, чтобы вернуть машину в сеть. Её проекты, окружения и история сохранятся. |
| Screenshot `{n}` of `{n2}` | Снимок экрана `{n}` из `{n2}` |
| Server moved to `{name}` | Сервер перенесён на `{name}` |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | Машина bb на этом компьютере добавила bb в `{name}`, который может запускать более старый bb. Установка заменит его этим. |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | Маркетплейс теперь указывает диапазон `{name}`. Обновление может содержать несовместимые изменения, поэтому bb не установит его, пока ты его не проверишь. |
| The marketplace now lists `{name}`. Review it to change the range and update. | Маркетплейс теперь указывает диапазон `{name}`. Проверь обновление, чтобы изменить диапазон и обновить. |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | Новая машина подключится к серверу bb на `{name}`. Не выключай тот компьютер, чтобы новая машина могла работать. |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | Сервер продолжает работать здесь. Если сервер всё же запустился на `{name}`, останови его там. |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | Сервер перенесён с `{name}` на `{name2}`. Старые данные сервера остались на `{name}` и заблокированы, чтобы bb не запустил из них сервер. Оставь их как резервную копию или удали, когда новый сервер заработает. |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | Сервер на `{name}` запускается. Эта страница откроет `{name2}`, как только он ответит. |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | Сервер на `{name}` запускается. Эта страница переподключится, как только он ответит. |
| The server restarted before the move to `{name}` finished, so nothing switched over. | Сервер перезапустился до завершения переноса на `{name}`, поэтому ничего не переключилось. |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | Этот компьютер (`{name}`) — твой сервер bb. Добавляй ноутбуки или облачные машины, которые подключаются к нему и запускают агентов. Управлять машинами можно в любой момент в «Настройки \> Машины». |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | Удалить «`{name}`» вместе с его управляемыми файлами, настройками, секретами, сохранёнными файлами и расписаниями? |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | Обновить все CLI (`{n}`) |
| Update retry requested for `{name}` | Запрошено повторное обновление `{name}` |
| Update to `{name}` failed and was rolled back. | Обновление до `{name}` не удалось и было откачено. |
| Updating bb on `{name}` | Обновление bb на `{name}` |
| Updating `{n}` of `{n2}` | Обновление `{n}` из `{n2}` |
| Value for variable `{n}` | Значение переменной `{n}` |
| Variable name `{n}` | Имя переменной `{n}` |
| View `{name}` update log | Открыть журнал обновления `{name}` |
| You, from `{name}` | Ты, из `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb не смог активировать `{name}` и восстановил `{name2}`. |
| bb `{name}` has no changelog in the app. | Для bb `{name}` в приложении нет журнала изменений. |
| {label} Nothing is ready, so bb falls back. | {label} Ничего не готово, поэтому bb использует запасной вариант. |
| {label} Test failed: {message} | {label} Проверка не удалась: {message} |
| {label} The `{name}` plugin is not loaded. | {label} Плагин `{name}` не загружен. |
| {label} Using `{name}`. | {label} Используется `{name}`. |
| {label} Using `{name}`. Test failed: {message} | {label} Используется `{name}`. Проверка не удалась: {message} |
| {message}. The last catalog bb validated is still in use. | {message}. Используется последний каталог, проверенный bb. |
| `{n}` minutes | **1, 21, 31:** `{n}` минута<br>**2, 3, 4:** `{n}` минуты<br>**0, 5, 6, 0.5:** `{n}` минут |
| `{n}` new commit on main<br>`{n}` new commits on main | **1, 21, 31:** `{n}` новый коммит в main<br>**2, 3, 4:** `{n}` новых коммита в main<br>**0, 5, 6, 0.5:** `{n}` новых коммитов в main |
| `{n}` of `{n2}` machines | **1, 21, 31:** `{n}` из `{n2}` машины<br>**2, 3, 4:** `{n}` из `{n2}` машин<br>**0, 5, 6, 0.5:** `{n}` из `{n2}` машин |
| `{n}` other machines have nothing to update | Других машин, где нечего обновлять: `{n}` |
| `{n}` skipped | Пропущено: `{n}` |
| `{n}` skipped (`{name}`) | Пропущено: `{n}` (`{name}`) |
| `{n}` skipped (`{name}` and `{name2}`) | Пропущено: `{n}` (`{name}` и `{name2}`) |
| `{n}` skipped (`{name}` and `{n2}` more) | Пропущено: `{n}` (`{name}` и ещё `{n2}`) |
| `{n}` unarchived threads on this machine: | Треды на этой машине вне архива (`{n}`): |
| `{n}` variable found.<br>`{n}` variables found. | Найдено переменных: `{n}`. |
| `{name}` (from bb) | `{name}` (из bb) |
| `{name}` (listed by the marketplace) | `{name}` (по данным маркетплейса) |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}` (теги `{name2}`vX.Y.Z) |
| `{name}` authorization code | Код авторизации `{name}` |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | Машина `{name}` не подтвердила переход, поэтому этот сервер остаётся запущенным, но только для чтения. bb продолжает проверять и завершит перенос, как только `{name}` ответит. |
| `{name}` is available outside the version range `{name2}` this plugin follows. | Версия `{name}` доступна вне диапазона `{name2}`, которому следует этот плагин. |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` переключается на новый сервер. Эта страница откроет его, как только он будет готов. |
| `{name}` isn’t compatible with this bb | Версия `{name}` несовместима с этим bb |
| `{name}` isn’t compatible with this bb. | Версия `{name}` несовместима с этим bb. |
| `{name}` screenshot `{n}` | `{name}`: снимок экрана `{n}` |
| `{name}` setup log copied | Лог установки `{name}` скопирован |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | `{name}` · импортировано cookies: `{n}` |
| `{name}` — Previous version and data restored. | `{name}` — предыдущая версия и данные восстановлены. |
| `{name}` — already installed | `{name}` — уже установлена |
| `{name}`'s GitHub avatar | Аватар `{name}` на GitHub |
| `{name}`'s avatar | Аватар `{name}` |
| `{name}`, automatically | `{name}`, автоматически |
| · subdirectory `{name}` | · подпапка `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} Проверка: «`{name}`» от `{name2}` за `{n}` мс. |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} Используется `{name}`. Проверка: «`{name2}`» от `{name3}` за `{n}` мс. |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} Ничего не готово, поэтому bb использует запасной вариант. Проверка не удалась: {message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} Плагин `{name}` не загружен. Проверка не удалась: {message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | Сервер перенесён с `{name}` на `{name2}`. Старые данные сервера остались на `{name}` и заблокированы, чтобы bb не запустил из них сервер. Оставь их как резервную копию или удали, когда новый сервер заработает. Чтобы удалить их, машина `{name}` должна быть в сети. |
| Plugin for `{name}` code blocks | Плагин для блоков кода `{name}` |
| Plugin for .`{name}` files | Плагин для файлов .`{name}` |
| Address and search bar (`{name}`) | Адресная строка и поиск (`{name}`) |
| Find in page (`{name}`) | Найти на странице (`{name}`) |
| The browser could not reach `{name}`. Start the server, then reload. | Браузеру не удалось подключиться к `{name}`. Запусти сервер и перезагрузи страницу. |
| Toggle sidebar (`{name}`) | Показать/скрыть боковую панель (`{name}`) |
| BB request timed out after `{n}` seconds. | **1, 21, 31:** Время ожидания запроса к bb истекло через `{n}` секунду.<br>**2, 3, 4:** Время ожидания запроса к bb истекло через `{n}` секунды.<br>**0, 5, 6, 0.5:** Время ожидания запроса к bb истекло через `{n}` секунд. |
| BB request timed out after `{n}` ms. | Время ожидания запроса к bb истекло через `{n}` мс. |
| Blocked by the "`{name}`" plugin: {message} | Заблокировано плагином «`{name}`»: {message} |
| {message} Disable that plugin to continue. | {message} Отключи этот плагин, чтобы продолжить. |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | Удалено неиспользуемых версий плагинов из кэша: `{n}`. |
| Freed `{n}` B | Освобождено `{n}` Б |
| Freed `{n}` KB | Освобождено `{n}` КБ |
| Freed `{n}` MB | Освобождено `{n}` МБ |
| Freed `{n}` GB | Освобождено `{n}` ГБ |
| Failed to open target: HTTP `{n}` | Не удалось открыть приложение: HTTP `{n}` |
| Request failed with status `{n}` | Запрос завершился ошибкой, статус `{n}` |
| The clipboard image request failed with `{n}` | Запрос изображения для буфера обмена завершился ошибкой `{n}` |
| Name must be `{n}` characters or fewer. | **1, 21, 31:** Название должно быть не длиннее `{n}` символа.<br>**2, 3, 4:** Название должно быть не длиннее `{n}` символов.<br>**0, 5, 6, 0.5:** Название должно быть не длиннее `{n}` символов. |
| `{name}` (`{n}`MB) is too large to upload over this connection | Файл `{name}` (`{n}` МБ) слишком большой для загрузки через это подключение |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | Файл `{name}` весит `{n}` МБ — больше лимита вложений в `{n2}` МБ |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | **1, 21, 31:** Применяется к `{n}` дочернему треду<br>**2, 3, 4:** Применяется к `{n}` дочерним тредам<br>**0, 5, 6, 0.5:** Применяется к `{n}` дочерним тредам |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | **1, 21, 31:** Обновление, когда ни один тред не будет выполняться в течение `{n}` минуты<br>**2, 3, 4:** Обновление, когда ни один тред не будет выполняться в течение `{n}` минут<br>**0, 5, 6, 0.5:** Обновление, когда ни один тред не будет выполняться в течение `{n}` минут |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | Обновление, когда ни один тред не будет выполняться в течение `{n}` мин (выполняется: `{n2}`) |
| `{n}` threads are running. Updating restarts bb and interrupts them. | **1, 21, 31:** Выполняется `{n}` тред. Обновление перезапустит bb и прервёт их.<br>**2, 3, 4:** Выполняются `{n}` треда. Обновление перезапустит bb и прервёт их.<br>**0, 5, 6, 0.5:** Выполняются `{n}` тредов. Обновление перезапустит bb и прервёт их. |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | **1, 21, 31:** Выполняется `{n}` тред. Обновление перезапустит bb, а треды продолжатся после обновления.<br>**2, 3, 4:** Выполняются `{n}` треда. Обновление перезапустит bb, а треды продолжатся после обновления.<br>**0, 5, 6, 0.5:** Выполняются `{n}` тредов. Обновление перезапустит bb, а треды продолжатся после обновления. |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | «`{name}`» (`{name2}`) больше не работает, поэтому bb показал заголовок «{label}». |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | «`{name}`» (`{name2}`) больше не работает, поэтому bb показал «{label}». |
| The `{name}` plugin's thread list stopped working. | Список тредов плагина `{name}` перестал работать. |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | Список тредов плагина `{name}` перестал работать; до перезагрузки показывается «{label}». |
| The `{name}` plugin's composer stopped working. | Поле ввода плагина `{name}` перестало работать. |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | Поле ввода плагина `{name}` перестало работать; до перезагрузки показывается «{label}». |
| Command exited with code `{n}` | Команда завершилась с кодом `{n}` |
| Command exited after signal `{name}` | Команда завершилась по сигналу `{name}` |
| Couldn't set up `{name}` on `{name2}`. | Не удалось настроить `{name}` на `{name2}`. |
| That folder no longer exists on `{name}`. | Этой папки больше нет на `{name}`. |
| Use an existing folder on `{name}` | Использовать существующую папку на `{name}` |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | На `{name}` ещё нет этого проекта. Выбери, как перенести его туда, — это делается один раз. |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | На `{name}` ещё нет этого проекта. Укажи папку проекта на `{name}` — это делается один раз. |
| Show threads under `{name}` | Показать треды «`{name}`» |
| Hide threads under `{name}` | Скрыть треды «`{name}`» |
| Needs update · daemon protocol `{n}` · server protocol 297 | Нужно обновление · протокол демона `{n}` · протокол сервера 297 |
| `{name}` has no model to use yet | У `{name}` пока нет модели для работы |
| `{name}` input control crashed. | Сбой элемента ввода `{name}`. |
| `{name}` needs its plugin's control | Для `{name}` нужен элемент управления его плагина |
| `{name}` needs its plugin's control. | Для `{name}` нужен элемент управления его плагина. |
| Choose at least `{n}` options. | **1, 21, 31:** Выбери хотя бы `{n}` вариант.<br>**2, 3, 4:** Выбери хотя бы `{n}` варианта.<br>**0, 5, 6, 0.5:** Выбери хотя бы `{n}` вариантов. |
| Choose at most `{n}` options. | **1, 21, 31:** Выбери не больше `{n}` варианта.<br>**2, 3, 4:** Выбери не больше `{n}` вариантов.<br>**0, 5, 6, 0.5:** Выбери не больше `{n}` вариантов. |
| Enter at least `{n}` characters. | **1, 21, 31:** Введи хотя бы `{n}` символ.<br>**2, 3, 4:** Введи хотя бы `{n}` символа.<br>**0, 5, 6, 0.5:** Введи хотя бы `{n}` символов. |
| Enter at most `{n}` characters. | **1, 21, 31:** Введи не больше `{n}` символа.<br>**2, 3, 4:** Введи не больше `{n}` символов.<br>**0, 5, 6, 0.5:** Введи не больше `{n}` символов. |
| Enter a value of at least `{n}`. | Введи значение не меньше `{n}`. |
| Enter a value of at most `{n}`. | Введи значение не больше `{n}`. |
| Source: `{n}` selected | Источник: выбрано `{n}` |
| `{n}` updates available | **1, 21, 31:** Есть `{n}` обновление<br>**2, 3, 4:** Есть `{n}` обновления<br>**0, 5, 6, 0.5:** Есть `{n}` обновлений |
| Enter a value of at least -`{n}`. | Введи значение не меньше -`{n}`. |
| Enter a value of at most -`{n}`. | Введи значение не больше -`{n}`. |
| Last used `{n}`m ago | Последнее использование: `{n}` мин назад |
| Last used `{n}`h ago | Последнее использование: `{n}` ч назад |
| Last used `{n}`d ago | Последнее использование: `{n}` дн. назад |
| Last moved `{n}`m ago | Последний перенос: `{n}` мин назад |
| Last moved `{n}`h ago | Последний перенос: `{n}` ч назад |
| Last moved `{n}`d ago | Последний перенос: `{n}` дн. назад |
| Last moved `{n}`m ago · `{n2}` moving | Последний перенос: `{n}` мин назад · переносится: `{n2}` |
| Last moved `{n}`h ago · `{n2}` moving | Последний перенос: `{n}` ч назад · переносится: `{n2}` |
| Last moved `{n}`d ago · `{n2}` moving | Последний перенос: `{n}` дн. назад · переносится: `{n2}` |
| scanned `{n}`m ago | просканировано `{n}` мин назад |
| scanned `{n}`h ago | просканировано `{n}` ч назад |
| scanned `{n}`d ago | просканировано `{n}` дн. назад |
| Offline · last seen `{n}`m ago | Не в сети · была в сети `{n}` мин назад |
| Offline · last seen `{n}`h ago | Не в сети · была в сети `{n}` ч назад |
| Offline · last seen `{n}`d ago | Не в сети · была в сети `{n}` дн. назад |
| Last moved just now · `{n}` moving | Последний перенос: только что · переносится: `{n}` |
| `{n}` KB | `{n}` КБ |
| `{n}` MB | `{n}` МБ |
| `{n}` GB | `{n}` ГБ |
| `{n}` TB | `{n}` ТБ |
| `{n}` B free | Свободно `{n}` Б |
| `{n}` KB free | Свободно `{n}` КБ |
| `{n}` MB free | Свободно `{n}` МБ |
| `{n}` GB free | Свободно `{n}` ГБ |
| `{n}` TB free | Свободно `{n}` ТБ |
| `{n}` B freed | Освобождено `{n}` Б |
| `{n}` KB freed | Освобождено `{n}` КБ |
| `{n}` MB freed | Освобождено `{n}` МБ |
| `{n}` GB freed | Освобождено `{n}` ГБ |
| `{n}` TB freed | Освобождено `{n}` ТБ |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | **1, 21, 31:** `{n}` Б в `{n2}` треде<br>**2, 3, 4:** `{n}` Б в `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` Б в `{n2}` тредах |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | **1, 21, 31:** `{n}` КБ в `{n2}` треде<br>**2, 3, 4:** `{n}` КБ в `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` КБ в `{n2}` тредах |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | **1, 21, 31:** `{n}` МБ в `{n2}` треде<br>**2, 3, 4:** `{n}` МБ в `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` МБ в `{n2}` тредах |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | **1, 21, 31:** `{n}` ГБ в `{n2}` треде<br>**2, 3, 4:** `{n}` ГБ в `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` ГБ в `{n2}` тредах |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | **1, 21, 31:** `{n}` ТБ в `{n2}` треде<br>**2, 3, 4:** `{n}` ТБ в `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` ТБ в `{n2}` тредах |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | **1, 21, 31:** `{n}` Б в `{n2}` экземпляре разработки<br>**2, 3, 4:** `{n}` Б в `{n2}` экземплярах разработки<br>**0, 5, 6, 0.5:** `{n}` Б в `{n2}` экземплярах разработки |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | **1, 21, 31:** `{n}` КБ в `{n2}` экземпляре разработки<br>**2, 3, 4:** `{n}` КБ в `{n2}` экземплярах разработки<br>**0, 5, 6, 0.5:** `{n}` КБ в `{n2}` экземплярах разработки |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | **1, 21, 31:** `{n}` МБ в `{n2}` экземпляре разработки<br>**2, 3, 4:** `{n}` МБ в `{n2}` экземплярах разработки<br>**0, 5, 6, 0.5:** `{n}` МБ в `{n2}` экземплярах разработки |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | **1, 21, 31:** `{n}` ГБ в `{n2}` экземпляре разработки<br>**2, 3, 4:** `{n}` ГБ в `{n2}` экземплярах разработки<br>**0, 5, 6, 0.5:** `{n}` ГБ в `{n2}` экземплярах разработки |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | **1, 21, 31:** `{n}` ТБ в `{n2}` экземпляре разработки<br>**2, 3, 4:** `{n}` ТБ в `{n2}` экземплярах разработки<br>**0, 5, 6, 0.5:** `{n}` ТБ в `{n2}` экземплярах разработки |
| Moved `{n}`m ago · `{n2}` B | Перенесён `{n}` мин назад · `{n2}` Б |
| Moved `{n}`h ago · `{n2}` B | Перенесён `{n}` ч назад · `{n2}` Б |
| Moved `{n}`d ago · `{n2}` B | Перенесён `{n}` дн. назад · `{n2}` Б |
| Moved just now · `{n}` B | Перенесён только что · `{n}` Б |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | Тредов: `{n}` · `{n2}` Б |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | Совпадений: `{n}` · `{n2}` Б |
| Moved `{n}`m ago · `{n2}` KB | Перенесён `{n}` мин назад · `{n2}` КБ |
| Moved `{n}`h ago · `{n2}` KB | Перенесён `{n}` ч назад · `{n2}` КБ |
| Moved `{n}`d ago · `{n2}` KB | Перенесён `{n}` дн. назад · `{n2}` КБ |
| Moved just now · `{n}` KB | Перенесён только что · `{n}` КБ |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | Тредов: `{n}` · `{n2}` КБ |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | Совпадений: `{n}` · `{n2}` КБ |
| Moved `{n}`m ago · `{n2}` MB | Перенесён `{n}` мин назад · `{n2}` МБ |
| Moved `{n}`h ago · `{n2}` MB | Перенесён `{n}` ч назад · `{n2}` МБ |
| Moved `{n}`d ago · `{n2}` MB | Перенесён `{n}` дн. назад · `{n2}` МБ |
| Moved just now · `{n}` MB | Перенесён только что · `{n}` МБ |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | Тредов: `{n}` · `{n2}` МБ |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | Совпадений: `{n}` · `{n2}` МБ |
| Moved `{n}`m ago · `{n2}` GB | Перенесён `{n}` мин назад · `{n2}` ГБ |
| Moved `{n}`h ago · `{n2}` GB | Перенесён `{n}` ч назад · `{n2}` ГБ |
| Moved `{n}`d ago · `{n2}` GB | Перенесён `{n}` дн. назад · `{n2}` ГБ |
| Moved just now · `{n}` GB | Перенесён только что · `{n}` ГБ |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | Тредов: `{n}` · `{n2}` ГБ |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | Совпадений: `{n}` · `{n2}` ГБ |
| Moved `{n}`m ago · `{n2}` TB | Перенесён `{n}` мин назад · `{n2}` ТБ |
| Moved `{n}`h ago · `{n2}` TB | Перенесён `{n}` ч назад · `{n2}` ТБ |
| Moved `{n}`d ago · `{n2}` TB | Перенесён `{n}` дн. назад · `{n2}` ТБ |
| Moved just now · `{n}` TB | Перенесён только что · `{n}` ТБ |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | Тредов: `{n}` · `{n2}` ТБ |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | Совпадений: `{n}` · `{n2}` ТБ |
| `{n}` day<br>`{n}` days | **1, 21, 31:** `{n}` день<br>**2, 3, 4:** `{n}` дня<br>**0, 5, 6, 0.5:** `{n}` дней |
| `{n}` week<br>`{n}` weeks | **1, 21, 31:** `{n}` неделя<br>**2, 3, 4:** `{n}` недели<br>**0, 5, 6, 0.5:** `{n}` недель |
| `{n}` year<br>`{n}` years | **1, 21, 31:** `{n}` год<br>**2, 3, 4:** `{n}` года<br>**0, 5, 6, 0.5:** `{n}` лет |
| `{n}` worktree<br>`{n}` worktrees | **1, 21, 31:** `{n}` рабочее дерево<br>**2, 3, 4:** `{n}` рабочих дерева<br>**0, 5, 6, 0.5:** `{n}` рабочих деревьев |
| `{n}` instance<br>`{n}` instances | **1, 21, 31:** `{n}` экземпляр<br>**2, 3, 4:** `{n}` экземпляра<br>**0, 5, 6, 0.5:** `{n}` экземпляров |
| `{n}` development instance<br>`{n}` development instances | **1, 21, 31:** `{n}` экземпляр разработки<br>**2, 3, 4:** `{n}` экземпляра разработки<br>**0, 5, 6, 0.5:** `{n}` экземпляров разработки |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | **1, 21, 31:** `{n}` незакоммиченное изменение<br>**2, 3, 4:** `{n}` незакоммиченных изменения<br>**0, 5, 6, 0.5:** `{n}` незакоммиченных изменений |
| `{n}` commit on no branch<br>`{n}` commits on no branch | **1, 21, 31:** `{n}` коммит вне веток<br>**2, 3, 4:** `{n}` коммита вне веток<br>**0, 5, 6, 0.5:** `{n}` коммитов вне веток |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | Незакоммиченных изменений: `{n}` · коммитов вне веток: `{n2}` |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | **1, 21, 31:** Удалить `{n}` рабочую копию<br>**2, 3, 4:** Удалить `{n}` рабочие копии<br>**0, 5, 6, 0.5:** Удалить `{n}` рабочих копий |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | **1, 21, 31:** Удалить `{n}` рабочее дерево<br>**2, 3, 4:** Удалить `{n}` рабочих дерева<br>**0, 5, 6, 0.5:** Удалить `{n}` рабочих деревьев |
| Remove all `{n}` | Удалить все (`{n}`) |
| Keep the `{n}` with changes | Оставить с изменениями (`{n}`) |
| `{n}` storage action completed<br>`{n}` storage actions completed | Выполнено действий с хранилищем: `{n}` |
| `{n}` instance deleted<br>`{n}` instances deleted | Удалено экземпляров: `{n}` |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | Удалено экземпляров: `{n}` · освобождено {label} |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | Последняя проверка: {label} · в архив: `{n}` · в холодное хранилище: `{n2}` · удалено: `{n3}` |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | Последняя проверка: {label} · в архив: `{n}` · в холодное хранилище: `{n2}` · удалено: `{n3}` · с ошибкой: `{n4}` |
| Nothing moved yet · `{n}` moving | Пока ничего не перенесено · переносится: `{n}` |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | Нельзя очистить: рабочая копия `{name}` принадлежит окружению, которое остаётся открытым. Сначала удали это окружение. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | Нельзя очистить: рабочую копию `{name}` ещё использует «`{name2}`». Сначала перенеси эту работу в архив или в другое место. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | **1, 21, 31:** Нельзя очистить: рабочую копию `{name}` ещё используют «`{name2}`» и ещё `{n}` тред. Сначала перенеси эту работу в архив или в другое место.<br>**2, 3, 4:** Нельзя очистить: рабочую копию `{name}` ещё используют «`{name2}`» и ещё `{n}` треда. Сначала перенеси эту работу в архив или в другое место.<br>**0, 5, 6, 0.5:** Нельзя очистить: рабочую копию `{name}` ещё используют «`{name2}`» и ещё `{n}` тредов. Сначала перенеси эту работу в архив или в другое место. |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | Очистить сохранённые файлы любого размера в тредах из архива (`{n}`). Закреплённые и выполняющиеся треды пропускаются. Переписка и загруженные вложения сохраняются. |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | Удалить файлы размером от 10 МБ в тредах из архива (`{n}`). Файлы меньше и история переписки сохранятся. Закреплённые треды пропускаются. Это нельзя отменить. |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | Удалить их базы данных, журналы и файлы тредов. Рабочие копии исходников сохранятся. Серверы разработки, работавшие при последнем сканировании, сначала будут остановлены (`{n}`). Это нельзя отменить. |
| Delete `{name}` from cold storage permanently | Удалить «`{name}`» из холодного хранилища навсегда |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | Удалить большие файлы (`{n}`, {label})? |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | Удалить {label} сохранённых файлов в тредах из архива (`{n}`) на этой машине. Переписка и загруженные вложения сохранятся. Закреплённые и выполняющиеся треды пропускаются. Это нельзя отменить. |
| Free up {label} from archived threads | Освободить {label} в тредах из архива |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | Сохранено, потому что в нём есть незакоммиченные изменения (`{n}`) |
| No threads in cold storage match “`{name}`”. | В холодном хранилище нет тредов по запросу «`{name}`». |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | Удалить оставшиеся рабочие копии (`{n}`, {label})? |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | Удалить экземпляры разработки (`{n}`, {label})? |
| Remove {label} of orphaned storage? | Удалить {label} осиротевших данных? |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | Удалить рабочие деревья (`{n}`, {label})? |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | Удалить рабочие деревья, не использовавшиеся дольше срока «{label}» (`{n}`, {label2})? |
| Remove “`{name}`” anyway ({label})? | Всё равно удалить «`{name}`» ({label})? |
| Stop and remove “`{name}`” ({label})? | Остановить и удалить «`{name}`» ({label})? |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | Экземпляры разработки в \~/.bb-dev, чьей рабочей копии исходников больше нет: `{n}`. Серверы, которые ещё работают из них, останавливаются перед удалением. |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | Файлов от 10 МБ: `{n}`, тредов из архива: `{n2}`. Файлы меньше и история переписки сохраняются. |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | Файлов от 10 МБ в хранилище тредов из архива: `{n}` (тредов: `{n2}`). При удалении файлы меньше, например отчёты, сохранятся, а история переписки не затрагивается. |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | В некоторых из них есть незакоммиченные изменения (`{n}`), они будут потеряны при удалении. Их ветки сохранятся. Это нельзя отменить. |
| · `{n}` with uncommitted changes | · с незакоммиченными изменениями: `{n}` |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | Вложение «`{name}`» будет удалено навсегда. Ссылки на него в описании задачи тоже будут удалены. Это нельзя отменить. |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | Тред «`{name}`» больше не будет указан в этой задаче. Сам тред не удаляется; привязать его снова можно командой bb tasks attach. |
| Delete folder “`{name}`”? | Удалить папку «`{name}`»? |
| Delete label “`{name}`”? | Удалить метку «`{name}`»? |
| Folder “`{name}`” was already deleted. | Папка «`{name}`» уже удалена. |
| Could not load the folder's contents: {message} | Не удалось загрузить содержимое папки: {message} |
| Sub-task of `{name}`-`{n}`… | Подзадача для `{name}`-`{n}`… |
| `{n}` agents | **1, 21, 31:** `{n}` агент<br>**2, 3, 4:** `{n}` агента<br>**0, 5, 6, 0.5:** `{n}` агентов |
| `{n}` agents working | **1, 21, 31:** `{n}` агент работает<br>**2, 3, 4:** `{n}` агента работают<br>**0, 5, 6, 0.5:** `{n}` агентов работают |
| `{n}` labels | **1, 21, 31:** `{n}` метка<br>**2, 3, 4:** `{n}` метки<br>**0, 5, 6, 0.5:** `{n}` меток |
| `{n}` open tasks | **1, 21, 31:** `{n}` открытая задача<br>**2, 3, 4:** `{n}` открытые задачи<br>**0, 5, 6, 0.5:** `{n}` открытых задач |
| Worktree · `{name}` · `{name2}` | Рабочее дерево · `{name}` · `{name2}` |
| Worktree · `{name}` · default | Рабочее дерево · `{name}` · по умолчанию |
| Worktree · default · `{name}` | Рабочее дерево · по умолчанию · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Пул-реквест #`{n}`: `{name}` (открыт) |
| Pull request #`{n}`: `{name}` (Draft) | Пул-реквест #`{n}`: `{name}` (черновик) |
| Pull request #`{n}`: `{name}` (Merged) | Пул-реквест #`{n}`: `{name}` (влит) |
| Pull request #`{n}`: `{name}` (Closed) | Пул-реквест #`{n}`: `{name}` (закрыт) |
| Over the 25 MB attachment limit (`{n}` MB) | Превышен лимит вложения в 25 МБ (`{n}` МБ) |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | Комментарий опубликован, но не удалось загрузить вложения: `{n}`. Повтори ниже. |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | Используется в задачах: `{n}`. При удалении метка будет с них снята. |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | **1, 21, 31:** `{n}` проект переместится на верхний уровень. Задачи не удаляются.<br>**2, 3, 4:** `{n}` проекта переместятся на верхний уровень. Задачи не удаляются.<br>**0, 5, 6, 0.5:** `{n}` проектов переместятся на верхний уровень. Задачи не удаляются. |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | **1, 21, 31:** `{n}` подпапка переместится на верхний уровень. Задачи не удаляются.<br>**2, 3, 4:** `{n}` подпапки переместятся на верхний уровень. Задачи не удаляются.<br>**0, 5, 6, 0.5:** `{n}` подпапок переместятся на верхний уровень. Задачи не удаляются. |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | На верхний уровень переместятся проекты (`{n}`) и подпапки (`{n2}`). Задачи не удаляются. |
| Could not create a note: {message} | Не удалось создать заметку: {message} |
| Could not delete `{name}`: {message} | Не удалось удалить `{name}`: {message} |
| Could not move `{name}`: {message} | Не удалось переместить `{name}`: {message} |
| Could not reorder files: {message} | Не удалось изменить порядок файлов: {message} |
| Could not save a copy: {message} | Не удалось сохранить копию: {message} |
| Moved `{name}`, but could not preserve its drop position: {message} | Перемещено: `{name}`. Не удалось сохранить место, куда его перетащили: {message} |
| Invalid vault path: `{name}` | Недопустимый путь в хранилище: `{name}` |
| Changes · `{n}` worktrees | **1, 21, 31:** Изменения · `{n}` рабочее дерево<br>**2, 3, 4:** Изменения · `{n}` рабочих дерева<br>**0, 5, 6, 0.5:** Изменения · `{n}` рабочих деревьев |
| All changes: `{n}` file<br>All changes: `{n}` files | **1, 21, 31:** Все изменения: `{n}` файл<br>**2, 3, 4:** Все изменения: `{n}` файла<br>**0, 5, 6, 0.5:** Все изменения: `{n}` файлов |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | Все изменения — файлов: `{n}`, +`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | **1, 21, 31:** Все изменения в рабочих деревьях (`{n}`): `{n2}` файл<br>**2, 3, 4:** Все изменения в рабочих деревьях (`{n}`): `{n2}` файла<br>**0, 5, 6, 0.5:** Все изменения в рабочих деревьях (`{n}`): `{n2}` файлов |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | Все изменения в рабочих деревьях (`{n}`) — файлов: `{n2}`, +`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | Изменённые файлы ({label}): `{n}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | Изменённые файлы ({label}): `{n}`, +`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | Изменённые файлы ({label}): `{n}`, приостановлено: `{n2}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | Изменённые файлы ({label}): `{n}`, +`{n2}` -`{n3}`, приостановлено: `{n4}` |
| Couldn't refresh: {message}. Showing the last known status. | Не удалось обновить: {message}. Показан последний известный статус. |
| No local changes relative to `{name}`. | Нет локальных изменений относительно `{name}`. |
| Show image preview for `{name}` | Показать превью изображения `{name}` |
| Show raw SVG diff for `{name}` | Показать исходный SVG-дифф `{name}` |
| `{n}` more file not shown<br>`{n}` more files not shown | **1, 21, 31:** Ещё `{n}` файл не показан<br>**2, 3, 4:** Ещё `{n}` файла не показаны<br>**0, 5, 6, 0.5:** Ещё `{n}` файлов не показаны |
| Open BB thread `{name}` | Открыть тред BB `{name}` |
| No open pull requests in `{name}`. | Нет открытых пул-реквестов в `{name}`. |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI не удалось связаться с GitHub. Проверь сеть или связку ключей; плагин повторит попытку сам. ({message}) |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI недоступен или не авторизован. Установи его с cli.github.com, выполни \`gh auth login\` и перезагрузи плагин. ({message}) |
| `{n}` pull request<br>`{n}` pull requests | **1, 21, 31:** `{n}` пул-реквест<br>**2, 3, 4:** `{n}` пул-реквеста<br>**0, 5, 6, 0.5:** `{n}` пул-реквестов |
| `{n}` failing | **1, 21, 31:** `{n}` с ошибкой<br>**2, 3, 4:** `{n}` с ошибками<br>**0, 5, 6, 0.5:** `{n}` с ошибками |
| `{n}` running | **1, 21, 31:** `{n}` выполняется<br>**2, 3, 4:** `{n}` выполняются<br>**0, 5, 6, 0.5:** `{n}` выполняются |
| `{n}` uploading | **1, 21, 31:** `{n}` загружается<br>**2, 3, 4:** `{n}` загружаются<br>**0, 5, 6, 0.5:** `{n}` загружаются |
| · `{n}` passed | · пройдено: `{n}` |
| · `{n}` passed, `{n2}` failed | · пройдено: `{n}`, не пройдено: `{n2}` |
| · `{n}` passed, `{n2}` pending | · пройдено: `{n}`, ожидают: `{n2}` |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · пройдено: `{n}`, не пройдено: `{n2}`, ожидают: `{n3}` |
| · `{n}` paused | · `{n}` приостановлено |
| Couldn't load automation: {message} | Не удалось загрузить автоматизацию: {message} |
| Failed to delete automation: {message} | Не удалось удалить автоматизацию: {message} |
| Failed to run automation: {message} | Не удалось запустить автоматизацию: {message} |
| Failed to update automation: {message} | Не удалось обновить автоматизацию: {message} |
| Failed to pause automation: {message} | Не удалось приостановить автоматизацию: {message} |
| Failed to resume automation: {message} | Не удалось возобновить автоматизацию: {message} |
| No automations match "`{name}`" | Нет автоматизаций, подходящих под «`{name}`» |
| No automations match "`{name}`" with these filters. | Нет автоматизаций, подходящих под «`{name}`» с этими фильтрами. |
| Working directory: \~`{name}` | Рабочая папка: \~`{name}` |
| Working directory: /`{name}` | Рабочая папка: /`{name}` |
| `{n}` env var<br>`{n}` env vars | **1, 21, 31:** `{n}` переменная окружения<br>**2, 3, 4:** `{n}` переменные окружения<br>**0, 5, 6, 0.5:** `{n}` переменных окружения |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | **1, 21, 31:** `{n}` переменная окружения: `{name}`<br>**2, 3, 4:** `{n}` переменные окружения: `{name}`<br>**0, 5, 6, 0.5:** `{n}` переменных окружения: `{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` из `{n3}` |
| Agents in `{name}`, and nowhere else. | Агенты в проекте «`{name}`» и больше нигде. |
| Imported `{n}`. | Импортировано: `{n}`. |
| `{n}` of `{n2}` tools. | **1, 21, 31:** `{n}` из `{n2}` инструмента.<br>**2, 3, 4:** `{n}` из `{n2}` инструментов.<br>**0, 5, 6, 0.5:** `{n}` из `{n2}` инструментов. |
| The sign-ins could not be read: {message} | Не удалось прочитать список входов: {message} |
| Threads that use this account switch to `{name}`. | Треды, которые используют этот аккаунт, переключатся на `{name}`. |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | Этот сервер запущен из треда на `{name}`. Включи, чтобы отправлять запросы Claude и Codex в его пул вместо аккаунтов ниже. |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | На `{name}` сейчас нет доступных аккаунтов, поэтому туда ничего не отправляется. Запросы используют собственные учётные данные каждого провайдера. |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Запросы Claude и Codex отправляются в пул на `{name}`. Пока это включено, аккаунты этого сервера не используются. |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Запросы Claude отправляются в пул на `{name}`. У Codex там нет аккаунтов, поэтому его запросы используют собственные учётные данные. |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Запросы Codex отправляются в пул на `{name}`. У Claude там нет аккаунтов, поэтому его запросы используют собственные учётные данные. |
| Image `{n}` | Образ `{n}` |
| Image `{n}` name | Имя образа `{n}` |
| Preset `{n}` name | Имя пресета `{n}` |
| Preset `{n}` CPU | CPU пресета `{n}` |
| Preset `{n}` memory MiB | Память пресета `{n}`, МиБ |
| Image `{n}` Dockerfile | Dockerfile образа `{n}` |
| Image `{n}` Modal image ID | ID образа Modal для образа `{n}` |
| Image `{n}` source | Источник образа `{n}` |
| Copy share URL for port `{n}` | Копировать URL общего порта `{n}` |
| Revoke all (`{n}`) shared ports on `{name}` | Отозвать все общие порты на `{name}` (`{n}`) |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | Твой аккаунт `{name}` достиг лимита устройств. Чтобы сопрячь этот телефон, отзови в панели управления устройство, которым больше не пользуешься. |
| · `{n}` viewing remotely | · удалённо смотрят: `{n}` |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | Хост `{name}` удалён. Чтобы убрать этот общий доступ, выполни \`bb connect unexpose `{n}` --host `{name}`\`. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Не удаётся открыть общий доступ к порту `{n}` с хоста «`{name}`» (`{name2}`): у этого хоста нет учётных данных машины bb connect. Подключи его через Connect в «Настройки \> Машины». |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Не удаётся открыть общий доступ к порту `{n}` с хоста «`{name}`» (`{name2}`): этот хост сейчас не подключён. Подключи хост к сети и попробуй снова. |
| Failed to send to main thread: {message} | Не удалось отправить в основной тред: {message} |
| Failed to start side chat: {message} | Не удалось запустить сайд-чат: {message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | Даёт bb приватный HTTPS-адрес `{name}`. Открыть его могут только устройства в твоём tailnet. |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | Дать этому треду собственное рабочее дерево `{name}` от ветки этого репозитория по умолчанию, названное как ветка треда, вместо общей папки |
| History unavailable: {message} | История недоступна: {message} |
| Starred `{n}`m ago | Добавлен в избранное `{n}` мин назад |
| Starred `{n}`h ago | Добавлен в избранное `{n}` ч назад |
| Starred `{n}`d ago | Добавлен в избранное `{n}` дн. назад |
| Used `{n}`m ago | Использован `{n}` мин назад |
| Used `{n}`h ago | Использован `{n}` ч назад |
| Used `{n}`d ago | Использован `{n}` дн. назад |
| PDF request failed with status `{n}`. | Запрос PDF не выполнен: статус `{n}`. |
| The registry could not be reached: {message} | Не удалось связаться с реестром: {message} |
| Showing a saved copy. The registry could not be reached: {message} | Показана сохранённая копия. Не удалось связаться с реестром: {message} |
| `{n}` tokens | **1, 21, 31:** `{n}` токен<br>**2, 3, 4:** `{n}` токена<br>**0, 5, 6, 0.5:** `{n}` токенов |
| `{n}` / `{n2}` tokens | **1, 21, 31:** `{n}` / `{n2}` токен<br>**2, 3, 4:** `{n}` / `{n2}` токена<br>**0, 5, 6, 0.5:** `{n}` / `{n2}` токенов |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | **1, 21, 31:** Ещё, Задачи: `{n}` открытая задача<br>**2, 3, 4:** Ещё, Задачи: `{n}` открытые задачи<br>**0, 5, 6, 0.5:** Ещё, Задачи: `{n}` открытых задач |
| Building the `{name}` Modal image (first launch)… | Сборка образа Modal «`{name}`» (первый запуск)… |
| Preparing the `{name}` Modal image… | Подготовка образа Modal «`{name}`»… |
| Using the `{name}` Modal image… | Используется образ Modal «`{name}`»… |
| Codex authorization failed (HTTP `{n}`). Start again. | Авторизация Codex не удалась (HTTP `{n}`). Начни заново. |
| Codex token exchange failed (HTTP `{n}`). Start again. | Обмен токеном Codex не удался (HTTP `{n}`). Начни заново. |
| Listening for OpenRouter OAuth callback on `{name}` | Ожидание обратного вызова OAuth от OpenRouter на `{name}` |
| An agent in this thread wants to use `{name}`. | Агент в этом треде хочет использовать `{name}`. |
| It goes to `{name}` only; the agent never sees it. | Значение уходит только на `{name}`; агент его не видит. |
| This directory belongs to environment `{name}`; reuse that environment instead. | Эта папка принадлежит окружению `{name}`; используй это окружение. |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | Для этого адреса включён Tailscale Funnel, поэтому bb доступен любому в интернете. Выключи его командой \`tailscale funnel --https=`{n}` off\`. |
| `{n}` checkouts couldn’t be removed. First error: {message} | Не удалось удалить рабочие копии (`{n}`). Первая ошибка: {message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | Используй формат «owner/repo» для каждой записи. Неверные: `{name}` |
| bb cloud answered HTTP `{n}` | bb cloud ответил HTTP `{n}` |
| Path does not exist: `{name}` | Путь не существует: `{name}` |
| Path is not a git repository: `{name}` | Путь не является git-репозиторием: `{name}` |
| Environment not found: `{name}` | Окружение не найдено: `{name}` |
| Folder path no longer exists: `{name}` | Путь к папке больше не существует: `{name}` |
| GitHub rate limit: retry after `{name}` | Лимит запросов GitHub: повтори после `{name}` |
| gh pr view timed out after `{n}`ms | gh pr view: время ожидания истекло через `{n}` мс |
| gh api graphql timed out after `{n}`ms | gh api graphql: время ожидания истекло через `{n}` мс |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes должно быть целым числом от 0 до `{n}`, а не `{name}`. |
| Kimi Code device token request failed with status `{n}` | Запрос токена устройства Kimi Code не удался, статус `{n}` |
| Kimi Code device token request failed (status `{n}`) | Запрос токена устройства Kimi Code не удался (статус `{n}`) |
| Meta device token request failed with status `{n}` | Запрос токена устройства Meta не удался, статус `{n}` |
| OpenAI Codex device auth failed with status `{n}` | Авторизация устройства OpenAI Codex не удалась, статус `{n}` |
| Its tools are named `{name}`\_\_\<tool\>. | Его инструменты называются `{name}`\_\_\<tool\>. |
| Now `{name}`. Its sign-in is forgotten. | Сейчас `{name}`. Вход будет забыт. |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | Проект `{name}`. Копируются только определения: без ключей, и ничего не запускается. |
| its stored header (`{name}`), its sign-in, its switches | его сохранённый заголовок (`{name}`), вход и переключатели |
| its stored headers (`{name}`), its sign-in, its switches | его сохранённые заголовки (`{name}`), вход и переключатели |
| its stored header (`{name}`), its switches | его сохранённый заголовок (`{name}`) и переключатели |
| its stored headers (`{name}`), its switches | его сохранённые заголовки (`{name}`) и переключатели |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | В пути адреса есть «`{name}`» — это похоже на учётные данные. Это значение сохранится и будет видно как часть адреса; ключу место в заголовке, который ты введёшь. |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | В адресе есть «`{name}`» — это похоже на учётные данные. Это значение сохранится и будет видно как часть адреса; ключу место в заголовке, который ты введёшь. |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: В пути адреса есть «`{name2}`» — это похоже на учётные данные. Это значение сохранится и будет видно как часть адреса; ключу место в заголовке, который ты введёшь. |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: В адресе есть «`{name2}`» — это похоже на учётные данные. Это значение сохранится и будет видно как часть адреса; ключу место в заголовке, который ты введёшь. |
| `{n}` keys, which you enter next | **1, 21, 31:** `{n}` ключ — введёшь их следующим шагом<br>**2, 3, 4:** `{n}` ключа — введёшь их следующим шагом<br>**0, 5, 6, 0.5:** `{n}` ключей — введёшь их следующим шагом |
| `{n}` new keys, which you enter next | **1, 21, 31:** `{n}` новый ключ — введёшь их следующим шагом<br>**2, 3, 4:** `{n}` новых ключа — введёшь их следующим шагом<br>**0, 5, 6, 0.5:** `{n}` новых ключей — введёшь их следующим шагом |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/ru/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | Предпросмотр CSV-файла «`{name}`» |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` не в сети. Показано последнее обновление. |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` не в сети. Расход обновится, когда машина снова подключится. |
| Open `{name}` | the link over a thread's row in the sidebar | Открыть тред «`{name}`» |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | Открыть тред «`{name}`» (неотправленный черновик) |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Новый тред в разделе «`{name}`» |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Действия с разделом «`{name}`» |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | Открыть машину «`{name}`» |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | Действия с машиной «`{name}`» |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | Сменить токен машины «`{name}`» |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Открыть настройки проекта «`{name}`» |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Действия с проектом «`{name}`» |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Переместить проект «`{name}`» |
| `{name}` actions | a folder's row on a project's settings page | Действия с папкой «`{name}`» |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | Действия с рабочей копией на машине «`{name}`» |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Действия с плагином «`{name}`» |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Включить плагин «`{name}`» |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Отключить плагин «`{name}`» |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Настройки плагина «`{name}`» |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Подробнее о плагине «`{name}`» |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | Машина: `{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готовые рабочие деревья проекта «`{name}`» |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готовые рабочие деревья проекта «`{name}`» на машине «`{name2}`» |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готовые рабочие деревья проекта «`{name}`»: рабочее дерево папки «`{name2}`» |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готовые рабочие деревья проекта «`{name}`» на машине «`{name2}`»: рабочее дерево папки «`{name3}`» |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Машина для расхода: `{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Расход `{name}` по всем аккаунтам |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Расход `{name2}` на `{name}` |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Переместить аккаунт «`{name}`» |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Открыть аккаунт «`{name}`» |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | Действия с аккаунтом «`{name}`» |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | Подробнее об аккаунте «`{name}`» |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | Удалить аккаунт «`{name}`»? |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Снова войти в аккаунт «`{name}`» |
| Open `{name}` | an MCP connection's row | Открыть MCP-подключение «`{name}`» |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Действия с навыком «`{name}`» |
| Enable `{name}` | an automation's row and the header of its page | Включить автоматизацию «`{name}`» |
| Disable `{name}` | an automation's row and the header of its page | Отключить автоматизацию «`{name}`» |
| Enable `{name}`. {label} | an automation's row and the header of its page | Включить автоматизацию «`{name}`». {label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | Отключить автоматизацию «`{name}`». {label} |
| `{name}` actions | an automation's row and the header of its page | Действия с автоматизацией «`{name}`» |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Подробнее о плагине «`{name}`» |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Подробнее о плагине «`{name}`» |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Установить плагин «`{name}`» |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Установить плагин «`{name}`» — {label} |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Плагин «`{name}`» установлен |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Плагин «`{name}`» установлен — {label} |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Отменить установку плагина «`{name}`» |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Установка плагина «`{name}`» отменяется |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Устанавливается плагин «`{name}`». Нажми, чтобы отменить. |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Установка плагина «`{name}`» отменяется |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Подробнее о навыке «`{name}`» |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Форкнуть «`{name}`» в новый навык bb |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Форкнуть «`{name}`» |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Переместить «`{name}`» |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Показать «`{name}`» на боковой панели |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Показать «`{name}`» в подвале |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Добавить «`{name}`» в подвал |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Убрать «`{name}`» из подвала |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` не установлен |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Нужно обновление `{name}` |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Установить `{name}` |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Обновить `{name}` |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Включить маркетплейс «`{name}`» |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Обновить маркетплейс «`{name}`» |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Убрать маркетплейс «`{name}`» |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Копировать путь навыка: `{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Открыть `{name}` в новой вкладке |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Читают: `{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Поставляется с `{name}` |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | от `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Не удалось загрузить `{name}`. |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Загрузка навыка «`{name}`» |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навык «`{name}`»: BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навык «`{name}`» общий для {label} |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навык «`{name}`» импортирован из {label} |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навык «`{name}`» входит в состав плагина «`{name2}`», его читают {label} |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навык «`{name}`» входит в состав плагина «`{name2}`» (плагин {label}) |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Отключить плагин «`{name}`» (ошибка, не запущен) |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Отключить плагин «`{name}`» (несовместим, не запущен) |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Отключить плагин «`{name}`» (отсутствует, не запущен) |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Включить плагин «`{name}`» |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Выключить плагин «`{name}`» |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Маркетплейс «`{name}`» добавлен |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Убрать маркетплейс «`{name}`»? |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Действия с вкладкой «`{name}`» |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Закрыть вкладку «`{name}`» |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | Свернуть «`{name}`» |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | От: `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` завершено |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` завершено с ошибкой |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` прервано |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` требует внимания |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` назначено тебе |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` назначение снято |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Доставлен результат `{name}` |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Продолжено в `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | через `{name}` с |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | через `{name}` мин |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | через `{name}` ч |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | через `{name}` дн. |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | попытка `{name}` |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | повтор: `{name}` |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | повтор: завтра, `{name}` |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | продолжение: `{name}` |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | продолжение: завтра, `{name}` |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | удерживает `{name}` · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | Ответ на вопрос «`{name}`» |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Открыть в `{name}` |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | Открыть в `{name}` |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Открыть с помощью `{name}` |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Переключиться на `{name}` |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | Машина «`{name}`» отключена |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Запуск: `{name}` |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Выполнено: `{name}` |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Резервная модель: `{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Переподключение... `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` был автоматически отклонён |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`»: нужно снова войти |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Агент не применил `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`: не удалось восстановить прошлую сессию, работа продолжится в новой сессии без истории агента. |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`: не показано модели |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Промпт заблокирован хуком UserPromptSubmit: `{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Не удалось выйти из режима плана: `{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Необработанное событие `{name}` |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер «`{name}`» неожиданно завершился с кодом `{name2}` |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер «`{name}`» неожиданно завершился по сигналу `{name2}` |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер «`{name}`» неожиданно завершился с неизвестным статусом |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер не начал ход после тайм-аута запроса: `{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер принял ход, но не начал его за `{name}` с. Запрос мог зависнуть; остановка треда прервёт его. |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-агент «`{name}`» неожиданно завершился |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-агент «`{name}`» неожиданно завершился (код `{name2}`) |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-агент «`{name}`» неожиданно завершился: `{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP-агент «`{name}`» неожиданно завершился (код `{name2}`): `{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | У модели «`{name}`» нет варианта рассуждения `{name2}`; запуск с уровнем по умолчанию. |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Уровень рассуждения «`{name}`» не поддерживается флагом запуска этого ACP-агента; запуск с уровнем по умолчанию. |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Не удалось прочитать `{name}`.mcp.json: `{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Файл `{name}`.mcp.json пропущен: `{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» из `{name2}` пропущен: имя зарезервировано bb |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» из `{name2}` пропущен: неподдерживаемая конфигурация |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» из `{name2}` пропущен: агент не заявляет поддержку MCP через http |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» из `{name2}` пропущен: агент не заявляет поддержку MCP через sse |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» из `{name2}` пропущен: переменная окружения `{name3}` не задана |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер не начал ход за `{name}` мин, поэтому bb его остановил. Отправь сообщение, чтобы попробовать снова. |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Сервер переносится на `{name}`, поэтому этот ход остановлен. Продолжи в новом ходе после переноса. |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Модель `{name}` недоступна |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Запуск завершился без ответа (`{name}`) |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Хранилище агента дало сбой и не открылось снова: `{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Хост остановился, пока модель отвечала, попытка `{name}` |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Хост остановился во время получения отложенного ответа, попытка `{name}` |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Генерация прервана один раз на этапе `{name}` |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Генерация прервана на этапе `{name2}`, прерываний подряд: `{name}` |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ответ модели завершился с причиной остановки `{name}` |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Результат Claude Code с ошибкой: `{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Повтор запроса к API Claude Code `{name}`/`{name2}` через `{name3}` мс: `{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Причина остановки: `{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Выполни codex mcp login `{name}` на машине, где работает этот тред, затем отправь сообщение. |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Переключено с `{name}` на `{name2}`. |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту значением `{name}`, потому что не смог показать вопрос: `{name2}`. |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту ошибкой, потому что не смог показать вопрос: `{name}`. |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту значением `{name}`, потому что перестал ждать твоего ответа: `{name2}`. |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту ошибкой, потому что перестал ждать твоего ответа: `{name}`. |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту значением `{name}`, потому что не смог прочитать полученный ответ. |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту значением `{name}`, потому что твой ответ не подошёл к вопросу: `{name2}`. |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb ответил агенту ошибкой, потому что твой ответ не подошёл к вопросу: `{name}`. |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент спросил, пока bb сжимал разговор |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | запрос был составлен неверно |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не поддерживает режим запроса «`{name}`» |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не может показать поле «`{name}`» |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb показывает не больше `{name}` вопросов, а в этой форме их `{name2}` |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | форму не удалось показать |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не смог прочитать запрос агента `{name}` |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у AskUserQuestion неверные входные данные |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у ExitPlanMode неверные входные данные |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | форма вопросов bb не поддерживает ввод секретов для Codex |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не смог прочитать запрос `{name}` |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ответ не был ни Accept, ни Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ответ на «`{name}`» не подходит для этого поля |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент не предложил варианта «Разрешить один раз» |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент не предложил варианта «Разрешить на сессию» |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент не предложил варианта «Отклонить» |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | диалогу подтверждения нужен ответ «Да» или «Нет» |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | диалогу выбора нужен текст |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | диалогу ввода нужен текст |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | диалогу редактора нужен текст |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | такого варианта нет в диалоге |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | в запросе одобрения команды нет самой команды |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | в запросе одобрения команды должно быть хотя бы одно доступное решение |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | в запросе одобрения команды нет решений, не зависящих от провайдера |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | в запросе одобрения нет решений, совместимых с запрошенным доступом |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у запроса выбора должен быть непустой список вариантов |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: заголовок интерфейса расширения не может быть пустым |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | чтобы принять форму, нужны значения запрошенных полей |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | при принятии URL значения формы не передаются |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | неподдерживаемый запрос можно только отклонить или отменить |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ответ содержит поля, которые не запрашивались |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | одобрение на сессию должно содержать выданный доступ |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | одобрение выдачи доступа должно содержать выданный доступ |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | нет ответа на вопрос «`{name}`» |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | неизвестный вариант «`{name}`» в ответе на вопрос «`{name2}`» |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ответ на вопрос «`{name}`» пустой |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Модели показывается не больше `{name}` изображений в одном сообщении. |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` не видит изображения. Модели сообщено, что изображение приложено. |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Размер: `{name}`; изображение может быть не больше `{name2}`. |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Размер: `{name}`; изображение может быть не больше `{name2}`. Модели о нём сообщено как о файле. |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb не смог прочитать вложение: `{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Каталог окружения изменён на `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. Агент не сможет использовать эту папку, пока она не появится. |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. Агент не сможет использовать эти папки, пока они не появятся. |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Нет активности провайдера в течение `{name}` с после `{name2}` |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется папка: `{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется ветка: `{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется ветка: `{name}` (`{name2}`) |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется готовое рабочее дерево на `{name}` (`{name2}`) |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется готовое рабочее дерево на последней полученной версии `{name}` (`{name2}`); оно может быть устаревшим |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Готовое рабочее дерево перенесено с `{name}` на `{name2}`; настройка запустится снова |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Готовое рабочее дерево папки `{name}` перенесено с `{name2}` на `{name3}`; его настройка запустится снова |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Пропущена папка `{name}`: она больше не входит в этот проект |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Получение `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Получено: `{name}` |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется последняя полученная версия `{name}` (`{name2}`); она может быть устаревшей |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Скопировано файлов из .worktreeinclude: `{name}` |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Рабочее дерево: `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Создана ветка `{name}` |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Сборка образа Modal «`{name}`» (первый запуск)… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Подготовка образа Modal «`{name}`»… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Используется образ Modal «`{name}`»… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ожидание создания ветки `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Всё готово к созданию ветки `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Создание ветки `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ожидание переключения на ветку `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Всё готово к переключению на ветку `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Переключение на ветку `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Выполнено переключение на ветку `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Уже на ветке `{name}` |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — открыт рядом |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — открыт рядом; {label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — есть тред, открытый рядом |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: в одном из окон лимита аккаунта использовано не меньше 80%. |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: в одном из окон лимита аккаунта использовано не меньше 95%. |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Читает на `{name}` |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Прочитано на `{name}` |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Установить плагин «`{name}`»? |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Установить плагин «`{name}`»? |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Установить «`{name}`» |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Установить `{name}` |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Текущая версия: `{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Дата сбоя: `{name}` |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Обновить до `{name}` |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | Сейчас используется `{name}`. |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}`: нужна настройка |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` нужно настроить. |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | Настроить на `{name}`… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | Машина «`{name}`» приостановлена |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Позади `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Конфликты с `{name}` |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | Следующий запуск: `{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Проверка `{name}`… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Импорт из `{name}`… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Импорт из `{name}` |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Отправка данных на `{name}` |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Запуск сервера на `{name}`… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Повторное подключение к `{name}`… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Открывается сервер по адресу `{name}`… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | Уже используется проектом «`{name}`». |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Блоки кода `{name}` |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Плагин `{name}`. `{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`: сбой |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | «`{name}`» больше не работает. |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Не удалось установить `{name}` |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Не удалось обновить `{name}` |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Лог установки `{name}` |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Журнал обновления `{name}` |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | Убрать вложение «`{name}`» |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Пул-реквест #`{name}`, {label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Пул-реквест `{name}`: {label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Рабочее дерево `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | конфликты с `{name}` |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | позади `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Родительская папка для «`{name}`» |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Переименовать папку «`{name}`» |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Удалить папку «`{name}`» |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Изменить метку «`{name}`» |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Удалить метку «`{name}`» |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Изменить пресет «`{name}`» |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Удалить пресет «`{name}`» |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Отвязать тред «`{name}`» |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Уведомить тред «`{name}`» |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Посмотреть «`{name}`» |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Повторить загрузку «`{name}`» |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Убрать вложение «`{name}`» |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` КБ |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` МБ |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Открыть задачу `{name}`: `{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Открыть `{name}` в «Задачах» |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | Действия с провайдером «`{name}`» |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Переопределить `{name}` |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Значение `{name}` |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Значение переменной `{name}` |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | Настроить на `{name}` |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Добавить `{name}` |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Копировать `{name}` |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | Настройки (`{name}`) |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Показать все: `{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}`: снимки экрана |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Обновить `{name}` до `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | Не удалось обновить: `{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | Далее: `{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | «`{name}`» (`{name2}`) больше не работает. |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | Не удалось обновиться до `{name}` |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Настрой `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Настрой `{name}`. |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Просмотрено: `{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Развернуть дифф `{name}` |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Свернуть дифф `{name}` |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Изменён · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Добавлен · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Удалён · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Переименован · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Скопирован · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Конфликт · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Неизвестно · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагин «`{name}`» не запущен |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагин «`{name}`» несовместим |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагин «`{name}`» не запущен: `{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагин «`{name}`» несовместим: `{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | В проекте «`{name}`» |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | Поиск: `{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | Открыть тред «`{name}`» — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | Очистить «`{name}`» |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` в этом треде |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}`: включено для агентов |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}`: нужно больше доступа |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Добавить `{name}`? |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Изменить `{name}`? |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Этот проект (`{name}`) |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Проект `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Передаётся в заголовке `{name}`. |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Передаются в заголовках `{name}`. |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Ключи для `{name}` |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Войти в ещё один аккаунт `{name}` |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Войти в `{name}` снова |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Добавить ключ API для `{name}` |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Использовать ключ API для `{name}` |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Действия с аккаунтом «`{name}`» |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Новый аккаунт `{name}` |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Ключ API `{name}` |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Имя аккаунта «`{name}`» |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | Использовать `{name}` |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | Отрисовка `{name}` |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | Запускает `{name}` |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Выбрать «`{name}`» |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Действия с «`{name}`» |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`, общих портов: `{name2}` |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Файлы .`{name}` |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторить обновление `{name}` на `{name2}` |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Обновить `{name}` до `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторить на `{name}` сейчас |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Снова проверить CLI на `{name}` |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторить неудавшиеся обновления на `{name}` |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторить обновление `{name}` до `{name2}` |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/ru/patterns.json`, the entries with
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
| `{n}`h | `{n}` ч |
| `{n}`d | `{n}` дн. |
| `{n}`m | `{n}` мин |
| `{n}`h `{n2}`m | `{n}` ч `{n2}` мин |
| `{n}`d `{n2}`h | `{n}` дн. `{n2}` ч |
| now | сейчас |
| `{n}`h · `{name}` | `{n}` ч · `{name}` |
| `{n}`d · `{name}` | `{n}` дн. · `{name}` |
| `{n}`d usage | Расход за `{n}` дн. |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`: `{label2}`. `{label3}` |

## The GitHub plugin's list: column "Updated"

The time in the column "Updated" of the GitHub plugin's list of issues and
pull requests (`dict/ru/patterns.json`, the entries with
`"place": "github-list-time"`). The column is 56 px wide, too narrow for
the general times above ("12h ago"), which would wrap to two lines; these
shorter forms hold in that column only, under its header "Updated". Every
other time keeps the general templates.

| English | Translation |
|---|---|
| `{n}`m ago | `{n}` мин |
| `{n}`h ago | `{n}` ч |
| `{n}`d ago | `{n}` дн. |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/ru/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | Новые | the divider above unread messages in a thread; elsewhere "New" is a file or a plugin |
| Default | in the settings section "Providers" | По умолчанию | the badge of the default provider in Settings → Providers; elsewhere "Default" is an option |
| Read | as the lead of a timeline row | Прочитано | the lead of a timeline row, a file the agent has read ("Read src/app.ts"); elsewhere "Read" is an action and keeps the general entry |
| open | next to the icon "ArrowUpRight" | открыть | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | открыт | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | черновик | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | влит | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | закрыт | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | открыта | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | закрыта | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | одобрено | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | одобрил | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | прокомментировал | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | ревью отклонено | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | статус — open, closed, merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | исполнитель или @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | кто открыл | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | есть метка | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | в репозитории | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | нет — assignee, label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | Открыта | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | Закрыта | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| Assignee | as the word of bb's markup "github-list-header" | Кому | the GitHub plugin: the uppercase column header of the list of issues and pull requests, a column 80 px wide at 11 px; the general «Исполнитель» is wider than the column and runs into the next header, "Status" (#240) |
| error | as the word of bb's markup "timeline-row-status" | ошибка | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | прервано | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | родительский тред | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| Active | as the word of bb's markup "account-active" | Активен | the Account Pooler's badge on each account selected for new conversations (one badge per account), after the plan's badge in the account's row and in its details dialog (#315), so one account; bb's general "Active" («Активные») names several things in bb's lists and filters (threads, automations, tasks) |
| API key | inside an element with aria-label "Model providers" | Ключ | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Model providers"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| API key | inside an element with aria-label "Signed in" | Ключ | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Signed in"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| elapsed | as the word of bb's markup "workflow-run-time" | с запуска | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | всего | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | От: | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Image | in the plugin "environment-modal-sandbox" | Образ | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) |
| Open | in the plugin "bb--github-pr-status" | Открыт | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | открыт | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | черновик | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | влит | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | закрыт | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| and try again. | next to "getbb.app rejected the new pairing." | и попробовать снова. | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164); the tail goes on from the link's infinitive, so the line reads whole. Alone the fragment stays English (an empty exact value) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | . Установи один из них, и любой агент, которым ты пользуешься в bb, сможет его запускать. | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| to see available devices. | next to "Check microphone access" | и увидеть доступные устройства. | Settings → Voice input, no microphone listed (bb 0.52, SettingsView \`va\`): the button "Check microphone access", " " and "to see available devices." (#469). A row cannot translate the button's text (#164); the tail goes on from the button's verb, so the line reads whole. Alone the tail stays English (an empty exact value) |
| Install | next to ", then join the bb beta to install the app on your iPhone." | Установи | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | , затем присоединись к бета-тестированию bb, чтобы установить приложение на iPhone. | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | Скачай новое приложение | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| and it signs in for you, or enter a code below. | next to "Get the latest app" | — оно само выполнит вход. Или введи код ниже. | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| global settings | next to "Managed in" | глобальных настройках | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| global settings | next to "Inherited from" | глобальных настроек | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Sign in | next to "your browser" | Войди | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| in | next to "your browser" | в | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| your browser | next to "in" | браузере | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| , then paste the code it shows you. | next to "your browser" | , затем вставь код, который там покажут. | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | Также используется: | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | . Какая команда сработает, зависит от контекста. | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | Сочетание уже используется: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | . Заменить на: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | Готового маршрута пока нет. Настрой его в разделе | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | Настройки → Машины | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | Выход здесь выполнен, но getbb.app не подтвердил, что отозвал доступ этого сервера ( | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ). Удали его в | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | панели управления | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/ru/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | Ожидание одобрения │ на запуск │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | Ожидание одобрения │ на использование │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | Ожидание разрешения │ на использование │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | Передача разрешения │ на использование │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | Ожидание одобрения на изменение │ файлов | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | Выведены │ файлы в `{name}` | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | Вывод │ файлов в `{name}` | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | **1, 21, 31:** Его │ `{n}` дочерний тред │ тоже будет удален.<br>**2, 3, 4:** Его │ `{n}` дочерних треда │ тоже будут удалены.<br>**0, 5, 6, 0.5:** Его │ `{n}` дочерних тредов │ тоже будут удалены. | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | **1, 21, 31:** Их │ `{n}` дочерний тред │ тоже будет удален.<br>**2, 3, 4:** Их │ `{n}` дочерних треда │ тоже будут удалены.<br>**0, 5, 6, 0.5:** Их │ `{n}` дочерних тредов │ тоже будут удалены. | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1, 21, 31:** Его │ `{n}` дочерний тред │ тоже будет перенесен в архив. Архивные треды остаются доступными, и их можно вернуть из архива.<br>**2, 3, 4:** Его │ `{n}` дочерних треда │ тоже будут перенесены в архив. Архивные треды остаются доступными, и их можно вернуть из архива.<br>**0, 5, 6, 0.5:** Его │ `{n}` дочерних тредов │ тоже будут перенесены в архив. Архивные треды остаются доступными, и их можно вернуть из архива. | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1, 21, 31:** Их │ `{n}` дочерний тред │ тоже будет перенесен в архив. Архивные треды остаются доступными, и их можно вернуть из архива.<br>**2, 3, 4:** Их │ `{n}` дочерних треда │ тоже будут перенесены в архив. Архивные треды остаются доступными, и их можно вернуть из архива.<br>**0, 5, 6, 0.5:** Их │ `{n}` дочерних тредов │ тоже будут перенесены в архив. Архивные треды остаются доступными, и их можно вернуть из архива. | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | **1, 21, 31:** Ожидание │ одобрения: `{n}` команда<br>**2, 3, 4:** Ожидание │ одобрения: `{n}` команды<br>**0, 5, 6, 0.5:** Ожидание │ одобрения: `{n}` команд | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | **1, 21, 31:** Ожидание │ одобрения: `{n}` изменение в файлах<br>**2, 3, 4:** Ожидание │ одобрения: `{n}` изменения в файлах<br>**0, 5, 6, 0.5:** Ожидание │ одобрения: `{n}` изменений в файлах | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | **1, 21, 31:** Ожидание │ одобрения: `{n}` инструмент<br>**2, 3, 4:** Ожидание │ одобрения: `{n}` инструмента<br>**0, 5, 6, 0.5:** Ожидание │ одобрения: `{n}` инструментов | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | Выполнен поиск │ «`{name}`» в `{name2}` | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | Выполнен поиск │ «`{name}`» | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | Выполнен поиск │ в `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | Выполнен поиск │ по файлам | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | Ищет │ «`{name}`» в `{name2}` | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | Ищет │ «`{name}`» | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | Ищет │ в `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | Ищет │ по файлам | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | **1, 21, 31:** Изучено: │ `{n}` файл<br>**2, 3, 4:** Изучено: │ `{n}` файла<br>**0, 5, 6, 0.5:** Изучено: │ `{n}` файлов | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | **1, 21, 31:** Изучено: │ `{n}` поиск<br>**2, 3, 4:** Изучено: │ `{n}` поиска<br>**0, 5, 6, 0.5:** Изучено: │ `{n}` поисков | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | **1, 21, 31:** Изучено: │ `{n}` список<br>**2, 3, 4:** Изучено: │ `{n}` списка<br>**0, 5, 6, 0.5:** Изучено: │ `{n}` списков | timeline: header of a finished group of file listings |
| Explored │ {list} | Изучено: │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | **1, 21, 31:** Изучает │ `{n}` файл<br>**2, 3, 4:** Изучает │ `{n}` файла<br>**0, 5, 6, 0.5:** Изучает │ `{n}` файлов | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | **1, 21, 31:** Изучает │ `{n}` поиск<br>**2, 3, 4:** Изучает │ `{n}` поиска<br>**0, 5, 6, 0.5:** Изучает │ `{n}` поисков | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | **1, 21, 31:** Изучает │ `{n}` список<br>**2, 3, 4:** Изучает │ `{n}` списка<br>**0, 5, 6, 0.5:** Изучает │ `{n}` списков | timeline: header of a running group of file listings |
| Exploring │ {list} | Изучает │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Ran │ `{n}` command<br>Ran │ `{n}` commands | Команды: │ `{n}` | timeline: header of a group of commands run (bb splits "Ran 2 commands" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` subagent<br>Ran │ `{n}` subagents | Субагенты: │ `{n}` | timeline: header of a group of subagents run (bb splits "Ran 2 subagents" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` tool<br>Ran │ `{n}` tools | Инструменты: │ `{n}` | timeline: header of a group of tools run (bb splits "Ran 2 tools" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` plugin step<br>Ran │ `{n}` plugin steps | Шаги плагина: │ `{n}` | timeline: header of a group of plugin steps run (bb splits "Ran 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | **1, 21, 31:** План обновлён │ `{n}` раз<br>**2, 3, 4:** План обновлён │ `{n}` раза<br>**0, 5, 6, 0.5:** План обновлён │ `{n}` раз | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | Обновление │ плана | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | Изучено в сети: │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | Изучает в сети: │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | Ожидание │ одобрения: {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | Отклонено: │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Deleted │ `{n}` file<br>Deleted │ `{n}` files | **1, 21, 31:** Удалено: │ `{n}` файл<br>**2, 3, 4:** Удалено: │ `{n}` файла<br>**0, 5, 6, 0.5:** Удалено: │ `{n}` файлов | timeline: header of a group of deleted files (bb splits "Deleted 2 files" at its first space); more concepts of the summary may follow the count (#263). The bare «Удалён» is a single file's row and agrees with no count. |
| Renamed │ `{n}` file<br>Renamed │ `{n}` files | **1, 21, 31:** Переименовано: │ `{n}` файл<br>**2, 3, 4:** Переименовано: │ `{n}` файла<br>**0, 5, 6, 0.5:** Переименовано: │ `{n}` файлов | timeline: header of a group of renamed files (bb splits "Renamed 2 files" at its first space); more concepts of the summary may follow the count (#263). The bare «Переименован» is a single file's row and agrees with no count. |
| Deleting │ `{n}` file<br>Deleting │ `{n}` files | **1, 21, 31:** Удаляет │ `{n}` файл<br>**2, 3, 4:** Удаляет │ `{n}` файла<br>**0, 5, 6, 0.5:** Удаляет │ `{n}` файлов | timeline: header of a group of files being deleted (bb splits "Deleting 2 files" at its first space); more concepts of the summary may follow the count (#263). As the one-node template «Удаляет {n} файл»; the bare «Удаляется» agrees with no count. |
| Renaming │ `{n}` file<br>Renaming │ `{n}` files | **1, 21, 31:** Переименовывает │ `{n}` файл<br>**2, 3, 4:** Переименовывает │ `{n}` файла<br>**0, 5, 6, 0.5:** Переименовывает │ `{n}` файлов | timeline: header of a group of files being renamed (bb splits "Renaming 2 files" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «Переименовывается» agrees with no count. |
| Generating │ `{n}` image<br>Generating │ `{n}` images | **1, 21, 31:** Генерирует │ `{n}` изображение<br>**2, 3, 4:** Генерирует │ `{n}` изображения<br>**0, 5, 6, 0.5:** Генерирует │ `{n}` изображений | timeline: header of a group of images being generated (bb splits "Generating 2 images" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare noun «Генерация» takes no count in the nominative. |
| Searched files │ for `{name}` in `{name2}` | Выполнен поиск │ «`{name}`» в `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | Выполнен поиск │ «`{name}`» | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | Ищет │ «`{name}`» в `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | Ищет │ «`{name}`» | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | Найдены файлы │ по шаблону «`{name}`» в `{name2}` | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | Найдены файлы │ по шаблону «`{name}`» | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | Ищет файлы │ по шаблону «`{name}`» в `{name2}` | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | Ищет файлы │ по шаблону «`{name}`» | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | Новая │ ветка | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| `{n}` thread │ selected<br>`{n}` threads │ selected | **1, 21, 31:** Выбрано: `{n}` тред │ ∅<br>**2, 3, 4:** Выбрано: `{n}` треда │ ∅<br>**0, 5, 6, 0.5:** Выбрано: `{n}` тредов │ ∅ | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | Открыть │ \[…\] │ и отбросить несохранённые изменения? | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | **1, 21, 31:** `{n}` │ требует исправления<br>**2, 3, 4:** `{n}` │ требуют исправления<br>**0, 5, 6, 0.5:** `{n}` │ требуют исправления | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | **1, 21, 31:** `{n}` │ тред<br>**2, 3, 4:** `{n}` │ треда<br>**0, 5, 6, 0.5:** `{n}` │ тредов | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | Это безвозвратно удалит базу данных, настройки и данные плагинов, оставшиеся на │ \[…\] │ после переноса сервера на │ \[…\] │ . Сервер на │ \[…\] │ это не затронет. | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ из │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | Отправлено в тред │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | Доставлен результат │ \[…\] │ ∅ | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | Ожидание одобрения │ на изменение │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ назначено │ родительскому треду | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ released from │ parent | \[…\] │ освобождено от │ родительского треда | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ transferred to │ parent | \[…\] │ передано │ родительскому треду | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | Показаны первые строки: │ \[…\] │ из │ \[…\] │ в файле. | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | Дифф слишком большой для показа ( │ \[…\] │ — число изменённых строк). | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | Показаны первые изменённые файлы: │ \[…\] │ — остальные изменения опущены. | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | Показаны первые элементы: │ \[…\] │ — в проекте их больше. | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | **1, 21, 31:** `{n}`+ файл │ · показано:<br>**2, 3, 4:** `{n}`+ файла │ · показано:<br>**0, 5, 6, 0.5:** `{n}`+ файлов │ · показано: | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | открыл задачу · обновлена │ `{n}` мин назад | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | открыл задачу · обновлена │ `{n}` ч назад | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | открыл задачу · обновлена │ `{n}` дн. назад | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | открыл пул-реквест · обновлён │ `{n}` мин назад | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | открыл пул-реквест · обновлён │ `{n}` ч назад | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | открыл пул-реквест · обновлён │ `{n}` дн. назад | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ пройдено | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ пройдено │ · не пройдено: `{n3}` | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | Активность · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | Изменённые файлы · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ файл | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | **1, 21, 31:** · │ `{n}` │ файл │ ∅<br>**2, 3, 4:** · │ `{n}` │ файла │ ∅<br>**0, 5, 6, 0.5:** · │ `{n}` │ файлов │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · с │ `{n}` │ % предпочитаются другие аккаунты | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · сброс через `{n}` ч `{n2}` мин │ · с │ `{n3}` │ % предпочитаются другие аккаунты | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · сброс через `{n}` мин │ · с │ `{n2}` │ % предпочитаются другие аккаунты | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · сброс: `{name}` │ · с │ `{n}` │ % предпочитаются другие аккаунты | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | использован │ только что | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | использован │ `{n}` мин назад | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | использован │ `{n}` ч назад | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | использован │ `{n}` дн. назад | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | Входит в состав │ плагина «`{name}`». | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | Входит в состав │ плагина «`{name}`», его читают `{name2}`. | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| Sign out of │ \[…\] | Выйти из │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | Снова выполнен вход в │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | Подключено: │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | Не удалось прочитать изменения в │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | Удалённый доступ использует твой аккаунт bb. После входа этот bb получит личный URL вида │ \[…\] │ \[…\] │ . Твой код и данные остаются на этой машине. | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | Доступ телефона можно отозвать в панели управления │ \[…\] │ . | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Хаб │ принимает запросы │ · │ \[…\] │ в работе · используют: │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Хаб │ не принимает запросы │ · │ \[…\] │ в работе · используют: │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | Хаб │ принимает запросы │ · │ \[…\] │ в работе · │ ни одна машина не использует | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | Хаб │ не принимает запросы │ · │ \[…\] │ в работе · │ ни одна машина не использует | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | Войти в │ \[…\] │ ∅ | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | Отправится │ сегодня в `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | Отправится │ завтра в `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | Отправится │ `{name}` в `{name2}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | Всегда показывать │ \[…\] │ с помощью | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | Агенты: `{n}` │ \[…\] │ `{n2}` │ ∅ | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | Агенты: `{n}`/`{n2}` · │ \[…\] │ с запуска | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | Агенты: `{n}`/`{n2}` · │ \[…\] │ всего | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | Агенты: `{n}`/`{n2}` · │ Не начато | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | Найдено рабочих деревьев: `{n}` │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | Выбрано экземпляров: `{n}` │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | **1, 21, 31:** Через │ `{n}` день<br>**2, 3, 4:** Через │ `{n}` дня<br>**0, 5, 6, 0.5:** Через │ `{n}` дней | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | **1, 21, 31:** Через │ `{n}` неделю<br>**2, 3, 4:** Через │ `{n}` недели<br>**0, 5, 6, 0.5:** Через │ `{n}` недель | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | **1, 21, 31:** Через │ `{n}` год<br>**2, 3, 4:** Через │ `{n}` года<br>**0, 5, 6, 0.5:** Через │ `{n}` лет | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | Рабочие копии, ожидающие удаления: `{n}` │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | Также связан с другими тредами: │ `{n}` | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | Папка будет создана │ в `{name}` │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | Папка будет создана │ в корне хранилища │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | `{n}` │ PR | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | **1, 21, 31:** `{n}` │ PR │ · │ `{n2}` │ с ошибкой<br>**2, 3, 4, 0, 5, 6, 0.5:** `{n}` │ PR │ · │ `{n2}` │ с ошибками | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | Отозвать все ( │ \[…\] │ ) | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | с │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | Недоступно — │ неизвестная причина | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | Недоступно — │ URL общего порта ещё не получен. | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | Недоступно — │ Хост `{name}` удалён. Чтобы убрать этот общий доступ, выполни \`bb connect unexpose `{n}` --host `{name2}`\`. | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Недоступно — │ Не удаётся открыть общий доступ к порту `{n}` с хоста «`{name}`» (`{name2}`): у этого хоста нет учётных данных машины bb connect. Подключи его через Connect в «Настройки \> Машины». | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Недоступно — │ Не удаётся открыть общий доступ к порту `{n}` с хоста «`{name}`» (`{name2}`): этот хост сейчас не подключён. Подключи хост к сети и попробуй снова. | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | Недоступно — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | **1, 21, 31:** `{n}` │ плагин ·<br>**2, 3, 4:** `{n}` │ плагина ·<br>**0, 5, 6, 0.5:** `{n}` │ плагинов · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | **1, 21, 31:** `{n}` │ плагин · │ Обновлено `{name}`<br>**2, 3, 4:** `{n}` │ плагина · │ Обновлено `{name}`<br>**0, 5, 6, 0.5:** `{n}` │ плагинов · │ Обновлено `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | Открыть ссылку │ \[…\] │ в приложении? | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | Всегда разрешать ссылки │ \[…\] │ для этого сайта BB на этом устройстве | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ управляет | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | Автоматизация браузера │ управляет | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | Твои треды, настройки и данные плагинов переедут на │ \[…\] │ . Когда перенос завершится, все машины и приложения переключатся, а текущая машина сервера продолжит работать как обычная машина. | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | После переноса машины и приложения будут обращаться к серверу на │ \[…\] │ по этому адресу. | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ . bb переименует папку в резервную рядом с ней и никогда не станет её объединять. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| `{n}` B │ . bb renames it to a backup folder next to it and never merges it. | `{n}` B │ . bb переименует папку в резервную рядом с ней и никогда не станет её объединять. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} B") (#474) |
| `{n}` KB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` КБ │ . bb переименует папку в резервную рядом с ней и никогда не станет её объединять. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} KB") (#474) |
| `{n}` MB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` МБ │ . bb переименует папку в резервную рядом с ней и никогда не станет её объединять. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} MB") (#474) |
| `{n}` GB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` ГБ │ . bb переименует папку в резервную рядом с ней и никогда не станет её объединять. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} GB") (#474) |
| `{n}` TB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` ТБ │ . bb переименует папку в резервную рядом с ней и никогда не станет её объединять. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} TB") (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | На машине сервера выполни │ \[…\] │ , или открой «Настройки → Устройства» на устройстве, где уже выполнен вход, затем введи код. | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | Передаётся на другие машины через │ \[…\] │ . Основная машина использует свою локальную аутентификацию Git. | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ от bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | Также из CLI: │ \[…\] │ и │ \[…\] │ . | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | HTTPS-адрес манифеста, │ \[…\] │ , или │ \[…\] │ на машине сервера bb. | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | Источник: │ \[…\] │ , сторонний маркетплейс, который BB не проверяет. | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | Источник: │ \[…\] │ . BB не проверяет его плагины. | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb не удалось активировать │ \[…\] │ . Восстановлена версия │ \[…\] │ и её данные. | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | Обновить │ \[…\] │ до версии │ \[…\] │ ? | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | Продолжай использовать │ \[…\] │ и проверь снова, когда появится совместимая версия плагина. | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | Открывает в просмотрщике из плагина файлы │ \[…\] │ и файлы с именами │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | С │ \[…\] │ на │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | **1, 21, 31:** \[…\] │ / │ `{n}` │ токен<br>**2, 3, 4:** \[…\] │ / │ `{n}` │ токена<br>**0, 5, 6, 0.5:** \[…\] │ / │ `{n}` │ токенов | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ токенов | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ токенов | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ токенов | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | Форма плагина упала. Чтобы продолжить, нажми │ «Отмена». │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | Форма плагина упала. Чтобы продолжить, нажми │ «Остановить ход». │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | Форма плагина недоступна. Чтобы продолжить, нажми │ «Отмена». │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | Форма плагина недоступна. Чтобы продолжить, нажми │ «Остановить ход». │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | Просмотри файлы на │ \[…\] │ , чтобы указать уже существующую рабочую копию. | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | Клонирование на │ \[…\] │ … Это может занять некоторое время. | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | Настроить │ \[…\] │ на │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | была в сети │ только что | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | была в сети │ `{n}` мин назад | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | была в сети │ `{n}` ч назад | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | была в сети │ вчера | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | была в сети │ `{n}` дн. назад | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | была в сети │ `{n}` нед. назад | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | была в сети │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | `{n}` │ -секундный тайм-аут | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | Ещё `{n}` │ аргумент │ ∅ │ не показан | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | **1, 21, 31:** Ещё `{n}` │ аргумент │ ∅ │ не показан<br>**2, 3, 4:** Ещё `{n}` │ аргумента │ ∅ │ не показаны<br>**0, 5, 6, 0.5:** Ещё `{n}` │ аргументов │ ∅ │ не показаны | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | Включи │ веб-уведомления │ выше, чтобы получать обновления. | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | Включи │ уведомления на ПК │ выше, чтобы получать обновления. | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | Место на диске: │ \[…\] │ свободно из │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` B | Место на диске: │ `{n}` B │ свободно из │ `{n2}` B | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` KB | Место на диске: │ `{n}` B │ свободно из │ `{n2}` КБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` MB | Место на диске: │ `{n}` B │ свободно из │ `{n2}` МБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` GB | Место на диске: │ `{n}` B │ свободно из │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` TB | Место на диске: │ `{n}` B │ свободно из │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` KB | Место на диске: │ `{n}` КБ │ свободно из │ `{n2}` КБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` MB | Место на диске: │ `{n}` КБ │ свободно из │ `{n2}` МБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` GB | Место на диске: │ `{n}` КБ │ свободно из │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` TB | Место на диске: │ `{n}` КБ │ свободно из │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` MB | Место на диске: │ `{n}` МБ │ свободно из │ `{n2}` МБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` GB | Место на диске: │ `{n}` МБ │ свободно из │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` TB | Место на диске: │ `{n}` МБ │ свободно из │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` GB │ free of │ `{n2}` GB | Место на диске: │ `{n}` ГБ │ свободно из │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` GB │ free of │ `{n2}` TB | Место на диске: │ `{n}` ГБ │ свободно из │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` TB │ free of │ `{n2}` TB | Место на диске: │ `{n}` ТБ │ свободно из │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Active │ agents working now | Активные │ агенты, которые сейчас работают | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | **1, 21, 31:** Треды агентов │ `{n}` │ работает сейчас<br>**2, 3, 4:** Треды агентов │ `{n}` │ работают сейчас<br>**0, 5, 6, 0.5:** Треды агентов │ `{n}` │ работают сейчас | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | Задача │ \[…\] │ не найдена. | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | Задача │ \[…\] │ создана, но │ `{n}` │ вложение │ не удалось загрузить. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | **1, 21, 31:** Задача │ \[…\] │ создана, но │ `{n}` │ вложение │ ∅ │ не удалось загрузить.<br>**2, 3, 4:** Задача │ \[…\] │ создана, но │ `{n}` │ вложения │ ∅ │ не удалось загрузить.<br>**0, 5, 6, 0.5:** Задача │ \[…\] │ создана, но │ `{n}` │ вложений │ ∅ │ не удалось загрузить. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | Войди в │ \[…\] │ в терминале. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | Войди в │ \[…\] │ в терминале ниже. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | Войди │ на │ \[…\] │ , затем вставь код, который там покажут. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | Войди │ на │ \[…\] │ . | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | Введи этот код │ на │ \[…\] │ . | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | Открывает в просмотрщике из плагина │ файлы с именами │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | Управление │ метки, пресеты, папки | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | MCP в │ этом проекте | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | Ветка-источник: │ по умолчанию | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | Использовать повторно: │ по умолчанию | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Версия `{name}` несовместима с этим bb. Версия │ \[…\] │ остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина. | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Требуется bb `{name}`, запущен bb `{name2}`. Версия │ \[…\] │ остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Требуется SDK плагинов bb `{name}`, запущен SDK `{name2}`. Версия │ \[…\] │ остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Указан недопустимый диапазон engines.bb "`{name}`". Версия │ \[…\] │ остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Указан недопустимый диапазон engines.bbPluginSdk "`{name}`". Версия │ \[…\] │ остаётся установленной. Продолжай использовать её и проверь снова, когда появится совместимая версия плагина. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

## Window titles

The title of bb's window or browser tab (`dict/ru/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | Настройки | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | Общие · Настройки | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | Общие · Настройки | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | Провайдеры · Настройки | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | ИИ-сервисы · Настройки | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | Внешний вид · Настройки | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | Клавиатура · Настройки | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | Браузер · Настройки | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | Файлы · Настройки | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | Проекты · Настройки | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | Машины · Настройки | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | Мобильное · Настройки | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | Устройства · Настройки | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | Переменные окружения · Настройки | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | Обновления · Настройки | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | Установленные плагины · Настройки | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | Маркетплейсы плагинов · Настройки | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | Эксперименты · Настройки | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | Помощь и сообщество · Настройки | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | Архив тредов · Настройки | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · Настройки | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · Настройки | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · Настройки | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · Настройки | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | Обзор · Плагины | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Установленные · Плагины | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Создать плагин · Плагины | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | {label} · Плагины | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | {label} · Плагины | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · Плагины | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | Обзор · Навыки | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Обзор · Навыки | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Мои навыки · Навыки | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · Навыки | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · Навыки | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | Обзор · Навыки | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | Обзор · Навыки | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | Мои навыки · Навыки | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · Навыки | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · Навыки | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | Установленные · Автоматизации | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Обзор · Автоматизации | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Автоматизации | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Автоматизации | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Хранилище и сроки хранения | the panel of the experimental Storage \& retention plugin |
