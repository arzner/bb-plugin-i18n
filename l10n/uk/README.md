<!-- GENERATED FILE, do not edit by hand. Source: dict/uk/, build: npm run dict -->

# uk review sheet

Every string of the uk dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/uk/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/uk/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 5237 |
| kept in English on purpose | 68 |
| same as English | 0 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 862 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| short times of the GitHub plugin's list | 3 |
| context-dependent translations | 59 |
| sentences translated as one unit | 214 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Copy dev data path |
| [2](strings-02.md) | Copy directory | Header |
| [3](strings-03.md) | Headers | Open in |
| [4](strings-04.md) | Open in browser | Select the next higher supported reasoni… |
| [5](strings-05.md) | Select the next lower supported reasonin… | Update retry failed |
| [6](strings-06.md) | Update the bb app | ⚡ agent |

## Templates

Labels that bb builds with a number or a name (`dict/uk/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. Lines of the translation are its plural forms
(one, few, many, other in uk), each led by
examples of the numbers it is used for.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | **1, 21, 31:** `{n}` проєкт<br>**2, 3, 4:** `{n}` проєкти<br>**0, 5, 6:** `{n}` проєктів<br>**0.5:** `{n}` проєкту |
| `{n}` machine<br>`{n}` machines | **1, 21, 31:** `{n}` машина<br>**2, 3, 4:** `{n}` машини<br>**0, 5, 6:** `{n}` машин<br>**0.5:** `{n}` машини |
| `{n}` thread<br>`{n}` threads | **1, 21, 31:** `{n}` тред<br>**2, 3, 4:** `{n}` треди<br>**0, 5, 6:** `{n}` тредів<br>**0.5:** `{n}` треду |
| On `{name}` | На `{name}` |
| Import `{n}` project<br>Import `{n}` projects | **1, 21, 31:** Імпортувати `{n}` проєкт<br>**2, 3, 4:** Імпортувати `{n}` проєкти<br>**0, 5, 6:** Імпортувати `{n}` проєктів<br>**0.5:** Імпортувати `{n}` проєкту |
| `{n}` machines need attention | Машин, що потребують уваги: `{n}` |
| `{n}` machines are offline | Машин не в мережі: `{n}` |
| Installed on `{n}` machines | Встановлено на машинах: `{n}` |
| Installed on `{n}` of `{n2}` machines | **1, 21, 31:** Встановлено на `{n}` з `{n2}` машини<br>**2, 3, 4:** Встановлено на `{n}` з `{n2}` машин<br>**0, 5, 6:** Встановлено на `{n}` з `{n2}` машин<br>**0.5:** Встановлено на `{n}` з `{n2}` машини |
| Update all `{n}` machines now | Оновити всі машини зараз (`{n}`) |
| Update all `{n}` plugin<br>Update all `{n}` plugins | Оновити всі плагіни (`{n}`) |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | Не запущено плагінів: `{n}` |
| `{n}` thread running<br>`{n}` threads running | **1, 21, 31:** Виконується `{n}` тред<br>**2, 3, 4:** Виконуються `{n}` треди<br>**0, 5, 6:** Виконуються `{n}` тредів<br>**0.5:** Виконується `{n}` треду |
| Updates when all threads are idle (`{n}` running) | Оновлення, коли всі треди простоюватимуть (виконується: `{n}`) |
| Archive `{n}` threads? | Архівувати треди (`{n}`)? |
| Delete `{n}` threads? | Видалити треди (`{n}`)? |
| Delete `{n}` thread<br>Delete `{n}` threads | Видалити треди (`{n}`) |
| Archive `{n}` thread<br>Archive `{n}` threads | Архівувати треди (`{n}`) |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | Розархівувати треди (`{n}`) |
| Mention `{n}` threads | Згадати треди (`{n}`) |
| `{n}` threads updated | Оновлено тредів: `{n}` |
| Show `{n}` more | Показати ще `{n}` |
| `{n}` more | Ще `{n}` |
| Step `{n}` of `{n2}` | Крок `{n}` з `{n2}` |
| Context window `{n}`% used | Вікно контексту заповнено на `{n}`% |
| Updated bb to `{name}` | bb оновлено до `{name}` |
| `{n}` file<br>`{n}` files | **1, 21, 31:** `{n}` файл<br>**2, 3, 4:** `{n}` файли<br>**0, 5, 6:** `{n}` файлів<br>**0.5:** `{n}` файлу |
| `{n}` tool<br>`{n}` tools | **1, 21, 31:** `{n}` інструмент<br>**2, 3, 4:** `{n}` інструменти<br>**0, 5, 6:** `{n}` інструментів<br>**0.5:** `{n}` інструмента |
| `{n}` command<br>`{n}` commands | **1, 21, 31:** `{n}` команда<br>**2, 3, 4:** `{n}` команди<br>**0, 5, 6:** `{n}` команд<br>**0.5:** `{n}` команди |
| `{n}` search<br>`{n}` searches | **1, 21, 31:** `{n}` пошук<br>**2, 3, 4:** `{n}` пошуки<br>**0, 5, 6:** `{n}` пошуків<br>**0.5:** `{n}` пошуку |
| `{n}` image<br>`{n}` images | **1, 21, 31:** `{n}` зображення<br>**2, 3, 4:** `{n}` зображення<br>**0, 5, 6:** `{n}` зображень<br>**0.5:** `{n}` зображення |
| `{n}` subagent<br>`{n}` subagents | **1, 21, 31:** `{n}` субагент<br>**2, 3, 4:** `{n}` субагенти<br>**0, 5, 6:** `{n}` субагентів<br>**0.5:** `{n}` субагента |
| `{n}` web page<br>`{n}` web pages | **1, 21, 31:** `{n}` вебсторінка<br>**2, 3, 4:** `{n}` вебсторінки<br>**0, 5, 6:** `{n}` вебсторінок<br>**0.5:** `{n}` вебсторінки |
| `{n}`m ago<br>`{n}` min ago | `{n}` хв тому |
| `{n}`h ago | `{n}` год тому |
| `{n}`d ago | `{n}` дн. тому |
| `{n}`w ago | `{n}` тиж. тому |
| `{n}` warm worktree<br>`{n}` warm worktrees | **1, 21, 31:** `{n}` готове робоче дерево<br>**2, 3, 4:** `{n}` готові робочі дерева<br>**0, 5, 6:** `{n}` готових робочих дерев<br>**0.5:** `{n}` готового робочого дерева |
| Update `{n}` CLIs and plugins | Оновити CLI й плагіни (`{n}`) |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | Оновити CLI агентів (`{n}`) |
| Update `{n}` plugin<br>Update `{n}` plugins | Оновити плагіни (`{n}`) |
| Restart into bb `{name}` now | Перезапустити bb `{name}` зараз |
| ::`{name}` directives | Директиви ::`{name}` |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | Використати типову гілку репозиторію. Готових робочих дерев: `{n}`, тож тред запуститься одразу. |
| Open workspace in `{name}` | Відкрити робочий простір у `{name}` |
| Allow network connection to `{name}`? | Дозволити мережеве підключення до `{name}`? |
| Tool: `{name}` | Інструмент: `{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | **1, 21, 31:** Дозвіл: читання `{n}` шляху<br>**2, 3, 4:** Дозвіл: читання `{n}` шляхів<br>**0, 5, 6:** Дозвіл: читання `{n}` шляхів<br>**0.5:** Дозвіл: читання `{n}` шляху |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | **1, 21, 31:** Дозвіл: запис `{n}` шляху<br>**2, 3, 4:** Дозвіл: запис `{n}` шляхів<br>**0, 5, 6:** Дозвіл: запис `{n}` шляхів<br>**0.5:** Дозвіл: запис `{n}` шляху |
| Item: `{name}` | Елемент: `{name}` |
| Command: `{name}` | Команда: `{name}` |
| Action: `{name}` | Дія: `{name}` |
| Write root: `{name}` | Корінь запису: `{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | **1, 21, 31:** Дозвіл на сеанс: читання `{n}` шляху<br>**2, 3, 4:** Дозвіл на сеанс: читання `{n}` шляхів<br>**0, 5, 6:** Дозвіл на сеанс: читання `{n}` шляхів<br>**0.5:** Дозвіл на сеанс: читання `{n}` шляху |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | **1, 21, 31:** Дозвіл на сеанс: запис `{n}` шляху<br>**2, 3, 4:** Дозвіл на сеанс: запис `{n}` шляхів<br>**0, 5, 6:** Дозвіл на сеанс: запис `{n}` шляхів<br>**0.5:** Дозвіл на сеанс: запис `{n}` шляху |
| Today, `{n}`:`{n2}` | Сьогодні, `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | Сьогодні, `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | Сьогодні, `{n}`:`{n2}` PM |
| Explored `{n}` file<br>Explored `{n}` files | **1, 21, 31:** Вивчено: `{n}` файл<br>**2, 3, 4:** Вивчено: `{n}` файли<br>**0, 5, 6:** Вивчено: `{n}` файлів<br>**0.5:** Вивчено: `{n}` файлу |
| Explored `{n}` search<br>Explored `{n}` searches | **1, 21, 31:** Вивчено: `{n}` пошук<br>**2, 3, 4:** Вивчено: `{n}` пошуки<br>**0, 5, 6:** Вивчено: `{n}` пошуків<br>**0.5:** Вивчено: `{n}` пошуку |
| Explored `{n}` list<br>Explored `{n}` lists | **1, 21, 31:** Вивчено: `{n}` список<br>**2, 3, 4:** Вивчено: `{n}` списки<br>**0, 5, 6:** Вивчено: `{n}` списків<br>**0.5:** Вивчено: `{n}` списку |
| Exploring `{n}` file<br>Exploring `{n}` files | **1, 21, 31:** Вивчає `{n}` файл<br>**2, 3, 4:** Вивчає `{n}` файли<br>**0, 5, 6:** Вивчає `{n}` файлів<br>**0.5:** Вивчає `{n}` файлу |
| Exploring `{n}` search<br>Exploring `{n}` searches | **1, 21, 31:** Вивчає `{n}` пошук<br>**2, 3, 4:** Вивчає `{n}` пошуки<br>**0, 5, 6:** Вивчає `{n}` пошуків<br>**0.5:** Вивчає `{n}` пошуку |
| Exploring `{n}` list<br>Exploring `{n}` lists | **1, 21, 31:** Вивчає `{n}` список<br>**2, 3, 4:** Вивчає `{n}` списки<br>**0, 5, 6:** Вивчає `{n}` списків<br>**0.5:** Вивчає `{n}` списку |
| Reply to `{n}` thread<br>Reply to `{n}` threads | Відповісти в треди (`{n}`) |
| Sent to `{n}` thread<br>Sent to `{n}` threads | Надіслано в треди: `{n}` |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | Не вдалося надіслати в треди: `{n}` |
| Write a follow-up for all `{n}` threads | Напиши уточнення для всіх тредів (`{n}`) |
| Running `{n}` background script<br>Running `{n}` background scripts | Виконуються фонові скрипти: `{n}` |
| Running `{n}` background agent<br>Running `{n}` background agents | Виконуються фонові агенти: `{n}` |
| Running `{n}` background command<br>Running `{n}` background commands | Виконуються фонові команди: `{n}` |
| Running `{n}` background activities | Виконуються фонові дії: `{n}` |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | Виконуються фонові скрипти (`{n}`): `{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | Виконуються фонові агенти (`{n}`): `{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | Виконуються фонові команди (`{n}`): `{name}` |
| Running `{n}` background activities: `{name}` | Виконуються фонові дії (`{n}`): `{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | Надіслати в треди: `{n}` (Enter) |
| Sign in to `{name}` | Увійти в `{name}` |
| Sign in as `{name}`. | Увійди як `{name}`. |
| Connections in `{name}` | Підключення в `{name}` |
| Who can use `{name}` | Хто може користуватися `{name}` |
| Signed in · until `{name}` | Вхід виконано · до `{name}` |
| Collapse `{name}` section | Згорнути розділ «`{name}`» |
| Expand `{name}` section | Розгорнути розділ «`{name}`» |
| New thread in `{name}` section | Новий тред у розділі «`{name}`» |
| `{name}` section actions | Дії з розділом «`{name}`» |
| Collapse `{name}` threads | Згорнути треди «`{name}`» |
| Expand `{name}` threads | Розгорнути треди «`{name}`» |
| Project: `{name}` | Проєкт: `{name}` |
| Section: `{name}` | Розділ: `{name}` |
| Attachment: `{name}` | Вкладення: `{name}` |
| Folder: `{name}` | Тека: `{name}` |
| Thread storage: `{name}` | Сховище треду: `{name}` |
| Tasks: `{name}` | Завдання: `{name}` |
| Docs: `{name}` | Документи: `{name}` |
| GitHub issues: `{name}` | Задачі GitHub: `{name}` |
| GitHub pull requests: `{name}` | Пул-реквести GitHub: `{name}` |
| Environment: `{name}` | Середовище: `{name}` |
| Nothing to update on `{name}`. | На `{name}` нічого оновлювати. |
| Copy branch name: `{name}` | Копіювати назву гілки: `{name}` |
| Detached HEAD: `{name}` | Від’єднаний HEAD: `{name}` |
| Empty branch: `{name}` | Порожня гілка: `{name}` |
| Current: `{name}` | Поточна: `{name}` |
| Checkout branch: `{name}` | Перейти на гілку `{name}` |
| Create a new branch from `{name}` | Створити нову гілку від `{name}` |
| Even with `{name}` | На рівні з `{name}` |
| `{n}` ahead of `{name}` | Попереду `{name}` на `{n}` |
| `{n}` behind `{name}` | Позаду `{name}` на `{n}` |
| `{n}` ahead, `{n2}` behind `{name}` | Попереду `{name}` на `{n}`, позаду на `{n2}` |
| `{n}` ahead, `{n2}` behind relative to `{name}` | Попереду `{name}` на `{n}`, позаду на `{n2}` |
| `{n}` ahead | Попереду на `{n}` |
| `{n}` behind | Позаду на `{n}` |
| `{n}` ahead, `{n2}` behind | Попереду на `{n}`, позаду на `{n2}` |
| `{name}` is offline | Машина «`{name}`» не в мережі |
| `{name}` cleanup failed | Машина «`{name}`»: не вдалося очистити |
| `{name}` is offline. | `{name}` не в мережі. |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | Навички з’являться в \~/.agents/skills і \~/.claude/skills на `{name}` із заміною наявних копій. |
| Nothing to update on all `{n}` machines. | На всіх машинах (`{n}`) нічого оновлювати. |
| `{name}` thread limit | Ліміт тредів на `{name}` |
| Create a worktree from `{name}` | Створити робоче дерево з `{name}` |
| Ran `{name}` | Виконано: `{name}` |
| Ran `{n}` command<br>Ran `{n}` commands | Команди: `{n}` |
| Ran `{n}` tool<br>Ran `{n}` tools | Інструменти: `{n}` |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | Згорнути дочірні треди (`{n}`) |
| `{n}` active child thread<br>`{n}` active child threads | Активні дочірні треди (`{n}`) |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | Активні дочірні треди (`{n}`), потрібне введення: `{name}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | Кроки плагіна: `{n}` |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | На машинах у мережі (`{n}`) нічого оновлювати. Не в мережі: `{n2}`. |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | Створити робоче дерево з `{name}`, а для `{name2}` — робочі дерева з їхніх гілок за замовчуванням |
| Steer current run (Enter), `{name}` to queue | Скерувати поточний хід (Enter), `{name}` — у чергу |
| Steer when ready (Enter), `{name}` to queue | Скерувати, коли буде готово (Enter), `{name}` — у чергу |
| Queue follow-up (Enter), `{name}` to steer | Уточнення в чергу (Enter), `{name}` — скерувати |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | Якщо ввімкнено, URL-адреси localhost переписуються на той самий хост або IP-адресу, через які ти відкриваєш BB. Наприклад: `{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | **1, 21, 31:** Архівовано `{n}` тред<br>**2, 3, 4:** Архівовано `{n}` треди<br>**0, 5, 6:** Архівовано `{n}` тредів<br>**0.5:** Архівовано `{n}` треду |
| Plugin: `{name}` | Плагін: `{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | **1, 21, 31:** Вхід виконано з API-ключем, `{n}` модель<br>**2, 3, 4:** Вхід виконано з API-ключем, `{n}` моделі<br>**0, 5, 6:** Вхід виконано з API-ключем, `{n}` моделей<br>**0.5:** Вхід виконано з API-ключем, `{n}` моделі |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | **1, 21, 31:** Вхід виконано з підпискою, `{n}` модель<br>**2, 3, 4:** Вхід виконано з підпискою, `{n}` моделі<br>**0, 5, 6:** Вхід виконано з підпискою, `{n}` моделей<br>**0.5:** Вхід виконано з підпискою, `{n}` моделі |
| Signed in, `{n}` model<br>Signed in, `{n}` models | **1, 21, 31:** Вхід виконано, `{n}` модель<br>**2, 3, 4:** Вхід виконано, `{n}` моделі<br>**0, 5, 6:** Вхід виконано, `{n}` моделей<br>**0.5:** Вхід виконано, `{n}` моделі |
| Uploading `{name}` | Вивантаження `{name}` |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb додає його на початок кожної гілки, яку створює для робочого дерева, наприклад `{name}`. Залиш поле порожнім, щоб обійтися без префікса. |
| {label} (skipped) | {label} (крок пропущено) |
| {label} · paired {label2} | {label} · сполучена {label2} |
| {label} · paired Yesterday | {label} · сполучена вчора |
| last seen {label} | була в мережі {label} |
| `{n}` question<br>`{n}` questions | **1, 21, 31:** `{n}` запитання<br>**2, 3, 4:** `{n}` запитання<br>**0, 5, 6:** `{n}` запитань<br>**0.5:** `{n}` запитання |
| Question `{n}` | Запитання `{n}` |
| Question `{n}` of `{n2}` | Запитання `{n}` з `{n2}` |
| `{n}` of `{n2}` | `{n}` з `{n2}` |
| `{n}`% used | `{n}`% використано |
| Resets in `{n}` min | Скидання через `{n}` хв |
| Resets in `{n}` hr | Скидання через `{n}` год |
| Resets in `{n}` hr `{n2}` min | Скидання через `{n}` год `{n2}` хв |
| Resets `{name}` | Скидання: `{name}` |
| Weekly · `{name}` | Щотижня · `{name}` |
| Five-hour limit · `{name}` | П’ятигодинний ліміт · `{name}` |
| Daily limit · `{name}` | Денний ліміт · `{name}` |
| `{n}` day limit | **1, 21, 31:** Ліміт на `{n}` день<br>**2, 3, 4:** Ліміт на `{n}` дні<br>**0, 5, 6:** Ліміт на `{n}` днів<br>**0.5:** Ліміт на `{n}` дня |
| `{n}` hour limit | **1, 21, 31:** Ліміт на `{n}` годину<br>**2, 3, 4:** Ліміт на `{n}` години<br>**0, 5, 6:** Ліміт на `{n}` годин<br>**0.5:** Ліміт на `{n}` години |
| Exhausted · resets in `{n}`h `{n2}`m | Ліміт вичерпано · скидання через `{n}` год `{n2}` хв |
| Exhausted · resets in `{n}`m | Ліміт вичерпано · скидання через `{n}` хв |
| Exhausted · resets `{name}` | Ліміт вичерпано · скидання: `{name}` |
| Held · retry at `{name}` | Призупинено · повтор о `{name}` |
| `{n}` hour | **1, 21, 31:** `{n}` година<br>**2, 3, 4:** `{n}` години<br>**0, 5, 6:** `{n}` годин<br>**0.5:** `{n}` години |
| `{n}` minute | **1, 21, 31:** `{n}` хвилина<br>**2, 3, 4:** `{n}` хвилини<br>**0, 5, 6:** `{n}` хвилин<br>**0.5:** `{n}` хвилини |
| `{n}` day | **1, 21, 31:** `{n}` день<br>**2, 3, 4:** `{n}` дні<br>**0, 5, 6:** `{n}` днів<br>**0.5:** `{n}` дня |
| issued `{n}` min ago | видано `{n}` хв тому |
| issued `{n}`h ago | видано `{n}` год тому |
| issued `{n}`d ago | видано `{n}` дн. тому |
| used `{n}` min ago | використано `{n}` хв тому |
| used `{n}`h ago | використано `{n}` год тому |
| used `{n}`d ago | використано `{n}` дн. тому |
| Column `{n}` | Стовпець `{n}` |
| Showing the first `{n}` rows. | Показано перші рядки (`{n}`). |
| Showing the first `{n}` columns. | Показано перші стовпці (`{n}`). |
| Showing the first `{n}` rows and `{n2}` columns. | Показано перші рядки (`{n}`) і стовпці (`{n2}`). |
| Mentions with `{name}` | Згадки через `{name}` |
| Show `{name}` panel | Показати панель «`{name}`» |
| `{n}` processor<br>`{n}` processors | **1, 21, 31:** `{n}` процесор<br>**2, 3, 4:** `{n}` процесори<br>**0, 5, 6:** `{n}` процесорів<br>**0.5:** `{n}` процесора |
| Auto (`{n}`) | Авто (`{n}`) |
| `{n}` ready | готово: `{n}` |
| `{n}` setting up | налаштовується: `{n}` |
| Project (`{n}`) | Проєкт (`{n}`) |
| Not found on `{name}`. Pick another machine above. | Не знайдено на машині «`{name}`». Вибери іншу машину вище. |
| `{n}` changed lines. | Змінених рядків: `{n}`. |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | Показано перші змінені файли: `{n}`; у показаній частині додано рядків: `{n2}`, видалено: `{n3}` |
| Fork `{name}` into a new bb skill | Форкнути «`{name}`» у нову навичку bb |
| `{n}` install<br>`{n}` installs | **1, 21, 31:** `{n}` встановлення<br>**2, 3, 4:** `{n}` встановлення<br>**0, 5, 6:** `{n}` встановлень<br>**0.5:** `{n}` встановлення |
| Record shortcut for {label}, current shortcut `{name}` | Записати сполучення для «{label}», поточне сполучення `{name}` |
| Record shortcut for {label}, current shortcut unassigned | Записати сполучення для «{label}», поточне сполучення не призначено |
| Recording shortcut for {label}. Press keys or Escape to cancel. | Запис сполучення для «{label}». Натисни клавіші або Escape, щоб скасувати. |
| Clear shortcut for {label} | Очистити сполучення для «{label}» |
| Reset shortcut for {label} | Скинути сполучення для «{label}» |
| Sort: {label} | Сортування: {label} |
| Sort: {label}, ascending | Сортування: {label}, за зростанням |
| Sort: {label}, descending | Сортування: {label}, за спаданням |
| `{name}` update available | Доступне оновлення `{name}` |
| `{name}` CLI not installed | CLI `{name}` не встановлено |
| `{name}` update needed | Потрібне оновлення `{name}` |
| Install `{name}` so bb can start `{name}` sessions. | Встанови `{name}`, щоб bb міг запускати сеанси `{name}`. |
| `{name}`; required `{name2}`+ | `{name}`; потрібна версія `{name2}`+ |
| Installed version unknown; required `{name}`+ | Встановлена версія невідома; потрібна версія `{name}`+ |
| `{name}`; requires a newer version | `{name}`; потрібна новіша версія |
| `{name}`; newer release available | `{name}`; доступний новіший випуск |
| Installed version unknown -\> `{name}` | Встановлена версія невідома -\> `{name}` |
| Install `{name}` before starting a thread. | Встанови `{name}`, перш ніж починати тред. |
| Update `{name}` before starting a thread. | Онови `{name}`, перш ніж починати тред. |
| Installed `{name}`; version `{name2}` or newer is required. | Встановлено версію `{name}`; потрібна версія `{name2}` або новіша. |
| Installed `{name}`; a newer version is required. | Встановлено версію `{name}`; потрібна новіша версія. |
| Version `{name}` or newer is required. | Потрібна версія `{name}` або новіша. |
| Change issue #`{n}` state, currently open | Змінити статус задачі #`{n}`, зараз відкрито |
| Change issue #`{n}` state, currently closed | Змінити статус задачі #`{n}`, зараз закрито |
| #`{n}` closed | Задачу #`{n}` закрито |
| #`{n}` reopened | Задачу #`{n}` знову відкрито |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | **1, 21, 31:** `{n}` репозиторій · синхронізовано {label}<br>**2, 3, 4:** `{n}` репозиторії · синхронізовано {label}<br>**0, 5, 6:** `{n}` репозиторіїв · синхронізовано {label}<br>**0.5:** `{n}` репозиторію · синхронізовано {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | **1, 21, 31:** `{n}` репозиторій · ще не синхронізовано<br>**2, 3, 4:** `{n}` репозиторії · ще не синхронізовано<br>**0, 5, 6:** `{n}` репозиторіїв · ще не синхронізовано<br>**0.5:** `{n}` репозиторію · ще не синхронізовано |
| Assigned to #`{n}` | Задачу #`{n}` призначено тобі |
| Unassigned from #`{n}` | Задачу #`{n}` більше не призначено тобі |
| `{n}` list<br>`{n}` lists | **1, 21, 31:** `{n}` список<br>**2, 3, 4:** `{n}` списки<br>**0, 5, 6:** `{n}` списків<br>**0.5:** `{n}` списку |
| Explored {list} | Вивчено: {list} |
| Exploring {list} | Вивчає {list} |
| Created `{n}` file<br>Created `{n}` files | **1, 21, 31:** Створено: `{n}` файл<br>**2, 3, 4:** Створено: `{n}` файли<br>**0, 5, 6:** Створено: `{n}` файлів<br>**0.5:** Створено: `{n}` файлу |
| Deleted `{n}` file<br>Deleted `{n}` files | **1, 21, 31:** Видалено: `{n}` файл<br>**2, 3, 4:** Видалено: `{n}` файли<br>**0, 5, 6:** Видалено: `{n}` файлів<br>**0.5:** Видалено: `{n}` файлу |
| Edited `{n}` file<br>Edited `{n}` files | **1, 21, 31:** Змінено: `{n}` файл<br>**2, 3, 4:** Змінено: `{n}` файли<br>**0, 5, 6:** Змінено: `{n}` файлів<br>**0.5:** Змінено: `{n}` файлу |
| Renamed `{n}` file<br>Renamed `{n}` files | **1, 21, 31:** Перейменовано: `{n}` файл<br>**2, 3, 4:** Перейменовано: `{n}` файли<br>**0, 5, 6:** Перейменовано: `{n}` файлів<br>**0.5:** Перейменовано: `{n}` файлу |
| Creating `{n}` file<br>Creating `{n}` files | **1, 21, 31:** Створює `{n}` файл<br>**2, 3, 4:** Створює `{n}` файли<br>**0, 5, 6:** Створює `{n}` файлів<br>**0.5:** Створює `{n}` файлу |
| Deleting `{n}` file<br>Deleting `{n}` files | **1, 21, 31:** Видаляє `{n}` файл<br>**2, 3, 4:** Видаляє `{n}` файли<br>**0, 5, 6:** Видаляє `{n}` файлів<br>**0.5:** Видаляє `{n}` файлу |
| Editing `{n}` file<br>Editing `{n}` files | **1, 21, 31:** Редагує `{n}` файл<br>**2, 3, 4:** Редагує `{n}` файли<br>**0, 5, 6:** Редагує `{n}` файлів<br>**0.5:** Редагує `{n}` файлу |
| Renaming `{n}` file<br>Renaming `{n}` files | **1, 21, 31:** Перейменовує `{n}` файл<br>**2, 3, 4:** Перейменовує `{n}` файли<br>**0, 5, 6:** Перейменовує `{n}` файлів<br>**0.5:** Перейменовує `{n}` файлу |
| Running `{n}` command<br>Running `{n}` commands | **1, 21, 31:** Виконується: `{n}` команда<br>**2, 3, 4:** Виконується: `{n}` команди<br>**0, 5, 6:** Виконується: `{n}` команд<br>**0.5:** Виконується: `{n}` команди |
| Ran `{n}` subagent<br>Ran `{n}` subagents | Субагенти: `{n}` |
| Running `{n}` subagent<br>Running `{n}` subagents | **1, 21, 31:** Виконується: `{n}` субагент<br>**2, 3, 4:** Виконується: `{n}` субагенти<br>**0, 5, 6:** Виконується: `{n}` субагентів<br>**0.5:** Виконується: `{n}` субагента |
| Running `{n}` tool<br>Running `{n}` tools | **1, 21, 31:** Виконується: `{n}` інструмент<br>**2, 3, 4:** Виконується: `{n}` інструменти<br>**0, 5, 6:** Виконується: `{n}` інструментів<br>**0.5:** Виконується: `{n}` інструмента |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | **1, 21, 31:** Виконується: `{n}` крок плагіна<br>**2, 3, 4:** Виконується: `{n}` кроки плагіна<br>**0, 5, 6:** Виконується: `{n}` кроків плагіна<br>**0.5:** Виконується: `{n}` кроку плагіна |
| Viewed `{n}` image<br>Viewed `{n}` images | **1, 21, 31:** Переглянуто: `{n}` зображення<br>**2, 3, 4:** Переглянуто: `{n}` зображення<br>**0, 5, 6:** Переглянуто: `{n}` зображень<br>**0.5:** Переглянуто: `{n}` зображення |
| Viewing `{n}` image<br>Viewing `{n}` images | **1, 21, 31:** Переглядає `{n}` зображення<br>**2, 3, 4:** Переглядає `{n}` зображення<br>**0, 5, 6:** Переглядає `{n}` зображень<br>**0.5:** Переглядає `{n}` зображення |
| Generated `{n}` image<br>Generated `{n}` images | **1, 21, 31:** Згенеровано: `{n}` зображення<br>**2, 3, 4:** Згенеровано: `{n}` зображення<br>**0, 5, 6:** Згенеровано: `{n}` зображень<br>**0.5:** Згенеровано: `{n}` зображення |
| Generating `{n}` image<br>Generating `{n}` images | **1, 21, 31:** Генерує `{n}` зображення<br>**2, 3, 4:** Генерує `{n}` зображення<br>**0, 5, 6:** Генерує `{n}` зображень<br>**0.5:** Генерує `{n}` зображення |
| Updated plan `{n}` time<br>Updated plan `{n}` times | **1, 21, 31:** План оновлено `{n}` раз<br>**2, 3, 4:** План оновлено `{n}` рази<br>**0, 5, 6:** План оновлено `{n}` разів<br>**0.5:** План оновлено `{n}` раза |
| `{n}` search query<br>`{n}` search queries | **1, 21, 31:** `{n}` запит<br>**2, 3, 4:** `{n}` запити<br>**0, 5, 6:** `{n}` запитів<br>**0.5:** `{n}` запиту |
| `{n}` plugin step<br>`{n}` plugin steps | **1, 21, 31:** `{n}` крок плагіна<br>**2, 3, 4:** `{n}` кроки плагіна<br>**0, 5, 6:** `{n}` кроків плагіна<br>**0.5:** `{n}` кроку плагіна |
| Researched {list} | Вивчено в мережі: {list} |
| Researching {list} | Вивчає в мережі: {list} |
| `{n}` file change<br>`{n}` file changes | **1, 21, 31:** `{n}` зміна у файлах<br>**2, 3, 4:** `{n}` зміни у файлах<br>**0, 5, 6:** `{n}` змін у файлах<br>**0.5:** `{n}` зміни у файлах |
| Waiting for approval on {list} | Очікування схвалення: {list} |
| Denied {list} | Відхилено: {list} |
| `{n}` error<br>`{n}` errors | **1, 21, 31:** `{n}` помилка<br>**2, 3, 4:** `{n}` помилки<br>**0, 5, 6:** `{n}` помилок<br>**0.5:** `{n}` помилки |
| `{n}` interrupted | перервано: `{n}` |
| {list} | {list} |
| Open folder in `{name}` | Відкрити теку в `{name}` |
| Open folder in `{name}` (`{name2}`) | Відкрити теку в `{name}` (`{name2}`) |
| Cleanup failed: {message} | Не вдалося очистити: {message} |
| Machine resume failed: {message} | Не вдалося відновити машину: {message} |
| Machine suspension failed: {message} | Не вдалося призупинити машину: {message} |
| Needs recovery: {message} | Потрібне відновлення: {message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | Потрібне відновлення: {message} Перевір теку середовища, потім виконай bb environment cleanup `{name}` --recover. |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | Збій провайдера машин «`{name}`» (плагін «`{name2}`»): {message} |
| Creating `{name}`… | Створення `{name}`… |
| `{n}`+ file<br>`{n}`+ files | **1, 21, 31:** `{n}`+ файл<br>**2, 3, 4:** `{n}`+ файли<br>**0, 5, 6:** `{n}`+ файлів<br>**0.5:** `{n}`+ файлу |
| `{n}` of `{n2}` files | **1, 21, 31:** `{n}` з `{n2}` файлу<br>**2, 3, 4:** `{n}` з `{n2}` файлів<br>**0, 5, 6:** `{n}` з `{n2}` файлів<br>**0.5:** `{n}` з `{n2}` файлу |
| `{n}` of `{n2}`+ files | **1, 21, 31:** `{n}` з `{n2}`+ файлу<br>**2, 3, 4:** `{n}` з `{n2}`+ файлів<br>**0, 5, 6:** `{n}` з `{n2}`+ файлів<br>**0.5:** `{n}` з `{n2}`+ файлу |
| `{n}` of `{n2}` changed files match the filter | Змінених файлів, що відповідають фільтру: `{n}` з `{n2}` |
| `{n}` of `{n2}`+ changed files match the filter | Змінених файлів, що відповідають фільтру: `{n}` з `{n2}`+ |
| No files match “`{name}`” | Немає файлів, що відповідають «`{name}`» |
| `{n}` star<br>`{n}` stars | **1, 21, 31:** `{n}` зірка<br>**2, 3, 4:** `{n}` зірки<br>**0, 5, 6:** `{n}` зірок<br>**0.5:** `{n}` зірки |
| `{n}`K stars | `{n}`K зірок |
| `{n}`M stars | `{n}`M зірок |
| `{n}`K installs | `{n}`K встановлень |
| `{n}`M installs | `{n}`M встановлень |
| No skills match "`{name}`" | Немає навичок, що відповідають «`{name}`» |
| No skills match "`{name}`" with these filters. | Немає навичок, що відповідають «`{name}`» з цими фільтрами. |
| No skills.sh resources match "`{name}`" | Немає ресурсів skills.sh, що відповідають «`{name}`» |
| No plugins match "`{name}`" | Немає плагінів, що відповідають «`{name}`» |
| No plugins match "`{name}`" with these filters. | Немає плагінів, що відповідають «`{name}`» з цими фільтрами. |
| Delete "`{name}`" from its current location? This cannot be undone. | Видалити «`{name}`» з поточного розташування? Цю дію не можна скасувати. |
| `{n}` plugins listed. Adding a marketplace installs nothing. | Плагінів у каталозі: `{n}`. Додавання маркетплейсу нічого не встановлює. |
| Change when queued message `{n}` sends | Змінити час надсилання повідомлення `{n}` у черзі |
| Delete queued message `{n}` | Видалити повідомлення `{n}` з черги |
| Edit queued message `{n}` | Редагувати повідомлення `{n}` у черзі |
| Editing queued message `{n}` | Редагування повідомлення `{n}` у черзі |
| Reorder queued message `{n}` | Перемістити повідомлення `{n}` у черзі |
| Send queued message `{n}` now | Надіслати повідомлення `{n}` з черги зараз |
| Steer queued message `{n}` when ready | Скерувати повідомлення `{n}` з черги, коли буде готово |
| Queued message `{n}` actions | Дії з повідомленням `{n}` у черзі |
| `{n}` attachment<br>`{n}` attachments | **1, 21, 31:** `{n}` вкладення<br>**2, 3, 4:** `{n}` вкладення<br>**0, 5, 6, 0.5:** `{n}` вкладень |
| Sending today at `{name}` | Надішлеться сьогодні о `{name}` |
| Sending tomorrow at `{name}` | Надішлеться завтра о `{name}` |
| Sending `{name}` at `{name2}` | Надішлеться `{name}` о `{name2}` |
| Local time · `{name}` | Місцевий час · `{name}` |
| Local time · `{name}` (`{name2}`) | Місцевий час · `{name}` (`{name2}`) |
| Compact `{n}` tokens before sending | **1, 21, 31:** Стиснути `{n}` токен перед надсиланням<br>**2, 3, 4:** Стиснути `{n}` токени перед надсиланням<br>**0, 5, 6, 0.5:** Стиснути `{n}` токенів перед надсиланням |
| Compact `{n}`k tokens before sending | Стиснути `{n}`k токенів перед надсиланням |
| Compact `{n}`m tokens before sending | Стиснути `{n}`m токенів перед надсиланням |
| Keep all `{n}` tokens of history | **1, 21, 31:** Зберегти всю історію (`{n}` токен)<br>**2, 3, 4:** Зберегти всю історію (`{n}` токени)<br>**0, 5, 6, 0.5:** Зберегти всю історію (`{n}` токенів) |
| Keep all `{n}`k tokens of history | Зберегти всю історію (`{n}`k токенів) |
| Keep all `{n}`m tokens of history | Зберегти всю історію (`{n}`m токенів) |
| Compact `{n}` | Стиснути `{n}` |
| Compact `{n}`k | Стиснути `{n}`k |
| Compact `{n}`m | Стиснути `{n}`m |
| Compact `{n}` tokens, then send (Enter) | **1, 21, 31:** Стиснути `{n}` токен, потім надіслати (Enter)<br>**2, 3, 4:** Стиснути `{n}` токени, потім надіслати (Enter)<br>**0, 5, 6, 0.5:** Стиснути `{n}` токенів, потім надіслати (Enter) |
| Compact `{n}`k tokens, then send (Enter) | Стиснути `{n}`k токенів, потім надіслати (Enter) |
| Compact `{n}`m tokens, then send (Enter) | Стиснути `{n}`m токенів, потім надіслати (Enter) |
| Send with all `{n}` tokens. | **1, 21, 31:** Надіслати з усією історією (`{n}` токен).<br>**2, 3, 4:** Надіслати з усією історією (`{n}` токени).<br>**0, 5, 6, 0.5:** Надіслати з усією історією (`{n}` токенів). |
| Send with all `{n}`k tokens. | Надіслати з усією історією (`{n}`k токенів). |
| Send with all `{n}`m tokens. | Надіслати з усією історією (`{n}`m токенів). |
| Prompt cache expired: compacting `{n}` tokens before sending | Кеш промпту сплив: перед надсиланням буде стиснуто токенів: `{n}` |
| Prompt cache expired: compacting `{n}`k tokens before sending | Кеш промпту сплив: перед надсиланням буде стиснуто токенів: `{n}`k |
| Prompt cache expired: compacting `{n}`m tokens before sending | Кеш промпту сплив: перед надсиланням буде стиснуто токенів: `{n}`m |
| Prompt cache expired: keeping all `{n}` tokens | **1, 21, 31:** Кеш промпту сплив: уся історія зберігається (`{n}` токен)<br>**2, 3, 4:** Кеш промпту сплив: уся історія зберігається (`{n}` токени)<br>**0, 5, 6, 0.5:** Кеш промпту сплив: уся історія зберігається (`{n}` токенів) |
| Prompt cache expired: keeping all `{n}`k tokens | Кеш промпту сплив: уся історія зберігається (`{n}`k токенів) |
| Prompt cache expired: keeping all `{n}`m tokens | Кеш промпту сплив: уся історія зберігається (`{n}`m токенів) |
| The next send keeps all `{n}` tokens. Click to compact first | **1, 21, 31:** Наступне надсилання збереже всю історію (`{n}` токен). Клацни, щоб спершу стиснути<br>**2, 3, 4:** Наступне надсилання збереже всю історію (`{n}` токени). Клацни, щоб спершу стиснути<br>**0, 5, 6, 0.5:** Наступне надсилання збереже всю історію (`{n}` токенів). Клацни, щоб спершу стиснути |
| The next send keeps all `{n}`k tokens. Click to compact first | Наступне надсилання збереже всю історію (`{n}`k токенів). Клацни, щоб спершу стиснути |
| The next send keeps all `{n}`m tokens. Click to compact first | Наступне надсилання збереже всю історію (`{n}`m токенів). Клацни, щоб спершу стиснути |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | **1, 21, 31:** Кеш промпту сплив. Наступне надсилання спершу стисне історію (`{n}` токен). Клацни, щоб зберегти всю історію<br>**2, 3, 4:** Кеш промпту сплив. Наступне надсилання спершу стисне історію (`{n}` токени). Клацни, щоб зберегти всю історію<br>**0, 5, 6, 0.5:** Кеш промпту сплив. Наступне надсилання спершу стисне історію (`{n}` токенів). Клацни, щоб зберегти всю історію |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | Кеш промпту сплив. Наступне надсилання спершу стисне історію (`{n}`k токенів). Клацни, щоб зберегти всю історію |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | Кеш промпту сплив. Наступне надсилання спершу стисне історію (`{n}`m токенів). Клацни, щоб зберегти всю історію |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | **1, 21, 31:** Тред простоював довше, ніж живе кеш промпту, тому наступне повідомлення знову опрацює всю історію (`{n}` токен): це повільніше й дорожче.<br>**2, 3, 4:** Тред простоював довше, ніж живе кеш промпту, тому наступне повідомлення знову опрацює всю історію (`{n}` токени): це повільніше й дорожче.<br>**0, 5, 6, 0.5:** Тред простоював довше, ніж живе кеш промпту, тому наступне повідомлення знову опрацює всю історію (`{n}` токенів): це повільніше й дорожче. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | Тред простоював довше, ніж живе кеш промпту, тому наступне повідомлення знову опрацює всю історію (`{n}`k токенів): це повільніше й дорожче. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | Тред простоював довше, ніж живе кеш промпту, тому наступне повідомлення знову опрацює всю історію (`{n}`m токенів): це повільніше й дорожче. |
| Asked by the agent through `{name}` | Агент питає через `{name}` |
| Requested by `{name}` | Запитано: `{name}` |
| Loading the `{name}` form | Завантаження форми `{name}` |
| Waiting for `{name}` to load. | Очікування завантаження `{name}`. |
| `{name}` didn't load. | `{name}` не завантажився. |
| Show `{name}` with | Показувати `{name}` за допомогою |
| Collapse workflow `{name}` | Згорнути робочий процес «`{name}`» |
| Workflow: `{name}` | Робочий процес: `{name}` |
| Workflow controls: `{name}` | Керування робочим процесом «`{name}`» |
| Open workflow `{name}` in side panel | Відкрити робочий процес «`{name}`» у бічній панелі |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | Згорнути робочі процеси (`{n}`) |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | Виконуються робочі процеси: `{n}`. Показати всі |
| `{n}`/`{n2}` agents | Агенти: `{n}`/`{n2}` |
| Background agent: `{name}` | Фоновий агент: `{name}` |
| Background agent: `{name}` · Model `{name2}` | Фоновий агент: `{name}` · Модель `{name2}` |
| Background command: `{name}` | Фонова команда: `{name}` |
| Background script: `{name}` | Фоновий скрипт: `{name}` |
| Stop background agent: `{name}` | Зупинити фоновий агент: `{name}` |
| Stop background command: `{name}` | Зупинити фонову команду: `{name}` |
| Stop background script: `{name}` | Зупинити фоновий скрипт: `{name}` |
| What `{name}` is doing | Що робить: `{name}` |
| Model: `{name}` | Модель: `{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | Список справ: виконано `{n}` з `{n2}` |
| `{n}`/`{n2}` complete | Виконано: `{n}`/`{n2}` |
| `{n}`/`{n2}` steps done | Виконано кроків: `{n}`/`{n2}` |
| Retry failed turn from {label} | Повторити невдалий хід ({label}) |
| Scheduled for {label} | Надсилання: {label} |
| Scheduled for Tomorrow `{name}` | Надсилання: завтра, `{name}` |
| Held by `{name}` · {message} | Утримує `{name}` · {message} |
| Waiting for `{name}` to be ready | Очікування готовності `{name}` |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | Власника змінено для тредів: `{n}` |
| Show `{n}` more line<br>Show `{n}` more lines | **1, 21, 31:** Показати ще `{n}` рядок<br>**2, 3, 4:** Показати ще `{n}` рядки<br>**0, 5, 6, 0.5:** Показати ще `{n}` рядків |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | Превʼю: символів `{n}`. Повний вивід завантажиться, коли це завершиться. |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | Превʼю: символів `{n}`. Повний вивід перевищує ліміт відповіді з подробицями. |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | Превʼю: символів `{n}`. Повний вивід більше недоступний: строк його зберігання сплив. |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | Завантаження повного виводу (символів: `{n}`)… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | Не вдалося завантажити повний вивід (символів: `{n}`). |
| `{n}` character<br>`{n}` characters | **1, 21, 31:** `{n}` символ<br>**2, 3, 4:** `{n}` символи<br>**0, 5, 6, 0.5:** `{n}` символів |
| Generated image: `{name}` | Згенероване зображення: `{name}` |
| Viewed image: `{name}` | Переглянуте зображення: `{name}` |
| Open image preview: `{name}` | Відкрити перегляд зображення: `{name}` |
| Open `{name}` in full screen preview | Відкрити `{name}` у повноекранному перегляді |
| Copy path for `{name}` | Копіювати шлях: `{name}` |
| Open `{name}` in editor | Відкрити `{name}` у редакторі |
| `{name}` has no changes to expand | У `{name}` немає змін для показу |
| `{name}` image preview | Перегляд зображення `{name}` |
| Open in editor (`{name}`) | Відкрити в редакторі (`{name}`) |
| detached `{name}` | від’єднаний `{name}` |
| `{name}` (empty) | `{name}` (порожня) |
| Unknown checkout: {message} | Невідома робоча копія: {message} |
| Could not load models for `{name}`. | Не вдалося завантажити моделі `{name}`. |
| `{name}` (current thread) | `{name}` (поточний тред) |
| Provider, model and reasoning (`{name}`) | Провайдер, модель і міркування (`{name}`) |
| Turn on {label} to use this model | Увімкни «{label}», щоб використовувати цю модель |
| Turn off {label} to use this model | Вимкни «{label}», щоб використовувати цю модель |
| Not available with {label} set to {label2} | Недоступно, коли «{label}»: {label2} |
| Microphone `{n}` | Мікрофон `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | **1, 21, 31:** Лише вкладення (`{n}` файл)<br>**2, 3, 4:** Лише вкладення (`{n}` файли)<br>**0, 5, 6, 0.5:** Лише вкладення (`{n}` файлів) |
| Attachment only (`{name}`) | Лише вкладення (`{name}`) |
| Failed to attach: `{name}` | Не вдалося вкласти: `{name}` |
| Failed to attach `{name}`: {message} | Не вдалося вкласти `{name}`: {message} |
| Question `{n}` answer | Відповідь на запитання `{n}` |
| Filter and sort: {label}, {label2} | Фільтр і сортування: {label}, {label2} |
| Filter and sort: {label}, {label2}, ascending | Фільтр і сортування: {label}, {label2}, за зростанням |
| Filter and sort: {label}, {label2}, descending | Фільтр і сортування: {label}, {label2}, за спаданням |
| {label}, ascending. Sort descending | {label}, за зростанням. Сортувати за спаданням |
| {label}, descending. Sort ascending | {label}, за спаданням. Сортувати за зростанням |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | Натисни `{name}`+Enter, щоб відкрити поруч. Натисни Escape, щоб повернутися до команд. |
| {label} (Esc) | {label} (Esc) |
| Thread details: `{name}` | Подробиці треду: `{name}` |
| Thread: `{name}` | Тред: `{name}` |
| `{n}`+ results | Результатів: `{n}`+ |
| A compatible update to `{name}` is still available. Retry when you’re ready. | Сумісне оновлення до `{name}` досі доступне. Повтори спробу, коли буде зручно. |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | Переривай перенесення, лише якщо сервер не працює на `{name}`. Якщо перенесення туди вже завершилося, два сервери працюватимуть з одними й тими самими даними. |
| Actions for `{n}` threads | Дії з тредами (`{n}`) |
| All `{n}` machines are offline. | Усі машини не в мережі (`{n}`). |
| Allow Full Disk Access for `{name}` | Дозволь повний доступ до диска для `{name}` |
| Already installed for use outside bb at `{name}`, by npm. | Уже встановлено через npm для роботи поза bb: `{name}`. |
| Also listed in `{name}` | Також є в маркетплейсах: `{name}` |
| Also published in `{name}` | Також опубліковано в `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | Інший bb (`{name}`) стоїть раніше в PATH. Видали його, щоб встановити цей. |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | Інший плагін з ID «`{name}`» встановлено з `{name2}`. Видали його, щоб встановити цей. |
| Browse {label} plugins | Відкрити плагіни категорії «{label}» |
| Browse to the project folder on `{name}`, or edit the path directly. | Вибери теку проєкту на `{name}` або зміни шлях вручну. |
| Can't import from `{name}` | Не вдалося імпортувати з `{name}` |
| Can't reach `{name}`. Make sure bb is running there, then retry. | Немає зв’язку з `{name}`. Переконайся, що там запущено bb, і повтори спробу. |
| Cancel signing in to `{name}` | Скасувати вхід у `{name}` |
| Category: {label} | Категорія: {label} |
| Changelog for bb `{name}` | Журнал змін bb `{name}` |
| Check `{name}`'s CLIs again | Знову перевірити CLI на `{name}` |
| Chooses `{name}` (from bb). | Вибирає `{name}` (з bb). |
| Chooses `{name}` (`{name2}`). | Вибирає `{name}` (`{name2}`). |
| Chooses `{name}`. | Вибирає `{name}`. |
| Cleanup retried for `{name}` | Очищення запущено повторно: `{name}` |
| Collapse finished `{name}` turns | Згортати завершені ходи `{name}` |
| Copy plugin path: `{name}` | Копіювати шлях плагіна: `{name}` |
| Could not read `{name}`'s cookies. | Не вдалося прочитати cookie `{name}`. |
| Couldn't change the permission limit for `{name}`. | Не вдалося змінити ліміт дозволів для `{name}`. |
| Couldn't change the settings for `{name}`. | Не вдалося змінити налаштування `{name}`. |
| Couldn't check `{name}`. | Не вдалося перевірити `{name}`. |
| Couldn't confirm the switch to `{name}` | Не вдалося підтвердити перемикання на `{name}` |
| Couldn't delete the old server copy on `{name}`. | Не вдалося видалити стару копію сервера на `{name}`. |
| Couldn't move the server to `{name}` | Не вдалося перенести сервер на `{name}` |
| Couldn't remove `{name}`. | Не вдалося видалити `{name}`. |
| Default shortcut for {label} | Типове сполучення клавіш для «{label}» |
| Default shortcuts for {label} | Типові сполучення клавіш для «{label}» |
| Deleted the old server copy on `{name}` | Стару копію сервера на `{name}` видалено |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | Видалення проєкту «`{name}`» прибере його й усі треди в ньому, зокрема архівні. Робочі копії залишаться на диску. |
| Disabling `{name}` failed | Не вдалося вимкнути `{name}` |
| Enabling `{name}` failed | Не вдалося ввімкнути `{name}` |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | Введи абсолютний шлях WSL до теки проєкту на `{name}`, наприклад /home/me/repo або /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | Введи абсолютний шлях Windows до теки проєкту на `{name}`, наприклад C:\\Users\\me\\repo. |
| Enter an absolute path on `{name}` to the project folder. | Введи абсолютний шлях до теки проєкту на `{name}`. |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | Усі машини й застосунки перемикаються на `{name}`. Скасувати перенесення вже не можна. |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | Усі треди проєкту «`{name}`» на `{name2}` можуть читати й змінювати цю теку. Вибери теку поза робочою копією проєкту. |
| Failed to update `{name}`. | Не вдалося оновити `{name}`. |
| Files named `{name}` | Файли з назвою `{name}` |
| Filter plugins by category: {label} | Фільтрувати плагіни за категорією: {label} |
| From the `{name}` plugin. | З плагіна `{name}`. |
| Global value for `{name}` | Глобальне значення `{name}` |
| Global variable `{name}` | Глобальна змінна `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | Якщо сервер не працює на `{name}`, перерви перенесення, щоб залишити сервер тут. Якщо цей сервер зупиниться, виконай bb server unlock на цьому комп’ютері. |
| Import `{n}` cookie<br>Import `{n}` cookies | Імпортувати cookie (`{n}`) |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | Імпортовано cookie з `{name}`: `{n}` |
| Install this `{name}` plugin from its listed npm package. | Встановити цей плагін маркетплейсу `{name}` з пакета npm, указаного в каталозі. |
| Install this `{name}` plugin from its listed source repository. | Встановити цей плагін маркетплейсу `{name}` з репозиторію вихідного коду, указаного в каталозі. |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | Встановлено в `{name}`, але його теки немає в PATH. Додай теку в PATH, щоб користуватися bb поза bb. |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | Встановлено в `{name}`. Ти можеш керувати bb з будь-якого термінала, як і агенти поза bb, наприклад Claude Code чи Codex. |
| Installed the bb CLI skills on `{name}` | Навички bb CLI встановлено на `{name}` |
| It isn’t compatible with this bb. `{name}` remains installed. | Несумісне з цим bb. Встановленою лишається версія `{name}`. |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | Потрібен bb `{name}`, запущено bb `{name2}`. Встановленою лишається версія `{name3}`. |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | Потрібен SDK плагінів bb `{name}`, запущено SDK `{name2}`. Встановленою лишається версія `{name3}`. |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | Вказано неприпустимий діапазон engines.bb "`{name}`". Встановленою лишається версія `{name2}`. |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | Вказано неприпустимий діапазон engines.bbPluginSdk "`{name}`". Встановленою лишається версія `{name2}`. |
| Kept as direct installs: `{name}` | Залишено як прямі встановлення: `{name}` |
| Last refresh failed: {message} | Останнє оновлення не вдалося: {message} |
| Line `{n}`: expected NAME=value. | Рядок `{n}`: очікується NAME=value. |
| Line `{n}`: unexpected text after closing quote. | Рядок `{n}`: зайвий текст після закривальної лапки. |
| Line `{n}`: unterminated " quote. | Рядок `{n}`: не закрито лапку ". |
| Line `{n}`: unterminated ' quote. | Рядок `{n}`: не закрито лапку '. |
| Marketplace to install `{name}` from | Маркетплейс для встановлення `{name}` |
| Moving server to `{name}` | Перенесення сервера на `{name}` |
| Needs version `{name}` or newer | Потрібна версія `{name}` або новіша |
| No cookies were imported from `{name}` | З `{name}` не імпортовано жодного cookie |
| No old server copy was left on `{name}` | На `{name}` не залишилося старої копії сервера |
| Nothing to update across `{n}` plugins. | Нічого оновлювати в усіх плагінах (`{n}`). |
| Plugin for {label} | Плагін для «{label}» |
| Remove "`{name}`" and all of its threads? This cannot be undone. | Видалити «`{name}`» і всі його треди? Цю дію не можна скасувати. |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | Прибрати «`{name}`» з bb і видалити його налаштування, секрети, збережені файли й розклади? Вихідні файли залишаться на диску. Щоб перенести його в іншу теку, встанови натомість новий шлях — так налаштування збережуться. |
| Remove "`{name}`" from this project? This cannot be undone. | Прибрати «`{name}`» з цього проєкту? Цю дію не можна скасувати. |
| Remove `{name}` approval | Прибрати дозвіл для `{name}` |
| Retry failed updates on `{name}` | Повторити невдалі оновлення на `{name}` |
| Retry on `{name}` now | Повторити на `{name}` зараз |
| Retry update to `{name}` | Повторити оновлення до `{name}` |
| Retry `{name}` update to `{name2}` | Повторити оновлення `{name}` до `{name2}` |
| Retrying the update on `{name}` | Повторне оновлення на `{name}` |
| Retrying the update on `{n}` machines | Повторне оновлення на машинах (`{n}`) |
| Review the update of `{name}` to `{name2}` | Переглянути оновлення `{name}` до `{name2}` |
| Revokes `{name}`'s access to this server. {label} | Відкликає доступ `{name}` до цього сервера. {label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | Виконай цю команду на `{name}`, щоб повернути машину в мережу. Її проєкти, середовища й історія збережуться. |
| Screenshot `{n}` of `{n2}` | Знімок екрана `{n}` з `{n2}` |
| Server moved to `{name}` | Сервер перенесено на `{name}` |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | Машина bb на цьому комп’ютері додала bb у `{name}`, який може запускати старіший bb. Встановлення замінить його цим. |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | Маркетплейс тепер указує діапазон `{name}`. Оновлення може містити несумісні зміни, тому bb не встановить його, доки ти його не переглянеш. |
| The marketplace now lists `{name}`. Review it to change the range and update. | Маркетплейс тепер указує діапазон `{name}`. Переглянь оновлення, щоб змінити діапазон і оновити. |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | Нова машина під’єднається до сервера bb на `{name}`. Не вимикай той комп’ютер, щоб нова машина могла працювати. |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | Сервер працює далі тут. Якщо сервер усе ж запустився на `{name}`, зупини його там. |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | Сервер перенесено з `{name}` на `{name2}`. Старі дані сервера залишилися на `{name}` і заблоковані, щоб bb не запустив із них сервер. Залиш їх як резервну копію або видали, коли новий сервер запрацює. |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | Сервер на `{name}` запускається. Ця сторінка відкриє `{name2}`, щойно він відповість. |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | Сервер на `{name}` запускається. Ця сторінка перепід’єднається, щойно він відповість. |
| The server restarted before the move to `{name}` finished, so nothing switched over. | Сервер перезапустився до завершення перенесення на `{name}`, тому нічого не перемкнулося. |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | Цей комп’ютер (`{name}`) — твій сервер bb. Додавай ноутбуки чи хмарні машини, які під’єднуються до нього й запускають агентів. Керувати машинами можна будь-коли в «Налаштування \> Машини». |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | Видалити «`{name}`» разом з його керованими файлами, налаштуваннями, секретами, збереженими файлами й розкладами? |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | Оновити всі CLI (`{n}`) |
| Update retry requested for `{name}` | Запитано повторне оновлення `{name}` |
| Update to `{name}` failed and was rolled back. | Оновлення до `{name}` не вдалося, його відкочено. |
| Updating bb on `{name}` | Оновлення bb на `{name}` |
| Updating `{n}` of `{n2}` | Оновлення `{n}` з `{n2}` |
| Value for variable `{n}` | Значення змінної `{n}` |
| Variable name `{n}` | Назва змінної `{n}` |
| View `{name}` update log | Відкрити журнал оновлення `{name}` |
| You, from `{name}` | Ти, з `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb не зміг активувати `{name}` і відновив `{name2}`. |
| bb `{name}` has no changelog in the app. | Для bb `{name}` у застосунку немає журналу змін. |
| {label} Nothing is ready, so bb falls back. | {label} Нічого не готово, тому bb використовує запасний варіант. |
| {label} Test failed: {message} | {label} Перевірка не вдалася: {message} |
| {label} The `{name}` plugin is not loaded. | {label} Плагін `{name}` не завантажено. |
| {label} Using `{name}`. | {label} Використовується `{name}`. |
| {label} Using `{name}`. Test failed: {message} | {label} Використовується `{name}`. Перевірка не вдалася: {message} |
| {message}. The last catalog bb validated is still in use. | {message}. Використовується останній каталог, перевірений bb. |
| `{n}` minutes | **1, 21, 31:** `{n}` хвилина<br>**2, 3, 4:** `{n}` хвилини<br>**0, 5, 6, 0.5:** `{n}` хвилин |
| `{n}` new commit on main<br>`{n}` new commits on main | **1, 21, 31:** `{n}` новий коміт у main<br>**2, 3, 4:** `{n}` нові коміти в main<br>**0, 5, 6, 0.5:** `{n}` нових комітів у main |
| `{n}` of `{n2}` machines | **1, 21, 31:** `{n}` з `{n2}` машини<br>**2, 3, 4:** `{n}` з `{n2}` машин<br>**0, 5, 6, 0.5:** `{n}` з `{n2}` машин |
| `{n}` other machines have nothing to update | Інших машин, де нічого оновлювати: `{n}` |
| `{n}` skipped | Пропущено: `{n}` |
| `{n}` skipped (`{name}`) | Пропущено: `{n}` (`{name}`) |
| `{n}` skipped (`{name}` and `{name2}`) | Пропущено: `{n}` (`{name}` і `{name2}`) |
| `{n}` skipped (`{name}` and `{n2}` more) | Пропущено: `{n}` (`{name}` і ще `{n2}`) |
| `{n}` unarchived threads on this machine: | Треди на цій машині поза архівом (`{n}`): |
| `{n}` variable found.<br>`{n}` variables found. | Знайдено змінних: `{n}`. |
| `{name}` (from bb) | `{name}` (з bb) |
| `{name}` (listed by the marketplace) | `{name}` (за даними маркетплейсу) |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}` (теги `{name2}`vX.Y.Z) |
| `{name}` authorization code | Код авторизації `{name}` |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | Машина `{name}` не підтвердила перехід, тому цей сервер лишається запущеним, але лише для читання. bb далі перевіряє й завершить перенесення, щойно `{name}` відповість. |
| `{name}` is available outside the version range `{name2}` this plugin follows. | Версія `{name}` доступна поза діапазоном `{name2}`, якого дотримується цей плагін. |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` перемикається на новий сервер. Ця сторінка відкриє його, щойно він буде готовий. |
| `{name}` isn’t compatible with this bb | Версія `{name}` несумісна з цим bb |
| `{name}` isn’t compatible with this bb. | Версія `{name}` несумісна з цим bb. |
| `{name}` screenshot `{n}` | `{name}`: знімок екрана `{n}` |
| `{name}` setup log copied | Журнал налаштування `{name}` скопійовано |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | `{name}` · імпортовано cookie: `{n}` |
| `{name}` — Previous version and data restored. | `{name}` — попередню версію й дані відновлено. |
| `{name}` — already installed | `{name}` — уже встановлено |
| `{name}`'s GitHub avatar | Аватар `{name}` на GitHub |
| `{name}`'s avatar | Аватар `{name}` |
| `{name}`, automatically | `{name}`, автоматично |
| · subdirectory `{name}` | · підкаталог `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} Перевірка: «`{name}`» від `{name2}` за `{n}` мс. |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} Використовується `{name}`. Перевірка: «`{name2}`» від `{name3}` за `{n}` мс. |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} Нічого не готово, тому bb використовує запасний варіант. Перевірка не вдалася: {message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} Плагін `{name}` не завантажено. Перевірка не вдалася: {message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | Сервер перенесено з `{name}` на `{name2}`. Старі дані сервера залишилися на `{name}` і заблоковані, щоб bb не запустив із них сервер. Залиш їх як резервну копію або видали, коли новий сервер запрацює. Щоб видалити їх, машина `{name}` має бути в мережі. |
| Plugin for `{name}` code blocks | Плагін для блоків коду `{name}` |
| Plugin for .`{name}` files | Плагін для файлів .`{name}` |
| Address and search bar (`{name}`) | Рядок адреси й пошуку (`{name}`) |
| Find in page (`{name}`) | Знайти на сторінці (`{name}`) |
| The browser could not reach `{name}`. Start the server, then reload. | Браузеру не вдалося під’єднатися до `{name}`. Запусти сервер і перезавантаж сторінку. |
| Toggle sidebar (`{name}`) | Показати/приховати бічну панель (`{name}`) |
| BB request timed out after `{n}` seconds. | **1, 21, 31:** Час очікування запиту до bb минув через `{n}` секунду.<br>**2, 3, 4:** Час очікування запиту до bb минув через `{n}` секунди.<br>**0, 5, 6, 0.5:** Час очікування запиту до bb минув через `{n}` секунд. |
| BB request timed out after `{n}` ms. | Час очікування запиту до bb минув через `{n}` мс. |
| Blocked by the "`{name}`" plugin: {message} | Заблоковано плагіном «`{name}`»: {message} |
| {message} Disable that plugin to continue. | {message} Вимкни цей плагін, щоб продовжити. |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | Видалено невикористаних версій плагінів із кешу: `{n}`. |
| Freed `{n}` B | Звільнено `{n}` Б |
| Freed `{n}` KB | Звільнено `{n}` КБ |
| Freed `{n}` MB | Звільнено `{n}` МБ |
| Freed `{n}` GB | Звільнено `{n}` ГБ |
| Failed to open target: HTTP `{n}` | Не вдалося відкрити застосунок: HTTP `{n}` |
| Request failed with status `{n}` | Запит завершився помилкою, статус `{n}` |
| The clipboard image request failed with `{n}` | Запит зображення для буфера обміну завершився помилкою `{n}` |
| Name must be `{n}` characters or fewer. | **1, 21, 31:** Назва має бути не довшою за `{n}` символ.<br>**2, 3, 4:** Назва має бути не довшою за `{n}` символи.<br>**0, 5, 6, 0.5:** Назва має бути не довшою за `{n}` символів. |
| `{name}` (`{n}`MB) is too large to upload over this connection | Файл `{name}` (`{n}` МБ) завеликий для завантаження через це з’єднання |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | Файл `{name}` має `{n}` МБ — більше за ліміт вкладень у `{n2}` МБ |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | **1, 21, 31:** Застосовується до `{n}` дочірнього треду<br>**2, 3, 4:** Застосовується до `{n}` дочірніх тредів<br>**0, 5, 6, 0.5:** Застосовується до `{n}` дочірніх тредів |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | **1, 21, 31:** Оновлення, коли жоден тред не виконуватиметься протягом `{n}` хвилини<br>**2, 3, 4:** Оновлення, коли жоден тред не виконуватиметься протягом `{n}` хвилин<br>**0, 5, 6, 0.5:** Оновлення, коли жоден тред не виконуватиметься протягом `{n}` хвилин |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | Оновлення, коли жоден тред не виконуватиметься протягом `{n}` хв (виконується: `{n2}`) |
| `{n}` threads are running. Updating restarts bb and interrupts them. | **1, 21, 31:** Виконується `{n}` тред. Оновлення перезапустить bb і перерве їх.<br>**2, 3, 4:** Виконуються `{n}` треди. Оновлення перезапустить bb і перерве їх.<br>**0, 5, 6, 0.5:** Виконується `{n}` тредів. Оновлення перезапустить bb і перерве їх. |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | **1, 21, 31:** Виконується `{n}` тред. Оновлення перезапустить bb, а треди продовжаться після оновлення.<br>**2, 3, 4:** Виконуються `{n}` треди. Оновлення перезапустить bb, а треди продовжаться після оновлення.<br>**0, 5, 6, 0.5:** Виконується `{n}` тредів. Оновлення перезапустить bb, а треди продовжаться після оновлення. |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | «`{name}`» (`{name2}`) більше не працює, тому bb показав заголовок «{label}». |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | «`{name}`» (`{name2}`) більше не працює, тому bb показав «{label}». |
| The `{name}` plugin's thread list stopped working. | Список тредів плагіна `{name}` перестав працювати. |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | Список тредів плагіна `{name}` перестав працювати; до перезавантаження показується «{label}». |
| The `{name}` plugin's composer stopped working. | Поле введення плагіна `{name}` перестало працювати. |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | Поле введення плагіна `{name}` перестало працювати; до перезавантаження показується «{label}». |
| Command exited with code `{n}` | Команда завершилася з кодом `{n}` |
| Command exited after signal `{name}` | Команда завершилася за сигналом `{name}` |
| Couldn't set up `{name}` on `{name2}`. | Не вдалося налаштувати `{name}` на `{name2}`. |
| That folder no longer exists on `{name}`. | Цієї теки більше немає на `{name}`. |
| Use an existing folder on `{name}` | Використати наявну теку на `{name}` |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | На `{name}` ще немає цього проєкту. Вибери, як перенести його туди, — це робиться один раз. |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | На `{name}` ще немає цього проєкту. Вкажи теку проєкту на `{name}` — це робиться один раз. |
| Show threads under `{name}` | Показати треди «`{name}`» |
| Hide threads under `{name}` | Приховати треди «`{name}`» |
| Needs update · daemon protocol `{n}` · server protocol 297 | Потрібне оновлення · протокол демона `{n}` · протокол сервера 297 |
| `{name}` has no model to use yet | У `{name}` поки немає моделі для роботи |
| `{name}` input control crashed. | Збій елемента введення `{name}`. |
| `{name}` needs its plugin's control | Для `{name}` потрібен елемент керування його плагіна |
| `{name}` needs its plugin's control. | Для `{name}` потрібен елемент керування його плагіна. |
| Choose at least `{n}` options. | **1, 21, 31:** Вибери щонайменше `{n}` варіант.<br>**2, 3, 4:** Вибери щонайменше `{n}` варіанти.<br>**0, 5, 6, 0.5:** Вибери щонайменше `{n}` варіантів. |
| Choose at most `{n}` options. | **1, 21, 31:** Вибери не більше ніж `{n}` варіант.<br>**2, 3, 4:** Вибери не більше ніж `{n}` варіанти.<br>**0, 5, 6, 0.5:** Вибери не більше ніж `{n}` варіантів. |
| Enter at least `{n}` characters. | **1, 21, 31:** Введи щонайменше `{n}` символ.<br>**2, 3, 4:** Введи щонайменше `{n}` символи.<br>**0, 5, 6, 0.5:** Введи щонайменше `{n}` символів. |
| Enter at most `{n}` characters. | **1, 21, 31:** Введи не більше ніж `{n}` символ.<br>**2, 3, 4:** Введи не більше ніж `{n}` символи.<br>**0, 5, 6, 0.5:** Введи не більше ніж `{n}` символів. |
| Enter a value of at least `{n}`. | Введи значення не менше ніж `{n}`. |
| Enter a value of at most `{n}`. | Введи значення не більше ніж `{n}`. |
| Source: `{n}` selected | Джерело: вибрано `{n}` |
| `{n}` updates available | **1, 21, 31:** Є `{n}` оновлення<br>**2, 3, 4:** Є `{n}` оновлення<br>**0, 5, 6, 0.5:** Є `{n}` оновлень |
| Enter a value of at least -`{n}`. | Введи значення не менше ніж -`{n}`. |
| Enter a value of at most -`{n}`. | Введи значення не більше ніж -`{n}`. |
| Last used `{n}`m ago | Востаннє використано `{n}` хв тому |
| Last used `{n}`h ago | Востаннє використано `{n}` год тому |
| Last used `{n}`d ago | Востаннє використано `{n}` дн. тому |
| Last moved `{n}`m ago | Останнє перенесення: `{n}` хв тому |
| Last moved `{n}`h ago | Останнє перенесення: `{n}` год тому |
| Last moved `{n}`d ago | Останнє перенесення: `{n}` дн. тому |
| Last moved `{n}`m ago · `{n2}` moving | Останнє перенесення: `{n}` хв тому · переноситься: `{n2}` |
| Last moved `{n}`h ago · `{n2}` moving | Останнє перенесення: `{n}` год тому · переноситься: `{n2}` |
| Last moved `{n}`d ago · `{n2}` moving | Останнє перенесення: `{n}` дн. тому · переноситься: `{n2}` |
| scanned `{n}`m ago | проскановано `{n}` хв тому |
| scanned `{n}`h ago | проскановано `{n}` год тому |
| scanned `{n}`d ago | проскановано `{n}` дн. тому |
| Offline · last seen `{n}`m ago | Не в мережі · була в мережі `{n}` хв тому |
| Offline · last seen `{n}`h ago | Не в мережі · була в мережі `{n}` год тому |
| Offline · last seen `{n}`d ago | Не в мережі · була в мережі `{n}` дн. тому |
| Last moved just now · `{n}` moving | Останнє перенесення: щойно · переноситься: `{n}` |
| `{n}` KB | `{n}` КБ |
| `{n}` MB | `{n}` МБ |
| `{n}` GB | `{n}` ГБ |
| `{n}` TB | `{n}` ТБ |
| `{n}` B free | Вільно `{n}` Б |
| `{n}` KB free | Вільно `{n}` КБ |
| `{n}` MB free | Вільно `{n}` МБ |
| `{n}` GB free | Вільно `{n}` ГБ |
| `{n}` TB free | Вільно `{n}` ТБ |
| `{n}` B freed | Звільнено `{n}` Б |
| `{n}` KB freed | Звільнено `{n}` КБ |
| `{n}` MB freed | Звільнено `{n}` МБ |
| `{n}` GB freed | Звільнено `{n}` ГБ |
| `{n}` TB freed | Звільнено `{n}` ТБ |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | **1, 21, 31:** `{n}` Б у `{n2}` треді<br>**2, 3, 4:** `{n}` Б у `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` Б у `{n2}` тредах |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | **1, 21, 31:** `{n}` КБ у `{n2}` треді<br>**2, 3, 4:** `{n}` КБ у `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` КБ у `{n2}` тредах |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | **1, 21, 31:** `{n}` МБ у `{n2}` треді<br>**2, 3, 4:** `{n}` МБ у `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` МБ у `{n2}` тредах |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | **1, 21, 31:** `{n}` ГБ у `{n2}` треді<br>**2, 3, 4:** `{n}` ГБ у `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` ГБ у `{n2}` тредах |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | **1, 21, 31:** `{n}` ТБ у `{n2}` треді<br>**2, 3, 4:** `{n}` ТБ у `{n2}` тредах<br>**0, 5, 6, 0.5:** `{n}` ТБ у `{n2}` тредах |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | **1, 21, 31:** `{n}` Б в `{n2}` екземплярі розробки<br>**2, 3, 4:** `{n}` Б в `{n2}` екземплярах розробки<br>**0, 5, 6, 0.5:** `{n}` Б в `{n2}` екземплярах розробки |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | **1, 21, 31:** `{n}` КБ в `{n2}` екземплярі розробки<br>**2, 3, 4:** `{n}` КБ в `{n2}` екземплярах розробки<br>**0, 5, 6, 0.5:** `{n}` КБ в `{n2}` екземплярах розробки |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | **1, 21, 31:** `{n}` МБ в `{n2}` екземплярі розробки<br>**2, 3, 4:** `{n}` МБ в `{n2}` екземплярах розробки<br>**0, 5, 6, 0.5:** `{n}` МБ в `{n2}` екземплярах розробки |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | **1, 21, 31:** `{n}` ГБ в `{n2}` екземплярі розробки<br>**2, 3, 4:** `{n}` ГБ в `{n2}` екземплярах розробки<br>**0, 5, 6, 0.5:** `{n}` ГБ в `{n2}` екземплярах розробки |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | **1, 21, 31:** `{n}` ТБ в `{n2}` екземплярі розробки<br>**2, 3, 4:** `{n}` ТБ в `{n2}` екземплярах розробки<br>**0, 5, 6, 0.5:** `{n}` ТБ в `{n2}` екземплярах розробки |
| Moved `{n}`m ago · `{n2}` B | Перенесено `{n}` хв тому · `{n2}` Б |
| Moved `{n}`h ago · `{n2}` B | Перенесено `{n}` год тому · `{n2}` Б |
| Moved `{n}`d ago · `{n2}` B | Перенесено `{n}` дн. тому · `{n2}` Б |
| Moved just now · `{n}` B | Перенесено щойно · `{n}` Б |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | Тредів: `{n}` · `{n2}` Б |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | Збігів: `{n}` · `{n2}` Б |
| Moved `{n}`m ago · `{n2}` KB | Перенесено `{n}` хв тому · `{n2}` КБ |
| Moved `{n}`h ago · `{n2}` KB | Перенесено `{n}` год тому · `{n2}` КБ |
| Moved `{n}`d ago · `{n2}` KB | Перенесено `{n}` дн. тому · `{n2}` КБ |
| Moved just now · `{n}` KB | Перенесено щойно · `{n}` КБ |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | Тредів: `{n}` · `{n2}` КБ |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | Збігів: `{n}` · `{n2}` КБ |
| Moved `{n}`m ago · `{n2}` MB | Перенесено `{n}` хв тому · `{n2}` МБ |
| Moved `{n}`h ago · `{n2}` MB | Перенесено `{n}` год тому · `{n2}` МБ |
| Moved `{n}`d ago · `{n2}` MB | Перенесено `{n}` дн. тому · `{n2}` МБ |
| Moved just now · `{n}` MB | Перенесено щойно · `{n}` МБ |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | Тредів: `{n}` · `{n2}` МБ |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | Збігів: `{n}` · `{n2}` МБ |
| Moved `{n}`m ago · `{n2}` GB | Перенесено `{n}` хв тому · `{n2}` ГБ |
| Moved `{n}`h ago · `{n2}` GB | Перенесено `{n}` год тому · `{n2}` ГБ |
| Moved `{n}`d ago · `{n2}` GB | Перенесено `{n}` дн. тому · `{n2}` ГБ |
| Moved just now · `{n}` GB | Перенесено щойно · `{n}` ГБ |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | Тредів: `{n}` · `{n2}` ГБ |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | Збігів: `{n}` · `{n2}` ГБ |
| Moved `{n}`m ago · `{n2}` TB | Перенесено `{n}` хв тому · `{n2}` ТБ |
| Moved `{n}`h ago · `{n2}` TB | Перенесено `{n}` год тому · `{n2}` ТБ |
| Moved `{n}`d ago · `{n2}` TB | Перенесено `{n}` дн. тому · `{n2}` ТБ |
| Moved just now · `{n}` TB | Перенесено щойно · `{n}` ТБ |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | Тредів: `{n}` · `{n2}` ТБ |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | Збігів: `{n}` · `{n2}` ТБ |
| `{n}` day<br>`{n}` days | **1, 21, 31:** `{n}` день<br>**2, 3, 4:** `{n}` дні<br>**0, 5, 6, 0.5:** `{n}` днів |
| `{n}` week<br>`{n}` weeks | **1, 21, 31:** `{n}` тиждень<br>**2, 3, 4:** `{n}` тижні<br>**0, 5, 6, 0.5:** `{n}` тижнів |
| `{n}` year<br>`{n}` years | **1, 21, 31:** `{n}` рік<br>**2, 3, 4:** `{n}` роки<br>**0, 5, 6, 0.5:** `{n}` років |
| `{n}` worktree<br>`{n}` worktrees | **1, 21, 31:** `{n}` робоче дерево<br>**2, 3, 4:** `{n}` робочі дерева<br>**0, 5, 6, 0.5:** `{n}` робочих дерев |
| `{n}` instance<br>`{n}` instances | **1, 21, 31:** `{n}` екземпляр<br>**2, 3, 4:** `{n}` екземпляри<br>**0, 5, 6, 0.5:** `{n}` екземплярів |
| `{n}` development instance<br>`{n}` development instances | **1, 21, 31:** `{n}` екземпляр розробки<br>**2, 3, 4:** `{n}` екземпляри розробки<br>**0, 5, 6, 0.5:** `{n}` екземплярів розробки |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | **1, 21, 31:** `{n}` незакомічена зміна<br>**2, 3, 4:** `{n}` незакомічені зміни<br>**0, 5, 6, 0.5:** `{n}` незакомічених змін |
| `{n}` commit on no branch<br>`{n}` commits on no branch | **1, 21, 31:** `{n}` коміт поза гілками<br>**2, 3, 4:** `{n}` коміти поза гілками<br>**0, 5, 6, 0.5:** `{n}` комітів поза гілками |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | Незакомічених змін: `{n}` · комітів поза гілками: `{n2}` |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | **1, 21, 31:** Видалити `{n}` робочу копію<br>**2, 3, 4:** Видалити `{n}` робочі копії<br>**0, 5, 6, 0.5:** Видалити `{n}` робочих копій |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | **1, 21, 31:** Видалити `{n}` робоче дерево<br>**2, 3, 4:** Видалити `{n}` робочі дерева<br>**0, 5, 6, 0.5:** Видалити `{n}` робочих дерев |
| Remove all `{n}` | Видалити всі (`{n}`) |
| Keep the `{n}` with changes | Залишити зі змінами (`{n}`) |
| `{n}` storage action completed<br>`{n}` storage actions completed | Виконано дій зі сховищем: `{n}` |
| `{n}` instance deleted<br>`{n}` instances deleted | Видалено екземплярів: `{n}` |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | Видалено екземплярів: `{n}` · звільнено {label} |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | Остання перевірка: {label} · в архів: `{n}` · у холодне сховище: `{n2}` · видалено: `{n3}` |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | Остання перевірка: {label} · в архів: `{n}` · у холодне сховище: `{n2}` · видалено: `{n3}` · з помилкою: `{n4}` |
| Nothing moved yet · `{n}` moving | Поки нічого не перенесено · переноситься: `{n}` |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | Не можна очистити: робоча копія `{name}` належить середовищу, яке залишається відкритим. Спершу видали це середовище. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | Не можна очистити: робочу копію `{name}` ще використовує «`{name2}`». Спершу архівуй цю роботу або перенеси її. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | **1, 21, 31:** Не можна очистити: робочу копію `{name}` ще використовують «`{name2}`» і ще `{n}` тред. Спершу архівуй цю роботу або перенеси її.<br>**2, 3, 4:** Не можна очистити: робочу копію `{name}` ще використовують «`{name2}`» і ще `{n}` треди. Спершу архівуй цю роботу або перенеси її.<br>**0, 5, 6, 0.5:** Не можна очистити: робочу копію `{name}` ще використовують «`{name2}`» і ще `{n}` тредів. Спершу архівуй цю роботу або перенеси її. |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | Очистити збережені файли будь-якого розміру в архівованих тредах (`{n}`). Закріплені й запущені треди пропускаються. Розмови й завантажені вкладення зберігаються. |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | Видалити файли від 10 МБ в архівованих тредах (`{n}`). Менші файли й історія розмови збережуться. Закріплені треди пропускаються. Це не можна скасувати. |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | Видалити їхні бази даних, журнали й файли тредів. Робочі копії вихідного коду збережуться. Сервери розробки, що працювали під час останнього сканування, спершу буде зупинено (`{n}`). Це не можна скасувати. |
| Delete `{name}` from cold storage permanently | Видалити «`{name}`» з холодного сховища назавжди |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | Видалити великі файли (`{n}`, {label})? |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | Видалити {label} збережених файлів в архівованих тредах (`{n}`) на цій машині. Розмови й завантажені вкладення збережуться. Закріплені й запущені треди пропускаються. Це не можна скасувати. |
| Free up {label} from archived threads | Звільнити {label} в архівованих тредах |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | Залишено, бо в ньому є незакомічені зміни (`{n}`) |
| No threads in cold storage match “`{name}`”. | У холодному сховищі немає тредів за запитом «`{name}`». |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | Видалити залишені робочі копії (`{n}`, {label})? |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | Видалити екземпляри розробки (`{n}`, {label})? |
| Remove {label} of orphaned storage? | Видалити {label} осиротілих даних? |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | Видалити робочі дерева (`{n}`, {label})? |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | Видалити робочі дерева, які не використовувалися {label} (`{n}`, {label2})? |
| Remove “`{name}`” anyway ({label})? | Усе одно видалити «`{name}`» ({label})? |
| Stop and remove “`{name}`” ({label})? | Зупинити й видалити «`{name}`» ({label})? |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | Екземпляри розробки в \~/.bb-dev, чиєї робочої копії вихідного коду більше немає: `{n}`. Сервери, які ще працюють із них, зупиняються перед видаленням. |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | Файлів від 10 МБ: `{n}`, в архівованих тредах: `{n2}`. Менші файли й історія розмови зберігаються. |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | Файлів від 10 МБ у сховищі архівованих тредів: `{n}` (тредів: `{n2}`). Під час видалення менші файли, як-от звіти, збережуться, а історія розмови не зачіпається. |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | У деяких із них є незакомічені зміни (`{n}`), їх буде втрачено під час видалення. Їхні гілки збережуться. Це не можна скасувати. |
| · `{n}` with uncommitted changes | · з незакоміченими змінами: `{n}` |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | Вкладення «`{name}`» буде видалено назавжди. Посилання на нього в описі завдання теж буде видалено. Цю дію не можна скасувати. |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | Тред «`{name}`» більше не буде вказано в цьому завданні. Сам тред не видаляється; прив’язати його знову можна командою bb tasks attach. |
| Delete folder “`{name}`”? | Видалити теку «`{name}`»? |
| Delete label “`{name}`”? | Видалити мітку «`{name}`»? |
| Folder “`{name}`” was already deleted. | Теку «`{name}`» уже видалено. |
| Could not load the folder's contents: {message} | Не вдалося завантажити вміст теки: {message} |
| Sub-task of `{name}`-`{n}`… | Підзавдання для `{name}`-`{n}`… |
| `{n}` agents | **1, 21, 31:** `{n}` агент<br>**2, 3, 4:** `{n}` агенти<br>**0, 5, 6, 0.5:** `{n}` агентів |
| `{n}` agents working | **1, 21, 31:** `{n}` агент працює<br>**2, 3, 4:** `{n}` агенти працюють<br>**0, 5, 6, 0.5:** `{n}` агентів працюють |
| `{n}` labels | **1, 21, 31:** `{n}` мітка<br>**2, 3, 4:** `{n}` мітки<br>**0, 5, 6, 0.5:** `{n}` міток |
| `{n}` open tasks | **1, 21, 31:** `{n}` відкрите завдання<br>**2, 3, 4:** `{n}` відкриті завдання<br>**0, 5, 6, 0.5:** `{n}` відкритих завдань |
| Worktree · `{name}` · `{name2}` | Робоче дерево · `{name}` · `{name2}` |
| Worktree · `{name}` · default | Робоче дерево · `{name}` · типово |
| Worktree · default · `{name}` | Робоче дерево · типово · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Пул-реквест #`{n}`: `{name}` (відкрито) |
| Pull request #`{n}`: `{name}` (Draft) | Пул-реквест #`{n}`: `{name}` (чернетка) |
| Pull request #`{n}`: `{name}` (Merged) | Пул-реквест #`{n}`: `{name}` (злито) |
| Pull request #`{n}`: `{name}` (Closed) | Пул-реквест #`{n}`: `{name}` (закрито) |
| Over the 25 MB attachment limit (`{n}` MB) | Перевищено ліміт вкладення 25 МБ (`{n}` МБ) |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | Коментар опубліковано, але не вдалося вивантажити вкладення: `{n}`. Повтори нижче. |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | Використовується в завданнях: `{n}`. Після видалення мітку буде з них знято. |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | **1, 21, 31:** `{n}` проєкт буде переміщено на верхній рівень. Завдання не видаляються.<br>**2, 3, 4:** `{n}` проєкти буде переміщено на верхній рівень. Завдання не видаляються.<br>**0, 5, 6, 0.5:** `{n}` проєктів буде переміщено на верхній рівень. Завдання не видаляються. |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | **1, 21, 31:** `{n}` підтеку буде переміщено на верхній рівень. Завдання не видаляються.<br>**2, 3, 4:** `{n}` підтеки буде переміщено на верхній рівень. Завдання не видаляються.<br>**0, 5, 6, 0.5:** `{n}` підтек буде переміщено на верхній рівень. Завдання не видаляються. |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | На верхній рівень буде переміщено проєкти (`{n}`) і підтеки (`{n2}`). Завдання не видаляються. |
| Could not create a note: {message} | Не вдалося створити нотатку: {message} |
| Could not delete `{name}`: {message} | Не вдалося видалити `{name}`: {message} |
| Could not move `{name}`: {message} | Не вдалося перемістити `{name}`: {message} |
| Could not reorder files: {message} | Не вдалося змінити порядок файлів: {message} |
| Could not save a copy: {message} | Не вдалося зберегти копію: {message} |
| Moved `{name}`, but could not preserve its drop position: {message} | Переміщено: `{name}`. Не вдалося зберегти місце, куди його перетягнули: {message} |
| Invalid vault path: `{name}` | Неприпустимий шлях у сховищі: `{name}` |
| Changes · `{n}` worktrees | **1, 21, 31:** Зміни · `{n}` робоче дерево<br>**2, 3, 4:** Зміни · `{n}` робочі дерева<br>**0, 5, 6, 0.5:** Зміни · `{n}` робочих дерев |
| All changes: `{n}` file<br>All changes: `{n}` files | **1, 21, 31:** Усі зміни: `{n}` файл<br>**2, 3, 4:** Усі зміни: `{n}` файли<br>**0, 5, 6, 0.5:** Усі зміни: `{n}` файлів |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | Усі зміни — файлів: `{n}`, +`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | **1, 21, 31:** Усі зміни в робочих деревах (`{n}`): `{n2}` файл<br>**2, 3, 4:** Усі зміни в робочих деревах (`{n}`): `{n2}` файли<br>**0, 5, 6, 0.5:** Усі зміни в робочих деревах (`{n}`): `{n2}` файлів |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | Усі зміни в робочих деревах (`{n}`) — файлів: `{n2}`, +`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | Змінені файли ({label}): `{n}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | Змінені файли ({label}): `{n}`, +`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | Змінені файли ({label}): `{n}`, призупинено: `{n2}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | Змінені файли ({label}): `{n}`, +`{n2}` -`{n3}`, призупинено: `{n4}` |
| Couldn't refresh: {message}. Showing the last known status. | Не вдалося оновити: {message}. Показано останній відомий статус. |
| No local changes relative to `{name}`. | Немає локальних змін відносно `{name}`. |
| Show image preview for `{name}` | Показати попередній перегляд зображення `{name}` |
| Show raw SVG diff for `{name}` | Показати сирий SVG-диф `{name}` |
| `{n}` more file not shown<br>`{n}` more files not shown | **1, 21, 31:** Ще `{n}` файл не показано<br>**2, 3, 4:** Ще `{n}` файли не показано<br>**0, 5, 6, 0.5:** Ще `{n}` файлів не показано |
| Open BB thread `{name}` | Відкрити тред BB `{name}` |
| No open pull requests in `{name}`. | Немає відкритих пул-реквестів у `{name}`. |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI не вдалося з’єднатися з GitHub. Перевір мережу або в’язку ключів; плагін повторить спробу сам. ({message}) |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI недоступний або не автентифікований. Встанови його з cli.github.com, виконай \`gh auth login\` і перезавантаж плагін. ({message}) |
| `{n}` pull request<br>`{n}` pull requests | **1, 21, 31:** `{n}` пул-реквест<br>**2, 3, 4:** `{n}` пул-реквести<br>**0, 5, 6, 0.5:** `{n}` пул-реквестів |
| `{n}` failing | **1, 21, 31:** `{n}` з помилкою<br>**2, 3, 4:** `{n}` з помилками<br>**0, 5, 6, 0.5:** `{n}` з помилками |
| `{n}` running | **1, 21, 31:** `{n}` виконується<br>**2, 3, 4:** `{n}` виконуються<br>**0, 5, 6, 0.5:** `{n}` виконуються |
| `{n}` uploading | **1, 21, 31:** `{n}` вивантажується<br>**2, 3, 4:** `{n}` вивантажуються<br>**0, 5, 6, 0.5:** `{n}` вивантажуються |
| · `{n}` passed | · пройдено: `{n}` |
| · `{n}` passed, `{n2}` failed | · пройдено: `{n}`, не пройдено: `{n2}` |
| · `{n}` passed, `{n2}` pending | · пройдено: `{n}`, очікують: `{n2}` |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · пройдено: `{n}`, не пройдено: `{n2}`, очікують: `{n3}` |
| · `{n}` paused | · `{n}` призупинено |
| Couldn't load automation: {message} | Не вдалося завантажити автоматизацію: {message} |
| Failed to delete automation: {message} | Не вдалося видалити автоматизацію: {message} |
| Failed to run automation: {message} | Не вдалося запустити автоматизацію: {message} |
| Failed to update automation: {message} | Не вдалося оновити автоматизацію: {message} |
| Failed to pause automation: {message} | Не вдалося призупинити автоматизацію: {message} |
| Failed to resume automation: {message} | Не вдалося відновити автоматизацію: {message} |
| No automations match "`{name}`" | Немає автоматизацій, що відповідають «`{name}`» |
| No automations match "`{name}`" with these filters. | Немає автоматизацій, що відповідають «`{name}`» з цими фільтрами. |
| Working directory: \~`{name}` | Робочий каталог: \~`{name}` |
| Working directory: /`{name}` | Робочий каталог: /`{name}` |
| `{n}` env var<br>`{n}` env vars | **1, 21, 31:** `{n}` змінна середовища<br>**2, 3, 4:** `{n}` змінні середовища<br>**0, 5, 6:** `{n}` змінних середовища<br>**0.5:** `{n}` змінної середовища |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | **1, 21, 31:** `{n}` змінна середовища: `{name}`<br>**2, 3, 4:** `{n}` змінні середовища: `{name}`<br>**0, 5, 6:** `{n}` змінних середовища: `{name}`<br>**0.5:** `{n}` змінної середовища: `{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` з `{n3}` |
| Agents in `{name}`, and nowhere else. | Агенти в проєкті «`{name}`» і більше ніде. |
| Imported `{n}`. | Імпортовано: `{n}`. |
| `{n}` of `{n2}` tools. | **1, 21, 31:** `{n}` з `{n2}` інструмента.<br>**2, 3, 4:** `{n}` з `{n2}` інструментів.<br>**0, 5, 6:** `{n}` з `{n2}` інструментів.<br>**0.5:** `{n}` з `{n2}` інструмента. |
| The sign-ins could not be read: {message} | Не вдалося прочитати список входів: {message} |
| Threads that use this account switch to `{name}`. | Треди, що використовують цей обліковий запис, перейдуть на `{name}`. |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | Цей сервер запущено з треду на `{name}`. Увімкни, щоб надсилати запити Claude і Codex до його пулу замість облікових записів нижче. |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | На `{name}` зараз немає доступних облікових записів, тому туди нічого не надсилається. Запити використовують власні облікові дані кожного провайдера. |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Запити Claude і Codex надсилаються до пулу на `{name}`. Поки це ввімкнено, облікові записи цього сервера не використовуються. |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Запити Claude надсилаються до пулу на `{name}`. У Codex там немає облікових записів, тому його запити використовують власні облікові дані. |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Запити Codex надсилаються до пулу на `{name}`. У Claude там немає облікових записів, тому його запити використовують власні облікові дані. |
| Image `{n}` | Образ `{n}` |
| Image `{n}` name | Назва образу `{n}` |
| Preset `{n}` name | Назва пресета `{n}` |
| Preset `{n}` CPU | CPU пресета `{n}` |
| Preset `{n}` memory MiB | Пам’ять пресета `{n}`, МіБ |
| Image `{n}` Dockerfile | Dockerfile образу `{n}` |
| Image `{n}` Modal image ID | ID образу Modal для образу `{n}` |
| Image `{n}` source | Джерело образу `{n}` |
| Copy share URL for port `{n}` | Копіювати URL спільного порту `{n}` |
| Revoke all (`{n}`) shared ports on `{name}` | Відкликати всі спільні порти на `{name}` (`{n}`) |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | Твій обліковий запис `{name}` досяг ліміту пристроїв. Щоб сполучити цей телефон, відклич на панелі керування пристрій, яким більше не користуєшся. |
| · `{n}` viewing remotely | · віддалено переглядають: `{n}` |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | Хост `{name}` видалено. Щоб прибрати цей спільний доступ, виконай \`bb connect unexpose `{n}` --host `{name}`\`. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Не вдається відкрити спільний доступ до порту `{n}` з хоста «`{name}`» (`{name2}`): цей хост не має облікових даних машини bb connect. Зареєструй його через Connect у «Налаштування \> Машини». |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Не вдається відкрити спільний доступ до порту `{n}` з хоста «`{name}`» (`{name2}`): цей хост зараз не під’єднано. Під’єднай хост до мережі й спробуй знову. |
| Failed to send to main thread: {message} | Не вдалося надіслати в основний тред: {message} |
| Failed to start side chat: {message} | Не вдалося запустити бічний чат: {message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | Дає bb приватну HTTPS-адресу `{name}`. Відкрити її можуть лише пристрої у твоєму tailnet. |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | Дати цьому треду власне робоче дерево `{name}` від типової гілки цього репозиторію, назване як гілка треду, замість спільної папки |
| History unavailable: {message} | Історія недоступна: {message} |
| Starred `{n}`m ago | Додано в обране `{n}` хв тому |
| Starred `{n}`h ago | Додано в обране `{n}` год тому |
| Starred `{n}`d ago | Додано в обране `{n}` дн. тому |
| Used `{n}`m ago | Використано `{n}` хв тому |
| Used `{n}`h ago | Використано `{n}` год тому |
| Used `{n}`d ago | Використано `{n}` дн. тому |
| PDF request failed with status `{n}`. | Запит PDF не виконано: статус `{n}`. |
| The registry could not be reached: {message} | Не вдалося зв’язатися з реєстром: {message} |
| Showing a saved copy. The registry could not be reached: {message} | Показано збережену копію. Не вдалося зв’язатися з реєстром: {message} |
| `{n}` tokens | **1, 21, 31:** `{n}` токен<br>**2, 3, 4:** `{n}` токени<br>**0, 5, 6, 0.5:** `{n}` токенів |
| `{n}` / `{n2}` tokens | **1, 21, 31:** `{n}` / `{n2}` токен<br>**2, 3, 4:** `{n}` / `{n2}` токени<br>**0, 5, 6, 0.5:** `{n}` / `{n2}` токенів |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | **1, 21, 31:** Ще, Завдання: `{n}` відкрите завдання<br>**2, 3, 4:** Ще, Завдання: `{n}` відкриті завдання<br>**0, 5, 6, 0.5:** Ще, Завдання: `{n}` відкритих завдань |
| Building the `{name}` Modal image (first launch)… | Збирання образу Modal «`{name}`» (перший запуск)… |
| Preparing the `{name}` Modal image… | Підготовка образу Modal «`{name}`»… |
| Using the `{name}` Modal image… | Використовується образ Modal «`{name}`»… |
| Codex authorization failed (HTTP `{n}`). Start again. | Авторизація Codex не вдалася (HTTP `{n}`). Почни знову. |
| Codex token exchange failed (HTTP `{n}`). Start again. | Обмін токенами Codex не вдався (HTTP `{n}`). Почни знову. |
| Listening for OpenRouter OAuth callback on `{name}` | Очікування зворотного виклику OAuth від OpenRouter на `{name}` |
| An agent in this thread wants to use `{name}`. | Агент у цьому треді хоче використати `{name}`. |
| It goes to `{name}` only; the agent never sees it. | Значення надсилається лише на `{name}`; агент його не бачить. |
| This directory belongs to environment `{name}`; reuse that environment instead. | Ця тека належить середовищу `{name}`; використай це середовище. |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | Для цієї адреси увімкнено Tailscale Funnel, тож bb доступний будь-кому в інтернеті. Вимкни його командою \`tailscale funnel --https=`{n}` off\`. |
| `{n}` checkouts couldn’t be removed. First error: {message} | Не вдалося видалити робочі копії (`{n}`). Перша помилка: {message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | Використовуй формат «owner/repo» для кожного запису. Некоректні: `{name}` |
| bb cloud answered HTTP `{n}` | bb cloud відповів HTTP `{n}` |
| Path does not exist: `{name}` | Шлях не існує: `{name}` |
| Path is not a git repository: `{name}` | Шлях не є git-репозиторієм: `{name}` |
| Environment not found: `{name}` | Середовище не знайдено: `{name}` |
| Folder path no longer exists: `{name}` | Шлях до теки більше не існує: `{name}` |
| GitHub rate limit: retry after `{name}` | Ліміт запитів GitHub: повтори після `{name}` |
| gh pr view timed out after `{n}`ms | gh pr view: час очікування вичерпано через `{n}` мс |
| gh api graphql timed out after `{n}`ms | gh api graphql: час очікування вичерпано через `{n}` мс |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes має бути цілим числом від 0 до `{n}`, а не `{name}`. |
| Kimi Code device token request failed with status `{n}` | Запит токена пристрою Kimi Code не вдався, статус `{n}` |
| Kimi Code device token request failed (status `{n}`) | Запит токена пристрою Kimi Code не вдався (статус `{n}`) |
| Meta device token request failed with status `{n}` | Запит токена пристрою Meta не вдався, статус `{n}` |
| OpenAI Codex device auth failed with status `{n}` | Авторизація пристрою OpenAI Codex не вдалася, статус `{n}` |
| Its tools are named `{name}`\_\_\<tool\>. | Його інструменти називаються `{name}`\_\_\<tool\>. |
| Now `{name}`. Its sign-in is forgotten. | Зараз `{name}`. Вхід буде забуто. |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | Проєкт `{name}`. Копіюються лише визначення: без ключів, і нічого не запускається. |
| its stored header (`{name}`), its sign-in, its switches | його збережений заголовок (`{name}`), вхід і перемикачі |
| its stored headers (`{name}`), its sign-in, its switches | його збережені заголовки (`{name}`), вхід і перемикачі |
| its stored header (`{name}`), its switches | його збережений заголовок (`{name}`) і перемикачі |
| its stored headers (`{name}`), its switches | його збережені заголовки (`{name}`) і перемикачі |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | У шляху адреси є «`{name}`» — це схоже на облікові дані. Це значення збережеться й буде видне як частина адреси; ключу місце в заголовку, який ти введеш. |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | В адресі є «`{name}`» — це схоже на облікові дані. Це значення збережеться й буде видне як частина адреси; ключу місце в заголовку, який ти введеш. |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: У шляху адреси є «`{name2}`» — це схоже на облікові дані. Це значення збережеться й буде видне як частина адреси; ключу місце в заголовку, який ти введеш. |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: В адресі є «`{name2}`» — це схоже на облікові дані. Це значення збережеться й буде видне як частина адреси; ключу місце в заголовку, який ти введеш. |
| `{n}` keys, which you enter next | **1, 21, 31:** `{n}` ключ — введеш їх наступним кроком<br>**2, 3, 4:** `{n}` ключі — введеш їх наступним кроком<br>**0, 5, 6:** `{n}` ключів — введеш їх наступним кроком<br>**0.5:** `{n}` ключа — введеш їх наступним кроком |
| `{n}` new keys, which you enter next | **1, 21, 31:** `{n}` новий ключ — введеш їх наступним кроком<br>**2, 3, 4:** `{n}` нові ключі — введеш їх наступним кроком<br>**0, 5, 6:** `{n}` нових ключів — введеш їх наступним кроком<br>**0.5:** `{n}` нового ключа — введеш їх наступним кроком |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/uk/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | Перегляд CSV-файлу «`{name}`» |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` не в мережі. Показано останнє оновлення. |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` не в мережі. Дані про використання оновляться, коли машина знову під’єднається. |
| Open `{name}` | the link over a thread's row in the sidebar | Відкрити тред «`{name}`» |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | Відкрити тред «`{name}`» (ненадіслана чернетка) |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Новий тред у розділі «`{name}`» |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Дії з розділом «`{name}`» |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | Відкрити машину «`{name}`» |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | Дії з машиною «`{name}`» |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | Замінити токен машини «`{name}`» |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Відкрити налаштування проєкту «`{name}`» |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Дії з проєктом «`{name}`» |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Перемістити проєкт «`{name}`» |
| `{name}` actions | a folder's row on a project's settings page | Дії з текою «`{name}`» |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | Дії з робочою копією на машині «`{name}`» |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Дії з плагіном «`{name}`» |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Увімкнути плагін «`{name}`» |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Вимкнути плагін «`{name}`» |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Налаштування плагіна «`{name}`» |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Подробиці про плагін «`{name}`» |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | Машина: `{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готові робочі дерева проєкту «`{name}`» |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готові робочі дерева проєкту «`{name}`» на машині «`{name2}`» |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готові робочі дерева проєкту «`{name}`»: робоче дерево теки «`{name2}`» |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Готові робочі дерева проєкту «`{name}`» на машині «`{name2}`»: робоче дерево теки «`{name3}`» |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Машина для використання: `{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Використання `{name}` для всіх облікових записів |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Використання `{name2}` на `{name}` |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Перемістити обліковий запис «`{name}`» |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Відкрити обліковий запис «`{name}`» |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | Дії з обліковим записом «`{name}`» |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | Подробиці про обліковий запис «`{name}`» |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | Видалити обліковий запис «`{name}`»? |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Увійти знову в обліковий запис «`{name}`» |
| Open `{name}` | an MCP connection's row | Відкрити MCP-підключення «`{name}`» |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Дії з навичкою «`{name}`» |
| Enable `{name}` | an automation's row and the header of its page | Увімкнути автоматизацію «`{name}`» |
| Disable `{name}` | an automation's row and the header of its page | Вимкнути автоматизацію «`{name}`» |
| Enable `{name}`. {label} | an automation's row and the header of its page | Увімкнути автоматизацію «`{name}`». {label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | Вимкнути автоматизацію «`{name}`». {label} |
| `{name}` actions | an automation's row and the header of its page | Дії з автоматизацією «`{name}`» |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Подробиці про плагін «`{name}`» |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Подробиці про плагін «`{name}`» |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Встановити плагін «`{name}`» |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Встановити плагін «`{name}`» — {label} |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Плагін «`{name}`» встановлено |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Плагін «`{name}`» встановлено — {label} |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Скасувати встановлення плагіна «`{name}`» |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Встановлення плагіна «`{name}`» скасовується |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Встановлюється плагін «`{name}`». Натисни, щоб скасувати. |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Встановлення плагіна «`{name}`» скасовується |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Подробиці про навичку «`{name}`» |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Форкнути «`{name}`» у нову навичку bb |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Форкнути «`{name}`» |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Перемістити «`{name}`» |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Показати «`{name}`» на бічній панелі |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Показати «`{name}`» на нижній панелі |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Додати «`{name}`» на нижню панель |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Прибрати «`{name}`» з нижньої панелі |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` не встановлено |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Потрібне оновлення `{name}` |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Встановити `{name}` |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Оновити `{name}` |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Увімкнути маркетплейс «`{name}`» |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Оновити маркетплейс «`{name}`» |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Прибрати маркетплейс «`{name}`» |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Копіювати шлях навички: `{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Відкрити `{name}` у новій вкладці |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Читають: `{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Постачається з `{name}` |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | від `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Не вдалося завантажити `{name}`. |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Завантаження навички «`{name}`» |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навичка «`{name}`»: BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навичка «`{name}`» спільна для {label} |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навичку «`{name}`» імпортовано з {label} |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навичка «`{name}`» входить до плагіна «`{name2}`», її читають {label} |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Навичка «`{name}`» входить до плагіна «`{name2}`» (плагін {label}) |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Вимкнути плагін «`{name}`» (помилка, не запущено) |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Вимкнути плагін «`{name}`» (несумісний, не запущено) |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Вимкнути плагін «`{name}`» (відсутній, не запущено) |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Увімкнути плагін «`{name}`» |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Вимкнути плагін «`{name}`» |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Маркетплейс «`{name}`» додано |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Прибрати маркетплейс «`{name}`»? |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Дії з вкладкою «`{name}`» |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Закрити вкладку «`{name}`» |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | Згорнути «`{name}`» |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | Від: `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` завершено |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` завершено з помилкою |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` перервано |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` потребує уваги |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` призначено тобі |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` призначення знято |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Доставлено результат `{name}` |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Продовжено в `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | за `{name}` с |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | за `{name}` хв |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | за `{name}` год |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | за `{name}` дн. |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | спроба `{name}` |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | повтор: `{name}` |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | повтор: завтра, `{name}` |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | продовження: `{name}` |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | продовження: завтра, `{name}` |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | утримує `{name}` · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | Відповідь на запитання «`{name}`» |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Відкрити в `{name}` |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | Відкрити в `{name}` |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Відкрити за допомогою `{name}` |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Перемкнутися на `{name}` |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | Машину «`{name}`» від’єднано |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Запуск: `{name}` |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Виконано: `{name}` |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Резервна модель: `{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Повторне під’єднання... `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` автоматично відхилено |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`»: потрібно знову увійти |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Агент не застосував `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`: не вдалося відновити попередній сеанс, робота триватиме в новому сеансі без історії агента. |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`: не показано моделі |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Промпт заблоковано хуком UserPromptSubmit: `{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Не вдалося вийти з режиму плану: `{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Необроблена подія `{name}` |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер «`{name}`» неочікувано завершив роботу з кодом `{name2}` |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер «`{name}`» неочікувано завершив роботу за сигналом `{name2}` |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер «`{name}`» неочікувано завершив роботу з невідомим статусом |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер не почав хід після тайм-ауту запиту: `{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер прийняв хід, але не почав його за `{name}` с. Запит міг зависнути; зупинка треда перерве його. |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Агент ACP «`{name}`» неочікувано завершив роботу |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Агент ACP «`{name}`» неочікувано завершив роботу (код `{name2}`) |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Агент ACP «`{name}`» неочікувано завершив роботу: `{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Агент ACP «`{name}`» неочікувано завершив роботу (код `{name2}`): `{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Модель «`{name}`» не має варіанта міркування `{name2}`; запуск зі стандартним рівнем. |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Рівень міркування «`{name}`» не підтримується прапорцем запуску цього агента ACP; запуск зі стандартним рівнем. |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Не вдалося прочитати `{name}`.mcp.json: `{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Файл `{name}`.mcp.json пропущено: `{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» з `{name2}` пропущено: ім’я зарезервовано bb |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» з `{name2}` пропущено: непідтримувана конфігурація |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» з `{name2}` пропущено: агент не заявляє підтримки MCP через http |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» з `{name2}` пропущено: агент не заявляє підтримки MCP через sse |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP-сервер «`{name}`» з `{name2}` пропущено: змінну середовища `{name3}` не задано |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Провайдер не почав хід за `{name}` хв, тому bb його зупинив. Надішли повідомлення, щоб спробувати знову. |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Сервер переноситься на `{name}`, тому цей хід зупинено. Продовж у новому ході після перенесення. |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Модель `{name}` недоступна |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Запуск завершився без відповіді (`{name}`) |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Сховище агента дало збій і не відкрилося знову: `{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Хост зупинився, поки модель відповідала, спроба `{name}` |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Хост зупинився під час отримання відкладеної відповіді, спроба `{name}` |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Генерацію перервано один раз на етапі `{name}` |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Генерацію перервано на етапі `{name2}`, переривань поспіль: `{name}` |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Відповідь моделі завершилася з причиною зупинки `{name}` |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Результат Claude Code з помилкою: `{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Повтор запиту до API Claude Code `{name}`/`{name2}` через `{name3}` мс: `{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Причина зупинки: `{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Виконай codex mcp login `{name}` на машині, де працює цей тред, потім надішли повідомлення. |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Перемкнено з `{name}` на `{name2}`. |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту значенням `{name}`, бо не зміг показати запитання: `{name2}`. |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту помилкою, бо не зміг показати запитання: `{name}`. |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту значенням `{name}`, бо перестав чекати на твою відповідь: `{name2}`. |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту помилкою, бо перестав чекати на твою відповідь: `{name}`. |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту значенням `{name}`, бо не зміг прочитати отриману відповідь. |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту значенням `{name}`, бо твоя відповідь не підійшла до запитання: `{name2}`. |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb відповів агенту помилкою, бо твоя відповідь не підійшла до запитання: `{name}`. |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент запитав, поки bb стискав розмову |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | запит мав неправильний формат |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не підтримує режим запиту «`{name}`» |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не може показати поле «`{name}`» |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb показує не більше `{name}` запитань, а в цій формі їх `{name2}` |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | форму не вдалося показати |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не зміг прочитати запит агента `{name}` |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у AskUserQuestion неправильні вхідні дані |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у ExitPlanMode неправильні вхідні дані |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | форма запитань bb не підтримує введення секретів для Codex |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb не зміг прочитати запит `{name}` |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | відповідь не була ні Accept, ні Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | відповідь на «`{name}`» не підходить для цього поля |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент не запропонував варіанта «Дозволити один раз» |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент не запропонував варіанта «Дозволити на сеанс» |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | агент не запропонував варіанта «Відхилити» |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | діалогу підтвердження потрібна відповідь «Так» або «Ні» |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | діалогу вибору потрібен текст |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | діалогу введення потрібен текст |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | діалогу редактора потрібен текст |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | такого варіанта немає в діалозі |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у запиті на схвалення команди немає самої команди |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у запиті на схвалення команди має бути хоча б одне доступне рішення |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у запиті на схвалення команди немає рішень, незалежних від провайдера |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у запиті на схвалення немає рішень, сумісних із запитаним доступом |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | у запиті вибору має бути непорожній список варіантів |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: заголовок інтерфейсу розширення не може бути порожнім |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | щоб прийняти форму, потрібні значення запитаних полів |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | під час прийняття URL значення форми не передаються |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | непідтримуваний запит можна лише відхилити або скасувати |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | відповідь містить поля, яких не запитували |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | схвалення на сеанс має містити наданий доступ |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | схвалення надання доступу має містити наданий доступ |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | немає відповіді на запитання «`{name}`» |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | невідомий варіант «`{name}`» у відповіді на запитання «`{name2}`» |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | відповідь на запитання «`{name}`» порожня |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Моделі показується не більше `{name}` зображень в одному повідомленні. |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` не бачить зображень. Моделі повідомлено, що зображення додано. |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Розмір: `{name}`; зображення може бути не більше `{name2}`. |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Розмір: `{name}`; зображення може бути не більше `{name2}`. Моделі про нього повідомлено як про файл. |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb не зміг прочитати вкладення: `{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Каталог середовища змінено на `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. Агент не зможе використовувати цю теку, доки вона не з’явиться. |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. Агент не зможе використовувати ці теки, доки вони не з’являться. |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Немає активності провайдера протягом `{name}` с після `{name2}` |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується тека: `{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується гілка: `{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується гілка: `{name}` (`{name2}`) |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується готове робоче дерево на `{name}` (`{name2}`) |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується готове робоче дерево на останній отриманій версії `{name}` (`{name2}`); воно може бути застарілим |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Готове робоче дерево перенесено з `{name}` на `{name2}`; налаштування запуститься знову |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Готове робоче дерево теки `{name}` перенесено з `{name2}` на `{name3}`; його налаштування запуститься знову |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Пропущено теку `{name}`: вона більше не входить до цього проєкту |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Отримання `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Отримано: `{name}` |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується остання отримана версія `{name}` (`{name2}`); вона може бути застарілою |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Скопійовано файлів із .worktreeinclude: `{name}` |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Робоче дерево: `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Створено гілку `{name}` |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Збирання образу Modal «`{name}`» (перший запуск)… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Підготовка образу Modal «`{name}`»… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Використовується образ Modal «`{name}`»… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Очікування створення гілки `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Усе готово до створення гілки `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Створення гілки `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Очікування переходу на гілку `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Усе готово до переходу на гілку `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Перехід на гілку `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Виконано перехід на гілку `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Уже на гілці `{name}` |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — відкритий поруч |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — відкритий поруч; {label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — є тред, відкритий поруч |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: в одному з вікон ліміту облікового запису використано щонайменше 80%. |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: в одному з вікон ліміту облікового запису використано щонайменше 95%. |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Читає на `{name}` |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Прочитано на `{name}` |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Встановити плагін «`{name}`»? |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Встановити плагін «`{name}`»? |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Встановити «`{name}`» |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Встановити `{name}` |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Поточна версія: `{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Дата збою: `{name}` |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Оновити до `{name}` |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | Зараз використовується `{name}`. |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}`: потрібне налаштування |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` потрібно налаштувати. |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | Налаштувати на `{name}`… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | Машину «`{name}`» призупинено |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Позаду `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Конфлікти з `{name}` |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | Наступний запуск: `{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Перевірка `{name}`… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Імпорт із `{name}`… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Імпорт із `{name}` |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Надсилання даних на `{name}` |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Запуск сервера на `{name}`… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Повторне під’єднання до `{name}`… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Відкривається сервер за адресою `{name}`… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | Уже використовується проєктом «`{name}`». |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Блоки коду `{name}` |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Плагін `{name}`. `{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`: збій |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | «`{name}`» більше не працює. |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Не вдалося встановити `{name}` |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Не вдалося оновити `{name}` |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Журнал встановлення `{name}` |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Журнал оновлення `{name}` |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | Прибрати вкладення «`{name}`» |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Пул-реквест #`{name}`, {label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Пул-реквест `{name}`: {label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Робоче дерево `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | конфлікти з `{name}` |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | позаду `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Батьківська тека для «`{name}`» |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Перейменувати теку «`{name}`» |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Видалити теку «`{name}`» |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Редагувати мітку «`{name}`» |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Видалити мітку «`{name}`» |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Редагувати пресет «`{name}`» |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Видалити пресет «`{name}`» |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Від’єднати тред «`{name}`» |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Сповістити тред «`{name}`» |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Переглянути «`{name}`» |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Повторити вивантаження «`{name}`» |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Прибрати вкладення «`{name}`» |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` КБ |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` МБ |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Відкрити завдання `{name}`: `{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Відкрити `{name}` у «Завданнях» |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | Дії з провайдером «`{name}`» |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Перевизначити `{name}` |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Значення `{name}` |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Значення змінної `{name}` |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | Налаштувати на `{name}` |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Додати `{name}` |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Копіювати `{name}` |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | Налаштування (`{name}`) |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Переглянути все: `{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}`: знімки екрана |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Оновити `{name}` до `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | Не вдалося оновити: `{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | Далі: `{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | «`{name}`» (`{name2}`) більше не працює. |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | Не вдалося оновитися до `{name}` |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Налаштуй `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Налаштуй `{name}`. |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Переглянуто: `{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Розгорнути диф `{name}` |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Згорнути диф `{name}` |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Змінено · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Додано · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Видалено · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Перейменовано · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Скопійовано · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Конфлікт · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Невідомо · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагін «`{name}`» не запущено |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагін «`{name}`» несумісний |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагін «`{name}`» не запущено: `{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | Плагін «`{name}`» несумісний: `{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | У проєкті «`{name}`» |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | Пошук: `{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | Відкрити тред «`{name}`» — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | Очистити «`{name}`» |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` у цьому треді |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}`: увімкнено для агентів |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}`: потрібно більше доступу |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Додати `{name}`? |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Змінити `{name}`? |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Цей проєкт (`{name}`) |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Проєкт `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Передається в заголовку `{name}`. |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Передаються в заголовках `{name}`. |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Ключі для `{name}` |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Увійти ще в один обліковий запис `{name}` |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Увійти в `{name}` знову |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Додати API-ключ для `{name}` |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Використати API-ключ для `{name}` |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Дії з обліковим записом «`{name}`» |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Новий акаунт `{name}` |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | API-ключ `{name}` |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Назва облікового запису «`{name}`» |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | Використати `{name}` |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | Малювання `{name}` |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | Запускає `{name}` |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Вибрати «`{name}`» |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Дії з «`{name}`» |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`, спільних портів: `{name2}` |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Файли .`{name}` |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторити оновлення `{name}` на `{name2}` |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Оновити `{name}` до `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторити на `{name}` зараз |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Знову перевірити CLI на `{name}` |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторити невдалі оновлення на `{name}` |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Повторити оновлення `{name}` до `{name2}` |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/uk/patterns.json`, the entries with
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
| `{n}`h | `{n}` год |
| `{n}`d | `{n}` дн. |
| `{n}`m | `{n}` хв |
| `{n}`h `{n2}`m | `{n}` год `{n2}` хв |
| `{n}`d `{n2}`h | `{n}` дн. `{n2}` год |
| now | зараз |
| `{n}`h · `{name}` | `{n}` год · `{name}` |
| `{n}`d · `{name}` | `{n}` дн. · `{name}` |
| `{n}`d usage | Використання за `{n}` дн. |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`: `{label2}`. `{label3}` |

## The GitHub plugin's list: column "Updated"

The time in the column "Updated" of the GitHub plugin's list of issues and
pull requests (`dict/uk/patterns.json`, the entries with
`"place": "github-list-time"`). The column is 56 px wide, too narrow for
the general times above ("12h ago"), which would wrap to two lines; these
shorter forms hold in that column only, under its header "Updated". Every
other time keeps the general templates.

| English | Translation |
|---|---|
| `{n}`m ago | `{n}` хв |
| `{n}`h ago | `{n}` год |
| `{n}`d ago | `{n}` дн. |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/uk/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | Нові | the divider above unread messages in a thread; elsewhere "New" is a file or a plugin |
| open | next to the icon "ArrowUpRight" | відкрити | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | відкрито | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | чернетка | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | злито | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | закрито | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | відкрито | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | закрито | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | схвалено | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | схвалив | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | прокоментував | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | рев’ю відхилено | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | статус — open, closed, merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | виконавець або @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | хто відкрив | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | має мітку | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | у репозиторії | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | немає — assignee, label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | Відкрито | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | Закрито | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| Assignee | as the word of bb's markup "github-list-header" | Кому | the GitHub plugin: the uppercase column header of the list of issues and pull requests, a column 80 px wide at 11 px; the general «Виконавець» is wider than the column and runs into the next header, "Status" (#240) |
| error | as the word of bb's markup "timeline-row-status" | помилка | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | перервано | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | батьківський тред | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| Active | as the word of bb's markup "account-active" | Активний | the Account Pooler's badge on each account selected for new conversations (one badge per account), after the plan's badge in the account's row and in its details dialog (#315), so one account; bb's general "Active" («Активні») names several things in bb's lists and filters (threads, automations, tasks) |
| Sign in again | next to "Refresh usage" | Увійти | Account Pooler: the details dialog of an account, its footer of buttons (Disable or Enable, Refresh usage, Sign in again, Remove) in one row that does not wrap; the short word keeps the row on a 390 px phone (#161) |
| API key | inside an element with aria-label "Model providers" | Ключ | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Model providers"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| API key | inside an element with aria-label "Signed in" | Ключ | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Signed in"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| elapsed | as the word of bb's markup "workflow-run-time" | від запуску | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | загалом | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | Від: | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Image | in the plugin "environment-modal-sandbox" | Образ | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) |
| Open | in the plugin "bb--github-pr-status" | Відкрито | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | відкрито | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | чернетка | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | злито | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | закрито | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| and try again. | next to "getbb.app rejected the new pairing." | і спробувати знову. | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164); the tail goes on from the link's infinitive, so the line reads whole. Alone the fragment stays English (an empty exact value) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | . Встанови одну з них, і будь-який агент, яким ти користуєшся в bb, зможе її запускати. | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| to see available devices. | next to "Check microphone access" | і побачити доступні пристрої. | Settings → Voice input, no microphone listed (bb 0.52, SettingsView \`va\`): the button "Check microphone access", " " and "to see available devices." (#469). A row cannot translate the button's text (#164); the tail goes on from the button's verb, so the line reads whole. Alone the tail stays English (an empty exact value) |
| Install | next to ", then join the bb beta to install the app on your iPhone." | Встанови | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | , потім приєднайся до бета-тестування bb, щоб установити застосунок на iPhone. | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | Завантаж новий застосунок | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| and it signs in for you, or enter a code below. | next to "Get the latest app" | — він сам виконає вхід. Або введи код нижче. | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| global settings | next to "Managed in" | глобальних налаштуваннях | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| global settings | next to "Inherited from" | глобальних налаштувань | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Sign in | next to "your browser" | Увійди | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| in | next to "your browser" | у | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| your browser | next to "in" | браузері | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| , then paste the code it shows you. | next to "your browser" | , потім встав код, який там покажуть. | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | Також використовується: | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | . Яка команда спрацює, залежить від контексту. | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | Сполучення вже використовується: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | . Замінити на: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | Готового маршруту ще немає. Налаштуй його в розділі | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | Налаштування → Машини | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | Тут вихід виконано, але getbb.app не підтвердив, що відкликав доступ цього сервера ( | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ). Видали його на | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | панелі керування | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/uk/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | Очікування схвалення │ на запуск │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | Очікування схвалення │ на використання │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | Очікування дозволу │ на використання │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | Передавання дозволу │ на використання │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | Очікування схвалення редагування │ файлів | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | Отримано список │ файлів у `{name}` | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | Отримує список │ файлів у `{name}` | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | **1, 21, 31:** Його │ `{n}` дочірній тред │ теж буде видалено.<br>**2, 3, 4:** Його │ `{n}` дочірні треди │ теж буде видалено.<br>**0, 5, 6:** Його │ `{n}` дочірніх тредів │ теж буде видалено.<br>**0.5:** Його │ `{n}` дочірнього треду │ теж буде видалено. | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | **1, 21, 31:** Їхній │ `{n}` дочірній тред │ теж буде видалено.<br>**2, 3, 4:** Їхні │ `{n}` дочірні треди │ теж буде видалено.<br>**0, 5, 6:** Їхні │ `{n}` дочірніх тредів │ теж буде видалено.<br>**0.5:** Їхні │ `{n}` дочірнього треду │ теж буде видалено. | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1, 21, 31:** Його │ `{n}` дочірній тред │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати.<br>**2, 3, 4:** Його │ `{n}` дочірні треди │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати.<br>**0, 5, 6:** Його │ `{n}` дочірніх тредів │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати.<br>**0.5:** Його │ `{n}` дочірнього треду │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати. | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1, 21, 31:** Їхній │ `{n}` дочірній тред │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати.<br>**2, 3, 4:** Їхні │ `{n}` дочірні треди │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати.<br>**0, 5, 6:** Їхні │ `{n}` дочірніх тредів │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати.<br>**0.5:** Їхні │ `{n}` дочірнього треду │ теж буде архівовано. Архівовані треди залишаються доступними, і їх можна розархівувати. | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | **1, 21, 31:** Очікування │ схвалення: `{n}` команда<br>**2, 3, 4:** Очікування │ схвалення: `{n}` команди<br>**0, 5, 6:** Очікування │ схвалення: `{n}` команд<br>**0.5:** Очікування │ схвалення: `{n}` команди | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | **1, 21, 31:** Очікування │ схвалення: `{n}` зміна у файлах<br>**2, 3, 4:** Очікування │ схвалення: `{n}` зміни у файлах<br>**0, 5, 6:** Очікування │ схвалення: `{n}` змін у файлах<br>**0.5:** Очікування │ схвалення: `{n}` зміни у файлах | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | **1, 21, 31:** Очікування │ схвалення: `{n}` інструмент<br>**2, 3, 4:** Очікування │ схвалення: `{n}` інструменти<br>**0, 5, 6:** Очікування │ схвалення: `{n}` інструментів<br>**0.5:** Очікування │ схвалення: `{n}` інструмента | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | Виконано пошук │ «`{name}`» у `{name2}` | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | Виконано пошук │ «`{name}`» | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | Виконано пошук │ у `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | Виконано пошук │ у файлах | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | Шукає │ «`{name}`» у `{name2}` | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | Шукає │ «`{name}`» | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | Шукає │ у `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | Шукає │ у файлах | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | **1, 21, 31:** Вивчено: │ `{n}` файл<br>**2, 3, 4:** Вивчено: │ `{n}` файли<br>**0, 5, 6:** Вивчено: │ `{n}` файлів<br>**0.5:** Вивчено: │ `{n}` файлу | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | **1, 21, 31:** Вивчено: │ `{n}` пошук<br>**2, 3, 4:** Вивчено: │ `{n}` пошуки<br>**0, 5, 6:** Вивчено: │ `{n}` пошуків<br>**0.5:** Вивчено: │ `{n}` пошуку | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | **1, 21, 31:** Вивчено: │ `{n}` список<br>**2, 3, 4:** Вивчено: │ `{n}` списки<br>**0, 5, 6:** Вивчено: │ `{n}` списків<br>**0.5:** Вивчено: │ `{n}` списку | timeline: header of a finished group of file listings |
| Explored │ {list} | Вивчено: │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | **1, 21, 31:** Вивчає │ `{n}` файл<br>**2, 3, 4:** Вивчає │ `{n}` файли<br>**0, 5, 6:** Вивчає │ `{n}` файлів<br>**0.5:** Вивчає │ `{n}` файлу | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | **1, 21, 31:** Вивчає │ `{n}` пошук<br>**2, 3, 4:** Вивчає │ `{n}` пошуки<br>**0, 5, 6:** Вивчає │ `{n}` пошуків<br>**0.5:** Вивчає │ `{n}` пошуку | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | **1, 21, 31:** Вивчає │ `{n}` список<br>**2, 3, 4:** Вивчає │ `{n}` списки<br>**0, 5, 6:** Вивчає │ `{n}` списків<br>**0.5:** Вивчає │ `{n}` списку | timeline: header of a running group of file listings |
| Exploring │ {list} | Вивчає │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Ran │ `{n}` command<br>Ran │ `{n}` commands | Команди: │ `{n}` | timeline: header of a group of commands run (bb splits "Ran 2 commands" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` subagent<br>Ran │ `{n}` subagents | Субагенти: │ `{n}` | timeline: header of a group of subagents run (bb splits "Ran 2 subagents" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` tool<br>Ran │ `{n}` tools | Інструменти: │ `{n}` | timeline: header of a group of tools run (bb splits "Ran 2 tools" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` plugin step<br>Ran │ `{n}` plugin steps | Кроки плагіна: │ `{n}` | timeline: header of a group of plugin steps run (bb splits "Ran 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | **1, 21, 31:** План оновлено │ `{n}` раз<br>**2, 3, 4:** План оновлено │ `{n}` рази<br>**0, 5, 6:** План оновлено │ `{n}` разів<br>**0.5:** План оновлено │ `{n}` раза | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | Оновлення │ плану | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | Вивчено в мережі: │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | Вивчає в мережі: │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | Очікування │ схвалення: {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | Відхилено: │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Generating │ `{n}` image<br>Generating │ `{n}` images | **1, 21, 31:** Генерує │ `{n}` зображення<br>**2, 3, 4:** Генерує │ `{n}` зображення<br>**0, 5, 6:** Генерує │ `{n}` зображень<br>**0.5:** Генерує │ `{n}` зображення | timeline: header of a group of images being generated (bb splits "Generating 2 images" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare noun «Генерація» takes no count in the nominative. |
| Searched files │ for `{name}` in `{name2}` | Виконано пошук │ «`{name}`» у `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | Виконано пошук │ «`{name}`» | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | Шукає │ «`{name}`» у `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | Шукає │ «`{name}`» | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | Знайдено файли │ за шаблоном «`{name}`» у `{name2}` | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | Знайдено файли │ за шаблоном «`{name}`» | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | Шукає файли │ за шаблоном «`{name}`» у `{name2}` | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | Шукає файли │ за шаблоном «`{name}`» | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | Нова │ гілка | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ at `{name}` │ . | Цей bb залишається в твоєму обліковому записі bb. Увімкни віддалений доступ, щоб знову зв’язатися з ним │ за адресою `{name}` │ . | Settings → bb connect, remote access off: bb's sentence, the address of this bb, and the period are three text nodes |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ . | Цей bb залишається в твоєму обліковому записі bb. Увімкни віддалений доступ, щоб знову зв’язатися з ним │ . | Settings → bb connect, remote access off, before this bb has an address: the sentence and the period |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | Віддалений доступ використовує твій обліковий запис bb. Після входу цей bb отримає приватну URL-адресу на кшталт │ \[…\] │ \[…\] │ . Твій код і дані залишаються на цій машині. | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| Sign out of │ \[…\] | Вийти з │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | Знову виконано вхід у │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | Під’єднано │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | Не вдалося прочитати зміни в │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| `{n}` thread │ selected<br>`{n}` threads │ selected | **1, 21, 31:** Вибрано: `{n}` тред │ ∅<br>**2, 3, 4:** Вибрано: `{n}` треди │ ∅<br>**0, 5, 6:** Вибрано: `{n}` тредів │ ∅<br>**0.5:** Вибрано: `{n}` треду │ ∅ | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | Відкрити │ \[…\] │ і відкинути незбережені зміни? | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | **1, 21, 31:** `{n}` │ потребує виправлення<br>**2, 3, 4:** `{n}` │ потребують виправлення<br>**0, 5, 6:** `{n}` │ потребують виправлення<br>**0.5:** `{n}` │ потребують виправлення | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | **1, 21, 31:** `{n}` │ тред<br>**2, 3, 4:** `{n}` │ треди<br>**0, 5, 6:** `{n}` │ тредів<br>**0.5:** `{n}` │ треду | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | Це остаточно видалить базу даних, налаштування й дані плагінів, що залишилися на │ \[…\] │ після перенесення сервера на │ \[…\] │ . Сервер на │ \[…\] │ це не зачепить. | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ з │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | Надіслано в тред │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | Доставлено результат │ \[…\] │ ∅ | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | Очікування схвалення │ на редагування │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ призначено │ батьківському треду | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ released from │ parent | \[…\] │ звільнено від │ батьківського треду | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ transferred to │ parent | \[…\] │ передано │ батьківському треду | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | Показано перші рядки: │ \[…\] │ з │ \[…\] │ у файлі. | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | Диф завеликий для показу ( │ \[…\] │ — кількість змінених рядків). | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | Показано перші змінені файли: │ \[…\] │ — решту змін пропущено. | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | Показано перші елементи: │ \[…\] │ — у проєкті їх більше. | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | **1, 21, 31:** `{n}`+ файл │ · показано:<br>**2, 3, 4:** `{n}`+ файли │ · показано:<br>**0, 5, 6:** `{n}`+ файлів │ · показано:<br>**0.5:** `{n}`+ файлу │ · показано: | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | відкрив задачу · оновлено │ `{n}` хв тому | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | відкрив задачу · оновлено │ `{n}` год тому | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | відкрив задачу · оновлено │ `{n}` дн. тому | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | відкрив пул-реквест · оновлено │ `{n}` хв тому | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | відкрив пул-реквест · оновлено │ `{n}` год тому | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | відкрив пул-реквест · оновлено │ `{n}` дн. тому | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ пройдено | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ пройдено │ · не пройдено: `{n3}` | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | Активність · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | Змінені файли · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ файл | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | **1, 21, 31:** · │ `{n}` │ файл │ ∅<br>**2, 3, 4:** · │ `{n}` │ файли │ ∅<br>**0, 5, 6:** · │ `{n}` │ файлів │ ∅<br>**0.5:** · │ `{n}` │ файлу │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · з │ `{n}` │ % перевагу мають інші облікові записи | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · скидання через `{n}` год `{n2}` хв │ · з │ `{n3}` │ % перевагу мають інші облікові записи | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · скидання через `{n}` хв │ · з │ `{n2}` │ % перевагу мають інші облікові записи | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · скидання: `{name}` │ · з │ `{n}` │ % перевагу мають інші облікові записи | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | використано │ щойно | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | використано │ `{n}` хв тому | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | використано │ `{n}` год тому | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | використано │ `{n}` дн. тому | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | Входить до │ плагіна «`{name}`». | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | Входить до │ плагіна «`{name}`», читають: `{name2}`. | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | Доступ телефона можна відкликати на панелі керування │ \[…\] │ . | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Хаб │ приймає запити │ · │ \[…\] │ в роботі · використовують: │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Хаб │ не приймає запити │ · │ \[…\] │ в роботі · використовують: │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | Хаб │ приймає запити │ · │ \[…\] │ в роботі · │ жодна машина не використовує | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | Хаб │ не приймає запити │ · │ \[…\] │ в роботі · │ жодна машина не використовує | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | Увійти в │ \[…\] │ ∅ | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | Надішлеться │ сьогодні о `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | Надішлеться │ завтра о `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | Надішлеться │ `{name}` о `{name2}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | Завжди показувати │ \[…\] │ за допомогою | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | Агенти: `{n}` │ \[…\] │ `{n2}` │ ∅ | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | Агенти: `{n}`/`{n2}` · │ \[…\] │ від запуску | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | Агенти: `{n}`/`{n2}` · │ \[…\] │ загалом | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | Агенти: `{n}`/`{n2}` · │ Не почато | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | Знайдено робочих дерев: `{n}` │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | Вибрано екземплярів: `{n}` │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | **1, 21, 31:** Через │ `{n}` день<br>**2, 3, 4:** Через │ `{n}` дні<br>**0, 5, 6, 0.5:** Через │ `{n}` днів | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | **1, 21, 31:** Через │ `{n}` тиждень<br>**2, 3, 4:** Через │ `{n}` тижні<br>**0, 5, 6, 0.5:** Через │ `{n}` тижнів | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | **1, 21, 31:** Через │ `{n}` рік<br>**2, 3, 4:** Через │ `{n}` роки<br>**0, 5, 6, 0.5:** Через │ `{n}` років | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | Робочі копії, що очікують видалення: `{n}` │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | Також пов’язаний з іншими тредами: │ `{n}` | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | Теку буде створено │ в `{name}` │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | Теку буде створено │ в корені сховища │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | `{n}` │ PR | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | **1, 21, 31:** `{n}` │ PR │ · │ `{n2}` │ з помилкою<br>**2, 3, 4, 0, 5, 6, 0.5:** `{n}` │ PR │ · │ `{n2}` │ з помилками | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | Відкликати всі ( │ \[…\] │ ) | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | з │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | Недоступно — │ невідома причина | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | Недоступно — │ URL спільного порту ще не отримано. | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | Недоступно — │ Хост `{name}` видалено. Щоб прибрати цей спільний доступ, виконай \`bb connect unexpose `{n}` --host `{name2}`\`. | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Недоступно — │ Не вдається відкрити спільний доступ до порту `{n}` з хоста «`{name}`» (`{name2}`): цей хост не має облікових даних машини bb connect. Зареєструй його через Connect у «Налаштування \> Машини». | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Недоступно — │ Не вдається відкрити спільний доступ до порту `{n}` з хоста «`{name}`» (`{name2}`): цей хост зараз не під’єднано. Під’єднай хост до мережі й спробуй знову. | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | Недоступно — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | **1, 21, 31:** `{n}` │ плагін ·<br>**2, 3, 4:** `{n}` │ плагіни ·<br>**0, 5, 6:** `{n}` │ плагінів ·<br>**0.5:** `{n}` │ плагіна · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | **1, 21, 31:** `{n}` │ плагін · │ Оновлено `{name}`<br>**2, 3, 4:** `{n}` │ плагіни · │ Оновлено `{name}`<br>**0, 5, 6:** `{n}` │ плагінів · │ Оновлено `{name}`<br>**0.5:** `{n}` │ плагіна · │ Оновлено `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | Відкрити посилання │ \[…\] │ у застосунку? | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | Завжди дозволяти посилання │ \[…\] │ для цього сайту BB на цьому пристрої | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ керує | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | Автоматизація браузера │ керує | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | Твої треди, налаштування й дані плагінів переносяться на │ \[…\] │ . Коли перенесення завершиться, усі машини й застосунки перемкнуться, а поточна машина сервера працюватиме далі як звичайна машина. | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | Після перенесення машини й застосунки звертатимуться до сервера на │ \[…\] │ за цією адресою. | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ . bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| `{n}` B │ . bb renames it to a backup folder next to it and never merges it. | `{n}` B │ . bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} B") (#474) |
| `{n}` KB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` КБ │ . bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} KB") (#474) |
| `{n}` MB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` МБ │ . bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} MB") (#474) |
| `{n}` GB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` ГБ │ . bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} GB") (#474) |
| `{n}` TB │ . bb renames it to a backup folder next to it and never merges it. | `{n}` ТБ │ . bb перейменує теку на резервну поруч із нею й ніколи не об’єднуватиме її. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} TB") (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | На машині сервера виконай │ \[…\] │ , або відкрий «Налаштування → Пристрої» на пристрої, де вже виконано вхід, і введи код. | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | Передається на інші машини через │ \[…\] │ . Основна машина використовує свою локальну автентифікацію Git. | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ від bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | Також із CLI: │ \[…\] │ і │ \[…\] │ . | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | HTTPS-адреса маніфесту, │ \[…\] │ , або │ \[…\] │ на машині сервера bb. | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | Джерело: │ \[…\] │ , сторонній маркетплейс, який BB не перевіряє. | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | Джерело: │ \[…\] │ . BB не перевіряє його плагіни. | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb не вдалося активувати │ \[…\] │ . Відновлено версію │ \[…\] │ та її дані. | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | Оновити │ \[…\] │ до версії │ \[…\] │ ? | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | Користуйся далі │ \[…\] │ і перевір знову, коли з’явиться сумісна версія плагіна. | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | Відкриває в переглядачі від плагіна файли │ \[…\] │ і файли з назвами │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | З │ \[…\] │ на │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | **1, 21, 31:** \[…\] │ / │ `{n}` │ токен<br>**2, 3, 4:** \[…\] │ / │ `{n}` │ токени<br>**0, 5, 6, 0.5:** \[…\] │ / │ `{n}` │ токенів | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ токенів | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ токенів | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ токенів | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | Збій форми плагіна. Щоб продовжити, натисни │ «Скасувати». │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | Збій форми плагіна. Щоб продовжити, натисни │ «Зупинити хід». │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | Форма плагіна недоступна. Щоб продовжити, натисни │ «Скасувати». │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | Форма плагіна недоступна. Щоб продовжити, натисни │ «Зупинити хід». │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | Переглянь файли на │ \[…\] │ , щоб указати наявну робочу копію. | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | Клонування на │ \[…\] │ … Це може тривати якийсь час. | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | Налаштувати │ \[…\] │ на │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | була в мережі │ щойно | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | була в мережі │ `{n}` хв тому | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | була в мережі │ `{n}` год тому | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | була в мережі │ учора | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | була в мережі │ `{n}` дн. тому | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | була в мережі │ `{n}` тиж. тому | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | була в мережі │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | `{n}` │ -секундний тайм-аут | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | Ще `{n}` │ аргумент │ ∅ │ не показано | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | **1, 21, 31:** Ще `{n}` │ аргумент │ ∅ │ не показано<br>**2, 3, 4:** Ще `{n}` │ аргументи │ ∅ │ не показано<br>**0, 5, 6, 0.5:** Ще `{n}` │ аргументів │ ∅ │ не показано | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | Увімкни │ вебсповіщення │ вище, щоб отримувати оновлення. | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | Увімкни │ сповіщення на ПК │ вище, щоб отримувати оновлення. | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | Місце на диску: │ \[…\] │ вільно з │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` B | Місце на диску: │ `{n}` B │ вільно з │ `{n2}` B | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` KB | Місце на диску: │ `{n}` B │ вільно з │ `{n2}` КБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` MB | Місце на диску: │ `{n}` B │ вільно з │ `{n2}` МБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` GB | Місце на диску: │ `{n}` B │ вільно з │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` TB | Місце на диску: │ `{n}` B │ вільно з │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` KB | Місце на диску: │ `{n}` КБ │ вільно з │ `{n2}` КБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` MB | Місце на диску: │ `{n}` КБ │ вільно з │ `{n2}` МБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` GB | Місце на диску: │ `{n}` КБ │ вільно з │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` TB | Місце на диску: │ `{n}` КБ │ вільно з │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` MB | Місце на диску: │ `{n}` МБ │ вільно з │ `{n2}` МБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` GB | Місце на диску: │ `{n}` МБ │ вільно з │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` TB | Місце на диску: │ `{n}` МБ │ вільно з │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` GB │ free of │ `{n2}` GB | Місце на диску: │ `{n}` ГБ │ вільно з │ `{n2}` ГБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` GB │ free of │ `{n2}` TB | Місце на диску: │ `{n}` ГБ │ вільно з │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` TB │ free of │ `{n2}` TB | Місце на диску: │ `{n}` ТБ │ вільно з │ `{n2}` ТБ | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Active │ agents working now | Активні │ агенти, що зараз працюють | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | **1, 21, 31:** Треди агентів │ `{n}` │ працює зараз<br>**2, 3, 4:** Треди агентів │ `{n}` │ працюють зараз<br>**0, 5, 6, 0.5:** Треди агентів │ `{n}` │ працюють зараз | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | Завдання │ \[…\] │ не знайдено. | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | Завдання │ \[…\] │ створено, але │ `{n}` │ вкладення │ не вдалося вивантажити. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | **1, 21, 31:** Завдання │ \[…\] │ створено, але │ `{n}` │ вкладення │ ∅ │ не вдалося вивантажити.<br>**2, 3, 4:** Завдання │ \[…\] │ створено, але │ `{n}` │ вкладення │ ∅ │ не вдалося вивантажити.<br>**0, 5, 6, 0.5:** Завдання │ \[…\] │ створено, але │ `{n}` │ вкладень │ ∅ │ не вдалося вивантажити. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | Увійди в │ \[…\] │ у терміналі. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | Увійди в │ \[…\] │ у терміналі нижче. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | Увійди │ на │ \[…\] │ , потім встав код, який там покажуть. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | Увійди │ на │ \[…\] │ . | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | Введи цей код │ на │ \[…\] │ . | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | Відкриває в переглядачі від плагіна │ файли з назвами │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | Керування │ мітки, пресети, теки | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | MCP у │ цьому проєкті | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | Гілка-джерело: │ за замовчуванням | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | Використати знову: │ за замовчуванням | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Версія `{name}` несумісна з цим bb. Версія │ \[…\] │ лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна. | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Потрібен bb `{name}`, запущено bb `{name2}`. Версія │ \[…\] │ лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Потрібен SDK плагінів bb `{name}`, запущено SDK `{name2}`. Версія │ \[…\] │ лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Вказано неприпустимий діапазон engines.bb "`{name}`". Версія │ \[…\] │ лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Вказано неприпустимий діапазон engines.bbPluginSdk "`{name}`". Версія │ \[…\] │ лишається встановленою. Користуйся нею далі й перевір знову, коли з’явиться сумісна версія плагіна. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

## Window titles

The title of bb's window or browser tab (`dict/uk/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | Налаштування | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | Загальні · Налаштування | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | Загальні · Налаштування | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | Провайдери · Налаштування | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | Сервіси ШІ · Налаштування | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | Вигляд · Налаштування | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | Клавіатура · Налаштування | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | Браузер · Налаштування | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | Файли · Налаштування | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | Проєкти · Налаштування | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | Машини · Налаштування | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | Мобільні · Налаштування | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | Пристрої · Налаштування | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | Змінні середовища · Налаштування | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | Оновлення · Налаштування | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | Встановлені плагіни · Налаштування | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | Маркетплейси плагінів · Налаштування | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | Експерименти · Налаштування | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | Довідка й спільнота · Налаштування | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | Архів тредів · Налаштування | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · Налаштування | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · Налаштування | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · Налаштування | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · Налаштування | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | Огляд · Плагіни | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Встановлені · Плагіни | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Створити плагін · Плагіни | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | {label} · Плагіни | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | {label} · Плагіни | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · Плагіни | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | Огляд · Навички | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Огляд · Навички | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Мої навички · Навички | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · Навички | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · Навички | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | Огляд · Навички | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | Огляд · Навички | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | Мої навички · Навички | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · Навички | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · Навички | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | Встановлені · Автоматизації | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Огляд · Автоматизації | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Автоматизації | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Автоматизації | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Сховище й зберігання | the panel of the experimental Storage \& retention plugin |
