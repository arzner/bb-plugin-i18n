# Traditional Chinese (Taiwan) glossary for bb

> Terminology decisions are listed under "Decisions" and the divergences from
> Simplified Chinese under "Divergences from zh-CN" at the end. The dictionary
> awaits a review by a native speaker from Taiwan.

Fixed terminology: one English term = one Chinese equivalent across the whole
interface. Language code `zh-TW` (directory `dict/zh-TW/`, dictionary field
`"zh-TW"`). The vocabulary is Taiwan's (臺灣正體 software wording, as in the
Traditional Chinese interfaces of Windows, macOS, Chrome and VS Code), not a
character conversion of `zh-CN`.

Browsers sending `zh-TW`, `zh-HK`, `zh-MO` or any tag with the script `Hant`
(`zh-Hant`, `zh-Hant-HK`, even `zh-Hant-CN`) get this dictionary on Automatic.
A bare `zh` and the Simplified tags stay with `zh-CN`. Hong Kong and Macau get
Taiwan's vocabulary in the right script: CLDR does the same (the parent of
`zh-Hant-HK` is `zh-Hant`, which is Taiwan's), and Traditional characters with
a few Taiwanese words read better there than Simplified characters or English.

## Core terms

| English | Chinese | Note |
|---|---|---|
| thread | 對話 | an agent conversation; 執行緒 is a programming thread and wrong here |
| new thread | 新對話 | |
| child thread / parent thread | 子對話 / 父對話 | the bare key "Parent" is 父項 |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | 父對話; 同一環境 | like 子對話; 同一環境 is short already |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | 任務：…、文件：…、GitHub Issue：…、GitHub Pull Request：… | the heading's words and the full-width colon of 專案：…; the item and the tracker project as written, the status by its entry |
| conversation | 對話 | same thing as a thread in bb |
| side chat | 側邊對話 | also the plugin name |
| turn | 回合 | "this turn" → 本回合 |
| session (a provider session) | 工作階段 | Windows' and Chrome's word; 會話 is mainland |
| project | 專案 | |
| item (an entry of a list) | 項目 | never 專案 |
| environment | 環境 | |
| worktree | 工作樹 | |
| workspace | 工作區 | |
| checkout (noun: a project's copy on a machine) | 工作副本 | "Project checkout" 專案工作副本; the Git action and the HEAD row "Checkout" are 簽出 (see Git) |
| machine | 機器 | |
| host | 主機 | |
| server | 伺服器 | |
| provider | 提供者 | Claude Code, Codex, Pi; as in VS Code's 提供者 |
| model | 模型 | |
| reasoning | 推理 | |
| effort (reasoning effort) | 推理強度 | bare "Effort" → 強度 |
| thinking (indicator) | 思考中… | |
| plugin | 外掛 | the Taiwanese word for a plug-in; 插件 is mainland |
| marketplace | 市集 | the plugin marketplace: 外掛市集 |
| skill | 技能 | |
| prompt | 提示詞 | |
| tool | 工具 | |
| agent | 代理程式 | the word of Windows, VS Code and Copilot in Taiwan; 智能體 is mainland, a bare 代理 reads as a proxy |
| subagent | 子代理程式 | |
| proxy | Proxy / 代理伺服器 | |
| settings | 設定 | |
| automation | 自動化 | |
| workflow | 工作流程 | |
| memory (agent memory) | 記憶 | |
| memory (RAM) | 記憶體 | |
| terminal | 終端機 | |
| filesystem | 檔案系統 | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | 摺疊 / 展開 | |
| snapshot (of a sandbox or a filesystem) | 快照 | |
| compute (a cloud machine's running resource) | 計算資源 | |
| panel | 面板 | |
| pane | 窗格 | |
| sidebar | 側邊欄 | |
| footer (sidebar footer) | 頁尾 | |
| tab | 分頁 | 標籤頁 is mainland |
| toolbar / title bar / status bar | 工具列 / 標題列 / 狀態列 | a bar is 列 in Taiwan |
| composer | 輸入框 | |
| timeline | 時間軸 | |
| attachment | 附件 | |
| goal | 目標 | |
| plan (agent plan, Plan mode) | 計畫 | the Ministry of Education spelling |
| plan (subscription) | 方案 | |
| permission | 權限 | never 許可權 (an OpenCC artefact) |
| permission mode | 權限模式 | |
| usage | 用量 | |
| limit (quota) | 限額 | "usage limits" → 用量限額 |
| limit (a configured maximum) | 上限 | "Concurrency limit" → 並行上限 |
| steer (a running turn) | 引導 | |
| follow-up | 追問 | |
| handoff | 交接 | |
| queue / queued message | 佇列 / 已排入佇列的訊息 | "Queued" → 已排入佇列 |
| toast / notification | 通知 | |
| push notification | 推播通知 | Git push is 推送 |
| archive / unarchive | 封存 / 取消封存 | as in Gmail; 歸檔 is mainland |
| pin / unpin | 釘選 / 取消釘選 | as in Windows and Chrome; 置頂 is mainland |
| server move | 伺服器遷移 | |
| desktop app | 桌面應用程式 | |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | 電腦 | one value for both meanings, pairs with 行動裝置 (Mobile); bare 桌面 reads as the desktop screen |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | 筆電, 雲端 | 筆電 is Taiwan's everyday word for a laptop |
| app | 應用程式 | |
| safe mode (plugins) | 安全模式 | |
| Default (an option) | 預設 | |
| System default | 跟隨系統 | |
| Automatic (…) (a file viewer option) | 自動（…） | |
| preset | 預設組合 | 預設 alone is "Default" |
| remote access | 遠端存取 | 訪問 is mainland for "access" |
| local (this machine) | 本機 | 本地 is mainland |
| pairing / pair | 配對 | |
| "paired <time>", "last seen <time>" in a machine's status line | 「2 分鐘前配對」、「上次上線：3 小時前」 | |
| "<n> to fix" (Provider CLIs badge of a machine) | 「2 項待修正」 | |
| approve / approval | 核准 | |
| compact (context) | 壓縮 | |
| sandbox | 沙箱 | |
| secret | 機密 | |
| vault (Docs plugin) | 保存庫 | Microsoft's Taiwan word (金鑰保存庫, 復原服務保存庫); 保管庫 is zh-CN's 保管库 (#370) |
| route (how machines reach the server) | 路由 | |
| warm worktrees (set up ahead of time) | 預熱工作樹 | the badge "3 warm" → 3 個已就緒 |
| cold storage (archived threads moved to files) | 冷儲存 | |
| thread outline | 對話大綱 | |
| needs attention (a child thread's status after its title, coordinator's timeline) | 需要關注; also 已完成, 失敗, 已中斷, 已指派給你, 已取消指派 | |
| rail (strip beside the conversation) | 側軌 | |
| directive (Markdown) | 指令區塊 | "instructions" is 指令 |
| instructions | 指令 | "Custom instructions" → 自訂指令 |
| custom / customize | 自訂 | 自定義 is mainland |
| tailnet | tailnet | |
| account | 帳號 | |
| sign in / sign out | 登入 / 登出 | |
| user | 使用者 | 用戶 is mainland |
| repository | 存放庫 | as in Visual Studio and GitHub Desktop |
| package (npm, apt) | 套件 | |
| phone | 手機 | |
| file / folder | 檔案 / 資料夾 | |
| document / docs | 文件 | |
| data | 資料 | |
| information | 資訊 | |
| message | 訊息 | counter 則: 3 則訊息 |
| network | 網路 | |
| connect / connection | 連線 | "Connected" → 已連線; a hyperlink is 連結 |
| software / hardware | 軟體 / 硬體 | |
| program / code / source code | 程式 / 程式碼 / 原始碼 | |
| process (an OS process) | 處理程序 | |
| script | 指令碼 | |
| command line | 命令列 | |
| default | 預設 | |
| support (verb) | 支援 | |
| apply (a change, a setting) | 套用 | 應用 is mainland |
| undo / redo | 復原 / 重做 | |
| restore | 還原 | |
| resume | 繼續 | |
| reset | 重設 | |
| refresh / reload | 重新整理 / 重新載入 | |
| restart | 重新啟動 | |
| collapse / expand | 收合 / 展開 | |
| list | 清單 | 列表 is mainland |
| row / column | 列 / 欄 | the reverse of the mainland's 行 / 列 |
| line (of text or code) | 行 | |
| select | 選取 | "Select all" → 全選 |
| paste / copy / cut | 貼上 / 複製 / 剪下 | |
| clipboard | 剪貼簿 | |
| shortcut (keyboard) | 快速鍵 | "Keyboard shortcuts" → 鍵盤快速鍵 |
| shortcut (a link to a program) | 捷徑 | |
| screen / full screen | 螢幕 / 全螢幕 | |
| window | 視窗 | |
| mouse | 滑鼠 | |
| print | 列印 | |
| font | 字型 | |
| template / example | 範本 / 範例 | |
| feedback | 意見回饋 | |
| help | 說明 | |
| log / logs | 記錄 | |
| debug | 偵錯 | |
| timeout | 逾時 | |
| token (auth) | 權杖 | |
| token (model tokens) | token | lowercase, as zh-CN; "1M token 上下文視窗" |
| certificate / credentials | 憑證 / 認證資料 | |
| key (crypto) | 金鑰 | |
| identity | 身分 | the Ministry of Education spelling, not 身份 |
| registry (ACP agents, skills) | 登錄庫 | Windows says 登錄 for its registry |
| verification, pairing or sign-in code | 代碼 / 配對碼 / 登入代碼 | never 程式碼, which is source code; "Copy code" (pairing codes and code blocks alike) is a plain 複製 |
| Keychain (macOS) | 鑰匙圈 | Apple's Taiwanese name (鑰匙圈存取); 鑰匙串 is mainland |
| submit | 送出 | 提交 is a Git commit |
| crash | 當掉 | |
| section (of a list, a settings page or the sidebar) | 區段 | OpenCC's 分割槽 is a disk partition |
| split (view) / layout | 分割畫面 / 版面配置 | |
| row | 列 | "Adds a row" → 新增一列 |
| item | 項目 | |
| find (in page) | 尋找 | |
| current | 目前 | 當前 is mainland |
| active (in use) | 使用中 | "active child threads" → 進行中的子對話 |
| background (process) | 背景 | |
| home page (also "Home", the first button of the navigation rail) | 首頁 | |
| underscore / space bar | 底線 / 空白鍵 | |
| general (a settings group) | 一般 | |
| advanced | 進階 | |
| storage | 儲存空間 | the verb "save" is 儲存 |
| local storage on disk | 磁碟 | |
| inline | 內嵌 | |
| concurrency | 並行 | |
| build (verb, noun) | 建置 | |
| schedule / scheduled | 排程 | |
| in the background | 在背景 | |
| week | 週 | "1w ago" → 1 週前 |
| device (a browser, phone or computer signed in to this bb) | 裝置 | |
| sign-in (noun; device sign-in) | 登入；「已登入的裝置」 | |
| Require sign-in (the switch in Settings → Devices) | 要求登入 | |
| revoke (a signed-in device) | 撤銷 | |
| MCP connection (an MCP server connected to bb) | MCP 連線 | |
| header (HTTP request header) | 標頭 | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | 開關（其開關） | |
| script (bb harness, background script) | 指令碼；「背景指令碼」 | |
| gateway (MCP gateway) | 閘道 | |
| Early access (tag after a plugin name) | 搶先體驗 | |
| pool (Account Pooler) | 池 | "Routes … across provider account pools" → 帳號池 |
| quota (a provider's usage quota) | 配額 | "weekly quota" → 每週配額 |
| token (a machine's token for the pool) | 權杖 | Rotate → 輪替 |
| subscription (a provider plan) | 訂閱 | "Signed in with a subscription" → 已透過訂閱登入 |
| model provider (bb harness) | 模型提供者 | like provider; 提供商 is mainland |
| threshold (Account Pooler's quota switch) | 門檻 | "Quota switch threshold" → 配額切換門檻 |
| failover (Account Pooler) / metered fallback | 容錯移轉 / 計量計費備援 | Microsoft's Taiwanese words |
| port (network) | 連接埠 | 端口 is mainland |
| whitespace (in a diff) | 空白字元 | "Hide whitespace" → 隱藏空白字元 |
| file extension | 副檔名 | 擴展名 is mainland |
| untracked (Git) | 未追蹤 | |
| Unified / Split (the Git panel's diff layouts) | 統一檢視 / 分欄檢視 | |
| render (a diff, a preview) | 呈現 | 渲染 is mainland |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Chinese |
|---|---|
| Default | 預設 |
| Plan | 計畫 |
| Accept Edits; Edits (its compact label) | 接受編輯；「編輯」 |
| Approve for me | 替我核准 |
| Full Access | 完整存取 |
| Bypass Permissions | 略過權限 |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | 建置, the glossary's build; OpenCode's Chinese docs keep Build in Latin, but Plan is 計畫 here; 「工作階段模式：建置」、「工作階段模式：計畫」 |
| Session Mode (the mode button's hint) | 工作階段模式; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") stays as written; any other mode reads like its button (「工作階段模式：程式碼」、「工作階段模式：略過權限」) |

## Git

Taiwanese developers say most Git words in Chinese, as in the Traditional
Chinese edition of Pro Git; the mainland coinages 變基, 貯藏 and 克隆 have no
Taiwanese counterpart in common use, so "rebase", "stash" and "clone" stay
English (capitalized at the start of a label: "Rebase 並合併"), as does
"pull request".

| English | Chinese |
|---|---|
| commit (noun and verb) | 提交 |
| branch | 分支 |
| merge (noun and verb) | 合併 |
| merge base | 合併基底 |
| ahead / behind / even with (a branch against its merge base: the Git status row of the thread details, "2 ahead of main") | 領先 / 落後 / 一致: 領先 main 2 個提交, 落後 main 1 個提交, 領先 main 2 個、落後 1 個提交, 與 main 一致 (the count takes 個提交, once when there are two) |
| diff | 差異 |
| pull request | Pull Request (short: PR) |
| fork | 分叉 |
| stash | stash |
| rebase | rebase |
| checkout (verb) | 簽出 | also the branch picker's "Checkout" / "Checkout:" and the HEAD row label |
| staged / unstaged | 已暫存 / 未暫存 |
| remote | 遠端 |
| upstream | 上游 |
| push / pull | 推送 / 拉取 |
| clone | clone |

## Actions (buttons: a verb, no period)

| English | Chinese |
|---|---|
| Send | 傳送 |
| Stop | 停止 |
| Retry | 重試 |
| Cancel | 取消 |
| Discard | 捨棄 (never 取消: Monaco shows both side by side) |
| Close | 關閉 |
| Delete | 刪除 |
| Remove | 移除 |
| Rename | 重新命名 |
| Edit | 編輯 |
| Copy | 複製 |
| Save | 儲存 |
| Open | 開啟 |
| Create | 建立 |
| Add | 新增 |
| Update | 更新 |
| Install | 安裝 |
| Uninstall | 解除安裝 |
| Enable | 啟用 |
| Disable | 停用 |
| Archive | 封存 |
| Unarchive | 取消封存 |
| Pin | 釘選 |
| Unpin | 取消釘選 |
| Search | 搜尋 |
| Import / Export | 匯入 / 匯出 |
| Upload / Download | 上傳 / 下載 |
| Loading… | 正在載入… |
| Submit | 送出 |
| Done | 完成 |
| Failed | 失敗 |
| Running | 執行中 |
| Idle | 閒置 |
| Unread | 未讀 |
| Quit (the app) | 結束 |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in corner brackets: 解除安裝「記憶」.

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
| ACP providers | ACP 提供者 |
| Agent Annotations | 代理程式註解 |
| Ask User Question | 向使用者提問 |
| Automations | 自動化 |
| Browser Automation | 瀏覽器自動化 |
| Claude Code provider | Claude Code 提供者 |
| Codex provider | Codex 提供者 |
| Concurrency limit | 並行上限 |
| Custom instructions | 自訂指令 |
| Drafts | 草稿 |
| GitHub PR Status | GitHub PR 狀態 |
| GitHub Star | GitHub 星號 |
| Inline visualizations | 內嵌視覺化 |
| Keep Awake | 保持喚醒 |
| Memory | 記憶 |
| PDF preview | PDF 預覽 |
| Pi provider | Pi 提供者 |
| Plugin API Tester | 外掛 API 測試器 |
| Prompt Library | 提示詞庫 |
| Provider retry | 提供者重試 |
| Provider usage | 提供者用量 |
| Remote access | 遠端存取 |
| Secrets | 機密 |
| Server switcher | 伺服器切換器 |
| Side chat | 側邊對話 |
| Tasks | 任務 |
| Theme Preview | 主題預覽 |
| Workflows | 工作流程 |
| Bulk reply | 批次回覆 |
| MCP connections | MCP 連線 |
| Personal folder (formerly Personal workspace) | 個人資料夾 |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a product name is
translated: "Modal Sandbox [實驗性]". Third-party plugin names stay as they
are.

The settings section of this plugin keeps the English word so a lost user
finds it: "語言 · Language" (`languageWord` in `src/messages.ts`).

## Typography

1. **Full-width punctuation in Chinese text:** ，。：；！？（）、. Half-width
   marks only inside code, paths, identifiers and English product names.
2. **Quotation marks are corner brackets:** 「…」, and 『…』 inside them, as
   Taiwan writes them; never the mainland's “…”. A quoted value in the
   plugin's own messages too: 「xx」不是語言代碼. Exception: when bb
   renders the opening mark, the name and the closing mark as separate
   pieces ("Create “", "No shortcuts match “"), the dictionary only reaches
   the first piece; it keeps “ so that the pair still matches the ” bb
   prints after the name: 建立“release”.
3. **A half-width space between Han characters and Latin letters or digits:**
   "開啟 GitHub", "3 個專案", "Claude Code 提供者". No space next to a
   full-width mark: "（PDF）", "設定：Git".
4. **Parentheses** are full-width in Chinese text, also around Latin content:
   "自動（PDF 檢視器）".
5. **Ellipsis:** keep the single `…` of the original ("正在載入…"); the
   two-character "⋯⋯" of Taiwanese prose is too wide for a label.
6. **Trailing marks the dictionary lacks** ("Settings:" when only "Settings"
   is a key) are added by the engine; after a Han character it writes the
   full-width mark ("設定：").
7. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: "在機器上執行 `codex` 登入。"
8. **Separators the user types stay half-width.** A placeholder that shows
   the input format shows what bb accepts: the Memory tags field splits on
   ",", lowercases each tag and accepts only ASCII tags (`a-z`, `0-9`, `.`,
   `_`, `-`), so its placeholder is "work, test", not "工作，測試" or
   "工作, 測試".
9. **No sentence-final period in headings, buttons and menu items.** Full
   sentences keep a 。 when the original has a period.

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP, ACP,
   API, CLI, SSH, URL.
2. **Buttons and menu items are short verbs** ("刪除", "新對話"), not nouns
   ("刪除操作").
3. **Form of address: 你, never 您.** Prefer phrasing without a pronoun
   ("選取專案", "無法刪除"); where a subject is needed, use 你 / 你的. Apple
   and Google address Taiwanese users with 你; Microsoft's 您 reads stiff in a
   developer tool, and 你 matches zh-CN and the informal Russian «ты» and
   German „du“.
4. **Short.** Chinese is usually shorter than English; keep it that way in
   buttons, tabs and the sidebar. Prefer two- to four-character verbs.
5. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
6. **Do not guess:** if a string is a code fragment, an identifier, or unclear
   without context, leave `zh-TW` empty. Empty is safe: the string stays
   English.
7. **Status words** read as states: 執行中, 已完成, 已連線, 已停用. The thread
   status "Unread thread failed" / "Unread thread succeeded" reports how an
   unread thread's run ended (未讀對話：失敗 / 未讀對話：成功), never the
   mark-as-unread action (標記為未讀).

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/zh-TW/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **One form only.** Chinese has a single plural category (`other`), so a
   translation never has `|`: `{"en": "{n} file|{n} files", "zh-TW": "{n} 個檔案"}`.
2. **Measure words** go between the number and the noun: 個專案, 台機器,
   則訊息, 個檔案, 張圖片, 次搜尋; a space separates the number from the Han
   text.
3. **Relative times:** "11h ago" → "11 小時前", "1d ago" → "1 天前",
   "1w ago" → "1 週前".
4. **`{name}` is someone's data** (a machine, a version): build the phrase
   around it with spaces against Latin text ("在 {name} 上").
5. **A name in a sidebar hint** goes in 「」: 收合「{name}」區段, 收合「{name}」的對話. bb's
   own groups are named as the sidebar shows them: 收合「對話」區段.
6. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 5: the link over a thread's row
   開啟對話「{name}」, with a draft 開啟對話「{name}」（有未送出的草稿）; the new-thread button and
   the menu of a project's or a machine's group 在「{name}」區段中建立新對話,
   「{name}」區段操作, worded like the same header's 收合「{name}」區段 and like bb's own
   Personal project. The name is never changed, so the phrase is built around
   it. Outside the sidebar: 開啟機器「{name}」, 機器「{name}」的操作 (a machine's row in
   Settings → Machines and its page); 開啟專案「{name}」的設定, 專案「{name}」的操作 (a
   project's row and page); 資料夾「{name}」的操作 (a folder's row, `{name}` is its
   path); 外掛「{name}」的操作 (a plugin's page). The tooltip of a group's new-thread
   button reads as the button, a project group's touch sheet on a phone as the
   group's menu. Names stay as written; a built-in plugin's name is the
   glossary's, as its page shows it.
7. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   專案「{name}」在機器「{name2}」上的預熱工作樹：資料夾「{name3}」的工作樹. The `title` of the machine a terminal
   starts on (`terminal`) is 機器：{name}, like bb's own "Machine: Loading…".
8. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page 機器「{name}」上工作副本的操作 (`{name}` is the machine); the switch and
   the settings of a plugin's page and its card in the catalog 啟用外掛「{name}」,
   停用外掛「{name}」, 外掛「{name}」的設定, 開啟外掛「{name}」的詳細資訊; the drag handle of a project
   in Settings → Projects 調整專案「{name}」的順序; an account's row in the Account
   Pooler 開啟帳號「{name}」, 帳號「{name}」的操作, 調整帳號「{name}」的順序, 開啟帳號「{name}」的詳細資訊
   (`{name}` is the account's label); an MCP connection's row 開啟 MCP
   連線「{name}」; a skill's page 技能「{name}」的操作; an automation's row and page
   啟用自動化「{name}」, 停用自動化「{name}」, 自動化「{name}」的操作. A machine group's touch sheet
   on a phone reads as the group's menu. The file preview's "Not found on
   <machine>. Pick another machine above." (#197) is a template that keeps the
   machine's name as written: 在機器「{name}」上找不到。請在上方選擇其他機器。; bb's own "this
   machine" in its place is an exact entry, 在這台機器上找不到。請在上方選擇其他機器。.

9. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker 用量所在機器：{name}, its tab panel {name} 所有帳號的用量 and
   {name} 上 {name2} 的用量 (`{name}` is the machine or the usage source the picker
   shows, `{name2}` the provider; both kept as written); the titles of the
   Account Pooler's dialogs 移除帳號「{name}」？ and 重新登入帳號「{name}」 (`{name}` is the
   account's label). The details dialog's title is the label alone and stays as
   written.

10. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog 安裝外掛「{name}」,
    安裝外掛「{name}」（{label}）, 外掛「{name}」已安裝（{label}）, 取消安裝外掛「{name}」, its tooltip
    正在安裝外掛「{name}」。按一下即可取消。; an installed plugin's card 開啟外掛「{name}」的詳細資訊; the
    banner of plugins that are not running 檢視外掛「{name}」的詳細資訊. `{name}` is a
    built-in plugin's name as this glossary words it, a third-party plugin's as
    written; `{label}` is bb's count or state after the name ({n} 次安裝, New,
    Built in), translated as that label is elsewhere. A skill's card
    檢視技能「{name}」的詳細資訊, 將「{name}」分叉為新的 bb 技能, its tooltip 分叉「{name}」 (the skill's
    name as written). The handle of a row in a list sorted by dragging
    調整「{name}」的順序 (`{name}` is the row's label as the row shows it). Templates
    around bb's labels: the shortcut recorder 為「{label}」錄製快速鍵，目前為 {name}
    (`{label}` is bb's action in this language's words, `{name}` the person's
    keys as written), 為「{label}」錄製快速鍵，目前未指派, 正在為「{label}」錄製快速鍵。按下按鍵，或按 Escape
    取消。, 清除「{label}」的快速鍵, 重設「{label}」的快速鍵; the sort menus 排序：{label},
    排序：{label}，遞增, 排序：{label}，遞減; a provider's notice {name} 有可用更新. A plugin
    marketplace's row in Settings → Plugin marketplaces 啟用外掛市集「{name}」,
    重新整理外掛市集「{name}」, 移除外掛市集「{name}」 (`{name}` is the marketplace's display name
    as written).
    The controls of those rows name the same label (#243): 在側邊欄中顯示「{name}」 (the
    checkbox of the sidebar's customize lists), 在頁尾顯示「{name}」 (Settings →
    Sidebar footer), 在頁尾新增「{name}」 and 從頁尾移除「{name}」 (the footer's customize
    list); `{name}` is the row's label as the row shows it, like the handle's. A
    provider's CLI notices (#244): 未安裝 {name} CLI, its description 安裝 {name}，讓
    bb 能啟動 {name} 工作階段。 (the same provider's name twice), and {name} 需要更新; the
    provider's name as written.
    The update notices' descriptions (#293), the versions as written: 「{name}；需要
    {name2}+」, 「{name}；需要較新的版本」, 「{name}；有較新的版本」; with bb's "Installed version
    unknown" for the version 「已安裝版本未知；需要 {name}+」, 「已安裝版本未知；需要較新的版本」,
    「已安裝版本未知；有較新的版本」, 「已安裝版本未知 -> {name}」 ("0.30.1 -> 0.41.0" has no words and
    stays as it is). The composer's notice of a provider whose CLI is missing or
    too old (#294): its title 「未安裝 {name}」, 「{name} 需要更新」 and its button 「安裝
    {name}」, 「更新 {name}」 (shown when bb has an install action; name hints of the
    place `provider-notice`), its description 「開始對話前請先安裝 {name}。」, 「開始對話前請先更新
    {name}。」, and bb's version sentence after it 「已安裝 {name}；需要 {name2} 或更新版本。」,
    「已安裝 {name}；需要較新的版本。」, 「需要 {name} 或更新版本。」; the provider's name as written.

## Context-dependent entries (context.json)

| English | Where | Chinese | Elsewhere |
|---|---|---|---|
| New | the divider above unread messages (`ancestorAriaLabel` "New messages") | 新訊息 | 新 (a new file, a new plugin) |

11. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge 「技能「{name}」為 BB Official」, 「技能「{name}」由 {label} 共用」, 「技能「{name}」匯入自 {label}」, 「技能「{name}」包含於外掛「{name2}」，由 {label} 讀取」, 「技能「{name}」包含於外掛「{name2}」（{label} 外掛）」
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    「包含於外掛「{name}」。」, 「包含於外掛「{name}」，由 {name2} 讀取。」 (rows), 「讀取的提供者：{name}」, and a
    provider's skill's menu 「隨 {name} 附帶」; the registry card's byline 「來自 {name}」
    (the source as written), its counts 「{n} 個星號」, 「{n}K 次安裝」 and bb's short
    forms 「{n}K 個星號」, 「{n}M 次安裝」 (one form: a thousand of anything), the
    placeholder 「正在載入技能「{name}」」, a file's note 「無法載入 {name}。」, the path's hints
    「複製技能路徑：{name}」, 「在新分頁中開啟 {name}」, the delete dialog 「要從目前位置刪除「{name}」嗎？此操作無法復原。」, and a person's
    search 「沒有與「{name}」相符的技能」, 「在這些篩選條件下沒有與「{name}」相符的技能。」, 「沒有與「{name}」相符的 skills.sh 資源」, 「沒有與「{name}」相符的外掛」. A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: 「停用外掛「{name}」（錯誤，未執行）」 (also with 「incompatible」 and 「missing」); the
    first-run guide's cards 「開啟外掛「{name}」」, 「關閉外掛「{name}」」. A marketplace's toast
    「已新增外掛市集「{name}」」 with 「已列出 {n} 個外掛。新增外掛市集不會安裝任何內容。」, and its remove dialog 「要移除外掛市集「{name}」嗎？」 (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/zh-TW/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **Han pieces are glued:** no whitespace before a marker between two Han
   pieces, so the space bb puts there is removed; a space stays only before
   a Latin value or a number: 正在等待核准以執行 ls -la,
   該對話的 3 個子對話也將被刪除。
2. **Connector words:** "to run" → 以執行, "to use" → 以使用, "to edit
   files" → 以編輯檔案.
3. **Listing:** 已列出 {name} 中的檔案 (done), 正在列出 {name} 中的檔案
   (in progress).
4. **Group headers:** 正在等待核准：{n} 個命令 (also 項檔案變更, 個工具), "label:
   value" with a full-width colon and no space after it.
5. **Search:** 已搜尋 {name2} 中的「{name}」 (done), 正在搜尋 {name2} 中的「{name}」
   (in progress); without a folder 已搜尋「{name}」, without a query
   已搜尋 {name}, with neither 已搜尋檔案. The query is the user's text and
   goes in 「」.
6. **Exploration headers:** 已探索 {n} 個檔案 (also 次搜尋, 個清單), 正在探索 … in progress.
   The same text serves the header as one text node (`patterns.json`). A
   header that counts several kinds ("Explored 2 files, 1 search") joins the
   counts with the enumeration comma 、: 已探索 2 個檔案、1 次搜尋 (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): {n} 個錯誤, {n} 個已中斷, joined with 、: 2 個錯誤、1
   個已中斷; in the row's hint in full-width parentheses after the summary:
   已執行 2 個命令（1 個錯誤）.
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: 已找到 {name2} 中符合「{name}」的檔案 (done),
   正在尋找符合「{name}」的檔案 (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): 已選取 {n} 個對話,
   all in the first piece; the second stays empty.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): 已傳送到 + the recipient's thread link, the counterpart of 訊息來自 ("Message
   from"), verb before the object as Chinese has it; the title is a fixed slot
   and stays as written.
10. **Work summaries** (#263). 已… and the count, as in item 6:
    已建立／已刪除／已編輯／已重新命名 {n} 個檔案, 已檢視／已生成 {n} 張圖片, 已執行 {n} 個子代理程式, 已更新計畫 {n}
    次, web research 已研究 2 個搜尋查詢、1 個網頁; in progress 正在建立／正在刪除／正在編輯／正在重新命名 …,
    正在檢視／正在生成 …, 正在執行 {n} 個命令 (also 個子代理程式, 個工具, 個外掛步驟), 正在研究 …. A summary
    of several concepts joins its clauses with the full-width comma ，; 、 stays
    for the counts of one list: 已探索 3 個檔案、1 次搜尋，已編輯 2 個檔案，已執行 1 個命令.
    Neighbouring concepts with the same words before the count name them
    once, the later counts going on with 、 as items of one list (#470):
    已執行 1 個命令、1 個工具, 正在執行 2 個命令、1 個子代理程式. A group's
    header keeps the pieces of its first concept and adds the rest after the
    second piece. Approval groups of several kinds: 正在等待核准：1 個命令、2 項檔案變更,
    已拒絕 1 個命令、1 個工具.

## Decisions

1. thread: **對話**, as zh-CN and as Taiwanese AI chat products call a
   conversation. Not 執行緒 (an OS thread) nor 討論串 (a forum thread).
2. agent: **代理程式** (Windows, VS Code and Copilot in Taiwan), subagent
   **子代理程式**. Longer than 代理 but not mistaken for a proxy.
3. provider: **提供者**, as VS Code's Traditional Chinese interface names
   authentication and language providers.
4. plugin: **外掛**, marketplace **市集**.
5. worktree: **工作樹**.
6. Form of address: **你**.
7. pull request: stays **Pull Request** / **PR**; rebase and stash stay
   English too.
8. Quotation marks: **「」**.
9. Unread divider: **新訊息** (context entry), "New" elsewhere **新**.

## Divergences from zh-CN

The draft came from zh-CN through OpenCC (profile `s2twp`: Taiwan characters
and phrases). Every string was then reviewed against the terms above. What
the conversion got right was kept; what it got wrong or left mainland was
rewritten.

Accepted from s2twp (Taiwanese word, not just the glyph): 檔案 (file), 文件
(document), 資料夾, 預設, 網路, 伺服器, 資料, 資訊, 訊息, 程式碼, 程式,
軟體, 記憶體, 滑鼠, 視窗, 螢幕, 選單, 圖示, 列印, 貼上, 剪貼簿, 游標, 介面,
變數, 函式, 物件, 欄位, 字串, 字元, 快取, 磁碟, 佇列, 載入, 建立, 新增,
登入, 連結 (a hyperlink), 解除安裝, 重新命名, 開啟, 傳送, 搜尋, 匯入, 匯出,
重新整理, 專案 (project), 帳號, 支援, 即時, 線上, 離線, 相容.

Rejected or corrected after s2twp:

| zh-CN | s2twp draft | zh-TW | Why |
|---|---|---|---|
| 权限 | 許可權 | 權限 | an OpenCC artefact; Taiwan says 權限 |
| 访问 | 訪問 | 存取 | data access is 存取; 訪問 is a visit |
| 智能体 | 智慧體 | 代理程式 | 智慧體 is a glyph swap of a mainland coinage |
| 提供商 | 提供商 | 提供者 | |
| 插件市场 | 外掛市場 | 外掛市集 | |
| 会话 | 會話 | 工作階段 | |
| 轮次 | 輪次 | 回合 | |
| 归档 | 歸檔 | 封存 | |
| 置顶 | 置頂 | 釘選 | |
| 仓库 | 倉庫 | 存放庫 | a warehouse in Taiwan |
| 自定义 | 自定義 | 自訂 | |
| 用户 | 用戶 | 使用者 | |
| 退出登录 | 退出登入 | 登出 | |
| 应用 (apply) | 應用 | 套用 | |
| 本地 | 本地 | 本機 | |
| 列表 | 列表 | 清單 | |
| 标签页 | 標籤頁 | 分頁 | |
| 终端 | 終端 | 終端機 | |
| 快捷键 | 快捷鍵 | 快速鍵 | |
| 通过 | 通過 | 透過 | "by means of"; "a check passed" stays 通過 |
| 获取 | 獲取 | 取得 | |
| 推送通知 | 推送通知 | 推播通知 | |
| 工作流 | 工作流 | 工作流程 | |
| 时间线 | 時間線 | 時間軸 | |
| 计划 | 計劃 | 計畫 | |
| 并发 | 併發 | 並行 | |
| 内联 | 內聯 | 內嵌 | |
| 常规 | 常規 | 一般 | |
| 重置 | 重置 | 重設 | |
| 撤销 | 撤銷 | 復原 (undo) | "revoke" keeps 撤銷 |
| 恢复 | 恢復 | 還原 / 繼續 | restore / resume |
| 收起 | 收起 | 收合 | |
| 日志 | 日誌 | 記錄 | |
| 超时 | 超時 | 逾時 | |
| 令牌 | 令牌 | 權杖 / Token | auth / model tokens |
| 凭据 | 憑據 | 認證資料 | |
| 保管库 (vault) | 保管庫 | 保存庫 | Microsoft Taiwan's word for a vault |
| 证书 | 證書 | 憑證 | |
| 身份 | 身份 | 身分 | |
| 批准 | 批准 | 核准 | |
| 评论 | 評論 | 留言 | a comment on a pull request |
| 套餐 | 套餐 | 方案 | |
| 示例 | 示例 | 範例 | |
| 更改 | 更改 | 變更 | |
| 丢弃 / 放弃 | 丟棄 / 放棄 | 捨棄 | Discard |
| 变基 / 贮藏 / 克隆 | 變基 / 貯藏 / 克隆 | rebase / stash / clone | |
| 分区 | 分割槽 | 區段 | a disk partition in Taiwan |
| 类型 | 型別 | 類型 | 型別 is a programming "type" |
| 发布 | 釋出 | 發布 / 版本 | |
| 当前 | 當前 | 目前 | |
| 钥匙串 | 鑰匙串 | 鑰匙圈 | macOS Keychain, as Apple Taiwan names it |
| 后台 | 後臺 | 背景 | |
| 注册机器 | 序號產生器 | 註冊機器 | an OpenCC phrase that turned "registered machine" into "keygen" |
| 推导出 | 推匯出 | 推導出 | an OpenCC artefact |
| 提交 (submit) | 提交 | 送出 | |
| 帮助 (help us) | 說明 | 幫助 / 協助 | OpenCC reads every 帮助 as the Help menu |
| 检出 | 檢出 | 簽出 | |
| 构建 | 構建 | 建置 | |
| 文本 | 文本 | 文字 | |
| 周 | 周 | 週 | |
| 条 (messages) | 條 | 則 | |
| “…” | “…” | 「…」 | quotation marks |

## Approval card and editor prompt (#135, #136)

| English | Chinese |
|---|---|
| Item: {name} (approval card: the provider's item id) | 項目：{name} |
| Command: {name} (approval card) | 命令：{name} |
| Action: {name} (approval card: what a command does) | 操作：{name} |
| Write root: {name} (approval card: the folder the agent may write under) | 寫入根目錄：{name} |
| Session grant: … (approval card: what "Allow for session" grants) | 工作階段授權：…；寫入 / 讀取 {n} 個路徑，網路存取 |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | 開啟 {file} 並捨棄未儲存的變更？ |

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

| English | Traditional Chinese |
|---|---|
| System prompt | 系統提示詞 |
| System tools | 系統工具 |
| MCP tools | MCP 工具 |
| Memory files | 記憶檔案 |
| Custom agents | 自訂代理程式 |
| Skills | 技能 |
| Messages | 訊息 |
| Free space | 可用空間 |
| Autocompact buffer | 自動壓縮緩衝區 |
| Manual compact buffer | 手動壓縮緩衝區 |
| Tool results (under Messages, bb's own) | 工具結果 |
| Tool calls (under Messages, bb's own) | 工具呼叫 |
| Assistant messages (under Messages, bb's own) | 助理訊息 |
| User messages (under Messages, bb's own) | 使用者訊息 |
| Attachments (under Messages, bb's own) | 附件 |
| Redirected context (under Messages, bb's own) | 重新導向的上下文 |
| Unattributed (under Messages, bb's own) | 未歸類 |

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

| English | Traditional Chinese |
|---|---|
| Five-hour limit | 5 小時限額 |
| Daily limit | 每日限額 |
| Weekly limit | 每週限額 |
| Weekly · &lt;model&gt; (a window of one model family) | 每週 · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | 5 小時限額 · Gemini、每日限額 · Gemini |
| Current session (a provider's label of a window of another kind) | 目前工作階段 |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | 每日用量、每週用量、每月用量 |
| {n}% used | 10% 已用 |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | 5 分鐘後重設，2 小時後重設，2 小時 33 分鐘後重設 |
| Resets &lt;date&gt; | 重設時間：週五 22:00 |
| Resetting now | 正在重設 |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are written out (小時, 分鐘, 天), with a space after the number as elsewhere in this dictionary. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Chinese |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 小時, 1 天, 7 天 |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 天 · Opus, 5 小時 · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | 7 天用量 |
| 33m, 2h 33m, 3d 4h (the time left) | 33 分鐘, 2 小時 33 分鐘, 3 天 4 小時 |
| now (the time left of a window resetting now) | 現在 |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | 2 天限額, 3 小時限額 |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | 每週限額：42% 已用。2 小時後重設 (full-width colon and 。) |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Chinese |
|---|---|
| Usage could not be refreshed. | 無法重新整理用量。 |
| Usage resources could not be listed. | 無法列出用量資源。 |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | 無法重新整理用量，顯示上次更新的資料。 |
| &lt;machine&gt; is offline. Showing last update. | Server 已離線，顯示上次更新的資料。 |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server 已離線，重新連線後將重新整理用量。 |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | 無法收集此帳號的用量。請嘗試重新整理用量。 |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic 正在對此帳號的用量檢查進行速率限制。 |
| Couldn’t check usage for this account. | 無法檢查此帳號的用量。 |
| Usage has not been observed for this account. | 尚未觀察到此帳號的用量。 |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | 無法檢查此帳號的用量，顯示上次更新的資料。 |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | 無法收集此帳號的用量。請嘗試重新整理用量。顯示上次更新的資料。 |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | 正在載入提供者用量… |
| No machines are enrolled. (bb 0.43) | 沒有已註冊的機器。 |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "3 小時前 · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "用量達到 {n}% 時優先使用其他帳號". The reset in the words of the usage views' 「…後重設」:
"— · 用量達到 98% 時優先使用其他帳號", "42% · 2 小時 5 分鐘後重設 · 用量達到 90% 時優先使用其他帳號"; the other forms 「45 分鐘後重設」, 「重設時間：Dec 22」 (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
「限額已用盡」, "Held" as 「已暫停」; with the reset worded as in the window's line above
(「限額已用盡 · 2 小時 5 分鐘後重設」, 「限額已用盡 · 重設時間：Dec 22」) or the time of the next try, kept as the browser
writes it (「已暫停 · 14:05 重試」). A Codex window named by its length, "3 hour",
"30 minute", "2 day": 「3 小時、30 分鐘、2 天」.

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: 「上次使用 3 小時前」, 「上次使用 剛剛」.

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, "used" as
the account's row of #306: 3 小時前簽發、剛剛簽發、上次使用 5 分鐘前、從未使用.

An account's badge "Active", on each account selected for new conversations (#315), reads 使用中, the
general entry; it needs no entry of its own.

## Question card with several questions (#180)

| English | Traditional Chinese |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 個問題 |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | 問題 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 / 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 / 3、問題 2 / 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 3 個進行中的子對話; 3 個進行中的子對話，需要輸入：&lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | Traditional Chinese |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | 「正在執行 mcp__notes」「已執行 mcp__notes」, as 「已執行 {name}」 before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | 「備用模型：a → b」, like 「備用模型」; 「正在重新連線… 2/5」; 「警告」; the values as written, a server's name in 「」 |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | 「未處理的 Codex 事件」; 「提供者「codex」意外結束，代碼 1」; 「ACP 代理程式「…」意外結束」, like 「ACP 代理程式……結束」; 「已略過 … 中的 MCP 伺服器「notes」：…」; 「將以預設強度啟動」 for "launching it at its default effort", as 推理強度; the values as written, a reasoning level (xhigh) and a transport (http) too; 「{name}.mcp.json」 keeps the file's name |
| Permission granted for this turn: / …for this session: | 已授予本回合權限： / 已授予本次工作階段權限： |
| Failed to create / delete / rename / edit (the path after it) | 建立 / 刪除 / 重新命名 / 編輯失敗 |
| Interrupted while creating / deleting / renaming / editing | 建立 / 刪除 / 重新命名 / 編輯時被中斷 |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | 正在等待核准以編輯 &lt;path&gt; |
| file changes, web search | 檔案變更, 網頁搜尋 |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | 已指派給, 已脫離, 已轉移給 |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | 已指派給父對話, 已脫離父對話, 已轉移給父對話 (the last piece empty) |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | 錯誤, 已中斷 (as the summary's {n} 個錯誤, {n} 個已中斷); the hint 已讀取檔案（3s、錯誤）, the duration as bb writes it, 、 before the word |

bb's fallback "parent" (a change that names no parent) is a row entry per verb (#213), the whole phrase in the verb's piece and the piece of "parent" empty, since bb spaces a timeline row's pieces with CSS: «已指派給父對話», «已脫離父對話», «已轉移給父對話».

## bb's small labels (#212, #215)

| English | Traditional Chinese |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | 開啟 |
| Open file / Show full diff (the Diff tab's links after its notices, #215) | 開啟檔案 / 顯示完整差異 |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | 在 {name} 中開啟資料夾 / 在 {name} 中開啟資料夾（{name2}） |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Traditional Chinese |
|---|---|
| row / column (a CSV file's table) | 列 / 欄 |
| line (of a text file, of a diff) | 行 |
| Column {n} (bb's header of a column the file leaves unnamed) | 欄 {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | 僅顯示前 {n} 列。 / 僅顯示前 {n} 欄。 / 僅顯示前 {n} 列和前 {n2} 欄。 |
| {name} CSV preview (the table's `aria-label`, the file's name) | 「{name}」的 CSV 預覽 |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | 僅顯示前 5,000 行，共 12,000 行。 |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | 差異過大，無法顯示（20,001 行已變更）。 |
| Show diff panel / Show thread info panel (the right panel's tabs) | 顯示差異面板 / 顯示對話資訊面板 |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | 顯示「{name}」面板 |

A table's row is 列 and its column 欄 (core terms), a text's line 行. In the
two row entries the counts are fixed slots, written in the browser's
number format; bb's pieces carry the spaces around them, which the
half-width space between Han text and digits wants anyway. "Too large to
display (" ends right before the count, so the full-width （ is glued to
it.

## GitHub plugin's state badges (#221)

| English | Traditional Chinese |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | 開啟 |
| draft (a pull request's state; `markup: github-pr-state`) | 草稿 |
| merged (a pull request's state; `markup: github-pr-state`) | 已合併 |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | 開啟 |
| closed (a pull request's state; `markup: github-pr-state`) | 已關閉 |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | 開啟 |
| closed (an issue's state; `markup: github-issue-state`) | 已關閉 |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | 已核准 |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | 核准了 |
| commented (a review's state; `markup: github-review-state`) | 留言了 |
| dismissed (a review's state; `markup: github-review-state`) | 審閱已駁回 |

開啟 / 已合併 / 已關閉 / 草稿. The review decision is 已核准 (核准 as in the glossary). A
review's state follows the reviewer's name as a verb phrase, like 請求了變更:
核准了, 留言了; a dismissed review is 審閱已駁回 (someone else dismissed it). The
plugin's search suggestions ("open" after `is:`) stay English: they go
into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Traditional Chinese |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n} 行已變更。 |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | 僅顯示前 {n} 個已變更的檔案；顯示部分：{n2} 處插入，{n3} 處刪除 |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | 僅顯示前 300 個已變更的檔案，其餘變更已省略。 |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | 僅顯示前 10,000 個項目；此專案還有更多內容。 |

"{n} changed lines." is {n} 行已變更。 The note over a cut-off diff and the one
under the Monaco editor's cut-off file list are row entries whose count is
a fixed slot; bb's piece keeps its space before the count. The toolbar's
hint of a cut-off diff has a template for each of bb's eight plural
spellings.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Traditional Chinese |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 狀態 — open、closed、merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 負責人，或 @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 建立者 |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 有標籤 |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 在存放庫中 |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 缺少 — assignee、label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | 變更 Issue #{n} 的狀態，目前為開啟狀態 |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | 變更 Issue #{n} 的狀態，目前為已關閉狀態 |
| #{n} closed (the toast after an issue's state changed) | Issue #{n} 已關閉 |
| #{n} reopened (the toast after an issue's state changed) | Issue #{n} 已重新開啟 |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | 開啟 / 已關閉 |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238); 存放庫 is the glossary's
repository. The choices of the menu and of the select on an issue's page
are the issue's states, 開啟 and 已關閉, like the button's word. The toasts
name the issue (Issue #12 已關閉); the number is the issue's, not a count.
The list's column header 負責人 fits its 80 px column.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Traditional Chinese |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} 個存放庫 · 同步於 {label} |
| {n} repo · synced never (the same line before the first sync) | {n} 個存放庫 · 從未同步 |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; 建立了此 Issue · 更新於 5 分鐘前 |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; 建立了此 Pull Request · 更新於 1 天前 |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 通過 |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 通過 · 2 失敗 |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | 已將 Issue #{n} 指派給你 |
| Unassigned from #{n} (the toast after "Unassign me") | 已取消將 Issue #{n} 指派給你 |

The login opens the body's first line and stays as written; 建立了 follows the
hint 建立者 ("opened by"). The checks' summary keeps bb's "12/14" with 通過 and
失敗, the words of 檢查通過 / 檢查失敗. The toasts name the issue like
Issue #12 已關閉 and follow 指派給我 / 取消指派給我. The list's column
"Updated" keeps the general times: «44 分鐘前» (55 px) fits its 56 px. Titles,
labels, check names and logins in the plugin stay as their authors wrote
them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Traditional Chinese |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | 活動 · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | 已變更的檔案 · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 5 個檔案 |
| details ↗ (the link after a check's name in a pull request's checks) | 詳細資訊 ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | kept English on purpose (empty translation): ⚡ agent, ⚡ agent 2 |

The headings keep the words of the general entries (活動, 已變更的檔案) with bb's
count after «·»; the change summary follows «{n} 個檔案». The badge stays bb's
"⚡ agent": bb puts every linked thread's badge in one row that does not wrap
or shrink, beside the list's title; ⚡ 代理程式 is about 15 px wider per badge
and leaves the title almost no room with three linked threads, and a bare 代理
reads as a proxy (#296's review). A native reviewer may overrule (#102).
Check names and labels beside them stay as their authors wrote them (#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | Chinese (Traditional) |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | 登出 &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | 已重新登入 &lt;account&gt;；已連線 &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | 無法讀取變更，位置為 &lt;repository&gt;，原因為 &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | ……私人 URL，例如 you.getbb.app。程式碼和資料會保留在這台機器上。 |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | 你可以在 getbb.app 儀表板中撤銷手機的存取權。 |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | 中樞 正在接受要求 · 3 個要求處理中 · 使用的機器 Server；中樞 未接受要求 · 0 個要求處理中 · 沒有機器使用 · 正在重新整理… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | 開啟 Anthropic 登入頁面 |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | 以 &lt;account&gt; 身分登入。 |

An account's title in bb harness's list of signed-in accounts is a name place
(#330) and stays as written, like the name in "Sign out of <name>" beside it.
"not accepting" has an empty plain entry: only the hub line's rows translate
it. "· refreshing…" after them is an exact entry. The hub line's machines follow
使用的機器 after bb's space, without a colon (Typography rule 3).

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

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): 「熱門代理程式技能，來自 skills.sh。安裝其中任一個，你在 bb 中使用的每個代理程式都能執行它。」
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is 「先安裝」 there only: 「先安裝 TestFlight，然後加入 bb 的 Beta 版測試，即可在 iPhone 上安裝應用程式。」
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead; the leads are 「管理位置：」 and 「繼承來源：」 there only, so that bb's space after them stands next to a full-width mark (the exception to Typography rule 3 for bb's spaces), and the full stop is 「。」: 「管理位置： 全域設定。」, 「繼承來源： 全域設定。」

Kept English whole on purpose, the tail empty and the text before it
English next to it only (the same words elsewhere keep their entry):

- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."): bb's space before the tail would stand inside the sentence.
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."): bb's space before the tail would stand inside the sentence.

bb's own spaces at the edges of its text nodes stay where a row reads them
("中樞 正在接受要求", "每個新代碼只能使用一次。 你可以…"): bb writes "Hub " and
the space between the two sentences of the pairing note as text of its own,
and a row never removes them (README, "Sentences split into pieces"). An
exception to Typography rules 1 and 3, until a native reviewer chooses
otherwise (#102).

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «繼續使用 1.2.0 並在有相容的外掛版本時再次檢查。»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb 無法啟用 Acme Tools。已還原 1.2.0 及其資料。»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «上架者：Acme Plugins（BB 不審核的第三方市集）»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «你的對話、設定和外掛資料將遷移到 studio。完成後，所有機器和應用程式都會切換過去，目前的伺服器機器會作為一般機器繼續執行。»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «瀏覽以下機器上的檔案，並指定已有的工作副本： studio。»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «正在 clone 到 studio…可能需要一些時間。»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «上次上線：3 小時前»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «磁碟空間： 12.3 GB 可用，共 500 GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k 個 token»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «在伺服器機器上執行 bb access pair，或在已登入的裝置上開啟「設定 → 裝置」，然後輸入代碼。»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «在下方終端機中登入 Claude Code»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «請在以下網站登入，然後貼上它顯示的代碼： github.com。»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: stays English whole, the lead English next to the link only: the link would lead the sentence in this language's word order, and a context entry cannot leave a piece empty
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «也被以下命令使用： 開啟設定、新對話。實際執行哪個命令取決於上下文。»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «快速鍵已被以下命令使用： 開啟設定。是否取代為： 新對話？»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «還沒有可用的路由。請在以下位置設定： 設定 → 機器。»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ）。請在以下位置將其移除： 儀表板。»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | zh-TW |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | 專案（已略過） |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | 輪替機器「studio-mac」的權杖, the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | Claude（透過 Account Pooler）: the product first, both names kept as written |
| Google AI Ultra plan (a model provider) | Google AI Ultra 方案 |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | OpenAI（ChatGPT 訂閱）, Kimi Code（訂閱）: 訂閱 as in 已透過訂閱登入, full-width parentheses as in Claude（透過 Account Pooler）, the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | 僅程式碼模式、程式碼模式和直接呼叫、僅直接呼叫 |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is 代理程式, "the person" 使用者, an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as a verb phrase without a subject, like the other commands' （執行和檢視持久的 BB 工作流程）; a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: 此外掛為你的代理程式新增的技能; a mention provider's: 透過 @, # 提及, the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | 卡片；登入卡片，向使用者顯示一張卡片 |

## A thread's screen: queue, prompt cache, background work (#273)

| English | zh-TW |
|---|---|
| prompt cache | 提示快取：「提示快取已過期：……」 |
| &lt;n&gt; tokens, the count as bb writes it ("950", "12k", "1m") | 「950 個 token」; after "k" or "m" no counter: 「12k token」 |
| queued message &lt;n&gt; | 已排入佇列的訊息 2：「刪除已排入佇列的訊息 2」 |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | 「將於今天 17:30 傳送」、「將於 Dec 5 …… 傳送」 |
| Split left, right, top, bottom (drop zones, next to "Move left": 移到左側) | 向左分割、向右分割、向上分割、向下分割 |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353) | 關閉「README.md」分頁，收合「計畫」 |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | 來自 Fix the login，問題「Database」的回答 |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | 來自 Fix the login、Fix the login 已完成（as in the timeline）、已送達 Bash 的結果、5 分鐘後、由 Tasks 暫留 · …、將於 17:30 重試、將於 17:30 繼續、第 2 次嘗試 |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | studio-mac 已中斷連線 |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | zh-TW |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | 側邊面板：在側邊面板中開啟工作流程「release-checks」；its controls 工作流程「release-checks」的控制項 |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | 2/5 個代理程式, as thread-detail's card; the panel 2/5 個代理程式 · 已執行 1m 34s |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | 已執行 1m 34s while it runs, 共耗時 1m 34s once it is over; where the time comes first (no agent yet) the word follows in parentheses after bb's space: 1m 34s （已執行）, 1m 34s （共耗時） |
| not started (a phase's count before its first agent) | 未開始 |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is 其他工作 |

## Settings, the Plugins page, machines, the server's move (#273)

| English | zh-TW |
|---|---|
| cookies (the BB browser's import, with a count) | Cookie，量詞「個」：「匯入 {n} 個 Cookie」、「已略過 {n} 個」 |
| old server copy | 舊伺服器副本 |
| switch over / take over (the server's move) | 切換到、接手：「所有機器和應用程式正在切換到 {name}。」 |
| version range | 版本範圍 |
| rolled back | 已復原：「更新到 1.2.0 失敗，已復原。」 |
| screenshot, avatar | 螢幕截圖、大頭貼 |
| authorization code | 授權碼 |
| log (a provider CLI's setup or update log) | 設定記錄、更新記錄 |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | zh-TW |
|---|---|
| crashed / stopped working | 當掉 / 已停止運作 |
| input control | 輸入控制項 |
| a plugin form's checks | 請…：「請至少選擇 2 個選項。」、「最多輸入 80 個字元。」 |
| threads with a parent | 有父對話的對話 |
| B, KB, MB, GB | as bb writes them, a space after the number: 「已釋放 12 MB」 |
| exit code, signal | 結束代碼、訊號 |

## Storage & retention (#273, tier 2, part 1)

| English | zh-TW |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them, a space after the number: 「可用 40 GB」 |
| a relative time after a label | after a full-width colon: 「上次使用：5 分鐘前」; before the verb: 「1 天前移動」 |
| development instance, dev instance | 開發執行個體 |
| dev server | 開發伺服器 |
| leftover checkout | 遺留的工作副本 |
| orphaned storage | 孤立儲存 |
| uncommitted change, commit on no branch | 未提交的變更、不在任何分支上的提交 |
| storage action | 儲存操作 |
| a retention policy's option "After 1 week" | 1 週後 (a row) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | zh-TW |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in corner brackets: 在「文件」中開啟, 「文件」的保存庫, 無效的「文件」連結 (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: QA-4 的子任務… |
| bb's fallback "default" (a preset's branch or machine) | 預設：工作樹 · main · 預設 |
| the checks' counts ("3 passed, 1 failed, 2 pending") | 3 個通過，1 個失敗，2 個待定 |
| the Git plugin's tally ("3 files, +10 -2") | 3 個檔案，+10 -2 |
| paused (worktrees on a paused machine) | 已暫停：· 1 個已暫停 |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | zh-TW |
|---|---|
| image (a Modal sandbox's container image) | 映像：映像 2、映像 2 的 Dockerfile（not 圖片） |
| a script's environment variables ("3 env vars") | 3 個環境變數 |
| a thread open in split (the sidebar's mini-map) | <title> — 已在分割畫面中開啟; a section: <name> — 包含已在分割畫面中開啟的對話 |
| a row action's slot ("Row action 1: Archive") | 列操作 1：… |
| the Account Pooler's parent pool | 傳送到 <host> 上的池; a provider's own credentials: 自己的憑證 |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | zh-TW |
|---|---|
| a shared port's URL (bb connect) | 共用連接埠 5173 的 URL |
| an account's usage window (the usage panel's warning) | 用量視窗 |
| a starred prompt's time (Prompt Library) | 收藏：3 分鐘前、使用：2 天前 |
| an in-progress Git operation (the checkout picker) | 進行中的合併、rebase、揀選、還原、操作（rebase stays English） |
| a panel open in split (the navigation's mini-map) | 文件，已在分割畫面中開啟 |
| LLM tokens (Codex's goal) | 800 個 token |
