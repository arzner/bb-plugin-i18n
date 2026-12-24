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
- **Where in bb**: the parts of bb 0.52.0 that contain the string, from
  the string snapshot `dict/source/bb-app.jsonl`: a part of the app
  (`SettingsView`, `thread-detail`, `index` for the main bundle) or
  `plugin <name>` for a built-in plugin; in parentheses the kind of text
  (`label`, `title`, `placeholder`, `text`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under `dict/zh-CN/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 6507 |
| kept in English on purpose | 22 |
| same as English | 28 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 863 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| context-dependent translations | 58 |
| sentences translated as one unit | 187 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Close video preview |
| [2](strings-02.md) | Close voice preferences | Failed to copy directory |
| [3](strings-03.md) | Failed to copy file contents | Machines and apps use this address to re… |
| [4](strings-04.md) | Machines and configuration | Plugins options |
| [5](strings-05.md) | Plugins run as full-trust code with acce… | Sent to the agent just now |
| [6](strings-06.md) | Sentry triage is re-running tests; LIN-4… | Try again. |
| [7](strings-07.md) | Try reloading it. | 🧠 Extended |

## Templates

Labels that bb builds with a number or a name (`dict/zh-CN/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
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
| Archive `{n}` threads? | 归档 `{n}` 个对话？ |
| Delete `{n}` threads? | 删除 `{n}` 个对话？ |
| Delete `{n}` thread<br>Delete `{n}` threads | 删除 `{n}` 个对话 |
| Archive `{n}` thread<br>Archive `{n}` threads | 归档 `{n}` 个对话 |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | 取消归档 `{n}` 个对话 |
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
| Allow network connection to `{name}`? | 允许与 `{name}` 建立网络连接？ |
| Tool: `{name}` | 工具：`{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | 权限：读取 `{n}` 个路径 |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | 权限：写入 `{n}` 个路径 |
| Item: `{name}` | 条目：`{name}` |
| Command: `{name}` | 命令：`{name}` |
| Action: `{name}` | 操作：`{name}` |
| Write root: `{name}` | 写入根目录：`{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | 会话授权：读取 `{n}` 个路径 |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | 会话授权：写入 `{n}` 个路径 |
| Today, `{n}`:`{n2}` | 今天 `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | 今天 `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | 今天 `{n}`:`{n2}` PM |
| Today, 上午`{n}`:`{n2}` | 今天 上午`{n}`:`{n2}` |
| Today, 下午`{n}`:`{n2}` | 今天 下午`{n}`:`{n2}` |
| Explored `{n}` file<br>Explored `{n}` files | 已探索 `{n}` 个文件 |
| Explored `{n}` search<br>Explored `{n}` searches | 已探索 `{n}` 次搜索 |
| Explored `{n}` list<br>Explored `{n}` lists | 已探索 `{n}` 个列表 |
| Exploring `{n}` file<br>Exploring `{n}` files | 正在探索 `{n}` 个文件 |
| Exploring `{n}` search<br>Exploring `{n}` searches | 正在探索 `{n}` 次搜索 |
| Exploring `{n}` list<br>Exploring `{n}` lists | 正在探索 `{n}` 个列表 |
| Reply to `{n}` thread<br>Reply to `{n}` threads | 回复 `{n}` 个对话 |
| Sent to `{n}` thread<br>Sent to `{n}` threads | 已发送到 `{n}` 个对话 |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | 无法发送到 `{n}` 个对话 |
| Write a follow-up for all `{n}` threads | 为全部 `{n}` 个对话写一条追问 |
| Running `{n}` background script<br>Running `{n}` background scripts | 正在运行 `{n}` 个后台脚本 |
| Running `{n}` background agent<br>Running `{n}` background agents | 正在运行 `{n}` 个后台智能体 |
| Running `{n}` background command<br>Running `{n}` background commands | 正在运行 `{n}` 条后台命令 |
| Running `{n}` background activities | 正在运行 `{n}` 项后台活动 |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | 正在运行 `{n}` 个后台脚本：`{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | 正在运行 `{n}` 个后台智能体：`{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | 正在运行 `{n}` 条后台命令：`{name}` |
| Running `{n}` background activities: `{name}` | 正在运行 `{n}` 项后台活动：`{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | 发送到 `{n}` 个对话（Enter） |
| Sign in to `{name}` | 登录 `{name}` |
| Sign in as `{name}`. | 以 `{name}` 身份登录。 |
| Connections in `{name}` | `{name}` 中的连接 |
| Who can use `{name}` | 谁可以使用 `{name}` |
| Signed in · until `{name}` | 已登录 · 有效期至 `{name}` |
| Collapse `{name}` section | 收起“`{name}`”分区 |
| Expand `{name}` section | 展开“`{name}`”分区 |
| New thread in `{name}` section | 在“`{name}`”分区中新建对话 |
| `{name}` section actions | “`{name}`”分区操作 |
| Collapse `{name}` threads | 收起“`{name}`”的对话 |
| Expand `{name}` threads | 展开“`{name}`”的对话 |
| Project: `{name}` | 项目：`{name}` |
| Section: `{name}` | 分区：`{name}` |
| Attachment: `{name}` | 附件：`{name}` |
| Folder: `{name}` | 文件夹：`{name}` |
| Thread storage: `{name}` | 对话存储：`{name}` |
| Tasks: `{name}` | 任务：`{name}` |
| Docs: `{name}` | 文档：`{name}` |
| GitHub issues: `{name}` | GitHub Issue：`{name}` |
| GitHub pull requests: `{name}` | GitHub Pull Request：`{name}` |
| Environment: `{name}` | 环境：`{name}` |
| Nothing to update on `{name}`. | `{name}` 上没有需要更新的内容。 |
| Copy branch name: `{name}` | 复制分支名：`{name}` |
| Detached HEAD: `{name}` | 分离的 HEAD：`{name}` |
| Empty branch: `{name}` | 空分支：`{name}` |
| Current: `{name}` | 当前：`{name}` |
| Checkout branch: `{name}` | 检出分支：`{name}` |
| Create a new branch from `{name}` | 从 `{name}` 创建新分支 |
| Even with `{name}` | 与 `{name}` 同步 |
| `{n}` ahead of `{name}` | 领先 `{name}` `{n}` 个提交 |
| `{n}` behind `{name}` | 落后 `{name}` `{n}` 个提交 |
| `{n}` ahead, `{n2}` behind `{name}` | 领先 `{name}` `{n}` 个、落后 `{n2}` 个提交 |
| `{n}` ahead, `{n2}` behind relative to `{name}` | 领先 `{name}` `{n}` 个、落后 `{n2}` 个提交 |
| `{n}` ahead | 领先 `{n}` 个提交 |
| `{n}` behind | 落后 `{n}` 个提交 |
| `{n}` ahead, `{n2}` behind | 领先 `{n}` 个、落后 `{n2}` 个提交 |
| `{name}` is offline | 机器“`{name}`”已离线 |
| `{name}` cleanup failed | 机器“`{name}`”清理失败 |
| `{name}` is offline. | `{name}` 已离线。 |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | 技能将安装到 `{name}` 上的 \~/.agents/skills 和 \~/.claude/skills 中，并替换已有的副本。 |
| Nothing to update on all `{n}` machines. | 所有 `{n}` 台机器上都没有需要更新的内容。 |
| `{name}` thread limit | `{name}` 上的对话上限 |
| Create a worktree from `{name}` | 从 `{name}` 创建工作树 |
| Ran `{name}` | 已运行 `{name}` |
| Ran `{n}` command<br>Ran `{n}` commands | 已运行 `{n}` 条命令 |
| Ran `{n}` tool<br>Ran `{n}` tools | 已运行 `{n}` 个工具 |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | 收起 `{n}` 个子对话 |
| `{n}` active child thread<br>`{n}` active child threads | `{n}` 个活跃的子对话 |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | `{n}` 个活跃的子对话，需要输入：`{name}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | 已运行 `{n}` 个插件步骤 |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | `{n}` 台在线机器上都没有需要更新的内容。离线：`{n2}`。 |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | 从 `{name}` 创建工作树，并从 `{name2}` 各自的默认分支创建工作树 |
| Steer current run (Enter), `{name}` to queue | 引导当前运行（Enter），`{name}` 排队 |
| Steer when ready (Enter), `{name}` to queue | 就绪时引导（Enter），`{name}` 排队 |
| Queue follow-up (Enter), `{name}` to steer | 排队追问（Enter），`{name}` 引导 |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | 启用后，localhost URL 会改写为你打开 BB 时所用的主机或 IP 地址。例如：`{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | 已归档 `{n}` 个对话 |
| Plugin: `{name}` | 插件：`{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | 已通过 API 密钥登录，`{n}` 个模型 |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | 已通过订阅登录，`{n}` 个模型 |
| Signed in, `{n}` model<br>Signed in, `{n}` models | 已登录，`{n}` 个模型 |
| Uploading `{name}` | 正在上传 `{name}` |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb 会把它加在为工作树创建的每个分支名称前面，例如 `{name}`。留空则不加前缀。 |
| {label} (skipped) | {label}（已跳过） |
| {label} · paired {label2} | {label} · {label2}配对 |
| last seen {label} | 上次在线：{label} |
| `{n}` question<br>`{n}` questions | `{n}` 个问题 |
| Question `{n}` | 问题 `{n}` |
| Question `{n}` of `{n2}` | 问题 `{n}` / `{n2}` |
| `{n}` of `{n2}` | `{n}` / `{n2}` |
| `{n}`% used | `{n}`% 已用 |
| Resets in `{n}` min | `{n}` 分钟后重置 |
| Resets in `{n}` hr | `{n}` 小时后重置 |
| Resets in `{n}` hr `{n2}` min | `{n}` 小时 `{n2}` 分钟后重置 |
| Resets `{name}` | 重置时间：`{name}` |
| Weekly · `{name}` | 每周 · `{name}` |
| Five-hour limit · `{name}` | 5 小时限额 · `{name}` |
| Daily limit · `{name}` | 每日限额 · `{name}` |
| `{n}` day limit | `{n}` 天限额 |
| `{n}` hour limit | `{n}` 小时限额 |
| Exhausted · resets in `{n}`h `{n2}`m | 限额已用尽 · `{n}` 小时 `{n2}` 分钟后重置 |
| Exhausted · resets in `{n}`m | 限额已用尽 · `{n}` 分钟后重置 |
| Exhausted · resets `{name}` | 限额已用尽 · 重置时间：`{name}` |
| Held · retry at `{name}` | 已暂停 · `{name}` 重试 |
| `{n}` hour | `{n}` 小时 |
| `{n}` minute | `{n}` 分钟 |
| `{n}` day | `{n}` 天 |
| issued `{n}` min ago | `{n}` 分钟前签发 |
| issued `{n}`h ago | `{n}` 小时前签发 |
| issued `{n}`d ago | `{n}` 天前签发 |
| used `{n}` min ago | 上次使用 `{n}` 分钟前 |
| used `{n}`h ago | 上次使用 `{n}` 小时前 |
| used `{n}`d ago | 上次使用 `{n}` 天前 |
| Column `{n}` | 列 `{n}` |
| Showing the first `{n}` rows. | 仅显示前 `{n}` 行。 |
| Showing the first `{n}` columns. | 仅显示前 `{n}` 列。 |
| Showing the first `{n}` rows and `{n2}` columns. | 仅显示前 `{n}` 行和前 `{n2}` 列。 |
| Mentions with `{name}` | 通过 `{name}` 提及 |
| Show `{name}` panel | 显示“`{name}`”面板 |
| `{n}` processor<br>`{n}` processors | `{n}` 个处理器 |
| Auto (`{n}`) | 自动（`{n}`） |
| `{n}` ready | `{n}` 个就绪 |
| `{n}` setting up | `{n}` 个设置中 |
| Project (`{n}`) | 项目（`{n}`） |
| Not found on `{name}`. Pick another machine above. | 在机器“`{name}`”上未找到。请在上方选择其他机器。 |
| `{n}` changed lines. | `{n}` 行已更改。 |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | 仅显示前 `{n}` 个已更改的文件；显示部分：`{n2}` 处插入，`{n3}` 处删除 |
| Fork `{name}` into a new bb skill | 将“`{name}`”分叉为新的 bb 技能 |
| `{n}` install<br>`{n}` installs | `{n}` 次安装 |
| Record shortcut for {label}, current shortcut `{name}` | 为“{label}”录制快捷键，当前为 `{name}` |
| Record shortcut for {label}, current shortcut unassigned | 为“{label}”录制快捷键，当前未分配 |
| Recording shortcut for {label}. Press keys or Escape to cancel. | 正在为“{label}”录制快捷键。按下按键，或按 Escape 取消。 |
| Clear shortcut for {label} | 清除“{label}”的快捷键 |
| Reset shortcut for {label} | 重置“{label}”的快捷键 |
| Sort: {label} | 排序：{label} |
| Sort: {label}, ascending | 排序：{label}，升序 |
| Sort: {label}, descending | 排序：{label}，降序 |
| `{name}` update available | `{name}` 有可用更新 |
| `{name}` CLI not installed | 未安装 `{name}` CLI |
| `{name}` update needed | `{name}` 需要更新 |
| Install `{name}` so bb can start `{name}` sessions. | 安装 `{name}`，以便 bb 启动 `{name}` 会话。 |
| `{name}`; required `{name2}`+ | `{name}`；需要 `{name2}`+ |
| Installed version unknown; required `{name}`+ | 已安装版本未知；需要 `{name}`+ |
| `{name}`; requires a newer version | `{name}`；需要更新的版本 |
| `{name}`; newer release available | `{name}`；有更新的发布 |
| Installed version unknown -\> `{name}` | 已安装版本未知 -\> `{name}` |
| Install `{name}` before starting a thread. | 开始对话前请先安装 `{name}`。 |
| Update `{name}` before starting a thread. | 开始对话前请先更新 `{name}`。 |
| Installed `{name}`; version `{name2}` or newer is required. | 已安装 `{name}`；需要 `{name2}` 或更高版本。 |
| Installed `{name}`; a newer version is required. | 已安装 `{name}`；需要更新的版本。 |
| Version `{name}` or newer is required. | 需要 `{name}` 或更高版本。 |
| Change issue #`{n}` state, currently open | 更改 Issue #`{n}` 的状态，当前为打开状态 |
| Change issue #`{n}` state, currently closed | 更改 Issue #`{n}` 的状态，当前为已关闭状态 |
| #`{n}` closed | Issue #`{n}` 已关闭 |
| #`{n}` reopened | Issue #`{n}` 已重新打开 |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | `{n}` 个仓库 · 同步于 {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | `{n}` 个仓库 · 从未同步 |
| Assigned to #`{n}` | 已将 Issue #`{n}` 分配给你 |
| Unassigned from #`{n}` | 已取消将 Issue #`{n}` 分配给你 |
| `{n}` list<br>`{n}` lists | `{n}` 个列表 |
| Explored {list} | 已探索 {list} |
| Exploring {list} | 正在探索 {list} |
| Created `{n}` file<br>Created `{n}` files | 已创建 `{n}` 个文件 |
| Deleted `{n}` file<br>Deleted `{n}` files | 已删除 `{n}` 个文件 |
| Edited `{n}` file<br>Edited `{n}` files | 已编辑 `{n}` 个文件 |
| Renamed `{n}` file<br>Renamed `{n}` files | 已重命名 `{n}` 个文件 |
| Creating `{n}` file<br>Creating `{n}` files | 正在创建 `{n}` 个文件 |
| Deleting `{n}` file<br>Deleting `{n}` files | 正在删除 `{n}` 个文件 |
| Editing `{n}` file<br>Editing `{n}` files | 正在编辑 `{n}` 个文件 |
| Renaming `{n}` file<br>Renaming `{n}` files | 正在重命名 `{n}` 个文件 |
| Running `{n}` command<br>Running `{n}` commands | 正在运行 `{n}` 条命令 |
| Ran `{n}` subagent<br>Ran `{n}` subagents | 已运行 `{n}` 个子智能体 |
| Running `{n}` subagent<br>Running `{n}` subagents | 正在运行 `{n}` 个子智能体 |
| Running `{n}` tool<br>Running `{n}` tools | 正在运行 `{n}` 个工具 |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | 正在运行 `{n}` 个插件步骤 |
| Viewed `{n}` image<br>Viewed `{n}` images | 已查看 `{n}` 张图片 |
| Viewing `{n}` image<br>Viewing `{n}` images | 正在查看 `{n}` 张图片 |
| Generated `{n}` image<br>Generated `{n}` images | 已生成 `{n}` 张图片 |
| Generating `{n}` image<br>Generating `{n}` images | 正在生成 `{n}` 张图片 |
| Updated plan `{n}` time<br>Updated plan `{n}` times | 已更新计划 `{n}` 次 |
| `{n}` search query<br>`{n}` search queries | `{n}` 个搜索查询 |
| `{n}` plugin step<br>`{n}` plugin steps | `{n}` 个插件步骤 |
| Researched {list} | 已调研 {list} |
| Researching {list} | 正在调研 {list} |
| `{n}` file change<br>`{n}` file changes | `{n}` 项文件更改 |
| Waiting for approval on {list} | 正在等待批准：{list} |
| Denied {list} | 已拒绝 {list} |
| `{n}` error<br>`{n}` errors | `{n}` 个错误 |
| `{n}` interrupted | `{n}` 个已中断 |
| {list} | {list} |
| Open folder in `{name}` | 在 `{name}` 中打开文件夹 |
| Open folder in `{name}` (`{name2}`) | 在 `{name}` 中打开文件夹（`{name2}`） |
| Cleanup failed: {message} | 清理失败：{message} |
| Machine resume failed: {message} | 无法恢复机器：{message} |
| Machine suspension failed: {message} | 无法暂停机器：{message} |
| Needs recovery: {message} | 需要恢复：{message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | 需要恢复：{message} 检查环境的文件夹，然后运行 bb environment cleanup `{name}` --recover。 |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | 机器提供商“`{name}`”（插件“`{name2}`”）失败：{message} |
| Creating `{name}`… | 正在创建 `{name}`… |
| `{n}`+ file<br>`{n}`+ files | `{n}`+ 个文件 |
| `{n}` of `{n2}` files | `{n}` / `{n2}` 个文件 |
| `{n}` of `{n2}`+ files | `{n}` / `{n2}`+ 个文件 |
| `{n}` of `{n2}` changed files match the filter | `{n2}` 个已更改的文件中有 `{n}` 个符合筛选条件 |
| `{n}` of `{n2}`+ changed files match the filter | `{n2}`+ 个已更改的文件中有 `{n}` 个符合筛选条件 |
| No files match “`{name}`” | 没有符合“`{name}`”的文件 |
| `{n}` star<br>`{n}` stars | `{n}` 个星标 |
| `{n}`K stars | `{n}`K 个星标 |
| `{n}`M stars | `{n}`M 个星标 |
| `{n}`K installs | `{n}`K 次安装 |
| `{n}`M installs | `{n}`M 次安装 |
| No skills match "`{name}`" | 没有与“`{name}`”匹配的技能 |
| No skills match "`{name}`" with these filters. | 在这些筛选条件下没有与“`{name}`”匹配的技能。 |
| No skills.sh resources match "`{name}`" | 没有与“`{name}`”匹配的 skills.sh 资源 |
| No plugins match "`{name}`" | 没有与“`{name}`”匹配的插件 |
| No plugins match "`{name}`" with these filters. | 在这些筛选条件下没有与“`{name}`”匹配的插件。 |
| Delete "`{name}`" from its current location? This cannot be undone. | 要从当前位置删除“`{name}`”吗？此操作无法撤销。 |
| `{n}` plugins listed. Adding a marketplace installs nothing. | 已列出 `{n}` 个插件。添加插件市场不会安装任何内容。 |
| Change when queued message `{n}` sends | 更改排队消息 `{n}` 的发送时间 |
| Delete queued message `{n}` | 删除排队消息 `{n}` |
| Edit queued message `{n}` | 编辑排队消息 `{n}` |
| Editing queued message `{n}` | 正在编辑排队消息 `{n}` |
| Reorder queued message `{n}` | 调整排队消息 `{n}` 的顺序 |
| Send queued message `{n}` now | 立即发送排队消息 `{n}` |
| Steer queued message `{n}` when ready | 就绪时用排队消息 `{n}` 引导 |
| Queued message `{n}` actions | 排队消息 `{n}` 的操作 |
| `{n}` attachment<br>`{n}` attachments | `{n}` 个附件 |
| Sending today at `{name}` | 将于今天 `{name}` 发送 |
| Sending tomorrow at `{name}` | 将于明天 `{name}` 发送 |
| Sending `{name}` at `{name2}` | 将于 `{name}` `{name2}` 发送 |
| Local time · `{name}` | 本地时间 · `{name}` |
| Local time · `{name}` (`{name2}`) | 本地时间 · `{name}`（`{name2}`） |
| Compact `{n}` tokens before sending | 发送前压缩 `{n}` 个 token |
| Compact `{n}`k tokens before sending | 发送前压缩 `{n}`k token |
| Compact `{n}`m tokens before sending | 发送前压缩 `{n}`m token |
| Keep all `{n}` tokens of history | 保留完整历史（`{n}` 个 token） |
| Keep all `{n}`k tokens of history | 保留完整历史（`{n}`k token） |
| Keep all `{n}`m tokens of history | 保留完整历史（`{n}`m token） |
| Compact `{n}` | 压缩 `{n}` |
| Compact `{n}`k | 压缩 `{n}`k |
| Compact `{n}`m | 压缩 `{n}`m |
| Compact `{n}` tokens, then send (Enter) | 压缩 `{n}` 个 token 后发送（Enter） |
| Compact `{n}`k tokens, then send (Enter) | 压缩 `{n}`k token 后发送（Enter） |
| Compact `{n}`m tokens, then send (Enter) | 压缩 `{n}`m token 后发送（Enter） |
| Send with all `{n}` tokens. | 带上全部 `{n}` 个 token 发送。 |
| Send with all `{n}`k tokens. | 带上全部 `{n}`k token 发送。 |
| Send with all `{n}`m tokens. | 带上全部 `{n}`m token 发送。 |
| Prompt cache expired: compacting `{n}` tokens before sending | 提示缓存已过期：发送前将压缩 `{n}` 个 token |
| Prompt cache expired: compacting `{n}`k tokens before sending | 提示缓存已过期：发送前将压缩 `{n}`k token |
| Prompt cache expired: compacting `{n}`m tokens before sending | 提示缓存已过期：发送前将压缩 `{n}`m token |
| Prompt cache expired: keeping all `{n}` tokens | 提示缓存已过期：保留全部 `{n}` 个 token |
| Prompt cache expired: keeping all `{n}`k tokens | 提示缓存已过期：保留全部 `{n}`k token |
| Prompt cache expired: keeping all `{n}`m tokens | 提示缓存已过期：保留全部 `{n}`m token |
| The next send keeps all `{n}` tokens. Click to compact first | 下次发送将保留全部 `{n}` 个 token。点击先压缩 |
| The next send keeps all `{n}`k tokens. Click to compact first | 下次发送将保留全部 `{n}`k token。点击先压缩 |
| The next send keeps all `{n}`m tokens. Click to compact first | 下次发送将保留全部 `{n}`m token。点击先压缩 |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | 提示缓存已过期。下次发送会先压缩 `{n}` 个 token。点击保留完整历史 |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | 提示缓存已过期。下次发送会先压缩 `{n}`k token。点击保留完整历史 |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | 提示缓存已过期。下次发送会先压缩 `{n}`m token。点击保留完整历史 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | 此对话闲置的时间超过了提示缓存的有效期，因此你的下一条消息会重新处理全部 `{n}` 个 token，速度更慢，费用更高。 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | 此对话闲置的时间超过了提示缓存的有效期，因此你的下一条消息会重新处理全部 `{n}`k token，速度更慢，费用更高。 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | 此对话闲置的时间超过了提示缓存的有效期，因此你的下一条消息会重新处理全部 `{n}`m token，速度更慢，费用更高。 |
| Asked by the agent through `{name}` | 智能体通过 `{name}` 提问 |
| Requested by `{name}` | 由 `{name}` 请求 |
| Loading the `{name}` form | 正在加载 `{name}` 表单 |
| Waiting for `{name}` to load. | 正在等待 `{name}` 加载。 |
| `{name}` didn't load. | `{name}` 未能加载。 |
| Show `{name}` with | 显示 `{name}` 时使用 |
| Collapse workflow `{name}` | 收起工作流“`{name}`” |
| Workflow: `{name}` | 工作流：`{name}` |
| Workflow controls: `{name}` | 工作流“`{name}`”的控制 |
| Open workflow `{name}` in side panel | 在侧边面板中打开工作流“`{name}`” |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | 收起 `{n}` 个工作流 |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | `{n}` 个工作流正在运行。显示全部 |
| `{n}`/`{n2}` agents | `{n}`/`{n2}` 个智能体 |
| Background agent: `{name}` | 后台智能体：`{name}` |
| Background agent: `{name}` · Model `{name2}` | 后台智能体：`{name}` · 模型 `{name2}` |
| Background command: `{name}` | 后台命令：`{name}` |
| Background script: `{name}` | 后台脚本：`{name}` |
| Stop background agent: `{name}` | 停止后台智能体：`{name}` |
| Stop background command: `{name}` | 停止后台命令：`{name}` |
| Stop background script: `{name}` | 停止后台脚本：`{name}` |
| What `{name}` is doing | `{name}` 正在做什么 |
| Model: `{name}` | 模型：`{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | 待办清单：已完成 `{n}`/`{n2}` 项 |
| `{n}`/`{n2}` complete | 已完成 `{n}`/`{n2}` |
| `{n}`/`{n2}` steps done | 已完成 `{n}`/`{n2}` 步 |
| Retry failed turn from {label} | 重试 {label} 失败的轮次 |
| Scheduled for {label} | 已计划于 {label} |
| Scheduled for Tomorrow `{name}` | 已计划于明天 `{name}` |
| Held by `{name}` · {message} | 被 `{name}` 暂留 · {message} |
| Waiting for `{name}` to be ready | 正在等待 `{name}` 就绪 |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | 已更改 `{n}` 个对话的负责人 |
| Show `{n}` more line<br>Show `{n}` more lines | 再显示 `{n}` 行 |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | 预览 `{n}` 个字符。完成后将加载完整输出。 |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | 预览 `{n}` 个字符。完整输出超出了详情响应的限制。 |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | 预览 `{n}` 个字符。完整输出的保留期已结束，无法再查看。 |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | 正在加载完整输出（`{n}` 个字符）… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | 无法加载完整输出（`{n}` 个字符）。 |
| `{n}` character<br>`{n}` characters | `{n}` 个字符 |
| Generated image: `{name}` | 已生成图片：`{name}` |
| Viewed image: `{name}` | 已查看图片：`{name}` |
| Open image preview: `{name}` | 打开图片预览：`{name}` |
| Open `{name}` in full screen preview | 在全屏预览中打开 `{name}` |
| Copy path for `{name}` | 复制 `{name}` 的路径 |
| Open `{name}` in editor | 在编辑器中打开 `{name}` |
| `{name}` has no changes to expand | `{name}` 没有可展开的更改 |
| `{name}` image preview | `{name}` 的图片预览 |
| Open in editor (`{name}`) | 在编辑器中打开（`{name}`） |
| detached `{name}` | 分离的 `{name}` |
| `{name}` (empty) | `{name}`（空） |
| Unknown checkout: {message} | 未知工作副本：{message} |
| Could not load models for `{name}`. | 无法加载 `{name}` 的模型。 |
| `{name}` (current thread) | `{name}`（当前对话） |
| Provider, model and reasoning (`{name}`) | 提供商、模型和推理（`{name}`） |
| Turn on {label} to use this model | 开启“{label}”以使用此模型 |
| Turn off {label} to use this model | 关闭“{label}”以使用此模型 |
| Not available with {label} set to {label2} | “{label}”设为“{label2}”时不可用 |
| Microphone `{n}` | 麦克风 `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | 仅附件（`{n}` 个文件） |
| Attachment only (`{name}`) | 仅附件（`{name}`） |
| Failed to attach: `{name}` | 无法附加：`{name}` |
| Failed to attach `{name}`: {message} | 无法附加 `{name}`：{message} |
| Question `{n}` answer | 问题 `{n}` 的回答 |
| Filter and sort: {label}, {label2} | 筛选和排序：{label}，{label2} |
| Filter and sort: {label}, {label2}, ascending | 筛选和排序：{label}，{label2}，升序 |
| Filter and sort: {label}, {label2}, descending | 筛选和排序：{label}，{label2}，降序 |
| {label}, ascending. Sort descending | {label}，升序。改为降序排序 |
| {label}, descending. Sort ascending | {label}，降序。改为升序排序 |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | 按 `{name}`+Enter 在分屏中打开。按 Escape 返回命令。 |
| {label} (Esc) | {label}（Esc） |
| Thread details: `{name}` | 对话详情：`{name}` |
| Thread: `{name}` | 对话：`{name}` |
| `{n}`+ results | `{n}`+ 个结果 |
| A compatible update to `{name}` is still available. Retry when you’re ready. | 到 `{name}` 的兼容更新仍然可用。准备好后再重试。 |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | 仅当 `{name}` 上没有运行服务器时才放弃迁移。如果迁移已在那里完成，将有两个服务器使用同一份数据运行。 |
| Actions for `{n}` threads | `{n}` 个对话的操作 |
| All `{n}` machines are offline. | 全部 `{n}` 台机器都已离线。 |
| Allow Full Disk Access for `{name}` | 允许 `{name}` 使用完全磁盘访问权限 |
| Already installed for use outside bb at `{name}`, by npm. | 已通过 npm 安装在 `{name}`，可在 bb 之外使用。 |
| Also listed in `{name}` | 也在 `{name}` 中上架 |
| Also published in `{name}` | 也已发布到 `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | `{name}` 中的另一个 bb 在 PATH 中排在前面。移除它才能安装这个。 |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | ID 为“`{name}`”的另一个插件已从 `{name2}` 安装。移除它才能安装这个。 |
| Browse {label} plugins | 浏览“{label}”类别的插件 |
| Browse to the project folder on `{name}`, or edit the path directly. | 浏览到 `{name}` 上的项目文件夹，或直接编辑路径。 |
| Can't import from `{name}` | 无法从 `{name}` 导入 |
| Can't reach `{name}`. Make sure bb is running there, then retry. | 无法连接到 `{name}`。请确认 bb 正在那里运行，然后重试。 |
| Cancel signing in to `{name}` | 取消登录 `{name}` |
| Category: {label} | 类别：{label} |
| Changelog for bb `{name}` | bb `{name}` 的更新日志 |
| Check `{name}`'s CLIs again | 重新检查 `{name}` 上的 CLI |
| Chooses `{name}` (from bb). | 选择 `{name}`（来自 bb）。 |
| Chooses `{name}` (`{name2}`). | 选择 `{name}`（`{name2}`）。 |
| Chooses `{name}`. | 选择 `{name}`。 |
| Cleanup retried for `{name}` | 已重试 `{name}` 的清理 |
| Collapse finished `{name}` turns | 折叠 `{name}` 已完成的轮次 |
| Copy plugin path: `{name}` | 复制插件路径：`{name}` |
| Could not read `{name}`'s cookies. | 无法读取 `{name}` 的 Cookie。 |
| Couldn't change the permission limit for `{name}`. | 无法更改 `{name}` 的权限上限。 |
| Couldn't change the settings for `{name}`. | 无法更改 `{name}` 的设置。 |
| Couldn't check `{name}`. | 无法检查 `{name}`。 |
| Couldn't confirm the switch to `{name}` | 无法确认已切换到 `{name}` |
| Couldn't delete the old server copy on `{name}`. | 无法删除 `{name}` 上的旧服务器副本。 |
| Couldn't move the server to `{name}` | 无法将服务器迁移到 `{name}` |
| Couldn't remove `{name}`. | 无法移除 `{name}`。 |
| Default shortcut for {label} | “{label}”的默认快捷键 |
| Default shortcuts for {label} | “{label}”的默认快捷键 |
| Deleted the old server copy on `{name}` | 已删除 `{name}` 上的旧服务器副本 |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | 删除“`{name}`”会移除该项目及其中的所有对话，包括已归档的对话。工作副本会保留在磁盘上。 |
| Disabling `{name}` failed | 停用 `{name}` 失败 |
| Enabling `{name}` failed | 启用 `{name}` 失败 |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | 输入 `{name}` 上项目文件夹的 WSL 绝对路径，例如 /home/me/repo 或 /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | 输入 `{name}` 上项目文件夹的 Windows 绝对路径，例如 C:\\Users\\me\\repo。 |
| Enter an absolute path on `{name}` to the project folder. | 输入 `{name}` 上项目文件夹的绝对路径。 |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | 所有机器和应用正在切换到 `{name}`。现在已无法取消迁移。 |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | `{name2}` 上“`{name}`”中的每个对话都可以读写此文件夹。请选择项目工作副本之外的文件夹。 |
| Failed to update `{name}`. | 无法更新 `{name}`。 |
| Files named `{name}` | 名为 `{name}` 的文件 |
| Filter plugins by category: {label} | 按类别筛选插件：{label} |
| From the `{name}` plugin. | 来自 `{name}` 插件。 |
| Global value for `{name}` | `{name}` 的全局值 |
| Global variable `{name}` | 全局变量 `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | 如果 `{name}` 上没有运行服务器，请放弃迁移，将服务器保留在这里。如果此服务器停止，请在这台电脑上运行 bb server unlock。 |
| Import `{n}` cookie<br>Import `{n}` cookies | 导入 `{n}` 个 Cookie |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | 已从 `{name}` 导入 `{n}` 个 Cookie |
| Install this `{name}` plugin from its listed npm package. | 从 `{name}` 上架的 npm 包安装此插件。 |
| Install this `{name}` plugin from its listed source repository. | 从 `{name}` 上架的源代码仓库安装此插件。 |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | 已安装在 `{name}`，但其文件夹不在你的 PATH 中。请将该文件夹添加到 PATH，以便在 bb 之外使用 bb。 |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | 已安装在 `{name}`。你可以在任何终端中控制 bb，bb 之外的智能体（例如 Claude Code 或 Codex）也可以。 |
| Installed the bb CLI skills on `{name}` | 已在 `{name}` 上安装 bb CLI 技能 |
| It isn’t compatible with this bb. `{name}` remains installed. | 它与此 bb 不兼容。`{name}` 仍保持安装。 |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | 需要 bb `{name}`，当前运行的 bb 为 `{name2}`。`{name3}` 仍保持安装。 |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | 需要 bb 插件 SDK `{name}`，当前运行的 SDK 为 `{name2}`。`{name3}` 仍保持安装。 |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | 声明了无效的 engines.bb 范围 "`{name}`"。`{name2}` 仍保持安装。 |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | 声明了无效的 engines.bbPluginSdk 范围 "`{name}`"。`{name2}` 仍保持安装。 |
| Kept as direct installs: `{name}` | 保留为直接安装：`{name}` |
| Last refresh failed: {message} | 上次刷新失败：{message} |
| Line `{n}`: expected NAME=value. | 第 `{n}` 行：应为 NAME=value。 |
| Line `{n}`: unexpected text after closing quote. | 第 `{n}` 行：右引号后有多余的文本。 |
| Line `{n}`: unterminated " quote. | 第 `{n}` 行：" 引号未闭合。 |
| Line `{n}`: unterminated ' quote. | 第 `{n}` 行：' 引号未闭合。 |
| Marketplace to install `{name}` from | 用于安装 `{name}` 的插件市场 |
| Moving server to `{name}` | 正在将服务器迁移到 `{name}` |
| Needs version `{name}` or newer | 需要 `{name}` 或更高版本 |
| No cookies were imported from `{name}` | 未从 `{name}` 导入任何 Cookie |
| No old server copy was left on `{name}` | `{name}` 上没有留下旧服务器副本 |
| Nothing to update across `{n}` plugins. | 全部 `{n}` 个插件都无需更新。 |
| Plugin for {label} | “{label}”的插件 |
| Remove "`{name}`" and all of its threads? This cannot be undone. | 要移除“`{name}`”及其所有对话吗？此操作无法撤销。 |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | 要从 bb 中移除“`{name}`”并删除其设置、机密、存储的文件和计划吗？其源文件会保留在磁盘上。若要将它移到另一个目录，请改为安装新路径，这样可以保留其设置。 |
| Remove "`{name}`" from this project? This cannot be undone. | 要从此项目中移除“`{name}`”吗？此操作无法撤销。 |
| Remove `{name}` approval | 移除 `{name}` 的批准 |
| Retry failed updates on `{name}` | 重试 `{name}` 上失败的更新 |
| Retry on `{name}` now | 立即在 `{name}` 上重试 |
| Retry update to `{name}` | 重试更新到 `{name}` |
| Retry `{name}` update to `{name2}` | 重试将 `{name}` 更新到 `{name2}` |
| Retrying the update on `{name}` | 正在 `{name}` 上重试更新 |
| Retrying the update on `{n}` machines | 正在 `{n}` 台机器上重试更新 |
| Review the update of `{name}` to `{name2}` | 查看将 `{name}` 更新到 `{name2}` |
| Revokes `{name}`'s access to this server. {label} | 撤销 `{name}` 对此服务器的访问权限。{label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | 在 `{name}` 上运行此命令，使其重新上线。机器的项目、环境和历史记录会保留。 |
| Screenshot `{n}` of `{n2}` | 截图 `{n}`/`{n2}` |
| Server moved to `{name}` | 服务器已迁移到 `{name}` |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | 这台电脑上的 bb 机器在 `{name}` 添加了一个可以运行旧版 bb 的 bb。安装会将其替换为这个。 |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | 插件市场现在列出 `{name}`。它可能包含不兼容的更改，因此在你审阅之前 bb 不会安装它。 |
| The marketplace now lists `{name}`. Review it to change the range and update. | 插件市场现在列出 `{name}`。审阅后即可更改范围并更新。 |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | 新机器将连接到 `{name}` 上的 bb 服务器。请保持那台电脑开机，以便新机器能继续工作。 |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | 服务器继续在这里运行。如果服务器仍在 `{name}` 上启动了，请在那里停止它。 |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | 服务器已从 `{name}` 迁移到 `{name2}`。旧的服务器数据仍在 `{name}` 上，并已锁定，以免 bb 用它启动服务器。可以保留它作为备份，或在新服务器正常工作后删除它。 |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | `{name}` 上的服务器正在启动。它一响应，此页面就会打开 `{name2}`。 |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | `{name}` 上的服务器正在启动。它一响应，此页面就会重新连接。 |
| The server restarted before the move to `{name}` finished, so nothing switched over. | 迁移到 `{name}` 完成之前服务器已重启，因此没有进行任何切换。 |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | 这台电脑（`{name}`）是你的 bb 服务器。添加连接到它并运行智能体的笔记本电脑或云端机器。可随时在“设置 \> 机器”中管理机器。 |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | 要卸载“`{name}`”并删除其托管文件、设置、机密、存储的文件和计划吗？ |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | 更新全部 `{n}` 个 CLI 工具 |
| Update retry requested for `{name}` | 已请求重试更新 `{name}` |
| Update to `{name}` failed and was rolled back. | 更新到 `{name}` 失败，已回滚。 |
| Updating bb on `{name}` | 正在更新 `{name}` 上的 bb |
| Updating `{n}` of `{n2}` | 正在更新第 `{n}` 个，共 `{n2}` 个 |
| Value for variable `{n}` | 变量 `{n}` 的值 |
| Variable name `{n}` | 变量名 `{n}` |
| View `{name}` update log | 查看 `{name}` 的更新日志 |
| You, from `{name}` | 你，来自 `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb 无法激活 `{name}`，已恢复 `{name2}`。 |
| bb `{name}` has no changelog in the app. | bb `{name}` 在应用内没有更新日志。 |
| {label} Nothing is ready, so bb falls back. | {label} 没有可用的服务，因此 bb 使用后备方案。 |
| {label} Test failed: {message} | {label} 测试失败：{message} |
| {label} The `{name}` plugin is not loaded. | {label} 未加载 `{name}` 插件。 |
| {label} Using `{name}`. | {label} 正在使用 `{name}`。 |
| {label} Using `{name}`. Test failed: {message} | {label} 正在使用 `{name}`。测试失败：{message} |
| {message}. The last catalog bb validated is still in use. | {message}。仍在使用 bb 上次验证的目录。 |
| `{n}` minutes | `{n}` 分钟 |
| `{n}` new commit on main<br>`{n}` new commits on main | main 上有 `{n}` 个新提交 |
| `{n}` of `{n2}` machines | `{n}` 台机器（共 `{n2}` 台） |
| `{n}` other machines have nothing to update | 其他 `{n}` 台机器无需更新 |
| `{n}` skipped | 已跳过 `{n}` 个 |
| `{n}` skipped (`{name}`) | 已跳过 `{n}` 个（`{name}`） |
| `{n}` skipped (`{name}` and `{name2}`) | 已跳过 `{n}` 个（`{name}` 和 `{name2}`） |
| `{n}` skipped (`{name}` and `{n2}` more) | 已跳过 `{n}` 个（`{name}` 及其他 `{n2}` 个） |
| `{n}` unarchived threads on this machine: | 这台机器上未归档的对话（`{n}` 个）： |
| `{n}` variable found.<br>`{n}` variables found. | 找到 `{n}` 个变量。 |
| `{name}` (from bb) | `{name}`（来自 bb） |
| `{name}` (listed by the marketplace) | `{name}`（插件市场所列） |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}`（标签 `{name2}`vX.Y.Z） |
| `{name}` authorization code | `{name}` 授权码 |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` 未确认已接管，因此此服务器保持运行但为只读。bb 会继续检查，并在 `{name}` 响应后立即完成迁移。 |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` 可用，但不在此插件遵循的版本范围 `{name2}` 内。 |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` 正在切换到新服务器。准备就绪后，此页面会立即打开它。 |
| `{name}` isn’t compatible with this bb | `{name}` 与此 bb 不兼容 |
| `{name}` isn’t compatible with this bb. | `{name}` 与此 bb 不兼容。 |
| `{name}` screenshot `{n}` | `{name}` 截图 `{n}` |
| `{name}` setup log copied | 已复制 `{name}` 设置日志 |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | `{name}` · 已导入 `{n}` 个 Cookie |
| `{name}` — Previous version and data restored. | `{name}` — 已恢复之前的版本和数据。 |
| `{name}` — already installed | `{name}` — 已安装 |
| `{name}`'s GitHub avatar | `{name}` 的 GitHub 头像 |
| `{name}`'s avatar | `{name}` 的头像 |
| `{name}`, automatically | `{name}`，自动 |
| · subdirectory `{name}` | · 子目录 `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} 测试：来自 `{name2}` 的“`{name}`”，用时 `{n}` ms。 |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} 正在使用 `{name}`。测试：来自 `{name3}` 的“`{name2}`”，用时 `{n}` ms。 |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} 没有可用的服务，因此 bb 使用后备方案。测试失败：{message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} 未加载 `{name}` 插件。测试失败：{message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | 服务器已从 `{name}` 迁移到 `{name2}`。旧的服务器数据仍在 `{name}` 上，并已锁定，以免 bb 用它启动服务器。可以保留它作为备份，或在新服务器正常工作后删除它。要删除它，`{name}` 必须在线。 |
| Plugin for `{name}` code blocks | `{name}` 代码块的插件 |
| Plugin for .`{name}` files | .`{name}` 文件的插件 |
| Address and search bar (`{name}`) | 地址和搜索栏（`{name}`） |
| Find in page (`{name}`) | 在页面中查找（`{name}`） |
| The browser could not reach `{name}`. Start the server, then reload. | 浏览器无法访问 `{name}`。请启动服务器，然后重新加载。 |
| Toggle sidebar (`{name}`) | 切换侧边栏（`{name}`） |
| BB request timed out after `{n}` seconds. | bb 请求在 `{n}` 秒后超时。 |
| BB request timed out after `{n}` ms. | bb 请求在 `{n}` 毫秒后超时。 |
| Blocked by the "`{name}`" plugin: {message} | 被插件“`{name}`”阻止：{message} |
| {message} Disable that plugin to continue. | {message} 请停用该插件以继续。 |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | 已删除 `{n}` 个未使用的插件缓存版本。 |
| Freed `{n}` B | 已释放 `{n}` B |
| Freed `{n}` KB | 已释放 `{n}` KB |
| Freed `{n}` MB | 已释放 `{n}` MB |
| Freed `{n}` GB | 已释放 `{n}` GB |
| Failed to open target: HTTP `{n}` | 无法打开目标应用：HTTP `{n}` |
| Request failed with status `{n}` | 请求失败，状态码 `{n}` |
| The clipboard image request failed with `{n}` | 剪贴板图片请求失败：`{n}` |
| Name must be `{n}` characters or fewer. | 名称不能超过 `{n}` 个字符。 |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}`（`{n}` MB）太大，无法通过此连接上传 |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}` 为 `{n}` MB，超过了 `{n2}` MB 的附件限制 |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | 适用于 `{n}` 个有父对话的对话 |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | 在 `{n}` 分钟内没有对话运行后更新 |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | 在 `{n}` 分钟内没有对话运行后更新（`{n2}` 个运行中） |
| `{n}` threads are running. Updating restarts bb and interrupts them. | 有 `{n}` 个对话正在运行。更新会重启 bb 并中断它们。 |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | 有 `{n}` 个对话正在运行。更新会重启 bb，更新后它们会继续运行。 |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}`（`{name2}`）已停止工作，因此 bb 改为显示“{label}”标题。 |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}`（`{name2}`）已停止工作，因此 bb 改为显示“{label}”。 |
| The `{name}` plugin's thread list stopped working. | 插件 `{name}` 的对话列表已停止工作。 |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | 插件 `{name}` 的对话列表已停止工作；重新加载前将显示“{label}”。 |
| The `{name}` plugin's composer stopped working. | 插件 `{name}` 的输入框已停止工作。 |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | 插件 `{name}` 的输入框已停止工作；重新加载前将显示“{label}”。 |
| Command exited with code `{n}` | 命令已退出，退出码 `{n}` |
| Command exited after signal `{name}` | 命令因信号 `{name}` 退出 |
| Couldn't set up `{name}` on `{name2}`. | 无法在 `{name2}` 上设置 `{name}`。 |
| That folder no longer exists on `{name}`. | 该文件夹在 `{name}` 上已不存在。 |
| Use an existing folder on `{name}` | 使用 `{name}` 上的现有文件夹 |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}` 上还没有这个项目。请选择如何将它放到那里——只需一次。 |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}` 上还没有这个项目。请指定 `{name}` 上的项目文件夹——只需一次。 |
| Show threads under `{name}` | 显示“`{name}`”的对话 |
| Hide threads under `{name}` | 隐藏“`{name}`”的对话 |
| Needs update · daemon protocol `{n}` · server protocol 297 | 需要更新 · 守护进程协议 `{n}` · 服务器协议 297 |
| `{name}` has no model to use yet | `{name}` 还没有可用的模型 |
| `{name}` input control crashed. | `{name}` 的输入控件崩溃了。 |
| `{name}` needs its plugin's control | `{name}` 需要其插件的控件 |
| `{name}` needs its plugin's control. | `{name}` 需要其插件的控件。 |
| Choose at least `{n}` options. | 请至少选择 `{n}` 个选项。 |
| Choose at most `{n}` options. | 最多选择 `{n}` 个选项。 |
| Enter at least `{n}` characters. | 请至少输入 `{n}` 个字符。 |
| Enter at most `{n}` characters. | 最多输入 `{n}` 个字符。 |
| Enter a value of at least `{n}`. | 请输入不小于 `{n}` 的值。 |
| Enter a value of at most `{n}`. | 请输入不大于 `{n}` 的值。 |
| Source: `{n}` selected | 来源：已选择 `{n}` 个 |
| `{n}` updates available | `{n}` 个可用更新 |
| Enter a value of at least -`{n}`. | 请输入不小于 -`{n}` 的值。 |
| Enter a value of at most -`{n}`. | 请输入不大于 -`{n}` 的值。 |
| Last used `{n}`m ago | 上次使用：`{n}` 分钟前 |
| Last used `{n}`h ago | 上次使用：`{n}` 小时前 |
| Last used `{n}`d ago | 上次使用：`{n}` 天前 |
| Last moved `{n}`m ago | 上次移动：`{n}` 分钟前 |
| Last moved `{n}`h ago | 上次移动：`{n}` 小时前 |
| Last moved `{n}`d ago | 上次移动：`{n}` 天前 |
| Last moved `{n}`m ago · `{n2}` moving | 上次移动：`{n}` 分钟前 · 正在移动 `{n2}` 个 |
| Last moved `{n}`h ago · `{n2}` moving | 上次移动：`{n}` 小时前 · 正在移动 `{n2}` 个 |
| Last moved `{n}`d ago · `{n2}` moving | 上次移动：`{n}` 天前 · 正在移动 `{n2}` 个 |
| scanned `{n}`m ago | `{n}` 分钟前已扫描 |
| scanned `{n}`h ago | `{n}` 小时前已扫描 |
| scanned `{n}`d ago | `{n}` 天前已扫描 |
| Offline · last seen `{n}`m ago | 离线 · 上次在线：`{n}` 分钟前 |
| Offline · last seen `{n}`h ago | 离线 · 上次在线：`{n}` 小时前 |
| Offline · last seen `{n}`d ago | 离线 · 上次在线：`{n}` 天前 |
| Last moved just now · `{n}` moving | 上次移动：刚刚 · 正在移动 `{n}` 个 |
| `{n}` KB | `{n}` KB |
| `{n}` MB | `{n}` MB |
| `{n}` GB | `{n}` GB |
| `{n}` TB | `{n}` TB |
| `{n}` B free | 可用 `{n}` B |
| `{n}` KB free | 可用 `{n}` KB |
| `{n}` MB free | 可用 `{n}` MB |
| `{n}` GB free | 可用 `{n}` GB |
| `{n}` TB free | 可用 `{n}` TB |
| `{n}` B freed | 已释放 `{n}` B |
| `{n}` KB freed | 已释放 `{n}` KB |
| `{n}` MB freed | 已释放 `{n}` MB |
| `{n}` GB freed | 已释放 `{n}` GB |
| `{n}` TB freed | 已释放 `{n}` TB |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | `{n2}` 个对话共 `{n}` B |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | `{n2}` 个对话共 `{n}` KB |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | `{n2}` 个对话共 `{n}` MB |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | `{n2}` 个对话共 `{n}` GB |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | `{n2}` 个对话共 `{n}` TB |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | `{n2}` 个开发实例共 `{n}` B |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | `{n2}` 个开发实例共 `{n}` KB |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | `{n2}` 个开发实例共 `{n}` MB |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | `{n2}` 个开发实例共 `{n}` GB |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | `{n2}` 个开发实例共 `{n}` TB |
| Moved `{n}`m ago · `{n2}` B | `{n}` 分钟前移动 · `{n2}` B |
| Moved `{n}`h ago · `{n2}` B | `{n}` 小时前移动 · `{n2}` B |
| Moved `{n}`d ago · `{n2}` B | `{n}` 天前移动 · `{n2}` B |
| Moved just now · `{n}` B | 刚刚移动 · `{n}` B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | `{n}` 个对话 · `{n2}` B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | `{n}` 个匹配 · `{n2}` B |
| Moved `{n}`m ago · `{n2}` KB | `{n}` 分钟前移动 · `{n2}` KB |
| Moved `{n}`h ago · `{n2}` KB | `{n}` 小时前移动 · `{n2}` KB |
| Moved `{n}`d ago · `{n2}` KB | `{n}` 天前移动 · `{n2}` KB |
| Moved just now · `{n}` KB | 刚刚移动 · `{n}` KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | `{n}` 个对话 · `{n2}` KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | `{n}` 个匹配 · `{n2}` KB |
| Moved `{n}`m ago · `{n2}` MB | `{n}` 分钟前移动 · `{n2}` MB |
| Moved `{n}`h ago · `{n2}` MB | `{n}` 小时前移动 · `{n2}` MB |
| Moved `{n}`d ago · `{n2}` MB | `{n}` 天前移动 · `{n2}` MB |
| Moved just now · `{n}` MB | 刚刚移动 · `{n}` MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | `{n}` 个对话 · `{n2}` MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | `{n}` 个匹配 · `{n2}` MB |
| Moved `{n}`m ago · `{n2}` GB | `{n}` 分钟前移动 · `{n2}` GB |
| Moved `{n}`h ago · `{n2}` GB | `{n}` 小时前移动 · `{n2}` GB |
| Moved `{n}`d ago · `{n2}` GB | `{n}` 天前移动 · `{n2}` GB |
| Moved just now · `{n}` GB | 刚刚移动 · `{n}` GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | `{n}` 个对话 · `{n2}` GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | `{n}` 个匹配 · `{n2}` GB |
| Moved `{n}`m ago · `{n2}` TB | `{n}` 分钟前移动 · `{n2}` TB |
| Moved `{n}`h ago · `{n2}` TB | `{n}` 小时前移动 · `{n2}` TB |
| Moved `{n}`d ago · `{n2}` TB | `{n}` 天前移动 · `{n2}` TB |
| Moved just now · `{n}` TB | 刚刚移动 · `{n}` TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | `{n}` 个对话 · `{n2}` TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | `{n}` 个匹配 · `{n2}` TB |
| `{n}` day<br>`{n}` days | `{n}` 天 |
| `{n}` week<br>`{n}` weeks | `{n}` 周 |
| `{n}` year<br>`{n}` years | `{n}` 年 |
| `{n}` worktree<br>`{n}` worktrees | `{n}` 个工作树 |
| `{n}` instance<br>`{n}` instances | `{n}` 个实例 |
| `{n}` development instance<br>`{n}` development instances | `{n}` 个开发实例 |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | `{n}` 处未提交的更改 |
| `{n}` commit on no branch<br>`{n}` commits on no branch | `{n}` 个不在任何分支上的提交 |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | `{n}` 处未提交的更改 · `{n2}` 个不在任何分支上的提交 |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | 删除 `{n}` 个工作副本 |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | 删除 `{n}` 个工作树 |
| Remove all `{n}` | 全部删除（`{n}` 个） |
| Keep the `{n}` with changes | 保留有更改的 `{n}` 个 |
| `{n}` storage action completed<br>`{n}` storage actions completed | 已完成 `{n}` 项存储操作 |
| `{n}` instance deleted<br>`{n}` instances deleted | 已删除 `{n}` 个实例 |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | 已删除 `{n}` 个实例 · 已释放 {label} |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | 上次检查：{label} · 归档 `{n}` 个 · 移至冷存储 `{n2}` 个 · 删除 `{n3}` 个 |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | 上次检查：{label} · 归档 `{n}` 个 · 移至冷存储 `{n2}` 个 · 删除 `{n3}` 个 · 失败 `{n4}` 个 |
| Nothing moved yet · `{n}` moving | 尚未移动任何内容 · 正在移动 `{n}` 个 |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | 无法清除：工作副本 `{name}` 属于一个保持打开的环境。请先删除该环境。 |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | 无法清除：工作副本 `{name}` 仍被“`{name2}`”使用。请先归档或移走该工作。 |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | 无法清除：工作副本 `{name}` 仍被“`{name2}`”和另外 `{n}` 个对话使用。请先归档或移走该工作。 |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | 清除 `{n}` 个已归档对话中任意大小的已存储文件。已置顶和正在运行的对话会被跳过。对话内容和已上传的附件会保留。 |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | 从 `{n}` 个已归档对话中删除 10 MB 及以上的文件。较小的文件和对话记录会保留。已置顶的对话会被跳过。此操作无法撤销。 |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | 删除它们的数据库、日志和对话文件。源工作副本会保留。上次扫描时正在运行的 `{n}` 个开发服务器会先停止。此操作无法撤销。 |
| Delete `{name}` from cold storage permanently | 从冷存储中永久删除“`{name}`” |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | 删除 `{n}` 个大文件（{label}）？ |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | 从此机器上的 `{n}` 个已归档对话中删除 {label} 已存储文件。对话内容和已上传的附件会保留。已置顶和正在运行的对话会被跳过。此操作无法撤销。 |
| Free up {label} from archived threads | 从已归档对话中释放 {label} |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | 已保留，因为它有 `{n}` 处未提交的更改 |
| No threads in cold storage match “`{name}`”. | 冷存储中没有与“`{name}`”匹配的对话。 |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | 删除 `{n}` 个遗留的工作副本（{label}）？ |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | 删除 `{n}` 个开发实例（{label}）？ |
| Remove {label} of orphaned storage? | 删除 {label} 孤立存储？ |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | 删除 `{n}` 个工作树（{label}）？ |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | 删除 {label}内未使用的 `{n}` 个工作树（{label2}）？ |
| Remove “`{name}`” anyway ({label})? | 仍然删除“`{name}`”（{label}）？ |
| Stop and remove “`{name}`” ({label})? | 停止并删除“`{name}`”（{label}）？ |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | \~/.bb-dev 中源工作副本已不存在的 `{n}` 个开发实例。仍从中运行的服务器会在删除前停止。 |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | `{n2}` 个已归档对话中有 `{n}` 个 10 MB 及以上的文件。较小的文件和对话记录会保留。 |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | `{n2}` 个已归档对话的存储中有 `{n}` 个 10 MB 及以上的文件。删除它们会保留报告等较小的文件，对话记录不受影响。 |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | 其中 `{n}` 个有未提交的更改，删除后会丢失。它们的分支会保留。此操作无法撤销。 |
| · `{n}` with uncommitted changes | · 有未提交更改：`{n}` 个 |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | “`{name}`”将被永久删除，任务描述中对它的引用也会一并删除。此操作无法撤销。 |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | “`{name}`”将不再列在此任务中。对话本身不会被删除；可用 bb tasks attach 重新关联。 |
| Delete folder “`{name}`”? | 删除文件夹“`{name}`”？ |
| Delete label “`{name}`”? | 删除标签“`{name}`”？ |
| Folder “`{name}`” was already deleted. | 文件夹“`{name}`”已被删除。 |
| Could not load the folder's contents: {message} | 无法加载文件夹的内容：{message} |
| Sub-task of `{name}`-`{n}`… | `{name}`-`{n}` 的子任务… |
| `{n}` agents | `{n}` 个智能体 |
| `{n}` agents working | `{n}` 个智能体工作中 |
| `{n}` labels | `{n}` 个标签 |
| `{n}` open tasks | `{n}` 个未完成任务 |
| Worktree · `{name}` · `{name2}` | 工作树 · `{name}` · `{name2}` |
| Worktree · `{name}` · default | 工作树 · `{name}` · 默认 |
| Worktree · default · `{name}` | 工作树 · 默认 · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Pull Request #`{n}`：`{name}`（打开） |
| Pull request #`{n}`: `{name}` (Draft) | Pull Request #`{n}`：`{name}`（草稿） |
| Pull request #`{n}`: `{name}` (Merged) | Pull Request #`{n}`：`{name}`（已合并） |
| Pull request #`{n}`: `{name}` (Closed) | Pull Request #`{n}`：`{name}`（已关闭） |
| Over the 25 MB attachment limit (`{n}` MB) | 超过 25 MB 的附件上限（`{n}` MB） |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | 评论已发布，但有 `{n}` 个附件上传失败——请在下方重试。 |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | 有 `{n}` 个任务使用此标签——删除后会从这些任务中移除。 |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | `{n}` 个项目将移到顶层。不会删除任何任务。 |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | `{n}` 个子文件夹将移到顶层。不会删除任何任务。 |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | `{n}` 个项目和 `{n2}` 个子文件夹将移到顶层。不会删除任何任务。 |
| Could not create a note: {message} | 无法创建笔记：{message} |
| Could not delete `{name}`: {message} | 无法删除 `{name}`：{message} |
| Could not move `{name}`: {message} | 无法移动 `{name}`：{message} |
| Could not reorder files: {message} | 无法重新排列文件：{message} |
| Could not save a copy: {message} | 无法保存副本：{message} |
| Moved `{name}`, but could not preserve its drop position: {message} | 已移动 `{name}`，但无法保留其放置位置：{message} |
| Invalid vault path: `{name}` | 无效的保管库路径：`{name}` |
| Changes · `{n}` worktrees | 更改 · `{n}` 个工作树 |
| All changes: `{n}` file<br>All changes: `{n}` files | 所有更改：`{n}` 个文件 |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | 所有更改：`{n}` 个文件，+`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | `{n}` 个工作树中的所有更改：`{n2}` 个文件 |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | `{n}` 个工作树中的所有更改：`{n2}` 个文件，+`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | 已更改的文件：{label}，`{n}` 个文件 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | 已更改的文件：{label}，`{n}` 个文件，+`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | 已更改的文件：{label}，`{n}` 个文件，`{n2}` 个已暂停 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | 已更改的文件：{label}，`{n}` 个文件，+`{n2}` -`{n3}`，`{n4}` 个已暂停 |
| Couldn't refresh: {message}. Showing the last known status. | 无法刷新：{message}。显示的是最后已知的状态。 |
| No local changes relative to `{name}`. | 相对于 `{name}` 没有本地更改。 |
| Show image preview for `{name}` | 显示 `{name}` 的图像预览 |
| Show raw SVG diff for `{name}` | 显示 `{name}` 的原始 SVG 差异 |
| `{n}` more file not shown<br>`{n}` more files not shown | 还有 `{n}` 个文件未显示 |
| Open BB thread `{name}` | 打开 BB 对话 `{name}` |
| No open pull requests in `{name}`. | `{name}` 中没有打开的 Pull Request。 |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI 无法连接 GitHub。请检查网络或钥匙串；插件会自动重试。（{message}） |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI 不可用或未认证。请从 cli.github.com 安装，运行 \`gh auth login\`，然后重新加载插件。（{message}） |
| `{n}` pull request<br>`{n}` pull requests | `{n}` 个 Pull Request |
| `{n}` failing | `{n}` 个失败 |
| `{n}` running | `{n}` 个运行中 |
| `{n}` uploading | `{n}` 个正在上传 |
| · `{n}` passed | · `{n}` 个通过 |
| · `{n}` passed, `{n2}` failed | · `{n}` 个通过，`{n2}` 个失败 |
| · `{n}` passed, `{n2}` pending | · `{n}` 个通过，`{n2}` 个待定 |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · `{n}` 个通过，`{n2}` 个失败，`{n3}` 个待定 |
| · `{n}` paused | · `{n}` 个已暂停 |
| Couldn't load automation: {message} | 无法加载自动化：{message} |
| Failed to delete automation: {message} | 无法删除自动化：{message} |
| Failed to run automation: {message} | 无法运行自动化：{message} |
| Failed to update automation: {message} | 无法更新自动化：{message} |
| Failed to pause automation: {message} | 无法暂停自动化：{message} |
| Failed to resume automation: {message} | 无法恢复自动化：{message} |
| No automations match "`{name}`" | 没有与“`{name}`”匹配的自动化 |
| No automations match "`{name}`" with these filters. | 在这些筛选条件下没有与“`{name}`”匹配的自动化。 |
| Working directory: \~`{name}` | 工作目录：\~`{name}` |
| Working directory: /`{name}` | 工作目录：/`{name}` |
| `{n}` env var<br>`{n}` env vars | `{n}` 个环境变量 |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | `{n}` 个环境变量：`{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` / `{n3}` |
| Agents in `{name}`, and nowhere else. | 仅限 `{name}` 中的智能体。 |
| Imported `{n}`. | 已导入 `{n}` 个。 |
| `{n}` of `{n2}` tools. | 共 `{n2}` 个工具，显示 `{n}` 个。 |
| The sign-ins could not be read: {message} | 无法读取登录信息：{message} |
| Threads that use this account switch to `{name}`. | 使用此账号的对话将切换到 `{name}`。 |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | 此服务器是从 `{name}` 上的对话启动的。开启后，Claude 和 Codex 请求会发送到其池，而不是使用下方的账号。 |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}` 当前没有可用账号，因此不会向其发送任何请求。请求会改用各提供商自己的凭据。 |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Claude 和 Codex 请求会发送到 `{name}` 上的池。开启期间，不使用此服务器上的账号。 |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Claude 请求会发送到 `{name}` 上的池。Codex 在那里没有账号，因此这些请求会改用其自己的凭据。 |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Codex 请求会发送到 `{name}` 上的池。Claude 在那里没有账号，因此这些请求会改用其自己的凭据。 |
| Image `{n}` | 镜像 `{n}` |
| Image `{n}` name | 镜像 `{n}` 名称 |
| Preset `{n}` name | 预设 `{n}` 名称 |
| Preset `{n}` CPU | 预设 `{n}` CPU |
| Preset `{n}` memory MiB | 预设 `{n}` 内存（MiB） |
| Image `{n}` Dockerfile | 镜像 `{n}` 的 Dockerfile |
| Image `{n}` Modal image ID | 镜像 `{n}` 的 Modal 镜像 ID |
| Image `{n}` source | 镜像 `{n}` 来源 |
| Copy share URL for port `{n}` | 复制共享端口 `{n}` 的 URL |
| Revoke all (`{n}`) shared ports on `{name}` | 撤销 `{name}` 上的全部共享端口（`{n}` 个） |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | 你的 `{name}` 账号已达到设备数量上限。要配对这部手机，请在仪表板中撤销一台不再使用的设备。 |
| · `{n}` viewing remotely | · 远程查看：`{n}` |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | 主机 `{name}` 已被移除。运行 \`bb connect unexpose `{n}` --host `{name}`\` 以清理此共享。 |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 无法从主机“`{name}`”（`{name2}`）共享端口 `{n}`：此主机没有 bb connect 机器凭据。请在“设置 \> 机器”中通过 Connect 注册它。 |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 无法从主机“`{name}`”（`{name2}`）共享端口 `{n}`：此主机当前未连接。请让主机上线后重试。 |
| Failed to send to main thread: {message} | 无法发送到主对话：{message} |
| Failed to start side chat: {message} | 无法开始侧边对话：{message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | 为 bb 提供私有 HTTPS 地址 `{name}`。只有你 tailnet 中的设备才能打开。 |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | 为此对话提供 `{name}` 的专用工作树（从该仓库的默认分支创建，并以对话的分支命名），而不是共享文件夹 |
| History unavailable: {message} | 历史记录不可用：{message} |
| Starred `{n}`m ago | 收藏：`{n}` 分钟前 |
| Starred `{n}`h ago | 收藏：`{n}` 小时前 |
| Starred `{n}`d ago | 收藏：`{n}` 天前 |
| Used `{n}`m ago | 使用：`{n}` 分钟前 |
| Used `{n}`h ago | 使用：`{n}` 小时前 |
| Used `{n}`d ago | 使用：`{n}` 天前 |
| PDF request failed with status `{n}`. | PDF 请求失败，状态码 `{n}`。 |
| The registry could not be reached: {message} | 无法连接注册表：{message} |
| Showing a saved copy. The registry could not be reached: {message} | 显示已保存的副本。无法连接注册表：{message} |
| `{n}` tokens | `{n}` 个 token |
| `{n}` / `{n2}` tokens | `{n}` / `{n2}` 个 token |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | 更多，任务：`{n}` 个未完成任务 |
| Building the `{name}` Modal image (first launch)… | 正在构建 Modal 镜像 `{name}`（首次启动）… |
| Preparing the `{name}` Modal image… | 正在准备 Modal 镜像 `{name}`… |
| Using the `{name}` Modal image… | 正在使用 Modal 镜像 `{name}`… |
| Codex authorization failed (HTTP `{n}`). Start again. | Codex 授权失败（HTTP `{n}`），请重新开始。 |
| Codex token exchange failed (HTTP `{n}`). Start again. | Codex 令牌交换失败（HTTP `{n}`），请重新开始。 |
| Listening for OpenRouter OAuth callback on `{name}` | 正在 `{name}` 上等待 OpenRouter OAuth 回调 |
| An agent in this thread wants to use `{name}`. | 此对话中的智能体想要使用 `{name}`。 |
| It goes to `{name}` only; the agent never sees it. | 它只会发送到 `{name}`，智能体永远看不到。 |
| This directory belongs to environment `{name}`; reuse that environment instead. | 此文件夹属于环境 `{name}`，请改为复用该环境。 |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | 此地址已开启 Tailscale Funnel，互联网上的任何人都能访问 bb。使用 \`tailscale funnel --https=`{n}` off\` 关闭它。 |
| `{n}` checkouts couldn’t be removed. First error: {message} | 无法删除 `{n}` 个工作副本。第一个错误：{message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | 每个条目都请使用“owner/repo”格式。无效：`{name}` |
| bb cloud answered HTTP `{n}` | bb cloud 返回了 HTTP `{n}` |
| Path does not exist: `{name}` | 路径不存在：`{name}` |
| Path is not a git repository: `{name}` | 路径不是 git 仓库：`{name}` |
| Environment not found: `{name}` | 找不到环境：`{name}` |
| Folder path no longer exists: `{name}` | 文件夹路径已不存在：`{name}` |
| GitHub rate limit: retry after `{name}` | GitHub 速率限制：请在 `{name}` 之后重试 |
| gh pr view timed out after `{n}`ms | gh pr view 在 `{n}` 毫秒后超时 |
| gh api graphql timed out after `{n}`ms | gh api graphql 在 `{n}` 毫秒后超时 |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes 必须是 0 到 `{n}` 之间的整数，而不是 `{name}`。 |
| Kimi Code device token request failed with status `{n}` | Kimi Code 设备令牌请求失败，状态 `{n}` |
| Kimi Code device token request failed (status `{n}`) | Kimi Code 设备令牌请求失败（状态 `{n}`） |
| Meta device token request failed with status `{n}` | Meta 设备令牌请求失败，状态 `{n}` |
| OpenAI Codex device auth failed with status `{n}` | OpenAI Codex 设备授权失败，状态 `{n}` |
| Its tools are named `{name}`\_\_\<tool\>. | 其工具名称为 `{name}`\_\_\<tool\>。 |
| Now `{name}`. Its sign-in is forgotten. | 当前为 `{name}`。其登录信息将被清除。 |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | 项目 `{name}`。只复制定义：不复制密钥，也不运行任何内容。 |
| its stored header (`{name}`), its sign-in, its switches | 其已保存的请求头（`{name}`）、登录信息和开关 |
| its stored headers (`{name}`), its sign-in, its switches | 其已保存的请求头（`{name}`）、登录信息和开关 |
| its stored header (`{name}`), its switches | 其已保存的请求头（`{name}`）和开关 |
| its stored headers (`{name}`), its switches | 其已保存的请求头（`{name}`）和开关 |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | 地址的路径中包含“`{name}`”，看起来像凭据。它会被保存并作为地址的一部分显示；密钥应放在你输入的请求头中。 |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | 地址中包含“`{name}`”，看起来像凭据。它会被保存并作为地址的一部分显示；密钥应放在你输入的请求头中。 |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`：地址的路径中包含“`{name2}`”，看起来像凭据。它会被保存并作为地址的一部分显示；密钥应放在你输入的请求头中。 |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`：地址中包含“`{name2}`”，看起来像凭据。它会被保存并作为地址的一部分显示；密钥应放在你输入的请求头中。 |
| `{n}` keys, which you enter next | `{n}` 个密钥（接下来输入） |
| `{n}` new keys, which you enter next | `{n}` 个新密钥（接下来输入） |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/zh-CN/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | “`{name}`”的 CSV 预览 |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 已离线，显示上次更新的数据。 |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 已离线，重新连接后将刷新用量。 |
| Open `{name}` | the link over a thread's row in the sidebar | 打开对话“`{name}`” |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | 打开对话“`{name}`”（有未提交的草稿） |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | 在“`{name}`”分区中新建对话 |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | “`{name}`”分区操作 |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | 打开机器“`{name}`” |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | 机器“`{name}`”的操作 |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | 轮换机器“`{name}`”的令牌 |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | 打开项目“`{name}`”的设置 |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | 项目“`{name}`”的操作 |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | 调整项目“`{name}`”的顺序 |
| `{name}` actions | a folder's row on a project's settings page | 文件夹“`{name}`”的操作 |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | 机器“`{name}`”上工作副本的操作 |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 插件“`{name}`”的操作 |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 启用插件“`{name}`” |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用插件“`{name}`” |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 插件“`{name}`”的设置 |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 打开插件“`{name}`”的详情 |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | 机器：`{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 项目“`{name}`”的预热工作树 |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 项目“`{name}`”在机器“`{name2}`”上的预热工作树 |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 项目“`{name}`”的预热工作树：文件夹“`{name2}`”的工作树 |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 项目“`{name}`”在机器“`{name2}`”上的预热工作树：文件夹“`{name3}`”的工作树 |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | 用量所在机器：`{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 所有账号的用量 |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 上 `{name2}` 的用量 |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | 调整账号“`{name}`”的顺序 |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | 打开账号“`{name}`” |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | 账号“`{name}`”的操作 |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | 打开账号“`{name}`”的详情 |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | 移除账号“`{name}`”？ |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | 重新登录账号“`{name}`” |
| Open `{name}` | an MCP connection's row | 打开 MCP 连接“`{name}`” |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能“`{name}`”的操作 |
| Enable `{name}` | an automation's row and the header of its page | 启用自动化“`{name}`” |
| Disable `{name}` | an automation's row and the header of its page | 停用自动化“`{name}`” |
| Enable `{name}`. {label} | an automation's row and the header of its page | 启用自动化“`{name}`”。{label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | 停用自动化“`{name}`”。{label} |
| `{name}` actions | an automation's row and the header of its page | 自动化“`{name}`”的操作 |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 打开插件“`{name}`”的详情 |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 查看插件“`{name}`”的详情 |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 安装插件“`{name}`” |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 安装插件“`{name}`”（{label}） |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 插件“`{name}`”已安装 |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 插件“`{name}`”已安装（{label}） |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 取消安装插件“`{name}`” |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 正在取消安装插件“`{name}`” |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 正在安装插件“`{name}`”。点击即可取消。 |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 正在取消安装插件“`{name}`” |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 查看技能“`{name}`”的详情 |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 将“`{name}`”分叉为新的 bb 技能 |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 分叉“`{name}`” |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 调整“`{name}`”的顺序 |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 在侧边栏中显示“`{name}`” |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 在页脚显示“`{name}`” |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 在页脚添加“`{name}`” |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 从页脚移除“`{name}`” |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | 未安装 `{name}` |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` 需要更新 |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | 安装 `{name}` |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | 更新 `{name}` |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 启用插件市场“`{name}`” |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 刷新插件市场“`{name}`” |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 移除插件市场“`{name}`” |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 复制技能路径：`{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 在新标签页中打开 `{name}` |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 读取的提供商：`{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 随 `{name}` 附带 |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 来自 `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 无法加载 `{name}`。 |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 正在加载技能“`{name}`” |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能“`{name}`”为 BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能“`{name}`”由 {label} 共享 |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能“`{name}`”导入自 {label} |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能“`{name}`”包含于插件“`{name2}`”，由 {label} 读取 |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能“`{name}`”包含于插件“`{name2}`”（{label} 插件） |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用插件“`{name}`”（错误，未运行） |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用插件“`{name}`”（不兼容，未运行） |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用插件“`{name}`”（缺失，未运行） |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 开启插件“`{name}`” |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 关闭插件“`{name}`” |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 已添加插件市场“`{name}`” |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 要移除插件市场“`{name}`”吗？ |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | “`{name}`”标签页的操作 |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | 关闭“`{name}`”标签页 |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | 收起“`{name}`” |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | 来自 `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已完成 |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 失败 |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已中断 |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 需要关注 |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 分配给你 |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已取消分配 |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 已送达 `{name}` 的结果 |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 续接于 `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 秒后 |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 分钟后 |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 小时后 |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 天后 |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 第 `{name}` 次尝试 |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 将于 `{name}` 重试 |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 将于明天 `{name}` 重试 |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 将于 `{name}` 继续 |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 将于明天 `{name}` 继续 |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 被 `{name}` 暂留 · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | 问题“`{name}`”的回答 |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | 在 `{name}` 中打开 |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | 在 `{name}` 中打开 |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | 用 `{name}` 打开 |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | 切换到 `{name}` |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` 已断开连接 |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 正在运行 `{name}` |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 已运行 `{name}` |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 备用模型：`{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在重新连接… `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 已被自动拒绝 |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP 服务器“`{name}`”需要你重新登录 |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 智能体未应用 `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 无法恢复上一个会话；将在不含智能体内历史记录的新会话中继续。 |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 未展示给模型 |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提示词被 UserPromptSubmit 钩子阻止：`{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 无法退出计划模式：`{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 未处理的 `{name}` 事件 |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供商“`{name}`”意外退出，代码 `{name2}` |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供商“`{name}`”意外退出，信号 `{name2}` |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供商“`{name}`”意外退出，状态未知 |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 请求超时后，提供商未能开始轮次：`{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供商已接受轮次，但未在 `{name}` 秒内开始。请求可能已卡住；停止对话会中断它。 |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 智能体“`{name}`”意外退出 |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 智能体“`{name}`”意外退出（代码 `{name2}`） |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 智能体“`{name}`”意外退出：`{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 智能体“`{name}`”意外退出（代码 `{name2}`）：`{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型“`{name}`”没有 `{name2}` 推理变体；将以默认强度启动。 |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 此 ACP 智能体的启动标志不支持推理级别“`{name}`”；将以默认强度启动。 |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 无法读取 `{name}`.mcp.json：`{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已忽略 `{name}`.mcp.json：`{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已跳过 `{name2}` 中的 MCP 服务器“`{name}`”：该名称由 bb 保留 |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已跳过 `{name2}` 中的 MCP 服务器“`{name}`”：配置不受支持 |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已跳过 `{name2}` 中的 MCP 服务器“`{name}`”：智能体未声明支持 http MCP |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已跳过 `{name2}` 中的 MCP 服务器“`{name}`”：智能体未声明支持 sse MCP |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已跳过 `{name2}` 中的 MCP 服务器“`{name}`”：未设置环境变量 `{name3}` |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供商未在 `{name}` 分钟内开始轮次，因此 bb 已将其停止。发送一条消息以重试。 |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 服务器正在迁移到 `{name}`，因此本轮已停止。迁移后请在新的轮次中继续。 |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型 `{name}` 不可用 |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 运行结束，没有回答（`{name}`） |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 智能体的存储出错，且无法重新打开：`{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型回答时主机已停止，第 `{name}` 次尝试 |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 获取延迟回答时主机已停止，第 `{name}` 次尝试 |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 生成在 `{name}` 阶段中断了一次 |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 生成在 `{name2}` 阶段连续中断了 `{name}` 次 |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型响应以停止原因 `{name}` 结束 |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code 结果失败：`{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code API 重试 `{name}`/`{name2}`，`{name3}` 毫秒后：`{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 停止原因：`{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 在运行此对话的机器上运行 codex mcp login `{name}`，然后发送一条消息。 |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已从 `{name}` 切换到 `{name2}`。 |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 无法显示问题（`{name2}`），因此以 `{name}` 回复了智能体。 |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 无法显示问题（`{name}`），因此以错误回复了智能体。 |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 不再等待你的回答（`{name2}`），因此以 `{name}` 回复了智能体。 |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 不再等待你的回答（`{name}`），因此以错误回复了智能体。 |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 无法读取收到的回答，因此以 `{name}` 回复了智能体。 |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 你的回答与问题不符（`{name2}`），因此 bb 以 `{name}` 回复了智能体。 |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 你的回答与问题不符（`{name}`），因此 bb 以错误回复了智能体。 |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 智能体在 bb 压缩对话时提问 |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 请求格式错误 |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 不提供“`{name}`”输入请求模式 |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 无法显示字段“`{name}`” |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 最多显示 `{name}` 个问题，而此表单有 `{name2}` 个 |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 无法显示表单 |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 无法读取智能体的 `{name}` 请求 |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | AskUserQuestion 的输入无效 |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ExitPlanMode 的输入无效 |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 的问题表单不支持 Codex 的机密输入 |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 无法读取 `{name}` 请求 |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回答既不是 Accept 也不是 Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 对“`{name}`”的回答与该字段不符 |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 智能体未提供“允许一次”选项 |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 智能体未提供“本次会话允许”选项 |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 智能体未提供“拒绝”选项 |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 确认对话框需要“是”或“否” |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 选择对话框需要文本 |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 输入对话框需要文本 |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 编辑器对话框需要文本 |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回答不是对话框的选项之一 |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 命令的批准请求未包含命令 |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 命令的批准请求必须至少包含一个可用决定 |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 命令的批准请求未包含与提供商无关的决定 |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 批准请求未包含与所请求权限兼容的决定 |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 选择请求需要非空的选项列表 |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: 扩展界面的标题不能为空 |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 接受表单需要所请求的表单值 |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 接受 URL 时不包含表单值 |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 不支持的输入请求只能拒绝或取消 |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 响应中包含未请求的字段 |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 会话批准必须包含已授予的权限 |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 权限授予的批准必须包含已授予的权限 |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 缺少问题“`{name}`”的回答 |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 问题“`{name2}`”选择了未知选项“`{name}`” |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 问题“`{name}`”的回答为空 |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 一条消息最多向模型展示 `{name}` 张图片。 |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 无法识别图片。已告知模型附有一张图片。 |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 大小为 `{name}`；图片最大为 `{name2}`。 |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 大小为 `{name}`；图片最大为 `{name2}`。已将其作为文件告知模型。 |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 无法读取：`{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 环境目录已更新为 `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`。在该文件夹存在之前，智能体无法使用它。 |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`。在这些文件夹存在之前，智能体无法使用它们。 |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` 之后提供商 `{name}` 秒无活动 |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用文件夹：`{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用分支：`{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用分支：`{name}`（`{name2}`） |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用 `{name}`（`{name2}`）上的预热工作树 |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用最近获取的 `{name}`（`{name2}`）上的预热工作树；它可能不是最新的 |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已将预热工作树从 `{name}` 移到 `{name2}`；设置将重新运行 |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已将 `{name}` 的预热工作树从 `{name2}` 移到 `{name3}`；其设置将重新运行 |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已跳过 `{name}`：它已不再是此项目的文件夹 |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在获取 `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已获取 `{name}` |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用最近获取的 `{name}`（`{name2}`）；它可能不是最新的 |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已从 .worktreeinclude 复制 `{name}` 个文件 |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 工作树位于 `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已创建分支 `{name}` |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在构建 Modal 镜像 `{name}`（首次启动）… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在准备 Modal 镜像 `{name}`… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用 Modal 镜像 `{name}`… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在等待创建分支 `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已准备好创建分支 `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在创建分支 `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在等待切换到分支 `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已准备好切换到分支 `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在切换到分支 `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已切换到分支 `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已在分支 `{name}` 上 |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — 已在分屏中打开 |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — 已在分屏中打开；{label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — 包含已在分屏中打开的对话 |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`：某个账号的用量窗口已用至少 80%。 |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`：某个账号的用量窗口已用至少 95%。 |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 正在 `{name}` 上读取 |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 已在 `{name}` 上读取 |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | 安装插件“`{name}`”？ |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | 安装插件“`{name}`”？ |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | 安装“`{name}`” |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | 安装 `{name}` |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 当前版本：`{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 失败于 `{name}`。 |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 更新到 `{name}` |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | 当前使用 `{name}`。 |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` 需要配置 |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` 需要设置。 |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | 在 `{name}` 上设置… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | 机器“`{name}`”已暂停 |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | 落后于 `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | 与 `{name}` 冲突 |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | 下次运行：`{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | 正在检查 `{name}`… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | 正在从 `{name}` 导入… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | 从 `{name}` 导入 |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在将数据发送到 `{name}` |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在启动 `{name}` 上的服务器… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在重新连接 `{name}`… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在打开位于 `{name}` 的服务器… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | 已被项目“`{name}`”使用。 |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` 代码块 |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` 插件。`{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` 崩溃 |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` 已停止工作。 |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 安装失败 |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 更新失败 |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 安装日志 |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 更新日志 |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | 移除附件“`{name}`” |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull Request #`{name}`，{label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull Request `{name}`：{label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 工作树 `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 与 `{name}` 冲突 |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 落后于 `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`”的上级文件夹 |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 重命名文件夹“`{name}`” |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 删除文件夹“`{name}`” |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 编辑标签“`{name}`” |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 删除标签“`{name}`” |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 编辑预设“`{name}`” |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 删除预设“`{name}`” |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 解除对话“`{name}`”的关联 |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 通知对话“`{name}`” |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 查看“`{name}`” |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 重试上传“`{name}`” |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 移除附件“`{name}`” |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 打开任务 `{name}`：`{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 在“任务”中打开 `{name}` |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | 提供商“`{name}`”的操作 |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | 覆盖 `{name}` |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` 的值 |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | 变量 `{name}` 的值 |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | 在 `{name}` 上设置 |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | 添加 `{name}` |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | 复制 `{name}` |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | 设置（`{name}`） |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | 查看全部：`{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` 截图 |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | 将 `{name}` 更新到 `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | 更新失败：`{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | 下次运行：`{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`（`{name2}`）已停止工作。 |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | 更新到 `{name}` 失败 |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | 配置 `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | 配置 `{name}`。 |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 已查看：`{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 展开 `{name}` 的差异 |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 收起 `{name}` 的差异 |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已修改 · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已添加 · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已删除 · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已重命名 · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已复制 · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 冲突 · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 未知 · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 插件“`{name}`”未运行 |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 插件“`{name}`”不兼容 |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 插件“`{name}`”未运行：`{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 插件“`{name}`”不兼容：`{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | 在项目“`{name}`”中 |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | 搜索：`{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | 打开对话“`{name}`” — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | 清除“`{name}`” |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 此对话中的 `{name}` |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 为智能体启用 `{name}` |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 需要更多权限 |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 添加 `{name}`？ |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 更改 `{name}`？ |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 此项目（`{name}`） |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 项目 `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 作为 `{name}` 请求头发送。 |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 作为 `{name}` 请求头发送。 |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 的密钥 |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 登录另一个 `{name}` 账号 |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 重新登录 `{name}` |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 为 `{name}` 添加 API 密钥 |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 为 `{name}` 使用 API 密钥 |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 账号“`{name}`”的操作 |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 新的 `{name}` 账号 |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` API 密钥 |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | “`{name}`”的名称 |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | 使用 `{name}` |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | 正在渲染 `{name}` |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | 运行 `{name}` |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | 选择“`{name}`” |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | “`{name}`”的操作 |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`，`{name2}` 个共享的端口 |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | .`{name}` 文件 |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 在 `{name2}` 上重试更新 `{name}` |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 将 `{name}` 更新到 `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 立即在 `{name}` 上重试 |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 重新检查 `{name}` 上的 CLI |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 重试 `{name}` 上失败的更新 |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 重试将 `{name}` 更新到 `{name2}` |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/zh-CN/patterns.json`, the entries with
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
| `{n}`h | `{n}` 小时 |
| `{n}`d | `{n}` 天 |
| `{n}`m | `{n}` 分钟 |
| `{n}`h `{n2}`m | `{n}` 小时 `{n2}` 分钟 |
| `{n}`d `{n2}`h | `{n}` 天 `{n2}` 小时 |
| now | 现在 |
| `{n}`h · `{name}` | `{n}` 小时 · `{name}` |
| `{n}`d · `{name}` | `{n}` 天 · `{name}` |
| `{n}`d usage | `{n}` 天用量 |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`：`{label2}`。`{label3}` |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/zh-CN/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| open | next to the icon "ArrowUpRight" | 打开 | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | 打开 | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | 草稿 | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | 已合并 | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | 已关闭 | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | 打开 | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | 已关闭 | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | 已批准 | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | 批准了 | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | 发表了评论 | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | 审阅已驳回 | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | 状态 — open、closed、merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | 负责人，或 @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | 创建者 | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | 带有标签 | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | 在仓库中 | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | 缺少 — assignee、label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | 打开 | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | 已关闭 | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| error | as the word of bb's markup "timeline-row-status" | 错误 | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | 已中断 | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | 父对话 | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| elapsed | as the word of bb's markup "workflow-run-time" | （已运行） | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | （共用时） | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | 来自 | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Image | in the plugin "environment-modal-sandbox" | 镜像 | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) |
| open | in the plugin "bb--github-pr-status" | 打开 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | 草稿 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | 已合并 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | 已关闭 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| Get a new code | next to "getbb.app rejected the new pairing." | *kept in English on purpose* | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164), and the tail after the link would keep bb's space before it, so the line stays English whole: the lead has an empty value, the link stays English here only (the other lines with this link translate it) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | 。安装其中任意一个，你在 bb 中使用的每个智能体都能运行它。 | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| Check microphone access | next to "to see available devices." | *kept in English on purpose* | Settings → Voice input, no microphone listed (#469): the button "Check microphone access" and "to see available devices." A row cannot translate the button's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the button stays English next to it only |
| Install | next to ", then join the bb beta to install the app on your iPhone." | 先安装 | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | ，然后加入 bb 的 Beta 版测试，即可在 iPhone 上安装应用。 | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| This version of the bb app can't sign in to bb on its own. | next to "and it signs in for you, or enter a code below." | *kept in English on purpose* | the pairing screen of an outdated bb app (#469): bb's reason, the link "Get the latest app" and "and it signs in for you, or enter a code below." A row cannot translate the link's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the reason and the link stay English next to it only (the reason and the link elsewhere keep their translation) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | *kept in English on purpose* | the pairing screen of an outdated bb app (#469): bb's reason, the link "Get the latest app" and "and it signs in for you, or enter a code below." A row cannot translate the link's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the reason and the link stay English next to it only (the reason and the link elsewhere keep their translation) |
| Managed in | next to "global settings" | 管理位置： | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the lead is worded for the link's words here only |
| global settings | next to "Managed in" | 全局设置 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| . | next to "Managed in" | 。 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Inherited from | next to "global settings" | 继承来源： | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the lead is worded for the link's words here only |
| global settings | next to "Inherited from" | 全局设置 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| . | next to "Inherited from" | 。 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Sign in | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Enter this code | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | 也被以下命令使用： | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | 。具体运行哪个命令取决于上下文。 | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | 快捷键已被以下命令使用： | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | 。是否替换为： | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| ? | next to "Shortcut already used by" | ？ | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value); the question mark is full-width here (Typography rule 1) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | 还没有可用的路由。请在以下位置设置： | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | 设置 → 机器 | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| . | next to "No route is ready yet. Set one up in" | 。 | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | 已在此处退出登录，但 getbb.app 未确认已撤销此服务器（ | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ）。请在以下位置将其移除： | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | 仪表板 | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| . | next to "). Remove it from" | 。 | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| . | next to "Default shortcut left unbound: also used by" | 。 | Settings → Keyboard shortcuts, a default shortcut that another command has: "Default shortcut left unbound: also used by" + " " + the commands' titles + "." (bb 0.52, SettingsView, #480); the full stop after the titles is full-width here (Typography rule 1) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/zh-CN/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | 正在等待批准 │ 以运行 │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | 正在等待批准 │ 以使用 │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | 正在等待权限 │ 以使用 │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | 正在送达权限 │ 以使用 │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | 正在等待批准 │ 以编辑文件 | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | 已列出 │ `{name}` 中的文件 | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | 正在列出 │ `{name}` 中的文件 | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | 该对话的 │ `{n}` 个子对话 │ 也将被删除。 | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | 这些对话的 │ `{n}` 个子对话 │ 也将被删除。 | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | 该对话的 │ `{n}` 个子对话 │ 也将被归档。已归档的对话仍可访问，也可以取消归档。 | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | 这些对话的 │ `{n}` 个子对话 │ 也将被归档。已归档的对话仍可访问，也可以取消归档。 | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | 正在等待批准： │ `{n}` 条命令 | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | 正在等待批准： │ `{n}` 项文件更改 | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | 正在等待批准： │ `{n}` 个工具 | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | 已搜索 │ `{name2}` 中的“`{name}`” | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | 已搜索 │ “`{name}`” | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | 已搜索 │ `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | 已搜索 │ 文件 | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | 正在搜索 │ `{name2}` 中的“`{name}`” | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | 正在搜索 │ “`{name}`” | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | 正在搜索 │ `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | 正在搜索 │ 文件 | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | 已探索 │ `{n}` 个文件 | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | 已探索 │ `{n}` 次搜索 | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | 已探索 │ `{n}` 个列表 | timeline: header of a finished group of file listings |
| Explored │ {list} | 已探索 │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | 正在探索 │ `{n}` 个文件 | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | 正在探索 │ `{n}` 次搜索 | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | 正在探索 │ `{n}` 个列表 | timeline: header of a running group of file listings |
| Exploring │ {list} | 正在探索 │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | 已更新计划 │ `{n}` 次 | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | 正在更新 │ 计划 | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | 已调研 │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | 正在调研 │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | 正在等待批准： │ {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | 已拒绝 │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Searched files │ for `{name}` in `{name2}` | 已搜索 │ `{name2}` 中的“`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | 已搜索 │ “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | 正在搜索 │ `{name2}` 中的“`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | 正在搜索 │ “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | 已找到 │ `{name2}` 中匹配“`{name}`”的文件 | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | 已找到 │ 匹配“`{name}`”的文件 | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | 正在查找 │ `{name2}` 中匹配“`{name}`”的文件 | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | 正在查找 │ 匹配“`{name}`”的文件 | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | 新 │ 分支 | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| `{n}` thread │ selected<br>`{n}` threads │ selected | 已选择 `{n}` 个对话 │ ∅ | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | 打开 │ \[…\] │ 并丢弃未保存的更改？ | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}` 项待修复 │ ∅ | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | `{n}` │ 个对话 | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | 这会永久删除数据库、设置和插件数据。这些数据是 │ \[…\] │ 在服务器迁移到 │ \[…\] │ 时保留下来的。位于 │ \[…\] │ 上的服务器不受影响。 | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ / │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | 已发送到 │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | 已送达 │ \[…\] │ 的结果 | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | 正在等待批准 │ 以编辑 │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ 已分配给父对话 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; bb spaces a timeline row's pieces with CSS, so the whole phrase sits in the verb's piece and the last piece stays empty |
| \[…\] │ released from │ parent | \[…\] │ 已脱离父对话 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; bb spaces a timeline row's pieces with CSS, so the whole phrase sits in the verb's piece and the last piece stays empty |
| \[…\] │ transferred to │ parent | \[…\] │ 已转移给父对话 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; bb spaces a timeline row's pieces with CSS, so the whole phrase sits in the verb's piece and the last piece stays empty |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | 仅显示前 │ \[…\] │ 行，共 │ \[…\] │ 行。 | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | 差异过大，无法显示（ │ \[…\] │ 行已更改）。 | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | 仅显示前 │ \[…\] │ 个已更改的文件，其余更改已省略。 | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | 仅显示前 │ \[…\] │ 个条目；此项目还有更多内容。 | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | `{n}`+ 个文件 │ · 显示部分 | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | 创建了此 Issue · 更新于 │ `{n}` 分钟前 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | 创建了此 Issue · 更新于 │ `{n}` 小时前 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | 创建了此 Issue · 更新于 │ `{n}` 天前 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | 创建了此 Pull Request · 更新于 │ `{n}` 分钟前 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | 创建了此 Pull Request · 更新于 │ `{n}` 小时前 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | 创建了此 Pull Request · 更新于 │ `{n}` 天前 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ 通过 | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ 通过 │ · `{n3}` 失败 | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | 动态 · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | 已更改的文件 · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ 个文件 | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | · │ `{n}` │ 个文件 │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · 用量达到 │ `{n}` │ % 时优先使用其他账号 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · `{n}` 小时 `{n2}` 分钟后重置 │ · 用量达到 │ `{n3}` │ % 时优先使用其他账号 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · `{n}` 分钟后重置 │ · 用量达到 │ `{n2}` │ % 时优先使用其他账号 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · 重置时间：`{name}` │ · 用量达到 │ `{n}` │ % 时优先使用其他账号 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | 上次使用 │ 刚刚 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | 上次使用 │ `{n}` 分钟前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | 上次使用 │ `{n}` 小时前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | 上次使用 │ `{n}` 天前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | 包含于 │ 插件“`{name}`”。 | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | 包含于 │ 插件“`{name}`”，由 `{name2}` 读取。 | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| Sign out of │ \[…\] | 退出登录 │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | 已重新登录到 │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | 已连接 │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | 无法读取更改： │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | 远程访问使用你的 bb 账号。登录后，此 bb 会获得一个私有 URL，例如 │ \[…\] │ \[…\] │ 。你的代码和数据会保留在这台机器上。 | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | 你可以在 │ \[…\] │ 仪表板中撤销手机的访问权限。 | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | 中心节点 │ 正在接受请求 │ · │ \[…\] │ 个请求进行中 · 使用的机器： │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | 中心节点 │ 未接受请求 │ · │ \[…\] │ 个请求进行中 · 使用的机器： │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | 中心节点 │ 正在接受请求 │ · │ \[…\] │ 个请求进行中 · │ 没有机器使用 | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | 中心节点 │ 未接受请求 │ · │ \[…\] │ 个请求进行中 · │ 没有机器使用 | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | 打开 │ \[…\] │ 登录页面 | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | 将于 │ 今天 `{name}` 发送 | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | 将于 │ 明天 `{name}` 发送 | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | 将于 │ `{name}` `{name2}` 发送 | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | 始终在显示 │ \[…\] │ 时使用 | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | `{n}` │ \[…\] │ `{n2}` │ 个智能体 | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | `{n}`/`{n2}` 个智能体 · 已运行 │ \[…\] │ ∅ | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | `{n}`/`{n2}` 个智能体 · 共用时 │ \[…\] │ ∅ | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | `{n}`/`{n2}` 个智能体 · │ 未开始 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | 找到的工作树：`{n}` 个 │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | 已选择 `{n}` 个实例 │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | ∅ │ `{n}` 天后 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | ∅ │ `{n}` 周后 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | ∅ │ `{n}` 年后 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | 等待删除的工作副本：`{n}` 个 │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | 还关联了其他对话： │ `{n}` 个 | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | 将在 │ `{name}` 中创建 │ 。 | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | 将在 │ 保管库根目录中创建 │ 。 | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | `{n}` │ 个 PR | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | `{n}` │ 个 PR │ · │ `{n2}` │ 个失败 | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | 全部撤销（ │ \[…\] │ ） | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | 连接于 │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | 不可用 — │ 未知原因 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | 不可用 — │ 共享 URL 尚未解析。 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | 不可用 — │ 主机 `{name}` 已被移除。运行 \`bb connect unexpose `{n}` --host `{name2}`\` 以清理此共享。 | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 不可用 — │ 无法从主机“`{name}`”（`{name2}`）共享端口 `{n}`：此主机没有 bb connect 机器凭据。请在“设置 \> 机器”中通过 Connect 注册它。 | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 不可用 — │ 无法从主机“`{name}`”（`{name2}`）共享端口 `{n}`：此主机当前未连接。请让主机上线后重试。 | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | 不可用 — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | `{n}` │ 个插件 · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | `{n}` │ 个插件 · │ 刷新于 `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | 打开此 │ \[…\] │ 链接？ | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | 在此设备上始终允许此 BB 站点的 │ \[…\] │ 链接 | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ 正在控制 | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | 浏览器自动化正在控制 │ ∅ | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | 你的对话、设置和插件数据将迁移到 │ \[…\] │ 。完成后，所有机器和应用都会切换过去，当前的服务器机器会作为普通机器继续运行。 | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | 迁移后，机器和应用将通过此地址访问位于 │ \[…\] │ 上的服务器。 | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ 。bb 会将它重命名为旁边的备份文件夹，绝不会合并。 | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | 在服务器机器上运行 │ \[…\] │ ，或在已登录的设备上打开“设置 → 设备”，然后输入代码。 | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | 通过以下命令转发到其他机器： │ \[…\] │ 。主机器使用其本地 Git 身份验证。 | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ 条来自 bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | 也可通过 CLI： │ \[…\] │ 和 │ \[…\] │ 。 | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | HTTPS 清单 URL、 │ \[…\] │ ，或 │ \[…\] │ 指向 bb 服务器所在机器上的目录。 | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | 上架者： │ \[…\] │ （BB 不审核的第三方市场） | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | 上架者： │ \[…\] │ 。BB 不审核其插件。 | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb 无法激活 │ \[…\] │ 。已恢复 │ \[…\] │ 及其数据。 | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | 将 │ \[…\] │ 更新到 │ \[…\] │ ？ | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | 继续使用 │ \[…\] │ 并在有兼容的插件版本时再次检查。 | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | 在插件提供的查看器中打开以下文件： │ \[…\] │ 以及以下名称的文件： │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | 已从 │ \[…\] │ 切换到 │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | \[…\] │ / │ `{n}` │ 个 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ 个 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ 个 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ 个 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | 插件表单崩溃了。 │ 点击“取消”以继续。 │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | 插件表单崩溃了。 │ 点击“停止轮次”以继续。 │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | 插件表单不可用。 │ 点击“取消”以继续。 │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | 插件表单不可用。 │ 点击“停止轮次”以继续。 │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | 浏览以下机器上的文件，并指定已有的工作副本： │ \[…\] │ 。 | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | 正在克隆到 │ \[…\] │ …可能需要一些时间。 | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | 设置 │ \[…\] │ 于 │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | 上次在线： │ 刚刚 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | 上次在线： │ `{n}` 分钟前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | 上次在线： │ `{n}` 小时前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | 上次在线： │ 昨天 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | 上次在线： │ `{n}` 天前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | 上次在线： │ `{n}` 周前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | 上次在线： │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | 超时 `{n}` 秒 │ ∅ | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | 另有 `{n}` 个参数未显示 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | 另有 `{n}` 个参数未显示 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | ∅ │ 启用上方的网页通知以接收更新。 │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | ∅ │ 启用上方的桌面端通知以接收更新。 │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | 磁盘空间： │ \[…\] │ 可用，共 │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Active │ agents working now | 活跃 │ 正在工作的智能体 | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | 智能体对话 │ `{n}` │ 个正在工作 | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | 任务 │ \[…\] │ 未找到。 | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | 任务 │ \[…\] │ 已创建，但有 │ `{n}` │ 个附件上传失败。 │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | 任务 │ \[…\] │ 已创建，但有 │ `{n}` │ 个附件上传失败。 │ ∅ │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | 在终端中登录 │ \[…\] │ ∅ | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | 在下方终端中登录 │ \[…\] │ ∅ | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | 请在以下网站登录，然后粘贴其显示的代码： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | 请在以下网站登录： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | 请在以下网站输入此代码： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | 在插件提供的查看器中打开以下名称的文件： │ ∅ │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | 管理 │ 标签、预设、文件夹 | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | 此项目中的 MCP │ ∅ | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | 分支来源： │ 默认 | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | 复用： │ 默认 | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` 与此 bb 不兼容。 │ \[…\] │ 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。 | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 需要 bb `{name}`，当前运行的 bb 为 `{name2}`。 │ \[…\] │ 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。 | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 需要 bb 插件 SDK `{name}`，当前运行的 SDK 为 `{name2}`。 │ \[…\] │ 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。 | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 声明了无效的 engines.bb 范围 "`{name}`"。 │ \[…\] │ 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。 | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 声明了无效的 engines.bbPluginSdk 范围 "`{name}`"。 │ \[…\] │ 仍保持安装。继续使用它，并在有兼容的插件版本时再次检查。 | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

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
| Settings | `/settings/*` | 设置 | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | 常规 · 设置 | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | 常规 · 设置 | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | 提供商 · 设置 | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | AI 服务 · 设置 | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | 外观 · 设置 | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | 键盘 · 设置 | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | 浏览器 · 设置 | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | 文件 · 设置 | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | 项目 · 设置 | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | 机器 · 设置 | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | 移动端 · 设置 | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | 设备 · 设置 | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | 环境变量 · 设置 | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | 更新 · 设置 | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | 已安装的插件 · 设置 | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | 插件市场 · 设置 | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | 实验功能 · 设置 | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | 帮助与社区 · 设置 | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | 已归档的对话 · 设置 | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · 设置 | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · 设置 | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · 设置 | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · 设置 | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | 浏览 · 插件 | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | 已安装 · 插件 | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | 创建插件 · 插件 | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | {label} · 插件 | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | {label} · 插件 | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · 插件 | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 浏览 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 浏览 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | 我的技能 · 技能 | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · 技能 | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · 技能 | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | 浏览 · 技能 | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | 浏览 · 技能 | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | 我的技能 · 技能 | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · 技能 | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · 技能 | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | 已安装 · 自动化 | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 浏览 · 自动化 | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · 自动化 | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · 自动化 | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | 存储与保留 | the panel of the experimental Storage \& retention plugin |
