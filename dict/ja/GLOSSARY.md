# Japanese glossary for bb

> **Sources.** This dictionary was curated with the help of two MIT-licensed
> works: the Japanese app UI catalog of get-bb/bb pull request #8552 by
> ozekimasaki (`apps/app/src/lib/ui-messages.ts`, branch
> `ozekimasaki/bb@feat/ja-localization`), and the dictionary and glossary of
> [hashi-yu/japanese](https://github.com/hashi-yu/japanese). Their entries
> were read, checked against this glossary and rewritten where they
> disagreed with it; nothing was copied unchecked. Many entries are kept as
> they were; the copyright and permission notices of both works are in
> [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
>
> Terminology decisions are listed under "Decisions" at the end. The
> dictionary awaits a review by a native speaker.

Fixed terminology: one English term = one Japanese equivalent across the
whole interface. Language code `ja` (directory `dict/ja/`, dictionary field
`"ja"`). Browsers sending `ja` or `ja-JP` get this dictionary on Automatic.

## Core terms

| English | Japanese | Note |
|---|---|---|
| thread | スレッド | an agent conversation; both sources and Japanese AI tools say スレッド |
| new thread | 新しいスレッド | button: 新規スレッド where space is short |
| child thread / parent thread | 子スレッド / 親スレッド | the bare key "Parent" is 親 |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | 親スレッド; 同じ環境 | like 子スレッド; 同じ環境 is short already |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | タスク：…、ドキュメント：…、GitHub の Issue：…、GitHub のプルリクエスト：… | the heading's words and the full-width colon of プロジェクト：…; the item and the tracker project as written, the status by its entry |
| conversation | 会話 | where English says conversation |
| side chat | サイドチャット | also the plugin name |
| turn | ターン | "this turn" → このターン |
| session (a provider session) | セッション | |
| project | プロジェクト | |
| environment | 環境 | |
| worktree | ワークツリー | as in the Japanese VS Code; hashi-yu keeps "Worktree" in English, see Decisions |
| workspace | ワークスペース | |
| checkout (noun: a project's copy on a machine) | 作業コピー | the Git verb is チェックアウト; the branch picker's "Checkout:" is the action; the bare "Checkout" stays English (see Git) |
| machine | マシン | |
| host | ホスト | |
| server | サーバー | |
| provider | プロバイダー | Claude Code, Codex, Pi |
| model | モデル | |
| reasoning | 推論 | |
| effort (reasoning effort) | 推論レベル | bare "Effort" → レベル only where the column says it |
| thinking (indicator) | 思考中… | |
| plugin | プラグイン | |
| marketplace | マーケットプレイス | |
| skill | スキル | |
| prompt | プロンプト | |
| tool | ツール | |
| agent | エージェント | |
| proxy | プロキシ | |
| settings | 設定 | |
| automation | オートメーション | a scheduled agent or script run; countable: 3件のオートメーション |
| workflow | ワークフロー | |
| memory (agent memory) | メモリ | RAM is also メモリ; context tells them apart |
| terminal | ターミナル | |
| filesystem | ファイルシステム | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | 折りたたむ / 展開 | |
| snapshot (of a sandbox or a filesystem) | スナップショット | |
| compute (a cloud machine's running resource) | コンピューティングリソース | |
| panel | パネル | |
| pane | ペイン | |
| sidebar | サイドバー | |
| composer | 入力欄 | the message box; "コンポーザー" is not everyday Japanese |
| timeline | タイムライン | |
| attachment | 添付ファイル | |
| goal | 目標 | |
| plan | プラン | the permission mode and a plan the agent writes |
| permission mode | 権限モード | |
| usage | 使用量 | |
| limit (quota) | 上限 | "usage limits" → 使用量の上限 |
| limit (a configured maximum) | 上限 | "Concurrency limit" → 同時実行数の上限 |
| steer (a running turn) | 割り込み | the button "Steer" → 割り込み送信 |
| follow-up | フォローアップ | |
| handoff | 引き継ぎ | |
| queue / queued message | キュー / キュー内のメッセージ | |
| toast / notification | 通知 | |
| archive / unarchive | アーカイブ / アーカイブ解除 | |
| pin / unpin | ピン留め / ピン留めを解除 | |
| server move | サーバー移行 | |
| desktop app | デスクトップアプリ | |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | デスクトップ | one value for both meanings; awaiting a native speaker's look |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | ノートPC, クラウド | |
| safe mode (plugins) | セーフモード | |
| Default (an option) | デフォルト | |
| System default | システムに従う | |
| preset | プリセット | |
| remote access | リモートアクセス | |
| pairing / pair | ペアリング | |
| "paired <time>", "last seen <time>" in a machine's status line | 「ペアリング：2分前」、「最終オンライン：3時間前」 | a label and a colon, so the time reads the same in every form (たった今, 昨日) |
| "<n> to fix" (Provider CLIs badge of a machine) | 「2件の修正が必要」 | |
| approve / approval | 承認 | |
| compact (context) | 圧縮 | |
| sandbox | サンドボックス | |
| secret | シークレット | |
| vault (Docs plugin) | 保管庫 | |
| route (how machines reach the server) | ルート | |
| warm worktrees (set up ahead of time) | 準備済みワークツリー | the badge "3 warm" → 3件準備済み |
| cold storage (archived threads moved to files) | コールドストレージ | |
| thread outline | スレッドのアウトライン | |
| section (a group in the sidebar, "Collapse … section") | セクション | |
| Home (the start page, first button of the navigation rail) | ホーム | |
| needs attention (a child thread's status after its title, coordinator's timeline) | 対応が必要; also 完了, 失敗, 中断されました, あなたに割り当て, 割り当て解除 | |
| rail (strip beside the conversation) | レール | |
| directive (Markdown) | ディレクティブ | "instructions" is 指示 |
| instructions | 指示 | "Custom instructions" → カスタム指示 |
| tailnet | tailnet | |
| account | アカウント | |
| sign in / sign out | サインイン / サインアウト | |
| repository | リポジトリ | |
| phone | スマートフォン | |
| folder / directory | フォルダー / ディレクトリ | |
| browser | ブラウザー | |
| editor | エディター | |
| device (a browser, phone or computer signed in to this bb) | デバイス | |
| sign-in (noun; device sign-in) | サインイン；「サインイン済みのデバイス」 | |
| Require sign-in (the switch in Settings → Devices) | サインインを必須にする | |
| revoke (a signed-in device) | 取り消す | |
| MCP connection (an MCP server connected to bb) | MCP 接続 | |
| header (HTTP request header) | ヘッダー | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | スイッチ | |
| script (bb harness, background script) | スクリプト；「バックグラウンドスクリプト」 | |
| gateway (MCP gateway) | ゲートウェイ | |
| Early access (tag after a plugin name) | 早期アクセス | |
| pool (Account Pooler: the accounts threads route through) | プール | "No accounts in the pool" → プールにアカウントがありません |
| quota (a provider's usage allowance) | クォータ | "Quota switch threshold" → クォータ切り替えのしきい値; a configured maximum stays 上限 |
| failover / fallback | フェイルオーバー / フォールバック | "Metered fallback" → 従量課金のフォールバック |
| token (a machine's access token) | トークン | "Rotate" (a token) → ローテーション |
| run (one run of an automation) | 実行; the list of them 実行履歴 | "Run now" → 今すぐ実行, "Runs" → 実行履歴, "Next run" → 次回の実行 |
| schedule (an automation's timing) | スケジュール | "Edit to reschedule" → スケジュールし直すには編集してください |
| expose (a port, a dev server) | 公開 | "Shared ports" → 共有中のポート |
| keyboard shortcut | ショートカット | a label around an action name quotes it: 「スレッドをアーカイブ」のショートカットをクリア |
| footer (sidebar footer) | フッター | |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Japanese |
|---|---|
| Default | デフォルト |
| Plan | プラン |
| Accept Edits; Edits (its compact label) | 編集を自動承認；「編集」 |
| Approve for me | 代理で承認 |
| Full Access | フルアクセス |
| Bypass Permissions | 権限をバイパス |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | ビルド, katakana like プラン, as OpenCode's Japanese docs write the agent (ビルドエージェント) and as a build reads elsewhere; 「セッションモード：ビルド」、「セッションモード：プラン」 |
| Session Mode (the mode button's hint) | セッションモード; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") stays as written; any other mode reads like its button (「セッションモード：コード」, 「セッションモード：権限をバイパス」) |

## Git

Git terms are katakana as in the Japanese edition of Pro Git and the
Japanese VS Code. "PR" stays as it is.

| English | Japanese |
|---|---|
| commit (noun and verb) | コミット |
| branch | ブランチ |
| merge (noun and verb) | マージ |
| merge base | マージベース |
| diff | 差分 |
| pull request | プルリクエスト (short: PR) |
| fork | フォーク |
| stash | スタッシュ |
| rebase | リベース |
| checkout (verb) | チェックアウト; also the branch picker's "Checkout:" (チェックアウト：) |
| Checkout (the bare label) | kept English on purpose (empty translation): one key names the branch picker's branch-switch item and the HEAD row of the thread details and the Git panel ("Checkout · detached 21332a9"). チェックアウト is clipped to チェックア… in the thread-details label column, where the English fits; the HEAD row already shows English ("detached 21332a9"); 切り替え would read as `git switch` in the HEAD row, and 作業コピー is the noun #108 fixed. A native reviewer may overrule (#77) |
| Git status (the row label of the thread details) | Git 状態: Git ステータス is clipped to Git ステータ… in the thread-details label column (#116); sentences keep Git ステータス (Git ステータスを取得できません) |
| staged / unstaged | ステージ済み / 未ステージ |
| untracked | 未追跡 |
| ahead / behind / even with (a branch against its base; the Git status row of the thread details, "2 ahead of main") | 先行 / 遅れ / 同期済み: main より 2件先行, main より 1件遅れ, main より 2件先行、1件遅れ, main と同期済み (件 counts the commits; コミット would run the narrow row long) |
| unified / split (diff layout) | 統合 / 分割 |
| whitespace (in a diff) | 空白 |
| remote | リモート |
| upstream | アップストリーム |
| push / pull | プッシュ / プル |

## Actions (buttons: no period)

Buttons are a Sino-Japanese noun (削除, 保存) or a verb in the dictionary
form (開く, 閉じる), as in Windows and macOS. With an object: 〜を削除,
〜を追加.

| English | Japanese |
|---|---|
| Send | 送信 |
| Stop | 停止 |
| Retry | 再試行 |
| Cancel | キャンセル |
| Close | 閉じる |
| Delete | 削除 |
| Remove | 削除 (from a list: 外す where "delete" would mislead) |
| Rename | 名前を変更 |
| Edit | 編集 |
| Copy | コピー |
| Save | 保存 |
| Open | 開く |
| Create | 作成 |
| Add | 追加 |
| Update | 更新 |
| Install | インストール |
| Uninstall | アンインストール |
| Enable | 有効にする |
| Disable | 無効にする |
| Archive | アーカイブ |
| Unarchive | アーカイブ解除 |
| Pin | ピン留め |
| Unpin | ピン留めを解除 |
| Search | 検索 |
| Loading… | 読み込み中… |
| Done | 完了 |
| Failed | 失敗 |
| Running | 実行中 |
| Idle | 待機中 |
| Unread | 未読 |
| Unread thread failed / succeeded | 失敗した未読のスレッド / 成功した未読のスレッド: the status of a finished run the user has not seen yet, phrased like the other status rows (ユーザーの入力が必要なスレッド), never the mark-unread action (未読にする) |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label (the rule of the Russian, German and Chinese glossaries; hashi-yu keeps
them in English). Product names stay English. Inside a sentence a translated
plugin name goes in corner brackets: 「メモリ」をアンインストール.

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

| English | Japanese |
|---|---|
| ACP providers | ACP プロバイダー |
| Agent Annotations | エージェント注釈 |
| Ask User Question | ユーザーへの質問 |
| Automations | オートメーション |
| Browser Automation | ブラウザー自動操作 |
| Claude Code provider | Claude Code プロバイダー |
| Codex provider | Codex プロバイダー |
| Concurrency limit | 同時実行数の上限 |
| Custom instructions | カスタム指示 |
| Docs | ドキュメント |
| Drafts | 下書き |
| File Editor | ファイルエディター |
| GitHub PR Status | GitHub PR ステータス |
| GitHub Star | GitHub スター |
| Inline visualizations | インライン可視化 |
| Keep Awake | スリープ防止 |
| Memory | メモリ |
| PDF preview | PDF プレビュー |
| Personal workspace | 個人ワークスペース |
| Pi provider | Pi プロバイダー |
| Plugin API Tester | プラグイン API テスター |
| Project checkout | プロジェクトの作業コピー |
| Prompt Library | プロンプトライブラリ |
| Provider retry | プロバイダーの再試行 |
| Provider usage | プロバイダーの使用量 |
| Remote access | リモートアクセス |
| Secrets | シークレット |
| Server switcher | サーバー切り替え |
| Side chat | サイドチャット |
| Storage & retention | ストレージと保持 |
| Tasks | タスク |
| Theme Preview | テーマプレビュー |
| Workflows | ワークフロー |
| Worktree | ワークツリー |
| Bulk reply | 一括返信 |
| MCP connections | MCP 接続 |
| Personal folder (formerly Personal workspace) | 個人フォルダー |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a product name is
translated: "Modal Sandbox [試験運用]". Third-party plugin names stay as they
are.

The settings section of this plugin keeps the English word so a lost user
finds it: "言語 · Language" (`languageWord` in `src/messages.ts`).

## Typography

1. **Full-width punctuation in Japanese text:** 、。：！？（）「」. Half-width
   marks only inside code, paths, identifiers and English product names.
   Quotation marks are 「」, nested 『』.
2. **A half-width space between Japanese text and a Latin word:**
   "GitHub で開く", "Claude Code プロバイダー", "bb を再起動". No space
   next to a full-width mark: "（PDF）", "設定：Git".
3. **No space between a number and its counter or unit:** "3件", "5分前",
   "2台のマシン", "80%". A space only where the number stands next to a
   Latin word: "Node 20".
4. **Parentheses** are full-width in Japanese text, also around Latin
   content: "自動（PDF ビューアー）".
5. **Ellipsis:** keep the single `…` of the original ("読み込み中…").
6. **Trailing marks the dictionary lacks** ("Settings:" when only "Settings"
   is a key) are added by the engine; after a kana or kanji it writes the
   full-width mark ("設定：").
7. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: "マシンで `codex login` を実行してください。"
8. **No sentence-final 。 in headings, buttons and menu items.** Full
   sentences keep a 。 when the original has a period.
9. **Long vowel mark (chōonpu):** katakana words from English -er, -or, -ar
   take ー, as in the current Microsoft and JIS Z 8301 practice: サーバー,
   ユーザー, フォルダー, ブラウザー, エディター, プロバイダー, フィルター,
   パラメーター, マネージャー. Words ending in -y do not: メモリ, カテゴリ,
   ディレクトリ, リポジトリ, エントリ, ライブラリ, クエリ.

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP, ACP,
   API, CLI, SSH, URL.
2. **Register: polite form (です・ます) in sentences.** Descriptions, hints,
   errors and confirmations end in です / ます / してください. Labels,
   buttons, menu items, column headers and status words are nouns or
   dictionary-form verbs without です・ます ("スレッドを削除", "接続済み").
   This is the register of Windows, macOS and the Japanese editions of
   GitHub and VS Code.
3. **No pronoun.** Japanese leaves the subject out: "プロジェクトを選択
   してください", not "あなたはプロジェクトを…". Where English says "your",
   drop it ("your machines" → マシン) or use ご〜 sparingly (ご利用の).
   あなた is not used.
4. **Short.** Japanese labels are denser than English but each character is
   wider; keep buttons, tabs and the sidebar to the point. Prefer 削除 over
   削除する, 新規スレッド over 新しいスレッドを作成.
5. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
6. **Do not guess:** if a string is a code fragment, an identifier, or unclear
   without context, leave `ja` empty. Empty is safe: the string stays
   English.
7. **Status words** read as states: 実行中, 完了, 接続済み, 無効.

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/ja/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **One form only.** Japanese has a single plural category (`other`), so a
   translation never has `|`: `{"en": "{n} file|{n} files", "ja": "{n}個のファイル"}`.
2. **Counters** follow the number without a space: 件 (threads, projects,
   commands, searches, generic items), 台 (machines), 個 (files, tools,
   plugins), 枚 (images), 回 (searches when they are attempts).
3. **Relative times:** "11h ago" → "11時間前", "1d ago" → "1日前",
   "5m ago" → "5分前", "2w ago" → "2週間前".
4. **`{name}` is someone's data** (a machine, a version): build the phrase
   around it with a space against Latin text ("{name} 上").
5. **A name in a sidebar hint** goes in 「」: 「{name}」セクションを折りたたむ,
   「{name}」のスレッドを折りたたむ. bb's own groups are named as the sidebar shows them:
   「スレッド」セクションを折りたたむ.
6. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 5: the link over a thread's row
   スレッド「{name}」を開く, with a draft スレッド「{name}」を開く（未送信の下書きあり）; the new-thread
   button and the menu of a project's or a machine's group
   「{name}」セクションに新しいスレッド, 「{name}」セクションの操作, worded like the same header's
   「{name}」セクションを折りたたむ and like bb's own Personal project. The name is never
   changed, so the phrase is built around it. Outside the sidebar:
   マシン「{name}」を開く, マシン「{name}」の操作 (a machine's row in Settings → Machines and
   its page); プロジェクト「{name}」の設定を開く, プロジェクト「{name}」の操作 (a project's row and
   page); フォルダー「{name}」の操作 (a folder's row, `{name}` is its path);
   プラグイン「{name}」の操作 (a plugin's page). The tooltip of a group's new-thread
   button reads as the button, a project group's touch sheet on a phone as the
   group's menu. Names stay as written; a built-in plugin's name is the
   glossary's, as its page shows it.
7. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   マシン「{name2}」上のプロジェクト「{name}」の準備済みワークツリー：フォルダー「{name3}」のワークツリー. The `title` of the machine a terminal
   starts on (`terminal`) is マシン：{name}, like bb's own "Machine: Loading…".
8. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page マシン「{name}」の作業コピーの操作 (`{name}` is the machine); the switch
   and the settings of a plugin's page and its card in the catalog
   プラグイン「{name}」を有効にする, プラグイン「{name}」を無効にする, プラグイン「{name}」の設定,
   プラグイン「{name}」の詳細を開く; the drag handle of a project in Settings → Projects
   プロジェクト「{name}」を並べ替え; an account's row in the Account Pooler
   アカウント「{name}」を開く, アカウント「{name}」の操作, アカウント「{name}」を並べ替え, アカウント「{name}」の詳細を開く
   (`{name}` is the account's label); an MCP connection's row MCP
   接続「{name}」を開く; a skill's page スキル「{name}」の操作; an automation's row and page
   オートメーション「{name}」を有効にする, オートメーション「{name}」を無効にする, オートメーション「{name}」の操作. A
   machine group's touch sheet on a phone reads as the group's menu. The file
   preview's "Not found on <machine>. Pick another machine above." (#197) is a
   template that keeps the machine's name as written:
   マシン「{name}」には見つかりません。上で別のマシンを選んでください。; bb's own "this machine" in its place
   is an exact entry, このマシンには見つかりません。上で別のマシンを選んでください。.

9. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker 使用量を取得するマシン：{name}, its tab panel {name}
   のすべてのアカウントの使用量 and {name} の {name2} の使用量 (`{name}` is the machine or the
   usage source the picker shows, `{name2}` the provider; both kept as written);
   the titles of the Account Pooler's dialogs アカウント「{name}」を削除しますか？ and
   アカウント「{name}」にもう一度サインイン (`{name}` is the account's label). The details
   dialog's title is the label alone and stays as written.

10. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog
    プラグイン「{name}」をインストール, プラグイン「{name}」をインストール（{label}）,
    プラグイン「{name}」はインストール済み（{label}）, プラグイン「{name}」のインストールをキャンセル, its tooltip
    プラグイン「{name}」をインストールしています。クリックするとキャンセルします。; an installed plugin's card
    プラグイン「{name}」の詳細を開く; the banner of plugins that are not running
    プラグイン「{name}」の詳細を見る. `{name}` is a built-in plugin's name as this glossary
    words it, a third-party plugin's as written; `{label}` is bb's count or
    state after the name ({n}件のインストール, New, Built in), translated as that label
    is elsewhere. A skill's card スキル「{name}」の詳細を見る, 「{name}」を新しい bb スキルとしてフォーク,
    its tooltip 「{name}」をフォーク (the skill's name as written). The handle of a row
    in a list sorted by dragging 「{name}」を並べ替え (`{name}` is the row's label as
    the row shows it). Templates around bb's labels: the shortcut recorder
    「{label}」のショートカットを記録、現在のショートカットは {name} (`{label}` is bb's action in this
    language's words, `{name}` the person's keys as written),
    「{label}」のショートカットを記録、現在は未割り当て, 「{label}」のショートカットを記録しています。キーを押すか、Escape
    でキャンセルします。, 「{label}」のショートカットをクリア, 「{label}」のショートカットをリセット; the sort menus
    並べ替え：{label}, 並べ替え：{label}、昇順, 並べ替え：{label}、降順; a provider's notice {name}
    のアップデートがあります. A plugin marketplace's row in Settings → Plugin marketplaces
    マーケットプレイス「{name}」を有効にする, マーケットプレイス「{name}」を更新, マーケットプレイス「{name}」を削除
    (`{name}` is the marketplace's display name as written).
    The controls of those rows name the same label (#243): 「{name}」をサイドバーに表示
    (the checkbox of the sidebar's customize lists), 「{name}」をフッターに表示 (Settings
    → Sidebar footer), 「{name}」をフッターに追加 and 「{name}」をフッターから削除 (the footer's
    customize list); `{name}` is the row's label as the row shows it, like the
    handle's. A provider's CLI notices (#244): {name} CLI がインストールされていません, its
    description bb で {name} のセッションを開始するには {name} をインストールしてください。 (the same
    provider's name twice), and {name} のアップデートが必要です; the provider's name as
    written.
    The update notices' descriptions (#293), the versions as written:
    「{name}（{name2} 以上が必要です）」, 「{name}（より新しいバージョンが必要です）」,
    「{name}（新しいリリースがあります）」; with bb's "Installed version unknown" for the
    version 「インストール済みのバージョンは不明です（{name} 以上が必要です）」,
    「インストール済みのバージョンは不明です（より新しいバージョンが必要です）」, 「インストール済みのバージョンは不明です（新しいリリースがあります）」,
    「インストール済みのバージョンは不明 -> {name}」 ("0.30.1 -> 0.41.0" has no words and stays as
    it is). The composer's notice of a provider whose CLI is missing or too old
    (#294): its title 「{name} がインストールされていません」, 「{name} のアップデートが必要です」 and its
    button 「{name} をインストール」, 「{name} を更新」 (shown when bb has an install action;
    name hints of the place `provider-notice`), its description 「スレッドを開始する前に
    {name} をインストールしてください。」, 「スレッドを開始する前に {name} を更新してください。」, and bb's version
    sentence after it 「インストール済みのバージョンは {name} です。{name2} 以上が必要です。」,
    「インストール済みのバージョンは {name} です。より新しいバージョンが必要です。」, 「バージョン {name} 以上が必要です。」; the
    provider's name as written.

11. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge 「スキル「{name}」は BB Official です」, 「スキル「{name}」は {label} で共有されています」, 「スキル「{name}」は {label} からインポートされました」, 「スキル「{name}」はプラグイン「{name2}」に同梱され、{label} が読み取ります」, 「スキル「{name}」はプラグイン「{name2}」（{label} のプラグイン）に同梱されています」
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    「同梱元：プラグイン「{name}」。」, 「同梱元：プラグイン「{name}」。{name2} が読み取ります。」 (rows), 「読み取るプロバイダー：{name}」, and a
    provider's skill's menu 「{name} に同梱」; the registry card's byline 「提供 {name}」
    (the source as written; no 「元：」, which made it wider than bb's "by" and cut it at 390 px, #459), its counts 「{n}件のスター」, 「{n}K件のインストール」 and bb's short
    forms 「{n}K件のスター」, 「{n}M件のインストール」 (one form: a thousand of anything), the
    placeholder 「スキル「{name}」を読み込み中」, a file's note 「{name} を読み込めませんでした。」, the path's hints
    「スキルのパスをコピー：{name}」, 「{name} を新しいタブで開く」, the delete dialog 「「{name}」を現在の場所から削除しますか？この操作は取り消せません。」, and a person's
    search 「「{name}」に一致するスキルはありません」, 「これらのフィルターで「{name}」に一致するスキルはありません。」, 「「{name}」に一致する skills.sh のリソースはありません」, 「「{name}」に一致するプラグインはありません」. A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: 「プラグイン「{name}」を無効にする（エラー、停止中）」 (also with 「incompatible」 and 「missing」); the
    first-run guide's cards 「プラグイン「{name}」をオンにする」, 「プラグイン「{name}」をオフにする」. A marketplace's toast
    「マーケットプレイス「{name}」を追加しました」 with 「{n}件のプラグインが掲載されています。マーケットプレイスを追加しても何もインストールされません。」, and its remove dialog 「マーケットプレイス「{name}」を削除しますか？」 (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/ja/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **"Label: value":** the verb cannot follow the value in a status row, so
   the row reads as a label with a full-width colon before the value: the
   first piece takes the object, the connector piece ("to run") the verb:
   実行の承認を + 待っています：+ ls -la, 使用の権限を + 待っています：+ Bash.
   No piece stays empty (bb would still leave room for it); no space after
   the colon.
2. **Listing:** ファイル一覧を取得しました：{name} (done),
   ファイル一覧を取得中：{name} (in progress).
3. **Child threads:** このスレッドの / これらのスレッドの + {n}件の子スレッド +
   も削除されます。 The pieces are glued, without spaces.
4. **Group headers:** 承認を待っています：{n}件のコマンド (also 件のファイル変更,
   個のツール).
5. **Search:** 検索しました：{name2} 内の「{name}」 (done), 検索中：{name2}
   内の「{name}」 (in progress); without a folder 検索しました：「{name}」,
   without a query 検索しました：{name} 内, with neither
   ファイルを + 検索しました (the noun moves into the verb piece). The query is
   the user's text and goes in 「」.
6. **Exploration headers:** 探索：{n}個のファイル (also {n}回の検索, {n}件の一覧), 探索中：… in
   progress; done work is the bare noun before ：, without しました (item 10, #396). The same text serves the header as one text node
   (`patterns.json`). A header that counts several kinds ("Explored 2 files, 1
   search") joins the counts with 、: 探索：2個のファイル、1回の検索 (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): {n}件のエラー, {n}件の中断, joined with 、:
   2件のエラー、1件の中断; in the row's hint in full-width parentheses after the
   summary: 実行：2件のコマンド（1件のエラー）.
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: ファイルを見つけました：{name2} 内のパターン「{name}」
   (done), ファイルを検索中：パターン「{name}」 (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): {n}件のスレッドを選択中,
   all in the first piece; the second stays empty.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): 送信先： + the recipient's thread link, glued, the counterpart of 送信元：
   ("Message from"); the title is a fixed slot after the label and stays as
   written, so the order is a label, not a sentence.
10. **Work summaries** (#263). The verb as a bare noun, ：, the count, as in item 6:
    作成／削除／編集／名前変更：{n}個のファイル, 表示／生成：{n}枚の画像,
    実行：{n}件のコマンド (also 件のサブエージェント, 個のツール, 件のプラグインステップ),
    プラン更新：{n}回, web research 調査：2件の検索クエリ、1件の Web ページ. Done work
    takes no しました (#396): with it a summary of two concepts did not fit a
    phone's row (探索しました：1個のファイル、実行しました：1個のツール, 406 px in a row of
    326 px; 探索：1個のファイル、実行：1個のツール, 287 px); 中 still marks work in
    progress. A single row of one step keeps its sentence (ファイルを読み取りました, 検索しました：…). In
    progress 作成中／削除中／編集中／名前を変更中：…, 表示中／生成中：…, 実行中：{n}件のコマンド
    (also 件のサブエージェント, 個のツール, 件のプラグインステップ), 調査中：…. A summary of
    several concepts joins them with 、, as the counts of one list:
    探索：3個のファイル、1回の検索、編集：2個のファイル、実行：1件のコマンド.
    Neighbouring concepts with the same noun before ： name it once, the
    later counts going on as items of the first one's list (#470):
    実行：1件のコマンド、1個のツール (237 px; with the noun twice,
    実行：1件のコマンド、実行：1個のツール, 282 px), 実行中：2件のコマンド、1個のツール. A group's
    header keeps the pieces of its first concept and adds the rest after
    the second piece; its verb is the same bare noun before ： (a row: 実行： +
    2件のコマンド、探索：1個のファイル, not the bare 実行しました), so it reads as the
    closed step's summary (#396). Approval groups of several kinds:
    承認を待っています：1件のコマンド、2件のファイル変更, 拒否しました：1件のコマンド、1個のツール.

## Decisions

1. thread: **スレッド**, as in both source dictionaries and the Japanese UIs
   of ChatGPT and Claude.
2. worktree: **ワークツリー** (ozekimasaki) rather than English "Worktree"
   (hashi-yu): a Japanese interface should not need bb's English
   vocabulary, and the Japanese VS Code says ワークツリー.
3. agent **エージェント**, provider **プロバイダー**, plugin **プラグイン**,
   automation **オートメーション**.
4. Form of address: **polite です・ます**, no pronoun.
5. composer: **入力欄**, not コンポーザー.
6. pull request: **プルリクエスト**, PR where space is short.
7. Long vowels: Microsoft style (フォルダー, ブラウザー, エディター), unlike
   hashi-yu (フォルダ, ブラウザ, エディタ).
8. Spacing: a half-width space between Japanese and Latin words, none
   between a number and its counter (hashi-yu's rule; ozekimasaki mixes both).
9. "Listed" is one key for two places: the marketplace label and the
   timeline prefix "Listed files in …". The timeline is on every thread, so
   it reads **一覧表示しました**, like 検索しました for "Searched".
10. Labels that bb builds around one of its own labels (a shortcut's
    action, a task status: "Clear shortcut for Archive thread") are exact
    entries with the inner label in 「」, as the dictionary translates it
    elsewhere. Product
    names stay bare: GitHub の詳細を開く. Not so around a plugin's name
    ("Open Memory details", "Memory plugin details", "Memory settings"): a
    third-party plugin may carry the same name, which stays English on its
    card, and an exact key cannot tell whose it is. Those are name hints of
    the place `plugin` (#162, #208): the page or the card tells whose name
    it is, and the hint writes it as the card shows it. The footer items'
    drag handles ("Reorder Settings") and their rows' buttons ("Add
    Settings to footer", "Remove Settings from footer", #243) are name
    hints of the place `sortable`: the row shows the label.

## Approval card and editor prompt (#135, #136)

| English | Japanese |
|---|---|
| Item: {name} (approval card: the provider's item id) | 項目：{name} |
| Command: {name} (approval card) | コマンド：{name} |
| Action: {name} (approval card: what a command does) | 操作：{name} |
| Write root: {name} (approval card: the folder the agent may write under) | 書き込みルート：{name} |
| Session grant: … (approval card: what "Allow for session" grants) | セッション単位の許可：…；{n}件のパスへの書き込み / の読み取り、ネットワークアクセス |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | 未保存の変更を破棄して {file} を開きますか？ (the order turns: discard, then open) |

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

| English | Japanese |
|---|---|
| System prompt | システムプロンプト |
| System tools | システムツール |
| MCP tools | MCP ツール |
| Memory files | メモリファイル |
| Custom agents | カスタムエージェント |
| Skills | スキル |
| Messages | メッセージ |
| Free space | 空き容量 |
| Autocompact buffer | 自動圧縮バッファ |
| Manual compact buffer | 手動圧縮バッファ |
| Tool results (under Messages, bb's own) | ツールの結果 |
| Tool calls (under Messages, bb's own) | ツールの呼び出し |
| Assistant messages (under Messages, bb's own) | アシスタントのメッセージ |
| User messages (under Messages, bb's own) | ユーザーのメッセージ |
| Attachments (under Messages, bb's own) | 添付ファイル |
| Redirected context (under Messages, bb's own) | リダイレクトされたコンテキスト |
| Unattributed (under Messages, bb's own) | 分類なし |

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

| English | Japanese |
|---|---|
| Five-hour limit | 5時間上限 |
| Daily limit | 1日上限 |
| Weekly limit | 週間上限 |
| Weekly · &lt;model&gt; (a window of one model family) | 週間 · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | 5時間上限 · Gemini、1日上限 · Gemini |
| Current session (a provider's label of a window of another kind) | 現在のセッション |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | 1日の使用量、週間使用量、月間使用量 |
| {n}% used | 10%使用済み |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | 5分後にリセット、2時間後にリセット、2時間33分後にリセット |
| Resets &lt;date&gt; | リセット：金 22:00 |
| Resetting now | まもなくリセット |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are written out (時間, 分, 日), without a space; the time left of a window resetting now reads まもなく ("shortly"), as a countdown does. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Japanese |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5時間, 1日, 7日 |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7日 · Opus, 5時間 · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | 7日間の使用量 |
| 33m, 2h 33m, 3d 4h (the time left) | 33分, 2時間33分, 3日4時間 |
| now (the time left of a window resetting now) | まもなく |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | 2日上限, 3時間上限 |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | 週間上限：42%使用済み。2時間後にリセット (full-width colon and 。) |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Japanese |
|---|---|
| Usage could not be refreshed. | 使用量を更新できませんでした。 |
| Usage resources could not be listed. | 使用量のリソースを一覧表示できませんでした。 |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | 使用量を更新できませんでした。前回の更新内容を表示しています。 |
| &lt;machine&gt; is offline. Showing last update. | Server はオフラインです。前回の更新内容を表示しています。 |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server はオフラインです。再接続すると使用量が更新されます。 |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | このアカウントの使用量を収集できませんでした。使用量を更新してみてください。 |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic がこのアカウントの使用量チェックをレート制限しています。 |
| Couldn’t check usage for this account. | このアカウントの使用量を確認できませんでした。 |
| Usage has not been observed for this account. | このアカウントの使用量はまだ確認されていません。 |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | このアカウントの使用量を確認できませんでした。前回の更新内容を表示しています。 |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | このアカウントの使用量を収集できませんでした。使用量を更新してみてください。前回の更新内容を表示しています。 |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | プロバイダーの使用量を読み込み中… |
| No machines are enrolled. (bb 0.43) | 登録されているマシンはありません。 |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "3時間前 · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "{n}%以上でほかのアカウントを優先". The reset in the words of the usage views' 「…後にリセット」:
"— · 98%以上でほかのアカウントを優先", "42% · 2時間5分後にリセット · 90%以上でほかのアカウントを優先"; the other forms 「45分後にリセット」, 「リセット：Dec 22」 (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
「上限に到達」, "Held" as 「保留中」; with the reset worded as in the window's line above
(「上限に到達 · 2時間5分後にリセット」, 「上限に到達 · リセット：Dec 22」) or the time of the next try, kept as the browser
writes it (「保留中 · 14:05に再試行」). A Codex window named by its length, "3 hour",
"30 minute", "2 day": 「3時間、30分、2日間」.

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: 「最終使用 3時間前」, 「最終使用 たった今」.

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, "used" as
the account's row of #306: 「3時間前に発行」、「たった今発行」、「最終使用 5分前」、「未使用」.

An account's badge "Active", on each account selected for new conversations (#315), reads 「アクティブ」,
the general entry; it needs no entry of its own.

## Question card with several questions (#180)

| English | Japanese |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2件の質問 |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | 質問 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 / 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 / 3、質問 2 / 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 3件のアクティブな子スレッド; 3件のアクティブな子スレッド、入力が必要：&lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | Japanese |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | 「mcp__notes を実行中」「mcp__notes を実行しました」, as 「{name} を実行しました」 before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | 「フォールバック：a → b」 (short: a phone's row has no room for 「モデルのフォールバック：」 with two models); 「再接続しています… 2/5」; 「警告」; the values as written, a server's name in 「」 |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | 「未処理の Codex イベント」; 「プロバイダー「codex」が予期せず終了しました（コード 1）」, the code, the signal or 「状態不明」 in （）; 「ACP エージェント「…」が予期せず終了しました」; 「… の MCP サーバー「notes」をスキップしました：…」; 「既定のレベルで起動します」 for "launching it at its default effort"; the values as written, a reasoning level (xhigh) and a transport (http) too; 「{name}.mcp.json」 keeps the file's name |
| Permission granted for this turn: / …for this session: | このターンの権限を付与しました： / このセッションの権限を付与しました： |
| Failed to create / delete / rename / edit (the path after it) | 作成 / 削除 / 名前の変更 / 編集に失敗しました |
| Interrupted while creating / deleting / renaming / editing | 作成中 / 削除中 / 名前の変更中 / 編集中に中断されました |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | 編集の承認を待っています：&lt;path&gt; |
| file changes, web search | ファイルの変更, Web 検索 |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | を親スレッドに割り当て： / を親スレッドから解除： / を親スレッドに移動： |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | を親スレッドに割り当て, を親スレッドから解除, を親スレッドに移動 (the last piece empty) |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | エラー, 中断 (as the summary's {n}件のエラー, {n}件の中断); the hint ファイルを読み取りました（3s、エラー）, the duration as bb writes it, 、 before the word |

The verb of a parent change follows the child thread's title and ends in a full-width colon before the parent's, so the sentence reads in Japanese order without moving the links. bb's fallback "parent" (a change that names no parent) is a row entry per verb (#213): the verb names the parent thread already, so it drops its colon and the piece of "parent" stays empty («を親スレッドに割り当て»).

## bb's small labels (#212, #215)

| English | Japanese |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | 開く |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | {name} でフォルダーを開く / {name} でフォルダーを開く（{name2}） |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Japanese |
|---|---|
| row / column (a CSV file's table) | 行 / 列 |
| line (of a text file, of a diff) | 行 |
| Column {n} (bb's header of a column the file leaves unnamed) | 列{n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | 最初の{n}行を表示しています。 / 最初の{n}列を表示しています。 / 最初の{n}行と{n2}列を表示しています。 |
| {name} CSV preview (the table's `aria-label`, the file's name) | 「{name}」の CSV プレビュー |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | 最初の 5,000 行を表示しています（全 12,000 行中）。 |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | 差分が大きすぎて表示できません（20,001 行の変更）。 |
| Show diff panel / Show thread info panel (the right panel's tabs) | 差分パネルを表示 / スレッド情報パネルを表示 |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | 「{name}」パネルを表示 |

In the two row entries the counts are fixed slots, written in the
browser's number format, and bb's pieces carry a space before and after
them ("Showing the first ", " of", " lines."), which a row cannot remove:
there a counter follows its number after a space (5,000 行), the one
exception to typography rule 3. "Too large to display (" ends right before
the count, so the full-width （ is glued to it.

## GitHub plugin's state badges (#221)

| English | Japanese |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | オープン |
| draft (a pull request's state; `markup: github-pr-state`) | 下書き |
| merged (a pull request's state; `markup: github-pr-state`) | マージ済み |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | オープン |
| closed (a pull request's state; `markup: github-pr-state`) | クローズ |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | オープン |
| closed (an issue's state; `markup: github-issue-state`) | クローズ |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | 承認済み |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | 承認しました |
| commented (a review's state; `markup: github-review-state`) | コメントしました |
| dismissed (a review's state; `markup: github-review-state`) | レビュー却下済み |

オープン / マージ済み / クローズ / 下書き, the terms of GitHub's Japanese documentation.
The review decision is 承認済み (承認 as in the glossary). A review's state
follows the reviewer's name as a polite past verb, like 変更を依頼しました: 承認しました,
コメントしました; a dismissed review is レビュー却下済み (someone else dismissed it). The
plugin's search suggestions ("open" after `is:`) stay English: they go
into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Japanese |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n} 行の変更があります。 |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | 最初の {n} 件の変更されたファイルを表示しています。表示部分: {n2} 行追加、{n3} 行削除 |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | 最初の 300 件の変更されたファイルを表示しています。残りの変更は省略されています。 |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | 最初の 10,000 件の項目を表示しています。このプロジェクトにはさらに項目があります。 |

"{n} changed lines." is {n} 行の変更があります。 The note over a cut-off diff and
the one under the Monaco editor's cut-off file list are row entries whose
count is a fixed slot; bb's piece keeps its space before and after the
count. The toolbar's hint of a cut-off diff has a template for each of
bb's eight plural spellings.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Japanese |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 状態 — open、closed、merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 担当者、または @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 作成者 |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | ラベルあり |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | リポジトリ内 |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 未設定 — assignee、label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | Issue #{n} のステータスを変更、現在はオープン |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | Issue #{n} のステータスを変更、現在はクローズ |
| #{n} closed (the toast after an issue's state changed) | Issue #{n} をクローズしました |
| #{n} reopened (the toast after an issue's state changed) | Issue #{n} を再オープンしました |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | オープン / クローズ |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). They stay about as short
as bb's English, so a phone's suggestion list still shows the qualifier
before them: 状態, not the column's ステータス. The choices of the menu and of
the select on an issue's page are the issue's states, オープン and クローズ, like
the button's word (the general "Open" is the action 開く). The toasts name
the issue (Issue #12 をクローズしました); the number is the issue's, not a count.
The list's column header 担当者 fits its 80 px column.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Japanese |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | リポジトリ {n}件 · {label}に同期 |
| {n} repo · synced never (the same line before the first sync) | リポジトリ {n}件 · 未同期 |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; がこの Issue を作成 · 5分前に更新 |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; がこのプルリクエストを作成 · 1日前に更新 |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 成功 |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 成功 · 2 失敗 |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | Issue #{n} を自分に割り当てました |
| Unassigned from #{n} (the toast after "Unassign me") | Issue #{n} の自分の割り当てを解除しました |

The login opens the body's first line and stays as written; が and 作成 follow
the hint 作成者 ("opened by"), the time ends the line as 5分前に更新. The checks'
summary keeps bb's "12/14" with 成功 and 失敗 (チェック成功 / チェック失敗). The
toasts name the issue like Issue #12 をクローズしました and follow 自分に割り当て.
The list's column "Updated" keeps the general times: 20時間前 (51 px) fits its
56 px. Titles, labels, check names and logins in the plugin stay as their
authors wrote them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Japanese |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | アクティビティ · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | 変更されたファイル · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 5個のファイル |
| details ↗ (the link after a check's name in a pull request's checks) | 詳細 ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | kept English on purpose (empty translation): ⚡ agent, ⚡ agent 2 |

The headings keep the words of the general entries (アクティビティ, 変更されたファイル) with
bb's count after ·; the change summary follows {n}個のファイル, the counter word
right after the count (bb's space before "file" ends its span, where it does
not show). The badge stays bb's "⚡ agent": bb puts every linked thread's
badge in one row that does not wrap or shrink, beside the list's title; ⚡
エージェント is about 40 px wider per badge, and with three linked threads the
title vanishes and the badges run into the assignee column (#296's review).
A native reviewer may overrule (#77). Check names and labels beside them
stay as their authors wrote them (#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | Japanese |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | サインアウト： &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | 再サインインしました： &lt;account&gt;、接続しました： &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | 変更を読み取れませんでした： &lt;repository&gt;: &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | …プライベート URL が割り当てられます：you.getbb.app。コードとデータはこのマシンに残ります。 |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | スマートフォンのアクセスは getbb.app のダッシュボードから取り消せます。 |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | ハブ 受付中 · 3件処理中 · 使用マシン： Server、ハブ 受付停止中 · 0件処理中 · 使用マシンなし · 更新中… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Anthropic にサインイン (the words of "Sign in to {name}": shorter than the English, so the button, which does not wrap, fits a 390 px phone) |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | &lt;account&gt; としてサインインしてください。 |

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

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."); the lead is 「注目のエージェントスキル（提供元」 there only, so that the link and the tail close the sentence without a space next to a full-width mark: 「注目のエージェントスキル（提供元 skills.sh）。インストールすると、bb で使うどのエージェントでも実行できます。」
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead; the full stop after the link is 「。」 there only: 「管理場所： グローバル設定。」, 「継承元： グローバル設定。」

Kept English whole on purpose, the tail empty and the text before it
English next to it only (the same words elsewhere keep their entry):

- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."): bb's space before the tail would stand inside the sentence.
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."): the tail would follow the Latin name without the half-width space of Typography rule 2, as a translation cannot start with a space (the build trims its edges).
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."): bb's space before the tail would stand inside the sentence.

bb's own space after its words stays where a row puts a full-width colon
before a name or a value that bb writes as a text of its own ("サインアウト：
Email", "使用マシン： Server"): bb's text ends with the space, and a row
cannot remove it (README, "Sentences split into pieces"). An exception to
Typography rule 2, until a native reviewer chooses wording without the
colon (#77).

Separators the user types stay half-width (#332): the Git panel's file filter
splits on ",", so its example reads 「ファイルをフィルター（例：*.md, docs/**, !*.test.ts）」 with ", " between the patterns,
not 「、」.

bb's other spaces at the edges of its text nodes stay too, like the one after a
full-width colon above
("ハブ 受付中", "…1回だけ使えます。 スマートフォンの…").

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «バージョン 1.2.0 を使い続け、互換性のあるプラグインのバージョンが出たら再確認してください。»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb は次を有効化できませんでした： Acme Tools。1.2.0 とそのデータを復元しました。»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «掲載者：Acme Plugins（BB が審査しないサードパーティのマーケットプレイス）»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «スレッド、設定、プラグインのデータの移行先： studio。完了するとすべてのマシンとアプリが切り替わり、現在のサーバーマシンは通常のマシンとして動作し続けます。»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «次のマシンのファイルを参照して、既存の作業コピーを指定します： studio。»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «クローン先： studio… しばらくかかることがあります。»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «最終オンライン：3時間前»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «ディスク容量： 12.3 GB 空き / 500 GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200kトークン»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «サーバーマシンで次を実行： bb access pair、またはサインイン済みのデバイスで「設定 → デバイス」を開いてから、コードを入力してください。»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «Claude Code に下のターミナルでサインインしてください。»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «次のサイトでサインインし、表示されたコードを貼り付けてください： github.com。»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: stays English whole, the lead English next to the link only: the link would lead the sentence in this language's word order, and a context entry cannot leave a piece empty
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «次でも使用： 設定を開く、新しいスレッド。どのコマンドが実行されるかはコンテキストで決まります。»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «このショートカットは次で使用中： 設定を開く。次のコマンドに置き換えますか： 新しいスレッド？»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «まだ利用可能なルートがありません。次の場所で設定してください： 設定 → マシン。»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ）。次の場所から削除してください： ダッシュボード。»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | ja |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | プロジェクト（スキップ済み） |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | マシン「studio-mac」のトークンをローテーション, the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | Claude（Account Pooler 経由）: the product first, both names kept as written |
| Google AI Ultra plan (a model provider) | Google AI Ultra プラン |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | OpenAI（ChatGPT サブスクリプション）, Kimi Code（サブスクリプション）: サブスクリプション as in サブスクリプションでサインイン済み, full-width parentheses as in Claude（Account Pooler 経由）, the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | コードモードのみ、コードと直接呼び出し、直接呼び出しのみ |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is エージェント, "the person" ユーザー, an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as an action without です/ます, like the other commands' (BB の永続的なワークフローを実行・確認); a summary without a verb stays a noun phrase, a sentence with a period ends in ます; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: このプラグインがエージェントに追加するスキル; a mention provider's: @, # でメンション, the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | カード；サインインカード、カードを表示します |

## A thread's screen: queue, prompt cache, background work (#273)

| English | ja |
|---|---|
| prompt cache | プロンプトキャッシュ：「プロンプトキャッシュの期限切れ：…」 |
| &lt;n&gt; tokens, the count as bb writes it ("950", "12k", "1m") | 「950トークン」「12kトークン」, no space |
| queued message &lt;n&gt; | キュー内のメッセージ2：「キュー内のメッセージ2を削除」 |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | 「送信予定：今日 17:30」(the dialog), 「今日 17:30 に送信します」(the toast) |
| Split left, right, top, bottom (drop zones, next to "Move left": 左へ移動) | 左に分割、右に分割、上に分割、下に分割 |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353) | タブ「README.md」を閉じる、「プラン」を折りたたむ |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | 送信元：Fix the login、質問「Database」への回答 |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | 送信元：Fix the login、Fix the login 完了 (as in the timeline)、配信済み：Bash の結果 (as in the timeline)、続行先：/work、5分後、Tasks が保留中 · …、17:30 に再試行、17:30 に再開、2回目 |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | studio-mac が切断されました |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | ja |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | サイドパネル：ワークフロー「release-checks」をサイドパネルで開く；its controls ワークフロー「release-checks」のコントロール |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | エージェント 2/5, as thread-detail's card; the panel エージェント 2/5 · 1m 34s 経過 |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | 1m 34s 経過 while it runs, 合計 1m 34s once it is over; where the time comes first (no agent yet) 1m 34s 経過, 1m 34s （合計） |
| not started (a phase's count before its first agent) | 未開始 |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is その他の作業 |

## Settings, the Plugins page, machines, the server's move (#273)

| English | ja |
|---|---|
| cookies (the BB browser's import, with a count) | Cookie, counter 個: 「{n}個の Cookie をインポート」, 「{n}件をスキップ」 |
| old server copy | 古いサーバーのコピー |
| switch over / take over (the server's move) | 切り替わる, 引き継ぐ: 「すべてのマシンとアプリが {name} に切り替わっています。」 |
| version range | バージョン範囲 |
| rolled back | ロールバック: 「1.2.0 へのアップデートに失敗し、ロールバックされました。」 |
| screenshot, avatar | スクリーンショット, アバター |
| authorization code | 認可コード (as bb's own 「Claude の認可コード」) |
| log (a provider CLI's setup or update log) | セットアップログ, 更新ログ |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | ja |
|---|---|
| crashed / stopped working | クラッシュしました / 動作しなくなりました |
| input control | 入力コントロール |
| a plugin form's checks | …してください: 「{n}個以上のオプションを選んでください。」「{n}文字以内で入力してください。」 |
| threads with a parent | 親スレッドがあるスレッド |
| B, KB, MB, GB | as bb writes them, spaced from Japanese text: 「12 MB を解放しました」 |
| exit code, signal | コード、シグナル |

## Storage & retention (#273, tier 2, part 1)

| English | ja |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them, a space after the number: 「空き 40 GB」 |
| a relative time after a label | after a full-width colon: 「最終使用：5分前」; before a verb with に: 「1日前に移動」 |
| development instance, dev instance | 開発インスタンス |
| dev server | 開発サーバー |
| leftover checkout | 残っている作業コピー |
| orphaned storage | 孤立したストレージ |
| uncommitted change, commit on no branch | 未コミットの変更、どのブランチにもないコミット |
| storage action | ストレージ操作 |
| a retention policy's option "After 1 week" | 1週間後 (a row) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | ja |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in corner brackets: 「ドキュメント」で開く, 「ドキュメント」の保管庫, 無効な「ドキュメント」のリンク (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: QA-4 のサブタスク… |
| bb's fallback "default" (a preset's branch or machine) | デフォルト：ワークツリー · main · デフォルト |
| the checks' counts ("3 passed, 1 failed, 2 pending") | 成功 3件、失敗 1件、保留中 2件; alone in a badge: 2件失敗, 1件実行中 |
| the Git plugin's tally ("3 files, +10 -2") | 3個のファイル、+10 -2 |
| paused (worktrees on a paused machine) | 一時停止中：· 一時停止中 1件 |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | ja |
|---|---|
| image (a Modal sandbox's container image) | イメージ：イメージ 2、イメージ 2 の Dockerfile（画像 is a picture） |
| a script's environment variables ("3 env vars") | 3個の環境変数 |
| a thread open in split (the sidebar's mini-map) | <title> — 分割で開いています; a section: <name> — 分割で開いているスレッドがあります |
| a row action's slot ("Row action 1: Archive") | 行の操作 1：アーカイブ |
| the Account Pooler's parent pool | <host> のプールに送られます; a provider's own credentials: 自身の認証情報 |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | ja |
|---|---|
| a shared port's URL (bb connect) | 共有中のポート 5173 の URL |
| an account's usage window (the usage panel's warning) | 使用量ウィンドウ |
| a starred prompt's time (Prompt Library) | スター付き：3分前、使用：2日前 |
| an in-progress Git operation (the checkout picker) | マージ、リベース、チェリーピック、リバート、操作が進行中 |
| a panel open in split (the navigation's mini-map) | ドキュメント、分割で開いています |
| LLM tokens (Codex's goal) | 800トークン |
