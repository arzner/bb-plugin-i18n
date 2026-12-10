<!-- GENERATED FILE, do not edit by hand. Source: dict/zh-CN/, build: npm run dict -->

# zh-CN review sheet

Every string of the zh-CN dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/zh-CN/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/zh-CN/` the translation comes
  from. `core.json` overrides the files in `src/`.

## Counts

| Strings | Count |
|---|---|
| translated | 5590 |
| kept in English on purpose | 0 |
| same as English | 30 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 45 |
| window titles | 15 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Connecting to microphone… |
| [2](strings-02.md) | Connecting… | Fork wizard into a new bb skill |
| [3](strings-03.md) | Forked from | Not claimed yet |
| [4](strings-04.md) | Not created | Resume interrupted threads after a resta… |
| [5](strings-05.md) | Resume threads interrupted by an update,… | This thread is unavailable while its mac… |
| [6](strings-06.md) | This thread is unavailable while machine… | 🧠 Extended |

## Templates

Labels that bb builds with a number or a name (`dict/zh-CN/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin). Lines of the English column are spellings
of the same label. zh-CN has no plural forms: a translation is a single line.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | `{n}` 个项目 |
| `{n}` machine<br>`{n}` machines | `{n}` 台机器 |
| `{n}` thread<br>`{n}` threads | `{n}` 个对话 |
| On `{name}` | 在 `{name}` 上 |
| Import `{n}` project<br>Import `{n}` projects | 导入 `{n}` 个项目 |
| `{n}` machines need attention | `{n}` 台机器需要处理 |
| `{n}` machines are offline | `{n}` 台机器离线 |
| Installed on `{n}` machines | 已安装在 `{n}` 台机器上 |
| Installed on `{n}` of `{n2}` machines | 已安装在 `{n}`/`{n2}` 台机器上 |
| Update all `{n}` machines now | 立即更新全部 `{n}` 台机器 |
| Update all `{n}` plugin<br>Update all `{n}` plugins | 更新全部 `{n}` 个插件 |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | `{n}` 个插件未运行 |
| `{n}` thread running<br>`{n}` threads running | `{n}` 个对话运行中 |
| Updates when all threads are idle (`{n}` running) | 所有对话空闲时更新（`{n}` 个运行中） |
| Expand `{n}` threads | 展开 `{n}` 个对话 |
| Collapse `{n}` threads | 收起 `{n}` 个对话 |
| Archive `{n}` threads? | 归档 `{n}` 个对话？ |
| Delete `{n}` threads? | 删除 `{n}` 个对话？ |
| Delete `{n}` thread<br>Delete `{n}` threads | 删除 `{n}` 个对话 |
| Mention `{n}` threads | 提及 `{n}` 个对话 |
| `{n}` threads updated | 已更新 `{n}` 个对话 |
| Show `{n}` more | 再显示 `{n}` 个 |
| `{n}` more | 另外 `{n}` 个 |
| Step `{n}` of `{n2}` | 第 `{n}` 步，共 `{n2}` 步 |
| Context window `{n}`% used | 上下文窗口已用 `{n}`% |
| Updated bb to `{name}` | 已将 bb 更新到 `{name}` |
| `{n}` file<br>`{n}` files | `{n}` 个文件 |
| `{n}` tool<br>`{n}` tools | `{n}` 个工具 |
| `{n}` command<br>`{n}` commands | `{n}` 条命令 |
| `{n}` search<br>`{n}` searches | `{n}` 次搜索 |
| `{n}` image<br>`{n}` images | `{n}` 张图片 |
| `{n}` subagent<br>`{n}` subagents | `{n}` 个子智能体 |
| `{n}` web page<br>`{n}` web pages | `{n}` 个网页 |
| `{n}`m ago<br>`{n}` min ago | `{n}` 分钟前 |
| `{n}`h ago | `{n}` 小时前 |
| `{n}`d ago | `{n}` 天前 |
| `{n}`w ago | `{n}` 周前 |
| `{n}` warm worktree<br>`{n}` warm worktrees | `{n}` 个预热工作树 |
| Update `{n}` CLIs and plugins | 更新 `{n}` 个 CLI 和插件 |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | 更新 `{n}` 个智能体 CLI |
| Update `{n}` plugin<br>Update `{n}` plugins | 更新 `{n}` 个插件 |
| Restart into bb `{name}` now | 立即重启到 bb `{name}` |
| ::`{name}` directives | ::`{name}` 指令块 |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | 使用仓库的默认分支。`{n}` 个预热工作树已就绪，对话会立即开始。 |
| Open workspace in `{name}` | 在 `{name}` 中打开工作区 |

## Window titles

The title of bb's window or browser tab (`dict/zh-CN/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | 设置 | every settings page, also a plugin's, a project's and a machine's settings |
| Browse · Plugins | `/plugins !shelf` | 浏览 · 插件 | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | 已安装 · 插件 | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | 创建插件 · 插件 | ?view=create; a ?shelf= collection puts its own name first |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · 插件 | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 浏览 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 浏览 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | 我的技能 · 技能 | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · 技能 | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · 技能 | a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | 已安装 · 自动化 | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 浏览 · 自动化 | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · 自动化 | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · 自动化 | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | 存储与保留 | the panel of the experimental Storage \& retention plugin |
