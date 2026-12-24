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
- **Where in bb**: the parts of bb 0.52.0 that contain the string, from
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
| translated | 5247 |
| kept in English on purpose | 68 |
| same as English | 0 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 863 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| context-dependent translations | 59 |
| sentences translated as one unit | 189 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Copy Codex sign-in code |
| [2](strings-02.md) | Copy command | Hand off to a new thread |
| [3](strings-03.md) | Hand off to new thread | Open Folder |
| [4](strings-04.md) | Open folder in… | Select elements in a Browser tab, commen… |
| [5](strings-05.md) | Select Existing worktree to load worktre… | Update in terminal |
| [6](strings-06.md) | Update it to keep using bb when sign-in… | ⚡ agent |

## Templates

Labels that bb builds with a number or a name (`dict/zh-TW/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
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
| Expand `{name}` threads | 展開「`{name}`」的對話 |
| Collapse `{name}` threads | 收合「`{name}`」的對話 |
| Archive `{n}` threads? | 封存 `{n}` 個對話？ |
| Delete `{n}` threads? | 刪除 `{n}` 個對話？ |
| Delete `{n}` thread<br>Delete `{n}` threads | 刪除 `{n}` 個對話 |
| Archive `{n}` thread<br>Archive `{n}` threads | 封存 `{n}` 個對話 |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | 取消封存 `{n}` 個對話 |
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
| `{n}` active child thread<br>`{n}` active child threads | `{n}` 個進行中的子對話 |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | `{n}` 個進行中的子對話，需要輸入：`{name}` |
| Allow network connection to `{name}`? | 允許與 `{name}` 建立網路連線？ |
| Tool: `{name}` | 工具：`{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | 權限：讀取 `{n}` 個路徑 |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | 權限：寫入 `{n}` 個路徑 |
| Item: `{name}` | 項目：`{name}` |
| Command: `{name}` | 命令：`{name}` |
| Action: `{name}` | 操作：`{name}` |
| Write root: `{name}` | 寫入根目錄：`{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | 工作階段授權：讀取 `{n}` 個路徑 |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | 工作階段授權：寫入 `{n}` 個路徑 |
| Today, `{n}`:`{n2}` | 今天 `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | 今天 `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | 今天 `{n}`:`{n2}` PM |
| Today, 上午`{n}`:`{n2}` | 今天 上午`{n}`:`{n2}` |
| Today, 下午`{n}`:`{n2}` | 今天 下午`{n}`:`{n2}` |
| Explored `{n}` file<br>Explored `{n}` files | 已探索 `{n}` 個檔案 |
| Explored `{n}` search<br>Explored `{n}` searches | 已探索 `{n}` 次搜尋 |
| Explored `{n}` list<br>Explored `{n}` lists | 已探索 `{n}` 個清單 |
| Exploring `{n}` file<br>Exploring `{n}` files | 正在探索 `{n}` 個檔案 |
| Exploring `{n}` search<br>Exploring `{n}` searches | 正在探索 `{n}` 次搜尋 |
| Exploring `{n}` list<br>Exploring `{n}` lists | 正在探索 `{n}` 個清單 |
| Reply to `{n}` thread<br>Reply to `{n}` threads | 回覆 `{n}` 個對話 |
| Sent to `{n}` thread<br>Sent to `{n}` threads | 已傳送到 `{n}` 個對話 |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | 無法傳送到 `{n}` 個對話 |
| Write a follow-up for all `{n}` threads | 為全部 `{n}` 個對話寫一則追問 |
| Running `{n}` background script<br>Running `{n}` background scripts | 正在執行 `{n}` 個背景指令碼 |
| Running `{n}` background agent<br>Running `{n}` background agents | 正在執行 `{n}` 個背景代理程式 |
| Running `{n}` background command<br>Running `{n}` background commands | 正在執行 `{n}` 個背景命令 |
| Running `{n}` background activities | 正在執行 `{n}` 項背景活動 |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | 正在執行 `{n}` 個背景指令碼：`{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | 正在執行 `{n}` 個背景代理程式：`{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | 正在執行 `{n}` 個背景命令：`{name}` |
| Running `{n}` background activities: `{name}` | 正在執行 `{n}` 項背景活動：`{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | 傳送到 `{n}` 個對話（Enter） |
| Sign in to `{name}` | 登入 `{name}` |
| Sign in as `{name}`. | 以 `{name}` 身分登入。 |
| Connections in `{name}` | `{name}` 中的連線 |
| Who can use `{name}` | 誰可以使用 `{name}` |
| Signed in · until `{name}` | 已登入 · 有效期至 `{name}` |
| Collapse `{name}` section | 收合「`{name}`」區段 |
| Expand `{name}` section | 展開「`{name}`」區段 |
| New thread in `{name}` section | 在「`{name}`」區段中建立新對話 |
| `{name}` section actions | 「`{name}`」區段操作 |
| Project: `{name}` | 專案：`{name}` |
| Section: `{name}` | 區段：`{name}` |
| Attachment: `{name}` | 附件：`{name}` |
| Folder: `{name}` | 資料夾：`{name}` |
| Thread storage: `{name}` | 對話儲存：`{name}` |
| Tasks: `{name}` | 任務：`{name}` |
| Docs: `{name}` | 文件：`{name}` |
| GitHub issues: `{name}` | GitHub Issue：`{name}` |
| GitHub pull requests: `{name}` | GitHub Pull Request：`{name}` |
| Environment: `{name}` | 環境：`{name}` |
| Nothing to update on `{name}`. | `{name}` 上沒有需要更新的項目。 |
| Copy branch name: `{name}` | 複製分支名稱：`{name}` |
| Detached HEAD: `{name}` | 分離的 HEAD：`{name}` |
| Empty branch: `{name}` | 空分支：`{name}` |
| Current: `{name}` | 目前：`{name}` |
| Checkout branch: `{name}` | 簽出分支：`{name}` |
| Create a new branch from `{name}` | 從 `{name}` 建立新分支 |
| Even with `{name}` | 與 `{name}` 一致 |
| `{n}` ahead of `{name}` | 領先 `{name}` `{n}` 個提交 |
| `{n}` behind `{name}` | 落後 `{name}` `{n}` 個提交 |
| `{n}` ahead, `{n2}` behind `{name}` | 領先 `{name}` `{n}` 個、落後 `{n2}` 個提交 |
| `{n}` ahead, `{n2}` behind relative to `{name}` | 領先 `{name}` `{n}` 個、落後 `{n2}` 個提交 |
| `{n}` ahead | 領先 `{n}` 個提交 |
| `{n}` behind | 落後 `{n}` 個提交 |
| `{n}` ahead, `{n2}` behind | 領先 `{n}` 個、落後 `{n2}` 個提交 |
| `{name}` is offline | 機器「`{name}`」已離線 |
| `{name}` cleanup failed | 機器「`{name}`」清理失敗 |
| `{name}` is offline. | `{name}` 已離線。 |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | 技能會安裝到 `{name}` 上的 \~/.agents/skills 和 \~/.claude/skills 中，並取代已有的副本。 |
| Nothing to update on all `{n}` machines. | 所有 `{n}` 台機器上都沒有需要更新的項目。 |
| `{name}` thread limit | `{name}` 上的對話上限 |
| Create a worktree from `{name}` | 從 `{name}` 建立工作樹 |
| Ran `{name}` | 已執行 `{name}` |
| Ran `{n}` command<br>Ran `{n}` commands | 已執行 `{n}` 個命令 |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | 已執行 `{n}` 個外掛步驟 |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | `{n}` 台線上機器上都沒有需要更新的項目。離線：`{n2}`。 |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | 從 `{name}` 建立工作樹，並從 `{name2}` 各自的預設分支建立工作樹 |
| Steer current run (Enter), `{name}` to queue | 引導目前執行（Enter），`{name}` 排入佇列 |
| Steer when ready (Enter), `{name}` to queue | 就緒時引導（Enter），`{name}` 排入佇列 |
| Queue follow-up (Enter), `{name}` to steer | 追問排入佇列（Enter），`{name}` 引導 |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | 啟用後，localhost URL 會改寫為你開啟 BB 時使用的主機或 IP 位址。例如：`{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | 已封存 `{n}` 個對話 |
| Plugin: `{name}` | 外掛：`{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | 已透過 API 金鑰登入，`{n}` 個模型 |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | 已透過訂閱登入，`{n}` 個模型 |
| Signed in, `{n}` model<br>Signed in, `{n}` models | 已登入，`{n}` 個模型 |
| Uploading `{name}` | 正在上傳 `{name}` |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb 會把它加在為工作樹建立的每個分支名稱前面，例如 `{name}`。留空則不加前綴。 |
| {label} (skipped) | {label}（已略過） |
| {label} · paired {label2} | {label} · {label2}配對 |
| last seen {label} | 上次上線：{label} |
| `{n}` question<br>`{n}` questions | `{n}` 個問題 |
| Question `{n}` | 問題 `{n}` |
| Question `{n}` of `{n2}` | 問題 `{n}` / `{n2}` |
| `{n}` of `{n2}` | `{n}` / `{n2}` |
| `{n}`% used | `{n}`% 已用 |
| Resets in `{n}` min | `{n}` 分鐘後重設 |
| Resets in `{n}` hr | `{n}` 小時後重設 |
| Resets in `{n}` hr `{n2}` min | `{n}` 小時 `{n2}` 分鐘後重設 |
| Resets `{name}` | 重設時間：`{name}` |
| Weekly · `{name}` | 每週 · `{name}` |
| Five-hour limit · `{name}` | 5 小時限額 · `{name}` |
| Daily limit · `{name}` | 每日限額 · `{name}` |
| `{n}` day limit | `{n}` 天限額 |
| `{n}` hour limit | `{n}` 小時限額 |
| Exhausted · resets in `{n}`h `{n2}`m | 限額已用盡 · `{n}` 小時 `{n2}` 分鐘後重設 |
| Exhausted · resets in `{n}`m | 限額已用盡 · `{n}` 分鐘後重設 |
| Exhausted · resets `{name}` | 限額已用盡 · 重設時間：`{name}` |
| Held · retry at `{name}` | 已暫停 · `{name}` 重試 |
| `{n}` hour | `{n}` 小時 |
| `{n}` minute | `{n}` 分鐘 |
| `{n}` day | `{n}` 天 |
| issued `{n}` min ago | `{n}` 分鐘前簽發 |
| issued `{n}`h ago | `{n}` 小時前簽發 |
| issued `{n}`d ago | `{n}` 天前簽發 |
| used `{n}` min ago | 上次使用 `{n}` 分鐘前 |
| used `{n}`h ago | 上次使用 `{n}` 小時前 |
| used `{n}`d ago | 上次使用 `{n}` 天前 |
| Column `{n}` | 欄 `{n}` |
| Showing the first `{n}` rows. | 僅顯示前 `{n}` 列。 |
| Showing the first `{n}` columns. | 僅顯示前 `{n}` 欄。 |
| Showing the first `{n}` rows and `{n2}` columns. | 僅顯示前 `{n}` 列和前 `{n2}` 欄。 |
| Mentions with `{name}` | 透過 `{name}` 提及 |
| Show `{name}` panel | 顯示「`{name}`」面板 |
| `{n}` processor<br>`{n}` processors | `{n}` 個處理器 |
| Auto (`{n}`) | 自動（`{n}`） |
| `{n}` ready | `{n}` 個就緒 |
| `{n}` setting up | `{n}` 個設定中 |
| Project (`{n}`) | 專案（`{n}`） |
| Not found on `{name}`. Pick another machine above. | 在機器「`{name}`」上找不到。請在上方選擇其他機器。 |
| `{n}` changed lines. | `{n}` 行已變更。 |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | 僅顯示前 `{n}` 個已變更的檔案；顯示部分：`{n2}` 處插入，`{n3}` 處刪除 |
| Fork `{name}` into a new bb skill | 將「`{name}`」分叉為新的 bb 技能 |
| `{n}` install<br>`{n}` installs | `{n}` 次安裝 |
| Record shortcut for {label}, current shortcut `{name}` | 為「{label}」錄製快速鍵，目前為 `{name}` |
| Record shortcut for {label}, current shortcut unassigned | 為「{label}」錄製快速鍵，目前未指派 |
| Recording shortcut for {label}. Press keys or Escape to cancel. | 正在為「{label}」錄製快速鍵。按下按鍵，或按 Escape 取消。 |
| Clear shortcut for {label} | 清除「{label}」的快速鍵 |
| Reset shortcut for {label} | 重設「{label}」的快速鍵 |
| Sort: {label} | 排序：{label} |
| Sort: {label}, ascending | 排序：{label}，遞增 |
| Sort: {label}, descending | 排序：{label}，遞減 |
| `{name}` update available | `{name}` 有可用更新 |
| `{name}` CLI not installed | 未安裝 `{name}` CLI |
| `{name}` update needed | `{name}` 需要更新 |
| Install `{name}` so bb can start `{name}` sessions. | 安裝 `{name}`，讓 bb 能啟動 `{name}` 工作階段。 |
| `{name}`; required `{name2}`+ | `{name}`；需要 `{name2}`+ |
| Installed version unknown; required `{name}`+ | 已安裝版本未知；需要 `{name}`+ |
| `{name}`; requires a newer version | `{name}`；需要較新的版本 |
| `{name}`; newer release available | `{name}`；有較新的版本 |
| Installed version unknown -\> `{name}` | 已安裝版本未知 -\> `{name}` |
| Install `{name}` before starting a thread. | 開始對話前請先安裝 `{name}`。 |
| Update `{name}` before starting a thread. | 開始對話前請先更新 `{name}`。 |
| Installed `{name}`; version `{name2}` or newer is required. | 已安裝 `{name}`；需要 `{name2}` 或更新版本。 |
| Installed `{name}`; a newer version is required. | 已安裝 `{name}`；需要較新的版本。 |
| Version `{name}` or newer is required. | 需要 `{name}` 或更新版本。 |
| Change issue #`{n}` state, currently open | 變更 Issue #`{n}` 的狀態，目前為開啟狀態 |
| Change issue #`{n}` state, currently closed | 變更 Issue #`{n}` 的狀態，目前為已關閉狀態 |
| #`{n}` closed | Issue #`{n}` 已關閉 |
| #`{n}` reopened | Issue #`{n}` 已重新開啟 |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | `{n}` 個存放庫 · 同步於 {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | `{n}` 個存放庫 · 從未同步 |
| Assigned to #`{n}` | 已將 Issue #`{n}` 指派給你 |
| Unassigned from #`{n}` | 已取消將 Issue #`{n}` 指派給你 |
| `{n}` list<br>`{n}` lists | `{n}` 個清單 |
| Explored {list} | 已探索 {list} |
| Exploring {list} | 正在探索 {list} |
| Created `{n}` file<br>Created `{n}` files | 已建立 `{n}` 個檔案 |
| Deleted `{n}` file<br>Deleted `{n}` files | 已刪除 `{n}` 個檔案 |
| Edited `{n}` file<br>Edited `{n}` files | 已編輯 `{n}` 個檔案 |
| Renamed `{n}` file<br>Renamed `{n}` files | 已重新命名 `{n}` 個檔案 |
| Creating `{n}` file<br>Creating `{n}` files | 正在建立 `{n}` 個檔案 |
| Deleting `{n}` file<br>Deleting `{n}` files | 正在刪除 `{n}` 個檔案 |
| Editing `{n}` file<br>Editing `{n}` files | 正在編輯 `{n}` 個檔案 |
| Renaming `{n}` file<br>Renaming `{n}` files | 正在重新命名 `{n}` 個檔案 |
| Running `{n}` command<br>Running `{n}` commands | 正在執行 `{n}` 個命令 |
| Ran `{n}` subagent<br>Ran `{n}` subagents | 已執行 `{n}` 個子代理程式 |
| Running `{n}` subagent<br>Running `{n}` subagents | 正在執行 `{n}` 個子代理程式 |
| Running `{n}` tool<br>Running `{n}` tools | 正在執行 `{n}` 個工具 |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | 正在執行 `{n}` 個外掛步驟 |
| Viewed `{n}` image<br>Viewed `{n}` images | 已檢視 `{n}` 張圖片 |
| Viewing `{n}` image<br>Viewing `{n}` images | 正在檢視 `{n}` 張圖片 |
| Generated `{n}` image<br>Generated `{n}` images | 已生成 `{n}` 張圖片 |
| Generating `{n}` image<br>Generating `{n}` images | 正在生成 `{n}` 張圖片 |
| Updated plan `{n}` time<br>Updated plan `{n}` times | 已更新計畫 `{n}` 次 |
| `{n}` search query<br>`{n}` search queries | `{n}` 個搜尋查詢 |
| `{n}` plugin step<br>`{n}` plugin steps | `{n}` 個外掛步驟 |
| Researched {list} | 已研究 {list} |
| Researching {list} | 正在研究 {list} |
| `{n}` file change<br>`{n}` file changes | `{n}` 項檔案變更 |
| Waiting for approval on {list} | 正在等待核准：{list} |
| Denied {list} | 已拒絕 {list} |
| `{n}` error<br>`{n}` errors | `{n}` 個錯誤 |
| `{n}` interrupted | `{n}` 個已中斷 |
| {list} | {list} |
| Open folder in `{name}` | 在 `{name}` 中開啟資料夾 |
| Open folder in `{name}` (`{name2}`) | 在 `{name}` 中開啟資料夾（`{name2}`） |
| Cleanup failed: {message} | 清理失敗：{message} |
| Machine resume failed: {message} | 無法繼續機器：{message} |
| Machine suspension failed: {message} | 無法暫停機器：{message} |
| Needs recovery: {message} | 需要復原：{message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | 需要復原：{message} 檢查環境的資料夾，然後執行 bb environment cleanup `{name}` --recover。 |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | 機器提供者「`{name}`」（外掛「`{name2}`」）失敗：{message} |
| Creating `{name}`… | 正在建立 `{name}`… |
| `{n}`+ file<br>`{n}`+ files | `{n}`+ 個檔案 |
| `{n}` of `{n2}` files | `{n}` / `{n2}` 個檔案 |
| `{n}` of `{n2}`+ files | `{n}` / `{n2}`+ 個檔案 |
| `{n}` of `{n2}` changed files match the filter | `{n2}` 個已變更的檔案中有 `{n}` 個符合篩選條件 |
| `{n}` of `{n2}`+ changed files match the filter | `{n2}`+ 個已變更的檔案中有 `{n}` 個符合篩選條件 |
| No files match “`{name}`” | 沒有符合「`{name}`」的檔案 |
| `{n}` star<br>`{n}` stars | `{n}` 個星號 |
| `{n}`K stars | `{n}`K 個星號 |
| `{n}`M stars | `{n}`M 個星號 |
| `{n}`K installs | `{n}`K 次安裝 |
| `{n}`M installs | `{n}`M 次安裝 |
| No skills match "`{name}`" | 沒有與「`{name}`」相符的技能 |
| No skills match "`{name}`" with these filters. | 在這些篩選條件下沒有與「`{name}`」相符的技能。 |
| No skills.sh resources match "`{name}`" | 沒有與「`{name}`」相符的 skills.sh 資源 |
| No plugins match "`{name}`" | 沒有與「`{name}`」相符的外掛 |
| No plugins match "`{name}`" with these filters. | 在這些篩選條件下沒有與「`{name}`」相符的外掛。 |
| Delete "`{name}`" from its current location? This cannot be undone. | 要從目前位置刪除「`{name}`」嗎？此操作無法復原。 |
| `{n}` plugins listed. Adding a marketplace installs nothing. | 已列出 `{n}` 個外掛。新增外掛市集不會安裝任何內容。 |
| Change when queued message `{n}` sends | 變更已排入佇列的訊息 `{n}` 的傳送時間 |
| Delete queued message `{n}` | 刪除已排入佇列的訊息 `{n}` |
| Edit queued message `{n}` | 編輯已排入佇列的訊息 `{n}` |
| Editing queued message `{n}` | 正在編輯已排入佇列的訊息 `{n}` |
| Reorder queued message `{n}` | 調整已排入佇列的訊息 `{n}` 的順序 |
| Send queued message `{n}` now | 立即傳送已排入佇列的訊息 `{n}` |
| Steer queued message `{n}` when ready | 就緒時以已排入佇列的訊息 `{n}` 引導 |
| Queued message `{n}` actions | 已排入佇列的訊息 `{n}` 的動作 |
| `{n}` attachment<br>`{n}` attachments | `{n}` 個附件 |
| Sending today at `{name}` | 將於今天 `{name}` 傳送 |
| Sending tomorrow at `{name}` | 將於明天 `{name}` 傳送 |
| Sending `{name}` at `{name2}` | 將於 `{name}` `{name2}` 傳送 |
| Local time · `{name}` | 當地時間 · `{name}` |
| Local time · `{name}` (`{name2}`) | 當地時間 · `{name}`（`{name2}`） |
| Compact `{n}` tokens before sending | 傳送前壓縮 `{n}` 個 token |
| Compact `{n}`k tokens before sending | 傳送前壓縮 `{n}`k token |
| Compact `{n}`m tokens before sending | 傳送前壓縮 `{n}`m token |
| Keep all `{n}` tokens of history | 保留完整歷史（`{n}` 個 token） |
| Keep all `{n}`k tokens of history | 保留完整歷史（`{n}`k token） |
| Keep all `{n}`m tokens of history | 保留完整歷史（`{n}`m token） |
| Compact `{n}` | 壓縮 `{n}` |
| Compact `{n}`k | 壓縮 `{n}`k |
| Compact `{n}`m | 壓縮 `{n}`m |
| Compact `{n}` tokens, then send (Enter) | 壓縮 `{n}` 個 token 後傳送（Enter） |
| Compact `{n}`k tokens, then send (Enter) | 壓縮 `{n}`k token 後傳送（Enter） |
| Compact `{n}`m tokens, then send (Enter) | 壓縮 `{n}`m token 後傳送（Enter） |
| Send with all `{n}` tokens. | 連同全部 `{n}` 個 token 傳送。 |
| Send with all `{n}`k tokens. | 連同全部 `{n}`k token 傳送。 |
| Send with all `{n}`m tokens. | 連同全部 `{n}`m token 傳送。 |
| Prompt cache expired: compacting `{n}` tokens before sending | 提示快取已過期：傳送前將壓縮 `{n}` 個 token |
| Prompt cache expired: compacting `{n}`k tokens before sending | 提示快取已過期：傳送前將壓縮 `{n}`k token |
| Prompt cache expired: compacting `{n}`m tokens before sending | 提示快取已過期：傳送前將壓縮 `{n}`m token |
| Prompt cache expired: keeping all `{n}` tokens | 提示快取已過期：保留全部 `{n}` 個 token |
| Prompt cache expired: keeping all `{n}`k tokens | 提示快取已過期：保留全部 `{n}`k token |
| Prompt cache expired: keeping all `{n}`m tokens | 提示快取已過期：保留全部 `{n}`m token |
| The next send keeps all `{n}` tokens. Click to compact first | 下次傳送將保留全部 `{n}` 個 token。按一下即可先壓縮 |
| The next send keeps all `{n}`k tokens. Click to compact first | 下次傳送將保留全部 `{n}`k token。按一下即可先壓縮 |
| The next send keeps all `{n}`m tokens. Click to compact first | 下次傳送將保留全部 `{n}`m token。按一下即可先壓縮 |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | 提示快取已過期。下次傳送會先壓縮 `{n}` 個 token。按一下即可保留完整歷史 |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | 提示快取已過期。下次傳送會先壓縮 `{n}`k token。按一下即可保留完整歷史 |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | 提示快取已過期。下次傳送會先壓縮 `{n}`m token。按一下即可保留完整歷史 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | 此對話閒置的時間超過提示快取的效期，因此你的下一則訊息會重新處理全部 `{n}` 個 token，速度較慢且費用較高。 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | 此對話閒置的時間超過提示快取的效期，因此你的下一則訊息會重新處理全部 `{n}`k token，速度較慢且費用較高。 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | 此對話閒置的時間超過提示快取的效期，因此你的下一則訊息會重新處理全部 `{n}`m token，速度較慢且費用較高。 |
| Asked by the agent through `{name}` | 代理程式透過 `{name}` 提問 |
| Requested by `{name}` | 由 `{name}` 請求 |
| Loading the `{name}` form | 正在載入 `{name}` 表單 |
| Waiting for `{name}` to load. | 正在等待 `{name}` 載入。 |
| `{name}` didn't load. | `{name}` 未能載入。 |
| Show `{name}` with | 顯示 `{name}` 時使用 |
| Collapse workflow `{name}` | 收合工作流程「`{name}`」 |
| Workflow: `{name}` | 工作流程：`{name}` |
| Workflow controls: `{name}` | 工作流程「`{name}`」的控制項 |
| Open workflow `{name}` in side panel | 在側邊面板中開啟工作流程「`{name}`」 |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | 收合 `{n}` 個工作流程 |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | `{n}` 個工作流程正在執行。顯示全部 |
| `{n}`/`{n2}` agents | `{n}`/`{n2}` 個代理程式 |
| Background agent: `{name}` | 背景代理程式：`{name}` |
| Background agent: `{name}` · Model `{name2}` | 背景代理程式：`{name}` · 模型 `{name2}` |
| Background command: `{name}` | 背景命令：`{name}` |
| Background script: `{name}` | 背景指令碼：`{name}` |
| Stop background agent: `{name}` | 停止背景代理程式：`{name}` |
| Stop background command: `{name}` | 停止背景命令：`{name}` |
| Stop background script: `{name}` | 停止背景指令碼：`{name}` |
| What `{name}` is doing | `{name}` 正在做什麼 |
| Model: `{name}` | 模型：`{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | 待辦清單：已完成 `{n}`/`{n2}` 項 |
| `{n}`/`{n2}` complete | 已完成 `{n}`/`{n2}` |
| `{n}`/`{n2}` steps done | 已完成 `{n}`/`{n2}` 步 |
| Retry failed turn from {label} | 重試 {label} 失敗的回合 |
| Scheduled for {label} | 已排程於 {label} |
| Scheduled for Tomorrow `{name}` | 已排程於明天 `{name}` |
| Held by `{name}` · {message} | 由 `{name}` 暫留 · {message} |
| Waiting for `{name}` to be ready | 正在等待 `{name}` 就緒 |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | 已變更 `{n}` 個對話的負責人 |
| Show `{n}` more line<br>Show `{n}` more lines | 再顯示 `{n}` 行 |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | 預覽 `{n}` 個字元。完成後將載入完整輸出。 |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | 預覽 `{n}` 個字元。完整輸出超出詳細回應的上限。 |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | 預覽 `{n}` 個字元。完整輸出的保留期已結束，無法再檢視。 |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | 正在載入完整輸出（`{n}` 個字元）… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | 無法載入完整輸出（`{n}` 個字元）。 |
| `{n}` character<br>`{n}` characters | `{n}` 個字元 |
| Generated image: `{name}` | 已生成圖片：`{name}` |
| Viewed image: `{name}` | 已檢視圖片：`{name}` |
| Open image preview: `{name}` | 開啟圖片預覽：`{name}` |
| Open `{name}` in full screen preview | 在全螢幕預覽中開啟 `{name}` |
| Copy path for `{name}` | 複製 `{name}` 的路徑 |
| Open `{name}` in editor | 在編輯器中開啟 `{name}` |
| `{name}` has no changes to expand | `{name}` 沒有可展開的變更 |
| `{name}` image preview | `{name}` 的圖片預覽 |
| Open in editor (`{name}`) | 在編輯器中開啟（`{name}`） |
| detached `{name}` | 分離的 `{name}` |
| `{name}` (empty) | `{name}`（空） |
| Unknown checkout: {message} | 未知工作副本：{message} |
| Could not load models for `{name}`. | 無法載入 `{name}` 的模型。 |
| `{name}` (current thread) | `{name}`（目前對話） |
| Provider, model and reasoning (`{name}`) | 提供者、模型和推理（`{name}`） |
| Turn on {label} to use this model | 開啟「{label}」以使用此模型 |
| Turn off {label} to use this model | 關閉「{label}」以使用此模型 |
| Not available with {label} set to {label2} | 「{label}」設為「{label2}」時無法使用 |
| Microphone `{n}` | 麥克風 `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | 僅附件（`{n}` 個檔案） |
| Attachment only (`{name}`) | 僅附件（`{name}`） |
| Failed to attach: `{name}` | 無法附加：`{name}` |
| Failed to attach `{name}`: {message} | 無法附加 `{name}`：{message} |
| Question `{n}` answer | 問題 `{n}` 的回答 |
| Filter and sort: {label}, {label2} | 篩選和排序：{label}，{label2} |
| Filter and sort: {label}, {label2}, ascending | 篩選和排序：{label}，{label2}，遞增 |
| Filter and sort: {label}, {label2}, descending | 篩選和排序：{label}，{label2}，遞減 |
| {label}, ascending. Sort descending | {label}，遞增。改為遞減排序 |
| {label}, descending. Sort ascending | {label}，遞減。改為遞增排序 |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | 按 `{name}`+Enter 在分割畫面中開啟。按 Escape 返回命令。 |
| {label} (Esc) | {label}（Esc） |
| Thread details: `{name}` | 對話詳細資訊：`{name}` |
| Thread: `{name}` | 對話：`{name}` |
| `{n}`+ results | `{n}`+ 個結果 |
| A compatible update to `{name}` is still available. Retry when you’re ready. | 到 `{name}` 的相容更新仍可使用。準備好後再重試。 |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | 僅當 `{name}` 上沒有執行伺服器時才放棄遷移。如果遷移已在那裡完成，將有兩個伺服器使用同一份資料執行。 |
| Actions for `{n}` threads | `{n}` 個對話的操作 |
| All `{n}` machines are offline. | 全部 `{n}` 台機器都已離線。 |
| Allow Full Disk Access for `{name}` | 允許 `{name}` 使用完整磁碟取用權限 |
| Already installed for use outside bb at `{name}`, by npm. | 已透過 npm 安裝在 `{name}`，可在 bb 之外使用。 |
| Also listed in `{name}` | 也在 `{name}` 中上架 |
| Also published in `{name}` | 也已發佈到 `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | `{name}` 中的另一個 bb 在 PATH 中排在前面。移除它才能安裝這個。 |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | ID 為「`{name}`」的另一個外掛已從 `{name2}` 安裝。移除它才能安裝這個。 |
| Browse {label} plugins | 瀏覽「{label}」類別的外掛 |
| Browse to the project folder on `{name}`, or edit the path directly. | 瀏覽到 `{name}` 上的專案資料夾，或直接編輯路徑。 |
| Can't import from `{name}` | 無法從 `{name}` 匯入 |
| Can't reach `{name}`. Make sure bb is running there, then retry. | 無法連線到 `{name}`。請確認 bb 正在那裡執行，然後重試。 |
| Cancel signing in to `{name}` | 取消登入 `{name}` |
| Category: {label} | 類別：{label} |
| Changelog for bb `{name}` | bb `{name}` 的更新記錄 |
| Check `{name}`'s CLIs again | 重新檢查 `{name}` 上的 CLI |
| Chooses `{name}` (from bb). | 選擇 `{name}`（來自 bb）。 |
| Chooses `{name}` (`{name2}`). | 選擇 `{name}`（`{name2}`）。 |
| Chooses `{name}`. | 選擇 `{name}`。 |
| Cleanup retried for `{name}` | 已重試 `{name}` 的清理 |
| Collapse finished `{name}` turns | 收合 `{name}` 已完成的回合 |
| Copy plugin path: `{name}` | 複製外掛路徑：`{name}` |
| Could not read `{name}`'s cookies. | 無法讀取 `{name}` 的 Cookie。 |
| Couldn't change the permission limit for `{name}`. | 無法變更 `{name}` 的權限上限。 |
| Couldn't change the settings for `{name}`. | 無法變更 `{name}` 的設定。 |
| Couldn't check `{name}`. | 無法檢查 `{name}`。 |
| Couldn't confirm the switch to `{name}` | 無法確認已切換到 `{name}` |
| Couldn't delete the old server copy on `{name}`. | 無法刪除 `{name}` 上的舊伺服器副本。 |
| Couldn't move the server to `{name}` | 無法將伺服器遷移到 `{name}` |
| Couldn't remove `{name}`. | 無法移除 `{name}`。 |
| Default shortcut for {label} | 「{label}」的預設快速鍵 |
| Default shortcuts for {label} | 「{label}」的預設快速鍵 |
| Deleted the old server copy on `{name}` | 已刪除 `{name}` 上的舊伺服器副本 |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | 刪除「`{name}`」會移除該專案及其中的所有對話，包括已封存的對話。工作副本會保留在磁碟上。 |
| Disabling `{name}` failed | 停用 `{name}` 失敗 |
| Enabling `{name}` failed | 啟用 `{name}` 失敗 |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | 輸入 `{name}` 上專案資料夾的 WSL 絕對路徑，例如 /home/me/repo 或 /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | 輸入 `{name}` 上專案資料夾的 Windows 絕對路徑，例如 C:\\Users\\me\\repo。 |
| Enter an absolute path on `{name}` to the project folder. | 輸入 `{name}` 上專案資料夾的絕對路徑。 |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | 所有機器和應用程式正在切換到 `{name}`。現在已無法取消遷移。 |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | `{name2}` 上「`{name}`」中的每個對話都可以讀寫此資料夾。請選擇專案工作副本之外的資料夾。 |
| Failed to update `{name}`. | 無法更新 `{name}`。 |
| Files named `{name}` | 名為 `{name}` 的檔案 |
| Filter plugins by category: {label} | 依類別篩選外掛：{label} |
| From the `{name}` plugin. | 來自 `{name}` 外掛。 |
| Global value for `{name}` | `{name}` 的全域值 |
| Global variable `{name}` | 全域變數 `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | 如果 `{name}` 上沒有執行伺服器，請放棄遷移，將伺服器保留在這裡。如果此伺服器停止，請在這台電腦上執行 bb server unlock。 |
| Import `{n}` cookie<br>Import `{n}` cookies | 匯入 `{n}` 個 Cookie |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | 已從 `{name}` 匯入 `{n}` 個 Cookie |
| Install this `{name}` plugin from its listed npm package. | 從 `{name}` 上架的 npm 套件安裝此外掛。 |
| Install this `{name}` plugin from its listed source repository. | 從 `{name}` 上架的原始碼存放庫安裝此外掛。 |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | 已安裝在 `{name}`，但其資料夾不在你的 PATH 中。請將該資料夾加入 PATH，以便在 bb 之外使用 bb。 |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | 已安裝在 `{name}`。你可以在任何終端機中控制 bb，bb 之外的代理程式（例如 Claude Code 或 Codex）也可以。 |
| Installed the bb CLI skills on `{name}` | 已在 `{name}` 上安裝 bb CLI 技能 |
| It isn’t compatible with this bb. `{name}` remains installed. | 它與此 bb 不相容。`{name}` 仍維持安裝。 |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | 需要 bb `{name}`，目前執行的 bb 為 `{name2}`。`{name3}` 仍維持安裝。 |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | 需要 bb 外掛 SDK `{name}`，目前執行的 SDK 為 `{name2}`。`{name3}` 仍維持安裝。 |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | 宣告了無效的 engines.bb 範圍 "`{name}`"。`{name2}` 仍維持安裝。 |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | 宣告了無效的 engines.bbPluginSdk 範圍 "`{name}`"。`{name2}` 仍維持安裝。 |
| Kept as direct installs: `{name}` | 保留為直接安裝：`{name}` |
| Last refresh failed: {message} | 上次重新整理失敗：{message} |
| Line `{n}`: expected NAME=value. | 第 `{n}` 行：應為 NAME=value。 |
| Line `{n}`: unexpected text after closing quote. | 第 `{n}` 行：右引號後有多餘的文字。 |
| Line `{n}`: unterminated " quote. | 第 `{n}` 行：" 引號未閉合。 |
| Line `{n}`: unterminated ' quote. | 第 `{n}` 行：' 引號未閉合。 |
| Marketplace to install `{name}` from | 用於安裝 `{name}` 的外掛市集 |
| Moving server to `{name}` | 正在將伺服器遷移到 `{name}` |
| Needs version `{name}` or newer | 需要 `{name}` 或更新版本 |
| No cookies were imported from `{name}` | 未從 `{name}` 匯入任何 Cookie |
| No old server copy was left on `{name}` | `{name}` 上沒有留下舊伺服器副本 |
| Nothing to update across `{n}` plugins. | 全部 `{n}` 個外掛都無需更新。 |
| Plugin for {label} | 「{label}」的外掛 |
| Remove "`{name}`" and all of its threads? This cannot be undone. | 要移除「`{name}`」及其所有對話嗎？此操作無法復原。 |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | 要從 bb 中移除「`{name}`」並刪除其設定、機密、儲存的檔案和排程嗎？其原始檔案會保留在磁碟上。若要將它移到另一個目錄，請改為安裝新路徑，這樣可以保留其設定。 |
| Remove "`{name}`" from this project? This cannot be undone. | 要從此專案中移除「`{name}`」嗎？此操作無法復原。 |
| Remove `{name}` approval | 移除 `{name}` 的核准 |
| Retry failed updates on `{name}` | 重試 `{name}` 上失敗的更新 |
| Retry on `{name}` now | 立即在 `{name}` 上重試 |
| Retry update to `{name}` | 重試更新到 `{name}` |
| Retry `{name}` update to `{name2}` | 重試將 `{name}` 更新到 `{name2}` |
| Retrying the update on `{name}` | 正在 `{name}` 上重試更新 |
| Retrying the update on `{n}` machines | 正在 `{n}` 台機器上重試更新 |
| Review the update of `{name}` to `{name2}` | 檢視將 `{name}` 更新到 `{name2}` |
| Revokes `{name}`'s access to this server. {label} | 撤銷 `{name}` 對此伺服器的存取權限。{label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | 在 `{name}` 上執行此指令，使其重新上線。機器的專案、環境和歷史記錄會保留。 |
| Screenshot `{n}` of `{n2}` | 螢幕截圖 `{n}`/`{n2}` |
| Server moved to `{name}` | 伺服器已遷移到 `{name}` |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | 這台電腦上的 bb 機器在 `{name}` 新增了一個可以執行舊版 bb 的 bb。安裝會將其取代為這個。 |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | 外掛市集現在列出 `{name}`。它可能包含不相容的變更，因此在你審閱之前 bb 不會安裝它。 |
| The marketplace now lists `{name}`. Review it to change the range and update. | 外掛市集現在列出 `{name}`。審閱後即可變更範圍並更新。 |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | 新機器將連線到 `{name}` 上的 bb 伺服器。請保持那台電腦開機，以便新機器能繼續運作。 |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | 伺服器繼續在這裡執行。如果伺服器仍在 `{name}` 上啟動了，請在那裡停止它。 |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | 伺服器已從 `{name}` 遷移到 `{name2}`。舊的伺服器資料仍在 `{name}` 上，並已鎖定，以免 bb 用它啟動伺服器。可以保留它作為備份，或在新伺服器正常運作後刪除它。 |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | `{name}` 上的伺服器正在啟動。它一回應，此頁面就會開啟 `{name2}`。 |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | `{name}` 上的伺服器正在啟動。它一回應，此頁面就會重新連線。 |
| The server restarted before the move to `{name}` finished, so nothing switched over. | 遷移到 `{name}` 完成之前伺服器已重新啟動，因此沒有進行任何切換。 |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | 這台電腦（`{name}`）是你的 bb 伺服器。新增連線到它並執行代理程式的筆電或雲端機器。可隨時在「設定 \> 機器」中管理機器。 |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | 要解除安裝「`{name}`」並刪除其受管理的檔案、設定、機密、儲存的檔案和排程嗎？ |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | 更新全部 `{n}` 個 CLI 工具 |
| Update retry requested for `{name}` | 已要求重試更新 `{name}` |
| Update to `{name}` failed and was rolled back. | 更新到 `{name}` 失敗，已復原。 |
| Updating bb on `{name}` | 正在更新 `{name}` 上的 bb |
| Updating `{n}` of `{n2}` | 正在更新第 `{n}` 個，共 `{n2}` 個 |
| Value for variable `{n}` | 變數 `{n}` 的值 |
| Variable name `{n}` | 變數名稱 `{n}` |
| View `{name}` update log | 檢視 `{name}` 的更新記錄 |
| You, from `{name}` | 你，來自 `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb 無法啟用 `{name}`，已還原 `{name2}`。 |
| bb `{name}` has no changelog in the app. | bb `{name}` 在應用程式內沒有更新記錄。 |
| {label} Nothing is ready, so bb falls back. | {label} 沒有可用的服務，因此 bb 使用備用方案。 |
| {label} Test failed: {message} | {label} 測試失敗：{message} |
| {label} The `{name}` plugin is not loaded. | {label} 未載入 `{name}` 外掛。 |
| {label} Using `{name}`. | {label} 正在使用 `{name}`。 |
| {label} Using `{name}`. Test failed: {message} | {label} 正在使用 `{name}`。測試失敗：{message} |
| {message}. The last catalog bb validated is still in use. | {message}。仍在使用 bb 上次驗證的目錄。 |
| `{n}` minutes | `{n}` 分鐘 |
| `{n}` new commit on main<br>`{n}` new commits on main | main 上有 `{n}` 個新提交 |
| `{n}` of `{n2}` machines | `{n}` 台機器（共 `{n2}` 台） |
| `{n}` other machines have nothing to update | 其他 `{n}` 台機器無需更新 |
| `{n}` skipped | 已略過 `{n}` 個 |
| `{n}` skipped (`{name}`) | 已略過 `{n}` 個（`{name}`） |
| `{n}` skipped (`{name}` and `{name2}`) | 已略過 `{n}` 個（`{name}` 和 `{name2}`） |
| `{n}` skipped (`{name}` and `{n2}` more) | 已略過 `{n}` 個（`{name}` 及其他 `{n2}` 個） |
| `{n}` unarchived threads on this machine: | 這台機器上未封存的對話（`{n}` 個）： |
| `{n}` variable found.<br>`{n}` variables found. | 找到 `{n}` 個變數。 |
| `{name}` (from bb) | `{name}`（來自 bb） |
| `{name}` (listed by the marketplace) | `{name}`（外掛市集所列） |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}`（標籤 `{name2}`vX.Y.Z） |
| `{name}` authorization code | `{name}` 授權碼 |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` 未確認已接手，因此此伺服器保持執行但為唯讀。bb 會繼續檢查，並在 `{name}` 回應後立即完成遷移。 |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` 可用，但不在此外掛遵循的版本範圍 `{name2}` 內。 |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` 正在切換到新伺服器。準備就緒後，此頁面會立即開啟它。 |
| `{name}` isn’t compatible with this bb | `{name}` 與此 bb 不相容 |
| `{name}` isn’t compatible with this bb. | `{name}` 與此 bb 不相容。 |
| `{name}` screenshot `{n}` | `{name}` 螢幕截圖 `{n}` |
| `{name}` setup log copied | 已複製 `{name}` 設定記錄 |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | `{name}` · 已匯入 `{n}` 個 Cookie |
| `{name}` — Previous version and data restored. | `{name}` — 已還原先前的版本和資料。 |
| `{name}` — already installed | `{name}` — 已安裝 |
| `{name}`'s GitHub avatar | `{name}` 的 GitHub 大頭貼 |
| `{name}`'s avatar | `{name}` 的大頭貼 |
| `{name}`, automatically | `{name}`，自動 |
| · subdirectory `{name}` | · 子目錄 `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} 測試：來自 `{name2}` 的「`{name}`」，耗時 `{n}` ms。 |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} 正在使用 `{name}`。測試：來自 `{name3}` 的「`{name2}`」，耗時 `{n}` ms。 |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} 沒有可用的服務，因此 bb 使用備用方案。測試失敗：{message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} 未載入 `{name}` 外掛。測試失敗：{message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | 伺服器已從 `{name}` 遷移到 `{name2}`。舊的伺服器資料仍在 `{name}` 上，並已鎖定，以免 bb 用它啟動伺服器。可以保留它作為備份，或在新伺服器正常運作後刪除它。要刪除它，`{name}` 必須在線上。 |
| Plugin for `{name}` code blocks | `{name}` 程式碼區塊的外掛 |
| Plugin for .`{name}` files | .`{name}` 檔案的外掛 |
| Address and search bar (`{name}`) | 網址列和搜尋列（`{name}`） |
| Find in page (`{name}`) | 在頁面中尋找（`{name}`） |
| The browser could not reach `{name}`. Start the server, then reload. | 瀏覽器無法連線到 `{name}`。請啟動伺服器，然後重新載入。 |
| Toggle sidebar (`{name}`) | 切換側邊欄（`{name}`） |
| BB request timed out after `{n}` seconds. | bb 請求在 `{n}` 秒後逾時。 |
| BB request timed out after `{n}` ms. | bb 請求在 `{n}` 毫秒後逾時。 |
| Blocked by the "`{name}`" plugin: {message} | 已被外掛「`{name}`」封鎖：{message} |
| {message} Disable that plugin to continue. | {message} 請停用該外掛以繼續。 |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | 已刪除 `{n}` 個未使用的外掛快取版本。 |
| Freed `{n}` B | 已釋放 `{n}` B |
| Freed `{n}` KB | 已釋放 `{n}` KB |
| Freed `{n}` MB | 已釋放 `{n}` MB |
| Freed `{n}` GB | 已釋放 `{n}` GB |
| Failed to open target: HTTP `{n}` | 無法開啟目標應用程式：HTTP `{n}` |
| Request failed with status `{n}` | 請求失敗，狀態碼 `{n}` |
| The clipboard image request failed with `{n}` | 剪貼簿圖片請求失敗：`{n}` |
| Name must be `{n}` characters or fewer. | 名稱不能超過 `{n}` 個字元。 |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}`（`{n}` MB）太大，無法透過此連線上傳 |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}` 為 `{n}` MB，超過了 `{n2}` MB 的附件限制 |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | 適用於 `{n}` 個有父對話的對話 |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | 在 `{n}` 分鐘內沒有對話執行後更新 |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | 在 `{n}` 分鐘內沒有對話執行後更新（`{n2}` 個執行中） |
| `{n}` threads are running. Updating restarts bb and interrupts them. | 有 `{n}` 個對話正在執行。更新會重新啟動 bb 並中斷它們。 |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | 有 `{n}` 個對話正在執行。更新會重新啟動 bb，更新後它們會繼續執行。 |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}`（`{name2}`）已停止運作，因此 bb 改為顯示「{label}」標題。 |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}`（`{name2}`）已停止運作，因此 bb 改為顯示「{label}」。 |
| The `{name}` plugin's thread list stopped working. | 外掛 `{name}` 的對話清單已停止運作。 |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | 外掛 `{name}` 的對話清單已停止運作；重新載入前將顯示「{label}」。 |
| The `{name}` plugin's composer stopped working. | 外掛 `{name}` 的輸入框已停止運作。 |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | 外掛 `{name}` 的輸入框已停止運作；重新載入前將顯示「{label}」。 |
| Command exited with code `{n}` | 命令已結束，結束代碼 `{n}` |
| Command exited after signal `{name}` | 命令因訊號 `{name}` 結束 |
| Couldn't set up `{name}` on `{name2}`. | 無法在 `{name2}` 上設定 `{name}`。 |
| That folder no longer exists on `{name}`. | 該資料夾在 `{name}` 上已不存在。 |
| Use an existing folder on `{name}` | 使用 `{name}` 上的現有資料夾 |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}` 上還沒有這個專案。請選擇如何將它放到那裡——只需一次。 |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}` 上還沒有這個專案。請指定 `{name}` 上的專案資料夾——只需一次。 |
| Show threads under `{name}` | 顯示「`{name}`」的對話 |
| Hide threads under `{name}` | 隱藏「`{name}`」的對話 |
| Needs update · daemon protocol `{n}` · server protocol 297 | 需要更新 · 常駐程式協定 `{n}` · 伺服器協定 297 |
| `{name}` has no model to use yet | `{name}` 還沒有可用的模型 |
| `{name}` input control crashed. | `{name}` 的輸入控制項當掉了。 |
| `{name}` needs its plugin's control | `{name}` 需要其外掛的控制項 |
| `{name}` needs its plugin's control. | `{name}` 需要其外掛的控制項。 |
| Choose at least `{n}` options. | 請至少選擇 `{n}` 個選項。 |
| Choose at most `{n}` options. | 最多選擇 `{n}` 個選項。 |
| Enter at least `{n}` characters. | 請至少輸入 `{n}` 個字元。 |
| Enter at most `{n}` characters. | 最多輸入 `{n}` 個字元。 |
| Enter a value of at least `{n}`. | 請輸入不小於 `{n}` 的值。 |
| Enter a value of at most `{n}`. | 請輸入不大於 `{n}` 的值。 |
| Source: `{n}` selected | 來源：已選擇 `{n}` 個 |
| `{n}` updates available | `{n}` 個可用更新 |
| Enter a value of at least -`{n}`. | 請輸入不小於 -`{n}` 的值。 |
| Enter a value of at most -`{n}`. | 請輸入不大於 -`{n}` 的值。 |
| Last used `{n}`m ago | 上次使用：`{n}` 分鐘前 |
| Last used `{n}`h ago | 上次使用：`{n}` 小時前 |
| Last used `{n}`d ago | 上次使用：`{n}` 天前 |
| Last moved `{n}`m ago | 上次移動：`{n}` 分鐘前 |
| Last moved `{n}`h ago | 上次移動：`{n}` 小時前 |
| Last moved `{n}`d ago | 上次移動：`{n}` 天前 |
| Last moved `{n}`m ago · `{n2}` moving | 上次移動：`{n}` 分鐘前 · 正在移動 `{n2}` 個 |
| Last moved `{n}`h ago · `{n2}` moving | 上次移動：`{n}` 小時前 · 正在移動 `{n2}` 個 |
| Last moved `{n}`d ago · `{n2}` moving | 上次移動：`{n}` 天前 · 正在移動 `{n2}` 個 |
| scanned `{n}`m ago | `{n}` 分鐘前已掃描 |
| scanned `{n}`h ago | `{n}` 小時前已掃描 |
| scanned `{n}`d ago | `{n}` 天前已掃描 |
| Offline · last seen `{n}`m ago | 離線 · 上次上線：`{n}` 分鐘前 |
| Offline · last seen `{n}`h ago | 離線 · 上次上線：`{n}` 小時前 |
| Offline · last seen `{n}`d ago | 離線 · 上次上線：`{n}` 天前 |
| Last moved just now · `{n}` moving | 上次移動：剛剛 · 正在移動 `{n}` 個 |
| `{n}` KB | `{n}` KB |
| `{n}` MB | `{n}` MB |
| `{n}` GB | `{n}` GB |
| `{n}` TB | `{n}` TB |
| `{n}` B free | 可用 `{n}` B |
| `{n}` KB free | 可用 `{n}` KB |
| `{n}` MB free | 可用 `{n}` MB |
| `{n}` GB free | 可用 `{n}` GB |
| `{n}` TB free | 可用 `{n}` TB |
| `{n}` B freed | 已釋放 `{n}` B |
| `{n}` KB freed | 已釋放 `{n}` KB |
| `{n}` MB freed | 已釋放 `{n}` MB |
| `{n}` GB freed | 已釋放 `{n}` GB |
| `{n}` TB freed | 已釋放 `{n}` TB |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | `{n2}` 個對話共 `{n}` B |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | `{n2}` 個對話共 `{n}` KB |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | `{n2}` 個對話共 `{n}` MB |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | `{n2}` 個對話共 `{n}` GB |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | `{n2}` 個對話共 `{n}` TB |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | `{n2}` 個開發執行個體共 `{n}` B |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | `{n2}` 個開發執行個體共 `{n}` KB |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | `{n2}` 個開發執行個體共 `{n}` MB |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | `{n2}` 個開發執行個體共 `{n}` GB |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | `{n2}` 個開發執行個體共 `{n}` TB |
| Moved `{n}`m ago · `{n2}` B | `{n}` 分鐘前移動 · `{n2}` B |
| Moved `{n}`h ago · `{n2}` B | `{n}` 小時前移動 · `{n2}` B |
| Moved `{n}`d ago · `{n2}` B | `{n}` 天前移動 · `{n2}` B |
| Moved just now · `{n}` B | 剛剛移動 · `{n}` B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | `{n}` 個對話 · `{n2}` B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | `{n}` 個符合 · `{n2}` B |
| Moved `{n}`m ago · `{n2}` KB | `{n}` 分鐘前移動 · `{n2}` KB |
| Moved `{n}`h ago · `{n2}` KB | `{n}` 小時前移動 · `{n2}` KB |
| Moved `{n}`d ago · `{n2}` KB | `{n}` 天前移動 · `{n2}` KB |
| Moved just now · `{n}` KB | 剛剛移動 · `{n}` KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | `{n}` 個對話 · `{n2}` KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | `{n}` 個符合 · `{n2}` KB |
| Moved `{n}`m ago · `{n2}` MB | `{n}` 分鐘前移動 · `{n2}` MB |
| Moved `{n}`h ago · `{n2}` MB | `{n}` 小時前移動 · `{n2}` MB |
| Moved `{n}`d ago · `{n2}` MB | `{n}` 天前移動 · `{n2}` MB |
| Moved just now · `{n}` MB | 剛剛移動 · `{n}` MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | `{n}` 個對話 · `{n2}` MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | `{n}` 個符合 · `{n2}` MB |
| Moved `{n}`m ago · `{n2}` GB | `{n}` 分鐘前移動 · `{n2}` GB |
| Moved `{n}`h ago · `{n2}` GB | `{n}` 小時前移動 · `{n2}` GB |
| Moved `{n}`d ago · `{n2}` GB | `{n}` 天前移動 · `{n2}` GB |
| Moved just now · `{n}` GB | 剛剛移動 · `{n}` GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | `{n}` 個對話 · `{n2}` GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | `{n}` 個符合 · `{n2}` GB |
| Moved `{n}`m ago · `{n2}` TB | `{n}` 分鐘前移動 · `{n2}` TB |
| Moved `{n}`h ago · `{n2}` TB | `{n}` 小時前移動 · `{n2}` TB |
| Moved `{n}`d ago · `{n2}` TB | `{n}` 天前移動 · `{n2}` TB |
| Moved just now · `{n}` TB | 剛剛移動 · `{n}` TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | `{n}` 個對話 · `{n2}` TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | `{n}` 個符合 · `{n2}` TB |
| `{n}` day<br>`{n}` days | `{n}` 天 |
| `{n}` week<br>`{n}` weeks | `{n}` 週 |
| `{n}` year<br>`{n}` years | `{n}` 年 |
| `{n}` worktree<br>`{n}` worktrees | `{n}` 個工作樹 |
| `{n}` instance<br>`{n}` instances | `{n}` 個執行個體 |
| `{n}` development instance<br>`{n}` development instances | `{n}` 個開發執行個體 |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | `{n}` 處未提交的變更 |
| `{n}` commit on no branch<br>`{n}` commits on no branch | `{n}` 個不在任何分支上的提交 |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | `{n}` 處未提交的變更 · `{n2}` 個不在任何分支上的提交 |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | 移除 `{n}` 個工作副本 |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | 移除 `{n}` 個工作樹 |
| Remove all `{n}` | 全部移除（`{n}` 個） |
| Keep the `{n}` with changes | 保留有變更的 `{n}` 個 |
| `{n}` storage action completed<br>`{n}` storage actions completed | 已完成 `{n}` 項儲存操作 |
| `{n}` instance deleted<br>`{n}` instances deleted | 已刪除 `{n}` 個執行個體 |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | 已移除 `{n}` 個執行個體 · 已釋放 {label} |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | 上次檢查：{label} · 封存 `{n}` 個 · 移至冷儲存 `{n2}` 個 · 刪除 `{n3}` 個 |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | 上次檢查：{label} · 封存 `{n}` 個 · 移至冷儲存 `{n2}` 個 · 刪除 `{n3}` 個 · 失敗 `{n4}` 個 |
| Nothing moved yet · `{n}` moving | 尚未移動任何內容 · 正在移動 `{n}` 個 |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | 無法清除：工作副本 `{name}` 屬於一個保持開啟的環境。請先刪除該環境。 |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | 無法清除：工作副本 `{name}` 仍被「`{name2}`」使用。請先封存或移走該工作。 |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | 無法清除：工作副本 `{name}` 仍被「`{name2}`」和另外 `{n}` 個對話使用。請先封存或移走該工作。 |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | 清除 `{n}` 個已封存對話中任意大小的已儲存檔案。已釘選和正在執行的對話會被略過。對話內容和已上傳的附件會保留。 |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | 從 `{n}` 個已封存對話中刪除 10 MB 以上的檔案。較小的檔案和對話記錄會保留。已釘選的對話會被略過。此操作無法復原。 |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | 刪除它們的資料庫、記錄和對話檔案。來源工作副本會保留。上次掃描時正在執行的 `{n}` 個開發伺服器會先停止。此操作無法復原。 |
| Delete `{name}` from cold storage permanently | 從冷儲存中永久刪除「`{name}`」 |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | 刪除 `{n}` 個大檔案（{label}）？ |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | 從此機器上的 `{n}` 個已封存對話中刪除 {label} 已儲存檔案。對話內容和已上傳的附件會保留。已釘選和正在執行的對話會被略過。此操作無法復原。 |
| Free up {label} from archived threads | 從已封存對話中釋放 {label} |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | 已保留，因為它有 `{n}` 處未提交的變更 |
| No threads in cold storage match “`{name}`”. | 冷儲存中沒有符合「`{name}`」的對話。 |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | 移除 `{n}` 個遺留的工作副本（{label}）？ |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | 移除 `{n}` 個開發執行個體（{label}）？ |
| Remove {label} of orphaned storage? | 移除 {label} 孤立儲存？ |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | 移除 `{n}` 個工作樹（{label}）？ |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | 移除 {label}內未使用的 `{n}` 個工作樹（{label2}）？ |
| Remove “`{name}`” anyway ({label})? | 仍然移除「`{name}`」（{label}）？ |
| Stop and remove “`{name}`” ({label})? | 停止並移除「`{name}`」（{label}）？ |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | \~/.bb-dev 中來源工作副本已不存在的 `{n}` 個開發執行個體。仍從中執行的伺服器會在移除前停止。 |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | `{n2}` 個已封存對話中有 `{n}` 個 10 MB 以上的檔案。較小的檔案和對話記錄會保留。 |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | `{n2}` 個已封存對話的儲存中有 `{n}` 個 10 MB 以上的檔案。刪除它們會保留報告等較小的檔案，對話記錄不受影響。 |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | 其中 `{n}` 個有未提交的變更，移除後會遺失。它們的分支會保留。此操作無法復原。 |
| · `{n}` with uncommitted changes | · 有未提交變更：`{n}` 個 |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | 「`{name}`」將被永久移除，任務描述中對它的參照也會一併移除。此操作無法復原。 |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | 「`{name}`」將不再列在此任務中。對話本身不會被刪除；可用 bb tasks attach 重新關聯。 |
| Delete folder “`{name}`”? | 刪除資料夾「`{name}`」？ |
| Delete label “`{name}`”? | 刪除標籤「`{name}`」？ |
| Folder “`{name}`” was already deleted. | 資料夾「`{name}`」已被刪除。 |
| Could not load the folder's contents: {message} | 無法載入資料夾的內容：{message} |
| Sub-task of `{name}`-`{n}`… | `{name}`-`{n}` 的子任務… |
| `{n}` agents | `{n}` 個代理程式 |
| `{n}` agents working | `{n}` 個代理程式工作中 |
| `{n}` labels | `{n}` 個標籤 |
| `{n}` open tasks | `{n}` 個未完成任務 |
| Worktree · `{name}` · `{name2}` | 工作樹 · `{name}` · `{name2}` |
| Worktree · `{name}` · default | 工作樹 · `{name}` · 預設 |
| Worktree · default · `{name}` | 工作樹 · 預設 · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Pull Request #`{n}`：`{name}`（開啟） |
| Pull request #`{n}`: `{name}` (Draft) | Pull Request #`{n}`：`{name}`（草稿） |
| Pull request #`{n}`: `{name}` (Merged) | Pull Request #`{n}`：`{name}`（已合併） |
| Pull request #`{n}`: `{name}` (Closed) | Pull Request #`{n}`：`{name}`（已關閉） |
| Over the 25 MB attachment limit (`{n}` MB) | 超過 25 MB 的附件上限（`{n}` MB） |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | 留言已發布，但有 `{n}` 個附件上傳失敗——請在下方重試。 |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | 有 `{n}` 個任務使用此標籤——刪除後會從這些任務中移除。 |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | `{n}` 個專案將移到頂層。不會刪除任何任務。 |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | `{n}` 個子資料夾將移到頂層。不會刪除任何任務。 |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | `{n}` 個專案和 `{n2}` 個子資料夾將移到頂層。不會刪除任何任務。 |
| Could not create a note: {message} | 無法建立筆記：{message} |
| Could not delete `{name}`: {message} | 無法刪除 `{name}`：{message} |
| Could not move `{name}`: {message} | 無法移動 `{name}`：{message} |
| Could not reorder files: {message} | 無法重新排列檔案：{message} |
| Could not save a copy: {message} | 無法儲存副本：{message} |
| Moved `{name}`, but could not preserve its drop position: {message} | 已移動 `{name}`，但無法保留其放置位置：{message} |
| Invalid vault path: `{name}` | 無效的保存庫路徑：`{name}` |
| Changes · `{n}` worktrees | 變更 · `{n}` 個工作樹 |
| All changes: `{n}` file<br>All changes: `{n}` files | 所有變更：`{n}` 個檔案 |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | 所有變更：`{n}` 個檔案，+`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | `{n}` 個工作樹中的所有變更：`{n2}` 個檔案 |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | `{n}` 個工作樹中的所有變更：`{n2}` 個檔案，+`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | 已變更的檔案：{label}，`{n}` 個檔案 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | 已變更的檔案：{label}，`{n}` 個檔案，+`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | 已變更的檔案：{label}，`{n}` 個檔案，`{n2}` 個已暫停 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | 已變更的檔案：{label}，`{n}` 個檔案，+`{n2}` -`{n3}`，`{n4}` 個已暫停 |
| Couldn't refresh: {message}. Showing the last known status. | 無法重新整理：{message}。顯示的是最後已知的狀態。 |
| No local changes relative to `{name}`. | 相對於 `{name}` 沒有本機變更。 |
| Show image preview for `{name}` | 顯示 `{name}` 的影像預覽 |
| Show raw SVG diff for `{name}` | 顯示 `{name}` 的原始 SVG 差異 |
| `{n}` more file not shown<br>`{n}` more files not shown | 還有 `{n}` 個檔案未顯示 |
| Open BB thread `{name}` | 開啟 BB 對話 `{name}` |
| No open pull requests in `{name}`. | `{name}` 中沒有開啟的 Pull Request。 |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI 無法連線到 GitHub。請檢查網路或鑰匙圈；外掛程式會自動重試。（{message}） |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI 無法使用或未認證。請從 cli.github.com 安裝，執行 \`gh auth login\`，然後重新載入外掛程式。（{message}） |
| `{n}` pull request<br>`{n}` pull requests | `{n}` 個 Pull Request |
| `{n}` failing | `{n}` 個失敗 |
| `{n}` running | `{n}` 個執行中 |
| `{n}` uploading | `{n}` 個正在上傳 |
| · `{n}` passed | · `{n}` 個通過 |
| · `{n}` passed, `{n2}` failed | · `{n}` 個通過，`{n2}` 個失敗 |
| · `{n}` passed, `{n2}` pending | · `{n}` 個通過，`{n2}` 個待定 |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · `{n}` 個通過，`{n2}` 個失敗，`{n3}` 個待定 |
| · `{n}` paused | · `{n}` 個已暫停 |
| Couldn't load automation: {message} | 無法載入自動化：{message} |
| Failed to delete automation: {message} | 無法刪除自動化：{message} |
| Failed to run automation: {message} | 無法執行自動化：{message} |
| Failed to update automation: {message} | 無法更新自動化：{message} |
| Failed to pause automation: {message} | 無法暫停自動化：{message} |
| Failed to resume automation: {message} | 無法繼續自動化：{message} |
| No automations match "`{name}`" | 沒有與「`{name}`」相符的自動化 |
| No automations match "`{name}`" with these filters. | 在這些篩選條件下沒有與「`{name}`」相符的自動化。 |
| Working directory: \~`{name}` | 工作目錄：\~`{name}` |
| Working directory: /`{name}` | 工作目錄：/`{name}` |
| `{n}` env var<br>`{n}` env vars | `{n}` 個環境變數 |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | `{n}` 個環境變數：`{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` / `{n3}` |
| Agents in `{name}`, and nowhere else. | 僅限 `{name}` 中的代理程式。 |
| Imported `{n}`. | 已匯入 `{n}` 個。 |
| `{n}` of `{n2}` tools. | 共 `{n2}` 個工具，顯示 `{n}` 個。 |
| The sign-ins could not be read: {message} | 無法讀取登入資訊：{message} |
| Threads that use this account switch to `{name}`. | 使用此帳號的對話將切換到 `{name}`。 |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | 此伺服器是從 `{name}` 上的對話啟動的。開啟後，Claude 和 Codex 要求會傳送到其池，而不是使用下方的帳號。 |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}` 目前沒有可用帳號，因此不會傳送任何要求。要求會改用各提供者自己的憑證。 |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Claude 和 Codex 要求會傳送到 `{name}` 上的池。開啟期間，不會使用此伺服器上的帳號。 |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Claude 要求會傳送到 `{name}` 上的池。Codex 在那裡沒有帳號，因此這些要求會改用其自己的憑證。 |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Codex 要求會傳送到 `{name}` 上的池。Claude 在那裡沒有帳號，因此這些要求會改用其自己的憑證。 |
| Image `{n}` | 映像 `{n}` |
| Image `{n}` name | 映像 `{n}` 名稱 |
| Preset `{n}` name | 預設組合 `{n}` 名稱 |
| Preset `{n}` CPU | 預設組合 `{n}` CPU |
| Preset `{n}` memory MiB | 預設組合 `{n}` 記憶體（MiB） |
| Image `{n}` Dockerfile | 映像 `{n}` 的 Dockerfile |
| Image `{n}` Modal image ID | 映像 `{n}` 的 Modal 映像 ID |
| Image `{n}` source | 映像 `{n}` 來源 |
| Copy share URL for port `{n}` | 複製共用連接埠 `{n}` 的 URL |
| Revoke all (`{n}`) shared ports on `{name}` | 撤銷 `{name}` 上的全部共用連接埠（`{n}` 個） |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | 你的 `{name}` 帳號已達到裝置數量上限。若要配對這支手機，請在儀表板中撤銷一台不再使用的裝置。 |
| · `{n}` viewing remotely | · 遠端檢視：`{n}` |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | 主機 `{name}` 已被移除。執行 \`bb connect unexpose `{n}` --host `{name}`\` 以清除此共用。 |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 無法從主機「`{name}`」（`{name2}`）共用連接埠 `{n}`：此主機沒有 bb connect 機器憑證。請在「設定 \> 機器」中透過 Connect 註冊它。 |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 無法從主機「`{name}`」（`{name2}`）共用連接埠 `{n}`：此主機目前未連線。請讓主機上線後再試一次。 |
| Failed to send to main thread: {message} | 無法傳送到主對話：{message} |
| Failed to start side chat: {message} | 無法開始側邊對話：{message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | 為 bb 提供私有 HTTPS 位址 `{name}`。只有你 tailnet 中的裝置才能開啟。 |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | 為此對話提供 `{name}` 的專用工作樹（從該存放庫的預設分支建立，並以對話的分支命名），而不是共用資料夾 |
| History unavailable: {message} | 歷史記錄無法使用：{message} |
| Starred `{n}`m ago | 收藏：`{n}` 分鐘前 |
| Starred `{n}`h ago | 收藏：`{n}` 小時前 |
| Starred `{n}`d ago | 收藏：`{n}` 天前 |
| Used `{n}`m ago | 使用：`{n}` 分鐘前 |
| Used `{n}`h ago | 使用：`{n}` 小時前 |
| Used `{n}`d ago | 使用：`{n}` 天前 |
| PDF request failed with status `{n}`. | PDF 請求失敗，狀態碼 `{n}`。 |
| The registry could not be reached: {message} | 無法連線到登錄庫：{message} |
| Showing a saved copy. The registry could not be reached: {message} | 顯示已儲存的副本。無法連線到登錄庫：{message} |
| `{n}` tokens | `{n}` 個 token |
| `{n}` / `{n2}` tokens | `{n}` / `{n2}` 個 token |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | 更多，任務：`{n}` 個未完成任務 |
| Building the `{name}` Modal image (first launch)… | 正在建置 Modal 映像 `{name}`（首次啟動）… |
| Preparing the `{name}` Modal image… | 正在準備 Modal 映像 `{name}`… |
| Using the `{name}` Modal image… | 正在使用 Modal 映像 `{name}`… |
| Codex authorization failed (HTTP `{n}`). Start again. | Codex 授權失敗（HTTP `{n}`），請重新開始。 |
| Codex token exchange failed (HTTP `{n}`). Start again. | Codex 權杖交換失敗（HTTP `{n}`），請重新開始。 |
| Listening for OpenRouter OAuth callback on `{name}` | 正在 `{name}` 上等待 OpenRouter OAuth 回呼 |
| An agent in this thread wants to use `{name}`. | 此對話中的代理程式想要使用 `{name}`。 |
| It goes to `{name}` only; the agent never sees it. | 它只會傳送到 `{name}`，代理程式永遠看不到。 |
| This directory belongs to environment `{name}`; reuse that environment instead. | 此資料夾屬於環境 `{name}`，請改為重複使用該環境。 |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | 此位址已開啟 Tailscale Funnel，網際網路上的任何人都能存取 bb。使用 \`tailscale funnel --https=`{n}` off\` 關閉它。 |
| `{n}` checkouts couldn’t be removed. First error: {message} | 無法移除 `{n}` 個工作副本。第一個錯誤：{message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | 每個項目都請使用「owner/repo」格式。無效：`{name}` |
| bb cloud answered HTTP `{n}` | bb cloud 傳回了 HTTP `{n}` |
| Path does not exist: `{name}` | 路徑不存在：`{name}` |
| Path is not a git repository: `{name}` | 路徑不是 Git 存放庫：`{name}` |
| Environment not found: `{name}` | 找不到環境：`{name}` |
| Folder path no longer exists: `{name}` | 資料夾路徑已不存在：`{name}` |
| GitHub rate limit: retry after `{name}` | GitHub 速率限制：請在 `{name}` 之後重試 |
| gh pr view timed out after `{n}`ms | gh pr view 在 `{n}` 毫秒後逾時 |
| gh api graphql timed out after `{n}`ms | gh api graphql 在 `{n}` 毫秒後逾時 |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes 必須是 0 到 `{n}` 之間的整數，而不是 `{name}`。 |
| Kimi Code device token request failed with status `{n}` | Kimi Code 裝置權杖請求失敗，狀態 `{n}` |
| Kimi Code device token request failed (status `{n}`) | Kimi Code 裝置權杖請求失敗（狀態 `{n}`） |
| Meta device token request failed with status `{n}` | Meta 裝置權杖請求失敗，狀態 `{n}` |
| OpenAI Codex device auth failed with status `{n}` | OpenAI Codex 裝置授權失敗，狀態 `{n}` |
| Its tools are named `{name}`\_\_\<tool\>. | 其工具名稱為 `{name}`\_\_\<tool\>。 |
| Now `{name}`. Its sign-in is forgotten. | 目前為 `{name}`。其登入資訊將被清除。 |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | 專案 `{name}`。只複製定義：不複製金鑰，也不執行任何內容。 |
| its stored header (`{name}`), its sign-in, its switches | 其已儲存的標頭（`{name}`）、登入資訊和開關 |
| its stored headers (`{name}`), its sign-in, its switches | 其已儲存的標頭（`{name}`）、登入資訊和開關 |
| its stored header (`{name}`), its switches | 其已儲存的標頭（`{name}`）和開關 |
| its stored headers (`{name}`), its switches | 其已儲存的標頭（`{name}`）和開關 |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | 位址的路徑中包含「`{name}`」，看起來像認證資料。它會被儲存並顯示為位址的一部分；金鑰應放在你輸入的標頭中。 |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | 位址中包含「`{name}`」，看起來像認證資料。它會被儲存並顯示為位址的一部分；金鑰應放在你輸入的標頭中。 |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`：位址的路徑中包含「`{name2}`」，看起來像認證資料。它會被儲存並顯示為位址的一部分；金鑰應放在你輸入的標頭中。 |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`：位址中包含「`{name2}`」，看起來像認證資料。它會被儲存並顯示為位址的一部分；金鑰應放在你輸入的標頭中。 |
| `{n}` keys, which you enter next | `{n}` 個金鑰（接下來輸入） |
| `{n}` new keys, which you enter next | `{n}` 個新金鑰（接下來輸入） |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/zh-TW/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | 「`{name}`」的 CSV 預覽 |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 已離線，顯示上次更新的資料。 |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 已離線，重新連線後將重新整理用量。 |
| Open `{name}` | the link over a thread's row in the sidebar | 開啟對話「`{name}`」 |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | 開啟對話「`{name}`」（有未送出的草稿） |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | 在「`{name}`」區段中建立新對話 |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | 「`{name}`」區段操作 |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | 開啟機器「`{name}`」 |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | 機器「`{name}`」的操作 |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | 輪替機器「`{name}`」的權杖 |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | 開啟專案「`{name}`」的設定 |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | 專案「`{name}`」的操作 |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | 調整專案「`{name}`」的順序 |
| `{name}` actions | a folder's row on a project's settings page | 資料夾「`{name}`」的操作 |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | 機器「`{name}`」上工作副本的操作 |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 外掛「`{name}`」的操作 |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 啟用外掛「`{name}`」 |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用外掛「`{name}`」 |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 外掛「`{name}`」的設定 |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 開啟外掛「`{name}`」的詳細資訊 |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | 機器：`{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 專案「`{name}`」的預熱工作樹 |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 專案「`{name}`」在機器「`{name2}`」上的預熱工作樹 |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 專案「`{name}`」的預熱工作樹：資料夾「`{name2}`」的工作樹 |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | 專案「`{name}`」在機器「`{name2}`」上的預熱工作樹：資料夾「`{name3}`」的工作樹 |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | 用量所在機器：`{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 所有帳號的用量 |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 上 `{name2}` 的用量 |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | 調整帳號「`{name}`」的順序 |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | 開啟帳號「`{name}`」 |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | 帳號「`{name}`」的操作 |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | 開啟帳號「`{name}`」的詳細資訊 |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | 移除帳號「`{name}`」？ |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | 重新登入帳號「`{name}`」 |
| Open `{name}` | an MCP connection's row | 開啟 MCP 連線「`{name}`」 |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能「`{name}`」的操作 |
| Enable `{name}` | an automation's row and the header of its page | 啟用自動化「`{name}`」 |
| Disable `{name}` | an automation's row and the header of its page | 停用自動化「`{name}`」 |
| Enable `{name}`. {label} | an automation's row and the header of its page | 啟用自動化「`{name}`」。{label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | 停用自動化「`{name}`」。{label} |
| `{name}` actions | an automation's row and the header of its page | 自動化「`{name}`」的操作 |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 開啟外掛「`{name}`」的詳細資訊 |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 檢視外掛「`{name}`」的詳細資訊 |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 安裝外掛「`{name}`」 |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 安裝外掛「`{name}`」（{label}） |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 外掛「`{name}`」已安裝 |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 外掛「`{name}`」已安裝（{label}） |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 取消安裝外掛「`{name}`」 |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 正在取消安裝外掛「`{name}`」 |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 正在安裝外掛「`{name}`」。按一下即可取消。 |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 正在取消安裝外掛「`{name}`」 |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 檢視技能「`{name}`」的詳細資訊 |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 將「`{name}`」分叉為新的 bb 技能 |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 分叉「`{name}`」 |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 調整「`{name}`」的順序 |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 在側邊欄中顯示「`{name}`」 |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 在頁尾顯示「`{name}`」 |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 在頁尾新增「`{name}`」 |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 從頁尾移除「`{name}`」 |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | 未安裝 `{name}` |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` 需要更新 |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | 安裝 `{name}` |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | 更新 `{name}` |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 啟用外掛市集「`{name}`」 |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 重新整理外掛市集「`{name}`」 |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 移除外掛市集「`{name}`」 |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 複製技能路徑：`{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 在新分頁中開啟 `{name}` |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 讀取的提供者：`{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 隨 `{name}` 附帶 |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 來自 `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 無法載入 `{name}`。 |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 正在載入技能「`{name}`」 |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能「`{name}`」為 BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能「`{name}`」由 {label} 共用 |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能「`{name}`」匯入自 {label} |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能「`{name}`」包含於外掛「`{name2}`」，由 {label} 讀取 |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 技能「`{name}`」包含於外掛「`{name2}`」（{label} 外掛） |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用外掛「`{name}`」（錯誤，未執行） |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用外掛「`{name}`」（不相容，未執行） |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 停用外掛「`{name}`」（缺少，未執行） |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 開啟外掛「`{name}`」 |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | 關閉外掛「`{name}`」 |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 已新增外掛市集「`{name}`」 |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | 要移除外掛市集「`{name}`」嗎？ |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | 「`{name}`」分頁的動作 |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | 關閉「`{name}`」分頁 |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | 收合「`{name}`」 |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | 來自 `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已完成 |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 失敗 |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已中斷 |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 需要關注 |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已指派給你 |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 已取消指派 |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 已送達 `{name}` 的結果 |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 續接於 `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 秒後 |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 分鐘後 |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 小時後 |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` 天後 |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 第 `{name}` 次嘗試 |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 將於 `{name}` 重試 |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 將於明天 `{name}` 重試 |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 將於 `{name}` 繼續 |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 將於明天 `{name}` 繼續 |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 由 `{name}` 暫留 · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | 問題「`{name}`」的回答 |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | 在 `{name}` 中開啟 |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | 在 `{name}` 中開啟 |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | 用 `{name}` 開啟 |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | 切換到 `{name}` |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` 已中斷連線 |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 正在執行 `{name}` |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 已執行 `{name}` |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 備用模型：`{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在重新連線… `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 已被自動拒絕 |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP 伺服器「`{name}`」需要你重新登入 |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 代理程式未套用 `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 無法還原先前的工作階段；將在不含代理程式內記錄的新工作階段中繼續。 |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 未顯示給模型 |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提示詞被 UserPromptSubmit hook 封鎖：`{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 無法結束計畫模式：`{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 未處理的 `{name}` 事件 |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供者「`{name}`」意外結束，代碼 `{name2}` |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供者「`{name}`」意外結束，訊號 `{name2}` |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供者「`{name}`」意外結束，狀態不明 |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 要求逾時後，提供者未能開始回合：`{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供者已接受回合，但未在 `{name}` 秒內開始。要求可能已停滯；停止對話會中斷它。 |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 代理程式「`{name}`」意外結束 |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 代理程式「`{name}`」意外結束（代碼 `{name2}`） |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 代理程式「`{name}`」意外結束：`{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 代理程式「`{name}`」意外結束（代碼 `{name2}`）：`{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型「`{name}`」沒有 `{name2}` 推理變體；將以預設強度啟動。 |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 此 ACP 代理程式的啟動旗標不支援推理層級「`{name}`」；將以預設強度啟動。 |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 無法讀取 `{name}`.mcp.json：`{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已忽略 `{name}`.mcp.json：`{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已略過 `{name2}` 中的 MCP 伺服器「`{name}`」：此名稱由 bb 保留 |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已略過 `{name2}` 中的 MCP 伺服器「`{name}`」：不支援的設定 |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已略過 `{name2}` 中的 MCP 伺服器「`{name}`」：代理程式未宣告支援 http MCP |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已略過 `{name2}` 中的 MCP 伺服器「`{name}`」：代理程式未宣告支援 sse MCP |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已略過 `{name2}` 中的 MCP 伺服器「`{name}`」：未設定環境變數 `{name3}` |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 提供者未在 `{name}` 分鐘內開始回合，因此 bb 已將其停止。傳送一則訊息以重試。 |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 伺服器正在遷移到 `{name}`，因此本回合已停止。遷移後請在新的回合中繼續。 |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型 `{name}` 無法使用 |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 執行結束，沒有回答（`{name}`） |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 代理程式的儲存空間發生錯誤，且無法重新開啟：`{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型回答時主機已停止，第 `{name}` 次嘗試 |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 擷取延遲回答時主機已停止，第 `{name}` 次嘗試 |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 生成在 `{name}` 階段中斷了一次 |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 生成在 `{name2}` 階段連續中斷了 `{name}` 次 |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 模型回應以停止原因 `{name}` 結束 |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code 結果失敗：`{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code API 重試 `{name}`/`{name2}`，`{name3}` 毫秒後：`{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 停止原因：`{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 在執行此對話的機器上執行 codex mcp login `{name}`，然後傳送一則訊息。 |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已從 `{name}` 切換到 `{name2}`。 |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 無法顯示問題（`{name2}`），因此以 `{name}` 回覆了代理程式。 |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 無法顯示問題（`{name}`），因此以錯誤回覆了代理程式。 |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 不再等待你的回答（`{name2}`），因此以 `{name}` 回覆了代理程式。 |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 不再等待你的回答（`{name}`），因此以錯誤回覆了代理程式。 |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 無法讀取收到的回答，因此以 `{name}` 回覆了代理程式。 |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 你的回答與問題不符（`{name2}`），因此 bb 以 `{name}` 回覆了代理程式。 |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 你的回答與問題不符（`{name}`），因此 bb 以錯誤回覆了代理程式。 |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 代理程式在 bb 壓縮對話時提問 |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 請求格式錯誤 |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 不提供「`{name}`」輸入請求模式 |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 無法顯示欄位「`{name}`」 |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 最多顯示 `{name}` 個問題，而此表單有 `{name2}` 個 |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 無法顯示表單 |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 無法讀取代理程式的 `{name}` 請求 |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | AskUserQuestion 的輸入無效 |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ExitPlanMode 的輸入無效 |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 的問題表單不支援 Codex 的機密輸入 |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 無法讀取 `{name}` 請求 |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回答既不是 Accept 也不是 Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 對「`{name}`」的回答與該欄位不符 |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 代理程式未提供「允許一次」選項 |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 代理程式未提供「本次工作階段允許」選項 |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 代理程式未提供「拒絕」選項 |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 確認對話方塊需要「是」或「否」 |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 選取對話方塊需要文字 |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 輸入對話方塊需要文字 |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 編輯器對話方塊需要文字 |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回答不是對話方塊的選項之一 |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 命令的核准請求未包含命令 |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 命令的核准請求必須至少包含一個可用決定 |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 命令的核准請求未包含與提供者無關的決定 |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 核准請求未包含與所要求權限相容的決定 |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 選取請求需要非空白的選項清單 |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: 擴充功能介面的標題不能空白 |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 接受表單需要所要求的表單值 |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 接受 URL 時不包含表單值 |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 不支援的輸入請求只能拒絕或取消 |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回應中包含未請求的欄位 |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 工作階段核准必須包含已授予的權限 |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 權限授予的核准必須包含已授予的權限 |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 缺少問題「`{name}`」的回答 |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 問題「`{name2}`」選取了未知選項「`{name}`」 |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 問題「`{name}`」的回答為空白 |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 一則訊息最多向模型顯示 `{name}` 張圖片。 |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 無法辨識圖片。已告知模型附有一張圖片。 |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 大小為 `{name}`；圖片最大為 `{name2}`。 |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 大小為 `{name}`；圖片最大為 `{name2}`。已將其作為檔案告知模型。 |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb 無法讀取：`{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 環境目錄已更新為 `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`。在該資料夾存在之前，代理程式無法使用它。 |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`。在這些資料夾存在之前，代理程式無法使用它們。 |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` 之後提供者 `{name}` 秒無活動 |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用資料夾：`{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用分支：`{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用分支：`{name}`（`{name2}`） |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用 `{name}`（`{name2}`）上的預熱工作樹 |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用最近擷取的 `{name}`（`{name2}`）上的預熱工作樹；它可能不是最新的 |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已將預熱工作樹從 `{name}` 移到 `{name2}`；設定將重新執行 |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已將 `{name}` 的預熱工作樹從 `{name2}` 移到 `{name3}`；其設定將重新執行 |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已略過 `{name}`：它已不再是此專案的資料夾 |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在擷取 `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已擷取 `{name}` |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用最近擷取的 `{name}`（`{name2}`）；它可能不是最新的 |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已從 .worktreeinclude 複製 `{name}` 個檔案 |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 工作樹位於 `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已建立分支 `{name}` |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在建置 Modal 映像 `{name}`（首次啟動）… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在準備 Modal 映像 `{name}`… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在使用 Modal 映像 `{name}`… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在等待建立分支 `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已準備好建立分支 `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在建立分支 `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在等待切換到分支 `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已準備好切換到分支 `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 正在切換到分支 `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已切換到分支 `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 已在分支 `{name}` 上 |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — 已在分割畫面中開啟 |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — 已在分割畫面中開啟；{label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — 包含已在分割畫面中開啟的對話 |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`：某個帳號的用量視窗已用至少 80%。 |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`：某個帳號的用量視窗已用至少 95%。 |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 正在 `{name}` 上讀取 |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | 已在 `{name}` 上讀取 |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | 安裝外掛「`{name}`」？ |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | 安裝外掛「`{name}`」？ |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | 安裝「`{name}`」 |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | 安裝 `{name}` |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 目前版本：`{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 失敗於 `{name}`。 |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 更新到 `{name}` |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | 目前使用 `{name}`。 |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` 需要設定 |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` 需要設定。 |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | 在 `{name}` 上設定… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | 機器「`{name}`」已暫停 |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | 落後於 `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | 與 `{name}` 衝突 |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | 下次執行：`{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | 正在檢查 `{name}`… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | 正在從 `{name}` 匯入… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | 從 `{name}` 匯入 |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在將資料傳送到 `{name}` |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在啟動 `{name}` 上的伺服器… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在重新連線到 `{name}`… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | 正在開啟位於 `{name}` 的伺服器… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | 已被專案「`{name}`」使用。 |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` 程式碼區塊 |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` 外掛。`{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` 當掉 |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` 已停止運作。 |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 安裝失敗 |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 更新失敗 |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 安裝記錄 |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 更新記錄 |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | 移除附件「`{name}`」 |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull Request #`{name}`，{label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull Request `{name}`：{label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 工作樹 `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 與 `{name}` 衝突 |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 落後於 `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 「`{name}`」的上層資料夾 |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 重新命名資料夾「`{name}`」 |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 刪除資料夾「`{name}`」 |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 編輯標籤「`{name}`」 |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 刪除標籤「`{name}`」 |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 編輯預設組合「`{name}`」 |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 刪除預設組合「`{name}`」 |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 解除對話「`{name}`」的關聯 |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 通知對話「`{name}`」 |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 檢視「`{name}`」 |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 重試上傳「`{name}`」 |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 移除附件「`{name}`」 |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 開啟任務 `{name}`：`{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 在「任務」中開啟 `{name}` |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | 提供者「`{name}`」的操作 |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | 覆寫 `{name}` |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` 的值 |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | 變數 `{name}` 的值 |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | 在 `{name}` 上設定 |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | 新增 `{name}` |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | 複製 `{name}` |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | 設定（`{name}`） |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | 檢視全部：`{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` 螢幕截圖 |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | 將 `{name}` 更新到 `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | 更新失敗：`{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | 下次執行：`{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`（`{name2}`）已停止運作。 |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | 更新到 `{name}` 失敗 |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | 設定 `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | 設定 `{name}`。 |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 已檢視：`{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 展開 `{name}` 的差異 |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 收合 `{name}` 的差異 |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已修改 · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已新增 · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已刪除 · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已重新命名 · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 已複製 · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 衝突 · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 未知 · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 外掛「`{name}`」未執行 |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 外掛「`{name}`」不相容 |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 外掛「`{name}`」未執行：`{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | 外掛「`{name}`」不相容：`{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | 在專案「`{name}`」中 |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | 搜尋：`{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | 開啟對話「`{name}`」 — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | 清除「`{name}`」 |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 此對話中的 `{name}` |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 為代理程式啟用 `{name}` |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 需要更多權限 |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 新增 `{name}`？ |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 變更 `{name}`？ |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 此專案（`{name}`） |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 專案 `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 作為 `{name}` 標頭傳送。 |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 作為 `{name}` 標頭傳送。 |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 的金鑰 |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 登入另一個 `{name}` 帳號 |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 重新登入 `{name}` |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 為 `{name}` 新增 API 金鑰 |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 為 `{name}` 使用 API 金鑰 |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 帳號「`{name}`」的操作 |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 新的 `{name}` 帳號 |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` API 金鑰 |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 「`{name}`」的名稱 |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | 使用 `{name}` |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | 正在呈現 `{name}` |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | 執行 `{name}` |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | 選取「`{name}`」 |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | 「`{name}`」的操作 |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`，`{name2}` 個共用的連接埠 |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | .`{name}` 檔案 |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 在 `{name2}` 上重試更新 `{name}` |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 將 `{name}` 更新到 `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 立即在 `{name}` 上重試 |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 重新檢查 `{name}` 上的 CLI |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 重試 `{name}` 上失敗的更新 |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 重試將 `{name}` 更新到 `{name2}` |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/zh-TW/patterns.json`, the entries with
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
| `{n}`h | `{n}` 小時 |
| `{n}`d | `{n}` 天 |
| `{n}`m | `{n}` 分鐘 |
| `{n}`h `{n2}`m | `{n}` 小時 `{n2}` 分鐘 |
| `{n}`d `{n2}`h | `{n}` 天 `{n2}` 小時 |
| now | 現在 |
| `{n}`h · `{name}` | `{n}` 小時 · `{name}` |
| `{n}`d · `{name}` | `{n}` 天 · `{name}` |
| `{n}`d usage | `{n}` 天用量 |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`：`{label2}`。`{label3}` |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/zh-TW/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | 新訊息 | the divider above unread messages in a thread; elsewhere "New" is a file or a plugin (新) |
| open | next to the icon "ArrowUpRight" | 開啟 | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | 開啟 | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | 草稿 | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | 已合併 | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | 已關閉 | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | 開啟 | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | 已關閉 | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | 已核准 | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | 核准了 | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | 留言了 | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | 審閱已駁回 | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | 狀態 — open、closed、merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | 負責人，或 @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | 建立者 | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | 有標籤 | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | 在存放庫中 | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | 缺少 — assignee、label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | 開啟 | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | 已關閉 | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| error | as the word of bb's markup "timeline-row-status" | 錯誤 | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | 已中斷 | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | 父對話 | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| elapsed | as the word of bb's markup "workflow-run-time" | （已執行） | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | （共耗時） | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | 來自 | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Image | in the plugin "environment-modal-sandbox" | 映像 | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) |
| open | in the plugin "bb--github-pr-status" | 開啟 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | 草稿 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | 已合併 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | 已關閉 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| Get a new code | next to "getbb.app rejected the new pairing." | *kept in English on purpose* | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164), and the tail after the link would keep bb's space before it, so the line stays English whole: the lead has an empty value, the link stays English here only (the other lines with this link translate it) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | 。安裝其中任一個，你在 bb 中使用的每個代理程式都能執行它。 | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| Check microphone access | next to "to see available devices." | *kept in English on purpose* | Settings → Voice input, no microphone listed (#469): the button "Check microphone access" and "to see available devices." A row cannot translate the button's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the button stays English next to it only |
| Install | next to ", then join the bb beta to install the app on your iPhone." | 先安裝 | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | ，然後加入 bb 的 Beta 版測試，即可在 iPhone 上安裝應用程式。 | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| This version of the bb app can't sign in to bb on its own. | next to "and it signs in for you, or enter a code below." | *kept in English on purpose* | the pairing screen of an outdated bb app (#469): bb's reason, the link "Get the latest app" and "and it signs in for you, or enter a code below." A row cannot translate the link's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the reason and the link stay English next to it only (the reason and the link elsewhere keep their translation) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | *kept in English on purpose* | the pairing screen of an outdated bb app (#469): bb's reason, the link "Get the latest app" and "and it signs in for you, or enter a code below." A row cannot translate the link's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the reason and the link stay English next to it only (the reason and the link elsewhere keep their translation) |
| Managed in | next to "global settings" | 管理位置： | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the lead is worded for the link's words here only |
| global settings | next to "Managed in" | 全域設定 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| . | next to "Managed in" | 。 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Inherited from | next to "global settings" | 繼承來源： | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the lead is worded for the link's words here only |
| global settings | next to "Inherited from" | 全域設定 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| . | next to "Inherited from" | 。 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Sign in | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Enter this code | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | 也被以下命令使用： | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | 。實際執行哪個命令取決於上下文。 | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | 快速鍵已被以下命令使用： | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | 。是否取代為： | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| ? | next to "Shortcut already used by" | ？ | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value); the question mark is full-width here (Typography rule 1) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | 還沒有可用的路由。請在以下位置設定： | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | 設定 → 機器 | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| . | next to "No route is ready yet. Set one up in" | 。 | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | 已在此處登出，但 getbb.app 未確認已撤銷此伺服器（ | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ）。請在以下位置將其移除： | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | 儀表板 | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| . | next to "). Remove it from" | 。 | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| . | next to "Default shortcut left unbound: also used by" | 。 | Settings → Keyboard shortcuts, a default shortcut that another command has: "Default shortcut left unbound: also used by" + " " + the commands' titles + "." (bb 0.52, SettingsView, #480); the full stop after the titles is full-width here (Typography rule 1) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/zh-TW/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | 正在等待核准 │ 以執行 │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | 正在等待核准 │ 以使用 │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | 正在等待權限 │ 以使用 │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | 正在送達權限 │ 以使用 │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | 正在等待核准 │ 以編輯檔案 | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | 已列出 │ `{name}` 中的檔案 | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | 正在列出 │ `{name}` 中的檔案 | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | 該對話的 │ `{n}` 個子對話 │ 也將被刪除。 | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | 這些對話的 │ `{n}` 個子對話 │ 也將被刪除。 | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | 該對話的 │ `{n}` 個子對話 │ 也將被封存。已封存的對話仍可存取，也可以取消封存。 | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | 這些對話的 │ `{n}` 個子對話 │ 也將被封存。已封存的對話仍可存取，也可以取消封存。 | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | 正在等待核准： │ `{n}` 個命令 | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | 正在等待核准： │ `{n}` 項檔案變更 | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | 正在等待核准： │ `{n}` 個工具 | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | 已搜尋 │ `{name2}` 中的「`{name}`」 | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | 已搜尋 │ 「`{name}`」 | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | 已搜尋 │ `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | 已搜尋 │ 檔案 | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | 正在搜尋 │ `{name2}` 中的「`{name}`」 | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | 正在搜尋 │ 「`{name}`」 | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | 正在搜尋 │ `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | 正在搜尋 │ 檔案 | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | 已探索 │ `{n}` 個檔案 | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | 已探索 │ `{n}` 次搜尋 | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | 已探索 │ `{n}` 個清單 | timeline: header of a finished group of file listings |
| Explored │ {list} | 已探索 │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | 正在探索 │ `{n}` 個檔案 | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | 正在探索 │ `{n}` 次搜尋 | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | 正在探索 │ `{n}` 個清單 | timeline: header of a running group of file listings |
| Exploring │ {list} | 正在探索 │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | 已更新計畫 │ `{n}` 次 | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | 正在更新 │ 計畫 | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | 已研究 │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | 正在研究 │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | 正在等待核准： │ {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | 已拒絕 │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Searched files │ for `{name}` in `{name2}` | 已搜尋 │ `{name2}` 中的「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | 已搜尋 │ 「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | 正在搜尋 │ `{name2}` 中的「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | 正在搜尋 │ 「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | 已找到 │ `{name2}` 中符合「`{name}`」的檔案 | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | 已找到 │ 符合「`{name}`」的檔案 | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | 正在尋找 │ `{name2}` 中符合「`{name}`」的檔案 | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | 正在尋找 │ 符合「`{name}`」的檔案 | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | 新 │ 分支 | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| `{n}` thread │ selected<br>`{n}` threads │ selected | 已選取 `{n}` 個對話 │ ∅ | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | 開啟 │ \[…\] │ 並捨棄未儲存的變更？ | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}` 項待修正 │ ∅ | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | `{n}` │ 個對話 | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | 這會永久刪除資料庫、設定和外掛資料。這些資料是 │ \[…\] │ 在伺服器遷移到 │ \[…\] │ 時保留下來的。位於 │ \[…\] │ 上的伺服器不受影響。 | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ / │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | 已傳送到 │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | 已送達 │ \[…\] │ 的結果 | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | 正在等待核准 │ 以編輯 │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ 已指派給父對話 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; bb spaces a timeline row's pieces with CSS, so the whole phrase sits in the verb's piece and the last piece stays empty |
| \[…\] │ released from │ parent | \[…\] │ 已脫離父對話 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; bb spaces a timeline row's pieces with CSS, so the whole phrase sits in the verb's piece and the last piece stays empty |
| \[…\] │ transferred to │ parent | \[…\] │ 已轉移給父對話 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; bb spaces a timeline row's pieces with CSS, so the whole phrase sits in the verb's piece and the last piece stays empty |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | 僅顯示前 │ \[…\] │ 行，共 │ \[…\] │ 行。 | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | 差異過大，無法顯示（ │ \[…\] │ 行已變更）。 | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | 僅顯示前 │ \[…\] │ 個已變更的檔案，其餘變更已省略。 | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | 僅顯示前 │ \[…\] │ 個項目；此專案還有更多內容。 | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | `{n}`+ 個檔案 │ · 顯示部分 | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | 建立了此 Issue · 更新於 │ `{n}` 分鐘前 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | 建立了此 Issue · 更新於 │ `{n}` 小時前 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | 建立了此 Issue · 更新於 │ `{n}` 天前 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | 建立了此 Pull Request · 更新於 │ `{n}` 分鐘前 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | 建立了此 Pull Request · 更新於 │ `{n}` 小時前 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | 建立了此 Pull Request · 更新於 │ `{n}` 天前 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ 通過 | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ 通過 │ · `{n3}` 失敗 | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | 活動 · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | 已變更的檔案 · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ 個檔案 | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | · │ `{n}` │ 個檔案 │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · 用量達到 │ `{n}` │ % 時優先使用其他帳號 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · `{n}` 小時 `{n2}` 分鐘後重設 │ · 用量達到 │ `{n3}` │ % 時優先使用其他帳號 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · `{n}` 分鐘後重設 │ · 用量達到 │ `{n2}` │ % 時優先使用其他帳號 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · 重設時間：`{name}` │ · 用量達到 │ `{n}` │ % 時優先使用其他帳號 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | 上次使用 │ 剛剛 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | 上次使用 │ `{n}` 分鐘前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | 上次使用 │ `{n}` 小時前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | 上次使用 │ `{n}` 天前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | 包含於 │ 外掛「`{name}`」。 | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | 包含於 │ 外掛「`{name}`」，由 `{name2}` 讀取。 | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ at `{name}` │ . | 此 bb 仍保持登入你的 bb 帳號。開啟遠端存取後，即可再次透過 │ `{name}` 存取 │ 。 | Settings → bb connect, remote access off: bb's sentence, the address of this bb, and the period are three text nodes |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ . | 此 bb 仍保持登入你的 bb 帳號。開啟遠端存取後，即可再次存取 │ 。 | Settings → bb connect, remote access off, before this bb has an address: the sentence and the period |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | 遠端存取使用你的 bb 帳號。登入後，此 bb 會取得一個私人 URL，例如 │ \[…\] │ \[…\] │ 。程式碼和資料會保留在這台機器上。 | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| Sign out of │ \[…\] | 登出 │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | 已重新登入 │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | 已連線 │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | 無法讀取變更，位置為 │ \[…\] │ ，原因為 │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | 你可以在 │ \[…\] │ 儀表板中撤銷手機的存取權。 | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | 中樞 │ 正在接受要求 │ · │ \[…\] │ 個要求處理中 · 使用的機器 │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | 中樞 │ 未接受要求 │ · │ \[…\] │ 個要求處理中 · 使用的機器 │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | 中樞 │ 正在接受要求 │ · │ \[…\] │ 個要求處理中 · │ 沒有機器使用 | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | 中樞 │ 未接受要求 │ · │ \[…\] │ 個要求處理中 · │ 沒有機器使用 | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | 開啟 │ \[…\] │ 登入頁面 | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | 將於 │ 今天 `{name}` 傳送 | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | 將於 │ 明天 `{name}` 傳送 | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | 將於 │ `{name}` `{name2}` 傳送 | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | 一律在顯示 │ \[…\] │ 時使用 | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | `{n}` │ \[…\] │ `{n2}` │ 個代理程式 | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | `{n}`/`{n2}` 個代理程式 · 已執行 │ \[…\] │ ∅ | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | `{n}`/`{n2}` 個代理程式 · 共耗時 │ \[…\] │ ∅ | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | `{n}`/`{n2}` 個代理程式 · │ 未開始 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | 找到的工作樹：`{n}` 個 │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | 已選取 `{n}` 個執行個體 │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | ∅ │ `{n}` 天後 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | ∅ │ `{n}` 週後 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | ∅ │ `{n}` 年後 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | 等待移除的工作副本：`{n}` 個 │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | 還關聯了其他對話： │ `{n}` 個 | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | 將在 │ `{name}` 中建立 │ 。 | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | 將在 │ 保存庫根目錄中建立 │ 。 | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | `{n}` │ 個 PR | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | `{n}` │ 個 PR │ · │ `{n2}` │ 個失敗 | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | 全部撤銷（ │ \[…\] │ ） | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | 連線於 │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | 無法使用 — │ 未知原因 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | 無法使用 — │ 共用 URL 尚未解析。 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | 無法使用 — │ 主機 `{name}` 已被移除。執行 \`bb connect unexpose `{n}` --host `{name2}`\` 以清除此共用。 | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 無法使用 — │ 無法從主機「`{name}`」（`{name2}`）共用連接埠 `{n}`：此主機沒有 bb connect 機器憑證。請在「設定 \> 機器」中透過 Connect 註冊它。 | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 無法使用 — │ 無法從主機「`{name}`」（`{name2}`）共用連接埠 `{n}`：此主機目前未連線。請讓主機上線後再試一次。 | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | 無法使用 — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | `{n}` │ 個外掛 · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | `{n}` │ 個外掛 · │ 重新整理於 `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | 開啟此 │ \[…\] │ 連結？ | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | 在此裝置上一律允許此 BB 網站的 │ \[…\] │ 連結 | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ 正在控制 | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | 瀏覽器自動化正在控制 │ ∅ | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | 你的對話、設定和外掛資料將遷移到 │ \[…\] │ 。完成後，所有機器和應用程式都會切換過去，目前的伺服器機器會作為一般機器繼續執行。 | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | 遷移後，機器和應用程式將透過此位址連線到位於 │ \[…\] │ 上的伺服器。 | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ 。bb 會將它重新命名為旁邊的備份資料夾，絕不會合併。 | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | 在伺服器機器上執行 │ \[…\] │ ，或在已登入的裝置上開啟「設定 → 裝置」，然後輸入代碼。 | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | 透過以下命令轉送到其他機器： │ \[…\] │ 。主要機器使用其本機 Git 驗證。 | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ 則來自 bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | 也可透過 CLI： │ \[…\] │ 和 │ \[…\] │ 。 | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | HTTPS 資訊清單 URL、 │ \[…\] │ ，或 │ \[…\] │ 指向 bb 伺服器所在機器上的目錄。 | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | 上架者： │ \[…\] │ （BB 不審核的第三方市集） | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | 上架者： │ \[…\] │ 。BB 不審核其外掛。 | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb 無法啟用 │ \[…\] │ 。已還原 │ \[…\] │ 及其資料。 | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | 將 │ \[…\] │ 更新到 │ \[…\] │ ？ | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | 繼續使用 │ \[…\] │ 並在有相容的外掛版本時再次檢查。 | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | 在外掛提供的檢視器中開啟以下檔案： │ \[…\] │ 以及以下名稱的檔案： │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | 已從 │ \[…\] │ 切換到 │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | \[…\] │ / │ `{n}` │ 個 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ 個 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ 個 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ 個 token | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | 外掛表單當掉了。 │ 點選「取消」以繼續。 │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | 外掛表單當掉了。 │ 點選「停止回合」以繼續。 │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | 外掛表單無法使用。 │ 點選「取消」以繼續。 │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | 外掛表單無法使用。 │ 點選「停止回合」以繼續。 │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | 瀏覽以下機器上的檔案，並指定已有的工作副本： │ \[…\] │ 。 | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | 正在 clone 到 │ \[…\] │ …可能需要一些時間。 | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | 設定 │ \[…\] │ 於 │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | 上次上線： │ 剛剛 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | 上次上線： │ `{n}` 分鐘前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | 上次上線： │ `{n}` 小時前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | 上次上線： │ 昨天 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | 上次上線： │ `{n}` 天前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | 上次上線： │ `{n}` 週前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | 上次上線： │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | 逾時 `{n}` 秒 │ ∅ | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | 另有 `{n}` 個參數未顯示 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | 另有 `{n}` 個參數未顯示 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | ∅ │ 啟用上方的網頁通知以接收更新。 │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | ∅ │ 啟用上方的電腦通知以接收更新。 │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | 磁碟空間： │ \[…\] │ 可用，共 │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Active │ agents working now | 使用中 │ 正在工作的代理程式 | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | 代理程式對話 │ `{n}` │ 個正在工作 | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | 任務 │ \[…\] │ 找不到。 | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | 任務 │ \[…\] │ 已建立，但有 │ `{n}` │ 個附件上傳失敗。 │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | 任務 │ \[…\] │ 已建立，但有 │ `{n}` │ 個附件上傳失敗。 │ ∅ │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | 在終端機中登入 │ \[…\] │ ∅ | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | 在下方終端機中登入 │ \[…\] │ ∅ | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | 請在以下網站登入，然後貼上它顯示的代碼： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | 請在以下網站登入： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | 請在以下網站輸入此代碼： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | 在外掛提供的檢視器中開啟以下名稱的檔案： │ ∅ │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | 管理 │ 標籤、預設組合、資料夾 | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | 此專案中的 MCP │ ∅ | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | 分支來源： │ 預設 | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | 重複使用： │ 預設 | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` 與此 bb 不相容。 │ \[…\] │ 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。 | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 需要 bb `{name}`，目前執行的 bb 為 `{name2}`。 │ \[…\] │ 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。 | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 需要 bb 外掛 SDK `{name}`，目前執行的 SDK 為 `{name2}`。 │ \[…\] │ 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。 | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 宣告了無效的 engines.bb 範圍 "`{name}`"。 │ \[…\] │ 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。 | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 宣告了無效的 engines.bbPluginSdk 範圍 "`{name}`"。 │ \[…\] │ 仍維持安裝。繼續使用它，並在有相容的外掛版本時再次檢查。 | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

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
| Settings | `/settings/*` | 設定 | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | 一般 · 設定 | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | 一般 · 設定 | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | 提供者 · 設定 | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | AI 服務 · 設定 | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | 外觀 · 設定 | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | 鍵盤 · 設定 | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | 瀏覽器 · 設定 | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | 檔案 · 設定 | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | 專案 · 設定 | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | 機器 · 設定 | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | 行動裝置 · 設定 | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | 裝置 · 設定 | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | 環境變數 · 設定 | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | 更新 · 設定 | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | 已安裝的外掛 · 設定 | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | 外掛市集 · 設定 | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | 實驗功能 · 設定 | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | 說明與社群 · 設定 | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | 已封存的對話 · 設定 | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · 設定 | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · 設定 | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · 設定 | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · 設定 | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | 瀏覽 · 外掛 | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | 已安裝 · 外掛 | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | 建立外掛 · 外掛 | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | {label} · 外掛 | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | {label} · 外掛 | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · 外掛 | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 瀏覽 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 瀏覽 · 技能 | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | 我的技能 · 技能 | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · 技能 | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · 技能 | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | 瀏覽 · 技能 | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | 瀏覽 · 技能 | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | 我的技能 · 技能 | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · 技能 | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · 技能 | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | 已安裝 · 自動化 | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 瀏覽 · 自動化 | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · 自動化 | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · 自動化 | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | 儲存空間與保留 | the panel of the experimental Storage \& retention plugin |
