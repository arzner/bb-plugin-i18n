<!-- GENERATED FILE, do not edit by hand. Source: dict/zh-TW/, build: npm run dict -->

# zh-TW review sheet

Every string of the zh-TW dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/zh-TW/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/zh-TW/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 3882 |
| kept in English on purpose | 48 |
| same as English | 0 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 47 |
| context-dependent translations | 1 |
| window titles | 15 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Disable |
| [2](strings-02.md) | Disable 1M context | New branch from: |
| [3](strings-03.md) | New branch prefix | Send voice input |
| [4](strings-04.md) | Sender thread unavailable | → rendering first cut |

## Templates

Labels that bb builds with a number or a name (`dict/zh-TW/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin). Lines of the English column are spellings
of the same label. zh-TW has no plural forms: a translation is a single line.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | `{n}` 個專案 |
| `{n}` machine<br>`{n}` machines | `{n}` 台機器 |
| `{n}` thread<br>`{n}` threads | `{n}` 個對話 |
| On `{name}` | 在 `{name}` 上 |
| Import `{n}` project<br>Import `{n}` projects | 匯入 `{n}` 個專案 |
| `{n}` machines need attention | `{n}` 台機器需要處理 |
| `{n}` machines are offline | `{n}` 台機器離線 |
| Installed on `{n}` machines | 已安裝在 `{n}` 台機器上 |
| Installed on `{n}` of `{n2}` machines | 已安裝在 `{n}`/`{n2}` 台機器上 |
| Update all `{n}` machines now | 立即更新全部 `{n}` 台機器 |
| Update all `{n}` plugin<br>Update all `{n}` plugins | 更新全部 `{n}` 個外掛 |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | `{n}` 個外掛未執行 |
| `{n}` thread running<br>`{n}` threads running | `{n}` 個對話執行中 |
| Updates when all threads are idle (`{n}` running) | 所有對話閒置時更新（`{n}` 個執行中） |
| Expand `{name}` threads | 展開 `{name}` 對話 |
| Collapse `{name}` threads | 收合 `{name}` 對話 |
| Archive `{n}` threads? | 封存 `{n}` 個對話？ |
| Delete `{n}` threads? | 刪除 `{n}` 個對話？ |
| Delete `{n}` thread<br>Delete `{n}` threads | 刪除 `{n}` 個對話 |
| Mention `{n}` threads | 提及 `{n}` 個對話 |
| `{n}` threads updated | 已更新 `{n}` 個對話 |
| Show `{n}` more | 再顯示 `{n}` 個 |
| `{n}` more | 另外 `{n}` 個 |
| Step `{n}` of `{n2}` | 第 `{n}` 步，共 `{n2}` 步 |
| Context window `{n}`% used | 上下文視窗已用 `{n}`% |
| Updated bb to `{name}` | 已將 bb 更新到 `{name}` |
| `{n}` file<br>`{n}` files | `{n}` 個檔案 |
| `{n}` tool<br>`{n}` tools | `{n}` 個工具 |
| `{n}` command<br>`{n}` commands | `{n}` 個命令 |
| `{n}` search<br>`{n}` searches | `{n}` 次搜尋 |
| `{n}` image<br>`{n}` images | `{n}` 張圖片 |
| `{n}` subagent<br>`{n}` subagents | `{n}` 個子代理程式 |
| `{n}` web page<br>`{n}` web pages | `{n}` 個網頁 |
| `{n}`m ago<br>`{n}` min ago | `{n}` 分鐘前 |
| `{n}`h ago | `{n}` 小時前 |
| `{n}`d ago | `{n}` 天前 |
| `{n}`w ago | `{n}` 週前 |
| `{n}` warm worktree<br>`{n}` warm worktrees | `{n}` 個預熱工作樹 |
| Update `{n}` CLIs and plugins | 更新 `{n}` 個 CLI 和外掛 |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | 更新 `{n}` 個代理程式 CLI |
| Update `{n}` plugin<br>Update `{n}` plugins | 更新 `{n}` 個外掛 |
| Restart into bb `{name}` now | 立即重新啟動到 bb `{name}` |
| ::`{name}` directives | ::`{name}` 指令區塊 |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | 使用存放庫的預設分支。`{n}` 個預熱工作樹已就緒，對話會立即開始。 |
| Open workspace in `{name}` | 在 `{name}` 中開啟工作區 |
| Ran `{n}` tool<br>Ran `{n}` tools | 已執行 `{n}` 個工具 |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | 收合 `{n}` 個子對話 |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/zh-TW/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | 新訊息 | the divider above unread messages in a thread; elsewhere "New" is a file or a plugin (新) |

## Window titles

The title of bb's window or browser tab (`dict/zh-TW/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | 設定 | every settings page, also a plugin's, a project's and a machine's settings |
| Browse · Plugins | `/plugins !shelf` | 瀏覽 · 外掛 | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | 已安裝 · 外掛 | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | 建立外掛 · 外掛 | ?view=create; a ?shelf= collection puts its own name first |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · 外掛 | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 瀏覽 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 瀏覽 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | 我的技能 · 技能 | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · 技能 | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · 技能 | a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | 已安裝 · 自動化 | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 瀏覽 · 自動化 | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · 自動化 | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · 自動化 | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | 儲存空間與保留 | the panel of the experimental Storage \& retention plugin |
