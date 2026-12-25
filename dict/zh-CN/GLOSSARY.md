# Simplified Chinese glossary for bb

> Terminology decisions are listed under "Decisions" at the end. The
> dictionary awaits a review by a native speaker.

Fixed terminology: one English term = one Chinese equivalent across the whole
interface. Language code `zh-CN` (directory `dict/zh-CN/`, dictionary field
`"zh-CN"`). Browsers sending `zh`, `zh-CN`, `zh-SG`, `zh-MY` or `zh-Hans` get
this dictionary on Automatic; `zh-TW`, `zh-HK`, `zh-MO` and `zh-Hant` stay
English rather than get the wrong script.

## Core terms

| English | Chinese | Note |
|---|---|---|
| thread | 对话 | an agent conversation; “线程” is a programming thread and wrong here |
| new thread | 新对话 | |
| child thread / parent thread | 子对话 / 父对话 | the bare key "Parent" is 父级 |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | 父对话; 同一环境 | like 子对话; 同一环境 is short already |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | 任务：…、文档：…、GitHub Issue：…、GitHub Pull Request：… | the heading's words and the full-width colon of 项目：…; the item and the tracker project as written, the status by its entry |
| conversation | 对话 | same thing as a thread in bb |
| side chat | 侧边对话 | also the plugin name |
| turn | 轮次 | "this turn" → 本轮 |
| session (a provider session) | 会话 | |
| project | 项目 | |
| environment | 环境 | |
| worktree | 工作树 | as in the Chinese Git documentation and VS Code |
| workspace | 工作区 | |
| checkout (noun: a project's copy on a machine) | 工作副本 | "Project checkout" 项目工作副本; the Git action and the HEAD row "Checkout" are 检出 (see Git) |
| machine | 机器 | |
| host | 主机 | |
| server | 服务器 | |
| provider | 提供商 | Claude Code, Codex, Pi |
| model | 模型 | |
| reasoning | 推理 | |
| effort (reasoning effort) | 推理强度 | bare "Effort" → 强度 |
| thinking (indicator) | 思考中… | |
| plugin | 插件 | |
| marketplace | 市场 | the plugin marketplace: 插件市场 |
| skill | 技能 | |
| prompt | 提示词 | |
| tool | 工具 | |
| agent | 智能体 | the mainland term for AI agents; “代理” also means a network proxy |
| proxy | 代理 | |
| settings | 设置 | |
| automation | 自动化 | |
| workflow | 工作流 | |
| memory (agent memory) | 记忆 | |
| memory (RAM) | 内存 | |
| terminal | 终端 | |
| filesystem | 文件系统 | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | 折叠 / 展开 | |
| snapshot (of a sandbox or a filesystem) | 快照 | |
| compute (a cloud machine's running resource) | 计算资源 | |
| panel | 面板 | |
| pane | 窗格 | |
| sidebar | 侧边栏 | |
| footer (sidebar footer) | 页脚 | as in 自定义页脚, 隐藏页脚, 更多页脚操作; the settings title "Sidebar footer" (侧边栏底部) and "Footer icons" (底部图标) keep their earlier wording, the same place |
| composer | 输入框 | |
| timeline | 时间线 | |
| attachment | 附件 | |
| goal | 目标 | |
| plan | 计划 | |
| permission mode | 权限模式 | |
| usage | 用量 | |
| limit (quota) | 限额 | "usage limits" → 用量限额 |
| limit (a configured maximum) | 上限 | "Concurrency limit" → 并发上限 |
| steer (a running turn) | 引导 | |
| follow-up | 追问 | |
| handoff | 交接 | |
| queue / queued message | 队列 / 排队消息 | |
| toast | 通知 | |
| notification | 通知 | |
| archive / unarchive | 归档 / 取消归档 | |
| pin / unpin | 置顶 / 取消置顶 | |
| server move | 服务器迁移 | |
| desktop app | 桌面应用 | |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | 桌面端 | one value for both meanings, pairs with 移动端 (Mobile); bare 桌面 reads as the desktop screen |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | 笔记本电脑, 云端 | |
| safe mode (plugins) | 安全模式 | |
| Default (an option) | 默认 | |
| System default | 跟随系统 | |
| Automatic (…) (a file viewer option) | 自动（…） | |
| preset | 预设 | |
| remote access | 远程访问 | |
| pairing / pair | 配对 | |
| "paired <time>", "last seen <time>" in a machine's status line | “2 分钟前配对”, “上次在线：3 小时前” | |
| "<n> to fix" (Provider CLIs badge of a machine) | “2 项待修复” | |
| approve / approval | 批准 | |
| compact (context) | 压缩 | |
| sandbox | 沙箱 | |
| secret | 机密 | |
| vault (Docs plugin) | 保管库 | |
| route (how machines reach the server) | 路由 | |
| warm worktrees (set up ahead of time) | 预热工作树 | the badge "3 warm" → 3 个已就绪 |
| cold storage (archived threads moved to files) | 冷存储 | |
| thread outline | 对话大纲 | |
| section (a group in the sidebar, "Collapse … section") | 分区 | |
| Home (the start page, first button of the navigation rail) | 首页 | |
| needs attention (a child thread's status after its title, coordinator's timeline) | 需要关注; also 已完成, 失败, 已中断, 分配给你, 已取消分配 | |
| rail (strip beside the conversation) | 侧轨 | |
| directive (Markdown) | 指令块 | "instructions" is 指令 |
| instructions | 指令 | "Custom instructions" → 自定义指令 |
| tailnet | tailnet | |
| account | 账号 | |
| sign in / sign out | 登录 / 退出登录 | |
| repository | 仓库 | |
| phone | 手机 | |
| device (a browser, phone or computer signed in to this bb) | 设备 | |
| sign-in (noun; device sign-in) | 登录；“已登录的设备” | |
| Require sign-in (the switch in Settings → Devices) | 要求登录 | |
| revoke (a signed-in device) | 撤销 | |
| MCP connection (an MCP server connected to bb) | MCP 连接 | |
| header (HTTP request header) | 请求头 | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | 开关（其开关） | |
| script (bb harness, background script) | 脚本；“后台脚本” | |
| gateway (MCP gateway) | 网关 | |
| Early access (tag after a plugin name) | 抢先体验 | |
| pool (Account Pooler) | 池 | |
| quota (a provider's usage quota) | 配额 | "weekly quota" → 每周配额 |
| token (a machine's token for the pool) | 令牌 | Rotate → 轮换 |
| subscription (a provider plan) | 订阅 | "Signed in with a subscription" → 已通过订阅登录 |
| model provider (bb harness) | 模型提供商 | |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Chinese |
|---|---|
| Default | 默认 |
| Plan | 计划 |
| Accept Edits; Edits (its compact label) | 接受编辑；“编辑” |
| Approve for me | 替我批准 |
| Full Access | 完全访问 |
| Bypass Permissions | 绕过权限 |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | 构建, the word of a build elsewhere (构建输出); OpenCode's Chinese docs keep Build in Latin, but Plan is 计划 here; “会话模式：构建”、“会话模式：计划” |
| Session Mode (the mode button's hint) | 会话模式; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

## Git

Git terms follow the Chinese edition of Pro Git and the Chinese VS Code;
"pull request" stays English, as Chinese developers say it.

| English | Chinese |
|---|---|
| commit (noun and verb) | 提交 |
| branch | 分支 |
| merge (noun and verb) | 合并 |
| merge base | 合并基准 |
| ahead / behind / even with (a branch against its merge base: the Git status row of the thread details, "2 ahead of main") | 领先 / 落后 / 同步: 领先 main 2 个提交, 落后 main 1 个提交, 领先 main 2 个、落后 1 个提交, 与 main 同步 (the count takes 个提交, once when there are two) |
| diff | 差异 |
| pull request | Pull Request (short: PR) |
| fork | 分叉 |
| stash | 贮藏 |
| rebase | 变基 |
| checkout (verb) | 检出; also the branch picker's "Checkout" / "Checkout:" (检出 / 检出：) and the HEAD row label |
| staged / unstaged | 已暂存 / 未暂存 |
| remote | 远程 |
| upstream | 上游 |
| push / pull | 推送 / 拉取 |

## Actions (buttons: a verb, no period)

| English | Chinese |
|---|---|
| Send | 发送 |
| Stop | 停止 |
| Retry | 重试 |
| Cancel | 取消 |
| Close | 关闭 |
| Delete | 删除 |
| Remove | 移除 |
| Rename | 重命名 |
| Edit | 编辑 |
| Copy | 复制 |
| Save | 保存 |
| Open | 打开 |
| Create | 创建 |
| Add | 添加 |
| Update | 更新 |
| Install | 安装 |
| Uninstall | 卸载 |
| Enable | 启用 |
| Disable | 停用 |
| Archive | 归档 |
| Unarchive | 取消归档 |
| Pin | 置顶 |
| Unpin | 取消置顶 |
| Search | 搜索 |
| Loading… | 正在加载… |
| Done | 完成 |
| Failed | 失败 |
| Running | 运行中 |
| Idle | 空闲 |
| Unread | 未读 |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in Chinese quotes: 卸载“记忆”.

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

| English | Chinese |
|---|---|
| ACP providers | ACP 提供商 |
| Agent Annotations | 智能体批注 |
| Ask User Question | 向用户提问 |
| Automations | 自动化 |
| Browser Automation | 浏览器自动化 |
| Claude Code provider | Claude Code 提供商 |
| Codex provider | Codex 提供商 |
| Concurrency limit | 并发上限 |
| Custom instructions | 自定义指令 |
| Drafts | 草稿 |
| GitHub PR Status | GitHub PR 状态 |
| GitHub Star | GitHub 星标 |
| Inline visualizations | 内联可视化 |
| Keep Awake | 保持唤醒 |
| Memory | 记忆 |
| PDF preview | PDF 预览 |
| Pi provider | Pi 提供商 |
| Plugin API Tester | 插件 API 测试器 |
| Prompt Library | 提示词库 |
| Provider retry | 提供商重试 |
| Provider usage | 提供商用量 |
| Remote access | 远程访问 |
| Secrets | 机密 |
| Server switcher | 服务器切换器 |
| Side chat | 侧边对话 |
| Tasks | 任务 |
| Theme Preview | 主题预览 |
| Workflows | 工作流 |
| Bulk reply | 批量回复 |
| MCP connections | MCP 连接 |
| Personal folder (formerly Personal workspace) | 个人文件夹 |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a product name is
translated: "Modal Sandbox [实验性]". Third-party plugin names stay as they
are.

The settings section of this plugin keeps the English word so a lost user
finds it: "语言 · Language" (`languageWord` in `src/messages.ts`).

## Typography

1. **Full-width punctuation in Chinese text:** ，。：；！？（）“”、. Half-width
   marks only inside code, paths, identifiers and English product names.
2. **A half-width space between Han characters and Latin letters or digits:**
   "打开 GitHub", "3 个项目", "Claude Code 提供商". No space next to a
   full-width mark: "（PDF）", "设置：Git".
3. **Parentheses** are full-width in Chinese text, also around Latin content:
   "自动（PDF 查看器）".
4. **Ellipsis:** keep the single `…` of the original ("正在加载…"); "……" is
   for prose and too wide for a label.
5. **Trailing marks the dictionary lacks** ("Settings:" when only "Settings"
   is a key) are added by the engine; after a Han character it writes the
   full-width mark ("设置：").
6. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: "在机器上运行 `codex` 登录。"
7. **Separators the user types stay half-width.** A placeholder that shows
   the input format shows what bb accepts: the Memory tags field splits on
   ",", lowercases each tag and accepts only ASCII tags (`a-z`, `0-9`, `.`,
   `_`, `-`), so
   its placeholder is "work, test", not "工作，测试" or "工作, 测试".
8. **No sentence-final period in headings, buttons and menu items.** Full
   sentences keep a 。 when the original has a period.

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP, ACP,
   API, CLI, SSH, URL.
2. **Buttons and menu items are short verbs** ("删除", "新建对话"), not nouns
   ("删除操作").
3. **Form of address: 你, never 您.** Prefer phrasing without a pronoun
   ("选择项目", "无法删除"); where a subject is needed, use 你 / 你的. Most
   modern Chinese developer tools address the user with 你, and it matches
   the informal Russian «ты» and German „du“.
4. **Short.** Chinese is usually shorter than English; keep it that way in
   buttons, tabs and the sidebar. Prefer two- to four-character verbs.
5. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
6. **Do not guess:** if a string is a code fragment, an identifier, or unclear
   without context, leave `zh-CN` empty. Empty is safe: the string stays
   English.
7. **Status words** read as states: 运行中, 已完成, 已连接, 已停用.

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/zh-CN/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **One form only.** Chinese has a single plural category (`other`), so a
   translation never has `|`: `{"en": "{n} file|{n} files", "zh-CN": "{n} 个文件"}`.
2. **Measure words** go between the number and the noun: 个项目, 台机器,
   条消息, 个文件; a space separates the number from the Han text.
3. **Relative times:** "11h ago" → "11 小时前", "1d ago" → "1 天前".
4. **`{name}` is someone's data** (a machine, a version): build the phrase
   around it with spaces against Latin text ("在 {name} 上").
5. **A name in a sidebar hint** goes in Chinese quotes: 收起“{name}”分区,
   收起“{name}”的对话. bb's own groups are named as the sidebar shows them:
   收起“对话”分区.
6. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 5: the link over a thread's row
   打开对话“{name}”, with a draft 打开对话“{name}”（有未提交的草稿）; the new-thread button and
   the menu of a project's or a machine's group 在“{name}”分区中新建对话, “{name}”分区操作,
   worded like the same header's 收起“{name}”分区 and like bb's own Personal
   project. The name is never changed, so the phrase is built around it.
   Outside the sidebar: 打开机器“{name}”, 机器“{name}”的操作 (a machine's row in
   Settings → Machines and its page); 打开项目“{name}”的设置, 项目“{name}”的操作 (a
   project's row and page); 文件夹“{name}”的操作 (a folder's row, `{name}` is its
   path); 插件“{name}”的操作 (a plugin's page). The tooltip of a group's new-thread
   button reads as the button, a project group's touch sheet on a phone as the
   group's menu. Names stay as written; a built-in plugin's name is the
   glossary's, as its page shows it.
7. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   项目“{name}”在机器“{name2}”上的预热工作树：文件夹“{name3}”的工作树. The `title` of the machine a terminal
   starts on (`terminal`) is 机器：{name}, like bb's own "Machine: Loading…".
8. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page 机器“{name}”上工作副本的操作 (`{name}` is the machine); the switch and
   the settings of a plugin's page and its card in the catalog 启用插件“{name}”,
   停用插件“{name}”, 插件“{name}”的设置, 打开插件“{name}”的详情; the drag handle of a project
   in Settings → Projects 调整项目“{name}”的顺序; an account's row in the Account
   Pooler 打开账号“{name}”, 账号“{name}”的操作, 调整账号“{name}”的顺序, 打开账号“{name}”的详情
   (`{name}` is the account's label); an MCP connection's row 打开 MCP
   连接“{name}”; a skill's page 技能“{name}”的操作; an automation's row and page
   启用自动化“{name}”, 停用自动化“{name}”, 自动化“{name}”的操作. A machine group's touch sheet
   on a phone reads as the group's menu. The file preview's "Not found on
   <machine>. Pick another machine above." (#197) is a template that keeps the
   machine's name as written: 在机器“{name}”上未找到。请在上方选择其他机器。; bb's own "this
   machine" in its place is an exact entry, 在这台机器上未找到。请在上方选择其他机器。.

9. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker 用量所在机器：{name}, its tab panel {name} 所有账号的用量 and
   {name} 上 {name2} 的用量 (`{name}` is the machine or the usage source the picker
   shows, `{name2}` the provider; both kept as written); the titles of the
   Account Pooler's dialogs 移除账号“{name}”？ and 重新登录账号“{name}” (`{name}` is the
   account's label). The details dialog's title is the label alone and stays as
   written.

10. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog 安装插件“{name}”,
    安装插件“{name}”（{label}）, 插件“{name}”已安装（{label}）, 取消安装插件“{name}”, its tooltip
    正在安装插件“{name}”。点击即可取消。; an installed plugin's card 打开插件“{name}”的详情; the
    banner of plugins that are not running 查看插件“{name}”的详情. `{name}` is a
    built-in plugin's name as this glossary words it, a third-party plugin's as
    written; `{label}` is bb's count or state after the name ({n} 次安装, New,
    Built in), translated as that label is elsewhere. A skill's card
    查看技能“{name}”的详情, 将“{name}”分叉为新的 bb 技能, its tooltip 分叉“{name}” (the skill's
    name as written). The handle of a row in a list sorted by dragging
    调整“{name}”的顺序 (`{name}` is the row's label as the row shows it). Templates
    around bb's labels: the shortcut recorder 为“{label}”录制快捷键，当前为 {name}
    (`{label}` is bb's action in this language's words, `{name}` the person's
    keys as written), 为“{label}”录制快捷键，当前未分配, 正在为“{label}”录制快捷键。按下按键，或按 Escape
    取消。, 清除“{label}”的快捷键, 重置“{label}”的快捷键; the sort menus 排序：{label},
    排序：{label}，升序, 排序：{label}，降序; a provider's notice {name} 有可用更新. A plugin
    marketplace's row in Settings → Plugin marketplaces 启用插件市场“{name}”,
    刷新插件市场“{name}”, 移除插件市场“{name}” (`{name}` is the marketplace's display name
    as written).
    The controls of those rows name the same label (#243): 在侧边栏中显示“{name}” (the
    checkbox of the sidebar's customize lists), 在页脚显示“{name}” (Settings →
    Sidebar footer), 在页脚添加“{name}” and 从页脚移除“{name}” (the footer's customize
    list); `{name}` is the row's label as the row shows it, like the handle's. A
    provider's CLI notices (#244): 未安装 {name} CLI, its description 安装 {name}，以便
    bb 启动 {name} 会话。 (the same provider's name twice), and {name} 需要更新; the
    provider's name as written.
    The update notices' descriptions (#293), the versions as written: “{name}；需要
    {name2}+”, “{name}；需要更新的版本”, “{name}；有更新的发布”; with bb's "Installed version
    unknown" for the version “已安装版本未知；需要 {name}+”, “已安装版本未知；需要更新的版本”,
    “已安装版本未知；有更新的发布”, “已安装版本未知 -> {name}” ("0.30.1 -> 0.41.0" has no words and
    stays as it is). The composer's notice of a provider whose CLI is missing or
    too old (#294): its title “未安装 {name}”, “{name} 需要更新” and its button “安装
    {name}”, “更新 {name}” (shown when bb has an install action; name hints of the
    place `provider-notice`), its description “开始对话前请先安装 {name}。”, “开始对话前请先更新
    {name}。”, and bb's version sentence after it “已安装 {name}；需要 {name2} 或更高版本。”,
    “已安装 {name}；需要更新的版本。”, “需要 {name} 或更高版本。”; the provider's name as written.

11. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge “技能“{name}”为 BB Official”, “技能“{name}”由 {label} 共享”, “技能“{name}”导入自 {label}”, “技能“{name}”包含于插件“{name2}”，由 {label} 读取”, “技能“{name}”包含于插件“{name2}”（{label} 插件）”
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    “包含于插件“{name}”。”, “包含于插件“{name}”，由 {name2} 读取。” (rows), “读取的提供商：{name}”, and a
    provider's skill's menu “随 {name} 附带”; the registry card's byline “来自 {name}”
    (the source as written), its counts “{n} 个星标”, “{n}K 次安装” and bb's short
    forms “{n}K 个星标”, “{n}M 次安装” (one form: a thousand of anything), the
    placeholder “正在加载技能“{name}””, a file's note “无法加载 {name}。”, the path's hints
    “复制技能路径：{name}”, “在新标签页中打开 {name}”, the delete dialog “要从当前位置删除“{name}”吗？此操作无法撤销。”, and a person's
    search “没有与“{name}”匹配的技能”, “在这些筛选条件下没有与“{name}”匹配的技能。”, “没有与“{name}”匹配的 skills.sh 资源”, “没有与“{name}”匹配的插件”. A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: “停用插件“{name}”（错误，未运行）” (also with “incompatible” and “missing”); the
    first-run guide's cards “开启插件“{name}””, “关闭插件“{name}””. A marketplace's toast
    “已添加插件市场“{name}”” with “已列出 {n} 个插件。添加插件市场不会安装任何内容。”, and its remove dialog “要移除插件市场“{name}”吗？” (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/zh-CN/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **Han pieces are glued:** no whitespace before a marker between two Han
   pieces, so the space bb puts there is removed; a space stays only before
   a Latin value or a number: 正在等待批准以运行 ls -la,
   该对话的 3 个子对话也将被删除。
2. **Connector words:** "to run" → 以运行, "to use" → 以使用, "to edit
   files" → 以编辑文件.
3. **Listing:** 已列出 {name} 中的文件 (done), 正在列出 {name} 中的文件
   (in progress): the folder moves into the middle.
4. **Group headers:** 正在等待批准：{n} 条命令 (also 项文件更改, 个工具), "label:
   value" with a full-width colon and no space after it.
5. **Search:** 已搜索 {name2} 中的“{name}” (done), 正在搜索 {name2} 中的“{name}”
   (in progress); without a folder 已搜索“{name}”, without a query
   已搜索 {name}, with neither 已搜索文件. The query is the user's text and
   goes in “”.
6. **Exploration headers:** 已探索 {n} 个文件 (also 次搜索, 个列表), 正在探索 … in progress.
   The same text serves the header as one text node (`patterns.json`). A
   header that counts several kinds ("Explored 2 files, 1 search") joins the
   counts with the enumeration comma 、: 已探索 2 个文件、1 次搜索 (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): {n} 个错误, {n} 个已中断, joined with 、: 2 个错误、1
   个已中断; in the row's hint in full-width parentheses after the summary:
   已运行 2 条命令（1 个错误）.
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: 已找到 {name2} 中匹配“{name}”的文件 (done),
   正在查找匹配“{name}”的文件 (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): 已选择 {n} 个对话,
   all in the first piece; the second stays empty.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): 已发送到 + the recipient's thread link, the counterpart of 消息来自 ("Message
   from"), verb before the object as Chinese has it; the title is a fixed slot
   and stays as written.
10. **Work summaries** (#263). 已… and the count, as in item 6:
    已创建／已删除／已编辑／已重命名 {n} 个文件, 已查看／已生成 {n} 张图片, 已运行 {n} 个子智能体, 已更新计划 {n}
    次, web research 已调研 2 个搜索查询、1 个网页; in progress 正在创建／正在删除／正在编辑／正在重命名 …,
    正在查看／正在生成 …, 正在运行 {n} 条命令 (also 个子智能体, 个工具, 个插件步骤), 正在调研 …. A summary
    of several concepts joins its clauses with the full-width comma ，; 、 stays
    for the counts of one list: 已探索 3 个文件、1 次搜索，已编辑 2 个文件，已运行 1 条命令.
    Neighbouring concepts with the same words before the count name them
    once, the later counts going on with 、 as items of one list (#470):
    已运行 1 条命令、1 个工具, 正在运行 2 条命令、1 个子智能体. A group's
    header keeps the pieces of its first concept and adds the rest after the
    second piece. Approval groups of several kinds: 正在等待批准：1 条命令、2 项文件更改,
    已拒绝 1 条命令、1 个工具.

## Decisions

1. thread: **对话**. Not kept in English (unlike the prior community package
   `bb-plugin-zh-cn`, which keeps thread, project, plugin, agent and provider
   in English): a Chinese interface should be readable without knowing bb's
   English vocabulary, and 对话 is what Chinese AI chat products call a
   conversation.
2. agent: **智能体** (not 代理, which is a network proxy, nor "Agent").
3. provider: **提供商**.
4. worktree: **工作树**.
5. Form of address: **你**.
6. pull request: stays **Pull Request** / **PR**.

## Approval card and editor prompt (#135, #136)

| English | Chinese |
|---|---|
| Item: {name} (approval card: the provider's item id) | 条目：{name}（not 项目, which is a project） |
| Command: {name} (approval card) | 命令：{name} |
| Action: {name} (approval card: what a command does) | 操作：{name} |
| Write root: {name} (approval card: the folder the agent may write under) | 写入根目录：{name} |
| Session grant: … (approval card: what "Allow for session" grants) | 会话授权：…；写入 / 读取 {n} 个路径，网络访问 |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | 打开 {file} 并丢弃未保存的更改？ |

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

| English | Simplified Chinese |
|---|---|
| System prompt | 系统提示词 |
| System tools | 系统工具 |
| MCP tools | MCP 工具 |
| Memory files | 记忆文件 |
| Custom agents | 自定义智能体 |
| Skills | 技能 |
| Messages | 消息 |
| Free space | 可用空间 |
| Autocompact buffer | 自动压缩缓冲区 |
| Manual compact buffer | 手动压缩缓冲区 |
| Tool results (under Messages, bb's own) | 工具结果 |
| Tool calls (under Messages, bb's own) | 工具调用 |
| Assistant messages (under Messages, bb's own) | 助手消息 |
| User messages (under Messages, bb's own) | 用户消息 |
| Attachments (under Messages, bb's own) | 附件 |
| Redirected context (under Messages, bb's own) | 重定向的上下文 |
| Unattributed (under Messages, bb's own) | 未归类 |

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

| English | Simplified Chinese |
|---|---|
| Five-hour limit | 5 小时限额 |
| Daily limit | 每日限额 |
| Weekly limit | 每周限额 |
| Weekly · &lt;model&gt; (a window of one model family) | 每周 · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | 5 小时限额 · Gemini、每日限额 · Gemini |
| Current session (a provider's label of a window of another kind) | 当前会话 |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | 每日用量、每周用量、每月用量 |
| {n}% used | 10% 已用 |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | 5 分钟后重置，2 小时后重置，2 小时 33 分钟后重置 |
| Resets &lt;date&gt; | 重置时间：周五 22:00 |
| Resetting now | 正在重置 |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are written out (小时, 分钟, 天), with a space after the number as elsewhere in this dictionary. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Chinese |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 小时, 1 天, 7 天 |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 天 · Opus, 5 小时 · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | 7 天用量 |
| 33m, 2h 33m, 3d 4h (the time left) | 33 分钟, 2 小时 33 分钟, 3 天 4 小时 |
| now (the time left of a window resetting now) | 现在 |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | 2 天限额, 3 小时限额 |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | 每周限额：42% 已用。2 小时后重置 (full-width colon and 。) |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Chinese |
|---|---|
| Usage could not be refreshed. | 无法刷新用量。 |
| Usage resources could not be listed. | 无法列出用量资源。 |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | 无法刷新用量，显示上次更新的数据。 |
| &lt;machine&gt; is offline. Showing last update. | Server 已离线，显示上次更新的数据。 |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server 已离线，重新连接后将刷新用量。 |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | 无法收集此账号的用量。请尝试刷新用量。 |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic 正在对此账号的用量检查进行速率限制。 |
| Couldn’t check usage for this account. | 无法检查此账号的用量。 |
| Usage has not been observed for this account. | 尚未观察到此账号的用量。 |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | 无法检查此账号的用量，显示上次更新的数据。 |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | 无法收集此账号的用量。请尝试刷新用量。显示上次更新的数据。 |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | 正在加载提供商用量… |
| No machines are enrolled. (bb 0.43) | 没有已注册的机器。 |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "3 小时前 · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "用量达到 {n}% 时优先使用其他账号". The reset in the words of the usage views' “… 后重置”:
"— · 用量达到 98% 时优先使用其他账号", "42% · 2 小时 5 分钟后重置 · 用量达到 90% 时优先使用其他账号"; the other forms “45 分钟后重置”, “重置时间：Dec 22” (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
“限额已用尽”, "Held" as “已暂停”; with the reset worded as in the window's line above
(“限额已用尽 · 2 小时 5 分钟后重置”, “限额已用尽 · 重置时间：Dec 22”) or the time of the next try, kept as the browser
writes it (“已暂停 · 14:05 重试”). A Codex window named by its length, "3 hour",
"30 minute", "2 day": “3 小时、30 分钟、2 天”.

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: “上次使用 3 小时前”, “上次使用 刚刚”.

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, "used" as
the account's row of #306: 3 小时前签发、刚刚签发、上次使用 5 分钟前、从未使用.

An account's badge "Active", on each account selected for new conversations (#315), reads 活跃, the general
entry; it needs no entry of its own.

## Question card with several questions (#180)

| English | Simplified Chinese |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 个问题 |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | 问题 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 / 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 / 3、问题 2 / 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 3 个活跃的子对话; 3 个活跃的子对话，需要输入：&lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | Simplified Chinese |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | 「正在运行 mcp__notes」「已运行 mcp__notes」, as 「已运行 {name}」 before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | “备用模型：a → b”, like “备用模型”; “正在重新连接… 2/5”; “警告”; the values as written, a server's name in “” |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | “未处理的 Codex 事件”; “提供商“codex”意外退出，代码 1”; “ACP 智能体“…”意外退出”, like “ACP 智能体……退出”; “已跳过 … 中的 MCP 服务器“notes”：…”; “将以默认强度启动” for "launching it at its default effort", as 推理强度; the values as written, a reasoning level (xhigh) and a transport (http) too; “{name}.mcp.json” keeps the file's name |
| Permission granted for this turn: / …for this session: | 已授予本轮权限： / 已授予本次会话权限： |
| Failed to create / delete / rename / edit (the path after it) | 创建 / 删除 / 重命名 / 编辑失败 |
| Interrupted while creating / deleting / renaming / editing | 创建 / 删除 / 重命名 / 编辑时被中断 |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | 正在等待批准以编辑 &lt;path&gt; |
| file changes, web search | 文件更改, 网页搜索 |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | 已分配给, 已脱离, 已转移给 |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | 已分配给父对话, 已脱离父对话, 已转移给父对话 (the last piece empty) |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | 错误, 已中断 (as the summary's {n} 个错误, {n} 个已中断); the hint 已读取文件（3s、错误）, the duration as bb writes it, 、 before the word |

bb's fallback "parent" (a change that names no parent) is a row entry per verb (#213), the whole phrase in the verb's piece and the piece of "parent" empty, since bb spaces a timeline row's pieces with CSS: «已分配给父对话», «已脱离父对话», «已转移给父对话».

## bb's small labels (#212, #215)

| English | Simplified Chinese |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | 打开 |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | 在 {name} 中打开文件夹 / 在 {name} 中打开文件夹（{name2}） |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Simplified Chinese |
|---|---|
| row / column (a CSV file's table) | 行 / 列 |
| line (of a text file, of a diff) | 行 |
| Column {n} (bb's header of a column the file leaves unnamed) | 列 {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | 仅显示前 {n} 行。 / 仅显示前 {n} 列。 / 仅显示前 {n} 行和前 {n2} 列。 |
| {name} CSV preview (the table's `aria-label`, the file's name) | “{name}”的 CSV 预览 |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | 仅显示前 5,000 行，共 12,000 行。 |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | 差异过大，无法显示（20,001 行已更改）。 |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | 显示“{name}”面板 |

In the two row entries the counts are fixed slots, written in the
browser's number format; bb's pieces carry the spaces around them, which
the half-width space between Han text and digits wants anyway. "Too large
to display (" ends right before the count, so the full-width （ is glued
to it.

## GitHub plugin's state badges (#221)

| English | Simplified Chinese |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | 打开 |
| draft (a pull request's state; `markup: github-pr-state`) | 草稿 |
| merged (a pull request's state; `markup: github-pr-state`) | 已合并 |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | 打开 |
| closed (a pull request's state; `markup: github-pr-state`) | 已关闭 |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | 打开 |
| closed (an issue's state; `markup: github-issue-state`) | 已关闭 |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | 已批准 |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | 批准了 |
| commented (a review's state; `markup: github-review-state`) | 发表了评论 |
| dismissed (a review's state; `markup: github-review-state`) | 审阅已驳回 |

打开 / 已合并 / 已关闭 / 草稿, the terms of GitHub's Chinese documentation. The
review decision is 已批准 (批准 as in the glossary). A review's state follows
the reviewer's name as a verb phrase, like 请求了更改: 批准了, 发表了评论; a dismissed
review is 审阅已驳回 (someone else dismissed it). The plugin's search
suggestions ("open" after `is:`) stay English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Simplified Chinese |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n} 行已更改。 |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | 仅显示前 {n} 个已更改的文件；显示部分：{n2} 处插入，{n3} 处删除 |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | 仅显示前 300 个已更改的文件，其余更改已省略。 |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | 仅显示前 10,000 个条目；此项目还有更多内容。 |

"{n} changed lines." is {n} 行已更改。 The note over a cut-off diff and the one
under the Monaco editor's cut-off file list are row entries whose count is
a fixed slot; bb's piece keeps its space before the count. The toolbar's
hint of a cut-off diff has a template for each of bb's eight plural
spellings.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Simplified Chinese |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 状态 — open、closed、merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 负责人，或 @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 创建者 |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 带有标签 |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 在仓库中 |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 缺少 — assignee、label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | 更改 Issue #{n} 的状态，当前为打开状态 |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | 更改 Issue #{n} 的状态，当前为已关闭状态 |
| #{n} closed (the toast after an issue's state changed) | Issue #{n} 已关闭 |
| #{n} reopened (the toast after an issue's state changed) | Issue #{n} 已重新打开 |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | 打开 / 已关闭 |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). The choices of the menu
and of the select on an issue's page are the issue's states, 打开 and 已关闭,
like the button's word. The toasts name the issue (Issue #12 已关闭); the
number is the issue's, not a count. The list's column header 负责人 fits its
80 px column.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Simplified Chinese |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} 个仓库 · 同步于 {label} |
| {n} repo · synced never (the same line before the first sync) | {n} 个仓库 · 从未同步 |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; 创建了此 Issue · 更新于 5 分钟前 |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; 创建了此 Pull Request · 更新于 1 天前 |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 通过 |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 通过 · 2 失败 |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | 已将 Issue #{n} 分配给你 |
| Unassigned from #{n} (the toast after "Unassign me") | 已取消将 Issue #{n} 分配给你 |

The login opens the body's first line and stays as written; 创建了 follows the
hint 创建者 ("opened by"). The checks' summary keeps bb's "12/14" with 通过 and
失败, the words of 检查通过 / 检查失败. The toasts name the issue like
Issue #12 已关闭 and follow 分配给我 / 取消分配给我. The list's column
"Updated" keeps the general times: «44 分钟前» (55 px) fits its 56 px. Titles,
labels, check names and logins in the plugin stay as their authors wrote
them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Simplified Chinese |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | 动态 · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | 已更改的文件 · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 5 个文件 |
| details ↗ (the link after a check's name in a pull request's checks) | 详情 ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | ⚡ 智能体, ⚡ 智能体 2 |

The headings keep the words of the general entries (动态, 已更改的文件) with bb's
count after «·»; the change summary follows «{n} 个文件». Check names and
labels beside them stay as their authors wrote them (#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | Chinese |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | 退出登录 &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | 已重新登录到 &lt;account&gt;；已连接 &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | 无法读取更改： &lt;repository&gt;: &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | ……私有 URL，例如 you.getbb.app。你的代码和数据会保留在这台机器上。 |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | 你可以在 getbb.app 仪表板中撤销手机的访问权限。 |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | 中心节点 正在接受请求 · 3 个请求进行中 · 使用的机器： Server；中心节点 未接受请求 · 0 个请求进行中 · 没有机器使用 · 正在刷新… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | 打开 Anthropic 登录页面 |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | 以 &lt;account&gt; 身份登录。 |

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
link "Get a new code" + " and try again.") stays English whole too: bb's space
before the tail would stand inside the sentence after the link. The lead and
the tail have empty values, and a context entry keeps the link English next
to that lead (`siblingText`); the other lines with the link translate it
(#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): “热门智能体技能，来自 skills.sh。安装其中任意一个，你在 bb 中使用的每个智能体都能运行它。”
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is “先安装” there only: “先安装 TestFlight，然后加入 bb 的 Beta 版测试，即可在 iPhone 上安装应用。”
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead; the leads are “管理位置：” and “继承来源：” there only, so that bb's space after them stands next to a full-width mark (the exception to Typography rule 2 for bb's spaces), and the full stop is “。”: “管理位置： 全局设置。”, “继承来源： 全局设置。”

Kept English whole on purpose, the tail empty and the text before it
English next to it only (the same words elsewhere keep their entry):

- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."): bb's space before the tail would stand inside the sentence.
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."): bb's space before the tail would stand inside the sentence.

bb's own space after its words stays where a row puts a full-width colon
before a name or a value that bb writes as a text of its own ("无法读取更改：
Schedule", "使用的机器： Server"): bb's text ends with the space, and a row
cannot remove it (README, "Sentences split into pieces"). An exception to
Typography rule 2, until a native reviewer chooses wording without the
colon (#34).

Separators the user types stay half-width (#332): the Git panel's file filter
splits on ",", so its example reads “筛选文件，例如 *.md, docs/**, !*.test.ts” with ", " between the patterns,
not “、”.

bb's other spaces at the edges of its text nodes stay too, like the one after a
full-width colon above
("中心节点 正在接受请求", "每个新代码只能使用一次。 你可以…").

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «继续使用 1.2.0 并在有兼容的插件版本时再次检查。»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb 无法激活 Acme Tools。已恢复 1.2.0 及其数据。»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «上架者：Acme Plugins（BB 不审核的第三方市场）»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «你的对话、设置和插件数据将迁移到 studio。完成后，所有机器和应用都会切换过去，当前的服务器机器会作为普通机器继续运行。»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «浏览以下机器上的文件，并指定已有的工作副本： studio。»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «正在克隆到 studio…可能需要一些时间。»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «上次在线：3 小时前»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «磁盘空间： 12.3 GB 可用，共 500 GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k 个 token»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «在服务器机器上运行 bb access pair，或在已登录的设备上打开“设置 → 设备”，然后输入代码。»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «在下方终端中登录 Claude Code»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «请在以下网站登录，然后粘贴其显示的代码： github.com。»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: stays English whole, the lead English next to the link only: the link would lead the sentence in this language's word order, and a context entry cannot leave a piece empty
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «也被以下命令使用： 打开设置、新对话。具体运行哪个命令取决于上下文。»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «快捷键已被以下命令使用： 打开设置。是否替换为： 新对话？»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «还没有可用的路由。请在以下位置设置： 设置 → 机器。»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ）。请在以下位置将其移除： 仪表板。»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | zh-CN |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | 项目（已跳过） |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | 轮换机器“studio-mac”的令牌, the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | Claude（通过 Account Pooler）: the product first, both names kept as written |
| Google AI Ultra plan (a model provider) | Google AI Ultra 套餐 |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | OpenAI（ChatGPT 订阅）, Kimi Code（订阅）: 订阅 as in 已通过订阅登录, full-width parentheses as in Claude（通过 Account Pooler）, the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | 仅代码模式、代码模式和直接调用、仅直接调用 |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is 智能体, "the person" 用户, an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as a verb phrase without a subject, like the other commands' （运行和查看持久的 BB 工作流）; a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: 此插件为你的智能体添加的技能; a mention provider's: 通过 @, # 提及, the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | 卡片；登录卡片，向用户显示一张卡片 |

## A thread's screen: queue, prompt cache, background work (#273)

| English | zh-CN |
|---|---|
| prompt cache | 提示缓存：“提示缓存已过期：……” |
| &lt;n&gt; tokens, the count as bb writes it ("950", "12k", "1m") | “950 个 token”; after "k" or "m" no counter: “12k token” |
| queued message &lt;n&gt; | 排队消息 2：“删除排队消息 2” |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | “将于今天 17:30 发送”、“将于明天 ……”、“将于 Dec 5 …… 发送” |
| Split left, right, top, bottom (drop zones, next to "Move left": 移到左侧) | 向左拆分、向右拆分、向上拆分、向下拆分 |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353) | 关闭“README.md”标签页，收起“计划” |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | 来自 Fix the login，问题“Database”的回答 |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | 来自 Fix the login、Fix the login 已完成（as in the timeline）、已送达 Bash 的结果、5 分钟后、被 Tasks 暂留 · …、将于 17:30 重试、将于 17:30 继续、第 2 次尝试 |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | studio-mac 已断开连接 |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | zh-CN |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | 侧边面板：在侧边面板中打开工作流“release-checks”；its controls 工作流“release-checks”的控制 |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | 2/5 个智能体, as thread-detail's card; the panel 2/5 个智能体 · 已运行 1m 34s |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | 已运行 1m 34s while it runs, 共用时 1m 34s once it is over; where the time comes first (no agent yet) the word follows in parentheses after bb's space: 1m 34s （已运行）, 1m 34s （共用时） |
| not started (a phase's count before its first agent) | 未开始 |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is 其他工作 |

## Settings, the Plugins page, machines, the server's move (#273)

| English | zh-CN |
|---|---|
| cookies (the BB browser's import, with a count) | Cookie，量词「个」：“导入 {n} 个 Cookie”，“已跳过 {n} 个” |
| old server copy | 旧服务器副本 |
| switch over / take over (the server's move) | 切换到、接管：“所有机器和应用正在切换到 {name}。” |
| version range | 版本范围 |
| rolled back | 已回滚：“更新到 1.2.0 失败，已回滚。” |
| screenshot, avatar | 截图、头像 |
| authorization code | 授权码 |
| log (a provider CLI's setup or update log) | 设置日志、更新日志 |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | zh-CN |
|---|---|
| crashed / stopped working | 崩溃 / 已停止工作 |
| input control | 输入控件 |
| a plugin form's checks | 请…：“请至少选择 2 个选项。”，“最多输入 80 个字符。” |
| threads with a parent | 有父对话的对话 |
| B, KB, MB, GB | as bb writes them, a space after the number: “已释放 12 MB” |
| exit code, signal | 退出码、信号 |

## Storage & retention (#273, tier 2, part 1)

| English | zh-CN |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them, a space after the number: 「可用 40 GB」 |
| a relative time after a label | after a full-width colon: 「上次使用：5 分钟前」; before the verb: 「1 天前移动」 |
| development instance, dev instance | 开发实例 |
| dev server | 开发服务器 |
| leftover checkout | 遗留的工作副本 |
| orphaned storage | 孤立存储 |
| uncommitted change, commit on no branch | 未提交的更改、不在任何分支上的提交 |
| storage action | 存储操作 |
| a retention policy's option "After 1 week" | 1 周后 (a row) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | zh-CN |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in quotes: 在“文档”中打开, “文档”的保管库, 无效的“文档”链接 (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: QA-4 的子任务… |
| bb's fallback "default" (a preset's branch or machine) | 默认：工作树 · main · 默认 |
| the checks' counts ("3 passed, 1 failed, 2 pending") | 3 个通过，1 个失败，2 个待定 |
| the Git plugin's tally ("3 files, +10 -2") | 3 个文件，+10 -2 |
| paused (worktrees on a paused machine) | 已暂停：· 1 个已暂停 |
| a task's status in a sentence ("Change status, currently In Review", "New Backlog task") | the column's own word in quotes: 当前为“审核中”, 新建“待规划”任务 (待规划, 待办, 进行中, 审核中, 完成, 已取消) |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | zh-CN |
|---|---|
| image (a Modal sandbox's container image) | 镜像：镜像 2、镜像 2 的 Dockerfile（not 图片） |
| a script's environment variables ("3 env vars") | 3 个环境变量 |
| a thread open in split (the sidebar's mini-map) | <title> — 已在分屏中打开; a section: <name> — 包含已在分屏中打开的对话 |
| a row action's slot ("Row action 1: Archive") | 行操作 1：归档 |
| the Account Pooler's parent pool | 发送到 <host> 上的池; a provider's own credentials: 自己的凭据 |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | zh-CN |
|---|---|
| a shared port's URL (bb connect) | 共享端口 5173 的 URL |
| an account's usage window (the usage panel's warning) | 用量窗口 |
| a starred prompt's time (Prompt Library) | 收藏：3 分钟前、使用：2 天前 |
| an in-progress Git operation (the checkout picker) | 进行中的合并、变基、拣选、还原、操作 |
| a panel open in split (the navigation's mini-map) | 文档，已在分屏中打开 |
| LLM tokens (Codex's goal) | 800 个 token |
